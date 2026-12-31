"""Stone Hill lunch and afternoon visits, including the two work booths."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 11, 29)
    p.context.set_offline(True)
    p.evaluate("FarmGame.visitPlace('panera')")
    p.clock.run_for(300)

    def elders():
        return {a['label']: a['id'] for a in farm['actors'](p).values()
                if a['label'].startswith('Elder ')}

    def check(minutes, visiting):
        farm['preview'](p, minutes)
        assert set(elders()) == ({'Elder Allen', 'Elder Craig'} if visiting else set())
        assert not errors, errors

    assert not elders()
    check(690, True)
    check(750, True)
    assert {'walk:Jo', 'walk:cafe-bread', 'walk:cafe-pastry',
            'walk:Cal', 'walk:Tess'} <= set(farm['actors'](p))
    assert p.evaluate("""() => {
        const t=FarmDay.time(), pair=FarmDay.locals('panera',t).filter(p=>p.mission==='panera');
        return pair.length===2 && pair.every(p=>p.age===20) &&
          !FarmDay.locals('panera',{...t,castOnly:true}).some(p=>p.mission);
    }""")
    for name, who in elders().items():
        farm['walk'](p, 'person', who, 'modal')
        assert name in p.inner_text('#modal')
        farm['click'](p, '[data-choice=leave]')
        assert not p.locator('#modal').is_visible()

    # Jasmine's conversation still points to two regulars at the corner table.
    farm['walk'](p, 'person', 'walk:Jo', 'modal')
    farm['click'](p, '[data-choice=table]')
    table = p.inner_text('#modal')
    assert 'Hudson' in table and 'Angela' in table and 'Elder' not in table
    assert p.locator('[data-choice=listen]').count() == 1
    p.evaluate('closeModal()')

    check(810, False)
    check(900, True)
    for booth in ('work', 'work2'):
        farm['walk'](p, 'work', booth, 'work')
        farm['back'](p)
    check(990, False)
    farm['walk'](p, 'portal', 'exit', 'town')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS both Panera missionary visits, both speakers, café regulars and laptop access')
