"use strict";

const CONFIG = Object.freeze({
  startingBalance: 10_000_000,
  singleCost: 60_000,
  storageKey: "silver-lions-seasonal-boxes-v3",
  legacyStorageKey: "silver-lions-seasonal-boxes-v2",
  savesStorageKey: "silver-lions-seasonal-boxes-saves-v1",
  activeSaveStorageKey: "silver-lions-seasonal-boxes-active-save-v1",
  oddsStorageKey: "silver-lions-custom-odds-v1",
  customSandboxStorageKey: "silver-lions-custom-sandbox-v1",
  maxSaves: 5
});

const BOXES = Object.freeze([
  {
    id: "dragon",
    name: "龙年宝箱",
    english: "DRAGON BOX",
    description: "2024 新春主题银狮箱，收录历届周年、世界大战与编年史奖励。",
    icon: "dragon-box-official.png",
    iconVersion: "4b4a430a49a30d5c",
    background: "dragon-bg.jpg",
    source: "https://warthunder.com/en/news/8719-special-the-dragon-box-en",
    featured: [
      ["狼头贴花", "dragon-wolf.png"], ["PIAT 装饰", "dragon-piat.png"],
      ["诺曼·施瓦茨科普夫头像", "dragon-icon.png"], ["英军征兵海报贴花", "british-poster.png"]
    ],
    vehicles: ["BM-31-12", "TOG II", "LVT(A)(4)", "Swordfish Mk II", "TKA-106", "He 51 B-2/H", "TB-3M-17-32", "LaGG-3-23", "DB-7 (Great Britain)", "XF5F", "I-29", "M8 LAC", "Ya-5M", "D.371 H.S.9", "A13 Mk II 1939", "38 cm Sturmmörser", "IS-2 No.321", "BA-11", "USS Phelps", "IL-2 M-82", "M60 AMBT", "AMX-50 Surblindé", "Spitfire F Mk IXc", "Hawk H-75A-2 (Germany)", "T18E2", "Lorraine 155 Mle.50", "Tandem MAI", "Whirlwind P.9", "PV-2D", "Yak-3T", "MK-II \"Matilda\" (USSR)", "Excelsior", "KV-2 (1940)", "Comet I \"Iron Duke IV\"", "Bong's P-38J-15", "MBR-2-M-34", "Spitfire Mk IXc (USSR)", "SU-76M (5th Gv.Kav.Corps)"]
  },
  {
    id: "toolbox",
    name: "工具箱",
    english: "THE TOOLBOX",
    description: "2024 春季主题银狮箱，收录愚人节、足球与往期活动奖励。",
    icon: "toolbox-box.png",
    iconVersion: "ce6e1fdef2409499",
    background: "toolbox-bg.jpg",
    source: "https://warthunder.com/en/news/8843-the-toolbox-en",
    jackpot: "Object 279",
    featured: [
      ["黑色四旋翼装饰", "toolbox-quad.png"], ["Tigers 车手头像", "toolbox-icon.png"],
      ["Slasher's Mask 贴花", "toolbox-decal.png"], ["House of the Bull 贴花", "toolbox-decal.png"]
    ],
    vehicles: ["LOSAT", "F-100F (China)", "IJN Kurama", "Ki-48-II otsu", "QN506", "A-7K", "Shcherbakov", "AMD.35 (SA35)", "Alecto I", "USS Davis", "Kfir C.2", "T-72M2 Moderna", "Pо-2М", "SMS Ostfriesland", "Jaguar E", "CCVL", "SU-76D", "JDS Yūgure (DD-184)", "F-4F Early (Germany)", "XM8", "Pbil m/40", "HMS Mohawk", "F-5A", "PT-16/T14 mod.", "Sd.Kfz.234/1", "SGB Grey Goose", "AU-1", "Object 279", "Sd.Kfz.251/10", "Lübeck", "BI", "Merkava Mk.3D (USA)", "I-180S", "MPK Pr.122bis", "VFW", "Ju 388 J", "HMS Tiger", "Merkava Mk.1 (USA)", "MBK-161 early", "H-34", "VT1-2", "Tiger (Germany)", "Kingcobra (USA)"]
  },
  {
    id: "travel",
    name: "旅行箱",
    english: "TRAVEL SUITCASE",
    description: "2024 夏季主题银狮箱，收录历届夏季马拉松与特种部队奖励。",
    icon: "travel-box.png",
    iconVersion: "1826e7498556dcb1",
    background: "travel-bg.jpg",
    source: "https://warthunder.com/en/news/9015-special-the-travel-suitcase-en",
    jackpot: "IS-7",
    featured: [
      ["冲浪贴花", "travel-surf.png"], ["法国第 11 伞兵旅徽章", "travel-parachute.png"],
      ["Biker Girl 头像", "travel-icon.png"], ["M249 装饰", "assault-rifle.png"]
    ],
    vehicles: ["Pz.Sp.Wg.P204(f) KwK", "CT-CV 105HP", "Su-25BM", "HMS Renown", "Zrinyi I", "F4D-1", "Leopard 2AV", "IJN Haruna", "Buccaneer S.1", "VL Myrsky II", "BMD-4", "Ka-Chi", "RN Aviere", "Bussard", "F11F-1", "Ar 196 A-3", "C2A1", "Ikv 73", "Maxim Gorky", "Freccia P-493", "BT-7A (F-32)", "HMS Spey", "Bf 110 C-6", "AUBL/74 HVG", "IJN Yuudachi", "P-59A", "FJ-4B VMF-232", "Martlet Mk IV (Britain)", "Sd.Kfz.234/3", "IS-7", "Т-34E", "P-43A-1", "Ki-94-II", "Sd.Kfz.234/4", "Phòng không T-34 (USSR)", "F7F-3", "Fw 189 A-1", "KV-220", "Grant I", "P-63A-10 (USSR)", "KV-IB (Germany)"]
  },
  {
    id: "snow",
    name: "雪球",
    english: "SNOW GLOBE",
    description: "2024 冬季主题银狮箱，收录历届冬季马拉松与节日奖励。",
    icon: "snow-box.png",
    iconVersion: "9a86c0b6ae492d7e",
    background: "snow-bg.jpg",
    source: "https://warthunder.com/en/news/9289-event-the-snow-globe-for-silver-lions-en",
    jackpot: "Type 62 (USSR)",
    featured: [
      ["圣诞树标记贴花", "snow-marks.png"], ["Snowboarder 头像", "snow-icon.png"],
      ["圣诞侏儒装饰", "snow-gnome.png"], ["Sparkler 装饰", "snow-gnome.png"]
    ],
    vehicles: ["Mirage 2000C-S4", "Vilkas", "USS Mississippi", "J9 Early", "Tornado IDS MFG", "T-80UM2", "USS Newport News", "Late 298D", "MiG-23MF (Germany)", "C. 202D", "AGS", "A.C.I", "IJN Hayanami", "MPK Pr.201K", "MiG-21PFM", "Ro.57 Quadriarma", "Class 3 (P)", "E.B.R. (1954)", "USS Baltimore", "Type K-8 No.13", "TIS MA", "J6K1", "Merkava Mk.2B (USA)", "QF 3.7 Ram", "Jaguar", "PT-811", "Fw 190 C", "M.B.152C1", "T30", "SU-85A", "PBM-3 “Mariner”", "Leningrad", "P-40C", "NC.900", "Ersatz M10", "AEC Mk II", "Me 262 A-2a", "Ki-21-I hei", "LVT(A)(4) ZIS-2 (USA)", "Type 62 (USSR)", "P-63C-5 (USSR)", "VK 45.01 (P)", "M8A1 GMC", "I-301"]
  },
  {
    id: "snake",
    name: "蛇年宝箱",
    english: "SNAKE BOX",
    description: "2025 新春主题银狮箱，奖池来自官方 Snake Box 公告。",
    icon: "snake-box.png",
    iconVersion: "37129fea2859d87b",
    background: "box-bg.jpg",
    source: "https://warthunder.com/en/news/9347-special-the-snake-box-en",
    featured: [
      ["旅行留声机装饰", "gramophone.png"], ["狼头贴花", "dragon-wolf.png"],
      ["诺曼·施瓦茨科普夫头像", "dragon-icon.png"], ["英军征兵海报贴花", "british-poster.png"]
    ],
    vehicles: ["Eremin's Yak-3(e)", "KV-7 (U-13)", "BM-31-12", "TOG II", "LVT(A)(4)", "Swordfish Mk II", "TKA-412", "He 51 B-2/H", "TB-3M-17-32", "LaGG-3-23", "DB-7 (Great Britain)", "XF5F", "I-29", "M8 LAC", "Ya-5M", "D.371 H.S.9", "A13 Mk II 1939", "38 cm Sturmmörser", "IS-2 No.321", "BA-11", "USS Phelps", "IL-2 M-82", "M60 AMBT", "AMX-50 Surblindé", "Spitfire F Mk IXc", "Hawk H-75A-2 (Germany)", "T18E2", "Lorraine 155 Mle.50", "Tandem MAI", "Whirlwind P.9", "PV-2D", "Yak-3T", "MK-II \"Matilda\" (USSR)", "Excelsior", "KV-2 (1940)", "Comet I \"Iron Duke IV\"", "Bong's P-38J-15", "MBR-2-M-34", "Spitfire Mk IXc (USSR)", "SU-76M (5th Gv.Kav.Corps)"]
  },
  {
    id: "infantry-2025",
    name: "步兵背包",
    english: "INFANTRY BACKPACK",
    description: "2025 春季银狮箱，收录 Object 292、Jaguar IS、SMS Baden 等官方奖池。",
    icon: "infantry-box.png",
    iconVersion: "66ff811ad4f6e2f8",
    background: "infantry-box.jpg",
    source: "https://warthunder.com/en/news/9463-special-the-infantry-backpack-en",
    jackpot: "Object 279",
    featured: [["驾驶员头像", "infantry-driver.png"], ["金属火焰装饰", "infantry-flame.png"], ["Bad Turn 贴花", "toolbox-decal.png"], ["步兵背包", "infantry-box.png"]],
    vehicles: ["Object 292", "Jaguar IS", "SMS Baden", "PLZ83-130", "LOSAT", "F-100F (China)", "IJN Kurama", "Ki-48-II otsu", "QN506", "A-7K", "Shcherbakov", "AMD.35 (SA35)", "Alecto I", "USS Davis", "Kfir C.2", "T-72M2 Moderna", "Pо-2М", "SMS Ostfriesland", "Jaguar E", "CCVL", "SU-76D", "JDS Yūgure (DD-184)", "F-4F Early (Germany)", "XM8", "Pbil m/40", "HMS Mohawk", "F-5A", "PT-16/T14 mod.", "Sd.Kfz.234/1", "SGB Grey Goose", "AU-1", "Object 279", "Sd.Kfz.251/10", "Lübeck", "BI", "Merkava Mk.3D (USA)", "I-180S", "MPK Pr.122bis", "VFW", "Ju 388 J", "HMS Tiger", "Merkava Mk.1 (USA)", "MBK-161 early", "H-34", "VT1-2", "Tiger (Germany)", "Kingcobra (USA)"]
  },
  {
    id: "watermelon-2025",
    name: "爆炸西瓜",
    english: "EXPLOSIVE WATERMELON",
    description: "2025 夏季银狮箱，收录 F-14、IS-7、Haruna 等官方奖池。",
    icon: "watermelon-icon.png",
    iconVersion: "b5368d6836f67ec9",
    background: "watermelon-box.jpg",
    source: "https://warthunder.com/en/news/9628-special-the-explosive-watermelon-en",
    jackpot: "IS-7",
    featured: [["夏季活动图标", "watermelon-icon.png"], ["火焰贴花", "watermelon-decal.png"], ["爆破装饰", "assault-rifle.png"], ["爆炸西瓜", "watermelon-icon.png"]],
    vehicles: ["F-14A IRIAF", "Alcione", "Churchill AVRE Petard", "Pz.Sp.Wg.P204(f) KwK", "CT-CV 105HP", "Su-25BM", "HMS Renown", "Zrinyi I", "F4D-1", "Leopard 2AV", "IJN Haruna", "Buccaneer S.1", "VL Myrsky II", "BMD-4", "Ka-Chi", "RN Aviere", "Bussard", "F11F-1", "Ar 196 A-3", "C2A1", "Ikv 73", "Maxim Gorky", "Freccia P-493", "BT-7A (F-32)", "HMS Spey", "Bf 110 C-6", "AUBL/74 HVG", "IJN Yuudachi", "P-59A", "FJ-4B VMF-232", "Martlet Mk IV (Britain)", "Sd.Kfz.234/3", "IS-7", "Т-34E", "P-43A-1", "Ki-94-II", "Sd.Kfz.234/4", "Phòng không T-34 (USSR)", "F7F-3", "Fw 189 A-1", "KV-220", "Grant I", "P-63A-10 (USSR)", "KV-IB (Germany)"]
  },
  {
    id: "cupcake-2025",
    name: "节日纸杯蛋糕",
    english: "FESTIVE CUPCAKE",
    description: "2025 冬季银狮箱，收录 Vilkas、Kfir C.10、Kirishima 等官方奖池。",
    icon: "cupcake-icon.png",
    iconVersion: "4cbef6de4612fdfb",
    background: "cupcake-box.jpg",
    source: "https://warthunder.com/en/news/9863-event-the-festive-cupcake-for-silver-lions-en",
    featured: [["冬季活动图标", "cupcake-icon.png"], ["Powder Day 贴花", "cupcake-decal.png"], ["圣诞树标记", "snow-marks.png"], ["节日纸杯蛋糕", "cupcake-icon.png"]],
    vehicles: ["T-80UD/BE", "Kfir C.10", "IJN Kirishima", "M.B.151C.1", "Mirage 2000C-S4", "Vilkas", "USS Mississippi", "J9 Early", "Tornado IDS MFG", "T-80UM2", "USS Newport News", "Late 298D", "MiG-23MF (Germany)", "C. 202D", "AGS", "A.C.I", "IJN Hayanami", "MPK Pr.201K", "MiG-21PFM", "Ro.57 Quadriarma", "Class 3 (P)", "E.B.R. (1954)", "USS Baltimore", "Type K-8 No.13", "TIS MA", "J6K1", "Merkava Mk.2B (USA)", "QF 3.7 Ram", "Jaguar", "PT-811", "Fw 190 C", "M.B.152C1", "T30", "SU-85A", "PBM-3 “Mariner”", "Leningrad", "P-40C", "NC.900", "Ersatz M10", "AEC Mk II", "Me 262 A-2a", "Ki-21-I hei", "LVT(A)(4) ZIS-2 (USA)", "Type 62 (USSR)", "P-63C-5 (USSR)", "VK 45.01 (P)", "M8A1 GMC", "I-301"]
  },
  {
    id: "horseshoe-2026",
    name: "马蹄袋",
    english: "HORSESHOE POUCH",
    description: "2026 新春（马年）主题银狮箱，活动期 2 月 17 日至 3 月 16 日。",
    icon: "horseshoe-icon.png",
    iconVersion: "d35d750d699ac266",
    background: "horseshoe-box.jpg",
    source: "https://warthunder.com/en/news/9899-special-the-horseshoe-pouch-en",
    featured: [["马蹄袋图标", "horseshoe-icon.png"], ["Jaws 贴花", "horseshoe-decal.png"], ["Gladius 装饰", "dragon-piat.png"], ["马蹄袋", "horseshoe-icon.png"]],
    vehicles: ["M46 (France)", "SB2C-5 (Japan)", "Le Triomphant", "IL-8 (1944)", "M551(76)", "Pr.183 BM-21", "Bf 109 F-4 (Italy)", "AMX-50 (TO90/930)", "Turan II", "MTB-422", "M64", "Su-8", "T55E1", "Z25", "ITP (M-1)", "Centurion Mk.5/1", "A-26C-45", "XF5U-1", "T-34-85 \"Partisan\"", "Eremin's Yak-3(e)", "KV-7 (U-13)", "BM-31-12", "TOG II", "LVT(A)(4)", "Swordfish Mk II", "TKA-412", "He 51 B-2/H", "TB-3M-17-32", "LaGG-3-23", "DB-7 (Great Britain)", "XF5F", "I-29", "M8 LAC", "Ya-5M", "D.371 H.S.9", "A13 Mk II 1939", "38 cm Sturmmörser", "IS-2 No.321", "BA-11", "USS Phelps", "IL-2 M-82", "M60 AMBT", "AMX-50 Surblindé", "Spitfire F Mk IXc", "Hawk H-75A-2 (Germany)", "T18E2", "Lorraine 155 Mle.50", "Tandem MAI", "Whirlwind P.9", "PV-2D", "Yak-3T", "MK-II \"Matilda\" (USSR)", "Excelsior", "KV-2 (1940)", "Comet I \"Iron Duke IV\"", "Bong's P-38J-15", "MBR-2-M-34", "Spitfire Mk IXc (USSR)", "SU-76M (5th Gv.Kav.Corps)"]
  },
  {
    id: "football-2026",
    name: "核橄榄球",
    english: "NUCLEAR FOOTBALL",
    description: "2026 春季银狮箱，收录 A7V、BI、Object 279、Strasbourg 等官方奖池。",
    icon: "football-icon.png",
    iconVersion: "8e939ffc9ba75c7c",
    background: "football-box.jpg",
    source: "https://warthunder.com/en/news/9989-special-the-nuclear-football-en",
    jackpot: "Object 279",
    featured: [["核橄榄球图标", "football-icon.png"], ["2OP 贴花", "football-decal.png"], ["Lewis Gun 装饰", "assault-rifle.png"], ["核橄榄球", "football-icon.png"]],
    vehicles: ["Toldi IIA", "Voroshilov", "P-39Q-25 (France)", "M6A2E1", "HMS Cadiz", "F-6C-10-NA", "Elefant", "S-701", "J26 David", "Centurion Mk.2", "USS Flagstaff", "P-51C-11-NT", "Kungstiger", "FV4030/3", "F-5A(G) (Sweden)", "Strasbourg", "FIROS 6", "Meteor FR.9 (Israel)", "Garford", "Mark V", "St-Chamond", "H.P.12", "Garford-Beute", "Beutepanzer IV", "A7V", "Amiens", "T-44 (FM)", "Object 292", "Jaguar IS", "SMS Baden", "PLZ83-130", "LOSAT", "F-100F (China)", "IJN Kurama", "Ki-48-II otsu", "QN506", "A-7K", "Shcherbakov", "AMD.35 (SA35)", "Alecto I", "USS Davis", "Kfir C.2", "T-72M2 Moderna", "Pо-2М", "SMS Ostfriesland", "Jaguar E", "CCVL", "SU-76D", "JDS Yūgure (DD-184)", "F-4F Early (Germany)", "XM8", "Pbil m/40", "HMS Mohawk", "F-5A", "PT-16/T14 mod.", "Sd.Kfz.234/1", "SGB Grey Goose", "AU-1", "Object 279", "Sd.Kfz.251/10", "Lübeck", "BI", "Merkava Mk.3D (USA)", "I-180S", "MPK Pr.122bis", "VFW", "Ju 388 J", "HMS Tiger", "Merkava Mk.1 (USA)", "MBK-161 early", "H-34", "VT1-2", "Tiger (Germany)", "Kingcobra (USA)"]
  },
  {
    id: "military-survival-2026",
    name: "军事生存套件",
    english: "MILITARY SURVIVAL KIT",
    description: "2026 夏季主题银狮箱，收录 Military Survival Kit 官方载具、迷彩、装饰、贴花与载入画面。",
    icon: "military-survival-kit.png",
    iconVersion: "bffeaaa2985a6493",
    background: "military-survival-kit-bg.jpg",
    source: "https://warthunder.com/en/news/10186-special-the-military-survival-kit-en",
    jackpot: "IS-7",
    featured: [
      ["Echidna 贴花", "survival-echidna-decal.png"],
      ["Davy Crockett 装饰", "survival-davy-crockett.png"],
      ["Chinese paratrooper 头像", "survival-chinese-paratrooper.png"],
      ["Emergency vehicle lighting 装饰", "survival-flashing-light.png"]
    ],
    vehicles: [
      "Sd.Kfz.251/22", "USS Detroit", "A6M6c", "E.B.R. (1963)", "Type T-51a", "BV 155 B-1", "Object 248", "MC-485", "B7A2 (Homare 23)", "SPz 12-3 LGS", "PBM-5A Mariner", "Sholef", "SB-25J", "WZ141-1", "HF-24", "T86", "Shisaka", "F-106A",
      "F-14A IRIAF", "Alcione", "Churchill AVRE Petard", ...BOX_POOLS.travel.vehicles
    ]
  }
]);

const DEFAULT_BOX_ID = "military-survival-2026";

const OPENING_BACKGROUNDS = Object.freeze({
  dragon: "dragon-bg.jpg",
  toolbox: "toolbox-bg.jpg",
  travel: "silver-summer.png",
  snow: "silver-winter.png",
  snake: "silver-common.png",
  "infantry-2025": "silver-common.png",
  "watermelon-2025": "silver-summer.png",
  "cupcake-2025": "silver-winter.png",
  "horseshoe-2026": "silver-common.png",
  "football-2026": "silver-common.png",
  "military-survival-2026": "silver-summer.png"
});

const OPENING_BACKGROUND_VERSIONS = Object.freeze({
  dragon: "2a8ff7ed1b046a27",
  toolbox: "cfe727ac7eb52ca6",
  travel: "025464c546b87c15",
  snow: "9a36266ae1ae5b55",
  snake: "a99938dc4c569297",
  "infantry-2025": "a99938dc4c569297",
  "watermelon-2025": "025464c546b87c15",
  "cupcake-2025": "9a36266ae1ae5b55",
  "horseshoe-2026": "a99938dc4c569297",
  "football-2026": "a99938dc4c569297",
  "military-survival-2026": "025464c546b87c15"
});

// Public sample records contain these three booster tiers.


const RP_BOOSTER_RATES = Object.freeze([20, 30, 50]);
const SL_BOOSTER_RATES = Object.freeze([20, 30, 50]);
const RP_BOOSTER_VARIANT_WEIGHTS = Object.freeze({ 20: 891, 30: 461, 50: 271 });
const SL_BOOSTER_VARIANT_WEIGHTS = Object.freeze({ 20: 400, 30: 183, 50: 102 });
// Bump this whenever the rasterized official booster composites are rebuilt.
// The query is part of the URL so an old immutable browser cache cannot keep
// showing a pre-correction icon after a release.
const BOOSTER_ART_VERSION = "20260827-1";

function boosterArtPath(type, percent) {
  const normalizedType = type === "sl" ? "sl" : "rp";
  const normalizedPercent = Math.max(0, Math.floor(Number(percent) || 0));
  return `boosters/${normalizedType}-${normalizedPercent}.png?v=${BOOSTER_ART_VERSION}`;
}

// Names and artwork are taken from the current game localization and UI assets.
const ORDER_VARIANTS = Object.freeze([
  { id: "order-score", name: "作战指令 “拒绝平庸”", orderIcon: "official-orders/items_orders_score.png", detail: "5 分钟内取得尽可能高的分数；标准战斗 10,000 银狮，历史战斗 15,000 银狮。" },
  { id: "order-universal-killer", name: "作战指令 “无差别攻击”", orderIcon: "official-orders/items_orders_universal.png", detail: "5 分钟内率先摧毁 3 种不同类别的载具；标准战斗 10,000 银狮，历史战斗 15,000 银狮。" },
  { id: "order-streak", name: "作战指令 “遍地开花”", orderIcon: "official-orders/items_orders_streaks_master.png", detail: "5 分钟内率先达成连续击杀 3 个玩家控制载具；标准战斗 10,000 银狮，历史战斗 15,000 银狮。" },
  { id: "order-random-hunt", name: "作战指令 “精确打击”", orderIcon: "official-orders/items_orders_rus_roulette.png", detail: "摧毁被标识的指定单位；最多 5 个目标，每个目标限时 2 分钟，总时限 6 分钟。" },
  { id: "order-revenge-hunt", name: "作战指令 “以牙还牙”", orderIcon: "official-orders/items_orders_revenge.png", detail: "摧毁击毁你的指定目标；最多 5 个目标，每个目标限时 2 分钟，总时限 6 分钟。" },
  { id: "order-air-targets", name: "作战指令 “蓝天大清洗”", orderIcon: "official-orders/items_orders_ace.png", detail: "5 分钟内摧毁敌方空中单位，指令期间战果收益系数为 3 倍。" },
  { id: "order-ground-targets", name: "作战指令 “地面大扫除”", orderIcon: "official-orders/items_orders_bomberman.png", detail: "5 分钟内摧毁敌方地面单位，指令期间战果收益系数为 3 倍。" }
]);

