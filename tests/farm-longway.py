"""The long way home. Walk both ways offline with a real and a guided jump."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import importlib.util
import os

spec = importlib.util.spec_from_file_location('farm', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p, errors = farm.household(browser, 19, 48)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    p.emulate_media(reduced_motion='no-preference')

    def state():
        return p.evaluate("FarmLife.get('longWay',{})")

    def wait(ms=60):
        p.clock.run_for(ms)
        assert not errors, errors

    def check():
        section = p.locator('#modal .longway')
        assert 'undefined' not in section.inner_text()
        assert section.evaluate('el=>el.scrollWidth<=el.clientWidth+2')
        assert p.locator('#modal .longway canvas').evaluate(
            'c=>c.width===256 && c.getContext("2d").getImageData(0,0,1,1).data[3]===255')

    def press(*ids):
        for key in ids:
            control = p.locator('#modal [data-lw="'+key+'"]')
            assert control.count() == 1, (key, p.locator('#modal').inner_text())
            control.evaluate('b=>b.click()')
            wait()

    def start(*keys):
        p.evaluate('keys=>FarmLongWay.start(keys)', list(keys))
        wait()
        check()

    def arrive(index):
        wait(2600)
        assert state()['at'] == index, state()
        check()

    p.set_viewport_size({'width': 320, 'height': 660})
    start('debbie', 'breezy')
    assert p.locator('#modal [data-choice=along]').count()
    assert 'Breezy' in p.locator('.lw-copy').inner_text()
    press('do', 'other', 'take', 'next')
    right = p.locator('[data-lw=right]')
    right.scroll_into_view_if_needed()
    r = right.bounding_box()
    p.touchscreen.tap(r['x']+r['width']/2, r['y']+r['height']/2)
    wait(770)
    press('hop')
    arrive(1)
    assert state()['wet'] == 1
    press('guide', 'do', 'fold2', 'right')
    arrive(2)
    press('do', 'dots', 'right')
    arrive(3)
    press('do', 'frog0')
    assert 'blinks' in p.locator('.lw-copy').inner_text()
    press('frog1', 'frog2', 'frog1', 'frog0', 'frog1', 'right')
    arrive(4)
    press('do', 'stars2', 'right')
    arrive(5)
    press('do', 'switch0', 'hint', 'switch1', 'switch3', 'right')
    arrive(6)
    press('do', 'bell1', 'bell2', 'bell2', 'bell3', 'undo', 'bell0', 'play', 'listen')
    assert state()['ring'] == [1, 2, 2, 0]
    press('right')
    arrive(7)
    press('do', 'offer1', 'answer')
    assert 'walks you home' in p.locator('.lw-copy').inner_text()
    press('again')
    arrive(0)
    press('do', 'slide')
    assert 'green nose' in p.locator('.lw-copy').inner_text()
    press('board', 'ring')
    check()
    assert state()['rode'] and 'pulls' in p.locator('.lw-copy').inner_text()
    press('hop', 'left', 'right', 'do', 'next')
    s = state()
    assert len(s['stops']) == 8 and s['wet'] == 255 and s['ticket']
    assert s['with'] == ['debbie', 'breezy']
    p.locator('#modal [data-choice=present]').evaluate('el=>el.click()')
    wait(400)
    assert not p.evaluate('modal.open')
    assert state() == s
    p.set_viewport_size({'width': 735, 'height': 360})
    p.emulate_media(reduced_motion='reduce')
    start('jenni')
    p.locator('.longway canvas').press('ArrowLeft')
    wait()
    assert state()['at'] == 7
    press('do', 'offer0', 'answer', 'again', 'do', 'slide')
    assert 'Jenni' in p.locator('.lw-copy').inner_text()
    for key in p.evaluate('FarmSkyHands.keys'):
        start(key)
        press('do', 'slide')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS The long way home, eight stops, reflected stars and a ticket for everyone.')
