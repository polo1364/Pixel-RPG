"""Read generated RGBA pixels; emit frame metadata without editing the bitmap."""
import json
import sys
from pathlib import Path
from PIL import Image

settlement = sys.argv[1] if len(sys.argv) > 1 else 'village'
assert settlement in ['village', 'town', 'ore_stream', 'red_maple', 'lantern_ferry', 'listening_cloud', 'star_ford', 'returning_tide']
atlas = Path(f'assets/pixel-npcs/individual/{settlement}-services.png')
image = Image.open(atlas).convert('RGBA')
alpha = image.getchannel('A').point(lambda value: 255 if value >= 128 else 0)
width, height = image.size
frames = []
for column in range(3):
    left, right = round(column * width / 3), round((column + 1) * width / 3)
    strip = alpha.crop((left + 40, 0, right - 40, height))
    rows = [bool(strip.crop((0, y, strip.width, y + 1)).getbbox()) for y in range(height)]
    spans = []
    start = None
    for y, occupied in enumerate(rows + [False]):
        if occupied and start is None:
            start = y
        if not occupied and start is not None:
            spans.append([start, y])
            start = None
    merged = []
    for span in spans:
        if merged and span[0] - merged[-1][1] < 6:
            merged[-1][1] = span[1]
        else:
            merged.append(span)
    spans = [span for span in merged if span[1] - span[0] > 80]
    assert len(spans) == 3, (column, spans)
    boundaries = [0] + [round((spans[i][1] + spans[i + 1][0]) / 2) for i in range(2)] + [height]
    for row in range(3):
        top, bottom = boundaries[row], boundaries[row + 1]
        bounds = alpha.crop((left, top, right, bottom)).getbbox()
        assert bounds
        x0, y0, x1, y1 = bounds
        rect = dict(x=left / width, y=top / height, width=(right - left) / width, height=(bottom - top) / height)
        body = dict(x=(left + x0) / width, y=(top + y0) / height, width=(x1 - x0) / width, height=(y1 - y0) / height)
        frames.append(dict(column=column, row=row, columns=3, rows=3, rect=rect, bounds=body,
                           pixels=dict(source=[left, top, right, bottom], bounds=[left + x0, top + y0, left + x1, top + y1])))
frames.sort(key=lambda frame: frame['row'] * 3 + frame['column'])
document = dict(version=1, atlas=str(atlas).replace('\\', '/'), size=[width, height], mode=image.mode,
                alphaThreshold=128, method='Read-only per-column alpha clusters; irregular source bands keep complete heads and feet.', frames=frames)
Path(f'art-source/npc-overhaul/{settlement}-sprite-frames.json').write_text(json.dumps(document, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
print(json.dumps(dict(size=document['size'], frames=[frame['pixels'] for frame in frames])))
