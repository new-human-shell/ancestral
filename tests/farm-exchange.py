"""Two checks, a research night, the paper exchange and a photo to bring home."""
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright
import importlib.util
import os

spec=importlib.util.spec_from_file_location('farm',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,10,0)
    p.set_default_timeout(3500)
    def check():
        assert not errors,errors
        if p.locator('.little-life').count():
            assert p.locator('.little-life').evaluate('n=>n.scrollWidth<=n.clientWidth+2')
    def open_page(id):
        p.evaluate('id=>FarmLife.open(id)',id)
        p.clock.run_for(250)
        check()
    def walk(kind,key,expected='modal'):
        farm.walk(p,kind,key,expected,31000)
        p.clock.run_for(150)
        check()
    def screen():return p.locator('#modal').inner_text()
    def tap(key,selector='data-choice'):
        button=p.locator(f'#modal [{selector}="{key}"]')
        assert button.count()==1,(key,screen())
        reveal(p, button)
        button.evaluate('n=>n.scrollIntoView({block:"center",behavior:"instant"})')
        rect=button.bounding_box()
        p.touchscreen.tap(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
        p.clock.run_for(150)
        check()
    def save():return p.evaluate('FarmExchange.read()')
    def close():farm.click(p,'#modal .close')
    def reload():
        p.reload()
        p.clock.run_for(300)
        check()

    # Start with the regular who remembers the diner order.
    open_page('exchange-office')
    walk('portal','exit','ihop')
    walk('person','walk:Chef')
    tap('exchange')
    assert '100' in screen() and '110' in screen()
    tap('office')
    walk('look','terminal')
    tap('lock')
    assert not save().get('locked')
    tap('0')
    assert '+24' in screen()
    tap('lock')
    assert save()['locked'] and '+4' in screen()
    tap('fee')
    assert save()['compared'] and '-4' in screen()
    tap('switch')
    assert '+12' in screen()
    tap('board')
    message='The other days <weren’t> free & clear.'
    p.fill('[aria-label="Research note"]',message)
    tap('note')
    assert save()['note']==message and message in screen()
    close()
    walk('portal','street','exchange-street')
    walk('look','cart')
    tap('black')
    tap('floor')
    walk('person','past:exchange-bev')
    tap('coffee')
    assert 'bev' in save()['served']
    close()
    walk('look','tickets')
    tap('b1','data-ticket')
    tap('stamp')
    assert not save().get('stamped')
    for i,(price,buys,sells) in enumerate([
        (10,[0,2,3],[0,1,3]),(11,[1,3,4],[1,2,4]),(10,[0,2,4],[0,2,3])]):
        if i==2:
            tap('p9')
            tap('stamp')
            assert 'tie' in screen()
        tap('p'+str(price))
        for j in buys:tap('b'+str(j),'data-ticket')
        for j in sells:tap('s'+str(j),'data-ticket')
        tap('stamp')
        assert len(save()['stamped'])==i+1,(screen(),save())
        if i<2:tap('next')
    close()
    walk('portal','exit','exchange-street')
    walk('look','cart')
    tap('milk')
    tap('floor')
    walk('person','past:exchange-parker')
    tap('coffee')
    close()
    walk('portal','exit','exchange-street')
    walk('look','cart')
    tap('empty')
    tap('up')
    walk('person','past:exchange-lou')
    tap('coffee')
    assert len(save()['served'])==3
    close()
    walk('look','camera')
    tap('look-2')
    tap('pose')
    tap('pass')
    # The original reconciliation, visitor badge and audible bell.
    tap('0','data-away')
    tap('1','data-away')
    tap('0','data-away')
    tap('0','data-away')
    tap('0','data-away')
    assert p.evaluate('FarmLife.get("elsewhere").rang')
    close()
    walk('look','prints')
    tap('frame-2')
    tap('bath')
    assert not save().get('print')
    for _ in range(3):tap('out')
    for _ in range(3):tap('more')
    tap('bath')
    assert save()['print']==dict(when=2,pose=2,hood=True)
    tap('backside')
    p.fill('[aria-label="A note for breakfast"]',message)
    tap('fold')
    tap('dock')
    walk('portal','ihop','ihop')
    walk('person','walk:Chef')
    tap('exchange')
    assert 'Everybody else turned around' in screen()
    tap('read')
    assert message in screen()
    reload()
    assert len(save()['stamped'])==3 and save()['note']==save()['inscription']==message
    open_page('exchange-street')
    walk('portal','darkroom','exchange-darkroom')
    walk('look','line')
    assert 'No glare' in screen()
    tap('again')
    tap('frame-0')
    tap('out')
    for _ in range(3):tap('more')
    tap('bath')
    assert save()['print']['when']==0 and save()['inscription']==message
    close()
    walk('portal','dock','exchange-ferry')
    walk('portal','exit','exchange-street')
    walk('portal','taxi','trading')
    walk('look','tape')
    tap('1','data-away')
    assert farm.data(p)['area']=='exchange-office'
    p.evaluate("FarmLife.start({profile:{id:'ramya',name:'Ramya'}})")
    assert save()=={}
    for width,height in [(320,640),(690,340)]:
        p.set_viewport_size(dict(width=width,height=height))
        for k in ['terminal','tickets','cart','news','camera','ring','wake','letter']:
            p.evaluate('k=>FarmExchange.use(k)',k)
            p.clock.run_for(100)
            check()
    p.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    run(browser)
    browser.close()
print('PASS research, three batches, coffee, visitor badge, opening bell, three photographs and return')
