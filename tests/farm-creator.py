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
    'v14/My-Eyes.mp4', 'v18/My-Eyes-V2.mp4',
    'v10/I-Drink-Your-Milkshake-YHWH.mp4', 'v16/I-Drink-Your-Milkshake-YHWH-V2.mp4',
    'v9/From-Gods-Perspective-YHWH.mp4',
    'v7/100-Years-Yahweh.mp4', 'v15/100-Years-Yahweh-V2.mp4',
    'v7/Milk-and-Honey-Yahweh.mp4', 'v15/Milk-and-Honey-Yahweh-V2.mp4', 'v19/Milk-and-Honey-Yahweh-V3.mp4',
    'v20/Milk-and-Honey-Yahweh-V4.mp4', 'v6/Bound-2-Yahweh.mp4',
    'v8/Elastic-Heart-Yahweh.mp4', 'v11/Elastic-Heart-YHWH-Abraham-V2.mp4',
    'v4/Chandelier-Yahweh.mp4', 'v5/Chandelier-Yahweh-V2.mp4', 'v12/Chandelier-Yahweh-V3.mp4',
    'v4/Take-Me-to-Church-Yahweh.mp4', 'v5/Take-Me-to-Church-Yahweh-V2.mp4', 'v12/Take-Me-to-Church-Yahweh-V3.mp4')]
sources = ['pixel-my-eyes', 'pixel-my-eyes-v2', 'pixel-milkshake', 'pixel-milkshake-v2', 'pixel-gods-perspective', 'pixel-100-years', 'pixel-100-years-v2',
           'pixel-milk-honey', 'pixel-milk-honey-v2', 'pixel-milk-honey-v3', 'pixel-milk-honey-v4', 'pixel-bound-2',
           'pixel-elastic-heart', 'pixel-elastic-heart-v2',
           'pixel-chandelier', 'pixel-chandelier-v2', 'pixel-chandelier-v3',
           'pixel-church', 'pixel-church-v2', 'pixel-church-v3']

titles = {
    'my-eyes': ('My Eyes', '2:51'),
    'milkshake': ('I Drink Your Milkshake', '4:30'), 'gods-perspective': ('From God’s Perspective', '4:02'),
    '100-years': ('100 Years', '1:42'), 'milk-honey': ('Milk & Honey', '1:33'), 'bound-2': ('Bound 2', '4:13'),
    'elastic-heart': ('Elastic Heart', '5:07'), 'chandelier': ('Chandelier', '3:51'), 'church': ('Take Me to Church', '4:16')
}
latest = [('my-eyes', 2), ('milkshake', 2), ('elastic-heart', 2), ('gods-perspective', 1), ('100-years', 2),
          ('milk-honey', 4), ('bound-2', 1), ('chandelier', 3), ('church', 3)]
earlier = [('my-eyes', 1), ('milkshake', 1), ('elastic-heart', 1), ('100-years', 1), ('milk-honey', 1), ('milk-honey', 2), ('milk-honey', 3),
           ('chandelier', 1), ('chandelier', 2), ('church', 1), ('church', 2)]


