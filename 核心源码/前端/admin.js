"use strict";
const $ = (selector) => document.querySelector(selector);
const tokenKey = 'wt-silver-box-admin-session-v2';
let token = ''; try { token = sessionStorage.getItem(tokenKey) || ''; } catch { /* Use an in-memory session. */ }
let users = [], lastFocus = null;
let serviceState = null, serviceBusy = false, usersLoaded = false, announcementLoaded = false, seasonsLoaded = false, seasonState = null, seasonBusy = false, activeInventoryKey = '', activeInventorySeason = null;
const nf = new Intl.NumberFormat('zh-CN');
const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
function message(text) { $('#adminError').textContent = text; }
function setToken(value) { token = value; try { if(value) sessionStorage.setItem(tokenKey,value); else sessionStorage.removeItem(tokenKey); } catch { /* Session remains in memory. */ } }
function showSession(active) { $('#loginPanel').hidden = active; $('#usersPanel').hidden = !active; $('#adminLogoutButton').hidden = !active; }
async function api(url, options = {}, timeoutMs = 10000) {
 const response = await fetch(url, {...options, credentials:'same-origin', headers:{'Content-Type':'application/json','X-Admin-Token':token}, cache:'no-store', signal:AbortSignal.timeout(timeoutMs)});
 const payload = await response.json().catch(()=>({}));
 if(!response.ok) { if(response.status === 401) { setToken(''); showSession(false); } const error=new Error(payload.error === 'Invalid credentials' ? '密码不正确' : payload.error || '请求失败'); error.status=response.status; throw error; }
 return payload;
}
let userOffset = 0, userTotal = 0, userRequest = 0, searchTimer;
function renderUsers() {
 const visible=users;
 $('#userSummary').textContent=userTotal ? `共 ${nf.format(userTotal)} 个账号 · 显示 ${userOffset+1}–${userOffset+users.length}` : '没有符合条件的账号';
 $('#prevUsers').disabled=userOffset===0;
 $('#nextUsers').disabled=userOffset+users.length>=userTotal;
 $('#usersBody').innerHTML=visible.length ? visible.map(user=>{
  const stats=user.profile || {}, banned=Boolean(user.bannedAt), rate=stats.opened ? (stats.epic/stats.opened*100).toFixed(2)+'%' : '0.00%';
  return '<tr><td>'+escapeHtml(user.username)+'</td><td class="ip-cell"><strong>'+escapeHtml(user.lastIp || '未记录')+'</strong><small>'+escapeHtml(user.ipGeo?.label || '')+'</small></td><td>'+nf.format(stats.opened || 0)+'</td><td>'+nf.format(stats.spent || 0)+'</td><td>'+nf.format(stats.epic || 0)+'</td><td>'+rate+'</td><td class="'+(banned?'banned':'active-status')+'">'+(banned?'已封禁':'正常')+'</td><td><button class="inventory-button" data-inventory-key="'+escapeHtml(user.key)+'" type="button">查看仓库</button></td><td><button class="ban-button '+(banned?'is-banned':'')+'" data-user-key="'+escapeHtml(user.key)+'" data-banned="'+banned+'" type="button">'+(banned?'解封':'封禁')+'</button></td></tr>';
 }).join('') : '<tr><td colspan="9" class="muted">没有符合条件的玩家账号</td></tr>';
}
async function loadUsers() {
 const request=++userRequest;
 $('#refreshUsersButton').disabled=true;
 const params=new URLSearchParams({offset:userOffset, q:$('#userSearch').value.trim(), status:$('#userStatusFilter').value});
 try {
   const page=await api('/api/admin/users?'+params);
   if(request!==userRequest) return;
   users=page.users; userTotal=page.total; usersLoaded=true;
   if(!users.length && userOffset && userTotal<=userOffset) { userOffset=Math.max(0,Math.floor((userTotal-1)/50)*50); return loadUsers(); }
   renderUsers();
 } catch(error) { if(request===userRequest) message('玩家列表加载失败：'+error.message); }
 finally { if(request===userRequest) $('#refreshUsersButton').disabled=false; }
}
function preview() { $('#previewTitle').textContent=$('#announcementTitleInput').value || '公告标题'; $('#previewMessage').textContent=$('#announcementMessageInput').value || '公告内容会显示在这里。'; $('#previewState').textContent=$('#announcementPublished').checked ? '将发布到抽奖页面' : '未发布'; }
async function loadAnnouncement() { const item=await api('/api/admin/announcement'); $('#announcementTitleInput').value=item.title || ''; $('#announcementMessageInput').value=item.message || ''; $('#announcementPublished').checked=Boolean(item.published); announcementLoaded=true; preview(); }
function updateServiceDraft() {
 const enabled=$('#serviceEnabledInput').checked, changed=serviceState && enabled!==serviceState.enabled;
 $('#serviceEnabledInput').disabled=serviceBusy || !serviceState;
 $('#serviceEnabledInput').setAttribute('aria-checked',String(enabled));
 $('#refreshServiceButton').disabled=serviceBusy;
 $('#saveServiceButton').disabled=serviceBusy || !changed;
 $('#saveServiceButton').textContent=serviceBusy ? '正在保存…' : changed ? (enabled ? '开启玩家服务' : '关闭玩家服务') : '状态已保存';
 $('#serviceDraftStatus').textContent=changed ? (enabled ? '待保存：开启服务' : '待保存：关闭服务') : serviceState ? (enabled ? '玩家可以正常访问' : '玩家服务暂停，后台可用') : '正在读取当前状态';
}
function renderService(state) {
 serviceState=state; $('#serviceEnabledInput').checked=state.enabled;
 $('#serviceStateBadge').textContent=state.enabled ? '运行中' : '已关闭';
 $('#serviceStateBadge').classList.toggle('is-enabled',state.enabled);
 $('#serviceUpdatedAt').textContent=state.updatedAt ? '最近修改：'+new Intl.DateTimeFormat('zh-CN',{dateStyle:'medium',timeStyle:'medium'}).format(new Date(state.updatedAt)) : '当前使用默认开启状态';
 updateServiceDraft();
}
async function loadService() {
 serviceBusy=true; updateServiceDraft();
 try { renderService(await api('/api/admin/service')); }
 catch(error) { $('#serviceFeedback').textContent='读取失败：'+error.message; }
 finally { serviceBusy=false; updateServiceDraft(); }
}
function renderSeasons(data) {
 seasonState = data;
 const code = `S${data.currentSeason}`;
 const nextCode = data.nextSeasonCode || `S${data.currentSeason + 1}`;
 const sealed = (data.seasons || []).filter(s => s.status === 'sealed');
 $('#seasonStateBadge').textContent = sealed.length ? `${code} 运行中 · 已封存 ${sealed.length} 季` : `${code} 运行中`;
 $('#seasonCurrentText').textContent = `${code}（第 ${data.currentSeason} 赛季）`;
 $('#seasonAccountsText').textContent = `${nf.format(data.totalAccounts || 0)} 个账号`;
 $('#seasonLeaderboardText').textContent = `${nf.format(data.activeLeaderboardPlayers || 0)} 人记录 · ${nf.format(data.qualifiedLeaderboardPlayers || 0)} 人上榜`;
 $('#seasonHistoryText').textContent = sealed.length ? sealed.map(s => `${s.code}（已封存）`).join('、') : '暂无封存赛季';
 $('#seasonConfirmLabel').textContent = `请输入 ${nextCode} 确认开启`;
 $('#seasonConfirmInput').placeholder = nextCode;
 $('#seasonRolloverButton').textContent = `开启 ${nextCode} 并封存 ${code}`;
 updateSeasonDraft();
}
function updateSeasonDraft() {
 const nextCode = seasonState?.nextSeasonCode || '';
 const matched = Boolean(seasonState && $('#seasonConfirmInput').value.trim().toUpperCase() === nextCode);
 $('#seasonConfirmInput').disabled = seasonBusy || !seasonState;
 $('#refreshSeasonButton').disabled = seasonBusy;
 $('#seasonRolloverButton').disabled = seasonBusy || !matched;
}
async function loadSeasons() {
 seasonBusy = true; updateSeasonDraft();
 try { renderSeasons(await api('/api/admin/seasons')); seasonsLoaded = true; }
 catch(error) { $('#seasonFeedback').textContent = '赛季状态读取失败：' + error.message; }
 finally { seasonBusy = false; updateSeasonDraft(); }
}
async function selectView(view) {
 for(const name of ['service','players','announcements','seasons']) $('#'+name+'View').hidden=name!==view;
 document.querySelectorAll('[data-admin-view]').forEach(item=>{ const active=item.dataset.adminView===view; item.classList.toggle('active',active); item.setAttribute('aria-current',active ? 'page' : 'false'); });
 if(view==='players' && !usersLoaded) await loadUsers();
 if(view==='announcements' && !announcementLoaded) await loadAnnouncement().catch(error=>message('公告加载失败：'+error.message));
 if(view==='seasons' && !seasonsLoaded) await loadSeasons();
}
async function loadDashboard() { usersLoaded=false; announcementLoaded=false; seasonsLoaded=false; serviceState=null; seasonState=null; $('#serviceFeedback').textContent=''; $('#seasonFeedback').textContent=''; await selectView('service'); await loadService(); }
$('#serviceEnabledInput').addEventListener('change',()=>{ $('#serviceFeedback').textContent=''; updateServiceDraft(); });
$('#refreshServiceButton').addEventListener('click',()=>{ $('#serviceFeedback').textContent=''; loadService(); });
$('#serviceForm').addEventListener('submit',async event=>{
 event.preventDefault(); if(serviceBusy || !serviceState || $('#serviceEnabledInput').checked===serviceState.enabled) return;
 const enabled=$('#serviceEnabledInput').checked, expectedRevision=serviceState.revision;
 serviceBusy=true; updateServiceDraft(); $('#serviceFeedback').textContent=enabled ? '正在开启服务…' : '正在关闭，等待已开始的请求完成…';
 try { renderService(await api('/api/admin/service',{method:'PUT',body:JSON.stringify({enabled,expectedRevision})})); $('#serviceFeedback').textContent=enabled ? '玩家服务已开启。' : '玩家服务已关闭，后台仍可访问。'; }
 catch(error) {
  $('#serviceFeedback').textContent='保存失败：'+error.message;
  try { renderService(await api('/api/admin/service')); $('#serviceFeedback').textContent+='。已刷新当前状态。'; }
  catch { serviceState=null; $('#serviceFeedback').textContent+='。请刷新状态确认结果。'; }
 }
 finally { serviceBusy=false; updateServiceDraft(); }
});
$('#adminLoginForm').addEventListener('submit',async event=>{
 event.preventDefault(); $('#adminLoginButton').disabled=true; message('');
 try { const payload=await api('/api/admin/login',{method:'POST',body:JSON.stringify({password:$('#adminPassword').value})}); setToken(payload.token); $('#adminPassword').value=''; showSession(true); await loadDashboard(); }
 catch(error) { message(error.message); }
 finally { $('#adminLoginButton').disabled=false; }
});
$('#adminLogoutButton').addEventListener('click',async()=>{
 $('#adminLogoutButton').disabled=true;
 try { await api('/api/admin/logout',{method:'POST',body:'{}'}); setToken(''); showSession(false); message('已退出管理后台'); }
 catch(error) { message('退出失败：'+error.message); }
 finally { $('#adminLogoutButton').disabled=false; }
});
$('#refreshUsersButton').addEventListener('click',loadUsers);
$('#userSearch').addEventListener('input',()=>{clearTimeout(searchTimer); userRequest++; userOffset=0; searchTimer=setTimeout(loadUsers,180);});
$('#userStatusFilter').addEventListener('change',()=>{userOffset=0; loadUsers();});
$('#prevUsers').addEventListener('click',()=>{userOffset=Math.max(0,userOffset-50); loadUsers();});
$('#nextUsers').addEventListener('click',()=>{if(userOffset+50<userTotal){userOffset+=50; loadUsers();}});
document.querySelectorAll('[data-admin-view]').forEach(button=>button.addEventListener('click',()=>selectView(button.dataset.adminView)));
for(const id of ['announcementTitleInput','announcementMessageInput','announcementPublished']) $('#'+id).addEventListener('input',preview);
$('#announcementForm').addEventListener('submit',async event=>{
 event.preventDefault(); $('#saveAnnouncementButton').disabled=true;
 try { await api('/api/admin/announcement',{method:'POST',body:JSON.stringify({title:$('#announcementTitleInput').value,message:$('#announcementMessageInput').value,published:$('#announcementPublished').checked})}); message($('#announcementPublished').checked ? '公告已发布' : '公告已保存为未发布状态'); }
 catch(error) { message(error.message); }
 finally { $('#saveAnnouncementButton').disabled=false; }
});
$('#seasonConfirmInput').addEventListener('input', () => { $('#seasonFeedback').textContent = ''; updateSeasonDraft(); });
$('#refreshSeasonButton').addEventListener('click', () => { $('#seasonFeedback').textContent = ''; loadSeasons(); });
async function pollRolloverStatus(targetSeason, fromSeason) {
 for (let attempt = 0; attempt < 90; attempt++) {
  await new Promise(resolve => setTimeout(resolve, 1500));
  let data;
  try {
   data = await api('/api/admin/seasons', {}, 25000);
  } catch (error) {
   if (error.status === 401 || error.status === 403) throw error;
   // Node single-threaded SQLite commit blocks polls briefly on large DBs; keep polling through transient timeouts/504.
   continue;
  }
  renderSeasons(data);
  if (data.currentSeason >= targetSeason || data.rolloverJob?.status === 'completed') {
   const job = data.rolloverJob;
   return {
    currentSeason: data.currentSeason,
    sealedAccounts: job?.sealedAccounts ?? data.totalAccounts ?? 0,
    sealedLeaderboardPlayers: job?.sealedLeaderboardPlayers ?? 0
   };
  }
  if (data.rolloverJob?.status === 'failed') {
   throw new Error(data.rolloverJob.error || `S${fromSeason} 封存切换失败`);
  }
 }
 throw new Error('后台仍在处理封存任务，请稍后点击“刷新赛季状态”确认');
}
$('#seasonRolloverForm').addEventListener('submit', async event => {
 event.preventDefault();
 if (seasonBusy || !seasonState) return;
 const fromSeason = seasonState.currentSeason;
 const targetSeason = fromSeason + 1;
 const nextCode = seasonState.nextSeasonCode || `S${targetSeason}`;
 const confirmCode = $('#seasonConfirmInput').value.trim().toUpperCase();
 if (confirmCode !== nextCode) return;
 seasonBusy = true; updateSeasonDraft();
 $('#seasonFeedback').textContent = `正在封存 S${fromSeason} 排行榜与全部玩家仓库并开启 ${nextCode}，请勿关闭页面…`;
 try {
  let result = await api('/api/admin/seasons/rollover', { method: 'POST', body: JSON.stringify({ expectedSeason: fromSeason, confirmCode, async: true }) }, 15000);
  if (result.accepted || result.status === 'running') {
   result = await pollRolloverStatus(targetSeason, fromSeason);
  }
  $('#seasonConfirmInput').value = '';
  usersLoaded = false;
  await loadSeasons();
  $('#seasonFeedback').textContent = `已完成切换：已封存 ${nf.format(result.sealedAccounts || 0)} 个玩家档案与 ${nf.format(result.sealedLeaderboardPlayers || 0)} 条榜单记录，当前进入 S${result.currentSeason}。`;
 } catch (error) {
  $('#seasonFeedback').textContent = '切换失败：' + error.message;
 } finally {
  seasonBusy = false; updateSeasonDraft();
 }
});
const inventoryGroups = [
 { id: "vehicle", label: "载具" },
 { id: "collectible", label: "收藏品" },
 { id: "consumable", label: "消耗品" },
 { id: "currency", label: "银狮" },
 { id: "other", label: "其他奖励" }
];
const inventoryRarities = ["common", "rare", "epic", "legendary"];
const inventoryCollator = new Intl.Collator("zh-CN", { numeric: true, sensitivity: "base" });
const collectibleTypes = ["camouflage", "decoration", "profile", "loading", "decal", "other"];
const collectibleLabels = { camouflage: "迷彩", decoration: "装饰", profile: "头像", loading: "加载画面", decal: "贴花", other: "其他收藏品" };

