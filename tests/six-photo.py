"""A timed photo, a photobomb and a second chance with Bryan's help."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, vacation=True)
    page.context.set_offline(True)
    page.evaluate("""() => {
      if(modal.open)closeModal();
      showModal('Hoggard','six','<div class="six-game" data-six="photo"><div class="six-head"></div><div class="six-display"><canvas width="352" height="216"></canvas></div><div class="six-controls"></div></div>',()=>{});
      const controls=modal.querySelector('.six-controls'),d=modal.querySelector('canvas').getContext('2d');
      const button=(parent,label,action,cls='')=>{
        const b=document.createElement('button');
        b.textContent=label;b.onclick=action;b.className=cls;parent.append(b);return b;
      };
      let t;
      window.frame=(dt=0,play=true)=>photo.draw(d,t+=dt,play);
      window.expose=()=>d.canvas.toDataURL();
      window.launchPhoto=()=>{
        window.photo?.stop();t=10;window.events=[];
        window.photo=FarmSixPhoto.start({d,controls,button,fx:()=>{},
          leave:()=>events.push('leave'),done:()=>events.push('done')});
        frame();
      };
      launchPhoto();
    }""")

    def tap(action):
        page.locator(f'[data-photo-{action}]').tap(timeout=3000)

    def buttons_fit():
        assert page.evaluate("""()=>[...modal.querySelectorAll('.six-controls button')].every(b=>
            b.clientWidth>=44 && b.clientHeight>=42 && b.scrollWidth<=b.clientWidth &&
            b.getBoundingClientRect().bottom<=innerHeight)""")

    # The timer starts in the middle of the first crowd, so the first
    # possible photo is a photobomb. A held timer must survive a music pause.
    assert page.locator('[data-photo-snap]').get_attribute('data-clear') == 'no'
    tap('snap')
    page.evaluate("frame(.5);frame(10,false);frame(3);frame(.45)")
    assert not page.locator('[data-photo-keep],[data-photo-retry]').count()
    page.evaluate('frame(.1)')
    assert 'Stokes' in page.locator('.six-controls').inner_text()
    for width, height in [(320, 568), (390, 844), (844, 390)]:
        page.set_viewport_size({'width': width, 'height': height})
        buttons_fit()
    tap('help')
    page.evaluate('frame(1.2)')
    tap('keep')
    page.evaluate("photo.input('ok');photo.input('back')")
    assert page.evaluate('events') == ['done']

    # Retry manually, using the one-second forecast. The final picture
    # holds the moment of exposure, even if the next frame is late.
    page.evaluate("launchPhoto();photo.input('ok');frame(1);photo.input('ok');frame()")
    assert page.locator('[data-photo-snap]').get_attribute('data-clear') == 'yes'
    tap('snap')
    page.evaluate('frame(2.9)')
    image = page.evaluate('expose()')
    assert image == page.evaluate('frame(10);expose()')
    page.evaluate("photo.input('ok')")
    assert page.evaluate('events') == ['done']

    # A late render cannot submit a shot after leaving the scene.
    page.evaluate("launchPhoto();photo.input('ok');photo.input('back');frame(5)")
    assert page.evaluate('events') == ['leave']
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Hoggard timer, pause, photo, retry, assist and exit')
