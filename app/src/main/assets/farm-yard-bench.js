/* Nobody needs a spare hour in their timetable for this. The bench
   doesn't advance the clock or end an existing walk. */
'use strict';
window.FarmBench=(()=>{
  const {show,canvas,text,animate,group}=FarmPage;
  const leave=['Stand up',()=>closeModal(),'stand'];
  function company(t){
    const friends=FarmAlongLife.folk().map(k=>FarmSkyHands.actor(k));
    if(!friends.length&&t.minutes>=420&&t.minutes<1380){
      // June is the neighbor on the side street.
      friends.push({name:'June',age:35,appearance:AvatarMaker.preset(6,'Female',3)});
    }
    if(!FarmLife.household)return friends;
    const self=FarmGame.inspect().viewpoint;
    for(const key of ['luna','mei','ramya','jason']){
      if(key===self||FarmDay.location(key,'rabbit',t)!=='rabbit'||FarmDay.inBed(key,'rabbit',t))continue;
      const sex=key==='jason'?'Male':'Female';
      friends.push(FarmYears.visual({name:FarmLife.names[key],appearance:AvatarMaker.namedPreset(key,sex),key},key));
    }
    return friends;
  }
  function sit(){
    const t=FarmDay.time(),people=company(t);
    const invite=p=>[p.name,()=>together(p),'sit-'+(p.key||p.id||'june')];
    const seat=people.length===1?['Make room for '+people[0].name,()=>together(people[0]),'company']:
      group('Make a little room',[
        group('At the gate',people.filter(p=>!p.key).map(invite)),
        group('By the kitchen door',people.filter(p=>p.key).map(invite))
      ]);
    view('The bench','The board you sanded the longest is the one your hand keeps finding.',[
      seat,['Watch the street',alone,'quiet'],leave
    ]);
  }
  function alone(){
    view('A little while','A cup goes down on a windowsill across the street. You wait to see if a hand will come back for it.',[
      ['Wait a little longer',()=>view('Two cups','The hand comes back with another cup. Someone else has pulled up a chair.',[
        ['Slide over',sit,'room'],leave
      ]),'wait'],leave
    ]);
  }
  function together(p){
    const child=p.key==='luna'&&FarmYears.age()<13;
    const line=child?'Luna scoots all the way down to the far end, then all the way back until her knee touches yours.':
      p.name+' sits down. A phone buzzes once against the wood. It stays there, face down.';
    const say=child?'“What are we waiting for?”':'“I miss seeing you when neither of us had anything to say.”';
    view('Beside '+p.name,line,[
      [say,()=>view('The same time tomorrow',child?
        '“For tomorrow,” Luna says. “We can come out here and wait for tomorrow again.”':
        '“You used to come over to borrow my scissors. You had scissors.” A shoulder nudges yours. “Come get them tomorrow.”',[
          ['Sit a little longer',()=>quiet(p),'quiet'],leave
        ],p),'talk'],
      ['Sit without talking',()=>quiet(p),'quiet'],leave
    ],p);
  }
  function quiet(p){
    view('Side by side','A bird lands on the wire. You both lift a finger to point at it, at exactly the same time.',[
      ['Stay until it flies',()=>view('After the bird goes','Neither of you gets up.',[leave],p,'gone'),'wait'],leave
    ],p,'bird');
  }
  function view(title,words,actions,guest,beat){
    const root=show(title,canvas(184,94,guest?'You and '+guest.name+' on the bench overlooking the lane':'A wooden bench under a tree above the lane')+text(words),actions,'bench');
    const t=FarmDay.time(),player=FarmYears.player(FarmLife.profile,FarmGame.inspect().area);
    const back=p=>FarmSprites.create(p.appearance,p.avatar||0,p.age).frame('up');
    const pair=[back(player),guest&&back(guest)];
    const a=FarmPlacesArt.kit(root.querySelector('.life-pixel'));
    animate(root,(_,n)=>draw(a,t,pair,beat,n),matchMedia('(prefers-reduced-motion: reduce)').matches?0:150);
  }
  function draw(a,t,pair,beat,n){
    const {r,e,f,box,line,d}=a,night=t.night,fall=t.month>=8&&t.month<=10;
    const ink='#282338',wood='#713b2e',cedar='#b66739',edge='#ffc779';
    const [sky,haze,hills,lawn,shade,light]=night?
      ['#2e315c','#8a7190','#424569','#38605c','#203e44','#619581']:
      ['#87c9d4','#ffdfac','#8aaca0','#93af67','#426958','#d3d877'];
    r(0,0,184,94,sky);
    for(let i=0;i<5;i++)r(0,11+5*i,184,32,haze+['25','38','55','88','ff'][i]);
    e(146,17,10,10,night?'#fae9b5':'#fff5ce');
    if(night){
      e(142,15,8,9,sky);
      for(let i=0;i<22;i++)r(i*29%183,i*i*7%31,1,1,i===n%22?'#fffde6':'#bfb6d5');
    }else for(let i=0;i<4;i++){
      const x=(i*61+n/5)%222-22,y=8+i%3*6;
      e(x,y,17,2,'#fff5d6');e(x-3,y-2,7,3,'#fff5d6');
    }
    for(let i=0;i<13;i++)e(i*16,46-i%4*2,20,10+i*7%9,hills);
    r(0,44,184,50,lawn);
    for(let i=0;i<4;i++){
      const x=18+i*46,y=40+i%2*5;
      e(x+15,y+12,24,4,shade);box(x,y,29,13,night?'#60546b':'#e3a46f',wood);
      r(x+21,y-11,4,10,wood);f([[x-4,y+1],[x+4,y-8],[x+23,y-8],[x+32,y+1]],ink);
      line(x+4,y-7,x+22,y-7,night?'#777494':cedar);
      for(let j=0;j<3;j++)box(x+4+j*8,y+3,5,6,night?'#ffc979':'#6a7081',wood);
    }
    // A wire sags between two poles beyond the garden.
    for(const x of [40,172]){r(x,16,2,47,wood);r(x-4,18,10,2,wood);}
    for(let i=0;i<=132;i++)r(41+i,19+7*Math.sin(i*Math.PI/132),1,1,ink);
    if(beat==='bird'){
      const x=123;
      e(x,22,4,3,ink);e(x+3,20,2,2,ink);line(x-3,21,x-6,19,ink);
      r(x+5,20,2,1,edge);r(x+3,19,1,1,'#fff6ce');
    }
    r(0,59,184,7,night?'#75667a':'#e3b774');r(0,66,184,2,shade);
    for(let i=0;i<100;i++)r((i*53)%184,68+(i*7)%26,1+i%3,1,i%3?light:shade);
    for(const u of [0,1]){
      const x=u?178:8;
      f([[x-11,84],[x-6,35],[x-20,8],[x+19,13],[x+4,36],[x+10,84]],ink);
      for(let j=0;j<9;j++){
        const h=x+(u?-1:1)*j*6,y=20-j*3+Math.sin(n/12+j)*1.2;
        e(h,y,16,16,shade);e(h,y-5,14,14,night?'#233a4a':fall?'#bf603a':'#668742');
        e(h+3,y-9,8,6,night?'#334c57':fall?'#e99949':light);
      }
    }
    e(91,86,59,6,'#2e2a3e69');
    box(44,75,96,6,cedar,ink,edge);
    for(const x of [51,128])box(x,56,5,32,wood,ink,edge);
    // Occlude the lower bodies with the backrest. The two portraits keep
    // the outfits and heights used on the walk, including Luna's later years.
    pair.forEach((frame,i)=>{if(frame)d.drawImage(frame,51+i*34,27+Number(n%36===i*7),48,64);});
    for(const y of [59,68,77]){
      box(47,y,90,9,cedar,ink,edge);r(49,y+6,85,2,wood);
      for(const x of [52,130])r(x,y+3,2,2,ink);
      r(y-1,y+3,18,1,'#d0864d');r(y+28,y+5,22,1,wood);
    }
    for(let i=0;i<5;i++){
      const y=(n+27*i)%104,x=19+i*35+Math.sin((n+11*i)/9)*6;
      e(x,y,2,1,night?'#ebd978':fall?'#e97b36':'#f8dfa5');
    }
  }
  return {sit};
})();
