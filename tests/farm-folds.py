"""An old piece of lined paper. Six places to pick it up, in any order."""
import importlib.util
import os
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright

spec=importlib.util.spec_from_file_location('day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,14,0)
    p.set_default_timeout(3000)
    requests=[]
    p.on('request',lambda r:requests.append(r.url) if r.url.startswith(('http:','https:','ws:','wss:')) else None)
    def screen():return p.locator('#modal').inner_text()
    def load(id):p.evaluate('id=>FarmLife.open(id)',id)
    def desk(id):p.evaluate('id=>FarmDesk.open(id)',id)
    def store():return p.evaluate('FarmFolds.read()')
    def touch(loc):
        assert loc.count(),(loc,screen())
        target=loc.first
        reveal(p, target)
        target.evaluate("b=>b.scrollIntoView({block:'center',behavior:'instant'})")
        rect=target.bounding_box()
        p.touchscreen.tap(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
        p.clock.run_for(50)
        assert not errors,errors
    def choose(label,selector='#modal button'):touch(p.locator(selector).filter(has_text=label))
    def tap(selector):touch(p.locator(selector))
    def reload():
        p.reload()
        p.clock.run_for(300)
        assert not errors,errors
    def command(line):
        p.fill('#dx-command',line)
        choose('Run','.dx-view button')
    def check_layout():
        assert p.locator('.dx-view').evaluate('b=>b.scrollWidth<=b.clientWidth+2'),screen()

    def press(key,ms=0):
        tap('#modal [data-choice="'+key+'"]')
        if ms:p.clock.run_for(ms)
        check()
    def walk(key):
        farm.walk(p,'look',key,'modal',31000)
        p.clock.run_for(150)
        check()
    def check():
        assert not errors,errors
        assert not requests,requests
        if p.locator('.little-life').count():
            assert p.locator('.little-life').evaluate('b=>b.scrollWidth<=b.clientWidth+2'),screen()
    def close():farm.click(p,'#modal .close')
    def snap(name):
        check()
        if os.getenv('FOLD_SHOTS'):p.screenshot(path='/tmp/fold-'+name+'.png')
    p.context.set_offline(True)
    load('santabarbara')
    walk('archive-2017')
    tap('[data-away="2"]')
    snap('clip')
    press('left')
    press('press')
    assert 'lifting both' in screen()
    press('right')
    press('press')
    assert store()['free'] and 'rainbow' in screen()
    close()
    load('campus-office')
    walk('drawer')
    for _ in range(3):press('next')
    press('list')
    snap('graph')
    for _ in range(3):press('later')
    press('light')
    snap('reflection')
    assert store()['reflection']
    close()
    load('exchange-ferry')
    walk('wake')
    press('stub')
    snap('stub')
    press('pull',500)
    assert store()['ticket'] and 'oranges' in screen()
    close()
    load('laptop')
    tap('[data-laptop-desk="switchboard"]')
    choose('kleene')
    choose('Terminal')
    command('open /@/queue')
    choose('Feed it through')
    press('eject')
    assert 'roller' in screen()
    for _ in range(3):press('feed')
    press('rewind')
    snap('queue')
    assert store()['rows']==2
    reload()
    desk('switchboard')
    choose('One page waiting')
    choose('Feed it through')
    press('feed')
    press('feed')
    snap('draft')
    assert 'until' in screen()
    press('eject')
    snap('fresh')
    press('flip',420)
    snap('draftpage')
    assert store()['verso']
    press('front',420)
    press('half',620)
    assert store()['folds']==1
    close()
    load('grandma')
    walk('boxed')
    tap('[data-away="1"]')
    press('slit')
    assert 'four creases' in screen()
    press('long',600)
    press('ends',600)
    snap('cut')
    for _ in range(2):press('snip')
    assert store()['cut']==2
    reload()
    load('reach-hall')
    walk('books')
    press('thin')
    press('paper')
    assert store()['cut']==2
    for _ in range(2):press('snip')
    press('stand')
    press('bind')
    assert 'corners' in screen()
    press('push',300)
    press('push',300)
    snap('diamond')
    press('pull',300)
    for _ in range(3):press('push',300)
    snap('cross')
    press('bind')
    snap('cover')
    assert store()['book']
    press('next',370)
    snap('spread')
    press('next',370)
    press('prev',370)
    press('next',370)
    press('next',370)
    press('next',370)
    snap('back')
    assert 'other chair' in screen()
    press('lamp')
    snap('lamp')
    assert store()['lamp']
    close()
    snap('shelf')
    reload()
    p.emulate_media(reduced_motion='reduce')
    for width,height in [(320,640),(668,340)]:
        p.set_viewport_size(dict(width=width,height=height))
        load('one-room')
        assert 'On the low shelf' in screen()
        press('read')
        press('flat')
        press('fresh')
        press('half')
        press('ends')
        press('long')
        assert store()['folds']==7
        close()
    check()
    p.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    run(browser)
    browser.close()
print('PASS quiet traces in six rooms, print queue, creases, snips, diamond, booklet and lamp offline')
