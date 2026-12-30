"""The rehearsal deck's mute, solo, touch and keyboard paths share one mix."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def start(page):
    page.context.set_offline(True)
    page.evaluate("""() => {
      if(modal.open)closeModal();
      showModal('Spring rehearsal','six','<div class="six-game" data-six="mixer"><header class="six-head">Sound booth</header><div class="six-display"><canvas width="352" height="216"></canvas></div><div class="six-controls"></div></div>',()=>{});
      const controls=modal.querySelector('.six-controls'),d=modal.querySelector('canvas').getContext('2d');
      const button=(host,label,action,cls='')=>{
        const b=document.createElement('button');
        b.textContent=label;b.onclick=action;b.className=cls;host.append(b);return b;
      };
      let t=0;
      window.frame=(p=true)=>deck.draw(d,t+=.05,p);
      window.listen=()=>{
        sounds.length=0;
        for(let i=0;i<90;i++)frame();
        return [...new Set(sounds)].sort();
      };
      window.launch=()=>{
        window.deck?.stop();controls.replaceChildren();window.events=[];window.sounds=[];
        window.deck=FarmSixMixer.start({d,controls,button,fx:k=>sounds.push(k),done:()=>events.push('done'),leave:()=>events.push('exit')});
        frame();
      };
      launch();
    }""")


def run(browser):
    page, errors = day['household'](browser, vacation=True)
    start(page)
    guitar, drums, chair = ['jam-guitar'], ['jam-kit','jam-tom'], ['jam-chair']
    end = page.locator('[data-mix-done]')
    assert end.is_disabled()
    assert page.evaluate('listen()') == chair + guitar + drums
    for i, track in enumerate([guitar, drums, chair], 1):
        solo = page.locator(f'[data-solo="{i}"]')
        solo.tap()
        assert page.evaluate('listen()') == track
        assert end.is_disabled()
    page.locator('[data-solo="3"]').tap()
    for width, height in [(280, 568), (320, 568), (390, 844), (844, 390)]:
        page.set_viewport_size({'width': width, 'height': height})
        page.evaluate("()=>modal.querySelectorAll('[data-mute]').forEach(b=>b.click())")
        assert page.evaluate('listen()') == []
        assert page.evaluate("""()=>[...modal.querySelectorAll('.six-controls button')].every(b=>
          b.clientWidth>=44 && b.clientHeight>=42 && b.scrollWidth<=b.clientWidth && b.clientHeight<=44 &&
          b.getBoundingClientRect().bottom<=innerHeight)"""), width
        page.evaluate('launch()')
    page.set_viewport_size({'width': 390, 'height': 844})
    page.evaluate("deck.input('right');deck.input('right');deck.input('ok')")
    assert page.evaluate('listen()') == guitar + drums
    assert end.is_enabled()
    page.evaluate("sounds.length=0;for(let i=0;i<10;i++)frame(false)")
    assert page.evaluate('sounds') == []
    end.tap()
    assert page.evaluate('events') == ['done']
    page.evaluate("launch()")
    canvas = page.locator('.six-display canvas').bounding_box()
    x = canvas['x'] + canvas['width'] * 296 / 352
    y = canvas['y']
    page.mouse.move(x, y + canvas['height'] * 73 / 216)
    page.mouse.down()
    page.mouse.move(x, y + canvas['height'] * 151 / 216, steps=6)
    page.mouse.up()
    assert end.is_enabled()
    page.evaluate("deck.input('back');deck.input('ok');frame()")
    assert page.evaluate('events') == ['exit']
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS rehearsal deck, three isolated tracks, touchscreen mix, keyboard and pause')
