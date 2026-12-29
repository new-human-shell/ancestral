/* Apartment doors go through the visit clock, even on a direct walk.
   The reciprocal address on the mat is for FarmGame's return position. */
'use strict';
window.FarmFlatWalk=(()=>{
  const S=FarmFlatStreet,L=FarmFlatLife,B=FarmFlatArt;
  const has=id=>L.doors.includes(id)||id.startsWith('flat-')&&L.valid(id.slice(5));
  const apt=id=>has(id)&&!L.doors.includes(id);
  const locals=id=>apt(id)&&L.own()?[L.person(id.slice(5))]:[];
  const lip=(x,y,w,h)=>({x:x-w/2,y:y-h,w,h});
  function make(id,t=FarmDay.time()){
    const n=L.doors.indexOf(id),hall=n>=0,k=id.slice(5);
    const w=hall?S.width(n):B.w,h=hall?S.height:B.h,m=w/2;
    const targets=[],blocks=[],seats=[];
    const gate=(id,label,to,x,y,dir,arrival,width,height)=>{
      targets.push({id,label,to,kind:'portal',x,y,dir,arrival,hitbox:lip(x,y+12,width,height)});
    };
    const look=(key,label,x,y,width,height,extra={})=>{
      targets.push({kind:'look',id:key,label,flatPort:id,x,y,hitbox:lip(x,y+5,width,height),...extra});
    };
    let name,spawn,bounds;
    if(hall){
      const [title,where,to]=L.courts[n];
      name=title;spawn={x:m,y:271};bounds={x:5,y:78,w:w-10,h:237};
      gate('exit',where,to,m,307,'down',spawn,96,37);
      gate('left',L.courts[(n+3)%4][0],L.court((n+3)%4),22,121,'left',{x:54,y:121},48,52);
      gate('right',L.courts[(n+1)%4][0],L.court((n+1)%4),w-22,121,'right',{x:w-54,y:121},48,52);
      look('notes','The note table',m,84,86,52);
      for(let x of [0,m+48])for(let y of [92,242])blocks.push({x,y:y-80,w:m-48,h:81,key:'rail'+x+y});
      for(let q of L.groups[n]){
        const {x,y}=S.xy(q);
        look('door-'+q,L.name(q)+' · '+L.light(q,t),x-11,y+8,44,69,
          {enter:true,to:L.floor(q),arrival:{x:x-11,y:y+24}});
        look('note-'+q,L.name(q)+' · Visiting note',x+26,y+8,30,47,{verb:'Read note'});
      }
    }else{
      const {obj,win,shelf,sofa,plant}=B.layout(k);
      function fixture(key,label,x,y,width,height,depth){
        look(key,label,x,y+3,width,height);
        blocks.push({key,...lip(x,y,width,depth)});
      }
      name=L.name(k)+' · '+L.rooms[k][0];spawn={x:m,y:186};
      bounds={x:13,y:110,w:w-26,h:120};
      fixture('object',L.rooms[k][2],obj,122,78,71,24);
      look('view','The view through the years',win,114,83,98);
      look('shelf','The bookshelf',shelf,114,67,84);
      fixture('sofa','Sit together',sofa,218,81,48,31);
      fixture('plant','A cutting for a neighbor',plant,212,39,57,22);
      gate('exit',L.courts[L.group(k)][0],L.court(L.group(k)),m,224,'down',spawn,93,39);
      if(L.own()){
        const dir=sofa<m?1:-1;
        seats.push({x:m-dir*47,y:157,face:'down',path:[{x:m-dir*47,y:157},{x:m+dir*46,y:146},{x:m+dir*50,y:162},{x:m-dir*47,y:157}]});
      }
    }
    const bg=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const paint=hall?S.paint(bg,n,t):B.paint(bg,k,t);
    return {name,w,h,spawn,bounds,paint,seats,targets,blocks,spots:{}};
  }
  function place(area,map){
    const n=L.courts.findIndex(q=>q[2]===area);
    if(n<0||!map||!L.own()||map.targets.some(q=>q.id==='upstairs-flat'))return;
    const pos=FarmSkyTown.locate(map);if(!pos)return;
    const {x,y,hitbox}=pos;
    // A stair in the middle of a square needs a deliberate tap or A.
    // Omitting the edge direction lets a walker pass without taking it.
    map.targets.push({kind:'portal',id:'upstairs-flat',label:L.courts[n][0],
      to:L.court(n),arrival:{x,y},x,y,hitbox:{...hitbox,y:y-46,h:48}});
    const base=map.paint;let a;
    map.paint=function(d,p,clock,time,sprites,player){
      base.call(this,d,p,clock,time,sprites,player);
      if(!a||a.d!==d)a=FarmPlacesArt.kit(d.canvas);
      sprites.push({y:y-2,draw:()=>S.stairs(a,x,y,n)});
    };
  }
  function use(t){
    const id=t.flatPort,key=t.id,D=FarmFlatDoor;
    if(!L.own()||L.current()!==id)return;
    if(key==='notes')return D.directory(L.hall());
    if(key.startsWith('door-'))return L.visit(key.slice(5),{direct:true});
    if(key.startsWith('note-'))return D.door(key.slice(5));
    const k=L.room();
    if(!L.valid(k))return;
    if(!L.inside(k))return D.door(k);
    if(key==='object')return D.object(k);
    if(key==='view')return D.years(k,L.age());
    if(key==='shelf')return D.shelf(k);
    if(key==='sofa')return D.sit(k);
    if(key==='plant')return FarmFlatParcel.plant(k);
  }
  function meet(p){
    if(L.own()&&L.valid(p.flatPort)&&L.current()===L.floor(p.flatPort))FarmFlatDoor.visit(p.flatPort);
  }
  return {has,make,locals,place,use,meet};
})();
