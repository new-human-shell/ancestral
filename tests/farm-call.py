"""One clock from the bedside through the hall and back to the kitchen."""
import importlib.util, os
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import journey

spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)

def run(browser):
    p,errors=farm.household(browser,11,14,vacation=True)
    def pick(k):
        sel=f'[data-choice="{k}"]'
        assert p.locator(sel).count(),(k,p.locator('#modal').inner_text(),errors)
        farm.click(p,sel)
        assert not errors,errors
    def state():
        return p.evaluate("FarmCallClock.state()")
    def shot(name):
        if os.getenv('CALL_SHOTS'):p.screenshot(path='/tmp/call-'+name+'.png')
    def words():
        return p.locator('#modal').inner_text()
    def rota():
        p.evaluate("FarmLife.open('on-call')")
    samples=p.evaluate("""()=>{
      const q=[],epoch=Date.UTC(2020,0,6)/86400000;
      for(let i=0;i<1400;i++){const x=FarmCallClock.on(epoch+i);if(x)q.push(x);}
      return q;
    }""")
    assert len(samples)==1000
    assert all(a['end']<b['start'] for a,b in zip(samples,samples[1:]))
    assert sum(x['night'] for x in samples)==300
    for i in range(0,1000,100):
        assert [sum(x['kind']==k for x in samples[i:i+100]) for k in ['quiet','long','lost']]==[97,2,1]
    p.evaluate('FarmGame.visitParents()')
    assert farm.data(p)['area']=='parents'
    farm.walk(p,'look','pager','modal')
    pick('day')
    assert state()['phase']=='ring' and not state()['a']['night']
    shot('pager')
    pick('pack')
    pick('car')
    assert state()['phase']=='road' and 'mark' not in farm.actors(p)
    pick('visit')
    assert state()['phase']=='inside' and farm.data(p)['area']=='call-street'
    shot('street')
    farm.walk(p,'portal','lobby','call-hall')
    assert 'past:call-mark' not in farm.actors(p)
    shot('lobby')
    farm.walk(p,'look','doors','modal')
    pick('coffee')
    pick('sit')
    assert 'loose wheel' in words()
    pick('doors')
    assert state()['phase']=='hall'
    farm.walk(p,'person','past:call-mark','modal')
    pick('wait')
    assert state()['phase']=='back'
    pick('home')
    assert farm.data(p)['area']=='parents' and farm.actors(p)['mark']['trip']
    # The kitchen is behind the living room in the expanded floor plan.
    for _ in range(36):
        if not farm.actors(p)['mark']['trip']:break
        p.clock.run_for(500)
    assert not farm.actors(p)['mark']['trip'],farm.actors(p)['mark']
    farm.walk(p,'person','mark','modal')
    assert 'pies' in words() and 'empty bag' in words(),words()
    pick('sit')
    pick('morning')
    pick('present')
    assert farm.data(p)['time']['preview'] and 'time travel' in words()
    journey(p,'home')
    assert not farm.data(p)['time']['preview']
    p.evaluate('FarmGame.visitParents()')
    rota()
    pick('night')
    assert state()['phase']=='ring' and state()['a']['night']
    pick('pack')
    pick('car')
    assert 'mark' not in farm.actors(p)
    pick('wait')
    assert state()['phase']=='kitchen'
    farm.walk(p,'person','mark','modal')
    assert 'stove light' in words()
    shot('kitchen')
    pick('leave')
    for kind in ['long','lost']:
        x=next(q for q in samples if q['kind']==kind)
        p.evaluate('n=>FarmDay.previewMoment(n)',x['inside'])
        assert state()['phase']=='inside' and state()['a']['kind']==kind
        assert 'mark' not in farm.actors(p)
        rota()
        pick('now')
        pick('home')
        farm.walk(p,'person','mark','modal')
        assert kind!='lost' or 'sit here' in words()
        pick('tea')
        if kind=='lost':assert 'died' in words()
        pick('stay')
        shot(kind)
        if kind=='lost':assert 'vacuum' in words()
        pick('dry')
        pick('morning')
        pick('record')
        pick('turn')
        assert 'anybody there' in words()
        pick('leave')
        p.evaluate('n=>FarmDay.previewMoment(n)',x['home'])
        farm.walk(p,'person','mark','modal')
        pick('sit')
        if kind=='lost':assert 'sugar' in words() and 'died' not in words()
        pick('leave')
    p.reload()
    p.clock.run_for(300)
    p.evaluate("FarmLife.open('second-cup')")
    assert 'porcelain' in words()
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            run(b)
    print('One thousand calls, daytime, bedside, hospital, homecoming, long stay, loss and record passed.')