def index(key, version):
    return sources.index('pixel-' + key + (f'-v{version}' if version > 1 else ''))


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
    heading = p.locator('#modal-title')
    stair = p.locator('.creator-stair')
    cuts = p.locator('.creator-cut')
    expect(cuts).to_have_count(len(films))
    expect(p.locator('a.creator-save')).to_have_count(len(films))

    def poster(key, version):
        return p.locator(f'.creator-cut[data-work="{key}"][data-version="{version}"]')

    def save(key, version):
        return p.locator(f'.creator-cut[data-work="{key}"][data-version="{version}"] + .creator-save')

    def shelf(archive):
        expect(heading).to_have_text('The Nth Stair' if archive else 'Creator')
        expect(p.locator('.creator-archive' if archive else '.creator-premieres')).to_be_visible()
        expect(p.locator('.creator-premieres' if archive else '.creator-archive')).to_be_hidden()
        if not archive:
            expect(stair).to_have_text('The Nth Stair')
        visible = p.locator('.creator-cut:visible')
        assert visible.evaluate_all('els=>els.map(e=>[e.dataset.work, +e.dataset.version])') == [
            list(item) for item in (earlier if archive else latest)]

    def check_layout():
        p.evaluate('document.fonts.ready')
        for w, h in ((320, 568), (375, 667), (410, 630), (414, 736), (480, 640), (530, 320),
                     (568, 320), (780, 360), (355, 768), (390, 844), (960, 510), (1024, 768)):
            p.set_viewport_size(dict(width=w, height=h))
            # Short screens can scroll vertically. A wrapped title must not resize
            # a banner, run off its tile, or disappear behind the download button.
            p.wait_for_function("""() => {
              const shelf=document.querySelector('.creator-shelf:not([hidden])');
              const bounds=shelf.getBoundingClientRect();
              if(!shelf.clientHeight || shelf.scrollWidth>shelf.clientWidth+1 ||
                 bounds.top<0 || bounds.bottom>innerHeight+1)return false;
              const tiles=[...document.querySelectorAll('.creator-tile')].filter(t=>t.offsetWidth);
              const heights=t=>[t,t.querySelector('img'),t.querySelector('.creator-save')].map(e=>e.offsetHeight);
              const first=heights(tiles[0]);
              return tiles.every(tile=>{
                const b=tile.getBoundingClientRect();
                const still=tile.querySelector('img').getBoundingClientRect();
                const save=tile.querySelector('.creator-save').getBoundingClientRect();
                const range=document.createRange();
                range.selectNodeContents(tile.querySelector('.creator-caption'));
                return heights(tile).every((v,i)=>Math.abs(v-first[i])<=1) &&
                  b.left>=-1 && b.right<=innerWidth+1 && still.height>0 && save.width>=32 && save.height>=32 &&
                  [...range.getClientRects()].every(r=>r.left>=b.left-1 && r.right<=save.left+1 &&
                    r.top>=still.bottom-2 && r.bottom<=b.bottom+2);
              });
            }""")

    for archive, items in ((False, latest), (True, earlier)):
        if archive:
            stair.tap()
        shelf(archive)
        for key, version in items:
            title, duration = titles[key]
            if (key, version) == ('milkshake', 1):
                duration = '2:09'
            credit = {'my-eyes': 'YHWH & IX', 'milkshake': 'YHWH & IX', 'gods-perspective': 'YHWH'}.get(key, 'YHWH & Abraham')
            label = title + (f' · Version {version}' if archive else '')
            cut = poster(key, version)
            expect(cut).to_have_attribute('aria-label', label)
            expect(cut.locator('.creator-title')).to_contain_text(title)
            expect(cut.locator('.creator-caption small')).to_have_text(credit)
            expect(cut.locator('time')).to_have_text(duration)
            expect(cut.locator('img')).to_have_attribute('src', f'art/creator-{key}-{version}.webp')
            if key == 'my-eyes':
                expect(cut.locator('img')).to_have_css('object-position', '50% 28%')
            if archive:
                expect(cut.locator('.creator-version')).to_have_text(f'V{version}')
            else:
                expect(cut.locator('.creator-version')).to_have_count(0)
            link = save(key, version)
            expect(link).to_have_attribute('aria-label', 'Download ' + label)
            with p.expect_download() as result:
                link.tap()
            download = result.value
            film = films[index(key, version)]
            assert download.url == film + '?download=1'
            assert download.suggested_filename == film.rsplit('/', 1)[-1]
            assert download.path().read_bytes() == clip
            assert p.url == origin + '/index.html'
            expect(p.locator('.creator-banner')).to_be_visible()
        p.wait_for_function('() => [...document.querySelectorAll(".creator-cut img")].every(i=>i.naturalWidth)')
        check_layout()
    p.tap('.game-return')
    shelf(False)
    assert loaded == []
    video = p.locator('.creator-slot video')

    def playing(url):
        expect(video).to_have_attribute('src', url)
        p.wait_for_function('''() => {
          const v=document.querySelector('.creator-slot video');
          return !v.paused && !v.muted && v.volume>0 && v.currentTime>0 && v.videoWidth>0;
        }''')

    for key, version in latest:
        cut = poster(key, version)
        cut.tap()
        playing(films[index(key, version)])
        expect(p.locator('.creator-bar span')).to_have_text(titles[key][0])
        expect(p.locator('.creator-bar button:visible')).to_have_count(0)
        expect(cut).to_have_attribute('aria-current', 'true')
    # Inspect the earlier cuts from the current player without restarting it.
    stair.tap()
    shelf(True)
    playing(films[index('church', 3)])
    expect(p.locator('.creator-bar button:visible')).to_have_count(3)
    for key in ('milkshake', 'my-eyes', 'elastic-heart', '100-years'):
        poster(key, 1).tap()
        playing(films[index(key, 1)])
        expect(p.locator('.creator-bar button:visible')).to_have_count(2)
        p.tap('.creator-bar button:last-child')
        playing(films[index(key, 2)])
        expect(video).to_have_attribute('poster', f'art/creator-{key}-2.webp')
    # Switch cuts in either direction without losing the paused moment.
    tabs = p.locator('.creator-bar button')
    for key, start in (('milk-honey', 3), ('chandelier', 1)):
        poster(key, start).tap()
        playing(films[index(key, start)])
        p.tap('[data-movie=toggle]')
        p.tap('[data-movie=forward]')
        time = video.evaluate('v=>v.currentTime')
        assert 5 <= time < 10
        last = dict(latest)[key]
        expect(tabs).to_have_count(last)
        for version in (*range(last, 0, -1), last):
            tabs.nth(version-1).tap()
            expect(tabs.nth(version-1)).to_have_attribute('aria-pressed', 'true')
            expect(video).to_have_attribute('src', films[index(key, version)])
            expect(video).to_have_attribute('poster', f'art/creator-{key}-{version}.webp')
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
    poster('church', 1).tap()
    playing(films[church])
    tabs.nth(2).tap()
    playing(films[sources.index('pixel-church-v3')])
    tabs.nth(0).tap()
    playing(films[church])
    fail = True
    poster('church', 2).tap()
    expect(p.locator('.creator-error')).to_be_visible()
    fail = False
    p.tap('.creator-error button')
    playing(films[church_v2])
    p.tap('.game-return')
    expect(p.locator('.creator-banner')).to_be_visible()
    shelf(True)
    p.tap('.game-return')
    shelf(False)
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

    # Save originals first. They must not mark later editions as saved
    # when returning to Creator with a freshly scanned inventory.
    expected = []
    saved = {}

    def check_saved():
        for item in latest + earlier:
            label = '^Saved' if item in saved else '^Download'
            expect(save(*item)).to_have_attribute('aria-label', re.compile(label))

    check_saved()
    for archive, items in ((True, earlier), (False, latest)):
        if archive:
            stair.tap()
        shelf(archive)
        for item in items:
            i = index(*item)
            save(*item).tap()
            expected.append(dict(folder='movies', format='mp4', name=films[i].rsplit('/', 1)[-1], source=sources[i]))
            saved[item] = len(expected)
            check_saved()
            assert p.evaluate('transfers') == expected
        if archive:
            p.tap('.game-return')
            p.tap('.game-return')
            p.tap('[data-app=creator]')
            check_saved()
    expect(video).to_have_count(0)
    assert loaded == []
    for archive, items in ((False, latest), (True, earlier)):
        if archive:
            stair.tap()
        for i, item in enumerate(items):
            # The checkmark and poster both open the exact saved edition.
            (save if i < 2 else poster)(*item).tap()
            playing('/tube-movies/'+str(saved[item]).zfill(36)+'.mp4')
        p.tap('.game-return')
    assert not any(url in films for url in loaded)
    p.tap('.game-return')
    shelf(False)
    # On damage fall back to exactly that cut online, without replacing it.
    p.evaluate('window.broken=true')
    poster('my-eyes', 2).tap()
    playing(films[index('my-eyes', 2)])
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
