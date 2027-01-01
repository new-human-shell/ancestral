"""Check the packaged quest recordings, Android origin and offline web manifest."""
import base64
import hashlib
import json
from pathlib import Path
import re
import runpy
import shutil
from tempfile import TemporaryDirectory

root = Path(__file__).resolve().parents[1]
assets = root / 'app/src/main/assets'
compile_assets = runpy.run_path(str(root / 'tests/farm-font.py'))['compile_assets']
build = runpy.run_path(str(root / 'ios-web/build.py'))['build']
tracks = ('main', 'frog', 'marle', 'trial', 'lucca', 'lucca-remastered', 'ayla', 'one-winged-angel')

with TemporaryDirectory() as tmp, compile_assets(Path(tmp)) as client:
    web = Path(tmp) / 'web'
    build(web)
    native = Path(tmp) / 'native'
    shutil.copytree(assets, native)
    runpy.run_path(str(root / 'ios/scripts/combine.py'))['combine'](native, compact=True)
    for file in ('homestead.js', 'homestead.css'):
        assert (native / file).read_bytes() == (web / file).read_bytes(), file
    for file in ('farm-voice.js', 'farm-game.js', 'abc-english.js', 'abc-mandarin.js', 'app.js'):
        assert (native / file).read_bytes() == (assets / file).read_bytes(), file
    assert not (native / 'farm-six-quest.js').exists()
    assert (web / 'farm-six-quest.js').exists()
    manifest = (web / 'sw.js').read_text()
    for folder in (assets, web):
        assert "media-src 'self' blob:" in (folder / 'index.html').read_text()

    origin = client.stdout.readline().strip().removesuffix('index.html')
    # A bundled file can still be invisible to the phone's native URL handler.
    swift = (root / 'ios/Ancestral/HomesteadViewController.swift').read_text()
    allowed = re.compile(re.search(r'path.range\(of:#"(.*?)"#',swift)[1].replace(r'\z',r'\Z'))
    for path in ['art/side-b-regent.webp','art/side-b-heavens.webp','art/side-b-caller.webp',
                 'art/side-b-gurion.webp','art/regent-face.webp','fonts/side-b-ntn.woff']:
        mime = 'font/woff' if path.endswith('.woff') else 'image/webp'
        source = (assets / path).read_bytes()
        assert allowed.fullmatch(path) and (native / path).read_bytes() == source, path
        assert f'"{path}"' in manifest and (web / path).read_bytes() == source, path
        client.stdin.write(f'GET sub {origin}{path}\n')
        client.stdin.flush()
        assert client.stdout.readline().split() == ['200', mime, 'null', 'true'], path
        while client.stdout.readline().strip():
            pass
        assert base64.b64decode(client.stdout.readline()) == source, path
    remote = json.loads((native / 'six-music/remote.json').read_text())
    names = sorted(path.stem for path in (assets / 'six-music').glob('*.opus'))
    assert len(names) == 39 and len(remote) == 31
    assert {'lucca-remastered','peter-gunn','robo','one-winged-angel','hymn-of-the-fayth'} <= set(names)
    assert {path.stem for path in (native / 'six-music').glob('*.opus')} == set(tracks)
    for key in names:
        path = f'six-music/{key}.opus'
        source = (assets / path).read_bytes()
        if key in tracks:
            assert (native / path).read_bytes() == source, path
        else:
            assert remote[key + '.opus'] == {'sha256': hashlib.sha256(source).hexdigest(), 'size': len(source)}, path
        assert source.startswith(b'OggS') and b'OpusHead' in source[:64], path
        assert f'"{path}"' in manifest and (web / path).read_bytes() == source, path

        client.stdin.write(f'GET sub {origin}{path}\n')
        client.stdin.flush()
        assert client.stdout.readline().split() == ['200', 'audio/ogg', 'null', 'true'], path
        headers = {}
        while line := client.stdout.readline().strip():
            name, value = line.split(': ', 1)
            headers[name] = value
        assert "media-src 'self' blob:" in headers['Content-Security-Policy']
        assert base64.b64decode(client.stdout.readline()) == source, path

print('PASS native finale art and Hebrew, 39 Android audio responses, compact iOS bundle and offline web recordings')

