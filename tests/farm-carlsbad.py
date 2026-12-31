"""Walk into the Youngs' house, share wings and look for quail on Sage Loop."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 19, 30)
    p.context.set_offline(True)

    def walk(key, kind='look', expected='modal'):
        farm['walk'](p, kind, key, expected, 25000)
        assert not errors, errors

    def enter(place, key=None):
        walk(key or place, 'portal', place)

    def choose(key):
        farm['click'](p, '#modal [data-choice="' + key + '"]')
        assert not errors, errors

    def state():
        return p.evaluate("FarmLife.get('atYoungs', {})")

    p.evaluate("FarmTowns.walk('carlsbad')")
    p.clock.run_for(220)
    enter('carlsbad-street')
    enter('carlsbad-home')
    actors = farm['actors'](p)
    family = {'past:young-' + k for k in ['wife', 'son', 'daughter']}
    assert family | {'past:robert-young'} <= set(actors), actors
    ages = p.evaluate("""()=>Object.fromEntries(FarmElsewhere.locals('carlsbad-home',FarmDay.time())
                           .map(a=>[a.carlsbad,a.age]))""")
    assert ages['son'] == 8 and ages['daughter'] == 12
    p.clock.run_for(2800)
    later = farm['actors'](p)
    for actor in sorted(family):
        assert any(actors[actor][k] != later[actor][k] for k in ['x', 'y']), actor
        walk(actor, 'person')
        choose('leave')
    for item in ['track', 'drawing', 'lemonade']:
        walk(item)
        choose('leave')
    enter('carlsbad-patio')
    walk('supper')
    choose('leave')
    walk('wings')
    choose('turn')
    assert state()['turned']
    choose('serve')
    assert state()['served'] and farm['data'](p)['area'] == 'carlsbad-home'
    enter('carlsbad-street', 'exit')
    enter('carlsbad-trails')
    walk('quail')
    choose('leave')
    assert state()['quail']
    walk('view')
    choose('leave')
    enter('carlsbad-street')
    enter('crossroads', 'exit')
    enter('carlsbad-trails')
    enter('crossroads', 'exit')
    p.context.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('Carlsbad visits, family routines, chicken wings and Sage Loop passed.')
