"""Check both native resource handlers and, optionally, the assembled APK."""
from pathlib import Path
import re
import sys
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
main = root / 'app/src/main'
assets = main / 'assets'
java = (main / 'java/org/rootenterprise/ancestral/LocalAssets.java').read_text()
swift = (root / 'ios/Ancestral/HomesteadViewController.swift').read_text()

# File-based browser tests bypass these gates. Use the app's own patterns,
# including Android's leading slash and Swift's absolute end anchor.
android = [re.compile(p.replace(r'\\', '\\')) for p in re.findall(
    r'path\.matches\("([^"]+)"\)\)\s*type\s*=\s*"image/webp"', java)]
ios = re.compile(next(p for p in re.findall(r'guard path\.range\(of:#"([^"]+)"#', swift)
                      if 'webp' in p).replace(r'\z', r'\Z'))
assert '"webp":"image/webp"' in swift

paths = {p.relative_to(assets).as_posix() for p in (assets / 'art').rglob('*.webp')}
assert {'art/scarborough/original-304699.webp', 'art/scarborough/original-304607.webp'} <= paths
invalid = {'art/other/file.webp', 'art/scarborough/sub/file.webp',
           'art/scarborough/../file.webp', 'art/scarborough/file.js',
           'art/scarborough/file.webp.png', 'art/scarborough/.webp'}
for path in paths | invalid:
    allowed = path in paths
    assert any(p.fullmatch('/' + path) for p in android) == allowed, ('Android', path)
    assert bool(ios.fullmatch(path)) == allowed, ('iOS', path)

if len(sys.argv) == 2:
    with ZipFile(sys.argv[1]) as apk:
        for path in paths:
            assert apk.read('assets/' + path) == (assets / path).read_bytes(), path
    print(f'PASS {len(paths)} WebP assets in {sys.argv[1]}')
print(f'PASS {len(paths)} WebP paths on Android and iOS, unrelated paths still blocked')
