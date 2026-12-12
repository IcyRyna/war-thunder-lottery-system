import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const root = new URL("../public/", import.meta.url);
const window = {};
const ctx = {
  window, nf: new Intl.NumberFormat("zh-CN"),
  localizedRewardName: (name, type, box) => window.REWARD_CATALOG.localizedItemName(name, type, box),
  deliveryForm: () => "direct", collectibleRarity: (_type, _delivery, rarity) => rarity,
  rewardArtKind: item => item.rewardType, escapeHtml: String, stripDeliverySuffix: String,
  displayNameWithDelivery: name => name
};
for (const file of ["vehicle-images", "profile-images", "collectible-images", "collectible-local-presentations",
  "official-reward-names", "reward-media-verified", "reward-catalog", "reward-thumbnails", "vehicle-stage-labels", "reward-art"]) {
  runInNewContext(await readFile(new URL(file + ".js", root), "utf8"), ctx);
}

test("实际出奖使用每个箱子中该件奖品的专属图，包括季节变体", () => {
  for (const [identity, entry] of Object.entries(window.VERIFIED_REWARD_MEDIA.entries)) {
    const name = identity.slice(identity.indexOf("|") + 1);
    const poolKey = entry.kind === "vehicle" ? "vehicles" : entry.kind;
    for (const id of entry.boxIds) {
      const item = ctx.resolvedPoolReward({ id }, { poolSummary: true, rarity: "rare", poolKey }, { name, rewardType: entry.kind });
      const asset = (entry.boxAssets?.[id] ?? entry).assetPath;
      const expected = window.REWARD_THUMBNAILS[asset];
      assert.ok(expected, identity);
      assert.equal(item.poolSummary, false, identity);
      assert.ok(ctx.itemVisualMarkup(item).includes('src="assets/thumbnails/' + expected + '"'), id + "/" + identity);
    }
  }
});

test("舞台数量和名称分行，单件收藏品仅在名称行显示，载具有国旗与车型", async () => {
  const collectible = { name: "双体帆船", category: "collectible", rarity: "rare", deliveryOutcome: "direct" };
  assert.match(ctx.stageCaption(collectible), /class="loot-first-line"><\/div><span class="loot-item-name">双体帆船<\/span>/);
  assert.match(ctx.stageCaption({name:"通用备用载具", quantity:2}), />×2<\/div><span class="loot-item-name">通用备用载具</);
  assert.match(ctx.stageCaption({name:"10,000 银狮", silver:10000}), />10,000<img [^>]+warpoints.svg[^>]*><\/div><span class="loot-item-name">银狮</);
  const flags = new Set();
  for (const [asset, label] of Object.entries(window.VEHICLE_STAGE_LABELS)) {
    const html = ctx.stageCaption({name:"载具", category:"vehicle", image:asset+"?v=saved", deliveryOutcome:"direct"});
    assert.ok(label.role && html.includes(label.role));
    assert.ok(html.includes(label.country + ".svg"));
    flags.add(label.country);
  }
  for (const flag of flags) await readFile(new URL("assets/stage-icons/" + flag + ".svg",root));
});

test("军事生存套件的新增奖品也有专属缩略图", () => {
  const box = {id:"military-survival-2026"};
  for (const [rewardType, name] of [["decal","Echidna"],["decal","Harpy"],["decoration","Davy Crockett"],
    ["decoration","Emergency vehicle lighting"],["profile","Girl scout"],["profile","Chinese paratrooper"],
    ...Object.keys(window.VEHICLE_IMAGE_PATHS).map(name => ["vehicle",name])]) {
    const item = ctx.resolvedPoolReward(box, {category:rewardType === "vehicle" ? "vehicle" : "collectible",
      poolSummary:true, poolKey:rewardType === "vehicle" ? "vehicles" : "other"}, {name,rewardType});
    assert.ok(window.rewardThumbnail(item), name);
    assert.ok(ctx.itemVisualMarkup(item).includes('data-reward-original="assets/'), name);
  }
});

test("有官方组成图的奖品和后台仓库会为缩略图保留原图回退", () => {
  const singleAssets = [
    [{ name: "10,000 银狮", category: "currency", image: "silver-lion-coin.png" }, "silver-lion-coin.png"],
    [{ name: "研发增益", category: "consumable", boosterType: "rp", boosterPercent: 20 }, "boosters/rp-20.png?v=20260827-1"],
    [{ name: "通用备用载具", category: "consumable", stackKey: "universal-backup" }, "backups.png"]
  ];
  for (const [item, original] of singleAssets) {
    for (const mode of ["player", "admin"]) {
      const markup = ctx.rewardAssetMarkup(item, "", mode);
      assert.ok(markup.includes('src="assets/thumbnails/'), item.name);
      assert.ok(markup.includes(`data-reward-original="assets/${original}"`), item.name);
    }
  }
  const layeredAssets = [
    { name: "作战指令", orderIcon: "official-orders/items_orders_score.png" },
    { name: "五杀合同", wagerIcon: "official-wagers/wager_kills.svg", wagerCount: 5 }
  ];
  for (const item of layeredAssets) {
    const markup = ctx.itemVisualMarkup(item);
    const [image, fallback] = markup.split("<template data-reward-original-template>");
    assert.match(image, /src="assets\/thumbnails\//);
    assert.ok(fallback.includes(item.orderIcon || item.wagerIcon));
    assert.ok(fallback.endsWith("</template>"));
    if (item.wagerCount) assert.match(fallback, /class="wager-count">5</);
  }
  const variant = ctx.resolvedPoolReward({ id: "snake" }, { poolKey: "decal", category: "collectible" }, { name: "Crocodile Jaws", rewardType: "decal" });
  assert.match(ctx.rewardAssetMarkup(variant, "", "admin"), /data-reward-original="assets\/collectibles\/official\/crocodile-jaws-snake\.png/);
});

test("仓库按图稿堆叠鳄吻，同一图稿仍合并数量", async () => {
  const app = await readFile(new URL("app.js", root), "utf8");
  Object.assign(ctx, { storedRewardIdentityName: String, storedDeliveryOutcome: item => item.deliveryOutcome });
  runInNewContext(app.slice(app.indexOf("function recordQuantity("), app.indexOf("function warehouseDeliveryMarkup(")), ctx);
  const variant = (boxId, quantity) => ({
    category: "collectible", rewardType: "decal", name: "Crocodile Jaws",
    boxId, quantity, deliveryOutcome: "coupon", stackKey: "legacy-shared"
  });
  const compacted = ctx.compactInventory([variant("horseshoe-2026", 1), variant("snake", 1), variant("horseshoe-2026", 2)]);
  assert.deepEqual(Array.from(compacted, item => [item.boxId, item.quantity]), [["horseshoe-2026", 3], ["snake", 1]]);
  assert.equal(ctx.compactInventory([variant("snake", 8)])[0].quantity, 8);
});
