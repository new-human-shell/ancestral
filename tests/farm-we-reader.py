"""Check narrow and large, completely offline book previews. No live shop visits."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def exercise(browser):
    p,errors=farm['household'](browser,14,0)
    p.context.set_offline(True)
    p.set_default_timeout(3500)
    ev=p.evaluate
    ev("()=>{window.links=[];window.FarmWeExternal=url=>links.push(url)}")
    def tap(attr,id):
        p.locator('[data-'+attr+'="'+id+'"]').first.tap()
        p.clock.run_for(65)
        assert not errors,errors
    def fit():
        assert ev("""() => [modal,...modal.querySelectorAll('.wr, .wr article, .wr-bar')].every(
          el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().bottom<=innerHeight)""")
    def screen(tag):
        if os.getenv('MILE_SHOTS'):
            p.screenshot(path=os.environ['MILE_SHOTS']+'/reader-'+tag+'.png')
    def preview():
        ev('key=>FarmWeBooks.open(key)',key)
        assert ev("modal.dataset.kind==='we-preview'")
        fit()
    for key,width,height,counts in [('genesis',320,568,[31,25]),('samuel',390,844,[28,36])]:
        p.set_viewport_size({'width':width,'height':height})
        preview()
        screen(key)
        assert p.locator('.wr-verse').count()==counts[0]
        tap('read','prev')
        tap('read','1')
        assert ev("""async()=>{let all=[...modal.querySelectorAll('.wr img')];await Promise.all(all.map(i=>i.decode()));
          return all.length===2&&all.every(i=>i.naturalWidth>700)}""")
        fit()
        tap('read','zoom')
        assert ev("modal.querySelector('.wr-zoom').scrollWidth>700")
        tap('read','zoom')
        for word in ['John Tooby','Contents','Mushites','niqqud','Wadi el-Hol','LD LLC']:
            tap('read','next')
            assert word in p.locator('.wr article').inner_text(),word
            fit()
        for count in counts:
            tap('read','next')
            assert p.locator('.wr-verse').count()==count
            assert p.locator('.wr-verse .verse-source[lang=he]').count()==count
            assert p.locator('.wr-comment').count()==count
            assert 'pixel' not in ev("getComputedStyle(modal.querySelector('.wr-en')).fontFamily").lower()
            if count==counts[0]:
                screen(key+'-chapter')
                if key=='genesis':
                    tap('read','note')
                    assert 'Abbreviation' in p.locator('.wr details[open]').inner_text()
                    tap('read','return')
                    assert ev("document.activeElement.dataset.note==='1'")
                else:
                    assert 'Elkanah' in p.locator('.wr-comment').first.inner_text()
            fit()
        tap('read','larger')
        ev("modal.querySelector('.wr article').scrollTop=2200")
        p.clock.run_for(180)
        fit()
        ev("closeModal()")
        preview()
        assert ev("modal.querySelector('.wr select').value==='9'&&modal.querySelector('.wr article').scrollTop>1500")
        p.set_viewport_size({'width':740,'height':340})
        fit()
        tap('read','smaller')
        tap('read','next')
        assert ev("modal.querySelector('.wr select').value==='3'")
        tap('read','editions')
        assert ev('links.length')==0
        tap('leaf','go2' if key=='genesis' else 'go0')
        assert ev('links.pop()').endswith('B0HNR3B4MB' if key=='genesis' else '?book=samuel')
        ev('closeModal()')
        preview()
        tap('read','desk')
        tap('choice','book-pictures')
        assert ev("modal.dataset.kind==='we-reader'")
        ev('closeModal()')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium')) as b:exercise(b)
    print('PASS offline front matter, 120 verse blocks, type, reflow, bookmark and external edition links')
