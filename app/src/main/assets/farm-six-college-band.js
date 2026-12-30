/* The last streetlight. Sol and Kit catch each player alone, once, before
   they leave the tape machine. All timing is on the paused game clock. */
'use strict';
window.FarmSixCollegeBand=(()=>{
  const {round,min,max,sin}=Math;
  const ink='#14142a',night='#212343',navy='#293560',smoke='#727fa1',brass='#ed9b47',gold='#ffd57a',
    bone='#fff1cf',blue='#80dfeb',rose='#ee6c69',sea='#36817c',wine='#933d5d';
  const ease=v=>min(1,max(0,v));
  // The bandleader's round coat, brass clasp and flat cap contrast with
  // Kit's teal tailcoat, pillbox hat and long microphone lead.
  function player(a,sol,x,y,t,walking,song){
    const {r,e,box,line,f}=a,w=sol?12:7,h=sol?21:27,skin=sol?'#b96d46':'#f3ac74',trim=sol?brass:sea;
    const step=walking?round(2*sin(t*18)):0;
    e(x,y,12,3,'#0c0d224f');
    for(const k of [-1,1]){
      const u=x+k*4;
      r(u-2,y-11,5,10+k*step,ink);r(u-3,y-3+k*step,7,3,ink);
      r(u-2,y-3+k*step,3,1,smoke);
    }
    y-=walking?Math.abs(step):song?round(sin(t*10)):0;
    const b=y-h;
    if(sol){
      e(x,y-13,14,10,ink);e(x,y-13,12,9,night);
    }else{
      f([[x-8,b],[x+6,b],[x+13,y-3],[x+1,y-9],[x-8,y-7]],ink);
    }
    box(x-w,b,2*w+1,h-6,night,ink,smoke);
    f([[x-5,b],[x,b+9],[x+5,b]],bone);line(x,b+2,x,b+8,trim,2);
    for(const k of [-1,1]){
      line(x+k*(w-1),b+1,x+k,b+11,trim);
      r(x-2+k*w,b+4,4,h-12,ink);r(x-1+k*w,y-9,3,3,skin);
      r(x-1+k*w,y-10,3,1,bone);
    }
    r(x+1,b+12,2,1,gold);r(x+1,b+15,2,1,gold);
    e(x,b-5,10,9,ink);e(x,b-5,9,8,skin);
    for(const k of [-1,1]){
      box(x+k*4-3,b-7,7,5,'#111324','#090b18',navy);
      r(x+k*4-2,b-6,2,1,blue);
    }
    r(x-1,b-6,2,1,ink);
    if(song&&!sol)e(x,b,2,2,wine);else r(x-2,b,5,1,ink);
    if(sol){
      e(x-1,b-11,12,5,ink);e(x-2,b-12,10,4,navy);r(x-10,b-10,21,2,ink);
      r(x-4,b-10,16,1,brass);r(x-7,b-13,3,1,gold);
    }else{
      box(x-8,b-18,17,10,sea,ink,blue);r(x-7,b-14,15,5,night);
      r(x-10,b-10,20,2,ink);r(x+4,b-16,2,4,gold);r(x+3,b-15,4,2,gold);
    }
    if(!song)return;
    if(sol){
      line(x,b,x+5,y-8,ink,4);line(x,b,x+5,y-8,gold,2);
      e(x+10,y-7,6,4,ink);e(x+10,y-7,4,3,brass);
      line(x+12,y-7,x+13,y-16,gold,3);box(x+10,y-16,10,4,brass,ink,bone);
      for(let i=0;i<3;i++)r(x+3+i,b+4+i*3,3,1,bone);
    }else{
      line(x-9,b+12,x-13,y-2,ink);line(x-13,y-2,x-24,y+1,ink);
      line(x-4,b+2,x-9,b+12,ink,3);line(x-4,b+2,x-9,b+12,smoke);
      box(x-6,b-2,7,7,smoke,ink,blue);r(x-5,b+1,5,1,navy);r(x-8,b+8,4,3,skin);
    }
  }
  function patrolCar(a,t,p){
    const {r,e,box,line,f,text}=a;
    const x=round(198+330*(1-p)**2),y=round(98+19*sin(p*3.14));
    e(x,y,86,7,'#130f23a8');
    f([[x-78,y-8],[x-78,y-27],[x-43,y-31],[x-26,y-51],[x+32,y-51],[x+48,y-31],[x+75,y-29],[x+82,y-9]],ink);
    box(x-38,y-46,76,15,navy,ink,smoke);r(x-6,y-46,3,15,ink);
    line(x-31,y-33,x-21,y-45,smoke,3);line(x+3,y-33,x+12,y-45,smoke,2);
    box(x-39,y-28,77,21,bone,ink,gold);text(x,y-21,'CAMPUS PATROL',night);
    for(const k of [-1,1]){
      e(x+50*k,y-9,12,11,ink);e(x+50*k,y-9,7,7,smoke);e(x+50*k,y-9,5,5,navy);
      const c=k===-1?blue:rose;
      box(x+k*10-9,y-57,18,7,c,ink,bone);e(x+k*10,y-54,16,9,c+(sin(t*7)*k>0?'40':'10'));
    }
    box(x-82,y-24,10,8,gold,ink,bone);r(x+73,y-24,5,9,rose);
    if(p<1)f([[x-81,y-21],[x-196,y-2],[x-197,y+27]],'#ffffad44');
  }
  function nightfall(a,t,voidSky){
    const {d,r,e,box,line,f}=a,{sixLeft=0,width:W,height:H}=d.canvas,top=(216-H)/2;
    r(-sixLeft,top,W,H,'#11132c');
    for(let j=0;j<4;j++)r(-sixLeft,top+(57-top)*(.47+j*.14),W,(57-top)*.15+2,
      (voidSky?['#15152c','#181c37','#1d2341',navy]:['#303055','#69405d','#b75461','#ec805a'])[j]);
    const moonY=round(top+(47-top)*.44);
    e(247,moonY,19,19,voidSky?blue:gold);e(242,moonY-5,18,18,'#11132c');
    for(let j=0;j<53;j++)r(-sixLeft+(j*39)%W,top+(j*71)%(43-top),1,1,j%4?smoke:bone);
    if(!voidSky&&top< -63){
      // A wire dips between the two street lights. The phone at the
      // opposite end of the line is deliberately out of sight.
      for(let i=-sixLeft;i<W-sixLeft;i+=8){
        const y=-39+round(19*sin(i/116));
        line(i,y,i+8,-39+round(19*sin((i+8)/116)),ink,2);
      }
      for(const x of [32,320]){
        const y=-39+round(19*sin(x/116));
        r(x-2,y-10,5,-y+19,ink);r(x-7,y-3,15,4,ink);
      }
      for(const x of [61,70,86]){
        const y=-39+round(19*sin(x/116));
        e(x,y-3,3,3,ink);r(x+2,y-6,1,3,ink);r(x-4,y-2,4,1,ink);
      }
    }
    if(!voidSky)for(let i=0;i<W;i+=24){
      const x=i-sixLeft,y=22+FarmArt.noise(i,37)%29;
      r(x,y,24,61-y,i%48?navy:night);
      for(let j=0;j<3;j++)r(x+5+j*6,y+4,3,5,j%2?smoke:brass);
    }
    r(-sixLeft,60,W,H,night);r(-sixLeft,66,W,4,navy);
    for(let j=0;j<W;j+=46)r(j-sixLeft,102,24,2,smoke);
    r(-sixLeft,117,W,4,smoke);r(-sixLeft,121,W,3,ink);
    for(let i=0;i<H;i+=16)r(-sixLeft,125+i,W,15,i%3?navy:'#2e3657');
    for(const x of [32,320]){
      f([[x-8,21],[x+8,21],[x+58,145],[x-58,145]],'#ffdc9e11');
      for(let j=0;j<H/2-37;j+=7){
        const w=round(22+11*sin(j+t*1.5));
        r(x-w,142+j,2*w,3,'#ffd17920');r(x+6-w/2,143+j,w,2,'#ffd1792e');
      }
      box(x-4,15,8,126,navy,ink,smoke);box(x-8,127,16,19,night,ink,smoke);
      box(x-10,4,20,22,gold,ink,bone);e(x,13,21,24,'#ffdf8252');r(x-2,6,4,17,bone);
      e(x,146,35,9,'#ffbe761d');
    }
    for(let j=0;j<67;j++){
      const x=-sixLeft+(j*241)%W,y=128+(j*39)%(H/2-23);
      r(x,y,3+j%9,1,Math.abs(sin(t*.9+j))>.89?'#fab65470':'#12143138');
    }
  }
  function start({controls,button,heading,fx,score,drawHero,sound,state:s},name,place,next){
    const id=s.route,car=['jason','jarrod'].includes(id),voidSky=['luna','gpt','yhwh'].includes(id);
    let beat,at=0,clock=0,started=false,closed=false,song=false;
    score.cue('silence');heading(place,voidSky?'One light left':'After closing');
    function line(stage,words,options=[]){
      controls.replaceChildren();controls.scrollTop=0;
      controls.dataset.band=beat=stage;at=clock;
      const n=document.createElement('p');n.textContent=words;controls.append(n);
      options.forEach(([label,fn],i)=>button(controls,label,fn,i?'':'six-primary'));
    }
    const act=(stage,words,label,fn)=>line(stage,words,[[label,fn]]);
    function arrival(){
      line('approach',car?'Somebody’s coming the wrong way up the street.':'There’s a second set of footsteps.');
      if(car)fx('scratch');
      if(s.tracks.length)button(controls,'Skip to the song',perform);
    }
    function first(){
      act('intro','Sol   ·   We’re getting the band back together.',
        'You don’t look like you’re in a band.',()=>{
          act('name','Kit   ·   Appearances can be deceiving, '+name+'.','Okay. Play me something.',perform);
        });
    }
    function perform(){
      song=true;line('rest','Kit counts them in. One, two…');
    }
    function prompt(){
      song=false;
      line('quiet','Sol   ·   Damn. We lost our sound.',[
        ['I have a sound for you.',()=>{
          line('picker','Pick a song from this device.',[['Never mind',()=>result(false)]]);
          sound?.(ok=>{if(!closed&&beat==='picker')result(ok);});
        }],
        ['That’s too bad.',()=>result(false)]
      ]);
    }
    function result(ok){
      song=ok;
      if(s.tracks.length){
        const voice=({jason:'Jason',ramya:'Ramya',mei:'Mei',jarrod:'Jarrod',luna:'Luna',gpt:'GPT',yhwh:'Yahweh'})[s.tracks.at(-1)];
        if(voice){
          act('tape','Kit   ·   Listen closely. That’s '+voice+' on the other end.',
            'Can we talk to each other?',()=>{
              act('clue','Sol   ·   You’ll have to take turns. Record your part and we’ll send it back.',
                'Where do I start?',depart);
            });
          return;
        }
      }
      act('tape',ok?'Kit   ·   There. I can hear us. Your friends are still missing, though.':
        'Kit   ·   Maybe you can help us get it back. You’re looking for your friends, right?',
        'How do you know about them?',()=>{
          act('answer','Sol   ·   They’re the band. We’ve got everybody on tape, but in different years.',
            'Can you put us back together?',()=>{
              act('clue','Kit   ·   If you each record your part. You’ll hear one another as soon as you do.',
                'Where do I start?',depart);
            });
        });
    }
    function depart(){
      song=false;sound?.stop?.();
      line('depart',voidSky?'Sol   ·   Listen for the next voice.':'Sol   ·   Try the recorder by the pay phone.');
    }
    function draw(d,t,play){
      if(closed)return;
      if(!started){at=t;started=true;}
      clock=t;
      const elapsed=t-at,enter=beat==='approach',exit=beat==='depart';
      if(play){
        if(enter&&elapsed>=(car?2.2:1.65))first();
        else if(beat==='rest'&&elapsed>=1.45)prompt();
        else if(exit&&elapsed>=.84){closed=true;delete controls.dataset.band;next();return;}
      }
      const a=FarmPlacesArt.kit(d.canvas);
      d.save();nightfall(a,t,voidSky);
      const p=enter?ease(elapsed/.94):exit?1-ease((elapsed-.32)*2):1;
      if(car){
        patrolCar(a,t,p);
        for(let j=0;j<3;j++){
          const u=ease((p-.42-j*.07)*3),x=round(240+j*24-u*(188-j*5)),y=round(113-74*sin(Math.PI*u));
          a.f([[x-7,y],[x,y-17],[x+7,y]],rose);a.r(x-3,y-8,7,3,bone);a.r(x-9,y,18,3,ink);
        }
      }
      const k=enter?ease((elapsed-(car ? .93 : .2))/1.04):exit?1-ease(elapsed/.65):1;
      d.save();d.translate(82,151);d.scale(2,2);
      (drawHero||FarmSixArt.draw)(d,id,0,0,t,{face:'right',look:'plain'});d.restore();
      for(const [i,x] of [189,268].entries()){
        d.save();d.globalAlpha=ease(k*3);d.translate(round(x+(1-k)*(car?8:172)),round(154-(1-k)*(car?52:7)));
        d.scale(2,2);player(a,i===0,0,0,t,k<1,song);d.restore();
      }
      if(k===1){
        for(const [x,label] of [[82,name.toUpperCase()],[189,'SOL'],[268,'KIT']])a.sign(x,166,label,night);
      }
      d.restore();
    }
    arrival();
    return {draw,stop(){closed=true;delete controls.dataset.band;sound?.stop?.();}};
  }
  return {start};
})();
