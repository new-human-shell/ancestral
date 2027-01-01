"""Exercise both BTS shelves and the local soundtrack without distributing recordings."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

tests = Path(__file__).parent
household = runpy.run_path(str(tests / 'farm-day.py'))['household']
beep = runpy.run_path(str(tests / 'farm-jarrod-audio.py'))['beep']


def run(browser):
    p, errors = household(browser, 10, 0)
    p.context.set_offline(True)
    p.set_default_timeout(8000)
    p.set_default_navigation_timeout(60000)
    p.clock.resume()
    ev = p.evaluate

    def wait(condition):
        for _ in range(120):
            if ev(condition):
                return
            p.wait_for_timeout(50)
        raise AssertionError((condition, errors))

    def enter():
        ev("ABCHouse.open('btsHouse')")
        expect(p.locator('[data-abc-page="1"]')).to_have_text('Kids')
        expect(p.locator('[data-visit=sudoku]')).to_be_hidden()
        expect(p.locator('[data-visit=cats]')).to_be_visible()
        expect(p.locator('[data-visit=angry]')).to_be_visible()
        p.get_by_role('button', name='Adults').tap()
        p.tap('[data-visit=sudoku]')
        expect(p.locator('#abc-sudoku [data-cell]')).to_have_count(81)
        expect(p.locator('#abc-sudoku [data-color]')).to_have_count(9)
        assert ev("handleBack()")
        expect(p.locator('[data-abc-page="2"]')).to_have_attribute('aria-pressed', 'true')
        p.tap('[data-visit=angry]')
        ev("window.song=document.querySelector('#abc-angry audio')")

    enter()
    expect(p.locator('[data-ab=music].ab-add-songs')).to_be_visible()
    p.tap('[data-ab=music]')
    names = ['butter', 'dynamite', 'idol', 'boy-with-luv', 'blood-sweat-and-tears', 'permission-to-dance']
    titles = ['Butter', 'Dynamite', 'IDOL', 'Boy With Luv', 'Blood Sweat & Tears', 'Permission to Dance']
    with p.expect_file_chooser() as pick:
        p.tap('[data-pick]')
    assert pick.value.is_multiple() and pick.value.element.get_attribute('accept') == 'audio/*'
    pick.value.set_files([dict(beep(), name='bts-방탄소년단-' + key + '-official-mv.wav')
                          for key in reversed(names[:5])])
    expect(p.locator('[data-track]')).to_have_count(5)
    with p.expect_file_chooser() as more:
        p.tap('[data-pick]')
    more.value.set_files([dict(beep(), name='bts-' + key + '-official-mv.wav') for key in names[3:]])
    expect(p.locator('[data-track]')).to_have_count(6)
    status = p.locator('.ab-music [role=status]')
    wait('song.currentTime>0&&!song.paused')
    expect(status).to_contain_text('Butter')
    expect(status).to_contain_text('6 of 6 songs')
    expect(p.locator('[data-ab=music].ab-add-songs')).to_have_count(0)
    assert ev('song.volume>0 && song.volume<1 && !JSON.stringify(FarmLife.copy()).includes("official-mv")')
    p.tap('[data-ab=close]')
    ev('window.first=song.src')
    p.tap('[data-ab=reset]')
    p.tap('[data-ab=sound]')
    assert ev('song.paused && song.src===first')
    p.tap('[data-ab=sound]')
    wait('!song.paused && song.src===first')
    ev("window.dispatchEvent(new Event('pagehide'))")
    assert ev('song.paused')
    ev("window.dispatchEvent(new Event('pageshow'))")
    wait('!song.paused')
    p.tap('[data-ab=music]')
    ev('song.currentTime=song.duration-.08')
    expect(status).to_contain_text('Dynamite')
    for title in titles[2:] + titles[:1]:
        p.tap('[data-skip]')
        expect(status).to_contain_text(title)
    p.tap('[data-ab=close]')
    p.tap('[data-ab=back]')
    assert ev("song.paused && !song.isConnected && !song.hasAttribute('src')")
    p.reload()
    enter()
    wait('song.currentTime>0&&!song.paused')
    p.tap('[data-ab=music]')
    expect(status).to_contain_text('Butter')
    p.tap('[data-clear]')
    wait("!song.hasAttribute('src') && song.paused")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS BTS tabs, Cat Sudoku, six unique local tracks, automatic advance, loop, mute, reload and exit')
