"""Stage the supplied recordings and enforce safe native file names."""
import hashlib
import json
from pathlib import Path
import re
import runpy
import shutil
from tempfile import TemporaryDirectory

root = Path(__file__).resolve().parents[1]
helper = runpy.run_path(str(root / 'ios/scripts/combine.py'))
stage = helper['stage_music']
offline = helper['OFFLINE']
supplied = {
    'robo.opus', 'lucca-remastered.opus', 'peter-gunn.opus',
    'one-winged-angel.opus', 'hymn-of-the-fayth.opus',
}
assets = root / 'app/src/main/assets/six-music'
bad = [
    'UPPER.opus', 'x1.opus', 'spaces between.opus', '-leading.opus',
    'trailing-.opus', 'double--dash.opus', 'a..opus',
]
paths = bad + ['../robo.opus', 'a/robo.opus', 'x%2fy.opus', 'x.opus\n', 'robo.opus?query']

assert offline == {'main.opus','frog.opus','marle.opus','trial.opus','lucca.opus','lucca-remastered.opus','ayla.opus','one-winged-angel.opus'}
for name in supplied:
    data = (assets / name).read_bytes()
    assert data.startswith(b'OggS') and b'OpusHead' in data[:64] and len(data) <= 25 * 1024 * 1024, name

def prepare(folder):
    music = folder / 'six-music'
    music.mkdir()
    # A source checkout has the legacy tracks; a narrow local checkout
    # can use placeholder bytes only for the staging helper's legacy names.
    for name in sorted(offline | supplied):
        origin = assets / name
        if origin.exists():
            shutil.copyfile(origin, music / name)
        else:
            assert name not in supplied
            (music / name).write_bytes(b'legacy staging fixture')
    return music

with TemporaryDirectory() as tmp:
    folder = Path(tmp)
    music = prepare(folder)
    before = {p.name:p.read_bytes() for p in music.glob('*.opus')}
    stage(folder)
    manifest = json.loads((music / 'remote.json').read_text())
    assert set(manifest) == supplied - offline
    assert {p.name for p in music.glob('*.opus')} == offline
    for name in offline:
        assert (music / name).read_bytes() == before[name]
    for name in supplied - offline:
        assert manifest[name] == {'sha256':hashlib.sha256(before[name]).hexdigest(), 'size':len(before[name])}
    stage(folder)  # exported Xcode project is staged again
    assert json.loads((music / 'remote.json').read_text()) == manifest

for name in bad:
    with TemporaryDirectory() as tmp:
        folder = Path(tmp)
        music = prepare(folder)
        (music / name).write_bytes(b'invalid')
        try:
            stage(folder)
        except ValueError as error:
            assert name in str(error)
        else:
            raise AssertionError('Accepted unsafe recording name ' + name)
        assert not (music / 'remote.json').exists()
        assert (music / name).exists()

android = (root / 'app/src/main/java/org/rootenterprise/ancestral/LocalAssets.java').read_text()
ios_local = (root / 'ios/Ancestral/HomesteadViewController.swift').read_text()
ios_remote = (root / 'ios/Ancestral/Secrets.swift').read_text()
java = re.search(r'path\.matches\("(/six-music/[^"]+)"\)', android).group(1).replace(r'\\', '\\')
swift_local = next(p for p in re.findall(r'range\(of:#"([^"]+)"#', ios_local) if 'six-music/' in p)
swift_remote = next(p for p in re.findall(r'range\(of:#"([^"]+)"#', ios_remote) if 'opus' in p)
for pattern, prefix in [(java,'/six-music/'), (swift_local,'six-music/'), (swift_remote,'')]:
    pattern = pattern.replace(r'\z',r'\Z')  # Python's equivalent end anchor
    for name in supplied | offline:
        assert re.fullmatch(pattern,prefix+name), (pattern,name)
    for name in paths:
        assert not re.fullmatch(pattern,prefix+name), (pattern,name)

print('PASS supplied Opus signatures, offline Ramya and finale cues, remote digests, repeat staging and strict Android/iOS name gates')
