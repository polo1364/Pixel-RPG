"""Draw the ink-jade UI skin from scratch: every frame is geometry and shading in this file.

Nothing is read from disk, so the output carries no third-party artwork.
Output: assets/ui/ink-jade/*.webp
Run: python tools/build_ink_jade_ui.py
"""
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/ui/ink-jade"
SS = 4  # shapes are drawn at this multiple, then reduced for clean edges
rng = np.random.default_rng(20261101)

GOLD = ((70, 46, 16), (150, 108, 44), (226, 190, 112), (255, 243, 200))
PALE_GOLD = ((58, 44, 22), (112, 90, 52), (176, 150, 96), (226, 208, 158))
DIM_GOLD = ((38, 34, 26), (72, 66, 52), (112, 104, 84), (150, 142, 118))
JADE_STONE = ((12, 58, 46), (34, 118, 94), (92, 196, 164), (226, 255, 244))
DARK_TRIM = ((30, 20, 8), (70, 48, 18), (112, 80, 34), (168, 130, 66))


class Canvas:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.rgb = np.zeros((h * SS, w * SS, 3), np.float32)
        self.a = np.zeros((h * SS, w * SS), np.float32)

    def mask(self):
        return Image.new("L", (self.w * SS, self.h * SS), 0)

    def over(self, rgb, alpha):
        alpha = np.asarray(alpha, np.float32)
        rgb = np.asarray(rgb, np.float32)
        if rgb.ndim == 1:
            rgb = rgb[None, None, :]
        out = alpha + self.a * (1 - alpha)
        safe = np.maximum(out, 1e-5)[..., None]
        self.rgb = (rgb * alpha[..., None] + self.rgb * (self.a * (1 - alpha))[..., None]) / safe
        self.a = out

    def clear(self, mask):
        self.a = self.a * (1 - to_array(mask))

    def image(self):
        """Reduce with premultiplied alpha so edges do not pick up a dark fringe."""
        size = (self.w, self.h)
        alpha = Image.fromarray(self.a, "F").resize(size, Image.BOX)
        channels = [Image.fromarray(self.rgb[..., c] * self.a, "F").resize(size, Image.BOX) for c in range(3)]
        a = np.asarray(alpha)
        rgb = np.stack([np.asarray(c) for c in channels], -1) / np.maximum(a, 1e-5)[..., None]
        return np.dstack([np.clip(rgb, 0, 255), np.clip(a * 255, 0, 255)]).astype(np.uint8)


def to_array(mask):
    return np.asarray(mask, np.float32) / 255


def scaled(points):
    return [(x * SS, y * SS) for x, y in points]


def octagon(c, inset, chamfer):
    i, x, y = inset, c.w - inset, c.h - inset
    m = c.mask()
    ImageDraw.Draw(m).polygon(scaled([(i + chamfer, i), (x - chamfer, i), (x, i + chamfer), (x, y - chamfer), (x - chamfer, y), (i + chamfer, y), (i, y - chamfer), (i, i + chamfer)]), fill=255)
    return m


def tab_shape(c, inset, top, bottom):
    i, x, y = inset, c.w - inset, c.h - inset
    m = c.mask()
    ImageDraw.Draw(m).polygon(scaled([(i + top, i), (x - top, i), (x, i + top), (x, y - bottom), (x - bottom, y), (i + bottom, y), (i, y - bottom), (i, i + top)]), fill=255)
    return m


def subtract(a, b):
    return Image.fromarray(np.clip(np.asarray(a, np.int16) - np.asarray(b, np.int16), 0, 255).astype(np.uint8), "L")


def metal(c, mask, ramp, relief=3.2, alpha=1.0, sheen=.12):
    """Light raised shapes from the upper left and map the result through a metal ramp."""
    a = to_array(mask)
    height = to_array(mask.filter(ImageFilter.GaussianBlur(relief * SS / 2.4)))
    gy, gx = np.gradient(height)
    light = -(gx * .62 + gy * .78) * relief * SS * 1.6
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w]
    bands = np.sin((xx + yy * 1.4) / (w + h) * 18) * sheen
    t = np.clip(.5 + light + bands, 0, 1) * 3
    stops = np.array(ramp, np.float32)
    low = np.minimum(t.astype(int), 2)
    f = (t - low)[..., None]
    c.over(stops[low] * (1 - f) + stops[low + 1] * f, a * alpha)


