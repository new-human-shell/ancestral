"""Exercise the two animated Tubes editions with an offline native bridge and a tiny MP4."""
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
chandelier = dict(source='pixel-chandelier', format='mp4',
                  name='chandelier-reanimated.mp4', folder='movies')
church = dict(source='pixel-church', format='mp4',
              name='take-me-to-church-reanimated.mp4', folder='movies')


def run(browser, clip):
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
            return r.fulfill(body=clip, content_type='video/mp4')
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
      window.played=[];window.released=[];window.lookups=[];
      window.AncestralGPT={
        playRecord:(...args)=>streams.push(args),openRecord:(...args)=>streams.push(args),
        stopRecord:()=>{},recordFrame:()=>{}
      };
      let state={busy:false},playable=new Set();
      window.TubeFiles={request(raw){
        const {op,id,...args}=JSON.parse(raw);
        function reply(data){queueMicrotask(()=>window.dispatchEvent(
          new CustomEvent('tubes-reply',{detail:{id,...data}})))}
        if(op==='inventory')return reply({movies:copies.map((file,i)=>({...file,key:String(i)}))});
        if(op==='movies'){
          lookups.push(args.source);
          playable=new Set(copies.map(file=>file.key));
          return reply({movies:copies});
        }
        if(op==='start'){
          transfers.push(args);
          state={...args,busy:true,message:'Downloading…',percent:50};
        }else if(op==='state'&&state.busy){
          state={...state,busy:false,done:true,percent:100};
          copies.push({name:state.name,source:state.source,key:state.source+'-local'});
        }else if(op==='play'){
          played.push(args.key);
          if(!playable.delete(args.key))return reply({error:'Missing file'});
          const handle=window.broken?'badbad00-0000-4000-8000-000000000000':crypto.randomUUID();
          return reply({url:'/tube-movies/'+handle+'.mp4'});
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
          return played.at(-1)===key && v && !v.paused && v.readyState>=2 && v.currentTime>0;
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
    playing('pixel-chandelier-local')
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
    playing('pixel-chandelier-local')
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
    playing('pixel-church-local')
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
    playing('pixel-church-local')
    expect(player.locator('.tube-save')).to_be_hidden()
    p.tap('.mix-stop')

    # An unreadable animation must not silently play a different copy or stream.
    ev('window.broken=true;played.length=0')
    sia.locator('.tube-animated').tap()
    p.wait_for_function("()=>released.some(url=>url.includes('badbad'))")
    assert ev('played') == ['pixel-chandelier-local']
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
    assert ev('played') == ['pixel-church-local'] and not ev('streams')
    ev("window.broken=false;copies.find(file=>file.key==='standard').key='refreshed'")
    fallback.tap()
    playing('refreshed')
    assert ev('lookups') == ['pixel-church', 'PVjiKRfKpPI']
    p.tap('.mix-stop')

    # A later scan can detect a downloaded file by name even without a source ID.
    ev("""copies=[{name:'Chandelier-Reanimated (1).MP4',key:'imported'}];
          document.dispatchEvent(new Event('visibilitychange'))""")
    expect(sia.locator('.tube-animated')).to_have_accessible_name(re.compile('play', re.I))
    expect(sia.locator('.tube-save')).to_be_visible()
    expect(hozier.locator('.tube-save')).to_be_visible()
    expect(hozier.locator('.tube-animated')).to_have_accessible_name(re.compile('download', re.I))
    choose(sia, 'animated')
    playing('imported')
    assert ev('transfers') == [chandelier, church]
    p.close()


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        clip = Path(tmp) / 'fixture.mp4'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'lavfi', '-i',
                        'color=c=blue:size=160x90:rate=4:duration=15', '-c:v', 'libx264',
                        '-threads', '1', '-movflags', 'faststart', str(clip)], check=True)
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium')) as browser:
            run(browser, clip.read_bytes())
    print('PASS Tubes animation downloads, version choices, local replay, favorites and narrow layout')
