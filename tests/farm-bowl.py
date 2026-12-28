"""An offline bowl of ongoing stories. Use real actions, then recover from
a pre-bowl save, keep a private note and try a future story provider."""
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright
import importlib.util
import os

spec=importlib.util.spec_from_file_location('farm',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,11,0)
    p.context.set_offline(True)
    p.set_default_timeout(3500)
    def body():return p.locator('#modal').inner_text()
    def get(k):return p.evaluate('k=>FarmLife.get(k)',k)
    def take(label):
        if os.environ.get('BOWL_SHOTS'):
            p.screenshot(path='/tmp/bowl-'+label+'.png')
    def pause(n=100):
        p.clock.run_for(n)
        assert not errors,errors
        if p.locator('.db').count():
            assert p.locator('.db').evaluate('n=>n.scrollWidth<=n.clientWidth+2'),body()
    def tap(selector):
        el=p.locator(selector)
        assert el.count()==1,(selector,body())
        reveal(p, el)
        el.evaluate('n=>n.scrollIntoView({block:"center",behavior:"instant"})')
        r=el.bounding_box()
        p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
        pause(130)
    def choose(*keys):
        for k in keys:tap(f'#modal [data-choice="{k}"]')
    def close():tap('#modal .close')
    def op(k):
        p.evaluate('k=>FarmLife.open(k)',k)
        pause()
    def pick(k):tap(f'#modal [data-pick="{k}"]')
    def ids():return p.locator('[data-pick]').evaluate_all('els=>els.map(e=>e.dataset.pick)')
    def tab(n):tap(f'#modal [data-drawer="{n}"]')

    tap('#farm-clock')
    tap('#life-bowl')
    assert not ids()
    close()
    op('journal')
    choose('bowl')
    assert not ids()
    take('new')
    choose('start','try-clock','start')
    assert get('westArcade')['walk']['active']
    close()
    op('papertrain')
    choose('start')
    assert get('papertrain')['current']=='yard'
    close()
    op('on-time')
    choose('mail-0')
    assert get('timeRead')==[0]
    close()
    assert get('bowlRecent')[:3]==['letters','rail','noon']
    op('bowl')
    assert ids()[:3]==['letters','rail','noon']
    pick('noon')
    assert '5 minutes' in body()
    choose('resume','resume')
    assert get('westArcade')['walk']['active']
    close()

    op('bowl')
    pick('rail')
    choose('resume','start')
    assert p.locator('.pt-brief').count()
    close()
    op('bowl')
    pick('rail')
    choose('note')
    p.locator('.db textarea').fill('Remember <i>that</i> track.')
    choose('keep')
    assert '<i>that</i>' in body() and not p.locator('.db i').count()
    choose('pocket')
    assert ids()[0]=='rail'
    pick('letters')
    choose('pocket')
    pick('noon')
    choose('pocket','swap-letters')
    assert get('doorBowl')['pocket']==['noon','rail']
    close()
    p.reload()
    pause(300)
    op('map')
    choose('bowl')
    tab(1)
    assert ids()==['noon','rail'] and 'Remember' not in body()
    pick('rail')
    assert 'Remember' in body()
    choose('note','erase','tuck')
    assert 'rail' not in ids()
    tab(2)
    pick('rail')
    assert 'Remember' not in body()
    choose('tuck')
    assert 'rail' in ids()
    close()

    # Restoring an old save without an order index still works.
    p.evaluate("""()=>{
      FarmLife.merge({bowlRecent:[],everyThursday:{aboard:['debbie','breezy']},
        campus:{layers:1},briar:{plates:['barn']},homeSong:{view:'wash'},
        paperExchange:{locked:true},lightRide:{wheel:[0,0,0,0]}});
      FarmLife.set('bowlRecent',[]);
    }""")
    before=p.evaluate('JSON.stringify(localStorage)')
    p.set_viewport_size({'width':320,'height':620})
    op('bowl')
    assert len(ids())==6
    take('six')
    choose('next')
    assert ids()
    take('next')
    choose('prev')
    assert p.locator('[data-pick]').evaluate_all('a=>a.every(b=>b.offsetHeight>=44&&b.offsetWidth>=44)')
    assert p.evaluate('JSON.stringify(localStorage)')==before
    close()
    p.evaluate("FarmLife.set('everyThursday',{aboard:['debbie','breezy']})")
    op('bowl')
    assert ids()[1]=='thursday'
    pick('thursday')
    assert '2 of seven' in body()
    choose('resume')
    assert farm.data(p)['area']=='thursday-river'
    tap('#farm-now')
    assert farm.data(p)['area']=='rabbit'
    p.evaluate("FarmLife.merge({everyThursday:{meal:true}})")
    op('bowl')
    tab(2)
    pick('thursday')
    assert 'eighth place' in body()
    close()
    p.evaluate("FarmLife.set('campus',{layers:1})")
    p.set_viewport_size({'width':780,'height':380})
    op('bowl')
    pick('coastclass')
    take('coast')
    choose('resume')
    assert farm.data(p)['area']=='campus-dig'
    for _ in range(45):
        if p.evaluate('modal.open'):break
        pause(500)
    assert p.evaluate('modal.open')
    close()

    p.evaluate("""()=>{
      window.takeOut=FarmBowl.register({key:'lanternField',id:'lantern',icon:'star',name:'A cut star',
        title:'An afternoon',place:'Outside',read:s=>s.on&&{what:'An open gate.',hint:'Try it.',
        action:'Back to the car',route:'coast-drive'}});
      FarmLife.set('lanternField',{on:true});
    }""")
    op('bowl')
    pick('lantern')
    assert 'open gate' in body()
    choose('resume')
    assert p.evaluate('modal.open')
    close()
    p.evaluate('takeOut()')
    op('bowl')
    assert 'lantern' not in ids()
    close()
    p.evaluate('FarmDay.visit()')
    pause(250)
    op('bowl')
    assert not ids() and 'at home' in body()
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS local return paths, paper railway, lunch walk, pockets, notes, shelf, old saves and extra stories.')
