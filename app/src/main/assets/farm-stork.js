/* A fictional storyline in this player's saved farm. Real-life journals
   never instantiate it. The TV link has no query string or form data. */
'use strict';
window.FarmStork=(()=>{
  const day=86400000;
  const shift=(date,n)=>new Date(Date.parse(date)+n*day).toISOString().slice(0,10);
  function gameDate(){
    const t=FarmDay.time();
    return new Date(Date.UTC(t.year+FarmYears.age()-3,t.month,t.day)).toISOString().slice(0,10);
  }
  const asPlayer=()=>FarmLife.profile?.invited?FarmLife.profile.id.slice(8):FarmLife.role;
  const token='ancestral.family-device.v1',slot='ancestral.flowers.local.v1';
  // The server only draws once, on mutual acceptance. Schedule discoveries
  // against the selected player's local game calendar, never their device log.
  function receive({me,arrivals=[],peers=[]}){
    if(!me||!localStorage.getItem(token))return false;
    const prior=JSON.parse(localStorage.getItem(slot)||'{}');
    if(!me.enabled){localStorage.removeItem(slot);return false;}
    const cache=prior.id===me.id?prior:{id:me.id,as:me.as,seen:[],visits:[],offers:{}};
    const before=cache.visits.length,now=gameDate();
    const offers={};
    for(const {pending:p} of peers)if(p?.carrier===me.id)offers[p.id]=cache.offers[p.id]||now;
    for(const a of arrivals){
      if(cache.seen.includes(a.id))continue;
      const date=cache.offers[a.id]||shift(now,-Math.max(0,Math.floor((Date.now()-a.at)/day)));
      cache.visits.push({id:a.id,date,partner:a.partner});
      cache.seen.push(a.id);
    }
    cache.offers=offers;
    localStorage.setItem(slot,JSON.stringify(cache));
    return before!==cache.visits.length;
  }
  function sync(current,refresh){
    if(!localStorage.getItem(token)||!localStorage.getItem(slot))return;
    FarmTrust.api('trust-vows').then(packet=>{
      if(current()&&receive(packet))refresh();
    }).catch(e=>{if(current()&&e.code===403)localStorage.removeItem(slot);});
  }
  function calendar(actor,today,last,length){
    if(actor!==asPlayer()||!localStorage.getItem(token))return;
    const data=JSON.parse(localStorage.getItem(slot)||'{}');
    if(data.as!==actor)return;
    const eligible=data.visits.filter(v=>v.date<=today&&(!last||last<=v.date)).sort((a,b)=>a.date.localeCompare(b.date));
    if(!eligible.length)return;
    const first=eligible[0].date;
    const interval=length*day;
    const due=last?shift(last,length*(1+Math.floor((Date.parse(first)-Date.parse(last))/interval))):shift(first,length);
    return {due,first,days:(Date.parse(today)-Date.parse(due))/day,
      names:[...new Set(eligible.filter(v=>v.date<=due).map(v=>v.partner))]};
  }
  function retire(actor,today){
    const data=JSON.parse(localStorage.getItem(slot)||'{}');
    if(actor!==asPlayer()||actor!==data.as)return;
    data.visits=data.visits.filter(v=>v.date>today);
    localStorage.setItem(slot,JSON.stringify(data));
  }
  function envelope(root,opened){
    const canvas=document.createElement('canvas');canvas.width=84;canvas.height=20;
    canvas.setAttribute('aria-hidden','true');root.append(canvas);
    const {rect:r,poly:p}=FarmArt.brush(canvas.getContext('2d'));
    r(29,5,26,15,'#1c1b32');r(30,6,24,13,'#ffcc80');
    if(opened){
      p([[30,6],[42,0],[54,6]],'#e59468');r(33,1,18,12,'#fff0be');
      r(36,4,12,1,'#824960');r(36,6,9,1,'#824960');
    }
    p([[30,6],[42,14],[54,6],[54,19],[30,19]],'#f7bc70');
    p([[30,19],[42,11],[54,19]],'#ffe197');
    if(!opened)p([[30,6],[42,15],[54,6]],'#fff2c1');
    r(39,11,6,4,'#b83855');r(40,10,4,6,'#d44d57');r(40,11,2,1,'#ffaea1');
    for(const x of [14,24,60,70]){
      const y=x%4?6:13;
      r(x-2,y,5,1,'#f7be7b');r(x,y-2,1,5,'#fff9d9');
    }
  }
  function show({root,today,late,last,cycleLength,actor,current,button,line,input,refresh}){
    const owner=FarmLife.names[actor]||FarmLife.profile.name,key='stork.'+actor,prior=FarmLife.get(key)||{};
    const save=value=>{if(current()&&root.isConnected&&FarmLife.merge({[key]:value}))refresh();};
    const elapsed=start=>Math.floor((Date.parse(today)-Date.parse(start))/86400000);
    // A jump back in time can't overwrite a pregnancy later in this save.
    if(prior.started>today||prior.date>today)return false;
    const visit=calendar(actor,today,last,cycleLength);
    const reveal=visit&&visit.days>=7;
    const active=!!prior.started||reveal,missed=visit?visit.days>0:late>0&&prior.dismissed!==last;
    const story=prior.started||prior.period===last?{...prior}:{};
    if(visit&&visit.days>0&&!prior.started){
      if(story.arrival!==visit.first){
        story.arrival=visit.first;
        story.names=[...new Set([...(Array.isArray(story.names)?story.names:[]),...visit.names])];
      }
      if(reveal)story.started=visit.first;
    }
    const candidates=Array.isArray(story.names)?story.names.filter(n=>typeof n==='string'&&n.trim()):[];
    const card=line(root,'','yh-stork');
    const action=(name,id,fn)=>button(card,name,id,fn);
    const sub=text=>line(card,text,'yh-sub');
    const title=text=>line(card,text,'yh-title');
    const field=label=>input(card,'father','text',label,'',54);
    const clean=n=>n.trim().replace(/\s+/g,' ');
    function confirm(){
      card.replaceChildren();
      title('Start a family on this farm?');
      sub(owner+' will be pregnant in this game only. Real life will carry on as scheduled.');
      const partner=field('Other parent · optional');
      if(FarmLife.role&&FarmLife.role!==actor&&candidates.length===0)partner.value=FarmLife.names[FarmLife.role];
      action('Start game pregnancy','confirm-pregnant',()=>{
        const name=clean(partner.value),names=[...candidates];
        if(name&&!names.some(n=>n.toLowerCase()===name.toLowerCase()))names.push(name);
        save({period:last,started:today,date:today,names});
      });
      action('Cancel','cancel-stork',refresh);
    }
    if(!missed&&!active){
      if(prior.baby)line(card,'Welcome, '+prior.baby+'! · '+prior.date,'yh-good');
      if(visit&&!last)sub('Next game period expected '+visit.due+'.');
      action('Have a baby in Ancestral','pregnant',confirm);
      return false;
    }
    if(active){
      const age=elapsed(story.started);
      title(owner+' is pregnant · Game day '+(age+1));
      sub(age<266?'Stork delivery in '+(266-age)+' game days. Signature required.':'The stork is at the gate. It has been ringing the wrong doorbell.');
      if(age>=266){
        const baby=input(card,'baby','text','Baby’s name','',54);
        action('Welcome the baby','welcome',()=>{
          const name=clean(baby.value);
          if(!name)return toast('Give the baby a name.');
          retire(actor,today);save({baby:name,date:today,dismissed:last});
        });
      }
    }else{
      title('Who got you pregnant?');
      sub(visit?'Missed game period · '+visit.due+'. The stork will check back in '+(7-visit.days)+' days.':'Or did you just forget to log it? The stork would like a head count.');
      action('Start a game pregnancy','pregnant',confirm);
    }
    line(card,'Possible fathers · Game only','yh-caption');
    candidates.forEach((name,i)=>{
      const row=line(card,'','yh-row');
      line(row,name);
      button(row,'Remove','remove-father-'+i,()=>save({...story,period:last,date:today,
        names:candidates.filter((_,j)=>j!==i),result:null})).setAttribute('aria-label','Remove '+name);
    });
    const who=field('Add a possible father');
    function add(){
      const name=clean(who.value);
      if(!name)return toast('Enter a name first.');
      if(candidates.some(n=>n.toLowerCase()===name.toLowerCase()))return toast('Already on the list.');
      save({...story,period:last,date:today,names:[...candidates,name],result:null});
    }
    who.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();add();}};
    action('Add name','add-father',add);
    if(candidates.length>1){
      envelope(card,!!story.result);
      if(story.result&&candidates.includes(story.result)){
        title('The envelope says… '+story.result+'!');
        sub('The pixel studio has spoken. The stork refuses to comment.');
      }else{
        sub('One high chair. '+candidates.length+' folding chairs. We’re going to need a studio.');
        action('Open the envelope · random game result','envelope',()=>{
          save({...story,period:last,date:today,result:candidates[Math.floor(Math.random()*candidates.length)]});
          FarmDevices.sound([0,3,7,null,12]);
        }).className='yh-envelope';
      }
      action('Maury · Official show page ↗','maury',()=>{
        if(window.AncestralNative?.openMaury)AncestralNative.openMaury();
        else window.open('https://titansoftalk.com/maury/','_blank','noopener,noreferrer');
      });
      sub('Casting ended. Reruns are still on. No names leave the farm.');
    }
    if(!active)action('Just late · dismiss','dismiss-stork',()=>{retire(actor,today);save({dismissed:last,date:today});});
    else action('Reset pregnancy story','reset-stork',()=>{
      card.replaceChildren();title('Remove this game pregnancy and the list of names?');
      action('Reset story','confirm-reset',()=>{retire(actor,today);save({dismissed:last,date:today});});
      action('Cancel','cancel-stork',refresh);
    });
    return active;
  }
  return {show,receive,sync,asPlayer};
})();
