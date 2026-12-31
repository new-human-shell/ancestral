/* A visit can leave a little paper record. Store the date and the view,
   never bitmaps or remote messages. Eight cities share the same tin. */
'use strict';
window.FarmAbroad=(()=>{
  const {text,show,fine,canvas,animate,get,set}=FarmPage;
  const places={
    'newyork-street':'New York · Manhattan','newyork-home':'New York · Upstairs',
    'losangeles-street':'Los Angeles · Griffith Observatory','losangeles-home':'Los Angeles · The apartment',
    'waterloo-campus':'University of Waterloo','waterloo-home':'Waterloo · Uncle’s apartment',
    'seattle-street':'Seattle · Pike Place','seattle-home':'Seattle · The apartment',
    'london-street':'London · Westminster','london-river':'London · The Thames',
    'paris-street':'Paris · Along the avenue','paris-river':'Paris · The Seine'
  };
  const has=id=>Object.hasOwn(places,id);
  function make(id,t){
    const map=FarmAbroadArt.map(id,t);
    if(id.startsWith('london-'))FarmLondon.connect(map,id);
    map.name=places[id];return map;
  }
  const leave=['Step away',()=>closeModal(),'leave'];
  const cards=()=>get('abroadCards',[]);
  const penciled={
    beijing:'April 11, 2003 · Beijing. Take the lift up to the fifth floor. Mei Mei has just turned eight. Listen for Peter by the door.',
    hyderabad:'May 22, 2012 · Hyderabad. Ramya is eleven today. Simba is still small enough to hide behind a slipper.',
    newyork:'May 22, 2001 · New York. Tiptoe up the stoop. The two people who share a programming manual have a daughter.',
    losangeles:'September 10, 2014 · Monterey Park. Meet Mei Mei at East Los Angeles College at noon. After five, try the bakery on Garvey.',
    waterloo:'November 4, 2020 · Waterloo. Meet Ramya on campus before five. After that, try her uncle’s apartment.',
    seattle:'August 17, 2023 · Seattle. Ramya is on a call from the apartment. On Saturday morning she goes down to the market.',
    london:'September 21, 2023 · Westminster. Meet Ramya under the clock. After four, take the bus to the river. She’s back here on October 20.',
    paris:'February 25, 2024 · Paris. Ramya is by the café in the morning. After four, look along the Seine.'
  };
  const family=(id,t)=>FarmFamilyHistory.people(id,t);
  function locals(id,t,local){
    const list=family(id,t).map(p=>({...p,historyId:p.historyId||p.id,abroad:id}));
    if(id.endsWith('-home'))return list;
    const passers={
      'newyork-street':['At the deli','Male',55,5,'#e8e6ca','You want a little butter on that? Hold the bag by the corners.'],
      'losangeles-street':['Telescope guide','Female',43,9,'#2f638a','See that fuzzy little patch? A little turn of the focus wheel and you’ll see why people waited in line.'],
      'waterloo-campus':['Between classes','Female',19,6,'#e35a99','I go the long way around to class. The geese use the short way.'],
      'seattle-street':['At the market','Female',48,4,'#559581','See that bucket by the counter? You can put your own bunch together.'],
      'london-street':['Under an umbrella','Male',38,7,'#b8434b','Just up to the river? The bus is round the corner. You’ll get a better view upstairs.'],
      'london-river':['By the railing','Female',61,9,'#b76e59','Look along the water. On a still evening you get two of everything.'],
      'paris-street':['At the café','Male',49,8,'#7698cc','Bonjour. Encore un café ? There’s a table by the window.'],
      'paris-river':['A bookseller','Female',67,7,'#318c75','Une carte postale ? I keep the little ones in a tin.']
    };
    const [name,sex,age,look,shirtColor,historyLine]=passers[id];
    if(t.minutes>=390&&t.minutes<1290){
      list.push({...local(id+'-sidewalk',name,age,sex,look,{shirtColor}),abroad:id,historyLine});
    }
    return list;
  }
  function meet(person,t){
    const id=person.abroad;
    const line=person.historyLine;
    const detail=Array.isArray(line)?line[t.day%line.length]:typeof line==='function'?line(t):line;
    const illustrate=words=>'<div class="life-speaker">'+avatar(person,'life-portrait')+
      '<div><b>'+esc(person.name)+'</b>'+text(words)+'</div></div>';
    const reply=[];
    if(person.salutation&&detail&&person.salutation!==detail&&person.age>=3){
      reply.push(['Stay a minute',()=>show(person.name,illustrate(detail),[leave],'talk'),'stay']);
    }
    if(id==='seattle-street')reply.push(['Pick out flowers',flowers,'flowers']);
    if(id==='waterloo-campus')reply.push(['Try a lab problem',()=>lab(0),'lab']);
    if(id==='losangeles-street')reply.push(['Look through the telescope',()=>focus(0),'focus']);
    if(id.endsWith('-river')||id==='london-street'||id==='paris-street')
      reply.push(['Keep this view',()=>photo(id,t),'photo']);
    const words=person.age>=3&&person.salutation||detail||'…';
    show(person.name,illustrate(words),[...reply,leave],'talk');
  }
  const remember=(key,name)=>FarmLife.event('abroad-'+key,name);
  function photo(id,t){
    const day=FarmLife.today({...t,year:t.year+FarmYears.age()-3}),night=t.night;
    const cast=family(id,t);
    const names=cast.map(p=>p.name).join(', ');
    const caption=names?'With '+names:night?'After dark':'In daylight';
    const record={id,day,night,caption,minutes:t.minutes,subjects:cast.map(p=>p.historyId)};
    const title=picture(record,[
      ['Put it in the tin',()=>{
        const old=cards().filter(c=>c.id!==id||c.day!==day||c.night!==night);
        set('abroadCards',[record,...old].slice(0,40));
        remember(id,'A postcard from '+title);album(0);
      },'keep'],leave
    ]);
  }
  function picture(card,choices){
    const date=new Date(card.day);
    date.setHours(0,card.minutes,0,0);
    // A day or age jump after taking the picture must leave the hands of
    // Big Ben, the light and the people in the photograph as they were.
    const t={...FarmDay.time(date),night:card.night,minutes:card.minutes};
    const within={...t,year:t.year-FarmYears.age()+3};
    const scene=FarmAsia.has(card.id)?FarmAsia.make(card.id,within):make(card.id,t);
    const title=scene.name;
    const faces=family(card.id,within).filter(p=>card.subjects?.includes(p.historyId)).map(p=>
      FarmSprites.create(p.appearance,Number(p.avatar)||0,p.age).frame('down',0));
    const h=Math.round(188*177/scene.w);
    const root=show(title,canvas(194,h+6,'A postcard from '+title)+fine(card.day+' · '+card.caption),choices);
    const layer=document.createElement('canvas');layer.width=scene.w;layer.height=scene.h;
    const ctx=layer.getContext('2d'),brush=FarmArt.brush(ctx);
    animate(root,(_,tick,d)=>{
      scene.paint(ctx,brush,tick/9,t,[]);
      d.imageSmoothingEnabled=false;
      d.fillStyle='#fff2cc';d.fillRect(0,0,194,h+6);d.drawImage(layer,0,0,scene.w,177,3,3,188,h);
      faces.forEach((face,i)=>d.drawImage(face,85+(i-(faces.length-1)/2)*21,h-30));
    },120);
    return title;
  }
  function album(i=0){
    const have=cards().filter(c=>has(c.id)||FarmAsia.has(c.id));
    if(!have.length)return show('The postcard tin',text('A clean, empty tin. Big enough for a few trips.'),[leave]);
    const turn=()=>show('Penciled on the back',text(penciled[have[i].id.split('-')[0]]),
      [['Turn it back over',()=>album(i),'front'],leave]);
    picture(have[i],[
      ['Turn it over',turn,'back'],
      have.length>1&&['Next card · '+(i+1)+' / '+have.length,()=>album((i+1)%have.length),'next-card'],
      leave
    ]);
  }
  function flowers(){
    if(get('abroadFlowers')==='carry')return show('Pike Place',text('You have your bouquet. There’s an empty blue vase at the apartment.'),[leave]);
    show('Pike Place',text('You wrap the stems in a wet paper towel. The florist loops a rubber band around it.'),[
      ['Bring them home',()=>{set('abroadFlowers','carry');closeModal();FarmGame.note('Flowers for the apartment.',3);},'carry'],leave
    ]);
  }
  // Start on either side of focus. Moving past the sharp image makes
  // the rings disappear again, without changing the actual night sky.
  function focus(step){
    const blur=Math.abs(3-step);
    if(!blur)remember('saturn','Saturn over Los Angeles');
    const label=blur>1?'A pale patch of light. Turn the little brass wheel.':
      blur?'The patch is oval. There’s something sticking out on both sides.':'Saturn. You can see sky between the planet and its rings.';
    const root=show('Griffith Observatory',canvas(166,88,label)+text(label),[
      step>0&&['Turn left',()=>focus(step-1),'left'],
      step<6&&['Turn right',()=>focus(step+1),'right'],
      !blur&&['Sketch the rings',()=>{
        set('abroadRings',true);
        show('Pencil on paper',text('You draw the rings first, then erase the part behind Saturn. You tuck the sketch into the star chart back at the apartment.'),[leave]);
      },'sketch'],leave
    ]);
    animate(root,({rect:r,ellipse:e},tick,d)=>{
      r(0,0,166,88,'#201c31');e(83,44,43,43,'#636385');e(83,44,41,41,'#111a38');
      for(let i=0;i<84;i++){
        const x=FarmArt.noise(i,59)%76-38,y=FarmArt.noise(i,60)%76-38;
        if(x*x+y*y<1550)r(83+x,44+y,1,1,(i+tick)%31?'#7982a2':'#fffae4');
      }
      d.save();d.translate(83,44);d.rotate(-.31);
      if(blur){
        for(let i=0;i<7;i++)e(0,0,22+blur*3-i,8+blur*5-i,'#fbd78429');
        if(blur===1)e(0,0,10,11,'#fcdd9c88');
      }else{
        e(0,0,12,12,'#fbca75');r(-9,-8,19,2,'#ffe9a2');r(-11,-4,23,2,'#d89367');r(-8,8,17,2,'#b46651');
        for(let x=-27;x<=27;x++){
          const y=Math.round(6*Math.sqrt(1-(x/27)**2));
          if(Math.abs(x)>11)r(x,-y,1,2,'#c18a61');
          r(x,y,1,2,'#ffecaa');
        }
      }
      d.restore();
    },180);
  }
  // A pair of real, pencil-and-paper stack operations. A wrong guess
  // lets you trace what happened without losing the first answer.
  function lab(step){
    const title='Davis Centre · CS';
    if(step===2){
      remember('stack','A stack of books at Waterloo');set('abroadStack',true);
      return show(title,text('You turn the last book over. Somebody wrote “last in, first out” on the back cover.'),[leave]);
    }
    const line=step?'You put the blue book on the red book. Now you take the top one off. Which one is left?':
      'A red book goes on the desk. A green book goes on top. You can only lift the top one. Which book do you take?';
    const choice=(name,correct)=>[name,()=>correct?lab(step+1):
      show(title,text(step?'The blue book came off first.':'The green one is still on top of it.'),[
        ['Try it again',()=>lab(step),'retry'],leave]),name.toLowerCase()];
    return show(title,text(line),[choice('Red',step===1),choice(step?'Blue':'Green',step===0),leave]);
  }
  const views={
    empire:'The Empire State Building is just narrow enough to fit between two fire escapes.',
    hollywood:'The white letters of HOLLYWOOD look close enough to reach. A red-tailed hawk turns once above the last D.',
    needle:'You can see the Space Needle between showers. Above the clouds the mountain stays put.',
    'big-ben':'A bell over the traffic. The last note from Westminster turns up on the opposite bank.',
    palace:'Through the gate at Buckingham Palace, one warm square of light in a very long row of windows.',
    eye:'From the top of the London Eye, you can trace the Thames with one finger.',
    bridge:'The two halves of Tower Bridge meet over the water. A boat passes under the seam.',
    thames:'A riverboat goes by. Three people on the back wave at the bank.',
    eiffel:'From underneath the Eiffel Tower the sky is cut into hundreds of tiny triangles.',
    arc:'Traffic makes a whole circle around the Arc de Triomphe before one bicycle breaks away.',
    louvre:'A small cloud drifts down the glass pyramid in the courtyard of the Louvre.',
    cathedral:'The light in the rose window of Notre-Dame changes as the sun moves.',
    seine:'On the Pont des Arts a painter holds a thumb up to measure the distance to the Louvre.'
  };
  function use(o,t){
    const id=o.abroad;
    const page=(line,actions=[])=>show(o.label,text(line),[...actions,leave]);
    const photoRow=['Take a picture',()=>photo(id,t),'photo'];
    const tin=['Open the postcard tin',()=>album(0),'tin'];
    const ramya=family(id,t).find(p=>p.id==='ramya'||p.historyId==='ramya');
    const one=(label,words)=>[label,()=>page(words),'stay'];
    if(views[o.id])return page(views[o.id],[photoRow,tin]);
    switch(o.id){
      case 'griffith':return page('A long brass tube points out through a narrow slit in the dome. The wheel under the eyepiece is still warm.',[
        ['Look through the telescope',()=>focus(0),'focus'],photoRow,tin]);
      case 'chart':return page(get('abroadRings')?'The sketch falls out when you unfold the star chart. A crescent of graphite rubs off on your thumb.':
        'On a star chart, a pencil arrow points to the observatory on the hill. Someone has left the facing page blank.',[tin]);
      case 'north':{
        const stop=FarmFamilyHistory.residence('mei',t);
        return page('A strip of blue water runs up the left side of the map. A box marked UCSB waits beneath it.',[
          FarmMonterey.has(stop)&&['Find Mei Mei in Monterey Park',()=>FarmTowns.guide('losangeles',stop,'Mei Mei'),'mei'],
          ['Trace the coast north',()=>FarmTowns.guide('santabarbara','iv-street','Isla Vista'),'coast'],tin]);
      }
      case 'deli':return page('A roll in waxed paper. Two cups nested together to keep the coffee from burning your hand.',[
        one('Eat on the stoop','A sesame seed lands in the fold of the newspaper. You shake it out before you turn the page.')]);
      case 'parentsPC':return page('Two sets of initials are penciled into the margins of the same programming manual.',[
        one('Turn a page','One person has circled a line. The other has written a much shorter version beside it.'),tin]);
      case 'crib':return page(ramya&&ramya.age<1?'The room gets very quiet. A very small hand closes over your finger.':
        ramya?'There’s a line on the wall, a little higher than the one below it.':'Light from the window falls on a rectangle of unfaded wallpaper.',
        [ramya&&ramya.age<1&&one('Stay very still','It takes several minutes before the little fingers let go.')]);
      case 'pink-tie':return page('A giant pink tie hangs from Mathematics & Computer. The smaller ones go home with the students.',[photoRow,tin]);
      case 'davis':return page('Inside the Davis Centre Library, a worksheet has two questions and an unusually large pile of books.',[
        ['Try the worksheet',()=>lab(0),'lab'],photoRow]);
      case 'notebook':return page(get('abroadStack')?'Three rectangles in red, green and blue. You remember this one.':
        'A page of computer science notes. In one corner, three little rectangles drawn one above the other.',[
        ['Try the example',()=>lab(0),'lab'],tin]);
      case 'suitcase':return page('A baggage tag with HYD at one end and YYZ at the other.',[
        one('Look underneath','A tightly folded pink tie. The crease is still there.')]);
      case 'market':return page('Under the big red clock the market is full of little buckets of flowers.',[
        ['Pick a bunch',flowers,'flowers'],photoRow]);
      case 'vase':{
        const state=get('abroadFlowers','');
        return page(state==='home'?'The flowers from Pike Place are opening, one by one.':'A blue vase sits by the window.',[
          state==='carry'&&['Put the flowers in',()=>{
            set('abroadFlowers','home');remember('flowers','Flowers at the Seattle apartment');
            page('One short stem sticks out at an angle. You leave it like that.');
          },'arrange'],tin]);
      }
      case 'remote':{
        const boss=t.year>2023||t.year===2023&&t.month>=7;
        const rain=FarmClimate.local('seattle',t).kind==='rain';
        return page(ramya?(boss?'Aicadium · San Diego. There’s a new name on the team calendar.':
          'Aicadium · San Diego. The meeting starts at nine, Pacific time.'+(rain?' The rain is on the Seattle side of the call.':'')):
          'A desk facing the Seattle '+(rain?'rain':'skyline')+'. A charging cable is tucked around the lamp.',[
          ['Plug in a laptop',()=>FarmDesk.open('desktop',closeModal),'work'],tin]);
      }
      case 'chai':return page('There’s enough tea for one more cup.',[
        one('Pour a cup','The metal spoon sings against the sides of the glass.')]);
      case 'sofa':return page('The long cushion has a hollow in the middle. The postcard tin is tucked into the gap behind it.',[tin]);
      case 'booth':return page('A red telephone box. Outside, double-deckers hiss past. Inside, you can hear yourself breathe.',[
        one('Lift the receiver','One pure, steady note while you decide who you’d call.')]);
      case 'cafe':return page('Deux cafés. One paper packet of sugar between them.',[
        one('Take the window table','Your cups leave overlapping rings on the paper placemat.'),photoRow]);
    }
  }
  return {has,make,locals,meet,use,photo,album};
})();
