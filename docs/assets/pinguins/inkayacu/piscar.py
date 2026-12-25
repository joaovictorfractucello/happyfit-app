import sys
from pathlib import Path
from PIL import Image, ImageDraw

FOLDER = Path(__file__).parent
sys.path.insert(0, str(FOLDER.parent))
from piscar_suave import SHEET_SCALE, save_blink_frames

EYES = {
    "filhote": [(162.0, 82.5, 19, 19), (246.5, 72.5, 7.5, 12)],
    "jovem": [(164.0, 57.0, 17.5, 17.5)],
    "adulto": [(187.0, 50.0, 17, 17)],
}
CHICK_BEAK_OVER_FAR_EYE = [(202, 100), (221, 92), (229, 80), (242, 82), (257, 88), (282, 98), (282, 110), (202, 110)]

save_blink_frames(FOLDER, EYES)

original = Image.open(FOLDER / "filhote.png").convert("RGBA")
blinking = Image.open(FOLDER / "filhote-piscando.png").convert("RGBA")
beak = Image.new("L", original.size, 0)
ImageDraw.Draw(beak).polygon([(x * SHEET_SCALE, y * SHEET_SCALE) for x, y in CHICK_BEAK_OVER_FAR_EYE], fill=255)
Image.composite(original, blinking, beak).save(FOLDER / "filhote-piscando.png")