def lacquer(c, mask, top, bottom, grain=1.6, bevel=True):
    a = to_array(mask)
    rows = np.flatnonzero(a.max(axis=1) > 0)
    if not len(rows):
        return
    y0, y1 = rows[0], rows[-1]
    t = np.clip((np.arange(a.shape[0]) - y0) / max(1, y1 - y0), 0, 1)[:, None, None]
    paint = np.array(top, np.float32) * (1 - t) + np.array(bottom, np.float32) * t
    paint = np.broadcast_to(paint, (*a.shape, 3)).copy()
    paint += rng.normal(0, grain, a.shape)[..., None]
    if bevel:  # a lit lip along the top, a soft shadow along the bottom
        edge = 2.2 * SS
        lit = np.clip(1 - (np.arange(a.shape[0]) - y0) / edge, 0, 1)[:, None, None]
        low = np.clip(1 - (y1 - np.arange(a.shape[0])) / (edge * 1.6), 0, 1)[:, None, None]
        paint = paint * (1 - lit * .3) + np.array([255, 244, 214], np.float32) * lit * .3
        paint *= 1 - low * .34
    c.over(np.clip(paint, 0, 255), a)


def strokes(c, lines, width):
    m = c.mask()
    d = ImageDraw.Draw(m)
    for line in lines:
        d.line(scaled(line), fill=255, width=max(1, round(width * SS)), joint="curve")
        for x, y in (line[0], line[-1]):
            r = width * SS / 2
            d.ellipse((x * SS - r, y * SS - r, x * SS + r, y * SS + r), fill=255)
    return m


def fill_polys(c, polys):
    m = c.mask()
    d = ImageDraw.Draw(m)
    for p in polys:
        d.polygon(scaled(p), fill=255)
    return m


def four(c, points):
    """One top-left drawing, mirrored into all four corners."""
    w, h = c.w, c.h
    return [
        points,
        [(w - x, y) for x, y in points],
        [(x, h - y) for x, y in points],
        [(w - x, h - y) for x, y in points],
    ]


def curl(cx, cy, r, start, turns, direction=1, steps=44):
    """A cloud scroll: a spiral winding in on itself."""
    pts = []
    for i in range(steps + 1):
        t = i / steps
        a = start + direction * t * turns * math.tau
        rr = r * (1 - .82 * t)
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
    return pts


def lozenge(x, y, rx, ry):
    return [(x, y - ry), (x + rx, y), (x, y + ry), (x - rx, y)]


def gem(c, polys, relief=1.6):
    m = fill_polys(c, polys)
    # a dark seat first, so the stone reads against gold
    seat = to_array(m.filter(ImageFilter.MaxFilter(2 * SS + 1)))
    c.over((20, 14, 6), seat * .85)
    metal(c, m, JADE_STONE, relief=relief, sheen=.04)


def rim(c, outer, inner, ramp=GOLD, relief=2.4):
    metal(c, subtract(outer, inner), ramp, relief=relief)


def hairline(c, shape, a, b, *args, ramp=PALE_GOLD, alpha=.7):
    metal(c, subtract(shape(c, a, *args), shape(c, b, *args)), ramp, relief=1, alpha=alpha)


def save(c, name):
    Image.fromarray(c.image(), "RGBA").save(OUT / f"{name}.webp", lossless=True, method=6)


# Lacquer paints, top then bottom of the face.
INK = ((48, 62, 54), (24, 33, 28))
INK_HOVER = ((64, 86, 74), (34, 47, 40))
INK_PRESS = ((18, 25, 21), (36, 47, 40))
INK_OFF = ((30, 34, 32), (22, 26, 24))
JADE = ((64, 142, 118), (30, 84, 70))
JADE_HOVER = ((78, 164, 138), (38, 102, 85))
GOLD_FACE = ((244, 220, 156), (178, 138, 66))
GOLD_FACE_HOVER = ((254, 234, 180), (200, 160, 86))
GOLD_FACE_PRESS = ((168, 130, 62), (218, 186, 116))
WELL = ((12, 17, 15), (22, 29, 25))
CARD = ((40, 51, 45), (25, 33, 29))
TILE_ON = ((58, 134, 112), (28, 78, 65))
SLOT_ON = ((46, 110, 92), (22, 60, 50))


def button(name, face, ramp=GOLD, gold_face=False):
    c = Canvas(360, 96)
    outer, inner = octagon(c, 4, 20), octagon(c, 13, 16)
    lacquer(c, outer, *face)
    rim(c, outer, inner, ramp, relief=3)
    hairline(c, octagon, 17, 19, 14, ramp=DARK_TRIM if gold_face else PALE_GOLD, alpha=.75 if gold_face else .45)
    # little studs where the rim turns, inside the fixed corner slices only
    metal(c, fill_polys(c, sum((four(c, lozenge(19, 19, 4, 4)) for _ in [0]), [])), ramp, relief=1.4)
    save(c, name)


