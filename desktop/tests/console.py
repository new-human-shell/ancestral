"""Play the native C game over a PTY without a display server or native devices."""
from contextlib import closing
import fcntl
import json
import os
from pathlib import Path
import signal
import struct
import subprocess
import tempfile
import termios
import time

from pty_app import Session, executable, run_cli

assets = executable.parents[1] / 'app/src/main/assets'
version = json.loads((assets / 'ancestral-checkpoint.json').read_text())['version']
assert subprocess.check_output([executable, '--version'], text=True).strip() == f'Ancestral {version}'


def resize(app, cols, rows):
    app.buffer.clear()
    fcntl.ioctl(app.master, termios.TIOCSWINSZ, struct.pack("HHHH", rows, cols, 0, 0))
    app.process.send_signal(signal.SIGWINCH)


with tempfile.TemporaryDirectory() as directory:
    env = {**os.environ, 'ANCESTRAL_HOME': directory}
    for var in ('DISPLAY', 'WAYLAND_DISPLAY'):
        env.pop(var, None)
    with closing(Session(env, 'linux')) as app:
        app.expect('Enter Our house')
        assert not termios.tcgetattr(app.master)[3] & termios.ICANON
        app.press('\x1b[[A', 'Farm controls')
        app.press('q', 'Farm lane')
        app.press('+', '2x')
        app.press('0', '1x')
        resize(app, 181, 62)
        app.expect('2x')
        resize(app, 20, 10)
        app.expect('Resize terminal')
        resize(app, 90, 28)
        app.expect('Enter Our house')
        app.press('g', 'Kitchen garden')
        app.press('\r', 'Choose a crop')
        app.press('\r', 'Watered')
        app.press('q', 'Farm lane')
        app.press('i', 'Backpack  /  Harvest')
        app.press('q', 'Farm lane')
        app.process.terminate()
        app.process.wait(timeout=3)
        assert app.process.returncode == 0
        assert termios.tcgetattr(app.master)[3] & termios.ICANON

    data = Path(directory) / 'test-export.json'
    run_cli(env, '--export', data)
    backup = json.loads(data.read_text())
    plot = backup['ttyGarden']['plots']['1']
    assert plot['crop'] == 'carrot' and plot['wet'] > 0
    assert 'water' not in backup['ttyGarden']
    plot['wet'] = int(time.time()) - 61
    # A legacy dry bed should start growing even if the saved can is empty.
    backup['ttyGarden']['water'] = 0
    backup['ttyGarden']['plots']['2'] = {'crop': 'potato'}
    data.write_text(json.dumps(backup))
    run_cli(env, '--import', data)
    with closing(Session(env, 'xterm-256color')) as app:
        app.expect('Enter Our house')
        # A real pointer sends both a press and a release. The release
        # must not cancel the route to the first bed.
        app.press('\x1b[<0;73;19M\x1b[<0;73;19m', 'Harvest')
        app.press('\r', 'Open bed')
        app.press('q', 'Farm lane')
        app.press('i', '1   Carrot')
        app.press('q', 'Farm lane')
        # At this point we have walked exactly 27 pixels east.
        app.press('a' * 9, 'Enter Our house')
        app.press(' ', 'Step outside')
        app.press('b', 'What a Day Is Worth')
        app.press('\r', 'The sentimental value of a rock')
        app.press('\r', 'The computational problem')
        app.press('\x1b[C', 'The two programmers')
        app.press('q', 'Choose a chapter')
        app.press('q', 'Bookshelf')
        app.press('j\r', 'Kara')
        app.press('\r', 'yet another fan email')
    run_cli(env, '--export', data)
    saved = json.loads(data.read_text())['ttyGarden']
    assert saved['harvest'] == {'carrot': 1} and '1' not in saved['plots']
    assert saved['plots']['2']['crop'] == 'potato' and saved['plots']['2']['wet'] > 0
    assert saved['water'] == 0

print('Native console verified: auto sizing, zoom, signal cleanup, crop cycle, saves, mouse routes, books.')
