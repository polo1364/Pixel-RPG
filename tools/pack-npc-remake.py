"""Pack redrawn map NPCs into four-direction sheets and write the lookup the map renderer reads.

Groups come from tools/export-map-npcs.cjs (groups.json): six people per generated image, one person
per row, 8 columns (down, left, right, up: a standing and a stepping pose each). A group whose image
is missing or does not match the grid is skipped, so this can be re-run as art arrives.

  python tools/pack-npc-remake.py
"""
import importlib.util
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'art-source/actor-remake-v1/map-npcs'
OUT = ROOT / 'assets/pixel-npcs/sheets'

# Animals have one picture each (no atlas cell), so they are keyed by that picture alone.
ANIMALS = {
    'animal-01': ['cat', 'dog', 'hen', 'goat', 'crane', 'deer'],
    'animal-02': ['rabbit', 'wood-spirit', 'stone-beast', 'fox', 'spirit-fox', 'qilin'],
}


def pack_animals(source, count):
    """One scale per animal: a side view is longer than the front view, not a bigger animal.

    Returns the sheet and, per row, the packed height of the front standing pose. The renderer scales
    the whole row so that this pose reaches the animal's height on the map.
    """
    from PIL import Image
    cut = packer.figures(str(source), 8, 6)
    sheet, units = Image.new('RGBA', (8 * packer.CELL, count * packer.CELL)), []
    for row in range(count):
        poses = [cut.get((row, col)) for col in range(8)]
        if any(pose is None for pose in poses):
            raise SystemExit(f'{source}: row {row + 1} is missing a pose')
        scale = min(packer.BODY / max(p.height for p in poses), (packer.CELL - 2) / max(p.width for p in poses))
        for col, pose in enumerate(poses):
            size = (max(1, round(pose.width * scale)), max(1, round(pose.height * scale)))
            small = pose.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')
            small.putalpha(small.getchannel('A').point(lambda v: 255 if v >= 112 else 0))
            sheet.alpha_composite(small, (col * packer.CELL + packer.FOOT_X - size[0] // 2, row * packer.CELL + packer.FOOT_Y - size[1]))
            if col == 0:
                units.append(size[1])
    return sheet, units


spec = importlib.util.spec_from_file_location('pack_actor_remake', ROOT / 'tools/pack-actor-remake.py')
packer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(packer)


# Named residents who only appear in dialogue and shop panels (never on a map), by generated batch.
DIALOGUE_ONLY = {
    'batch-a': ['innkeeper', 'elder', 'herbalist', 'smith', 'trainer', 'treekeeper'],
    'batch-b': ['guide', 'merchant', 'curios-merchant', 'axing', 'azhao', 'baishuang'],
    'batch-c': ['chiheng', 'dugui', 'fanglan', 'lingyu', 'luoxuan', 'lusheng'],
    'batch-d': ['mengjian', 'qingwen', 'qisuan', 'wenmo', 'xiaoman'],
    'batch-e': ['xuanheng', 'yangong', 'yeqi', 'yuelie', 'zhouyuan'],
}
PORTRAITS = ROOT / 'assets/pixel-npcs/portraits'


def save_portraits(source, rows, name, keys, portraits):
    """The front standing pose of each row at full drawn size: the large picture shown in dialogue."""
    cut = packer.figures(str(source), 8, rows)
    for row, key in enumerate(keys):
        figure = cut.get((row, 0))
        if figure is None:
            continue
        figure = figure.copy()
        # Hard edge like the sprites; faint backdrop haze from the generator is dropped.
        solid = figure.getchannel('A').point(lambda v: 255 if v >= 128 else 0)
        figure.putalpha(solid)
        figure = figure.crop(solid.getbbox())
        figure.save(PORTRAITS / f'{name}-{row + 1}.png')
        portraits[key] = f'assets/pixel-npcs/portraits/{name}-{row + 1}.png'


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    PORTRAITS.mkdir(parents=True, exist_ok=True)
    groups = json.loads((SOURCE / 'groups.json').read_text(encoding='utf-8'))
    people, portraits, done, waiting, rejected = {}, {}, 0, [], []
    for name, residents in DIALOGUE_ONLY.items():
        source = ROOT / 'art-source/actor-remake-v1/npcs' / f'{name}.png'
        if source.exists():
            save_portraits(source, len(residents), name, [f'assets/pixel-npcs/{r}.png' for r in residents], portraits)
    for group in groups:
        source = SOURCE / f"{group['id']}.png"
        if not source.exists():
            waiting.append(group['id'])
            continue
        try:
            # The generator always draws six rows, even for a short last group.
            sheet, _ = packer.pack(str(source), 8, 6, take_rows=len(group['members']))
        except SystemExit as problem:
            rejected.append(f"{group['id']}: {problem}")
            continue
        sheet.save(OUT / f"{group['id']}.png")
        for row, member in enumerate(group['members']):
            people[member['key']] = {'sheet': f"assets/pixel-npcs/sheets/{group['id']}.png", 'row': row}
        save_portraits(source, 6, group['id'], [m['key'] for m in group['members']], portraits)
        done += 1
    for name, animals in ANIMALS.items():
        source = SOURCE / f'{name}.png'
        if not source.exists():
            waiting.append(name)
            continue
        try:
            sheet, units = pack_animals(source, len(animals))
        except SystemExit as problem:
            rejected.append(f'{name}: {problem}')
            continue
        sheet.save(OUT / f'{name}.png')
        for row, animal in enumerate(animals):
            people[f'assets/pixel-world/life/{animal}.png'] = {
                'sheet': f'assets/pixel-npcs/sheets/{name}.png', 'row': row, 'unit': units[row]}
        save_portraits(source, 6, name, [f'assets/pixel-world/life/{a}.png' for a in animals], portraits)
        done += 1
    data = {'version': 3, 'frameSize': packer.CELL, 'footX': packer.FOOT_X, 'footY': packer.FOOT_Y,
            'people': people, 'portraits': portraits}
    text = '// Generated by tools/pack-npc-remake.py. Residents drawn from four-direction sheets, keyed by "art#row,column" of their atlas cell.\n'
    text += '(function(root){root.PixelNpcSheets=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';})(window);\n'
    (ROOT / 'js/pixel-npc-sheets.js').write_text(text, encoding='utf-8')
    print(f'packed {done} groups, {len(people)} residents, {len(portraits)} dialogue portraits; waiting {len(waiting)}; rejected {len(rejected)}')
    for line in rejected:
        print('REJECTED', line)


if __name__ == '__main__':
    main()
