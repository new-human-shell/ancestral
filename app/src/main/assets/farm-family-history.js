/* The same civil dates drive the cast, the signs and the dogs. Never copy a
   historical role to a player's contact list. Moving house is reversible. */
'use strict';
window.FarmFamilyHistory=(()=>{
  function toggle(){FarmLife.set('oldCalendar',!FarmLife.get('oldCalendar',false));}
  function yearLabels(t){
    const year=t.year+FarmYears.age()-3;
    // The eclipse starts year zero. Every subsequent P.A. year starts on January 1.
    let n=year-2017;
    if(n<=0&&(t.month<7||t.month===7&&t.day<21))n--;
    const hex=Math.abs(n).toString(16).toUpperCase().padStart(2,'0');
    return {old:String(year),'P.A.':'0x'+hex+' '+(n<0?'B.A.':'P.A.')};
  }
  function counter(el,t){
    const labels=yearLabels(t),old=FarmLife.get('oldCalendar',false);
    const label=labels[old?'old':'P.A.'];
    if(el.dataset.year!==label){
      el.dataset.year=label;
      el.textContent=label;
      if(old){
        const detail=document.createElement('small');
        detail.textContent='(old calendar)';el.appendChild(detail);
      }
      el.title='Show the year as '+labels[old?'P.A.':'old'];
      el.setAttribute('aria-label',label+'. '+el.title);
      el.setAttribute('aria-pressed',String(old));
    }
    el.toggleAttribute('data-away',t.preview||FarmYears.age()!==3);
  }
  // The parents' ages, the early moves and the edges of the trips are
  // approximations. Store ranges as inclusive local dates, not UTC times.
  const visits=[
    [20230916,20230930,'london'],[20231020,20231118,'london'],[20240220,20240304,'paris']
  ];
  const birth={mei:19950411,ramya:20010522};
  const age=(key,n)=>Math.floor((n-birth[key])/10000);
  function residence(key,t,n=FarmDogs.day(t)){
    const m=t.minutes;
    if(!Object.hasOwn(birth,key))return '';
    if(n<birth[key])return null;
    if(key==='mei'){
      const years=age(key,n);
      if(years<18)return 'beijing-home';
      if(years<20)return FarmMonterey.where(t,n);
      if(n<20210101)return 'santabarbara';
    }
    if(key==='ramya'){
      if(n<20040522)return 'newyork-home';
      if(n<20190522)return 'hyderabad-home';
      if(n<20220522)return t.weekday&&m>=540&&m<1020?'waterloo-campus':'waterloo-home';
      const trip=visits.find(([from,to])=>n>=from&&n<=to);
      if(trip)return trip[2]+(m<960?'-street':'-river');
      if(n<20240601)return !t.weekday&&m>=540&&m<780?'seattle-street':'seattle-home';
    }
    return '';
  }
  const portraits={
    father:['梅松林','Male',1964,2,'#e7ac81',2,'#347186',3],
    mother:['钟立民','Female',1967,6,'#edb583',9,'#b74254',0],
    satish:['Satish','Male',1969,8,'#c17f59',2,'#538fb5',2],
    roopa:['Roopa','Female',1973,11,'#cf906b',10,'#be3e67',0],
    uncle:['Uncle','Male',1968,5,'#a76142',1,'#718854',4],
    aunt:['Auntie','Female',1970,9,'#b96d52',8,'#83529b',0],
    cousin:['Cousin','Male',1998,4,'#995d42',5,'#cc7243',0]
  };
  // Invitations and saved game cards capture the old face. Match its original
  // features as well as its name so a player's own edits take precedence.
  const oldNash={skin:'#d69773',faceShape:3,eyes:'#573d2d',eyeShape:10,noseShape:4,
    brows:3,hair:27,hairColor:'#352821',facial:4};
  function refreshLook(name,a){
    if(!a)return a;
    if(name==='Nash'&&a.sex==='Male'&&Object.keys(oldNash).every(k=>a[k]===oldNash[k])){
      const preset=AvatarMaker.namedPreset('nash','Male'),next={...a};
      for(const k of Object.keys(oldNash))next[k]=preset[k];
      return next;
    }
    if(name==='Roopa'&&a.sex==='Female'&&a.skin==='#bd7956'&&a.eyeShape===9&&a.hair===10&&a.detail===5)
      return {...a,skin:portraits.roopa[4]};
    if(name==='Satish'&&a.sex==='Male'&&a.skin==='#af6946'&&a.eyeShape===4&&[2,3].includes(a.hair)&&a.faceShape===5)
      return {...a,skin:portraits.satish[4]};
    return a;
  }
  function relative(key,year,words){
    const [name,sex,born,i,skin,hair,shirtColor,glasses]=portraits[key];
    const age=year-born;
    if(age<0)return null;
    const appearance={...AvatarMaker.preset(i,sex,age>=60?4:3),skin,hair,shirtColor,glasses,
      hat:0,facial:key==='uncle'?2:0,eyes:'#312125',glassesColor:'#312435',
      hairColor:age>=65?'#ad9e91':age>=55?'#685c59':'#241e28',
      visualAge:age,shirt:sex==='Female'?6:11,pantsColor:'#36334a',detail:key==='roopa'?5:0};
    if(key==='satish')Object.assign(appearance,{stature:'tall',shirt:15,pants:6,eyeShape:4,faceShape:5});
    if(key==='roopa')Object.assign(appearance,{pear:true,shirt:12,pants:0,eyeShape:9,pantsColor:'#214962'});
    if(key==='father')Object.assign(appearance,{shirt:14,hairColor:age>=58?'#918887':'#231f2c'});
    if(key==='mother')Object.assign(appearance,{shirt:8,hair:age>=50?7:9,hairColor:age>=55?'#7d6968':'#2d202b'});
    return {id:'history:'+key,historyId:key,name,age,sex,appearance,historyLine:words};
  }
  function daughter(key,room,n){
    const years=age(key,n),mei=key==='mei';
    const appearance={...AvatarMaker.namedPreset(key),visualAge:years};
    const waterloo=room==='waterloo-campus'||room==='waterloo-home';
    // Keep Ramya's glasses and tied-back hair on both sides of the walk home.
    if(waterloo)Object.assign(appearance,{shirt:6,shirtColor:'#fffdf6',pantsColor:'#20375c'});
    else if(years<13)Object.assign(appearance,{hair:years<3?7:mei?14:10,glasses:0,shirt:4,
      shirtColor:mei?'#de6565':'#e8b445',detail:0});
    else if(years<20)Object.assign(appearance,{hair:mei?8:9,shirtColor:mei?'#467881':'#b3496f'});
    const baby=years===0;
    let line,greeting;
    if(mei){
      if(baby)line='梅玫 · Mei Mei. Peter settles down just close enough for one small hand to touch his ear.';
      else if(years<4)line='小狗！ Peter！';
      else if(years<12)line=['我数过了。 There are eighty steps. Peter does four times as many.','快看！ Peter thinks the kite is a bird.'];
      else if(years<18)line=['我回来了！ Peter can tell it’s me before I even turn the key.','我在复习。 Will you quiz me? Start at the bottom so I can’t guess what comes next.'];
      else line=['In Beijing I could tell which floor I was on by the cooking. Here I keep going up one flight too many.',
        'I’m going to study evolutionary psychology. I want to know how children figure out who to trust.'];
    }else if(baby)line='Ramya came early. Even the smallest cap folds over her eyebrows. Her hand opens, then closes around your fingertip.';
    else if(years<3)line='అమ్మా! Look!';
    else if(years<10)line=['రా! You do the counting. I’ll hide.','నాన్న, one more time! Watch what happens when I press this key.'];
    else if(years<18)line=n>=20120301?['సింబా! If you say “walk” in either language, he hears it.','చూడు! I made the whole screen draw itself with one loop.']:
      'అమ్మా, look. If I put the last instruction first, the whole thing runs backwards.';
    else if(waterloo){
      greeting='I’m studying computer science at the University of Waterloo. '+
        (room==='waterloo-campus'?'Want to try a problem from my lab?':'My uncle lets me stay here. I can walk to class.');
      line=['I walked halfway home before I figured out why the program never stopped. Now I have to walk all the way back.',
        'The geese know the shortest path to class. They stand right in the middle of it.'];
    }else if(n>=20240220&&n<=20240304){
      greeting='Bonjour! We’re in Paris.';
      line=n===20240225?'The Louvre opens in a minute. Pick one room. We can always come back.':
        'The map makes the bridges look interchangeable. I want to cross this one again.';
    }else if(visits.some(([from,to,city])=>city==='london'&&n>=from&&n<=to)){
      greeting=n>=20231020?'Back in London!':'We made it to London!';
      line=n===20231031?'There’s a skeleton on the top deck of the bus. It’s sitting in the very best seat.':
        'I keep looking the wrong way before I cross. Come on, there’s an empty seat upstairs.';
    }else{
      greeting='I work remotely for Aicadium, a startup in San Diego.';
      line=n>=20230801?'I got a new boss in August. We ran out of meeting time arguing about what a word means. I’m still thinking about it.':
        'On the call they can see the sun on my face. That’s the monitor. It’s raining in Seattle.';
    }
    return {id:'history:'+key,historyId:key,name:mei?(years<18?'梅玫 · Mei Mei':'Mei'):'Ramya',
      age:years,sex:'Female',appearance,historyLine:line,salutation:greeting};
  }
  function people(id,t){
    const n=FarmDogs.day(t),year=Math.floor(n/10000),cast=[];
    function add(key,lines){
      const actor=relative(key,year,lines);
      if(actor)cast.push(actor);
    }
    if(id==='beijing-home'&&year>=1988){
      add('father',n<19950411?'把窗户打开吧。 Let some spring air in.':
        n<20130411?'轻一点。 The little black dog can hear the lift from here.':
        '来，坐。 Come and sit by the window. From here you can see all the way to the gate.');
      add('mother',n>=19950411&&n<19960411?'她叫梅玫。 梅花的梅，玫瑰的玫。 Plum blossom, then rose.':
        ['吃饭了吗？ I’ll set another place.','饺子要趁热吃。 The first batch is yours. I’ll wait for the next one.']);
    }
    if(year>=1999&&id===(n<20040522?'newyork-home':'hyderabad-home')){
      add('satish',n>=20010522&&n<20020522?'She’s so small. I can type with one hand. She gets the other one.':
        ['చూడు. I’ll show you how the computer counts. Start by closing both hands. That’s zero.',
         'ఒక నిమిషం. One minute. You can work out the height of that building from its shadow.']);
      add('roopa',n>=20010522&&n<20020522?'నిద్రపో, బంగారం. Sleep, little one. The keyboard can wait.':
        ['రా, తిను. Come eat. I found that bug while I was making the chutney.',
         'అయ్యో! The loop is fine. We just started counting one place too late.']);
    }
    if(id==='hyderabad-home'&&year>=2026&&FarmLife.role==='ramya'&&!FarmYears.future()){
      const lines={
        satish:[
          'Making a living is serious business. I’ve put your invoice on the fridge. There was a gold star left over.',
          'I did the accounts. We can afford two cups of tea. Three, if you’re staying.',
          'I rang your uncle to ask him something. Forty minutes. Never did remember the question.'
        ],
        roopa:[
          'You can’t put a child to bed by pressing a button. I tried. She pressed it back.',
          'I was going to remind you to call your mother. Then I thought, అబ్బా, she’s standing in my kitchen.',
          'You get no points for remembering how somebody takes their tea. Two sugars, still?'
        ]
      };
      for(const p of cast)if(lines[p.historyId]){
        p.salutation='This isn’t a game, Ramya.';
        p.historyLine=lines[p.historyId];
      }
    }
    if(id==='waterloo-home'&&year>=2019)add('uncle','రా! Take the spare key. I’ll leave the hallway light on in case the lab runs late.');
    if(id==='seattle-home'&&year>=2022){
      add('aunt','వచ్చావా? Come in. I put a towel by the door for the rain.');
      add('cousin','కాఫీ? I’ll make some. The grinder is loud so I wait till the meeting ends.');
    }
    for(const key of ['mei','ramya'])if(residence(key,t)===id&&id!=='santabarbara')cast.push(daughter(key,id,n));
    for(const key of ['peter','simba'])if(id===FarmDogs.records[key].home+'-home'&&FarmDogs.alive(key,n)){
      const pet=FarmDogs.actor(key,n);
      const line=key==='peter'?'Peter plants all four feet on the rug. His eyebrows follow your hand.':
        pet.dogStage==='puppy'?'A puff of fur tumbles over one slipper and lands in the other.':
        pet.dogStage==='senior'?'Simba has a white muzzle now. The whole little ball of fluff still spins when he sees the lead.':
        'Simba turns in a fast little circle. You can just make out four feet beneath the fluff.';
      cast.push({...pet,historyId:key,historyLine:line});
    }
    return cast;
  }
  // Jason's family book and the optional directory use the same identities.
  // Re-read the address each time the player opens a page.
  function connections(){
    const relatives=['mother','father','roopa','satish'].map(k=>({id:'history:'+k,name:portraits[k][0]}));
    const dogs=Object.values(FarmDogs.records).map(d=>({id:'dog:'+d.key,name:d.name}));
    return [...relatives,...dogs];
  }
  function find(id,t){
    const day=FarmDogs.day(t);
    if(id.startsWith('dog:')){
      const key=id.slice(4),place=FarmDogs.location(key,t);
      if(!place)return null;
      const door=({hyderabad:'hyderabad-home',beijing:'beijing-home',neighborhood:'neighborhood'})[place]||place;
      return {door,person:FarmDogs.actor(key,t),note:door===FarmDogs.pasture?'At Grandma’s farm':''};
    }
    if(['nash','taylor','hayes'].includes(id)){
      const door='neighbor-nash';
      // The family book keeps the home address even after visiting hours.
      const person=FarmElsewhere.locals(door,{...t,minutes:720}).find(p=>p.neighborKey===id);
      return person?{door,person,note:id==='hayes'?'August 22, 2026':''}:null;
    }
    const key=id.replace(/^history:/,'');
    if(day>=19900101&&day<19970101){
      if(key==='sheila')return null;
      if(['scott','susie','jason'].includes(key))return {door:'neighbor-scott',note:'5005 Pine Street'};
    }
    let door=residence(key,t,day);
    if(door===null)return null;
    if(key==='mother'||key==='father')door='beijing-home';
    if(key==='satish'||key==='roopa')door=day<20040522?'newyork-home':'hyderabad-home';
    if(!door)return;
    if(door==='santabarbara'){
      const where=FarmIV.where('mei',t);
      const lab=FarmCep.roster('cep-room',t).includes('mei');
      return {door:where==='iv-room'?'iv-abrego':where||(lab?'cep-court':'santabarbara'),person:FarmIV.actor(key,t)};
    }
    const person=people(door,t).find(p=>p.historyId===key);
    if(key==='ramya'&&person&&door.startsWith('waterloo-')){
      const where=door==='waterloo-campus'?'Davis Centre':'Uncle’s apartment';
      return {door,person,note:'Computer science student · '+where};
    }
    return person?{door,person}:null;
  }
  const babies=new Map();
  function newborn(p){
    if(babies.has(p.historyId))return babies.get(p.historyId);
    const c=document.createElement('canvas');c.width=24;c.height=32;
    const d=c.getContext('2d'),small=p.historyId==='ramya';
    const r=(x,y,w,h,color)=>{d.fillStyle=color;d.fillRect(x,y,w,h);};
    const edge='#482f3c',cloth=small?'#e3ab45':'#c96770';
    if(small){d.translate(3,8);d.scale(.75,.75);}
    r(8,14,8,17,edge);r(6,16,12,13,edge);r(7,17,10,11,cloth);
    r(9,15,6,15,cloth);r(8,16,8,8,'#fff0ce');r(9,17,6,6,small?'#bd7859':'#f7b785');
    r(10,18,4,1,'#372731');r(10,20,1,1,edge);r(13,20,1,1,edge);
    r(8,23,4,1,'#fff0ce');r(10,24,4,1,'#fff0ce');r(12,25,4,1,'#fff0ce');
    r(8,26,4,1,'#fff0ce');r(9,28,6,1,'#ffdd98');
    babies.set(p.historyId,c);return c;
  }
  return {counter,yearLabels,toggle,refreshLook,people,residence,newborn,age,connections,find};
})();
