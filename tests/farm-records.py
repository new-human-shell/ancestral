"""Offline tests of the static YHWH El music shelf, art and native playback handoff."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
root = Path(__file__).resolve().parents[1]

def run(browser):
    p,errors = farm['household'](browser,14,0)
    p.set_default_timeout(4500)
    p.context.set_offline(True)
    p.clock.resume()
    p.evaluate("""() => {
      window.recordCalls=[];
      window.AncestralGPT={playRecord:(...args)=>recordCalls.push(args)};
      FarmLife.open('score');
    }""")
    query = p.get_by_role('searchbox')
    assert p.evaluate("Object.keys(FarmRecords.catalog).length===28")
    assert p.evaluate("new Set(Object.values(FarmRecords.catalog).map(s=>s.source)).size===28")
    query.fill('Sia')
    assert p.locator('[data-choice^="record-"]').count()==6
    assert not p.evaluate('recordCalls.length')
    query.fill("dont be shy")
    assert p.locator('.mix-cue').count()==1
    query.press('Enter')
    assert p.evaluate('recordCalls')==[['TyEgdgm3vBI',0]]
    assert p.locator('[data-score=mute]').is_visible()
    assert not p.locator('.mix-stage iframe').count()
    p.evaluate("window.dispatchEvent(new Event('record-closed'))")
    assert query.input_value()=='dont be shy'
    query.fill('Exodus')
    p.locator('[data-choice=record-el-exodus]').tap()
    assert p.evaluate('recordCalls.at(-1)')==['NieC8KA0EvI',140]
    p.evaluate("window.dispatchEvent(new Event('record-closed'))")
    query.fill('')
    p.locator('[data-choice=score-el]').tap()
    assert p.locator('.mix-cue').count()==28
    query.fill('astounding')
    p.locator('.mix-like').tap()
    p.locator('[data-choice=score-liked]').tap()
    assert p.locator('.mix-cue').count()==1
    p.locator('.mix-cue').tap()
    assert p.evaluate('recordCalls.at(-1)')==['astounding',0]
    p.locator('.mix-record button').tap()
    assert p.locator('.mix-stage').is_hidden()
    p.locator('[data-choice=score-back]').tap()
    assert p.locator('.mix-player').is_visible()
    art = p.locator('.mix-art')
    before = art.evaluate('c=>c.toDataURL()')
    p.locator('.mix-cover').tap()
    with p.expect_file_chooser() as picker:
        p.locator('.mix-choose').tap()
    picker.value.set_files(root/'app/src/main/assets/art/icon0.png')
    p.wait_for_function('before=>document.querySelector(".mix-art").toDataURL()!==before',arg=before)
    assert p.evaluate("""() => {
      const c=FarmRecords.pixelate(document.querySelector('.mix-art'),32);
      const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      return c.width===32 && c.height===21 &&
        data.every((v,i)=>i%4===3 || Math.abs(v-Math.round(v*7/255)*255/7)<1);
    }""")
    p.locator('.mix-cover').tap()
    p.locator('.mix-reset').tap()
    assert art.evaluate('c=>c.toDataURL()')==before
    assert not errors,errors
    p.context.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')) as browser:
            run(browser)
    print('PASS YHWH El music search, all 28 records, start offsets, favorites and local pixel covers.')
