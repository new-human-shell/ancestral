/* Two family doors and the streets around them. The city names are shared
   with the flight board. Walks, stairs and the lift all use ordinary rooms. */
'use strict';
window.FarmAsia=(()=>{
  const {show,text,get,set,canvas,animate}=FarmPage;
  const places={
    'beijing-square':'Beijing · Tiananmen Square',
    'beijing-palace':'The Forbidden City',
    'beijing-park':'Temple of Heaven',
    'beijing-lobby':'Beijing · Stairwell',
    'beijing-home':'Beijing · Fifth floor',
    'hyderabad-street':'Hyderabad · Charminar',
    'hyderabad-fish':'Hyderabad · Rajendranagar',
    'hyderabad-home':'Hyderabad · Family apartment'
  };
  const has=id=>Object.hasOwn(places,id);
  const built=t=>FarmDogs.day(t)>=20120401;
  const family=(id,t)=>FarmFamilyHistory.people(id,t);
  const pocket=()=>get('asiaPocket',{});
  const save=changes=>set('asiaPocket',{...pocket(),...changes});
  const home=id=>id.endsWith('-home');
  function make(id,t){
    const china=id.startsWith('beijing-'),targets=[],blocks=[],seats=[];
    const room=home(id),lobby=id==='beijing-lobby',large=['beijing-square','hyderabad-street'].includes(id);
    const w=large?460:room?306:lobby?240:340,h=large?264:room?226:lobby?200:254;
    const top=room?59:lobby?74:large?141:143;
    const door=(id,label,to,x,y,dir='up',width=44,height=52)=>{
      const dx=dir==='left'?1:dir==='right'?-1:0,dy=dir==='up'?1:dir==='down'?-1:0;
      targets.push({kind:'portal',to,id,label,x,y,dir,arrival:{x:x+22*dx,y:y+22*dy},
        hitbox:{x:x-width/2,y:y-(dy===1?height:Math.floor(height/2)),w:width,h:height}});
    };
    function look(key,label,x,y,w,h){
      targets.push({kind:'look',asia:id,id:key,label,x,y,hitbox:{x:x-w/2,y:y-h,w,h}});
    }
    const block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    const seat=(x,y,face='down',to)=>seats.push({x,y,face,...(to?{path:[{x,y},{x:to[0],y:to[1]}]}:{fixed:true})});
    const street=(x,y)=>door('exit','Airport & footpaths','crossroads',x,y,'down',60,28);
    let baby=false;
    if(id==='beijing-square'){
      street(230,244);
      door('palace','Forbidden City · 故宫','beijing-palace',230,148,'up',180,138);
      door('lobby','Apartment · 单元门','beijing-lobby',398,148,'up',76,115);
      door('park','Temple of Heaven · 天坛','beijing-park',54,148,'up',74,65);
      look('kites','Swallow kite · 沙燕',100,196,33,157);
      look('lion','Stone lion',306,167,28,40);
      block('lion',293,150,26,10);
      seat(141,183,'right',[198,183]);seat(355,210,'down',[359,174]);
    }else if(id==='beijing-palace'){
      door('exit','Tiananmen Square','beijing-square',170,234,'down',70,28);
      look('steps','Hall of Supreme Harmony',170,151,160,120);
      look('pot','Bronze water vat',62,181,36,38);
      block('vat',46,166,32,7);
      seat(253,161,'left',[281,191]);
    }else if(id==='beijing-park'){
      door('exit','Tiananmen Square','beijing-square',170,234,'down',70,28);
      look('temple','Hall of Prayer for Good Harvests',170,151,132,133);
      look('shuttle','A feathered shuttlecock',81,192,30,27);
      seat(65,171,'right');seat(104,170,'left');seat(239,190,'down',[302,190]);
    }else if(lobby){
      door('exit','Tiananmen Square','beijing-square',120,181,'down',52,24);
      door('stairs','Take the stairs · 5F','beijing-home',53,86,'up',68,77);
      look('lift-up','Lift · 电梯',185,82,56,69);
      look('mail','Letter boxes',119,83,42,41);
      door('roads','Airport & footpaths','crossroads',30,149,'left',44,27);
      block('stairs',19,60,68,18);
    }else if(id==='hyderabad-street'){
      street(230,244);
      door('flat','Apartments · ఇంటికి','hyderabad-home',414,148,'up',76,115);
      door('fish','Rajendranagar','hyderabad-fish',33,210,'left',56,41);
      look('chai','Nimrah Café & Bakery',75,148,108,68);
      look('minarets','Charminar · చార్మినార్',230,155,130,150);
      look('bangles','Laad Bazaar · గాజులు',335,149,73,69);
      seat(91,169);seat(318,167,'left');seat(57,202,'left');seat(149,197,'right',[233,197]);
      seat(396,223,'left',[270,223]);seat(277,172,'left',[242,182]);
    }else if(id==='hyderabad-fish'){
      door('exit','Back to Charminar','hyderabad-street',170,234,'down',72,27);
      look('nfdb',built(t)?'National Fisheries Development Board':'The empty plot',170,151,258,133);
      look('road','Airport road',277,191,42,46);
      seat(92,174,'right',[217,174]);
    }else if(room){
      if(china){
        door('exit','Walk downstairs · 1F','beijing-lobby',153,206,'down',58,24);
        look('lift-down','Lift · 电梯',271,70,51,61);
      }else{
        door('flat','Charminar','hyderabad-street',153,206,'down',58,24);
        door('exit','Airport & footpaths','crossroads',273,206,'down',54,24);
      }
      look(china?'bowl':'tiffin',china?'Dumplings · 饺子':'A stack of tiffin boxes',63,123,65,45);
      block('table',32,92,62,23);
      look(china?'album':'computer',china?'Photographs · 相册':'The computer · కంప్యూటర్',246,174,64,61);
      if(!china)look('photo','Family photograph · ఫోటో',60,64,49,48);
      block('desk',216,145,60,22);
      look('window',china?'Window · 窗':'The balcony',146,69,69,57);
      block('sofa',26,159,67,22);
      const spots=[[111,108,'left'],[194,88,'down',[193,129]],[124,157,'right',[184,157]]];
      let next=0;
      for(const person of family(id,t)){
        if(person.pet)seat(109,185,'right',[202,185]);
        else if(person.age===0){baby=true;seat(149,130);}
        else seat(...(spots[next++]||[233,104]));
      }
    }
    const paint=FarmAsiaArt.draw(id,t,w,h,baby,built(t),pocket);
    return {w,h,name:places[id],targets,seats,blocks,bounds:{x:9,y:top,w:w-18,h:h-top-10},
      spawn:targets[0].arrival,spots:{},paint};
  }

  function locals(id,t,local){
    if(home(id))return family(id,t).map(p=>({...p,asia:'home'}));
    const india=id.startsWith('hyderabad');
    function person(role,label,line,sex,age,look,clothes){
      const appearance={skin:india?['#bd7952','#984e38','#ce8b5d','#ac6045'][look%4]:'#edb484',
        hairColor:age>65?'#8e7a72':'#2c202d',hair:sex==='Female'?9:2,hat:0,facial:0,glasses:0,shirtColor:clothes};
      return {...local('asia-'+role,label,age,sex,look,appearance),asia:role,historyLine:line};
    }
    switch(id){
      case 'beijing-square':return [
        person('pigeon','A grandfather','慢慢走。 Walk slowly. When the pigeons take off, you can hear the whistles before you see them.','Male',70,3,'#315379'),
        person('gate','By the gate','北京欢迎你！ The green door on the right goes into the apartment block.','Female',39,4,'#ba423f')
      ];
      case 'beijing-palace':return [person('guide','The guide','看屋顶。 Look along the corner of the roof. Even the little animals up there have a place in line.','Female',43,7,'#367873')];
      case 'beijing-park':return [
        person('jianzi','In the park','来吧！ Keep it up with the inside of your shoe.','Male',62,1,'#ad3c45'),
        person('court','Her turn','再来一次！ One more!','Female',68,5,'#33679d'),
        person('song','Morning choir','听！ Listen. The note you hear after we stop is everyone taking a breath together.','Female',74,9,'#805393')
      ];
      case 'hyderabad-street':return [
        person('tea','At Nimrah','చాయ్ కావాలా? One Irani chai? Keep the saucer, the glass is hot.','Male',39,3,'#f5dfb8'),
        person('glass','At Laad Bazaar','ఇవి చూడండి! Hold these up to the sun. They change colour.','Female',52,5,'#d4396b'),
        person('auto','Auto driver','ఎక్కడికి? Rajendranagar? ఎక్కండి, hop in.','Male',29,6,'#30868b'),
        person('flowers','Flower seller','మల్లెపూలు! Smell these. I strung the last ones just now.','Female',43,4,'#ed982b'),
        person('paper','School bag','రా! The first one to the arch gets the last biscuit.','Female',15,7,'#389992'),
        person('clock','Under the arch','సమయం ఎంత? I keep looking at my wrist. There’s a clock on every side of Charminar.','Male',68,1,'#4d6ea3')
      ];
      case 'hyderabad-fish':return [person('stop','At the bus stop',built(t)?
        'అదిగో! Look for the big blue eye. My stop is just after the tail.':
        'ఇక్కడే. Right here. My stop is by the empty plot.','Female',35,6,'#ab3e57')];
      default:return [];
    }
  }
  const leave=['Step away',()=>closeModal(),'leave'];
  const visit=id=>{closeModal();FarmGame.visitPlace(id);};
  function meet(p,t){
    const lines=p.historyLine;
    const words=typeof lines==='function'?lines(t):Array.isArray(lines)?lines[t.day%lines.length]:lines;
    if(p.pet)return play(p,words);
    const portrait=line=>'<div class="life-speaker">'+avatar(p,'life-portrait')+'<div><b>'+esc(p.name)+'</b>'+
      text(line||'…')+'</div></div>';
    const rows=[];
    const hello=p.age>=3&&p.salutation;
    if(hello&&words&&hello!==words)
      rows.push(['Stay a minute',()=>show(p.name,portrait(words),[leave],'talk'),'stay']);
    if(p.asia==='tea')rows.push(['One chai, please',chai,'tea']);
    if(p.asia==='glass')rows.push(['Try the bangles',bangles,'glass']);
    if(p.asia==='auto')rows.push(['Ride to Rajendranagar',()=>visit('hyderabad-fish'),'ride']);
    if(p.asia==='jianzi'||p.asia==='court')rows.push(['Join in',()=>shuttle(0),'join']);
    if(p.asia==='home'&&FarmTowns.here().id==='hyderabad'&&pocket().tea&&pocket().teaDay===FarmDogs.day(t)&&p.age>3)
      rows.push(['Share a biscuit',()=>{save({tea:false});show('One biscuit',text('Two halves, a few crumbs, and a little more time at the table.'),[leave]);},'share']);
    show(p.name,portrait(hello||words),[...rows,leave],'talk');
  }
  // Use the same age and markings as the walking dog. The profile picker
  // doesn't have Peter's Scottish terrier coat.
  function play(p,words,rolled=false){
    const peter=p.placeDog==='peter',name=p.name;
    const line=rolled?(peter?'Peter gets both paws on it. You can see one small patch of red between his toes.':
      'The ball disappears into the fluff. A minute later it rolls back out.'):words||
      (peter?'Peter keeps nudging a little red ball towards your foot.':'Simba bounces twice and then sits down very straight.');
    const root=show(name,canvas(150,58,name+' on the rug')+text(line),[
      [rolled?'Roll it again':'Roll the ball',()=>play(p,words,true),'roll'],leave]);
    animate(root,(_,frame,d)=>FarmAsiaArt.dog(d,p,rolled?Math.min(1,frame/22):0),80);
  }
  function chai(){
    show('Nimrah Café & Bakery',text('The tea arrives with two Osmania biscuits. One just fits across the rim.'),[
      ['Dip one in the tea',()=>{save({tea:true,teaDay:FarmDogs.day()});
        show('చాయ్',text('It breaks just as you lift it. You fish the last bit out with a spoon and wrap the other biscuit for home.'),[leave]);},'dip'],leave]);
  }
  function bangles(){
    show('Laad Bazaar',text('Three thin bangles slide on at once. In the shade they look almost black.'),[
      ['Hold them up to the light',()=>{save({glass:true});show('గాజులు',text('Green. Blue. Green again. Their reflections ripple across your wrist.'),[leave]);},'light'],leave]);
  }
  function shuttle(n){
    const done=n===3;
    if(done)FarmLife.event('asia-jianzi','Three passes at the Temple of Heaven.');
    const root=show('踢毽子',canvas(128,52,'A feathered shuttlecock passes between two shoes')+
      text(done?'Three passes. A small circle opens up to make room for you.':n?'Your turn again.':'A feather, a stack of washers and a small circle of people. Watch which way it falls.'),
      done?[leave]:[['Left foot',()=>kick(0),'left'],['Right foot',()=>kick(1),'right'],leave]);
    function kick(side){
      if(side===n%2)return shuttle(n+1);
      show('再来一次',text('It lands on the toe of your other shoe. Someone laughs and tosses it back.'),[['Try again',()=>shuttle(n),'again'],leave]);
    }
    animate(root,(_,frame,d)=>FarmAsiaArt.shuttle(d,frame,n%2),85);
  }
  function lift(up){
    const title='电梯 · '+(up?'1F':'5F');
    const root=show(title,canvas(142,62,'Apartment lift floor indicator'),[
      [up?'5F · Family apartment':'1F · Street level',()=>{
        const ride=show('电梯',canvas(142,62,'The floor numbers change as you ride'),[]);
        animate(ride,(_,frame,d)=>{
          FarmAsiaArt.lift(d,up,frame);
          if(frame===15)visit(up?'beijing-home':'beijing-lobby');
        },100);
      },'ride'],leave]);
    animate(root,(_,frame,d)=>FarmAsiaArt.lift(d,up,0),0);
  }
  function photo(id,t){
    const cast=family(id,t),china=id==='beijing-home';
    const title=china?'北京 · Family album':'హైదరాబాద్ · Family album';
    if(!cast.length)return show(title,text('A paper sleeve, still empty.'),[leave]);
    const year=Math.floor(FarmDogs.day(t)/10000);
    const dog=cast.find(p=>p.pet),child=cast.find(p=>p.historyId===(china?'mei':'ramya'));
    const back=child?(child.age===0?'A tiny handprint in blue ink.':
      child.name+' · '+child.age+'. A pencil line marks her height.'):
      (china?'北京':'హైదరాబాద్')+' · '+year;
    const caption=dog?dog.name+' heard something just as the shutter clicked.':
      china?'A little envelope marked 北京. The prints have started to curl at the corners.':
      'The print has slipped a little in its frame. A pressed jasmine flower falls out.';
    const root=show(title,canvas(176,86,cast.map(p=>p.name).join(', '))+text(caption),[
      ['Turn it over',()=>show(title,text(back),[['Turn it back',()=>photo(id,t),'front'],leave]),'print'],leave]);
    const frames=cast.map(p=>p.pet?FarmDogs.frame(p,'left',0):
      !p.age?FarmFamilyHistory.newborn(p):FarmSprites.create(p.appearance,0,p.age).frame('down',0));
    animate(root,(_,n,d)=>{
      const a=FarmPlacesArt.kit(d.canvas);
      a.r(0,0,176,86,'#fff5d8');
      a.d.save();a.d.beginPath();a.d.rect(4,4,168,65);a.d.clip();
      a.room(china?'#dbb580':'#e4b19c','#efcbad',-8,48);
      a.window(60,5,56,37,t.night);
      frames.forEach((f,i)=>{if(f)d.drawImage(f,70+(i-(frames.length-1)/2)*34,12,36,48);});
      a.d.restore();a.text(88,74,String(year),'#7b3c37');
    },0);
  }
  function use(o,t){
    function page(line,action){
      return show(o.label,text(line),[action,leave]);
    }
    function view(line,action){
      return show(o.label,text(line),[action,
        ['Take a picture',()=>FarmAbroad.photo(o.asia,t),'photo'],
        ['Open the postcard tin',()=>FarmAbroad.album(0),'tin'],leave]);
    }
    switch(o.id){
      case 'lift-up':case 'lift-down':return lift(o.id==='lift-up');
      case 'chai':return chai();
      case 'bangles':return bangles();
      case 'shuttle':return shuttle(0);
      case 'nfdb':return view(built(t)?
        'That silver fish is an office. The National Fisheries Development Board works behind those rows of windows.':
        'An empty patch of ground beside the road. A small boy traces the outline of a fish in the dust.',
        built(t)&&['Count the windows',()=>page('You lose your place at the blue eye and start again at the tail.'),'windows']);
      case 'road':return page('బస్ స్టాప్ · The bus stops a little way past the sign. Everyone takes the same three steps.');
      case 'minarets':return view('Four towers and four clocks. The space under the arch frames a little piece of the bazaar on the far side.',
        ['Read the clock',()=>page('సమయం ఎంత? It’s '+FarmDay.time().label+'. The man under the arch checks his watch anyway.'),'time']);
      case 'computer':return page('A page of squared paper lies beside the keyboard. Someone drew the same rectangle sixteen times, moving one corner over by a square each time.',
        ['Run the program',()=>{save({loop:true});page('The rectangles chase each other across the screen. From the hall it looks like a tunnel.');},'run']);
      case 'tiffin':return page('A row of steel tins. The smallest has a folded note under the lid. “తిన్నావా?” Have you eaten?');
      case 'window':return page(FarmTowns.here().id==='beijing'?'Someone downstairs is practicing scales. The last note comes through the glass twice.':
        'A kite has caught in the wire. Every gust lifts it a little higher.');
      case 'photo':case 'album':return photo(o.asia,t);
      case 'bowl':return page('A circle of dough, a spoonful of filling. The first dumpling leans to one side.',
        ['Try folding another',()=>page('This one stands up. You put both on the same plate.'),'fold']);
      case 'mail':return page('信箱 · A row of green metal doors. One is still held shut with an old rubber band.');
      case 'lion':return page('The stone mane is cool. A small bird has made a nest behind one ear.');
      case 'kites':return view('A swallow bends above the square. The thread hums when the wind catches its wings.');
      case 'steps':return view('太和殿 · A line of little figures, right out on the tip of each gold roof. From here they look ready to take flight.');
      case 'pot':return page('The bronze vat is full of water. The whole palace fits inside it, upside down.');
      case 'temple':return view('祈年殿 · Three blue roofs, one above the next. Beyond the trees someone is keeping time with a pair of wooden clappers.');
    }
  }
  return {has,make,locals,meet,use};
})();
