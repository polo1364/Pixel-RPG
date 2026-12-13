"""Pack a generated actor sheet (large cells on a regular grid) into the game's 64px walk sheet.

Every pose is cut out whole, scaled to the height the map draws at, and stood on the shared foot
line. Nothing is mirrored, redrawn or composited between poses.

  python tools/pack-actor-remake.py SOURCE.png OUT.png --cols 5 --rows 4 [--first-row 0] [--take-rows 4]
"""
import argparse
import sys
from collections import deque

from PIL import Image

CELL, FOOT_X, FOOT_Y = 64, 32, 56
# The map draws a 48px figure with a one-pixel outline on each side, so 46 source rows land 1:1.
BODY = 46


def components(alpha, width, height):
    """Label touching opaque pixels. Loose parts are gathered per cell afterwards, never across cells."""
    reach = 1
    seen = bytearray(width * height)
    blobs = []
    for start in range(width * height):
        if seen[start] or alpha[start] < 40:
            continue
        queue, pixels = deque([start]), []
        seen[start] = 1
        while queue:
            p = queue.popleft()
            pixels.append(p)
            px, py = p % width, p // width
            for ny in range(max(0, py - reach), min(height, py + reach + 1)):
                row = ny * width
                for nx in range(max(0, px - reach), min(width, px + reach + 1)):
                    q = row + nx
                    if not seen[q] and alpha[q] >= 40:
                        seen[q] = 1
                        queue.append(q)
        blobs.append(pixels)
    return blobs


def figures(source, cols, rows):
    """Every pose of a generated grid, cut out whole: {(row, column): RGBA image}."""
    image = Image.open(source).convert('RGBA')
    scale, boxes = locate(image, cols, rows)
    cut = {}
    for key, box in boxes.items():
        figure = image.crop((box[0] * scale, box[1] * scale, box[2] * scale, box[3] * scale))
        cut[key] = figure.crop(figure.getchannel('A').point(lambda v: 255 if v >= 40 else 0).getbbox())
    return cut


def locate(image, cols, rows):
    # Work at reduced size for labelling only; cut-outs come from the full image.
    scale = max(1, round(image.width / cols / 110))
    small = image.resize((image.width // scale, image.height // scale), Image.BOX)
    width, height = small.size
    alpha = small.getchannel('A').tobytes()
    cell_w, cell_h = width / cols, height / rows
    cells = {}
    for pixels in components(alpha, width, height):
        if len(pixels) < 6:
            continue  # stray specks
        xs = [p % width for p in pixels]
        ys = [p // width for p in pixels]
        col = min(cols - 1, int(sum(xs) / len(xs) / cell_w))
        row = min(rows - 1, int(sum(ys) / len(ys) / cell_h))
        cells.setdefault((row, col), []).append((len(pixels), [min(xs), min(ys), max(xs) + 1, max(ys) + 1]))
    boxes = {}
    for key, parts in cells.items():
        parts.sort(key=lambda part: -part[0])
        box = list(parts[0][1])
        # The body is the largest blob; floating charms and loose ribbons join it only when close by,
        # so a scrap of the neighbouring figure at the cell edge cannot stretch this pose.
        pending, grew = parts[1:], True
        while grew:
            grew = False
            for part in list(pending):
                other = part[1]
                gap_x = max(0, other[0] - box[2], box[0] - other[2])
                gap_y = max(0, other[1] - box[3], box[1] - other[3])
                if max(gap_x, gap_y) <= 10:
                    box = [min(box[0], other[0]), min(box[1], other[1]), max(box[2], other[2]), max(box[3], other[3])]
                    pending.remove(part); grew = True
        boxes[key] = box
    return scale, boxes


def pack(source, cols, rows, first_row=0, take_rows=None, out_cols=None):
    image = Image.open(source).convert('RGBA')
    scale, boxes = locate(image, cols, rows)
    take_rows = take_rows or rows - first_row
    out_cols = out_cols or cols
    sheet = Image.new('RGBA', (out_cols * CELL, take_rows * CELL))
    report = []
    for row in range(take_rows):
        for col in range(out_cols):
            box = boxes.get((row + first_row, col))
            if not box:
                raise SystemExit(f'{source}: no figure in row {row + first_row + 1}, column {col + 1}')
            figure = image.crop((box[0] * scale, box[1] * scale, box[2] * scale, box[3] * scale))
            figure = figure.crop(figure.getchannel('A').point(lambda v: 255 if v >= 40 else 0).getbbox())
            new_w = max(1, round(figure.width * BODY / figure.height))
            # Premultiplied resampling keeps transparent neighbours from darkening the edge.
            pose = figure.convert('RGBa').resize((new_w, BODY), Image.LANCZOS).convert('RGBA')
            hard = pose.getchannel('A').point(lambda v: 255 if v >= 112 else 0)
            pose.putalpha(hard)
            # Anchor on the torso band: stable between poses, unlike feet mid-stride or loose hair.
            band = hard.crop((0, round(BODY * .35), new_w, round(BODY * .75)))
            columns = [sum(1 for v in band.crop((x, 0, x + 1, band.height)).tobytes() if v) for x in range(new_w)]
            centre = sum(x * n for x, n in enumerate(columns)) / max(1, sum(columns))
            left = max(0, min(CELL - new_w, round(FOOT_X - centre)))
            if new_w > CELL:
                raise SystemExit(f'{source}: pose row {row + 1} column {col + 1} is {new_w}px wide, over one cell')
            sheet.alpha_composite(pose, (col * CELL + left, row * CELL + FOOT_Y - BODY))
            report.append((row, col, new_w, left))
    return sheet, report


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('source')
    parser.add_argument('out')
    parser.add_argument('--cols', type=int, default=5)
    parser.add_argument('--rows', type=int, default=4)
    parser.add_argument('--first-row', type=int, default=0)
    parser.add_argument('--take-rows', type=int, default=None)
    parser.add_argument('--out-cols', type=int, default=None)
    args = parser.parse_args()
    sheet, report = pack(args.source, args.cols, args.rows, args.first_row, args.take_rows, args.out_cols)
    sheet.save(args.out)
    widest = max(r[2] for r in report)
    print(f'{args.out}: {sheet.width}x{sheet.height}, {len(report)} poses, widest {widest}px')


if __name__ == '__main__':
    sys.exit(main())