function describeInventoryItem(item) {
 const name = item.displayName || item.name || "奖励";
 const stack = String(item.stackKey || "");
 const image = String(item.image || "").replace(/^assets\//, "");
 const rarity = Math.max(0, inventoryRarities.indexOf(item.rarity));
 const delivery = ({ direct: "直接入库", coupon: "兑换券", mixed: "券或入库" })[item.deliveryOutcome] || "";
 const quantity = Number(item.quantity) || 1;
 const row = { item, name, rarity, delivery, quantity, order: 0, percent: 0 };
 if (item.category === "vehicle" || item.category === "currency") return { ...row, group: item.category };
 if (item.category === "collectible") {
  const type = collectibleTypes.indexOf(item.rewardType);
  return { ...row, group: "collectible", order: type < 0 ? collectibleTypes.length : type, label: type < 0 ? "" : collectibleLabels[item.rewardType] };
 }
 if (stack === "universal-backup" || image === "backups.png" || /通用备用载具|万能备份/.test(name)) {
  return { ...row, group: "consumable", order: 0, label: "备用载具" };
 }
 const booster = item.boosterType || /^(rp|sl)-booster/.exec(stack)?.[1] || /^boosters\/(rp|sl)-/.exec(image)?.[1];
 if (booster === "rp" || booster === "sl") {
  const percent = Number(item.boosterPercent) || Number(/(\d+)\s*%/.exec(name)?.[1]) || 0;
  return { ...row, group: "consumable", order: booster === "rp" ? 1 : 2, label: booster === "rp" ? "研发增益" : "银狮增益", percent };
 }
 if (item.orderIcon || stack.startsWith("battle-order") || name.includes("作战指令")) {
  return { ...row, group: "consumable", order: 3, label: "作战指令" };
 }
 if (item.wagerIcon || stack.startsWith("mission-wager") || name.includes("合同")) {
  return { ...row, group: "consumable", order: 4, label: "任务合同" };
 }
 return { ...row, group: item.category === "consumable" ? "consumable" : "other", order: 5 };
}

function compareInventoryItems(a, b) {
 return a.order - b.order || b.rarity - a.rarity || b.percent - a.percent ||
  inventoryCollator.compare(a.name, b.name) || inventoryCollator.compare(a.delivery, b.delivery) ||
  inventoryCollator.compare(a.item.boxId || "", b.item.boxId || "") || b.quantity - a.quantity;
}

function renderInventoryItem(row) {
 const { item, name, rarity, delivery, quantity, label } = row;
 const detail = delivery || label || "";
 const title = [name, item.name !== name ? item.name : "", detail].filter(Boolean).join(" · ");
 return `<article class="admin-inventory-item rarity-${inventoryRarities[rarity]}" title="${escapeHtml(title)}">
  <div class="admin-inventory-art">${rewardAssetMarkup(item, "", "admin")}
   <span class="admin-inventory-count">×${nf.format(quantity)}</span></div>
  <strong class="admin-inventory-name">${escapeHtml(name)}</strong>
  ${detail ? `<small class="admin-inventory-detail">${escapeHtml(detail)}</small>` : ""}
 </article>`;
}

function renderInventoryGroups(items) {
 const grouped = new Map(inventoryGroups.map(group => [group.id, []]));
 for (const item of items) {
  const row = describeInventoryItem(item);
  grouped.get(row.group).push(row);
 }
 return inventoryGroups.map(group => {
  const rows = grouped.get(group.id);
  if (!rows.length) return "";
  return `<section class="admin-inventory-group" aria-labelledby="inventory-group-${group.id}">
   <div class="admin-inventory-group-heading"><h3 id="inventory-group-${group.id}">${group.label}</h3><span>${nf.format(rows.length)} 种</span></div>
   <div class="admin-inventory-grid">${rows.sort(compareInventoryItems).map(renderInventoryItem).join("")}</div>
  </section>`;
 }).join("");
}

function renderInventorySeasonTabs(payload) {
 const container = $('#inventorySeasonTabs');
 const seasons = payload.seasons || seasonState?.seasons || [];
 if (seasons.length <= 1) { container.hidden = true; container.innerHTML = ''; return; }
 container.hidden = false;
 const shownSeason = activeInventorySeason || payload.currentSeason || seasons.at(-1).id;
 container.innerHTML = [...seasons].reverse().map(s => `<button type="button" data-inv-season="${s.id}" class="${s.id === shownSeason ? 'active' : ''}">${escapeHtml(s.code)}${s.status === 'sealed' ? ' 已封存(只读)' : ' 当前'}</button>`).join('');
}
function closeInventory() { $('#inventoryModal').hidden=true; $('.admin-shell').inert=false; document.body.style.overflow=''; activeInventoryKey=''; activeInventorySeason=null; lastFocus?.focus(); }
function openInventory(payload) {
 const user = payload.user || payload;
 const isSealed = Boolean(user.readonly);
 activeInventoryKey = user.key;
 activeInventorySeason = user.season || payload.currentSeason || 1;
 lastFocus = lastFocus || document.activeElement;
 const seasonTag = user.season ? `S${user.season}${isSealed ? ' 封存(只读)' : ''}` : '';
 $('#inventoryModalTitle').textContent = `${user.username} 的${seasonTag ? ` ${seasonTag} ` : ''}仓库`;
 const items = user.profile?.inventory || [];
 $('#inventoryModalMeta').textContent = `${nf.format(items.length)} 种物品 · 开启 ${nf.format(user.profile?.opened || 0)} 次` + (isSealed ? ' · 已封存不可修改' : '');
 renderInventorySeasonTabs(payload);
 const content = $('#inventoryModalGrid');
 content.innerHTML = items.length ? renderInventoryGroups(items)
  : `<p class="muted">${isSealed ? '该玩家在该赛季没有封存仓库记录。' : '该玩家仓库为空。'}</p>`;
 $('#inventoryModal').hidden = false; $('.admin-shell').inert = true; document.body.style.overflow = 'hidden'; $('#closeInventoryButton').focus();
 content.scrollTop = 0;
}
$('#inventorySeasonTabs').addEventListener('click', async event => {
 const btn = event.target.closest('[data-inv-season]');
 if (!btn || !activeInventoryKey) return;
 const season = Number(btn.dataset.invSeason);
 if (!Number.isSafeInteger(season) || season === activeInventorySeason) return;
 btn.disabled = true;
 try { openInventory(await api(`/api/admin/users/inventory?key=${encodeURIComponent(activeInventoryKey)}&season=${season}`)); }
 catch (error) { message('加载赛季仓库失败：' + error.message); }
 finally { btn.disabled = false; }
});
$('#usersBody').addEventListener('click',async event=>{
 const inventory=event.target.closest('[data-inventory-key]'), ban=event.target.closest('[data-user-key]'), button=inventory || ban;
 if(!button) return; button.disabled=true;
 try { if(inventory) { lastFocus=document.activeElement; openInventory(await api('/api/admin/users/inventory?key='+encodeURIComponent(inventory.dataset.inventoryKey))); } else { await api('/api/admin/users/ban',{method:'POST',body:JSON.stringify({key:ban.dataset.userKey,banned:ban.dataset.banned!=='true'})}); await loadUsers(); } }
 catch(error) { message(error.message); }
 finally { button.disabled=false; }
});
$('#closeInventoryButton').addEventListener('click',closeInventory); $('#inventoryModal').addEventListener('click',event=>{ if(event.target.hasAttribute('data-close-inventory')) closeInventory(); });
document.addEventListener('keydown', event => {
 const modal = $('#inventoryModal');
 if (modal.hidden) return;
 if (event.key === 'Escape') { closeInventory(); return; }
 if (event.key !== 'Tab') return;
 const focusable = [...modal.querySelectorAll('button:not(:disabled), [tabindex="0"]')].filter(node => node.getClientRects().length);
 const edge = event.shiftKey ? focusable[0] : focusable.at(-1);
 if (!modal.contains(document.activeElement) || document.activeElement === edge) {
  event.preventDefault();
  (event.shiftKey ? focusable.at(-1) : focusable[0])?.focus();
 }
});
window.LotteryIcons.refresh();
if(token) { showSession(true); loadDashboard(); } else {
 fetch('/api/admin/service', { credentials: 'same-origin', cache: 'no-store' }).then(r => r.ok ? (showSession(true), loadDashboard()) : $('#adminPassword').focus()).catch(() => $('#adminPassword').focus());
}
fetch('/api/health',{cache:'no-store'}).then(response=>response.json()).then(health=>{ if(health.localOnly) { message('当前为本地模式。使用联网模式启动后可管理账号和公告。'); $('#adminLoginButton').disabled=true; } }).catch(()=>message('无法连接服务，请检查后重试'));
