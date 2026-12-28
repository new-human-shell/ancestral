"""Late work, a text that does not steal the keyboard, two people walking home."""
import importlib.util, os
from pathlib import Path
from playwright.sync_api import sync_playwright
spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,11,55)
    def shot(name):
        if os.getenv('BOOTH_SHOTS'):p.screenshot(path='/tmp/booth-'+name+'.png')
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
    def files():
        return p.evaluate("FarmLife.get('desk').files")
    def now():
        close()
        assert p.locator('#farm-now').is_visible()
        farm.click(p,'#farm-now')
        assert not errors,errors
        assert not farm.data(p)['time']['preview']
        assert farm.data(p)['area']=='rabbit'
    def state():
        return p.evaluate('FarmBooth.current()')
    def start():
        visit('phone')
        farm.click(p,'button[data-app="family"]')
        pick('booth')
    def future():
        farm.click(p,'#farm-clock')
        farm.click(p,'#life-years')
        pick('clocks')
        pick('marks')
        pick('age28')
        close()
        visit('phone')

    p.set_default_timeout(2200)
    initial={'/desk/booth-1.txt':'earlier file','/desk/here':'half <b> & tea'}
    p.evaluate("files=>FarmLife.set('desk',{files})",initial)
    start()
    shot('menu')
    pick('meet')
    assert farm.data(p)['area']=='ihop' and farm.data(p)['time']['lateLaptop']
    shot('arrival')
    pick('change','stay','work')
    shot('screens')
    pick('mine','file0')
    assert 'half <b> & tea' in words()
    pick('answer0')
    area=p.locator('[data-booth-page]')
    assert area.input_value()==initial['/desk/here']
    body='my comma <script> & tea\nthis one night'
    area.fill(body)
    area.focus()
    p.clock.fast_forward(16400)
    assert not errors,errors
    assert p.evaluate('document.activeElement===document.querySelector("[data-booth-page]")')
    assert 'Come to bed.' in words()
    shot('keyboard')
    pick('save','save')
    assert len(files())==3 and files()['/desk/booth-1-2.txt']==body
    assert all(files()[k]==v for k,v in initial.items())
    pick('notification','minute','edit')
    area.fill(body+'.')
    close()
    start()
    pick('resume')
    assert area.input_value()==body+'.'
    pick('save','done','fold','walk')
    assert files()['/desk/booth-1-3.txt']==body+'.'
    assert farm.data(p)['area']=='booth-lane'
    shot('rain')
    walk('receipt')
    pick('walk')
    for k in ['puddle','bus','shop','middle','tree','porch']:
        walk(k)
        if k=='middle':
            pick('sit')
            assert 'bench' in words()
        pick('walk')
        shot(k)
        friend=next(a for k,a in farm.actors(p).items() if 'booth-ramya' in k)
        assert abs(friend['x']-farm.data(p)['player']['x'])<58,friend
    walk('home')
    assert farm.data(p)['area']=='rabbit'
    shot('upstairs')
    pick('light','morning')
    assert 'this one night.' in words()
    shot('morning')
    pick('file')
    assert p.locator('#dx-text').input_value()==body+'.'
    now()
    future()
    assert 'In the lining' not in words()
    now()
    start()
    pick('album','paper1','share')
    assert 'Take it out' in words()
    close()
    future()
    pick('booth-papers','paper1')
    assert body.splitlines()[0] in words() and not p.locator('[data-choice=share]').count()
    shot('lining')
    now()
    # The regular IHOP breakfast order still works after hours.
    p.evaluate("FarmDay.previewMoment(Date.UTC(2027,0,2)/60000+1299);FarmGame.visitPlace('ihop')")
    p.clock.run_for(300)
    walk('booth')
    pick('order')
    assert 'pancakes' in words().lower(),words()
    close()
    p.set_viewport_size({'width':320,'height':615})
    walk('booth')
    pick('meet','open','topic1','answer1','pause','coming','fold','quiet')
    assert state()['quiet']
    walk('middle')
    assert not p.locator('.life-speaker').count()
    pick('sit','walk')
    now()
    start()
    pick('resume')
    assert farm.data(p)['area']=='booth-lane'
    walk('home')
    pick('present')
    assert not farm.data(p)['time']['preview'] and not state()
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        run(b)
        b.close()
    print('PASS Table seven, writing, walking, breakfast, a receipt in the lining, and returning home')
