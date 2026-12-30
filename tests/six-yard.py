"""Play a whole school game including rerouting, a saved play, and a lossless last handoff."""
from playwright.sync_api import sync_playwright
import os,runpy
from pathlib import Path

def run(browser):
    p,errors=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))['household'](browser,14,15,vacation=True)
    p.evaluate("""()=>{
      FarmLife.set('sixMusic','silent');
      FarmSixQuest.open('yard');
      const game=modal.querySelector('.six-game');
      const d=game.querySelector('.six-display canvas').getContext('2d'),controls=game.querySelector('.six-controls');
      const button=(host,label,fn,cls='')=>{const b=document.createElement('button');b.textContent=label;b.className=cls;host.append(b);b.onclick=fn;return b;};
      let t=0,run,finished=false;
      const fights=[];
      function launch(state){
        run?.stop();
        window.drive=state;
        run=FarmSixYard.start({d,controls,button,state,fx(){},score:{cue(){}},save(){window.slot=JSON.stringify(state)},
            fight(n,w){fights.push(n);w()},leave(){},done(){finished=true}});
        draw();
      }
      function draw(){for(let j=0;j<12;j++)run.draw(d,t+=.05,true);}
      function press(id){const b=controls.querySelector('[data-yard="'+id+'"]');if(!b||b.disabled)throw Error(id+' '+controls.innerText);b.click();draw();}
      launch({});
      press('start');press('1');press('undo');
      if(drive.q.row!==0)throw Error('Could not take back a play');
      press('0');launch(JSON.parse(slot));
      if(drive.q.col!==2)throw Error('Lost a play on load');
      window.verifyYard=()=>{
        for(const b of controls.querySelectorAll('button')){
          const r=b.getBoundingClientRect();
          if(r.height<41||r.top<0||r.bottom>innerHeight+1||b.scrollWidth>b.clientWidth)throw Error(b.textContent+JSON.stringify(r));
        }
        return true;
      };
      window.finishYard=()=>{
        for(let j=0;j<160&&!finished;j++){
          if(!controls.querySelector('[data-yard-next]'))press('hint');
          const b=controls.querySelector('[data-yard-next]');
          if(!b)throw Error(JSON.stringify(drive));
          b.click();draw();
        }
        if(!finished||drive.q.mask!==7||fights.join(',')!=='28,26,27')throw Error(JSON.stringify({drive,fights}));
      };
    }""")
    for w,h in [(320,568),(412,915),(844,390)]:
        p.set_viewport_size({'width':w,'height':h})
        p.evaluate('verifyYard()')
    p.evaluate('finishYard()')
    assert not errors, errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
            run(b)
    print('PASS touch football, handoffs, saves and controls')
