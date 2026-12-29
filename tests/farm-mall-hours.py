"""The mall stays walkable when every storefront is closed."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 21, 15)
    page.context.set_offline(True)
    ev = page.evaluate
    def map_visit(title,other,expected):
        ev("FarmOverworld.open()")
        search=page.locator('.ow-tools input')
        arcade=page.locator('.ow-destination[data-place=food-games]')
        search.fill(other)
        assert arcade.count()==0
        search.fill(title)
        assert arcade.count()==1 and title in arcade.inner_text()
        arcade.click()
        farm['click'](page,'[data-choice=local-visit]')
        assert ev("FarmGame.inspect().area")==expected
    ev("""()=>{
      for(const [date,tilt] of [['1998-08-23',false],['1998-08-24',true],
          ['2005-08-14',true],['2005-08-15',false]]){
        const t=FarmDay.time(new Date(date+'T15:00:00'));
        const name=tilt?'Tilt':'Last Quarter Arcade';
        const place=FarmMall.places((id,sign,icon,title)=>({id,sign,title}),t)
          .find(p=>p.id==='food-games');
        const door=FarmMall.make('food-plaza',t).targets.find(p=>p.id==='food-games');
        if(place.title!==name||door.label!==name||place.sign!==(tilt?'TILT':'ARCADE'))
          throw Error('Wrong tenant '+date);
      }
      for(const minutes of [0,599,600,1259,1260,1319,1320,1439]){
        const t={...FarmDay.time(),minutes},open=minutes>=600&&minutes<1260;
        if(FarmMall.open(t)!==open)throw Error('Hours '+minutes);
        if(FarmMall.closedWing('food-spencer-back',t)!==(open?'':'food-atrium'))
          throw Error('Back room '+minutes);
        for(const [i,id] of FarmMall.route.entries()){
          if(FarmMall.closedWing(id,t))throw Error('Locked corridor '+id);
          const {targets}=FarmMall.make(id,t);
          const portals=targets.filter(p=>p.kind==='portal').map(p=>p.to);
          for(const next of [FarmMall.route[i-1],FarmMall.route[i+1]])
            if(next&&!portals.includes(next))throw Error('Cannot walk from '+id+' to '+next);
          for(const [key,store] of Object.entries(FarmMall.stores)){
            if(store.wing!==id)continue;
            const shop='food-'+key,target=targets.find(p=>p.id===shop);
            if(FarmMall.closedWing(shop,t)!==(open?'':id))throw Error('Return to '+id);
            if(target?.kind!==(open?'portal':'look')||!target.arrival||target.to!==shop)
              throw Error(shop+' '+minutes);
          }
        }
      }
    }""")
    ev("FarmTowns.walk('wilmington'); FarmGame.visitPlace('food-mall')")
    farm['walk'](page,'portal','court','food-arcade')
    farm['walk'](page,'look','food-pants','modal')
    assert '10 AM' in ev('modal.innerText')
    ev('closeModal()')
    map_visit('Last Quarter Arcade','Tilt','food-plaza')
    farm['walk'](page,'look','food-games','modal',limit=17000)
    assert 'Last Quarter Arcade' in ev('modal.innerText')
    ev('closeModal()')
    farm['preview_date'](page,'2004-10-15')
    farm['walk'](page,'look','food-games','modal')
    assert ev("FarmGame.inspect().area==='food-plaza' && !!modal.querySelector('canvas')")
    assert 'Legend Road' in ev('modal.innerText')
    ev('closeModal()')
    farm['walk'](page,'portal','next','food-court',limit=20000)
    farm['walk'](page,'look','boba','modal')
    assert '10 AM' in ev('modal.innerText')
    assert ev("modal.querySelector('[data-choice=dish-0]')===null")
    ev('closeModal()')
    farm['walk'](page,'portal','exit','food-plaza')
    ev("FarmGame.visitPlace('food-spencer-back')")
    assert ev("FarmGame.inspect().area==='food-atrium'")
    farm['preview'](page,20*60+59)
    ev("FarmGame.visitPlace('food-books')")
    assert ev("FarmGame.inspect().area==='food-books'")
    farm['preview'](page,21*60)
    assert ev("FarmGame.inspect().area==='food-plaza'")
    farm['preview'](page,10*60)
    farm['walk'](page,'portal','food-books','food-books')
    map_visit('Tilt','Last Quarter Arcade','food-games')
    farm['walk'](page,'portal','exit','food-plaza')
    assert not errors, errors
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS mall hours, overnight entrances, closed storefronts and Tilt glass doors')
