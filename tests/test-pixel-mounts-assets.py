"""Check every packed mount/rider frame, alpha, hashes and genuine pose variants."""
from pathlib import Path
import hashlib
import json
import unittest
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[1]


class MountAssets(unittest.TestCase):
    def test_manifest_and_frames(self):
        manifest = json.loads((ROOT / 'assets/pixel-mounts/manifest.json').read_text(encoding='utf-8'))
        self.assertEqual(manifest['figureHeight'], 48)
        self.assertEqual(len(manifest['mounts']), 3)
        self.assertEqual(len(manifest['riders']), 9)
        for group in ['mounts', 'riders']:
            for name, entry in manifest[group].items():
                with self.subTest(group=group, name=name):
                    path = ROOT / entry['sheet']
                    self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(), entry['sha256'])
                    atlas = Image.open(path)
                    self.assertEqual(atlas.mode, 'RGBA')
                    self.assertEqual(atlas.size, (entry['columns']*128, entry['rows']*96))
                    minimum, maximum = atlas.getchannel('A').getextrema()
                    self.assertEqual(minimum, 0)
                    self.assertGreaterEqual(maximum, 250)
                    self.assertEqual(len(entry['frames']), entry['columns']*entry['rows'])
                    for i, frame in enumerate(entry['frames']):
                        with self.subTest(frame=i):
                            x,y,w,h = (frame[k] for k in ['x','y','width','height'])
                            self.assertGreater(w, 0)
                            self.assertGreater(h, 0)
                            self.assertLess(x%128+w, 128)
                            self.assertLess(y%96+h, 96)
                            self.assertEqual(y%96+h, 88)
                            self.assertEqual(frame['pivotY'], h)
                            self.assertTrue(atlas.crop((x,y,x+w,y+h)).getchannel('A').getbbox())
                            if group == 'riders':
                                self.assertEqual(h,48)
                    if group == 'riders':
                        # Dedicated seated and standing poses differ for every direction.
                        for col in range(4):
                            seated = atlas.crop((col*128,0,(col+1)*128,96))
                            standing = atlas.crop((col*128,96,(col+1)*128,192))
                            self.assertTrue(ImageChops.difference(seated,standing).getbbox())
                    else:
                        for row in range(4):
                            first = atlas.crop((128,row*96,256,(row+1)*96))
                            second = atlas.crop((256,row*96,384,(row+1)*96))
                            self.assertTrue(ImageChops.difference(first,second).getbbox())


if __name__ == '__main__':
    unittest.main(verbosity=2)
