// Public research ledger. Video box counts are a cross-check sample only:
// titles and descriptions do not consistently expose every individual result.
// The result sheet is kept separate so it cannot be mistaken for a video count.
const youtubeSample = (id, title, channel, boxes, metadata = {}) => Object.freeze({
  id,
  title,
  channel,
  boxes,
  boxCountType: String(metadata.boxCountType || "unclassified"),
  boxCountSource: String(metadata.boxCountSource || "公开视频标题/简介未逐项核验"),
  auditStatus: String(metadata.auditStatus || "metadata-only"),
  note: String(metadata.note || ""),
  url: `https://www.youtube.com/watch?v=${id}`
});

const deliveryStat = (label, boxes, total, direct = null, coupon = null, note = "") => Object.freeze({
  label,
  boxes,
  total,
  direct,
  coupon,
  note
});

const resultSheet = (boxes, sourceLabel, source, counts, deliveryStats = [], note = "") => Object.freeze({
  boxes,
  sourceLabel,
  source,
  counts: Object.freeze({ ...counts }),
  deliveryStats: Object.freeze(deliveryStats),
  note
});

const crossCheck = (sourceLabel, source, boxes, rows, note, deliveryStats = []) => Object.freeze({
  sourceLabel,
  source,
  boxes,
  rows: Object.freeze(rows.map((row) => Object.freeze(row))),
  note,
  deliveryStats: Object.freeze(deliveryStats)
});

// Shared evidence is intentionally separate from each box's own result sheets.
  // The 8,260 rows are a cross-box category sample; the video-title total
// is an audit-coverage figure only and must never become a probability denominator.
window.BOX_RESEARCH_LEDGER = Object.freeze({
  updatedAt: "2026-09-01",
  classifiedSheet: Object.freeze({
    boxes: 8260,
    sourceLabel: "玩家批次截图 + 脚本统计（8,260 箱）",
    source: "https://forum.warthunder.com/t/the-real-drop-rates-for-vehicles-from-sl-crates/320624",
    sampleKind: "跨箱聚合频率",
    counts: Object.freeze({
      currency: 3069,
      booster: 1705,
      backup: 1126,
      orders: 969,
      wagers: 1190,
      decal: 77,
      decoration: 43,
      camouflage: 1,
      vehicle: 32,
      loading: 12,
      award: 12,
      profile: 11,
      profileBackground: 4,
      profileFrame: 2,
      unclassifiedOther: 7
    }),
    deliveryStats: Object.freeze([
      deliveryStat("载具", 8260, 32, null, null, "原始统计只列出 Vehicle 32 次，没有区分兑换券与直接入库。")
    ]),
    note: "发布者称按每 10 箱截图、脚本识别并人工核对。这是玩家统计，不是官方公布概率。截图中可见分类合计为 8,253，而右侧总计为 8,260；差额 7 次在模拟里保守归入“其他收藏 / 未列项目”，不影响载具 32 次的统计。"
  }),
  boosterSplit: Object.freeze({
    boxes: 11331,
    rpBooster: 1623,
    slBooster: 685,
    sourceLabel: "四个公开完整分类表的增益细分（11,331 箱）",
    source: "https://docs.google.com/spreadsheets/d/1BFnxwzAg-pLtzqCF3jROYC8PZaka8EpxX8GDWvwTb5M/edit?usp=sharing",
    note: "8,260 箱来源把 Booster 合并统计；这里只用于把其 1,705 次 Booster 按 RP / 银狮增益的观察占比拆开，不改变 Booster 总概率。"
  }),
  videoCoverage: Object.freeze({
    videos: 167,
    boxes: 92021,
    currentBoxVideos: 27,
    currentBoxBoxes: 22504,
    verifiedAt: "2026-09-01",
    note: "167 条公开视频标题合计登记至少 92,021 箱；其中部分箱数由视频标题或银狮花费折算，只作覆盖核对，不能参与概率分母或与结果表相加。当前箱候选视频大多仍是 metadata-only；其中 1 条长视频已导出自动字幕并逐项核验 8 个载具交付事件。"
  })
});

