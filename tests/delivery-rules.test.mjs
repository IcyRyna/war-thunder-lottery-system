import test from "node:test";
import assert from "node:assert/strict";
import { loadPageWindow } from "./helpers/page-script.mjs";

const window = loadPageWindow("public/delivery-rules.js");
const RULES = window.DELIVERY_RULES;

const VALID_FORMS = new Set(["direct", "mixed", "coupon"]);

function vehicleRules(boxId) {
  return Object.entries(RULES[boxId] || {}).filter(([key]) => key.startsWith("vehicle|"));
}

test("交付规则表覆盖全部 11 个箱子", () => {
  const expected = [
    "dragon", "toolbox", "travel", "snow", "snake",
    "infantry-2025", "watermelon-2025", "cupcake-2025",
    "horseshoe-2026", "football-2026", "military-survival-2026"
  ];
  for (const boxId of expected) {
    assert.ok(RULES[boxId] && typeof RULES[boxId] === "object", `缺少箱子规则表: ${boxId}`);
  }
});

test("所有规则值只能是 direct / mixed / coupon", () => {
  for (const [boxId, rules] of Object.entries(RULES)) {
    for (const [key, form] of Object.entries(rules)) {
      assert.ok(
        VALID_FORMS.has(form),
        `${boxId} 的 ${key} 出现非法交付形态: ${form}`
      );
    }
  }
});

test("军事生存套件：关键载具交付规则锁定", () => {
  const military = RULES["military-survival-2026"];
  const expectMixed = [
    "WZ141-1", "F-14A IRIAF", "HMS Spey", "IS-7 *",
    "CT-CV 105HP", "BV 155 B-1", "PBM-5A Mariner", "SPz 12-3 LGS"
  ];
  const expectDirect = [
    "USS Detroit", "Sd.Kfz.251/22", "MC-485", "Type T-51a",
    "Pz.Sp.Wg.P204(f) KwK", "Ph&ograve;ng kh&ocirc;ng T-34 (USSR)", "P-63A-10 (USSR)"
  ];
  for (const name of expectMixed) {
    assert.equal(military[`vehicle|${name}`], "mixed", `${name} 应为可券可库 (mixed)`);
  }
  for (const name of expectDirect) {
    assert.equal(military[`vehicle|${name}`], "direct", `${name} 应为仅直接入库 (direct)`);
  }
  // I-29 只属龙年/蛇年/马蹄袋箱奖池，军事箱规则表不应出现（事件归属回归锁）
  assert.equal(military["vehicle|I-29"], undefined, "I-29 不应出现在军事箱规则表");
});

test("军事箱继承旅行箱的全部载具规则，但不继承其收藏品规则", () => {
  const travelVehicleKeys = vehicleRules("travel").map(([key]) => key);
  const military = RULES["military-survival-2026"];
  for (const key of travelVehicleKeys) {
    assert.ok(key in military, `军事箱缺少旅行箱载具规则: ${key}`);
  }
  const travelDecorationKeys = Object.keys(RULES.travel).filter((key) => key.startsWith("decoration|"));
  assert.ok(travelDecorationKeys.length > 0, "旅行箱应存在 decoration 规则（用于泄漏检测）");
  for (const key of travelDecorationKeys) {
    assert.ok(
      !(key in military),
      `旅行箱收藏品规则泄漏进军事箱: ${key}`
    );
  }
});

test("存在载具规则的箱子必须 direct 与 mixed 双向覆盖（防止单边退化）", () => {
  // toolbox 官方载具规则只有 mixed（真实数据，显式豁免）
  const SINGLE_FORM_ALLOWED = new Set(["toolbox"]);
  for (const boxId of Object.keys(RULES)) {
    const forms = new Set(vehicleRules(boxId).map(([, form]) => form));
    if (forms.size === 0) continue; // infantry-2025 无载具规则
    if (SINGLE_FORM_ALLOWED.has(boxId)) continue;
    assert.ok(forms.has("mixed"), `${boxId} 载具规则缺少 mixed`);
    assert.ok(forms.has("direct"), `${boxId} 载具规则缺少 direct`);
  }
});
