/* Ramya takes the long way home. The house, the clock, the phone and the
   street all use the same itinerary. Her cap stays off the saved contact. */
'use strict';
window.FarmWalkies=(()=>{
  const local=t=>FarmTowns.vacation(t)?'neighbor-street':'outside';
  const loops={
    outside:[[26,136],[87,136],[124,146],[91,151],[52,170],[31,190],[13,176],[13,146]],
    'neighbor-street':[[393,148],[342,146],[256,147],[240,165],[326,172],[424,169],[478,152],[425,147]],
    'food-row':[[217,186],[126,181],[78,156],[130,140],[260,131],[418,141],[444,178],[344,194]],
    'food-downtown':[[551,184],[402,170],[323,187],[237,176],[120,172],[83,213],[260,234],[411,221],[528,239]],
    'food-riverwalk':[[286,222],[323,210],[370,212],[392,227],[365,239],[282,236],[244,222],[253,208]],
    town:[[90,137],[155,132],[243,145],[369,134],[528,145],[586,132],[724,144],[928,135],
      [970,164],[830,185],[634,174],[495,187],[355,176],[229,181],[113,175],[54,161]]
  };
  const walking=place=>Object.hasOwn(loops,place);
  const whereabouts={
    outside:'by the pond in Pflugerville',
    town:'on Main Street in Pflugerville',
    'neighbor-street':'on the side street',
    'food-row':'on Food Row',
    'food-downtown':'on Market Street in downtown Wilmington',
    'food-riverwalk':'on the Cape Fear Riverwalk',
    cowboys:'at Cowboys Fit'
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
    'food-row':[
      'Bun, I said meet me at Food. I’m starting to see the problem.',
      'I was going to walk until I got thirsty. There’s sweet tea every thirty steps.',
      'I’m getting tea for the walk back. You want one?'
    ],
    'food-downtown':[
      'That bookshop had a little stack of maps by the door. Come see where the river used to be.',
      'I think if we walk fast we can get to the water before the light changes.',
      'I’ve done this block twice. Every time I pass that window I find another book I want.'
    ],
    'food-riverwalk':[
      'See the reflection of the ship? Watch it when that little boat goes by.',
      'Every time I turn around, the wind gets under the brim of my cap. Try it.',
      'I keep walking back to these same two boards. They go da-DUM when you step on them.'
    ],
    town:[
      'I walked all the way to Cowboys Fit. The app says I still need to warm up.',
      'One lap from the bakery to the gym and back. You can pick which end we stop at.',
      'Every time I pass the bus I check if the little paper dinosaur’s still in the window.'
    ],
    cowboys:[
      'I’m getting a few sets in before dinner. Want to work out with me?',
      'I put a song on and tried to row to the beat. I should’ve picked a slower song.'
    ]
  };
  const eligible=t=>(!t.returnTrip||FarmReturnTrip.atHome(t.returnTrip))&&!t.pineValley&&FarmLife.household&&!FarmLife.visiting&&!t.recording&&!t.lightsOut&&
    !FarmYears.future()&&FarmFamilyHistory.residence('ramya',t)==='';
  // Extra departures fall on the clock's half-hour ticks. Leave breakfast,
  // the café shift, the closet visits and the workout itself undisturbed.
  // Record a connected walk as one session even when the street changes.
  function outing(t){
    if(!eligible(t))return;
    const m=t.minutes;
    if(m>=690&&m<710)return {from:690,until:710,place:local(t)};
    if(FarmTowns.vacation(t)){
      if(m>=570&&m<600)return {from:570,until:600,place:'neighbor-street'};
      if(m>=930&&m<1070)return {from:930,until:1070,
        place:m<960?'food-downtown':m<1020?'food-riverwalk':m<1050?'food-row':'neighbor-street'};
    }else{
      const late=[3,6].includes(t.dayOfWeek);
      if(m>=810&&m<(late?840:870))return {from:810,until:late?840:870,place:m<840?'outside':'town'};
      if(late&&m>=870&&m<900)return {from:870,until:900,place:'town'};
      if(m>=900&&m<960&&[1,3,5].includes(t.dayOfWeek))return {from:900,until:960,place:'cowboys'};
      if(m>=990&&m<1020)return {from:990,until:1020,place:'town'};
      if(m>=1050&&m<1070)return {from:1050,until:1070,place:'outside'};
    }
  }
  const schedule=t=>outing(t)?.place||'';
  function cap(person){
    const hatColor=FarmRamyaApp.capColor();
    return {...person,id:person.id+':walkies:'+hatColor,appearance:{
      ...(person.appearance||AvatarMaker.namedPreset('ramya','Female')),hat:2,hatColor
    }};
  }
  function place({area,model,time,actors,makeActor,passable,previous}){
    if(!walking(area)||schedule(time)!==area||FarmLife.role==='ramya')return;
    // Main Street seats family members itself. Give that resident a route
    // instead of putting another copy of her on the street.
    const resident=actors.find(a=>a.role==='ramya');
    const home=model.houses.filter(h=>FarmDay.homeKind(h,model.profile)==='rabbit');
    const ramya=resident?.person||FarmDay.cast(home.flatMap(h=>h.residents)).ramya;
    if(!ramya)return;
    const path=loops[area].map(([x,y])=>({x,y}));
    const actor=resident||makeActor(ramya,path[0],actors.length,'ramya');
    // Out of the gym she walks west. Earlier she starts by the bakery.
    if(area==='town'&&time.minutes>=990)path.push(...path.splice(0,7));
    const start=path.findIndex(p=>passable(p.x,p.y,actor));
    if(start<0)return;
    const old=previous?.find(a=>a.walkies===area);
    Object.assign(actor,path[start],{anchor:{...path[start],path},nextStop:(start+1)%path.length,
      person:cap(resident?ramya:FarmYears.visual(ramya,'ramya')),walkies:area,rest:0,speed:22});
    // A clock tick can repaint the street partway through a lap.
    if(old&&passable(old.x,old.y,actor)){
      for(const k of ['x','y','face','nextStop','rest','stride','walkLine','laps','speed'])actor[k]=old[k];
    }
    if(!resident)actors.push(actor);
  }
  function turn(actor,blocked){
    const {nextStop:i,anchor:{path}}=actor;
    if(i===0)actor.laps=(actor.laps||0)+1;
    const n=i*5+(actor.laps||0)*3;
    actor.nextStop=(i+1)%path.length;
    actor.speed=20+n%7;
    actor.rest=blocked ? .15 : .24+(n%3)*.16;
    if(!blocked&&i>0&&n%4===1){
      // Turn to the water or a shop window, lingering at different stops.
      actor.face='up';
      actor.rest=1.8+(n%5)*.32;
    }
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
  const override=t=>manual?.profile===FarmLife.profile&&stamp(t)>=manual.from&&stamp(t)<manual.until;
  const wearing=t=>override(t)?manual.on:walking(schedule(t));
  function outfit(person,area,t){
    return FarmLife.role==='ramya'&&walking(area)&&eligible(t)&&wearing(t)?cap(person):person;
  }
  function button(data,t){
    if(data.role!=='ramya'||!eligible(t)||data.time.lightsOut)return '';
    const street=local(t),area=data.area||data.scene;
    if(!walking(area)&&area!==(street==='outside'?'rabbit':'parents'))return '';
    return '<button type="button" class="btn small" id="life-walkies">'+
      (walking(area)&&wearing(t)?'End walkies · Take off my cap':'Walkies · Put on my baseball cap')+'</button>';
  }
  function start(){
    const t=FarmDay.time(),data=FarmGame.inspect();
    if(!button(data,t))return;
    const street=local(t),outside=walking(data.area||data.scene);
    const on=!outside||!wearing(t),now=stamp(t);
    let began=now,until=now+20;
    if(!on){
      if(override(t))began=manual.from;
      else{
        const walk=outing(t);
        began=now-t.minutes+walk.from;
        until=now-t.minutes+walk.until;
      }
    }
    manual={profile:FarmLife.profile,from:now,until,on};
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
  return {schedule,walking,whereabouts,place,turn,talk,outfit,button,start};
})();
