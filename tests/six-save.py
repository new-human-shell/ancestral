"""Test an earlier bookmark and a pre-board end card without loading them by accident."""
from pathlib import Path
import runpy

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    p.context.set_offline(True)
    ev=p.evaluate
    ev("""()=>{
      FarmLife.set('sixMusic','silent');
      window.saved=()=>FarmLife.get('sixFeetApart');
      window.makeSave=extra=>FarmLife.set('sixFeetApart',{phase:'adventure',map:1,seen:1,done:[10],wins:[],items:[],wear:{},falls:0,...extra});
      window.take=starts=>{
        const b=[...modal.querySelectorAll('button')].find(b=>b.textContent.startsWith(starts)&&b.offsetHeight);
        if(!b)throw Error('Missing '+starts+' in '+modal.innerText);b.click();
      };
      window.chapter=()=>modal.querySelector('.six-game').dataset.six;
      makeSave({});FarmSixQuest.open();
      if(chapter()!=='choice')throw Error('Unrequested auto load');
      take('Play from the beginning');
      if(!modal.querySelector('.six-confirm')?.innerText.includes('Roland Grise'))throw Error('Missing restart warning');
      handleBack();
      if(chapter()!=='choice'||modal.querySelector('.six-confirm'))throw Error('Back did not cancel restart');
      take('Play from the beginning');take('Start playing');
      if(chapter()!=='say'||saved().map!==1||!modal.querySelector('[data-resume]'))throw Error('Restart rewound progress');
      if(!modal.querySelector('.six-pct b').innerText.endsWith('%'))throw Error('Live replay labeled as a test');
      FarmSixQuest.open();take('Test a scene');
      if(modal.querySelector('.six-sections [aria-pressed=true]').innerText!=='Roland Grise')throw Error('Wrong school tab');
      take('Spring concert');
      if(saved().map!==1)throw Error('Preview leaked');
      FarmSixQuest.open();take('Load checkpoint · Roland Grise');take('☰');take('Bookmark ·');
      if(FarmLife.get('sixFeetApartManual').map!==1)throw Error('Not saved');
      makeSave({map:5,seen:5,reunion:true,ended:true,done:[50,51,52],college:{
        lead:'jason',completed:true,tracks:['jason','mei','jarrod','ramya'],books:{}}});
      FarmSixQuest.open();take('Load checkpoint · Christmas');take('Continue to the college board');
      if(!modal.querySelector('[data-route]')||saved().college.tracks.length!==4)throw Error('Lost older tracks');
      makeSave({map:5,seen:5,reunion:true,atCollege:true,done:[50,51,52],college:{
        lead:'jason',completed:true,tracks:['jason','mei','jarrod','ramya'],books:{}}});
      FarmSixQuest.open();take('Load checkpoint · College');
      if(!modal.querySelector('[data-route]')||saved().college.completed||saved().atNameless)throw Error('Missed new routes');
      FarmSixQuest.open();take('Test a scene');take('College');take('The Nameless');
      if(chapter()!=='nameless'||!saved().atCollege)throw Error('Bad preview');
      window.confirmLoad=()=>{
        const panel=modal.querySelector('.six-confirm');
        if(!panel||!panel.innerText.includes('College board')||!panel.innerText.includes('Roland Grise'))
          throw Error('Missing locations in bookmark warning '+modal.innerText);
        if(document.activeElement.textContent!=='Keep checkpoint')throw Error('Unsafe default action');
        if(!saved().atCollege)throw Error('Bookmark overwrote progress before confirmation');
      };
      take('☰');take('Load bookmark · Roland Grise');confirmLoad();take('Keep checkpoint');
      if(chapter()!=='nameless'||!saved().atCollege)throw Error('Cancel lost progress');
      take('Load bookmark · Roland Grise');confirmLoad();handleBack();
      if(!modal.querySelector('.six-admin')||modal.querySelector('.six-confirm'))throw Error('Lost admin menu');
      FarmSixQuest.open();take('Load bookmark · Roland Grise');confirmLoad();take('Keep checkpoint');
      if(chapter()!=='choice'||!saved().atCollege)throw Error('Lost start chooser');
      FarmSixQuest.open();take('Load bookmark · Roland Grise');
      confirmLoad();take('Replace checkpoint');
      if(chapter()!=='field'||saved().map!==1||saved().done[0]!==10)throw Error('Wrong load');
      take('☰');take('Replace bookmark');take('Keep bookmark');
      if(FarmLife.get('sixFeetApartManual').map!==1)throw Error('Overwrote bookmark');
    }""")
    assert not errors,errors
    p.close()
