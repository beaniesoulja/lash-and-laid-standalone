#!/usr/bin/env python3
"""Convert the Frontal or Closure guide PNGs to same-size WebP images.

Run from the repo root with Pillow installed: python3 scripts/build-guide-images.py
The original PNGs stay in place as the source/backup. The website references
the WebP copies, which cut the guide transfer from about 5.1 MB to about 390 KB.
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
GUIDE = ROOT / "public" / "assets" / "frontal-closure-guide"


def main():
    for source in sorted(GUIDE.glob("*.png")):
        target = source.with_suffix(".webp")
        with Image.open(source) as image:
            image.save(target, "WEBP", quality=82, method=6)
        print(f"{target.name}: {source.stat().st_size // 1024} KB -> {target.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
