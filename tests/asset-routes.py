"""Check native URL routing without building the app or reading media blobs.

Use --tree HEAD in sparse CI jobs, or --tree with the staged git write-tree ID.
Without a tree, check the files in the working copy.
"""
import argparse
import json
from pathlib import Path
import re
import subprocess

root = Path(__file__).resolve().parents[1]
assets = 'app/src/main/assets'
android = 'app/src/main/java/org/rootenterprise/ancestral/LocalAssets.java'
apple = 'ios/Ancestral/HomesteadViewController.swift'


def git(*args):
    return subprocess.check_output(['git', *args], cwd=root, text=True)


def check(paths, java, swift):
    # Read the actual rules. Both handlers require a full match, but only the
    # Android handler includes the leading slash in the path.
    expressions = re.findall(r'path\.matches\(("[^"]+")\)\)\s*type\s*=', java)
    literals = re.findall(r'("[^"]+")\.equals\(path\)\)\s*type\s*=', java)
    routes = [re.compile(json.loads(s)) for s in expressions]
    exact = {json.loads(s) for s in literals}
    pattern = re.search(r'path\.range\(of:#"(.+?)"#', swift)
    types = re.search(r'let types\s*=\s*(\[.+?\])', swift)
    if not routes or not exact or not pattern or not types:
        raise SystemExit('Could not read native asset rules. Check both URL handlers.')
    ios = re.compile(pattern[1].removeprefix(r'\A').removesuffix(r'\z'))
    extensions = set(re.findall(r'"(\w+)"\s*:', types[1]))

    # The publisher reads the checkpoint. Font notices are distribution files.
    runtime = [p for p in paths if p != 'ancestral-checkpoint.json'
               and not re.fullmatch(r'fonts/OFL(?:-[\w-]+)?\.txt', p)]
    if 'index.html' not in runtime:
        raise SystemExit('Missing app assets. Use --tree HEAD for sparse checkouts.')
    failures = []
    for path in sorted(runtime):
        platforms = []
        if '/' + path not in exact and not any(r.fullmatch('/' + path) for r in routes):
            platforms.append('Android')
        if not ios.fullmatch(path) or path.rpartition('.')[2] not in extensions:
            platforms.append('iOS')
        if platforms:
            failures.append(f'{path} is unreachable on {" and ".join(platforms)}')
    if failures:
        raise SystemExit('\n'.join(failures))
    print(f'PASS native URL rules accept all {len(runtime)} runtime asset paths')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--tree', help='Git commit or tree to inspect')
    args = cli.parse_args()
    if args.tree:
        tree = git('rev-parse', '--verify', '--end-of-options', args.tree + '^{tree}').strip()
        paths = git('ls-tree', '-rz', '--name-only', tree + ':' + assets).rstrip('\0').split('\0')
        check(paths, git('show', tree + ':' + android), git('show', tree + ':' + apple))
    else:
        folder = root / assets
        paths = (f.relative_to(folder).as_posix() for f in folder.rglob('*') if f.is_file())
        check(paths, (root / android).read_text(), (root / apple).read_text())