window.BOX_SAMPLE_STATS = Object.freeze({
  dragon: Object.freeze({
    videoBoxes: 4927,
    videos: Object.freeze([
      youtubeSample("5HCyeY1S8qg", "Opening 1300 Dragon Box loot crates War Thunder", "DefenderPL", 1300),
      youtubeSample("z8aHXwsJ51s", "I opened 587 Dragon Boxes for 35,220,000 SILVER LIONS", "Ruskii9000", 587),
      youtubeSample("jrH86qMvAF0", "Opening 200 Dragon Box loot crates War Thunder", "DefenderPL", 200),
      youtubeSample("ipWVifpSe_4", "Open 200 Dragon Box - War Thunder Casino Part II", "STEFFAN", 200),
      youtubeSample("jT49W7IFaRU", "Open 100 Dragon Box - War Thunder Casino", "STEFFAN", 100),
      youtubeSample("iX4Ju9fhWEI", "Opening 70 Dragon boxes in War Thunder", "niklxs_wt", 70),
      youtubeSample("EHxlCSe5Bmw", "Opening 75 Dragon Boxes In War Thunder", "GhostLance", 75),
      youtubeSample("YTGfgBJwnkg", "Opening 30 War Thunder Dragon Boxes So You Don't Have To", "QQGamerOG", 30),
      youtubeSample("4iQ77mf0Mow", "Opening x30 Dragon Box in War Thunder", "CaioSF", 30),
      youtubeSample("axPLtK9J7YA", "I OPENED 100 DRAGON BOX'S TO GET INSANE ITEMS", "Trepkas", 100),
      youtubeSample("Q56IsMUm3GU", "I Bought 100 Dragon Boxes So You Don't Have To", "Rhsig", 100),
      youtubeSample("NkxAmDnTh8U", "I opened 1,535 crates for 92,100,000 SILVER LIONS", "Ruskii9000", 1535),
      youtubeSample("xuOFrlt6j8M", "2X WON IN CASINO !!! 100 DRAGON BOXES IN WAR THUNDER !!!", "Black Fire", 100),
      youtubeSample("L2JM5mCqB-o", "War Thunder Dragon 100 Boxes", "Slackers Paradise Gaming", 100),
      youtubeSample("m4Yr-JIhKEM", "GAIJIN BET! 100x CALL OF THE DRAGON CHEST - WAR THUNDER", "Premium Thunder", 100),
      youtubeSample("8tqtCxr6NtA", "WARTHUNDER 100X Dragon Box Opening", "ZonnenblumeWT", 100),
      youtubeSample("oIZDB0sIh1o", "War Thunder 100 Dragon boxes take two", "Slackers Paradise Gaming", 100),
      youtubeSample("5V04ZT5QIUo", "War Thunder Funny Moments #1: 100 Dragon Box With KV-2 But German", "xPhantom", 100)
    ]),
    resultSheet: Object.freeze({
      boxes: 751,
      counts: Object.freeze({ currency: 278, rpBooster: 118, slBooster: 50, orders: 96, wagers: 102, backup: 92, outstanding: 15 }),
      sourceLabel: "公开结果表（751 箱）",
      source: "https://www.reddit.com/r/Warthunder/comments/1ajlvfx/751_dragon_box_has_been_opened_here_are_the/"
    }),
    crossValidation: crossCheck(
      "社区横向汇总表（1,900 箱中的龙年宝箱 200 箱）",
      "https://www.reddit.com/r/Warthunder/comments/1hh6nqa/i_opened_500_snowglobes_here_are_the_results/",
      200,
      [
        { label: "Common 通用消耗品", observed: 61, modelKey: "common" },
        { label: "载具（含兑换券）", observed: 0.5, modelKey: "vehicle" },
        { label: "载具兑换券", note: "公开表单未统计；官方未公布券与直接入库拆分基线" },
        { label: "银狮回收率", observed: 27.71, note: "回收率，不是掉落次数" }
      ],
      "该汇总表把增益、作战指令、合同和备用载具合并为 Common；银狮栏是回收率，不能与掉落次数直接比较。"
    ),
  }),
  toolbox: Object.freeze({
    videoBoxes: 5465,
    videos: Object.freeze([
      youtubeSample("8iflcK9oI7Q", "Opening 1000 Toolbox loot crates War Thunder", "DefenderPL", 1000),
      youtubeSample("JRV0beLA2_Y", "I Opened 500 TOOLBOX", "ThunderWar", 500),
      youtubeSample("4Qz7LC887Dc", "Opening 350 Toolbox crates so you dont have to", "DonutWithMustache", 350),
      youtubeSample("P2416dOtRQg", "I opened 1300 toolbox crates on stream", "BPA_Jon", 1300),
      youtubeSample("8qCpzaOmdGc", "Opening 200 Toolbox loot crates War Thunder", "DefenderPL", 200),
      youtubeSample("R8AsM7XOMpU", "Opening 500x Toolboxes feat. GeneralLee2000", "Wubb333", 500),
      youtubeSample("DIbaxTj64Dg", "150 Toolbox Opening - WarThunder", "OviThunder", 150),
      youtubeSample("Li-i1NTwgBI", "War Thunder: Opening 105pcs Toolbox got me something", "DigtalNoMatt", 105),
      youtubeSample("j_dzcccNDdU", "Opening 100 Toolbox In War Thunder", "AceMonky", 100),
      youtubeSample("je5z0G5JvRA", "Open 100 Toolbox - War Thunder Alpha Strike", "STEFFAN", 100),
      youtubeSample("Xw8w1TrnfmM", "(Livestream) UNBOXING 100x NEW TOOLBOX", "Wubb333", 100),
      youtubeSample("lO5Lo4IVtYE", "War Thunder 10x Toolbox Opening", "sleepyhead gaming", 10),
      youtubeSample("MQKQDG-S_BM", "War Thunder 100 Toolbox Opening", "KROO0001", 100),
      youtubeSample("3D9XfUBBQEs", "Opening 450 Tools Boxes in War Thunder 2024", "SlavRage", 450),
      youtubeSample("j3hJUjkHQ54", "I open 500+ TOOLBOX Chest in War Thunder", "GuidoSapee", 500)
    ]),
    resultSheet: resultSheet(
      958,
      "公开社区结果表 · Toolbox（958 箱）",
      "https://docs.google.com/spreadsheets/d/1BFnxwzAg-pLtzqCF3jROYC8PZaka8EpxX8GDWvwTb5M/edit?usp=sharing",
      { currency: 347, rpBooster: 141, slBooster: 66, orders: 105, wagers: 136, backup: 130, vehicle: 15, decal: 9, decoration: 5, loading: 4 },
      [deliveryStat("载具", 958, 15, 15, 0, "结果表的 Vehicles obtained 栏列出 15 个未标注 Coupon 的载具；按该表的条目口径统计，非官方券/入库拆分比例。")],
      "四个标签页来自同一份公开记录表；视频和结果表可能存在样本重叠，界面不会把它们相加。"
    ),
    crossValidation: crossCheck(
      "社区横向汇总表（1,900 箱中的工具箱 500 箱）",
      "https://www.reddit.com/r/Warthunder/comments/1hh6nqa/i_opened_500_snowglobes_here_are_the_results/",
      500,
      [
        { label: "Common 通用消耗品", observed: 59.8, modelKey: "common" },
        { label: "载具（含兑换券）", observed: 0.4, modelKey: "vehicle" },
        { label: "载具兑换券", note: "公开表单未统计；官方未公布券与直接入库拆分基线" },
        { label: "银狮回收率", observed: 22.72, note: "回收率，不是掉落次数" }
      ],
      "该汇总表把增益、作战指令、合同和备用载具合并为 Common；银狮栏是回收率，不能与掉落次数直接比较。"
    )
  }),
  travel: Object.freeze({
    researchNote: "已取得 4,874 箱完整分类表、5,171 箱完整玩家实验和两条官方活动页评论交付记录；来源可能存在重复，不代表官方概率。",
    videoBoxes: 7570,
    videos: Object.freeze([
      youtubeSample("2fiPCpha7SU", "I Opened + 2000 TRAVEL SUITCASE", "ThunderWar", 2000),
      youtubeSample("L-XYpSGEPvI", "I Opened x500 Travel Suitcase in War Thunder", "Tactical Retreat Gaming", 500),
      youtubeSample("dl5qogE_6g", "Yak-38M Yellow 83 + I opened 270 Travel Suitcase", "Shadowgun301", 270),
      youtubeSample("gCDlh7bumeY", "I Opened 800 Travel Suitcase", "Shadowgun301", 800),
      youtubeSample("uZq8v605Owo", "I opend 800+ Travel Suitcase So You Dont have to", "Necron", 800),
      youtubeSample("bns4pO3zaHI", "Opening 200 Travel Suitcase loot crates War Thunder", "DefenderPL", 200),
      youtubeSample("Q54e8eBp78Y", "I Opened + 200 Travel Suitcase - War Thunder", "Excal1byr", 200),
      youtubeSample("ZuuKZNBEIVA", "Opening 200 Travel suitcase cases", "CaptinWind", 200),
      youtubeSample("Ww-YRCzTGd0", "TRAVEL SUITCASE 150 BOX YOLO Warthunder", "Leo712 Gaming", 150),
      youtubeSample("aQRX72xFBu8", "TRAVEL SUITCASE 100 BOX YOLO", "Leo712 Gaming", 100),
      youtubeSample("Q3yPRHUwUAs", "Opening 1150 Suitcase loot crates War Thunder", "DefenderPL", 1150),
      youtubeSample("uFNhzPTMqrw", "I opened 1000 Travel Suitcases in War Thunder (-60,000,000 SL)", "Mixx55", 1000),
      youtubeSample("U7OiZTBVehg", "War Thunder | I Opened 100 Travel Suitcases", "RaufThunder", 100),
      youtubeSample("k34cK6JSA84", "I OPENED OVER 100 TRAVEL SUITCASES", "Frozzy", 100)
    ]),
    resultSheet: resultSheet(
      4874,
      "公开社区结果表 · Travel Suitcase（4,874 箱）",
      "https://docs.google.com/spreadsheets/d/1BFnxwzAg-pLtzqCF3jROYC8PZaka8EpxX8GDWvwTb5M/edit?usp=sharing",
      { currency: 1818, rpBooster: 714, slBooster: 267, orders: 613, wagers: 694, backup: 659, vehicle: 24, decal: 49, decoration: 20, camouflage: 3, profile: 13 },
      [deliveryStat("载具", 4874, 24, 22, 2, "Vehicles obtained 栏共 24 条，其中 2 条明确标注 Coupon；其余 22 条按该结果表的条目口径计为直接入库，非官方拆分比例。")],
      "结果表同时记录了贴花、装饰、迷彩和头像等收藏品类别；带 Coupon 的单项名称不等于官方公布了整类券率。"
    ),
    crossValidation: crossCheck(
      "社区横向汇总表（1,900 箱中的旅行箱 700 箱）",
      "https://www.reddit.com/r/Warthunder/comments/1hh6nqa/i_opened_500_snowglobes_here_are_the_results/",
      700,
      [
        { label: "Common 通用消耗品", observed: 62.29, modelKey: "common" },
        { label: "载具（含兑换券）", observed: 0.43, modelKey: "vehicle" },
        { label: "载具兑换券", note: "公开表单未统计；官方未公布券与直接入库拆分基线" },
        { label: "银狮回收率", observed: 23.56, note: "回收率，不是掉落次数" }
      ],
      "该汇总表把增益、作战指令、合同和备用载具合并为 Common；银狮栏是回收率，不能与掉落次数直接比较。"
    ),
    crossValidations: Object.freeze([
      crossCheck(
        "独立玩家完整实验（5,171 箱）",
        "https://www.reddit.com/r/Warthunder/comments/1f8oqj2/the_great_lootbox_experiment_or_how_i_blew_300m/",
        5171,
        [
          { label: "银狮", observed: 38.33, modelKey: "currency", note: "原实验按箱分类百分比" },
          { label: "RP 增益", observed: 13.94, modelKey: "rpBooster" },
          { label: "银狮增益", observed: 5.74, modelKey: "slBooster" },
          { label: "作战指令", observed: 12.86, modelKey: "orders" },
          { label: "合同", observed: 13.94, modelKey: "wagers" },
          { label: "备用载具", observed: 13.13, modelKey: "backup" },
          { label: "载具直接入库", observed: 0.29, note: "15 次直接入库" },
          { label: "载具兑换券", observed: 0.06, note: "3 张兑换券" },
          { label: "贴花直接入库", observed: 0.79, note: "41 次；另有 8 张贴花券" },
          { label: "贴花兑换券", observed: 0.15, note: "8 张" },
          { label: "装饰直接入库", observed: 0.37, note: "19 次；另有 9 张装饰券" },
          { label: "装饰兑换券", observed: 0.17, note: "9 张" },
          { label: "头像直接入库", observed: 0.19, note: "10 次；另有 1 张头像券" },
          { label: "头像兑换券", observed: 0.02, note: "1 张" },
          { label: "迷彩", observed: 0, modelKey: "camouflage" }
        ],
        "这是旅行箱的独立玩家完整实验；原文把非券奖励和 Coupon 分开列出，所有百分比均为玩家观测值，不是官方概率。",
        [deliveryStat("载具", 5171, 18, 15, 3, "原实验列出 15 次 Vehicles 和 3 次 Vehicle Coupons；合计 18 次。")]
      ),
      crossCheck(
        "官方活动页评论 · 玩家自报（约 1,000 箱）",
        "https://warthunder.com/en/news/9015-special-the-travel-suitcase-en",
        1000,
        [
          { label: "载具（含兑换券）", count: 6, modelKey: "vehicle", note: "玩家评论明确写出 6 辆载具" },
          { label: "载具直接入库", count: 3, note: "3 activations" },
          { label: "载具兑换券", count: 3, note: "3 coupons" }
        ],
        "按官方活动页评论中的玩家自报记录；只用于交叉核对，不能与完整结果表混合相加。",
        [deliveryStat("载具", 1000, 6, 3, 3, "玩家自报：3 张兑换券、3 次直接入库。")]
      ),
      crossCheck(
        "官方活动页评论 · 玩家自报（约 1,030 箱）",
        "https://warthunder.com/en/news/9015-special-the-travel-suitcase-en",
        1030,
        [
          { label: "载具（含兑换券）", count: 7, modelKey: "vehicle", note: "玩家评论明确写出 7 辆载具" },
          { label: "载具直接入库", count: 4, note: "4 activations" },
          { label: "载具兑换券", count: 3, note: "3 coupons" }
        ],
        "按官方活动页评论中的另一条玩家自报记录；只用于交叉核对，不能与完整结果表混合相加。",
        [deliveryStat("载具", 1030, 7, 4, 3, "玩家自报：3 张兑换券、4 次直接入库。")]
      )
    ])
  }),
  snow: Object.freeze({
    videoBoxes: 7686,
    videos: Object.freeze([
      youtubeSample("BfN52_Edom8", "I Opened + 1431 SNOW GLOBE", "ThunderWar", 1431),
      youtubeSample("gxuSCcJxkTI", "I OPENED 900 SNOW GLOBE", "Shadowgun301", 900),
      youtubeSample("X1HvfEPD7Kw", "Opening 500 Snow Globe - War Thunder", "ValentineAR", 500),
      youtubeSample("Jw27nADwZWA", "Opening 200 Snow Globe loot crates War Thunder", "DefenderPL", 200),
      youtubeSample("inEN6u0M5Ew", "Open 400 Snow Globes for Silver Lions", "STEFFAN", 400),
      youtubeSample("L_Ii4FafdTw", "I opened 600 snow globes", "Xewer", 600),
      youtubeSample("0Ot12ZAcJW4", "I opened 85 Snow Globes in War Thunder", "Black Baron Gaming", 85),
      youtubeSample("ZOjqWg0kztg", "Opening 55 snow globes in Warthunder", "FlyByMaks", 55),
      youtubeSample("Ok2TSKLYGEE", "Gacha: Open 150 Snow Globe", "LXV", 150),
      youtubeSample("gpF6u_L0l_o", "OPENING 2000 SNOW GLOBES IN WAR THUNDER", "Mixx55", 2000),
      youtubeSample("juwsh09GPro", "Opening 15 Snow Globes in War Thunder", "Curiosity Cosmos", 15),
      youtubeSample("fRFLL12AIo0", "War Thunder : 1000 Snow Globe opening #warthunder", "TUGA84", 1000),
      youtubeSample("Wapl_XDnsd8", "War Thunder's Snow Globe Season: Ever Wonder What Could Be In X350 Snow Globe Cases?", "lucA-10", 350)
    ]),
    resultSheet: resultSheet(
      5119,
      "公开社区结果表 · Snow Globe（5,119 箱）",
      "https://docs.google.com/spreadsheets/d/1BFnxwzAg-pLtzqCF3jROYC8PZaka8EpxX8GDWvwTb5M/edit?usp=sharing",
      { currency: 1909, rpBooster: 716, slBooster: 327, orders: 608, wagers: 749, backup: 677, vehicle: 23, decal: 49, decoration: 26, profile: 16, vehicleSmoke: 11, flag: 8 },
      [deliveryStat("载具", 5119, 23, 23, 0, "结果表明确列为 Vehicle (activated on account) 23、Vehicle (coupon) 0。" )],
      "这是目前已接入的较大结构化雪球样本；交付形态只按表中明确的 Vehicle 行统计。"
    ),
    crossValidation: crossCheck(
      "社区横向汇总表（1,900 箱中的雪球 500 箱）",
      "https://www.reddit.com/r/Warthunder/comments/1hh6nqa/i_opened_500_snowglobes_here_are_the_results/",
      500,
      [
        { label: "Common 通用消耗品", observed: 59.8, modelKey: "common" },
        { label: "载具（含兑换券）", observed: 0.4, modelKey: "vehicle" },
        { label: "载具兑换券", note: "公开表单未统计；官方未公布券与直接入库拆分基线" },
        { label: "银狮回收率", observed: 21.57, note: "回收率，不是掉落次数" }
      ],
      "该汇总表把增益、作战指令、合同和备用载具合并为 Common；银狮栏是回收率，不能与掉落次数直接比较。"
    )
  }),
  snake: Object.freeze({
    videoBoxes: 2996,
    videos: Object.freeze([
      youtubeSample("o4vBhqxPUnc", "I Opened + 957 SNAKE BOX", "ThunderWar", 957),
      youtubeSample("2cGwHrZ3IVA", "Opening 200 Snake Box loot crates War Thunder", "DefenderPL", 200),
      youtubeSample("tmWoALEiDmk", "Opening 200 Snake Box SL Crates to Show You the Odds", "Tankenstein", 200),
      youtubeSample("ej9XrjotxDA", "Open 300 Snake Boxes - War Thunder Cinematic Lootcrate", "STEFFAN", 300),
      youtubeSample("nQ_6tcZp7AA", "I OPENED 266 SNAKE BOX", "Shadowgun301", 266),
      youtubeSample("XPm78T3jO_g", "I opened + 545 SNAKE BOXES", "Bojovnik_A", 545),
      youtubeSample("qv7-zcy7hwI", "Unboxing 58 Snake Boxes in War Thunder", "Hylsy4", 58),
      youtubeSample("HDB5Hcb0HYc", "What I got from opening 100 Snake Boxes", "TicTacTwo", 100),
      youtubeSample("rxFCiahPsNw", "Opening 100 Snake box in War Thunder", "BudrysGaming", 100),
      youtubeSample("nTiuVlcgWxo", "I Bought 200 Of The Snake Boxes So You Won't Have To", "Hairyfeet", 200),
      youtubeSample("vAXp-s2ote0", "Opening 70 Snake Boxes", "JS_ORTIZ", 70)
    ]),
    resultSheet: resultSheet(
      380,
      "公开社区结果表 · Snake Box（380 箱）",
      "https://docs.google.com/spreadsheets/d/1BFnxwzAg-pLtzqCF3jROYC8PZaka8EpxX8GDWvwTb5M/edit?usp=sharing",
      { currency: 155, rpBooster: 52, slBooster: 25, orders: 50, wagers: 45, backup: 45, vehicle: 3, decal: 2, decoration: 2, profile: 1 },
      [deliveryStat("载具", 380, 3, 3, 0, "结果表明确列为 Vehicle (activated on account) 3、Vehicle (coupon) 0。" )],
      "结果表的 Vehicle total 为 3；其余 Miscellaneous 奖励按原表的细分类别保留。"
    ),
    crossValidation: crossCheck(
      "社区分类汇总表（2,100 箱）",
      "https://www.reddit.com/r/Warthunder/comments/1iylj0j/i_opened_200_snake_boxes_here_are_the_results/",
      2100,
      [
        { label: "Common 通用消耗品", observed: 60.9, modelKey: "common" },
        { label: "Ultra Rare 载具", observed: 0.38, modelKey: "vehicle" },
        { label: "Uncommon（贴花/载入画面）", observed: 0.9, note: "原表分组，和本程序分类口径不同" },
        { label: "Rare（装饰/头像）", observed: 0.81, note: "原表分组，和本程序分类口径不同" },
        { label: "载具兑换券", note: "公开汇总未统计；官方未公布券与直接入库拆分基线" },
        { label: "贴花兑换券", observed: 0.14, note: "官方未公布券与入库拆分基线" },
        { label: "装饰兑换券", observed: 0.19, note: "官方未公布券与入库拆分基线" },
        { label: "迷彩兑换券", note: "公开汇总未统计；官方未公布券与直接入库拆分基线" },
        { label: "银狮回收率", observed: 23.52, note: "回收率，不是掉落次数" }
      ],
      "Common 和 Ultra Rare 可与默认模型直接对照；其他行沿用公开表的稀有度/兑换券分组，仅作观察，不强行合并。"
    )
  }),
  "infantry-2025": Object.freeze({
    targetBoxes: 100000,
    researchNote: "已找到玩家长期记录；券与直接入库分开统计，但不是官方逐箱导出，不能当作官方概率。",
    videos: Object.freeze([
      youtubeSample("_YJwvRcGK1o", "I Opened + 1.025 INFANTRY BACKPACK", "ThunderWar", 1025),
      youtubeSample("7_rtgkYLwQg", "War Thunder: 440 Infantry Backpack opening", "TUGA84", 440),
      youtubeSample("LiWzg-WejTs", "Opening 200 Infantry Backpack loot crates War Thunder", "DefenderPL", 200),
      youtubeSample("nu7WSEBKTnw", "Warthunder Opening 1000 Infantry Backpack", "Fanatical Freeman", 1000),
      youtubeSample("k3s1p3CxLww", "I OPENED 1000+ INFANTRY BACKPACKS IN WAR THUNDER", "Mixx55", 1000),
      youtubeSample("eioDbeynjeY", "$100 INFANTRY BACKPACK war thunder opened 400 infantry backpacks", "STEFFAN", 400),
      youtubeSample("gaRuuyw3L3I", "Opening 100 infantry backpack so you don't have to", "Haskinos", 100),
      youtubeSample("wMU4oJuPung", "Opening 130 Infantry Backpack Chests to Show You the Odds", "Tankenstein", 130),
      youtubeSample("GIabgd-a7N8", "I OPENED 300 INFANTRY BACKPACK", "Shadowgun301", 300)
    ]),
    crossValidation: crossCheck(
      "玩家长期记录（12,451 箱）",
      "https://www.reddit.com/r/Warthunder/comments/1jw8rkn/ive_opened_238_infantry_backpack_case_here_are/",
      12451,
      [
        { label: "载具（含兑换券）", count: 31, modelKey: "vehicle", note: "27 辆直接入库 + 4 张兑换券" },
        { label: "载具直接入库", count: 27, note: "玩家长期记录；不用于推导官方券/入库拆分概率" },
        { label: "载具兑换券", count: 4, note: "玩家长期记录；不用于推导官方券/入库拆分概率" }
      ],
      "该记录明确区分了 27 辆直接入库载具和 4 张载具兑换券；总载具率可与模型比较，券/入库两行只作口径透明展示。",
      [deliveryStat("载具", 12451, 31, 27, 4, "玩家长期记录明确区分 27 辆直接入库和 4 张兑换券。")]
    )
  }),
  "watermelon-2025": Object.freeze({
    researchNote: "已找到 500 箱完整结果表、1,095 箱载具交付记录和约 2,700 箱社区汇总；样本仍远低于 100,000 箱目标，不能当作官方概率。",
    videos: Object.freeze([
      youtubeSample("ZOiuqiFlhCY", "I Opened + 3311 EXPLOSIVE WATERMELON", "ThunderWar", 3311),
      youtubeSample("kPDSy5tE2qA", "I Opened 4,000 Explosive Watermelons", "Fanatical Freeman", 4000),
      youtubeSample("zNUOPm76BX4", "I Opened + 603 EXPLOSIVE WATERMELON", "ThunderWar", 603),
      youtubeSample("EoJObDdk2Ow", "I Opened 666 Explosive Watermelons", "xopai", 666),
      youtubeSample("PZ03MH4jvgI", "Gambling 1,077 Explosive Watermelon", "Storm Chasers", 1077),
      youtubeSample("v1zWwlWTsms", "I opened 307 EXPLOSIVE WATERMELONS", "DetrexorSVK", 307),
      youtubeSample("-4Sxuuwb0ao", "Opening 200 Explosive Watermelon loot crates", "DefenderPL", 200),
      youtubeSample("_UP38QRG9lI", "What's Inside 3,000 Watermelon Crates?", "Bùi Quốc Huy", 3000),
      youtubeSample("DONDkUhTTaE", "Opening 750 Explosive Watermelons", "CaptQtip", 750),
      youtubeSample("5XWBI3iY29c", "Opening 60 Explosive Watermelons", "TankMan", 60),
      youtubeSample("81vgjzigyQU", "I OPENED 400 EXPLOSIVE WATERMELON in War Thunder", "Shadowgun301", 400),
      youtubeSample("nPwGwGqrIIM", "EXPLOSIVE WATERMELON - War Thunder Open 1000 Explosive Watermelon", "STEFFAN", 1000)
    ]),
    resultSheet: Object.freeze({
      boxes: 500,
      counts: Object.freeze({ currency: 156, rpBooster: 130, wagers: 81, backup: 53, orders: 69, vehicle: 3, decal: 4, decoration: 3, profile: 1, camouflage: 0, loading: 0 }),
      sourceLabel: "公开结果表（500 箱）",
      source: "https://docs.google.com/spreadsheets/d/1Royv_UXbUzRLazDOxda_y0FcdR_FZHhS1676ZR-74tU/edit?usp=sharing",
      deliveryStats: Object.freeze([
        deliveryStat("载具", 500, 3, null, null, "结果表只给出载具总数，未拆分兑换券和直接入库。")
      ])
    }),
    crossValidation: crossCheck(
      "公开结果表（500 箱）",
      "https://docs.google.com/spreadsheets/d/1Royv_UXbUzRLazDOxda_y0FcdR_FZHhS1676ZR-74tU/edit?usp=sharing",
      500,
      [
        { label: "银狮", count: 156, modelKey: "currency" },
        { label: "Common 通用消耗品", count: 333, modelKey: "common" },
        { label: "贴花", count: 4, modelKey: "decal" },
        { label: "其他官方奖励", count: 4, modelKey: "other" },
        { label: "迷彩", count: 0, modelKey: "camouflage" },
        { label: "载具（含兑换券）", count: 3, modelKey: "vehicle" },
        { label: "载具兑换券", note: "结果表未单列；官方未公布券与直接入库拆分基线" }
      ],
      "Common 合并了增益、合同、备用载具和作战指令；载具兑换券单列仅作观察，不能推导官方券/入库拆分比例。"
    ),
    crossValidations: Object.freeze([
      crossCheck(
        "玩家连续记录（1,095 箱）",
        "https://forum.warthunder.com/t/the-explosive-watermelon/255980/203",
        1095,
        [
          { label: "载具（含兑换券）", count: 7, modelKey: "vehicle", note: "5 次直接入库 + 2 张兑换券" },
          { label: "载具直接入库", count: 5, note: "玩家记录中的 Acc Vehicles" },
          { label: "载具兑换券", count: 2, note: "玩家记录中的 Vehicle Coupons" }
        ],
        "公开论坛记录明确分开写出 5 次直接入库和 2 张兑换券；只作为玩家观测交叉核对。",
        [deliveryStat("载具", 1095, 7, 5, 2, "玩家记录明确分为 5 次直接入库和 2 张兑换券。")]
      ),
      crossCheck(
        "社区汇总图（约 2,700 箱）",
        "https://www.reddit.com/r/Warthunder/comments/1mzjrqn/i_opened_500_explosive_watermelons_here_are_the/",
        2700,
        [
          { label: "载具直接入库", observed: 0.37, note: "原汇总图的 Vehicles 百分比" },
          { label: "载具兑换券", observed: 0.04, note: "原汇总图的 Vehicle Coupons 百分比" }
        ],
        "原汇总图把 Vehicles 与 Vehicle Coupons 分开列出；这里只保留其公开百分比，不把四舍五入后的百分比反推为次数。"
      )
    ])
  }),
  "cupcake-2025": Object.freeze({
    researchNote: "已找到 1,000 箱公开结果表和 443 箱完整统计图；样本远低于 100,000 箱目标，不能当作官方概率。",
    videos: Object.freeze([
      youtubeSample("JeyQq5KSRpw", "I Opened + 1108 FESTIVE CUPCAKE", "ThunderWar", 1108),
      youtubeSample("aiS96JtotU8", "I Opened 1000 Festive Cupcakes", "Tankstone", 1000),
      youtubeSample("2AaCUBCONgg", "Opening 100+ Festive Cupcakes", "thacnapalm", 100),
      youtubeSample("8BYEhBAwn5Y", "I Opened 100 Festive Cupcakes", "thacnapalm", 100),
      youtubeSample("TtikyJ2nzyA", "Opening 220 Festive Cupcakes", "Koiboy1912", 220),
      youtubeSample("Tn3Oa5iSeIM", "Opening 740 Festive Cupcake", "TUGA84", 740),
      youtubeSample("B71H0HK-4cs", "Opening 200 Festive Cupcake loot crates", "DefenderPL", 200),
      youtubeSample("kKVJE48RjNM", "Opening 750+ Festive Cupcakes", "CaptQtip", 750),
      youtubeSample("FnZQQMFNcGE", "I Opened 100 More Festive Cupcakes", "thacnapalm", 100),
      youtubeSample("tQ98D2fwWEY", "Open 500 Festive Cupcake Crates", "STEFFAN", 500),
      youtubeSample("vmsq83KE8I0", "I opened up 150 festive cupcakes", "Easton", 150),
      youtubeSample("6OSntfrM-oE", "I Opened 100 Festival Cupcakes (NEW TANK)", "TankMan", 100),
      youtubeSample("BTV0JhIymls", "I'VE OPENED 250 FESTIVE CUPCAKES in War Thunder", "VanillaSL", 250),
      youtubeSample("DP8ly_rLIy8", "150 MILLION SL Festive Cupcake Opening", "BPA_Jon", 2500),
      youtubeSample("HHfrL0HBpe8", "33 FESTIVE CUPCAKE opening", "Sky -iwnl-", 33)
    ]),
    resultSheets: Object.freeze([
      resultSheet(
        1000,
        "公开结果表（1,000 箱）",
        "https://docs.google.com/spreadsheets/d/12SylI860NmCZoFc3YVJEyrPojpAWca891kHnLvmRFDg/edit?usp=sharing",
        { currency: 382, rpBooster: 194, wagers: 136, backup: 142, orders: 125, vehicle: 5, decal: 8, decoration: 8, profile: 0, camouflage: 0, loading: 0 },
        [deliveryStat("载具", 1000, 5, 4, 1, "车辆清单中 1 条明确标注 Coupon，其余 4 条按该结果表的条目口径计为直接入库，非官方拆分比例。")],
        "公开结果表中的分类合计为 1,000 箱。"
      ),
      resultSheet(
        443,
        "社区完整统计图（443 箱）",
        "https://www.reddit.com/r/Warthunder/comments/1qb37kt/ive_opened_443_festive_cupcake_case_here_are_the/",
        { currency: 175, rpBooster: 73, slBooster: 28, orders: 48, wagers: 52, backup: 55, vehicle: 2, decal: 6, decoration: 1, profile: 1, flag: 2 },
        [deliveryStat("载具", 443, 2, 1, 1, "统计图的 Outstanding Rewards 中明确出现 1 张 Fw 190 C 兑换券和 1 辆 Type K-08 No.13 直接入库。")],
        "图中分类合计正好为 443 箱；载具交付形态只按图中明确标注统计。"
      )
    ]),
    crossValidation: crossCheck(
      "公开结果表交叉核对（1,000 箱）",
      "https://docs.google.com/spreadsheets/d/12SylI860NmCZoFc3YVJEyrPojpAWca891kHnLvmRFDg/edit?usp=sharing",
      1000,
      [
        { label: "银狮", count: 382, modelKey: "currency" },
        { label: "Common 通用消耗品", count: 597, modelKey: "common" },
        { label: "贴花", count: 8, modelKey: "decal" },
        { label: "其他官方奖励", count: 8, modelKey: "other" },
        { label: "迷彩", count: 0, modelKey: "camouflage" },
        { label: "载具（含兑换券）", count: 5, modelKey: "vehicle" },
        { label: "载具兑换券", count: 1, note: "结果表中单列观察；官方未公布券与直接入库拆分基线" }
      ],
      "Common 合并了增益、合同、备用载具和作战指令；载具兑换券单列仅作观察，不能推导官方券/入库拆分比例。"
    )
  }),
  "horseshoe-2026": Object.freeze({
    videoBoxes: 8733,
    videos: Object.freeze([
      youtubeSample("8ijzsNijvWQ", "I Opened + 1302 HORSESHOE POUCH", "ThunderWar", 1302),
      youtubeSample("m_CBLHjYjr4", "I opened 381 HORSESHOE POUCHES", "ThunderWar", 381),
      youtubeSample("Ue2x0C66HBw", "Opening 370+ Horseshoe Pouches in War Thunder", "Shield Wolf", 370),
      youtubeSample("pjwK82I2r_M", "Opening 120 Horseshoe Pouch SL Chests to Show You the Odds", "Tankenstein", 120),
      youtubeSample("WiTjmFaiYB0", "Open 2500 Horseshoe Pouch", "Fanatical Freeman", 2500),
      youtubeSample("myeyJLSgR1s", "Opening +550 Horseshoe Pouches", "keybraa", 550),
      youtubeSample("Ni8qCa_0yKY", "550+ Horseshoe Pouch | War Thunder", "Drakkogryph", 550),
      youtubeSample("sp-ZpzB-CSI", "I Opened 300+ Horseshoe Pouches in War Thunder", "CaptQtip", 300),
      youtubeSample("ORmYPDuhxZ8", "Opening 100 Horseshoe Pouches", "TicTacTwo", 100),
      youtubeSample("lY3Iue585Bw", "Opening 160 more horseshoe pouches", "mastahkush 710", 160),
      youtubeSample("pQOWdHZT7gY", "Opening 200 Horseshoe Pouch loot crates", "DefenderPL", 200),
      youtubeSample("L8hoMtR1nZY", "Never Again… +1000 Horseshoe Pouch Opening", "TillNextTime", 1000),
      youtubeSample("OR5u9ZBs-Fc", "Opening Horseshoe Pouches Until I Run Out of Silver Lions in War Thunder - Over 200!", "thacnapalm", 200),
      youtubeSample("Nzfj1mYEFfk", "War Thunder: Opening 600 Horseshoe Pouch for 36 Million #warthunder", "TUGA84", 600),
      youtubeSample("Zmrs0_E8yLI", "Gambling 24Milion SL in the Horseshoe Pouch", "Red Jon Channel", 400)
    ]),
    crossValidation: crossCheck(
      "玩家记录（约 1,000 袋）",
      "https://www.reddit.com/r/Warthunder/comments/1rsijgx/horse_shoe_cases_odds/",
      1000,
      [
        { label: "载具（含兑换券）", count: 3, modelKey: "vehicle", note: "玩家自报：1 辆活动载具 + 1 辆活动坦克 + 1 辆兑换券" },
        { label: "载具兑换券", count: 1, note: "同一玩家记录中的 1 张兑换券；不代表官方券/入库拆分基线" }
      ],
      "这是单名玩家的汇总记录，样本小于公开视频总箱数；总载具率可作方向性核对，兑换券行仅作透明展示。",
      [deliveryStat("载具", 1000, 3, 2, 1, "玩家记录明确写出 2 辆活动载具和 1 张兑换券。")]
    ),
    crossValidations: Object.freeze([
      crossCheck(
        "官方活动页评论 · 玩家自报（约 500 箱）",
        "https://warthunder.com/en/news/9899-special-the-horseshoe-pouch-en",
        500,
        [
          { label: "载具（含兑换券）", count: 4, modelKey: "vehicle", note: "按约 30,000,000 SL ÷ 60,000 SL/袋折算" }
        ],
        "官方活动页评论中的玩家自报；只给出 4 次载具结果，没有交付形态拆分，因此不把它们归入兑换券或直接入库。",
        [deliveryStat("载具", 500, 4, null, null, "评论只列出 4 辆载具，未标注兑换券/直接入库。")]
      )
    ])
  }),
  "football-2026": Object.freeze({
    videoBoxes: 4320,
    videos: Object.freeze([
      youtubeSample("zdRZabTF_PA", "I Opened + 898 NUCLEAR FOOTBALL", "ThunderWar", 898),
      youtubeSample("cTJB0Ej37-M", "Opening 150 Nuclear Football SL Chests To Show You the Odds", "Tankenstein", 150),
      youtubeSample("D0ddccXiFhg", "Opening 200 Nuclear Football loot crates", "DefenderPL", 200),
      youtubeSample("1YE8mxog1lM", "I OPENED 100 NEW NUCLEAR FOOTBALL CRATES", "SIxtenThunder", 100),
      youtubeSample("JmV1eUBDdUE", "I ACTUALLY GOT IT! Opening 100+ Nuclear Football Crates", "Mescakill", 100),
      youtubeSample("gu9tyiSu1Dg", "I OPENED 250 NEW NUCLEAR FOOTBALL CRATES", "SIxtenThunder", 250),
      youtubeSample("XnOtDdyKfbc", "Open 100 Nuclear Football Crates", "STEFFAN", 100),
      youtubeSample("f3GjZWllg5g", "I OPENED OVER 652 NUCLEAR FOOTBALL CASES", "Thunder penetration", 652),
      youtubeSample("NBuHSKBNQoE", "Nuclear Football 580 Crate opening", "keybraa", 580),
      youtubeSample("UuW53G_2NEc", "Opening 130 Nuclear Football SL crates", "mastahkush 710", 130),
      youtubeSample("bxZT4CwYFJg", "War Thunder: Luck after only 50 Nuclear Football", "Volan 57 FR", 50),
      youtubeSample("lQqbyTZ4BOI", "I opened 100 Nuclear Football Cases | INSANE PULL", "STRELING (Poiro)", 100),
      youtubeSample("XtINZgyJNsg", "I Opened 100+ Nuclear Football Cases in War Thunder So You Don't Have To", "Mach", 100),
      youtubeSample("WnkD5Wu4mBs", "i WASTE 24 MILION SL on The Nuclear Football BOX", "Red Jon Channel and ajwblackcats", 400),
      youtubeSample("CRxiNDBAKJA", "I Blew 6 Million on Nuclear Football Crates… Worth It? #2 War Thunder", "NaysadWT", 100),
      youtubeSample("LQixaL84vfc", "Gambling 9 Million Silver Lions on Nuclear Football Crates – Warthunder", "synical_o5", 150),
      youtubeSample("Id3yW74rBEw", "Opening Nuclear Footballs Until I Run Out of Silver Lions - Over 200!", "thacnapalm", 200),
      youtubeSample("ctydtv0WqeI", "War Thunder 60+ Nuclear Football Opening", "Polish_Warrior_", 60)
    ]),
    crossValidation: crossCheck(
      "社区汇总表（16,550 箱）",
      "https://www.reddit.com/r/Warthunder/comments/1sxf8m0/nuclear_football_luck/",
      16550,
      [
        { label: "载具（含兑换券）", count: 69, modelKey: "vehicle", note: "10 组公开记录合计；原表未拆分券/直接入库" },
        { label: "载具兑换券", note: "原表未拆分；官方未公布券与直接入库拆分基线" }
      ],
      "该汇总表只给出载具总数，没有把兑换券和直接入库拆开；因此只比较载具合计，券行明确标记为未统计。",
      [deliveryStat("载具", 16550, 69, null, null, "原始汇总只给出载具合计，未拆分兑换券和直接入库。")]
    )
  }),
  "military-survival-2026": Object.freeze({
    targetBoxes: 100000,
    researchNote: "已登记 27 条当前箱公开视频，标题/花费可覆盖至少 22,504 箱；其中约 3,400 箱与约 1,166 箱两条长视频已用原始语言自动字幕逐项核验（8 个 + 3 个载具交付事件），约 1,083 箱视频核验出 1 个 I-29 兑换券事件。另有 510 箱完整分类统计图、约 1,300 箱载具汇总和官方活动页评论记录。已拥有的载具开箱后一律折算 100 万银狮且无券（多个来源交叉确认），此类重复转化不用于券 / 入库分流。公开视频覆盖量不是逐箱分类分母，载具交付比例只使用明确且去重的券 / 入库结果。公开样本仍未达到 100,000 箱，不能当作官方概率。",
    resultSheet: resultSheet(
      510,
      "社区完整统计图（510 箱）",
      "https://www.reddit.com/r/Warthunder/comments/1vzt17y/i_have_opened_510_military_survival_kit_create/",
      { currency: 182, rpBooster: 81, slBooster: 29, orders: 59, wagers: 69, backup: 80, outstanding: 10 },
      [deliveryStat("载具", 510, 1, 1, 0, "完整统计图的 Outstanding Rewards 中明确记录 1 辆 F4D-1，未记录载具兑换券。")],
      "分类合计正好为 510 箱；Outstanding Rewards 保留为独立类别，载具交付形态只按图中明确记录统计。"
    ),
    videos: Object.freeze([
      youtubeSample("WfBVrcdzd3s", "I Opened + 2,141 MILITARY SURVIVAL KIT", "ThunderWar", 2141),
      youtubeSample("8w19Np8hzkY", "War thunder Opening 3400 Military Survival Military Survival Kit SL Chests", "Fanatical Freeman", 3400),
      youtubeSample("W-9aA-B-fK4", "I OPENED 2200 MILITARY SURVIVAL KITS", "Artist", 2200),
      youtubeSample("P6uA-afYCOU", "Opening 120 Military Survival Kit SL Chests to Show You the Odds [War Thunder]", "Tankenstein", 120),
      youtubeSample("SJcQtjVghFY", "What I Got Opening 500+ Military Survival Kit Loot boxes | War Thunder", "thacnapalm", 500),
      youtubeSample("16dmFoR93vQ", "I've open 1300+ Military Survival Kit in War Thunder", "Kepper-131", 1300),
      youtubeSample("j2QXBR3Bp40", "Opening 240 Military Survival Kits", "Johannwt", 240),
      youtubeSample("meI5p0fcTmU", "Opening 416 Military Survival Kits!", "SIxtenThunder", 416),
      youtubeSample("VDw6scYa90s", "Opening 200 Military Survival Kit loot crates War Thunder", "DefenderPL", 200),
      youtubeSample("Q1FsqAXfZTI", "Spent 75M SL on Crates (Military Survival Kit)", "skaut852tv11", 1250),
      youtubeSample("9KVKz8G_nMI", "Skrzynki za ponad 50 mln srebra - Wojskowy Zestaw Przetrwania War Thunder", "ManiaGrania", 833),
      youtubeSample("R9e-Q8NKakQ", "ÍGY ÉG EL 20 millió SILVER LION - Military Survival Kit Ládákat nyitok!!", "Magyar War Thunder Szövetség", 333),
      youtubeSample("CfYTyL2zSF0", "Wojskowy Zestaw Przetrwania! - Skrzynki za srebro otwieramy!!!", "BommerTV", 0),
      youtubeSample("1YzUOOQqk2U", "I Opened 2,000 Military Survival Kits And Got Extremely Lucky - War Thunder", "Silver Hunter", 2000, {
        boxCountType: "title-exact",
        boxCountSource: "公开视频标题",
        note: "标题明确写出 2,000 箱；视频交付形态未逐项核验。"
      }),
      youtubeSample("FI9APQ84UHY", "War Thunder: Military survival kit for 70 000 000 SL", "wujek 2260", 1166, {
        boxCountType: "silver-spend-derived",
        boxCountSource: "标题银狮花费 ÷ 60,000 SL/箱，向下取整",
        auditStatus: "transcript-confirmed",
        note: "70,000,000 SL 折算为至少 1,166 箱；波兰语字幕已逐项核验 3 个载具兑换券事件。"
      }),
      youtubeSample("-CXDjrQpxnA", "I WASTE 57.5 MILION SL in the Military Survival Kit | Summer Gambling", "Red Jon Channel", 958, {
        boxCountType: "silver-spend-derived",
        boxCountSource: "标题银狮花费 ÷ 60,000 SL/箱，向下取整",
        note: "57,500,000 SL 折算为至少 958 箱；视频交付形态未逐项核验。"
      }),
      youtubeSample("bZOzFem1kdE", "I Spent 5 MILLION SL on Crates... We got unexpected loot", "ShadowRexis", 83, {
        boxCountType: "silver-spend-derived",
        boxCountSource: "标题银狮花费 ÷ 60,000 SL/箱，向下取整",
        note: "5,000,000 SL 折算为至少 83 箱；视频交付形态未逐项核验。"
      }),
      youtubeSample("jq3b_YPj8u8", "War Thunder Military Survival Kit", "RedSword8", 116, {
        boxCountType: "silver-spend-derived",
        boxCountSource: "视频简介 7,000,000 SL ÷ 60,000 SL/箱，向下取整",
        note: "简介写出 7,000,000 SL；折算为至少 116 箱。"
      }),
      youtubeSample("AoOK3kSX3GI", "Opening 13 Million SL of Military Survival Cases (Actually Got Tanks)", "Datraccoon13", 216, {
        boxCountType: "silver-spend-derived",
        boxCountSource: "标题银狮花费 ÷ 60,000 SL/箱，向下取整",
        note: "13,000,000 SL 折算为至少 216 箱；视频交付形态未逐项核验。"
      }),
      youtubeSample("BOZgOhOMEEI", "Opened New Cases for 60 Million in War Thunder", "ALAN LUCKER", 1000, {
        boxCountType: "silver-spend-derived",
        boxCountSource: "标题银狮花费 ÷ 60,000 SL/箱，向下取整",
        note: "60,000,000 SL 折算为 1,000 箱；视频交付形态未逐项核验。"
      }),
      youtubeSample("c5rl3AtuzWA", "I Opened More Than 1000 Crates Worth 60 milion SL! | Was it worth it?", "Just_a_Kuba", 1000, {
        boxCountType: "title-lower-bound",
        boxCountSource: "公开视频标题",
        note: "标题写出超过 1,000 箱，按 1,000 箱下限登记。"
      }),
      youtubeSample("JgLpXC5DV7s", "War thunder The Military Survival Kit gacha attempt (estimated 17m silver lion)", "Deshuri", 283, {
        boxCountType: "silver-spend-derived",
        boxCountSource: "标题银狮花费 ÷ 60,000 SL/箱，向下取整",
        note: "约 17,000,000 SL 折算为至少 283 箱。"
      }),
      youtubeSample("q1NpLfcs9Vc", "I Spent 60 Million in War Thunder on Loot Crates - Was It Worth It?", "TheEuropeanCanadian", 1000, {
        boxCountType: "silver-spend-derived",
        boxCountSource: "标题银狮花费 ÷ 60,000 SL/箱，向下取整",
        note: "60,000,000 SL 折算为 1,000 箱；视频交付形态未逐项核验。"
      }),
      youtubeSample("HHxu8BoVY84", "Opened 100 Military Survival Kit Cases! War Thunder", "che6uratron", 100, {
        boxCountType: "title-exact",
        boxCountSource: "公开视频标题",
        note: "标题明确写出 100 箱；视频交付形态未逐项核验。"
      }),
      youtubeSample("enQG5eGnBWs", "Opened New Cases for 65 Million in War Thunder", "NETIS Play", 1083, {
        boxCountType: "silver-spend-derived",
        boxCountSource: "标题银狮花费 ÷ 60,000 SL/箱，向下取整",
        auditStatus: "transcript-confirmed",
        note: "65,000,000 SL 折算为至少 1,083 箱；俄语字幕已逐项核验 1 个 I-29 兑换券事件。"
      }),
      youtubeSample("tlhf1t7d_Ew", "Opened New Cases for 19 Million in War Thunder", "ZobelmannWT", 316, {
        boxCountType: "silver-spend-derived",
        boxCountSource: "标题银狮花费 ÷ 60,000 SL/箱，向下取整",
        note: "19,000,000 SL 折算为至少 316 箱；视频交付形态未逐项核验。"
      }),
      youtubeSample("XTvki5CFz1s", "I Opened 250 Cases So You Did Not Have To | War Thunder PL", "DRAGONOOVSKI", 250, {
        boxCountType: "title-exact",
        boxCountSource: "公开视频标题",
        note: "标题明确写出 250 箱；视频交付形态未逐项核验。"
      })
    ]),
    crossValidation: crossCheck(
      "社区记录（约 1,300 箱）",
      "https://www.reddit.com/r/WarthunderPlayerUnion/comments/1vzymzb/the_military_survival_kit_superthread/",
      1300,
      [
        { label: "载具（含兑换券）", count: 6, modelKey: "vehicle", note: "评论明确写出约 1,300 箱、6 辆载具，但没有区分兑换券和直接入库。" },
        { label: "载具兑换券", note: "原始评论未拆分；不强行推导券/直接入库概率。" }
      ],
      "这是单条玩家社区记录，只用于和 510 箱完整分类图及公开视频交叉核对；不能把不同来源相加。",
      [deliveryStat("载具", 1300, 6, null, null, "原始评论只给出 6 辆载具，未拆分兑换券和直接入库。")]
    ),
    crossValidations: Object.freeze([
      crossCheck(
        "官方活动页评论 · 玩家自报（约 500 箱）",
        "https://warthunder.com/en/news/10186-special-the-military-survival-kit-en",
        500,
        [
          { label: "载具（含兑换券）", count: 3, modelKey: "vehicle", note: "按约 30,000,000 SL ÷ 60,000 SL/箱折算" },
          { label: "载具直接入库", count: 2, note: "AUBL/74 HVG、Su-25BM 未标注 Coupon" },
          { label: "载具兑换券", count: 1, note: "SPz 12-3 LGS Coupon" }
        ],
        "官方活动页评论中的玩家自报；箱数由约 3,000 万银狮按 60,000 SL/箱折算，未标注 Coupon 的两项只按评论口径记为非券。",
        [deliveryStat("载具", 500, 3, 2, 1, "只有 SPz 12-3 LGS 明确标注 Coupon；其余两项按非券观察口径记录。")]
      ),
      crossCheck(
        "官方活动页评论 · 玩家自报（约 250 箱）",
        "https://warthunder.com/en/news/10186-special-the-military-survival-kit-en",
        250,
        [
          { label: "载具（含兑换券）", count: 2, modelKey: "vehicle", note: "按约 15,000,000 SL ÷ 60,000 SL/箱折算" },
          { label: "载具直接入库", count: 1, note: "SB-25J Non Coupon" },
          { label: "载具兑换券", count: 1, note: "AUBL/74 HVG Coupon" }
        ],
        "官方活动页评论中的另一条玩家自报；箱数由约 1,500 万银狮折算，只作方向性核对。",
        [deliveryStat("载具", 250, 2, 1, 1, "玩家自报明确写出 1 张 AUBL/74 HVG 兑换券和 1 辆 Non Coupon 载具。")]
      )
    ])
  })
});

