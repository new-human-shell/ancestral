/* The signal box follows the street car, not the other way round.
   The drive is playable at your own pace. Nothing expires mid-sentence. */
'use strict';
window.FarmSignal=(()=>{
  const L=FarmLoop,A=FarmLoopArt;
  const {ink,pitch,slate,plum,berry,red,pink,rose,peach,gold,sun,cream,white,sage,green,pine,foam,sea,lake,dusk,purple,brown,wood,cedar,flax}=A.colors;
  const {read,write,book,save,mark,panel,story,back,bye,go,route,name,day,here,place}=L;
  const {open,turn,event,scene}=FarmPage;
  const cast={
    madeleine:[['Have a seat. I’m studying to be the person who tells people where they are.',
      'You can hear this bell from all the way over at the beach. I’ve been asking around.',
      'I keep getting the right answers. Unfortunately I’m supposed to be asking the questions.'],
      'Try a shift in the tower',()=>dispatch(),'What’s the last bell for?',()=>bells(),['This morning a woman came up the stairs just to tell me she’d heard the last note from her kitchen.']],
    jocelyn:[['Anything that gets me to class. I need to be able to cruise.','Wait. Go back. I like the really long version.',
      'There was this one picture. I was still getting ready. It was the only good one.'],
      'How about a ride?',()=>bike(),'Read the long answer',()=>roll(),['I made it. It turns out I live two songs and half a chorus from school.']],
    marjorie:[['I have twenty-five minutes to go. Are you bored?','Do me a favor. Call me. I’m about to drive past a lot of nothing.',
      'Don’t take it again. The one where I’m making the face is my good one.'],
      'Keep her company on the road',resume,'The pictures from the booth',faces,['You know the last five minutes the other day? I was outside the house. I just hadn’t gone in yet.']]
  };
  // Movements are indexed by the bell calls given to each waiting tram.
  const runs=[
    [[0,'Market · She’s got bread going cold.'],[2,'Quay · He’s looking out at the water.'],[1,'Strand · She’s waiting for the opening chord.']],
    [[2,'Quay · Three wet umbrellas.'],[1,'Strand · One shoe in each hand.'],[2,'Quay · A man in a little blue hat.'],[0,'Market · Nine red apples.']],
    [[1,'Strand · A row of sleepy feet.'],[0,'Market · An empty basket.'],[1,'Strand · Somebody is laughing.'],[2,'Quay · The very last boat.']]
  ];
  const bellsAt=['Glass · low','Theater · middle','Water · high'];
  function desk(a,n,count,score,bad){
    const {r,e,box}=a;
    r(0,0,192,100,pine);box(8,6,176,88,slate,ink,foam);
    const cols=[red,sage,sea];
    for(let i=0;i<3;i++){
      const x=39+i*57;
      box(x-25,11,50,65,wood,ink,peach);
      r(x-1,12,3,19,ink);
      A.ring(a,x,32,16,15,cols[i]);
      box(x-19,39,38,8,cols[i],ink,cream);
      const ring=score.at(-1)===i&&n<7;
      e(x+(ring?n%2?4:-4:0),50,5,5,ring?sun:gold);
      a.text(x,62,['LOW','MID','HIGH'][i],cream);
    }
    for(let i=0;i<count;i++){
      const x=96+(i-(count-1)/2)*22;
      A.ring(a,x,85,7,6,i<score.length?cols[score[i]]:i===score.length&&bad?pink:ink);
    }
  }
  function dispatch(round=0,notes=[],wrong=false){
    const set=runs[round],i=notes.length;
    if(i===set.length){
      const all=Array.from(new Set([...(book('madeleine').shifts||[]),round]));
      save('madeleine',{shifts:all});
      if(all.length===3)mark('madeleine','After the last tram went home the whole junction rang.');
      return panel('Clear all the way','Three bells above the tracks.',[
        ['madeleine',all.length===3?'That’s everybody home. Well, almost.':'You got them all. Listen.'],
        'There’s a chair coming down every flight of stairs. Then, in the street, a little burst of applause.'
      ],[
        all.length===3?['Who’s left?',()=>bells(true),'bells']:['The next shift',()=>dispatch(runs.findIndex((_,j)=>!all.includes(j))),'shift'],
        ['Do the late run',()=>dispatch(2),'late'],['Open the windows',()=>bells(),'open'],bye
      ],(a,n)=>desk(a,n,set.length,notes),100);
    }
    const press=j=>{
      FarmScore.phrase([[0,2,4][j]],false);
      if(set[i][0]!==j)return dispatch(round,notes,true);
      dispatch(round,[...notes,j]);
    };
    panel('Dispatch · '+['Breakfast','Matinee','Last run'][round],'Three bells and a light for each waiting tram.',[
      ['madeleine',wrong?'That’s the other end of town. Just try again. It’s a bell.':'The line to the market has the low bell. Strand gets the middle one. High for the water.'],
      ...set.map((v,j)=>(j<i?'✓ ':j===i?'→ ':'')+v[1])
    ],[
      ...bellsAt.map((s,j)=>[s,()=>press(j),'bell'+j,'','instrument']),
      !FarmScore.inspect().enabled&&['Turn music on',()=>{FarmScore.listenHere();dispatch(round,notes,wrong);},'listen'],
      ['What did I get right?',()=>dispatch(round,notes),'check'],back
    ],(a,n)=>desk(a,n,set.length,notes,wrong),97);
  }
  function bells(end=false){
    const q=book('madeleine').call||[0,2,4,1];
    const ring=(j)=>{
      const v=q.slice();v[j]=(v[j]+1)%5;save('madeleine',{call:v});FarmScore.phrase([v[j]],false);bells(end);
    };
    const play=()=>{FarmScore.listenHere();FarmScore.phrase(q,false);};
    panel('A call for the last person','A row of four little yellow bells.',[
      ['madeleine',end?'Me. I’m still here. Somebody has to call me down from the tower.':'Something funny right at the end. When you’re not expecting it.'],
      'Tap a bell to change its note. The driver will hear this one all the way down the line.'
    ],[
      ['Listen to all four',play,'play'],
      ...q.map((p,j)=>['Bell '+(j+1)+' · '+['do','mi','sol','la','do ↑'][p],()=>ring(j),'pitch'+j,'','instrument']),
      ['Call her down',()=>{save('madeleine',{ring:q});FarmScore.phrase(q,false);story('Last person out',[
        'There’s a loud series of clatters from the stairs.',
        ['madeleine','Was I supposed to get my chair? Everybody else brought their chair.']
      ],[['Ride with her',()=>FarmTram.ride('wye',2,1),'ride'],window.FarmBackroad?.offer?.('madeleine'),bye]);},'down'],bye
    ],a=>{
      a.r(0,0,192,100,slate);
      for(let j=0;j<4;j++){
        const x=30+44*j,y=66-q[j]*10;
        a.r(x,0,2,y,wood);A.ring(a,x,y,14,14,gold);a.box(x-17,y+3,34,8,flax,ink,sun);a.e(x,y+13,4,3,cream);
      }
    });
  }
  const long=[
    'Yes.',
    'I might be late, though.',
    'I saw a woman take her hands off the handlebars going downhill this morning.',
    'She was standing up on the pedals so I thought she was balancing.',
    'Then I could see she was conducting.',
    'I came all the way round by the river and she was still doing it.',
    'Anyway, I’m outside.'
  ];
  function roll(i=0){
    panel('The long answer','A handwritten message curls down from a little machine.',[
      'Jocelyn unrolls a little more of the message.',
      ...long.slice(0,i+1)
    ],[
      i<6?['Keep reading',()=>roll(i+1),'read']:['Look outside',()=>bike(),'bike'],
      i>0&&['Roll it up',()=>roll(),'roll'],back
    ],a=>{
      a.r(0,0,192,100,slate);a.box(21,7,150,36,green,ink,foam);a.r(33,20,126,8,pitch);
      a.box(44,23,104,16+i*9,cream,ink,flax);
      for(let j=0;j<=i;j++)a.r(49,29+j*9,[9,47,87,81,64,78,33][j],2,plum);
    });
  }
  const sections=[
    ['The bicycle lane','Take the street with all the lights','Take the hill by the library'],
    ['At the water','Catch the little ferry','Stay on the bank'],
    ['Behind the classrooms','Try the gate by the science building','Listen to the rest of the song']
  ];
  const costs=[[4,6],[3,7],[3,5]];
  function bike(path=[],held=false){
    const i=path.length,minutes=path.reduce((sum,q,j)=>sum+costs[j][q],Number(held));
    const lead=['We have fifteen minutes before class. Which way?','At the corner I’m going to take both hands off the handlebars. Watch.',
      'If we’re late we can always go in the other door. The instructor is always looking at the first door.'];
    if(i===3){
      mark('jocelyn','We took '+minutes+' minutes getting to class.');
      save('jocelyn',{path,minutes,held});
      window.FarmBackroad?.receipt?.(path,minutes,held);
      return panel('At the door','A bicycle leans against the school wall.',[
        ['jocelyn',minutes===15?'We’re exactly on time. I have literally never done that.':minutes<15?'We have time to go down that hill again.':
          'I’ve never been so glad to be late. I always miss the end of the song.'],
        path[1]?'On her sleeve a little stripe of river mud.':'The ferry ticket is still tucked under the bell.'
      ],[minutes===14&&['Hold the gate · 1 min',()=>bike(path,true),'hold'],
        window.FarmBackroad&&['Take the crossing to Campbell','backroad-basket','backroad'],
        ['Try the other way',()=>bike(),'again'],['Read her long answer',()=>roll(),'letter'],['School','annex','school'],bye],(a,n)=>road(a,n,0,true));
    }
    panel(sections[i][0],'Two bicycle tires follow the river.',[
      ['jocelyn',lead[i]],'So far · '+minutes+' minutes'
    ],[0,1].map(j=>[sections[i][1+j],()=>bike([...path,j]),'turn'+j,costs[i][j]+' min']).concat([!i&&window.FarmBackroad?.offer?.('jocelyn'),back]),
    (a,n)=>road(a,n,i,true),82,'greenway');
  }
  function road(a,n,i,bike=false){
    const {r,e}=a;
    a.horizon(56,!bike);
    r(0,53,192,47,sea);r(0,64,192,36,slate);r(0,63,192,2,cream);
    for(let j=0;j<10;j++){
      r(j*26-(n*3%26),94,11,2,cream);
      if(i%3===0)r(j*19-(n%19),58,13,1,foam);
    }
    for(let j=0;j<5;j++){
      const x=70*j-58-(n*2%70);
      if(i%3===1){
        r(x,26,37,39,plum);r(x-2,23,41,6,brown);
        for(let l=0;l<3;l++)r(x+5+10*l,37,6,9,l?gold:cream);
      }else if(i%3===2){
        r(x,39,4,26,brown);e(x,35,15,12,pine);e(x,27,12,10,green);
      }else{r(x,27,2,38,ink);r(x-3,26,9,3,ink);e(x,30,3,2,sun);}
    }
    if(!bike)A.smallCar(a,83,83,red,true);
    else{
      for(const x of [73,113]){A.ring(a,x,80,13,13,foam);a.e(x,80,10,10,slate);}
      const line=(x,y,u,v)=>a.line(x,y,u,v,red,2);
      line(73,80,92,80);line(92,80,80,58);line(73,80,85,64);line(92,80,107,63);line(85,64,107,63);line(113,80,103,54);
      a.r(74,55,13,4,ink);a.r(96,53,13,3,ink);
      const x=92+Math.round(8*Math.cos(n/3)),y=80+Math.round(7*Math.sin(n/3));line(92,80,x,y);r(x-3,y-1,8,3,ink);
    }
  }
  // The caller can put the phone down. Waiting at a light, sitting in
  // the driveway and the return journey are all part of the same call.
  const miles=[
    ['There’s a bit of a squeak. Tell me if you can hear it.',[
      ['I can hear it.','Oh, thank God. My car doesn’t do it if anybody’s in here with me.'],
      ['All I hear is you.','Hang on. I’ll put you nearer the squeak.']]],
    ['I can never think of anything to say if I have to think of something to say. What’s to your left?',[
      ['A yellow light.','Hey! A yellow light. We’re in the same place.'],
      ['A person I know.','Tell them I said hi. Now I’m a person they know too.']]],
    ['There’s a house here where the Christmas lights have been on for eleven months.',[
      ['Maybe somebody likes them.','I do. I get to count the purple ones when I stop at the light.'],
      ['Maybe they haven’t noticed.','Once I went by just as somebody was reaching out the window to fix one.']]],
    ['Do you ever forget which way you’re going on this road?',[
      ['All the time.','Right? It all looks like the way home from here.'],
      ['I know by the water.','When it’s this dark I think there’s water on both sides.']]],
    ['Wait. Don’t go. I want you to hear something.',[
      ['I’m here.','That sound right there.'],
      ['Keep listening.','There. Did you hear it?']]]
  ];
  function resume(){
    const call=book('marjorie').call;
    if(call&&call.length<5)return drive(call);
    drive([]);
  }
  function drive(call){
    const i=call.length,answer=i?miles[i-1][1][call[i-1]][1]:'';
    if(i===5){
      mark('marjorie','We stayed on the phone all the way home.');
      return panel('The driveway','A car at rest outside the house. A porch light comes on.',[
        'A tiny click. The low sound you hadn’t noticed goes away. A door, a little way off, opens and closes.',
        ['marjorie','That’s the front door. They hear the car and come out to meet me. Every time.'],
        call[2]===0?'The lights on this house are purple, too.':'For a moment you’re standing in the driveway with her.'
      ],[
        ['Let her go in',()=>goodnight(false),'go'],['Stay a little longer',()=>goodnight(true),'stay'],
        ['The first mile',()=>drive([]),'first']
      ],(a,n)=>{
        a.horizon(50,true);a.r(0,53,192,47,slate);a.box(97,18,88,50,plum,ink);
        a.f([[88,23],[139,3],[190,23]],brown);a.box(113,35,18,32,cream,ink);a.box(151,31,21,20,gold,ink);
        for(let j=0;j<10;j++)a.e(101+j*9,24,2,2,j%2?purple:white);
        A.smallCar(a,68,77,red);a.r(123,46,2,3,brown);
      },0,'afterhours');
    }
    const opts=miles[i][1].map(([line],j)=>[line,()=>{
      const choices=[...call,j];save('marjorie',{call:choices});drive(choices);
    },'answer'+j]);
    panel((25-i*5)+' minutes to go','The lights of the next town through the car window.',[
      ...(answer?[['marjorie',answer]]:[]),['marjorie',miles[i][0]],
      i===0?'On the other end of the line you hear a turn signal.':i===4?'The turn signal comes back. Slower now.':''
    ].filter(Boolean),[
      ...opts,['Stop at the lights',()=>{save('marjorie',{call});closeModal();},'pause','Pick the call up here next time.']
    ],(a,n)=>road(a,n,i),94,'lamps');
  }
  function goodnight(stay){
    const old=book('marjorie');
    save('marjorie',{last:old.call,stayed:stay,call:[]});
    story('At the front door',[
      ['marjorie',stay?'I can put you in my pocket if you want to come in.':'Okay. Thanks for getting me home.'],
      stay?'A great rushing sound as she puts the phone away. Then you hear her, much farther off, saying hello to somebody.':
        'The room at your end of the line is unexpectedly quiet.'
    ],[['Drive back another day',()=>drive([]),'again'],['See the picture she kept',faces,'photo'],bye]);
  }
  function faces(){
    story('A strip of pictures',[
      'Four almost identical faces and a fifth one in the middle of escaping.',
      ['marjorie','That one. I want that one. The other four are what I look like when somebody tells me to be myself.']
    ],[['Go to the booth',go('booth'),'booth'],['On the road',resume,'ride'],bye]);
  }
  function found(){
    const stamp=book('jocelyn').minutes;
    scene('Found under the seat',[
      stamp?'A bit of paper with the number '+stamp+' written on it and a drawing of a bicycle.':
        'A pencil, two different shoes and an envelope addressed to “The man who sits here.”',
      'The driver has put them all back on the seat so they can have another go at being found.'
    ],[['Look for the bicycle',()=>bike(),'bike'],['Open the long message',()=>roll(),'roll'],back]);
  }
  function pair(k,id,who){
    const together=(u,v)=>k===u&&who.includes(v)||k===v&&who.includes(u);
    if(together('jocelyn','madeleine'))return ['The last turn',()=>story('Turn left at the tree',[
      ['madeleine','I can give you directions from wherever you are.'],
      ['jocelyn','I’m at the tree.'],['madeleine','Can you be more specific?'],
      ['jocelyn','The one I’m leaning against.']
    ],[['Try dispatch',()=>dispatch(),'work'],bye])];
    if(together('marjorie','jocelyn'))return ['Wait for the signal',()=>story('Mileage',[
      ['marjorie','She came in on my passenger side and went out the other door.'],
      ['jocelyn','Well, I couldn’t go around you. The light changed.']
    ],[['Take a ride',()=>bike(),'ride'],bye])];
    if(together('marjorie','madeleine'))return ['The squeak',()=>story('It stopped again',[
      ['madeleine','Try making the noise with your mouth.'],
      ['marjorie','I can only do it when you’re not looking at me.'],
      'Madeleine turns around, smiling, and puts a hand over her eyes.'
    ],[['Get her on the phone',resume,'phone'],bye])];
  }
  function object(id,j){
    (id==='tower'?[()=>bells(),()=>dispatch(),()=>roll(),found,()=>dispatch(2)]:
      [()=>bike(),()=>bike(),resume,faces,found])[j]();
  }
  const echo=k=>({
    marjorie:'A little red car on the bridge. The driver is talking to somebody and pointing at the water.',
    madeleine:'A bell sounds and you hear somebody answer it a little way up the hill.',
    jocelyn:'There’s a bicycle coming up alongside the tram. The rider mouths the words to something you can almost hear.'
  })[k];
  return {cast,object,pair,echo,bells,dispatch,bike,resume};
})();
