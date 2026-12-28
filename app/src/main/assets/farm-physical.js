/* The real-life half of the Yahweh phone. No storage, no requests at
   startup. The only outbound action here is an explicit weather lookup. */
'use strict';
window.FarmPhysical=(()=>{
  const native=()=>typeof window.AncestralNative?.physical==='function';
  const ios=()=>window.AncestralNative?.ios||window.AncestralNative?.platform==='ios';
  const requests=new Map();
  let sequence=0;
  function reply(id,data){
    const pending=requests.get(id);
    if(!pending)return;
    requests.delete(id);clearTimeout(pending.timer);
    if(typeof data==='string')try{data=JSON.parse(data);}catch{data=null;}
    if(!data||typeof data!=='object')pending.reject(Error('The device returned no reading.'));
    else if(data.error!==undefined)pending.reject(Error(data.error||'The device could not complete that action.'));
    else pending.resolve(data);
  }
  function request(kind,args={}){
    return new Promise((resolve,reject)=>{
      const id='phone'+Date.now().toString(36)+(++sequence).toString(36);
      const timer=setTimeout(()=>reply(id,{error:'The device did not respond. Try again.'}),120000);
      requests.set(id,{timer,resolve,reject});
      try{AncestralNative.physical(id,kind,JSON.stringify(args));}
      catch{reply(id,{error:'This action is unavailable on your device.'});}
    });
  }
  async function health(){
    if(!native())throw Error('No device connection to YHWH Health. Enter your readings by hand below.');
    return request('health');
  }
  function files(){
    if(native()&&!ios())return request('files');
    return new Promise((resolve,reject)=>{
      const field=document.createElement('input');
      field.type='file';field.hidden=true;document.body.append(field);
      const stop=()=>{clearTimeout(timer);field.remove();};
      const timer=setTimeout(()=>{stop();resolve(null);},120000);
      field.oncancel=()=>{stop();resolve(null);};
      field.onchange=async()=>{
        const file=field.files?.[0];stop();
        if(!file)return resolve(null);
        const {name,size,type}=file,data={name,size,type};
        try{
          if(size<=65536&&(/^(text\/|application\/json)/i.test(type)||/\.(txt|md|csv|json|log)$/i.test(name)))
            data.text=await file.text();
          resolve(data);
        }catch{reject(Error('This file could not be read.'));}
      };
      try{field.click();}catch{stop();reject(Error('File access is unavailable.'));}
    });
  }
  function location(){
    if(native())return request('location');
    return new Promise((resolve,reject)=>{
      if(!navigator.geolocation)return reject(Error('Location unavailable. Search for a city below.'));
      navigator.geolocation.getCurrentPosition(p=>resolve(p.coords),
        ()=>reject(Error('Location unavailable. Check your permissions or search by city.')),
        {enableHighAccuracy:false,maximumAge:300000,timeout:15000});
    });
  }
  async function lookup(url,params){
    const abort=new AbortController();
    const timer=setTimeout(()=>abort.abort(),12000);
    try{
      const response=await fetch(url+'?'+new URLSearchParams(params),{
        credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:abort.signal
      });
      if(!response.ok)throw Error();
      return await response.json();
    }catch{throw Error('Weather is unavailable right now. Check your connection or open a saved report.');}
    finally{clearTimeout(timer);}
  }
  async function weather({here,place,lat,lon,name}){
    if(here){
      const point=await location();
      lat=point.latitude;lon=point.longitude;name='Here';
    }else if(place!==undefined){
      const [city,...parts]=String(place).trim().slice(0,64).split(/\s*,\s*/);
      if(city.length<2)throw Error('Enter at least two letters or a postal code.');
      const {results}=await lookup('https://geocoding-api.open-meteo.com/v1/search',
        {name:city,count:parts.length?30:1,language:'en',format:'json'});
      const label=c=>[...new Set([c.name,c.admin1,c.country_code].filter(Boolean))].join(', ');
      const match=results?.find(c=>parts.every(q=>{
        const initials=c.admin1?.split(/\s+/).map(w=>w[0]).join('')||'';
        const names=label(c)+', '+c.country;
        return names.toLowerCase().includes(q.toLowerCase())||initials.toLowerCase()===q.toLowerCase();
      }));
      if(!match)throw Error('No match. Try the city or postal code on its own.');
      lat=match.latitude;lon=match.longitude;name=label(match);
    }
    if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)
      throw Error('Choose a location first.');
    // Do not send precise GPS coordinates or the saved label to the forecast endpoint.
    lat=Number(lat.toFixed(2));lon=Number(lon.toFixed(2));
    const {current,daily}=await lookup('https://api.open-meteo.com/v1/forecast',{
      latitude:lat,longitude:lon,current:'temperature_2m,weather_code,wind_speed_10m',
      daily:'temperature_2m_max,temperature_2m_min',timezone:'auto',forecast_days:1,
      temperature_unit:'celsius',wind_speed_unit:'kmh'
    });
    if(!Number.isFinite(current?.temperature_2m))throw Error('No temperature reading returned for this location.');
    return {lat,lon,name:name||[lat,lon].join(', '),temp:current.temperature_2m,
      code:current.weather_code,wind:current.wind_speed_10m,
      high:daily?.temperature_2m_max?.[0],low:daily?.temperature_2m_min?.[0]};
  }

  // Browser alarms use the real device clock, even on a paused game day.
  // They live only in this tab. Native apps delegate to the operating system.
  const scheduled=new Map();
  let next,ringing,chimes,audio;
  function cancel(id){
    scheduled.delete(id);check();
  }
  function stop(){
    clearInterval(chimes);
    if(ringing){
      const dialog=ringing;ringing=null;
      dialog.close();dialog.remove();
    }
    if(!scheduled.size&&audio){audio.close().catch(()=>{});audio=null;}
  }
  function chime(){
    if(!audio)return;
    try{
      audio.resume().catch(()=>{});
      const start=audio.currentTime;
      for(const [idx,hz] of [660,495,880,660].entries()){
        const wave=audio.createOscillator(),gain=audio.createGain(),at=start+idx*.16;
        wave.type='sine';wave.frequency.value=hz;
        gain.gain.setValueAtTime(.001,at);
        gain.gain.exponentialRampToValueAtTime(.12,at+.02);
        gain.gain.exponentialRampToValueAtTime(.001,at+.26);
        wave.connect(gain);gain.connect(audio.destination);
        wave.start(at);wave.stop(at+.28);
      }
    }catch{} // A muted browser can still show the alarm.
  }
  function ring(item){
    if(!ringing){
      const dialog=ringing=document.createElement('dialog');
      dialog.className='yh-alert';dialog.setAttribute('aria-label','Real-life alarm');
      const pane=document.createElement('section');pane.className='yh-pane';dialog.append(pane);
      const title=document.createElement('div');title.className='yh-title';title.textContent='Real-life alarm';
      const close=document.createElement('button');close.type='button';close.textContent='Dismiss';
      pane.append(title,close);close.onclick=stop;
      dialog.oncancel=e=>{e.preventDefault();stop();};
      document.body.append(dialog);dialog.showModal();
      let count=0;chime();
      chimes=setInterval(()=>{if(++count>=10)clearInterval(chimes);else chime();},2400);
    }
    const row=document.createElement('div');row.textContent=item.time+' · '+(item.label||'Alarm');
    ringing.querySelector('button').before(row);
  }
  function check(){
    clearTimeout(next);
    const now=Date.now();
    let wait=30000;
    for(const [id,item] of scheduled){
      if(item.at>now){wait=Math.min(wait,item.at-now);continue;}
      scheduled.delete(id);ring(item);
      document.dispatchEvent(new CustomEvent('yhwh-ring',{detail:id}));
    }
    if(scheduled.size)next=setTimeout(check,wait);
    else if(!ringing)stop();
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&scheduled.size)check();});
  window.addEventListener('pageshow',()=>{if(scheduled.size)check();});
  function browserAlarms(){return [...scheduled.values()].map(a=>({...a}));}
  async function alarm(minutes,label=''){
    if(!Number.isInteger(minutes)||minutes<0||minutes>=1440)throw Error('Choose a valid time.');
    label=String(label).trim().slice(0,40);
    if(native())return request('alarm',{minutes,label});
    const when=new Date(),hour=Math.floor(minutes/60),minute=minutes%60;
    when.setHours(hour,minute,0,0);
    if(when.getTime()<=Date.now())when.setDate(when.getDate()+1);
    const time=[hour,minute].map(n=>String(n).padStart(2,'0')).join(':');
    const id=++sequence;
    scheduled.set(id,{id,time,at:when.getTime(),label});
    // Resume on the user's explicit tap while audio playback is available.
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      audio.resume().catch(()=>{});
    }catch{}
    check();
    return {message:'Tab alarm set for '+time+'. Keep this page open.'};
  }
  return {health,files,weather,alarm,reply,native,browserAlarms,cancel};
})();
