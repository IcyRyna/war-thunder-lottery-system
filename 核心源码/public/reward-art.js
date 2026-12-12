"use strict";
// The query prevents stale cached booster composites after a rebuild.
const BOOSTER_ART_VERSION = "20260827-1";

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
  return typeof key === "string" && table && Object.hasOwn(table, key) ? "thumbnails/" + table[key] : "";
};

function rewardAssetUrl(path, allowInline = false) {
  const source = String(path ?? "").replace(/^assets\//, "");
  if (allowInline && /^data:image\//i.test(source)) return source;
  return /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[a-zA-Z0-9_./-]+(?:\?v=[a-zA-Z0-9_-]{1,128})?$/.test(source)
    ? `assets/${source}` : "";
}

function boosterArtPath(type, percent) {
  const normalizedType = type === "sl" ? "sl" : "rp";
  const normalizedPercent = Math.max(0, Math.floor(Number(percent) || 0));
  return `boosters/${normalizedType}-${normalizedPercent}.png?v=${BOOSTER_ART_VERSION}`;
}

function layeredRewardMarkup(item, label, extraClass, mode) {
  const order = rewardAssetUrl(item.orderIcon);
  const wager = rewardAssetUrl(item.wagerIcon);
  if (!order && !wager) return "";
  const layer = (className, src) => `<img class="${className}" loading="lazy" decoding="async" src="${escapeHtml(src)}" alt="" onerror="window.WTRewardImageError(this)">`;
  const count = Number(item.wagerCount);
  const countMarkup = Number.isFinite(count) && count > 1 ? `<b class="wager-count">${Math.floor(count)}</b>` : "";
  const layers = order
    ? layer("layer-base", "assets/official-orders/items_orders_bg.png") + layer("layer-order-mark", order)
    : layer("layer-base", "assets/official-wagers/wager_background.png") +
      layer("layer-wager-lion", "assets/official-wagers/item_type_warpoints.svg") + layer("layer-wager-mark", wager) + countMarkup;
  return `<span class="reward-layered-icon ${order ? "order-art" : "wager-art"} ${escapeHtml(extraClass)}" role="img" aria-label="${escapeHtml(label)}" data-reward-mode="${mode}" data-reward-image-class="${escapeHtml(extraClass)}">${layers}</span>`;
}

function missingRewardMarkup(item, extraClass, mode) {
  return mode === "admin" ? '<span class="admin-inventory-fallback">暂无图片</span>' : archivedRewardArtMarkup(item, extraClass);
}

function rewardAssetMarkup(item, extraClass = "", mode = "player") {
  const label = item.displayName || item.name || "奖励";
  const thumb = rewardAssetUrl(window.rewardThumbnail(item));
  const layers = layeredRewardMarkup(item, label, extraClass, mode);
  const booster = item.boosterType && Number.isFinite(Number(item.boosterPercent));
  let originalPath = item.stackKey === "universal-backup" ? "backups.png" : item.image;
  if (booster) originalPath = boosterArtPath(item.boosterType, item.boosterPercent);
  else if (originalPath === "wagers.png" || originalPath === "order-crossed.png") originalPath += "?v=20260811-0051";
  if (thumb && mode === "player" && ["collectible", "vehicle"].includes(item.category)) {
    originalPath = window.REWARD_CATALOG?.displayImage(item.name, rewardArtKind(item), item.boxId);
  }
  const original = rewardAssetUrl(originalPath, mode === "player");
  if (!thumb && layers) return layers;
  if (!thumb && !original) return missingRewardMarkup(item, extraClass, mode);
  const fit = thumb || booster || item.fit === "contain" ? "contain" : "cover";
  const className = `${thumb ? "reward-thumbnail " : ""}${fit} ${extraClass}`;
  const fallback = thumb && original && !layers ? ` data-reward-original="${escapeHtml(original)}"` : "";
  const template = thumb && layers ? `<template data-reward-original-template>${layers}</template>` : "";
  return `<img class="${escapeHtml(className)}" loading="lazy" decoding="async" src="${escapeHtml(thumb || original)}" alt="${escapeHtml(label)}" data-reward-type="${escapeHtml(item.rewardType || "other")}" data-reward-mode="${mode}" data-reward-image-class="${escapeHtml(extraClass)}"${fallback} onerror="window.WTRewardImageError(this)">${template}`;
}

window.WTRewardImageError = (image) => {
  if (!image?.isConnected) return;
  const template = image.nextElementSibling;
  if (template?.matches("template[data-reward-original-template]")) {
    image.replaceWith(template.content.cloneNode(true));
    template.remove();
    return;
  }
  const original = image.dataset.rewardOriginal;
  if (original) {
    delete image.dataset.rewardOriginal;
    image.src = original;
    return;
  }
  const target = image.closest(".reward-layered-icon") || image;
  const mode = target.dataset.rewardMode;
  const fallback = document.createRange().createContextualFragment(missingRewardMarkup({
    name: target.getAttribute("aria-label") || image.alt,
    rewardType: image.dataset.rewardType
  }, target.dataset.rewardImageClass || "", mode));
  target.replaceWith(fallback);
  window.LotteryIcons?.refresh();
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
  return rewardAssetMarkup(item, extraClass);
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
