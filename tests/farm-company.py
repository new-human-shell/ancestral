"""Two phones' worth of assignments on one screen, all in the story save."""
from pathlib import Path
import importlib.util
import os
from playwright.sync_api import sync_playwright

spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def dispatch(browser):
    p,errors=farm.household(browser,14,0)
    p.set_default_timeout(3000)
    network=[]
    p.on('request',lambda r:network.append(r.url) if r.url.startswith(('http:','https:','ws:','wss:')) else None)
    def screen():
        return p.locator('#modal').inner_text()
    def hit(target):
        target.scroll_into_view_if_needed()
        box=target.bounding_box()
        assert box,(target,screen())
        p.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
        p.clock.run_for(40)
        assert not errors,errors
    def tap(selector):
        hit(p.locator(selector).first)
    def choose(label):
        target=p.locator('#modal button').filter(has_text=label)
        assert target.count(),(label,screen())
        hit(target.first)
    def cell(i):tap('[data-nx-cell="'+str(i)+'"]')
    def draw(cells):
        for c in cells:cell(c)
    def summary():
        return p.evaluate('FarmDesk.summary()')
    def reload():
        p.reload()
        p.clock.run_for(300)
        assert not errors,errors
    def load(key='night-dispatch'):
        p.evaluate('key=>FarmLife.open(key)',key)
        assert not errors,errors
    def send():
        tap('[data-nx-go]')
        p.clock.run_for(2600)
        assert not errors,errors
    def finish():
        choose('Finish this week')
        choose('Next week')
    def begin():
        tap('.dx-nightlink')
        choose('Draw tonight’s route')
    def two(a,b):
        draw(a)
        tap('[data-nx-user="1"]')
        draw(b)

    # Both the silly job feed and the game computer lead to the same deal.
    load('laptop')
    tap('[data-laptop-tab="career"]')
    tap('[data-career-tab="jobs"]')
    choose('Talk to Mira')
    assert 'Six weeks from scratch' in screen()
    choose('Skip meetings')
    assert summary()['pay']==525 and summary()['available']==1
    draw_number=p.evaluate('FarmLife.get("desk").night.draw')
    choose('Draw tonight’s route')
    cell(14)
    assert 'one block' in screen()
    draw([1,2,3,8])
    reload()
    assert p.evaluate('FarmLife.get("desk").night.draw')==draw_number
    load()
    choose('Draw tonight’s route')
    assert '4 / 6' in screen()
    draw([13,14])
    send()
    assert 'GOOD MORNING' in screen() and summary()['schoolParcel'] and not summary()['loomParcel']
    finish()
    assert summary()['balance']==2069
    begin()
    draw([21,22,23,24,19,14,9,4])
    send()
    assert summary()['loomParcel']
    finish()
    begin()
    two([11,12,13,14],[7,12,17,22])
    send()
    assert 'Both vans' in screen() and summary()['nightRuns']==2,screen()
    tap('[data-nx-wait]')
    send()
    assert summary()['nightRuns']==3
    finish()
    begin()
    two([1,6,11,16,17,18,23,24],[3,8,7,6,11,16,21,20])
    send()
    assert 'rhythm of a train' in screen(),screen()
    finish()
    begin()
    two([6,11,12,13,14,19,24],[9,14,13,12,11,16,21])
    send()
    assert 'Headlights meet' in screen(),screen()
    tap('[data-nx-user="0"]')
    for _ in range(4):tap('[data-nx-wait]')
    send()
    assert summary()['nightRuns']==5
    finish()
    begin()
    two([1,2,7,12,17,22,23,24],[9,14,13,12,11,10,15,20])
    tap('[data-nx-user="0"]')
    tap('[data-nx-wait]')
    send()
    assert summary()['nightRuns']==6 and not summary()['nightService']
    finish()
    assert not summary()['contract'] and summary()['available']==4
    tap('.dx-nightlink')
    choose('Leave the key')
    assert summary()['nightService'] and summary()['products']==99
    choose('Take a shift')
    assert summary()['extraShift']==140 and summary()['available']==3
    finish()
    bid=2400 if draw_number<3 else 0
    assert summary()['equity']==bid and not summary()['extraShift']
    before=summary()['balance']
    finish()
    assert summary()['balance']==before+bid-471
    assert not summary()['equity'] and not summary()['freeMorning']
    assert p.evaluate("FarmLife.get('desk').history[0].equity")==bid
    reload()
    p.evaluate("FarmLife.set('age',28)")
    load()
    choose('Two ends of the same street')
    two([1,2,7,12,13,14,19,24],[15,10,11,12,7,2,3,4])
    for _ in range(3):tap('[data-nx-wait]')
    send()
    assert 'paper shoes' in screen() and summary()['nightRuns']==6
    for size in [dict(width=320,height=640),dict(width=690,height=340)]:
        p.set_viewport_size(size)
        load()
        choose('The ferry bridge')
        choose('Trace it again')
        assert p.locator('.dx-view').evaluate('b=>b.scrollWidth<=b.clientWidth+2')
        assert p.locator('[data-nx-cell="1"]').bounding_box()['width']>=32
        tap('[data-nx-undo]')
        assert p.evaluate("FarmLife.get('desk').night.maps[4].paths[0].length")==8
    assert not network,network
    assert not errors,errors
    p.close()


