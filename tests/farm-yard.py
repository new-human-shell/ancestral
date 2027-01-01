"""One season in a minute. Exercise a whole garden cycle and the fishing timer."""
import os
import runpy
from ways import reveal
from pathlib import Path
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    page,errors=day['household'](browser,10,10)
    page.set_default_timeout(6000)
    def tool(key):
        b=page.locator(f'[data-tool="{key}"]')
        if key=='pack' or b.get_attribute('aria-pressed')!='true':
            b.tap()
    def use(key):
        page.evaluate("id=>{const t=FarmGame.inspect().targets.find(x=>x.id===id);if(!t)throw Error(id);FarmYard.use(t)}",key)
    def bag():
        return page.evaluate("FarmLife.get('yard')")
    def press(key):
        b=page.locator(f'#modal [data-choice="{key}"]')
        reveal(page,b)
        b.tap()
    def view():
        return page.evaluate("FarmYard.visual({id:'soil:10:181',resource:'soil'})")
    def advance(ms):
        page.clock.fast_forward(ms)
        page.clock.run_for(120)
        assert not errors,errors

    page.evaluate("FarmYard.addSeeds(6)")
    tool('seeds')
    use('soil:10:181')
    press('bean')
    assert view()['stage']=='seed' and view()['watered'] and bag()['water']==5
    # Rain starts growth immediately. Checking a wet bed costs no water or energy.
    before=bag()
    tool('can')
    use('soil:10:181')
    assert bag()==before
    advance(16000)
    assert view()['stage']=='sprout'
    advance(45000)
    assert view()['stage']=='ripe'
    tool('sickle')
    use('soil:10:181')
    assert view()['stage']=='bare' and bag()['stuff']['bean']==1
    tool('line')
    use('pond')
    def phase():
        return page.evaluate("document.querySelector('.angling')?.dataset.phase")
    press('angle')
    page.clock.run_for(700)
    assert phase()=='wait'
    page.keyboard.press('y')
    assert phase()=='miss' and 'fish' not in bag()['stuff']
    press('angle')
    page.clock.run_for(3800)
    assert phase()=='bite'
    # Hook, lift the net, then pulse Y to keep it near the middle.
    page.keyboard.down('y')
    page.clock.run_for(336)
    page.keyboard.up('y')
    assert phase()=='reel'
    for _ in range(18):
        page.clock.run_for(416)
        if phase()!='reel':break
        page.keyboard.down('y')
        page.clock.run_for(80)
        page.keyboard.up('y')
    assert bag()['stuff']['fish']==1
    assert page.locator('#modal-title').inner_text() in page.evaluate("FarmFish.list('austin','fresh')")
    press('done')
    use('pond')
    page.keyboard.press('y')
    page.clock.run_for(7300)
    assert phase()=='miss' and bag()['stuff']['fish']==1
    press('leave')
    # Exhaustion or failed storage must leave both inventory and collision intact.
    page.evaluate("FarmLife.merge({yard:{...FarmLife.get('yard'),energy:0,rested:Date.now()}})")
    before=bag()
    tool('pick')
    use('rock:128:106')
    assert bag()==before
    press('rest')
    before=bag()
    assert before['energy']==12
    page.evaluate("()=>{window.write=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('full')}}")
    use('rock:128:106')
    assert bag()==before
    page.evaluate("()=>{Storage.prototype.setItem=window.write}")
    use('rock:128:106')
    def stones(q):
        return sum(d['amount'] for d in q.get('debris',[]) if d['drop']=='stone')
    assert stones(bag())==2 and bag()['energy']==11
    # A chert boulder needs five blows at starting strength.
    for hit in range(1,6):
        use('rock:213:216')
        after=bag()
        assert after['energy']==11-hit and after['blows']==1+hit
        assert stones(after)==(2 if hit<5 else 4)
        assert after['damage'].get('rock:213:216')==(hit if hit<5 else None)
    tool('pack')
    assert page.locator('.yard-counts div').filter(has_text='Bean').locator('b').inner_text()=='1' and not errors,errors
    page.close()

if __name__=='__main__':
    with sync_playwright() as pl:
        with pl.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            run(b)
    print('PASS planting, watering, growth, harvesting, casting, missed bites, exhaustion and write failure')
