"""Five trips to Riverside, including a detour home mid-crossing."""
import importlib.util, os
from pathlib import Path
from playwright.sync_api import sync_playwright
spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,11,55)
    def shot(name):
        if os.getenv('THURSDAY_SHOTS'):p.screenshot(path='/tmp/thursday-'+name+'.png')
    def words():
        return p.locator('#modal').inner_text()
    def pick(*keys):
        for key in keys:
            sel=f'[data-choice="{key}"]'
            assert p.locator(sel).count(),(key,words(),errors)
            farm.click(p,sel)
            assert not errors,errors
    def close():
        if p.evaluate('modal.open'):farm.click(p,'#modal .close')
    def visit(k):
        p.evaluate('k=>FarmLife.open(k)',k);p.clock.run_for(150)
        assert not errors,errors
    def walk(k,area=None):
        farm.walk(p,'portal' if area else 'look',k,area or 'modal',40000)
        assert not errors,errors

    def state():
        return p.evaluate("FarmThursday.state()")
    def work(k):
        close()
        p.evaluate("k=>FarmThursday.work(k)",k)
        p.clock.run_for(170)
        assert not errors,errors
    def until_docked():
        for _ in range(100):
            if p.evaluate("modal.open"):return
            p.clock.run_for(500)
            assert not errors,errors
        raise AssertionError(farm.data(p)['player'])
    p.set_default_navigation_timeout(20000)
    p.set_default_timeout(2300)
    visit('station-row')
    pick('thursday','supper3')
    assert farm.data(p)['area']=='thursday-car'
    shot('siding')
    farm.walk(p,'person','thursday:debbie','modal',30000)
    pick('work','apple','paper','book','theory','ask','apple','two','friend','work','room0')
    for j in range(3):
        if j:pick('nextroom')
        moves=p.evaluate('j=>FarmThursdayKitchen.plan(j,FarmThursdayKitchen.starts[j]).map(m=>m.key)',j)
        assert moves
        if not j:
            pick('hint','lead','undo')
            shot('move')
        pick(*moves)
    assert state()['moved']==[0,1,2]
    pick('next','travel')
    assert farm.data(p)['area']=='thursday-pier'
    walk('sakura')
    pick('one','go','nextwalk','go','retry','right','right','right','go','nextwalk','go','on')
    work('erin')
    pick('go','stop','next','stop','next','wave','past','wait')
    close()
    walk('chart')
    pick('tickets','age8','travel')
    work('leda')
    pick('watch','watch','watch','guess0','show','look','her')
    work('isha')
    pick('photo0','plus','plus','go','look','print','nextphoto','plus','plus','plus','plus','go','look','print')
    assert state()['picture']['i']==1
    pick('next','travel')
    walk('avery')
    pick('cut','scene2','yes','scene5','yes','scene3','yes','sound','people','next','next','tail','next','travel')
    assert state()['film']==[2,5,3] and len(state()['marks'])==7
    walk('table')
    pick('film','next','next','tail','ring','debbie','boat','go')
    assert farm.data(p)['area']=='thursday-river'
    until_docked()
    pick('aboard','route','breezy')
    until_docked()
    assert 'YES' in words()
    pick('aboard','go')
    shot('boat')
    visit('phone')
    pick('present')
    assert farm.data(p)['area']=='rabbit'
    assert p.evaluate('FarmYears.age()')==3
    p.reload()
    p.clock.run_for(450)
    assert state()['aboard']==['debbie','breezy']
    visit('see-you-thursday')
    pick('tickets','age28','travel')
    assert set(farm.actors(p))=={'thursday:debbie','thursday:breezy'}
    walk('table')
    pick('boat','go')
    for k in ['isha','leda','avery','sakura','erin']:
        walk(k)
        pick('aboard')
        if k!='erin':pick('go')
    pick('eat','seats')
    assert 'cuff' in words()
    pick('chair0','chair6')
    assert 'French fry' in words()
    pick('eat','box','return','move','eat','cut','stay')
    assert len(farm.actors(p))==7
    assert farm.data(p)['area']=='thursday-car'
    shot('table')
    for k in state()['aboard']:
        p.evaluate('k=>FarmThursday.talk(k)',k)
        if p.locator('[data-choice=both]').count():pick('both')
        close()
    farm.click(p,'#farm-now')
    assert farm.data(p)['area']=='rabbit'
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        run(b)
        b.close()
    print('PASS Riverside at five different ages, seven works, a river crossing and the eighth seat')
