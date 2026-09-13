/*
 * Probability-model boundary.
 *
 * Official pools live in the box catalog. Public observations live in
 * sample-statistics.js. This module only decides which observation can be
 * used as a simulation baseline and deliberately keeps incomplete tables out
 * of the model.
 */
(() => {
  "use strict";

  const CATEGORY_KEYS = Object.freeze([
    "currency",
    "rpBooster",
    "slBooster",
    "orders",
    "wagers",
    "backup",
    "decal",
    "camouflage",
    "other",
    "vehicle"
  ]);

  // These categories are represented by the single "other official rewards"
  // pool in the simulator. They remain distinct in the raw evidence table.
  const OTHER_RESULT_KEYS = Object.freeze([
    "decoration",
    "profile",
    "loading",
    "vehicleSmoke",
    "flag",
    "other"
  ]);

  const BASELINE_OTHER_SOURCE_KEYS = Object.freeze([
    "decoration",
    "loading",
    "award",
    "profile",
    "profileBackground",
    "profileFrame",
    "unclassifiedOther",
    "other"
  ]);

  const FALLBACK_BASELINE_COUNTS = Object.freeze({
    currency: 3069,
    rpBooster: 1198.966637781629,
    slBooster: 506.0333622183709,
    orders: 969,
    wagers: 1190,
    backup: 1126,
    decal: 77,
    camouflage: 1,
    other: 91,
    vehicle: 32
  });

  const JACKPOT_MODEL_CHANCE = 0.001;
  const DEFAULT_MIXED_DIRECT_SHARE = 0.5;
  const NON_STRICT_DELIVERY_NOTE = /未标注|未记录|未拆分|没有区分|非官方|按.*计为|只给出|原始.*未拆分|未明确|不代表整批/u;
  const DELIVERY_STATISTICAL_ROLES = Object.freeze(new Set(["strict", "supplementary", "excluded"]));
  const DELIVERY_ROLE_PRIORITY = Object.freeze({ strict: 3, supplementary: 2, excluded: 1 });
  const DELIVERY_EVIDENCE_PRIORITY = Object.freeze({
    "complete-table": 6,
    "long-run-report": 5,
    "player-report": 4,
    "forum-report": 4,
    "screen": 3,
    "video-frame": 3,
    "video-transcript": 3,
    "forum-image": 2,
    "legacy-source": 1,
    unclassified: 0
  });

  function numberOrZero(value) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : 0;
  }

  function nullableNumber(value) {
    if (value === null || value === undefined || (typeof value === "string" && !value.trim())) return null;
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? number : null;
  }

  function normalizedWeights(counts) {
    const total = CATEGORY_KEYS.reduce((sum, key) => sum + numberOrZero(counts[key]), 0);
    if (!(total > 0)) return Object.freeze(Object.fromEntries(CATEGORY_KEYS.map((key) => [key, 0])));
    return Object.freeze(Object.fromEntries(CATEGORY_KEYS.map((key) => [key, numberOrZero(counts[key]) * 100 / total])));
  }

  function baselineCategoryCounts(ledger) {
    const sourceCounts = ledger?.classifiedSheet?.counts;
    const boosterSplit = ledger?.boosterSplit;
    if (!sourceCounts || !boosterSplit) return FALLBACK_BASELINE_COUNTS;

    const totalBooster = numberOrZero(sourceCounts.booster);
    const rpBooster = numberOrZero(boosterSplit.rpBooster);
    const slBooster = numberOrZero(boosterSplit.slBooster);
    const boosterParts = rpBooster + slBooster;
    const sourceTotal = numberOrZero(ledger?.classifiedSheet?.boxes);
    if (!(sourceTotal > 0) || !(totalBooster > 0) || !(boosterParts > 0)) return FALLBACK_BASELINE_COUNTS;

    const counts = {
      currency: numberOrZero(sourceCounts.currency),
      rpBooster: totalBooster * rpBooster / boosterParts,
      slBooster: totalBooster * slBooster / boosterParts,
      orders: numberOrZero(sourceCounts.orders),
      wagers: numberOrZero(sourceCounts.wagers),
      backup: numberOrZero(sourceCounts.backup),
      decal: numberOrZero(sourceCounts.decal),
      camouflage: numberOrZero(sourceCounts.camouflage),
      other: BASELINE_OTHER_SOURCE_KEYS.reduce((sum, key) => sum + numberOrZero(sourceCounts[key]), 0),
      vehicle: numberOrZero(sourceCounts.vehicle)
    };

    const classified = CATEGORY_KEYS.reduce((sum, key) => sum + counts[key], 0);
    return Math.abs(classified - sourceTotal) < 0.0001 ? Object.freeze(counts) : FALLBACK_BASELINE_COUNTS;
  }

  function titleCoverage(ledger) {
    const explicitBoxes = numberOrZero(ledger?.videoCoverage?.boxes);
    const explicitVideos = numberOrZero(ledger?.videoCoverage?.videos);
    if (explicitBoxes > 0 || explicitVideos > 0) return Object.freeze({ boxes: explicitBoxes, videos: explicitVideos });

    const samples = Object.values(window.BOX_SAMPLE_STATS || {});
    return Object.freeze({
      boxes: samples.reduce((total, sample) => total + (Array.isArray(sample?.videos)
        ? sample.videos.reduce((sum, video) => sum + numberOrZero(video?.boxes), 0)
        : 0), 0),
      videos: samples.reduce((total, sample) => total + (Array.isArray(sample?.videos) ? sample.videos.length : 0), 0)
    });
  }

  const RESEARCH_LEDGER = window.BOX_RESEARCH_LEDGER || Object.freeze({});
  const BASELINE_COUNTS = baselineCategoryCounts(RESEARCH_LEDGER);
  const BASELINE_COVERAGE = titleCoverage(RESEARCH_LEDGER);
  const BASELINE_SHEET = RESEARCH_LEDGER.classifiedSheet || null;

  const baseline = Object.freeze({
    id: "baseline",
    kind: "cross-box-baseline",
    title: "8,260 箱跨箱统计",
    confidence: "分类样本",
    sampleSize: numberOrZero(BASELINE_SHEET?.boxes) || 8260,
    sourceLabel: String(BASELINE_SHEET?.sourceLabel || "玩家批次截图 + 脚本统计"),
    source: String(BASELINE_SHEET?.source || ""),
    evidenceSheet: BASELINE_SHEET,
    coverageBoxes: BASELINE_COVERAGE.boxes,
    coverageVideos: BASELINE_COVERAGE.videos,
    boosterSplit: RESEARCH_LEDGER.boosterSplit || null,
    note: "大类概率来自 8,260 次逐项截图统计。当前总账登记 167 条公开视频标题、至少 92,021 箱，只作为覆盖核对，绝不参与概率分母。原始来源将 Booster 合并，程序仅按 11,331 箱分类表的观察比例拆为 RP / 银狮增益，不改变 Booster 总概率；不是官方公布概率。",
    weights: normalizedWeights(BASELINE_COUNTS)
  });

  function sourcesFor(sample, pluralKey, singularKey) {
    const sources = [];
    if (Array.isArray(sample?.[pluralKey])) sources.push(...sample[pluralKey]);
    if (sample?.[singularKey]) sources.push(sample[singularKey]);
    return sources.filter(Boolean);
  }

  function isCompleteClassifiedSheet(sheet) {
    if (!sheet || !sheet.counts || typeof sheet.counts !== "object") return false;
    const boxes = numberOrZero(sheet.boxes);
    if (!(boxes > 0) || !Object.prototype.hasOwnProperty.call(sheet.counts, "vehicle")) return false;

    const unsupported = Object.entries(sheet.counts).some(([key, value]) => {
      if (CATEGORY_KEYS.includes(key) || OTHER_RESULT_KEYS.includes(key)) return false;
      return numberOrZero(value) > 0;
    });
    if (unsupported) return false;

    const classified = Object.values(sheet.counts).reduce((sum, value) => sum + numberOrZero(value), 0);
    return Math.abs(classified - boxes) < 0.0001;
  }

  function deliveryEstimateFromSource(source) {
    const sourceBoxes = numberOrZero(source?.boxes);
    const stats = Array.isArray(source?.deliveryStats) ? source.deliveryStats : [];
    const estimates = stats.map((stat) => {
      // A result table that merely omits "Coupon" cannot establish a direct
      // delivery result. Keep it visible in the evidence tab, but never use it
      // as a coupon/direct estimator.
      if (NON_STRICT_DELIVERY_NOTE.test(String(stat?.note || ""))) return null;
      const direct = nullableNumber(stat.direct);
      const coupon = nullableNumber(stat.coupon);
      const total = nullableNumber(stat.total);
      if (direct === null || coupon === null) return null;
      const known = direct + coupon;
      if (!(known > 0) || (total !== null && Math.abs(total - known) > 0.0001)) return null;
      return Object.freeze({
        kind: "observed-delivery-split",
        mode: "observed",
        direct,
        coupon,
        total: total ?? known,
        directShare: direct / known,
        couponShare: coupon / known,
        observationCount: known,
        sampleSize: nullableNumber(stat.boxes) ?? sourceBoxes,
        sourceLabel: String(source?.sourceLabel || "公开交付记录"),
        source: String(source?.source || ""),
        scope: "source-record",
        note: String(stat.note || "来源明确区分了兑换券与直接入库。")
      });
    }).filter(Boolean);
    return estimates.sort((left, right) => right.sampleSize - left.sampleSize)[0] || null;
  }

  const MODELABLE_DELIVERY_STATUSES = Object.freeze(new Set([
    "explicit",
    "reported-explicit",
    "screen-confirmed",
    "transcript-confirmed",
    "reported"
  ]));

  function normalizedDeliveryForm(value) {
    const form = String(value || "").trim().toLowerCase();
    return ["direct", "coupon"].includes(form) ? form : "unknown";
  }

  function normalizedDeliveryScope(value) {
    const scope = String(value || "all-vehicle-results").trim().toLowerCase();
    return ["mixed-eligible", "direct-only", "all-vehicle-results", "unknown"].includes(scope)
      ? scope
      : "unknown";
  }

  function normalizedDeliveryRecord(raw, boxId, index, source = null) {
    const rawOutcomes = Array.isArray(raw?.outcomes) ? raw.outcomes : [];
    const outcomes = rawOutcomes.map((outcome, outcomeIndex) => Object.freeze({
      id: String(outcome?.id || `${boxId}-delivery-${index + 1}-${outcomeIndex + 1}`),
      vehicle: String(outcome?.vehicle || "").trim(),
      form: normalizedDeliveryForm(outcome?.form || outcome?.delivery),
      scope: normalizedDeliveryScope(outcome?.scope || raw?.scope)
    }));
    const hasOutcomes = outcomes.length > 0;
    const direct = hasOutcomes
      ? outcomes.filter((outcome) => outcome.form === "direct").length
      : (nullableNumber(raw?.direct) ?? 0);
    const coupon = hasOutcomes
      ? outcomes.filter((outcome) => outcome.form === "coupon").length
      : (nullableNumber(raw?.coupon) ?? 0);
    const knownCount = direct + coupon;
    const total = nullableNumber(raw?.total);
    const unknown = nullableNumber(raw?.unknown) ?? (total === null ? null : Math.max(0, total - knownCount));
    const status = String(raw?.status || "unresolved").trim().toLowerCase();
    const sampleBoxes = nullableNumber(raw?.sampleBoxes ?? raw?.boxes ?? source?.boxes);
    const exhaustive = raw?.exhaustive === undefined
      ? status === "explicit"
      : raw.exhaustive === true;
    const requestedRole = String(raw?.statisticalRole || (raw?.includeInPool === false ? "excluded" : "strict"))
      .trim()
      .toLowerCase();
    const statisticalRole = DELIVERY_STATISTICAL_ROLES.has(requestedRole)
      ? requestedRole
      : raw?.includeInPool === false ? "excluded" : "strict";
    // A source may contain both explicit events and a warning that other
    // results are unknown. Keep the explicit events; legacy-note filtering is
    // only for aggregate rows without per-result outcomes.
    const inferredFromLegacyNote = !hasOutcomes && NON_STRICT_DELIVERY_NOTE.test(String(raw?.note || ""));
    const includeInPool = statisticalRole !== "excluded"
      && raw?.includeInPool !== false
      && MODELABLE_DELIVERY_STATUSES.has(status)
      && (statisticalRole === "supplementary" || !inferredFromLegacyNote)
      && knownCount > 0;
    return Object.freeze({
      id: String(raw?.id || `${boxId}-delivery-${index + 1}`),
      sourceLabel: String(raw?.sourceLabel || source?.sourceLabel || "公开交付记录"),
      source: String(raw?.source || source?.source || ""),
      sampleBoxes: sampleBoxes !== null && sampleBoxes > 0 ? sampleBoxes : null,
      boxCountType: String(raw?.boxCountType || "unknown"),
      outcomes: Object.freeze(outcomes),
      direct,
      coupon,
      knownCount,
      total: total === null && exhaustive ? knownCount : total,
      unknown,
      status,
      evidenceLevel: String(raw?.evidenceLevel || "unclassified"),
      scope: normalizedDeliveryScope(raw?.scope),
      includeInPool,
      statisticalRole,
      independenceGroup: String(raw?.independenceGroup || raw?.dedupeKey || `${boxId}-delivery-${index + 1}`),
      exhaustive,
      note: String(raw?.note || ""),
      dedupeKey: String(raw?.dedupeKey || `${source?.source || raw?.source || ""}|${raw?.label || "vehicle"}|${sampleBoxes || ""}|${direct}|${coupon}|${total ?? ""}`)
    });
  }

  function dedupeDeliveryRecords(records) {
    const seen = new Set();
    return records.filter((record) => {
      if (!record || seen.has(record.dedupeKey)) return false;
      seen.add(record.dedupeKey);
      return true;
    });
  }

  function deliveryRecordScore(record) {
    return [
      DELIVERY_ROLE_PRIORITY[record?.statisticalRole] || 0,
      DELIVERY_EVIDENCE_PRIORITY[record?.evidenceLevel] || 0,
      numberOrZero(record?.knownCount),
      numberOrZero(record?.sampleBoxes)
    ];
  }

  function independentDeliveryRecords(records, statisticalRole = null) {
    const selected = new Map();
    for (const record of records || []) {
      if (!record || (statisticalRole && record.statisticalRole !== statisticalRole)) continue;
      const key = String(record.independenceGroup || record.dedupeKey || record.id);
      const previous = selected.get(key);
      if (!previous) {
        selected.set(key, record);
        continue;
      }
      const nextScore = deliveryRecordScore(record);
      const previousScore = deliveryRecordScore(previous);
      const isBetter = nextScore.some((value, index) => value > previousScore[index]
        && nextScore.slice(0, index).every((head, headIndex) => head === previousScore[headIndex]));
      if (isBetter) selected.set(key, record);
    }
    return [...selected.values()];
  }

  function legacyDeliveryRecordsFor(boxId) {
    const sample = window.BOX_SAMPLE_STATS?.[boxId];
    if (!sample) return [];
    const sources = [
      ...sourcesFor(sample, "resultSheets", "resultSheet"),
      ...sourcesFor(sample, "crossValidations", "crossValidation")
    ];
    return dedupeDeliveryRecords(sources.flatMap((source, sourceIndex) => {
      const stats = Array.isArray(source?.deliveryStats) ? source.deliveryStats : [];
      return stats.map((stat, statIndex) => normalizedDeliveryRecord({
        ...stat,
        sourceLabel: source.sourceLabel,
        source: source.source,
        id: `${boxId}-legacy-${sourceIndex + 1}-${statIndex + 1}`,
        status: stat.status || (stat.direct !== null && stat.coupon !== null ? "reported-explicit" : "unresolved"),
        evidenceLevel: stat.evidenceLevel || "legacy-source"
      }, boxId, sourceIndex + statIndex, source));
    }));
  }

  function deliveryRecordsFor(boxId) {
    const explicit = window.BOX_DELIVERY_EVIDENCE?.[boxId];
    if (Array.isArray(explicit)) {
      return dedupeDeliveryRecords(explicit.map((record, index) => normalizedDeliveryRecord(record, boxId, index)));
    }
    return legacyDeliveryRecordsFor(boxId);
  }

  function countsForScope(record, scope) {
    if (record.outcomes.length) {
      const outcomes = scope === "all"
        ? record.outcomes
        : record.outcomes.filter((outcome) => outcome.scope === scope);
      return {
        direct: outcomes.filter((outcome) => outcome.form === "direct").length,
        coupon: outcomes.filter((outcome) => outcome.form === "coupon").length,
        knownCount: outcomes.filter((outcome) => ["direct", "coupon"].includes(outcome.form)).length
      };
    }
    if (scope !== "all" && record.scope !== scope) return { direct: 0, coupon: 0, knownCount: 0 };
    return { direct: record.direct, coupon: record.coupon, knownCount: record.knownCount };
  }

  function aggregateDeliveryRecords(records, scope = "all", statisticalRole = "strict", { includeExcluded = false } = {}) {
    const aggregate = {
      direct: 0,
      coupon: 0,
      knownCount: 0,
      unknown: 0,
      unknownKnown: 0,
      sourceCount: 0,
      sourceLabels: [],
      sampleBoxes: [],
      independenceGroups: []
    };
    for (const record of independentDeliveryRecords(records, statisticalRole)) {
      if (!includeExcluded && !record.includeInPool) continue;
      const counts = countsForScope(record, scope);
      if (!(counts.knownCount > 0)) continue;
      aggregate.direct += counts.direct;
      aggregate.coupon += counts.coupon;
      aggregate.knownCount += counts.knownCount;
      aggregate.sourceCount += 1;
      const group = String(record.independenceGroup || record.dedupeKey || record.id);
      if (!aggregate.independenceGroups.includes(group)) aggregate.independenceGroups.push(group);
      if (record.sourceLabel && !aggregate.sourceLabels.includes(record.sourceLabel)) aggregate.sourceLabels.push(record.sourceLabel);
      if (record.sampleBoxes !== null) aggregate.sampleBoxes.push(record.sampleBoxes);
      if (scope === "all" && record.unknown !== null) aggregate.unknown += record.unknown;
      if (scope !== "all" && record.outcomes.length === 0 && record.unknown !== null && record.scope === scope) aggregate.unknownKnown += record.unknown;
    }
    return Object.freeze({
      ...aggregate,
      couponShare: aggregate.knownCount > 0 ? aggregate.coupon / aggregate.knownCount : null,
      directShare: aggregate.knownCount > 0 ? aggregate.direct / aggregate.knownCount : null,
      couponInterval: wilsonInterval(aggregate.coupon, aggregate.knownCount),
      directInterval: wilsonInterval(aggregate.direct, aggregate.knownCount)
    });
  }

  function wilsonInterval(successes, total, z = 1.96) {
    if (!(total > 0)) return null;
    const p = Math.max(0, Math.min(1, successes / total));
    const denominator = 1 + (z * z) / total;
    const centre = (p + (z * z) / (2 * total)) / denominator;
    const margin = z * Math.sqrt((p * (1 - p) / total) + (z * z) / (4 * total * total)) / denominator;
    return Object.freeze({ low: Math.max(0, centre - margin), high: Math.min(1, centre + margin) });
  }

  function sampleBoxRange(records) {
    const values = records.flatMap((record) => record.sampleBoxes === null ? [] : [record.sampleBoxes]);
    if (!values.length) return Object.freeze({ min: null, max: null });
    return Object.freeze({ min: Math.min(...values), max: Math.max(...values) });
  }

  function deliverySummaryFor(boxId) {
    const currentRecords = deliveryRecordsFor(boxId);
    const currentMixed = aggregateDeliveryRecords(currentRecords, "mixed-eligible", "strict");
    const currentSupplementary = aggregateDeliveryRecords(currentRecords, "mixed-eligible", "supplementary");
    const currentAll = aggregateDeliveryRecords(currentRecords, "all", "strict");
    const currentSupplementaryAll = aggregateDeliveryRecords(currentRecords, "all", "supplementary");
    const currentExcluded = aggregateDeliveryRecords(currentRecords, "all", "excluded", { includeExcluded: true });
    const historicalRecords = Object.keys(window.BOX_SAMPLE_STATS || {})
      .filter((id) => id !== boxId)
      .flatMap((id) => deliveryRecordsFor(id));
    const historicalMixed = aggregateDeliveryRecords(historicalRecords, "mixed-eligible", "strict");
    const historical = aggregateDeliveryRecords(historicalRecords, "all", "strict");

    let basis = currentMixed;
    let mode = "observed";
    let scope = "mixed-eligible";
    let sourceLabel = "当前箱子 · 严格纳入的可兑换券载具交付记录";
    if (basis.knownCount === 0) {
      basis = historicalMixed.knownCount > 0 ? historicalMixed : historical;
      mode = "cross-box-reference";
      scope = historicalMixed.knownCount > 0 ? "mixed-eligible" : "all-vehicle-results";
      sourceLabel = "历史箱子 · 去重交付记录参考";
    }

    const hasObserved = basis.knownCount > 0;
    const directShare = hasObserved ? basis.directShare : DEFAULT_MIXED_DIRECT_SHARE;
    const couponShare = hasObserved ? basis.couponShare : 1 - directShare;
    const interval = hasObserved ? wilsonInterval(basis.coupon, basis.knownCount) : null;
    const directInterval = hasObserved ? wilsonInterval(basis.direct, basis.knownCount) : null;
    const confidence = !hasObserved
      ? "无交付样本"
      : basis.knownCount >= 100
        ? "交付样本较稳"
        : basis.knownCount >= 30
          ? "交付样本中等"
          : "交付样本偏少";
    return Object.freeze({
      kind: hasObserved ? "observed-delivery-split" : "estimated-delivery-split",
      mode: hasObserved ? mode : "estimated",
      scope,
      direct: hasObserved ? basis.direct : null,
      coupon: hasObserved ? basis.coupon : null,
      total: hasObserved ? basis.knownCount : null,
      knownCount: hasObserved ? basis.knownCount : 0,
      directShare,
      couponShare,
      directInterval,
      couponInterval: interval,
      intervalLevel: 0.95,
      confidence,
      sourceCount: hasObserved ? basis.sourceCount : 0,
      sourceLabel,
      source: basis.sourceLabels[0] || "",
      sampleBoxRange: sampleBoxRange(independentDeliveryRecords(currentRecords, "strict")),
      supplementaryBoxRange: sampleBoxRange(independentDeliveryRecords(currentRecords, "supplementary")),
      currentMixed: Object.freeze({ ...currentMixed }),
      currentSupplementary: Object.freeze({ ...currentSupplementary }),
      currentAll: Object.freeze({ ...currentAll }),
      currentSupplementaryAll: Object.freeze({ ...currentSupplementaryAll }),
      currentExcluded: Object.freeze({ ...currentExcluded }),
      roleBreakdown: Object.freeze({
        strict: Object.freeze({ ...currentMixed }),
        supplementary: Object.freeze({ ...currentSupplementary }),
        excluded: Object.freeze({ ...currentExcluded })
      }),
      historicalMixed: Object.freeze({ ...historicalMixed }),
      historicalReference: Object.freeze({ ...historical }),
      records: Object.freeze(currentRecords),
      note: hasObserved
        ? "主模型只使用严格角色、独立来源组和明确属于可兑换券载具的结果；视频标题箱数、单帧结果、未知范围和重复累计记录不进入主分母。仅直接入库载具始终直接入库。"
        : "当前箱没有足够的严格交付结果；模拟使用历史箱子的去重交付参考，不能视为官方概率。"
    });
  }

  function profileFromSheet(boxId, sheet) {
    if (!isCompleteClassifiedSheet(sheet)) return null;
    const counts = sheet.counts;
    const other = OTHER_RESULT_KEYS.reduce((sum, key) => sum + numberOrZero(counts[key]), 0);
    const groupedCounts = Object.fromEntries(CATEGORY_KEYS.map((key) => [key, numberOrZero(counts[key])]));
    groupedCounts.other = other;

    const classified = CATEGORY_KEYS.reduce((sum, key) => sum + groupedCounts[key], 0);
    if (Math.abs(classified - numberOrZero(sheet.boxes)) >= 0.0001) return null;

    return Object.freeze({
      id: "empirical",
      boxId,
      kind: "complete-classified",
      title: "本箱完整样本",
      confidence: "完整分类",
      sampleSize: numberOrZero(sheet.boxes),
      sourceLabel: String(sheet.sourceLabel || "公开完整结果表"),
      source: String(sheet.source || ""),
      note: "该表按完整分类映射到模拟大类；兑换券与直接入库仍只在来源明确标注时单独统计。",
      delivery: deliveryEstimateFromSource(sheet),
      weights: normalizedWeights(groupedCounts)
    });
  }

  function empiricalFor(boxId) {
    const sample = window.BOX_SAMPLE_STATS?.[boxId];
    const candidates = sourcesFor(sample, "resultSheets", "resultSheet")
      .map((sheet) => profileFromSheet(boxId, sheet))
      .filter(Boolean)
      .sort((left, right) => right.sampleSize - left.sampleSize);
    return candidates[0] || null;
  }

  function optionsFor(boxId) {
    const empirical = empiricalFor(boxId);
    return Object.freeze(empirical ? [empirical, baseline] : [baseline]);
  }

  function resolve(boxId, profileId) {
    const options = optionsFor(boxId);
    return options.find((profile) => profile.id === profileId) || options[0] || baseline;
  }

  function deliveryFor(boxId, profileId) {
    const summary = deliverySummaryFor(boxId);
    if (summary.knownCount > 0) return summary;
    const profile = resolve(boxId, profileId);
    if (profile.delivery) return Object.freeze({ ...profile.delivery, scope: "selected-profile" });
    return null;
  }

  function deliveryModelFor(boxId, profileId) {
    const observed = deliveryFor(boxId, profileId);
    if (observed) return observed;
    return Object.freeze({
      kind: "estimated-delivery-split",
      mode: "estimated",
      direct: null,
      coupon: null,
      total: null,
      directShare: DEFAULT_MIXED_DIRECT_SHARE,
      couponShare: 1 - DEFAULT_MIXED_DIRECT_SHARE,
      sampleSize: 0,
      sourceLabel: "无明确兑换券 / 入库拆分样本",
      source: "",
      scope: "fallback-model",
      note: "公开样本没有给出足够的券与直接入库拆分；混合交付使用保守默认分流。"
    });
  }

  window.BOX_PROBABILITY_PROFILES = Object.freeze({
    categoryKeys: CATEGORY_KEYS,
    jackpotModelChance: JACKPOT_MODEL_CHANCE,
    baseline,
    researchLedger: RESEARCH_LEDGER,
    empiricalFor,
    optionsFor,
    resolve,
    deliveryFor,
    deliveryModelFor,
    deliveryEvidenceFor: (boxId) => deliveryRecordsFor(boxId),
    deliverySummaryFor,
    defaultMixedDirectShare: DEFAULT_MIXED_DIRECT_SHARE
  });
})();
