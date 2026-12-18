#!/usr/bin/env python3
"""Build 1200x630 JPEG link-preview cards from the existing studio photos.

Run from the repo root with Pillow installed: python3 scripts/build-social-images.py
The layout keeps the title and description readable in the platform's native
preview UI and adds only the language-neutral brand line to the image.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "public" / "assets"
OUTPUT = SOURCE / "social"
WIDTH, HEIGHT = 1200, 630
BAND_TOP = 486
PLUM = (69, 12, 46, 225)
CREAM = (249, 246, 242)
LILAC = (203, 177, 237)


def load_font(candidates, size):
    for path in candidates:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default(size=size)


SERIF = [
    "/System/Library/Fonts/NewYork.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
    "/Library/Fonts/Georgia.ttf",
]
SANS = [
    "/System/Library/Fonts/HelveticaNeue.ttc",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "Arial.ttf",
]


def build(name, vertical_center):
    source = Image.open(SOURCE / f"lash-laid-{name}.webp").convert("RGB")
    # The source photos are portrait; vertical_center picks the crop that keeps
    # the relevant hairline, eye or lash detail in the landscape preview.
    card = ImageOps.fit(
        source, (WIDTH, HEIGHT), method=Image.Resampling.LANCZOS,
        centering=(0.5, vertical_center)
    )
    overlay = Image.new("RGBA", card.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    draw.rectangle([0, BAND_TOP, WIDTH, HEIGHT], fill=PLUM)
    card = Image.alpha_composite(card.convert("RGBA"), overlay).convert("RGB")
    draw = ImageDraw.Draw(card)
    draw.text((55, BAND_TOP + 12), "Lash & Laid", font=load_font(SERIF, 58), fill=CREAM)
    draw.text((58, BAND_TOP + 90), "NEW CAIRO  ·  EGYPT", font=load_font(SANS, 21), fill=LILAC)
    draw.text((WIDTH - 55, BAND_TOP + 90), "lashandlaid.com", font=load_font(SANS, 21), fill=CREAM, anchor="ra")
    OUTPUT.mkdir(parents=True, exist_ok=True)
    target = OUTPUT / f"lash-laid-{name}-og.jpg"
    card.save(target, "JPEG", quality=84, optimize=True, progressive=True)
    size_kb = target.stat().st_size / 1024
    print(f"{target.relative_to(ROOT)}  {WIDTH}x{HEIGHT}  {size_kb:.0f} KB")


def main():
    cards = {
        "hero": 0.50,
        "frontal": 0.42,
        "hair": 0.72,
        "lashes": 0.50,
        "wig": 0.82,
    }
    for name, center in cards.items():
        build(name, center)


if __name__ == "__main__":
    main()
