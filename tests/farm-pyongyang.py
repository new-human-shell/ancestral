"""Walk Pyongyang offline, including the border, the private study and the dates of custody."""
import math
import os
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

    def visit(room):
        ev("s=>FarmGame.visitPlace('pyongyang-'+s)", room)
        step()

    ev("FarmTowns.arrive('pyongyang')")
    step()
    suite['AREAS'][:] = ['pyongyang-'+r for r in 'square river mansu palace home dmz yalu hotel cell'.split()]
    suite['check_maps'](p)
    guided()
    door('square-bus', 'pyongyang-square')
    initial = guided()
    look('ryugyong')
    assert initial != guided()
    choose('read')
    for c in '류경호텔':
        p.locator('.pyongyang-letters button').get_by_text(c, exact=True).evaluate('el=>el.click()')
    assert '잘했습니다' in p.inner_text('#modal')
    choose()
    look('portraits')
    assert '김일성' in p.inner_text('#modal') and '김정일' in p.inner_text('#modal')
    choose()
    door('river', 'pyongyang-river')
    look('juche')
    choose()
    door('exit', 'pyongyang-square')
    door('mansu', 'pyongyang-mansu')
    look('bronze')
    choose('flowers')
    assert ev("FarmLife.get('mansuFlowers')===FarmDogs.day()")
    door('palace', 'pyongyang-palace')
    door('study', 'pyongyang-home')
    look('desk')
    assert '김정은' in p.inner_text('#modal')
    choose()
    look('books')
    choose('secret-house')
    assert ev('ABCHouse.bts()&&!FarmSeoul.installed()')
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
    assert not target('party-guide') and 'past:kite' in farm.actors(p), farm.actors(p).keys()
    door('yalu', 'pyongyang-yalu')
    door('exit', 'pyongyang-square')
    door('hotel', 'pyongyang-hotel')
    look('poster')
    choose()
    assert target('poster')
    for day, here in [('2016-01-01', False), ('2016-01-02', True), ('2017-06-12', True),
                      ('2017-06-13', False), ('2026-12-14', False)]:
        farm.preview_date(p, day)
        visit('cell')
        assert bool(target('otto')) == here, day
    farm.preview_date(p, '2016-04-12')
    visit('hotel')
    look('poster')
    choose('take-poster')
    assert farm.data(p)['area'] == 'pyongyang-cell'
    guided()
    look('otto')
    assert '오토 웜비어' in p.inner_text('#modal')
    choose()
    step(11000)
    assert farm.data(p)['area'] == 'pyongyang-hotel' and target('wall') and not target('poster')
    print('Pyongyang · offline tour, secret tablet, borders, custody dates and release passed')
    p.close()


if __name__ == '__main__':
    with sync_playwright() as w, w.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--disable-gpu', '--disable-dev-shm-usage', '--renderer-process-limit=1']) as browser:
        test(browser)
