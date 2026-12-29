"""Check the packaged quest recordings, Android origin and offline web manifest."""
import base64
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory

root = Path(__file__).resolve().parents[1]
assets = root / 'app/src/main/assets'
compile_assets = runpy.run_path(str(root / 'tests/farm-font.py'))['compile_assets']
build = runpy.run_path(str(root / 'ios-web/build.py'))['build']
tracks = ('main', 'frog', 'marle', 'trial', 'lucca', 'ayla')

with TemporaryDirectory() as tmp, compile_assets(Path(tmp)) as client:
    web = Path(tmp) / 'web'
    build(web)
    manifest = (web / 'sw.js').read_text()
    for folder in (assets, web):
        assert "media-src 'self' blob:" in (folder / 'index.html').read_text()

    origin = client.stdout.readline().strip().removesuffix('index.html')
    for key in tracks:
        path = f'six-music/{key}.opus'
        source = (assets / path).read_bytes()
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

print('PASS six Android audio responses and offline web recordings')
