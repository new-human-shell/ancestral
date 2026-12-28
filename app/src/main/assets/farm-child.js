/* Luna's workbench, drawings and the little ways she says things. All of
   the voices, experiments and "photos" here are simulated in this save. */
'use strict';
window.FarmChild=(()=>{
  const {get,set,today,turn,event,open,show,scene,canvas,animate,fine,text,say,actions}=FarmPage;
  const ink='#38283b',cream='#fff2ca',gold='#ffd86e',blue='#418daa',red='#d15f4d';
  const age=()=>FarmYears.age(),sound=notes=>FarmDevices.sound(notes);
  const bench=['Back to the workbench','lab','lab'];
  const classroom=['The preschool cubbies','little-preschool','class'];
  const row=(root,list)=>{
    const bar=root.querySelector('.kid-controls');bar.replaceChildren();actions(list,bar);
  };
  function prepare(here,target){
    const {area,time:t}=here;
    if(area==='rabbit'&&age()<8&&t.minutes>=900&&t.minutes<1220&&!FarmLife.visiting){
      const day=today(t);
      if(!get('kidSketches',[]).some(p=>p.date===day))newPage();
    }
    for(const [key,q] of Object.entries(spots)){
      if(area===q.room&&get('kidPins',{})[key])target('lulu-page-'+key,q.name,q.x,q.y,q.dx,q.dy,16,14);
    }
    if(area==='yard'&&get('waterTune'))target('yard-bells','The singing glasses',88,172,0,-9,22,20);
  }
  function look(t){
    if(t.id.startsWith('lulu-page-')){
      const key=t.id.slice(10),q=get('kidPins',{})[key];
      if(q){display(q,key);return true;}
    }
    if(t.id==='yard-bells'){gardenBells();return true;}
    return false;
  }
  const thumbnails=new WeakMap();
  function thumbnail(paper){
    let pixels=thumbnails.get(paper);
    if(!pixels){
      const cells=[];
      FarmLulu.picture((a,b,w,h,c)=>{
        if(c!=='#fff1cb')cells[(a>>2)+(b>>2)*12]=c;
      },paper.cells);
      pixels=[];
      cells.forEach((c,i)=>pixels.push([i%12,Math.floor(i/12),c]));
      thumbnails.set(paper,pixels);
    }
    return pixels;
  }
  function paint(ctx){
    const {p,area}=ctx;
    for(const [key,q] of Object.entries(spots)){
      const paper=get('kidPins',{})[key];
      if(!paper||area!==q.room)continue;
      const x=q.x+q.dx-7,y=q.y+q.dy-12;
      p.rect(x+1,y+1,14,12,'#71464b');p.rect(x,y,14,12,cream);
      for(const [a,b,c] of thumbnail(paper))p.rect(x+1+a,y+2+b,1,1,c);
      p.rect(x+5,y-1,4,2,gold);
    }
    const water=get('waterTune');
    if(area==='yard'&&water){
      const {rect:r}=p;
      r(77,145,22,2,ink);r(96,144,3,17,'#a56550');
      water.levels.forEach((v,i)=>{
        const x=78+i*4+Math.round(Math.sin(ctx.clock*3+i)*.9);
        r(x+1,147,1,5+v,cream);r(x,152+v,4,6,'#dfdfb8');r(x,155+v,4,4,tones[i]);
      });
    }
  }
  // The first use lives in a separate archive. Learning the grown-up form
  // changes what she says now without tidying up the old recording.
  function archive(word){
    if(typeof word!=='string'||!word.trim())return;
    const notes=get('firstWords',[]);
    if(notes.some(q=>q.word===word))return;
    set('firstWords',[...notes,{word,at:today(),age:age()}].slice(0,120));
  }
  function speech(t,zone){
    if(age()>=8||FarmLife.visiting)return;
    const days=get('speakingDays',[]),date=today(t),seen=days.includes(date);
    if(!seen)set('speakingDays',[...days,date].slice(-32));
    const n=get('littleTalks',0);set('littleTalks',n+1);
    if(n%3===1)return;
    const family=get('littleClass',{});
    if(n%4===3&&Object.keys(family).length){
      const [k]=Object.keys(family).filter(k=>family[k].friend);
      if(k)return ({Pip:'Pip says trains go where they want. The track only helps them remember.',
        Daisy:'Daisy wants to know if we still have that sky. The blue one we folded.',
        Miko:'Shh. Can you hear the song? Miko wrote it on the BOTTOM of the table.'})[k];
    }
    const learned=get('words',[]).filter(w=>w!=='Biao!'&&w!=='Wamya'&&w!=='不要');
    if(n%3===2&&learned.length){
      const phrase=turn('little-phrase',learned);
      return turn('repeat-phrase',['“'+phrase+'.” Do you know what I just said?','Can I tell '+(zone==='school'?'Ms. Rose':'Teddy')+' about “'+phrase+'”?',
        'You said “'+phrase+'” like a grown-up. I say it like ME.']);
    }
    const progress=Math.max(days.length-Number(seen),Math.floor(n/4));
    if(age()===3&&progress<6&&(progress<2||n%5<6-progress)){
      FarmLulu.learn('Biao!');
      if(!get('littleNo'))set('littleNo',{at:date,age:age()});
      return turn('little-no',['Biao! I don’t need help. I need you to WATCH.','Biao biao biao. Can you do it again?','Biao, Daddy. That one is for later.']);
    }
    if(!get('saidNo')){set('saidNo',true);FarmLulu.learn('不要');}
    return turn('bigger-no',['不要。 I can reach it by myself. You just need to bring the chair.','不要，爸爸。我自己来。 I’ll do it.','我不要那个。 The other one, Daddy.']);
  }
  const language=['English','Mandarin','Spanish','French'];
  const objects=[
    ['Moon','月亮','Luna','Lune'],
    ['Cat','猫','Gato','Chat'],
    ['Cup','杯子','Taza','Tasse'],
    ['Ball','球','Pelota','Balle'],
    ['Sun','太阳','Sol','Soleil'],
    ['Book','书','Libro','Livre']
  ];
  function object(p,id,x,y){
    const {rect:r,ellipse:e,poly:f}=p;
    r(x-14,y-14,28,28,'#78464d');r(x-13,y-15,26,27,cream);r(x-11,y-13,22,22,id===0?'#594779':'#88c3bb');
    if(id===0){e(x,y-2,8,8,'#ffdb70');e(x+4,y-5,7,7,'#594779');r(x+2,y,2,2,cream);}
    if(id===1){
      f([[x-8,y],[x-7,y-11],[x,y-5],[x+7,y-11],[x+8,y]],'#dc7937');e(x,y-1,8,6,'#eb923d');
      for(const k of [-4,4])r(x+k,y-4,1,2,ink);r(x-1,y,3,1,ink);
    }
    if(id===2){e(x+5,y-3,5,5,cream);e(x+5,y-3,3,3,'#88c3bb');r(x-8,y-8,14,12,cream);r(x-7,y-7,12,2,ink);r(x-8,y+2,14,2,red);}
    if(id===3){e(x,y-2,9,9,'#d65747');r(x-8,y-3,17,3,gold);r(x-3,y-9,4,2,cream);}
    if(id===4){
      e(x,y-2,6,6,gold);
      for(let i=0;i<8;i++)r(x+9*Math.cos(i*Math.PI/4),y-2+9*Math.sin(i*Math.PI/4),2,2,cream);
    }
    if(id===5){
      r(x-10,y-7,20,13,red);r(x-9,y-8,18,12,cream);r(x,y-8,1,12,'#b9755d');
      for(let i=0;i<3;i++){r(x-8,y-6+2*i,6,1,ink);r(x+2,y-6+2*i,5,1,ink);}
    }
  }
  function languages(){
    const prizes=get('tongues',[]),older=age()>=8;
    const root=show('One thing, four names',canvas(150,57,'Picture cards from the preschool classroom')+
      say('luna',older?'Mei used to turn over the card and ask for its other name. I was sure the picture on the back would be different.':
        'They’re all the same cup. Daddy, which name do you want?')+
      fine('Point to the pictures Lulu names.'),[
      ...language.map((name,i)=>[name,()=>cards(i),'language'+i,prizes.includes(i)?'Six pictures named':i===3?'A visitor’s words':'']),
      ['The way she said it','word-diary','diary'],['Lulu’s dictionary','words','words'],bench]);
    animate(root,p=>{
      p.rect(0,0,150,57,'#bd7550');p.rect(0,5,150,1,'#8e5949');p.rect(0,46,150,1,'#8e5949');
      for(let i=0;i<4;i++)object(p,prizes.includes(i)?i+2:i,20+36*i,30-i%2*3);
    },0);
  }
  function cards(lang){
    let i=0,selected=-1,got=false;
    const root=show(language[lang],canvas(150,69,'Three illustrated cards. Match the word to a picture.')+
      '<div data-word aria-live="polite"></div><div class="kid-controls"></div><div data-answer></div>',
      [['Other languages',languages,'languages'],['The word diary','word-diary','diary']]);
    function hand(){
      const trio=[i,(i+2)%6,(i+4)%6];
      for(let n=0;n<(lang+i*2)%3;n++)trio.push(trio.shift());
      return trio;
    }
    function choose(id){
      if(got)return;
      selected=id;got=id===i;
      if(got){
        FarmLulu.learn(objects[i][lang]);sound([0,4,7]);
        if(i===5){
          set('tongues',[...new Set([...get('tongues',[]),lang])]);
          event('pictures-'+lang,'Lulu turned the picture cards over and named each one in '+language[lang]+'.');
        }
      }else sound([2,0]);
      update();
    }
    function update(){
      const question=objects[i][lang];
      root.querySelector('[data-word]').innerHTML=fine((i+1)+' / 6 · '+language[lang])+say('luna',question+'?');
      if(got)row(root,[i===5?['Try another language',languages,'next']:['Turn the page',()=>{selected=-1;got=false;i++;update();},'next']]);
      else row(root,hand().map((id,j)=>[objects[id][0],()=>choose(id),'card'+j]));
      root.querySelector('[data-answer]').innerHTML=got?text(objects[i].join(' · ')):
        selected<0?fine('Tap a picture. Lulu will help if you ask for the wrong one.'):
        text('“That’s '+objects[selected][lang]+'. I want '+objects[i][0].toLowerCase()+'.”');
    }
    update();
    const c=animate(root,(p,n)=>{
      p.rect(0,0,150,69,'#a96049');for(let j=0;j<7;j++)p.rect(0,j*10,150,1,'#793c46');
      hand().forEach((id,j)=>{
        const y=selected===id&&got?28+Math.sin(n*.34)*2:36;
        p.ellipse(26+j*49,53,17,3,'#50274455');object(p,id,26+j*49,y);
        if(selected===id)p.rect(15+j*49,59,22,2,got?gold:'#f5a577');
      });
    });
    c.onclick=ev=>{
      const box=c.getBoundingClientRect(),j=Math.floor((ev.clientX-box.left)*3/box.width);
      if(j>=0&&j<3)choose(hand()[j]);
    };
  }
  function diary(){
    const no=get('littleNo'),older=get('saidNo')||age()>=5;
    const list=get('firstWords',[]).slice().reverse();
    show('The way she said it',fine('First words and earlier versions')+
      (no?'<div class="life-paper">'+fine(no.at)+'<b>Biao!</b>'+text(older?
      'Somebody wrote down “不要” on the next page. I don’t remember which time she said it the old way for the last time.':
      'Two syllables, squeezed into one. Mei takes it very slowly. “Bù. Yào.” Lulu takes a deep breath and gives it right back.')+'</div>':'')+
      (list.length?list.slice(0,6).map(q=>fine(q.at+' · Luna at '+q.age)+text(q.word)).join('')+
        (list.length>6?'<details><summary>Earlier pages</summary>'+list.slice(6).map(q=>fine(q.at)+text(q.word)).join('')+'</details>':''):
        text('A strip of masking tape on a blank cassette. We’ll put the date on when she says something.')),[
      ['Play the old tape',()=>open('recording',true),'play'],['Picture cards',languages,'cards'],
      ['Her own spelling','words','words'],bench]);
  }
  // Drawn in the same 48×32 grid as the player's crayons. Keep the picture
  // and its unlikely explanation together when it travels to a new room.
  const spots={
    wall:{name:'A picture on the playroom wall',room:'rabbit',x:108,y:209,dx:0,dy:-6},
    page:{name:'Something inside the book',room:'rabbit',x:320,y:271,dx:0,dy:-5},
    desk:{name:'A picture on the desk',room:'upstairs',x:578,y:70,dx:0,dy:-12}
  };
  const stories=[
    ['The tiny end','That’s the last little bit of music. It went under the fridge when Daddy stopped playing. That’s the broom we need to get it back.'],
    ['An orange person','It’s the back of Solomon’s head while he’s thinking about whether to turn around. He decided not to.'],
    ['Where the train stops','Those are all the doors of the train. The little yellow spot is the end of the giraffe that won’t fit.'],
    ['The middle of Tuesday','It’s the part of Tuesday where I was at school and you were here. There’s a line so you can come and get me.'],
    ['No more rain','These are all the puddles AFTER I splashed. There was more water when I started.'],
    ['How a hug goes','There are four elbows on this side. The other elbows are behind everybody. That one is sticking out because it belongs to Teddy.'],
    ['Home in the dark','The house is asleep, and this is the little square of light that’s still awake on the computer.'],
    ['The map','This is the way to my room if you are one of the ducks and you don’t want to get your feet dry.']
  ];
  function newPage(){
    const i=get('littleBrush',0),kind=i%stories.length,seed=FarmArt.noise(i,3),cells=Array(1536).fill(0);
    function point(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&x<48&&y>=0&&y<32)cells[x+y*48]=c;}
    function line(c,list){
      for(let k=1;k<list.length;k++){
        const [a,b]=list[k-1],[x,y]=list[k],steps=Math.max(Math.abs(x-a),Math.abs(y-b),1);
        for(let j=0;j<=steps;j++){
          const u=a+(x-a)*j/steps,v=b+(y-b)*j/steps;
          point(u,v,c);if(FarmArt.noise(j,k,seed)%3===0)point(u+1,v,c);
        }
      }
    }
    function circle(c,x,y,w,h){
      const points=Array.from({length:28},(_,j)=>[Math.round(x+w*Math.cos(j*.24)),Math.round(y+h*Math.sin(j*.24))]);
      line(c,points);
    }
    const color=2+seed%6;
    if(kind===0){
      line(1,[[26,3],[42,4],[44,24],[28,22],[26,3]]);line(1,[[27,10],[43,12]]);line(2,[[29,13],[30,16]]);
      line(6,[[5,4],[19,20],[15,23],[22,28],[26,24],[19,20]]);
      for(let n=0;n<4;n++)line(color,[[28+n*4,28],[30+n*4,25],[31+n*4,28]]);
    }else if(kind===1){
      line(3,[[7,25],[4,11],[10,3],[16,11],[29,9],[36,2],[40,19],[36,27],[19,29],[7,25]]);
      for(let j=0;j<4;j++)line(2+j%2,[[14+5*j,10],[14+5*j,16+j],[12+5*j,13]]);
    }else if(kind===2){
      for(let j=0;j<4;j++){
        const x=2+11*j;
        line(1,[[x,10],[x+9,10+j],[x+9,25],[x,25],[x,10]]);
        circle(color,x+5,16,3,2);circle(4,x+5,28,3,2);
      }
      line(7,[[19,13],[19,3],[25,4],[26,7],[22,7],[22,14]]);
    }else if(kind===3){
      for(let j=0;j<9;j++)circle(2+j%5,15+Math.sin(j)*4,16+j%2,8-j%4,10-j%5);
      line(1,[[18,18],[24,21],[29,14],[37,16],[41,4],[45,22]]);
    }else if(kind===4){
      for(let j=0;j<13;j++)circle(5,5+FarmArt.noise(i,j)%37,4+FarmArt.noise(j,i)%22,3+j%4,2);
      line(2,[[20,6],[22,25],[34,25],[31,21],[27,21],[26,5]]);
    }else if(kind===5){
      for(let j=0;j<4;j++){circle(2+j,10+9*j,8+j%2*3,5,5);line(2+j,[[7+j*9,13],[5+j*9,26],[20+j*6,16],[19,23],[35-j,10]]);}
    }else if(kind===6){
      line(4,[[4,10],[23,2],[44,14],[41,27],[10,28],[4,10]]);
      line(7,[[25,15],[31,16],[31,21],[25,21],[25,15]]);
      for(let j=0;j<12;j++)line(5,[[9+j*2,10],[14+j,26]]);
    }else{
      for(let j=0;j<6;j++)line(5,[[6,3+j*4],[13,7+j*4],[20,2+j*4],[27,6+j*4],[36,3+j*4],[41,5+j*4]]);
      for(let j=0;j<3;j++){circle(7,12+j*10,10+j*6,4,3);circle(7,9+j*10,6+j*6,2,2);}
    }
    const [caption,story]=stories[kind],q={caption,story,cells:cells.join(''),date:today(),age:age(),index:i};
    set('littleBrush',i+1);set('kidSketches',[q,...get('kidSketches',[])].slice(0,16));
    return q;
  }
  function sketch(i=0){
    const pages=get('kidSketches',[]),q=pages[i]||(age()<8?newPage():null);
    if(!q)return scene('The bottom drawer','No drawings yet. There’s a handful of broken crayons and a calendar from a very long time ago.',[
      ['Walk to the diner',()=>FarmVoid.ticket(3),'three'],bench]);
    display(q,'',i);
  }
  function display(q,where='',i=-1,explained=false){
    const own=!q.story;
    const root=show(explained?q.caption:where?spots[where]?.name||'A red magnet':'The other side of the paper',
      canvas(48,32,q.caption)+fine(q.date+' · Luna at '+q.age)+
      (explained?(age()>q.age?text(q.story||q.caption):say('luna',q.story||q.caption)):
        text(age()>q.age?'I remember holding this up to show them. My hand went straight through the paper where the crayon had rubbed it thin.':
        'You start to say “Is it a…” and think better of it. She’s waiting for you to ask.')),[
      !explained&&[age()>q.age?'Turn it over':'What did you draw?',()=>display(q,where,i,true),'ask'],
      ['Put this somewhere',()=>pin(q),'hang'],
      i>=0&&i+1<get('kidSketches',[]).length&&['An older drawing',()=>sketch(i+1),'older'],
      i>0&&['A newer drawing',()=>sketch(i-1),'newer'],
      age()<8&&!own&&['Give her a clean sheet',()=>{newPage();sketch();},'new'],
      ['The picture album','gallery','gallery']
    ]);
    animate(root,({rect:r})=>FarmLulu.picture(r,q.cells),0);
  }
  function pin(q){
    const pins=get('kidPins',{});
    function put(k){
      if(k==='fridge'){
        const pictures=get('drawings',[]);
        set('drawings',[q,...pictures.filter(p=>p.cells!==q.cells)].slice(0,24));
        set('art',true);
      }else{
        set('kidPins',{...pins,[k]:q});
        FarmChildWorld.pinTarget(k,spots[k]);
      }
      event('paper-'+k,'We found a place for “'+q.caption+'”.');
      scene('Two pieces of tape',k==='fridge'?'She puts the red magnet in the middle.':spots[k].name+'. She stands back, puts her head to one side and asks you to move it just a little to the left.',[
        ['Take a look',()=>k==='fridge'?open('fridge-door'):display(q,k),'look'],
        ['The other pictures',()=>sketch(),'more'],['Stay here',closeModal,'done']]);
    }
    show('A place for a picture',text(q.caption),[
      ['Under the red magnet',()=>put('fridge'),'fridge'],
      ...Object.entries(spots).map(([k,s])=>[s.name,()=>put(k),k,pins[k]?'Over “'+pins[k].caption+'”':'']),
      ['Keep it in the drawer',()=>sketch(),'keep']
    ]);
  }

  const tones=['#cb555a','#529eb1','#659646','#8066a0'];
  const projects=[
    ['Singing glasses','Twelve spoonfuls of water, four glasses, one song.','water-organ','waterTune'],
    ['The ball machine','Send a marble down the tracks and ring every bell.','bell-run','machineSong'],
    ['A moth’s night','What happened to the pattern on her wings?','moth-night','nightFlight']
  ];
  const drawer=['The other drawer','more-science','drawer'];
  function experiments(){
    const root=show('The other drawer',canvas(156,82,'Glasses, ramps and a moth on paper. Tap a tray to play.')+
      text('Under the train set there’s a whole other layer. A spoon rolls forward. “Oh good,” says Luna. “That’s the part I need.”'),
      [...projects.map(([name,detail,key,save])=>[name,key,key,(get(save)?'★ ':'')+detail]),
      ['Mei’s picture cards','picture-cards','cards'],bench]);
    const c=animate(root,(p,n)=>{
      const {rect:r,ellipse:e,poly:f}=p;
      r(0,0,156,82,'#673841');r(3,3,150,76,'#a95f43');r(5,6,146,66,'#7e4c43');
      for(let i=0;i<3;i++){
        const x=8+i*47;
        r(x,8,44,60,'#553349');r(x+2,12,40,54,'#ba7650');
        for(let j=0;j<5;j++)r(x+2,13+j*11,40,1,'#aa684a');
        if(get(projects[i][3]))e(x+22,9,3,3,gold);
      }
      for(let j=0;j<3;j++){
        const x=13+j*12;
        r(x,22,10,31,ink);r(x+1,22,8,29,'#b7e0d0');r(x+2,43-j*5,6,7+j*5,tones[j]);r(x+1,24,1,22,cream);
      }
      r(18,59,20,2,cream);e(17,60,4,3,cream);
      for(let j=0;j<4;j++){
        const y=24+10*j;
        f([[63,y],[89,y+(j%2?4:-4)],[89,y+2+(j%2?4:-4)],[63,y+2]],cream);
      }
      e(69+Math.round(9*(1+Math.sin(n*.22))),16+(n%38),3,3,red);
      r(109,18,30,42,cream);r(111,20,26,38,'#825546');moth(p,124,38,1,n%18<4);
      r(58,73,40,6,ink);r(61,73,34,3,gold);
    });
    c.onclick=ev=>{
      const b=c.getBoundingClientRect(),i=Math.floor((ev.clientX-b.x)*3/b.width);
      if(projects[i])open(projects[i][2]);
    };
  }
  // Tapping the side of a glass gives a lower pitch as more water moves
  // into it. The water is conserved, even when Lulu plays both ends at once.
  const pitch=[12,9,7,5,4,2,0],glassNames=['Red','Blue','Green','Plum'];
  function jars(p,levels,chosen,n,goal,lit){
    const {rect:r,ellipse:e}=p;
    r(0,0,152,86,'#4b3b56');r(0,61,152,25,'#8c4f47');r(0,62,152,3,'#d07a50');
    r(6,3,140,44,'#322840');r(8,6,136,39,'#587483');
    for(let j=0;j<32;j++)r(9+FarmArt.noise(j,2)%134,8+FarmArt.noise(j,4)%36,1,1,'#ffeaae94');
    e(125,17,8,8,cream);e(128,15,7,7,'#587483');
    for(const x of [51,98])r(x,6,3,39,'#38273b');
    for(let i=0;i<4;i++){
      const x=23+i*35,y=71-(i===chosen?9:0),v=levels[i],tint=tones[i],litUp=lit===i;
      e(x,72,14,4,'#40293f8a');
      if(litUp)e(x,y-25,17,34,'#ffe27a52');
      r(x-13,y-46,26,45,ink);r(x-11,y-45,22,43,'#c8ede9');r(x-10,y-44,20,40,'#6392a8');
      e(x,y-45,13,3,cream);e(x,y-45,11,2,'#477690');
      if(v){
        r(x-10,y-4-v*6,20,v*6,tint);e(x,y-4-v*6,10,2,tint);
        e(x,y-5-v*6,9,1,litUp?'#fff5ad':'#fff1b77a');
      }
      for(let a=1;a<=6;a++)r(x+7,y-4-a*6,4,1,cream);
      r(x-9,y-40,2,31,'#fcfff789');r(x-6,y-39,1,16,'#fcfff755');
      if(goal){
        const ty=y-4-goal[i]*6;
        r(x-13,ty-1,26,1,v===goal[i]?'#8ef679':gold);
        for(let j=0;j<4;j++)r(x-17+j,ty-4+j,1,7-2*j,gold);
      }
      r(x-13,y-2,26,2,cream);
      if(i===chosen||litUp){
        const b=y-54-Math.round(2*Math.sin(n*.3));
        e(x-1,b,3,1,cream);r(x+1,b-7,1,8,cream);r(x+2,b-7,4,2,cream);
      }
    }
  }
  function water(){
    const levels=[3,3,3,3],goal=[5,2,4,1];
    let source=-1,flash=-1,frame=0,message='',mode=0,ringAt=-1;
    const root=show('Singing glasses',canvas(152,86,'Four glasses. Balance the water at the yellow marks by transferring a spoonful at a time.')+
      '<div class="kid-controls"></div><div data-levels></div><div data-bottom class="kid-actions"></div>',[drawer]);
    const bottom=root.querySelector('[data-bottom]');
    function refresh(){
      row(root,levels.map((v,i)=>[glassNames[i]+' '+v,()=>tap(i),'jar'+i]));
      root.querySelectorAll('.kid-controls button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===source)));
      const ok=goal.every((v,i)=>levels[i]===v);
      const prompt=ok?'A chord! “The water didn’t make the glass taller, Daddy. How did the note get lower?”':
        message||(source<0?'Tap one glass, then another. Move one spoonful to the second glass. Match the gold marks.':
          'One spoonful from '+glassNames[source].toLowerCase()+'. Which glass gets it?');
      root.querySelector('[data-levels]').innerHTML=fine('Target · 5 / 2 / 4 / 1    ·    Total water '+levels.reduce((a,b)=>a+b,0))+text(prompt);
      bottom.replaceChildren();
      actions([
        ok&&['Hang them in the yard',()=>{
          const tune={levels:[...levels],song:[...get('ringFromThree',[3,2,0,2])],when:today()};
          set('waterTune',tune);FarmLulu.learn('水');event('water-song','The glasses came outside with us. They play the number from the little phone.');
          if(FarmGame.inspect().area==='yard')FarmGame.recast();
          gardenBells();
        },'hang'],
        ['Hear the four notes',()=>{frame=0;ringAt=0;source=-1;sound(levels.map(v=>pitch[v]));refresh();},'listen'],
        ['Let Lulu take the spoon',()=>{
          mode++;
          message=mode%2?'Instead of pouring, she taps every rim. “The one with the most water has the littlest voice!”':'“Can I put the spoon in both at once?” She hits two glasses together, bursts out laughing and does it again.';
          frame=0;ringAt=0;source=-1;sound(levels.map(v=>pitch[v]));refresh();
        },'lulu'],
        ['Start over',water,'reset']
      ],bottom);
    }
    function tap(i){
      flash=i;frame=0;ringAt=-1;message='';
      if(source===-1){if(!levels[i])message='No water here. Try another glass.';else source=i;}
      else if(source===i)source=-1;
      else if(levels[i]===6)message='Right up to the rim. Pick another glass.';
      else{levels[source]--;levels[i]++;source=-1;}
      sound([pitch[levels[i]]]);refresh();
    }
    refresh();
    const c=animate(root,(p,n)=>{
      const lit=ringAt>=0?frame<12?frame/3|0:-1:frame<6?flash:-1;
      jars(p,levels,source,n,goal,lit);frame++;
    },60);
    c.onclick=ev=>{const b=c.getBoundingClientRect(),i=Math.floor((ev.clientX-b.x)*4/b.width);if(i>=0&&i<4)tap(i);};
  }
  function gardenBells(){
    const tune=get('waterTune');
    if(!tune)return water();
    const {song,levels}=tune;
    let seq=[],frame=0;
    const root=show('The sound of water',canvas(152,86,'A row of tuned glasses. Try the melody again, or play your own.')+
      '<div class="kid-controls"></div>'+fine(tune.when+' · '+song.map(i=>glassNames[i]).join(' / '))+
      text(age()>=8?'There’s a line in the dust where we marked the water. It takes a few tries to find the old sound. My hands still know the number.':
        'A little breeze comes through the back door and picks up the last note. The glasses are by the stream now.'),[
        ['Play the little number',()=>play(song),'play'],['Hear it on the toy phone','nursery-song','toy'],
        ['Tune them again',water,'tune'],drawer]);
    function play(keys){frame=0;seq=keys;sound(keys.map(i=>pitch[levels[i]]));}
    row(root,glassNames.map((label,i)=>[label,()=>play([i]),'jar'+i]));
    animate(root,(p,n)=>jars(p,levels,-1,n,null,seq[Math.floor(frame++/3)]),60);
  }

  // Each pivot is suspended from a different string. Every layer drops by
  // the same height. A miss is audible, and the marble leaves its path.
  const routes=[[1,-1,1,1,-1],[-1,-1,1,-1,1],[1,1,-1,1,1]];
  function machine(level=0){
    const ideal=routes[level],slopes=Array(5).fill(-1),tune=[0,7,4,9,12];
    const path=list=>list.reduce((out,v)=>[...out,out.at(-1)+v], [0]);
    const target=path(ideal);let tick=-1,tested=false,lock=false;
    const root=show('The ball machine',canvas(172,132,'Five sloping tracks under five ropes. Aim for the bell at each level.')+
      '<div class="kid-controls"></div><div data-sound></div><div data-run class="kid-actions"></div>',[drawer]);
    function refresh(){
      const trail=path(slopes),score=trail.slice(1).map((v,i)=>v===target[i+1]);
      const won=tested&&score.every(Boolean)&&!lock;
      row(root,slopes.map((v,i)=>[(i+1)+' '+(v<0?'↙':'↘'),()=>flip(i),'tilt'+i]));
      for(const b of root.querySelectorAll('.kid-controls button'))b.disabled=lock;
      root.querySelector('[data-sound]').innerHTML=fine('Run '+(level+1)+' / 3 · '+(tested?score.map(hit=>hit?'●':'○').join(' '):
        'Bells · '+target.slice(1).map(x=>x===0?'middle':Math.abs(x)+(x<0?'L':'R')).join(' / ')))+
        text(lock?'The little ball rolls…':won?level===2?'Lulu puts one ear to the side of the box. “It’s still going.”':'“Can it play a different song?”':
          tested?'The empty rings tell you which notes were missed. Try the string above the first one.':
          'Each string tips one ramp. Send the ball through all five gold bells. The white dots show your route.');
      const box=root.querySelector('[data-run]');box.replaceChildren();
      actions([
        won&&(level===2?['Keep the machine',()=>{
          set('machineSong',{day:today(),tune});FarmLulu.learn('滚');event('bell-run','Lulu wanted to know where the sound went after the last glass stopped ringing.');
          scene('The last note','She holds the end of the string to her ear and asks you to come and listen through the other end.',[
            ['Play the tune',()=>sound(tune),'play'],['Try the singing glasses','water-organ','glasses'],drawer]);
        },'finish']:['Tighten the strings',()=>machine(level+1),'next']),
        !lock&&['Let go',()=>{tick=0;tested=false;lock=true;refresh();},'drop'],
        !lock&&['Reset the ramps',()=>machine(level),'reset']
      ],box);
    }
    function flip(i){
      if(lock)return;
      tested=false;slopes[i]*=-1;sound([tune[i]-7]);refresh();
    }
    refresh();
    const c=animate(root,(p,n)=>{
      const {rect:r,ellipse:e,poly:f}=p;
      const x=v=>86+14*v,y=j=>15+j*21;
      const trail=path(slopes);
      r(0,0,172,132,'#542f3d');r(3,3,166,126,'#a15b45');r(7,6,158,120,'#423349');
      for(let j=0;j<=5;j++){
        for(let i=-j;i<=j;i+=2){
          const a=x(i),b=y(j);
          r(a,b,1,1,'#96879c');if(j<5){
            r(a-7,b+10,1,1,'#87788b');r(a+7,b+10,1,1,'#87788b');
          }
        }
      }
      for(let i=0;i<5;i++){
        const a=x(trail[i]),b=y(i),dir=slopes[i];
        const end=x(trail[i+1]);
        for(let j=0;j<15;j++){
          const u=a+j*dir,v=b+3+Math.round(j*.79);
          r(u,v,1,4,'#713e45');r(u,v,1,2,'#dc9667');r(u,v,1,1,'#ffe4a3');
        }
        r(a,b+1,2,6,'#ad6954');r(a+4*dir,b-5,1,12,'#dcceaa');
        e(a+4*dir,b-5,2,2,dir<0?'#8bd4cf':'#ef795f');
        for(let j=0;j<4;j++)r(a+dir*(j*4),b-2+j*3,1,1,cream);
        const gx=x(target[i+1]),gy=y(i+1)-2,hit=trail[i+1]===target[i+1];
        const ringing=tick>=10*(i+1)&&tick<10*(i+1)+7&&hit;
        e(gx,gy,5,5,ringing?cream:gold);e(gx,gy,3,3,ringing?'#fbf9a5':'#453956');
        r(gx-2,gy+4,5,1,cream);
        if(ringing)for(const z of [-1,1])r(gx+6*z,gy-6,1,3,cream);
        if(!lock&&tested&&!hit)r(end-2,gy-1,4,2,red);
      }
      if(tick>=0&&lock){
        if(tick>0&&tick%10===0){
          const j=tick/10;sound([trail[j]===target[j]?tune[j-1]:-12]);
        }
        if(tick>=50){lock=false;tested=true;refresh();}
      }
      const t=lock?tick/10:tested?5:0,j=Math.min(4,Math.floor(t)),u=t-j;
      const fwd=Math.min(1,1.32*u*u),bx=x(trail[j])+14*slopes[j]*fwd;
      const by=y(j)+Math.round(11*fwd+10*Math.max(0,(u-.8)*5)**2)-1;
      e(Math.round(bx),by,3,3,'#b63f4c');e(Math.round(bx),by-1,2,2,'#f5775b');r(bx-1,by-2,1,1,cream);
      if(lock)tick++;
    },40);
    c.onclick=ev=>{
      const b=c.getBoundingClientRect(),i=Math.floor(((ev.clientY-b.y)*132/b.height-5)/21);
      if(i>=0&&i<5)flip(i);
    };
  }
  function moth({rect:r,ellipse:e,poly:f},x,y,kind,open){
    const [deep,wing,tip]=[['#5c5744','#909064','#c8ba83'],['#764e4a','#9d6955','#da986b'],['#4f5366','#867481','#b9b6bc']][kind];
    for(const j of [-1,1]){
      const w=open?13:8;
      f([[x,y-3],[x+j*w,y-(open?6:1)],[x+j*(w-1),y+6],[x,y+4]],deep);
      f([[x,y-2],[x+j*(w-1),y-(open?5:1)],[x+j*(w-2),y+5],[x,y+3]],wing);
      e(x+j*(open?7:4),y,2,2,deep);r(x+j*(open?7:4),y-1,1,2,tip);
      for(let a=0;a<4;a++)r(x+j*(a+1),y-3-a,1,1,deep);
      r(x+4*j,y+3,2,1,tip);
    }
    r(x-1,y-4,3,9,deep);r(x,y-3,1,4,tip);
  }
  function flight(){
    const spots=[[72,25],[122,49],[23,70],[113,25],[71,72],[26,45]];
    const colors=[['#777951','#5c5744','#909064','#c8ba83'],['#9e6955','#77484a','#be8460','#da986b'],['#857280','#4f5366','#897b85','#b9b6bc']];
    const seed=get('mothTurns',0);
    let phase=0,hover=-1,blink=0,found=false,tries=0;
    const root=show('A moth’s night',canvas(144,95,'Three kinds of bark. A moth rests on one of the six patches.')+
      '<div data-moth></div><div class="kid-controls"></div><div class="kid-actions" data-search></div>',[drawer]);
    const pos=()=>Math.round(spots[(phase+seed)%6][0]/50-.4);
    function choose(i){
      if(found)return;
      tries++;hover=i;
      if(i===pos()){found=true;sound([0,4,7,12]);}else blink=8;
      refresh();
    }
    function refresh(){
      const box=root.querySelector('[data-search]');box.replaceChildren();
      row(root,found?[]:['Green','Red','Violet'].map((label,i)=>[label,()=>choose(i),'bark'+i]));
      root.querySelector('[data-moth]').innerHTML=fine('Night '+(phase+1)+' / 3 · '+(found?'Spotted!':'Which tree is she on?'))+
        text(found?['The pattern on her wings looks almost exactly like the bark.','“I can see her when she opens her wings. Wait. Close them again.”',
          'Daddy was trying to show her the pattern. Luna watched the shadow move.'][phase]:
          hover>=0?'A piece of bark falls off. Watch for the tiny flutter.':'Look closely. Sometimes a little piece of the tree moves.');
      actions([
        found&&[phase===2?'Bring the sketches in':'Watch another night',()=>{
          if(phase===2){
            set('nightFlight',{tries,date:today()});set('mothTurns',seed+1);
            event('moth-night','A moth was almost invisible until she moved. Luna spotted her shadow first.');FarmLulu.learn('飞蛾');
            scene('The fourth tree','Lulu tapes the drawings in a row. “Where’s the tree she was on before we looked?” You leave the end of the paper blank.',[
              ['Into the drawing drawer','little-drawings','art'],['A different moth',flight,'again'],drawer]);
          }else{phase++;found=false;hover=-1;blink=0;refresh();}
        },'next'],
        !found&&['Wait for a flutter',()=>{blink=15;},'flutter']
      ],box);
    }
    refresh();
    const c=animate(root,(p,n)=>{
      const {rect:r,ellipse:e}=p;
      r(0,0,144,95,'#302a4b');
      for(let i=0;i<3;i++){
        const x=i*48,palette=colors[i];
        r(x+3,0,42,95,palette[0]);
        for(let j=0;j<210;j++){
          const u=FarmArt.noise(i,j),v=FarmArt.noise(i,4,j);
          r(x+5+u%36,v%95,1+u%3,1+v%8,palette[1+j%3]);
        }
        for(let j=0;j<6;j++){
          const u=x+14+j%2*16,v=10+j*15;
          e(u,v,4,3,palette[1]);e(u,v+1,3,2,palette[0]);
        }
        if(i===hover&&!found)r(x+4,0,40,95,'#2b1a363b');
      }
      const [x,y]=spots[(phase+seed)%6],move=found||blink>0||n%36<4;
      if(blink>0)blink--;
      const open=move&&n%7<5;
      if(found)e(x,y,19,16,'#fff19e60');
      e(x+2,y+(open?5:3),open?11:7,3,'#2416316b');moth(p,x,y,pos(),open);
      for(let j=0;j<12;j++){
        const u=7+j*12,v=87+Math.round(Math.sin(j)*3);
        e(u,v,7,4,'#324446');e(u+1,v-1,5,3,'#597359');
      }
    },90);
    c.onclick=ev=>{
      const b=c.getBoundingClientRect(),i=Math.floor((ev.clientX-b.x)*3/b.width);
      if(i>=0&&i<3)choose(i);
    };
  }
  FarmLife.register({'little-drawings':sketch,'picture-cards':languages,'word-diary':diary,'more-science':experiments,
    'water-organ':water,'yard-bells':gardenBells,'bell-run':machine,'moth-night':flight});
  return {archive,speech,sketch,pin,prepare,look,paint};
})();
