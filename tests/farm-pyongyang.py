"""Walk Pyongyang offline, including the border, the private study and the dates of custody."""
import math
import os
import re
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

suite = runpy.run_path(str(Path(__file__).with_name('farm-elsewhere.py')))
farm = suite['farm']


def test(browser):
    p, errors = farm.household(browser, 10, 30)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev = p.evaluate

    def step(n=150):
        p.clock.run_for(n)
        assert not errors, errors

    def target(key):
        return next((t for t in farm.data(p)['targets'] if t['id'] == key), None)

    def guided():
        g, player = target('party-guide'), farm.data(p)['player']
        assert g and math.hypot(g['x']-player['x'], g['y']-player['y']) < 30, (g, player)
        return g

    def door(key, area):
        farm.walk(p, 'portal', key, area, 24000)
        step()
        if area.startswith('pyongyang-'):
            guided()

    def look(key):
        farm.walk(p, 'look', key, 'modal', 16000)
        step()
        assert 'Step away' not in p.inner_text('#modal')

    def choose(key='leave'):
        farm.click(p, f'#modal [data-choice="{key}"]')
        step()

    def translate(expected='', *, lesson=False):
        switch = p.locator('#modal .pyongyang-translate')
        assert switch.count() == 1 and switch.is_visible(), p.inner_text('#modal')
        assert switch.inner_text().strip() == 'Translate with AI'
        ko = p.inner_text('#modal')
        assert re.search('[가-힣]', ko)
        switch.evaluate('b=>b.click()')
        en = p.inner_text('#modal')
        assert expected in en and 'Show original' in en and switch.get_attribute('aria-pressed')=='true', en
        assert lesson or not re.search('[가-힣]', en), en
        switch.evaluate('b=>b.click()')
        assert p.inner_text('#modal') == ko
        assert switch.get_attribute('aria-pressed')=='false'

    def visit(room):
        ev("s=>FarmGame.visitPlace('pyongyang-'+s)", room)
        step()

    ev("FarmTowns.arrive('pyongyang')")
    step()
    suite['AREAS'][:] = ['pyongyang-'+r for r in 'square river mansu palace gallery upper lower home dmz yalu hotel cell'.split()]
    suite['check_maps'](p)
    guided()
    farm.click(p,'#farm-translate')
    assert 'Bus to Kim Il-sung Square' in p.inner_text('#modal')
    choose()
    look('tickets')
    translate('Pyongyang')
    ev('closeModal()')
    door('exit','town-walk')
    look('view')
    translate('Moranbong Street')
    choose('linger')
    door('town','crossroads')
    palace, square = target('pyongyang-palace'), target('pyongyang-square')
    assert palace['x']>square['x'] and palace['y']<square['y'], (palace,square)
    door('pyongyang-palace','pyongyang-palace')
    door('exit','crossroads')
    ev("FarmTowns.arrive('pyongyang')")
    step()
    door('square-bus', 'pyongyang-square')
    ev("FarmOverworld.open('pyongyang')")
    translate('Kumsusan')
    ev('closeModal();FarmGlobe.cars()')
    translate('Pyongyang International Airport')
    ev('closeModal()')
    initial = guided()
    look('ryugyong')
    assert initial != guided()
    translate('Ryugyong Hotel')
    choose('read')
    translate('Ryugyong Hotel', lesson=True)
    farm.click(p, '#modal .pyongyang-translate')
    p.locator('.pyongyang-letters button').get_by_text('경', exact=True).evaluate('el=>el.click()')
    assert 'Try again' in p.inner_text('#modal')
    for c in '류경호텔':
        if c=='호':
            farm.click(p, '#modal .pyongyang-translate')
            assert '〔호〕' in p.inner_text('#modal')
        p.locator('.pyongyang-letters button').get_by_text(c, exact=True).evaluate('el=>el.click()')
    assert '잘했습니다' in p.inner_text('#modal')
    translate('Well done', lesson=True)
    choose()
    look('portraits')
    assert '김일성' in p.inner_text('#modal') and '김정일' in p.inner_text('#modal')
    choose()
    door('river', 'pyongyang-river')
    look('juche')
    translate('Take the elevator')
    choose('elevator')
    translate('Grand People’s Study House')
    farm.click(p,'#modal .game-return')
    translate('Juche Tower')
    choose()
    door('exit', 'pyongyang-square')
    door('mansu', 'pyongyang-mansu')
    look('bronze')
    translate('Lay flowers')
    assert ev("FarmLife.get('mansuFlowers')!==FarmDogs.day()")
    choose('flowers')
    assert ev("FarmLife.get('mansuFlowers')===FarmDogs.day()")
    door('palace', 'pyongyang-palace')
    look('palace')
    translate('Kumsusan Palace of the Sun')
    farm.click(p,'#modal .pyongyang-translate')
    choose('tour')
    assert farm.data(p)['area']=='pyongyang-gallery'
    for key, hint in [('medals','medals'),('walkway','dust')]:
        look(key)
        translate(hint)
        choose()
    look('train')
    translate('MacBook Pro')
    choose('laptop')
    translate('Remind me tomorrow')
    choose('sleep')
    translate('wake it')
    choose()
    door('upper','pyongyang-upper')
    for hall,who in [('upper','Kim Il-sung'),('lower','Kim Jong-il')]:
        look('coffin')
        translate(who)
        choose('bow')
        translate('Bow on the left')
        farm.click(p, '#modal .pyongyang-translate')
        choose('bow')
        assert 'Bow on the right' in p.inner_text('#modal')
        choose('bow')
        assert 'silence' in p.inner_text('#modal')
        assert not p.locator('[data-choice=bow]').is_visible()
        choose()
        if hall=='upper':
            door('other','pyongyang-lower')
    door('exit','pyongyang-gallery')
    door('exit','pyongyang-palace')
    door('inside','pyongyang-gallery')
    farm.click(p,'#farm-translate')
    p.locator('.pyongyang-signs button').filter(has_text='Lower floor').evaluate('b=>b.click()')
    step(2800)
    assert farm.data(p)['area']=='pyongyang-lower'
    door('other','pyongyang-upper')
    door('exit','pyongyang-gallery')
    door('exit','pyongyang-palace')
    door('study', 'pyongyang-home')
    look('desk')
    assert '김정은' in p.inner_text('#modal')
    choose()
    look('books')
    translate('Open BTS House')
    farm.click(p,'#modal .pyongyang-translate')
    choose('secret-house')
    assert ev("ABCHouse.bts()&&!FarmLife.get('btsHouseInstalled',false)")
    farm.click(p, '#abc-exit')
    assert not ev("modal.open||document.querySelector('#abc-house').open")
    door('exit', 'pyongyang-palace')
    door('exit', 'pyongyang-mansu')
    door('exit', 'pyongyang-square')
    door('dmz', 'pyongyang-dmz')
    p.keyboard.down('ArrowUp')
    step(1800)
    p.keyboard.up('ArrowUp')
    assert farm.data(p)['area'] == 'pyongyang-dmz' and farm.data(p)['player']['y'] >= 169
    assert {t['to'] for t in farm.data(p)['targets'] if t['kind']=='portal'} == {'pyongyang-square'}
    door('exit', 'pyongyang-square')
    door('yalu', 'pyongyang-yalu')
    door('north', 'changchun-city')
    assert not p.locator('#farm-translate').is_visible()
    assert not target('party-guide') and 'past:kite' in farm.actors(p), farm.actors(p).keys()
    door('yalu', 'pyongyang-yalu')
    door('exit', 'pyongyang-square')
    door('hotel', 'pyongyang-hotel')
    look('poster')
    choose()
    assert target('poster')
    for date, halls in [('1995-07-07',0),('1995-07-08',1),('2011-12-17',0),('2012-12-16',0),('2012-12-17',2)]:
        farm.preview_date(p,date)
        visit('palace')
        assert bool(target('inside')) == bool(halls), date
        look('palace')
        translate('Kumsusan')
        choose()
        if halls:
            visit('gallery')
            assert target('upper') and bool(target('lower')) == (halls==2), date
            assert bool(target('train')) == (halls==2), date
    for day, here in [('2016-01-01', False), ('2016-01-02', True), ('2017-06-12', True),
                      ('2017-06-13', False), ('2026-12-14', False)]:
        farm.preview_date(p, day)
        visit('cell')
        assert bool(target('otto')) == here, day
    farm.preview_date(p, '2016-04-12')
    visit('hotel')
    look('poster')
    translate('Steal the poster')
    assert farm.data(p)['area']=='pyongyang-hotel'
    choose('take-poster')
    assert farm.data(p)['area'] == 'pyongyang-cell'
    guided()
    look('otto')
    translate('Otto Warmbier')
    assert '오토 웜비어' in p.inner_text('#modal')
    choose()
    step(11000)
    assert farm.data(p)['area'] == 'pyongyang-hotel' and target('wall') and not target('poster')
    # Include every guide line and exhibit in the offline round trip, even
    # targets only reachable before a particular date or after a choice.
    for room in suite['AREAS']:
        ev('id=>FarmGame.visitPlace(id)',room)
        ev("FarmPyongyang.use({id:'party-guide'},FarmDay.time())")
        translate('Workers’ Party guide')
        ev('closeModal()')
        for item in farm.data(p)['targets']:
            if item['kind']=='look' and item['id']!='party-guide':
                ev('o=>{FarmPyongyang.use(o,FarmDay.time());}',item)
                translate()
                ev('closeModal()')
    assert not errors,errors
    print('Pyongyang · offline translations, two halls, dates, exhibits, secret tablet, borders and release passed')
    p.close()


if __name__ == '__main__':
    with sync_playwright() as w, w.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--disable-gpu', '--disable-dev-shm-usage', '--renderer-process-limit=1']) as browser:
        test(browser)
