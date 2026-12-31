"""Explicit app exits unwind their visit, without replaying cancelled or completed actions."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 0)
    p.context.set_offline(True)
    p.set_default_timeout(4200)
    ev = p.evaluate

    def tick():
        p.clock.run_for(100)
        assert not errors, errors

    def tap(selector):
        button = p.locator(selector).first
        reveal(p, button)
        button.tap()
        tick()

    def choose(key):
        tap('[data-choice="' + key + '"]')

    def back(selector):
        assert ev('handleBack()')
        tick()
        assert p.locator(selector).first.is_visible(), (selector, p.inner_text('#modal-title'))

    tap('#farm-telephone')
    tap('[data-app=contacts]')
    tap('[data-shelf=game]')
    p.fill('.directory-search input', 'Mei')
    tap('.directory-entry')
    choose('contacts')
    assert p.input_value('.directory-search input') == 'Mei'
    tap('[data-shelf=potential]')
    choose('links')
    choose('contacts')
    back('[data-shelf=game][aria-pressed=true]')
    assert p.input_value('.directory-search input') == 'Mei'
    ev("FarmLife.open('phone')")
    tick()
    assert ev('document.activeElement.dataset.app') == 'contacts'

    tap('[data-app=messages]')
    tap('[data-shelf=game]')
    choose('to-mei')
    p.fill('.game-thread input', 'Draft')
    choose('call')
    choose('end')
    assert p.input_value('.game-thread input') == 'Draft'
    choose('messages')
    assert p.locator('[data-shelf=game][aria-pressed=true]').is_visible()
    ev("FarmLife.open('phone')")
    tick()
    tap('[data-app=calls]')
    tap('[data-shelf=game]')
    choose('to-mei')
    choose('end')
    assert p.locator('.directory-recent small').count() == 2
    choose('voicemail')
    choose('phone')
    assert ev('document.activeElement.dataset.app') == 'calls'
    assert ev('handleBack()')
    tick()
    assert not ev('modal.open')

    tap('#farm-telephone')
    tap('[data-app=saves]')
    ev('AncestralNative.exportBackup=json=>{window.exported=json}')
    choose('export-game')
    ev('FarmSave.receive(JSON.parse(exported))')
    choose('cancel-load')
    assert p.locator('[data-choice=export-game]').is_visible()
    back('.pocket-main')

    tap('[data-app=flights]')
    choose('book-flight')
    choose('to-seoul')
    choose('choose')
    assert p.locator('[data-choice=to-seoul]').is_visible()
    choose('to-seoul')
    choose('buy-ticket')
    back('[data-choice=my-pass]')
    choose('my-pass')
    choose('cancel-pass')
    assert not p.locator('[data-choice=my-pass]').count()
    back('.pocket-main')

    ev("""()=>{
      window.wallet={enabled:false};
      FarmTogether.transport=async()=>({code:200,body:wallet});
    }""")
    tap('[data-app=flights]')
    choose('air-wallet')
    choose('air-refresh')
    back('[data-choice=book-flight]')
    ev('wallet.enabled=true')
    choose('air-wallet')
    choose('air-code')
    choose('air-wallet')
    back('[data-choice=book-flight]')
    choose('air-wallet')
    choose('air-code')
    choose('air-back')
    back('.pocket-main')

    # Leaving while the browser's picker is outstanding must cancel this recording.
    ev("""()=>{
      navigator.mediaDevices.getDisplayMedia=()=>new Promise(resolve=>{
        window.allowRecording=()=>{
          const stream=document.getElementById('farm-canvas').captureStream(20);
          window.track=stream.getVideoTracks()[0];
          resolve(stream);
        };
      });
    }""")
    tap('[data-app=record]')
    choose('record-screen')
    back('.pocket-main')
    tap('[data-app=record]')
    ev('allowRecording()')
    tick()
    assert ev("track.readyState==='ended' && !document.getElementById('stop-recording')")
    back('.pocket-main')

    # The seat animation stops under the shop. Both exits must restart the countdown.
    ev("""()=>{
      closeModal();
      FarmTowns.arrive('seattle');
      const now=Date.now();
      FarmLife.merge({activeFlight:{date:'2026-12-14',family:false,flightId:'a'.repeat(32),
        from:'seattle',to:'london',via:'',hours:10,startedAt:now,endsAt:now+600000}});
      FarmFlights.resume();
    }""")
    tick()
    for action in ('button', 'device'):
        choose('upgrades')
        if action == 'button':
            choose('air-nap')
            choose('air-back')
        else:
            back('[data-choice=upgrades]')
        before = p.inner_text('[role=timer]')
        p.clock.run_for(1250)
        assert before and p.inner_text('[role=timer]') != before
    assert not errors, errors
    print('PASS phone shortcuts, drafts, call log, save cancellation, flight returns and delayed screen picker')


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
