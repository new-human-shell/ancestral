"""Exercise download UI, scoped folders and progress using a stand-in mobile bridge."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 14, 0)
    p.set_default_timeout(4500)
    p.context.set_offline(True)
    p.clock.resume()
    p.evaluate("""()=>{
      window.transfers=[];window.scans=[];
      window.copies=[{name:'carl-orff-o-fortuna.mp3',key:'1'},
                     {name:'My movie.mp4',source:'vEOZLQ3d1FI',key:'2'}];
      let state={busy:false};
      window.TubeFiles={request(raw){
        const {id,op,...args}=JSON.parse(raw);
        function reply(data){queueMicrotask(()=>window.dispatchEvent(
          new CustomEvent('tubes-reply',{detail:{id,...data}})))}
        if(op==='inventory'){scans.push(args.sources);return reply({movies:copies});}
        if(op==='movies')return reply({movies:copies});
        if(op==='folders')return reply({folders:[{key:'downloads',label:'Downloads'}]});
        if(op==='pick')return reply({folder:{key:'a',label:'My music'}});
        if(op==='children')return reply({folders:args.folder==='a'?[{key:'b',label:'Weekend'}]:[]});
        if(op==='start'){
          transfers.push(args);
          if(window.missing)return reply({error:'Install YTDL with Update All.'});
          state={...args,busy:true,message:'Converting…',percent:60};
        }
        if(op==='cancel')state={busy:false,message:'Cancelled'};
        if(window.complete){
          window.complete=false;
          state={...state,busy:false,done:true};
          copies.push({key:'3',name:state.name,source:state.source});
        }
        reply({state});
      }};
      window.AncestralGPT={playRecord:()=>{},stopRecord:()=>{},recordFrame:(...f)=>window.slot=f};
      FarmLife.open('phone')
    }""")

    def tap(selector):
        p.locator(selector).first.tap()
        assert not errors, errors

    def back():
        tap('.game-return')

    def snap(key):
        if os.environ.get('TUBES_SHOTS'):
            p.screenshot(path=str(Path(os.environ['TUBES_SHOTS'])/(key+'.png')))

    tap('[data-app=score]')
    p.wait_for_selector('.mix-row canvas[data-art]')
    assert p.evaluate('scans.length===1 && new Set(scans[0]).size===34 && ["pixel-chandelier","pixel-church","pixel-chandelier-v2","pixel-church-v2","pixel-chandelier-v3","pixel-church-v3"].every(id=>scans[0].includes(id))')
    def arrow(key):
        return p.locator('[data-choice=record-el-'+key+'] + .tube-save')
    assert p.locator('.mix-row .tube-save:visible').count()==26
    assert arrow('nietzsche').is_hidden() and arrow('samuel').is_hidden()
    assert arrow('spread-sheet-music').is_visible()
    assert p.locator('.mix-list .mix-like').count()==28
    snap('shelf')
    tap('[data-choice=record-el-nietzsche] ~ .mix-like')
    tap('[data-choice=score-liked]')
    assert arrow('nietzsche').is_hidden() and p.locator('.mix-cue small').inner_text()=='Carl Orff'
    tap('[data-choice=score-all]')
    p.evaluate("copies.shift();document.dispatchEvent(new Event('visibilitychange'))")
    assert arrow('nietzsche').is_visible() and arrow('samuel').is_hidden()
    tap('.mix-row .tube-save')
    assert p.locator('.tube-heading small').inner_text()=='Kansas'
    snap('choice')
    tap('[data-format=mp3]')
    assert not p.locator('.tube-fix').count()
    assert p.locator('.tube-preview').inner_text()=='kansas-dust-in-the-wind.mp3'
    assert p.locator('.tube-destination span').inner_text()=='Music/Ancestral'
    snap('name')
    p.fill('#tube-file','A & B (Live!)_#1')
    assert p.locator('.tube-preview').inner_text()=='a-and-b-live-1.mp3'
    tap('.tube-destination')
    snap('places')
    tap('.tube-pick')
    snap('inside')
    tap('.tube-folders button')
    tap('.tube-default')
    assert p.locator('.tube-destination span').inner_text()=='Weekend'
    assert p.evaluate('transfers')==[]
    tap('.tube-start')
    assert p.evaluate('transfers')==[dict(source='tH2w6Oxx0kQ',format='mp3',
                                        name='a-and-b-live-1.mp3',folder='b')]
    tap('.tube-end')
    assert p.locator('.tube-status').inner_text()=='Cancelled'
    tap('.tube-end')
    tap('[data-choice=record-el-chandelier]')
    p.wait_for_function('()=>window.slot?.[2]>0')
    snap('playing')
    tap('.mix-playing .tube-save')
    p.wait_for_function('()=>window.slot?.[2]===0')
    tap('[data-format=mp4]')
    assert p.locator('.tube-destination span').inner_text()=='Movies/Ancestral'
    p.evaluate('window.missing=true')
    tap('.tube-start')
    assert 'YTDL' in p.locator('.tube-message').inner_text()
    p.evaluate('window.missing=false')
    tap('.tube-start')
    assert p.evaluate('transfers.at(-1)')==dict(source='2vjPBrBU-TM',format='mp4',
                                                name='sia-chandelier.mp4',folder='movies')
    back()
    p.wait_for_function('()=>window.slot?.[2]>0')
    tap('.tube-transfer')
    p.evaluate('window.complete=true')
    p.wait_for_function("()=>document.querySelector('.tube-status')?.textContent==='Saved'")
    tap('.tube-end')
    assert arrow('chandelier').is_hidden() and p.locator('.mix-playing .tube-save').is_hidden()
    back()
    tap('.mix-row .tube-save')
    tap('[data-format=mp3]')
    assert p.locator('.tube-destination span').inner_text()=='Weekend'
    tap('.tube-destination')
    tap('.tube-folders button')
    tap('.tube-once')
    assert p.locator('.tube-destination span').inner_text()=='Music/Ancestral'
    tap('.tube-start')
    assert p.evaluate('transfers.at(-1)')==dict(source='tH2w6Oxx0kQ',format='mp3',
                                               name='kansas-dust-in-the-wind.mp3',folder='music')
    back()
    p.evaluate('window.complete=true')
    arrow('dawkins').wait_for(state='hidden')
    arrow('spread-sheet-music').tap()
    tap('[data-format=mp3]')
    assert p.locator('.tube-preview').inner_text()=='yhwh-astounding.mp3'
    assert p.locator('.tube-destination span').inner_text()=='Weekend'
    for w,h in ((320,568),(736,380),(390,844)):
        p.set_viewport_size(dict(width=w,height=h))
        assert p.locator('#modal').evaluate('m=>m.scrollWidth<=m.clientWidth+1')
    # A transfer can follow the player from Creator into Tubes. It must not
    # create a new song or offer to save the original recording there.
    p.evaluate("closeModal();FarmLife.open('phone')")
    tap('[data-app=creator]')
    tap('[data-work=bound-2] + button.creator-save')
    back()
    tap('[data-app=score]')
    tap('.tube-transfer')
    assert p.locator('.tube-heading b').inner_text()=='Bound 2'
    assert p.locator('.tube-filename').inner_text()=='Bound-2-Yahweh.mp4'
    assert p.locator('.mix-list .mix-like').count()==28
    assert p.evaluate("!scans.at(-1).includes('pixel-bound-2') && !scans.at(-1).includes('BBAtAM7vtgc')")
    tap('.tube-end')
    p.wait_for_function("()=>document.querySelector('.tube-status').textContent==='Cancelled'")
    assert not errors,errors
    p.close()


def browser_downloads(browser):
    p, errors = farm['household'](browser, 14, 0)
    p.set_default_timeout(5500)
    p.clock.resume()
    assert p.evaluate('!window.TubeFiles')
    home = p.url
    films = [('chandelier', '2vjPBrBU-TM', 'Chandelier-Yahweh-V3.mp4'),
             ('genesis', 'PVjiKRfKpPI', 'Take-Me-to-Church-Yahweh-V3.mp4')]
    base = 'https://ld0.org/ancestral/tubes/v12/'
    # Cross-origin downloads need a server attachment. Give each a distinct
    # payload so the browser must actually save the right response.
    def serve(route):
        url = route.request.url
        for key, source, name in films:
            if url == base + name + '?download=1':
                return route.fulfill(body=key.encode(), content_type='video/mp4',
                    headers={'Content-Disposition': f'attachment; filename="{name}"'})
            if url.startswith('https://www.youtube-nocookie.com/embed/' + source + '?'):
                return route.fulfill(content_type='text/html', body='<html></html>')
        route.abort()

    p.context.route('**/*', serve)
    p.tap('#farm-telephone')
    p.tap('[data-app=score]')
    assert p.locator('.mix-row a.tube-animated').count() == 2
    for key, source, name in films:
        cue = f'[data-choice=record-el-{key}]'
        p.tap(cue)
        original = p.locator('.mix-playing a[aria-label="Open original recording"]')
        for selector in (cue + ' ~ a.tube-animated', '.mix-playing a.tube-animated'):
            link = p.locator(selector)
            assert link.get_attribute('download') == name
            with p.expect_download() as result:
                link.tap()
            saved = result.value
            assert saved.url == base + name + '?download=1' and saved.suggested_filename == name
            assert saved.path().read_bytes() == key.encode()
            assert p.url == home and original.is_visible()
            assert original.get_attribute('href') == f'https://www.youtube.com/watch?v={source}&t=0s'
            assert p.locator('.mix-stage iframe').get_attribute('src').startswith(
                'https://www.youtube-nocookie.com/embed/' + source + '?')
    assert not errors, errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')) as b:
            run(b)
            browser_downloads(b)
    print('PASS audio, video, preview, folder grants, default, use once, cancellation, player visibility and browser V3 downloads')
