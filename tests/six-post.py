"""Walk both sides of Hoggard's mailbox, including the two-year shutters."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def setup(page):
    page.context.set_offline(True)
    page.evaluate("""() => {
      if(modal.open)closeModal();
      showModal('Mail room','six','<div class="six-game" data-screen data-six="post"><div class="six-head">Hoggard · Mail room</div><div class="six-display"><canvas width="352" height="216"></canvas></div><div class="six-controls"></div></div>',()=>{});
      const controls=modal.querySelector('.six-controls'),d=modal.querySelector('canvas').getContext('2d');
      const button=(host,label,fn,cls='')=>{
        const el=document.createElement('button');el.textContent=label;
        el.className=cls;el.onclick=fn;host.append(el);return el;
      };
      let now=0;
      window.frame=(dt=0,play=true)=>{
        d.save();d.translate(0,(d.canvas.height-216)/2);
        post.draw(d,now+=dt,play);d.restore();
      };
      window.resizePost=()=>{
        const canvas=d.canvas,r=canvas.getBoundingClientRect();
        canvas.height=Math.max(216,2*Math.round(176*r.height/r.width));
        frame();
      };
      window.getPost=id=>controls.querySelector('[data-post="'+id+'"]');
      window.movePost=(id,dt=1)=>{
        const el=getPost(id);if(!el||el.disabled)throw Error(id+' / '+modal.innerText);
        el.click();frame(dt);
      };
      window.events=[];window.fights=[];window.songs=[];
      window.beginPost=(blob={})=>{
        if(window.post)post.stop();
        window.postState=blob;
        window.post=FarmSixPost.start({d,button,controls,score:{cue:m=>songs.push(m)},fx:()=>{},
          state:blob,save:()=>window.saved=structuredClone(blob),
          fight:(n,won)=>{fights.push(n);window.winPost=won;},
          done:()=>events.push('done'),leave:()=>events.push('leave')});
        resizePost();
      };
      window.advancePost=()=>{
        if(postState.pending){winPost();frame();return;}
        const b=controls.querySelector('[data-post-next]')||getPost('hint');
        if(!b||b.disabled)throw Error(modal.innerText);
        b.click();frame(1);
      };
      window.buttonsFit=()=>{
        const r=controls.getBoundingClientRect();
        for(const b of controls.querySelectorAll('button:not([hidden])')){
          const rect=b.getBoundingClientRect();
          if(rect.width<42||rect.height<42||b.scrollWidth>b.clientWidth||rect.top<r.top-1||rect.bottom>r.bottom+1)
            throw Error('Bad control '+b.innerText+' '+JSON.stringify([rect,r]));
        }
      };
      beginPost();
    }""")


def run(browser):
    p, errors = farm["household"](browser, vacation=True)
    setup(p)
    for w, h in [(320, 568), (390, 844), (844, 390)]:
        p.set_viewport_size({"width": w, "height": h})
        p.evaluate("""() => {
          beginPost();buttonsFit();movePost('start');buttonsFit();
          movePost('map');buttonsFit();movePost('back');
          movePost('hint');buttonsFit();movePost('hint');buttonsFit();
        }""")
    # Touch, pausing while moving, a second step via tap-to-walk.
    p.locator('[data-post="right"]').tap(timeout=3000)
    p.evaluate("""() => {
      frame(.1);frame(20,false);
      if(postState.walk.p[0]!==0)throw Error('Pause dropped a step');
      frame(.16);
      if(postState.walk.p[0]!==1)throw Error('Touch step');
      post.tap(146,102);frame(1);
      if(postState.walk.p[0]!==2)throw Error('Tap walk '+JSON.stringify(postState));
      for(const ch of ['down','down','down','left','left','up'])movePost(ch);
      if(!getPost('paper')||postState.keepsakes!==1)throw Error('No keepsake');
      movePost('paper');movePost('map');movePost('leave');
      const point=saved.walk.p[0];
      beginPost(saved);
      if(point!==postState.walk.p[0]||!events.includes('leave'))throw Error('Lost position');
      movePost('map');movePost('retry');
      if(postState.keepsakes!==1||!postState.found||postState.walk.p[0]!==0)throw Error('Reset lost reward');
    }""")
    # Tap Jarrod’s side of the atlas. A second tap can walk a whole aisle.
    p.evaluate("""() => {
      movePost('map');post.tap(330,69);
      for(let j=0;j<8;j++)frame(.25);
      if(postState.walk.who!==1||postState.walk.p[1]!==8)throw Error('Wrong side of box');
      movePost('swap');movePost('map');post.tap(141,136);
      for(let j=0;j<22;j++)frame(.25);
      if(postState.walk.phase!==1)throw Error('Tap route failed');
    }""")
    # Every room must have a legal solution using only normal player commands.
    p.evaluate("""() => {
      const visited=new Set();let swapped=false,resumed=false;
      for(let i=0;i<600&&!events.includes('done');i++){
        visited.add(postState.index);
        if(!resumed&&postState.pending){
          resumed=true;beginPost(saved);
          if(!postState.pending)throw Error('Escaped encounter');
        }
        const who=postState.walk.who;advancePost();
        if(who!==postState.walk.who)swapped=true;
      }
      post.input('ok');post.input('back');frame(2);
      if(!swapped||!resumed||visited.size!==6||events.join()!=='leave,done')throw Error(JSON.stringify(events));
      if(fights.join()!=='18,18,32,22,33,34')throw Error('Battles '+fights);
      if(!['archive','fountain','years','steps'].every(song=>songs.includes(song)))throw Error('Music');
    }""")
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv("CHROMIUM")) as browser:
            run(browser)
    print("PASS mail slot, switches, cart tracks, replay, five encounters and six deliveries")
