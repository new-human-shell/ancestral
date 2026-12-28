/* Four ordinary marks on a toy telephone. Each is a place that can
   be explored before or after the bell there has been heard. */
'use strict';
window.FarmCordPuzzles=H=>{
  const {A,s,write,age,heard,play,ring,note,icons,codes,where,page,refresh,tap,paint,still,text,fine,info,route,go,
    phone,stay,out,folded,mark,guide,choice}=H;
  const {ink,deep,indigo,blue,slate,iris,lav,light,cream,gold,amber,rust,red,pink,rose,wine,violet,
    ocean,pool,sea,ice,pine,fern,mint,leaf,oak,cedar,wood,sand}=A.palette;
  const {get,event}=FarmPage;
  const again=()=>['The number on the dial',dial,'dial'];
  const same=(v,t)=>v.length===t.length&&v.every((x,i)=>x===t[i]);
  const positions=['The stars','Middle','The water'];
  const done=i=>heard(i)?['Listen again',()=>ring([i,i]),'repeat']:null;
  function dial(){
    const q=s(),missing=icons.filter((k,i)=>!heard(i));
    if(missing.length)return info('The long number',['The dial has room for four keys. They are all out on loan.',
      missing.length<4?'Under the glass · '+q.marks.map(i=>codes[i]).join(', ')+'.':'A dog is asleep with the plug between his paws.'],
      missing.map(choice),(a,n)=>A.chart(a,n,'office',q));
    if(q.dialed)return info('Both sides at once','A staircase between two rivers. A second set of footsteps keeps time with you.',[
      route('stairs','Take the stairs'),q.paired&&route('far','Go straight across')],(a,n)=>A.chart(a,n,'stairs',q));
    let order=[];
    const original=q.phrase;
    const root=page('Put it through','The four marks from the toy phone, and a strip of punched paper.');
    function key(i){
      if(order.length===4)order=[];
      order.push(i);ring([i]);
      update();
    }
    function update(){
      const ok=same(original,order);
      refresh(root,fine('Lulu’s number · '+original.map(i=>codes[i]).join(' / '))+
        text(ok?'There is a brief silence, and then somebody breathes in at the same time as you do.':
          order.length===4?'The call comes straight back. Somebody is trying your number.':
          order.length?'The dial · '+order.map(i=>codes[i]).join(' / '):'Use her number, even if it’s the one you made up.')+
        (order.length===4?fine('On the wire · '+order.map(i=>codes[i]).join(' / ')):''),
        codes.map((k,i)=>[k,()=>key(i),'tone'+i]),4,[
          ok&&['Join the two ends',()=>{
            if(!write({dialed:true}))return;
            event('receiver-number','The number I knew by touch led to a flight of stairs.');
            FarmGame.recast();go('stairs');
          },'join'],
          ['Hear the number',()=>ring(original),'hear'],
          order.length&&['Take one off',()=>{order.pop();update();},'undo']
        ]);
    }
    update();
    const c=paint(root,(a,n)=>{
      const {r,e,box,text}=a;
      r(0,0,A.w,A.h,deep);
      box(7,6,162,37,pine,ink,mint);box(11,10,154,28,light,ink);
      for(let i=0;i<4;i++){
        const x=28+40*i;
        for(let j=0;j<4;j++)e(x-10+j*7,34,2,1,oak);
        if(order[i]!=null)A.key(a,x,21,order[i],true,n);else e(x,21,6,6,sand);
        A.key(a,x,73,i,q.marks.includes(i),n);text(x,92,A.stamps[i]);
      }
      A.lead(a,5,46,169,46,n,red,7);
    });
    tap(c,(x,y)=>{if(y>=50)key(Math.min(3,Math.max(0,Math.round((x-28)/40))));});
  }

  // The two islands move their real bridges. Either bank is reachable
  // after any turn. Turning a clock never moves the place you stand.
  function tides(){
    return s().tides||[1,1];
  }
  const aligned=()=>same(tides(),[0,2]);
  function water(a,n){
    const {r,e,box,text,line}=a;
    A.sky(a,A.w,52,1);
    r(0,52,A.w,52,ocean);
    for(let j=0;j<19;j++)r(40+A.noise(j,5)%85+A.wave(n*.25+j,4),58+A.noise(3,j)%42,7,1,j%2?sea:pool);
    A.moon(a,88,29,16,aligned()?0:2);
    for(let j=0;j<7;j++)r(78+A.wave(n*.31+j*3,7),66+j*4,23,2,j%2?gold:light);
    for(const [i,x] of [27,148].entries()){
      const level=tides()[i],y=21+30*level,ok=level===2*i;
      box(x-15,7,31,91,deep,ink,slate);
      for(let j=0;j<3;j++){
        const v=21+30*j;
        line(x-10,v,x+10,v,slate);
        if(j===2*i)e(x,v,8,7,leaf);
      }
      A.wheel(a,x,y,11,level*1.6,ok?gold:lav);
      line(x+(i?13:-14),y,x+(i?19:-18),y,ice,3);
    }
  }
  function clock(i){
    const root=page(i?'The east tide clock':'The west tide clock','The moon and its reflection between two movable bridges.');
    function turn(delta){
      const pair=tides().slice();pair[i]=(pair[i]+delta+3)%3;
      if(!write({tides:pair}))return;
      play([note(pair[i]),note(pair[i])+5]);FarmGame.recast();update();
    }
    function update(){
      refresh(root,fine('West · '+positions[tides()[0]]+'     East · '+positions[tides()[1]])+
        text(aligned()?'One bridge has become a ray of moonlight. The other runs along its reflection. Go to the moon between the clocks.':
          i?'The little hand points to the bridge on the right. Take it down to the water.':'The little hand points to the bridge on the left. Lift it up to the stars.'),[
          ['Raise',()=>turn(-1),'up'],['Lower',()=>turn(1),'down']
        ],2,[['Walk to the '+(aligned()?'moon':i?'west clock':'east clock'),()=>{
          closeModal();FarmGame.walkTo({kind:'look',id:aligned()?'moon':i?'west':'east'});
        },'next']]);
    }
    update();const c=paint(root,water);
    tap(c,(x,y)=>{const v=Math.round((y-21)/30);if(v>=0&&v<3)turn(v-tides()[i]);});
  }
  function moon(){
    if(!aligned()&&!heard(0))return info('Between the clocks',[
      'The moon is waiting for its reflection. The two bridges point at the same empty shore.',
      'Lift the western bridge to the stars. Bring the eastern bridge down to the water.'
    ],[['Turn the west clock',()=>clock(0),'west'],['Turn the east clock',()=>clock(1),'east']],water);
    if(heard(0))return info('A glass tide','The waves have left a white line halfway up the dial. One very small footprint stops there.',[
      done(0),route('field','See where it came from')],water);
    info('Two moons','For a moment you can see the moon shining through the shallow water. In its reflection, somebody is looking up.',[
      ['Put a finger in the water',()=>mark(0,'A moon as thin as a thumbnail slipped into the receiver.'),'ring']
    ],water);
  }
  function seaFloor(id){
    const star=id==='pool';
    info(star?'The bottom of the sky':'Water in a tin',star?
      'A tin pail of stars. A shadow drifts across it. The long hand on the west clock has to rise to the very top.':
      'A few drops slosh against the rim. The tide clock on the right wants to be down here too.',[
        ['Look at the moon',moon,'moon'],route(star?'field':'cup',star?'Follow the footprints':'An enormous cup')
      ],water);
  }

  // A whisper takes a right-angle turn at a teaspoon. Trace the actual
  // path to the cup or the edge of the table, including a wrong turn.
  const bends=[[45,59],[45,19],[86,19],[86,84],[129,84],[129,48]];
  const targets=[[20,59],...bends,[157,48]];
  function trace(shape){
    let x=20,y=59,u=1,v=0,points=[[x,y]],last=-1;
    for(let count=0;count<12;count++){
      let nearest=null,dist=Infinity;
      for(const [i,[a,b]] of targets.entries()){
        const dx=a-x,dy=b-y;
        if(dx*v!==dy*u||dx*u+dy*v<=0)continue;
        if(Math.abs(dx)+Math.abs(dy)<dist){nearest=i;dist=Math.abs(dx)+Math.abs(dy);}
      }
      if(nearest==null){
        points.push([u?u<0?2:A.w-2:x,v?v<0?2:A.h-2:y]);break;
      }
      [x,y]=targets[nearest];points.push([x,y]);
      if(nearest===7)return {points,last,hit:true};
      if(!nearest)break;
      last=nearest-1;
      [u,v]=shape[last]?[v,u]:[-v,-u];
    }
    return {points,last,hit:false};
  }
  function wire(a,n,shape){
    const {r,box,e,line,text}=a;
    r(0,0,A.w,A.h,pine);for(let j=0;j<13;j++)r(0,j*9,A.w,1,fern);
    const path=trace(shape);
    for(const [x,y] of [targets[0],targets[7]]){
      e(x,y,16,15,ink);e(x,y-1,15,14,cream);e(x,y,12,10,wood);e(x,y,10,8,oak);
    }
    const length=path.points.length-1;
    for(let i=0;i<length;i++){
      const [x,y]=path.points[i],[u,v]=path.points[i+1];
      line(x,y,u,v,ink,3);line(x,y,u,v,path.hit?gold:pink,2);
      if(Math.floor(n/7)%length===i){
        const f=n%7/7;
        e(round(x*(1-f)+u*f),round(y*(1-f)+v*f),3,3,cream);
      }
    }
    bends.forEach(([x,y],i)=>{
      const delta=shape[i]?1:-1;
      e(x,y,12,12,ink);e(x,y,10,10,i===path.last&&!path.hit?red:slate);
      line(x-7,y-7*delta,x+6,y+6*delta,cream,2);e(x-4,y-4*delta,4,4,ice);
      text(x+13,y-3,String(i+1),light);
    });
    text(15,80,'IN');text(157,27,'OUT');
  }
  const round=Math.round;
  function string(){
    let shape=(s().bends||[1,0,1,0,1,1]).slice(),path;
    const root=page('Six silver spoons','Send a whisper between teacups by turning the polished spoons.');
    function turn(i){
      shape[i]=1-shape[i];write({bends:[...shape]});play([2*i]);update();
    }
    function update(){
      path=trace(shape);
      const clue=path.hit?'The far cup is humming in your hand.':
        'The whisper leaves the string at spoon '+(path.last+1)+'. Turn a spoon to send the sound around a different corner.';
      refresh(root,text(clue),shape.map((v,i)=>[(i+1)+(v?'   ╲':'   ╱'),()=>turn(i),'spoon'+i]),3,
        [path.hit&&['Whisper into the cup',()=>{
          if(heard(1))return word();
          mark(1,'One person spoke into a teacup. The person on the other end heard “'+s().word+'”.');
        },'ring'],['Start over',()=>{shape=[1,0,1,0,1,1];write({bends:shape.slice()});update();},'reset']]);
    }
    update();const c=paint(root,(a,n)=>wire(a,n,shape),60);
    tap(c,(x,y)=>{const i=bends.findIndex(([u,v])=>Math.hypot(x-u,y-v)<=20);if(i>=0)turn(i);});
  }
  function word(){
    const phrase=s().word;
    info('Three echoes',['“'+phrase+'.”','The first one sounds proud. The second is testing whether you’re awake. The third one has stopped to laugh.'],[
      ['Keep the laugh',()=>{write({laugh:true});play([4,2,4,0]);info('An empty space','You make a mark where the laugh goes. It takes up more room than the word.',[choice('house')]);},'laugh'],
      ['Trace the whisper',string,'string']
    ],'cup');
  }
  function cups(id){
    if(id==='bend')return string();
    if(id==='echo')return word();
    if(id==='cook'){
      const meal=get('familySupper',{}).last;
      return info('A very little door',meal?
        'The night cook has written “'+meal.title+'” on a paper napkin. A small plate has come out on its own.':
        'Someone has opened a restaurant under the sink. A paper label on the bell says PLEASE KNOCK. You knock. A spoon answers.',[
          ['Knock again',()=>play([2,null,4,2]),'knock'],['Listen through the spoons',string,'string']
        ]);
    }
    info(id==='left'?'The chipped cup':'A second saucer',id==='left'?
      'The near cup has a little chip in the side. You can hear the chip. It sounds like the instant before a word comes out.':
      'There’s a circle of tea on the saucer, and inside the circle a small dry spot where a finger held the cup still.',
      [['Follow the string',string,'string'],id==='right'&&choice('paper')]);
  }
  // Three little travellers cross above the chimneys. The glass bell
  // disappears behind the parapet. There is a step mode for a still screen.
  const cats=[
    {order:['doctor','roxy','solomon'],moves:[[0,1],[1,2],[0,1]]},
    {order:['roxy','doctor','solomon'],moves:[[0,1],[1,2],[2,0],[2,1]]}
  ];
  const perches=['Left','Middle','Right'];
  function tracks(order,pairs,count){
    const out=order.slice();
    for(const [x,y] of pairs.slice(0,count))[out[x],out[y]]=[out[y],out[x]];
    return out;
  }
  function roof(a,n,d,roundNo,t){
    const {r,e,f,box,text}=a,stage=cats[roundNo],total=stage.moves.length;
    A.sky(a,A.w,61,3);A.moon(a,120,17,12);
    r(0,60,A.w,44,indigo);
    for(let i=0;i<10;i++)r(0,64+5*i,A.w,1,violet);
    const places=[30,88,146];
    const m=Math.floor(t/14),pct=t/14-m,spots=tracks(stage.order,stage.moves,m);
    const pair=stage.moves[m],last=m>=total;
    for(let j=0;j<3;j++){
      const x=places[j];
      box(x-17,55,35,44,ink,ink,rose);r(x-15,58,31,38,wood);
      for(let k=0;k<5;k++)r(x-14,60+k*8,29,2,cedar);
    }
    spots.forEach((which,i)=>{
      const moving=pair&&pair.includes(i);
      const next=moving?pair[0]+pair[1]-i:i;
      const x=round(places[i]*(1-pct)+places[next]*pct);
      const y=last?76:54-(moving?round(Math.sin(pct*Math.PI)*(pair[0]===i?22:6)):0);
      A.pup(a,d,which,x,y,next===i?'down':next>i?'right':'left',moving?Math.floor(t/2)%4+1:0,1.5);
      if(!last&&t<1&&which==='doctor'){
        e(x,y-34,8,8,ink);e(x,y-35,6,6,ice);r(x-3,y-37,3,3,cream);
      }
    });
    places.forEach((x,i)=>{
      if(last){box(x-20,51,41,32,cedar,ink,sand);r(x-14,57,12,2,bark());r(x,66,11,2,bark());}
      box(x-20,52,41,8,rust,ink,sand);text(x,86,perches[i].toUpperCase(),cream);
    });
  }
  const bark=()=>oak;
  function catsGame(roundNo=Math.min(1,s().roofRound||0)){
    let t=0,running=false,hint=false,miss='';
    const z=cats[roundNo],total=z.moves.length*14;
    const root=page('Doctor on the roof','Two orange cats and an unlikely third arrival crossing the chimneys.');
    function choose(i){
      const last=tracks(z.order,z.moves,z.moves.length);
      if(last[i]!=='doctor'){
        miss=last[i]==='roxy'?'One of the cats barks. Ruf!':'Solomon opens one eye. It was just a minute ago he closed the other one.';
        hint=true;t=0;running=false;return update();
      }
      if(!roundNo){
        play([4,7]);write({roofRound:1});
        return info('A second orange tail',['A glass bell, wound inside a handkerchief. Doctor is keeping it quiet.',
          'The moment you turn round he sets off in the other direction.'],[['Follow him',()=>catsGame(1),'again']],(a,n,d)=>roof(a,n,d,1,0));
      }
      if(heard(2))return pet('doctor');
      mark(2,'Two orange cats came over the ridge of the roof. Only one of them made a sound like a little glass bell.',{roofRound:1});
    }
    function update(){
      const complete=t>=total;
      const step=Math.min(z.moves.length,Math.floor(t/14));
      const caption=step?z.moves.slice(0,step).map(([x,y])=>perches[x]+' ↔ '+perches[y]).join('  ·  '):'';
      const clue=miss||(!t?'Follow Doctor. He starts under the blue light on the '+perches[z.order.indexOf('doctor')].toLowerCase()+'. Watch him swap places above the chimneys.':
        complete?'Which chimney has the glass bell?':'They cross over the ridge, one pair at a time.');
      refresh(root,fine('Out and back · '+(roundNo+1)+' / 2')+text(clue)+(caption?fine(caption):'')+
        (hint&&complete?text('A blue glint at the '+perches[tracks(z.order,z.moves,step).indexOf('doctor')].toLowerCase()+' chimney.'):''),
        complete?perches.map((name,i)=>[name,()=>choose(i),'chimney'+i]):[
          !still()&&[running?'Pause':'Watch',()=>{miss='';running=!running;update();},'run'],
          ['One crossing',()=>{miss='';t=Math.min(total,(step+1)*14);running=false;update();},'step']
        ],complete?3:2,[
          t&&['From the start',()=>{miss='';t=0;running=false;update();},'reset'],
          complete&&!hint&&['Look for the glint',()=>{hint=true;update();},'hint']
        ]);
    }
    update();
    const c=paint(root,(a,n,d)=>{
      roof(a,n,d,roundNo,t);
      if(!running||t>=total)return;
      t++;if(t>=total)running=false;
      if(t%14===0)update();
    },70);
    tap(c,(x,y)=>{if(t===total&&y>39)choose(Math.min(2,Math.floor(x/58)));});
  }
  function pet(who){
    const dr=who==='doctor',known=get('quietForest',{}).cat;
    info(dr?'Doctor':'Solomon',dr?
      [known?'Jing’s cat has taken a seat on the roof exactly the way he sits on a book.':'He has one forepaw resting on the right chimney and is studying the left one very closely.',
        'A loop of orange thread has worked loose around a bell no bigger than a raindrop.']:
      ['The other orange cat has climbed up the fire escape for a look. His eyes follow you. The rest of him stays exactly where it is.'],
      [['Watch the chimneys',()=>catsGame(),'roofs'],route('field','A cat that barks?')],
      (a,n,d)=>{A.section(a,n,'cat');A.pup(a,d,who,99,91,n%36<23?'left':'down',0,2.5);});
  }
  function patrol(id){
    if(id==='chimney')return catsGame();
    if(id==='bell')return info('The glass bell','Two little sounds as it drops against the windowsill. There are two orange cats between here and the window. One of them is carrying it.',[
      ['Hear it',()=>play([4,11]),'hear'],['Follow Doctor',()=>catsGame(),'roofs']]);
    if(id==='gate')return info('In the blue window',['Jing is halfway through a book. She holds up a little collar. “If you see Doctor, tell him he has an appointment.”',
      heard(2)?'She leans out. “Was there a dog up there when you went?”':'“There’s something special about a bell that never rings until you go looking for it.”'],[
      ['Look for him',()=>catsGame(),'roofs'],window.FarmJing&&['Find her street in town','jing-landing','jing']
    ],(a,n,d)=>{
      A.sky(a,A.w,A.h,1);A.cottage(a,83,84,blue,n,true);A.pup(a,d,'doctor',138,88,'left',0,2);
    });
    info(id==='steps'?'The third print':'A long red hair',id==='steps'?
      'An oval with a little nick at the top. Then an oval with a smaller nick. Then a print like the end of a tube sock.':
      'The ball of wool rolls, stops at the gutter and jumps up the other side. Somebody has taken the other end.',[
        route('field','Look over the fence'),['Watch the chimneys',()=>catsGame(),'roofs']
      ]);
  }
  function windows(){
    let values=(s().windows||[]).slice(),help=false;
    const root=page('Four little windows','Four windows. Each switch lights one room and changes the light beside it.');
    const pulse=i=>{
      for(const j of [i,(i+1)%4]){
        const at=values.indexOf(j);if(at<0)values.push(j);else values.splice(at,1);
      }
      write({windows:[...values]});ring([i]);update();
    };
    function update(){
      const ok=values.length===4;
      refresh(root,fine(values.length+' of 4 rooms lit')+text(ok?'A coat hangs in one window. A very short coat hangs beside it.':
        help?'Start with every room dark. Press the first window, then the third.':
        'A switch changes its own room and the one on the right. The last one reaches all the way around. Light them all.'),
        [1,2,3,4].map(i=>['Room '+i,()=>pulse(i-1),'lamp'+i]),2,[
          ok&&['Call through the window',()=>{
            if(heard(3))return bedroom('bed');
            mark(3,'The lights in every window went on. A voice from upstairs asked if everybody was asleep.');
          },'ring'],
          ['All dark',()=>{values=[];write({windows:[]});update();},'reset'],
          !ok&&['Stand on a chair',()=>{help=true;update();},'hint']
        ],values.map(i=>'lamp'+(i+1)));
    }
    update();
    const c=paint(root,(a,n,d)=>{
      const {r,box,line,e}=a;
      A.sky(a,A.w,A.h);box(12,20,153,78,wood,ink,sand);box(7,14,163,13,rust,ink,amber);
      for(let i=0;i<4;i++){
        const x=18+i*37,on=values.includes(i);
        box(x,33,30,44,on?gold:indigo,oak,on?cream:iris);
        if(on){
          d.drawImage(A.picture(s().cells),i*12,0,12,32,x+3,35,24,39);
          r(x+2,34,26,41,'#ffcf6644');
        }
        r(x+14,34,2,41,oak);r(x+2,54,26,2,oak);
        box(x-1,75,32,4,sand,oak);a.text(x+14,84,String(i+1));
      }
      if(values.length===4)A.fold(a,88,98,'left',n,true);
    });
    tap(c,(x,y)=>{if(y>=22&&x>=14&&x<162)pulse(Math.floor((x-14)/37));});
  }
  function bedroom(id){
    if(id==='front')return windows();
    if(id==='window')return info('On the glass',s().drawing,[
      route('paper','The loose pages'),['Try the switches',windows,'lights']
    ],(a,n,d)=>{A.sky(a,A.w,A.h,3);A.frame(a,d,88,52,2,s().cells);});
    const line={
      bed:['Under the pillow','The pillowcase has a little pocket sewn into one corner. It holds a toy number written so hard the pencil came through the paper.'],
      yard:['Roots at the top','The leaves of this tree brush the ground. When you lean down to look, somebody has tied the telephone cord to a branch.'],
      ticket:['The last mark',age()===28?'There’s my name, right at the bottom. Someone tried to rub it out to make room for my next birthday.':'A very low pencil mark on a window frame. It looks as if somebody was measuring the height of a voice.']
    }[id];
    info(line[0],line[1],[['Look through the little windows',windows,'lights'],route('paper','Turn over the picture')]);
  }
  function use(k,id){
    if(k==='moon')return id==='moon'?moon():id==='west'||id==='east'?clock(id==='east'?1:0):seaFloor(id);
    if(k==='cup')return cups(id);
    if(k==='cat')return patrol(id);
    if(k==='house')return bedroom(id);
  }
  return {dial,use,pet};
};
