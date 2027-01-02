/* Local game clock and casting. A role is a view of a profile, never a new contact. */
'use strict';
window.FarmDay=(()=>{
  const names={jason:'Jason',mei:'Mei',ramya:'Ramya',luna:'Luna',mark:'Mark',susie:'Susie'};
  const aliases={bunny:'jason',may:'mei',amy:'ramya',rami:'ramya',ram:'ramya',romeo:'ramya',cat:'mei',una:'luna',suzy:'susie',suzie:'susie'};
  const parents=role=>role==='mark'||role==='susie';
  const presets=Object.keys(names).map(role=>[role,AvatarMaker.namedPreset(role==='susie'?'susie-older':role)]);
  let preview=null,previewDate=null,tickFrom=null;
  function role(p){
    if(p?.nameless&&window.FarmNameless?.active)return "nameless";
    if(!p||p.pet||p.invited)return '';
    if(p.story&&/^p[a-f0-9]{12}$/.test(p.playerRole))return p.playerRole;
    const name=String(p.name||'').trim().toLowerCase().split(/[\s(]+/)[0];
    if(Object.hasOwn(names,name))return name;
    if(Object.hasOwn(aliases,name))return aliases[name];
    // Some players use family nicknames, retaining the original portrait.
    return presets.find(([,look])=>['hair','skin','eyes','eyeShape','faceShape','brows','noseShape']
      .every(key=>look[key]===p.appearance?.[key]))?.[0]||'';
  }
  function cast(members){
    const roles={};
    for(const person of members){
      const key=role(person);
      if(key&&!roles[key])roles[key]=person;
    }
    return roles;
  }
  function homeKind(house,profile){
    if(!house)return '';
    if(house.id==='home'&&(profile?.invited||role(profile)==='jason'))return 'rabbit';
    const roles=house.residents.map(role);
    return roles.some(r=>r&&!parents(r))?'rabbit':roles.some(parents)?'parents':'';
  }
  // Space Time can let its private clock run. Add whole civil minutes so
  // switching zones or daylight-saving rules can't move a visit. Catch up
  // after sleep without a timer or a change to the shared house clock.
  function advance(){
    if(tickFrom===null)return;
    const elapsed=Math.floor((Date.now()-tickFrom)/60000);
    if(elapsed<1)return;
    tickFrom+=elapsed*60000;
    const n=Date.parse(previewDate+'T00:00Z')+(preview+elapsed)*60000;
    const end=Date.UTC(2199,11,31,23,59);
    const d=new Date(Math.min(n,end));
    if(n>=end)tickFrom=null;
    preview=d.getUTCHours()*60+d.getUTCMinutes();
    previewDate=d.toISOString().slice(0,10);
  }
  function time(date){
    advance();
    // Remember the family's address in each clock snapshot so the previous
    // and current frames still differ at the exact minute of departure.
    const explicit=!!date;
    const liveHoliday=!date&&preview===null&&previewDate===null?window.FarmTowns?.liveHoliday():null;
    const now=date||window.FarmWorld?.now?.()||new Date();
    if(!date&&previewDate){
      const [y,m,d]=previewDate.split('-').map(Number);
      date=new Date(y,m-1,d,now.getHours(),now.getMinutes());
    }else date=now;
    const minutes=(explicit?null:preview)??date.getHours()*60+date.getMinutes();
    const weekday=date.getDay()>0&&date.getDay()<6;
    const night=minutes>=19*60||minutes<6*60;
    const bedtime=minutes>=1230||minutes<405,late=minutes>=1305||minutes<405;
    // The local explorer sees the family settle in together. Keep the
    // ordinary wake-up times, and leave every player's own schedule alone.
    const tuckedIn=!!window.FarmNameless?.active&&minutes>=1230;
    const sleep=tuckedIn||minutes>=1410||minutes<390;
    const breakfast=minutes>=390&&minutes<480;
    const nap=weekday&&minutes>=720&&minutes<840;
    const winterBreak=date.getMonth()===11&&date.getDate()>=20||date.getMonth()===0&&date.getDate()<=2;
    // This flag schedules the class. The building is always open for play.
    const school=weekday&&!winterBreak&&minutes>=480&&minutes<900;
    const outing=weekday?minutes>=945&&minutes<1005:minutes>=600&&minutes<690;
    const day=date.getDate(),dayOfWeek=date.getDay(),month=date.getMonth(),year=date.getFullYear();
    // The live outing lasts two hours from 11:49 am Eastern (UTC−5).
    // A visit through Space Time replays the outing for the whole civil day.
    const instant=Date.now(),traveling=preview!==null||previewDate!==null;
    const pineValley=(window.FarmYears?.age()??3)===3&&(traveling?
      year===2026&&month===11&&day===29:
      instant>=Date.UTC(2026,11,29,16,49)&&instant<Date.UTC(2026,11,29,18,49));
    const ihopBreakfast=!weekday&&day%3!==0&&minutes>=480&&minutes<600;
    const ihopWork=minutes>=1200||minutes<120;
    const lateLaptop=!tuckedIn&&day%5===2&&minutes>=1260&&minutes<1320;
    const trivia=dayOfWeek===3&&minutes>=1080&&minutes<1260;
    const cartoons=day%3!==1&&minutes>=960&&minutes<1230;
    const countdown=!pineValley&&minutes>=1170&&minutes<1230?3-Math.floor((minutes-1170)/20):0;
    const morningLuna=minutes>=405&&minutes<420;
    // A different last episode some nights. Usually Ramya outlasts Mei.
    const doze=[1390,1410,1370,1410,1335,1405,1380][dayOfWeek];
    const meiSleep=tuckedIn||minutes>=1350||minutes<390,ramyaSleep=tuckedIn||minutes>=doze||minutes<480;
    const christmas=date.getMonth()===11||date.getMonth()===0&&date.getDate()<=3;
    const label=((Math.floor(minutes/60)+11)%12+1)+':'+String(minutes%60).padStart(2,'0')+(minutes<720?' AM':' PM');
    const t={minutes,weekday,winterBreak,night,morningLuna,bedtime,late,sleep,breakfast,nap,school,outing,christmas,day,month,year,dayOfWeek,ihopBreakfast,ihopWork,lateLaptop,trivia,cartoons,countdown,meiSleep,ramyaSleep,label,pineValley,preview:traveling,ticking:tickFrom!==null,liveHoliday,
      key:[Math.floor(minutes/30),night,morningLuna,bedtime,late,sleep,breakfast,nap,school,outing,christmas,ihopBreakfast,ihopWork,lateLaptop,trivia,cartoons,countdown,meiSleep,ramyaSleep,cartoons?Math.floor((minutes-960)/25):-1,day,month,year,minutes>=645,minutes>=705,minutes>=710,minutes>=715,minutes>=765,minutes>=1070,liveHoliday,pineValley].join('.')};
    if(!explicit&&window.FarmWilmingtonVisit&&window.FarmTowns){
      FarmWilmingtonVisit.annotate(t);
      t.returnTrip=window.FarmReturnTrip?.forClock(t);
      if(t.returnTrip)t.key+='.'+t.returnTrip.start;
    }
    return t;
  }
  function location(key,base,t){
    const trip=t.returnTrip;
    if(!t.recording&&trip&&!FarmReturnTrip.atHome(trip)&&
        (FarmReturnTrip.party.includes(key)||key==='susie'&&trip.map==='return-to-ilm'))return trip.map;
    const visit=!t.recording&&(FarmTowns.vacation(t)||base==='parents'&&FarmWilmingtonVisit.visiting(t));
    if(trip?.map==='outside'&&FarmReturnTrip.party.includes(key))return key==='luna'?'upstairs':'rabbit';
    if(visit&&FarmWilmingtonVisit.party.includes(key)){
      const w=t.wilmington||t;
      if(w.bedtime)return key==='luna'?'parents-loft':'parents-up';
    }
    if(t.pineValley&&!t.recording&&Object.hasOwn(names,key))return 'food-pine-valley';
    if(key==='ramya'&&(base==='rabbit'||base==='parents'&&FarmTowns.vacation(t))){
      const outing=window.FarmWalkies?.schedule(t);
      if(outing)return outing;
    }
    if(visit){
      if(FarmWilmingtonVisit.party.includes(key)){
        if(key==='jason'&&t.minutes>=13*60&&t.minutes<17*60)return 'parents-up';
        if(key==='luna'&&(t.wilmington||t).nap)return 'parents-loft';
        return 'parents';
      }
    }
    if(base==='parents'&&key==='mark'&&!t.recording){
      const duty=window.FarmCallClock?.location(t);if(duty)return duty;
    }
    if(base==='parents'&&parents(key))return t.late?'parents-up':base;
    if(base!=='rabbit')return base;
    if(!t.recording&&FarmLife.household){
      const age=FarmYears.age();
      if(key==='luna'&&age===15){
        if(t.minutes<420||t.minutes>=1245)return 'upstairs';
        if(t.weekday&&t.minutes>=900&&t.minutes<1080)return 'panera';
        return t.school?'school':base;
      }
      if(key==='luna'&&age===8){
        if(t.minutes<410||t.minutes>=1230)return 'upstairs';
        if(t.school)return 'school';
        return t.outing?'town':base;
      }
      if(key==='mei'&&age>=8&&t.countdown)return base;
    }
    if(t.lateLaptop&&['ramya','jason'].includes(key))return 'ihop';
    if(t.ihopBreakfast&&['mei','luna'].includes(key))return 'ihop';
    if(t.ihopBreakfast&&key==='ramya'&&t.day%2===0)return 'ihop';
    // Alternate a morning at the café in a shared household. The booth is
    // still there for a visitor who arrives after the other player signs off.
    if(t.weekday&&t.minutes>=540&&t.minutes<630&&key===(t.dayOfWeek%2?'jason':'ramya')&&
      !t.recording&&!FarmYears.future()&&window.FarmTogether?.worldId?.())return 'panera';
    if(key==='luna'&&(t.cartoons||t.morningLuna))return 'upstairs';
    if(key==='luna')return t.school?'school':t.bedtime?'upstairs':t.outing?'town':base;
    if(key==='mei'&&t.countdown&&t.cartoons)return 'upstairs';
    if(key==='mei'&&t.nap)return 'upstairs';
    if(key==='mei'&&t.outing)return 'town';
    return base;
  }
  function inBed(key,area,t){
    if(FarmWilmingtonVisit.inside(area)&&FarmWilmingtonVisit.visiting(t)){
      const w=t.wilmington||t;
      if(area==='parents-loft'&&key==='luna')return w.bedtime||w.nap;
      if(area==='parents-up'&&FarmWilmingtonVisit.adults.includes(key))return w.bedtime;
    }
    if(area==='parents-up')return parents(key)&&t.late;
    if(key==='luna'&&area==='upstairs'&&!t.recording){
      if(FarmYears.age()===15)return t.minutes>=1365||t.minutes<420;
      if(FarmYears.age()===8)return t.minutes>=1275||t.minutes<410;
    }
    if(area==='upstairs')return key==='luna'&&t.bedtime||key==='mei'&&t.nap;
    if(area!=='rabbit')return false;
    if(key==='ramya')return t.bedtime||t.breakfast;
    if(key==='jason')return t.bedtime&&!t.breakfast;
    return key==='mei'&&t.bedtime&&!t.breakfast;
  }
  function texts(t){
    return (window.BedtimeAlerts?.messages()||[]).filter(m=>t.minutes>=1200+m.minute||t.minutes<405);
  }
  // The nightly lines are generated by the game. Reading them clears only
  // this player's clock label, never a real alarm or a multiplayer message.
  let receipt;
  function bedtime(t,read=false){
    if(t.preview||!t.bedtime||FarmLife.visiting||FarmLife.role!=='jason'||FarmYears.age()!==3)return;
    const messages=texts(t);
    if(!messages.length)return;
    // A note read after midnight still belongs to the previous evening.
    const night=Date.UTC(t.year,t.month,t.day-(t.minutes<405?1:0));
    if(receipt?.night!==night||receipt.profile!==FarmLife.profile){
      const key=FarmLife.keyFor(FarmLife.profile)+'.bedtime-read';
      receipt={profile:FarmLife.profile,night,key,seen:new Set()};
      try{
        const saved=JSON.parse(localStorage.getItem(key));
        if(saved?.night===night&&Array.isArray(saved.ids))receipt.seen=new Set(saved.ids);
      }catch{}
    }
    const {key,seen}=receipt;
    const unread=messages.filter(m=>!seen.has(m.id));
    if(read&&unread.length){
      unread.forEach(m=>seen.add(m.id));
      try{localStorage.setItem(key,JSON.stringify({night,ids:[...seen]}));}catch{}
    }
    return {messages,unread};
  }
  function clockNote(t,area){
    if(!t.bedtime||!FarmDevices.atHome(area,t))return '';
    const count=bedtime(t)?.unread.length;
    return count?count===1?'Bedtime note':'Bedtime notes':'';
  }
  function sync(){
    const roles=cast(Homestead.layout()[0].residents);
    window.BedtimeAlerts?.sync({mei:roles.mei?.name||null,ramya:roles.ramya?.name||null});
  }
  function visitor(name,avatar,sex,age,line){
    return {id:'walk:'+name,name,age,sex,avatar,appearance:AvatarMaker.preset(avatar,sex,ageStage({age})),line};
  }
  const visitors={
    town:[['June',6,'Female',35,'Follow the smell of fresh bread. The corner table has a power outlet.'],
      ['Kit',9,'Male',19,'I’m taking the long way home today.'],['Olive',11,'Female',59,'The little school is just up the street.'],
      ['Finn',4,'Male',28,'If you head west you’ll end up on Homestead lane.']],
    school:[['Ms. Rose',3,'Female',37,'It’s a good day for finger painting.'],['Pip',7,'Male',4,'I made the tallest tower!'],['Daisy',13,'Female',4,'Would you like a crayon?']],
    panera:[['Jo',12,'Female',27,'You’re welcome to stay and work. There’s an outlet right by the table.']],
    heb:[['Cashier',6,'Female',29,'Did you find everything? The barbecue is through the door on the left.'],['Pharmacist',9,'Male',36,'The computer says the computer is waiting for the other computer.']],
    bbq:[['Pitmaster',12,'Female',35,'Chicken tenders, brisket, cold drinks. The outlet by the table works, we think.']],
    cowboys:[['Avery',6,'Female',32,'Welcome to Cowboys Fit! Tap the little screen here at the front desk to start a workout.'],
      ['Jordan',9,'Male',28,'I race the clock on the rower. My favorite part is when the numbers stop moving.']],
    ihop:[['Chef',4,'Male',42,'Hey man! ✋ High five! You want the usual?']]
  };
  // The companions stop in together for lunch and again mid-afternoon.
  function eldersAtPanera({minutes:m,castOnly}){
    return !castOnly&&(m>=690&&m<810||m>=900&&m<990);
  }
  function locals(id,t){
    if(id==='school'&&!t.school)return [];
    const group=(visitors[id]||[]).slice();
    if(window.FarmRegulars)group.push(...FarmRegulars.locals(id,t));
    if(id==='bbq'&&t.trivia)group.push(['Trivia host',9,'Male',38,'Who on a 90s sitcom said “How you doin’?” Come on, folks!'],['Team 1',10,'Female',42,'Was it... a person named Chandler?'],['Team 2',5,'Male',43,'Can we use a lifeline?'],['Team 3',3,'Female',37,'We’ve been debating this for twenty minutes.']);
    if(id==='panera'||id==='bbq'){
      const people=FarmCoffee.shift(id,group,visitor,!t.castOnly);
      if(id==='panera'&&eldersAtPanera(t))people.push(...FarmMissionaries.locals('panera'));
      return people;
    }
    if(id==='ihop')return group.map(args=>FarmCoffee.diner(visitor(...args)));
    return group.slice(0,id==='town'&&t.night?2:group.length).map(args=>visitor(...args));
  }
  function showText(title,text){
    showModal(esc(title),'farm-look','<p>'+esc(text)+'</p><div class="actions">'+btn('Done','close-modal','','green')+'</div>',closeModal);
  }
  // Leave one small trail to follow through the different maps. It can be
  // found in any season, even after preschool lets out for the day.
  const trail=[
    {id:'library',title:'The folded page',text:'A paper boat slips out of a picture book. Inside, someone drew a little stream and a bridge just wide enough for two feet.'},
    {id:'bridge',title:'Under the bridge',text:'A bit of purple paper is caught on a nail. It has two long ears and a blue handprint. There’s a drawing just like it at preschool.'},
    {id:'art',title:'Purple rabbit',text:'The rabbit has a speech bubble. All that’s inside it is a very carefully drawn croissant.'},
    {id:'bread',title:'Something warm',text:'Jasmine hands you a little paper bag. Someone drew a bear on it. He’s wearing pink pajamas and pointing upstairs.'},
    {id:'bear',title:'A passenger',text:'Tucked behind the bear’s ear is a tiny paper rabbit. He fits perfectly in the boat. Take him back to the stream sometime.'}
  ];
  function clue(){return trail[state.farm?.story||0];}
  function look(t){
    const zone=FarmGame.inspect().area;
    if(zone==='panera'&&t.id==='sip-club')return FarmCoffee.checkIn();
    if(['heb','bbq','ihop'].includes(zone)&&window.FarmOutings?.look(zone,t,time()))return;
    if(t.id==='bus'&&zone==='town')return FarmPage.scene(t.label,[t.text,
      'On the timetable someone has added a stop in green paint. Station Row.'],[
      ['Ride over to Station Row','row-square','row'],['Look at the timetable','station-row','people'],
      ['Find the Green Line','green-line','green'],['Wait for the night bus','last-bus','ride'],['Done',closeModal,'done']]);
    if(t.id==='master-tv')return window.FarmOutings?.tv();
    if(t.id==='cartoons'&&time().cartoons)return showText('Cartoons',window.FarmOutings?.kidsTitle(time())||t.text);
    if(t.id!==clue()?.id){
      if(t.id==='bridge'&&!clue())return showText('A little voyage','The rabbit floats under the bridge. For a moment, one ear sticks out on each side.');
      return showText(t.label,t.text);
    }
    const step=clue(),old=state.farm;
    state.farm=Homestead.normalized(old,state.members)||{version:1,names:{},residence:{}};
    state.farm.story=(old?.story||0)+1;
    if(!save()){if(old)state.farm=old;else delete state.farm;return;}
    showModal(step.title,'farm-look','<p class="muted">The paper boat · '+state.farm.story+' of '+trail.length+
      '</p><p>'+step.text+'</p><div class="actions">'+btn('Done','close-modal','','green')+'</div>',closeModal);
  }
  function saveNotebook(value){
    const before=state.farm;
    state.farm=Homestead.normalized(before,state.members)||{version:1,names:{},residence:{}};
    state.farm.notebook=String(value||'').slice(0,6000);
    if(!save()){if(before)state.farm=before;else delete state.farm;return;}
    closeModal();toast('Work notes saved.');
  }
  function notebook(place='Panera Bread'){
    showModal('Corner table','farm-notebook','<p class="muted">Plugged in at '+esc(place)+'</p>'+
      area('notebook','Work notes',state.farm?.notebook||'','What are you working on?')+foot('Save notes'),values=>saveNotebook(values.get('notebook')));
  }
  function visit(){
    // Visit a separate public simulation, not another household’s private data.
    // An SMS key makes that simulation accessible after visiting hours.
    function actor(key,line){
      const sex=key==='mark'||key==='jason'?'Male':'Female';
      return {name:names[key],id:'visit:'+key,sex,line,appearance:AvatarMaker.namedPreset(key==='susie'?'susie-older':key,sex)};
    }
    const key=FarmKeys.held(),member=key?.role;
    const visitors=[
      actor('jason','Let’s build something from scratch.'),actor('mei','Did you find the book with the folded corner?'),
      actor('ramya','I saved your spot in the middle.'),actor('luna','Daddy, let’s ride the swings!'),
      {id:'visit:solomon',name:'Solomon',line:'Solomon presses his forehead against your shin. Then the other shin, to be fair.',pet:{species:'cat',breed:'orange-tabby'}}];
    const profile=member?actor(member):{...state.profile,id:'guest:'+state.profile.id};
    closeModal();
    FarmGame.open({visiting:true,houseKey:!!key,profile,houses:[
      {id:'home',name:'Rabbit’s Howse',residents:visitors.filter(person=>!member||role(person)!==member)},
      {id:'visit:parents',name:'Susie & Mark’s house',residents:[
        actor('mark','The fish know exactly when it’s time for a snack.'),actor('susie','Come on in. It’s warm by the fire.')]}],
      watch:showClock,homes:showClock,phone:showClock,controls:Homestead.controls,
      enterSettings:()=>{FarmNight.leaveVisit();navigate('home');}});
  }
  function localTime(){
    if(preview!==null||previewDate!==null){restoreClock({preview:null,previewDate:null});if(FarmGame.isOpen())FarmGame.changeTime();}
  }
  // Year, simulated date/hour, and the current map can each carry the
  // player out of the present. A ticket home always covers all three.
  function away(area,t){
    return !!(t.preview||FarmYears.age()!==3||FarmElsewhere.isArea(area));
  }
  // Like a pencil between the pages. Coordinates belong only to this
  // profile. A bookmark never owns a game, a conversation or a clock.
  const markAges=[5,8,15,28];
  const canBookmark=()=>!!FarmLife.household&&!FarmLife.visiting&&FarmGame.isOpen();
  const book=()=>canBookmark()?FarmLife.get('visitsByAge',{}):{};
  function position(){
    advance();
    const {scene,area,houseId,player,place}=FarmGame.inspect();
    return {scene,map:area||'outside',house:houseId,x:player.x,y:player.y,face:player.face,
      preview,previewDate,...(tickFrom!==null?{ticking:true}:{}),label:place||'The farm'};
  }
  function restoreClock(point){
    preview=point.preview;previewDate=point.previewDate;
    tickFrom=point.ticking===true&&Number.isInteger(preview)&&Number.isFinite(Date.parse(previewDate+'T00:00Z'))?Date.now():null;
  }
  function rememberVisit(){
    const n=FarmYears.age();
    if(!canBookmark()||!markAges.includes(n))return;
    const point=position();
    FarmLife.set('visitsByAge',{...book(),[n]:point,last:n});
  }
  function bookmark(n){
    const p=book()[n];
    if(!markAges.includes(n)||!p||!['inside','outside'].includes(p.scene)||typeof p.map!=='string'||
      !Number.isFinite(p.x)||!Number.isFinite(p.y)||!['up','down','right','left'].includes(p.face)||
      !(p.preview===null||(Number.isInteger(p.preview)&&p.preview>=0&&p.preview<1440))||
      !(p.previewDate===null||/^\d{4}-\d{2}-\d{2}$/.test(p.previewDate))||
      typeof p.label!=='string')return null;
    return p;
  }
  function backTo(n){
    if(!FarmVoid.departing)return FarmVoid.ticket(n,null,true);
    const p=bookmark(n);
    if(!p)return;
    if(FarmYears.age()!==n)rememberVisit();
    if(modal.open)closeModal();
    restoreClock(p);
    FarmLife.set('age',n);
    FarmGame.recast();
    // The same gates and collision checks as a saved photograph.
    if(!FarmGame.standWhere(p)){
      FarmGame.goHome();FarmGame.note('That place has changed. Back at the house.',5);
    }else FarmGame.note('Luna at '+n+' · '+p.label,4);
  }
  function visitRow(n=book().last){
    const p=bookmark(n);
    if(!p||n===FarmYears.age())return;
    const hour=p.preview===null?'Local time':String(Math.floor(p.preview/60)).padStart(2,'0')+':'+String(p.preview%60).padStart(2,'0');
    return ['Back to Luna at '+n,()=>backTo(n),'return'+n,p.label+' · '+(p.previewDate?p.previewDate+' · ':'')+hour];
  }
  const visitRows=()=>markAges.map(n=>visitRow(n)).filter(Boolean);
  function present(){
    if(!FarmVoid.departing&&(time().preview||FarmYears.age()!==3))return FarmVoid.instructions('time travel home');
    rememberVisit();
    if(modal.open)closeModal();
    restoreClock({preview:null,previewDate:null});
    if(FarmYears.age()!==3)FarmLife.set('age',3);
    FarmGame.returnHomeNow();
  }
  // Interpret the calendar fields as written. The player's timezone and
  // daylight-saving changes cannot move a remembered call into another day.
  function previewMoment(n,ticking=false){
    if(!Number.isSafeInteger(n))return;
    const d=new Date(n*60000);if(!Number.isFinite(d.getTime()))return;
    restoreClock({preview:d.getUTCHours()*60+d.getUTCMinutes(),previewDate:d.toISOString().slice(0,10),ticking});
    if(modal.open)closeModal();
    FarmGame.changeTime();
  }
  // Waiting locally can never rewind a day or skip a season.
  function waitUntil(n){
    const t=time(),delta=n-(Date.UTC(t.year,t.month,t.day)/60000+t.minutes);
    if(!Number.isSafeInteger(n)||!Number.isFinite(new Date(n*60000).getTime()))return false;
    if(delta<0||delta>7*1440){
      FarmVoid.instructions('time travel '+new Date(n*60000).toISOString().slice(0,16).replace('T',' '));return false;
    }
    previewMoment(n,t.ticking);return true;
  }
  function previewDay(date){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return;
    return waitUntil(Date.parse(date+'T00:00Z')/60000+time().minutes);
  }
  function spend(){
    const t=time();
    const shift=minutes=>{
      waitUntil(Date.UTC(t.year,t.month,t.day)/60000+t.minutes+minutes+(minutes<0?1440:0));
    };
    FarmPage.scene('Spend some time','Let a few hours pass here. Your real clock and reminders stay put.',
      [FarmPage.group('Let time pass',[['Half an hour',()=>shift(30),'half'],['An afternoon',()=>shift(180)],['Tomorrow over breakfast',()=>shift(1440-t.minutes+410)]]),
       FarmPage.group('After sunset',[['This evening at six',()=>shift(1080-t.minutes)],['Tonight after bedtime',()=>shift(1260-t.minutes)],['The next midnight idea',()=>shift(1440-t.minutes+47),'midnight']]),
       ['Stay here',closeModal,'stay']]);
  }
  // Tapping a phone alert while editing must not discard the open form.
  // Keep that request for the next clock tap, including away from home.
  let bedtimeRequested=false;
  function openBedtime(){
    bedtimeRequested=true;
    if(modal.open)return toast('Tap the time to read your bedtime note.');
    Homestead.action('farm-clock');
  }
  function showClock(){
    const data=FarmGame.inspect(),now=time(),t=FarmWilmingtonVisit.atHouse(data.area)?FarmWilmingtonVisit.local(now):now,home=FarmDevices.atHome(data.area,t);
    const fromPhone=bedtimeRequested;
    bedtimeRequested=false;
    const notes=fromPhone?bedtime(time(new Date()),true):home&&bedtime(t,true);
    const messages=notes?.messages||[];
    // Walk to the nearest copy of a door, not three identical choices
    // for the three openings at St Paul's. Keep distinct rooms separate.
    const routes=[],doors=new Map(),distance=q=>Math.hypot(q.x-data.player.x,q.y-data.player.y);
    for(const q of data.targets){
      if(!['person','door','portal','exit','work','bed','look','swing','sign','phone','meal'].includes(q.kind))continue;
      if(q.kind==='portal'&&q.to){
        const key=q.to+'|'+q.label,index=doors.get(key);
        if(index!=null){
          if(distance(q)<distance(routes[index]))routes[index]=q;
          continue;
        }
        doors.set(key,routes.length);
      }
      routes.push(q);
    }
    const houses=Homestead.layout(),people=cast(houses[0].residents);
    const inStory=!data.visiting&&FarmLife.profile?.story,starter=!data.visiting&&(Homestead.newPlayer()||inStory);
    const canVisit=!inStory&&!data.visiting&&(!houses.some(h=>homeKind(h,state.profile)==='rabbit')||!!FarmKeys.held());
    const inbox=messages.map(m=>'<div class="evening-text">'+(people[m.id]?avatar(people[m.id]):'')+
      '<div><strong>'+esc(m.name)+'</strong> <small>8:'+m.minute+' PM</small><p>'+esc(m.body)+'</p></div></div>').join('');
    const settings=!inStory&&!data.visiting&&window.BedtimeAlerts?.supported()?textBtn('Phone bedtime alerts','bedtime-settings'):'';
    const closed=data.visiting&&!FarmKeys.canEnter(!!FarmKeys.held());
    const tvOn=FarmOutings.adultShow(t).on??(t.bedtime&&!t.sleep&&!t.breakfast&&!data.time.lightsOut);
    const stop=t.returnTrip&&!FarmReturnTrip.atHome(t.returnTrip)?t.returnTrip.label:t.wilmingtonStay?'The family is staying with Susie and Mark.':FarmTowns.vacation(t)?'Christmas break. The family is in Wilmington. Scarlett is looking after Solomon.':t.winterBreak&&!FarmYears.future()?'Open play at preschool. Find ABC House by the toy train.':FarmYears.future()?'You’re walking as Luna, twenty-five years later.':FarmYears.age()>=8?FarmYears.schedule(t):closed?'Rabbit’s Howse is closed. Visiting hours are 6:45 AM–8:30 PM.':
      data.time.lightsOut&&!tvOn?'The bedroom is dark.':t.nap&&t.school?'Luna is at preschool. Mei is “napping” in the guest room upstairs.':
      t.breakfast?'Mei is making Luna’s breakfast. Ramya is sleeping in.':
      t.school?'Luna is at preschool until 3 PM.':t.outing?'Mei and Luna are in town.':
      t.bedtime&&!tvOn?'The TV is off. The house is quiet.':
      t.bedtime?'Luna is tucked in upstairs. The TV is on downstairs.':'The family is home.';
    const outing=data.role!=='ramya'&&(people.ramya||inStory||FarmLife.get('storyFamily'))&&
      !window.FarmTogether?.peerRole()?.split(',').includes('ramya')&&window.FarmWalkies?.schedule(t);
    const awayLine=outing==='cowboys'?'Ramya is working out at Cowboys Fit.':
      outing?'Ramya is out for walkies '+FarmWalkies.whereabouts[outing]+'.':'';
    const status=awayLine?(stop==='The family is home.'?awayLine:stop+' '+awayLine):stop;
    const times=[[390,'6:30 AM'],[405,'6:45 AM'],[540,'9 AM'],...(!t.weekday?[[630,'10:30 AM']]:[]),[690,'11:30 AM'],
      ...(t.weekday?[[750,'12:30 PM']]:[]),[840,'2 PM'],...(t.weekday?[[900,'3 PM']]:[]),[960,'4 PM'],[1050,'5:30 PM'],
      [1080,'6 PM'],[1170,'7:30 PM'],[1190,'7:50 PM'],[1210,'8:10 PM'],[1245,'8:45 PM'],[1320,'10 PM'],[1350,'10:30 PM'],[1410,'11:30 PM']];
    const clocks=FarmWorld.travelClock(t);
    showModal('Farm clock','farm-clock',
      (clocks?clocks.lines.map(s=>'<div class="clock-line"><strong>'+esc(s)+'</strong></div>').join(''):
      '<div class="clock-line"><strong>'+t.label+(' · '+(t.year+FarmYears.age()-3))+'</strong> '+new Date(t.year,t.month,t.day).toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})+'</div>')+
      (inbox?'<details class="clock-bedtime"'+(fromPhone||notes.unread.length?' open':'')+'><summary>'+
        (messages.length===1?'Bedtime note':'Bedtime notes')+'</summary>'+
        '<p>The game writes these reminders each night. No reply needed.</p>'+inbox+settings+'</details>':
        fromPhone?'<p>No bedtime notes to read right now.</p>':'')+
      (home&&(inStory||data.visiting||people.luna&&people.mei||FarmLife.get('storyFamily')||FarmYears.age()!==3)?'<p>'+status+'</p>':awayLine?'<p>'+awayLine+'</p>':'')+
      (data.area==='rabbit'&&t.dayOfWeek===4?'<p>Thursday pickup · The bins are at the curb.</p>':'')+
      '<div class="clock-ways">'+
      (FarmWilmingtonVisit.canStay(data.area,t)?'<button type="button" class="btn small" id="life-wilmington">'+(t.wilmingtonStay?'End family stay':'Stay here as a family')+'</button>':'')+
      (window.FarmWalkies?.button(data,t)||'')+
      (outing&&outing!==(data.area||data.scene)?'<button type="button" class="btn small" id="life-find-walkies">Find Ramya</button>':'')+
      (!data.visiting?'<button type="button" class="btn small" id="life-save">Save / load game</button>':'')+
      '<button type="button" class="btn small" id="life-phone">'+'My phone'+'</button><button type="button" class="btn small" id="life-map">Briarwood Road</button><button type="button" class="btn small" id="life-later">Spend time</button>'+
      (!data.visiting?'<button type="button" class="btn small" id="life-outlet">Panera · a table with an outlet<small>Laptop and Terminal</small></button>':'')+
      '<button type="button" class="btn small" id="life-season">Calendar</button><button type="button" class="btn small" id="life-score">▶ Tubes</button>'+
      (starter?'<button type="button" class="btn" id="life-player">'+(inStory?'Back to my own farm':'Jason, Ramya or Mei')+'</button>':'')+
      (!inStory&&!data.visiting&&data.role==='jason'&&(!people.luna||!people.mei||!people.ramya||FarmLife.get('storyFamily'))?'<button type="button" class="btn" id="life-story">'+(FarmLife.get('storyFamily')?'Use only my own household':'Play with the story family')+'</button>':'')+
      (data.visiting?'<button type="button" class="btn" id="farm-return-home">Return to my farm</button>':
        canVisit?'<button type="button" class="btn" id="farm-visit">Visit Rabbit’s Howse</button>':'')+
      (!inStory&&!data.visiting?'<button type="button" class="btn small" id="farm-enter-key">'+(FarmKeys.held()?'House key held':'Enter house key')+'</button>':'')+
      (!inbox?settings:'')+
      (FarmDevices.hasDrawer()?'<button type="button" class="btn small" id="life-drawer">'+(home?'The desk drawer':'Local guide')+'</button>':'')+
      (home&&!data.visiting?'<button type="button" class="btn small" id="life-bowl">What was I doing?</button>':'')+
      (home&&!data.visiting?'<button type="button" class="btn small" id="life-atlas">Places I remember</button>':'')+
      routes.map((r,i)=>
        '<button type="button" class="btn small" data-route="'+i+'">'+esc(r.label)+'</button>').join('')+
      '</div>'+
      (home&&state.farm?.story?'<details class="farm-times"><summary>The paper boat · '+state.farm.story+' of 5</summary><p>'+trail[state.farm.story-1].text+'</p></details>':'')+
      '<details class="farm-times"><summary>Wait until…</summary>'+
      '<p class="muted">An earlier hour means tomorrow. Reminders stay on local time.</p><div class="clock-preview">'+
      times.map(([n,label])=>'<button type="button" class="btn small'+(n===(preview??'')?' green':'')+'" data-hour="'+n+'">'+label+'</button>').join('')+'</div></details>',closeModal);
    modal.querySelector('#life-wilmington')?.addEventListener('click',FarmWilmingtonVisit.toggle);
    modal.querySelector('#life-walkies')?.addEventListener('click',FarmWalkies.start);
    modal.querySelector('#life-find-walkies')?.addEventListener('click',()=>FarmTowns.guide(FarmTowns.cityFor(outing),outing,'Ramya'));
    modal.querySelector('#life-save')?.addEventListener('click',FarmSave.menu);
    modal.querySelector('#life-season').onclick=()=>FarmLife.open('seasons');
    modal.querySelector('#life-player')?.addEventListener('click',Homestead.storyPlayer);
    modal.querySelector('#life-story')?.addEventListener('click',()=>FarmLife.open('story'));
    modal.querySelector('#life-bowl')?.addEventListener('click',()=>FarmLife.open('bowl'));
    modal.querySelector('#life-atlas')?.addEventListener('click',()=>FarmLife.open('atlas'));
    modal.querySelector('#life-score').onclick=()=>FarmLife.open('score');
    modal.querySelector('#life-outlet')?.addEventListener('click',FarmVoid.outlet);
    modal.querySelector('#life-drawer')?.addEventListener('click',()=>FarmDevices.drawer());
    modal.querySelector('#life-phone').onclick=()=>FarmLife.open('phone');
    modal.querySelector('#life-map').onclick=()=>FarmLife.open('neighborhood');
    modal.querySelector('#life-later').onclick=spend;
    modal.querySelector('#farm-visit')?.addEventListener('click',visit);
    modal.querySelector('#farm-enter-key')?.addEventListener('click',()=>FarmKeys.showRedeem());
    modal.querySelector('#farm-return-home')?.addEventListener('click',()=>{localTime();FarmNight.leaveVisit();Homestead.open();});
    for(const b of modal.querySelectorAll('[data-hour]'))b.onclick=()=>{
      const n=Number(b.dataset.hour);
      waitUntil(Date.UTC(t.year,t.month,t.day)/60000+n+(n<t.minutes?1440:0));
    };
    for(const b of modal.querySelectorAll('[data-route]'))b.onclick=()=>{
      closeModal();FarmGame.walkTo(routes[Number(b.dataset.route)]);
    };
    const {group,arrange}=FarmPage,box=modal.querySelector('.clock-ways');
    const id=k=>box.querySelector('#'+k);
    const by=types=>[...box.querySelectorAll('[data-route]')].filter(b=>types.includes(routes[+b.dataset.route].kind));
    const sights=by(['look']),nearby=[];
    if(data.area==='london-city'){
      const groups={'Tube stations':[],'Bank machines':[],'Notices':[],'Landmarks':[]};
      for(const b of sights){
        const target=routes[+b.dataset.route],key=target.id;
        if(key.startsWith('tube-')){
          b.textContent=target.label.replace('Tube · ','');
          groups['Tube stations'].push(b);
        }else if(key.startsWith('atm-')){
          b.textContent=FarmLondon.nodes.find(site=>site.id===key.slice(4))?.name||target.label;
          groups['Bank machines'].push(b);
        }else if(target.label.endsWith(' · Notice'))groups.Notices.push(b);
        else groups.Landmarks.push(b);
      }
      for(const [name,items] of Object.entries(groups))
        nearby.push(group(name,items.sort((a,b)=>a.textContent.localeCompare(b.textContent))));
    }else{
      const spots=by(['work','bed','swing','meal','sign','phone','look']);
      const alpha=(a,b)=>a.textContent.localeCompare(b.textContent);
      const rooms=new Map();
      for(const b of spots){
        const q=routes[+b.dataset.route],room=FarmGame.roomAt(q.x,q.y)||data.place;
        if(!rooms.has(room))rooms.set(room,[]);
        rooms.get(room).push(b);
      }
      if(rooms.size>1&&spots.length>8){
        const names=[...rooms.keys()].sort((a,b)=>a.localeCompare(b));
        const section=(title,pattern)=>{
          const parts=names.filter(name=>rooms.has(name)&&pattern.test(name)).map(name=>{
            const items=rooms.get(name);
            rooms.delete(name);
            return group(name,items.sort(alpha));
          });
          nearby.push(group(title,parts));
        };
        if(data.area==='rabbit'){
          section('Kitchen and dining',/Kitchen|Dining/);
          section('Library and playroom',/Library|Playroom/);
          section('Bedroom and bath',/Master|Toilet|closet/);
          section('By the front door',/.*/);
        }else if(data.area==='upstairs'){
          section('Luna’s room and bathroom',/Luna|Mermaid/);
          section('Other bedrooms',/Guest|Princess|suite/);
          section('Office and playroom',/.*/);
        }else section('By room',/.*/);
      }else nearby.push(
        group('Take a seat',by(['work','bed','swing','meal'])),
        group('Read a sign',by(['sign'])),...by(['phone']),...sights.sort(alpha));
    }
    const walk=group('Walk to…',[
      group('Someone nearby',by(['person'])),
      group('Doors and paths',by(['door','portal','exit'])),
      group('Look around',nearby),
      group('Other places',[id('life-walkies'),id('life-find-walkies'),id('life-outlet')])
    ],'People and places nearby');
    arrange(box,[
      starter&&!inStory&&id('life-player'),id('life-wilmington'),walk,
      group('Farm, phone & saves',[
        id('life-save'),
        group('In my pocket',[id('life-phone'),id('life-score'),box.querySelector('[data-act="bedtime-settings"]')]),
        group(home?'By the front door':'Here',[id('life-drawer'),group('On the shelf',[id('life-bowl'),id('life-atlas')]),id('life-map')]),
        group('Households',[inStory&&id('life-player'),id('life-story'),id('farm-visit'),id('farm-enter-key'),id('farm-return-home')])
      ],'Save / load game, music and visits'),
      group('Spend time',[id('life-later'),id('life-season')],'Wait a while or check the calendar')
    ]);
    const slots=modal.querySelector('.clock-preview'),hours=[...slots.children];
    const span=(from,to)=>hours.filter(b=>b.dataset.hour!==''&&+b.dataset.hour>=from&&+b.dataset.hour<to);
    arrange(slots,[group('Morning',span(0,720)),group('Afternoon & dinner',span(720,1200)),group('After eight',[
      group('Bedtime',span(1200,1320)),group('Late at night',span(1320,1440))])]);
  }
  return {position,backTo,waitUntil,restoreClock,away,present,rememberVisit,visitRow,visitRows,previewMoment,previewDay,role,parents,cast,homeKind,time,location,inBed,texts,clockNote,openBedtime,sync,locals,eldersAtPanera,showClock,visit,localTime,showText,look,notebook,saveNotebook,clue};
})();
