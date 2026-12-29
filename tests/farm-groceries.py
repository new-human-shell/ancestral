"""Follow a Wilmington grocery purchase, a sale, and an album find across a save."""
import os, runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

def test(browser):
    h = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))
    page,errors = h['household'](browser,10,45,vacation=True)
    page.context.set_offline(True)
    ev=page.evaluate
    def grab(label):
        if os.getenv("PREVIEW_DIR"):
            page.screenshot(path=str(Path(os.environ['PREVIEW_DIR'])/(label+'.png')))
    ev("""()=>{
      FarmTowns.walk('wilmington');
      const a=FarmTowns.make('crossroads',FarmDay.time()),q=a.targets.find(t=>t.id==='teeter');
      const {x,y}=q.arrival;
      FarmGame.standWhere({scene:'inside',map:'crossroads',townId:'wilmington',x,y,face:'up'});
      FarmTowns.guide('wilmington','teeter','Harris Teeter');
      if(FarmTowns.waypoint(a.targets,'crossroads')?.id!=='teeter')throw Error('grocery course');
    }""")
    page.clock.run_for(750)
    grab('front')
    h['walk'](page,'portal','teeter','teeter',6000)
    page.clock.run_for(250)
    grab('inside')
    h['walk'](page,'look','produce','modal',18000)
    assert ev("""()=>{
      const find=t=>[...modal.querySelectorAll('button')].find(b=>b.textContent.includes(t));
      find('Add to basket').click();
      modal.querySelector('[data-choice=add-produce0]').click();
      find('Review basket').click();
      const before=state.farm?.coins??1000;
      modal.querySelector('[data-choice=checkout]').click();
      return before
    }""")==1000
    page.clock.run_for(9000)
    grab('pay')
    assert ev("""()=>{
      const pay=modal.querySelector('[data-choice=pay]');
      if(!pay)throw Error('Missing checkout '+modal.innerText);
      pay.click();pay.click();
      return [state.farm.coins,state.farm.pantry];
    }""")==[997,['Carolina peaches']]
    assert ev("""()=>{
      FarmLife.merge({yard:{energy:4,stuff:{wood:7,grass:3,fish:1},rested:Date.now()}});
      FarmYard.pack();
      modal.querySelector('[data-purchase="Carolina peaches"]').click();
      return [FarmYard.read().energy,state.farm.pantry.length];
    }""")==[7,0]
    assert ev("""()=>{
      const K=FarmKeepsakes;
      const click=k=>modal.querySelector('[data-choice="'+k+'"]').click();
      const make=id=>{K.plan(id);click('make')};
      make('firewood');make('smoked');make('firewood');
      K.market();click('offer-firewood');click('sell-1');
      make('cabinet');
      FarmBriar.photograph('mickey',()=>{});
      FarmBriar.photograph('mickey',()=>{});
      FarmLife.event('riverwalk-float','A red float.');
      FarmLife.event('riverwalk-float','Repeat.');
      K.cabinet();click('object-dog-photo:mickey');click('display');
      const q=FarmYard.read();
      return [state.farm.coins,q.stuff.wood,q.stuff.grass,q.stuff.firewood,q.stuff.smoked,q.stuff.fish,K.collection().size,FarmLife.get('display')];
    }""")==[1004,0,0,0,1,0,2,['dog-photo:mickey']]
    grab('shelf')
    assert ev("""()=>{
      const k=FarmKeepsakes,p=FarmLife.profile;
      FarmLife.invalidate();FarmLife.start({profile:p});
      k.cabinet();
      return [k.collection().size,FarmLife.get('display'),k.buy(['bad'],99999),state.farm.coins];
    }""")==[2,['dog-photo:mickey'],False,1004]
    ev("closeModal()")
    h['walk'](page,'portal','exit','crossroads',12000)
    assert ev("FarmTowns.key")=='wilmington'
    assert not errors,errors
    page.close()

if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        test(browser)
    print('PASS Wilmington walk, payment, meal, craft, sale, photo, shelf and return')
