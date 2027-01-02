/* The family's January 2 return. Only the four gate times are ticketed.
   All boundaries are instants. The Space Time rehearsal uses Eastern civil time. */
'use strict';
window.FarmReturnTrip=(()=>{
  const party=['jason','mei','ramya','luna'];
  const stages=[
    ['2027-01-02T00:00-05:00','wilmington','parents-yard','Susie and Mark’s house'],
    ['2027-01-02T13:40-05:00','wilmington','return-to-ilm','Susie’s Toyota · ride to ILM'],
    ['2027-01-02T14:10-05:00','wilmington','airport','ILM · departures'],
    ['2027-01-02T16:11-05:00','wilmington','return-aa6089','AA6089 · Wilmington to Charlotte'],
    ['2027-01-02T17:37-05:00','charlotte','airport','CLT · Charlotte connection'],
    ['2027-01-02T18:59-05:00','charlotte','return-aa1847','AA1847 · Charlotte to Austin'],
    ['2027-01-02T20:59-06:00','austin','airport','AUS · baggage claim'],
    ['2027-01-02T21:30-06:00','austin','return-garage','AUS · Red Garage (assumed)'],
    ['2027-01-02T21:40-06:00','austin','return-explorer','Black Explorer · ride home'],
    ['2027-01-02T22:15-06:00','austin','outside','Pflugerville · Yayayay House']
  ].map(([start,townId,map,label])=>({start:Date.parse(start),townId,map,label}));
  const end=Date.parse('2027-01-03T00:00-06:00');
  const at=instant=>instant<end&&stages.findLast(s=>instant>=s.start)||null;
  const eligible=()=>FarmLife.household&&!FarmLife.visiting&&party.includes(FarmLife.role)&&!window.FarmOnTimeTrip?.active();
  function live(){return eligible()&&!FarmWilmingtonVisit.liveStay()?at(FarmWorld.instant()):null;}
  const instant=t=>t.preview?Date.UTC(t.year,t.month,t.day,5,t.minutes):FarmWorld.instant();
  function forClock(t){
    if(!eligible()||t.recording||t.wilmingtonStay||FarmYears.age()!==3)return null;
    if(t.preview&&(t.year!==2027||t.month!==0||t.day!==2))return null;
    return at(instant(t));
  }
  const rooms=new Map(stages.filter(s=>s.map.startsWith('return-')).map(s=>[s.map,s]));
  const has=id=>rooms.has(id);
  const isRide=id=>id==='return-to-ilm'||id==='return-explorer';
  const atHome=s=>s.map==='parents-yard'||s.map==='outside';
  function place(stage,opening=false){
    if(!stage)return false;
    if(atHome(stage)){
      if(opening&&stage.map==='parents-yard')FarmGame.visitParents();
      else FarmGame.returnHomeNow({frontDoor:stage.map});
    }else{
      const seat=seats(stage.map,stage.townId)[FarmLife.role];
      if(!FarmGame.standWhere({scene:'inside',map:stage.map,townId:stage.townId,...seat}))return false;
    }
    FarmGame.note(FarmReturnCabins.has(stage.map)?'A for movies · Snacks in the aisle · WC in back':stage.label,4);
    return true;
  }
  // Walking aboard or choosing to land early advances only the player's
  // private clock. Live time, paid flights and personal bookmarks are untouched.
  function skipTo(stage){
    if(!stage||!eligible())return false;
    const t=FarmDay.time();
    FarmFollow.end();
    if(modal.open)closeModal();
    if(t.returnTrip!==stage){
      const wall=new Date(stage.start-5*3600000);
      FarmDay.restoreClock({previewDate:wall.toISOString().slice(0,10),
        preview:wall.getUTCHours()*60+wall.getUTCMinutes(),ticking:!t.preview||t.ticking});
    }
    return FarmGame.enterTravelStage(stage);
  }
  function board(id){
    if(FarmReturnCabins.has(id))return skipTo(rooms.get(id));
    return false;
  }
  function airport(cityId){
    return skipTo(stages.find(s=>s.map==='airport'&&s.townId===cityId));
  }
  function seats(id,cityId=FarmTowns.key){
    if(FarmReturnCabins.has(id))return FarmReturnCabins.spots(id);
    const spot=(x,y,face='down')=>({x,y,face,fixed:true});
    if(id==='airport')return FarmReturnTerminals.spots(cityId);
    if(id==='return-garage')return {jason:spot(74,149),mei:spot(116,147),ramya:spot(55,147),luna:spot(136,147)};
    const susie=id==='return-to-ilm';
    return {...(susie?{susie:spot(85,83)}:{}),jason:spot(susie?151:85,83),
      ramya:spot(75,132),mei:spot(117,132),luna:spot(158,132)};
  }
  const routes={
    'return-to-ilm':{from:'Susie and Mark’s house',to:'Wilmington International (ILM)',minutes:30,arrival:stages[2]},
    'return-explorer':{from:'Austin-Bergstrom · Red Garage',to:'Yayayay House, Pflugerville',minutes:35,arrival:stages[9]}
  };
  let drive=null;
  function driveInfo(area,t){
    if(!drive||drive.map!==area||drive.owner!==FarmLife.profile.id||drive.preview!==t.preview)return null;
    return drive;
  }
  function driveFor(stage){
    if(!stage)return null;
    if(stage.townId==='austin'&&!atHome(stage))return 'return-explorer';
    if(stage.map==='parents-yard'||stage.map==='return-to-ilm')return 'return-to-ilm';
    return null;
  }
  function navigate(map){
    const t=FarmDay.time(),route=routes[map];
    if(!route||map!==driveFor(t.returnTrip))return false;
    FarmFollow.end();FarmGame.releaseTravelStage();
    drive={map,owner:FarmLife.profile.id,preview:t.preview,until:instant(t)+route.minutes*60000};
    return place(rooms.get(map));
  }
  function arriveDrive(area,t){
    if(!drive)return false;
    const active=driveInfo(area,t);
    if(!active){drive=null;return false;}
    if(modal.open||instant(t)<active.until)return false;
    drive=null;
    return place(routes[area].arrival);
  }
  function routeBookmark(area,t){
    if(!isRide(area))return null;
    const active=driveInfo(area,t);
    if(!active&&t.returnTrip?.map!==area)return null;
    const until=active?.until??rooms.get(area).start+routes[area].minutes*60000;
    return {until,preview:t.preview};
  }
  function resumeDrive(point,before){
    const route=routes[point.map],mark=point.drive;
    if(!route||!eligible()||!Number.isSafeInteger(mark?.until)||typeof mark.preview!=='boolean')return false;
    if(!mark.preview)FarmDay.restoreClock({preview:null,previewDate:null});
    else if(!before.previewDate||before.previewDate!==point.previewDate)FarmDay.restoreClock(point);
    const t=FarmDay.time();
    drive=null;
    if(instant(t)>=mark.until)return place(route.arrival);
    drive={map:point.map,owner:FarmLife.profile.id,preview:t.preview,until:mark.until};
    return place(rooms.get(point.map));
  }
  function directions(){
    const choose=map=>{
      const r=routes[map];
      FarmPage.show('Driving directions',FarmPage.text(r.from+' → '+r.to)+FarmPage.fine('Estimated drive · '+r.minutes+' min'),[
        ['Navigate',()=>navigate(map),'navigate'],['Navigate and set @',()=>{if(navigate(map))FarmSpaceTime.setAt();},'navigate-at']]);
    };
    FarmPage.show('January 2 drives','',Object.entries(routes).filter(([id])=>
      id===driveFor(FarmDay.time().returnTrip)).map(([id,r])=>[r.from+' → '+r.to,()=>choose(id),id]));
  }
  function packedBag(){
    const {show,text,canvas}=FarmPage;
    const root=show('Pink backpack',canvas(156,54,'Diapers, yogurt dots and cut-up waffles in a little tub')+
      text('Diapers, yogurt dots and a little lidded tub of cut-up waffles.'),[
      ['Open right pocket',pocket,'right-pocket']
    ]);
    const {box,r,e}=FarmPlacesArt.kit(root.querySelector('canvas'));
    box(0,0,156,54,'#bd647f','#713f56');
    for(const [x,y] of [[8,18],[11,15],[14,12]]){
      box(x,y,33,25,'#fff0d7','#ac96a3');r(x+4,y+10,24,2,'#a8c7c3');
    }
    box(54,10,30,35,'#eed386','#946757');
    for(const [x,y] of [[61,20],[73,22],[66,31],[77,35]])e(x,y,3,3,'#fff4c5');
    box(94,13,51,28,'#b4dcde','#537f86');
    for(const [x,y] of [[99,17],[117,23],[130,17]]){
      box(x,y,11,11,'#f4ca83','#bb864e');r(x+4,y+3,2,5,'#d49f60');
    }
    r(92,12,55,3,'#edf5de');
  }
  function pocket(){
    const {show,text,canvas}=FarmPage;
    const root=show('Right pocket',canvas(100,56,'Forest-green bottle with a smiling watermelon')+
      text('Luna’s forest-green water bottle has a smiling watermelon face on it.'),[
      ['Zip the pocket',packedBag,'zip-pocket']]);
    const {box,r,e}=FarmPlacesArt.kit(root.querySelector('canvas'));
    box(0,0,100,56,'#d997ad','#8e506e');box(39,11,23,39,'#245244','#15372e','#537858');
    box(42,7,17,7,'#466b4b','#173c33');box(48,3,9,7,'#264c3c','#16352e');
    e(51,30,8,7,'#88a95f');e(51,30,6,5,'#df8b86');
    r(47,28,2,2,'#42313b');r(53,28,2,2,'#42313b');r(50,32,3,1,'#42313b');
  }
  function use(target){
    if(FarmReturnCabins.has(target.tripScene))return FarmReturnCabins.use(target);
    if(target.id==='explorer')return FarmPage.show('2019 Ford Explorer Police Interceptor',
      FarmPage.text('Black Explorer · Red Garage (assumed).'),[
        forClock(FarmDay.time())&&['Drive home to Pflugerville',()=>navigate('return-explorer'),'drive-home']]);
    if(target.id==='pink-pack')return packedBag();
    if(target.id==='luggage')return FarmPage.show('Packed for home',FarmPage.text('Four suitcases. Jason’s black backpack has black zippers. Ramya’s black backpack has gold zippers.'),[
      ['Open the pink backpack',packedBag,'pink-pack']]);
    const stage=rooms.get(target.tripScene);
    const description=stage.map==='return-to-ilm'?
      'Susie drives her teal Toyota. Jason rides up front. Ramya sits on the left, Mei in the middle and Luna in her car seat behind Jason.':
      stage.map==='return-explorer'?'Jason drives the black 2019 Ford Explorer Police Interceptor home to Pflugerville.':
      stage.map==='return-garage'?'Look for the black Explorer here. Red Garage is our best guess.':stage.label+' · scheduled flight';
    FarmPage.show(stage.label,FarmPage.text(description),[]);
  }
  // Floor contact points match the family sprites. The active character can
  // leave their seat to reach the packs or open Space Time anywhere.
  function make(id,t){
    if(FarmReturnCabins.has(id))return FarmReturnCabins.map(id);
    const stage=rooms.get(id),garage=id==='return-garage',ride=isRide(id),toyota=id==='return-to-ilm';
    const w=240,h=218,canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const {r,box,text,line,f,e}=FarmPlacesArt.kit(canvas);
    const ink='#182637',light='#f4e8ca',body=toyota?'#388e91':'#29323e',trim='#8caaa9';
    r(0,0,w,h,garage?'#58616b':'#526853');
    const chairs=seats(id);
    if(garage){
      r(0,25,w,12,'#a83e39');text(120,27,'RED GARAGE',light);
      for(const x of [14,194])box(x,39,13,77,'#a7a29b',ink);
      for(const x of [38,174])line(x,133,x-19,168,light,2);
      box(68,70,104,42,body,ink);box(84,57,64,22,body,ink);
      r(91,62,49,13,'#92b6c4');r(71,97,10,5,'#ffc368');r(159,97,10,5,'#e7554a');
      for(const x of [80,145])box(x,104,16,13,ink,'#121923');
    }else{
      // Cutaway viewed from above. Mirrors and wheel arches sit outside
      // the cabin, leaving the passenger-side child seat visible on the right.
      r(6,0,228,h,'#737b78');r(13,0,2,h,light);r(225,0,2,h,light);
      for(const y of [23,101,179])r(118,y,4,24,'#e9d899');
      for(const x of [27,199])for(const y of [38,152])box(x,y,14,31,'#303841','#1b2530');
      const shell=[[47,6],[72,1],[166,1],[193,6],[204,22],[207,52],[207,178],[198,203],[178,211],[62,211],[40,204],[31,184],[31,46],[36,21]];
      f(shell,ink);f(shell.map(([x,y])=>[120+(x-120)*.96,106+(y-106)*.97]),body);
      for(const x of [27,202])box(x,53,11,7,body,ink,trim);
      for(const x of [45,178])r(x,9,15,3,'#f6d496');
      f([[49,21],[190,21],[198,47],[42,47]],'#243d45');
      f([[51,23],[188,23],[194,44],[46,44]],toyota?'#a3c4b2':'#586c79');
      for(const x of [79,150])line(x,44,116+(x-115)/3,24,'#727b84',2);
      box(47,49,147,100,'#657275',ink,'#9aa9a3');
      for(const x of [36,197])for(const y of [56,103])box(x,y,5,33,'#a0c2bf',ink);
      box(44,150,152,44,'#47545a',ink,trim);
      box(65,198,110,7,body,ink,trim);
      for(const x of [45,177])r(x,195,16,4,'#d46052');
      for(const p of Object.values(chairs)){
        box(p.x-13,p.y-23,26,30,id==='return-to-ilm'&&p===chairs.luna?'#c88469':'#566679',ink,trim);
        r(p.x-11,p.y,22,4,'#809488');
      }
      e(85,54,8,5,ink);e(85,54,5,3,'#7c8e8c');r(84,54,3,4,ink);
      // Four cases and three daypacks in the rear luggage area.
      for(let i=0;i<4;i++){
        const x=47+i*35;
        box(x+7,154,10,8,ink,trim);box(x,160,25,21,['#7a6159','#465e66','#ad8164','#526074'][i],ink);
      }
      for(const [x,color,zip] of [[75,'#262730','#14171b'],[111,'#292932','#dab660'],[147,'#d87c9c','#f6b4cb']]){
        box(x,174,18,16,color,ink);r(x+2,179,14,2,zip);
      }
    }
    const look=(key,label,x,y,width)=>({kind:'look',id:key,label,returnTrip:true,tripScene:id,x,y,
      hitbox:{x:x-width/2,y:y-20,w:width,h:24}});
    const targets=[look('trip-info',stage.label,118,55,128)];
    if(garage)targets.push(look('explorer','Black Ford Explorer',118,122,106));
    if(ride)targets.push(look('luggage','Suitcases and black backpacks',89,180,80),look('pink-pack','Open pink backpack',156,188,32));
    targets.push({kind:'portal',id:'exit',label:'Step out to the airport',to:'airport',dir:'down',x:120,y:205,
      arrival:{x:120,y:192},hitbox:{x:101,y:196,w:38,h:20}});
    const roads=['Scarborough Dr','Hampshire · Durbin','Greenhowe · College Rd','MLK Jr Pkwy · 23rd St','Airport Blvd · S Gardner'];
    const spawn=chairs[FarmLife.role]||{x:120,y:150};
    return {name:stage.label,w,h,targets,seats:[],spots:chairs,blocks:[],bounds:{x:20,y:53,w:200,h:154},spawn,
      paint(d,p,clock,current=t){
        d.drawImage(canvas,0,0);
        if(toyota){
          const now=instant(current);
          const start=driveInfo(id,current)?.until-30*60000;
          const i=Math.min(roads.length-1,Math.max(0,Math.floor((now-(Number.isFinite(start)?start:stage.start))/360000)));
          // Draw in map coordinates using the renderer's existing camera transform.
          d.save();d.fillStyle=ink;d.fillRect(37,10,166,12);
          d.fillStyle=light;d.font='8px monospace';d.textAlign='center';d.fillText(roads[i],120,19);d.restore();
        }
      }};
  }
  return {at,live,board,airport,driveFor,driveInfo,eligible,forClock,directions,arriveDrive,resumeDrive,routeBookmark,cancelDrive:()=>{drive=null;},place,has,isRide,atHome,seats,make,use,locals:()=>[],city:id=>rooms.get(id)?.townId,party};
})();
