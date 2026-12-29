"""Collect and play illustrated shorts without a network or media files."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 13, 30)
    page.set_default_timeout(4500)
    page.context.set_offline(True)
    ev = page.evaluate
    ev('FarmVideos.open()')
    assert page.locator('#modal [data-film]').count() == 3
    assert 'Save and play' in page.locator('[data-film=mail]').inner_text()
    page.locator('[data-film=mail]').tap()
    page.clock.run_for(400)

    def tap(key):
        page.locator('[data-v='+key+']').tap()
        page.clock.run_for(70)

    def cursor():
        return float(page.locator('.reel-bar input').input_value())

    tap('toggle')
    start = cursor()
    page.clock.run_for(550)
    assert cursor()==start
    tap('forward')
    assert abs(cursor()-start-5)<.11
    tap('rewind')
    tap('speed')
    tap('size')
    assert page.locator('.reel-large').count()==1
    assert page.locator('[data-v=size]').inner_text()=='Shrink'
    tap('size')
    tap('loop')
    page.locator('.reel-bar input').fill('15.8')
    tap('toggle')
    page.clock.run_for(350)
    assert 0<cursor()<1.5
    tap('prev')
    tap('next')
    tap('list')
    page.locator('[data-film=cloud]').tap()
    tap('list')
    assert page.locator('#modal [data-film]').count()==3
    ev("closeModal();FarmTowns.walk('seattle');FarmGame.visitPlace('town-walk')")
    farm['walk'](page,'look','view','modal')
    page.locator('[data-choice=walk-video]').tap()
    assert 'Seattle' in page.locator('.reel-head').inner_text()
    page.clock.run_for(600)
    ev('closeModal();FarmVideos.open()')
    assert page.locator('[data-film=seattle]').is_visible()
    assert ev("FarmLife.get('reels').includes('seattle')")
    ev("FarmLife.set('reels',FarmTowns.all.map(c=>c.id));FarmVideos.open()")
    assert page.locator('[data-film]').count()==3+ev('FarmTowns.all.length')
    assert not errors,errors
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS saving shorts, walk gift, seek, speed, cinema, repeat, playlist and all city reels')
