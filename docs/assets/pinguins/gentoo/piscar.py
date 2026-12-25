import sys
from pathlib import Path

FOLDER = Path(__file__).parent
sys.path.insert(0, str(FOLDER.parent))
from piscar_base import save_blink_frames_from_base

EYES = {
    "filhote": [(140.0, 104.0, 17.5, 18.5), (240.0, 101.5, 11.5, 16.5)],
    "jovem": [(135.5, 80.5, 16, 17), (227.0, 78.0, 10, 15)],
    "adulto": [(161.5, 71.5, 13.5, 14), (247.0, 69.0, 8.5, 12.5)],
}

save_blink_frames_from_base(FOLDER, EYES)
