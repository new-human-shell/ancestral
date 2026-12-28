"""Build the standalone Ancestral Home Screen app from the mobile app assets."""
import argparse
import hashlib
import json
import shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
ASSETS = ROOT / 'app/src/main/assets'


def build(destination):
    destination.mkdir(parents=True, exist_ok=True)
    if any(destination.iterdir()):
        raise SystemExit('Choose an empty output directory.')
    shutil.copytree(ASSETS, destination, dirs_exist_ok=True)
    for name in ('browser-bridge.js', 'handoff.css', 'apple-touch-icon.png'):
        shutil.copyfile(HERE / name, destination / name)
    shutil.copyfile(ROOT / 'desktop/electron/icon.png', destination / 'icon-512.png')
    shutil.copyfile(ROOT / 'app/src/main/res/mipmap-xxxhdpi/ic_launcher.png', destination / 'icon-192.png')
    html = (destination / 'index.html').read_text()
    html = html.replace("connect-src 'none'; worker-src blob:", "connect-src 'self' https://api.github.com; worker-src 'self' blob:; manifest-src 'self'")
    html = html.replace('</head>', '''<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="stylesheet" href="handoff.css">
<meta name="theme-color" content="#354936"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes"></head>''')
    html = html.replace('<script src="avatar.js">', '<script src="browser-bridge.js"></script>\n<script src="avatar.js">')
    (destination / 'index.html').write_text(html)
    manifest = {
        'id': './', 'name': 'Ancestral', 'short_name': 'Ancestral', 'scope': './', 'start_url': './',
        'display': 'standalone', 'background_color': '#354936', 'theme_color': '#354936',
        'icons': [{'src': f'icon-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png'} for n in (192,512)],
    }
    (destination / 'manifest.webmanifest').write_text(json.dumps(manifest, indent=2) + '\n')
    files = sorted(p.relative_to(destination).as_posix() for p in destination.rglob('*') if p.is_file())
    digest = hashlib.sha256()
    template = (HERE / 'sw.template.js').read_text()
    digest.update(template.encode())
    for name in files:
        digest.update(name.encode() + b'\0' + hashlib.sha256((destination / name).read_bytes()).digest())
    script = template.replace('__REVISION__', digest.hexdigest()[:20]).replace('__FILES__', json.dumps(files))
    (destination / 'sw.js').write_text(script)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path)
    build(parser.parse_args().destination)
