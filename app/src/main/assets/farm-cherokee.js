/* Cherokee Lane, Escondido. Three floors, one driveway, a walk for dinner.
   The rooms follow the listing photos. A few things can travel with you between them. */
'use strict';
window.FarmCherokee=(()=>{
  const {show,text,get,set,canvas,animate}=FarmPage;
  const places={
    'cherokee-lane':'Cherokee Lane · Escondido',
    'cherokee-house':'Cherokee Lane · Garage',
    'cherokee-up':'Cherokee Lane · Front room',
    'cherokee-top':'Cherokee Lane · Top floor',
    'cherokee-plaza':'Escondido Hills Plaza',
    'cherokee-lisa':'Chicken Lisa’s',
    'cherokee-bar':'Frankie’s'
  };
  const has=id=>Object.hasOwn(places,id);
  // The family keys belong to a calendar day in the world. A change
  // to the clock or the person walking it also changes which key fits.
  const dates=new Map([
    ['jason',[20210201,20250630]],['mei',[20210201,20250630]],
    ['luna',[20230623,20250630]],['ramya',[20240628,20250630]],
    ['jing',[20230216,20230810]]
  ]);
  function locked(id,t=FarmDay.time(),role=FarmLife.role,person=FarmLife.profile){
    if(id!=='cherokee-house'&&id!=='cherokee-up'&&id!=='cherokee-top')return false;
    const window=dates.get(person?.id==='past:jing'?'jing':role);
    const day=t.year*10000+(t.month+1)*100+t.day;
    return FarmLife.visiting||!window||!(window[0]<=day&&day<=window[1]);
  }
  const gather=t=>t.minutes>=17*60&&t.minutes<21*60;
  const pocket=()=>get('cherokeePocket',{});
  const save=props=>set('cherokeePocket',{...pocket(),...props});
  function make(id,t){
    const plan=FarmCherokeeArt.map(id,t,pocket);
    plan.name=places[id];
    return plan;
  }
  function locals(id,t,local){
    const person=(key,name,age,sex,preset,extras)=>({
      ...local('cherokee-'+key,name,age,sex,preset,{hat:0,glasses:0,facial:0,...extras}),cherokee:key
    });
    if(id==='cherokee-lisa')return [
      person('alyssa','Alyssa',49,'Female',11,{pear:true,faceShape:1,skin:'#e9b28a',hair:9,hairColor:'#874524',
        shirt:11,shirtColor:'#ca4e3d',pants:1,pantsColor:'#363447',background:'#e9be71',expression:1})
    ];
    if(id!=='cherokee-bar')return [];
    const folks=[
      person('frankie','Frankie',50,'Male',3,{skin:'#b77b56',hair:16,hairColor:'#332633',facial:1,shirt:1,
        shirtColor:'#c4dcd2',pants:1,pantsColor:'#404561',shoes:2,background:'#b5c48b'}),
      person('bar','Bartender',24,'Male',0,{skin:'#efc295',hair:1,hairColor:'#70432a',shirt:1,shirtColor:'#3c5868',pants:0,background:'#da9e6d'})
    ];
    if(gather(t))folks.push(
      person('regular','A regular',61,'Female',5,{hair:7,hairColor:'#afa29a',shirtColor:'#9c4b67',glasses:1}),
      person('next','At the next stool',56,'Male',8,{hair:2,hairColor:'#5f4736',shirtColor:'#c2a346',hat:13})
    );
    return folks;
  }
  const leave=['Step away',()=>closeModal(),'leave'];
  const back=['Back to the room',()=>closeModal(),'back'];
  const meals=['A California burrito','A bean and cheese burrito'];
  function line(p,words,rows){
    show(p.name,'<div class="life-speaker">'+avatar(p,'life-portrait')+'<div><b>'+esc(p.name)+'</b>'+
      text('“'+words+'”')+'</div></div>',[...rows,leave],'talk');
  }
  function order(p){
    if(pocket().supper)return line(p,'Oh, honey, yours is right there. Top of the bag. You want it cut in two?',[
      ['Yes, please',()=>{save({halved:true});line(p,'There. I put foil on both ends so nobody gets the wet half.',[]);},'halve']
    ]);
    line(p,'You walking back up the hill? I can wrap it a little tighter for you.',meals.map((label,i)=>[
      label,()=>{save({supper:label,halved:false});line(p,'Here you go, hon. Mind the salsa. I tucked it in there sideways.',[
        ['Eat at the window',()=>eat('window'),'eat'],['Take it with you',()=>closeModal(),'carry']
      ]);},'order-'+i]));
  }
  function eat(where){
    const food=pocket().supper;
    if(!food)return;
    save({supper:null,halved:false,last:where});
    const words={
      window:'A reflection of Frankie turning on a light appears in the glass, right between the two cars outside.',
      fire:'The last folded bit of tortilla is always the best. The foil throws little pieces of firelight onto the ceiling.',
      table:'One plate for the burrito. Another for the things that fall out when you pick it up.',
      bar:'Two extra napkins land by your elbow just as the bell rings.',
      drive:'You eat on the steps. You can see a tiny light come on at Chicken Lisa’s.',
      share:'Two stools scrape apart just far enough to make space. At the bell, all three of you set your food down.'
    };
    show(food,text(words[where]),[back]);
  }
  const supper=(where,label='Unwrap the burrito')=>pocket().supper&&[label,()=>eat(where),'eat'];
  function meet(p,t){
    const say=(words,rows=[])=>line(p,words,rows);
    switch(p.cherokee){
      case 'alyssa':
        return say(pocket().last==='share'?'I heard you split one three ways. Next time I’m making you a bigger one.':
          'Hey, y’all. Come on in. I can hear you debating what to get all the way from the grill.',[
          [pocket().supper?'Check the bag':'Order a burrito',()=>order(p),'menu'],
          ['Which side is Frankie’s?',()=>say('On your left, through there. Tell my partner he can bring my good tray back anytime.'),'left']
        ]);
      case 'frankie':
        return say(gather(t)?'My friend, you are just in time. Listen. You can tell who it is by how they move the stool.':
          'Alyssa takes that side. I take this one. We meet in the middle about forty times a day.',[
          ['What are you pouring?',()=>say('Wine and beer. No liquor. And cold water with a good deal of lemon, if you like.'),'drinks'],
          ['When do people come in?',()=>say('Five, half past five. By six, if a stool is empty, somebody asks me where the fellow is.'),'when']
        ]);
      case 'bar':
        return say('One second. I need to wipe that down for you. Watch the guy on the far rope.',[
          ['Watch a round',watch,'watch'],
          ['How did you catch that?',()=>say('I can see both TVs in the mirror. I can even do the glasses facing the other way.'),'mirror']
        ]);
      case 'regular':
        return say('I missed one night. One! They had a card going round by six.',[
          supper('share','Split the burrito'),
          ['Did you keep it?',()=>say('It’s on the fridge. I’d only gone to pick my sister up at the airport.'),'card']
        ]);
      case 'next':
        return say('Pull up a stool. We’re about to find out if the referee wears glasses.',[
          ['Watch with them',watch,'watch'],['Make a little room',()=>{save({seat:true});say('That’s it. You leave him just that much space. He’ll be along.');},'room']
        ]);
    }
  }
  function watch(){
    const root=show('The last fall',canvas(154,66,'Two wrestlers circle inside the ropes')+
      text('The bartender turns both televisions up by one tick. Everyone counts along.'),[
      ['One, two…',()=>show('Three',text('A towel lands on the bar. For the first time all evening, the bartender has both hands in the air.'),[back]),'count'],
      ['Keep watching',()=>closeModal(),'stay']
    ]);
    animate(root,(_,n,d)=>FarmCherokeeArt.ring(d,n/8),105);
  }
  function photo(){
    const root=show('The light on Cherokee Lane',canvas(184,110,'Sunbeam over the tiled roofs of a three-story house')+
      text('For a minute the light comes down in a single column. Even the garage door turns gold.'),[
      ['Keep a print upstairs',()=>{save({print:true});closeModal();},'print'],leave
    ]);
    animate(root,(_,n,d)=>FarmCherokeeArt.postcard(d,n/10),120);
  }
  function use(o,t){
    const s=pocket();
    const page=(words,rows=[])=>show(o.label,text(words),[...rows,leave]);
    function single(label,answer,key,value=true){
      return [label,()=>{if(key)save({[key]:value});page(answer);},key||'stay'];
    }
    switch(o.id){
      case 'beam':return photo();
      case 'steps':return page('One flight outside. Another inside. When you get home late the first thing you see is the light above the stairs.',[
        supper('drive','Sit on the steps and eat'),['Look up at the roof',photo,'view']]);
      case 'box':return page(s.paper?'There’s a clean rectangle in the dust where the old paper used to lie.':'A stack of papers in the garage. On the back of one is a lopsided drawing of the house.',[
        !s.paper&&single('Carry it up to the kitchen','The page folds along a line between the first and second floors.','paper')]);
      case 'laundry':return page('A sheet goes round the dryer. Every few turns, a red sock appears in the little window.',[
        single('Wait for the sock','Five turns. There. Red as a stoplight.')]);
      case 'fire':return page('The light from the fireplace just reaches the foot of the couch.',[
        supper('fire'),single('Sit on the carpet','There’s a warm patch right where you remembered it.')]);
      case 'table':return page(s.drawing?'The drawing is still under the fruit bowl.':s.paper?'Your drawing has a garage and three roofs. The tall tree on the right almost fits.':
        'The kitchen counter stays cool long after the sun comes in. There’s a pencil here, but all the paper is downstairs.',[
        supper('table'),s.paper&&!s.drawing&&single('Draw in the sunbeam','One stroke of yellow, from the corner of the paper to the steps.','drawing')]);
      case 'glass':return page('From the top floor the trees have a horizon behind them. You can see over all those little red roofs.',[
        ['Watch the sunlight',photo,'view'],single('Open the window','For a few seconds the whole house smells like the tree outside.')]);
      case 'frame':return page(s.print?'A little square of afternoon light, even in the dark.':'An empty frame leans against a stack of books.',[
        s.print&&['Look at the print',photo,'print'],s.drawing&&single('Put the drawing beside it','In the drawing, the shaft of sunlight is wide enough to live in.','framed')]);
      case 'coffee':return page('Good Source Coffee. From under the awning you can hear the grinder stop and the first few bars of a song.',[
        single('Sit outside','One sip. The rest of the song. A shadow from the awning moving down your shoe.')]);
      case 'empty':case 'empty2':return page(o.id==='empty'?'There’s nothing behind the paper on the glass except bare floor and the shadow of an old sign.':
        'The shop is empty. Two sets of painted footprints lead in from the front door and stop.',[
        single('Cup your hands around your eyes','In the reflection, the warm windows at Chicken Lisa’s fill the whole shop.')]);
      case 'menu':return page('Chicken Lisa’s and Your Mexican Favorites. Charbroiled chicken, burritos and a big squeeze bottle of salsa. Alyssa is at the counter.',[
        ['Order with Alyssa',()=>order(FarmElsewhere.locals('cherokee-lisa',t)[0]),'order']]);
      case 'window':return page('From this table you can see the left-hand door open every time somebody goes over to Frankie’s.',[
        supper('window'),single('Watch the plaza','A little kid steps only on the dark squares, all the way down the sidewalk.')]);
      case 'tv':return watch();
      case 'stools':return page(s.seat?'Someone has left a little space beside you.':gather(t)?'The five o’clock crowd is here. One of them slides a coaster down the bar to you.':
        'The regulars come in around five. Frankie has set out a coaster for each one.',[supper('bar'),['Watch the televisions',watch,'watch']]);
    }
  }
  return {has,make,locals,meet,use,gather,locked};
})();
