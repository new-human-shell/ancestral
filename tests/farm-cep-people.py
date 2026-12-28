"""Campus looks, the two fixed seats, and the extra in Max’s arms."""
from pathlib import Path
import os, runpy
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    page,errors=farm['household'](browser,12,5)
    page.context.set_offline(True)
    page.evaluate("""()=>{
      FarmDay.previewMoment(Date.UTC(2016,4,4,12,5)/60000);
      FarmGame.visitPlace('cep-room');
    }""")
    page.clock.run_for(400)
    def chairs():
        return [a for a in farm['data'](page)['actors'] if a['label'] in ('John','Leda')]
    initial=chairs()
    assert len(initial)==2 and all(not a['walking'] and a['face']=='down' for a in initial)
    page.clock.run_for(13000)
    assert chairs()==initial
    checks=page.evaluate("""()=>{
      const {actor,accessories}=FarmCEPPeople;
      const cast=FarmElsewhere.locals('cep-room',FarmDay.time());
      const get=key=>cast.find(p=>p.cepKey===key);
      const look=key=>get(key).appearance;
      const sprite=p=>FarmSprites.create(appearanceFor(p),0,p.age);
      const portrait=p=>AvatarMaker.image(appearanceFor(p),'portrait',0,p.age);
      const oldBooth={...AvatarMaker.preset(5,'Female',3),hair:5,hairColor:'#512a28',
        skin:'#ffc4a1',shirtColor:'#368578',hat:0,hatColor:'#34526b',glasses:1,facial:0,detail:0};
      const kara=FarmElsewhere.locals('isla-vista', FarmDay.time()).find(p=>p.id==='past:left-brace');
      const sheet=a=>['up','left','right','down'].map(f=>a.frame(f,0).toDataURL()).join();
      const overlay=(a,t)=>{
        const canvas=document.createElement('canvas');
        canvas.width=64;canvas.height=48;
        const d=canvas.getContext('2d');
        accessories(d,a,t);
        return canvas.toDataURL();
      };
      const pose=(person,face='down')=>({x:32,y:39,walking:false,stride:0,person,face});
      const john=pose(get('john')),blank=overlay(pose(get('joel')),0);
      const early=actor('max',2012),late=actor('max',2013);
      return {
        kara:portrait(kara)===AvatarMaker.image(oldBooth,'portrait',0,kara.age)
          &&sheet(sprite(kara))===sheet(FarmSprites.create(oldBooth,0,kara.age)),
        rachel:portrait(get('rachel'))===portrait(FarmLoop.actor('rachel',{atAge:3+(2016-2026)}))
          &&look('rachel').pendant==='chai'&&look('rachel').detail===1&&!look('rachel').glasses
          &&look('rachel').hair===8&&portrait(kara)!==portrait(get('rachel')),
        daniel:look('daniel').hair===0&&look('daniel').facial===1,
        mei:get('mei').name==='Mei'&&get('mei').age===FarmAge.mei-10,
        debbie:look('debbie').stature==='short'&&!!look('debbie').glasses,
        bagel:look('bagel').stature==='short',
        couple:actor('danielle',2012).appearance.stature==='tall'&&early.appearance.stature==='short',
        baby:overlay(pose(early),0)!==blank&&overlay(pose(late),0)===blank,
        john:look('john').suspenders&&look('john').pear&&overlay(john,1)!==blank
          &&overlay(john,2)===overlay(john,8),
        leda:actor('leda',2014).appearance.pear&&!actor('leda',2015).appearance.pear,
        seated:['john','leda'].every(k=>{
          const s=sprite(get(k));
          return look(k).seated&&s.frame('down',0)===s.frame('up',3);
        })
      };
    }""")
    assert all(checks.values()),checks
    assert not errors,errors
    page.context.close()
    print('Campus cast, seated poses, suitcase, baby and original booth art passed')

if __name__=='__main__':
    with sync_playwright() as playwright:
        with playwright.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
