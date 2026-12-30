"""Play the Roland Grise possession, including a block and an untimed assist."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def start(page):
    page.context.set_offline(True)
    page.evaluate("""() => {
      if(modal.open)closeModal();
      showModal('Half court','six','<div class="six-game" data-six="hoops"><header class="six-head">Roland Grise</header><div class="six-display"><canvas width="352" height="216"></canvas></div><div class="six-controls"></div></div>',()=>{});
      const controls=modal.querySelector('.six-controls'),d=modal.querySelector('canvas').getContext('2d');
      const button=(host,label,action,cls='')=>{
        const b=document.createElement('button');
        b.textContent=label;b.onclick=action;b.className=cls;host.append(b);return b;
      };
      let t=0;
      window.take=(s=.05,play=true)=>hoops.draw(d,t+=s,play);
      window.tapHoop=id=>modal.querySelector('[data-hoop="'+id+'"]').click();
      window.launch=()=>{
        window.hoops?.stop();controls.replaceChildren();window.events=[];
        window.hoops=FarmSixHoops.start({d,controls,button,fx:()=>{},done:()=>events.push('score'),leave:()=>events.push('exit')});
        take();
      };
      launch();
    }""")


def run(browser):
    page, errors = day['household'](browser, vacation=True)
    start(page)
    for width, height in [(280, 568), (320, 568), (390, 844), (844, 390)]:
        page.set_viewport_size({'width': width, 'height': height})
        assert page.evaluate("""()=>[...modal.querySelectorAll('[data-hoop]')].every(b=>
          b.clientWidth>=44 && b.clientHeight>=42 && b.scrollWidth<=b.clientWidth &&
          b.getBoundingClientRect().bottom<=innerHeight)"""), width
    page.evaluate("""()=>{
      tapHoop('shoot');
      for(let i=0;i<25;i++)take();
      tapHoop('brian');take(.5);take(2);
    }""")
    assert 'covered' in page.locator('.six-controls p').inner_text()
    assert page.evaluate('events') == []
    page.evaluate("""()=>{
      hoops.input('right');take(.48);take(10,false);
      hoops.input('ok');
      for(let i=0;i<60;i++)take();
      hoops.input('back');
    }""")
    assert page.evaluate('events') == ['score']
    page.evaluate("""()=>{
      launch();tapHoop('assist');tapHoop('brian');take(.5);take(60);
      tapHoop('shoot');take(2.1);
    }""")
    assert page.evaluate('events') == ['score']
    page.evaluate("""()=>{launch();tapHoop('back');take();hoops.input('ok');}""")
    assert page.evaluate('events') == ['exit']
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS half court block, pass, keyboard shot, pause, assist and exit')
