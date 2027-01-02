"""Combine offline styles and ordered classic scripts for the app's local URL handler."""
import argparse
import hashlib
import json
import re
from pathlib import Path

OFFLINE = {name + '.opus' for name in ('main', 'frog', 'marle', 'trial', 'lucca', 'lucca-remastered', 'ayla', 'one-winged-angel')}


def stage_music(folder):
    """Keep the opening and the timed finale offline and pin the other recordings in both native archives."""
    music = folder / 'six-music'
    manifest = music / 'remote.json'
    tracks = {path.name: path for path in music.glob('*.opus')}
    if not OFFLINE.issubset(tracks):
        raise ValueError('Missing an offline track')
    # Building the exported project runs this a second time with just the
    # offline tracks and the already-generated manifest.
    if manifest.is_file() and tracks.keys() == OFFLINE:
        return
    remote = {}
    for name in sorted(tracks.keys() - OFFLINE):
        if not re.fullmatch(r'[a-z]+(?:-[a-z]+)*\.opus', name):
            raise ValueError(f'Unsupported recording name: {name}')
        data = tracks[name].read_bytes()
        remote[name] = {'sha256': hashlib.sha256(data).hexdigest(), 'size': len(data)}
    manifest.write_text(json.dumps(remote, separators=(',', ':')) + '\n', encoding='utf-8')
    for name in remote:
        tracks[name].unlink()


def combine(folder, *, compact=False):
    page = folder / "index.html"
    html = page.read_text(encoding="utf-8")
    bundled = set()
    for pattern, output, start, end, joiner in [
        (r'<link rel="stylesheet" href="([\w.-]+\.css)">', 'homestead.css',
         '<link rel="stylesheet" href="', '">', '\n'),
        (r'<script src="(lutube/parent-voices\.js|[\w.-]+\.js)"></script>', 'homestead.js',
         '<script src="', '"></script>', '\n;\n')
    ]:
        matches = list(re.finditer(pattern, html))
        if not matches:
            raise ValueError(f"No local imports found for {output}")
        paths = [m.group(1) for m in matches]
        if output.endswith(".js"):
            # Keep application startup separate. It intentionally runs after
            # all the game's top-level bindings have been initialized.
            if paths.pop() != 'app.js':
                raise ValueError('Expected app.js as the final script')
            matches.pop()
        if any(html[left.end():right.start()].strip() for left, right in zip(matches, matches[1:])):
            raise ValueError(f"Interleaved imports in {output}")
        if output in paths:
            raise ValueError(f'Already combined {output}')
        bundled.update(paths)
        if len(paths) != len(set(paths)):
            raise ValueError(f"Repeated import in {output}")
        parts = [f'/* {name} */\n' + (folder / name).read_text(encoding="utf-8") for name in paths]
        (folder / output).write_text(joiner.join(parts) + '\n', encoding="utf-8")
        html = html[:matches[0].start()] + start + output + end + html[matches[-1].end():]
    page.write_text(html, encoding="utf-8")
    if compact:
        stage_music(folder)
        # Only the staged native bundle needs this. Keep the two diagnostic
        # scripts checked by package.sh and anything loaded on demand.
        # LuTube also loads this module in its own WebView.
        for name in bundled - {"farm-game.js", "farm-voice.js", "lutube/parent-voices.js"}:
            (folder / name).unlink()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument('folder', type=Path)
    parser.add_argument('--compact', action='store_true', help='Drop duplicate imports in a staged native bundle')
    parser.add_argument('--music-only', action='store_true', help='Stage the Xcode export without combining its sources')
    args = parser.parse_args()
    if args.music_only:
        stage_music(args.folder)
    else:
        combine(args.folder, compact=args.compact)

