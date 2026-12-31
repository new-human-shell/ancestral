/* Two clocks, two worlds. Nothing from the device's health store, position
   or chosen documents belongs in a portable game or a multiplayer request. */
'use strict';
window.FarmYahweh=(()=>{
  const {get,set}=FarmLife;
  const allowed=()=>!FarmLife.visiting&&!FarmYears.future()&&(FarmLife.profile?.invited||['jason','mei','ramya'].includes(FarmLife.role));
  const day=1440,stride=12; // two six-pixel poses between successive footfalls
  const pad=n=>String(n).padStart(2,'0');
  const stamp=t=>Date.UTC(t.year+FarmYears.age()-3,t.month,t.day)/60000+t.minutes;
  const iso=minute=>new Date(minute*60000).toISOString().slice(0,10);
  const midnight=minute=>Math.floor(minute/day)*day;
  const clock=m=>pad(Math.floor(m/60))+':'+pad(m%60);
  const duration=m=>Math.floor(m/60)+' h '+m%60+' min';
  const validMinute=m=>Number.isInteger(m)&&m>=0&&m<day;
  const alarms=()=>{const a=get('yhwhAlarms');return Array.isArray(a)?a.filter(a=>a&&validMinute(a.at)):[];};
  const previous=new WeakMap();
  let pending=null,dirty=0,book;
  function activity(){
    const h=get('yhwhActivity');
    if(h?.walk&&Array.isArray(h.nights))return h;
    return {walk:{},nights:[]};
  }
  function flush(){
    if(dirty&&book&&book===get('yhwhActivity'))set('yhwhActivity',book);
    dirty=0;
  }
  window.addEventListener('pagehide',flush);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
  // Merge overlapping visits to the same night after time travel.
  function sleep(start,end){
    if(!allowed()||!Number.isInteger(start)||!Number.isInteger(end)||end<=start||end-start>day)return;
    const h=activity(),ranges=[];
    for(const [a,b] of [...h.nights,[start,end]].sort((x,y)=>x[0]-y[0])){
      const last=ranges.at(-1);
      if(last&&a<=last[1])last[1]=Math.max(last[1],b);
      else ranges.push([a,b]);
    }
    h.nights=ranges.slice(-365);set('yhwhActivity',h);
  }
  function checkAlarms(now,last){
    if(now<last||!get('yhwhAlarms')?.length)return;
    if(now-last>day)last=now-1; // Don't replay alarms from skipped years.
    const list=alarms(),due=[];
    for(const a of list){
      if(!a.on)continue;
      let target=midnight(now)+a.at;
      if(target>now)target-=day;
      const snooze=a.snooze&&a.snooze>last&&a.snooze<=now;
      if(!snooze&&!(target>last&&a.rang!==target))continue;
      if(!snooze)a.rang=target;
      delete a.snooze;
      due.push(a);
    }
    if(!due.length)return;
    set('yhwhAlarms',list);
    pending={due,owner:FarmLife.profile};
  }
  function ring(now){
    if(!pending||modal.open)return;
    const {due,owner}=pending;pending=null;
    if(owner!==FarmLife.profile)return;
    const pane=panel('Ancestral alarm',false);
    picture(pane,'alarm');
    line(pane,'Ten Is Time','yh-sub');
    for(const a of due){
      line(pane,'','yh-big').innerHTML=ten(Math.floor(a.at/60),a.at%60);
      line(pane,clock(a.at)+' · Game time','yh-sub');
      line(pane,a.label||'Rise and shine');
    }
    button(pane,'Dismiss','dismiss',closeModal);
    button(pane,'Mo Sleep · 10 min','snooze',()=>{
      for(const a of due)a.snooze=now+10;
      set('yhwhAlarms',alarms());closeModal();
    });
    FarmDevices.sound([0,7,12,null,0,7,12]);
  }
  function step(distance,t){
    if(!allowed())return;
    const owner=FarmLife.profile,last=previous.get(owner);
    if(distance>0&&Number.isFinite(distance)){
      const h=activity(),today=iso(stamp(t));
      h.walk[today]=(h.walk[today]||0)+distance;
      if(h!==book||h!==get('yhwhActivity')){
        book=h;dirty=0;set('yhwhActivity',h);
      }else if((dirty+=distance)>=stride*32)flush();
    }else if(dirty)flush();
    if(!last||last.time!==t||last.minute!==t.minutes||last.sleeping!==!!t.lightsOut){
      const now=stamp(t);
      if(!last||last.now!==now){
        if(last?.sleeping&&now>last.now)sleep(last.now,now);
        checkAlarms(now,last?.now??now-1);
      }
      previous.set(owner,{time:t,minute:t.minutes,now,sleeping:!!t.lightsOut});
    }
    if(pending)ring(previous.get(owner).now);
  }

  // Four large stamps on a phone within the phone.
  const apps={health:'Health',weather:'Weather',alarm:'Alarm',files:'Files'};
  const colors={health:'#ad4355',weather:'#3969ab',alarm:'#824988',files:'#287969'};
  function icon(c,key){
    const p=FarmArt.brush(c.getContext('2d')),{rect:r,ellipse:e}=p;
    const cream='#fff5d2',gold='#ffc562',ink='#202238';
    r(2,2,20,22,ink);r(1,4,22,18,ink);r(2,1,20,20,colors[key]);r(1,3,22,16,colors[key]);
    r(3,1,18,1,'#ffffff73');r(2,20,20,1,'#13244466');
    if(key==='health'){
      e(9,9,5,5,cream);e(15,9,5,5,cream);
      for(let j=0;j<=7;j++)r(4+j,10+j,16-2*j,1,cream);
      [10,10,10,8,6,10,13,11,9,10,10,10].forEach((v,i)=>r(6+i,v,1,2,'#bf364a'));
    }else if(key==='weather'){
      e(9,8,5,5,gold);e(9,8,3,3,'#ffef83');e(9,13,4,3,'#afcff3');
      e(14,11,4,5,cream);e(18,13,3,3,cream);r(7,13,12,3,cream);r(7,16,12,1,'#b5d7fa');
    }else if(key==='alarm'){
      e(7,6,4,3,gold);e(17,6,4,3,gold);e(12,12,8,7,ink);e(12,12,6,6,cream);
      r(11,7,2,6,ink);r(12,11,4,2,ink);r(6,17,2,2,gold);r(16,17,2,2,gold);
    }else{
      r(4,6,8,5,gold);r(4,8,16,10,gold);r(5,9,14,6,cream);r(4,11,16,6,'#f6aa45');
      r(4,11,16,1,'#ffdf75');r(9,13,6,2,cream);
    }
  }
  function picture(root,kind){
    const c=document.createElement('canvas');c.width=144;c.height=45;c.className='yh-view';
    c.setAttribute('aria-hidden','true');root.append(c);
    const {rect:r,ellipse:e,poly:f}=FarmArt.brush(c.getContext('2d'));
    const terror=kind==='sleep'||kind==='cloud',night=terror||kind==='night',rain=kind==='rain',snow=kind==='snow';
    const sky=night?['#1c1b32','#342841','#4a3e59','#73536a']:rain?['#566481','#76829d','#8e9eb1','#93abb5']:
      ['#395787','#5e82b7','#84b9d5','#ffbf88'];
    for(let i=0;i<4;i++)r(0,i*10,144,11,sky[i]);
    if(night)for(let i=0;i<22;i++)r(FarmArt.noise(i,7)%144,FarmArt.noise(i,8)%22,1,1,'#f8e2ae');
    if(!rain){
      e(101,14,9,9,night?'#feeed9':'#ffcd72');
      if(night)e(105,11,7,8,sky[1]);else e(101,14,7,7,'#fff1a9');
    }
    for(const [x,y,color] of [[4,13,'#525073'],[65,9,'#3e4061'],[132,17,'#383957'],[30,7,'#282c48']]){
      f([[x-46,43],[x,y],[x+47,43]],color);
      f([[x-46,43],[x,y],[x-9,30],[x-5,28],[x-23,43]],night?'#31324a':'#473963');
      f([[x-10,y+8],[x,y],[x+10,y+8],[x+2,y+5],[x-1,y+9],[x-2,y+6]],night?'#9a83a3':'#f4dbba');
    }
    r(0,39,144,6,'#192733');
    for(let i=0;i<65;i++){
      const x=FarmArt.noise(i,0)%144,h=3+FarmArt.noise(i,1)%10;
      for(let j=0;j<h;j++)r(x-(j>>2),40-h+j,1+(j>>2)*2,1,i%3?'#172833':'#25403f');
    }
    if(kind==='cloud'||kind==='sleep'){
      FarmWeather.drawCloud(c.getContext('2d'),72,13,104,0,true);
    }else if(rain){
      for(let i=0;i<11;i++){
        const x=43+6*i,y=12+Math.round(4*Math.sin(i*1.7));
        e(x,y,9,5,'#65627a');e(x,y+2,10,5,'#39374f');e(x,y+4,11,5,'#212032');
      }
      for(let i=0;i<8;i++)r(17+i*3,12+(i*7)%9,5,1,'#272638');
    }
    if(rain||snow)for(let i=0;i<30;i++)r(FarmArt.noise(i,3)%144,FarmArt.noise(i,4)%33+6,1,snow?1:3,snow?'#edfcff':'#b4daef');
    if(kind==='overcast'||snow)for(const [x,y] of [[11,10],[45,12],[93,8],[132,14]]){
      e(x,y,16,4,'#e6e4ee');e(x+4,y-2,7,5,'#e6e4ee');e(x+7,y+3,14,2,'#b7c4d3');
    }
    r(96,31,15,10,'#7f4944');r(98,32,11,8,'#ad6546');r(99,35,3,4,'#ffcf6a');r(105,34,3,7,'#57323b');
    f([[92,32],[103,24],[115,32]],'#322436');r(95,31,17,1,'#e48458');
  }
  function node(root,tag,text,cl){
    const el=document.createElement(tag);if(cl)el.className=cl;
    if(text!=null)el.textContent=text;
    root.append(el);return el;
  }
  const line=(root,text,cl='')=>node(root,'div',text,cl);
  function button(root,label,id,act,selected){
    const b=node(root,'button',label);b.type='button';b.dataset.yh=id;b.onclick=act;
    if(selected!==undefined)b.setAttribute('aria-pressed',String(selected));return b;
  }
  function panel(title,home=true){
    showModal(title,'yahweh','<section class="yh-pane"></section>',()=>{});
    const root=modal.querySelector('.yh-pane');modal.scrollTop=0;
    if(home)button(root,'‹ YHWH','home',open);
    return root;
  }
  function tabs(root,labels,active,go){
    const bar=line(root,'','yh-row');
    for(const [id,label] of Object.entries(labels))button(bar,label,id,()=>{if(id!==active){FarmNavigation.push();go(id);}},id===active);
  }
  function page(key,realm,change){
    const root=panel(apps[key]);
    tabs(root,{game:'Ancestral',real:'Real life'},realm,change);
    return root;
  }
  const alive=root=>root.isConnected&&modal.open;
  const warn=(root,e)=>line(root,e?.message||'This device could not open that tool.','yh-error');
  async function physical(root,b,kind,args,done){
    b.disabled=true;
    root.querySelector('.yh-error')?.remove();
    const msg=line(root,'Waiting for this device…','yh-sub');
    try{
      if(!window.FarmPhysical?.[kind])throw Error('This phone does not support that action.');
      const data=await FarmPhysical[kind](...(args||[]));
      if(alive(root))done(data);
    }catch(e){if(alive(root))warn(root,e);}
    finally{msg.remove();b.disabled=false;}
  }
  function open(){
    if(!allowed())return;
    flush();
    const root=panel('YHWH',false);
    const status=line(root,'','yh-row yh-status');
    line(status,'YHWH');line(status,FarmDay.time().label);
    picture(root,FarmWeather.cloud?.()?'cloud':FarmDay.time().night?'night':'sun');
    const grid=line(root,'','yh-grid');
    for(const [id,app] of Object.entries({alarm,files,health,weather})){
      const b=button(grid,'',id,()=>app());
      const c=node(b,'canvas');c.width=c.height=24;c.setAttribute('aria-hidden','true');
      icon(c,id);node(b,'span',apps[id]);
    }
    button(root,'‹ My phone','phone',()=>FarmLife.open('phone'));
  }
  function input(root,name,type,label,value='',max=0){
    const field=node(root,'label',label,'yh-field');
    const el=node(field,'input');el.name=name;el.type=type;el.autocomplete='off';el.value=value;
    if(type==='number'){el.step=1;el.min=0;el.max=max;el.inputMode='numeric';}
    if(type==='text')el.maxLength=max||64;
    return el;
  }
  const localDay=()=>{const d=new Date();return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');};
  const privateKey=k=>FarmLife.keyFor(FarmLife.profile)+'.device-'+k;
  function readPrivate(k){
    try{const v=JSON.parse(localStorage.getItem(privateKey(k)));return Array.isArray(v)?v:[];}catch{return [];}
  }
  function keepPrivate(k,data){
    try{localStorage.setItem(privateKey(k),JSON.stringify(data));return true;}
    catch{toast('Out of storage on this device.');return false;}
  }
  function health(realm='game',part='activity',preview,actor=FarmStork.asPlayer()){
    flush();
    const real=realm==='real',night=part==='sleep',metric=night?'sleepMinutes':'steps';
    const root=page('health',realm,r=>health(r,part,null,actor));
    tabs(root,{activity:'Activity',sleep:'Sleep',cycle:'Cycle'},part,a=>health(realm,a,preview,actor));
    if(part==='cycle'){
      // A character on this farm never changes another player's saved world.
      const player=FarmLife.profile,owner=real?'Real life':FarmLife.names[actor]||player.name;
      const date=real?localDay():iso(stamp(FarmDay.time()));
      const slot=privateKey('cycles'),key='yhwhCycle.'+actor;
      if(!real&&!player.invited){
        const who=line(root,'','yh-row');
        for(const id of ['jason','mei','ramya'])
          button(who,FarmLife.names[id],'cycle-'+id,()=>{if(id!==actor){FarmNavigation.push();health('game',part,null,id);}},id===actor);
      }
      const view=line(root,'','yh-tracker');
      const current=()=>alive(view)&&player===FarmLife.profile;
      function read(){
        if(!real)return get(key,{});
        try{return JSON.parse(localStorage.getItem(slot)||'{}');}
        catch{throw Error('Could not read your local cycle log. No entries were changed.');}
      }
      function write(value){
        if(!current())return false;
        if(!real)return FarmLife.merge({[key]:value});
        try{localStorage.setItem(slot,JSON.stringify(value));return true;}
        catch{toast('The cycle log could not be saved on this device.');return false;}
      }
      try{
        FarmCycles.open({root:view,real,date,owner,read,write,story:real?null:
          data=>FarmStork.show({...data,actor,current,button,line,input})});
        if(!real&&actor===FarmStork.asPlayer())FarmStork.sync(current,()=>{
          if(!view.querySelector('input:focus,textarea:focus,[name=day],[name=cycleLength]'))health('game',part,null,actor);
        });
      }catch(e){warn(root,e);}
      return;
    }
    const h=activity(),saved=real?readPrivate('health'):[],date=real?localDay():iso(stamp(FarmDay.time()));
    if(night){
      picture(root,'sleep');
      line(root,'Abraham fell asleep, and a big dark terror descended on him.','yh-caption');
    }
    const amount=n=>n==null?'No reading':night?duration(n):Number(n).toLocaleString()+' steps';
    const value=d=>{
      if(real)return saved.find(row=>row.day===d)?.[metric];
      if(!night)return Math.floor((h.walk[d]||0)/stride);
      const sessions=h.nights.filter(([start,end])=>iso(end)===d);
      return sessions.length?sessions.reduce((n,[a,b])=>n+b-a,0):null;
    };
    if(preview){
      line(root,'Device preview · '+(preview.day||date),'yh-sub');
      line(root,preview.steps==null?'Steps unavailable':preview.steps.toLocaleString()+' steps');
      line(root,preview.sleepMinutes==null?'Sleep unavailable':duration(preview.sleepMinutes)+' asleep');
      if(preview.sleepEstimatedIncomplete)line(root,'The sleep estimate may be incomplete.','yh-sub');
      if(preview.steps!=null||preview.sleepMinutes!=null)button(root,'Keep on this device','keep',()=>save(preview));
      button(root,'Discard preview','discard',()=>health(realm,part));
      return;
    }
    const label=line(root,(real?'Real life':FarmLife.names[FarmLife.role]||FarmLife.profile.name)+' · '+date,'yh-sub');
    const total=line(root,amount(value(date)),'yh-big');
    const dates=Array.from({length:7},(_,i)=>iso(Date.parse(date+'T00:00:00Z')/60000+(i-6)*day));
    const cap=Math.max(1,...dates.map(d=>value(d)||0));
    const chart=line(root,'','yh-week');
    const readout=line(root,'','yh-sub');
    function detail(d){
      const row=real?saved.find(a=>a.day===d):null;
      label.textContent=(real?'Real life':FarmLife.names[FarmLife.role]||FarmLife.profile.name)+' · '+d;
      total.textContent=amount(value(d));
      readout.textContent=real?row?.sleepEstimatedIncomplete&&night?'The sleep estimate may be incomplete.':row?'Saved on this device':'No entry saved':
        night?h.nights.filter(([a,b])=>iso(b)===d).map(([a,b])=>clock(a%day)+' – '+clock(b%day)).join(' · ')||'No sleep recorded':
        'Walking in '+(FarmLife.names[FarmLife.role]||FarmLife.profile.name)+'’s world';
      for(const b of chart.children)b.setAttribute('aria-pressed',String(b.dataset.yh===d));
    }
    dates.forEach(d=>{
      const v=value(d),b=button(chart,'',d,()=>detail(d));
      b.setAttribute('aria-label',d+' · '+amount(v));
      const c=node(b,'canvas');c.width=8;c.height=18;
      const {rect:r}=FarmArt.brush(c.getContext('2d')),n=v?Math.max(1,Math.round(18*v/cap)):0;
      r(0,17,8,1,'#779698');if(n)r(0,18-n,8,n,night?'#c79cf0':'#8ee4a9');
      node(b,'span',d.slice(-2));
    });
    detail(date);
    if(!real)return;
    function save(entry){
      const d=entry.day||date,old=saved.find(r=>r.day===d);
      const row={day:d,steps:entry.steps??old?.steps??null,sleepMinutes:entry.sleepMinutes??old?.sleepMinutes??null,
        sleepEstimatedIncomplete:entry.sleepMinutes!=null?!!entry.sleepEstimatedIncomplete:!!old?.sleepEstimatedIncomplete};
      if(keepPrivate('health',[row,...saved.filter(r=>r.day!==d)].slice(0,365)))health(realm,part);
    }
    button(root,'Preview device data','read',e=>physical(root,e.currentTarget,'health',[],v=>{FarmNavigation.push();health(realm,part,v);}));
    button(root,'Enter by hand','manual',()=>{
      const form=panel('Real life · Health');
      line(form,'Only values you save stay on this device. Leave a box blank to keep its previous value.','yh-sub');
      const d=input(form,'day','date','Date',date);d.max=date;
      const steps=input(form,'steps','number','Steps','',1000000);
      const mins=input(form,'sleep','number','Minutes asleep','',1440);
      button(form,'Save on this device','save',()=>{
        if(!d.value||!d.validity.valid||!steps.validity.valid||!mins.validity.valid||(!steps.value&&!mins.value))
          return toast('Check the date and enter steps or minutes asleep.');
        save({day:d.value,steps:steps.value===''?null:+steps.value,sleepMinutes:mins.value===''?null:+mins.value});
      });
      button(form,'Cancel','cancel',()=>health(realm,part));
    });
    if(saved.length)button(root,'Clear saved readings','clear',()=>{
      const confirm=panel('Clear these readings?');
      line(confirm,'Remove saved readings from this character’s phone. Your device health app stays untouched.');
      button(confirm,'Clear','confirm',()=>{if(keepPrivate('health',[]))health(realm,part);});
      button(confirm,'Cancel','cancel',()=>health(realm,part));
    });
  }
  const base=n=>n<2?String(n):'10<sub>'+n+'</sub>';
  const ten=(h,m)=>base(h)+' · '+base(m);
  function alarm(realm='game',edit=-1,message='',removed){
    const real=realm==='real',root=page('alarm',realm,r=>alarm(r));
    const list=alarms(),prior=real?null:list[edit],initial=prior?.at??420;
    line(root,'Ten Is Time','yh-title');
    if(message)line(root,message,'yh-good');
    if(removed)button(root,'Undo delete','undo',()=>{
      const current=alarms();
      current.splice(removed.index,0,removed.alarm);
      set('yhwhAlarms',current);alarm();
    });
    if(real)for(const a of window.FarmPhysical?.browserAlarms?.()||[]){
      const b=button(root,'Cancel · '+a.time+' · '+(a.label||'Alarm'),'cancel-'+a.id,()=>{
        FarmPhysical.cancel(a.id);b.remove();
      });
    }
    if(!real&&edit<0)list.forEach((a,i)=>{
      const row=line(root,'','yh-row');
      button(row,clock(a.at)+' · '+(a.label||'Alarm'),'edit'+i,()=>{FarmNavigation.push();alarm('game',i);});
      button(row,a.on?'On':'Off','switch'+i,()=>{
        a.on=!a.on;delete a.snooze;
        set('yhwhAlarms',list);alarm();
      },a.on);
    });
    const digits=line(root,'','yh-big'),plain=line(root,'','yh-sub');
    const fields=line(root,'','yh-row');
    const hour=input(fields,'hour','number','Hour base',Math.floor(initial/60),23);
    const minute=input(fields,'minute','number','Minute base',initial%60,59);
    const label=input(root,'label','text','Label',prior?.label||'',40);
    function update(){
      const ok=[hour,minute].every(e=>e.value!==''&&e.validity.valid);
      digits.innerHTML=ok?ten(+hour.value,+minute.value):'– · –';
      const at=+hour.value*60+ +minute.value;
      plain.textContent=ok?clock(at)+(real?' · Device time':' · Game time'):'Use hours 0–23 and minutes 0–59';
      return ok?at:null;
    }
    hour.oninput=minute.oninput=update;update();
    const note=window.FarmPhysical?.native?.()
      ?'Uses this device’s alarm controls or notifications.'
      :'Rings once in this tab. Leave it open and keep sound on. Background tabs may ring late. Reloading cancels it.';
    line(root,real?note:'Rings daily as the game clock passes this hour. Use 0 and 1 as written.','yh-sub');
    button(root,real?'Set a real alarm':prior?'Save changes':'Add game alarm','set',e=>{
      const at=update();if(at==null)return;
      const name=label.value.trim();
      if(real)return physical(root,e.currentTarget,'alarm',[at,name],r=>alarm('real',-1,r.message));
      if(prior)list.splice(edit,1);
      list.push({at,label:name,on:true});
      set('yhwhAlarms',list.sort((a,b)=>a.at-b.at));
      alarm('game',-1,'Game alarm set for '+clock(at));
    });
    if(prior){
      button(root,'Delete game alarm','remove',()=>{
        list.splice(edit,1);set('yhwhAlarms',list);
        alarm('game',-1,'Deleted '+clock(prior.at)+' alarm.',{index:edit,alarm:prior});
      });
      button(root,'Cancel','cancel',()=>FarmNavigation.pop()||alarm());
    }
  }
  document.addEventListener('yhwh-ring',e=>modal.querySelector('[data-yh="cancel-'+Number(e.detail)+'"]')?.remove());

  function forecast(city,t,load=true){
    const s={...FarmClimate.forecast(city,t,load)};
    const cloud=FarmWeather.cloud?.();
    s.shadow=cloud&&(FarmTowns.cityFor(cloud)||FarmTowns.key)===city.id;
    if(city.id==='santabarbara'){
      if(FarmIVHistory.marker(t)==='Eclipse')s.scene='Eclipse';
      else if(FarmIVHistory.clouds(t))s.scene=FarmIVHistory.storm(t)?'Rain':'Overcast';
    }
    if(s.shadow&&s.scene!=='Eclipse')s.scene='A big dark cloud';
    if(city.id==='london'){
      const {area,player}=FarmGame.inspect();
      if(FarmClimate.cityRain(area,player))s.scene='City of London · perpetual downpour';
    }
    return s;
  }
  // WMO codes used by the Open-Meteo Forecast API.
  function condition(code){
    if(!Number.isFinite(code))return 'Conditions unavailable';
    if(code<=3)return ['Clear','Mostly clear','Partly cloudy','Overcast'][code];
    if(code<=48)return 'Fog';
    if(code<=57)return code>=56?'Freezing drizzle':'Drizzle';
    if(code<=67)return code>=66?'Freezing rain':'Rain';
    if(code<=77)return 'Snow';
    if(code<=82)return 'Rain showers';
    if(code<=86)return 'Snow showers';
    return 'Thunderstorm';
  }
  let stopWeather;
  function weather(realm='game',selected,removed){
    stopWeather?.();
    const root=page('weather',realm,r=>weather(r));
    const real=realm==='real';
    let unit=get('yhwhCelsius')?'°C':'°F';
    const temp=v=>Number.isFinite(v)?Math.round(unit==='°F'?v*9/5+32:v)+unit:'–';
    const unitLabel=()=>unit+(unit==='°F'?' · mph':' · km/h')+' · Change units';
    const units=button(root,unitLabel(),'unit',()=>{set('yhwhCelsius',unit==='°F');weather(realm,selected);});
    const panel=root;
    function show(s,root=panel,night=false){
      const unknown=s.kind==='unknown',sky=s.scene||s.sky||condition(s.code);
      if(!unknown||s.scene)picture(root,s.shadow||sky==='Eclipse'?'cloud':/snow|sleet/i.test(sky)?'snow':
        /rain|shower|storm|drizzle|downpour/i.test(sky)?'rain':/overcast|cloud|fog/i.test(sky)?'overcast':
        night?'night':'sun');
      line(root,s.name,'yh-title');
      if(s.scene)line(root,'In game · '+s.scene,'yh-good');
      if(unknown){
        line(root,s.source,s.scene?'yh-sub':'yh-good yh-sub');
        return;
      }
      line(root,temp(s.temp)+' · '+(s.sky||condition(s.code)),s.scene?'yh-sub':'yh-good');
      const details=[Number.isFinite(s.high)?'High '+temp(s.high)+' · Low '+temp(s.low):s.source];
      if(Number.isFinite(s.wind))details.push(unit==='°F'?Math.round(s.wind/1.609344)+' mph':Math.round(s.wind)+' km/h');
      line(root,details.filter(Boolean).join(' · '),'yh-sub');
      if(s.source&&Number.isFinite(s.high))line(root,s.source,'yh-sub');
    }
    if(!real){
      let here=FarmTowns.key,city=FarmTowns.all.find(c=>c.id===selected)||FarmTowns.here();
      const heading=line(root,''),date=line(root,'','yh-sub');
      heading.setAttribute('role','status');
      const retry=button(root,'Try again','retry',()=>{
        FarmClimate.retry(city.id);
        update();
      });
      const grid=line(root,'','yh-list'),rows=new Map(),visible=new Set();
      for(const c of [...FarmTowns.all].sort((a,b)=>a.name.localeCompare(b.name))){
        const b=button(grid,c.name,'city-'+c.id,()=>{
          if(c===city)return;
          FarmNavigation.push();weather(realm,c.id);
        },c===city);
        rows.set(c.id,{c,b,detail:node(b,'small','')});
      }
      line(root,'NOAA station reports and MET Norway forecasts (CC BY 4.0). Dates outside the forecast use seasonal estimates.','yh-sub');
      function paint({c,b,detail},t,load){
        const s=forecast(c,t,load);
        const summary=s.kind==='unknown'?(s.pending?'Checking…':'Unavailable'):temp(s.temp)+' · '+s.sky;
        detail.textContent=(c.id===here?'Here · ':'')+summary;
        b.setAttribute('aria-pressed',String(c===city));
        if(c!==city)return;
        heading.replaceChildren();
        show(s,heading,t.night);
        retry.hidden=s.kind!=='unknown'||!!s.pending;
      }
      function update(e){
        if(!alive(root))return stop();
        const t=FarmDay.time();
        date.textContent='Game weather · '+iso(stamp(t))+' · '+t.label;
        if(here!==FarmTowns.key){
          here=FarmTowns.key;city=FarmTowns.here();selected=undefined;
        }else if(e?.type==='weather-report'){
          // Never let a late result from a previously viewed town take over.
          const row=rows.get(e.detail);
          if(row)paint(row,t,false);
          return;
        }
        if(grid.firstChild!==rows.get(here).b)grid.prepend(rows.get(here).b);
        for(const row of rows.values())paint(row,t,row.c===city||visible.has(row.b));
      }
      let timer,observer;
      function stop(){
        clearInterval(timer);observer?.disconnect();visible.clear();
        window.removeEventListener('weather-report',update);
        window.removeEventListener('online',update);
        document.removeEventListener('visibilitychange',update);
        if(stopWeather===stop)stopWeather=null;
      }
      function watch(){
        stopWeather?.();stopWeather=stop;
        unit=get('yhwhCelsius')?'°C':'°F';units.textContent=unitLabel();
        window.addEventListener('weather-report',update);
        window.addEventListener('online',update);
        document.addEventListener('visibilitychange',update);
        timer=setInterval(update,60000);
        update();
        // Fetch other towns only as their rows scroll into view.
        if(!window.IntersectionObserver)return;
        observer=new IntersectionObserver(entries=>{
          if(!alive(root))return stop();
          for(const {target,isIntersecting} of entries){
            if(!isIntersecting){visible.delete(target);continue;}
            visible.add(target);
            paint(rows.get(target.dataset.yh.slice(5)),FarmDay.time(),true);
          }
        },{root:grid});
        for(const {b} of rows.values())observer.observe(b);
      }
      root.closest('form').addEventListener('farm-resume',watch);
      watch();
      return;
    }
    const saved=readPrivate('places');
    if(removed)button(root,'Undo remove · '+removed.place.name,'undo',()=>{
      const places=readPrivate('places');
      places.splice(removed.index,0,removed.place);
      if(keepPrivate('places',places))weather('real');
    });
    function fetchAt(b,args){
      physical(root,b,'weather',[args],v=>{
        if(!Number.isFinite(v?.temp))throw Error('No reading returned for that place.');
        weather('real',{...v,name:args.name||v.name,here:!!args.here,at:Date.now()});
      });
    }
    if(selected){
      show(selected);
      line(root,(selected.here?'Current location · ':'')+new Date(selected.at).toLocaleString(),'yh-sub');
      const index=saved.findIndex(p=>p.lat===selected.lat&&p.lon===selected.lon);
      if(!selected.here&&Number.isFinite(selected.lat)&&Number.isFinite(selected.lon)){
        button(root,index<0?'Save this place':'Update saved report','keep',()=>{
          const places=saved.filter((_,i)=>i!==index);
          if(keepPrivate('places',[selected,...places]))weather('real');
        });
      }
      if(index>=0&&!selected.here)button(root,'Remove saved place','remove',()=>{
        if(keepPrivate('places',saved.filter((_,i)=>i!==index)))weather('real',null,{index,place:saved[index]});
      });
    }
    line(root,'Searches and approximate coordinates go to Open-Meteo. Only places you save stay on this device.','yh-sub');
    button(root,'Use my current location','here',e=>fetchAt(e.currentTarget,{here:true}));
    const query=input(root,'place','text','City or postal code');
    const search=button(root,'Look up weather','lookup',e=>{
      const place=query.value.trim();
      if(!place)return toast('Enter a city or postal code.');
      fetchAt(e.currentTarget,{place});
    });
    query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();search.click();}};
    if(saved.length){
      line(root,'Saved reports','yh-title');
      for(const s of saved){
        const b=button(root,s.name+' · '+temp(s.temp),'saved',()=>{FarmNavigation.push();weather('real',s);});
        node(b,'small',new Date(s.at).toLocaleString());
      }
    }
    if(selected&&!selected.here)button(root,'Refresh this place','refresh',
      e=>fetchAt(e.currentTarget,{lat:selected.lat,lon:selected.lon,name:selected.name}));
    line(root,'Weather by Open-Meteo (open-meteo.com) · Place names by GeoNames · CC BY 4.0','yh-sub');
  }

  function files(realm='game',folder='/'){
    const root=page('files',realm,r=>files(r));
    if(realm==='real'){
      line(root,'Read a file from this device. Nothing is uploaded or copied into the game.','yh-sub');
      const view=line(root);
      FarmNavigation.onBack(()=>{if(!view.childElementCount)return false;view.replaceChildren();return true;},root);
      button(root,'Choose a file','pick',e=>physical(root,e.currentTarget,'files',[],file=>{
        if(!file)return;
        view.replaceChildren();
        line(view,file.name,'yh-title');
        line(view,(file.type||'File')+(Number.isFinite(file.size)?' · '+file.size.toLocaleString()+' bytes':''),'yh-sub');
        if(typeof file.text==='string')node(view,'pre',file.text,'yh-paper');
        else line(view,'No text preview for this file.');
      }));
      return;
    }
    const disk=FarmDesk.handset();
    if(!disk.dirs.includes(folder))folder='/';
    const leaf=path=>path.slice(path.lastIndexOf('/')+1);
    const up=path=>path.slice(0,path.lastIndexOf('/'))||'/';
    line(root,folder,'yh-title');
    const toolbar=line(root,'','yh-row');
    const at=get('yhwhAt','/');
    function browse(path){
      if(path===folder||!disk.dirs.includes(path))return;
      FarmNavigation.push();files('game',path);
    }
    button(toolbar,'Go @','go-at',()=>browse(at));
    button(toolbar,'Up','up',()=>browse(up(folder)));
    button(toolbar,'~','root',()=>browse('/'));
    button(toolbar,'Set @','set-at',()=>{set('yhwhAt',folder);files('game',folder);});
    line(root,'@ '+(disk.dirs.includes(at)?at:'/'),'yh-sub');
    function edit(path,dir){
      const fresh=!path,pane=panel(dir?'Folder':fresh?'File':leaf(path));
      const readonly=path&&disk.check(path);
      const name=fresh?input(pane,'name','text',folder==='/'?'/':folder+'/', '',36):null;
      if(path)line(pane,path,'yh-sub');
      let area;
      if(!dir){
        area=node(pane,'textarea');area.setAttribute('aria-label','Game file contents');
        area.rows=8;area.value=path?disk.docs[path]:'';area.maxLength=2400;area.readOnly=!!readonly;
      }
      if(readonly)line(pane,readonly,'yh-sub');
      else button(pane,'Save in game','save',()=>{
        const v=name?.value.trim();
        if(fresh&&(!v||v==='.'||v==='..'||v.includes('/')))return toast('Choose a file or folder name.');
        const target=path||(folder==='/'?'/':folder+'/')+v;
        if(fresh&&Object.hasOwn(disk.docs,target))return toast('A file already has that name.');
        const error=disk.save(target,dir?undefined:area.value);
        if(error)return toast(error);
        files('game',folder);
      });
      button(pane,'‹ Folder','back',()=>FarmNavigation.pop()||files('game',folder));
    }
    const section=line(root,'','yh-row');
    button(section,'+ File','file',()=>edit(null,false));
    button(section,'+ Folder','folder',()=>edit(null,true));
    const names=disk.list(folder);
    if(!names.length)line(root,'This folder is empty.','yh-sub');
    const list=line(root,'','yh-list');
    for(const path of names){
      const dir=disk.dirs.includes(path);
      button(list,(dir?'▸ ':'')+leaf(path)+(dir?'/':''),path,()=>dir?browse(path):edit(path,false));
    }
    line(root,'The same files as the laptop.','yh-sub');
  }
  return {open,allowed,step,sleep};
})();

