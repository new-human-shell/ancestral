/* Initiative pauses on a player decision. Only Miss Trainer’s whispered
   healing continues between turns. */
'use strict';
window.FarmSixBattle=(()=>{
  // Name, base health, power, recovery time, color and signature move.
  const cast={...FarmSixGuests.roles,
    susie:['Susie',75,16,98,'#67ceda','Rip Current'],
    mark:['Mark',80,15,95,'#ffdb91','Second Opinion'],
    brian:['Bryan',74,17,99,'#f5c46e','Harmony'],
    jing:['Jing',72,18,93,'#afd6f2','Counterexample'],
    kite:[FarmPeople.profile('kite').first,70,17,91,'#e2b5ff','Resonance'],
    jason:['Jason',78,16,96,'#ffbe74','Call Back'],
    ramya:['Ramya',69,19,101,'#eb9ffa','Side Spin'],
    mei:['Mei',66,14,91,'#79e7bc','Tea Break'],
    luna:['Luna',58,13,79,'#ffd97a','Masamoon'],
    jarrod:['Jarrod',74,17,108,'#9acbff','Sneeze Guard'],
    gpt:['GPT',75,15,92,'#9bf7f4','Undo'],
    judy:['Judy',68,16,85,'#82dcff','Dreidel'],
    mandi:['Mandi',67,17,83,'#f998c0','Arts'],
    yhwh:['YHWH',78,18,112,'#f5eb8d','Harvest']
  };
  const partners={...FarmSixGuests.pairs,
    susie:['High tide','Hit all + delay'],mark:['Rounds','Heal all + revive'],
    brian:['Brothers','Hit all + shield'],jing:['Contradiction','Hit + delay'],kite:['Impulse','Huge single hit'],
    jason:['Rain or Shine','Hit one + delay'],
    ramya:['Double Dare','Huge single hit'],
    mei:['Potluck','Heal all + revive'],
    luna:['Leapfrog','Hit everyone'],
    jarrod:['Objection','Hit all + shield'],
    gpt:['Roll Back','Hit one + heal all'],
    judy:['Double Spin','Hit all + delay'],
    mandi:['Double Take','Hit one + shield'],
    yhwh:['Bumper Crop','Reap all + heal']
  };
  const arts={
    paint:['Art','Hit all',1],
    cut:['Cut','Hit + delay',2],
    requiem:['Requiem','Hit all + heal',3],
    love:['I love you, I love you','One shot',3]
  };
  // Each plan lists [preview label, damage scale, target, turn delay].
  // The first face gets one continuous opening, even when a Double
  // pushes him through a phase boundary in the middle of the routine.
  const papers='Epstein-Philes',shoe='Pedo-Philes',triangle='Trilateral Commission',
    mirror='A Good Mirror',island='Island Time',plane='Lolita Express';
  const firstFace=[
    ['Rain Check',.55,'all'],[papers,.82,'all'],[mirror,0],['Stolen Call',0],
    [shoe,.52,'adult'],[triangle,.52],[island,.65,'all',22],[plane,.58,'adult',42],
    ['Next Year',.9,'all',26],['Snooze',.9,'one',42],['Lost Time']
  ];
  const foes={
    librarian:['Library Teacher',85,[['Overdue',1],['Quiet Please',.55,'all']]],
    gym:['Gym Teacher',73,[['On the Line',.9,'one',28],['Whistle',1.3],['Wind Sprints',.6,'all']]],
    monitor:['Campus Officer',51,[['Locked Out',1.6],['Roll Call',.8,'all'],['Hall Sweep',.7,'all',12]]],
    music:['Music Teacher',74,[['Sight Read',1.6],['Scales',.54,'all']]],
    stage:['Theater Teacher',85,[['Hold Please',1.2,'one',32],['Places',.59,'all',12]]],
    principal:['Vice Principal',51,[['Denied',1.55],['Sign Here',.8,'all'],['Paper Cut',1.7,'one',25]]],
    truant:['Truant Officer',79,[['Roll Call',.68,'all'],['Caught You',1.45]]],
    guidance:['Admissions Clerk',68,[['Career Test',1.3],['Study Hall',.52,'all',15]]],
    registrar:['Registrar',45,[['Missing Credits',.9,'all'],['Repeat a Year',1.4,'one',36],['Final Notice',1.15,'all']]],
    physics:['Physics Teacher',70,[['Gravity',1.18],['Collision',.79,'two']]],
    choir:['Choir Teacher',55,[['Duet',.96,'two'],['High Note',.53,'all',13]]],
    band:['Band Teacher',68,[['Tune Up',1],['Crescendo',1.6]]],
    clerk:['Office Clerk',72,[['Stamp',1.25],['Wrong Line',.84,'one',32]]],
    av:['Media Teacher',52,[['Static',.55,'all'],['Eject',1.24,'one',24]]],
    adviser:['Yearbook Teacher',64,[['Paper Cut',1.4],['Class Photo',.62,'all']]],
    records:['Records Clerk',51,[['No Reply',1.55],['Group Call',.8,'all'],['Call Back Later',1.7,'one',25]]],
    dispatch:['Dispatch Officer',85,[['Dead Air',1.2,'one',32],['Crossed Lines',.59,'all',12]]],
    roll:['Attendance Officer',73,[['Wake Up',.9,'one',28],['Clang',1.3],['Snooze Alarm',.6,'all']]],
    supervisor:['District Supervisor',52,[['Alarm',.73,'all',12],['Set Back',1.58],['Midnight',1.21,'all']]],
    audit:['District Auditor',56,[['Sandstorm',.71,'all'],['Time Out',1.3,'one',31]]],
    operator:['Switchboard Clerk',80,[['Missed Call',.68],['On Hold',.65],['Call Dropped',.6,'all']]],
    tennis:['Tennis Teacher',57,[['Backhand',1.52],['Second Serve',.86,'two']]],
    earth:['Geology Teacher',61,[['Erosion',.69,'all'],['Mudslide',1.16,'one',30]]],
    botany:['Botany Teacher',55,[['Thorns',1.36],['Overgrowth',.62,'all',12]]],
    cloud:['YHWH',40,[['Plant Seed',.94],['April Showers',.68,'all',18],['Harvest',2.55],['Thunderhead',1.13,'all']]],
    boss:['Modernity',39,firstFace]
  };
  const overtime=[
    [['Missed Call',1.4],[papers,.82,'all'],[mirror,0],[shoe,.52,'adult']],
    [['Call Dropped',1.05,'all'],[triangle,.58],[island,.75,'all',26],[mirror,0]],
    [['On Hold',1.2],[mirror,0],['Out of Time',1.52,'all'],[plane,.82,'adult',42]]
  ];
  // Wave order also determines which miniature is visible on the map.
  const waves=[
    [['librarian',134,11],['reading',134,11]],
    [['gym',180,14],['librarian',160,13]],
    [['monitor',398,17],['gym',132,14]],
    [['music',199,18],['gym',150,13],['librarian',173,13]],
    [['stage',203,17],['music',203,19],['theatre',181,15]],
    [['principal',607,23],['stage',203,17]],
    [['truant',293,20],['guidance',222,16],['security',277,19]],
    [['guidance',320,21],['stage',245,21],['truant',312,20]],
    [['registrar',980,27],['guidance',257,21]],
    [['supervisor',1080,29],['records',408,20]],
    // Wave 10 must stay the final encounter in existing saves.
    [['boss',2330,27],['operator',398,22]],
    // The last school fight. Older cartridges can still meet him backstage.
    [['cloud',1390,26]]
  ];
  // Patrols and faculty squads have fixed initiative. A second member
  // can share the first one's move set without sharing a name or sprite.
  const school={},middle=[],high=[];
  function staffLook(id,age,sex,hair,hairColor,shirtColor,skin,item,glasses=0){
    school[id]={age,sex,hair,hairColor,shirtColor,skin,item,glasses};
  }
  function colleague(id,name,model,...look){
    foes[id]=[name,...foes[model].slice(1)];
    staffLook(id,...look);
  }
  staffLook('librarian',58,'Female',11,'#9c8a72','#8e4364','#e6b286','book',1);
  staffLook('gym',42,'Male',1,'#65432b','#40805f','#aa674b','watch');
  staffLook('monitor',54,'Female',8,'#633b25','#395181','#f2b883','badge',2);
  staffLook('music',40,'Male',5,'#2b232a','#86509a','#c47c54','baton');
  staffLook('stage',51,'Female',10,'#b4a394','#272e3e','#d2946d','clipboard',4);
  staffLook('principal',62,'Male',2,'#b9a188','#503459','#c78355','stamp',1);
  staffLook('truant',39,'Male',15,'#282023','#375577','#a2694e','badge');
  staffLook('guidance',44,'Female',7,'#614139','#449092','#e0a878','book',2);
  staffLook('registrar',56,'Female',11,'#bfa676','#8b333c','#ba8056','stamp',1);
  staffLook('physics',53,'Male',3,'#716056','#48538e','#d8a37d','ruler',1);
  staffLook('choir',47,'Female',21,'#ad6331','#345787','#f4c19c','baton');
  staffLook('band',36,'Male',3,'#6f5334','#197976','#d09575','music');
  staffLook('clerk',56,'Female',7,'#694847','#825036','#c78e72','stamp',4);
  staffLook('av',40,'Male',6,'#35252f','#9a4a41','#9e654e','camera',1);
  staffLook('adviser',49,'Female',10,'#5f422a','#37649b','#daa67b','book');
  staffLook('records',45,'Male',6,'#352926','#387c81','#a76d4e','note',1);
  staffLook('dispatch',37,'Female',21,'#754638','#294367','#e5aa76','badge');
  staffLook('roll',47,'Male',1,'#332526','#455570','#bc8253','watch');
  staffLook('supervisor',62,'Female',11,'#beb1a1','#724472','#edaf7b','watch',4);
  staffLook('audit',54,'Male',2,'#857161','#793746','#b97c59','clipboard',1);
  staffLook('operator',43,'Female',8,'#4e3527','#436d98','#f2bc8c','phone',1);
  staffLook('tennis',36,'Male',5,'#ad7641','#277261','#cd875a','racket');
  staffLook('earth',46,'Female',14,'#553631','#986841','#ac7352','ruler',2);
  staffLook('botany',51,'Male',4,'#9a846a','#4c773e','#e2a982','sprig',1);
  colleague('enrollment','Enrollment Clerk','operator',32,'Male',3,'#201f2d','#8a423b','#a76341','clipboard');
  colleague('reading','Reading Teacher','librarian',34,'Male',4,'#712e2a','#387b95','#c57650','book');
  colleague('theatre','Drama Teacher','stage',38,'Male',3,'#532e29','#c35a3f','#ce9765','music');
  colleague('security','Campus Officer','truant',44,'Female',20,'#442e29','#234364','#e3a976','badge');
  colleague('lab','Science Teacher','physics',33,'Female',14,'#ca855b','#56928a','#ad7246','flask');
  colleague('bursar','Bursar','clerk',43,'Male',2,'#443329','#597266','#bd7956','clipboard');
  // These solo staff encounters retain the original numeric save slots.
  function addRole(pool,id,name,age,sex,hair,hairColor,shirtColor,skin,item,...moves){
    staffLook(id,age,sex,hair,hairColor,shirtColor,skin,item,id==='math'||id==='photo'?1:0);
    pool.push(waves.length);
    foes[id]=[name,52,moves];
    waves.push([[id,84+pool.length*3,13]]);
  }
  addRole(middle,'math','Math Teacher',48,'Female',18,'#413349','#36776c','#eab58c','ruler',
    ['Show Your Work',1,'one',48],['Long Division',.7,'all']);
  addRole(middle,'history','History Teacher',57,'Male',2,'#ab9987','#915538','#b77553','book',
    ['Name the Year',1.1,'one',32],['Pop Quiz',.7,'all']);
  addRole(middle,'biology','Biology Teacher',39,'Female',20,'#7c4129','#ece3c8','#efba95','flask',
    ['Mitosis',1,'two'],['Lab Report',.8,'two',24]);
  addRole(middle,'officer','School Police',35,'Male',1,'#423125','#35527e','#d89b72','badge',
    ['Detention',1.25,'one',55],['Confiscate',.7]);
  addRole(middle,'english','English Teacher',43,'Male',6,'#351f28','#a44d42','#9b624c','book',
    ['Read Aloud',.85,'pals'],['Book Report',.7,'all',22]);
  addRole(middle,'attendance','Attendance Clerk',55,'Female',11,'#664332','#6483af','#efba95','clipboard',
    ['Late Slip',.7,'all',22],['Read Aloud',.85,'pals']);
  addRole(high,'coach','PE Teacher',41,'Female',14,'#4f352e','#355995','#ab6e50','watch',
    ['Extra Laps',.7,'all',24],['Pick Teams',1.3,'one',28]);
  addRole(high,'chemistry','Chemistry Teacher',47,'Male',2,'#8e6d41','#3f836c','#e8aa85','flask',
    ['Group Grade',1.1,'two',28],['Acid Test',1.5]);
  addRole(high,'dean','Dean',52,'Female',14,'#472733','#9c4982','#c88260','stamp',
    ['Office Referral',.9],['Detention',1.1,'one',48]);
  addRole(high,'civics','Civics Teacher',45,'Male',5,'#774021','#997236','#eca580','book',
    ['Debate',1,'pals'],['Filibuster',.75,'all',16]);
  addRole(high,'photo','Photo Teacher',38,'Female',21,'#edbb64','#3b8e98','#edbe97','camera',
    ['Flashbulb',1,'two'],['Retakes',.8,'all',15]);
  addRole(high,'patrol','Campus Police',37,'Male',3,'#383336','#284572','#9b674e','badge',
    ['Check ID',1.2,'one',48],['Bag Check',1.25,'two']);
  addRole(high,'counselor','Admissions Dean',54,'Male',1,'#948d84','#836449','#edaf7f','book',
    ['Waitlisted',.75,'all',26],['Rejection Letter',1.6]);
  addRole(high,'secretary','School Secretary',46,'Female',20,'#3c2b30','#a84b68','#cb8968','note',
    ['Call Home',.85,'pals'],['Long Line',.75,'all',24]);
  // 26–43. The first member conducts a combination with the named
  // partner, marked by a gold arc. Taking either out breaks the play.
  // The third slot attacks independently. It cannot complete the combo.
  const squads=new Map();
  function squad(title,combo,...team){
    squads.set(waves.length,{title,combo});waves.push(team);
  }
  squad('Pop Quiz',['Cumulative Test',.86,'all',10],['math',232,13],['history',172,12]);
  squad('Science Fair',['Chain Reaction',1.03,'all'],['biology',244,13],['physics',134,12],['lab',122,11]);
  squad('Seating Chart',['Pick Sides',1.66,'pals'],['english',185,14],['attendance',165,13],['gym',138,11]);
  squad('Sound Check',['Feedback',1.12,'all',12],['choir',416,18],['band',314,17]);
  squad('Box Office',['Sold Out',1.32,'two',27],['monitor',358,18],['clerk',212,16],['bursar',198,16]);
  squad('Evidence',['Appeal',.83,'all',31],['av',442,20],['stage',226,16],['gym',192,15]);
  squad('Retakes',['Red Eye',1.15,'all'],['photo',469,22],['adviser',309,20],['civics',262,18]);
  squad('Prom Duty',['Curfew',1.18,'two',52],['patrol',394,23],['dean',356,21],['chemistry',308,19]);
  squad('Graduation',['Cap Toss',1.24,'all'],['secretary',476,23],['counselor',386,20],['adviser',308,19]);
  squad('Busy Tone',['Conference Call',.97,'all'],['operator',643,26],['enrollment',523,24],['dispatch',237,19]);
  squad('Daylight Savings',['Spring Forward',.94,'all',25],['audit',622,26],['supervisor',481,23],['roll',298,20]);
  squad('One More Minute',['Final Countdown',1.36,'all'],['supervisor',722,27],['audit',518,24],['operator',333,22]);
  // Hoggard, from the courts to the district office. The first volley
  // singles out the two friends. Later attacks can disrupt the whole team.
  squad('Mixed Doubles',['Passing Shot',1.75,'pals'],['tennis',672,23],['coach',470,21]);
  squad('Rain Delay',['Lightning Rule',.67,'all'],['patrol',549,23],['physics',412,21],['secretary',286,19]);
  squad('Flood Watch',['High Water',.92,'all',24],['earth',711,24],['officer',543,22]);
  squad('Under Glass',['Hay Fever',.84,'two'],['botany',547,24],['chemistry',408,22],['truant',280,20]);
  squad('Office Hours',['On Speaker',.88,'all'],['operator',626,26],['counselor',462,23],['records',323,22]);
  squad('District Appeal',['Final Ruling',1.35,'all'],['audit',599,28],['principal',461,25],['monitor',300,22]);
  // Extra patrols append to the stable encounter IDs used by saved games.
  window.FarmSixFaculty?.install({waves,foes,school,middle,high,staffLook});
  // The college route has its own encounters, outside both yearbooks.
  waves[52]=[['change',167,13]];
  foes.change=['Change',65,[['Needle',.88]]];
  school.change={age:31};
  // A prop can be selected like a second target, but never rolls initiative,
  // intercepts an area spell or takes a turn of its own.
  waves[53]=[['trainer',560,18],['torch',74,0]];
  FarmSixDeans.install({waves,foes});
  foes.trainer=['Miss Trainer',47,[['Solve for x',1.4],['Distribute',.76,'all'],['Long Division',1.03,'two',19]]];
  foes.torch=['Wall torch',0,[]];
  staffLook('trainer',43,'Female',10,'#543639','#963753','#f0b27e','ruler',1);
  foes.judyMom=['Judy’s mom',34,[['Expectations',1.08],['J-Date',0]]];
  foes.ramyaParents=['Satish & Roopa',47,[['Arranged Marriage',0],['Your relationship is invalid.',.85]]];
  foes.judyDate=['Zombie date',85,[['Small Talk',.79]]];
  foes.ramyaDate=['Zombie date',85,[['Small Talk',.79]]];
  foes.chosen=['Chosen',69,[['Dreidel',.74,'two']]];
  for(const id of ['judyMom','judyDate','ramyaDate','chosen'])school[id]={};
  const peace='Thou shalt not kill',image='Thou shalt not make an image',honor='Honor thy father and mother';
  const vacuum='Get it out of the air.';
  const tempest=[
    [peace,0],[image,0],[honor,0],['Black Wind',1.34,'all'],['Brush Fire',1.28,'two'],
    ['Jacob',0],['Pillar of Cloud',.8,'all',15],['Thunderhead',1.3,'all'],['Pillar of Fire',1.38,'two']
  ];
  // Judy and her family only travel with this version of the senior class.
  const seniorStorm=[
    [peace,0],[image,0],[honor,0],['Black Wind',1.34,'all'],['Jacob',0],
    ['Birthright',0],[honor,0],['Pillar of Fire',1.38,'two'],
    ['Pillar of Cloud',.8,'all',15],['Thunderhead',1.3,'all'],['Brush Fire',1.28,'two'],['Black Wind',1.34,'all']
  ];
  const cloudSpells=['Black Wind','April Showers','Pillar of Cloud','Thunderhead'];
  const gods={'Summon Thor':'thor','Summon Odin':'odin','Summon Loki':'loki'};
  const staff=map=>map===3?high:middle;
  const flusters=name=>['Summon Loki','Read Aloud','Debate','Flashbulb','On Hold','Red Eye','Pick Sides','Hay Fever','On Speaker'].includes(name);
  const drains=name=>['Office Referral','Sold Out','Conference Call','Lightning Rule'].includes(name)?2:['Confiscate','Call Home','Call Dropped','Missed Call'].includes(name)?1:0;
  const alive=u=>u.hp>0;
  const present=u=>alive(u)&&!u.chosen;
  const ready=u=>present(u)&&!u.bowed&&!u.held&&u.id!=='torch';
  const low=group=>group.reduce((a,b)=>a.hp/a.max<=b.hp/b.max?a:b);
  const boost=(u,k)=>Math.round(u.power*k);
  const wait=(ticks,accessory)=>Math.round(ticks*(accessory==='watch' ? .8 : 1));
  function partyMember(person,i){
    const {id,level=1,weapon=0,accessory}=person;
    const [name,hp,power,speed,color,move]=cast[id],max=hp+(level-1)*13;
    return {id,name,accessory,move,color,max,hp:max,mp:6,maxMP:6,slot:i,enemy:false,
      power:Math.round((power+3*(level-1)+4*weapon)*(accessory==='pick'?1.25:1)),
      interval:wait(speed,accessory),at:wait(6+15*i,accessory),lastTurn:0,turns:0};
  }
  function opponent([id,hp,power],i){
    const [name,interval]=foes[id];
    const armor=id==='barded' ? .55 : id==='knight' ? .15 : 0;
    return {id,name,slot:i,enemy:true,age:school[id]?.age,armor,power,interval,at:38+i*23,lastTurn:0,turns:0,phase:0,hp,max:hp};
  }
  function plan(u){
    // Preserve the cast sequence across the mid-fight change of weather.
    if(u.id==='cloud'&&u.casts>=4){
      const storm=u.seniors?seniorStorm:tempest;
      return storm[(u.casts-4)%storm.length];
    }
    if(u.id==='boss'){
      const cast=u.casts||0,repeat=overtime[u.phase];
      return firstFace[cast]||repeat[(cast-firstFace.length)%repeat.length];
    }
    const moves=foes[u.id][2];
    return moves[((u.offset||0)+u.turns)%moves.length];
  }
  function partnerFor(s,u){
    if(!s.squad||u.slot!==0||u.turns%2===1||!alive(u))return;
    return alive(s.enemies[1])?s.enemies[1]:null;
  }
  function forecast(s,u){
    const helper=partnerFor(s,u);
    const [name,factor,target,delay]=helper?s.squad.combo:plan(u),heroes=s.heroes.filter(present);
    // A date may still be holding Judy when Birthright first comes up.
    // Defer it until she has a free turn, preserving the next family summon.
    if(u.waitingForJudy&&name!==honor){
      const judy=heroes.find(h=>h.id==='judy'&&ready(h));
      if(judy)return {name:'Birthright',targets:[judy],amount:0,deferred:true};
    }
    if(name==='J-Date'||name==='Arranged Marriage'||name==='Expectations'||name==='Birthright'){
      const id=name==='Arranged Marriage'?'ramya':'judy',child=heroes.find(h=>h.id===id);
      const busy=(name==='J-Date'||name==='Arranged Marriage')&&s.enemies.some(o=>alive(o)&&o.role==='date');
      if(!child||busy||child.held&&name!=='Expectations'){
        return {name:u.id==='cloud'?'Pillar of Cloud':'Disapproval',targets:[low(heroes)],amount:boost(u,.86)};
      }
      return {name,targets:[child],amount:boost(u,factor)};
    }
    if(u.id==='cloud'&&!factor)return {name,targets:[],amount:0};
    if(u.id==='cloud'&&(name==='Plant Seed'||name==='Harvest')){
      const targets=heroes.filter(h=>(h.id==='mei'||h.id==='ramya')&&(name==='Plant Seed'||h.sown));
      if(targets.length)return {name,targets,amount:boost(u,factor)};
      // No garden left to reap. The cloud sulks, but still has weather.
      return {name:'Dry Spell',targets:[low(heroes)],amount:boost(u,1.1)};
    }
    if(name==='Stolen Call'||name===mirror)return {name,targets:[],amount:0};
    if(target==='adult'){
      // Both the shoe gag and the rescue dispatch are for adult travellers.
      // With no one eligible the cast misses, even in a custom party.
      const adults=heroes.filter(h=>['jason','jarrod','mei','ramya'].includes(h.id));
      return {name,targets:adults.length?[adults[u.casts%adults.length]]:[],amount:boost(u,factor),delay};
    }
    const victim=heroes[(u.slot+2*u.turns+s.index)%heroes.length];
    const amount=name==='Lost Time'?Math.floor(victim.hp*.94):boost(u,factor);
    if(name===triangle)return {name,targets:[victim],amount,hits:3};
    if(target==='pals'||target==='two'){
      const targets=target==='pals'?heroes.filter(h=>h.id==='jason'||h.id==='jarrod'):
        [victim,...heroes.filter(h=>h!==victim).slice(0,1)];
      return {name,targets:targets.length?targets:[victim],delay,amount,helper};
    }
    return {name,targets:target==='all'?heroes:[victim],delay,amount,helper};
  }
  function restoredHP(u,amount,rounding=Math.round){
    return Math.min(u.max-u.hp,rounding(amount*(u.accessory==='bell'?1.4:1)));
  }
  function snackTip(u,gain){
    return !u.hp?'Revive +'+gain:gain?u.hp+' → '+(u.hp+gain):'Full HP';
  }
  function partyDamage(u,amount,guard){
    if(guard)amount=Math.ceil(amount*.36);
    return u.accessory==='pin'?Math.ceil(amount*.75):amount;
  }
  function incoming(s){
    const threat=s.enemies.filter(ready).sort((a,b)=>a.at-b.at)[0];
    return {threat,...forecast(s,threat)};
  }
  const name=index=>index===9?'Last Call':squads.get(index)?.title||foes[waves[index][0][0]][0];
  function battle(party,index,skirmish,round){
    const heroes=party.map(partyMember);
    // A roaming fight never brings the rest of a patrol with it.
    const wave=waves[index],enemies=(skirmish?wave.slice(0,1):wave).map(opponent);
    const first=enemies[0];
    const squad=!skirmish&&squads.get(index);
    if(first.id==='change'){
      // A lone traveller can always win this with ordinary strikes.
      first.max=first.hp=heroes.length===1?heroes[0].power*3:first.hp+heroes.length*14;
      if(heroes.length===1)first.interval=heroes[0].interval;
      first.at=24;first.offset=round;
    }else if(squad){
      // Leave an opening to brace, disable the leader, or pick off a
      // partner. The first team play cannot follow a party-wide stun.
      first.at=66;
      for(let i=1;i<enemies.length;i++)enemies[i].at=66+i*19;
    }else if(skirmish&&school[first.id]){
      // Telegraph a spell for two decisions, then let it fly. Same teachers
      // in the spring, but they know a little more than they did in the fall.
      const extra=(party[0].level||1)-1;
      first.at=26;first.power+=extra*2;
      // Different patrols lead with different lessons. Their next moves
      // stay fixed while the player studies the preview and picks a move.
      if(['viking','horticulture','rawls','french'].includes(first.id))first.offset=round;
      first.hp=first.max+=3+15*extra+11*(party[0].weapon||0);
    }else if(skirmish)first.hp=first.max=Math.round(first.max*.56);
    if(skirmish&&heroes.length===1&&index>=12&&index<=25){
      first.max=first.hp=Math.min(first.max,Math.floor(heroes[0].power*2.4));
      first.power=Math.min(first.power,Math.floor(heroes[0].max*.1));
    }
    if(skirmish){
      // In a short patrol there may be only one pass through the line.
      for(const u of heroes)if(u.id==='judy'||u.id==='mandi')u.at=wait(u.id==='judy'?31:35,u.accessory);
    }
    if(index===11){
      // An extra recruit and a higher level should not skip the commandments.
      first.max+=Math.max(0,(party[0].level||1)-4)*110+Math.max(0,heroes.length-5)*210;
      first.seniors=heroes.some(h=>h.id==='judy');
      if(first.seniors)first.max+=330;
      first.hp=first.max;
    }
    const units=[...heroes,...enemies];
    const s={index,squad,skirmish,heroes,enemies,units,now:0,bond:2,snacks:2,guard:false,turns:0,target:enemies[0],
      peace:0,image:0,smoke:0};
    advance(s);
    return s;
  }
  // Only summoned helpers occupy extra initiative slots. A second call
  // revives the same slot instead of growing the board without bound.
  function summon(s,role,id,hp,power){
    let u=s.enemies.find(o=>o.role===role);
    if(!u){
      u=opponent([id,hp,power],s.enemies.length);
      s.enemies.push(u);s.units.push(u);
    }else Object.assign(u,opponent([id,hp,power],u.slot));
    Object.assign(u,{role,lastTurn:s.now,at:s.now+u.interval});
    arrange(s,s.pad);
    return u;
  }
  function due(s){
    return s.units.filter(ready).reduce((first,u)=>!first||u.at<first.at?u:first,null);
  }
  function advance(s){
    // Nobody can spend a turn to free the last friend. Give them a way out.
    if(!s.heroes.some(ready))for(const u of s.heroes){u.bowed=0;u.held=null;}
    s.actor=due(s);s.now=s.actor.at=Math.max(s.now,s.actor.at);
    if(!alive(s.target))s.target=s.enemies.find(alive);
  }
  const lookingDown=u=>u.id==='mei'&&u.turns%3===1&&alive(u);
  function canRevive(s){
    return s.actor.id==='ramya'&&s.heroes.some(u=>u.id==='jarrod'&&!alive(u));
  }
  // Stronger hits and lower HP produce a flurry of small replies. They
  // belong to this battle’s animation clock, never a detached timeout.
  function silence(u,damage,ms){
    const amount=round(u.max*.026);
    const rate=u.hp/u.max>.73 ? .3 : u.hp/u.max>.62 ? .8 : 1.35;
    const count=Math.max(1,round(damage*rate/amount));
    const queue=u.whispers??=[];
    let at=ms+930+Math.random()*1400;
    for(let i=0;i<count;i++){
      queue.push(at);
      at+=205+Math.random()*225;
    }
    queue.sort((a,b)=>a-b);
  }
  function whisper(u,ms){
    if(!u.whispers)return;
    if(ms>=u.whispers[0]&&(!u.shh||ms>=u.shh.at+205)){
      u.whispers.shift();
      const heal=Math.min(u.max-u.hp,round(u.max*.026));
      u.hp+=heal;
      if(heal)u.shh={at:ms,heal};
    }
    if(u.shh&&ms>=u.shh.at+640)u.shh=null;
  }
  function resolve(s,action,helper,ms){
    const a=s.actor,t=s.target,team=s.heroes,all=s.enemies.filter(u=>alive(u)&&(u.id!=='torch'||t===u));
    const event={a,helper,action,effects:[],name:'Strike',sound:'hit',tone:a.color};
    const gain=n=>s.bond=Math.min(6,s.bond+n);
    function release(u){
      const child=team.find(h=>h.id===u.child);
      if(!child||u.role==='parents'&&!child.bowed||u.role==='date'&&!child.held)return;
      if(u.role==='parents')child.bowed=0;
      else if(u.role==='date')child.held=null;
      else if(u.role==='chosen')child.chosen=false;
      if(ready(child)){
        child.at=Math.max(s.now,child.at);event.freed=child.name;
      }
    }
    function hit(u,n,lag=0,tick=false){
      if(u.enemy&&s.peace){
        event.halted=true;event.effects.push({u,n:0});return;
      }
      if(u.armor)n=Math.ceil(n*(1-u.armor));
      if(u.enemy&&u.exposed){
        event.tailwind=true;n=Math.ceil(n*1.45);u.exposed=false;
      }
      if(u.enemy&&u.sealed&&action!=='pair')n=Math.ceil(n*.38);
      if(u.enemy&&a.illness)n=Math.ceil(n*.75);
      if(u.enemy&&a.flustered&&action!=='pair')n=Math.ceil(n*.5);
      // Intercept the boss's share of a hit here so every damaging skill,
      // including a Double or a sweep, follows the same rule. Healing and
      // damage to the operator still resolve on their original recipients.
      if(u.mirror&&n>0&&!a.enemy){
        event.mirrored=u;u.mirror=0;u=a;lag=0;event.sound='hurt';
      }else if(!u.enemy&&!tick){
        n=partyDamage(u,n,s.guard);
        if(s.guard||u.accessory==='ribbon')lag=0;
      }
      // Even a fully equipped Double between whispers cannot end class.
      if(u.id==='trainer')n=Math.min(n,u.hp-1);
      u.hp=Math.max(0,u.hp-n);
      if(u.id==='trainer'&&n)silence(u,n,ms);
      if(!alive(u)){
        if(u.stink)u.stink=0;
        u.ipaTurns=0;u.delayed=false;u.sown=false;u.flustered=false;u.bowed=0;
        if(u.role)release(u);
        if(u.held)u.held=null;
      }
      if(lag&&alive(u)){
        // Prevent indefinite stun chains, including on the final boss.
        const cap=u.lastTurn+u.interval*1.65;
        u.at=Math.max(u.at,Math.min(cap,u.at+lag));
        u.delayed=true;
      }
      event.effects.push({u,n:-n,lag});
    }
    function wash(u){
      if(u.stink){u.stink=0;event.washed=u;}
    }
    function mend(u,fraction){
      wash(u);
      if(!alive(u)){u.at=s.now+Math.round(u.interval*.55);u.lastTurn=s.now;}
      const n=restoredHP(u,u.max*fraction);
      u.hp+=n;
      if(n)event.effects.push({u,n});
    }
    function restore(fraction,revive=false){
      const rescued=revive&&team.find(u=>!alive(u));
      team.filter(present).forEach(u=>mend(u,fraction));
      if(rescued)mend(rescued,.45);
    }
    function shield(){
      s.guard=true;event.shield=true;
      uproot();
    }
    // Seeds live only on the combat board, at the feet of the target.
    function uproot(){
      for(const u of team)if(u.sown){u.sown=false;event.uprooted=true;}
    }
    function reap(targets,power){
      let ripe=false;
      for(const u of targets){
        const crop=u.sown;
        hit(u,Math.round(power*(crop?1.55:1)));
        if(crop){ripe=true;u.sown=false;}
      }
      event.ripe=ripe;
      restore(ripe ? .29 : .1);
    }
    a.delayed=false;
    // Only joint moves draw on Bond. A character who expends all their
    // magic can recover it by striking or protecting their friends.
    if(!a.enemy){
      const cost=arts[action]?.[2]??(action==='solo'?2:action==='ipa'?1:0);
      a.mp=Math.min(a.maxMP,a.mp-cost+(action==='guard'?2:action==='hit'?1:0));
    }
    if(a.enemy){
      const attack=forecast(s,a);
      if(attack.helper)event.helper=attack.helper;
      if(attack.name==='Birthright')a.waitingForJudy=false;
      else if(a.seniors&&plan(a)[0]==='Birthright')a.waitingForJudy=true;
      if(!attack.deferred)a.casts=(a.casts||0)+1;
      event.name=attack.name;event.tone='#ff8464';event.sound=s.guard?'guard':'hurt';
      if(a.id==='cloud'){
        event.beforeCloud=!!a.mist;
        a.mist=cloudSpells.includes(attack.name);
        if(a.mist)event.sound='rattle';
      }
      if(attack.name===peace){
        s.peace=5;event.sound='cast';
      }else if(attack.name===image){
        s.image=4;event.sound='warp';
      }else if(attack.name===honor){
        const order=a.seniors?['judy','ramya','jason']:['jason','ramya'];
        s.family??=a.seniors?0:s.turns%2;
        for(let i=0;i<order.length;i++){
          const id=order[s.family++%order.length],child=team.find(u=>u.id===id&&ready(u));
          if(!child)continue;
          event.child=child;child.bowed=4;
          event.arrival=summon(s,'parents',id==='judy'?'judyMom':id+'Parents',id==='judy'?195:143,12);
          event.arrival.child=id;s.target=event.arrival;
          break;
        }
        event.sound='cast';
      }else if(attack.name==='J-Date'||attack.name==='Arranged Marriage'){
        const child=attack.targets[0],id=child.id+'Date';
        child.bowed=0;child.held=id;
        event.child=child;event.arrival=summon(s,'date',id,104,11);
        event.arrival.child=child.id;event.arrival.variant=Math.floor(Math.random()*3);
        s.target=event.arrival;event.sound='hurt';
      }else if(attack.name==='Birthright'){
        const child=attack.targets[0];
        child.bowed=0;child.chosen=true;
        event.child=child;event.arrival=summon(s,'chosen','chosen',110,15);
        event.arrival.child=child.id;s.target=event.arrival;event.sound='warp';
      }else if(attack.name==='Jacob'){
        event.arrival=summon(s,'ally','jacob',184,16);
        event.sound='warp';
      }else if(attack.name===mirror){
        a.mirror=3;event.sound='cast';
      }else if(!attack.targets.length&&(attack.name===shoe||attack.name===plane)){
        event.missed=true;event.sound='click';
      }else if(attack.name==='Stolen Call'){
        // Picking up is a free action. Keep any shield for the next hit.
        event.stage='vortex';event.sound='cast';
        event.jason=team.find(u=>u.id==='jason')||team.find(present);
      }else{
        event.blocked=s.guard;
        if(gods[attack.name])event.god=gods[attack.name];
        if(attack.name==='Senior Project')event.sound='project';
        if(attack.name===vacuum)event.sound='warp';
        if(attack.name==='Fumer'&&!s.guard)s.smoke=3;
        // Catching the lightning in a shield powers the next Double.
        if(attack.name==='Thunderhead'&&s.guard){
          const bond=s.bond;gain(2);event.charge=s.bond-bond;
        }
        if(attack.name==='Black Wind'){
          // A windbreak turns the storm back on its maker. The opening
          // survives a heal or a guard, so a Double can use the gust.
          if(s.guard){a.exposed=true;event.reflected=true;}
          else s.bond=Math.max(0,s.bond-2);
        }
        for(const u of attack.targets){
          for(let i=0;i<(attack.hits||1)&&alive(u);i++)hit(u,attack.amount,attack.delay);
          if(attack.name===shoe&&!s.guard&&alive(u))u.stink=3;
        }
        if(s.guard&&attack.name==='Rubber Stamp'){
          // A successful appeal hits the issuing office, even on a solo route.
          event.returned=true;
          hit(a,boost(attack.targets[0],1.4));
        }
        if(attack.name==='Needle'&&!s.guard){
          const victim=attack.targets[0];
          event.illness=victim.illness=(a.turns+a.offset)%2?'HIV':'Hepatitis B';
        }
        if(attack.name==='Plant Seed'&&!s.guard)for(const u of attack.targets)if(alive(u))u.sown=true;
        if(attack.name==='Harvest')for(const u of attack.targets)u.sown=false;
        if(!s.guard){
          if(flusters(attack.name))for(const u of attack.targets)if(alive(u))u.flustered=true;
          if(drains(attack.name))s.bond=Math.max(0,s.bond-drains(attack.name));
        }
        s.guard=false;
      }
    }else if(action==='hit'){
      if(lookingDown(a)){
        event.name='Wrong Group Chat';event.phone=true;gain(2);hit(t,boost(a,.5));
      }else{
        if(a.id==='luna')event.name='Masamoon Slash';
        gain(1);hit(t,a.power);
        if(a.id==='yhwh'){
          event.name='Plant Seed';
          if(alive(t)&&!event.mirrored)t.sown=true;
        }
      }
    }else if(action==='guard'){
      gain(2);shield();event.name='Brace';event.sound='guard';
      if(s.index===10){
        team.forEach(wash);
        if(s.enemies[0].mirror){s.enemies[0].mirror=0;event.shattered=true;}
      }
    }else if(action==='snack'){
      event.name='Snack Run';event.sound='heal';s.snacks--;
      mend(helper,.75);
    }else if(action==='ipa'){
      const jarrod=team.find(u=>u.id==='jarrod');
      event.name='India Pale Ale';event.sound='heal';
      event.pocket=team.find(u=>u.id==='jason');
      mend(jarrod,.75);
      jarrod.at=s.now+8;jarrod.ipaTurns=2;
    }else if(arts[action]&&a.id==='mandi'){
      const [name]=arts[action];
      event.name=name;event.sound=action==='love'?'hit':'cast';
      if(action==='cut')hit(t,boost(a,2.55),26);
      else if(action==='love')hit(t,boost(a,4.35));
      else if(action==='requiem'){all.forEach(u=>hit(u,boost(a,1.6)));restore(.15);}
      else all.forEach(u=>hit(u,boost(a,1.18)));
    }else if(action==='solo'){
      event.name=a.move;event.sound='cast';
      switch(FarmSixGuests.moves[a.id]||a.id){
        case 'jing':case 'jason':hit(t,boost(a,2),28);break;
        case 'judy':hit(t,boost(a,2.4),24);break;
        case 'mandi':hit(t,boost(a,1.8));shield();break;
        case 'kite':case 'ramya':hit(t,boost(a,2.8));break;
        case 'mark':case 'mei':restore(.29);event.sound='heal';break;
        case 'susie':case 'luna':all.forEach(u=>hit(u,boost(a,1.35),12));break;
        case 'brian':case 'jarrod':all.forEach(u=>hit(u,boost(a,1.25)));shield();break;
        case 'yhwh':reap([t],a.power*1.8);break;
        case 'gpt':
          mend(team.find(u=>!alive(u))||low(team),.82);
          for(const u of team)if(u.delayed){u.at=Math.max(s.now,u.at-25);u.delayed=false;}
          event.sound='heal';break;
      }
    }else if(action==='pair'){
      gain(-3);event.name=partners[helper.id][0];event.sound='cast';
      const power=a.power+helper.power,one=k=>hit(t,Math.round(power*k));
      uproot();
      for(const u of team)u.flustered=false;
      // Even a restorative duet tears up the seal.
      for(const u of all)if(u.sealed){u.sealed=false;event.broken=true;}
      switch(FarmSixGuests.moves[helper.id]||helper.id){
        case 'jing':case 'jason':hit(t,Math.round(power*2.1),22);break;
        case 'judy':all.forEach(u=>hit(u,Math.round(power*1.25),16));break;
        case 'mandi':one(1.8);shield();break;
        case 'kite':case 'ramya':one(2.6);break;
        case 'mark':case 'mei':restore(.4,true);event.sound='heal';break;
        case 'susie':case 'luna':all.forEach(u=>hit(u,Math.round(power*1.52)));break;
        case 'brian':case 'jarrod':all.forEach(u=>hit(u,power));shield();break;
        case 'gpt':one(1.8);restore(.19);break;
        case 'yhwh':reap(all,power*1.3);break;
      }
      if(school[t.id]&&a.id==='jarrod'&&helper.id==='jason'){
        event.name='Bros';shield();
      }
    }
    if((action==='solo'||action==='pair')&&[a,helper].some(h=>h&&['mei','luna'].includes(h.id))){
      for(const u of team)if(u.illness){u.illness=null;event.cured=true;}
      if(event.cured&&action==='solo')event.name='White Magic';
    }
    if(!a.enemy&&s.index===10){
      const boss=s.enemies[0];
      if(boss.mirror){boss.mirror--;event.expired=!boss.mirror;}
      if(a.stink&&s.enemies.some(alive)){
        a.stink--;event.sting=Math.min(a.hp,8);
        hit(a,event.sting,0,true);
      }
    }
    a.flustered=false;
    a.lastTurn=s.now;a.at=s.now+a.interval;a.turns++;
    if(!a.enemy){
      s.turns++;
      for(const key of ['peace','image','smoke'])if(s[key])s[key]--;
      for(const u of team)if(u.bowed)u.bowed--;
    }
    // A comic second wind lasts for two of Jarrod's own decisions. Neither
    // joining a duet nor taking a hit counts as spending a turn.
    if(a.ipaTurns){
      a.ipaTurns--;
      if(!a.ipaTurns&&s.enemies.some(alive)){a.hp=0;event.relapse=true;}
    }
    const boss=s.enemies[0];
    if(boss.id==='boss'&&alive(boss)&&boss.phase<2&&boss.hp<=boss.max*(2-boss.phase)/3){
      boss.phase++;boss.turns=0;boss.sealed=true;
      boss.interval=boss.phase===1?35:31;event.phase=boss.phase;
    }
    if(boss.id==='cloud'&&!alive(boss)){
      for(const u of s.enemies)u.hp=0;
      for(const u of team){u.bowed=0;u.chosen=false;u.held=null;}
      s.image=0;
    }
    if(boss.id==='cloud'&&!boss.phase&&alive(boss)&&boss.casts>=4&&boss.hp<=boss.max*.56){
      boss.turns=0;boss.phase=1;event.storm=true;
      // Give a proper turn to react even if the last seed delayed a hero.
      boss.at=Math.max(boss.at,Math.min(...team.filter(present).map(u=>u.at))+1);
    }
    if(!team.some(present))s.outcome='loss';
    else if(!s.enemies.some(alive)||boss.id==='trainer'&&!alive(s.enemies[1]))s.outcome='win';
    if(s.outcome&&s.index===52)for(const u of team)u.illness=null;
    return event;
  }

  // RENDERER. Enemies share the same integer sprite grid in the field
  // and in battle. Feet are the local origin, with all poses facing left.
  const ink='#17152c',blue='#254560',navy='#152338',gray='#698298',ice='#b4dce8',
    plum='#562c63',wine='#802e4d',red='#e34f49',rose='#ff8c73',rust='#a05838',
    gold='#ffca66',cream='#ffe7ad',white='#fffbea',sea='#157578',mint='#76e6cf';
  const PI=Math.PI,sin=Math.sin,cos=Math.cos,round=Math.round;
  const star=({r},x,y,c,n=2)=>{
    r(x-n,y,n*2+1,1,c);r(x,y-n,1,n*2+1,c);r(x,y,1,1,white);
  };
  function modernity(a,t,phase,sealed,hooded,change){
    const {d,r,line,f,box,text}=a;
    const cold=['#73d8ff','#c389ff','#ff837d'][phase],dark='#8e0b29';
    const sway=round(3*sin(2*t));
    // Leave the previous outfit in place until the blow lands.
    for(let j=0;j<2+phase;j++){
      const k=1.7*t+j*2;
      for(let i=0;i<15;i++){
        const angle=k+i*.073,radius=53+3*j;
        r(cos(angle)*radius,-61+sin(angle)*radius,2,2,i>10?cream:cold);
      }
    }
    if(!phase){
      coat(a,t,sway,cold,dark,hooded);
    }else{
      const lock=Math.min(1,change*2.8);
      FarmSixReveal.form(d,phase,t,lock);
      if(change<1){
        // Two sleeves fall away. The last suit locks in from the sides.
        if(phase===1){
          for(const side of [-1,1]){
            d.save();d.translate(side*round(change*33),round(121*change*change));
            d.globalAlpha*=1-change;
            d.beginPath();d.rect(side<0?-48:0,-73,48,68);d.clip();
            coat(a,t,sway,cold,dark,false);d.restore();
          }
        }
        const y=-8-change*121;
        line(-48,y,48,y,cold,2);star(a,round(change*96)-48,y,white,5);
      }
    }
    if(sealed){
      for(const k of [-1,1]){
        line(0,-127,k*65,-70,gold,2);line(k*65,-70,0,0,gold,2);
        star(a,k*65,-70,white,4);
      }
      box(-20,-28,41,12,ink,gold);text(1,-24,'SEALED',gold);
    }
  }
  function coat(a,t,sway,cold,dark,hooded){
    const {r,line,f,box,text}=a;
    const cloak=[[-25,-84],[-44,-73],[-39,-53],[-55,-3],[-36,-15],[-39,-3],[-10,-9],
      [sway,0],[21,-8],[42,-3],[37,-15],[55,-4],[39,-57],[44,-73],[25,-84]];
    f(cloak,ink);
    for(const k of [-1,1]){
      f([[0,-68],[k*40,-61],[k*49,-11],[k*31,-18],[k*36,-7],[k*15,-14],[sway,-8]],dark);
      f([[k*3,-48],[k*32,-50],[k*41,-17],[k*30,-25],[k*16,-19],[k*4,-20]],'#c40b28');
      line(k*23,-47,k*30,-16,ink,4);
      line(k*26,-33,k*36,-26,gold);
      line(k*5,-27,k*23,-29,'#700c26',2);
      const u=k*44,v=-101+2*sin(t*3);
      f([[u-4,v],[u,v-10],[u+4,v],[u,v+9]],cold);
      line(u,v-6,u,v+4,ink);
    }
    line(4,-46,sway,-10,ink,4);
    line(5,-46,sway+1,-11,rust);
    for(let i=0;i<22;i++){
      const x=(i%2?1:-1)*(37+i*17%24),y=-89+(i*13+round(t*10))%75;
      if(i%7===0)star(a,x,y,cold);else r(x,y,1,1,i%3?white:cold);
    }
    FarmSixReveal.sprite(a.d,hooded,0,-45,94);
    // The ruler extends between two detached, gloved hands.
    const half=43+sway;
    box(-half,-48,half*2+1,11,gold,ink,white);
    for(let i=-half+3;i<half;i+=4)r(i,-46,1,i%8<0?4:6,rust);
    box(-13,-50,27,15,ink,cold);text(0,-45,'6 FT',cream);
    for(const k of [-1,1]){
      const x=k*half;
      box(x-6,-51,14,19,dark,ink,cold);
      for(let j=0;j<3;j++)box(x-6,-50+j*5,12-j,6,'#df903d',ink,cream);
    }
  }
  // Use the editor's regular feet, faces and hair at the field scale. An
  // item in each person's hand becomes the projectile when they cast.
  const sheets=new Map();
  function schoolItem({r,e,f,box,line},item,x,y){
    if(item==='flask'){
      box(x-3,y-7,7,9,ice,ink);f([[x-1,y-3],[x-8,y+6],[x+8,y+6],[x+1,y-3]],ink);
      f([[x-2,y],[x-5,y+4],[x+5,y+4],[x+2,y]],mint);r(x-1,y+1,2,2,white);
    }else if(item==='book'){
      box(x-7,y-7,15,15,wine,ink,red);r(x-5,y+4,11,2,cream);
      r(x-5,y-5,2,8,gold);r(x-1,y-4,6,2,cream);
    }else if(item==='ruler'){
      box(x-3,y-10,7,21,gold,ink,cream);
      for(let i=0;i<6;i++)r(x,y-8+3*i,i%2?2:3,1,rust);
    }else if(item==='stamp'){
      box(x-8,y+1,17,7,red,ink,rose);box(x-6,y+6,13,3,ink,wine);
      box(x-3,y-5,7,8,rust,ink,gold);e(x,y-5,5,5,ink);e(x,y-6,4,3,red);r(x-2,y-7,3,1,cream);
    }else if(item==='clipboard'){
      box(x-7,y-9,15,19,rust,ink,gold);r(x-5,y-7,11,15,cream);
      box(x-3,y-10,7,4,gray,ink,white);
      for(const j of [-4,0,4]){r(x-4,y+j,2,2,red);r(x-1,y+j,5,1,blue);}
    }else if(item==='baton'){
      line(x-6,y-12,x,y+3,ink,3);line(x-5,y-11,x+1,y+3,cream);
      line(x,y,x+2,y+7,rust,3);
    }else if(item==='music'){
      for(const k of [-5,5]){r(x+k,y-7,2,13,gold);e(x+k-2,y+5,3,2,gold);}
      line(x-5,y-7,x+5,y-9,gold,3);
    }else if(item==='camera'){
      box(x-7,y-5,15,11,gray,ink,ice);r(x-5,y-7,4,2,ink);
      e(x+1,y,4,4,ink);e(x+1,y,2,2,blue);r(x,y-2,2,2,white);
    }else if(item==='badge'){
      f([[x-6,y-6],[x+6,y-6],[x+5,y+2],[x,y+7],[x-5,y+2]],gold);
      r(x-4,y-4,9,3,navy);r(x-1,y,3,3,white);
    }else if(item==='watch'){
      r(x-2,y-8,4,4,ink);e(x,y,6,6,ink);e(x,y,5,5,cream);
      line(x,y,x,y-4,rust);line(x,y,x+3,y,ink);
    }else if(item==='phone'){
      // A red handset with a short curl of cable.
      for(let j=0;j<9;j++)r(x+3-j,y+6+j%2,2,2,ink);
      line(x-5,y-4,x+4,y+4,ink,6);line(x-5,y-4,x+4,y+4,red,3);
      box(x-7,y-9,8,7,red,ink,rose);box(x+1,y-2,8,7,red,ink,rose);
    }else if(item==='racket'){
      box(x-2,y-1,5,12,gold,ink,cream);
      e(x,y-5,7,9,ink);e(x,y-5,6,8,red);e(x,y-5,5,7,navy);
      for(let k=-3;k<=3;k+=3){
        r(x+k,y-10,1,11,ice);r(x-4,y-5+k,9,1,ice);
      }
      e(x-6,y+5,3,3,ink);e(x-6,y+5,2,2,'#dcff55');
    }else if(item==='sprig'){
      line(x,y+3,x,y-9,ink,3);line(x,y+3,x,y-9,mint);
      for(const k of [-1,1]){
        const u=x+k*4,v=y-4+k*2;
        e(u,v,5,3,ink);e(u,v,4,2,'#8cdc5c');r(u-2,v-1,3,1,cream);
      }
      box(x-5,y+2,11,8,rust,ink,rose);box(x-7,y,15,5,red,ink,rose);
    }else{
      box(x-7,y-5,15,11,white,ink);line(x-6,y-4,x,y,blue);line(x+6,y-4,x,y,blue);
      r(x-1,y-1,3,3,red);
    }
  }
  function schoolSprite(a,id,t,casting,arena=true,face='left',walking=false,variant=0){
    const {d}=a,{age,sex,hair,hairColor,shirtColor,skin,item,glasses}=school[id];
    d.save();d.imageSmoothingEnabled=false;d.scale(FarmSixWalk.scale,FarmSixWalk.scale);
    if(id==='chosen'){
      FarmSixArt.draw(d,'judy',0,0,t,{look:'high',pose:casting?'cast':'idle',face:'left',eyeGlow:mint});
      d.restore();
      a.e(0,-26,15,25,'#41b88f53');
      for(const x of [-7,0,7])star(a,x,-59+round(2*sin(t*4+x)),gold,x?2:4);
      return;
    }
    if(window.FarmSixFaculty?.draw(d,id,0,0,t,{face,walking,arena,casting,variant})){
      d.restore();return;
    }
    if(!sheets.has(id)){
      const look={...AvatarMaker.preset(0,sex),visualAge:age,hair,hairColor,shirtColor,skin,
        hat:0,shirt:1,glasses,pantsColor:'#343345',shoeColor:'#362830'};
      sheets.set(id,FarmSprites.create(look,0,age));
    }
    const body=sheets.get(id);
    d.drawImage(body.frame(face,walking?[1,0,2,0][Math.floor(t*7)%4]:casting?1:0),-12,-31);
    d.restore();
    const left=item==='badge'?-8:-15;
    schoolItem(a,item,face==='right'?-left:left,2*body.headOffset-(casting?37:27)+round(sin(3*t)));
    if(casting)star(a,-24,-43,mint,5);
  }
  function creature(a,id,t,phase=0,sealed=false,hooded=false,reveal=0,casting=false,cue){
    if(FarmSixDeans.draw(a,id,t,casting))return;
    const {d,r}=a,bob=round(2*sin(4*t));
    d.save();d.translate(0,bob-3);
    if(id==='boss'){
      const change=cue?.change??1;
      modernity(a,t,change<0?phase-1:phase,sealed&&change>=.35,hooded,change<0?1:change);
    }else if(id==='cloud'){
      for(let i=0;i<24;i++){
        const q=t*.7+i*PI/12;
        const x=round(cos(q)*51),y=round(-43+sin(q)*49);
        if(i%4===0)star(a,x,y,gold,3);else r(x,y,2,2,i%2?cream:mint);
      }
      FarmSixArt.draw(d,'cloud',0,0,t,{face:'left',reveal,...cue,pose:casting?'cast':'idle'});
    }
    d.restore();
  }
  function foe(d,n,x,y,t=0,hooded=true,face='left',walking=false){
    const id=waves[n][0][0],scale=school[id]?1/FarmSixWalk.scale:id==='boss' ? .26 : .43;
    d.save();d.translate(round(x),round(y));d.scale(scale,scale);
    const a=FarmPlacesArt.kit(d.canvas);
    if(school[id])schoolSprite(a,id,t,false,false,face,walking);
    else creature(a,id,t,0,false,hooded);
    d.restore();
  }

  // Jarrod keeps his own lane. No leap, pair or projectile moves him
  // through the group. A pair sends two arcs of light to the same target.
  function arrange(s,pad){
    s.pad=pad;
    // Space the second row by a whole standing sprite, even at full party size.
    const partySpots={jarrod:[19,96],jason:[141,112],ramya:[78,100],
      luna:[64,166],mei:[112,178],gpt:[151,180]};
    // A legacy save may have GPT before YHWH. Leave space for either
    // travel companion, including the full span of the sower’s cloak.
    if(s.heroes.length===6){
      if(s.heroes.some(u=>u.id==='yhwh'))Object.assign(partySpots,{
        ramya:[76,91],jason:[141,105],yhwh:[60,185],mei:[124,180],luna:[165,170]});
      else partySpots.mei=[106,177];
    }
    if(s.heroes.length===7)Object.assign(partySpots,{ramya:[63,101],mei:[104,96],
      jason:[145,108],yhwh:[60,185],gpt:[125,179],luna:[165,174]});
    if(!s.heroes.some(u=>u.id==='jarrod')){
      Object.assign(partySpots,{yhwh:[40,116],jason:[104,106],ramya:[153,100],
        luna:[47,181],mei:[106,181],gpt:[156,178]});
    }
    if(s.heroes.some(h=>h.id==='judy'||h.id==='mandi')){
      Object.assign(partySpots,{ramya:[66,102],mei:[113,96],jason:[161,108]});
      const row=s.heroes.filter(h=>!['jason','jarrod','ramya','mei'].includes(h.id));
      row.forEach((h,i)=>partySpots[h.id]=[60+Math.round(i*108/Math.max(1,row.length-1)),180-i%2*5]);
    }
    if(s.heroes.length===1){
      const id=s.heroes[0].id;
      partySpots[id]=[98,152];
    }
    const enemySpots=[null,[[265,173]],[[229,134],[304,167]],[[221,110],[303,138],[236,178]]];
    for(const u of s.heroes)[u.x,u.y]=partySpots[u.id];
    if(s.index!==11)for(const u of s.enemies)[u.x,u.y]=enemySpots[s.enemies.length][u.slot];
    if(s.index===53){
      const depth=Math.min(51,round(pad*.55));
      Object.assign(s.enemies[0],{x:176,y:109});
      Object.assign(s.enemies[1],{x:44,y:67});
      for(const u of s.heroes){
        const spot=({jarrod:[20,155],ramya:[89,168],jason:[144,180],mei:[212,180],luna:[274,165]})[u.id];
        if(spot){u.x=spot[0];u.y=spot[1]+depth;}
      }
    }
    if(s.index===10){
      Object.assign(s.enemies[0],{x:228,y:173});
      Object.assign(s.enemies[1],{x:314,y:127});
    }
    // On tall screens keep the original sprite scale. The party wades
    // into the foreground and the cloud hovers high above the lamps.
    if(s.index===11){
      const reach=Math.min(1,pad/106);
      for(const u of s.heroes){
        const [x,y]=({jarrod:[29,162],jason:[164,169],ramya:[94,152],
          mei:[159,230],luna:[98,226],gpt:[208,230],yhwh:[44,252],judy:[46,237],mandi:[255,222]})[u.id];
        u.x=round(u.x+(x-u.x)*reach);u.y=round(u.y+(y-u.y)*reach);
      }
      const lead=s.enemies[0];
      if(s.enemies.length===1)Object.assign(lead,{x:265-round(29*reach),y:173-round(86*reach)});
      else Object.assign(lead,{x:257-round(48*reach),y:117-round(52*reach)});
      if(s.enemies.some(u=>u.role==='chosen'))lead.x=275;
      for(const u of s.enemies.slice(1)){
        u.x=({parents:216,date:274,ally:320,chosen:199})[u.role];
        u.y=u.role==='chosen'?104-round(56*reach):177-round(26*reach);
      }
    }
    s.drawOrder=s.units.slice().sort((a,b)=>a.y-b.y);
  }
  function label(a,x,y,msg,color=white){
    a.text(x+1,y+2,msg,ink,2);a.text(x,y,msg,color,2);
  }
  // The backdrop keeps the walk camera. Apply that exact same lens to
  // party members while the controls, target and HP bars stay on the HUD.
  function traveller(d,id,x,y,t,pose,face='right',cue){
    const scale=FarmSixWalk.scale;
    d.save();d.translate(round(x),round(y));d.scale(scale,scale);
    FarmSixArt.draw(d,id,0,0,t,{pose,face,...cue,look:id==='judy'||id==='mandi'?'high':'plain'});
    d.restore();
  }
  function shieldRing({line,e},u,t){
    const x=u.x,y=u.y-30;
    e(x,y,21,34,'#55ffe528');
    for(let i=0;i<6;i++){
      const ang=i*PI/3;
      line(x+21*sin(ang),y+34*cos(ang),x+21*sin(ang+PI/3),y+34*cos(ang+PI/3),sin(t*6+i)>0?mint:ice);
    }
  }
  function sprout({d,line,e,r,f},x,y,t,growth){
    // A stalk pushes through the cracked husk before the leaves unfold.
    const height=round(14*growth),reach=round(7*growth*growth);
    const tip=x+round(2*sin(t*4)*growth);
    e(x,y,9,3,ink);e(x,y,8,2,rust);
    if(growth<.55)FarmSixArt.kernel(d,x,y-2,growth);
    if(!height)return;
    line(x,y,tip,y-height,ink,4);line(x,y,tip,y-height,'#aeed72',2);
    for(const k of [-1,1]){
      const h=y-height+3+k;
      f([[tip,h],[tip+k*3,h-4],[tip+k*(reach+3),h-5],[tip+k*reach,h+1],[tip,h+3]],ink);
      f([[tip,h+1],[tip+k*3,h-2],[tip+k*(reach+1),h-4],[tip+k*reach,h],[tip,h+1]],k<0?'#69c550':'#abd84a');
      line(tip,h+1,tip+k*reach,h-2,'#e2ff88');
    }
    if(growth>.85)star({r},tip,y-18,gold);
  }
  function sowerCue(t,spell,progress){
    // A sideways look now and then. Save the full grin for a handful of
    // spells and always turn away before the next player decision.
    const turn=spell==='Harvest'||spell==='Jacob'||spell==='Bumper Crop';
    const flash=spell===peace||spell==='Brush Fire';
    const glimpse=turn?progress>.28&&progress<.87:flash&&progress>.39&&progress<.67;
    const glance=spell?sin(PI*progress):Math.max(0,Math.min(1,3.7-Math.abs(t%8.7-6.8)*5.8));
    return {spell,progress:spell?progress:undefined,glimpse,glance};
  }
  function drawUnit(a,s,u,t,event,p,done){
    const {d,e,r,box,f}=a,active=!event&&!done&&s.actor===u;
    const actor=event&&(u===event.a||(u===event.helper&&(u.enemy||event.action==='pair')));
    const effect=event?.effects.find(h=>h.u===u);
    const hurt=effect?.n<0&&p>.45&&p<.88;
    const dead=!alive(u)&&(!effect||p>.67)||(event?.action==='ipa'&&u.id==='jarrod'&&p<.68);
    if(u.id==='torch'){
      FarmSixTrailer.torch(a,u.x,u.y-21,t,event?.fall);
      if(s.target===u&&!done&&!event?.fall){
        box(u.x-16,u.y+3,32,7,ink,gold);
        r(u.x-14,u.y+5,Math.ceil(28*u.hp/u.max),3,red);
        f([[u.x-24,u.y+1],[u.x-17,u.y+6],[u.x-24,u.y+11]],gold);
      }
      return;
    }
    if(u.enemy&&dead||u.chosen)return;
    const planted=u.id==='jarrod'||u.id==='barded'||event?.name==='PVC Pipe';
    const j=actor&&!planted?round((u.enemy?-7:7)*sin(p*PI)):0;
    const x=u.x+j+(hurt?round(sin(p*52)*2):0),y=u.y,boss=u.id==='boss'||u.id==='cloud';
    e(x,y,boss?53:u.enemy?20:12,boss?9:4,'#130e306e');
    if(active||actor){
      e(x,y,u.enemy?22:15,5,u.color||red);e(x,y,u.enemy?19:12,3,blue);
    }
    if(u.enemy){
      d.save();d.translate(x,y);
      if(hurt&&sin(42*p)>0)d.globalAlpha=.48;
      if(school[u.id]){
        if(event?.arrival===u&&u.role==='date'){
          const reach=sin(p*PI);
          d.translate(round((event.child.x+21-x)*reach),round((event.child.y-y)*reach));
          a.line(-10,-30,-21,-27,'#8ea670',5);
        }
        if(event?.arrival===u&&u.role==='chosen'){
          const v=Math.max(0,1-p*1.7);
          d.translate(round((event.child.x-x)*v),round((event.child.y-y)*v-22*sin(v*PI)));
        }
        schoolSprite(a,u.id,t,actor,true,u.id==='trainer'?'down':'left',false,u.variant);
      }
      else{
        let reveal=u.mist?0:1;
        if(actor&&event.beforeCloud!==undefined&&event.beforeCloud!==u.mist){
          const q=Math.min(1,p*3);
          reveal=u.mist?1-q:q;
        }
        const cue=u.id==='cloud'?sowerCue(t,actor&&event.name,p):
          u.id==='boss'&&event?.phase?{change:Math.min(1,(p-.42)/.44)}:undefined;
        creature(a,u.id,t+u.slot,u.phase,u.sealed,false,reveal,actor,cue);
      }
      d.restore();
      if(!done){
        const w=boss?100:u.id==='trainer'?76:48,left=x-w/2;
        if(u.shh){
          box(x+19,y-61,74,19,navy,mint);
          f([[x+19,y-48],[x+13,y-40],[x+28,y-44]],mint);
          label(a,x+56,y-56,'SHH  '+u.shh.heal,mint);
          star(a,x+60,y-51,mint,3);
        }
        box(left-2,y+3,w+4,11,ink,u===s.target?gold:gray);
        r(left,y+5,Math.ceil(w*u.hp/u.max),4,u.sealed?gold:red);
        r(left,y+10,round(w*readiness(u,s.displayTime??s.now)/100),2,gold);
        if(s.target===u){
          f([[left-10,y+1],[left-3,y+7],[left-10,y+13]],ink);
          f([[left-9,y+3],[left-4,y+7],[left-9,y+11]],gold);
        }
      }
    }else{
      const jarrod=u.id==='jarrod',strike=event?.action==='hit';
      let pose='idle';
      if(dead&&(event?.relapse&&u===event.a&&p<.64))pose='cast';
      else if(dead)pose='down';
      else if(s.outcome==='win'&&done)pose='win';
      else if(hurt)pose='hit';
      else if(u.held)pose=u.id==='gpt'?'panic':'hit';
      else if((event?.stage&&u===event.jason)||(actor&&event.phone)||(!event&&active&&lookingDown(u)))pose='phone';
      else if(actor)pose=event.action==='guard'?'guard':strike?'attack':'cast';
      else if(s.guard||event?.blocked)pose='guard';
      else if(u.id==='gpt'&&u.flustered)pose='panic';
      else if(jarrod&&t%9<.9)pose='cough';
      const gasp=event?.name===vacuum&&p>.45&&!dead;
      if(u.bowed&&!dead&&u.id==='gpt'){
        traveller(d,u.id,x,y,t,'sit');
        box(x-12,y-64,24,14,ink,gold);label(a,x,y-62,String(u.bowed),gold);
      }else if(u.bowed&&!dead){
        // Lower the hips and set both knees on the floor. Never use the KO pose.
        d.save();d.beginPath();d.rect(x-25,y-52,53,46);d.clip();
        traveller(d,u.id,x,y+9,t,'guard');d.restore();
        for(const dx of [-8,6]){
          e(x+dx,y-4,7,5,ink);e(x+dx,y-5,6,3,blue);
          r(x+dx-4,y-7,7,1,gray);
        }
        box(x-12,y-64,24,14,ink,gold);label(a,x,y-62,String(u.bowed),gold);
      }else if(gasp){
        d.save();d.translate(x,y);d.rotate(-.13+.07*sin(t*11));
        traveller(d,u.id,0,0,t,'cough');d.restore();
        for(let j=0;j<3;j++){
          const q=(p*3+j/3)%1;
          e(x+11+12*q,y-(u.id==='luna'?21:37)-15*q,3-2*q,3-2*q,ice);
        }
      }else traveller(d,u.id,x,y,u.id==='gpt'&&pose==='win'?t-s.wonAt:t,pose,s.index!==53?'right':x<110?'right':x>240?'left':'up',
        u.id==='yhwh'?sowerCue(t,actor&&event.name,p):u.id==='gpt'?{progress:p}:undefined);
      if(!dead&&(s.guard||event?.blocked))shieldRing(a,u,t);
      if(jarrod&&s.heroes.length>1){
        box(2,y+6,36,11,ink,rose);a.text(20,y+9,u.ipaTurns?'COVID '+u.ipaTurns:'COVID',rose);
        r(13,y+20,36,1,cream);r(13,y+18,1,5,cream);r(49,y+18,1,5,cream);
        box(21,y+16,22,10,ink,ink);a.text(32,y+18,'6 FT',cream);
      }
      if(u.flustered&&!dead){
        const v=y-59+round(2*sin(t*5));
        label(a,x+15,v,'?',rose);
      }
      if(!dead&&(u.held||u.illness||u.stink)){
        const tag=u.stink?'PU '+u.stink:u.held?'HELD':u.illness==='HIV'?'HIV':'HEP B';
        box(x-14,y-62,29,10,ink,u.held?gold:rose);a.text(x,y-60,tag,white);
      }
      if(active){
        const h=u.id==='yhwh'?94:u.id==='luna'?57:u.id==='gpt'?79:72;
        const v=Math.max(25,y-h+round(sin(t*5)*2));
        f([[x-7,v],[x+8,v],[x,v+9]],ink);
        f([[x-5,v+1],[x+6,v+1],[x,v+7]],gold);
      }
    }
    if(u.sown&&!dead&&!(event?.name==='Plant Seed'&&effect&&p<.46)){
      const growth=event?.name==='Plant Seed'&&effect?Math.min(1,(p-.46)/.34):1;
      sprout(a,x+(u.enemy?(boss?-47:-23):13),y,t,growth);
    }
  }
  // The leading sprite identifies who sent a strike, including in a Double.
  function missile(a,source,x,y,heal,p){
    const {e,f,r,line,box}=a;
    if(school[source.id])schoolItem(a,school[source.id].item,x,y);
    else if(heal){
      r(x-5,y-1,11,3,mint);r(x-1,y-5,3,11,mint);star(a,x,y,white);
    }else if(source.id==='cloud'||source.id==='yhwh'){
      FarmSixArt.kernel(a.d,x,y,1,source.enemy?-1:1);
    }else if(source.id==='jarrod'){
      const c=source.color||gold;
      e(x-3,y+4,3,2,ink);e(x-3,y+3,3,2,c);r(x-1,y-6,2,10,c);
      line(x,y-6,x+5,y-4,c,2);
    }else if(source.id==='ramya'||source.id==='boss'){
      e(x,y,7,7,ink);e(x,y,6,6,source.color||gold);e(x,y,4,4,ink);
      line(x,y,x+3*cos(p*13),y+3*sin(p*13),white);
      line(x,y,x+4*cos(p*8),y+4*sin(p*8),gold);
    }else if(source.id==='luna'||source.enemy){
      for(const k of [0,1,2]){
        const u=x+k*4,v=y-5*sin(k+p*10);
        e(u,v,4-k,4-k,mint);e(u,v,3-k,3-k,blue);r(u-1,v-1,2,1,white);
      }
    }else star(a,x,y,white,5);
  }
  function pocket(a,event,p){
    const {box,r,line}=a,ramya=event.a,jarrod=event.effects[0].u;
    // Two separate arcs so Ramya really swipes it from Jason's pocket.
    const via=p<.32,from=via?event.pocket:ramya,to=via?ramya:jarrod;
    const v=via?p/.32:Math.min(1,(p-.32)/.37);
    const x=from.x+(to.x-from.x)*v,y=from.y-10+(to.y-from.y)*v-17*sin(v*PI);
    if(p<.73){
      box(x-7,y-11,15,18,rust,ink,cream);r(x-5,y-7,11,9,gold);
      a.text(x,y-5,'IPA',ink);r(x-5,y+4,11,2,ice);star(a,x+5,y-10,white);
    }
    if(p<.39){
      const j=event.pocket;
      box(j.x+2,j.y-57,45,20,ink,gold);
      label(a,j.x+24,j.y-52,'HEY',gold);line(j.x+7,j.y-38,j.x+4,j.y-32,gold);
    }else if(p>.69){
      star(a,jarrod.x,jarrod.y-45,mint,5);
      label(a,jarrod.x+10,jarrod.y-64,'2 TURNS',mint);
    }
  }
  // The call can stay on screen indefinitely. Reuse Jarrod's story
  // portrait and keep the battle, including the initiative clock, paused.
  function phone(a,event,p,t,reduced){
    const {d,e,r,box,line,text}=a;
    if(event.stage==='vortex'){
      const j=event.jason,q=reduced?1:Math.min(1,p*1.4);
      const x=j.x+(226-j.x)*q,y=j.y-25-31*sin(PI*q);
      const radius=reduced?35:Math.min(1,p*4)*39;
      e(226,88,radius,radius,ink);
      for(let i=0;i<54;i++){
        const angle=(reduced?0:p*6)+i*.23+Math.floor(i/18)*PI*2/3;
        const rad=radius*(.18+.05*(i%18));
        r(226+rad*cos(angle),88+rad*sin(angle),3,3,i%5?plum:gold);
      }
      box(x-8,y-13,16,26,navy,gold);r(x-6,y-9,12,15,mint);r(x-2,y+8,4,2,white);
      return;
    }
    const ringing=event.stage==='phone',accent=ringing?gold:event.pickedUp?mint:rose;
    r(0,24,352,168,'#100d29bd');
    box(119,27,114,161,navy,ink,ice);box(122,30,108,155,ink,gray);
    r(167,33,18,2,gray);r(190,33,2,2,mint);
    box(126,38,100,137,navy,blue);
    for(let i=0;i<4;i++)r(132+i*3,49-i*2,2,2+i*2,mint);
    text(176,45,'FRIDAY',cream);box(207,44,12,7,sea,ice);r(219,46,2,3,ice);
    // This font has no colon. Draw the two dots between hours and minutes.
    label(a,151,56,'5',white);r(158,58,2,2,white);r(158,63,2,2,white);
    label(a,172,56,'59',white);label(a,195,56,'PM',white);
    box(151,75,50,50,blue,accent);FarmSixArt.portrait(d,'jarrod',152,76,t,{look:'plain'});
    label(a,176,132,'JARROD',cream);
    label(a,176,154,ringing?'INCOMING':event.pickedUp?'CONNECTED':'VOICEMAIL',accent);
    r(164,179,24,2,gray);
    for(const k of [-1,1])for(let j=0;j<3;j++){
      if(ringing){
        const x=176+k*(65+9*j),h=9+j*7;
        const color=j===Math.floor(3*t)%3?accent:blue;
        line(x,103-h,x+k*4,99-h/2,color,2);line(x+k*4,99-h/2,x+k*4,107+h/2,color,2);
        line(x+k*4,107+h/2,x,103+h,color,2);
      }
    }
  }
  // A slash sends a crescent of light across the room. Keep each party
  // member in their lane, including when Luna sweeps an entire formation.
  function blade(a,actor,p){
    const {d,line,f}=a,x=actor.x+14+round(7*sin(PI*p)),y=actor.y-(actor.id==='luna'?15:23);
    d.save();d.translate(x,y);d.rotate(-1.12+1.65*Math.min(1,p/.44));
    line(-6,0,5,0,ink,5);line(-5,0,4,0,rust,3);
    f([[0,-4],[23,-3],[29,0],[23,3],[0,4]],ink);
    f([[0,-2],[23,-2],[27,0],[23,2],[0,2]],ice);
    line(2,-1,23,-1,white);line(0,-6,0,6,gold,3);star(a,1,0,actor.color,3);d.restore();
  }
  // Judy's dreidel has the same silhouette when it spins back from the
  // other side. The two short paths on its faces alternate as it turns.
  function dreidel(a,x,y,p){
    const {d,e,r,f,box,line}=a;
    d.save();d.translate(round(x),round(y));d.rotate(.23*sin(p*31));
    e(0,13,13,3,'#040c2844');
    const w=7+round(3*cos(8*PI*p));
    r(-2,-17,5,10,gold);r(-1,-15,2,7,cream);
    f([[-w,6],[0,14],[w+1,6]],rust);f([[-w,6],[0,12],[w-1,6]],gold);
    box(-w,-8,2*w+1,16,blue,gold,ice);
    if(sin(8*PI*p)>0){
      line(-1,-4,2,-4,cream,2);line(2,-4,2,4,cream,2);line(-3,4,2,4,cream,2);
    }else{
      line(-3,-4,2,-4,cream,2);line(2,-4,3,4,cream,2);line(-3,4,2,0,cream,2);
    }
    d.restore();
  }
  function guestSpell(a,event,p){
    const {line,e,f,r,box}=a,{a:actor,action,name}=event;
    const spin=name==='Dreidel'||name==='Double Spin';
    const needle=name==='Needle',cut=action==='cut',love=action==='love';
    if(!spin&&!arts[action]&&!needle)return false;
    const start=name==='Double Spin'?event.helper:actor;
    const x=start.x+(start.enemy?-10:12),y=start.y-25;
    if(love&&p<.74){
      const recoil=p>.39&&p<.52?-3:0;
      box(x+recoil,y-8,22,7,gray,ink,ice);
      r(x+3+recoil,y-1,6,8,ink);r(x+4+recoil,y,4,5,rust);
      if(recoil)star(a,x+24,y-5,cream,8);
    }
    for(const {u,n} of event.effects){
      if(n>0)continue;
      const tx=u.x,ty=u.y-(u.id==='cloud'?48:29),q=Math.min(1,p/.46);
      const px=x+(tx-x)*q,py=y+(ty-y)*q-19*sin(PI*q);
      if(spin){
        if(p<.78){
          dreidel(a,px,py-8*sin(p*PI),p);
          for(let i=0;i<5;i++)star(a,px+16*sin(p*20+i),py+6*cos(p*20+i),ice);
        }
      }else if(needle&&p<.49){
        line(px-11,py,px,py,ice);box(px-1,py-3,15,7,cream,ink,ice);
        r(px+2,py-1,7,3,plum);r(px+13,py-1,6,2,gray);r(px+18,py-3,2,6,ice);
      }else if(love&&p>.39&&p<.49){
        line(x+24,y-5,tx,ty,gold,3);line(x+24,y-6,tx,ty,white);
      }else if(cut&&p>.22&&p<.75){
        for(const side of [-1,1]){
          const edge=side===1?1:Math.min(1,(p-.22)*5);
          const tip=tx+side*(56*edge-28),end=ty+60*edge-30;
          line(tx-28*side,ty-30,tip,end,plum,6);line(tx-28*side,ty-30,tip,end,white,2);
          star(a,tip,end,rose,5);
        }
      }else if(action==='paint'){
        for(let i=0;i<5;i++){
          const c=[rose,gold,mint,ice,plum][i],v=py+6*(i-2);
          line(x,y,px,v,c,3);e(px,v,4+i%2,4,c);
          if(p>.41)for(let j=0;j<6;j++){
            const radius=10+40*(p-.41);
            e(tx+cos(i+j*3)*radius,v+sin(i+j*3)*radius,3,3,c);
          }
        }
      }else if(action==='requiem'){
        for(let i=-2;i<=2;i++)line(x,y+i*4,px,py+i*4,'#ffcc6088');
        for(let i=0;i<6;i++){
          const v=(q+i*.16)%1,dx=x+(px-x)*v,dy=y+(py-y)*v+sin(v*8+p*4)*6+4;
          e(dx,dy,4,3,cream);r(dx+2,dy-12,2,12,gold);line(dx+4,dy-12,dx+8,dy-9,gold,2);
        }
      }
    }
    return true;
  }
  // Each spell has a short wind-up, a single impact and a clean recovery.
  // Return true to suppress the normal thrown item for these attacks.
  function schoolSpell(a,event,p,t){
    const {d,r,line,e,box,f}=a,{a:caster,name,effects,god}=event;
    if(!caster.enemy)return false;
    if(FarmSixDeans.spell(a,event,p))return true;
    const q=Math.min(1,p/.46),fade=sin(p*PI),x=caster.x-19,y=caster.y-33;
    if(name==='Senior Project'){
      const left=-(d.canvas.sixLeft||0),top=(216-d.canvas.height)/2;
      // The classroom goes black, a binder eclipses the desk lamp, then
      // all the loose pages rain down in a single long column of light.
      d.save();d.globalAlpha*=fade;
      r(left,top,d.canvas.width,d.canvas.height,'#080721c6');
      const v=68-round(16*q),h=round(56*fade);
      for(let i=0;i<30;i++){
        const k=i*PI/15+p*.8;
        line(176+cos(k)*h,v+sin(k)*h,176+cos(k)*(h+27),v+sin(k)*(h+27),i%3?plum:gold,2);
      }
      e(176,v,h,h,'#ffcc6333');e(176,v,h*.78,h*.78,ink);
      box(156,v-18,40,39,'#563259',gold,cream);
      for(let i=-1;i<=1;i+=2){
        box(166+i*9,v-14,18,29,cream,ink,white);
        for(let j=-8;j<=9;j+=5)r(169+i*9,v+j,11,1,red);
      }
      for(let i=0;i<29;i++){
        const a=i*2.39+4*p,rad=50+116*(1-q);
        const u=176+cos(a)*rad,vv=v+sin(a)*rad*.59+(p>.46?(p-.46)*(95+i*7):0);
        box(u,vv,8,10,cream,plum);r(u+2,vv+3,4,1,red);r(u+2,vv+5,4,1,red);
      }
      if(p>.4)for(const {u} of effects){
        const w=round(5+16*fade);
        f([[176,v],[u.x-w,u.y],[u.x+w,u.y]],'#f983d17c');
        line(176,v,u.x,u.y,gold,3);star(a,u.x,u.y-25,white,7);
      }
      d.restore();return true;
    }
    if(name===vacuum){
      // Air streams out of the entire room, not just one victim.
      for(let i=0;i<47;i++){
        const v=(i*.071+p*1.6)%1,u=11+i*39%189,w=24+i*53%161;
        const swirl=sin(v*PI+i*.2)*17;
        line(x+(u-x)*(1-v),y+(w-y)*(1-v)+swirl,
          x+(u-x)*(.93-v),y+(w-y)*(.93-v)+swirl,i%2?ice:mint);
      }
      e(x,y,19*fade,14*fade,ice);e(x,y,18*fade,13*fade,'#060716');
      return true;
    }
    if(god){
      const c=god==='thor'?ice:god==='odin'?gold:mint;
      const gx=x-24,gy=y-28;
      d.save();d.globalAlpha*=Math.min(1,fade*3);
      e(gx,gy-34,39,43,'#18122ebf');
      for(let j=0;j<18;j++)star(a,gx+38*cos(j*.35+p),gy-35+44*sin(j*.35+p),c);
      d.translate(gx,gy);d.scale(2,2);
      FarmSixFaculty.draw(d,god,0,0,t,{casting:true,arena:true});d.restore();
      if(p>.22&&p<.76)for(const {u} of effects){
        let px=gx,py=gy-18;
        for(let j=1;j<=9;j++){
          const k=j/9,arc=god==='thor'?sin(j*5+u.x)*11:god==='loki'?cos(k*8+p*6)*12:0;
          const xx=gx+(u.x-gx)*k,yy=gy-18+(u.y-gy-12)*k+(j===9?0:arc);
          line(px,py,xx,yy,c,3);line(px,py,xx,yy,white);px=xx;py=yy;
        }
        star(a,px,py,c,4);
      }
      return true;
    }
    if(event.arrival||name===peace||name===image){
      const u=event.arrival||caster;
      for(let i=0;i<27;i++){
        const k=i*PI*2/27+p*2,h=18+44*fade;
        star(a,u.x+h*cos(k),u.y-28+h*.55*sin(k),i%2?gold:mint,i%4?1:3);
      }
      return true;
    }
    for(const {u} of effects){
      const tx=x+(u.x-x)*q,ty=y+(u.y-y-29)*q;
      if(name==='PVC Pipe'||name.includes('Lance')||name==='Charge'||name==='Longsword'){
        const pipe=name==='PVC Pipe',wide=pipe?8:4,reach=p<.46?q:Math.max(0,2-2*p);
        const tip=x+(u.x-x)*reach,end=y+(u.y-y-29)*reach;
        line(x,y,tip,end,ink,wide);line(x,y,tip,end,pipe?white:gold,wide-2);
        line(x,y+1,tip,end+1,pipe?ice:rust);
        if(pipe){e(tip+2,end+3,4,6,white);e(tip+2,end+3,2,4,gray);}
        else f([[tip-10,end],[tip+6,end+6],[tip+4,end-6]],ice);
      }else if(name==='Blessé'){
        line(tx+4,ty-12,tx+12,ty-17,gold,4);
        f([[tx-18,ty+3],[tx+5,ty-15],[tx+10,ty-8]],white);
        line(tx+2,ty-17,tx+11,ty-6,gold,3);star(a,tx-14,ty+1,rose);
      }else if(name==='Geler'){
        for(let j=-2;j<=2;j++){
          const left=u.x+8*j,h=q*(35-7*Math.abs(j));
          f([[left-7,u.y],[left,u.y-h],[left+6,u.y]],'#78d9f6bb');
          line(left-5,u.y,left,u.y-h,white);
        }
      }else if(name==='Dormir')label(a,u.x+15,u.y-53-12*q,'ZZZ',ice);
      else if(name==='Fumer'){
        for(let j=0;j<6;j++)e(tx+11*sin(t+j),ty-j*3,7+j,6+j,'#c2b8cb91');
      }else if(name==='Egyptian Accent')label(a,tx,ty-26,'?',gold);
      else if(caster.id==='horticulture'){
        for(let j=0;j<6;j++){
          const h=u.y-j*q*7;
          line(u.x,u.y,u.x,h,'#507036',2);
          e(u.x+(j%2?4:-4),h,6,3,j%2?mint:'#6dc041');
          e(u.x-1,h,2,2,name==='Liriope'?'#e7b6ff':red);
        }
      }else if(caster.id==='judyMom')schoolItem(a,'book',tx,ty);
      else if(caster.id==='senior')schoolItem(a,'book',tx,ty);
      else if(['knight','barded','viking','jacob','jasonParents','ramyaParents','judyDate','ramyaDate'].includes(caster.id)){
        e(tx,ty,8,8,ink);e(tx,ty,7,7,gray);star(a,tx,ty,gold,5);
      }else return false;
    }
    return true;
  }
  function effect(a,event,p,t,reduced){
    const {r,e,line,box,text}=a;
    const {action,helper,tone,effects}=event;
    if(window.FarmSixPhiles?.draw(a,event,p,t,reduced))return;
    if(action==='ipa')return pocket(a,event,p);
    const spell=guestSpell(a,event,p)||schoolSpell(a,event,p,t);
    if(event.name==='Black Wind'||event.name==='Pillar of Cloud'){
      const q=event.blocked?sin(p*PI):p;
      const x=event.a.x-round((event.blocked?180:320)*q);
      FarmSixStorm.wind(a.d,t,x,event.a.y-56+Math.max(0,158-event.a.y)*q,112,sin(p*PI),true);
      for(let i=0;i<38;i++){
        const y=39+i*43%136,dx=round(60*sin(t*3+i));
        r(x+dx-11,y,21,3,ink);r(x+dx-10,y,21,1,event.blocked?gold:plum);
      }
    }
    if(event.name==='Brush Fire'||event.name==='Pillar of Fire'){
      for(const {u} of effects)for(let i=0;i<23;i++){
        const q=(p+i*.137)%1,y=u.y-53*q;
        const x=u.x+19*sin(i*1.5+t*4)*(1-q);
        line(x,y,x-2,y-4,red,4);line(x+1,y,x+1,y-2,gold,2);
      }
    }
    if(event.name==='April Showers'||event.name==='Thunderhead'){
      for(let j=0;j<42;j++){
        const x=(j*43+round(17*p))%163,y=30+round((j*.153+p*2)%1*151);
        line(x,y,x-3,y+7,j%3?ice:mint);
      }
    }
    if(event.name==='Thunderhead'&&!reduced&&p>.38&&p<.46){
      // A brief strike, not a bright pipe hanging from the sky.
      // Reduced motion retains the rain, attack result and shield feedback.
      const color=event.blocked?gold:ice;
      for(const {u} of effects){
        const end=u.y-(event.blocked?60:5);
        let x=u.x+16,y=24;
        for(let k=1;k<=7;k++){
          const xx=round(u.x+16*(1-k/7)+(k<7?sin(k*8.7+u.x)*7:0)),yy=round(24+(end-24)*k/7);
          line(x-1,y,xx-1,yy,color,3);line(x,y,xx,yy,white);x=xx;y=yy;
        }
        star(a,x,y,color,4);
      }
    }
    if(event.name==='Harvest'||event.name==='Bumper Crop'){
      for(const {u,n} of effects)if(n<0)for(let j=0;j<8;j++){
        const q=j*.785+2*p,x=u.x+round(22*cos(q)),y=u.y-round(11+31*p+9*sin(q));
        line(x,y,x+3,y-11,rust,3);line(x,y,x+3,y-11,gold);
        for(let k=0;k<4;k++)e(x+(k%2?4:0),y-4-k*3,2,2,k%2?cream:gold);
      }
    }
    if(event.name==='Lost Time'){
      // The hands spin backwards and the hour marks pull away.
      const u=effects[0].u,x=u.x,y=u.y-29;
      e(x,y,20,20,'#111632cc');
      for(let j=0;j<12;j++){
        const angle=j*PI/6,radius=18+15*p*p;
        r(x+radius*cos(angle)-1,y+radius*sin(angle)-1,3,3,j%3?ice:gold);
      }
      for(const [length,rate] of [[10,4],[16,18]])
        line(x,y,x+length*cos(p*rate),y-length*sin(p*rate),cream,2);
      star(a,x,y,gold,2);
    }
    const pair=action==='pair'||helper?.enemy,q=Math.min(1,p/.46),burst=Math.max(0,(p-.46)*1.86);
    const slash=(action==='hit'&&event.a.id==='jason')||
      ((action==='hit'||action==='solo')&&event.a.id==='luna');
    if(slash&&p<.8)blade(a,event.a,p);
    if(pair){
      // The two players' colors travel on opposite sides of a braided trail.
      for(let i=0;i<2;i++){
        const u=i?helper:event.a,v=i?event.a:helper;
        star(a,u.x+(v.x-u.x)*q,u.y-18+(v.y-u.y)*q-23*sin(q*PI),u.color,4);
      }
    }
    if(event.broken){
      // The same hexagonal frame that seals the mirror flies apart.
      for(let i=0;i<18;i++){
        const angle=i*PI/9,radius=44+44*p;
        const x=228+radius*cos(angle),y=105+radius*sin(angle)+41*p*p;
        a.f([[x,y],[x+6*sin(i),y-8],[x+10*cos(i),y+3]],i%3?ice:gold);
      }
    }
    for(const {u,n} of effects){
      const seed=event.name==='Plant Seed';
      const x=u.x+(seed?(u.id==='boss'?-47:u.enemy?-23:13):0);
      const y=u.y-(seed?4:u.id==='boss'?65:u.id==='cloud'?44:u.enemy?20:30),c=n>0?mint:tone;
      if(q<1){
        if(seed){
          // Flick from the raised palm. The two furrows take separate
          // arcs and break ground at the ordinary hit frame.
          if(p<.18)continue;
          const v=(p-.18)/.28,k=event.a.enemy?-1:1;
          const sx=event.a.x+(k<0?-53:48),sy=event.a.y-(k<0?55:48);
          const arc=u.id==='ramya'?26:14;
          const px=sx+(x-sx)*v,py=sy+(y-sy)*v-arc*sin(PI*v);
          for(let i=1;i<5;i++){
            const z=Math.max(0,v-i*.04);
            r(sx+(x-sx)*z,sy+(y-sy)*z-arc*sin(PI*z),2,1,i%2?gold:mint);
          }
          FarmSixArt.kernel(a.d,px,py,1,k);
          continue;
        }
        if(spell||cloudSpells.includes(event.name)||['Harvest','Bumper Crop','Brush Fire','Pillar of Fire'].includes(event.name))continue;
        for(const source of pair?[helper,event.a]:[event.a]){
          if(slash){
            const x0=source.x+28,y0=source.y-(source.id==='luna'?15:23);
            const u=x0+(x-x0)*q,v=y0+(y-y0)*q;
            for(let j=-12;j<=12;j++){
              const dx=round(7-j*j*.065);
              r(u+dx-4,v+j,5,1,source.color);r(u+dx,v+j,2,1,white);
            }
            continue;
          }
          const k=source===helper?-1:1;
          for(let i=0;i<7;i++){
            const v=Math.max(0,q-i*.026),size=i===0?3:1;
            const px=source.x+(x-source.x)*v,py=source.y-18+(y-source.y+18)*v-23*sin(PI*v)*k;
            e(px,py,size,size,n>0?mint:source.color||rose);
            if(!i)missile(a,source,px,py,n>0,p);
          }
        }
      }else{
        for(let i=0;i<10;i++){
          const a=i*PI/5,radius=3+burst*25,dx=radius*cos(a),dy=radius*sin(a);
          if(burst<.55)line(x+dx,y+dy,x+dx*1.45,y+dy*1.45,c,2);
          else if(burst<.85)r(x+dx,y+dy,2,2,c);
        }
        const v=Math.max(30,y-21-round(12*burst));
        box(x-16,v-3,33,17,ink,c);label(a,x,v,n>=0?String(n):'-'+Math.abs(n),n>0?mint:white);
      }
    }
    if(event.name==='Next Year'){
      const y=35+Math.round(79*p*p);
      box(151,31,47,49,wine,ink,red);label(a,175,52,'DEC',cream);
      box(143,y,47,39,cream,ink,red);text(166,y+10,'YEAR',rust);text(166,y+20,'-1',wine,2);
      for(let x=148;x<189;x+=7)r(x,y+2,3,3,ink);
    }
  }
  function distort(a,s,t,done){
    const {d,e}=a;
    if(done)return;
    if(s.smoke){
      for(let i=0;i<28;i++){
        const x=((i*73+t*11)%252)-36,y=(i*31)%150+21+sin(t+i)*10;
        e(x,y,24,13,i%2?'#dad8db82':'#5b567576');
      }
    }
    if(!s.image)return;
    // Quantize the scene at quarter resolution. Keep controls and attack
    // forecasts legible so the player can still plan through the curse.
    const c=d.canvas,b=s.blur??=document.createElement('canvas');
    const w=Math.ceil(c.width/4),h=Math.ceil(c.height/4);
    if(b.width!==w||b.height!==h){b.width=w;b.height=h;}
    b.getContext('2d').drawImage(c,0,0,w,h);
    d.save();d.resetTransform();d.imageSmoothingEnabled=false;
    d.drawImage(b,0,0,c.width,c.height);d.restore();
  }
  function paint(a,s,background,t,event,p,done,mode,reduced){
    const {d,r,e,box}=a;
    const pad=(d.canvas.height-216)/2;
    if(s.pad!==pad)arrange(s,pad);
    const storm=s.index===11&&s.enemies[0].phase&&!done;
    const gale=storm&&event?.name==='Black Wind';
    const gust=gale?1:storm ? .28 : 0;
    d.save();
    if(s.index===11)background(d,t,gust);
    else background(d,t);
    r(-(d.canvas.sixLeft||0),-pad,d.canvas.width,d.canvas.height,s.index===10?'#10102c68':'#15113235');
    // Enemy combinations are readable before commitment. A broken
    // chain and its telegraph disappear together on the lethal hit.
    const lead=s.enemies[0],support=partnerFor(s,lead);
    if(support&&!done){
      const top=u=>u.y-(school[u.id]?63:56),left=top(lead),right=top(support);
      for(let i=0;i<=32;i++){
        const q=i/32,x=lead.x+(support.x-lead.x)*q,y=left+(right-left)*q-16*sin(q*PI);
        r(x-1,y-1,3,3,ink);r(x,y,2,1,i%4===0?cream:gold);
        if((i+round(12*t))%11===0)star(a,x,y,gold,2);
      }
      star(a,lead.x,left,white,5);star(a,support.x,right,gold,3);
    }
    if(storm)FarmSixStorm.wind(d,t,lead.x,lead.y-47,72,gale?1:.45,false);
    for(const u of s.heroes)if(u.held){
      const date=s.enemies.find(o=>alive(o)&&o.id===u.held);
      if(!date)continue;
      for(let i=0;i<16;i++){
        const v=i/16;
        e(u.x+(date.x-u.x)*v,u.y+(date.y-u.y)*v-23-7*sin(v*PI),3,2,i%2?plum:gold);
      }
    }
    for(const u of s.drawOrder)drawUnit(a,s,u,t,event,p,done);
    if(storm)FarmSixStorm.wind(d,t,lead.x,lead.y-47,72,gale?1:.45,true);
    if(event?.stage)phone(a,event,p,t,reduced);
    else if(event&&!event.fall)effect(a,event,p,t,reduced);
    distort(a,s,t,done);
    // Canvas text uses the compact 3×5 alphabet at two pixels per dot.
    d.save();d.translate(0,-pad);
    r(0,0,352,23,navy);r(0,23,352,1,rust);
    label(a,24,6,'BOND',cream);
    for(let i=0;i<6;i++)box(46+i*10,5,9,13,i<s.bond?mint:blue,ink,i<s.bond?white:gray);
    const target=s.target;
    if(done){
      const won=s.outcome==='win';
      const office=FarmSixDeans.isDean(target.id);
      label(a,228,6,office?(won?'APPROVED':'ON HOLD'):won?'TOGETHER':'SEPARATED',won?mint:rose);
      d.restore();
      // Leave the party's raised arms visible. The enemy lane is now empty.
      const aside=won&&s.heroes.some(u=>u.id==='gpt'&&alive(u));
      const mid=aside?271:176,half=aside?76:101;
      box(mid-half,71,half*2,54,navy,won?gold:rose,blue);
      label(a,mid,82,won?'YOU MADE IT':'PARTY DOWN',won?gold:rose);
      label(a,mid,102,won?(office?'HOLD LIFTED':'ONE MORE VISIT'):'TRY A NEW PLAN',white);
      if(won)for(let i=0;i<35;i++){
        const x=(i*23+round(6*sin(i+t*4)))%352,y=(i*41+t*59)%166+25;
        if(Math.abs(x-mid)>half||y<65||y>130)r(x,y,3,5,[rose,gold,mint][i%3]);
      }
    }else{
      const phase=target.phase?' P'+(target.phase+1):'';
      const title=target.id==='boss'?['EPSTEIN   PARKA','EPSTEIN   SUIT','MECHA EPSTEIN'][target.phase]+' '+target.hp+' HP':
        target.name.toUpperCase().replace('&','AND').replace('’','')+phase+' '+target.hp+' HP';
      label(a,228,6,title,gold);
      d.restore();
    }
    let note=done?s.turns+' TURNS':event?event.name.toUpperCase():s.actor.name.toUpperCase()+'     YOUR TURN';
    if(!event&&!done){
      if(lead.mirror)note='MIRROR  '+lead.mirror+'    BRACE TO SHATTER';
      else if(mode==='pair')note='CHOOSE A PARTNER';
      else if(mode==='arts')note='MANDI    CHOOSE A TECHNIQUE';
      else if(mode==='snack')note='WHO NEEDS A SNACK?';
      else if(s.index===10&&s.heroes.some(u=>u.stink))note='STINK    BRACE OR HEAL TO CURE';
      else if(s.peace)note='NO DAMAGE FOR '+s.peace+' TURNS    HEAL OR BRACE';
      else if(s.heroes.some(u=>u.held))note='BEAT THE DATE TO FREE '+s.heroes.find(u=>u.held).name.toUpperCase();
      else if(s.heroes.some(u=>u.chosen))note='DEFEAT CHOSEN TO BRING JUDY BACK';
      else if(s.heroes.some(u=>u.illness))note=s.heroes.some(h=>ready(h)&&['mei','luna'].includes(h.id))?'MEI OR LUNA    CAST WHITE MAGIC':'POWER DOWN UNTIL THE BATTLE ENDS';
      else if(s.heroes.some(u=>u.bowed))note='BEAT THE PARENTS TO FREE '+s.heroes.find(u=>u.bowed).name.toUpperCase();
      else if(s.image)note='NO IMAGES    '+s.image+' TURNS';
      else if(s.smoke)note='SMOKE    '+s.smoke+' TURNS';
      else if(canRevive(s))note='RAMYA     SWIPE AN IPA TO REVIVE JARROD';
      else if(s.index===11&&incoming(s).name==='Black Wind')
        note=s.guard?'SHIELD READY    TURN THE WIND':'BLACK WIND    BRACE TO SEND IT BACK';
      else if(s.enemies[0].exposed)note='TAILWIND    NEXT HIT DOES MORE DAMAGE';
      else if(s.index===11&&incoming(s).name==='Thunderhead')
        note=s.guard?'SHIELD READY     CATCH THE LIGHTNING':'BRACE TO CATCH THE LIGHTNING';
      else if(s.target.sealed)note='BREAK THE SEAL WITH A DOUBLE';
      else if(s.heroes.some(u=>u.flustered))note='FLUSTERED    DOUBLE TO SHAKE IT OFF';
      else if(s.squad&&incoming(s).helper)note=s.guard?'SHIELD READY    TEAM ATTACK':'BEAT EITHER END OF THE GOLD CHAIN';
      else if(s.target.id==='trainer'&&!s.turns)note='MISS TRAINER    FIND X.';
      else if(FarmSixDeans.isDean(s.target.id)&&incoming(s).name==='Rubber Stamp')
        note=s.guard?'RETURN TO SENDER':'BRACE TO RETURN THE STAMP';
      else if(s.target.id==='barded')note='FULL PLATE    BOTH OF THEM';
      else if(school[s.target.id]&&s.guard)note='BRACE    SPELL BLOCKED';
      else if(school[s.target.id]&&!s.turns)note='BRACE TO BLOCK SPELL EFFECTS';
      else if(s.heroes.some(u=>u.sown))note='BRACE OR DOUBLE TO UPROOT THE VINES';
      else if(s.actor.id==='yhwh')note=s.target.sown?'YHWH    HARVEST RESTORES THE PARTY':'YHWH    PLANT SEED THEN HARVEST';
      else if(lookingDown(s.actor))note='MEI    CHECKING HER PHONE';
      else if(s.actor.ipaTurns)note='JARROD    '+s.actor.ipaTurns+' TURNS BEFORE RELAPSE';
      else if(s.actor.id==='jarrod'&&s.heroes.length>1)note='JARROD     COVID     6 FT APART';
      else if(!s.turns)note=s.actor.name.toUpperCase()+'     STRIKE TO BUILD BOND';
    }
    if(event){
      if(event.mirrored)note='REFLECTED    '+note;
      else if(event.shattered)note='MIRROR SHATTERED';
      else if(event.fall)note='THE BRACKET GIVES WAY';
      else if(event.stage==='vortex')note='MODERNITY INTERCEPTS A CALL';
      else if(event.stage==='phone')note='PICK UP?';
      else if(event.stage==='return')note=event.pickedUp?'JASON    YEAH. HANG ON.':'MISSED CALL';
      else if(event.relapse&&p>.56)note='COVID    JARROD NEEDS A NAP';
      else if(event.halted)note='THOU SHALT NOT KILL';
      else if(event.freed)note=event.freed.toUpperCase()+' IS BACK';
      else if(event.name===honor&&event.child&&p>.7)note=event.child.name.toUpperCase()+'     NOOOOOOOOOOOO';
      else if(event.name===vacuum&&p<.54)note=['GET','GET IT','GET IT OUT','GET IT OUT OF','GET IT OUT OF THE','GET IT OUT OF THE AIR.'][Math.floor(p*11)];
      else if(event.storm&&!event.a.enemy)note='THE WIND CHANGES';
      else if(event.reflected)note='BLACK WIND    REFLECTED';
      else if(event.tailwind)note='TAILWIND    '+note;
      else if(event.name==='Next Year')note='YOU TWO CAN ALWAYS DO THIS NEXT YEAR.';
      else if(event.name==='Lost Time')note='LOST TIME';
      else if(event.uprooted)note='VINES UPROOTED    '+note;
      else if(event.ripe)note='RIPE CROP    '+note;
      else if(event.phase)note=event.phase===1?'PARKA OFF    A SEAL APPEARS':'MECHA EPSTEIN    A SEAL APPEARS';
      else if(event.broken)note='SEAL BROKEN    '+note;
      else if(event.returned)note='RETURN TO SENDER';
      else if(event.blocked)note='BLOCKED    '+note;
      else if(event.action==='pair')note=event.a.name.toUpperCase()+' AND '+event.helper.name.toUpperCase()+'    '+note;
      else if(event.a.id==='jarrod'&&event.action==='hit')note=s.heroes.length===1?'JARROD    GUITAR SOLO':'JARROD    GUITAR SOLO BY ZOOM';
    }
    d.translate(0,pad);
    r(0,192,352,24,navy);r(0,192,352,1,rust);
    // This compact bitmap font has no accents. The control panel retains
    // the full French spelling and punctuation.
    label(a,176,199,note.replaceAll('É','E').replace('&','-').replace('%',''),event?.tone||cream);
    d.restore();
  }

  function options(s,mode){
    const a=s.actor,mates=s.heroes.filter(u=>ready(u)&&u!==a);
    const row=(key,title,sub,locked=false,unit=null)=>({key,title,sub,locked,unit});
    if(mode==='arts')return Object.entries(arts).map(([key,[title,tip,cost]])=>
      row(key,title,tip+' · '+cost+' MP',a.mp<cost));
    if(mode==='pair')return mates.map(u=>row('pair',u.name,
      school[s.target.id]&&a.id==='jarrod'&&u.id==='jason'?'Bros + shield':partners[u.id][1],false,u));
    if(mode==='snack')return s.heroes.map(u=>row('snack',u.name,u.chosen?'Chosen':snackTip(u,restoredHP(u,u.max*.75)),u.chosen||u.hp===u.max,u));
    const sick=s.heroes.some(h=>h.illness),whiteMage=['mei','luna'].includes(a.id);
    const special={...FarmSixGuests.special,brian:'All + shield',susie:'Delay all',kite:'Heavy hit',mark:'Heal all',jing:'Hit + delay',judy:'Hit + delay',jason:'Hit + delay',ramya:'Heavy hit',mei:'Heal all',luna:'Delay all',jarrod:'All + shield',gpt:'Heal + reset',
      yhwh:s.target.sown?'Ripe + heal':'Hit + heal'};
    return [
      lookingDown(a)?row('hit','Distracted','½ hit · +2'):row('hit',a.id==='yhwh'?'Plant Seed':'Strike','+1 Bond'),
      row('guard','Brace',s.enemies[0].mirror?'Shatter mirror':s.heroes.some(u=>u.stink)?'Clear stink':s.guard?'Shield up':'Shield +2',
        s.guard&&!s.enemies[0].mirror&&!s.heroes.some(u=>u.stink)),
      s.skirmish?row('run','Run','Get away'):
        row('target','Target',s.enemies.filter(alive).length>1?'Switch foe':'Last foe',s.enemies.filter(alive).length===1),
      canRevive(s)?row('ipa','India Pale Ale','Revive · 1 MP',a.mp<1):
        a.id==='mandi'?row('arts','Arts','1–3 MP',a.mp<1):
        row('solo',sick&&whiteMage?'White Magic':a.move,(sick&&whiteMage?'Cure all':special[a.id])+' · 2 MP',a.mp<2),
      row('pair','Double','3 Bond',s.bond<3||!mates.length),
      row('snack','Snack ×'+s.snacks,'Heal or revive',!s.snacks||s.heroes.every(u=>u.chosen||u.hp===u.max))
    ];
  }
  function preview(s,next=incoming(s)){
    const {threat,targets,name,amount,delay,helper}=next;
    if(name==='Stolen Call')return 'Incoming call  ·  Jarrod';
    const due=s.heroes.filter(u=>ready(u)&&u!==s.actor&&u.at<=threat.at).length;
    if(name==='J-Date'||name==='Arranged Marriage'||name==='Birthright')
      return (due?'In '+(due+1):'Next')+' · '+name+' → '+targets[0].name;
    if(name===mirror)return (due?'In '+(due+1):'Next')+' · A Good Mirror · Reflects one hit';
    if(name===shoe||name===plane){
      const how=name===shoe?'−'+amount+' + stink':'−'+amount+' + lag';
      return (due?'In '+(due+1):'Next')+' · '+name+' → '+(targets.length?targets[0].name+' · '+(s.guard?'shield':how):'miss');
    }
    if(!targets.length)return (due?'In '+(due+1):'Next')+' · '+(name==='Jacob'?'Jacob joins YHWH':name);
    const who=targets.length===1?targets[0].name:name==='Plant Seed'||name==='Harvest'?'Ramya + Mei':
      targets.length===2?targets.map(u=>u.name).join(' + '):'All';
    const effect=name==='Black Wind'?' · −2 Bond':flusters(name)?' · ½ power':drains(name)?' · −'+drains(name)+' Bond':delay?' + lag':'';
    return (due?'In '+(due+1):'Next')+' · '+(helper?'★ ':'')+name+' → '+who+' '+
      (s.guard?'(shield)':'−'+amount+(next.hits?' ×'+next.hits:'')+effect);
  }
  // Both arenas stop their clock while choosing. Interpolate from the
  // committed action to the next real initiative timestamp while it plays.
  // Delays, status effects and wristwatches change this very same deadline.
  function readiness(u,now){
    return ready(u)?Math.min(100,Math.max(0,100-round(100*(u.at-now)/(u.chargeSpan||u.interval)))):0;
  }
  function gauges(panel,heroes,now){
    for(const bar of panel.querySelectorAll('[data-atb]')){
      const pct=readiness(heroes[+bar.dataset.atb],now);
      if(+bar.getAttribute('aria-valuenow')===pct)continue;
      bar.setAttribute('aria-valuenow',pct);bar.firstChild.style.width=pct+'%';
    }
  }
  function status(u,active,now,loss){
    const hp=round(u.hp*100/u.max),atb=readiness(u,now);
    const state=active?'sb-now':!alive(u)?'sb-down':hp<30?'sb-low':'';
    const condition=u.chosen?'Chosen':u.held?'Held':u.stink?'Stink, '+u.stink+' turns':u.illness||'';
    const label=u.name+', '+u.hp+' of '+u.max+' HP, '+u.mp+' of '+u.maxMP+' MP'+
      (condition?', '+condition:'')+(u.delayed?', delayed':'')+(u.sown?', vines':'')+
      (u.flustered?', flustered':'')+(u.bowed?', kneeling '+u.bowed+' turns':'');
    const name=u.chosen?'Chosen':u.name;
    const suffix=u.bowed?' ↓'+u.bowed:u.held?' ×':u.delayed?' ↓':'';
    const card=document.createElement('div');
    card.className=state+(u.sown?' sb-sown':'')+(condition||u.bowed?' sb-bowed':'');
    if(loss){
      card.dataset.incoming=loss;
      card.classList.toggle('sb-lethal',loss>=u.hp);
      card.title='Incoming −'+loss+' HP'+(loss>=u.hp?' (KO)':'');
      card.style.setProperty('--sb-loss',100*Math.min(1,loss/u.hp)+'%');
    }
    card.setAttribute('aria-label',label+(loss?', '+card.title:''));
    card.innerHTML='<span></span><b></b><i class="sb-life"><em></em></i><i class="sb-magic"><em></em></i>'+
      '<i role="progressbar"><em></em></i>';
    const [who,value,health,magic,gauge]=card.children;
    who.textContent=name+suffix;value.textContent=u.hp;
    health.firstChild.style.width=hp+'%';magic.title=u.mp+' MP';
    magic.firstChild.style.width=100*u.mp/u.maxMP+'%';
    gauge.dataset.atb=u.slot;gauge.setAttribute('aria-label',name+' readiness');
    gauge.setAttribute('aria-valuenow',atb);gauge.firstChild.style.width=atb+'%';
    return card;
  }
  function cards(heroes,actor,now,loss){
    const row=document.createElement('div');
    row.className='sb-team'+(heroes.length>6?' sb-seven':'');
    row.append(...heroes.map(u=>status(u,u===actor,now,loss?.(u))));
    return row;
  }
  const deck={partyMember,cards,gauges,readiness,wait,restoredHP,snackTip};
  function start({canvas,controls,party,encounter,background,finish,finalPhase,victory,extraBond=false,extraSnack=false,skirmish=false,sunflower=false,round:pass=0}){
    const a=FarmPlacesArt.kit(canvas),s=battle(party,encounter,skirmish,pass),panel=document.createElement('section');
    if(extraBond)s.bond++;
    if(sunflower)s.snacks++;
    if(extraSnack)s.snacks+=Number(extraSnack);
    arrange(s,(canvas.height-216)/2);
    panel.className='sb-panel';
    controls.replaceChildren(panel);
    const sound=id=>window.FarmSixMusic?.effect(id);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let mode='main',cursor=0,buttons=[],event=null,done=false,closed=false,frame;
    // This board has its own animation loop. The host marks its controls
    // inert under saves, scene selection, music and exit confirmation.
    // Record the edges even when no frames run in a background tab.
    let pausedAt=null,pausedFor=0;
    function playing(){
      if(closed)return false;
      if(controls.inert||document.hidden){
        pausedAt??=performance.now();return false;
      }
      if(pausedAt!==null){
        pausedFor+=performance.now()-pausedAt;pausedAt=null;
      }
      return true;
    }
    const observer=new MutationObserver(playing);
    observer.observe(controls,{attributes:true,attributeFilter:['inert']});
    document.addEventListener('visibilitychange',playing);
    const clock=()=>performance.now()-pausedFor;
    let startTime=clock(),lastDraw=0,endTime=0;
    function answerCall(pickUp){
      event.stage='return';event.pickedUp=pickUp;
      const before=s.bond;
      s.bond=Math.max(0,Math.min(6,before+(pickUp?2:-1)));
      if(pickUp){
        const friend=low(s.heroes.filter(alive));
        if(friend.stink)friend.stink=0;
        friend.hp=Math.min(friend.max,friend.hp+round(friend.max*.2));
      }
      startTime=clock();endTime=startTime+1550;
      sound(pickUp?'heal':'hurt');refresh();
    }
    function refresh(){
      if(event?.stage==='phone'){
        panel.innerHTML='<div class="sb-threat" role="status">Friday · 5:59 PM · Jarrod is calling</div>'+
          '<div class="sb-actions sb-finish">'+
          '<button type="button" data-index="0" data-act-six="answer">Answer<span class="sb-tip">+2 Bond · heal a friend</span></button>'+
          '<button type="button" data-index="1" data-act-six="voicemail">Voicemail<span class="sb-tip">−1 Bond</span></button></div>';
        focus();return;
      }
      const acting=!event&&!done;
      const next=acting?incoming(s):null;
      const team=cards(s.heroes,acting?s.actor:null,s.now,u=>
        next?.targets.includes(u)?Math.min(u.hp,partyDamage(u,next.amount,s.guard)*(next.hits||1)):0);
      let notice;
      if(done&&FarmSixDeans.isDean(s.target.id))notice=s.outcome==='win'?'The line is open.':'Brace to send Rubber Stamp back.';
      else if(done)notice=s.outcome==='win'?'Everyone catches their breath.':'Brace before a big hit. Try a Double.';
      else if(event?.phase)notice=(event.phase===1?'Parka off':'Mecha Epstein')+' · Double breaks the seal.';
      else if(event?.mirrored)notice=event.a.name+' · “Is that what guilt feels like?”';
      else if(event?.shattered)notice='Brace · The mirror shatters.';
      else if(event?.expired)notice='The mirror clouds over. Strike now.';
      else if(event?.washed)notice=event.washed.name+' · The air clears.';
      else if(event?.sting)notice=event.a.name+' · Stink −'+event.sting+' HP · Brace or heal';
      else if(event?.name===mirror)notice='Next hit bounces back. Brace to break it.';
      else if(event?.name===papers)notice=event.blocked?'Paper cuts · Shielded':'Redacted. All except the paper cuts.';
      else if(event?.name===shoe)notice=event.missed?'The shoe misses.':event.blocked?'The shoe hits the shield.':
        event.effects[0].u.stink?event.effects[0].u.name+' · Stink −8 HP for 3 turns. Brace or heal.':'The shoe knocks them out.';
      else if(event?.name===triangle)notice='“Three sides. I get a cut of each.”';
      else if(event?.name===island)notice=event.blocked?'Everyone stays on schedule.':'Island Time · Everyone acts later.';
      else if(event?.name===plane)notice=event.missed?'The flight diverts.':event.blocked?'Ground crew takes the call.':
        event.effects[0].u.name+' diverts to help a lost child.';
      else if(event?.returned)notice='Return to sender · Stamp reversed!';
      else if(event?.stage==='vortex')notice='Your phone’s ringing.';
      else if(event?.stage==='return')notice=event.pickedUp?'Jarrod · “You still coming?”':'Jarrod · “Guess I’ll see you next time.”';
      else if(event?.halted)notice=s.peace?'Attacks do no damage · '+s.peace+' turns left':'You can attack again.';
      else if(event?.name===peace)notice='Attacks do no damage for five turns.';
      else if(event?.name===image)notice='Everything blurs for four turns.';
      else if(event?.name===honor)notice=!event.child?'No one answers.':
        event.speech||(event.child.id==='judy'?'Judy’s mom · “I expected more from you.”':event.child.id==='jason'?'Mark · “This is not a game.”':'Satish · “Your relationship is invalid.”');
      else if(event?.name==='Expectations')notice='Judy’s mom · “You can do better.”';
      else if(event?.name==='J-Date')notice='Judy · “No, I don’t want to date you.”';
      else if(event?.name==='Arranged Marriage')notice='Ramya · “No, get off me. I don’t want to date you.”';
      else if(event?.name==='Birthright')notice='Judy is Chosen. Defeat her shadow to bring her back.';
      else if(event?.name==='Needle')notice=event.illness?event.effects[0].u.name+' · '+event.illness+' · Power −25% this fight':'The needle bounces off.';
      else if(event?.cured)notice='White Magic · Status cleared.';
      else if(event?.action==='love')notice='Mandi · “I love you, I love you.”';
      else if(event?.name==='Jacob')notice='Jacob joins YHWH.';
      else if(event?.freed)notice=event.freed+' gets back up.';
      else if(event?.name===vacuum)notice=event.speech||'Horticulture Teacher';
      else if(event?.name==='Egyptian Accent')notice=event.effects[0].u.name+' · “Oh God, what am I learning?”';
      else if(event?.name==='Fumer')notice=event.blocked?'The smoke clears.':'Smoke obscures your vision.';
      else if(event?.name==='Senior Project')notice=event.speech||'The lights go out.';
      else if(event?.storm&&!event.a.enemy)notice='Black Wind · Brace to turn it back.';
      else if(event?.reflected)notice='Tailwind · +45% on the next hit.';
      else if(event?.name==='Black Wind')notice='Blown apart · −2 Bond';
      else if(event?.helper?.enemy)notice=event.blocked?'Brace weakened the team attack.':event.a.name+' + '+event.helper.name;
      else if(event?.name==='Lost Time')notice=event.blocked?'Brace slowed the clock.':'Lost Time · 94% of current HP';
      else if(event?.uprooted)notice='Mei · “I just weeded that.”';
      else if(event?.name==='Plant Seed'&&event.a.enemy)notice=event.blocked?'Seed bounced off the shield.':'YHWH · “Behold, zucchini.”';
      else if(event?.name==='Dry Spell')notice='YHWH · “Who forgot to water?”';
      else if(event?.name==='April Showers')notice=event.blocked?'The rain runs off the shield.':'Wet shoes · Your next turns come later.';
      else if(event?.charge)notice='Caught the lightning · +'+event.charge+' Bond';
      else if(event&&school[event.a.id]){
        notice=event.blocked?'Brace blocked the spell effect.':
          flusters(event.name)?'Flustered · Half power for one turn.':
          drains(event.name)?event.name+' · −'+drains(event.name)+' Bond':
          event.effects.some(h=>h.lag)?'Delayed · Watch the gold bars.':event.name;
      }
      else if(event?.name==='Bros')notice='Jason and Jarrod cover the whole party.';
      else if(event?.ripe)notice='The harvest restores everyone on their feet.';
      else if(event?.action==='ipa')notice=event.reply?'Jarrod · “Damn, I’d stopped drinking. This is good.”':'Jason · “Hey!”';
      else if(event&&drains(event.name))notice=event.name+(event.blocked?' · Blocked':' · −1 Bond');
      else if(event?.name==='On Hold')notice=event.blocked?'Line clear.':'On Hold · Half power for one turn.';
      else if(event)notice=event.name==='Next Year'?'“You two can always do this next year.”':event.name;
      else if(mode==='arts')notice='<button type="button" data-cancel>‹ Back</button>Mandi · '+s.actor.mp+' MP';
      else if(mode!=='main')notice='<button type="button" data-cancel>‹ Back</button>'+(mode==='pair'?'Double · 3 Bond':'Snack · HP preview');
      else notice=(s.enemies[0].mirror?'Next hit on boss reflects · ':'')+preview(s,next);
      // Keep the buttons in place during animation. Ignore late taps from
      // the previous turn until the next friend is ready.
      if(acting)buttons=options(s,mode);
      if(done)buttons=[{key:'continue',title:s.outcome==='win'?'Continue':'Regroup',sub:''}];
      const list=buttons.map(({key,title,sub,unit,locked},i)=>
        '<button type="button" data-act-six="'+key+'" data-index="'+i+'"'+(unit?' data-ally="'+unit.id+'"':'')+
        (event||locked?' disabled':'')+(i===cursor?' class="sb-focus"':'')+'><span>'+title+'</span>'+
        (sub?'<span class="sb-tip">'+sub+'</span>':'')+'</button>').join('');
      panel.innerHTML='<div class="sb-threat" role="status">'+notice+
        '</div><div class="sb-actions'+(done?' sb-finish':mode==='arts'?' sb-arts':buttons.length>6?' sb-seven':'')+'">'+list+'</div>';
      panel.prepend(team);
    }
    function play(action,helper){
      startTime=clock();
      event=resolve(s,action,helper,startTime);
      if(event.phase===2)finalPhase?.();
      const dialogue=event.name==='Arranged Marriage'||event.name==='J-Date'||event.name==='Birthright'?2350:
        event.name==='Needle'||event.name==='Expectations'?1650:arts[action]||event.name==='Dreidel'?1320:event.name===honor?3410:event.name===vacuum?3450:event.name==='Senior Project'?2680:
        event.name==='Egyptian Accent'?1760:event.name===image||event.name===peace||event.arrival?1710:event.god?1440:action==='ipa'?3200:event.stage?820:event.name==='Next Year'||event.name==='Lost Time'||event.relapse?1800:0;
      const animation=event.a.id==='horticulture'||event.a.id==='rawls'||event.a.id==='french'?1100:
        event.storm||event.name==='Black Wind'?1550:event.helper?.enemy?1130:skirmish?(action==='pair'?890:560):
        event.phase?1570:action==='pair'?1250:action==='hit'?790:970;
      endTime=startTime+(window.FarmSixPhiles?.duration(event)||dialogue||(reduced?460:animation));
      sound(event.sound);refresh();
    }
    function reset(next='main'){
      mode=next;cursor=0;refresh();
      if(buttons[0]?.locked)cursor=Math.max(0,buttons.findIndex(b=>!b.locked));
      focus();
    }
    function focus(){
      for(const b of panel.querySelectorAll('[data-index]'))b.classList.toggle('sb-focus',+b.dataset.index===cursor);
    }
    function run(){
      for(const u of s.heroes)u.illness=null;
      stop();finish({win:false,fled:true});
    }
    function activate(i){
      if(event||closed)return;
      const b=buttons[i];
      if(!b||b.locked)return;
      if(done){
        stop();finish({win:s.outcome==='win'});return;
      }
      if(b.key==='run')return run();
      if(b.key==='target'){
        const live=s.enemies.filter(alive);
        s.target=live[(live.indexOf(s.target)+1)%live.length];sound('click');return;
      }
      if(!b.unit&&(b.key==='pair'||b.key==='snack'||b.key==='arts')){
        sound('click');reset(b.key);return;
      }
      play(b.key,b.unit);
    }
    function input(key){
      if(!playing())return false;
      // The quest can confirm leaving without choosing a phone response.
      if(event&&key==='back')return false;
      if(event?.stage==='phone'){
        if(key==='ok')answerCall(cursor===0);
        else if(['left','right','up','down'].includes(key)){cursor=1-cursor;focus();sound('click');}
        return true;
      }
      if(event)return true;
      if(key==='ok')activate(cursor);
      else if(key==='back'){
        if(skirmish&&!done&&mode==='main'){run();return true;}
        if(mode==='main')return false;
        sound('click');reset();
      }else if(buttons.length>1){
        const columns=mode==='arts'?2:buttons.length>6?4:3;
        const delta={left:-1,right:1,up:-columns,down:columns}[key];
        if(!delta)return false;
        const n=buttons.length;
        let i=(cursor+delta+n)%n;
        if(buttons[i].locked||i===cursor){
          const step=Math.sign(delta);
          i=(cursor+step+n)%n;
          while(buttons[i].locked&&i!==cursor)i=(i+step+n)%n;
        }
        cursor=i;focus();sound('click');
      }
      return true;
    }
    panel.onclick=e=>{
      if(!playing())return;
      const b=e.target.closest('button');
      if(!b||b.disabled)return;
      if(event?.stage==='phone')return answerCall(b.dataset.actSix==='answer');
      if(event)return;
      if(b.hasAttribute('data-cancel')){sound('click');reset();}
      else activate(+b.dataset.index);
    };
    function select(e){
      if(!playing()||event||done||mode!=='main')return;
      const b=canvas.getBoundingClientRect();
      const x=(e.clientX-b.left)*canvas.width/b.width-(canvas.sixLeft||0),y=(e.clientY-b.top)*canvas.height/b.height-(canvas.height-216)/2;
      const target=s.enemies.find(u=>alive(u)&&Math.abs(x-u.x)<31&&y>=u.y-50&&y<=u.y+14);
      if(target){s.target=target;sound('click');}
    }
    function tick(ms){
      if(closed)return;
      if(!panel.isConnected||!canvas.isConnected){stop();return;}
      if(!playing()){frame=requestAnimationFrame(tick);return;}
      ms-=pausedFor;
      if(encounter===53){
        const teacher=s.enemies[0];
        if(!s.outcome)whisper(teacher,ms);
        // Cut directly to the evacuation. Victory music waits until the
        // class and the teacher are safe on the lawn.
        if(s.outcome==='win'&&ms>=endTime){
          teacher.shh=null;
          event.fall=(ms-endTime)/1050;
          if(event.fall>=1){stop();finish({win:true});return;}
          paint(a,s,background,ms/1000,event,1,false,mode,reduced);
          frame=requestAnimationFrame(tick);return;
        }
      }
      if(event?.stage==='vortex'&&ms>=endTime){
        event.stage='phone';cursor=0;refresh();
      }
      if(event&&(event.name===honor||event.name===vacuum||event.name==='Senior Project')){
        const dt=ms-startTime;
        const speech=event.name===honor&&event.child?
          dt>2240?event.child.name+' · “Nooooooooo!”':dt>1220?'YHWH · “Honor thy father and mother.”':''
          :event.name===vacuum?dt>1970?'All the air gets sucked out of the room.':dt>1280?'“Get it out of the air.”':dt>680?'“Get it out”':'“Get”'
          :event.name==='Senior Project'&&dt>1200?'Senior Project · Everyone takes damage.':'';
        if(speech!==(event.speech||'')){event.speech=speech;refresh();}
      }
      if(event?.action==='ipa'&&ms-startTime>1070&&!event.reply){event.reply=true;refresh();}
      if(event&&event.stage!=='phone'&&ms>=endTime){
        event=null;
        if(s.outcome){
          done=true;cursor=0;mode='main';s.wonAt=ms/1000;refresh();
          if(s.outcome==='win'&&victory)victory();
          else sound(s.outcome==='win'?'win':'lose');
        }else{
          advance(s);
          if(s.actor.enemy)play('enemy');
          else reset();
        }
      }
      if(ms-lastDraw>=30){
        const p=event&&event.stage!=='phone'?Math.max(0,(ms-startTime)/(endTime-startTime)):0;
        s.displayTime=s.now;
        if(event&&!s.outcome&&event.stage!=='phone'&&event.stage!=='vortex'){
          const deadline=Math.max(s.now,due(s)?.at??s.now);
          s.displayTime+=(deadline-s.now)*Math.min(1,p);
          gauges(panel,s.heroes,s.displayTime);
        }
        paint(a,s,background,reduced?1:ms/1000,event,reduced&&!event?.stage ? .64 : p,done,mode,reduced);
        lastDraw=ms;
      }
      frame=requestAnimationFrame(tick);
    }
    function stop(){
      if(closed)return;
      observer.disconnect();document.removeEventListener('visibilitychange',playing);
      closed=true;cancelAnimationFrame(frame);canvas.removeEventListener('click',select);panel.remove();
    }
    canvas.addEventListener('click',select);
    reset();
    paint(a,s,background,0,null,0,false,mode);
    frame=requestAnimationFrame(tick);
    return {stop,input,inspect:()=>({encounter,skirmish,mode,turns:s.turns,outcome:s.outcome||null,done,
      bond:s.bond,guard:s.guard,snacks:s.snacks,peace:s.peace,image:s.image,smoke:s.smoke,actor:s.actor.id,target:s.target.slot,
      action:event?.action||null,move:event?.name||null,court:event?.stage||null,heroes:s.heroes.map(u=>({...u})),
      enemies:s.enemies.map(u=>({...u})),next:s.outcome?null:preview(s)})};
  }
  // Include squad members who never headline an encounter. Exclude scenery
  // and return copies so opening Contacts can't change a battle.
  const faculty=()=>Object.entries(school).map(([id,look])=>({id,name:foes[id][0],...look}));
  return {start,foe,name,staff,faculty,deck};
})();

