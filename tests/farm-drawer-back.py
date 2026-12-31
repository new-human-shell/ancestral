"""Walk back through the bowl drawers and Who's out filters."""
from pathlib import Path
import os,runpy
from playwright.sync_api import sync_playwright
from ways import reveal

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=farm['household'](browser,10,30)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev=p.evaluate

    def tap(selector):
        target=p.locator('#modal '+selector)
        reveal(p,target)
        target.tap()
        p.clock.run_for(90)
        assert not errors,errors

    ev("FarmLife.open('bowl')")
    tap('[data-drawer="1"]')
    tap('[data-drawer="2"]')
    tap('[data-drawer="2"]')
    tap('.game-return')
    assert p.locator('[data-drawer="1"][aria-pressed=true]').count()==1
    ev('handleBack()')
    assert p.locator('[data-drawer="0"][aria-pressed=true]').count()==1
    ev("closeModal();FarmLife.open('whos-out')")
    assert p.locator('[data-friend]').count()==40
    tap('[data-rolltab="2"]')
    assert p.locator('[data-rolltab="2"][aria-pressed=true]').count()==1
    tap('.game-return')
    assert p.locator('[data-rolltab="0"][aria-pressed=true]').is_visible()
    assert p.locator('[data-friend]').count()==40
    ev('handleBack()')
    assert p.locator('[data-rolltab="0"]').is_hidden()
    p.fill('.roll-board input[type=search]','deb')
    tap('[data-friend=debbie]')
    tap('[data-choice=times]')
    tap('.game-return')
    assert p.locator('[data-choice=times]').is_visible()
    ev('handleBack()')
    ev('handleBack()')
    assert p.input_value('.roll-board input[type=search]')=='deb'
    assert not errors,errors
    p.context.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS drawer tabs, board filters, nested menus, timetable and search')