const WAGER_VARIANTS = Object.freeze([
  { id: "wager-battle-victory", name: "战无不胜合同", wagerIcon: "official-wagers/wager_wins.svg", maxStages: 10, maxFails: 3, detail: "达成要求：获胜；最高报酬等级 10，允许失败 3 次。" },
  { id: "wager-five-kills", name: "五杀合同", wagerIcon: "official-wagers/wager_kills.svg", wagerCount: 5, maxStages: 3, maxFails: 3, detail: "达成要求：玩家载具摧毁数 5；最高报酬等级 3，允许失败 3 次。" },
  { id: "wager-ten-kills", name: "十杀合同", wagerIcon: "official-wagers/wager_kills.svg", wagerCount: 10, maxStages: 10, maxFails: 10, detail: "达成要求：玩家载具摧毁数 10；最高报酬等级 10，允许失败 10 次。" },
  { id: "wager-mission-maker", name: "任务达人合同", wagerIcon: "official-wagers/wager_streaks_mission_maker.svg", maxStages: 10, maxFails: 10, detail: "达成要求：在一场战斗中同时获得首杀与终结一击；最高报酬等级 10。" },
  { id: "wager-hero-of-the-sky", name: "空战英豪合同", wagerIcon: "official-wagers/wager_streaks_fighter.svg", maxStages: 10, maxFails: 6, detail: "达成要求：获得空战英豪；最高报酬等级 10，允许失败 6 次。" },
  { id: "wager-wing-breaker", name: "破羽碎翼合同", wagerIcon: "official-wagers/wager_streaks_defender.svg", maxStages: 10, maxFails: 3, detail: "达成要求：获得破羽碎翼；最高报酬等级 10，允许失败 3 次。" },
  { id: "wager-thunderer", name: "毁灭之王合同", wagerIcon: "official-wagers/wager_streaks_bomber.svg", maxStages: 10, maxFails: 6, detail: "达成要求：获得毁灭之王；最高报酬等级 10，允许失败 6 次。" },
  { id: "wager-wingman", name: "金牌僚机合同", wagerIcon: "official-wagers/wager_streaks_wingman.svg", maxStages: 10, maxFails: 6, detail: "达成要求：获得金牌僚机；最高报酬等级 10，允许失败 6 次。" },
  { id: "wager-best-squad", name: "最佳小队合同", wagerIcon: "official-wagers/wager_streaks.svg", maxStages: 10, maxFails: 4, detail: "达成要求：获得最佳小队；最高报酬等级 10，允许失败 4 次。" },
  { id: "wager-unstoppable", name: "势如破竹合同", wagerIcon: "official-wagers/wager_streaks.svg", maxStages: 10, maxFails: 6, detail: "达成要求：获得势如破竹；最高报酬等级 10，允许失败 6 次。" }
]);

const RARITIES = Object.freeze({
  common: { label: "普通", rank: 0 }, rare: { label: "稀有", rank: 1 },
  epic: { label: "史诗", rank: 2 }, legendary: { label: "传奇", rank: 3 }
});

// Cross-box fallback only. Per-box complete result tables are resolved through
// probability-profiles.js and take precedence whenever they exist.
const FALLBACK_CATEGORY_WEIGHTS = Object.freeze({
  currency: 37.1549636804,
  rpBooster: 14.5153019064,
  slBooster: 6.1262980936,
  orders: 11.7312348668,
  wagers: 14.4067796610,
  backup: 13.6319612591,
  decal: 0.9322033898,
  camouflage: 0.0121065375,
  other: 1.1016949153,
  vehicle: 0.3874092010
});
const LEGENDARY_JACKPOT_CHANCE = Number(window.BOX_PROBABILITY_PROFILES?.jackpotModelChance) || 0.001;

function simulationProfilesFor(box) {
  const profiles = window.BOX_PROBABILITY_PROFILES?.optionsFor?.(box?.id);
  if (Array.isArray(profiles) && profiles.length) return profiles;
  return [Object.freeze({
    id: "baseline",
    title: "跨箱结构化基线",
    confidence: "跨箱基线",
    sampleSize: 0,
    sourceLabel: "内置模型基线",
    source: "",
    note: "当前无法读取结构化样本模块。",
    weights: FALLBACK_CATEGORY_WEIGHTS
  })];
}

function simulationProfileFor(box, profileId = "") {
  const selectedId = profileId || customOddsState(box?.id).profileId;
  const resolved = window.BOX_PROBABILITY_PROFILES?.resolve?.(box?.id, selectedId);
  return resolved || simulationProfilesFor(box)[0];
}

function simulationCategoryWeight(box, category, profileId = "") {
  const profile = simulationProfileFor(box, profileId);
  const weight = Number(profile?.weights?.[category]);
  if (Number.isFinite(weight) && weight >= 0) return weight;
  return Math.max(0, Number(FALLBACK_CATEGORY_WEIGHTS[category]) || 0);
}

function scaledCategoryWeight(box, category, baselineWeight, profileId = "") {
  const fallback = Math.max(0, Number(FALLBACK_CATEGORY_WEIGHTS[category]) || 0);
  const active = simulationCategoryWeight(box, category, profileId);
  return fallback > 0 ? active * Math.max(0, Number(baselineWeight) || 0) / fallback : active;
}

const clonePool = (sourceId, overrides) => ({ ...BOX_POOLS[sourceId], ...overrides });
const fallbackSeasonalPools = {
  "infantry-2025": clonePool("toolbox", {
    camouflage: ["Jaguar IS: Demonstration camouflage", "SMS Baden: Baltic camouflage", ...BOX_POOLS.toolbox.camouflage],
    decoration: ["Green Dragon", "Anti-tank rocket launcher (China)", "Spikes", "Iron Flame", ...BOX_POOLS.toolbox.decoration],
    decal: ["Black Dragon decal", "Green Dragon decal", "Jaguar Pilot's Patch decal", "No. 5 Squadron Patch decal", "SMS Baden decal", ...BOX_POOLS.toolbox.decal],
    profile: ["Dogfighting Pilot", "Dragons team driver", "Interceptor driver", ...BOX_POOLS.toolbox.profile],
    loading: [],
    decorationImage: "infantry-flame.png", decalImage: "toolbox-decal.png", profileImage: "infantry-driver.png", loadingImage: "infantry-box.jpg", camouflageImage: "infantry-vehicle.jpg"
  }),
  "watermelon-2025": clonePool("travel", {
    camouflage: ["F-14A Early: Demonstration camouflage", "Sd.Kfz.2: Summer camouflage", "IS-7: Tricolor camouflage", "IJN Haruna: Deforming camouflage", "AVRE: Demonstration camouflage", ...BOX_POOLS.travel.camouflage],
    decoration: ["Demolition bomb", "Waffenhalter", "Bicycle", ...BOX_POOLS.travel.decoration],
    decal: ["Fire decal", "Wyvern", "Summer 2025 event decal", ...BOX_POOLS.travel.decal],
    profile: ["Biker Girl", "Jalil Zandi", ...BOX_POOLS.travel.profile],
    decorationImage: "assault-rifle.png", decalImage: "watermelon-decal.png", profileImage: "watermelon-icon.png", loadingImage: "watermelon-box.jpg", camouflageImage: "watermelon-vehicle.jpg"
  }),
  "cupcake-2025": clonePool("snow", {
    camouflage: ["Vilkas: Winter camouflage", "Kfir C.10 (Colombia): Demonstration camouflage", "Kirishima: Winter camouflage", "M8A1 GMC: Winter camouflage", "Ro.57 Quadriarma: Winter camouflage", ...BOX_POOLS.snow.camouflage],
    decoration: ["Christmas tree", "Christmas wreath", "Ski", "Hut on chicken legs", ...BOX_POOLS.snow.decoration],
    decal: ["Powder Day", "Christmas tree victory marks", ...BOX_POOLS.snow.decal],
    profile: ["Winter Marathon 2025", ...BOX_POOLS.snow.profile],
    decorationImage: "cupcake-decal.png", decalImage: "cupcake-decal.png", profileImage: "cupcake-icon.png", loadingImage: "cupcake-box.jpg", camouflageImage: "cupcake-vehicle.jpg"
  }),
  "horseshoe-2026": clonePool("dragon", {
    camouflage: ["XF5U-1: Demonstration camouflage", "A-26C-45: Standard camouflage", "AMX-50 1950: Tricolor camouflage", "Project 183: Naval camouflage", "T55E1: Summer camouflage", ...BOX_POOLS.dragon.camouflage],
    decoration: ["Gladius", "Death Valley sign", "Colt-Browning M1895", ...BOX_POOLS.dragon.decoration],
    decal: ["Jaws 5", "Coldstream Guards emblem", ...BOX_POOLS.dragon.decal],
    profile: ["Douglas MacArthur", ...BOX_POOLS.dragon.profile],
    loading: ["2026 Horseshoe Pouch"],
    decorationImage: "dragon-piat.png", decalImage: "horseshoe-decal.png", profileImage: "horseshoe-icon.png", loadingImage: "horseshoe-box.jpg", camouflageImage: "horseshoe-vehicle.jpg"
  }),
  "football-2026": clonePool("toolbox", {
    camouflage: ["A7V: Demonstration camouflage", "BI: Demonstration camouflage", "Object 279: Black camouflage", "QN506: Demonstration camouflage", "LOSAT: Demonstration camouflage", "Strasbourg: Naval camouflage", ...BOX_POOLS.toolbox.camouflage],
    decoration: ["Lewis Gun", "Black quadrocopter", ...BOX_POOLS.toolbox.decoration],
    decal: ["2OP", "April's Fool event text", "Mephisto", ...BOX_POOLS.toolbox.decal],
    profile: ["Gas mask pilot", ...BOX_POOLS.toolbox.profile],
    loading: ["Nuclear Football"],
    decorationImage: "football-icon.png", decalImage: "football-decal.png", profileImage: "football-icon.png", loadingImage: "football-box.jpg", camouflageImage: "football-vehicle.jpg"
  }),
  "military-survival-2026": clonePool("travel", {
    vehicles: ["Sd.Kfz.251/22", "USS Detroit", "A6M6c", "E.B.R. (1963)", "Type T-51a", "BV 155 B-1", "Object 248", "MC-485", "B7A2 (Homare 23)", "SPz 12-3 LGS", "PBM-5A Mariner", "Sholef", "SB-25J", "WZ141-1", "HF-24", "T86", "Shisaka", "F-106A", "F-14A IRIAF", "Alcione", "Churchill AVRE Petard", ...BOX_POOLS.travel.vehicles],
    camouflage: ["F-106A: City of Jacksonville anniversary camouflage", ...BOX_POOLS.travel.camouflage],
    decoration: ["Infantry helmet M51 of 1957 (France)", "MAT-49 Voltigeurs emblem", "Stop, shoot! sign", "Emergency vehicle lighting", "Training mine", "Raid Backpack", "Easel machine gun (China)", "Crawler-type drone", "Selectable Assault Battle Rifle", "Laser Designator", "Rangefinder", "Davy Crockett", "Type 64", "Automatic grenade launcher (China)", "MRLS (China)", "Johnson machine gun", "Flying Dustbin", ...BOX_POOLS.travel.decoration],
    decal: ["Emblem of the 11th Shock Parachute Regiment", "Emblem of the 3rd Battalion of the 2nd Parachute Chasseur Regiment", "Emblem of the 8th Marine Infantry Parachute Regiment", "Combat Jungle emblem", "Armored Board text", "Armor 100mm text", "Test Operation text", "Armor pierced text", "Mechanised Infantry Regiment insignia", "Emblem of the 112th Mechanized Infantry Division", "Emblem of the 5th Infantry Regiment", "Emblem of the Royal 22nd Regiment", "Emblem of the Patrol Squadron 50", "Emblem of the 213th Artillery Brigade", "Emblem of the 7338th Artillery Brigade", "Emblem of the 209th Artillery Brigade", "Emblem of the 84th Brigade of the PLA Special Forces of the Nanjing Military Region", "Emblem of Special Forces Brigade of the 71st Army Group of the PLA", "Emblem of the 4th Airborne Forces Company", "Emblem of the 10th Squadron", "Emblem of the 220th Squadron", "Gold Beach decal", "Utah Beach decal", "Kagoshima decal", "Sakurajima volcano decal", "Emblem of the 112th Fighter Squadron", "Emblem of the 159th Fighter Squadron", "Emblem of the California Air National Guard", "Emblem of the V Corps", "Emblem of the 1st Special Service Brigade", "Alcione decal", "F 544 decal", "Emblem of the Islamic Republic of Iran Air Force", "Emblem of the Imperial Iranian Air Force", ...BOX_POOLS.travel.decal],
    profile: ["Veteran of the French Legion", "Test driver", "Bundeswehr Infantryman", "Skilled Marksman", "Chinese paratrooper", "Indian Pilot", "Jalil Zandi", "MotoLady", "Girl scout"],
    loading: ["Panhard E.B.R. (1963)", "Object 248", "SPz 12-3 LGS", "Sholef V.1", "WZ-141-1", "IJN Shisaka"],
    other: ["Italian Naval Jack"],
    decorationImage: "survival-davy-crockett.png", decalImage: "survival-echidna-decal.png", profileImage: "survival-chinese-paratrooper.png", loadingImage: "military-survival-kit-bg.jpg", camouflageImage: "military-survival-kit-bg.jpg"
  })
};
Object.entries(fallbackSeasonalPools).forEach(([id, pool]) => {
  if (!BOX_POOLS[id]) BOX_POOLS[id] = pool;
});

const POOL_LABELS = Object.freeze({
  vehicles: "载具池",
  decal: "贴花池",
  camouflage: "迷彩/涂装池",
  decoration: "装饰池",
  profile: "头像池",
  loading: "载入画面池",
  other: "其他收藏品池"
});

function browserStorage(name) {
  try { return window[name] || null; } catch { return null; }
}

function createSafeStorage(name) {
  const memory = new Map();
  let nativeStorage = browserStorage(name);

  function disableNativeStorage() { nativeStorage = null; }

  return Object.freeze({
    get available() { return Boolean(nativeStorage); },
    getItem(key) {
      const normalizedKey = String(key);
      if (!nativeStorage) return memory.get(normalizedKey) ?? null;
      try {
        const value = nativeStorage.getItem(normalizedKey);
        if (value !== null) memory.set(normalizedKey, value);
        return value;
      } catch {
        disableNativeStorage();
        return memory.get(normalizedKey) ?? null;
      }
    },
    setItem(key, value) {
      const normalizedKey = String(key);
      const normalizedValue = String(value);
      memory.set(normalizedKey, normalizedValue);
      if (!nativeStorage) return;
      try {
        nativeStorage.setItem(normalizedKey, normalizedValue);
        if (nativeStorage.getItem(normalizedKey) !== normalizedValue) disableNativeStorage();
      }
      catch { disableNativeStorage(); }
    },
    removeItem(key) {
      const normalizedKey = String(key);
      memory.delete(normalizedKey);
      if (!nativeStorage) return;
      try { nativeStorage.removeItem(normalizedKey); }
      catch { disableNativeStorage(); }
    }
  });
}

const persistentStorage = createSafeStorage("localStorage");

function loadCustomOddsSettings() {
  try {
    const parsed = JSON.parse(persistentStorage.getItem(CONFIG.oddsStorageKey) || "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter(([, value]) => value && typeof value === "object" && !Array.isArray(value)));
  } catch {
    return {};
  }
}

let customOddsSettings = loadCustomOddsSettings();
let customOddsDraftProfileId = "";
let activeOddsTab = "model";

function persistCustomOddsSettings() {
  persistentStorage.setItem(CONFIG.oddsStorageKey, JSON.stringify(customOddsSettings));
}

function customOddsState(boxId) {
  const value = customOddsSettings[boxId];
  return value && typeof value === "object"
    ? { ...value, weights: value.weights && typeof value.weights === "object" && !Array.isArray(value.weights) ? value.weights : {} }
    : { enabled: false, weights: {} };
}

function customOddsIsEnabled(boxId) {
  return customOddsState(boxId).enabled === true;
}

function hasAnyCustomOddsEnabled() {
  return Object.values(customOddsSettings || {}).some((entry) => entry && entry.enabled === true);
}

function slotRankedStats(slot) {
  const s = slot?.state || {};
  return {
    opened: Math.max(0, Number(s.rankedOpened ?? s.totalOpened) || 0),
    spent: Math.max(0, Number(s.rankedSpent ?? s.totalSpent) || 0),
    epic: Math.max(0, Number(s.rankedEpic ?? s.epicOrBetter) || 0)
  };
}

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const nf = new Intl.NumberFormat("zh-CN");
const compact = new Intl.NumberFormat("zh-CN", { notation: "compact", maximumFractionDigits: 1 });
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let saveCollectionCache = null;
let state = initialState();
let isOpening = false;
let audioContext = null;
let warehouseFilter = "all";
let warehouseSort = "default";
let warehouseDeliveryFilter = "all";
let warehouseSearchQuery = "";
let warehouseSeason = null;
let leaderboardSeason = null;
const sealedWarehouseCache = new Map();

let customSandboxCache = null;

function initialCustomSandbox() {
  return { balance: CONFIG.startingBalance, totalOpened: 0, totalSpent: 0, epicOrBetter: 0, bestRarity: null, records: [], inventory: [] };
}

function isCustomSandboxMode(box = currentBox()) {
  return customOddsIsEnabled(box?.id);
}

function loadCustomSandbox() {
  if (customSandboxCache) return customSandboxCache;
  const fallback = initialCustomSandbox();
  try {
    const raw = persistentStorage.getItem(saveStorageKey(CONFIG.customSandboxStorageKey));
    if (!raw) { customSandboxCache = fallback; return customSandboxCache; }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) { customSandboxCache = fallback; return customSandboxCache; }
    customSandboxCache = {
      balance: Number.isFinite(parsed.balance) && parsed.balance >= 0 ? Math.floor(parsed.balance) : fallback.balance,
      totalOpened: Math.max(0, Math.floor(Number(parsed.totalOpened) || 0)),
      totalSpent: Math.max(0, Math.floor(Number(parsed.totalSpent) || 0)),
      epicOrBetter: Math.max(0, Math.floor(Number(parsed.epicOrBetter) || 0)),
      bestRarity: RARITIES[parsed.bestRarity] ? parsed.bestRarity : null,
      records: Array.isArray(parsed.records) ? parsed.records.filter((r) => r && r.name && RARITIES[r.rarity]).map(normalizeStoredRecord).slice(0, 100) : [],
      inventory: Array.isArray(parsed.inventory) ? compactInventory(parsed.inventory.filter((r) => r && r.name && RARITIES[r.rarity]).map(normalizeStoredRecord)) : []
    };
  } catch {
    customSandboxCache = fallback;
  }
  return customSandboxCache;
}

function saveCustomSandbox(nextSandbox) {
  const compacted = { ...nextSandbox, inventory: compactInventory(nextSandbox.inventory || []) };
  customSandboxCache = compacted;
  persistentStorage.setItem(saveStorageKey(CONFIG.customSandboxStorageKey), JSON.stringify(compacted));
  return compacted;
}

function displayState() {
  return isCustomSandboxMode() ? loadCustomSandbox() : state;
}

const el = {
  balance: $("#balanceValue"), opened: $("#openedStat"), spent: $("#spentStat"), epic: $("#epicStat"), best: $("#bestStat"), customModeStatsBadge: $("#customModeStatsBadge"),
  onlineCount: $("#onlineCount"), navSeasonBadge: $("#navSeasonBadge"),
  recent: $("#recentList"), history: $("#historyList"), warehouseSummary: $("#warehouseSummary"), warehouseDeliveryFilter: $("#warehouseDeliveryFilter"), warehouseSort: $("#warehouseSort"), warehouseSearch: $("#warehouseSearch"),
  warehouseSeasonTabs: $("#warehouseSeasonTabs"), warehouseSeasonNotice: $("#warehouseSeasonNotice"), warehouseSeasonNoticeText: $("#warehouseSeasonNoticeText"),
  stage: $("#stage"), stageStatus: $("#stageStatus"), crate: $("#crateImage"),
  fx: $("#gameOpenFx"), openTen: $("#openTenButton"), drawCount: $("#drawCount"),
  drawCountValue: $("#drawCountValue"),
  selectedOpenLabel: $("#selectedOpenLabel"), selectedOpenCost: $("#selectedOpenCost"),
  sound: $("#soundButton"), toastRegion: $("#toastRegion"), tabs: $("#boxTabs"),
  balanceButton: $("#balanceButton"), warehouseTopButton: $("#warehouseTopButton"), balanceInput: $("#balanceInput"), saveBalanceButton: $("#saveBalanceButton"),
  savesButton: $("#savesButton"), saveSlots: $("#saveSlots"), createSaveButton: $("#createSaveButton"),
  leaderboardButton: $("#leaderboardButton"), shipmentLeaderboard: $("#shipmentLeaderboard"), rateLeaderboard: $("#rateLeaderboard"),
  leaderboardSeasonTabs: $("#leaderboardSeasonTabs"), leaderboardSeasonNotice: $("#leaderboardSeasonNotice"), leaderboardSeasonNoticeText: $("#leaderboardSeasonNoticeText"),
  customOddsButton: $("#customOddsButton"), customOddsGrid: $("#customOddsGrid"), customOddsEnabled: $("#customOddsEnabled"), customOddsTotal: $("#customOddsTotal"), customOddsValidation: $("#customOddsValidation"), customOddsModeLabel: $("#customOddsModeLabel"), simulationProfileSelect: $("#simulationProfileSelect"), simulationProfileHint: $("#simulationProfileHint"), saveCustomOddsButton: $("#saveCustomOddsButton"), resetCustomOddsButton: $("#resetCustomOddsButton"), oddsEvidence: $("#oddsEvidence"), oddsTabList: $("#oddsTabList"), oddsModelContent: $("#oddsModelContent"), oddsProfileName: $("#oddsProfileName"), oddsCustomBadge: $("#oddsCustomBadge"), oddsBoxName: $("#oddsBoxName"),
  lootPreview: $("#lootPreview"), crateCharge: $("#crateCharge"), stageSkipButton: $("#stageSkipButton"),
  stageBoxName: $("#stageBoxName"), stageBackdrop: $("#stageBackdrop"), stageOddsButton: $("#stageOddsButton"), caseToggle: $("#caseToggleButton"),
  mobileCaseScrim: $("#mobileCaseScrim"), mobileMoreButton: $("#mobileMoreButton"), mobileMorePanel: $("#mobileMorePanel")
};

const seasonDate = new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium", timeStyle: "short" });

function seasonInfo() {
  const currentSeason = window.LotteryCloud?.currentSeason?.() || 1;
  const seasons = window.LotteryCloud?.seasons?.() || [{ id: currentSeason, code: `S${currentSeason}`, name: `S${currentSeason} 赛季`, status: "active", startedAt: null, sealedAt: null }];
  return { currentSeason, seasons };
}

function renderSeasonNavBadge() {
  if (!el.navSeasonBadge) return;
  const { currentSeason, seasons } = seasonInfo();
  const visible = currentSeason > 1 || seasons.length > 1;
  el.navSeasonBadge.hidden = !visible;
  if (visible) el.navSeasonBadge.textContent = `S${currentSeason} 赛季`;
}

function renderAdminEntry(href) {
  const existing = $("#adminEntryButton");
  const existingMobile = $("#mobileAdminEntryButton");
  if (!href) {
    existing?.remove();
    existingMobile?.remove();
    return;
  }
  if (!existing) {
    const actions = $(".top-actions");
    const accountBtn = $("#accountButton");
    if (actions) {
      const link = document.createElement("a");
      link.id = "adminEntryButton";
      link.className = "compact-button admin-entry-button";
      link.href = href;
      link.title = "打开管理后台";
      link.setAttribute("aria-label", "管理后台");
      link.innerHTML = `<i data-icon="shield-check"></i><span>管理后台</span>`;
      if (accountBtn && accountBtn.parentNode === actions) actions.insertBefore(link, accountBtn);
      else actions.prepend(link);
    }
  } else {
    existing.href = href;
  }
  if (!existingMobile && el.mobileMorePanel) {
    const mobileLink = document.createElement("a");
    mobileLink.id = "mobileAdminEntryButton";
    mobileLink.className = "mobile-more-item admin-entry-mobile";
    mobileLink.href = href;
    mobileLink.innerHTML = `<i data-icon="shield-check"></i><span>管理后台</span>`;
    el.mobileMorePanel.prepend(mobileLink);
  } else if (existingMobile) {
    existingMobile.href = href;
  }
  refreshIcons();
}

