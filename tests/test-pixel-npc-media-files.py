"""Read-only validation of registered NPC pixels and source/identity boundaries."""
import hashlib
import json
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parent.parent
people = json.loads((root/'art-source/npc-overhaul/people.json').read_text(encoding='utf8'))['people']
images, hashes, sources = {}, {}, set()
checks = 0
assert len(people) == 1386
for person in people:
    assert person['spriteStatus'] == 'ready', person['characterId']
    file = person.get('spriteAtlas') or person['sprite']
    if file not in images:
        image = Image.open(root/file)
        assert image.mode == 'RGBA', file
        images[file] = image
        assert image.getchannel('A').histogram()[0] > image.width*image.height*.1, file
        checks += 2
    image = images[file]
    frame = person.get('spriteFrame')
    if frame:
        rect, bounds = frame['rect'], frame['bounds']
        def pixels(part):
            return (round(part['x']*image.width), round(part['y']*image.height),
                    round((part['x']+part['width'])*image.width), round((part['y']+part['height'])*image.height))
        area, body = pixels(rect), pixels(bounds)
        assert 0 <= area[0] < area[2] <= image.width and 0 <= area[1] < area[3] <= image.height
        actual = image.getchannel('A').crop(area).point(lambda value: 255 if value >= 128 else 0).getbbox()
        assert actual and tuple(value + area[i%2] for i, value in enumerate(actual)) == body, person['characterId']
    else:
        area = (0,0,image.width,image.height)
        body = image.getchannel('A').point(lambda value: 255 if value >= 128 else 0).getbbox()
        assert body
    source = (file, area)
    assert source not in sources, f'reused frame: {person["characterId"]}'
    sources.add(source)
    rgba = np.array(image.crop(body))
    rgba[rgba[:,:,3] < 128] = 0  # Ignore invisible RGB when hashing; no image files are changed.
    digest = hashlib.sha256(rgba.tobytes()).hexdigest()
    assert digest not in hashes, f'duplicate visible pixels: {person["characterId"]} / {hashes.get(digest)}'
    hashes[digest] = person['characterId']
    checks += 5
output = root/'tmp/npc-overhaul-qa'
output.mkdir(parents=True,exist_ok=True)
report = dict(checks=checks,people=len(people),images=len(images),uniqueSourceFrames=len(sources),uniqueVisiblePixelHashes=len(hashes),voiceReady=sum(p['voiceStatus']=='ready' for p in people))
(output/'all-media-files.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
print('PASS',json.dumps(report))
