/* Jarrod's missing guitar part. Each row is an eight-step loop. A dash
   lets the string ring. Playing slowly never costs the player a take. */
'use strict';
window.FarmSixTakes=(()=>{
  const keys='EGABD',tuning=[52,55,57,59,62];
  const parts=[
    ['Intro','E-G-A-G-','E-G-B-A-','G-A-B-G-','A-G-E---'],
    ['Verse','E-EG-A-G','E-EG-BA-','G-AB-D-B','A-GA-GE-'],
    ['Chorus','B-BD-BAG','A-AB-AGE','G-AB-D-B','AG-E-GA-'],
    ['Outro','EEGAB-AG','GAB-D-BA','BAG-AGEG','A-GE-E--']
  ];
  const bars=parts.flatMap(s=>s.slice(1));
  const slots=bars.map(bar=>[...bar].flatMap((key,i)=>key==='-'?[]:[i]));
  const breaks=[
    'Jarrod  ·  “That’s it. Play that back.”',
    'Jason  ·  “You still do that little fill.”',
    'Jarrod  ·  “Do you remember how we ended it?”'
  ];
  const beat=.54,tempo=.32;
  const ink='#111827',night='#1d2737',shadow='#131926',silver='#8ea6b1',
    rim='#596879',chrome='#ccd9cf',paper='#fff4cc',gold='#ffce72',salmon='#ff7359',
    amber='#c77c42',aqua='#81edcf',sea='#40877c',glass='#0d2329';
  const round=Math.round,sin=Math.sin,cos=Math.cos;

  // Keep the panel, lettering and meter scales on one cached backing plate.
  function face(){
    const canvas=Object.assign(document.createElement('canvas'),{width:352,height:216});
    const {box,r,e,f,line,text}=FarmPlacesArt.kit(canvas);
    function screw(x,y){
      e(x,y+1,3,3,ink);e(x,y,2,2,silver);line(x-1,y+1,x+1,y-1,night);
    }
    r(0,0,352,216,ink);
    for(const x of [0,337]){
      box(x,1,15,214,'#914938',ink,'#ffc27d');
      for(let i=0;i<9;i++){
        const u=x+2+(i*7)%11;
        r(u,4+i*19,1,32,i%2?'#bd6440':'#69323a');
        r(u,45+i*15,1,29,i%2?'#7e3830':'#d7884d');
      }
      for(const y of [12,203])screw(x+7,y);
    }
    box(11,1,330,214,rim,ink,chrome);
    box(14,3,324,208,'#354154',night,silver);
    for(let y=7;y<209;y+=3)r(15,y,322,1,'#405067');
    for(let j=0;j<3;j++)r(21,11+j*4,13,2,[aqua,gold,salmon][j]);
    text(83,11,'FOUR TRACK',paper,2);
    for(let j=0;j<11;j++){
      r(140+j*5,10,3,13,silver);r(140+j*5,9,3,13,ink);
    }
    r(17,27,318,1,ink);r(17,28,318,1,rim);
    // Smoked door, cream shell and a striped paper sleeve.
    box(19,33,184,103,night,ink,silver);
    box(23,36,176,96,ink,rim,night);
    box(29,39,164,90,'#b28a61',shadow,paper);
    box(30,39,162,88,'#e4cd99',shadow,paper);
    box(40,43,142,60,paper,'#d1935e');
    r(45,47,14,13,night);text(52,51,'A',gold);
    text(118,48,'WEDNESDAY',ink,2);
    for(let i=0;i<3;i++)r(41,63+i*12,140,12,[salmon,amber,sea][i]);
    box(50,65,122,36,ink,'#763e37','#482b32');
    box(87,72,48,21,'#23323a','#556267',ink);
    for(let i=0;i<9;i++)r(91+i*5,94,1,i%4===0?5:3,paper);
    f([[52,127],[63,105],[159,105],[170,127]],'#8a6b55');
    f([[54,127],[64,107],[158,107],[168,127]],'#caa371');
    r(66,107,90,1,paper);
    for(const u of [69,85,137,153]){
      e(u,119,5,5,'#d6b681');e(u,118,4,4,ink);e(u,118,2,2,rim);
    }
    for(const x of [35,186])for(const y of [45,120])screw(x,y);
    screw(111,112);
    for(const x of [39,137]){
      r(x,129,42,3,ink);r(x+2,130,38,1,rim);
    }
    // A pair of backlit, sprung needle meters.
    for(const [k,y] of [35,85].entries()){
      box(208,y-2,124,51,ink,night,silver);
      box(211,y+1,118,44,'#efb96a',ink,'#90543e');
      r(213,y+6,114,35,'#ffdb8d');r(214,y+9,112,28,'#ffe6aa');
      for(let j=0;j<31;j++){
        const angle=-.97+j*.065,dx=sin(angle),dy=cos(angle);
        const length=j%5?2:5;
        line(270+46*dx,y+53-46*dy,270+(46-length)*dx,y+53-(46-length)*dy,
          j>=23?'#bb403b':'#492c36',j%5?1:2);
      }
      text(270,y+21,k?'GUITAR':'DRUMS','#743931');
      text(222,y+32,k?'R':'L','#733f34');
      text(316,y+32,'VU','#733f34');
      r(212,y+42,116,2,'#b97448');
    }
    for(const y of [138,140])r(19,y,313,1,y===138?night:silver);
    box(19,144,313,62,ink,night,rim);box(22,147,307,56,glass,'#1e4850');
    for(let y=151;y<202;y+=3)r(23,y,305,1,'#102931');
    return canvas;
  }
  function reel({e,r,line},x,angle){
    const y=83;
    e(x,y,15,15,'#0a0f1c');e(x,y,13,13,'#baa481');e(x,y,11,11,paper);
    e(x,y,8,8,night);
    for(let i=0;i<6;i++){
      const a=angle+i*Math.PI/3;
      r(x+round(7*cos(a))-1,y+round(7*sin(a))-1,3,3,paper);
      line(x+9*cos(a+.5),y+9*sin(a+.5),x+11*cos(a+.5),y+11*sin(a+.5),amber,2);
    }
    e(x,y,3,3,rim);e(x,y,1,1,ink);
  }
  function needle({line,e},y,level){
    const a=-.99+level*1.88;
    const u=270+sin(a)*41,v=y+43-cos(a)*33;
    line(270,y+40,u+1,v+2,'#b88055');
    line(270,y+39,u,v,'#a73033',2);
    e(270,y+41,7,3,night);e(270,y+40,3,2,silver);
  }
  function start({d,controls,button,fx,leave,done}){
    const panel=face(),art=FarmPlacesArt.kit(d.canvas);
    let mode='ready',index=0,position=0,clock=0,oldTime=null,nextBeat=0,step=-1;
    let nowBar=0,wheel=0,assisted=false,wrong=false,closed=false,lastTap=null,lastStep=0;
    let clean=0,total=0,inTime=0,tracked=0,drum=-9,pick=-9,cursor=0;
    const partsDone=()=>Math.floor((index+Number(mode==='saved'||mode==='preview'||complete()))/4);
    const complete=()=>mode==='mix'||mode==='finish';
    const part=()=>Math.floor(index/4);
    const hits=()=>slots[index];
    const wanted=()=>bars[index][hits()[position]];
    const phase=()=>parts[part()][0]+'  ·  '+(index%4+1)+' of 4';
    function element(name,parent,cls){
      const el=document.createElement(name);if(cls)el.className=cls;parent.append(el);return el;
    }
    const title=element('h3',controls),prompt=element('p',controls);
    prompt.setAttribute('role','status');
    const pads=element('div',controls,'six-row');
    const pad=[...keys].map(key=>{
      const b=button(pads,key,()=>answer(key));
      b.dataset.takePad=key;b.setAttribute('aria-label','Play '+key);return b;
    });
    const menu=element('div',controls,'six-row');
    function command(name,id,fn){
      const b=button(menu,name,fn);b.setAttribute('data-take-'+id,'');return b;
    }
    const play=command('Play', 'play',listen);
    const guide=command('Guide','guide',()=>{assisted=!assisted;refresh();});
    const next=command('Next','next',()=>{if(mode==='saved'){index++;position=0;begin('listen',index);}});
    const finish=command('Finish','done',()=>exit(true));
    const skip=command('Skip','skip',()=>exit(false));
    let actions=[];
    function refresh(){
      if(closed)return;
      const listenNow=mode==='listen',record=mode==='record',saved=mode==='saved';
      title.textContent=complete()?'Wednesday  ·  Full mix':phase();
      if(mode==='ready')prompt.textContent='Jarrod taps a phrase. Play it back on guitar. Skip the dashes.';
      if(listenNow)prompt.textContent='Jarrod  ·  '+bars[index].split('').join('  ');
      if(record){
        const notes=hits().slice(position).map(i=>bars[index][i]).join(' ');
        prompt.textContent=wrong?'Try '+wanted()+' next. You can take your time.':
          assisted||part()===0?'Your turn  ·  '+notes:
          'Your turn  ·  '+position+' of '+hits().length+' notes. Tap Guide for help.';
      }
      if(saved)prompt.textContent=index%4===3?breaks[part()]:
        'Take saved. '+(tracked&&inTime===tracked?'Right on the beat.':'Hear the mix or keep going.');
      if(mode==='preview')prompt.textContent='Jarrod on drums. Jason on guitar.';
      if(complete())prompt.textContent=mode==='mix'?'Jason on guitar  ·  Jarrod on drums':
        'Jarrod  ·  “Make me a copy.”  '+clean+' of '+total+' notes on the first try.';
      guide.hidden=!(listenNow||record||mode==='ready');
      guide.textContent=assisted?'Guide on':'Guide';
      guide.setAttribute('aria-pressed',String(assisted));
      next.hidden=!saved;next.textContent=index%4===3?'Next part':'Next';
      finish.hidden=!complete();skip.hidden=complete();
      play.textContent=listenNow?'My turn':record?'Replay':saved?'Mix':mode==='preview'?'Stop':mode==='finish'?'Replay':'Play';
      play.hidden=mode==='mix';
      pads.hidden=!(record||listenNow);
      for(const b of [...pad,play,guide,next,finish,skip])b.classList.remove('six-primary');
      pad.forEach((b,i)=>{
        b.disabled=!record;
        if(record&&(assisted||wrong)&&keys[i]===wanted())b.classList.add('six-primary');
      });
      if(!record&&!listenNow)(saved?next:complete()?finish:play).classList.add('six-primary');
      actions=[...pad,play,guide,next,finish,skip].filter(b=>!b.hidden&&!b.disabled);
      const focused=actions.indexOf(document.activeElement);
      cursor=focused>=0?focused:Math.max(0,actions.findIndex(b=>b.classList.contains('six-primary')));
      if(record&&document.activeElement===play){
        cursor=assisted?keys.indexOf(wanted()):0;
        actions[cursor].focus({preventScroll:true});
      }
    }
    function begin(state,first){
      if(mode!=='record'||state!=='mix')FarmSixSynth.stopJam();
      mode=state;nowBar=first;step=-1;nextBeat=clock+(state==='mix'?.8:.32);lastTap=null;
      if(state==='listen')inTime=tracked=0;
      refresh();
    }
    function listen(){
      if(closed)return;
      switch(mode){
        case 'ready':case 'record':return begin('listen',index);
        case 'listen':mode='record';step=-1;FarmSixSynth.stopJam();break;
        case 'saved':return begin('preview',index-index%4);
        case 'preview':mode='saved';nowBar=index;step=-1;FarmSixSynth.stopJam();break;
        case 'finish':return begin('mix',0);
      }
      refresh();
    }
    function answer(key){
      if(closed||mode!=='record')return;
      const slot=hits()[position];
      fx('jam-guitar',tuning[keys.indexOf(key)]);pick=clock;
      if(key!==wanted()){wrong=true;refresh();return;}
      if(lastTap!==null){
        tracked++;
        if(Math.abs(clock-lastTap-(slot-lastStep)*beat)<.17)inTime++;
      }
      total++;if(!wrong)clean++;
      wrong=false;lastTap=clock;lastStep=slot;position++;
      if(position===hits().length){
        if(index===bars.length-1)return begin('mix',0);
        mode='saved';step=-1;
      }
      refresh();
    }
    function tick(){
      const demo=mode==='listen';
      if(++step===8){
        if(demo||nowBar===index){
          mode=demo?'record':complete()?'finish':'saved';
          step=-1;refresh();return;
        }
        step=0;nowBar++;
      }
      const note=keys.indexOf(bars[nowBar][step]);
      if(step%2===0)fx('jam-kit',step/2);
      if(note>=0){
        fx('jam-tom',tuning[note]);drum=clock;
        if(!demo){
          fx('jam-guitar',tuning[note]);pick=clock;
          // Double the downbeat in fifths when the chorus opens up.
          if((nowBar>=8&&nowBar<12&&step===0)||(nowBar===15&&step===5))
            fx('jam-guitar',tuning[note]+7);
        }
      }else if(step%2===0)drum=clock-.07;
      if(demo)pad.forEach((b,i)=>b.classList.toggle('six-primary',i===note));
      nextBeat+=demo?beat:tempo;
    }
    function draw(ctx,t,play=true){
      if(closed)return;
      const running=play&&!document.hidden;
      const elapsed=running&&oldTime!==null?Math.min(.12,Math.max(0,t-oldTime)):0;
      clock+=elapsed;
      oldTime=t;
      const rolling=['listen','preview','mix'].includes(mode);
      if(running&&rolling&&clock>=nextBeat)tick();
      if(rolling||clock-pick<.35)wheel+=elapsed*2.7;
      const {box,r,e,line,text}=art;
      ctx.drawImage(panel,0,0);
      for(let j=0;j<4;j++){
        const x=222+j*30,lit=j<partsDone(),on=j===Math.floor(nowBar/4);
        box(x-12,8,25,15,on?gold:lit?sea:night,ink,on?paper:rim);
        text(x,13,String(j+1),on?ink:lit?aqua:silver);
        if(lit)r(x+6,12,3,5,on?amber:aqua);
      }
      const progress=(nowBar+Math.max(0,step)/8)/bars.length;
      r(88,73,round(18-progress*13),19,'#100f1b');r(116+round(13-progress*13),73,18-round(13-progress*13),19,'#100f1b');
      for(const x of [68,154])reel(art,x,wheel);
      const amplitude=age=>Math.max(0,Math.exp(-age*5.4)*(1-.88*Math.exp(-age*54)));
      needle(art,35,amplitude(clock-drum));needle(art,85,amplitude(clock-pick));
      const rec=mode==='record',col=rec?salmon:rolling?aqua:gold;
      e(33,158,3,3,col);
      const flag=rec?'REC':mode==='ready'?'STOP':mode==='listen'?'PLAY':rolling?'MIX':'SAVED';
      text(65,153,flag,col,2);
      text(168,153,parts[Math.floor(nowBar/4)][0].toUpperCase(),paper,2);
      text(277,153,'TAKE '+String(nowBar+1).padStart(2,'0'),aqua,2);
      for(let i=0;i<8;i++){
        const key=bars[nowBar][i],x=28+i*37+(i>3?3:0);
        const active=rolling&&i===step,waiting=rec&&i===hits()[position];
        const hit=rec&&i<hits()[position];
        const hidden=rec&&part()>0&&!hit&&!assisted&&!(wrong&&waiting)&&key!=='-';
        const color=active?gold:hit?aqua:waiting?gold:paper;
        box(x,170,34,26,active?color:hit?'#19554e':'#142d39',waiting||active?gold:'#30605e');
        text(x+17,177,hidden?'?':key,active?ink:key==='-'?sea:color,2);
        if(key!=='-'&&!hidden)r(x+5,192,4+keys.indexOf(key)*5,2,active?ink:color);
      }
    }
    function stop(){closed=true;FarmSixSynth.stopJam();}
    function exit(finished){
      if(closed)return;
      stop();
      if(finished)done({clean,total});else leave();
    }
    function input(key){
      if(closed)return false;
      if(key==='back')exit(complete());
      else if(key==='ok')actions[cursor]?.click();
      else if(['left','right','up','down'].includes(key)){
        if(mode==='record'&&(key==='down'||key==='up')){
          cursor=cursor<5?5+Math.round(cursor/2):(cursor-5)*2;
        }else{
          const delta=key==='left'||key==='up'?-1:1;
          cursor=(cursor+actions.length+delta)%actions.length;
        }
        actions[cursor]?.focus();
      }
      return true;
    }
    refresh();
    return {draw,input,stop};
  }
  return {start};
})();
