/* The midnight shipping forecast. Each harbor contributes one
   sound and a piece of entirely local news. You can hear the show back
   at Radio Room B. Workbenches are optional and can be played again. */
'use strict';
window.FarmSkyLoft=(()=>{
  const S=FarmSky,H=FarmSkyHands,T=FarmSkyTale,A=FarmSkyArt;
  const {name,crew,page,film,book,leave,now,state,update,group,mark,ports}=S;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const tags=['WEST WIND EAST','HIGH MIDDLE LOW','REEL CUT SCREEN','SUN WATER SHADE',
    'CHAIRS BOARD SCHOOL','CLOTH STRING FLY','LEFT PAGES RIGHT','PLATE TABLE PLATE'].map(x=>x.split(' '));
  const work=[
    ['Three weather vanes','Get a dry sheet across the roofs.','Turn the west vane','Send up the washing','Turn the east vane'],
    ['The bell keeper','Answer somebody who can’t hear you call.','Ring the small bell','Ring the middle bell','Ring the great bell'],
    ['The last twenty seconds','Make a little film and sit in the dark.','Choose a reel','The cutting room','See the picture'],
    ['Life in an eggshell','Grow something for the other side of the sea.','Under the sun','A tin cup of rain','The patch of shade'],
    ['The very last seating plan','Find six places in the retiring schoolmaster’s class.','Six desks','Write on the blackboard','Who’s in the class?'],
    ['Tails and knots','Fly a kite to the other side of town.','Choose the paper','Wind the string','Take it outside'],
    ['The book with two beginnings','Read two sides of an argument in order.','From the left','The librarian’s pencil','From the right'],
    ['Two places at the table','Tell Ruth what happens at your house at supper.','The plate on this side','Pass it across','The plate on the other side']
  ];
  const tagsOf=['Sheets','Bells','Reels','Sprouts','Desks','Kites','Books','Plates'];
  const tag=(n,i)=>tags[n][i],label=(n,i)=>work[n][2+i];
  const workTitle=n=>work[n][0];
  const title='The midnight shipping forecast';
  const started=n=>!!state().lofts?.[n];
  const count=()=>work.filter((_,n)=>started(n)).length;
  const current=(n,fresh)=>state().bench?.[n]??fresh;
  const keep=(n,s)=>group('bench',n,s);
  const drive=n=>['Back to the room',()=>locate(n,'upper'),'room'];
  const seal=n=>['Go to the logbook',()=>journal(n),'page'];
  const more=['Radio Room B',()=>radio(),'radio'];
  const methods=()=>[FarmSkyAir.wind,FarmSkyAir.bell,FarmSkyReel.film,FarmSkyReel.seed,
    FarmSkySchool.desks,FarmSkySchool.kite,FarmSkySalt.library,FarmSkySalt.supper];
  function locate(n,place='dock'){
    if(n>S.furthest())return S.log();
    if(S.port()!==n||!S.begun())S.land(n);
    S.travel('sky-'+place+n);
  }
  const play=(n,i=1)=>methods()[n](i);
  function use(n,key){
    if(key==='journal')return journal(n);
    if(key==='post')return postcard(n);
    if(!/^work[0-2]$/.test(key))return;
    play(n,Number(key.at(-1)));
  }
  function finish(n,record,lines,pic,extras=[]){
    const first=!started(n);
    group('lofts',n,record);
    if(first){
      mark('room'+n,ports[n]+' · '+workTitle(n));
      if(count()===8)mark('forecast','A midnight broadcast from the Upstairs Ocean.');
    }
    page(workTitle(n),lines,[
      ...extras,[first?'Send the report':'Play this report',()=>onAir(n),'report',ports[n]+' · Radio Room B'],
      count()===8&&['All eight ports',()=>radio(),'all','The whole broadcast'],
      ['Play again',()=>{keep(n,null);play(n);},'again'],seal(n),drive(n),book,now
    ],pic||film('pier',H.byPort(n),n),{score:'teacup',note:count()+' / 8 · '+title});
  }
  const mail=[
    ['debbie','breezy','On the back of an old meter reading, in Debbie’s handwriting.',
      'If you see me up there in the afternoon, can you wave? I’m trying to find out how far a person can see from down here.',
      'I waved with a pillowcase. She waved back with a towel. Everybody watching thought we were arguing about the weather.'],
    ['sakura','erin','A strip of paper tucked into a red bell.',
      'Wolkes, the whole intersection is full of people who don’t know which direction to let the ambulance through. Can you come stand on a chair and point?',
      'We’ve settled it. If it has wings on the side, you stop. We’ve got a lot of very confident ducks.'],
    ['avery','leda','A ticket folded around a strip of black film.',
      'When the picture ends can you keep the lights off until the names go by? My sister put the sandwiches out. She’s in the third column.',
      'Every time I see the word Catering I’m going to wonder if anybody remembered to make her a plate. I did. It’s in the little fridge.'],
    ['isha','serina','A label with the picture rubbed off.',
      'Will you please ask them to quit calling these annuals? I’ve been trying to tell these people this is the third year I’ve met this particular one.',
      'We took a photograph. We’ll be here again in June in exactly these hats.'],
    ['vanessa','jami','A slip asking a parent to explain an absence.',
      'I couldn’t go. He was finally cleaning out his desk and I knew he’d ask me whether I wanted the whistle.',
      'He put it in the drawer of your desk. I blew into it very gently to see whether it still had recess in it.'],
    ['chris','jaimie','A little tail sewn onto the hem of a letter.',
      'If the roof goes, remember I was against testing it on the roof. If it works I’d be grateful if you’d save the first one for my dad.',
      'We took it down to the playground. Your dad’s up there now. He says to tell you he can see where you live.'],
    ['eva','charles','Two facing pages have been sewn together.',
      'There’s a woman at the counter who wants another copy so that when she gets to the end of it there’ll be one more.',
      'I showed her the shelf where the person who wrote it keeps all the books she likes. There’s a whole afternoon gone.'],
    ['jenni','kira','A grocery list on a brown paper sack.',
      'Will you tell the little girl with the boat that if she’d like to stay she can? We can put the two tables together the long way.',
      'She came by to see how long that would be. She measured it in elbows. It’s long enough.']
  ];
  function postcard(n){
    const [writer,reader,intro,body,answer]=mail[n];
    const read=state().postcards?.[n];
    const pass=()=>{
      group('postcards',n,true);
      if(!read)mark('post'+n,name(writer)+' & '+name(reader)+' · '+ports[n]);
      postcard(n);
    };
    page(name(writer)+' & '+name(reader),[intro,[writer,body],read?[reader,answer]:null],[
      !read&&['Take it to '+name(reader),pass,'pass'],
      read&&['Take them both sailing',()=>{
        S.update({crew:[writer,reader,crew().find(k=>k!==writer&&k!==reader)]});
        if(S.aboard()&&S.area()!=='sky-sea')FarmGame.recast();
        FarmSkyCrew.together(()=>postcard(n));
      },'sailpair'],seal(n),drive(n),book,leave
    ],film('pier',[writer,reader],n),{note:ports[n]+' · '+Object.keys(state().postcards||{}).length+' of eight notes delivered'});
  }
  const underside=[
    'A small child is trying to whistle. This evening two notes in a row. Tomorrow three, possibly.',
    'A bus going slowly enough to rock somebody to sleep. You can tell when the driver turns the corner by the soft noise the driver’s keys make against the window.',
    'Popcorn. It takes only six seconds for the first kernel to go and another three for it to start sounding like a round of applause.',
    'A tomato splitting. Very faint. You put an ear to the glass just in time to hear the other one do it.',
    'A chorus of voices chanting the times tables. One knows the words to the next verse and is kindly singing them both.',
    'A drawing pin as it rattles all the way down the tin roof. A pause. A small boy on the pavement calls up, “Another one!”',
    'Somebody at the back of a very large and empty room pulls out a wooden chair. From much farther away, another.',
    'A spoon against the lip of a bowl. She likes to lean the bowl up against her chin to get the last of it.'
  ];
  const calls=[[0,1],[0,2,4],[4,2,0,1],[3,1],[0,2,1,2],[4,3,2],[3,2,1,0],[0,1,2,4]];
  function below(n){
    const doIt=()=>FarmScore.phrase(calls[n],n%2===0);
    page('Under '+ports[n].replace(/^The /,'the '),underside[n],[
      ['Again',doIt,'play'],['Find what floated down',()=>FarmSkyCrew.lost(n),'lost'],drive(n),book,leave
    ],film('ocean',crew(),n),{score:'columns'});
    doIt();
  }
  function journal(n){
    if(n>S.furthest())return S.log();
    page(T.doors[n],[work[n][1],started(n)?state().lofts[n].line:'A pencil on a length of string. The label on the cover says to write in your own language.'],[
      [started(n)?'Back to the workbench':'Give it a try',()=>play(n),'work',workTitle(n)],
      started(n)&&['Start it over',()=>{keep(n,null);play(n);},'reset','Your last report stays on the air.'],
      ['An envelope',()=>postcard(n),'post',mail[n].slice(0,2).map(name).join(' & ')],
      ['Under the pier',()=>locate(n,'deep'),'below'],started(n)&&['Read your report',()=>onAir(n),'report'],
      more,drive(n),book,leave
    ],film('pier',H.byPort(n),n),{note:ports[n]+' · '+count()+' reports'});
  }
  function radio(){
    const broadcast=count()===8;
    page(title,[['breezy',broadcast?'Okay. We have everybody. Can we turn off the big light?':
      'Have you got a good window? Turn your radio down a little. I’m going to tell you what’s happening outside it.'],
      broadcast?'A hand comes out of the dark to set the needle down.':'Airmail arrives each time you finish something upstairs in a harbor.'
    ],[
      broadcast&&['Listen from the beginning',()=>onAir(0,true),'show','Eight reports and a sign-off'],
      ...work.map((v,n)=>n<=S.furthest()&&[ports[n],()=>started(n)?onAir(n):journal(n),'tune'+n,
        started(n)?'On the air · '+tagsOf[n]:v[0]]),
      ['Back to the studio',()=>FarmPage.open('row-signal'),'studio'],book,now,leave
    ],(a,i)=>studio(a,i,-1),{score:'teacup',note:count()+' / 8 · Radio Room B'});
  }
  function studio(a,i,n){
    const {r,e,box,f}=a;
    const dark=n>3?black:ink;
    a.fade(0,113,[dark,violet,grape,iris,cloud]);
    for(let j=0;j<30;j++)r(FarmArt.noise(j,2)%210,FarmArt.noise(j,6)%70,1,1,cream);
    FarmSkyFilm.lineOfRoofs(a,i,94);
    for(let j=0;j<6;j++)r(5+39*j,0,5,90,black);
    r(0,66,210,4,dark);box(69,5,73,16,wine,ink,red);a.text(105,11,'ON AIR',pearl);
    S.person(a,n<0||n===8?'debbie':'breezy',47,105,'right',0,2.13);
    S.person(a,n<0||n===8?'breezy':mail[n][0],161,105,'left',0,2.13);
    for(let x of [74,133]){
      r(x-1,63,3,29,black);e(x,64,6,11,black);e(x,64,4,9,silver);
      for(let j=0;j<4;j++)r(x-3,59+j*3,7,1,deep);r(x,73,1,16,sand);
    }
    r(0,87,210,26,plum);r(0,87,210,2,sand);
    box(58,84,94,27,deep,ink,cream);
    for(let j=0;j<8;j++){
      let x=63+11*j;
      r(x,89,7,14,black);
      if(started(j)){
        const v=(n===j||n<0||n===8)?7+A.pulse(i+j,5,.6):2;
        r(x+1,102-v,5,v,v>10?pink:mint);r(x+1,105,5,2,gold);
      }
    }
  }
  function onAir(n,series=false){
    if(n===8)return signOff();
    if(!started(n))return journal(n);
    const record=state().lofts[n],writer=mail[n][0];
    page(ports[n],[['breezy',record.line],[writer,record.reply]],[
      series&&[n<7?'Next · '+ports[n+1]:'Good night',()=>onAir(n+1,true),'next'],
      ['Listen again',()=>onAir(n,series),'again'],['Back to the harbor',()=>locate(n,'upper'),'room'],more,book,leave
    ],(a,i)=>studio(a,i,n),{score:'teacup',note:'Radio Room B · '+(n+1)+' / 8'});
    FarmScore.phrase(record.cue||calls[n],true);
  }
  function signOff(){
    if(count()!==8)return radio();
    if(!state().signoff){update({signoff:true});mark('signoff','Radio Room B stayed on a little longer than usual.');}
    page('Good night',[
      ['breezy','And that’s it for shipping. From all of us here, wherever you are, good night.'],
      'The red light stays on.',
      ['debbie','You’ve got to let go of it.'],
      ['breezy','I know. Tonight I was thinking about the last person in the car.'],
      'She takes the rubber band off the newspaper and opens it to the little notices.',
      ['breezy','We’ve got a free washing machine going on Station Row. You’ve got to come and get it.']
    ],[
      ['Let her read',()=>S.home(),'home','Home in the present'],['Stay up',radio,'again'],leave,book
    ],(a,i)=>studio(a,i,8),{score:'daywater'});
    FarmScore.choir();
  }
  return {label,tag,work,play,workTitle,use,below,current,keep,finish,locate,seal,started,count,postcard,radio,onAir,journal,
    drive,more,studio,signOff};
})();
