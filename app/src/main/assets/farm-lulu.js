/* The experiments can go wrong. A mispronunciation can outlive the experiment. */
'use strict';
window.FarmLulu=(()=>{
  const {get,set,open,event,today,show,scene,text,fine,say,canvas,animate,actions,turn,group}=FarmPage;
  const music=notes=>FarmDevices.sound(notes);
  const back=['‹ Back to the workbench','lab','lab'];
  const age=()=>get('age',3);
  const badges={
    numbers:['The egg carton','Two careful hands and an egg.'],
    light:['A pocketful of sunlight','Lulu put a square of sunlight in her pocket.'],
    magnet:['The train that runs away','We pushed a train without touching it.'],
    bridge:['The gap in the tracks','The first bridge was a book. The second one needed a page torn out.'],
    seed:['The bean in a jar','The first root grew down. We turned the jar over.'],
    police:['The missing sock','Luna caught the thief. The sock got off with a warning.']
  };
  function learn(word){
    const words=get('words',[]);
    window.FarmChild?.archive?.(word);
    if(!words.includes(word))set('words',[...words,word].slice(-100));
  }
  function finish(id,phrase){
    learn(phrase);if(event(id,badges[id][1]))music([0,4,7,12]);
  }
  function lab(){
    const d=get('discoveries',[]);
    const row=(key,title)=>[badges[key][0],key,key,d.includes(key)?'★ '+badges[key][1]:title];
    const root=show('At the workbench','<span data-score="gear"></span>'+canvas(144,52,'A red train, a plant and a pool of afternoon light')+
      say('luna',age()===3?'No, Daddy. Let ME do it.':grownLine())+
      fine('Tap the train, jar or sunlight.'),[
      FarmABCTablets.entry(),
      group('Try an experiment',[
        group('On the windowsill',[row('light','Can you get the sun inside the box?'),row('seed','Watch it grow.')]),
        group('Along the tracks',[row('magnet','Move a train without touching it.'),row('bridge','Get a marble across the river.')]),
        ['The other drawer','more-science','more-science','Singing glasses, the ball machine and a moth’s night.']
      ]),
      group('Sit at Lulu’s desk',[
        ['Chinese with Lulu','words','words'],row('numbers','Count with Mei.'),
        group('The crayon box',[['Two crayons','draw','draw'],['Lulu’s drawings','little-drawings','little-art']])
      ],'Count, draw or learn words'),
      group('Play on the rug',[
        ['Yay Yay Yay House','toy','toy'],
        group('Officer Luna',[row('police','Somebody call the police!'),['The police department','police-station','station']]),
        group('At the door',[['Play coming home','play-home','greet'],['At preschool','little-preschool','class'],['The pencil marks on the door','years','years']])
      ],'Toy phone and pretend play')
    ],'workbench');
    FarmABCTablets.markEntry(root);
    let trainX;
    const c=animate(root,({rect:r,ellipse:e,poly:f},n)=>{
      r(0,0,144,52,'#ad6e54');r(0,0,144,31,'#e4a56a');r(23,0,43,25,'#884c40');r(26,0,37,22,'#89caca');
      for(let x=26;x<60;x+=6)e(x+3,17+Math.sin(x)*2,4,4,'#557958');
      r(43,0,3,22,'#fff2bd');r(26,10,37,2,'#ffedb7');
      f([[26,22],[63,22],[97,50],[58,50]],'#ffdb8d');r(0,48,144,4,'#754336');
      for(let i=0;i<16;i++)r(i*7+3,42,4,5,'#805040');
      trainX=17+Math.round(Math.abs(n%96-48)*1.3);
      train(r,e,trainX,42,true);sprout(r,e,118,42,get('bean',0));
    });
    c.style.cursor='pointer';
    c.onclick=ev=>{
      const box=c.getBoundingClientRect();
      const x=(ev.clientX-box.left)*144/box.width,y=(ev.clientY-box.top)*52/box.height;
      open(x>99?'seed':y>=24&&Math.abs(x-trainX)<21?'magnet':'light');
    };
  }
  function numbers(count=0,target=turn('eggs',[3,5,2,6,4])){
    const win=count===target;
    if(win)finish('numbers','两个手');
    const root=show('The egg carton',canvas(138,60,'A carton with six eggs and a blue bowl')+
      say('luna',win?'我用两个手。 I did it with TWO hands!':count>target?'Too many. Put one back.':'哇，好多鸡蛋呀！爸爸，我可以拿一个吗？')+
      text(win?'Just right! '+count+' eggs in the bowl.':'Tap the eggs to give Mei '+target+'.')+
      fine('In the bowl · '+(count?['','一','二','三','四','五','六'][count]+'  ':'')+count),[
      !win&&count<6&&['Add an egg',()=>numbers(count+1,target),'add'],
      win&&['Count again',()=>numbers(),'again'],
      !win&&count>0&&['Put one back',()=>numbers(count-1,target),'sub'],back]);
    const carton=animate(root,({rect:r,ellipse:e},n)=>{
      r(0,0,138,60,'#be805e');for(let y=8;y<60;y+=12)r(0,y,138,1,'#a56649');
      r(6,8,63,45,'#73523f');r(7,7,60,42,'#d8af7c');
      e(104,41,28,12,'#4b526e');e(104,33,28,14,'#7cadb8');e(104,32,25,11,'#365772');
      for(let i=0;i<6;i++){
        const x=18+i%3*19,y=17+Math.floor(i/3)*20;e(x,y+1,8,8,'#915f41');
        const xx=i<count?88+i%3*16:x,yy=i<count?24+Math.floor(i/3)*12:y;
        e(xx,yy+1,7,9,'#bf9061');e(xx,yy,7,9,i%2?'#ffe5b1':'#fff8d4');r(xx-3,yy-5,3,3,'white');
      }
      e(104,43,25,7,'#6896a8');r(80,40,49,2,'#d9f0dc');
      if(count<target&&n%8<4)r(16+count%3*19,5+Math.floor(count/3)*20,5,2,'#c8324e');
    });
    if(!win){
      carton.style.cursor='pointer';
      carton.onclick=ev=>{
        const box=carton.getBoundingClientRect(),x=(ev.clientX-box.left)*138/box.width;
        if(x<72)numbers(count+1,target);
        else if(count>0)numbers(count-1,target);
      };
    }
  }
  // Mirrors are on a 7 by 5 optical bench. Trace the actual beam in both
  // axes so an experiment with an unintended but valid path works too.
  const boards=[
    [3,1,[[2,3,1],[2,1,1]]],
    [1,1,[[1,1,0],[1,3,0],[4,3,1],[4,1,0]]],
    [4,4,[[1,4,1],[1,2,1],[3,2,1],[3,0,1],[5,0,1],[5,4,0]]]
  ];
  function light(level=0,mirrors=boards[level][2].map(a=>a.slice())){
    const [start,end]=boards[level];let dx=1,dy=0,x=-1,y=start;
    const path=[[x,y]];
    for(let j=0;j<55;j++){
      x+=dx;y+=dy;path.push([x,y]);if(x<0||y<0||x>6||y>4)break;
      const mirror=mirrors.find(m=>m[0]===x&&m[1]===y);
      if(mirror)[dx,dy]=mirror[2]?[dy,dx]:[-dy,-dx];
    }
    const win=x===7&&y===end;
    if(win){finish('light','光');set('windows',get('windows',0)|(1<<level));}
    const root=show('A pocketful of sunlight',canvas(150,94,'Sunlight reflecting off small mirrors into a pocket')+
      (win?say('luna',level===2?'It’s going to be dark in there when I take my coat off.':'光! Now put it in my OTHER pocket.'):fine('Tap a mirror to turn it. Guide the light to the little coat on the right.'))+
      '<div class="life-line"></div>',[win&&level<2&&['Next window',()=>light(level+1),'next'],
      win&&level===2&&['What did we learn?','school'],['Start this window over',()=>light(level),'reset'],back]);
    const turnMirror=i=>{mirrors[i][2]^=1;light(level,mirrors);};
    actions(mirrors.map((m,i)=>[(i+1)+'  '+(m[2]?'╲':'╱'),()=>turnMirror(i),'mirror'+i]),root.querySelector('.life-line'));
    const el=animate(root,({rect:r,ellipse:e},n,d)=>{
      r(0,0,150,94,'#202d48');for(let i=0;i<7;i++)for(let j=0;j<5;j++)r(17+17*i,5+17*j,15,15,'#313957');
      e(7,start*17+12,6,6,'#ffd26e');r(138,end*17+6,11,14,win?'#e69248':'#a15959');r(140,end*17+10,7,6,win?'#fff6b7':'#773e4f');
      path.forEach(([a,b],i)=>{
        if(i===0)return;
        const [u,v]=path[i-1],p=17*Math.min(a,u)+24,q=17*Math.min(b,v)+12;
        r(p,q,Math.abs(u-a)*17+1,Math.abs(b-v)*17+1,'#ffbe55');
        const off=n*2%17;r(u*17+24+(a-u)*off,v*17+12+(b-v)*off,2,2,'#fffed3');
      });
      mirrors.forEach(([a,b,s],i)=>{
        for(let k=-6;k<=6;k++)r(a*17+23+k,b*17+11+(s?k:-k),3,3,'#95e5e9');
        d.fillStyle='#fffdda';d.font='8px monospace';d.fillText(i+1,17+a*17,11+b*17);
      });
    });
    el.onclick=ev=>{
      const box=el.getBoundingClientRect(),a=(ev.clientX-box.left)*150/box.width,b=(ev.clientY-box.top)*94/box.height;
      const i=mirrors.findIndex(([x,y])=>Math.abs(a-24-x*17)<9&&Math.abs(b-12-y*17)<9);
      if(i>=0)turnMirror(i);
    };
  }
  function train(r,e,x,y,pole){
    r(x-12,y-12,24,10,'#633b43');r(x-12,y-13,13,9,'#b44944');r(x-10,y-11,7,5,'#a6dad4');
    r(x-14,y-15,16,3,'#603746');r(x+3,y-10,8,7,'#db8053');r(x+5,y-15,4,5,'#4d4251');
    for(const a of [-8,7]){e(x+a,y-1,4,4,'#24283d');e(x+a,y-1,2,2,'#f5cb72');}
    r(x-17,y-8,6,6,pole?'#e45e4f':'#598ad4');
  }
  function magnet(pos=2,pole=true,hand=false,line='Lulu says it’s scared. Can you make it run away?'){
    const result=pos===4||pos===0;
    if(pos===4)finish('magnet','磁铁');
    if(pos===0)event('train-home','The railway ran backwards all the way to the station.');
    const root=show('A very small railway',canvas(140,61,'A toy locomotive and two bar magnets')+
      say('luna',pos===4?'It ran away! Now make it come back.':pos===0?'It likes me again!':line),[
      group('Turn a magnet over',[
        ['Turn my magnet over',()=>magnet(pos,pole,!hand,'Now what?'),'flip'],
        ['Turn the train’s magnet over',()=>magnet(pos,!pole,hand,'What if I turn BOTH of them over?'),'train']
      ]),
      ['Bring it close',()=>magnet(Math.min(4,Math.max(0,pos+(hand===pole?1:-1))),pole,hand,hand===pole?'Again!':'It’s coming this way!'),'push'],
      result&&['Draw the train','draw'],back]);
    animate(root,({rect:r,ellipse:e,poly:f},n)=>{
      r(0,0,140,61,'#89bec3');e(111,12,8,8,'#ffdf8c');
      for(let x=0;x<140;x+=12)e(x,39+Math.sin(x)*3,15,13,'#598566');
      r(0,42,140,19,'#bdb86b');r(1,48,138,2,'#69423a');for(let x=1;x<140;x+=6)r(x,50,4,2,'#8f6041');
      r(6,21,26,23,'#efc38c');f([[1,22],[19,7],[37,22]],'#914944');r(14,31,11,13,'#673947');
      const x=42+pos*20;train(r,e,x,45,pole);
      const h=x-33-Math.floor(5*Math.cos(n*.25));r(h-9,36,12,7,hand?'#598ad4':'#e45e4f');r(h+3,36,7,7,hand?'#e45e4f':'#598ad4');
      for(let i=0;i<3;i++){const t=(n+i*7)%20;e(x+7-t*.6,29-t,1+t/6,1+t/6,'#ffefd2');}
    });
  }
  // The exit speed follows the height lost down the chute. A bridge changes
  // the point of departure, while the flight clock controls the fall.
  function bridge(height=1,gap=0,attempt=false,round=0){
    const target=[84,105,117][round],span=46+gap*11,velocity=Math.sqrt(2*.22*height*8);
    const land=span+velocity*Math.sqrt(2*23/.22),win=attempt&&Math.abs(land-target)<8;
    if(win){finish('bridge','桥');set('river',Math.max(get('river',0),round+1));}
    const root=show('The marble and the river',canvas(142,86,'A marble rolls down a stack of books into a little basket')+
      fine('Books under ramp · '+height+'   /   Pages across the gap · '+gap)+
      say('luna',win?'It went IN! Move it way over there.':!attempt?'Roll it into my basket. No throwing.':land<target?'It fell in the river. Do we need another book?':'Too far! It went over my head.'),[
      group('Move the books and paper',[
        ['Change the height',()=>bridge(height%4+1,gap,false,round),'raise'],
        ['Fold a paper bridge',()=>bridge(height,(gap+1)%4,false,round),'fold']
      ]),
      ['Let go',()=>bridge(height,gap,true,round),'roll'],
      win&&round<2&&['Move the basket',()=>bridge(height,gap,false,round+1),'next'],back]);
    animate(root,({rect:r,ellipse:e,poly:f},n)=>{
      r(0,0,142,86,'#f3c986');r(0,67,142,19,'#4e8490');for(let i=0;i<11;i++)r((i*34+n)%142,70+i%4*4,9,1,'#9cd6cf');
      r(0,43,46,43,'#7d5049');
      for(let i=0;i<height;i++){r(2,35-i*8,18,7,i%2?'#597782':'#ac5242');r(5,37-i*8,14,3,'#fff5b9');}
      f([[7,43-8*height],[46,43],[35,43],[1,43-8*height]],'#614446');r(45,43,span-45,3,'#fff6cf');
      r(target-8,65,17,14,'#7e4445');r(target-7,67,15,10,'#ce7351');r(target-9,63,19,3,'#ffe4a5');
      const u=attempt?n%68:0,dist=.5*u*u*(velocity**2/76),flat=Math.max(0,u-76/velocity)*velocity;
      const t=Math.max(0,(flat-span+46)/velocity);
      const x=8+Math.min(38,dist)+flat,y=40-8*height*(1-Math.min(1,dist/38))+.11*t*t;
      if(y<63){e(x,y,3,3,'#303766');r(x-1,y-2,2,1,'white');}
      else if(win)e(target,68,3,3,'#303766');
      else if(t<21)for(let i=-2;i<3;i++)r(land+i*3,62+i*i,1,3,'#fff3b7');
    },32);
  }
  function sprout(r,e,x,y,k){
    r(x-10,y-15,21,18,'#527889');r(x-8,y-14,17,15,'#b2cebd');r(x-7,y-8,15,9,'#7f4a37');r(x-12,y-16,25,2,'#e6edd0');
    if(k>0)e(x,y-7,4,2,'#fadf8d');
    if(k>=2)r(x-1,y-6,2,6,'#f2e3b0');
    if(k>=3){r(x-1,y-10-(k-2)*7,2,5+(k-2)*7,'#336856');e(x-4,y-9-(k-2)*7,5,3,'#4e9559');e(x+4,y-12-(k-2)*7,5,3,'#7cad57');}
    if(k===5){e(x,y-36,6,5,'#fee6bf');e(x,y-36,3,3,'#c1733c');}
  }
  function seed(k=get('bean',0),line=''){
    set('bean',k);if(k===5)finish('seed','豆子');
    const stages=['There’s one bean left in the packet.','It rattles if I shake it.','Which way is down if I turn it upside down?','It’s all curled up like a question.','Look! That leaf was inside the other one!','I want to save one for next year.'];
    const root=show('The kitchen windowsill',canvas(120,66,'A bean sprouting in a glass jar')+say('luna',line||stages[k]),[
      [['Plant it','Add water','Wait until morning','Move it to the light','Come look tomorrow','Start another jar'][k],()=>seed((k+1)%6),'grow'],
      k>1&&['Turn it upside down',()=>seed(k,'The root bent round again! How does it KNOW?'),'rotate'],back]);
    animate(root,({rect:r,ellipse:e},n)=>{
      r(0,0,120,66,'#9acbd0');e(87,15,8,8,'#fff5b8');r(0,48,120,18,'#d99b6a');
      for(let i=0;i<120;i+=22)e(i,45+Math.sin(i)*4,13,7,'#598568');
      r(0,49,120,3,'#fce6a6');r(10,0,5,50,'#ffedc4');r(103,0,5,50,'#ffedc4');sprout(r,e,60,55,k);
      if(k===5)r(34+Math.sin(n*.2)*10,21+Math.cos(n*.2)*5,4,2,'#5d4d46');
    });
  }
  const phrases=[
    ['Biao!','不要 · Don’t want it.','Mei says it again, very slowly. Two syllables. Luna takes a breath. “BIAO.”'],
    ['斑马','zebra · zebra crossing','Why does the zebra need a special place to cross?'],
    ['Wamya','Ramya','She says it before the suitcase makes it through the door.'],
    ['光','light','She puts her hand on the sunlit floor. “Got you.”'],
    ['¡Azul! 蓝色！','blue','The crayon has three names now. It’s still the only one she wants.'],
    ['鸡蛋','egg','Holding it in both hands makes the walk from the fridge last a whole minute.'],
    ['再来一次','one more time','This can be repeated indefinitely.'],
    ['月亮','the moon','Luna points to it and then to herself. “Two.”'],
    ['一家人','one family','Her finger goes twice around the table. Solomon is counted both times.']
  ];
  function words(i=get('turn.words',0)%phrases.length){
    const [word,meaning,story]=phrases[i];learn(word);
    const list=get('words',[]);
    const root=show('Lulu’s dictionary',say('luna',word)+fine(meaning)+text(story)+
      '<div class="life-paper">'+text(list.join('  ·  '))+'</div>'+
      '<input type="text" maxlength="40" aria-label="A word of our own" placeholder="A word of our own">',[
        ['Keep the way she says it',()=>{
          const s=root.querySelector('input').value.trim()||word,kept=get('keptWords',[]);
          if(!kept.includes(s)&&kept.length>=FarmLife.limits.words)return sleeve();
          learn(s);
          set('keptWords',[...new Set([...kept,s])]);
          event('dictionary','A page of things she said just once.');words(i);},'keep'],
        ['One more',()=>{set('turn.words',i+1);words((i+1)%phrases.length);},'more'],
        group('Look through her things',[
          group('Cards and pencils',[['One thing, four names','picture-cards','cards'],['Let Mei show you how to write it','writing']]),
          group('Her first sounds',[
            ['Her first words','word-diary','diary'],['The little tape','recording','recording'],
            get('keptWords',[]).length>=FarmLife.limits.words&&['Make room on the tape sleeve',sleeve,'sleeve']
          ]),back
        ])]);
  }
  function sleeve(){
    const kept=get('keptWords',[]);
    show('The sleeve is full',fine('Choose a word to take off the sleeve. This only changes the sleeve.'),[
      ['‹ Keep them all',()=>words(),'back'],
      ...kept.map((s,i)=>[s,()=>scene('Take this word off the sleeve?',s,[
        ['Take it off',()=>{set('keptWords',kept.filter((_,j)=>i!==j));words();},'remove'],
        ['Leave it here',sleeve]]),'word'+i])]);
  }
  let tape;
  // A short two-vowel toy synthesizer. No use of a microphone or saved audio.
  function biao(){
    try{
      tape??=new (window.AudioContext||window.webkitAudioContext)();tape.resume();
      window.FarmScore?.duck(850);
      const t=tape.currentTime+.05;
      const osc=tape.createOscillator(),vol=tape.createGain();
      osc.type='sawtooth';osc.frequency.setValueAtTime(312,t);osc.frequency.linearRampToValueAtTime(418,t+.13);osc.frequency.exponentialRampToValueAtTime(196,t+.54);
      vol.gain.setValueAtTime(.001,t);vol.gain.linearRampToValueAtTime(.09,t+.045);vol.gain.exponentialRampToValueAtTime(.002,t+.63);
      for(const [a,b,c] of [[390,900,460],[2370,1370,800],[3100,2700,2350]]){
        const band=tape.createBiquadFilter();band.type='bandpass';band.Q.value=6;
        band.frequency.setValueAtTime(a,t);band.frequency.linearRampToValueAtTime(b,t+.21);band.frequency.linearRampToValueAtTime(c,t+.48);
        osc.connect(band);band.connect(vol);
      }
      vol.connect(tape.destination);osc.start(t);osc.stop(t+.65);
    }catch{}
  }
  function recording(playing=false){
    if(playing){biao();learn('Biao!');event('tape','Both syllables of 不要 fit inside one.');}
    const root=show('Luna · Three',canvas(124,56,'Two little reels on an old recorder')+
      fine('A toy reconstruction · 0:01')+(playing?text('“BIAO!”')+
      text(age()===28?'I know that laugh behind the camera. For years I’ve only had it from the other side of the room.':'The part after the word is everybody trying not to laugh.'):text('The label says 不要. The file is shorter than the word.'))+
      get('keptWords',[]).map(w=>fine('Written on the sleeve · '+w)).join(''),[
      [playing?'Play it again':'Play',()=>recording(true),'play'],
      group('Her words',[['The way she said it','word-diary','diary'],['Flip through the dictionary','words']]),
      ['The pencil marks','years']]);
    animate(root,({rect:r,ellipse:e},n)=>{
      r(0,0,124,56,'#825343');r(14,4,96,48,'#352d40');r(18,7,88,31,'#e1c695');r(21,10,82,4,'#ba5b48');r(28,17,68,19,'#574351');
      for(const x of [40,84]){
        e(x,26,8,8,'#c69d80');e(x,26,5,5,'#251e37');
        for(let i=0;i<6;i++){const a=i*Math.PI/3+(playing?Math.min(n,11)*.6:0);r(x-1+Math.cos(a)*4,25+Math.sin(a)*4,2,2,'#f2deb0');}
      }
      r(35,43,54,2,'#655356');r(35,43,playing?Math.min(n*5,54):1,2,'#f6cb85');
    },75);
  }
  // Four worn bells. The answering end always plays the phrase you put
  // through the line. Flashing keys make the whole call playable silently.
  const bells=[0,2,4,7],firstCall=[3,2,0,2],bellNames=['Moon','Cup','Cat','House'];
  function nurserySong(own=[],hint=false){
    const future=age()===28;
    const phrase=future?get('ringFromThree',firstCall):firstCall;
    const match=own.length===4&&own.every((x,i)=>x===phrase[i]);
    if(match&&!hint){
      set(future?'rangLater':'phoneKnows',true);
      event(future?'answer-song':'hum-song',future?'I was humming before I knew what I’d picked up.':'The phone rang back in a different room.');
    }
    const notes=letters=>letters.map(i=>bells[i]);
    const root=show(future?'A number I still know':'Four little bells',canvas(144,68,'Four keys on the toy telephone. Moon, cup, cat, house.')+
      '<div class="life-line"></div>'+
      (match?text(future?'A very small voice says, “I knew you knew it too.” She holds the receiver against Teddy’s ear.':
        'After the fourth note, a click. A voice on the other end finishes the little song. “I’m here.”')+
        (future?'':say('luna','She knows the number!')):
        text(own.length===4?'A tiny wrong number. Somebody two rooms away tries it your way.':
          future?'The marks are enough. I know which keys make the phone sing.':'Tap the pictures to play Lulu’s tune.'))+
      fine((future?'Hallway':'Lulu')+'  ·  '+phrase.map(i=>bellNames[i]).join('  '))+
      fine('You  ·  '+(own.map(i=>bellNames[i]).join('  ')||'…')),[
      ['Listen',()=>nurserySong(own,true),'hear'],
      own.length&&['Clear the bells',()=>nurserySong(),'clear'],
      group('On the line',[
        own.length===4&&!future&&['Leave my tune on the line',()=>{
          set('ringFromThree',own.slice());
          scene('Before you hang up','A tiny click. The hallway sounds longer than it used to.',[
            ['Follow the line to the diner',()=>FarmVoid.ticket(28),'forward'],['Put it down',closeModal]]);
        },'leave-tune'],
        match&&future&&['Walk to the diner',()=>FarmVoid.ticket(3),'three'],
        window.FarmCord?.entry?.(),['Back to the phone','toy','return']
      ])],'bells');
    const press=i=>{
      if(!root.isConnected)return;
      music([bells[i]]);nurserySong([...(own.length===4?[]:own),i]);
    };
    const line=root.querySelector('.life-line');
    actions(bellNames.map((name,i)=>[name,()=>press(i),'bell'+i]),line);
    if(hint)music(notes(phrase).flatMap(n=>[n,null]));
    const el=animate(root,({rect:r,ellipse:e,poly:f},n)=>{
      const lit=hint&&n<32&&n%8<7?phrase[Math.floor(n/8)]:!hint&&n<6?own.at(-1):-1;
      for(let i=0;i<4;i++)line.children[i].classList.toggle('chosen',lit===i);
      r(0,0,144,68,'#4e394e');for(let y=4;y<68;y+=9)r(0,y,144,2,'#5c4152');
      r(6,13,132,48,'#9d443e');r(4,8,136,49,'#ffb545');r(6,6,132,47,'#ffd566');
      r(25,7,94,8,'#874039');r(23,4,98,7,'#bf3e3a');r(25,4,94,2,'#f4674a');
      for(const x of [20,124])e(x,9,12,8,'#d64e3d');
      for(let i=0;i<4;i++){
        const x=25+i*31,y=34+(lit===i?3:0),color=['#46638a','#b4494b','#407576','#6f527c'][i],light=lit===i?'#fff8ad':'#fff5d7';
        r(x-13,22,26,28,'#783a36');r(x-13,y-13,26,24,lit===i?'#fffbd6':color);r(x-12,y-11,24,21,color);
        if(i===0){e(x,y,8,8,light);e(x+3,y-2,7,7,color);}
        if(i===1){e(x+5,y,5,5,light);e(x+5,y,3,3,color);r(x-8,y-5,13,10,light);r(x-6,y-4,9,2,color);r(x-8,y+6,17,2,light);}
        if(i===2){r(x-7,y-5,15,12,light);for(const j of [-5,4]){r(x+j-2,y-8,4,5,light);r(x+j,y-2,2,2,color);}r(x-1,y+2,3,2,color);}
        if(i===3){r(x-6,y-1,13,8,light);f([[x-10,y],[x,y-9],[x+10,y]],light);r(x-1,y+2,4,5,color);}
        r(x-3,56,6,3,i<own.length?'#fff7bc':'#ae5241');
      }
    },45);
    el.style.cursor='pointer';
    el.onclick=ev=>{
      const box=el.getBoundingClientRect(),x=(ev.clientX-box.left)*144/box.width,y=(ev.clientY-box.top)*68/box.height;
      if(y>16&&y<54&&x>9&&x<135)press(Math.min(3,Math.floor((x-9)/31)));
    };
  }
  function toy(call=false){
    const future=age()===28,heard=get('toyRings',0);
    const closeBy=FarmLife.role==='jason'&&FarmGame.inspect().area==='upstairs'&&age()<=5;
    const answered=get('rangLater')||get('phoneKnows')||closeBy&&heard>=2;
    if(call){
      if(!future&&answered&&!get('phoneKnows'))set('phoneKnows',true);
      music([7,4,7,null,7,4,7]);set('toyRings',heard+1);if(future||answered)event('line','For a second the two ends of the hall were twenty-five years apart.');}
    const root=show('Yay Yay Yay House',canvas(112,66,'A red and butter-yellow telephone on wheels')+
      (call?future?text('“Hello? Yay Yay Yay House?”')+text(heard?'There’s somebody in the background telling you how to hold the receiver. You can hear yourself doing it wrong.':'The voice is very small and in an awful hurry. “Daddy is here now!”'):
      answered?text('Somebody picks up. “I’m here.”')+say('luna','Is that ME?'):say('luna',heard%2?'Maybe she’s not home yet.':'Wait, Daddy. It has to ring a long time.'):
      text(future?'There used to be a string. You check under the wheels. There it is.':'The cord is too short to reach anything.')),[['Pick it up',()=>toy(true),'ring'],
      call&&future&&['Tell her you’re here',()=>{set('rangLater',true);scene('The other end','“I’m here.”\n\nA long, soft rustle. She’s taken the phone to show somebody.',[['Walk to the diner',()=>FarmVoid.ticket(3),'three'],['Put it down',closeModal]]);},'answer'],
      group('Look at the phone',[
        (future||get('nurseryTune')||answered||call)&&[future?'Touch the worn keys':'Try Lulu’s number',()=>nurserySong([],true),'bells'],
        window.FarmCord?.entry?.(),window.FarmCord?.echo?.()
      ]),
      group('Around her room',[['The tape','recording'],['The pencil marks on the door','years']])]);
    animate(root,({rect:r,ellipse:e},n)=>{
      r(0,0,112,66,'#ce8467');for(let j=0;j<66;j+=12)r(0,j,112,1,'#c47561');
      e(57,56,38,5,'#965855');r(24,25,64,26,'#9d423d');r(26,24,60,24,'#ffcf64');
      for(const x of [36,76]){e(x,50,8,8,'#44354d');e(x,50,4,4,'#9bbfbd');}
      e(56,34,13,13,'#e16d43');for(let i=0;i<10;i++)e(56+9*Math.cos(i*.628),34+9*Math.sin(i*.628),2,2,'#fff4be');
      const y=call&&n<9?n%2*3:0;r(19,11-y,74,8,'#9b343d');r(23,9-y,66,6,'#df4446');
      for(const x of [28,84])e(x,17-y,11,6,'#d84147');r(25,10-y,52,1,'#ffaf72');
      for(let j=0;j<20;j++)r(18-j*.6,19+j*1.8+Math.sin(j)*3,2,3,'#6f4647');
    });
  }
  function police(target,x=0,y=3,trail=[]){
    if(target?.id==='car')FarmGame.flashCar();
    const grid=['...#.S','.#..#.','.##...', '...##.'];
    const win=x===5&&y===0;if(win)finish('police','警车');
    const row=(label,dx,dy,id)=>{
      const tx=x+dx,ty=y+dy;
      return grid[ty]?.[tx]&&grid[ty][tx]!=='#'&&[label,()=>police(null,tx,ty,[...trail,x+y*6].slice(-24)),id];
    };
    const root=show('Officer Luna',canvas(126,84,'A little black and white patrol car in a maze of furniture')+
      (win?say('luna','You have the right to remain a sock.'):text('One striped sock is missing. Check under the chair.'))+'<div class="life-line"></div>',
      [['Siren',()=>music([0,9,0,9]),'siren'],['The police department','police-station','station'],win&&['Another lap','police'],back]);
    if(!win)actions([row('←',-1,0,'left'),row('↑',0,-1,'up'),row('↓',0,1,'down'),row('→',1,0,'right')],root.querySelector('.life-line'));
    animate(root,({rect:r,ellipse:e},n)=>{
      for(let j=0;j<24;j++){
        const a=j%6*21,b=Math.floor(j/6)*21;r(a,b,21,21,'#bf8960');r(a+1,b+1,19,19,'#e5b37c');
        if(trail.includes(j))r(a+9,b+9,3,3,'#aa7054');
        if(grid[j/6|0][j%6]==='#'){r(a+1,b+3,19,17,'#74413e');r(a+2,b+2,17,13,'#a75b4e');r(a+3,b+7,15,7,'#dc8561');}
      }
      r(114,4,6,13,'#fffbd6');r(109,12,11,5,'#fffbd6');r(114,7,6,2,'#b9555f');
      const a=x*21,b=y*21;r(a+4,b+1,13,19,'#242941');r(a+6,b+3,9,14,'#f5e9d3');r(a+6,b+4,9,4,'#42516c');
      r(a+4,b+9,7,3,n%2?'#fc6b5b':'#be363a');r(a+11,b+9,6,3,n%2?'#36569a':'#79cdff');
    });
  }
  const colors=['#fff1cb','#5c3748','#b14152','#eb8948','#53499c','#3d8999','#4b8858','#e9bf40'];
  function picture(r,cells){
    for(let j=0;j<1536;j++)r(j%48,j/48|0,1,1,colors[+cells[j]]||colors[0]);
  }
  function draw(){
    let cells=Array(1536).fill(0),color=4,prev=null,finger=null;
    const history=[];
    const root=show('Two crayons',canvas(48,32,'Draw here with your finger')+'<div class="life-line"></div>'+
      '<input type="text" aria-label="Caption" maxlength="60" placeholder="Name your picture (optional)">',[
      ['Your turn, Lulu',()=>{
        if(finger!==null)return;
        remember();
        const style=turn('sketch',[0,1,2,3]);
        const line=(c,a)=>a.slice(1).forEach(([x,y],i)=>stroke(x,y,c,a[i]));
        if(style===0){line(2,[[8,20],[9,7],[14,15],[18,5],[20,20],[16,24],[9,22],[8,19]]);line(1,[[10,17],[11,17]]);line(1,[[17,17],[17,18]]);line(2,[[12,20],[14,21],[16,19]]);}
        if(style===1){line(6,[[20,26],[22,12],[30,6],[43,12],[42,27],[20,26]]);line(3,[[27,25],[28,17],[33,17],[34,26]]);}
        if(style===2){for(let i=0;i<4;i++){const x=5+11*i,h=i===3?15:8;line(i+2,[[x,h],[x-3,h-3],[x,h-5],[x+3,h-3],[x,h],[x,22],[x-3,27],[x,22],[x+4,28],[x,22],[x,h+4],[x-5,h+2],[x+5,h+3]]);}}
        if(style===3){for(let i=0;i<5;i++)line([2,3,7,6,5][i],[[4+i,26],[10+i,10+i],[20,4+i],[33,6+i],[42-i,24]]);}
        paint();
      },'lulu'],
      ['Undo',undo,'undo'],
      ['Pin to the fridge',()=>{
        if(!cells.some(Boolean))return toast('Make a mark first.');
        const row={cells:cells.join(''),age:age(),date:today(),caption:root.querySelector('input').value.trim()||'Untitled'};
        set('drawings',[row,...get('drawings',[])].slice(0,24));set('art',true);
        event('picture','A new picture under the red magnet.');gallery();
      },'pin'],group('Sketchbook',[['Fresh page','draw'],['Look through the drawings','gallery',null,'Your last 24 drawings']])],'crayons');
    const el=root.querySelector('canvas');el.style.touchAction='none';
    const {rect}=FarmArt.brush(el.getContext('2d')),paint=()=>picture(rect,cells);paint();
    const undoButton=root.querySelector('[data-choice=undo]');
    undoButton.disabled=true;
    function remember(){
      if(history.length===24)history.shift();
      history.push(cells.slice());
      undoButton.disabled=false;
    }
    function undo(){
      if(finger!==null||!history.length)return;
      cells=history.pop();paint();
      undoButton.disabled=!history.length;
    }
    const line=root.querySelector('.life-line');
    for(const i of [1,2,3,7,6,5,4,0]){
      const swatch=document.createElement('button');swatch.type='button';swatch.style.background=colors[i];
      swatch.setAttribute('aria-label',['Eraser','Black','Red','Orange','Purple','Blue','Green','Yellow'][i]);
      swatch.setAttribute('aria-pressed',String(i===color));
      if(!i)swatch.textContent='Erase';
      swatch.onclick=()=>{
        color=i;
        for(const b of line.children)b.setAttribute('aria-pressed',String(b===swatch));
      };
      line.appendChild(swatch);
    }
    function stroke(x,y,c,[a,b]){
      const count=Math.max(Math.abs(a-x),Math.abs(b-y),1);
      for(let j=0;j<=count;j++){
        const u=Math.round(a+(x-a)*j/count),v=Math.round(b+(y-b)*j/count);
        if(u>=0&&v>=0&&u<48&&v<32)cells[u+48*v]=c;
      }
    }
    function mark(ev){
      const box=el.getBoundingClientRect(),x=Math.floor((ev.clientX-box.left)*48/box.width),y=Math.floor((ev.clientY-box.top)*32/box.height);
      stroke(x,y,color,prev||[x,y]);prev=[x,y];paint();
    }
    el.onpointerdown=ev=>{
      if(finger!==null||ev.button!==0)return;
      finger=ev.pointerId;el.setPointerCapture(finger);prev=null;remember();mark(ev);
    };
    el.onpointermove=ev=>{if(ev.pointerId===finger)mark(ev);};
    el.onlostpointercapture=el.onpointercancel=el.onpointerup=ev=>{
      if(ev.pointerId!==finger)return;
      finger=null;prev=null;
      if(ev.type!=='pointerup')undo();
    };
  }
  function gallery(i=0){
    const pages=get('drawings',[]),page=pages[i];
    if(!page)return scene('The red magnet','The bottom half of the fridge is yours.',[['Draw something','draw'],['Lulu’s drawings','little-drawings','little-art']]);
    const root=show(page.caption,canvas(48,32,'Drawing from the fridge')+fine(page.date+' · Luna at '+page.age)+
      text(age()>page.age?'The ink has bled through a little. You can feel where she pressed hardest.':page.story||'“That one is you. The tall one is the chair.”'),[
        group('Flip through the pictures',[
          i+1<pages.length&&['An older one',()=>gallery(i+1),'older'],i>0&&['A newer one',()=>gallery(i-1),'newer'],
          ['Lulu’s drawings','little-drawings','little-art']
        ]),
        group('Paper and crayons',[['Add a drawing','draw'],['Put a copy somewhere',()=>FarmChild.pin(page),'hang'],window.FarmReach?.gallery?.(page)]),
        group('Behind the magnet',[['Tuck a letter behind it',()=>open('write-letter','fridge'),'letter'],['Check behind the magnet',()=>open('capsule','fridge'),'check']])]);
    animate(root,({rect})=>picture(rect,page.cells),0);
  }
  function tiny(r,x,y){
    const cells=get('drawings',[])[0]?.cells;if(!cells)return;
    for(let i=0;i<1536;i++)if(+cells[i])r(x+(i%48/6|0),y+(i/48/5|0),1,1,colors[+cells[i]]);
  }
  function grownLine(){
    const a=age(),d=get('discoveries',[]),w=get('keptWords',[])[0]||get('words',[])[0]||'Biao!';
    const lines={
      5:[d.includes('light')?'Daddy, the sun moved. Help me get it back into my pocket.':'Now I can reach the switch. Can I make it nighttime?', 'If I write my name all the way around the paper, which end is the beginning?', 'I made a sign for Solomon. I used pictures.'],
      8:[d.includes('bridge')?'Your book made a pretty good bridge, except for the soft cover.':'I need a really bad book. I have to cut it up.', 'I told Pip the word was “'+w+'”. He said to ask a grown-up. I said I was there.', 'If I teach you something do I get to write in the red ink?'],
      15:[get('art')?'Please don’t show them the picture on the fridge. Don’t take it down either.':'I’m making a thing. Please wait till it’s a thing before you ask what it is.', 'Would you still have written the book if nobody was going to read it?', 'The word you want isn’t in the dictionary. We’re the only ones who say it.'],
      28:['I expected the hall to look smaller. I wasn’t ready for the counter to be so low.','That’s his handwriting. I’ve started making my g’s exactly the same way.']
    };
    return turn('older'+a,lines[a]||['Watch me.']);
  }
  FarmLife.register({'nursery-song':()=>nurserySong([],true),lab,numbers,light,magnet,bridge,seed,words,toy,police,draw,gallery,recording});
  return {grownLine,tiny,picture,learn};
})();
