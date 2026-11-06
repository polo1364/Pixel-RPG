"""Audit generated atlas registrations and actual RGBA pixels without editing them."""
import json
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
jobs = json.loads((root / 'art-source/npc-overhaul/longform-middle-sprite-jobs.json').read_text(encoding='utf8'))
ready = json.loads((root / 'art-source/npc-overhaul/longform-middle-sprite-ready.json').read_text(encoding='utf8'))
assert len(jobs) == 9 and len(ready) == 288
expected = [character for job in jobs for character in job['characterIds']]
assert [record['characterId'] for record in ready] == expected
assert len(set(expected)) == 288
checks = 4
reports = []
for job in jobs:
    receipt = json.loads((root / f"art-source/npc-overhaul/{job['id']}-sprite-generation.json").read_text(encoding='utf8'))
    assert receipt['tool'] == 'built-in image_gen' and receipt['transparent_background']
    assert receipt['characterIds'] == job['characterIds']
    image = Image.open(root / job['atlas'])
    assert image.mode == 'RGBA'
    alpha = image.getchannel('A')
    transparent = alpha.histogram()[0] / (image.width * image.height)
    assert transparent > .5
    opaque = alpha.point(lambda value: 255 if value >= 128 else 0)
    checks += 4
    records = [record for record in ready if record['spriteAtlas'] == job['atlas']]
    assert len(records) == 32
    checks += 1
    for index, record in enumerate(records):
        frame = record['spriteFrame']
        assert frame['row'] == index // 4 and frame['column'] == index % 4
        assert frame['columns'] == 4 and frame['rows'] == 8
        rect, bounds = frame['rect'], frame['bounds']
        for part in [rect, bounds]:
            assert 0 <= part['x'] < 1 and 0 <= part['y'] < 1
            assert part['width'] > 0 and part['height'] > 0
            assert part['x'] + part['width'] <= 1 + 1e-9
            assert part['y'] + part['height'] <= 1 + 1e-9
        x, y = round(rect['x'] * image.width), round(rect['y'] * image.height)
        width, height = round(rect['width'] * image.width), round(rect['height'] * image.height)
        actual = opaque.crop((x, y, x + width, y + height)).getbbox()
        assert actual
        x0, y0, x1, y1 = actual
        assert (round(bounds['x'] * image.width), round(bounds['y'] * image.height),
                round(bounds['width'] * image.width), round(bounds['height'] * image.height)) == (x + x0, y + y0, x1 - x0, y1 - y0)
        assert x + x0 > 0 and y + y0 > 0 and x + x1 < image.width and y + y1 < image.height
        checks += 12
    reports.append(dict(id=job['id'], size=image.size, transparentFraction=transparent, people=len(records)))
(root / 'art-source/npc-overhaul/longform-middle-sprite-validation.json').write_text(json.dumps(dict(checks=checks, reports=reports), indent=2) + '\n', encoding='utf8')
print(f'PASS {checks} atlas metadata/pixel checks, 288 exact canonical people, 9 independent RGBA atlases')
