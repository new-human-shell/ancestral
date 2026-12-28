/* A wind-up shutter, the click of tiny paws and a pair of sliding
   formants. Optional, synthesized locally, with no voice samples. */
'use strict';
window.FarmPawSound=(()=>{
  const S=FarmPawState;
  let engine,bus,live=[];
  function quiet(){
    if(!engine)return;
    const now=engine.currentTime;
    for(const {v,o} of live){
      try{
        v.cancelScheduledValues(now);
        v.setTargetAtTime(.00001,now,.006);
        o.stop(now+.024);
      }catch{}
    }
    live=[];
  }
  function begin(){
    if(!S.read().sound||document.hidden)return false;
    const C=window.AudioContext||window.webkitAudioContext;
    if(!C)return false;
    if(!engine||engine.state==='closed'){
      engine=new C();bus=engine.createGain();bus.connect(engine.destination);
    }
    if(engine.state!=='running')engine.resume()?.catch?.(()=>{});
    bus.gain.value=FarmLife.get('score',{}).quiet ? .38 : .76;
    live=live.filter(x=>x.until>engine.currentTime);
    if(live.length>42)quiet();
    return true;
  }
  function blip(shape,pitches,volume,duration,delay=0,attack=.012){
    const at=engine.currentTime+.009+delay,end=at+duration;
    const o=engine.createOscillator(),gain=engine.createGain(),v=gain.gain;
    o.type=shape;
    o.frequency.setValueAtTime(pitches[0],at);
    for(let i=1;i<pitches.length;i++)o.frequency.exponentialRampToValueAtTime(pitches[i],at+duration*i/(pitches.length-1));
    v.setValueAtTime(.00001,at);
    v.exponentialRampToValueAtTime(volume,at+attack);
    v.exponentialRampToValueAtTime(.00001,end);
    o.connect(gain);gain.connect(bus);
    o.start(at);o.stop(end+.016);live.push({v,o,until:end+.02});
  }
  const ring=(n,t=0)=>{
    for(const [m,v,l] of [[1,.033,.52],[2.004,.015,.22],[3.89,.008,.12]])
      blip('sine',[n*m,n*m*.998],v,l,t,.004);
  };
  function cue(kind,pitch=0){
    try{
      if(!begin())return;
      const root=220*2**(pitch/12);
      if(kind==='m'){
        const voice=[300,395,525,531,502,433,327,295].map(v=>v*root/220);
        blip('triangle',voice,.049,.43,0,.087);
        blip('sine',voice.map(v=>v*1.993),.015,.35,.024,.106);
        blip('sine',voice.map(v=>v*2.988),.009,.32,.018,.067);
      }else if(kind==='win'||kind==='secret'){
        const notes=kind==='win'?[0,7,14,16]:[12,16,19,26];
        notes.forEach((n,i)=>ring(root*2**(n/12),i*.087));
        window.FarmScore?.duck?.(670);
      }else if(kind==='w'){
        for(let i=0;i<5;i++){
          blip('sine',[101,73],.017,.066,i*.039,.009);
          blip('triangle',[54,46],.017,.056,i*.039,.004);
        }
      }else if(kind==='undo'){
        blip('sine',[580,316,173],.039,.14);
        blip('triangle',[1130,827,360],.008,.13,.021);
      }else if(kind==='p')ring(root*1.498);
      else if(kind==='u'||kind==='d'){
        const a=kind==='u'?[180,260,355]:[370,200,110];
        blip('sine',a,.034,.15);blip('triangle',a.map(v=>v*2.2),.011,.091,.027);
      }else{
        for(let i=0;i<2;i++)blip('sine',[260+i*104,82],.033,.054,i*.058,.003);
      }
    }catch{quiet();}
  }
  function enable(on){
    const s=S.read();s.sound=!!on;S.write(s);
    if(on)cue('m');
    else quiet();
  }
  document.addEventListener?.('visibilitychange',()=>{if(document.hidden)quiet();});
  return {cue,quiet,enable};
})();
