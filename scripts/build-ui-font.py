"""Rebuild the self-hosted UI font from the documented Noto Sans SC source."""
import argparse
import hashlib
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

SOURCE_SHA256 = "a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da"
ROOT = Path(__file__).resolve().parent.parent


def collect_characters() -> set[int]:
    characters = set(range(32, 127))
    for first in range(0xA1, 0xF8):
        for second in range(0xA1, 0xFF):
            try:
                characters.update(map(ord, bytes((first, second)).decode("gb2312")))
            except UnicodeDecodeError:
                continue
    for directory in ("public", "server"):
        for file in (ROOT / directory).rglob("*"):
            if file.suffix in (".js", ".mjs", ".html", ".json", ".css"):
                characters.update(map(ord, file.read_text(encoding="utf-8-sig")))
    for start, stop in ((0xA0, 0x250), (0x400, 0x500), (0x2000, 0x2070)):
        characters.update(range(start, stop))
    return characters


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Original NotoSansSC[wght].ttf")
    args = parser.parse_args()
    if not args.source.is_file():
        parser.error("source font does not exist")
    if hashlib.sha256(args.source.read_bytes()).hexdigest() != SOURCE_SHA256:
        parser.error("source SHA-256 does not match the recorded font release")
    output = ROOT / "public/assets/fonts/noto-sans-sc-ui.woff2"
    with TTFont(args.source, recalcTimestamp=False) as font:
        options = subset.Options()
        options.flavor = "woff2"
        options.name_IDs = ["*"]
        options.name_legacy = True
        options.name_languages = ["*"]
        subsetter = subset.Subsetter(options=options)
        subsetter.populate(unicodes=collect_characters())
        subsetter.subset(font)
        # Subset before trimming the axis to retain valid lazy gvar mappings.
        instantiateVariableFont(font, {"wght": (400, 700)}, inplace=True)
        font.flavor = "woff2"
        output.parent.mkdir(parents=True, exist_ok=True)
        font.save(output)
        print(f"{len(font.getBestCmap())} characters, {output.stat().st_size} bytes: {output}")


if __name__ == "__main__":
    main()
