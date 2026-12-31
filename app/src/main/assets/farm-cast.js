// Everyone the game can introduce, independent of the current map, time,
// progress, or exchanged cards. Never read contacts or assign access here.
// Public IDs are stable, short server-safe keys. A scene can have many IDs
// for one person, or two different people wearing the same first name.
'use strict';
window.FarmCast=(()=>{
  const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const fixed={year:2026,month:9,day:6,dayOfWeek:2,minutes:720,school:true,trivia:true,night:false,castOnly:true};
  // The same lightweight actor constructor that the map passes to locals().
  function local(key,name,age,sex,preset,extra={}){
    const look=typeof preset==='number'?AvatarMaker.preset(preset,sex,ageStage({age})):AvatarMaker.namedPreset(preset,sex);
    return {id:'past:'+key,name,age,sex,appearance:{...look,visualAge:age,...extra}};
  }
  function build(){
    const rows=new Map(),names=new Set();
    function add(id,name,where='',p={},terms=[],sceneIds=[],aliases=[]){
      if(!name||p.pet)return;
      let row=rows.get(id);
      if(!row){
        // Keep real namesakes separate, including children with classroom
        // badges borrowed from another city. Search still accepts a bare name.
        let label=name;
        if(names.has(label))label+=' · '+where;
        if(names.has(label)){
          const stem=label;
          for(let i=2;names.has(label);i++)label=stem+' '+i;
        }
        row={id,name:label,place:where,aliases:new Set(),searchTerms:new Set(),sceneIds:new Set()};
        if(p.sex)row.sex=p.sex;
        if(p.appearance)row.appearance={...p.appearance};
        names.add(label);
        rows.set(id,row);
      }
      for(const a of [name,...aliases])if(a&&a!==row.name)row.aliases.add(a);
      for(const term of [where,...terms])if(term)row.searchTerms.add(term);
      for(const key of [p.id,...sceneIds]){
        if(!key||key===id)continue;
        row.sceneIds.add(key);
        if(key.includes(':')&&!key.startsWith('local:'))row.sceneIds.add('local:'+key);
      }
      return row;
    }
    function group(where,list){
      for(const name of list.split('|'))add(slug(name),name,where);
    }
    function maps(where,source,rooms){
      for(const room of rooms.split(' ')){
        for(const p of source.locals(room,fixed,local)){
          if(!p.id?.startsWith('past:')||p.pet||p.historyId||p.cardKey||p.cabRank)continue;
          add(slug(p.id.slice(5)),p.name,where,p,[room],[],p.name.split(' · '));
        }
      }
    }
    // Portrait book, including the extended list outside the birthday album.
    const nicknames={jarrod:['Jared','Jarred'],luna:['Lulu'],brian:['Brian','Bryan Keller'],
      katharine:['Catherine Cheshire'],yhwh:['Yahweh'],hayes:['Hayes'],helen:['Grandma']};
    for(const id of FarmPeople.facesIds){
      const p=FarmPeople.profile(id);
      const name=p.full||[p.called||p.first,p.family].filter(Boolean).join(' ');
      add(id,name,'Faces',{},[],['story:'+id],[p.first,p.called,p.native,[p.first,p.family].filter(Boolean).join(' '),
        ...(p.aliases||[]),...(nicknames[id]||[])]);
    }
    add('yhwh','YHWH','Six Feet Apart',{},['Cloud','Black cloud','Magus']);
    for(const {id,label} of AvatarMaker.namedPresets){
      if(!id.startsWith('jason-'))add(id==='susie-older'?'susie':id,label,'Portraits');
    }
    // Station Row, Green Line, Five to Twelve and the Bindery. This includes
    // the whole Number Zero, upstairs, apartment, lift and night-shift cast.
    for(const key of FarmDayOffData.keys){
      const g=FarmDayOffData.friends[key].group;
      const source={line:FarmLoop,noon:FarmNoon,paper:FarmBinderyCast}[g];
      const p=g==='row'?FarmRow.person(key,3):source.actor(key,{atAge:3});
      // Elsa's tram sprite uses the historical key "kara". The Kara who
      // visits the CEP lab has her own portrait and card.
      const id=({sakura:'bagel',chris:'noon-chris',kara:'elsa'})[key]||key;
      add(id,p.name,FarmDayOffData.groups[g][0],p,[key,'Day Off','Number Zero','Sky'],
        ['dayoff:'+key,'flat:'+key,'sky:'+key],key==='sakura'?['Sakura']:[]);
    }
    // A synthetic daytime roll also includes the late and rotating regulars.
    // Keep both names when a diner or Panera name tag replaces a script ID.
    const areas={town:'Main Street',school:'Preschool',panera:'Panera',ihop:'IHOP',heb:'H-E-B',bbq:'True Texas BBQ',cowboys:'Cowboys Fit'};
    for(const [area,place] of Object.entries(areas)){
      for(const minutes of ['panera','ihop'].includes(area)?[300,420,510,600,780,960,1150]:[720]){
        for(const p of FarmDay.locals(area,{...fixed,minutes})){
          if(p.name.startsWith('Team '))continue;
          const id=p.name==='Helen'?'panera-helen':slug(p.name);
          add(id,p.name,place,p,[p.counterName,p.id.slice(5),p.name==='June'?'Panera':'','Pflugerville','Austin']);
        }
      }
    }
    for(const [name,[age,sex,style]] of Object.entries(FarmReach.names)){
      add(name==='June'?'reach-june':slug(name),name,'Reach',local('reach-'+slug(name),name,age,sex,style),['Annex']);
    }
    add('nhs-kit','Kit','New Human School',local('nhs-kit','Kit',17,'Female',4),['Annex']);
    for(const key of Object.keys(FarmMidnightNights.cast)){
      const p=FarmMidnight.person(key,3);
      add(key==='pat'?'vic':key,p.name,'Halfway Grocery',p,['Midnight']);
    }
    for(const [key,[name]] of Object.entries(FarmLiftPassengers.looks)){
      const id=slug(name);
      add(id,name,'The lift',rows.has(id)?{}:FarmLiftPassengers.actor(key),[],['lift:'+key]);
    }
    for(const k of ['john','leda','joel','daniel','danielle','max','baby','sangin','mei','debbie','rachel','bagel','kara']){
      const p=FarmCEPPeople.actor(k,2016);
      add(k,p.name,'Santa Barbara',p,['CEP','UC Santa Barbara'],[],[({john:'John Tooby',leda:'Leda Cosmides'})[k]]);
    }
    for(const k of ['avery','breezy','erin','bagel','debbie','michelle','lauren','helen','student','friend']){
      const p=FarmIV.actor(k,fixed);
      add(k==='helen'?'iv-helen':k==='lauren'?'lauren-kinsley':k,p.name,'Isla Vista',p,['Abrego','The Beehive']);
    }
    // Named party members, bosses, NPCs and every faculty member, even
    // secondary members of a squad with no standalone battle of their own.
    const six='Six Feet Apart',cast=FarmSixRoomCast.create();
    const roles={cindy:'Cindy Drobot',overton:'Officer Overton',deputy:'Officer What’s-Her-Face',
      jake:'Jake',elwood:'Elwood',stokes:'Stokes',molly:'Molly',dante:'Dante'};
    for(const [id,name] of Object.entries(roles)){
      const appearance=cast.look(id);
      add(id,name,six,{appearance,sex:appearance.sex},[id,'Wilmington',id==='cindy'?'Mrs. Drobot':'']);
    }
    add('netanyahu','Benjamin Netanyahu',six,{sex:'Male'},['Modernity','Wing','One-Winged Angel','Final boss','The Nameless','Ben Gvir','Sephiroth'],[],['Bibi','Bibi Netanyahu']);
    add('je','Jeffrey Epstein',six,{sex:'Male'},['Porter in blue','London','Mirror','Sweeper','Modernity','The Bailiff'],
      ['past:gallery-sweeper','past:rank-blue'],['Jeff','JE','J.E.','Jeffery Epstein']);
    add('robert-maxwell','Robert Maxwell',six,{sex:'Male'},['The Typesetter','Academic Publishing','Revenant']);
    add('ghislaine','Ghislaine Maxwell',six,{sex:'Female'},['Porter in gold','London','Jarrod’s girlfriend'],['past:rank-gold']);
    for(const {id,name,sex,age,...look} of FarmSixBattle.faculty()){
      if(id.endsWith('Parents'))continue; // Combined target, already listed separately.
      const p=sex?{sex,appearance:{...AvatarMaker.preset(3,sex),visualAge:age,...look}}:{};
      add('faculty-'+slug(id),name,'Wilmington',p,[id,six,'Roland Grise','Hoggard','School']);
    }
    group(six,'Matt|Aretha|Stephen Kleene|Mathematics|Metamathematics|Waitress|Academia');
    // Use a term in session, regardless of the date/age selected in the game.
    const term={...fixed,year:2026-FarmYears.age()+3};
    for(const p of FarmStudents.locals('hoggard',term,local)){
      if(!p.pet)add('school-'+p.student,p.name,'Hoggard',p,['Roland Grise','Winter Park','Wilmington']);
    }
    // The seats are local badges, explicitly distinct people in each city.
    for(const city of FarmTowns.all){
      for(const p of FarmWeHall.locals(city.id,fixed,local)){
        if(p.weKeeper){add('nameless','The Nameless','Church of We',p,['Keeper']);continue;}
        add(p.id.slice(5),p.name+' · '+city.name,'Church of We',p,[city.name,'Classroom'],[],[p.name]);
      }
    }
    // Historic worlds contain generations unavailable on any single visit.
    for(const {id,name,title,born} of FarmRiverPeople.list){
      const p=FarmRiverPeople.actor(id,{records:Array(Math.min(2,born)*4)});
      add('river-'+id,name,'Seven Wells',p,[title,'Lower River']);
    }
    FarmHillLives.rolls.forEach((roll,view)=>roll.forEach(([name,,,job],i)=>{
      const p=FarmHillLives.actor(i,{view});
      add('signal-'+p.id.split(':')[1],name,'Library Hill',p,[job,'Signal']);
    }));
    // Named walk-ins, shopkeepers and passengers, including both scripts on
    // bilingual name tags. Read the map's casts without starting a visit.
    for(const key of FarmSquareMile.ids){
      for(const p of FarmSquareMile.locals('london-room-'+key,local)){
        const room=({jewry:'Old Jewry',lane:'New Court',host:'London hostel'})[key]||'London';
        add(p.id.slice(5),p.name,room,p,['Square Mile','City of London',key]);
      }
    }
    maps('London',FarmLondon,'london-city');
    for(const k of ['Pip','Ada','Ned'])add('bank-'+slug(k),k+' Rothschild','Bank of England',{},['London'],[],[k]);
    maps('Beijing',FarmAsia,'beijing-square beijing-park beijing-palace');
    maps('Hyderabad',FarmAsia,'hyderabad-street hyderabad-fish');
    maps('Fujian',FarmChinaCoast,'fujian-coast fujian-village');
    maps('Shanghai',FarmChinaCoast,'shanghai-bund shanghai-garden');
    maps('Changchun',FarmChinaSouth,'changchun-city changchun-park');
    maps('Yunnan',FarmChinaSouth,'yunnan-city yunnan-hills yunnan-stone');
    maps('Monterey Park',FarmMonterey,'losangeles-monterey losangeles-elac');
    for(const [city,rooms] of Object.entries({'New York':'newyork-street','Los Angeles':'losangeles-street',
      Waterloo:'waterloo-campus',Seattle:'seattle-street',London:'london-street london-river',Paris:'paris-street paris-river'})){
      maps(city,FarmAbroad,rooms);
    }
    for(const p of FarmTowns.sitters(fixed))add(slug(p.name),p.name,'Austin',p,['Sitter']);
    maps('Alumni',FarmAlumni,'alumni-ilam alumni-gw alumni-miami alumni-sonoma alumni-hopkins');
    maps('Chapel Hill',FarmCarolina,'chapel-campus chapel-street');
    maps('Greenville',FarmCarolina,'greenville-campus greenville-street');
    for(const room of ['class','tide','rink','shelves','window']){
      for(const p of FarmCampus.locals('campus-'+room,fixed,local)){
        add(slug(p.name),p.name,['class','tide'].includes(room)?'Santa Barbara':'Edmonton',p,['Campus']);
      }
    }
    for(const room of ['food-downtown','food-riverwalk']){
      for(const p of FarmDowntown.locals(room,fixed,local)){
        if(p.visit)add(p.id.slice(5),p.name,room==='food-downtown'?'Market Street':'Riverwalk',p,['Wilmington','Cape Fear']);
      }
    }
    maps('Pine Valley Library',FarmPineValley,'food-pine-valley');
    maps('Wilmington',FarmFood,'food-row food-star food-fries food-crown');
    maps('Cherokee',FarmCherokee,'cherokee-lisa cherokee-bar');
    maps('End of Time',FarmEndOfTime,'end-of-time');
    for(const room of ['waterloo-home','seattle-home']){
      for(const p of FarmFamilyHistory.people(room,term)){
        if(['aunt','cousin','uncle'].includes(p.historyId))add(p.historyId,p.name,'Family history',p,[room]);
      }
    }
    for(const p of FarmWilmingtonMusic.locals('food-riverwalk',{...term,day:7,minutes:1080},local)){
      add(slug(p.name),p.name,'Wilmington',p,['Riverwalk','Band']);
    }
    const mall='Independence Mall';
    for(const p of [...FarmMallFront.locals(fixed,local),...FarmCourt.locals(fixed,local)]){
      add(p.id.slice(5),p.name,mall,p,['Wilmington','Food court']);
    }
    for(const wing of ['arcade','atrium','gallery','plaza']){
      for(const p of FarmMallWings.locals('food-'+wing,fixed,local)){
        add('mall-'+slug(p.name),p.name,mall,p,['Wilmington',wing]);
      }
    }
    maps('Mall shops',FarmMallShops,'food-pants food-more-pants food-denim food-noble food-twist food-hats food-pretzel food-cookie food-games food-spencer food-music food-books');
    add('leslie-boutique','Leslie','Les Bien',{sex:'Male'},['Independence Mall','Manager','Les Wexner'],['past:food-pink-shop']);
    for(const room of ['turnout','grove','station','breakfast','library','laundry','sky']){
      for(const p of FarmCoastStops.locals(room,local))if(p.who!=='mei')add('coast-'+p.who,p.name,'California coast',p,[room]);
    }
    for(const room of ['office','street','floor','balcony','ferry']){
      for(const p of FarmExchange.locals('exchange-'+room,fixed,local)){
        if(!['west','east'].includes(p.exchange))add('exchange-'+p.exchange,p.name,'Paper Exchange',p,['New York','Wall Street']);
      }
    }
    // Private tables and dialogue-only characters have no general map
    // iterator. Use the card keys where they exist, and qualify namesakes.
    for(const [id,name] of Object.entries({jeff:'Jeff Hirst',rick:'Richard Klima',vicky:'Vicky Klima',eric:'Eric Marland'}))
      add(id,name,'Boone',{},[id,'Appalachian State','Walker Hall']);
    add('daniel-sneezer','Daniel Sneezer','Santa Barbara',FarmElsewhere.sneezer());
    add('boone-beth','Beth','Boone',{sex:'Female'},['Appalachian State'],['past:boone-beth']);
    add('leslie-zebrasky','Leslie','Boone',{},['Appalachian State'],['past:boone-leslie']);
    add('clark','Clark','Elsewhen',local('right-brace','Clark',46,'Male',9,{hair:3,shirtColor:'#398689'}),['On Time']);
    add('conductor','Conductor','Elsewhen',local('conductor','Conductor',64,'Female',12,{hat:13,hatColor:'#24485e',shirtColor:'#23435b'}));
    group('On call','Ruth|Leon|Pat|Mira|Eli|Doctor');
    group('Pine Valley','Monique Sullivan|Mark');
    group('Paper Train','Miko|Nell|Ivo');
    group('Treetop School','Ash|Ben|Cleo|Dee|Ed|Flo');
    group('Optimal','Ada|Nia|Ivo');
    group('Foosball','Sam|Ari|Kit|Leslie|Jules');
    group('Supper','Nell|Sal');
    group('Company','Viv|Nico|Lou|June|Bea|Jorge');
    group('Friends','Eran|Cal|Sasha|Nick|Elena|Tom|Maggie|Lee|Sam|Rachel|Paul|Annie|Chris|Nina|Will|Mel|Daniel|Jo|Andrew|Jorge|Ed');
    group('Thrilled','Chad Sutter|Dawn Pritchard|Keith Post|Ian Bell|Priya Lake|Glen Derby|Barb Sills|Dirk Lamont|Fran Park|Chet Gill');
    // Additional legacy IDs for actors reused outside their original map.
    // Avoid rotating slots such as neighbor-guest, whose occupant changes.
    const visits={
      helen:['grandma','neighbor-grams'],jarrod:['neighbor-jarrod','school-jarrod'],cindy:['neighbor-cindy'],
      jason:['school-jason','first-jason','grad-jason','student-jason','floor-jason','boone-wilkes'],
      mei:['first-mei','before-mei','early-mei'],luna:['little-luna','grown-luna'],
      brian:['school-brian'],judy:['school-judy'],mandi:['school-mandi'],mullis:['tilt-mullis'],
      pearson:['boone-friend'],lee:['lab'],nora:['pupil'],sangin:['grad'],kara:['left-brace'],
      'exchange-bev':['floor'],nell:['neighbor'],'nhs-kit':['student'],sol:['night-sol','custodian'],
      ruth:['call-volunteer'],leon:['call-driver'],pat:['call-clerk'],mark:['call-mark'],
      'monique-sullivan':['call-reader'],eli:['eli'],mira:['reading-mira'],doctor:['doctor','cord-doctor']
    };
    for(const [id,keys] of Object.entries(visits)){
      add(id,rows.get(id).name,'',{},[],keys.map(k=>'past:'+k));
    }
    return Array.from(rows.values(),r=>({...r,aliases:[...r.aliases],searchTerms:[...r.searchTerms],sceneIds:[...r.sceneIds]}));
  }
  // Keep typing in the picker cheap. The save-specific roster is merged
  // separately by the caller, never retained in this static index.
  let index;
  const roster=()=>index??=build();
  let scenes;
  function forScene(id){
    if(!id)return;
    if(!scenes)scenes=new Map(roster().flatMap(c=>c.sceneIds.map(key=>[key,c.id])));
    return scenes.get(id);
  }
  return {roster,forScene};
})();
