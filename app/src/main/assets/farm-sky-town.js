/* Back on the ordinary streets. The same sent-back object is visible
   where its owner lives and at the end of their conversation. Each stand
   is scenery, so an extra object cannot close a walkable gap. */
'use strict';
window.FarmSkyTown=(()=>{
  const S=FarmSky,H=FarmSkyHands,A=FarmSkyArt,F=FarmSkyFilm,L=FarmSkyLoft;
  const {page,film,book,leave,now}=S;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const {noise}=FarmArt;
  const homes=new Map();
  function keys(area){
    if(!homes.size){
      for(const k of H.keys){
        const id=H.home(k);
        if(!homes.has(id))homes.set(id,[]);
        homes.get(id).push(k);
      }
    }
    return homes.get(area)||[];
  }
  function locate(m){
    const {targets,blocks,bounds:b,seats,spawn:v}=m;
    const clear=(x,y)=>x>b.x+6&&y>b.y+4&&x<b.x+b.w-6&&y<b.y+b.h-4&&
      !blocks.some(q=>x+6>q.x&&x-6<q.x+q.w&&y+4>q.y&&y-4<q.y+q.h);
    const points=[];
    for(let y=Math.max(b.y+8,38);y<b.y+b.h-7;y+=8){
      for(let x=b.x+18;x<b.x+b.w-18;x+=8){
        if(!clear(x,y)||Math.hypot(x-v.x,y-v.y)<32)continue;
        const hitbox={x:x-15,y:y-35,w:30,h:36};
        let cost=Math.abs(x-m.w/2)*.03+Math.abs(y-v.y)*.07;
        let near=Infinity;
        for(let t of targets){
          near=Math.min(near,Math.hypot(t.x-x,t.y-y));
          if(t.arrival)near=Math.min(near,Math.hypot(t.arrival.x-x,t.arrival.y-y));
          const a=t.hitbox;
          if(a&&x+15>a.x&&x-15<a.x+a.w&&y+1>a.y&&y-35<a.y+a.h)cost+=120;
        }
        if(near<24)continue;
        for(let t of seats)if(Math.hypot(x-t.x,y-t.y)<29)cost+=35;
        points.push({x,y,hitbox,cost:cost-Math.min(near,57)});
      }
    }
    points.sort((a,b)=>a.cost-b.cost);
    for(let p of points){
      const steps=Math.ceil(Math.hypot(p.x-v.x,p.y-v.y)/3);
      let good=true;
      for(let i=1;i<=steps;i++){
        if(!clear(v.x+(p.x-v.x)*i/steps,v.y+(p.y-v.y)*i/steps)){good=false;break;}
      }
      if(good)return p;
    }
    return points[0];
  }
  const special=area=>area==='row-wash'||area==='row-signal'&&L.count()||area==='row-cinema'&&L.started(2)||area==='noon-club'&&L.started(5);
  const badge=area=>area==='row-wash'?'The Upstairs Ocean':area==='row-signal'&&L.count()?'The shipping forecast':
    area==='row-cinema'&&L.started(2)?'The midnight feature':'Back from the sea';
  function place(area,map){
    if(!S.own()||!map||map.targets.some(x=>x.fromSky)||!(/^(row|loop|noon|bindery)-/.test(area)))return;
    const members=keys(area).filter(S.found);
    if(!members.length&&!special(area))return;
    const pt=locate(map);if(!pt)return;
    const {x,y,hitbox}=pt;
    const label=badge(area)+(members.length?' · '+members.map(S.name).join(', '):'');
    map.targets.push({id:'sky-parcel',x,y,hitbox,kind:'look',fromSky:area,label});
    const base=map.paint,quiet=!A.motion();let a;
    map.paint=function(d,p,clock,time,sprites,player){
      base.call(this,d,p,clock,time,sprites,player);
      a??=FarmPlacesArt.kit(d.canvas);
      const i=quiet?0:Math.floor(clock*8);
      if(area==='row-wash'&&S.state().ending)wash(a,i,x,y,time);
      sprites.push({y:y-2,draw:()=>stand(a,i,x,y,members,area)});
    };
  }
  function wash(a,i,x,y,t){
    const {r,e,f}=a,j=S.state().ending;
    if(j===1){
      const flow=t.minutes>=360&&t.minutes<1080;
      const big=flow?25:13;
      e(x,y-1,big+3,6,deep);e(x,y-1,big,5,pool);
      for(let k=0;k<7;k++)r(x-big+noise(k,37)%(2*big-4),y-3+noise(k,72)%5,4+A.pulse(i+k),1,mist);
    }
    if(j===2){
      const v=y-32+A.pulse(i);
      r(x-14,v,2,28,teal);e(x-14,v-3,5,6,ink);e(x-14,v-4,4,4,gold);
      r(x-19,v-1,11,2,sand);r(x-15,v+1,2,2,ink);
    }
    if(j===3){
      for(let k=0;k<36;k++){
        const u=x-37+2*k,v=y-8+Math.round(6*Math.sin(k/7));
        r(u,v-2,3,9,deep);r(u,v,3,6,blue);
        if((k+i)%7===0)r(u,v+1,4,1,mint);
      }
    }
  }
  function stand(a,i,x,y,items,area){
    const {r,e,box,f}=a;
    const extra=!!special(area),count=items.length+(extra?1:0),j=Math.floor(i/22)%count;
    e(x,y,14,3,shadow);
    box(x-10,y-13,21,13,wood,ink,sand);
    r(x-9,y-10,19,1,plum);r(x-9,y-4,19,1,plum);
    box(x-13,y-14,27,5,wood,ink,cream);
    r(x-4,y-8,8,5,cream);r(x-2,y-6,4,1,teal);
    if(extra&&j===0){
      if(area==='row-wash'){
        A.parasol(a,x,y-21,i,1.13);
        if(S.state().ending)f([[x-9,y-24],[x+9,y-24],[x,y-18]],gold);
      }else if(area==='row-signal'){
        box(x-12,y-29,25,16,deep,ink,mint);
        for(let h=0;h<4;h++)r(x-8+h*3,y-25,2,8,cream);
        r(x+5,y-25,4,4,i%11?red:gold);
        a.line(x,y-29,x+7,y-38,ink);
      }else if(area==='noon-club'){
        f([[x,y-38],[x+10,y-28],[x,y-14],[x-10,y-28]],ink);
        f([[x,y-36],[x+8,y-28],[x,y-17],[x-8,y-28]],red);
        r(x,y-35,1,18,gold);r(x-8,y-28,17,1,gold);
      }else{
        FarmSkyDocksArt.wheel(a,x,y-24,8,5);
      }
    }else FarmSkyItems.object(a,items[j-Number(extra)],x,y-23+A.pulse(i),i,.8);
    A.sparkle(a,x+10,y-30,i,gold);
  }
  function home(k){
    const story=H.stories[k],c=S.state().objects?.[k];
    page(story[2],[story[7],[k,story[5+c][1]]],[
      ['Remember the crossing',()=>FarmSkyCrew.find(k,true),'again'],
      k==='avery'&&L.started(2)&&['Show the film',FarmSkyReel.theater,'movie'],
      k==='breezy'&&L.count()>0&&L.more,
      k==='jaimie'&&L.started(5)&&['Let the kite out',kite,'fly'],
      ['The other things here',()=>house(H.home(k)),'room'],
      ['Take the handle',()=>FarmSkyCrew.join(k),'crew'],book,leave
    ],film('hand',[k],H.at(k)),{note:H.name(k)+' · Back from '+S.ports[H.at(k)]});
  }
  function kite(){
    const z=S.state().lofts[5];
    const play=()=>FarmScore.phrase(z.cue,true);
    page('Over the club',z.line,[
      ['Tug the line',play,'listen'],['The folding table',()=>L.locate(5,'upper'),'table'],leave,book
    ],(a,n)=>FarmSkySchool.kiteArt(a,n,z.paper,true));
    play();
  }
  function tide(){
    const i=S.state().ending;
    const words=[
      ['A line at six','At six in the morning the tide comes in as far as the front window. By six in the evening it’s gone. Somebody’s left a pair of sandals high up on the sill.'],
      ['A hole in the wall','A long green rope stretches out over the water. On this end there’s a bell. On the other end a little girl who always has time to answer.'],
      ['The long way','A bend in the river right outside. Sit here an hour and everyone goes past. A paper boat full of little pink flowers has caught on the step.']
    ][i-1];
    const reply=['A second, smaller pair of sandals appears beside the first.',
      'Three little tugs, just barely enough to rattle the clapper. From the far side, three much more definite ones.',
      'You bend down to set it free. It goes a few feet out into the current before a small hand comes up and gets it.'];
    const action=()=>{
      S.update({postlude:true});
      page(words[0],reply[i-1],[['Watch it again',tide,'watch'],leave,book],(a,n)=>FarmSkyTale.otherSide(a,n,true),{score:'daywater'});
      FarmScore.phrase([[0,3,2],[2,2,2],[1,2,4,3]][i-1],true);
    };
    page(words[0],words[1],[
      [['Wait for the water','Ring the bell','Give it a push'][i-1],action,'act'],
      ['Tell me about Ruth',()=>FarmSkyTale.release(0),'ruth'],leave,book
    ],(a,n)=>FarmSkyTale.ready(a,n),{score:'daywater'});
  }
  function house(area){
    if(!S.own())return;
    const members=keys(area).filter(S.found),v=S.state(),specials=[];
    if(!S.begun()&&area==='row-wash')return S.start();
    if(area==='row-wash'){
      if(v.ending)specials.push([FarmSkyTale.tides[v.ending-1],tide,'water']);
      specials.push(['Take the umbrella',S.sail,'sail'],['Where it started',()=>FarmSkyTale.first(0),'tale']);
    }
    if(area==='row-cinema'&&L.started(2))specials.push([v.lofts[2].title,FarmSkyReel.theater,'film','Show the print']);
    if(area==='row-signal'&&L.count())specials.push([L.more[0],L.radio,'forecast','The midnight shipping forecast']);
    if(area==='noon-club'&&L.started(5))specials.push(['An afternoon kite',kite,'kite']);
    page(badge(area),members.length?'A small piece of the Upstairs Ocean in the middle of town.':'The water leaves a little bit of salt on the windows.',[
      ...specials,...members.map(k=>[H.stories[k][2],()=>home(k),'object-'+k,S.name(k)]),
      S.amount()===40&&['One last delivery',FarmSkyTale.rain,'forty'],book,leave
    ],members.length?film('object',[members[0]],H.at(members[0])):film('rain'));
  }
  function offer(k){
    if(!S.own()||!H.keys.includes(k))return;
    if(S.found(k))return [H.stories[k][2],()=>home(k),'sky-kept','Back from the sea'];
    if(k==='avery'&&L.started(2))return ['The midnight feature',FarmSkyReel.theater,'sky-film'];
    if(k==='breezy'&&L.count())return ['The shipping forecast',L.radio,'sky-news'];
    if(k==='jaimie'&&L.started(5))return ['The afternoon kite',kite,'sky-kite'];
    if(S.begun())return ['Lost at sea',()=>FarmSkyCrew.details(k,S.log),'sky-trip',H.stories[k][2]];
    if(k==='debbie'||k==='breezy')return S.entry();
  }
  function use(t){
    if(!S.own()||!t?.fromSky||t.fromSky!==S.area())return false;
    house(t.fromSky);return true;
  }
  function map(){
    if(!S.own())return;
    const places=[{id:'upstairs-ocean',title:'The Upstairs Ocean',label:'Ocean',icon:'boat',visit:S.start,terms:'wash house umbrella rain whale clock adventure'}];
    if(S.begun()){
      places.push({id:'sky-sea',label:'Sail',icon:'port',title:'Sail the Upstairs Ocean',visit:S.sail,terms:'Umbrella Cup cabins stars album',note:'Aboard'});
      for(let i=0;i<=S.furthest();i++){
        const title=S.ports[i],n=H.byPort(i);
        for(let kind of ['dock','upper','deep']){
          const pier=kind==='dock',high=kind==='upper';
          const name=pier?title:high?FarmSkyTale.doors[i]:FarmSkyDocks.steps[i];
          places.push({id:'sky-'+kind+i,label:pier?'Pier '+(i+1):high?'Room '+(i+1):'Below '+(i+1),title:name,
            icon:pier?'boat':high?'lamp':'fish',note:title,
            terms:[title,high?L.workTitle(i):pier?FarmSkyWake.maps[i].name:n.map(k=>H.stories[k][2]).join(' ')].join(' '),
            visit:pier?()=>S.land(i):()=>L.locate(i,kind)});
        }
      }
    }
    return {sheet:'roads',icon:'boat',style:'river',label:'Sky',title:'The Upstairs Ocean',places,terms:'ferry umbrella starfish clock'};
  }
  function install(){
    window.FarmOverworld?.register('upstairs',map);
    window.FarmBowl?.register({id:'upstairs',key:'upstairsOcean',icon:'boat',name:'A little red umbrella',district:'upstairs',
      title:'The Upstairs Ocean',place:'The wash house',read:q=>q.started&&{
        what:S.ports[S.port()]+' · '+S.amount()+' of forty things back home.',
        hint:S.mission(S.port()),action:'Open the ship’s log',route:'ocean-log',finished:!!q.ending&&S.amount()===40&&L.count()===8
      }});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
  return {place,use,offer,locate,keys,map,house,home,tide};
})();
