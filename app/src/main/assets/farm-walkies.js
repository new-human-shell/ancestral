/* Ramya's short walks stay on the street outside the house she is visiting.
   Keep the cap on the walking sprite, never on her saved contact card. */
'use strict';
window.FarmWalkies=(()=>{
  const local=t=>FarmTowns.vacation(t)?'neighbor-street':'outside';
  const loops={
    outside:[[26,136],[87,136],[124,146],[91,151],[52,170],[31,190],[13,176],[13,146]],
    'neighbor-street':[[393,148],[342,146],[256,147],[240,165],[326,172],[424,169],[478,152],[425,147]]
  };
  const lines={
    outside:[
      'Walkies! Come on. If we get to the pond quietly we can see the turtles before they slide in.',
      'I told myself I’d only go as far as the well. Now I want to see what’s on the other side of the pond.',
      'The sun gets right in my eyes coming back up the lane. Good thing I remembered my cap.'
    ],
    'neighbor-street':[
      'Walkies! Past Gage and Campbell’s, then back by Nash and Taylor’s. You coming?',
      'I can hear somebody practicing piano all the way down the block. Let’s do another lap.',
      'The porch lights are coming on. That one’s Mark and Susie’s. I can see the Christmas tree from here.'
    ],
    cowboys:[
      'I’m getting a few sets in before dinner. Want to work out with me?',
      'I put a song on and tried to row to the beat. I should’ve picked a slower song.'
    ]
  };
  const eligible=t=>FarmLife.household&&!FarmLife.visiting&&!t.recording&&!t.lightsOut&&
    !FarmYears.future()&&(!t.preview||FarmFamilyHistory.residence('ramya',t)==='');
  function schedule(t){
    const m=t.minutes;
    if(!eligible(t))return '';
    if(m>=690&&m<710||m>=1050&&m<1070)return local(t);
    if(m>=900&&m<960&&[1,3,5].includes(t.dayOfWeek)&&!FarmTowns.vacation(t))return 'cowboys';
    return '';
  }
  function cap(person){
    const hatColor=FarmRamyaApp.capColor();
    return {...person,id:person.id+':walkies:'+hatColor,appearance:{
      ...(person.appearance||AvatarMaker.namedPreset('ramya','Female')),hat:2,hatColor
    }};
  }
  function place({area,model,time,actors,makeActor,passable}){
    if(!Object.hasOwn(loops,area)||schedule(time)!==area||FarmLife.role==='ramya'||actors.some(a=>a.role==='ramya'))return;
    const home=model.houses.filter(h=>FarmDay.homeKind(h,model.profile)==='rabbit');
    const ramya=FarmDay.cast(home.flatMap(h=>h.residents)).ramya;
    if(!ramya)return;
    const path=loops[area].map(([x,y])=>({x,y}));
    const actor=makeActor(ramya,{...path[0],path},actors.length,'ramya');
    const start=path.findIndex(p=>passable(p.x,p.y,actor));
    if(start<0)return;
    Object.assign(actor,path[start],{nextStop:(start+1)%path.length,person:cap(FarmYears.visual(ramya,'ramya')),
      walkies:area,rest:0,speed:22});
    actors.push(actor);
  }
  function talk(actor,t){
    if(actor.online||actor.role!=='ramya')return false;
    const stop=actor.walkies||(schedule(t)==='cowboys'&&FarmGame.inspect().area==='cowboys'?'cowboys':'');
    if(!stop)return false;
    const choices=lines[stop],i=actor.walkLine??(t.minutes>=1050?choices.length-1:0);
    actor.walkLine=(i+1)%choices.length;
    if(actor.walkies)actor.rest=1.3;
    FarmDay.showText(actor.person.name,choices[i]);
    return true;
  }
  // As Ramya, take a walk whenever you like, using the actual front door.
  let manual=null;
  const stamp=t=>Date.UTC(t.year,t.month,t.day)/60000+t.minutes;
  function wearing(t){
    if(manual?.profile===FarmLife.profile&&stamp(t)>=manual.from&&stamp(t)<manual.from+20)return manual.on;
    return schedule(t)===local(t);
  }
  function outfit(person,area,t){
    return FarmLife.role==='ramya'&&Object.hasOwn(loops,area)&&eligible(t)&&area===local(t)&&wearing(t)?cap(person):person;
  }
  function button(data,t){
    if(data.role!=='ramya'||!eligible(t)||data.time.lightsOut)return '';
    const street=local(t),area=data.area||data.scene;
    if(area!==street&&area!==(street==='outside'?'rabbit':'parents'))return '';
    return '<button type="button" class="btn small" id="life-walkies">'+
      (area===street&&wearing(t)?'End walkies · Take off my cap':'Walkies · Put on my baseball cap')+'</button>';
  }
  function start(){
    const t=FarmDay.time(),data=FarmGame.inspect();
    if(!button(data,t))return;
    const street=local(t),outside=(data.area||data.scene)===street;
    const on=!outside||!wearing(t),now=stamp(t);
    const began=manual?.on&&manual.profile===FarmLife.profile&&manual.from<=now&&manual.from+20>now?
      manual.from:now-t.minutes+(t.minutes>=1050?1050:690);
    manual={profile:FarmLife.profile,from:now,on};
    closeModal();
    if(!outside)return FarmGame.walkTo({kind:'portal',id:street==='outside'?'exit':'side-street'});
    if(on)return FarmGame.note('Walkies! A little lap around the block.',4);
    const minutes=Math.max(1,now-began);
    FarmPage.scene('Back from walkies','Cap off. Time for a drink of water. Count this walk in today’s log?',[
      ['Add '+minutes+(minutes===1?' minute':' minutes'),()=>{
        if(FarmRamyaApp.log('walk',minutes,true)){closeModal();FarmGame.note('Saved in Walkies.',4);}
      },'walkies-log'],
      ['Edit the time',()=>FarmRamyaApp.open(),'walkies-edit'],
      ['Skip',()=>closeModal(),'walkies-skip']
    ]);
  }
  return {schedule,place,talk,outfit,button,start};
})();
