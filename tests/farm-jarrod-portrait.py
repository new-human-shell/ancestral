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
        click('frame')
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
    assert not errors, errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
