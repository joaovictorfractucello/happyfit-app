import sys
from pathlib import Path

FOLDER = Path(__file__).parent
sys.path.insert(0, str(FOLDER.parent))
from piscar_suave import save_blink_frames

EYES = {
    "filhote": [(140.5, 113.0, 17, 18.5), (241.5, 111.0, 11, 16)],
    "jovem": [(135.0, 80.0, 15, 16.5), (227.5, 79.0, 9.5, 15)],
    "adulto": [(160.0, 71.5, 18, 18.5), (247.5, 66.5, 10, 15)],
}

save_blink_frames(FOLDER, EYES)
