/* Walkable landings, upstairs rooms, and the underside of the wharf.
   Going ashore never marks a chapter complete on its own. */
'use strict';
window.FarmSkyDocks=(()=>{
  const S=FarmSky,H=FarmSkyHands,T=()=>FarmSkyTale;
  const w=528,h=300;
  const parse=id=>[id.slice(4,-1),Number(id.slice(-1))];
  const box=(x,y,w,h)=>({x:x-w/2,y:y-h,w,h});
  const id=(kind,n)=>'sky-'+kind+n;
  const steps=['The roofs below','Through the bell','Under the screen','Down the roots','Below the desks',
    'Beneath the bobbins','On the keel','Under the salt'];
  const ledge=['Put a thumb on the needle','Listen through the wall','Behind the booth','A cup of mint',
    'The satchel hook','Out over the houses','Through the skylight','The white doorstep'];
  const lower=(k,i)=>[60+i*102,139+[0,-12,1,-9,5][i]];
  const memory=n=>H.byPort(n).filter(k=>!S.crew().includes(k));
  function people(kind,n){
    const m=memory(n);
    const j=kind==='dock'?[m[0]]:kind==='upper'?m.slice(1,3):m.slice(3,5);
    return [...S.crew().slice(1),...j].filter(Boolean);
  }
  function locals(area){
    return people(...parse(area)).map(k=>{
      const {name,age,appearance,sex}=S.actor(k);
      return {id:'sky:'+k,name,age,appearance,sex,skyPort:k};
    });
  }
  function make(area){
    const [kind,n]=parse(area),above=kind==='upper',main=kind==='dock',deep=kind==='deep';
    const name=above?T().doors[n]:deep?steps[n]:S.ports[n];
    const targets=[],blocks=[];
    function gate(key,to,label,dir,x,y,ax,ay,width,height){
      targets.push({kind:'portal',id:key,to,label,dir,x,y,arrival:{x:ax,y:ay},hitbox:box(x,dir==='down'?y+14:y+5,width,height)});
    }
    function look(key,label,x,y,width,height,solid=true){
      if(solid)blocks.push({...box(x,y,width,12),key});
      targets.push({kind:'look',id:key,label,x,y:y+5,hitbox:box(x,y+2,width,height),skyPort:area});
    }
    if(main){
      gate('upper',id('upper',n),T().doors[n],'up',264,132,264,161,90,102);
      gate('deep',id('deep',n),steps[n],'right',504,202,472,200,42,59);
      gate('exit','sky-sea','Back to the umbrella','down',264,264,264,216,85,62);
      look('light','The crossing · '+FarmSkyWake.maps[n].name,75,143,78,82);
      look('book','The ship’s log',444,142,76,71);
      look('bunk','Listen to the crew',73,239,72,47);
      look('run','Read the water',425,242,83,42);
    }else{
      gate('exit',S.dock(n),S.ports[n],'down',264,264,264,220,86,46);
      if(above){
        for(let j=0;j<3;j++)look('work'+j,FarmSkyLoft.label(n,j),[75,264,453][j],[143,133,142][j],j===1?122:89,88);
        look('post',ledge[n],92,243,99,51);
        look('journal','What the room remembers',435,243,103,48);
      }else{
        H.byPort(n).forEach((k,i)=>look('item-'+k,H.stories[k][2],...lower(k,i),68,73));
        look('brass','Listen to the timbers',109,244,92,48);
        look('box','A box of names',419,244,90,48);
      }
    }
    const coords=[[171,185],[355,181],[206,229],[314,228]];
    const seats=people(kind,n).map((k,j)=>{
      const [x,y]=coords[j],d=j%2?-1:1;
      return {x,y,face:d===1?'right':'left',path:[{x,y},{x:x+20*d,y:y-10},{x:x+12*d,y:y+5},{x,y}]};
    });
    const bg=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const paint=FarmSkyDocksArt.paint(bg,kind,n);
    function drawSelf(d,p,actor){
      const pose=actor.walking?1+Math.floor(actor.stride/6)%4:0;
      S.person(FarmPlacesArt.kit(d.canvas),S.crew()[0],Math.round(actor.x),Math.round(actor.y),actor.face||'down',pose);
      return true;
    }
    return {name,w,h,targets,blocks,seats,spots:{},spawn:{x:264,y:216},bounds:{x:10,y:123,w:508,h:151},paint,drawSelf};
  }
  function use(t){
    const [kind,n]=parse(t.skyPort),key=t.id;
    if(n>S.furthest())return S.log();
    if(t.skyPort!==S.area())return;
    if(S.port()!==n)S.update({port:n});
    if(key==='light')return T().next(n);
    if(key==='book')return S.log();
    if(key==='bunk')return FarmSkyCrew.together(S.log);
    if(key==='run')return T().arrive(n);
    if(kind==='upper')return FarmSkyLoft.use(n,key);
    if(key==='brass')return FarmSkyLoft.below(n);
    if(key==='box')return FarmSkyCrew.lost(n);
    if(key.startsWith('item-'))return FarmSkyCrew.find(key.slice(5));
  }
  return {make,use,locals,parse,lower,steps,ledge};
})();
