"""The little gold frame and the paintings inside it work offline."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = day['household'](browser, 15, 20, vacation=True)
    p.context.set_offline(True)
    p.evaluate("FarmGame.visitPlace('neighbor-jarrod-up')")
    day['walk'](p, 'look', 'jarrod-paris', 'modal', limit=22000)
    def load():
        p.evaluate('Promise.all([...modal.querySelectorAll("img")].map(im=>im.decode()))')
        assert not errors, errors
        return p.evaluate('Array.from(modal.querySelectorAll("img"),im=>im.getAttribute("src"))')

    def click(key):
        day['click'](p, '[data-choice="'+key+'"]')

    for width,height in [(390,844),(320,568),(568,320)]:
        p.set_viewport_size(dict(width=width,height=height))
        assert load()==['art/eric-blue.png']
        day['click'](p,'.eric-lens')
        assert load()==['art/eric-blue.png']
        assert p.evaluate("""()=>{
          const v=modal.querySelector('.eric-study'),im=v.querySelector('img');
          return im.naturalWidth>=800 && v.scrollWidth>v.clientWidth && v.scrollHeight>v.clientHeight &&
            v.scrollLeft>0 && v.scrollTop>0 && v.getBoundingClientRect().right<=innerWidth;
        }"""),(width,height)
        zoomed=p.locator('.eric-study img').bounding_box()['width']
        p.locator('[aria-label="Fit painting"]').tap()
        fitted=p.locator('.eric-study img').bounding_box()['width']
        assert 100<fitted<zoomed
        p.locator('[aria-label="Zoom in"]').tap()
        assert p.locator('.eric-study img').bounding_box()['width']>fitted
        p.locator('[aria-label="Zoom out"]').tap()
        assert p.locator('.eric-study img').bounding_box()['width']==fitted
        if width==390:
            p.evaluate('handleBack()')
        else:
            click('frame')
        assert p.locator('.eric-frame').is_visible()
        click('next')
        assert load()==['art/eric-trip-%d.png'%i for i in range(4)]
        assert p.evaluate('''()=>{
          const panels=[...modal.querySelectorAll('[data-panel]')].map(b=>b.getBoundingClientRect());
          const [a,b,c,d]=panels;
          return a.width>74 && a.right<b.left && a.bottom<c.top && d.right<innerWidth && d.bottom<innerHeight;
        }'''),(width,height)
        day['click'](p,'[data-panel="0"]')
        for i in range(4):
            assert load()==['art/eric-trip-%d.png'%i]
            click('next')
        click('all')
        click('next')
        assert load()==['art/eric-paris.png']
        assert 'Paris postmark' in p.locator('#modal').inner_text()
        click('next')
    # Back retraces the last painting and the gallery. Close exits the visit.
    p.evaluate('handleBack()')
    assert load()==['art/eric-paris.png']
    day['click'](p,'.game-return')
    assert load()==['art/eric-trip-%d.png'%i for i in range(4)]
    day['click'](p,'#modal .close')
    assert p.evaluate('!modal.open && FarmGame.isOpen()')
    p.evaluate("FarmLife.set('sixMusic','silent');FarmSixQuest.open('opening')")
    line=p.locator('.six-controls').inner_text()
    assert 'COVID' in line
    cdp=p.context.new_cdp_session(p)
    def touch(phase,*xs):
        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+phase,
            touchPoints=[dict(x=x,y=cy,id=i+1) for i,x in enumerate(xs)]))
        p.clock.run_for(40)

    for width,height in [(390,844),(568,320),(320,568)]:
        p.set_viewport_size(dict(width=width,height=height))
        p.clock.run_for(180)
        p.locator('.eric-target').tap()
        assert p.locator('.eric-inspect').is_visible()
        image=p.locator('.eric-study img')
        assert image.get_attribute('src')=='art/eric-blue.png'
        box=image.bounding_box()
        cx,cy=box['x']+box['width']/2,box['y']+box['height']/2
        touch('Start',cx-25,cx+25)
        touch('Move',cx-60,cx+60)
        touch('End')
        assert image.bounding_box()['width']>box['width']*2
        before=image.bounding_box()['x']
        touch('Start',cx)
        touch('Move',cx-36)
        touch('End')
        assert image.bounding_box()['x']<before-20
        if width==390:
            p.evaluate('handleBack()')
        elif width==568:
            p.keyboard.press('Escape')
        else:
            p.locator('.eric-bar button').tap()
        p.clock.run_for(120)
        assert not p.locator('.eric-inspect').count()
        assert p.locator('.six-controls').inner_text()==line
    p.locator('.six-next').tap()
    assert p.locator('.six-controls').inner_text()!=line
    p.evaluate('handleBack()')
    p.locator('.six-confirm [data-accept]').tap()
    p.clock.run_for(120)
    assert p.evaluate("!modal.open && !document.querySelector('#farm-game.cartridge')")
    assert not errors, errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
