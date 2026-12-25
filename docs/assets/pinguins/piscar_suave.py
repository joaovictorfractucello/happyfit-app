import sys
from pathlib import Path
import numpy as np
from PIL import Image

PENGUINS = Path(__file__).parent
sys.path.insert(0, str(PENGUINS / "imperador-v4"))
import piscar as emperor
from piscar import LINE, draw_closed_lines, ellipse_mask

LINE_ON_DARK_SKIN = (214, 221, 232, 255)
DARK_SKIN = 100
SHEET_SCALE = 2
MARGIN = 5 * SHEET_SCALE
emperor.LINE_WIDTH *= SHEET_SCALE
BEAK_REDNESS = 70
OUTLINE_BRIGHTNESS = 36
SKIN_TONES = 3
TWO_TONE_CONTRAST = 28
BLEND_STEPS = 1500
def blend_from_surroundings(pixels, hole, skin):
    rows, columns = np.nonzero(hole)
    area = np.s_[rows.min() - 2 : rows.max() + 3, columns.min() - 2 : columns.max() + 3]
    inside = hole[area]
    colors = pixels[..., :3][area] * skin[area][..., None]
    weight = skin[area].astype(float)
    for _ in range(BLEND_STEPS):
        neighbours = sum(np.roll(colors, step, axis) for step in (1, -1) for axis in (0, 1))
        counts = sum(np.roll(weight, step, axis) for step in (1, -1) for axis in (0, 1))
        reached = inside & (counts > 0)
        colors[reached] = neighbours[reached] / counts[reached][:, None]
        weight[reached] = 1
    filled = pixels[..., :3].copy()
    filled[area][inside] = colors[inside]
    return filled


def blend_at_original_size(pixels, hole, skin):
    step = np.s_[::SHEET_SCALE, ::SHEET_SCALE]
    small = blend_from_surroundings(pixels[step], hole[step], skin[step])
    enlarged = Image.fromarray(small.round().astype(np.uint8), "RGB")
    return np.asarray(enlarged.resize((pixels.shape[1], pixels.shape[0]), Image.BICUBIC)).astype(float)


def flatten_to_skin_tones(filled, hole, skin, eye):
    x, y, rx, ry = eye
    size = (hole.shape[1], hole.shape[0])
    around = (ellipse_mask(size, x, y, rx + 2 * MARGIN, ry + 2 * MARGIN) > 0.5) & skin
    colors = filled[around]
    if colors.std(axis=0).mean() < TWO_TONE_CONTRAST:
        return filled
    order = np.argsort(colors.mean(axis=1))
    tones = colors[order[np.linspace(0, len(order) - 1, 2 * SKIN_TONES + 1).astype(int)[1::2]]]
    for _ in range(12):
        nearest = ((colors[:, None] - tones[None]) ** 2).sum(axis=2).argmin(axis=1)
        tones = np.array([colors[nearest == i].mean(axis=0) if (nearest == i).any() else tones[i] for i in range(len(tones))])
    inside = (ellipse_mask(size, x, y, rx + MARGIN + 2, ry + MARGIN + 2) > 0) & hole
    distances = ((filled[inside][:, None] - tones[None]) ** 2).sum(axis=2)
    weights = np.exp(-(distances - distances.min(axis=1, keepdims=True)) / 120)
    filled[inside] = (weights[..., None] * tones[None]).sum(axis=1) / weights.sum(axis=1, keepdims=True)
    return filled


def close_eyes(image, eyes, beak_redness, outline_brightness):
    pixels = np.asarray(image).astype(float)
    softness = np.zeros(pixels.shape[:2])
    for x, y, rx, ry in eyes:
        softness = np.maximum(softness, ellipse_mask(image.size, x, y, rx + MARGIN, ry + MARGIN))
    hole = softness > 0
    brightness = pixels[..., :3].mean(axis=2)
    skin = ~hole & (pixels[..., 3] > 250) & (brightness > outline_brightness) & (pixels[..., 0] - pixels[..., 1] < beak_redness)
    filled = blend_at_original_size(pixels, hole, skin)
    filled[~hole] = pixels[..., :3][~hole]
    for eye in eyes:
        filled = flatten_to_skin_tones(filled, hole, skin, eye)
    result = pixels.copy()
    result[..., :3] = pixels[..., :3] * (1 - softness[..., None]) + filled * softness[..., None]
    closed = Image.fromarray(result.round().astype(np.uint8), "RGBA")
    for x, y, rx, ry in eyes:
        is_dark = filled[int(y + ry / 3), int(x)].mean() < DARK_SKIN
        closed = draw_closed_lines(closed, [(x, y, rx, ry)], LINE_ON_DARK_SKIN if is_dark else LINE)
    return closed


def save_blink_frames(folder, eyes_by_stage, beak_redness=BEAK_REDNESS, outline_brightness=OUTLINE_BRIGHTNESS):
    for name, eyes in eyes_by_stage.items():
        image = Image.open(folder / f"{name}.png").convert("RGBA")
        scaled = [tuple(value * SHEET_SCALE for value in eye) for eye in eyes]
        close_eyes(image, scaled, beak_redness, outline_brightness).save(folder / f"{name}-piscando.png")
