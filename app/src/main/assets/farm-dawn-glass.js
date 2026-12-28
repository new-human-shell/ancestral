/* The old field glasses. Prints keep the light, the view, the chosen instant
   and who was there. No camera, microphone or network access. */
'use strict';
window.FarmDawnGlass=H=>{
  const {A,places,q,write,env,here,together,who,lit,calls,birds,levels,note,page,paint,info,route,summary}=H;
  const {actions,text,fine}=FarmPage;
  const {ink,dark,deep,pine,teal,oak,wood,bark,sand,cream,white,light,gold,moss,leaf,sky}=A.palette;
  const {w,h}=A;
  const labels=['The way the light fell','Who was beside me','One thing I saw'];
  const limit=(x,max)=>Math.min(max,Math.max(0,x));
  const other=id=>places[birds[id].where][3].find(i=>i!==id);
  const taps=b=>b.notes.filter(i=>i!==null);
  function choose(k){
    const pair=places[k][3];
    info('The brass field glasses',[
      'An old strap, two clear lenses. A little thumbprint between them.',
      'Tap the creature or turn the wheels to follow it. Adjust the focus until the corners turn gold.'
    ],pair.map(id=>[birds[id].name,()=>search(id),id,(lit(id)?'Seen · ':'')+birds[id].clue]),
      (a,n)=>A.small(a,n,k,env(),pair.find(id=>!lit(id))||pair[0]));
  }
  function field(a,n,v,b,x,y,focus){
    const {r,e,line,d}=a,k=b.where,t=A.tones(v);
    const water=['reed','hide','bridge'].includes(k);
    const flies=['swallow','hawk','bee','firefly'].includes(b.id);
    A.skyBand(a,w,86,v,k);
    for(let j=0;j<4;j++)A.tree(a,(x+48+j*83)%256-26,91,37+j%3*7,v,k==='orchard');
    if(water){
      A.lake(a,0,78,w,37,v);
      for(let j=0;j<10;j++)A.reeds(a,8+22*j,122,j%2?t[0]:t[2],n*.23+j);
    }else{
      r(0,84,w,h-84,t[1]);
      for(let j=0;j<20;j++)A.grass(a,j*10,95+A.n(j,1)%20,t[3],2);
    }
    if(['duck','frog','heron'].includes(b.id)){
      A.lake(a,0,y+5,w,h-y-5,v);
      const rise=b.id==='heron'?16:6;
      for(let j=0;j<3;j++){
        const rad=10+(j*6+Math.floor(n*.6))%19;
        e(x,y+rise,rad,rad*.19,'#fff7cd44');
      }
    }else if(!flies){
      const dir=x>80?-1:1;
      line(x+dir*24,y+5,x-dir*132,y+25,bark,6);
      line(x+dir*24,y+5,x-dir*127,y+21,wood,2);
      line(x-dir*45,y+15,x-dir*31,y-8,bark,3);
      for(const [u,v] of [[25,4],[-29,-7],[-37,-13]]){
        e(x+dir*u,y+v,8,4,t[1]);e(x+dir*u,y+v-2,6,3,t[3]);
      }
    }
    if(flies&&b.id==='bee'){
      line(x+1,y+12,x+7,y+44,pine,2);e(x,y+13,13,4,cream);e(x,y+11,6,3,gold);
    }
    const drift=flies?A.wave(.39*n,2):0;
    if(focus){
      d.save();d.globalAlpha=.44;
      for(const u of [-1,1])A.animal(a,b.id,x+u*(1+focus),y+drift+u,n*.52,1.2,1,flies);
      d.restore();
    }else A.animal(a,b.id,x,y+drift,n*.52,1.25,1,flies);
    A.air(a,w,h,v,n);
  }
  function frame(a,n,b,s,v){
    const {r,e,d,line,box,text}=a;
    const x=osc(b.col-s.col),y=vert(b.row-s.row),focus=Math.abs(s.depth-b.depth);
    r(0,0,w,h,dark);
    for(const j of [67,121]){
      e(j,55,53,53,ink);e(j,55,52,52,gold);e(j,55,50,50,pine);
    }
    d.save();d.beginPath();
    for(const j of [67,121]){d.moveTo(j+48,55);d.arc(j,55,48,0,Math.PI*2);}
    d.clip();field(a,n,v,b,x,y,focus);
    const colour=s.ready?light:white;
    for(const dx of [-1,1])for(const dy of [-1,1]){
      const u=94+18*dx,t=54+18*dy;
      line(u,t,u-dx*6,t,ink,2);line(u,t,u,t-dy*6,ink,2);
      line(u,t,u-dx*6,t,colour);line(u,t,u,t-dy*6,colour);
    }
    if(x<29||x>159||y<17||y>90){
      const angle=Math.atan2(y-54,x-94),u=94+27*Math.cos(angle),t=54+27*Math.sin(angle);
      e(u,t,4,4,ink);e(u,t,3,3,gold);
    }
    d.restore();
    for(let j=0;j<3;j++)box(6,42+9*j,9,7,s.depth===j?gold:deep,ink,s.depth===j?white:sky);
    box(68,100,52,13,s.ready?pine:deep,ink,gold);
    text(94,104,s.ready?'READY':levels[s.depth].toUpperCase(),s.ready?light:cream);
    if(s.hold)text(169,106,'STILL',sky);
  }
  const osc=delta=>94+19*delta,vert=delta=>54+17*delta;
  function search(id){
    const b=birds[id];if(!b||!H.own())return;
    const v=env(),s={col:3,row:2,depth:1,frame:0,hold:H.still(),ready:false};
    const root=page(b.name,b.clue,
      '<div class="dawn-hint" aria-live="polite"></div><div class="dawn-wheels"></div>'+fine(b.clue),
      [['Hold still',()=>{s.hold=!s.hold;const b=root.querySelector('[data-choice="hold"]');b.textContent=s.hold?'Let it move':'Hold still';},'hold'],
        ['Listen',()=>calls(id),'hear'],['Look for something else',()=>choose(b.where),'more']]);
    const zone=root.querySelector('.dawn-wheels'),hint=root.querySelector('.dawn-hint');
    function adjust(dc,dr,dd){
      s.col=limit(s.col+dc,6);s.row=limit(s.row+dr,4);s.depth=limit(s.depth+dd,2);
      const dx=b.col-s.col,dy=b.row-s.row,ddiff=b.depth-s.depth;
      const steps=[];
      if(dx)steps.push((dx>0?'right ':'left ')+Math.abs(dx));
      if(dy)steps.push((dy>0?'down ':'up ')+Math.abs(dy));
      if(ddiff)steps.push((ddiff>0?'farther ':'nearer ')+Math.abs(ddiff));
      s.ready=!steps.length;
      hint.textContent=s.ready?'In focus. Keep this moment?':'Try '+steps.join(', ')+'.';
      zone.querySelector('[data-choice="print"]').disabled=!s.ready;
    }
    const wheel=(name,key,dc,dr,dd)=>[name,()=>adjust(dc,dr,dd),key];
    actions([
      wheel('← Left','left',-1,0,0),wheel('↑ Up','up',0,-1,0),wheel('Right →','right',1,0,0),
      wheel('Nearer','near',0,0,-1),wheel('↓ Down','down',0,1,0),wheel('Farther','far',0,0,1),
      ['Keep this picture',()=>{if(s.ready)capture(id,v,s.frame);},'print']
    ],zone);
    if(s.hold)root.querySelector('[data-choice="hold"]').textContent='Let it move';
    adjust(0,0,0);
    const c=paint(root,(a,n)=>{if(!s.hold)s.frame=n;frame(a,s.frame,b,s,v);},75);
    c.classList.add('dawn-touch');
    let anchor;
    c.onpointerdown=e=>{
      if(anchor||e.button!==0)return;
      const rect=c.getBoundingClientRect();
      anchor={id:e.pointerId,x:e.clientX,y:e.clientY,col:s.col,row:s.row,rect};
      c.setPointerCapture(e.pointerId);
    };
    c.onpointermove=e=>{
      if(e.pointerId!==anchor?.id)return;
      const {x,y,col,row,rect}=anchor;
      const u=Math.round((e.clientX-x)*w/rect.width/19),t=Math.round((e.clientY-y)*h/rect.height/17);
      if(u||t)anchor.moved=true;
      if(anchor.moved)adjust(col-u-s.col,row-t-s.row,0);
    };
    c.onlostpointercapture=c.onpointercancel=()=>{anchor=null;};
    c.onpointerup=e=>{
      if(e.pointerId!==anchor?.id)return;
      if(!anchor.moved){
        const {x,y,rect}=anchor;
        adjust(Math.round(((x-rect.left)*w/rect.width-94)/19),Math.round(((y-rect.top)*h/rect.height-54)/17),0);
      }
      anchor=null;
    };
  }
  function capture(id,v,n){
    const state=q(),old=state.prints?.[id],guest=together();
    const print={...v,frame:n,by:who(),with:guest===who()?'alone':guest,age:H.age(),caption:old?.caption??2};
    const seasonal=id==='comma'?{...state.seasons,[v.season]:print}:state.seasons||{};
    const marked=Object.keys(seasonal).length>=3;
    if(!write({prints:{...state.prints,[id]:print},seasons:seasonal,marked}))return;
    note('picture-'+id,birds[id].line);
    if(marked&&!state.marked)note('marked','Three seasons. Every time, the same little white notch.');
    if(H.seen().length===14)note('fourteen','Seven mornings and fourteen neighbors.');
    FarmDevices.sound([7,11,14]);
    plate(id,print,true);
  }
  function plate(id,p=q().prints?.[id],fresh=false){
    if(!p||!H.own())return;
    const b=birds[id],by=FarmLife.names[p.by],guest=p.with==='alone'?'alone':'with '+FarmLife.names[p.with];
    const lines=[
      H.skies[p.sky]+' · '+H.hours[p.phase]+' · '+H.years[p.season],
      by+' '+guest+' · Luna at '+p.age,b.line
    ];
    const entries=id==='comma'?Object.entries(q().seasons||{}):[];
    const root=page(b.name,'A still picture of '+b.name,fine(places[b.where][0]+' · '+summary(p))+
      '<div class="dawn-note">'+text(lines[p.caption])+'</div>'+
      (id==='comma'?fine(q().marked?'Match the notch in three different seasons. It’s at the very end of the left tail feather.':
        entries.length+' of 3 seasons · Change the light to visit another.'):'')+fine(H.guide(b.where)),[
        fresh&&['Change the caption',()=>caption(id,p,lines),'caption'],
        id==='comma'&&['Visit another season',H.settings,'light'],
        id==='comma'&&['Look in the kitchen',H.sill,'window'],
        ['Try the call',()=>call(b.where,id),'call'],
        ['Look for '+birds[other(id)].name,()=>search(other(id)),'other'],
        ...entries.map(([i,item])=>['Comma in '+H.years[i].toLowerCase(),()=>plate('comma',item),'plate'+i]),
        ['Another picture',()=>search(id),'more'],['All our pictures',album,'album']
      ]);
    paint(root,a=>{
      field(a,p.frame,p,b,94,55,0);
      for(const [x,y,dx,dy] of [[0,0,w,5],[0,0,5,h],[w-5,0,5,h],[0,h-9,w,9]])a.r(x,y,dx,dy,cream);
      for(let j=0;j<4;j++)a.r(152+6*j,107,4,5,j===p.season?oak:sand);
    },0);
  }
  function caption(id,p,lines){
    info('Under the picture','What should we remember?',labels.map((l,i)=>[l,()=>{
      const print={...p,caption:i},patch={prints:{...q().prints,[id]:print}};
      if(id==='comma')patch.seasons={...q().seasons,[p.season]:print};
      if(write(patch))plate(id,print,true);
    },'caption'+i,lines[i]]),(a)=>field(a,p.frame,p,birds[id],94,55,0));
  }
  function album(){
    const ids=Object.keys(birds);
    const root=page('Sketches and calls','Two rows of seven creatures, one pair for each stop.',
      fine(H.seen().length+' of 14 · A blank leads to the spot.')+text(H.guide()),[
        H.seen().length===14&&route('hide','The folded page at the shelter'),
        ...ids.map(id=>lit(id)?[birds[id].name,()=>plate(id),'see-'+id,summary(q().prints[id])]:
          route(birds[id].where,places[birds[id].where][0],'seek-'+id,birds[id].clue))
      ]);
    paint(root,(a,n)=>{
      a.r(0,0,w,h,bark);a.box(3,3,w-6,h-6,cream,oak,white);
      for(let i=0;i<14;i++){
        const col=Math.floor(i/2),x=19+25*col,y=i%2?81:33,id=ids[i];
        a.box(x-12,y-22,24,43,lit(id)?sky:sand,wood,cream);
        if(lit(id))A.animal(a,id,x,y,n*.3,id==='heron'?.51:.62);
        else a.e(x,y,3,3,cream);
        if(q().calls?.[id]){a.r(x+7,y+10,1,7,pine);a.e(x+5,y+16,2,2,pine);}
      }
    });
  }
  function call(k,id=places[k][3][0]){
    const b=birds[id],notes=taps(b),tune=[...new Set(notes)].sort((a,b)=>a-b);
    const labels=['Low','Middle','High','Top'].slice(0,tune.length);
    if(tune.length===1)labels[0]='Tap';
    if(tune.length===2)labels[1]='High';
    const song=b.notes.map(i=>i===null?'·':labels[tune.indexOf(i)]).join(' ');
    const v=env(),root=page('Whistle back',b.name+' · '+song,
      fine(b.name)+text(song)+'<div class="dawn-keys"></div><div class="dawn-hint" aria-live="polite"></div>'+
      fine('Play the notes in order. The dots are rests. Take all the time you like.'),[
        ['Hear it again',()=>listen(),'hear'],['Start over',()=>{pos=0;prompt();},'reset'],
        ['Listen for '+birds[other(id)].name,()=>call(k,other(id)),'other']
      ]);
    let pos=0,beacon=-30,now=0;
    const hint=root.querySelector('.dawn-hint');
    function prompt(miss=false){
      hint.textContent=(miss?'Another try. ':'')+'Next · '+labels[tune.indexOf(notes[pos])]+'   '+pos+'/'+notes.length;
    }
    function listen(){beacon=now;calls(id);}
    function key(i){
      if(pos>=notes.length)return;
      FarmDevices.sound([i]);
      if(i!==notes[pos])return prompt(true);
      if(++pos<notes.length)return prompt();
      const answered=q().answered||id==='comma';
      if(!write({calls:{...q().calls,[id]:true},answered})){pos--;prompt();return;}
      note('reply-'+id,id==='comma'?'Two notes and a pause. Two more on the other side of the glass.':'A sound to put beside the picture.');
      info('There it is',[
        id==='comma'?'The first two notes come back at once. A second later you hear them again, an octave higher, from the kitchen.':
          id==='frog'?'The effect is instantaneous. The near bank goes quiet. From the far bank there’s a deafening reply.':
            id==='tap'?'There’s a tick in the wood against your hand before there’s a sound in your ears.':
              'A pause. A twig moves. The little tune has acquired a final note that you could have sworn was missing before.',
        H.guide(k)
      ],[['Listen together',()=>FarmDevices.sound([...b.notes,null,...b.notes.map(i=>i===null?null:i+12)]),'duet'],
        ['Look through the glasses',()=>search(id),'glass'],
        ['Learn another call',()=>call(k,other(id)),'other'],route('hill','Climb First light hill')],(a,n)=>A.small(a,n,k,v,id));
    }
    actions(tune.map((i,j)=>[labels[j],()=>key(i),'key'+j]),root.querySelector('.dawn-keys'));
    prompt();
    paint(root,(a,n)=>{
      now=n;
      A.small(a,n,k,v,id);
      a.box(3,77,182,34,dark,ink,light);
      for(let i=0;i<4;i++)a.r(10,85+i*6,168,1,deep);
      let j=0;
      b.notes.forEach((pitch,i)=>{
        const x=Math.round(94+19*(i-(b.notes.length-1)/2));
        if(Math.floor((n-beacon)/2)===i)a.r(x-7,81,14,26,'#fff2ce55');
        if(pitch===null){a.r(x-1,92,3,3,cream);return;}
        const y=102-tune.indexOf(pitch)*5,c=j<pos?leaf:j===pos?gold:sky;
        a.e(x,y,4,3,c);a.r(x+3,y-6,1,7,c);
        if(j++===pos)a.r(x-4,106,9,1,c);
      });
    },90);
    listen();
  }
  return {choose,search,call,album};
};
