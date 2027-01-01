"""Exercise Creator's immutable catalog, downloads, streaming, local playback and media dock."""
from pathlib import Path
import os
import re
import subprocess
import tempfile
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

assets = Path(__file__).resolve().parents[1] / 'app/src/main/assets'
origin = 'https://appassets.androidplatform.net'
films = ['https://ld0.org/ancestral/tubes/' + path for path in (
    'v10/I-Drink-Your-Milkshake-YHWH.mp4',
    'v9/From-Gods-Perspective-YHWH.mp4',
    'v7/100-Years-Yahweh.mp4', 'v7/Milk-and-Honey-Yahweh.mp4', 'v6/Bound-2-Yahweh.mp4',
    'v8/Elastic-Heart-Yahweh.mp4', 'v11/Elastic-Heart-YHWH-Abraham-V2.mp4',
    'v4/Chandelier-Yahweh.mp4', 'v5/Chandelier-Yahweh-V2.mp4', 'v12/Chandelier-Yahweh-V3.mp4',
    'v4/Take-Me-to-Church-Yahweh.mp4', 'v5/Take-Me-to-Church-Yahweh-V2.mp4', 'v12/Take-Me-to-Church-Yahweh-V3.mp4')]
sources = ['pixel-milkshake', 'pixel-gods-perspective', 'pixel-100-years', 'pixel-milk-honey', 'pixel-bound-2',
           'pixel-elastic-heart', 'pixel-elastic-heart-v2',
           'pixel-chandelier', 'pixel-chandelier-v2', 'pixel-chandelier-v3',
           'pixel-church', 'pixel-church-v2', 'pixel-church-v3']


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
        if url.endswith('?download=1') and url.removesuffix('?download=1') in films:
            name = urlparse(url).path.rsplit('/', 1)[-1]
            return r.fulfill(body=clip, content_type='video/mp4', headers={
                'Content-Disposition': f'attachment; filename="{name}"'})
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

    p.context.route('**/*', route)
    p.goto(origin + '/index.html')
    p.tap('#farm-telephone')
    p.tap('[data-app=creator]')
    expect(p.locator('#modal-title')).to_have_text('Creator')
    cuts = p.locator('.creator-cut')
    expect(cuts).to_have_count(len(films))
    links = p.locator('a.creator-save')
    expect(links).to_have_count(len(films))
    for i, film in enumerate(films):
        with p.expect_download() as result:
            links.nth(i).tap()
        download = result.value
        assert download.url == film + '?download=1'
        assert download.suggested_filename == film.rsplit('/', 1)[-1]
        assert download.path().read_bytes() == clip
        assert p.url == origin + '/index.html'
        expect(p.locator('.creator-banner')).to_be_visible()
    p.wait_for_function('() => [...document.querySelectorAll(".creator-cut img")].every(i=>i.naturalWidth)')
    for w, h in ((320, 568), (375, 667), (410, 630), (414, 736), (480, 640), (530, 320),
                 (568, 320), (780, 360), (355, 768), (390, 844), (960, 510), (1024, 768)):
        p.set_viewport_size(dict(width=w, height=h))
        p.wait_for_function('''() => {
          const screen=document.querySelector('.creator-screen').getBoundingClientRect();
          if([...document.querySelectorAll('.creator-work h3')].some(h=>h.offsetHeight>32))return false;
          return [...document.querySelectorAll('.creator-tile')].every(tile=>{
            const b=tile.getBoundingClientRect();
            const still=tile.querySelector('img').getBoundingClientRect();
            const save=tile.querySelector('.creator-save').getBoundingClientRect();
            if(tile.closest('.creator-archive') &&
                (still.right>save.left+1 || still.width<35 || still.height<39 || save.width<32 || save.height<39))return false;
            return b.width>0 && b.height>0 && b.left>=screen.left-1 && b.right<=screen.right+1 &&
              b.top>=screen.top-1 && b.bottom<=screen.bottom+1;
          });
        }''')
    assert loaded == []
    video = p.locator('.creator-slot video')

    def playing(url):
        expect(video).to_have_attribute('src', url)
        p.wait_for_function('''() => {
          const v=document.querySelector('.creator-slot video');
          return !v.paused && !v.muted && v.volume>0 && v.currentTime>0 && v.videoWidth>0;
        }''')

    expect(cuts.first.locator('.creator-title small')).to_have_text('There Will Be Blood')
    expect(cuts.first.locator('img')).to_have_attribute('src', 'art/creator-milkshake-1.webp')
    for i, (title, duration) in enumerate((
            ('I Drink Your Milkshake', '2:09'), ('From God’s Perspective', '4:02'),
            ('100 Years', '1:42'), ('Milk & Honey', '1:33'), ('Bound 2', '4:13'))):
        expect(cuts.nth(i)).to_have_attribute('aria-label', title+' · Version 1')
        expect(links.nth(i)).to_have_attribute('aria-label', 'Download '+title+' · Version 1')
        expect(cuts.nth(i).locator('time')).to_have_text(duration)
        cuts.nth(i).tap()
        playing(films[i])
        expect(p.locator('.creator-bar span')).to_have_text(title)
        expect(p.locator('.creator-bar button')).to_have_count(0)
        expect(cuts.nth(i)).to_have_attribute('aria-current', 'true')
    for key, title, length, count in (('elastic-heart', 'Elastic Heart', '5:07', 2),
                                      ('chandelier', 'Chandelier', '3:51', 3),
                                      ('church', 'Take Me to Church', '4:16', 3)):
        work = p.locator('.creator-work').filter(has=p.locator(f'[data-work="{key}"]'))
        expect(work.locator('h3 time')).to_have_text(length)
        expect(work.locator('.creator-cut')).to_have_count(count)
        for version in range(1, count + 1):
            cut = work.locator(f'[data-version="{version}"]')
            expect(cut).to_have_attribute('aria-label', f'{title} · Version {version}')
            expect(cut.locator('img')).to_have_attribute('src', f'art/creator-{key}-{version}.webp')
            expect(cut.locator('.creator-version')).to_have_text(f'V{version}')
            expect(work.locator('.creator-save').nth(version-1)).to_have_attribute(
                'aria-label', f'Download {title} · Version {version}')
    heart = sources.index('pixel-elastic-heart')
    cuts.nth(heart).tap()
    playing(films[heart])
    p.tap('.creator-bar button:last-child')
    playing(films[sources.index('pixel-elastic-heart-v2')])
    chandelier = sources.index('pixel-chandelier')
    cuts.nth(chandelier).tap()
    playing(films[chandelier])
    p.tap('[data-movie=toggle]')
    p.tap('[data-movie=forward]')
    time = video.evaluate('v=>v.currentTime')
    assert 5 <= time < 10
    tabs = p.locator('.creator-bar button')
    expect(tabs).to_have_count(3)
    for version in (3, 2, 1, 3):
        tabs.nth(version-1).tap()
        expect(tabs.nth(version-1)).to_have_attribute('aria-pressed', 'true')
        expect(video).to_have_attribute('src', films[chandelier+version-1])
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
    church, church_v2 = sources.index('pixel-church'), sources.index('pixel-church-v2')
    cuts.nth(church).tap()
    playing(films[church])
    tabs.nth(2).tap()
    playing(films[sources.index('pixel-church-v3')])
    tabs.nth(0).tap()
    playing(films[church])
    fail = True
    cuts.nth(church_v2).tap()
    expect(p.locator('.creator-error')).to_be_visible()
    fail = False
    p.tap('.creator-error button')
    playing(films[church_v2])
    p.tap('.game-return')
    expect(p.locator('.creator-banner')).to_be_visible()
    p.tap('.game-return')
    expect(p.locator('.pocket-main')).to_be_visible()
    p.tap('#modal .close')
    expect(p.locator('#mediaDock')).to_be_visible()
    p.evaluate('FarmMediaDock.stop()')

    # Android should save each edition independently, without starting playback.
    p.evaluate("""()=>{
        window.broken=false;
        window.released=[];
        window.transfers=[];
        const copies=[],playable=new Map();
        let state={busy:false};
        window.TubeFiles={request(raw){
          const {op,id,...args}=JSON.parse(raw);
          const send=data=>queueMicrotask(()=>dispatchEvent(new CustomEvent('tubes-reply',{detail:{id,...data}})));
          if(op==='inventory')return send({movies:copies.filter(f=>args.sources.includes(f.source))});
          if(op==='movies'){
            // Native lookups include sibling editions. Inventory keys cannot open a movie.
            const song=source=>source.replace(/-v[0-9]+$/,'');
            const movies=copies.filter(f=>song(f.source)===song(args.source)).map(f=>{
              const key=crypto.randomUUID();
              playable.set(key,f.key);
              return {...f,key};
            });
            return send({movies});
          }
          if(op==='start'){
            transfers.push(args);
            state={...args,busy:true,message:'Downloading…',percent:50};
          }else if(op==='state'&&state.busy){
            state={...state,busy:false,done:true,percent:100};
            copies.push({name:state.name,source:state.source,key:String(copies.length+1),removable:true});
          }else if(op==='play'){
            const index=playable.get(args.key);
            if(!playable.delete(args.key))return send({error:'Invalid key'});
            const handle=broken?'badbad'+'0'.repeat(30):index.padStart(36,'0');
            return send({url:'/tube-movies/'+handle+'.mp4'});
          }else if(op==='release'){
            released.push(args);
            return send({released:true});
          }else if(op!=='state')throw Error('Unexpected request '+op);
          send({state});
          // Reopening Creator must rely on inventory, not the last transfer.
          if(state.done)state={busy:false};
        }};
    }""")
    p.tap('#farm-telephone')
    p.tap('[data-app=creator]')
    loaded.clear()
    saves = p.locator('button.creator-save')
    expect(saves).to_have_count(len(films))

    def check_saved(count):
        for i in range(len(films)):
            label = '^Saved' if i < count else '^Download'
            expect(saves.nth(i)).to_have_attribute('aria-label', re.compile(label))

    check_saved(0)
    expected = []
    for i, film in enumerate(films):
        saves.nth(i).tap()
        expected.append(dict(folder='movies', format='mp4', name=film.rsplit('/', 1)[-1], source=sources[i]))
        check_saved(i+1)
        assert p.evaluate('transfers') == expected
        if sources[i] in ('pixel-elastic-heart', 'pixel-chandelier', 'pixel-church-v2'):
            # Earlier editions must never mark a later one as saved on a fresh inventory.
            p.tap('.game-return')
            p.tap('[data-app=creator]')
            check_saved(i+1)
    expect(video).to_have_count(0)
    assert loaded == []
    for i in range(len(films)):
        # The saved checkmark and poster both open the exact archived copy.
        (saves if i < 2 else cuts).nth(i).tap()
        playing('/tube-movies/'+str(i+1).zfill(36)+'.mp4')
    assert not any(url in films for url in loaded)
    # On damage fall back to exactly that cut online, without replacing it.
    p.evaluate('window.broken=true')
    cuts.nth(0).tap()
    playing(films[0])
    assert p.evaluate('released.length') == len(films)+1
    assert p.evaluate('transfers') == expected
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
    print('PASS Creator catalog, web and native downloads, playback, version comparison, error recovery and media dock')
