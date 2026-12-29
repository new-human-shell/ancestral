/* A civil date, a key ring and one rainy apartment hunt. Debts, keys and
   messages here belong only to this particular copy of the little world. */
'use strict';
window.FarmIVHistory=(()=>{
  const {get,scene,text,show,open,event,fine,group}=FarmPage;
  const day=t=>t.year*10000+(t.month+1)*100+t.day;
  const read=()=>get('ivHistory',{});
  const save=patch=>FarmLife.merge({ivHistory:{...read(),...patch}});
  const jason=()=>FarmLife.role==='jason'&&!FarmLife.visiting;
  const rooms={'iv-erin':'iv-houses','iv-bungalow':'iv-houses','iv-lease':'iv-abrego','iv-hive':'iv-beehive'};
  const interior=id=>id==='iv-room'||Object.hasOwn(rooms,id);
  const storm=t=>day(t)>=20150912&&day(t)<=20150919;
  const clouds=t=>storm(t)?4:day(t)>=20150909&&day(t)<=20150911?t.day-8:0;
  const chapter=t=>day(t)>=20150909&&day(t)<=20150930;
  const marker=t=>({20170818:'Friday',20170820:'Sunday',20170821:'Eclipse'})[day(t)];
  const shared=t=>day(t)>=20110101&&day(t)<=20150420;
  // Looking back from the future must not evict the player before the chat.
  function hunt(t){
    const s=read(),d=day(t);
    if(!s.invited||s.invited>d)return {};
    return s.spare>d?{...s,spare:null,settled:false}:s;
  }
  function access(id,t){
    const d=day(t),s=hunt(t);
    if(id==='iv-bungalow')return chapter(t)&&!!s.viewing;
    if(!jason())return false;
    if(id==='iv-erin')return shared(t);
    if(id==='iv-lease')return chapter(t)&&!s.invited;
    if(id==='iv-hive')return d<=20171111&&(d>=20151001||s.spare&&s.spare<=d);
    return false;
  }
  function keys(t=FarmDay.time()){
    return [['iv-erin','The duplex · Erin'],['iv-lease','Abrego Road'],['iv-hive','The Beehive']]
      .filter(([id])=>access(id,t)).map(([,name])=>name);
  }
  // A visitor can see each version of these rooms without acquiring any
  // story keys or changing the apartment hunt.
  function blocked(area,t){
    if(interior(area)&&window.FarmNameless?.active)return null;
    if(area==='iv-room'&&!FarmIV.room(t))return 'iv-abrego';
    return Object.hasOwn(rooms,area)&&!access(area,t)?rooms[area]:null;
  }
  const leave=['Step away',()=>closeModal(),'leave'];
  const go=(label,id)=>[label,'iv-'+id,id];
  const message=['Indian Provokers · group chat',()=>chat(),'iv-chat'];
  const office=go('Find the rental office','houses');
  const bell=go('Walk to the Beehive','beehive');
  const again=['See the messages',()=>chat(),'iv-chat'];
  const contact=(key,line)=>'<div class="life-speaker">'+avatar(FarmIV.actor(key),'life-portrait')+
    '<div><b>'+esc(FarmIV.actor(key).name)+'</b>'+text(line)+'</div></div>';
  function phone(t=FarmDay.time()){
    return (storm(t)||chapter(t)&&hunt(t).invited)?message:false;
  }
  function chat(){
    const t=FarmDay.time(),s=hunt(t);
    if(!phone(t))return scene('Indian Provokers','The thread starts when the rain does, September 12–19, 2015.',[leave]);
    if(s.invited){
      const done=s.spare&&s.spare<=day(t);
      return show('Indian Provokers',fine((s.party==='sleep'?'Sleepover':'Hangout')+' · '+s.food)+
        contact('michelle',done?'I can carry the big box. Race you upstairs!':s.clue?'Two windows? No. Five arches, all on the same balcony.':'Go to the rental office. Take the path off Abrego.')+
        contact('breezy',done?'I dibs the spot under the window. I dibsed it yesterday.':s.clue?'I can see red tiles from here. I’m waving. Can you see me?!':'Ask for a look inside the bungalow. I think they left a forwarding address.'),[
          done||s.clue?bell:office,!s.clue&&s.viewing&&go('Look inside the bungalow','bungalow'),leave
        ],'iv');
    }
    show('Indian Provokers',fine('September '+t.day+' · Isla Vista')+
      contact('breezy','I have four mugs and a board game and I PROMISE I’ll let somebody else win.')+
      contact('michelle','Indoor plans? The whole bike path is underwater.')+
      contact('bagel','Please tell the warrior that the bagels are getting wet.'),[
        ['Plan a group hangout',()=>plan('hang'),'hang'],['Plan a sleepover',()=>plan('sleep'),'sleep'],leave
      ],'iv');
  }
  function plan(party){
    const sleep=party==='sleep';
    function send(food){
      const t=FarmDay.time();
      if(!storm(t)||hunt(t).invited)return chat();
      if(!save({invited:day(t),party,food,viewing:false,clue:false,spare:null,settled:false}))return;
      event('iv-rain','I invited the Indian Provokers over and lost the apartment on Abrego.');
      open('iv-abrego');
      show('A key turns',text('Sent. Three little checkmarks appear.')+
        text('A knock. Your things are set out in two boxes under the eaves. You’ve been kicked out of the apartment. The lock has already been changed.')+
        contact('michelle','I’ve got the boxes. Go find us a dry place.'),[office,again,leave],'iv');
    }
    scene(sleep?'A sleepover on Abrego':'All four of us','Once you send the invitation everybody will head over to your place.',[
      [sleep?'Bring blankets and cocoa':'Bring noodles',()=>send(sleep?'Blankets and cocoa':'Noodles'),'food'],
      [sleep?'Bring pillows and bagels':'Bring ice cream',()=>send(sleep?'Pillows and bagels':'Ice cream'),'treats'],
      ['Back to the thread',chat,'thread']]);
  }
  function rental(t){
    const s=hunt(t);
    if(!chapter(t)||!s.invited)return scene('The rental office',[
      'A board full of old listings. One seems to have been taken down in a hurry.',
      'Someone has written “September 12, 2015 · Indian Provokers” in the space it left.'
    ],[storm(t)&&message,['Check the key ring',keyring,'keys'],leave]);
    if(s.spare)return scene('The rental office','A drawing of a bee on the board. Underneath, “TAKEN.”',[bell,again,leave]);
    if(s.clue)return scene('The rental office','You have a scrap of paper with five arches on it. Look for a tiled house with a balcony.',[bell,again,leave]);
    scene('Rooms for rent','Only one listing is legible in the rain. “Bungalow. Dry, except for the kitchen.” The agent waves you toward the blue door.',[
      ['Inspect the bungalow',()=>{if(save({viewing:true}))open('iv-bungalow');},'inspect'],again,leave]);
  }
  function search(){
    if(!save({clue:true}))return;
    scene('Inside the kitchen drawer',['A forwarding slip is stuck to the bottom. The ink has run. Somebody has drawn a little bee under five arches.',
      'On the back, “Ring twice for the upstairs apartment.”'],[bell,again,leave]);
  }
  function ring(t){
    const s=hunt(t);
    if(!s.clue||!chapter(t)||s.spare)return open('iv-beehive');
    scene('Through the rain','The five arches on the balcony match your drawing. The bell cord is just long enough.',[
      ['Ring once',()=>scene('One buzz','Somebody calls down, “Parcels go around back!”',[
        ['Check the forwarding slip',()=>ring(t),'retry'],leave]),'once'],
      ['Ring twice',()=>{
        if(!save({spare:day(t)}))return;
        event('iv-lease','I found the upstairs apartment at the Beehive.');
        const inside=jason();
        if(inside)open('iv-hive');
        show('A bee on a brass tag',text(inside?'A spare key comes down in a sock. You can use it tonight. Your lease runs from October 1, 2015 through November 11, 2017.':
          'A spare key comes down in a sock for Jason. You helped find a dry place for everybody.')+
          contact('bagel','Good. Now somebody show the warrior where to put the '+s.food.toLowerCase()+'.'),[
            inside&&['Unpack together',settle,'unpack'],again,leave
          ],'iv');
      },'twice'],leave]);
  }
  function settle(){
    const s=hunt(FarmDay.time());
    if(!s.spare)return scene('By the window','A bee-shaped key tag rests in an empty saucer.',[leave]);
    if(!save({settled:true}))return;
    event('iv-unpacked','The first night at the Beehive was dry.');
    scene(s.party==='sleep'?'The first sleepover':'Four chairs',[
      s.food+'. Michelle has carried everything up in one trip. Breezy has claimed the spot under the window.',
      s.party==='sleep'?'Two blankets make a roof over the sofa. Bagel checks it for leaks with a teaspoon.':'By the third round even Breezy admits the board game is missing a piece.'
    ],[leave]);
  }
  function keyring(){
    const t=FarmDay.time(),names=keys(t);
    scene('Key ring',names.length?names:'No keys on the ring today.',[
      phone(t),go('The rental office','houses'),leave]);
  }
  function entry(t){
    const s=hunt(t);
    if(access('iv-hive',t))return go('Unlock the upstairs apartment','hive');
    if(chapter(t)&&s.invited&&!s.spare)return s.clue?['Try the bell cord',()=>ring(t),'ring']:office;
    return false;
  }
  function abrego(t){
    if(!blocked('iv-lease',t))return open('iv-lease');
    if(chapter(t)){
      const s=hunt(t);
      return scene('Abrego Road',s.invited?'A new lock. Your things are outside under the eaves.':'Rain has darkened the mat at the door.',[
        s.invited&&(!s.clue?office:bell),phone(t),leave]);
    }
  }
  function where(key,t){
    const d=day(t),h=t.minutes/60;
    if(key==='erin')return d<20110101?null:shared(t)&&!blocked('iv-erin',t)?'iv-erin':'iv-houses';
    if(key==='breezy'&&d>=20150501&&d<20150613)return 'iv-street';
    if(key==='breezy'&&(d<20150910||d>20170821))return null;
    if(key==='michelle'&&(d<20150909||d>=20160101))return null;
    if(key==='bagel'&&(d<20150911||d>20170821))return null;
    if(['debbie','avery'].includes(key)&&(d<20160222||d>20170821))return null;
    if(['helen','lauren'].includes(key)&&d<20151001)return null;
    if(['breezy','michelle','bagel'].includes(key)){
      if(storm(t))return 'iv-abrego';
      if(d<=20150911)return 'iv-street';
      if(key==='bagel'&&h>=6&&h<11&&t.year<2017)return 'iv-plaza';
    }
    if(['breezy','bagel','debbie','avery'].includes(key)&&marker(t))return 'iv-houses';
    if(d>=20150920&&d<=20170821&&['debbie','breezy','bagel','avery','michelle'].includes(key)&&h>=11&&h<17)
      return 'iv-houses';
    if(key==='bagel'&&d>=20150920&&t.year<2017&&h>=20.5&&h<23.5)return 'iv-labyrinth';
    if(t.year===2017&&['breezy','bagel','debbie','avery'].includes(key)&&h>=17)return 'iv-houses';
    return undefined;
  }
  function style(key,t,a){
    if(key==='bagel'&&where(key,t)==='iv-labyrinth')return {...a,pockets:true};
    if(key==='erin')return {...a,pendant:'chai',hairColor:shared(t)?a.hairColor:'#306fd3'};
    if(key==='breezy')return {...a,hairColor:'#f5cd69',glasses:t.day%2?2:0,glassesColor:'#201828',
      shirtColor:['#f15569','#3cc2b7','#d461bd'][t.day%3],detail:1,shirt:4};
    return a;
  }
  function affection(key,t=FarmDay.time()){
    const d=day(t);
    if(!jason())return 0;
    if(key==='erin')return shared(t)?3:0;
    if(key==='michelle'&&d<20150910)return 0;
    if(!FarmIV.where(key,t))return 0;
    return ({michelle:2,breezy:2,avery:2,bagel:1,debbie:1})[key]||0;
  }
  const kind={
    erin:['She opens both arms. For a while neither of you lets go.','She smiles and kisses you back.','She takes your hand. You finish the walk to the kitchen that way.'],
    breezy:['“Only if I get two.” A dozen bright bracelets slide down your back.','She gives you a quick kiss on the cheek and takes off down the street.','She slips her hand into yours. “Now you have to come to the church picnic.”'],
    michelle:['She hugs you hard enough to lift your heels off the ground.','She kisses you on the cheek, then challenges you to a sprint.','She takes your hand and turns it into a running start.'],
    avery:['Halfway through the hug she remembers what she came to tell you. Then she forgets again.','A quick kiss on the cheek. “Wait, was that our bus?”','She grabs your hand. “Come see this!” Halfway there she remembers something even better.'],
    debbie:['“Of course.” It’s the long, quiet hug of a best friend.'],
    bagel:['She tears the warm bagel precisely in half and gives you the bigger half. “Don’t make a thing of it.”']
  };
  function gesture(p,t){
    if(!jason()||!kind[p.ivKey]||p.ivKey!=='erin'&&!affection(p.ivKey,t))return false;
    const k=p.ivKey;
    const answer=i=>{
      const now=FarmDay.time();
      if(!affection(k,now))return scene(p.name,'“No, thank you.”',[leave]);
      scene(p.name,kind[k][i],[leave]);
    };
    if(k==='bagel')return ['Share breakfast',()=>answer(0),'share'];
    if(k==='debbie')return ['Ask for a hug',()=>answer(0),'hug'];
    return group('A little closer',[
      ['Offer a hug',()=>answer(0),'hug'],['Ask for a kiss',()=>answer(1),'kiss'],['Offer your hand',()=>answer(2),'hand']]);
  }
  function words(key,t,fallback){
    if(storm(t))return {breezy:'Hey! Over here! I started a group chat. Check your phone!',michelle:'Wait up! Did you see my message?',bagel:'Psst. Tell the warrior to check his phone.'}[key]||fallback;
    if(key==='breezy'&&day(t)<20150613)return (jason()?'JASON!':'HEY!')+' I knew it was you! I waved so hard I nearly lost a bracelet.';
    if(key==='breezy'&&day(t)===20150910)return 'I’m BACK! You missed me. Go ahead, admit it.';
    if(key==='avery'&&day(t)===20170330)return 'I was going to tell you one thing. Then I thought of about eighty others. Walk with me?';
    if(key==='avery'&&day(t)===20160318)return 'Oh! You found me. Can I send you something? Wait, stay right here. I want to see your face when you get it.';
    if(key==='debbie'&&day(t)===20161012)return 'Can you believe that whole conversation fits on a phone? I was there and I can’t.';
    if(key==='debbie'&&day(t)===20160222)return 'Oh, hey! I’ve already talked to everybody. We’re meeting at the house. Walk with me?';
    if(key==='avery'&&t.minutes>=60)return 'I have a plan for tonight! Wait. Did you see that dog? What was I saying?';
    if(key==='debbie'&&FarmIV.where(key,t)==='iv-houses')return 'Breezy has the keys. Bagel has the food. I found Avery. You can come if you want. We’ll take care of it either way.';
    return fallback;
  }
  function special(t){
    switch(marker(t)){
      case 'Friday':return scene('Friday · August 18',['The folding table is blocking the entrance. Somebody wants to know whose bright idea it was to hold the party here. You’re in trouble.',
        'On the last paper plate, “Good Friday, say it was a good one.”'],[
          ['Own up',()=>friday('You take the blame. Debbie takes one end of the table.'),'own'],
          ['Start clearing the steps',()=>friday('Avery folds the legs while you and Breezy lift.'),'clear'],leave]);
      case 'Sunday':return scene('Sunday · August 20','“Easter eggs or Wester eggs?” Two little nests have appeared at opposite ends of the courtyard.',[
        ['Check the east side',()=>egg('east'),'east'],['Check the west side',()=>egg('west'),'west'],leave]);
      case 'Eclipse':return scene('Monday · August 21','The Great American Eclipse. Even at noon the palm casts a hundred thin crescents. A sheet of white paper waits under the colander.',[
        ['Catch the crescents',()=>{event('iv-eclipse','We caught the shadow of the eclipse on a sheet of paper.');
          scene('August 21, 2017','One for every hole. You pass the paper around the table. For a whole minute everybody’s quiet.',[leave]);},'catch'],
        ['Go to the CEP','cep-court','lab'],leave]);
    }
  }
  function friday(line){
    event('iv-friday','Good Friday, say it was a good one.');
    scene('The steps are clear',[line,'On the back of the plate, in small letters, “See you Sunday.”'],[leave]);
  }
  function egg(side){
    const east=side==='east';
    event('iv-egg-'+side,east?'I found the Easter egg.':'I found the Wester egg.');
    const both=get('discoveries',[]).includes('iv-egg-'+(east?'west':'east'));
    scene(east?'The Easter egg':'The Wester egg',[east?'A yellow egg. Half a sun cut from black paper.':'A blue egg. Half a moon cut from yellow paper.',
      both?'The two halves fit. Someone wrote “Tomorrow. Bring a colander.”':'Something’s missing. Check the other nest.'],[leave]);
  }
  function use(id,t){
    switch(id){
      case 'duplex':return !blocked('iv-erin',t)?open('iv-erin'):scene('The duplex','The door is locked.',[leave]);
      case 'office':return rental(t);
      case 'vacancy':return !blocked('iv-bungalow',t)?open('iv-bungalow'):rental(t);
      case 'iv-date':return special(t);
      case 'east':case 'west':return egg(id);
      case 'drawer':return search();
      case 'drip-pan':return scene('An enamel basin','Plink. Plink. A note floats in the bottom. “Check the kitchen drawer.”',[leave]);
      case 'dry-box':return scene('By the window','The cardboard is dry on three sides. On the fourth it has become part of the wall.',[leave]);
      case 'iv-thread':return phone(t)?chat():scene('A little phone','Three missed calls. There’s a bank of dark clouds out over the channel.',[leave]);
      case 'iv-mugs':return scene('Two mugs','Two chipped mugs on a shelf just low enough to reach. One still has tea in it.',[leave]);
      case 'iv-sofa':return scene('The sofa','A second pair of slippers underneath. A book lies open between the two cushions.',[leave]);
      case 'iv-balcony':return scene('Five arches','A bicycle bell down on the street. You can see all the way to the line at Bagel Cafe.',[go('Go down to Trigo','plaza'),leave]);
      case 'iv-boxes':return settle();
      case 'iv-keys':return keyring();
      case 'iv-mat':return scene('First night','There’s a sun-shaped stain on the floor where a mattress might go one day.',[leave]);
      case 'iv-friends':{
        const stamp=FarmVoid.postmarks(FarmPocket.date())[0];
        if(stamp)return scene(stamp.names+' · '+stamp.title,stamp.detail,[leave]);
        if(day(t)<20160222)return scene('On the back of an envelope','A hand-drawn map of the block. The balcony has five arches, carefully counted in pencil.',[leave]);
        if(day(t)>20170821)return scene('On the back of an envelope','The writing has faded. You can still see little check marks beside everybody’s name.',[leave]);
        return scene('On the back of an envelope','Debbie’s list. “Keep Breezy’s bracelets out of the sink. Pick up bagels. Go back for Avery.” Everything is checked off.',[leave]);
      }
    }
  }
  return {interior,storm,clouds,marker,chapter,shared,keys,blocked,chat,phone,keyring,where,style,affection,gesture,words,abrego,entry,use};
})();
