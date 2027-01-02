"""Play BTS House and install BTS Ideas and Telepathy from the gift booth in Seoul."""
from pathlib import Path
import json, os, runpy
from playwright.sync_api import sync_playwright
from ways import reveal
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,9,15)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    p.on('pageerror',lambda e:print(str(e),flush=True))
    ev=p.evaluate
    def step(n=200):
        p.clock.run_for(n)
        assert not errors,errors
    def tap(key):
        b=p.locator('[data-choice='+key+']')
        reveal(p,b)
        b.tap()
        step()
    def walk(kind,id,to):
        farm['walk'](p,kind,id,to)
        step()
    def shot(id):
        if folder:=os.getenv('SEOUL_SHOTS'):
            p.screenshot(path=Path(folder)/(id+'.png'))
    assert ev('FarmABCTablets.install()')
    ev('FarmTowns.airport()')
    step()
    ev("FarmLife.open('phone')")
    assert p.locator('[data-app=btsHouse]').count()==1
    assert not p.locator('[data-app=btsIdeas],[data-app=telepathy]').count()
    p.tap('[data-app=btsHouse]')
    assert ev('ABCHouse.bts()')
    p.tap('[data-age="4"]')
    step()
    p.tap('#abc-exit')
    assert ev("modal.open&&document.activeElement.dataset.app==='btsHouse'")
    p.tap('[data-shortcut=flights]')
    step()
    tap('book-flight')
    tap('to-seoul')
    tap('buy-ticket')
    tap('pocket-ticket')
    walk('look','board','modal')
    tap('board-flight')
    remaining=ev("FarmLife.get('activeFlight').endsAt-Date.now()")
    assert remaining>60000
    p.clock.fast_forward(remaining+50)
    step(1200)
    assert ev('FarmTowns.key')=='seoul'
    shot('icn')
    walk('portal','concert-bus','seoul-concert')
    shot('concert')
    world=farm['data'](p)
    assert world['near']['id']=='booth'
    assert world['bounds']['w']>1000
    for kind in ('beer','dog','wc'):
        assert sum(t['id'].split('-')[0]==kind for t in world['targets'])==3
    # Tap the real pixels. An overlapping screen used to steal the booth taps.
    def tap_map(name,dy=40,area=None):
        x,y=ev('''([key,dy])=>{
          const s=FarmGame.inspect(),c=s.camera,b=document.querySelector('#farm-canvas').getBoundingClientRect();
          const target=s.targets.find(t=>t.id===key);
          return [b.left+(target.x-c.x)*b.width/c.w,b.top+(target.y-dy-c.y)*b.height/c.h];
        }''',[name,dy])
        p.touchscreen.tap(x,y)
        for _ in range(20):
            step()
            if ev('area=>area ? FarmGame.inspect().area===area : modal.open',area):return
        raise AssertionError((name,x,y,farm['data'](p)['player']))
    tap_map('stage')
    assert p.locator('[data-choice=seoul-play]').count()==1
    tap('leave')
    tap_map('watch')
    assert p.locator('.seoul-screen canvas').is_visible()
    p.tap('[data-angle="2"]')
    assert p.locator('[data-angle="2"]').get_attribute('aria-pressed')=='true'
    shot('upper-deck')
    p.tap('[data-concert=expand]')
    assert not p.locator('.seoul-controls').is_visible()
    ev('handleBack()')
    assert p.locator('.seoul-controls').is_visible()
    p.tap('[data-concert=leave]')
    step()
    tap_map('booth')
    assert p.locator('[data-choice=bts-open]').count()==1
    tap('leave')
    walk('look','dog','modal')
    tap('mustard')
    walk('look','wc','modal')
    tap('wash')
    assert 'Hands washed' in p.inner_text('#modal')
    tap('leave')
    walk('look','beer','modal')
    tap('water')
    walk('look','view-east','modal')
    assert p.locator('[data-angle="2"]').get_attribute('aria-pressed')=='true'
    p.tap('[data-concert=leave]')
    step()
    walk('look','pair-east','modal')
    tap('pair-2')
    assert ev("FarmLife.get('seoulLight')")==2
    walk('look','stage','modal')
    tap('seoul-play')
    step(1600)
    p.tap('[data-note="0"]')
    p.tap('[data-note="1"]')
    assert 'lit a light' in p.inner_text('#modal')
    tap('leave')
    walk('look','booth','modal')
    shot('booth')
    gift=p.locator('[data-choice=telepathy]')
    assert gift.is_visible() and 'Install Telepathy' in gift.get_attribute('aria-label')
    assert p.locator('.phone-gift').count()==3
    assert not any(phrase in p.inner_text('#modal').lower() for phrase in ('for adults','grown-ups'))
    assert 'Open BTS House' in p.locator('[data-choice=bts-open]').get_attribute('aria-label')
    ev('window.AncestralNative.openBook=url=>window.bookURL=url')
    tap('telepathy-real')
    assert ev('window.bookURL')=='https://ld0.org/yhwh/ios/ancestral/telepathy/'
    assert not ev('FarmTelepathy.installed()')
    tap('telepathy')
    game=p.locator('#telepathy-reader[open]')
    assert game.is_visible() and ev('FarmTelepathy.installed()')
    assert ev('handleBack()')
    step()
    assert not game.count() and gift.is_visible() and 'Open Telepathy' in gift.get_attribute('aria-label')
    tap('telepathy')
    assert game.is_visible()
    assert ev('handleBack()')
    step()
    # Physical destinations remain available after install and never add
    # an icon as a side effect. Back restores the same three choices.
    tap('telepathy-real')
    for key,slug in [('bts-real','bts-house'),('ideas-real','bts-ideas')]:
        tap(key)
        assert 'grown-ups' not in p.inner_text('#modal').lower()
        shot(slug+'-install')
        for device,link in [('android','yhwh/android/'+slug+'.apk'),('apple','yhwh/ios/#'+slug),('browser',slug+'/')]:
            tap('gift-'+device)
            assert ev('window.bookURL')=='https://ld0.org/'+link
        tap('gift-back')
        assert gift.is_visible() and not ev('FarmBtsIdeas.installed()')
    tap('ideas-open')
    reader=p.locator('#bts-ideas-reader[open]')
    assert reader.is_visible() and ev('FarmBtsIdeas.installed()')
    cards=reader.locator('.pick')
    assert cards.count()==18
    shot('ideas')
    for dot in reader.locator('.sq').all():
        dot.tap()
    assert '사랑' in reader.locator('#answer').inner_text()
    reader.locator('#browse').tap()
    reader.locator('#q').press_sequentially('white whale')
    step()
    assert reader.locator('#q').input_value()=='white whale'
    assert 0<reader.locator('.pick:visible').count()<18
    assert ev('handleBack()')
    step()
    assert reader.locator('.pick:visible').count()==18
    cards.first.locator('summary').first.tap()
    step()
    cards.first.locator('[data-save]').tap()
    assert 'Saved' in cards.first.locator('[data-save]').inner_text()
    shot('idea-open')
    source=cards.first.locator('a[href^="https:"]').first
    source.tap()
    assert ev('window.bookURL')==source.get_attribute('href')
    links=reader.locator('a[href^="https:"]').evaluate_all('as=>as.map(a=>a.href)')
    native=Path(__file__).resolve().parents[1]/'app/src/main/assets/farm-bts-ideas-sources.js'
    assert set(links)==set(json.loads(native.read_text()))
    p.tap('[data-ideas=real]')
    assert ev('window.bookURL')=='https://ld0.org/bts-ideas/'
    assert ev('handleBack()')
    step()
    assert reader.is_visible() and not reader.locator('.pick[open]').count()
    assert ev('handleBack()')
    step()
    assert not reader.count() and 'Open BTS Ideas' in p.locator('[data-choice=ideas-open]').get_attribute('aria-label')
    tap('ideas-open')
    p.tap('[data-ideas=back]')
    step()
    tap('ideas-real')
    tap('gift-back')
    tap('bts-open')
    step()
    shot('bts-yard')
    assert ev('ABCHouse.bts()&&ABCHouse.age()===4')
    p.tap('[data-visit=angry]')
    step()
    assert p.locator('#abc-angry .ab-team button').count()==7
    shot('bts-angry')
    p.tap('[data-ab=back]')
    assert p.locator('#abc-yard').is_visible()
    p.tap('[data-visit=trace]')
    p.tap('#abc-hangul button:nth-child(3)')
    step()
    shot('bts-syllables')
    assert ev('ABCHouse.age()')==4
    assert '민윤기' in p.inner_text('#abc-example')
    p.tap('#abc-helper')
    assert p.locator('#abc-family .af-faces button').count()==8
    shot('bts-family')
    p.tap('.af-close')
    p.tap('#abc-exit')
    assert p.locator('#abc-yard').is_visible()
    p.tap('#abc-exit')
    assert p.locator('[data-choice=bts-open]').is_visible()
    tap('leave')
    assert not p.locator('#modal[open]').count()
    step()
    walk('portal','seoul-river','seoul-river')
    shot('river')
    # Both the stadium across the river and the roof in town are tappable.
    tap_map('seoul-concert',76,'seoul-concert')
    assert farm['data'](p)['near']['id']=='booth'
    walk('portal','exit','crossroads')
    shot('stadium')
    tap_map('seoul-concert',46,'seoul-concert')
    assert farm['data'](p)['near']['id']=='booth'
    walk('portal','seoul-river','seoul-river')
    walk('portal','exit','crossroads')
    shot('square')
    # Upgrading a save that traded a star must not add a duplicate icon.
    ev("FarmLife.set('btsHouseInstalled',true)")
    p.reload(timeout=30000)
    step(600)
    ev("FarmLife.open('phone')")
    shot('seoul-phone')
    assert p.locator('[data-app=telepathy]').count()==1
    p.tap('[data-app=telepathy]')
    step()
    assert game.is_visible()
    assert ev('handleBack()')
    step()
    assert not game.count() and ev('modal.open')
    assert p.locator('[data-app=btsIdeas]').count()==1
    p.tap('[data-app=btsIdeas]')
    step()
    assert reader.is_visible()
    assert cards.first.locator('[data-save]').get_attribute('aria-pressed')=='true'
    p.keyboard.press('Escape')
    step()
    assert ev("modal.open && document.activeElement.dataset.app==='btsIdeas'")
    assert not reader.count()
    assert p.locator('[data-app=btsHouse]').count()==1
    p.tap('[data-app=btsHouse]')
    assert ev('ABCHouse.bts()&&ABCHouse.age()===4')
    assert p.locator('[data-visit=angry]').is_visible()
    p.tap('#abc-exit')
    p.tap('[data-app=abcHouse]')
    assert ev('!ABCHouse.bts()&&ABCHouse.age()===3')
    assert not p.locator('[data-visit=angry]').count()
    p.tap('#abc-exit')
    ev("closeModal(); FarmKin.start('luna')")
    step()
    p.tap('#farm-telephone')
    assert not p.locator('[data-app=btsIdeas],[data-app=telepathy]').count()
    p.tap('[data-app=btsHouse]')
    assert ev('ABCHouse.bts()&&ABCHouse.age()===3')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS ICN arrivals, show, booth, BTS Ideas, Telepathy, phone, reload, separate saves and profiles')
