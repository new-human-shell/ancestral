/* Briarwood. All scenery is drawn on an integer grid in the same coordinate
   system as the other streets. Only the weather, lamps and water move. */
'use strict';
window.FarmBriarArt=(()=>{
  const ink='#38273c',bark='#6d4134',wood='#a25438',oak='#d4814c',tan='#f8b969',gold='#ffd456',
    cream='#fff5cc',paper='#fffbe6',red='#b8313e',tomato='#fc6943',plum='#803052',sage='#84ac52',
    dark='#184b42',leaf='#34835b',mint='#86cf85',teal='#226471',blue='#437ca2',glass='#8dd8ef',
    fog='#bfdfdb',navy='#263c57',night='#1f203d',slate='#5c6881',lilac='#ac8797',rose='#dc7190',white='#ffffff';
  const noise=(x,y)=>FarmArt.noise(x,y);
  function tools(a){
    const {d,r,e,f,w,h,box,line,stamp,sign,text}=a;
    function shine(x,y,c=gold){
      r(x-2,y,5,1,c);r(x,y-2,1,5,c);r(x,y,1,1,paper);
    }
    function paperSlip(x,y,color=paper){
      box(x,y,18,12,color,bark);for(let i=0;i<3;i++)r(x+3,y+3+i*2,10-i,1,i?slate:plum);
    }
    function gate(x,y,height=21){
      for(const i of [-32,27])box(x+i,y-height,6,height,wood,ink,cream);
      for(const j of [-16,-6])box(x-27,y+j,55,5,tan,bark,cream);
      line(x-26,y-2,x+24,y-17,bark,3);line(x-26,y-3,x+24,y-18,oak,2);
      box(x+19,y-15,8,5,slate);r(x+22,y-14,1,2,gold);
    }
    function barn(x,y){
      e(x,y,43,4,'#303f3b55');
      box(x-37,y-52,74,52,red);
      for(let i=-34;i<34;i+=6)r(x+i,y-50,2,48,tomato);
      f([[x-43,y-46],[x-29,y-67],[x,y-78],[x+29,y-67],[x+43,y-46]],ink);
      f([[x-38,y-46],[x-26,y-64],[x,y-73],[x+26,y-64],[x+38,y-46]],plum);
      f([[x-34,y-46],[x-22,y-62],[x,y-70],[x+22,y-62],[x+34,y-46]],red);
      line(x-28,y-67,x,y-77,tan,2);line(x,y-77,x+27,y-67,tan,2);
      box(x-8,y-64,17,13,ink,cream);
      for(const i of [-34,-3,30])r(x+i,y-46,4,44,cream);
      box(x-17,y-33,34,33,wood,cream);
      line(x-16,y-31,x+13,y-2,cream,2);line(x+13,y-31,x-16,y-2,cream,2);
      r(x-1,y-31,3,31,bark);e(x+4,y-14,2,2,gold);
      stamp('hay',x-29,y+2);
    }
    function camera(x,y){
      line(x,y-26,x-11,y,ink,2);line(x,y-26,x+11,y,ink,2);line(x,y-26,x,y,bark,2);
      box(x-9,y-42,9,8,slate);box(x-15,y-38,30,17,navy);r(x-13,y-36,26,4,tan);
      e(x,y-29,7,7,ink);e(x,y-29,5,5,slate);e(x,y-29,4,4,night);r(x-2,y-32,2,2,glass);
      r(x+9,y-40,4,2,tomato);
    }
    function tower(x,y){
      f([[x-13,y],[x-6,y-52],[x+6,y-52],[x+13,y]],ink);
      f([[x-11,y-1],[x-4,y-50],[x+4,y-50],[x+11,y-1]],cream);
      r(x-7,y-34,15,9,red);r(x-9,y-16,19,7,red);box(x-3,y-10,7,10,navy);
      box(x-9,y-55,19,14,plum);r(x-7,y-52,15,8,gold);r(x-2,y-52,4,8,white);
      r(x-12,y-42,24,3,navy);r(x-1,y-67,2,10,ink);
      f([[x-11,y-54],[x,y-64],[x+11,y-54]],red);
    }
    function camper(x,y,car=false){
      const c=car?red:blue,light=car?tomato:glass;
      e(x,y,44,5,'#33263945');
      for(const a of [-27,24]){
        e(x+a,y-6,9,9,ink);e(x+a,y-6,6,6,navy);e(x+a,y-6,4,4,cream);e(x+a,y-6,2,2,slate);
      }
      if(car){
        box(x-30,y-36,59,26,c);r(x-28,y-34,26,17,glass);r(x+1,y-34,24,17,glass);
        r(x-31,y-37,61,4,light);
      }else{
        box(x-40,y-48,79,36,cream);r(x-36,y-50,70,3,bark);r(x-33,y-51,64,3,cream);
        for(let i=0;i<4;i++)box(x-36+19*i,y-43,17,19,teal,ink,glass);
        r(x-35,y-39,5,13,blue);r(x+25,y-39,9,13,glass);
      }
      box(x-43,y-23,86,15,c);r(x-41,y-22,82,3,light);r(x-43,y-11,86,2,cream);
      for(const a of [-28,25]){
        e(x+a,y-9,10,5,ink);e(x+a,y-6,9,6,ink);e(x+a,y-6,5,5,slate);e(x+a,y-6,3,3,cream);
      }
      r(x+37,y-20,5,5,gold);r(x+1,y-18,6,2,paper);r(x+13,y-22,1,11,navy);
      if(car){e(x+1,y-30,6,4,plum);r(x-1,y-35,2,3,red);r(x-5,y-35,11,1,tomato);}
    }
    function cottage(x,y){
      box(x-32,y-42,65,42,tan);f([[x-38,y-41],[x,y-69],[x+38,y-41]],navy);
      line(x-38,y-42,x,y-69,glass,2);line(x,y-69,x+38,y-42,glass,2);
      a.window(x-27,y-37,30,24,true);
      box(x+9,y-34,18,34,wood);r(x+11,y-32,14,10,gold);r(x+11,y-16,2,2,gold);
      stamp('pot',x-4,y);
    }
    function balloon(x,y,c){
      line(x,y+9,x-2,y+18,ink);line(x-2,y+18,x,y+27,bark);
      e(x,y,8,10,ink);e(x,y,7,9,c);r(x-5,y-5,2,4,cream);r(x-1,y+9,3,3,c);
    }
    function basket(x,y){
      stamp('basket',x,y);r(x-7,y-19,6,13,cream);r(x-7,y-16,6,3,red);r(x-6,y-8,10,4,cream);
    }
    function medals(x,y){
      box(x-18,y-28,37,28,navy,bark,tan);
      for(let i=-1;i<2;i++){
        r(x+i*11-3,y-24,7,12,i<0?tomato:i===0?mint:blue);
        r(x+i*11-1,y-24,2,12,cream);e(x+i*11,y-11,5,5,i<0?oak:i===0?gold:fog);
        shine(x+i*11,y-11,white);
      }
    }
    function cameraFrame(x,y,w,h){
      box(x,y,w,h,cream,bark,tan);r(x+3,y+3,w-6,h-10,glass);r(x+3,y+10,w-6,h-17,sage);
      r(x+6,y+h-5,w-15,1,wood);
    }
    return {shine,gate,barn,camera,tower,camper,cottage,paperSlip,balloon,basket,medals,cameraFrame};
  }
  function floor(canvas,key,targets){
    const a=FarmPlacesArt.kit(canvas),{d,r,e,f,w,h,box,line,stamp,sign,text,flowers,table,lane}=a;
    const {shine,gate,barn,camera,tower,camper,cottage,paperSlip,balloon,basket,medals,cameraFrame}=tools(a);
    const field=key==='fields',nightRoom=key==='signals'||key==='wire';
    function work(x,y,name,c,prop){
      table(x,y,58);prop(x,y-19);sign(x,y-10,name,c);
    }
    if(key==='wire'||key==='kitchen'){
      a.room(key==='wire'?slate:plum,key==='wire'?navy:'#733453',0,77);
      for(const x of [24,118,222])a.window(x,14,68,53,true);
      for(const x of [105,206,316]){
        r(x,0,2,22,ink);e(x,25,7,10,wood);e(x,26,6,8,key==='wire'?gold:tomato);
        e(x-1,28,3,4,cream);e(x,25,22,22,'#ffd1781f');
      }
      a.rug(114,125,121,51,key==='wire'?[navy,blue,cream]:[red,oak,gold]);
      if(key==='wire'){
        for(const [x,name] of [[49,'WEST'],[294,'EAST']])work(x,105,name,teal,(u,v)=>{
          a.books(u-24,v-2,4);paperSlip(u,v-11);stamp('pot',u+24,v-3);
        });
        rectDesk(175,105,'LETTERS');
        work(64,212,'PIPER',plum,(x,y)=>{paperSlip(x-17,y-14);paperSlip(x-4,y-10);e(x+13,y-9,3,3,rose);});
        work(288,210,'FILES',teal,(x,y)=>{cameraFrame(x-19,y-22,29,23);a.books(x+11,y,3);});
      }else{
        stamp('stove',100,79);stamp('shelf',246,79);
        work(56,104,'TEA',teal,(x,y)=>{
          e(x-6,y-8,13,8,mint);e(x-6,y-15,6,3,teal);r(x-15,y-12,19,2,teal);
          r(x-23,y-12,8,5,mint);r(x+11,y-7,8,7,cream);r(x+12,y-6,6,1,bark);
        });
        work(174,109,'PRINT',red,(x,y)=>{
          box(x-24,y-4,47,7,slate);box(x-21,y-40,5,39,ink);box(x-17,y-39,19,4,slate);
          box(x-9,y-36,19,13,bark);r(x-5,y-24,11,5,red);f([[x-5,y-19],[x+6,y-19],[x+17,y-4],[x-14,y-4]],'#ff935999');
          r(x-12,y-2,27,2,paper);
        });
        rectDesk(286,110,'EDIT');
        work(57,210,'ALBUM',red,(x,y)=>{cameraFrame(x-21,y-21,27,23);cameraFrame(x-9,y-22,30,24);});
        work(286,210,'MAP',teal,(x,y)=>{box(x-22,y-22,45,25,paper);line(x-18,y-12,x+12,y-5,leaf);e(x+12,y-5,2,2,red);});
        line(113,17,211,21,gold);
        for(let i=0;i<4;i++)cameraFrame(120+21*i,16+i,15,20);
      }
      function rectDesk(x,y,label){
        work(x,y,label,red,(u,v)=>{
          box(u-26,v-29,52,28,wood);for(let i=0;i<4;i++)for(let j=0;j<2;j++){
            box(u-25+12*i,v-27+j*12,11,11,bark);r(u-23+12*i,v-22+j*12,7,4,cream);
          }
          paperSlip(u-14,v-8);paperSlip(u+5,v-8);
        });
      }
    }else if(key==='signals'){
      a.horizon(45,true);a.fade(40,121,[blue,teal,navy,night]);
      for(let i=0;i<160;i++)r(noise(i,2)%w,42+noise(i,3)%66,3+i%12,1,i%4?blue:fog);
      tower(112,87);
      f([[203,65],[320,65],[305,83],[218,83]],ink);
      f([[206,66],[318,66],[303,80],[218,80]],red);
      box(229,47,63,19,cream);for(let i=0;i<5;i++)box(232+i*12,50,9,9,teal);
      r(258,20,3,29,bark);f([[261,20],[284,24],[261,31]],tomato);
      a.plank(0,91,w,h-91,['#544055','#785360','#a77357']);
      for(let x=2;x<w;x+=33){box(x,80,7,16,bark);r(x+1,80,5,3,tan);line(x+4,85,x+35,85,oak,2);}
      work(54,107,'CALL',teal,(x,y)=>{stamp('phone',x-8,y);paperSlip(x+1,y-11);});
      work(170,108,'RADIO',red,(x,y)=>{box(x-21,y-26,43,26,navy);r(x-17,y-21,23,15,teal);r(x-17,y-14,23,1,mint);
        r(x-11,y-18,1,8,cream);e(x+14,y-15,5,5,gold);r(x+16,y-39,2,14,ink);});
      work(290,109,'MEDALS',teal,medals);
      for(const x of [26,94])box(x,151,6,57,bark);
      line(30,157,97,157,cream);for(let i=0;i<3;i++){
        box(34+i*20,156,19,31,[fog,rose,cream][i]);r(36+i*20,181,15,2,blue);r(40+i*20,153,3,6,wood);
      }
      sign(63,199,'TOWELS',teal);
      work(282,206,'CUFF',teal,(x,y)=>{box(x-20,y-18,41,21,paper);r(x-15,y-11,19,2,navy);e(x+14,y-10,2,2,slate);});
    }else{
      a.meadow(41);lane(4,155,w-4,155,11);lane(w/2,147,w/2,h);
      for(let x=0;x<w+10;x+=44)stamp('fence',x,88);
      for(let x=0;x<w+10;x+=44)if(Math.abs(x-w/2)>36)stamp('fence',x,h-1);
      if(field){
        for(let i=0;i<6;i++){
          const x=targets[i+1].x;
          lane(x,113,x,150,7);flowers(x-38,127,4);flowers(x+25,114,4);
          if(i===0)barn(x,113);
          if(i===1){
            box(x-31,71,62,44,teal);box(x-35,61,70,18,wood);
            a.window(x-25,84,24,21);box(x+5,83,21,32,wood);stamp('phone',x+14,98);
          }
          if(i===2){tower(x,113);stamp('rock',x-18,117);stamp('rock',x+22,115);}
          if(i===3)camper(x,110);
          if(i===4){stamp('pine',x-22,108);stamp('pine',x+22,109);gate(x,116);}
          if(i===5){FarmPlacesArt.swing(a,x,112);balloon(x+31,62,red);}
          sign(x,60,['BARN','POST','COAST','GARDEN','WOODS','YARD'][i],i%2?teal:red);
        }
        lane(121,242,121,157,10);lane(467,227,467,157,8);lane(307,167,307,242,9);
        stamp('cottage',121,252,1);sign(121,209,'KITCHEN',teal);
        camera(307,199);sign(307,198,'MAP',plum);
        line(307,176,229,201,cream);line(229,201,168,182,cream);
        bank(470,244);basket(553,244);
        for(const x of [59,231]){stamp('tree',x,231);stamp('sunflowers',x-17,239);}
        stamp('rock',400,235);flowers(351,244,8);flowers(7,202,7);flowers(374,181,7);flowers(493,228,5);
      }else if(key==='barn'){
        barn(176,110);sign(176,66,'STICKS',teal);
        work(52,108,'DEED',teal,(x,y)=>{paperSlip(x-16,y-11);a.books(x+4,y,4);});
        work(287,109,'BOOTS',plum,(x,y)=>{
          for(let j=-22;j<=18;j+=8){r(x+j,y-14,5,12,bark);r(x+j,y-5,7,5,ink);r(x+j,y-15,5,2,tan);}
        });
        bank(61,210);work(283,209,'EDITOR',teal,(x,y)=>{paperSlip(x-17,y-14);paperSlip(x,y-10);});
        stamp('hay',120,101);stamp('hay',238,100);flowers(118,190,8);flowers(234,215,5);
      }else if(key==='garden'){
        camper(75,109);camera(194,110);sign(194,104,'TIMER',red);
        work(293,107,'ROSES',teal,(x,y)=>{
          for(let i=0;i<22;i++)e(x+Math.sin(i*.57)*18,y-8+Math.cos(i*.57)*6,3,3,[red,cream,rose][i%3]);
        });
        e(54,193,42,16,leaf);e(54,193,40,14,teal);e(56,194,36,11,blue);line(46,192,65,196,oak,3);
        flowers(19,184,5);flowers(69,203,5);stamp('tree',130,96);
        work(284,212,'YOGI',teal,(x,y)=>{stamp('phone',x+9,y);a.books(x-20,y,4);});
        for(let j=0;j<4;j++)flowers(120+j*49,177+(j%2)*22,8);
      }else if(key==='woods'){
        for(let x=12;x<w;x+=28)stamp('pine',x,90+noise(x,3)%24);
        cottage(286,112);camera(57,108);sign(57,101,'OSCAR',teal);
        work(174,110,'COMIC',red,(x,y)=>{box(x-23,y-18,46,21,paper);
          for(let j=0;j<4;j++){box(x-21+11*j,y-16,10,14,fog);r(x-19+11*j,y-11,6,4,ink);}});
        for(let j=0;j<5;j++){const x=20+j*17,y=194+j%2*14;stamp('tree',x,y,j%3);r(x-3,y-7,7,3,tan);}
        stamp('pine',233,101);post(287,209,'OLD ROAD');
      }else{
        FarmPlacesArt.swing(a,60,109);balloon(25,53,rose);balloon(87,45,blue);
        gate(170,105,35);sign(170,71,'FENCE',teal);camper(283,108,true);
        basket(59,209);sign(59,209,'SOCKS',plum);gate(289,206);flowers(218,216,8);flowers(113,198,6);
        for(let i=0;i<5;i++)stamp('fence',250+i*40,214);
      }
      function bank(x,y){
        work(x,y,'BANK',teal,(u,v)=>{box(u-25,v-24,50,25,navy);box(u-19,v-20,34,18,slate);
          e(u-2,v-12,7,7,ink);e(u-2,v-12,5,5,tan);r(u-3,v-16,2,9,wood);r(u-6,v-13,9,2,wood);});
      }
      function post(x,y,name){
        box(x-3,y-34,6,34,bark);sign(x,y-38,name,teal);r(x-8,y-15,16,4,tan);
      }
    }
    sign(w/2,h-25,field?'FARM':'FIELDS',teal);
    f([[w/2-5,h-10],[w/2+5,h-10],[w/2,h-5]],gold);
    if(key==='barn')r(0,0,w,h,'#ffb5472b');
    if(key==='garden')r(0,0,w,h,'#ff784227');
    if(key==='woods')r(0,0,w,h,'#1345392b');
    return function animate(d,p,clock,now,sprites,state){
      const bob=Math.round(Math.sin(clock*3));
      if(key==='signals'){
        const x=112+Math.round(Math.sin(clock)*85);
        p.poly([[112,37],[x,21],[x,50]],'#ffdc7a59');
        for(let i=0;i<24;i++)p.rect((noise(i,8)%w+clock*9)%w,54+i*5%25,6+i%4,1,'#d7faf679');
        p.rect(167,64,5,2,bob?gold:red);
      }
      if(field){
        FarmBriar.rolls.forEach((roll,i)=>{
          if(state.plates?.includes(roll.key)){
            const x=targets[i+1].x;
            p.rect(x-4,49+bob,9,2,cream);p.rect(x,46+bob,1,8,cream);
          }
        });
        if(now.night)sprites.push({y:h+1,draw:()=>p.rect(0,0,w,h,'#24235a49')});
      }
      if(key==='kitchen')for(let j=0;j<4;j++)p.rect(48+Math.sin(clock+j)*3,68-(clock*8+j*5)%21,2,2,'#fffbd599');
      if(key==='garden'){
        for(let i=0;i<5;i++)p.rect(28+i*11+bob,189+(i%3)*4,7,1,glass);
        if(bob===1)p.rect(203,70,4,3,white);
      }
      if(key==='yard'&&state.fence>=3){
        for(let j=0;j<3;j++)p.rect(142,85+j*6,56,1,bob?'#f96367bf':'#ffdccf99');
      }
      if(key==='woods'||key==='garden'||field)for(let j=0;j<13;j++){
        const x=noise(j,81)%w+Math.sin(clock+j)*4,y=94+noise(j,12)%108+Math.cos(clock*2+j)*3;
        p.rect(x,y,2,2,j%3?gold:paper);
      }
      if(nightRoom&&bob===-1)p.rect(19,14,2,2,cream);
    };
  }
  function print(canvas,key,v={},t=0){
    const a=FarmPlacesArt.kit(canvas),{d,r,e,f,w,h,box,line,text,sign,dog,stamp,flowers}=a;
    const {shine,gate,barn,camera,tower,camper,cottage,paperSlip,balloon,basket,medals,cameraFrame}=tools(a);
    const beat=Math.floor(t*7)%4;
    if(['abbey','beam','bay','trail'].includes(key))return familyPrint(a,key);
    if(key==='map'){
      a.fade(0,h,['#f4d488','#f6db95','#f7e1a0','#f5d58a']);
      for(let i=0;i<98;i++)r(noise(i,44)%w,noise(i,8)%h,1+i%5,1,'#b7744444');
      for(let i=0;i<5;i++)for(let j=0;j<8;j++)r(22+i*27+j*3,43-5*Math.sin(i+j/8),2,2,red);
      for(const q of FarmBriar.rolls){
        const x=22+q.i*27,y=43-5*Math.sin(q.i),filled=v.done.includes(q.key);
        box(x-11,8,23,27,paper);r(x-9,10,19,20,[tan,slate,blue,mint,leaf,rose][q.i]);
        dog(['petie','mickey','buddy','yogi','jack','roxy'][q.i],x,29);
        e(x,y,5,5,ink);e(x,y,4,4,filled?teal:red);text(x,y-2,String(q.i+1));
        if(filled)shine(x+9,10,gold);
      }
      box(17,63,30,13,wood);f([[13,64],[32,52],[51,64]],plum);r(25,66,6,10,gold);r(35,66,7,5,cream);
      for(let i=0;i<8;i++)r(47+i*4,69-i*1.6,2,2,red);
      camera(89,85);sign(135,59,'BRIARWOOD',teal);
      return;
    }

    if(key==='stick'){
      const {m,pos,i,contact}=v,unit=10,center=x=>x*unit+unit/2;
      r(0,0,w,h,i===0?'#99c764':i===1?'#c98b56':'#80a499');
      for(let j=0;j<m.h;j++)for(let k=0;k<m.w;k++){
        r(center(k),center(j),1,1,i===1?tan:cream);
        if(i===0&&noise(k,j)%3===0)r(k*10+2,j*10+6,1,2,leaf);
        if(i===1)r(k*10,j*10,10,1,'#67332333');
      }
      for(const [x,y,a,b] of m.walls){
        box(x*10,y*10,a*10,b*10,wood);
        for(let u=x;u<x+a;u++)for(let z=y;z<y+b;z++){
          box(u*10+1,z*10+1,8,8,red,bark,tomato);r(u*10+3,z*10+4,4,1,tan);
        }
      }
      const [u,z,j]=m.end,dx=j?0:Math.round(m.r*unit),dy=j?Math.round(m.r*unit):0;
      box(center(u)-dx-4,center(z)-dy-4,dx*2+9,dy*2+9,dark,cream);
      for(let k=-2;k<=2;k++)e(center(u+k*(1-j)),center(z+k*j),2,2,mint);
      shine(center(u),center(z));
      const [x,y,s]=pos,xx=center(x),yy=center(y),a1=m.r*unit*Math.cos(s*Math.PI/2),b=m.r*unit*Math.sin(s*Math.PI/2);
      dog('petie',xx,yy+7);
      line(xx-a1-1,yy-b-1,xx+a1-1,yy+b-1,ink,3);
      line(xx-a1,yy-b,xx+a1,yy+b,contact?tomato:gold);
      for(const sign of [-1,1])e(xx+sign*a1,yy+sign*b,1,1,contact?red:cream);
      return;
    }
    if(key==='chart'){
      const {q,heard,cursor,bearing}=v,X=x=>18+x*17,Y=y=>19+y*16;
      a.fade(0,h,[night,navy,teal]);
      for(let i=0;i<9;i++){
        text(X(i),4,'ABCDEFGHI'[i],cream);r(X(i),13,1,94,'#afd0db4d');
      }
      for(let j=0;j<6;j++){
        text(5,Y(j)-2,String(j+1),cream);r(11,Y(j),151,1,'#afd0db4d');
        for(let i=0;i<9;i++)r(X(i)-1,Y(j)-1,2,2,glass);
      }
      for(const j of heard){
        const [x,y,dir]=q.stations[j],[u,z]=bearing[dir];
        for(let i=0;i<10;i++){
          const h=x+(i+1)*u,k=y+(i+1)*z;
          if(h<0||h>8||k<0||k>5)break;
          line(X(h-u),Y(k-z),X(h),Y(k),[gold,mint,rose][j],2);
        }
      }
      for(const [j,[x,y]] of q.stations.entries()){
        e(X(x),Y(y),7,7,ink);e(X(x),Y(y),6,6,[gold,mint,rose][j]);text(X(x),Y(y)-2,String(j+1),ink);
      }
      const [x,y]=cursor;
      for(const i of [-1,1])for(const j of [-1,1]){
        r(X(x)+i*7,Y(y)+j*7-(j>0?3:0),2,5,tomato);
        r(X(x)+i*7-(i>0?3:0),Y(y)+j*7,5,2,tomato);
      }
      shine(X(x),Y(y),paper);return;
    }
    if(key==='comic'){
      r(0,0,w,h,bark);r(1,1,w-2,h-2,paper);
      const X=i=>41+i%3*42,Y=i=>21+Math.floor(i/3)*42;
      for(let i=0;i<9;i++){
        const x=X(i),y=Y(i),on=v.path.includes(i);
        box(x-21,y-21,42,42,on?mint:'#f1d3a0',ink);
        for(const dir of v.roads[i]){
          const u=[0,20,0,-20][dir],z=[-20,0,20,0][dir];
          line(x-3,y-3,x+u-3,y+z-3,on?dark:bark,7);
          line(x-1,y-1,x+u-1,y+z-1,on?gold:cream,3);
        }
        box(x-18,y-18,8,9,plum);text(x-14,y-16,String(i+1));
        if(v.path.at(-1)===i)dog('jack',x,y+9);
        else if(on)shine(x,y,gold);
        else for(let j=0;j<3;j++)r(x+7+noise(i,j)%10,y+7+noise(j,i)%10,2,2,oak);
      }
      f([[5,16],[17,21],[5,26]],red);r(16,20,5,3,red);
      a.window(148,94,15,19,true);r(151,103,9,5,cream);r(152,104,2,2,ink);r(157,104,2,2,ink);
      return;
    }
    if(key==='letters'||key==='strip'||key==='bank'||key==='medals'){
      a.plank(0,0,w,h,[bark,wood,oak]);
      if(key==='letters'){
        for(const x of [31,137]){
          box(x-25,14,50,56,teal,ink,gold);text(x,23,x===31?'WEST':'EAST');
          const n=Math.floor((v.i+(x===31?0:1))/2);
          for(let j=0;j<n;j++)paperSlip(x-14+j*4,32+j*8);
        }
        box(61,9,46,60,paper);for(let j=0;j<9;j++)r(66,17+j*5,14+noise(v.i,j)%22,1,slate);
        e(97,57,6,6,red);text(97,55,String(v.i+1));r(84,9,1,60,'#825c4c44');r(61,40,46,1,'#825c4c44');
      }else if(key==='strip'){
        r(0,10,w,45,ink);
        for(let j=0;j<23;j++)for(const y of [12,48])r(j*8+2,y,4,4,tan);
        for(let j=0;j<6;j++){
          const x=16+j*27,on=j<v.strip.length;
          box(x-12,18,25,28,on?[tan,slate,blue,mint,sage,rose][j]:navy);
          if(on)dog(['petie','mickey','buddy','yogi','jack','roxy'][j],x,42);
          else text(x,28,String(j+1));
        }
        r(0,0,w,h,'#c7214444');
        if(v.strip.length<6)r(5+v.strip.length*27,54,23,3,cream);
      }else if(key==='bank'){
        box(10,6,74,57,navy,ink,gold);e(47,35,23,23,ink);e(47,35,20,20,slate);
        for(let j=0;j<6;j++)line(47,35,47+16*Math.cos(j*1.047),35+16*Math.sin(j*1.047),cream,2);
        e(48,36,5,5,gold);dog('petie',125,63,'down',0,2);box(1,58,w-2,18,oak,ink,tan);
        if(v.held==='ball'){e(93,53,8,8,dark);e(94,52,7,7,mint);line(94,46,89,56,cream,2);}
        if(v.held==='steak'){e(90,58,15,4,paper);e(91,55,12,5,red);e(94,54,4,2,cream);}
        text(45,64,'BANK OF PETIE',ink);
      }else{
        for(const x of [35,84,133])medals(x,51);
        sign(84,56,'CAMP BELL',teal);
      }
      return;
    }
    if(key==='camera'){
      a.meadow(22);camper(49,48);
      const X=x=>8+13*x,fraction=Math.min(t/.4,1);
      for(let x=0;x<12;x++){
        box(X(x)-5,80,12,14,x>=5&&x<=9?gold:cream);
        text(X(x)+1,85,String(x),ink);
      }
      for(let j=0;j<3;j++){
        const dogX=[v.b,v.y,v.w][j],prev=v.prev?.[j]??dogX,xx=X(prev+(dogX-prev)*fraction);
        if(j===0&&v.mode==='hide'){
          e(xx,35,6,5,navy);r(xx-2,33,1,2,cream);r(xx+2,33,1,2,cream);
        }else dog(['buddy','yogi','whiskers'][j],xx,76-j*10,prev===dogX||fraction===1?'down':prev<dogX?'right':'left',fraction===1?0:beat);
      }
      for(let i=0;i<4;i++)box(108+i*13,8,11,10,i<v.tick?tomato:cream);
      for(const x of [X(5)-6,X(9)+7])r(x,44,2,34,cream);
      if(v.tick===4&&t>=.37&&t<.43)r(0,0,w,h,'#ffffff88');
      return;
    }
    if(key==='fence'||key==='socks'){
      a.meadow(30);cottage(74,69);
      if(key==='socks'){
        line(15,31,149,31,bark,2);
        for(let i=0;i<4;i++){
          r(29+i*32,28,2,6,bark);
          if(i>=4-v.n&&!(i===3&&v.n===1))continue;
          const x=26+32*i;
          r(x,33,8,10,paper);r(x,35,8,4,red);
          if(!(v.n===1&&i===3)){r(x,42,8,15,paper);r(x,54,15,6,paper);}
        }
        dog('roxy',22,72);basket(148,74);return;
      }
      const {stage,lamps,doors}=v;
      if(stage===0)gate(119,79);
      if(stage===1||stage===2){
        const height=stage===1?21:43;
        for(let x=89;x<99;x+=5)box(x,79-height,6,height,oak,ink,cream);
        const z=Math.min(1,t/1.5),y=77-4*(height+14)*z*(1-z),x=31+108*z;
        e(x,77,9,2,'#26243d45');dog('roxy',x,y,'right',z===1?0:beat);
      }else{
        gate(97,78,36);
        if(stage>=3)for(let i=0;i<4;i++){
          const x=78+i*13,lit=lamps&(1<<i);
          box(x-3,37,8,8,lit?mint:red);if(lit)r(x,45,2,31,'#ff7d4977');
        }
        dog('roxy',stage===0?49:149,76,'left',beat);
      }
      if(stage===2)for(let i=0;i<3;i++){box(5+i*18,7,14,22,doors&(1<<i)?teal:ink);r(10+i*18,15,2,2,gold);}
      return;
    }

    if(key==='portraitAll'){
      // A single negative, made from incompatible dates.
      a.horizon(28,true);a.fade(24,69,[blue,teal,slate]);tower(31,67);
      f([[7,48],[58,48],[49,57],[18,57]],red);r(16,42,24,6,cream);
      r(0,58,w,51,sage);camper(127,65);cottage(82,74);stamp('stove',59,79);
      gate(136,86);stamp('tree',6,80);flowers(12,90,11);flowers(98,94,14);
      for(const [j,name] of ['petie','charles','mickey','piper','yogi','buddy','whiskers','archie','jack','oscar','roxy'].entries()){
        const x=j<6?25+j*23:34+(j-6)*25,y=j<6?79:98;
        e(x,y,10,2,'#49295b55');dog(name,x,y);
      }
      r(11,74,31,2,bark);r(143,99,11,3,cream);r(143,96,4,3,red);
      if(v.ribbon){e(145,15,11,11,teal);e(145,15,8,8,blue);shine(145,15,cream);
        f([[136,19],[145,22],[136,40],[134,33],[128,33]],teal);}
      if(v.later)e(19,98,6,9,'#824229a0');
      for(let i=0;i<90;i++)r(noise(i,2)%w,noise(i,1)%h,1+i%3,1,'#ffdf9840');
      for(const y of [0,h-5])r(0,y,w,5,cream);
      for(const x of [0,w-5])r(x,0,5,h,cream);
      const alpha=v.duration?Math.min(1,Math.max(0,(4.1-t)/3.6)):0;
      d.save();d.globalAlpha=alpha;r(0,0,w,h,plum);d.restore();
      return;
    }
    if(key==='towels'){
      a.room(teal,leaf,0,43);
      stamp('stove',24,62);dog('buddy',59,66,'right',0,2);dog('whiskers',115,68,'down',0,2);
      for(let i=0;i<=v.n;i++){
        box(87,53+i*3,54,10,[cream,rose,glass][i]);
        r(91,56+i*3,46,1,plum);
      }
      box(91,26-v.n,48,11,fog);r(95,29-v.n,39,3,paper);return;
    }
    if(key==='snapshot'){
      const name=v.dog;
      if(v.room==='wire'){
        // Only Mickey's portrait survives. Charlie is a drawing on a
        // loose page. The postmark, creases and paw belong to Piper's note.
        a.room('#567567',bark,0,52);
        a.window(11,6,53,37,true);a.books(116,35,6);
        for(let i=0;i<3;i++)box(92,36+4*i,70,5,[teal,plum,oak][i],ink,paper);
        a.table(83,79,156);
        if(name==='charles'){
          box(55,9,55,59,paper,oak,cream);
          for(let j=0;j<8;j++)r(58,17+j*6,49,1,'#c3bda3');
          text(82,14,'CHARLIE',bark);dog(name,82,62,'down',0,2);
          for(const dx of [-10,9]){
            e(130+dx,66,8,6,ink);e(130+dx,66,6,4,glass);
            line(127+dx,65,131+dx,62,paper);
          }
          r(127,65,7,2,ink);line(112,65,103,55,ink,2);
        }else{
          dog(name,70,72,'down',0,3);
          box(87,49,58,26,leaf,ink);box(89,51,54,22,paper,sage);
          line(90,52,113,63,oak);line(141,52,113,63,oak);
          r(111,52,1,20,'#d9c49f');r(123,52,1,20,'#d9c49f');
          r(90,62,52,1,'#d9c49f');
          for(const [u,b] of [[107,60],[111,58],[115,58],[119,60]])e(u,b,1,2,teal);
          e(113,65,4,3,teal);r(111,62,5,3,teal);
          box(132,53,9,8,red,bark,cream);e(136,57,2,2,gold);
          if(name==='mickey'){
            e(91,63,8,5,bark);e(91,62,7,5,cream);
            for(let i=0;i<2;i++)r(89+i*4,63,1,3,oak);
          }else{paperSlip(19,62);paperSlip(21,57);paperSlip(24,52);}
        }
      }else if(v.room==='signals'){
        a.horizon(30,true);a.fade(30,h,[blue,teal,navy]);tower(140,68);
        for(let j=0;j<10;j++)box(-1+j*18,62,19,29,wood,bark,tan);
        box(12,33,46,32,bark,ink,oak);r(15,36,40,5,gold);
        for(let j=0;j<7;j++)r(16+j*4,45,2,15,ink);
        e(48,53,5,5,ink);e(48,53,3,3,cream);r(18,14,2,20,ink);
        dog(name,88,77,'down',0,3);paperSlip(119,68);
      }else if(v.room==='woods'){
        a.meadow(24);for(let j=0;j<6;j++)stamp('pine',j*30,46+j%2*6);
        a.lane(117,54,30,88,13);cottage(125,63);
        dog(name,66,76,'down',0,3);
        if(name==='archie')dog('jack',128,44);
        if(name!=='oscar'){
          box(82,56,35,20,paper,bark);
          for(let j=0;j<3;j++)box(84+j*11,58,10,16,cream,bark);
          line(86,68,113,62,teal,2);line(106,73,129,57,bark,3);line(106,73,129,57,gold);
        }
        flowers(4,78,8);
      }else{
        a.meadow(25);flowers(4,77,10);flowers(126,79,10);
        if(v.room==='garden'){
          camper(95,60);dog('yogi',60,74,'down',0,2);dog('whiskers',88,74,'down',0,2);
          f([[96,88],[104,78],[107,71],[118,71],[120,79],[130,88]],'#2b24365c');
          e(113,70,7,4,'#2b24365c');
        }else if(v.room==='barn'){
          barn(114,78);dog(name,56,73,'down',0,3);
          line(0,66,167,52,ink,5);line(0,67,167,53,oak,3);line(139,56,149,47,bark,3);
        }else{
          FarmPlacesArt.swing(a,43,67);gate(109,71,26);
          e(107,74,17,4,'#33342d66');dog(name,106,41,'right',1,2);
          for(let j=0;j<3;j++)r(73-j*4,22+j*5,12,1,cream);
        }
      }
      // Warm stock, a few pinholes and the four paper corners.
      r(0,0,w,h,'#efaf6333');
      for(let i=0;i<75;i++)r(noise(i,2)%w,noise(i,3)%h,1,1,'#fff9e358');
      for(const x of [0,w-1])for(const y of [0,h-1]){
        const dx=x?-1:1,dy=y?-1:1;
        f([[x,y],[x+dx*11,y],[x,y+dy*11]],bark);
        f([[x,y],[x+dx*9,y],[x,y+dy*9]],tan);
      }
      return;
    }
    if(key==='portrait'){
      a.meadow(24);flowers(7,54,11);flowers(111,56,12);
      e(83,69,27,5,dark);dog(v.dog,84,70,'down',0,3);
      if(v.dog==='petie'){line(15,63,143,47,ink,4);line(15,64,143,48,oak,2);}
      if(v.dog==='roxy'){balloon(111,29,red);basket(123,73);}
      if(v.dog==='archie'){paperSlip(95,59);line(104,64,122,47,gold,2);}
      return;
    }
    if(key==='plate'){
      const group={barn:['petie'],wire:['charles','mickey','piper'],signals:['buddy','yogi','whiskers'],
        garden:['yogi','whiskers','buddy'],woods:['oscar','jack','archie'],yard:['roxy']};
      if(v.room==='wire'){
        a.room(slate,navy,0,41);a.window(54,4,57,29,true);a.table(84,56,84);a.books(47,32,4);paperSlip(93,25);
      }else if(v.room==='signals'){
        a.horizon(28,true);a.fade(27,h,[blue,teal,navy]);tower(30,58);
        f([[17,52],[151,52],[136,70],[33,70]],ink);f([[21,54],[147,54],[135,67],[34,67]],red);
        r(35,52,100,3,cream);text(83,59,'LAUNCH 3');
      }else{
        a.meadow(24);
        if(v.room==='garden')camper(85,56);
        if(v.room==='barn')barn(84,62);
        if(v.room==='yard'){gate(115,65);FarmPlacesArt.swing(a,47,66);balloon(137,21,tomato);}
        if(v.room==='woods'){for(let x=10;x<w;x+=30)stamp('pine',x,51);cottage(113,67);}
      }
      const names=group[v.room];
      for(const [i,name] of names.entries()){
        const x=names.length===1?84:42+i*42;
        dog(name,x,v.room==='signals'?54:66,'down',0,2);
      }
      if(v.room==='barn'){line(0,66,164,49,bark,4);line(1,66,164,49,gold,1);}
      if(v.room==='yard'){d.save();d.globalAlpha=.6;dog('roxy',147,64,'down',0,2);d.restore();}
      r(0,0,w,h,'#ffb38430');r(0,h-4,w,4,cream);r(0,0,w,3,cream);
    }

  }
  // Horizontal notches show the ends of the crossing logs. Use the same
  // timber and mortar palette inside the cabin and along the porch.
  function logs(a,left,top,w,rows){
    const {r,e,box}=a;
    for(let i=0;i<rows;i++){
      const y=top+i*7;
      box(left-2,y,w+4,8,i%2?wood:'#995237',bark,oak);
      r(left,y+2,w,1,i%2?'#dd8050':'#c57145');
      for(let x=left+6;x<left+w-18;x+=22){
        const v=noise(i,x);r(x,y+3+(v%3),4+v%10,1,v%2?oak:'#884832');
      }
      for(const x of [left,left+w-1]){
        e(x,y+3,4,4,bark);e(x,y+3,3,3,oak);e(x,y+3,2,2,tan);r(x-1,y+3,2,1,wood);
      }
    }
  }
  function stone(a,x,y,w,h){
    const {r}=a;
    r(x,y,w,h,ink);
    for(let v=y+1;v<y+h-3;v+=5){
      for(let u=x+1;u<x+w-2;){
        const n=noise(u,v),size=Math.min(x+w-u-1,6+n%9);
        r(u,v,size-1,4,['#76636a','#8a7971','#a08877','#8e7872'][n%4]);
        r(u+1,v,size-2,1,'#c3ab91');u+=size;
      }
    }
  }
  function farm(canvas,t){
    const a=FarmPlacesArt.kit(canvas),{r,e,f,w,h,box,line,stamp,flowers,lane,sign,text,table}=a;
    const {gate,barn,paperSlip}=tools(a);
    a.meadow(54,t.night);
    const winter=t.month===11||t.month<2;
    // A distant fenceline vanishes behind the houses.
    for(let x=0;x<w;x+=28){
      box(x,91,28,4,oak,bark,tan);box(x,99,28,4,oak,bark,tan);
      box(x,86,5,20,wood,bark,tan);
    }
    for(const x of [7,94,116,337,401,487,564,588,603,809,835,954]){
      stamp('tree',x,108+noise(x,63)%12,1);
      flowers(x-11,114,7);
    }
    for(const [x,y,u,v,b] of [[222,306,222,132,14],[38,179,354,179,11],[354,179,501,168,11],
      [501,168,627,188,11],[627,188,892,174,11],[713,185,713,127,13],[895,174,895,135,8],
      [326,177,326,249,7],[40,180,40,224,6],[108,182,108,247,6]]){
      lane(x,y,u,v,b);
    }
    function pane(x,y,c,shade){
      box(x-4,y,28,23,shade,ink);
      for(let i=0;i<6;i++)r(x-3,y+2+i*3,26,1,'#ffffff33');
      box(x,y,20,23,t.night?'#be642c':teal,ink,c);
      r(x+2,y+2,16,18,t.night?'#ffb74f':'#679bab');
      r(x+2,y+4,16,6,t.night?'#ffe18b':'#9bcbd4');
      r(x+9,y+1,2,20,c);r(x+1,y+10,18,2,c);r(x-1,y+21,22,3,c);
      r(x+3,y+3,4,1,cream);r(x+12,y+12,3,1,cream);
    }
    function pitch(x,y,half,rise,tile,lit,trim){
      for(let i=0;i<rise;i++){
        const span=Math.floor(i*half/rise);
        r(x-span,y+i,2*span+1,1,i%5===0?tile:lit);
      }
      for(const side of [-1,1]){
        line(x,y-2,x+side*half,y+rise-1,ink,4);
        line(x,y-1,x+side*half,y+rise,trim,2);
      }
    }
    function porch(x,y,half,c,shade){
      e(x,y+2,half+6,5,'#322b3544');
      box(x-half,y-7,2*half,10,shade,ink,c);
      for(const side of [-1,1]){
        for(let n=20;n<half;n+=5)r(x+side*n-1,y-17,2,11,c);
        const left=x+(side===1?17:-half);
        box(left,y-20,half-17,4,c,shade,cream);
        for(const n of [18,half-3]){
          const u=x+side*n;
          box(u-3,y-39,6,33,c,shade,cream);box(u-4,y-12,8,7,c,shade);
        }
        flowers(x+(side===1?25:-half),y+3,Math.floor((half-25)/4));
      }
      for(let n=0;n<4;n++)box(x-14-n*2,y-7+n*4,28+n*4,5,oak,bark,tan);
    }
    function door(x,y,c){
      box(x-13,y-38,26,33,c,ink);
      box(x-10,y-35,20,30,wood,bark,oak);box(x-7,y-33,14,14,t.night?gold:glass,bark);
      r(x,y-32,1,12,bark);r(x-7,y-27,14,1,bark);
      for(const side of [-1,1])box(x+side*4-2,y-16,5,8,wood,bark,oak);
      r(x+6,y-18,2,3,gold);
    }
    // Helen's weatherboard farmhouse, white porch rails and paired gables.
    stone(a,272,21,16,55);box(270,20,20,4,plum);
    box(127,48,190,83,dark);stone(a,127,119,190,13);
    for(let y=50;y<118;y+=4){r(129,y,186,3,'#52986a');r(129,y,186,1,'#86bf77');}
    for(const x of [129,312])r(x,49,3,75,cream);
    for(const x of [143,178,212,246,281])pane(x,60,cream,dark);
    for(const x of [156,267])pane(x,98,cream,dark);
    // Slate shingles and offset seams.
    for(let i=0;i<25;i++){
      const u=140-i,v=304+i;
      r(u,30+i,v-u,1,i%4===3?ink:i%4===0?'#7b7586':'#4e4d64');
      if(i%4!==3)for(let n=u+3+Math.floor(i/4)%2*5;n<v;n+=10)r(n,30+i,1,1,night);
    }
    box(116,54,211,4,cream,ink);
    for(const x of [153,291]){
      pitch(x,16,35,39,dark,'#51925f',cream);
      e(x,41,9,9,cream);e(x,41,7,7,dark);e(x,41,5,5,t.night?gold:glass);
      r(x,35,1,12,cream);r(x-6,41,12,1,cream);
    }
    door(222,131,cream);porch(222,131,99,cream,dark);
    f([[129,84],[314,84],[330,97],[114,97]],ink);
    f([[130,85],[313,85],[326,95],[118,95]],'#397465');
    for(let x=134;x<314;x+=7)line(x,85,x-4,94,'#77a578');
    r(116,96,211,2,cream);pitch(222,75,31,20,dark,leaf,cream);
    sign(222,84,'HELEN',dark);
    for(const x of [181,261])box(x,98,5,28,cream,dark);
    // Roof, cedar and stone all meet at the eaves of the hand-built cabin.
    stone(a,633,33,23,93);box(630,29,29,6,slate,ink,tan);
    stone(a,629,116,168,15);logs(a,630,68,165,8);
    for(let i=0;i<35;i++){
      const x=639-Math.floor(i*.6),y=39+i;
      r(x,y,(713-x)*2,1,[ink,'#62535a','#554555','#4e404a','#4e404a'][i%5]);
      if(i%5)for(let u=x+3;u<1422-x;u+=8)r(u,y,1,1,ink);
    }
    box(617,72,192,5,bark,ink,tan);
    pitch(713,18,59,56,bark,wood,tan);
    line(712,21,712,74,bark,4);
    box(692,44,42,30,oak,bark,tan);
    for(const x of [696,714]){box(x,48,16,21,t.night?gold:glass,ink);r(x+7,49,2,20,bark);r(x+1,58,14,2,bark);}
    pane(654,95,tan,bark);pane(752,95,tan,bark);door(713,131,tan);
    porch(713,131,87,tan,bark);
    for(const u of [638,691,730,783])box(u,87,6,37,wood,bark,tan);
    for(let i=0;i<13;i++)r(633-i,79+i,160+i*2,1,i%4?plum:bark);
    box(618,90,190,5,wood,ink,tan);sign(713,82,'BETH   JERRY',bark);
    r(709,88,5,1,cream);r(711,86,1,5,cream);
    for(const x of [630,794])for(let n=0;n<4;n++){
      const y=99+n*7;
      e(x,y,4,4,bark);e(x,y,3,3,oak);e(x,y,2,2,tan);r(x-1,y,2,1,wood);
    }
    for(const u of [674,746]){box(u,95,4,7,ink);box(u-1,101,7,10,gold,ink,tan);r(u+1,103,2,6,cream);}
    // The laying boxes face the path on the cabin's right.
    for(const x of [859,923])box(x,94,7,38,wood,bark,tan);
    box(854,85,80,36,red,ink,tomato);
    for(let x=859;x<933;x+=6)r(x,86,1,34,plum);
    pitch(894,61,49,25,plum,red,cream);
    box(884,98,21,24,night,bark);box(875,90,39,7,tan,bark);
    box(880,122,31,4,oak,bark,tan);
    text(894,91,'EGGS',bark);
    for(let y=120;y<=140;y+=4)box(883,y,22,5,oak,bark,tan);
    for(const x of [864,913]){box(x,103,13,10,gold,bark);r(x+6,104,1,8,bark);}
    stamp('hay',930,140);flowers(842,134,5);flowers(921,137,5);
    barn(62,132);sign(62,99,'STICKS',plum);
    table(107,247,61);paperSlip(89,212);paperSlip(103,215);sign(107,225,'LETTERS',teal);
    table(365,132,59);box(350,95,31,17,red);r(352,97,27,13,cream);r(365,97,1,12,wood);text(365,101,'DOGS',ink);
    table(442,132,68);box(420,89,44,27,navy);r(424,92,21,10,tan);e(456,103,5,5,slate);sign(442,108,'RADIO',bark);
    table(523,132,63);box(501,94,44,21,cream);r(507,97,6,13,leaf);r(511,104,26,2,red);r(535,98,2,8,red);
    gate(326,246,29);sign(326,206,'FIELDS',leaf);
    for(const x of [282,605]){
      box(x,141,5,28,wood,ink,tan);sign(x,139,'CABIN',teal);
      f([[x+14,138],[x+23,145],[x+14,152]],teal);
    }
    box(781,145,5,24,wood,ink,tan);sign(782,145,'HENS',teal);
    f([[795,144],[804,151],[795,158]],teal);
    for(const [x,y] of [[470,251],[478,248],[475,244]])e(x,y,86,31,y===251?leaf:y===248?teal:'#4baabe');
    for(let i=0;i<53;i++){
      const x=409+noise(i,21)%125,y=225+noise(i,22)%39;
      r(x,y,3+i%7,1,'#acd6c7');
      if(i%8===0){e(x,y,5,2,leaf);e(x+2,y-2,2,2,cream);r(x+1,y-3,2,1,rose);}
    }
    for(const x of [9,151,373,565,586,651,784,804,953])stamp('tree',x,288,1);
    for(let x=0;x<w;x+=44)if(Math.abs(x-222)>39)stamp('fence',x,h-3);
    for(const x of [17,81,139,252,317,371,554,614,672,746,828,897])flowers(x,263+noise(x,11)%29,9);
    sign(222,291,'BRIARWOOD',dark);
    for(const x of [593,626,761,801,866,930]){
      stamp('pot',x,224+noise(x,16)%18);
      if(!winter)flowers(x-9,216+noise(x,16)%18,6);
    }
    return function animate(p,clock,now,sprites,fed){
      for(let i=0;i<10;i++){
        const x=408+i*13+Math.sin(clock+i)*4,y=233+(i*9)%32;
        p.rect(x,y,6,1,'#e6fff3');
      }
      for(const x of [281,645]){
        for(let i=0;i<5;i++){
          const k=(clock*.32+i*.2)%1;
          p.ellipse(x+Math.sin(k*5+clock)*4,26-k*29,2+k*5,2+k*3,'#fff6dc42');
        }
      }
      if(fed)for(let i=0;i<21;i++)p.rect(872+noise(91,i)%44,161+noise(i,51)%15,2,1,gold);
      for(let i=0;i<6;i++){
        const wave=clock*(.62+i*.06)+i*5,dir=Math.cos(wave)>0?1:-1;
        const x=(fed?874+i%3*20:834+i*19)+Math.sin(wave)*(fed?4:12);
        const y=(fed?159+Math.floor(i/3)*14:150+i%3*15)+Math.cos(wave*.6)*3;
        sprites.push({y,draw:()=>hen(p,x,y,dir,i,clock)});
      }
      p.rect(439,96,3,2,Math.floor(clock*2)%2?gold:red);
      if(now.night)sprites.push({y:h+1,draw:()=>p.rect(0,0,w,h,'#24235a49')});
    };
  }
  function hen(p,x,y,dir,i,t){
    const {rect:r,ellipse:e}=p;
    const color=i%2?cream:oak,shadow=i%2?'#c3a987':wood,peck=Math.sin(t*4+i)>0.65;
    const u=x+(peck?7:5)*dir,v=y-(peck?4:11);
    e(x,y+1,8,2,'#452d354c');
    for(const s of [-1,1])r(x+s*2,y-3,1,3+(Math.sin(t*6+i)*s>0?1:0),bark);
    r(x-dir*8,y-10,3,5,bark);r(x-dir*8,y-10,2,2,shadow);
    e(x,y-6,6,5,ink);e(x,y-6,5,4,color);e(x-dir,y-6,3,2,shadow);
    e(u,v,4,4,ink);e(u,v,3,3,color);r(u-2,v-5,4,3,red);r(u+dir,v-1,1,2,ink);r(u+dir*3,v+1,2,1,gold);
  }
  function cabin(canvas,t){
    const a=FarmPlacesArt.kit(canvas),{r,e,f,w,h,box,line,stamp,table,sign,books}=a;
    const {cameraFrame,basket}=tools(a);
    a.room(wood,tan,0,84);
    logs(a,12,7,w-24,11);
    for(const x of [12,113,230,330])box(x,6,7,81,bark,ink,oak);
    a.rug(106,113,139,62,[teal,'#428f86',cream]);
    a.rug(143,217,62,19);
    for(const x of [84,236])a.window(x,19,27,39,t.night);
    for(const x of [86,238]){r(x,60,25,3,wood);stamp('pot',x+11,65);}
    // Above the hearth, each course of stone projects a little farther.
    stone(a,148,6,52,70);stone(a,138,43,72,57);
    stone(a,134,95,80,13);
    box(130,43,88,8,bark,ink,oak);box(133,50,82,5,wood,bark,tan);
    box(150,60,48,36,bark,ink);box(154,63,40,33,night);
    line(158,92,188,88,wood,5);line(158,88,188,92,bark,4);
    for(let x=158;x<195;x+=7)r(x,88,3,3,red);
    e(174,25,14,14,ink);e(174,25,12,12,oak);e(174,25,10,10,cream);
    for(let i=0;i<12;i++)r(174+Math.sin(i*Math.PI/6)*8,25+Math.cos(i*Math.PI/6)*8,1,1,bark);
    for(const [x,c] of [[38,red],[67,rose],[279,teal],[307,navy]]){
      cameraFrame(x-12,33,24,27);
      if(x<260){r(x-6,44,12,1,c);e(x,42,3,3,oak);r(x-2,45,5,6,c);}
      else{r(x-9,45,18,6,blue);r(x-5,43,3,5,paper);e(x+4,40,2,2,gold);}
    }
    table(58,106,69);table(292,106,65);
    books(28,83,4);books(303,83,4);cameraFrame(46,64,26,20);cameraFrame(273,64,26,20);
    sign(58,85,'ABBEY',plum);sign(292,85,'EILEEN',teal);
    // Offcuts and a woodworker’s marking gauge.
    logs(a,23,169,41,4);line(28,179,52,163,tan,3);line(44,160,58,169,bark,4);
    for(const x of [18,66,266,312])stamp('pot',x,220);
    table(286,203,64);basket(282,180);
    for(let i=0;i<3;i++)e(277+i*5,164+i%2,3,4,cream);
    box(156,233,36,8,wood,bark,tan);
    return (d,p,c,now,sprites,s)=>{
      const pulse=Math.sin(2*c);
      p.ellipse(174,102,37+pulse*4,15,'#ffbb3425');
      for(let i=0;i<7;i++){
        const x=159+i*5,y=79+5*Math.sin(c*3+i*3);
        p.poly([[x-3,88],[x+1,y],[x+5,88]],tomato);
        p.poly([[x-1,89],[x+2,y+4],[x+4,89]],gold);
      }
      if(s.eggs===FarmDogs.day(now)){
        for(let i=0;i<3;i++)p.ellipse(297+i*5,177+i%2,3,4,paper);
      }
      const mins=now.minutes;
      for(const [angle,l] of [[mins*Math.PI/360,5],[mins*Math.PI/30,8]]){
        for(let j=0;j<l;j++)p.rect(174+Math.sin(angle)*j,25-Math.cos(angle)*j,1,1,ink);
      }
    };
  }
  function pack(p,actor,x,y){
    const r=p.rect;
    if(actor.face==='down'){
      for(const side of [-1,1]){
        r(x+side*5-1,y-14,3,7,dark);r(x+side*5,y-13,1,4,'#8ca66d');r(x+side*5-1,y-9,3,1,'#c49951');
      }
      return;
    }
    const side=actor.face==='right'?-1:actor.face==='left'?1:0;
    const u=x+(side?side*7-3:-6),w=side?7:12;
    r(u,y-16,w,12,ink);r(u+1,y-15,w-2,10,dark);
    r(u+1,y-14,w-2,3,'#54734b');r(u+1,y-10,w-2,1,'#86a766');r(u+2,y-11,2,2,tan);
  }
  const abbey=()=>({...AvatarMaker.preset(3,'Female'),hair:9,hairColor:'#976541',
        skin:'#efc29c',glasses:6,glassesColor:'#211c27',shirt:6,shirtColor:'#36785b',pants:7,pantsColor:'#36785b'});
  function familyPrint(a,key){
    const {d,r,e,f,w,h,box,line,text}=a;
    a.horizon(37,false);r(0,37,w,h-37,sage);
    if(key==='bay'){
      r(0,36,w,h-36,teal);r(0,39,w,17,'#4e99bb');
      f([[0,19],[23,27],[43,42],[82,56],[0,62]],dark);
      f([[0,28],[19,33],[61,54],[0,59]],leaf);
      for(let i=0;i<32;i++)r(noise(i,5)%w,42+noise(i,6)%32,4+i%12,1,'#9fd4cc');
      for(const [x,y] of [[95,47],[117,52],[146,43]]){
        f([[x-7,y],[x+7,y],[x+3,y+3],[x-4,y+3]],ink);
        r(x,y-14,1,15,bark);f([[x-1,y-14],[x-1,y-2],[x-6,y-2]],cream);
      }
      box(20,23,16,10,cream);f([[18,24],[28,16],[38,24]],red);r(25,27,3,6,ink);
      r(0,h-12,w,12,cream);text(w/2,h-8,'BODEGA BAY',bark);
    }else if(key==='beam'){
      a.fade(0,h,['#526173','#84919a','#aec9c2']);
      for(const x of [4,40,76,112,148]){box(x,4,30,25,glass,navy);r(x+14,4,1,24,cream);}
      box(10,61,w-20,15,blue,navy,glass);
      for(const x of [31,w-33])box(x,46,5,23,plum);
      box(15,46,w-30,6,tan,bark,cream);
      // A still from the balance beam. One raised foot, wrists just above the shoulders.
      const x=84;
      line(x,44,x-1,30,oak,3);line(x,33,x+13,29,oak,3);line(x+13,29,x+18,37,oak,3);
      line(x-1,23,x-13,18,oak,3);line(x-13,18,x-20,11,oak,3);
      line(x+3,23,x+16,18,oak,3);line(x+16,18,x+22,10,oak,3);
      box(x-2,20,8,13,teal,navy,glass);r(x-2,32,9,3,navy);
      e(x+1,15,6,6,bark);e(x-4,10,3,3,bark);e(x+3,16,4,4,tan);r(x+4,15,1,1,ink);
    }else{
      for(let i=0;i<5;i++)a.stamp('tree',i*41,54,1);
      a.flowers(3,63,39);
      const look=key==='abbey'?abbey():
        {...AvatarMaker.preset(1,'Male'),hair:27,hairColor:'#dbab62',skin:'#f8cfaa',glasses:2,glassesColor:ink,
          shirt:0,shirtColor:'#a5a8ae',pantsColor:'#475442'};
      const actor=FarmSprites.create(look,0).frame('down',0);
      d.drawImage(actor,60,6,48,64);
      if(key==='trail'){
        d.save();d.scale(2,2);pack(FarmArt.brush(d),{face:'down'},42,34);d.restore();
      }
    }
  }
  return {floor,print,farm,cabin,pack,abbey};
})();
