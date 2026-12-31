"""Cross the backstage lift from both sides and follow the tape up to the cloud."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = day['household'](browser, vacation=True)
    p.context.set_offline(True)
    p.evaluate("""() => {
      if(modal.open)closeModal();
      showModal('Backstage','six','<section class="six-game" data-six="backstage">'+
        '<header class="six-head">Roland Grise</header>'+
        '<div class="six-display"><canvas width="352" height="216"></canvas></div>'+
        '<div class="six-controls"></div></section>',()=>{});
      const controls=modal.querySelector('.six-controls'),d=modal.querySelector('canvas').getContext('2d');
      const button=(host,label,fn,cls='')=>{
        const b=document.createElement('button');b.textContent=label;b.onclick=fn;b.className=cls;
        host.append(b);return b;
      };
      FarmSixArt.useCast(FarmSixRoomCast.create());
      let t=0,run=null;
      window.events=[];
      window.stepTime=(n=1,play=true)=>{
        for(let i=0;i<n;i++)run.draw(d,t+=.1,play);
      };
      window.clickBack=k=>{
        const b=modal.querySelector('[data-back="'+k+'"]');
        if(!b||b.disabled)throw Error('No '+k+' in '+modal.innerText);
        b.click();stepTime();
      };
      window.drain=()=>{
        for(let i=0;i<72&&controls.hasAttribute('data-back-busy');i++)stepTime();
        if(controls.hasAttribute('data-back-busy'))throw Error('Stuck in '+modal.innerText);
      };
      window.bound=null;
      const deck={
        show(commands){window.bound=commands;this.update();},
        hide(){const old=bound;window.bound=null;old.dir(0,0);},
        update(){if(!bound.prompt())throw Error('Missing action prompt');}
      };
      window.launch=(state,borrow=false)=>{
        run?.stop();controls.replaceChildren();window.backstageState=state;
        run=FarmSixBackstage.start({
          d,controls,button,fx:()=>{},state,deck:borrow?deck:null,riff:[57,62,55,52],score:{cue:()=>{}},
          save(){window.saved=JSON.stringify(state);},
          fight(id,win){
            if(bound)throw Error('Walking controller active during a fight');
            controls.replaceChildren();events.push(id);win();
          },
          done:()=>events.push('won'),leave:()=>events.push('back')
        });
        window.backstageGame=run;stepTime();
      };
      window.advance=until=>{
        for(let i=0;i<128;i++){
          drain();
          if(until())return;
          if(bound){
            if(controls.querySelector('.six-nav'))throw Error('Second direction pad');
            bound.press('telephone');
            if(!controls.querySelector('[data-back-suggested]'))throw Error('Missing hint');
            bound.press('telephone');stepTime();continue;
          }
          clickBack('hint');
          const btn=controls.querySelector('[data-back-suggested]');
          if(!btn)throw Error(JSON.stringify(backstageState)+' '+modal.innerText);
          btn.click();stepTime();
        }
        throw Error('No way out of '+modal.innerText);
      };
    }""")
    for side in ['leftDoor', 'rightDoor']:
        p.evaluate("""side=>{
          events.length=0;
          launch({});clickBack(side);drain();
        }""", side)
        if side == 'leftDoor':
            p.evaluate("""()=>{
              clickBack('left');drain();clickBack('undo');
              if(backstageState.pos!==26)throw Error('Undo lost the entrance');
              advance(()=>backstageState.parked);clickBack('case');
              if(!backstageState.bonus)throw Error('Missing crew pass');
              clickBack('stairs');clickBack('pull0');clickBack('back');
              launch(JSON.parse(saved));
              if(backstageState.heights[0]!==1)throw Error('Unwound the lift');
            }""")
        p.evaluate("""()=>{
          advance(()=>backstageState.room==='bridge');
          clickBack('right');drain();clickBack('up');drain();clickBack('right');drain();
          clickBack('right');drain();
          if(backstageState.pos!==18||backstageState.caught!==1)throw Error('Missed lamp');
          advance(()=>backstageState.room==='deck');
          clickBack('stop');
          if(backstageState.leader!==0)throw Error('Bad brake succeeded');
          advance(()=>backstageState.completed);
        }""")
        result = p.evaluate("({events,state:backstageState})")
        assert result['state']['loft'] and result['state']['pit']
        assert result['events'] == ([30, 4, 'back', 29, 3, 15, 31, 'won'] if side == 'leftDoor'
                                    else [29, 3, 30, 15, 31, 'won']), result
    p.evaluate("""() => {
      const state={};
      events.length=0;
      launch(state,true);
      const move=(dx,dy,time=0)=>{
        bound.dir(dx,dy);stepTime(time);bound.dir(0,0);drain();
      };
      move(1,-1);
      if(state.pos!==32)throw Error('Lost diagonal');
      move(-1,0,4);stepTime(6);
      if(state.pos!==30)throw Error('Hold or release failed');
      bound.press('zl');drain();
      if(state.room!=='props')throw Error('No shop');
      move(-1,0);move(-1,-1);
      if(state.pos!==15)throw Error('Missed mark');
      bound.press('cancel');
      if(state.pos!==25)throw Error('Bad diagonal undo');
      move(-1,0);move(-1,1);
      if(state.pos!==23)throw Error('Clipped through crate');
      bound.press('homes');
      if(bound)throw Error('Menu should release the controller');
      clickBack('reset');
      if(state.pos!==26||!bound)throw Error('Reset failed');
      bound.press('cancel');
      if(state.pos!==23)throw Error('Undo could not recover from Reset');
      advance(()=>state.parked);
      if(bound)throw Error('Stairs still use movement controls');
      advance(()=>state.room==='pit');
      move(1,1);
      bound.press('action');
      if(state.wires[5]!==12)throw Error('Wrong jack');
      advance(()=>state.room==='bridge');
      bound.press('action');drain();
      if(state.beat!==1||state.pos!==18)throw Error('Could not wait');
      advance(()=>state.completed);
      if(bound||!events.includes('won'))throw Error('No handoff');
    }""")
    # Open the real cartridge. Verify the first handheld controls using actual
    # touch targets, including the change from walk to menu and back.
    p.evaluate("""() => {
      closeModal();
      FarmLife.set('sixMusic','silent');
      FarmSixQuest.open('backstage');
      window.deckActive=()=>modal.querySelector('.six-game').hasAttribute('data-deck');
      window.mode=()=>modal.querySelector('.six-game').dataset.six;
    }""")
    p.clock.fast_forward(50)
    assert p.evaluate('deckActive()'), p.locator('#modal').inner_text()
    assert not p.locator('.six-nav').count()

    def touch(selector):
        bounds = p.locator(selector).bounding_box()
        assert bounds, (selector, p.locator('#modal').inner_text())
        p.touchscreen.tap(bounds['x'] + bounds['width']/2, bounds['y'] + bounds['height']/2)

    touch('#farm-cancel')
    assert p.evaluate("mode()==='backstage'&&!deckActive()")
    p.evaluate('handleBack()')
    assert p.evaluate('deckActive()')
    touch('#farm-action')
    assert not p.evaluate('deckActive()')
    touch('[data-back=resume]')
    assert p.evaluate('deckActive()')
    touch('#farm-right')
    assert p.locator('[data-back-busy]').count()
    for _ in range(5):
        p.clock.fast_forward(50)
    touch('#farm-telephone')
    assert p.locator('[data-back-suggested]').get_attribute('data-back') == 'leftDoor'
    touch('#farm-telephone')
    for _ in range(48):
        p.clock.fast_forward(50)
        if p.evaluate('mode()') == 'battle':
            break
    assert p.evaluate('mode()') == 'battle'
    assert not p.evaluate('deckActive()')
    p.evaluate('closeModal()')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS backstage, both routes, optional crew pass, saves and timing assist')
