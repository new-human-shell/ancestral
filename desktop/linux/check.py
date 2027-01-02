"""Check the actual packaged game against the phone's import order and data."""
from pathlib import Path
import json
import re
import sys

root = Path(__file__).resolve().parents[2]
assets = root / 'app/src/main/assets'
game = Path(sys.argv[1])
page = (game/'index.html').read_text()
original = (assets/'index.html').read_text()
version = json.loads((assets/'ancestral-checkpoint.json').read_text())['version']
assert f'name="ancestral-version" content="{version}"' in page
assert re.findall(r'<script src="([^"]+)"', page) == [
    'browser-bridge.js', 'homestead.js', 'desktop.js', 'app.js']
assert 'href="desktop.css"' in page
for ext in ('js', 'css'):
    names = re.findall(r'(?:src|href)="((?:lutube/)?[\w.-]+\.' + ext + ')"', original)
    if ext == 'js':
        assert names.pop() == 'app.js'
    assert names
    combined = (game/('homestead.' + ext)).read_text()
    parts = ['/* ' + name + ' */\n' + (assets/name).read_text() for name in names]
    assert combined == ('\n;\n' if ext == 'js' else '\n').join(parts) + '\n', ext
for file in assets.rglob('*'):
    if file.is_file() and file.name != 'index.html':
        assert (game/file.relative_to(assets)).read_bytes() == file.read_bytes(), file
for name in ['desktop.css', 'desktop.js', 'browser-bridge.js']:
    assert (game/name).read_bytes() == (root/'ios-web'/name).read_bytes()
print('PASS all mobile assets and ordered game logic on Linux', version)
