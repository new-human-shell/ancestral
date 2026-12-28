/* After the Oh. The whole cabinet, including the washing machine and the
   vowel on the tape, is made from numbers. No audio files or microphone.
   Synthesize a few notes once, then play the little strips forward,
   backward or at another speed. All channels share one PCM clock. */
'use strict';
window.FarmHomeMusic=(()=>{
  const rate=22050,tau=2*Math.PI,bank=new Map();
  const scale=[0,2,4,5,7,9,11,12],letters=['D','E','F♯','G','A','B','C♯','D↑'];
  const label=n=>n==null?'–':letters[scale.indexOf(n)]||['D','D♯','E','F','F♯','G','G♯','A','A♯','B','C','C♯'][((n%12)+12)%12];
  const home=[4,7,null,12,null,null,11,null];
  // Intervals from D4. Values are converted to the room's key in FarmScore.
  const chime=[0,4,7,9,12];
  const voices={
    ivory:[0,.005,.52,[1,.38,.24,.086,.044,.03]],
    guitar:[-12,.007,.52,[1,.4,.12,.2,.084,.046,.012]],
    reed:[0,.055,1.55,[1,.36,.13,.058,.025]],
    bow:[0,.096,2.52,[1,.35,.31,.12,.063,.044]],
    floor:[-24,.008,.43,[1,.52,.19,.086,.08,.034]],
    tin:[12,.003,.19,[1,.055,.012,.14,.025]],
    bell:[12,.005,.63,[1,.11,.24,.021,.1]],
    cup:[12,.002,.21,[1,.025,.51,.064,.013,.025]],
    knock:[0,.002,.064,[1,.4,.19,.045,.15]],
    felt:[0,.013,.63,[1,.114,.025,.006]],
    radio:[0,.018,.35,[.61,.81,.05,.31,.068,.12]],
    oh:[-12,.032,.44,[.65,1,.78,.47,.24,.084,.036,.021,.04,.071,.04,.018]],
    motor:[-24,.046,2.9,[]],
    swish:[0,.002,.091,[]]
  };
  function sample(voice){
    if(bank.has(voice))return bank.get(voice);
    const [root,rise,fall,overtones]=voices[voice],f=440*2**((62+root-69)/12);
    const duration=voice==='motor'?3.45:Math.min(4,.15+fall*6);
    const data=new Float32Array(Math.ceil(rate*duration));
    const struck=['knock','tin','cup','bell'].includes(voice);
    const bowed=voice==='bow'||voice==='reed';
    let seed=41853,prev=0,peak=.0001;
    for(let j=0;j<data.length;j++){
      const t=j/rate,p=t*tau;
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const n=seed/2147483648-1;
      let v=0;
      if(voice==='motor'){
        const drum=p*(f*1.38-10.2*t),shake=.39+Math.sin(p*(3.4-.5*t))*.09;
        v=shake*(Math.sin(drum)+.34*Math.cos(2.024*drum))+.12*n;
      }else if(voice==='swish')v=n-prev;
      else{
        const wobble=bowed?.014*Math.sin(p*4.7):voice==='oh'?.21*Math.sin(p*2.46):0;
        const phase=(p*f+tau*wobble)+(voice==='knock'?6*(1-Math.exp(-t*60)):0);
        for(let k=0;k<overtones.length;k++){
          const h=k+1,ratio=struck&&k?[1,1.52,2.672,3.77,5.58,6.22][k]:h;
          const a=phase*ratio;
          const partial=Math.sin(a)+(bowed?.32*Math.sin(a+p*.84)+.42*Math.sin(a-p*.79):
            voice==='ivory'?.26*Math.sin(a+p*1.21):0);
          v+=partial*overtones[k]*Math.exp(-k*t*(bowed?.13:1.78));
        }
        if(voice==='radio')v=Math.tanh(v*1.51)*(.93+.07*Math.sin(p*37));
        if(voice==='oh')v=(v+.12*n)*(.84+.16*Math.sin(p*4.11));
        if(voice==='knock'||voice==='guitar')v+=.35*n*Math.exp(-80*t);
        if(voice==='reed')v+=n*.037;
      }
      prev=n;
      const env=Math.min(1,t/rise)*Math.exp(-Math.max(0,t-rise)/fall)*Math.min(1,(duration-t)/.04);
      data[j]=v*env;peak=Math.max(peak,Math.abs(data[j]));
    }
    for(let j=0;j<data.length;j++)data[j]/=peak;
    const wave={root,data};bank.set(voice,wave);return wave;
  }
  const piece=(span=8,unit=.255,label='')=>({span,unit,label,notes:[]});
  function put(q,at,n,voice='ivory',length=1,level=.23,lane=0,speed=1,flip=false){
    if(!Number.isFinite(n))return;
    q.notes.push({at,n,voice,length,level,lane,speed,flip});
  }
  function line(q,notes,voice='ivory',start=0,step=1,level=.22,lane=0,shift=0,hold=1.3){
    notes.forEach((n,i)=>{
      if(n!=null)put(q,start+step*i,n+shift,voice,step*hold,level,lane);
    });
    return q;
  }
  function phrase(notes,voice='ivory',speed=.255){
    return line(piece(notes.length,speed),notes,voice);
  }
  function render(q){
    const len=Math.floor(rate*(q.span*q.unit+.44));
    const channels=[new Float32Array(len),new Float32Array(len)];
    for(const v of q.notes){
      const {data,root}=sample(v.voice),rateOfPlay=v.speed*2**((v.n-root)/12);
      const start=Math.max(0,Math.round(v.at*q.unit*rate));
      const length=Math.min(Math.floor(v.length*q.unit*rate),Math.floor((data.length-1)/rateOfPlay),len-start);
      const left=v.level*Math.sqrt((1-v.lane)/2),right=v.level*Math.sqrt((1+v.lane)/2);
      const fade=Math.max(1,Math.min(length*.16,.033*rate));
      for(let j=0;j<length;j++){
        const pos=rateOfPlay*(v.flip?length-1-j:j),base=Math.floor(pos),fraction=pos-base;
        const a=(data[base]+(data[base+1]-data[base])*fraction)*Math.min(1,j/19,(length-j)/fade,
          v.flip?j/fade:1);
        channels[0][start+j]+=a*left;channels[1][start+j]+=a*right;
      }
    }
    // The left wall is a little closer to the players. Keep short echoes
    // inside the same take so stopping the turntable also stops the room.
    const delays=[Math.floor(.091*rate),Math.floor(.173*rate)];
    let peak=0;
    for(let i=0;i<len;i++)for(let j=0;j<2;j++){
      const delay=delays[j];
      let y=channels[j][i];
      if(i>=delay)y+=.143*channels[1-j][i-delay];
      y*=Math.min(1,(len-i)/(.17*rate));
      channels[j][i]=y;peak=Math.max(peak,Math.abs(y));
    }
    if(peak>.64)for(const c of channels)for(let i=0;i<len;i++)c[i]*=.64/peak;
    return {rate,channels,length:len};
  }
  // A first click is enough to audition a note even with background music
  // off. Muted and unavailable audio still have the whole visible score.
  let audio=null,current=null;
  const inGame=()=>!document.hidden&&FarmGame.isOpen()&&!FarmGame.inspect().time.lightsOut;
  const now=p=>p.source&&audio.state==='running'?(audio.currentTime-p.start):((performance.now()-p.wall)/1000);
  function position(root){
    if(!current||current.root!==root)return -1;
    return Math.max(0,Math.min(current.q.span-.001,now(current)/current.q.unit));
  }
  function stop(){
    const p=current;if(!p)return;
    current=null;clearTimeout(p.timer);p.watch.disconnect();
    if(p.source){
      const t=audio.currentTime;
      p.gain.gain.setValueAtTime(p.gain.gain.value,t);
      p.gain.gain.linearRampToValueAtTime(0,t+.015);
      try{p.source.stop(t+.017);}catch{}
      setTimeout(()=>{
        p.source.disconnect();p.gain.disconnect();
        if(!current?.source&&audio.state==='running')audio.suspend().catch(()=>{});
      },67);
    }
    p.onBeat?.(-1,false);p.onStop?.();
  }
  function play(root,q,{silent=false,onBeat=null,onStop=null,external=false}={}){
    stop();
    if(!root.isConnected||!modal.open||!inGame())return false;
    const p={root,q,onBeat,onStop,n:-1,source:null};
    if(!silent){
      try{
        audio??=new (window.AudioContext||window.webkitAudioContext)();
        audio.resume().catch(()=>{});
        const score=render(q),buf=audio.createBuffer(2,score.length,rate);
        for(let j=0;j<2;j++)buf.getChannelData(j).set(score.channels[j]);
        const src=audio.createBufferSource(),gain=audio.createGain();
        src.buffer=buf;gain.gain.value=FarmScore.inspect().quiet?.4:.82;
        src.connect(gain);gain.connect(audio.destination);
        p.start=audio.currentTime+.024;p.gain=gain;src.start(p.start);p.source=src;
        if(external)FarmScore.duck(Math.ceil(q.span*q.unit*1000));
      }catch{}
    }
    p.wall=performance.now();current=p;
    function check(){
      if(!root.isConnected||!modal.open||document.hidden){stop();return false;}
      return true;
    }
    p.watch=new MutationObserver(check);
    p.watch.observe(modal,{attributes:true,attributeFilter:['open'],childList:true,subtree:true});
    const tick=()=>{
      if(current!==p||!check())return;
      const t=now(p);
      if(t>=q.span*q.unit+.28||!FarmGame.isOpen())return stop();
      const n=Math.floor(position(root));
      if(n!==p.n){
        if(!inGame())return stop();
        p.n=n;onBeat?.(n,!!p.source);
      }
      if(current===p)p.timer=setTimeout(tick,29);
    };
    tick();
    return true;
  }
  const leave=()=>{if(document.hidden)stop();};
  if(typeof document!=='undefined'){
    document.addEventListener('visibilitychange',leave);
    window.addEventListener('pagehide',stop);
  }

  function wash(cells,oh=true){
    const q=piece(8,.312,'The last spin');
    put(q,0,-24,'motor',6.21,.14,-.31);
    for(const [k,v] of cells.entries())if(v){
      put(q,k,-5-k*.6,'knock',.6,.33,.08);
      put(q,k+.047,0,'swish',.8,.15,-.48);
    }
    if(oh){
      put(q,5.83,4,'cup',.71,.14,.45);
      put(q,6.2,-1,'oh',1.67,.26,.39);
    }
    return q;
  }
  const nameFor=(n)=>n==null?'rest':label(n);
  const sounding=steps=>steps.filter(n=>n!=null);
  function four(steps){
    const row=sounding(steps);
    return Array.from({length:4},(_,i)=>row[i%row.length]);
  }
  function tape(q,notes,{speed=1,start=0,flip=false},voice='ivory',at=0,pulse=.5){
    const ticks=2/speed;
    for(let i=0;i<4;i++){
      const n=notes[flip?3-i:i];
      put(q,at+pulse*(start+i*ticks),n,voice,pulse*ticks*.96,.26,.26,speed,flip);
    }
    return q;
  }
  function spools(notes,transform){
    const q=piece(16,.165,'The answer on the reel');
    for(let i=0;i<16;i+=4)put(q,i,-12,'knock',1,.13,-.3);
    return tape(q,notes,transform,'ivory',0,1);
  }
  const chords=[
    ['D',0,[0,4,7]],['B minor',9,[9,12,16]],['G',5,[5,9,12]],['A7',7,[7,11,14,17]],['E minor',2,[2,5,9]]
  ];
  const fits=(k,v)=>chords[k][2].some(n=>(n-v)%12===0);
  function chord(q,k,at,len=2,level=.23){
    const [,bass,tones]=chords[k];
    put(q,at,bass-24,'floor',len*1.04,level,-.12);
    tones.forEach((n,i)=>put(q,at+.1+i*.075,n-12,'guitar',len*1.13,level*.48,i%2?.55:-.47));
  }
  function jingle(q,radio,start=0){
    const times=radio.long?[0,2.83,4.08,7.25]:[.75,2.25,4.33,7.25];
    const carrier=radio.row.map(n=>chime[n]);
    for(let i=0;i<4;i++){
      const t=start+times[i];
      put(q,t,carrier[i],'radio',Math.min(1.6,(times[i+1]??8)-times[i]),.21,.11);
      put(q,t+.25,12+carrier[i],'tin',.78,.116,.47);
    }
  }
  function backing(radio,keys){
    const q=piece(8,.257,'The radio through the wall');
    jingle(q,radio);keys.forEach((k,i)=>chord(q,k,i*2));return q;
  }
  const members=[
    {id:'luna',name:'Luna at five',voice:'tin',move:'She takes the shape you played, turns it around and reaches for one more high note.'},
    {id:'mei',name:'Mei',voice:'reed',move:'She lengthens two notes across the gaps, so each singer has time to breathe.'},
    {id:'ramya',name:'Ramya',voice:'guitar',move:'She waits for the rests in your line. A guitar plays in the spaces between words.'},
    {id:'mark',name:'Mark',voice:'ivory',move:'He keeps the offbeat and answers your leaps with little steps the other way.'},
    {id:'ari',name:'Ari',voice:'bell',move:'Ari uses the rhythm the children punched into the roll. Her last note is always a bell.'}
  ];
  const rhythm=(s,id)=>id==='mark'?s.school?.tab||'10110101':id==='ari'?s.school?.roll||'01100110':'';
  const mod=(n,m)=>(n%m+m)%m;
  // The partner studies the contour, rests and cadence of the actual
  // recorded line. Dynamic programming finds a singable path through
  // chord tones, with each partner making different choices on the way.
  function answer(s,steps,who=0,variation=0,keys=[0,1,2,3]){
    const id=members[who].id,notes=four(steps),pool=[-5,-3,-1,0,2,4,5,7,9,11,12,14,16,17,19];
    const pulse=rhythm(s,id),mark=variation%4;
    const aims=[4,7,-3,0,9],target=aims[who]+[0,2,-3,5][mark];
    const played=steps.map((v,j)=>{
      if(pulse)return pulse[j]==='1';
      if(id==='ramya')return v==null;
      if(id==='mei')return j===1||j===4||j===7;
      return steps[7-j]!=null||j===7;
    });
    if(!played.some(Boolean))played[7]=true;
    const idx=played.flatMap((yes,j)=>yes?[j]:[]);
    let candidates=[{path:[],price:0,tail:target}];
    for(let k=0;k<idx.length;k++){
      const j=idx[k],base=notes[mod((id==='luna'?3-k:k)+mark,4)],prev=notes[mod((id==='luna'?4-k:k-1)+mark,4)];
      const interval=(id==='mark'?-1:1)*(base-prev);
      const allowed=pool.filter(n=>fits(keys[Math.floor(j/2)],n));
      candidates=allowed.map(n=>{
        let best;
        for(const c of candidates){
          const delta=n-c.tail;
          const clash=steps[j]!=null&&steps[j]===n;
          const repeat=k>0&&c.tail===n;
          const price=c.price+
            Math.abs(n-target)*.69+Math.max(0,Math.abs(delta)-5)*1.85+
            (clash?4:0)+(repeat?3.1:0)+(k?Math.abs(delta-interval)*.81:0)+
            (id==='luna'&&k===idx.length-1?-n*.72:0)+
            (id==='mei'&&k===0?Math.abs(n-base)*1.24:0);
          if(!best||price<best.price)best={path:[...c.path,n],price,tail:n};
        }
        return best;
      });
    }
    const best=candidates.reduce((a,b)=>a.price<b.price?a:b);
    return played.map((v,j)=>v?best.path[idx.indexOf(j)]:null);
  }
  function duet(s,lead,who,variation,keys=[0,1,2,3],mode='both',tempo=.265,timbre='ivory'){
    const q=piece(8,tempo,'On the edge of the table'),reply=answer(s,lead,who,variation,keys);
    if(mode==='both')keys.forEach((k,i)=>chord(q,k,2*i,2,.19));
    if(mode!=='reply')line(q,lead,timbre,0,1,.24,-.55,0,1.41);
    if(mode!=='lead')line(q,reply,members[who].voice,0,1,.21,.56,0,who===1?2.7:1.46);
    return {...q,reply};
  }

  // Eight short movements with a common lead-in. Their tempo, bass line,
  // featured instrument and the last bar are set at the kitchen table.
  const scenes=['The first room','Your lead','At five','The school reel','Radio Room B',
    'The other chair','A roomful of people','The last bar'];
  function suite(s,take){
    const {lead,who=1,variation=0,timbre='ivory',tempo=.298,ending=0}=take;
    const q=piece(64,tempo,take.title),guest=members[who].voice;
    const keys=s.bass?.chosen||[0,1,2,3];
    const pass=(j,k,volume=.2)=>{
      k.forEach((v,i)=>chord(q,v,j+2*i,2,volume));
    };
    const respond=(notes,j,v=variation,level=.2,k=keys)=>{
      const reply=answer(s,notes,who,v,k);
      line(q,reply,guest,j,1,level,.55,0,who===1?2.67:1.43);
      return reply;
    };
    put(q,0,-24,'motor',6.13,.082,-.37);
    [0,1,3,6].forEach((i,u)=>{
      put(q,i,-7-u*1.9,'knock',.7,.24,-.1);
      put(q,i+.1,home[i]+12,'cup',1.45,.145,.16);
    });
    put(q,6.21,-1,'oh',1.33,.14,.37);
    line(q,s.air.steps,timbre,8,1,.246,-.48,0,1.77);
    put(q,8,-12,'felt',5,.24,-.6);
    put(q,12,-17,'bow',4,.13,.3);
    const young=s.young?.steps||answer(s,lead,0,variation);
    line(q,young,'tin',16,1,.21,.44,0,1.43);pass(16,[0,0,2,3],.16);
    line(q,s.air.steps,'felt',16,1,.145,-.55,-12,1.7);
    if(s.school)tape(q,s.school.notes,s.school.reel,'ivory',24);
    else line(q,four(lead),'guitar',24,2,.26,.39,-12,1.18);
    const pulses=s.school?.roll||'10100110';
    for(let k=0;k<8;k++){
      const hit=pulses[k]==='1';
      put(q,24+k,hit?12+chime[k%4]:-12,hit?'bell':'knock',1,.112,-.4);
    }
    put(q,24,-24,'floor',4,.23);put(q,28,-17,'floor',4,.215);
    if(s.bass)jingle(q,s.bass.radio,32);
    else line(q,four(lead),'radio',32,2,.22,.15,0,1.12);
    pass(32,keys);
    respond(lead,40);
    line(q,lead,timbre,40,1,.232,-.52,0,1.63);
    pass(40,keys,.15);
    const big=[2,1,4,3];
    pass(48,big,.204);
    line(q,lead,timbre,48,1,.257,-.56,0,1.49);
    respond(lead,48,variation+1,.185,big);
    for(let i=0;i<8;i++){
      put(q,48+i,i%2?12:-12,i%2?'swish':'knock',.56,.087,i%2?.29:-.29);
      if(i%2===0)put(q,48+i,big[i/2]===3?2:0,'bow',2.22,.115,-.15);
    }
    put(q,56,-12,'bow',5,.16,.22);
    put(q,56,-24,'floor',6,.165,0);
    line(q,s.air.steps,'felt',56,1,.27,-.3,0,1.69);
    if(ending===1)put(q,63,12,'bell',1.9,.18,.5);
    if(ending===2)put(q,63,-1,'oh',1.56,.17,.4);
    return q;
  }
  return {rate,scale,letters,label,nameFor,home,chime,voices: Object.keys(voices),piece,put,line,phrase,
    wash,spools,tape,chords,fits,jingle,backing,members,answer,duet,four,sounding,suite,scenes,render,
    play,stop,position,playing:root=>current?.root===root};
})();
