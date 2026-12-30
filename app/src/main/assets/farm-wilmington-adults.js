/* Two modern Wilmington encounters. These local characters share their
   younger faces, without inheriting the school dialogue or walking routes. */
'use strict';
window.FarmWilmingtonAdults=(()=>{
  const {canvas,show,scene,text,animate}=FarmPage;
  const {noise}=FarmArt;
  const ink='#302337',teal='#285766',aqua='#76baaf',pine='#316754',leaf='#6d9b4f',
    clay='#b96545',oak='#805032',gold='#f7c46a',ivory='#fff7de',paper='#ffeac0';
  const leave=['Keep walking',()=>closeModal(),'leave'];
  const year=t=>t.year+FarmYears.age()-3;
  const modern=t=>year(t)>=2023;
  function onDuty(t){
    const day=new Date(Date.UTC(year(t),t.month,t.day)).getUTCDay();
    return day>0&&day<6&&t.minutes>=480&&t.minutes<1020;
  }
  function drawing(t){return t.minutes>=540&&t.minutes<1200;}
  function locals(id,t,local){
    if(!modern(t))return [];

    function person(key,name,preset,style){
      const age=key==='judy'?FarmPeople.age(key,t):year(t)-FarmPeople.profile(key).estimatedYear-Number(t.month<5||t.month===5&&t.day<15);
      return {...local('wilmington-'+key,name,age,'Female',preset,{
        ...FarmStudents.friends[key],hat:0,glasses:0,...style}),downtown:true,wilmingtonAdult:key};
    }
    if(id==='food-gi'&&onDuty(t))return [person('judy','Judy',0,
      {shirt:5,shirtColor:'#f2eee7',pants:6,pantsColor:'#293c5a',pendant:null,shoes:2,shoeColor:'#4f3d40'})];
    if(id==='food-riverwalk'&&drawing(t))return [person('mandi','Mandi',5,
      {hair:8,hairColor:'#c29b6e',shirt:11,shirtColor:'#4287aa',detail:2,pants:0,pantsColor:'#385572',shoes:1})];
    return [];
  }
  function look(map,id,label,x,y,w,h){
    map.targets.push({kind:'look',id,label,x,y,downtown:true,wilmingtonAdult:true,
      hitbox:{x:x-w/2,y:y-h,w,h}});
  }
  function attach(id,t,map,a){
    if(!modern(t))return;
    const {r,e,line,box}=a;
    if(id==='food-downtown'){
      const x=674;
      map.targets.push({kind:'portal',id:'food-gi',to:'food-gi',label:'Judy, MD · Gastroenterology',
        x,y:158,dir:'up',arrival:{x,y:181},hitbox:{x:x-46,y:57,w:92,h:105}});
      // A two-window office in the narrow garden court beyond the bookshop.
      box(x-48,58,96,92,'#b88b71',ink,ivory);
      for(let y=65;y<145;y+=6)r(x-47,y,94,5,'#e4bf91');
      box(x-51,52,102,11,teal,ink,ivory);
      for(let j=-44;j<45;j+=8)r(x+j,57,4,4,aqua);
      box(x-45,68,90,22,teal,ink,aqua);
      a.text(x,72,'JUDY MD',ivory);a.text(x,81,'GASTROENTEROLOGY',gold);
      for(const s of [-1,1]){
        const u=x+29*s;
        box(u-12,100,24,34,ivory,teal);r(u-10,102,20,29,t.night?gold:'#568696');
        line(u-8,106,u+6,120,'#ffefd67e',2);r(u-1,102,2,30,ivory);r(u-10,114,21,2,ivory);
        box(u-12,132,24,6,pine,ink,leaf);a.flowers(u-10,134,5);
        e(x+45*s,139,7,14,pine);e(x+45*s-2,135,4,9,leaf);box(x+45*s-6,145,12,8,clay,oak,gold);
      }
      box(x-13,96,26,54,ivory,teal);box(x-10,99,20,50,teal,ink,aqua);
      box(x-8,102,16,23,t.night?gold:'#66969d',ink,ivory);r(x-1,102,2,22,ivory);
      box(x-8,131,16,14,pine,ink,aqua);r(x+6,125,2,4,gold);
      box(x-18,148,36,5,'#b18f75',oak,ivory);
      if(t.night)r(x-51,52,102,102,'#1e225444');
    }
    if(id==='food-riverwalk'){
      const x=371,y=252;
      if(!drawing(t)){
        box(x-26,y-20,52,17,pine,ink,ivory);a.text(x,y-14,'ART 9AM-8PM',paper);
        for(const u of [x-20,x+18])r(u,y-3,3,6,oak);
      }else{
        map.seats.push({x:x+21,y:y-3,face:'left',fixed:true});
        e(x,y,15,3,'#50293477');
        for(const s of [-1,1])line(x-1,y-40,x+s*10-1,y-2,oak,3);
        box(x-12,y-35,25,26,paper,ink,ivory);box(x-14,y-10,29,3,clay,ink,gold);
        e(x,y-22,10,10,oak);e(x,y-22,9,9,paper);
        for(let j=0;j<8;j++){
          const n=j*Math.PI/4;
          line(x,y-22,x+Math.cos(n)*8,y-22+Math.sin(n)*8,'#a7825e');
        }
        e(x,y-22,4,4,'#a7825e');e(x,y-22,2,2,ink);
        box(x-18,y-7,7,8,teal,ink,aqua);
        for(let i=0;i<3;i++)r(x-17+i*2,y-12+i,1,6,ink);
      }
      look(map,'easel','Mandi’s easel',x,y+6,30,46);
      map.blocks.push({key:'easel',x:x-12,y:y-7,w:25,h:9});
    }
  }

  function clinic(t){
    const w=308,h=186,open=modern(t);
    const surface=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(surface),{r,e,box,line}=a;
    const spawn={x:147,y:151};
    const map={name:open?'Judy, MD · Gastroenterology':'A vacant storefront',w,h,
      bounds:{x:9,y:66,w:w-18,h:114},spots:{},spawn,seats:[],blocks:[],
      targets:[{kind:'portal',id:'exit',to:'food-downtown',label:'Historic downtown',x:147,y:177,dir:'down',
        arrival:spawn,hitbox:{x:120,y:162,w:54,h:24}}],
      paint(d){d.drawImage(surface,0,0);}};
    a.plank(0,57,w,h-57,['#97674d','#cf9466','#f3c48d']);
    r(0,0,w,60,'#d4e2cf');r(0,0,w,5,teal);r(0,36,w,23,aqua);
    for(let x=0;x<w;x+=7)r(x,38,1,20,'#5c9998');
    box(0,34,w,5,ivory,teal);box(0,57,w,6,teal,ink,aqua);
    box(112,162,71,24,teal,ink,aqua);box(115,165,65,18,pine,ivory);
    a.text(147,169,'DOWNTOWN',ivory);a.f([[143,176],[151,176],[147,180]],paper);
    if(!open)return map;
    map.seats.push({x:168,y:92,face:'down',fixed:true});
    // Reception nook with an arched window and a row of padded chairs.
    box(17,8,64,41,ivory,teal);r(20,10,58,34,t.night?'#344663':'#6cb4cf');
    for(let x=20;x<78;x+=10)e(x+4,40,5,8+noise(x,7)%12,pine);
    r(48,10,3,36,ivory);r(20,23,59,2,ivory);box(13,45,72,5,ivory,teal);
    for(const x of [19,40,61]){
      e(x+9,79,11,3,'#6a403763');
      box(x,51,19,24,teal,ink,aqua);box(x+2,53,15,12,'#719a8f',teal,aqua);
      box(x-1,66,21,10,'#629c98',ink,aqua);for(const dx of [0,16])r(x+dx,75,3,5,ink);
    }
    // Framed diploma, appointment ledger and a monitor on the return.
    box(103,8,76,22,pine,oak,gold);
    a.text(141,12,'JUDY MD',ivory);a.text(141,20,'GASTROENTEROLOGY',ivory);
    box(123,35,36,19,ivory,oak,gold);
    for(let i=0;i<3;i++)r(129,40+i*3,22-i*2,1,'#8e6f59');e(150,48,3,3,clay);
    e(116,102,37,5,'#472f3563');
    box(83,82,65,21,oak,ink,gold);box(81,76,69,12,clay,ink,paper);
    for(const x of [86,106,126]){box(x,90,18,10,'#b57450',oak,gold);r(x+7,93,4,1,ink);}
    box(88,62,22,16,teal,ink,aqua);box(91,65,16,9,'#3c7786',ink);r(97,77,4,4,ink);r(93,81,12,2,ink);
    box(114,75,18,10,ivory,oak);for(let x=116;x<130;x+=8)for(let i=0;i<3;i++)r(x,77+i*2,5,1,'#9ca9a5');
    box(135,73,8,8,teal,ink,aqua);for(let i=0;i<3;i++)r(136+2*i,67+i,1,7,i===1?clay:ink);
    // A folding privacy screen, hand basin and paper-covered examination table.
    for(let x=195;x<=206;x+=11){
      box(x,37,12,50,'#9fc5c3',teal,ivory);for(let i=0;i<3;i++)r(x+2+i*3,41,1,41,'#7ea69e');
      r(x+1,87,2,5,ink);r(x+8,87,2,5,ink);
    }
    box(228,42,66,30,'#bbd9ca',teal,ivory);box(226,40,70,12,ivory,teal);
    for(let i=0;i<3;i++){box(230+i*21,53,20,17,'#93c0b9',teal,ivory);r(238+i*21,56,4,2,teal);}
    e(276,46,11,4,teal);e(276,46,9,3,aqua);r(275,37,2,8,ink);r(275,37,5,2,teal);
    box(290,22,11,13,aqua,ink,ivory);r(293,34,4,4,teal);
    box(240,7,24,30,paper,oak,ivory);r(244,11,16,1,teal);r(250,14,2,8,clay);
    e(254,22,4,4,clay);box(245,25,14,8,'#bc795a',oak,paper);r(247,27,10,3,ivory);
    e(263,131,40,6,'#6a403763');box(235,112,56,19,teal,ink,aqua);
    box(227,102,71,20,'#4e949c',ink,aqua);box(230,103,63,13,ivory,teal);
    box(276,100,18,16,'#bedad8',teal,ivory);box(243,129,26,7,'#9eb7be',ink,ivory);
    for(const x of [244,266])r(x,136,2,4,ink);
    a.stamp('planter',21,157);a.stamp('planter',290,166);
    map.blocks.push({key:'chairs',x:17,y:64,w:65,h:16},{key:'desk',x:82,y:78,w:68,h:26},
      {key:'screen',x:195,y:63,w:23,h:29},{key:'sink',x:227,y:58,w:70,h:15},
      {key:'table',x:226,y:109,w:74,h:29});
    look(map,'office','Judy’s desk',116,108,70,48);
    look(map,'chart','A hand-drawn chart',250,79,45,74);
    return map;
  }

  function detail(p,actor,x,y,clock){
    const {rect:r,ellipse:e}=p;
    if(actor.person.wilmingtonAdult==='mandi'){
      FarmStudents.pendant(p,actor.face,x,y);
      if(actor.face==='left'){
        const dy=Math.round(Math.sin(clock*3)*2);
        r(x-8,y-15+dy,7,3,'#343339');r(x-10,y-16+dy,4,3,'#f7d2ba');
        for(let i=0;i<7;i++)r(x-13+i,y-19+Math.floor(i/2)+dy,2,1,oak);
        r(x-13,y-20+dy,1,2,ink);r(x-6,y-16+dy,1,4,aqua);r(x-4,y-16+dy,1,4,gold);
      }
      return;
    }
    if(actor.face!=='down')return;
    // Navy floral blouse under a long white coat. A stethoscope on one lapel.
    r(x-5,y-11,11,4,'#e6e9eb');r(x-2,y-16,5,10,'#293c5a');
    for(const [dx,dy] of [[-1,-15],[1,-12],[-1,-9]]){
      r(x+dx-1,y+dy,3,1,ivory);r(x+dx,y+dy-1,1,3,ivory);r(x+dx,y+dy,1,1,gold);
    }
    r(x+3,y-16,1,5,teal);e(x+4,y-11,1,1,teal);r(x+4,y-11,1,1,aqua);
    r(x-5,y-13,3,2,teal);r(x-4,y-12,2,1,ivory);
  }

  // Draw the same river scene three ways. Build the ink in layers once,
  // then reveal the circles, grain and petals as Mandi works on the page.
  function sketch(which=0){
    const names=['A web over water','The rings of a tree','A night garden'];
    const lines=['“I watched a spider on the railing. She left a gap in the middle just big enough for the moon.”',
      '“A knot in the wood looks like an island. If you follow the grain, the river goes all the way around it.”',
      '“Look closely at the flowers. They grew out of the same lines as the web.”'];
    const root=show(names[which],canvas(184,118,names[which]+' in sepia and charcoal')+text(lines[which]),[
      ['Turn the page',()=>sketch((which+1)%3),'page'],leave]);
    const surface=Object.assign(document.createElement('canvas'),{width:184,height:118});
    const a=FarmPlacesArt.kit(surface),{r,box,line,e}=a;
    a.plank(0,0,184,118,['#664239','#995f46','#b77e54']);
    box(25,4,136,111,'#d2a878',ink,ivory);box(24,2,135,109,'#f6e4be',oak,ivory);
    for(let y=8;y<110;y+=10)box(21,y,10,4,'#af9e91',ink,ivory);
    for(let i=0;i<1280;i++)r(32+noise(i,1)%123,5+noise(i,2)%102,1,1,'#9a755a28');
    e(174,29,8,7,ink);e(174,28,6,5,'#77695a');e(174,28,5,4,'#362e31');
    line(173,49,168,88,ink,4);line(173,50,168,87,'#bf9855',2);line(169,91,167,96,ink,2);
    const sepia='#825634',charcoal='#433634',wash='#b79069',cx=94,cy=56;
    const loops=[];
    function trace(points,color){
      loops.push(()=>{for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],color);});
    }
    function polar(radius,k){return [cx+radius*Math.cos(k),cy+radius*Math.sin(k)];}
    function circle(radius,tint,wobble=()=>0){
      trace(Array.from({length:201},(_,i)=>{
        const k=i*Math.PI/100;
        return polar(radius+wobble(k)+noise(radius,i)%2*.4,k);
      }),tint);
    }
    circle(48,charcoal);circle(46,sepia);
    for(let i=0;i<18;i++){
      const k=i*Math.PI/9;
      if(which===0)trace([polar(9,k),polar(46,k)],i%3?wash:sepia);
      else if(which===1){
        const radius=6+i*2;
        circle(radius,i%4?wash:charcoal,t=>Math.sin(4*t+radius*.1)*2+Math.cos(t*3)*1.6+Math.sin(t*7)*1.5);
      }else{
        const points=[];
        for(let j=0;j<45;j++)points.push(polar(5+j*.81,k+.6*Math.sin(j*Math.PI/44)));
        trace(points,i%3?sepia:charcoal);
        const [x,y]=points.at(-1);
        loops.push(()=>{
          for(let j=0;j<6;j++)e(x+3*Math.cos(j*Math.PI/3),y+3*Math.sin(j*Math.PI/3),2,2,j%2?sepia:wash);
          e(x,y,2,2,ivory);r(x,y,1,1,charcoal);
        });
      }
    }
    if(which===0)for(let i=1;i<11;i++)circle(8+i*3.7,i%3?sepia:charcoal,k=>-2*Math.abs(Math.sin(9*k)));
    loops.push(()=>{
      e(cx,cy,8,8,ink);e(cx-2,cy-1,6,6,paper);e(cx+1,cy+1,6,6,ink);
      for(let i=0;i<15;i++){const [x,y]=polar(23+noise(i,3)%19,i*2.4);e(x,y,1,1,ivory);}
    });
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let progress=0;
    animate(root,(_,n,d)=>{
      const end=still?loops.length:Math.min(loops.length,3+2*n);
      while(progress<end)loops[progress++]();
      d.drawImage(surface,0,0);
    },still?0:120);
  }

  function meet(p){
    const talk=(line,choices)=>show(p.name,'<div class="life-speaker">'+avatar(p,'life-portrait')+text(line)+'</div>',choices);
    if(p.wilmingtonAdult==='mandi')return talk('“Give me one second. If I lose this line I’ll never find it again.”',[
      ['Look in her sketchbook',()=>sketch(),'sketch'],
      ['What do you draw with?',()=>talk('“Sepia ink for the fine lines. Charcoal for the dark bits. The gray on my cuff is strictly accidental.”',[
        ['See the drawings',()=>sketch(),'sketch'],leave]),'ink'],leave]);
    return talk('“I’m Judy. I’m the visiting gastroenterologist. I’m here from Salt Lake City. Did you manage to find us all right?”',[
      ['I nearly missed the door',()=>talk('“I tell everyone to turn at the bookshop. Sometimes they come in with a whole bag of books.”',[leave]),'books'],
      ['Who made your chart?',()=>talk('“I did. I drew it on the back of a folder, and someone found a frame that fit.”',[leave]),'chart'],leave]);
  }
  function use(o,t){
    if(o.id==='easel')return drawing(t)?sketch():scene(o.label,'Mandi draws on the Riverwalk from 9 AM to 8 PM.',[leave]);
    if(o.id==='office')return scene('Judy, MD · Gastroenterology',[
      'Office hours · Monday through Friday, 8 AM to 5 PM.',
      onDuty(t)?'Judy has set down her pen to say hello.':'A neat stack of appointment cards holds the page in the desk calendar.'],[leave]);
    return scene(o.label,'A stomach and a looping length of intestine, drawn in colored pencil. A tab from the old file folder still sticks out of the frame.',[leave]);
  }
  return {modern,locals,attach,clinic,detail,meet,use};
})();
