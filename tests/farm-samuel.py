"""Play both Samuel leaves offline and resume a comparison saved by the old reader."""
import os, runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def play(browser):
    p,errors=farm['household'](browser,15,0)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    p.set_viewport_size({'width':320,'height':568})
    ev=p.evaluate
    def fit():
        p.clock.run_for(70)
        assert not errors,errors
        assert ev('modal.scrollWidth<=modal.clientWidth+1')
    def tap(key):
        button=p.locator(f'[data-bk="{key}"]')
        reveal(p,button)
        button.tap()
        fit()
    def snap(key):
        if os.getenv('SNAPS'):p.screenshot(path=os.path.join(os.environ['SNAPS'],'book-'+key+'.png'))
    def page(book):
        return ev('id=>FarmLife.get("books")[id]',book)
    ev("""FarmLife.set('books',{we:{page:1,pairs:[1,4],found:[1,0]},math:{page:4,cut:true,stair:2},
           sudo:{page:4,tests:{gcc:'GCC + Toybox sh        0'}}}); FarmWeBooks.open('samuel')""")
    p.tap('[data-read=desk]')
    p.tap('[data-choice=book-pictures]')
    p.tap('[data-leaf=activity]')
    fit()
    assert p.locator('[data-book=samuel] canvas[data-samuel]').count()==2
    assert ev("""[...modal.querySelectorAll('canvas[data-samuel]')].every(c=>
        new Set(c.getContext('2d').getImageData(0,0,c.width,c.height).data).size>8)""")
    snap('samuel')
    tap('elhanan')
    assert page('samuel')['page']==0 and 'Gob' in p.inner_text('.bk-status')
    tap('david')
    p.reload();p.clock.run_for(250)
    ev("FarmBooks.open('samuel')")
    fit()
    assert page('samuel')['page']==1
    tap('david')
    assert 'sling' in p.inner_text('.bk-status')
    tap('elhanan');tap('erase')
    assert page('samuel')['page']==2 and 'clue' in p.inner_text('.bk-status')
    tap('keep')
    assert page('samuel')['done'] and ev("FarmLife.get('discoveries').includes('book-samuel')")
    assert page('we')['pairs']==[1,4]
    snap('saved')
    tap('to-we');snap('boats')
    tap('other-pair-1');tap('rain')
    assert 'right' in p.inner_text('.bk-status')
    tap('pair-1');tap('rain')
    assert page('we')['page']==2
    ev("FarmBooks.open('math')")
    tap('restore');tap('up')
    assert page('math')['page']==5
    ev("FarmBooks.open('sudo')")
    tap('fixed');tap('vla');tap('trace')
    assert page('sudo')['page']==5
    ev("FarmBooks.open('samuel')")
    tap('again')
    assert page('samuel')=={'page':0,'done':True}
    p.set_viewport_size({'width':844,'height':390})
    tap('david');tap('elhanan');tap('keep')
    assert page('samuel')['done'] and page('we')['page']==2
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:play(browser)
    print('PASS Samuel match, wrong turns, restart, two saved accounts, replay and old reading room progress')
