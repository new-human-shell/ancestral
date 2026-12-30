"""Hoggard hall with alternating hands, one finger and assisted timing."""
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
      showModal('Last bell','six','<div class="six-game" data-six="distance"><div class="six-head"></div><div class="six-display"><canvas width="352" height="216"></canvas></div><div class="six-controls"></div></div>',()=>{});
      const controls=modal.querySelector('.six-controls'),d=modal.querySelector('canvas').getContext('2d');
      const button=(parent,label,action,cls='')=>{
        const b=document.createElement('button');
        b.textContent=label;b.onclick=action;b.className=cls;parent.append(b);return b;
      };
      const original=FarmSixArt.draw;
      let t,feet;
      FarmSixArt.draw=(d,id,x,y,...args)=>{
        feet[id]=[x,y,d.getTransform().a];
        original(d,id,x,y,...args);
      };
      window.frame=(dt=0,play=true)=>{
        feet={};walk.draw(d,t+=dt,play);
        if(feet.jason[2]!==2||feet.jarrod[2]!==2)throw Error('Unexpected camera scale');
        return feet.jarrod[0]-feet.jason[0];
      };
      window.launchHall=()=>{
        window.walk?.stop();t=60;window.events=[];
        window.walk=FarmSixDistance.start({d,controls,button,fx:()=>{},
          leave:()=>events.push('leave'),done:()=>events.push('done')});
        return frame();
      };
    }""")

    def tap(name):
        page.locator(f'[data-distance-{name}]').tap(timeout=3000)

    def buttons_fit():
        assert page.evaluate("""()=>[...modal.querySelectorAll('.six-controls button')].every(b=>
            b.clientWidth>=44 && b.clientHeight>=42 && b.scrollWidth<=b.clientWidth &&
            b.getBoundingClientRect().bottom<=innerHeight)""")

    before = page.evaluate('launchHall()')
    tap('step')
    step = page.evaluate('frame(.33)')
    after = page.evaluate('frame(1.5)')
    assert step < before < after
    tap('jason')
    page.evaluate('frame(.3);frame(10,false);frame(10);frame(.4)')
    tap('jarrod')
    gap = page.evaluate('frame(1.1)')
    assert before < gap < after
    page.evaluate("walk.input('right');frame(.5);walk.input('left')")
    assert page.evaluate('frame(1.1)') < before
    tap('jason')
    tap('jarrod')
    assert 14 <= page.evaluate('frame(1.1)') <= 20
    tap('finish')
    page.evaluate("walk.input('ok');walk.input('back')")
    assert page.evaluate('events') == ['done']

    # A missed stride keeps previous progress and offers a one-tap route.
    page.evaluate("launchHall();walk.input('ok');frame(1.8);walk.input('ok');walk.input('ok');frame(1.1)")
    assert gap == page.evaluate("walk.input('left');frame(1.95);frame(.9)")
    for width, height in [(320, 568), (390, 844), (844, 390)]:
        page.set_viewport_size({'width': width, 'height': height})
        buttons_fit()
    for _ in range(2):
        tap('together')
        page.evaluate('frame(1.1)')
    tap('finish')
    assert page.evaluate('events') == ['done']

    page.evaluate("launchHall();walk.input('ok');frame(.1);walk.input('back');walk.input('ok')")
    assert page.evaluate('events') == ['leave']
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS the Hoggard hall, coordinated steps, music pause and assisted timing')
