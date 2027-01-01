"""Exercise Creator's immutable catalog, streaming, local playback and media dock."""
from pathlib import Path
import os
import subprocess
import tempfile
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

assets = Path(__file__).resolve().parents[1] / 'app/src/main/assets'
origin = 'https://appassets.androidplatform.net'
films = ['https://ld0.org/ancestral/tubes/' + path for path in (
    'v4/Chandelier-Yahweh.mp4', 'v5/Chandelier-Yahweh-V2.mp4',
    'v4/Take-Me-to-Church-Yahweh.mp4', 'v5/Take-Me-to-Church-Yahweh-V2.mp4')]


def run(browser, clip):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.add_init_script("""
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.jason');
        window.AncestralNative={
            load:()=>JSON.stringify({version:1,profile:{name:'Jason',id:'jason',sex:'Male'},members:[],projects:[]}),
            save:()=>true
        };
    """)
    p.set_default_timeout(12000)
    loaded = []
    fail = False

    def route(r):
        url = r.request.url
        if url in films or url.startswith(origin + '/tube-movies/'):
            loaded.append(url)
            if fail or 'badbad' in url:
                return r.fulfill(status=404, body='')
            headers = {'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*'}
            data = clip
            span = r.request.headers.get('range')
            if span:
                first, last = span.removeprefix('bytes=').split('-')
                start, end = int(first), int(last) if last else len(data)-1
                headers['Content-Range'] = f'bytes {start}-{end}/{len(data)}'
                data = data[start:end+1]
            return r.fulfill(body=data, content_type='video/mp4',
                             status=206 if span else 200, headers=headers)
        if url.startswith(origin + '/'):
            path = (assets / urlparse(url).path.lstrip('/')).resolve()
            if assets in path.parents and path.is_file():
                return r.fulfill(path=path)
        r.abort()

    p.route('**/*', route)
    p.goto(origin + '/index.html')
    p.tap('#farm-telephone')
    p.tap('[data-app=creator]')
    expect(p.locator('#modal-title')).to_have_text('Creator')
    cuts = p.locator('.creator-cut')
    expect(cuts).to_have_count(4)
    p.wait_for_function('() => [...document.querySelectorAll(".creator-cut img")].every(i=>i.naturalWidth)')
    for w, h in ((320, 568), (780, 360), (355, 768)):
        p.set_viewport_size(dict(width=w, height=h))
        p.wait_for_function('''() => {
          const shelf=document.querySelector('.creator-shelf');
          return shelf.scrollHeight<=shelf.clientHeight+1 && shelf.scrollWidth<=shelf.clientWidth+1;
        }''')
    assert loaded == []
    video = p.locator('.creator-slot video')

    def playing(url):
        expect(video).to_have_attribute('src', url)
        p.wait_for_function('''() => {
          const v=document.querySelector('.creator-slot video');
          return !v.paused && v.currentTime>0 && v.videoWidth>0;
        }''')

    cuts.nth(0).tap()
    playing(films[0])
    p.tap('[data-movie=toggle]')
    p.tap('[data-movie=forward]')
    time = video.evaluate('v=>v.currentTime')
    assert 5 <= time < 10
    p.tap('.creator-bar button:last-child')
    expect(video).to_have_attribute('src', films[1])
    p.wait_for_function('''time => {
        const v=document.querySelector('.creator-slot video');
        return v.paused && Math.abs(v.currentTime-time)<.1;
    }''', arg=time)
    p.tap('[data-movie=size]')
    p.wait_for_function('''() => {
        const m=document.querySelector('.creator-slot .reel-theater');
        return m && m.offsetWidth>=innerWidth-1 && m.offsetHeight>=innerHeight-1;
    }''')
    p.tap('[data-movie=back]')
    expect(p.locator('.reel-theater')).to_have_count(0)
    cuts.nth(2).tap()
    playing(films[2])
    fail = True
    cuts.nth(3).tap()
    expect(p.locator('.creator-error')).to_be_visible()
    fail = False
    p.tap('.creator-error button')
    playing(films[3])
    p.tap('.game-return')
    expect(p.locator('.creator-banner')).to_be_visible()
    p.tap('.game-return')
    expect(p.locator('.pocket-main')).to_be_visible()
    p.tap('#modal .close')
    expect(p.locator('#mediaDock')).to_be_visible()
    p.evaluate('FarmMediaDock.stop()')

    # Use the old download offline when present. On damage fall back to
    # exactly that cut online, without deleting or replacing the file.
    p.evaluate("""()=>{
        window.broken=false;
        window.released=[];
        window.TubeFiles={request(raw){
          const {op,id,...args}=JSON.parse(raw);
          const send=data=>queueMicrotask(()=>dispatchEvent(new CustomEvent('tubes-reply',{detail:{id,...data}})));
          if(op==='movies')send({movies:[{name:'Chandelier-Yahweh.mp4',source:'pixel-chandelier',key:'test'}]});
          if(op==='play')send({url:'/tube-movies/'+(broken?'badbad':'abcdef')+'0'.repeat(30)+'.mp4'});
          if(op==='release'){released.push(args);send({released:true});}
        }};
    }""")
    p.tap('#farm-telephone')
    p.tap('[data-app=creator]')
    loaded.clear()
    cuts.nth(0).tap()
    playing('/tube-movies/abcdef'+'0'*30+'.mp4')
    assert not any(url in films for url in loaded)
    p.evaluate('window.broken=true')
    cuts.nth(0).tap()
    playing(films[0])
    assert p.evaluate('released.length') == 2
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        fixture = Path(tmp) / 'fixture.mp4'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'lavfi', '-i',
                        'color=c=blue:size=160x90:rate=4:duration=15', '-f', 'lavfi', '-i',
                        'sine=frequency=440:duration=15', '-c:v', 'libx264', '-c:a', 'aac',
                        '-threads', '1', '-g', '4', str(fixture)], check=True)
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser, fixture.read_bytes())
    print('PASS Creator catalog, playback, version comparison, error recovery, media dock and saved copies')
