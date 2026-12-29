"""Wear the glasses while walking. Check actual field sprites, not just the menu."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=farm['household'](browser,10,20)
    p.context.set_offline(True)
    p.set_default_timeout(3500)
    ev=p.evaluate
    glasses='button[data-tool=glasses]'
    def tick(ms=180):
        p.clock.run_for(ms)
        assert not errors,errors[:3]
    def tap(selector):
        b=p.locator(selector)
        assert b.count()==1,selector
        b.tap()
        tick()
    def shot(title):
        if os.getenv('GLASSES_SHOTS'):
            p.screenshot(path='/tmp/ancestral-glasses-'+title+'.png')
    def rendered(x,y):
        return ev("([x,y])=>drawn.get(x+','+y)?.toDataURL()",[x,y])
    def option(mode):
        tap('#farm-settings')
        tap('[data-option=glasses][data-value="'+mode+'"]')
        assert ev("FarmKit.option('glasses')")==mode
        tap('#modal .close')

    # The real character renderer must receive the new pixels. Keep references
    # to canvases, never read character details from a profile or from chat.
    ev("""()=>{
      const ctx=document.getElementById('farm-canvas').getContext('2d'),draw=ctx.drawImage;
      window.drawn=new Map();
      ctx.drawImage=function(src,...args){
        if(args.length===4&&args[2]===24&&args[3]===32)
          drawn.set((args[0]+12)+','+(args[1]+31),src);
        return draw.call(this,src,...args);
      };
      window.names=new Set();
      const frame=FarmGlasses.frame;
      FarmGlasses.frame=(src,actor,...rest)=>{names.add(actor.id);return frame(src,actor,...rest)};
      FarmGame.visitPlace('panera');
    }""")
    tick()
    assert not ev('FarmYard.glasses') and ev("FarmKit.option('glasses')")=='skeletons'
    original=rendered(97,81)
    player=rendered(109,172)
    assert original and player and not ev('names.size')
    shot('before')
    tap(glasses)
    assert ev("FarmYard.glasses && FarmYard.selected==='phone' && !modal.open")
    assert p.get_by_role('button',name='They Live glasses').get_attribute('aria-pressed')=='true'
    assert ev("names.has('walk:Jo') && !names.has('jason')")
    tap('button[data-tool=card]')
    assert ev("FarmYard.glasses && FarmYard.selected==='card'")
    tap('button[data-tool=phone]')
    assert ev("modal.open && FarmYard.glasses && FarmYard.selected==='card'")
    ev('closeModal()')
    p.keyboard.press('9')
    assert ev("FarmYard.selected==='phone' && !modal.open")
    tick(3600)
    frames=[]
    for mode in ['skeletons','robots','zombies','binary']:
        option(mode)
        image=rendered(97,81)
        assert image and image!=original and image not in frames,mode
        assert player==rendered(109,172)
        frames.append(image)
        shot(mode)
        samples={image}
        for _ in range(4):
            tick(360)
            samples.add(rendered(97,81))
        assert len(samples)>1,(mode,len(samples))
    tap(glasses)
    assert not ev('FarmYard.glasses') and rendered(97,81)==original
    assert rendered(109,172)==player

    # 0 resets zoom independently of the glasses, worn or unworn.
    p.keyboard.press('-');tick()
    assert p.locator('.farm-stage.zoomed').count()==1
    p.keyboard.press('0');tick()
    assert not p.locator('.farm-stage.zoomed').count() and not ev('FarmYard.glasses')
    assert p.locator(glasses).get_attribute('aria-keyshortcuts')=='G'
    p.keyboard.press('g');tick()
    assert ev('FarmYard.glasses')
    p.keyboard.press('-');tick()
    assert p.locator('.farm-stage.zoomed').count()==1
    p.keyboard.press('0');tick()
    assert not p.locator('.farm-stage.zoomed').count()
    assert ev("FarmYard.glasses && FarmYard.selected==='phone'")
    p.keyboard.press('2');tick()
    assert ev("FarmYard.glasses && FarmYard.selected==='pick'")
    p.keyboard.press('9');tick()
    assert ev("FarmYard.glasses && FarmYard.selected==='phone'")
    ev("names.clear();FarmGame.visitPlace('neighborhood')")
    tick()
    assert ev("names.has('past:neighbor') && !names.has('past:dipper')")
    assert any(a['species']=='dog' for a in farm['data'](p)['actors'])
    shot('pets')

    # Hold the exact same remote sprite on screen while switching the tool.
    # Returning to a local actor must apply the costume on the very next draw.
    ev("""()=>{
      window.live=true;
      FarmTogether.peerRole=()=>live?'mei':'';
      FarmTogether.companion=()=>live?{id:'porch:mei',kind:'person',person:Homestead.actor('mei'),
         online:true,role:'mei',face:'down',x:184,y:185,anchor:{fixed:true}}:null;
      names.clear();FarmGame.goHome();
    }""")
    tick()
    online=rendered(184,185)
    assert online and not ev("names.has('porch:mei') || names.has('mei')")
    shot('live')
    tap(glasses)
    assert online==rendered(184,185)
    tap(glasses)
    ev("names.clear();live=false")
    tick()
    assert ev("names.has('mei') && !names.has('porch:mei')")
    ev("names.clear();live=true")
    tick()
    assert online==rendered(184,185) and not ev("names.has('porch:mei') || names.has('mei')")
    tap('#farm-settings')
    for w,h in [(390,844),(320,620),(844,390)]:
        p.set_viewport_size({'width':w,'height':h})
        tick()
        ev("document.querySelector('.kit-glasses').scrollIntoView({block:'center'})")
        tick()
        assert ev("""Array.from(document.querySelectorAll('.kit-glasses button')).length===4&&
           [...document.querySelectorAll('#kit-panel,.kit-glasses button')].every(b=>b.scrollWidth<=b.clientWidth+2)"""),(w,h)
        shot('settings-'+str(w))
    p.reload()
    tick(300)
    assert not ev("FarmYard.glasses") and ev("FarmKit.option('glasses')")=='binary'
    p.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    run(browser)
    browser.close()
print('PASS glasses toggle, four animated costumes, actual field pixels, live transitions, player, pets, saved style and touch sizes')
