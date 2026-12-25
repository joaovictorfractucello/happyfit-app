import sys
from pathlib import Path

FOLDER = Path(__file__).parent
sys.path.insert(0, str(FOLDER.parent))
from piscar_base import save_blink_frames_from_base

EYES = {
    "filhote": [(140.5, 93.5, 17.5, 18.5), (241.0, 92.0, 11.5, 16.5)],
    "jovem": [(136.0, 81.0, 15.5, 16.5), (229.0, 79.5, 10, 15)],
    "adulto": [(159.5, 71.5, 17, 18), (248.0, 67.5, 10, 14)],
}

save_blink_frames_from_base(FOLDER, EYES)