function formatSeasonSealedAt(value) {
  if (!value) return "";
  const time = new Date(value);
  return Number.isNaN(time.getTime()) ? "" : seasonDate.format(time);
}

function readFrozenLocalSeason(seasonId) {
  const key = window.LotteryCloud?.storageKeyForSeason
    ? window.LotteryCloud.storageKeyForSeason(CONFIG.savesStorageKey, seasonId)
    : (seasonId > 1 ? `${CONFIG.savesStorageKey}:s${seasonId}` : CONFIG.savesStorageKey);
  const collection = parseStoredCollection(persistentStorage.getItem(key));
  if (!collection) return { exists: false, opened: 0, spent: 0, epic: 0, inventory: [] };
  const slots = Object.values(collection.slots || {});
  const stats = slots.reduce((acc, slot) => ({
    opened: acc.opened + Math.max(0, Number(slot.state?.totalOpened) || 0),
    spent: acc.spent + Math.max(0, Number(slot.state?.totalSpent) || 0),
    epic: acc.epic + Math.max(0, Number(slot.state?.epicOrBetter) || 0)
  }), { opened: 0, spent: 0, epic: 0 });
  return {
    exists: true,
    ...stats,
    inventory: compactInventory(slots.flatMap((slot) => Array.isArray(slot.state?.inventory) ? slot.state.inventory : []))
  };
}

function renderLeaderboardSeasonControls(payload = {}) {
  const info = seasonInfo();
  const currentSeason = Number(payload.currentSeason) || info.currentSeason;
  const seasons = Array.isArray(payload.seasons) && payload.seasons.length ? payload.seasons : info.seasons;
  const shownSeason = Number(payload.season) || leaderboardSeason || currentSeason;
  if (el.leaderboardSeasonTabs) {
    if (seasons.length > 1) {
      el.leaderboardSeasonTabs.hidden = false;
      el.leaderboardSeasonTabs.innerHTML = [...seasons].reverse().map((s) => {
        const active = s.id === shownSeason;
        const sealed = s.status === "sealed";
        const icon = sealed ? '<i data-icon="lock"></i>' : "";
        return `<button type="button" role="tab" aria-selected="${active}" class="${active ? "active" : ""}" data-lb-season="${s.id}">${icon}${escapeHtml(s.code)}${sealed ? " 已封存" : " 当前"}</button>`;
      }).join("");
    } else {
      el.leaderboardSeasonTabs.hidden = true;
      el.leaderboardSeasonTabs.innerHTML = "";
    }
  }
  const activeMeta = seasons.find((s) => s.id === shownSeason);
  const isSealed = Boolean(payload.readonly || (activeMeta && activeMeta.status === "sealed"));
  if (el.leaderboardSeasonNotice && el.leaderboardSeasonNoticeText) {
    if (isSealed) {
      el.leaderboardSeasonNotice.hidden = false;
      const sealedText = formatSeasonSealedAt(payload.sealedAt || activeMeta?.sealedAt);
      el.leaderboardSeasonNoticeText.textContent = `S${shownSeason} 排行榜已封存 · 仅可查看，数据永久定格${sealedText ? `于 ${sealedText}` : ""}，不会再变更。`;
    } else if (hasAnyCustomOddsEnabled()) {
      el.leaderboardSeasonNotice.hidden = false;
      el.leaderboardSeasonNoticeText.textContent = "已开启自定义爆率 · 当前状态下不会提交或计入排行榜统计（仅默认概率抽数参与排名）。";
    } else {
      el.leaderboardSeasonNotice.hidden = true;
    }
  }
  refreshIcons();
}

function updateOnlineCount() {
  if (el.onlineCount) el.onlineCount.textContent = window.LotteryCloud?.onlineLabel() || "本地";
  renderSeasonNavBadge();
}

updateOnlineCount();

function leaderboardStats() {
  const collection = loadSaveCollection();
  return Object.values(collection.slots).reduce((total, slot) => {
    const ranked = slotRankedStats(slot);
    return {
      opened: total.opened + ranked.opened,
      spent: total.spent + ranked.spent,
      epic: total.epic + ranked.epic
    };
  }, { opened: 0, spent: 0, epic: 0 });
}

function displayPlayerName(player) { return player.username || "玩家"; }

function leaderboardRow(player, index, mode) {
  const metric = mode === "rate" ? `${(player.rate * 100).toFixed(2)}%` : `${nf.format(player.epic)} 件`;
  const detail = mode === "rate" ? `史诗+ ${nf.format(player.epic)} / 开启 ${nf.format(player.opened)}` : `投入 ${nf.format(player.spent)} 银狮`;
  const tag = player.tag ? `<em class="leaderboard-tag">${escapeHtml(player.tag)}</em>` : "";
  return `<li><b>${index + 1}</b><span><strong>${escapeHtml(displayPlayerName(player))}${tag}</strong><small>${detail}</small></span><em>${metric}</em></li>`;
}

function renderLeaderboardList(element, players, mode) {
  element.innerHTML = players.length ? players.map((player, index) => leaderboardRow(player, index, mode)).join("") : `<li class="leaderboard-empty">暂无符合条件的玩家</li>`;
}

function openLeaderboard(requestedSeason) {
  openModal("leaderboardModal");
  const { currentSeason, seasons } = seasonInfo();
  const targetSeason = Number(requestedSeason) || leaderboardSeason || currentSeason;
  leaderboardSeason = seasons.some((s) => s.id === targetSeason) ? targetSeason : currentSeason;
  renderLeaderboardSeasonControls({ season: leaderboardSeason, currentSeason, seasons });
  // 每个存档一行，附一行全部存档合计；两张榜都按各自指标排序
  if (window.LotteryCloud?.isOnline()) { window.LotteryCloud.loadLeaderboard(leaderboardSeason); return; }
  if (leaderboardSeason < currentSeason) {
    const frozen = readFrozenLocalSeason(leaderboardSeason);
    const localRows = frozen.opened > 0
      ? [{ username: `本机 S${leaderboardSeason} 存档`, tag: "已封存", opened: frozen.opened, spent: frozen.spent, epic: frozen.epic, rate: frozen.opened ? frozen.epic / frozen.opened : 0 }]
      : [];
    renderLeaderboardList(el.shipmentLeaderboard, localRows, "shipment");
    renderLeaderboardList(el.rateLeaderboard, localRows, "rate");
    return;
  }
  const collection = loadSaveCollection();
  const activeId = activeSaveId(collection);
  const perSlot = Object.values(collection.slots).map((slot) => {
    const { opened, spent, epic } = slotRankedStats(slot);
    return { username: slot.name, tag: slot.id === activeId ? "当前" : "", opened, spent, epic, rate: opened ? epic / opened : 0 };
  });
  const totals = perSlot.reduce((acc, slot) => ({
    opened: acc.opened + slot.opened, spent: acc.spent + slot.spent, epic: acc.epic + slot.epic
  }), { opened: 0, spent: 0, epic: 0 });
  const totalRow = [{ username: "全部存档合计", tag: "", ...totals, rate: totals.opened ? totals.epic / totals.opened : 0 }];
  const shipmentPlayers = [...totalRow, ...perSlot].filter((row) => row.opened > 0);
  const ratePlayers = [...totalRow, ...perSlot.filter((row) => row.opened > 0)]
    .sort((a, b) => b.rate - a.rate || b.opened - a.opened);
  renderLeaderboardList(el.shipmentLeaderboard, shipmentPlayers, "shipment");
  renderLeaderboardList(el.rateLeaderboard, ratePlayers, "rate");
}

function initialState() {
  return { balance: CONFIG.startingBalance, totalOpened: 0, totalSpent: 0, epicOrBetter: 0, bestRarity: null, sound: true, selectedBox: DEFAULT_BOX_ID, records: [], inventory: [] };
}

function newSaveCollection(seed = initialState()) {
  const id = "save-1";
  return { schemaVersion: 1, activeId: id, slots: { [id]: { id, name: "存档 1", updatedAt: Date.now(), state: seed } } };
}

function validSaveCollection(collection) {
  return Boolean(collection && typeof collection === "object" && !Array.isArray(collection)
    && collection.slots && typeof collection.slots === "object" && !Array.isArray(collection.slots)
    && Object.keys(collection.slots).length);
}

function parseStoredCollection(value) {
  if (!value) return null;
  try {
    const collection = JSON.parse(value);
    return validSaveCollection(collection) ? collection : null;
  } catch { return null; }
}

function saveStorageKey(key) { return window.LotteryCloud?.storageKey(key) || key; }

function loadSaveCollection() {
  if (saveCollectionCache) return saveCollectionCache;
  const stored = parseStoredCollection(persistentStorage.getItem(saveStorageKey(CONFIG.savesStorageKey)));
  if (stored) {
    saveCollectionCache = stored;
    return saveCollectionCache;
  }

  let legacy = initialState();
  const legacyValue = persistentStorage.getItem(saveStorageKey(CONFIG.storageKey)) ?? persistentStorage.getItem(saveStorageKey(CONFIG.legacyStorageKey));
  if (legacyValue) {
    try {
      const parsed = JSON.parse(legacyValue);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        legacy = parsed;
      }
    } catch { /* Start a new in-memory collection when legacy data is corrupt. */ }
  }
  saveCollectionCache = newSaveCollection(legacy);
  return saveCollectionCache;
}

function activeSaveId(collection) {
  const id = persistentStorage.getItem(saveStorageKey(CONFIG.activeSaveStorageKey)) || collection.activeId;
  return collection.slots[id] ? id : Object.keys(collection.slots)[0];
}

function persistSaveCollection(collection) {
  saveCollectionCache = collection;
  collection.activeId = collection.slots[collection.activeId] ? collection.activeId : Object.keys(collection.slots)[0];
  persistentStorage.setItem(saveStorageKey(CONFIG.savesStorageKey), JSON.stringify(collection));
  persistentStorage.setItem(saveStorageKey(CONFIG.activeSaveStorageKey), collection.activeId);
  window.LotteryCloud?.markDirty();
}

function readActiveSave() {
  const collection = loadSaveCollection();
  const id = activeSaveId(collection);
  collection.activeId = id;
  persistentStorage.setItem(saveStorageKey(CONFIG.activeSaveStorageKey), id);
  return collection.slots[id].state;
}

function writeActiveSave(nextState) {
  const collection = loadSaveCollection();
  const id = activeSaveId(collection);
  const compactedState = { ...nextState, inventory: compactInventory(nextState.inventory) };
  if (nextState === state) state = compactedState;
  collection.activeId = id;
  collection.slots[id] = { ...collection.slots[id], id, updatedAt: Date.now(), state: compactedState };
  persistSaveCollection(collection);
}

let renamingSaveId = null;
let armedDeleteSaveId = null;

function renderSaveSlots() {
  if (!el.saveSlots) return;
  const collection = loadSaveCollection();
  const activeId = activeSaveId(collection);
  const slots = Object.values(collection.slots).sort((a, b) => a.id.localeCompare(b.id));
  el.saveSlots.innerHTML = slots.map((slot) => {
    const isActive = slot.id === activeId;
    const actions = `
      <div class="save-slot-actions">
        <button class="save-slot-action" type="button" data-save-rename="${escapeHtml(slot.id)}" title="重命名" aria-label="重命名"><i data-icon="pencil"></i></button>
        <button class="save-slot-action" type="button" data-save-export="${escapeHtml(slot.id)}" title="导出" aria-label="导出"><i data-icon="download"></i></button>
        <button class="save-slot-action danger${armedDeleteSaveId === slot.id ? " armed" : ""}" type="button" data-save-delete="${escapeHtml(slot.id)}" title="${armedDeleteSaveId === slot.id ? "再次点击确认删除" : "删除"}" aria-label="删除"><i data-icon="trash-2"></i></button>
      </div>`;
    const nameBlock = renamingSaveId === slot.id
      ? `<span class="save-rename"><input type="text" id="saveRenameInput" maxlength="24" value="${escapeHtml(slot.name)}" aria-label="存档名称"><button class="save-slot-action" type="button" data-save-rename-confirm="${escapeHtml(slot.id)}" title="确定"><i data-icon="check"></i></button><button class="save-slot-action" type="button" data-save-rename-cancel title="取消"><i data-icon="x"></i></button></span>`
      : `<strong>${escapeHtml(slot.name)}</strong><small>已开启 ${nf.format(Number(slot.state?.totalOpened) || 0)} 次</small>`;
    const control = renamingSaveId === slot.id
      ? `<div class="save-slot${isActive ? " active" : ""}"><span>${nameBlock}</span></div>`
      : `<button class="save-slot${isActive ? " active" : ""}" type="button" data-save-slot="${escapeHtml(slot.id)}"><span>${nameBlock}</span>${isActive ? '<i data-icon="check"></i>' : ""}</button>`;
    return `<div class="save-slot-row">
      ${control}
      ${actions}
    </div>`;
  }).join("");
  el.createSaveButton.disabled = slots.length >= CONFIG.maxSaves;
  el.createSaveButton.textContent = slots.length >= CONFIG.maxSaves ? `最多 ${CONFIG.maxSaves} 个存档` : "新建存档";
  refreshIcons();
  const renameInput = $("#saveRenameInput");
  if (renameInput) {
    renameInput.focus();
    renameInput.select();
  }
}

function renameSave(id) {
  renamingSaveId = id;
  armedDeleteSaveId = null;
  renderSaveSlots();
}

function confirmRenameSave(id) {
  if (window.LotteryCloud?.isOnline() && !window.LotteryCloud.canPlay()) { window.LotteryCloud.promptLogin(); return; }
  const input = $("#saveRenameInput");
  const name = String(input?.value || "").trim().slice(0, 24);
  if (!name) {
    showToast("存档名不能为空");
    return;
  }
  const collection = loadSaveCollection();
  if (!collection.slots[id]) return;
  collection.slots[id] = { ...collection.slots[id], name, updatedAt: Date.now() };
  persistSaveCollection(collection);
  renamingSaveId = null;
  renderSaveSlots();
  renderDashboard();
  showToast(`已重命名为 ${name}`);
}

function deleteSave(id) {
  if (isOpening) return;
  if (window.LotteryCloud?.isOnline() && !window.LotteryCloud.canPlay()) { window.LotteryCloud.promptLogin(); return; }
  const collection = loadSaveCollection();
  if (!collection.slots[id]) return;
  if (Object.keys(collection.slots).length <= 1) {
    showToast("至少保留一个存档");
    return;
  }
  if (armedDeleteSaveId !== id) {
    armedDeleteSaveId = id;
    renderSaveSlots();
    return;
  }
  const name = collection.slots[id].name;
  const wasActive = activeSaveId(collection) === id;
  delete collection.slots[id];
  armedDeleteSaveId = null;
  renamingSaveId = null;
  if (wasActive) {
    const nextId = Object.keys(collection.slots).sort((a, b) => a.localeCompare(b))[0];
    collection.activeId = nextId;
    persistSaveCollection(collection);
    state = loadState();
    warehouseFilter = "all";
    renderSelectedBox(); renderDashboard(); renderLootPreview();
  } else {
    persistSaveCollection(collection);
  }
  renderSaveSlots();
  showToast(`已删除 ${name}`);
}

