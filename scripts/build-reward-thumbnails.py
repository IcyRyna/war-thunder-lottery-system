"""Build release-time thumbnails from unpacked War Thunder UI archives and the verified catalogue."""
import argparse
import csv
import hashlib
import io
import json
import subprocess
from collections import Counter
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from resvg_py import svg_to_bytes

ROOT = Path(__file__).resolve().parents[1] / "public"
ASSETS = ROOT / "assets"
OUTPUT = ASSETS / "thumbnails"
SIZE = (288, 192)
# The displayed country distinguishes these variants from similarly named units.
VARIANTS = {
    "vehicle|P-63A-10 (USSR)": "p-63a-10_ussr",
    "vehicle|P-63C-5 (USSR)": "p-63c-5_ussr",
    "vehicle|Phòng không T-34 (USSR)": "ussr_type_65_aa",
    "vehicle|Type 62 (USSR)": "ussr_type_62",
    "vehicle|Bf 109 F-4 (Italy)": "bf-109f-4_hungary",
}
OTHER = {
    "other|Pancakes": "images/avatar_frames/frame_pancakes",
    "other|Tank Football — Goalkeeper": "images/avatar_frames/frame_goalpost",
    "other|Tank Football — Watch the ball!": "images/profile_headers/profile_header_football",
    "other|XF5U": "images/profile_headers/profile_header_xf5u",
    "other|T-44 First Modification": "images/profile_headers/profile_header_t_44_po",
    "other|World War trophy (vehicle)": "images/chests/july_event_box2",
    "other|World War trophy (decoration)": "images/chests/july_event_box1",
}
SEASONAL_ART = {
    "survival-davy-crockett.png": "images/attachables/decor_davy_crockett",
    "survival-flashing-light.png": "images/attachables/decor_flashing_light",
    "survival-chinese-paratrooper.png": "images/avatars/cardicon_ch_special_forces",
    "survival-girl-scout.png": "images/avatars/cardicon_woman_scout",
    "survival-echidna-decal.png": None,
    "survival-harpy-decal.png": None,
}


def vehicle_paths():
    # The website merges the historic catalogue and the seasonal additions in this script.
    read = ("const window={}; require('node:vm').runInNewContext("
            "require('node:fs').readFileSync(process.argv[1],'utf8'),{window});"
            "process.stdout.write(JSON.stringify(window.VEHICLE_IMAGE_PATHS))")
    return json.loads(subprocess.check_output(["node", "-e", read, str(ROOT / "vehicle-images.js")]))


def seasonal_thumbnails(mapping, units, images, save):
    for name, asset in vehicle_paths().items():
        if asset not in mapping:
            key = VARIANTS.get("vehicle|" + name, Path(asset).stem)
            save(asset, packed_icon(units.get(key, ASSETS / asset)), "seasonal vehicle")
    for asset, source in SEASONAL_ART.items():
        path = images / (source + ".avif") if source else ASSETS / asset
        save(asset, packed_icon(path), "seasonal collectible")


def packed_icon(path):
    with Image.open(path) as original:
        return original.convert("RGBA")


def encode(image):
    bounds = image.getchannel("A").getbbox()
    if not bounds:
        raise ValueError("Empty artwork")
    image = image.crop(bounds)
    image.thumbnail(SIZE, Image.Resampling.LANCZOS)
    out = io.BytesIO()
    image.save(out, "WEBP", quality=87, method=5)
    return out.getvalue()


def icon_layer(canvas, skin, name, w, h, x=None, y=None):
    size = (round(canvas.width * w), round(canvas.height * h))
    if name.endswith(".svg"):
        image = Image.open(io.BytesIO(svg_to_bytes(svg_path=str(skin / name), width=size[0], height=size[1]))).convert("RGBA")
    else:
        image = packed_icon(skin / (name + ".avif"))
    image = image.resize(size, Image.Resampling.LANCZOS)
    pos = (round((canvas.width - size[0]) / 2 if x is None else canvas.width * x),
           round((canvas.height - size[1]) / 2 if y is None else canvas.height * y))
    canvas.alpha_composite(image, pos)


def square():
    return Image.new("RGBA", (256, 256))


