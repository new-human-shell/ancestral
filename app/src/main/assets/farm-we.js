/* Pixel versions of the two press marks on the Book of We masthead.
   山 and 三 are separate strokes. The lower corner of LD is left open. */
'use strict';
window.FarmWeMarks=(()=>{
  function mark(p,x,y,size,color,we){
    const ink=color||'#fff9db';
    const px=n=>Math.round(n*size/24),stroke=(u,v,w,h)=>
      p.rect(x+px(u),y+px(v),Math.max(1,px(u+w)-px(u)),Math.max(1,px(v+h)-px(v)),ink);
    if(!color)p.rect(x,y,size,size,we?'#19191b':'#111116');
    if(we){
      stroke(1,10,1.5,7);stroke(5,6,1.5,11);stroke(10,10,1.5,7);stroke(1,16,10,1.5);
      stroke(14,8,8.5,1.5);stroke(15,12,6,1.5);stroke(13,16,10,1.5);
    }else{
      stroke(5,3,2,18);stroke(5,19,10,2);stroke(9,3,10,2);stroke(17,3,2,18);
    }
  }
  return {we:(p,x,y,s,c)=>mark(p,x,y,s,c,true),ld:(p,x,y,s,c)=>mark(p,x,y,s,c,false)};
})();
window.FarmWeRegion={
  has:id=>id.startsWith('we-')&&!!window.FarmWeDoors?.door(id.slice(3)),
  make:(id,t)=>FarmWeHall.make(id.slice(3),t,FarmWeDoors.door(id.slice(3))),
  locals:(id,t,local)=>FarmWeHall.locals(id.slice(3),t,local),
  meet:(person,t)=>FarmWeHall.meet(person,t),
  use:(obj,t)=>FarmWeHall.use(obj,t)
};
// An edition is chosen in the reading room. Only the explicit "real world"
// action leaves the game and only these publisher links are allowed.
window.FarmWeExternal=url=>{
  if(!/^https:\/\/www\.amazon\.com\/dp\/(?:B0HNQ23QKT|B0HNTRXTLP|B0HNR3B4MB|B0HVR5ZZS4|B0HVQT2XPZ|0465053734)$/.test(url)&&
    url!=='https://ld0.org/order?book=samuel')return;
  if(window.AncestralNative?.openBook)AncestralNative.openBook(url);
  else window.open(url,'_blank','noopener,noreferrer');
};
// An actual book is a second, small tap area. The larger monitor or chair
// still opens the old computer, including while the reader is sitting down.
window.FarmDeskCopies=(()=>{
  function copy(room,t,time){
    if(t.kind==='work'){
      if(room==='bbq')return [t.x+15,175];
      if(room==='panera'||room==='ihop')return [195,t.y-3];
    }
    if(t.kind!=='look')return;
    if(room==='parents-up'&&t.id==='tiny-laptop')return [174,50];
    if(room==='upstairs'&&/^desk-\d+$/.test(t.id))return [t.x+18,53];
    if(room==='jing-flat'&&t.id==='arch')return [87,85];
    if(room==='hyderabad-home'&&t.id==='computer')return [265,150];
    if(room==='escondido-house'&&t.id==='keyboard')return [t.x+25,t.y-33];
    if(['parentsPC','notebook','chart','remote'].includes(t.id)&&
        /^(newyork|waterloo|losangeles|seattle)-home$/.test(room)){
      if(room!=='newyork-home'||time.year>=1994)return [33,72];
    }
    if(/^computer-\d+$/.test(t.id)&&room==='cep-room')return [t.x+15,t.y-12];
    if(room==='trading'&&t.id==='ticker'||room==='exchange-office'&&['archive','terminal'].includes(t.id))return [t.x+26,t.y-29];
    if(room==='campus-class'&&t.id==='plan'||room==='campus-meeting'&&t.id==='whiteboard'||
       room==='santabarbara'&&t.id==='whiteboard'||room==='ualberta-cab'&&t.id==='math'||
       room.startsWith('boone-')&&t.id==='desk')return [t.x+16,t.y-19,'math'];
  }
  function place(room,map,time){
    if(!room||room.startsWith('we-')||map.targets.some(t=>t.deskBook))return;
    const copies=[];
    for(const t of map.targets){
      const spot=copy(room,t,time);
      if(!spot)continue;
      const [x,y,key='sudocode']=spot;
      copies.push({kind:'look',id:'book-'+t.id,deskBook:key,label:key==='math'?'Burn Math Class':'Sudocode',
        x:t.x,y:t.y,hitbox:{x:x-9,y:y-7,w:18,h:14}});
    }
    if(!copies.length)return;
    map.targets.push(...copies);
    const paint=map.paint;
    map.paint=function(d,p,...args){
      paint.call(this,d,p,...args);
      for(const t of copies)FarmWeBooks.draw(p,t.hitbox.x+9,t.hitbox.y+7,t.deskBook);
    };
  }
  function tap(map,p){
    return map?.targets.find(({deskBook,hitbox:b})=>deskBook&&p.x>=b.x&&p.x<b.x+b.w&&p.y>=b.y&&p.y<b.y+b.h);
  }
  return {place,tap};
})();