function exportSave(id) {
  const collection = loadSaveCollection();
  const slot = collection.slots[id];
  if (!slot) return;
  const payload = {
    app: "war-thunder-silver-box-lottery",
    format: 1,
    exportedAt: new Date().toISOString(),
    slot: { name: slot.name, state: slot.state }
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${slot.name.replace(/[\\/:*?"<>|]/g, "_") || "存档"}-${new Date().toLocaleDateString("sv-SE")}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  showToast("存档已导出");
}

let pendingImportCollection = null;

function validImportedState(value) {
  return value && typeof value === "object" && !Array.isArray(value)
    && ["balance", "totalOpened", "totalSpent", "epicOrBetter"].every(key => Number.isSafeInteger(value[key]) && value[key] >= 0)
    && value.balance <= 999999999999 && value.totalSpent <= 999999999999
    && Array.isArray(value.records) && value.records.length <= 100
    && Array.isArray(value.inventory) && value.inventory.length <= 5000;
}

function importSave(file) {
  if (isOpening) return;
  if (window.LotteryCloud?.isOnline() && !window.LotteryCloud.canPlay()) { window.LotteryCloud.promptLogin(); return; }
  if (file.size > 4194304) { showToast("存档文件过大，最多 4 MB", "error"); return; }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (parsed?.app === "war-thunder-silver-box-lottery" && parsed.format === 2 && validSaveCollection(parsed.collection)) {
        const slots = Object.entries(parsed.collection.slots);
        if (slots.length > CONFIG.maxSaves || !slots.every(([id, slot]) => /^[a-zA-Z0-9_-]{1,64}$/.test(id) && validImportedState(slot?.state))) {
          showToast("备份数据无效或超出允许范围", "error"); return;
        }
        if (new Blob([JSON.stringify(parsed.collection)]).size > 900000) {
          showToast("备份内容过大，请先清理仓库记录", "error"); return;
        }
        pendingImportCollection = parsed.collection;
        openModal("importCollectionModal"); return;
      }
      const importedState = parsed?.slot?.state;
      if (parsed?.app !== "war-thunder-silver-box-lottery" || !importedState || typeof importedState !== "object" || Array.isArray(importedState)) {
        showToast("不是有效的存档文件", "error");
        return;
      }
      if (!validImportedState(importedState)) {
        showToast("存档数据无效或超出允许范围", "error"); return;
      }
      const collection = loadSaveCollection();
      if (Object.keys(collection.slots).length >= CONFIG.maxSaves) {
        showToast(`最多 ${CONFIG.maxSaves} 个存档，请先删除后再导入`);
        return;
      }
      let number = 1;
      while (collection.slots[`save-${number}`]) number += 1;
      const id = `save-${number}`;
      const name = String(parsed.slot?.name || `导入 ${number}`).trim().slice(0, 24) || `导入 ${number}`;
      const nextCollection = { ...collection, slots: { ...collection.slots, [id]: { id, name, updatedAt: Date.now(), state: importedState } } };
      if (new Blob([JSON.stringify(nextCollection)]).size > 900000) {
        showToast("存档内容过大，请先清理仓库记录", "error"); return;
      }
      persistSaveCollection(nextCollection);
      renderSaveSlots();
      showToast(`已导入 ${name}，切换后生效`);
    } catch {
      showToast("存档文件解析失败", "error");
    }
  };
  reader.onerror = () => showToast("无法读取存档文件", "error");
  reader.readAsText(file);
}

function switchSave(id) {
  if (isOpening) return;
  if (window.LotteryCloud?.isOnline() && !window.LotteryCloud.canPlay()) { window.LotteryCloud.promptLogin(); return; }
  const collection = loadSaveCollection();
  if (!collection.slots[id] || id === activeSaveId(collection)) return;
  collection.activeId = id;
  persistSaveCollection(collection);
  state = loadState();
  warehouseFilter = "all";
  renderSelectedBox(); renderDashboard(); renderLootPreview(); renderSaveSlots();
  closeModal("savesModal");
  showToast(`已切换到 ${collection.slots[id].name}`);
}

function createSave() {
  if (isOpening) return;
  if (window.LotteryCloud?.isOnline() && !window.LotteryCloud.canPlay()) { window.LotteryCloud.promptLogin(); return; }
  const collection = loadSaveCollection();
  if (Object.keys(collection.slots).length >= CONFIG.maxSaves) return;
  let number = 1;
  while (collection.slots[`save-${number}`]) number += 1;
  const id = `save-${number}`;
  collection.slots[id] = { id, name: `存档 ${number}`, updatedAt: Date.now(), state: initialState() };
  collection.activeId = id;
  persistSaveCollection(collection);
  state = loadState();
  warehouseFilter = "all";
  renderSelectedBox(); renderDashboard(); renderLootPreview(); renderSaveSlots();
  showToast(`已创建 ${collection.slots[id].name}`);
}

function repairStoredCollectionRewardMedia(collection) {
  if (!collection?.slots || typeof collection.slots !== "object" || Array.isArray(collection.slots)) {
    return { collection, changed: false };
  }

  let changed = false;
  const slots = Object.fromEntries(Object.entries(collection.slots).map(([id, slot]) => {
    const sourceState = slot?.state;
    if (!sourceState || typeof sourceState !== "object" || Array.isArray(sourceState)) return [id, slot];

    const repairRecords = (records) => {
      if (!Array.isArray(records)) return records;
      return records.map((record) => {
        if (!record || typeof record !== "object" || Array.isArray(record)) return record;
        const normalized = normalizeStoredRecord(record);
        const recordChanged = ["name", "image", "category", "rewardType", "delivery", "deliveryOutcome", "rarity", "displayName", "fit"]
          .some((field) => normalized[field] !== record[field]);
        if (recordChanged) changed = true;
        return normalized;
      });
    };

    const records = repairRecords(sourceState.records);
    const inventory = repairRecords(sourceState.inventory);
    const stateChanged = records !== sourceState.records || inventory !== sourceState.inventory;
    return [id, stateChanged ? { ...slot, state: { ...sourceState, records, inventory } } : slot];
  }));

  return changed ? { collection: { ...collection, slots }, changed: true } : { collection, changed: false };
}

function loadState() {
  const fallback = initialState();
  try {
    const parsed = readActiveSave();
    if (!parsed || typeof parsed !== "object") return fallback;
    return {
      ...fallback, ...parsed,
      balance: Number.isFinite(parsed.balance) && parsed.balance >= 0 ? parsed.balance : fallback.balance,
      selectedBox: BOXES.some((box) => box.id === parsed.selectedBox) ? parsed.selectedBox : DEFAULT_BOX_ID,
      records: Array.isArray(parsed.records)
        ? parsed.records
          // Old client caches may contain a legacy asset path. Keep the draw
          // history and let normalizeStoredRecord replace only that artwork.
          .filter((record) => record && record.name && RARITIES[record.rarity])
          .filter((record) => !(record.category === "currency" && (record.silver === 250_000 || String(record.name).replace(/[^\d]/g, "") === "250000")))
          .map(normalizeStoredRecord)
          .slice(0, 100)
        : [],
      inventory: Array.isArray(parsed.inventory)
        ? parsed.inventory
          .filter((record) => record && record.name && record.category !== "currency" && RARITIES[record.rarity])
          .map(normalizeStoredRecord)
        : (Array.isArray(parsed.records) ? parsed.records.filter((record) => record && record.category !== "currency").map(normalizeStoredRecord) : [])
    };
  } catch { return fallback; }
}

function saveState() {
  writeActiveSave(state);
}

function currentBox() { return BOXES.find((box) => box.id === state.selectedBox) || BOXES[0]; }

function localizedRewardName(name, rewardType = "other", boxId = "") {
  return window.REWARD_CATALOG?.localizedItemName(name, rewardType, boxId) || name;
}

function rewardImageAvailable(name, rewardType = "other", boxId = "") {
  // Draws must not surface the known synthesized decal template. Historical
  // source rows stay archived, while a reward returns only after it has a
  // dedicated official or client-derived image mapping.
  return Boolean(window.REWARD_CATALOG?.canPresentReward(name, rewardType, boxId));
}

function rewardArtKind(item) {
  return ["vehicle", "camouflage", "decal", "decoration", "profile", "loading", "other"].includes(item?.rewardType)
    ? item.rewardType
    : "other";
}

function archivedRewardArtMarkup(item, extraClass = "") {
  // Missing artwork must stay visibly missing. The old generated star/monogram
  // card made unrelated rewards look identical and was misleading in restored
  // warehouses. Never synthesize or borrow a thumbnail here.
  const label = localizedRewardName(item?.name || "", rewardArtKind(item), item?.boxId || "") || item?.name || "奖励";
  return `<span class="missing-reward-art ${extraClass}" role="img" aria-label="${escapeHtml(`${label}（官方图片待补）`)}"><i data-icon="image-off"></i><small>官方图片待补</small></span>`;
}

window.WTRewardImageError = (image) => {
  if (!image?.parentNode) return;
  if (image.dataset.rewardOriginal) {
    const original = image.dataset.rewardOriginal;
    delete image.dataset.rewardOriginal;
    image.src = original;
    return;
  }
  const fallback = document.createRange().createContextualFragment(archivedRewardArtMarkup({
    name: image.alt || "奖励",
    rewardType: image.dataset.rewardType || "other"
  }, image.dataset.rewardImageClass || ""));
  image.replaceWith(fallback);
  refreshIcons();
};

const DELIVERY_LABELS = Object.freeze({
  coupon: "兑换券",
  direct: "直接入库",
  mixed: "可兑换券 / 可直接入库"
});

const DELIVERY_FORM_LABELS = Object.freeze({
  coupon: "仅兑换券",
  direct: "仅直接入库",
  mixed: "可兑换券 / 可直接入库"
});

const DELIVERY_SUFFIX_PATTERN = /\s*[（(\[]\s*(?:兑换券|直接入库|仅兑换券|仅直接入库|可兑换券\s*\/\s*可直接入库|兑换券\s*\/\s*直接入库|coupon|voucher|direct|mixed)\s*[)）\]]\s*$/iu;

function stripDeliverySuffix(value) {
  return String(value ?? "").replace(DELIVERY_SUFFIX_PATTERN, "").trim();
}

const DELIVERY_RULE_CACHE = new Map();

function decodeHtmlEntities(value) {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = String(value ?? "");
  return textarea.value;
}

function normalizeDeliveryText(value) {
  return decodeHtmlEntities(value)
    .normalize("NFKC")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function deliveryRuleKey(rewardType, name) {
  const type = rewardType === "vehicle" ? "vehicle" : rewardType || "other";
  return `${type}|${normalizeDeliveryText(name)}`;
}

function deliveryRulesForBox(boxId) {
  if (DELIVERY_RULE_CACHE.has(boxId)) return DELIVERY_RULE_CACHE.get(boxId);
  const normalized = Object.create(null);
  const source = window.DELIVERY_RULES?.[boxId] || {};
  Object.entries(source).forEach(([rawKey, form]) => {
    const separator = rawKey.indexOf("|");
    if (separator < 0) return;
    normalized[deliveryRuleKey(rawKey.slice(0, separator), rawKey.slice(separator + 1))] = form;
  });
  DELIVERY_RULE_CACHE.set(boxId, normalized);
  return normalized;
}

function deliveryForm(boxId, rewardType, name) {
  const explicit = deliveryRulesForBox(boxId)[deliveryRuleKey(rewardType, name)];
  if (explicit) return explicit;
  if (rewardType === "camouflage") return "coupon";
  if (rewardType === "loading" || rewardType === "other") return "direct";
  return "mixed";
}

// Official announcements often disclose that an item can arrive either as a
// coupon or activated on the account, but do not publish that split. Keep the
// official form in `delivery` and record the local simulation's actual result
// separately so the warehouse never merges the two representations.
const MIXED_DELIVERY_DIRECT_CHANCE = 0.5;

function normalizeDeliveryOutcome(value, fallback = "") {
  const normalized = String(value || "").trim().toLowerCase();
  return ["coupon", "direct", "mixed"].includes(normalized) ? normalized : fallback;
}

function deliveryEstimateFor(boxId, profileId = "") {
  return window.BOX_PROBABILITY_PROFILES?.deliveryFor?.(boxId, profileId || customOddsState(boxId).profileId) || null;
}

function deliveryModelFor(boxId, profileId = "") {
  return window.BOX_PROBABILITY_PROFILES?.deliveryModelFor?.(boxId, profileId || customOddsState(boxId).profileId) || {
    mode: "estimated",
    directShare: Number(window.BOX_PROBABILITY_PROFILES?.defaultMixedDirectShare) || MIXED_DELIVERY_DIRECT_CHANCE,
    couponShare: 1 - (Number(window.BOX_PROBABILITY_PROFILES?.defaultMixedDirectShare) || MIXED_DELIVERY_DIRECT_CHANCE),
    sampleSize: 0,
    sourceLabel: "无明确兑换券 / 入库拆分样本",
    source: "",
    scope: "fallback-model",
    note: "公开样本没有给出足够的券与直接入库拆分；混合交付只在本地模拟时按 50% / 50% 保守回退。"
  };
}

function mixedDeliveryDirectChance(boxId, rewardType = "", profileId = "") {
  // Current public delivery splits are vehicle-only. Other mixed collectible
  // forms keep the local fallback rather than borrowing vehicle evidence.
  const observed = rewardType === "vehicle" ? Number(deliveryModelFor(boxId, profileId)?.directShare) : NaN;
  return Number.isFinite(observed) && observed >= 0 && observed <= 1 ? observed : MIXED_DELIVERY_DIRECT_CHANCE;
}

function resolveDeliveryOutcome(delivery, boxId = "", rewardType = "") {
  const form = normalizeDeliveryOutcome(delivery, "direct");
  if (form !== "mixed") return form;
  return randomFloat() < mixedDeliveryDirectChance(boxId, rewardType) ? "direct" : "coupon";
}

function storedDeliveryOutcome(record) {
  const explicit = normalizeDeliveryOutcome(record?.deliveryOutcome);
  if (explicit) return explicit;
  return normalizeDeliveryOutcome(record?.delivery);
}

function collectibleRarity(rewardType, delivery, fallback = "rare") {
  // A coupon changes delivery, not the item rarity. Decorations and decals
  // retain their pool rarity even when awarded as exchange coupons.
  if (rewardType === "camouflage" && delivery !== "direct") return "epic";
  return fallback === "legendary" ? "legendary" : "rare";
}

function deliveryLabel(record) {
  const inferredCategory = record.category
    || (record.rewardType === "vehicle" ? "vehicle" : ["profile", "camouflage", "decal", "decoration", "loading", "other"].includes(record.rewardType) ? "collectible" : "");
  if (!["vehicle", "collectible"].includes(inferredCategory)) return "";
  const isOrder = Boolean(record.orderIcon) || String(record.stackKey || "").startsWith("battle-order") || String(record.name || "").includes("作战指令");
  const isWager = Boolean(record.wagerIcon) || String(record.stackKey || "").startsWith("mission-wager") || String(record.name || "").includes("合同");
  if (isOrder || isWager) return "";
  const explicitOutcome = normalizeDeliveryOutcome(record?.deliveryOutcome);
  if (explicitOutcome && explicitOutcome !== "mixed") return DELIVERY_LABELS[explicitOutcome];
  const form = normalizeDeliveryOutcome(record?.delivery)
    || deliveryForm(record.boxId, inferredCategory === "vehicle" ? "vehicle" : record.rewardType, record.name);
  return DELIVERY_FORM_LABELS[form] || DELIVERY_FORM_LABELS.mixed;
}

function displayNameWithDelivery(name, record) {
  const cleanName = stripDeliverySuffix(name);
  const couponLabel = deliveryLabel(record);
  return couponLabel ? `${cleanName}（${couponLabel}）` : cleanName;
}

function poolEntryName(entry) {
  return typeof entry === "string" ? entry : String(entry?.name || "").trim();
}

function vehicleDeliverySummary(box, vehicleWeight, jackpotWeight, profileId = "") {
  if (!box) return null;
  const availableVehicles = poolItems(box, "vehicles");
  const jackpot = normalizeDeliveryText(box.jackpot || "");
  const ordinaryVehicles = availableVehicles.filter((entry) => normalizeDeliveryText(poolEntryName(entry)) !== jackpot);
  const normalizedJackpotWeight = Math.max(0, Number(jackpotWeight) || 0);
  const normalizedVehicleWeight = Math.max(0, Number(vehicleWeight) || 0);
  const ordinaryWeight = Math.max(0, normalizedVehicleWeight - normalizedJackpotWeight);
  const deliveryModel = deliveryModelFor(box.id, profileId);
  const mixedDirectShare = Math.min(1, Math.max(0, Number(deliveryModel.directShare) || 0));
  const counts = { direct: 0, coupon: 0, mixed: 0 };
  const weighted = { direct: 0, coupon: 0 };
  const addVehicle = (name, weight) => {
    const form = normalizeDeliveryOutcome(deliveryForm(box.id, "vehicle", name), "mixed");
    counts[form] += 1;
    if (form === "direct") weighted.direct += weight;
    else if (form === "coupon") weighted.coupon += weight;
    else {
      weighted.direct += weight * mixedDirectShare;
      weighted.coupon += weight * (1 - mixedDirectShare);
    }
  };
  const perVehicleWeight = ordinaryVehicles.length ? ordinaryWeight / ordinaryVehicles.length : 0;
  ordinaryVehicles.forEach((entry) => addVehicle(poolEntryName(entry), perVehicleWeight));
  const hasJackpot = Boolean(box.jackpot && normalizedJackpotWeight > 0 && rewardImageAvailable(box.jackpot, "vehicle", box.id));
  if (hasJackpot) addVehicle(box.jackpot, normalizedJackpotWeight);
  const totalProbability = weighted.direct + weighted.coupon;
  return Object.freeze({
    totalProbability,
    directProbability: weighted.direct,
    couponProbability: weighted.coupon,
    mixedDirectShare,
    counts: Object.freeze(counts),
    poolCount: ordinaryVehicles.length + (hasJackpot ? 1 : 0),
    model: deliveryModel,
    ordinaryProbability: ordinaryWeight,
    ordinaryWeight,
    jackpotWeight: hasJackpot ? normalizedJackpotWeight : 0
  });
}

function deliveryFormBadgeMarkup(form) {
  const normalized = normalizeDeliveryOutcome(form, "mixed");
  const label = { direct: "仅入库", coupon: "仅兑换券", mixed: "券或入库" }[normalized];
  return `<span class="delivery-form-tag" title="${DELIVERY_FORM_LABELS[normalized]}">${label}</span>`;
}

function vehicleDeliveryBreakdownMarkup(summary) {
  if (!summary || !(summary.totalProbability > 0)) return "";
  const model = summary.model || {};
  const observed = model.mode !== "estimated" && Number(model.knownCount || model.total) > 0;
  const sourceText = observed
    ? `${model.mode === "cross-box-reference" ? "历史箱交叉参考" : "当前箱已核验结果"}：${sampleSourceLabel(model)} · ${nf.format(Number(model.knownCount || model.total) || 0)} 个明确交付结果`
    : "无明确交付拆分样本；混合载具暂用 50% / 50% 保守回退，仅用于本地模拟";
  const directText = `${formatProbability(summary.directProbability)}%`;
  const couponText = `${formatProbability(summary.couponProbability)}%`;
  const ruleText = `${summary.counts.direct} 辆仅直接入库 · ${summary.counts.mixed} 辆可兑换券 / 可直接入库${summary.counts.coupon ? ` · ${summary.counts.coupon} 辆仅兑换券` : ""}`;
  const totalText = `载具总计 ${formatProbability(summary.totalProbability)}%`;
  const ordinaryText = `常规载具 ${formatProbability(summary.ordinaryProbability)}%`;
  const jackpotText = summary.jackpotWeight > 0 ? ` · 传奇大奖 ${formatProbability(summary.jackpotWeight)}%` : "";
  const conditionalText = observed
    ? `明确交付结果：${deliveryPercentText(model.directShare)} 直接入库 / ${deliveryPercentText(model.couponShare)} 兑换券`
    : "条件比例：暂无可核验样本";
  const intervalText = observed ? `兑换券率 95% 区间：${deliveryIntervalText(model.couponInterval)}` : "区间：暂无可计算样本";
  const confidenceText = model.confidence ? `证据等级：${model.confidence}` : "证据等级：待核验";
  return `<div class="vehicle-delivery-breakdown"><div class="vehicle-delivery-head"><strong>载具交付拆分</strong><small>${totalText}（${ordinaryText}${jackpotText}）</small></div><div class="vehicle-delivery-grid"><span class="delivery-probability delivery-direct"><b>直接入库</b><strong>${directText}</strong><small>载具总概率中的直接入库部分</small></span><span class="delivery-probability delivery-coupon"><b>兑换券</b><strong>${couponText}</strong><small>载具总概率中的兑换券部分</small></span></div><div class="delivery-breakdown-meta"><span>${escapeHtml(conditionalText)}</span><span>${escapeHtml(intervalText)}</span><span>${escapeHtml(confidenceText)}</span></div><div class="vehicle-delivery-rules"><span>官方交付规则</span><strong>${escapeHtml(ruleText)}</strong></div><small class="vehicle-delivery-source">${escapeHtml(sourceText)}。仅标记为“可兑换券 / 可直接入库”的载具参与券率分流；仅直接入库载具不会被分流成兑换券。</small></div>`;
}

function resolvedStoredImage(record) {
  const boxId = record.boxId || "";
  const name = storedRewardIdentityName(record.name) || String(record.name ?? "").trim();
  // Stored reward names are immutable reward identities.  Use the exact
  // direct mapping when one exists, including for old saves that predate a
  // box ID, rather than blanking their artwork during catalog verification.
  if (record.category === "vehicle") return window.REWARD_CATALOG?.displayImage(name, "vehicle", boxId) || "";
  if (record.category === "collectible") {
    const kind = record.rewardType;
    if (!["profile", "camouflage", "decal", "decoration", "loading", "other"].includes(kind)) return "";
    return window.REWARD_CATALOG?.displayImage(name, kind, boxId) || "";
  }
  // Rewards with independently generated first-party UI art (currency,
  // boosters, orders, wagers and backups) use their canonical art below.
  // Every official pool collectible must go through REWARD_CATALOG; never
  // trust an old local/cloud record's image path as a visual fallback.
  return "";
}

function isLegacyGeneratedRewardArt(image) {
  const assetPath = String(image ?? "").split("?", 1)[0].replace(/^assets\//i, "");
  if (/^collectibles\/local\/.+\.svg$/i.test(assetPath)) return true;

  // Some very old saves retained a generated presentation path even when
  // their category metadata was flattened to `other`. Treat only entries
  // explicitly marked as synthesized as archive art; client-extracted PNGs
  // in the same catalog remain valid reward images.
  return Object.values(window.LOCAL_REWARD_PRESENTATION_MEDIA ?? {}).some((entry) => {
    const path = typeof entry === "string" ? entry : entry?.assetPath;
    return entry?.origin === "synthesized"
      && String(path ?? "").split("?", 1)[0] === assetPath;
  });
}

function canonicalNonCollectibleImage(record) {
  if (record.category === "currency") {
    const amount = Number(record.silver) || Number(String(record.name || "").replace(/[^\d]/g, ""));
    if (amount === 500_000) return "sl-500k-official.png";
    if (amount === 1_000_000) return "sl-1m-prize.png";
    return "silver-lion-coin.png";
  }
  if (record.stackKey === "universal-backup" || String(record.name).includes("通用备用载具") || String(record.name).includes("万能备份")) return "backups.png";
  if (record.orderIcon) return record.image || "official-orders/items_orders_bg.png";
  if (record.wagerIcon) return record.image || "official-wagers/wager_background.png";
  if (String(record.name).includes("作战指令")) return "order-crossed.png";
  if (String(record.name).includes("合同")) return "wagers.png";
  return isLegacyGeneratedRewardArt(record.image) ? "" : record.image;
}

function storedRewardIdentityName(value) {
  const normalized = String(value ?? "").normalize("NFKC").replace(/\s+/g, " ").trim();
  // The coupon marker is a delivery label, never part of a reward identity.
  // Previous releases stored it in some record names, which prevented the
  // catalog from resolving the actual official decal image.
  return stripDeliverySuffix(normalized);
}

function isStoredCollectibleRecord(record) {
  const collectibleKinds = ["profile", "camouflage", "decal", "decoration", "loading", "other"];
  if (record?.category === "collectible") return true;
  if (collectibleKinds.includes(record?.category) || collectibleKinds.includes(record?.rewardType)) return true;
  if (isLegacyGeneratedRewardArt(record?.image)) return true;
  if (record?.category !== "other" || !record?.name) return false;

  // Some early browser saves stored every collectible under `other`.  Only
  // migrate that broad category when a current pool/catalog lookup proves the
  // name is a collectible; unrelated historical `other` records keep their
  // original handling.
  const box = BOXES.find((entry) => entry.id === record.boxId);
  return inferredPoolRewardTypes(box, record.name).some((kind) => collectibleKinds.includes(kind));
}

function inferStoredDeliveryOutcome(record, delivery) {
  const explicit = normalizeDeliveryOutcome(record?.deliveryOutcome);
  if (explicit) return explicit;
  for (const value of [record?.name, record?.displayName]) {
    const text = String(value || "");
    if (/(?:可兑换券\s*\/\s*可直接入库|兑换券\s*\/\s*直接入库|mixed)\s*[)）\]]\s*$/iu.test(text)) return "mixed";
    if (/(?:兑换券|仅兑换券|coupon|voucher)\s*[)）\]]\s*$/iu.test(text)) return "coupon";
    if (/(?:直接入库|仅直接入库|direct)\s*[)）\]]\s*$/iu.test(text)) return "direct";
  }
  return normalizeDeliveryOutcome(delivery);
}

function normalizeStoredRecord(record) {
  if (!isStoredCollectibleRecord(record)) {
    const name = record.category === "vehicle"
      ? (storedRewardIdentityName(record.name) || String(record.name ?? "").trim())
      : record.name;
    const delivery = record.category === "vehicle"
      ? (record.delivery || deliveryForm(record.boxId, "vehicle", name))
      : null;
    const normalized = {
      ...record,
      name,
      image: canonicalNonCollectibleImage(record),
      rewardType: record.category === "vehicle" ? "vehicle" : null,
      delivery,
      deliveryOutcome: record.category === "vehicle" ? inferStoredDeliveryOutcome(record, delivery) : null
    };
    // Catalog media is authoritative when a vehicle has a dedicated mapping,
    // but non-collectible rewards use canonical local UI art.  Most of those
    // categories intentionally have no catalog entry; never erase their
    // canonical image merely because `resolvedStoredImage` returns an empty
    // string for a historical record.
    return { ...normalized, image: resolvedStoredImage(normalized) || normalized.image || "" };
  }

  const storedName = storedRewardIdentityName(record.name) || String(record.name ?? "").trim();
  const box = BOXES.find((entry) => entry.id === record.boxId);
  const declaredType = record.rewardType;
  const inferredTypes = inferredPoolRewardTypes(box, storedName);
  // Early inventory builds flattened every collectible into `other`. Recover
  // a precise kind only when the selected box has one non-generic match. This
  // keeps true `other` rewards and labels reused by several collectible types
  // out of an arbitrary catalog mapping.
  const inferredNonOtherTypes = inferredTypes.filter((type) => type !== "other");
  const recoveredLegacyType = declaredType === "other" && inferredNonOtherTypes.length === 1
    ? inferredNonOtherTypes[0]
    : "";
  const rewardType = recoveredLegacyType || (["profile", "camouflage", "decal", "decoration", "loading", "other"].includes(declaredType)
    ? declaredType
    : (inferredTypes.length === 1 ? inferredTypes[0] : ""));
  const delivery = record.delivery || deliveryForm(record.boxId, rewardType, storedName);
  const normalized = {
    ...record,
    name: storedName,
    category: "collectible",
    rewardType,
    delivery,
    deliveryOutcome: inferStoredDeliveryOutcome(record, delivery),
    rarity: collectibleRarity(rewardType, delivery, record.rarity)
  };
  return { ...normalized, image: resolvedStoredImage(normalized) || "" };
}

function inferredPoolRewardTypes(box, name) {
  const pool = box && BOX_POOLS[box.id];
  const policy = window.REWARD_RUNTIME_POLICY;
  const candidates = [String(name ?? "").normalize("NFKC").trim(), storedRewardIdentityName(name)]
    .filter((candidate, index, values) => candidate && values.indexOf(candidate) === index);
  for (const candidate of candidates) {
    const localTypes = policy?.rewardTypesForName(pool, candidate) || [];
    if (localTypes.length) return localTypes;
  }

  // Old saves created before box ids were persisted can still be recovered
  // safely when the name appears in exactly one collectible category across
  // the complete announcement catalog.  The policy returns all matches so
  // ambiguous labels remain unresolved rather than borrowing another item's
  // artwork.
  for (const candidate of candidates) {
    const globalTypes = policy?.rewardTypesForBoxes?.(BOX_POOLS, candidate) || [];
    if (globalTypes.length) return globalTypes;
  }

  // A few historical localized names were never retained verbatim in the
  // announcement pool.  Ask the audited display catalog only as a final
  // fallback, and only for names with one unambiguous mapped kind.
  const catalog = window.REWARD_CATALOG;
  if (!catalog?.displayImage) return [];
  for (const candidate of candidates) {
    const kinds = ["profile", "camouflage", "decal", "decoration", "loading", "other"];
    const matched = kinds.filter((kind) => Boolean(catalog.displayImage(candidate, kind, box?.id || "")));
    if (matched.length) return matched;
  }
  return [];
}

function inferStoredRewardType(box, name) {
  const types = inferredPoolRewardTypes(box, name);
  // A legacy record without a declared kind is ambiguous when a label was
  // reused by an announcement. Return an invalid kind rather than selecting
  // a different category's artwork.
  return types.length === 1 ? types[0] : "";
}

function randomFloat() {
  if (crypto?.getRandomValues) { const value = new Uint32Array(1); crypto.getRandomValues(value); return value[0] / 4294967296; }
  return Math.random();
}

function randomItem(items) { return items[Math.floor(randomFloat() * items.length)]; }

function weightedRandomItem(items) {
  const total = items.reduce((sum, item) => sum + Math.max(0, Number(item.weight) || 0), 0);
  if (!(total > 0)) return randomItem(items);
  let roll = randomFloat() * total;
  for (const item of items) {
    roll -= Math.max(0, Number(item.weight) || 0);
    if (roll < 0) return item;
  }
  return items.at(-1);
}

function poolItems(box, poolKey) {
  if (!box || !BOX_POOLS[box.id]) return [];
  const pool = BOX_POOLS[box.id];
  const entries = window.REWARD_RUNTIME_POLICY?.poolEntries(pool, poolKey) || [];
  return entries
    .filter((entry) => !window.REWARD_MEDIA_EXCLUSIONS?.has(`${entry.rewardType}|${String(entry.name).normalize("NFKC").trim()}`))
    .filter((entry) => !(poolKey === "vehicles" && box.jackpot && entry.name === box.jackpot))
    .filter((entry) => rewardImageAvailable(entry.name, entry.rewardType, box.id));
}

function poolItemPresentation(box, poolKey, value) {
  const entry = typeof value === "string"
    ? { name: value, rewardType: poolKey === "vehicles" ? "vehicle" : poolKey }
    : value;
  const name = entry?.name || "";
  const rewardType = entry?.rewardType || "";
  if (!name || !rewardType) return { name, displayName: name, category: "collectible", rewardType: "", image: "", fit: "contain" };
  const delivery = deliveryForm(box.id, rewardType, name);
  const displayName = displayNameWithDelivery(localizedRewardName(name, rewardType, box.id), { boxId: box.id, rewardType, name, delivery });
  if (rewardType === "vehicle") {
    return { name, displayName, category: "vehicle", rewardType, delivery, image: window.REWARD_CATALOG?.displayImage(name, rewardType, box.id) || "", fit: "contain" };
  }
  if (rewardType === "camouflage") {
    return { name, displayName, category: "collectible", rewardType, delivery, image: window.REWARD_CATALOG?.displayImage(name, rewardType, box.id) || "", fit: "contain" };
  }
  if (rewardType === "profile") {
    return { name, displayName, category: "collectible", rewardType, delivery, image: window.REWARD_CATALOG?.displayImage(name, rewardType, box.id) || "", fit: "cover" };
  }
  return {
    name,
    displayName,
    category: "collectible",
    rewardType,
    delivery,
    image: window.REWARD_CATALOG?.displayImage(name, rewardType, box.id) || "",
    fit: rewardType === "loading" ? "cover" : "contain"
  };
}

function oddsItemMarkup(item, poolRarity) {
  const baseRarity = item.rarity || poolRarity;
  const rarity = item.category === "collectible" ? collectibleRarity(item.rewardType, item.delivery, baseRarity) : baseRarity;
  const isVehicle = item.rewardType === "vehicle";
  const displayName = isVehicle
    ? storedRewardIdentityName(item.displayName || item.name)
    : item.displayName || item.name;
  const deliveryTag = isVehicle ? deliveryFormBadgeMarkup(item.delivery) : "";
  return `<div class="probability-item rarity-${rarity}"><div class="probability-item-art">${itemVisualMarkup(item, "odds-item-art")}</div><div class="probability-item-copy"><strong>${escapeHtml(displayName)}</strong></div><div class="prize-facts"><b>${formatProbability(item.probability)}%</b>${deliveryTag}</div></div>`;
}