// Delivery evidence is a separate ledger because a video can prove one
// vehicle result without proving the delivery split for every box in its
// title. `outcomes` are the only rows that may be used as screen-level events;
// aggregate counts are used only when the source says the vehicle results are
// exhaustive.
const deliveryEvidenceRecord = ({
  id,
  sourceLabel,
  source,
  sampleBoxes = null,
  boxCountType = "exact",
  outcomes = [],
  direct = null,
  coupon = null,
  total = null,
  unknown = null,
  status = "explicit",
  evidenceLevel = "structured",
  scope = "all-vehicle-results",
  includeInPool = true,
  dedupeKey = id,
  statisticalRole = includeInPool === false ? "excluded" : "strict",
  independenceGroup = dedupeKey,
  exhaustive = status === "explicit",
  note = "",
}) => {
  const normalizedOutcomes = (Array.isArray(outcomes) ? outcomes : [])
    .map((outcome, index) => {
      const form = String(outcome?.form || outcome?.delivery || "").trim().toLowerCase();
      return Object.freeze({
        id: String(outcome?.id || `${id}-${index + 1}`),
        vehicle: String(outcome?.vehicle || "").trim(),
        form: ["direct", "coupon"].includes(form) ? form : "unknown",
        scope: String(outcome?.scope || scope).trim() || "unknown"
      });
    });
  const hasOutcomes = normalizedOutcomes.length > 0;
  const numericOrNull = (value) => {
    if (value === null || value === undefined || (typeof value === "string" && !value.trim())) return null;
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? number : null;
  };
  const directCount = hasOutcomes
    ? normalizedOutcomes.filter((outcome) => outcome.form === "direct").length
    : (numericOrNull(direct) ?? 0);
  const couponCount = hasOutcomes
    ? normalizedOutcomes.filter((outcome) => outcome.form === "coupon").length
    : (numericOrNull(coupon) ?? 0);
  const knownCount = directCount + couponCount;
  const reportedTotal = numericOrNull(total);
  const unknownCount = numericOrNull(unknown) !== null
    ? numericOrNull(unknown)
    : (reportedTotal === null ? null : Math.max(0, reportedTotal - knownCount));

  return Object.freeze({
    id: String(id),
    sourceLabel: String(sourceLabel || "公开交付记录"),
    source: String(source || ""),
    sampleBoxes: Number.isFinite(Number(sampleBoxes)) && Number(sampleBoxes) > 0 ? Number(sampleBoxes) : null,
    boxCountType: String(boxCountType || "unknown"),
    outcomes: Object.freeze(normalizedOutcomes),
    direct: directCount,
    coupon: couponCount,
    knownCount,
    total: reportedTotal === null && exhaustive ? knownCount : reportedTotal,
    unknown: unknownCount,
    status: String(status),
    evidenceLevel: String(evidenceLevel),
    scope: String(scope || "unknown"),
    includeInPool: includeInPool !== false,
    statisticalRole: ["strict", "supplementary", "excluded"].includes(String(statisticalRole).toLowerCase())
      ? String(statisticalRole).toLowerCase()
      : includeInPool === false ? "excluded" : "strict",
    independenceGroup: String(independenceGroup || dedupeKey || id),
    exhaustive: Boolean(exhaustive),
    note: String(note || ""),
    dedupeKey: String(dedupeKey || id)
  });
};

