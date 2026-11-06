"""Slice generated equal-cell atlases; preserve alpha and create anchored game sprites."""
from pathlib import Path
import json
import hashlib
from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'art-source' / 'mounts'
OUT = ROOT / 'assets' / 'pixel-mounts'
IDS = ['guardian', 'berserker', 'shadow', 'dao', 'iron', 'sword', 'chain', 'spirit', 'cloud']


def frames(path, columns, rows):
    image = Image.open(path).convert('RGBA')
    alpha = np.asarray(image.getchannel('A')) >= 32
    # Generated atlases can have unequal padding. Slice at transparent gutters,
    # not assumed cell edges, so adjacent legs/hair are never clipped into a frame.
    def gutters(counts, count):
        cuts = [0]
        length = len(counts)
        for n in range(1, count):
            target = length * n / count
            low, high = round(target-length/count*.32), round(target+length/count*.32)
            gaps, start = [], None
            for i in range(max(0, low), min(length, high)):
                if counts[i] == 0 and start is None:
                    start = i
                if (counts[i] != 0 or i == min(length, high)-1) and start is not None:
                    if i-start >= 4:
                        gaps.append((start, i))
                    start = None
            if not gaps:
                raise ValueError(f'No transparent gutter {path.name}/{n}')
            gap = min(gaps, key=lambda g: abs((g[0]+g[1])/2-target))
            cuts.append(round((gap[0]+gap[1])/2))
        return cuts + [length]
    xs = gutters(alpha.sum(axis=0), columns)
    ys = gutters(alpha.sum(axis=1), rows)
    result = []
    for row in range(rows):
        for col in range(columns):
            cell = image.crop((xs[col], ys[row], xs[col+1], ys[row+1]))
            bounds = cell.getchannel('A').point(lambda a: 255 if a >= 32 else 0).getbbox()
            if not bounds:
                raise ValueError(f'Empty frame {path.name}/{row}/{col}')
            if bounds[0] <= 1 or bounds[1] <= 1 or bounds[2] >= cell.width - 1 or bounds[3] >= cell.height - 1:
                raise ValueError(f'Clipped frame {path.name}/{row}/{col}: {bounds}')
            result.append(cell.crop(bounds))
    return result


def pack(name, cells, columns, rows, target_height=None):
    atlas = Image.new('RGBA', (columns * 128, rows * 96))
    entries = []
    # Mount views have different orientation lengths; one ratio preserves animal anatomy.
    mount_ratio = min(104 / max(c.width for c in cells), 70 / max(c.height for c in cells))
    for i, cell in enumerate(cells):
        ratio = target_height / cell.height if target_height else mount_ratio
        width, height = max(1, round(cell.width * ratio)), max(1, round(cell.height * ratio))
        if width > 120 or height > 88:
            raise ValueError(f'Frame too large {name}/{i}: {width}x{height}')
        small = cell.resize((width, height), Image.Resampling.NEAREST)
        x, y = (i % columns) * 128 + 64 - width // 2, (i // columns) * 96 + 88 - height
        atlas.paste(small, (x, y))
        entries.append({'x':x, 'y':y, 'width':width, 'height':height, 'pivotX':width//2, 'pivotY':height})
    atlas.save(OUT / (name + '.png'))
    return {'sheet':f'assets/pixel-mounts/{name}.png', 'columns':columns, 'rows':rows,
            'frames':entries, 'sha256':hashlib.sha256((OUT / (name + '.png')).read_bytes()).hexdigest()}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {'version':1, 'directions':['down','left','right','up'], 'figureHeight':48, 'mounts':{}, 'riders':{}}
    for name in ['horse','beast','sword']:
        manifest['mounts'][name] = pack(name, frames(SOURCE / 'source' / (name + '.png'), 3, 4), 3, 4)
    for name in IDS:
        manifest['riders'][name] = pack(name + '-rider', frames(SOURCE / 'source' / (name + '-rider.png'), 4, 2), 4, 2, 48)
    (OUT / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
    # Small actual-scale contact sheet for reviewing full directions and poses.
    preview = Image.new('RGBA', (8*128, 9*96), '#d3ddcc')
    for row, name in enumerate(IDS):
        info = manifest['riders'][name]
        image = Image.open(OUT / (name + '-rider.png'))
        preview.alpha_composite(image, (0, row*96), (0, 0, 512, 96))
        preview.alpha_composite(image, (512, row*96), (0, 96, 512, 192))
    preview.save(SOURCE / 'rider-contact.png')
    print(f'Packed {len(manifest["mounts"])} mounts and {len(manifest["riders"])} rider atlases; 108 frames')


if __name__ == '__main__':
    main()
