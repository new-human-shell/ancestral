/* A fictional North County street. The Youngs' house and the nearby loop
   share a trailhead, never a street address or a device location. */
'use strict';
window.FarmCarlsbad=(()=>{
  const street='carlsbad-street',home='carlsbad-home',patio='carlsbad-patio',trails='carlsbad-trails';
  const names={[street]:'Carlsbad · Young house',[home]:'The Youngs · Carlsbad',
    [patio]:'The Youngs · Back patio',[trails]:'Carlsbad · Sage Loop'};
  const ink='#38263b',navy='#283548',teal='#236462',pool='#50b5b9',sea='#96e2cf',paper='#fff8db',
    straw='#ffda82',ochre='#dfa04d',sand='#daa272',cream='#ffe8bf',earth='#945037',wood='#713a32',
    clay='#c34e32',wine='#842f34',brick='#f37f41',lime='#b9cf54',pine='#255543',red='#c83b50',
    orange='#ffad26',avocado='#6a9b47',shadow='#50324347',sage='#739874',n=FarmArt.noise;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const board=(width,height)=>FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width,height}));
  const visit=()=>FarmPage.get('atYoungs',{});
  const save=patch=>FarmPage.set('atYoungs',{...visit(),...patch});

  // A strip of ocean below a marine layer and overlapping low sandstone ridges.
  function coast(a,t){
    const {r,e,w,fade,f}=a,low=!t.night&&(t.minutes>=1000||t.minutes<450);
    fade(0,49,t.night?['#202246','#2d3661','#425184','#73679b','#af7f9b']:
      low?['#578cc7','#84a2d2','#eda693','#ffc188','#fff1ae']:['#4b9ed4','#67bde7','#89d4ea','#ade2e8','#ffedbd']);
    const sun=Math.round(.22*w),y=low?36:20;
    if(t.night){
      for(let i=0;i<65;i++)r(n(i,8)%w,n(i,19)%44,1,1,i%3?cream:'#cab4e4');
    }else for(let i=0;i<9;i++){
      const x=n(i,47)%w,v=10+n(i,73)%31;
      for(let j=0;j<5;j++)e(x+j*7,v-j%3,8+j,2+j%3,'#fff8df93');
      r(x-17,v+4,42,1,'#ffffd68c');
    }
    for(const radius of [22,16,13])e(sun,y,radius,radius,'#fff8b929');
    e(sun,y,10,10,paper);
    if(t.night)e(sun+4,y-3,8,8,'#40497b');
    fade(49,89,t.night?['#634f7a','#344774','#263958']:low?['#e59b89','#8a90a5','#559db6']:['#4588b0','#47a8bd','#61c3c0']);
    for(let i=0;i<170;i++)r(n(i,9)%w,49+n(i,2)%30,2+i%9,1,i%2?'#1b506c48':'#fffbe254');
    for(let i=0;i<25;i++)r(sun-8+n(i,3)%17,49+i,3+n(5,i)%8,1,i%3?cream:orange);
    for(const x of [sun+34,sun+65]){
      const b=x===sun+34?62:56;
      f([[x,b-9],[x,b-1],[x-5,b-1]],paper);r(x-5,b,8,1,wood);r(x-3,b+1,5,1,navy);
    }
    for(let j=0;j<3;j++){
      const edge=x=>Math.round(69+12*j+10*Math.cos(x*.018+j*.83)+5*Math.sin(x*.039-j));
      const colors=t.night?['#585374','#464968','#293e56']:['#8aada0','#b7b667','#dfb654'];
      for(let x=0;x<w;x++){
        const b=edge(x);
        r(x,b,1,120-b,colors[j]);
        const slope=edge(x+16)-b;
        if(slope>0)r(x,b+1,1,Math.min(120-b,slope*2+n(x,j)%4),'#65384232');
        if(n(x,j)%5===0)r(x,b+2+n(x,18)%5,4,1,'#fffad346');
        if(n(x,j)%17===0)e(x,b,4,2,t.night?navy:j?'#738551':'#618d82');
      }
    }
  }
  function breeze(p,c,w){
    const r=p.rect;
    for(let i=0;i<14;i++){
      const x=Math.round(w*.22)+n(6,i)%100-49,y=50+n(9,i)%8;
      if(Math.sin(i+c*2)>.25)r(x+2*Math.cos(c+i),y,2+i%4,1,paper);
    }
    for(let i=0;i<3;i++){
      const x=w+18-(c*8+i*11)%(w+42),y=20+Math.cos(c+i)*3+i*5,lift=Math.round(Math.sin(c*4+i));
      r(x-3,y+lift,2,1,navy);r(x-1,y+1,3,1,navy);r(x+2,y+lift,2,1,navy);
    }
  }
  function bush({e,r},x,y,s=11,bloom=false){
    e(x,y,s+3,4,shadow);
    for(let j=0;j<7;j++){
      const u=x+n(x,j)%(s*2)-s,b=y-n(j,y)%s,z=3+n(x+y,j)%5;
      e(u,b,z,z,pine);e(u-1,b-2,z-1,z-1,j%2?avocado:sage);
      r(u-2,b-z,3,1,lime);
      if(bloom){e(u+1,b-4,2,2,j%2?red:'#ec5d8a');r(u,b-5,2,1,cream);}
    }
  }
  function agave({e,f},x,y){
    e(x,y,11,3,shadow);
    for(const [dx,h] of [[0,19],[8,16],[-8,13],[14,8],[-12,6],[2,11]]){
      f([[x-4,y],[x+dx,y-h],[x+4,y]],pine);
      f([[x-3,y],[x+dx,y-h],[x,y]],dx>0?sage:sea);
    }
  }
  function palm({r,e,line},x,y,h,lean){
    const u=x+lean,b=y-h;
    e(x,y,18,4,shadow);
    for(let i=0;i<h;i++){
      const dx=x+lean*(i/h)**1.5;
      r(dx-3,y-i,7,1,wood);r(dx-2,y-i,4,1,i%5?sand:earth);r(dx-2,y-i,1,1,cream);
    }
    e(u,b,6,8,wood);
    for(let j=0;j<10;j++){
      const dx=[-25,27,-36,34,-14,17,6,-22,31,-8][j],dy=[22,19,6,2,-15,-14,29,-7,-5,22][j];
      for(let k=0;k<26;k++){
        const f=k/25,X=u+dx*f,Y=b+dy*f-(10+j%3*4)*Math.sin(Math.PI*f);
        const end=X+Math.sign(dx)*(1-f)*6,drop=3+5*Math.sin(f*Math.PI);
        if(k%2===0)line(X,Y,end,Y+drop,pine,2);
        line(X,Y-1,end,Y+drop/2,j%2?avocado:'#479158');
        r(X,Y-2,2,1,j%3?'#8bb94e':lime);
      }
    }
  }
  function garden(a,y){
    const {r,e,w,h}=a;
    r(0,y,w,h-y,'#95b951');
    for(let i=0;i<w*(h-y)/32;i++){
      const x=n(i,35)%w,b=y+n(35,i)%(h-y);
      e(x,b,3+i%4,1,i%3?'#89b14b':'#a6c756');
      r(x,b-1,1+i%2,2,lime);
    }
  }
  function path(a,points,radius=12){
    const {r,e}=a;
    for(const [size,col] of [[radius+3,'#ac7f48'],[radius+1,'#dd9f56'],[radius,'#f8d48a']]){
      for(let i=1;i<points.length;i++){
        const [x,y]=points[i-1],[u,v]=points[i],len=Math.ceil(Math.hypot(u-x,v-y));
        for(let j=0;j<=len;j+=3)e(x+(u-x)*j/len,y+(v-y)*j/len,size,size-3,col);
        if(size===radius)for(let j=0;j<len;j++){
          const k=n(i,j)%100/100;
          r(x+(u-x)*k+n(j,x)%16-8,y+(v-y)*k+n(j,y)%13-6,1+j%3,1,j%2?'#efd096':cream);
        }
      }
    }
  }
  function post(a,x,y,title){
    a.e(x,y,9,2,shadow);a.box(x-3,y-25,6,25,earth,ink,straw);a.r(x-2,y-18,1,16,sand);
    a.sign(x,y-26,title,teal);
  }
  function bench({box,r,e},x,y){
    if(window.FarmMaterials?.prop('bench',x,y,{block:'bench',w:44,h:20})===false)return;
    e(x,y,22,4,shadow);
    for(const u of [-17,13])box(x+u,y-18,5,19,wood,ink);
    for(const b of [-19,-14,-8])box(x-21,y+b,43,5,earth,wood,sand);
    r(x-20,y-8,41,2,ochre);
  }
  function shade(a,t,from=82){
    if(t.night)a.r(0,from,a.w,a.h-from,'#1818445e');
    else if(t.minutes>=1000||t.minutes<450)a.r(0,from,a.w,a.h-from,'#ea63411c');
  }

  // Airport approach. Rows of ranunculus follow the slope down toward the ocean.
  function walk(a,t){
    const {r,w,h}=a;
    coast(a,t);r(0,94,w,h-94,avocado);r(0,119,w,71,'#f3c883');
    for(let j=0;j<15;j++){
      const y=j<4?94+j*6:194+(j-4)*6;
      const hue=[red,straw,'#fa8753',paper,'#cf679d','#ffcf2a'][j%6];
      for(let x=0;x<w;x+=2){
        const v=y+Math.sin(x/48)*3+n(x,j)%3;
        r(x,v,2,5,pine);r(x,v-1,2,3,hue);r(x,v-1,1,1,cream);
      }
    }
    for(let i=0;i<80;i++)r(n(i,3)%w,124+n(i,8)%64,2+i%4,1,i%3?sand:cream);
    bench(a,140,115);palm(a,251,113,76,-11);shade(a,t);
    return {name:'The flower fields',look:{x:140,y:126,label:'Rows of ranunculus',
      line:'From the bench, each row is a single stripe. Up close, every flower has its own tiny spiral of petals.',
      night:'The white rows catch the moonlight. There’s the ocean, just past the far end of the field.'},
      animate:(p,c)=>breeze(p,c,w)};
  }
  function roof({r,line},x,y,w,h){
    for(let j=0;j<h;j++){
      const dx=Math.round((h-j)*.82);
      r(x+dx,y-h+j,w-2*dx,1,[wine,brick,clay,clay][j%4]);
      for(let i=dx+2;i<w-dx;i+=6)r(x+i,y-h+j,1,1,j%4?wine:earth);
    }
    r(x-2,y-1,w+4,4,wood);r(x-1,y-1,w+2,2,clay);
    line(x,y,x+Math.round(h*.82),y-h,brick,2);
    r(x+Math.round(h*.82),y-h,w-Math.round(h*.82)*2,2,brick);
    r(x+2,y+3,w-4,4,shadow);
  }
  function arch({e,r,box},x,y,w,h,fill){
    const b=y-h+w/2;
    e(x,b,w/2+3,w/2+3,cream);r(x-w/2-3,b,w+7,h-w/2,cream);
    e(x,b,w/2,w/2,wood);r(x-w/2,b,w+1,h-w/2,wood);
    e(x,b,w/2-2,w/2-2,fill);r(x-w/2+2,b,w-3,h-w/2-2,fill);
    r(x-1,b-w/2+1,2,h-3,wood);r(x-w/2,b+1,w,2,wood);
    box(x-w/2-3,y-2,w+7,4,sand,earth,cream);
  }
  function front(a,t){
    const {r,e,f,box,w,h,line}=a;
    coast(a,t);garden(a,110);
    for(let x=0;x<w;x+=14)bush(a,x,126,12);
    for(const [x,b,l] of [[26,142,5],[319,144,12],[386,144,-5]])palm(a,x,b,80+x%31,l);
    const pane=t.night?straw:'#6cbdd1';
    box(98,65,187,89,'#edbc91',earth,cream);roof(a,89,69,205,26);
    for(const x of [124,160,221,258])arch(a,x,99,20,23,pane);
    box(63,107,234,49,'#f8d19c',earth,cream);roof(a,54,110,252,13);
    box(79,120,72,36,wood);box(81,122,68,34,'#c88964',earth);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++)box(82+i*17,123+j*8,15,7,j?'#cc9064':pane,earth,sand);
    arch(a,259,146,30,26,pane);
    box(163,98,68,59,cream,earth,paper);
    f([[163,98],[197,80],[231,98]],cream);
    for(const s of [-1,1]){
      line(197,80,197+s*40,101,wine,4);line(197,79,197+s*40,100,brick,2);
    }
    arch(a,197,156,30,43,teal);r(199,136,10,16,'#307776');r(205,139,3,2,straw);
    a.sign(197,94,'YOUNG',teal);
    for(const x of [173,221]){
      if(t.night)e(x,130,12,12,'#ffbd414c');
      box(x-3,124,7,11,straw,wood,paper);r(x-1,126,2,7,paper);
    }
    for(let i=0;i<3;i++)box(176-i*3,155+i*4,43+i*6,5,sand,wood,paper);
    f([[85,156],[146,156],[151,201],[61,201]],'#dec4a5');
    r(178,167,39,34,'#ecd2a5');
    for(let y=170;y<200;y+=9)r(178,y,39,1,'#bda07f');
    for(const [x,y] of [[10,161],[43,158],[64,156],[160,157],[237,157],[257,157],[274,157],[301,152],[385,159]])bush(a,x,y,10,true);
    for(const x of [52,239,293,365])agave(a,x,171);
    path(a,[[278,204],[337,178],[362,152],[398,143]],10);
    post(a,296,188,'SAGE LOOP');
    r(0,199,w,25,'#e9c9a5');
    for(let x=0;x<w;x+=29)r(x,199,1,25,'#c29f80');
    r(0,224,w,h-224,'#677584');r(0,223,w,4,'#544454');r(0,221,w,2,cream);
    for(let x=2;x<w;x+=43)r(x,255,24,2,straw);
    for(const x of [25,79,308,355]){bush(a,x,h-3,15);agave(a,x+16,h);}
    a.sign(197,246,'CROSSROADS',teal);
    shade(a,t,160);
  }
  function pitcher({e,r,box},x,y){
    box(x+4,y-12,7,9,teal,paper);box(x-6,y-15,13,16,sea,teal,paper);
    r(x-8,y-15,16,3,paper);r(x-5,y-10,11,9,straw);r(x-3,y-10,1,8,paper);
    e(x+2,y-6,3,3,orange);r(x+1,y-7,2,2,paper);r(x,y-16,2,5,pine);
  }
  function plant(a,x,y){
    a.e(x,y,11,3,shadow);a.box(x-6,y-10,13,11,clay,wood,brick);a.box(x-8,y-13,17,5,brick,wood,cream);
    agave(a,x,y-13);
  }
  function room(a,t){
    const {r,e,box,w,h,line,f}=a;
    a.room('#edc6a3','#ffe7bb',0,68);
    a.plank(10,68,w-20,193,['#b77753','#d89969','#ecb785']);
    // The kitchen and drawing desk face a pair of open glass doors.
    for(let x=11;x<146;x+=7)for(let y=28;y<58;y+=7){
      box(x,y,7,7,(x+y)%2?'#65aba0':'#78c3b5',cream);
      r(x+3,y+3,2,1,paper);
    }
    a.window(53,11,53,36,t.night);a.window(288,13,52,39,t.night);
    for(const x of [20,112,237]){
      box(x,12,31,29,teal,ink,pool);
      for(const u of [x+2,x+16])box(u,14,13,25,'#3c8983',teal,pool);
      r(x+13,29,5,2,straw);
    }
    for(let j=0;j<5;j++)box(12+j*27,55,28,28,teal,ink,pool);
    box(10,46,141,17,cream,wood,paper);box(54,48,37,11,'#6d9fa3',teal,sea);
    line(65,52,65,41,ink,3);line(65,41,76,41,ink,3);r(76,41,2,5,ink);
    for(const x of [19,34])for(const y of [51,57]){e(x,y,6,3,navy);e(x,y,4,2,teal);}
    plant(a,128,52);
    for(const x of [172,197]){
      box(x,14,26,54,t.night?navy:'#80cde3',wood,paper);
      r(x+2,43,22,22,t.night?pine:avocado);r(x+7,20,3,41,'#fffee15a');
      for(let i=0;i<4;i++)e(x+3+i*6,44+i%2,3,4,t.night?teal:sage);
      r(x+1,39,24,2,wood);
    }
    box(163,66,69,6,sand,wood,paper);
    a.sign(197,7,'PATIO',teal);
    if(!t.night){
      for(const x of [173,199,292,317])f([[x,72],[x+21,72],[x+52,147],[x+34,147]],'#fff9be42');
    }
    if(window.FarmMaterials?.prop('shelf',366,79,{block:'shelf',w:30,h:68,label:'Bookshelf'})!==false){
      box(352,11,28,68,wood,ink,ochre);
      for(let i=0;i<4;i++){a.books(355,26+15*i,5);r(353,26+15*i,25,2,sand);}
    }
    // Leave the sketchbook on the floor if the desk is gone.
    const desk=window.FarmMaterials?.prop('table',304,87,{block:'desk',w:74,h:36,label:'Drawing desk'})!==false;
    if(desk){
      a.table(304,87,74);
      for(let i=0;i<4;i++)r(275+i*3,53-i,2,11,[red,pool,clay,navy][i]);
      box(273,60,14,10,brick,wood,straw);
    }
    const pageY=desk?62:78;
    r(292,pageY,25,9,paper);line(306,pageY+2,315,pageY+6,teal);line(295,pageY+5,309,pageY+2,teal);
    // Kitchen island, cut lemons, a pair of mismatched bar stools.
    box(42,127,93,23,teal,wood,pool);box(36,112,105,23,cream,earth,paper);
    for(const x of [57,116]){
      box(x-5,141,11,13,wood);e(x,141,10,5,ink);e(x,140,9,4,sand);
    }
    pitcher(a,59,124);
    e(105,122,15,6,teal);e(105,120,14,5,sea);
    for(const x of [98,104,111]){e(x,118+x%3,5,4,orange);e(x-1,117+x%3,4,3,straw);}
    // A reading end and a play end. The open center aisle leads to the patio.
    a.rug(22,178,132,65,[teal,pool,sea]);
    box(36,166,100,35,'#ab5440',wood,cream);
    for(let i=0;i<3;i++){
      box(43+i*28,165,28,25,'#e4734d',wine,straw);
      box(43+i*28,185,28,13,'#f18a5c',wine,cream);
    }
    for(const x of [32,126])box(x,179,13,23,clay,wine,straw);
    for(const [x,c] of [[47,teal],[106,straw]])box(x,172,16,16,c,wood,cream);
    const coffee=window.FarmMaterials?.prop('table',88,241,{block:'coffee-table',w:60,h:31,label:'Coffee table'})!==false;
    if(coffee){a.table(88,241,59);a.books(68,222,4);e(102,219,7,3,paper);}
    plant(a,25,256);plant(a,364,249);
    a.rug(168,231,58,26,[wood,clay,straw]);a.sign(197,251,'STREET',teal);
    e(301,187,59,35,'#a85437');e(301,185,58,34,'#f5cb84');
    for(const [dx,dy,c] of [[48,25,navy],[43,21,'#6b6f76'],[36,15,'#f5cb84']])e(301,185,dx,dy,c);
    for(let i=0;i<27;i++)r(301+42*Math.cos(i*.234),185+20*Math.sin(i*.234),3,1,straw);
    for(let j=0;j<3;j++)for(let i=0;i<4;i++)box(283+i*9,188-j*7,10,8,[teal,brick,red,straw][(i+j)%4],wood,cream);
    if(t.night)r(10,68,w-20,h-75,'#48254824');
    return {coffee};
  }
  function wing({r,e},x,y,done){
    r(x+2,y-3,5,2,cream);r(x+6,y-4,2,4,paper);
    e(x,y,6,4,wine);e(x+3,y-1,4,2,earth);e(x-1,y-1,5,3,done?clay:brick);
    r(x-3,y-3,4,1,straw);r(x+2,y-2,2,1,orange);
    if(done){r(x-2,y-2,1,4,wood);r(x+1,y-1,1,3,wood);}
  }
  function grill(a,x,y){
    const {e,box,r}=a;
    e(x,y,48,7,shadow);
    for(const u of [-24,24]){box(x+u-3,y-24,7,24,navy);e(x+u,y,5,5,ink);e(x+u,y,2,2,sea);}
    box(x-32,y-62,65,33,navy,ink,'#7b8d9d');box(x-29,y-58,59,26,ink,wood);
    box(x-14,y-68,29,7,wood,navy,cream);r(x-10,y-65,21,2,teal);
    box(x-47,y-32,95,11,teal,navy,sea);box(x-32,y-35,65,23,navy,ink);
    box(x-30,y-38,61,21,ink,navy,sea);
    for(let i=0;i<18;i++)r(x-27+3*i,y-35,2,15,i%2?clay:wine);
    for(let i=0;i<6;i++)r(x-29,y-36+i*3,59,1,'#73757e');
    for(const u of [-14,0,14]){e(x+u,y-14,3,3,ink);r(x+u,y-16,1,3,cream);}
  }
  function cook(p,c,x,y,done){
    const a={e:p.ellipse,r:p.rect};
    for(let i=0;i<6;i++)wing(a,x-20+19*(i%3),y-32+(i<3?0:9),done);
    for(let i=0;i<5;i++){
      const v=(c*11+9*i)%42,u=x-19+9*i+Math.sin(c*2+i+v*.2)*4;
      a.e(u,y-40-v,2+Math.floor(v/7),4+Math.floor(v/9),v>31?'#fffdda32':'#ffefc350');
    }
  }
  function backyard(a,t){
    const {r,e,box,w,h,line}=a;
    coast(a,t);garden(a,105);
    for(let x=0;x<w;x+=45){
      if(window.FarmMaterials?.prop('fence',x+22,124,{w:45,h:36})===false)continue;
      for(let i=0;i<45;i+=9)box(x+i,88,10,36,'#ae714e',wood,sand);
      for(const y of [92,109])box(x,y,46,6,earth,wood,sand);
    }
    for(let x=0;x<w;x+=14)bush(a,x,129,11,x%3===0);
    for(const x of [13,w-22])if(window.FarmMaterials?.prop('tree',x,123,{w:30,h:75,label:'Palm'})!==false)
      palm(a,x,123,80,x===13?11:-6);
    for(let y=126;y<h;y+=13)for(let x=19;x<w-23;x+=24){
      box(x,y,25,14,n(x,y)%3?'#e49667':'#eda574','#ae604b',sand);
    }
    for(let i=0;i<3;i++){
      const y=x=>57+15*Math.sin((x%120)/120*Math.PI);
      for(let x=i*120;x<(i+1)*120;x++){
        const v=y(x);r(x,v,1,1,ink);
        if(x%15===0){r(x-1,v,3,5,ink);if(t.night)e(x,v+6,7,7,'#fffaae44');e(x,v+5,2,3,paper);}
      }
    }
    for(const x of [6,120,240,354])line(x,56,x,109,wood,3);
    grill(a,105,157);
    const picnic=window.FarmMaterials?.prop('table',255,201,{block:'picnic-table',target:'supper',w:87,h:58,size:1.5,label:'Picnic table'})!==false;
    if(picnic){
      a.table(255,184,83);pitcher(a,249,160);
      for(const x of [229,284]){e(x,163,11,5,teal);e(x,162,10,4,paper);}
      for(const x of [228,276]){
        box(x-11,180,23,20,teal,wood,sea);box(x-11,189,23,12,pool,wood,cream);
      }
    }
    for(const x of [37,319])for(const y of [148,230])plant(a,x,y);
    a.sign(180,237,'INSIDE',teal);
    shade(a,t,114);
    return {picnic};
  }
  function hills(a,t){
    const {r,w,h,line}=a;
    coast(a,t);r(0,113,w,h-113,'#dbb75e');
    for(let i=0;i<1650;i++){
      const x=n(i,31)%w,y=115+n(i,15)%(h-115);
      line(x,y,x+2,y-3,i%2?'#b18d46':'#f6cc67');r(x-1,y-2,1,2,straw);
    }
    for(const x of [5,29,75,110,151,187,230,277,312,350,396,432])bush(a,x,109,8);
    const fork=[227,241],bend=[91,146],rise=[221,130],creek=[357,201];
    path(a,[[-12,259],[62,251],[79,211],[42,189],bend,[156,161],rise,
      [302,146],[349,128],[395,163],creek,[288,228],fork,[144,207],[79,211]]);
    path(a,[rise,[198,187],fork,[222,h+9]]);
    for(const [x,y] of [[4,201],[101,199],[139,194],[240,188],[282,172],[301,183],[331,170],[398,222],[300,289],[113,280]]){
      bush(a,x,y,12);agave(a,x+14,y+7);
    }
    for(const [x,y,count] of [[111,255,15],[223,206,4],[257,199,10],[290,116,4],[10,143,7],[303,265,13],[43,307,12]])a.flowers(x,y,count);
    for(let i=0;i<7;i++){
      const x=53+i*12;line(x,127,x,114,wood,3);line(x,119,x+12,119,sand,2);
    }
    bench(a,88,128);post(a,44,250,'YOUNG HOUSE');a.sign(222,294,'CROSSROADS',teal);
    shade(a,t,98);
  }
  function quail({rect:r,ellipse:e},c,x,y,s){
    const hop=still.matches?0:Math.sin(c*1.6+s*.53)*6;
    x+=hop;
    const b=y-s;
    r(x-2,b,1,s,wood);r(x+2,b,1,s,wood);
    r(x+s,b-s,6,2,ink);e(x,b-2,s+1,s-1,ink);e(x,b-1,s,s-2,sand);
    e(x+1,b-4,s-1,s-3,'#687485');e(x-s+1,b-s-1,3,3,paper);e(x-s,b-s-2,3,3,navy);
    r(x-s-4,b-s-1,2,1,ochre);r(x-s-1,b-s-3,1,1,paper);
    r(x-s,b-s-7,1,4,ink);r(x-s-2,b-s-8,3,2,ink);
  }

  function make(id,t){
    const [w,h,top,draw]={
      [street]:[394,273,159,front],[home]:[394,269,72,room],
      [patio]:[360,260,134,backyard],[trails]:[440,318,118,hills]
    }[id];
    const a=board(w,h),targets=[],blocks=[],seats=[];
    const props=draw(a,t);
    const block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    const door=(to,label,x,y,dir,width,height,exit=false)=>{
      const dy=dir==='up'?1:dir==='down'?-1:0;
      targets.push({kind:'portal',id:exit?'exit':to,to,label,dir,x,y,
        arrival:{x:x+(dir==='left'?25:0),y:y+dy*24},
        hitbox:{x:x-width/2,y:y-height+(dir==='down'?12:4),w:width,h:height}});
    };
    function look(key,label,x,y,w,h){
      targets.push({kind:'look',id:key,label,carlsbad:true,x,y,hitbox:{x:x-w/2,y:y-h,w,h}});
    }
    function pace(...points){
      const path=points.map(([x,y])=>({x,y}));
      seats.push({...path[0],path});
    }
    if(id===street){
      door('crossroads','Carlsbad · Crossroads',197,251,'down',78,28,true);
      door(home,'The Youngs’ front door',197,167,'up',116,98);
      door(trails,'Sage Loop · Hiking trails',296,193,'up',78,44);
    }else if(id===home){
      door(street,'Outside · Carlsbad',197,252,'down',64,28,true);
      door(patio,'Back patio · Wings on the grill',197,77,'up',68,74);
      block('sink',12,45,138,39);block('island',36,121,105,34);
      block('sofa',32,170,107,31);block('coffee-table',57,219,62,22);
      block('desk',266,64,76,23);block('shelf',352,35,28,43);
      look('lemonade','Fresh lemonade',86,163,98,61);
      look('drawing','Sketchbook',302,96,74,47);
      look('track','The racetrack',302,213,113,63);
      pace([119,99],[60,99],[60,95],[122,99],[153,116],[153,150],[152,116]);
      pace([259,189],[261,200],[301,210],[333,194],[331,163],[284,163]);
      pace([305,105],[347,104],[361,92],[346,116],[278,117],[291,102]);
      pace([214,160],[224,111],[246,122],[246,141],[200,177],[163,183],[178,205]);
    }else if(id===patio){
      door(home,'Inside · The Youngs',180,243,'down',67,28,true);
      block('grill',66,130,78,29);block('picnic-table',212,159,87,42);
      look('wings','Chicken wings on the grill',105,170,94,85);
      look('supper','The patio table',255,209,92,74);
    }else{
      door('crossroads','Carlsbad · Crossroads',222,300,'down',68,28,true);
      door(street,'Trailhead · Young house',44,257,'left',67,47);
      block('bench',66,110,44,17);
      for(const [x,y] of [[92,176],[229,166],[319,150]])block('sage',x,y,42,21);
      look('view','The Pacific overlook',88,138,68,49);
      look('quail','California quail',362,213,70,51);
    }
    return {name:names[id],w,h,viewWidth:268,targets,seats,blocks,bounds:{x:9,y:top,w:w-18,h:h-top-9},
      spots:{},spawn:targets[0].arrival,
      paint(d,p,clock){
        const c=still.matches?1:clock;
        d.drawImage(a.d.canvas,0,0);
        if(id===patio){
          cook(p,c,105,157,visit().turned);
          if(props.picnic&&visit().served)for(const x of [229,284])wing({e:p.ellipse,r:p.rect},x,161,true);
        }
        if(id===trails){
          breeze(p,c,w);quail(p,c,360,199,6);quail(p,c,378,191,4);
        }
        if(id===home){
          const x=301+42*Math.cos(c),y=185+20*Math.sin(c);
          p.rect(x-5,y,10,3,navy);p.rect(x-5,y-3,10,4,red);p.rect(x-2,y-5,5,2,sea);
          if(props.coffee&&visit().served)for(const u of [84,92])wing({e:p.ellipse,r:p.rect},u,220,true);
        }
      },
      accessories(d,actor){
        const x=Math.round(actor.x),y=Math.round(actor.y),key=actor.person.carlsbad;
        if(actor.face==='up'||actor.face==='left')return;
        const {rect:r,ellipse:e}=FarmArt.brush(d);
        if(key==='daughter'){r(x+1,y-12,10,7,teal);r(x+2,y-11,8,5,paper);r(x+4,y-8,4,1,earth);}
        if(key==='wife'){r(x+4,y-15,5,8,cream);r(x+5,y-12,3,4,orange);}
        if(key==='son'){e(x+6,y-7,3,3,red);r(x+5,y-9,2,1,paper);}
      }};
  }
  function locals(id,t,local){
    if(id!==home)return [];
    const person=(key,title,age,sex,look)=>({
      ...local('young-'+key,title,age,sex,1,{hairColor:'#2e252b',eyes:'#432d29',glasses:0,hat:0,facial:0,...look}),
      carlsbad:key
    });
    return [
      person('wife','Robert’s wife',40,'Female',{skin:'#bf8059',hair:9,shirt:6,shirtColor:'#2e817c',pants:5,pantsColor:'#f1ddac',shoes:3,detail:2}),
      person('son','Robert’s son',8,'Male',{skin:'#ca8b60',hair:6,shirt:8,shirtColor:'#f39b35',pants:2,shoes:1,expression:1}),
      person('daughter','Robert’s daughter',12,'Female',{skin:'#cd9068',hair:12,shirt:7,shirtColor:'#b36ab6',pants:0,shoes:6}),
      ...FarmRobert.locals(id,t).map(p=>({...p,carlsbad:'robert'}))
    ];
  }
  const leave=['Step away',()=>closeModal(),'leave'];
  const page=(title,line,rows=[])=>FarmPage.scene(title,line,[...rows,leave]);
  function meet(p){
    if(p.cardKey==='robert-young')return FarmRobert.talk(home);
    const hello=(line,label,key)=>FarmPage.show(p.name,'<div class="life-speaker">'+avatar(p,'life-portrait')+
      '<div>'+FarmPage.text('“'+line+'”')+'</div></div>',[[label,()=>use({id:key,label}),key],leave],'talk');
    if(p.carlsbad==='wife')return hello(visit().served?'You got the wings! Let me get you a glass.':
      'Help yourself to lemonade. The grill’s out through those glass doors.','Fresh lemonade','lemonade');
    if(p.carlsbad==='daughter')return hello(visit().quail?'You saw the little feather on top too? I drew it three times.':
      'Will you look for the quail on Sage Loop? I forgot which way the little feather bends.','Sketchbook','drawing');
    return hello('Look! I made the whole road go around the house. Want to race?','The racetrack','track');
  }
  function barbecue(turned){
    const root=FarmPage.show('Chicken wings',FarmPage.canvas(146,77,'Chicken wings sizzling over coals')+
      FarmPage.text(turned?'Thin stripes of char, and the little crispy bits at the tips. There’s a plate by the tongs.':
        'A bead of glaze drops through the grate. The coals hiss.'),
      [turned?['Take a plate inside',()=>{
        save({served:true,turned:false});
        FarmPage.event('young-wings','I shared a plate of chicken wings at the Youngs’ house in Carlsbad.');
        FarmGame.visitPlace(home);
      },'serve']:['Turn the wings',()=>{save({turned:true});barbecue(true);},'turn'],leave]);
    const a=board(146,77);
    a.r(0,0,146,77,teal);a.r(0,42,146,35,sand);grill(a,73,73);
    FarmPage.animate(root,(p,i,d)=>{d.drawImage(a.d.canvas,0,0);cook(p,i/9,73,73,turned);},still.matches?0:110);
  }
  function use(o,t){
    const show=(line,rows)=>page(o.label,line,rows);
    switch(o.id){
      case 'wings':return barbecue(visit().turned);
      case 'supper':return show(visit().served?'The plate made it inside. Two extra wings are cooling out here.':
        'Someone’s put out a whole stack of napkins. The wings are on the grill to your left.');
      case 'lemonade':return show('Lemon slices crowd the top of the pitcher.',[
        ['Pour a glass',()=>show('Ice clinks in the bottom of the glass. A tiny lemon seed spins in place.'),'pour']]);
      case 'track':return show('Two little cars, side by side. Pick a lane.',[
        ['Inside',()=>show('You take the corner on two wheels. His little red car slips past at the line.'),'inside'],
        ['Outside',()=>show('His car clips the blocks. Both of you dive for the last brick before it falls.'),'outside']]);
      case 'drawing':return show(visit().quail?'The feather curves forward. She adds a second, much smaller bird behind the first one.':
        'A quail in pencil, with a question mark above its head. There’s a note in the margin. “Try the east bend on Sage Loop.”');
      case 'quail':
        save({quail:true});
        return show('Two quail hurry across the path. The topknot on the bigger one curls forward over its beak.');
      case 'view':return show(t.night?'A fishing boat works its way along the horizon. Two lights, then one again.':
        'The last low ridge drops away. You can see the flower fields and a sliver of the Pacific beyond the roofs.');
    }
  }
  return {has:id=>Object.hasOwn(names,id),make,locals,meet,use,walk};
})();