// Only the explicitly listed rows below are used for the delivery estimator.
// Result sheets that merely omit the word Coupon stay visible in the source
// tab but are marked inferred and excluded from the strict pool.
window.BOX_DELIVERY_EVIDENCE = Object.freeze({
  travel: Object.freeze([
    deliveryEvidenceRecord({
      id: "travel-experiment-5171",
      sourceLabel: "独立玩家完整实验（5,171 箱）",
      source: "https://www.reddit.com/r/Warthunder/comments/1f8oqj2/the_great_lootbox_experiment_or_how_i_blew_300m/",
      sampleBoxes: 5171,
      outcomes: [],
      direct: 15,
      coupon: 3,
      status: "explicit",
      evidenceLevel: "complete-table",
      note: "原实验把 Vehicles 和 Vehicle Coupons 分开列出。",
      dedupeKey: "travel-experiment-5171"
    }),
    deliveryEvidenceRecord({
      id: "travel-comment-1000",
      sourceLabel: "官方活动页评论 · 玩家自报（约 1,000 箱）",
      source: "https://warthunder.com/en/news/9015-special-the-travel-suitcase-en",
      sampleBoxes: 1000,
      boxCountType: "approximate",
      direct: 3,
      coupon: 3,
      status: "reported-explicit",
      evidenceLevel: "player-report",
      note: "评论写出 3 activations、3 coupons；箱数为玩家自报估计。",
      dedupeKey: "travel-comment-1000"
    }),
    deliveryEvidenceRecord({
      id: "travel-comment-1030",
      sourceLabel: "官方活动页评论 · 玩家自报（约 1,030 箱）",
      source: "https://warthunder.com/en/news/9015-special-the-travel-suitcase-en",
      sampleBoxes: 1030,
      boxCountType: "approximate",
      direct: 4,
      coupon: 3,
      status: "reported-explicit",
      evidenceLevel: "player-report",
      note: "评论写出 4 activations、3 coupons；箱数为玩家自报估计。",
      dedupeKey: "travel-comment-1030"
    })
  ]),
  snow: Object.freeze([
    deliveryEvidenceRecord({
      id: "snow-result-5119",
      sourceLabel: "公开社区结果表 · Snow Globe（5,119 箱）",
      source: "https://docs.google.com/spreadsheets/d/1BFnxwzAg-pLtzqCF3jROYC8PZaka8EpxX8GDWvwTb5M/edit?usp=sharing",
      sampleBoxes: 5119,
      direct: 23,
      coupon: 0,
      status: "explicit",
      evidenceLevel: "complete-table",
      note: "表格分列为 Vehicle (activated on account) 23、Vehicle (coupon) 0。",
      dedupeKey: "snow-result-5119"
    })
  ]),
  snake: Object.freeze([
    deliveryEvidenceRecord({
      id: "snake-result-380",
      sourceLabel: "公开社区结果表 · Snake Box（380 箱）",
      source: "https://docs.google.com/spreadsheets/d/1BFnxwzAg-pLtzqCF3jROYC8PZaka8EpxX8GDWvwTb5M/edit?usp=sharing",
      sampleBoxes: 380,
      direct: 3,
      coupon: 0,
      status: "explicit",
      evidenceLevel: "complete-table",
      note: "表格分列为 Vehicle (activated on account) 3、Vehicle (coupon) 0。",
      dedupeKey: "snake-result-380"
    })
  ]),
  "infantry-2025": Object.freeze([
    deliveryEvidenceRecord({
      id: "infantry-long-run-12451",
      sourceLabel: "玩家长期记录（12,451 箱）",
      source: "https://www.reddit.com/r/Warthunder/comments/1jw8rkn/ive_opened_238_infantry_backpack_case_here_are/",
      sampleBoxes: 12451,
      direct: 27,
      coupon: 4,
      status: "explicit",
      evidenceLevel: "long-run-report",
      note: "长期记录明确区分 27 辆直接入库和 4 张载具兑换券。",
      dedupeKey: "infantry-long-run-12451"
    })
  ]),
  "watermelon-2025": Object.freeze([
    deliveryEvidenceRecord({
      id: "watermelon-forum-1095",
      sourceLabel: "玩家连续记录（1,095 箱）",
      source: "https://forum.warthunder.com/t/the-explosive-watermelon/255980/203",
      sampleBoxes: 1095,
      direct: 5,
      coupon: 2,
      status: "explicit",
      evidenceLevel: "player-report",
      note: "记录明确分为 5 次直接入库和 2 张兑换券。",
      dedupeKey: "watermelon-forum-1095"
    })
  ]),
  "cupcake-2025": Object.freeze([
    deliveryEvidenceRecord({
      id: "cupcake-chart-443",
      sourceLabel: "社区完整统计图（443 箱）",
      source: "https://www.reddit.com/r/Warthunder/comments/1qb37kt/ive_opened_443_festive_cupcake_case_here_are_the/",
      sampleBoxes: 443,
      direct: 1,
      coupon: 1,
      status: "explicit",
      evidenceLevel: "screen-confirmed",
      note: "统计图中明确出现 1 辆直接入库载具和 1 张载具兑换券。",
      dedupeKey: "cupcake-chart-443"
    })
  ]),
  "horseshoe-2026": Object.freeze([
    deliveryEvidenceRecord({
      id: "horseshoe-player-1000",
      sourceLabel: "玩家记录（约 1,000 袋）",
      source: "https://www.reddit.com/r/Warthunder/comments/1rsijgx/horse_shoe_cases_odds/",
      sampleBoxes: 1000,
      boxCountType: "approximate",
      direct: 2,
      coupon: 1,
      status: "reported-explicit",
      evidenceLevel: "player-report",
      note: "记录明确写出 2 辆活动载具和 1 张兑换券。",
      dedupeKey: "horseshoe-player-1000"
    })
  ]),
  "military-survival-2026": Object.freeze([
    deliveryEvidenceRecord({
      id: "military-chart-f4d-510",
      sourceLabel: "社区统计图 · F4D-1 结果画面",
      source: "https://www.reddit.com/r/Warthunder/comments/1vzt17y/i_have_opened_510_military_survival_kit_create/",
      sampleBoxes: 510,
      outcomes: [{ vehicle: "F4D-1", form: "direct", scope: "mixed-eligible" }],
      status: "screen-confirmed",
      evidenceLevel: "screen",
      exhaustive: false,
      scope: "mixed-eligible",
      statisticalRole: "supplementary",
      independenceGroup: "military-video-frame-f4d-510",
      note: "结果画面未显示 Coupon；这是一个已核验的直接入库事件，不代表整批 510 箱已完成交付拆分。",
      dedupeKey: "military-chart-f4d-510"
    }),
    deliveryEvidenceRecord({
      id: "military-video-pbm-2141",
      sourceLabel: "公开视频 · ThunderWar（2,141 箱标题覆盖）",
      source: "https://www.youtube.com/watch?v=WfBVrcdzd3s",
      sampleBoxes: 2141,
      boxCountType: "title-lower-bound",
      outcomes: [{ vehicle: "PBM-5A Mariner", form: "direct", scope: "mixed-eligible" }],
      status: "screen-confirmed",
      evidenceLevel: "video-frame",
      exhaustive: false,
      scope: "mixed-eligible",
      statisticalRole: "supplementary",
      independenceGroup: "military-video-thunderwar-2141",
      note: "画面确认 PBM-5A Mariner 未显示 Coupon；同视频的 Flying Dustbin 是装饰兑换券，已排除。",
      dedupeKey: "military-video-pbm-2141"
    }),
    deliveryEvidenceRecord({
      id: "military-video-fanatical-3400",
      sourceLabel: "公开视频 · Fanatical Freeman（约 3,400 箱标题覆盖）",
      source: "https://www.youtube.com/watch?v=8w19Np8hzkY",
      sampleBoxes: 3400,
      boxCountType: "title-lower-bound",
      outcomes: [
        { vehicle: "P-43A-1", form: "coupon", scope: "mixed-eligible" },
        { vehicle: "Maxim Gorky", form: "direct", scope: "mixed-eligible" },
        { vehicle: "F4D-1", form: "direct", scope: "mixed-eligible" },
        { vehicle: "BV 155 B-1", form: "direct", scope: "mixed-eligible" },
        { vehicle: "P-43A-1", form: "coupon", scope: "mixed-eligible" },
        { vehicle: "F7F-3", form: "direct", scope: "mixed-eligible" },
        { vehicle: "CT-CV 105HP", form: "direct", scope: "mixed-eligible" },
        { vehicle: "B7A2 (Homare 23)", form: "direct", scope: "mixed-eligible" }
      ],
      status: "transcript-confirmed",
      evidenceLevel: "video-transcript",
      exhaustive: false,
      scope: "mixed-eligible",
      statisticalRole: "strict",
      independenceGroup: "military-video-fanatical-3400",
      note: "自动字幕时间戳逐项核对：2 次 P-43A-1 明确为 Coupon；Maxim Gorky、F4D-1、BV 155 B-1、F7F-3、CT-CV 105HP、B7A2 明确说未获得 Coupon 或直接进入账户。视频中其他只报出载具名称、但未明确交付形态的结果不计入。",
      dedupeKey: "military-video-fanatical-3400"
    }),
    deliveryEvidenceRecord({
      id: "military-video-wujek-1166",
      sourceLabel: "公开视频 · wujek 2260（约 1,166 箱标题覆盖）",
      source: "https://www.youtube.com/watch?v=FI9APQ84UHY",
      sampleBoxes: 1166,
      boxCountType: "silver-spend-derived",
      outcomes: [
        { vehicle: "WZ141-1", form: "coupon", scope: "mixed-eligible" },
        { vehicle: "HMS Spey", form: "coupon", scope: "mixed-eligible" },
        { vehicle: "F-14A IRIAF", form: "coupon", scope: "mixed-eligible" }
      ],
      status: "transcript-confirmed",
      evidenceLevel: "video-transcript",
      exhaustive: false,
      scope: "mixed-eligible",
      statisticalRole: "strict",
      independenceGroup: "military-video-wujek-1166",
      note: "波兰语原始自动字幕逐项核对：8:34 明确说出 WZ 1411 兑换券；7:21 明确说出 HMS 系列舰船兑换券（字幕截断为 HMSP，本箱可出券舰船 HMS Renown / HMS Spey / IJN Haruna 均为混装，故不影响券库分流）；38:06 明确说出 F-14 兑换券并声明此前没有该机、券挂在仓库可售。玩家在 46:35 自述全片共获 9 张载具券，其中约 5 张未逐项报名，无法单独核验，不计入。已拥有的 Sd.Kfz.234/4、KV-IB、Buccaneer S.1、VL Myrsky II 均按重复折算 100 万银狮且无券，属重复转化，不用于混装分流；7:09 的 kupon na km rosyjski 无法确认是否载具，不计入。",
      dedupeKey: "military-video-wujek-1166"
    }),
    deliveryEvidenceRecord({
      id: "military-video-netis-1083",
      sourceLabel: "公开视频 · NETIS Play（约 1,083 箱标题覆盖）",
      source: "https://www.youtube.com/watch?v=enQG5eGnBWs",
      sampleBoxes: 1083,
      boxCountType: "silver-spend-derived",
      outcomes: [
        { vehicle: "I-29", form: "coupon", scope: "mixed-eligible" }
      ],
      status: "transcript-confirmed",
      evidenceLevel: "video-transcript",
      exhaustive: false,
      scope: "mixed-eligible",
      statisticalRole: "strict",
      independenceGroup: "military-video-netis-1083",
      note: "俄语原始自动字幕核对：6:58-7:07 逐项说出 И-29（I-29）兑换券。视频其余 coupon 提及为头像页与贴花券，不计入载具交付。",
      dedupeKey: "military-video-netis-1083"
    }),
    deliveryEvidenceRecord({
      id: "military-comment-500",
      sourceLabel: "官方活动页评论 · 玩家自报（约 500 箱）",
      source: "https://warthunder.com/en/news/10186-special-the-military-survival-kit-en",
      sampleBoxes: 500,
      boxCountType: "approximate",
      outcomes: [
        { vehicle: "AUBL/74 HVG", form: "direct", scope: "mixed-eligible" },
        { vehicle: "Su-25BM", form: "direct", scope: "mixed-eligible" },
        { vehicle: "SPz 12-3 LGS", form: "coupon", scope: "mixed-eligible" }
      ],
      status: "reported-explicit",
      evidenceLevel: "player-report",
      scope: "mixed-eligible",
      statisticalRole: "strict",
      independenceGroup: "military-official-comment-30m",
      note: "评论明确写出两次非 Coupon 载具和一张 SPz 12-3 LGS Coupon。箱数由约 3,000 万银狮折算。",
      dedupeKey: "military-comment-500"
    }),
    deliveryEvidenceRecord({
      id: "military-comment-250",
      sourceLabel: "官方活动页评论 · 玩家自报（约 250 箱）",
      source: "https://warthunder.com/en/news/10186-special-the-military-survival-kit-en",
      sampleBoxes: 250,
      boxCountType: "approximate",
      outcomes: [
        { vehicle: "SB-25J", form: "direct", scope: "mixed-eligible" },
        { vehicle: "AUBL/74 HVG", form: "coupon", scope: "mixed-eligible" }
      ],
      status: "reported-explicit",
      evidenceLevel: "player-report",
      scope: "mixed-eligible",
      statisticalRole: "strict",
      independenceGroup: "military-official-comment-15m",
      note: "玩家自报明确写出一张 AUBL/74 HVG 兑换券和一辆 Non Coupon 载具。箱数由约 1,500 万银狮折算。",
      dedupeKey: "military-comment-250"
    }),
    deliveryEvidenceRecord({
      id: "military-qpranger-600",
      sourceLabel: "官方论坛玩家记录 · qpranger（约 600 箱）",
      source: "https://forum.warthunder.com/t/the-military-survival-kit/349366",
      sampleBoxes: 600,
      boxCountType: "approximate",
      outcomes: [
        { vehicle: "Su-25BM", form: "direct", scope: "mixed-eligible" },
        { vehicle: "Pz.Sp.Wg.P204(f) KwK", form: "direct", scope: "direct-only" }
      ],
      status: "reported-explicit",
      evidenceLevel: "forum-report",
      scope: "mixed-eligible",
      statisticalRole: "strict",
      independenceGroup: "military-forum-qpranger-600",
      note: "记录写出两辆直接入库载具；Pz.Sp.Wg.P204(f) KwK 是官方注明的仅直接入库载具，因此不用于混合载具券率。",
      dedupeKey: "military-qpranger-600"
    }),
    deliveryEvidenceRecord({
      id: "military-waelse-800",
      sourceLabel: "官方论坛玩家记录 · Waelse（800 箱）",
      source: "https://forum.warthunder.com/t/the-military-survival-kit/349366",
      sampleBoxes: 800,
      outcomes: [
        { vehicle: "未提供名称 1", form: "direct", scope: "all-vehicle-results" },
        { vehicle: "未提供名称 2", form: "direct", scope: "all-vehicle-results" },
        { vehicle: "未提供名称 3", form: "coupon", scope: "all-vehicle-results" }
      ],
      status: "reported-explicit",
      evidenceLevel: "forum-report",
      scope: "all-vehicle-results",
      statisticalRole: "supplementary",
      independenceGroup: "military-forum-waelse-800",
      note: "玩家写出 800 箱、2 辆 on account、1 张 coupon；未提供载具名称，因此作为全载具交付参考，不直接驱动混合池。",
      dedupeKey: "military-waelse-800"
    }),
    deliveryEvidenceRecord({
      id: "military-packetloss-590",
      sourceLabel: "官方论坛玩家记录 · PacketlossRedux（约 590 箱）",
      source: "https://forum.warthunder.com/t/the-military-survival-kit/349366",
      sampleBoxes: 590,
      boxCountType: "approximate",
      direct: 2,
      coupon: 0,
      status: "partial",
      evidenceLevel: "forum-report",
      includeInPool: false,
      statisticalRole: "excluded",
      independenceGroup: "military-forum-packetloss-590",
      note: "记录明确提到 SB-25J 和 Pak Puma，但没有完整列出本批所有载具交付形态；只作补充证据。",
      dedupeKey: "military-packetloss-590"
    }),
    deliveryEvidenceRecord({
      id: "military-didact-a6m6c",
      sourceLabel: "官方论坛截图 · TheDidact99",
      source: "https://forum.warthunder.com/t/the-military-survival-kit/349366",
      outcomes: [{ vehicle: "A6M6c", form: "coupon", scope: "mixed-eligible" }],
      status: "screen-confirmed",
      evidenceLevel: "forum-image",
      includeInPool: false,
      statisticalRole: "excluded",
      independenceGroup: "military-forum-didact-cumulative",
      note: "截图确认 A6M6c Coupon，但没有同批箱数和完整载具结果，避免把累计记录当成独立样本。",
      dedupeKey: "military-didact-a6m6c"
    })
  ])
});

