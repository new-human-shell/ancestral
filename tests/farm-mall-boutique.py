"""Walk in from Neon Gallery, browse with Leslie, and ask about the badge."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 15, 20)
    page.context.set_offline(True)
    page.set_default_timeout(5000)
    ev = page.evaluate

    def walk(kind, key, goal='modal'):
        farm['walk'](page, kind, key, goal, limit=20000)
        assert not errors, errors

    def tap(key):
        button = page.locator('[data-choice="' + key + '"]')
        reveal(page, button)
        button.tap()
        page.clock.run_for(70)
        assert not errors, errors

    def shot(name):
        if os.getenv('MALL_SHOTS'):
            page.screenshot(path=Path(os.environ['MALL_SHOTS'])/(name+'.png'))

    ev("FarmGame.visitPlace('food-gallery')")
    page.clock.run_for(200)
    walk('portal', 'food-pink', 'food-pink')
    page.clock.run_for(500)
    assert "That Lingerie Shop For Teenage Girls That's Owned by Epstein's friend." == farm['data'](page)['place']
    shot('Neon-Gallery')
    walk('person', 'past:food-pink-shop')
    assert 'Leslie' in ev('modal.innerText')
    tap('browse')
    assert 'Rose ribbon gift box' in ev('modal.innerText')
    tap('done')
    key = 'past:gallery-sweeper'
    walk('person', key)
    assert 'cursive' in ev('modal.innerText')
    tap('ask-je')
    assert 'French word for ‘moi’' in ev('modal.innerText')
    clip = page.locator("dialog canvas").bounding_box()
    start = page.screenshot(clip=clip)
    page.clock.run_for(200)
    assert start != page.screenshot(clip=clip)
    page.clock.run_for(480)
    shot('JE')
    page.clock.run_for(2100)
    still = page.screenshot(clip=clip)
    page.clock.run_for(370)
    assert still == page.screenshot(clip=clip)
    page.clock.run_for(900)
    assert not ev('modal.open')
    before = farm['actors'](page)[key]
    page.clock.run_for(2000)
    after = farm['actors'](page)[key]
    assert 5 < abs(before['x'] - after['x']) < 21, (before, after)
    walk('person', key)
    tap('ask-je')
    tap('done')
    walk('person', 'past:food-pink-shop')
    page.clock.run_for(4400)
    assert 'Leslie' in ev('modal.innerText')
    tap('done')
    walk('portal', 'exit', 'food-gallery')
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Neon Gallery staff, shopping, hinged portrait and retreat')
