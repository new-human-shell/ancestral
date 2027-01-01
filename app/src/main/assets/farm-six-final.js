/* The other Friday. A turn advances on the cartridge clock. All funds,
   summons and rehearsals live only for the duration of this performance. */
'use strict';
window.FarmSixFinal=(()=>{
  const {sin,min,max,PI}=Math;
  const clamp=x=>max(0,min(1,x));
  const names={...FarmSixGuests.names,
    jason:'Jason',jarrod:'Jarrod',mei:'Mei',ramya:'Ramya',luna:'Luna',gpt:'GPT',yhwh:'YHWH',
    judy:'Judy',mandi:'Mandi',brian:'Bryan',susie:'Susie',mark:'Mark',jing:'Jing',kite:FarmPeople.profile('kite').first,
    stokes:'Stokes',molly:'Molly',sarah:'Sarah',dante:'Dante',cindy:'Cindy',overton:'Overton',deputy:'Deputy'
  };
  const guards=['jason','brian','dante','stokes','overton','deputy','yhwh'];
  // Each question asks for something that couldn't have been recorded
  // yesterday. The player can try either answer without losing a friend.
  const copies=[
    {id:'jarrod',friend:'jason',loop:'It never rang.',
      hint:'Hang on. I’ve got a picture he hasn’t seen.',
      options:['Try again','Send the new squirrel photo'],answer:1,
      reply:'Dude. Who’s that sitting next to him?',after:'There you are.'},
    {id:'mei',friend:'luna',loop:'Bunny, her hand.',
      hint:'Mommy? I’m right here. Can you feel this?',
      options:['Squeeze her hand twice','Ask the other Mei'],answer:0,
      reply:'Two squeezes. Here’s one back.',after:'That’s her.'},
    {id:'jason',friend:'jarrod',loop:'I said I’d call.',
      hint:'I know. Let me try something.',
      options:['Wait for his call','Text him “Lunch?”'],answer:1,
      reply:'Dude, are we talking today or when I get to the airport?',after:'I’m outside.'}
  ];

  // The school flashbacks bring younger friends into the roster too.
  // Only the following adult incarnations can appear in a solo cutaway.
  const adults=new Set(['jason','jarrod','mei','ramya','mark','susie','jing','kite','cindy','overton',
    'jeff-keller','scott','sheila','helen','jim','eileen','janelle-keller','samia','cynthia-clegg',
    'abbey','chris','mullis','beth','jerry','stephen','rob','pearson','katharine']);
  const conditions={
    association:'Cancelled · No Double',blew:'Embarrassed · No solo',dentistry:'Numb · Delay, −3 MP'
  };
  const solos=[
    ['association','Guilt by Association',38,'Jarrod','He was in the picture for a second. How’d he get the house?'],
    ['blew','BLEW',32,'Mei','Don’t rub it. You’ll set it.'],
    ['dentistry','Mandatory Extraction',26,'Ramya','The consent form’s already signed. In my handwriting.']
  ];
  // Two movements. The big tells occur even for a party dealing maximum damage.
  const acts=[
    [
      ['proxy','Proxy War',19,'Jarrod','Dude. Your shadow just hit me.','Jason','I’m holding the controller with both hands.'],
      ['mossad','Mossad',23,'Ramya','He’s got our group chat.','Jarrod','Shit. Does he know whose birthday it is?'],
      ['idf','IDF',63,'Mei','Luna. Under my coat. Now.'],
      ['theft','Emergency Appropriation',16,'Jason','He put his hand in my pocket and asked me to sign for it.'],
      ['goyslop','Goyslop',20,'Jarrod','That’s our class picture. He put a guy cutting soap under it.'],
      ['bailiff','Jeffrey Epstein · Revenant',32,'Ramya','We killed him at the mall.','Jarrod','Somebody had the receipt.'],
      ...solos,
      ['chains','Chain of Custody',64,'Jarrod','Oh, good. Now the corpse is in charge of security.'],
      ['typesetter','Robert Maxwell · Revenant',24,'Jason','That’s Robert Maxwell. Why’s he carrying my thesis?'],
      ['academic','Academic Publishing',28,'Maxwell','A pleasure to publish you. That’ll be three thousand dollars.'],
      ['elsevier','Elsevier',23,'Jason','You want me to review it? I wrote the fucking thing.'],
      ['paywall','PAYWALL',61,'Maxwell','Good news. The abstract is free.'],
      ['necromancy','Necromancy',20,'David Ben-Gurion','Who the hell are you?','Netanyahu','Your successor. Several times.'],
      ['mowing','Mowing the Lawn',29,'Jarrod','Dude, get down.'],
      ['samson','The Samson Option',128,'YHWH','Get behind me. Both hands over her ears.']
    ],
    [
      ['typesetter','Robert Maxwell · Revenant',23,'Jarrod','How’s he still here?','Jason','Tenure.'],
      ['academic','Academic Publishing',29,'Maxwell','One last revision. Could you cite me in the dedication?'],
      ['paywall','PAYWALL',67,'Mei','Keep the paper. I’ve got the author right here.'],
      ['elsevier','Elsevier',24,'Ramya','The library canceled. Try the author’s website.'],
      ['bailiff','Jeffrey Epstein · Revenant',30,'Jason','Somebody tell the mall we found their mannequin.'],
      ...solos,
      ['necromancy','Necromancy',23,'David Ben-Gurion','What the hell am I doing here?','Netanyahu','You’re on my side.'],
      ['chains','Chain of Custody',68,'Ramya','Wait till the chain goes taut. Then pull.'],
      ['theft','Emergency Appropriation',18,'Netanyahu','You can keep the little bag.'],
      ['proxy','Proxy War',27,'Mei','If that’s my shadow, why’s it wearing your shoes?'],
      ['goyslop','Goyslop',21,'GPT','I have now seen the same sandwich being made 400 times.'],
      ['mossad','Mossad',25,'Jarrod','He knows what we’re gonna do. Do something stupid.'],
      ['idf','IDF',78,'Ramya','Two passes. Stay down till you hear the second one.'],
      ['mowing','Mowing the Lawn',34,'Jarrod','Dude, get down.'],
      ['samson','The Samson Option',148,'Luna','Daddy? You can squeeze back now.']
    ]
  ];
  const hpFor=phase=>phase===1?855:1012;
  const giftName='Gift of Yahweh',giftSeconds=28,giftImpact=14.04,weakLimit=8;
  const opening=[
    ['yhwh','Hey. Hey, Abe.'],
    ['yhwh','What did you say this guy’s name was again?'],
    ['jason','Have you not been paying attention?'],
    ['yhwh','What?'],
    ['jason','What do you mean, what?'],
    ['yhwh','I’ve been hitting him.'],
    ['jason','Netanyahu.'],
    ['yhwh','Netanyahu?'],
    ['jason','Yes, Netanyahu.'],
    ['yhwh','Gift of Yahweh?'],
    ['jason','Yeah.'],
    ['yhwh','Are you saying this motherfucker’s blaming me for all this?'],
    ['jarrod','Kind of.'],
    ['yhwh','Gift of Yahweh, my ass.'],
    ['yhwh','I’ll show you Gift of Yahweh.']
  ];
  // The last cut plays through the silence, breath and reply on one clock.
  const sighAt=1.35,sighSpan=1.5,answerAt=sighAt+sighSpan;
  const answer=['yhwh','Apparently no one.',answerAt+1.36];
  const closing=[
    ['yhwh','Benjamin.',2.6],
    ['','…',1],
    ['yhwh','Anyone?'],
    ['jarrod','Dude, who’s the gift for?'],
    ['yhwh','Ben… Yamin.'],
    ['yhwh','Son of the right hand.'],
    ['yhwh','Y’all read the Bible, right?'],
    ['jason','The gift. Who gets it?'],
    answer
  ];
  // Older saves predate the battle journal. Unknown or incomplete entries
  // can safely restart at the bridge without breaking the rest of the story.
  function valid(file){
    if(![1,2].includes(file?.v)||![1,2].includes(file.phase))return false;
    const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
    const legacy=file.v===1;
    if(file.giftReady!==undefined&&typeof file.giftReady!=='boolean')return false;
    if(file.giftReady&&(file.phase!==2||file.enemy>weakLimit))return false;
    if(file.stage==='memory'&&(file.phase!==2||file.enemy!==1||file.giftReady))return false;
    if(!legacy){
      const group=file.heroes;
      if(!Array.isArray(group)||!group.length||group.length>Object.keys(names).length||
         !int(file.snacks,0,3)||!int(file.now,0,1e11)||
         !Object.hasOwn(targets,file.target)||(file.target!=='boss'&&!file.adds?.[file.target]))return false;
      const used=new Set();
      let hp=0;
      for(const h of group){
        if(!h||!Object.hasOwn(names,h.id)||used.has(h.id)||!int(h.hp,0,member(h.id).max)||
           !int(h.mp,0,6)||!int(h.turns,0,file.turn)||!int(h.at,0,1e11)||!int(h.lastTurn,0,file.now)||
           !(h.delayed===undefined||typeof h.delayed==='boolean')||
           h.ailment!==undefined&&(!h.hp||!adults.has(h.id)||typeof h.ailment!=='string'||!Object.hasOwn(conditions,h.ailment)))return false;
        used.add(h.id);hp+=h.hp;
      }
      if(!hp||file.hp!==hp)return false;
    }
    return (file.stage==='choice'||file.phase===2&&['offer','copy','loop','reply','memory','won'].includes(file.stage))&&
      int(file.turn,0,1e7)&&int(file.rounds,0,file.turn)&&int(file.saved,0,file.phase===1?0:3)&&
      (!legacy||int(file.hp,1,342))&&int(file.enemy,file.stage==='won'?0:1,hpFor(file.phase))&&
      (file.stage==='won')===(file.enemy===0)&&int(file.coins,0,120)&&[0,20].includes(file.fee)&&
      [null,'strike','double','brace','mend','solo','snack'].includes(file.previous)&&typeof file.played==='boolean'&&
      int(file.bond,0,6)&&int(file.adds?.bailiff,0,legacy?1:strength.bailiff)&&
      int(file.adds?.typesetter,0,legacy?1:strength.typesetter)&&
      (file.adds.gurion===undefined||int(file.adds.gurion,0,legacy?1:strength.gurion))&&
      Array.isArray(file.seen)&&file.seen.every(key=>previews.some(([id])=>id===key)||Object.hasOwn(quick,key))&&
      Array.isArray(file.served)&&file.served.every(id=>Object.hasOwn(names,id))&&
      (!['copy','loop','reply'].includes(file.stage)||file.saved<copies.length);
  }
  // The order here is independent of the rehearsal menu. Each city and
  // supporting cast member can still be previewed directly by its old key.
  const quick={
    sweep:['Wing Sweep',29,'physical'],fork:['Forked Lightning',21,'magic'],
    curfew:['Curfew',8,'status'],claw:['Backhand',35,'physical'],
    drain:['Blackout',10,'status'],flare:['Solar Flare',24,'magic'],
    objection:['Point of Order',31,'physical']
  };
  const plans=[
    ['sweep','proxy','idf','fork','bailiff','chains','curfew','typesetter',
      'academic','elsevier','paywall','samson','mowing','necromancy','objection','theft','goyslop','flare','mossad','objection'],
    ['typesetter','academic','elsevier','paywall','mowing','bailiff','association','blew',
      'dentistry','necromancy','objection','samson','chains','curfew','proxy','idf','claw','drain',
      'theft','flare','goyslop','mossad','sweep']
  ];
  const targets={boss:'Netanyahu',bailiff:'Epstein',typesetter:'Maxwell',gurion:'Ben-Gurion'};
  const casters={academic:'typesetter',elsevier:'typesetter',paywall:'typesetter',
    association:'bailiff',blew:'bailiff',dentistry:'bailiff',objection:'gurion'};
  const moveName=(key,name)=>casters[key]?targets[casters[key]]+' · '+name:name;
  const previews=acts[0].map(([key,name])=>[key,moveName(key,name)]);
  previews.push(['gift',giftName]);
  const strength={bailiff:62,typesetter:76,gurion:48};
  const extras={
    dante:['Fadeaway','ramya'],stokes:['Time Out','jason'],molly:['Safe House','jarrod'],
    cindy:['Chicken Soup','mei'],overton:['Traffic Stop','jason'],deputy:['Back Up','jarrod']
  };
  const role=id=>extras[id]?.[1]||FarmSixGuests.moves[id]||id;
  const compact=name=>name.replace(/^Jason /,'');
  function member(id,wear={},i=0){
    const u=FarmSixBattle.deck.partyMember({id:extras[id]?.[1]||id,level:3,weapon:2,accessory:wear[id]},i);
    return {...u,id,name:compact(names[id]),move:extras[id]?.[0]||u.move};
  }
  function start({d,controls,button,heading,fx,score,portrait,drawHero,getLook,ending,party,tracks,recordingBooks,wear={},win,lose,preview,playback=false,resume,checkpoint,riff,rememberLine}){
    const team=[...new Set(party)].filter(id=>Object.hasOwn(names,id));
    // A copy knows the five old pad codes from the trial, even in earlier saves.
    const movesAtTrial={52:['stepped forward','Step'],55:['ducked','Duck'],57:['jumped','Jump'],
      59:['backed up','Back up'],62:['waited','Wait']};
    const [first,again]=movesAtTrial[Number(riff?.[0])]||movesAtTrial[52];
    const calls=copies.filter(c=>team.includes(c.id)&&team.includes(c.friend)).map(c=>
      c.id==='jarrod'?{...c,loop:'First you '+first+'. It never rang.',
        options:[again+' again',c.options[1]]}:c);
    const voices=[...new Set([...(tracks||[]),...team])].filter(id=>team.includes(id)).slice(0,8);
    let stageArt=FarmSixAscension.stage(d,drawHero,voices);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    // YHWH can answer from the bench or the other end of the line.
    // The roster and its initiative stay untouched, even if he has 0 HP.
    const company=team.includes('yhwh')?team:[...team,'yhwh'];
    let giftReady=false,filmAt=0,dialogue=opening,talkIndex=0,regainAt=0,track='';
    const canGive=()=>giftReady&&phase===2&&enemy>0&&enemy<=weakLimit;
    const age=()=>max(0,time-filmAt);
    const reaction=()=>stage==='giftTalk'&&dialogue[talkIndex]===answer;
    let replied=false;
    // The audience applauds YHWH. He stays in the party and out of the seats.
    const audience=company.filter(id=>id!=='yhwh');
    if(!audience.length)audience.push('jarrod');
    const partySeconds=()=>FarmSixCelebration.duration(audience);
    const panel=document.createElement('section'),deck=FarmSixBattle.deck;
    panel.className='sb-panel';controls.replaceChildren(panel);
    const served=new Set();
    let phase=1,bond=2,enemy=hpFor(phase),turn=0,rounds=0,saved=0,cursor=0;
    let time=0,last,previous=null,closed=false,stage='choice',cast,shot,buttons=[];
    let target='boss',mode='main',snacks=3,snackPage=0,now=0;
    // The closest seven turns stand on the platform. Everyone has their
    // own HP, MP and recoveries, including friends coming in from the bench.
    // A solo invocation can pick one adult, even if all seven visible
    // friends happen to be from the earlier school years.
    const heroes=team.map((id,i)=>{
      const u=member(id,wear,i);
      const interval=Math.round(u.interval*team.length/7);
      return {...u,at:deck.wait(i*14,u.accessory),interval,chargeSpan:min(98,interval)};
    });
    const hp=()=>heroes.reduce((sum,h)=>sum+h.hp,0);
    const standing=()=>heroes.filter(h=>h.hp).sort((a,b)=>a.at-b.at||a.slot-b.slot);
    let line=standing().slice(0,7);
    const lead=i=>line[i%line.length]?.id;
    const alive=key=>key==='boss'?enemy:adds[key];
    const foes=()=>Object.keys(targets).filter(alive);
    function nextAt(){
      let next=Infinity;
      for(const h of heroes)if(h.hp&&h.at<next)next=h.at;
      return next===Infinity?now:max(now,next);
    }
    let coins=120,fee=0,demo=false,timingButton,paused=false,breakAt=0;
    let played=false,replyAt=-Infinity;
    const complete=()=>!played&&voices.length===8&&phase===2&&saved===3;
    const band=()=>({octet:voices,voices:voices.map(id=>names[id]),played:0});
    const adds={bailiff:0,typesetter:0,gurion:0},seen=new Set();
    function dismiss(){
      adds.bailiff=adds.typesetter=adds.gurion=fee=0;target='boss';
    }
    const indexOf=key=>previews.findIndex(([id])=>id===key);
    function forecast(){
      const plan=plans[phase-1];
      let key=plan[rounds%plan.length];
      // A very strong party should still see the last resort. Advance
      // this one cue only once. Never gate damage or restore lost HP.
      if(!seen.has('samson')&&enemy<=190&&rounds>=8)key='samson';
      else if(key==='samson'&&seen.has(key))key='claw';
      if(demo&&preview!=='gift'&&indexOf(preview)!==-1)key=preview;
      // Rehearsals can show the spell in isolation. In battle a fallen
      // revenant leaves the next turn to the boss's ordinary Backhand.
      else if(casters[key]&&!alive(casters[key]))key='claw';
      let victim;
      if(conditions[key]){
        // Prefer an upcoming turn so the player can see the costume
        // and decide how to respond. Never substitute a child on a KO.
        const available=standing().filter(h=>adults.has(h.id));
        victim=(available.find(h=>h!==line[0]&&!h.ailment)||available[0])?.id;
        if(!victim){
          if(demo)victim='jason';
          else key='claw';
        }
      }
      const caster=casters[key]||'boss';
      const entry=acts[phase-1].find(e=>e[0]===key);
      const [move,base,kind]=quick[key]||entry.slice(1,3);
      const name=moveName(key,move);
      const heavy=base>50,repeat=(key==='mossad'||phase===2)&&previous&&previous!=='brace'&&!(complete()&&previous==='double')&&!heavy;
      const bonus=adds.bailiff&&key!=='chains'?5:0;
      const damage=(kind?base:Math.round(base*.39))+bonus;
      const tax=key==='academic'||key==='goyslop',steal=key==='theft'?min(40,coins):0;
      const delay=key==='curfew'||key==='dentistry',drain=key==='drain'||key==='dentistry';
      const victims=victim?[victim]:kind?[...new Set([lead(1),...(kind==='magic'||kind==='status'?[lead(2)]:[])])]:null;
      const protectedByRibbon=victim&&wear[victim]==='ribbon';
      const warning=heavy?'Brace to counter':[
        victim&&(protectedByRibbon?'Ribbon':conditions[key]),!victim&&delay&&'Delay',!victim&&drain&&'−3 MP',
        repeat&&'Repeat '+previous+' +10',tax&&'−1 Bond',steal&&'−'+steal+' G',
        key==='elsevier'&&!complete()&&'Double +1 Bond',key==='bailiff'&&'+5 damage',key==='typesetter'&&'Fees'
      ].filter(Boolean).join(' · ');
      const [,,,who,text,reply,answer]=entry||[];
      const protest=key==='objection';
      return {key,caster,name,kind,damage,bonus,heavy,repeat,tax,steal,warning,
        who:protest?'Ben-Gurion':who,line:protest?'I object!':text,reply,answer,victims,victimName:victim&&compact(names[victim]),delay,drain};
    }
    function skill(u){
      const type=role(u.id);
      const power=u.power;
      if(['mei','mark','gpt'].includes(type))return {heal:32,tip:type==='gpt'?'Heal + revive':'Heal all',revive:type==='gpt'};
      if(['ramya','kite'].includes(type))return {damage:power*2,tip:'Heavy hit'};
      if(['jarrod','brian','mandi'].includes(type))return {damage:power,shield:true,splash:type!=='mandi',tip:'Hit + shield'};
      if(['susie','luna'].includes(type))return {damage:power+6,splash:true,tip:'Hit all'};
      if(type==='yhwh')return {damage:power+7,heal:12,tip:'Hit + heal'};
      return {damage:Math.round(power*1.52),weaken:true,tip:'Weaken'};
    }
    const restorative=id=>['mark','mei'].includes(role(id));
    const gainHP=(h,amount)=>deck.restoredHP(h,amount,Math.ceil);
    // Plan once at the turn boundary. A bench revival may have no visible sprite.
    function planRecovery({heal,snack,revive}){
      const recovery={};
      const revived=snack?(!snack.hp?snack:null):revive&&heroes.find(h=>!h.hp);
      let total=0;
      if(heal)for(const h of snack?[snack]:heroes){
        if(!h.hp&&h!==revived)continue;
        const gain=gainHP(h,heal);
        if(gain){recovery[h.id]=gain;total+=gain;}
      }
      return {recovery,revived,total};
    }
    function moves(){
      const a=line[0],threat=forecast(),power=skill(a);
      const counter=guards.includes(a.id)?62:42;
      const cost=3+Number(threat.key==='elsevier'),bonus=fee&&coins>=fee?0:fee?32:0;
      const action=(key,title,tip,effect,locked=false)=>({key,title,gain:0,...effect,tip,locked});
      const hurt=heroes.filter(h=>h.hp<h.max);
      const partners=line.slice(1);
      const cancelled=h=>h.ailment==='association';
      const embarrassed=a.ailment==='blew';
      if(mode==='pair')return partners.map(h=>{
        const support=role(h.id);
        const heal=restorative(h.id);
        const shield=['jarrod','brian','mandi'].includes(support);
        const splash=['susie','luna','yhwh'].includes(support);
        const damage=heal?0:(shield||splash?82:108)-bonus;
        const tip=heal?(hurt.length?'Heal + revive':'Full HP'):shield?'Hit + shield':splash?'All foes':damage+' damage';
        return action('pair-'+h.id,h.name,cancelled(h)?'Cancelled':tip,
          {partner:h.id,damage,heal:heal?43:0,revive:heal,shield,splash,gain:-cost},cancelled(h)||heal&&!hurt.length);
      });
      if(mode==='snack'){
        hurt.sort((a,b)=>a.hp/a.max-b.hp/b.max);
        const pages=Math.ceil(hurt.length/7);
        const list=hurt.slice(snackPage*7,snackPage*7+7).map(h=>{
          const heal=Math.ceil(h.max*.75);
          return action('snack-'+h.id,h.name,deck.snackTip(h,gainHP(h,heal)),{snack:h,heal});
        });
        if(pages>1)list.push(action('more','More ›',(snackPage+1)+' / '+pages,{pages}));
        return list;
      }
      return [
        action('strike','Strike','+1 Bond',{damage:a.power,gain:1,mp:1}),
        action('brace','Brace',threat.heavy?'Counter · +2':'Shield +2',{damage:threat.heavy?counter:0,gain:2,mp:2}),
        action('target','Target',foes().length>1?targets[target]+' ›':'Last foe',{},foes().length===1),
        action('solo',a.move,embarrassed?'Embarrassed':power.tip+' · 2 MP',{...power,mp:-2},
          embarrassed||a.mp<2||(!power.damage&&!hurt.some(h=>h.hp||power.revive))),
        complete()?action('double','All Eight','3 Bond',{damage:180,gain:-3,octet:true},bond<3):
          action('double','Double',cancelled(a)?'Cancelled':cost+' Bond'+(fee&&coins>=fee?' · '+fee+' G':''),{},
            cancelled(a)||bond<cost||!partners.some(h=>!cancelled(h)&&(hurt.length||!restorative(h.id)))),
        action('snack','Snack ×'+snacks,'Heal or revive',{},!snacks||!hurt.length),
        ...(canGive()?[action('gift',giftName,'YHWH → Netanyahu',{caster:'yhwh'})]:[])
      ];
    }
    function focus(){
      buttons.forEach((b,i)=>b.classList.toggle('sb-focus',i===cursor));
    }
    function add(host,key,label,tip,locked=false){
      const b=button(host,label,()=>execute(key));
      b.dataset.final=key;b.disabled=locked;
      if(host.classList.contains('sb-actions')){
        const slot=key.split('-')[0];
        b.dataset.actSix=({strike:'hit',brace:'guard',double:'pair'})[slot]||slot;
        if(key.includes('-'))b.dataset.ally=key.slice(slot.length+1);
      }
      if(key==='gift')b.dataset.caster='yhwh';
      if(key==='double'&&complete())b.dataset.octet='';
      if(tip){
        const detail=document.createElement('span');detail.className='sb-tip';detail.textContent=tip;b.append(detail);
      }
      b.addEventListener('focus',()=>{
        const i=buttons.indexOf(b);
        if(i!==-1){cursor=i;focus();}
      });
      buttons.push(b);
    }
    // The decision preview assumes no new protection or repeat penalty.
    // During the windup it reflects the actual move, including any healing.
    function incomingLoss(h,q,move){
      if(!h.hp||q.victims&&!q.victims.includes(h.id))return 0;
      const samson=q.key==='samson';
      const amount=samson&&!move?.guard?
        Math.floor(h.hp*.75)*(move?.shield ? .36 : move?.weaken ? .65 : 1):
        move?.lost??q.damage;
      return min(h.hp-Number(samson),Math.ceil(amount*(h.accessory==='pin' ? .75 : 1)));
    }
    function hearAttack(q){
      if(q.who&&q.line)rememberLine?.(q.who,q.line);
      if(q.answer)rememberLine?.(q.reply,q.answer);
    }
    const octetLines=[['Jarrod','Dude, how many of us?'],['Jason','Count the chairs.']];
    const quote=q=>q.who+'  ·  '+q.line+(q.answer?'\n'+q.reply+'  ·  '+q.answer:'');
    // Read left to right in the same order as the figures on the platform.
    // Keep these out of the command cursor. The controller still cycles with Target.
    const display=d?.canvas.closest('.six-display'),rack=document.createElement('div');
    rack.className='sf-foes';rack.setAttribute('role','group');rack.setAttribute('aria-label','Choose a target');
    function enemyBars(){
      if(!display||stage!=='choice'||foes().length<2){rack.remove();return;}
      const focused=rack.contains(document.activeElement);
      rack.replaceChildren();
      for(const key of ['bailiff','boss','gurion','typesetter']){
        const hp=alive(key);
        if(!hp)continue;
        const total=strength[key]||hpFor(phase),name=targets[key];
        const b=button(rack,'',()=>select(key));
        b.dataset.foe=key;b.disabled=mode==='snack';
        b.setAttribute('aria-pressed',String(key===target));
        b.setAttribute('aria-label',name+', '+hp+' of '+total+' HP');
        b.innerHTML='<span></span><b></b><i><em></em></i>';
        b.children[0].textContent=name;b.children[1].textContent=hp;
        b.lastChild.firstChild.style.width=100*hp/total+'%';
      }
      if(!rack.isConnected)display.append(rack);
      if(focused)rack.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
    }
    function menu(){
      if(closed)return;
      buttons=[];cursor=0;timingButton=null;panel.replaceChildren();
      enemyBars();
      panel.dataset.finalStage=stage;panel.dataset.phase=phase;
      if(stage==='choice'||stage==='action'){
        const threat=stage==='action'?shot.threat:forecast();
        const choosing=stage==='choice';
        const pending=choosing||!demo&&shot.enemy&&!shot.resolved;
        const status=deck.cards(line,choosing?line[0]:null,now,
          pending?h=>incomingLoss(h,threat,choosing?null:shot):null);
        line.forEach((h,i)=>{
          if(!h.ailment)return;
          const card=status.children[i],condition=conditions[h.ailment];
          card.dataset.ailment=h.ailment;
          card.title=condition+(card.title?' · '+card.title:'');
          card.setAttribute('aria-label',card.getAttribute('aria-label')+', '+condition);
        });
        const pool=document.createElement('div');pool.className='sf-bond';
        pool.innerHTML='<span>Bond</span><b></b><i><em></em></i>';
        pool.querySelector('b').textContent=bond;
        pool.querySelector('em').style.width=100*bond/6+'%';
        if(line.length===6)status.classList.add('sb-seven');
        status.append(pool);
        const info=document.createElement('div');info.className='sb-threat';info.setAttribute('role','status');
        const warning=threat.warning;
        const who=threat.victims?.map(id=>compact(names[id])).join(' + ')||'All';
        info.textContent=stage==='action'?shot.note:threat.name+' → '+who+
          (threat.key==='samson'?' −75% HP':' −'+threat.damage)+(warning?' · '+warning:'');
        if(stage==='choice'&&mode!=='main'){
          info.textContent=mode==='pair'?'Choose a partner':'Snack · HP preview';
          const back=button(info,'‹ Back',()=>{mode='main';menu();});back.dataset.cancel='';
          info.prepend(back);
        }
        if(stage==='action'&&shot.octet&&!shot.enemy){
          const line=document.createElement('div');line.className='sf-quote';
          line.textContent=octetLines.map(([who,words])=>who+'  ·  “'+words+'”').join('\n');
          const skip=button(panel,'Skip animation',skipShot);skip.dataset.skipInvocation='octet';
          panel.replaceChildren(status,info,line,skip);
          return;
        }
        if(stage==='action'&&shot.enemy&&!shot.threat.kind){
          const box=document.createElement('div');box.className='sf-quote';
          const q=shot.threat;
          box.textContent=quote(q);
          const commands=document.createElement('div');commands.className='sf-command';
          if(shot.guard&&q.heavy&&!reduced){
            timingButton=button(commands,'Wait for it',answerBeat);
            timingButton.dataset.beat='waiting';
            timingButton.disabled=true;
            timingButton.setAttribute('aria-live','polite');
            showBeat();
          }
          const skip=button(commands,timingButton?'Skip':'Skip animation',skipShot);
          skip.dataset.skipInvocation=q.key;
          panel.append(status,info,box,commands);
          return;
        }
        const list=moves();
        const row=document.createElement('div');row.className='sb-actions'+(list.length>6?' sb-seven':'');
        panel.append(status,info,row);
        for(const m of list)add(row,m.key,m.title,m.tip,stage!=='choice'||m.locked);
        if(choosing)cursor=buttons.findIndex(b=>!b.disabled);
      }else{
        const box=document.createElement('div');box.className='sb-testimony';
        const passage=document.createElement('div');passage.className='sb-passage';passage.setAttribute('role','status');
        box.append(passage);panel.append(box);
        const single=(line,key,title)=>{
          passage.textContent=line;add(box,key,title);buttons[0].style.gridColumn='1 / -1';
        };
        if(stage==='memory'){
          single('','continue','Continue');
          buttons[0].disabled=age()<2.5;
          passage.textContent='Netanyahu has 1 HP left.';
        }else if(stage==='giftTalk'){
          const [id,line,hold]=dialogue[talkIndex];
          passage.textContent=id?names[id]+' · '+(reaction()&&!replied?'…':line):'…';
          passage.classList.add('sf-transcript');
          add(box,'skip-talk','Skip dialogue');
          add(box,'next','Next');cursor=1;
          if(age()<hold)for(const b of buttons)b.disabled=true;
        }else if(stage==='gift'||stage==='celebration'){
          single(stage==='gift'?'YHWH · '+giftName:'Victory','skip-'+stage,
            stage==='gift'?'Skip animation':'Continue');
          buttons[0].dataset.skipInvocation=stage;
          buttons[0].disabled=age()<.5;
        }else if(stage==='preview'){
          passage.textContent=preview==='gift'?'Only YHWH can take his last HP.':preview==='octet'?'Rescue all three friends in Call waiting. Spend 3 Bond to turn Double into All Eight once per fight.':quote(forecast());
          add(box,'again','Replay');add(box,'battle','Fight Netanyahu');cursor=1;
        }else if(stage==='offer')single('Netanyahu · “I can finish both sides of this conversation. Would you like to hear it?”','listen','Go ahead.');
        else if(stage==='copy'){
          passage.textContent=names[cast.id]+' · “'+cast.loop+'”';
          passage.append(document.createElement('br'),names[cast.friend]+' · “'+cast.hint+'”');
          cast.options.forEach((label,i)=>add(box,'answer-'+i,label));
        }else if(stage==='loop')single(names[cast.id]+' · “'+cast.loop+'”   The line clicks. Same words. Same breath.','retry','Try something new');
        else if(stage==='reply'){
          single(names[cast.id]+' · “'+cast.reply+'”'+(saved===2?'   All Eight is ready.':''),'back',names[cast.friend]+' · “'+cast.after+'”');
        }else if(stage==='won'){
          const title=document.createElement('strong');title.textContent='The End';passage.append(title);
          for(const text of ending?.label||[]){
            const line=document.createElement('span');line.textContent=text;passage.append(line);
          }
          add(box,'epilogue','Epilogue');add(box,'finish','Put the sticker on');cursor=1;
        }else if(stage==='lost')single('All eight lines have gone dead.','regroup','Regroup');
      }
      focus();
    }
    // Commit only at decisions. In the middle of an attack the latest
    // boundary precedes its costs, so a restored turn resolves exactly once.
    let boundary;
    function remember(){
      if(demo||stage==='action'||stage==='lost'||stage==='giftTalk'||stage==='gift'&&enemy)return;
      // Gift commits at impact. A save made during the last lines or the
      // party celebration goes to the end card without a second kill.
      const decision=stage==='gift'||stage==='celebration'?'won':stage;
      const milestone=!boundary||boundary.phase!==phase||boundary.saved!==saved||
        (decision==='won'||decision==='memory')&&boundary.stage!==decision;
      // Keep mutable combat state only. Names, gear, maximum HP and stats
      // are rebuilt from the party save, so a patch can rebalance a move.
      const roster=heroes.map(({id,hp,mp,at,lastTurn,turns,delayed,ailment})=>({id,hp,mp,at,lastTurn,turns,delayed,ailment}));
      boundary={v:2,stage:decision,phase,hp:hp(),heroes:roster,now,snacks,target,enemy,bond,turn,rounds,coins,fee,
        ...(giftReady?{giftReady:true}:{}),
        previous:previous??null,saved,played,adds:{...adds},seen:[...seen],served:[...served],
        music:score?.elapsed?.('wing')??null};
      if(milestone)checkpoint?.(boundary);
    }
    function restore(file){
      ({stage,phase,enemy,bond,turn,rounds,coins,fee,previous,saved,played}=file);
      giftReady=!!file.giftReady;regainAt=time+2;
      if(file.v===1){
        // Version 0.198 used a shared health pool, binary summons and a
        // rotating leader. Keep its fraction of health and next turn.
        now=turn*14;
        for(const h of heroes){
          h.hp=max(1,Math.ceil(file.hp*h.max/342));
          const slot=(h.slot+team.length-turn%team.length)%team.length;
          h.at=now+deck.wait(slot*14,h.accessory);h.lastTurn=now;
          h.turns=Math.floor(turn/team.length)+Number(h.slot<turn%team.length);
        }
        for(const key of Object.keys(adds))adds[key]=(file.adds[key]??0)*strength[key];
      }else{
        ({target,now,snacks}=file);
        for(const key of Object.keys(adds))adds[key]=file.adds[key]??0;
        const state=new Map(file.heroes.map(h=>[h.id,h]));
        for(const h of heroes){
          const row=state.get(h.id);
          if(!row){h.at=now+h.interval;h.lastTurn=now;continue;}
          for(const key of ['hp','mp','at','lastTurn','turns','delayed','ailment'])if(row[key]!==undefined)h[key]=row[key];
        }
      }
      line=standing().slice(0,7);
      for(const key of file.seen)seen.add(key);
      for(const key of file.served)served.add(key);
      if(['copy','loop','reply'].includes(stage))cast=calls[saved];
      if(stage==='won')heading('Wilmington','6:00 PM');
      else if(phase===2)heading('Netanyahu','II  ·  Call waiting');
      breakAt=-Infinity;boundary=file;
      if(stage==='memory'||stage==='choice'&&phase===2&&enemy===1&&!giftReady)return recall();
      menu();
      if(file.v===1)remember();
    }
    function show(next){
      stage=next;menu();remember();
      // Record dialogue on logical transitions only. Impact and focus
      // changes can repaint the same caption several times per attack.
      if(stage==='action'){
        if(shot.enemy)hearAttack(shot.threat);
        else if(shot.octet)for(const [who,words] of octetLines)rememberLine?.(who,words);
      }else if(stage==='copy'){
        rememberLine?.(names[cast.id],cast.loop);
        rememberLine?.(names[cast.friend],cast.hint);
      }else if(stage==='reply')rememberLine?.(names[cast.id],cast.reply);
    }
    function interrupt(){
      cast=calls[saved];
      fx('rattle');show('copy');
    }
    function combat(){
      if(phase===2&&enemy===1&&!giftReady)return recall();
      if(phase===2&&saved<calls.length&&enemy<=hpFor(phase)*(1-saved/calls.length)){
        interrupt();return;
      }
      show('choice');
    }
    function recall(){
      filmAt=time;target='boss';mode='main';
      heading('YHWH','An old ability returns');fx('toll');show('memory');
    }
    function speakGift(index,script=dialogue){
      filmAt=time;dialogue=script;
      if(!index&&script===opening)window.FarmSixMantle?.prepare();
      if(index===dialogue.length){
        if(dialogue===closing){
          heading('The party','Victory');show('celebration');
        }else{
          heading('YHWH',giftName);score?.cue?.('silence');show('gift');
        }
        return;
      }
      talkIndex=index;
      replied=false;
      const [id,line]=dialogue[index];
      heading(names[id]||'','');show('giftTalk');
      if(id&&!reaction())rememberLine?.(names[id],line);
    }
    function execute(key){
      if(closed||paused||!buttons.some(b=>b.dataset.final===key&&!b.disabled))return;
      if(stage==='memory'){
        giftReady=true;regainAt=time+2;
        heading('Netanyahu','II  ·  Call waiting');combat();return;
      }
      if(stage==='giftTalk'){
        speakGift(key==='next'?talkIndex+1:dialogue.length);return;
      }
      if(stage==='gift'||stage==='celebration'){
        advanceFilm(true);return;
      }
      if(stage==='preview'){
        if(key==='again')return watch();
        if(preview==='gift')score?.cue?.('wing');
        demo=false;rounds=0;heading('Netanyahu','I  ·  The other Friday');show('choice');return;
      }
      if(stage==='won'||stage==='lost'){
        stop();if(stage==='won')win(key==='epilogue');else lose();return;
      }
      if(stage==='offer'||stage==='loop')return combat();
      if(stage==='copy'){
        const right=key==='answer-'+cast.answer;
        if(cast.id==='jarrod')fx(right?'step':'click');
        else fx(right?'heal':'click');
        if(right)replyAt=time;
        show(right?'reply':'loop');return;
      }
      if(stage==='reply'){
        rememberLine?.(names[cast.friend],cast.after);
        saved++;bond=min(6,bond+1);cast=null;fx('heal');combat();return;
      }
      if(stage!=='choice')return;
      const m=moves().find(item=>item.key===key);
      if(!m||m.locked)return;
      if(key==='gift'){
        target='boss';speakGift(0,opening);return;
      }
      if(key==='target'){
        const live=foes();
        select(live[(live.indexOf(target)+1)%live.length]);return;
      }
      if(key==='more'){snackPage=(snackPage+1)%m.pages;fx('click');menu();return;}
      if(key==='snack'||key==='double'&&!m.octet){
        fx('click');snackPage=0;mode=key==='snack'?'snack':'pair';menu();return;
      }
      mode='main';
      const action=m.partner?'double':m.snack?'snack':key;
      const threat=forecast(),mirror=!m.octet&&threat.repeat&&previous===action;
      const a=line[0],guard=key==='brace',partner=m.partner;
      const heal=m.heal||0;
      const {recovery,revived,total}=planRecovery(m);
      const move=names[a.id]+(partner?' + '+m.title:' · '+m.title);
      const note=m.snack?(revived?'Revive ':'Snack for ')+m.title+' +'+total+' HP':
        m.damage&&!guard?move+' → '+targets[target]+' −'+m.damage:
        heal?(revived?'Revive '+revived.name:move)+' · Party +'+total+' HP':move;
      shot={...m,key:action,hit:m.damage||0,recovery,guard,partner,threat,mirror,note,at:time,enemy:false,p:0,target};
      if(m.octet){
        Object.assign(shot,band());shot.note='All Eight  ·  −180 HP';played=true;
      }else if(partner&&coins>=fee)coins-=fee;
      if(m.snack)snacks--;
      a.mp=min(a.maxMP,a.mp+(m.mp||0));
      delete a.ailment;
      a.delayed=false;a.lastTurn=now;a.at=now+a.interval;a.turns++;
      fee=0;previous=m.octet?null:action;served.add(a.id);
      bond=min(6,bond+m.gain);
      fx(guard?'guard':heal?'heal':partner||key==='solo'?'cast':'hit');show('action');
    }
    function select(key){
      if(!alive(key)||mode==='snack'||stage!=='choice'||closed||paused)return;
      const next=mode==='pair'?cursor:2;
      target=key;fx('click');menu();cursor=next;focus();remember();
    }
    function tap(x,y){
      if(stage==='memory')return execute('continue');
      if(stage==='giftTalk')return execute('next');
      if(stage==='action')return skipShot();
      if(stage!=='choice'||foes().length===1)return;
      const {width,height:h,sixLeft:left=0}=d.canvas;
      const w=min(width,352+left*2),dx=x+left-w/2,dy=y+(h-216)/2;
      const unit=min(w,h);
      if(adds.gurion&&Math.abs(dx)<unit*.1&&Math.abs(dy-h*.52)<unit*.11)return select('gurion');
      const {feet,high,offset}=FarmSixAscension.reinforcement(w,h);
      const side=dx<0?'bailiff':'typesetter';
      if(adds[side]&&dy>feet-high&&dy<feet+high*.1&&Math.abs(Math.abs(dx)-offset)<high*.49){
        select(side);
      }else if(dy<h*.76&&Math.abs(dx)<min(w*.32,h*.44))select('boss');
    }

    function watch(){
      if(preview==='gift')return speakGift(0,opening);
      const threat=forecast();
      if(preview==='octet'){
        shot={key:'octet',...band(),threat,p:0,at:time,note:'All Eight · TEST',hit:180};
        show('action');return;
      }
      shot={key:'preview',threat,enemy:true,p:0,at:time,note:threat.name+' · TEST',lost:0,hit:0};
      show('action');
    }
    // Bracing always works. The live answer earns a second, off-beat hit.
    // A tap outside the window has no cost and never advances the next turn.
    function showBeat(){
      if(!timingButton)return;
      const state=shot.answered?'answered':shot.resolved?'over':shot.p>=shot.open?'ready':'waiting';
      const b=timingButton;
      if(b.dataset.beat!==state){
        b.dataset.beat=state;
        b.disabled=state!=='ready';
        b.textContent={waiting:'Wait for it',ready:'Counter  +24',answered:'Countered  +24',over:'Braced'}[state];
      }
      const meter=state==='waiting'?shot.p/shot.open:state==='ready'?(.78-shot.p)/(.78-shot.open):1;
      b.style.setProperty('--sf-fill',Math.round(100*clamp(meter))+'%');
    }
    function answerBeat(){
      if(paused||closed||stage!=='action'||!shot?.enemy||!shot.guard||!shot.threat.heavy||
         shot.skip||shot.resolved||shot.answered||shot.p<shot.open||shot.p>=.78)return;
      shot.answered=true;shot.hit+=24;
      shot.note='Counter −'+shot.hit+' HP';
      panel.querySelector('.sb-threat').textContent=shot.note;
      fx('note',53);showBeat();
    }
    function skipShot(){
      if(stage!=='action'||!(shot?.enemy||shot?.octet)||(shot.enemy&&shot.threat.kind)||paused||closed)return;
      fx('invocation',null);stopTrack();shot.skip=true;
    }
    function mend(h,gain){
      if(!h.hp){
        h.delayed=false;h.lastTurn=now;
        h.at=now+Math.round(h.interval*.55);
      }
      h.hp+=gain;
    }
    function damage(key,n){
      if(key==='boss'){
        // Every ordinary source shares this floor, including counters,
        // damage to all foes, skipped spells and All Eight.
        enemy=max(phase===2?1:0,enemy-n);
        if(phase===2&&enemy===1)regainAt=time+2;
      }
      else if(adds[key]){
        adds[key]=max(0,adds[key]-n);
        if(!adds[key]){
          if(key==='typesetter')fee=0;
          coins=min(120,coins+20);
          if(target===key)target='boss';
        }
      }
    }
    function resolve(s){
      const q=s.threat;
      s.resolved=true;
      if(demo)return;
      const before=enemy;
      if(!s.enemy){
        for(const h of heroes)if(s.recovery[h.id])mend(h,s.recovery[h.id]);
        if(!s.guard&&s.hit){
          for(const key of s.splash?foes():[s.target]){
            damage(key,s.hit);
            if(key!=='boss'&&!alive(key))(s.defeated??=[]).push(key);
          }
        }
      }else{
        s.hits={};
        for(const h of heroes){
          if(!h.hp||q.victims&&!q.victims.includes(h.id))continue;
          const lost=incomingLoss(h,q,s);
          h.hp-=lost;s.hits[h.id]=lost;
          if(!h.hp){h.delayed=false;delete h.ailment;}
          if(h.hp&&!s.guard&&!s.shield&&!(conditions[q.key]&&h.accessory==='ribbon')){
            if(conditions[q.key])h.ailment=q.key;
            if(q.delay&&h.accessory!=='ribbon'){h.at+=32;h.delayed=true;}
            if(q.drain)h.mp=max(0,h.mp-3);
          }
        }
        if(s.guard)damage(s.target,s.hit);
        else{
          if(q.tax)bond=max(0,bond-1);
          if(q.steal)coins-=q.steal;
          if(adds.typesetter&&(q.key==='paywall'||q.key==='academic'))fee=20;
        }
        if(q.key in strength)adds[q.key]=strength[q.key];
        if(q.key==='necromancy')adds.gurion=strength.gurion;
        if(q.key==='chains'||q.key==='paywall'){
          // A counter breaks the binding on a summoned suit of armour.
          const id=q.key==='chains'?'bailiff':'typesetter';
          if(s.guard&&adds[id]){
            damage(id,adds[id]);
            s.note='Binding broken · Counter −'+s.hit+' HP';
          }
        }
        if(q.key==='samson')dismiss();
      }
      if(phase===2&&enemy===1&&(s.enemy?s.guard:!s.guard)&&
          (s.target==='boss'||s.splash)&&s.hit){
        if(s.target==='boss')s.hit=before-enemy;
        s.note='Netanyahu · 1 HP left';
      }
      menu();
    }
    function invocationSeconds(q){
      if(reduced)return .5;
      if(q.kind)return 1.05;
      return demo||!seen.has(q.key)?FarmSixInvocations.duration(q.key)/1000:1.78;
    }
    function step(){
      if(stage!=='action')return;
      const s=shot,q=s.threat;
      const ensemble=s.octet&&!s.enemy;
      const long=demo||!seen.has(q.key);
      const span=s.enemy?invocationSeconds(q):reduced ? .5 : ensemble?4:s.partner?1.19:.88;
      s.p=s.skip?1:clamp((time-s.at)/span);
      if(ensemble&&!s.skip&&!reduced){
        while(s.played<8&&s.p>=s.played/12){
          const id=s.octet[s.played++];
          fx(...FarmSixCollege.finalNote(id,recordingBooks?.[id]));
        }
      }
      if(s.enemy&&s.guard&&q.heavy){
        // The window is generous even on a repeat. Reduced motion uses
        // the same bonus without asking for a precisely timed second tap.
        s.open=.78-min(.44,1.35/span);
        if(reduced&&!s.answered){s.answered=true;s.hit+=24;s.note='Counter −'+s.hit+' HP · Party −'+s.lost+' HP';}
        showBeat();
      }
      if(s.enemy&&!s.skip&&!reduced&&!q.kind&&q.key!=='mowing'){
        // A generic wind-up would cut the footsteps or the call short.
        const scored=long&&FarmSixInvocations.cues?.(s,fx);
        if(!scored&&!(long&&q.key==='samson')){
          if(s.p>=.24&&!s.wind){s.wind=true;fx('invocation',q.key,0);}
          if(s.p>=.57&&!s.chord){s.chord=true;fx('invocation',q.key,1);}
        }
      }
      if(s.p>=(s.enemy&&q.kind ? .65 : s.enemy||ensemble ? .78 : .54)&&!s.resolved){
        if(ensemble&&!s.skip)fx('octet-hit');
        if(s.enemy&&!s.skip){
          if(!q.kind&&q.key!=='mowing')fx('invocation',q.key,2);
          if(s.guard||s.shield)fx('guard');else if(q.kind)fx('hurt');
        }
        resolve(s);
      }
      if(!demo){
        const fraction=s.enemy ? .5+s.p*.5 : s.p*.5;
        deck.gauges(panel,heroes,now+(nextAt()-now)*fraction);
      }
      if(s.p<1)return;
      if(demo){shot=null;show('preview');return;}
      // Dropping the caster during the player's attack interrupts the
      // announced spell. Nobody else takes his place mid-turn.
      const firstStand=phase===2&&enemy===1&&!giftReady;
      if(!s.enemy&&enemy&&alive(q.caster)&&!firstStand){
        // A strike or splash can take Epstein out before the reply.
        s.lost=s.guard?2:q.damage-(adds.bailiff?0:q.bonus)+(s.mirror?10:0);
        if(s.shield)s.lost=Math.ceil(s.lost*.36);
        if(s.weaken)s.lost=Math.ceil(s.lost*.65);
        hearAttack(q);delete s.octet;s.skip=false;
        if(q.kind)fx(q.kind==='physical'?'hit':q.kind==='magic'?'cast':'warp');
        s.p=0;s.open=1;s.at=time;s.resolved=false;s.enemy=true;
        s.note=(s.guard&&s.hit?'Counter · −'+s.hit+' HP':q.name)+(s.mirror&&!s.guard?' · Repeated':'')+
          (q.victims?' → '+q.victims.map(id=>compact(names[id])).join(' + '):' · All')+
          (q.key==='samson'&&!s.guard?' −75% HP':' −'+s.lost+' HP')+(!s.guard&&q.steal?' · −'+q.steal+' G':'');
        menu();return;
      }
      if(s.enemy)seen.add(q.key);
      turn++;rounds++;shot=null;
      if(!hp()){fx('lose');show('lost');return;}
      now=nextAt();line=standing().slice(0,7);
      if(!enemy)flipTape();
      else combat();
    }
    function flipTape(){
      phase=2;rounds=0;previous=null;enemy=hpFor(phase);target='boss';seen.clear();
      for(const u of heroes){delete u.ailment;mend(u,gainHP(u,32));}
      line=standing().slice(0,7);
      dismiss();
      breakAt=time;
      heading('Netanyahu','II  ·  Call waiting');fx('warp');show('offer');
    }
    function input(key){
      if(closed||paused)return false;
      if(key==='back'){
        if(mode==='main'||stage!=='choice')return false;
        mode='main';fx('click');menu();return true;
      }
      if((stage==='memory'||stage==='giftTalk'||stage==='gift'||stage==='celebration')&&buttons[0]?.disabled)return true;
      if(stage==='action'&&key==='ok'&&(shot?.enemy||shot?.octet)&&shot.p>.08){
        if(timingButton&&!shot.resolved)answerBeat();else skipShot();
        return true;
      }
      if(!buttons.length||stage==='action')return true;
      if(key==='ok')buttons[cursor].click();
      else if(['left','right','up','down'].includes(key)){
        const columns=stage==='choice'?(buttons.length>6?4:3):1;
        let delta=key==='left'?-1:key==='right'?1:key==='up'?-columns:columns;
        do{
          cursor=(cursor+delta+buttons.length)%buttons.length;
          delta=Math.sign(delta);
        }while(buttons[cursor].disabled);
        fx('click');buttons[cursor].focus();focus();
      }
      return true;
    }

    const ailments=()=>Object.fromEntries(heroes.filter(h=>h.ailment).map(h=>[h.id,h.ailment]));
    function render(){
      if(stage==='won'&&ending){
        // The photograph is painted on the cartridge, underneath the
        // separate full-resolution battle canvas.
        stageArt?.stop();stageArt=null;return ending.draw(d,time);
      }
      const s=stage==='action'?shot:
        stage==='preview'&&preview==='octet'?{...band(),p:.74}:
        stage==='preview'&&reduced?{enemy:true,threat:forecast(),p:.6}:null;
      const fall=stage==='won'?1:0;
      const elapsed=age();
      const frame=duration=>({age:elapsed,t:elapsed,p:clamp(elapsed/duration),duration,still:reduced,preview:demo});
      const [id,lineText]=dialogue[talkIndex];
      const memory=stage==='memory'?frame(2.5):null;
      const giftTalk=stage==='giftTalk'?{id,name:names[id]||'',line:reaction()&&!replied?'…':lineText,index:talkIndex,
        reaction:reaction()?{breath:elapsed-sighAt,speech:elapsed-answerAt}:null,
        party:company,portrait,drawHero,age:elapsed,still:reduced,post:dialogue===closing}:null;
      const gift=stage==='gift'?{...frame(giftSeconds),caster:'yhwh',drawHero,party:company}:null;
      const celebration=stage==='celebration'?{...frame(partySeconds()),party:audience,drawHero,portrait,getLook}:null;
      const actors=cast?[cast.friend,cast.id,...team.filter(id=>id!==cast.friend&&id!==cast.id).slice(0,5)]:
        line.map(h=>h.id);
      // The active pair stands in the middle of the row. The next friends
      // step in from alternate sides, with no duplicate party members.
      const order=actors.length===7?[5,3,1,0,2,4,6]:actors.map((_,i)=>i);
      const spell=s?.enemy&&s.threat;
      const gurionLine=spell&&(spell.key==='necromancy'||spell.key==='objection')?spell.line:
        adds.gurion&&stage==='choice'&&!seen.has('objection')?(phase===1?'What the hell am I doing here?':'Who the hell are you?'):'';
      const title=cast?names[cast.id]+(stage==='reply'?'  ·  Live':'  ·  Line nine'):
        stage==='offer'?'Call waiting   ·   Line nine':stage==='lost'?'No answer':fall?'Still here':
        complete()?'All Eight  ·  '+(bond>=3?'Ready':'Build 3 Bond'):
        fee?'Double · '+(coins>=fee?'20 G fee':'−32 damage')+' this turn':
        names[lead(0)]+'  ·  '+line[0].mp+' MP    /    '+heroes.reduce((count,h)=>count+Number(h.hp>0),0)+' standing';
      stageArt.arena(d,{time,memory,giftTalk,gift,celebration,late:phase===2,power:!reduced&&s?.enemy?sin(PI*(s.p||0)):0,
        ascend:stage==='offer'&&!reduced?clamp((time-breakAt-1.52)/3.25):1,
        replyAge:reduced?Infinity:time-replyAt,
        flip:stage==='offer'&&!reduced?clamp((time-breakAt)/2.2):1,fall,shot:s,actors:order.map(i=>actors[i]),attacker:gift?'yhwh':actors[0],ally:s?.partner||actors[1],
        cast,hp:enemy,total:hpFor(phase),title,stage,adds,gurionLine,ailments:ailments(),coins,portrait,enemyBars:rack.isConnected,
        down:line.filter(h=>!h.hp).map(h=>h.id),target,targetName:targets[target],targetHP:alive(target),targetMax:strength[target]||hpFor(phase)});
    }
    function stopTrack(){
      if(track)score?.coda?.(null);
      track='';
    }
    function syncTrack(){
      const mowing=stage==='action'&&shot.enemy&&shot.threat.key==='mowing'&&!shot.skip;
      const sigh=reaction()&&age()>=sighAt&&age()<answerAt;
      const key=stage==='gift'?'gift':stage==='celebration'?'celebrate':mowing?'mowing':sigh?'sigh':'';
      if(key!==track)stopTrack();
      track=key;
      if(track){
        const duration=mowing?invocationSeconds(shot.threat):stage==='gift'?giftSeconds:sigh?sighSpan:partySeconds();
        score?.coda?.(track,mowing?time-shot.at:sigh?age()-sighAt:age(),!paused,duration);
      }
    }
    function advanceFilm(skip=false){
      if(stage==='giftTalk'){
        if(reaction()&&!replied&&age()>=answerAt){
          replied=true;
          panel.querySelector('.sf-transcript').textContent=names.yhwh+' · '+answer[1];
          rememberLine?.(names.yhwh,answer[1]);
        }
        if(buttons[0].disabled&&age()>=dialogue[talkIndex][2]){
          for(const b of buttons)b.disabled=false;
        }
        return;
      }
      if(stage==='memory'){
        if(age()>=2.5)buttons[0].disabled=false;
        return;
      }
      if(stage!=='gift'&&stage!=='celebration')return;
      if(age()>=.5)buttons[0].disabled=false;
      if(stage==='gift'){
        if(!demo&&(skip||age()>=giftImpact)&&enemy){
          enemy=0;dismiss();served.add('yhwh');remember();
          panel.dataset.finished='';
        }
        if(!skip&&age()<giftSeconds)return;
        stopTrack();speakGift(0,closing);
      }else if(skip||age()>=partySeconds()){
        stopTrack();
        if(demo){heading('YHWH',giftName);show('preview');}
        else{heading('Wilmington','6:00 PM');show('won');fx('six-o-clock');}
      }
    }
    function draw(ctx,now,play=true){
      if(closed)return;
      const dt=last==null?0:min(.25,max(0,now-last));last=now;
      const halt=!play||document.hidden;
      if(halt&&!paused)fx('invocation',null);
      paused=halt;
      if(!halt){
        time+=dt;step();
        advanceFilm();
        if(stage==='choice'&&canGive()&&enemy<weakLimit&&time>=regainAt){
          enemy++;regainAt=time+2;enemyBars();remember();
        }
      }
      syncTrack();render();
    }
    function stop(){closed=true;stopTrack();fx('invocation',null);stageArt?.stop();rack.remove();panel.remove();}
    heading('Netanyahu','I  ·  The other Friday');
    if(preview==='gift'){demo=true;watch();}
    else if(preview==='octet'){
      demo=true;heading('The party','All Eight');watch();
    }else if(indexOf(preview)!==-1){
      demo=true;rounds=indexOf(preview);heading('Invocations',forecast().name);watch();
    }else if(playback)flipTape();
    else if(valid(resume)&&(!['copy','loop','reply'].includes(resume.stage)||calls[resume.saved])&&
      (resume.v===1||resume.heroes.some(h=>h.hp&&team.includes(h.id))))restore(resume);
    else show('choice');
    return {draw,input,tap,stop,skipShot,snapshot:()=>boundary,inspect:()=>({phase,stage,mode,hp:hp(),enemy,bond,turn,served:[...served],
      target,snacks,giftReady,canGive:canGive(),heroes:heroes.map(h=>({...h})),line:line.map(h=>h.id),now,
      coins,fee,adds:{...adds},ailments:ailments(),saved,played,missing:cast?.id,
      threat:stage==='action'?shot.threat:forecast(),last:previous,lead:lead(0)})};
  }
  return {start,previews,member,valid,giftSeconds};
})();
