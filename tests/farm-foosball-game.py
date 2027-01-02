"""Offline match, touch/keyboard input and the same engine on each end of a link."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 11, 0)
    p.context.set_offline(True)
    ev = p.evaluate
    # Enter through the front door and tap the painted playing field.
    farm['walk'](p, 'door', 'home', 'rabbit')
    state = farm['data'](p)
    table, = (t for t in state['targets'] if t['id']=='foosball')
    assert ev("FarmGame.roomAt(227,288)==='Library'")
    cam, box = state['camera'], p.locator('#farm-canvas').bounding_box()
    p.touchscreen.tap(box['x'] + (table['x'] - cam['x']) * box['width'] / cam['w'],
                      box['y'] + (table['y'] - 35 - cam['y']) * box['height'] / cam['h'])
    p.clock.run_for(1600)
    assert p.locator('[data-choice=foos-invite]').is_visible()
    farm['click'](p, '[data-choice=foos-npc]')
    assert ev("FarmFoosballGame.active() && FarmGame.presence().place==='rabbit'")
    ev('FarmFoosballGame.close()')
    for key in ('library', 'history-dog', 'couch'):
        farm['walk'](p, 'look', key, 'modal')
        ev('closeModal()')
    farm['walk'](p, 'portal', 'stairs', 'upstairs')
    assert ev("FarmSpaceTime.open()")
    p.locator('#st [type=search]').fill('foosball')
    p.locator('[data-destination=home-foosball]').tap()
    p.clock.run_for(200)
    assert ev("FarmGame.presence().place==='rabbit' && FarmGame.presence().x===227")
    ev("closeModal()")
    assert not errors, errors

    # Drive only match frames at known intervals. Keep the library clock paused
    # so a whole first-to-five match needs no real time or live connection.
    ev("""()=>{
      let seed=303;
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      let frame=0,now=performance.now();
      const pending=new Map();
      window.requestAnimationFrame=fn=>{pending.set(++frame,fn);return frame;};
      window.cancelAnimationFrame=id=>pending.delete(id);
      window.advance=milliseconds=>{
        while(milliseconds>0){
          const dt=Math.min(50,milliseconds);now+=dt;milliseconds-=dt;
          const todo=[...pending.values()];pending.clear();
          for(const fn of todo)fn(now);
        }
      };
      window.exits=0;
      window.begin=mode=>{
        now=performance.now();
        window.framesSent=[];
        FarmFoosballGame.open({mode,opponent:'Luna',send:f=>framesSent.push(f),onExit:()=>exits++});
      };
      window.last=()=>framesSent.at(-1);
      window.fire=choice=>document.querySelector('[data-foos="'+choice+'"]').click();
      window.tapKey=key=>{
        for(const type of ['keydown','keyup'])
          document.activeElement.dispatchEvent(new KeyboardEvent(type,{key,bubbles:true,cancelable:true}));
      };
    }""")

    def snap(name):
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS']) / ('foosball-' + name + '.png'))

    ev("begin('host');advance(200)")
    assert p.locator('.foos canvas').is_visible()
    rail = p.locator('.foos .foosball-rail')
    assert 'Joey' not in p.locator('.foos').inner_html()
    rail.click()
    assert 'Joey and Chandler were here' in rail.get_attribute('aria-label')
    assert 'Oct 23 2003' in rail.get_attribute('aria-label')
    snap('pencil')
    rail.click()
    assert rail.get_attribute('aria-expanded') == 'false'
    for width, height in [(320, 568), (568, 320), (844, 390), (390, 844)]:
        p.set_viewport_size({'width': width, 'height': height})
        assert ev("modal.scrollWidth<=modal.clientWidth+1&&modal.scrollHeight<=modal.clientHeight+1"), (width, height)
        assert p.locator('.foos-touch').is_visible() and p.locator('.foos-keys').is_hidden()
        assert 'Swipe a red rod' in p.locator('.foos-touch').inner_text()
        assert not p.locator('.foos-play button').count()
        snap(str(width))

    # Drag two rods simultaneously, starting away from the players. No
    # jumping on grab, sticking at a travel limit, or kicking before lift.
    cdp = p.context.new_cdp_session(p)
    rect = p.locator('.foos canvas').bounding_box()

    def touch(event, *points):
        cdp.send('Input.dispatchTouchEvent', {'type': 'touch' + event, 'touchPoints': [
            dict(id=i, x=rect['x'] + x * rect['width'] / 324, y=rect['y'] + y * rect['height'] / 228)
            for i, (x, y) in enumerate(points)]})
        ev("advance(200)")

    touch('Start', (43, 90), (213, 130))
    assert ev("last().r.every(v=>v===0)")
    touch('Move', (43, 170), (213, 115))
    assert ev("last().r[0]===100 && last().r[5]<-70 && last().k.every(v=>v===0)")
    touch('Move', (43, 154), (213, 115))
    touch('End')
    assert ev("last().r[0]>60 && last().r[0]<75 && last().k[0]>0 && last().k[5]>0")
    assert ev("last().t==='s' && last().d>0 && last().p[2]===0")
    touch('Start', (43, 100))
    touch('Cancel')
    assert ev("last().k.every(v=>v===0)")

    # Open directly with a laptop's primary pointer and test both key sets.
    cdp.send('Emulation.setTouchEmulationEnabled', {'enabled': False})
    p.set_viewport_size({'width': 1280, 'height': 800})
    ev("begin('host');advance(200)")
    assert p.locator('.foos-touch').is_hidden()
    hint = p.locator('.foos-keys').inner_text()
    assert all(word in hint for word in ('A/D', 'W/S', 'Left/Right', 'Up/Down', 'Space'))
    assert ev("modal.scrollWidth<=modal.clientWidth+1&&modal.scrollHeight<=modal.clientHeight+1")
    snap('laptop')
    p.keyboard.press('a')
    p.keyboard.down('s')
    ev("advance(150)")
    p.keyboard.up('s')
    ev("advance(50)")
    assert ev("last().r[1]>60 && last().r[1]<90")
    p.keyboard.press('d')
    p.keyboard.press('w')
    p.keyboard.press('Space')
    ev("advance(100)")
    assert ev("last().r[3]<0 && last().k[3]>0")
    p.keyboard.press('ArrowRight')
    p.keyboard.press('ArrowUp')
    p.keyboard.press('Space')
    ev("advance(100)")
    assert ev("last().r[5]<0 && last().k[5]>0")
    p.keyboard.press('ArrowLeft')
    p.keyboard.press('ArrowDown')
    ev("advance(100)")
    assert ev("last().r[3]===0")
    # The peer can move its own rows and cannot overwrite the score. A
    # duplicate, stale or malformed packet must not replay the last kick.
    ev("""FarmFoosballGame.receive({t:'i',n:2,r:[100,0,0,0],k:[1,0,0,0]});
          advance(200)""")
    assert ev("last().r[7]>90 && last().k[7]>0")
    ev("""FarmFoosballGame.receive({t:'i',n:1,r:[-100,0,0,0],k:[5,0,0,0]});
          FarmFoosballGame.receive({t:'i',n:3,r:[-500,0,0,0],k:[5,0,0,0]});
          FarmFoosballGame.receive({t:'s',n:4,a:[5,0],w:1});
          advance(500)""")
    assert ev("last().r[7]===100 && last().k[7]===0 && last().w===0")
    ev("advance(2500)")
    assert ev("framesSent.some(f=>f.p[2]!==0) && framesSent.some(f=>f.p[3]!==0)")
    assert ev("framesSent.length<=45 && framesSent.every(f=>JSON.stringify(f).length<1500)")
    # Feed the host deterministic directional moves and let the actual
    # collision/goal engine decide the score. No test score injection.
    ev("""()=>{
      const team=[0,1,3,5];
      for(let i=0;i<2400&&!last().w;i++){
        const x=last().p[0]/10,y=last().p[1]/10;
        const rod=team.reduce((a,b)=>Math.abs(x-17-a*34)<Math.abs(x-17-b*34)?a:b);
        if(!last().d&&Math.abs(17+rod*34-x)<28){
          tapKey(String(team.indexOf(rod)+1));
          tapKey(y>72?'s':'w');
          tapKey(' ');
        }
        advance(200);
      }
    }""")
    result = ev("last()")
    assert max(result['a']) == 5 and result['a'][result['w']-1] == 5, result
    assert ev("framesSent.some(f=>Math.abs(f.p[2])>120)")  # kick, faster than serve
    assert not p.locator('[data-foos=again]').is_visible()
    snap('host-result')
    ev("FarmFoosballGame.close()")
    assert not ev("exits || FarmFoosballGame.active() || modal.open")

    ev("begin('guest');advance(200)")
    assert 'Waiting' in p.locator('.foos [role=status]').inner_text()
    p.keyboard.press('4')
    p.keyboard.press('Space')
    ev("advance(200)")
    assert ev("last().t==='i' && last().k[0]===1 && last().r.length===4")
    ev("f=>{FarmFoosballGame.receive(f);advance(200)}", result)
    assert p.locator('.foos [data-goals]').all_inner_texts() == list(map(str, result['a']))
    assert p.locator('[data-foos=exit]').is_visible()
    ev("fire('exit')")
    assert ev("exits===1 && !FarmFoosballGame.active()")

    ev("begin('npc');advance(180000)")
    assert not ev("framesSent.length")
    assert p.locator('[data-foos=again]').is_visible()
    ev("fire('again')")
    assert p.locator('.foos [data-goals]').all_inner_texts() == ['0', '0']
    ev("closeModal();advance(150)")
    assert ev("exits===2 && !FarmFoosballGame.active()")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS foosball layouts, rods, kicks, physics, NPC match, guest frames, scoring, replay and exit')
