import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageStat

FOLDER = Path(__file__).parent
sys.path.insert(0, str(FOLDER.parent))
from piscar_suave import save_blink_frames

EYES = {
    "filhote": [(143.0, 111.0, 18, 19), (245.5, 107.0, 12, 17)],
    "jovem": [(140.5, 94.0, 18, 18), (235.0, 91.0, 10, 16)],
    "adulto": [(158.5, 103.0, 18, 18), (253.0, 99.0, 10, 15)],
}

save_blink_frames(FOLDER, EYES, beak_redness=25, outline_brightness=46)

FAR_EYE = (482, 171, 537, 239)
FACE_SAMPLE = (297, 246, 337, 266)
BEAK_OVER_FAR_EYE = [(437, 196), (447, 189), (460, 191), (477, 204), (495, 221), (510, 234), (522, 256), (437, 256)]
EYEBROW_OVER_FAR_EYE = [(475, 171), (502, 136), (517, 141), (490, 179), (480, 180)]

original = Image.open(FOLDER / "adulto.png").convert("RGBA")
blinking = Image.open(FOLDER / "adulto-piscando.png").convert("RGBA")
line = blinking.convert("L").point(lambda value: 255 if value > 150 else 0).filter(ImageFilter.MaxFilter(3))

patch = Image.new("L", original.size, 0)
ImageDraw.Draw(patch).ellipse(FAR_EYE, fill=255)
patch = patch.filter(ImageFilter.GaussianBlur(3))
patch.paste(0, mask=line)
median = ImageStat.Stat(blinking.crop(FACE_SAMPLE)).median
face = Image.new("RGBA", original.size, tuple(median))
face.putalpha(original.getchannel("A"))
blinking = Image.composite(face, blinking, patch)

front = Image.new("L", original.size, 0)
draw = ImageDraw.Draw(front)
draw.polygon(BEAK_OVER_FAR_EYE, fill=255)
draw.polygon(EYEBROW_OVER_FAR_EYE, fill=255)
Image.composite(original, blinking, front).save(FOLDER / "adulto-piscando.png")
