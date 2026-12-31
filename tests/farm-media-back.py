"""One Back action per app page, regardless of how the page was opened."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=farm['household'](browser,12,15)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev=p.evaluate

    def tap(selector):
        p.locator(selector).first.tap()
        p.clock.run_for(60)
        assert not errors,errors

    def back(button=True):
        assert p.locator('.dialog-head .game-return').count()==1
        if button:
            tap('.dialog-head .game-return')
        else:
            assert ev('handleBack()')
            p.clock.run_for(60)
        assert not errors,errors

    def returned(app):
        assert ev("modal.dataset.kind==='life-phone'")
        assert ev('document.activeElement.dataset.app')==app

    tap('#farm-telephone')
    tap('[data-app=faces]')
    tap('[data-face-page="1"]')
    tap('[data-face-page="1"]')  # active tab isn't another screen
    p.fill('.faces-search input','Jason')
    tap('[data-person=jason]')
    tap('[data-person=ramya]')
    back()
    assert p.locator('[data-profile=jason]').is_visible()
    back(False)
    assert p.input_value('.faces-search input')=='Jason'
    back()
    assert p.locator('[data-face-page="0"][aria-pressed=true]').is_visible()
    back(False)
    returned('faces')

    tap('[data-app=notes]')
    p.fill('.note-sheet textarea','Keep this note')
    tap('[data-note-index]')
    p.fill('.note-book input','A new title')
    tap('[data-note-new]')
    p.fill('.note-sheet textarea','Keep that note too')
    tap('[data-note-link]')
    back(False)
    assert p.locator('#note-options').is_hidden()
    back()
    assert p.input_value('.note-book input')=='A new title'
    assert p.locator('.note-search button').inner_text()=='A new title'
    back(False)
    assert p.input_value('.note-sheet textarea')=='Keep this note'
    back()
    returned('notes')

    tap('[data-app=news]')
    tap('[data-news=more]')
    tap('.daily-feed button')
    back()
    assert p.locator('.daily-feed button').count()>6
    back(False)
    assert p.locator('.daily-feed button').count()==6
    back()
    returned('news')

    tap('[data-app=grep]')
    p.fill('.grep-tools input','Only Piper')
    tap('.grep-file')
    tap('[aria-label="Show transcription"]')
    back()
    assert p.locator('.shelf-photo img').is_visible()
    tap('[aria-label="Enlarge photograph"]')
    back(False)
    assert p.locator('[aria-label="Enlarge photograph"]').is_visible()
    back()
    assert p.input_value('.grep-tools input')=='Only Piper'
    back(False)
    returned('grep')

    tap('[data-app=videos]')
    tap('[data-reels=device]')
    tap('[data-reels=shorts]')
    tap('[data-film=mail]')
    tap('[data-v=size]')
    tap('[data-v=back]')
    assert p.locator('.reel-playing').is_visible() and not p.locator('.reel-large').count()
    back(False)
    assert p.locator('.reel-shorts').is_visible() and ev("document.activeElement.dataset.film==='mail'")
    back()
    assert p.locator('.movie-empty').is_visible()
    back(False)
    assert p.locator('.reel-shorts').is_visible()
    back()
    returned('videos')
    p.context.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS media tabs, reader overlays, filtered searches, draft edits, playback and handset focus')
