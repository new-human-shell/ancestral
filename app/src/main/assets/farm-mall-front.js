/* Wilmington, outside the food court. The broad tiled walkway runs all
   the way from the crossing to the glass doors, even on a busy afternoon. */
'use strict';
window.FarmMallFront=(()=>{
  const {show,text,canvas,animate,get,set}=FarmPage;
  const w=400,h=268,mid=200;
  const ink='#302236',plum='#5c3240',brick='#b6553f',clay='#e48859',sun='#ffca64',
    cream='#fff2cd',stone='#edc498',sand='#cc8f68',cocoa='#8f4941',teal='#297276',
    pine='#154d50',sea='#4ebec6',foam='#bbf3e2',sky='#93d8f5',blue='#345777',rose='#df4462';
  const noise=(x,y)=>FarmArt.noise(x,y);
  const aKit=(width,height)=>FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width,height}));
  const leave=['Step away',()=>closeModal(),'leave'];

  function brickwork(a,x,y,width,height){
    const {r,box}=a;
    box(x,y,width,height,brick,plum,clay);
    for(let i=1;i<height-2;i+=4){
      r(x+1,y+i,width-2,1,cocoa);
      for(let j=1+(i%8<4?5:0);j<width-10;j+=11){
        const q=noise(x+j,y+i);
        r(x+j,y+i,1,4,cocoa);
        if(q%5<3)r(x+j+1,y+i+1,10,1,[clay,'#db6b4c','#ce5c45'][q%3]);
        if(q%11===1)r(x+j+1,y+i+2,10,2,'#93403c');
      }
    }
  }
  function arch(a,t){
    const {r,e,line,box}=a;
    // A red brick arch, pale stone voussoirs and a fan of reflected sky.
    for(const [radius,c] of [[59,ink],[58,stone],[56,cream],[55,brick],[50,plum],[48,stone],[46,ink],[45,t.night?'#204069':'#4c91ac']])
      e(mid,76,radius,radius,c);
    for(let j=0;j<23;j++){
      const q=(j+1)*Math.PI/24,s=Math.sin(q),c=Math.cos(q);
      line(mid+50*c,76-50*s,mid+55*c,76-55*s,cocoa);
      if(j%2===1)line(mid,76,mid+46*c,76-46*s,ink,2);
    }
    for(let i=-40;i<=40;i++){
      const y=76-Math.sqrt(45**2-i*i);
      r(mid+i,y,1,2,i>0?'#487f9b':'#79bdc8');
    }
    for(let y=37;y<=57;y+=9){
      const half=Math.floor(Math.sqrt(45**2-(76-y)**2));
      r(mid-half,y,2*half,2,ink);r(mid-half,y,2*half,1,'#9fb8b4');
    }
    r(199,31,3,32,cream);box(195,18,11,10,stone,plum,cream);
    r(197,24,7,3,cream);r(199,18,3,8,sand);
  }
  function entrance(a,t){
    const {r,box,e,f,line,text}=a;
    brickwork(a,111,50,178,96);
    arch(a,t);
    // A glazed wall behind the pillars and an inset, lit porch.
    box(135,77,131,67,plum,ink,cream);
    for(let j=0;j<10;j++){
      const x=136+13*j;
      box(x,84,13,58,t.night?'#bf7148':'#3f748e',ink);
      r(x+1,85,11,8,t.night?sun:sky);r(x+1,93,11,1,pine);
      r(x+4,100+j%3*4,4,31,t.night?stone:teal);
      r(x+1,134,11,7,'#243755');r(x+1,85,1,50,'#fffbe274');
      if(j%3===0)f([[x+2,94],[x+11,94],[x+6,111],[x+2,111]],'#fffbe238');
    }
    for(const x of [130,270]){
      box(x-12,64,25,83,stone,plum,cream);
      r(x-10,78,3,60,cream);r(x+5,79,6,61,sand);
      for(let i=84;i<142;i+=9)r(x-11,i,23,1,sand);
      box(x-14,134,29,13,sand,plum,cream);r(x-12,137,24,7,stone);
      r(x-2,92,5,25,plum);
      box(x-5,94,11,17,cream,ink,sun);
      r(x-3,96,7,13,t.night?sun:stone);r(x,96,1,13,cream);
      if(t.night)e(x,103,15,20,'#fff09042');
    }
    // A deep teal steel canopy, little recessed bulbs and an enamel band.
    f([[119,78],[281,78],[291,91],[109,91]],pine);
    for(let j=0;j<=17;j++)line(120+9.3*j,79,111+10.5*j,90,teal,2);
    box(106,89,189,6,teal,ink,'#77d1cd');
    for(let i=115;i<292;i+=10)r(i,94,3,2,t.night?cream:sun);
    box(108,52,185,30,sand,plum,cream);
    box(111,54,179,25,pine,ink,'#42978e');
    box(114,57,173,19,pine,stone);
    for(const [y,c] of [[64,ink],[62,t.night?'#fff6b7':cream]])text(mid,y,'INDEPENDENCE MALL',c,2);
    box(164,95,73,10,ink,pine,sun);text(mid,98,'ARCADE',cream);
    r(167,105,66,38,ink);r(168,108,64,32,t.night?sun:sand);
    for(const x of [169,224]){
      box(x,108,8,22,plum,cocoa,rose);r(x,115,8,3,stone);
    }
    box(158,141,85,4,stone,plum,cream);
    for(let i=0;i<3;i++)box(151-4*i,145+3*i,99+8*i,4,stone,cocoa,cream);
  }
  function glass(p,n,night){
    const {rect:r,poly:f}=p;
    const open=Math.round(12*Math.max(0,Math.sin(n*1.42)-.12));
    for(const side of [-1,1]){
      for(let leaf=0;leaf<=1;leaf++){
        const x=mid+side*(leaf?22:7+open)-7;
        r(x,106,15,35,ink);r(x+1,107,13,31,night?'#56717c':'#458ca2');
        r(x+1,107,2,31,night?stone:foam);r(x+3,108,10,11,night?'#82a5a4':'#8ec9d9');
        f([[x+6,108],[x+11,108],[x+4,119],[x+3,119]],'#eefecb7d');
        r(x,126,14,2,ink);r(x+3,126,9,1,sun);r(x+3,136,10,2,teal);
      }
    }
  }
  function dress(a,x,y,col,trim){
    const {r,e,f}=a;
    r(x-3,y-19,2,16,stone);r(x+2,y-19,2,16,stone);
    r(x-5,y-3,5,2,ink);r(x+1,y-3,5,2,ink);r(x-7,y-1,15,2,cocoa);
    e(x,y-33,4,5,cream);r(x-2,y-30,5,5,stone);
    f([[x-3,y-29],[x-8,y-26],[x-9,y-20],[x-5,y-20],[x-3,y-22],[x-6,y-12],
       [x+7,y-12],[x+4,y-22],[x+6,y-20],[x+9,y-20],[x+8,y-26],[x+3,y-29]],col);
    r(x-5,y-14,11,2,trim);r(x-3,y-27,6,2,trim);r(x+2,y-23,1,8,'#fffac488');
    r(x-7,y-35,14,2,col);r(x-4,y-38,8,4,col);r(x-4,y-36,8,1,trim);
  }
  function shoe(a,x,y,col){
    const {r,f}=a;
    f([[x-9,y-10],[x-3,y-10],[x+1,y-5],[x+10,y-4],[x+11,y],[x-9,y]],col);
    r(x-9,y-1,20,2,cream);r(x-9,y+1,20,1,plum);
    r(x-8,y-8,3,3,cream);r(x-4,y-7,4,1,sun);r(x-3,y-5,5,1,cream);
  }
  function showcase(a,x,right,t){
    const {r,box,f,e}=a;
    box(x-46,78,93,61,ink,plum,stone);r(x-44,83,89,51,t.night?'#804149':'#315e75');
    for(const u of [-28,0,28]){
      f([[x+u-3,83],[x+u+3,83],[x+u+17,132],[x+u-17,132]],t.night?'#ffd46766':'#81d4ca63');
      r(x+u-3,84,6,2,cream);
    }
    if(right){
      for(const j of [-1,0,1]){
        for(let i=0;i<2;i++){
          const v=108+i*19;
          r(x+j*27-11,v,23,3,plum);r(x+j*27-11,v,23,1,stone);
          shoe(a,x+j*27,v-2,[[rose,blue,teal],[teal,clay,rose]][i][j+1]);
        }
      }
    }else{
      dress(a,x-27,131,rose,sun);dress(a,x,131,pine,foam);dress(a,x+27,131,sun,brick);
    }
    for(const u of [-41,-34,8,28])f([[x+u,84],[x+u+7,84],[x+u-4,130],[x+u-6,130]],'#fff9c92b');
    for(const u of [-42,-14,14,42]){r(x+u-1,82,3,53,ink);r(x+u-1,82,1,52,stone);}
    box(x-46,135,93,7,sand,plum,cream);
    box(x-44,66,89,17,right?blue:plum,ink,sun);
    a.text(x,72,right?'SHOES':'COASTAL',cream);
    for(let i=0;i<13;i++){
      const color=i%2?cream:right?teal:rose;
      r(x-45+7*i,79,7,9,color);e(x-42+7*i,88,3,2,color);
    }
  }
  function front(a,t){
    const {box,r,e,line}=a;
    a.horizon(76,t.night);
    for(let x=-12;x<=419;x+=18)a.stamp('tree',x,81+noise(x,2)%9,1);
    if(t.night)r(0,36,w,36,'#20214775');
    for(const x of [-4,272]){
      brickwork(a,x,62,132,82);
      box(x,56,132,7,stone,plum,cream);r(x+1,64,130,2,cocoa);
      for(let i=0;i<4;i++)r(x+7+i*32,58,1,5,sand);
    }
    r(0,140,w,95,t.night?'#846863':'#c99476');
    for(let y=142;y<=235;y+=9)for(let i=-12;i<w;i+=20){
      const x=i+(y%2)*10;
      r(x+1,y,19,8,(t.night?['#99796a','#866378','#977065']:['#ebb785','#f0c594','#f1c091'])[noise(i,y)%3]);
      if(noise(i,2*y)%6===1)r(x+3,y+4,4,1,'#7841392a');
    }
    for(const x of [154,245]){
      r(x,144,2,96,cocoa);r(x+3,144,2,96,cream);
      for(let y=146;y<240;y+=8)r(x-3,y,3,4,brick);
    }
    r(0,142,w,9,'#4c233947');
    entrance(a,t);
    showcase(a,59,false,t);showcase(a,341,true,t);
    for(const x of [107,292]){
      box(x-3,73,7,72,stone,plum,cream);
      r(x,31,2,42,ink);e(x,31,2,2,sun);
    }
    for(const x of [12,387]){
      a.stamp('tree',x,148,1);
      box(x-13,140,27,9,brick,plum,stone);
    }
    for(const x of [35,365]){
      e(x,222,34,8,'#53273973');
      box(x-31,204,63,16,cocoa,plum,stone);
      for(let i=0;i<6;i++){
        e(x-25+i*10,204,9,6,pine);e(x-25+i*10,201,8,4,i%2?'#65a043':'#8fbd57');
        for(let j=0;j<4;j++)r(x-28+i*10+j*2,197+noise(i,j)%8,2,2,[rose,sun,cream][(i+j)%3]);
      }
      r(x-2,145,5,63,ink);r(x-1,145,1,62,stone);
      box(x-6,147,13,15,t.night?sun:cream,ink,stone);
      for(const u of [-3,0,3])r(x+u,148,1,13,cocoa);
      r(x-7,147,15,2,plum);e(x,144,4,3,ink);r(x,137,1,6,ink);
      if(t.night)e(x,153,20,20,'#ffe98538');
    }
    box(0,234,w,6,stone,plum,cream);r(0,240,w,28,'#55526a');
    for(let i=0;i<5;i++)r(174+11*i,242,8,25,'#fff7c6');
    for(const x of [50,311]){
      r(x-13,248,65,3,sun);r(x-13,260,65,3,sun);
    }
    box(177,237,47,16,pine,ink,cream);a.text(mid,242,'FOOD ROW',cream);
    for(let i=0;i<4;i++)r(mid-6+i*2,256+i*2,13-i*4,2,sun);
    if(t.night){
      r(0,55,w,213,'#20194731');
      text(mid,62,'INDEPENDENCE MALL','#fff5a8',2);
      for(const x of [59,341]){
        for(let u=-28;u<=28;u+=28)e(x+u,104,13,18,'#ffca5f27');
        for(let u=-28;u<=28;u+=28)r(x+u-2,92,5,2,cream);
      }
      for(const x of [35,365])e(x,208,30,14,'#ffc58424');
      for(const x of [141,181,221,261])e(x,147,24,10,'#ffdb8423');
    }
  }
  function directory(a){
    const {r,e,box}=a;
    e(93,217,24,5,'#4d213956');
    for(const x of [85,101])box(x-2,193,5,25,teal,ink,foam);
    box(73,179,41,29,pine,ink,foam);box(76,188,35,17,cream,sand);
    a.text(93,182,'MAP');
    for(const [u,v,c] of [[81,190,rose],[98,190,blue],[85,198,teal],[98,198,clay]])r(u,v,8,5,c);
    e(93,196,2,2,brick);r(93,195,1,1,sun);
  }
  function basin(a,t){
    const {r,e,box}=a;
    e(305,212,35,12,'#552c4555');e(305,207,33,12,ink);e(305,205,32,12,cocoa);
    for(let i=-3;i<4;i++)r(305+i*8,209,1,7-Math.floor(i*i*.45),plum);
    e(305,202,33,12,sand);e(305,200,33,12,cream);
    e(305,200,30,10,pine);e(305,201,29,8,t.night?'#457a9c':sea);
    for(let i=0;i<7;i++)r(281+i*7,201+noise(i,19)%6,2,1,sun);
    e(305,201,9,4,teal);box(302,187,7,14,stone,cocoa,cream);
    e(305,189,10,4,sand);e(305,187,11,3,cream);e(305,187,9,2,sea);
  }
  function water(p,n){
    const {rect:r,ellipse:e}=p;
    for(const side of [-1,1]){
      for(let j=0;j<35;j++){
        const f=j/35,x=305+side*(6+16*f),y=187-13*f+28*f*f;
        r(x,y,2,2,(j+Math.floor(n*34))%21<7?cream:foam);
      }
      e(305+side*22,202,4,1,foam);
      for(let i=0;i<5;i++){
        const q=(n*2+i*.26)%1;
        r(305+side*(22+i-2),201-4*Math.sin(q*Math.PI),1,2,cream);
      }
      const v=175+Math.sin(n*3);
      r(305+side,v,2,187-v,foam);e(305+side*2,v,2,2,cream);
    }
  }
  function flag(p,x,n,night){
    const {rect:r}=p;
    for(let j=0;j<22;j++){
      const y=Math.round(34+Math.sin(j*.3-n*3)*j*.14);
      r(x+j,y,1,12,night?brick:rose);
      for(let i=0;i<6;i++)r(x+j,y+2*i,1,1,cream);
      if(j<10){
        r(x+j,y,1,7,blue);
        if(j%3===1)for(let v=1;v<7;v+=3)r(x+j,y+v,1,1,cream);
      }
    }
  }
  function make(t){
    const a=aKit(w,h),decor=aKit(w,h);front(a,t);
    const fountain=window.FarmMaterials?.prop('granite',305,218,{block:'fountain',w:66,h:44,size:1.6,label:'Wishing fountain'})!==false;
    directory(decor);if(fountain)basin(decor,t);
    const spawn={x:200,y:219};
    const targets=[
      {kind:'portal',id:'exit',to:'food-row',dir:'down',label:'Back to Food Row',x:200,y:253,
       hitbox:{x:167,y:232,w:67,h:35},arrival:spawn},
      {kind:'portal',id:'court',to:'food-arcade',dir:'up',label:'Enter Independence Mall',x:200,y:157,
       hitbox:{x:114,y:17,w:173,h:142},arrival:{x:200,y:181}}
    ];
    const look=(id,label,x,y,u,v,w,h)=>targets.push({kind:'look',id,mall:true,label,x,y,hitbox:{x:u,y:v,w,h}});
    look('display','The shop window',59,153,13,66,93,79);
    look('trainers','Window of sneakers',341,153,295,66,93,79);
    look('directory','Mall directory',93,226,71,177,45,42);
    if(fountain)look('fountain','Wishing fountain',305,228,272,168,65,53);
    const blocks=[
      {key:'directory',x:73,y:203,w:41,h:15},
      ...[4,334].map(x=>({key:'flowers',x,y:201,w:62,h:19}))
    ];
    if(fountain)blocks.push({key:'fountain',x:273,y:191,w:64,h:27});
    FarmWilmingtonCars.parking('mall',t,decor.d,blocks,targets);
    const seats=[{x:129,y:194,face:'left',fixed:true},
      {x:242,y:183,path:[{x:241,y:182},{x:326,y:171},{x:289,y:168}]}];
    const moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {name:'Independence Mall · Wilmington',w,h,spawn,targets,blocks,spots:{},seats,
      bounds:{x:11,y:149,w:w-22,h:110},
      paint(d,p,n,now,sprites,player){
        d.drawImage(a.d.canvas,0,0);
        if(!moving)n=0;
        const foreground=()=>{d.drawImage(decor.d.canvas,0,0);if(fountain)water(p,n);};
        if(sprites)sprites.push({y:219,draw:foreground});else foreground();
        const atDoor=player&&Math.abs(player.x-mid)<25&&player.y<181;
        glass(p,atDoor?1:n,t.night);
        for(const x of [108,293])flag(p,x,n,t.night);
        for(let i=0;i<6;i++){
          const x=135+26*i;
          p.rect(x,94,3,2,cream);
          if(t.night)p.ellipse(x+1,96,6,5,'#ffef9d37');
        }
        if(t.night){
          for(const x of [37,364])p.ellipse(x,153,11,11,'#fff5a63d');
        }else if(moving){
          const x=Math.floor((n*14)%510)-35,y=20+Math.sin(n*.9)*4;
          for(let i=0;i<2;i++){
            const u=x-i*12,v=y+i*5,dy=Math.round(Math.sin(n*6+i)*2);
            p.rect(u,v,3,1,ink);p.rect(u-2,v+dy,2,1,ink);p.rect(u+3,v+dy,2,1,ink);
          }
        }
      }};
  }
  function locals(t,local){
    return [
      {...local('mall-greeter','Jo',57,'Female',8,{hair:8,glasses:1,shirtColor:teal}),mall:true,
        line:'I told my granddaughter to meet me by the fountain. She said, “Which side?” She’s been here before.',stop:'directory'},
      {...local('mall-runner','Theo',20,'Male',4,{hair:3,shirtColor:brick}),mall:true,
        line:t.night?'I can see the shoes better after dark. In the daytime I mostly see my own face.':'I’m waiting for the red pair to go on sale. I check on them every Tuesday.',stop:'trainers'}
    ];
  }
  function meet(p,t){
    return show(p.name,'<div class="life-speaker">'+avatar(p,'life-portrait')+'<div><b>'+esc(p.name)+'</b>'+text(p.line)+'</div></div>',
      [[p.stop==='directory'?'Check the map':'Show me the shoes',()=>use({id:p.stop},t),p.stop],leave],'talk');
  }
  function use(target,t){
    const id=target.id,night=t.night;
    if(id==='wilm-car')return FarmPage.scene(target.label,target.text,[leave]);
    if(id==='directory')return FarmPage.scene('You are here',[
      'The little red dot sits between a blue fountain and a rack of summer dresses.',
      'The glass doors lead into the shopping arcade. Keep walking inside for the food court. The striped crossing leads back to Food Row.'
    ],[leave]);
    if(id==='fountain'){
      const chosen=get('mallWish','');
      const wish=(s)=>{set('mallWish',s);use(target,t);};
      const root=show('The wishing fountain',canvas(150,55,'Water falling into the tiled basin')+
        text(chosen?'Your wish for '+chosen+' is still here. The water breaks the reflection into little gold squares.':
          'A sign on the rim says, “No coins, please.” You can still close your eyes and make a wish.'),
        chosen?[['Make another wish',()=>wish(''),'clear'],leave]:
        [['A long summer',()=>wish('a long summer'),'summer'],['A full table',()=>wish('a full table'),'table'],leave]);
      animate(root,(p,n,d)=>{
        d.save();d.translate(-230,-169);
        const a=FarmPlacesArt.kit(d.canvas);a.r(230,169,150,55,night?blue:sand);
        basin(a,t);water(p,n*.1);d.restore();
      },matchMedia('(prefers-reduced-motion: reduce)').matches?0:110);
      return;
    }
    const shoes=id==='trainers',collection=shoes?'mallShoes':'mallCoat';
    const i=get(collection,0)%3,palette=shoes?[rose,blue,teal]:[rose,teal,sun];
    const root=show(shoes?'The pair in the window':'By the glass',canvas(140,52,shoes?'Sneakers on display':'A dress and matching hat')+
      text(shoes?'The shop has three colors in your size. Try a pair against your reflection.':
        'Stand very still. In the reflection you can wear the dress and the matching hat.'),
      [['Try the next color',()=>{set(collection,(i+1)%3);use(target,t);},'switch'],leave]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.r(0,0,140,52,night?plum:blue);
    for(let j=0;j<3;j++){
      const x=28+j*42;
      a.box(x-19,3,39,46,j===i?pine:ink,j===i?sun:teal);
      if(shoes){shoe(a,x-3,25,palette[j]);shoe(a,x+3,35,palette[j]);}
      else dress(a,x,44,palette[j],cream);
    }
  }
  return {make,locals,meet,use};
})();
