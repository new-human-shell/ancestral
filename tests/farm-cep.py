"""Go to the lab by way of a powered laptop. Only a throwaway save changes."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,12,5)
    p.set_default_timeout(7000)
    def tap(selector):
        target=p.locator(selector).first
        reveal(p,target)
        target.tap()
        p.clock.run_for(170)
        assert not errors,errors
    def choice(k):
        tap(f'[data-choice="{k}"]')
    def walk(k,kind='look',expected='modal'):
        farm['walk'](p,kind,k,expected,22000)
        assert not errors,errors
    def date(ymd):
        p.evaluate("ymd=>FarmDay.previewMoment(Date.parse(ymd+'T00:00Z')/60000+FarmDay.time().minutes)",ymd)
        p.clock.run_for(200)
        assert not errors,errors
    def people():
        return [t['id'].removeprefix('past:cep-') for t in farm['data'](p)['targets'] if t['kind']=='person']
    def area():
        return farm['data'](p)['area']
    def shot(key):
        if os.environ.get('CEP_SHOTS'):
            p.screenshot(path='/tmp/cep-'+key+'.png')
    def lab():
        assert area()=='cep-court'
        walk('door','look','cep-room')
    def close():
        tap('#modal .close')
    def words():
        return p.locator('#modal').inner_text()

    def travel(destination):
        if area()=='cep-court':
            tap('#farm-clock')
            tap('#life-outlet')
            for _ in range(40):
                if p.evaluate('FarmVoid.plugged()'):break
                p.clock.run_for(250)
        else:
            p.evaluate("FarmGame.visitPlace('panera')")
            walk('work','work','work')
        assert p.evaluate('FarmVoid.plugged()')
        tap('#farm-action')
        tap('[data-laptop-tab=tty]')
        for command in ['su','time travel '+destination]:
            p.locator('#tty-input').fill(command)
            p.keyboard.press('Enter')
        p.clock.run_for(220)
        assert not errors,errors

    travel('2016-05-04 12:05')
    assert p.locator('.farm-era').inner_text()=='0x02 B.A.'
    tap('#farm-era')
    assert p.locator('.farm-era').inner_text().splitlines()==['2016','(old calendar)']
    tap('#farm-era')
    shot('approach')
    lab()
    shot('meeting')
    assert set(people())=={'john','leda','joel','sangin','rachel','debbie','mei','bagel','daniel'},people()
    assert p.evaluate('FarmCep.meeting()')
    walk('table')
    assert '12 PM' in words()
    choice('first')
    assert p.evaluate("FarmLife.get('cepNote').year")==2016
    close()
    walk('past:cep-debbie','person')
    assert 'Debbie' in words()
    shot('debbie')
    close()
    date('2011-05-04')
    assert {'max','danielle'}<=set(people()) and 'joel' not in people()
    date('2015-05-06')
    assert 'max' in people() and 'joel' in people()
    date('2017-08-16')
    for minute,live in ((719,False),(720,True),(899,True),(900,False)):
        p.evaluate("n=>FarmDay.previewMoment(Date.UTC(2017,7,16)/60000+n)",minute)
        assert p.evaluate('FarmCep.meeting()')==live
    date('2017-08-20')
    assert area()=='cep-room'
    date('2017-08-21')
    assert area()=='cep-court'
    walk('door')
    assert 'doesn’t open' in words()
    close()
    date('2017-08-23')
    assert not p.evaluate('FarmCep.meeting()')
    p.evaluate("FarmLife.open('cep-room')")
    assert area()=='cep-court'
    date('2018-05-02')
    assert 'mei' in people()
    walk('past:cep-mei','person')
    assert 'grad student' in words()
    close()
    date('2023-11-09')
    assert 'grave' not in [t['id'] for t in farm['data'](p)['targets']]
    date('2023-11-10')
    assert 'grave' in [t['id'] for t in farm['data'](p)['targets']]
    p.evaluate("FarmLife.set('yard',{stuff:{sunflower:1}})")
    walk('grave')
    assert 'November 10, 2023' in words()
    shot('stone')
    for label in ['Bring a sunflower','Leave it for John','Open the book']:
        tap('button:has-text("'+label+'")')
    assert 'Sunflower from home' in words()
    assert p.evaluate("FarmLife.get('yard').stuff.sunflower===0 && FarmCep.flowers()===1")
    close()
    travel('home')
    assert area()=='rabbit'
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            run(b)
    print('PASS CEP meeting, Wednesday timetable, eclipse lock, visitors and a flower from home')
