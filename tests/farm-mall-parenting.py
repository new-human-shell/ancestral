"""The little book behind Leslie's till has its own tap and walking target."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = day['household'](browser, 15, 20)
    p.context.set_offline(True)

    def tap(x, y):
        camera = day['data'](p)['camera']
        box = p.locator('#farm-canvas').bounding_box()
        p.touchscreen.tap(box['x'] + (x-camera['x'])*box['width']/camera['w'],
                          box['y'] + (y-camera['y'])*box['height']/camera['h'])
        for _ in range(24):
            p.clock.run_for(250)
            assert not errors, errors
            if p.evaluate('modal.open'):
                return
        raise AssertionError(day['data'](p)['near'])

    def book():
        assert p.evaluate("modal.dataset.kind==='life-parenting'")
        assert 'Parenting Tricks for Kids' in p.locator('#modal').inner_text()
        page = p.locator('#modal .parenting-page')
        first = page.inner_text()
        assert first.strip()
        day['click'](p, '#modal [data-choice=next]')
        assert page.inner_text() != first
        p.evaluate('closeModal()')
        p.clock.run_for(100)

    p.evaluate("FarmGame.visitPlace('food-gallery')")
    day['walk'](p, 'portal', 'food-pink', 'food-pink', 20000)
    assert {'past:food-pink-shop', 'past:gallery-sweeper'} <= day['actors'](p).keys()
    tap(126, 65)
    book()
    tap(149, 79)
    assert 'Rose ribbon gift box' in p.locator('#modal').inner_text()
    p.evaluate('closeModal()')
    day['walk'](p, 'look', 'parenting', 'modal')
    book()
    day['preview'](p, 1260)
    assert day['data'](p)['area'] == 'food-gallery'
    assert p.evaluate("""()=>{
      const hasBook=(key,minutes)=>FarmMall.make(key,{...FarmDay.time(),minutes})
        .targets.some(o=>o.id==='parenting');
      return !hasBook('food-pink',1260)&&!hasBook('food-pink',599)&&
        ['food-spencer','food-spencer-back','food-books'].every(key=>!hasBook(key,720));
    }""")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Leslie’s counter book, nearby checkout and closed hours')