def other_paths(browser):
    p,errors=farm.household(browser)
    p.set_default_timeout(3000)
    def load(key='company'):
        p.evaluate('key=>FarmLife.open(key)',key)
    def choose(label):
        b=p.locator('#modal button').filter(has_text=label)
        assert b.count(),(label,p.locator('#modal').inner_text())
        b.first.evaluate('b=>b.click()')
        assert not errors,errors
    def friday():
        load()
        choose('Finish this week')
        choose('Next week')
    def summary():
        return p.evaluate('FarmDesk.summary()')

    load('night-dispatch')
    choose('Both sign')
    assert summary()['pay']==780 and not summary()['available']
    choose('Finish this week')
    assert 'miss the trial' in p.locator('#modal').inner_text()
    choose('Next week')
    for _ in range(5):friday()
    load('night-dispatch')
    choose('The machine at school')
    for i in [1,2,3,8,13,14]:farm.click(p,'[data-nx-cell="'+str(i)+'"]')
    farm.click(p,'[data-nx-go]')
    p.clock.run_for(1750)
    assert summary()['available']==3 and summary()['nightRuns']==1 and not summary()['equity']
    load('projects')
    choose('ix')
    choose('Build a first copy')
    choose('Leave the compiler')
    choose('Ship it')
    load('contracts')
    choose('Part-time tools builder')
    choose('Accept')
    choose('Client')
    choose('Show them ix')
    assert summary()['sales']==76
    friday()
    assert not summary()['equity']
    friday()
    assert not summary()['contract'] and not summary()['equity']
    # Revisit an existing save that already bought its first free Monday.
    p.evaluate("FarmLife.set('desk',{week:30,freeMorning:23,projects:{ix:{customers:28}}})")
    load()
    choose('That morning')
    choose('Wake up')
    for label in ['Turn off','Go downstairs','Step over','One more step','Pour the coffee']:
        choose(label)
    assert summary()['boughtMorning'] and 'fourth one' in p.locator('#modal').inner_text()
    choose('Pull out a chair')
    p.reload()
    p.clock.run_for(250)
    assert summary()['boughtMorning']
    p.evaluate("FarmLife.start({profile:{id:'ramya',name:'Ramya'}})")
    assert not summary()['boughtMorning'] and not summary()['nightRuns']
    assert not errors,errors
    p.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    dispatch(browser)
    other_paths(browser)
    browser.close()
print('PASS six weeks, dispatch, delayed shares, referrals, the ordinary Monday and the seventh map')
