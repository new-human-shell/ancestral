"""The six printed copies and all published interior pages work offline."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 14, 0, vacation=True)
    ev = p.evaluate
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev("()=>{window.dogLinks=[]; AncestralNative.openBook=u=>dogLinks.push(u)}")

    def tap(selector):
        p.locator(selector).first.tap()
        p.clock.run_for(80)
        assert not errors, errors
        assert ev('modal.scrollWidth<=modal.clientWidth+1')

    def choose(name):
        tap('[data-hd="'+name+'"]')

    def back():
        tap('.game-return')

    tap('#farm-telephone')
    tap('[data-app=historyDog]')
    choose('index/search')
    p.fill('.hd-index input', 'biscotti')
    choose('profile/11')
    assert 'Simba' in p.inner_text('#modal')
    back()
    assert p.input_value('.hd-index input') == 'biscotti'
    back()
    choose('era/1')
    choose('paper/3')
    choose('read/10')
    assert p.locator('.hd-reader[data-page="10"]').count() == 1
    back()
    back()
    back()
    choose('shelf')
    ids = ['original','charles','mickey','garden','jack','archie']
    assert p.locator('.hd-volume').count() == 6
    for i, cover in enumerate(ids):
        choose('jacket/'+str(i))
        assert p.locator('.hd-book').get_attribute('data-cover') == cover
        choose('wrap')
        assert p.locator('.hd-wrap .hd-cloth').count() == 2
        choose('back')
        assert 'Yogi' in p.inner_text('.hd-back')
        choose('front')
        choose('customize')
        back()
    assert ev('dogLinks') == ['https://history.dog/order?cover='+s for s in ids], ev('dogLinks')
    choose('jacket/5')
    choose('read/2')
    assert p.locator('[data-hd=prev]').is_disabled()
    for page in range(2,83):
        assert int(p.locator('.hd-reader').get_attribute('data-page')) == page
        ev("document.querySelector('.hd-print img').decode()")
        assert ev("document.querySelector('.hd-print img').naturalWidth") == 1728
        if page < 82:
            ev("modal.querySelector('[data-hd=next]').click()")
    assert p.locator('[data-hd=next]').is_disabled()
    choose('contents')
    choose('jump/6')
    choose('zoom')
    assert ev("document.querySelector('.hd-pan').scrollWidth > 500")
    choose('fit')
    p.set_viewport_size({'width':1000,'height':720})
    p.clock.run_for(160)
    p.wait_for_selector('.hd-open .hd-sheet:nth-child(2)')
    choose('next')
    assert p.locator('.hd-reader').get_attribute('data-page') == '8'
    back()
    choose('read/8')
    assert p.locator('.hd-reader').get_attribute('data-page') == '8'
    for _ in range(4):
        back()
    assert ev("document.activeElement.dataset.app==='historyDog'")
    tap('#modal .close')
    p.set_viewport_size({'width':320,'height':568})
    for home,visit,other,first in [('wilmington','visitParents','scar-coffee',0),
                                    ('pflugerville','goHome','library',3)]:
        ev('FarmGame.'+visit+'()')
        p.clock.run_for(180)
        farm['walk'](p,'look','history-dog','modal',20000)
        assert p.locator('.hd-shelf').get_attribute('data-home') == home
        assert p.locator('.hd-volume').count() == 3
        choose('jacket/'+str(first))
        back()
        choose('shelf')
        assert p.locator('.hd-volume').count() == 6
        back()
        assert p.locator('.hd-volume').count() == 3
        tap('#modal .close')
        farm['walk'](p,'look',other,'modal',20000)
        assert p.locator('.hd').count() == 0
        tap('#modal .close')
    assert not errors, errors
    print('PASS offline phone archive, both homes, 6 hardcovers, print links, 81 pages, zoom, spreads and Back')
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
