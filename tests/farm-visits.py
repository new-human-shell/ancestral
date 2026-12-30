"""Each neighborhood opens from the junction, has a resident and a playable keepsake."""
import runpy
from pathlib import Path
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    p,errors=farm['household'](browser,12,30,vacation=True)
    p.context.set_offline(True)
    p.evaluate("""()=>{
      for(const [town,name,notes] of [['saltlake','judy',[1]],['pasadena','janelle-keller',[0,1,0]],
        ['woodstock','samia',[0,0,1,0]],['rockyriver','abbey',[0,1,2]]]){
        const t=FarmDay.time(new Date(2026,11,30,12,30));
        for(const suffix of ['street','home']){
          const id=town+'-'+suffix;
          FarmGame.visitPlace(id);
          if(FarmGame.inspect().area!==id)throw Error('Did not arrive '+id);
          const map=FarmElsewhere.make(id,t),canvas=document.createElement('canvas');
          canvas.width=map.w;canvas.height=map.h;
          map.paint(canvas.getContext('2d'),{},1,t);
          for(const s of map.targets.filter(s=>s.visits)){
            if(!FarmElsewhere.use(s,t)||!modal.open)throw Error('Missing '+s.id);
            if(s.id==='keepsake'){
              for(const n of notes)modal.querySelector('[data-choice="tone'+n+'"]').click();
              if(!modal.querySelector('[data-choice=again]'))throw Error('Unfinished '+id);
            }
            closeModal();
          }
          if(suffix==='street')continue;
          const person=FarmElsewhere.locals(id,t).find(p=>p.cardKey===name);
          if(!person||!FarmElsewhere.talk({person},t))throw Error('Missing '+name);
          modal.querySelector('[data-choice=reply]').click();closeModal();
          if(FarmElsewhere.locals(id,{...t,year:2005}).some(p=>p.cardKey===name))throw Error('Duplicate '+id);
        }
      }
    }""")
    assert not errors,errors
    p.close()
