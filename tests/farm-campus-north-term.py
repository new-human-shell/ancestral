"""Meet the two college cohorts through real doors, day changes and map actors."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,12,5)
    p.set_default_timeout(4500)
    def check():
        assert not errors,errors
        if p.evaluate("modal.open"):
            assert p.locator('.life-option:visible:not([data-dismiss])').count()<=3
            assert p.evaluate("modal.scrollWidth===modal.clientWidth")
    def shot(key):
        if os.environ.get('NORTH_SHOTS'):
            p.screenshot(path='/tmp/north-term-'+key+'.png')
    def walk(key,kind='look'):
        farm['walk'](p,kind,key,'modal',15000)
        check()
    def tap(key):
        p.locator('[data-choice="'+key+'"]').tap()
        p.clock.run_for(120)
        check()
    def go(room):
        p.evaluate('id=>FarmLife.open(id)',room)
        p.clock.run_for(100)
        assert farm['data'](p)['area']==room
        check()
    def year(y,h=12):
        p.evaluate("([y,h])=>FarmDay.previewMoment(Date.UTC(y,0,8,h,5)/60000)",[y,h])
        p.clock.run_for(160)
        check()
    def people():
        return set(farm['actors'](p))
    def words():
        return p.locator('#modal').inner_text()
    def success(key):
        assert p.evaluate("k=>FarmLife.get('discoveries',[]).includes('north-'+k)",key),words()
        tap('leave')

    go('boone')
    year(2004)
    all_three={'past:boone-beth','past:boone-leslie','past:boone-friend'}
    assert not people()&all_three
    for y in range(2005,2010):
        year(y)
        assert all_three<=people(),people()
    year(2010)
    assert not people()&all_three
    year(2008)
    shot('boone')
    walk('past:boone-beth','person')
    shot('beth')
    tap('ask')
    tap('play')
    shot('clay')
    tap('b')
    assert 'jumps' in words()
    tap('a')
    tap('b')
    success('beth')
    walk('past:boone-leslie','person')
    tap('play')
    tap('snap')
    tap('retry')
    tap('wait')
    tap('wait')
    shot('pond')
    tap('snap')
    success('leslie')
    walk('past:boone-friend','person')
    shot('jason')
    tap('play')
    tap('out')
    shot('lever')
    for _ in range(3):
        if not p.locator('[data-choice="out"]').count():
            break
        tap('out')
    success('friend')
    year(2009,9)
    assert 'past:boone-leslie' in people() and 'past:boone-beth' not in people()
    walk('term')
    shot('board')
    tap('beth')
    p.wait_for_function('FarmGame.inspect().area==="boone-walker"')
    p.clock.run_for(2500)
    assert 'Beth' in words() and 'past:boone-beth' in people()
    tap('leave')
    walk('clay')
    tap('leave')
    go('boone-garwood')
    assert 'past:boone-friend' in people()
    walk('ruler')
    tap('leave')

    go('ualberta')
    assert 'quay:kira' not in people()
    year(2010)
    assert {'quay:kira','past:student-jason','past:lab'}<=people(),people()
    shot('edmonton')
    p.set_viewport_size(dict(width=320,height=568))
    walk('quay:kira','person')
    tap('play')
    tap('campus')
    tap('campus')
    shot('bike')
    tap('campus')
    assert 'too far' in words()
    tap('again')
    tap('river')
    tap('river')
    tap('river')
    success('kira')
    walk('past:student-jason','person')
    tap('play')
    tap('sides')
    assert 'corner' in words()
    shot('square')
    for _ in range(3):
        tap('edge')
    success('student')
    walk('past:student-jason','person')
    tap('play')
    for _ in range(3):
        tap('edge')
    success('student')
    assert p.evaluate("FarmLife.get('journal',[]).filter(note=>note.id==='north-student').length===1")
    year(2010,16)
    go('ualberta-cab')
    assert {'quay:kira','past:student-jason'}<=people()
    walk('bike')
    tap('leave')
    walk('math')
    tap('square')
    tap('leave')
    year(2011)
    assert 'quay:kira' not in people() and 'past:student-jason' not in people()
    assert not any(t['id']=='bike' for t in farm['data'](p)['targets'])
    check()
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            run(b)
    print('PASS Boone 2005–09, Edmonton 2010, room changes, five games, retries and journal entries')
