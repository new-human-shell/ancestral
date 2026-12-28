/* Street finds. The tray remembers what the group did together, even
   when the object was left in place or given back to somebody. */
'use strict';
window.FarmAlongKeeps=(()=>{
  const L=FarmAlongLife,T=L.T,R=FarmAlongRoad,A=FarmAlongArt,U=FarmAlongTalk;
  const {text,fine,canvas,animate}=FarmPage;
  const around=k=>FarmGame.inspect().area===T.corners[k]?.[0];
  const next=from=>Array.from({length:16},(_,j)=>(from+j+1)%16).find(i=>!L.pick(i));
  const finishRow=()=>L.done()&&['A light under the door',finish,'finish','One more visit to Main Street'];
  function visit(i){
    if(!L.live())return U.picker();
    if(!T.corners[i])return;
    R.flush();R.clear();
    FarmGame.visitPlace(T.corners[i][0]);
    FarmGame.note(L.pick(i)?T.corners[i][1]:'Look for the small glint on the ground.',4);
  }
  function go(i){
    return T.corners[i]&&['Walk to '+T.corners[i][1],()=>visit(i),'corner-'+i,T.corners[i][4]];
  }
  function hint(i){
    const c=T.corners[i];
    if(!c)return;
    if(L.pick(i))return found(i);
    const w=R.inspect(),here=w&&w.index===i,player=FarmGame.inspect().player,point=here?w.point:null;
    const hint=point?[(point.y<player.y-12?'up':point.y>player.y+12?'down':''),
      (point.x<player.x-12?'left':point.x>player.x+12?'right':'')].filter(Boolean).join(' and '):'';
    U.picture(c[4],text('At '+c[1]+'.')+fine(here?(hint?'Look '+hint+'.':'Right by your feet.')+' Walk close or tap the glint to look.':
      'There’s something here that someone else walked right past.'),[
        here&&U.close,here&&['Look together',()=>found(i),'look'],!here&&go(i),U.tray,U.back,U.present
      ],L.folk(),i);
  }
  function found(i){
    const c=T.corners[i],p=L.pick(i);
    if(!c)return;
    if(!p&&(!L.live()||!around(i)))return hint(i);
    const show=j=>{if(L.mark(i,j)){
      FarmScore.phrase([0,2,3,5],true);R.clear();found(i);
    }};
    const more=next(i);
    U.picture(c[4],fine(c[1]+' · '+L.title(p?p.friends:L.folk()))+text(c[5])+
      (p?text(c[6+p.choice][1])+fine('We chose “'+c[6+p.choice][0]+'” · Luna at '+p.age):''),[
        !p&&[c[6][0],()=>show(0),'choose0'],!p&&[c[7][0],()=>show(1),'choose1'],
        p&&finishRow(),around(i)&&U.close,p&&L.live()&&go(more),U.tray,U.back,U.present
      ],p?p.friends:L.folk(),i,p?p.age:L.age(),p?'sparrows':'handrail');
  }
  function album(){
    const n=L.total(),q=L.read(),list=T.corners;
    const root=U.panel('Things we saw',canvas(204,146,'Sixteen little compartments in an old printer’s tray')+
      fine(n+' of sixteen · Tap a square to remember who was there or see where to look.'),[
        finishRow(),L.live()&&go(next(q.lastFind??-1)),U.back,
        ...list.map((c,i)=>[(L.pick(i)?'✓ ':'')+(i+1)+' · '+c[4],()=>hint(i),'thing-'+i,
          L.pick(i)?L.title(L.pick(i).friends)+' · '+c[1]:c[1]]),
        ['At the front door',()=>FarmGame.goHome(),'house'],U.present
      ],'sparrows');
    const c=root.querySelector('canvas');
    A.tray(FarmPlacesArt.kit(c),q,q.lastFind);
    c.onclick=e=>{
      const b=c.getBoundingClientRect(),x=Math.floor(((e.clientX-b.left)*204/b.width-6)/48),y=Math.floor(((e.clientY-b.top)*146/b.height-6)/34);
      if(x>=0&&x<4&&y>=0&&y<4)hint(4*y+x);
    };
  }
  function pane(a,t,q){
    const {ink,grape,edge,wood,cream,mint,sky,gold,teal,red}=FarmLotArt.C;
    const {r,e,box,f,line}=a;
    a.fade(0,122,[ink,grape,teal,sky]);
    for(let i=0;i<52;i++)r(FarmArt.noise(i,1)%204,FarmArt.noise(i,9)%104,1,1,cream);
    for(let i=0;i<16;i++){
      const x=13+i%8*25,y=i<8?38:83,lit=i<=Math.floor(t/3)||!FarmSkyArt.motion();
      box(x-10,y-12,21,37,i%2?edge:wood,ink,gold);
      f([[x-12,y-12],[x,y-20],[x+12,y-12]],i%3?teal:red);
      box(x-8,y-10,17,18,lit?cream:grape,ink,wood);
      if(lit){A.object(a,x,y+5,i);e(x,y-2,11,13,'#fff5b12d');}
      box(x-5,y+11,10,13,teal,ink,mint);r(x+2,y+17,1,2,gold);
      if(lit&&q.found[i]?.choice)r(x-3,y+12,6,4,gold);
      if(lit&&t%48===i*3)FarmSkyArt.sparkle(a,x,y-19,t,cream);
    }
    for(let y of [62,107]){r(0,y,204,7,wood);r(0,y,204,2,cream);}
    for(let i=0;i<10;i++)r(i*22,115,17,1,sky);
  }
  function finish(page=0){
    if(!L.done())return album();
    const lead=L.pick(0),last=L.pick(15);
    const story=[
      'There’s a letter behind the little door at the foot of the telephone pole. Somebody has made the envelope out of a bus transfer.',
      'In the envelope is a drawing of the station. '+L.title(lead.friends)+' and you, in green chalk. In the smallest circle somebody has added two very good eyes.',
      'On the other side is the street as seen from somewhere about six inches off the ground. Streetlights like stars. A dog’s nose. Everybody’s shoes.',
      'You take off one shoe and set it beside the pole. It’s exactly the size the artist drew it.'
    ];
    if(page===3&&!L.read().lit&&L.put({lit:true}))L.stamp('lamp','A letter the size of a bus transfer.');
    const root=U.panel('A light under the door',canvas(204,120,'An illuminated street of sixteen tiny houses')+
      text(story[page])+fine('Main Street · '+L.title(last.friends)),[
        page<3&&[['Open it','Turn it over','Check the drawing'][page],()=>finish(page+1),'page'],
        page>0&&['Look again',()=>finish(page-1),'prev'],
        page===3&&['One more block together',()=>U.invite(last.friends),'more'],U.tray,U.back,U.present
      ],'sparrows');
    const q=L.read();animate(root,(_,n,d)=>pane(FarmPlacesArt.kit(d.canvas),page*16+n,q),FarmSkyArt.motion()?96:0);
  }
  return {visit,go,hint,found,album,finish,finishRow,pane,next};
})();
