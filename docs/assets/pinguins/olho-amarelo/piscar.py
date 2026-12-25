import sys
from pathlib import Path

FOLDER = Path(__file__).parent
sys.path.insert(0, str(FOLDER.parent))
from piscar_base import save_blink_frames_from_base

EYES = {
    "filhote": [(139.5, 112.5, 18, 18.5), (240.0, 110.0, 11.5, 16.5)],
    "jovem": [(134.5, 82.0, 16.5, 17), (226.5, 79.0, 10, 15)],
    "adulto": [(159.5, 71.5, 17, 17), (248.5, 67.0, 10, 14)],
}

save_blink_frames_from_base(FOLDER, EYES)
