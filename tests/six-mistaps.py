"""Press near the edges of real controls. Only a deliberate exit may lose a scene."""
from pathlib import Path
from random import Random
import os
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
linked = runpy.run_path(str(Path(__file__).with_name('space_access.py')))['linked']

local_assets = runpy.run_path(str(Path(__file__).with_name('local-assets.py')))['local_assets']

def run(browser):
    with local_assets(browser,day) as local:
        exercise(local)

def exercise(browser):
    p, errors = day['household'](browser, 14, 15, vacation=True)
    linked(p)
    p.set_default_timeout(4500)
    ev = p.evaluate
    p.on('filechooser', lambda chooser: chooser.set_files([]))
    ev("""()=>{
        if(modal.open) closeModal();
        FarmLife.set('sixMusic','silent');
        window.game=()=>modal.querySelector('.six-game');
        window.line=()=>game().querySelector('.six-speech')?.textContent;
        window.files=()=>JSON.stringify(FarmSixProgress.entries());
        window.old=files();
    }""")
    def tap(selector):
        p.locator(selector).tap()
        p.clock.fast_forward(70)

    def preview(name):
        ev('name=>FarmSixQuest.open(name)',name)
        p.clock.run_for(100)

    # Return from the actual Narrative launcher, including a filtered list.
    ev("FarmNarrative.open()")
    p.locator('#st input[type=search]').fill('Jarrod')
    row = p.locator('[data-destination=story-opening]')
    row.tap()
    p.clock.run_for(100)
    assert ev("line().includes('COVID') && CSS.highlights.has('farm-unread')")
    tap('.six-next')
    assert ev("line().includes('COVID') && !CSS.highlights.has('farm-unread')")
    tap('.six-next')
    assert ev("line().includes('Aw, man.')")
    for i in range(6):
        p.clock.run_for(850)
        p.clock.fast_forward(1800)
        if ev("line().includes('I really wanted to see you')"):
            break
        tap('.six-next')
    assert ev("line().includes('I really wanted to see you')")
    before=ev('line()')
    for w,h in [(355,768),(396,768),(320,568),(844,390),(768,1024)]:
        p.set_viewport_size({'width':w,'height':h})
        p.clock.run_for(150)
        assert ev("""()=>{
          const b=game().querySelector('.six-next'),r=b.getBoundingClientRect();
          const box=game().querySelector('.six-speech'),face=box.querySelector('canvas').getBoundingClientRect();
          const text=box.querySelector('p').getBoundingClientRect();
          const pseudo=getComputedStyle(b,'::before');
          return pseudo.content==='none'&&pseudo.animationName==='none'&&b.textContent==='Next'&&
            face.right<text.left&&r.top>=Math.max(face.bottom,text.bottom)&&r.bottom<=innerHeight;
        }"""),(w,h)
        tap('.six-head [data-exit]')
        assert p.locator('.six-confirm').count()
        ev('handleBack()')
        assert ev('line()')==before
        tap('[aria-label="Replay a scene"]')
        tap('.six-recent summary')
        assert p.locator('.six-recent p').first.inner_text().startswith('Jason')
        tap('.six-recent summary')
        tap('[data-chapter=calls]')
        assert ev("""()=>{
          const dialog=game().querySelector('.six-confirm');
          const accept=dialog.querySelector('[data-accept]'),cancel=dialog.querySelector('[data-cancel]');
          const a=accept.getBoundingClientRect(),c=cancel.getBoundingClientRect();
          return accept.textContent==='Switch scene'&&cancel.textContent==='Keep playing'&&
            accept.matches('.six-primary:focus')&&!cancel.matches('.six-primary')&&
            (innerWidth>innerHeight?c.right<a.left&&c.top===a.top:a.bottom<c.top&&a.left===c.left);
        }"""),(w,h)
        tap('.six-confirm [data-cancel]')
        assert ev('line()')==before
        tap('[data-music]')
        ev('handleBack()')
        assert ev('line()')==before
    tap('.six-next')
    p.clock.run_for(1200)
    assert ev("""()=>{
      const box=game().querySelector('.six-speech');
      return box.querySelector('h3').textContent==='Jarrod'&&
        box.querySelector('canvas').getBoundingClientRect().left>box.querySelector('p').getBoundingClientRect().right;
    }""")
    tap('.six-head [data-exit]')
    tap('.six-confirm [data-accept]')
    assert p.locator('#st input[type=search]').input_value()=='Jarrod'
    assert ev("document.activeElement.dataset.destination==='story-opening'")
    ev('closeModal()')

    # At the end of the reunion a new action replaces Next under the same thumb.
    p.set_viewport_size({'width':390,'height':844})
    preview('encore')
    ev("""()=>{
      for(let i=0;i<48&&!line()?.includes('Where to bring you back.');i++)
        game().querySelector('.six-next').click();
    }""")
    p.clock.run_for(850)
    assert ev("line().includes('Where to bring you back.')")
    tap('.six-next')
    sticker=p.get_by_role('button',name='Put the sticker on')
    sticker.tap()
    assert sticker.is_visible()
    p.clock.run_for(480)
    sticker.tap()
    assert p.get_by_text('A good Wednesday',exact=True).is_visible()
    # Open every test chapter with a fresh test state. Probe the edges of
    # changing controls, where a double tap could land on something different.
    rng=Random(731)
    chapters=ev("['opening','street',...FarmSixQuest.chapters.slice(0,-1).flatMap(([,items])=>items.map(([id])=>id))]")
    count=0
    for n,name in enumerate(chapters):
        w,h=[(396,768),(320,568),(844,390),(768,1024)][n%4]
        p.set_viewport_size({'width':w,'height':h})
        preview(name)
        for selector in ['.six-next','.six-head [data-music]','.six-head [data-exit]', '.six-head button','.six-controls button','.six-display']:
            r=p.locator(selector+':visible').first.bounding_box(timeout=500) if p.locator(selector+':visible').count() else None
            if not r:continue
            x=round(r['x']+rng.choice([0,r['width']]))+rng.randint(-8,8)
            y=round(r['y']+r['height']/2)+rng.randint(-9,9)
            if not (1<=x<w-1 and 1<=y<h-1):continue
            for _ in range(2):
                p.touchscreen.tap(x,y)
                p.clock.fast_forward(60)
                count+=1
                assert ev("modal.open&&!!game()&&game().querySelector('.six-pct b').textContent==='TEST'"),(name,x,y)
                assert not errors,(name,errors)
            for _ in range(3):
                if not ev("!!game().querySelector('.six-confirm,.six-playlist:not([hidden]),.six-admin:not([data-outside]),.eric-inspect')"):break
                ev('handleBack()')
        assert ev('files()===old'),name
    print('PASS',len(chapters),'chapters,',count,'edge taps, portrait sides, reveal, recent dialogue and return to Narrative')
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(args=['--allow-file-access-from-files'],executable_path=os.getenv('CHROMIUM_EXECUTABLE') or os.getenv('CHROMIUM')) as b:
        run(b)
