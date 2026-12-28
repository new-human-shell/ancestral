/* At Cinema Reef the face never changes. What you think she's
   thinking depends on what you saw the moment before. */
'use strict';
window.FarmSkyReel=(()=>{
  const S=FarmSky,L=FarmSkyLoft,A=FarmSkyArt,D=FarmSkyDocksArt,F=FarmSkyFilm;
  const {page,leave,book,crew}=S;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const shots=[
    ['Avery looks up','A woman looks up and turns her head a little to the right.'],
    ['The window','A light going on in a window.',
      'I thought she was looking to see if somebody was still awake.','An awful lot of light at that time of night.','Up Late'],
    ['The coat','A coat hangs on the back of a door. A wind tugs at one sleeve.',
      'For a second there I could actually feel her getting ready to go.','Anybody coming back for that?','Last Call'],
    ['The cake','A tiny white cake has one candle left to blow out.',
      'I was hoping somebody would get here before the wax hit the frosting.','She forgot to make a wish.','One Candle'],
    ['The bird','A little bird hops along the sill with a string in its beak.',
      'See how her eyes went after the bird?','I hope it knows what to do with the other end.','Loose Thread'],
    ['The bag','Two halves of a sandwich on a brown paper bag.',
      'I got so hungry during that part I forgot what comes next.','Somebody’s coming to lunch.','An Hour Off'],
    ['The boat','A red boat passes an empty landing.',
      'She knows who’s leaving. I’d swear to it.','Really good boat. We should keep that boat.','The Last Ferry']
  ];
  const blank=()=>({a:0,b:0});
  function frame(a,n,k){
    const {r,e,f,box,line}=a;
    a.fade(0,113,[ink,grape,iris,sky,silver]);
    A.skyline(a,n,6,97);
    if(k===0){
      for(let j=0;j<7;j++)r(j*34,4,4,94,ink);
      r(0,82,210,34,plum);r(0,84,210,2,sand);
      S.person(a,'avery',102,114,n%36<15?'down':'right',0,3.47);
      r(0,102,210,11,wood);r(0,102,210,2,cream);
    }else if(k===1){
      box(57,27,97,74,wood,ink,cream);D.tile(a,105,33,114,25,red,wine,cream);
      D.windowBox(a,81,86,2,false);D.windowBox(a,129,86,2,n%36>10);
      if(n%36>10)e(128,68,25,24,'#ffef8a44');
      for(let j=0;j<24;j++)r((FarmArt.noise(j,1)+n)%210,12+FarmArt.noise(j,12)%91,1,5,mist);
    }else if(k===2){
      box(53,1,104,111,plum,ink,sand);
      for(let j=0;j<5;j++){box(57+19*j,9,18,99,wood,ink,sand);r(60+19*j,67,13,29,plum);}
      e(144,69,5,5,ink);e(144,68,4,4,gold);e(99,24,5,5,cream);
      const b=A.pulse(n,6,.21);
      f([[99,25],[69,42],[57,75],[72,81],[79,68],[76,99],[126,99],[120,59],[133+b,79],[145+b,69],[125,39]],ink);
      f([[99,28],[71,43],[61,74],[71,77],[82,53],[80,96],[123,96],[118,49],[134+b,75],[142+b,68],[123,41]],royal);
      f([[84,37],[99,28],[114,36],[106,51],[99,62]],blue);line(99,54,99,95,black,2);
      for(let j=0;j<4;j++)e(104,59+j*10,2,2,gold);
    }else if(k===3){
      r(0,76,210,37,wood);e(105,86,62,12,ink);e(105,83,61,11,blue);e(105,81,58,10,mint);
      box(61,55,89,31,pearl,plum,cloud);r(62,65,87,3,red);r(62,74,87,4,sand);
      e(105,55,45,10,plum);e(105,54,43,10,white);
      for(let i=0;i<9;i++)e(69+i*9,58+Math.abs(4-i)*-1,4,4,red);
      r(101,28,7,24,orange);r(102,28,2,24,pearl);
      e(105,23,10,14,'#ffdd674f');e(105,24,5,7,gold);e(105+A.pulse(n),24,2,5,pearl);
    }else if(k===4){
      const x=54+Math.floor(n%36/9)*27,y=69-4*Math.abs(A.pulse(n,3,.35));
      r(0,81,210,21,wood);r(0,81,210,4,sand);
      line(x,y,x-4,81,ink,2);line(x+7,y,x+12,81,ink,2);
      f([[x,y+4],[x-34,y-10],[x-27,y],[x,y+10]],ink);
      e(x,y,18,11,ink);e(x,y+2,14,9,rust);e(x+12,y-8,10,10,ink);
      e(x+16,y-11,3,3,white);e(x+17,y-11,2,2,black);
      f([[x+21,y-9],[x+33,y-7],[x+21,y-3]],gold);
      line(x+26,y-6,x+22,y+12,cream);line(x+22,y+12,x+35,y+19,pearl);
    }else if(k===5){
      for(let j=0;j<6;j++){r(0,41+j*13,210,13,plum);r(0,41+j*13,210,11,wood);}
      f([[53,31],[174,45],[157,94],[26,84]],plum);
      f([[52,28],[172,42],[154,92],[26,82]],sand);
      for(let j=0;j<2;j++){
        const x=45+52*j;
        for(let k=0;k<4;k++)f([[x,69-4*k],[x+46,84-4*k],[x+36,49-4*k]],[rust,green,red,cream][k]);
        for(let i=0;i<5;i++)r(x-6+i*11,76+i%2*3,2,2,pearl);
      }
      r(139,45,23,1,plum);r(138,47,21,1,plum);
    }else{
      r(0,68,210,45,deep);F.lighthouse(a,22,79,n,5);
      F.boat(a,211-(n%36)*5,87,n,[]);
      for(let j=0;j<6;j++)r(j*15,90,13,26,wood);r(0,92,90,4,cream);
    }
    for(let j=0;j<2;j++){
      r(200*j,0,10,113,black);
      for(let i=0;i<10;i++)r(2+j*200,(i*13+n)%120-8,6,6,cream);
    }
    if(n%17===4)r(58,0,1,113,'#fffcef56');
    if(n%36===35)r(10,0,190,113,'#100911a8');
  }
  const sequence=s=>[s.a,0,s.b,0];
  const reelTitle=s=>shots[s.a][4]+' · '+shots[s.b][4];
  function premiere(s,at=-1,home=false){
    const row=sequence(s);
    if(at<0&&!A.motion())at=0;
    const title=reelTitle(s);
    const close=()=>{
      if(home)return page(title,[['avery',shots[s.a][2]],['leda',shots[s.b][3]]],[
        ['Run it again',()=>premiere(s,-1,true),'play'],['Take the ferry',()=>L.locate(2,'upper'),'ferry'],leave
      ],(a,i)=>frame(a,i,s.b));
      L.finish(2,{a:s.a,b:s.b,title,line:'The midnight feature is '+title+'. Get here early. It’s twenty seconds long.',
        reply:shots[s.a][2]},[
          ['avery',shots[s.a][2]],['leda',shots[s.b][3]],
          ['avery','Would you believe me if I told you the bit where I turn my head is the same piece of film both times?']
        ],(a,i)=>frame(a,i,s.b),[
          ['Show it again',()=>premiere(s),'show'],
          ['Reverse the cut',()=>{L.keep(2,{a:s.b,b:s.a});premiere({a:s.b,b:s.a});},'reverse']
        ]);
    };
    const labels=at<0?row.map(k=>shots[k][0]).join(' · '):shots[row[at]][1];
    page(title,labels,[
      at>=0&&at<3&&['Next shot',()=>premiere(s,at+1,home),'next'],
      (at<0||at===3)&&['Bring up the lights',close,'lights'],
      at>0&&['Previous shot',()=>premiere(s,at-1,home),'back'],
      at<0?['One shot at a time',()=>premiere(s,0,home),'hold']:
        A.motion()&&['Let it run',()=>premiere(s,-1,home),'play'],
      !home&&['To the cutting room',()=>film(1),'cut'],leave
    ],(a,i)=>frame(a,i,row[at<0?Math.floor(i/36)%4:at]),{
      score:'columns',rate:139,caption:labels,note:at===-1?'A film in four shots · Repeats':(at+1)+' / 4 · At your own pace'
    });
  }
  function pick(s,key){
    page(key==='a'?'Opening shot':'What she sees next','Two pieces of film, and between them an actress who knows how to wait.',[
      ...shots.slice(1).map(([title,caption],i)=>{
        const value=i+1;
        if(value===s[key==='a'?'b':'a'])return false;
        return [title,()=>{L.keep(2,{...s,[key]:value});film(1);},'cut'+value,caption];
      }),
      ['Back',()=>film(1),'back'],leave
    ]);
  }
  function film(i=1){
    const s=L.current(2,blank()),ready=s.a&&s.b;
    if(i===0)return pick(s,s.a&&!s.b?'b':'a');
    if(i===2&&ready)return premiere(s);
    page('The last twenty seconds',[
      ['leda','Once she’s looked at the first thing, you’ve got five seconds to change her mind.'],
      (s.a?shots[s.a][0]:'?')+' · Avery looks up · '+(s.b?shots[s.b][0]:'?')+' · Avery looks up'
    ],[
      ready&&['Project it',()=>premiere(s),'project'],
      [s.a?'Replace the first shot':'Pick a first shot',()=>pick(s,'a'),'first'],
      [s.b?'Replace the second shot':'Pick a second shot',()=>pick(s,'b'),'second'],
      ready&&['Swap the reels',()=>{L.keep(2,{a:s.b,b:s.a});film();},'swap'],
      L.started(2)&&['Play the last print',()=>premiere(S.state().lofts[2],-1,true),'saved'],L.seal(2),leave
    ],(a,z)=>frame(a,z,s.b||s.a||0),{score:'columns'});
  }
  function theater(){
    const cut=S.state().lofts?.[2];
    if(cut)premiere(cut,-1,true);else L.journal(2);
  }
  const seeds=[
    ['Peppermint',[3,1,2],mint,'I put a leaf on my tongue and breathed in. How come air can get that cold inside your head?'],
    ['Tomato',[2,3,1],red,'The one at the very top is for my window. I think these are what my kitchen is supposed to smell like.'],
    ['Jasmine',[1,2,3],pearl,'The buds kept opening even after I picked them. They opened all the way over here.'],
    ['Sunflower',[1,4,1],gold,'We put it by the kitchen door. Now the birds come all the way in to eat breakfast.'],
    ['Watercress',[4,1,1],lime,'It tastes like somebody put pepper on the water and then held it still with two fingers.'],
    ['Basil',[2,2,2],green,'Wait, smell your thumb. Now shake hands with me. Now I’ve got it too.']
  ];
  const care=['Rain','Sun','Shade'];
  const target=k=>seeds[k][1];
  const counts=q=>care.map((_,i)=>q.filter(n=>n===i).length);
  function sprout(a,z,k,days,flower=true){
    const {e,f,line,r,box,text}=a;
    const size=days.length,[name,,color]=seeds[k];
    A.skyline(a,z,3,74);
    r(0,70,210,43,pine);r(0,72,210,14,green);r(0,86,210,27,wood);
    for(let x of [16,46,163,193]){r(x,0,4,77,teal);r(x,0,1,77,mist);}
    box(0,12,210,6,pine,ink,lime);r(0,63,210,3,pine);
    e(105,87,38,4,pine);e(105,72,28,16,plum);e(105,72,26,15,pearl);e(105,65,24,6,wood);
    for(let i=-2;i<3;i++){
      const u=105+i*9;
      f([[u-5,62],[u,58],[u+7,63],[u,66]],ink);
      f([[u-6,63],[u-1,59],[u+7,63],[u,67]],pearl);
    }
    e(105,65,5,2,sand);
    for(let j=0;j<size;j++){
      const y=65-j*7,x=105+A.pulse(z,1,.17),d=j%2?-1:1;
      r(x-2,y-9,5,10,pine);r(x,y-9,2,10,lime);
      e(x+d*(10+j),y-7,10+j,5,pine);
      e(x+d*(10+j),y-8,9+j,4,k===4?lime:green);
      line(x+d*4,y-7,x+d*18,y-9,mint);
    }
    if(size===6&&flower){
      if(k===1){
        for(let j of [-1,1]){e(105+16*j,34,8,8,wine);e(105+16*j,32,7,7,red);r(102+16*j,28,4,2,cream);}
      }else if(k===0||k===4||k===5){
        const big=k===5?11:k===0?8:6;
        for(let j=0;j<5;j++){
          const x=105+(j-2)*8,y=23+Math.abs(j-2)*5;
          e(x,y,big+1,big+1,pine);e(x,y-1,big,big,color);
          line(105,34,x,y-3,k===4?green:lime,2);
        }
      }else{
        for(let j=0;j<7;j++){
          const t=j*2*Math.PI/7;
          e(105+Math.cos(t)*10,22+Math.sin(t)*9,6,6,pine);
          e(105+Math.cos(t)*10,22+Math.sin(t)*9,5,5,color);
        }
        e(105,21,7,7,plum);e(105,21,5,5,orange);
      }
    }
    for(let i=0;i<3;i++){
      const x=15+68*i;
      box(x-8,93,60,15,pine,ink,cream);text(x+22,98,care[i].toUpperCase()+' '+counts(days)[i]+'-'+target(k)[i],white);
    }
    if(days.at(-1)===0)for(let j=0;j<32;j++)r(FarmArt.noise(j,37)%206,(z*2+j*11)%79,1,4,mist);
    if(days.at(-1)===1){e(146,22,13,13,gold);e(146,22,10,10,cream);}
    if(days.at(-1)===2){
      for(let x of [5,147]){r(x,1,57,64,deep);for(let j=0;j<5;j++)r(x+j*12,2,10,63,blue);}
    }
  }
  const inventory=()=>S.state().greenhouse||{};
  const crop=v=>seeds.findIndex(([,needs])=>needs.join()===counts(v).join());
  const hint=([a,b,c])=>[a+' rain',b+' sun',c+' shade'].join(' · ');
  const select=k=>{L.keep(3,{k,days:[]});seed();};
  function sow(){
    page('Unmarked seeds',[
      ['isha','If I write “mint” on it I can get mint. Look what happens if I don’t write anything.'],
      'Six half days of weather decide what comes up. Follow a recipe or try your own. You can grow all six.'
    ],[
      ...seeds.map(([name,s],k)=>[name+(inventory()[k]?' ✓':''),()=>select(k),'crop'+k,hint(s)]),
      ['Leave the label blank',()=>select(-1),'blank'],Object.keys(inventory()).length>0&&['The windowsill',shelf,'shelf'],L.seal(3),leave
    ],(a,z)=>sprout(a,z,0,[]),{note:'At the glasshouse · '+Object.keys(inventory()).length+' / 6'});
  }
  function shelf(){
    const got=inventory(),chosen=Object.keys(got);
    const full=chosen.length===seeds.length;
    page('The windowsill',full?[
      'There are six damp rings on the wood. A small, careful hand has drawn the same rings on the other side of the glass.',
      ['isha','She’s put hers in the order we sent them. I thought she’d do that.']
    ]:'What came up, in the order of its arrival.',[
      ...Object.values(got).sort((a,b)=>a.order-b.order).map(({id,days})=>[seeds[id][0],()=>offer(id,days,true),'see'+id]),
      ['Another seed',sow,'again'],L.seal(3),book,leave
    ],(a,z)=>{const j=chosen[Math.floor(z/18)%chosen.length];sprout(a,z,+j,got[j].days);},{note:chosen.length+' / 6 · By the window'});
  }
  function offer(k,days,again=false){
    const [title,,color,scent]=seeds[k];
    const read=inventory()[k];
    if(!read){
      const order=Object.keys(inventory()).length+1;
      S.group('greenhouse',k,{id:k,order,days});
      if(order===6)S.mark('sixeggs','Six more rings on the other side of the window.');
    }
    const lines=['A few days later a leaf comes back in the pocket of the empty envelope. On the outside, a drawing of a nose.','“'+scent+'”'];
    const pic=(a,z)=>sprout(a,z,k,days),options=[['Another seed',sow,'sow'],['The windowsill',shelf,'shelf']];
    if(again)return page(title,lines,[...options,L.seal(3),leave],pic);
    L.finish(3,{line:'In the glasshouse, a strong chance of '+title.toLowerCase()+'. At least two clear rings of water on the sill.',
      reply:'We learned a new way to send a smell across town. Every postman along the route tried it.'},lines,pic,options);
  }
  function seed(i=1){
    const s=L.current(3,null);
    if(!s)return sow();
    const {days,k}=s,full=days.length===6,index=crop(days);
    const good=full&&index>=0,reached=good&&k===index;
    const key=k===-1?'An unmarked seed':seeds[k][0];
    const set=row=>{L.keep(3,{k,days:row});seed();};
    const names=['Pour a cup of rain','Open the blinds','Pull the shade'];
    const labels=['At the window','By the watering can','Behind the curtain'];
    page(good?seeds[index][0]:key,[
      good?k===-1?'Something came up.':reached?'The seedling matches the picture on the label.':
        'Instead of '+key.toLowerCase()+' you got '+seeds[index][0].toLowerCase()+'. The envelope is big enough for it.':
        full?'A perfectly good set of leaves. Give it one of each kind of weather, and see if you can get the flower to open.':
        (k>=0?'For '+key.toLowerCase()+' · '+hint(target(k)):'Try a little of each kind of weather.'),
      'So far · '+hint(counts(days))
    ],[
      good&&['Send it across',()=>offer(index,days),'send'],
      ...names.map((title,j)=>!full&&[title,()=>set([...days,[1,0,2][j]]),'day'+j,care[[1,0,2][j]]]),
      days.length>0&&['Undo half a day',()=>set(days.slice(0,-1)),'undo'],
      ['See all six labels',sow,'list'],Object.keys(inventory()).length>0&&['The windowsill',shelf,'shelf'],L.seal(3),leave
    ],(a,z)=>sprout(a,z,good?index:Math.max(0,k),days,good),{note:labels[i]+' · '+days.length+' / 6'});
  }
  return {film,seed,frame,premiere,theater,sprout,seeds,shots};
})();
