"use strict";
(() => {
  const memory = new Map();
  const storage = {
    get(key) { try { return localStorage.getItem(key) ?? memory.get(key) ?? null; } catch { return memory.get(key) || null; } },
    set(key, value) { memory.set(key, value); try { localStorage.setItem(key, value); } catch { /* The simulator remains usable with memory storage. */ } }
  };
  const userKey = (name) => String(name || "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  const knownSeasonKey = "wt-known-season-v1";
  let currentSeason = Number(storage.get(knownSeasonKey)) || 1;
  if (!Number.isSafeInteger(currentSeason) || currentSeason < 1) currentSeason = 1;
  let seasons = [{ id: currentSeason, code: `S${currentSeason}`, name: `S${currentSeason} 赛季`, status: "active", startedAt: null, sealedAt: null }];
  let leaderboardSeason = currentSeason;
  const scopedKey = (key, name, season = currentSeason) => {
    const seasonSuffix = season > 1 ? `:s${season}` : "";
    return name ? `${key}${seasonSuffix}:account:${encodeURIComponent(userKey(name))}` : `${key}${seasonSuffix}`;
  };
  const parse = (value, fallback = null) => { try { return JSON.parse(value) ?? fallback; } catch { return fallback; } };
  const $ = (id) => document.getElementById(id);
  let adapter, mode = "pending", username = "", ready = false, dirty = false, revision = 0, sequence = 0;
  let generation = 0, pending = null, timer = null, conflict = false, registering = false, localSeed, retryDelay = 3000, firstDirtyAt = 0;
  let servicePaused = false, presenceTimer = null, serviceTimer = null, checkingService = null;
  let incrementalSync = false, cloudCheckpoint = null, saveAttempt = null;
  let leaderboardRequest = 0;
  let adminEntryHref = "";
  function updateAdminEntry(href) {
    adminEntryHref = typeof href === "string" ? href : "";
    adapter?.renderAdminEntry?.(adminEntryHref);
  }
  const guestLimit = 100;
  const guestCounterKey = (season = currentSeason) => (season > 1 ? `wt-guest-boxes-used-s${season}-v1` : "wt-guest-boxes-used-v1");
  let guestSession = false, lastGuestCount = 0, initialization = null;

  function applySeasonMeta(meta) {
    if (!meta || typeof meta !== "object") return false;
    const nextSeason = Number(meta.currentSeason);
    const nextSeasons = Array.isArray(meta.seasons) && meta.seasons.length ? meta.seasons : null;
    if (!Number.isSafeInteger(nextSeason) || nextSeason < 1) return false;
    if (nextSeasons) seasons = nextSeasons;
    storage.set(knownSeasonKey, String(nextSeason));
    if (nextSeason === currentSeason) {
      adapter?.onSeasonMeta?.({ currentSeason, seasons });
      return false;
    }
    const previous = currentSeason;
    generation++;
    clearTimeout(timer);
    ready = false; dirty = false; conflict = false; pending = null; saveAttempt = null;
    $("cloudConflict").hidden = true;
    currentSeason = nextSeason;
    cloudCheckpoint = null;
    leaderboardSeason = nextSeason;
    if (adapter?.createInitialCollection) localSeed = adapter.createInitialCollection();
    adapter?.onSeasonChange?.({ currentSeason, previousSeason: previous, seasons });
    return true;
  }

  function guestUsed() {
    const count = Number(storage.get(guestCounterKey()));
    return Number.isSafeInteger(count) ? Math.min(guestLimit, Math.max(0, count)) : guestLimit;
  }
  function guestRemaining() {
    return guestSession && !username && !servicePaused ? guestLimit - guestUsed() : null;
  }
  function promptGuestLimit() {
    promptLogin("游客已开满 100 个箱子。登录或注册后可继续开箱。");
  }
  async function requestOpening(count, commit) {
    if (initialization) await initialization;
    if (guestRemaining() === null) {
      if (window.LotteryCloud.canPlay()) return commit(count, false);
      promptLogin();
      return false;
    }
    const sessionGeneration = generation;
    const lockKey = guestCounterKey();
    const draw = () => {
      if (generation !== sessionGeneration || guestRemaining() === null) return false;
      const used = guestUsed();
      if (used !== lastGuestCount) {
        const latest = adapter.getScopedCollection();
        if (latest) adapter.setCollection(latest);
        lastGuestCount = used;
      }
      if (used >= guestLimit) { promptGuestLimit(); return false; }
      const allowed = Math.min(count, guestLimit - used);
      if (!Number.isSafeInteger(allowed) || allowed < 1 || !commit(allowed, used + allowed === guestLimit)) return false;
      lastGuestCount = used + allowed;
      storage.set(lockKey, String(lastGuestCount));
      adapter.updateAvailability();
      return true;
    };
    // The quota and the matching guest save are shared by same-origin tabs.
    const locks = window.navigator?.locks;
    return locks ? locks.request(lockKey, draw) : draw();
  }
  const status = (message, retry = false) => { $("syncStatus").textContent = servicePaused ? "玩家服务已关闭 · 未同步进度保留在此设备" : message; $("syncRetryButton").hidden = servicePaused || !retry; adapter?.updateAvailability?.(); };
  function pauseService() {
    servicePaused = true; clearTimeout(timer); clearInterval(presenceTimer); presenceTimer = null;
    $("serviceClosedNotice").hidden = false; $("accountSubmitButton").disabled = true;
    status("");
    if (serviceTimer === null) serviceTimer = setInterval(() => { if (!document.hidden) checkService(); }, 60000);
  }
  function startPresence() {
    if (servicePaused || presenceTimer !== null) return;
    presenceTimer = setInterval(heartbeat, 25000); heartbeat(); announcement();
  }
  async function checkService() {
    if (checkingService) return checkingService;
    $("serviceCheckButton").disabled = true;
    checkingService = (async () => {
      try {
        const health = await api("/api/health");
        incrementalSync = health.saveSync === 1;
        if (!incrementalSync) cloudCheckpoint = null;
        const changedSeason = applySeasonMeta(health);
        updateAdminEntry(health.adminEntry || "");
        if (health.serviceEnabled === false) { pauseService(); return; }
        if (!servicePaused) {
          if (changedSeason && username) await attachAccount(username);
          return;
        }
        // Let an accepted save settle before restoring the account and its revision.
        await pending;
        servicePaused = false; clearInterval(serviceTimer); serviceTimer = null;
        $("serviceClosedNotice").hidden = true; $("accountSubmitButton").disabled = false;
        await initializeSession(); startPresence();
      } catch { status("暂时无法连接服务", true); }
      finally { checkingService = null; $("serviceCheckButton").disabled = false; }
    })();
    return checkingService;
  }
  const metaKey = () => `wt-cloud-meta${currentSeason > 1 ? `:s${currentSeason}` : ""}:${userKey(username)}`;
  function persistMeta() {
    if (!username) return;
    const receipt = saveAttempt && { id: saveAttempt.id, edited: saveAttempt.edited };
    storage.set(metaKey(), JSON.stringify({ revision, dirty, ...(receipt ? { receipt } : {}) }));
  }
  function backup(collection, reason = "local") {
    const scope = `${currentSeason > 1 ? `s${currentSeason}:` : ""}${userKey(username) || "local"}`;
    if (reason === "before-cloud" && storage.get(`wt-save-backup:${scope}:${reason}`)) return;
    storage.set(`wt-save-backup:${scope}:${reason}`, JSON.stringify({ savedAt: Date.now(), collection }));
  }
  function accountButton() {
    $("accountButton").hidden = mode !== "online";
    $("accountButton").querySelector("span").textContent = username || "登录";
    $("accountLogoutButton").hidden = !username;
    const scope = `${currentSeason > 1 ? `s${currentSeason}:` : ""}${userKey(username)}`;
    $("backupExportButton").hidden = !username || !storage.get(`wt-save-backup:${scope}:before-cloud`);
  }
  async function api(url, options = {}) {
    if (servicePaused && url !== "/api/health" && url !== "/api/account/logout") {
      const error = new Error("玩家服务已关闭，请等待管理员重新开启"); error.status = 503; error.code = "SERVICE_DISABLED"; throw error;
    }
    const response = await fetch(url, { ...options, credentials: "same-origin", cache: "no-store", headers: { "Content-Type": "application/json", ...options.headers }, signal: AbortSignal.timeout(8000) });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const translations = { "Invalid credentials": "用户名或密码不正确", "Username unavailable": "用户名已被使用", "Invalid username": "用户名需要 2–18 个字符，可使用文字、数字、空格、下划线或连字符", "Account suspended": "账号已被停用", "Authentication required": "请重新登录" };
      const error = new Error(translations[payload.error] || payload.error || `请求失败 (${response.status})`);
      error.status = response.status; error.code = payload.code; error.retryAfter = Number(response.headers.get("retry-after")) || 0;
      if (error.code === "SERVICE_DISABLED") pauseService();
      throw error;
    }
    return payload;
  }
  function showConflict() { conflict = true; $("cloudConflict").hidden = false; status("存档存在冲突，等待选择"); backup(adapter.getCollection(), "conflict"); }
  function schedule() {
    clearTimeout(timer);
    if (servicePaused || mode !== "online" || !username || !ready || conflict || !dirty) return;
    const delay = Date.now() - firstDirtyAt > 10000 ? 0 : retryDelay;
    timer = setTimeout(() => flush(), delay);
  }
  function markDirty() {
    if (mode === "local") {
      if (!adapter.storageAvailable()) status("浏览器未允许持久存储 · 请导出存档，刷新会清空本次进度");
      return;
    }
    if (mode !== "online" || !username || !ready) return;
    if (!dirty) firstDirtyAt = Date.now();
    if (saveAttempt) saveAttempt.edited = true;
    dirty = true; sequence++; persistMeta(); status(conflict ? "存档存在冲突，等待选择" : "等待同步"); schedule();
  }
  function snapshotSlots(collection) {
    return new Map(Object.entries(collection?.slots || {}).map(([id, slot]) => {
      const { records = [], inventory = [], ...state } = slot.state;
      return [id, {
        shape: JSON.stringify({ ...slot, state }),
        records: Array.isArray(records) ? records.map(item => JSON.stringify(item)) : null,
        inventory: Array.isArray(inventory) ? inventory.map(item => JSON.stringify(item)) : null
      }];
    }));
  }
  function listChanges(items, next, previous, prepend) {
    const offset = prepend && previous.length ? Math.max(0, next.indexOf(previous[0])) : 0;
    const edits = [];
    for (let i = 0; i < next.length; i++) {
      if (i < offset || i - offset >= previous.length || next[i] !== previous[i - offset]) edits.push([i, items[i]]);
    }
    return {
      changed: edits.length > 0 || offset > 0 || next.length !== previous.length,
      value: edits.length >= next.length ? items : { length: next.length, offset, edits }
    };
  }
  function changedSlots(collection, snapshot) {
    const entries = [];
    for (const [id, slot] of Object.entries(collection.slots)) {
      const next = snapshot.get(id), previous = cloudCheckpoint?.get(id);
      if (!previous?.records || !previous.inventory || !next.records || !next.inventory) {
        entries.push([id, slot]);
        continue;
      }
      const records = listChanges(slot.state.records || [], next.records, previous.records, true);
      const inventory = listChanges(slot.state.inventory || [], next.inventory, previous.inventory, false);
      if (next.shape !== previous.shape || records.changed || inventory.changed) {
        entries.push([id, { ...slot, state: { ...slot.state, records: records.value, inventory: inventory.value } }]);
      }
    }
    return Object.fromEntries(entries);
  }
  function makeSaveAttempt(collection, context) {
    const id = typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
    const snapshot = snapshotSlots(collection);
    const body = JSON.stringify({
      ...context, requestId: id, activeId: collection.activeId, slotIds: [...snapshot.keys()],
      changes: changedSlots(collection, snapshot), score: adapter.getProfile(false, collection)
    });
    return { id, body, snapshot, edited: false };
  }
  async function flush() {
    clearTimeout(timer);
    if (servicePaused || pending || !ready || !dirty || !username || conflict) return pending;
    const token = generation, savedSequence = sequence, collection = adapter.getCollection();
    status("同步中");
    pending = (async () => {
      try {
        const headers = { "X-Silver-Box-Compact": "1" };
        const context = { expectedRevision: revision, season: currentSeason };
        let payload, attempt, legacyProfile;
        if (incrementalSync) {
          attempt = saveAttempt ??= makeSaveAttempt(collection, context);
          persistMeta();
          try {
            payload = await api("/api/saves/sync", { method: "POST", body: attempt.body });
          } catch (error) {
            if (error.status !== 404 || token !== generation) throw error;
            incrementalSync = false;
            cloudCheckpoint = null;
            attempt = saveAttempt = null;
            persistMeta();
          }
        }
        if (!payload) {
          legacyProfile = adapter.getProfile(true, collection);
          payload = await api("/api/saves", { method: "PUT", headers, body: JSON.stringify({ ...context, collection }) });
        }
        if (token !== generation || context.season !== currentSeason) return;
        if (payload.revision !== context.expectedRevision + 1) throw new Error("未收到有效的同步确认");
        if (attempt) {
          const aligned = [...attempt.snapshot].every(([id, slot]) => (
            payload.counts?.[id]?.[0] === slot.records?.length && payload.counts?.[id]?.[1] === slot.inventory?.length
          ));
          cloudCheckpoint = aligned ? attempt.snapshot : null;
        }
        saveAttempt = null;
        revision = payload.revision; dirty = attempt ? attempt.edited : sequence !== savedSequence;
        retryDelay = 3000; firstDirtyAt = Date.now(); persistMeta();
        status(dirty ? "等待同步" : "已保存到云端");
        if (legacyProfile) {
          await api("/api/leaderboard", { method: "POST", headers, body: JSON.stringify({ ...legacyProfile, season: context.season }) }).catch((error) => {
            if (token === generation && (error.status === 401 || error.status === 403)) { ready = false; status("会话失效，请重新登录", true); }
          });
        }
      } catch (error) {
        if (token !== generation) return;
        if (error.code === "SERVICE_DISABLED") status("");
        else if (error.code === "SEASON_CHANGED") {
          ready = false;
          let meta;
          try { meta = await api("/api/seasons"); } catch { /* The retry button can refresh the season first. */ }
          if (token !== generation) return;
          if (!applySeasonMeta(meta)) { status("暂时无法读取最新赛季，请重试", true); return; }
          adapter?.toast?.(`已切换到 S${currentSeason} 赛季`, "info");
          await attachAccount(username);
          return;
        }
        else if (error.status === 409) showConflict();
        else if (error.status === 401 || error.status === 403) { ready = false; status("会话失效，请重新登录", true); }
        else if (error.status === 400 || error.status === 413 || error.status === 428) { ready = false; status(error.message, true); }
        else { retryDelay = Math.max(error.retryAfter * 1000, Math.min(30000, retryDelay * 2)); firstDirtyAt = Date.now(); status(adapter.storageAvailable() ? "离线 · 进度已保存在此设备" : "离线 · 请导出存档，当前浏览器不允许持久存储", true); }
      } finally {
        if (token === generation) { pending = null; if (dirty) schedule(); }
      }
    })();
    return pending;
  }
  async function attachAccount(name) {
    if (guestSession && !username) localSeed = adapter.getScopedCollection() || adapter.getCollection();
    guestSession = false;
    const token = ++generation;
    cloudCheckpoint = null;
    pending = null; saveAttempt = null;
    clearTimeout(timer); username = name; ready = false; conflict = false; $("cloudConflict").hidden = true; accountButton();
    storage.set("wt-last-account", username);
    const cached = adapter.getScopedCollection();
    const meta = parse(storage.get(metaKey()), { revision: 0, dirty: false });
    revision = Number(meta.revision) || 0; dirty = Boolean(meta.dirty && cached); sequence = 0;
    if (cached) adapter.setCollection(cached);
    status("正在读取云存档");
    try {
      const payload = await api("/api/saves");
      if (token !== generation) return;
      if (incrementalSync && payload.collection) cloudCheckpoint = snapshotSlots(payload.collection);
      if (dirty && meta.receipt?.id && payload.saveRequestId === meta.receipt.id && payload.revision === revision + 1) {
        revision = payload.revision;
        dirty = meta.receipt.edited === true;
      }
      if (dirty) {
        ready = true;
        if (payload.revision !== revision) showConflict(); else { persistMeta(); firstDirtyAt = Date.now(); schedule(); }
      } else {
        backup(cached || localSeed, "before-cloud");
        revision = payload.revision;
        adapter.setCollection(payload.collection || cached || localSeed);
        ready = true; dirty = !payload.collection; persistMeta();
        if (dirty) { firstDirtyAt = Date.now(); await flush(); } else status("已保存到云端");
      }
    } catch (error) {
      if (token !== generation) return;
      if (cached && !error.status) { ready = true; firstDirtyAt = Date.now(); status("离线 · 进度已保存在此设备", true); schedule(); }
      else { ready = false; status(error.message, true); }
    }
    accountButton();
  }
  async function retryAccount() {
    await checkService();
    if (!servicePaused && !ready) await initializeSession();
  }
  async function initializeSession() {
    try {
      const account = await api("/api/account/session");
      if (account.adminEntry) updateAdminEntry(account.adminEntry);
      await attachAccount(account.username);
    }
    catch (error) {
      if (servicePaused) { accountButton(); return; }
      if (error.status === 401) {
        generation++; username = ""; ready = false; guestSession = true; lastGuestCount = guestUsed();
        const fallbackSeed = adapter.createInitialCollection ? adapter.createInitialCollection() : localSeed;
        localSeed = adapter.getScopedCollection() || fallbackSeed;
        adapter.setCollection(localSeed); status("游客模式");
      }
      else {
        const cachedName = storage.get("wt-last-account");
        if (cachedName) await attachAccount(cachedName); else status("网络不可用，请稍后重试", true);
      }
      accountButton();
    }
  }
  function promptLogin(reason = "") {
    if (servicePaused) { adapter.toast("玩家服务已关闭，请等待管理员重新开启", "info"); return; }
    if (mode === "pending") { adapter.toast("正在识别运行模式，请稍候", "info"); return; }
    $("accountReason").textContent = typeof reason === "string" ? reason : "";
    $("accountReason").hidden = !$("accountReason").textContent;
    $("accountError").textContent = ""; $("accountUsername").value = username || storage.get("wt-last-account") || ""; window.LotteryUI.openDialog("accountModal"); accountButton();
  }
  async function logout() {
    $("accountLogoutButton").disabled = true;
    try {
      await flush();
      const logoutRes = await api("/api/account/logout", { method: "POST", body: "{}" });
      updateAdminEntry(logoutRes?.adminEntry || "");
      generation++; clearTimeout(timer); saveAttempt = null; pending = null; backup(adapter.getCollection(), "logout");
      username = ""; ready = false; dirty = false; conflict = false; $("cloudConflict").hidden = true;
      storage.set("wt-last-account", ""); guestSession = true; lastGuestCount = guestUsed();
      localSeed = adapter.getScopedCollection() || localSeed; adapter.setCollection(localSeed); accountButton(); window.LotteryUI.closeDialog("accountModal"); status("已退出 · 登录后继续同步");
    } catch (error) { $("accountError").textContent = `退出失败：${error.message}`; }
    finally { $("accountLogoutButton").disabled = false; }
  }
  async function resolveConflict(useLocal) {
    const token = generation;
    $("loadCloudButton").disabled = $("replaceCloudButton").disabled = true;
    try {
      const payload = await api("/api/saves");
      if (token !== generation) return;
      backup(adapter.getCollection(), "conflict"); revision = payload.revision;
      saveAttempt = null;
      cloudCheckpoint = incrementalSync && payload.collection ? snapshotSlots(payload.collection) : null;
      if (!useLocal && payload.collection) adapter.setCollection(payload.collection);
      dirty = useLocal || !payload.collection; conflict = false; ready = true; $("cloudConflict").hidden = true; persistMeta();
      if (dirty) { sequence++; await flush(); } else status("已载入云端存档");
    } catch (error) { status(error.message, true); }
    finally { $("loadCloudButton").disabled = $("replaceCloudButton").disabled = false; }
  }
  async function loadLeaderboard(requestedSeason = leaderboardSeason || currentSeason) {
    if (mode !== "online") return;
    const request = ++leaderboardRequest;
    const seasonAtRequest = currentSeason;
    const seasonId = Number(requestedSeason) || currentSeason;
    leaderboardSeason = seasonId;
    $("leaderboardTitle").textContent = "站内出货排行榜";
    const descriptions = document.querySelectorAll?.("#leaderboardModal .leaderboard-section p") || [];
    if (descriptions[0]) descriptions[0].textContent = "至少开启 1,000 次且获得史诗奖励的玩家，按总出货排序。";
    if (descriptions[1]) descriptions[1].textContent = "史诗及以上奖励数量 ÷ 开启次数；保留账号的最高统计记录。";
    $("shipmentLeaderboard").innerHTML = '<li class="leaderboard-empty">正在加载</li>';
    $("rateLeaderboard").innerHTML = "";
    try {
      const payload = await api(`/api/leaderboard?season=${encodeURIComponent(seasonId)}`);
      if (request !== leaderboardRequest) return;
      if (Number(payload.currentSeason) < currentSeason) {
        if (seasonAtRequest !== currentSeason) return loadLeaderboard(seasonId);
        throw new Error("赛季信息正在更新，请重新打开排行榜");
      }
      const changed = applySeasonMeta(payload);
      const attachment = changed && username && !servicePaused ? attachAccount(username) : null;
      adapter.renderLeaderboard(payload);
      await attachment;
    } catch (error) {
      if (request === leaderboardRequest) $("shipmentLeaderboard").textContent = `加载失败：${error.message}`;
    }
  }
  async function loadArchiveWarehouse(seasonId = 1) {
    if (mode !== "online" || !username) {
      return { exists: false, season: Number(seasonId) || 1, status: "sealed", readonly: true, requiresLogin: true, summary: { opened: 0, spent: 0, epic: 0, bestRarity: null, slotCount: 0, balanceTotal: 0 }, inventory: [] };
    }
    return api(`/api/warehouse/archive?season=${encodeURIComponent(seasonId)}`);
  }
  const presenceId = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`;
  async function heartbeat() {
    if (mode !== "online" || servicePaused) return;
    try {
      const result = await api("/api/presence", { method: "POST", body: JSON.stringify({ sessionId: presenceId }) });
      $("onlineCount").textContent = String(result.online);
      if (guestSession) status(`游客模式 · ${result.online} 人在线`);
      if (username && ready && !dirty && !conflict) status(`已保存到云端 · ${result.online} 人在线`);
    } catch { /* Offline state is reported by the save synchronization. */ }
    if (dirty) flush();
  }
  async function announcement() {
    try {
      const item = await api("/api/announcement");
      if (!item.published || !item.message || storage.get("wt-announcement-dismissed") === item.id) return;
      $("announcementTitle").textContent = item.title; $("announcementMessage").textContent = item.message; $("siteAnnouncement").hidden = false;
      $("closeAnnouncement").onclick = () => { storage.set("wt-announcement-dismissed", item.id); $("siteAnnouncement").hidden = true; };
    } catch { /* Announcements are optional. */ }
  }
  async function init(nextAdapter) {
    adapter = nextAdapter; localSeed = adapter.getCollection();
    $("accountButton").addEventListener("click", promptLogin);
    $("backupExportButton").addEventListener("click", () => {
      const scope = `${currentSeason > 1 ? `s${currentSeason}:` : ""}${userKey(username)}`;
      const value = parse(storage.get(`wt-save-backup:${scope}:before-cloud`));
      if (!value?.collection) return;
      const url = URL.createObjectURL(new Blob([JSON.stringify({ app: "war-thunder-silver-box-lottery", format: 2, collection: value.collection }, null, 2)], { type: "application/json" }));
      const anchor = document.createElement("a"); anchor.href = url; anchor.download = "同步前存档备份.json"; document.body.appendChild(anchor); anchor.click(); anchor.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
    });
    for (const [id, value] of [["loginTab", false], ["registerTab", true]]) $(id).addEventListener("click", () => {
      registering = value; $("loginTab").classList.toggle("active", !value); $("registerTab").classList.toggle("active", value);
      $("accountTitle").textContent = value ? "创建玩家账号" : "登录玩家账号"; $("accountSubmitButton").textContent = value ? "注册并继续" : "登录并继续";
      $("accountUsernameLabel").textContent = value ? "用户名（可以使用中文名）" : "用户名";
      $("accountPassword").autocomplete = value ? "new-password" : "current-password";
    });
    $("accountForm").addEventListener("submit", async (event) => {
      event.preventDefault(); $("accountSubmitButton").disabled = true; $("accountError").textContent = "";
      try {
        const data = await api(`/api/account/${registering ? "register" : "login"}`, { method: "POST", body: JSON.stringify({ username: $("accountUsername").value.trim(), password: $("accountPassword").value }) });
        $("accountPassword").value = ""; if (data.adminEntry) updateAdminEntry(data.adminEntry); await attachAccount(data.username); window.LotteryUI.closeDialog("accountModal");
      } catch (error) { $("accountError").textContent = error.message; }
      finally { $("accountSubmitButton").disabled = servicePaused; }
    });
    $("accountLogoutButton").addEventListener("click", logout);
    $("loadCloudButton").addEventListener("click", () => resolveConflict(false)); $("replaceCloudButton").addEventListener("click", () => resolveConflict(true));
    $("syncRetryButton").addEventListener("click", () => ready ? flush() : retryAccount());
    $("serviceCheckButton").addEventListener("click", checkService);
    window.addEventListener("storage", event => {
      if (event.key === guestCounterKey() && guestSession) adapter.updateAvailability();
    });
    window.addEventListener("online", () => { if (mode === "online") { if (servicePaused) { checkService(); return; } retryDelay = 3000; if (ready) flush(); else retryAccount(); } });
    try {
      const health = await api("/api/health");
      incrementalSync = health.saveSync === 1;
      applySeasonMeta(health);
      updateAdminEntry(health.adminEntry || "");
      mode = health.localOnly ? "local" : "online";
      storage.set("wt-runtime-mode", mode);
      if (mode === "online" && health.serviceEnabled === false) pauseService();
    } catch { mode = storage.get("wt-runtime-mode") || (window.location?.protocol === "file:" ? "local" : "online"); }
    if (currentSeason > 1 && adapter?.createInitialCollection) {
      localSeed = adapter.getScopedCollection() || adapter.createInitialCollection();
    }
    accountButton();
    if (mode === "local") { ready = true; status(adapter.storageAvailable() ? "本地模式 · 进度保存在此浏览器" : "浏览器未允许持久存储 · 请导出存档，刷新会清空本次进度"); }
    else if (servicePaused) {
      username = storage.get("wt-last-account") || "";
      if (username) { const cached = adapter.getScopedCollection(); if (cached) adapter.setCollection(cached); }
      accountButton(); status("");
    } else { await initializeSession(); startPresence(); }
  }
  window.LotteryCloud = {
    init(adapter) {
      initialization = init(adapter).finally(() => { initialization = null; });
      return initialization;
    },
    guestRemaining, requestOpening, promptGuestLimit,
    storageKey: (key) => scopedKey(key, username, currentSeason),
    storageKeyForSeason: (key, season) => scopedKey(key, username, season),
    scopedKey,
    currentSeason: () => currentSeason,
    seasons: () => structuredClone(seasons),
    isLoggedIn: () => Boolean(username),
    isOnline: () => mode === "online", onlineLabel: () => servicePaused ? "已关闭" : mode === "online" ? "在线" : "本地", canPlay: () => mode === "local" || (!servicePaused && mode === "online" && Boolean(username) && ready), markDirty, promptLogin, loadLeaderboard, loadArchiveWarehouse, flush, checkService,
    replaceCollection(collection) { backup(adapter.getCollection(), "import-replaced"); adapter.setCollection(collection); markDirty(); }
  };
})();
