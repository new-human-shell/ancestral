/* Six travellers, one small synth. Each bar is written in eighth notes.
   Capitals start at middle C, lower case one octave up. - holds, . rests.
   The second lap changes the accompaniment underneath the same melody. */
'use strict';
window.FarmSixSynth=(()=>{
  const scores={
    title:[106,'reed','D G Bm A Em G D A7',[
      '. A d e f# - A -','B - G A B d - .','F# - B c# d - f# e','c# - A - . E F# A',
      'B - e - g f# e B','d - B A G - B d','a f# - e d - A B','c# - B A E - - .'
    ]],
    jason:[132,'pulse','Em C D B7 Em Am C D',[
      'E - B E . G A B','c - G - E . E G','A D A d - A F# A','D# - F# - B . A F#',
      'G - B e d B A G','E A - c B - A E','G - c - e d c G','A F# D . A - F# .'
    ]],
    jarrod:[87,'guitar','Cm Ab Eb Bb Fm Cm Ab G7',[
      'G - . Eb D Eb','C - - . Bb Ab','G - Bb - G Eb','F - - . D F',
      'Ab - c - Eb F','G - . Eb D C','C Eb Ab - G Eb','D - - B - .'
    ]],
    luna:[157,'brass','Bb F Eb F Bb Gm Cm F7',[
      'F . D F - Bb','A - F C - .','G . G Bb - Eb','F - A c - .',
      'd - F d - f','g d Bb G - .','Eb G c - Bb G','A - F . C F'
    ]],
    ramya:[152,'bell','Am Em D G F#m B7 Em E7',[
      'A . E c . B A','G B . E . G B','F# A d . F# E D','G . B d B . G',
      'A . F# C# F# . A','B D# F# . B A F#','G B e . B G .','G# . E B E . G#'
    ]],
    mei:[117,'pluck','Cm F7 Cm Bb Ab G7 Cm G7',[
      '. Eb G . Bb G . Eb','A - . C F - A .','G . Eb D C - . G','F D . F . Bb - .',
      'c . Ab Bb c Eb . C','D . F G B - . D','Eb G . Eb C - . G','B . G . D F G .'
    ]],
    gpt:[138,'horn','G D Em C G Bm Am D7',[
      'G . D G - B . A - D','F# - A . D - F# E D .',
      'G . B e - d . B - G','E . C . G A G - E .',
      'D - G A B . G d - B','F# . B . F# - D F# B .',
      'c . E A - G . E - C','D F# A - c . A - F# .'
    ]],
    school:[111,'keys','F Am Bb C Dm Am Gm C7',[
      '. C F A - G . F','E A . C E - . G','F - Bb G . F D .','E - . C . G A G',
      'F A - d c A . F','E . C E . A G .','D - F G Bb - . A','G E - C . - . C'
    ]],
    hoggard:[124,'brass','D C G D Bm Em C A7',[
      'A - D . F# A d -','e - G c G E - .','D G B . A - B G','F# - E D A - . F#',
      'D F# . B d F# - .','G B e - d B G E','C E G - c G E .','C# - E - A . E G'
    ]],
    future:[98,'glass','F#m E A D Bm F#m D C#7',[
      'C# - G# - A -','B - - E . G#','A e - - c# B','A - F# - - .',
      'D - A - B F#','C# - - . G# A','F# - d - A -','F - G# C# - .'
    ]],
    hall:[83,'keys','Dm Am Bb Gm Dm F Eb A7',[
      'A . F E - .','C - E . A -','Bb - . F D F','G - - . D Bb',
      'A - F A d -','c - . A G F','Eb G . F Eb -','C# - - . E .'
    ]],
    battle:[164,'pulse','Fm Db Eb Cm Fm Ab Gm C7',[
      'F C F G Ab . c G','Ab F Db . F - C F','Eb Bb Eb G F Eb G Bb','C G C Eb - G . C',
      'F Ab c Bb Ab F C F','Eb Ab c - eb c Ab G','Bb G D G - Bb d G','E G Bb c - G E C'
    ]],
    // YHWH. The bell answers the first two notes as the cloud parts.
    // Group the eight pulses as 3 + 3 + 2, then turn the answer upwards.
    boss:[132,'horn','Dm Eb Dm A7 Dm Gm Eb A7 Bb F Gm Dm Eb Gm A7 A7',[
      'D - - Eb - D A -','Bb - - G - . F Eb','D - F A - G F E','C# - - E - . A .',
      'D - - Eb - D d -','Bb - - G - A Bb G','Eb - G Bb - Ab G F','E - - C# - E A .',
      'd - - c - Bb F -','A - - c - A G F','G - Bb d - c Bb A','F - - D - . F G',
      'G - - Bb - G eb -','d - Bb G - A Bb G','A - - E - C# E G','A - - . . . Eb E'
    ]],
    final:[115,'pipe','Cm Db Ab G7 Cm Fm Db G7',[
      'C - - Eb D C','Db - Ab - F -','Eb - C - Ab G','B - - . D F',
      'Eb G c - B G','Ab - F . Eb C','Db F Ab db - c','B - - G - .'
    ]],
    home:[94,'guitar','F Bb Dm C Gm F Bb C7',[
      'F - A G - F','D - . F G D','A - - F E F','G - E - . C',
      'D F G - Bb A','F - . C F A','Bb - F G - D','E - - C - .'
    ]]
  };
  const steps={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  const pitch=n=>steps[n[0].toUpperCase()]+(n[1]==='#'?1:n[1]==='b'?-1:0);
  function arrange([bpm,voice,changes,phrases]){
    const chords=changes.split(' ');
    const bars=phrases.map((s,i)=>{
      const notes=s.split(' '),chord=chords[i],root=36+pitch(chord);
      const third=root+(chord.endsWith('m')?3:4),fifth=root+7;
      const keys=notes.map((n,j)=>{
        if(n==='-'||n==='.')return null;
        let hold=1;
        while(notes[j+hold]==='-')hold++;
        return [pitch(n)+(n[0]===n[0].toLowerCase()?72:60),hold];
      });
      return {keys,root,triad:[root+12,third+12,fifth+12,root+(chord.endsWith('7')?22:24)]};
    });
    return {unit:30/bpm,voice,bars,meter:bars[0].keys.length};
  }

  // Short harmonic tables keep the pulse colours bright without the hard
  // upper edges of a raw square oscillator. The caller uses two short samples below.
  const partials={
    reed:[1,.13,.37,.04,.16],pulse:[1,.53,.15,.07,.18,.08,.04],
    guitar:[1,.52,.33,.08,.14,.10],brass:[1,.66,.45,.34,.19,.14,.06],
    horn:[1,.36,.25,.15,.08],pipe:[1,.65,.08,.38,.04,.02,.03,.13],
    bell:[1,.09,.02,.13,.30,.02,.08],glass:[1,.02,.14,.03,.02,.07],
    pluck:[1,.08,.52,.03,.21,.02,.10],keys:[1,.53,.22,.15,.05,.04,.03],
    bass:[1,.40,.19,.10,.03]
  };
  const hz=n=>440*2**((n-69)/12);
  let ctx,out,noise,waves,band,jam,finale,wanted='';
  function unlock(){
    if(!ctx||ctx.state==='closed'){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return false;
      try{
        ctx=new Audio();
        finale=window.FarmSixCoda?.create(ctx);
        out=ctx.createGain();out.gain.value=.22;
        const filter=ctx.createBiquadFilter();
        filter.type='lowpass';filter.frequency.value=5350;filter.Q.value=.4;
        out.connect(filter);filter.connect(ctx.destination);
        waves={};
        for(const [name,h] of Object.entries(partials)){
          waves[name]=ctx.createPeriodicWave(new Float32Array(h.length+1),Float32Array.from([0,...h]));
        }
        noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.5),ctx.sampleRate);
        const data=noise.getChannelData(0);
        let seed=42;
        for(let i=0;i<data.length;i++){
          seed=(Math.imul(1664525,seed)+1013904223)>>>0;
          data[i]=seed/2147483648-1;
        }
      }catch{close();return false;}
    }
    if(ctx.state!=='running')ctx.resume()?.catch(()=>{});
    if(wanted&&!band)play(wanted);
    return true;
  }
  function tone(bus,name,n,at,length,peak,to=n){
    const osc=ctx.createOscillator(),env=ctx.createGain();
    if(waves[name])osc.setPeriodicWave(waves[name]);else osc.type=name;
    osc.frequency.value=hz(n);
    if(n!==to){
      osc.frequency.setValueAtTime(hz(n),at);
      osc.frequency.exponentialRampToValueAtTime(hz(to),at+length);
    }
    const soft=name==='glass'||name==='pipe',pluck=['keys','guitar','pluck','bell'].includes(name);
    const attack=Math.min(length*.22,soft?.038:pluck?.003:.009);
    const tail=pluck?.095:soft?.16:.032;
    env.gain.setValueAtTime(0,at);
    env.gain.linearRampToValueAtTime(peak,at+attack);
    env.gain.exponentialRampToValueAtTime(peak*(pluck?.08:.66),at+length);
    env.gain.linearRampToValueAtTime(0,at+length+tail);
    osc.connect(env);env.connect(bus);
    osc.start(at);osc.stop(at+length+tail+.01);
  }
  function dust(bus,at,length,pitch,level){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain();
    src.buffer=noise;filter.type='bandpass';filter.frequency.value=pitch;filter.Q.value=.7;
    amp.gain.setValueAtTime(0,at);
    amp.gain.linearRampToValueAtTime(level,at+.003);
    amp.gain.exponentialRampToValueAtTime(.0001,at+length);
    src.connect(filter);filter.connect(amp);amp.connect(bus);src.start(at);src.stop(at+length+.01);
  }
  function beat(b){
    const {name,bus,voice,bars,meter,unit:q,step}=b;
    const j=step%meter,index=Math.floor(step/meter),lap=Math.floor(index/bars.length)%2;
    const {keys,root,triad}=bars[index%bars.length],note=keys[j];
    const swing=name==='mei'||name==='school';
    const at=b.at+(swing&&j%2?q*.2:0),half=meter===7?4:meter/2;
    const slow=['home','jarrod','final','hall','future'].includes(name);
    const fast=name==='battle'||name==='jason'||name==='hoggard';
    const put=(v,n,len,g,delay=0)=>tone(bus,v,n,at+delay*q,len*q,g);
    if(name==='boss'){
      // Low brass, stopped strings and a rolling drum under the sickle.
      const bar=index%bars.length,accent=j===0||j===3||j===6;
      if(note){
        const [n,len]=note;
        put('horn',n,len-.12,.25);
        put('pipe',n-12,len-.06,.14);
        if(j===0||lap&&j===3)put('bell',n+12,2.45,.086,.16);
      }
      if(j===0){
        put('bass',root,6.7,.19);
        put('pipe',triad[1],7.4,.061);
        put('glass',triad[2],7.4,.064);
        if(bar%4===0){
          tone(bus,'sine',53,at,.58,.23,29);
          dust(bus,at,.43,270,.25);
          dust(bus,at+q*.72,.39,420,.10);
        }
      }
      if(accent){
        tone(bus,'sine',j===0?48:55,at,.19,.21,32);
        dust(bus,at,.14,750,.092);
      }
      const pick=(lap?[2,1,0,3,2,1,2,1]:[0,2,1,0,2,1,3,2])[j];
      put('pluck',triad[pick],accent?.99:.67,accent?.14:.078);
      if(j===6&&bar%4===3)put('bass',root+12,1.72,.18);
      b.at+=q;b.step++;return;
    }
    if(note){
      const [n,len]=note,volume=voice==='pulse'?.20:.25;
      put(voice,n,Math.max(.55,len-(swing?.36:.14)),volume);
      if(name==='final')put('pipe',n-12,len,.12);
      else if(slow||name==='title')put('sine',n,len*.9,.054,1.5);
      else if(lap&&j===0)put('bell',n+12,.8,.045);
    }
    if(j===0||j===half)put('bass',root+(j&&name!=='final'?7:0),half*(slow?.92:.58),.18);
    if(slow){
      const cathedral=name==='final';
      if(!j)for(const n of triad.slice(0,3))put(cathedral?'pipe':'glass',n,meter-.35,cathedral?.085:.048);
      const p=[0,2,1,3,2,1][lap?5-j:j];
      if(!cathedral||j%2)put(cathedral?'bell':'keys',triad[p]+(lap?12:0),1.8,cathedral?.088:.10);
      if(cathedral&&!j){tone(bus,'sine',52,at,.55,.21,29);dust(bus,at,.4,430,.10);}
    }else{
      const machine=name==='ramya'||name==='gpt';
      if(fast&&j%2)put('bass',root+12,.56,.087);
      if(swing){
        if(j===1||j===5)for(const n of triad.slice(1))put('keys',n,.92,.079);
        if(j===6)put('bass',root+10,.67,.11);
      }else{
        const slot=[0,2,1,2,3,1,2,1][(j+lap*3)%8];
        put(machine?'pluck':'guitar',triad[slot],.97,.106);
      }
      if(machine)put('sine',j%2?91:83,.11,.035);
      else if(j===0||j===half)tone(bus,'sine',51,at,.15,.18,31);
      if(fast&&(j===2||j===6))dust(bus,at,.145,1450,.16);
      else if(j%2)dust(bus,at,.069,6100,.042);
    }
    b.at+=q;b.step++;
  }
  function play(name){
    if(name===band?.name)return;
    stop();
    if(!Object.hasOwn(scores,name))return;
    wanted=name;
    if(!ctx)return;
    const bus=ctx.createGain();bus.gain.value=.77;bus.connect(out);
    const b=band={...arrange(scores[name]),name,bus,step:0,at:ctx.currentTime+.02};
    function fill(){
      if(b!==band||ctx.state==='closed')return;
      const now=ctx.currentTime;
      if(b.at<now)b.at=now+.01;
      while(b.at<now+.17)beat(b);
    }
    fill();b.timer=setInterval(fill,55);
  }
  function stopJam(){
    if(!jam)return;
    const bus=jam;jam=null;
    bus.gain.setTargetAtTime(0,ctx.currentTime,.007);
    setTimeout(()=>bus.disconnect(),50);
  }
  function stop(){
    stopJam();
    stopInvocation();
    stopCaller();
    finale?.stop();
    wanted='';
    if(!band)return;
    const {timer,bus}=band;band=null;
    clearInterval(timer);
    bus.gain.setTargetAtTime(0,ctx.currentTime,.012);
    setTimeout(()=>bus.disconnect(),85);
  }
  // The combat clock calls one accent at a time. No soundtrack notes or
  // menu sounds share this bus, so a skip can cut even a pending echo.
  let invocationBus;
  function stopInvocation(){
    invocationBus?.disconnect();
    invocationBus=null;
  }
  function invocation(key,step,at){
    stopInvocation();
    if(!key||ctx.state!=='running'||(![0,1,2].includes(step)&&
       !(['samson','chains','dentistry','association'].includes(key)&&[3,4,5,6,7].includes(step))))return;
    const bus=invocationBus=ctx.createGain();
    bus.connect(out);
    const note=(voice,from,to,len,level,delay=0)=>tone(bus,voice,from,at+delay,len,level,to);
    const noiseAt=(freq,len,level,delay=0)=>dust(bus,at+delay,len,freq,level);
    const strike=(root,body)=>{
      note('bass',root,root-21,.21,.39);
      noiseAt(body,.145,.54);
    };
    const paper=(freq,spacing)=>{
      for(let i=0;i<4;i++)noiseAt(freq*(i%2?1.4:1),.075,.34-i*.035,i*spacing);
    };
    const links=(pitch,spacing)=>{
      for(const [i,off] of [0,7,-5,2].entries()){
        const delay=i*spacing;
        note('bell',pitch+off,pitch+off-.6,.062,.17,delay);
        noiseAt(2900,.039,.33,delay);
      }
    };
    switch(key){
      case 'proxy': // Two knights answer each other, then meet.
        if(step===2){strike(63,1350);links(81,.022);}
        else for(const [i,n] of (step?[63,51]:[51,63]).entries())
          note('pluck',n,n-8,.085,.35,i*.115);
        break;
      case 'mossad': // Open line, scanner, shutter.
        if(!step){
          noiseAt(1700,.28,.26);
          for(const n of [65.42,69])note('sine',n,n,.18,.14);
        }else if(step===1)note('pulse',69,95,.21,.16);
        else{noiseAt(3250,.055,.48);strike(69,900);}
        break;
      case 'idf':
        if(step===2){strike(47,350);noiseAt(840,.20,.45,.07);}
        else{
          note('horn',step?78:46,step?43:68,.26,.22);
          noiseAt(step?1900:620,.29,.46);
        }
        break;
      case 'theft':
        if(step===2){strike(50,570);note('bell',74,73,.1,.18,.04);}
        else links(step?91:78,step ? .024 : .054);
        break;
      case 'goyslop': // Tin lid, pull tab, splash.
        if(!step)for(const n of [77,83.6])note('bell',n,n-.5,.13,.17);
        else if(step===1){note('pulse',61,94,.084,.24);noiseAt(3500,.22,.38,.055);}
        else{
          noiseAt(580,.29,.56);
          for(const [i,n] of [49,64,56].entries())note('sine',n,n+12,.079,.24,i*.09);
        }
        break;
      case 'bailiff':
      case 'typesetter': {
        const book=key==='typesetter',root=book?45:38;
        if(!step){
          note('horn',root-9,root,.25,.25);
          if(book)paper(2150,.045);else links(69,.051);
        }else if(step===1){
          for(const n of [root,root+7,root+13])note('brass',n,n+2,.21,.14);
        }else{strike(root+14,book?720:410);noiseAt(1970,.14,.32,.053);}
        break;
      }
      case 'association':
        if(!step)links(76,.082);
        else if(step===3){ // shutter, film advance
          noiseAt(4200,.039,.42);noiseAt(1260,.088,.32,.091);
          note('pulse',48,63,.34,.077,.14);noiseAt(580,.34,.18,.15);
        }else if(step===4){
          for(const [i,n] of [66,73,78,77,73].entries())note('brass',n,n,.156,.16,i*.123);
        }else if(step===5)for(let i=0;i<4;i++)note('pluck',81-5*i,68-5*i,.079,.17,i*.092);
        else if(step===6){paper(1800,.02);strike(53,700);}
        else if(step===7){
          for(const [i,d] of [0,.23,.37,.45].entries())note('bell',91,91,.22,.2/(i+1),d);
          noiseAt(301,.14,.36,.5);
        }else strike(49,830);
        break;
      case 'blew':
        if(!step){
          noiseAt(1850,.76,.21);
          for(let i=0;i<8;i++)note('pluck',55+3*i,57+3*i,.102,.129,i*.073);
        }else if(step===1){
          for(const [i,n] of [95,89,86,81].entries())note('bell',n,n,.27,.131,i*.136);
        }else{noiseAt(3310,.076,.45);note('horn',61,45,.541,.176);}
        break;
      case 'dentistry':
        if(!step){noiseAt(361,.763,.38);noiseAt(741,.43,.18,.51);}
        else if(step===3){note('bass',39,30,.72,.28);noiseAt(407,.53,.28);}
        else if(step===1){links(79,.047);strike(59,882);}
        else if(step===4){noiseAt(3310,.871,.37);note('sine',77,88,.671,.076);}
        else for(let i=0;i<5;i++)note('bell',84-i*3,75-i*3,.163,.138,i*.143);
        break;
      case 'necromancy':
        if(!step){
          for(const n of [33,40,45])note('horn',n,n+12,1.54,.139);
          noiseAt(680,1.23,.24);
        }else if(step===1){links(68,.051);note('pluck',48,61,.21,.19,.24);}
        else{strike(41,680);note('horn',52,47,.39,.129,.12);}
        break;
      case 'chains':
        if(!step)links(66,.041);
        else if(step===3){
          for(let j=0;j<4;j++){
            noiseAt(2170,.076,.28,.883+j*.109);note('pluck',54,44,.064,.16,.89+j*.109);
          }
        }else if(step===4){
          noiseAt(680,.32,.24);
          for(const n of [69,70.5])note('sine',n,n,.557,.099,.65);
        }
        else if(step===1){
          for(const t of [0,.138,.58,.718]){
            note('sine',91,91,.073,.092,t);
            note('sine',103,103,.06,.026,t);
          }
          note('triangle',42,43,.39,.12);noiseAt(180,.28,.26);
        }else{
          strike(56,1780);noiseAt(4250,.092,.38);
          note('bass',46,25,.53,.26);links(86,.068);
          for(let j=0;j<6;j++)noiseAt(1250+j*560,.13,.27-j*.037,.12+j*.041);
        }
        break;
      case 'academic': // Pages, the scratching nib, the rejection stamp.
        if(!step)paper(2390,.064);
        else if(step===1){paper(3300,.036);note('reed',81,68,.092,.11,.035);}
        else{strike(61,1090);note('pluck',48,43,.065,.29,.082);}
        break;
      case 'elsevier':
        if(step===2){noiseAt(4100,.18,.48);note('pulse',91,46,.17,.23);}
        else{
          paper(step?2570:1830,step ? .032 : .059);
          note('triangle',step?65:53,step?83:65,.20,.19);
        }
        break;
      case 'paywall':
        if(!step)paper(1440,.048);
        else if(step===1)links(73,.031);
        else{strike(54,620);note('keys',82,70,.052,.24,.057);}
        break;
      case 'samson':
        // The long version adds footsteps, a call, ticking and the view
        // from orbit. New cues replace the same disconnectable sound bus.
        if(step===3){
          for(let j=0;j<6;j++){
            const t=.012+j*3.52/6;
            noiseAt(j%2?710:480,.073,.24,t);
            note('pluck',j%2?47:41,32,.079,.089,t);
            noiseAt(2300,.049,.088,t+.107);
          }
        }else if(step===4){
          for(let j=0;j<4;j++){
            note('sine',78,78,.042,.093,j*.24);
            noiseAt(1660,.074,.16,j*.24+.036);
          }
        }else if(step===5){
          for(let j=0;j<7;j++){
            const t=j*.261;
            note('bell',j===6?86:72,j===6?86:67,j===6?.36:.043,.118,t);
            noiseAt(2600,.025,.19,t);
          }
        }else if(step===6){
          for(const n of [36,47,54])note('horn',n,n+19,1.82,.119);
          noiseAt(660,1.43,.26,.26);
        }else if(step===7){
          note('sine',38,25,1.82,.24);noiseAt(350,.81,.36);
          note('bell',78,78,1.33,.085,.41);
        }else if(step===2){
          strike(52,285);note('brass',64,43,.27,.29);noiseAt(1170,.24,.39,.045);
          // A rolling, delayed pressure front under the rising columns.
          note('sine',43,29,2.38,.235,.18);note('bass',35,24,1.81,.115,.61);
          for(let j=0;j<9;j++)noiseAt(190+63*(j%3),.48,.44-.027*j,.23+j*.29);
        }else{
          const spread=step?31:12;
          for(const side of [-1,1])note('horn',62+side*spread,62+side*(step?0:24),.28,.21);
          noiseAt(step?540:210,.28,.35);
        }
        break;
    }
  }
  function effect(key,midi,step){
    if(!ctx||ctx.state==='closed')return;
    const at=ctx.currentTime+.008;
    if(key==='invocation')return invocation(midi,step,at);
    if(key==='jam-guitar'||key==='jam-tom'||key==='jam-kit'||key==='jam-chair'){
      if(!jam){jam=ctx.createGain();jam.connect(out);}
      if(key==='jam-chair'){
        tone(jam,'pulse',70,at,.09,.19,82);tone(jam,'brass',82,at+.086,.17,.24,76);
        tone(jam,'pulse',76,at+.25,.105,.14,61);dust(jam,at,.32,1500,.19);
      }else if(key==='jam-guitar'){
        // The open string rings just behind the pick.
        tone(jam,'guitar',midi,at,.58,.43);
        tone(jam,'pluck',midi+12.04,at+.009,.28,.16);
        dust(jam,at,.036,3400,.18);
      }else if(key==='jam-tom'){
        // Tuned toms answer the same pitches, an octave down.
        tone(jam,'sine',midi-10,at,.035,.44,midi-12);
        tone(jam,'pluck',midi-12,at+.022,.34,.42);
        tone(jam,'keys',midi,at,.18,.19);
        dust(jam,at,.052,1200,.19);
      }else{
        dust(jam,at,.085,5500,.27);
        if(midi%2===0)tone(jam,'sine',47,at,.136,.55,31);
        else{tone(jam,'triangle',54,at,.073,.19,50);dust(jam,at,.16,2400,.42);}
      }
      return;
    }
    const fx=(v,n,len,g,to=n,wait=0)=>tone(out,v,n,at+wait,len,g,to);
    const run=(v,notes,q,g)=>notes.forEach((n,j)=>fx(v,n,q*1.45,g,n,j*q));
    switch(key){
      case 'band':{
        // Two bars of swung eighths, in E. The guitar leaves the second
        // half of each phrase to a pair of horns.
        const beat=.395;
        for(const [i,n] of [40,47,49,50,45,43,42,40].entries()){
          const stamp=i*beat;
          fx('bass',n,.25,.24,n,stamp);
          dust(out,at+stamp,.08,5400,.105);
          if(i%2)dust(out,at+stamp,.16,1800,.22);
          else fx('sine',48,.14,.33,30,stamp);
          for(const k of [52,56,62])fx('guitar',k+(i>=4&&i<6?5:0),.09,.08,k+(i>=4&&i<6?5:0),stamp+.255);
        }
        for(const [delay,n,len] of [[0,64,.13],[.66,67,.09],[1,68,.17],[2,71,.14],[2.66,69,.18],[3,67,.23],[4.66,64,.08],[5,69,.28],[6.66,67,.11],[7,64,.47]]){
          fx('brass',n-.45,len,.16,n,delay*beat);
          fx('horn',n-12,len,.13,n-12,delay*beat);
        }
        break;
      }
      case 'rattle':
        // Irregular pairs of dry ticks inside a low rolling gust.
        for(const [i,delay] of [0,.034,.13,.18,.33,.57,.592,.72].entries()){
          fx('triangle',i%2?69:84,.023,.21,48,delay);
          dust(out,at+delay,.043,i%2?1540:3430,.52);
        }
        dust(out,at,.46,230,.61);fx('bass',41,.77,.2,29);break;
      case 'octet-hit':
        dust(out,at,.27,3200,.22);fx('bass',45,.53,.31,33);
        for(const n of [45,52,57,64,69,76])fx('guitar',n,.86,.115,n,(n-45)*.002);
        fx('bell',81,1.2,.13,81,.08);break;
      case 'tape-stop':
        dust(out,at,.11,1950,.31);fx('bass',44,.51,.27,19);
        fx('sine',71,.24,.12,36);dust(out,at+.14,.03,670,.26);break;
      case 'six-o-clock':
        dust(out,at,.04,1070,.30);fx('bell',77,1.64,.12,76.9);
        fx('sine',53,1.41,.10);fx('bell',84,1.22,.055,83.8,.06);break;
      case "impact":
        dust(out,at,.32,450,.55);fx("bass",54,.78,.29,22);
        fx("brass",42,.41,.18,28);fx("bell",69,1.1,.11,68,.05);break;
      case "toll":
        for(const n of [35,47,54,59,66])fx("bell",n,2.35,.105,n-.22);
        fx("sine",30,1.37,.15,26);break;
      case "receiver":
        dust(out,at,.035,1400,.21);fx("sine",69,.61,.105);fx("sine",65.42,.61,.10);break;
      case 'project':
        for(const [i,n] of [38,45,51,57].entries()){
          fx('horn',n,1.63-i*.2,.23,n,i*.2);
          fx('bell',n+24,.81,.17,n+24,i*.2);
        }
        for(const n of [34,41,46])fx('brass',n,.72,.22,n-1,1.37);
        dust(out,at+1.38,.42,385,.77);break;
      case 'scoff':
      case 'cackle':playCaller(key,at);break;
      case 'scratch':
        // Needle grit over a quick rewind, push and final drag to a halt.
        for(const [wait,len,from,to] of [[0,.105,82,55],[.115,.082,58,81],[.207,.17,78,34]]){
          const start=at+wait;
          const rasp=ctx.createBiquadFilter();
          rasp.type='bandpass';rasp.Q.value=2.2;
          rasp.frequency.setValueAtTime(hz(from+18),start);
          rasp.frequency.exponentialRampToValueAtTime(hz(to+18),start+len);
          rasp.connect(out);
          dust(rasp,start,len,2100,1.1);
          fx('brass',from,len,.26,to,wait);
          fx('pulse',from+7,len,.14,to+7,wait);
        }
        break;
      case 'hit':dust(out,at,.16,1900,.31);fx('pulse',77,.095,.24,37);break;
      case 'hurt':fx('bass',60,.25,.31,30);dust(out,at,.27,680,.24);break;
      case 'guard':fx('bell',91,.23,.18);fx('bell',78,.4,.22);dust(out,at,.13,3100,.19);break;
      case 'heal':run('bell',[65,72,76,81,84],.085,.22);break;
      case 'cast':fx('glass',50,.34,.14,91);run('pluck',[69,76,80,86],.076,.21);break;
      case 'win':run('brass',[62,69,73,74,78,81],.106,.23);fx('bell',86,.87,.25,86,.65);break;
      case 'lose':run('pipe',[62,57,56,53,50],.18,.22);break;
      case 'click':fx('triangle',77,.04,.17,83);break;
      case 'step':dust(out,at,.075,500,.10);fx('sine',42,.054,.082,34);break;
      case 'find':run('bell',[74,81,86],.102,.22);break;
      case 'warp':fx('glass',36,.65,.19,95);fx('sine',91,.68,.14,49);break;
      case 'note':
        if(Number.isFinite(midi)&&midi>=0&&midi<=127){
          fx('keys',midi,1.25,.38);fx('sine',midi+.045,.83,.12);fx('bell',midi+12,.18,.055);
        }
    }
  }
  // One original, nonverbal baritone take, cut at the breaths. The first
  // scoff and the five-beat laugh follow separate taps on the dialogue.
  // 12 kHz mono G.711 µ-law keeps the telephone texture and decodes on
  // the cue itself, even offline or inside a WebView with no Opus codec.
  let caller;
  function stopCaller(){
    if(!caller)return;
    const {src,amp}=caller;
    caller=null;
    amp.gain.setTargetAtTime(0,ctx.currentTime,.003);
    src.stop(ctx.currentTime+.018);
  }
  function playCaller(key,at){
    stopCaller();
    const raw=atob(callerSamples[key]);
    const buf=ctx.createBuffer(1,raw.length,12000),data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++){
      const code=raw.charCodeAt(i)^255;
      const magnitude=(((code&15)*8+132)<<((code>>4)&7))-132;
      data[i]=(code&128?-magnitude:magnitude)/32768;
    }
    const src=ctx.createBufferSource(),amp=ctx.createGain();
    caller={src,amp};
    src.buffer=buf;amp.gain.value=.68;
    src.connect(amp);amp.connect(out);
    src.onended=()=>{if(caller?.src===src)caller=null;};
    src.start(at);
  }
  function close(){
    stop();
    if(ctx&&ctx.state!=='closed')ctx.close()?.catch(()=>{});
    ctx=out=noise=waves=finale=null;
  }
  const callerSamples={
    scoff:'//////9+fn19/vz7+fn8/3hxc3n68PL6e3Jwc3b57Onp9m5oY2Vy7uTj4/B5bF1heunZ3nlzaGBfWF7x3dvf4OHk7m1kYm12XVpl8dne/XJka/p693l14unucFlgavni4tzY397jcWRiW1ddaWJl8H1749/Z2N3k9v9rWVVbXm177tXR0dloUU9QWl5p6uXc3O30c2fg0tLP3HBdUUpIUGfpzM7b2PpaWU5V3tPP3mXx3/RnU1bm1dbjcXng6VZKR1Tu5dvNzM7ZemRRSk5l5t5rXHXk1N9ueeLP0G9PS1VyZ1x24tHK1eDtZV5cW2FcbexpaOjc3PtbbNXP2fxl7epZSENM9tHPzc3Q3VxOVWDu63zS0HtXR0zi3ubk79XXXlJLTurW19r0fODkdmpecNzmd3xw7dp8Y11QV2X51dLh+V9XXGB51c7W2exsYk5NXuTO1/Nwe+tlTktT38zbdG7p1dn7dfv3bVZQWn7f0M7eZExCR13Zwb/H0XBNREBL3MS+x+RWS0pLV/DXz9hmUU1Pd9XMydVuXFpYZuXVx8fmVEhJXfHl1tbe91VIS1p+297l5W5gaejSz9ryX1ZVX+3n3dje5WdUVFRcb/zu3tzc3e9oYGbw393a3fhdV1tu4d7tbVhRUldv3tDM0OFmVlJe6Nre3uHn521dXl5p8HNfXFdl9nR27N3S0dni6/FzbXBv8PlgYV5hal5hdend525gX2ry7efZ1+Px7HZnZ2vg1eNtWVNaXl/u2tHN1eZsVE1Tbt3V3eXe7FxOTVV+2M7T4PheWFhcfuXk7G1YUlJY9dLKydV7X1daZGZ4dHXq6ezk4uJ8VE5MTFp12s3U3+9+6uv35tzSzM7R2PliXFFLR0dV5NfjYVvt2+lybu/W0s/HxcXNblNOSktNWNzP2m9NSE1SY+PY087N2GlMQ0ZPXF1YX+7c4f1dTk5bbm9oZWx++2deZfTSy8vQ6l1UTljo1dHY5t7W19rXyr6+yd5iY+Pd2c/Owry9wNDw8NzZ4NjPx8PL0NtdSDs1NDEuLCwuMzg5OTo+S+3KwLy8wMznXlFPU1RNQjw7Ozo7PURTaebIu7OwsbGxsLC0t7i3tLW4vcjQ43zx2Ma9uLW3u8PKx8a/vb65s7GytsZAJBkWFxoeICQnJiIhJTbRr6Ken6Orrq6wutJWQDkvKSQiIiMjIiYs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x3NOTUhNaP/5+1ZKTk9X6t/Xzd7t4tzFv85jRD9Mat/QztluSj5BWdLCyN1eTU5e5crAxt1YQz5FSlzZ0dDuUkpJWOnOw8XIzNvlXk1QV+/V5nRlV1ZRT1zsz8jO4mxdX1xfetjHydp0WVpaUVJ01c/P3fzwfmxnW2je09LdX09OTlnw1s/ZXEZFWt/Jw8vV81FLT2Hb0+NoUEtOWW/k2dje92Rhce3o631eV1lcfN3d2trq/mZdeOPa1d3n6XlqbGpsc25udXh+e3vy7On4cPvr5ub1c29ucnNudX76fm5kYmh27ePf4On1e3v7/Pzz8P1nVk9QXPze2Nrd4/ByZ2n53tfa53dlXVtaW2Bqc3RtaWp19erl4Nza2t3h5+zyfnFraGpubmlhXV1haW5wb3T56uLe3d3e4urw8/lwX1hXW2Nw+Onh4Ol4ZWR15drY29/m92pdWVthZ2ZgX2Zzfnp2++fb1dXY3OLs+H59fndtZF5cW1pbXmd77+3x9fPv7ezn3trZ3Od9aF1YVFVaaPbo6/1ubXX05tzX1dba4Ov+al5WUFBWXm/593ptbHvq3dbRz9DV3vRrYV9fYF9eXFlYWV5od/Lm3tvc4ujo4t/h6vh7dGxkX19kZ2ZhX2Bmbn7w5+Dd3dzb2t3qcmFdX2hwdHFua2diYGd46t7b29ze4uv3fn7/enFqY15bWltfaHb37ejk4d7d3d7h6PN5bmxsbGxqaGRgXl5gZ3H57enl4N3c3/BwbHX47/L7fn52amFeYW716+rt7+zp6ezv8fL1/nJqaGlramdmanT9+Pj48+zn4uDh5/RyaWZmaG589fV8bmlqcPzt5uPm73BgXF9r+Orn6u/8b2VhZ37l3Nve6flyamlte/Dr7nxpYV9iZ2/86uDd3+n2fX38+Pb19fxyZ2BgZWtxevz5/Ht5+Ong3uLteWdeXmV28+/6dnFzdnd+8uff3+Xs7/T+b2dkZ2x0enx8enZwbnJ99u7r6Ojt+Xh2fPn2+Pv6+351b293/vt9dHBxdHZ6+/LxfWleXWNu/e7n4N3d4erw8u/t7vP6em1kXl1fZ3B+8+7u9f5++e/t7u7t6+37b2lqbW5tbXB8+v12b3X36uXn7PP5/Hx4evny93FhWlpfbPzt6Obn7fp1cv7r4N3f5u7+bmVgX2Rrdf76+v56dXb/8urm5unu93tycXn79/10bWprbG1we/bw9P94ffXs6ejq7PL9c2piXl9janT99fLx8PHx8O7q5uTm7Ph5cG1raWdobG9wbm1wefnx7evo5ubo7fT6+vf2+npvamhoaGhpbHL/9vHw7u3t7/T28e3s7vl0amViYWNpcfzy8ff9/fjy7uzo5OLl6vR5bGdlZmhqbXJ5enVwcHrz6eXk5ejq7vX/d3JwcG9tamhpbHB3fPz07enq7vX49fP2/nl2eHl3dXNxb25ubW1ucnv58e3s6ujm5unt8vb6/3lzb21samhmZWhtdf707Ofk5ejr7e7y+nt0cnBubGppampscHr37uzs7vHy8vDv7/Dz9/15cGxoZWRlaG10eXz+9ezm4+Pk5ejs9Xx0cnV3c21oZGJkZ2x39+zo5+nr7O3v8fT2+Pt7cWtnZmhrb3Z8/vv49PDv7/Dx8fT5/3t7e3l2dHV3eHh3eHt+/f39+/j19Pb6/f99e3h0cnR4fvz6+/3+fv/9+fXy9Pt8d3h8//79/Pr5+v58ent8fHp5e3x8e3z//f59e33//v79+/j4+315eHt+/fr49/p9dXJ0e/35+Pn9e3l7/vn4+/97eXh6ffv49/r+fHt8fX19fv7/fXp6fP/9/fz7+vr8/f7+/f7/fXt6ent7e3x8e3p6fP79/f38+ff29vf4+/96d3h7fX59fHt6ent9/fr3+Pv+fn5+fn7//v99e3p7fH1+fX1+/v39/f39/f7+/v79/n59fHx9fv//////fn5+//7+/v9+fn5+fv///v7+/35+fv//fn7//v7//////35+fn7///9+fn7/////////////////////////////////////////////////////////////',
    cackle:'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WENevLG+29TBusVJOEBpYEI5PeC9vMPZ0sDKW0M/R1E/MDJOzczVyb7B2VFDRlvo5dO/vMLeSz5ARkZHTWjXycXGy8vI0nhdbd/iYEtHT1xWTE71z9dfSUxp1c/h5dPL1nBcWFdMSE9k2MfIzs3S7FA/Pl6/tLS3uLvQRzUxOERRaOfYzc/3UExTYOPMw7+/yXtKPTg5QExd4szGyt9mW1pdcNzLxcTJ4VtOSEA+PUjix8jO0NXkX0xPfNPKx8TFze5OREVMTk1Ubezk3dXQzc3Z+fLvbF9ibG5lXFRTXGtsaGz/5N3d0cfH0e9iVlBPVF/s19j2V0tIR0dLWtzDvLzBydPnZlNOT1x++WNZVk5HRU1t2szCvr7AytxrVk1KSExa/eN3UUhKW2915Mq9u8LU6PB2WUpIVGldT1Xz2OlYSkptz8nKycXEyd1XSk5faltVZPD+XlZUWV1cYe3Tz9XZ1tr4X1laaPDt8+zi621bVFdgeurm39rd9GxqduXW0M/LzfdKPj1AS1z71sjDyuhXUV7t18zIyMrXXkpFQ0RKWu3c2dzc33xhW1/52tDOzczS6llKSEpNUl5z8t/b6m5q9NrS09PQzs7gV0ZARU9ke3vv29TdaFVaednMy9DZ3ONiTk9aZW5uY2Bt8ODc2NLZ+mJbU05TXWp94dLP1+h8b3J2a2h17N/kb1pXXnD8/nzo0svP/VNNUFtdVlzmzcrQ3evw+mdaWWft4OT5ZVtVUlNcdeLSy8nN2fhcT01PWGrm19Xga1lYYHb16dzU0tv5Y15jYV5gcubb19ba8llLSEpQXfPWzMrL0d70cGVdYfjc2N35YFZRTkxOXOvTztDW3eZ+YFlcb+3q8//78PB8bW366u1zZmhwc21qb/nm39/j8GhaWWnl2drc3eV1V0pHTmzc1NPRz9PmYlVYa+nk6+/t+WVUTk9YaPTe1dDR2OD1aF1ebPXp6O92Zl9dXV9q9+Lb2uL+a2lkXFpo5NfX293d5m9YUFds7u35+e7wcWBfb+PX2N7k6ftnXFpfa3zy6+n2aV1dZGtv/eDTz9bmeGtpZ2JfZ/Xg5HxfWFNSVV/u1c3MzM/X425YUVVjevz++npkVk5OV2/g0srHyMzV8FtPTlJXX3rl4PlgV1leau/dz8rM1/BpXlpUUVhl/+/u7fJkU1Je99vSzcnK0OVfT05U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2srFxs3ec1pPTE1a99rY4nhqa19WVGXf1dLNx8fN2e1kT0RAR1Rs59rSzs/afl9cX2zn19TV0tP9Sj0+TGv8eNvEvstqT1VtcFxm1cjPelpbXVJKSlX02NXVz8zR6WVcXWJnY19gdtzO1GNISVleUFDwyMDI33Dv42pOUe/Pz+Bye+X3T0RJX/J4ae/SzNZwXWvv+GVm487M1OlybWlbTkpPZ+Tb3N/k5/djV1t04NfRztL1TkNETlldatjEv8PN2NngXUY/R1ptanLf0dX4VU5Xavfi1s/Ozth1T0hHTFhy4NHKydDmbFxXV1153NHP1OJjT0tLTVNj6NXNzM7W5XFcUU1NVWnv4NjPzc/deF9dYm386NvT1O5USEdKTlj/1cnFydh7X1xdXmF34NjdeVlQUFFTWGjezcjJzNLfel1UUlZcZ3ru6/xoYWj/7Orq4tva53BjY2dgVlNf5tbZ4uTe4HpcW3Lk4+vn3uR0XVhZXGJt9+Pa2Nzl7PL/e3NhV1deZGBebt/R0d7z8un2ZF1s597raFxcXFpaZevX0tLT1+VoVlFWXmv549zc5m9bVFRZY3zfz8nIzuRnWVRPTVNq3dLT2uLwZlZRVmXw3trY1tt4V1FXZXT34tTO0Nx9YVtYV1deeeHb3eTv/Hl2dHB49/ZzaGhufH51dnx5bmlx7uLg49/Y2f5XUFhfX2Fz39PU5HFoYVdQU2fi08/T2OB1WFBRVFlo49HO0t3ub11RTldv49jS0NPc8WVaVlZcaPfm5u7z9XptbXzt6/Du6erw/XtvXVBOVmJx7trNycrQ4fH4cWJfa/vu83NnYVxVUVVfbvfg2Nfa4/pvaWVo/ujsfHJ+e2lgZG797u3r49/k+G5rcXl0amRoeerh6GpUVGR3Zlxl69ja6Ozaz9Pnbm76d11TV27r82507OXsfXP24+Lo5d/c3+5xam1vbmxwffr+b2pw/vDm3+Lm6fRvZWNnb/br7fpkUElLU11fZurTzc/a4d7geVxZX2x7/n76fmtcUk9RW37Xzs/T1dnoYE9OV2t4eunZ1tvk6+be3+Hb09DX525bUEpHSlh1697Y1NjsYFNQUlBRW3zd1dLQz9HZ72ZgbvLt6+LZ09fl8N7W0s/P1djdc1ZMRkZJTE1RWmNnaGNdYPri2s/KyMjL1etxYFdTUlFVX2ZhZFxOTE9OSkpQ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/erc2Nzqem1tffP9b250en1wZWZ+59/g5ers+Gxnd+vnfVhLS1Z35NnOycvWdVNOT1JWZOLT1OVqXmJteO/bz83W/VxSTUpNW+fPzM3Q1Nv7WU1MUF1u9uHW09ji/G1ucGhjZWdnaW185tvb4/F9dm1lYmdtdvnu7fduZmlwevXo4d/g5+nk5P1bTk1SXnbj0svM1/dfVlNVXf7az9LlZ1lWVVhl59PO0+hlWVVWXf7c1NnyYl5lbXb35drZ62JYW2Z3/PHk3+tuYGJ07efm4+X3ZltaXGF35NjU1d58XVVTVmH74dzc4/R4/O3q7ftqXVhXWWTu2NDQ1t7tdWBYWGB96uXm6fNuX1xhd+ni5ez4b2Zlbfjl4Ofv8/xuZGFlZmJhbenb2d7j5+5zYVxfbvXw/Xr++v7/9OXc2+P1dmpfWVZZY3Tw493b3OHycGhiXl5mefDu8/v+fXVtb/rp4+Pk6PBxX1lZX2p+6t7Z2NzpfmhdWlxldvXv6+Xj5u31+v57eXp9e3BiWlddcOjb1tTW3vlhW11jaGlu+evt/Xf66+bp7vHy/mleXWNtevfq4N7i7nltaWZiZnPw5+fvfnJubnf69fPu7fN1aWZsfPDs7Ozu9XpwcXl8dW5x/PT9cm91fvny7Obj6PD28/ZuW1JSW2/q3dbR095vW1ldYGNt7Nzc7WpkdOzo7fLu7f1jWVpmfPXu5t7e5vxxdHpya2x4/Xpzefjv7u3t7/V5amVre/Hs8Pz89v14eX778OrtfmxoaWppanbq3t3k7fR+bWZndOzk9V9VVV927N/X0NLfbFhUV1pfdeLY2OdsX2Ntevbn3d3qbV5dYGBk+97Y2uTw/XhrYmFpefX1+vft5ePp7vP+c2lfW1xmfuvi3dzf7WxfX2JlaW51fv5+/f9zbG55+O/s7fH8dnd+/nNiWVdcaPjg19HT3PZgVlRYYfje1tXb7XJqa3X05dvY3O9taGlw9eHX09be73dqZWhu++ni4+jw+/36/nRtbW1nX15lc3x4c3N0aV9eY2ZpbW9wbmZgXltYWl5kaG56+vn6/Pv6blxVUU9QVV5939nZ3eT1al5cYnjk2NTV2+Hj4d7Y0c3Lztbg7f325NrU09fd3+bx+/f3fnd49N/Y19rkY1JRVV3y2dTY8lxUV2Bv79/d3NbU1tbW1NTX1s/N0edLMSgkJSgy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zsvN2PdcUU5QWWV869/c3eDg3t/wZllVV1xr7dvV1dri7350bmhkYF5dXmvt2tPT2eZ6ZFxZWl5nbnR79Ofd2trf7WtXTkxPWnXg1tLU2uDr/WxiXVlWWF1u59fQ0NfkcF1YW2RscHv37+ng29jc7WpdWVZWWmfx3trZ2dvg7H5sY15aVFNc/NvQzs7S32xUTUxPWWzm1tDT2+b2cmZfXV5fXl5ic+fY0M/T3PNhVVBTXGv36eXn6+vo5eXp92xeWVldafTg2tre635vbGxtcHBtaWZocPnp39va3utyYFpYW2V66+De4ev5e3h2dnp8enNua2lqcfjo4d/j7P5sYl9jb/ju7e3t9Hxydfru7vl2bGVfYXTn3d3l92xhYGr45N7g7nBjX2Jv7+Lg6f9oXl1jeOje3+h+aWJkb/Tn4ePsemtqbnn8+Pl7bWltfe/q6ert9HxvamlqamtwfvDp5ODg5fNtYF1dYGhx+urf3Nzg6vxtZF5dYGp4+O7o5eXp8Pt9enBnYWFmbXzu4tzc4u1+bWNeXmRte/jv6OLf3+HpfmRYUlBWZOzYz87R3PdhV1VZX2367Onr8PLv6ufo73tpXllZXXDl19LU2ultXFdZXmp59u7r6+rp5+js93NnYF1eYm736OHf4un1dWljZGx98u3q6u30/H7//XtvaGRkaHTx5d7d4ex6aWJiZm159+7t8PP09/51bmtscXv27uvr7O/6d29ubnBydXVwa2p37N/c3N7pe2VdXF9ocvrt6ezz+/v49fj/d3Bta2569e7t7vD0/Hlzb25ubm92+u3m4+bufW5oZ2pyffv8e3JvdvPl397k8W5fWlpgc+zi4OLo8X56/vj9cGVfYGZz7t/b3OP1bmRiZGlwev769e/r6Ojt+3BpZmZqcf3w6+rq7fP8e3h3dXFsZF9keefc19fc621dWVpfan3u6ens8fPx7+/3d2lgXl9p/ung3uHq+3Bram52fX57d3R2/e/o5ufr+G1gXF1jb/Xk3Nre6ftyamVkZ251dXBwePnt5t/e4e11ZV5dYGp+7Obl6O30+n52cGxqaWpve/Ts6Ofo7PZ3bGdmZ2169Ozp6e3y/HhvbW5yeHx+/3tycf7s5ubp7fpxaWZpcn779/Py9v1+/fn5/Xt1cG1tcHv48vHx9Pj7/Pz9fnlzcHX+8uzs8XpqYl9kcu/k3+Hn73xuamxxdnVxcHR89+zl4uXvdmhhYGNrfe3m5OXq83txbm5ubnBydHn98+3q6+/2+350bGlpa2978+nl5enxe21nZmhtefnx7u3t7vD0+npwa2lqbXP+8Ovq6+72e3BtbXB2ffr29ff6/Pz9/316dW9tbXT26eTk5+38cWppamxsbGxue/Dm4N7g6f1qYF5ianf06+rt9f59/vr3+P14b2trcP/w6ujr8nxva2ptdf/49fT19vb3+Pt+enVxcHF1e/z28vH0+P18eXZ3eHp9/fn4+v1+fX5+fn5+fHl4eX779/X19vp8dnJydXn++PTz9vt+enh3eHt9/v38/P39/Pv8/f9+fHx9fX15dXV6/PXx7/D1/ndycXR4fP77+/1+ff/8+vv9fXl3dnl9+/j3+Pr9fnx8e3x7e3t8fv37+fn6/P98enl5e3x+/v38+/v7/P5+fHp5ent9/vz7+/v8/f7+/358enh4en38+ff3+v18enh5e33+/f39/f39/f7/fnx8fHx9//79/f39/n5+fX1+fn5+fX1+//38/Pz9/318fH1+fv/+/v7//37//////35+fn5+///+/v///35+fn7/////////////////////////////////////'
  };
  return {unlock,play,stop,effect,stopJam,close,coda:(...args)=>finale?.sync(...args)};
})();
