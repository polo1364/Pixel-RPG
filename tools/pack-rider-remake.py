"""Pack redrawn rider sprites (the class character as drawn on a mount) in the existing rider format.

Layout and anchoring are exactly what tools/pack-mounts.py produced, so pixel-mount-art.js needs no
change: 4 columns (down, left, right, up) x 2 rows (seated for animals, standing for the flying sword),
128x96 cells, every figure 48px tall and standing on y=88, centred on x=64. Only the riders in the
manifest are touched; the mounts themselves are left as they are.

  python tools/pack-rider-remake.py
"""
import hashlib
import importlib.util
import json
import pathlib
import shutil

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'art-source/actor-remake-v1/riders'
PREVIOUS = ROOT / 'art-source/actor-remake-v1/previous'
OUT = ROOT / 'assets/pixel-mounts'
IDS = ['guardian', 'berserker', 'shadow', 'dao', 'iron', 'sword', 'chain', 'spirit', 'cloud']
COLUMNS, ROWS, CELL_W, CELL_H, HEIGHT, BASE_Y = 4, 2, 128, 96, 48, 88
# The mounts themselves: 3 columns (still, stride A, stride B) x 4 rows (down, left, right, up).
MOUNT_SOURCE = ROOT / 'art-source/actor-remake-v1/mounts'
MOUNTS = ['horse', 'beast', 'sword']

spec = importlib.util.spec_from_file_location('pack_actor_remake', ROOT / 'tools/pack-actor-remake.py')
packer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(packer)


def main():
    PREVIOUS.mkdir(parents=True, exist_ok=True)
    manifest_path = OUT / 'manifest.json'
    if not (PREVIOUS / 'mounts-manifest.json').exists():
        shutil.copy2(manifest_path, PREVIOUS / 'mounts-manifest.json')
    manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
    for class_id in IDS:
        source = SOURCE / f'{class_id}.png'
        if not source.exists():
            print(f'skip {class_id}: not generated yet')
            continue
        cut = packer.figures(str(source), COLUMNS, ROWS)
        missing = [(r + 1, c + 1) for r in range(ROWS) for c in range(COLUMNS) if (r, c) not in cut]
        if missing:
            print(f'REJECTED {class_id}: no figure at row/column {missing}')
            continue
        name = f'{class_id}-rider.png'
        if not (PREVIOUS / name).exists():
            shutil.copy2(OUT / name, PREVIOUS / name)
        atlas, entries = Image.new('RGBA', (COLUMNS * CELL_W, ROWS * CELL_H)), []
        for index in range(COLUMNS * ROWS):
            figure = cut[(index // COLUMNS, index % COLUMNS)]
            width = max(1, round(figure.width * HEIGHT / figure.height))
            # Premultiplied resampling keeps transparent neighbours from darkening the edge.
            pose = figure.convert('RGBa').resize((width, HEIGHT), Image.LANCZOS).convert('RGBA')
            pose.putalpha(pose.getchannel('A').point(lambda v: 255 if v >= 112 else 0))
            x = (index % COLUMNS) * CELL_W + CELL_W // 2 - width // 2
            y = (index // COLUMNS) * CELL_H + BASE_Y - HEIGHT
            atlas.alpha_composite(pose, (x, y))
            entries.append({'x': x, 'y': y, 'width': width, 'height': HEIGHT, 'pivotX': width // 2, 'pivotY': HEIGHT})
        atlas.save(OUT / name)
        manifest['riders'][class_id] = {
            'sheet': f'assets/pixel-mounts/{name}', 'columns': COLUMNS, 'rows': ROWS, 'frames': entries,
            'sha256': hashlib.sha256((OUT / name).read_bytes()).hexdigest()}
        print(f'{class_id}: 8 poses, widest {max(e["width"] for e in entries)}px')
    for mount in MOUNTS:
        source = MOUNT_SOURCE / f'{mount}.png'
        if not source.exists():
            print(f'skip {mount}: not generated yet')
            continue
        cut = packer.figures(str(source), 3, 4)
        missing = [(r + 1, c + 1) for r in range(4) for c in range(3) if (r, c) not in cut]
        if missing:
            print(f'REJECTED {mount}: no figure at row/column {missing}')
            continue
        name = f'{mount}.png'
        if not (PREVIOUS / f'mount-{name}').exists():
            shutil.copy2(OUT / name, PREVIOUS / f'mount-{name}')
        poses = [cut[(index // 3, index % 3)] for index in range(12)]
        # One ratio for all twelve views, with the limits the original sheets used: the rider's seat
        # offsets in pixel-mount-art.js assume a mount of this size.
        ratio = min(104 / max(p.width for p in poses), 70 / max(p.height for p in poses))
        atlas, entries = Image.new('RGBA', (3 * CELL_W, 4 * CELL_H)), []
        for index, figure in enumerate(poses):
            width, height = max(1, round(figure.width * ratio)), max(1, round(figure.height * ratio))
            pose = figure.convert('RGBa').resize((width, height), Image.LANCZOS).convert('RGBA')
            pose.putalpha(pose.getchannel('A').point(lambda v: 255 if v >= 112 else 0))
            x = (index % 3) * CELL_W + CELL_W // 2 - width // 2
            y = (index // 3) * CELL_H + BASE_Y - height
            atlas.alpha_composite(pose, (x, y))
            entries.append({'x': x, 'y': y, 'width': width, 'height': height, 'pivotX': width // 2, 'pivotY': height})
        atlas.save(OUT / name)
        manifest['mounts'][mount] = {
            'sheet': f'assets/pixel-mounts/{name}', 'columns': 3, 'rows': 4, 'frames': entries,
            'sha256': hashlib.sha256((OUT / name).read_bytes()).hexdigest()}
        print(f'{mount}: 12 views, sizes ' + ' '.join(f'{e["width"]}x{e["height"]}' for e in entries[::3]))
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')


if __name__ == '__main__':
    main()
