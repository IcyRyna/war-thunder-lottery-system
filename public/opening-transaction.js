"use strict";
(() => {
  // Compute on copies before committing: a bad pool cannot charge the player.
  function calculateOpening(state, count, draw, ranks, costPerBox = 60000, now = Date.now(), options = {}) {
    if (!Number.isInteger(count) || count < 1 || count > 10) throw new Error("Invalid draw count");
    const cost = count * costPerBox;
    if (state.balance < cost) throw new Error("银狮不足");
    const excludeFromLeaderboard = Boolean(options?.excludeFromLeaderboard);
    const baseRankedOpened = Number.isSafeInteger(state.rankedOpened) && state.rankedOpened >= 0 ? state.rankedOpened : Math.max(0, Number(state.totalOpened) || 0);
    const baseRankedSpent = Number.isSafeInteger(state.rankedSpent) && state.rankedSpent >= 0 ? state.rankedSpent : Math.max(0, Number(state.totalSpent) || 0);
    const baseRankedEpic = Number.isSafeInteger(state.rankedEpic) && state.rankedEpic >= 0 ? state.rankedEpic : Math.max(0, Number(state.epicOrBetter) || 0);
    let rankedEpicDelta = 0;
    const results = Array.from({ length: count }, draw);
    const next = { ...state, balance: state.balance - cost, totalSpent: state.totalSpent + cost, totalOpened: state.totalOpened + count, records: [...state.records], inventory: [...state.inventory] };
    for (const reward of results) {
      if (!reward?.name || !ranks[reward.rarity]) throw new Error("Invalid reward");
      if (reward.silver) next.balance += reward.silver;
      if (ranks[reward.rarity].rank >= 2) {
        next.epicOrBetter++;
        if (!excludeFromLeaderboard) rankedEpicDelta++;
      }
      if (!next.bestRarity || ranks[reward.rarity].rank > ranks[next.bestRarity].rank) next.bestRarity = reward.rarity;
      const record = Object.fromEntries(["name", "displayName", "image", "fit", "rarity", "category", "boxId", "stackKey", "boosterType", "boosterPercent", "orderIcon", "wagerIcon", "wagerCount", "detail", "rewardType", "delivery", "deliveryOutcome"].map((key) => [key, reward[key] ?? null]));
      record.displayName ||= reward.name;
      record.silver = Number.isFinite(reward.silver) ? reward.silver : null;
      record.quantity = Number.isFinite(reward.quantity) && reward.quantity > 0 ? Math.floor(reward.quantity) : 1;
      record.time = now;
      next.records.unshift(record);
      if (reward.category !== "currency") next.inventory.unshift({ ...record, silver: null });
    }
    next.rankedOpened = baseRankedOpened + (excludeFromLeaderboard ? 0 : count);
    next.rankedSpent = baseRankedSpent + (excludeFromLeaderboard ? 0 : cost);
    next.rankedEpic = baseRankedEpic + rankedEpicDelta;
    if (excludeFromLeaderboard) {
      next.customOddsOpened = (Number.isSafeInteger(state.customOddsOpened) && state.customOddsOpened >= 0 ? state.customOddsOpened : 0) + count;
    }
    if (![next.balance, next.totalSpent, next.totalOpened, next.epicOrBetter].every((value) => Number.isSafeInteger(value) && value >= 0)) throw new Error("模拟统计超出允许范围");
    if (next.balance > 999999999999 || next.totalSpent > 999999999999) throw new Error("余额或累计消耗超出允许范围，请调整余额或新建存档");
    next.records = next.records.slice(0, 100);
    return { next, results };
  }
  globalThis.LotteryOpening = { calculateOpening };
})();
