"""Back from a conversation, an encounter or gear should return one step."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = day['household'](browser, 14, 15, vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(4500)
    p.evaluate("""()=>{
      FarmLife.set('sixMusic','silent');
      FarmLife.set('kit',{text:'instant'});
    }""")
    game = p.locator('.six-game')
    controls = game.locator('.six-controls')
    title = game.locator('.six-head strong')

    def start(chapter):
        p.evaluate("""id=>{
          FarmSixQuest.open(id);
          for(let i=0;i<48&&modal.querySelector('.six-next');i++)modal.querySelector('.six-next').click();
        }""", chapter)
        p.clock.fast_forward(100)

    def press(label):
        controls.get_by_role('button', name=label, exact=True).tap()

    def back():
        p.evaluate('handleBack()')
        p.clock.fast_forward(100)
        assert not game.locator('.six-confirm').count()

    start('school')
    p.locator('#farm-homes').tap()
    controls.locator('[data-yearbook]').tap()
    controls.locator('[data-school-foe]').first.tap()
    assert title.inner_text() == 'Math Teacher'
    back()
    assert game.get_attribute('data-six') == 'yearbook' and title.inner_text() == 'Roland Grise'
    back()
    assert game.get_attribute('data-six') == 'guide' and title.inner_text() == 'Roland Grise'

    start('hall')
    p.locator('#farm-telephone').tap()
    press('YHWH')
    press('Talk to YHWH')
    assert game.get_attribute('data-six') == 'say'
    back()
    assert controls.locator('[data-cloud-talk]').is_visible()
    back()
    assert game.get_attribute('data-six') == 'field'

    # Play the actual fight. Brace once to open Double, then strike until
    # the officer wipes out the party. Browsing gear must not start a retry.
    start('officer')
    controls.locator('[data-act-six=guard]').tap()
    p.clock.fast_forward(3000)
    controls.locator('[data-act-six=pair]').tap()
    box = game.locator('.six-display canvas').first.bounding_box()
    p.touchscreen.tap(box['x']+5, box['y']+5)
    assert controls.locator('[data-cancel]').is_visible()
    back()
    assert controls.locator('[data-act-six=hit]').is_enabled()
    for _ in range(80):
        if controls.locator('[data-act-six=continue]').count():
            break
        p.evaluate("modal.querySelector('[data-act-six=hit]:enabled')?.click()")
        p.clock.fast_forward(3000)
    press('Regroup')
    for device in (False, True):
        press('Change gear')
        assert game.get_attribute('data-six') == 'bag'
        if device:
            back()
        else:
            press('Back')
        assert controls.locator('h3').inner_text() == 'Time slips'
    press('Regroup on the map')
    assert game.get_attribute('data-six') == 'field'
    back()
    assert '1 defeat' in controls.inner_text()
    assert not errors, errors
    p.close()
    print('PASS yearbook return, party conversation, Double, defeat, gear and regroup')


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or os.getenv('CHROMIUM')) as browser:
        run(browser)
