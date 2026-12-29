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
        assert p.locator('.wtn-title-page div').all_inner_texts()==['We','The Nameless',key.title()]
        assert p.locator('.wr select option').count()==12
        assert p.locator('[data-read=prev]').is_disabled()
        for i in [1,2]:
            tap('read','next')
            img=p.locator('.wr figure img')
            assert img.get_attribute('alt')=='The History of the Alphabet, page '+str(i)
            assert img.evaluate("async i=>{await i.decode();return i.naturalWidth>700}")
            fit()
            tap('read','zoom')
            assert ev("modal.querySelector('.wr-zoom').scrollWidth>700")
            tap('read','zoom')
        tap('read','next')
        assert 'John Tooby' in p.locator('.translation-quote').inner_text()
        tap('read','next')
        assert p.locator('.book-list li').count()==10
        assert p.locator('.book-list button').inner_text()==key.title()
        assert p.locator('.contents-book li button').all_inner_texts()==(
            ['1. Creation','2. Adam and Eve'] if key=='genesis' else ['1. Don’t wine; Get bred','2. Hannah’s song'])
        fit()
        screen(key+'-contents')
        tap('section','contents-'+key)
        assert ev("document.activeElement.dataset.section==='tableofcontents'")
        tap('section','tableofcontents')
        tap('section',('i-' if key=='samuel' else '')+key+'-1')
        assert p.locator('.wr-verse').count()==counts[0]
        tap('read','prev')
        assert 'Notice Two' in p.locator('.wr select option:checked').inner_text()
        p.locator('.wr select').select_option(label='Contents')
        tap('read','next')
        assert 'Mushites' in p.locator('.source-legend').inner_text()
        assert p.locator('.wr-front details li').count()==5
        assert ev("getComputedStyle(modal.querySelector('.law')).fontFamily.includes('monospace')")
        assert ev("getComputedStyle(modal.querySelector('.poetry')).fontStyle==='italic'")
        assert ev("getComputedStyle(modal.querySelector('.w-strong')).fontWeight==='700'")
        screen(key+'-authors')
        tap('read','note')
        assert ev("document.activeElement.closest('details').open")
        tap('read','return')
        for word,n in [('niqqud',3),('Wadi el-Hol',6)]:
            tap('read','next')
            assert word in p.locator('.wr article').inner_text(),word
            assert p.locator('.wr-specimen').count()==n
            assert ev("""async()=>{let all=[...modal.querySelectorAll('.wr-specimen')];await Promise.all(all.map(i=>i.decode()));
              return all.every(i=>i.naturalWidth>500&&i.alt.startsWith('א'))}""")
            screen(key+'-'+str(n))
            fit()
        for i,word in enumerate(['LD LLC','Genesis 1'],1):
            tap('read','next')
            img=p.locator('.wr figure img')
            assert img.get_attribute('alt')=='Publisher’s disclaimer, page '+str(i)
            assert img.evaluate("async i=>{await i.decode();return i.naturalWidth>0}")
            p.locator('.wr summary').tap()
            assert word in p.locator('.wr details[open]').inner_text()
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
        assert ev("modal.querySelector('.wr select').value==='11'&&modal.querySelector('.wr article').scrollTop>1500")
        p.set_viewport_size({'width':740,'height':340})
        fit()
        tap('read','smaller')
        tap('read','next')
        assert ev("modal.querySelector('.wr select').value==='4'")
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
        # The old reader automatically wrote a chapter 1 bookmark at the top.
        ev("k=>localStorage.setItem('ancestral.we.reading.v1.'+k,JSON.stringify({index:8,row:0,offset:0}))",key)
        preview()
        assert p.locator('.title-book').inner_text().strip()==key.title()
        tap('read','chapter')
        ev('closeModal()')
        preview()
        assert p.locator('.wr-verse').count()==counts[0]
        ev('closeModal()')
        # Legacy book positions from before alphabet/notice pairs were split.
        for old,count in enumerate(counts,8):
            ev("([k,index])=>localStorage.setItem('ancestral.we.reading.v1.'+k,JSON.stringify({index,row:4,offset:.4}))",[key,old])
            preview()
            assert p.locator('.wr-verse').count()==count
            assert ev("modal.querySelector('.wr article').scrollTop>0")
            ev('closeModal()')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium')) as b:exercise(b)
    print('PASS offline front matter, 120 verse blocks, type, reflow, bookmark and external edition links')