def build_stage_labels(entries, config, lang, skin):
    units = {k.lower(): v for k, v in json.loads((config / "unittags.blk").read_bytes()).items()}
    shop_country = {}

    def index_shop(node, country):
        if isinstance(node, list):
            for value in node:
                index_shop(value, country)
        elif isinstance(node, dict):
            for key, value in node.items():
                if key.lower() in units:
                    shop_country[key.lower()] = country
                else:
                    index_shop(value, country)

    for country, tree in json.loads((config / "shop.blk").read_bytes()).items():
        if country.startswith("country_"):
            index_shop(tree, country)
    with (lang / "menu.csv").open(encoding="utf-8-sig", newline="") as f:
        rows = csv.reader(f, delimiter=";")
        zh = next(rows).index("<Chinese>")
        labels = {r[0]: r[zh].replace("\u200b", "") for r in rows if len(r) > zh and r[0].startswith("mainmenu/")}
    with (lang / "units.csv").open(encoding="utf-8-sig", newline="") as f:
        rows = csv.reader(f, delimiter=";")
        zh = next(rows).index("<Chinese>")
        shop_names = {r[0][:-5].lower(): r[zh].replace("\u200b", "").replace("\xa0", " ")
                      for r in rows if len(r) > zh and r[0].endswith("_shop")}
    basic = set(("fighter assault bomber tank light_tank medium_tank heavy_tank tank_destroyer spaa lbv mbv hbv "
                 "exoskeleton boat heavy_boat barge frigate ship destroyer light_cruiser heavy_cruiser battlecruiser "
                 "battleship submarine attack_helicopter utility_helicopter").split())
    dest = ASSETS / "stage-icons"
    dest.mkdir(exist_ok=True)
    (dest / "item_type_rp.svg").write_bytes((skin / "item_type_rp.svg").read_bytes())
    output = {}
    vehicles = {"vehicle|" + name: {"kind": "vehicle", "assetPath": path} for name, path in vehicle_paths().items()}
    for identity, entry in (vehicles | entries).items():
        if entry["kind"] != "vehicle":
            continue
        asset = entry["assetPath"]
        key = VARIANTS.get(identity, Path(asset).stem).lower()
        if identity == "vehicle|TKA-106":
            key = "ussr_g5_rct"
        tags = units[key]["tags"]
        country = shop_country.get(key) or next(t for t in tags if t.startswith("country_"))
        types = [t for t in tags if t.startswith("type_")]
        roles = [t for t in types if t[5:] not in basic or tags.get("visibleBaseTag")] or types[:1]
        role = labels["mainmenu/unit_type_separator"].join(labels["mainmenu/" + t] for t in roles)
        (dest / (country + ".svg")).write_bytes((skin / (country + ".svg")).read_bytes())
        for variant in [entry, *entry.get("boxAssets", {}).values()]:
            label = {"country": country, "role": role}
            # Country glyphs use the game's private font. The web caption draws the actual flag.
            if key in shop_names and identity != "vehicle|TKA-106":
                label["name"] = shop_names[key].lstrip("▀▂▃▄▅▆▇◔◐◑◕◄◊▐◢◥◓␗␠◡◘").strip()
            output[variant["assetPath"]] = label
    (ROOT / "vehicle-stage-labels.js").write_text(
        "// Generated from client unit tags, shop countries and Chinese localization.\n"
        + "window.VEHICLE_STAGE_LABELS = Object.freeze(" + json.dumps(output, ensure_ascii=False, sort_keys=True, indent=2)
        + ");\n", encoding="utf-8")


def booster(skin, kind, amount):
    # aces/config/gui.blk layered_icons and itemBooster._getMulIconCfg.
    card = square()
    icon_layer(card, skin, "items_booster_shape1", .82, .82)
    names = ["item_plus", *["item_num_" + c for c in amount], "item_percent"]
    widths = [.13] * (len(names) - 1) + [.18]
    x = (1 - sum(widths) + .025 * (len(names) - 1)) / 2
    for idx, (name, width) in enumerate(zip(names, widths)):
        height = .20 if name.startswith("item_num") else width
        y = (1 - height) / 2 + .017 * ((len(names) - 1) / 2 - idx)
        icon_layer(card, skin, name, width, height, x, y)
        x += width - .025
    icon_layer(card, skin, "items_booster_wp" if kind == "sl" else "items_booster_rp", .42, .42, .49, .50)
    return card


def wager(skin, mark, count, font_path):
    # The client positions the reward lion inside the background, while the
    # win-condition glyph is sized relative to the outer inventory slot.
    medal = Image.new("RGBA", (187, 228))
    icon_layer(medal, skin, "wager_background", 1, 1)
    icon_layer(medal, skin, "item_type_warpoints.svg", .431, .361, y=.23)
    slot = square()
    slot.alpha_composite(medal, (34, 14))
    font = ImageFont.truetype(font_path, 34)
    draw = ImageDraw.Draw(slot)
    label = str(count) if count else ""
    start = (slot.width - 44 - draw.textlength(label, font=font)) / 2
    if label:
        draw.text((start, 43), label, font=font, anchor="lm", fill="#63391c")
    x = (start + draw.textlength(label, font=font)) / slot.width
    icon_layer(slot, skin, mark, .17, .20, x, .055)
    return slot


