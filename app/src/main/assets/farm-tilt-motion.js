/* Original spectator choreography. Each two-beat figure starts and ends in
   a known stance. The steps are ours, independent of the playable charts. */
'use strict';
window.FarmTiltMotion=(()=>{
  const tempos=[150,160,166.5,145,145];
  const song=s=>s.songIndex??(s.scores?.length?s.scores.length-1:s.title==='SURVIVOR MAX'?3:0);
  const bpm=s=>tempos[song(s)]||tempos[0];
  const beats=20,span=beats*4;
  const tiles=Array.from({length:8},(_,index)=>({
    index,x:(index<4?145:195)+[-15,0,0,15][index%4],y:116+[0,-10,10,0][index%4]
  }));
  // One character per sixteenth. Uppercase moves the left shoe, lowercase
  // the right. A dot leaves the stance alone, + and | are two-foot landings.
  // On a crossing the pivot foot touches again as the other sweeps back.
  const figures={
    roll:'UdLuDrL.',weave:'UdLrDuLr',skip:'U.dL.r..',pivot:'u.R.u.Lr',
    press:'U.d.L.r.',hold:'U...d.Lr',jack:'UdUdLr..',cut:'u.Ru.Lr.',
    burst:'UdLuD.rL',sync:'U.d.Lr..',jump:'|...+...',finish:'U.d..+..',
    split:'U.d...+.',drive:'DuLdUrL.',fan:'uRuLuDrL',snap:'UdLuD.+.'
  };
  // A pass changes stages. On singles it becomes a turn instead. The pauses
  // and change of lead are different for each of the five course positions.
  const courses=[
    'roll weave pass burst pivot drive pass jack roll finish',
    'press pass sync jump roll cut hold pass weave split',
    'burst drive pivot pass roll pass drive pass pass snap',
    'skip pivot weave pass hold sync pass pivot jack split',
    'pass cut drive pass weave burst fan weave fan snap'
  ].map(s=>s.split(' '));
  const cache=new WeakMap();
  const mix=(a,b,t)=>a+(b-a)*t;
  const clamp=x=>Math.max(-1,Math.min(1,x));
  function compile(s,side){
    const number=song(s),course=courses[number]||courses[0];
    const variant=(s.attempt||0)+side*3;
    const events=[];
    let tick=0,stage=side,feet=[];
    function land(changes){
      const next=feet.slice();
      for(const [which,index,reach] of changes){
        const tile=tiles[index],j=index%4;
        // Use the inner half of a panel. Reach toward the seam before a
        // transfer so a planted shoe never needs to slide to the far edge.
        const dx=reach??(j===0?3.5:j===3?-3.5:which?1.5:-1.5);
        const dy=j===1?2.5:j===2?-2.5:0;
        next[which]={tile,x:tile.x+dx,y:tile.y+dy,at:tick};
      }
      feet=next;
      const [l,r]=feet;
      events.push({at:tick,feet,jump:changes.length===2&&tick>0,
        x:(l.x+r.x)/2,y:(l.y+r.y)/2,turn:clamp((r.y-l.y)/(l.x>r.x?7:16))});
    }
    land([[0,4*stage],[1,4*stage+3]]);
    // Reflect both the panels and the shoes. Reversing just the panels
    // would put a dancer in a crossed stance for an entire passage.
    function figure(key,mirror,reverse){
      const last=events[events.length-1],first=figures[key][0];
      // A rest allows a new lead. In a continuous stream keep alternating.
      if(tick===last.at&&!last.jump&&first!=='|'){
        mirror=(first===first.toLowerCase())===(last.feet[1].at===tick);
      }
      const panel=i=>4*stage+(i===0||i===3?mirror?3-i:i:reverse?3-i:i);
      for(const c of figures[key]){
        tick++;
        if(c==='.')continue;
        if(c==='+'||c==='|'){
          const l=c==='+'?0:1;
          land([[Number(mirror),panel(l)],[1-Number(mirror),panel(3-l)]]);
        }else{
          const foot=Number((c===c.toLowerCase())!==mirror);
          land([[foot,panel('LUDR'.indexOf(c.toUpperCase()))]]);
        }
      }
    }
    function pass(reverse){
      // Six alternating contacts. First reach the near seam, then weight
      // its far panel, then finish the traverse on the outside arrow.
      const lane=reverse?2:1;
      const route=[[1,lane,3.5],[2,4,-3.5],[3,3,3.5],[5,7-lane,-3.5],[6,4,3.5],[7,7,-3.5]];
      const start=tick;
      for(const [i,[off,index,dx]] of route.entries()){
        tick=start+off;
        const j=index%4;
        const target=stage?4*(1-Math.floor(index/4))+(j===1||j===2?j:3-j):index;
        land([[(i+stage)%2,target,stage?-dx:dx]]);
      }
      tick=start+8;stage=1-stage;
    }
    for(let cycle=0;cycle<4;cycle++){
      for(const [i,key] of course.entries()){
        const seed=variant+cycle*5+number*3+i*7;
        const reverse=Boolean((seed^(seed>>2))&2);
        if(key==='pass'&&s.doubles)pass(reverse);
        else figure(key==='pass'?(seed%3?'pivot':'cut'):key,Boolean(seed&1),reverse);
      }
    }
    // Smooth the pelvis more than the ankles. A long hold keeps its own
    // center, while in a stream the hips already anticipate the next foot.
    for(const [i,e] of events.entries()){
      const prev=events[i-1]||e,next=events[i+1]||e;
      const average=k=>e[k]+.27*((prev[k]-e[k])/Math.max(1,e.at-prev.at)+
        (next[k]-e[k])/Math.max(1,next.at-e.at));
      e.cx=average('x');e.cy=116+(average('y')-116)*.7;
      e.lean=clamp((next.x-prev.x)/21);e.twist=mix(e.turn,average('turn'),.54);
      e.swing=clamp(-e.twist*.77+(e.feet[0].at>e.feet[1].at ? .32 : -.32));
    }
    return events;
  }
  function rest(s,side){
    function plant(index,k){
      const tile=tiles[4*side+index];
      return {tile,x:tile.x+k*3.5,y:tile.y-k*3,z:0,contact:true,pulse:0};
    }
    return {left:plant(1,-1),right:plant(2,1),hip:{x:145+50*side,y:116,z:s.failed?17.5:21.3},
      beat:beats,jump:false,lean:s.failed?-.15:.1,twist:.23,swing:s.failed?0:.22};
  }
  function pose(s,n,side=0){
    if(s.failed||s.passed)return rest(s,side);
    let parts=cache.get(s);
    if(!parts){parts=[];cache.set(s,parts);}
    const sequence=parts[side]??=compile(s,side);
    const unit=15/bpm(s),beat=Math.max(0,n)/(4*unit);
    // A mathematically exact landing can fall a few ulps before its tick.
    const tick=(4*beat+1e-9)%(4*span);
    let lo=0,hi=sequence.length;
    while(hi>lo+1){
      const mid=(lo+hi)>>1;
      if(sequence[mid].at<=tick)lo=mid;else hi=mid;
    }
    const a=sequence[lo],b=sequence[lo+1]||a;
    const travel=Math.max(...a.feet.map((f,i)=>Math.hypot(f.x-b.feet[i].x,f.y-b.feet[i].y)));
    const flight=Math.min(Math.max(0,b.at-a.at-.04),(b.jump ? .174 : travel>18 ? .184 : .116)/unit);
    const progress=flight?Math.max(0,1-(b.at-tick)/flight):0;
    const ease=progress*progress*(3-2*progress),arc=Math.sin(progress*Math.PI);
    function shoe(i){
      const from=a.feet[i],to=b.feet[i],moving=from!==to&&progress>0;
      if(!moving)return {...from,z:0,contact:true,pulse:Math.max(0,1-(tick-from.at)*unit/.115)};
      const pivot=a.feet[1-i],sweep=!b.jump&&Math.abs(from.x-to.x)>18;
      const curve=sweep?Math.sign(116-pivot.y)*arc*2.5:0;
      return {tile:progress<.5?from.tile:to.tile,x:mix(from.x,to.x,ease),y:mix(from.y,to.y,ease)+curve,
        z:arc*(b.jump?5.3:sweep?4.4:from.tile===to.tile?2:3.2),contact:false,pulse:0};
    }
    const left=shoe(0),right=shoe(1);
    const blend=k=>mix(a[k],b[k],ease);
    // Balance over the support leg. On a jump, compress at takeoff and
    // again on landing. Both shoes follow the same flight duration.
    const support=left.contact===right.contact?0:left.contact?-1:1;
    const x=blend('cx')+support*(right.x-left.x)*arc*.075;
    const y=blend('cy')+support*(right.y-left.y)*arc*.052;
    const impact=Math.max(0,1-(tick-a.at)*unit/.13)*(a.jump?2.6:.75);
    const landing=flight?Math.max(0,1-(b.at-tick)*unit/.055)*(b.jump?2.6:.75):0;
    const crouch=b.jump&&flight?Math.max(0,1-Math.abs(b.at-tick-flight)*unit/.10):0;
    const z=20.5-Math.max(impact,landing,crouch*2.2)+(b.jump?3.4:.38)*arc;
    return {left,right,hip:{x,y,z},lean:blend('lean'),twist:blend('twist'),
      swing:blend('swing'),beat,jump:!left.contact&&!right.contact};
  }
  return {bpm,beats,pose};
})();
