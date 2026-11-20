"use strict";
// Old saves keep their canonical item IDs and paths. Only the presentation URL changes.
window.rewardThumbnail = function rewardThumbnail(item) {
  const base = String(item.image || "").replace(/^assets\//, "").split("?")[0];
  let key = item.orderIcon || item.wagerIcon || base;
  if (item.wagerIcon?.endsWith("/wager_kills.svg") && [5, 10].includes(Number(item.wagerCount))) {
    key += "#" + Number(item.wagerCount);
  } else if (item.boosterType && Number.isSafeInteger(Number(item.boosterPercent))) {
    key = "boosters/" + item.boosterType + "-" + Number(item.boosterPercent) + ".png";
  } else if (item.stackKey === "universal-backup") {
    key = "backups.png";
  }
  const table = window.REWARD_THUMBNAILS;
  return typeof key === "string" && Object.hasOwn(table, key) ? "thumbnails/" + table[key] : "";
};


function resolvedPoolReward(box, picked, selected) {
  const name = typeof selected === "string" ? selected : selected?.name;
  const isVehicle = picked.poolKey === "vehicles" || picked.poolKey === "jackpot";
  const rewardType = isVehicle ? "vehicle" : selected?.rewardType || inferStoredRewardType(box, name);
  if (!rewardType) throw new Error(`Verified reward type is ambiguous: ${box.id}/${name}`);
  const delivery = deliveryForm(box.id, rewardType, name);
  return {
    ...picked,
    poolSummary: false,
    name,
    displayName: localizedRewardName(name, rewardType, box.id),
    rarity: isVehicle ? picked.rarity : collectibleRarity(rewardType, delivery, picked.rarity),
    rewardType,
    image: window.REWARD_CATALOG.displayImage(name, rewardType, box.id),
    fit: rewardType === "profile" || rewardType === "loading" ? "cover" : "contain",
    delivery,
    boxId: box.id
  };
}

function itemVisualMarkup(item, extraClass = "") {
  const thumbnail = window.rewardThumbnail(item);
  if (thumbnail && !item.poolSummary) {
    const original = item.image && ["collectible", "vehicle"].includes(item.category)
      ? window.REWARD_CATALOG.displayImage(item.name, rewardArtKind(item), item.boxId) : "";
    const fallback = original ? ` data-reward-original="assets/${escapeHtml(original)}"` : "";
    return `<img class="reward-thumbnail contain ${escapeHtml(extraClass)}" loading="lazy" decoding="async" src="assets/${thumbnail}" alt="${escapeHtml(item.displayName || item.name || "")}" data-reward-type="${escapeHtml(rewardArtKind(item))}"${fallback} onerror="window.WTRewardImageError(this)">`;
  }
  if (item.orderIcon) {
    return `<span class="reward-layered-icon order-art ${extraClass}" role="img" aria-label="${escapeHtml(item.name || "作战指令")}"><img class="layer-base" loading="lazy" decoding="async" src="assets/official-orders/items_orders_bg.png" alt=""><img class="layer-order-mark" loading="lazy" decoding="async" src="assets/${escapeHtml(item.orderIcon)}" alt=""></span>`;
  }
  if (item.wagerIcon) {
    const count = Number.isFinite(Number(item.wagerCount)) && Number(item.wagerCount) > 1 ? `<b class="wager-count">${Math.floor(Number(item.wagerCount))}</b>` : "";
    return `<span class="reward-layered-icon wager-art ${extraClass}" role="img" aria-label="${escapeHtml(item.name || "任务合同")}"><img class="layer-base" loading="lazy" decoding="async" src="assets/official-wagers/wager_background.png" alt=""><img class="layer-wager-lion" loading="lazy" decoding="async" src="assets/official-wagers/item_type_warpoints.svg" alt=""><img class="layer-wager-mark" loading="lazy" decoding="async" src="assets/${escapeHtml(item.wagerIcon)}" alt="">${count}</span>`;
  }
  if (item.boosterType && Number.isFinite(Number(item.boosterPercent))) {
    const type = item.boosterType === "sl" ? "sl" : "rp";
    const percent = Math.max(0, Math.floor(Number(item.boosterPercent)));
    const raster = boosterArtPath(type, percent);
    return `<img loading="lazy" decoding="async" class="contain booster-card-raster ${extraClass}" src="assets/${raster}" alt="${escapeHtml(item.name || `${percent}% Booster`)}" data-reward-type="consumable" data-reward-image-class="${escapeHtml(extraClass)}" onerror="window.WTRewardImageError(this)">`;
  }
  if (item.poolSummary) {
    const label = POOL_LABELS[item.poolKey] || "官方奖池";
    const box = item.box || BOXES.find((entry) => entry.id === item.boxId);
    const representative = box && item.poolKey ? poolItems(box, item.poolKey)[0] : null;
    if (representative) {
      const presentation = poolItemPresentation(box, item.poolKey, representative);
      if (presentation.image) {
        // Keep the real catalog artwork, but never copy the representative
        // vehicle's delivery label into the whole pool summary.
        return itemVisualMarkup({ ...presentation, name: presentation.name, displayName: presentation.name, boxId: box.id }, extraClass);
      }
    }
    return `<span class="reward-pool-art ${extraClass}" role="img" aria-label="${escapeHtml(label)}"><i data-icon="layers-3"></i><small>${escapeHtml(label)}</small></span>`;
  }
  const resolvedImage = item.image || "";
  const image = resolvedImage === "wagers.png" || resolvedImage === "order-crossed.png"
    ? `${resolvedImage}?v=20260811-0051`
    : resolvedImage;
  if (!resolvedImage) return archivedRewardArtMarkup(item, extraClass);
  const src = String(image).startsWith("data:") ? image : `assets/${image}`;
  return `<img loading="lazy" decoding="async" class="${item.fit || "cover"} ${extraClass}" src="${src}" alt="${escapeHtml(item.name || "")}" data-reward-type="${escapeHtml(rewardArtKind(item))}" data-reward-image-class="${escapeHtml(extraClass)}" onerror="window.WTRewardImageError(this)">`;
}

function stageCaption(reward) {
  const name = stripDeliverySuffix(reward.displayName || reward.name);
  const unit = reward.category === "vehicle" && window.VEHICLE_STAGE_LABELS[String(reward.image || "").split("?")[0]];
  const silverIcon = "official-wagers/item_type_warpoints.svg";
  let value = "";
  let caption = name;
  let before = "";
  let after = "";
  if (Number.isFinite(reward.silver) && reward.silver > 0) {
    value = nf.format(reward.silver);
    after = silverIcon;
    caption = "银狮";
  } else if (reward.boosterType && Number.isFinite(Number(reward.boosterPercent))) {
    value = `+${Math.floor(Number(reward.boosterPercent))}%`;
    after = reward.boosterType === "sl" ? silverIcon : "stage-icons/item_type_rp.svg";
    caption = "增益方案";
  } else if (unit && reward.deliveryOutcome === "direct") {
    before = `stage-icons/${unit.country}.svg`;
    value = unit.name || name;
    caption = unit.role;
  } else if (reward.quantity > 1) {
    value = `×${Math.floor(reward.quantity)}`;
  }
  const icon = src => `<img src="assets/${escapeHtml(src)}" alt="">`;
  const tooltip = displayNameWithDelivery(name, reward);
  return `<div class="loot-caption" title="${escapeHtml(tooltip)}"><div class="loot-first-line">${before ? icon(before) : ""}${escapeHtml(value)}${after ? icon(after) : ""}</div><span class="loot-item-name">${escapeHtml(caption)}</span></div>`;
}
