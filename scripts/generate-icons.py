#!/usr/bin/env python3
"""Generate PWA / favicon raster assets from the Awesome Temporary Root ghost.

Deterministic, dependency-light (Pillow only). The ghost silhouette, eyes and
hash cut-outs are drawn from the same geometry as
``docs/public/images/ghost-light.svg`` / ``ghost-dark.svg`` (128x128 viewBox)
so every raster stays visually consistent with the brand mark.

Usage:
    pip install pillow
    python3 scripts/generate-icons.py

Re-running the script overwrites the generated files in ``docs/public/``.
"""
from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "docs" / "public"

# Brand colors (match docs/.vitepress/theme/style.css tokens).
GHOST_DARK = (15, 23, 42, 255)      # #0f172a
GHOST_LIGHT = (248, 250, 252, 255)  # #f8fafc
BG_WHITE = (255, 255, 255, 255)     # #ffffff
BG_TEAL = (15, 118, 110, 255)       # #0f766e
BLACK = (0, 0, 0, 255)

SS = 8  # supersampling factor for antialiased edges


def _cubic(p0, p1, p2, p3, steps=24):
    pts = []
    for i in range(steps + 1):
        t = i / steps
        mt = 1 - t
        x = mt**3 * p0[0] + 3 * mt**2 * t * p1[0] + 3 * mt * t**2 * p2[0] + t**3 * p3[0]
        y = mt**3 * p0[1] + 3 * mt**2 * t * p1[1] + 3 * mt * t**2 * p2[1] + t**3 * p3[1]
        pts.append((x, y))
    return pts


def _quad(p0, p1, p2, steps=12):
    pts = []
    for i in range(steps + 1):
        t = i / steps
        mt = 1 - t
        x = mt**2 * p0[0] + 2 * mt * t * p1[0] + t**2 * p2[0]
        y = mt**2 * p0[1] + 2 * mt * t * p1[1] + t**2 * p2[1]
        pts.append((x, y))
    return pts


def ghost_outline():
    """Ghost silhouette outline in 128x128 viewBox coordinates.

    Mirrors: M16 112 V60 C16 33.5 37.5 12 64 12 S112 33.5 112 60 V112
    then four scallops q-12 10 -24 0 back to the start.
    """
    pts = [(16, 112), (16, 60)]
    pts += _cubic((16, 60), (16, 33.5), (37.5, 12), (64, 12))
    # S112 33.5 112 60: reflect control point across (64,12) -> (90.5, 12)
    pts += _cubic((64, 12), (90.5, 12), (112, 33.5), (112, 60))
    pts += [(112, 112)]
    x = 112
    while x > 16:
        pts += _quad((x, 112), (x - 12, 122), (x - 24, 112))
        x -= 24
    return pts


def draw_ghost(size, ghost_color, cutout_color, ghost_fraction=0.75):
    """Render the ghost centered on a transparent canvas of `size` px.

    `ghost_fraction` is the fraction of the canvas width occupied by the
    ghost's 96-unit body width (16..112 in viewBox units).
    """
    scale = size * ghost_fraction / 96.0
    # viewBox origin offset so the 128 box centers on the canvas.
    ox = size / 2 - 64 * scale
    oy = size / 2 - 64 * scale

    def tx(x, y):
        return (ox + x * scale, oy + y * scale)

    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    outline = [tx(x, y) for x, y in ghost_outline()]
    draw.polygon(outline, fill=ghost_color)

    def rect(x, y, w, h, r=0):
        x0, y0 = tx(x, y)
        x1, y1 = tx(x + w, y + h)
        if r:
            draw.rounded_rectangle([x0, y0, x1, y1], radius=r * scale, fill=cutout_color)
        else:
            draw.rectangle([x0, y0, x1, y1], fill=cutout_color)

    # Eyes
    rect(39, 45, 13, 19, r=6.5)
    rect(76, 45, 13, 19, r=6.5)
    # Hash: two vertical + two horizontal bars
    rect(58, 73, 5, 27)
    rect(65, 73, 5, 27)
    rect(52, 80, 24, 5)
    rect(52, 89, 24, 5)
    return img


