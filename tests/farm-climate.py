"""Fixed city weather, stale data, time travel and the two sides of Temple Bar."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
    p,errors=farm['household'](b,11,15)
    ev=p.evaluate
    # Install the fixture before the first window in the home requests Austin.
    p.add_init_script("""
      localStorage.removeItem('ancestral.sky.v1.austin');
      window.cities=[];
      window.fetch=async (url,opts)=>{
        const id=url.split('/').pop();cities.push(id);
        if(!url.startsWith('https://thedynamiclinker.com/yhwh/ios/ancestral/api/weather/')||opts.credentials!=='omit')throw Error();
        return Response.json({id,entries:[],refresh:Date.now()+900000,observation:{at:Date.now(),temp:11,wind:5,
          station:'TEST',symbol:id==='seattle'?'rain':id==='edmonton'?'snow':'clearsky'}});
      };
    """)
    p.reload()
    p.clock.run_for(200)
    ev("""() => {
      window.sample=(id,t=FarmDay.time())=>FarmClimate.forecast(FarmTowns.all.find(c=>c.id===id),t);
      window.paint=(area,id,t=FarmDay.time())=>{
        const rects=[];
        FarmClimate.paint({rect:(...a)=>rects.push(a)},area,t,3,FarmLondon.nodes.find(s=>s.id===id),{x:0,y:0},350,300);
        return rects;
      };
      // This device is in UTC. Both players see Chicago time, six hours
      // behind this display, but are playing at the same actual instant.
      const solo=FarmTogether.worldId;
      FarmTogether.worldId=()=>'shared';FarmWorld.clock(Date.now());
      sample('london');
      if(FarmDay.time().minutes!==315||!cities.includes('london'))throw Error('Skipped live weather in shared walk');
      FarmTogether.worldId=solo;
      FarmTowns.all.forEach(c=>sample(c.id));FarmLondon.travel('bank');
    }""")
    p.clock.run_for(300)
    assert ev("sample('london').temp===11 && sample('edmonton').kind==='snow' && sample('seattle').kind==='rain'")
    assert ev("sample('london').source.includes('NOAA')")
    assert ev("""()=>{
      const solo=FarmTogether.worldId;
      FarmTogether.worldId=()=>'shared';
      const source=sample('london').source;
      const past=sample('london',{...FarmDay.time(),year:2014,preview:true}).source;
      FarmTogether.worldId=solo;
      return source.includes('NOAA')&&past==='Seasonal estimate';
    }""")
    assert ev("paint('london-city','hyde').length===0")
    for place in ('bank','ankles','jewry','moorgate','city','arms','pub','wick','eat','lane','host'):
        assert ev("id=>paint('london-city',id).length>120",place),place
    day,night=ev("[false,true].map(night=>paint('london-city','bank',{...FarmDay.time(),night})[0].at(-1))")
    # Both stay overcast and brighter than the old flat tint.
    assert 95 < int(day[-2:],16) < int(night[-2:],16) < 166
    assert ev("paint('london-bank','bank').length===0")
    assert ev("paint('seattle-street').length>60")
    assert ev("FarmTowns.all.every(c=>cities.includes(c.id))"),ev("FarmTowns.all.filter(c=>!cities.includes(c.id)).map(c=>c.id)")
    assert ev("cities.filter(x=>x==='london').length===1")
    if os.getenv('SNAPS'):p.screenshot(path=os.environ['SNAPS']+'/city-sky.png')
    past=ev("sample('london',{...FarmDay.time(),year:1276})")
    assert past['source']=='Seasonal estimate' and past==ev("sample('london',{...FarmDay.time(),year:1276})")
    assert ev("paint('london-city','bank',{...FarmDay.time(),year:1276}).length>120")
    p.clock.fast_forward(920000)
    ev("sample('london')")
    assert ev("cities.filter(x=>x==='london').length===2")
    ev("""()=>{
      // Every exterior with detailed paving should use the same sky as the
      // phone. The indoor vignettes keep their own lighting.
      const D=FarmPassingData,t=FarmDay.time();
      const outdoor=Object.keys(D.base).filter(D.outdoor);
      for(const area of outdoor){
        const city=FarmClimate.cityId(area);
        const sky=sample(city).kind,ground=D.profile(area,t).climate.sky;
        if(!FarmWeather.outdoor(area)||ground!==sky)throw Error(area+' '+ground+' vs '+sky);
      }
      FarmTowns.walk('seattle');
      const area='row-square',map=FarmRow.make(area,t);
      const d=document.createElement('canvas').getContext('2d'),p=FarmArt.brush(d);
      const f={d,p,area,map,time:t,clock:3,player:{...map.spawn},actors:[],sprites:[],
        camera:{x:0,y:0},width:350,height:300};
      const seen=[],sky=FarmPassingSky.paint;
      FarmPassingSky.paint=(frame,q,...args)=>{seen.push(q.climate.sky);sky(frame,q,...args);};
      FarmPassing.paint(f);
      if(seen[0]!=='rain'||paint(area).length)throw Error('Duplicate showers on the square');
      // A refreshed observation arrives before the clock changes minute.
      const local=FarmClimate.local;
      FarmClimate.local=()=>({kind:'snow'});
      window.dispatchEvent(new CustomEvent('weather-report',{detail:'seattle'}));
      FarmPassing.paint(f);
      if(seen[1]!=='snow'||paint(area).length)throw Error('Delayed or doubled snow');
      FarmPassingSky.paint=sky;FarmClimate.local=local;
    }""")
    assert not errors,errors
    print('PASS shared clock, street and phone reports, one sky per street, cache refresh, past estimates and Square Mile')

    # Reproduce the missing-city response with the actual street renderer.
    # A stale wet report, even one cached with a future refresh, must not
    # generate a single drop while the station is loading or unreachable.
    p.add_init_script("""
      const now=Date.now();
      window.packet={id:'seoul',entries:[],refresh:now+600000,
        observation:{station:'RKSS',at:now-91*60000,temp:8,wind:3,symbol:'rain'}};
      localStorage.setItem('ancestral.sky.v1.seoul',JSON.stringify(packet));
      window.fetch=async()=>new Response(null,{status:404});
    """)
    p.reload()
    p.clock.run_for(200)
    ev("""async()=>{
      const t=FarmDay.time(),city=FarmTowns.all.find(c=>c.id==='seoul');
      const street=()=>FarmClimate.local('seoul',t);
      const check=(kind,draws)=>{
        let count=0;
        FarmClimate.paint({rect:()=>count++},'seoul-river',t,10,{}, {x:0,y:0},350,300);
        const report=street();
        if(report.kind!==kind||report.kind!==FarmClimate.forecast(city,t).kind||!!count!==draws)
          throw Error(JSON.stringify({kind,count,report}));
      };
      const done=new Promise(resolve=>window.addEventListener('weather-report',e=>{
        if(e.detail==='seoul')resolve();
      }));
      check('unknown',false);
      if(!street().pending||street().temp!==null)throw Error('Fabricated weather while loading');
      await done;
      check('unknown',false);
      if(street().pending)throw Error('Failed request still pending');
      let reply;
      window.fetch=async()=>Response.json(reply);
      const update=async data=>{reply=data;await FarmClimate.retry('seoul');};
      const now=Date.now(),at=Math.floor(now/3600000)*3600000;
      const rain={...packet.observation,at:now};
      for(const data of [{...packet,id:'london',observation:rain},{...packet,observation:{...rain,symbol:null}},
          {...packet,observation:{...rain,at:now+600000}},{...packet,fetched:now-7*3600000,entries:[{...rain,at}]}]){
        await update(data);
        check('unknown',false);
      }
      const model={...packet,fetched:now,entries:[{...rain,at,symbol:'clearsky_day'},{...rain,at:at+3600000}]};
      await update(model);
      check('clear',false);
      if(!street().source.includes('hourly forecast'))throw Error('Hourly forecast not labeled');
      await update({...model,observation:rain});
      check('rain',true);
      await update({...model,entries:[{...rain,at}],observation:{...rain,symbol:'clearsky'}});
      check('clear',false);
      if(!street().source.includes('RKSS'))throw Error('Missed newer observation');
    }""")
    assert not errors, errors
    print('PASS Seoul late, missing, wrong-city and stale reports, hourly fallback and observed rain clearing')
