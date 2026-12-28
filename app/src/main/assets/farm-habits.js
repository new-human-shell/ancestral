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
    const oldLine=traces.length?'Somebody traced the shadows on the back. The ink is brown. One set of ears has been gone over so many times you can see through it.':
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
            ['Show me the first afternoon','afternoon'],['Come back at three',()=>open('era',3),'three']]);
        },'stitch'],
        !future&&['Come back another hour','clock'],['Lift the blanket',closeModal]]);
    const off=document.createElement('canvas');off.width=108;off.height=60;
    const ctx=off.getContext('2d'),brush=FarmArt.brush(ctx);
    const people=members.map(k=>k==='cat'?null:FarmSprites.create(AvatarMaker.namedPreset(k,'Female'),0,k==='luna'?FarmYears.age():null,false));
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
  return {fort,smallFort,inside};
})();
