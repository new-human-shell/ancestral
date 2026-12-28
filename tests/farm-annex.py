"""Walk in through the neighborhood. Put something of your own into each room."""
from pathlib import Path
import importlib.util
import os
from ways import reveal
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p, errors = farm.household(browser, 11, 0)
    p.set_default_timeout(2800)

    def text():
        return p.locator('#modal').inner_text()

    def get(k):
        return p.evaluate('key=>FarmLife.get(key)', k)

    def hit(selector):
        el = p.locator(selector).first
        assert el.count(), (selector, text(), errors)
        reveal(p, el)
        el.scroll_into_view_if_needed()
        box = el.bounding_box()
        p.touchscreen.tap(box['x']+box['width']/2, box['y']+box['height']/2)
        p.clock.run_for(110)
        assert not errors, errors

    def choose(key):
        hit(f'[data-choice="{key}"]')

    def cell(j):
        hit(f'[data-cell="{j}"]')

    def close():
        hit('#modal .close')

    def area(key):
        farm.walk(p, 'portal', key, key, 25000)
        assert not errors, errors
        if os.environ.get('SCHOOL_SHOTS'):
            p.screenshot(path='/tmp/nhs-'+key+'.png')

    def use(key):
        farm.walk(p, 'look', key, 'modal', 25000)
        assert not errors, errors

    def back():
        farm.back(p)
        assert farm.data(p)['area'] == 'annex'

    p.evaluate("FarmGame.visitPlace('neighborhood')")
    area('annex')
    area('clocks')
    use('clockwork')
    cell(0)
    choose('step')
    assert get('experiment.clocks')['cycles'][0] == 6
    assert get('experiment.clocks')['stopped']
    close()
    use('ramp')
    choose('shape-a')
    choose('mass')
    choose('go')
    p.clock.run_for(3500)
    assert 'pennies' in text(), text()
    close()
    use('ledger')
    p.locator('#nhs-line').fill('Where did the sound go? <b>Listen</b>')
    choose('leave')
    choose('ask-Ari')
    choose('answer')
    assert 'Fridays' in text() and '<b>Listen</b>' in text()
    choose('where')
    assert farm.data(p)['area'] == 'annex'
    area('bits')
    use('computer')
    choose('step')
    choose('case')
    choose('battery')
    choose('close-case')
    assert 'removed' in text()
    choose('run')
    choose('battery')
    choose('close-case')
    choose('word')
    p.locator('.little-life input').fill('go east')
    choose('rename')
    assert 'go east' in text()
    choose('play')
    for j in [2, 3, 3, 3, 2, 2, 0]:
        cell(j)
        if 'Best walk' in text():
            break
    assert 'Best walk' in text(), text()
    close()
    back()
    area('bindery')
    use('engine')
    choose('idler')
    choose('wind')
    p.clock.run_for(1900)
    assert 'motionless' in text()
    choose('idler')
    cell(2)
    choose('wind')
    p.clock.run_for(1900)
    assert get('musicBox')
    cell(1)
    choose('hang')
    assert get('bellSong') == '11100110'
    close()
    back()
    area('stacks')
    use('window-shelf')
    cell(5)
    choose('check')
    assert get('loan') == 5
    choose('give')
    assert get('loanHistory') == [5]
    choose('card')
    assert 'long rabbit' in text()
    close()
    back()
    farm.back(p)
    assert farm.data(p)['area'] == 'neighborhood'
    p.reload()
    p.clock.run_for(200)
    assert get('chalkQuestions')[0]['with'] == 'Ari'
    assert get('bellSong') == '11100110'
    assert get('experiment.device.Pip')['names'][0] == 'go east'
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('School walk, experiments, student, machine, music box and lending passed.')
