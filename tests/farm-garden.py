"""Walk in from Santa Barbara, leave a sprig and find it in a later year."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def test(browser):
    p, errors = farm.household(browser, 10, 15)
    p.set_default_timeout(3000)
    p.set_default_navigation_timeout(30000)

    def walk(key):
        farm.walk(p, 'look', key, 'modal', 20000)

    def close():
        farm.click(p, '#modal .close')

    def choose(*keys):
        for key in keys:
            farm.click(p, f'[data-away="{key}"]')

    def body():
        return p.locator('#modal-content').inner_text()

    def book():
        return p.evaluate("FarmElsewhere.ui.get('gardenVisits',[])")

    p.evaluate("FarmGame.visitPlace('santabarbara')")
    walk('seminar')
    assert 'Leda and John' in body()
    close()
    farm.walk(p, 'portal', 'garden', 'garden')
    walk('garden-book')
    assert 'blotting paper' in body()
    close()
    walk('cut-flowers')
    choose(0)
    # Choosing a stem walks to the stone. The player can still change their mind.
    p.clock.run_for(3800)
    assert 'John’s grave' in body() and not book()
    choose(0, 0, 0)
    p.locator('.away-panel textarea').fill('The white <i>sail</i>.')
    choose('keep')
    assert 'Dec 28, 2026' in body() and 'Luna at 3' in body()
    assert '<i>sail</i>' in body() and not p.locator('.away-panel i').count()
    close()
    walk('garden-bench')
    choose(0)
    assert 'snail' in body()
    choose(1)
    assert 'poppy' in body()
    farm.click(p, '[data-choice="garden"]')
    assert farm.data(p)['area'] == 'garden'
    p.reload()
    p.clock.run_for(250)
    p.evaluate("FarmGame.visitPlace('garden')")
    p.evaluate("FarmDay.previewDay('2027-01-01')")
    walk('garden-book')
    assert 'California poppy' in body() and '<i>sail</i>' in body()
    choose(1)
    assert 'time travel void' in body()
    assert not p.locator('[data-choice=clocks]').count()
    farm.click(p, '[data-choice="outlet"]')
    for _ in range(25):
        p.clock.run_for(400)
        if p.evaluate('FarmVoid.plugged()'):
            break
    assert p.evaluate('FarmVoid.plugged()')
    farm.click(p, '#farm-action')
    farm.click(p, '[data-laptop-tab=tty]')
    for command in ('su', 'time travel luna 28'):
        p.fill('#tty-input', command)
        p.keyboard.press('Enter')
        p.clock.run_for(120)
    assert farm.data(p)['yearAge'] == 28
    p.evaluate("if(modal.open)closeModal();FarmGame.visitPlace('garden')")
    farm.preview_date(p, '2027-01-01')
    walk('garden-bench')
    assert 'climb up' in body()
    choose(2, 0)
    p.locator('.away-panel textarea').fill('The snail.')
    choose('keep')
    assert 'The snail.' in body() and '<i>sail</i>' in body()
    close()
    walk('john-grave')
    choose(0, 3, 0, 0)
    assert 'Jan 1, 2027' in body() and 'Rosemary' in body()
    choose(1)
    assert 'The snail.' in body() and 'Luna at 3' in body()
    assert [(v['age'], v['kind']) for v in book()] == [(3, 'poppy'), (28, 'rosemary')]
    close()
    farm.preview(p, 1320)
    farm.walk(p, 'portal', 'exit', 'santabarbara')
    farm.back(p)
    assert farm.data(p)['area'] == 'elsewhen'
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        test(browser)
        browser.close()
    print('Memorial garden, the seminar and two visits to the flower book passed.')
