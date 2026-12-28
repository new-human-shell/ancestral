"""Two generations of experiments, art, books, errands and lantern night under the long table."""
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
    def save():return p.evaluate('FarmReach.read()')
    def close():farm.click(p,'#modal .close')
    def reload():
        p.reload()
        p.clock.run_for(300)
        check()

    def room(k):return farm.data(p)['area']=='reach-'+k
    def go(k):open_page('reach-'+k)
    def repeat(key,n):
        for i in range(n):tap(key)
    def bench(k,advanced):
        walk('portal',k,'reach-'+k)
        walk('look','lab')
        if k=='dock':
            tap('test')
            assert 'left end' in screen()
            tap('out')
            tap('select-1')
            repeat('out',2)
            tap('test')
        elif k=='tram':
            tap('socket')
            tap('test')
            assert 'loose plug' in screen()
            tap('socket')
            tap(1,'data-contact')
            tap(2,'data-contact')
            if advanced:
                tap('bank-1')
                tap(3,'data-contact')
            tap('test')
            p.clock.run_for(1900)
            check()
        elif k=='press':
            for i in [3,2,1,0]:tap('type-'+str(i))
            tap('pull')
            if advanced:
                assert 'other reading' in screen()
                tap('gap')
                tap('pull')
        elif k=='loft':
            tap(4,'data-hole')
            tap('hint')
            tap('undo')
            path=[0,4,8,5,2,4,6,3,0,1,2] if advanced else [1,3,7,5,1,4,7]
            for i in path:tap(i,'data-hole')
            tap('finish')
        elif k=='song':
            repeat('short',3 if advanced else 4)
            if advanced:
                tap('string-1')
                repeat('short',5)
            tap('pluck')
            tap('test')
        if not advanced:
            tap('design-'+str(int(k in ['dock','press','song'])))
            assert k in save()['homes'],save()
        else:
            assert k in save().get('returned',{}),(screen(),save())
        tap('square')
        assert room('square')
    # Everything here continues working in airplane mode, even across reloads.
    p.context.set_offline(True)
    open_page('annex')
    walk('portal','model','reach-square')
    walk('look','summit')
    assert 'telescope under a sheet' in screen()
    close()
    walk('portal','dock','reach-dock')
    walk('look','portrait')
    tap('stay')
    tap('stay-0')
    close()
    walk('portal','exit','reach-square')
    # One drawing can become a swatch for the lantern.
    open_page('draw')
    tap('lulu')
    p.fill('[aria-label="Caption"]','The <blue> boat')
    tap('pin')
    tap('reach-art')
    tap('cloth')
    assert save()['cloth']=='fridge' and 'The <blue> boat' in screen()
    close()
    go('square')
    keys=['dock','press','tram','loft','song']
    for k in keys:bench(k,False)
    assert save()['work']['loft']['cloth']['title'].endswith('The <blue> boat')
    assert save()['work']['tram']['program'][0]==6
    assert save()['work']['press']['line']=='LET THE TIDE IN'
    assert save()['work']['song']['lengths']==[12,8]
    assert save()['work']['dock']['total']==8
    assert save()['homes']==keys
    reload()
    # One parcel at a time, every shop both gives and receives.
    go('dock')
    walk('look','trade')
    for k in ['song','tram','press','loft','dock']:
        tap('take')
        tap('route')
        assert room(k)
        walk('look','trade')
        tap('hand')
        tap('counter')
    assert len(save()['delivered'])==5
    close()
    walk('look','portrait')
    tap('stay')
    assert 'From the day we met' in screen()
    close()
    walk('portal','exit','reach-square')
    walk('portal','hall','reach-hall')
    walk('look','books')
    tap('take')
    tap('lend')
    tap('read-press')
    walk('look','portrait')
    tap('read')
    tap('card')
    assert save()['loans'][0]['who']=='Lin'
    close()
    walk('portal','exit','reach-square')
    walk('portal','isle','reach-isle')
    walk('look','wheels')
    tap('run')
    p.clock.run_for(2600)
    assert 'too fast' in screen()
    tap('gear-24')
    tap('run')
    p.clock.run_for(2600)
    assert save()['sluice']
    close()
    walk('look','songbook')
    tap(1,'data-beat')
    tap('echo')
    p.clock.run_for(4800)
    tap('save')
    assert len(save()['tune'])==8
    close()
    walk('portal','exit','reach-square')
    walk('portal','orchard','reach-orchard')
    walk('look','words')
    tap('keep')
    close()
    walk('look','tree')
    tap('climb')
    close()
    walk('portal','exit','reach-square')
    before=p.evaluate('FarmYears.age()')
    walk('look','clock')
    tap('turn')
    assert save()['later'] and p.evaluate('FarmYears.age()')==before
    for k in keys:bench(k,True)
    assert save()['returned']['tram']['program']==[6,8]
    assert save()['returned']['press']['line']=='NOWHERE IS HOME'
    assert save()['returned']['song']['lengths']==[15,12,10]
    assert save()['returned']['dock']['total']==8.5
    walk('portal','summit','reach-summit')
    walk('look','eye')
    tap('call')
    assert 'Nobody hears' in screen()
    repeat('left',2)
    tap('call')
    for n in [4,3,4,3]:
        repeat('right',n)
        tap('call')
    assert save()['festival'] and 'lantern night' in screen()
    tap('play')
    tap('letter')
    message='One <i>question</i> for tomorrow.'
    p.fill('[aria-label="A line for the next class"]',message)
    tap('leave')
    assert message in screen() and p.locator('.rc-slip i').count()==0
    tap('annex')
    assert farm.data(p)['area']=='annex'
    reload()
    assert save()['carved']==message
    assert p.evaluate('FarmReach.ferry()')==dict(open=True,taught=True,later=True,wheel='blue',supplied=True,lights=True)
    p.emulate_media(reduced_motion='reduce')
    for width,height in [(320,640),(690,340)]:
        p.set_viewport_size(dict(width=width,height=height))
        for k in keys:
            go(k)
            p.evaluate('FarmReach.use("lab")')
            p.clock.run_for(150)
            check()
            close()
    p.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    run(browser)
    browser.close()
print('PASS ten rooms, two generations, drawing, ten experiments, five favors, library, garden, tune and lantern night')
