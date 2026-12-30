/* Historic Wilmington, on foot from Market Street to the Cape Fear.
   The view across the river is a drawing of the museum ship, BB-55. */
'use strict';
window.FarmDowntown=(()=>{
  const {show,text,canvas,animate}=FarmPage;
  const {noise}=FarmArt;
  const ink='#302337',bark='#713536',brown='#985038',clay='#cf704b',red='#ca4241',
    blue='#355b83',teal='#286469',foam='#92dbce',sun='#ffc65a',cream='#fff0be',
    green='#276648',lime='#92be47',stone='#b39377';
  const downtown='food-downtown',walk='food-riverwalk';
  const has=id=>id===walk||id===downtown||id==='food-gi'||id==='cfcc';
  const leave=['Keep walking',()=>closeModal(),'leave'];
  const street=[
    ['cotton','The Cotton Exchange',101,158,145,126],
    ['market','Market Street',241,158,103,112],
    ['thalian','Thalian Hall',382,158,158,149],
    ['books','Old Town Books',542,158,116,129]
  ];
  const river=[
    ['cafe','Riverwalk Café',70,187,123,111],
    ['ship','Battleship North Carolina',317,186,327,184],
    ['cruise','Cape Fear River cruise',562,186,112,80],
    ['scope','Riverfront binoculars',203,233,39,47,15]
  ];
  function make(id,t){
    if(id==='cfcc')return college(t);
    if(id==='food-gi')return FarmWilmingtonAdults.clinic(t);
    const riverfront=id===walk,practice=!riverfront&&FarmWilmingtonAdults.modern(t);
    const w=practice?744:640,h=286,targets=[],blocks=[],seats=[];
    function portal(key,label,to,x,y,dir){
      const side=dir!=='down',dx=side?(dir==='left'?1:-1):0;
      targets.push({kind:'portal',id:key,to,label,x,y,dir,arrival:{x:x+26*dx,y:y-(side?0:23)},
        hitbox:{x:x-27,y:y-37,w:54,h:55}});
    }
    function stroll(x,y,u,v){seats.push({x,y,path:[{x,y},{x:u,y:v}]});}
    if(riverfront){
      portal('exit','Historic downtown',downtown,320,267,'down');
      seats.push({x:132,y:205,face:'left',fixed:true});stroll(277,199,380,192);
      seats.push({x:484,y:196,face:'right',fixed:true});
      stroll(409,247,541,226);
    }else{
      portal('exit','Food Row','food-row',w-25,211,'right');
      portal('riverwalk','Riverwalk · Battleship North Carolina',walk,25,211,'left');
      portal('cfcc','Cape Fear Community College','cfcc',166,266,'down');
      stroll(86,183,131,183);stroll(272,198,204,199);
      seats.push({x:436,y:180,face:'left',fixed:true});stroll(497,215,568,216);
    }
    seats.push(...FarmWilmingtonMusic.seats(id,t));
    for(const [key,label,x,y,width,height,depth] of riverfront?river:street){
      targets.push({kind:'look',downtown:true,id:key,label,x,y,hitbox:{x:x-width/2,y:y-height,w:width,h:height}});
      if(depth)blocks.push({key,x:x-width/2,y:y-depth-6,w:width,h:depth});
    }
    const surface=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(surface);
    const move=riverfront?boardwalk(a,t):oldTown(a,t);
    const map={name:riverfront?'Cape Fear Riverwalk':'Historic downtown · Wilmington',w,h,targets,blocks,seats,spots:{},
      spawn:targets[0].arrival,bounds:{x:8,y:riverfront?183:155,w:w-16,h:riverfront?93:120},
      paint(d,p,n){d.drawImage(surface,0,0);move(p,n);}};
    FarmWilmingtonAdults.attach(id,t,map,a);
    return FarmWilmingtonOutings.attach(id,t,map,a);
  }
  // Front Street is the same drawing and the same walkable ground as
  // Jarrod's visit. Actors and quest flags belong to their own timelines.
  function college(t){
    const field=FarmSixCollegeArt.build('river','jarrod');
    const {w,h,points,blocks,bounds:{left,top,right,bottom},spawn:[x,y]}=field;
    for(const dx of [-40,37])blocks.push({key:'lamp',x:points[0][0]+dx-3,y:points[0][1]-8,w:6,h:5});
    const arrival={x,y,face:'up'};
    const targets=[{id:'exit',kind:'portal',to:downtown,label:'Historic downtown',
      x:76,y:330,dir:'down',arrival,hitbox:{x:47,y:317,w:58,h:33}}];
    for(const [i,id,label,b,l] of [[1,'cfcc-cafe','Campus café',105,98],
      [2,'cfcc-class','Cape Fear Community College',105,98],
      [3,'cfcc-pier','Cape Fear overlook',55,55],
      [4,'cfcc-east','Campus radio',36,46],[5,'cfcc-west','Waterfront radio',36,46]]){
      const [u,v]=points[i];
      targets.push({kind:'look',id,label,cfcc:true,downtown:true,x:u,y:v,hitbox:{x:u-b/2,y:v-l,w:b,h:l+9}});
    }
    return {name:'Cape Fear CC',w,h,spawn:arrival,targets,
      bounds:{x:left,y:top,w:right-left+1,h:bottom-top+1},blocks,seats:[],spots:{},
      paint(d,p,n){
        field.draw(d,n,null,[]);
        const a=FarmPlacesArt.kit(d.canvas);
        a.sign(89,195,'DOCK',teal);
        a.f([[72,312],[86,312],[79,319]],cream);
        if(t.night){
          p.rect(0,0,w,h,'#15213f65');
          for(const [x,y] of [points[1],points[2]])p.ellipse(x,y-32,16,14,'#ffd27742');
        }
      }};
  }
  const sandwich='Grilled cheese';
  const packed=()=>state.farm?.pantry?.includes(sandwich);
  function campusVisit(o,t){
    const view=()=>campusVisit(o,t);
    const go=id=>()=>{
      closeModal();
      FarmGame.walkTo({kind:'look',id:'cfcc-'+id});
    };
    if(o.id==='cfcc-class'){
      const problem=wrong=>{
        const prompt=wrong?'Try dividing 120 feet by 30 seconds.':
          'From the window, you time a boat between two markers. It travels 120 feet in 30 seconds. What’s its average speed?';
        const root=show('A window seat',canvas(168,92,'Two marked pilings on the river')+text(prompt),[
          ['Four feet per second',()=>FarmPage.scene('Four feet per second','At that speed, it’ll be another half minute to the next marker.',[
            ['Walk to the dock',go('pier'),'pier'],leave]),'four'],
          ['Thirty feet per second',()=>problem(true),'thirty'],leave]);
        riverWindow(root,t);
      };
      return FarmPage.scene(o.label,'The classroom windows face the river. There’s a stopwatch on every desk.',[
        ['Sit in on class',()=>problem(false),'class'],leave]);
    }
    if(o.id==='cfcc-cafe'){
      const order=()=>{
        if((state.farm?.coins??1000)<3)return toast('Not enough game coins.');
        if((state.farm?.pantry?.length||0)>=100)return toast('The family bag is full.');
        if(!FarmOutings.persist(farm=>{
          farm.coins=(farm.coins??1000)-3;
          (farm.pantry??=[]).push(sandwich);
        }))return;
        FarmPage.scene('Lunch to go','Two triangles wrapped in wax paper. The sandwich is in the family bag.',[
          ['Take it to the dock',go('pier'),'pier'],leave]);
      };
      const root=show(o.label,canvas(168,75,'Grilled cheese on the campus lunch counter')+
        FarmPage.fine('$'+(state.farm?.coins??1000)+' in game money'),[
          ['Grilled cheese · $3',order,'order'],packed()&&['Walk to the dock',go('pier'),'pier'],leave]);
      const a=FarmPlacesArt.kit(root.querySelector('canvas')),{e,f,line}=a;
      a.plank(0,0,168,75);e(83,42,54,27,ink);e(83,40,54,27,cream);e(83,40,46,21,foam);
      for(const dx of [-22,17]){
        for(const [dy,c] of [[6,bark],[4,sun],[2,brown],[0,'#efb568']])
          f([[66+dx,49+dy],[102+dx,49+dy],[80+dx,18+dy]],c);
        for(let j=0;j<3;j++)line(75+dx+j*4,38+j*2,81+dx+j*4,31+j*3,brown,2);
      }
      return;
    }
    if(o.id==='cfcc-pier'){
      const eat=()=>{
        if(!packed())return view();
        if(!FarmOutings.persist(farm=>farm.pantry.splice(farm.pantry.lastIndexOf(sandwich),1)))return;
        const root=show(o.label,canvas(168,92,'The view over the Cape Fear')+
          text('You eat one half. A gull waits patiently for the other. You eat that one too.'),[leave]);
        riverWindow(root,t);
      };
      const root=show(o.label,canvas(168,92,'The view over the Cape Fear')+
        text('A sailboat slides past the pilings.'),[
          packed()?['Eat your grilled cheese',eat,'eat']:['Walk to the café',go('cafe'),'cafe'],leave]);
      riverWindow(root,t);return;
    }
    const east=o.id==='cfcc-east';
    return FarmPage.scene(o.label,east?'“Lunch today is grilled cheese. If you left a notebook at the counter, it’s still here.”':
      '“Boat timing lab meets upstairs. Bring your own pencil. We’ve got the watches.”',[
        [east?'Walk to the café':'Walk to class',go(east?'cafe':'class'),'walk'],leave]);
  }
  function riverWindow(root,t){
    animate(root,(_,n,d)=>{
      const a=FarmPlacesArt.kit(d.canvas),{r,e,f,line,box}=a;
      sky(a,t,43);
      for(let x=0;x<175;x+=6){
        const y=36+noise(x,9)%7;
        e(x,y,8,7,t.night?'#1f3750':'#347269');e(x-2,y-1,7,4,t.night?'#294e57':'#6fa659');
      }
      r(0,43,168,49,t.night?'#1e4263':'#448ba0');
      for(let j=0;j<37;j++)r((j*31+n/4)%168,48+j*17%42,3+j%6,1,j%3?teal:foam);
      const x=(n%160)-10,y=65+Math.round(Math.sin(n*.1));
      f([[x,y],[x+36,y],[x+27,y+6],[x+5,y+6]],ink);line(x+15,y,x+15,y-31,bark);
      f([[x+13,y-29],[x+13,y-2],[x,y-2]],cream);f([[x+17,y-24],[x+17,y-2],[x+34,y-2]],red);
      for(const u of [24,144]){
        box(u-3,62,7,30,brown,ink,stone);e(u,62,4,2,cream);r(u-3,68,7,4,sun);
      }
    },matchMedia('(prefers-reduced-motion: reduce)').matches?0:100);
  }

  const residents=[
    ['Pearl','Female',54,'cotton','There’s a shop in the old warehouses that sells tiny tin birds. You can hear them halfway up the stairs.'],
    ['Wes','Male',29,'market','Look for the blue corner on the quilt. That piece used to be my good shirt.'],
    ['Rae','Female',66,'thalian','City Hall and a theater under one roof. Sometimes I wonder which side gets more applause.'],
    ['Theo','Male',34,'books','Somebody’s been leaving pressed flowers between the pages of every book about the river.'],
    ['Kit','Female',24,'cafe','There’s room on the deck. I’ll bring you a glass of tea.'],
    ['Leon','Male',63,'ship','See the four little flags on the ship? They spell out her call sign.'],
    ['Parker','Female',32,'cruise','Come down to the dock. My favorite part of the trip is when all the buildings turn gold.'],
    ['Eli','Male',17,'scope','I got the binoculars to focus on a pelican. He’s got a better view than we do.']
  ];
  function locals(id,t,local){
    if(id==='cfcc')return [];
    const adults=FarmWilmingtonAdults.locals(id,t,local);
    if(id==='food-gi')return adults;
    const first=id===walk?4:0;
    return residents.slice(first,first+4).map(([name,sex,age,visit,line],i)=>({
      ...local('cape-fear-'+visit,name,age,sex,first+i,{hair:sex==='Female'?[9,8,20,9][i]:[7,3,7,2][i],
        shirtColor:[red,teal,blue,brown][i],hat:i===3?2:0,hatColor:blue,glasses:age>55?1:0,
        skin:['#8c5039','#e9ad75','#ca875d','#f4bd86'][i]}),downtown:true,visit,line
    })).concat(FarmWilmingtonMusic.locals(id,t,local),adults,FarmWilmingtonOutings.locals(id,t,local));
  }
  function meet(p,t){
    if(p.wilmingtonAdult)return FarmWilmingtonAdults.meet(p);
    if(p.musicBand)return FarmWilmingtonMusic.meet(p);
    const item=[...street,...river].find(s=>s[0]===p.visit);
    return show(p.name,'<div class="life-speaker">'+avatar(p,'life-portrait')+'<div><b>'+esc(p.name)+'</b>'+text(p.line)+'</div></div>',
      [[item[1],()=>use({id:item[0],label:item[1]},t),'look'],leave],'talk');
  }
  function sky(a,t,h=112){
    const {r,e,fade,w}=a;
    const dusk=t.minutes>=1020&&t.minutes<1200;
    fade(0,h,t.night?['#172342','#233460','#364d79','#5b638a','#b5748b']:
      dusk?['#735d98','#bd7296','#f68b74','#fcb375','#ffdb82']:['#50a7da','#62b9df','#79cde1','#a2e0db','#ffe1ac']);
    if(t.night){
      for(let k=0;k<w/3;k++)r(noise(k,6)%w,noise(k,4)%h,1,1,cream);
      e(w-129,29,10,10,cream);e(w-125,27,9,9,'#243562');
    }else{
      const y=dusk?78:30;
      e(w-129,y,26,26,'#fffbd740');e(w-129,y,19,19,'#fff8cc4a');e(w-129,y,15,15,cream);
      for(let x=0;x<w;x+=87){
        const v=12+noise(x,7)%39;
        e(x,v,35,2,'#ffe8ce');e(x+5,v-4,20,5,'#fff9df');e(x-10,v-2,12,5,'#fff9df');
      }
    }
  }
  function oak(a,x,y){
    const {r,e,line}=a;
    a.box(x-4,y-50,9,49,brown,ink,'#ca8051');
    for(let i=0;i<6;i++){
      const u=x+(i%2?1:-1)*(8+Math.floor(i/2)*8),v=y-54+Math.round(Math.sin(i)*9);
      line(x-1,y-29,u,v,bark,4);
      e(u,v,16,14,'#154a42');e(u-1,v-4,16,13,green);e(u-3,v-9,13,9,'#629743');
      for(let j=0;j<10;j++)r(u-13+noise(i,j)%22,v-17+noise(j,u)%12,3,2,lime);
      for(let j=0;j<3;j++)r(u-10+j*6,v+7,1,8+noise(i,j)%13,'#a4c498');
    }
    a.flowers(x-13,y,7);
  }
  function brick(a,x,y,w,h){
    const {r,box}=a;
    box(x,y,w,h,bark,ink,clay);
    for(let v=y+2;v<y+h-4;v+=4)for(let u=x+2+(v%8?4:0);u<x+w-6;u+=8){
      r(u,v,7,3,[brown,'#ac5540','#c46448'][noise(u,v)%3]);
      if(noise(u,v)%7===0)r(u,v,6,1,'#f5935b');
    }
  }
  function pane(a,x,y,w,h,t){
    const {r,e,box}=a;
    const color=t.night?sun:'#5a94a1';
    e(x,y,Math.floor(w/2),6,ink);e(x,y,Math.floor(w/2)-2,4,color);
    box(x-w/2,y,w,h,color,ink);r(x-1,y-4,2,h+4,cream);r(x-w/2+1,y+7,w-2,2,cream);
    r(x-w/2+3,y+2,2,h-4,'#ffe7b161');box(x-w/2-2,y+h,w+4,4,cream,bark,sun);
  }
  function shop(a,x,w,y,name,t,trim){
    const {r,box,line}=a;
    brick(a,x-w/2,y,w,149-y);
    box(x-w/2-3,y-5,w+6,9,trim,ink,cream);
    for(let u=x-w/2;u<x+w/2-5;u+=8)r(u,y+4,5,5,stone);
    for(let j=0;j<4;j++)pane(a,x-.375*w+j*w/4,y+19,16,22,t);
    box(x-w/2+3,92,w-6,57,trim,ink,cream);
    for(let s of [-1,1]){
      box(x+s*31-17,102,34,34,t.night?sun:'#447886',ink,cream);
      for(let j=0;j<3;j++){
        const u=x+s*31+j*10-10;
        r(u-3,119-j*4,7,20,'#89513f');r(u-1,115-j*4,3,5,cream);
      }
      line(x+s*31-11,107,x+s*31,130,'#bce4ca',2);
      box(x+s*31-18,132,37,5,cream,ink);
      a.flowers(x+s*31-14,145,8);
    }
    box(x-12,101,24,48,bark,ink,cream);box(x-9,108,18,24,t.night?sun:blue,ink,foam);
    box(x-8,135,16,10,brown);r(x+7,132,2,3,sun);
    for(let j=0;j<12;j++){
      const u=x-54+9*j;
      r(u,92,9,13,j%2?cream:trim);a.e(u+4,103,4,3,j%2?cream:trim);
    }
    box(x-w/2,78,w,17,trim,ink,sun);a.text(x,84,name);
    box(x-16,147,32,5,stone,ink,cream);
  }
  function hall(a,x,t){
    const {box,r,f,line}=a;
    box(x-77,57,154,89,'#f1bf81',bark,cream);
    for(let j=0;j<8;j++)pane(a,x-63+j*18,80,14,45,t);
    box(x-17,101,34,45,brown,bark,cream);
    for(let j=-1;j<=1;j++)box(x-4+j*10,110,9,23,t.night?sun:blue,bark);
    for(const u of [-65,-43,-22,22,43,65]){
      box(x+u-5,62,10,79,cream,bark,'#fff5d1');
      r(x+u-2,65,2,73,'#fffbea');r(x+u+2,65,2,73,'#d9a36b');
      for(const y of [64,132])box(x+u-7,y,14,6,cream,bark);
    }
    f([[x-87,54],[x,15],[x+87,54]],bark);
    f([[x-83,54],[x,18],[x+83,54]],cream);
    f([[x-68,52],[x,24],[x+68,52]],'#d69260');
    a.e(x,41,10,9,bark);a.e(x,41,8,7,cream);a.e(x,41,6,5,teal);
    line(x-3,41,x+3,41,cream);line(x,37,x,45,cream);
    box(x-83,52,166,13,cream,bark,'#fffbe2');
    a.text(x,56,'THALIAN HALL',bark);
    for(let j=0;j<3;j++)box(x-71-j*4,139+4*j,142+8*j,5,stone,bark,cream);
  }
  function oldTown(a,t){
    sky(a,t,155);
    const {r,box,w,h}=a;
    r(0,145,w,h-145,'#bf8a72');
    for(let y=151;y<h;y+=6)for(let x=-(y%12);x<w;x+=15){
      const shade=['#d39b79','#dca586','#dfa785','#efb786'][noise(x,y)%4];
      r(x,y,14,5,shade);r(x+1,y,10,1,'#f4c995');
    }
    for(const y of [189,232])box(0,y,w,6,'#d7c399',brown,cream);
    shop(a,101,144,33,'THE COTTON EXCHANGE',t,teal);
    shop(a,241,112,43,'MARKET STREET',t,red);
    hall(a,382,t);
    shop(a,542,128,29,'OLD TOWN BOOKS',t,green);
    for(const x of [15,177,296,468,617])oak(a,x,157);
    for(const [x,label,col] of [[101,'THE COTTON EXCHANGE',teal],[241,'MARKET STREET',red],[542,'OLD TOWN BOOKS',green]])a.sign(x,79,label,col);
    for(const x of [70,212,322,443,526]){
      a.stamp('planter',x,270);
      const u=x+31;
      box(u-2,215,5,54,teal,ink,cream);box(u-6,257,13,12,green);
      box(u-8,205,17,21,t.night?sun:cream);r(u-1,206,2,18,brown);box(u-10,201,21,6,teal);r(u-2,198,4,4,ink);
    }
    a.sign(29,176,'RIVERWALK',teal);a.sign(w-30,176,'FOOD ROW',teal);
    a.sign(166,247,'CFCC',teal);a.f([[159,263],[173,263],[166,271]],cream);
    for(let j=0;j<3;j++)for(const s of [-1,1]){
      const u=w/2+s*(w/2-33+j*8);
      a.line(u,207,u+5*s,212,brown,2);a.line(u+5*s,212,u,217,brown,2);
    }
    if(t.night)r(0,0,w,h,'#1e225444');
    return (p,n)=>{
      for(let j=0;j<5;j++){
        const x=91+j*127,y=243+Math.sin(n*2+j)*4;
        p.ellipse(x+Math.sin(n+j)*4,y,2,1,j%2?cream:sun);
      }
    };
  }
  function battleship(a,t){
    const {box,r,e,f,line}=a;
    const hull='#576781',steel='#889cad',mist='#c2d3d2',salt='#f2f0d8',deep='#263752',navy='#375475';
    // Rigging is the farthest plane. Leave the sky visible through the spars.
    for(const [x,y,u,v] of [[165,98,277,26],[211,99,281,27],[277,26,343,44],[278,35,372,71],[344,44,467,100],[344,54,480,91],[278,40,276,96]])
      line(x,y,u,v,'#263c5985');
    for(const x of [311,365]){
      box(x-9,52,19,40,hull,deep,mist);r(x-7,55,6,32,steel);r(x-6,54,2,32,mist);
      box(x-11,49,23,7,deep,ink,steel);
      for(let j=0;j<5;j++)r(x-9+j*4,51,2,4,ink);
      box(x-12,71,24,6,steel,ink,salt);
    }
    for(const x of [278,343]){
      const y=x===278?8:32;
      line(x-11,80,x,y+19,deep,2);line(x+12,80,x,y+19,deep,2);
      r(x-1,y,3,72-y,deep);r(x,y+2,1,72-y,steel);
      for(let j=-1;j<=1;j++){r(x+3*j,y+7,1,4,deep);r(x+3*j,y+12,1,4,deep);}
      box(x-7,y+8,15,5,steel,deep,mist);
      for(let j=0;j<2;j++){
        const u=11+5*j,v=y+16+9*j;
        box(x-u,v,2*u,3,hull,deep);
        line(x-u,v,x,v+6,deep);line(x+u,v,x,v+6,deep);
      }
    }
    // Signal hoist, N I B K.
    for(let i=0;i<4;i++){
      const x=295,y=30+i*8;
      r(x,y,8,6,[blue,sun,red,blue][i]);
      if(i===0)for(let j=0;j<12;j++)if((j+Math.floor(j/4))%2)r(x+j%4*2,y+Math.floor(j/4)*2,2,2,salt);
      if(i===1)e(x+4,y+3,2,2,ink);
      if(i===3)r(x,y,4,6,sun);
    }
    for(const [x,y,w,h] of [[249,88,150,16],[257,78,129,11],[262,69,35,12],[265,59,29,13],[268,49,21,11],[271,43,15,8],[334,69,20,11]]){
      box(x,y,w,h,steel,deep,mist);r(x+1,y+1,Math.floor(w*.28),h-2,mist);
      r(x+w-5,y+1,4,h-2,hull);box(x-2,y-2,w+4,4,navy,deep,salt);
      for(let j=3;j<w-6;j+=5)r(x+j,y+3,3,3,t.night&&j%2?sun:deep);
    }
    for(const x of [270,296,322,350,373]){
      const y=x===296||x===350?74:86;
      box(x-8,y,17,13,hull,deep,mist);r(x-6,y+1,6,10,mist);
      const dx=x<322?-1:1;
      line(x+dx*3,y+3,x+dx*14,y-6,deep,2);line(x+dx*5,y+4,x+dx*16,y-5,hull,2);
      r(x-10,y+12,21,3,deep);
    }
    function turret(x,y,s){
      box(x-14,y-4,28,8,steel,deep,mist);
      for(let j=0;j<3;j++){
        const u=x+s*(35+4*j),v=y-15-3*j;
        line(x,y-7,u,v,deep,3);line(x,y-8,u,v,steel);r(u,v,3,3,deep);
      }
      f([[x-16,y-3],[x-12,y-14],[x+11,y-14],[x+16,y-4]],deep);
      f([[x-14,y-4],[x-11,y-13],[x+10,y-13],[x+14,y-4]],steel);
      f([[x-14,y-4],[x-11,y-13],[x-5,y-13],[x-6,y-4]],mist);
      r(x-10,y-13,20,1,salt);r(x+5,y-10,4,4,hull);r(x-16,y-4,32,2,deep);
    }
    box(230,93,39,13,hull,deep,mist);
    turret(216,100,-1);turret(245,91,-1);turret(403,101,1);
    // Floatplane, crane and stern ensign.
    line(466,102,472,81,deep,2);line(472,81,450,98,hull);line(469,90,450,98,deep);
    r(437,99,26,2,hull);r(448,91,2,9,deep);r(436,90,24,3,navy);
    r(441,88,12,3,mist);r(451,86,4,4,steel);r(455,85,3,6,deep);r(442,94,13,3,mist);
    r(476,77,1,28,deep);for(let j=0;j<9;j++)r(477,78+j,16,1,j%2?salt:red);
    r(477,78,7,5,blue);r(479,79,1,1,cream);r(481,81,1,1,cream);
    r(162,82,1,20,deep);r(163,83,10,6,navy);
    for(let x=164;x<478;x+=6)r(x,98,1,7,deep);
    line(161,97,478,99,deep);
    // North Carolina's broadside with interlocking light and dark shapes.
    f([[151,96],[201,101],[337,101],[349,104],[481,104],[475,116],[446,123],[173,123]],deep);
    f([[154,98],[199,102],[335,102],[348,105],[478,105],[473,114],[446,120],[174,120]],steel);
    f([[174,101],[240,102],[254,118],[208,112],[184,119]],navy);
    f([[250,102],[282,102],[307,120],[277,120]],mist);
    f([[314,102],[335,102],[354,105],[340,115],[383,120],[302,120]],navy);
    f([[387,105],[422,105],[391,120],[367,120]],mist);
    f([[423,105],[464,105],[447,119],[399,120]],deep);
    line(165,102,204,105,mist);line(174,119,446,119,deep);r(176,121,270,1,'#ab5542');
    a.text(186,105,'55',salt,2);
    for(let x=225;x<440;x+=10)r(x,106,2,1,deep);
    for(const x of [167,251,331,430,473])r(x,103,3,2,mist);
  }
  function waves(a,t){
    const {r,w,e}=a;
    for(let x=0;x<w;x+=6){
      const y=77+noise(x,2)%24;
      r(x,y,7,113-y,green);e(x,y,8,6,'#3d7457');e(x-1,y-3,5,4,'#659859');
    }
    a.fade(111,193,t.night?['#414475','#26375e','#283257']:['#457e92','#43919e','#499d9a','#66b4a4']);
    for(let j=0;j<370;j++){
      const x=noise(j,1)%w,y=112+noise(87,j)%61;
      r(x,y,3+noise(3,j)%12,1,['#20305540','#ffedb878','#bdddc076'][j%3]);
    }
    for(let i=0;i<16;i++){
      const u=174+i*4+noise(3,i)%24;
      r(u,123+i,450-u-i*5,1,'#1d305b5a');
    }
    battleship(a,t);
  }
  function motion(p,n){
    const {rect:r,ellipse:e,poly:f}=p;
    for(let j=0;j<42;j++){
      const v=(Math.floor(n*5)+j)%12;
      r(144+noise(j,6)%380+Math.sin(n+j)*6,125+noise(j,1)%35,1+Math.abs(6-v),1,j%3?'#d6eee587':'#192c5c7d');
    }
    const x=130+(n*13)%390,y=157+Math.round(Math.sin(n*3));
    r(x-34,y+2,58,1,foam);
    f([[x-18,y-4],[x+20,y-4],[x+14,y+1],[x-15,y+1]],ink);
    r(x-15,y-3,30,2,cream);r(x-11,y-12,22,8,cream);r(x-13,y-13,26,2,red);
    for(let j=0;j<4;j++)r(x-9+j*5,y-10,4,4,teal);
    for(let j=0;j<5;j++){
      const u=69+Math.sin(n*.36+j)*39+j*48,v=23+Math.sin(n*.6+j)*13;
      const f=Math.round(Math.sin(n*4+j));
      r(u,v,2,1,ink);r(u+2,v+f,3,1,ink);r(u-3,v+f,3,1,ink);
    }
  }
  function boardwalk(a,t){
    const {box,r,e,w,h}=a;
    sky(a,t);waves(a,t);a.plank(0,178,w,h-178,['#965c4a','#ca825c','#e6a973']);
    r(0,164,w,3,bark);r(0,175,w,2,bark);
    for(let x=0;x<w;x+=28){
      box(x-3,160,8,24,stone,bark,cream);box(x-4,158,10,5,brown,bark,cream);
    }
    // Café, ticket shelter and binoculars stand on the near bank.
    box(7,105,124,73,teal,ink,cream);
    for(let j=0;j<7;j++)pane(a,21+16*j,126,14,32,t);
    box(9,153,119,14,brown,ink,cream);
    for(let j=0;j<6;j++){r(16+18*j,149,8,5,cream);e(24+18*j,151,2,2,sun);}
    for(let j=0;j<12;j++){r(4+11*j,101,11,17,j%2?cream:red);e(9+j*11,117,5,4,j%2?cream:red);}
    box(16,84,105,20,teal,ink,sun);a.text(68,89,'CAFE',cream,2);
    box(526,127,91,52,blue,ink,cream);box(533,136,76,27,teal,ink,sun);
    a.f([[514,134],[534,114],[605,114],[625,134]],bark);box(515,130,109,5,red,ink,cream);
    a.sign(570,117,'RIVER CRUISES',teal);
    for(let j=0;j<3;j++){box(540+23*j,141,18,18,cream);r(543+23*j,144,12,3,red);}
    for(const x of [528,606]){e(x,166,10,10,red);e(x,166,6,6,blue);r(x-2,156,5,4,cream);r(x-2,172,5,4,cream);}
    e(203,225,12,4,'#7c4530');box(195,219,16,7,teal);box(200,200,6,22,blue);
    box(193,192,21,13,'#527a86',ink,cream);
    for(let j of [-5,5]){e(203+j,197,5,5,ink);e(203+j,197,3,3,foam);}
    for(const x of [24,126,426,563]){
      a.stamp('planter',x,269);a.flowers(x-12,257,6);
    }
    a.sign(320,250,'DOWNTOWN',teal);a.f([[314,265],[327,265],[320,272]],cream);
    if(t.night)r(0,0,w,h,'#1213404f');
    return motion;
  }
  const visits={
    cotton:['The old warehouses open into a courtyard full of little shops. A brass bird hangs from a string in one window.','Pull the string','Two tin wings go up. The bird whistles and a real one answers from the gutter.'],
    market:['Market Street is full of color this morning. A patchwork quilt hangs on the line.','Find the blue corner','There it is. Someone left the pocket on.'],
    thalian:['Since 1858, this building has been both City Hall and a theater. A tiny red curtain hangs in the lobby.','Raise the curtain','A ship sails across a painted river. Two little cardboard clouds drift by on strings.'],
    books:['A secondhand book about the Cape Fear falls open at a dog-eared page.','Look inside','A pressed flower slips into your lap. You tuck it back a few pages farther on.'],
    cafe:['Ice clinks in a tall glass. Kit points out a shady table by the rail.','Sit for a sweet tea','A fishing boat passes. By the time the wake reaches you there’s nothing left in your glass but lemon and ice.'],
    scope:['The coin slot is taped over. A note says “Enjoy the view.”','Focus on a pelican','He folds his wings, turns sideways and stares back.'],
    cruise:['The next little boat is ready to leave the Riverwalk.','Take the sunset cruise','The rooftops turn gold. Around the bend a porch light is already on.']
  };
  function closeup(key,t,done,root){
    const scenic=key==='cruise'||key==='scope';
    const a=FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width:640,height:185}));
    if(scenic){
      const when=done&&key==='cruise'?{...t,minutes:1095,night:false}:t;
      sky(a,when);waves(a,when);
    }
    animate(root,(_,n,d)=>{
      const a2=FarmPlacesArt.kit(d.canvas),{r,e,f,box,line}=a2;
      const p=FarmArt.brush(d);
      if(scenic){
        const x=key==='cruise'?(done?200+Math.sin(n*.05)*165:180):360;
        d.drawImage(a.d.canvas,x,25,245,143,0,0,168,92);
        d.save();d.scale(.686,.643);d.translate(-x,-25);motion(p,n*.11);d.restore();
        if(key==='scope'&&done){
          r(0,82,168,10,brown);box(57,70,46,21,stone,ink,cream);
          e(82,59,21,14,ink);e(81,57,20,14,cream);e(75,58,16,10,'#91acc0');
          e(91,40,9,19,cream);e(94,25,12,12,cream);e(98,24,3,3,ink);
          f([[98,27],[139,29],[104,43]],'#f48a48');r(98,29,39,2,bark);
        }
      }else if(key==='thalian'){
        a2.fade(0,92,['#192141','#426483','#689999']);r(0,70,168,22,teal);
        const x=done?Math.floor(n*2)%223-28:80;
        f([[x-24,65],[x+25,65],[x+14,73],[x-18,73]],brown);r(x,27,2,41,ink);
        f([[x-1,27],[x-22,61],[x-1,61]],cream);
        for(let j of [41,118]){r(j,0,1,18,bark);e(j,17+Math.sin(n*.3),17,4,cream);}
        for(let j=0;j<2;j++)for(let u=0;u<(done?16:84);u+=6)r(j?162-u:u,0,6,92,u%12?red:bark);
        r(0,1,168,7,sun);r(0,83,168,9,brown);
      }else{
        a2.plank(0,0,168,92);
        if(key==='books'){
          box(17,10,134,72,bark);for(let u of [22,85]){
            box(u,12,60,63,cream,brown);
            for(let j=0;j<10;j++)r(u+5,18+j*5,40+noise(u,j)%12,1,stone);
          }
          if(done){line(94,65,111,33,green,2);e(107,35,6,5,red);e(115,36,6,5,red);e(111,31,5,6,red);e(111,35,3,3,sun);}
        }
        if(key==='market'){
          for(let j=0;j<5;j++)for(let k=0;k<8;k++)box(11+k*18,8+j*15,19,16,[stone,red,sun,green][(j+k)%4],cream);
          box(11,8,19,16,blue,cream);if(done){box(14,13,13,8,teal,cream);r(18,9,5,10,foam);}
        }
        if(key==='cotton'){
          const y=47+Math.sin(n*.4)*(done?3:0);
          r(84,0,2,42,ink);e(84,y,21,12,bark);e(84,y-1,20,11,sun);e(103,y-9,10,10,sun);
          e(106,y-12,2,2,ink);f([[111,y-12],[124,y-9],[111,y-7]],red);
          f([[74,y],[49,y-(done?23:3)],[84,y-6]],red);f([[93,y],[67,y-(done?32:8)],[78,y+7]],teal);
          r(84,y+10,1,25,bark);e(84,y+33,3,4,sun);
        }
        if(key==='cafe'){
          box(64,14,42,66,foam,ink,cream);r(68,done?66:27,34,done?10:49,'#bc5c2c');
          for(let j=0;j<4;j++)box(70+14*(j%2),done?55+j*3:25+j*3,11,12,cream,foam);
          line(84,55,109,6,red,3);e(66,19,12,12,sun);e(66,19,9,9,cream);
        }
      }
    },matchMedia('(prefers-reduced-motion: reduce)').matches||!scenic&&!['thalian','cotton'].includes(key)?0:115);
  }
  function tour(t,i=0){
    const frames=[
      [145,0,342,161,'Battleship North Carolina','From the Riverwalk you can see the museum ship across the Cape Fear River.'],
      [149,69,126,58,'The bow','Look for the big white 55 near the bow. That’s the ship’s hull number.'],
      [238,11,116,58,'The signal flags','Four flags overhead spell N I B K, the ship’s call sign.'],
      [391,68,104,53,'The stern','A little floatplane waits on the aft deck. Behind it, a flag catches the breeze.']
    ];
    const [x,y,w,h,title,copy]=frames[i];
    const root=show(title,canvas(186,94,title)+text(copy),[
      [i===3?'Back to the whole ship':'Look closer · '+frames[i+1][4],()=>tour(t,(i+1)%4),'next'],
      i>0&&['Previous view',()=>tour(t,i-1),'prev'],leave]);
    const a=FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width:640,height:184}));
    sky(a,t);waves(a,t);
    animate(root,(_,n,d)=>{
      d.imageSmoothingEnabled=false;d.drawImage(a.d.canvas,x,y,w,h,0,0,186,94);
      if(!i){d.save();d.scale(186/w,94/h);d.translate(-x,-y);motion(FarmArt.brush(d),n*.12);d.restore();}
    },i||matchMedia('(prefers-reduced-motion: reduce)').matches?0:110);
  }
  function use(o,t,done=false){
    if(o.wilmingtonAdult)return FarmWilmingtonAdults.use(o,t);
    if(o.cfcc)return campusVisit(o,t);
    if(o.id==='ship')return tour(t);
    const [intro,action,end]=visits[o.id];
    const root=show(o.label,canvas(168,92,o.label)+text(done?end:intro),[
      !done&&[action,()=>use(o,t,true),'try'],leave]);
    closeup(o.id,t,done,root);
  }
  return {has,make,locals,meet,use};
})();
