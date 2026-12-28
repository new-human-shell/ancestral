"""Exercise the local launcher without a browser, a login or the network."""
import contextlib
import os
import subprocess
import tempfile
import time
from pathlib import Path
from pty_app import Session, executable

url = 'https://ld0.org/yhwh/ios/ancestral/#family-keys'
with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    env = dict(os.environ, ANCESTRAL_HOME=str(root / 'homestead'), PATH=directory)
    env.pop('DISPLAY', None)
    env.pop('WAYLAND_DISPLAY', None)
    app = subprocess.run([executable, '--world'], text=True, env=env, capture_output=True, check=True)
    assert app.stdout.strip() == url and not list(root.iterdir())
    stub = root / 'xdg-open'
    stub.write_text('#!/bin/sh\nprintf "%s\\n" "$@" > "$OUTPUT"\n')
    stub.chmod(0o700)
    out = root / 'launch.txt'
    env.update(DISPLAY=':1', OUTPUT=str(out))
    with contextlib.closing(Session(env, 'xterm-256color')) as app:
        app.expect('Farm lane')
        app.press('m', 'Shared world')
        app.press('7', url)
        app.press('q', 'The homestead')
        app.press('q', 'Farm lane')
        for _ in range(100):
            if out.exists() and out.read_text():
                break
            time.sleep(.01)
        assert out.read_text().strip() == url
print('PASS desktop shared world launcher and headless URL')
