/* A companionship stays in its own town. Only the conversation travels. */
'use strict';
window.FarmMissionaries=(()=>{
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const rosters={
    panera:[['Allen',0],['Craig',1]],
    lajolla:[['Jensen',0],['Hale',1],['Whitaker',2],['Brooks',3]],
    saltlake:[['Reed',3],['Kimball',2]]
  };
  // Match the walking figures to the close-up, right down to the tie.
  const uniforms=[
    [3,'#eaca73','#253454','#cc4051'],
    [26,'#f1dd98','#363744','#4d9ed9'],
    [5,'#dea554','#253447','#2cad8d'],
    [1,'#f4d27b','#353046','#a772c3'],
    [1,'#ffe18a','#353446','#267a85'],
    [4,'#ddad5a','#22406c','#af386a'],
    [5,'#efc86e','#29354c','#d34131'],
    [3,'#e2ad5c','#263452','#3880cc']
  ];
  function locals(mission){
    return rosters[mission].map(([surname,style],elder)=>{
      const [hair,hairColor,shirtColor,tieColor]=uniforms[style+(mission==='lajolla'?4:0)];
      const glasses=mission==='lajolla'?style===0||style===2:style===1;
      const appearance={...AvatarMaker.preset(style,'Male'),visualAge:20,stature:elder%2?'short':'tall',
        skin:['#f1be97','#f6ceae','#f1b887','#e8b491'][style],hair,hairColor,facial:0,hat:0,
        eyeShape:9,eyes:style===2?'#53715c':'#49769b',expression:1,glasses:glasses?2:0,
        detail:style===2?1:3,shirt:5,shirtColor,bandSuit:true,pants:6,pantsColor:shirtColor,
        shoes:2,shoeColor:'#29222d'};
      return {id:'past:elder-'+surname.toLowerCase(),name:'Elder '+surname,age:20,
        sex:'Male',mission,elder,style,tieColor,appearance};
    });
  }

  // One unsolicited hello per visit. Keep the path and the player's controls free.
  const greeter=city=>city==='lajolla'?1:0;
  function stepActor(actor,{player,clock,dist,note,animate}){
    const p=actor.person;
    if(!p.mission)return false;
    if(!actor.greeted&&dist(actor,player)<32){
      actor.greeted=true;actor.waveUntil=clock+1.8;
      if(p.elder===greeter(p.mission))note(p.name+' · Hi! Do you have a minute for Joseph Smith?',4);
    }
    if(clock<actor.waveUntil){
      actor.face='down';animate(actor,0);return true;
    }
    return false;
  }
  function accessories(d,a,clock){
    const p=a.person;
    if(!p.mission||a.face==='up')return;
    const pose=a.walking?Math.floor(a.stride/2.5)%4:0;
    const side=a.face==='left'?-1:a.face==='right'?1:0;
    const x=Math.round(a.x),y=Math.round(a.y)-31+(p.elder%2?4:1)+13-(pose%2);
    const r=(u,v,w,h,c)=>{d.fillStyle=c;d.fillRect(x+u,y+v,w,h);};
    if(!side){
      r(-3,0,6,2,'#f9f6ee');r(-2,2,4,2,'#cfdbed');
      r(-1,0,2,5,p.tieColor);r(-1,1,2,1,'#432344');
    }else r(side===1?3:-4,1,1,4,p.tieColor);
    if(side!==1){
      const pin=side?-2:2;
      r(pin,2,4,3,'#0e1123');r(pin+1,3,2,1,'#fff6e3');
    }
    if(!side&&!still.matches&&clock<a.waveUntil){
      const dx=Math.round(Math.sin(clock*15));
      r(-9,0,3,7,'#171729');r(-8,0,2,5,p.appearance.shirtColor);
      r(-9,-1,3,2,'#fff6ec');r(-10+dx,-5,5,5,'#42263b');
      r(-9+dx,-4,3,4,p.appearance.skin);r(-6+dx,-3,1,2,p.appearance.skin);
    }
  }

  const hello={
    panera:[
      'Hi! Absolutely you can have that chair! Oh, you’re sitting WITH us? This is the best thing that’s happened to us all week! Do you have a minute for Joseph Smith?',
      'He’s been saving that chair since we got here. I had my backpack on it for a second and he made me apologize to the chair.'
    ],
    lajolla:[
      'Hi! Want me to take a picture of you with both spires? I know exactly where to stand! Hey, while I’ve got you, do you have a minute for Joseph Smith?',
      'Perfect! One, two, three! Oh, I got you smiling! Let’s do one more. This time, on three, say “Restoration of the gospel of Jesus Christ!”'
    ],
    saltlake:[
      'Hi! Are you looking for the mountains? Oh, good, you found them! Do you happen to have a minute for Joseph Smith?',
      'We just had a man ask us where he could find a Mormon. Right here in Salt Lake City! I wish you could’ve seen our faces.'
    ]
  };
  const endings={
    panera:'Oh, hey! Your soup! I’m so sorry. I’ll go ask them to warm it up. While I’m gone, my companion can get you started on the Doctrine and Covenants!',
    lajolla:'Oh, I still have your phone! Here. I took a landscape one, too. If you zoom in on the steps, you can actually see the other two elders coming to talk to you.',
    saltlake:'You’ve got a little cocoa on your sleeve. Here, take my handkerchief. Keep it! My mom embroidered the Articles of Faith on the back!'
  };

  // Each reply leads into the next speaker. Side questions return to the same
  // thread, and the player can go straight to the Pearl on a later visit.
  function talk(p,t){
    const city=p.mission,people=locals(city);
    const companion=p.elder^1; // The two adjacent elders make a pair.
    const intro=hello[city];
    const lines=[
      [intro[0],'I’ve got exactly one minute.'],
      [intro[1],'So who was Joseph Smith?'],
      ['Picture upstate New York. It’s 1820. Joseph is fourteen. His mom and three of his siblings are Presbyterians. He likes the Methodists. Everybody’s telling him to read the Bible.','Did he?'],
      ['He did! The trouble was, the people disagreeing with each other had ALSO read the Bible.','I think I see his problem.'],
      ['Then he gets to James. Chapter one, verse five. If you need wisdom, ask God. So one morning he goes out into the woods to ask which church to join.','What did God say?'],
      ['Joseph said he saw Heavenly Father and Jesus Christ. And the answer was, don’t join any of them. We call that the First Vision.','So he went home?'],
      ['Yes! His mother asked him what was wrong. Imagine being fourteen, having just seen God, and trying to explain to your mom that you’re fine.','What happened next?'],
      ['Three years later an angel named Moroni visits him in his room. He tells him about a record engraved on gold plates, buried in a hill.','Did he go get them?'],
      ['He went to the hill the next day! He had to come back every September for four years before he could take the plates home.','Is that the Book of Mormon?'],
      ['That’s the record we believe Joseph translated. You could buy a copy in Palmyra in 1830. They printed five thousand of them!','Is that where I read about the woods?'],
      ['Oh, I LOVE this question! The story about how we got the Book of Mormon is in a different book.','You have another book?'],
      ['The Pearl of Great Price! Hold on. I brought one.','You both reached into your jackets.'],
      ['We both brought one! Here, I’ll hold mine open to Joseph Smith—History. You can use his for the other parts.','What else is in there?'],
      ['Moses, Abraham, Joseph Smith’s work on Matthew, his own history, and the Articles of Faith. All five fit in one pocket.','Where would you start?'],
      ['Moses. God shows him the earth and everybody on it. Then Moses is left alone, flat on the ground, and it takes him hours to get his strength back.','That’s a lot to see at once.'],
      ['Right? And when he gets up, he wants to know why God made it all. I love that he gets to ask a follow-up question.','What’s your favorite part?'],
      ['Abraham! Chapter three. We get to draw a solar system. Does anybody have a pen?','You’ve already got one out.'],
      ['I was really hoping you’d ask! See this big circle here? That’s Kolob. In Abraham’s account it’s near the throne of God.','What’s the little circle?'],
      ['That’s us! One day by the reckoning of Kolob is a thousand of our years.','Hang on. Whose minute did I agree to?'],
      ['Oh! Let’s work it out! A thousand years divided by twenty-four, divided by sixty…','That’s about 254 days.'],
      ['You did that in your head! Have you ever thought about coming out with us?','I think my minute’s up.'],
      [endings[city]]
    ];
    const detours={
      1:['How are you an elder at twenty?',
        'It’s a title! When I called home, my little sister answered, “Hello, Elder Brother.” She’s been waiting her entire life to use that one.'],
      5:['What happens in a temple?',
        'Well, my parents were sealed in one. We believe families can stay together after death. My little sister made me promise I’d still live close enough to pick her up.'],
      7:['How many times that night?',
        'Three! Moroni came back twice before morning. Joseph said the rooster crowed just after the third visit. I set three alarms and still sleep through all of them.'],
      9:['Who paid for five thousand copies?',
        'Martin Harris mortgaged part of his farm. He’s also the man Joseph lent 116 handwritten pages to. Before you ask, the pages went missing.'],
      13:['What are the Articles of Faith?',
        'Thirteen short statements of what we believe. My little brother could recite all thirteen before he could tie his shoes. I know because I was tying them.'],
      17:['Is there a song about Kolob?',
        'Yes! “If You Could Hie to Kolob.” I can sing the tenor part. My companion sings all the other parts at the same time.']
    };
    function page(i,aside=false){
      const who=(i+(aside?1:0))%2?companion:p.elder;
      const [line,reply]=lines[i],extra=detours[i];
      const go=(n,branch=false)=>()=>{FarmNavigation.push();page(n,branch);};
      const {show,text,canvas,animate}=FarmPage;
      const root=show(people[who].name,canvas(240,96,people.map(v=>v.name).join(', '))+
        text('“'+(aside?extra[1]:line)+'”'),[
          reply&&[reply,go(i+1),'next'],
          !i&&['Can I see the Pearl of Great Price?',go(11),'pearl'],
          !aside&&extra&&[extra[0],go(i,true),'ask'],
          ['Step away',closeModal,'leave']
        ],'elders');
      const a=FarmPlacesArt.kit(root.querySelector('canvas'));
      animate(root,(_,frame)=>FarmLaJollaArt.missionaries(a,people,who,frame/10,t.night,city),still.matches?0:100);
    }
    page(0);
  }
  const invite=(city,t)=>talk(locals(city)[greeter(city)],t);
  return {locals,talk,invite,street:{stepActor,accessories}};
})();
