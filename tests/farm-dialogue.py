"""Read dialogue at phone widths and leave with a thumb, including nested replies."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

household = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))['household']


def check(browser):
    p, errors = household(browser, 10, 15)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
    for width, height in [(320, 568), (390, 844), (740, 360)]:
        p.set_viewport_size({'width': width, 'height': height})
        p.evaluate("""() => {
          FarmPage.show('In the kitchen',FarmPage.say('mei','I left the book by the window. Did you see it?'),[
            FarmPage.group('Ask about the book',[
              ['The cover',()=>{}], ['The story',()=>{}]
            ]),
            ['Walk away',closeModal]
          ]);
        }""")
        p.evaluate('document.fonts.ready')
        assert p.evaluate("""() => {
          const face=modal.querySelector('.life-speaker img').getBoundingClientRect();
          const name=modal.querySelector('.life-speaker b').getBoundingClientRect();
          const line=modal.querySelector('.life-speaker p');
          return face.left>line.getBoundingClientRect().right && name.top>=face.bottom &&
            getComputedStyle(line).fontFamily.includes('Ancestral Pixel') &&
            document.fonts.check('20px "Ancestral Pixel"') && modal.scrollWidth<=modal.clientWidth+1;
        }""")
        assert not p.locator('.dialogue-exit').is_visible()
        p.locator('.way-choice').tap()
        exit_button = p.locator('.dialogue-exit')
        assert exit_button.is_visible() and exit_button.bounding_box()['height'] >= 44
        assert p.locator('[data-dismiss]:visible').count() == 0
        p.locator('.way-back').tap()
        assert not exit_button.is_visible()
        p.locator('.way-choice').tap()
        exit_button.tap()
        assert not p.evaluate('modal.open')
    p.evaluate("Homestead.talk(state.members[0])")
    p.locator('.dialogue-exit').tap()
    assert not p.evaluate('modal.open')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as play:
        with play.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            check(browser)
    print('PASS phone dialogue, portrait, bundled type, branch exits and farm greeting')
