"""Videos lists actual Tubes downloads and rescans only folders the user chose."""
import os
import runpy
import tempfile
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
movies = runpy.run_path(str(Path(__file__).with_name('farm-home-movies.py')))
assets = Path(__file__).resolve().parents[1]/'app/src/main/assets'
origin = 'https://appassets.androidplatform.net'


def run(browser, clip):
    page, errors = farm['household'](browser, 13, 30)
    page.set_default_timeout(5500)
    ev = page.evaluate

    def serve(route):
        url = route.request.url
        path = urlparse(url).path.lstrip('/')
        if not url.startswith(origin+'/'):
            if "/api/weather/" not in url:
                errors.append(url)
            return route.abort()
        if path.startswith('tube-movies/'):
            return route.fulfill(content_type='video/webm', body=clip)
        file = (assets/path).resolve()
        if assets in file.parents and file.is_file():
            return route.fulfill(path=file)
        return route.abort()

    page.route('**/*', serve)
    page.goto(origin+'/index.html',timeout=45000)
    page.context.set_offline(True)
    ev("""()=>{
      window.saved=[
        {key:'a',source:'tH2w6Oxx0kQ',name:'My renamed song.mp4'},
        {key:'b',name:'sia-chandelier.mp3'},
        {key:'c',source:'pixel-chandelier',name:'Chandelier-Yahweh.mp4'},
        {key:'d',name:'not a download.mp4'}];
      window.trees=[];window.released=[];window.opened=[];window.requests=[];window.removed=[];
      const handles=new Map();
      window.TubeFiles={request(raw){
        const {id,op,folder,url,key,source}=JSON.parse(raw);
        requests.push(op);
        const reply=data=>queueMicrotask(()=>window.dispatchEvent(new CustomEvent('tubes-reply',{detail:{id,...data}})));
        if(op==='inventory'||op==='movies')return reply({movies:saved.map(m=>{
          const row={...m};
          if(m.source)row.removable=true;
          if(op==='movies'){row.key='play-'+m.key;handles.set(row.key,row);}
          return row;
        })});
        if(op==='removeTubeDownload'){
          const row=handles.get(key);
          if(!row?.removable||row.source!==source)return reply({error:'Choose a download again.'});
          handles.delete(key);
          removed.push({key,source});
          saved=saved.filter(m=>'play-'+m.key!==key);
          return reply({removed:true});
        }
        if(op==='videoFolders')return reply({folders:structuredClone(trees)});
        if(op==='addVideoFolder'){
          const row={key:'A',label:'Movies & <home>',files:[]};
          trees.push(row);return reply({folder:row});
        }
        if(op==='removeVideoFolder'){
          trees=trees.filter(t=>t.key!==folder);return reply({removed:true});
        }
        if(op==='openVideo'||op==='play'){
          if(op==='play'&&!handles.delete(key))return reply({error:'Invalid playback handle.'});
          opened.push(key);
          return reply({url:'/tube-movies/'+crypto.randomUUID()+'.webm'});
        }
        if(op==='release'){released.push(url);return reply({released:true});}
      }};
      FarmVideos.open();
    }""")
    assert page.locator('[data-reels]').all_text_contents()==['Downloads','Local']
    assert page.locator('[data-reels=downloads][aria-pressed=true]').is_visible()
    assert not page.locator('.reel-shorts,[data-film]').count()
    rows=page.locator('.video-list .video-row')
    expect(rows).to_have_count(3)
    assert 'Dust in the Wind' in rows.first.inner_text()
    assert '16-bit' in rows.nth(1).inner_text() and 'Audio' in rows.last.inner_text()
    assert ev("!requests.includes('videoFolders')")
    rows.nth(1).tap()
    video=page.locator('.video-slot video')
    expect(video).to_have_js_property('readyState',4)
    assert ev("opened.join()==='play-c'")
    page.tap('[data-movie=toggle]')
    ev('handleBack()')
    assert ev('released.length===1')
    # A download deleted after the list opened must never stream.
    ev("saved=saved.slice(1)")
    rows.first.tap()
    expect(page.locator('.movie-status')).to_contain_text('Download unavailable')
    expect(rows).to_have_count(2)
    page.tap('[data-reels=device]')
    page.tap('[data-movie=folder]')
    expect(page.locator('.video-folder bdi')).to_have_text('Movies & <home>')
    expect(rows).to_have_count(0)
    ev("trees[0].files.push({key:'k1',name:'Birthday.webm'})")
    page.clock.run_for(8200)
    expect(rows).to_have_count(1)
    rows.first.tap()
    expect(video).to_have_js_property('readyState',4)
    assert ev("opened.at(-1)==='k1'")
    ev("window.decoder=document.querySelector('.video-slot video');trees[0].files.push({key:'k2',name:'A new one.webm'});window.dispatchEvent(new Event('focus'))")
    expect(rows).to_have_count(2)
    assert video.evaluate('v=>v===decoder&&!v.paused')
    page.tap('[data-movie=toggle]')
    ev('handleBack()')
    assert ev('released.length===2')
    ev("saved.push({key:'v2',source:'pixel-chandelier-v2',name:'Chandelier-Yahweh-V2.mp4'},{key:'e',source:'2vjPBrBU-TM',name:'Chandelier original.mp4'})")
    ev("closeModal(); FarmVideos.open()")
    expect(page.locator('[data-reels=downloads]')).to_have_attribute('aria-pressed','true')
    # Cancel leaves playback alone. Confirming on the next long press
    # removes only the animation with a fresh native key.
    expect(rows).to_have_count(4)
    expect(rows.filter(has_text='16-bit V2')).to_have_count(1)
    film=rows.filter(has_text='16-bit V1')
    film.tap()
    expect(video).to_have_js_property('readyState',4)
    touch=page.context.new_cdp_session(page)
    dialog=page.locator('dialog.tube-manage')
    def hold_film():
        film.scroll_into_view_if_needed()
        box=film.bounding_box()
        point=dict(x=box['x']+box['width']/2,y=box['y']+box['height']/2)
        touch.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[point]))
        page.clock.run_for(640)
        touch.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        # The confirmation can appear directly beneath the first finger.
        assert ev("!requests.includes('removeTubeDownload')")
        expect(dialog).to_be_visible()
        expect(dialog.locator('button.tube-remove')).to_contain_text('Chandelier-Yahweh.mp4')
    hold_film()
    dialog.locator('button.tube-keep').tap()
    expect(dialog).not_to_be_visible()
    assert ev("!requests.includes('removeTubeDownload')&&released.length===2&&opened.length===3")
    expect(video).to_be_visible()
    hold_film()
    dialog.locator('button.tube-remove').tap()
    expect(dialog).not_to_be_visible()
    expect(video).to_have_count(0)
    expect(film).to_have_count(0)
    expect(rows).to_have_count(3)
    expect(rows.filter(has_text='16-bit V2')).to_have_count(1)
    expect(rows.first).to_contain_text('Chandelier')
    expect(rows.last).to_contain_text('Audio')
    assert ev('removed')==[{'key':'play-c','source':'pixel-chandelier'}]
    assert ev("saved.map(m=>m.key).join()==='b,d,v2,e'&&released.length===3&&opened.length===3")
    assert ev("trees[0].files.map(f=>f.key).join()==='k1,k2'")
    # Both V3 downloads open the correct local copy, even with an earlier cut saved.
    ev("""saved.push({key:'sia3',source:'pixel-chandelier-v3',name:'Chandelier-Yahweh-V3.mp4'},
                     {key:'church3',source:'pixel-church-v3',name:'Take-Me-to-Church-Yahweh-V3.mp4'});
          closeModal();FarmVideos.open()""")
    expect(rows).to_have_count(5)
    for title,key in [('Chandelier','sia3'), ('Take Me to Church','church3')]:
        film=rows.filter(has_text=f'{title} · 16-bit V3')
        expect(film).to_have_count(1)
        film.tap()
        expect(video).to_have_js_property('readyState',4)
        assert ev("opened.at(-1)")=='play-'+key
        page.tap('[data-movie=toggle]')
        ev('handleBack()')
    # Creator premieres can be downloaded and played offline without a Tubes playlist entry.
    ev("""saved.push({key:'bound',source:'pixel-bound-2',name:'Bound-2-Yahweh.mp4'},
                     {key:'years',source:'pixel-100-years',name:'100-Years-Yahweh.mp4'},
                     {key:'years2',source:'pixel-100-years-v2',name:'100-Years-Yahweh-V2.mp4'},
                     {key:'milk',source:'pixel-milk-honey',name:'Milk-and-Honey-Yahweh.mp4'},
                     {key:'milk2',source:'pixel-milk-honey-v2',name:'Milk-and-Honey-Yahweh-V2.mp4'},
                     {key:'milk3',source:'pixel-milk-honey-v3',name:'Milk-and-Honey-Yahweh-V3.mp4'},
                     {key:'milk4',source:'pixel-milk-honey-v4',name:'Milk-and-Honey-Yahweh-V4.mp4'},
                     {key:'heart',source:'pixel-elastic-heart',name:'Elastic-Heart-Yahweh.mp4'},
                     {key:'heart2',source:'pixel-elastic-heart-v2',name:'Elastic-Heart-YHWH-Abraham-V2.mp4'},
                     {key:'piano',source:'pixel-gods-perspective',name:'From-Gods-Perspective-YHWH.mp4'},
                     {key:'eyes',source:'pixel-my-eyes',name:'My-Eyes.mp4'},
                     {key:'eyes2',source:'pixel-my-eyes-v2',name:'My-Eyes-V2.mp4'},
                     {key:'shake',source:'pixel-milkshake',name:'I-Drink-Your-Milkshake-YHWH.mp4'},
                     {key:'shake2',source:'pixel-milkshake-v2',name:'I-Drink-Your-Milkshake-YHWH-V2.mp4'});
          closeModal();FarmVideos.open()""")
    expect(rows).to_have_count(19)
    assert ev("FarmTubes.videos.downloads().then(rows=>rows.filter(r=>r.track.filmOnly).every(r=>"
              "r.track.poster===FarmCreator.catalog.get(r.track.source)[r.version-1].poster))")
    for title,artist,key in [('Bound 2','YHWH & Abraham','bound'), ('100 Years','YHWH & Abraham','years'),
                             ('100 Years','YHWH & Abraham','years2'), ('Milk & Honey','YHWH & Abraham','milk'),
                             ('Milk & Honey','YHWH & Abraham','milk2'), ('Milk & Honey','YHWH & Abraham','milk3'),
                             ('Milk & Honey','YHWH & Abraham','milk4'),
                             ('Elastic Heart','YHWH & Abraham','heart'),
                             ('Elastic Heart','YHWH & Abraham','heart2'),
                             ('From God’s Perspective','YHWH','piano'),
                             ('My Eyes','YHWH & IX','eyes'), ('My Eyes','YHWH & IX','eyes2'),
                             ('I Drink Your Milkshake','YHWH & IX','shake'),
                             ('I Drink Your Milkshake','YHWH & IX','shake2')]:
        version=int(key[-1]) if key[-1].isdigit() else 1
        film=rows.filter(has_text=f'{title} · Version {version}')
        expect(film).to_have_count(1)
        expect(film).to_contain_text(artist)
        film.tap()
        expect(video).to_have_js_property('readyState',4)
        assert ev("opened.at(-1)")=='play-'+key
        page.tap('[data-movie=toggle]')
        ev('handleBack()')
    page.tap('[data-reels=device]')
    expect(rows).to_have_count(2)
    ev('trees[0].files.shift();document.dispatchEvent(new Event("visibilitychange"))')
    expect(rows).to_have_count(1)
    expect(rows.first).to_have_text('A new one.webm')
    page.tap('.video-folder button')
    expect(rows).to_have_count(0)
    assert not ev("JSON.stringify(FarmLife.copy()).includes('Birthday.webm')")
    # The separate town walk keepsake is still playable at its original stop.
    ev("closeModal();FarmTowns.walk('seattle');FarmGame.visitPlace('town-walk')")
    farm['walk'](page,'look','view','modal')
    page.locator('[data-choice=walk-video]').tap()
    assert 'Seattle' in page.locator('.reel-head').inner_text()
    assert ev("FarmLife.get('reels').includes('seattle')")
    assert not errors,errors
    page.close()


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as td, sync_playwright() as pw:
        clip=movies['clip'](Path(td),'movie.webm','320x180')
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser,clip['buffer'])
    print('PASS local playback, long-press download removal, deleted copies and folder refresh')
