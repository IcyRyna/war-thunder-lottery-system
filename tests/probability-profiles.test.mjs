import test from "node:test";
import assert from "node:assert/strict";
import { loadPageWindow } from "./helpers/page-script.mjs";

// 加载顺序与 index.html 保持一致
const window = loadPageWindow(
  "public/delivery-rules.js",
  "public/sample-statistics.js",
  "public/probability-profiles.js"
);

const PROFILES = window.BOX_PROBABILITY_PROFILES;
const MILITARY = "military-survival-2026";

test("军事箱严格交付聚合锁定：10 直接入库 / 7 兑换券 / 17 事件 / 5 来源组", () => {
  const summary = PROFILES.deliverySummaryFor(MILITARY);
  assert.equal(summary.mode, "observed");
  assert.equal(summary.scope, "mixed-eligible");
  assert.equal(summary.direct, 10);
  assert.equal(summary.coupon, 7);
  assert.equal(summary.knownCount, 17);
  assert.equal(summary.sourceCount, 5);
  assert.ok(Math.abs(summary.couponShare - 7 / 17) < 1e-12);
  assert.ok(Math.abs(summary.directShare - 10 / 17) < 1e-12);
});

test("军事箱 Wilson 95% 区间锁定（改口径必须显式更新本测试）", () => {
  const summary = PROFILES.deliverySummaryFor(MILITARY);
  assert.ok(Math.abs(summary.couponInterval.low - 0.21610786039131383) < 1e-9, "兑换券区间下界变化");
  assert.ok(Math.abs(summary.couponInterval.high - 0.6399492561448447) < 1e-9, "兑换券区间上界变化");
  assert.ok(Math.abs(summary.directInterval.low - 0.36005074385515545) < 1e-9, "直接入库区间下界变化");
  assert.ok(Math.abs(summary.directInterval.high - 0.7838921396086862) < 1e-9, "直接入库区间上界变化");
  assert.ok(summary.couponInterval.low < summary.couponShare, "区间下界应小于点估计");
  assert.ok(summary.couponInterval.high > summary.couponShare, "区间上界应大于点估计");
});

test("mixed-eligible scope 过滤掉仅直接入库载具（qpranger 的 Pz.Sp.Wg.P204(f) KwK 不入混合券率）", () => {
  const record = window.BOX_DELIVERY_EVIDENCE[MILITARY].find((r) => r.id === "military-qpranger-600");
  assert.ok(record, "缺少 qpranger 记录");
  assert.equal(record.direct, 2, "qpranger 原始记录应有 2 个直接结果");
  const summary = PROFILES.deliverySummaryFor(MILITARY);
  // 严格 mixed 聚合是 10 而不是 11：说明 direct-only 结果被过滤
  assert.equal(summary.direct, 10);
  const groups = summary.currentMixed.independenceGroups;
  assert.ok(groups.includes("military-forum-qpranger-600"), "qpranger 的 mixed 结果仍应作为独立来源组参与");
});

test("军事箱三层分解锁定：严格 / 补充 / 排除", () => {
  const summary = PROFILES.deliverySummaryFor(MILITARY);
  const mixed = summary.currentMixed;
  const supp = summary.currentSupplementary;
  const excl = summary.currentExcluded;
  assert.equal(mixed.knownCount, 17);
  assert.equal(mixed.sourceCount, 5);
  assert.equal(supp.direct, 2);
  assert.equal(supp.coupon, 0);
  assert.equal(supp.knownCount, 2);
  assert.equal(supp.sourceCount, 2);
  assert.equal(excl.direct, 2);
  assert.equal(excl.coupon, 1);
  assert.equal(excl.knownCount, 3);
  assert.equal(excl.sourceCount, 2);
});

test("严格来源组清单锁定（顺序无关）", () => {
  const summary = PROFILES.deliverySummaryFor(MILITARY);
  const groups = [...summary.currentMixed.independenceGroups].sort();
  assert.deepEqual(groups, [
    "military-forum-qpranger-600",
    "military-official-comment-15m",
    "military-official-comment-30m",
    "military-video-fanatical-3400",
    "military-video-wujek-1166"
  ]);
});

test("严格记录的逐项事件必须属于本箱奖池（I-29 事故回归锁）", () => {
  // I-29 只在龙年 / 蛇年 / 马蹄袋箱奖池，军事箱 pool = 21 新载具 + 旅行箱 41 辆，无 I-29。
  // NETIS 视频的 И-29 券事件因此被剔除，这里锁定严格记录里不允许再出现 I-29。
  const strictOutcomes = (window.BOX_DELIVERY_EVIDENCE[MILITARY] || [])
    .filter((r) => r.statisticalRole === "strict")
    .flatMap((r) => (r.outcomes || []).map((o) => o.vehicle));
  assert.ok(!strictOutcomes.includes("I-29"), "I-29 不在军事箱奖池，不得计入严格样本");
});

test("全部箱子的交付摘要都能生成且数值自洽", () => {
  for (const boxId of Object.keys(window.BOX_DELIVERY_EVIDENCE)) {
    const summary = PROFILES.deliverySummaryFor(boxId);
    assert.ok(summary, `${boxId} 交付摘要缺失`);
    assert.ok(summary.knownCount >= 0, `${boxId} knownCount 非法`);
    if (summary.knownCount > 0) {
      assert.ok(
        Math.abs(summary.directShare + summary.couponShare - 1) < 1e-9,
        `${boxId} 直接/券份额之和应为 1`
      );
      assert.ok(summary.couponInterval.low <= summary.couponShare + 1e-12, `${boxId} 券区间下界越界`);
      assert.ok(summary.couponInterval.high >= summary.couponShare - 1e-12, `${boxId} 券区间上界越界`);
    }
  }
});

test("历史箱交叉对照存在且不与当前箱相加", () => {
  const summary = PROFILES.deliverySummaryFor(MILITARY);
  assert.ok(summary.historicalMixed, "缺少历史箱 mixed 对照");
  assert.ok(summary.historicalReference || summary.historicalMixed.knownCount >= 0, "历史对照结构缺失");
  // 当前严格分母不包含历史箱事件
  assert.equal(summary.knownCount, 17);
});
