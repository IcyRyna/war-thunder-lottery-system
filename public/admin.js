"use strict";

const $ = (selector) => document.querySelector(selector);
const loginPanel = $("#loginPanel");
const usersPanel = $("#usersPanel");
const passwordInput = $("#adminPassword");
const loginButton = $("#adminLoginButton");
const errorElement = $("#adminError");
const usersBody = $("#usersBody");
const userSummary = $("#userSummary");
const refreshButton = $("#refreshUsersButton");
const announcementTitleInput = $("#announcementTitleInput");
const announcementMessageInput = $("#announcementMessageInput");
const announcementPublished = $("#announcementPublished");
const saveAnnouncementButton = $("#saveAnnouncementButton");
const inventoryModal = $("#inventoryModal");
const inventoryModalTitle = $("#inventoryModalTitle");
const inventoryModalMeta = $("#inventoryModalMeta");
const inventoryModalGrid = $("#inventoryModalGrid");
const tokenKey = "wt-silver-box-admin-session-v1";
const numberFormat = new Intl.NumberFormat("zh-CN");
let usersByKey = new Map();

function adminToken() { return sessionStorage.getItem(tokenKey) || ""; }
function escapeHtml(value) { return String(value ?? "").replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]); }
function safeImage(item) {
  const image = String(item?.image ?? "");
  return image && !image.startsWith("data:") ? `assets/${image.replace(/^assets\//, "")}` : "";
}
function kindLabel(item) {
  return ({ vehicle: "载具", currency: "银狮", booster: "增益方案", collectible: "收藏品", other: "奖励" })[item?.category] || item?.rewardType || "奖励";
}
function ipMarkup(user) {
  const ip = user.lastIp || "-";
  const label = user.ipGeo?.label || (ip === "-" ? "未记录" : "正在解析");
  return `<td class="ip-cell"><strong>${escapeHtml(ip)}</strong><small>${escapeHtml(label)}</small></td>`;
}
function renderUsers(users) {
  usersByKey = new Map(users.map((user) => [user.key, user]));
  userSummary.textContent = `共 ${numberFormat.format(users.length)} 个账号 · IP 地理信息后台缓存解析`;
  usersBody.innerHTML = users.length ? users.map((user) => {
    const stats = user.profile?.opened ?? 0;
    const epic = user.profile?.epic ?? 0;
    const rate = stats ? `${(epic / stats * 100).toFixed(2)}%` : "0.00%";
    const banned = Boolean(user.bannedAt);
    const inventoryCount = Math.max(0, Number(user.profile?.inventoryCount) || 0);
    return `<tr><td>${escapeHtml(user.username)}</td>${ipMarkup(user)}<td>${numberFormat.format(stats)}</td><td><span class="sl-stat"><img src="assets/silver-lion-head.png" alt="">${numberFormat.format(user.profile?.spent ?? 0)}</span></td><td class="stat-epic">${numberFormat.format(epic)}</td><td>${rate}</td><td class="${banned ? "banned" : "active"}">${banned ? "已封禁" : "正常"}</td><td><button class="inventory-button" data-inventory-key="${escapeHtml(user.key)}" type="button">查看仓库${inventoryCount ? ` (${inventoryCount})` : ""}</button></td><td><button class="ban-button ${banned ? "is-banned" : ""}" data-user-key="${escapeHtml(user.key)}" data-banned="${banned}" type="button">${banned ? "解封" : "封禁"}</button></td></tr>`;
  }).join("") : '<tr><td colspan="9" class="muted">暂无账号</td></tr>';
}
async function api(url, options = {}) {
  const response = await fetch(url, { ...options, credentials: "same-origin", headers: { "Content-Type": "application/json", "X-Admin-Token": adminToken(), ...(options.headers || {}) }, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `请求失败 (${response.status})`);
  return payload;
}
async function loadUsers() {
  refreshButton.disabled = true;
  try { renderUsers((await api("/api/admin/users")).users || []); }
  catch (error) {
    if (String(error.message).includes("authentication")) { sessionStorage.removeItem(tokenKey); usersPanel.hidden = true; loginPanel.hidden = false; errorElement.textContent = "管理员会话已过期"; }
    else errorElement.textContent = error.message;
  } finally { refreshButton.disabled = false; }
}
async function loadAnnouncement() {
  const announcement = await api("/api/admin/announcement");
  announcementTitleInput.value = announcement.title || "";
  announcementMessageInput.value = announcement.message || "";
  announcementPublished.checked = Boolean(announcement.published);
}
async function login() {
  loginButton.disabled = true; errorElement.textContent = "";
  try {
    const payload = await api("/api/admin/login", { method: "POST", headers: { "X-Admin-Token": "" }, body: JSON.stringify({ password: passwordInput.value }) });
    sessionStorage.setItem(tokenKey, payload.token); passwordInput.value = ""; loginPanel.hidden = true; usersPanel.hidden = false; await Promise.all([loadUsers(), loadAnnouncement()]);
  } catch (error) { errorElement.textContent = error.message; }
  finally { loginButton.disabled = false; }
}
function openInventory(user) {
  const items = user?.profile?.inventory || [];
  inventoryModalTitle.textContent = `${user?.username || "玩家"} 的仓库`;
  inventoryModalMeta.textContent = `${numberFormat.format(items.length)} 种堆叠物品 · 抽取 ${numberFormat.format(user?.profile?.opened || 0)} 次`;
  inventoryModalGrid.innerHTML = items.length ? items.map((item) => {
    const image = safeImage(item);
    return `<article class="admin-inventory-item rarity-${escapeHtml(item.rarity || "common")}"><span class="admin-inventory-count">x${numberFormat.format(item.quantity || 1)}</span>${image ? `<img src="${escapeHtml(image)}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'admin-inventory-fallback',textContent:'素材缺失'}))">` : '<span class="admin-inventory-fallback">待同步素材</span>'}<strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(kindLabel(item))} · ${escapeHtml(item.rarity || "common")}</small></article>`;
  }).join("") : '<p class="muted">该玩家仓库为空。</p>';
  inventoryModal.hidden = false;
  document.body.style.overflow = "hidden";
}
function closeInventory() { inventoryModal.hidden = true; document.body.style.overflow = ""; }

loginButton.addEventListener("click", login);
passwordInput.addEventListener("keydown", (event) => { if (event.key === "Enter") login(); });
refreshButton.addEventListener("click", () => Promise.all([loadUsers(), loadAnnouncement()]));
saveAnnouncementButton.addEventListener("click", async () => {
  saveAnnouncementButton.disabled = true;
  try {
    await api("/api/admin/announcement", { method: "POST", body: JSON.stringify({ title: announcementTitleInput.value, message: announcementMessageInput.value, published: announcementPublished.checked }) });
    errorElement.textContent = announcementPublished.checked ? "公告已发布" : "公告已保存为关闭状态";
  } catch (error) { errorElement.textContent = error.message; }
  finally { saveAnnouncementButton.disabled = false; }
});
usersBody.addEventListener("click", async (event) => {
  const inventoryButton = event.target.closest("[data-inventory-key]");
  if (inventoryButton) {
    inventoryButton.disabled = true;
    try {
      const payload = await api(`/api/admin/users/inventory?key=${encodeURIComponent(inventoryButton.dataset.inventoryKey)}`);
      openInventory(payload.user);
    } catch (error) { errorElement.textContent = error.message; }
    finally { inventoryButton.disabled = false; }
    return;
  }
  const button = event.target.closest("[data-user-key]");
  if (!button) return;
  button.disabled = true;
  try { await api("/api/admin/users/ban", { method: "POST", body: JSON.stringify({ key: button.dataset.userKey, banned: button.dataset.banned !== "true" }) }); await loadUsers(); }
  catch (error) { errorElement.textContent = error.message; }
  finally { button.disabled = false; }
});
$("#closeInventoryButton").addEventListener("click", closeInventory);
inventoryModal.addEventListener("click", (event) => { if (event.target.closest("[data-close-inventory]")) closeInventory(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !inventoryModal.hidden) closeInventory(); });

if (adminToken()) { loginPanel.hidden = true; usersPanel.hidden = false; Promise.all([loadUsers(), loadAnnouncement()]); } else passwordInput.focus();
