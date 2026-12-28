"""Test with the offline clock, real doors and touch UI. No save seeding."""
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
    def read():return p.evaluate("FarmLife.get('backroad',{})")
    def area():return farm.data(p)['area']
    def shot(label):
        if os.environ.get('ROAD_SHOTS'):
            p.screenshot(path='/tmp/backroad-'+label+'.png')
    def pause(n=140):
        p.clock.run_for(n)
        assert not errors,errors
        if p.locator('.bk').count():
            assert p.locator('.bk').evaluate('n=>n.scrollWidth<=n.clientWidth+2'),body()
            assert 'undefined' not in body(),body()
    def tap(selector):
        el=p.locator(selector)
        assert el.count()==1,(selector,body())
        reveal(p, el)
        el.evaluate('n=>n.scrollIntoView({block:"center",behavior:"instant"})')
        r=el.bounding_box()
        p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
        pause()
    def choose(*keys):
        for k in keys:tap(f'#modal [data-choice="{k}"]')
    def close():farm.click(p,'#modal .close')
    def op(k):
        p.evaluate('k=>FarmLife.open(k)',k)
        pause()
    def visit(k):
        p.evaluate('k=>FarmGame.visitPlace(k)',k)
        pause()
        assert area()==k,area()
    def arrive(k):
        for _ in range(60):
            if p.evaluate('modal.open'):break
            pause(500)
        assert p.evaluate('modal.open') and area()==k,(k,area(),farm.data(p)['near'],errors)
    def step(key,k):
        choose(key)
        arrive(k)
    def look(k):
        farm.walk(p,'look',k,'modal',30000)
        pause()
    def door(k,where):
        farm.walk(p,'portal',k,where,30000)
        pause()
    def later(k):
        if p.locator('#modal [data-choice=time]').count():step('time',k)

    visit('town')
    door('backroad','row-square')
    door('exit','town')
    visit('row-river')
    door('backroad','loop-strand')
    door('backroad','row-river')
    visit('neighborhood')
    door('backroad','neighbor-street')
    door('cutting','neighbor-cutting')
    door('backroad','backroad-yard')
    shot('start')
    assert not read()
    door('exit','loop-garage')
    look('object0')
    choose('turn0','turn1','turn0')
    assert read()['last']['minutes']==14
    choose('hold')
    assert read()['last']['minutes']==15 and 'exactly' in body()
    close()
    door('backroad','backroad-yard')
    look('rider')
    choose('start','leave')
    door('hill','backroad-hill')
    shot('hill')
    look('rider')
    choose('pedals','pedals','wheel','wheel','cross','leave')
    assert read()['ride']==[1]
    # A partly ridden route is a physical, restorable thing.
    p.reload()
    pause(420)
    assert read()['ride']==[1]
    op('backroad-basket')
    choose('ride')
    step('ride-ferry','backroad-ferry')
    shot('balance')
    choose('right','right','right','cross','leave')
    door('gate','backroad-gate')
    look('rider')
    choose('song','hold')
    assert read()['last']=={'path':[1,0,1],'minutes':15,'held':True}
    assert p.evaluate('FarmLoop.book("jocelyn").minutes')==15
    assert not farm.data(p)['time']['preview']
    close()
    door('exit','annex')
    door('backroad','backroad-gate')
    door('bank','backroad-bank')
    door('lights','backroad-lights')
    door('yard','backroad-yard')
    look('rider')
    choose('start')
    step('ride-lights','backroad-lights')
    choose('tick','tick','tick','cross')
    step('ride-bank','backroad-bank')
    choose('left')
    assert 'frog' in body()
    choose('right','left','left','right','right','cross')
    step('ride-gate','backroad-gate')
    choose('gate','hold','light')
    step('glass','neighbor-glass')
    choose('print0','left','left','burn','print1','right','burn')
    assert read()['prints']=={'0':True,'1':True}
    choose('invite')
    close()
    look('light')
    step('time','neighbor-glass')
    assert p.evaluate('FarmDay.time().minutes')==706
    choose('shoot','next','next','next')
    shot('print')
    assert read()['photo']

    choose('basket')
    step('bread','neighbor-oven')
    step('time','neighbor-oven')
    choose('take')
    step('paper','panera')
    choose('strip0','strip1','strip2','run')
    assert not read().get('pressRun')
    choose('strip1','strip2','strip0','run')
    assert read()['pressRun'] and not p.evaluate('FarmLife.get("regulars",{}).fold')
    choose('basket','book')
    assert not p.locator('[data-choice=eva]').count()
    step('library','jing-club')
    choose('loan1','bus')
    look('bus')
    choose('drop','hospital')
    look('book')
    choose('ruth','visit')
    look('mail')
    choose('read','backroad')
    step('eva','bindery-stacks')
    later('bindery-stacks')
    choose('take','leave')
    door('mirror','loop-book')
    look('stem')
    later('loop-book')
    choose('take')
    step('press','bindery-press')
    choose('head','stem','stem','stem')
    shot('press')
    choose('pull')
    step('chair','jing-club')
    later('jing-club')
    choose('seat0')
    assert read()['daisy']['seat']==0 and p.evaluate('FarmLife.get("quietForest").returned')
    choose('basket','radio')
    step('tower','loop-tower')
    choose('pitch0','down','backroad')
    step('radio','row-signal')
    later('row-signal')
    choose('note2')
    assert 'feedback' in body()
    choose('note1','note4','note2','note1','send')
    assert read()['echo']=={'call':[1,2,4,1],'reply':[1,4,2,1]}
    choose('basket','gift','for1')
    step('bring','jing-club')
    choose('leave-gift','tomorrow')
    shot('rack')
    assert area()=='backroad-yard'
    assert 'another bicycle' in body()
    close()
    op('overworld')
    tap('#modal [data-district=backroad]')
    tap('#modal [data-place=backroad-ferry]')
    assert area()=='backroad-ferry'
    saved=read()
    p.reload()
    pause(420)
    assert read()==saved and not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS back roads, two clocks, press and proof, first edition, bells and the second seat.')
