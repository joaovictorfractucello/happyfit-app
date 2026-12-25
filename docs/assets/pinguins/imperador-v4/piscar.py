from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

FOLDER = Path(__file__).parent
SCALE = 4
LINE = (26, 32, 52, 255)
LINE_WIDTH = 3.4
ERASE_MARGIN = 2
EYES = {
    "filhote": [(141, 114, 19, 20), (242.5, 111.5, 13, 19.5)],
    "jovem": [(137, 83, 17, 19), (229.5, 80, 11, 17.5)],
    "adulto": [(160, 74.5, 16.5, 16.5), (250, 71, 11, 15)],
}


def ellipse_mask(size, x, y, rx, ry):
    mask = Image.new("L", (size[0] * SCALE, size[1] * SCALE), 0)
    ImageDraw.Draw(mask).ellipse([(x - rx) * SCALE, (y - ry) * SCALE, (x + rx) * SCALE, (y + ry) * SCALE], fill=255)
    return np.asarray(mask.resize(size, Image.LANCZOS)).astype(float) / 255


def skin_color(pixels, eye):
    x, y, rx, ry = eye
    size = (pixels.shape[1], pixels.shape[0])
    ring = (ellipse_mask(size, x, y, rx + 5, ry + 5) > 0.5) & (ellipse_mask(size, x, y, rx + 1, ry + 1) < 0.5)
    opaque = ring & (pixels[..., 3] > 250)
    colors = pixels[opaque][:, :3]
    brightness = colors.mean(axis=1)
    low, high = np.percentile(brightness, [35, 85])
    return np.median(colors[(brightness >= low) & (brightness <= high)], axis=0)


def closed_eye(image, eyes, color=LINE):
    pixels = np.asarray(image).astype(float)
    result = pixels.copy()
    for eye in eyes:
        x, y, rx, ry = eye
        mask = ellipse_mask(image.size, x, y, rx + ERASE_MARGIN, ry + ERASE_MARGIN)[..., None]
        result[..., :3] = result[..., :3] * (1 - mask) + skin_color(pixels, eye) * mask
    closed = Image.fromarray(result.round().astype(np.uint8), "RGBA")
    return draw_closed_lines(closed, eyes, color)


def draw_closed_lines(image, eyes, color=LINE):
    closed = image.copy()
    lines = Image.new("RGBA", (image.width * SCALE, image.height * SCALE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(lines)
    for x, y, rx, ry in eyes:
        half = rx * 0.82
        steps = np.linspace(-1, 1, 40)
        points = [((x + half * t) * SCALE, (y + 1 + ry * 0.28 * (1 - t * t)) * SCALE) for t in steps]
        width = LINE_WIDTH * SCALE
        draw.line(points, fill=color, width=round(width), joint="curve")
        for px, py in (points[0], points[-1]):
            draw.ellipse([px - width / 2, py - width / 2, px + width / 2, py + width / 2], fill=color)
    closed.alpha_composite(lines.resize(image.size, Image.LANCZOS))
    return closed


if __name__ == "__main__":
    for name, eyes in EYES.items():
        image = Image.open(FOLDER / f"{name}.png").convert("RGBA")
        closed_eye(image, eyes).save(FOLDER / f"{name}-piscando.png")
