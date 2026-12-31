"""Full app fixture: paced opening, explicit save library, and one shared game deck.

This intentionally tests real browser rendering and asset URLs; it does not claim
to be a playthrough of every battle or a physical-phone/real-account test.
"""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
local_assets = runpy.run_path(str(Path(__file__).with_name('local-assets.py')))['local_assets']

def run(browser):
    with local_assets(browser, day) as local:
        exercise(local)

def exercise(browser):
    p, errors = day['household'](browser, 14, 15, vacation=True)
    p.set_default_timeout(5000)
    p.evaluate("""() => {
      if(modal.open)closeModal();
      FarmLife.set('sixMusic','silent');
      FarmSixQuest.open();
    }""")
    p.clock.run_for(100)
    assert p.locator('.six-progress').is_visible()
    assert p.locator('[data-chapter]').count() == 0
    p.locator('[data-new-run]').click()
    p.locator('.six-confirm').get_by_role('button', name='Manual saves only').click()
    p.clock.run_for(96)
    assert p.locator('.six-controls[data-story-dialogue]').count() == 1
    assert 'COVID' in p.locator('.six-speech p').inner_text()
    assert p.evaluate("CSS.highlights.has('farm-unread')"), 'Opening text should still be revealing'
    p.clock.run_for(4000)
    assert not p.evaluate("CSS.highlights.has('farm-unread')"), 'Opening text should reveal at finite speed'
    p.get_by_label('Story saves', exact=True).click()
    p.locator('[data-manual-save]').click()
    assert p.locator('[data-save-id]').count() == 1
    assert p.locator('[data-save-id] img').get_attribute('src').startswith('data:image/jpeg')
    assert p.locator('[data-save-id] img').get_attribute('data-thumb-kind')=='captured', 'HTTP fixture must produce true canvas export'
    assert p.evaluate("""()=>{
      const state=FarmSixProgress.entries()[0].state;
      const map=FarmSixProgress.preview(state);
      if(map.thumbKind!=='map'||!map.thumb.startsWith('data:image/jpeg'))return false;
      // Exercise the double-failure fallback without actually loading any
      // cross-origin resource. The real map geometry remains available.
      const get=FarmSixPlaces.get;
      try{
        FarmSixPlaces.get=(...args)=>({...get(...args),draw(){throw new DOMException('Tainted canvas','SecurityError')}});
        const fallback=FarmSixProgress.preview(state);
        return fallback.thumbKind==='diagram'&&fallback.thumb.startsWith('data:image/jpeg');
      }finally{FarmSixPlaces.get=get;}
    }"""), 'Reconstructed and asset-free preview fallbacks must work'
    save_id = p.locator('[data-save-id]').get_attribute('data-save-id')
    p.evaluate('FarmSixQuest.open()')
    p.clock.run_for(100)
    assert p.locator('.six-progress').is_visible(), 'Regular entry may not auto-load'
    p.locator('[data-save-id="' + save_id + '"]').click()
    assert p.locator('.six-confirm').is_visible()
    p.locator('.six-confirm').get_by_role('button', name='Load selected save').click()
    p.clock.run_for(100)
    assert p.locator('.six-progress').count() == 0
    assert 'COVID' in p.locator('.six-speech p').inner_text()
    history = p.evaluate("JSON.stringify(FarmSixProgress.entries())")

    # Admin scene entry remains non-persistent. Campus dialogue is the common
    # speaker box; advancing to a map uses the same physical game deck.
    p.evaluate("FarmSixQuest.open('waterloo')")
    p.clock.run_for(120)
    assert p.locator('.six-pct b').inner_text() == 'TEST'
    assert p.locator('.six-controls[data-story-dialogue]').count() == 1
    assert p.locator('.six-speech h3').inner_text() == 'Ramya'
    assert p.locator('.six-controls').get_by_role('button', name='Find the phone').count() == 1
    p.locator('.six-controls').get_by_role('button', name='Find the phone').click()
    p.clock.run_for(200)
    assert p.locator('.six-game[data-deck]').count() == 1
    assert p.locator('#farm-game.cartridge .farm-deck').is_visible()
    assert p.locator('.six-controls[data-story-dialogue]').count() == 0

    p.evaluate("FarmSixQuest.open('school')")
    p.clock.run_for(120)
    # One tap can finish a line or reveal a paused beat before advancing.
    for _ in range(48):
        if p.locator('.six-game[data-six=field]').count():
            break
        choices = p.locator('.six-controls button:visible')
        assert choices.count(), p.locator('.six-controls').inner_text()
        choices.first.click()
        p.clock.fast_forward(1600)
    assert p.locator('.six-game[data-six=field]').count() == 1
    assert p.locator('#farm-game.cartridge .farm-deck').is_visible()
    assert p.evaluate("JSON.stringify(FarmSixProgress.entries())") == history

    p.evaluate("FarmSixQuest.open('wing')")
    p.clock.run_for(120)
    assert p.locator('.six-pct b').inner_text() == 'TEST'
    assert p.locator('.six-controls[data-story-dialogue]').count() == 1
    assert 'Sorry' in p.locator('.six-speech p').inner_text()

    # Observe the actual sprite sheet crops in a rehearsal. Skipping the
    # entrance must never skip Jarrod's demand or show the second frame.
    p.evaluate("""() => {
        window.parkaFrames = new Set();
        const paint=CanvasRenderingContext2D.prototype.drawImage;
        CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
          if(image.src?.endsWith('/art/six-parka.webp')){
            parkaFrames.add(args[0]<image.naturalWidth/2?'hood':'face');
          }
          return paint.call(this,image,...args);
        };
        window.nextUntil=words=>{
          for(let i=0;i<100&&modal.querySelector('[data-six=say]');i++){
            if(words&&modal.querySelector('.six-speech p')?.textContent.includes(words))break;
            modal.querySelector('.six-next').click();
          }
        };
        FarmSixQuest.open('final');
    }""")
    p.clock.run_for(3400)
    p.evaluate('nextUntil()')
    p.get_by_role('button', name='Face the man in the hood').click()
    p.get_by_role('button', name='Skip entrance').click()
    p.evaluate("nextUntil('Take the hood off')")
    p.clock.run_for(160)
    assert 'Take the hood off' in p.locator('.six-speech p').inner_text()
    assert p.evaluate('[...parkaFrames]') == ['hood']
    p.evaluate('nextUntil()')
    p.clock.run_for(1200)
    assert p.evaluate('parkaFrames.has("face")')
    assert not p.locator('.six-speech').count()
    p.clock.run_for(900)
    assert 'Jeffrey Epstein?' in p.locator('.six-speech p').inner_text()
    p.evaluate("nextUntil('Ghislaine Maxwell')")
    p.clock.run_for(750)
    assert 'Ghislaine Maxwell?' in p.locator('.six-speech p').inner_text()
    p.evaluate('nextUntil(); parkaFrames.clear()')
    p.clock.run_for(400)
    assert p.locator('[data-six=battle]').count()
    assert p.evaluate('[...parkaFrames]') == ['face']
    assert p.evaluate("JSON.stringify(FarmSixProgress.entries())") == history
    assert not errors, errors
    print('PASS full app: paced opening, thumbnail saves, campus deck, hood timing, first boss and final rehearsal, no save leaks')
    p.close()

if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or os.getenv('CHROMIUM')) as b:
        run(b)
