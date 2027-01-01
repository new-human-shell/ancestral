"""Offline tests of the Tubes library, art and native playback handoff."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
root = Path(__file__).resolve().parents[1]

def run(browser):
    p,errors = farm['household'](browser,14,0)
    p.set_default_timeout(9000)
    p.context.set_offline(True)
    p.clock.resume()
    p.evaluate("""() => {
      window.recordCalls=[];
      window.framesSent=[];window.stops=0;
      window.AncestralGPT={playRecord:(...args)=>recordCalls.push(args),
        recordFrame:(...args)=>framesSent.push(args),stopRecord:()=>stops++,
        openRecord:(...args)=>window.externalSong=args};
      FarmLife.open('score');
    }""")
    assert p.locator('#modal-title').inner_text()=='Tubes'
    query = p.get_by_role('searchbox')
    all_songs = p.locator('[data-choice=score-all]')
    liked = p.locator('[data-choice=score-liked]')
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
    for tag in ['Dawkins','Nietzsche','Samuel','Genesis','Exodus','YouTube','Spread Sheet Music','Song of the Sea']:
        query.fill(tag)
        assert not p.locator('[data-choice^="record-"]').count(),tag
    query.fill('When You Believe')
    p.locator('[data-choice=record-el-exodus]').tap()
    assert p.evaluate('recordCalls.at(-1)')==['NieC8KA0EvI',140]
    assert p.locator('.mix-playing p').inner_text()=='Michelle Pfeiffer & Sally Dworsky'
    p.evaluate("window.dispatchEvent(new Event('record-closed'))")
    query.fill('')
    assert all_songs.get_attribute('aria-pressed')=='true'
    assert p.locator('.mix-filters button').all_inner_texts()==['All','Favorites']
    credits=p.locator('.mix-cue small').all_inner_texts()
    assert credits[:5]==['Kansas','Carl Orff','John Cale','Hozier','Michelle Pfeiffer & Sally Dworsky']
    assert all('·' not in credit for credit in credits)
    assert p.locator('.mix-cue').evaluate_all(
        'rows=>rows.map(row=>row.dataset.choice)'
    )==p.evaluate("Object.keys(FarmRecords.catalog).map(id=>'record-'+id)")
    p.wait_for_function("document.querySelectorAll('.mix-cue canvas[data-art]').length===28")
    assert p.locator('.mix-cue canvas').evaluate_all("""covers=>covers.every((canvas,i)=>
      canvas.width===112 && canvas.height===112 &&
      canvas.dataset.art===Object.values(FarmRecords.catalog)[i].source)""")
    # The local file:// sprite can taint a canvas. Check the rendered pixels.
    covers = p.locator('.mix-cue canvas').all()
    assert len({cover.screenshot() for cover in covers})==28
    p.locator('[data-choice=record-el-dawkins]').tap()
    assert p.evaluate('recordCalls.at(-1)')==['tH2w6Oxx0kQ',0]
    for w,h in [(390,844),(320,568),(740,390),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_function("""()=>{
          const b=document.querySelector('.mix-stage').getBoundingClientRect();
          const f=framesSent.at(-1);
          return [b.left,b.top,b.width,b.height].every((x,i)=>Math.abs(f[i]*(i%2?innerHeight:innerWidth)-x)<1);
        }""")
        assert p.evaluate("""()=>{
          const rect=s=>document.querySelector(s).getBoundingClientRect();
          const m=rect('#modal'),b=rect('.mix-stage'),l=rect('.mix-list');
          return b.width>=200 && b.height>=200 && b.top>=m.top && b.left>m.left &&
            b.right<m.right && b.bottom<m.bottom && l.height>50 && l.y<m.bottom &&
            (l.top>=b.bottom||l.left>=b.right) && m.width<innerWidth;
        }"""),(w,h)
        assert query.is_visible() and p.locator('#modal-title').inner_text()=='Tubes'
    p.locator('[data-choice=record-el-nietzsche]').tap()
    assert p.evaluate('stops===1 && recordCalls.at(-1)[0]==="GXFSK0ogeg4"')
    p.locator('.mix-playing a').tap()
    assert p.evaluate('externalSong')==['GXFSK0ogeg4',0]
    p.get_by_role('button',name='Close video',exact=True).tap()
    assert p.evaluate('stops===2')
    query.fill('astounding')
    p.locator('.mix-like').tap()
    liked.tap()
    assert liked.get_attribute('aria-pressed')=='true'
    assert p.locator('.mix-cue').count()==1
    assert p.locator('.mix-cue canvas').get_attribute('data-art')=='astounding'
    assert p.locator('.mix-cue small').inner_text()=='YHWH'
    p.locator('.mix-cue').tap()
    assert p.evaluate('recordCalls.at(-1)')==['astounding',0]
    assert p.locator('.mix-playing p').inner_text()=='YHWH'
    p.get_by_role('button',name='Close video',exact=True).tap()
    assert p.locator('.mix-stage').is_hidden()
    p.locator('[data-choice=score-back]').tap()
    assert all_songs.get_attribute('aria-pressed')=='true' and query.input_value()=='astounding'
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
    # Browser embeds are isolated and stay on the same Library page.
    p.evaluate('delete window.AncestralGPT')
    p.locator('[data-choice=score-list]').tap()
    assert all_songs.get_attribute('aria-pressed')=='true'
    liked.tap()
    assert p.locator('.mix-cue').count()==1
    assert p.locator('[data-choice=record-el-spread-sheet-music]').is_visible()
    all_songs.tap()
    assert p.locator('.mix-cue').count()==28
    p.locator('[data-choice=record-el-exodus]').tap()
    iframe=p.locator('.mix-stage iframe')
    assert 'NieC8KA0EvI?playsinline=1&autoplay=1&start=140' in iframe.get_attribute('src')
    assert p.locator('.mix-list').is_visible() and iframe.is_visible()
    p.locator('[data-choice=record-el-genesis]').tap()
    assert iframe.count()==1 and 'PVjiKRfKpPI' in iframe.get_attribute('src')
    p.get_by_role('button',name='Close video',exact=True).tap()
    assert iframe.count()==0
    assert not errors,errors
    p.context.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')) as browser:
            run(browser)
    print('PASS Tubes library search, all 28 records, start offsets, favorites and local pixel covers.')
