"""Take the green bus from Main Street. Visit all seven doors, fill the windows and ride again."""
import importlib.util, os
from pathlib import Path
from ways import follow_home_note
from playwright.sync_api import sync_playwright
spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,10,30)
    def shot(name):
        if os.getenv('ROW_SHOTS'):p.screenshot(path='/tmp/row-'+name+'.png')
    def pick(*keys):
        for key in keys:
            sel=f'[data-choice="{key}"]'
            assert p.locator(sel).count(),(key,words(),errors)
            farm.click(p,sel)
            assert not errors,errors
    def close():
        if p.evaluate('modal.open'):farm.click(p,'#modal .close')
    def words():
        return p.locator('#modal').inner_text()
    def visit(k):
        p.evaluate('k=>FarmLife.open(k)',k);p.clock.run_for(200)
        assert not errors,errors
    def walk(key,person=False,area=None):
        farm.walk(p,'person' if person else 'portal' if area else 'look',key,area or 'modal',24000)
        assert not errors,errors
    def wait():
        for _ in range(30):
            p.clock.run_for(300)
            assert not errors,errors
            if p.evaluate('modal.open'):return
        raise AssertionError((farm.data(p)['area'],farm.actors(p)))
    walk('town',area='town')
    walk('bus')
    pick('ride','ride')
    assert 'driver' in words()
    pick('station')
    assert farm.data(p)['area']=='row-square'
    shot('square')
    walk('wash',area='row-wash')
    shot('wash')
    assert {'row:debbie','row:breezy'}<=set(farm.actors(p))
    walk('row:debbie',True)
    pick('listen')
    assert 'Breezy' in words() and 'Debbie' in words()
    shot('friends')
    pick('quiet')
    walk('instructions')
    pick('sheet0')
    assert 'cross' in words()
    pick('sheet1','sheet3','sheet5','sheet6','sheet2','sheet4')
    shot('turtle')
    pick('ramp','bus','ride','stop','next')
    assert 'End of the line' in words()
    pick('station')
    for room,obj,seq in [
        ('signal','voice','sir note1 air'),
        ('lockup','measure','start next stop why'),
        ('cinema','film','cut2 cut0 cut3 cut1 next next next next'),
        ('river','supper','tile0 tile1 tile2 walk'),
        ('table','slides','next next next answer white'),
        ('studio','hand','crop swap keep'),
        ('roof','wind','bus')
    ]:
        walk(room,area='row-'+room)
        shot(room)
        walk(obj)
        shot(room+'-open')
        pick(*seq.split())
        close()
        walk('exit',area='row-square')
    walk('bus')
    assert 'All seven' in words(),words()
    pick('ride','next')
    shot('windows')
    pick(*(['next']*6))
    shot('bus')
    pick('joke','tape')
    assert 'Side B' in words()
    close()
    p.reload();p.clock.run_for(350)
    assert p.evaluate("FarmRow.entry('night').tape")
    visit('last-bus')
    pick('ride','stop','off')
    wait()
    assert 'Debbie' in words() and 'row:debbie' in farm.actors(p)
    close()
    assert len(p.evaluate("FarmRow.entry('night').guests"))==7
    p.set_viewport_size({'width':320,'height':640})
    for k in p.evaluate('FarmRow.keys'):
        visit('station-row')
        pick(k,'work')
        wait()
        assert p.evaluate('k=>FarmRow.name(k)',k) in words() and 'row:'+k in farm.actors(p),(k,words())
        assert p.evaluate('document.querySelector("#modal").scrollWidth<=innerWidth')
        if k=='sakura' and p.locator('[data-choice="greet"]').count():
            pick('greet')
        pick('more')
        close()
    visit('station-row')
    pick('breezy','present')
    follow_home_note(p)
    assert farm.data(p)['area']=='rabbit' and not farm.data(p)['time']['preview']
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            run(b)
    print('Station Row passed, including seven windows, paired dialogue, nine maps, the bus and trips in time.')
