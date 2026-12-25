from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

PENGUINS = Path(__file__).parent
SPECIES = ["adelia", "gentoo", "azul", "saltador", "olho-amarelo", "inkayacu"]
STAGES = ["filhote", "jovem", "adulto"]


def remove_magenta(sheet):
    pixels = np.asarray(sheet.convert("RGB")).astype(float)
    red, green, blue = pixels[..., 0], pixels[..., 1], pixels[..., 2]
    magenta = np.minimum(red, blue) - green
    alpha = np.clip((155 - magenta) / 70, 0, 1)
    solid = Image.fromarray(((alpha > 0.99) * 255).astype(np.uint8))
    edge = np.asarray(solid.filter(ImageFilter.MinFilter(17))) == 0
    spill = np.where(edge, np.clip(magenta - 12, 0, None), 0)
    pixels[..., 0] -= spill
    pixels[..., 2] -= spill
    dark_edge = edge & (pixels.max(axis=2) < 140)
    for channel, tint in ((0, 10), (2, 18)):
        pixels[..., channel] = np.where(dark_edge, np.minimum(pixels[..., channel], pixels[..., 1] + tint), pixels[..., channel])
    cutout = np.dstack([np.clip(pixels, 0, 255), alpha * 255]).round().astype(np.uint8)
    return Image.fromarray(cutout, "RGBA")


def split_stages(cutout):
    filled = (np.asarray(cutout)[..., 3] > 40).any(axis=0)
    edges = np.flatnonzero(np.diff(np.concatenate([[0], filled.astype(int), [0]])))
    runs = [(left, right) for left, right in zip(edges[::2], edges[1::2]) if right - left > 100]
    assert len(runs) == len(STAGES), runs
    for left, right in runs:
        part = cutout.crop((left, 0, right, cutout.height))
        yield part.crop(part.getchannel("A").point(lambda value: 255 if value > 8 else 0).getbbox())


if __name__ == "__main__":
    for species in SPECIES:
        folder = PENGUINS / species
        for name, part in zip(STAGES, split_stages(remove_magenta(Image.open(folder / "folha.png")))):
            old_size = Image.open(folder / f"{name}.png").size
            print(species, name, old_size, part.size)
            part.save(folder / f"{name}.png", optimize=True)
