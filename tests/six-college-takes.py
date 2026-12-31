"""At graduation the optional recording uses the real sleeve and the student's own part."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page,errors=day['household'](browser,14,15,vacation=True)
    page.context.set_offline(True)
    ev=page.evaluate
    ev("""()=>{
      const calls=new Map();
      let id=1,t=performance.now();
      window.requestAnimationFrame=f=>{calls.set(++id,f);return id;};
      window.cancelAnimationFrame=i=>calls.delete(i);
      window.tick=(n=1)=>{
        for(let j=0;j<n;j++){
          t+=50;
          for(const [i,f] of [...calls])if(calls.delete(i))f(t);
        }
      };
      FarmLife.set('sixMusic','silent');
      const {core,guests}=FarmSixCollegeGrid;
      const start=FarmSixCollege.start;
      window.notes=[];
      FarmSixCollege.start=args=>start({...args,fx:(...event)=>notes.push(event)});
      window.save=()=>FarmLife.get('sixFeetApart').college;
      window.ui=()=>modal.querySelector('.six-controls');
      window.primary=()=>ui().querySelector('button');
      window.play=()=>ui().querySelector('[data-play-track]');
      window.key=key=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key,code:key,bubbles:true,cancelable:true}));
      window.present=(id,detail)=>{
        const book={term:FarmSixCollege.recording(id).termCount-1,at:4,intro:true,ready:true};
        if(id==='luna'){book.coda=1;book.rung=[2,0,1];}
        if(id==='gpt')book.rung=[1,0,2,1,0];
        if(id==='yhwh')book.rung=[1,0,2];
        const guest=guests.includes(id)?id:null;
        const file=FarmSixProgress.write({phase:'adventure',map:5,seen:5,atCollege:true,
          college:{lead:'jason',route:id,guest,tracks:guest?[...core]:[],books:{[id]:book}},
          done:[10,11,12,13,18,19,23,20,22,21,28,29,30,31,33,32,38,46,39,40,41,42,44,45,50,51,52],
          wins:[0,1,2,3,4,5,6,7,8,11,9,10],items:[],wear:{},falls:0},'manual',null);
        FarmSixQuest.open(false);tick();
        const card=[...modal.querySelectorAll('[data-save-id]')].find(b=>b.dataset.saveId===file.id);
        if(!card)throw Error('Missing graduation save for '+id);
        card.click();tick();
        const confirm=label=>{
          const button=[...modal.querySelectorAll('.six-confirm button')].find(b=>b.textContent.trim()===label);
          if(!button||button.disabled)throw Error('Missing '+label+' for '+id);
          button.click();tick();
        };
        confirm('Load selected save');
        if(FarmSixProgress.preference()===null)confirm('Enable automatic checkpoints');
        const n=modal.querySelector('[data-outside] input');
        if(!n)throw Error('Missing activity for '+id+' '+modal.innerText);
        n.value=detail;n.dispatchEvent(new Event('input'));
        if(id==='jarrod'){
          const later=[...modal.querySelectorAll('[data-outside] button')].find(b=>b.textContent==='Save for later');
          later.click();tick();
          if(!modal.querySelector('.six-confirm'))throw Error('Missing confirmation');
          handleBack();tick();
          if(!n.isConnected||n.value!==detail||modal.querySelector('.six-confirm'))throw Error('Lost draft on Back');
        }
        modal.querySelector('[data-write]').click();tick();
        if(!play()||play().dataset.playTrack!==id)throw Error('Missing optional part for '+id);
        if(!/Find the others|Listen to the tape/.test(primary().textContent))throw Error('Forced replay');
        if(JSON.stringify(FarmLife.get('sixFeetApart')).includes(detail))throw Error('Detail left the device');
        window.setup=ui().querySelector('p').textContent;
        notes.length=0;
        play().click();tick(9);
      };
      window.finish=id=>{
        if(ui().querySelector('p').textContent===setup)throw Error('No answer for '+id);
        if(id==='luna'&&notes.map(n=>n[1]).join()!=='67,60,64,64')throw Error('Wrong coda');
        if(id==='brian'&&notes.length!==2)throw Error('Not two notes');
        if(!notes.length||notes.some(n=>!Number.isFinite(n[1])))throw Error('Invalid pitches for '+id);
        const answer=ui().querySelector('p').textContent,phrase=JSON.stringify(notes);
        primary().click();tick();
        const before=JSON.stringify(save());
        for(let i=0;i<9&&ui().dataset.selected!==id;i++){key('ArrowRight');tick();}
        const read=ui().querySelector('[data-route]');
        if(read?.textContent!=='Read sleeve')throw Error('Cannot read '+id);
        read.click();tick();notes.length=0;
        play().click();tick(55);
        if(JSON.stringify(notes)!==phrase)throw Error('Wrong reprise '+id);
        if(ui().querySelector('p').textContent!==answer)throw Error('Answer changed');
        key('Escape');tick();
        if(ui().dataset.selected!==id||before!==JSON.stringify(save()))throw Error('Changed active route '+id);
        return answer;
      };
    }""")
    details={'jason':'Worked out the changes by ear','jarrod':'The guitar case','mei':'The other half of the picnic table',
      'ramya':'Breakfast at the diner','gpt':'The train whistle','luna':'A blue button','yhwh':'Water the tomatoes',
      'susie':'Sea glass','mark':'You start playing again','jing':'Do I need to finish the proof?',
      'judy':'They save me a seat','brian':'The song we played at rehearsal','kite':'A pair of brass washers'}
    for role in ev('FarmSixGuests.ids'):
        details[role]='A note for '+role
    assert set(details)==set(ev('FarmSixCollege.sleeves.map(([id])=>id)'))
    replies=set()
    for role,detail in details.items():
        ev('args=>present(...args)',[role,detail])
        if os.getenv('SIX_TAKES_SHOTS'):
            page.screenshot(path='/tmp/college-take-'+role+'.png')
        ev('tick(46)')
        replies.add(ev('id=>finish(id)',role))
    assert len(replies)==len(details)
    assert not errors,errors
    page.close()
    print(f'PASS {len(replies)} student recordings, private notes and unchanged playback on return')


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
