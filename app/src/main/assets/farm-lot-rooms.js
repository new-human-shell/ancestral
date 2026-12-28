/* Three ordinary walkable locations. Shops occupy the same footprint
   as their empty foundations so a rearrangement never strands a player. */
'use strict';
window.FarmLotRooms=(()=>{
  const G=FarmLotGoods,B=FarmLotBuild,H=FarmLotFolk,A=FarmLotArt,P=FarmLotPaint;
  const has=k=>G.areas.includes(k);
  const locals=id=>id==='lot-market'&&B.started()?H.shift(B.state().day).map(k=>{
    const {name,sex,appearance,age}=FarmSkyHands.actor(k);
    return {id:'lot:'+k,name,sex,appearance,age,lotPort:k};
  }):[];
  function make(id,t=FarmDay.time()){
    const room=G.areas.indexOf(id),q=B.state(),night=q.dusk??t.night;
    const [w,h]=[[A.w,A.h],[362,236],[432,256]][room];
    const blocks=[],seats=[],targets=[];
    const rect=(x,y,w,h)=>({x:x-w/2,y:y-h,w,h});
    const gate=(id,label,to,x,y,dir,ax,ay,w=68,h=38)=>{
      targets.push({kind:'portal',id,to,label,x,y,dir,arrival:{x:ax,y:ay},hitbox:rect(x,y+15,w,h)});
    };
    const look=(key,label,x,y,width,height)=>{
      targets.push({kind:'look',id:key,x,y,label,lotPort:id,hitbox:rect(x,y+9,width,height)});
    };
    const block=(key,x,y,w,h)=>blocks.push({key,...rect(x,y,w,h)});
    let spawn,bounds;
    if(room===0){
      bounds={x:10,y:28,w:w-20,h:416};spawn={x:295,y:421};
      gate('exit','Station Row','row-square',295,442,'down',295,421);
      gate('office',G.places[1],G.areas[1],295,31,'up',295,52,81,40);
      gate('landing',G.places[2],G.areas[2],573,235,'right',541,235,44,53);
      for(let i=0;i<20;i++){
        const {x,y}=A.xy(i),b=q.sites[i];
        block('lot'+i,x,y,73,35);
        look('lot'+i,G.ground(i)+' · '+(b?G.name(b.type):'Build here'),x,y+7,83,71);
      }
      look('paper','The Early Edition',174,437,58,33);
      look('bell','Ring the bell',396,437,45,32);
      for(let i=0;i<5;i++){
        let x=A.xy(i).x+8,y=48+94*((i+q.day)%4);
        const path=[{x,y},{x:x+32,y},{x:x-32,y},{x,y}];
        seats.push({x,y,path,face:'down'});
      }
    }else if(room===1){
      bounds={x:9,y:112,w:w-18,h:115};spawn={x:181,y:197};
      gate('exit','The market',G.areas[0],181,221,'down',181,195);
      look('ads','The want ads',52,129,83,62);
      look('wall','Left at the station',181,114,155,107);
      look('projects','The station fence',312,129,83,64);
      look('bell','Ring the bell',301,211,50,54);
      look('paper','The Early Edition',55,213,57,57);
      for(let x of [52,312])block('counter'+x,x,124,84,24);
      block('news',55,209,47,24);block('bell',300,207,28,16);
    }else{
      bounds={x:8,y:167,w:w-16,h:82};spawn={x:216,y:214};
      gate('exit','The market',G.areas[0],216,241,'down',216,213);
      for(let [k,x,label] of [['trade',75,'The supply boat'],['park',171,'The other bank'],['lights',265,'Lights on the water'],['fair',352,'The river fair']]){
        look(k,label,x,188,68,56);
      }
      for(let x of [75,352])block('counter'+x,x,180,48,24);
    }
    return {name:room?G.places[room]:q.title,w,h,spawn,bounds,seats,targets,blocks,spots:{},paint:P.paint(room,w,h,q,night)};
  }
  function use(t){
    if(!B.own()||t.lotPort!==B.current())return;
    const U=FarmLotPlan,k=t.id;
    if(!B.started())return U.start();
    if(/^lot\d+$/.test(k)){
      const i=Number(k.slice(3));
      return B.site(i)?U.manage(i):U.catalog(i);
    }
    const actions={paper:FarmLotPaper.read,bell:FarmLotDay.forecast,ads:FarmLotLetters.ads,wall:FarmLotLetters.wall,
      projects:FarmLotLetters.projects,trade:FarmLotTrade.stock,park:FarmLotFair.park,lights:FarmLotNight.start,fair:FarmLotFair.start};
    (actions[k]||U.home)();
  }
  function meet(p){
    if(B.current()==='lot-market'&&B.own()&&H.has(p.lotPort))FarmLotLetters.ask(p.lotPort);
  }
  function place(area,map){
    if(area!=='row-square'||!B.own()||!map||map.targets.some(t=>t.id==='market-lot'))return;
    const pt=FarmSkyTown.locate(map);if(!pt)return;
    const {x,y,hitbox}=pt;
    map.targets.push({kind:'portal',id:'market-lot',to:G.areas[0],label:G.places[0],x,y,arrival:{x,y},hitbox});
    const base=map.paint;let a;
    map.paint=function(d,p,clock,time,sprites,player){
      base.call(this,d,p,clock,time,sprites,player);
      a??=FarmPlacesArt.kit(d.canvas);
      sprites.push({y:y-2,draw:()=>{
        a.e(x,y,14,3,A.C.shadow);
        for(let v of [-12,9])a.box(x+v,y-27,4,27,A.C.wood,A.C.edge,A.C.sand);
        FarmLotShops.awning(a,x-14,y-33,28,A.roofs[0]);A.board(a,x,y-21,'LOT',A.C.teal);
      }});
    };
  }
  return {has,locals,make,use,meet,place};
})();