function rewardTemplateDefinitions(box, { profileId = "" } = {}) {
  const categoryWeight = (category, baselineWeight) => scaledCategoryWeight(box, category, baselineWeight, profileId);
  const vehicleWeight = simulationCategoryWeight(box, "vehicle", profileId);
  const jackpotWeight = box.jackpot ? Math.min(LEGENDARY_JACKPOT_CHANCE, vehicleWeight) : 0;
  const templates = [
    { id: "sl-10k", name: "10,000 银狮", rarity: "common", category: "currency", weight: categoryWeight("currency", 10.8837772397), image: "silver-lion-coin.png", fit: "contain", silver: 10_000 },
    { id: "sl-15k", name: "15,000 银狮", rarity: "common", category: "currency", weight: categoryWeight("currency", 10.7748186441), image: "silver-lion-coin.png", fit: "contain", silver: 15_000 },
    { id: "sl-25k", name: "25,000 银狮", rarity: "common", category: "currency", weight: categoryWeight("currency", 8.8135593220), image: "silver-lion-coin.png", fit: "contain", silver: 25_000 },
    { id: "sl-50k", name: "50,000 银狮", rarity: "common", category: "currency", weight: categoryWeight("currency", 4.1283292978), image: "silver-lion-coin.png", fit: "contain", silver: 50_000 },
    { id: "sl-100k", name: "100,000 银狮", rarity: "common", category: "currency", weight: categoryWeight("currency", 1.7433414044), image: "silver-lion-coin.png", fit: "contain", silver: 100_000 },
    { id: "sl-500k", name: "500,000 银狮", rarity: "rare", category: "currency", weight: categoryWeight("currency", 0.5326876513), image: "sl-500k-official.png", fit: "contain", silver: 500_000 },
    { id: "sl-1m", name: "1,000,000 银狮", rarity: "rare", category: "currency", weight: categoryWeight("currency", 0.2784503632), image: "sl-1m-prize.png", fit: "contain", silver: 1_000_000 },
    {
      id: "rp-booster",
      name: "增益方案",
      rarity: "common",
      category: "consumable",
      weight: simulationCategoryWeight(box, "rpBooster", profileId),
      boosterType: "rp",
      boosterPercent: 20,
      variants: RP_BOOSTER_RATES.map((percent) => ({
        id: `rp-booster-${percent}`,
        name: `增益方案 +${percent}%`,
        boosterType: "rp",
        boosterPercent: percent,
        weight: RP_BOOSTER_VARIANT_WEIGHTS[percent],
        stackKey: `rp-booster-${percent}`
      }))
    },
    {
      id: "sl-booster",
      name: "增益方案",
      rarity: "common",
      category: "consumable",
      weight: simulationCategoryWeight(box, "slBooster", profileId),
      boosterType: "sl",
      boosterPercent: 30,
      variants: SL_BOOSTER_RATES.map((percent) => ({
        id: `sl-booster-${percent}`,
        name: `增益方案 +${percent}%`,
        boosterType: "sl",
        boosterPercent: percent,
        weight: SL_BOOSTER_VARIANT_WEIGHTS[percent],
        stackKey: `sl-booster-${percent}`
      }))
    },
    {
      id: "orders",
      name: "随机作战指令",
      rarity: "common",
      category: "consumable",
      weight: simulationCategoryWeight(box, "orders", profileId),
      image: "order-crossed.png",
      fit: "contain",
      stackKey: "battle-order",
      variants: ORDER_VARIANTS.map((variant) => ({ ...variant, weight: 1, image: "official-orders/items_orders_bg.png", fit: "contain", stackKey: `battle-order:${variant.id}` }))
    },
    {
      id: "wagers",
      name: "随机任务合同",
      rarity: "common",
      category: "consumable",
      weight: simulationCategoryWeight(box, "wagers", profileId),
      image: "wagers.png",
      fit: "contain",
      stackKey: "mission-wager",
      variants: WAGER_VARIANTS.map((variant) => ({ ...variant, weight: 1, image: "official-wagers/wager_background.png", fit: "contain", stackKey: `mission-wager:${variant.id}` }))
    },
    { id: "backup-1", name: "通用备用载具", rarity: "common", category: "consumable", weight: categoryWeight("backup", 7.4339749024), image: "backups.png", fit: "contain", stackKey: "universal-backup", quantity: 1 },
    { id: "backup-2", name: "通用备用载具", rarity: "common", category: "consumable", weight: categoryWeight("backup", 4.5109071010), image: "backups.png", fit: "contain", stackKey: "universal-backup", quantity: 2 },
    { id: "backup-3", name: "通用备用载具", rarity: "common", category: "consumable", weight: categoryWeight("backup", 1.6870792558), image: "backups.png", fit: "contain", stackKey: "universal-backup", quantity: 3 },
    // A pool is a category, not a prize. Rendering an arbitrary box thumbnail
    // here made it look like multiple concrete rewards shared one image.
    { id: `${box.id}-decal`, name: "公告贴花池", rarity: "rare", category: "collectible", poolKey: "decal", poolSummary: true, boxId: box.id, weight: simulationCategoryWeight(box, "decal", profileId), image: "", fit: "contain" },
    { id: `${box.id}-camouflage`, name: "公告迷彩池", rarity: "rare", category: "collectible", poolKey: "camouflage", poolSummary: true, boxId: box.id, weight: simulationCategoryWeight(box, "camouflage", profileId), image: "", fit: "contain" },
    { id: `${box.id}-other`, name: "其他官方奖励", rarity: "rare", category: "collectible", poolKey: "other", poolSummary: true, boxId: box.id, weight: simulationCategoryWeight(box, "other", profileId), image: "", fit: "contain" },
    { id: `${box.id}-vehicle`, name: "公告载具池", rarity: "epic", category: "vehicle", poolKey: "vehicles", poolSummary: true, boxId: box.id, weight: Math.max(0, vehicleWeight - jackpotWeight), image: "", fit: "contain" }
  ];
  if (box.jackpot && jackpotWeight > 0 && rewardImageAvailable(box.jackpot, "vehicle", box.id)) templates.push({ id: `${box.id}-jackpot`, name: `${box.jackpot} 大奖`, rarity: "legendary", category: "vehicle", weight: jackpotWeight, poolKey: "jackpot", image: window.REWARD_CATALOG?.displayImage(box.jackpot, "vehicle", box.id) || "", fit: "cover", officialChance: false });
  const verifiedTemplates = templates.filter((template) => !template.poolKey || template.poolKey === "jackpot" || poolItems(box, template.poolKey).length > 0);
  return verifiedTemplates;
}

function rewardTemplates(box, { useCustom = true, profileId = "" } = {}) {
  const definitions = rewardTemplateDefinitions(box, { profileId });
  const defaults = definitions.map((template) => Math.max(0, Number(template.weight) || 0));
  const saved = useCustom && customOddsIsEnabled(box.id) ? customOddsState(box.id).weights : null;
  const weights = definitions.map((template, index) => {
    if (!saved || !Object.prototype.hasOwnProperty.call(saved, template.id)) return defaults[index];
    const value = Number(saved[template.id]);
    return Number.isFinite(value) ? Math.max(0, value) : defaults[index];
  });
  const totalWeight = weights.reduce((total, weight) => total + weight, 0);
  const fallbackTotal = defaults.reduce((total, weight) => total + weight, 0);
  if (!(totalWeight > 0) || !(fallbackTotal > 0)) throw new Error(`No verified rewards available for ${box.id}`);
  const activeWeights = totalWeight > 0 ? weights : defaults;
  const activeTotal = totalWeight > 0 ? totalWeight : fallbackTotal;
  return definitions.map((template, index) => ({ ...template, weight: activeWeights[index] * 100 / activeTotal }));
}

function drawReward() {
  const box = currentBox();
  const templates = rewardTemplates(box);
  let roll = randomFloat() * 100;
  let picked = templates.at(-1);
  for (const reward of templates) { roll -= reward.weight; if (roll < 0) { picked = reward; break; } }
  let reward;
  if (picked.variants?.length) reward = { ...picked, ...weightedRandomItem(picked.variants), variants: undefined, boxId: box.id };
  else if (!picked.poolKey) reward = { ...picked, boxId: box.id };
  else if (picked.poolKey === "jackpot") reward = resolvedPoolReward(box, picked, box.jackpot);
  else {
    const pool = poolItems(box, picked.poolKey);
    if (!pool.length) throw new Error(`Configured reward pool unexpectedly empty: ${box.id}/${picked.poolKey}`);
    reward = resolvedPoolReward(box, picked, randomItem(pool));
  }
  return reward.delivery
    ? { ...reward, deliveryOutcome: resolveDeliveryOutcome(reward.delivery, box.id, reward.rewardType || (reward.category === "vehicle" ? "vehicle" : "")) }
    : reward;
}

function openingResultSortKey(reward) {
  if (Number.isFinite(reward.silver) && reward.silver > 0) return [0, reward.silver];
  if (reward.id === "orders" || String(reward.stackKey || "").startsWith("battle-order") || String(reward.name).includes("作战指令")) return [1, 0];
  if (reward.id === "wagers" || String(reward.stackKey || "").startsWith("mission-wager") || String(reward.name).includes("合同")) return [2, 0];
  if (reward.stackKey === "universal-backup") return [3, Number(reward.quantity) || 1];
  if (reward.boosterType) return [4, Number(reward.boosterPercent) || 0];
  return [5, RARITIES[reward.rarity]?.rank || 0];
}

function sortOpeningResults(results) {
  return results
    .map((reward, index) => ({ reward, index, key: openingResultSortKey(reward) }))
    .sort((a, b) => a.key[0] - b.key[0] || a.key[1] - b.key[1] || a.index - b.index)
    .map(({ reward }) => reward);
}

let requestingOpening = false;
async function startOpening(count) {
  if (isOpening || requestingOpening) return;
  requestingOpening = true;
  try {
    await window.LotteryCloud.requestOpening(count, commitOpening);
  } catch {
    showToast("无法读取本机开箱记录，请重试", "error");
  } finally { requestingOpening = false; }
}

function commitOpening(count, lastGuestDraw) {
  if (isOpening) return false;
  count = Math.max(1, Math.min(10, Math.floor(Number(count) || 1)));
  const customMode = isCustomSandboxMode();
  const sourceState = customMode ? loadCustomSandbox() : state;
  if (sourceState.balance < CONFIG.singleCost * count) { showToast('银狮不足', 'error'); return; }
  let transaction;
  try {
    transaction = window.LotteryOpening.calculateOpening(sourceState, count, drawReward, RARITIES, CONFIG.singleCost, Date.now(), {
      excludeFromLeaderboard: customMode
    });
  }
  catch (error) { showToast('开箱失败，余额未扣除：' + error.message, 'error'); return; }
  const keyboardFocus = document.activeElement === el.openTen && el.openTen.matches(":focus-visible");
  const committed = customMode ? saveCustomSandbox(transaction.next) : (state = transaction.next, saveState(), state);
  isOpening = true;
  el.balance.textContent = nf.format(committed.balance);
  setButtonsDisabled(true);
  const featured = [...transaction.results].sort((a,b) => RARITIES[b.rarity].rank-RARITIES[a.rarity].rank)[0];
  runGameAnimation(featured, sortOpeningResults(transaction.results), keyboardFocus, lastGuestDraw);
  return true;
}

let openTimers = [];
let skipOpening = null;

function clearOpenTimers() {
  openTimers.forEach((id) => window.clearTimeout(id));
  openTimers = [];
}

// Matches the in-game flow: crate charges up, bursts, then the rewards land
// centered on the stage. No modal, no claim step.
function runGameAnimation(featured, results, keyboardFocus, lastGuestDraw) {
  clearOpenTimers();
  el.stage.classList.remove("results-visible");
  el.stage.classList.add("opening");
  el.stageStatus.textContent = "正在开启...";
  el.fx.hidden = reducedMotion;
  el.stageSkipButton.hidden = reducedMotion;
  if (keyboardFocus && !reducedMotion) el.stageSkipButton.focus({ preventScroll: true });
  playTone("open");

  const finish = () => {
    const restoreFocus = keyboardFocus && (document.activeElement === el.stageSkipButton || document.activeElement === document.body);
    clearOpenTimers();
    skipOpening = null;
    el.fx.hidden = true;
    el.stageSkipButton.hidden = true;
    el.stage.classList.remove("opening", "bursting", "crate-returning");
    el.stage.classList.add("results-visible");
    if (!el.lootPreview.classList.contains("results")) renderResults(results);
    el.stageStatus.textContent = "奖励已获得";
    playTone(featured.rarity === "legendary" ? "legendary" : "success");
    isOpening = false;
    renderDashboard();
    if (lastGuestDraw && window.LotteryCloud.guestRemaining() === 0) {
      window.LotteryCloud.promptGuestLimit();
      return;
    }
    if (restoreFocus) (el.openTen.disabled ? el.drawCount : el.openTen).focus({ preventScroll: true });
  };

  renderLootPreview();
  if (reducedMotion) {
    finish();
    return;
  }
  // The client starts the prize sequence after two seconds, then reveals one per second.
  openTimers.push(window.setTimeout(() => {
    el.fx.hidden = true;
    renderResults(results);
    el.stage.classList.add("results-visible");
    renderDashboard();
    openTimers.push(window.setTimeout(finish, results.length * 1000));
  }, 2000));
  skipOpening = finish;
}

function resetOpeningStage() {
  clearOpenTimers();
  skipOpening = null;
  isOpening = false;
  el.fx.hidden = true;
  el.stageSkipButton.hidden = true;
  el.stage.classList.remove("opening", "bursting", "crate-returning", "results-visible");
  el.stageStatus.textContent = "补给箱已就绪";
  renderLootPreview();
  renderDashboard();
}

