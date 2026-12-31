"""Refresh one or more existing package pins from a verified Ancestral release."""
import argparse
import json
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[2]


def git(*args):
    return subprocess.check_output(['git', *args], cwd=root, text=True).strip()


def refresh():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('repos', nargs='+', type=Path, help='nix, wnix or ix checkout(s)')
    args = cli.parse_args()
    git('fetch', '--no-tags', 'origin', 'refs/heads/master:refs/remotes/origin/master')
    rev = git('rev-list', '--first-parent', '-1', 'origin/master', '--',
              'app/src/main/assets/ancestral-checkpoint.json', 'desktop', 'ios-web', 'flake.nix')
    if len(rev) != 40 or not git('ls-tree', rev, 'desktop/linux/package.nix'):
        raise SystemExit('No Linux release on origin/master')
    version = json.loads(git('show', rev + ':app/src/main/assets/ancestral-checkpoint.json'))['version']
    # Check every destination before writing. No commits or pushes.
    targets = []
    for repo in args.repos:
        folders = ['overlay/src/bin', 'nix', 'src/sys/nix']
        matches = [repo / name / 'ancestral.json' for name in folders if (repo / name / 'ancestral.nix').is_file()]
        if len(matches) != 1:
            raise SystemExit(f'Expected one Ancestral recipe in {repo}')
        path = matches[0]
        if json.loads(path.read_text()).keys() != {'rev'}:
            raise SystemExit(f'Unexpected pin format in {path}')
        targets.append(path)
    for path in targets:
        path.write_text(json.dumps({'rev': rev}, indent=2) + '\n')
        print(version, rev, path)


if __name__ == '__main__':
    refresh()
