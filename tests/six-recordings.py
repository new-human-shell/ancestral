"""Every student's rehearsal offers the real playback scene without using their notes."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    p.set_default_timeout(4000)
    p.context.set_offline(True)
    p.evaluate("""()=>{
      FarmLife.set('sixMusic','silent');
      FarmSixQuest.open('opening');
      window.saves=()=>JSON.stringify([FarmLife.get('sixFeetApart'),FarmLife.get('sixFeetApartManual'),
        Object.entries(localStorage).filter(([k])=>k.startsWith('six.sleeves.'))]);
      window.before=saves();
    }""")
    p.locator('[aria-label="Replay a scene"]').tap()
    p.get_by_role('button',name='Recordings',exact=True).tap()
    ids=p.evaluate("FarmSixCollege.sleeves.map(([id])=>id)")
    assert len(set(ids)) == len(ids) >= 33
    buttons=p.locator('.six-chapters [data-chapter^="listen-"]')
    labels=buttons.all_text_contents()
    assert len(set(labels))==len(ids)==len(labels)
    assert labels[:8]==['Jason','Jarrod','Mei Mei','Ramya','Luna','GPT','YHWH','Yuzheng'],labels
    assert ids[-2:]==['mullis','pearson'] and labels[-2:]==['Jason Mullis','Jason Pearson']
    left,right=[buttons.nth(i).bounding_box() for i in (-2,-1)]
    assert left['y']==right['y'] and left['x']<right['x'],(left,right)
    search=p.get_by_label('Find a recording')
    for name in ['Yuzheng','Yuzheng Sun','孙语筝','Kite']:
        search.fill(name)
        assert p.locator('[data-chapter^="listen-"]:visible').all_text_contents()==['Yuzheng'],name
    search.fill('')
    for id in ids:
        p.locator('[data-chapter=listen-'+id+']').tap()
        if id=='jason':
            p.locator('.six-confirm [data-accept]').tap()
            p.get_by_text('Write a line',exact=True).tap()
            line=p.get_by_label('Write on the tape sleeve')
            assert not line.input_value()
            line.fill('The other side of the couch')
            p.locator('[data-write]').tap()
        screen=p.locator('.six-controls')
        first=screen.locator('p').inner_text()
        p.locator('[data-play-track='+id+']').tap()
        p.clock.run_for(3300)
        assert screen.locator('p').inner_text()!=first, (id,screen.inner_text(),errors)
        assert p.evaluate('saves()===before'),id
        p.get_by_text('Other recordings',exact=True).tap()
        assert not errors,(id,errors)
    p.locator('[data-chapter=listen-jason]').tap()
    p.get_by_text('Write a line',exact=True).tap()
    assert not p.get_by_label('Write on the tape sleeve').input_value()
    p.locator('[data-skip-sleeve]').tap()
    p.locator('.six-game [data-exit]').tap()
    p.locator('.six-confirm [data-accept]').tap()
    assert not p.evaluate('modal.open')
    assert p.evaluate('saves()===before')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS all scene tests and disposable recording sleeves')
