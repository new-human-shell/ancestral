"""Check rendered regional resources and follow a log across a save and reload."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=day['household'](browser,12,5)
    p.context.set_offline(True)
    ev=p.evaluate

    def tick(ms=850):
        p.clock.run_for(ms)
        assert not errors,errors

    def stand(area,x,y,face='up'):
        assert ev("""([map,x,y,face])=>FarmGame.standWhere({map,x,y,face,
          scene:map?'inside':'outside',house:'home',townId:FarmTowns.key})""",[area,x,y,face])
        tick(80)

    def tool(key):
        ev("key=>FarmYard.choose(key)",key)
        assert ev('FarmYard.selected')==key

    def swing():
        p.keyboard.press('y')
        tick()

    def bag():
        return ev('FarmYard.read()')

    # Check both calendar heights on a small screen with a tool hint open.
    ev("FarmTowns.walk('wilmington')")
    tool('can')
    p.set_viewport_size({'width':320,'height':580})
    for _ in range(2):
        tick(100)
        assert ev("""()=>{
          const rect=q=>document.querySelector(q).getBoundingClientRect();
          const m=rect('.yard-meter');
          return m.width>0&&m.height>0&&['.farm-era','#farm-zoom','#farm-context'].every(q=>{
            const b=rect(q);
            return m.left>=b.right||m.right<=b.left||m.top>=b.bottom||m.bottom<=b.top;
          });
        }""")
        p.locator('#farm-era').tap()
    p.set_viewport_size({'width':390,'height':844})
    ev("FarmTowns.walk('austin')")
    # Pre-water a dry bed. Repeating the same action must not waste water.
    stand('rabbit',21,121)
    tool('can')
    swing()
    assert p.locator('.water-level').inner_text()=='Water 4/5'
    swing()
    assert bag()['water']==4
    ev("FarmYard.addSeeds(6)")
    tool('seeds')
    swing()
    assert bag()['plots']['plot:rabbit:21:110']['wet']
    stand('wrightsville',300,167)
    tool('can')
    swing()
    assert bag()['water']==5 and p.locator('.water-level').inner_text()=='Water 5/5'
    stand('changchun-city',113,215,'down')
    tool('hoe')
    swing()
    tool('can')
    swing()
    assert bag()['water']==4 and 'plot:changchun-city:113:225' in bag()['damp']
    tool('sword')
    energy=bag()['energy']
    swing()
    assert bag()['energy']==energy and not p.locator('.water-level').count()

    # Walk away before the first bounce. Reloading on a different part of
    # the map must neither credit the logs early nor lose the dropped wood.
    stand(None,0,129)
    tool('axe')
    tree=ev("""()=>{
      const t=FarmGame.inspect().targets.find(t=>t.resource==='tree');
      for(let i=0;i<FarmMaterials.garden(t).work;i++)FarmYard.use(t);
      return t;
    }""")
    tick()
    assert len(bag()['debris'])==1 and not bag()['stuff'].get('wood'),bag()
    p.reload()
    tick()
    spot=bag()['debris'][0]
    assert spot['material']==tree['label']
    stand(None,spot['x'],spot['y']+9)
    tick(1500)
    assert not bag()['debris'] and bag()['stuff']['wood']==spot['amount'],bag()
    assert any(k.endswith(spot['material']) for k in bag()['finds'])
    p.reload()
    tick()
    assert bag()['stuff']['wood']==spot['amount']

    sites=ev('FarmTowns.all.map(c=>c.id)')+['bodega','alumni-ilam','alumni-sonoma',
                                         'alumni-hopkins','alumni-gw','alumni-miami']
    missing=[]
    for site in sites:
        result=ev("""id=>{
          if(id.startsWith('alumni-')||id==='bodega')FarmGame.visitPlace(id==='bodega'?'bodega-bay':id);
          else FarmTowns.walk(id);
          const get=k=>{FarmYard.choose(k);return FarmGame.inspect().targets};
          const water=get('line').filter(t=>t.resource==='bank'&&t.townId===id);
          const wood=get('axe'),stone=get('pick');
          const absent=(k,targets)=>FarmField.all(id)[k].filter(s=>!targets.some(t=>t.material===s.name)).map(s=>s.name);
          return [...['fresh','tidal','salt'].filter(k=>FarmFish.list(id,k).length&&!water.some(t=>t.habitat===k)),
            ...absent('trees',wood),...absent('rocks',stone)];
        }""",site)
        if result:
            missing.append((site,result))
    assert not errors,errors
    assert not missing,missing
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS regional fish, trees and rocks, persistent magnet pickup, pre-watering, refill and sword')
