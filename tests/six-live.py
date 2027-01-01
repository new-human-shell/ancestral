"""Replay the receipt-verified Android assets with a real audio clock.

Run by hand or when this check changes. An optional path uses a downloaded
copy of the same APK. This exercises its game assets, not a native emulator.
"""
from argparse import ArgumentParser
from contextlib import contextmanager
import hashlib
import json
import os
from pathlib import Path
import runpy
import shutil
import tempfile
import time
import subprocess
from zipfile import ZipFile

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
HOSTS = ('thedynamiclinker.com', 'ld0.org')


@contextmanager
def packaged_game(apk):
    receipt = json.loads((ROOT / 'release/published.json').read_text())
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        if not apk:
            apk = root / 'ancestral.apk'
            for host in HOSTS:
                url = f'https://{host}/yhwh/android/ancestral.apk'
                fetch = subprocess.run(['curl', '--fail', '--silent', '--show-error',
                                        '--location', '--proto', '=https', '--max-time', '65',
                                        '--output', str(apk), url])
                if fetch.returncode == 0:
                    print('Downloaded from', host, flush=True)
                    break
            else:
                raise RuntimeError('Neither public APK host is available. Pass a local APK path.')
        with apk.open('rb') as source:
            digest = hashlib.file_digest(source, 'sha256').hexdigest()
        if digest != receipt['sha256']:
            raise RuntimeError('APK changed since the last receipt. Verify the current release first.')
        # Use the same local server as other cartridge tests. Only the APK
        # contributes game files. No installed profile or remote API is used.
        site = root / 'app/src/main'
        with ZipFile(apk) as archive:
            for item in archive.infolist():
                if item.filename.startswith('assets/') and '..' not in Path(item.filename).parts:
                    archive.extract(item, site)
        version = json.loads((site / 'assets/ancestral-checkpoint.json').read_text())['version']
        assert version == receipt['version']
        print('Verified Android', version, digest, flush=True)
        fixture = root / 'tests/local-assets.py'
        fixture.parent.mkdir()
        shutil.copyfile(ROOT / 'tests/local-assets.py', fixture)
        yield runpy.run_path(str(fixture))['local_assets']


def finale(page, errors):
    page.clock.resume()
    ev = page.evaluate
    ev((ROOT / 'tests/six-final-driver.js').read_text())
    ev("""()=>{
        FarmLife.set('sixMusic','bundled');
        const start=FarmSixFinal.start, effect=FarmSixMusic.effect;
        const before=JSON.stringify(FarmSixProgress.entries());
        const cues=[],moves=new Set();
        let battle;
        FarmSixFinal.start=args=>{
            const original=args.score.coda;
            if(original)args.score.coda=(key,...rest)=>{
                if(key&&key!=='mowing'&&cues.at(-1)!==key)cues.push(key);
                return original(key,...rest);
            };
            return battle=start(args);
        };
        FarmSixMusic.effect=(...args)=>{
            if(['octet-hit','tape-stop','jam-chair','six-o-clock'].includes(args[0]))cues.push(args[0]);
            return effect(...args);
        };
        FarmSixQuest.open('wing');
        const mode=()=>modal.querySelector('.six-controls').dataset.ending;
        const music=()=>modal.querySelector('.six-game audio');
        window.advanceScene=()=>{
            const state=mode();
            if(state==='hood'){
                FarmSpeech.finish();
                modal.querySelector('.six-next')?.click();
            }else if(state==='title'){
                const song=music();
                if(song.dataset.track!=='one-winged-angel'||song.paused||song.currentTime<8.5)
                    throw Error('Reveal lost the bundled music at '+song.currentTime);
                modal.querySelector('.six-controls button').click();
                return {scene:state,seconds:song.currentTime};
            }else if(state==='fight'){
                const s=battle.inspect();
                if(s.stage==='lost')throw Error('Lost on turn '+s.turn);
                if(s.stage==='choice')moves.add(s.threat.key);
                const reply=modal.querySelector('[data-beat=ready]');
                if(reply)reply.click();
                // The normal fast driver skips summons. Here every frame
                // runs under the native browser clock, even during attacks.
                if(!['action','gift','celebration'].includes(s.stage))sixFinalPilot();
                return {scene:state,phase:s.phase,turn:s.turn,rescues:s.saved};
            }else if(state==='home'){
                return {scene:state,moves:[...moves],cues,
                    clock:modal.innerText.includes('6:00 PM'),
                    clean:before===JSON.stringify(FarmSixProgress.entries())};
            }
            return {scene:state};
        };
    }""")
    # The published APK can still be the previous release during CI.
    has_gift = ev("FarmSixFinal.previews.some(([key])=>key==='gift')")
    has_closeup = ev("typeof window.FarmSixMantle?.prepare==='function'")
    previous = {}
    limit = time.monotonic() + 445
    while time.monotonic() < limit:
        state = ev("advanceScene()")
        assert not errors, errors
        if state != previous:
            print(state, flush=True)
            previous = state
        if state['scene'] == 'home':
            assert state['clock'] and state['clean'], state
            ending = ['gift', 'celebrate'] if has_gift else ['tape-stop', 'jam-chair']
            if has_closeup:
                ending.insert(1, 'sigh')
            assert state['cues'] == ['octet-hit', *ending, 'six-o-clock'], state
            if has_gift:
                assert 'mowing' in state['moves'], state
            assert {'samson', 'bailiff', 'typesetter'} <= set(state['moves']), state
            return
        page.wait_for_timeout(95)
    raise AssertionError(('Finale stalled', previous))


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('apk', type=Path, nargs='?')
    args = parser.parse_args()
    with packaged_game(args.apk) as serve, sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),
                                args=['--autoplay-policy=no-user-gesture-required']) as browser:
            day = runpy.run_path(str(ROOT / 'tests/farm-day.py'))
            with serve(browser, day) as local:
                page, errors = day['household'](local, 14, 15, vacation=True)
                try:
                    finale(page, errors)
                finally:
                    page.close()
    print('PASS packaged assets, live score, both movements, all eight, 6 PM and rehearsal isolation')
