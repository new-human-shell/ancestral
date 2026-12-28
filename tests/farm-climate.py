"""Fixed city weather, stale data, time travel and the two sides of Temple Bar."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
    p,errors=farm['household'](b,11,15)
    ev=p.evaluate
    ev("""() => {
      window.cities=[];
      window.fetch=async (url,opts)=>{
        const id=url.split('/').pop();cities.push(id);
        if(!url.startsWith('https://thedynamiclinker.com/yhwh/ios/ancestral/api/weather/')||opts.credentials!=='omit')throw Error();
        return Response.json({id,entries:[],refresh:Date.now()+900000,observation:{at:Date.now(),temp:11,wind:5,
          station:'TEST',symbol:id==='seattle'?'rain':id==='edmonton'?'snow':'clearsky'}});
      };
      window.sample=(id,t=FarmDay.time())=>FarmClimate.forecast(FarmTowns.all.find(c=>c.id===id),t);
      window.paint=(area,id,t=FarmDay.time())=>{
        const rects=[];
        FarmClimate.paint({rect:(...a)=>rects.push(a)},area,t,3,FarmLondon.nodes.find(s=>s.id===id),{x:0,y:0},350,300);
        return rects;
      };
      FarmTowns.all.forEach(c=>sample(c.id));FarmLondon.travel('bank');
    }""")
    p.clock.run_for(300)
    assert ev("sample('london').temp===11 && sample('edmonton').kind==='snow' && sample('seattle').kind==='rain'")
    assert ev("sample('london').source.includes('NOAA')")
    assert ev("paint('london-city','hyde').length===0")
    for place in ('bank','ankles','jewry','moorgate','city','arms','pub','wick','eat','lane','host'):
        assert ev("id=>paint('london-city',id).length>120",place),place
    assert ev("paint('london-bank','bank').length===0")
    assert ev("paint('seattle-street').length>60")
    assert ev("new Set(cities).size>=18")
    assert ev("cities.filter(x=>x==='london').length===1")
    if os.getenv('SNAPS'):p.screenshot(path=os.environ['SNAPS']+'/city-sky.png')
    past=ev("sample('london',{...FarmDay.time(),year:1276})")
    assert past['source']=='Seasonal estimate' and past==ev("sample('london',{...FarmDay.time(),year:1276})")
    assert ev("paint('london-city','bank',{...FarmDay.time(),year:1276}).length>120")
    p.clock.fast_forward(920000)
    ev("sample('london')")
    assert ev("cities.filter(x=>x==='london').length===2")
    assert not errors,errors
    print('PASS live street and phone reports, cache refresh, past estimates, Square Mile rain and dry interiors')
