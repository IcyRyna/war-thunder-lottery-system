import test from "node:test";
import assert from "node:assert/strict";
import { loadPageWindow } from "./helpers/page-script.mjs";

const window = loadPageWindow("public/sample-statistics.js");

const EVIDENCE = window.BOX_DELIVERY_EVIDENCE;
const SAMPLE_STATS = window.BOX_SAMPLE_STATS;
const AUDITS = window.BOX_VIDEO_AUDITS || {};

const ROLES = new Set(["strict", "supplementary", "excluded"]);
const SCOPES = new Set(["mixed-eligible", "direct-only", "all-vehicle-results", "source-record", "selected-profile", "unknown"]);
const STATUSES = new Set([
  "explicit", "reported-explicit", "screen-confirmed", "transcript-confirmed",
  "reported", "partial", "unresolved", "inferred"
]);
const FORMS = new Set(["direct", "coupon", "unknown"]);

test("交付台账覆盖 8 个有研究台账的箱子且记录结构完整", () => {
  // dragon / toolbox / football-2026 是旧箱，没有交付研究台账（BOX_SAMPLE_STATS 仍覆盖 11 箱）
  assert.equal(Object.keys(SAMPLE_STATS).length, 11);
  assert.deepEqual(Object.keys(EVIDENCE).sort(), [
    "cupcake-2025", "horseshoe-2026", "infantry-2025", "military-survival-2026",
    "snow", "snake", "travel", "watermelon-2025"
  ].sort());
  for (const [boxId, records] of Object.entries(EVIDENCE)) {
    assert.ok(Array.isArray(records) && records.length > 0, `${boxId} 台账为空`);
    const dedupeKeys = new Set();
    const ids = new Set();
    for (const record of records) {
      assert.ok(record.id, `${boxId} 存在无 id 的记录`);
      assert.ok(!ids.has(record.id), `${boxId} 记录 id 重复: ${record.id}`);
      ids.add(record.id);
      assert.ok(record.dedupeKey, `${record.id} 缺少 dedupeKey`);
      assert.ok(!dedupeKeys.has(record.dedupeKey), `${boxId} dedupeKey 重复: ${record.dedupeKey}`);
      dedupeKeys.add(record.dedupeKey);
      assert.ok(ROLES.has(record.statisticalRole), `${record.id} 非法统计角色: ${record.statisticalRole}`);
      assert.ok(SCOPES.has(record.scope), `${record.id} 非法 scope: ${record.scope}`);
      assert.ok(STATUSES.has(record.status), `${record.id} 非法 status: ${record.status}`);
      assert.ok(
        record.includeInPool === false || ROLES.has(record.statisticalRole),
        `${record.id} includeInPool 与统计角色矛盾`
      );
      for (const outcome of record.outcomes || []) {
        assert.ok(FORMS.has(outcome.form), `${record.id} 的 outcome 非法交付形态: ${outcome.form}`);
        assert.ok(outcome.vehicle, `${record.id} 的 outcome 缺少载具名`);
      }
      if (record.statisticalRole === "strict") {
        assert.ok(record.knownCount > 0, `严格记录 ${record.id} 没有任何明确结果`);
        assert.notEqual(record.includeInPool, false, `严格记录 ${record.id} 被排除出池，统计角色应降级`);
      }
    }
  }
});

test("军事生存套件视频登记：27 条、覆盖量与核验状态", () => {
  const stats = SAMPLE_STATS["military-survival-2026"];
  assert.ok(stats, "缺少军事箱样本统计");
  const videos = stats.videos;
  assert.equal(videos.length, 27, "军事箱登记视频数应为 27 条（新增视频后请同步 README 覆盖量）");
  const ids = new Set();
  let totalBoxes = 0;
  for (const video of videos) {
    assert.ok(video.id && !ids.has(video.id), `视频 id 重复或为空: ${video.id}`);
    ids.add(video.id);
    assert.ok(Number.isFinite(video.boxes) && video.boxes >= 0, `视频 ${video.id} 箱数非法`);
    assert.match(video.url, /^https:\/\/www\.youtube\.com\/watch\?v=/, `视频 ${video.id} url 非法`);
    totalBoxes += video.boxes;
  }
  assert.ok(totalBoxes >= 22504, `军事箱标题覆盖量应 ≥ 22,504 箱，当前 ${totalBoxes}`);
});

test("视频核验记录必须挂在已登记的视频上", () => {
  for (const [boxId, audits] of Object.entries(AUDITS)) {
    const videoIds = new Set((SAMPLE_STATS[boxId]?.videos || []).map((video) => video.id));
    for (const audit of audits) {
      assert.ok(videoIds.has(audit.videoId), `${boxId} 核验记录引用了未登记视频: ${audit.videoId}`);
      assert.ok(audit.note, `${audit.videoId} 核验记录缺少说明`);
    }
  }
  const militaryAudits = AUDITS["military-survival-2026"] || [];
  assert.equal(militaryAudits.length, 10, "军事箱应有 10 条视频核验记录");
});

test("严格交付记录的独立来源组不得跨记录重复", () => {
  for (const [boxId, records] of Object.entries(EVIDENCE)) {
    const groups = new Map();
    for (const record of records) {
      if (record.statisticalRole !== "strict") continue;
      const group = record.independenceGroup;
      assert.ok(!groups.has(group), `${boxId} 严格记录重复使用独立来源组: ${group}`);
      groups.set(group, record.id);
    }
  }
});

test("军事箱严格记录锁定：逐条来源与结果数", () => {
  const strict = (EVIDENCE["military-survival-2026"] || []).filter((r) => r.statisticalRole === "strict");
  const expected = {
    "military-video-fanatical-3400": { direct: 6, coupon: 2 },
    "military-video-wujek-1166": { direct: 0, coupon: 3 },
    "military-comment-500": { direct: 2, coupon: 1 },
    "military-comment-250": { direct: 1, coupon: 1 },
    "military-qpranger-600": { direct: 2, coupon: 0 }
  };
  assert.equal(strict.length, Object.keys(expected).length, "严格记录数量与锁定清单不一致（新增样本后请同步更新本测试与 README）");
  for (const record of strict) {
    const want = expected[record.id];
    assert.ok(want, `出现未纳入锁定清单的严格记录: ${record.id}`);
    assert.equal(record.direct, want.direct, `${record.id} 直接入库数变化`);
    assert.equal(record.coupon, want.coupon, `${record.id} 兑换券数变化`);
  }
});
