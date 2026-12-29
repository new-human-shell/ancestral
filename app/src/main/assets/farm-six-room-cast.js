/* Before the cartridge takes over, use the very same people as the farm.
   Capture the current household once per visit, never patch its appearances. */
'use strict';
window.FarmSixRoomCast=(()=>{
  const ages={jason:39,jarrod:39,cindy:64,ramya:36,mei:36,luna:3};
  function person(id){
    if(id==='jarrod'||id==='cindy'){
      const room=id==='jarrod'?'neighbor-jarrod-up':'neighbor-jarrod';
      const local=window.FarmElsewhere?.locals?.(room,window.FarmDay?.time?.())
        ?.find(p=>p.id==='past:neighbor-'+id);
      if(local)return local;
      if(id==='cindy')return {sex:'Female',age:64,avatar:1,appearance:{...AvatarMaker.preset(1,'Female',4),
        hair:17,hairColor:'#694433',glasses:0,hat:0,skin:'#efb890',shirt:11,shirtColor:'#598780',
        pantsColor:'#574658',eyes:'#534233'}};
      return {sex:'Male',age:39,avatar:2,appearance:{...AvatarMaker.preset(2,'Male'),...window.FarmStudents?.friends?.jarrod}};
    }
    const sex=id==='jason'?'Male':'Female';
    return (id==='jason'&&window.FarmLife?.profile)||window.FarmLife?.storyActor?.(id)||
      window.Homestead?.actor?.(id)||{sex,age:ages[id],appearance:AvatarMaker.namedPreset(id,sex)};
  }
  function sandwich(d,x,y,face){
    // Toasted bun, two sesame seeds, lettuce and crisp chicken in a paper sleeve.
    x+=face==='left'?-8:face==='right'?8:face==='up'?9:-6;
    const r=(a,b,w,h,c)=>{d.fillStyle=c;d.fillRect(x+a,y+b,w,h);};
    const edge='#3f1d26',bun='#eba54c',cream='#fff4bf';
    r(-5,-5,10,7,edge);r(-3,-6,6,9,edge);
    r(-3,-5,6,3,bun);r(-4,-4,8,2,bun);r(-2,-5,1,1,cream);r(1,-4,1,1,cream);
    r(-5,-2,9,1,'#9bd24c');r(-4,-1,9,2,'#b6531e');r(-3,-1,3,1,'#ffdc82');
    r(1,0,3,1,'#ffb444');r(-4,1,8,1,bun);r(-5,0,3,2,cream);r(-4,2,7,1,'#e2c3ad');
  }
  function frog(d,x,y,rear){
    const r=(a,b,w,h,c)=>{d.fillStyle=c;d.fillRect(x+a,y+b,w,h);};
    const rim='#18373b',leaf='#509343',light='#acd851';
    r(-6,-1,12,5,rim);r(-5,-1,10,4,leaf);r(-3,0,6,2,light);
    for(const i of [-5,2]){
      r(i-1,-3,5,5,rim);r(i,-4,3,6,rim);r(i,-3,3,5,light);
      if(!rear){r(i,-2,3,3,'#fff8d3');r(i+1,-1,1,2,rim);}
    }
    for(const i of [-7,5]){r(i,2,2,7,rim);r(i,2,1,6,leaf);}
  }
  function create(){
    const people=new Map();
    function member(id){
      if(!people.has(id)){
        const actor=person(id),legacy=Number(actor.avatar)||0;
        const age=(typeof currentAge==='function'?currentAge(actor):actor.age)??ages[id];
        const look=typeof appearanceFor==='function'?appearanceFor(actor):actor.appearance;
        const body=FarmSprites.create(look,legacy,age,false,actor.whorl);
        const card=AvatarMaker.worldSprite(look,legacy,age);
        people.set(id,{body,card,top:look.pendant==='chai'?2:0});
      }
      return people.get(id);
    }
    function draw(d,id,x,y,t=0,opt={}){
      if(!Object.hasOwn(ages,id))return FarmSixArt.draw(d,id,x,y,t,opt);
      const {body}=member(id),face=opt.face||'down',pose=opt.pose;
      const walk=pose==='walk'?1+Math.floor(t*10)%4:0;
      const cough=pose==='cough'&&Math.sin(t*20)>0;
      const bob=(pose==='talk'&&Math.sin(t*10)>.55?-1:0)+(cough?1:0);
      x=Math.round(x);y=Math.round(y);
      d.save();d.imageSmoothingEnabled=false;
      d.fillStyle='#22153759';d.fillRect(x-6,y-1,12,3);
      d.drawImage(body.frame(face,walk),x-12,y-31+bob,24,32);
      if(opt.sandwich)sandwich(d,x,y-10+bob-(walk&&walk%2===0?1:0),face);
      if(id==='luna'&&(opt.look==='quest'||opt.look==='frog'))
        frog(d,x,y-29+body.headOffset+bob-(walk&&walk%2===0?1:0),face==='up');
      if(cough){
        const k=face==='left'?-1:1;
        d.fillStyle='#fcf6e1';d.fillRect(x+k*9,y-20,2,1);d.fillRect(x+k*12,y-22,1,1);
      }
      d.restore();
    }
    function portrait(d,id,x,y,t=0,opt={}){
      if(!Object.hasOwn(ages,id))return FarmSixArt.portrait(d,id,x,y,t,opt);
      const {card,top}=member(id);
      d.save();d.imageSmoothingEnabled=false;
      d.drawImage(card,4,top,40,40,x,y,48,48);
      if(id==='luna'&&(opt.look==='quest'||opt.look==='frog')){
        d.translate(x+24,y+23);d.scale(2,2);frog(d,0,0,false);
      }
      d.restore();
    }
    return {draw,portrait};
  }
  return {create};
})();
