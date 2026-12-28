/* Small shared inventions. Everything belongs to the current story shelf,
   including the little film, the study, and the picture inside the box. */
'use strict';
window.FarmHabits=(()=>{
  const {get,set,event,show,scene,say,text,fine,canvas,animate,actions,open,today}=FarmPage;
  const ink='#39263e',cream='#fff1bd',gold='#f4b45c';
  function sheet({rect:r,ellipse:e,poly:f},x,y,parts,n){
    const box=parts.includes('parcel'),front=parts.includes('laundry'),top=parts.includes('quilt');
    e(x+39,y+34,42,6,'#3c263c60');
    for(const a of [x+3,x+64]){
      r(a,y+10,3,25,ink);r(a+1,y+10,2,19,'#a55939');
      r(a-2,y+9,10,3,'#623844');
    }
    if(box){
      r(x+10,y+4,54,31,'#7b423e');r(x+12,y+6,49,27,'#452739');r(x+13,y+5,41,27,'#6e3746');
      f([[x+61,y+4],[x+77,y+9],[x+77,y+33],[x+61,y+35]],'#bf7647');
      r(x+68,y+6,3,28,'#e3aa69');r(x+69,y+19,2,2,ink);r(x+70,y+19,1,1,cream);
    }
    if(front){
      const w=box?32:46;
      for(let i=0;i<w;i++){
        const offset=Math.round(Math.sin(i*.25+n*.12));
        r(x+15+i,y+7+offset,1,24,'#efdaad');r(x+15+i,y+8+offset,1,20,i%11<3?'#fcebc3':'#fff6d4');
      }
      r(x+28,y+12,3,3,'#53669a');r(x+27,y+13,5,1,'#53669a');
    }
    if(top){
      for(let i=0;i<70;i++){
        const a=x+i,b=y-1+Math.round(5*Math.abs(i-32)/32);
        const h=i<9?27-i:10+Math.round(Math.sin(i*.25)*2);
        r(a,b,1,h,'#442d5a');r(a,b+1,1,h-3,i%7<3?'#8567ad':'#74558b');r(a,b+h-4,1,2,'#c4a6da');
      }
    }
  }
  function fort(root,parts){
    animate(root,({rect:r,ellipse:e,...rest},n)=>{
      r(0,0,148,70,'#c98358');r(0,0,148,45,'#684353');
      for(let j=0;j<3;j++){
        for(let i=0;i<42;i++){
          const h=6+FarmArt.noise(i,j)%6;
          r(i*4,13+j*14-h,3,h,['#45838b','#a9644d','#704f72','#cb8a4c','#5e725d'][(i*j+i+j)%5]);
          r(i*4,12+j*14-h,2,1,cream);
        }
        r(0,13+j*14,148,3,'#8c5747');
      }
      r(86,0,42,35,'#3c3042');r(89,1,36,31,'#84b9ba');e(115,10,5,5,'#fff7a9');
      for(let i=0;i<6;i++)e(90+6*i,26+Math.cos(i)*3,6,5,'#698657');
      r(106,1,3,34,'#614645');r(88,14,39,3,'#614645');r(85,32,46,4,'#cf8652');
      rest.poly([[90,36],[126,36],[80,67],[13,67]],'#ffd87160');
      for(let y=45;y<70;y+=6)r(0,y,148,1,'#a85d45');
      e(74,57,60,10,'#7f4c6e');e(74,56,56,8,'#b7778e');
      sheet({rect:r,ellipse:e,...rest},31,25,parts,n);
    },165);
  }
  function smallFort({rect:r,ellipse:e,poly:f},clock){
    e(282,280,21,4,'#4027405e');
    r(266,260,29,19,'#613845');r(267,260,26,18,'#4d3248');
    r(269,262,16,15,'#ffedc8');r(275,268,2,2,'#486495');
    f([[295,260],[301,262],[301,278],[295,279]],'#ad6742');
    f([[261,263],[264,257],[289,254],[300,260],[297,266],[267,265]],'#674880');
    r(262,262,35,2,'#b68fc7');r(297,270,2,2,Math.floor(clock*2)%3?gold:cream);
    if(Math.sin(clock*2)>0)r(285,263,2,9,'#473054');
  }

  // A pinhole inverts both axes. Moving the sheet changes magnification.
  // Sampling adjacent rays from a wide opening gives a soft, bright picture.
  const settings=[[0,0,1],[-2,1,2],[1,-1,0]];
  const lamps=i=>i===1?[[24,18],[76,37]]:[[68,17],[30,38]];
  const scales=[.68,1,1.36];
  function projection(s,x,y){
    return [Math.round(79+8*s.x-scales[s.z]*(x-54)),Math.round(45+8*s.y-scales[s.z]*(y-30))];
  }
  function points(i){
    const [x,y,z]=settings[i],src=lamps(i);
    return src.map(([a,b])=>projection({x,y,z},a,b));
  }
  function scenery({rect:r,ellipse:e,poly:f},n,night,stage){
    const sky=night?['#222346','#33335b','#534469','#8a596d']:['#6facc3','#90caca','#e7d3a0','#f8c78c'];
    for(let j=0;j<4;j++)r(0,16*j,108,16,sky[j]);
    e(42,15,7,7,night?'#f8e6c8':'#fff4a1');
    if(night){
      e(39,12,6,6,sky[0]);
      for(let j=0;j<13;j++)r(FarmArt.noise(j,1)%108,FarmArt.noise(j,3)%25,1,1,'#edd7b4');
    }
    for(let j=0;j<18;j++){
      const y=Math.cos(j*.71)*4;
      e(j*7,37+y,7,9,night?'#2c394b':'#628763');e(j*7,34+y,5,4,night?'#393d52':'#84a95f');
    }
    r(0,40,108,20,night?'#212a3c':'#8caa5e');
    for(let i=0;i<20;i++)r(i*8,41+i%4,4,1,night?'#555a6a':'#bfcc76');
    r(55,26,35,18,night?'#784955':'#e6a364');r(58,29,8,9,'#463546');r(59,30,6,7,'#ffe298');
    r(61,30,1,7,'#694356');r(58,33,8,1,'#694356');r(75,31,7,13,'#37273e');
    f([[50,28],[68,17],[94,28]],'#784351');f([[51,26],[68,14],[91,26]],'#a94a4d');
    r(67,13,2,7,ink);r(69,13,5,3,'#cb4a41');
    r(13,28,4,21,'#754840');r(22,31,2,15,'#693941');r(16,32,8,3,'#70463f');
    for(const [x,y] of [[13,24],[24,32],[21,25],[10,35],[17,18]]){
      e(x,y,9,8,'#2d5050');e(x,y-2,8,6,night?'#42605d':'#77a158');
    }
    const x=(n%148)-20;
    if(stage===1){
      e(x,51,6,3,'#ae5732');e(x+5,48,3,3,'#e0843a');r(x-8,47,3,5,'#a44d32');r(x+4,44,2,3,'#f28444');
    }else{
      for(let i=0;i<3;i++){r(100-x+i*4,10-i%2*2,2,2,ink);r(100-x+i*4+2,10-i%2*2+Math.round(Math.sin(n*.5)),2,1,ink);}
    }
    for(const [a,b] of lamps(stage)){
      e(a,b,3,3,'#b84d43');e(a,b,2,2,'#ffcc52');r(a-1,b-1,2,2,'#fff9cb');
    }
  }
  function inside(){
    if(!FarmLife.household)return;
    const future=FarmYears.future(),t=FarmDay.time();
    const state=get('projectorSheet',{i:0,x:-1,y:0,z:1,wide:true});
    if(get('thirdWindow')||future)return wall();
    const {i}=state,targets=points(i);
    const targetsMet=()=>!state.wide&&targets.every(([x,y],j)=>{
      const v=projection(state,...lamps(i)[j]);
      return Math.abs(v[0]-x)<2&&Math.abs(v[1]-y)<2;
    });
    const line=i===0?'The lights on the sheet are much too fuzzy to fit inside the circles.':i===1?'Now the dots need to be farther apart. What if we move the whole sheet?':'This time you and Lulu do it. I’m going to sit out there and watch it happen.';
    const root=show('Inside the box',canvas(158,91,'An upside-down projection of the house with two points of light and two chalk circles')+
      '<div class="life-line window-steer"></div>'+
      '<p class="window-clue" aria-live="polite"></p>'+
      say(i===1?'ramya':'mei',line)+
      fine('Fit the two lights in the chalk rings. Tap the arrows or touch the sheet to slide the picture.'),[
        ['Look through the hole',outside,'outside'],
        ['Come back later',closeModal,'leave']]);
    const actionsBox=root.querySelector('.window-steer');
    const note=root.querySelector('.window-clue');
    const film=document.createElement('canvas');film.width=108;film.height=60;
    const brush=FarmArt.brush(film.getContext('2d'));
    const adjust=(x,y,z=0,iris=false)=>{
      state.x=Math.max(-4,Math.min(4,state.x+x));
      state.y=Math.max(-3,Math.min(3,state.y+y));
      state.z=(state.z+z+3)%3;
      if(iris)state.wide=!state.wide;
      set('projectorSheet',state);
      refresh();
    };
    function refresh(){
      const ok=targetsMet(),sizes=['near','middle','far'];
      actionsBox.replaceChildren();
      actions([
        ['←',()=>adjust(-1,0),'left'],['↑',()=>adjust(0,-1),'up'],['↓',()=>adjust(0,1),'down'],['→',()=>adjust(1,0),'right'],
        [state.wide?'Pinhole':'Open wider',()=>adjust(0,0,0,true),'iris'],
        ['Sheet · '+sizes[state.z],()=>adjust(0,0,1),'distance'],
        ok&&[i===2?'Let them see':'Trace this picture',trace,'trace']
      ],actionsBox);
      note.textContent=ok?'Both points are in. Hold it right there.':state.wide?'Two little suns with fuzzy edges.':i===0?'One light on the roof. One in the grass.':i===1?'One in the branches. One beside the door.':'A pair of lights, close together.';
    }
    function trace(){
      if(i===2){
        set('thirdWindow',true);
        set('firstWindow',{hour:t.label,at:today(t),dark:t.night,age:FarmYears.age()});
        event('third-window','We put a whole house inside a box. Lulu asked us to climb in too.');
        wall(true);
      }else{
        set('projectorSheet',{i:i+1,x:0,y:0,z:1,wide:false});inside();
      }
    }
    function outside(){
      const root=show('On the bright side',canvas(108,60,'Two lights on the other side of the pinhole')+
        say('ramya','Does it know it’s upside down in there?')+
        say('mei','You should see what’s happening on the back of your eye.'),[
        ['Back under the blanket',inside,'in'],['Light on the workbench','light']]);
      animate(root,(p,n)=>scenery(p,n,t.night,i),105);
    }
    refresh();
    const el=animate(root,({rect:r,ellipse:e},n,d)=>{
      scenery(brush,n,t.night,i);
      r(0,0,158,91,'#35293e');r(6,5,146,81,'#ba906f');r(9,8,140,75,'#594353');
      d.save();d.beginPath();d.rect(9,8,140,75);d.clip();d.imageSmoothingEnabled=false;
      d.translate(79+8*state.x,45+8*state.y);d.scale(-scales[state.z],-scales[state.z]);
      if(state.wide){
        d.globalAlpha=.29;
        for(const [dx,dy] of [[-3,0],[3,0],[0,-3],[0,3],[0,0]])d.drawImage(film,-54+dx,-30+dy);
      }else d.drawImage(film,-54,-30);
      d.restore();
      for(const [x,y] of targets){
        for(let j=0;j<24;j++)r(x+Math.cos(j*.262)*6,y+Math.sin(j*.262)*6,1,1,targetsMet()?'#85ffd5':cream);
      }
      for(const x of [5,145]){r(x,1,8,13,'#8c5141');r(x+1,1,5,11,'#dc9764');r(x+1,6,6,2,ink);}
      e(24,77,3,2,'#415382');
    },110);
    el.onclick=ev=>{
      const box=el.getBoundingClientRect(),x=158*(ev.clientX-box.left)/box.width-79,y=91*(ev.clientY-box.top)/box.height-45;
      const dx=Math.round(x/8),dy=Math.round(y/8);
      adjust(dx-state.x,dy-state.y);
    };
  }
  // Save only the silhouettes the family traced, not a recording. They are
  // printed on the reverse of the sheet, in the order they came by.
  function wall(first=false,turn=false){
    const t=FarmDay.time(),future=FarmYears.future(),start=get('firstWindow',{hour:t.label,dark:t.night});
    const traces=get('windowMarks',[]),old=turn||future;
    const present=FarmDay.location('luna','rabbit',t)==='rabbit';
    const shadow=t.minutes<390||t.minutes>=1350?'cat':t.breakfast?'mei':
      present?'luna':t.school?'ramya':'mei';
    const oldLine=traces.length?'Somebody traced the shadows on the back. The ink is brown.'+(traces.some(m=>m.shadow==='cat')?' One set of ears has been gone over so many times you can see through it.':''):
      'They found room for all four of us. I’d forgotten that we made everybody take their shoes off.';
    const members=old?traces.map(m=>m.shadow):[shadow];
    const root=show(old?'The other side of the sheet':'The third window',canvas(162,94,'A dark little fort with a moving upside-down picture on a sheet')+
      fine((old?start.hour:t.label)+(old?' · On the reverse':' · From the floor of the library'))+
      (old?text(oldLine):first?say('luna','Daddy! It’s raining UP!')+
        text('You hold the sheet tight for a very long time. Behind you, Mei and Ramya have started planning a bigger one.'):
        text(({cat:'Something goes past inches from the hole. A second later, the end of a tail.',
          mei:'A woman with a cup of tea stops to look in. Her hair falls straight up.',
          ramya:'A book travels across the sheet. When it gets to the edge you see the person holding it.',
          luna:'She gets up on her toes. On the sheet the top of her head dips toward the floor.'})[shadow])),[
        !old&&!members.every(role=>traces.some(m=>m.shadow===role))&&['Trace the shadow',()=>{
          set('windowMarks',[...traces,{shadow,at:today(t),time:t.label,age:FarmYears.age()}]);wall(false,true);
        },'trace'],
        (!future||turn)&&[turn?'Turn it back over':'Look at the other side',()=>wall(false,!turn),'reverse'],
        future&&['Run a finger along the stitching',()=>{
          event('window-back','I could feel the part of the sheet they held for me.');
          show('A line in the hem',text('I used to think the people in here came from the little hole. I pull the curtain back. There’s a row of pencil marks on the other side of the door. Somebody taught me to stand still by trying to draw around me.')+
            traces.map(m=>fine(m.at+' · '+m.time+' · '+(FarmLife.names[m.shadow]||'Solomon'))).join(''),[
            ['Show me the first afternoon','afternoon'],['Walk to the diner',()=>FarmVoid.ticket(3),'three']]);
        },'stitch'],
        !future&&['Come back another hour','clock'],['Lift the blanket',closeModal]]);
    const off=document.createElement('canvas');off.width=108;off.height=60;
    const ctx=off.getContext('2d'),brush=FarmArt.brush(ctx);
    const people=members.map((k,i)=>k==='cat'?null:FarmSprites.create(AvatarMaker.namedPreset(k,'Female'),0,k==='luna'?(old?traces[i]?.age||3:FarmYears.age()):null,false));
    animate(root,(p,n,d)=>{
      const {rect:r,ellipse:e,poly:f}=p;
      r(0,0,162,94,'#251e35');r(18,6,126,79,old?'#d29966':'#765364');r(23,10,116,69,old?cream:'#463852');
      if(old){for(let j=15;j<79;j+=5)r(24,j,113,1,'#e7ca91');}
      else{
        scenery(brush,n,t.night,1);
        if(first)for(let i=0;i<24;i++)brush.rect(FarmArt.noise(i,6)%108,(n*2+i*7)%60,1,3,'#d2ebffac');
        d.save();d.translate(135,75);d.scale(-1,-1);d.drawImage(off,0,0);d.restore();
      }
      for(const [i,k] of members.entries()){
        const x=old?36+i*23:60+Math.round(20*Math.sin(n*.043)),y=old?60:16;
        d.save();d.translate(x,y);if(!old)d.scale(-1,-1);
        if(k==='cat'){
          e(0,-8,9,6,ink);e(6,-15,6,5,ink);for(const x of [2,8])r(x,-23,3,7,ink);
          for(let j=0;j<10;j++)r(-8-j*.54,-9-j,3,3,ink);
        }else{
          d.drawImage(people[i].frame(old?'right':'down',0),-12,-32);
        }
        d.restore();
      }
      for(const side of [0,1]){
        const end=side?162:0,dir=side?-1:1;
        f([[end,0],[end+dir*47,0],[end+dir*21,38],[end+dir*27,94],[end,94]],'#453356');
        for(let i=0;i<3;i++)f([[end+dir*(i*10+7),0],[end+dir*(i*10+15),0],[end+dir*(13+i*3),42]],'#725783');
      }
      r(0,83,162,11,'#38293e');
      for(let i=0;i<10;i++)r(5+15*i,85,12,2,'#705276');
      if(old)e(32,71,3,2,'#53669a');
    },old?0:95);
  }
  function littleButtons(root,rows){
    const row=root.querySelector('.knot-row');row.replaceChildren();actions(rows,row);
  }
  const smiling='00000000000'+'00100000100'+'01110001110'+'00000100000'+'01000000010'+'00111111100'+'00000000000';
  function smallLantern(p,clock,night){
    const {rect:r,ellipse:e}=p,x=147,y=305,face=get('pumpkin',smiling);
    e(x,y,10,2,'#34204060');e(x,y-5,8,6,ink);e(x,y-5,7,5,'#e77d34');
    r(x-1,y-13,3,4,'#4d7343');r(x+1,y-14,2,2,'#97a651');
    for(let i=0;i<77;i++)if(face[i]==='1')r(x-5+i%11,y-8+(i/11|0),1,1,night?Math.floor(clock*4)%3?'#fff7a5':'#ffda63':ink);
  }
  function lantern(){
    let cells=get('pumpkin','0'.repeat(77)).split(''),mirror=true,shade=false;
    const root=show('An inside face',canvas(128,93,'Tap the squares on the pumpkin to make holes. Arrow keys and space work too.')+
      '<div class="knot-row"></div>'+say('ramya','I’m doing the left side. She’s doing the right. Every time I look over, she’s watching my hand.')+
      fine('Draw on the pumpkin. Touch a hole to patch it.'),[
        ['Light the lantern',()=>{
          if(!cells.includes('1')){toast('Make one little hole first.');return;}
          set('pumpkin',cells.join(''));event('pumpkin-reel','The face we made with Ramya and Lulu made it all the way into the movie.');
          matinee();
        },'light'],['Let Lulu start it',()=>{cells=smiling.split('');},'start'],['Wipe the pencil off',()=>{cells.fill('0');},'clear']]);
    function buttons(){
      littleButtons(root,[
        [mirror?'Two hands':'One hand',()=>{mirror=!mirror;buttons();},'mirror'],
        [shade?'Lamp on':'Lamp off',()=>{shade=!shade;buttons();},'shade']
      ]);
    }
    buttons();
    let key=-1,pointer=null,paint,previous;
    const left=31,top=29,pitch=6;
    const c=animate(root,({rect:r,ellipse:e,poly:f},n)=>{
      r(0,0,128,93,shade?'#322339':'#836070');
      for(let i=0;i<10;i++)r(0,i*8,128,1,'#290f3050');
      r(0,71,128,22,shade?'#502e39':'#a45a44');r(0,72,128,1,shade?'#7d3d39':'#e39e5a');
      e(64,80,48,9,'#20133270');
      f([[56,25],[60,12],[56,7],[65,5],[70,11],[72,24]],ink);
      f([[59,20],[62,13],[59,8],[64,7],[68,12],[69,22]],'#648052');e(75,11,8,3,'#879449');r(72,10,7,1,'#d2bd5c');
      for(const i of [-2,2,-1,1,0]){
        const x=64+13*i,y=49;
        e(x,y,21,35-Math.abs(i)*2,'#7d3335');e(x,y-1,20,33-Math.abs(i)*2,shade?'#853c2b':'#df6832');
        e(x-1,y-5,17,29-Math.abs(i)*2,shade?'#a14429':'#f18a32');r(x-4,y-28+Math.abs(i)*2,8,1,'#fff78a70');
      }
      for(let i=0;i<77;i++){
        const x=left+i%11*pitch,y=top+(i/11|0)*pitch;
        if(cells[i]==='1'){
          r(x,y,6,6,shade?'#ffb236':'#94353b');r(x,y+1,6,5,shade?(n%6===0?'#ffdd72':'#fff990'):'#4c2330');
          if(shade)r(x-2,y-2,10,10,'#ffd73f30');
        }else r(x,y,5,5,shade?'#38132033':'#ffe39158');
        if(key===i){r(x,y,6,1,cream);r(x,y+5,6,1,cream);r(x,y,1,6,cream);r(x+5,y,1,6,cream);}
      }
      for(let i=0;i<12;i++){
        const x=7+FarmArt.noise(1,i)%109,y=83+FarmArt.noise(0,i)%8;
        e(x,y,2,1,'#efbb78');r(x-1,y,2,1,'#ffee99');
      }
    },90);
    c.tabIndex=0;c.classList.add('howse-tap');
    function tap(i,value){
      cells[i]=value;
      if(mirror)cells[i+10-2*(i%11)]=value;
    }
    function cell(ev){
      const b=c.getBoundingClientRect(),x=Math.floor(((ev.clientX-b.x)*128/b.width-left)/pitch),y=Math.floor(((ev.clientY-b.y)*93/b.height-top)/pitch);
      return x>=0&&x<11&&y>=0&&y<7?x+11*y:-1;
    }
    c.onpointerdown=ev=>{
      if(pointer!==null)return;
      const i=cell(ev);if(i<0)return;
      c.setPointerCapture(pointer=ev.pointerId);
      paint=cells[i]==='1'?'0':'1';previous=i;key=-1;tap(i,paint);
    };
    c.onpointermove=ev=>{
      if(pointer!==ev.pointerId)return;
      const i=cell(ev);if(i<0||previous===i)return;
      const x=previous%11,y=previous/11|0,dx=i%11-x,dy=(i/11|0)-y,steps=Math.max(Math.abs(dx),Math.abs(dy));
      for(let j=1;j<=steps;j++)tap(x+Math.round(dx*j/steps)+11*(y+Math.round(dy*j/steps)),paint);
      previous=i;
    };
    c.onpointercancel=c.onpointerup=c.onlostpointercapture=ev=>{if(pointer===ev.pointerId)pointer=null;};
    c.onkeydown=ev=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter'].includes(ev.key))return;
      ev.preventDefault();key=Math.max(0,key);
      if(ev.key===' '||ev.key==='Enter')tap(key,cells[key]==='1'?'0':'1');
      else key=(77+key+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-11,ArrowDown:11})[ev.key])%77;
    };
  }
  const film=[
    ['小南瓜，滚呀滚','Little pumpkin, roll along','I got the wheels off a toy police car. She kept coming in to arrest us.',[0,4,7,9,7,4,2,0]],
    ['跑到月亮的窗前','Right up to the moon’s window','See the moon lifting? I’ve got it on a piece of thread. Look right there. My thumb.',[2,5,9,11,9,7,5,2]],
    ['你来敲门，我来开','You knock and I’ll open the door','Bun, I wish you could’ve heard her whisper “again” every time the little door opened.',[4,7,9,7,4,7,9,11]],
    ['咱们一起回家吧','Come all the way home with me','The last eight notes are Lulu’s. Mei tried to fix the melody. By that point the rest of us were singing this one.',[0,4,7,9,7,11,10,9,2,7]]
  ];
  function matinee(commentary=false){
    let shot=0,subtitles=true,playing=false,beat=0;
    const face=get('pumpkin',smiling);
    const root=show('小南瓜 · Little Pumpkin',canvas(152,82,'The family’s animated musical. A pumpkin follows the moon home.')+
      '<div class="knot-row"></div><div data-captions aria-live="polite"></div><div data-makers></div>',[
        !FarmYears.future()&&[get('pumpkin')?'Make another face':'Put your pumpkin in the film',lantern,'carve'],
        FarmYears.future()&&['The family album','gallery'],
        ['Roll the credits',()=>show('The people who made it',text('Mei sang both parts. Ramya cut the door out of the back of a cereal box. Luna drew the eyes. The feline understudy declined to appear in the final cut.')+
          (FarmYears.future()?text('I always thought the moon followed you home because it lived there too. I found the little cardboard door in the box with the pictures.'):say('luna','No. He’s under it.')),
          [['Watch again',()=>matinee(commentary),'again'],['The box in the library','third-window']]),'credits']
      ]);
    function captions(){
      const [cn,en,memo]=film[shot];
      root.querySelector('[data-captions]').innerHTML=fine('Scene '+(shot+1)+' / 4 · Mei’s hand-cranked picture show')+
        text(cn)+(subtitles?text(en):'')+(commentary?say('ramya',memo):'');
    }
    function buttons(){
      littleButtons(root,[
        ['‹',()=>next(-1),'previous'],[playing?'Pause':'Play',()=>{
          playing=!playing;if(playing)play();buttons();
        },'play'],['›',()=>next(1),'next']
      ]);
      const choices=root.querySelector('[data-makers]');choices.className='life-actions';choices.replaceChildren();
      actions([
        [commentary?'Hide Ramya’s commentary':'Turn on commentary',()=>{commentary=!commentary;captions();buttons();},'director'],
        [subtitles?'Chinese only':'Show English too',()=>{subtitles=!subtitles;captions();buttons();},'captions']
      ],choices);
    }
    function play(){
      beat=0;
      if(playing)FarmDevices.sound(film[shot][3]);
    }
    function next(dir){
      shot=(shot+dir+film.length)%film.length;
      captions();play();
      if(shot===3)event('little-pumpkin','The moon came home in the last verse of Mei’s musical.');
    }
    captions();buttons();
    animate(root,({rect:r,ellipse:e,poly:f},n)=>{
      if(playing&&++beat>=54){
        if(shot===3){playing=false;buttons();}
        else next(1);
      }
      const step=playing?beat:25,a=step/54;
      r(0,0,152,82,'#241d2c');
      for(let j=0;j<8;j++)r(5,4+j*9,142,9,['#2a2745','#353060','#474076','#644772','#88536a','#b46766','#dd8a69','#fdb470'][j]);
      for(let j=0;j<34;j++){
        const x=9+FarmArt.noise(j,3)%134,y=5+FarmArt.noise(j,1)%32;
        r(x,y,1,1,(n+j)%9?'#fff1b4':'#fca');
        if(!((n+j)%15)){r(x-1,y,3,1,cream);r(x,y-1,1,3,cream);}
      }
      for(let x=5;x<147;x++){
        const h=49+Math.round(Math.cos(x*.05)*6+Math.sin(x*.16)*3);
        r(x,h,1,77-h,'#423756');r(x,h+7,1,70-h,'#2a324b');
      }
      const moonX=shot===3?Math.round(94-56*a):shot===0?110:113;
      const moonY=shot===1?Math.round(38-18*a):shot===3?Math.round(23+26*a):shot===0?28:19;
      if(shot===1){r(moonX,4,1,moonY,cream);if(step>12&&step<31){r(moonX-1,5,34,7,'#eeaf75');r(moonX-1,5,5,3,'#fff1b4');}}
      e(moonX,moonY,15,15,'#ffbd7028');e(moonX,moonY,11,11,'#ffe5a2');e(moonX-2,moonY-2,8,8,'#fff3b6');
      r(moonX-4,moonY-2,1,2,ink);r(moonX+3,moonY-2,1,2,ink);r(moonX-1,moonY+3,3,1,'#ac493d');
      if(shot===2||shot===3){
        const x=shot===2?110:25;
        r(x-17,37,35,29,'#b66b4e');f([[x-22,39],[x-2,23],[x+23,39]],'#6b374f');
        f([[x-18,37],[x-2,26],[x+18,37]],'#df7056');
        r(x-9,43,18,23,ink);r(x-7,45,14,21,cream);
        const w=Math.max(1,Math.round(14*(1-Math.max(0,Math.min(1,(a-.32)*4)))));
        r(x-7,45,w,21,'#558c79');r(x-7+w-3,55,2,2,gold);
      }
      r(5,66,142,11,'#592e44');r(5,66,142,2,'#ef9c5f');
      const x=Math.round([22+a*70,45+a*23,67+20*a,116-56*a][shot]),y=55-Math.round(Math.abs(Math.sin(n*.26))*(shot===1?7:2));
      e(x,66,17,2,'#372138a0');
      if(!shot)for(const a of [-6,6]){e(x+a,62,4,4,ink);e(x+a,62,2,2,'#ddbe86');}
      e(x,y,15,11,ink);e(x,y-1,14,10,'#eb7432');e(x,y-2,10,9,'#ff993c');r(x-1,y-15,3,6,'#78a367');
      for(let j=0;j<77;j++)if(face[j]==='1')r(x-11+j%11*2,y-7+(j/11|0)*2,2,2,shot===3?cream:ink);
      for(const top of [0,77]){
        r(0,top,152,5,ink);
        for(let j=0;j<19;j++)r(j*8+2,top+1,4,3,'#b99877');
      }
    },80);
  }
  // A morning in miniature. The game clock and any real reminders are
  // independent of the time on the kitchen clock in this scene.
  function dawn(){
    const t=FarmDay.time(),todayKey=today(t),memo=get('morningLine',{}),again=memo.day===todayKey;
    let phase=0,light=0,writing=false,line=again?memo.line:'',cup=again&&memo.cup,bird=again&&memo.bird;
    const hours=['5:53','6:14','6:30','6:45','8:00'];
    const arrivals=['mei','luna','ramya'].map(k=>FarmSprites.create(AvatarMaker.namedPreset(k,'Female'),0,k==='luna'?3:null,false));
    const root=show('Before anybody else',canvas(166,93,'Dawn through the kitchen window')+
      '<div data-light></div><div data-writing></div>',[]);
    const verbs=root.querySelector('.life-actions');
    const prompt=root.querySelector('[data-light]');
    function save(){
      set('morningLine',{day:todayKey,line,cup,bird});
    }
    function choose(){
      const thoughts=[
        'The blue numbers on the stove are the brightest thing in the room.',
        'Somewhere outside a delivery truck is backing up. The beep comes once and gets folded into the noise of the birds.',
        'The floor in the bedroom squeaks. You listen for the squeak on the other side of the door.',
        'A door upstairs. Several little feet. A considerable pause on each step.',
        'Ramya comes down with a page still turning in her hand. All the good seats are taken. She takes one anyway.'
      ];
      const response=[
        '',bird?fine('Two notes from the fence. Two more from the roof.'):'',
        say('mei',cup?'You made the whole pot? You knew I was almost awake.':'You were up before the fridge. Were you waiting for it to say something?'),
        say('luna',bird?'I heard that song in my bed. Do the birds know that I know it?':'Daddy, I had a dream that I was awake and now I AM.'),
        say('ramya',line?'You wrote that while we were asleep? Go on. I want to hear the next bit.':'I was going to say good morning. Apparently it’s practically tomorrow.')
      ];
      prompt.innerHTML=fine('A morning at home · '+hours[phase]+' AM')+text(thoughts[phase])+response[phase]+
        (line?'<div class="life-paper">'+text(line)+'</div>':'')+
        (phase===0?fine('A little scene. The clock outside the kitchen keeps its own time.'):'');
      verbs.replaceChildren();actions([
        phase<2&&!cup&&['Put coffee on',()=>{cup=true;save();choose();},'pot'],
        phase<2&&!bird&&['Whistle out the window',()=>{
          bird=true;save();FarmDevices.sound([7,11,null,null,7,11,null,7,11,9,7,2]);choose();
        },'bird'],
        bird&&window.FarmDawn?.entry?.(),
        window.FarmDawn?.sillEntry?.(),
        phase<3&&[line?'Try a different sentence':'Write one sentence',write,'line'],
        phase<4&&['Watch the light change',()=>{
          phase++;choose();
          if(phase===4)event('dawn','I was the first one up. By eight there was nowhere to sit.');
        },'next',hours[phase+1]+' AM'],
        phase===4&&line&&['Keep a copy on my phone',()=>{
          set('memo.jason',(get('memo.jason','')+'\n'+line).trim().slice(-2800));
          open('phone','jason');
        },'save'],
        phase===4&&['Breakfast together','table'],
        ['Leave the kitchen',closeModal]
      ],verbs);
    }
    function write(){
      if(writing)return;writing=true;verbs.replaceChildren();
      const box=root.querySelector('[data-writing]');
      box.innerHTML='<textarea maxlength="220" aria-label="One sentence" placeholder="Before anyone else was up…"></textarea>';
      const field=box.querySelector('textarea');field.value=line;field.focus();
      actions([['Put the pencil down',()=>{
        line=field.value.trim().slice(0,220);box.replaceChildren();writing=false;save();choose();
      },'keep']],verbs);
    }
    choose();
    animate(root,({rect:r,ellipse:e,poly:f},n,d)=>{
      light=Math.min(phase,light+.04);
      const palette=['#27213b','#474575','#80547a','#d78b80','#ebb778','#ffe092','#ffecc6','#a6dfe1','#75c0d4'];
      r(0,0,166,93,'#4f2e46');
      for(let y=0;y<65;y++){
        const k=light<3?light*.9+(y/65)*(1.45+light):5+(light-3)*3-(y/65)*2;
        r(5,y+2,155,1,palette[Math.round(k)]);
      }
      for(let j=0;j<25&&light<1;j++)r(10+FarmArt.noise(3,j)%144,6+FarmArt.noise(2,j)%28,1,1,'#fff594bc');
      const x=128-4*light,y=76-14*light;
      e(x,y,21,21,'#ffd46e28');e(x,y,12,12,'#fff19669');e(x,y,8,8,'#fff9c5');
      for(let i=0;i<17;i++){
        const x=i*9+4,y=45+FarmArt.noise(i,3)%12;
        r(x,y,10,66-y,'#5c455c');f([[x-3,y],[x+5,y-6],[x+13,y]],'#4f435d');
        if(light<2&&i%3===1)r(x+2,y+2,4,3,'#ffe387');
      }
      for(let i=0;i<7;i++){
        const x=4+i*27,h=43+FarmArt.noise(i,4)%16;
        r(x,h,4,68-h,'#462d40');e(x,h,13,12,light>2?'#445f52':'#373450');e(x+4,h-4,11,8,light>2?'#668059':'#464166');
      }
      for(let i=0;i<5;i++)r(26+i*28,57,25,14,'#77474d');r(3,57,160,2,'#a86a55');
      if(bird)for(const x of [54,96]){
        const y=53-((n+x)%22<3?2:0);
        e(x,y,4,3,ink);e(x+2,y-2,2,2,ink);r(x+5,y-2,2,1,gold);r(x-7,y+1,5,1,ink);
      }
      for(const x of [0,37,81,125,159]){r(x,0,7,67,'#633846');r(x,2,1,64,'#9f614b');}
      r(0,34,166,3,'#633846');r(0,0,166,3,'#633846');
      arrivals.forEach((actor,i)=>{
        const x=[29,87,139][i],y=i===1?44:41;
        if(light>i+1.65)d.drawImage(actor.frame('down',0),Math.round(x-12-49*Math.max(0,i+2-light)),y);
      });
      r(0,66,166,27,'#744042');r(0,66,166,3,'#b46951');r(0,69,166,1,'#ffc777');
      if(light>1)f([[122,67],[149,67],[92,93],[29,93]],'#ffda7252');
      if(cup)for(let i=0;i<2;i++){
        const x=36+17*i,y=78+i*3;e(x,y,8,2,'#34253980');r(x-5,y-9,10,10,i?'#ffc05e':'#edcb9c');
        r(x-4,y-9,8,2,'#724339');r(x+5,y-7,3,6,'#edcb9c');r(x+5,y-6,2,4,'#8a4d42');
        for(let j=0;j<3;j++){const a=(j*5+n)%15;r(x+Math.round(2*Math.sin(a*.6)),y-a-11,2,3,'#fff3ce88');}
      }
      f([[82,75],[115,75],[107,90],[74,90]],cream);
      if(line)for(let j=0;j<4;j++)r(84-j*2,78+j*3,Math.min(21,Math.max(0,line.length-j*6)*3),1,'#766174');
      f([[110,88],[129,73],[132,75],[113,90]],gold);
      if(light<2)r(0,0,166,93,light<1?'#1b153d66':'#21163e39');
    },90);
  }
  // WHOSE and HOWSE have exactly the same fridge magnets.
  function magnets(){
    const font={
      H:['10001','10001','10001','11111','10001','10001','10001'],
      O:['01110','10001','10001','10001','10001','10001','01110'],
      W:['10001','10001','10001','10101','10101','10101','01010'],
      S:['01111','10000','10000','01110','00001','00001','11110'],
      E:['11111','10000','10000','11110','10000','10000','11111']
    };
    const color={H:'#cb414e',O:'#ed9635',W:'#21649a',S:'#9c6596',E:'#2d866c'};
    const roll=get('roll',[]),photos=roll.filter(p=>/^data:image\/png;base64,/.test(p.src)),drawing=get('drawings',[])[0];
    const photo=new Image();let print=Math.max(0,photos.findIndex(p=>p.src.slice(-56)===get('fridgePrint')));
    if(photos[print])photo.src=photos[print].src;
    let order=[...get('fridgeMagnets','SEHWO')],held=-1,drag=null;
    const root=show('Five letters',canvas(144,111,'Lulu’s latest drawing, a print and five letter magnets. Drag a magnet onto another to switch places.')+
      '<div class="knot-row"></div><div data-solution aria-live="polite"></div>',[]);
    function update(){
      const word=order.join(''),first=word==='HOWSE',second=word==='WHOSE';
      if(first||second)event('magnet-'+word,first?'We found the name of our house in five letters.':'The same five letters asked who lived here.');
      const found=get('discoveries',[]),one=found.includes('magnet-HOWSE'),two=found.includes('magnet-WHOSE');
      const solved=one&&two;
      const line=solved?'You found the question and the answer. Now look behind the photograph.':
        first?'The name of our family chat. Can you turn it into a question? “_____ shoes are these?”':
        second?'“Whose?” Good question. Can you spell the name of our family chat?':
        held!==-1?'Trade '+order[held]+' for another letter.':'Swap letters to spell the name of the family chat. Drag or tap two at a time.';
      const reply=root.querySelector('[data-solution]');
      reply.innerHTML=(solved?say('mei',line):text(line))+
        (held===-1&&!solved?fine('Look for two words · '+(one?'HOWSE':'_ _ _ _ _')+'  /  '+(two?'WHOSE':'_ _ _ _ _')):'');
      littleButtons(root,order.map((k,i)=>[k,()=>select(i),'letter'+i]));
      root.querySelectorAll('.knot-row button').forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(held===i));b.classList.toggle('chosen',held===i);
      });
      const box=root.querySelector('.life-actions');box.replaceChildren();
      actions([
        solved&&['Turn the picture over',()=>{
          event('whose-howse','Whose Howse? Mei, Ramya, Jason and the smallest person in the picture.');
          show('Whose Howse?',text('Four names. Somebody’s drawn lines from the names to the faces on the other side. You have to hold it up to the light.')+
            (FarmYears.future()?text('My name is in three different kinds of writing. The other names are all in mine.'):
            say('luna','That’s you. That’s you too. No, that’s your HAIR.'))+
            (photos[print]?.caption?fine(photos[print].caption):''),[
            ['Tuck a letter in here',()=>open('write-letter','fridge'),'write'],
            ['Look behind the red magnet',()=>open('capsule','fridge'),'check'],
            ['Put it back',magnets]]);
        },'turn'],
        ['The shopping list','shopping-list','list'],
        photos.length>1&&['Put up the next print',()=>{
          print=(print+1)%photos.length;photo.src=photos[print].src;set('fridgePrint',photo.src.slice(-56));
        },'print'],
        [photos.length?'Another picture':'Take a picture','camera','camera'],
        [drawing?'Lulu’s picture':'Draw with Lulu',drawing?'gallery':'draw','art'],
        ['Open the refrigerator','fridge','inside']
      ],box);
    }
    function select(i){
      if(held!==-1){
        [order[held],order[i]]=[order[i],order[held]];held=-1;
        set('fridgeMagnets',order.join(''));FarmDevices.sound([2*i,2*i+5]);
      }else held=i;
      update();
    }
    const people=['ramya','jason','mei','luna'].map(k=>FarmSprites.create(AvatarMaker.namedPreset(k,k==='jason'?'Male':'Female'),0,k==='luna'?3:null,false));
    const c=animate(root,({rect:r,ellipse:e},n,d)=>{
      r(0,0,144,111,'#543247');r(5,1,134,110,'#508182');r(8,2,128,109,'#afd6c4');r(9,2,124,2,'#f7edd0');
      r(6,60,131,3,'#487179');r(9,63,127,2,'#e7ffde');r(123,31,8,67,'#558487');r(122,30,7,66,'#efdea4');r(123,31,4,58,'#fff4ce');
      r(17,11,52,44,'#688c8c');r(15,9,52,44,cream);r(17,11,48,36,'#618992');
      if(photo.complete&&photo.naturalWidth){
        d.imageSmoothingEnabled=false;d.drawImage(photo,17,11,48,36);
      }else{
        d.save();d.beginPath();d.rect(17,11,48,36);d.clip();
        for(let i=0;i<4;i++)d.drawImage(people[i].frame('down',0),14+11*i,i===3?16:9);
        d.restore();
      }
      r(71,15,49,41,'#688c8c');r(69,13,49,41,'#fff1cb');
      if(drawing)FarmLulu.picture((x,y,w,h,color)=>r(70+x,18+y,w,h,color),drawing.cells);
      else{
        for(let j=0;j<5;j++){r(77,22+6*j,30-j%2*5,1,'#885f60');r(73,22+6*j,2,1,'#7286a5');}
        e(106,40,5,5,'#dc7148');r(106,34,4,3,'#5c965b');
      }
      for(const x of [41,94]){
        const y=x===41?10:14;
        e(x,y+1,5,5,'#5b4054');e(x,y,5,5,x===41?'#db4d45':'#cc943a');e(x-1,y-2,2,1,'#fff3a2');
      }
      for(let i=0;i<5;i++){
        const selected=held===i||drag?.i===i;
        const x=18+i*21,y=79+(i%2?1:-1)-(selected?4:0);
        const k=order[i];
        if(selected){r(x-3,y-2,16,19,cream);r(x-2,y-1,14,17,'#eae5c7');}
        font[k].forEach((line,j)=>[...line].forEach((v,a)=>{
          if(v!=='1')return;
          r(x+2*a+1,y+2*j+2,2,2,'#476066');r(x+2*a,y+2*j,2,2,color[k]);r(x+2*a,y+2*j,2,1,'#fff9d82d');
        }));
      }
      if(drag?.over>=0&&drag.over!==drag.i)r(16+drag.over*21,98,14,2,ink);
    },90);
    function position(ev){
      const b=c.getBoundingClientRect();
      const x=(ev.clientX-b.x)*144/b.width,y=(ev.clientY-b.y)*111/b.height,i=Math.floor((x-13)/21);
      return y>66&&y<104&&i>=0&&i<=4?i:-1;
    }
    c.classList.add('howse-tap');
    c.onpointerdown=ev=>{
      const i=position(ev);if(i<0||drag)return;
      drag={id:ev.pointerId,i,over:i};c.setPointerCapture(ev.pointerId);
    };
    c.onpointermove=ev=>{if(drag?.id===ev.pointerId)drag.over=position(ev);};
    c.onpointerup=ev=>{
      if(drag?.id!==ev.pointerId)return;
      const i=position(ev);
      if(i!==-1){if(drag.i!==i)held=drag.i;select(i);}
      drag=null;
    };
    c.onpointercancel=c.onlostpointercapture=ev=>{if(drag?.id===ev.pointerId)drag=null;};
    update();
  }
  function wrapWalk(){
    const made=!get('compareWraps')&&window.FarmOptimal?.sample?.();
    const places=[
      ['小猫','xiǎo māo','Kitten','She clicks her tongue at the cat. He comes when she does it. Nobody else can get him to come.'],
      ['鸭子','yā zi','Duck','She counts four. Mei counts two. Then they both count the ones upside down in the water.'],
      ['月亮','yuè liang','Moon','“It was up there when we left. Is it going to follow us all the way home?”']
    ];
    const tones=[['#773e5b','#99d6c9'],['#52335f','#81cebc'],['#713861','#93c4c2'],['#3b497b','#eec475']][get('wrapIndex',0)];
    const pastel=get('weft')?[...tones].reverse():tones;
    let target=0,x=0,found=false;
    const adult=FarmSprites.create(AvatarMaker.namedPreset('mei','Female'),0,null,false);
    const child=FarmSprites.create(AvatarMaker.namedPreset('luna','Female'),0,3,false);
    const root=show('From up here',canvas(164,87,'Mei with Lulu in a woven wrap. A walk from the cat to the moon.')+
      '<div data-story></div><div class="knot-row"></div>',[]);
    const story=root.querySelector('[data-story]');
    function cue(retry=false){
      const [word,pinyin,en,line]=places[target];
      const hint='Mei asks, “你看见'+word+'了吗？”';
      story.innerHTML=fine('In the wrap · '+(target+1)+' / 3')+
        (found?say('luna',word+'! '+en+'!')+text(line):text(hint)+fine(pinyin+' · '+(retry?'Look again. What’s next to you?':'What does Lulu see?')));
      const choices=root.querySelector('.life-actions');choices.replaceChildren();
      if(!found)littleButtons(root,places.map((q,i)=>[q[2],()=>{
        if(i!==target)return cue(true);
        found=true;FarmLulu.learn(word);FarmDevices.sound([0,4,7+target,12]);cue();
      },'name'+i]));
      else{
        littleButtons(root,[]);
        actions([target<2?['Around the bend',()=>{target++;found=false;cue();},'next']:
          ['Home by moonlight',()=>{
            event('wrap-walk','Mei and Lulu counted the reflections in the pond in two languages.');
            scene('On the way back','She went to sleep just past the pond. Mei keeps swaying for a while after she puts her down.',[
              ['Check the words she remembers','words','words'],['A film about the moon','matinee','film']]);
          },'home']],choices);
      }
      actions([['Compare another wrap','wraps','wrap']],choices);
    }
    cue();
    animate(root,({rect:r,ellipse:e,poly:f},n,d)=>{
      const moving=x<target*156;
      x=Math.min(x+5,target*156);
      const night=x>238;
      for(let i=0;i<6;i++)r(0,i*10,164,10,(night?
        ['#25213d','#332d5e','#494076','#5f5481','#ac6977','#e79367']:
        ['#6ab7c5','#7ac6cd','#95d4d5','#9fdcd7','#ffebae','#fad984'])[i]);
      if(night)for(let j=0;j<18;j++)r(4+FarmArt.noise(4,j)%155,4+FarmArt.noise(6,j)%32,1,1,cream);
      for(let j=0;j<6;j++){
        const a=(j*49-Math.round(x/4)+260)%260-36;
        e(a,46,35,9+j%3*3,night?'#45415b':'#457c70');
      }
      for(let j=0;j<10;j++){
        const a=(j*46-Math.round(x/2)+410)%410-20;
        r(a,35,4,24,ink);
        e(a,36,10,10,night?'#433551':'#4c8c57');
        e(a-4,31,10,7,night?'#634059':'#85b553');
      }
      r(0,52,164,35,night?'#503652':'#60894d');
      for(let j=0;j<13;j++){r(j*17-(x%17),62,12,2,night?'#713f52':'#a4b359');}
      r(0,67,164,20,night?'#674250':'#bf8154');r(0,68,164,3,night?'#835253':'#e0b067');
      for(let j=0;j<23;j++)r((29*j-x+620)%310,73+j%3*4,7,1,'#40293648');
      const cat=119-x;
      e(cat,59,16,5,'#3c253649');e(cat,51,13,9,'#c96133');e(cat-7,43,9,8,'#f48d40');
      for(const w of [-14,-3]){r(cat+w,33,4,7,'#de6937');r(cat+w,41,2,3,ink);}
      r(cat-8,45,2,1,ink);for(let j=0;j<12;j++)r(cat+11+j,50-j+Math.round(Math.sin(n*.2)*j/3),4,4,j<8?'#d97138':'#ffdd8b');
      const pond=267-x;
      e(pond,55,45,12,'#4393a3');e(pond,57,36,8,'#6cb6b8');
      for(let j=0;j<2;j++){
        const a=pond-14+j*28+Math.round(5*Math.sin(n*.13));
        e(a,49,8,4,'#fff1ce');e(a-6,45,4,4,'#ffeda3');r(a-7,43,1,2,ink);r(a-12,45,4,2,gold);
        e(a,56,8,2,'#e8ffbc77');r(a-12,60,18,1,'#fff1c8aa');
      }
      const moon=428-x;
      e(moon,25,22,22,'#ffbc854d');e(moon,25,15,15,'#fff3c7');e(moon-5,20,4,3,'#ecd998');
      const dy=Math.round(Math.sin(n*.34)*1.5);
      d.imageSmoothingEnabled=false;d.drawImage(adult.frame('right',moving?1+n%4:0),19,11+dy,48,64);
      d.drawImage(child.frame('down',0),42,14+dy,29,39);
      f([[33,38+dy],[55,46+dy],[65,44+dy],[61,60+dy],[44,59+dy]],pastel[0]);
      for(let i=0;i<5;i++){r(42+i*4,44+dy+i%2*2,4,11,pastel[i%2]);r(43+i*4,48+dy,2,3,cream);}
      if(made)FarmOptimalArt.sash(r,made,36,42+dy,2,get('weft'));
      for(let i=0;i<10;i++){const a=i*21-(x%21);r(a,80,2,7,'#3f5852');e(a,81,2,2,night?'#bd7080':'#ffd391');}
    },90);
  }
  function firstCopy(){
    const future=FarmYears.future(),opened=get('copyOpened'),note=get('inscription');
    let flap=future||opened?2:0,progress=0,writing=false;
    const root=show('Author copy',canvas(150,88,'A cardboard mailer just wide enough to hold the first printed copy of a book.')+
      '<div data-page></div>',[]);
    const page=root.querySelector('[data-page]'),verbs=root.querySelector('.life-actions');
    function render(){
      verbs.replaceChildren();
      if(flap<2){
        page.innerHTML=text(flap?'Two little curls of packing tape stick to the side of your hand.':'A box just the width of a book. It takes three tries to get your finger under the tape.');
        actions([['Pull the tape',()=>{
          flap++;if(flap===2){set('copyOpened',true);FarmDevices.sound([0,4,7,14]);}render();
        },'peel'],['Leave the box by the door',closeModal]],verbs);
        return;
      }
      page.innerHTML=fine('We · The Nameless')+text(future?'I always open this book at the wrong end. The last page is the only part that was printed by hand.':
        'There it is. The whole thing weighs something. You riffle the pages until you get to the sentence you wrote in the middle of the night.')+
        (note?'<div class="life-paper">'+fine(note.day)+text(note.line)+'</div>':
          future?'':say('ramya','Do you know who gets that copy? The one who’s been trying to get into the box.'))+
        (writing?'<textarea maxlength="360" aria-label="Dedication" placeholder="For Lulu…"></textarea>':'');
      if(writing){
        actions([['Close the book',()=>{
          const line=page.querySelector('textarea').value.trim().slice(0,360);
          if(!line)return toast('Leave a few words on the endpaper.');
          set('inscription',{day:today(),line});event('first-ink','A handwritten page in copy number one.');firstCopy();
        },'keep'],['Think about it',firstCopy]],verbs);
      }else{
        actions([
          !future&&!note&&['Write in the back',()=>{writing=true;render();},'write'],
          note&&!future&&['Take the note to the diner',()=>FarmVoid.ticket(28),'older'],
          ['Open the book','we','read'],['Bring it inside',closeModal]
        ],verbs);
      }
    }
    render();
    animate(root,({rect:r,ellipse:e,poly:f},n)=>{
      progress=Math.min(flap,progress+.17);
      r(0,0,150,88,'#905349');
      for(let j=0;j<10;j++){r(0,j*9,150,1,'#683945');r(0,j*9+1,150,1,'#c57a50');}
      f([[0,0],[96,0],[18,88],[0,88]],'#ffcd6855');
      e(75,73,49,10,'#4d26377b');r(40,8,70,70,ink);r(42,10,66,66,'#c38252');r(47,12,56,61,'#835246');
      for(let i=0;i<9;i++)r(49+i*6,13,2,57,'#df995c');
      r(52,13,47,61,'#653849');r(52,16,45,56,'#f8c99e');r(52,10,45,59,ink);r(54,11,42,56,'#375471');
      r(55,13,3,54,'#1b314b');r(59,12,1,55,'#ac9b74');
      e(82,32,10,10,'#ffdc87');e(83,31,8,8,'#fff4b6');
      f([[60,51],[68,29],[78,44],[88,37],[96,49],[96,58],[60,58]],'#343558');
      for(let j=0;j<6;j++)r(61,46+j*3,35,2,j%2?'#429695':'#50799a');
      for(let j=0;j<3;j++)r(65,16+j*2,26-j*4,1,cream);
      for(const side of [-1,1]){
        const amount=Math.max(0,Math.min(1,progress-1)),w=Math.round(33-64*amount);
        const x=side<0?42:108;
        f([[x,10],[x+side*3,9],[x-side*w,10-4*amount],[x-side*w,75-3*amount],[x,75]],'#d99e60');
        r(x,9,1,67,'#956047');
        if(progress>1.8)for(let j=1;j<9;j++)r(x+side*j*3,14,1,55,'#aa6a45');
      }
      if(progress<2){
        const h=Math.round(66*(1-progress*.5));r(70,10,10,h,'#fff1b39f');r(75,10,1,h,'#71412e');
        if(progress){r(70,10+h,10,6,'#f8e4b2');r(70,10+h+5,10,1,'#e69b66');}
      }
      if(writing||note){
        r(49,12,51,60,'#69423a');r(51,11,46,59,cream);r(53,11,1,57,'#c48c5f');
        if(note)for(let i=0;i<6;i++){const len=Math.max(0,Math.min(30,note.line.length-30*i));r(60,23+i*5,len,1,'#7f444d');}
        else if(n%10<6)r(59,22,1,4,'#7f444d');
        r(57,58,4,4,'#e79170');r(61,56,2,6,'#ce5047');
      }
    },80);
  }
  FarmLife.register({matinee,commentary:()=>matinee(true),lantern,'first-light':dawn,'fridge-door':magnets,'wrap-walk':wrapWalk,'author-copy':firstCopy});
  return {fort,smallFort,inside,smallLantern};
})();