def compose(size, background, ghost_color, ghost_fraction=0.75):
    """Opaque icon: background + ghost (cut-outs painted in background)."""
    base = Image.new("RGBA", (size, size), background)
    ghost = draw_ghost(size, ghost_color, background, ghost_fraction)
    base.alpha_composite(ghost)
    return base.convert("RGB")


def plate(size, ghost_fraction=0.64, radius_ratio=0.22, full_bleed=False):
    """Teal brand plate with a white ghost.

    Readable on light and dark launchers, browser tabs and Android's white
    legacy icon backdrop (the previous transparent / white variants could
    render white-on-white).
    """
    base = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(base)
    if full_bleed:
        draw.rectangle([0, 0, size - 1, size - 1], fill=BG_TEAL)
    else:
        draw.rounded_rectangle([0, 0, size - 1, size - 1], radius=round(size * radius_ratio), fill=BG_TEAL)
    base.alpha_composite(draw_ghost(size, GHOST_LIGHT, BG_TEAL, ghost_fraction))
    return base.convert("RGB") if full_bleed else base


def save(img, name):
    path = PUBLIC / name
    img.save(path)
    print(f"wrote {path.relative_to(ROOT)} ({img.size[0]}x{img.size[1]})")


def main():
    PUBLIC.mkdir(parents=True, exist_ok=True)

    # Regular ("any") PWA icons: rounded teal plate, white ghost. Opaque
    # artwork inside the plate so no launcher can draw it white-on-white.
    for size, name in [(192, "pwa-192x192.png"), (512, "pwa-512x512.png")]:
        save(plate(size, ghost_fraction=0.50), name)

    # Apple touch icon: full-bleed and opaque (iOS applies its own mask and
    # fills transparency with black).
    save(plate(180, ghost_fraction=0.52, full_bleed=True), "apple-touch-icon.png")

    # Maskable icons: opaque teal background, white ghost well inside the
    # safe zone. Android adaptive icons show only the middle ~2/3 of the
    # canvas (72dp of 108dp), so the ghost spans ~34% of the canvas width
    # (~38% height), about half the visible icon, leaving padding inside circle/squircle masks.
    for size, name in [(192, "maskable-192x192.png"), (512, "maskable-512x512.png")]:
        save(compose(size, BG_TEAL, GHOST_LIGHT, ghost_fraction=0.34), name)

    # Monochrome (Android themed icons): transparent, single-color ghost.
    save(draw_ghost(512, BLACK, (0, 0, 0, 0)), "pwa-monochrome-512x512.png")

    # Favicon PNGs and ICO: same plate, larger ghost for small-size legibility,
    # visible on both light and dark browser tabs.
    for size, name in [(16, "favicon-16x16.png"), (32, "favicon-32x32.png")]:
        save(plate(size, ghost_fraction=0.68, radius_ratio=0.22), name)
    frames = [plate(s, ghost_fraction=0.68, radius_ratio=0.22) for s in (16, 32, 48)]
    frames[-1].save(PUBLIC / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)],
                    append_images=frames[:-1])
    print("wrote docs/public/favicon.ico (16/32/48)")

    # Safari pinned-tab mask icon: single-color SVG (black ghost).
    outline = ghost_outline()
    d = f"M{outline[0][0]:g} {outline[0][1]:g}" + "".join(
        f"L{x:g} {y:g}" for x, y in outline[1:]) + "Z"
    # Eyes + hash as even-odd cut-outs.
    holes = (
        "M39 45h13v19H39zM76 45h13v19H76z"
        "M58 73h5v27h-5zM65 73h5v27h-5z"
        "M52 80h24v5H52zM52 89h24v5H52z"
    )
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">\n'
        f'  <path fill-rule="evenodd" fill="#000000" d="{d}{holes}"/>\n'
        "</svg>\n"
    )
    (PUBLIC / "safari-pinned-tab.svg").write_text(svg)
    print("wrote docs/public/safari-pinned-tab.svg")


if __name__ == "__main__":
    main()