window.BOX_VIDEO_AUDITS = Object.freeze({
  "military-survival-2026": Object.freeze([
    Object.freeze({
      videoId: "WfBVrcdzd3s",
      status: "screen-confirmed",
      outcome: "PBM-5A Mariner · 直接入库",
      note: "画面未显示 Coupon；Flying Dustbin 为装饰券，不计入载具券统计。"
    }),
    Object.freeze({
      videoId: "P6uA-afYCOU",
      status: "vehicle-found-uncertain",
      outcome: "约 120 箱 · Chieftain",
      note: "字幕提到获得载具，但没有明确是兑换券还是直接入库。"
    }),
    Object.freeze({
      videoId: "FI9APQ84UHY",
      status: "transcript-confirmed",
      outcome: "WZ141-1 / HMS Spey(推定) / F-14A IRIAF · 兑换券",
      note: "波兰语字幕逐项核验 3 张载具券；玩家自述全片共 9 张载具券（其余未逐项报名，不计入）。已拥有载具一律折算 100 万银狮、无券。"
    }),
    Object.freeze({
      videoId: "enQG5eGnBWs",
      status: "transcript-confirmed",
      outcome: "I-29 · 兑换券",
      note: "俄语字幕核验 1 张 I-29 兑换券；其余为贴花/头像券。"
    }),
    Object.freeze({
      videoId: "W-9aA-B-fK4",
      status: "no-narration",
      outcome: "约 2,200 箱",
      note: "自动字幕几乎无语音（仅 [Music]），无法核验交付形态。"
    }),
    Object.freeze({
      videoId: "R9e-Q8NKakQ",
      status: "duplicate-converted-only",
      outcome: "约 333 箱 · F-14A IRIAF 重复折算 100 万银狮",
      note: "匈牙利语字幕明确 F-14 因已拥有折算 100 万银狮、无券；其余为贴花券与假设性表述，无逐项载具交付事件。"
    }),
    Object.freeze({
      videoId: "9KVKz8G_nMI",
      status: "collectibles-only",
      outcome: "约 833 箱",
      note: "波兰语字幕仅确认徽章/装饰兑换券，无载具交付事件。"
    }),
    Object.freeze({
      videoId: "Q1FsqAXfZTI",
      status: "insufficient",
      outcome: "约 1,250 箱",
      note: "字幕出现 coupon 惊呼，但没有载具名与明确交付表述。"
    }),
    Object.freeze({
      videoId: "q1NpLfcs9Vc",
      status: "duplicate-converted-only",
      outcome: "约 1,000 箱 · 4 辆载具全部重复折算 100 万银狮",
      note: "英语原声完整总结：Bong's P-38J-15、TOG II、MBR-2 M-34、Spitfire Mk IXc 均已拥有折算 100 万银狮；明确说 0 张载具兑换券，无逐项非重复交付事件。"
    }),
    Object.freeze({
      videoId: "BOZgOhOMEEI",
      status: "insufficient",
      outcome: "约 1,000 箱 · F11F-1 与 HMS Renown 形态不明",
      note: "俄语字幕：M1 卡宾/加兰德券为武器装饰，不计入；F11F-1 为其未拥有载具但券/库表述含混；结尾抱怨 60M SL 未获一张（载具）券，仅作方向性参考。"
    })
  ])
});
