/* Battles run on initiative, never wall time. As soon as a friend is ready,
   everyone waits, including Modernity. */
'use strict';
window.FarmSixBattle=(()=>{
  // Name, base health, power, recovery time, color and signature move.
  const cast={
    jason:['Jason',78,16,96,'#ffbe74','Call Back'],
    ramya:['Ramya',69,19,101,'#eb9ffa','Side Spin'],
    mei:['Mei',66,14,91,'#79e7bc','Tea Break'],
    luna:['Luna',58,13,79,'#ffd97a','Masamoon'],
    jarrod:['Jarrod',74,17,108,'#9acbff','Sneeze Guard'],
    gpt:['GPT',75,15,92,'#9bf7f4','Undo'],
    yhwh:['YHWH',78,18,112,'#f5eb8d','Harvest']
  };
  const partners={
    jason:['Rain or Shine','Hit one + delay'],
    ramya:['Double Dare','Huge single hit'],
    mei:['Potluck','Heal all + revive'],
    luna:['Leapfrog','Hit everyone'],
    jarrod:['Remote Jam','Hit all + shield'],
    gpt:['Roll Back','Hit one + heal all'],
    yhwh:['Bumper Crop','Reap all + heal']
  };
  // Each plan lists [preview label, damage scale, target, turn delay].
  // Names, silhouettes and attack rhythms are reused across later waves.
  const foes={
    leaf:['Loose Leaf',85,[['Paper Dart',1],['Pop Quiz',.55,'all']]],
    bell:['Bell Bat',73,[['Late Bell',.9,'one',28],['Clang',1.3],['Assembly',.6,'all']]],
    pass:['The Hall Pass',51,[['Locked Out',1.6],['Roll Call',.8,'all'],['Ink Spill',.7,'all',12]]],
    slip:['Detention Slip',74,[['Detour',1.6],['Write Lines',.54,'all']]],
    tape:['Red Tape',85,[['Tangle',1.2,'one',32],['Snarl',.59,'all',12]]],
    stamp:['Vice Principal',51,[['Denied',1.55],['Sign Here',.8,'all'],['Paper Cut',1.7,'one',25]]],
    mop:['Mop Bot',79,[['Soap Suds',.68,'all'],['Mop Up',1.45]]],
    drone:['Sweep Drone',68,[['Spot Clean',1.3],['Buffering',.52,'all',15]]],
    bin:['Dustbin Prime',45,[['Spin Cycle',.9,'all'],['Rinse',1.4,'one',36],['Power Wash',1.15,'all']]],
    time:['Last Call',52,[['Alarm',.73,'all',12],['Set Back',1.58],['Midnight',1.21,'all']]],
    cloud:['YHWH',40,[['Plant Seed',.94],['April Showers',.68,'all',18],['Harvest',2.55],['Thunderhead',1.13,'all']]],
    boss:['Modernity',39,[['Summon Parents',.55,'all'],['Next Year',.78,'all',23],['LAWD'],['Gaslight',1.4]]],
    academia:['Academia',80,[['Gaslight',.68],['Suicidal Ideation',.65],['Cancel Culture',.6,'all']]]
  };
  const overtime=[
    [['Opiates',.9,'one',42],['Cancel Culture',1.05,'all'],['Next Year',.9,'all',26],['LAWD']],
    [['Suicidal Ideation',1.2],['LAWD'],['Next Year',1,'all',29],['Out of Time',1.52,'all']]
  ];
  const illusions=[
    ['roopa','Roopa','Enti, amma? India ki ra! Two wives and one address?'],
    ['satish','Satish','Where is the offer letter for this… quest?'],
    ['mark','Mark','And you’re billing this as a job?'],
    ['susie','Susie','What do you think this is, some kind of GAME?']
  ];
  // Wave order also determines which miniature is visible on the map.
  const waves=[
    [['leaf',134,11],['leaf',134,11]],
    [['bell',180,14],['leaf',160,13]],
    [['pass',387,16],['bell',132,14]],
    [['slip',199,18],['bell',150,13],['leaf',173,13]],
    [['tape',203,17],['slip',203,19],['tape',181,15]],
    [['stamp',587,22],['tape',203,17]],
    [['mop',293,20],['drone',222,16],['mop',277,19]],
    [['drone',320,21],['tape',245,21],['mop',312,20]],
    [['bin',930,26],['drone',257,21]],
    [['time',1030,28],['stamp',408,20]],
    // Wave 10 must stay the final encounter in existing saves.
    [['boss',2210,26],['academia',384,22]],
    // Backstage, before GPT joins. Tune one full storm for five level-four friends.
    [['cloud',1450,27]]
  ];
  // School encounters are independent of the numbered patrols in saves.
  // Each schoolmate gets a stock walking sheet and two alternating spells.
  // These are anonymous roles, separate from the friends in the field.
  const school={},middle=[],high=[];
  function addRole(pool,id,name,age,sex,hair,hairColor,shirtColor,skin,item,...moves){
    school[id]={age,sex,hair,hairColor,shirtColor,skin,item};
    pool.push(waves.length);
    foes[id]=[name,52,moves];
    waves.push([[id,84+pool.length*3,13]]);
  }
  addRole(middle,'math','Math Teacher',48,'Female',18,'#413349','#36776c','#eab58c','ruler',
    ['Show Your Work',1,'one',48],['Long Division',.7,'all']);
  addRole(middle,'history','History Teacher',57,'Male',2,'#ab9987','#915538','#b77553','book',
    ['Name the Year',1.1,'one',32],['Pop Quiz',.7,'all']);
  addRole(middle,'biology','Biology Teacher',39,'Female',20,'#7c4129','#ece3c8','#efba95','flask',
    ['Mitosis',1,'two'],['Lab Partners',.8,'two',24]);
  addRole(middle,'officer','School Police',35,'Male',1,'#423125','#35527e','#d89b72','badge',
    ['Detention',1.25,'one',55],['Confiscate',.7]);
  addRole(middle,'classmate','Classmate',13,'Male',6,'#351f28','#d65e44','#9b624c','note',
    ['Hormones',.85,'pals'],['Puberty',.7,'all',22]);
  addRole(middle,'deskmate','Deskmate',13,'Female',19,'#664332','#6483af','#efba95','book',
    ['Puberty',.7,'all',22],['Hormones',.85,'pals']);
  addRole(high,'coach','Coach',41,'Female',14,'#4f352e','#355995','#ab6e50','watch',
    ['Extra Laps',.7,'all',24],['Pick Teams',1.3,'one',28]);
  addRole(high,'partner','Lab Partner',16,'Male',2,'#d39b44','#3f836c','#e8aa85','flask',
    ['Group Grade',1.1,'two',28],['Do My Half',1.5]);
  addRole(high,'ex','Your Ex',17,'Female',14,'#472733','#9c4982','#c88260','heart',
    ['We Need to Talk',.9],['Silent Treatment',1.1,'one',48]);
  addRole(high,'crush','First Crush',16,'Male',5,'#774021','#d8a443','#eca580','heart',
    ['Just Friends',1,'pals'],['Mixed Signals',.75,'all',16]);
  addRole(high,'yearbook','Yearbook Editor',17,'Female',21,'#edbb64','#3b8e98','#edbe97','camera',
    ['Bad Hair Day',1,'two'],['Retakes',.8,'all',15]);
  addRole(high,'date','Prom Date',17,'Male',3,'#383336','#514773','#9b674e','heart',
    ['Stood Up',1.2,'one',48],['Last Dance',1.25,'two']);
  addRole(high,'counselor','Counselor',54,'Male',1,'#948d84','#836449','#edaf7f','book',
    ['Waitlisted',.75,'all',26],['Rejection Letter',1.6]);
  addRole(high,'senior','Senior',18,'Female',20,'#3c2b30','#c75942','#cb8968','note',
    ['Long Distance',.85,'pals'],['Senioritis',.75,'all',24]);
  const classmates=map=>map===3?high:middle;
  function roaming(map,last){
    const choices=classmates(map).filter(i=>i!==last);
    return choices[Math.floor(Math.random()*choices.length)];
  }
  const flusters=name=>['Hormones','Just Friends','Bad Hair Day'].includes(name);
  const drains=name=>name==='We Need to Talk'?2:['Confiscate','Long Distance'].includes(name)?1:0;
  const alive=u=>u.hp>0;
  const low=group=>group.reduce((a,b)=>a.hp/a.max<=b.hp/b.max?a:b);
  const boost=(u,k)=>Math.round(u.power*k);
  function partyMember(person,i){
    const {id,level=1,weapon=0,accessory}=person;
    const [name,hp,power,speed,color,move]=cast[id],max=hp+(level-1)*13;
    const delay=accessory==='watch' ? .8 : 1;
    return {id,name,accessory,move,color,max,hp:max,slot:i,enemy:false,
      power:Math.round((power+3*(level-1)+4*weapon)*(accessory==='pick'?1.25:1)),
      interval:Math.round(speed*delay),at:Math.round((6+15*i)*delay),lastTurn:0,turns:0};
  }
  function opponent([id,hp,power],i){
    const [name,interval]=foes[id];
    return {id,name,slot:i,enemy:true,power,interval,at:38+i*23,lastTurn:0,turns:0,phase:0,hp,max:hp};
  }
  function plan(u){
    const moves=u.phase?overtime[u.phase-1]:foes[u.id][2];
    // The forged family reunion happens once, on the opening cast.
    if(u.id==='boss'&&!u.phase&&u.turns)return moves[1+(u.turns-1)%(moves.length-1)];
    return moves[u.turns%moves.length];
  }
  function forecast(s,u){
    const [name,factor,target,delay]=plan(u),heroes=s.heroes.filter(alive);
    if(u.id==='cloud'&&(name==='Plant Seed'||name==='Harvest')){
      const targets=heroes.filter(h=>(h.id==='mei'||h.id==='ramya')&&(name==='Plant Seed'||h.sown));
      if(targets.length)return {name,targets,amount:boost(u,factor)};
      // No garden left to reap. The cloud sulks, but still has weather.
      return {name:'Dry Spell',targets:[low(heroes)],amount:boost(u,1.1)};
    }
    // The summons follows the fourth cast, even if a new phase reset the
    // attack rotation. Wait for Jason's return if he is already down.
    if(u.id==='boss'&&u.casts>=3&&!u.summoned){
      const jason=heroes.find(h=>h.id==='jason');
      if(jason)return {name:'Title IX',targets:[jason],amount:jason.hp-1};
    }
    const victim=heroes[(u.slot+2*u.turns+s.index)%heroes.length];
    const amount=name==='LAWD'?Math.floor(victim.hp*.94):boost(u,factor);
    if(target==='pals'||target==='two'){
      const targets=target==='pals'?heroes.filter(h=>h.id==='jason'||h.id==='jarrod'):
        [victim,...heroes.filter(h=>h!==victim).slice(0,1)];
      return {name,targets:targets.length?targets:[victim],delay,amount};
    }
    return {name,targets:target==='all'?heroes:[victim],delay,amount};
  }
  function incoming(s){
    const threat=s.enemies.filter(alive).sort((a,b)=>a.at-b.at)[0];
    return {threat,...forecast(s,threat)};
  }
  const name=index=>foes[waves[index][0][0]][0];
  function battle(party,index,skirmish){
    const heroes=party.map(partyMember);
    // A roaming fight never brings the rest of a patrol with it.
    const wave=waves[index],enemies=(skirmish?wave.slice(0,1):wave).map(opponent);
    const first=enemies[0];
    if(school[first.id]){
      // Telegraph a spell for two decisions, then let it fly. Same teachers
      // in the spring, but they know a little more than they did in the fall.
      const extra=(party[0].level||1)-1;
      first.at=26;first.power+=extra*2;
      first.hp=first.max+=13*extra+10*(party[0].weapon||0);
    }else if(skirmish)first.hp=first.max=Math.round(first.max*.56);
    const units=[...heroes,...enemies];
    const s={index,skirmish,heroes,enemies,units,now:0,bond:2,snacks:2,guard:false,turns:0,target:enemies[0]};
    advance(s);
    return s;
  }
  function advance(s){
    const order=s.units.filter(alive).sort((a,b)=>a.at-b.at);
    s.actor=order[0];s.now=s.actor.at;
    if(!alive(s.target))s.target=s.enemies.find(alive);
  }
  const lookingDown=u=>u.id==='mei'&&u.turns%3===1&&alive(u);
  function canRevive(s){
    return s.actor.id==='ramya'&&s.heroes.some(u=>u.id==='jarrod'&&!alive(u));
  }
  function resolve(s,action,helper){
    const a=s.actor,t=s.target,team=s.heroes,all=s.enemies.filter(alive);
    const event={a,helper,action,effects:[],name:'Strike',sound:'hit',tone:a.color};
    const gain=n=>s.bond=Math.min(6,s.bond+n);
    function hit(u,n,lag=0){
      if(u.enemy&&u.sealed&&action!=='pair')n=Math.ceil(n*.38);
      if(u.enemy&&(a.despondent||a.flustered)&&action!=='pair')n=Math.ceil(n*.5);
      if(!u.enemy){
        if(s.guard){n=Math.ceil(n*.36);lag=0;}
        if(u.accessory==='pin')n=Math.ceil(n*.75);
        if(u.accessory==='ribbon')lag=0;
      }
      u.hp=Math.max(0,u.hp-n);
      if(!alive(u)){u.ipaTurns=0;u.delayed=false;u.despondent=false;u.sown=false;u.flustered=false;}
      if(lag&&alive(u)){
        // Prevent indefinite stun chains, including on the final boss.
        const cap=u.lastTurn+u.interval*1.65;
        u.at=Math.max(u.at,Math.min(cap,u.at+lag));
        u.delayed=true;
      }
      event.effects.push({u,n:-n,lag});
    }
    function mend(u,fraction){
      if(!alive(u)){u.at=s.now+Math.round(u.interval*.55);u.lastTurn=s.now;}
      const n=Math.min(u.max-u.hp,Math.round(u.max*fraction*(u.accessory==='bell'?1.4:1)));
      u.hp+=n;
      if(n)event.effects.push({u,n});
    }
    function restore(fraction,revive=false){
      const rescued=revive&&team.find(u=>!alive(u));
      team.filter(alive).forEach(u=>mend(u,fraction));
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
    if(a.enemy){
      const attack=forecast(s,a);
      a.casts=(a.casts||0)+1;
      event.name=attack.name;event.tone='#ff8464';event.sound=s.guard?'guard':'hurt';
      if(attack.name==='Title IX'){
        // Resolve HP changes on the two impact cues. This scripted attack
        // ignores defense but preserves a Brace for the next regular hit.
        a.summoned=true;
        event.stage='vortex';event.sound='cast';
        event.jason=attack.targets[0];event.mei=team.find(u=>u.id==='mei');
      }else{
        event.blocked=s.guard;
        // Catching the lightning in a shield powers the next Double.
        if(attack.name==='Thunderhead'&&s.guard){
          const bond=s.bond;gain(2);event.charge=s.bond-bond;
        }
        for(const u of attack.targets)hit(u,attack.amount,attack.delay);
        if(attack.name==='Plant Seed'&&!s.guard)for(const u of attack.targets)if(alive(u))u.sown=true;
        if(attack.name==='Harvest')for(const u of attack.targets)u.sown=false;
        if(!s.guard){
          if(flusters(attack.name))for(const u of attack.targets)if(alive(u))u.flustered=true;
          if(drains(attack.name))s.bond=Math.max(0,s.bond-drains(attack.name));
          if(attack.name==='Suicidal Ideation'&&alive(attack.targets[0]))attack.targets[0].despondent=true;
          if(attack.name==='Gaslight'||attack.name==='Cancel Culture')s.bond=Math.max(0,s.bond-1);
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
          if(alive(t))t.sown=true;
        }
      }
    }else if(action==='guard'){
      gain(2);shield();event.name='Brace';event.sound='guard';
    }else if(action==='snack'){
      event.name='Snack Run';event.sound='heal';s.snacks--;
      mend(helper,.75);
    }else if(action==='ipa'){
      gain(-1);
      const jarrod=team.find(u=>u.id==='jarrod');
      event.name='India Pale Ale';event.sound='heal';
      event.pocket=team.find(u=>u.id==='jason');
      mend(jarrod,.75);
      jarrod.at=s.now+8;jarrod.ipaTurns=2;
    }else if(action==='solo'){
      gain(-2);event.name=a.move;event.sound='cast';
      switch(a.id){
        case 'jason':hit(t,boost(a,2),28);break;
        case 'ramya':hit(t,boost(a,2.8));break;
        case 'mei':restore(.29);event.sound='heal';break;
        case 'luna':all.forEach(u=>hit(u,boost(a,1.35),12));break;
        case 'jarrod':all.forEach(u=>hit(u,boost(a,1.25)));shield();break;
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
      for(const u of team){u.despondent=false;u.flustered=false;}
      // Even a restorative duet tears up the seal.
      for(const u of all)if(u.sealed){u.sealed=false;event.broken=true;}
      switch(helper.id){
        case 'jason':hit(t,Math.round(power*2.1),22);break;
        case 'ramya':one(2.6);break;
        case 'mei':restore(.4,true);event.sound='heal';break;
        case 'luna':all.forEach(u=>hit(u,Math.round(power*1.52)));break;
        case 'jarrod':all.forEach(u=>hit(u,power));shield();break;
        case 'gpt':one(1.8);restore(.19);break;
        case 'yhwh':reap(all,power*1.3);break;
      }
      if(school[t.id]&&a.id==='jarrod'&&helper.id==='jason'){
        event.name='Bros';shield();
      }
    }
    a.despondent=false;a.flustered=false;
    a.lastTurn=s.now;a.at=s.now+a.interval;a.turns++;
    if(!a.enemy)s.turns++;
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
    if(!team.some(alive))s.outcome='loss';
    else if(!s.enemies.some(alive))s.outcome='win';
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
  function wizard(a,t,phase,sealed,hooded){
    const {r,e,line,f,box,text}=a;
    const cold=['#73d8ff','#c389ff','#ff837d'][phase],dark=['#323267','#61286b','#8c2a50'][phase];
    const sway=round(3*sin(2*t));
    // Reuse the exact cowl, face and shoulder plates from the reveal.
    for(let j=0;j<2+phase;j++){
      const k=1.7*t+j*2;
      for(let i=0;i<15;i++){
        const angle=k+i*.073,radius=53+3*j;
        r(cos(angle)*radius,-61+sin(angle)*radius,2,2,i>10?cream:cold);
      }
    }
    const cloak=[[-25,-84],[-44,-73],[-39,-53],[-55,-3],[-36,-15],[-39,-3],[-10,-9],
      [sway,0],[21,-8],[42,-3],[37,-15],[55,-4],[39,-57],[44,-73],[25,-84]];
    f(cloak,ink);
    for(const k of [-1,1]){
      f([[0,-88],[k*41,-72],[k*25,-55],[k*48,-10],[k*24,-21],[k*14,-12],[0,-26]],dark);
      f([[k*19,-76],[k*25,-66],[k*32,-46],[k*34,-15],[sway,-13]],ink);
      line(k*20,-83,k*41,-73,cold,2);
      line(k*18,-73,0,-54,gold,2);
      line(k*8,-53,k*27,-16,cold);
      f([[k*9,-68],[k*32,-73],[k*18,-63]],gold);
      for(let i=0;i<=phase;i++){
        const u=k*(28+i*9),v=-91+5*i+2*sin(i+t*3);
        f([[u-4,v],[u,v-10],[u+4,v],[u,v+9]],cold);
        line(u,v-6,u,v+4,ink);
      }
    }
    for(let i=0;i<70;i++){
      const x=(i*23)%61-30,y=-72+(i*13+round(t*10))%55;
      if(i%13===0)star(a,x,y,cold);else r(x,y,1,1,i%3?white:cold);
    }
    FarmSixReveal.sprite(a.d,hooded?'hooded':'modernity',0,-47,t,91);
    // The ruler extends between two detached, gloved hands.
    const half=43+sway;
    box(-half,-48,half*2+1,11,gold,ink,white);
    for(let i=-half+3;i<half;i+=4)r(i,-46,1,i%8<0?4:6,rust);
    box(-13,-50,27,15,ink,cold);text(0,-45,'6 FT',cream);
    for(const k of [-1,1]){
      const x=k*half;
      box(x-6,-51,14,19,dark,ink,cold);
      for(let j=0;j<3;j++)box(x-6,-50+j*5,12-j,6,gray,ink,white);
    }
    if(sealed){
      for(const k of [-1,1]){
        line(0,-127,k*65,-70,gold,2);line(k*65,-70,0,0,gold,2);
        star(a,k*65,-70,white,4);
      }
      box(-20,-28,41,12,ink,gold);text(1,-24,'SEALED',gold);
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
    }else if(item==='heart'){
      for(const k of [-1,1]){e(x+3*k,y-2,4,4,wine);e(x+3*k,y-2,3,3,rose);}
      f([[x-6,y],[x+6,y],[x,y+6]],rose);r(x-4,y-3,2,2,white);
    }else if(item==='camera'){
      box(x-7,y-5,15,11,gray,ink,ice);r(x-5,y-7,4,2,ink);
      e(x+1,y,4,4,ink);e(x+1,y,2,2,blue);r(x,y-2,2,2,white);
    }else if(item==='badge'){
      f([[x-6,y-6],[x+6,y-6],[x+5,y+2],[x,y+7],[x-5,y+2]],gold);
      r(x-4,y-4,9,3,navy);r(x-1,y,3,3,white);
    }else if(item==='watch'){
      r(x-2,y-8,4,4,ink);e(x,y,6,6,ink);e(x,y,5,5,cream);
      line(x,y,x,y-4,rust);line(x,y,x+3,y,ink);
    }else{
      box(x-7,y-5,15,11,white,ink);line(x-6,y-4,x,y,blue);line(x+6,y-4,x,y,blue);
      r(x-1,y-1,3,3,red);
    }
  }
  function schoolSprite(a,id,t,casting){
    const {d}=a,{age,sex,hair,hairColor,shirtColor,skin,item}=school[id];
    if(!sheets.has(id)){
      const look={...AvatarMaker.preset(0,sex),visualAge:age,hair,hairColor,shirtColor,skin,
        hat:0,shirt:age>18?1:8,glasses:id==='math'||id==='yearbook'?1:0,
        pantsColor:age>18?'#343345':'#345787',shoeColor:age>18?'#362830':'#f2edd9'};
      sheets.set(id,FarmSprites.create(look,0,age));
    }
    const body=sheets.get(id);
    d.save();d.imageSmoothingEnabled=false;d.scale(FarmSixWalk.scale,FarmSixWalk.scale);
    d.drawImage(body.frame('left',casting?1:0),-12,-31);
    d.restore();
    schoolItem(a,item,item==='badge'?-8:-15,2*body.headOffset-(casting?37:27)+round(sin(3*t)));
    if(casting)star(a,-24,-43,mint,5);
  }
  function creature(a,id,t,phase=0,sealed=false,hooded=false,reveal=0){
    const {d,r,e,line,f,box,text}=a,bob=round(2*sin(4*t)),flap=round(6*sin(8*t));
    const eye=(x,y,c=gold)=>{
      box(x-9,y-4,19,9,ink,ink,blue);
      for(const i of [-1,1]){
        r(x+i*4-2,y-1,4,3,c);r(x+i*4,y,1,1,white);line(x,y-1,x+i*6,y-4,rust);
      }
    };
    d.save();d.translate(0,bob-3);
    if(id==='boss'){
      wizard(a,t,phase,sealed,hooded);
    }else if(id==='cloud'){
      for(let i=0;i<24;i++){
        const q=t*.7+i*PI/12;
        const x=round(cos(q)*51),y=round(-43+sin(q)*49);
        if(i%4===0)star(a,x,y,gold,3);else r(x,y,2,2,i%2?cream:mint);
      }
      FarmSixArt.draw(d,'cloud',0,0,t,{face:'left',reveal});
    }else if(id==='academia'){
      f([[-15,-24],[-19,0],[-10,-5],[0,0],[12,-6],[20,-1],[15,-24]],ink);
      f([[-13,-22],[-16,-4],[4,-10],[15,-4],[12,-22]],plum);
      FarmSixReveal.sprite(d,'academia',0,-12,t,43);
    }else if(id==='leaf'||id==='slip'){
      const paper=id==='leaf',base=paper?white:'#ffab8f';
      for(let i=1;i>=0;i--){
        const x=-13+i*4,y=-34-i*4;
        box(x,y,25,29,base,ink,cream);
        for(let j=1;j<6;j++)r(x+4,y+j*4,17,1,paper?'#82bbc6':red);
        r(x+5,y+1,1,27,red);f([[x+17,y],[x+25,y+8],[x+17,y+8]],rust);
      }
      eye(-3,-22,paper?mint:gold);
      if(paper){
        for(const k of [-1,1])f([[k*11,-17],[k*26,-25+flap],[k*15,-10]],ice);
        line(-8,-12,5,-10,red,2);
      }else{
        box(-10,-15,19,8,red,ink);text(0,-13,'LATE',cream);
        for(const k of [-1,1])box(k*10-5,-6,10,5,ink,ink,red);
      }
    }else if(id==='bell'){
      for(const k of [-1,1]){
        f([[k*8,-30],[k*23,-36+flap],[k*29,-22+flap],[k*21,-25+flap],[k*17,-16],[k*8,-20]],ink);
        f([[k*11,-28],[k*22,-33+flap],[k*21,-26+flap],[k*16,-20]],plum);
      }
      e(0,-35,5,5,ink);e(0,-35,3,3,gold);
      e(flap,-9,5,5,rust);e(flap,-9,3,3,gold);
      e(0,-23,12,13,ink);e(0,-23,10,11,gold);
      box(-13,-21,27,9,gold,ink);box(-17,-16,35,6,rust,ink,gold);eye(-2,-24);
    }else if(id==='pass'||id==='stamp'){
      const pass=id==='pass',base=pass?sea:wine;
      for(const k of [-1,1]){
        line(k*14,-29,k*24,-24+flap,ink,6);
        box(k*24-6,-29+flap,11,12,gold,ink,white);
        box(k*10-6,-8,14,8,ink,ink,gray);
      }
      if(pass){
        box(-19,-44,39,39,base,ink,mint);box(-15,-41,31,25,cream,ink,white);
        box(-10,-50,20,10,gray,ink,ice);r(-5,-48,10,3,ink);
        eye(-2,-31);text(0,-22,'HALL',ink);text(0,-13,'PASS',cream);
      }else{
        e(0,-46,15,12,ink);e(0,-46,13,10,red);e(-4,-51,5,2,rose);
        box(-10,-42,21,19,base,ink,rose);
        box(-18,-34,37,23,red,ink,rose);eye(-3,-26);
        box(-23,-16,47,12,base,ink,rose);text(0,-12,'DENIED',white);
      }
    }else if(id==='tape'){
      for(let k=0;k<18;k++)r(k*2-13,-9+4*sin(t*5+k*.45),3,5,red);
      e(2,-23,17,16,ink);e(2,-23,15,14,red);e(-3,-23,12,13,rose);
      e(-3,-23,10,11,wine);e(-3,-23,8,9,cream);eye(-5,-22,rose);
      for(let j=0;j<6;j++)r(-3+13*cos(t+j),-23+13*sin(t+j),3,2,gold);
    }else if(id==='time'){
      for(const k of [-1,1]){
        box(k*13-6,-12,12,10,blue,ink,gold);
        e(k*14,-48+flap/4,10,7,ink);e(k*14,-48+flap/4,8,5,gold);
      }
      e(0,-28,23,23,ink);e(0,-28,21,21,rust);e(-2,-29,18,18,cream);
      for(let i=0;i<12;i++)r(-3+15*cos(i*PI/6),-30+15*sin(i*PI/6),2,2,rust);
      line(-3,-30,-3+12*cos(t*3),-30+12*sin(t*3),red,2);
      line(-3,-30,-3+10*cos(t*.4),-30+10*sin(t*.4),ink,2);
      eye(-3,-24,rose);
    }else{
      const bin=id==='bin',mop=id==='mop',w=bin?23:15;
      if(id==='drone'){
        for(const k of [-1,1]){
          box(k*19-4,-28,9,11,blue,ink,ice);
          r(k*19-8,-27,17,2,mint);r(k*19+flap,-29,4,2,white);
        }
      }else{
        for(const k of [-1,1]){
          box(k*(w-5)-6,-12,13,12,ink,ink,gray);
          for(let j=0;j<3;j++)r(k*(w-5)-5+j*4,-8,2,6,blue);
        }
      }
      box(-w,-35,2*w+1,27,gray,ink,ice);
      box(-w-2,-35,2*w+5,14,blue,ink,ice);
      eye(-3,-28,mop?mint:rose);
      for(let i=-w+4;i<w;i+=5)r(i,-18,2,6,ink);
      if(mop){
        line(9,-44,-22,-8,ink,4);line(9,-44,-22,-8,gold,2);
        box(-27,-9,17,5,blue,ink,mint);
        for(let i=0;i<6;i++)line(-26+i*3,-4,-27+i*3+flap*.4,0,i%2?ice:mint,2);
      }else if(bin){
        box(-22,-53,45,20,sea,ink,mint);box(-26,-56,53,8,blue,ink,ice);
        box(-8,-62,16,7,gray,ink,ice);text(0,-45,'COMPACT',cream);
        for(const k of [-1,1]){
          line(k*19,-34,k*29,-22+flap,ink,5);
          box(k*29-6,-26+flap,13,15,rust,ink,gold);
          r(k*29-3,-24+flap,7,9,ink);
        }
      }
    }
    d.restore();
  }
  function foe(d,n,x,y,t=0,hooded=true){
    const id=waves[n][0][0],scale=id==='boss' ? .26 : id==='cloud' ? .43 : id==='bin' ? .51 : .68;
    d.save();d.translate(round(x),round(y));d.scale(scale,scale);
    creature(FarmPlacesArt.kit(d.canvas),id,t,0,false,hooded);
    d.restore();
  }

  // Jarrod keeps his own lane. No leap, pair or projectile moves him
  // through the group. A pair sends two arcs of light to the same target.
  function arrange(s){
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
    const enemySpots=[null,[[265,173]],[[229,134],[304,167]],[[221,110],[303,138],[236,178]]];
    for(const u of s.heroes)[u.x,u.y]=partySpots[u.id];
    for(const u of s.enemies)[u.x,u.y]=enemySpots[s.enemies.length][u.slot];
    if(s.index===10){
      Object.assign(s.enemies[0],{x:228,y:173});
      Object.assign(s.enemies[1],{x:314,y:127});
    }
    s.drawOrder=s.units.slice().sort((a,b)=>a.y-b.y);
  }
  function label(a,x,y,msg,color=white){
    a.text(x+1,y+2,msg,ink,2);a.text(x,y,msg,color,2);
  }
  // The backdrop keeps the walk camera. Apply that exact same lens to
  // party members while the controls, target and HP bars stay on the HUD.
  function traveller(d,id,x,y,t,pose){
    const scale=FarmSixWalk.scale;
    d.save();d.translate(round(x),round(y));d.scale(scale,scale);
    FarmSixArt.draw(d,id,0,0,t,{pose,face:'right'});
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
  function sprout({line,e,r},x,y,t){
    const tip=x+round(2*sin(t*4));
    e(x,y,9,3,ink);e(x,y,8,2,rust);
    line(x,y,tip,y-14,ink,4);line(x,y,tip,y-14,'#aeed72',2);
    for(const k of [-1,1]){
      const h=y-11-k*3;
      e(tip+k*4,h,5,4,ink);e(tip+k*4,h,4,3,'#69c550');
      r(tip+k*5-1,h-2,3,1,'#e2ff88');
    }
    star({r},tip,y-18,gold);
  }
  function drawUnit(a,s,u,t,event,p,done){
    const {d,e,r,box,f}=a,active=!event&&!done&&s.actor===u;
    if(event?.stage&&u===event.jason)return;
    const actor=event&&(u===event.a||(u===event.helper&&event.action==='pair'));
    const effect=event?.effects.find(h=>h.u===u);
    const hurt=effect?.n<0&&p>.45&&p<.88;
    const dead=!alive(u)&&(!effect||p>.67)||(event?.action==='ipa'&&u.id==='jarrod'&&p<.68);
    if(u.enemy&&dead)return;
    const j=actor&&u.id!=='jarrod'?round((u.enemy?-7:7)*sin(p*PI)):0;
    const x=u.x+j+(hurt?round(sin(p*52)*2):0),y=u.y,boss=u.id==='boss'||u.id==='cloud';
    e(x,y,boss?53:u.enemy?20:12,boss?9:4,'#130e306e');
    if(active||actor){
      e(x,y,u.enemy?22:15,5,u.color||red);e(x,y,u.enemy?19:12,3,blue);
    }
    if(u.enemy){
      d.save();d.translate(x,y);
      if(hurt&&sin(42*p)>0)d.globalAlpha=.48;
      if(school[u.id])schoolSprite(a,u.id,t,actor);
      else creature(a,u.id,t+u.slot,u.phase,u.sealed,false,1);
      d.restore();
      if(!done){
        const w=boss?100:48,left=x-w/2;
        box(left-2,y+3,w+4,8,ink,u===s.target?gold:gray);
        r(left,y+5,Math.ceil(w*u.hp/u.max),4,u.sealed?gold:red);
        if(s.target===u){
          f([[left-10,y+1],[left-3,y+7],[left-10,y+13]],ink);
          f([[left-9,y+3],[left-4,y+7],[left-9,y+11]],gold);
        }
      }
    }else{
      const jarrod=u.id==='jarrod',strike=event?.action==='hit';
      let pose='idle';
      if(event?.stage==='return'&&u===event.mei&&p>=.43&&p<.8)pose='cast';
      else if(dead&&(event?.relapse&&u===event.a&&p<.64))pose='cast';
      else if(dead)pose='down';
      else if(hurt)pose='hit';
      else if(s.outcome==='win'&&done)pose='win';
      else if((actor&&event.phone)||(!event&&active&&lookingDown(u)))pose='phone';
      else if(actor)pose=event.action==='guard'?'guard':strike?'attack':'cast';
      else if(s.guard||event?.blocked)pose='guard';
      else if(jarrod&&t%9<.9)pose='cough';
      traveller(d,u.id,x,y,t,pose);
      if(!dead&&(s.guard||event?.blocked))shieldRing(a,u,t);
      if(jarrod){
        box(2,y+6,36,11,ink,rose);a.text(20,y+9,u.ipaTurns?'COVID '+u.ipaTurns:'COVID',rose);
        r(13,y+20,36,1,cream);r(13,y+18,1,5,cream);r(49,y+18,1,5,cream);
        box(21,y+16,22,10,ink,ink);a.text(32,y+18,'6 FT',cream);
      }
      if(u.despondent){
        e(x,y-64,10,4,plum);e(x-2,y-66,6,4,blue);
        for(let i=0;i<3;i++)r(x-6+5*i,y-61+(i*3+t*7)%5,1,2,ice);
      }
      if(u.flustered&&!dead){
        const v=y-59+round(2*sin(t*5));
        label(a,x+15,v,'?',rose);
      }
      if(active){
        const h=u.id==='yhwh'?94:u.id==='luna'?57:u.id==='gpt'?79:72;
        const v=Math.max(25,y-h+round(sin(t*5)*2));
        f([[x-7,v],[x+8,v],[x,v+9]],ink);
        f([[x-5,v+1],[x+6,v+1],[x,v+7]],gold);
      }
    }
    if(u.sown&&!dead&&!(event?.name==='Plant Seed'&&effect&&p<.46)){
      sprout(a,x+(u.enemy?(boss?-47:-23):13),y,t);
    }
  }
  // The leading sprite identifies who sent a strike, including in a Double.
  function missile(a,source,x,y,heal,p){
    const {e,f,r,line,box}=a;
    if(school[source.id])schoolItem(a,school[source.id].item,x,y);
    else if(heal){
      r(x-5,y-1,11,3,mint);r(x-1,y-5,3,11,mint);star(a,x,y,white);
    }else if(source.id==='cloud'||source.id==='yhwh'){
      e(x,y,6,5,ink);e(x,y,5,4,gold);e(x-1,y-1,3,2,cream);
      line(x+3,y-2,x+8,y-6,mint,2);r(x+5,y-8,5,3,'#a3db58');
    }else if(source.id==='jarrod'||source.id==='bell'){
      const c=source.color||gold;
      e(x-3,y+4,3,2,ink);e(x-3,y+3,3,2,c);r(x-1,y-6,2,10,c);
      line(x,y-6,x+5,y-4,c,2);
    }else if(source.id==='leaf'||source.id==='pass'||source.id==='slip'){
      f([[x-8,y],[x+9,y-6],[x+6,y+6]],ink);
      f([[x-6,y],[x+7,y-4],[x+5,y+4]],white);line(x-4,y,x+6,y-1,gray);
    }else if(source.id==='tape'||source.id==='stamp'){
      box(x-7,y-5,15,11,red,ink,rose);
      line(x-3,y-3,x+2,y+2,white,2);line(x+2,y-3,x-3,y+2,white,2);
    }else if(source.id==='ramya'||source.id==='time'||source.id==='boss'){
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
  function forgeries(a,which,t){
    const {d,r,e}=a;
    r(0,24,352,168,'#0c072fc9');
    for(let i=0;i<illusions.length;i++){
      const active=i===which,x=62+i*76,y=149+round(sin(3*t+i)*3);
      e(x,153,28,7,active?'#4affce87':'#77c8df40');
      d.save();d.translate(x,y);d.scale(2,2);d.globalAlpha=active?1:.48;
      FarmSixArt.shade(d,illusions[i][0],0,0,t);d.restore();
      for(let j=0;j<6;j++)r(x-19,y-((t*20+j*11)%58),38,1,'#cffbee42');
      if(active)star(a,x,y-76,gold,5);
      label(a,x,163,illusions[i][1].toUpperCase(),active?gold:ice);
    }
    label(a,176,43,'FORGED MESSAGES',rose);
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
  // Title IX pulls Jason off the battlefield. Only the trip through the
  // false court is skippable, so the impact and Mei's reply always play.
  function summons(a,event,p,t,reduced){
    const {d,e,line,r}=a,{jason,mei}=event,{x,y}=jason;
    const actor=(y,pose)=>traveller(d,'jason',x,y,t,pose);
    if(event.stage==='vortex'){
      const size=Math.min(1,p*4,(1-p)*6);
      const v=y-29;
      e(x,v,round(32*size),round(35*size),ink);
      for(let i=0;i<60;i++){
        const k=(i%15)/14,radius=(12+24*k)*size,angle=i%15*.16+Math.floor(i/15)*PI/2+(reduced?0:p*9);
        const u=x+radius*cos(angle),w=v+radius*sin(angle);
        r(u,w,3,3,i%5?plum:gold);
        if(i%15===12)star(a,u,w,ice,2);
      }
      d.save();d.globalAlpha=Math.max(0,1-p*1.3);
      actor(y,'hit');d.restore();
      return;
    }
    // The impact bounces him halfway back up. The circular shock wave
    // collapses before Mei's pulse reaches the scene.
    const elapsed=Math.min(1,Math.max(0,(p-.15)/.25));
    const lift=p<.15?1-(p/.15)**2:2*elapsed*(1-elapsed);
    const feet=y-round((y+24)*(reduced?0:lift));
    e(x,y,12,4,'#130e306e');
    if(p<.15)for(let j=-2;j<=2;j++)line(x+j*6,feet-28,x+j*6,feet-51+4*j,ice,1);
    if(elapsed>0&&elapsed<1)for(let j=0;j<22;j++){
      const angle=2*j*PI/22;
      r(x+41*elapsed*sin(angle),y+12*elapsed*cos(angle),3,2,j%2?gold:rose);
    }
    actor(feet,p<.4?'hit':p<.68?'down':'idle');
    if(p>.22&&p<.68)label(a,x,y-47,'1 HP',rose);
    if(p>=.43&&p<.68){
      const q=(p-.43)/.25;
      star(a,mei.x+(x-mei.x)*q,mei.y-19+(y-mei.y)*q-42*sin(q*PI),mint,6);
    }
    if(event.heal){
      label(a,x,y-53,'+'+event.heal+' HP',mint);
      for(let i=0;i<5;i++){
        const k=i*2*PI/5+(reduced?0:p*5);
        star(a,x+20*sin(k),y-16+18*cos(k),mint,i%2+1);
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
  function effect(a,event,p,t,reduced){
    const {r,e,line,box,text}=a;
    const {action,helper,tone,effects}=event;
    if(event.illusion!=null)return forgeries(a,event.illusion,t);
    if(action==='ipa')return pocket(a,event,p);
    if(event.name==='April Showers'||event.name==='Thunderhead'){
      for(let j=0;j<42;j++){
        const x=(j*43+round(17*p))%163,y=30+round((j*.153+p*2)%1*151);
        line(x,y,x-3,y+7,j%3?ice:mint);
      }
    }
    if(event.name==='Thunderhead'&&p>.21&&p<.74){
      // Fork into the raised shields, or strike the ground at each pair
      // of feet. A single fixed path per bolt avoids strobing the scene.
      const color=event.blocked?gold:ice;
      for(const {u} of effects){
        const end=u.y-(event.blocked?60:5),q=reduced?1:Math.min(1,(p-.21)*4);
        let x=u.x+16,y=24;
        for(let k=1;k<=Math.ceil(7*q);k++){
          const xx=round(u.x+16*(1-k/7)+(k<7?sin(k*8.7+u.x)*7:0)),yy=round(24+(end-24)*k/7);
          line(x-1,y,xx-1,yy,color,3);line(x,y,xx,yy,white);x=xx;y=yy;
        }
        if(q===1)star(a,x,y,color,4);
      }
    }
    if(event.name==='Harvest'||event.name==='Bumper Crop'){
      for(const {u,n} of effects)if(n<0)for(let j=0;j<8;j++){
        const q=j*.785+2*p,x=u.x+round(22*cos(q)),y=u.y-round(11+31*p+9*sin(q));
        line(x,y,x+3,y-11,rust,3);line(x,y,x+3,y-11,gold);
        for(let k=0;k<4;k++)e(x+(k%2?4:0),y-4-k*3,2,2,k%2?cream:gold);
      }
    }
    if(event.name==='LAWD'){
      const victim=effects[0].u;
      for(let j=0;j<32;j++){
        const x=victim.x+round(16*sin(9*j+p*7)),y=26+round((j*.037+p*2)%1*(victim.y-29));
        box(x-5,y-1,11,13,white,ink);r(x-3,y+2,7,1,rust);r(x-3,y+4,5,1,gray);
        r(x-2,y+7,4,2,red);
      }
    }
    const pair=action==='pair',q=Math.min(1,p/.46),burst=Math.max(0,(p-.46)*1.86);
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
        box(x-16,v-3,33,17,ink,c);label(a,x,v,n>0?String(n):'-'+Math.abs(n),n>0?mint:white);
      }
    }
    if(event.name==='Next Year'){
      const y=35+Math.round(79*p*p);
      box(151,31,47,49,wine,ink,red);label(a,175,52,'DEC',cream);
      box(143,y,47,39,cream,ink,red);text(166,y+10,'YEAR',rust);text(166,y+20,'-1',wine,2);
      for(let x=148;x<189;x+=7)r(x,y+2,3,3,ink);
    }
  }
  function paint(a,s,background,t,event,p,done,mode,reduced){
    const {d,r,e,box}=a;
    d.save();background(d,t);
    r(0,0,352,216,s.index===10?'#10102c68':'#15113235');
    for(const u of s.drawOrder)drawUnit(a,s,u,t,event,p,done);
    if(s.index===10&&s.enemies.every(alive)){
      // A whispered suggestion trails from Academia to the wizard's ear.
      const v=t%3/3;
      for(let i=0;i<3;i++)e(295-35*v+i*4,94-i*4-11*sin(v*PI),2,1,cream);
    }
    if(event?.stage)summons(a,event,p,t,reduced);
    else if(event)effect(a,event,p,t,reduced);
    // Canvas text uses the compact 3×5 alphabet at two pixels per dot.
    r(0,0,352,23,navy);r(0,23,352,1,rust);
    label(a,24,6,'BOND',cream);
    for(let i=0;i<6;i++)box(46+i*10,5,9,13,i<s.bond?mint:blue,ink,i<s.bond?white:gray);
    const target=s.target;
    if(done){
      const won=s.outcome==='win';
      label(a,228,6,won?'TOGETHER':'SEPARATED',won?mint:rose);
      box(75,71,202,54,navy,won?gold:rose,blue);
      label(a,176,82,won?'YOU MADE IT':'PARTY DOWN',won?gold:rose);
      label(a,176,102,won?'ONE MORE VISIT':'TRY A NEW PLAN',white);
      if(won)for(let i=0;i<35;i++){
        const x=(i*23+round(6*sin(i+t*4)))%352,y=(i*41+t*59)%166+25;
        if(x<75||x>277||y<65||y>130)r(x,y,3,5,[rose,gold,mint][i%3]);
      }
    }else{
      const phase=target.phase?' P'+(target.phase+1):'';
      const title=target.name.toUpperCase()+phase+' '+target.hp+' HP';
      label(a,228,6,title,gold);
    }
    let note=done?s.turns+' TURNS':event?event.name.toUpperCase():s.actor.name.toUpperCase()+'     YOUR TURN';
    if(!event&&!done){
      if(mode==='pair')note='CHOOSE A PARTNER';
      else if(mode==='snack')note='WHO NEEDS A SNACK?';
      else if(canRevive(s))note='RAMYA     SWIPE AN IPA TO REVIVE JARROD';
      else if(s.index===11&&plan(s.enemies[0])[0]==='Thunderhead')
        note=s.guard?'SHIELD READY     CATCH THE LIGHTNING':'BRACE TO CATCH THE LIGHTNING';
      else if(s.target.sealed)note='BREAK THE SEAL WITH A DOUBLE';
      else if(s.heroes.some(u=>u.flustered))note='FLUSTERED    DOUBLE TO SHAKE IT OFF';
      else if(school[s.target.id]&&s.guard)note='BRACE    SPELL BLOCKED';
      else if(school[s.target.id]&&!s.turns)note='BRACE TO BLOCK SPELL EFFECTS';
      else if(s.heroes.some(u=>u.sown))note='BRACE OR DOUBLE TO UPROOT THE VINES';
      else if(s.actor.id==='yhwh')note=s.target.sown?'YHWH    HARVEST RESTORES THE PARTY':'YHWH    PLANT SEED THEN HARVEST';
      else if(s.actor.despondent)note='DESPAIR    A DOUBLE LIFTS THE CLOUD';
      else if(lookingDown(s.actor))note='MEI    CHECKING HER PHONE';
      else if(s.actor.ipaTurns)note='JARROD    '+s.actor.ipaTurns+' TURNS BEFORE RELAPSE';
      else if(s.actor.id==='jarrod')note='JARROD     COVID     6 FT APART';
      else if(!s.turns)note=s.actor.name.toUpperCase()+'     STRIKE TO BUILD BOND';
    }
    if(event){
      if(event.stage==='vortex')note='TITLE IX    A FALSE SUMMONS';
      else if(event.stage==='return')note=p<.43?'JASON    BACK TO EARTH':'MEI    CONTRARIAN';
      else if(event.illusion!=null)note='SUMMON PARENTS    FORGERY '+(event.illusion+1)+' OF 4';
      else if(event.relapse&&p>.56)note='COVID    JARROD NEEDS A NAP';
      else if(event.name==='Next Year')note='YOU TWO CAN ALWAYS DO THIS NEXT YEAR.';
      else if(event.name==='LAWD')note='LAWD    AN ENDLESS PAPER TRAIL';
      else if(event.uprooted)note='VINES UPROOTED    '+note;
      else if(event.ripe)note='RIPE CROP    '+note;
      else if(event.a.id==='academia')note='ACADEMIA WHISPERS    '+note;
      else if(event.phase)note='PHASE '+(event.phase+1)+'    A SEAL APPEARS';
      else if(event.broken)note='SEAL BROKEN    '+note;
      else if(event.blocked)note='BLOCKED    '+note;
      else if(event.action==='pair')note=event.a.name.toUpperCase()+' AND '+event.helper.name.toUpperCase()+'    '+note;
      else if(event.a.id==='jarrod'&&event.action==='hit')note='JARROD    GUITAR SOLO BY ZOOM';
    }
    r(0,192,352,24,navy);r(0,192,352,1,rust);
    label(a,176,199,note,event?.tone||cream);
    d.restore();
  }

  function options(s,mode){
    const a=s.actor,mates=s.heroes.filter(u=>alive(u)&&u!==a);
    const row=(key,title,sub,locked=false,unit=null)=>({key,title,sub,locked,unit});
    if(mode==='pair')return mates.map(u=>row('pair',u.name,
      school[s.target.id]&&a.id==='jarrod'&&u.id==='jason'?'Bros + shield':partners[u.id][1],false,u));
    if(mode==='snack')return s.heroes.map(u=>row('snack',u.name,alive(u)?u.hp+' / '+u.max+' HP':'Revive',u.hp===u.max,u));
    const special={jason:'Hit + delay',ramya:'Heavy hit',mei:'Heal all',luna:'Delay all',jarrod:'All + shield',gpt:'Heal + reset',
      yhwh:s.target.sown?'Ripe + heal':'Hit + heal'};
    return [
      lookingDown(a)?row('hit','Distracted','½ hit · +2'):row('hit',a.id==='yhwh'?'Plant Seed':'Strike','+1 Bond'),
      row('guard','Brace',s.guard?'Shield up':'Shield +2',s.guard),
      s.skirmish?row('run','Run','Get away'):
        row('target','Target',s.enemies.filter(alive).length>1?'Switch foe':'Last foe',s.enemies.filter(alive).length===1),
      canRevive(s)?row('ipa','India Pale Ale','Revive · 1',s.bond<1):row('solo',a.move,special[a.id]+' · 2',s.bond<2),
      row('pair','Double','3 Bond',s.bond<3||!mates.length),
      row('snack','Snack ×'+s.snacks,'Heal or revive',!s.snacks||s.heroes.every(u=>u.hp===u.max))
    ];
  }
  function preview(s){
    const {threat,targets,name,amount,delay}=incoming(s);
    if(name==='Title IX')return 'Title IX → Jason · 1 HP after landing';
    const due=s.heroes.filter(u=>alive(u)&&u!==s.actor&&u.at<=threat.at).length;
    const who=targets.length===1?targets[0].name:name==='Plant Seed'||name==='Harvest'?'Ramya + Mei':
      school[threat.id]&&targets.length===2?targets.map(u=>u.name).join(' + '):'All';
    const effect=flusters(name)?' · ½ power':drains(name)?' · −'+drains(name)+' Bond':delay?' + lag':'';
    return (due?'In '+(due+1):'Next')+' · '+name+' → '+who+' '+
      (s.guard?'(shield)':'−'+amount+effect);
  }
  function status(s,u,active){
    const fraction=Math.round(u.hp*100/u.max),progress=alive(u)?Math.max(0,100-round(100*(u.at-s.now)/u.interval)):0;
    const state=active?'sb-now':!alive(u)?'sb-down':fraction<30?'sb-low':'';
    return '<div class="'+state+(u.sown?' sb-sown':'')+'" aria-label="'+u.name+', '+u.hp+' of '+u.max+' HP'+(u.delayed?', delayed':'')+(u.sown?', vines':'')+(u.flustered?', flustered':'')+'">'+
      '<span>'+u.name+(u.delayed?' ↓':'')+'</span><b>'+u.hp+'</b>'+
      '<i><em data-pct="'+fraction+'"></em></i><i><em data-pct="'+progress+'"></em></i></div>';
  }
  function start({canvas,controls,party,encounter,background,finish,court,clerk,finalPhase,victory,extraBond=false,skirmish=false,sunflower=false}){
    const a=FarmPlacesArt.kit(canvas),s=battle(party,encounter,skirmish),panel=document.createElement('section');
    if(extraBond)s.bond++;
    if(sunflower)s.snacks++;
    arrange(s);
    panel.className='sb-panel';
    controls.replaceChildren(panel);
    const sound=id=>window.FarmSixMusic?.effect(id);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let mode='main',cursor=0,buttons=[],event=null,done=false,closed=false,frame;
    let startTime=performance.now(),lastDraw=0,endTime=0;
    function courtFrame(){
      const t=event.elapsed/1000,page=FarmSixCourt.page(t);
      if(page!==event.page){
        const line=panel.querySelector('.sb-passage');
        line.textContent=page;line.scrollTop=0;event.page=page;
      }
      a.d.save();FarmSixCourt.draw(a.d,t);a.d.restore();
    }
    function pauseCourt(){
      event.paused=!event.paused;
      clerk?.(event.paused?'':FarmSixCourt.remaining(event.elapsed/1000));
      panel.querySelector('[data-act-six=pause]').textContent=event.paused?'Resume':'Pause';
      sound('click');
    }
    function returnToBattle(ms){
      event.stage='return';startTime=ms;endTime=ms+4400;
      clerk?.('');court?.(false);refresh();
    }
    // Keep the cinematic on the same RAF as combat. No separate timeout
    // or audio callback can fire after leaving the quest.
    function advanceCourt(ms){
      if(event.stage==='vortex'&&ms>=endTime){
        event.stage='hearing';event.elapsed=0;event.last=ms;
        court?.(true);clerk?.(FarmSixCourt.remaining(0));
        panel.innerHTML='<div class="sb-testimony"><div class="sb-passage" aria-live="polite"></div>'+
          '<button type="button" data-act-six="pause">Pause</button>'+
          '<button type="button" class="sb-focus" data-act-six="skip">Skip ›</button></div>';
        courtFrame();
      }
      if(event.stage==='hearing'){
        if(!event.paused)event.elapsed+=ms-event.last;
        event.last=ms;
        if(event.elapsed<30000){
          if(!event.paused&&ms-lastDraw>=30){courtFrame();lastDraw=ms;}
          return true;
        }
        returnToBattle(ms);
      }
      if(event.stage==='return'){
        const p=(ms-startTime)/(endTime-startTime);
        if(p>=.15&&!event.impact){
          event.impact=true;event.jason.hp=1;sound('hurt');refresh();
        }
        if(p>=.43&&!event.answer){
          event.answer=true;sound('cast');refresh();
        }
        if(p>=.68&&!event.heal){
          event.heal=round(event.jason.max*.1);
          event.jason.hp+=event.heal;sound('heal');refresh();
        }
      }
      return false;
    }
    function refresh(){
      if(event?.illusion!=null){
        const [,name,line]=illusions[event.illusion];
        panel.innerHTML='<div class="sb-story" role="status"><b>Fake '+name+'</b><span>“'+line+
          '”</span><button type="button" class="sb-focus" data-act-six="next">'+
          (event.illusion<3?'Next ›':'See through it')+'</button></div>';
        return;
      }
      const acting=!event&&!done;
      const cards=s.heroes.map(u=>status(s,u,acting&&u===s.actor)).join('');
      let notice;
      if(done)notice=s.outcome==='win'?'Everyone catches their breath.':'Brace before a big hit. Try a Double.';
      else if(event?.answer)notice='Mei · “He’s my husband. I object!” '+(event.heal?'+'+event.heal+' HP':'');
      else if(event?.impact)notice='Jason lands with just 1 HP!';
      else if(event?.stage==='vortex')notice='Modernity pulls Jason into a false court.';
      else if(event?.name==='LAWD')notice='Ramya · “LAWDY, LAWDY!”';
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
      else if(event?.name==='Gaslight'||event?.name==='Cancel Culture')notice=event.name+(event.blocked?' · Blocked':' · −1 Bond');
      else if(event?.name==='Suicidal Ideation')notice=event.blocked?'Despair blocked.':'Despair · A Double brings hope.';
      else if(event)notice=event.name==='Next Year'?'“You two can always do this next year.”':event.name;
      else if(mode!=='main')notice='<button type="button" data-cancel>‹ Back</button>'+(mode==='pair'?'Double · 3 Bond':'Heal 75% or revive');
      else notice=preview(s);
      // Keep the buttons in place during animation. Ignore late taps from
      // the previous turn until the next friend is ready.
      if(acting)buttons=options(s,mode);
      if(done)buttons=[{key:'continue',title:s.outcome==='win'?'Continue':'Regroup',sub:''}];
      const list=buttons.map(({key,title,sub,unit,locked},i)=>
        '<button type="button" data-act-six="'+key+'" data-index="'+i+'"'+(unit?' data-ally="'+unit.id+'"':'')+
        (event||locked?' disabled':'')+(i===cursor?' class="sb-focus"':'')+'><span>'+title+'</span>'+
        (sub?'<span class="sb-tip">'+sub+'</span>':'')+'</button>').join('');
      panel.innerHTML='<div class="sb-team'+(s.heroes.length>6?' sb-seven':'')+'">'+cards+'</div><div class="sb-threat" role="status">'+notice+
        '</div><div class="sb-actions'+(done?' sb-finish':buttons.length>6?' sb-seven':'')+'">'+list+'</div>';
      for(const bar of panel.querySelectorAll("[data-pct]"))bar.style.width=bar.dataset.pct+"%";
    }
    function play(action,helper){
      event=resolve(s,action,helper);
      if(event.phase===2)finalPhase?.();
      startTime=performance.now();
      if(event.name==='Summon Parents')event.illusion=0;
      const dialogue=action==='ipa'?3200:event.stage?1500:event.name==='Next Year'||event.name==='LAWD'||event.relapse?1800:0;
      const animation=skirmish?(action==='pair'?890:560):
        event.phase?1570:action==='pair'?1250:action==='hit'?790:970;
      endTime=startTime+(dialogue||(reduced?460:animation));
      sound(event.sound);refresh();
    }
    function turnPage(){
      if(++event.illusion===illusions.length){
        event.illusion=null;
        startTime=performance.now();endTime=startTime+820;
      }
      sound('click');refresh();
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
      if(!b.unit&&(b.key==='pair'||b.key==='snack')){
        sound('click');reset(b.key);return;
      }
      play(b.key,b.unit);
    }
    function input(key){
      if(closed)return false;
      if(event?.stage==='hearing'){
        if(key==='ok')returnToBattle(performance.now());
        if(key==='back')pauseCourt();
        return true;
      }
      if(event?.illusion!=null&&key==='ok'){turnPage();return true;}
      if(event)return true;
      if(key==='ok')activate(cursor);
      else if(key==='back'){
        if(skirmish&&!done&&mode==='main'){run();return true;}
        if(mode==='main')return false;
        sound('click');reset();
      }else if(buttons.length>1){
        const columns=buttons.length>6?4:3;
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
      const b=e.target.closest('button');
      if(!b||b.disabled)return;
      if(event?.stage==='hearing'){
        if(b.dataset.actSix==='pause')pauseCourt();
        else returnToBattle(performance.now());
        return;
      }
      if(event?.illusion!=null)return turnPage();
      if(event)return;
      if(b.hasAttribute('data-cancel')){sound('click');reset();}
      else activate(+b.dataset.index);
    };
    function select(e){
      if(event||done||mode!=='main')return;
      const b=canvas.getBoundingClientRect();
      const x=(e.clientX-b.left)*352/b.width,y=(e.clientY-b.top)*216/b.height;
      const target=s.enemies.find(u=>alive(u)&&Math.abs(x-u.x)<31&&y>=u.y-50&&y<=u.y+14);
      if(target){s.target=target;sound('click');}
    }
    function tick(ms){
      if(closed)return;
      if(!panel.isConnected||!canvas.isConnected){stop();return;}
      if(event?.stage&&advanceCourt(ms)){frame=requestAnimationFrame(tick);return;}
      if(event?.action==='ipa'&&ms-startTime>1070&&!event.reply){event.reply=true;refresh();}
      if(event&&event.illusion==null&&ms>=endTime){
        event=null;
        if(s.outcome){
          done=true;cursor=0;mode='main';refresh();
          if(s.outcome==='win'&&victory)victory();
          else sound(s.outcome==='win'?'win':'lose');
        }else{
          advance(s);
          if(s.actor.enemy)play('enemy');
          else reset();
        }
      }
      if(ms-lastDraw>=30){
        const p=event&&event.illusion==null?Math.max(0,(ms-startTime)/(endTime-startTime)):0;
        paint(a,s,background,reduced?1:ms/1000,event,reduced&&!event?.stage ? .64 : p,done,mode,reduced);
        lastDraw=ms;
      }
      frame=requestAnimationFrame(tick);
    }
    function stop(){
      if(closed)return;
      closed=true;cancelAnimationFrame(frame);canvas.removeEventListener('click',select);panel.remove();
      if(event?.stage==='hearing'){clerk?.('');court?.(false);}
    }
    canvas.addEventListener('click',select);
    reset();
    paint(a,s,background,0,null,0,false,mode);
    frame=requestAnimationFrame(tick);
    return {stop,input,inspect:()=>({encounter,skirmish,mode,turns:s.turns,outcome:s.outcome||null,done,
      bond:s.bond,guard:s.guard,snacks:s.snacks,actor:s.actor.id,target:s.target.slot,
      action:event?.action||null,move:event?.name||null,court:event?.stage||null,forgery:event?.illusion??null,heroes:s.heroes.map(u=>({...u})),
      enemies:s.enemies.map(u=>({...u})),next:s.outcome?null:preview(s)})};
  }
  return {start,foe,name,roaming,classmates};
})();
