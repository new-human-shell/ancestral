/* The bin run. The wheels play the paving under them. No samples,
   microphone, real recordings, timers outside the game, or shared scores. */
'use strict';
window.FarmMidnightAlley=(()=>{
  const G=()=>FarmMidnight,A=()=>FarmMidnightArt;
  const surfaces=['Brick','Grate','Rain','Stone','Tile','Leaves','Lid','Bell'];
  const names=['The little slope','Morning papers','Bell by the gate','Rain on the roof',
    'The back of the bakery','Dry leaves','Two different wheels','The late bus'];
  const pitch=[0,2,4,7,9,12,14,16];
  function enabled(){
    const s=window.FarmScore?.inspect?.();
    return s?.enabled&&s.playing&&!document.hidden;
  }
  const caption=()=>enabled()?'Made from little sounds in the shop':'Turn on game sound';
  const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  let audio=null,buffer=null,reaper=0,phrase=0;
  function context(){
    if(!enabled())return null;
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
    try{
      if(!audio||audio.state==='closed'){
        audio=new C();buffer=null;
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      clearTimeout(reaper);
      reaper=setTimeout(()=>{
        const here=audio;audio=null;buffer=null;
        if(here&&here.state!=='closed')here.close().catch(()=>{});
      },22500);
      return audio;
    }catch{return null;}
  }
  function sound(key,n=0,soft=1){
    const ac=context();if(!ac)return;
    const t=ac.currentTime+.008;
    const volume=(FarmScore.inspect().quiet ? .32 : .87)*soft;
    function strike(freq,length,amp,wait=0,kind='sine',drop=1){
      const v=ac.createOscillator(),g=ac.createGain(),start=t+wait;
      v.type=kind;v.frequency.setValueAtTime(freq,start);
      if(drop!==1)v.frequency.exponentialRampToValueAtTime(freq*drop,start+length*.68);
      g.gain.setValueAtTime(.0001,start);
      g.gain.exponentialRampToValueAtTime(Math.max(.00011,amp*volume),start+.006);
      g.gain.exponentialRampToValueAtTime(.0001,start+length);
      v.connect(g);g.connect(ac.destination);v.start(start);v.stop(start+length+.01);
    }
    function scrape(hz,duration,strength,delay=0){
      if(!buffer){
        buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*.55),ac.sampleRate);
        const data=buffer.getChannelData(0);
        for(let j=0;j<data.length;j++)data[j]=(FarmArt.noise(j,827)%2049-1024)/1024;
      }
      const src=ac.createBufferSource(),eq=ac.createBiquadFilter(),gain=ac.createGain(),start=t+delay;
      src.buffer=buffer;eq.type='bandpass';eq.frequency.value=hz;eq.Q.value=1.3;
      src.connect(eq);eq.connect(gain);gain.connect(ac.destination);
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(Math.max(.00011,strength*volume),start+.011);
      gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
      src.start(start);src.stop(start+duration);
    }
    const i=(n%8+8)%8,hz=293.665*2**(pitch[i]/12);
    if(key==='door'){
      strike(880,.48,.037);strike(1761,.29,.014);strike(1174.66,.58,.029,.105);
    }else if(key==='paper'||key==='bag'){
      scrape(1730,.115,.12);scrape(2650,.17,.095,.057);
      if(key==='bag'){strike(134,.095,.047,.064,'triangle',.62);scrape(530,.16,.13,.08);}
    }else if(key==='click'||key==='dial'){
      strike(key==='dial'?hz:240,.067,.047,0,'triangle',.83);scrape(2600,.054,.095,.023);
    }else if(key==='coin'){
      strike(hz*2,.24,.029);strike(hz*3.42,.115,.011);strike(hz*1.5,.22,.016,.057);
    }else if(key==='crate'){
      strike(hz/3,.18,.085,0,'sine',.53);strike(114,.18,.052,.07,'triangle',.73);scrape(340,.18,.11);
    }else if(key==='wheel'){
      // Front and rear axles pass the join separately.
      const pair=(f,len,amp,type='sine',drop=.99)=>{
        strike(f,len,amp,0,type,drop);strike(f,len,.61*amp,.093,type,drop);
      };
      if(i===0){pair(hz*.5,.15,.079,'triangle',.68);scrape(710,.11,.095);}
      if(i===1){pair(hz,.25,.055,'triangle');strike(hz*2.08,.13,.021,.043);}
      if(i===2){scrape(1570,.25,.17);strike(hz,.13,.046,.046,'sine',1.46);}
      if(i===3){pair(hz,.13,.046);strike(hz*.5,.15,.052,.14);}
      if(i===4){pair(hz,.29,.038);strike(1174,.18,.015,.08);}
      if(i===5){scrape(2640,.23,.15);scrape(1260,.17,.09,.088);strike(hz/2,.24,.05);}
      if(i===6){pair(hz,.27,.039,'triangle');strike(hz*1.84,.16,.012);}
      if(i===7){strike(hz,.47,.041);strike(hz*1.5,.35,.022,.043);strike(hz*.5,.4,.025,.11);}
    }else{strike(hz,.27,.043);strike(hz*2,.15,.011,.018);}
  }
  // A new play gesture, a closed page, the mute switch and an
  // interrupted background app all stop the previous phrase.
  function sequence(rows,step=267,onbeat=null){
    if(!enabled())FarmScore.listenHere();
    const parent=document.querySelector('dialog[open] .md-page');
    const id=++phrase;
    if(!parent)return;
    const tick=i=>{
      if(id!==phrase||!parent.isConnected||!parent.closest('dialog')?.open||!enabled())return;
      const events=rows[i];if(onbeat)onbeat(i);
      for(const [key,n,level] of events)sound(key,n,level);
      if(i+1<rows.length)setTimeout(()=>tick(i+1),step);
    };
    tick(0);
  }
  const rhythm=q=>sequence(q.map((v,i)=>v?[['tap',[0,2,4,1,3,2,4,5][i]]]:[['paper',i,.19]]),260);
  const mix=q=>sequence([['door',0],['crate',1],['tap',2]].map(([type,i])=>[[type,i,q[i]*.25]]),325);
  const gift=i=>sequence([[['wheel',i]],[['tap',(i+2)%8]]]);
  const shelf=()=>sequence([0,1,2,3,5,4,6,7].map(i=>[['wheel',i],['tap',i,.34]]));
  const records=()=>FarmLife.get('record',null)?.pattern;
  function reprise(){
    const s=G().read(),played=tones(s.path?.course??0,s.path?.lane||'10123212');
    const row=[0,2,4,2,3,4,2,null,4,3,4,5,4,2,0,null];
    sequence(row.map((v,j)=>{
      const hits=v===null?[]:[['tap',v,.79]];
      if(j%2===0)hits.push(['wheel',played[j>>1],.8]);
      if(j===3)hits.push(['paper',0,.46]);
      if(j===9)hits.push(['click',0,.6]);
      if(j===15)hits.push(['door',2,.83]);
      return hits;
    }),268);
  }

  // A route is eight lanes, never pointer coordinates or timing data.
  // Verify a known safe line while laying down cones and stars. Alternate
  // paths through the three pools of light are just as good.
  const paths=['10123212','21210012','12321101','11012232','21001123','12332210','11011232','21232101'];
  const stars=[1,4,7],startLane=1;
  const random=(n,k)=>FarmArt.noise(n,k)>>>0;
  const surface=(c,j,l)=>(j*3+random(c*31+j,l+917)+l)%8;
  const best=(c,j)=>Number(paths[c][j]);
  function cones(c,j){
    if(j===0||j===7||(c<2&&j%2))return [];
    let k=random(c+16,j+711)%4;
    if(k===best(c,j))k=(k+1)%4;
    return [k];
  }
  function allowed(c,lane){
    const j=lane.length,last=j?Number(lane[j-1]):startLane;
    return [0,1,2,3].filter(k=>Math.abs(last-k)<=1&&!cones(c,j).includes(k));
  }
  const tones=(c,lane)=>Array.from(lane,(v,j)=>surface(c,j,Number(v)));
  const points=(c,lane)=>stars.filter(j=>lane[j]!==undefined&&Number(lane[j])===best(c,j)).length;
  const line=(c,lane)=>tones(c,lane).map(k=>surfaces[k]).join(' · ');
  const valid=(c,lane)=>typeof lane==='string'&&/^[0-3]{0,8}$/.test(lane)&&
    Array.from(lane).every((v,j)=>allowed(c,lane.slice(0,j)).includes(Number(v)));
  function towards(c,lane){
    let highest=-1,choice;
    for(const k of allowed(c,lane)){
      let next=lane+k;
      while(next.length<8){
        const wish=best(c,next.length);
        next+=allowed(c,next).sort((u,v)=>Math.abs(u-wish)-Math.abs(v-wish))[0];
      }
      const score=points(c,next)*100-Math.abs(k-best(c,lane.length));
      if(score>highest||choice===undefined){choice=k;highest=score;}
    }
    return choice;
  }
  function eachCourse(){
    const s=G().read();
    return names.map((title,c)=>[title,()=>start(c),'road'+c,
      s.tracks?.[c]!==undefined?'Lights · '+(s.best?.[c]||0)+' / 3':'A fresh run']);
  }

  // A strip of street bends into four lanes on the hill. Scuffs in
  // the paving line up with those on the handle of the player's bin.
  const sky=[
    ['#26203f','#514174','#ae6982','#f3966e'],
    ['#555286','#967397','#e8a289','#ffde89'],
    ['#26243e','#444a7a','#5978a0','#f3956e'],
    ['#1c203b','#2b4063','#456688','#7da494'],
    ['#483660','#b95d72','#ffa562','#ffe3ab'],
    ['#25223f','#58415a','#bc6e59','#ffd378'],
    ['#1b2744','#385176','#646a91','#e49897'],
    ['#172240','#263762','#364f73','#9d7391']
  ];
  const dark='#17192d',pale='#fff4c5',lemon='#ffd76e',pink='#e65a51',mint='#a3e0ca';
  const colors=['#ac524a','#556589','#427fa5','#646378','#258574','#966545','#72547d','#965b54'];
  const spot=(i,l)=>{
    const y=Math.round(29+79/(1+.392*i)),width=Math.round(y*.392);
    return [Math.round(112+(l-1.5)*width),y,width];
  };
  function glint(a,x,y,r=3,c=pale){
    a.r(x-r,y,r*2+1,1,c);a.r(x,y-r,1,r*2+1,c);a.r(x-1,y-1,3,3,c);
  }
  function cart(a,x,y,j,t){
    const {box:b,r,e,line}=a;
    e(x,y,16,4,'#151b38aa');
    const bump=(j%2===0?0:1)*Math.sin(Math.PI*t)*2;
    y=Math.round(y-2-bump);
    for(const i of [-1,1]){
      b(x+9*i-2,y-6,5,9,dark,dark);r(x+9*i-1,y-5,3,2,'#72829f');
      r(x+10*i-1,y-24,3,15,dark);
    }
    b(x-11,y-21,23,21,'#384778',dark,'#6f9ec6');
    r(x-9,y-18,18,15,'#456198');r(x-8,y-16,2,12,'#769fc7');
    b(x-13,y-24,27,7,'#337aaf',dark,'#92d6d9');r(x-11,y-20,22,2,'#4690c7');
    b(x-8,y-15,16,9,pale,dark,lemon);
    a.text(x,y-13,'24','#925057');
    line(x-15,y-23,x-12,y-21,dark,2);line(x+15,y-23,x+12,y-21,dark,2);
    b(x-16,y-26,33,4,'#9da7b0',dark,pale);
  }
  function board(a,n,c,lane,aim,t=0,guide=false){
    const {r,e,line,box:b,f}=a,step=lane.length,at=step?Number(lane.at(-1)):startLane;
    a.fade(0,36,sky[c]);
    e(154,12,8,8,'#ffdb6b2f');e(154,12,6,6,pale);
    if(c!==4)e(151,10,5,5,sky[c][1]);
    for(let i=0;i<42;i++)r(random(c,i+11)%224,random(i,11)%14,1,1,pale);
    for(let i=0;i<24;i++){
      const x=i*10-4,y=15+random(c,i+625)%14;
      r(x,y,10,35-y,i%3?'#323052':'#3d3861');
      r(x+4,y-3,1,5,dark);
      for(let l=0;l<4;l++)if(random(i+102,l)%2)r(x+1+(l%2)*4,y+3+(l>>1)*5,2,2,l%2?mint:lemon);
    }
    r(0,34,224,114,'#3b354b');
    f([[93,33],[131,33],[242,132],[-18,132]],'#6c6380');
    f([[94,33],[130,33],[219,132],[4,132]],'#212540');
    for(const sign of [-1,1]){
      const sx=sign>0?224:0;
      for(let i=0;i<4;i++){
        const x=112+sign*(28+i*22),y=37+i*18;
        r(sign>0?x:x-30,19-i*5,30,y-19+i*5,i%2?'#292840':'#403854');
        r(sign>0?x-2:x-31,18-i*5,33,3,dark);
        for(let j=0;j<=i;j++){
          const x0=x+sign*4-(sign<0?11:0),y0=23-i*4+j*17;
          b(x0,y0,11,12,(i+j)%3?'#8a666b':'#332649',dark,'#eaaa78');
          r(x0+3,y0+3,5,6,(i+j)%3?lemon:mint);
          r(x0+5,y0+2,1,8,'#61475b');
        }
      }
      for(let i=3;i>=0;i--){
        const m=i*2-(step%2)-t;
        if(m<-.55)continue;
        const [,y,w]=spot(m,0);
        const x=112+sign*(2*w+6),h=35-i*6;
        r(x-1,y-h,2,h,dark);e(x,y-h,5,5,'#ffd66c28');e(x,y-h,2,2,lemon);r(x,y-h-1,1,2,pale);
        e(x,y,4,1,'#2a1d36');
      }
      if(c===3||c===7)for(let j=0;j<10;j++){
        const x=sx-sign*(random(51,j)%46),y=(n*4+random(j,3))%103;
        line(x,y,x-2,y+4,'#a8cbe178');
      }
    }
    for(let i=12;i>=0;i--){
      const h=i-t,row=step+i-1;
      const [,y,w]=spot(h,0),[,v]=spot(h+1,0),[,,u]=spot(h+.5,0);
      for(let l=0;l<4;l++){
        const [x]=spot(h+.5,l),z=Math.round((v+y)/2),j=h+.5;
        const [x0]=spot(h,l),[x1]=spot(h+1,l);
        const k=surface(c,row,l),real=row>=0&&row<8;
        const left=x0-w/2,upper=x1-(spot(h+1,l)[2])/2;
        f([[upper+1,v],[2*x1-upper-1,v],[2*x0-left-1,y-1],[left+1,y-1]],!real?'#474762':colors[k]);
        if(!real||i>6)continue;
        const coal='#18182e66',lucent='#fff6d493';
        const d=Math.round(u/3);
        if(k===0){r(x-d,z,d*2,1,coal);r(x-3,z-3,1,3,coal);r(x+2,z,1,3,coal);}
        if(k===1)for(let v=-1;v<2;v++)r(x-d+2,z+v*2,2*d-4,1,dark);
        if(k===2){e(x,z,d,2,'#65a6c9');r(x-4,z-1,5,1,pale);r(x+1,z+2,6,1,lucent);}
        if(k===3){r(x-d+1,z-2,d,1,lucent);r(x,z+2,d-1,1,coal);}
        if(k===4){r(x-d,z,d*2,1,coal);r(x,z-3,1,6,coal);}
        if(k===5){e(x-3,z-1,3,1,lemon);e(x+3,z+1,2,1,pink);}
        if(k===6){e(x,z,d-2,3,coal);e(x,z,d-3,2,'#b8939a');r(x-2,z,4,1,dark);}
        if(k===7){e(x,z,3,2,lemon);r(x-1,z-3,3,3,lemon);r(x,z+2,1,1,dark);}
        if(i<1)continue;
        if(cones(c,row).includes(l)){
          const p=i===1?5:4;
          e(x,z+1,p,1,dark);f([[x-p,z],[x,z-2*p],[x+p,z]],'#f26848');r(x-2,z-4,5,2,pale);
        }else if(stars.includes(row)&&l===best(c,row)){
          e(x,z,Math.max(4,d-1),Math.max(3,z-v),'#ffdf6d7f');e(x,z-2,4,4,lemon);glint(a,x,z-2,3+(n>>1)%2);
        }
        if(i===1&&l===aim){
          line(left+2,y-2,2*x0-left-2,y-2,guide?mint:pale,2);r(x-2,v-2,5,2,pale);
        }
      }
    }
    if(step===8){
      r(26,70,172,4,dark);r(27,70,170,1,pale);
      for(let i=0;i<29;i++)r(27+i*6,73,4,6,i%2?lemon:pink);
      b(84,51,56,18,'#286a6d',dark,mint);a.text(112,55,'GATE',pale,2);
    }
    const [x]=spot(0,at),[x2]=spot(0,aim??at);
    cart(a,Math.round(x+(x2-x)*t),115,step,t);
    b(3,2,43,11,dark,dark);a.text(24,5,step+' OF 8',pale);
    b(184,2,37,11,dark,dark);
    for(let i=0;i<3;i++)glint(a,191+i*11,7,3,points(c,lane)>i?lemon:'#6e5b70');
    if(step===8){
      r(0,121,224,27,dark);
      tones(c,lane).forEach((i,j)=>{b(7+j*27,125,21,18,colors[i],dark,pale);a.text(17+j*27,131,String(j+1),pale);});
      return;
    }
    const open=allowed(c,lane);
    r(0,117,224,31,dark);
    for(let l=0;l<4;l++){
      const k=surface(c,step,l),x=2+l*56,can=open.includes(l),star=stars.includes(step)&&l===best(c,step);
      b(x,120,52,25,can?'#303653':'#221f36',aim===l?guide?mint:pale:dark,can?colors[k]:dark);
      if(can)b(x+3,125,11,15,colors[k],dark,pale);
      a.text(x+8,130,String(l+1),can?pale:'#b09aa0');
      a.text(x+31,130,can?surfaces[k].toUpperCase():'-',can?pale:'#ac91a4');
      if(star)glint(a,x+44,123,3,lemon);
    }
  }

  function listen(c,lane,mix=false,duet=null,onbeat=null){
    const s=G().read(),path=s.path;
    if(c===undefined){c=path?.course??0;lane=path?.lane||paths[c];}
    const guest=records(),notes=tones(c,lane),other=duet!==null?tones(duet,s.tracks[duet]):[];
    sequence(notes.map((i,j)=>{
      const events=[['wheel',i,.95]];
      if(mix&&guest?.[j]==='1')events.push(['tap',[0,2,3,2,4,3,1,0][j],.91]);
      if(other.length)events.push(['wheel',other[j],.73]);
      return events;
    }),302,onbeat);
  }
  function radio(pick=null,mixed=null){
    const g=G(),s=g.read(),tracks=Object.keys(s.tracks||{}).map(Number);
    if(!tracks.length){
      return g.panel('A tiny radio',g.picture('back',{n:s.n??0}),[
        'The radio’s been wired into a tiny speaker out by the gate. If you run the bin down the hill you can hear the wheels all over again.'
      ],[['Out the back',()=>start(),'bin'],g.exit],'','till');
    }
    const c=pick??s.path.course,other=mixed===null?null:s.tracks[mixed];
    const lane=s.tracks[c],notes=tones(c,lane);
    let pulse=-1;
    const picture={height:92,label:names[c]+'. '+line(c,lane),paint:(a,n)=>{
      const {r,e,box:b}=a;
      a.fade(0,92,['#3c364a','#473749','#584253']);b(7,8,210,78,'#8b5340',dark,'#d8995f');
      b(11,12,202,70,'#d3a36e',dark,pale);b(15,17,194,52,'#292640',dark,'#584456');
      b(73,72,78,7,'#44283d',dark);
      for(let i=0;i<8;i++){
        const x=20+i*23,y=56-notes[i]*4;
        b(x,y,20,63-y,colors[notes[i]],dark,i===pulse?lemon:pale);
        if(other){const v=surface(mixed,i,Number(other[i]));b(x+8,56-v*4,12,7,colors[v],dark,pale);}
        if(i===pulse){e(x+9,75,5,2,lemon);r(x+2,y-3,16,2,lemon);}
        else r(x+4,74,8,2,'#a47152');
        if(records()?.[i]==='1')e(x+9,22,1,1,mint);
      }
    }};
    const play=(instrument,second)=>{
      const image=root.querySelector('.life-pixel');
      const show=i=>{pulse=i;picture.paint(FarmPlacesArt.kit(image),i);};
      listen(c,lane,instrument,second,i=>{show(i);if(i===7)setTimeout(()=>{if(image.isConnected)show(-1);},430);});
    };
    const root=g.panel('Eight little sounds',picture,[
      names[c]+' · '+line(c,lane)+'.',
      mixed!==null?'The other wheel · '+names[mixed]+'.':
        tracks.length===1?'Set another course to hear the two wheels side by side.':'Choose a second course for the other wheel.'
    ],[
      ['Play the wheels',()=>play(false,mixed),'play',caption()],
      records()&&['With Mark’s record',()=>play(true,null),'record',caption()],
      mixed!==null&&['Just this run',()=>radio(c),'one'],
      ...tracks.filter(k=>k!==c).map(k=>[names[k],()=>radio(c,k),'mix'+k,'The other wheel']),
      ['Browse all the slopes',courses,'tracks'],
      ['Take it down again',()=>start(c),'roll'],g.exit
    ],'The last ride on each slope is here.','till');
  }
  function courses(){
    const g=G(),s=g.read(),first=s.run?.course??s.path?.course??0;
    const pic={height:148,label:'The blue bin at the head of the slope.',paint:(a,n)=>board(a,n,first,'',1)};
    g.panel('Eight ways down',pic,[
      'The painted lines on the ground are the delivery routes. Each one goes over a different piece of pavement.',
      s.run?.lane?'Choosing another slope sets the bin back at the top.':''
    ],[...eachCourse(),s.path&&['The tiny radio',()=>radio(),'radio'],g.exit],
      'A run takes eight pushes.','porchlight',184);
  }
  function start(choice,assist=false){
    const g=G(),s=g.read(),q=g.job();
    const pick=Number.isInteger(choice)&&choice>=0&&choice<8?choice:null;
    const c=pick??s.run?.course??(q&&q.turn===2?q.n%8:(s.path?.course+1)%8||0);
    const lane=s.run?.course===c&&valid(c,s.run.lane)?s.run.lane:'';
    if(s.run?.course!==c||s.run?.lane!==lane)g.write({run:{course:c,lane}});
    if(lane.length===8)return finish(c,lane);
    const last=lane?Number(lane.at(-1)):startLane,open=allowed(c,lane),wish=towards(c,lane);
    const aim=assist?wish:open.includes(last)?last:wish;
    const step=lane.length,star=stars.includes(step),score=points(c,lane);
    const options=open.map(i=>[i+1+' · '+surfaces[surface(c,step,i)],()=>push(i),'lane'+i,
      star&&i===best(c,step)?'Light':i===last?'Straight':i<last?'Left':'Right']);
    function push(i){
      if(!open.includes(i))return;
      const next=lane+i;
      sound('wheel',surface(c,step,i));
      if(next.length===8)return finish(c,next);
      g.write({run:{course:c,lane:next}});
      start(c,assist);
    }
    const reset=lane=>{g.write({run:{course:c,lane}});start(c,assist);};
    const clue=assist?'Aim for lane '+(wish+1)+'.':'';
    const pic={height:148,label:'Bin in lane '+(last+1)+'. '+options.map(x=>x[0]+' · '+x[3]).join('. '),
      paint:(a,n)=>board(a,n,c,lane,aim,0,assist)};
    const root=g.panel(names[c],pic,[
      lane?'Last sound · '+surfaces[tones(c,lane).at(-1)]+'.':
        'Run the bin down the hill. Each push can take you one lane to the side. The wheels play whatever they roll over.',
      star?'A pool of light in lane '+(best(c,step)+1)+'.':!lane?'Three pools of light along the way. Any route gets you to the gate.':'',clue
    ],[
      ...options,lane&&['Roll back',()=>reset(lane.slice(0,-1)),'undo'],
      [assist?'Work it out myself':'Follow the lights',()=>start(c,!assist),'hint'],
      ['Let it run by itself',()=>glide(c,lane),'glide','Steer as you roll · pause any time'],
      ['All eight slopes',courses,'tracks'],s.path&&['The tiny radio',()=>radio(),'radio'],
      q?.turn===2&&['Back to the counter',g.endOfNight,'counter'],g.exit
    ],step+' of 8 · '+score+' lights · '+(lane?'Lane '+(last+1):'Take your time'),'porchlight',191);
    for(const b of root.querySelectorAll('.life-option')){
      if(/^lane/.test(b.dataset.choice))b.classList.add('md-move');
      if(assist&&b.dataset.choice==='lane'+wish)b.classList.add('md-clue');
    }
    g.touch(root,(x,y)=>{
      const lane=y>=116?Math.floor(x/56):Math.floor((x-112)/spot(1.5,0)[2])+2;
      push(lane);
    });
  }
  // The optional free roll uses visible, foreground time only. Approach
  // a cone on a straight run and the wheel finds the nearest open lane.
  function glide(c,lane){
    const g=G(),calm=quiet(),begin=lane.length;
    let here=lane?Number(lane.at(-1)):startLane,want=here,aim=here;
    const step=()=>lane.length;
    const choose=()=>{
      const open=allowed(c,lane);
      aim=open.includes(want)?want:open.includes(here)?here:towards(c,lane);
    };
    choose();
    let phase=0,frame=0,stop=false,last=null,painted=-1;
    const pause=()=>{stop=true;start(c);};
    const move=k=>{want=k;choose();paint();};
    const picture={height:148,label:'A wheeled bin rolls down a hill. You can steer or leave it alone.',
      paint:(a,n)=>board(a,n,c,lane,aim,calm?0:phase)};
    const root=g.panel('Down the slope',picture,[
      'Choose a lane. The bin turns by one lane at a time and goes round the cones for you.'
    ],[
      ...[0,1,2,3].map(i=>['Lane '+(i+1),()=>move(i),'steer'+i]),
      ['Pause here',pause,'pause'],g.exit
    ],'Lane '+(aim+1),'porchlight');
    const box=root.querySelector('.life-pixel'),note=root.querySelector('.life-note');
    note.setAttribute('role','status');note.setAttribute('aria-live','polite');
    const on=()=>!stop&&box.isConnected&&root.closest('dialog')?.open;
    function paint(){
      const a=FarmPlacesArt.kit(box);
      picture.paint(a,frame);
      a.r(0,114,224,3,dark);a.r(0,114,Math.floor(phase*224),3,mint);
      if(painted!==step()*4+aim){
        const i=step(),keys=allowed(c,lane);
        note.textContent=(i+1)+' of 8 · Aiming for lane '+(aim+1)+
          (stars.includes(i)?' · Light in lane '+(best(c,i)+1):'');
        for(const b of root.querySelectorAll('.life-option')){
          const k=b.dataset.choice;
          if(!k.startsWith('steer'))continue;
          const j=Number(k.slice(-1));b.classList.add('md-move');
          b.setAttribute('aria-pressed',String(j===aim));
          b.textContent=(j+1)+' · '+(keys.includes(j)?surfaces[surface(c,i,j)]:'—');
        }
        painted=i*4+aim;
      }
    }
    function advance(now){
      if(!on())return;
      if(document.hidden){last=null;setTimeout(()=>{if(on())requestAnimationFrame(advance);},250);return;}
      if(last===null)last=now;
      const elapsed=now-last;
      if(elapsed>=66){
        phase+=Math.min(100,elapsed)/Math.max(930,2060-(step()-begin)*150);
        last=now;frame++;
        if(phase>=1){
          sound('wheel',surface(c,step(),aim));
          lane+=aim;here=want=aim;phase=0;
          if(lane.length===8){stop=true;finish(c,lane);return;}
          g.write({run:{course:c,lane}});
          choose();
        }
        if(!calm||phase===0)paint();
      }
      requestAnimationFrame(advance);
    }
    g.touch(root,(x,y)=>move(Math.max(0,Math.min(3,Math.floor(x/56)))));
    root.addEventListener('keydown',e=>{
      if(!['ArrowRight','ArrowLeft'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return;
      e.preventDefault();e.stopPropagation();move(Math.max(0,Math.min(3,here+(e.key==='ArrowLeft'?-1:1))));
    });
    paint();requestAnimationFrame(advance);
  }
  const passers=[
    'The gate swings in. There’s a person standing just behind it with the handle of another bin. “You first.”',
    'A bag of newspapers hits the bottom step a moment before you reach it. Both wheels stop together.',
    'Somebody at an upstairs window lifts the curtain. A hand waves once at the sound of the bell.',
    'The water trapped in the lid runs off all at once. For a second there’s a little waterfall under the streetlight.',
    'The back door of the bakery opens just long enough to let out the smell of toast.',
    'There’s a curl of leaves at the bottom of the hill. You leave a second pair of tracks beside yesterday’s.',
    'Two sets of wheels and a little fifth wheel in the middle. It’s a boy following behind on a scooter.',
    'The bus pulls away just as you get to the gate. Three people on the back seat turn to see who’s coming.'
  ];
  function finish(c,lane){
    const g=G(),s=g.read(),q=g.job(),score=points(c,lane),path={course:c,lane};
    g.write({path,run:null,tracks:{...s.tracks,[c]:lane},best:{...s.best,[c]:Math.max(score,s.best?.[c]||0)},
      ...(q?.turn===2?{job:{...q,bin:true}}:{})});
    const pic={height:148,label:'At the gate. '+line(c,lane),paint:(a,n)=>board(a,n,c,lane,Number(lane.at(-1)))};
    g.panel('At the gate',pic,[passers[c],line(c,lane)+'.'],[
      q?.turn===2&&['Bring it back and sign out',g.endOfNight,'counter'],
      ['Listen to that run',()=>listen(c,lane),'play',caption()],
      ['One more trip',()=>start(c),'again'],['Another slope',courses,'tracks'],
      ['At the little radio',()=>radio(c),'radio','Put the sound together with another one'],
      ['Back to the shift book',g.guide,'guide'],g.exit
    ],score+' lights · '+names[c],'porchlight',180);
  }
  return {tones,start,radio,listen,caption,sound,rhythm,mix,gift,shelf,reprise};
})();