function boxAssetUrl(asset, version) {
  const path = String(asset || "").trim().replace(/^assets\//, "");
  const revision = String(version || "").trim();
  return path && revision ? `assets/${path}?v=${revision}` : "";
}

function boxIconUrl(box) {
  return boxAssetUrl(box?.icon, box?.iconVersion);
}

function boxFallbackUrl(box) {
  return boxAssetUrl(box?.background, box?.iconVersion);
}

function applyBoxArtFallback(image) {
  if (!image) return;
  const fallback = image.dataset.boxFallback || "";
  if (fallback && image.dataset.boxFallbackApplied !== "true") {
    image.dataset.boxFallbackApplied = "true";
    image.classList.add("box-art-fallback");
    image.src = fallback;
    return;
  }
  image.removeAttribute("src");
  image.alt = "";
  image.classList.add("box-art-unavailable");
}

function applyBoxArt(image, primaryUrl, fallbackUrl, alt = "") {
  if (!image) return;
  const nextUrl = primaryUrl || "";
  const sameSrc = image.getAttribute("src") === nextUrl;
  image.dataset.boxFallback = fallbackUrl || "";
  delete image.dataset.boxFallbackApplied;
  image.classList.remove("box-art-fallback", "box-art-unavailable");
  if (!sameSrc) {
    image.classList.add("is-loading");
    image.onload = () => image.classList.remove("is-loading");
  }
  image.onerror = () => {
    image.classList.remove("is-loading");
    applyBoxArtFallback(image);
  };
  image.alt = alt;
  if (!sameSrc) {
    image.src = nextUrl;
    if (image.complete && image.naturalWidth > 0) image.classList.remove("is-loading");
  }
}

function scrollActiveBoxIntoView() {
  const container = el.tabs;
  const active = container?.querySelector(".box-tab.active");
  if (!container || !active || active.hidden || container.clientHeight <= 0) return;
  const cRect = container.getBoundingClientRect();
  const aRect = active.getBoundingClientRect();
  const relTop = aRect.top - cRect.top;
  const relBottom = aRect.bottom - cRect.top;
  if (relTop < 0) {
    container.scrollTop = Math.max(0, container.scrollTop + relTop - 8);
  } else if (relBottom > container.clientHeight) {
    container.scrollTop += relBottom - container.clientHeight + 8;
  }
}

function renderBoxTabs() {
  const prevScrollTop = el.tabs.scrollTop;
  el.tabs.innerHTML = BOXES.map((box) => `<button class="box-tab${box.id === state.selectedBox ? " active" : ""}" aria-pressed="${box.id === state.selectedBox}" type="button" data-box="${box.id}" data-search="${escapeHtml((box.name + " " + box.english).toLowerCase())}"><img data-box-primary="${escapeHtml("assets/" + (window.rewardThumbnail({image:box.icon}) || box.icon))}" data-box-fallback="${escapeHtml(boxFallbackUrl(box))}" alt=""><span><strong>${box.name}</strong></span></button>`).join("");
  const search = $("#boxSearch").value.trim().toLowerCase();
  el.tabs.querySelectorAll("[data-box]").forEach(button => { button.hidden = !button.dataset.search.includes(search); });
  for (const image of el.tabs.querySelectorAll("img[data-box-primary]")) {
    applyBoxArt(image, image.dataset.boxPrimary, image.dataset.boxFallback);
  }
  el.tabs.scrollTop = prevScrollTop;
  scrollActiveBoxIntoView();
}

function selectBox(id) {
  if (isOpening || !BOXES.some((box) => box.id === id)) return;
  state.selectedBox = id; saveState(); resetOpeningStage(); restoreOpeningStage(); renderDashboard(); renderHistory();
  if (!mobileViewport()) el.tabs.querySelector(`[data-box="${id}"]`)?.focus({ preventScroll: true });
}

function renderSelectedBox() {
  const box = currentBox();
  el.stage.dataset.box = box.id;
  if (!isOpening) el.stage.classList.remove("results-visible", "crate-returning");
  const backdropUrl = boxAssetUrl(OPENING_BACKGROUNDS[box.id], OPENING_BACKGROUND_VERSIONS[box.id]);
  if (el.stageBackdrop.getAttribute("src") !== backdropUrl) {
    applyBoxArt(el.stageBackdrop, backdropUrl, boxFallbackUrl(box));
  }
  applyBoxArt(el.crate, boxIconUrl(box), boxFallbackUrl(box), `战争雷霆${box.name}`);
  el.stageBoxName.textContent = box.english;
  $("#pageTitle").textContent = box.name;
  if (el.customOddsButton) {
    const customActive = isCustomSandboxMode(box);
    el.customOddsButton.classList.toggle("is-active", customActive);
    const span = el.customOddsButton.querySelector("span");
    if (span) span.textContent = customActive ? "自定义爆率 · 独立模式" : "自定义爆率";
  }
  renderBoxTabs();
  if (!$("#oddsModal").hidden) renderOdds();
  renderLootPreview();
  if (!$("#containsModal").hidden) renderContains();
}

function restoreOpeningStage() {
  renderSelectedBox();
  // One opening commits all its rewards with the same timestamp, newest first.
  const active = displayState();
  const latest = active.records[0];
  if (!latest?.time || latest.boxId !== state.selectedBox) return;
  const batch = [];
  for (const record of active.records.slice(0, 10)) {
    if (record.time !== latest.time || record.boxId !== latest.boxId) break;
    batch.push(record);
  }
  el.stage.classList.add("results-visible");
  renderResults(sortOpeningResults(batch.reverse()));
  el.stageStatus.textContent = "奖励已获得";
}

function rewardToneClass(reward) {
  if ((Number.isFinite(reward.silver) && reward.silver > 0) || reward.category === "currency") return "reward-tone-silver";
  if (reward.boosterType) return reward.boosterType === "sl" ? "reward-tone-gold" : "reward-tone-research";
  if (reward.stackKey === "universal-backup") return "reward-tone-backup";
  if (reward.orderIcon || reward.wagerIcon || /^(battle-order|mission-wager)/.test(reward.stackKey || "")) return "reward-tone-gold";
  return "reward-tone-neutral";
}

function renderLootPreview() {
  // Do not reveal potential rewards before the player opens a box.
  el.lootPreview.classList.remove("results", "single", "two-rows");
  el.lootPreview.style.removeProperty("--result-count");
  el.lootPreview.style.removeProperty("--result-columns");
  el.lootPreview.style.removeProperty("--result-weight");
  el.lootPreview.style.removeProperty("width");
  el.lootPreview.innerHTML = "";
}

// Rewards land centered on the stage after the crate disappears.
function renderResults(results) {
  el.lootPreview.classList.add("results");
  el.lootPreview.classList.toggle("single", results.length === 1);
  const count = Math.max(1, Math.min(10, results.length));
  el.lootPreview.style.setProperty("--result-count", String(count));
  const widths = results.map(reward => reward.category === "vehicle" && reward.deliveryOutcome === "direct" ? 1.5 : 1);
  el.lootPreview.style.setProperty("--result-columns", widths.map(w => `minmax(0,${w}fr)`).join(" "));
  el.lootPreview.style.setProperty("--result-weight", String(widths.reduce((sum, w) => sum + w, 0)));
  el.lootPreview.scrollLeft = 0;
  el.lootPreview.innerHTML = results.map((reward, index) => {
    const visual = itemVisualMarkup(reward, reward.boosterType ? "loot-booster-card" : "");
    const classes = `loot-preview-item loot-result rarity-${reward.rarity} ${rewardToneClass(reward)} category-${reward.category || "other"}`;
    return `<div class="${classes}" style="--prize-delay:${index * 1000}ms"><div class="loot-art">${visual}</div>${stageCaption(reward)}</div>`;
  }).join("");
}

function renderDashboard() {
  const active = displayState();
  const customMode = isCustomSandboxMode();
  el.balance.textContent = nf.format(active.balance); el.opened.textContent = nf.format(active.totalOpened); el.spent.textContent = compact.format(active.totalSpent); el.epic.textContent = nf.format(active.epicOrBetter); el.best.textContent = active.bestRarity ? RARITIES[active.bestRarity].label : "暂无";
  el.best.className = active.bestRarity ? `rarity-${active.bestRarity}` : "";
  if (el.customModeStatsBadge) el.customModeStatsBadge.hidden = !customMode;
  setButtonsDisabled(isOpening); renderRecent(); updateSoundButton();
}

function selectedDrawCount() {
  const value = Number.parseInt(el.drawCount?.value, 10);
  return Math.max(1, Math.min(10, Number.isFinite(value) ? value : 1));
}

function updateDrawCountUI() {
  const remaining = window.LotteryCloud?.guestRemaining() ?? 10;
  const limit = Math.max(1, Math.min(10, remaining));
  el.drawCount.max = String(limit);
  el.drawCount.disabled = remaining === 0;
  $("#drawCountMax").disabled = remaining === 0;
  const count = Math.min(selectedDrawCount(), limit);
  const cost = CONFIG.singleCost * count;
  if (el.drawCount && String(count) !== el.drawCount.value) el.drawCount.value = String(count);
  if (el.drawCountValue) el.drawCountValue.value = String(count);
  el.selectedOpenLabel.textContent = remaining === 0 ? "登录 / 注册后继续" : `购买并使用 ×${count}`;
  el.selectedOpenCost.parentElement.hidden = remaining === 0;
  if (el.selectedOpenCost) el.selectedOpenCost.textContent = nf.format(cost);
  el.openTen.setAttribute("aria-label", remaining === 0 ? "登录或注册后继续开箱" : `购买并使用 ${count} 个箱子，花费 ${nf.format(cost)} 银狮`);
}

function setButtonsDisabled(disabled) {
  updateDrawCountUI();
  if (el.customOddsButton) el.customOddsButton.disabled = isOpening;
  const allowedToDraw = window.LotteryCloud?.canPlay() || (window.LotteryCloud?.guestRemaining() ?? 0) > 0;
  el.openTen.disabled = disabled || (allowedToDraw && displayState().balance < CONFIG.singleCost * selectedDrawCount());
}

function renderRecent() {
  const activeRecords = displayState().records || [];
  if (!activeRecords.length) { el.recent.innerHTML = `<div class="empty-state"><i data-icon="package-open"></i><span>尚无补给记录</span></div>`; refreshIcons(); return; }
  const expanded = el.recent.querySelector("details")?.open;
  const rows = activeRecords.slice(0, 10).map(record => recordMarkup(record));
  const older = rows.slice(4);
  el.recent.innerHTML = `<div class="recent-rows">${rows.slice(0, 4).join("")}</div>` +
    (older.length ? `<details class="recent-more"${expanded ? " open" : ""}><summary>更早的记录（${older.length}）</summary><div class="recent-rows">${older.join("")}</div></details>` : "");
}

function recordQuantity(record) {
  const quantity = Number(record.quantity);
  return Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : 1;
}

function compactInventory(records) {
  if (!Array.isArray(records)) return [];
  const stacks = new Map();
  for (const rawRecord of records) {
    if (!rawRecord || typeof rawRecord !== "object") continue;
    const key = recordStackKey(rawRecord);
    const existing = stacks.get(key);
    if (existing) {
      existing.quantity = Math.min(1_000_000, recordQuantity(existing) + recordQuantity(rawRecord));
      existing.time = Math.max(Number(existing.time) || 0, Number(rawRecord.time) || 0);
    } else {
      stacks.set(key, { ...rawRecord, quantity: recordQuantity(rawRecord) });
    }
  }
  return [...stacks.values()];
}

function recordStackKey(record) {
  if (record.stackKey) return record.stackKey;
  const name = storedRewardIdentityName(String(record.name || "").replace(/\s*[×x]\s*\d+\s*$/i, "").trim());
  if (record.image === "backups.png" || name.includes("万能备份") || name.includes("通用备用载具")) return "universal-backup";
  const category = record.category || "item";
  const rewardType = record.rewardType || (category === "vehicle" ? "vehicle" : "");
  const identity = `${category}:${rewardType}:${name}`;
  if (["vehicle", "collectible"].includes(category)) {
    return `${identity}:delivery-${storedDeliveryOutcome(record) || "unknown"}`;
  }
  return identity;
}

function warehouseDeliveryMarkup(record) {
  const label = deliveryLabel(record);
  if (!label) return "";
  const outcome = storedDeliveryOutcome(record) || "mixed";
  return `<span class="warehouse-delivery delivery-${outcome}">${escapeHtml(label)}</span>`;
}

function warehouseDisplayName(record) {
  const rewardType = record.category === "vehicle" ? "vehicle" : record.rewardType || "other";
  const localized = localizedRewardName(record.name || "奖励", rewardType, record.boxId || "");
  return stripDeliverySuffix(String(localized !== record.name ? localized : record.displayName || localized)
    .replace(/\s*[×x]\s*\d+\s*$/i, ""));
}

const WAREHOUSE_GROUPS = Object.freeze([
  { key: "vehicle", label: "载具" },
  { key: "collectible", label: "收藏品" },
  { key: "consumable", label: "消耗品" }
]);

const WAREHOUSE_COLLATOR = new Intl.Collator("zh-CN", { numeric: true, sensitivity: "base" });

function warehouseSubTypeRank(record) {
  if (record.category === "vehicle") return 0;
  if (record.category === "collectible") {
    return { camouflage: 10, decoration: 11, profile: 12, loading: 13, decal: 14, other: 15 }[record.rewardType] ?? 19;
  }
  if (record.stackKey === "universal-backup" || String(record.name || "").includes("备用")) return 20;
  if (record.boosterType === "rp" || String(record.stackKey || "").startsWith("rp-booster")) return 21;
  if (record.boosterType === "sl" || String(record.stackKey || "").startsWith("sl-booster")) return 22;
  if (record.orderIcon || String(record.stackKey || "").startsWith("battle-order") || String(record.name || "").includes("作战指令")) return 23;
  if (record.wagerIcon || String(record.stackKey || "").startsWith("mission-wager") || String(record.name || "").includes("合同")) return 24;
  return 29;
}

function warehouseBoosterPercent(record) {
  const direct = Number(record.boosterPercent);
  if (Number.isFinite(direct) && direct > 0) return direct;
  const match = String(record.name || "").match(/(\d+)\s*%/);
  return match ? Number(match[1]) : 0;
}

function warehouseCompare(a, b, mode = "default") {
  if (mode === "count-desc") {
    return b.count - a.count || (RARITIES[b.rarity]?.rank ?? 0) - (RARITIES[a.rarity]?.rank ?? 0) || WAREHOUSE_COLLATOR.compare(a.displayName, b.displayName);
  }
  if (mode === "count-asc") {
    return a.count - b.count || (RARITIES[b.rarity]?.rank ?? 0) - (RARITIES[a.rarity]?.rank ?? 0) || WAREHOUSE_COLLATOR.compare(a.displayName, b.displayName);
  }
  const rarityDiff = (RARITIES[b.rarity]?.rank ?? 0) - (RARITIES[a.rarity]?.rank ?? 0);
  if (rarityDiff !== 0) return rarityDiff;
  const subTypeDiff = warehouseSubTypeRank(a) - warehouseSubTypeRank(b);
  if (subTypeDiff !== 0) return subTypeDiff;
  if (a.boosterType || b.boosterType) {
    const pctDiff = warehouseBoosterPercent(b) - warehouseBoosterPercent(a);
    if (pctDiff !== 0) return pctDiff;
  }
  if (mode === "rarity") {
    return b.count - a.count || WAREHOUSE_COLLATOR.compare(a.displayName, b.displayName);
  }
  const nameDiff = WAREHOUSE_COLLATOR.compare(a.displayName, b.displayName);
  if (nameDiff !== 0) return nameDiff;
  const deliveryRank = (item) => ({ coupon: 0, mixed: 1, direct: 2 }[storedDeliveryOutcome(item)] ?? 3);
  return deliveryRank(a) - deliveryRank(b) || b.count - a.count;
}

function warehouseSectionSummary(items) {
  const totalCount = items.reduce((sum, item) => sum + item.count, 0);
  return `${nf.format(items.length)} 种 · 共 ${nf.format(totalCount)} 件`;
}

function resetWarehouseFilters() {
  warehouseFilter = "all";
  warehouseDeliveryFilter = "all";
  warehouseSearchQuery = "";
  $$("#warehouseFilters button").forEach((item) => item.classList.toggle("active", item.dataset.filter === "all"));
  if (el.warehouseDeliveryFilter) el.warehouseDeliveryFilter.value = "all";
  if (el.warehouseSearch) el.warehouseSearch.value = "";
  renderHistory();
}

function hasCustomSandboxData() {
  const sandbox = loadCustomSandbox();
  return isCustomSandboxMode() || hasAnyCustomOddsEnabled() || sandbox.totalOpened > 0 || sandbox.inventory.length > 0;
}

function renderWarehouseSeasonTabs(currentSeason, seasons, shownTab, showCustomTab) {
  if (!el.warehouseSeasonTabs) return;
  const sealedTabs = seasons.filter((s) => s.status === "sealed");
  if (!sealedTabs.length && !showCustomTab) {
    el.warehouseSeasonTabs.hidden = true;
    el.warehouseSeasonTabs.innerHTML = "";
    return;
  }
  const activeMeta = seasons.find((s) => s.id === currentSeason);
  const buttons = [
    `<button type="button" role="tab" aria-selected="${shownTab === currentSeason}" class="${shownTab === currentSeason ? "active" : ""}" data-wh-season="${currentSeason}">${escapeHtml(activeMeta?.code || `S${currentSeason}`)} 正式仓库</button>`
  ];
  if (showCustomTab) {
    buttons.push(`<button type="button" role="tab" aria-selected="${shownTab === "custom"}" class="${shownTab === "custom" ? "active" : ""}" data-wh-season="custom">自定义爆率仓库</button>`);
  }
  for (const s of [...sealedTabs].reverse()) {
    const active = shownTab === s.id;
    buttons.push(`<button type="button" role="tab" aria-selected="${active}" class="${active ? "active" : ""}" data-wh-season="${s.id}"><i data-icon="lock"></i>${escapeHtml(s.code)} 封存(只读)</button>`);
  }
  el.warehouseSeasonTabs.hidden = false;
  el.warehouseSeasonTabs.innerHTML = buttons.join("");
}

function renderWarehouseItems(rawRecords, emptyTitle, emptyDetail) {
  const inventory = new Map();
  (rawRecords || []).map(normalizeStoredRecord).forEach((record) => {
    const key = recordStackKey(record);
    if (!inventory.has(key)) inventory.set(key, { ...record, count: 0, stackKey: key, displayName: warehouseDisplayName(record) });
    const item = inventory.get(key);
    item.count += recordQuantity(record);
    item.displayName = warehouseDisplayName(record);
  });
  const allItems = [...inventory.values()];
  const query = warehouseSearchQuery.trim().toLowerCase();
  const items = allItems.filter((record) => {
    if (warehouseFilter !== "all" && record.category !== warehouseFilter) return false;
    if (warehouseDeliveryFilter !== "all") {
      if (!["vehicle", "collectible"].includes(record.category)) return false;
      if (storedDeliveryOutcome(record) !== warehouseDeliveryFilter) return false;
    }
    if (query) {
      const haystack = `${record.displayName || ""} ${record.name || ""}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  if (el.warehouseSummary) {
    if (!allItems.length) {
      el.warehouseSummary.textContent = "空仓库";
    } else if (items.length === allItems.length) {
      el.warehouseSummary.textContent = warehouseSectionSummary(allItems);
    } else {
      el.warehouseSummary.textContent = `筛选 ${warehouseSectionSummary(items)}`;
    }
  }

  if (!items.length) {
    el.history.innerHTML = allItems.length
      ? `<div class="empty-state warehouse-empty"><i data-icon="search"></i><strong>没有符合筛选条件的物品</strong><span>可尝试切换交付形态或清空搜索词。</span><button type="button" class="plain-button" id="clearWarehouseFiltersButton">清除筛选</button></div>`
      : `<div class="empty-state warehouse-empty"><i data-icon="archive"></i><strong>${escapeHtml(emptyTitle)}</strong><span>${escapeHtml(emptyDetail)}</span></div>`;
    refreshIcons();
    $("#clearWarehouseFiltersButton")?.addEventListener("click", resetWarehouseFilters);
    return;
  }

  const useGroupedSections = warehouseFilter !== "all" || warehouseSort === "default";
  if (useGroupedSections) {
    const targetGroups = warehouseFilter === "all"
      ? WAREHOUSE_GROUPS
      : WAREHOUSE_GROUPS.filter((group) => group.key === warehouseFilter);
    const sections = targetGroups.map((group) => {
      const groupItems = items
        .filter((item) => item.category === group.key)
        .sort((a, b) => warehouseCompare(a, b, warehouseSort));
      if (!groupItems.length) return "";
      return `<section class="warehouse-section" aria-label="${group.label}">
        <header class="warehouse-section-head"><h3>${group.label}</h3><span>${warehouseSectionSummary(groupItems)}</span></header>
        <div class="warehouse-grid">${groupItems.map(warehouseItemMarkup).join("")}</div>
      </section>`;
    }).filter(Boolean);
    el.history.innerHTML = sections.join("");
  } else {
    const sorted = [...items].sort((a, b) => warehouseCompare(a, b, warehouseSort));
    el.history.innerHTML = `<div class="warehouse-grid">${sorted.map(warehouseItemMarkup).join("")}</div>`;
  }
  refreshIcons();
}

function renderHistory(retryArchive = false) {
  const { currentSeason, seasons } = seasonInfo();
  const showCustomTab = hasCustomSandboxData();
  const defaultTab = isCustomSandboxMode() ? "custom" : currentSeason;
  const isKnownTab = warehouseSeason === "custom" ? showCustomTab : seasons.some((s) => s.id === warehouseSeason);
  const shownTab = isKnownTab ? warehouseSeason : defaultTab;
  renderWarehouseSeasonTabs(currentSeason, seasons, shownTab, showCustomTab);

  if (shownTab === "custom") {
    const sandbox = loadCustomSandbox();
    if (el.warehouseSeasonNotice && el.warehouseSeasonNoticeText) {
      el.warehouseSeasonNotice.hidden = false;
      el.warehouseSeasonNoticeText.textContent = `自定义爆率独立仓库 · 累计开启 ${nf.format(sandbox.totalOpened)} 次 · 史诗+ ${nf.format(sandbox.epicOrBetter)} 件 · 与正式存档箱子数及库存完全隔离，不计入排行榜。`;
    }
    renderWarehouseItems(sandbox.inventory, "自定义爆率仓库是空的", "启用自定义爆率后开启箱子，单独的统计与物品会记录在这里，不会影响正式仓库。");
    return;
  }

  const validSeason = shownTab;
  const seasonMeta = seasons.find((s) => s.id === validSeason);
  const isSealed = Boolean(seasonMeta && seasonMeta.status === "sealed");

  if (!isSealed) {
    if (el.warehouseSeasonNotice) el.warehouseSeasonNotice.hidden = true;
    renderWarehouseItems(state.inventory, "仓库是空的", "开启箱子后，获得的消耗品、收藏品和载具会按数量堆叠在这里。");
    return;
  }

  const sealedAtText = formatSeasonSealedAt(seasonMeta?.sealedAt);
  if (window.LotteryCloud?.isOnline() && window.LotteryCloud?.isLoggedIn?.()) {
    const cacheKey = `${validSeason}:${window.LotteryCloud.storageKeyForSeason("", validSeason)}`;
    let cached = sealedWarehouseCache.get(cacheKey);
    if (retryArchive && cached && !cached.pending && !cached.ok) cached = null;
    if (!cached) {
      const request = { pending: true };
      sealedWarehouseCache.set(cacheKey, request);
      window.LotteryCloud.loadArchiveWarehouse(validSeason)
        .then((archive) => { if (sealedWarehouseCache.get(cacheKey) === request) sealedWarehouseCache.set(cacheKey, { ok: true, archive }); })
        .catch((error) => { if (sealedWarehouseCache.get(cacheKey) === request) sealedWarehouseCache.set(cacheKey, { ok: false, error: error.message || "加载失败" }); })
        .finally(() => {
          if (warehouseSeason === validSeason && cacheKey === `${validSeason}:${window.LotteryCloud.storageKeyForSeason("", validSeason)}`) renderHistory();
        });
      cached = request;
    }
    if (cached.pending) {
      if (el.warehouseSeasonNotice && el.warehouseSeasonNoticeText) {
        el.warehouseSeasonNotice.hidden = false;
        el.warehouseSeasonNoticeText.textContent = `正在读取 S${validSeason} 封存仓库…`;
      }
      if (el.warehouseSummary) el.warehouseSummary.textContent = "读取中";
      el.history.innerHTML = `<div class="empty-state warehouse-empty"><i data-icon="lock"></i><strong>正在读取 S${validSeason} 封存仓库</strong><span>封存记录仅供浏览，无法修改。</span></div>`;
      refreshIcons();
      return;
    }
    if (!cached.ok) {
      if (el.warehouseSeasonNotice && el.warehouseSeasonNoticeText) {
        el.warehouseSeasonNotice.hidden = false;
        el.warehouseSeasonNoticeText.textContent = `S${validSeason} 封存仓库读取失败：${cached.error}`;
      }
      if (el.warehouseSummary) el.warehouseSummary.textContent = "读取失败";
      el.history.innerHTML = `<div class="empty-state warehouse-empty"><i data-icon="lock"></i><strong>读取失败</strong><span>${escapeHtml(cached.error)}</span><button class="text-button" type="button" data-retry-archive>重试</button></div>`;
      el.history.querySelector("[data-retry-archive]").addEventListener("click", () => renderHistory(true));
      refreshIcons();
      return;
    }
    const { archive } = cached;
    const summary = archive.summary || {};
    if (el.warehouseSeasonNotice && el.warehouseSeasonNoticeText) {
      el.warehouseSeasonNotice.hidden = false;
      const sealDisplay = formatSeasonSealedAt(archive.sealedAt) || sealedAtText;
      el.warehouseSeasonNoticeText.textContent = `S${validSeason} 仓库已封存（只读）· 仅支持筛选与查看，无法开箱、导入或修改 · S${validSeason} 累计开启 ${nf.format(summary.opened || 0)} 次 · 史诗+ ${nf.format(summary.epic || 0)} 件${sealDisplay ? ` · 封存时间 ${sealDisplay}` : ""}`;
    }
    renderWarehouseItems(
      archive.inventory || [],
      archive.exists ? `S${validSeason} 封存仓库为空` : `暂无 S${validSeason} 封存记录`,
      archive.exists ? `您在 S${validSeason} 赛季未保留物品记录。` : `该账号在 S${validSeason} 封存后注册，或 S${validSeason} 赛季暂无记录。`
    );
    return;
  }

  const localFrozen = readFrozenLocalSeason(validSeason);
  if (el.warehouseSeasonNotice && el.warehouseSeasonNoticeText) {
    el.warehouseSeasonNotice.hidden = false;
    el.warehouseSeasonNoticeText.textContent = window.LotteryCloud?.isOnline()
      ? `S${validSeason} 仓库已封存（只读）· 当前未登录，仅展示本机浏览器 S${validSeason} 本地缓存；登录后可查看账号云端封存仓库。`
      : `S${validSeason} 本地仓库已封存（只读）· 共开启 ${nf.format(localFrozen.opened)} 次 · 史诗+ ${nf.format(localFrozen.epic)} 件${sealedAtText ? ` · 封存时间 ${sealedAtText}` : ""}`;
  }
  renderWarehouseItems(
    localFrozen.inventory,
    `本机暂无 S${validSeason} 封存记录`,
    window.LotteryCloud?.isOnline() ? "登录您的 S1 账号后即可查看云端封存仓库。" : `您在 S${validSeason} 赛季没有本地开箱物品记录。`
  );
}

function warehouseItemMarkup(record) {
  const delivery = warehouseDeliveryMarkup(record);
  const boosterSubtag = record.boosterType
    ? `<span class="warehouse-subtag is-${record.boosterType === "sl" ? "sl" : "rp"}">${record.boosterType === "sl" ? "银狮增益" : "研发增益"}</span>`
    : "";
  const meta = delivery || boosterSubtag;
  const label = deliveryLabel(record);
  const displayName = record.displayName || warehouseDisplayName(record);
  const title = label ? `${displayName}（${label}）` : displayName;
  return `<article class="warehouse-item rarity-${record.rarity} ${rewardToneClass(record)}" title="${escapeHtml(title)}">
    <span class="warehouse-count">${nf.format(record.count)}</span>
    <div class="warehouse-image">${itemVisualMarkup(record)}</div>
    <strong class="warehouse-name">${escapeHtml(displayName)}</strong>
    ${meta ? `<div class="warehouse-meta">${meta}</div>` : ""}
  </article>`;
}

const recordDate = new Intl.DateTimeFormat("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });

function recordMarkup(record) {
  record = normalizeStoredRecord(record);
  const time = recordDate.format(record.time);
  const rewardType = record.category === "vehicle" ? "vehicle" : record.rewardType || "other";
  const localized = localizedRewardName(record.name, rewardType, record.boxId || "");
  const displayName = localized !== record.name ? localized : record.displayName || localized;
  return `<div class="recent-item rarity-${record.rarity} ${rewardToneClass(record)}"><div class="recent-icon">${itemVisualMarkup(record)}</div><div class="recent-info"><strong>${escapeHtml(displayNameWithDelivery(displayName, record))}</strong><div class="record-meta"><time>${time}</time><span class="rarity-label">${RARITIES[record.rarity].label}</span></div></div></div>`;
}

function renderOdds() {
  const box = currentBox();
  const rewards = rewardTemplates(box);
  const usingCustomOdds = customOddsIsEnabled(box.id);
  if (el.oddsCustomBadge) el.oddsCustomBadge.hidden = !usingCustomOdds;
  el.oddsBoxName.textContent = box.name;
  const totals = { common: 0, rare: 0, epic: 0, legendary: 0 };
  rewards.forEach((reward) => { totals[reward.rarity] += reward.weight; });
  $("#oddsSummary").innerHTML = Object.entries(RARITIES).map(([key, value]) => `<div class="odds-tier rarity-${key}"><span>${value.label}</span><strong>${formatProbability(totals[key])}%</strong></div>`).join("");
  renderPrizeRows($("#oddsTableBody"), box, rewards, { rarityUnderName: true });
}

function renderPrizeRows(body, box, rewards, { rarityUnderName = false } = {}) {
  const pools = rewards.map(reward =>
    reward.poolKey && reward.poolKey !== "jackpot" ? poolItems(box, reward.poolKey) : []
  );
  body.innerHTML = rewards.map((reward, index) => {
    const count = pools[index].length || reward.variants?.length || 0;
    const panelId = `${body.id}-pool-${index}`;
    const name = POOL_LABELS[reward.poolKey] || reward.name;
    const quantity = reward.quantity > 1 ? ` ×${reward.quantity}` : "";
    const button = count ? `<button type="button" class="pool-toggle" data-pool="${index}" aria-controls="${panelId}" aria-expanded="false" aria-label="${escapeHtml(name)}，${count} 项">${count} 项<i data-icon="chevron-down"></i></button>` : "";
    const rarity = `<span class="rarity-label">${RARITIES[reward.rarity].label}</span>`;
    const panel = count ? `<tr class="pool-expanded" id="${panelId}" hidden><td colspan="${rarityUnderName ? 3 : 4}"><div class="probability-item-list"></div></td></tr>` : "";
    return `<tr class="prize-row rarity-${reward.rarity}">
      <td><span class="table-reward"><span class="table-reward-art">${itemVisualMarkup(reward)}</span><span class="table-reward-copy"><strong>${escapeHtml(name)}${quantity}</strong>${rarityUnderName ? rarity : ""}</span></span></td>
      ${rarityUnderName ? "" : `<td>${rarity}</td>`}
      <td class="prize-chance"><strong>${formatProbability(reward.weight)}%</strong></td>
      <td class="prize-action">${button}</td>
    </tr>${panel}`;
  }).join("");

  body.onclick = event => {
    const button = event.target.closest(".pool-toggle");
    if (!button || !body.contains(button)) return;
    const index = Number(button.dataset.pool);
    const reward = rewards[index];
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const expanding = panel.hidden;
    const grid = panel.querySelector(".probability-item-list");
    if (expanding && !grid.childElementCount) {
      const items = pools[index];
      const total = reward.variants?.reduce((sum, variant) => sum + Math.max(0, Number(variant.weight) || 0), 0) || 0;
      const children = items.length ? items.map(value => ({
        ...poolItemPresentation(box, reward.poolKey, value),
        probability: reward.weight / items.length
      })) : reward.variants.map(variant => ({
        ...variant, fit: "contain", image: variant.image || variant.orderIcon || variant.wagerIcon,
        probability: total ? reward.weight * Math.max(0, Number(variant.weight) || 0) / total : 0
      }));
      grid.innerHTML = children.map(item => oddsItemMarkup(item, reward.rarity)).join("");
      refreshIcons();
    }
    panel.hidden = !expanding;
    button.setAttribute("aria-expanded", String(expanding));
  };
}

function renderContains() {
  const box = currentBox();
  $("#containsTitle").textContent = `${box.name} · 包含物品`;
  renderPrizeRows($("#containsTableBody"), box, rewardTemplates(box));
  refreshIcons();
}

function formatProbability(value) {
  const probability = Number(value);
  if (!Number.isFinite(probability) || probability <= 0) return "0";
  if (probability < 0.01) return "<0.01";
  const decimals = probability >= 0.1 ? 2 : 3;
  return probability.toFixed(decimals).replace(/0+$/, "").replace(/\.$/, "");
}

function formatProbabilityInput(value) {
  const probability = Number(value);
  if (!Number.isFinite(probability) || probability <= 0) return "0";
  return probability.toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
}

const CROSS_VALIDATION_MODEL_GROUPS = Object.freeze({
  currency: (reward) => reward.category === "currency",
  common: (reward) => ["rp-booster", "sl-booster", "orders", "wagers", "backup-1", "backup-2", "backup-3"].includes(reward.id),
  decal: (reward) => reward.poolKey === "decal",
  camouflage: (reward) => reward.poolKey === "camouflage",
  other: (reward) => reward.poolKey === "other",
  vehicle: (reward) => reward.category === "vehicle"
});

function defaultModelCrossValidationRate(box, modelKey) {
  const matcher = CROSS_VALIDATION_MODEL_GROUPS[modelKey];
  if (!matcher) return null;
  return rewardTemplates(box, { useCustom: false })
    .filter(matcher)
    .reduce((total, reward) => total + Math.max(0, Number(reward.weight) || 0), 0);
}

function crossValidationObservedRate(row, boxes) {
  const observed = Number(row.observed);
  if (Number.isFinite(observed) && observed >= 0) return observed;
  const count = Number(row.count);
  return Number.isFinite(count) && count >= 0 && boxes > 0 ? count * 100 / boxes : null;
}

function sampleSourceList(sample, pluralKey, singularKey) {
  const sources = [];
  if (Array.isArray(sample?.[pluralKey])) sources.push(...sample[pluralKey]);
  if (sample?.[singularKey]) sources.push(sample[singularKey]);
  return sources.filter(Boolean);
}

function sampleSourceLabel(source, fallback = "公开结果样本") {
  const label = String(source?.sourceLabel || fallback).replace(/\s*[（(][^()（）]*[\d,]+\s*(?:箱|袋)[^()（）]*[）)]\s*$/u, "").trim();
  return label || fallback;
}

function nonNegativeNumber(value) {
  if (value === null || value === undefined || (typeof value === "string" && !value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function observedCountText(value) {
  const count = nonNegativeNumber(value);
  return count === null ? "未统计" : nf.format(count);
}

function observedRateText(count, boxes) {
  const normalizedCount = nonNegativeNumber(count);
  const normalizedBoxes = nonNegativeNumber(boxes);
  return normalizedCount !== null && normalizedBoxes > 0
    ? `${formatProbability(normalizedCount * 100 / normalizedBoxes)}%`
    : "未统计";
}

function deliveryPercentText(value) {
  const percent = Number(value) * 100;
  return Number.isFinite(percent) ? `${formatProbability(percent)}%` : "未统计";
}

function deliveryIntervalText(interval) {
  if (!interval || !Number.isFinite(Number(interval.low)) || !Number.isFinite(Number(interval.high))) return "未统计";
  return `${deliveryPercentText(interval.low)}–${deliveryPercentText(interval.high)}`;
}

function deliveryStatusLabel(record) {
  const labels = {
    explicit: "完整拆分",
    "reported-explicit": "玩家明确自报",
    "screen-confirmed": "画面核验",
    "transcript-confirmed": "字幕逐项核验",
    reported: "玩家记录",
    partial: "部分结果",
    unresolved: "未拆分",
    inferred: "推定"
  };
  return labels[String(record?.status || "").toLowerCase()] || "待核验";
}

function deliveryStatisticalRoleLabel(record) {
  return {
    strict: "严格纳入主模型",
    supplementary: "补充证据，不进主模型",
    excluded: "排除，避免重复或范围偏差"
  }[String(record?.statisticalRole || "").toLowerCase()] || "统计角色待定";
}

function deliveryScopeLabel(scope) {
  return {
    "mixed-eligible": "可兑换券载具",
    "direct-only": "仅直接入库",
    "all-vehicle-results": "全载具结果",
    "source-record": "来源未分类型",
    "selected-profile": "所选模型来源",
    unknown: "范围未说明"
  }[scope] || "范围未说明";
}

function deliveryOutcomeScopeLabel(scope) {
  return deliveryScopeLabel(String(scope || "unknown").toLowerCase());
}

function deliveryEvidenceLevelLabel(record) {
  return {
    "complete-table": "完整结果表",
    "long-run-report": "长期记录",
    "player-report": "玩家明确说明",
    "forum-report": "论坛记录",
    "forum-image": "论坛截图",
    screen: "画面核验",
    "video-frame": "视频画面核验",
    "video-transcript": "视频字幕核验",
    "legacy-source": "旧来源",
    unclassified: "未分级"
  }[String(record?.evidenceLevel || "").toLowerCase()] || "未分级";
}

function videoAuditStatusLabel(audit) {
  return {
    "screen-confirmed": "交付形态已核验",
    "vehicle-found-uncertain": "发现载具，但交付形态不明",
    "transcript-confirmed": "字幕逐项核验交付形态",
    "duplicate-converted-only": "仅重复折算记录，无券/库分流信息",
    "collectibles-only": "仅装饰 / 贴花券，无载具交付",
    "no-narration": "无解说或无字幕，无法核验",
    insufficient: "证据不足，无法核验",
    "out-of-pool": "载具不属本箱奖池，事件已剔除",
    unresolved: "交付形态未核验"
  }[String(audit?.status || "").toLowerCase()] || "待核验";
}

function videoBoxCountTypeLabel(video) {
  return {
    "title-exact": "标题明确箱数",
    "title-lower-bound": "标题下限",
    "silver-spend-derived": "按银狮花费折算下限",
    approximate: "玩家估计",
    unknown: "箱数未知",
    unclassified: "箱数来源未分级"
  }[String(video?.boxCountType || "unclassified").toLowerCase()] || "箱数来源未分级";
}

function videoAuditMetadataLabel(video) {
  return {
    "screen-confirmed": "已确认交付画面",
    "transcript-confirmed": "字幕逐项核验",
    "metadata-only": "仅核对公开元数据",
    unresolved: "交付形态未核验"
  }[String(video?.auditStatus || "metadata-only").toLowerCase()] || "仅核对公开元数据";
}

function crossValidationMarkup(box, validation) {
  if (!validation || !Array.isArray(validation.rows) || !validation.rows.length) return "";
  const boxes = Math.max(0, Number(validation.boxes) || 0);
  const rows = validation.rows.map((row) => {
    const observed = crossValidationObservedRate(row, boxes);
    const expected = row.modelKey ? defaultModelCrossValidationRate(box, row.modelKey) : null;
    const delta = Number.isFinite(observed) && Number.isFinite(expected) ? observed - expected : null;
    const observedText = Number.isFinite(observed) ? `${formatProbability(observed)}%` : "未统计";
    const expectedText = Number.isFinite(expected) ? `${formatProbability(expected)}%` : "仅观察";
    const deltaText = Number.isFinite(delta)
      ? `${delta >= 0 ? "+" : "−"}${formatProbability(Math.abs(delta))} 个百分点`
      : "不比较";
    const sampleText = Number.isFinite(Number(row.count)) && boxes > 0
      ? `${nf.format(Math.max(0, Number(row.count)))} / ${nf.format(boxes)}`
      : "公开百分比";
    return `<tr><th scope="row">${escapeHtml(row.label || "未命名项目")}<small>${escapeHtml(row.note || sampleText)}</small></th><td>${observedText}</td><td>${expectedText}</td><td class="${Number.isFinite(delta) && Math.abs(delta) <= 1 ? "is-close" : ""}">${deltaText}</td></tr>`;
  }).join("");
  return `<section class="cross-validation-section"><div class="cross-validation-head"><div><span>交叉验证</span><strong>${escapeHtml(sampleSourceLabel(validation))} · ${nf.format(boxes)} 箱</strong></div><a href="${escapeHtml(validation.source || "#")}" target="_blank" rel="noreferrer">查看来源</a></div><p>${escapeHtml(validation.note || "观测值来自公开玩家记录；模型列为本程序默认模型。")}</p><div class="cross-validation-table-wrap"><table class="cross-validation-table"><thead><tr><th>分类</th><th>观测</th><th>默认模型</th><th>偏差</th></tr></thead><tbody>${rows}</tbody></table></div><small class="cross-validation-footnote">“仅观察”表示公开数据的统计口径与本程序分类不同，或官方没有公布兑换券与直接入库的拆分概率。</small></section>`;
}

function resultSheetMarkup(resultSheet, categoryLabels) {
  if (!resultSheet) return "";
  const boxes = Math.max(0, Number(resultSheet.boxes) || 0);
  const counts = resultSheet.counts && typeof resultSheet.counts === "object" ? resultSheet.counts : {};
  const sampleKind = String(resultSheet.sampleKind || "完整分类频率");
  const resultRows = Object.entries(counts).map(([key, count]) => {
    const normalizedCount = nonNegativeNumber(count);
    return `<span><b>${escapeHtml(categoryLabels[key] || key)}</b><small>${observedCountText(normalizedCount)} / ${nf.format(boxes)} 箱</small><strong>${observedRateText(normalizedCount, boxes)}</strong></span>`;
  }).join("");
  return `<div class="result-sheet-summary"><div><span>${escapeHtml(sampleSourceLabel(resultSheet))}</span><strong>${escapeHtml(sampleKind)} · ${nf.format(boxes)} 箱</strong></div><div class="result-sheet-grid">${resultRows}</div>${resultSheet.note ? `<p>${escapeHtml(resultSheet.note)}</p>` : ""}<a href="${escapeHtml(resultSheet.source || "#")}" target="_blank" rel="noreferrer">查看结果表来源</a></div>`;
}

function deliveryStatsMarkup(box) {
  const profileApi = window.BOX_PROBABILITY_PROFILES;
  const model = profileApi?.deliverySummaryFor?.(box.id) || null;
  const records = profileApi?.deliveryEvidenceFor?.(box.id) || [];
  if (!model && !records.length) return "";

  const currentMixed = model?.currentMixed || {};
  const currentAll = model?.currentAll || {};
  const currentSupplementary = model?.currentSupplementary || {};
  const currentSupplementaryAll = model?.currentSupplementaryAll || currentSupplementary;
  const currentExcluded = model?.currentExcluded || {};
  const selectedKnown = Number(model?.knownCount) || 0;
  const selectedDirect = Number(model?.direct) || 0;
  const selectedCoupon = Number(model?.coupon) || 0;
  const hasObservedModel = selectedKnown > 0 && model?.mode !== "estimated";
  const selectedLabel = model?.mode === "cross-box-reference" ? "历史箱严格参考" : "当前箱严格样本";
  const modelNote = model?.mode === "cross-box-reference"
    ? "当前箱子没有足够的明确交付结果，模拟分流采用历史箱子的去重记录，仅作参考。"
    : hasObservedModel
      ? "严格主模型只使用独立来源组中、明确属于可兑换券载具的结果；单帧画面、未知范围和累计记录放在补充或排除层。仅直接入库载具不会被错误分流成兑换券。"
      : "现有来源没有足够的明确交付结果，程序不会伪造券率；混合载具只在模拟时使用 50% / 50% 保守回退。";
  const roleCounts = (entry) => {
    const direct = Number(entry?.direct) || 0;
    const coupon = Number(entry?.coupon) || 0;
    const known = Number(entry?.knownCount) || direct + coupon;
    return `${nf.format(direct)} 入库 / ${nf.format(coupon)} 券 · ${nf.format(known)} 个明确结果`;
  };
  const strictEntry = model?.roleBreakdown?.strict || currentMixed;
  const roleTiers = `<div class="delivery-evidence-tiers">
      <span class="delivery-tier-strict"><b>严格主样本</b><strong>${escapeHtml(roleCounts(strictEntry))}</strong><small>${nf.format(Number(strictEntry.sourceCount) || 0)} 个独立来源组，进入默认模型</small></span>
      <span class="delivery-tier-supplementary"><b>补充证据</b><strong>${escapeHtml(roleCounts(currentSupplementaryAll))}</strong><small>可核对但不改变主模型</small></span>
      <span class="delivery-tier-excluded"><b>排除记录</b><strong>${escapeHtml(roleCounts(currentExcluded))}</strong><small>重复、累计或范围不完整</small></span>
    </div>`;
  const summary = hasObservedModel
    ? `<div class="delivery-summary-grid">
        <span class="delivery-summary-direct"><b>直接入库</b><strong>${deliveryPercentText(model.directShare)}</strong><small>${selectedDirect} / ${selectedKnown} 个明确结果</small></span>
        <span class="delivery-summary-coupon"><b>兑换券</b><strong>${deliveryPercentText(model.couponShare)}</strong><small>${selectedCoupon} / ${selectedKnown} 个明确结果</small></span>
      </div>
      <div class="delivery-confidence-row"><span>兑换券占比 95% 区间</span><strong>${deliveryIntervalText(model.couponInterval)}</strong><small>${escapeHtml(selectedLabel)} · ${nf.format(Number(model.sourceCount) || 0)} 个去重来源 · ${nf.format(selectedKnown)} 个交付结果</small></div>
      ${roleTiers}
      <div class="delivery-observation-strip"><span>严格可兑换券载具：${nf.format(Number(currentMixed.knownCount) || 0)} 个明确结果</span><span>严格全载具：${nf.format(Number(currentAll.knownCount) || 0)} 个明确结果</span><span>未明确交付形态不进入分母</span></div>`
    : `<div class="delivery-no-sample"><strong>暂无严格券率</strong><span>当前来源只证明了载具总数或没有完整交付拆分，不能推出兑换券 / 入库比例。</span></div>`;

  const historical = model?.historicalReference;
  const historicalMarkup = historical?.knownCount > 0
    ? `<div class="delivery-cross-check"><div><span>历史箱交叉验证</span><strong>${deliveryPercentText(historical.directShare)} 直接入库 / ${deliveryPercentText(historical.couponShare)} 兑换券</strong></div><small>${nf.format(historical.direct)} + ${nf.format(historical.coupon)} = ${nf.format(historical.knownCount)} 个明确交付结果 · ${nf.format(historical.sourceCount)} 个去重来源 · 兑换券率 95% 区间 ${deliveryIntervalText(historical.couponInterval)}</small><p>历史箱只用于敏感性对照，和当前箱奖池、来源重叠关系不同，不会直接替代当前箱样本。</p></div>`
    : "";

  const sections = records.map((entry) => {
    const boxes = Number(entry.sampleBoxes) || 0;
    const known = Number(entry.knownCount) || 0;
    const direct = Number(entry.direct) || 0;
    const coupon = Number(entry.coupon) || 0;
    const total = nonNegativeNumber(entry.total);
    const unknown = nonNegativeNumber(entry.unknown);
    const countText = boxes > 0
      ? `${entry.boxCountType === "approximate" ? "约 " : ["title-lower-bound", "silver-spend-derived"].includes(entry.boxCountType) ? "至少 " : ""}${nf.format(boxes)} 箱`
      : "箱数未提供";
    const rows = [];
    if (direct > 0) rows.push(`<tr><th scope="row">直接入库</th><td>${observedCountText(direct)}</td><td>${boxes > 0 ? observedRateText(direct, boxes) : "未统计"}</td><td>${known > 0 ? deliveryPercentText(direct / known) : "未统计"}</td></tr>`);
    if (coupon > 0) rows.push(`<tr><th scope="row">兑换券</th><td>${observedCountText(coupon)}</td><td>${boxes > 0 ? observedRateText(coupon, boxes) : "未统计"}</td><td>${known > 0 ? deliveryPercentText(coupon / known) : "未统计"}</td></tr>`);
    if (total !== null && unknown > 0) rows.push(`<tr><th scope="row">未拆分</th><td>${observedCountText(unknown)}</td><td>${boxes > 0 ? observedRateText(unknown, boxes) : "未统计"}</td><td>不纳入</td></tr>`);
    if (!rows.length) rows.push(`<tr><th scope="row">未提供交付拆分</th><td>—</td><td>—</td><td>不纳入</td></tr>`);
    const outcomeNames = Array.isArray(entry.outcomes)
      ? entry.outcomes.filter((outcome) => outcome.form !== "unknown").map((outcome) => `${outcome.vehicle || "未命名载具"} · ${outcome.form === "coupon" ? "兑换券" : "直接入库"} · ${deliveryOutcomeScopeLabel(outcome.scope)}`).join("、")
      : "";
    const detail = [deliveryStatisticalRoleLabel(entry), deliveryStatusLabel(entry), deliveryEvidenceLevelLabel(entry), deliveryScopeLabel(entry.scope), outcomeNames].filter(Boolean).join(" · ");
    return `<div class="delivery-source"><div><span>${escapeHtml(entry.sourceLabel)} · ${escapeHtml(countText)}</span><strong>${escapeHtml(detail)}</strong></div><a href="${escapeHtml(entry.source || "#")}" target="_blank" rel="noreferrer">查看来源</a><div class="cross-validation-table-wrap"><table class="cross-validation-table delivery-stat-table"><thead><tr><th>交付形态</th><th>次数</th><th>箱内样本率</th><th>已明确载具内占比</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>${entry.note ? `<p class="delivery-source-note">${escapeHtml(entry.note)}</p>` : ""}</div>`;
  }).join("");
  return `<section class="delivery-statistics-section"><div class="cross-validation-head"><div><span>兑换券 / 入库</span><strong>交付形态独立统计</strong></div></div>${summary}${!hasObservedModel ? roleTiers : ""}${historicalMarkup}<p>${escapeHtml(modelNote)} 分母是交付形态明确的载具结果，不是视频标题箱数；区间使用 Wilson 95% 置信区间，样本少时会明显变宽。</p>${sections}</section>`;
}

const RESULT_CATEGORY_LABELS = Object.freeze({
  currency: "银狮",
  rpBooster: "RP 增益",
  slBooster: "银狮增益",
  orders: "作战指令",
  wagers: "合同",
  backup: "备用载具",
  outstanding: "稀有奖励合计",
  vehicle: "载具",
  decal: "贴花",
  camouflage: "迷彩",
  decoration: "装饰",
  profile: "头像",
  profileBackground: "头像背景",
  profileFrame: "头像框",
  loading: "载入画面",
  award: "奖章 / 特殊奖励",
  booster: "增益（来源未细分）",
  unclassifiedOther: "其他收藏 / 未列项目",
  vehicleSmoke: "烟雾",
  flag: "旗帜",
  other: "其他奖励"
});

function researchEvidenceFor(box) {
  const sample = window.BOX_SAMPLE_STATS?.[box.id] || null;
  const videos = Array.isArray(sample?.videos) ? sample.videos : [];
  const resultSheets = sampleSourceList(sample, "resultSheets", "resultSheet");
  const crossValidations = sampleSourceList(sample, "crossValidations", "crossValidation");
  const deliveryEvidence = window.BOX_PROBABILITY_PROFILES?.deliveryEvidenceFor?.(box.id) || [];
  const videoAudits = (window.BOX_VIDEO_AUDITS?.[box.id] || []).filter(Boolean);
  const videoBoxes = videos.reduce((total, video) => total + Math.max(0, Number(video.boxes) || 0), 0);
  const largestStructured = Math.max(0, ...resultSheets.map((source) => Number(source.boxes) || 0), ...crossValidations.map((source) => Number(source.boxes) || 0));
  return { sample, videos, resultSheets, crossValidations, deliveryEvidence, videoAudits, videoBoxes, largestStructured };
}

function modelEvidenceMarkup(box, profile, vehicleDelivery = null) {
  const sourceLink = profile.source
    ? `<a class="model-source-link" href="${escapeHtml(profile.source)}" target="_blank" rel="noreferrer">查看模型样本</a>`
    : "";
  const sourceText = profile.sampleSize > 0
    ? `${nf.format(profile.sampleSize)} 箱 · ${profile.sourceLabel}`
    : profile.sourceLabel;
  const coverageText = Number(profile.coverageBoxes) > 0
    ? `；${nf.format(profile.coverageBoxes)} 箱视频标题覆盖`
    : "";
  const deliveryModel = vehicleDelivery?.model || window.BOX_PROBABILITY_PROFILES?.deliveryModelFor?.(box.id, profile.id) || null;
  const deliveryKnown = Number(deliveryModel?.knownCount || deliveryModel?.total) || 0;
  const deliveryObserved = deliveryKnown > 0 && deliveryModel?.mode !== "estimated";
  const deliveryBasis = deliveryModel?.mode === "cross-box-reference" ? "历史箱交叉参考" : "当前箱已核验结果";
  const deliveryText = vehicleDelivery && deliveryObserved
    ? `${formatProbability(vehicleDelivery.directProbability)}% 直接入库 / ${formatProbability(vehicleDelivery.couponProbability)}% 兑换券 · ${deliveryBasis} · ${nf.format(deliveryKnown)} 个明确交付结果 · 兑换券率 95% 区间 ${deliveryIntervalText(deliveryModel.couponInterval)}`
    : deliveryObserved
      ? `${deliveryBasis}：${nf.format(deliveryModel.direct)} 入库 / ${nf.format(deliveryModel.coupon)} 券 · ${nf.format(deliveryKnown)} 个明确交付结果 · 兑换券率 95% 区间 ${deliveryIntervalText(deliveryModel.couponInterval)}`
      : "没有足够的明确券 / 入库拆分样本；混合载具仅在模拟时使用 50% / 50% 保守回退";
  return `<section class="odds-evidence-card odds-model-card"><div class="odds-evidence-head"><div><span>模拟基线</span><strong>${escapeHtml(profile.title)}</strong></div><small class="odds-source-tag">${escapeHtml(profile.confidence)}</small></div><div class="model-facts"><span><b>官方奖池</b><small>按当前公告可用条目抽取</small></span><span><b>样本口径</b><small>${escapeHtml(sourceText + coverageText)}</small></span><span><b>交付分流</b><small>${escapeHtml(deliveryText)}</small></span></div><p>${escapeHtml(profile.note || "本地概率模型不等同于官方概率。")}</p>${sourceLink}</section>`;
}

function sampleEvidenceMarkup(box) {
  const evidence = researchEvidenceFor(box);
  if (!evidence.sample) return `<div class="odds-evidence-empty">暂无该箱子的结构化样本记录。</div>`;
  const baselineSheet = window.BOX_PROBABILITY_PROFILES?.baseline?.evidenceSheet || null;
  const baselineMarkup = baselineSheet
    ? resultSheetMarkup(baselineSheet, RESULT_CATEGORY_LABELS)
    : "";
  const summary = `<div class="evidence-stat-strip"><span><b>${nf.format(evidence.resultSheets.length)}</b><small>结果表</small></span><span><b>${nf.format(evidence.crossValidations.length)}</b><small>交叉核对</small></span><span><b>${evidence.largestStructured ? nf.format(evidence.largestStructured) : "—"}</b><small>最大单一结构化样本</small></span></div>`;
  const sheets = evidence.resultSheets.map((sheet) => resultSheetMarkup(sheet, RESULT_CATEGORY_LABELS)).join("");
  const validations = evidence.crossValidations.map((validation) => crossValidationMarkup(box, validation)).join("");
  return `<section class="odds-evidence-card"><div class="odds-evidence-head"><div><span>样本统计</span><strong>结构化结果与交叉核对</strong></div><small class="odds-source-tag">不合并去重</small></div>${summary}<p>跨箱基线和本箱表都单独展示。不同公开来源可能重叠，因此不会相加成一个概率分母。</p>${baselineMarkup}${sheets || ""}${validations || ""}</section>`;
}

function deliveryEvidenceMarkup(box) {
  const evidence = researchEvidenceFor(box);
  if (!evidence.sample) return `<div class="odds-evidence-empty">暂无该箱子的兑换券 / 入库交付记录。</div>`;
  const delivery = deliveryStatsMarkup(box);
  return delivery || `<div class="odds-evidence-empty">现有来源未明确拆分兑换券与直接入库，程序不会强行推导比例。</div>`;
}

function sourceEvidenceMarkup(box) {
  const evidence = researchEvidenceFor(box);
  if (!evidence.sample) return `<div class="odds-evidence-empty">暂无该箱子的公开视频或公开结果表记录。</div>`;
  const researchNote = evidence.sample.researchNote || "视频标题中的箱数只用于规模核对，不能当作逐箱分类统计。";
  const ledger = window.BOX_PROBABILITY_PROFILES?.researchLedger || window.BOX_RESEARCH_LEDGER || null;
  const ledgerCoverage = ledger?.videoCoverage;
  const deliveryModel = window.BOX_PROBABILITY_PROFILES?.deliverySummaryFor?.(box.id) || null;
  const strictDelivery = deliveryModel?.roleBreakdown?.strict || {};
  const supplementaryDelivery = deliveryModel?.currentSupplementaryAll || {};
  const excludedDelivery = deliveryModel?.currentExcluded || {};
  const deliveryRoleText = (entry) => {
    const direct = Number(entry?.direct) || 0;
    const coupon = Number(entry?.coupon) || 0;
    const known = Number(entry?.knownCount) || direct + coupon;
    return `${nf.format(direct)} 入库 / ${nf.format(coupon)} 券 · ${nf.format(known)} 个明确结果`;
  };
  const deliveryCount = Number(strictDelivery.knownCount) || 0;
  const deliveryTiers = `<div class="delivery-evidence-tiers source-delivery-tiers">
      <span class="delivery-tier-strict"><b>严格主样本</b><strong>${escapeHtml(deliveryRoleText(strictDelivery))}</strong><small>进入默认模型</small></span>
      <span class="delivery-tier-supplementary"><b>补充证据</b><strong>${escapeHtml(deliveryRoleText(supplementaryDelivery))}</strong><small>可核对，不改主模型</small></span>
      <span class="delivery-tier-excluded"><b>排除记录</b><strong>${escapeHtml(deliveryRoleText(excludedDelivery))}</strong><small>重复、累计或范围不完整</small></span>
    </div>`;
  const ledgerMarkup = ledgerCoverage?.boxes > 0
    ? `<div class="source-rule">全箱研究总账：${nf.format(ledgerCoverage.videos || 0)} 条公开视频标题，至少 ${nf.format(ledgerCoverage.boxes)} 箱；这里只作覆盖核对，不参与概率分母。</div>`
    : "";
  const videoRows = evidence.videos.map((video) => {
    const boxes = Number(video.boxes) || 0;
    const boxText = boxes > 0
      ? `${video.boxCountType === "approximate" ? "约 " : ["title-lower-bound", "silver-spend-derived"].includes(video.boxCountType) ? "至少 " : ""}${nf.format(boxes)} 箱`
      : "未提供可换算箱数";
    const sourceText = video.boxCountSource ? ` · ${video.boxCountSource}` : "";
    return `<li><a href="${escapeHtml(video.url)}" target="_blank" rel="noreferrer">${escapeHtml(video.title)}</a><small>${escapeHtml(video.channel)} · ${escapeHtml(boxText)} · ${escapeHtml(videoBoxCountTypeLabel(video))} · ${escapeHtml(videoAuditMetadataLabel(video))}${escapeHtml(sourceText)}</small>${video.note ? `<small>${escapeHtml(video.note)}</small>` : ""}</li>`;
  }).join("");
  const details = evidence.videos.length ? `<details class="sample-video-details"><summary>视频来源（${nf.format(evidence.videos.length)} 个）</summary><ul>${videoRows}</ul></details>` : "";
  const auditRows = evidence.videoAudits.map((audit) => {
    const video = evidence.videos.find((candidate) => candidate.id === audit.videoId);
    const url = video?.url || `https://www.youtube.com/watch?v=${encodeURIComponent(audit.videoId || "")}`;
    const title = video?.title || audit.videoId || "未命名视频";
    const outcome = audit.outcome ? ` · ${audit.outcome}` : "";
    return `<li><a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(title)}</a><strong class="video-audit-status">${escapeHtml(videoAuditStatusLabel(audit))}</strong><small>${escapeHtml(`${audit.note || ""}${outcome}`)}</small></li>`;
  }).join("");
  const auditDetails = evidence.videoAudits.length
    ? `<details class="video-audit-details" open><summary>视频交付核验（${nf.format(evidence.videoAudits.length)} 个）</summary><ul>${auditRows}</ul></details>`
    : `<div class="sample-target-note"><strong>视频交付尚未逐条核验</strong><span>当前箱已登记 ${nf.format(evidence.videos.length)} 条视频，但只有明确看到或写明“兑换券 / 直接入库”的结果才进入交付比例分母。</span></div>`;
  return `<section class="odds-evidence-card"><div class="odds-evidence-head"><div><span>来源边界</span><strong>视频规模与结构化结果分开保存</strong></div><small class="odds-source-tag">避免重复计数</small></div><div class="evidence-stat-strip source-evidence-stats"><span><b>${nf.format(evidence.videos.length)}</b><small>当前箱公开视频</small></span><span><b>${nf.format(evidence.videoBoxes)}</b><small>当前箱标题箱数下限</small></span><span><b>${nf.format(evidence.resultSheets.length + evidence.crossValidations.length)}</b><small>结构化来源</small></span><span><b>${nf.format(deliveryCount)}</b><small>严格交付结果</small></span></div><p>${escapeHtml(researchNote)}</p><div class="source-rule">视频标题数量不能和结果表、汇总表相加；只有完整分类表才会进入“本箱完整样本”模拟模型。交付比例只使用可复核的明确结果，并按严格、补充、排除分层。</div>${deliveryTiers}${ledgerMarkup}${auditDetails}${details}</section>`;
}

function oddsEvidenceMarkup(box, profile, tab, context = {}) {
  if (tab === "samples") return sampleEvidenceMarkup(box);
  if (tab === "delivery") return deliveryEvidenceMarkup(box) + vehicleDeliveryBreakdownMarkup(context.vehicleDelivery);
  if (tab === "sources") return sourceEvidenceMarkup(box) + modelEvidenceMarkup(box, profile, context.vehicleDelivery);
  return modelEvidenceMarkup(box, profile, context.vehicleDelivery || null);
}

function presetProfileLabel(profile) {
  return profile?.id === "empirical" ? "本箱预设概率" : "默认预设概率";
}

function renderCustomOddsEditor() {
  if (!el.customOddsGrid) return;
  const box = currentBox();
  const saved = customOddsState(box.id);
  const selectedProfileId = customOddsDraftProfileId || saved.profileId || simulationProfileFor(box).id;
  const profiles = simulationProfilesFor(box);
  const selectedProfile = simulationProfileFor(box, selectedProfileId);
  if (el.simulationProfileSelect) {
    el.simulationProfileSelect.innerHTML = profiles.map((profile) => `<option value="${escapeHtml(profile.id)}">${escapeHtml(presetProfileLabel(profile))}</option>`).join("");
    el.simulationProfileSelect.value = selectedProfile.id;
  }
  if (el.simulationProfileHint) {
    el.simulationProfileHint.textContent = "";
    el.simulationProfileHint.hidden = true;
  }
  const defaults = rewardTemplates(box, { useCustom: false, profileId: selectedProfile.id });
  const rows = defaults.map((reward) => {
    const savedValue = Number(saved.weights[reward.id]);
    const value = Number.isFinite(savedValue) && savedValue >= 0 ? savedValue : reward.weight;
    const label = reward.poolKey ? (POOL_LABELS[reward.poolKey] || reward.name) : reward.name;
    return `<div class="custom-odds-row rarity-${reward.rarity}">
      <div class="custom-odds-art">${itemVisualMarkup(reward)}</div>
      <div class="custom-odds-copy"><strong>${escapeHtml(label)}</strong><small>默认 ${formatProbability(reward.weight)}%</small></div>
      <label class="custom-odds-input"><input type="number" min="0" max="100" step="0.0001" inputmode="decimal" data-odds-id="${escapeHtml(reward.id)}" value="${formatProbabilityInput(value)}" aria-label="${escapeHtml(label)} 爆率"><span>%</span></label>
    </div>`;
  }).join("");
  el.customOddsGrid.innerHTML = rows;
  refreshIcons();
  if (el.customOddsEnabled) el.customOddsEnabled.checked = saved.enabled === true;
  updateCustomOddsTotal();
}

function updateCustomOddsTotal() {
  if (!el.customOddsGrid || !el.customOddsTotal) return;
  const total = [...el.customOddsGrid.querySelectorAll("input[data-odds-id]")]
    .reduce((sum, input) => sum + Math.max(0, Number(input.value) || 0), 0);
  const valid = total > 0;
  const exact = Math.abs(total - 100) < 0.0005;
  el.customOddsTotal.textContent = `${formatProbability(exact ? 100 : total)}%`;
  el.customOddsValidation.textContent = !valid ? "至少保留一项奖励" : exact ? "总和有效" : "保存时自动归一化为 100%";
  el.customOddsTotal.parentElement?.classList.toggle("is-valid", valid);
  el.customOddsTotal.parentElement?.classList.toggle("is-invalid", !valid);
  if (el.customOddsModeLabel) {
    const profile = simulationProfileFor(currentBox(), customOddsDraftProfileId || customOddsState(currentBox().id).profileId);
    el.customOddsModeLabel.textContent = el.customOddsEnabled?.checked ? `已启用自定义爆率（不计入排行榜）· 基础：${presetProfileLabel(profile)}` : `当前使用：${presetProfileLabel(profile)}`;
    el.customOddsModeLabel.classList.toggle("odds-mode-custom", Boolean(el.customOddsEnabled?.checked));
  }
  if (el.saveCustomOddsButton) el.saveCustomOddsButton.disabled = !valid;
}

function openCustomOdds() {
  customOddsDraftProfileId = customOddsState(currentBox().id).profileId || simulationProfileFor(currentBox()).id;
  renderCustomOddsEditor();
  openModal("oddsSettingsModal");
  window.setTimeout(() => el.customOddsEnabled?.focus(), 0);
}

function saveCustomOdds() {
  const box = currentBox();
  const inputs = [...(el.customOddsGrid?.querySelectorAll("input[data-odds-id]") || [])];
  const entries = inputs.map((input) => [input.dataset.oddsId, Math.max(0, Number(input.value) || 0)]);
  const total = entries.reduce((sum, [, value]) => sum + value, 0);
  if (!(total > 0)) {
    showToast("至少保留一项奖励的爆率", "error");
    return;
  }
  const enabled = Boolean(el.customOddsEnabled?.checked);
  const profileId = el.simulationProfileSelect?.value || customOddsDraftProfileId || simulationProfileFor(box).id;
  customOddsDraftProfileId = profileId;
  customOddsSettings[box.id] = {
    enabled,
    profileId,
    weights: Object.fromEntries(entries.map(([id, value]) => [id, value * 100 / total])),
    updatedAt: Date.now()
  };
  persistCustomOddsSettings();
  warehouseSeason = null;
  resetOpeningStage();
  restoreOpeningStage();
  renderDashboard();
  renderHistory();
  renderCustomOddsEditor();
  renderOdds();
  showToast(enabled ? "自定义爆率已启用（独立统计与库存，不计入排行榜）" : "爆率已保存，当前使用默认概率");
}

function resetCustomOdds() {
  const box = currentBox();
  delete customOddsSettings[box.id];
  customOddsDraftProfileId = simulationProfileFor(box).id;
  persistCustomOddsSettings();
  warehouseSeason = null;
  resetOpeningStage();
  restoreOpeningStage();
  renderDashboard();
  renderHistory();
  renderCustomOddsEditor();
  renderOdds();
  showToast("已恢复默认爆率");
}

function mobileViewport() { return window.matchMedia("(max-width: 1099px)").matches; }
function updateMobileOverlayState() {
  const caseOpen = document.body.classList.contains("case-panel-open");
  const moreOpen = document.body.classList.contains("mobile-more-open");
  el.caseToggle?.setAttribute("aria-expanded", String(caseOpen));
  $("#chooseBoxButton").setAttribute("aria-expanded", String(caseOpen));
  el.mobileMoreButton?.setAttribute("aria-expanded", String(moreOpen));
  el.mobileMorePanel?.setAttribute("aria-hidden", String(!moreOpen));
  if (mobileViewport() && (caseOpen || moreOpen)) document.body.style.overflow = "hidden";
  else if (!$(".modal:not([hidden])")) document.body.style.overflow = "";
}
function closeMobileOverlays() {
  const hadCasePicker = document.body.classList.contains("case-panel-open");
  document.body.classList.remove("case-panel-open", "mobile-more-open");
  const picker = $(".case-panel");
  picker.removeAttribute("role"); picker.removeAttribute("aria-modal");
  updateMobileOverlayState();
  if (hadCasePicker && mobileViewport()) $("#chooseBoxButton").focus();
}
function toggleCasePicker() {
  if (!mobileViewport()) return;
  const next = !document.body.classList.contains("case-panel-open");
  document.body.classList.toggle("case-panel-open", next);
  document.body.classList.remove("mobile-more-open");
  if (next) {
    $(".case-panel").setAttribute("role", "dialog");
    $(".case-panel").setAttribute("aria-modal", "true");
    requestAnimationFrame(() => { scrollActiveBoxIntoView(); $("#boxSearch").focus(); });
  } else {
    $(".case-panel").removeAttribute("role"); $(".case-panel").removeAttribute("aria-modal");
    $("#chooseBoxButton").focus();
  }
  updateMobileOverlayState();
}
function toggleMobileMore() {
  const next = !document.body.classList.contains("mobile-more-open");
  document.body.classList.toggle("mobile-more-open", next);
  document.body.classList.remove("case-panel-open");
  updateMobileOverlayState();
}
function openModal(id) { closeMobileOverlays(); window.LotteryUI.openDialog(id); }
function closeModal(id) { window.LotteryUI.closeDialog(id); updateMobileOverlayState(); }

function showToast(message, type = "success") {
  const icon = type === "error" ? "circle-alert" : type === "warning" ? "triangle-alert" : type === "info" ? "info" : "circle-check";
  const toast = document.createElement("div"); toast.className = `toast ${type}`; toast.innerHTML = `<i data-icon="${icon}"></i><span>${escapeHtml(message)}</span>`; el.toastRegion.appendChild(toast); refreshIcons(); setTimeout(() => toast.remove(), 3200);
}

function requirePlayer() {
  if (window.LotteryCloud.canPlay()) return true;
  window.LotteryCloud.promptLogin();
  return false;
}

function openBalanceEditor() {
  if (!requirePlayer()) return;
  el.balanceInput.value = String(displayState().balance);
  openModal("balanceModal");
  window.setTimeout(() => { el.balanceInput.focus(); el.balanceInput.select(); }, 0);
}

function saveBalance() {
  if (!requirePlayer()) return;
  const input = el.balanceInput.value.trim();
  const value = Number(input);
  if (!input || !Number.isFinite(value) || value < 0 || value > 999_999_999_999) {
    showToast("请输入 0 到 999,999,999,999 之间的银狮数量", "error");
    el.balanceInput.focus();
    return;
  }
  const nextBalance = Math.floor(value);
  if (isCustomSandboxMode()) {
    saveCustomSandbox({ ...loadCustomSandbox(), balance: nextBalance });
  } else {
    state.balance = nextBalance;
    saveState();
  }
  renderDashboard(); closeModal("balanceModal"); showToast(`银狮已设置为 ${nf.format(nextBalance)}`);
}

function updateSoundButton() { el.sound.innerHTML = `<i data-icon="${state.sound ? "volume-2" : "volume-x"}"></i>`; el.sound.title = state.sound ? "关闭音效" : "开启音效"; el.sound.setAttribute("aria-label", el.sound.title); refreshIcons(); }

function ensureAudio() { if (!state.sound) return null; audioContext ??= new (AudioContext || webkitAudioContext)(); if (audioContext.state === "suspended") audioContext.resume(); return audioContext; }
function playTone(kind) {
  const ctx = ensureAudio(); if (!ctx) return;
  const notes = kind === "legendary" ? [440,554,659,880] : kind === "error" ? [180,135] : kind === "open" ? [110,220,440] : [360,540,720];
  notes.forEach((frequency, i) => { const osc = ctx.createOscillator(); const gain = ctx.createGain(); osc.type = kind === "error" ? "sawtooth" : "triangle"; osc.frequency.value = frequency; const at = ctx.currentTime + i * .07; gain.gain.setValueAtTime(.0001, at); gain.gain.exponentialRampToValueAtTime(kind === "open" ? .045 : .075, at + .012); gain.gain.exponentialRampToValueAtTime(.0001, at + .22); osc.connect(gain).connect(ctx.destination); osc.start(at); osc.stop(at + .23); });
}

function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "'":"&#39;", '"':"&quot;" })[c]); }
function refreshIcons() { window.LotteryIcons?.refresh(); }

