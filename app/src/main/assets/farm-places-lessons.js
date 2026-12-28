/* Self-contained visits. The clocks on the copier and the highway belong to
   those memories, never to the household or the player's calendar. */
'use strict';
window.FarmLessons=(()=>{
  const ui=()=>FarmElsewhere.ui;
  const ink='#39304a',paper='#fff3d5',gold='#f9c64f',blue='#4d9cb9',sea='#25757d',green='#568948',red='#bf5048';
  function view(root){return FarmPlacesArt.kit(root.querySelector('canvas'));}
  function fountain(speed=25,guess=''){
    const {page,canvas,motion,milestone}=ui(),launched=!!guess;
    const choices=launched?[
      ['Try another speed',()=>fountain(speed%75+25)],['Race again',()=>fountain(speed)]
    ]:[
      ['The dropped one',()=>fountain(speed,'drop')],['The thrown one',()=>fountain(speed,'throw')],
      ['Together',()=>fountain(speed,'both')],['Change speed',()=>fountain(speed%75+25)]
    ];
    choices.push(['Across the snow to the university',()=>FarmLife.open('campus-snow')]);
    const root=page('Edmonton · frozen fountain',launched?'Two snowballs. One clock.':
      'Let go of one snowball and throw the other sideways at '+speed+' pixels per second. In still air, neglecting drag, which one lands first?',choices,
      canvas('Two snowballs above the ice',144,80));
    const a=view(root);
    function frame(t){
      const s=launched?Math.min(1,t/2.4):0,x=34+s*speed,y=17+s*s*48;
      a.horizon(47,true);a.r(0,42,144,38,'#586e96');a.r(0,68,144,12,'#c4dfeb');
      a.box(4,19,15,49,blue);a.r(1,15,22,5,paper);a.e(11,12,9,4,paper);
      for(let i=0;i<=s*20;i++){
        const v=i/20;
        a.r(24,17+v*v*48,1,1,paper);a.r(34+v*speed,17+v*v*48,2,1,gold);
      }
      a.e(24,y,4,4,ink);a.e(24,y,3,3,paper);a.e(x,y,4,4,ink);a.e(x,y,3,3,gold);
      a.text(93,5,Math.round(s*100)+' TICKS');
      if(s===1){
        root.querySelector('p').textContent=(guess==='both'?'Exactly. ':'Together. ')+'Both fall the same distance in each tick. Giving one a sideways speed never changes its downward acceleration.';
        milestone('ice','On the ice in Edmonton, two snowballs landed together.');return false;
      }
    }
    frame(0);if(launched)motion(root,frame,30);
  }
  function pendulum(ratio=2,gravity=1){
    const {page,canvas,motion,milestone}=ui(),period=(2*Math.PI*Math.sqrt(ratio/(9.81*gravity))).toFixed(2);
    if(ratio===4)milestone('length','I gave a pendulum four times the length and watched it take twice as long.');
    const root=page('Student lab','Left, a one-metre string. Right, '+ratio+' m. For small swings here the right pendulum takes about '+period+' seconds per cycle. Can you make it take twice as long as the left one?',[
      ['1 metre',()=>pendulum(1,gravity)],['2 metres',()=>pendulum(2,gravity)],['4 metres',()=>pendulum(4,gravity)],
      [gravity===1?'Try lunar gravity':'Bring both back to Earth',()=>pendulum(ratio,gravity===1?1/6:1)]
    ],canvas('Two suspended brass weights on strings',144,77));
    const a=view(root);
    motion(root,t=>{
      a.r(0,0,144,77,ink);
      for(let x=4;x<144;x+=6)for(let y=5;y<77;y+=6)a.r(x,y,1,1,'#514864');
      for(const [cx,length] of [[35,1],[103,ratio]]){
        const phase=t*Math.sqrt(9.81*gravity/length),angle=.24*Math.cos(phase);
        const x=cx+Math.sin(angle)*length*13,y=7+Math.cos(angle)*length*13;
        a.box(cx-22,3,44,5,blue);a.line(cx,8,x,y,paper);a.e(x,y,5,5,'#99564b');a.e(x,y-1,4,4,gold);
        a.text(cx,67,Math.floor(phase/(2*Math.PI))+' CYCLES');
      }
    },24);
  }

  // A four-page booklet needs two sheets. Wrong runs use up both paper and
  // time. The pile, settings and jam survive walking out of the copy room.
  function copier(note=''){
    const {get,put,milestone,action,panel,canvas}=ui();
    const s=get('copier',{stack:0,sheets:160,batch:50,duplex:false,staple:false,minutes:130,jam:false,cleared:false});
    const end=s.stack===200,late=s.minutes>480,clock=Math.floor(s.minutes/60)+':'+String(s.minutes%60).padStart(2,'0')+' AM';
    const desc=end&&!late?'Two hundred neat packets. I put my forehead down on the warm lid for a minute.':
      late?'Students outside the door. It’s past eight. I can do that evening over.':
      'By 8 AM, make 200 four-page exams. Double-sided, stapled. The tray holds 160 sheets.';
    const buttons=end||late?action('reset','Try another night'):
      '<div class="away-board">'+action('duplex',s.duplex?'Two-sided':'One-sided')+action('staple',s.staple?'Stapled':'Loose pages')+
      action('batch','Batch of '+s.batch)+action('fill','Refill tray')+'</div>'+
      '<div class="away-line">'+action('print',s.jam?'Clear jam':'Print exams','green')+action('reset','Start over')+'</div>';
    const update=(note,minutes=0)=>{
      s.minutes+=minutes;put('copier',s);copier(note);
    };
    const root=panel('Copy room · '+clock,canvas('Exams in the output tray',144,48)+
      '<output>'+s.stack+' / 200 ready\n'+s.sheets+' sheets left</output><p>'+desc+'</p>'+
      (note&&!late?'<div class="away-pencil" role="status">'+esc(note)+'</div>':'')+buttons,{
      reset:()=>{put('copier',null);copier();},
      duplex:()=>{s.duplex=!s.duplex;update('');},staple:()=>{s.staple=!s.staple;update('');},
      batch:()=>{s.batch=s.batch===50?100:s.batch===100?200:50;update('');},
      fill:()=>{if(s.sheets===160)return;s.sheets=160;update('The paper is still warm from the supply closet.',8);},
      print:()=>{
        if(s.jam){s.jam=false;s.cleared=true;update('A scrap of somebody’s résumé. The motor starts up again.',12);return;}
        if(!s.sheets){update('Tray empty.');return;}
        if(s.stack>=80&&!s.cleared){s.jam=true;update('A strange grinding sound. Paper jam.');return;}
        const size=s.duplex?2:4,n=Math.min(200-s.stack,s.batch,Math.floor(s.sheets/size));
        if(!n){update('Refill the tray first.');return;}
        s.sheets-=n*size;
        if(s.duplex&&s.staple)s.stack+=n;
        update(!s.duplex?'Four sheets per exam. These were printed on one side.':!s.staple?'Loose sheets everywhere. Switch on the stapler.':
          n+' exams ready.'+(s.sheets<size?' The tray is empty.':''),Math.ceil(.85*n)+4);
      }
    },'copier');
    if(end&&!late)milestone('exams','I got 200 double-sided, stapled exams ready before class.');
    const a=view(root);
    a.r(0,0,144,48,'#6b6080');a.r(0,40,144,8,'#3d3750');a.box(34,6,67,38,'#a7b8c7');
    a.box(29,2,76,7,paper);a.box(40,13,55,12,ink);a.text(67,16,s.jam?'JAM':end?'DONE':'COPY',s.jam?'#ff8874':'#9fedbf');
    a.box(41,28,52,12,'#6e7e92');a.r(44,37-Math.floor(s.sheets/20),46,Math.floor(s.sheets/20),paper);
    a.box(97,32,41,4,'#758294');
    for(let y=0;y<Math.ceil(s.stack/20);y++){a.r(102+y%3,30-2*y,32,1,paper);a.r(102+y%3,30-2*y,2,1,ink);}
    a.e(14,32,9,6,red);a.r(5,27,17,9,red);a.e(13,26,9,3,paper);a.e(13,26,7,2,ink);
  }

  function squares(n=1,lecture=false){
    const {page,canvas,milestone}=ui();
    const root=page(lecture?'Class · an unscheduled proof':'Graduate office',n===6?
      'Each new corner has two arms of length n, sharing one square. Add 2n − 1 each time, and the first n odd numbers fill an n by n square.':
      'A square with side '+n+' contains '+n*n+' tiles. How many tiles will the next L-shaped border need?',
      n===6?[['Try another idea',()=>circle(1,true)],['Begin with one tile',()=>squares(1,lecture)]]:
      [2*n,2*n+1,2*n+2].sort((x,y)=>(x+n)%3-(y+n)%3).map(count=>[String(count)+' tiles',()=>{
        if(count===2*n+1)return squares(n+1,lecture);
        page('At the corner',count===2*n?'One strip down, one strip across. What connects their ends?':'Those two arms share the tile at the corner.',
          [['Try the border again',()=>squares(n,lecture)]]);
      }]),canvas('A square built of odd-numbered borders',144,75));
    if(n===6)milestone('squares','We built a square out of odd numbers.');
    const a=view(root);
    a.r(0,0,144,75,'#25484e');
    for(let x=0;x<n;x++)for(let y=0;y<n;y++)
      a.r(11+x*10,7+y*10,9,9,['#f1c361','#f2a39b','#73cbba',paper,'#a294d4','#86bce9'][Math.max(x,y)]);
    a.text(107,28,n+' X '+n,paper,2);a.text(108,47,n*n+' TILES',gold);
  }
  function circle(step=1,lecture=false){
    const {page,canvas,milestone}=ui(),n=2**(step+1);
    const root=page(lecture?'Class · keep the door open':'Graduate office',step<5?
      'Cut a circle into '+n+' slices. Alternate them, point up and point down. What happens if the slices get thinner?':
      'The wavy edge flattens. Half the circumference along the base, one radius up the side. The area approaches πr × r.',
      step<5?[['Double the slices',()=>circle(step+1,lecture)]]:
      [['Put the circle back together',()=>circle(1,lecture)],['Try the odd numbers',()=>squares(1,lecture)]],
      canvas('Alternating sectors of one circle',240,106));
    if(step===5)milestone('circle','The last few slices made the circle’s area almost obvious.');
    const a=view(root),rad=49,half=Math.PI/n,dx=rad*Math.sin(half),dy=rad*Math.cos(half);
    a.r(0,0,240,106,'#24484a');
    for(let i=0;i<n;i++){
      const dir=i%2?-1:1,x=120+(i-(n-1)/2)*dx,y=53-dir*dy/2,points=[[x,y]];
      for(let j=-8;j<=8;j++)points.push([x+rad*Math.sin(j*half/8),y+dir*rad*Math.cos(j*half/8)]);
      a.f(points,i%2?'#6bc5be':gold);
    }
  }
  function lecture(){
    const {page,milestone}=ui();
    const aside=()=>{
      milestone('class','We left the prescribed problem on the board and followed a question instead.');
      page('From the back row','“Do we have to take somebody’s word for the formula? Can we see where it comes from?”\n\nI put the lesson plan face down.',
        [['Draw some odd numbers',()=>squares(1,true)],['Cut up a circle',()=>circle(1,true)]]);
    };
    page('A class by the sea','The printed plan says “Apply the formula.” Someone in the back wants to know who thought of it.',
      [['Answer the question',aside],['Hand out the worksheet',()=>page('A raised hand','Nobody has picked up a pencil yet. I can hear the waves in the pause.',[['Follow the question',aside]])],
        ['Walk around campus',()=>FarmLife.open('campus-courtyard')]]);
  }
  function dissertation(){
    const {panel,action,get,put}=ui();
    const root=panel('Unfinished dissertation','<p>Chapter 4\n\nIt would be enough, at this point, to show that</p>'+
      '<label>A thought in the margin<textarea rows="4" maxlength="720" placeholder="Maybe if…"></textarea></label>'+
      '<div class="away-line">'+action('save','Keep the note')+action('office','Walk into the old office')+'</div><small>The sentence still ends there.</small>',{
      office:()=>{put('margin',root.querySelector('textarea').value);FarmLife.open('campus-office');},
      save:()=>{put('margin',root.querySelector('textarea').value);ui().page('Unfinished dissertation','I put the pages back under the coffee cup. Four more words would make a sentence.',[['Look again',dissertation]]);}
    });
    root.querySelector('textarea').value=get('margin','');
  }


  // A tiny radio. Sound exists only when the player touches a tuning button
  // or rings the bell. The road and the signal also work without audio.
  let sound;
  function play(notes,duration=.22,decay=.32){
    try{
      window.FarmScore?.duck?.(Math.ceil(1000*(duration*notes.length+decay)));
      sound??=new AudioContext();
      if(sound.state==='suspended')sound.resume().catch(()=>{});
      const now=sound.currentTime;
      notes.forEach((frequency,i)=>{
        if(!frequency)return;
        const oscillator=sound.createOscillator(),gain=sound.createGain(),start=now+duration*i;
        oscillator.type='sine';oscillator.frequency.value=frequency;
        gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.07,start+.012);
        gain.gain.exponentialRampToValueAtTime(.001,start+decay);
        oscillator.connect(gain).connect(sound.destination);oscillator.start(start);oscillator.stop(start+decay);
      });
    }catch{}
  }
  const roadLines=[
    'I put the books on the passenger seat where I can reach them when I stop. Four hours to breakfast.',
    'The reflection of my headlights goes by on the side of a milk tanker. For a second I have company.',
    'The road divides at a row of dark orange groves. Her directions say to stay with the coast.',
    'One more hill. I know which window she’ll be in by the time I park.',
    'There she is. She’s been watching the road over the top of her book.',
    'The books are back beside me, in the other order. The light stays on in the window until I turn the corner.',
    'I catch myself opening my mouth to tell her something. It takes a while to get used to the empty seat.',
    'There’s the fork again. The ocean is on the other side of me now.',
    'The last of the music. There’s something folded into the book she gave back.',
    'Four hours each way. I carry both books in with me. It’s just after midnight.'
  ];
  const scores=[
    ['Static',[]],['Low tide',[262,330,392,494,0,392,330,294,262,196,262,330,294,247,196]],
    ['Taillights',[294,349,392,440,0,523,440,392,349,294,0,349,294,220,196]],
    ['Long way home',[330,392,494,392,370,330,294,247,0,247,294,330,262,247,196]]
  ];
  function drive(){
    const {get,put,canvas,page,motion,milestone}=ui();
    const stage=get('miles',0),station=get('radio',0);
    const advance=n=>{put('miles',n);drive();};
    const tune=()=>{
      const n=(station+1)%scores.length;
      put('radio',n);play(scores[n][1]);drive();
    };
    const routeWrong=()=>page('The orange groves','I pull into a turnout and unfold the map. The coast road loops around to the same place.',[['Back to the fork',drive]]);
    const choices=stage===4?[['Have breakfast with Mei',()=>breakfast(true)]]:
      stage===9?[['Open the folded page',()=>page('Pencil, on the bookmark','“You still owe me a word in English. Next time.”\n\nThe pencil has worn through the paper where she underlined “next”.',
        [['Start another visit',()=>advance(0)]])],['Drive again',()=>advance(0)]]:
      stage===2||stage===7?[[stage===2?'Keep to the coast':'Follow the groves inland',stage===2?()=>advance(3):routeWrong],
        [stage===2?'Turn inland':'Take the coast road',stage===2?routeWrong:()=>advance(8)]]:
      [[stage?'Drive another hour':'Start the car',()=>advance(stage+1)]];
    if(stage!==4&&stage!==9)choices.push(['Tune the radio · '+scores[station][0],tune]);
    choices.push(['Four Hours to Breakfast · Take the wheel',()=>FarmLife.open('coast-drive')]);
    if(stage===9)milestone('drive','I made the eight-hour round trip for breakfast with Mei.');
    const hour=stage<=4?stage:stage-5+20;
    const root=page('California · '+(hour%12||12)+':10 '+(hour>=12&&hour<24?'PM':'AM'),roadLines[stage],choices,
      canvas('Night road through California',162,91));
    const a=view(root);
    motion(root,time=>{
      const t=(stage===4||stage===9)?0:time,bend=13*Math.sin(t*.54);
      a.horizon(33,true);a.r(0,33,162,58,'#283940');
      const cx=y=>81+bend*(1-y),width=y=>4+82*y;
      a.f([[cx(0)-4,33],[cx(0)+4,33],[166,86],[-4,86]],'#404159');
      a.f([[72,38],[91,38],[157,80],[0,80]],'#e8c67421');
      for(let i=0;i<8;i++){
        const v=((i+t*1.25)%8/8)**2,y=33+53*v;
        a.r(cx(v)-v, y,1+3*v,1+7*v,'#f3c66d');
        for(const side of [-1,1]){
          const x=cx(v)+width(v)*side;
          a.r(x,y-12*v,1+v*3,13*v,paper);a.r(x,y-12*v,1+v*3,3*v,side===1?red:gold);
        }
      }
      if(stage===4||stage===9){
        a.box(52,14,58,30,red);a.box(49,10,64,9,'#d58663');a.text(81,12,stage===4?'BREAKFAST':'HOME');
        for(const x of [57,94])a.box(x,23,10,12,gold);
        a.box(75,23,11,20,sea);
      }
      a.r(0,74,162,17,ink);a.box(48,76,73,13,'#28434d');a.text(85,80,scores[station][0].toUpperCase(),gold);
      a.e(28,89,21,15,'#241e32');a.e(28,89,17,12,ink);a.line(28,89,34+Math.sin(t)*2,78,red,2);
      a.box(131,78,25,8,red);a.box(127,84,25,6,paper);
      if(stage===4||stage===9)return false;
    },18);
  }
  function breakfast(route=false){
    const {page,canvas,get,put}=ui();
    const order=food=>{
      put('breakfast',food);
      page('Mei','“You made it. Have some of mine.”\n\nShe puts her plate of '+food+' between us, angles her book my way and holds the place with the handle of a spoon.',
        [['Read over her shoulder',()=>books(route)]]);
    };
    const root=page('Breakfast for two',get('breakfast')?'“'+get('breakfast')+' again? I can never decide. Pick one and we’ll share.”':
      '“You drove all night.” There are two cups of coffee, a pen from somewhere we’ve never been together and a stack of books.',
      [['Pancakes',()=>order('pancakes')],['Eggs on toast',()=>order('eggs on toast')],['Read the books first',()=>books(route)]],
      canvas('Two cups and a stack of pancakes',144,56));
    const a=view(root);
    a.plank(0,0,144,65);a.e(72,34,31,16,paper);a.e(72,32,26,13,'#cb8b4c');
    for(let j=0;j<3;j++){
      a.e(72,34-j*4,21,9,'#9d563c');a.e(72,32-j*4,20,9,'#eebc63');
    }
    a.e(69,24,9,6,'#a45c36');a.box(69,18,9,6,gold);a.r(77,24,5,16,'#bc6e37');
    for(const x of [25,119]){
      a.e(x,28,13,8,ink);a.r(x-12,15,25,14,red);a.e(x,29,12,6,red);a.e(x,15,12,6,paper);a.e(x,15,9,4,ink);
    }
  }
  function books(route=false){
    const {page,milestone,put}=ui();
    const lines=[
      ['Ask about 舍不得','“舍不得。Shěbude. You could say ‘reluctant to part with.’”\n\n“Like the last hour?”\n\n“Or the last pancake.” She cuts it in half.'],
      ['Find a word for 想','“我想你。Wǒ xiǎng nǐ. I miss you.”\n\n“Is it thinking about someone? Or missing them?”\n\n“On that drive, can you tell the difference?”'],
      ['Trade English for Mandarin','I write “Stay a little longer.”\n\nShe writes “再坐一会儿吧。” Sit a little longer. She pulls out the chair with her foot.']
    ];
    const read=(line,i)=>{
      milestone('two-books','Mei and I traded a word over breakfast.');
      const next=[['Keep reading',()=>books(route)]];
      if(route)next.push(['Drive home tonight',()=>{put('miles',5);drive();}]);
      page('In the margin',line,next,'<small>'+['舍不得','想','A little longer'][i]+'</small>');
    };
    page('Two open books','She’s halfway through a novel in Mandarin. I’ve been reading the same paragraph in English since I sat down.',
      lines.map(([title,line],i)=>[title,()=>read(line,i)]));
  }

  // Invented prints on the desk are a little data puzzle. No network or live
  // quotes. The clue on the visitor pass changes after reconciling the tape.
  function ticker(){
    const {page,canvas,put,milestone}=ui();
    const numbers=[98,102,101,99,100,110,108,111,107,104];
    const root=page('The overnight desk','Yesterday’s last print was 100. This morning opened at 110 and closed at 104. Over both sessions, which part of today accounts for the rise?',
      [['The open to the close',()=>page('Under the desk lamp','Trace the second row again. From the first print today to the last, it fell six.',[['Look again',ticker]])],
        ['The gap between sessions',()=>{
          put('tape',true);milestone('prints','The missing ten points were between the close and the next open.');
          page('Between sessions','Up ten before the first trade of the day, down six by the close. Four left. I lift the tape. There’s an old visitor pass under it.',
            [['Turn it over',badge]]);
        }],['Both rose',()=>page('Under the desk lamp','Start each line at its first dot. Now read the two end points aloud.',[['Check the tape',ticker]])]],
      canvas('Two sessions separated by an overnight gap',144,77)+'<output>Yesterday   98   → 100\nToday      110   → 104</output>');
    const a=view(root);a.r(0,0,144,77,ink);
    for(let i=0;i<6;i++)a.r(4,9+i*12,136,1,'#53425c');
    for(let i=0;i<10;i++){
      const x=9+i*14,y=61-4*(numbers[i]-98),c=i<5?gold:'#83d7bf';
      if(i&&i!==5)a.line(x-14,61-4*(numbers[i-1]-98),x,y,c);
      a.r(x-2,y-2,4,4,c);
    }
    a.r(72,2,1,60,'#cb8e84');a.text(36,67,'YESTERDAY');a.text(107,67,'TODAY');
  }
  function badge(){
    const {get,page,put,milestone}=ui();
    if(!get('tape'))return page('Visitor badges','The corner of a card is sticking out from under the ticker tape. The clerk needs those two sessions reconciled first.',[['Read the tape',ticker]]);
    put('badge',true);milestone('badge','I recognized the young man at the opening bell of the New York Stock Exchange.');
    page('New York Stock Exchange','The man at the opening bell is much younger than me. I know the particular way he stands when somebody’s about to take his picture.\n\nIt’s me.',
      [['Go up to the bell',bell]]);
  }
  function bell(){
    const {get,page,put,milestone,canvas,motion}=ui();
    if(!get('badge'))return page('Before the opening bell','There’s a place for someone up on the balcony. A stack of visitor badges sits by the stairs.',[['Check the badges',badge]]);
    const root=page('9:30 · New York',get('rang')?'I remember the sound in my hand longer than the one in my ears.':'The floor clerk holds up three fingers. Two. One.',
      [['Ring the opening bell',()=>{
        play([988,1976,1479,988,1976],.12,1.7);put('rang',true);
        milestone('bell','I stood where I once rang the opening bell.');
        bell();
      }],['Step onto the balcony',()=>FarmLife.open('exchange-balcony')]],canvas('A polished brass bell on the balcony',144,69));
    const a=view(root),rang=get('rang');
    motion(root,t=>{
      const x=72+(rang?Math.floor(Math.sin(t*16)*8*Math.exp(-t*2)):0);
      a.r(0,0,144,69,ink);
      for(let i=0;i<21;i++)a.r(i*7,5,4,7,i%3?green:red);
      FarmPlacesArt.bell(a,x,58);
      if(!rang||t>2)return false;
    },24);
  }


  function tea(){
    const {page,put,get,milestone}=ui();
    const cups=get('cups',[]);
    if(cups.length===2){
      milestone('tea','Two different cups, a short table and the first place we sat and talked.');
      return page('The first two cups','I pour '+cups[0]+' into the chipped blue one and '+cups[1]+' into the other. There’s a faint stripe of sun on the floor by the time the conversation slows.',
        [['Listen to Mei read',()=>books()],['Put the kettle back on',()=>{put('cups',[]);tea();}]]);
    }
    page('The apartment · tea',cups.length?'One cup of '+cups[0]+'. What goes in the other?':'I remember the way we had to turn sideways to pass each other in the kitchen. Warm the blue cup first.',
      ['jasmine tea','oolong','plain hot water'].map(drink=>[drink,()=>{put('cups',[...cups,drink]);tea();}]));
  }
  function beforeFather(){
    const {page,milestone}=ui();
    const follow=()=>{
      milestone('before-daddy','I met Daddy when he was still just Jason. I remembered how he explained things.');
      page('Jason','“Luna. Like the moon. Would you draw it for me?” He holds out a marker.\n\nI know this hand from the other side. I used to have to stand on a chair to reach that board.',
        [['Draw a circle together',()=>circle()],['Walk to the diner',()=>FarmLife.open('years')]]);
    };
    page('Jason · Santa Barbara','I know the voice before I see him. He has no idea who I am yet.\n\n“Are you here for the class?”',
      [['Tell him my name',follow],['Let him teach',lecture],['Look at the machine',copier]]);
  }
  function moving(){
    const {get,put,page,canvas,milestone}=ui();
    const objects=[
      ['The porcelain teapot','A little tea tray under the red lanterns. I know exactly where this goes upstairs.'],
      ['The teddy bear','I remember this bear on guard beside her picture books. It used to be nearly as big as she was.'],
      ['The duck painting','I know where these ducks end up. I have never been able to use that bathroom without feeling observed.']
    ];
    const packed=get('texas',[]),done=packed.length===objects.length;
    if(done)milestone('texas','I found the old house in three things that came to Texas.');
    const root=page('Escondido · moving day',done?'I know these things from Texas. The names of the rooms on the cartons are different here.':
      'Mei is wrapping the breakables in towels. Some of these things are still in our house in Texas.',
      done?[['Look through the boxes again',()=>{put('texas',[]);moving();}]]:
      objects.flatMap(([title,line],i)=>packed.includes(i)?[]:[[
        title,()=>{put('texas',[...packed,i]);page(title,line,[['Pack it carefully',moving]]);}
      ]]),canvas('Boxes for the move to Texas',144,66));
    const a=view(root);
    a.plank(0,0,144,78);
    for(let i=0;i<3;i++){
      const x=i*45+26;
      if(packed.includes(i)){a.crate(x-17,21,'TX');continue;}
      if(i===0){
        a.f([[x-6,32],[x-15,21],[x-15,27],[x-6,40]],paper);
        a.e(x+11,34,6,7,paper);a.e(x+11,34,4,5,'#d68b51');a.e(x,34,11,10,paper);a.r(x-9,33,19,2,blue);
        a.box(x-7,22,15,4,blue);a.r(x-1,19,3,4,blue);
      }else if(i===1){
        a.e(x,38,10,12,'#995c36');
        for(const dir of [-1,1]){
          a.e(x+dir*8,17,5,5,'#995c36');a.e(x+dir*8,17,3,3,'#e09760');
          a.e(x+dir*9,45,6,6,'#995c36');a.e(x+dir*9,45,3,3,'#e09760');
        }
        a.e(x,24,11,10,'#bb7440');a.e(x,28,6,4,'#e8a566');a.r(x-2,25,4,2,ink);
        a.r(x-6,21,3,3,ink);a.r(x+4,21,3,3,ink);
      }else{
        a.box(x-18,19,37,29,'#292133',gold);
        for(const side of [-1,1]){
          const u=x+side*8;
          a.e(u,34,7,9,paper);a.e(u,39,6,2,gold);
          a.r(u-4,32,2,2,ink);a.r(u+3,32,2,2,ink);a.line(u-5,29,u-2,31,ink);a.line(u+5,29,u+2,31,ink);
        }
      }
    }
  }
  function blocks(word=''){
    const {page,canvas,milestone}=ui(),done=word==='LUNA';
    if(done)milestone('luna','She let the four blocks stand for almost a second.');
    const choices=done?[['Knock it down together',()=>blocks()]]:
      [...'NALU'].filter(ch=>!word.includes(ch)).map(ch=>[ch,()=>blocks(word+ch)]);
    if(word&&!done)choices.push(['Tip them over',()=>blocks()]);
    const root=page('Luna’s blocks',done?'She pats the L, looks at me very seriously, and starts to laugh.':
      '“Luna.” She knows I’m talking about her. The letter blocks come in and out of my hands faster than I can stack them.',
      choices,canvas('Letter blocks on the rug',144,63));
    const a=view(root);
    a.plank(0,0,144,79);a.rug(7,8,130,46);
    for(let i=0;i<4;i++){
      const x=17+28*i;
      a.box(x,19,26,26,word[i]?[sea,red,green,blue][i]:'#6e4851',ink,gold);
      if(word[i])a.text(x+13,25,word[i],paper,3);
    }
  }
  function grown(t){
    if(ui().adultLuna()){
      ui().milestone('my-christmas','I came to the house in North Carolina on a Christmas of my own choosing.');
      return ui().page('Christmas in North Carolina','They’ve saved me a chair. I can sit a while, or keep my plans and come back before the last light goes out.',
        [['Stay for a biscuit',()=>ui().page('Home','For years I thought the small plate with the chip in it was the only one in the house. It was the one they always gave me.')],
          ['Step outside',()=>FarmGame.visitPlace('elsewhen')],['Walk to the diner',()=>FarmLife.open('years')]]);
    }
    const {page,get,day,milestone,put}=ui();
    const plans=[
      '“I promised a friend I’d come over after dinner. I’ve got time for a walk first, if you like.”',
      '“I think I’ll stay here tonight. I want to get up early and see what’s making those tracks behind the house.”',
      '“I’m heading out early to help with the last bus. I came by to steal a biscuit and give you a hug.”'
    ];
    const i=(day(t)%plans.length+plans.length)%plans.length;
    const sit=()=>{
      milestone('carolina','One possible Christmas, I sat beside my grown daughter and let her tell me about her day.');
      put('visitLuna',day(t));
      page('Luna',plans[i]+'\n\n'+[
        'Outside, she shortens her stride a little so I can keep up.',
        'She draws a bird’s foot on the condensation. I add a very small shoe.',
        'I wrap up two biscuits and run out to catch her at the end of the drive.'
      ][i],[['Wish her a merry Christmas',()=>page('At the door','“You too, Daddy.”\n\nThat last word still sounds exactly the same.')]]);
    };
    page('Luna · one possible Christmas',get('visitLuna')===day(t)?plans[i]:
      'A grown woman closes the front door with her heel. For a second I expect her to come running at my knees.\n\n“Hi, Daddy. Did you save me one?”',
      [['Ask about her day',sit],['Ask what she’ll be when she grows up',()=>page('Luna','“I have grown up.” She grins. “I might change my mind again next year. You did.”',
        [['Ask what she wants to do tonight',sit]])],['Give her room',closeModal]]);
  }
  function familyGift(t){
    const {page,milestone,adultLuna}=ui();
    const art=FarmLife.get('drawings',[]).length>0;
    milestone('parcel','Two hands on opposite ends of a Christmas ribbon.');
    const story=art?adultLuna()?'He’s holding the picture by the edges, like something valuable. I nearly threw that away.':
      'The drawing from the fridge. She’s had it framed. There’s a little circle of clean paper where the magnet used to be.':
      adultLuna()?'He holds the little strip of paper against the doorframe. I have to kneel to get my hand down where it used to fit.':
      'A strip of paper with a mark near the bottom and a tiny handprint. She’s copied it from the wall in Escondido. We both have to kneel to line it up with the door.';
    page('One end each',story,[
      art?['Look at the drawing',()=>FarmLife.open('gallery')]:['Remember Escondido',()=>FarmGame.visitPlace('escondido')],
      ['Stay for Christmas',()=>grown(t)]
    ]);
  }
  function tree(t){
    const {page,canvas,milestone,get}=ui(),wrap=FarmLife.get('wrap',false);
    if(wrap)milestone('cloth','I recognized a scrap of the baby wrap under a Christmas tree years away.');
    const star=['The little train in the star',()=>FarmLife.open('christmas-tree')];
    if(ui().adultLuna())return page('Under the tree',wrap?'I recognize the cloth around the first parcel. I have a piece of that same weave at home.':'I recognize the bend in the star Dad always puts on top.',[['Give Dad his present',()=>familyGift(t)],['Sit with the family',()=>grown(t)],star]);
    const root=page('Under the tree',wrap?'A bit of woven cloth tied round a little box. I recognize the pattern I made when she was small. A thread still sticks out where I missed a turn.':
      get('texas',[]).includes(1)?'Teddy is propped up against the trunk. One ear has had to be sewn back on.':
      'Old wrapping paper under the tree, flattened out and folded into little squares to save for next time.',
      [['Look for Luna',()=>grown(t)],['Read the tag',()=>page('In familiar handwriting','“Daddy, you can open this one with me. I know what you’re like.”',[['Open it together',()=>familyGift(t)]])],star],
      canvas('Gifts under the low branches',144,65));
    const a=view(root);a.plank(0,0,144,72);
    for(let i=0;i<8;i++)a.e(18*i,6,21,15+i%3*4,i%2?green:'#2e6954');
    for(let i=0;i<14;i++)a.e(i*11,12+i%4*4,2,2,[gold,red,paper][i%3]);
    a.box(32,25,80,34,red);a.box(29,22,86,9,'#d6654b');
    for(let i=0;i<13;i++)a.r(65+i,23,1,35,wrap?(i%2?'#dc7894':'#81c8df'):gold);
    a.box(81,30,22,17,paper);a.text(92,36,'DAD',ink);
  }
  function placeSetting(t){
    const {page,put,get}=ui();
    if(ui().adultLuna())return grown(t);
    const set=dish=>{
      put('dish',dish);
      page('Christmas dinner','I leave out '+dish+'. Someone pulls a chair up to the table and a boot tray tips over in the hall.',
        [['See who came in',()=>grown(t)]]);
    };
    page('An extra place',get('dish')?'One plate with crumbs where I left '+get('dish')+'. I put the kettle on.':
      'What would she like? I used to be able to answer that without thinking.',
      [['Biscuits',()=>set('biscuits')],['An orange',()=>set('an orange')],['Ask her',()=>grown(t)]]);
  }
  function archive(){
    const {page,canvas}=ui();
    const root=page('2017','On the lid, in thick black ink, the year. Under the lid, a stack of manuscripts. The first is held together by an enormous clip.',
      [['Lift the top one',()=>page('2017','The next page has a date in the upper corner. The page after that is blank. I put the lid back.')],
        ['Read the unfinished chapter',dissertation],['The wire handles',()=>FarmFolds.clip()]],canvas('A box and a clipped manuscript',144,57));
    const a=view(root);
    a.plank(0,0,144,68);a.crate(20,14,'2017');
    for(let i=0;i<4;i++)a.box(71+i,10-i,49,39,paper);
    for(let j=0;j<6;j++)a.r(79,20+j*4,34-j*2,1,'#a09489');
    a.box(86,3,23,11,ink);a.r(94,3,7,2,paper);
  }
  const stems={poppy:'California poppy',daisy:'White daisy',lupine:'Lupine',rosemary:'Rosemary'};
  const flowerNames={...stems,sunflower:'Sunflower from home'};
  const pressings=()=>ui().get('gardenVisits',[]);
  const seminar=()=>FarmLife.open('seminar');
  function garden(t,id){
    const {get,put,page,day,adultLuna,canvas,motion}=ui();
    const art=FarmPlacesArt,age=FarmYears.age(),today=day(t);
    const isToday=v=>v&&v.age===age&&v.day===today;
    const cut=get('cutStem'),carrying=isToday(cut)?cut.kind:null;
    const here=pressings(),last=here.at(-1);
    const years=['Walk to the diner',()=>FarmLife.open('years')];
    const bench=['Sit on the bench',()=>sit(false)];
    const returnVisit=adultLuna()&&here.some(v=>v.age<28);
    const label=v=>{
      const date=new Date(v.day*86400000).toLocaleDateString('en-US',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
      return date+(FarmLife.household?'  ·  Luna at '+v.age:'');
    };
    function pick(atStone){
      const options=Object.entries(stems).map(([kind,name])=>[name,()=>{
        if(atStone)return grave(kind);
        put('cutStem',{day:today,age,kind});
        closeModal();FarmGame.walkTo({kind:'look',id:'john-grave'});
      }]);
      const root=page('The cutting bed',atStone?'A few stems in a jar of water.':'I can carry a stem over to John’s grave. There’s a book here for pressing flowers.',
        options,canvas('Poppy, daisy, lupine and rosemary',144,50));
      const a=view(root);
      a.r(0,0,144,50,'#243f43');
      Object.keys(stems).forEach((kind,i)=>art.bloom(a,kind,18+36*i,42,3));
    }
    function grave(kind){
      const text=kind?flowerNames[kind]+'. I turn the stem so the flower faces the water.':
        returnVisit?'I know this spot down to the chip in the stone. There are flowers in the book from when I was little.':
        last?'A stem from my last visit still rests against the stone.':
        'I imagine a garden above the sea, close enough to walk here after class. Just the one name on the stone.';
      const options=[];
      if(kind)options.push(['Leave it for John',()=>{
        const found=here.findIndex(v=>isToday(v)&&v.kind===kind);
        const changes={elsewhere:{...FarmLife.get('elsewhere',{}),cutStem:null}};
        if(found<0)changes.elsewhere.gardenVisits=[...here,{age,day:today,kind}];
        if(kind==='sunflower'&&found<0){
          const yard=FarmLife.get('yard',{});
          if(!(yard.stuff?.sunflower>0))return grave(null);
          changes.yard={...yard,stuff:{...yard.stuff,sunflower:yard.stuff.sunflower-1}};
        }
        if(!FarmLife.merge(changes))return;
        const index=found<0?here.length:found;
        page('For John',found<0?'I lay it against the stone. A second stem, pressed flat, goes into the book under the eaves.':'The first stem holds the second one in place.',
          [['Open the book here',()=>book(index)],bench]);
      }]);
      options.push([kind?'Another flower':'Choose a flower',()=>pick(true)]);
      if(!kind&&last)options.push(['See the pressed flowers',()=>book()]);
      if(!kind&&FarmLife.get('yard',{}).stuff?.sunflower>0&&!here.some(v=>isToday(v)&&v.kind==='sunflower'))
        options.push(['Bring a sunflower from home',()=>grave('sunflower')]);
      if(!kind)options.push(bench);
      const root=page('John’s grave','November 10, 2023\n\n'+text,options,canvas('John’s stone in the garden',144,60));
      const a=view(root);
      a.r(0,0,144,60,'#416757');
      for(const x of [6,16,25,118,130,141])art.bloom(a,x%2?'rosemary':'lupine',x,59,3);
      a.e(72,27,39,23,'#ede6cf');a.r(33,27,79,29,'#ede6cf');
      a.text(72,18,'JOHN',ink,2);a.text(72,34,'NOV 10 2023',ink);a.box(28,49,89,10,'#aaa69b',ink,paper);
      if(kind||last)art.bloom(a,kind||last.kind,99,57,2);
    }
    function book(i=pressings().length-1){
      const entries=pressings(),v=entries[i];
      if(!v){
        const choices=[bench];if(FarmLife.household)choices.push(years);
        return page('Between the pages','Two sheets of blotting paper. I can press a flower here for each visit to John’s grave.',choices);
      }
      const note=v.line?'\n\n'+v.line:'';
      const reply=v.later?'\n\nLuna at 28\n'+v.later:'';
      const lookingBack=adultLuna()&&v.age<28;
      const options=[];
      if(lookingBack)options.push([v.later?'Edit my line':'Add what I see now',()=>write(i,'later')]);
      else if(age===v.age)options.push([v.line?'Edit my line':'Note what I saw',()=>write(i,'line')]);
      if(i>0)options.push(['Previous flower',()=>book(i-1)]);
      if(i<entries.length-1)options.push(['Next flower',()=>book(i+1)]);
      if(FarmLife.household)options.push(years);
      const root=page('Pressed flowers',label(v)+'\n'+flowerNames[v.kind]+note+reply,options,canvas('A sprig of '+flowerNames[v.kind]+' held with two paper bands',144,53));
      const a=view(root);
      a.r(0,0,144,53,'#edce95');a.r(4,0,136,53,'#e6dab3');
      for(const x of [13,89])for(let j=0;j<6;j++)a.r(x,12+j*6,24+(j*11)%16,1,'#c7b183');
      art.bloom(a,v.kind,65,44,3);
      for(const y of [32,40])a.box(57,y,20,4,'#eddaaa','#bf9f77',paper);
    }
    function write(i,key){
      const {panel,action}=ui(),entries=pressings(),v=entries[i];
      const root=panel(flowerNames[v.kind],'<p>'+esc(label(v))+'</p>'+
        (key==='later'&&v.line?'<p class="away-pencil">'+esc(v.line)+'</p>':'')+
        '<label>'+(key==='later'?'From here, at twenty-eight':'What I noticed here')+
        '<textarea maxlength="400" rows="3"></textarea></label>'+
        '<div class="away-line">'+action('keep','Keep this line')+action('return','Go back')+'</div>',{
          keep:()=>{
            const copy=entries.slice();copy[i]={...v,[key]:root.querySelector('textarea').value.trim()};
            put('gardenVisits',copy);book(i);
          },return:()=>book(i)
        });
      root.querySelector('textarea').value=v[key]||'';
    }
    function sit(low){
      const text=low?'From down here the whole ocean is gone. A snail is working its way along the wall.':
        returnVisit?'This bench used to be so high I had to climb up with both hands. I can still put my feet where they were.':
        'A question from the seminar with Leda and John keeps coming back.\n\nHow do you find out what somebody else has seen?';
      const options=[[low?'Stand up':'Look from a child’s height',()=>sit(!low)],['Remember the seminar',seminar]];
      if(!adultLuna()&&low&&last)options.push(['Put a note in the book',()=>book()]);
      if(returnVisit)options.push(['Find a flower from my childhood',()=>book(here.findIndex(v=>v.age<28))]);
      if(FarmLife.household)options.push(years);
      const root=page('Facing the water',text,options,'<div data-score="mute">'+canvas(low?'A little snail on the garden wall':'A white sail passing the islands',144,79)+'</div>');
      const a=view(root),{r,e,f,d}=a;
      art.coast(a,t.night);
      const y=low?38:72;
      r(0,y,144,79-y,'#9b836e');r(0,y,144,3,'#edd3a0');
      for(let i=0;i<9;i++)r(i*22,y+4,2,39,'#846c68');
      for(const x of [0,14,133,143])art.bloom(a,x%2?'daisy':'poppy',x,82,low?5:2);
      const still=d.getImageData(0,0,144,79);
      motion(root,c=>{
        d.putImageData(still,0,0);
        if(low){
          const x=43+(c*2)%66;
          r(34,41,Math.floor(x-34),1,'#dfeac6');e(x,36,8,2,'#ba8a53');r(x+5,31,3,5,gold);
          r(x+4,29,1,3,ink);r(x+8,29,1,3,ink);e(x-2,32,5,5,ink);e(x-2,32,4,4,'#c76638');e(x-2,32,2,2,ink);r(x-3,32,3,1,gold);
        }else{
          art.glints(r,97,c);
          const x=36+(c*3)%91;
          r(x,56,15,2,ink);r(x+2,58,10,1,red);f([[x,55],[x+8,42],[x+8,55]],paper);f([[x+9,55],[x+9,45],[x+14,55]],gold);
        }
      },10);
    }
    if(id==='john-grave')grave(carrying);
    if(id==='cut-flowers')pick(false);
    if(id==='garden-book')book();
    if(id==='garden-bench')sit(false);
  }
  function use(id,t){
    const {page}=ui();
    switch(id){
      case 'physics':fountain();break;
      case 'pendulum':pendulum();break;
      case 'snow':page('A warm window','I rub the ice off with the heel of a glove. From outside I can see the younger me going over a problem for the third time.',
        [['Look over his shoulder',()=>squares()]]);break;
      case 'whiteboard':page('Another clean board','A circle in one corner and a row of odd numbers in another. The good green marker is in my pocket.',[['The circle',()=>circle()],['The odd numbers',()=>squares()]]);break;
      case 'copier':copier();break;
      case 'dissertation':dissertation();break;
      case 'lecture':lecture();break;
      case 'seminar':seminar();break;
      case 'john-grave':case 'garden-bench':case 'garden-book':case 'cut-flowers':garden(t,id);break;
      case 'archive-2017':archive();break;
      case 'drive':drive();break;
      case 'breakfast-menu':breakfast();break;
      case 'two-books':books();break;
      case 'first-tea':tea();break;
      case 'first-lamp':{
        const {put,get}=ui();
        const lit=get('lamp',true);
        page('A lamp by the bookcase',lit?'Someone’s looped the cord round the leg of the table to make it reach.':'The only light is coming in from the street.',
          [[lit?'Switch off the lamp':'Switch on the lamp',()=>{put('lamp',!lit);closeModal();}]]);
        break;
      }
      case 'first-calendar':page('Before Ramya and Luna','This is how I piece the place together. The books might have been on the other wall. I’m sure about the two circles on the calendar. One day to drive up. One day to drive back.',
        [['Take the drive',drive],['Walk to the diner',()=>FarmLife.open('years')]]);break;
      case 'first-sofa':page('A seat for two','We sit side by side on the end with the good spring. She asks me to play the tune I was humming when I came in.',
        [['Hum it together',()=>{play(scores[3][1]);page('Long way home','She gets the last three notes right before I do.');}],['Read together',()=>books()]]);break;
      case 'first-books':books();break;
      case 'ticker':ticker();break;
      case 'bell':bell();break;
      case 'name-tag':badge();break;
      case 'tape':page('Under a strip of paper','The two lines are on different days. Here’s the close on one side and the next morning’s open on the other.',[['Trace the gap',ticker],['The office behind the numbers',()=>FarmLife.open('exchange-office')]]);break;
      case 'moving':moving();break;
      case 'blocks':blocks();break;
      case 'fruit':page('One orange','I turn it in my hands. In this house I still have to cut each segment into little pieces.',[['Find the photograph',()=>FarmAlbum.photo(8,t)]]);break;
      case 'key':page('The hook by the door','On the day we left, my hand went there three times before we got into the car. I can still find that hook in the dark.');break;
      case 'height':page('Pencil marks','One low mark with L beside it. The little handprint underneath goes halfway up the ruler.',[['Walk to the diner',()=>FarmLife.open('years')]]);break;
      case 'gift':tree(t);break;
      case 'future-letter':page('An envelope for later','The flap is still open. There’s room for a few words.',[['Letters across time',()=>FarmLife.open('capsule')]]);break;
      case 'window':page('North Carolina','It’s snowing in the porch light. I can make out every shoe that’s come up the steps. Someone has brushed the snow off the smallest pair.');break;
      case 'place-setting':placeSetting(t);break;
      default:return false;
    }
    return true;
  }
  function talk(key,t){
    const {page,get}=ui();
    if(key==='grad-jason'&&ui().adultLuna())return beforeFather();
    const rows={
      'first-mei':['Mei','“I looked up three of the words. I think the other one might be a name.”','Put the kettle on','first-tea'],
      'first-jason':['Jason','“I drove home with her dictionary. I’m going to have to bring it back.”','Find the dictionary','first-books'],
      'student-jason':['Jason · physics student','“I’m trying to get the answer without looking it up. What do you think happens to the second snowball?”','Try it on the ice','physics'],
      lab:['Lab partner','“I bet you a coffee twice the string won’t mean twice the time.”','Go to the lab','pendulum'],
      'grad-jason':['Jason · Santa Barbara',get('copier')?.stack===200?'“Thanks. I got a little sleep after all.”':'“They’re sitting the exam at eight. Can you talk this machine into giving me two hundred copies?”','Check the copier','copier'],
      pupil:['Student','“Can I ask something? What if nobody ever told us the formula?”','Take the class','lecture'],
      grad:['Office mate','“I left you the window seat. If you can’t get anywhere with it, the tide’s out.”','Look at the draft','dissertation'],
      'early-mei':['Mei','“I found the word you were looking for. Have you had breakfast?”','Read with Mei','two-books'],
      'road-jason':['Jason · California','“It’ll be light in a couple of hours. I think I can make it there before the sun comes up.”','Take the drive','drive'],
      'floor-jason':['Jason · New York',get('rang')?'“I could feel it in my hand all day.”':'“There’s a number missing between these two rows. Would you look?”','Read the tape','ticker'],
      floor:['Floor clerk','“I’ve seen you before. Up there, I think.”','Follow her gaze','bell'],
      'little-luna':['Luna','She takes my finger in her whole hand and leans forward, pulling me down to the rug.','Play with the blocks','blocks'],
      'before-mei':['Mei','“Keep Teddy out until she’s asleep. If you pack him now we’ll just have to find him again.”','Help Mei pack','moving']
    };
    if(key==='grown-luna')return grown(t);
    const [title,copy,option,id]=rows[key];page(title,copy,[[option,()=>use(id,t)]]);
  }
  return {use,talk};
})();
