// Remembered campuses, open in every year. The rooms share the farm's civil
// clock. The walk through Chemistry and the distances downtown are compressed.
'use strict';
window.FarmCampusNorth=(()=>{
  const art=FarmCampusNorthArt;
  const {scene,show,text,fine,canvas,animate}=FarmPage;
  const ink='#38293c',wood='#793b33',oak='#ba6438',gold='#ffc659',cream='#ffedbf',
    snow='#f3ffff',pine='#1a544d',teal='#297e78',leaf='#6ba74e',navy='#303857',
    slate='#627995',sky='#83c8de',ice='#b4e5eb',red='#cb4846',sand='#d6aa78';
  const away=['Step away',()=>closeModal(),'leave'];
  const faculty={
    jeff:['Jeff Hirst','“What did you need to assume?” Jeff hands you the chalk. He sits back down. He’s quite prepared to wait.',
      ['Erase an assumption','He gives you a minute to try the proof again. “Good. Now see whether you can get that assumption back from the conclusion.”'],
      ['Ask about reverse mathematics','“When you come out of the woods, it’s easy to say which trail you took. Which bit of that trail did you actually need?”'],
      'Under a postcard marked Reverse Mathematics, two names in the margin. Harvey Friedman and Stephen Simpson.'],
    rick:['Richard Klima','Rick lifts a stack of papers off the other chair. “You came just in time. I need somebody to break a tie.”',
      ['What’s up for a vote?','“Which two of the three problems to put on the quiz. You see my difficulty. Everyone voted for the one they’d like me to leave off.”'],
      ['Ask about the NSA','“That was a while ago.” He hands you a clean page and a pen. “You know what I’d love to hear about? The course you’d teach, given the chance.”'],
      'Two books lie spine up. One on algebraic cryptography, one on voting. There’s a ballot tucked in the wrong book.'],
    vicky:['Vicky Klima','Vicky taps out four beats on her desk. “What if this were the first one?” She moves the accent over a beat.',
      ['Tap it back','She taps along with you, then takes her hand away. Your fingers keep going. “There. You made the whole thing sound different.”'],
      ['Draw it','“A circle! Oh, that’s nice.” She turns the page a quarter turn. “Now do you see why I wanted a circle?”'],
      'Somebody’s drawn a clock face with more than twelve divisions. On the next page there’s a tiny piano keyboard.'],
    eric:['Eric Marland','Eric points out a window at the ridge. “I want you to count the trees up there. How long have you got?”',
      ['Ten minutes','He cuts a small square out of an index card. “Hold it up to the window. How many can you see through that?”'],
      ['The whole semester','“In that case, come back in November. It’ll be a little easier to see where one tree ends and the next begins.”'],
      'A little square is missing from the cover of a notebook marked Mathematical Modelling. The first page is a sketch of the ridge.']
  };
  const first=key=>key==='rick'?'Rick':faculty[key][0].split(' ')[0];
  const cardPerson=key=>({name:first(key),cardKey:key,id:'north:'+key,sex:key==='vicky'?'Female':'Male'});
  const stops={ualberta:'University','ualberta-legislature':'Government Centre','ualberta-churchill':'Churchill'};
  // width, height, label, south exit, short label on the path
  const rooms={
    boone:[360,252,'Boone · Appalachian State University','elsewhen','ELSEWHEN'],
    'boone-walker':[346,198,'Walker Hall · Mathematical Sciences','boone','RIVERS ST'],
    'boone-garwood':[278,202,'Garwood Hall · Physics and Astronomy','boone','RIVERS ST'],
    ualberta:[360,252,'Edmonton · University of Alberta','edmonton','FOUNTAIN'],
    'ualberta-cab':[414,254,'Central Academic Building · U of A','ualberta','MAIN QUAD'],
    'ualberta-churchill':[360,252,'Edmonton · Churchill Square','ualberta','UNIVERSITY'],
    'ualberta-legislature':[360,252,'Edmonton · Legislature grounds','ualberta','UNIVERSITY']
  };
  for(const [key,[name]] of Object.entries(faculty))rooms['boone-'+key]=[242,196,name+' · Walker Hall','boone-walker','WALKER'];
  const has=id=>Object.hasOwn(rooms,id);

  // A seasonal sketch, not a live forecast. Re-entering the same day keeps
  // the same weather across downtown, the quad and the station windows.
  function weather(t,boone=false){
    const m=t.month,seed=FarmArt.noise(t.year*12+m,t.day,boone?8:3);
    const mean=(boone?[0,2,6,10,15,19,21,20,17,11,6,2]:[-11,-9,-3,5,11,16,18,17,11,5,-4,-10])[m];
    const cycle=Math.cos((t.minutes-900)*Math.PI/720);
    const temp=Math.round(mean+(seed%15-7)*(mean<1?1.6:.8)+5*cycle);
    const wet=seed%100<(boone?34:mean<1?21:29),ice=wet&&temp<=0;
    const frost=ice||(!boone&&(mean<-3||mean<0&&temp<4));
    const dusk=(boone?1140:1110)-Math.round((boone?80:161)*Math.cos((m+.45)*Math.PI/6));
    const dark=t.minutes>=dusk||t.minutes<1530-dusk;
    return {temp,wet,ice,frost,dark,fall:!frost&&(boone?m===9:m===8||m===9),
      description:temp+'°C · '+(ice?'snow flurries':wet?'rain':dark?'clear night':frost?'bright over snow':'clear sky')};
  }
  function make(id,t){
    const [w,h,name,to,sign]=rooms[id],cx=w/2,boone=id.startsWith('boone');
    const outdoor=Object.hasOwn(stops,id)||id==='boone',c=weather(t,boone);
    const floor=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(floor),{r,e,f,line,box,text:label}=a;
    const targets=[],blocks=[],seats=[];
    const bounds={x:12,y:outdoor?135:58,w:w-24,h:h-(outdoor?145:68)};
    const spawn={x:cx,y:h-51};
    const block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    function point(key,title,x,y,width,height,depth=0,dest){
      const left=x-(width>>1);
      if(depth)block(key,left,y-depth,width,depth);
      const kind=dest?{kind:'portal',to:dest,arrival:{x,y:y+25},dir:'up'}:{kind:'look',northCampus:true,room:id};
      targets.push({...kind,id:key,label:title,x,y:y+6,hitbox:{x:left,y:y-height,w:width,h:height+2}});
    }
    targets.push({kind:'portal',id:'exit',to,dir:'down',label:rooms[to]?.[2]||(boone?'Elsewhen':'The frozen fountain'),
      x:cx,y:h-18,arrival:spawn,hitbox:{x:cx-29,y:h-33,w:58,h:32}});
    function board(x,y,title){
      box(x-34,y-47,68,46,pine,wood,sand);
      box(x-36,y-5,72,5,oak,wood,gold);
      label(x,y-41,title,cream);r(x-26,y-31,53,1,teal);
      for(let i=0;i<25;i++)r(x-25+2*i,y-19+Math.round(7*Math.sin(i/3)),2,2,ice);
      r(x+15,y-7,9,2,snow);
    }
    function notes(x,y){
      box(x-10,y-22,22,14,sand,wood);
      for(const i of [-9,1]){
        r(x+i,y-23,9,13,cream);
        for(let j=0;j<4;j++)r(x+i+1,y-21+j*3,j===3?3:6,1,j?slate:red);
      }
    }
    function bench(x,y){
      e(x,y,23,4,'#31446a48');
      for(const i of [-18,14])box(x+i,y-22,4,22,slate,ink);
      for(const i of [-21,-15,-9])box(x-22,y+i,44,6,oak,wood,c.frost?snow:gold);
    }
    if(outdoor){
      art.outside(a,c,boone);
      if(boone){
        for(const [x,key,tag] of [[108,'walker','MATH'],[252,'garwood','PHYSICS']]){
          art.building(a,x,tag,c,'college');
          point(key,rooms['boone-'+key][2],x,132,126,85,0,'boone-'+key);
        }
        art.tree(a,181,126,c);
        e(289,222,53,24,pine);e(289,221,51,22,c.frost?ice:'#498f9a');
        for(let i=0;i<13;i++)r(260+FarmArt.noise(i,5)%52,208+2*i,8,1,i%3?sky:ice);
        for(const x of [274,301]){
          e(x,221,8,4,wood);e(x,219,7,3,cream);e(x-4,215,4,4,pine);
          r(x-10,216,5,2,gold);r(x-5,214,1,1,snow);
        }
        a.sign(288,230,'DUCK POND',pine);point('pond','The Duck Pond',289,239,101,43,39);
        targets.at(-1).y=193; // Stand on the north bank.
      }else{
        const campus=id==='ualberta',city=id==='ualberta-churchill';
        const key=campus?'cab':city?'city':'dome',title=campus?'CENTRAL ACADEMIC':city?'CITY HALL':'LEGISLATURE';
        art.building(a,166,title,c,campus?'cab':city?'hall':'dome');
        point(key,campus?'Maths, physics & the pedway':city?'City Hall':'The Legislature',166,132,166,108,0,campus?'ualberta-cab':null);
        art.station(a,257,217);point('lrt',stops[id]+' · LRT',257,217,68,48,21);
        art.tree(a,49,138,c);art.tree(a,340,139,c);
        if(campus)a.sign(294,136,'MAIN QUAD',pine);
        else a.sign(294,136,city?'CHURCHILL':'GROUNDS',pine);
      }
      bench(70,216);point('bench',boone?'Rivers Street':'The weather on the bench',70,216,46,26,10);
      a.sign(69,179,boone?'RIVERS ST':'EDMONTON',navy);
      seats.push({x:118,y:178,path:[{x:118,y:178},{x:238,y:178}]});
    }else{
      a.room('#d9b883','#eacfa1');
      if(id==='boone-walker'){
        let x=44;
        for(const [key,[person]] of Object.entries(faculty)){
          const tag=key==='rick'?'R KLIMA':key==='vicky'?'V KLIMA':person.split(' ')[1].toUpperCase();
          box(x-24,10,48,71,wood,ink,sand);box(x-21,14,42,66,oak,ink,gold);
          for(const offset of [-17,2])box(x+offset,47,15,28,wood,ink,oak);
          box(x-16,18,32,23,sky,wood,ice);r(x-9,20,4,18,ice);r(x+15,45,4,4,gold);
          box(x-29,30,58,13,navy,ink,cream);label(x,34,tag,snow);
          point(key,person+'’s office',x,81,59,72,23,'boone-'+key);
          x+=86;
        }
        a.rug(49,113,248,25);a.sign(173,94,'MATHEMATICAL SCIENCES',pine);
        art.shelf(a,22,178);point('preface','A familiar book',46,178,53,56,15);
        a.table(291,176,57);notes(291,168);point('directory','Office directory',291,176,55,33,19);
      }else if(id==='ualberta-cab'){
        // A single continuous floor. Walk east to Cameron, north through
        // Chemistry to the physics atrium without touching an outside door.
        a.rug(21,116,372,27,[pine,teal,gold]);
        board(59,82,'MATHEMATICS');point('math','Mathematical and Statistical Sciences',59,82,68,46,21);
        box(122,11,148,76,navy,ink,sky);
        for(let j=0;j<64;j++)r(124+FarmArt.noise(j,6)%144,16+FarmArt.noise(j,7)%64,1,1,snow);
        let x=135;
        for(const [rad,color] of [[9,gold],[3,sand],[5,sky],[4,red],[8,oak],[6,cream],[4,teal]]){
          const y=33+(x*5)%27;
          line(x,12,x,y,slate);e(x,y,rad+1,rad+1,ink);e(x,y,rad,rad,color);
          if(rad===6){line(x-10,y+4,x+10,y-4,gold,2);}
          x+=20;
        }
        a.sign(196,69,'CCIS  PHYSICS',teal);
        a.sign(151,98,'MATH',navy);a.sign(263,98,'CAMERON',navy);
        a.sign(151,169,'MITCHELL',pine);a.sign(263,169,'COFFEE',wood);
        for(const y of [101,172])for(let i=0;i<4;i++){
          r(126-i,y+i,1,7-2*i,gold);r(287+i,y+i,1,7-2*i,gold);
        }
        point('physics','Physics · via Chemistry',196,87,148,77,28);
        for(const x of [285,373])a.window(x,15,23,35,c.dark);
        art.shelf(a,312,80);a.table(337,102,60);notes(337,96);
        point('cameron','Cameron Library · east pedway',337,102,62,76,44);
        a.sign(337,108,'CAMERON',pine);
        art.shelf(a,25,215,21);a.sign(67,200,'MITCHELL',navy);
        point('mitchell','Mitchell Mathematics Library',67,215,88,55,18);
        box(286,164,107,50,red,wood,cream);box(287,179,105,19,navy,wood);
        label(339,169,'TIM HORTONS',cream);
        for(let j=0;j<4;j++)for(let i=0;i<2;i++){
          const u=296+j*11,v=184+i*8;e(u,v,5,3,sand);e(u,v,3,2,j%2?red:gold);r(u-1,v,3,1,ink);
        }
        for(const x of [351,364,377]){box(x,183,8,14,red,ink,cream);r(x-1,181,10,3,cream);r(x+2,189,4,3,cream);}
        box(283,197,113,9,sand,wood,cream);point('coffee','Tim Hortons',339,214,112,51,23);
        seats.push({x:263,y:155,fixed:true});
      }else if(id==='boone-garwood'){
        a.window(23,11,58,35,c.dark);a.window(197,11,58,35,c.dark);
        board(139,62,'SPECTRUM');
        a.table(77,108,95);
        f([[67,88],[79,63],[91,88]],ice);
        line(31,75,74,75,snow,2);
        for(const [i,color] of [red,oak,gold,leaf,teal,navy].entries())line(82,75,116,61+i*5,color,2);
        point('prism','Optics bench',77,108,95,48,22);
        for(const [x,y] of [[185,109],[256,109]])r(x,y-58,4,58,wood);
        box(182,48,80,7,navy,ink,slate);
        for(const x of [208,236]){const y=x===208?78:97;line(x,55,x,y,ink);e(x,y,6,6,wood);e(x-1,y-1,4,4,gold);}
        point('pendulum','Pair of pendulums',222,109,83,62,44);
        a.sign(139,134,'PHYSICS AND ASTRONOMY',navy);
      }else{
        const key=id.slice(6);
        a.window(94,10,54,34,c.dark);board(51,74,key==='vicky'?'RHYTHM':key==='eric'?'MODELS':key==='jeff'?'REVERSE':'ALGEBRA');
        art.shelf(a,174,80);point('shelf','On the shelf',198,80,53,57,19);
        a.rug(63,98,109,35,key==='vicky'?[navy,teal,ice]:undefined);
        box(95,48,52,52,oak,wood,gold);box(98,51,46,46,cream,ink);
        a.d.drawImage(art.portrait(key),101,54);
        a.table(121,123,91);notes(138,114);a.books(83,101,4);
        a.sign(121,111,key.toUpperCase(),pine);
        point('desk','Talk to '+first(key),121,123,93,75,32);
        targets.at(-1).cardPerson=cardPerson(key);
        a.stamp('planter',37,168);
      }
    }
    a.sign(cx,h-29,sign,pine);
    for(let j=0;j<4;j++)r(cx-4+j,h-14+j,8-2*j,1,gold);
    return {w,h,name,bounds,targets,blocks,spawn,seats,spots:{},paint(d,p,clock,now,sprites){
      d.drawImage(floor,0,0);
      if(outdoor)sprites.push({y:h+1,draw:()=>art.weather(p,clock,c,w,h)});
    }};
  }

  function locals(id,t,local){
    if(id!=='boone'&&id!=='ualberta-cab'&&!Object.hasOwn(stops,id))return [];
    const app=id==='boone',c=weather(t,app);
    return [{...local(app?'reach-aster':'lab',app?'Aster':'Lee',app?56:22,'Female',app?10:7,
      {hat:c.frost?2:0,shirtColor:app?'#b94d38':'#2c7261'}),northCampus:true,room:id}];
  }
  function meet(person,t){
    const id=person.room;
    if(id==='boone')return scene('Aster','Aster has two copies of Burn Math Class from the used book sale. “The one with clean pages is for the library. This one has all four names underlined. Show me their offices?”',[
      ['Find the math offices','boone-walker','walker'],['Back to the lending desk','reach-hall','reach'],away]);
    if(id==='ualberta-cab')return scene('Lee','“I got here before sunrise. I’ve had two lectures, lunch and a trip to Cameron. I’ve still got dry socks.”',[
      ['How do I get to physics?',()=>use({id:'physics',room:id},t),'physics'],['Find a book',()=>use({id:'cameron',room:id},t),'books'],away]);
    scene('Lee','“You know the moment on the train when the lights in the glass turn into the whole river valley? I always want to go right back and see it again.”',[
      ['Catch the train',()=>platform(id,t),'train'],['Check the weather',()=>use({id:'bench',room:id},t),'bench'],away]);
  }
  function office(key){
    const [,words,a,b]=faculty[key],name=first(key);
    const picture='<img class="life-portrait" alt="'+escAttr(name)+'" src="'+art.portrait(key).toDataURL()+'">';
    const page=(copy,actions)=>show(name,fine('Walker Hall · Office hours')+
      '<div class="life-speaker">'+picture+'<div><b>'+esc(name)+'</b>'+text(copy)+'</div></div>',[...actions,away],'talk');
    page(words,[a,b].map(([label,reply],i)=>[label,()=>page(reply,[
      ['Stay a minute',()=>office(key),'again'],['Back to the hall','boone-walker','hall']]),'reply-'+i]));
  }
  function platform(id,t){
    const destinations=Object.keys(stops).filter(k=>k!==id).map(key=>
      [stops[key],()=>ride(id,key,t),key,key==='ualberta'?'North Campus':key.endsWith('churchill')?'City Hall':'Legislature grounds']);
    scene(stops[id]+' · LRT','The station clock ticks forward. Two white lights appear in the tunnel.',[...destinations,away]);
  }
  function ride(id,to,t){
    const river=[id,to].includes('ualberta'),back=Object.keys(stops).indexOf(to)<Object.keys(stops).indexOf(id);
    const root=show('Capital Line · '+stops[to],'<p>'+canvas(164,58,'Through the train window')+'</p>'+
      text(river?'For a few seconds the tunnel falls away. There’s the North Saskatchewan River, a long way below your seat.':
        (back?'Central. Bay. Corona.':'Corona. Bay. Central.')+' Each platform light crosses the book on your knees.'),[
      ['Get off at '+stops[to],to,'arrive'],['Back to the platform',()=>platform(id,t),'platform'],away]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas')),c=weather(t);
    animate(root,(_,n)=>art.ride(a,n,river,back,c),matchMedia('(prefers-reduced-motion: reduce)').matches?0:80);
  }
  function use({id,room},t){
    const key=room.slice(6),app=room.startsWith('boone'),c=weather(t,app);
    const view=(title,body,...choices)=>scene(title,body,[...choices,away]);
    switch(id){
      case 'desk':
        if(!FarmLife.visiting&&window.FarmYard?.selected==='card'&&window.FarmCards)
          return FarmCards.exchange(cardPerson(key),'boone-walker',t);
        return office(key);
      case 'shelf':return view(first(key)+'’s shelf',faculty[key][4],['Ask about it',()=>office(key),'desk']);
      case 'preface':return view('Burn Math Class','Four names in the acknowledgments. Four doors in the hall.', ['Open the book','math','math']);
      case 'directory':return view('Walker Hall','From the left, Jeff Hirst, Richard Klima, Vicky Klima and Eric Marland. Garwood Hall is just across the way.', ['Go outside','boone','outside']);
      case 'prism':return view('Garwood Hall','A triangle of glass has split a patch of sunlight into a whole rainbow. Move your finger and you can pluck out a colour.',
        ['Cover the blue',()=>view('A blue fingertip','The blue stripe ends at your finger. Under your nail the light is pink.'),'blue'],
        ['Try the optical bench','campus-glass','light']);
      case 'pendulum':return FarmLessons.use('pendulum',t);
      case 'pond':return view('The Duck Pond',c.frost?'A pair of tracks come down the bank. At the ice the footprints turn into two long scratches.':'The mountain has turned upside down. A duck swims through the top of it.',
        ['Wait for the ripples',()=>view('The Duck Pond','For one breath you can see the bare tip of every branch reflected in the water.'),'wait']);
      case 'bench':return view(c.description,app?'Rivers Street curls away from campus. Above King Street, another ridge comes into view.':
        c.frost?'Every tree casts a long blue shadow. You can hear the squeak of someone’s boots a block away.':
        'A cyclist shoulders a bike down the stairs towards the river.',
        app?['Check the office directory',()=>use({id:'directory',room},t),'directory']:['Find the LRT',()=>platform(room,t),'lrt']);
      case 'lrt':return platform(room,t);
      case 'city':return view('Churchill Square',c.frost?'A skate blade traces an enormous cursive e outside City Hall.':'On the far side of the square, the glass pyramid holds a small upside-down sky.',
        ['Look across the square',()=>view('City Hall','The hour rings out. A little flock of pigeons rises and settles one paving stone to the left.'),'listen'],
        ['Back to the train',()=>platform(room,t),'lrt']);
      case 'dome':return view('The Legislature grounds','You come up from the pedway into a stand of trees. Between two branches, a glimpse of the dome.',
        ['Take the long path',()=>view('Above the river','A train crosses the valley far below you. From here the cars look the size of postage stamps.'),'path'],
        ['Back to the train',()=>platform(room,t),'lrt']);
      case 'math':return view('Mathematical and Statistical Sciences','The chalk tray is full of little white stubs. Someone’s worked out the sum of the odd numbers in the space above the door.',
        ['Try the chalk',()=>FarmLessons.use('whiteboard',t),'chalk'],['Find the math library',()=>use({id:'mitchell',room},t),'library']);
      case 'physics':return view('Physics · CCIS','Walk through Chemistry and down the ramp. In the west atrium the whole solar system hangs above you. The lifts are over by Saturn.',
        ['Up to the telescope','campus-glass','glass'],['Down to the air table','campus-rink','rink']);
      case 'mitchell':return view('Mitchell Mathematics Library','Fifth floor. A soft click as the door shuts, and suddenly you can hear the scratch of a pencil three tables away.',
        ['Read Burn Math Class','math','math'],['Browse the shelves','library','library']);
      case 'cameron':return view('Cameron Library','An indoor walk east from CAB. Through the pedway glass you can see '+(c.frost?'footprints in the snow.':'someone sprawled on the grass.'),
        ['Open the card catalogue','campus-shelves','shelves'],['Read by the window','library','library']);
      case 'coffee':return view('Tim Hortons · CAB','A red cup slides over the counter. The person ahead of you left a perfect circle on the laminate.',
        ['Double-double',()=>view('Coffee','Two creams, two sugars. By the time you get to the pedway your hands are warm again.'),'coffee'],
        ['A box of Timbits',()=>view('One of each','The box has a little paper handle. Two places left to sit. You put the box between them.'),'timbits']);
    }
  }
  return {has,make,locals,use,meet,weather};
})();
