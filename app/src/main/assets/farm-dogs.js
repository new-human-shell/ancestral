/* The date of a farm arrival is the first day of a permanent stay.
   YYYYMMDD on the ordinary calendar. All exact dog dates here are estimates.
   To correct one, edit just the two numbers on that dog's row. No save ever
   stores a death flag. Both walking back in time and moving a date work.
   References: https://history.dog/wiki/ and https://history.dog/api/wiki
   The Great War, Operation Retriever and the garden in 1973 are dates on
   family stories and plates, not birth records. Those scenes stay playable. */
'use strict';
window.FarmDogs=(()=>{
  const pasture='briar-pasture';
  // key          born    first day at Grandma's     home             clue
  const rows=[
    ['rex',      19730312,19871017,'briarwood','Rex at the door and his friend Katie'],
    ['katie',    19741020,19890616,'briarwood','The corgi in Rex’s entry'],
    ['petie',    19920403,20100314,'briarwood','Early 1990s to around 2010'],
    ['roxy',     20010713,20160713,'neighbor-scott','Scott and Sheila’s Wilmington house'],
    ['mickey',   19950826,19990909,'briarwood','The second sitting, died young'],
    ['charles',  19960322,19990517,'briarwood','The third sitting, died young'],
    ['piper',    19960714,20101022,'briarwood','Mickey’s correspondent'],
    ['oscar',    19971002,20110806,'oakhurst','A print in the woods'],
    ['whiskers', 19980212,20111205,'briarwood','The fourth sitting, Yogi’s brother'],
    ['yogi',     19980212,20130615,'briarwood','The fourth sitting, Whiskers’ brother'],
    ['buddy',    19980408,20120120,'briarwood','Operation Retriever with both brothers'],
    ['jack',     19981103,20140520,'briarwood','The fifth sitting, 1998'],
    ['peter',    19950411,20130411,'beijing','The first eighteen years in Beijing'],
    ['simba',    20120201,20310513,'hyderabad','Born about February, joined the family in March 2012'],
    ['dipper',   20190318,20320809,'neighborhood','The morning walk'],
    ['archie',   20210215,20360602,'briarwood','The sixth sitting, 2023']
  ];
  const records=Object.fromEntries(rows.map(([key,born,arrived,home,clue])=>[key,
    {key,name:key[0].toUpperCase()+key.slice(1),born,arrived,home,clue,
      joined:key==='simba'?20120301:born,estimated:true}]));
  function day(t=FarmDay.time()){
    if(Number.isInteger(t))return t;
    return (t.year+FarmYears.age()-3)*10000+(t.month+1)*100+t.day;
  }
  function location(key,t){
    const row=records[key],n=day(t);
    if(!row||n<row.joined)return null;
    return n<row.arrived?row.home:pasture;
  }
  const alive=(key,t)=>!!records[key]&&location(key,t)===records[key].home;
  function age(key,t){
    const row=records[key];
    if(!row)return null;
    return Math.max(0,Math.floor((Math.min(day(t),row.arrived)-row.born)/10000));
  }
  const arrivals=t=>Object.values(records).filter(d=>location(d.key,t)===pasture).sort((a,b)=>a.arrived-b.arrived);
  const breeds={peter:'scottish-terrier',simba:'pomeranian',dipper:'golden-retriever',buddy:'golden-retriever',katie:'corgi'};
  function actor(key,t){
    const {name,arrived}=records[key],years=age(key,t),farm=day(t)>=arrived;
    return {id:'past:'+key,name,placeDog:key,age:years,pet:{species:'dog',breed:breeds[key]||'jack-russell'},
      dogStage:farm?'farm':years<1?'puppy':years>=10?'senior':'grown'};
  }
  function locals(id,t){
    const waiting=id===pasture?arrivals(t):Object.values(records).filter(d=>location(d.key,t)===id);
    return waiting.map(d=>({...actor(d.key,t),briar:id===pasture?'pasture':'yard-visit'}));
  }

  // Keep the gait atlas and feet anchor. Warm brown for Simba, dark charcoal
  // and an eyebrow fringe for Peter. Age changes the muzzle, not the breed.
  const frames=new Map();
  function frame(person,face,pose=0){
    const {placeDog:key,dogStage:stage}=person,tag=[key,stage,face,pose].join('.');
    if(frames.has(tag))return frames.get(tag);
    const base=PetArt.frame(person,face,pose);
    if(!base)return null;
    const canvas=document.createElement('canvas');canvas.width=24;canvas.height=32;
    const d=canvas.getContext('2d');
    d.imageSmoothingEnabled=false;d.drawImage(base,0,0);
    const side=face==='left'||face==='right',up=face==='up';
    if(key==='peter'||key==='simba'){
      // Tint the opaque pixels in place. The local WebView cannot read back
      // a spritesheet loaded from a separate file URL.
      d.save();d.globalCompositeOperation='source-atop';
      d.fillStyle=key==='peter'?'#171725c8':'#692e187c';
      d.fillRect(0,0,24,32);d.restore();
    }
    FarmPlacesArt.markings(d,key,face,pose);
    d.save();
    if(face==='left'){d.translate(24,0);d.scale(-1,1);}
    d.translate(0,pose===1||pose===3?-1:0);
    const {rect:r,poly:f}=FarmArt.brush(d);
    if(['peter','rex','katie'].includes(key)){
      const dark=key==='peter',coat=dark?'#34333e':'#cb7b3e',edge=dark?'#1b1b29':'#703d2d';
      const x=side?15:12;
      for(const i of [-1,1]){
        const a=x+i*4;
        f([[a-3,18],[a+i*2,11],[a+3,18]],edge);
        f([[a-2,18],[a+i,13],[a+2,18]],coat);
      }
      if(dark&&!up){
        for(const a of side?[17]:[8,14]){
          r(a-1,17,4,1,'#aaa69f');r(a,19,2,2,'#0c0b17');r(a,19,1,1,'#ffe2b7');
        }
        const snout=side?17:9;
        r(snout,21,6,5,'#686575');r(snout+1,25,1,2,'#8c8994');r(snout+4,25,1,2,'#8c8994');
        r(snout+(side?3:2),21,3,2,'#16131c');
      }
      if(key==='katie'){r(side?9:8,25,6,2,'#446e8e');r(side?5:7,24,4,3,coat);}
    }
    if(key==='simba'&&!up){
      for(const x of side?[17]:[8,15]){r(x,18,2,2,'#311d19');r(x,18,1,1,'#fffeda');}
      r(side?17:10,21,5,3,'#f1bd73');r(side?20:11,21,2,2,'#472920');
    }
    if(stage==='senior'&&!up){
      const x=side?16:9;
      r(x,22,2,2,'#ded0b7');r(x+4,22,2,2,'#eee4cd');r(x+1,24,4,1,'#ccc0ac');
    }
    d.restore();
    if(stage==='puppy'||key==='simba'||key==='katie'){
      const w=stage==='puppy'?16:key==='simba'?20:24,h=stage==='puppy'?22:27;
      const small=document.createElement('canvas');small.width=24;small.height=32;
      const g=small.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(canvas,(24-w)/2,32-h,w,h);
      frames.set(tag,small);return small;
    }
    frames.set(tag,canvas);return canvas;
  }

  // A little Dutch door by the albums and the same green gate by the barn.
  function attach(id,map){
    if(id!=='grandma'&&id!=='briarwood'&&id!=='oakhurst')return map;
    const inside=id==='grandma',x=inside?122:40,y=inside?84:id==='oakhurst'?197:221;
    const door=document.createElement('canvas');door.width=34;door.height=43;
    const {box,sign,line,f,r}=FarmPlacesArt.kit(door);
    const edge='#522e34',gold='#ffdb74',green='#2c765c';
    if(inside){
      box(5,6,24,36,'#a3d7e6',edge,gold);
      r(7,20,20,18,'#91ba54');r(16,8,2,13,edge);r(6,15,22,1,edge);
    }else f([[0,11],[17,0],[33,11]],edge);
    for(let k=0;k<4;k++)box(5+6*k,21,6,20,green,edge,gold);
    line(6,37,25,24,'#82b963',2);r(22,31,3,3,gold);sign(17,5,'DOGS',green);
    const paint=map.paint;
    map.paint=(d,...args)=>{paint(d,...args);d.drawImage(door,x-17,y-42);};
    map.blocks.push({key:pasture,x:x-11,y:y-9,w:22,h:9});
    map.targets.push({kind:'portal',id:pasture,to:pasture,label:'Grandma’s pasture',x,y:y+5,dir:'up',
      arrival:{x,y:y+17},hitbox:{x:x-15,y:y-39,w:30,h:40}});
    return map;
  }
  const bowlDay=()=>FarmLife.get('pastureSupper',null);
  function make(t){
    const floor=document.createElement('canvas'),w=floor.width=424,h=floor.height=291;
    const {meadow,sign,stamp,line,box,flowers,lane,r,e,f}=FarmPlacesArt.kit(floor);
    const ink='#4f313a',red='#ad4145',cream='#fff2b5',green='#286357';
    meadow(45,t.night);
    for(let x=10;x<w;x+=42){stamp('fence',x,81);if(Math.abs(x-212)>36)stamp('fence',x,h-2);}
    lane(211,h,211,85,12);lane(210,186,423,185,10);
    for(let i=0;i<3;i++){
      const x=43+88*i;
      box(x-22,52,44,32,'#ce6f43',ink,cream);
      for(let j=0;j<4;j++)r(x-21,57+6*j,42,1,'#a75138');
      f([[x-28,55],[x,32],[x+28,55]],ink);
      f([[x-24,53],[x,35],[x+24,53]],red);
      r(x-22,52,45,2,'#f08c52');
      e(x,70,9,9,ink);r(x-9,70,19,15,ink);
      box(x+10,78,13,6,'#499ea2',ink,cream);
    }
    for(let x=15;x<400;x+=66){flowers(x,92,6);flowers(x+10,262,5);}
    for(const x of [13,411])for(const y of [140,237])stamp('tree',x,y,1);
    box(271,48,5,40,ink);box(299,48,5,40,ink);box(269,47,37,5,'#bc8042',ink,cream);
    r(286,52,2,9,ink);e(287,65,7,8,'#b46833');e(286,65,5,6,'#efb540');
    box(278,68,18,4,'#f7c743',ink,cream);r(286,72,3,3,ink);
    sign(287,79,'SUPPER',red);
    box(340,51,56,35,'#986142',ink,cream);
    box(344,56,48,22,'#f9d98c',ink);line(367,56,367,77,ink);
    for(let j=0;j<4;j++)for(const x of [348,372])r(x,60+j*4,13+j%3,1,'#a36140');
    sign(368,74,'ROLL CALL',green);
    sign(212,266,'GRANDMA',green);sign(393,179,'BRIARWOOD',green);
    const targets=[
      {kind:'portal',id:'exit',label:'Grandma’s kitchen',to:'grandma',dir:'down',x:212,y:271,
        arrival:{x:212,y:253},hitbox:{x:189,y:260,w:48,h:30}},
      {kind:'portal',id:'barn-road',label:'Briarwood Farm',to:'briarwood',dir:'right',x:401,y:185,
        arrival:{x:377,y:185},hitbox:{x:369,y:172,w:51,h:29}},
      {kind:'look',id:'supper',briar:'pasture',label:'Supper bell',x:287,y:94,hitbox:{x:268,y:47,w:38,h:48}},
      {kind:'look',id:'arrivals',briar:'pasture',label:'Grandma’s book',x:368,y:94,hitbox:{x:340,y:50,w:56,h:42}}
    ];
    const seats=[];
    for(const y of [117,157,202,244])for(const x of [62,153,267,352]){
      const path=[{x,y},{x:x+25,y:y+8},{x:x-20,y:y-9},{x,y:y+6}];
      seats.push({x,y,path});
    }
    const count=arrivals(t).length;
    function paint(d,p,clock,now,sprites){
      d.drawImage(floor,0,0);
      const fed=bowlDay()===day(now);
      for(let i=0;i<count;i++){
        const {x,y}=seats[i],color=['#428da5','#cb5341','#db9f2f'][i%3];
        p.ellipse(x+20,y+8,7,2,'#44312466');
        p.rect(x+15,y+4,11,5,ink);p.rect(x+16,y+5,9,3,color);
        if(fed){p.rect(x+17,y+3,6,2,'#9d5032');p.rect(x+20,y+2,3,2,cream);}
      }
      if(now.night)sprites.push({y:h+1,draw:()=>{
        p.rect(0,0,w,h,'#22224d55');
        for(let i=0;i<18;i++)p.rect(17+i*22+Math.sin(clock+i)*5,125+i*37%120+Math.sin(i+clock*2)*4,2,2,'#ffe975');
      }});
    }
    return {name:'Grandma’s pasture · Waxhaw',w,h,bounds:{x:9,y:86,w:w-18,h:h-96},blocks:[],targets,seats,
      spots:{},spawn:targets[0].arrival,paint};
  }

  // Nobody gets a gravestone here. The book is a list of arrivals.
  const lines={
    petie:'One end of a very long stick comes through the gate. Petie follows.',
    charles:'Charlie inspects your sleeve through his round glasses. Grandma has a picture of those glasses resting on his diary.',
    mickey:'Mickey drops a folded letter at your feet. There’s a green paw print on it. In Grandma’s photograph he’s guarding the very same envelope.',
    piper:'Piper noses your pocket. She’s waiting for a letter from Mickey. Grandma kept a picture of the day Piper sent hers.',
    yogi:'He checks for his brother and takes the sunny side of the path.',
    whiskers:'Two short barks. Yogi turns around before the third.',
    buddy:'One paw on your shoe. The other is holding a very wet tennis ball.',
    jack:'He trots confidently past your knees, then stops and waits for directions.',
    archie:'A chewed pencil. A scrap of paper. A drawing of a man holding a chewed pencil.',
    oscar:'You say his name. He looks over his shoulder, just to be certain.',
    roxy:'You open the gate. She goes over the fence anyway.',
    rex:'Both ears go straight up. Somebody has gone into the kitchen.',
    katie:'Her back end wiggles all the way to the front.',
    dipper:'You take one step. He takes one step. You stop. He sits on your foot.',
    peter:'He trots up and leans his little black shoulder against your ankle.',
    simba:'A small brown cloud sits very straight. You check both pockets for biscotti.'
  };
  function meet(person,t){
    const {page,canvas,motion}=FarmElsewhere.ui,key=person.placeDog,row=records[key];
    const hello=()=>meet(person,t);
    const show=(line,actions,play=false)=>{
      const root=page(row.name,line,actions,canvas(row.name+' in the grass',145,61));
      const art=FarmPlacesArt.kit(root.querySelector('canvas'));
      art.meadow(12,t.night);art.flowers(6,51,6);art.flowers(113,53,6);
      const ground=document.createElement('canvas');ground.width=145;ground.height=61;
      ground.getContext('2d').drawImage(art.d.canvas,0,0);
      motion(root,secs=>{
        art.d.drawImage(ground,0,0);
        const u=play?Math.min(1,secs/4):0;
        const x=play?32+Math.round(77*Math.sin(Math.PI*u)):72;
        const face=!play||u===1?'down':u<.5?'right':'left';
        const image=frame(person,face,play&&u<1?Math.floor(secs*9)%4:0);
        if(image)art.d.drawImage(image,x-24,55-62,48,64);
        if(play){
          const bx=u<.5?37+90*Math.min(1,u*3):x-16,by=u<.5?49-28*Math.sin(Math.PI*Math.min(1,u*3)):41;
          art.e(bx,by,4,4,'#873f37');art.e(bx,by-1,3,3,'#ffb838');
        }
      });
    };
    const fetch=()=>{
      FarmLife.event('pasture-'+key,row.name+' brought the ball back.');
      show(row.name+' drops the ball at your feet and waits for another throw.',[['Throw it again',fetch],['Put the ball away',hello]],true);
    };
    const waiting=key==='whiskers'&&location('yogi',t)!==location(key,t);
    show(waiting?'Two short barks. He listens at the gate for an answer.':lines[key],
      [['Throw a ball',fetch],...(FarmBriar.hasPhoto(key)?[['Open the old photograph',()=>FarmBriar.photograph(key,hello)]]:[])]);
  }
  function use(target,t){
    const {page}=FarmElsewhere.ui,here=arrivals(t);
    if(target.id==='supper'){
      if(!here.length)return page('Supper bell','Somewhere in the house a spoon is tapping against a bowl.');
      if(bowlDay()===day(t))return page('Supper bell','Every bowl is full. Somebody is already asking for seconds.');
      return page('Supper bell','Grandma has put out '+here.length+(here.length===1?' bowl.':' bowls.'),[
        ['Ring the bell',()=>{
          FarmLife.set('pastureSupper',day(t));
          FarmLife.event('pasture-supper','I helped Grandma feed the dogs.');
          page('Supper','For a second you can hear every tag in the meadow. Then just the sound of eating.');
        }]
      ]);
    }
    if(!here.length)return page('Grandma’s book','On the first page, in pencil, “Leave the gate open.”');
    const turn=i=>{
      const sheet=here.slice(i,i+3),title=i?'Earlier pages':'Grandma’s book';
      const lines=sheet.map(d=>d.name+'   ·   '+Math.floor(d.arrived/10000)).join('\n');
      const root=page(title,lines,[
        ...(i+3<here.length?[['Turn the page',()=>turn(i+3)]]:[]),
        ...(i>0?[['Go back',()=>turn(i-3)]]:[])
      ],'<p>“They came to live with me.”</p>');
      const copy=root.querySelector('p:nth-of-type(2)');if(copy)copy.style.whiteSpace='pre-line';
    };
    here.reverse();turn(0);
  }
  return {pasture,records,day,age,location,alive,arrivals,actor,locals,frame,attach,make,meet,use};
})();
