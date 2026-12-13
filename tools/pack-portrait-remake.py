"""Fit redrawn class portraits into the sizes the game already uses.

Each class keeps the pixel dimensions of its previous creation portrait and of the 160x192 HUD portrait,
so layouts and the creation-portraits manifest stay valid. The old files are kept under
art-source/actor-remake-v1/previous/ the first time a class is replaced.

  python tools/pack-portrait-remake.py
"""
import pathlib
import shutil

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'art-source/actor-remake-v1/portraits'
PREVIOUS = ROOT / 'art-source/actor-remake-v1/previous'
ASSETS = ROOT / 'assets/pixel-characters'
IDS = ['guardian', 'berserker', 'shadow', 'dao', 'iron', 'sword', 'chain', 'spirit', 'cloud']
PADDING = 4


def cut_out(path):
    """The figure alone: faint backdrop haze from the generator is dropped, edges are hard like the sprites."""
    image = Image.open(path).convert('RGBA')
    solid = image.getchannel('A').point(lambda v: 255 if v >= 128 else 0)
    image.putalpha(solid)
    return image.crop(solid.getbbox())


def fit(figure, width, height):
    room_w, room_h = width - PADDING * 2, height - PADDING * 2
    scale = min(room_w / figure.width, room_h / figure.height)
    size = (max(1, round(figure.width * scale)), max(1, round(figure.height * scale)))
    # Premultiplied resampling keeps transparent neighbours from darkening the edge.
    small = figure.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')
    small.putalpha(small.getchannel('A').point(lambda v: 255 if v >= 128 else 0))
    canvas = Image.new('RGBA', (width, height))
    # Centred, standing on the bottom padding line like the previous portraits.
    canvas.alpha_composite(small, ((width - size[0]) // 2, height - PADDING - size[1]))
    return canvas


def main():
    PREVIOUS.mkdir(parents=True, exist_ok=True)
    for class_id in IDS:
        source = SOURCE / f'{class_id}.png'
        if not source.exists():
            print(f'skip {class_id}: not generated yet')
            continue
        figure = cut_out(source)
        for kind in ('creation', 'portrait'):
            target, kept = ASSETS / f'{class_id}-{kind}.png', PREVIOUS / f'{class_id}-{kind}.png'
            if not kept.exists():
                shutil.copy2(target, kept)
            # Sizes always come from the kept original, so re-running never drifts.
            width, height = Image.open(kept).size
            fit(figure, width, height).save(target)
        print(f'{class_id}: figure {figure.width}x{figure.height} fitted')


if __name__ == '__main__':
    main()
