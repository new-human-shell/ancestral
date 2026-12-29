/* Jarrod’s two machines share one pattern per player. Four bars on the
   existing local sampler. No recorded music or network access. */
'use strict';
window.FarmJarrodStudio=(()=>{
  const lanes=['Kick','Snare','Hats','Bass'];
  const initial=[0x0401,0x1010,0x5555,0x4989];
  const back=['Put it down',()=>closeModal(),'done'];
  const data=()=>{
    const d=FarmLife.get('jarrodMusic',{});
    return {bits:initial.map((v,i)=>Number.isInteger(d?.bits?.[i])?d.bits[i]&65535:v),
      tempo:[160,172,184].includes(d?.tempo)?d.tempo:172};
  };
  // Open D minor, B-flat, F, C. Pitches are semitones from D4.
  const chords=[[-12,-5,0,3],[-16,-9,-4,0,3],[-21,-14,-9,-5,-2,3],[-14,-10,-7,-2,2]];
  function strum(q,c,at,level=.19,up=false){
    const notes=chords[c];
    notes.forEach((pitch,i)=>FarmHomeMusic.put(q,at+(up?notes.length-1-i:i)*.088,pitch,'guitar',up?1.6:4.7,level,-.32));
  }
  function mix({bits,tempo},band){
    const m=FarmHomeMusic,q=m.piece(64,15/tempo,'Computer room');
    for(let n=0;n<64;n++){
      const i=n%16,bar=n>>4,on=k=>bits[k]&(1<<i);
      if(on(0)){
        m.put(q,n,-29,'knock',2.2,.62);
        m.put(q,n,-31,'floor',1.25,.35);
      }
      if(on(1)){
        m.put(q,n,-9,'knock',1.25,.38);
        m.put(q,n,1,'swish',1.36,.52,.12);
      }
      if(on(2))m.put(q,n,11,'swish',i===14?1.28:.45,i%4===2?.22:.11,.35);
      if(on(3)){
        const pitch=[-24,-28,-33,-26][bar]+(i>=12?7:0);
        const span=i<12?2.6:1.7;
        m.put(q,n,pitch,'floor',span,.4);
        m.put(q,n,pitch+12,'reed',span,.15,.13);
      }
      if(band&&[0,6,10,14].includes(i))strum(q,bar,n,i?.11:.17,i===6||i===14);
    }
    return q;
  }
  function guitar(){
    const {show,text}=FarmPage;
    const root=show('Jarrod’s guitar',text('A pick is wedged between two strings. The set list from band practice is still taped to the amp.')+
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0" aria-label="Chords" role="group"></div>',[
        ['Play with the band',()=>tracker(true,true),'band'],
        ['Put it back',()=>closeModal(),'done']
      ]);
    const pads=root.querySelector('[aria-label="Chords"]');
    ['Dm','B♭','F','C'].forEach((label,c)=>{
      const key=document.createElement('button');
      key.type='button';key.textContent=label;
      key.style.cssText='min-height:46px;font-size:22px;color:#fff1ca;background:#564154;touch-action:manipulation';
      key.onclick=()=>{
        const m=FarmHomeMusic,q=m.piece(6,.14);
        strum(q,c,0,.26);
        m.play(root,q,{external:true,onBeat:n=>key.style.background=n<0?'#564154':'#19615a'});
      };
      pads.append(key);
    });
  }
  function tracker(band=false,start=false){
    const m=FarmHomeMusic,d=data();
    const root=FarmPage.show('Drum & bass','<div class="jarrod-mix" style="background:#242139;color:#ffe9ac;padding:9px;border:2px solid #583629"></div>',[back]);
    const rack=root.querySelector('.jarrod-mix');
    function row(label,cols){
      const el=document.createElement('div');
      el.setAttribute('role','group');el.setAttribute('aria-label',label);
      el.style.cssText='display:grid;gap:4px;margin-bottom:6px;grid-template-columns:repeat('+cols+',minmax(0,1fr))';
      rack.append(el);return el;
    }
    function key(parent,label,fn){
      const el=document.createElement('button');
      el.type='button';el.textContent=label;el.onclick=fn;
      el.style.cssText='color:#fff2ce;background:#4e4461;padding:3px 1px;min-height:44px;font:600 14px system-ui;border:1px solid #908199;border-radius:4px;touch-action:manipulation';
      parent.append(el);return el;
    }
    function toggle(el,on){
      el.setAttribute('aria-pressed',String(on));
      el.style.background=on?'#ffc963':'#4e4461';el.style.color=on?'#292235':'#fff2ce';
    }
    let lane=0;
    const transport=row('Playback',3),play=key(transport,'Play',()=>m.playing(root)?m.stop():listen());
    const tempo=key(transport,d.tempo+' bpm',()=>{
      d.tempo=d.tempo===184?160:d.tempo+12;tempo.textContent=d.tempo+' bpm';save();
    });
    const amp=key(transport,'Guitar',()=>{band=!band;toggle(amp,band);if(m.playing(root))listen();});
    toggle(amp,band);
    const tracks=row('Edit an instrument',4);
    const tabs=lanes.map((label,i)=>key(tracks,label,()=>{lane=i;render();}));
    const grid=row('Sixteen steps',4);
    const pads=Array.from({length:16},(_,i)=>key(grid,String(i+1),()=>{d.bits[lane]^=1<<i;save();render();}));
    const edit=row('Edit pattern',2);
    key(edit,'Clear row',()=>{d.bits[lane]=0;save();render();});
    key(edit,'Restore row',()=>{d.bits[lane]=initial[lane];save();render();});
    const caption=document.createElement('div');
    caption.style.cssText='font:14px/1.25 system-ui;text-align:center;color:#fce4c1';
    caption.textContent='Four beats to a bar. Tap a step to change it.';
    rack.append(caption);
    function render(){
      tabs.forEach((tab,i)=>toggle(tab,i===lane));
      pads.forEach((pad,i)=>{
        const on=!!(d.bits[lane]&(1<<i));
        toggle(pad,on);
        pad.setAttribute('aria-label',lanes[lane]+', step '+(i+1));
        pad.textContent=(on?'● ':'')+(i+1);
      });
    }
    function save(){
      FarmLife.set('jarrodMusic',d);
      if(m.playing(root))m.stop();
      caption.textContent='Saved. Play to hear the new pattern.';
    }
    function listen(){
      const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const started=m.play(root,mix(d,band),{external:true,onBeat(n,audio){
        pads.forEach((pad,i)=>pad.style.boxShadow=n>=0&&i===n%16&&!reduced?'inset 0 0 0 3px #20cdbc':'');
        if(n>=0&&n%16===0)caption.textContent='Bar '+(1+(n>>4))+' of 4'+(audio?'':' · Silent');
      },onStop(){
        play.textContent='Play';caption.textContent='Four beats to a bar. Tap a step to change it.';
      }});
      if(started)play.textContent='Stop';
      else caption.textContent='Audio is off. You can still edit the pattern.';
    }
    render();if(start)listen();
  }
  return {guitar,tracker};
})();
