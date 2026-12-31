"""Scene shortcuts and non-destructive party, tape and school activities."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = day['household'](browser, 14, 15, vacation=True)
    p.context.set_offline(True)
    p.evaluate(Path(__file__).with_name('six-path-driver.js').read_text())
    p.evaluate("""() => {
      let old;
      FarmLife.set('sixMusic','silent');
      const frames=new Map();
      let t=performance.now(),id=0,battle;
      window.requestAnimationFrame=f=>{frames.set(++id,f);return id;};
      window.cancelAnimationFrame=i=>frames.delete(i);
      const tick=(ms=50)=>{
        t+=ms;
        for(const [n,f] of [...frames])if(frames.delete(n))f(t);
      };
      const start=FarmSixBattle.start;
      FarmSixBattle.start=opts=>battle=start(opts);
      const role=()=>modal.querySelector('.six-game').dataset.six;
      const pick=q=>{
        const button=modal.querySelector(q);
        if(!button||button.hidden||button.disabled)throw Error(q+' in '+modal.innerText);
        button.click();
      };
      const check=()=>{if(JSON.stringify(old)!==JSON.stringify(FarmLife.get('sixFeetApart')))throw Error('Changed save');};
      const label=text=>{
        const b=[...modal.querySelectorAll('.six-controls button')].find(v=>v.textContent===text);
        if(!b)throw Error(text+' in '+modal.innerText);
        b.click();
      };
      const visit=name=>{
        check();pick('[aria-label="Replay a scene"]');
        const tab=[...modal.querySelectorAll('.six-admin button[data-chapter]')].find(b=>b.textContent===name);
        if(!tab)throw Error('Missing chapter '+name);
        const sections=[...modal.querySelectorAll('.six-sections button')];
        sections[[...modal.querySelectorAll('.six-chapters')].indexOf(tab.parentNode)].click();
        if(!tab.getClientRects().length)throw Error('Unreachable chapter '+name);
        tab.click();tick();pick('.six-confirm [data-accept]');tick();
        for(let i=0;i<420;i++){
          if(role()==='battle'||role()==='field')return;
          if(['stretch','reveal','storm'].includes(role()))tick();
          else pick('.six-controls button');
        }
        throw Error(modal.innerText);
      };
      FarmSixQuest.open('opening');
      old=structuredClone(FarmLife.get('sixFeetApart'));
      for(const [name,total] of [['Roland Grise',9],['Hoggard High',13]]){
        visit(name);
        pick('#farm-homes');pick('[data-notes]');tick();
        for(let i=0;i<128&&role()==='notes';i++){
          if(modal.querySelector('[data-note-next]'))pick('[data-note-next]');
          else {pick('[data-note-action=hint]');pick('[data-note-move].six-primary');}
        }
        if(role()!=='guide'||!modal.querySelector('[data-notes]').textContent.endsWith('4/4'))throw Error(modal.innerText);
        pick('[data-yearbook]');
        const all=[...modal.querySelectorAll('[data-school-foe]')].map(b=>b.dataset.schoolFoe);
        if(all.length!==total)throw Error(modal.innerText);
        for(const foe of all){
          pick('[data-school-foe="'+foe+'"]');
          for(let j=0;j<36&&!battle.inspect().done;j++){
            if(!battle.inspect().action)pick('[data-act-six=hit]');
            tick(1500);
          }
          if(battle.inspect().outcome!=='win')throw Error(modal.innerText);
          pick('[data-act-six=continue]');
        }
        pick('[data-school-foe]');
        if(battle.inspect().bond!==3)throw Error('Missing yearbook bonus');
        pick('[data-act-six=run]');
      }
      for(const [name,place] of [['Spring concert','Roland Grise'],['The long hall','Hoggard']]){
        visit(name);
        if(role()!=='field'||!modal.querySelector('.six-head').textContent.includes(place))throw Error(name+' '+modal.innerText);
        check();
      }
      for(const [name,index,size] of [['Campus Officer',2,5],['Vice Principal',5,5],['Registrar',8,7],['The black cloud',11,7],['Last Call',9,6],['Modernity',10,7]]){
        visit(name);
        const s=battle.inspect();
        if(role()!=='battle'||s.encounter!==index||s.heroes.length!==size)throw Error(modal.innerText);
        const ids=s.heroes.map(h=>h.id);
        if(ids.includes('judy')!==[8,11].includes(index))throw Error('Wrong Judy roster for '+name);
        if(ids.includes('jarrod')!==(index!==9)||ids.includes('yhwh')!==[9,10].includes(index))
          throw Error('Incorrect replay party for '+name);
      }
      visit('Christmas break');
      for(let j=0;j<320&&role()==='field';j++){sixPilot.step(1);tick();}
      sixPilot.stop();
      if(role()!=='say')throw Error('Sofa '+JSON.stringify(sixPilot.report()));
      for(let j=0;j<16&&role()==='say';j++)pick('.six-next');
      label('Record the whole song');tick();
      pick('[data-take-guide]');pick('[data-take-play]');pick('[data-take-play]');
      for(let i=0;i<120&&modal.querySelector('[data-take-done]').hidden;i++){
        if(!modal.querySelector('[data-take-next]').hidden){pick('[data-take-next]');pick('[data-take-play]');}
        else pick('[data-take-pad].six-primary');
        tick();
      }
      pick('[data-take-done]');
      if(role()!=='say')throw Error('Failed to rejoin story');
      check();
    }""")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS chapter replays, school activities, music and save isolation')
