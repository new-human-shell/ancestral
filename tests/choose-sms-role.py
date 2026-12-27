"""Operate the native Android SMS chooser on the disposable CI emulator."""
from collections import defaultdict
import csv
import io
import os
from pathlib import Path
import re
import subprocess
import time
from xml.etree import ElementTree as ET


def adb(*args, timeout=15):
    return subprocess.check_output(['adb', *args], timeout=timeout)


def bounds(node):
    coords = re.findall(r'-?\d+', node.get('bounds', ''))
    if len(coords) == 4:
        x, y, r, b = map(int, coords)
        if 0 <= x < r and 0 <= y < b:
            return ((x + r) // 2, (y + b) // 2)


def chooser_visible():
    activities = adb('shell', 'dumpsys', 'activity', 'activities').decode()
    return any('permissioncontroller.role.ui.RequestRoleActivity' in row and
               ('mResumedActivity' in row or 'topResumedActivity' in row) for row in activities.splitlines())


def accessibility(labels):
    treepath = '/data/local/tmp/ancestral-role.xml'
    adb('shell', 'rm', '-f', treepath)
    result = adb('shell', 'uiautomator', 'dump', '--compressed', treepath).decode()
    if 'dumped to' not in result:
        return None
    nodes = list(ET.fromstring(adb('exec-out', 'cat', treepath)).iter('node'))
    # Both emulator launcher variants can stall over the chooser during startup.
    if any(n.get('text', '').startswith(('Quickstep ', 'Pixel Launcher ')) and
           'responding' in n.get('text', '') for n in nodes):
        close = next((n for n in nodes if n.get('resource-id') == 'android:id/aerr_close'), None)
        if close is not None and bounds(close):
            adb('shell', 'input', 'tap', *map(str, bounds(close)))
            return None
    for n in nodes:
        if n.get('package') not in ('com.google.android.permissioncontroller', 'com.android.permissioncontroller'):
            continue
        if n.get('enabled') == 'true' and any(n.get(a, '').strip().lower() in labels for a in ('text', 'content-desc')):
            return bounds(n)
    return None


def screenshot_target(image, labels):
    # Group OCR words by their actual on-screen line so the heading that names
    # the requesting application cannot be mistaken for the selectable row.
    scan = subprocess.run(['tesseract', 'stdin', 'stdout', '--psm', '11', 'tsv'], input=image,
                          stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, check=True, timeout=40,
                          env={**os.environ,'OMP_THREAD_LIMIT':'1'})
    lines = defaultdict(list)
    for word in csv.DictReader(io.StringIO(scan.stdout.decode()), delimiter='\t', quoting=csv.QUOTE_NONE):
        if word.get('level') == '5' and word.get('text', '').strip():
            key = tuple(word[k] for k in ('page_num', 'block_num', 'par_num', 'line_num'))
            lines[key].append(word)
    for words in lines.values():
        label = ' '.join(re.findall('[a-z]+', ' '.join(w['text'] for w in words).lower())).strip()
        if label not in labels:
            continue
        x = min(int(w['left']) for w in words)
        y = min(int(w['top']) for w in words)
        r = max(int(w['left']) + int(w['width']) for w in words)
        b = max(int(w['top']) + int(w['height']) for w in words)
        return (x + r) // 2, (y + b) // 2


def choose(labels):
    deadline = time.monotonic() + 60
    image = None
    while time.monotonic() < deadline:
        if not chooser_visible():
            time.sleep(.3)
            continue
        try:
            point = accessibility(labels)
        except (ET.ParseError, subprocess.SubprocessError):
            point = None
        if not point and chooser_visible():
            image = adb('exec-out', 'screencap', '-p')
            if os.environ.get('RUNNER_TEMP'):
                (Path(os.environ['RUNNER_TEMP']) / 'ancestral-role-chooser.png').write_bytes(image)
            point = screenshot_target(image, labels)
        if point and chooser_visible():
            adb('shell', 'input', 'tap', *map(str, point))
            return
        time.sleep(.4)
    if image and os.environ.get('RUNNER_TEMP'):
        (Path(os.environ['RUNNER_TEMP']) / 'ancestral-role-chooser.png').write_bytes(image)
    raise RuntimeError('Could not find the labeled native SMS choice ' + '/'.join(sorted(labels)))


if __name__ == '__main__':
    assert adb('get-serialno').decode().strip().startswith('emulator-')
    instrument = adb('shell','am','instrument','-w',
                     'org.rootenterprise.ancestral.uitest/.RoleChooser', timeout=30).decode()
    if 'stage=confirmed' not in instrument:
        if 'stage=selected' not in instrument:
            choose({'ancestral'})
        choose({'set as default', 'allow', 'ok'})
