"""Answer a friend from Station Row, meet at the wash house, keep both endings."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 10, 30)
    page.context.set_offline(True)
    page.set_viewport_size({'width': 320, 'height': 640})
    page.set_default_timeout(3200)
    page.emulate_media(reduced_motion='reduce')

    def choose(*keys):
        for key in keys:
            leaf = page.locator(f'#modal [data-choice="{key}"]')
            reveal(page, leaf)
            leaf.tap()
            page.clock.run_for(120)
            assert not errors, errors
            assert page.evaluate('!modal.open || modal.scrollWidth <= modal.clientWidth+1')

    def saved():
        return page.evaluate("FarmRow.entry('helen')")

    page.evaluate("FarmLife.open('row-square')")
    farm['walk'](page, 'look', 'sign-0', 'modal')
    choose('helen')
    assert '🐢' in page.locator('.life-speaker p').inner_text()
    assert page.evaluate("document.querySelector('.life-portrait').naturalWidth===24")
    choose('nap', 'later')
    assert saved()['reply'] == 'nap'
    page.reload(timeout=15000)
    page.clock.run_for(450)
    page.evaluate("FarmLife.open('row-square')")
    farm['walk'](page, 'look', 'sign-0', 'modal')
    choose('helen', 'wash')
    assert farm['data'](page)['area'] == 'row-wash'
    for _ in range(40):
        page.clock.run_for(350)
        if page.evaluate('modal.open'):
            break
    assert page.locator('#modal-title').inner_text() == 'The turtle'
    choose('helen', 'wait')
    assert saved()['photo'] == {'choice': 'wait', 'reply': 'nap'}
    assert 'sock' in page.locator('#modal').inner_text()
    photo = page.evaluate("document.querySelector('.life-pixel').toDataURL()")
    choose('done')
    farm['walk'](page, 'person', 'row:debbie', 'modal')
    choose('helen', 'again', 'fast', 'wash', 'ribbon')
    assert saved()['photo'] == {'choice': 'ribbon', 'reply': 'fast'}
    assert photo != page.evaluate("document.querySelector('.life-pixel').toDataURL()")
    assert {'helen-wait', 'helen-ribbon'} <= set(page.evaluate("FarmLife.get('discoveries')"))
    choose('done')

    def greeting(year, key, visits):
        return page.evaluate("""([year,key,visits])=>{
            FarmDay.previewMoment(Date.UTC(year,11,28,10,30)/60000);
            FarmRow.remember(key,{visits});
            FarmRowDays.hello(key,'wash');
            return modal.innerText;
        }""", [year, key, visits])

    assert 'husband' not in greeting(2023, 'debbie', 1)
    assert 'husband' in greeting(2024, 'debbie', 1)
    assert 'baby' not in greeting(2024, 'breezy', 1)
    assert 'baby' in greeting(2025, 'breezy', 1)
    assert 'Some people say I am more young now than I was ten years ago.' in greeting(2026, 'debbie', 2)
    assert 'my kid' in greeting(2035, 'breezy', 1)
    assert page.evaluate("FarmRow.person('breezy').age") == 40
    farm['preview_date'](page,'2016-12-28')
    assert page.evaluate("FarmRow.person('debbie').age") == 21
    farm['preview_date'](page,'2026-12-28')
    assert page.evaluate("""()=>{
      for(const key of ['debbie','breezy']){
        const a=FarmRow.person(key,3),b=FarmRow.person(key,28),lift=FarmLiftPassengers.actor(key);
        if(a.age!==31||a.appearance.visualAge!==31||b.age!==56||lift.appearance.visualAge!==36)return false;
        if(a.appearance.hairColor===b.appearance.hairColor)return false;
        if(FarmSkyHands.actor(key).age!==31||FarmFlatLife.person(key).age!==31)return false;
        if(FarmWireFigures.byKey(key,28).appearance.visualAge!==56)return false;
      }
      return AvatarMaker.namedPreset('mei').visualAge===31 && FarmAge.kite===23 && FarmAge.breezyChild===1;
    }""")
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS Helen, two replies, two pictures, wash house, Debbie, Breezy, family years and offline reload.')
