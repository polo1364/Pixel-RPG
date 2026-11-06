"""Read alpha and record isolated actor source rectangles; never modify image pixels."""
import argparse
import json
from pathlib import Path
from PIL import Image

parser = argparse.ArgumentParser()
parser.add_argument('atlas')
parser.add_argument('columns', type=int)
parser.add_argument('rows', type=int)
parser.add_argument('output')
parser.add_argument('--merge-gap', type=int, default=6)
args = parser.parse_args()
image = Image.open(args.atlas).convert('RGBA')
alpha = image.getchannel('A').point(lambda value: 255 if value >= 128 else 0)
width, height = image.size
frames = []
for column in range(args.columns):
    left, right = round(column * width / args.columns), round((column + 1) * width / args.columns)
    strip = alpha.crop((left, 0, right, height))
    spans, start = [], None
    for y in range(height + 1):
        occupied = y < height and bool(strip.crop((0, y, strip.width, y + 1)).getbbox())
        if occupied and start is None:
            start = y
        if not occupied and start is not None:
            if spans and start - spans[-1][1] < args.merge_gap:
                spans[-1][1] = y
            else:
                spans.append([start, y])
            start = None
    spans = [span for span in spans if span[1] - span[0] > height / args.rows * .35]
    if len(spans) != args.rows:
        raise ValueError(f'column {column}: expected {args.rows} independent actors; observed {spans}')
    boundaries = [0] + [round((spans[i][1] + spans[i+1][0]) / 2) for i in range(args.rows-1)] + [height]
    for row in range(args.rows):
        top, bottom = boundaries[row:row+2]
        x0, y0, x1, y1 = alpha.crop((left, top, right, bottom)).getbbox()
        frames.append(dict(column=column, row=row, columns=args.columns, rows=args.rows,
            rect=dict(x=left/width, y=top/height, width=(right-left)/width, height=(bottom-top)/height),
            bounds=dict(x=(left+x0)/width, y=(top+y0)/height, width=(x1-x0)/width, height=(y1-y0)/height)))
frames.sort(key=lambda frame: frame['row'] * args.columns + frame['column'])
Path(args.output).write_text(json.dumps(dict(atlas=args.atlas.replace('\\','/'), size=[width,height], frames=frames), indent=2)+'\n', encoding='utf-8')
print(f'PASS {len(frames)} isolated actor rectangles: {args.atlas}')
