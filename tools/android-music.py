"""Fit the entire offline score in the 96 MiB updater carried by older phones.

Only encode the Android packaging copy. Leave the original tracks, web and
Apple assets intact. Cache the output by the source bytes and this recipe.
Keep the finale at 70 kb/s. The rest of the score uses 62 kb/s to leave
room for the offline parent prompts. Preserve smaller source files.
"""
import concurrent.futures
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

source = Path(__file__).resolve().parents[1] / 'app/src/main/assets/six-music'
out = Path(sys.argv[1]).resolve()
if out == source or source in out.parents:
    raise ValueError("Choose a separate packaging directory")
out.mkdir(parents=True, exist_ok=True)


def encode(track):
    target = out / track.name
    rate = "70k" if track.name == "one-winged-angel.opus" else "62k"
    with tempfile.TemporaryDirectory(dir=out) as folder:
        small = Path(folder) / track.name
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', str(track),
                        '-map', '0:a:0', '-c:a', 'libopus', '-b:a', rate, '-vbr', 'constrained',
                        '-compression_level', '10', str(small)], check=True)
        if small.stat().st_size < 1024:
            raise ValueError('Empty audio: ' + track.name)
        if small.stat().st_size >= track.stat().st_size:
            shutil.copyfile(track, target)
        else:
            small.replace(target)


tracks = sorted(source.glob('*.opus'))
with concurrent.futures.ThreadPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as executor:
    list(executor.map(encode, tracks))
print(len(tracks), 'offline tracks,', sum((out / f.name).stat().st_size for f in tracks), 'bytes')
# Match the release receipt's digest of the source and packaged soundtracks.
score = hashlib.sha256()
for track in tracks:
    score.update(('six-music/' + track.name).encode() + b'\0')
    score.update(hashlib.sha256(track.read_bytes()).digest())
    score.update(hashlib.sha256((out / track.name).read_bytes()).digest())
print('androidScore', score.hexdigest())
