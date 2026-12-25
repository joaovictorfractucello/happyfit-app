import numpy as np
from PIL import Image, ImageFilter

from piscar_suave import DARK_SKIN, LINE, LINE_ON_DARK_SKIN, MARGIN, SHEET_SCALE, draw_closed_lines, ellipse_mask
from recortar_hd import STAGES, remove_magenta

SHIFT = 24
HEAD = 70
REACH = 2 * MARGIN
FEATHER = 5
OUTLINE = 17


def stage_origins(sheet):
    alpha = np.asarray(remove_magenta(sheet))[..., 3]
    filled = (alpha > 40).any(axis=0)
    edges = np.flatnonzero(np.diff(np.concatenate([[0], filled.astype(int), [0]])))
    runs = [(left, right) for left, right in zip(edges[::2], edges[1::2]) if right - left > 100]
    for left, right in runs:
        rows = np.flatnonzero((alpha[:, left:right] > 8).any(axis=1))
        columns = np.flatnonzero((alpha[:, left:right] > 8).any(axis=0))
        yield left + columns[0], rows[0]


def align(sheet, base, eyes, origin):
    left = int(origin[0] + min(x - rx for x, _, rx, _ in eyes)) - HEAD
    right = int(origin[0] + max(x + rx for x, _, rx, _ in eyes)) + HEAD
    top = int(origin[1] + min(y - ry for _, y, _, ry in eyes)) - HEAD
    bottom = int(origin[1] + max(y + ry for _, y, _, ry in eyes)) + HEAD
    around = np.ones((bottom - top, right - left), bool)
    for x, y, rx, ry in eyes:
        local = (origin[0] + x - left, origin[1] + y - top, rx + MARGIN, ry + MARGIN)
        around &= ellipse_mask((right - left, bottom - top), *local) == 0
    target = sheet[top:bottom, left:right]
    scores = [
        (np.abs(base[top + dy : bottom + dy, left + dx : right + dx] - target)[around].mean(), dx, dy)
        for dx in range(-SHIFT, SHIFT + 1)
        for dy in range(-SHIFT, SHIFT + 1)
    ]
    return min(scores)[1:]


def save_blink_frames_from_base(folder, eyes_by_stage):
    sheet_image = Image.open(folder / "folha.png").convert("RGB")
    base_image = Image.open(folder / "sem-olhos.webp").convert("RGB").resize(sheet_image.size, Image.LANCZOS)
    sheet = np.asarray(sheet_image).astype(float)
    base = np.asarray(base_image).astype(float)
    for name, origin in zip(STAGES, stage_origins(sheet_image)):
        eyes = [tuple(value * SHEET_SCALE for value in eye) for eye in eyes_by_stage[name]]
        dx, dy = align(sheet, base, eyes, origin)
        image = Image.open(folder / f"{name}.png").convert("RGBA")
        pixels = np.asarray(image).astype(float)
        height, width = pixels.shape[:2]
        patch = base[origin[1] + dy : origin[1] + dy + height, origin[0] + dx : origin[0] + dx + width]
        original = pixels[..., :3].copy()
        inside = np.asarray(image.getchannel("A").filter(ImageFilter.MinFilter(OUTLINE))) > 250
        for x, y, rx, ry in eyes:
            inner = ellipse_mask(image.size, x, y, rx + REACH, ry + REACH)
            ring = (ellipse_mask(image.size, x, y, rx + REACH + MARGIN, ry + REACH + MARGIN) > 0.5) & (inner == 0) & (pixels[..., 3] > 250)
            tone = np.median((original - patch)[ring], axis=0)
            blurred = Image.fromarray((inner * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(FEATHER))
            softness = (np.asarray(blurred) / 255 * inside)[..., None]
            pixels[..., :3] = pixels[..., :3] * (1 - softness) + np.clip(patch + tone, 0, 255) * softness
        closed = Image.fromarray(pixels.round().astype(np.uint8), "RGBA")
        for x, y, rx, ry in eyes:
            below = pixels[int(y + ry / 3), int(x), :3]
            closed = draw_closed_lines(closed, [(x, y, rx, ry)], LINE_ON_DARK_SKIN if below.mean() < DARK_SKIN else LINE)
        closed.save(folder / f"{name}-piscando.png", optimize=True)
        print(name, "deslocamento", dx, dy)
