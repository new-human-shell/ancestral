"""Check the exact Git objects about to be released. No builds or API calls in CI."""
import argparse
import json
import os
import subprocess
import sys

from bump import checkpoint, counters, platforms, root

# Compare trees and filenames. No need to download old music, images or APKs.
history = 10
package = ('app/src/main', 'ios/Ancestral', 'ios/Build.xcconfig', 'ios-web')


def git(*args):
    p = subprocess.run(['git', *args], cwd=root, stdout=subprocess.PIPE, text=True)
    if p.returncode:
        raise SystemExit('Git refused the operation. Keep your work and reconcile it with origin/master.')
    return p.stdout.rstrip('\n')


def revision(ref):
    return git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}')


def previous(base):
    return git('rev-list', '--first-parent', f'--max-count={history+1}', base).splitlines()[1:]


def builds(tree):
    return counters([git('show', f'{tree}:{name}') for name in platforms])


def fetch():
    if git('branch', '--show-current') != 'master':
        raise SystemExit('Integrate your changes on master before releasing.')
    # Hosted workspaces can supply a trusted proxy CA outside Git's default bundle.
    if os.environ.get('SSL_CERT_FILE'):
        os.environ.setdefault('GIT_SSL_CAINFO', os.environ['SSL_CERT_FILE'])
    depth = []
    if git('rev-parse', '--is-shallow-repository') == 'true' and len(previous('HEAD')) < history:
        depth = [f'--deepen={history+1}']
    git('fetch', '--quiet', '--no-tags', *depth, 'origin', 'refs/heads/master:refs/remotes/origin/master')
    return revision('origin/master')


def includes(base, head):
    return subprocess.run(['git', 'merge-base', '--is-ancestor', base, head], cwd=root).returncode == 0


def integrate(allow_local=False):
    base = fetch()
    if allow_local and includes(base, 'HEAD'):
        return base
    if revision('HEAD') != base:
        # Git leaves overlapping local changes in place and refuses the update.
        # No implicit stash, reset, rebase, or choice of conflict winner.
        git('merge', '--ff-only', '--no-autostash', '--no-overwrite-ignore', base)
    if revision('HEAD') != base:
        raise SystemExit('Local commits ahead of master. Integrate the feature on the latest master before staging a single release.')
    return base


def before_bump():
    base = integrate(allow_local=True)
    if builds(base) != counters([(root / name).read_text() for name in platforms]):
        raise SystemExit('A version change is already present. Check the staged release before bumping again.')
    print('Release base', base)


def changed(old, new):
    # Exact renames compare object IDs without downloading asset contents.
    # A move within the package keeps the file and only reports its new path.
    paths = git('diff', '--find-renames=100%', '--name-only', '-z', old, new, '--', *package)
    return set(filter(None, paths.split('\0')))


def trailers(commit):
    return git('show', '-s', '--format=%(trailers:key=Reviewed-Restore,valueonly)', commit).splitlines()


def check(base, target, reviewed, *, committed=False):
    subprocess.run([sys.executable, root / 'tests/asset-routes.py', '--tree', target],
                   cwd=root, check=True)
    paths = changed(base, target)
    commits = []
    if committed:
        # The net diff of a batched push can hide a release added and
        # dropped before the tip. Inspect only platform version boundaries.
        commits = git('rev-list', '--first-parent', '--ancestry-path', '--reverse',
                      f'{base}..{target}', '--', *platforms).splitlines()
    if not paths and not commits:
        # CI may package a test-only tip after superseding a broken build.
        # Check the source commit again, including its own review trailers.
        source = git('rev-list', '--first-parent', '-1', base, '--', *package)
        if not source:
            return
        parents = git('rev-list', '--parents', '-1', source).split()[1:]
        if not parents:  # Initial commit or the shallow boundary.
            return
        base, target, reviewed = parents[0], source, trailers(source)
        paths = changed(base, target)
    old = builds(base)
    new = builds(target)
    if any(a >= b for a, b in zip(old, new)):
        raise SystemExit(f'Packaged changes must advance version, Android code and Apple build. Found {old} → {new}.')
    note = json.loads(git('show', f'{target}:{checkpoint}'))
    if note.get('version') != '.'.join(map(str, new[0])) or not 1 <= len(note.get('summary','').strip()) <= 280:
        raise SystemExit('Include the matching version and short release note in ' + checkpoint)

    check_restores(base, target, paths, reviewed)
    prior, counters_before = base, old
    for rev in commits[:-1]:
        try:
            snapshot = builds(rev)
        except ValueError:
            continue  # Platform edits may be split across commits.
        if snapshot == new or not all(a < b for a, b in zip(counters_before, snapshot)):
            continue
        if any(a >= b for a, b in zip(snapshot, new)):
            raise SystemExit(f'Final release counters must advance past {rev[:12]}: {snapshot} → {new}.')
        check_restores(rev, target, changed(rev, target), reviewed, prior)
        prior, counters_before = rev, snapshot


def check_restores(base, target, paths, reviewed, prior_release=None):
    # A fresh parent alone cannot detect someone pasting an older tree onto it.
    # An exact return to a prior file (including its absence) needs review.
    restore = {}
    candidates = previous(base)
    if prior_release and prior_release not in candidates:
        candidates.append(prior_release)
    for prior in candidates:
        for path in paths - changed(prior, target) - set(reviewed):
            restore.setdefault(path, prior[:12])
    if restore:
        details = '\n'.join(f'  {path} matches {restore[path]}' for path in sorted(restore))
        raise SystemExit('Possible lost edits. Compare with master and keep the newer work.\n' + details +
                         '\nFor an intentional restore, see Reviewed-Restore in AGENTS.md.')


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    commands = cli.add_subparsers(required=True, dest='command')
    ci = commands.add_parser('check', help='Check a push locally using already-fetched commits')
    ci.add_argument('--base', help='GitHub push event before SHA. Default is the first parent.')
    ci.add_argument('--head', default='HEAD')
    staged = commands.add_parser('staged', help='Check staged files and print the GitHub connector inputs')
    staged.add_argument('--reviewed-restore', action='append', default=[], metavar='PATH')
    commands.add_parser('push', help='Check and fast-forward master to the verified local commit')
    args = cli.parse_args()
    if args.command == 'staged':
        base = integrate()
        tree = git('write-tree')
        check(base, tree, args.reviewed_restore)
        print(f'parent_sha / expected_sha {base}\nbase_tree_sha {git("rev-parse",base+"^{tree}")}\ntree_sha {tree}')
        return

    if args.command == 'push':
        if git('status', '--porcelain', '--untracked-files=no'):
            cli.error('Commit or separate your tracked work before pushing.')
        base, head = fetch(), revision('HEAD')
    else:
        head = revision(args.head)
        base = revision(args.base or head + '^')
    if not includes(base, head):
        cli.error('The previous master is missing from this history. Fetch and integrate it first.')
    check(base, head, trailers(head), committed=True)
    print('Verified', base, '→', head)
    if args.command == 'push':
        # Pin the checked object. A racing push is rejected by Git on the server.
        git('push', 'origin', head + ':refs/heads/master')


if __name__ == '__main__':
    main()
