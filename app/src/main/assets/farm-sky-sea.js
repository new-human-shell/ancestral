/* One continuous sea, with a second shore on the underside. Coordinates
   are in art pixels. The walking engine supplies the camera, hit testing,
   accessibility controls and pathfinding. Leaving never costs progress. */
'use strict';
window.FarmSkySea=(()=>{
  const S=()=>FarmSky,A=()=>FarmSkySeaArt,C=()=>FarmSkySeaCabins;
  const {show,canvas,animate,text,fine}=FarmPage;
  const width=864,span=432,height=span*8,sea='sky-sea';
  const state=()=>S().state().ocean||{};
  const write=q=>S().update({ocean:{...state(),...q}});
  const deep=()=>!!state().down;
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bit=(s,key,i)=>!!(s[key]&(1<<i));
  const have=(key,i)=>bit(state(),key,i);
  const count=n=>Array.from({length:8},(_,i)=>(n>>i)&1).reduce((a,b)=>a+b,0);
  const name=i=>S().ports[i];
  const limit=()=>Math.max(0,Math.min(7,S().furthest()));
  const moored=()=>Math.max(0,Math.min(limit(),S().port()));
  const place=i=>height-span*(i+.5);
  const sector=y=>Math.max(0,Math.min(7,Math.floor((height-y)/span)));
  const current=()=>FarmGame.inspect();
  const less=(x,y)=>Math.hypot(x,y);
  const quiet=()=>closeModal();
  const done=['Keep sailing',quiet,'sail'];
  const chartRow=['Open the sea chart',()=>chart(),'chart'];
  const words=['A lit window','A small bell','A ticket','A seed','A pencil','A tail of string','A book','A little star'];
  const centers=[390,506,344,456,362,532,354,460];
  // A berth and several independent approaches on every latitude. In the
  // deep the lights are vertical reflections of the upper islands.
  const locations={
    port:[105,100],boat:[81,77],animal:[146,92],bottle:[35,43],shell:[47,44],watch:[68,72],
    stairs:[90,74],star:[112,98],memory:[81,82],rail:[48,50],street:[152,97]
  };
  const under=['stairs','star','memory','rail','street'];
  const types=(down,i)=>down?(i===7?under:under.slice(0,4)):['port','animal','boat','bottle','shell','watch'];
  const isDeep=k=>under.includes(k);
  const key=(k,i)=>k+'-'+i;
  function point(k,i){
    const x=centers[i],y=place(i),side=i%2===0?1:-1;
    const [u,v]=({
      port:[x,y],animal:i===0?[x-157,y+65]:[x-211*side,y-77],boat:[side>0?700:154,y+48],
      shell:[x-110*side,y+138],watch:[side>0?704:132,y-83],bottle:[x+115*side,y-138],
      stairs:[x,y],star:[x-156*side,y+110],memory:[x+221*side,y-98],rail:[x+87*side,y+155],street:[757,215]
    })[k];
    return {x:u,y:v,k,i,id:key(k,i)};
  }
  const label=(k,i)=>({
    port:name(i),animal:C().animals[i].name,boat:C().houses[i].name,bottle:'A bottle in the rain',
    watch:'The first watch',shell:'Turn the umbrella over',stairs:'Surface at '+name(i),star:C().animals[i].stars,memory:'Light in the window',rail:'The long current',street:'The ninth landing'
  })[k];
  function found(k,i,s=state()){
    return k==='animal'?bit(s,'animals',i):k==='boat'?bit(s,'houses',i):
      k==='star'?bit(s,'stars',i):k==='bottle'?bit(s,'letters',i):
      k==='memory'?bit(s,'windows',i):k==='watch'?bit(s,'glasses',i):k==='street'?!!s.ending:bit(s,k,i);
  }
  function claim(kind,i,reward=false){
    const s=state();
    if(bit(s,kind,i))return false;
    write({[kind]:(s[kind]||0)|(1<<i)});
    if(reward)S().reward(i,'sea-'+kind+'-'+i);
    return true;
  }
  function progress(){
    const s=state();
    return {animals:count(s.animals),homes:count(s.houses),stars:count(s.stars),
      lookouts:Object.keys(s.views||{}).length,messages:count(s.letters),sent:count(s.sent),windows:count(s.windows),cups:count(s.cups),
      friend:s.friend,down:!!s.down,ended:!!s.ending,concert:!!s.streetSong,whales:!!s.whales,print:!!s.proof};
  }
  function openTarget(id){
    quiet();
    FarmGame.walkTo({kind:'look',id});
  }
  const valid=q=>q&&Object.hasOwn(locations,q.k)&&Number.isInteger(q.i)&&(q.k!=='street'||q.i===7)&&q.i>=0&&q.i<=limit();
  let arrival=null;
  function launch(q,down){
    // A requested landing belongs only to this synchronous transition.
    // Normal clock rebuilds preserve the exact position in FarmGame.
    arrival=q;
    try{
      if(deep()!==down)write({down});
      FarmGame.visitPlace(sea);
    }finally{arrival=null;}
  }
  function start(){
    launch(null,false);
  }
  function travel(k,i,express=false){
    if(!valid({k,i}))return chart(moored());
    const q=point(k,i);
    const below=isDeep(k);
    if(express||current().area!==sea||deep()!==below){
      launch(q,below);
    }
    openTarget(q.id);
  }
  function lights(){
    if(limit()<7||!state().ending)return start();
    const {x,y}=point('street',7);
    launch({x,y:y+69},true);
  }
  function flip(q){
    const down=!deep(),p=q||current().player;
    launch({x:p.x,y:p.y},down);
  }
  function bearing(k,i){
    if(valid({k,i}))write({toward:{k,i}});
    quiet();
  }
  function target(pos,s,last,below){
    const b=s.toward;
    if(b&&Object.hasOwn(locations,b.k)&&b.i<=last&&b.i>=0&&isDeep(b.k)===below)return point(b.k,b.i);
    const i=Math.min(last,sector(pos.y));
    if(below)return point(bit(s,'stars',i)?'stairs':'star',i);
    return point('port',last);
  }
  const aim=q=>['Point the compass there',()=>bearing(q.k,q.i),'point'];
  function frame(d,player){
    const tr=d.getTransform?.(),w=d.canvas.width,h=d.canvas.height;
    return {x:tr?-tr.e:Math.max(0,Math.min(width-w,Math.round(player.x-w*.5))),
      y:tr?-tr.f:Math.max(0,Math.min(height-h,Math.round(player.y-h*.56))),w,h};
  }
  function make(){
    const below=deep(),last=limit(),here=moored(),upper=height-span*(last+1);
    const port=point('port',here),spawn=here===0&&!below?{x:port.x-132,y:port.y+108}:{x:port.x,y:port.y+46};
    if(arrival){
      spawn.x=Math.min(width-29,Math.max(29,arrival.x));
      spawn.y=Math.min(height-16,Math.max(upper+67,arrival.y+(arrival.k?48:0)));
    }
    const targets=[],blocks=[],sights=[];
    const add=(k,i)=>{
      const q=point(k,i),[w,h]=locations[k];
      const focus={kind:'look',skyPort:'sea',id:q.id,k,i,x:q.x,y:q.y,label:label(k,i),
        hitbox:{x:q.x-w*.5,y:q.y-h,w,h:h+5}};
      targets.push(focus);sights.push(q);
      if(k==='port'||k==='boat'||k==='memory')blocks.push({key:q.id,x:q.x-w*.4,y:q.y-37,w:w*.8,h:27});
    };
    for(let i=0;i<=last;i++)for(const k of types(below,i))add(k,i);
    for(const b of blocks)if(spawn.x>=b.x-6&&spawn.x<=b.x+b.w+6&&spawn.y>=b.y-5&&spawn.y<=b.y+b.h+5)spawn.y=b.y+b.h+12;
    const returnX=port.x+(below&&here%2?-110:110);
    const exit={kind:'portal',id:'exit',to:'sky-dock'+here,label:'Return to '+name(here),
      x:returnX,y:port.y+54,arrival:{...spawn},hitbox:{x:returnX-18,y:port.y+10,w:36,h:49}};
    targets.push(exit);
    // Compass follows the boat at the outside edge of the reach radius.
    // Real objects take priority. It is also a large, stable touch target
    // on the display, including while stepping with the directional pad.
    const rose={kind:'look',id:'sea-chart',label:'Sea chart',skyPort:'sea',x:spawn.x,y:spawn.y+17.95,hitbox:{x:0,y:0,w:42,h:42}};
    targets.push(rose);
    const reduced=still();
    let view,s,goal,n=0;
    const render=(d,p,clock,time,sprites,player)=>{
      const a=FarmPlacesArt.kit(d.canvas),f=frame(d,player);
      s=state();n=reduced?0:Math.floor(clock*10);view=f;
      goal=target(player,s,last,below);
      // Keep the chart usable with the rudder against a bank. The
      // engine tests a straight segment to a nearby interaction.
      const turn=player.y+18>height-14||blocks.some(b=>player.x>b.x&&player.x<b.x+b.w&&player.y<b.y&&player.y+18>b.y);
      rose.x=player.x;rose.y=player.y+(turn?-17.95:17.95);
      rose.hitbox.x=f.x+f.w-42;rose.hitbox.y=f.y;
      const v=(height-player.y)/span-.5;
      A().background(a,f,n,v,below,upper+36,count(s.stars));
      A().shadows(a,f,n,below,v,s);
      const visible=(q,w=110,h=120)=>q.x>=f.x-w&&q.x<f.x+f.w+w&&q.y>=f.y-h&&q.y<f.y+f.h+h;
      // Small gold swells mark the fairway. It passes just outside the
      // docking steps instead of straight through an island.
      for(let j=Math.floor(f.y/24);j*24<f.y+f.h+24;j++){
        const y=j*24,u=(height-y)/span-.5;
        const lo=Math.max(0,Math.min(last,Math.floor(u))),hi=Math.min(lo+1,last);
        const pos=Math.max(0,Math.min(1,u-lo));
        const x=Math.round((centers[lo]*(1-pos)+centers[hi]*pos)+74+11*Math.sin(y/32));
        if(y<=upper+48||x<f.x-7||x>f.x+f.w+7)continue;
        const c=(j+Math.floor(n/4))%5===0?'#fff2ad':'#f5e6bb88';
        a.line(x-4,y+2,x,y-1,c);a.line(x,y-1,x+4,y+2,c);
      }
      if(visible(exit)){
        A().ribbon(a,exit.x,exit.y-4,'#f5924d',n,false);
        a.sign(exit.x,exit.y-40,'DOCK','#533044');
      }
      for(const q of sights){
        if(!visible(q))continue;
        const {x,y,k,i}=q,dy=Math.round(Math.sin(n*.16+i)*2);
        const lit=found(k,i,s);
        if(k==='port')A().port(a,x,y-12,i,n);
        if(k==='boat'){
          A().cabin(a,x,y-11+dy,i,n,lit);
          if(bit(s,'windows',i)){
            if(s.lamps?.[i]===2)A().daisy(a,x-18,y-54+dy);
            else A().star(a,x-18,y-54+dy,'#ffda67',3);
          }
        }
        if(k==='animal')A().beast(a,x,y-36+dy,i,n,lit);
        if(k==='bottle')A().bottle(a,x,y-5,n,lit);
        if(k==='watch')A().lookout(a,x,y-5,i,n,s);
        if(k==='shell')A().shell(a,x,y-8,i,n,bit(s,'animals',i));
        if(k==='stairs')A().mirror(a,x,y-8,i,n,true);
        if(k==='star'){
          d.save();d.globalAlpha=lit?.72:.32;
          A().beast(a,x,y-43,i,n,false,true);d.restore();
          A().constellation(a,x,y-46,i,n,lit);
        }
        if(k==='memory'){
          A().cabin(a,x,y-12,i,n,lit);
          a.e(x,y-28,36,19,'#312c7a52');
          if(s.lamps?.[i]===2)A().daisy(a,x+15,y-36);
          A().star(a,x,y-41,lit?'#ffdc76':'#8cf9ec',5);
        }
        if(k==='street')A().landing(a,x,y-14,n,s);
        if(k==='rail')A().ribbon(a,x,y-3,'#9be9ed',n,lit);
        if(q.id===goal.id)A().arrow(a,x,y+13,-Math.PI/2,'#ffda67');
      }
      if(s.ending&&below)A().aurora(a,f,n);
    };
    function drawSelf(d,p,actor,clock){
      if(!view)return false;
      const a=FarmPlacesArt.kit(d.canvas),x=Math.round(actor.x),y=Math.round(actor.y);
      if(s.whales)A().school(a,x,y,n,actor.face);
      A().craft(a,x,y,S().crew().slice(0,3),n,actor.walking,below,s.friend,actor.face,s.pennant);
      const angle=Math.atan2(goal.y-y,goal.x-x),f=view;
      A().compass(a,f.x+f.w-21,f.y+21,angle,n,below);
      if(goal.x<f.x+6||goal.x>f.x+f.w-6||goal.y<f.y+6||goal.y>f.y+f.h-6){
        const dx=goal.x-x,dy=goal.y-y;
        const tx=(dx>=0?f.x+f.w-11-x:x-f.x-11)/(Math.abs(dx)||.0001);
        const ty=(dy>=0?f.y+f.h-11-y:y-f.y-11)/(Math.abs(dy)||.0001);
        const radius=Math.min(tx,ty);
        if(radius>0)A().arrow(a,x+radius*dx,y+radius*dy,angle,'#ffda67');
      }
      return true;
    }
    return {name:'The Upstairs Ocean',w:width,h:height,targets,blocks,seats:[],spots:{},spawn,
      bounds:{x:19,y:upper+50,w:width-38,h:height-upper-64},paint:render,drawSelf,
      roomAt:(x,y)=>(below?'Below · ':'')+name(Math.min(last,sector(y)))};
  }

  function panel(title,picture,lines,buttons,aside='',tune='starfish',rate=0){
    const visible=picture?.label;
    const h=picture?.height||108,w=224;
    const top=visible?'<div class="ss-picture">'+canvas(w,h,visible)+'</div>':'';
    const root=show(title,'<div class="ss" data-score="'+tune+'">'+top+
      lines.filter(Boolean).map(text).join('')+(aside?fine(aside):'')+'</div>',buttons,'skysea');
    if(visible)animate(root,(_,n,d)=>picture.paint(FarmPlacesArt.kit(d.canvas),n),still()?0:rate);
    return root;
  }
  function heading(dx,dy){
    const deg=Math.round(Math.atan2(dy,dx)*4/Math.PI);
    return ['east','southeast','south','southwest','west','northwest','north','northeast'][(deg+8)%8];
  }
  function chart(i){
    const game=current(),here=game.area===sea,down=here&&deep(),last=limit();
    const pos=here?game.player:point('port',moored()),near=Math.min(last,sector(pos.y));
    if(!Number.isInteger(i)||i<0||i>last)i=near;
    const s=state(),goal=target(pos,s,last,down);
    const marks=types(down,i).map(k=>{
      const q=point(k,i);
      return {...q,lit:found(k,i,s),touched:k==='port'?i<=moored()||bit(s,'seenPort',i):bit(s,'seen'+k,i)};
    });
    const distance=q=>less(q.x-pos.x,q.y-pos.y);
    const lead=here&&!s.book?'The compass opens this chart. Pick a destination to sail there. You can take the tiller at any time.':'';
    const title=down?'Under '+name(i):name(i);
    const pic={height:120,label:'Sea chart for '+name(i)+'. '+marks.map(q=>label(q.k,i)).join(', '),
      paint:(a,n)=>A().chart(a,i,n,down,marks,goal,pos,near===i,last)};
    const rows=marks.map(q=>{
      const d=distance(q),dx=q.x-pos.x,dy=q.y-pos.y;
      const eta=Math.ceil((Math.abs(dx)+Math.abs(dy)-18)/65);
      const caption=(d<=18?'Right here':heading(dx,dy)+' · about '+eta+' sec')+
        (q.lit?' · done':q.touched?' · visited':'');
      return [label(q.k,i),()=>course(q),'to-'+q.k,caption];
    });
    const root=panel(title,pic,[lead],[
      !down&&window.FarmSkySeaRace&&['The Umbrella Cup',()=>FarmSkySeaRace.open(i),'cup','Race the wind or take one leg at a time'],
      ...rows,i<last&&['North · '+name(i+1),()=>chart(i+1),'north'],
      i>0&&['South · '+name(i-1),()=>chart(i-1),'south'],
      ['All eight waters',atlas,'atlas'],['What we found',book,'book'],
      here&&['Change the crew',()=>S().pick(),'crew'],
      ['Captain’s log',()=>S().log(),'log'],['Back to the wash house',()=>S().home(),'home'],done
    ],'Water '+(i+1)+' of 8'+(last<7&&i===last?' · Go ashore to ask about the next passage.':''),
      down?'columns':'updraft',160);
    // The same destinations are native text buttons below the
    // drawing. No small target, hover or precise chart reading required.
    const image=root.querySelector('.life-pixel');
    image.classList.add('ss-touch');
    image.addEventListener('click',e=>{
      const r=image.getBoundingClientRect();
      const x=(e.clientX-r.left)*224/r.width,y=(e.clientY-r.top)*120/r.height;
      let best,range=22;
      for(const q of marks){
        const [u,v]=A().plot(q,place(i)),d=less(x-u,y-v);
        if(d<range){range=d;best=q;}
      }
      if(best)course(best);
    });
  }
  function atlas(){
    const last=limit(),s=state(),i=moored();
    panel('Eight waters',{label:'A red thread rises from port to port.',paint:(a,n)=>A().atlas(a,n,i,last,s)},
      [last<7?'There’s a white line across the sea. The people on this side of it can tell you how to get through.':
        'At the top of the chart a second ocean begins. The little golden shells lead to the underside.'],[
        ...S().ports.map((title,j)=>j<=last&&[title,()=>chart(j),'water'+j,
          j===i?'Moored here':bit(s,'seenPort',j)?'Already on the chart':'To explore']),
        chartRow,done
      ],'A port with a red flag is open for landing.','updraft',170);
  }
  function course(q){
    if(!valid(q))return chart(moored());
    const {k,i}=q,s=state(),game=current(),here=game.area===sea,below=isDeep(k);
    const near=here&&below===deep()&&less(q.x-game.player.x,q.y-game.player.y)<=18;
    const touched=k==='port'?i<=moored()||bit(s,'seenPort',i):bit(s,'seen'+k,i);
    const line=({
      port:'A flight of steps comes right down to the water. Pull up beside the red flag to land.',
      animal:C().animals[i].hint,boat:C().houses[i].hint,bottle:'Folded inside, a message the size of a fingernail.',
      watch:'Take a double exposure with someone from the crew. A brass telescope stands behind the little pier.',
      shell:'The golden shell opens onto the other side of the ocean. You keep everything on board.',
      stairs:'The top of a column breaks the surface. The umbrella knows how to get back up.',
      star:'A few stars are making the outline of something very large. Follow the shape home.',
      memory:'There’s a light under the bottom of the boat. Someone is awake.',
      street:'A little street, floating free of the town.',rail:'A pennant on the deep current. Catch a ride to a light you already know.'
    })[k];
    panel(label(k,i),{label:label(k,i)+' · '+name(i),paint:(a,n)=>A().portrait(a,k,i,n,s)},[line],[
      [near?'Come alongside':'Sail there',()=>{write({book:true,toward:{k,i}});travel(k,i);},'go','Take over with the pad or a tap'],
      !near&&here&&deep()===below&&aim(q),
      !near&&(touched||k==='port')&&['Catch the express current',()=>travel(k,i,true),'fast','Straight to the steps'],
      ['Back to '+name(i),()=>chart(i),'back'],done
    ],name(i),below?'columns':'updraft',155);
  }
  function port(i){
    claim('seenPort',i);
    const next=i<limit(),s=state();
    panel(name(i),{label:'The landing steps beneath a small red flag.',paint:(a,n)=>A().portrait(a,'port',i,n,s)},
      [C().shores[i],next?'The next passage runs north towards '+name(i+1)+'.':''],[
      ['Go ashore',()=>S().land(i),'land'],
      next&&['Sail for '+name(i+1),()=>course(point('port',i+1)),'next'],
      ['Explore these waters',()=>chart(i),'here'],
      window.FarmSkySeaRace&&['The Umbrella Cup',()=>FarmSkySeaRace.open(i),'cup'],
      ['Look for a sparring partner',()=>S().battle(i),'battle'],
      ['Change the crew',()=>S().pick(),'crew'],done
    ],'Port '+(i+1)+' of 8','updraft',154);
  }
  function shell(i){
    panel('The hinge of the ocean',{label:'A shell opens on a tiny second sky.',paint:(a,n)=>A().portrait(a,'shell',i,n,state())},[
      'You put your ear against the shell. It’s raining in there. You can hear it hitting the other side of the sea.',
      have('animals',i)?'A familiar voice whistles through the hinge.':'A small engraving shows an umbrella being turned inside out.'
    ],[
      ['Turn the umbrella over',()=>{claim('shell',i);flip();},'dive','Sail among the stars underneath'],
      !have('animals',i)&&['Listen for the animal',()=>course(point('animal',i)),'animal'],
      chartRow,done
    ],'The bright pillars bring you back.','columns',150);
  }
  function returnUp(i){
    panel('Pillars in the rain',{label:'The upper surface seen from below.',paint:(a,n)=>A().portrait(a,'stairs',i,n,state())},
      ['The stair goes both ways. A drop of rain comes out of the top of it and falls a very long way up.'],[
        ['Rise to '+name(i),()=>{claim('stairs',i);flip();},'rise'],
        ['Find the constellation',()=>course(point('star',i)),'star'],chartRow,done
      ],'Under '+name(i),'columns',155);
  }
  function rail(i){
    claim('rail',i);
    const s=state(),lit=Array.from({length:limit()+1},(_,j)=>j).filter(j=>bit(s,'stars',j)&&j!==i);
    panel('The long current',{label:'A green pennant flying underwater.',paint:(a,n)=>A().portrait(a,'rail',i,n,s)},
      [lit.length?'The current carries the umbrella from one constellation to another.':
        'The current runs from star to star. You’ll need to light another sky for a longer ride.'],[
        ...lit.map(j=>[name(j),()=>travel('star',j,true),'jump'+j,C().animals[j].stars]),
        ['A closer light',()=>travel('star',i),'local'],['Rise here',()=>flip(),'rise'],chartRow,done
      ],'The deep current','columns',165);
  }
  function book(){
    const s=state(),p=progress(),max=limit();
    const area=current(),near=area.area===sea?Math.min(max,sector(area.player.y)):moored();
    panel('The underside of the chart',{label:'A little sky for every light that has come home.',paint:(a,n)=>A().album(a,n,s)},
      ['Eight things are floating away from their houses. Eight animals have come up out of the water to look for them.',
        (s.animals?'Calls '+p.animals+'  ·  ':'')+'Homes '+p.homes+'  ·  Stars '+p.stars+'  ·  Letters '+p.messages,
        p.sent?'Presents delivered · '+p.sent+' of 8':''
      ],[
        s.ending&&['The ninth landing',()=>C().ending(),'end'],
        s.ending&&['Walk down the street',()=>FarmSkyStreet.open(),'walk'],
        s.streetSong&&['Hear the street band',()=>FarmSkyStreet.music(),'music'],
        !s.ending&&p.stars===8&&p.homes===8&&['Put the lights together',()=>C().ending(),'end'],
        ...S().ports.map((v,i)=>i<=max&&[v,()=>entry(i),'page'+i,
          [bit(s,'animals',i)&&'call',bit(s,'houses',i)&&'house',bit(s,'stars',i)&&'star',bit(s,'letters',i)&&'letter'].filter(Boolean).join(' · ')||C().animals[i].hint]),
        p.lookouts&&['The other log',()=>FarmSkyGlass.gallery(near),'gallery',p.lookouts+' crew on watch'],
        Number.isInteger(s.friend)&&['Let the little one swim home',()=>{write({friend:null});book();},'release'],
        ['Current waters',()=>chart(near),'chart'],done
      ],'Light all eight skies and put the eight homes in order.','starfish',170);
  }
  function entry(i){
    const s=state(),p=C().animals[i],h=C().houses[i],met=bit(s,'animals',i),house=bit(s,'houses',i);
    const gift=(i+3)%8;
    panel(name(i),{label:met?p.name:h.name,paint:(a,n)=>A().portrait(a,met?'animal':'boat',i,n,s)},[
      met?p.after:p.hint,house?h.after:h.hint,
      bit(s,'letters',i)?'On the back of the letter · '+C().letters[i]:'',
      house&&!bit(s,'sent',i)?words[i]+' is on board for '+C().houses[gift].who+' at '+name(gift)+'.':''
    ],[
      met&&['Take a little '+p.small+' along',()=>{write({friend:i});quiet();},'friend'],
      ['Visit '+h.who,()=>course(point('boat',i)),'boat'],
      ['Find '+p.name,()=>course(point('animal',i)),'animal'],
      ['Follow the letter',()=>course(point('bottle',i)),'letter'],
      ['Under the sea',()=>course(point(deep()?'star':'shell',i)),'deep'],
      house&&!bit(s,'sent',i)&&gift<=limit()&&['Carry the present',()=>course(point('boat',gift)),'gift'],
      ['Other pages',book,'book'],done
    ],'Page '+(i+1),'starfish',150);
  }
  function use(t){
    if(t.id==='sea-chart')return chart();
    const [k,id]=String(t.id).split('-'),i=Number(id);
    if(!valid({k,i})||isDeep(k)!==deep())return;
    if(state().toward?.k===k&&state().toward.i===i)write({toward:null});
    if(k!=='port')claim('seen'+k,i);
    switch(k){
      case 'port':return port(i);
      case 'boat':return C().house(i);
      case 'animal':return C().animal(i);
      case 'bottle':return C().letter(i);
      case 'watch':return FarmSkyGlass.spot(i);
      case 'shell':return shell(i);
      case 'stairs':return returnUp(i);
      case 'star':return have('stars',i)?C().sky(i):C().stars(i);
      case 'street':return C().ending();
      case 'memory':return C().memory(i);
      case 'rail':return rail(i);
    }
  }
  FarmLife.register({'sea-chart':()=>chart(),'sea-album':book});
  return {make,start,use,locals:()=>[],phone:()=>chart(),chart,book,deep,summary:progress,
    point,state,write,have,claim,name,limit,panel,done,chartRow,travel,course,words,flip,lights};
})();
