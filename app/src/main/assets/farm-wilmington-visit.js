/* A snapshot of this visit, held only by the open game. The regular
   household cast, routes, saves and time-travel scenes stay independent. */
'use strict';
window.FarmWilmingtonVisit=(()=>{
  const scene={
    mei:{x:487,y:209,face:'right',draw:sofa},
    mark:{x:487,y:258,face:'right',draw:dinner,clothes:{shirt:3,shirtColor:'#19191f',pantsColor:'#4f6882'}},
    ramya:{x:508,y:169,face:'down',clothes:{seated:true}},
    luna:{x:517,y:233,face:'right',clothes:{shirtColor:'#c68239'}},
    susie:{x:585,y:231,face:'left',draw:reach}
  };
  const present=new Map();
  const staying=a=>a.rest===Infinity&&!a.walking&&!a.carried&&!a.trip&&!a.bed&&!a.task&&
    a.x===a.anchor.x&&a.y===a.anchor.y;
  function prepare(actors,t,passable){
    if(t.preview||t.recording||!t.liveHoliday||!FarmTowns.vacation(t)||FarmYears.age()!==3||
       FarmWorld.instant()<Date.UTC(2026,11,30,5)||t.bedtime)return;
    for(const [role,spot] of Object.entries(scene)){
      // A room rebuild may keep a seated guest, but never call one back.
      const a=actors.find(a=>a.role===role),old=present.get(role);
      if(present.has(role)&&(!old||!staying(old)||old.id!==a?.id)){present.set(role,null);continue;}
      if(!a||a.online||a.carried||a.bed||a.asleep||a.trip||a.task||a.anchor.fixed||
          !passable(spot.x,spot.y,a)){
        if(old)present.set(role,null);
        continue;
      }
      const {x,y,face,draw,clothes}=spot;
      const person=clothes?{...a.person,streetTint:'#visit',appearance:{...a.person.appearance,...clothes}}:a.person;
      const pose={person,draw};
      Object.assign(a,{x,y,face,rest:Infinity,anchor:{x,y,face,fixed:true,still:who=>staying(who)&&pose}});
      present.set(role,a);
    }
  }
  // Bend at the hip, retaining each guest's actual jeans and shoes.
  function sofa(d,p,src,x,y){
    p.ellipse(x+2,y-1,10,2,'#231c364d');
    d.drawImage(src,0,26,24,6,x-4,y-6,24,6);
    d.drawImage(src,0,25,24,7,x-7,y-5,24,7);
    d.drawImage(src,10,25,4,3,x-3,y-6,10,3);
    d.drawImage(src,0,0,24,24,x-13,y-28,24,24);
  }
  function dinner(d,p,src,x,y,clock){
    sofa(d,p,src,x,y);
    const {ellipse:e,rect:r}=p;
    e(x+8,y-6,8,3,'#302538');e(x+8,y-7,8,3,'#aabb66');e(x+8,y-7,6,2,'#fff5ce');
    r(x+5,y-10,5,3,'#9e5130');r(x+5,y-10,3,1,'#f4ab55');
    r(x+10,y-9,3,2,'#568749');r(x+9,y-8,2,1,'#efba42');
    const lift=clock%6>4;
    r(x+2,y-8,4,3,'#24212e');r(x+4,y-(lift?10:8),3,3,'#e4a07b');
    if(lift){r(x+5,y-13,1,4,'#dfebea');r(x+4,y-14,3,2,'#e09850');}
  }
  function reach(d,p,src,x,y){
    p.ellipse(x,y+1,7,2,'#27182f55');
    // Susie is leaning in from the right edge of the coffee table.
    d.drawImage(src,0,0,24,15,x-18,y-29,24,15);
    for(let i=0;i<6;i++)d.drawImage(src,0,15+i*2,24,2,x-17+i,y-14+i*2,24,2);
    d.drawImage(src,0,27,24,5,x-12,y-4,24,5);
    p.rect(x-15,y-8,10,3,'#9d5944');p.rect(x-16,y-8,10,2,'#efbb8e');
    p.rect(x-17,y-9,4,2,'#ffd2a0');
  }
  return {prepare};
})();