el.tabs.addEventListener("click", (event) => { const button = event.target.closest("[data-box]"); if (button) { selectBox(button.dataset.box); closeMobileOverlays(); } });
el.caseToggle.addEventListener("click", toggleCasePicker);
el.mobileCaseScrim.addEventListener("click", closeMobileOverlays);
el.mobileMoreButton.addEventListener("click", toggleMobileMore);
el.mobileMorePanel.addEventListener("click", (event) => {
  const button = event.target.closest("[data-mobile-action]");
  if (!button) return;
  const action = button.dataset.mobileAction;
  closeMobileOverlays();
  if (action === "warehouse") el.warehouseTopButton.click();
  if (action === "saves") el.savesButton.click();
  if (action === "leaderboard") el.leaderboardButton.click();
  if (action === "odds-settings") openCustomOdds();
  if (action === "sound") el.sound.click();
  if (action === "reset") $("#resetButton").click();
});
el.openTen.addEventListener("click", () => startOpening(selectedDrawCount()));
el.drawCount.addEventListener("input", () => { updateDrawCountUI(); setButtonsDisabled(isOpening); });
  el.stageSkipButton.addEventListener("click", () => skipOpening?.()); $("#oddsButton").addEventListener("click", () => { renderOdds(); openModal("oddsModal"); });
  el.stageOddsButton.addEventListener("click", () => { renderContains(); openModal("containsModal"); });
  el.customOddsButton?.addEventListener("click", openCustomOdds);
