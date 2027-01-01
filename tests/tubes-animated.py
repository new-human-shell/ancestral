"""Exercise the two animated Tubes editions offline with MP4/AAC."""
from pathlib import Path
import os
import re
import runpy
import subprocess
import tempfile
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
assets = Path(__file__).resolve().parents[1] / 'app/src/main/assets'
origin = 'https://appassets.androidplatform.net'
chandelier = dict(source='pixel-chandelier-v3', format='mp4',
                  name='Chandelier-Yahweh-V3.mp4', folder='movies')
church = dict(source='pixel-church-v3', format='mp4',
              name='Take-Me-to-Church-Yahweh-V3.mp4', folder='movies')


def run(browser, clips):
    p, errors = farm['household'](browser, 14, 0)
    p.set_default_timeout(5500)
    p.clock.resume()

    def route(r):
        url = r.request.url
        if not url.startswith(origin + '/'):
            if 'youtube' in url:
                errors.append(url)
            return r.abort()
        path = urlparse(url).path.lstrip('/')
        if path.startswith('tube-movies/'):
            if 'badbad' in path:
                return r.fulfill(status=404, body='')
            fmt = path.rsplit('.', 1)[1]
            data = clips[fmt]
            headers = {'Accept-Ranges': 'bytes'}
            span = r.request.headers.get('range')
            if span:
                first, last = span.removeprefix('bytes=').split('-')
                start, end = int(first), int(last) if last else len(data)-1
                # Playwright buffers the whole reply. Keep seeks cheap for full-size films.
                end = min(end, start + 512 * 1024 - 1, len(data)-1)
                headers['Content-Range'] = f'bytes {start}-{end}/{len(data)}'
                data = data[start:end+1]
            return r.fulfill(body=data, content_type='video/'+fmt,
                             status=206 if span else 200, headers=headers)
        file = (assets / path).resolve()
        if assets in file.parents and file.is_file():
            return r.fulfill(path=file)
        r.abort()

    p.route('**/*', route)
    p.goto(origin + '/index.html')
    p.context.set_offline(True)
    ev = p.evaluate
    ev("""()=>{
      window.streams=[];window.transfers=[];window.copies=[];
      window.played=[];window.released=[];window.lookups=[];window.handoffs=[];
      window.AncestralGPT={
        playRecord:(...args)=>streams.push(args),openRecord:(...args)=>streams.push(args),
        stopRecord:()=>{},recordFrame:()=>{}
      };
      let state={busy:false},playable=new Set();
      window.TubeFiles={request(raw){
        const {op,id,...args}=JSON.parse(raw);
        if(op==='soundtrack'){handoffs.push(args);return;}
        if(op==='soundtrackStop')return;
        function reply(data){
          const send=()=>window.dispatchEvent(new CustomEvent('tubes-reply',{detail:{id,...data}}));
          if(window.delay&&['movies','play'].includes(op))setTimeout(send,1950);
          else queueMicrotask(send);
        }
        if(op==='inventory')return reply({movies:copies.map((file,i)=>({...file,key:String(i)}))});
        if(op==='movies'){
          lookups.push(args.source);
          playable=new Set(copies.map(file=>file.key));
          return reply({movies:copies});
        }
        if(op==='removeTubeDownload'){
          const file=copies.find(f=>f.key===args.key);
          if(!file?.removable||args.source!==file.source||!playable.delete(args.key))
            return reply({error:'Missing file'});
          copies=copies.filter(f=>f!==file);
          return reply({removed:true});
        }
        if(op==='start'){
          transfers.push(args);
          state={...args,busy:true,message:'Downloading…',percent:50};
        }else if(op==='state'&&state.busy){
          state={...state,busy:false,done:true,percent:100};
          copies.unshift({removable:true,name:state.name,source:state.source,key:state.source+'-local'});
        }else if(op==='play'){
          played.push(args.key);
          if(window.expired){window.expired=false;return reply({error:'Stale handle'});}
          if(!playable.delete(args.key))return reply({error:'Missing file'});
          const handle=window.broken?'badbad00-0000-4000-8000-000000000000':crypto.randomUUID();
          const ext=copies.find(file=>file.key===args.key).name.split('.').pop().toLowerCase();
          return reply({url:'/tube-movies/'+handle+'.'+ext});
        }else if(op==='release'){
          released.push(args.url);
          return reply({released:true});
        }
        reply({state});
      }};
      FarmLife.open('phone');
    }""")
    p.tap('[data-app=score]')
    p.wait_for_selector('.mix-row canvas[data-art]')

    def snap(name):
        if os.getenv('TUBES_SHOTS'):
            p.screenshot(path=Path(os.environ['TUBES_SHOTS']) / (name + '.png'))

    def row(key):
        return p.locator(f'.mix-row:has([data-choice=record-el-{key}])')

    def layout(container):
        container.scroll_into_view_if_needed()
        assert container.evaluate("""el=>{
          const box=el.getBoundingClientRect();
          const buttons=[...el.querySelectorAll('button,a')].filter(b=>b.offsetWidth);
          return buttons.every(b=>{
            const r=b.getBoundingClientRect();
            return r.width>=32 && r.height>=32 && r.left>=box.left-1 && r.right<=box.right+1 &&
              b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
          }) && modal.scrollWidth<=modal.clientWidth+1;
        }"""), container.inner_text()

    def download(button, expected):
        button.tap()
        assert ev('transfers') == expected
        assert not p.locator('[data-format],#tube-file').count()
        expect(p.locator('.tube-status')).to_have_text('Saved')
        expect(p.locator('.tube-filename')).to_have_text(expected[-1]['name'])
        p.tap('.tube-end')

    def choose(track, version):
        before = ev('[played,streams]')
        track.locator('.mix-cue').tap()
        expect(p.locator('.tube-versions [data-version=original]')).to_be_visible()
        expect(p.locator('.tube-versions [data-version=animated]')).to_be_visible()
        assert ev('[played,streams]') == before
        snap('versions-' + version)
        p.tap('.tube-versions [data-version=' + version + ']')

    def playing(key):
        p.wait_for_function("""key=>{
          const v=document.querySelector('.tube-local video');
          return played.at(-1)===key && v && !v.paused && v.readyState>=2 && v.currentTime>0 &&
            v.webkitAudioDecodedByteCount>0 && handoffs.at(-1)?.url===new URL(v.src).pathname;
        }""", arg=key)
        assert not p.locator('.mix-stage iframe,.tube-versions:visible').count()
        assert not ev('streams') and not errors, (ev('streams'), errors)

    sia, hozier, other = row('chandelier'), row('genesis'), row('alive')
    player = p.locator('.mix-playing')
    assert p.locator('.mix-row .tube-animated:visible').count() == 2
    assert p.locator('.mix-row .tube-save:visible').count() == 28
    snap('animated-shelf')
    p.set_viewport_size(dict(width=320, height=568))
    for track in (sia, hozier):
        expect(track.locator('.tube-animated')).to_be_visible()
        layout(track)
    snap('narrow-shelf')
    sia.locator('.mix-like').tap()
    p.tap('[data-choice=score-liked]')
    expect(sia.locator('.mix-like')).to_have_attribute('aria-pressed', 'true')
    assert p.locator('.mix-row').count() == 1
    download(sia.locator('.tube-animated'), [chandelier])
    expect(sia.locator('.tube-save')).to_be_visible()
    expect(sia.locator('.tube-animated')).to_have_accessible_name(re.compile('play', re.I))
    sia.locator('.tube-animated').tap()
    playing('pixel-chandelier-v3-local')
    assert ev("handoffs.at(-1).url.endsWith('.mp4')")
    p.tap('[data-movie=forward]')
    p.wait_for_function("()=>document.querySelector('.tube-local video').currentTime>=5")
    expect(player.locator('.tube-save')).to_be_visible()
    layout(player)
    snap('narrow-player')
    p.tap('.mix-stop')
    p.tap('[data-choice=score-all]')

    # No original on disk. Only an explicit choice of Original should stream.
    choose(sia, 'original')
    p.wait_for_function('()=>streams.length===1')
    assert ev('streams.pop()') == ['2vjPBrBU-TM', 0]
    player.locator('.tube-animated').tap()
    playing('pixel-chandelier-v3-local')
    p.tap('.mix-stop')

    # The player button must rebind to the current song and disappear on other songs.
    other.locator('.mix-cue').tap()
    p.wait_for_function('()=>streams.length===1')
    assert ev('streams.pop()') == ['t2NgsJrrAyM', 0]
    expect(player.locator('.tube-animated')).to_be_hidden()
    hozier.locator('.mix-cue').tap()
    p.wait_for_function('()=>streams.length===1')
    assert ev('streams.pop()') == ['PVjiKRfKpPI', 0]
    layout(player)
    snap('narrow-church')
    download(player.locator('.tube-animated'), [chandelier, church])
    expect(hozier.locator('.tube-save')).to_be_visible()
    expect(player.locator('.tube-save')).to_be_visible()
    player.locator('.tube-animated').tap()
    playing('pixel-church-v3-local')
    assert ev("handoffs.at(-1).url.endsWith('.mp4')")
    p.tap('.mix-stop')

    # Distinguish a renamed standard copy from the separate animated file.
    ev("""copies.push({name:'Renamed.mp4',source:'PVjiKRfKpPI',key:'standard'});
          document.dispatchEvent(new Event('visibilitychange'))""")
    expect(hozier.locator('.tube-save')).to_be_hidden()
    expect(sia.locator('.tube-save')).to_be_visible()
    choose(hozier, 'original')
    playing('standard')
    expect(player.locator('.tube-save')).to_be_hidden()
    expect(player.locator('.tube-animated')).to_be_visible()
    p.tap('.mix-stop')
    choose(hozier, 'animated')
    playing('pixel-church-v3-local')
    expect(player.locator('.tube-save')).to_be_hidden()
    p.tap('.mix-stop')

    # Slow Android file providers and expired one-use choices can recover offline.
    ev('window.delay=true;played.length=0')
    hozier.locator('.tube-animated').tap()
    playing('pixel-church-v3-local')
    assert ev('played') == ['pixel-church-v3-local']
    p.tap('.mix-stop')
    ev('window.delay=false;window.expired=true;played.length=0')
    hozier.locator('.tube-animated').tap()
    playing('pixel-church-v3-local')
    assert ev('played') == ['pixel-church-v3-local']*2
    p.tap('.mix-stop')

    # An unreadable animation must not silently play a different copy or stream.
    ev('window.broken=true;played.length=0')
    sia.locator('.tube-animated').tap()
    p.wait_for_function("()=>released.some(url=>url.includes('badbad'))")
    expect(p.locator('[data-version=repair]')).to_be_visible()
    assert ev('played') == ['pixel-chandelier-v3-local']*2
    assert ev('transfers') == [chandelier, church]
    assert not ev('streams') and not errors, (ev('streams'), errors)
    expect(sia.locator('.tube-animated')).to_have_accessible_name(re.compile('download', re.I))
    p.tap('.tube-versions [data-version=original]')
    p.wait_for_function('()=>streams.length===1')
    assert ev('streams.pop()') == ['2vjPBrBU-TM', 0]
    p.tap('.mix-stop')

    # A failed Church animation must offer the saved original, using a fresh native key.
    ev('played.length=0;lookups.length=0')
    hozier.locator('.tube-animated').tap()
    fallback = p.locator('.tube-versions [data-version=original]')
    expect(fallback).to_be_visible()
    assert ev('played') == ['pixel-church-v3-local']*2 and not ev('streams')
    ev("window.broken=false;copies.find(file=>file.key==='standard').key='refreshed'")
    fallback.tap()
    playing('refreshed')
    assert ev('lookups') == ['pixel-church-v3','pixel-church-v3', 'PVjiKRfKpPI']
    p.tap('.mix-stop')

    # A long press must leave the playlist, heart, other downloads and imports alone.
    dialog=p.locator('dialog.tube-manage')
    def hold(button):
        button.click(delay=650)
        expect(dialog).to_be_visible()
    hold(sia.locator('.mix-cue'))
    snap('remove-copy')
    expect(dialog.locator('.tube-remove')).to_have_count(1)
    ev('handleBack()')
    expect(dialog).not_to_be_visible()
    assert ev('copies.length') == 3
    hold(sia.locator('.tube-animated'))
    dialog.locator('.tube-remove').tap()
    expect(sia.locator('.tube-animated')).to_have_accessible_name(re.compile('download',re.I))
    expect(sia.locator('.mix-like')).to_have_attribute('aria-pressed','true')
    assert ev('copies.length') == 2 and not ev('streams')
    download(sia.locator('.tube-animated'), [chandelier,church,chandelier])
    sia.locator('.tube-animated').tap()
    playing('pixel-chandelier-v3-local')
    p.tap('.mix-stop')

    # Repair the active player without switching editions or leaving an error behind.
    ev('window.broken=true')
    hozier.locator('.tube-animated').tap()
    repair=p.locator('[data-version=repair]')
    expect(repair).to_be_visible()
    ev('window.broken=false')
    download(repair,[chandelier,church,chandelier,church])
    playing('pixel-church-v3-local')
    p.tap('.mix-stop')

    # Updating a saved film and removing the new cut must preserve both
    # older editions of each title on the device.
    ev("""copies=[{name:'Chandelier-Yahweh.mp4',source:'pixel-chandelier',key:'v1-sia',removable:true},
                  {name:'Chandelier-Yahweh-V2.mp4',source:'pixel-chandelier-v2',key:'v2-sia',removable:true},
                  {name:'Take-Me-to-Church-Yahweh.mp4',source:'pixel-church',key:'v1-hozier',removable:true},
                  {name:'Take-Me-to-Church-Yahweh-V2.mp4',source:'pixel-church-v2',key:'v2-hozier',removable:true}];
          document.dispatchEvent(new Event('visibilitychange'))""")
    for track in [sia,hozier]:
        expect(track.locator('.tube-animated')).to_have_text('Get V3')
        expect(track.locator('.tube-save')).to_be_visible()
    sia.locator('.mix-cue').tap()
    upgrade=p.locator('.tube-versions [data-version=repair]')
    expect(upgrade).to_have_text('Download V3')
    download(upgrade,[chandelier,church,chandelier,church,chandelier])
    playing('pixel-chandelier-v3-local')
    p.tap('.mix-stop')
    hold(sia.locator('.tube-animated'))
    expect(dialog.locator('.tube-remove')).to_have_count(3)
    dialog.locator('.tube-remove').filter(has_text='16-bit V3').tap()
    expect(dialog).not_to_be_visible()
    assert ev("copies.map(f=>f.key)") == ['v1-sia','v2-sia','v1-hozier','v2-hozier']
    expect(sia.locator('.tube-animated')).to_have_text('Get V3')

    # Both previous gold downloads stay removable after the YHWH update.
    ev("""copies=[{name:'Chandelier-Starlight.mp4',source:'pixel-chandelier',key:'old-sia',removable:true,stale:true},
                  {name:'Take-Me-to-Church-Reanimated (1).mp4',source:'pixel-church',key:'old-hozier',removable:true,stale:true}];
          document.dispatchEvent(new Event('visibilitychange'))""")
    for track in [sia,hozier]:
        gold = track.locator('.tube-animated')
        expect(gold).to_have_accessible_name(re.compile('download',re.I))
        hold(gold)
        expect(dialog.locator('.tube-remove')).to_contain_text('Previous 16-bit')
        dialog.locator('.tube-remove').tap()
        expect(dialog).not_to_be_visible()
    assert ev('copies.length') == 0
    expect(sia.locator('.mix-like')).to_have_attribute('aria-pressed','true')

    # A retired receipt must be manageable, but never count as the current film.
    ev("""copies=[{name:'chandelier-reanimated.mp4',source:'pixel-chandelier',key:'legacy',removable:true,stale:true},
                  {name:'Chandelier-Reanimated (1).WEBM',key:'imported'}];
          document.dispatchEvent(new Event('visibilitychange'))""")
    expect(sia.locator('.tube-animated')).to_have_accessible_name(re.compile('download',re.I))
    hold(sia.locator('.tube-animated'))
    expect(dialog.locator('.tube-remove')).to_contain_text('Previous 16-bit')
    dialog.locator('.tube-remove').tap()
    assert ev('copies.map(c=>c.key)')==['imported']
    # Current imports play without a receipt, but cannot be deleted by Tubes.
    ev("""copies.push({name:'Chandelier-Yahweh-V3 (1).MP4',key:'new-import'});
          document.dispatchEvent(new Event('visibilitychange'))""")
    hold(sia.locator('.mix-cue'))
    expect(dialog.locator('.tube-remove')).to_have_count(0)
    dialog.locator('.tube-keep').tap()
    expect(sia.locator('.tube-animated')).to_have_accessible_name(re.compile('play', re.I))
    expect(sia.locator('.tube-save')).to_be_visible()
    expect(hozier.locator('.tube-save')).to_be_visible()
    expect(hozier.locator('.tube-animated')).to_have_accessible_name(re.compile('download', re.I))
    choose(sia, 'animated')
    playing('new-import')
    assert ev('transfers') == [chandelier, church, chandelier, church, chandelier]
    p.close()


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        clips = {}
        for fmt, video, audio in [('mp4', 'libx264', 'aac')]:
            clip = Path(tmp) / ('fixture.'+fmt)
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'lavfi', '-i',
                            'color=c=blue:size=160x90:rate=4:duration=15', '-f', 'lavfi', '-i',
                            'sine=frequency=440:duration=15', '-c:v', video, '-c:a', audio,
                            '-threads', '1', '-g', '4', str(clip)], check=True)
            clips[fmt] = clip.read_bytes()
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium')) as browser:
            run(browser, clips)
    print('PASS Tubes MP4 downloads, audio, seeking, version choices, favorites and narrow layout')
