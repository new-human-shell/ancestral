"""A physically tappable exit on every phone app, even after scrolling."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

# A locator.tap() can scroll a hidden button into view. Test where a player
# would actually have to put a finger, including over a canvas or toolbar.
hit = """selector=>{
  const el=document.querySelector(selector);
  if(!el||el.disabled)return false;
  const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  if(r.width<28||r.height<28||r.top<0||r.left<0||r.right>innerWidth||r.bottom>innerHeight)return false;
  return el.contains(document.elementFromPoint(x,y))?[x,y]:false;
}"""


def run(browser):
    page, errors = farm['household'](browser, 10, 0)
    page.context.set_offline(True)
    ev = page.evaluate
    ev("""()=>{
      FarmLife.set('phoneRooted',true);
      AncestralNative.openCamera=()=>{};
      state.profile.birthday='1987-01-14';
      FarmLife.open('phone');
    }""")
    apps = ev("[...modal.querySelectorAll('[data-app]')].map(b=>b.dataset.app)")
    assert len(apps) >= 24
    missing = []
    for w, h in [(320, 568), (640, 320)]:
        page.set_viewport_size({'width': w, 'height': h})
        for app in apps:
            ev("name=>modal.querySelector('[data-app='+name+']').click()", app)
            page.clock.run_for(120)
            if app in ('familyBook','ideas','projects'):
                button = '#admin-back'
            elif app in ('abcHouse','btsHouse'):
                button = '#abc-exit'
            else:
                button = '#modal .game-return'
            if not ev(hit, button):
                missing.append((w,app,'open'))
            ev('if(modal.open)modal.scrollTop=modal.scrollHeight')
            page.clock.run_for(60)
            xy = ev(hit, button)
            if not xy:
                missing.append((w,app,'scrolled'))
                ev('handleBack()')
            else:
                page.touchscreen.tap(*xy)
            page.clock.run_for(130)
            assert ev("!!modal.querySelector('.pocket-main') && modal.open"), (app,w,ev('modal.innerText')[:130])
            assert not errors, (app, errors)
    assert not missing, missing
    print(f'PASS {len(apps)} app exits in portrait and landscape, before and after scrolling')
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