def tab(name, face, ramp=GOLD):
    c = Canvas(260, 72)
    outer, inner = tab_shape(c, 4, 20, 8), tab_shape(c, 12, 16, 6)
    lacquer(c, outer, *face)
    rim(c, outer, inner, ramp, relief=2.6)
    save(c, name)


def tile(name, face, ramp=GOLD, gemmed=False):
    c = Canvas(96, 96)
    outer, inner = octagon(c, 3, 13), octagon(c, 10, 10)
    lacquer(c, outer, *face, bevel=False)
    rim(c, outer, inner, ramp, relief=2.2)
    if gemmed:
        gem(c, four(c, lozenge(13, 13, 3.4, 3.4)), relief=1)
    save(c, name)


def corner_fret(c, reach=30):
    """回紋: a square-wound fret bracket hugging the corner."""
    lines = []
    for mirrored in four(c, [(13, reach), (13, 13), (reach, 13)]):
        lines.append(mirrored)
    for mirrored in four(c, [(19, reach - 7), (19, 19), (reach - 7, 19), (reach - 7, 25), (25, 25)]):
        lines.append(mirrored)
    return strokes(c, lines, 2.2)


def edge_flourish(c, start, end, y=12.5, thick=2.2):
    """Tapered gold running out along the rim from each corner, staying in the fixed corner slice."""
    polys = []
    for p in (
        [(start, y - thick), (end, y), (start, y + thick)],
        [(y - thick, start), (y, end), (y + thick, start)],
    ):
        polys += four(c, p)
    return fill_polys(c, polys)


def window():
    c = Canvas(192, 192)
    outer, inner = octagon(c, 3, 14), octagon(c, 9, 11)
    rim(c, outer, inner, relief=2.6)
    hairline(c, octagon, 11, 12, 10, alpha=.55)
    metal(c, corner_fret(c), GOLD, relief=1.6)
    metal(c, edge_flourish(c, 28, 58), PALE_GOLD, relief=1)
    gem(c, four(c, lozenge(25, 25, 3.6, 3.6)), relief=1.1)
    save(c, "window")


def dialogue():
    c = Canvas(256, 160)
    outer, inner = octagon(c, 3, 14), octagon(c, 9, 11)
    rim(c, outer, inner, relief=2.6)
    hairline(c, octagon, 11, 12, 10, alpha=.55)
    lines = []
    for corner in four(c, curl(25, 25, 12, math.pi * 1.25, 1.5)):
        lines.append(corner)
    for corner in four(c, curl(41, 16, 6, math.pi, 1.2, -1, 28)):
        lines.append(corner)
    for corner in four(c, curl(16, 41, 6, math.pi * 1.5, 1.2, 1, 28)):
        lines.append(corner)
    metal(c, strokes(c, lines, 2), GOLD, relief=1.5)
    metal(c, edge_flourish(c, 46, 56), PALE_GOLD, relief=1)
    gem(c, four(c, lozenge(13.5, 13.5, 3, 3)), relief=1)
    save(c, "dialogue")


def panel():
    c = Canvas(192, 192)
    outer, inner = octagon(c, 3, 20), octagon(c, 10, 16)
    lacquer(c, outer, (28, 36, 32), (17, 23, 20), grain=1.1, bevel=False)
    rim(c, outer, inner, relief=2.6)
    hairline(c, octagon, 15, 17, 14, alpha=.45)
    metal(c, strokes(c, four(c, [(23, 36), (23, 23), (36, 23)]), 3), GOLD, relief=1.6)
    gem(c, four(c, lozenge(16, 16, 4, 4)), relief=1.2)
    save(c, "panel")


def divider():
    """Displayed at 560x32; drawn at twice that so it stays sharp."""
    c = Canvas(1120, 64)
    cx, cy = c.w / 2, c.h / 2
    polys = []
    for s in (-1, 1):
        polys.append([(cx + s * 52, cy - 2.4), (cx + s * 540, cy), (cx + s * 52, cy + 2.4)])
    metal(c, fill_polys(c, polys), GOLD, relief=1.2)
    lines = []
    for s in (-1, 1):
        lines.append(curl(cx + s * 40, cy - 3, 11, math.pi / 2 if s > 0 else math.pi / 2, 1.3, -s))
        lines.append(curl(cx + s * 22, cy + 8, 7, -math.pi / 2, 1.1, s, 30))
        lines.append([(cx + s * 16, cy), (cx + s * 40, cy + 9), (cx + s * 62, cy + 3)])
    metal(c, strokes(c, lines, 2.6), GOLD, relief=1.5)
    gem(c, [lozenge(cx, cy, 15, 15)], relief=2.6)
    for s in (-1, 1):
        for x, r in ((190, 5), (330, 3.6)):
            metal(c, fill_polys(c, [lozenge(cx + s * x, cy, r * 1.6, r)]), GOLD, relief=1.2)
    save(c, "divider")


