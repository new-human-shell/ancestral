"""Read the offline paper, including across an edition change, on a small phone."""
from pathlib import Path
import os, runpy
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,12,15)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    ev=p.evaluate
    def tap(selector):
        p.locator(selector).tap()
        p.clock.run_for(75)
        assert not errors,errors
    def front():
        items=ev("[...modal.querySelectorAll('.daily-feed button')].map(b=>b.dataset.news)")
        assert len(items)==len(set(items))==6,items
        return items
    def shot(name):
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS'])/('news-'+name+'.png'))
    def fits():
        assert ev("""()=>{
            const shell=modal.querySelector('.daily-paper');
            return modal.scrollWidth<=modal.clientWidth+1 && modal.scrollHeight<=modal.clientHeight+1 &&
              shell.scrollWidth<=shell.clientWidth+1 && shell.clientHeight>90;
        }""")
    ev("FarmLife.open('phone')")
    assert p.locator('[data-app=news]').count()==1
    tap('[data-app=news]')
    first=front()
    assert 'SATIRE' in ev('modal.innerText')
    shot('noon')
    tap('.pocket-return')
    tap('[data-app=news]')
    assert first==front()
    tap('[data-news=more]')
    assert p.locator('.daily-feed button').count()==24
    assert ev("new Set([...modal.querySelectorAll('.daily-feed canvas')].map(c=>c.toDataURL())).size") == 24
    for item,headline in [('governor','promoted to governor'),('vampire','blood bank'),('press','accepts bribes')]:
        tap('[data-news='+item+']')
        assert headline in ev('modal.innerText') and 'SATIRE' in ev('modal.innerText')
        tap('[data-news=back]')
    tap('[data-news=shampoo]')
    assert 'Sponsored by shampoo' in ev('modal.innerText')
    assert 'Don’t worry, it’s a different brand.' in ev('modal.innerText')
    assert 'SATIRE' in ev('modal.innerText')
    shot('shampoo')
    for width,height in [(320,568),(740,340),(390,844)]:
        p.set_viewport_size({'width':width,'height':height})
        p.clock.run_for(100)
        fits()
    ev('handleBack()')
    p.clock.run_for(100)
    tap('[data-news=bus]')
    assert 'Epstein sighted in Tel Aviv. Is it AI?' in ev('modal.innerText')
    p.clock.fast_forward(4*3600*1000)
    assert p.locator('[data-story=bus]').count()==1
    tap('[data-news=back]')
    second=front()
    assert set(first).isdisjoint(second)
    for _ in range(5):
        p.clock.fast_forward(4*3600*1000)
        current=front()
        assert set(second).isdisjoint(current)
        second=current
    assert not errors,errors
    ev('handleBack()')
    assert ev("modal.dataset.kind==='life-phone' && document.activeElement.dataset.app==='news'")
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS offline Satire, article art, navigation and timed editions')
