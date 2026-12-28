/* The workshop is quiet by default. Pitch, phase and onset come from
   what the player built. Nothing is recorded. All notes have visual twins. */
'use strict';
window.FarmMeasureSound=(()=>{
  const S=FarmMeasureState,M=FarmMeasureMachines;
  const timbres=[
    [[1,.050,.12],[1.52,.012,.055],[3.7,.009,.04]],       // clogs
    [[1,.042,.23],[2,.008,.11],[4.21,.009,.08]],         // spokes
    [[1,.048,.19],[2.02,.009,.1],[3.9,.011,.06]],        // plates
    [[1,.075,.74],[2,.023,.34],[3,.012,.16],[4,.005,.09]],
    [[1,.047,.24],[2,.014,.17],[3,.008,.1]],             // keys
    [[1,.049,.52],[2.21,.008,.2],[3.5,.004,.15]],        // water
    [[1,.035,.37],[2.44,.011,.15],[4.72,.005,.088]]      // brass
  ];
  const calls=[[0,7,12],[7,4,7],[4,7,9],[0,4,7,12],[2,5,9],[5,9,14],[12,7,4,0]];
  const scale=[0,2,4,5,7,9,12,14,16];
  const freq=n=>180*2**(n/12);
  let engine=null,bus=null;
  let pending=[];
  const room=()=>{
    if(!engine||engine.state==='closed'){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return false;
      engine=new Audio();bus=engine.createGain();
      bus.gain.value=.73;bus.connect(engine.destination);
    }
    if(engine.state!=='running')engine.resume()?.catch?.(()=>{});
    return true;
  };
  function stop(){
    if(!engine)return;
    const n=engine.currentTime;
    for(const part of pending){
      const v=part.g.gain;
      try{
        v.cancelScheduledValues(n);
        v.setTargetAtTime(.00001,n,.009);part.osc.stop(n+.035);
      }catch{}
    }
    pending=[];
  }
  function enable(value=true){
    const s=S.read();
    if(!value)stop();
    s.sound=!!value;S.write(s);
  }
  function play(i,tones,dt=.155,force=false){
    if(force)enable(true);
    if(!S.read().sound||!tones.length||document.hidden)return;
    try{
      if(!room())return;
      stop();
      const t=engine.currentTime+.022;
      bus.gain.value=FarmLife.get('score',{}).quiet ? .34 : .73;
      window.FarmScore?.duck?.(Math.max(500,tones.length*dt*1000));
      tones.forEach((v,n)=>{
        if(!Number.isFinite(v)||v<=0)return;
        const at=t+n*dt;
        for(const [multiple,volume,span] of timbres[i]){
          const osc=engine.createOscillator(),g=engine.createGain();
          osc.type='sine';
          const f=multiple*v;
          osc.frequency.setValueAtTime(f,at);
          if(i===5)osc.frequency.exponentialRampToValueAtTime(f*1.32,at+span);
          if(i===0)osc.frequency.exponentialRampToValueAtTime(f*.53,at+span);
          g.gain.setValueAtTime(.00001,at);g.gain.exponentialRampToValueAtTime(volume,at+.004);
          g.gain.exponentialRampToValueAtTime(.00001,at+span);
          osc.connect(g);g.connect(bus);osc.start(at);osc.stop(at+span+.02);
          pending.push({osc,g});
        }
      });
    }catch{stop();}
  }
  function key(i,n=0){
    const notes=[0,-5,7,0,4,12,-9];
    play(i,[freq(notes[i]+scale[((n%scale.length)+scale.length)%scale.length])]);
  }
  function call(i,force=false,glyph=S.read().learn[i]?.glyph??0){
    const motif=calls[i].slice();
    if(glyph===1)motif.reverse();
    if(glyph===2)motif.splice(1,0,null);
    play(i,motif.map(v=>v==null?null:freq(v)),.137,force);
  }
  const harp=(lengths,speed=.285,force=false)=>play(3,lengths.map(v=>v?M.hz(v):null),speed,force);
  function chorus(force=false){
    const s=S.read(),p=[];
    for(const [i,t] of S.tools.entries()){
      const second=s.jobs[t.pair[1]],first=s.jobs[t.pair[0]];
      if(!first&&!second)continue;
      const n=[0,4,7,9,5,2,0][i];
      p.push(freq(n),first?.choice===0?freq(n+7):null,second?freq(n+(second.choice===1?12:4)):null);
    }
    play(3,p.length?p:[180,270,360],.136,force);
  }
  document.addEventListener?.('visibilitychange',()=>{if(document.hidden)stop();});
  return {enable,play,stop,key,call,harp,chorus,freq};
})();
