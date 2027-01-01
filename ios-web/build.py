"""Build the standalone Ancestral Home Screen app from the mobile app assets."""
import argparse
import base64
import hashlib
import json
import re
import runpy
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
    for name in ('browser-bridge.js', 'handoff.css', 'desktop.js', 'desktop.css', 'apple-touch-icon.png'):
        shutil.copyfile(HERE / name, destination / name)
    shutil.copyfile(ROOT / 'desktop/electron/icon.png', destination / 'icon-512.png')
    shutil.copyfile(ROOT / 'app/src/main/res/mipmap-xxxhdpi/ic_launcher.png', destination / 'icon-192.png')
    # Use the native build's dependency order. Keep the individual files
    # available for older pages, but fetch and precache each module only once.
    page = destination / 'index.html'
    imports = re.compile(r'(?:src|href)="([\w.-]+\.(?:js|css))"')
    original = set(imports.findall(page.read_text()))
    runpy.run_path(str(ROOT / 'ios/scripts/combine.py'))['combine'](destination)
    html = page.read_text()
    html = html.replace("media-src 'self' blob: https://thedynamiclinker.com/yhwh/ios/ancestral/api/what-files/;", "media-src 'self' blob: https://thedynamiclinker.com/yhwh/ios/ancestral/api/what-files/ https://raw.githubusercontent.com/new-human-shell/yhwh-el/; frame-src https://www.youtube-nocookie.com;")
    version = re.search(r'^MARKETING_VERSION = ([0-9.]+)$', (ROOT / 'ios/Build.xcconfig').read_text(), re.M)[1]
    html = html.replace('</head>', f'<meta name="ancestral-version" content="{version}"></head>')
    bundled = original - set(imports.findall(html))
    html = html.replace("connect-src https://thedynamiclinker.com/yhwh/ios/ancestral/api/what-files/ wss://thedynamiclinker.com/yhwh/ios/ancestral/api/together https://thedynamiclinker.com/yhwh/ios/ancestral/api/weather/ https://api.open-meteo.com/v1/forecast https://geocoding-api.open-meteo.com/v1/search; worker-src blob:", "connect-src 'self' https://api.github.com https://thedynamiclinker.com/yhwh/ios/ancestral/api/what-files/ wss://thedynamiclinker.com/yhwh/ios/ancestral/api/together https://thedynamiclinker.com/yhwh/ios/ancestral/api/weather/ https://api.open-meteo.com/v1/forecast https://geocoding-api.open-meteo.com/v1/search; worker-src 'self' blob:; manifest-src 'self'")
    html = html.replace('</head>', '''<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="stylesheet" href="handoff.css">
<link rel="stylesheet" href="desktop.css">
<meta name="theme-color" content="#354936"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes"></head>''')
    html = html.replace('<script src="homestead.js">', '<script src="browser-bridge.js"></script>\n<script src="homestead.js">')
    # The web and Linux input adapter registers before startup. Never change
    # the combined game scripts or styles relative to the native builds.
    html = html.replace('<script src="app.js">', '<script src="desktop.js"></script>\n<script src="app.js">')
    (destination / 'index.html').write_text(html)
    manifest = {
        'id': './', 'name': 'Ancestral', 'short_name': 'Ancestral', 'scope': './', 'start_url': './',
        'display': 'standalone', 'background_color': '#354936', 'theme_color': '#354936',
        'icons': [{'src': f'icon-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png'} for n in (192,512)],
    }
    (destination / 'manifest.webmanifest').write_text(json.dumps(manifest, indent=2) + '\n')
    files = sorted({p.relative_to(destination).as_posix() for p in destination.rglob('*') if p.is_file()} - bundled)
    digest = hashlib.sha256()
    template = (HERE / 'sw.template.js').read_text()
    digest.update(template.encode())
    integrity = {}
    score = hashlib.sha256()
    for name in files:
        content_hash = hashlib.sha256((destination / name).read_bytes()).digest()
        digest.update(name.encode() + b'\0' + content_hash)
        if name.startswith('six-music/'):
            score.update(name.encode() + b'\0' + content_hash)
        if name.endswith(('.js', '.css')) or name.startswith('six-music/'):
            integrity[name] = 'sha256-' + base64.b64encode(content_hash).decode('ascii')
    # Match the release even if the edge decorates the HTML in transit.
    revision = digest.hexdigest()[:20]
    page.write_text(html.replace('</head>', f'<meta name="ancestral-build" content="{revision}"></head>'))
    template = template.replace('__INTEGRITY__', json.dumps(integrity)).replace('__SCORE__', score.hexdigest()[:20])
    script = template.replace('__REVISION__', revision).replace('__FILES__', json.dumps(files))
    (destination / 'sw.js').write_text(script)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path)
    build(parser.parse_args().destination)
