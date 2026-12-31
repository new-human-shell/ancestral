/* Two journeys, from the tram tracks in Jilin to the terraces of southern Yunnan.
   The walks have their own weather. The postcards live in this profile's pocket. */
'use strict';
window.FarmChinaSouth=(()=>{
  const {show,text,get,set,canvas,animate}=FarmPage;
  const places={
    'changchun-city':'Changchun · Hongqi Street',
    'changchun-park':'Jingyuetan National Forest Park',
    'yunnan-city':'Kunming · Green Lake',
    'yunnan-hills':'Yuanyang · Hani rice terraces',
    'yunnan-stone':'Shilin · Stone Forest'
  };
  const has=id=>Object.hasOwn(places,id);
  const ink='#292940',dark='#253d4c',pine='#1f5952',mint='#69bb93',lime='#bccd5c',sand='#dfae74',
    cream='#ffedba',gold='#ffc34e',brick='#a53630',vermilion='#e95835',brown='#693836',snow='#effaff';
  const n=(i,j)=>FarmArt.noise(i,j);
  const surface=(w,h)=>FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width:w,height:h}));
  const cold=t=>t.month>9||t.month<3;
  const frozen=t=>t.month>10||t.month<2;
  function han(a,x,y,s,size=12,color=cream){
    FarmAsiaArt.sign(a,x,y,s,s.length*size+3,size,color);
  }
  function peaks(a,t,y){
    const {w,f,r}=a;
    a.fade(0,y,t.night?['#1e2445','#364572','#765f87','#ca8698']:['#5f9fd0','#85cbdf','#ffd199','#ffb37d']);
    a.e(w*.67,y*.42,14,14,t.night?snow:'#ffefac');
    for(let i=0;i<42;i++)r(n(i,1)%w,n(i,7)%y,t.night?1:7+i%13,1,t.night?cream:'#ffecd697');
    for(let j=0;j<3;j++){
      const ridge=[[0,y+6]];
      for(let x=-5;x<w+16;x+=8)
        ridge.push([x,y-31+j*12+Math.sin(x*.043+j)*8+Math.sin(x*.105)*3+n(j,x)%6]);
      ridge.push([w,y+6]);
      f(ridge,(t.night?['#63537a','#444c6a','#29374f']:['#a6929e','#727e95','#416877'])[j]);
    }
  }
  function lake(a,t,y,ice=false){
    a.fade(y,a.h,ice?['#88b5cd','#b7d9e7','#c6ebf1']:t.night?['#365373','#2b4a67','#273551']:['#488991','#72c5bf','#66b2ba','#3c929b']);
    for(let i=0;i<440;i++){
      const x=n(i,52)%a.w,b=y+n(i,7)%(a.h-y);
      a.r(x,b,2+i%13,1,i%3?'#fffacc48':'#172b6138');
      if(ice&&i%19===0)a.line(x,b,x+15,b-5,'#fffdee96');
    }
  }
  function pineTree(a,x,y,h,ice=false){
    a.r(x-1,y-h,3,h,brown);
    for(let i=3;i>=0;i--){
      const u=y-h+i*h*.15,b=u+h*.36,m=h*(.095+.045*i);
      a.f([[x,u],[x+m,b-2],[x+3,b],[x-m,b-1]],i%2?pine:dark);
      a.f([[x,u],[x+1,b-4],[x-m,b-1]],ice?snow:mint);
      if(ice)a.f([[x,u],[x+m-2,b-6],[x+2,b-9]],'#b8ddde');
    }
  }
  function leaves(a,x,y,m=20,autumn=false){
    for(let j=0;j<30;j++){
      const u=x+n(j,m)%m*2-m,b=y+n(x,j)%m-m*.5;
      a.e(u,b,4+n(j,x)%8,4,autumn?['#934537','#d96739','#ed9c36',gold][j%4]:[pine,'#418858','#79ae4b',lime][j%4]);
    }
  }
  function roof(a,x,y,m){
    a.f([[x-m,y-5],[x-m+10,y-3],[x,y-16],[x+m-10,y-3],[x+m,y-5],[x+m-5,y+4],[x-m+5,y+4]],ink);
    a.f([[x-m,y-6],[x-m+12,y-5],[x,y-17],[x+m-12,y-5],[x+m,y-6],[x+m-7,y+1],[x-m+7,y+1]],'#477075');
    for(let i=6;i<m*2-6;i+=4)a.line(x-m+i,y,x+(i-m)*.3,y-11,dark);
    a.r(x-m+4,y,2*m-8,1,gold);a.r(x-1,y-21,3,5,ink);
  }
  function pagoda(a,x,y,levels,h=10){
    for(let i=0;i<levels;i++){
      const m=levels+6-i,b=y-i*h;
      a.box(x-m,b-h,m*2,h+1,cream,brown);a.r(x,b-h,Math.round(m*.75),h,'#b09166');
      a.r(x-3,b-h+3,3,h-5,dark);a.r(x-m-3,b-h,2*m+6,2,brown);
    }
    const top=y-levels*h;
    a.f([[x-8,top],[x,top-9],[x+8,top]],ink);a.r(x-1,top-12,2,5,gold);
  }
  function paving(a,t,y,ice){
    const {w,h,r}=a;
    r(0,y,w,h-y,ice?'#94b9d4':'#a7816c');
    for(let b=y;b<h;b+=10)for(let x=-10*(b%20<10);x<w;x+=21){
      r(x,b,20,9,(ice?[snow,'#dff0f4','#d9e4eb']:['#ecc88e','#d6ae85','#e7bf8e'])[n(x,b)%3]);
      r(x+2,b,16,1,'#fff5d970');r(x+n(x,b)%14,b+5,3,1,'#5c384427');
    }
  }
  function marker(a,x,y,label,dir=1){
    a.box(x-2,y-14,5,16,brown);a.sign(x,y-20,label,pine);
    const tx=x+dir*(label.length*2+9);
    a.f([[tx,y-19],[tx+dir*7,y-14],[tx,y-9]],gold);
  }
  function exit(a,x,label){
    const y=a.h-24;
    a.sign(x,y,label,dark);a.f([[x-6,y+13],[x+7,y+13],[x,y+21]],gold);
  }
  function film(a,t){
    const {r,w,e,f,line,box}=a,ice=cold(t);
    a.horizon(114,t.night);
    for(let x=0;x<w;x+=20){
      const b=22+n(x,65)%51;
      r(x,b,21,90,t.night?'#45517b':'#a5a8b2');r(x+4,b-4,9,5,'#888ca2');
      for(let k=x+2;k<x+20;k+=6)for(let y=b+3;y<87;y+=7)r(k,y,4,4,t.night?gold:'#69819b');
    }
    paving(a,t,122,ice);
    box(101,56,269,63,'#97604e');f([[91,61],[119,41],[346,41],[377,61]],brick);
    r(95,60,277,4,ice?snow:vermilion);
    for(let j=0;j<2;j++)for(let x=108;x<360;x+=17){
      const y=68+25*j;
      box(x,y,11,20,cream);box(x+1,y+1,9,17,t.night?gold:'#5c8391');
      r(x+5,y,1,18,brown);r(x,y+7,10,1,brown);r(x-1,y+18,13,2,cream);
    }
    const x=238;
    box(x-52,43,104,82,'#925948');box(x-45,35,90,83,'#b27b59',brown,cream);
    for(let i=0;i<5;i++){
      const u=x-34+15*i;box(u,58,9,48,'#385369',brown);r(u+11,53,3,57,sand);
      for(let j=65;j<104;j+=8)r(u,j,9,1,sand);
    }
    box(x-37,38,74,18,brick);han(a,x,47,'长春电影制片厂',10);
    box(x-39,99,78,23,ink);for(let i=0;i<4;i++)box(x-36+i*18,100,16,21,t.night?cream:'#49717c');
    box(x-50,85,100,16,brown,ink,gold);a.text(x,91,'FILM MUSEUM');
    for(let i=0;i<3;i++)r(x-42-i*3,120+i*3,84+i*6,2,cream);
    for(const u of [30,138,324,369]){
      r(u-3,58,7,72,brown);
      if(ice){for(const k of [-1,1]){line(u,92,u+k*17,58,brown,2);line(u+k*11,72,u+k*25,65,brown);}}
      else for(let i=0;i<3;i++)leaves(a,u,53+i*14,22,t.month>=8);
    }
    for(const y of [120,132]){r(0,y,179,3,ink);r(0,y+1,178,1,snow);}
    line(0,56,382,23,dark);r(175,38,4,99,dark);
    line(79,75,94,58,dark,2);line(94,58,82,49,dark,2);line(77,49,88,48,ink,2);
    for(const u of [36,53,113,130]){e(u,124,7,7,ink);e(u,124,3,3,'#62586a');}
    box(5,76,153,49,'#176655');box(9,71,145,6,ice?snow:'#587875');r(6,79,151,28,cream);
    for(let i=0;i<9;i++){
      const u=10+i*16;box(u,82,14,i===7?41:19,t.night?'#ffc574':'#659cad');
      r(u,87,14,1,brown);r(u+1,83,2,15,'#bef3e690');
      if(i===7)r(u+6,82,2,41,brown);
      if(i===3||i===5){e(u+7,94,4,5,ink);r(u+3,97,9,3,vermilion);}
    }
    box(67,69,23,12,brick);a.text(78,72,'54');r(10,110,107,2,gold);a.text(60,115,'CHANGCHUN');
    e(153,112,3,3,cream);e(13,112,3,3,vermilion);
    marker(a,339,146,'JINGYUE');
    return (p,c)=>{
      if(ice)for(let i=0;i<65;i++)p.rect((n(i,2)+3*c+5*Math.sin(c+i))%w,(n(i,4)+c*(8+i%6))%a.h,2,2,'#ffffffcd');
      for(let i=0;i<12;i++)p.rect(195+i*8,86,2,2,(Math.floor(c*5)+i)%3===0?cream:gold);
    };
  }
  function park(a,t){
    const {r,e,w}=a,ice=cold(t);
    peaks(a,t,82);lake(a,t,84,ice);
    for(let x=0;x<w;x+=6)pineTree(a,x,86,12+n(5,x)%30,ice);
    pagoda(a,259,78,5,9);
    for(let x=210;x<330;x+=7)pineTree(a,x,88,11+n(3,x)%18,ice);
    for(const x of [21,45,74,327,356,382]){
      e(x,130,35,9,pine);pineTree(a,x,130,69+n(11,x)%43,ice);
    }
    if(ice)for(let i=0;i<7;i++){
      const u=96+13*i;e(u,110,5,8+i%4,snow);r(u-2,103,5,3,'#8ddef3');
    }
    a.plank(0,137,w,92,['#86564c','#cf8c61','#f6c985']);
    r(0,119,w,4,brown);r(0,118,w,2,ice?snow:sand);
    for(let x=2;x<w;x+=24){a.box(x,115,6,24,brown,ink,sand);r(x-1,114,8,3,ice?snow:gold);}
    marker(a,35,148,'CITY',-1);a.sign(258,115,'TAIPING',brick);
    for(let x=0;x<w;x+=17)if(Math.abs(x-w/2)>28)pineTree(a,x,269,52+n(x,7)%22,ice);
    return (p,c)=>{
      if(!ice){
        const x=188+Math.sin(c*.29)*81;
        p.poly([[x-15,105],[x+14,105],[x+9,110],[x-10,110]],brown);
        p.poly([[x,89],[x,104],[x-10,104]],cream);p.rect(x,88,1,18,dark);
      }
      for(let i=0;i<21;i++)p.rect(94+n(i,9)%205,92+n(i,1)%26,3+2*Math.sin(c*3+i),1,snow);
    };
  }
  function bridge(a,x,y,m){
    const {r,e}=a;
    for(let u=-m;u<=m;u++){
      const v=y-Math.round(Math.sqrt(1-(u/m)**2)*18);
      r(x+u,v,1,Math.abs(u)>m*.76?y-v+4:9,'#d9bda0');
      r(x+u,v+8,1,2,brown);r(x+u,v,1,2,cream);
      r(x+u,v-6,1,1,cream);if(u%7===0)r(x+u,v-8,2,9,cream);
    }
    e(x-m,y,5,3,dark);e(x+m,y,5,3,dark);
  }
  function green(a,t){
    const {w,r,e,box,line}=a;
    peaks(a,t,68);lake(a,t,71);
    for(let x=4;x<w;x+=20)leaves(a,x,72,16);
    for(const x of [124,178,281]){
      box(x-23,52,46,32,brick);box(x-17,57,34,26,t.night?gold:brown);
      for(let i=-18;i<19;i+=6)r(x+i,54,2,29,vermilion);
      roof(a,x,51,34);r(x-25,80,50,4,cream);
    }
    bridge(a,230,95,51);
    for(let i=0;i<84;i++){
      const x=n(i,3)%w,y=91+n(i,7)%39;
      if(x>135&&x<285)continue;
      e(x,y,5,2,i%2?pine:'#88be54');
      if(!cold(t)&&i%5===1){e(x,y-3,3,3,'#ef78a1');r(x-1,y-6,2,4,cream);}
    }
    for(const x of [23,349]){
      r(x-4,44,9,88,brown);line(x,104,x+31,48,brown,4);line(x,76,x-27,38,brown,4);
      for(let i=0;i<54;i++){
        const u=x+i*2-49,y=33+n(i,x)%25;
        for(let j=0;j<11+n(x,i)%24;j+=2)r(u+Math.sin(j/10)*3,y+j,2,3,j%4?mint:pine);
      }
      for(let i=0;i<6;i++)leaves(a,x+i*17-42,41,18);
    }
    paving(a,t,132,false);
    for(let x=1;x<w;x+=14){r(x,118,3,16,brown);r(x,119,14,2,brick);}
    for(const x of [70,320]){
      for(const u of [x-23,x+21])r(u,83,3,54,brown);
      box(x-29,108,58,30,brick);box(x-32,82,64,18,'#e15c39');roof(a,x,78,39);
      han(a,x,91,x===70?'过桥米线':'车票');a.text(x,120,x===70?'NOODLES':'TICKETS');
      for(const u of [x-22,x+22])e(u,137,5,5,ink);
    }
    box(52,101,22,10,'#6c9198');r(50,100,26,3,cream);
    marker(a,341,180,'SHILIN');marker(a,42,181,'YUANYANG',-1);
    return (p,c)=>{
      for(let i=0;i<4;i++){
        const k=(c*6+i*4)%16;
        p.rect(59+i*3+2*Math.sin(k),99-k,2,3,'#fffdedc9');
      }
      for(let i=0;i<22;i++)p.rect(99+n(2,i)%188,96+n(3,i)%32,4+3*Math.sin(c*2+i),1,cream);
      if(cold(t))for(let i=0;i<6;i++){
        const x=182+Math.sin(c*.26+i)*91,y=41+i*13,dy=Math.sin(c*5+i)*5;
        for(const k of [-1,1])p.poly([[x,y],[x+k*6,y+dy],[x+k*11,y+dy-2],[x+k*6,y+dy+2],[x,y+3]],snow);
        p.rect(x+1,y,3,1,vermilion);
      }
    };
  }
  function terraces(a,t){
    const {w,r,e,f}=a;
    peaks(a,t,69);
    const water=cold(t),ripening=t.month===8;
    for(let i=0;i<18;i++){
      for(let x=0;x<w;x++){
        const bend=Math.sin(x*.036+i*.13)*5+Math.sin(x*.067+i*.23)*3;
        const y=54+5*i+bend+Math.sin(x*.012+.2)*13;
        const c=water?(t.night?['#786692','#415480','#577099']:['#ebb17f','#ce9190','#71a1b1','#70b7bf','#86c9c9']):ripening?[sand,gold,cream]:['#9ab649',lime,'#69a95e','#74bc89'];
        r(x,y,1,10,c[i%c.length]);
        if(water&&Math.abs(x-w*.67)<i*.8+n(i,x)%10)r(x,y,1,6,'#fff3b7ae');
        r(x,y,1,2,pine);r(x,y+2,1,1,i%2?lime:sand);
        if(x===29+i*19||x===127+i*13)r(x,y,2,6,pine);
      }
    }
    for(let i=0;i<20;i++){
      const x=i*6,y=56+i*2+n(i,7)%9;
      if(i%3===0){leaves(a,x,y,9);continue;}
      a.box(x,y,17,12,sand);r(x+4,y+6,4,6,brown);
      f([[x-4,y+1],[x+1,y-7],[x+13,y-7],[x+19,y+1]],brown);
      r(x-2,y,19,2,'#d28745');
    }
    for(const x of [14,345,375])leaves(a,x,122,28);
    a.plank(0,138,w,110,['#936251','#d89761','#f4bd77']);
    for(let x=0;x<w;x+=16)a.box(x,120,5,21,brown,ink,sand);
    a.box(-1,122,w,6,brown,ink,sand);
    a.sign(73,116,'RICE FIELDS',pine);
    marker(a,336,162,'KUNMING');
    for(const x of [100,266]){
      a.box(x-16,125,32,21,brown);a.flowers(x-13,128,7);
    }
    a.box(172,92,42,35,sand);a.box(175,95,36,29,cream);han(a,193,105,'元阳梯田',9,brick);
    a.text(193,115,'HANI',brown);
    return (p,c)=>{
      for(let i=0;i<7;i++)p.ellipse((c*4+91*i)%(w+90)-45,51+i*9,44,3,'#fff8eb44');
      if(water)for(let i=0;i<15;i++)p.rect(238+n(i,7)%28,57+n(i,8)%51,3+2*Math.sin(i+c),1,cream);
    };
  }
  function stone(a,t,blocks){
    const {w,f,r,e}=a;
    peaks(a,t,94);r(0,94,w,156,'#8cbd5d');
    const rock=(x,y,m,h,i)=>{
      const b=y-h;
      f([[x-m,y],[x-m+2,b+25],[x-m+7,b+18],[x-m/2,b+4],[x,b],[x+4,b+9],[x+m/2,b+11],[x+m,b+36],[x+m+3,y]],i?dark:'#536272');
      f([[x-m+3,y-6],[x-m+5,b+26],[x-m/2,b+5],[x,b+1],[x+2,b+9],[x+m/3,b+13],[x+2,y-10]],i?'#878f91':'#b2afb0');
      for(let j=0;j<12;j++)r(x-m*.6+n(i,j)%Math.max(4,m-4),b+19+n(j,x)%Math.max(1,h-38),1,7+n(x,j)%15,j%2?'#efe9ce6b':'#28394686');
    };
    for(let x=4;x<w;x+=13)rock(x,109,8+n(x,3)%12,42+n(2,x)%65,0);
    for(let x=0;x<w;x+=25){
      rock(x,139,18,65+n(1,x)%65,1);leaves(a,x,136,13);
    }
    rock(182,138,37,109,0);han(a,173,72,'石',16,brick);han(a,173,90,'林',16,brick);
    for(let i=0;i<330;i++){const x=n(1,i)%w,y=143+n(3,i)%105;e(x,y,3+i%4,2,i%2?lime:'#74b264');}
    a.lane(22,180,373,167,21);a.lane(190,163,192,242,20);
    for(const x of [24,70,103,240,280,303,344])a.flowers(x,147,6);
    // The foreground spires are individually reachable from the trail.
    for(const [x,left,right] of [[12,0,28],[43,28,90],[317,294,342],[367,342,384]]){
      const h=48+n(7,x)%15,key='rock'+x;
      if(window.FarmMaterials?.prop('limestone',x,233,{block:key,w:43,h,size:2,label:'Spire'})===false)continue;
      rock(x,233,21,h,1);leaves(a,x,231,17);
      blocks.push({key,x:left,y:200,w:right-left,h:48});
    }

    return (p,c)=>{
      for(let i=0;i<6;i++){
        const x=50+i*57+Math.sin(c+i)*21,y=140+Math.cos(c*2+i)*7;
        p.ellipse(x,y,1+Math.abs(Math.sin(c*8+i))*2,2,i%2?gold:'#fb7592');p.rect(x,y-1,1,3,ink);
      }
    };
  }
  const artists={'changchun-city':film,'changchun-park':park,'yunnan-city':green,'yunnan-hills':terraces,'yunnan-stone':stone};
  function make(id,t){
    const w=384,h=248,a=surface(w,h),targets=[],spots={},seats=[],blocks=[],live=artists[id](a,t,blocks);
    function door(key,label,to,x,y,dir,width=58){
      const dx=dir==='left'?24:dir==='right'?-24:0;
      targets.push({kind:'portal',id:key,label,to,x,y,dir,arrival:{x:x+dx,y:y-(dx?0:26)},hitbox:{x:x-width/2,y:y-29,w:width,h:36}});
    }
    function look(key,label,x,width,height){
      targets.push({kind:'look',chinaSouth:id,id:key,label,x,y:150,hitbox:{x:x-width/2,y:150-height,w:width,h:height}});
    }
    const seat=(x,y,u)=>seats.push(u?{x,y,path:[{x,y},{x:u,y}]}:{x,y,face:'down',fixed:true});
    const stonePath=id==='yunnan-stone';
    door('exit',stonePath?'Back to Kunming':'Airport & footpaths',stonePath?'yunnan-city':'crossroads',192,232,'down');
    exit(a,192,stonePath?'KUNMING':'ROADS');
    switch(id){
      case 'changchun-city':
        look('tram','Tram 54',80,149,83);look('film','Changchun Film Studio Museum',237,124,118);
        door('park','Jingyuetan','changchun-park',347,152,'right');
        // Keep the crossing east of the lamp and the existing garden plots.
        door('yalu','鸭绿江 · 압록강','pyongyang-yalu',358,200,'down',40);
        a.box(338,183,40,19,dark,ink,gold);han(a,358,192,'鸭绿江',11);
        seat(127,169);seat(287,173);seat(249,206,96);seat(220,168);break;
      case 'changchun-park':
        look('lake','Jingyue Lake · 净月潭',133,124,53);look('tower','Taiping Tower',258,85,126);
        door('city','Hongqi Street','changchun-city',35,152,'left');
        seat(96,173);seat(315,192,180);break;
      case 'yunnan-city':
        look('noodles','Crossing-the-bridge noodles',71,70,89);look('birds','Green Lake',195,148,125);
        look('tickets','A trip to Dali & Lijiang',321,68,85);
        door('stone','Stone Forest','yunnan-stone',346,183,'right');
        door('hills','Yuanyang terraces','yunnan-hills',40,183,'left');
        seat(117,158);seat(274,172);seat(139,210,267);break;
      case 'yunnan-hills':
        look('water','Rice fields',73,115,97);look('terraces','Hani rice terraces',193,116,124);
        door('city','Kunming','yunnan-city',336,167,'right');
        spots.jing={x:250,y:157,face:'left',fixed:true};
        seat(133,168);seat(104,206,168);break;
      case 'yunnan-stone':
        look('shilin','Stone Forest · 石林',183,124,128);look('echo','A narrow cleft',88,57,106);

        seat(134,184);seat(269,169);break;
    }
    // Plant the near edge of each promenade, leaving an opening at the exit.
    if(!stonePath&&id!=='changchun-park'){
      for(const start of [0,230]){
        const win=id==='changchun-city'&&cold(t);
        a.box(start,233,155,18,win?'#a5bfd7':brown,ink,sand);
        for(let x=start;x<start+155;x+=11){
          const y=232+n(7,x)%6;
          a.e(x,y,12,6,win?snow:pine);
          if(!win)a.flowers(x-4,y,3);
          if(win)a.e(x+3,y+3,5,2,'#c4e0e9');
        }
      }
      if(id==='changchun-city'){
        for(const x of [49,332]){
          a.box(x-2,186,5,39,dark);a.box(x-4,216,9,10,ink);
          a.box(x-6,174,13,16,cream,ink,gold);
          a.f([[x-9,176],[x,168],[x+9,176]],dark);a.r(x,166,2,6,gold);
          a.r(x,178,1,10,sand);
          if(t.night)a.e(x,182,17,17,'#ffde6738');
          blocks.push({key:'lamp'+x,x:x-5,y:217,w:11,h:8});
        }
        for(let i=0;i<9;i++){
          const x=174-i*8,y=212-i*7;
          a.e(x,y+(i%2?3:-3),2,1,'#49254126');
        }
      }
    }
    if(t.night)a.r(0,0,w,h,'#19205250');
    const paint=(d,p,c)=>{d.drawImage(a.d.canvas,0,0);live(p,c);};
    return {w,h,name:places[id],targets,seats,blocks,bounds:{x:10,y:145,w:w-20,h:91},spawn:targets[0].arrival,spots,paint};
  }
  function locals(id,t,local){
    const lines={
      'changchun-city':[
        ['Liu','请上车！ Hop on. The bell takes two pulls on cold mornings.','tram'],
        ['Lin','I work in sound. On film, the crunch of snow underfoot is often just a bag of starch.','film'],
        ['Grandpa Sun','My first date was on this tram. We rode to the end of the line. Then we rode all the way back.']
      ],
      'changchun-park':[
        ['Wen','慢慢走。 A bit slower. Listen past the sound of your own footsteps.','lake'],
        ['Gao','The tower is easiest to see between those two tall pines.','tower']
      ],
      'yunnan-city':[
        ['Auntie Luo','过桥米线。 Pull up a stool. There’s a bowl with your name on it.','noodles'],
        ['Zhao','选一张。 Pick a ticket. Dali first, then Lijiang.','tickets'],
        ['Fang',cold(t)?'看！红嘴鸥。 See the red beaks? The gulls have come back for winter.':'The lotus leaves make little green umbrellas. There’s a frog under that one.','birds']
      ],
      'yunnan-hills':[
        ['Li','Start at the top. The water finds its way down from one rice field to the next.','water'],
        ['Auntie Ma','At first light each field is a little mirror. All three windows of our house catch the sun twice.','terraces']
      ],
      'yunnan-stone':[
        ['Chen','树？石头！ Trees? Stone! I’ve walked past that spire a thousand times. I still see a face in it.','shilin'],
        ['Xiao He','Try a little whistle. You’ll hear someone very much like you.','echo']
      ]
    };
    const visitors=lines[id].map(([name,words,activity],i)=>{
      const sex=i===0?(id==='yunnan-city'?'Female':'Male'):i===1?'Female':'Male';
      const age=name.startsWith('Auntie')?56:name.startsWith('Grandpa')?73:[31,43,20][i];
      const look={skin:['#e2aa7e','#edb886','#df9a70'][i],hairColor:age>65?'#97888a':'#292235',hair:sex==='Female'?9:3,hat:0,
        facial:0,glasses:0,shirtColor:['#337c80','#c74938','#504b90'][i]};
      return {...local(id+i,name,age,sex,4+i,look),chinaSouth:id,words,activity};
    });
    if(id==='changchun-city'){
      const p=FarmPeople.profile('kite'),age=FarmPeople.age('kite',t);
      if(age!==null&&age>=5)visitors.push({
        ...local('kite',p.first,age,'Female','kite',FarmPeople.appearance('kite',t)),
        cardKey:'kite',historyId:'kite',chinaSouth:id,activity:'tram',
        words:'我是'+p.native+'。欢迎来长春！ I live here. If we hurry, we can catch the 54.'
      });
    }
    return visitors;
  }
  const leave=['Step away',()=>closeModal(),'leave'];
  const visit=id=>{closeModal();FarmGame.visitPlace(id);};
  function meet(p,t){
    show(p.name,'<div class="life-speaker">'+avatar(p,'life-portrait')+text(p.words)+'</div>',
      [p.activity&&['Show me',()=>use({id:p.activity},t),'show'],leave],'talk');
  }
  function train(t,dali){
    const title=dali?'Dali · 大理':'Lijiang · 丽江';
    const album=get('yunnanCards',[]);
    if(!album.includes(title))set('yunnanCards',[...album,title]);
    const root=show(title,canvas(192,102,title)+text(dali?'The three pagodas stand between Cangshan Mountain and Erhai Lake. In the train window they travel backwards.':
      'A red lantern doubles in the canal. On the stone bridge above it, a little girl leans over to count the fish.'),[
      [dali?'Continue to Lijiang':'Return via Dali',()=>train(t,!dali),'next'],['Back to Kunming',()=>closeModal(),'back']]);
    animate(root,(_,i,d)=>{
      const a=FarmPlacesArt.kit(d.canvas);
      peaks(a,t,53);lake(a,t,53);
      if(dali){
        a.r(0,57,192,19,pine);
        for(let x=0;x<192;x+=9)pineTree(a,x,75,12+n(4,x)%10);
        for(const x of [45,96,147])pagoda(a,x,74,x===96?9:6,6);
      }else{
        for(const side of [-1,1])for(let j=0;j<4;j++){
          const x=96+side*(36+j*20),y=53+j*10;
          a.box(x-17,y-31,35,36,brown);a.box(x-15,y-26,30,15,sand);
          for(let k=-11;k<15;k+=6)a.r(x+k,y-26,4,13,dark);
          roof(a,x,y-31,24);a.e(x-14*side,y-13,3,5,vermilion);a.r(x-14*side,y-9,1,3,gold);
        }
        bridge(a,96,85,36);
      }
      a.box(0,89,192,13,cream);a.text(96,93,dali?'DALI':'LIJIANG',brown);
    },0);
  }
  function water(step){
    const done=step===3;
    if(done)FarmLife.event('yuanyang','Guided the water through three terraces in Yuanyang.');
    const root=show('元阳梯田',canvas(152,66,'Water moving through three rice terraces')+
      text(done?'Three blue mirrors. A little frog jumps from the top one and lands two storeys down.':'Which end of the bank has the wooden sluice?'),done?[leave]:[
      ['Left',()=>channel(0),'left'],['Right',()=>channel(1),'right'],leave]);
    function channel(side){
      if(side===1-step%2)return water(step+1);
      show('Rice fields',text('That bank is solid. Look for the little red gate.'),[['Look again',()=>water(step),'again'],leave]);
    }
    animate(root,(p,i)=>{
      p.rect(0,0,152,66,pine);
      for(let j=0;j<3;j++){
        const y=5+19*j,x=j%2?14:126;
        p.rect(9,y,134,17,lime);p.rect(11,y+1,130,13,j<step?'#70cece':sand);
        if(j===step)p.rect(x,y+9,12,9,brick);
        if(j<step)for(let k=0;k<6;k++)p.rect(16+k*20+Math.sin(i*.3+k)*4,y+5+k%4,7,1,cream);
      }
    },95);
  }
  function use(o,t){
    const page=(title,line,action)=>show(title,text(line),[action,leave]);
    switch(o.id){
      case 'tickets':return show('Kunming · 车票',text('Two stops on the postcard train. '+get('yunnanCards',[]).length+' of 2 postcards collected.'),[
        ['Dali · Three Pagodas',()=>train(t,true),'dali'],['Lijiang · Old Town',()=>train(t,false),'lijiang'],leave]);
      case 'water':return water(0);
      case 'tram':return page('Tram 54','The conductor tears a ticket with one hand and offers you the bell cord with the other.',
        ['Ring twice',()=>page('Ding, ding!','The tram sets off past the old film studio. Through the rear window, the street folds into a bright ribbon.'),'ring']);
      case 'film':return page('Changchun Film Studio Museum','On the sound stage, a screen shows someone walking through deep snow. Your job is to record the footsteps.',
        ['Squeeze the bag of starch',()=>page('Take one','Crunch. Crunch. You stop just as the actor stops to look back. The sound engineer gives you a thumbs up.'),'sound']);
      case 'lake':return page('Jingyue Lake · 净月潭',cold(t)?'A row of little snowmen has appeared along the shore. Someone gave each one a pinecone for a hat.':'A boat cuts the reflection of the pines in two. One by one the trees grow back.');
      case 'tower':return page('Taiping Tower','Between the trees a tower rises above the lake. A single bell rings out across the water.',
        ['Walk back to Hongqi Street',()=>visit('changchun-city'),'return']);
      case 'noodles':return page('过桥米线','Clouds of steam roll over the counter. Auntie Luo has set out greens, sliced chicken and a nest of rice noodles.',
        ['Slide in the noodles',()=>page('谢谢。','You wind the first mouthful around your chopsticks. The last noodle slips out and flicks a drop of broth onto your nose.'),'eat']);
      case 'birds':return page('Green Lake',cold(t)?'A gull dips low and vanishes behind the bridge. A moment later it flies out through the arch.':'Water beads on the lotus leaves. A tiny frog jumps into the lake.');
      case 'terraces':return page('Hani rice terraces · Yuanyang','From here you can follow the line of the terraces right up to the village. Look for the narrow channels that carry water down the slope.',
        ['Follow the water',()=>water(0),'water']);
      case 'echo':return page('Between the spires','There’s room for just one voice between these stones.',
        ['Call out',()=>page('你好！','你好！ … 你好！ … 好！'),'call']);
      case 'shilin':return page('Shilin · 石林','Water has worn paths through the limestone. Look up and the sky is a narrow blue river between the peaks.',
        ['Take the road to Yuanyang',()=>visit('yunnan-hills'),'terraces']);
    }
  }
  return {has,make,locals,meet,use};
})();
