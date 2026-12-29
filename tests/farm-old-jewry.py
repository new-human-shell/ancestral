"""An ordinary door, a dance tune and a readable scroll at Old Jewry."""
from pathlib import Path
import os, runpy
from playwright.sync_api import sync_playwright
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,14,0)
    p.context.set_offline(True)
    p.set_default_timeout(3400)
    ev=p.evaluate
    ev("FarmLondon.travel('jewry')")
    p.clock.run_for(100)
    farm['walk'](p,'portal','door-jewry','london-room-jewry')
    assert not errors,errors
    assert not ev('modal.open')
    p.clock.run_for(2400)
    actors=ev('FarmGame.inspect().actors')
    assert len(actors)==6, actors
    assert any(a['walking'] for a in actors)
    assert ev("FarmScore.inspect().scene==='lchaim'")
    if os.getenv('MILE_SHOTS'):
        p.screenshot(path=os.environ['MILE_SHOTS']+'/old-jewry.png')
    def walk(kind,who):
        farm['walk'](p,kind,who,'modal',limit=22000)
        assert not errors,errors
        return p.locator('#modal').inner_text()
    assert 'daughter' in walk('person','past:mile-jewry-1')
    p.locator('[data-choice=daughter]').tap()
    assert 'worry' in p.locator('#modal').inner_text()
    ev('closeModal()')
    assert 'уверен' in walk('person','past:mile-jewry-5')
    ev('closeModal()')
    assert 'silver pointer' in walk('look','torah')
    p.locator('[data-choice=genesis]').tap()
    assert p.locator('.title-book').inner_text().strip()=='Genesis'
    p.locator('[data-read=chapter]').tap()
    assert p.locator('.wr-verse').count()==31
    ev('closeModal()')
    farm['walk'](p,'portal','exit','london-city')
    assert ev("FarmScore.inspect().scene!=='lchaim'")
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS Old Jewry dance, score, conversation, Torah and door')
