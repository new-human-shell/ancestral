/* Each stop describes a door, a civil date, or both. Moving through tabs
   and opening a person's history never changes the clock. */
'use strict';
window.FarmSpaceAtlas=(()=>{
  const {profile,ids}=FarmPeople;
  const label=id=>[profile(id).called||profile(id).first,profile(id).family].filter(Boolean).join(' ');
  const portrait=id=>'portrait:'+id;
  const years=(start,n)=>Array.from({length:n},(_,i)=>start+i);
  const date=n=>String(n).replace(/^(\d{4})(\d{2})(\d{2})$/,'$1-$2-$3');
  const landmark=(kind,i)=>'map:'+kind+':'+i;
  const schools=[
    ['winter-park','Winter Park Elementary School','Wilmington · K–5'],
    ['roland-grise','Roland Grise Middle School','Wilmington · Knights','roland grice rolling rice'],
    ['hoggard','John T. Hoggard High School','Wilmington · Vikings','jth'],
    ['boone','Appalachian State University','Boone · Duck Pond','app state asu'],
    ['cfcc','Cape Fear Community College','Downtown Wilmington','cfcc'],
    ['chapel-campus','UNC Chapel Hill','Chapel Hill · The Pit','university of north carolina unc'],
    ['greenville-campus','East Carolina University','Greenville · Wright Circle','ecu'],
    ['losangeles-elac','East Los Angeles College','Monterey Park','elac community college'],
    ['santabarbara','UC Santa Barbara','Santa Barbara · By the sea','ucsb university of california'],
    ['ualberta','University of Alberta','Edmonton · CAB','ualberta'],
    ['waterloo-campus','University of Waterloo','Waterloo · Davis Centre'],
    ['alumni-ilam','University of Canterbury','Christchurch · Ilam','new zealand','kite'],
    ['alumni-gw','George Washington University','Washington, DC · Foggy Bottom','gwu','abbey'],
    ['alumni-miami','University of Miami','Coral Gables · Florida','','cynthia-clegg'],
    ['alumni-sonoma','Sonoma State University','Rohnert Park · California','','eileen'],
    ['alumni-hopkins','Johns Hopkins University','Baltimore · Maryland · affiliation, date unknown','jhu hopkins','jim']
  ];
  const codes={roland:'roland-grise',waterloo:'waterloo-campus',elac:'losangeles-elac',ucsb:'santabarbara',chapel:'chapel-campus',ecu:'greenville-campus'};
  const campus={jason:'boone',pearson:'boone',mei:'losangeles-elac',ramya:'waterloo-campus',judy:'chapel-campus',susie:'chapel-campus',
    jarrod:'cfcc',brian:'cfcc',mullis:'cfcc',sheila:'cfcc','jeff-keller':'greenville-campus',
    ...Object.fromEntries(schools.filter(s=>s[4]).map(s=>[s[4],s[0]]))};
  const landmarks=[
    ['neighbor-jarrod-yard','Jarrod’s house','Wilmington','house'],
    ['neighbor-gage','Gage and Campbell’s house','Wilmington','house'],
    ['neighbor-scott','Pine Street','Wilmington','cottage'],
    ['nhrmc','New Hanover Regional Medical Center','Wilmington · Hospital','hospital'],
    ['food-pine-valley','Pine Valley Library','Wilmington','library'],
    ['food-riverwalk','Riverwalk','Downtown Wilmington','boat'],
    ['briarwood','Briarwood Farm','Waxhaw · Helen’s farmhouse','barn'],
    ['briar-cabin','Beth and Jerry’s cabin','Briarwood Farm · Waxhaw','cottage'],
    ['bodega-bay','Bodega Bay','California · The family album','port'],
    ['bodega-house','Eileen’s house','Bodega Bay · California','house'],
    ['cep-court','The CEP','UC Santa Barbara · Psychology','library'],
    ['end-of-time','The End of Time','Upper West Void','star']
  ];
  function places(){
    return [...schools.map(([id,name,hint,terms,who],i)=>({id,name,hint,terms,who,icon:landmark('school',i)})),
      ...landmarks.map(([id,name,hint,icon],i)=>({id,name,hint,icon:icon==='star'?icon:landmark(icon,i)}))]
      .filter(p=>p.who?window.FarmAlumni?.canVisit(p.who):FarmElsewhere.isArea(p.id));
  }
  function door(id){
    if(!FarmSpaceTime.allowed()||!FarmGame.isOpen())return false;
    const key=Object.hasOwn(codes,id)?codes[id]:id;
    const dest=places().find(p=>p.id===key);
    if(!dest)return false;
    if(dest.who)return FarmAlumni.visit(dest.who);
    FarmFollow.end();
    if(FarmTowns.guiding)FarmTowns.guide('');
    if(key==='end-of-time')FarmEndOfTime.enter();
    else FarmGame.visitPlace(key);
    return true;
  }
  function school(id){
    if(!Object.hasOwn(campus,id)||!FarmGame.isOpen()||FarmLife.visiting)return false;
    if(!FarmSpaceTime.allowed())return false;
    return door(campus[id]);
  }
  function people(){
    const trip=window.FarmDay?.time().returnTrip;
    return ids.map(id=>{
      const p=profile(id),name=label(id);
      const terms=[p.first,p.called,p.full,p.aliases,p.native,p.formerly,p.from,p.study?.school,p.study?.major,
        p.school,p.major,p.education,p.affiliation,p.home?.place,p.work,p.jobs].flat(2).filter(Boolean).join(' ');
      const stop=trip&&FarmReturnTrip.party.includes(id)?trip.label:'';
      const hint=[p.native,stop||p.home?.place||p.study?.school||p.school||p.from].filter(Boolean).join(' · ');
      return {id,name,hint,terms,icon:portrait(id)};
    }).sort((a,b)=>a.name.localeCompare(b.name));
  }
  const visits={
    gage:'neighbor-gage',campbell:'neighbor-gage',helen:'grandma',scott:'neighbor-scott',sheila:'neighbor-scott','jeff-keller':'food-riverwalk',
    'janelle-keller':'pasadena-home',samia:'woodstock-home',eileen:'bodega-house',
    'cynthia-clegg':'newyork-street',beth:'briar-cabin',jerry:'briar-cabin',chris:'briar-cabin',
    abbey:'rockyriver-home',brian:'newyork-street',
    jarrod:'neighbor-jarrod-up',judy:'saltlake-home',jing:'fujian-home'
  };
  // A profile's city and the nearest campus are not a person's location.
  // Check the actual cast at tap time, even when the picker was left open.
  function faceStop(id,t){
    const key=id.replace(/^mei-/,'');
    const match=p=>!p.pet&&(p.cardKey===id||p.neighborKey===id||p.historyId===key||
      p.id==='past:'+id||(!FarmDay.parents(id)&&FarmCast.forScene(p.id)===id)||
      (id==='mandi'&&p.id==='past:wilmington-mandi'));
    if(id==='jing'&&FarmJing.lunch(t))return {place:'town',actor:'past:jing'};
    const tried=new Set();
    function at(place){
      if(!place||tried.has(place)||!FarmElsewhere.isArea(place))return;
      tried.add(place);
      const actor=FarmElsewhere.locals(place,t).find(match);
      if(actor)return {place,actor:actor.id};
    }
    const usual=id==='robert-young'?FarmRobert.location(t):id==='jing'?FarmJing.where(t):
      FarmFamilyHistory.find(key,t)?.door||visits[id];
    const stop=at(usual);
    if(stop)return stop;
    // People away from their usual door can be in class, on a side trip,
    // or working a shift. Use stable scene IDs even for people with namesakes.
    for(const p of FarmOverworld.world().byId.values()){
      if(p.personal||p.note||p.district.id==='river')continue;
      const found=at(p.id);
      if(found)return found;
    }
  }
  // A midweek class date, never a claim about the precise first day.
  function classDay(y){
    const d=new Date(Date.UTC(y,8,15));
    d.setUTCDate(15+(10-d.getUTCDay())%7);
    return d.toISOString().slice(0,10)+' 10:30';
  }
  function memories(){
    const rows=[];
    function event(id,name,stamp,place,characters,icon,terms=''){
      const names=characters.map(label).join(' · ');
      const hint=[stamp,place?names:'Stay here'].filter(Boolean).join(' · ');
      rows.push({id,name,stamp,place,characters,hint,terms:terms+' '+names,icon});
    }
    for(const id of ids){
      const p=profile(id),name=label(id);
      const room=id==='ramya'?'newyork-home':id==='mei'?'beijing-home':null;
      if(p.born)event('born-'+id,name+' · Birthday',date(p.born)+' 12:00',room,[id],portrait(id),'birth born');
      if(p.study&&campus[id]){
        const s=p.study;
        event('study-'+id,s.school,classDay(s.start),campus[id],[id],portrait(id),s.major||'');
      }
    }
    for(let grade=0;grade<=12;grade++){
      const school=grade<6?0:grade<9?1:2;
      const names=['jason'];
      if(grade>=6)names.push('brian','jarrod');
      if(grade>=10)names.push('judy','mandi');
      event('grade-'+grade,schools[school][1]+' · '+(grade?'Grade '+grade:'Kindergarten'),
        classDay(1992+grade),schools[school][0],names,landmark('school',school));
    }
    for(const [stamp,place,name,characters,icon] of [
      ['2003-04-11 11:00','beijing-home','Mei Mei turns eight',['mei'],'city:beijing'],
      ['2004-05-22 14:00','hyderabad-home','Ramya turns three',['ramya'],'city:hyderabad'],
      ['2010-09-15 12:30','ualberta','Jason at the University of Alberta',['jason'],'city:edmonton'],
      ['2011-08-06 12:00',null,'Abbey and Stephen · Wedding day',['abbey','stephen'],'heart'],
      ['2012-03-01 17:30','hyderabad-home','An evening in Hyderabad',['ramya'],'city:hyderabad'],
      ['2012-05-22 17:00','hyderabad-home','Ramya turns eleven',['ramya'],'heart'],
      ['2013-04-11 18:00','losangeles-monterey','Mei Mei turns eighteen',['mei'],'heart'],
      ['2014-09-10 10:00','losangeles-elac','A class in Monterey Park',['mei'],'city:losangeles'],
      ['2014-09-28 14:00','bodega-house','A photo in Bodega Bay',['eileen','jim'],'map:photo'],
      ['2015-04-11 12:00','santabarbara','Mei Mei in Santa Barbara',['mei'],'city:santabarbara'],
      ['2019-05-22 10:00','waterloo-campus','Ramya turns eighteen',['ramya'],'heart'],
      ['2020-11-04 10:00','waterloo-campus','A morning at the Davis Centre',['ramya'],'city:waterloo'],
      ['2022-05-22 17:00','seattle-home','Ramya turns twenty-one',['ramya'],'city:seattle'],
      ['2023-08-17 17:00','seattle-home','An evening in Seattle',['ramya'],'city:seattle'],
      ['2023-09-21 10:00','london-street','Meet under the clock',['ramya'],'city:london'],
      ['2023-10-31 18:00','london-river','Halloween on the Thames',['ramya'],'map:bridge'],
      ['2024-02-25 11:00','paris-street','A Sunday in Paris',['ramya'],'city:paris'],
      ['2026-12-25 17:59','neighbor-jarrod-up','Christmas at Jarrod’s house',['jarrod','jason'],'map:music']
    ])event('day-'+stamp.slice(0,10),name,stamp,place,characters,icon);
    return rows.sort((a,b)=>a.stamp.localeCompare(b.stamp)||a.name.localeCompare(b.name));
  }
  // Calendar landmarks set the local clock, leaving both the player's
  // position and the cast's ordinary historical routines intact.
  const world=[
    ['1903-12-17','The Wright brothers take flight','flight','wright brothers'],
    ['1945-10-24','United Nations Day','space','un charter'],
    ['1957-10-04','Sputnik 1','star','space satellite'],
    ['1969-07-20','Apollo 11 · Moon landing','star','space armstrong'],
    ['1989-11-09','The Berlin Wall opens','map:citygate','germany'],
    ['2000-01-01','New Year’s Day 2000','calendar','y2k'],
    ['2017-08-21','The solar eclipse','star','sun moon']
  ].map(([d,name,icon,terms])=>({id:'world-'+d,name,stamp:d+' 12:00',icon,terms,hint:d+' · Stay here'}));
  function decade(year){
    return years(year,10).map(y=>({id:'year-'+y,name:String(y),stamp:y+'-01-01 12:00',hint:'January 1 · Stay here',icon:'calendar'}));
  }
  function decades(){
    return years(190,30).map(n=>({id:'decade-'+n*10,name:n*10+'–'+(n*10+9),icon:'clock',year:n*10}));
  }
  return {places,door,school,campus,people,visits,faceStop,memories,world,decade,decades};
})();
