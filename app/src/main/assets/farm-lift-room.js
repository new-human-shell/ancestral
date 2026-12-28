/* Number three. The two people are on opposite sides of an open door.
   Short generated piano sounds. A take is a row of keys and rests in
   this game only. No microphone, messages, URLs or device calendar. */
'use strict';
window.FarmLiftRoom=(()=>{
  const G=()=>FarmLift,A=()=>FarmLiftArt,P=()=>FarmLiftPassengers,W=()=>FarmLiftWinch;
  const ink='#211c33',plum='#4d2940',gold='#ffda76',ivory='#fff1c5',white='#ffffe9',
    amber='#e89c52',tomato='#f66545',red='#b93947',brass='#c38b4f',wood='#82413b',
    pine='#224260',sea='#34766f',pool='#64c5ce',mist='#b9f5d9',shade='#241e346e';
  const walls=['Facing the street','Under the old nails','By the kitchen door'];
  const where=(s=G().read())=>s.at??1;
  const position=()=>[95,218,341][where()];
  const pitches=[0,2,3,5,7,9,10,12];
  const names=['D','E','F','G','A','B','C','D'];
  const name=j=>j===null?'rest':j===7?'high D':names[j];
  const roll=i=>(i%8+8)%8;
  const semis=j=>pitches[(j%7+7)%7]+12*Math.floor(j/7);
  const freq=n=>293.665*2**(n/12);
  const token=t=>Array.from(t,v=>v==='.'?null:Number(v));
  const initial=()=>String(G().read().phrase||'').replace(/[^0-7.]/g,'').slice(0,16);
  const keyLabel=v=>v===null?'·':v===7?'D↑':names[v];
  const written=t=>token(t).map(keyLabel).join(' ');
  const enabled=()=>{
    const s=window.FarmScore?.inspect?.();return !!(s?.enabled&&s.playing&&!document.hidden);
  };
  const caption=()=>enabled()?'Game sound on':'Turn on game sound to listen';
  let ac=null,reap=0,phrase=0;
  function audio(){
    const C=window.AudioContext||window.webkitAudioContext;
    if(!enabled()||!C)return null;
    try{
      if(!ac||ac.state==='closed')ac=new C();
      if(ac.state==='suspended')ac.resume().catch(()=>{});
      clearTimeout(reap);
      reap=setTimeout(()=>{
        const old=ac;ac=null;
        if(old&&old.state!=='closed')old.close().catch(()=>{});
      },20000);
      return ac;
    }catch{return null;}
  }
  // Hammer noise, two strings just off unison, a third inharmonic part,
  // and a quieter sympathetic course. Position changes what carries.
  function fx(kind='key',j=0,weight=1,spot=where()){
    const c=audio();if(!c)return;
    const time=c.currentTime+.006;
    const level=weight*(FarmScore.inspect().quiet ? .28 : .8);
    const strike=(hz,len,amp,delay=0,wave='sine',slide=1)=>{
      const v=c.createOscillator(),gain=c.createGain(),t=time+delay;
      v.type=wave;
      v.frequency.setValueAtTime(hz,t);
      if(slide!==1)v.frequency.exponentialRampToValueAtTime(hz*slide,t+len*.62);
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(Math.max(.00011,amp*level),t+.005);
      gain.gain.exponentialRampToValueAtTime(.0001,t+len);
      v.connect(gain);gain.connect(c.destination);v.start(t);v.stop(t+len+.01);
    };
    const keyboard=kind==='key'||kind==='bass'||kind==='through'||kind==='note';
    const n=kind==='note'?j:keyboard?semis(j):pitches[roll(j)];
    const base=freq(n);
    if(keyboard){
      const bright=kind==='through' ? .18 : [.72,1.14,.49][spot];
      const length=kind==='through'?1.97:kind==='bass'?2.22:[1.22,1.72,1.48][spot];
      strike(base,length,.075,0,'sine',.9995);
      strike(base*1.0036,length*.86,.034,.002);
      strike(base*2.002,length*.62,.041*bright,.003);
      strike(base*3.019,length*.53,.017*bright,.004);
      strike(102+base*.21,.086,.017,.001,'triangle',.81);
      if(spot===1)strike(base*1.5,length*.62,.009,.036);
    }else if(kind==='bell'||kind==='penny'){
      const v=kind==='bell'?1.5:2;
      strike(base*v,.92,.055);strike(base*2.47*v,.31,.018,.007);strike(base*1.02*v,.59,.014);
      strike(221,.094,.019,0,'triangle',.64);
    }else if(kind==='wheel'){
      strike(104+j*3,.098,.062,0,'triangle',.83);strike(136,.12,.043,.083,'triangle',.63);
      strike(base*1.01,.105,.016,.095);
    }else if(kind==='cup'){
      strike(1030+17*j,.22,.024);strike(base*3.27,.51,.03,.023);
      strike(base*1.64,.47,.026,.04);
    }else{
      strike(132+4*j,.112,.056,0,'triangle',.72);strike(base,.134,.025,.031);
    }
  }
  const soundOn=more=>!enabled()&&['Turn on game sound',()=>{
    window.FarmScore?.listenHere?.();
    fx('key',0,.65);more();
  },'sound'];
  function play(root,song,beat=()=>{},done=()=>{}){
    const current=++phrase;
    const n=song.rows.length;
    const next=i=>{
      if(!root.isConnected||!root.closest('dialog')?.open||document.hidden||phrase!==current)return;
      if(i===n){done();return;}
      if(song.home&&!family())return done();
      beat(i);
      for(const [kind,v,volume] of song.rows[i])fx(kind,v,volume);
      setTimeout(()=>next(i+1),song.ms);
    };
    next(0);
  }
  function family(){
    const s=window.FarmHomeSong?.summary?.();
    if(!s?.shared||FarmLife.get('homeSong',{}).silent)return null;
    return s.steps.map(q=>Number.isInteger(q)&&q>=-24&&q<=28?q:null);
  }
  function mark(){
    const t=FarmLife.get('record',{})?.pattern;
    return typeof t==='string'&&/^[01]{8}$/.test(t)&&t.includes('1')?t:null;
  }
  const title={
    mine:'Your eight or sixteen keys',paired:'Room for two',trip:'Up the well',bells:'Other side of the glass',
    pennies:'The castors',family:'From the kitchen',mark:'A record under an elbow',door:'Next door'
  };
  // Eight bars in triple time. The second player can be heard on a
  // different beat in each. The notes under the keys stay in this room.
  const changes=[
    [0,4,2,1,0,4],[5,2,1,2,5,4],[2,6,4,6,5,2],[3,0,5,4,3,1],
    [6,3,1,3,4,1],[5,2,7,5,4,2],[4,1,6,5,4,1],[0,4,2,0,4,0]
  ];
  function trip(){
    const g=G(),s=g.read(),bells=W().tune(),rows=[],names=[];
    for(let f=0;f<8;f++){
      const [a,b,c,d,e,h]=changes[f],i=g.track(f);
      const item=s.gear?.[f],minute=s.minutes?.[i],year=i%2,extra=s.seams?.[f];
      const q=year?[h,e,d,c]:[c,d,e,h];
      const bass=a-7-(a>3?7:0),fifth=b-(b>=a?7:0);
      const bar=[
        [['bass',bass,.84],['key',q[0],1]],
        minute===0?[['key',q[1],.64]]:[],
        [['key',fifth,.61],['key',q[1],.91]],
        extra!==undefined?[['through',extra?c+7:d+7,.6]]:[],
        [['key',q[2],.95],['key',a-7,.51]],
        f===7?[]:[['key',q[3],.6]]
      ];
      if(f===7&&s.chairs?.seat!==undefined)bar[1].push(['through',[0,7,4][s.chairs.seat],.61]);
      if(minute===1)bar[3].push(['key',q[2],.62]);
      if(item!==undefined)bar[(item+1)%6].push(['tap',item+1,.32]);
      if(bells[f]!==null)bar[5].push(['bell',bells[f],.31]);
      rows.push(...bar);names.push(g.name(i));
    }
    rows[46]=[['bass',-7,.84],['key',0,.81],['key',4,.68],['key',7,.5]];
    return {rows,ms:245,names};
  }
  function piece(key,t=initial()){
    const g=G(),s=g.read();
    if(key==='trip')return trip();
    if(key==='pennies'){
      const rows=[];
      for(let f=0;f<8;f++){
        const [a,b,c]=changes[f];
        for(let m=0;m<3;m++){
          const j=m===2?16+f:2*f+m,n=[a,c,b][m],events=[];
          if(g.lit(s.coins,j))events.push(['penny',n,.83],['through',n,.89]);
          if(m===0)events.push(['bass',a-7,.61]);
          rows.push(events);
        }
      }
      return {rows,ms:281};
    }
    if(key==='bells'){
      const rows=[];
      for(const [f,n] of W().tune().entries()){
        const root=changes[f][0];
        rows.push([['bass',root-7,.5]],n===null?[]:[['bell',n,.72],['key',n,.91]],
          n===null?[]:[['key',n-2,.38]]);
      }
      return {rows,ms:249};
    }
    if(key==='family'){
      const tune=family()||[];
      return {home:true,rows:tune.map((n,j)=>n===null?[]:[
        ['note',n,1],...(j%2===0?[['note',n-12,.48]]:[])
      ]),ms:341};
    }
    let steps=token(t);
    if(key==='mark'){
      steps=Array.from(mark()||'',(v,i)=>v==='1'?[0,2,4,3,5,4,1,0][i]:null);
    }
    if(key==='door')steps=[4,null,3,4,null,3,null,null,4,3,2,0,null,null,2,0];
    const rows=steps.map((v,j)=>{
      const events=[];
      if(v!==null)events.push([key==='door'?'through':'key',v,.93]);
      if(key==='paired'||key==='door'||key==='mark'){
        const a=v===null?0:v;
        if(j%4===0)events.push(['bass',a-7,.72]);
        else if(j%4===2)events.push(['through',a-2,.63]);
        if(key==='mark')events.push([v===null?'tap':'wheel',j,.36]);
        if(j===steps.length-1)events.push(['bass',a-7,.46]);
      }
      return events;
    });
    return {rows,ms:key==='door'?313:292};
  }

  function sunroom(a,x,y,w=63,h=67,late=false){
    const {r,e,box:b}=a,d=A();
    b(x,y,w,h,wood,plum,brass);r(x+3,y+4,w-6,h-9,late?'#765277':'#80bad0');
    r(x+3,y+28,w-6,h-36,late?'#cf6c78':'#cfdda7');
    if(late)e(x+24,y+17,10,10,ivory);
    for(let u=0;u<w-18;u+=11){
      const z=14+FarmArt.noise(u,x)%17;
      r(x+4+u,y+h-z-4,11,z,late?pine:'#978b80');r(x+4+u,y+h-z-5,11,1,amber);
      for(let j=1;j<Math.floor(z/7);j++)r(x+7+u,y+h-3-7*j,4,4,late?gold:oatColor);
    }
    r(x+(w>>1),y+3,3,h-5,wood);r(x+2,y+24,w-4,3,wood);
    r(x-3,y+h-5,w+6,7,plum);r(x-2,y+h-4,w+4,2,amber);
    d.glow(a,x+22,y+24,8,late?gold:ivory);
  }
  const oatColor='#ecb578';
  function interior(a,late=false){
    const {r,e}=a;
    r(0,0,248,122,late?'#885463':'#efa86e');r(0,3,248,4,wood);r(0,7,248,2,brass);
    for(let k=0;k<7;k++){r(4+k*41,9,2,79,late?'#ac6559':'#dc855a');}
    r(0,80,248,7,wood);
    for(let y=87;y<126;y+=8){
      r(0,y,248,8,late?'#7c4651':'#a85c42');r(0,y,248,1,'#e39a61');
      for(let j=y%30;j<248;j+=63)r(j,y+1,1,7,wood);
    }
  }
  function display(a,n,mode,s,j=where(s)){
    const {r,e,line:l,box:b}=a,d=A(),late=mode==='after'||mode==='duet',bench=mode==='bench'||mode==='after';
    if(mode==='roof'){d.skyline(a,n,248,122);r(0,89,248,33,plum);r(0,94,248,2,brass);
      for(let v=0;v<3;v++)r(0,104+6*v,248,1,wood);
      d.column(a,9,3,119);d.column(a,239,3,119);d.bench(a,123,110,61,true);
      d.figure(a,'driver',81,113,2,'left');d.figure(a,'luna',164,113,2,'up');
      return;
    }
    interior(a,late);
    if(mode==='place'){
      for(let k=0;k<3;k++){
        const u=45+79*k;
        if(k===0)sunroom(a,6,12,75,67);
        if(k===1){r(95,12,58,64,'#f6bf86');r(106,25,2,2,plum);r(137,25,2,2,plum);}
        if(k===2)d.door(a,u,89);
        if(k!==j){
          b(u-33,96,66,12,plum,ink,oatColor);
          a.text(u,100,k===0?'STREET':k===1?'NAILS':'DOOR',ivory);
        }
      }
      const v=45+j*79;
      r(v-39,103,78,6,red);r(v-37,104,74,1,gold);
      d.piano(a,v,102,true,79);d.figure(a,'luna',j===0?v+54:v-53,113,2,j===0?'left':'right');
      if(n%9<5)d.halo(a,v+30,39);
      return;
    }
    const x=[71,124,177][j%3],left=j===2;
    sunroom(a,left?158:9,13,76,65,late);
    const day=late?'#ffbc7029':'#ffe7834a',u=left?168:7;
    a.f([[u,70],[u+64,70],[u+32,122],[u-24,122]],day);
    for(let k=0;k<12;k++){
      const dx=u+FarmArt.noise(k,7)%54,v=65+(k*23+n)%49;
      r(dx,v,1,1,ivory);
    }
    if(mode==='vanished'){
      d.door(a,130,87);d.box(a,225,93);d.box(a,188,96,42,27);
      d.bench(a,62,108,65,true);d.figure(a,'luna',149,112,3,'left');return;
    }
    if(bench){
      d.piano(a,123,95,false,140);d.bench(a,123,116,92,mode==='after');
      d.figure(a,'luna',196,118,3,'left');
      if(mode==='after'){
        d.sheet(a,106,14,37,25);d.notes(a,111,33,4);
        d.mug(a,67,112,red);d.mug(a,42,108,pool);d.glow(a,98,18,13);
      }
      return;
    }
    if(mode==='meal'){
      d.fern(a,36,97);d.bench(a,177,103,61,true);d.figure(a,'luna',190,103,3,'left');
      d.meal(a,105,113,s.gift??1);d.mug(a,58,96,sea);return;
    }
    if(mode==='item'){
      d.piano(a,84,99,false,95);d.table(a,170,109,76,27);d.goods(a,171,82,j,s.gear?.[j]??4);
      const key=G().info(G().track(j))[3];
      d.figure(a,key,132,111,2,'right');d.halo(a,170,51+Math.round(Math.sin(n*.5)*2));return;
    }
    d.box(a,left?49:200,96,35,22);d.fern(a,left?25:221,104,29);
    d.piano(a,x,102,mode==='first',95);
    d.figure(a,'luna',j===0?151:x-64,112,3,j===0?'left':'right');
    if(mode==='duet')d.bench(a,x,116,81);
    if(s.moved&&mode!=='first'){d.sheet(a,x-11,24,22,21);d.notes(a,x-7,41,3);}
    if(mode==='first')d.figure(a,'driver',207,113,2,'left');
  }
  function kitchen(a,n,s){
    const {r,e,line:l,box:b}=a,d=A(),trace=s.kitchen||'',k=trace.length;
    interior(a,k>3);
    b(145,0,103,125,wood,plum,amber);
    r(152,7,93,115,k>3?'#ab6565':'#dda363');r(152,82,93,40,'#8d4742');r(152,85,93,2,brass);
    sunroom(a,170,14,64,61,k>3);
    d.piano(a,204,91,false,70);d.figure(a,'luna',198,100,2,'up');
    d.bench(a,197,106,42,false);
    // The door stays open just far enough to see that she is there.
    const edge=163+[0,3,7,14,19,21,23,29,33][Math.min(8,k)];
    b(146,3,edge-146,119,'#ae6554',plum,brass);
    r(148,12,edge-152,85,wood);r(149,13,edge-155,84,'#c67a56');
    e(edge-6,74,4,4,plum);e(edge-6,73,3,3,gold);
    r(144,0,4,124,plum);r(148,0,1,124,brass);r(150,0,98,7,wood);
    b(2,7,84,49,wood,plum,brass);b(5,10,77,38,pine,ink,brass);
    for(let i=0;i<2;i++){
      r(7,27+i*19,72,2,brass);
      for(let j=0;j<4;j++)d.mug(a,14+j*17,26+i*19,[ivory,sea,red,pool][(i+j)%4]);
    }
    d.fern(a,119,57,23);
    b(1,63,142,58,wood,plum,amber);r(3,66,138,39,brass);r(4,68,136,35,oatColor);r(5,109,134,2,brass);
    if(s.gift===1||k>1)d.bag(a,21,87);else d.tool(a,21,80);
    if(k){
      const c=['#f8dc94',pool,tomato][Number(trace[0])];
      for(let j=0;j<(k>1?2:1);j++){
        const x=56+j*40;
        e(x,85,18,9,wood);e(x,83,17,9,c);e(x,83,13,6,ivory);
        if(k>2){
          r(x-9,79,18,7,wood);r(x-10,78,20,3,'#b4cb5c');r(x-8,74,16,5,amber);
        }
      }
    }
    if(k>3)d.mug(a,121,78,red);
    if(k>4)d.mug(a,41,66,sea);
    if(k>5)d.key(a,124,92);
    if(k>6)d.sheet(a,11,84,26,18);
    if(k>7)d.notes(a,15,98,3);
    for(let j=0;j<8;j++){
      const hot=j<k;
      r(19+14*j,113,11,5,hot?[gold,mist,tomato][Number(trace[j])]:plum);
      if(hot)r(20+14*j,114,9,1,white);
    }
    if(k&&n%7<4){d.halo(a,127,44+n%3);if(k%2)d.halo(a,114,34+n%3,ivory);}
  }
  function keysArt(a,t,at=-1,hit=-1){
    const d=A(),{r,e,box:b,text:w}=a;
    r(0,0,248,148,plum);b(3,3,242,140,wood,ink,brass);
    b(9,9,230,48,ivory,ink,white);
    const slots=token(t);
    for(let v=0;v<5;v++)r(13,17+v*6,222,1,oatColor);
    for(let j=0;j<16;j++){
      const n=slots[j],x=19+14*j;
      const cursor=j===at||at===16&&j===15;
      if(cursor)r(x-6,12,13,42,'#e69a5a85');
      if(j&&j%4===0)r(x-7,17,1,25,brass);
      if(n===null){r(x-3,27,7,3,plum);w(x,46,'-',sea);}
      else if(n!==undefined){
        const y=39-n*3;e(x,y,3,2,cursor?red:pine);
        if(n<4)r(x+2,y-13,1,13,pine);else r(x-3,y,1,12,pine);
        w(x,46,names[n],ink);
      }
    }
    for(let j=0;j<8;j++){
      const x=9+29*j,u=hit===j;
      b(x,66,28,68,u?amber:ivory,ink,u?gold:white);
      r(x+2,69,24,u?55:57,u?gold:white);
      r(x+1,127,26,6,u?red:brass);
      w(x+14,108,names[j],ink,2);w(x+14,119,String(j+1),plum);
      if(u){d.glow(a,x+14,118,7);d.halo(a,x+14,100);}
    }
    for(const j of [1,3,4,5,7]){
      const x=9+29*j;
      b(x-7,66,14,36,ink,plum,amber);r(x-5,69,10,29,pine);r(x-4,69,2,28,'#647485');
    }
    r(6,60,236,3,ink);r(6,63,236,2,red);
    for(const x of [7,240])e(x,61,2,2,gold);
  }
  const alt={
    place:'Three places for an upright. Try the street, the short wall or the kitchen.',
    meal:'Two cups, a sandwich and a bag on the kitchen table.',
    kitchen:'Through an open door Luna is at the piano. The place settings change on the kitchen counter.',
    bench:'Luna stands beside a piano bench that could hold two people.',
    first:'Luna and Orla in front of a piano with the red handle still on it.',
    after:'Two cups on the floor by the piano. Late sun through the window.',
    vanished:'An open door and a few things still in boxes.',
    roof:'Above the roof of the lift the whole town is the size of a hand.'
  };
  function pic(mode,s=G().read(),j=where(s)){
    return {label:alt[mode]||'Luna’s piano in the front room.',height:122,
      paint:(a,n)=>mode==='kitchen'?kitchen(a,n,s):display(a,n,mode,s,j)};
  }

  function score(key,song,i){
    const d=A();
    if(key==='pennies'){
      const bits=G().read().coins||0;
      return a=>{
        d.ledger(a,i,bits);
        if(i>=0){const x=26+Math.floor(i/3)*28,y=38+i%3*25;
          d.halo(a,x,y);a.box(x-9,101,18,3,gold,gold);}
      };
    }
    return a=>{
      const {r,e,text:t,box:b}=a,n=song.rows.length;
      const f=i<0?0:Math.min(7,Math.floor(i*8/n));
      const person=G().info(G().track(f))[3];
      const width=Math.min(20,Math.floor(229/Math.max(1,n)));
      const wait=G().quiet();
      r(0,0,248,124,ink);
      d.view(a,key==='trip'&&!wait?G().track(f):16);
      r(0,60,248,64,wood);r(0,64,248,2,brass);
      if(key==='trip'||key==='bells'){
        d.piano(a,123,75,false,78);
        if(!wait)d.figure(a,person,54,77,2,'right');
        d.figure(a,person==='luna'?'driver':'luna',192,77,2,'left');
      }else{d.piano(a,124,77,false,86);d.figure(a,'luna',66,77,2,'right');}
      b(3,78,242,42,pine,ink,pool);
      for(let j=0;j<n;j++){
        const x=Math.floor((248-width*n)/2)+j*width;
        if(j===i)r(x,80,width,37,sea);
        const hits=song.rows[j];
        for(const [kind,v] of hits){
          const isKey=['key','note','through','bass'].includes(kind);
          const z=kind==='note'?Math.round(v*.6):v;
          const y=isKey?98-Math.max(-8,Math.min(8,z))*2:114;
          r(x,y,Math.max(2,width-1),3,j===i?gold:j<i?pool:isKey?ivory:tomato);
        }
      }
      if(i>=0){
        const x=Math.floor((248-width*n)/2)+i*width;
        r(x,81,width,2,gold);r(x,115,width,2,gold);
      }
      if(key==='trip'&&i>=0)d.board(a,124,3,'LANDING '+(f+1),sea);
    };
  }
  function listen(key,back=()=>keys(),startNow=false){
    const g=G(),song=piece(key);
    if(!song.rows.length)return back();
    const pennies=key==='pennies',trip=key==='trip';
    let playing=false;
    const action=()=>{
      const status=root.querySelector('.life-note'),c=root.querySelector('.life-pixel');
      playing=true;
      play(root,song,j=>{
        score(key,song,j)(FarmPlacesArt.kit(c));
        const f=Math.floor(j/6);
        if(trip&&status)status.textContent=(f+1)+' · '+song.names[f]+' at '+g.info(g.track(f))[0];
      },()=>{
        playing=false;
        if(status)status.textContent=caption();
      });
    };
    const captions={
      pennies:'One struck key for each penny that went through the wheels. The dark slots still have a note underneath them.',
      trip:'Each landing has a bar of its own. The person who took the lift, the things on the rail, the voices at the windows. If no one came, Luna plays that part.',
      paired:'Luna plays at the low end. You go on with the part you made.',
      mine:written(initial()),bells:'A phrase made out of the answers at twenty-four little windows.',
      family:'The eight notes from the kitchen, while the town has permission to play them.',
      mark:'The rhythm of your record in the music room. Two small wheels for the snare drum.',
      door:'That bit from the other room, including the place where she had to stop and try it again.'
    };
    const root=g.page(title[key],{
      height:pennies?116:123,label:captions[key],
      paint:a=>score(key,song,-1)(a)
    },[captions[key]],[
      [enabled()?'Play':'Follow the notes',action,'play'],
      ['Stop',()=>{
        if(!playing)return;
        phrase++;playing=false;
        score(key,song,-1)(FarmPlacesArt.kit(root.querySelector('.life-pixel')));
        const status=root.querySelector('.life-note');if(status)status.textContent=caption();
      },'stop'],
      soundOn(()=>listen(key,back,true)),['Back',back,'back'],
      pennies&&['Look for another penny',()=>g.rack(),'rack'],
      key==='bells'&&['Visit the windows',()=>W().list(),'winch'],
      g.stage()===8&&['The apartment',arrive,'flat'],g.returnTo(),g.close
    ],caption(),'fourhands');
    if(startNow)action();
  }
  function pennies(){listen('pennies',G().ledger,true);}
  function music(back=()=>keys()){
    const g=G(),s=g.read();
    const tracks=['trip',initial()&&'paired',initial()&&'mine',
      W().tune().some(n=>n!==null)&&'bells',s.coins&&'pennies',s.after&&'door',
      mark()&&'mark',family()&&'family'].filter(Boolean);
    g.page('On the music stand',pic('duet'),[
      'You can pick out a part, or let the whole ride come up through the floor.'
    ],[
      ...tracks.map(k=>[title[k],()=>listen(k,()=>music(back),true),'song-'+k]),
      ['Play a part of your own',()=>keys(),'keys'],['Back',back,'back'],
      soundOn(()=>music(back)),g.returnTo(),g.close
    ],caption(),'fourhands',177);
  }
  function keys(){
    const g=G(),s=g.read();
    let t=initial(),at=t.length,undo=[];
    const update=(hit=-1,message='')=>{
      const label=t?written(t)+(at<t.length?' · Replacing '+(at+1):' · '+t.length+' / 16'):'Tap a key, or use 1 to 8. Tap a note to change it.';
      const line=(message?message+' · ':'')+label;
      if(status)status.textContent=line;
      c.setAttribute('aria-label','Eight white keys, low D to high D. '+line);
      keysArt(FarmPlacesArt.kit(c),t,at,hit);
    };
    function commit(next,cursor,hit=-1){
      phrase++;if(next!==t){
        undo.push([t,at]);if(undo.length>32)undo.shift();
        t=next;g.write({phrase:t});
      }
      at=Math.max(0,Math.min(t.length,cursor));
      update(hit);
    }
    function add(n){
      const v=n===null?'.':String(n);
      if(n!==null)fx('key',n);
      if(at>=16){update(n??-1,'The line is full. Select a note or erase the last one.');return;}
      const next=t.slice(0,at)+v+t.slice(at+1);
      commit(next,at+1,n??-1);
    }
    function playTake(two){
      if(!t||!/[0-7]/.test(t))return update(-1,'Put a note in first.');
      const row=t;
      play(root,piece(two?'paired':'mine',row),j=>{
        const note=row[j]==='.'?-1:Number(row[j]);keysArt(FarmPlacesArt.kit(c),row,j,note);
      },()=>update());
    }
    function shift(k){
      phrase++;at=Math.max(0,Math.min(t.length,at+k));update();
    }
    const erase=()=>{
      if(!t)return;
      const i=Math.max(0,at-1);
      commit(t.slice(0,i)+t.slice(i+1),i);
    };
    const back=()=>g.stage()===8?arrive():g.home();
    const root=g.page('Two ends of a piano',{
      label:'A piano, eight white keys from D to D. Use the keys below to write sixteen notes.',
      height:148,paint:a=>keysArt(a,t,at)
    },[],[
      ...names.map((label,j)=>[j===7?'High D':label,()=>add(j),'key'+j]),
      ['Rest',()=>add(null),'rest'],['Erase',erase,'erase'],
      ['Play',()=>playTake(false),'play'],['With Luna',()=>playTake(true),'duet'],
      ['Earlier',()=>shift(-1),'earlier'],['Later',()=>shift(1),'later'],
      ['Undo',()=>{
        const old=undo.pop();
        if(!old)return update(-1,'No more changes to undo here.');
        phrase++;[t,at]=old;g.write({phrase:t});update();
      },'undo'],
      ['Stop',()=>{phrase++;update();},'stop'],
      ['Clear this line',()=>commit('',0),'clear','Undo while at the keyboard'],
      soundOn(()=>keys()),['On the stand',()=>music(keys),'music','A part made from your ride'],
      [g.stage()===8?'Back to the room':'Out to the gate',back,'back'],g.close
    ],'Tap the keys or use 1 to 8. Sixteen notes stay on the piano.','fourhands');
    const c=root.querySelector('.life-pixel'),status=root.querySelector('.life-note');
    status?.setAttribute('role','status');
    c.tabIndex=0;
    c.addEventListener('keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey)return;
      const key=e.key;
      if(!/^[1-8]$/.test(key)&&!['ArrowLeft','ArrowRight','Backspace',' ','.','Enter'].includes(key))return;
      e.preventDefault();e.stopPropagation();
      if(e.repeat)return;
      if(key==='ArrowLeft'||key==='ArrowRight')return shift(key==='ArrowRight'?1:-1);
      if(key==='Backspace')return erase();
      if(key==='Enter')return playTake(false);
      if(key===' '||key==='.')return add(null);
      add(Number(key)-1);
    });
    g.touch(root,(x,y)=>{
      if(y>=59)return add(Math.max(0,Math.min(7,Math.floor((x-9)/29))));
      shift(Math.floor((x-12)/14)-at);
    });
    for(const b of root.querySelectorAll('.life-option')){
      const k=b.dataset.choice;
      if(/^key[0-7]$/.test(k)||['play','duet','rest','erase','earlier','later','undo','stop'].includes(k))b.classList.add('lf-note');
      if(/^key[0-7]$/.test(k))b.setAttribute('aria-label',name(Number(k[3]))+' · key '+(Number(k[3])+1));
    }
    update();
  }

  function jobs(gift){
    return [
      [
        'There are two stacks of plates on the counter. She’s brought everything out of the cupboards to see what cupboards she wants it all in.',
        ['The one blue plate','It has a little scar on the rim. A note in the front room, a rest, the same note.'],
        ['Two that nearly match','One sits on top of the other quite nicely. So far she’s found one note she likes.'],
        ['Take the one on the bottom','It takes the whole counter to get at it. Two notes, with all the clatter in the middle.']
      ],[
        'Luna tries that note again. You can tell when she’s been looking at the page and when she’s looking at her hands.',
        ['One more from the top','A different shape entirely. You can hear the bench move closer to the piano.'],
        ['Look on the drying rack','The water’s made a perfect little copy of the plate on the counter underneath it.'],
        ['Call out “You hungry?”','There’s a little gap before she says yes. She goes straight on with what she was doing.']
      ],[
        gift?'The sandwiches you brought are exactly the same as the two she made. Somebody has been cutting them the other way.':
          'You find a small pan of sandwiches in the oven. It’s the only place in the kitchen that was empty this morning.',
        ['Cut the long way','The knife makes a mark in the new breadboard. The first mark.'],
        ['Make four triangles','There’s an old piece of wax paper in the top drawer. You can still get it to hold a crease.'],
        ['Loose ends for the cook','One of the sandwiches has two end pieces. You take it.']
      ],[
        'Three notes this time and then the thump of a page going over. From here it sounds close enough to reach.',
        ['Get some water','She’s got the tap with the two handles the wrong way round, too.'],
        ['Set a cup under the kettle','You can hear her start over in the space before the switch goes click.'],
        ['Try the ice tray','An ice cube goes all the way down the counter and drops into the cup at the end.']
      ],[
        'She stops in the same place she stopped before. For a long time you can only hear the refrigerator.',
        ['Keep doing what you’re doing','You put a cup down. There’s the little run of notes again, one step further.'],
        ['Tap two beats on the cup','One, two. On three she comes in just ahead of you. Turns out she was counting, too.'],
        ['“Where do you want these?”','“I don’t know.” She’s laughing. “I keep thinking you’ll know.”']
      ],[
        gift?'Something hard in the bottom of the lunch bag. A screwdriver. On the back of a kitchen chair one screw sticks out just far enough to catch a sleeve.':
          'On the back of a kitchen chair one screw sticks out far enough to catch a sleeve. There’s the screwdriver you brought.',
        ['Fix the chair','You need the one with the shorter handle. Of the three screwdrivers in the apartment, this is the only one that fits.'],
        ['Test the other chairs','One chair will rock, depending where you put it. You get it to do it on the beat.'],
        ['Tighten the handle on the drawer','A small brass key drops down the back of the spoons. You put it where she’ll see it.']
      ],[
        'On the other side of the door she gets all the way to the end. Plays the last bit twice. You nearly go in.',
        ['Open the paper','There’s a faint circle of ink on the next page, over an ad for a little table with a leaf.'],
        ['Wash the knife','You turn the water on just as she starts back at the top. You know where she is all the way through.'],
        ['Try to do the last bit on the counter','She takes it from a little further back so you can get a run at it.']
      ],[
        '“Still there?”',
        ['“I’m reading the paper.”','“Good.”'],
        ['“Lunch is ready.”','“I’ll be right there.”'],
        ['Put your head around the door','She looks up. “You can come in now.”']
      ]
    ];
  }
  function soundOf(trace,k){
    const choices=Number(trace[k])||0;
    const parts=[
      [[4],[],[4]],[[],[4],[]],[[4],[3],[4]],[[],[4],[3]],
      [[2],[0],[]],[[4],[3],[2],[0]],[[2],[0],[2],[0]],[[],[0],[]]
    ];
    const events=parts[k].map(row=>row.map(n=>['through',n,1]));
    events[choices%events.length].push([['tap','cup','wheel'][choices],k,.48]);
    return {rows:events,ms:276};
  }
  function kitchenPage(){
    const g=G(),s=g.read(),trace=s.kitchen||'',k=trace.length;
    if(g.stage()!==8||!s.moved)return arrive();
    if(k>=8)return afterLunch();
    const q=jobs(s.gift),here=q[k],last=k>0?q[k-1][Number(trace[k-1])+1][1]:'';
    const root=g.page('In the kitchen',pic('kitchen',s),[
      last,here[0]
    ],[
      ...here.slice(1).map(([label],j)=>[label,()=>{
        g.write({kitchen:trace+j});
        if(k===7){fx('cup',3,.5);return afterLunch();}
        kitchenPage();
      },'counter'+j]),
      k>0&&['Listen again',()=>play(root,soundOf(trace,k-1)),'again'],
      soundOn(kitchenPage),['Back to the front room',arrive,'back'],g.close
    ],'The next room · '+(k+1)+' / 8 · '+(enabled()?'Sound on':'You can follow the whole thing in words.'),'fourhands',153);
    if(k)play(root,soundOf(trace,k-1));
  }
  function afterLunch(){
    const g=G(),s=g.read(),trace=s.kitchen||'';
    if(trace.length<8)return kitchenPage();
    const last=jobs(s.gift)[7][Number(trace[7])+1][1];
    g.page('On the other side',pic('bench',s),[
      last+' Luna’s put the bench back under the keys. She’s sitting at one end of it.',
      '“What did you think?” she asks.',
      g.lit(s.coins,15)?'In her hand is a penny that came in under the last wheel. She’s been running her thumb over the little mark.':''
    ],[
      ['“I liked it when you came back in.”',()=>sit(0),'sit0'],
      ['“I could tell when you turned the page.”',()=>sit(1),'sit1'],
      ['Sit down at the other end',()=>sit(2),'sit2'],
      ['Listen to the part from the kitchen',()=>listen('door',afterLunch,true),'door'],g.close
    ],'Number three','fourhands',192);
  }
  const responses=[
    '“I knew you’d think I’d stopped. That’s how long that rest is supposed to be.”',
    '“I didn’t have to.” She turns the page back. The whole piece is on one side.',
    'You have to shuffle up together a couple of times before you can both get your feet where you want them.'
  ];
  function sit(what){
    const g=G(),s=g.read(),late=s.riders?.[7]===14;
    g.page('Two people',pic('duet',s),[
      responses[what],
      late?'“Do you know that room off the gym? I could play for an hour in there while they set the chairs up.”':
        '“The man who sold it to me played when I went round. Had it right up against the kitchen door.”',
      '“When I sat down just now I couldn’t do it. It sounded like somebody was listening.”',
      'She puts her foot on the pedal. “That was better. You were busy.”'
    ],[
      [s.gift?'Put the sandwiches on the bench':'Go and get the plates',()=>serve(what),'serve'],
      ['Sit on the bench a little longer',()=>listen('trip',()=>sit(what),true),'trip'],
      ['Back one minute',afterLunch,'back'],g.close
    ],'Number three · The front room','fourhands',185);
  }
  function serve(what){
    const g=G(),s=g.read();
    if(s.after)return afterward();
    g.write({after:what+1});g.recast();
    FarmPage.event('upstairs-piano','I made lunch in the next room while Luna played.');
    afterward(true);
  }
  function afterward(first=false){
    const g=G(),s=g.read(),k=s.kitchen||'',note=Number(k[4]);
    const line=note===1?'She taps twice on her cup, very quietly, to give you a start.':
      note===0?'She slides a cup over and lets go of it just before it gets to your hand.':
      'She’s left the cupboard open to see where you thought things should go.';
    g.page('Number three',pic('after',s),first?[
      'You eat with the plates on your knees. Halfway through lunch Luna asks when you have to be back.',
      'For the first time since the truck got here you look at the clock. Eleven.',
      'She follows your eyes. “Oh, that hasn’t worked since I moved in.”',
      line
    ]:[
      'The next time you come over, she starts playing while you’re still in the lift.',
      'On the kitchen counter there’s a folded paper and a whole loaf of bread.'
    ],[
      ['Go on eating',lastMinute,'stay'],
      ['Play something with her',()=>keys(),'keys'],
      ['See what made it upstairs',details,'details'],
      ['What’s on the piano?',()=>music(arrive),'music'],
      ['The folding chairs',()=>FarmLiftChairs.hall(),'chairs','At the old gym'],
      ['Walk around number three',()=>g.go(g.room('flat')),'walk'],
      ['Move it a few inches',()=>place(where()),'place'],
      ['Step outside',windowSeat,'roof'],g.returnTo(),g.close
    ],'The apartment','fourhands',191);
  }
  function lastMinute(){
    const g=G(),s=g.read();
    g.page('A second helping',pic('meal',s),[
      'There’s one more sandwich. You cut it in half and put a piece on each plate.',
      '“You know you could’ve asked me just to come over.”',
      '“I did,” she says.'
    ],[
      ['Stay for the rest of lunch',()=>{
        fx('cup',6,.43);
        g.go(g.room('flat'));
      },'stay'],['Play the ride up',()=>listen('trip',lastMinute,true),'trip'],
      ['Out to the well',()=>g.go(g.room('car')),'leave-room'],g.close
    ],'','fourhands',230);
  }

  function details(){
    const g=G(),s=g.read();
    if(!s.moved)return arrive();
    g.page('In the front room',pic('after'),[
      'You spread the moving blanket out. A whole collection of things has come up in the folds.'
    ],[
      ...Array.from({length:8},(_,f)=>[g.name(g.track(f)),()=>item(f),'item'+f,g.info(g.track(f))[0]]),
      ['Put the blanket away',arrive,'back'],['On the music stand',()=>music(details),'music'],
      g.returnTo(),g.close
    ],'Number three · The blanket','fourhands',186);
  }
  function item(f){
    const g=G(),s=g.read(),i=g.track(f),prop=s.gear?.[f],j=s.seams?.[f];
    g.page(g.name(i),pic('item',s,f),[
      P().minutes[i][6],prop!==undefined?P().prop(f,prop).line:'',
      j!==undefined?P().inBetween[f][3+j][1]:''
    ],[
      ['Look at the next thing',()=>item((f+1)%8),'next'],
      ['That part of the ride',()=>g.visit(f),'ride'],
      ['Back to the blanket',details,'back'],['Back to lunch',arrive,'flat'],g.close
    ],g.info(i)[0]+' · '+g.info(i)[4],'fourhands',161);
  }
  function place(j=1,note=false,practice=false){
    const g=G(),s=g.read();
    practice=practice||g.stage()!==8;
    const lines=[
      ['From here she’ll be able to listen to the traffic from the bench. The postman could tell her when she gets to the end.',
       'The last note comes back a little way from the brick building across the street.'],
      ['The two nails are exactly far enough apart to hang the picture she brought from home. She says she might hang a mirror instead.',
       'The longest sound in the room. When the note dies away, a higher one goes on for a while.'],
      ['The left end is just inside the door frame. Everyone who goes past into the kitchen will have to put a hand on it.',
       'A very short, fat little sound. There’s a cup touching the wall on the other side.']
    ];
    const shift=k=>{if(k===j)return strike();fx('wheel',k);place(k,false,practice);};
    const strike=()=>{fx('key',j===0?0:j===1?4:2,.9,j);place(j,true,practice);};
    const root=g.page('The last few inches',pic('place',s,j),[
      walls[j]+' · '+lines[j][note?1:0]
    ],[
      ['Try a note here',strike,'try'],
      ...walls.map((label,k)=>k!==j&&[label,()=>shift(k),'wall'+k]),
      !practice&&['Here',()=>{
        const before=g.read().moved;
        g.write({at:j,moved:true});fx('tap',j);g.recast();
        if(before)return arrive();
        release();
      },'here',s.moved?'You can move it again':'Take the little rail away'],
      practice&&['Try the keys',()=>keys(),'keys'],
      soundOn(()=>place(j,false,practice)),['Back to the room',arrive,'back'],g.close
    ],practice?'Try the room without moving the real piano.':'You can change your mind later.','fourhands',167);
    g.touch(root,(x,y)=>{if(y<107)shift(Math.max(0,Math.min(2,Math.floor(x/82))));});
  }
  function release(){
    const g=G(),s=g.read();
    const moment=[
      'Across the street somebody gets up and shuts a window, then opens it again and leans out.',
      'Two little nails in the wall cast quite different shadows on the piano lid.',
      'Luna stands with her hand on the end of the piano, looking at the other room.'
    ];
    g.page('Orla’s ten minutes',pic('duet'),[
      moment[where(s)],
      'Orla unscrews your handle. “You can let go.” She rolls the little railway up into a bag and takes it downstairs.',
      'Luna turns the bench round and sits down. You start to ask which box she wants to do next.'
    ],[
      ['Take a seat',request,'ask'],
      ['Look out the window',windowSeat,'roof'],g.close
    ],'Number three','fourhands',172);
  }
  function request(){
    const g=G(),s=g.read();
    const intro=s.kitchen?.length?
      'In the front room, Luna is working on a little run of notes. You’ve left things out on the kitchen counter.':null;
    g.page('One more thing',pic('bench'),intro?[intro]:[
      '“Could you do something in the kitchen?”',
      'You ask her what.',
      '“I don’t know. Something that’ll take a while.”',
      'She turns one of the pages on the stand. “I used to be able to play with somebody in the next room.”'
    ],[
      [intro?'Back to the counter':'Go into the kitchen',kitchenPage,'kitchen',intro?'Everything’s where you left it':'Eight little things · No timer'],
      ['Let me hear the keys',()=>keys(),'keys'],
      ['Try it on another wall',()=>place(where()),'place'],
      ['Walk around the apartment',()=>g.go(g.room('flat')),'walk'],
      ['What came up with us?',details,'details'],g.returnTo(),g.close
    ],'The apartment','fourhands',182);
  }
  function arrive(){
    const g=G(),s=g.read();
    if(g.stage()!==8){
      return g.page('Number three',pic('vanished'),[
        'You have a look at the apartment before the movers arrive. There’s already a bench. You can try a little model of the piano where you think it’ll go.'
      ],[
        ['Try it in the room',()=>place(1,false,true),'place'],
        ['Sit down at the piano',()=>keys(),'keys'],
        ['On the music stand',()=>music(arrive),'music'],
        [s.begun?'Back to the move':'Help Luna move',g.resume,'move'],
        ['Look through the skylight',windowSeat,'roof'],['The freight pass',g.directory,'pass'],g.close
      ],'A visit · Your move keeps its place.','fourhands',187);
    }
    if(s.after)return afterward();
    if(s.moved)return request();
    g.page('The apartment',pic('first'),[
      'For a moment the room seems an impossible size. You could turn a piano round in here a dozen times.',
      '“Where do you want it?” Orla asks.',
      '“Could you put it in the three places I thought of?” Luna asks. “I’m pretty sure one of them will sound right.”'
    ],[
      ['Take the red handle one more time',()=>place(1),'place'],['Take a look around first',()=>g.go(g.room('flat')),'walk'],
      g.returnTo(),g.close
    ],'Number three · Saturday','fourhands',171);
  }
  function windowSeat(){
    const g=G(),s=g.read();
    const bells=W().tune().filter(n=>n!==null).length;
    const top=G().stage()===8;
    g.page('Through the skylight',pic('roof'),[
      'Level with the top of the well there’s a seat the width of two people. Orla has one arm on the back of it.',
      bells>=5?'“You should hear what that sounds like from up here.” She makes a small, continuous motion with her hand, tracing the path of a bell up through the town.':
        '“You get the whole morning up here,” she says. “Quite often you’ll see the afternoon going past too.”',
      s.after?'Far below, someone is trying to find room at the curb for a little truck.':''
    ],[
      [top?'Back to number three':'Step inside number three',arrive,'flat'],
      !top&&[s.begun?'Back to Luna':'The little truck',g.resume,'move'],
      ['See the windows',()=>W().list(),'rides'],
      ['A tune from the lift',()=>listen(bells?'bells':'trip',windowSeat,true),'play'],
      ['The freight pass',g.directory,'pass'],
      ['Walk down the well',()=>g.go(g.room('car')),'car'],g.close
    ],'Nine floors up','hoist',181);
  }
  function use(id){
    const g=G(),s=g.read();
    if(id==='view')return windowSeat();
    if(id==='bench')return s.after?details():keys();
    if(id==='piano')return s.after?keys():arrive();
    if(id==='table'){
      if(s.after)return lastMinute();
      if(s.moved)return kitchenPage();
    }
    return arrive();
  }
  return {arrive,keys,position,fx,caption,pennies,windowSeat,use,music};
})();
