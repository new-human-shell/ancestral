/* The app and the counter issue the same little paper ticket. The only
   departure point is the gate in the airport of the city on the ticket. */
'use strict';
window.FarmFlights=(()=>{
  const ink='#182c45',slate='#395873',teal='#187b80',jade='#48b7ac',cream='#fff1c7',ivory='#fff9e8',
    sun='#ffd578',red='#ca5144',orange='#f38347',oak='#8f4a38',tan='#d99760',sky='#8ad2df',pea='#98be50';
  const has=id=>id==='airport';
  const city=id=>FarmTowns.all.find(c=>c.id===id);
  // Boone's airport door is the shuttle to Charlotte. Bookings made
  // before the ride need to survive arriving at the CLT terminal.
  const origin=()=>FarmTowns.here().id==='boone'?city('charlotte'):FarmTowns.here();
  const day=()=>FarmPocket.date();
  const familyDay=FarmTowns.flightDay;
  const schedule=[
    'AA6089 · ILM 4:11 PM → CLT 5:37 PM EST',
    'AA1847 · CLT 6:59 PM EST → AUS 8:59 PM CST'
  ];
  const hints={
    austin:'Pflugerville · Yayayay House',wilmington:'Wilmington, NC',charlotte:'A short walk to Waxhaw & Briarwood',
    boone:'Charlotte, then a coach up to App State',edmonton:'The University of Alberta',
    losangeles:'Griffith · Monterey Park · ELAC',seattle:'Pike Place · Puget Sound',waterloo:'University of Waterloo',newyork:'Manhattan',
    pyongyang:'조선 · 김일성광장과 만수대',
    seoul:'South Korea · BTS concert shuttle at arrivals',
    london:'Thames · Westminster',paris:'Seine · the Louvre',hyderabad:'Charminar · the Fish Building',
    changchun:'Jilin · Tram 54 & Jingyuetan',shanghai:'The Bund & Yu Garden',
    fujian:'Xiamen · the coast & the village',yunnan:'Kunming · Shilin & rice terraces',
    beijing:'Tiananmen Square · the hutongs',santabarbara:'Isla Vista & UCSB',
    saltlake:'Wasatch Walk · Judy’s',pasadena:'Burbank to the Arroyo · Piano room',
    woodstock:'Dulles to Main Street · Samia’s',rockyriver:'Cleveland to Riverside · Yoga studio',
    chapel:'Franklin Street · UNC',greenville:'Uptown · ECU',
    carlsbad:'Young house · Sage Loop',lajolla:'Nobel Drive · Aicadium at High Bluff',
    escondido:'Cherokee Lane · Zoo Safari Park',sandiego:'Waterfront · San Diego Zoo'
  };
  function family(){
    const date=day(),leg=FarmLife.get('familyFlightLeg',0);
    if(!FarmLife.household||FarmLife.visiting||date<'2026-12-20')return null;
    const stage=FarmDay.time().returnTrip;
    if(stage){
      if(stage.townId==='austin')return null;
      const connection=stage.townId==='charlotte';
      return {from:stage.townId,to:connection?'austin':'charlotte',date:familyDay,family:true};
    }
    // A boarding pass for a connection survives landing on a later date.
    // Returning to a December day still shows the original January itinerary.
    if(leg===1&&date>=familyDay)return {from:'charlotte',to:'austin',date,family:true};
    if(date>familyDay||date===familyDay&&leg!==0)return null;
    return {from:'wilmington',to:'charlotte',date:familyDay,family:true};
  }
  function current(){
    const ticket=FarmLife.get('boardingPass',null);
    if(ticket?.from===origin().id&&city(ticket.to)&&ticket.to!==ticket.from&&ticket.date===day())return ticket;
    return plans().find(ready)||null;
  }
  // A real boarding day belongs to the departure airport. A replay
  // still uses the date explicitly chosen in Space Time.
  const gateDay=t=>t?.calendar&&!FarmDay.time().preview?flightDate({begin:FarmWorld.instant()},t.from):day();
  const ready=t=>t.from===origin().id&&t.date===gateDay(t);
  const ground=t=>city(t.from).code===city(t.to).code;
  const service=t=>t.to==='boone'?'Mountain coach':'Coastal shuttle';
  function route(t){
    const a=city(t.from),b=city(t.to);
    return ground(t)?a.name+' → '+b.name:a.code+' → '+b.code+(t.family&&t.to==='charlotte'?' → AUS':t.to==='boone'?' → Boone':'');
  }
  // Return past the city picker and quote. Once a ticket changes, redraw
  // the original departures list so Back cannot revive the old ticket.
  function departures(source,list,refresh=false){
    if(list&&FarmNavigation.returnTo(list)&&!refresh)return list;
    FarmNavigation.replace();
    return open(source);
  }
  const returned=(source,list)=>[source==='phone'?'Back to Flights':'Back to departures',()=>departures(source,list),'departures'];
  // Only a confirmed airport pair and day enter the game save. The actual
  // calendar rows and imported file never leave this screen or this device.
  const canPlan=()=>!FarmLife.visiting&&!window.FarmNameless?.active;
  const validPlan=t=>t?.calendar===true&&city(t.from)&&city(t.to)&&t.from!==t.to&&
    typeof t.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(t.date)&&!!FarmVoid.plan(t.date);
  const plans=()=>{
    const saved=FarmLife.get('flightPlans');
    return canPlan()&&Array.isArray(saved)?saved.filter(validPlan):[];
  };
  const same=(t,s)=>t.from===s.from&&t.to===s.to&&t.date===s.date;
  const without=t=>plans().filter(s=>!same(t,s));
  function calendar(){
    if(!canPlan())return;
    const saved=plans(),native=window.NativeCapabilities?.request;
    const root=FarmPage.show('Calendar flights',FarmPage.fine('Pick an event. Check the two airports and the day. Only the trip you save goes into the game.')+
      '<input type="file" hidden accept=".ics,text/calendar"><small role="status" class="life-note"></small>',[
      native&&['Read phone calendar',readPhone,'phone-calendar','Next 100 events within 12 months'],
      ['Open a calendar file',()=>root.querySelector('input').click(),'calendar-file','.ics'],
      ...saved.map((t,i)=>[route(t),()=>view(t,'phone',null),'planned-'+i,t.date+' · '+city(t.to).name])
    ]);
    const status=root.querySelector('[role=status]'),owner=FarmLife.profile;
    const visible=()=>root.isConnected&&modal.open&&owner===FarmLife.profile&&canPlan();
    function pick(events,truncated=false){
      if(!visible())return;
      const flights=events.filter(e=>e.title&&e.begin&&(/\b(?:flight|flying|fly|airlines?|airways?|airport|boarding|[A-Z]{2}\s?\d{2,4})\b|✈|航班/i.test(e.title)||airports(e).length>=2));
      if(!flights.length){status.textContent=truncated?'No flights found in the first 100 events. Try a calendar file.':'No flights found. Try a calendar event with two airport codes or the word “flight”.';return;}
      FarmPage.show('Pick a flight',FarmPage.fine('Check each leg separately. You can change the game airports.'),flights.slice(0,100).map((e,i)=>
        [e.title.slice(0,160),()=>review(e),'choose-flight-'+i,flightDate(e,airports(e)[0]||origin().id)]));
    }
    function readPhone(){
      const button=root.querySelector('[data-choice=phone-calendar]');
      button.disabled=true;status.textContent='Reading the phone calendar…';
      const token='flight_'+crypto.getRandomValues(new Uint32Array(2)).join('_');
      const end=()=>{clearTimeout(timer);window.removeEventListener('native-capability',receive);button.disabled=false;};
      const fail=()=>{end();if(visible())status.textContent='Couldn’t read the calendar. Try a calendar file.';};
      function receive({detail}){
        if(detail?.token!==token)return;
        if(!Array.isArray(detail.value?.rows))return fail();
        end();status.textContent='';
        pick(detail.value.rows.map(([title,location,begin])=>({title,location,begin:Number(begin)})),detail.value.truncated);
      }
      const timer=setTimeout(fail,120000),now=Date.now();
      window.addEventListener('native-capability',receive);
      try{
        NativeCapabilities.request(token,JSON.stringify({op:'query',uri:'content://com.android.calendar/instances/when/'+now+'/'+(now+366*86400000),
          projection:['title','eventLocation','begin'],orderBy:{column:'begin'},limit:100}));
      }catch{fail();}
    }
    root.querySelector('input').onchange=async e=>{
      const file=e.target.files?.[0];e.target.value='';
      if(!file)return;
      if(file.size>5000000){status.textContent='Choose a calendar file smaller than 5 MB.';return;}
      try{
        const events=[];
        for(const block of (await file.text()).replace(/\r?\n[ \t]/g,'').split(/BEGIN:VEVENT/i).slice(1)){
          const fields=block.split(/END:VEVENT/i)[0];
          const value=key=>fields.match(new RegExp('^'+key+'(?:;[^:\\r\\n]*)?:(.*)$','im'))?.[1]?.trim()||'';
          const date=value('DTSTART').match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/);
          if(!date||value('STATUS')==='CANCELLED')continue;
          const civil=date[1]+'-'+date[2]+'-'+date[3];
          const begin=date[7]?Date.parse(civil+'T'+date[4]+':'+date[5]+':00Z'):civil;
          events.push({title:value('SUMMARY'),location:value('LOCATION'),begin});
        }
        pick(events);
      }catch{if(visible())status.textContent='Couldn’t read this file. Choose an .ics calendar.';}
    };
  }
  function airports(e){
    const words=(e.title+' '+(e.location||'')).toLowerCase().replace(/[^a-z]+/g,' ').trim().split(' ');
    const ids=[];
    for(let i=0;i<words.length;i++){
      const hit=FarmTowns.all.find(c=>c.name.toLowerCase()===words.slice(i,i+c.name.split(' ').length).join(' '))||
        FarmTowns.all.find(c=>c.code.toLowerCase()===words[i]&&!['carlsbad','lajolla','escondido','boone'].includes(c.id));
      if(hit&&!ids.includes(hit.id))ids.push(hit.id);
    }
    return ids;
  }
  function flightDate(e,id){
    if(typeof e.begin==='string')return e.begin;
    const parts=new Intl.DateTimeFormat('en-US',{timeZone:FarmWorld.zone(id),year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(e.begin);
    return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');
  }
  function review(e){
    if(!canPlan())return;
    const [start,finish]=airports(e),owner=FarmLife.profile;
    const root=FarmPage.show('Check this flight',FarmPage.text(e.title.slice(0,160))+
      '<div class="flight-plan"><label>From<select></select></label><label>To<select></select></label>'+
      '<label>Departure day<input type="date" min="1900-01-01" max="2199-12-31"></label></div>'+
      '<small role="status" class="life-note">Pick the closest game city for any missing airport.</small>',[
        ['Save flight',save,'save-plan'],['Cancel',()=>FarmNavigation.pop(),'cancel']
      ]);
    const [from,to]=root.querySelectorAll('select'),date=root.querySelector('input');
    for(const input of [from,to]){
      input.add(new Option('Choose a city',''));
      for(const c of [...FarmTowns.all].sort((a,b)=>a.name.localeCompare(b.name)))
        if(c.id!=='boone')input.add(new Option(c.code+' · '+c.name,c.id));
    }
    from.value=finish?start:origin().id;
    to.value=finish||(start!==from.value?start:'')||'';
    from.onchange=()=>{date.value=flightDate(e,from.value||origin().id);};
    from.onchange();
    function save(){
      if(!canPlan()||owner!==FarmLife.profile)return;
      const t={calendar:true,from:from.value,to:to.value,date:date.value};
      if(!validPlan(t)){root.querySelector('[role=status]').textContent='Pick two different cities and a date.';return;}
      const flightPlans=[...without(t),t].sort((a,b)=>a.date.localeCompare(b.date));
      if(FarmLife.merge({flightPlans})){FarmNavigation.replace();calendar();}
    }
  }
  function open(source='phone'){
    if(resume())return;
    const at=origin(),pass=current(),home=family(),{show,fine}=FarmPage;
    const saved=FarmLife.get('usedPasses',[]).filter(t=>city(t?.to)&&city(t?.from)&&t.date<=day());
    const last=saved[0],note=source==='phone'?'Board at '+at.code+' airport · Gate 1':'Gate 1 · beside the big window';
    const list=show(source==='phone'?'Flights':source==='board'?'Gate 1':'Tickets',fine(at.name+' · '+gateDay(pass))+fine(note),[
      pass&&[route(pass),()=>view(pass,source,list),'my-pass',city(pass.to).name],
      home&&[home.to==='austin'?'Austin connection':'Family trip · Jan 2',()=>view(home,source,list),'family-pass',route(home)],
      [pass?'Change my flight':'Book a flight',()=>choose(source,list),'book-flight',pass?'Replaces today’s ticket':'Free one-way ticket'],
      source==='phone'&&canPlan()&&['Calendar flights',calendar,'calendar-flights','Pick a flight or see saved trips'],
      !pass&&last&&['Ticket stubs',()=>stubs(saved,source,list),'stubs',route(last)],
      !window.FarmNameless?.active&&source==='phone'&&window.FarmAirPass?.open&&['Flight wallet',()=>FarmAirPass.open(null,()=>departures(source,list)),'air-wallet','Recover an upgrade or check a receipt']
    ],'flights');
    return list;
  }
  function stubs(rows,source,list,i=0){
    const t=rows[i],root=FarmPage.show('Ticket stubs',picture(t)+FarmPage.fine(t.date+' · '+city(t.to).name),[
      i>0&&['Newer',()=>stubs(rows,source,list,i-1),'newer'],
      i+1<rows.length&&['Older',()=>stubs(rows,source,list,i+1),'older'],returned(source,list)
    ],'flights');
    print(root,t,true);
  }
  function choose(source,departuresList){
    const from=origin().id;
    function region(name,list){
      const towns=list.filter(id=>id!==from&&id!==FarmTowns.here().id).map(city).filter(Boolean);
      const options=towns.map(c=>[c.name,()=>view({from,to:c.id,date:day()},source,departuresList,true),'to-'+c.id,hints[c.id]]);
      return !towns.length?null:towns.length===1?options[0]:FarmPage.group(name,options,towns.map(c=>c.name).join(' · '));
    }
    const choices=[
      FarmPage.group('North America',[
        region('Carolina',['charlotte','wilmington','boone','chapel','greenville']),
        FarmPage.group('Pacific',[region('Southern California',['santabarbara','losangeles','escondido','carlsbad','lajolla','sandiego','pasadena']),region('Northwest',['seattle'])].filter(Boolean)),
        FarmPage.group('Central & Northeast',[region('Inland',['austin','edmonton','saltlake']),region('Great Lakes & Atlantic',['waterloo','newyork','rockyriver','woodstock'])])
      ],'US & Canada'),
      region('Europe',['london','paris']),FarmPage.group('Asia',[region('South Korea',['seoul']),region('North Korea',['pyongyang']),region('India',['hyderabad']),region('Northern China',['beijing','changchun']),region('East China',['shanghai','fujian']),region('Southwest China',['yunnan'])].filter(Boolean))
    ];
    FarmPage.show('Where to?',FarmPage.fine('From '+city(from).name+' · '+day()),choices,'flights');
  }
  const picture=t=>FarmPage.canvas(166,54,route(t)+' · '+t.date+' · Gate 1');
  function view(t,source,list,buy=false){
    const to=city(t.to);
    const info=t.family?'Jason, Mei, Luna & Ramya · Jan 2, 2027':
      ground(t)?service(t)+' · same gate':hints[t.to];
    const stage=t.family&&FarmDay.time().returnTrip;
    const flying=stage&&FarmReturnCabins.has(stage.map);
    let action;
    if(stage){
      if(flying)action=['Back to our seats',()=>FarmReturnTrip.board(stage.map),'family-cabin'];
      else if(stage.map==='airport')action=[t.from==='charlotte'?'Go to the connecting gate':'Go to check-in',
        ()=>FarmReturnTerminals.start(t.from),'family-terminal'];
      else action=['Go to check-in',()=>FarmReturnTrip.airport(t.from),'family-terminal','Jump to 2:10 PM Eastern'];
    }else if(buy){
      action=['Get free ticket',()=>{
        if(!ready(t))return departures(source,list,true);
        if(FarmLife.merge({boardingPass:t}))view(t,source,departures(source,list,true));
      },'buy-ticket',current()?'Replaces the ticket in your phone':''];
    }else if(!ready(t)){
      action=['Keep ticket',closeModal,'not-yet',(t.date>gateDay(t)?'Board '+(t.family?'Jan 2':t.date)+' in ':'Board in ')+city(t.from).name+' · '+city(t.from).code];
    }else if(source==='board'){
      action=['Board for '+to.name,()=>depart(t),'board-flight'];
    }else{
      action=['Keep ticket',closeModal,'pocket-ticket','Board later at '+city(t.from).code+' · Gate 1'];
    }
    const inAirport=FarmGame.inspect().area==='airport';
    const heading=!stage&&!buy&&ready(t)&&source!=='board';
    const gate=heading&&(inAirport?
      ['Walk to Gate 1',()=>{closeModal();FarmGame.walkTo({kind:'look',id:'board'});},'walk-gate']:
      FarmOverworld.localRides().stops.some(stop=>stop.id==='airport')&&
      ['Ride to Gate 1',()=>FarmGlobe.toGate(),'ride-gate','Free ride to '+city(t.from).code+' airport']);
    const root=FarmPage.show(buy?to.name:route(t),picture(t)+FarmPage.fine(info)+itinerary(t),[
      gate,action,
      buy?['Choose another city',()=>FarmNavigation.pop()||choose(source,list),'choose']:returned(source,list),
      !buy&&!t.family&&['Cancel ticket',()=>{
        if(FarmLife.merge(t.calendar?{flightPlans:without(t)}:{boardingPass:null}))departures(source,list,true);
      },'cancel-pass']
    ],'flights');
    print(root,t,false);
  }
  function print(root,t,used){
    const {box,r,line,text}=FarmPlacesArt.kit(root.querySelector('canvas'));
    const shade=used?slate:teal;
    r(0,0,166,54,cream);r(0,0,166,13,shade);r(0,13,166,1,sun);
    text(57,4,ground(t)?service(t).toUpperCase():t.family?'FAMILY PASS':'BOARDING PASS',ivory);text(142,4,'GATE 1',ivory);
    text(24,20,city(t.from).code,ink,2);text(88,20,ground(t)?'BUS':city(t.to).code,ink,2);
    line(43,24,67,24,red,2);line(62,19,67,24,red,2);line(62,29,67,24,red,2);
    text(55,39,city(t.to).name.toUpperCase(),shade);
    for(let i=0;i<54;i+=4)r(116,i,1,2,tan);
    for(let i=0;i<19;i++)r(124+i*2,19,1+Number(i%5===0),15,ink);
    if(used){box(124,20,37,12,red,oak,sun);text(142,24,'USED',ivory);}
    text(141,39,t.date,ink);
  }
  // All clocks here measure elapsed wall time, never the user's story date.
  // Keep one independent record for a boarded leg so a day rollover, a new
  // save location or a closed window cannot invalidate an occupied seat.
  function active(){
    const t=FarmLife.get('activeFlight',null);
    return t&&city(t.from)&&city(t.to)&&/^[0-9a-f]{32}$/.test(t.flightId)&&
      Number.isFinite(t.startedAt)&&Number.isFinite(t.endsAt)&&Number.isFinite(t.hours)&&t.hours>0?t:null;
  }
  function itinerary(t){
    if(ground(t))return '';
    const plan=FarmFlightTimes.plan(t);
    const times=t.family?schedule.slice(t.to==='charlotte'?0:1).map(s=>FarmPage.fine(s)).join(''):'';
    if(t.family&&FarmDay.time().returnTrip)return times;
    if(t.family&&t.to==='charlotte'){
      const next=FarmFlightTimes.plan({from:'charlotte',to:'austin'});
      return times+FarmPage.fine(plan.hours+' min to Charlotte · Change at Gate 1 · '+next.hours+' min to Austin'+
        ' · '+(plan.hours+next.hours)+' real minutes total');
    }
    return times+FarmPage.fine(plan.hours+' flight hour'+(plan.hours===1?'':'s')+' · '+plan.hours+' real minute'+(plan.hours===1?'':'s')+
      (plan.via?' · Via '+plan.via:' · Direct'));
  }
  function valid(t){
    const held=t.family?family():t.calendar?plans().find(s=>same(t,s)):current();
    return held?.from===t.from&&held.to===t.to&&ready(t)&&FarmGame.inspect().area==='airport';
  }
  const matches=t=>active()?.flightId===t.flightId;
  function land(t){
    if(t.flightId?!matches(t):!valid(t))return false;
    const usedPasses=[t,...FarmLife.get('usedPasses',[])].slice(0,32);
    const finished=t.family?{familyFlightLeg:t.to==='charlotte'?1:2}:t.calendar?{flightPlans:without(t)}:{boardingPass:null};
    if(!FarmLife.merge({...finished,activeFlight:null,usedPasses}))return false;
    closeModal();
    if(t.family&&t.to==='austin')FarmGame.goHome();
    else if(t.to==='boone')FarmTowns.coach();
    else FarmTowns.arrive(t.to);
    FarmGame.note(t.family&&t.to==='charlotte'?'Austin connection · Gate 1':t.to==='boone'?'The Boone coach pulls up at App State.':city(t.to).name+' · '+hints[t.to],5);
    return true;
  }
  function coach(t){
    const ride=city(t.from).name+' · '+(t.to==='boone'?'Coach':'Shuttle')+' to '+city(t.to).name;
    const root=FarmPage.show(route(t),FarmPage.canvas(164,74,ride)+FarmPage.fine(ride),[
      [t.to==='boone'?'Get off the coach':'Get off the shuttle',()=>land(t),'land']
    ],'flights');
    const pad=root.querySelector('canvas'),a=FarmPlacesArt.kit(pad),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const night=FarmDay.time().night;
    FarmElsewhere.ui.motion(pad,s=>{
      const p=Math.min(1,s/(quiet ? .55 : 2.6));
      journey(a,true,night,quiet ? .5 : p);
      if(p>=1){land(t);return false;}
    },24);
  }
  function depart(t){
    if(resume())return;
    if(!valid(t))return open();
    if(ground(t))return coach(t);
    const plan=FarmFlightTimes.plan(t),startedAt=Date.now();
    const flightId=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
    const leg={...t,flightId,startedAt,endsAt:startedAt+plan.ms,hours:plan.hours,via:plan.via||''};
    if(FarmLife.merge({activeFlight:leg}))cabin(leg);
  }
  function resume(){
    const flight=active();
    if(!flight||!FarmGame.isOpen())return false;
    // A saved flight from an older version must not cover a Space Time
    // cabin with the old aircraft timer. Keep its original receipt intact.
    if(flight.family&&FarmDay.time().returnTrip)return false;
    cabin(flight);return true;
  }
  // Android can recreate a WebView after checkout or after a long absence.
  // Let the checkout or another in-progress dialog handle its own return.
  function foreground(){
    if(document.hidden||document.readyState!=='complete')return;
    setTimeout(()=>{
      if(!document.hidden&&window.FarmGame?.isOpen()&&!modal.open)resume();
    },0);
  }
  window.addEventListener('pageshow',foreground);
  window.addEventListener('focus',foreground);
  document.addEventListener('visibilitychange',foreground);
  function skip(t,pill){
    if(!matches(t))return;
    // Persist arrival first so closing during the animation does not cost a
    // second token. The effect belongs only to the paid-for leg.
    const done={...t,endsAt:Date.now()};
    if(!FarmLife.merge({activeFlight:done}))return;
    if(!pill||matchMedia('(prefers-reduced-motion: reduce)').matches)return land(done);
    const root=FarmPage.show('Cabin Nap',FarmPage.canvas(164,74,'The cabin fades to black')+
      FarmPage.fine('Next stop · '+city(t.to).name),[],'cabin');
    const pad=root.querySelector('canvas'),a=FarmPlacesArt.kit(pad);
    root.classList.add('air-nap');
    FarmElsewhere.ui.motion(pad,s=>{
      journey(a,false,true,.8+.12*Math.min(1,s));
      a.r(0,0,a.w,a.h,'rgba(0,0,0,'+Math.min(1,s*1.6)+')');
      if(s>=1.05){
        if(matches(done)&&land(done)&&document.body.animate)
          document.body.animate([{filter:'brightness(0)'},{filter:'brightness(1)'}],{duration:420});
        return false;
      }
    },24);
  }
  function cabin(t){
    if(!matches(t))return;
    if(Date.now()>=t.endsAt){
      if(!land(t))FarmPage.show('Arrived',FarmPage.text('Make room in your save to finish this flight.'),[
        ['Finish landing',()=>land(t),'land']
      ],'flights');
      return;
    }
    const premium=window.FarmAirPass?.premium?.()===true,dest=city(t.to);
    const pending=window.FarmAirPass?.pending?.();
    function upgrades(){
      if(!matches(t))return;
      if(Date.now()>=t.endsAt)return land(t);
      window.FarmAirPass.open(t,()=>{if(matches(t))resume();},pill=>skip(t,pill));
    }
    const path=t.via?'Via '+t.via:t.to==='boone'?'Coach from Charlotte':t.family&&t.to==='charlotte'?'Change for Austin':'Direct';
    const root=FarmPage.show(route(t),
      '<section class="air-window">'+FarmPage.canvas(164,74,'Flying to '+dest.name)+
      '<div class="air-stats"><div><strong>'+esc(dest.name)+'</strong><small>'+esc(path)+'</small></div><div><strong role="timer"></strong><small>until arrival</small></div></div>'+
      '<progress aria-label="Flight progress" max="1" value="0"></progress></section>'+
      '<div class="air-options">'+FarmPage.fine('Landing is free. The timer runs even with the app closed. Reopen Flights to return.')+'</div>',[
        window.FarmNameless?.active?['Skip flight',()=>skip(t,false),'skip-flight']:premium?['Skip flight',()=>{if(window.FarmAirPass?.premium?.())skip(t,false);else resume();},'skip-flight','Flight pass active']:
          window.FarmAirPass?.open&&[pending?'Finish checkout':'Flight upgrades',upgrades,'upgrades',
            pending?'Check the status of your purchase':'Optional · 50¢ Cabin Nap or $5 lifetime pass · real USD'],
        ['Close for now',closeModal,'keep-flying']
      ],'cabin');
    const pad=root.querySelector('canvas'),a=FarmPlacesArt.kit(pad),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const counter=root.querySelector('[role=timer]'),bar=root.querySelector('progress');
    // The frame loop stops when the wallet covers this view. Resume from
    // the saved flight clock, including an arrival while the wallet was open.
    root.closest('form').addEventListener('farm-resume',()=>{
      if(matches(t)){FarmNavigation.replace();resume();}
    });
    let prior=-1;
    function tick(elapsed){
      if(!matches(t))return false;
      const left=Math.max(0,t.endsAt-Date.now()),seconds=Math.ceil(left/1000);
      const progress=Math.max(0,Math.min(1,1-left/(t.hours*60000)));
      if(seconds!==prior){
        prior=seconds;
        counter.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
        bar.value=progress;
      }
      if(!left){
        if(!land(t)&&root.isConnected){
          counter.textContent='Arrived';
          root.querySelector('.life-actions').replaceChildren();
          FarmPage.actions([['Finish landing',()=>land(t),'land']],root.querySelector('.life-actions'));
        }
        return false;
      }
      journey(a,false,FarmDay.time().night,progress,quiet?0:elapsed);
    }
    if(tick(0)===false)return;
    FarmElsewhere.ui.motion(pad,tick,quiet?2:12);
  }
  function use(t){
    if(!t.flights)return false;
    if(resume())return true;
    if(t.id==='board'){
      const ticket=current()||family();
      if(ticket&&ready(ticket))return view(ticket,'board');
    }
    open(t.id);
    return true;
  }
  // The little red tail is visible both through the glass and in flight.
  function aircraft({r,f,line,e},x,y){
    f([[x+26,y+2],[x+12,y-8],[x+18,y-8],[x+39,y+2]],slate);
    f([[x,y-11],[x+7,y-11],[x+14,y],[x+48,y],[x+57,y+6],[x+51,y+9],[x+15,y+9],[x+2,y+4]],ink);
    f([[x+1,y-10],[x+6,y-10],[x+14,y+1],[x+6,y+1]],red);
    line(x+4,y-4,x+8,y-5,sun,2);
    f([[x+3,y+1],[x+47,y+1],[x+55,y+6],[x+50,y+8],[x+16,y+8],[x+3,y+4]],ivory);
    r(x+15,y+6,36,2,jade);r(x+44,y+2,5,2,slate);
    for(let i=12;i<=38;i+=3)r(x+i,y+3,2,2,slate);
    f([[x+27,y+5],[x+36,y+5],[x+17,y+15],[x+11,y+15]],slate);
    line(x+13,y+14,x+27,y+5,sky);
    e(x+29,y+10,5,2,ink);r(x+25,y+9,8,2,teal);r(x+32,y+9,2,2,jade);
  }
  function journey(a,road,night,p,elapsed=0){
    const {e,r,line,box}=a;
    a.horizon(65,night);
    for(let i=0;i<8;i++){
      const x=185-(Math.floor(p*(i%2?150:310)+elapsed*(i%2?5:10))+i*79)%210,y=9+i*7;
      const c=night?'#636999':i%2?'#fae8d9':'#e4f4f0';
      e(x,y,19,3,c);e(x+5,y-3,9,4,c);e(x-4,y-2,6,4,c);
    }
    r(0,64,164,10,night?ink:teal);
    if(road){
      r(0,57,164,14,slate);
      for(let j=0;j<9;j++)r(j*22-(Math.round(p*262)%22),68,14,2,cream);
      const x=Math.round(24+80*p);
      box(x,40,42,22,red,ink,sun);r(x+1,43,40,10,sky);r(x+1,54,40,2,sun);
      for(let i=0;i<6;i++)r(x+6+i*6,43,1,10,ink);
      for(const u of [x+8,x+34]){e(u,62,4,4,ink);e(u,62,2,2,ivory);}
    }else aircraft(a,Math.round(4+100*p),Math.round(45-16*Math.sin(Math.PI*p)+2*Math.sin(elapsed*1.3)));
    line(0,73,Math.round(164*p),73,sun);
  }
  function map(t){
    const at=FarmTowns.here(),terminal=FarmReturnTerminals.airport(at.id,t,aircraft);
    if(terminal)return terminal;
    const w=240,h=212,canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(canvas),{box,r,e,f,line,text}=a,night=t.minutes<360||t.minutes>=1170;
    const blocks=[],block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    const spawn={x:120,y:163},korea=at.id==='pyongyang';
    const targets=[
      {kind:'portal',id:'exit',verb:korea?'시내로':'Walk into town',label:korea?'평양 시내로':at.name+' · walk into town',dir:'down',to:'town-walk',
        x:120,y:200,arrival:spawn,hitbox:{x:92,y:181,w:56,h:30}},
      {kind:'look',flights:true,id:'tickets',verb:korea?'표 사기':'Tickets',label:korea?'매표소':'Tickets',x:51,y:113,hitbox:{x:13,y:49,w:79,h:60}},
      {kind:'look',flights:true,id:'board',verb:korea?'탑승하기':'Gate 1',label:korea?'제1탑승구':'Gate 1 · board here',x:185,y:113,hitbox:{x:152,y:47,w:67,h:62}}
    ];
    a.horizon(61,night);
    const snow=at.id==='edmonton'&&(t.month>=10||t.month<4);
    r(0,58,w,17,snow?'#e2efe2':night?'#314451':'#8bb065');
    r(0,62,w,9,slate);
    for(let x=3;x<w;x+=12)r(x,65,7,1,cream);
    for(let x=22;x<220;x+=23){
      r(x,58,2,2,sun);r(x+7,71,1,2,sky);
    }
    // Control tower, runway and apron.
    box(68,33,7,28,cream,slate);r(67,47,9,3,red);r(67,55,9,3,red);
    box(63,30,17,9,teal,ink,sky);r(61,28,21,3,ink);r(71,20,1,9,ink);r(70,19,3,2,red);
    e(119,68,29,2,ink);aircraft(a,93,54);
    r(111,62,2,5,ink);r(136,62,2,5,ink);
    for(const x of [3,39,81,157,199,235]){
      r(x-1,0,4,75,ink);r(x,0,1,75,sky);
      f([[x+4,10],[x+10,10],[x-1,31],[x-1,20]],'#ffffff26');
    }
    r(0,14,w,3,slate);r(0,14,w,1,sky);
    for(const y of [0,73])box(0,y,w,8,slate,ink,sky);
    for(const x of [19,212]){line(x,1,x,18,ink);box(x-9,16,20,6,orange,ink,cream);r(x-6,21,14,2,sun);}
    box(94,0,52,23,teal,ink,sky);text(120,7,korea?'평양':at.code,cream,2);
    // Honey-colored tile with a terrazzo border and a clear central aisle.
    r(0,81,w,h-81,'#b88a75');
    for(let y=81;y<h;y+=13)for(let x=0;x<w;x+=16){
      const n=FarmArt.noise(x,y);
      r(x,y,15,12,['#e9bd8a','#efc795','#edc18e'][n%3]);
      r(x+1,y,14,1,'#ffe5ae');r(x+5+n%6,y+4,2,1,'#c29371');
    }
    for(const x of [3,233,97,139]){r(x,85,3,h-86,teal);r(x,85,1,h-86,jade);}
    for(const x of [0,w-5])r(x,0,5,h,ink);
    // Mosaic compass set into the middle of the departures hall.
    e(120,122,15,12,tan);e(120,122,14,11,cream);e(120,122,13,10,teal);
    for(const [dx,dy] of [[0,-9],[11,0],[0,9],[-11,0]]){
      f([[120+dx,122+dy],[120+dy/4,122+dx/4],[120-dy/4,122-dx/4]].map(([x,y])=>[Math.round(x),Math.round(y)]),dy<0?sun:cream);
    }
    e(120,122,2,2,red);
    // Ticket counter under the split-flap board.
    block('tickets',14,83,78,23);
    box(22,47,68,35,ink,slate,sky);text(56,52,korea?'매표소':'TICKETS',sun,2);
    for(const [i,col] of [teal,jade,sky].entries()){
      r(24,67+i*4,18+i%2*7,2,col);r(54,67+i*4,9+i,2,cream);r(72,67+i*4,6,2,sun);
    }
    box(14,86,77,21,oak,ink,cream);box(12,82,81,9,tan,ink,cream);
    for(let x=18;x<89;x+=4)r(x,91,2,13,tan);
    box(31,92,43,11,red,oak,sun);text(52,95,korea?'수속':'CHECK IN',ivory);
    for(const x of [25,66]){
      box(x,74,14,10,slate,ink,sky);r(x+2,77,9,3,sky);r(x+5,84,4,2,ink);
    }
    r(48,84,12,4,cream);r(49,85,5,1,red);
    // Gate scanner and glass ramp.
    block('board',160,83,52,23);
    box(162,47,49,54,teal,ink,sky);box(158,45,57,17,ink,slate,sun);text(186,49,korea?'탑승구':'GATE 1',ivory,2);
    for(const x of [165,187]){
      box(x,62,21,38,'#63aab5',ink,sky);r(x+3,64,3,28,'#b4e6de');r(x,85,20,3,slate);
    }
    box(157,korea?94:96,59,korea?12:8,teal,ink,jade);text(186,97,korea?'제1탑승구':'BOARD HERE',cream);
    box(153,79,13,27,slate,ink,sky);box(150,78,18,12,ink,slate,sky);r(154,81,10,4,pea);
    for(const x of [22,167]){
      const y=160;
      block('seats-'+x,x,y-10,51,13);
      for(let i=0;i<3;i++){
        const u=x+i*17;e(u+8,y,10,3,'#5b354458');
        for(const k of [1,13])r(u+k,y-11,3,13,slate);
        box(u,y-23,17,14,teal,ink,jade);box(u,y-12,17,9,slate,ink,sky);
        r(u+2,y-10,13,4,teal);r(u+2,y-20,2,7,jade);
      }
      // Paired potted palms at the curbside doors.
      const u=x+19;
      block('plant-'+x,u-7,189,15,13);
      e(u,201,13,3,'#71545677');box(u-7,187,15,14,red,oak,orange);r(u-8,186,17,3,oak);
      r(u-1,174,3,14,oak);
      for(const dx of [-13,13,-8,9,0]){
        const v=165+Math.abs(dx);
        line(u,184,u+dx,v,teal,2);e(u+dx,v,4,6,teal);e(u+dx-1,v-1,3,5,dx%2?pea:jade);
      }
    }
    box(91,182,59,29,teal,ink,jade);text(120,187,korea?'출구':'EXIT',cream,2);
    for(let i=0;i<5;i++)r(115+i,200+i,11-2*i,1,sun);
    if(korea){
      box(136,120,87,19,'#9d292d',ink,sun);
      text(179,125,'김일성광장',ivory,2);
      targets.push({kind:'portal',id:'square-bus',verb:'뻐스 타기',label:'김일성광장행 뻐스',
        to:'pyongyang-square',dir:'up',x:147,y:140,arrival:{x:147,y:149},hitbox:{x:136,y:120,w:87,h:19}});
    }
    if(at.id==='seoul'){
      box(134,119,80,19,'#723e99',ink,'#efbdf6');
      text(174,123,'BTS CONCERT',ivory);text(174,130,'FREE SHUTTLE',sun);
      targets.push({kind:'portal',id:'concert-bus',verb:'To the concert',label:'BTS concert · free shuttle',
        to:'seoul-concert',dir:'up',x:147,y:140,arrival:{x:147,y:149},hitbox:{x:134,y:115,w:80,h:24}});
    }
    FarmReturnTerminals.addGate(at.id,a,targets);
    return {name:korea?'평양국제비행장':at.code+' · '+at.name+' airport',w,h,blocks,targets,spawn,spots:{},seats:[],
      bounds:{x:9,y:84,w:w-18,h:h-91},paint(d,p,clock){
        d.drawImage(canvas,0,0);
        if(clock%2<1){p.rect(70,19,3,2,sun);p.rect(155,82,8,2,cream);}
        for(let i=0;i<3;i++)p.rect(109+10*i,72,2,1,i===Math.floor(clock*3)%3?cream:orange);
      }};
  }
  return {map,open,use,has,resume,family,schedule,calendar,aircraft};
})();
