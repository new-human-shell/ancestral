/* Changing places is free. The person at the handle becomes the
   walking character. The other two can be found on the same landing. */
'use strict';
window.FarmSkyCrew=(()=>{
  const S=FarmSky,H=FarmSkyHands,{name,actor,crew,person,page,film,found,mark,group,state,book,leave,now}=S;
  const {keys,stories,byPort,at,trick,job,home,schedule}=H;
  const districts=['Station Row','The Green Line','Five to twelve','Bookbindery'];
  const groups=[keys.slice(0,7),keys.slice(7,19),keys.slice(19,31),keys.slice(31)];
  const options=['At the handle','On the left','On the right'];
  const district=k=>groups.findIndex(g=>g.includes(k));
  const backTo=fn=>['Back',fn,'back'];
  function three(a,n,roster){
    const {r,e}=a,{ink,red,mint,plum,cream,wood,gold,deep,pink,sea}=FarmSkyArt.C;
    FarmSkyArt.skyline(a,n,S.port(),62);
    r(0,62,a.w,51,deep);
    for(let i=0;i<18;i++)r((i*73+n)%a.w,63+(i*7)%41,15,2,sea);
    for(let j=0;j<5;j++)r(0,86+j*6,a.w,5,j%2?plum:wood);
    for(let i of [18,189]){
      r(i,9,4,83,ink);r(i+1,9,2,83,cream);r(i-4,11,13,8,red);
      r(i,15,5,1,pink);e(i+2,7,3,3,gold);
    }
    for(let j=0;j<3;j++){
      const x=52+j*53,k=roster[j];
      e(x,88,17,4,plum);person(a,k,x,88,n%23<12?['right','left','down'][j]:'down',0,1.5);
      if(found(k))FarmSkyArt.sparkle(a,x+12,45,n);
      a.text(x,98,name(k).toUpperCase(),j?cream:mint);
    }
  }
  function arrange(team){
    S.update({crew:team});
    if(S.aboard()&&S.area()!=='sky-sea')FarmGame.recast();
  }
  function pick(back,place=-1,town=0){
    const now=crew(),lead=now[0];
    const close=['Ready',back,'ready'];
    if(place<0)return page('Three places',[
      name(lead)+' has the handle. Pick a place to change who sits there or to trade places.',
      'You’ll walk as the person at the handle. A crossing that’s already underway keeps its original crew.'
    ],[
      ...now.map((k,i)=>[name(k),()=>pick(back,i,district(k)),'seat'+i,options[i]+' · '+trick(k)[0]]),
      ['Stay a while',()=>together(()=>pick(back)),'pair'],close
    ],(a,n)=>three(a,n,now));
    const choose=k=>()=>{
      const i=now.indexOf(k),j=now[place];
      if(i>=0)now[i]=j;
      now[place]=k;arrange(now);
      if(j===k||i>=0)return pick(back);
      page(name(k),[[k,stories[k][3]]],[
        ['Who else?',()=>pick(back),'more'],['What got away?',()=>details(k,()=>pick(back)),'lost'],close
      ],(a,n)=>three(a,n,now),{note:trick(k).join(' · ')});
    };
    const sorted=town===4?keys.slice().sort((a,b)=>name(a).localeCompare(name(b))):groups[town];
    page(options[place],town===4?'Choose a person by name.':'Who will take '+name(now[place])+'’s place?',[
      ...districts.map((v,j)=>[v+(town===j?' ✓':''),()=>pick(back,place,j),'group'+j]),
      ['Everybody'+(town===4?' ✓':''),()=>pick(back,place,4),'group4'],backTo(()=>pick(back)),
      ...sorted.map(k=>[name(k)+(now.includes(k)?' · Aboard':''),choose(k),'hand-'+k,trick(k)[0]+(found(k)?' × 2':'')+' · '+trick(k)[1]]),close
    ]);
  }
  function details(k,back){
    const j=at(k);
    page(stories[k][2],found(k)?[stories[k][7]]:[[k,stories[k][3]]],[
      found(k)&&['Remember the crossing',()=>find(k,true),'memory'],
      !found(k)&&j<=S.furthest()&&['Go to '+S.ports[j],()=>S.land(j),'land','Try the blue steps beyond the landing.'],
      ['Where they are today',()=>schedule(k),'route'],backTo(back),book,leave
    ],film('hand',[k],j),{note:name(k)+' · '+trick(k)[0]+(found(k)?' × 2':'')+' · '+trick(k)[1]});
  }
  function lost(n){
    const listed=byPort(n);
    page(S.ports[n],n>S.furthest()?'There’s an updraft below this harbor. Follow the tide through '+S.ports[S.furthest()]+'.':
      'The steps near the water lead to the underside. You can take anyone along.',[
      ...listed.map(k=>[stories[k][2],()=>details(k,()=>lost(n)),'find-'+k,found(k)?name(k)+' · Home':name(k)]),
      n<=S.furthest()&&['Walk here',()=>S.land(n),'dock'],
      ['← '+S.ports[(n+7)%8],()=>lost((n+7)%8),'prev'],[S.ports[(n+1)%8]+' →',()=>lost((n+1)%8),'next'],book,leave
    ],film('pier',listed,n),{note:S.amount()+' of 40 · '+listed.filter(found).length+' of 5 here'});
  }
  function find(k,replay=false){
    const [j,,item,,sight,l,r,change]=stories[k];
    if(!replay&&found(k))return details(k,()=>lost(j));
    const say=i=>{
      const first=!found(k);
      if(first){
        group('objects',k,i);
        mark('hand-'+k,name(k)+' · '+item);
        if(S.amount()===40)mark('all','All forty things found their way back to town.');
      }
      page(item,[[k,[l,r][i][1]],change],[
        ['Look around',()=>closeModal(),'leave'],['The other things here',()=>lost(j),'other'],
        ['Sail with '+name(k),()=>join(k),'join'],
        ['Where they are today',()=>schedule(k),'today'],S.amount()===40&&['One last delivery',()=>FarmSkyTale.rain(),'forty'],book
      ],film('hand',[k],j),{note:first?name(k)+' can use '+trick(k)[0]+' twice in a crossing.':'A name on the handle · '+name(k)});
    };
    const waiting=crew().includes(k)?'':name(k)+' comes out from shore in a very small boat.';
    page(item,[waiting,sight],[
      (!replay||state().objects[k]===0)&&[l[0],()=>say(0),'left'],(!replay||state().objects[k]===1)&&[r[0],()=>say(1),'right'],
      leave,book
    ],film('object',[k],j),{note:name(k)+' · '+S.ports[j]});
  }
  function join(k){
    const team=crew(),i=team.indexOf(k);
    if(i>=0)[team[0],team[i]]=[team[i],team[0]];else team[0]=k;
    arrange(team);pick(S.log);
  }
  // Both speakers have to be in the boat. The first piece of a
  // conversation can change hands after the crew has gone ashore.
  const pairs=[
    ['debbie','breezy',
      'We’re going to have to tell somebody we took this.',
      'I’ll do it now. Good evening. If you’re the owner of a little red umbrella, please look straight up.',
      'You don’t have to do the voice.',
      'Do I really do a voice?'],
    ['debbie','breezy',
      'Hey, what day is it?',
      'Thursday.',
      'Oh god. Is anybody making dinner?',
      'I put a piece of bread in the toaster. I figure if we’re up here long enough we’ll see it go by.'],
    ['erin','sakura',
      'Do you have that little magnifying glass with you?',
      'Why? What are we measuring?',
      'I want to see what’s for dinner on that boat.',
      'You’re going to want to borrow the other end of this.'],
    ['avery','isha',
      'I’d like to get a shot of you trying to get a shot of me.',
      'Okay, don’t move.',
      'I’m not moving.',
      'I was talking to the whale.'],
    ['leda','erin',
      'How long do you think we’ve been falling?',
      'That last bit was about twenty feet.',
      'How much time would you say?',
      'Could you go back up a little? I left my watch on the bank.'],
    ['breezy','madeleine',
      'Can you give me ten seconds?',
      'I can probably make you eight.',
      'Thanks. How’d you do it?',
      'We’re going to have to run through the next station.'],
    ['hayley','jenni',
      'This is an awful lot of pears.',
      'These are just the ones that fell into the boat. I brought a few myself in case we didn’t get any.',
      'Does anybody know how long we’re supposed to be gone?',
      'I’m going to go ahead and start one.'],
    ['emily','tracy',
      'What are you doing on your day off?',
      'Having lunch. What are you having?',
      'A day off.',
      'Don’t finish it all at once.'],
    ['michelle','kathy',
      'If you can move up about half an inch we could get one more person in.',
      'I’ll do you one better. Everybody stand up.',
      'Oh. Who’s that down there?',
      'That’s who I was trying to make room for.'],
    ['rae','janelle',
      'What do you call this hour of the morning?',
      'If I tell you, you’ll have to get up and celebrate it every year.',
      'Fine. I take it back.',
      'It’s too late. Happy quarter to seven.'],
    ['jocelyn','marjorie',
      'I want one of those bells for my bike.',
      'That’s about forty pounds of brass.',
      'Only on the way up.',
      'I should like to see you park it on the way down.'],
    ['kara','nazanin',
      'Could you take it just a little slower?',
      'I’m trying. Tell me when the boat rocks the other way.',
      'Now. There. It’s got a funny extra beat, hasn’t it?',
      'That one’s you. It’s your shoes.'],
    ['rachel','danielle',
      'Do you want to pull the curtain or shall I?',
      'I’m not doing it. You did it last time and when I looked the sun was gone.',
      'We’re going to have to quit taking these at sunset.',
      'Wait. Can I see how that last one came out?'],
    ['serina','daniel',
      'Are you reading that to the bear?',
      'I was. He appears to be eating the end.',
      'That’s how you know it’s any good.',
      'I have a whole new set of recommendations for you.'],
    ['michael','eva',
      'The daisy has put down roots in the book.',
      'Good. The falling out was getting to be a problem.',
      'Does that mean I get to keep it?',
      'Bring it down on Wednesday. I’ll bring you a bigger pot.'],
    ['tadeg','joel',
      'Everybody said you weren’t coming.',
      'Don’t look now. I think I’m here.',
      'Should I go back and tell them?',
      'Give me another five minutes. This is lovely.'],
    ['jami','vanessa',
      'Look at the row of lights out there. See how one goes out just before the next one comes on?',
      'Twenty-five. Oh, wait.',
      'There’s one little one at the end.',
      'I know. I keep forgetting we got her in.'],
    ['tamsin','jaimie',
      'I’d rather you didn’t read that bit yet.',
      'I didn’t. But I counted the words.',
      'How many?',
      'One more than you were hoping for.'],
    ['chris','andy',
      'You can’t object before I’ve said anything.',
      'Withdrawn.',
      'I haven’t started.',
      'I wish to make it perfectly clear that I was right to object.'],
    ['amelie','kira',
      'I’m going to take a turn around the edge. Catch hold of this.',
      'Come back by a different way.',
      'Why?',
      'I’d like to see what it looks like when there’s a little street here.'],
    ['charles','diana',
      'If I walk down there I’m going to miss my flight.',
      'You’ll see it go by, though.',
      'Tell me the truth. Would you do it?',
      'I am on my way back.'],
    ['max','linn',
      'I can tell you how many words you’ll need for that.',
      'Hold this up in front of you.',
      'I can’t see anything.',
      'Exactly. The audience just needs to see your feet.'],
    ['debbie','isha',
      'Did you get me when I went over the side?',
      'No.',
      'That was a really good one.',
      'I know. I put it down to catch you.'],
    ['sakura','michael',
      'What do you call the noise a little wave makes against this thing?',
      'In the language I grew up with?',
      'If you like.',
      'I’m going to have to say it with my hand. Give me yours.']
  ];
  function together(back){
    const cast=crew(),matches=pairs.filter(([a,b])=>cast.includes(a)&&cast.includes(b));
    const old=state().boatside||0;
    S.update({boatside:old+1});
    if(!matches.length){
      const i=old%3,k=cast[i],j=cast[(i+1)%3];
      const actions=['reaches across and shifts a knee away from the cold part of the handle.',
        'has just worked out how to stretch both legs without going over the edge.',
        'watches a pair of shoes sticking out of the water above you. They’re walking in the other direction.'];
      return page('Between waves',[
        name(j)+' '+actions[i],[k,stories[k][3]]
      ],[['Talk to '+name(j),()=>speak(j),'talk'],['Wait another minute',()=>together(back),'later'],backTo(back),leave],(a,n)=>three(a,n,cast));
    }
    const [a,b,...lines]=matches[old%matches.length];
    const key=a+'-'+b;
    if(!state().heard?.[key])group('heard',key,true);
    page(name(a)+' & '+name(b),lines.map((l,i)=>[i%2?b:a,l]),[
      matches.length>1&&['Let them go on',()=>together(back),'more'],
      ['Talk to '+name(cast.find(k=>k!==a&&k!==b)),()=>speak(cast.find(k=>k!==a&&k!==b)),'third'],
      backTo(back),leave
    ],(a,n)=>three(a,n,cast));
  }
  function speak(k){
    const [p,,item,line,,,,detail]=stories[k];
    const cast=crew(),isHere=cast.includes(k);
    page(name(k),found(k)?[detail,[k,stories[k][5+state().objects[k]][1]]]:[[k,line]],[
      ['About '+item.toLowerCase(),()=>details(k,()=>speak(k)),'item'],
      isHere&&['Listen to the others',()=>together(()=>speak(k)),'pair'],
      cast[0]!==k&&[isHere?'Trade places':'Take the handle',()=>join(k),'join'],
      ['Where you can find me',()=>schedule(k),'route'],book,leave
    ],film('hand',[k],p),{note:trick(k).join(' · ')});
  }
  return {pick,three,lost,find,details,together,speak,join,pairs};
})();
