"""Exercise the release commands in throwaway clones of an offline bare origin."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

root = Path(__file__).resolve().parents[1]
env = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
env.update(PYTHONDONTWRITEBYTECODE='1', GIT_CONFIG_NOSYSTEM='1', GIT_CONFIG_GLOBAL=os.devnull, GIT_ALLOW_PROTOCOL='file',
           GIT_AUTHOR_NAME='Fixture', GIT_COMMITTER_NAME='Fixture',
           GIT_AUTHOR_EMAIL='fixture@example.org', GIT_COMMITTER_EMAIL='fixture@example.org')


def run(path, *args, fail=False):
    p = subprocess.run(args, env=env, cwd=path, text=True, capture_output=True)
    assert (p.returncode != 0) == fail, (args, p.stdout, p.stderr)
    return (p.stdout + p.stderr).strip()


def git(path, *args):
    return run(path, 'git', *args)


def sync(path, *args, fail=False):
    return run(path, sys.executable, 'release/sync.py', *args, fail=fail)


def bump(path, note, fail=False):
    return run(path, sys.executable, 'release/bump.py', 'patch', '--note', note, fail=fail)


def commit(path, title):
    git(path, 'add', '.')
    git(path, 'commit', '-qm', title)
    return git(path, 'rev-parse', 'HEAD')


manifest = 'app/src/main/AndroidManifest.xml'
apple = 'ios/Build.xcconfig'
note = 'app/src/main/assets/ancestral-checkpoint.json'
room = 'app/src/main/assets/room.js'
hall = 'app/src/main/assets/hall.js'
receipt = 'release/published.json'

with TemporaryDirectory() as folder:
    tmp = Path(folder)
    origin, a, b = (tmp / d for d in ('origin.git', 'a', 'b'))
    git(tmp, 'init', '-q', '--bare', '-b', 'master', origin)
    git(tmp, 'clone', '-q', origin, a)
    for script in ('release/bump.py', 'release/sync.py'):
        (a / script).parent.mkdir(exist_ok=True)
        shutil.copyfile(root / script, a / script)
    (a / 'tests').mkdir()
    # Inspect the candidate tree, even when an unstaged file looks fine.
    (a / 'tests/asset-routes.py').write_text(
        'import subprocess,sys\n'
        'assert sys.argv[1] == "--tree"\n'
        'assert b"bad-url" not in subprocess.check_output(["git","show",sys.argv[2]+":app/src/main/assets/hall.js"])\n')
    for name in (note, apple):
        (a / name).parent.mkdir(parents=True)
    (a / manifest).write_text('<manifest android:versionName="0.186.9" android:versionCode="99"/>')
    (a / apple).write_text('CURRENT_PROJECT_VERSION = 198\nMARKETING_VERSION = 0.186.9\n')
    (a / room).write_text('old room')
    (a / hall).write_text('old hall')
    first = commit(a, 'Starting point')
    git(a, 'push', '-q', 'origin', 'master')
    git(tmp, 'clone', '-q', '--depth=1', origin.as_uri(), b)

    # A ships while B has an unrelated, partially staged edit.
    (b / hall).write_text('bad-url')
    git(b, 'add', hall)
    (b / hall).write_text('old hall')
    assert 'bad-url' in sync(b, 'staged', fail=True)
    (b / hall).write_text('staged')
    git(b, 'add', hall)
    (b / hall).write_text('unfinished')
    (a / room).write_text('room from A')
    (a / room).with_name('art.bin').write_bytes(b'\x00binary')
    bump(a, 'Room')
    release_a = commit(a, 'Room')
    sync(a, 'push')
    bump(b, 'Hall')
    assert git(b, 'rev-parse', 'HEAD') == release_a
    assert git(b, 'show', ':' + hall) == 'staged' and (b / hall).read_text() == 'unfinished'
    assert (b / room).read_text() == 'room from A'
    assert json.loads((b / note).read_text())['version'] == '0.186.11'
    assert 'versionCode="101"' in (b / manifest).read_text()
    assert 'CURRENT_PROJECT_VERSION = 200' in (b / apple).read_text()
    assert 'already present' in bump(b, 'Again', fail=True)
    (b / room).with_name('art.bin').rename((b / room).with_name('moved.bin'))
    git(b, 'add', '.')
    assert release_a in sync(b, 'staged')

    # A receipt arrives after the bump. The connector parent and tree must both change.
    (a / receipt).write_text('{}')
    recorded = commit(a, 'Receipt')
    sync(a, 'push')
    result = sync(b, 'staged')
    assert recorded in result and git(b, 'write-tree') in result
    assert (b / receipt).is_file() and git(b, 'show', ':' + hall) == 'unfinished'
    release_b = commit(b, 'Hall')
    sync(b, 'push')
    sync(b, 'check', '--base', first)
    sync(b, 'check', '--base', release_b, '--head', release_a, fail=True)

    # A and B in one push. A normal development commit can precede the
    # next release, but its final tree must not silently undo A's room.
    git(tmp, 'clone', '-q', origin, tmp / 'batch')
    batch = tmp / 'batch'
    (batch / room).write_text('old room')
    commit(batch, 'Work in progress')
    bump(batch, 'Batched release')
    git(batch, 'add', manifest)
    git(batch, 'commit', '-qm', 'Android counter')
    commit(batch, 'Batched release')
    assert room in sync(batch, 'check', '--base', first, fail=True)
    git(batch, 'commit', '--amend', '-qm', 'Reviewed\n\nReviewed-Restore: ' + room)
    sync(batch, 'check', '--base', first)
    git(batch, 'restore', '--source=' + release_b, room)
    commit(batch, 'Keep the room after all')
    sync(batch, 'check', '--base', first)
    (batch / manifest).write_text((batch / manifest).read_text().replace('versionCode="102"', 'versionCode="101"'))
    commit(batch, 'Reuse a previous Android counter')
    assert 'must advance' in sync(batch, 'check', '--base', first, fail=True)
    git(batch, 'restore', '--source=' + release_b, 'app', 'ios')
    commit(batch, 'Drop the entire package including both counters')
    assert 'must advance' in sync(batch, 'check', '--base', release_b, fail=True)

    # A competing edit cannot be silently discarded by a pull.
    (a / hall).write_text('overlap from A')
    bump(a, 'Overlapping work', fail=True)
    assert (a / hall).read_text() == 'overlap from A'
    assert git(a, 'rev-parse', 'HEAD') == recorded
    git(a, 'restore', hall)

    # Basing a fresh release on the right commit but uploading an old file is unsafe too.
    bump(a, 'Review')
    (a / room).write_text('old room')
    git(a, 'add', '.')
    assert room in sync(a, 'staged', fail=True)
    sync(a, 'staged', '--reviewed-restore', room)
    commit(a, 'Missing review')
    assert room in sync(a, 'check', '--base', release_b, fail=True)
    git(a, 'commit', '--amend', '-qm', 'Deliberate restoration\n\nReviewed-Restore: ' + room)
    sync(a, 'check', '--base', release_b)
    (a / receipt).write_text('{"reviewed":true}')
    commit(a, 'Verify the reviewed release')
    sync(a, 'check')
    git(a, 'restore', '--source=' + release_b, '--staged', '--worktree', '.')
    commit(a, 'Return to current tree')

    # Merely copying over a changed file without a new version must fail.
    (a / room).write_text('different room')
    commit(a, 'Version reused')
    assert 'must advance' in sync(a, 'check', '--base', release_b, fail=True)
    (a / 'test.py').write_text('# CI retry')
    commit(a, 'Test-only retry')
    assert 'must advance' in sync(a, 'check', fail=True)
    bump(a, 'New room')
    commit(a, 'New release')
    (b / hall).write_text('B wins the push race')
    bump(b, 'One more')
    winner = commit(b, 'Concurrent release')
    sync(b, 'push')
    assert 'missing from this history' in sync(a, 'push', fail=True)
    assert git(origin, 'rev-parse', 'master') == winner and (a / room).read_text() == 'different room'
print('PASS concurrent and batched releases, staged edits, receipt race, overlap, reviewed restore, counters and ancestry')
