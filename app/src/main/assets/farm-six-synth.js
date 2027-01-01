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
  // upper edges of a raw square oscillator. All sources are generated here.
  const partials={
    reed:[1,.13,.37,.04,.16],pulse:[1,.53,.15,.07,.18,.08,.04],
    guitar:[1,.52,.33,.08,.14,.10],brass:[1,.66,.45,.34,.19,.14,.06],
    horn:[1,.36,.25,.15,.08],pipe:[1,.65,.08,.38,.04,.02,.03,.13],
    bell:[1,.09,.02,.13,.30,.02,.08],glass:[1,.02,.14,.03,.02,.07],
    pluck:[1,.08,.52,.03,.21,.02,.10],keys:[1,.53,.22,.15,.05,.04,.03],
    bass:[1,.40,.19,.10,.03]
  };
  const hz=n=>440*2**((n-69)/12);
  let ctx,out,noise,waves,band,jam,wanted='';
  function unlock(){
    if(!ctx||ctx.state==='closed'){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return false;
      try{
        ctx=new Audio();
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
      case 'cackle':{
        // A pitched breath through the telephone. Two resonances shape the
        // open vowel, with a longer exhale and a falling pitch on the last one.
        const voice=ctx.createGain();voice.gain.value=.94;
        for(const [center,q] of [[760,4.2],[1190,7.4]]){
          const vowel=ctx.createBiquadFilter();
          vowel.type='bandpass';vowel.frequency.value=center;vowel.Q.value=q;
          voice.connect(vowel);vowel.connect(out);
        }
        const laugh=key==='scoff'?[[0,44,.15]]:
          [[0,50,.12],[.18,53,.11],[.36,51,.11],[.545,48,.13],[.76,46,.31]];
        for(const [delay,n,len] of laugh){
          dust(voice,at+delay,len*.83,1100,.85);
          tone(voice,'sawtooth',n,at+delay+.027,len,.65,n-7);
          tone(out,'sine',n,at+delay+.033,len,.13,n-7);
        }
        break;
      }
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
  function close(){
    stop();
    if(ctx&&ctx.state!=='closed')ctx.close()?.catch(()=>{});
    ctx=out=noise=waves=null;
  }
  return {unlock,play,stop,effect,stopJam,close};
})();
