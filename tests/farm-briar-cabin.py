"""Walk the farm lane, meet the family and carry eggs back from the coop."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

briar = runpy.run_path(str(Path(__file__).with_name('farm-briar.py')))
farm, elsewhere = briar['farm'], briar['elsewhere']


def run(browser):
    p, errors = farm.household(browser, 10, 20, vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev = p.evaluate

    def snap(name):
        if os.getenv('BRIAR_SHOTS'):
            p.screenshot(path=str(Path(os.environ['BRIAR_SHOTS']) / ('farm-' + name + '.png')))

    def visit(area):
        ev('id=>FarmGame.visitPlace(id)', area)
        p.clock.run_for(170)
        assert farm.data(p)['area'] == area, errors

    def walk(key, kind='look', expected='modal'):
        farm.walk(p, kind, key, expected, 30000)
        assert not errors, errors

    def close():
        ev('closeModal()')
        p.clock.run_for(60)

    def pick(key):
        p.locator('[data-away="' + key + '"]').tap()
        p.clock.run_for(120)
        assert not errors, errors

    def body():
        return p.locator('#modal').inner_text()

    def cast(stamp):
        return ev('''stamp=>{
            const t=FarmDay.time(new Date(stamp+'T11:00:00'));
            return FarmElsewhere.locals('briar-cabin',t).map(p=>[p.cardKey,p.age]);
        }''', stamp)

    elsewhere.AREAS = ['grandma', 'briarwood', 'briar-cabin']
    elsewhere.check_maps(p)
    assert len(cast('1988-09-30')) == 2
    assert cast('1988-10-01')[-1] == ['chris', 0]
    assert cast('2026-09-30')[-1] == ['chris', 37]
    assert cast('2026-10-01')[-1] == ['chris', 38]
    assert ev("FarmElsewhere.locals('briar-kitchen',FarmDay.time())[0].age") == 90
    visit('briarwood')
    snap('house')
    walk('grandma', 'portal', 'grandma')
    walk('farm', 'portal', 'briarwood')
    walk('cabin', 'portal', 'briar-cabin')
    assert {'past:briar-beth','past:briar-jerry','past:briar-chris'} <= set(farm.actors(p))
    snap('cabin')
    walk('past:briar-jerry', 'person')
    assert 'by hand' in body()
    pick('notch')
    assert 'pencil line' in body()
    close()
    walk('past:briar-beth', 'person')
    pick('abbey')
    assert 'gymnastics' in body() and 'October 21' in body()
    snap('beam')
    pick('recent')
    assert 'Rocky River' in body() and 'August 6, 2011' in body() and 'yoga' in body()
    snap('abbey')
    close()
    walk('past:briar-chris', 'person')
    pick('service')
    assert 'Air Force' in body()
    close()
    walk('exit', 'portal', 'briarwood')
    snap('logs')
    walk('hens')
    pick('feed')
    close()
    snap('hens')
    walk('hens')
    pick('collect')
    assert farm.data(p)['area'] == 'briar-cabin'
    walk('eggs')
    assert 'feed tin' in body()
    close()
    walk('eileen')
    snap('eileen')
    assert 'Bodega Bay' in body()
    pick('bay')
    assert farm.data(p)['area'].startswith('bodega'), farm.data(p)['area']
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