def fractal(h, w, base, octaves=5, seed=1):
    g = np.random.default_rng(seed)
    out = np.zeros((h, w))
    amp = 1.0
    for i in range(octaves):
        cells = (max(2, base[0] * 2 ** i), max(2, base[1] * 2 ** i))
        layer = Image.fromarray((g.random(cells) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        out += np.asarray(layer, float) / 255 * amp
        amp *= .5
    return (out - out.min()) / (out.max() - out.min())


def ridge(w, seed, base, spread):
    g = np.random.default_rng(seed)
    points = g.random(9)
    line = np.interp(np.linspace(0, 8, w), np.arange(9), points)
    detail = np.interp(np.linspace(0, 40, w), np.arange(41), g.random(41))
    fine = np.interp(np.linspace(0, 160, w), np.arange(161), g.random(161))
    return base + (line - .5) * spread + (detail - .5) * spread * .34 + (fine - .5) * spread * .1


def backdrop(w=1180, h=760):
    """Ink wash: faint mist, three receding ridgelines, darker at the rim."""
    mist = fractal(h, w, (3, 5), seed=3)
    y = np.linspace(0, 1, h)[:, None, None]
    canvas = np.zeros((h, w, 3))
    canvas[...] = (22, 30, 26)
    canvas += ((1 - y) * 7 + mist[..., None] * 9) * np.array([.72, 1, .9])
    for seed, base, spread, shade, fade in [(11, .62, .2, (28, 40, 34), .55), (12, .74, .2, (22, 32, 27), .75), (13, .87, .16, (17, 24, 21), 1)]:
        top = ridge(w, seed, base, spread) * h
        rows = np.arange(h)[:, None]
        land = np.clip((rows - top[None, :]) / 3, 0, 1)
        wash = np.clip(1 - (rows - top[None, :]) / (h * .3), .25, 1) * fade
        for c in range(3):
            canvas[..., c] = canvas[..., c] * (1 - land * wash) + shade[c] * land * wash
    xx = np.linspace(-1, 1, w)[None, :]
    yy = np.linspace(-1, 1, h)[:, None]
    canvas *= np.clip(1.08 - .34 * (xx ** 2 + yy ** 2), .55, 1)[..., None]
    canvas += rng.normal(0, 1.1, (h, w))[..., None]
    Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8), "RGB").save(OUT / "backdrop.webp", quality=84, method=6)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, face, ramp, gold_face in [
        ("btn", INK, GOLD, False),
        ("btn-hover", INK_HOVER, GOLD, False),
        ("btn-press", INK_PRESS, PALE_GOLD, False),
        ("btn-off", INK_OFF, DIM_GOLD, False),
        ("btn-on", JADE, GOLD, False),
        ("btn-on-hover", JADE_HOVER, GOLD, False),
        ("btn-gold", GOLD_FACE, DARK_TRIM, True),
        ("btn-gold-hover", GOLD_FACE_HOVER, DARK_TRIM, True),
        ("btn-gold-press", GOLD_FACE_PRESS, DARK_TRIM, True),
    ]:
        button(name, face, ramp, gold_face)
    for name, face, ramp in [
        ("tab", INK, PALE_GOLD),
        ("tab-hover", INK_HOVER, GOLD),
        ("tab-on", JADE, GOLD),
        ("tab-off", INK_OFF, DIM_GOLD),
    ]:
        tab(name, face, ramp)
    for name, face, ramp, gemmed in [
        ("slot", WELL, PALE_GOLD, False),
        ("slot-hover", ((30, 42, 36), (21, 29, 25)), GOLD, False),
        ("slot-on", SLOT_ON, GOLD, True),
        ("tile", CARD, PALE_GOLD, False),
        ("tile-hover", INK_HOVER, GOLD, False),
        ("tile-on", TILE_ON, GOLD, True),
    ]:
        tile(name, face, ramp, gemmed)
    window()
    dialogue()
    panel()
    divider()
    backdrop()
    (OUT / "NOTICE.md").write_text(
        "# 墨玉鎏金 UI 素材\n\n"
        "全部由 `tools/build_ink_jade_ui.py` 以程式從零繪製，不讀取任何外部圖檔，不含第三方素材。\n",
        encoding="utf8",
    )


if __name__ == "__main__":
    main()