def backup(skin, country=None):
    card = square()
    icon_layer(card, skin, "item_uni_spare", 1, 1)
    icon_layer(card, skin, "uni_spare_star", .36, .39, .28, .18)
    if country:
        icon_layer(card, skin, f"country_{country}.svg", .21, .14, 0, 0)
    return card


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("tex", "images", "atlases"):
        parser.add_argument("--" + name, required=True, type=Path, help=name + ".vromfs.bin_u directory")
    parser.add_argument("--font", default="arial.ttf", help="TrueType file for wager counts")
    parser.add_argument("--unit-config", type=Path, help="Client config containing unittags.blk and shop.blk")
    parser.add_argument("--lang", type=Path, help="Client localization directory containing menu.csv")
    parser.add_argument("--cache", type=Path, help="Optional game cache/webvromfs/httpCache for byte-identical catalogue art")
    args = parser.parse_args()
    cached = {}
    if args.cache and args.cache.is_dir():
        for file in args.cache.glob("*/*"):
            if file.is_file():
                cached[hashlib.sha256(file.read_bytes()).hexdigest()] = file
    skin = args.atlases / "gameuiskin"
    units = {p.stem: p for group in ("aircrafts", "tanks", "ships") for p in (args.tex / group).glob("*.avif")}
    if not units or not skin.is_dir() or not (args.images / "images/avatars").is_dir():
        parser.error("Unpack tex, images and atlases.vromfs.bin from the game's ui directory first")
    source = (ROOT / "reward-media-verified.js").read_text(encoding="utf-8")
    entries = json.loads(source[source.index("Object.freeze(") + 14:source.rindex(");")])["entries"]
    if bool(args.unit_config) != bool(args.lang):
        parser.error("--unit-config and --lang must be supplied together")
    if args.unit_config:
        build_stage_labels(entries, args.unit_config, args.lang, skin)
    mapping, origins = {}, Counter()
    OUTPUT.mkdir(exist_ok=True)

    def save(key, image, origin):
        data = encode(image)
        filename = hashlib.sha256(data).hexdigest()[:24] + ".webp"
        (OUTPUT / filename).write_bytes(data)
        mapping[key] = filename
        origins[origin] += 1

    def reward(identity, entry, seasonal=False):
        key = entry["assetPath"]
        if key in mapping:
            return
        stem = Path(key).stem
        kind = identity.partition("|")[0]
        client = None
        if not seasonal:
            if kind == "vehicle":
                client = units.get(VARIANTS.get(identity, stem))
            elif kind == "decoration":
                client = args.images / "images/attachables" / (stem + ".avif")
            elif kind == "profile":
                client = args.images / "images/avatars" / (stem + ".avif")
            elif identity in OTHER:
                client = args.images / (OTHER[identity] + ".avif")
        if client is None or not client.is_file():
            client = cached.get(entry["assetSha256"])
        original = ASSETS / key
        if not original.is_file() or hashlib.sha256(original.read_bytes()).hexdigest() != entry["assetSha256"]:
            raise ValueError(f"Catalogue asset failed verification: {key}")
        is_client = client is not None and client.is_file()
        save(key, packed_icon(client if is_client else original), ("client " if is_client else "catalogue ") + kind)

    for identity, entry in entries.items():
        reward(identity, entry)
        for variant in entry.get("boxAssets", {}).values():
            reward(identity, variant, True)
    seasonal_thumbnails(mapping, units, args.images, save)
    for path in (ASSETS / "boosters").glob("*.png"):
        kind, amount = path.stem.split("-")
        save("boosters/" + path.name, booster(skin, kind, amount), "client booster")
    standard = {"silver-lion-coin.png": "wp_coin",
                "silver-lion-items.png": "items_warpoints", "sl-1m-prize.png": "wp_1kk"}
    for key, name in standard.items():
        save(key, packed_icon(skin / (name + ".avif")), "client item")
    save("backups.png", backup(skin), "client backup")
    for country in ("britain", "france", "japan", "sweden"):
        save("backup/" + country, backup(skin, country), "client national backup")
    for path in (ASSETS / "official-orders").glob("items_orders_*.png"):
        if path.stem.endswith("_bg"):
            continue
        star = square()
        icon_layer(star, skin, "items_orders_bg", .8, .8)
        icon_layer(star, skin, path.stem, .385, .446)
        save("official-orders/" + path.name, star, "client order")
    for path in (ASSETS / "official-wagers").glob("wager_*.svg"):
        for count in ((5, 10) if path.stem == "wager_kills" else (0,)):
            key = "official-wagers/" + path.name + ("#" + str(count) if count else "")
            save(key, wager(skin, path.name, count, args.font), "client wager")
    # Sidebar thumbnails are independent from the full-size opening stage.
    for box in ("dragon-box-official", "toolbox-box", "travel-box", "snow-box", "snake-box",
                "infantry-box", "watermelon-icon", "cupcake-icon", "horseshoe-icon", "football-icon",
                "military-survival-kit"):
        image = packed_icon(ASSETS / (box + ".png"))
        image.thumbnail((112, 96), Image.Resampling.LANCZOS)
        save(box + ".png", image, "box selector")
    source = "// Generated by scripts/build-reward-thumbnails.py\nwindow.REWARD_THUMBNAILS = Object.freeze(" + json.dumps(mapping, ensure_ascii=False, indent=2, sort_keys=True) + ");\n"
    (ROOT / "reward-thumbnails.js").write_text(source, encoding="utf-8")
    print(dict(sorted(origins.items())))
    print(len(mapping), "mappings;", sum(p.stat().st_size for p in OUTPUT.iterdir()), "bytes")


if __name__ == "__main__":
    main()

