"""Faces visits keep the current year and return to the same spot."""
from pathlib import Path
import runpy

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page,errors=day['household'](browser,10,30,vacation=True)
    page.context.set_offline(True)
    ev=page.evaluate
    ev("""()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg);};
      const click=id=>{
        const b=modal.querySelector('[data-choice='+id+']');
        check(b,'Missing '+id+' in '+modal.innerText);b.click();
      };
      const at=(year,month=9)=>({year,month:month-1,day:23,minutes:630,night:false,preview:true});
      const person=(code,t)=>FarmElsewhere.locals('alumni-'+code,t).find(p=>p.historyId);
      const stories=new Set;
      for(let i=0;i<4;i++){
        const t=at(2023+i),p=person('ilam',t);
        check(p.cardKey==='kite'&&p.age===20+i,p.name+' age '+p.age);
        check(person('ilam',at(2024+i,1)).line[0]===p.line[0],'Year changed in January');
        check(person('ilam',at(2023+i,2)).line[0]===p.line[0],'Wrong school year');
        check(p.appearance.shirtColor===FarmPeople.appearance('kite',t).shirtColor,'Wardrobe');
        check(FarmElsewhere.talk({id:p.id,person:p},t),p.name);
        stories.add(p.line[0]);click('answer');check(modal.innerText.includes(p.line[2]),'Yuzheng reply');
        closeModal();
      }
      check(stories.size===4,'Yuzheng dialogue repeated');
      check(!person('ilam',at(2023,1))&&!person('ilam',at(2027,2)),'Yuzheng outside enrollment');
      check(person('gw',at(2007,4)).historyId==='abbey'&&!person('gw',at(2008,4)),'GW class');
      for(const code of ['miami','sonoma'])check(!person(code,at(2026)),'Undated enrollment');
      check(!FarmAlumni.visit('unknown'),'Unknown college');
      const allowed=FarmSpaceTime.allowed;
      FarmSpaceTime.allowed=()=>false;
      try{check(!FarmAlumni.canVisit('kite')&&!FarmAlumni.visit('kite'),'Closed Space Time');}
      finally{FarmSpaceTime.allowed=allowed;}
      const t=at(2026);
      for(const code of ['ilam','gw','miami','sonoma']){
        const id='alumni-'+code,map=FarmElsewhere.make(id,t);
        for(const o of map.targets.filter(x=>x.alumni&&x.id!=='return')){
          check(FarmElsewhere.use(o,t)&&modal.open,'Missing '+id+' '+o.id);
          if(modal.querySelector('[data-choice=more]'))click('more');
          if(o.id==='west'&&code==='ilam'){
            click('quarter');click('half');check(modal.innerText.includes('goes quiet'),'Model');
          }
          if(o.id==='bridge')click('tap');
          if(o.id==='radio'&&code==='ilam')check(modal.innerText.includes('half a beat'),'Bridge callback');
          closeModal();
        }
      }
    }""")
    for key,place,date,person in [('kite','ilam','2024-04-30','Yuzheng'),('abbey','gw','2007-04-30','Abbey'),
                                 ('cynthia-clegg','miami','2026-04-15',None),('eileen','sonoma','2026-04-15',None)]:
        day['preview_date'](page,date)
        before=ev('FarmDay.position()')
        ev('key=>FarmFaces.open(key)',key)
        visit=page.locator('[data-profile="'+key+'"]').get_by_role('button',name='Visit campus')
        assert visit.count()==1,key
        visit.tap(timeout=4500)
        page.clock.run_for(150)
        current=day['data'](page)
        assert current['area']=='alumni-'+place,current
        assert ev("FarmDay.position().previewDate")==before['previewDate']
        if person:
            assert person in [p['label'] for p in current['actors']],(place,current['actors'])
        if key=='kite':
            for point in ['bridge','west','lunch','radio']:
                day['walk'](page,'look',point,'modal')
                ev('closeModal()')
            ev("FarmAlumni.visit('eileen')")
        ev("FarmGame.walkTo({kind:'look',id:'return'})")
        for _ in range(25):
            page.clock.run_for(500)
            if ev('FarmDay.position().map')==before['map']:break
        after=ev('FarmDay.position()')
        for attr in ['scene','map','house','x','y','face','previewDate','preview']:
            assert before[attr]==after[attr],(place,attr,before,after)
    assert not errors,errors
    page.close()

if __name__=='__main__':
    import os
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
