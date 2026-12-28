/* Near the end of the night, one message from the other side. */
'use strict';
window.FarmWireCrowd=(()=>{
  const L=FarmWireLife,T=FarmWireTalk,F=FarmWireFilm,G=FarmWireGroup;
  const {wrap,option,canvas,inbox,prints}=F,{text,fine,show}=FarmPage;
  const {clock,line,own}=T;
  const ready=()=>L.amount()>=4&&!!L.frames(0)[2];
  const open=()=>L.own()&&L.amount()===L.nights.length;
  const pencil={
    debbie:'i asked if you were ready and you said yeah and i knew you weren’t because you were still fixing my hair',
    breezy:'i printed it twice. put the other copy on the inside of the dryer door. it looks like a window.',
    rachel:'I can get a little more room on the right if you want. You’d be surprised how far to the right it goes.',
    avery:'You can actually tell what part of the song it was by looking at the back row.',
    erin:'what’s funny is the step is perfectly level. i checked.',
    leda:'There’s an inch and a half between our shoulders in the first one. In the second there isn’t.',
    tadeg:'It was seven seconds. I was keeping track.',
    chris:'I’ve still got chalk on the knees of my good trousers. You could’ve mentioned it.',
    sakura:'Wolkes you said you’d put the plate down. I can see the plate.',
    isha:'Wilkees please send the one before this too. I think I was up on both toes.',
    amelie:'I’m at my window now. I can see the steps. Somebody’s still out there looking for an earring.',
    daniel:'I don’t think I knew any of you at eight this evening.',
    emily:'I was halfway through a very good book when you called. I brought it with me in case.',
    michelle:'i did put a chair behind you. you’re the one who didn’t sit down.',
    hayley:'anybody want an apple? i’ve got like a coat full of apples.',
    vanessa:'The back row came all the way down and helped me up. Then they had to go back up again.',
    jocelyn:'I was keeping an eye out for cars. I don’t even remember turning around.',
    marjorie:'Look on the left. We got the chain back on just in time.',
    kara:'i rode here',
    madeleine:'I put my keys in your pocket so they wouldn’t jingle. Could I have them back please?',
    nazanin:'I had the high note on the first one. The second one is much more in my range.',
    linn:'I never did find my other sock.',
    danielle:'I got some of the sound on my phone. For a second you can hear the water going into the machines.',
    serina:'I think I was singing the wrong part the entire time. Nazanin wants me to write it down for her.',
    janelle:'he’s still awake on the other side. could we get one with the phone turned round?',
    joel:'Whose birthday is next? We have quite a bit of icing left over.',
    jami:'I put a brick in the door. Somebody remind me to go back and get it.',
    rae:'it’ll be morning here in about five hours. do we have to go to bed at all?',
    tamsin:'I’ll make a little sleeve for it. Do you want anything written on the outside?',
    max:'“When we were her.” Please don’t fix it before I’ve shown somebody.',
    tracy:'she wants to know if she can take it to school and tell all the names.',
    jaimie:'hi are we doing another one? i was looking for my earring',
    eva:'Someone’s got the book tucked under an arm. Look how far the little thing’s grown.',
    michael:'I can give you a number for the photograph. Would you mind very much if other people checked it out?',
    kira:'I knew she looked familiar. She sat behind me for a whole summer.',
    andy:'I wore the good glove. It is the one on your left.',
    diana:'I’m sorry about the kitchen. I had no idea you’d all come over.',
    jenni:'oh honey you gave us an excuse',
    charles:'It reminds me of going to the airport when I was little. We’d all go. Every single time.',
    kathy:'I finally counted the plates when I got home. We could have done it. We could have fed everybody.'
  };
  const invite=()=>ready()&&!L.get().call&&['Breezy is typing…',()=>call(),'typing','12:16 AM'];
  const breezy=words=>line('Breezy',words,1);
  const back=['On the steps',()=>portrait(),'steps'];
  function call(){
    if(!ready())return;
    const old=L.get().call;
    if(old)return promise(old-1);
    const root=show('Breezy',wrap(clock('12:16 AM','One person')+
      '<div class="wire-wait" aria-live="polite">Breezy is typing…</div>','outofframe'),[
      ['Stay on the line',ask,'wait'],inbox,L.back
    ],'wire');
    if(!FarmSkyArt.motion())return;
    const el=root.querySelector('.wire-wait');
    const beats=['','Breezy is typing…','','Breezy is typing…'];
    function tick(){
      if(!el.isConnected||!modal.open)return;
      if(!beats.length)return ask();
      el.textContent=beats.shift();setTimeout(tick,710);
    }
    setTimeout(tick,890);
  }
  const choices=['Of course. What do you need?','Want to come back here?','I’m awake.'];
  function ask(){
    const pick=i=>{if(L.put({call:i+1})){FarmLife.event('wire-laugh','Breezy has a favor to ask.');promise(i);}};
    show('Breezy',wrap(clock('12:16 AM','One person')+breezy('are you still up')+
      line('','i keep making this sound like i’m about to ask you for money')+line('','can i ask you to do something for me'),'outofframe'),
      [...choices.map((s,i)=>[s,()=>pick(i),'say'+i]),inbox,L.back],'wire');
  }
  function promise(i){
    if(!ready())return;
    const reply=[
      'can you take a picture of me the next time i’m really having fun',
      'i’m outside. if i come in will you do something for me',
      'oh good. i tried to tell you at the wash house earlier but i felt stupid'
    ][i];
    const root=show('A small favor',wrap(canvas('The clean towels. Breezy is still outside.')+own(choices[i],true)+breezy(reply)+
      line('','before you take a picture you do this little laugh')+line('','and everybody looks at you and does it too')+
      line('','i want one with you doing it'),'outofframe'),[
      ['I can set the timer',()=>arrange(0),'agree'],
      ['How am I supposed to do that?',()=>arrange(1),'how'],inbox,L.back
    ],'wire');
    G.doorstep(FarmPlacesArt.kit(root.querySelector('canvas')),8);
  }
  function arrange(i){
    if(!L.put({timer:i+1}))return;
    const root=show('Breezy',wrap(canvas('Two people talking over a laundry basket.')+breezy(i?
      'you’re not. i got the little button that makes it take two. you do the first one.':'i know. i’ve got the other button.')+
      line('','i’ll do the second one')+line('','go find everybody. i can wait.'),'outofframe'),[
        open()&&['They’re here',start,'final'],inbox,prints,L.back
      ],'wire');
    G.doorstep(FarmPlacesArt.kit(root.querySelector('canvas')),12,true);
  }
  const withWho=()=>L.is(L.get().together)?L.get().together:0;
  function start(){
    if(!open())return;
    if(L.get().end)return portrait();
    const root=show('One more picture',wrap(clock('12:28 AM','The wash house')+canvas('Everybody is on the steps.')+
      line('Debbie','no phones. you too.',0)+breezy('i’ve got a timer. go on.')+
      line('Erin','hey wait there’s a space here',2),'outofframe'),[
        ['Stand with Debbie and Breezy',()=>timer(0),'front'],
        ['Find a place on the steps',where,'choose'],invite(),inbox,L.back
      ],'wire');
    G.group(FarmPlacesArt.kit(root.querySelector('canvas')),0);
  }
  function where(){
    if(!open())return;
    show('Save me a place',fine('Who do you want beside you?'),[
      ...L.nights.map((ns,n)=>[L.who(n,2),()=>timer(n),'with'+n,ns.cast.slice(2).map(L.name).join(', ')]),
      inbox,L.back
    ],'wire');
  }
  function timer(n){
    if(!open()||!L.is(n))return;
    const still=!FarmSkyArt.motion();
    let t=0;
    const root=show('Everybody ready?',wrap(canvas('Jason runs to his place. The shutter goes off twice.')+
      '<p class="wire-count" aria-live="polite"></p>','outofframe'),[
        ['Get in the picture',()=>finish(n),'snap'],['Change places',where,'choose'],L.back
      ],'wire');
    const c=root.querySelector('canvas'),a=FarmPlacesArt.kit(c),count=root.querySelector('.wire-count');
    function tick(){
      if(!c.isConnected||!modal.open)return;
      if(t===38)return finish(n);
      G.group(a,t,n);
      if(t===0)count.textContent=still?'The timer is set.':'Run!';
      if(t===16)count.textContent='Click.';
      if(t===23)count.textContent='“Hang on, I think I blinked.”';
      if(t===28)count.textContent='Click.';
      t++;
      if(!still)setTimeout(tick,184);
    }
    tick();
  }
  function finish(n){
    if(!open()||!L.put({end:true,together:n}))return;
    FarmLife.event('wire-roll','For once, the person who took all the pictures is in one.');
    FarmScore.phrase([0,2,1,4],true);
    portrait(0,'',n);
  }
  const later=[
    'At breakfast she finds you immediately. With a damp finger she touches your face in both pictures at once.',
    '“Daddy, what did you say?” You try to remember. You can’t. She tells you what she thinks you said.',
    'She sits down with a pencil and asks for everybody’s name. It takes until lunchtime.',
    '“You were having a good time, weren’t you?” She sounds a little surprised. Then she goes back to counting the faces.',
    'I thought my dad was the only one who took pictures. I wish I could tell Breezy how many times I’ve looked at the second one.'
  ];
  function portrait(i=1,k='',n=withWho()){
    if(!open()||!L.get().end)return;
    const key=Object.hasOwn(pencil,k)?k:'',all=G.seats(n).map(s=>s.key),index=all.indexOf(key);
    const story=i?breezy('there.')+line('','see what i mean?')+text(later[L.age()]):line('Avery','Everybody’s looking straight at the camera.',3)+breezy('i know. go forward one.');
    const html=canvas(i?'In the second picture they’re looking at Jason.':'In the first picture everybody is looking at the camera.')+
      '<div class="wire-tools">'+option('before','First',i?'':'wire-main')+option('after','Second',i?'wire-main':'')+'</div>'+
      (key?line(L.name(key),pencil[key],L.where(key)%4)+
        '<div class="wire-tools">'+option('prev','←')+option('none','Everyone')+option('next','→')+'</div>':story);
    const root=show(i?'The second one':'The first one',wrap(html,'outofframe')+fine('Touch a face to hear what happened.'),[
      !i&&['Go forward one',()=>portrait(1,key,n),'forward'],
      !key&&['Read the names',()=>portrait(i,all[0],n),'faces'],
      key&&['That night with '+L.name(key),()=>FarmWireTalk.show(L.where(key)),'thread'],
      key&&['Visit '+L.name(key),()=>FarmFlatDoor.door(key),'house'],
      L.rare()===10&&['In the margins',margins,'edges'],
      ready()&&['Breezy’s message',call,'breezy'],
      ['Once more',where,'choose'],prints,inbox,L.back
    ],'wire');
    const c=root.querySelector('canvas');
    G.group(FarmPlacesArt.kit(c),i?32:20,n,key);
    const use=(id,act)=>{const b=root.querySelector('[data-wire="'+id+'"]');if(b)b.onclick=act;};
    use('before',()=>portrait(0,key,n));use('after',()=>portrait(1,key,n));
    use('none',()=>portrait(i,'',n));
    for(let j of [-1,1])use(j<0?'prev':'next',()=>portrait(i,all[(index+40+j)%40],n));
    c.onclick=e=>{
      const b=c.getBoundingClientRect(),p=G.pick(n,(e.clientX-b.x)*208/b.width,(e.clientY-b.y)*120/b.height);
      if(p)portrait(i,p.key,n);
    };
  }
  function margins(){
    if(!open()||L.rare()<10)return;
    const strips=L.nights.map((ns,n)=>'<button type="button" data-detail="'+n+'">'+
      canvas(ns.angles[2])+'<span>'+esc(ns.time)+'</span></button>').join('');
    const root=show('In the margins',wrap(text('Luna has cut a strip out of each of the ten pictures and taped them together.')+
      '<div class="wire-strips">'+strips+'</div>'+text('First the round glass in the wash house. Last the light on the water.')+
      line('Luna','There. Now you’re at both ends.','3'),'outofframe'),[
        L.get().end&&back,prints,inbox,L.back
      ],'wire');
    const draw=F.make();
    root.querySelectorAll('[data-detail]').forEach(el=>{
      const n=+el.dataset.detail,canvas=el.querySelector('canvas');
      draw(canvas.getContext('2d'),n,L.frames(n)[2]);
      el.onclick=()=>FarmWirePhotos.print(n,2);
    });
    FarmLife.event('wire-edges','Ten strips of paper in Luna’s pocket.');
  }
  return {ready,open,invite,call,start,where,timer,portrait,margins,pencil};
})();
