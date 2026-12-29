"""Find two neighbors by name on the map and meet them on foot."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright
from ways import reveal

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=farm['household'](browser,12,15)
    p.context.set_offline(True)
    p.set_viewport_size({'width':354,'height':745})
    p.set_default_timeout(3000)
    def words():
        return p.locator('#modal').inner_text()
    def tap(key,attr='choice'):
        target=p.locator(f'#modal [data-{attr}="{key}"]')
        assert target.count()==1,(key,words(),errors)
        reveal(p,target)
        target.tap()
        p.clock.run_for(140)
        assert not errors,errors
    def find(q,name):
        p.evaluate("FarmLife.open('overworld')")
        p.clock.run_for(200)
        p.locator('.ow-tools input').fill(q)
        p.clock.run_for(150)
        people=p.locator('.ow-destination[data-person]')
        assert people.first.get_attribute('data-person')==name,(words(),errors)
        assert not errors,errors
        return people.first.inner_text()
    def wait_for(actor):
        for _ in range(60):
            p.clock.run_for(400)
            assert not errors,errors
            if p.evaluate('modal.open') and actor in farm['actors'](p):return
        raise AssertionError((actor,farm['data'](p)['area'],words(),errors))
    def journal():
        return p.evaluate("FarmLife.get('discoveries',[])")
    def close():
        farm['click'](p,'#modal .close')
    farm['walk'](p,'door','home','rabbit')
    find('EP','Emily')
    tap('Emily','person')
    tap('visit')
    wait_for('tram:emily')
    assert farm['data'](p)['area']=='loop-counter'
    for key in ['work','part0','part1','part2','send','five','more']:tap(key)
    assert 'loop-emily' in journal() and p.evaluate("FarmLoop.book('emily').msg")=='Do you want to get lunch with me?'
    close()
    p.evaluate('FarmGame.goHome()')
    p.clock.run_for(200)
    farm['preview'](p,23*60)
    assert 'Apricot Court' in find('ep','Emily')
    tap('Emily','person')
    assert 'Emily' in words() or farm['data'](p)['area']=='flat-emily',(words(),errors)
    if p.evaluate('modal.open'):close()
    farm['preview'](p,'')
    p.evaluate('FarmGame.goHome()')
    p.clock.run_for(200)
    assert 'Briarwood' in find('Sneezer','Daniel Sneezer')
    tap('Daniel Sneezer','person')
    assert 'Briarwood Road · Wilmington' in words()
    close()
    p.evaluate("FarmTowns.walk('wilmington');FarmGame.visitPlace('neighborhood')")
    p.clock.run_for(200)
    actor='past:daniel-sneezer'
    if not p.evaluate('modal.open') and farm['data'](p)['area']=='neighborhood':
        farm['walk'](p,'person',actor,'modal',26000)
    wait_for(actor)
    assert 'Daniel Sneezer' in words(),words()
    tap('wait')
    assert 'CHOO CHOO' in words()
    close()
    start=farm['actors'](p)[actor]
    p.clock.run_for(2600)
    end=farm['actors'](p)[actor]
    assert start['x']!=end['x'] and start['y']==end['y']==166,(start,end)
    farm['walk'](p,'person',actor,'modal',26000)
    tap('bless')
    assert 'blessing' in words()
    assert journal().count('away-daniel-sneezer')==1
    tap('cards')
    tap('exchange')
    rows=p.evaluate("FarmLife.get('exchanges',[])")
    assert any(r['key']=='daniel-sneezer' and r['name']=='Daniel Sneezer' and r.get('appearance') and r.get('face') for r in rows),[(r['key'],r['name']) for r in rows]
    assert not errors,errors
    p.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    run(browser)
    browser.close()
print('PASS map search, Emily’s lunch and evening, Daniel Sneezer’s walk, whistle, journal and card')