$("#historyButton").addEventListener("click", () => { renderHistory(); openModal("historyModal"); }); $("#resetButton").addEventListener("click", () => { if (requirePlayer()) openModal("resetModal"); });
el.warehouseTopButton.addEventListener("click", () => { renderHistory(); openModal("historyModal"); });
el.savesButton.addEventListener("click", () => { renderSaveSlots(); openModal("savesModal"); });
el.leaderboardButton.addEventListener("click", () => openLeaderboard());
$("#navLeaderboardButton")?.addEventListener("click", () => openLeaderboard());
el.leaderboardSeasonTabs?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-lb-season]");
  if (!button) return;
  const season = Number(button.dataset.lbSeason);
  if (!Number.isSafeInteger(season)) return;
  openLeaderboard(season);
});
el.warehouseSeasonTabs?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-wh-season]");
  if (!button) return;
  const raw = button.dataset.whSeason;
  const nextTab = raw === "custom" ? "custom" : Number(raw);
  if (nextTab !== "custom" && !Number.isSafeInteger(nextTab)) return;
  warehouseSeason = nextTab;
  renderHistory(true);
});
el.saveSlots.addEventListener("click", (event) => {
  const renameConfirm = event.target.closest("[data-save-rename-confirm]");
  if (renameConfirm) { confirmRenameSave(renameConfirm.dataset.saveRenameConfirm); return; }
  if (event.target.closest("[data-save-rename-cancel]")) { renamingSaveId = null; renderSaveSlots(); return; }
  const rename = event.target.closest("[data-save-rename]");
  if (rename) { renameSave(rename.dataset.saveRename); return; }
  const exporter = event.target.closest("[data-save-export]");
  if (exporter) { exportSave(exporter.dataset.saveExport); return; }
  const deleter = event.target.closest("[data-save-delete]");
  if (deleter) { deleteSave(deleter.dataset.saveDelete); return; }
  const slot = event.target.closest("[data-save-slot]");
  if (slot) switchSave(slot.dataset.saveSlot);
});
el.saveSlots.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.target.id === "saveRenameInput") {
    event.preventDefault();
    confirmRenameSave(renamingSaveId);
  }
});
el.createSaveButton.addEventListener("click", createSave);
$("#confirmImportCollectionButton").addEventListener("click", () => {
  if (!pendingImportCollection || isOpening) return;
  if (window.LotteryCloud.isOnline() && !window.LotteryCloud.canPlay()) return;
  window.LotteryCloud.replaceCollection(pendingImportCollection);
  pendingImportCollection = null; closeModal("importCollectionModal"); showToast("备份已恢复");
});
$("#importSaveButton")?.addEventListener("click", () => $("#importSaveFile")?.click());
$("#importSaveFile")?.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (file) importSave(file);
  event.target.value = "";
});
  el.balanceButton.addEventListener("click", openBalanceEditor);
  el.saveBalanceButton.addEventListener("click", saveBalance);
  el.customOddsEnabled?.addEventListener("input", updateCustomOddsTotal);
  el.customOddsEnabled?.addEventListener("change", updateCustomOddsTotal);
  el.customOddsGrid?.addEventListener("input", updateCustomOddsTotal);
  el.simulationProfileSelect?.addEventListener("change", () => {
    customOddsDraftProfileId = el.simulationProfileSelect.value;
    renderCustomOddsEditor();
  });
  el.saveCustomOddsButton?.addEventListener("click", saveCustomOdds);
  el.resetCustomOddsButton?.addEventListener("click", resetCustomOdds);
el.oddsTabList?.addEventListener("keydown", event => {
  const buttons = [...el.oddsTabList.querySelectorAll('[data-odds-tab]')];
  const index = buttons.indexOf(document.activeElement);
  if (index < 0 || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
  event.preventDefault();
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
  activeOddsTab = buttons[next].dataset.oddsTab; renderOdds(); buttons[next].focus();
});
el.oddsTabList?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-odds-tab]");
  if (!button) return;
  activeOddsTab = button.dataset.oddsTab || "model";
  renderOdds();
});
el.balanceInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.isComposing) {
    event.preventDefault();
    saveBalance();
  }
});
$("#balanceModal").addEventListener("click", (event) => {
  const preset = event.target.closest("[data-balance]");
  if (preset) { el.balanceInput.value = preset.dataset.balance; el.balanceInput.focus(); }
});
$("#warehouseFilters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  warehouseFilter = button.dataset.filter;
  $$("#warehouseFilters button").forEach((item) => item.classList.toggle("active", item === button));
  renderHistory();
});
el.warehouseDeliveryFilter?.addEventListener("change", (event) => {
  warehouseDeliveryFilter = event.target.value || "all";
  renderHistory();
});
el.warehouseSort?.addEventListener("change", (event) => {
  warehouseSort = event.target.value || "default";
  renderHistory();
});
el.warehouseSearch?.addEventListener("input", (event) => {
  warehouseSearchQuery = event.target.value || "";
  renderHistory();
});
el.sound.addEventListener("click", () => { state.sound = !state.sound; saveState(); updateSoundButton(); if (state.sound) playTone("success"); });
$("#confirmResetButton").addEventListener("click", () => { if (!requirePlayer()) return; const customMode = isCustomSandboxMode(); if (customMode) saveCustomSandbox(initialCustomSandbox()); else { state = initialState(); saveState(); } closeModal("resetModal"); resetOpeningStage(); restoreOpeningStage(); renderDashboard(); renderHistory(); showToast(customMode ? "自定义爆率统计与仓库已重置" : "进度已重置"); });
document.addEventListener("click", (event) => { const closer = event.target.closest("[data-close]"); if (closer) closeModal(closer.dataset.close); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !event.defaultPrevented) { const modal = $(".modal:not([hidden])"); if (modal) closeModal(modal.id); else if (document.body.classList.contains("case-panel-open") || document.body.classList.contains("mobile-more-open")) closeMobileOverlays(); else if (isOpening) skipOpening?.(); } });
window.addEventListener("resize", () => { if (!mobileViewport()) closeMobileOverlays(); });

document.addEventListener('lottery:view', (event) => {
  if (event.detail === 'warehouse') renderHistory(true);
  if (event.detail === 'saves') renderSaveSlots();
  if (event.detail === 'odds') renderOdds();
  if (event.detail === 'leaderboard') openLeaderboard();
});
// Legacy reward normalization uses the catalogue indices declared above.
state = loadState();
restoreOpeningStage(); renderDashboard(); renderSaveSlots(); refreshIcons(); updateMobileOverlayState();
window.LotteryUI.init();
window.LotteryCloud.init({
  storageAvailable: () => persistentStorage.available,
  createInitialCollection: () => newSaveCollection(initialState()),
  onSeasonMeta: () => { renderSeasonNavBadge(); },
  onSeasonChange: () => {
    saveCollectionCache = null;
    customSandboxCache = null;
    sealedWarehouseCache.clear();
    warehouseSeason = null;
    leaderboardSeason = null;
    state = loadState();
    warehouseFilter = "all";
    resetOpeningStage();
    restoreOpeningStage();
    renderSeasonNavBadge();
    renderDashboard();
    renderSaveSlots();
    renderHistory();
  },
  getCollection: () => structuredClone(loadSaveCollection()),
  getScopedCollection: () => parseStoredCollection(persistentStorage.getItem(saveStorageKey(CONFIG.savesStorageKey))),
  setCollection: (collection) => {
    saveCollectionCache = structuredClone(collection);
    customSandboxCache = null;
    persistentStorage.setItem(saveStorageKey(CONFIG.savesStorageKey), JSON.stringify(saveCollectionCache));
    persistentStorage.setItem(saveStorageKey(CONFIG.activeSaveStorageKey), saveCollectionCache.activeId);
    state = loadState(); warehouseFilter = 'all'; resetOpeningStage();
    restoreOpeningStage(); renderSeasonNavBadge(); renderDashboard(); renderSaveSlots(); renderHistory();
  },
  getProfile: (includeInventory = true, source = loadSaveCollection()) => {
    const slots = Object.values(source.slots);
    const stats = slots.reduce((sum, slot) => {
      const ranked = slotRankedStats(slot);
      return { opened: sum.opened + ranked.opened, spent: sum.spent + ranked.spent, epic: sum.epic + ranked.epic };
    }, { opened: 0, spent: 0, epic: 0 });
    const profile = { ...stats, customOddsEnabled: hasAnyCustomOddsEnabled() };
    if (includeInventory) profile.profile = { inventory: compactInventory(slots.flatMap(slot => slot.state.inventory || [])) };
    return profile;
  },
  updateAvailability: () => setButtonsDisabled(isOpening),
  renderAdminEntry,
  renderLeaderboard: (payload) => { renderLeaderboardSeasonControls(payload); renderLeaderboardList(el.shipmentLeaderboard, payload.shipped || [], 'shipment'); renderLeaderboardList(el.rateLeaderboard, payload.rate || [], 'rate'); },
  toast: showToast
});

// PWA：本地 service worker 提供离线缓存与可安装能力（file:// 或非安全上下文跳过）
if ("serviceWorker" in navigator && window.isSecureContext && /^https?:$/.test(location.protocol)) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((error) => {
      console.warn("Service worker 注册失败（不影响本地游玩）", error);
    });
  });
}

// 「满值」：抽取次数一键拉满（官方商店同款）
const drawCountMaxButton = $("#drawCountMax");
drawCountMaxButton?.addEventListener("click", () => {
  const slider = $("#drawCount");
  if (!slider) return;
  slider.value = slider.max;
  slider.dispatchEvent(new Event("input", { bubbles: true }));
});
