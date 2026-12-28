"""A little film at floor level. Check the actual controls and all the leaps."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

family = runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))
Howse, day = family["Howse"], family["day"]


def physics(h):
    # Every possible starting ledge to every destination. No walk route
    # requires a deadline, a prior power-up or a second manual jump.
    n, bad = h.page.evaluate("""() => {
      const M=FarmPawsMotion,W=FarmPawsWorld,bad=[];
      let count=0;
      for(const key in W.rooms){
        const r=W.build(key);
        const targets=[...r.things,...r.platforms.map(p=>({ledge:p.id,x:p.x+p.w/2,id:'p'+p.id,y:p.y}))];
        for(const p of r.platforms)for(const end of targets){
          const s=M.make(r,{x:p.x+p.w/2,ledge:p.id});
          if(!M.aim(s,r,end)){bad.push([key,p.id,end.id,'no route']);continue;}
          let arrived;
          for(let i=0;i<260&&!arrived;i++)arrived=M.advance(s,r,{},.05);
          if(!arrived||s.feet!==end.ledge||Math.abs(s.x-end.x)>8||Math.abs(s.y-end.y)>1)
            bad.push([key,p.id,end.id,'landing']);
          count++;
        }
      }
      return [count,bad];
    }""")
    assert n >= 1300 and not bad, (n, bad[:5])
    test = h.page.evaluate("""() => {
      const M=FarmPawsMotion,r=FarmPawsWorld.build('den');
      const s=M.make(r,{x:112,ledge:1});
      for(let i=0;i<5;i++)M.advance(s,r,{dir:1},.04);
      const coyote=s.feet==null && s.coyote>0;
      M.jump(s);
      M.advance(s,r,{dir:1,high:true},.04);
      const tookOff=s.vy< -200;
      function height(high){
        const q=M.make(r,{x:24});M.jump(q);
        let top=q.y;
        for(let i=0;i<38;i++){
          M.advance(q,r,{high},.025);top=Math.min(q.y,top);
        }
        return 246-top;
      }
      const z=M.make(r,{x:20});M.jump(z);
      for(let i=0;i<18;i++)M.advance(z,r,{high:true},.05);
      M.jump(z);
      for(let i=0;i<3;i++)M.advance(z,r,{high:true},.05);
      return [coyote,tookOff,height(true)>height(false)+20,z.takeoffs===2];
    }""")
    assert all(test), test


def trail(h,*cmds):
    h.click('[data-act-paw="guide"]')
    h.pick(*cmds)


def arrive(h, key, seconds=42):
    p = h.page
    for _ in range(seconds*2):
        p.clock.run_for(500)
        if p.locator(f'.paw-sheet [data-choice="{key}"]').count():
            assert not h.errors, h.errors
            return
    raise AssertionError((key, h.value("paws"), p.locator("#modal").inner_text(), h.errors))


def jump_as_solomon(browser):
    h = Howse(browser, 16)
    p = h.page
    physics(h)
    h.click("#farm-telephone")
    h.click('button[data-app="family"]')
    h.pick("paws", "play")
    p.keyboard.down("ArrowRight")
    p.keyboard.down("Space")
    p.clock.run_for(500)
    p.keyboard.up("ArrowRight")
    p.keyboard.up("Space")
    p.clock.run_for(850)
    assert h.value("paws")["spot"]["ledge"] == 2
    p.keyboard.press("e")
    p.clock.run_for(200)
    h.pick("choice0", "walk")
    assert h.value("paws")["marks"] == {"ramya": 0}
    # Dropping through a surface is reversible by tapping its contents.
    drop = p.locator('[data-paw="down"]').bounding_box()
    p.touchscreen.tap(drop["x"]+20, drop["y"]+18)
    p.clock.run_for(1100)
    assert h.value("paws")["spot"]["ledge"] == 0
    box = p.locator(".paw-screen canvas").bounding_box()
    p.touchscreen.tap(box["x"]+.5*box["width"],box["y"]+.68*box["height"])
    p.clock.run_for(1800)
    assert h.value("paws")["spot"]["ledge"] == 2
    if p.locator(".paw-sheet").is_visible():
        h.pick("walk")
    trail(h,"find-mei")
    arrive(h, "choice1")
    h.pick("choice1", "walk")
    p.set_viewport_size({"width": 740, "height": 360})
    p.clock.run_for(250)
    assert p.evaluate("modal.scrollHeight<=modal.clientHeight+2")
    trail(h,"find-jason")
    arrive(h, "choice0")
    h.pick("choice1", "walk")
    p.set_viewport_size({"width": 340, "height": 690})
    p.clock.run_for(250)
    trail(h,"find-luna")
    arrive(h,"choice0")
    h.pick("choice0","go-rest")
    arrive(h,"middle")
    h.pick("below","present")
    assert h.value("paws")["ending"] == 1
    assert day.data(p)["area"] == "rabbit"
    h.click("#farm-telephone")
    h.click('button[data-app="family"]')
    assert "fourth corner" in p.locator(".life-chat").inner_text()
    h.pick("paws")
    assert "strip of afternoon" in p.locator(".paw-name").inner_text()
    h.click('[data-act-paw="present"]')
    assert not h.errors, h.errors
    p.close()


def lost_and_found(browser):
    h = Howse(browser, 20)
    p = h.page
    p.emulate_media(reduced_motion="reduce")
    p.evaluate("""() => {
      FarmLife.set('objects',{...FarmLife.get('objects'),remote:'behind Mei’s pillow',sock:'your pocket'});
      FarmHearth.remote();
    }""")
    h.pick("paws","find-remote")
    arrive(h,"put")
    h.pick("put","walk")
    assert h.value("objects")["remote"] == "the nightstand"
    assert h.value("movedBy")["remote"] == "solomon"
    assert h.value("objects")["sock"] == "your pocket"
    assert "nightstand" in p.evaluate("FarmHearth.where('Where is the remote?')")
    trail(h,"nearby","near-cold")
    arrive(h,"go-secret")
    h.pick("go-secret")
    arrive(h,"walk")
    assert h.value("paws")["click"]
    h.pick("walk")
    trail(h,"nearby","near-moth")
    arrive(h,"go-print")
    h.pick("walk")
    h.click('[data-act-paw="present"]')
    assert h.value("paws")["flutter"] == 1
    # The future film is a different path and cannot move household objects.
    p.evaluate("FarmLife.open('era',28)")
    h.close()
    p.evaluate("FarmLife.open('paws')")
    h.pick("play")
    trail(h,"rooms","room-under")
    for _ in range(18):
        p.clock.run_for(500)
        if h.value("paws-film")["spot"]["room"] == "under":
            break
    trail(h,"nearby","near-to-eaves")
    for _ in range(18):
        p.clock.run_for(500)
        if h.value("paws-film")["spot"]["room"] == "eaves":
            break
    trail(h,"nearby","near-rest")
    arrive(h,"middle")
    h.pick("middle","present")
    assert h.value("paws-film")["ending"] == 0
    assert day.data(p)["yearAge"] == 3 and h.value("paws")["flutter"] == 1
    p.evaluate("FarmDay.visit()")
    p.clock.run_for(300)
    p.evaluate("FarmLife.open('paws')")
    assert p.evaluate("!modal.open && !FarmLife.household && !FarmPaws.entry()")
    assert not h.value("paws")
    assert not h.errors, h.errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
        jump_as_solomon(browser)
        lost_and_found(browser)
        browser.close()
    print("The long way round passed.")
