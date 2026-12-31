// Street and phone share one reading. Only a town slug goes out, never GPS.
'use strict';
window.FarmClimate=(()=>{
  const url='https://thedynamiclinker.com/yhwh/ios/ancestral/api/weather/';
  const cache=new Map(),prefix='ancestral.sky.v1.',hour=3600000;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function record(id){
    if(!cache.has(id)){
      let data;
      try{data=JSON.parse(localStorage.getItem(prefix+id));}catch{}
      cache.set(id,{data:data?.id===id?data:null,after:Math.min(Number(data?.refresh)||0,Date.now()+900000)});
    }
    return cache.get(id);
  }
  async function refresh(id){
    if(window.FarmNameless?.active)return;
    const slot=record(id);
    if(slot.pending||Date.now()<slot.after||navigator.onLine===false||document.hidden)return;
    slot.pending=true;
    const signal=new AbortController(),end=setTimeout(()=>signal.abort(),15500);
    try{
      const res=await fetch(url+id,{credentials:'omit',referrerPolicy:'no-referrer',signal:signal.signal,redirect:'error'});
      if(!res.ok)throw Error();
      const data=await res.json();
      if(data.id!==id||!Array.isArray(data.entries)||!Number.isFinite(data.refresh))throw Error();
      slot.data=data;
      slot.after=Math.max(Date.now()+60000,Math.min(Date.now()+900000,data.refresh));
      try{localStorage.setItem(prefix+id,JSON.stringify(data));}catch{}
      window.dispatchEvent(new CustomEvent('weather-report',{detail:id}));
    }catch{slot.after=Date.now()+120000;}
    finally{clearTimeout(end);slot.pending=false;}
  }
  // Approximate annual mean, temperature swing, and monthly precipitation
  // chances for time travel beyond available reports and first offline visits.
  const seasons={
    austin:[21,10,23],boone:[11,11,35],wilmington:[18,10,30],charlotte:[17,11,28],
    edmonton:[4,15,28],newyork:[13,13,31],waterloo:[8,14,37],london:[12,7,35],paris:[13,8,30],
    saltlake:[13,15,20],pasadena:[19,6,16,1],woodstock:[13,13,30],rockyriver:[11,14,36],
    chapel:[16,12,31],greenville:[17,11,30],seattle:[12,7,46,17],santabarbara:[17,4,17,2],escondido:[18,5,17,2],sandiego:[18,4,15,2],carlsbad:[18,4,15,2],lajolla:[18,4,15,2],losangeles:[18,5,17,2],
    seoul:[13,14,16,48],hyderabad:[26,4,5,48],beijing:[13,15,6,39],changchun:[6,21,9,48],shanghai:[17,12,25,46],
    fujian:[21,8,16,52],yunnan:[16,6,10,63]
  };
  const names={clearsky:'Clear',fair:'Mostly clear',partlycloudy:'Partly cloudy',cloudy:'Overcast',fog:'Fog'};
  function forecast(city,t,fetchNow=true){
    const id=city.id,now=Date.now(),year=t.year+FarmYears.age()-3;
    // Shared walks show a Chicago clock on every phone. A live reading is
    // for the same instant even when the device is in another time zone.
    const wall=!t.preview&&window.FarmWorld?.now();
    const live=wall&&year===wall.getFullYear()&&t.month===wall.getMonth()&&t.day===wall.getDate()&&
      t.minutes===wall.getHours()*60+wall.getMinutes();
    const when=live?now:new Date(year,t.month,t.day,Math.floor(t.minutes/60),t.minutes%60).getTime();
    const current=Math.abs(when-now)<hour;
    const slot=record(id);
    if(fetchNow&&current&&!slot.pending&&now>=slot.after)refresh(id);
    const data=slot.data,obs=data?.observation;
    const report=current&&obs&&Math.abs(now-obs.at)<3*hour?obs:
      data?.entries.find(o=>o.at<=when&&when<o.at+hour);
    let temp,sky,wind,source,high,low;
    if(report&&Number.isFinite(report.temp)){
      const symbol=report.symbol.split('_')[0];
      sky=names[symbol]||(/snow/.test(symbol)?'Snow':/sleet/.test(symbol)?'Sleet':
        /thunder/.test(symbol)?'Thunderstorm':/rain/.test(symbol)?'Rain':'Cloudy');
      temp=Math.round(report.temp);wind=Math.round(report.wind*3.6);
      source=report===obs?'NOAA · '+obs.station+' · '+Math.max(0,Math.round((now-obs.at)/60000))+' min ago':'MET Norway · hourly forecast';
    }else{
      const [base,swing,rain,summerRain]=seasons[id]||seasons.austin;
      const summer=-Math.cos((t.month+t.day/31-.55)*Math.PI/6);
      const seed=FarmArt.noise(Math.round(city.lat*100),Math.round(city.lon*100),Math.floor(Date.UTC(year,t.month,t.day)/86400000));
      const mean=base+swing*summer+(seed%7-3);
      high=Math.round(mean+4);low=Math.round(mean-5);wind=4+seed%22;
      temp=Math.round(mean+4*Math.cos((t.minutes/60-15)*Math.PI/12));
      const wet=seed%100<rain+((summerRain??rain)-rain)*Math.max(0,summer);
      sky=wet?(temp<1?'Snow':'Rain'):['Clear','Mostly clear','Partly cloudy','Overcast','Clear'][(seed>>>8)%5];
      source=current&&slot.pending?'Checking the station…':'Seasonal estimate';
    }
    const kind=/Snow|Sleet/.test(sky)?'snow':/Rain|storm/.test(sky)?'rain':sky==='Fog'?'fog':
      /cloudy|Overcast/.test(sky)?'cloud':'clear';
    return {name:city.name,temp,sky,wind,source,high,low,kind};
  }
  let previous,stale=0;
  function local(id,t){
    if(!previous||previous.id!==id||previous.t!==t||previous.age!==FarmYears.age()||Date.now()>=stale){
      const city=FarmTowns.all.find(c=>c.id===id)||FarmTowns.here();
      previous={id,t,age:FarmYears.age(),report:forecast(city,t)};
      stale=Date.now()+15000;
    }
    return previous.report;
  }
  window.addEventListener('weather-report',e=>{if(e.detail===previous?.id)stale=0;});
  const cityRain=(area,player)=>area==='london-city'&&FarmLondon.underfoot(player);
  const cityId=area=>FarmTowns.cityFor(area)||FarmTowns.key;
  function paint(p,area,t,clock,player,camera,w,h){
    if(!FarmWeather.outdoor(area))return;
    const r=p.rect,id=cityId(area),city=cityRain(area,player);
    const kind=city?'rain':local(id,t).kind;
    if(kind==='clear')return;
    if(id==='santabarbara'&&(FarmIVHistory.marker(t)==='Eclipse'||FarmIVHistory.clouds(t)))return;
    // In Passing draws showers, puddles, snow and fog together. Keep the
    // general renderer available on visits where that layer is inactive.
    if(!city&&kind!=='cloud'&&FarmPassing.paintedSky(area,clock))return;
    const {x,y}=camera;
    // The Square Mile stays overcast. Leave enough light on the pavement
    // for the doorways, the player and dropped seeds even after dark.
    r(x,y,w,h,city?(t.night?'#1d284c78':'#2a365b69'):({fog:'#d9e5f261',snow:'#b7ddff20',rain:'#1a22464a',cloud:'#23285623'})[kind]);
    if(kind==='cloud')return;
    const c=reduced.matches?0:clock,snow=kind==='snow',fog=kind==='fog';
    const count=fog?12:Math.min(310,Math.round(w*h/(city?510:snow?1600:990)));
    for(let i=0;i<count;i++){
      const fall=(FarmArt.noise(i,18)%h+c*(fog?0:snow?9+i%10:98+i%46))%h;
      const drift=fog?c*4:snow?Math.sin(c+i)*6:-fall*.18;
      const u=x+Math.floor((FarmArt.noise(7,i)%w+w+drift)%w),v=y+Math.floor(fall);
      if(fog)r(u-48,v,95,4+i%6,'#e7eeee24');
      else if(snow)r(u,v,1+i%2,2,'#ffffffcf');
      else{
        r(u,v,1,3,i%3?'#b7cfee8f':'#d8f4ffa1');r(u-1,v+3,1,2,'#b7cfee6f');
        if(i%6===0&&v>y+h*.56)r(u-2,v+6,4,1,'#effaff61');
      }
    }
  }
  return {forecast,local,cityRain,cityId,paint};
})();
