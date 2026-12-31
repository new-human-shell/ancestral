"""Build the packaged desktop's game with the exact web publisher."""
from pathlib import Path
from runpy import run_path
import shutil

root = Path(__file__).resolve().parents[2]
game = root / 'desktop/electron/game'
if game.exists():
    shutil.rmtree(game)
run_path(str(root / 'ios-web/build.py'))['build'](game)
