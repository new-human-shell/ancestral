/* The kitchen is close enough to hear a teaspoon hit the sink.
   All sound and picture props are drawn here or played by FarmDevices. */
'use strict';
window.FarmHoursArt=(()=>{
  const ink='#332137',wine='#73384b',red='#be4450',pink='#eb7765',plum='#5c446c',lav='#b289b6';
  const dark='#253347',blue='#376079',sea='#28716f',mint='#6db79f',green='#478058',leaf='#9eb954';
  const oak='#834035',wood='#b76b48',peach='#e8935c',gold='#ffca69',cream='#ffedbc',ivory='#fff6df';
  const noise=(x,y)=>FarmArt.noise(x,y),wave=(v,h=1)=>Math.round(Math.sin(v)*h);
  const cache=new Map();
  function sprite(k){
    if(!cache.has(k)){
      const sex=k==='jason'?'Male':'Female';
      const appearance=AvatarMaker.namedPreset(k,sex);
      cache.set(k,FarmSprites.create(appearance,0,k==='luna'?3:32,false));
    }
    return cache.get(k);
  }
  function face(d,who,x,y,w,dir='down',step=0){
    d.imageSmoothingEnabled=false;
    d.drawImage(sprite(who).frame(dir,step),x-(w>>1),y-Math.round(w*4/3),w,Math.round(w*4/3));
  }
  function wheel(a,x,y,radius,n){
    const {r,e,line}=a;
    e(x,y,radius+1,radius+1,ink);e(x,y,radius,radius,lav);e(x,y,radius-2,radius-2,dark);
    for(let i=0;i<5;i++){
      const s=n+i*1.257;
      line(x,y,x+wave(s,radius-1),y+wave(s+1.57,radius-1),lav,2);
    }
    e(x,y,3,3,cream);r(x-1,y-1,2,2,wine);
  }
  function tape(a,x,y,n,live=false){
    const {box,r}=a;
    box(x-26,y-28,53,28,blue,ink,mint);
    box(x-23,y-26,46,15,dark,ink,sea);
    for(let i=-1;i<=1;i+=2)wheel(a,x+i*13,y-21,10,n*.15);
    for(let i=0;i<5;i++)box(x-21+9*i,y-8,8,6,[red,mint,gold,cream,live?pink:sea][i],ink);
    r(x-20,y-14,40,1,ivory);
  }
  function book(a,x,y,w,h,angle=0){
    const {box,r}=a,b=x-w;
    box(b-2,y-h,w*2+4,h+3,red,ink,peach);
    for(let j=0;j<2;j++){
      const l=b+j*w;
      box(l,y-h+1,w,h,cream,wood,ivory);r(l+1,y-h+2,w-3,h-4,ivory);
      for(let i=0;i<(h-5)/4;i++)r(l+2,y-h+4+i*4,w-6-noise(i,j)%4,1,i===angle?red:wood);
    }
    r(x,y-h+1,1,h-1,peach);r(x-3,y-4,2,9,red);
  }
  function terminal(a,x,y,w=56,h=39,tag='CC'){
    const {box,r,text}=a;
    r(x-4,y-9,8,9,dark);box(x-16,y-4,32,5,blue,ink,mint);
    box(x-(w>>1),y-h-8,w,h,blue,ink,mint);box(x-(w>>1)+4,y-h-4,w-8,h-8,dark,ink,sea);
    text(x,y-h+1,tag,cream);
    r(x-14,y-21,24,2,mint);r(x-14,y-17,16,2,mint);
    box(x-23,y-2,45,7,blue,ink,mint);
    for(let i=0;i<9;i++)r(x-20+5*i,y,3,2,cream);
  }
  function tin(a,x,y,open){
    const {r,e,box}=a;
    e(x,y,26,4,'#2d1d3766');
    box(x-22,y-17,45,17,red,wine,pink);r(x-21,y-6,43,2,gold);
    if(open){
      box(x-22,y-37,45,24,pink,wine,cream);box(x-19,y-34,39,19,red,wine,gold);
      box(x-22,y-18,45,10,oak,wine,cream);
      for(let i=0;i<6;i++)r(x-18+i*6,y-21-i%3,5,12+i%3, [cream,mint,lav][i%3]);
    }else box(x-23,y-19,47,6,pink,wine,cream);
    r(x-9,y-10,18,8,cream);a.text(x,y-9,'7 10',wine);
  }
  function mug(a,x,y,n,color){
    const {r,e,box}=a;
    e(x,y,12,2,'#351a2b68');e(x+9,y-7,5,5,color);e(x+9,y-7,3,3,oak);
    box(x-8,y-14,17,14,color,wine);r(x-6,y-12,3,10,'#fff6de6a');
    e(x,y-13,8,3,ivory);e(x,y-13,6,2,oak);
    for(let j=0;j<6;j++)r(x+wave(n*.28+j*.85,2),y-20-j*2,2,3,'#fffefa98');
  }
  function orchard(a,x,y,k){
    const {e,r}=a;
    r(x-4,y-34,9,34,oak);r(x-2,y-34,2,34,wood);
    for(let i=0;i<12;i++){
      const u=x+noise(i,k)%43-21,v=y-33-noise(k+9,i)%29;
      e(u,v,17,15,sea);e(u,v-4,17,14,[green,'#56955d',mint][i%3]);
      if(i%3){
        e(u,v,3,4,gold);r(u-1,v-6,3,4,gold);r(u+1,v-8,1,3,oak);r(u+2,v-8,4,2,leaf);
      }
    }
  }
  function bus(a,x,y,n,door=0,small=false){
    const {r,e,box}=a,w=small?36:82,h=small?16:34;
    box(x,y-h,w,h-3,gold,ink,ivory);r(x+1,y-9,w-2,3,peach);
    const step=small?6:12;
    for(let i=0;i<5;i++){
      const q=x+3+i*step;
      box(q,y-h+3,step-1,small?5:12,blue,dark,mint);
      if(!small&&i%2){e(q+5,y-h+10,3,4,oak);r(q+3,y-h+10,6,4,peach);}
    }
    if(!small){
      r(x+62,y-32,19,28,blue);box(x+63,y-31,17,28,dark,ink);
      for(let i=0;i<2;i++)r(x+64+i*8+(i?1:-1)*door,y-30,7,25,sea);
      r(x+1,y-15,61,1,ink);r(x+2,y-5,5,1,cream);r(x+78,y-7,3,2,red);
    }
    const R=small?4:7;
    for(const dx of [2*R,w-2*R]){e(x+dx,y-3,R,R,ink);e(x+dx,y-3,R-2,R-2,plum);r(x+dx+wave(n*.5,2),y-4,2,2,cream);}
  }
  function kitchenLight(a,n,night=false){
    const {r,e,box}=a;
    a.room('#be705f','#e38f66',-7,80);box(7,0,154,66,wood,oak,gold);
    r(11,3,146,58,night?dark:'#9ecfce');
    e(123,17,10,10,night?gold:cream);
    for(let i=0;i<10;i++){
      const x=18+14*i,y=38+(i*3)%8;
      e(x,y,10,9,night?sea:mint);e(x,y+8,12,14,night?blue:green);
    }
    r(11,52,146,10,night?dark:leaf);
    for(let x=38;x<150;x+=47)r(x,2,4,62,wood);
    r(8,28,152,3,wood);box(5,58,158,6,wood,oak,gold);
    a.plank(0,64,168,28);
  }
  function kettle(a,n,d,s){
    kitchenLight(a,n);
    const turned=!!(s.ramya?.day||s.mei?.day);
    tin(a,84,84,turned);mug(a,30,78,n,lav);mug(a,135,82,n+8,sea);
    for(let j=0;j<3;j++)a.r(32+j*8,73+j*3,6,1,gold);
  }
  function intro(a,n,d,k,day){
    kitchenLight(a,n,day===2);
    const right=k==='mei';
    face(d,k,right?117:46,97+wave(n*.13),57,right?'left':'right');
    if(right){tape(a,45,83,n);mug(a,86,85,n,sea);}
    else{book(a,123,82,27,27);mug(a,77,85,n,lav);}
  }
  const stops={home:[16,41],town:[73,50],panera:[42,17],school:[76,17],heb:[110,17],ihop:[144,17],
    reading:[40,73],sound:[110,73],garden:[150,52]};
  function map(a,n,here,dest){
    const {r,e,f,line,box,text}=a;
    r(0,0,168,92,cream);
    for(let i=0;i<40;i++)r(noise(i,4)%166,noise(2,i)%90,4,1,'#db976833');
    line(12,41,156,41,peach,5);
    for(const [k,[x,y]] of Object.entries(stops)){
      if(k===here||k===dest)e(x,y,13+(k===dest?wave(n*.35):0),12,k===here?mint:gold);
      if(k==='town'){bus(a,x-17,y+5,n,0,true);continue;}
      line(x,41,x,y,wood,1);
      if(k==='garden'){
        for(const i of [-5,4]){r(x+i-1,y-2,3,10,oak);e(x+i,y-3,7,7,green);}
      }else{
        box(x-9,y-6,19,13,['home','sound'].includes(k)?red:sea,ink,cream);
        f([[x-11,y-5],[x,y-13],[x+12,y-5]],wine);r(x-2,y+1,5,5,gold);
      }
      text(x,y+9,({home:'HOME',panera:'CAFE',heb:'HEB',school:'SCHOOL',ihop:'IHOP',reading:'BOOKS',sound:'SOUND',garden:'PEARS'})[k],wine);
    }
    const [x,y]=stops[dest]||stops.home;
    f([[x-4,y-7],[x+4,y-7],[x,y-2]],pink);r(x-1,y-11,3,6,pink);
  }


  function markers(d,p,clock,sprites){
    const a=FarmPlacesArt.kit(d.canvas);
    for(const [x,label] of [[550,'READING'],[750,'SOUND']]){
      sprites.push({y:229,draw:()=>{a.box(x-36,190,72,26,sea,ink,mint);a.sign(x,193,label,blue);a.r(x-3,207,6,4,cream);}});
    }
    sprites.push({y:236,draw:()=>{a.sign(816,127,'PEARS',sea);a.r(816,140,2,13,oak);}});
  }
  function room(k,t,spots,state){
    const canvas=Object.assign(document.createElement('canvas'),{width:372,height:254});
    const a=FarmPlacesArt.kit(canvas),{r,e,f,box,table,sign,rug,line,books}=a,night=t.night;
    const labels={home:['KETTLE','TIN','COATS','BAG','WINDOW'],reading:['MARGINS','FILM','CAPTIONS','READ','PROOF'],
      sound:['SOUNDS','SING','LISTEN','POSTER','TAPE'],garden:['JUICE','7 10','MIX','SIT','LIGHTS']};
    if(k==='garden'){
      a.meadow(68,night);a.lane(186,249,186,109,19);a.lane(34,132,339,132,14);
      for(let i=0;i<9;i++)orchard(a,12+i*43,92+8*(i%2),i);
      for(let i=0;i<10;i++)a.flowers(12+36*i,211+i%3*7,5);
      for(let j=0;j<34;j++){
        const x=6+j*11,y=20+wave(j*.33,9);
        line(x,y,x+11,20+wave((j+1)*.33,9),ink);
        e(x,y+3,2,3,j%3===0?ivory:gold);
      }
    }else{
      const colors=k==='home'?[wood,peach]:k==='reading'?[sea,mint]:[plum,lav];
      a.room(colors[0],colors[1],0,92);
      for(let x=18;x<350;x+=61){
        a.window(x,19,36,43,night);
        f([[x,62],[x+36,62],[x+72,190],[x+12,190]],night?'#aaa1f221':'#ffeda945');
      }
      rug(107,126,158,53,k==='sound'?[plum,lav,cream]:[dark,sea,gold]);
      rug(147,193,78,30);
    }
    for(const [i,[x,y]] of spots.entries()){
      table(x,y,84);
      const base=y-30;
      if(k==='home'){
        if(i===0){
          box(x-35,base-10,70,10,blue,ink,mint);e(x,base-19,18,14,sea);e(x+19,base-20,8,8,sea);e(x+20,base-20,5,5,wine);
          f([[x-16,base-13],[x-29,base-31],[x-7,base-25]],sea);
          box(x-14,base-33,29,5,sea,ink,cream);r(x-2,base-37,5,5,ink);
          for(let j=0;j<6;j++)r(x-13+j*5,base-8,3,2,gold);
        }else if(i===1){mug(a,x-29,base,3,lav);mug(a,x+28,base,1,mint);}
        else if(i===2){
          box(x-40,base-60,80,61,wood,ink,gold);r(x-37,base-56,74,55,oak);
          for(let j=0;j<5;j++){
            const u=x-31+15*j;r(u,base-54,2,9,gold);
            box(u-6,base-48,14,34,[plum,mint,red,sea,pink][j],wine,cream);
            r(u-3,base-40,2,21,'#fff1c744');r(u,base-46,2,6,cream);
          }
        }else if(i===3){
          e(x,base-17,11,13,wood);e(x,base-17,9,10,oak);
          box(x-19,base-22,38,25,peach,wine,gold);for(let j=0;j<5;j++)r(x-15+7*j,base-20,2,20,red);
          for(let j=0;j<3;j++)e(x+19+j*8,base-4,5,5,gold);
        }else{
          a.window(x-38,base-36,76,38,night);box(x-14,base-21,32,18,cream,red);r(x-8,base-11,19,1,oak);
        }
      }else if(k==='reading'){
        if(i===0){books(x-38,base,6);book(a,x+9,base,23,34,1);}
        else if(i===1){box(x-32,base-36,65,33,blue,dark,mint);box(x-15,base-21,27,18,dark,ink,gold);r(x-8,base-17,14,7,cream);}
        else if(i===2)terminal(a,x,base-3,60,43,'SUB');
        else if(i===3){book(a,x-11,base,16,22);mug(a,x+21,base,0,pink);}
        else for(let j=0;j<5;j++)box(x-32+j*12,base-22+(j%2)*3,10,25,cream,oak);
      }else if(k==='sound'){
        if(i===0)tape(a,x,base,4);
        else if(i===1){
          for(let j=0;j<3;j++){
            const u=x-28+j*27,v=base-26-(j%2)*15;
            r(u,v,2,base-v,ink);e(u,v,7,11,dark);for(let z=0;z<4;z++)r(u-4,v-5+z*3,8,1,mint);
          }
          box(x-33,base-8,66,11,ink);
          for(let j=0;j<16;j++)r(x-32+j*4,base-7,3,j%2?7:8,ivory);
        }else if(i===2){terminal(a,x,base-1,60,46,'EARS');}
        else if(i===3){box(x-31,base-34,62,38,pink,ink,cream);bus(a,x-18,base-6,0,0,true);}
        else{box(x-33,base-22,66,25,blue,ink,mint);for(let j=0;j<10;j++){r(x-28+j*6,base-18,2,15,ink);r(x-29+j*6,base-4-j%4*3,4,3,cream);}}
      }else{
        if(i===0)for(let j=0;j<5;j++)mug(a,x-28+j*14,base,2,[lav,sea,blue,red,mint][j]);
        else if(i===1){
          box(x-50,base-53,100,55,wood,wine,gold);box(x-48,base-50,96,50,cream,ink,ivory);
          a.text(x,base-41,'WILLOW STREET',oak);bus(a,x-22,base-6,9,0,true);
        }else if(i===2)tape(a,x,base,2);
        else if(i===3){for(let j=0;j<3;j++)box(x-36,base-17+5*j,72,6,peach,oak,cream);}
        else{for(let j=0;j<4;j++){const u=x-27+18*j;box(u-6,base-20,13,23,peach,wine,cream);e(u,base-11,4,8,cream);r(u-2,base-23,4,5,ink);}}
      }
      sign(x,y-22,labels[k][i],k==='home'?wine:blue);
    }
    box(150,226,72,24,wood,wine,gold);sign(186,229,'TOWN');
    const kits=new WeakMap();
    return (d,p,clock,now,sprites)=>{
      d.drawImage(canvas,0,0);
      if(!kits.has(d))kits.set(d,FarmPlacesArt.kit(d.canvas));
      const b=kits.get(d),n=Math.floor(clock*7);
      if(k==='home'){
        tin(b,186,79,dayMade(state()));
        for(let j=0;j<5;j++)b.r(34+wave(clock*3+j,3),42-4*j,2,4,'#fffcdd9f');
      }else if(k==='reading'){
        for(const i of [-1,1])wheel(b,186+i*16,40,14,clock);
      }else if(k==='sound'){
        tape(b,61,79,n);for(let j=0;j<12;j++)b.r(167+j*3,19,1,4+wave(n*.33+j,3),gold);
      }else{
        for(let j=0;j<16;j++)b.e(8+22*j+wave(j+clock,5),151+j%4*8+wave(n*.11+j,5),1,1,cream);
      }
      if(night)sprites.push({y:256,draw:()=>b.r(0,0,372,254,'#3029572e')});
    };
  }
  function dayMade(s){return !!(s.mei?.day||s.ramya?.day);}


  function mitten(a,x,y,size=1,right=false){
    const {r}=a;
    r(x-2*size,y-4*size,4*size,6*size,red);r(x+(right?1:-3)*size,y-size,size*2,size*2,red);
    r(x-size,y-3*size,size,3*size,pink);r(x-2*size,y+2*size,4*size,size,cream);
  }
  function film(a,n,pos,evening=false){
    const {r,e,box}=a;
    const frame=Math.min(5,Math.floor(pos/12)),beat=pos%12;
    a.horizon(49,evening);r(0,48,168,44,green);
    for(let i=0;i<17;i++){e(i*11,49,10,10,i%2?leaf:mint);r(i*11,45,4,3,gold);}
    r(0,59,168,32,dark);r(0,59,168,4,peach);
    for(let i=0;i<11;i++)r(3+15*i,72,9,2,cream);
    r(36,24,3,38,oak);box(22,20,33,11,cream,oak);a.text(38,23,'WILLOW',wine);
    const busX=frame===0?147-beat*8:frame===5?58+10*beat:58;
    const open=frame===1?Math.min(7,beat):frame===4?Math.max(0,7-beat):frame===2||frame===3?7:0;
    bus(a,busX,68,(frame===0||frame===5)?n:0,open);
    const x=frame===0?25+beat:frame===1?37+beat*4:frame===2?81+beat*2:frame===3?103:frame===4?103-5*beat:48;
    const y=74+((frame===1||frame===4)?wave(n*.7):0);
    r(x-6,y-17,12,14,wine);r(x-5,y-16,10,12,lav);
    r(x-4,y-5,2,5,ink);r(x+2,y-5,2,5,ink);
    e(x,y-22,7,7,ink);r(x-4,y-24,9,7,peach);r(x+3,y-23,1,2,ink);
    r(x-4,y-17,11,2,gold);e(x-6,y-20,3,6,oak);
    if(frame===3){
      r(x+5,y-14,9,3,peach);r(x+17,y-16,10,3,peach);
      mitten(a,x+12,y-13,2,true);mitten(a,x+19,y-17,2);
    }else if(frame<3)mitten(a,x+6,y-14,2,true);
    else mitten(a,x+6,y-16,2);
    r(0,0,168,7,ink);r(0,82,168,10,ink);
    for(let j=0;j<22;j++)for(const y of [1,84])r(j*8-n%4,y,5,4,cream);
    if(n%13===0)r(noise(n,1)%140,7,1,75,'#fff6cb55');
  }
  function visitor(a,n,d,actor,k){
    kitchenLight(a,n);
    const key=actor.id;
    if(!cache.has(key))cache.set(key,FarmSprites.create(actor.appearance,0,actor.age,false));
    d.drawImage(cache.get(key).frame('right',0),20,11+wave(n*.18),50,67);
    face(d,k,124,83+wave(n*.12),51,'left');
    mug(a,32,84,n,sea);mug(a,135,87,n+8,lav);
  }
  function notes(a,n,k,letter=''){
    const {r,box}=a;
    a.plank(0,0,168,92);book(a,78,81,56,67,n%14);mug(a,144,79,n,k==='mei'?sea:lav);
    box(35,20,79,48,k==='mei'?mint:plum,wine,cream);a.text(74,24,letter||'TUESDAY',ivory);
    bus(a,52,61,n,0,true);mitten(a,102,54,2,true);
  }
  function fold(a,n,values,goal,selected){
    const {r,box,text}=a;
    a.plank(0,0,168,92);
    box(8,5,152,82,peach,ink,cream);box(12,9,144,74,wine,ink);
    for(let i=0;i<3;i++){
      const x=20+i*44,v=values[i];
      box(x,12,40,68,cream,i===selected?gold:oak,ivory);
      for(let j=0;j<8;j++){
        const y=17+j*8;
        const mark=v===j||goal[i]===j;
        r(x+5,y,28-(noise(i,j)%5),2,j===v?red:wood);
        r(x+6,y+3,15+noise(j,6)%12,1,oak);
        if(mark&&j===v){r(x+30,y-1,5,5,red);r(x+31,y,3,3,gold);}
        if(j===goal[i]){r(x-2,y+1,6,2,sea);r(x+36,y+1,6,2,sea);}
      }
      if(goal[i]===v)box(x+3,14+v*8,34,8,'#52b69655',sea);
      text(x+20,5,String(i+1),ivory);
    }
  }
  function captions(a,n,start,goal,selected){
    const {box,text,r}=a;
    r(0,0,168,92,ink);box(3,3,162,86,blue,ink,mint);box(7,8,154,77,dark,wine,sea);
    text(82,12,'CC   FRAME  00 00 07',cream);
    for(let i=0;i<3;i++){
      const y=23+i*17;
      box(15,y,138,14,ink,i===selected?gold:plum);
      for(let j=0;j<10;j++){
        const x=22+j*13;
        r(x,y+3,1,8,plum);r(x+3,y+6,5,2,plum);
      }
      text(10,y+4,String(i+1));
      box(19+13*goal[i],y+2,23,10,ink,cream);
      box(19+13*start[i],y+4,23,6,start[i]===goal[i]?mint:pink,ink);
    }
    r(13+(n*3)%141,20,1,54,'#f0e8768f');
    text(84,77,'7 10  -  WILLOW STREET',mint);
  }
  function signal(a,n,target,tuning){
    const {r,e,box,line}=a;
    r(0,0,168,92,dark);box(3,2,162,88,sea,ink,mint);box(8,7,152,46,ink,wine,blue);
    for(let j=0;j<17;j++)r(11+9*j,8,1,44,'#ffffff18');
    for(let j=0;j<5;j++)r(10,10+10*j,148,1,'#ffffff18');
    for(const [i,v] of [target,tuning].entries()){
      const signal=x=>30+wave((x+4)*(.06+.04*v[0]),11)+wave((x+16)*(.17+.06*v[1]),6);
      for(let j=12;j<157;j++)line(j-1,signal(j-1)+i,j,signal(j)+i,i===0?gold:mint);
    }
    r(13+n*3%143,8,1,44,'#ffffff49');
    for(const i of [0,1]){
      const x=21+126*i,y=70,v=tuning[i]*1.57-2.35;
      e(x,y,13,13,ink);e(x,y,11,11,blue);line(x,y,x+wave(v,9),y-wave(v+1.57,9),cream,2);
    }
    for(let i=0;i<9;i++){
      const h=6+wave(n*.28+i,4)+noise(i,4)%5;
      r(47+8*i,81-h,6,h,i<6?mint:i<8?gold:pink);
    }
  }
  function melody(a,n,values,at=-1){
    const {r,e,box,line}=a;
    a.plank(0,0,168,92);box(5,6,158,79,cream,wine,ivory);
    for(let j=0;j<5;j++)r(10,18+j*11,147,1,wood);
    for(let i=0;i<8;i++){
      const x=18+i*19,v=values[i];
      if(at===i)r(x-8,10,17,71,'#e9845c55');
      if(v!==null){
        const y=61-v*11;
        e(x,y,6,4,at===i?red:sea);r(x+4,y-12,2,12,ink);line(x+5,y-12,x+10,y-9,ink,2);
      }else r(x-3,37,7,3,plum);
      box(x-6,69,13,11,at===i?red:plum,ink);a.text(x,72,String(i+1),ivory);
    }
  }
  function pears(a,n,light=true){
    a.horizon(55,!light);a.r(0,55,168,37,green);
    orchard(a,17,76,3);orchard(a,147,73,7);
    for(let i=0;i<6;i++)a.flowers(i*29,90,5);
    a.box(42,23,85,46,cream,wine,gold);a.text(85,30,'WILLOW STREET',oak);
    bus(a,60,58,n,0,true);mitten(a,103,51,2,true);
    for(let j=0;j<17;j++)a.e(10*j,11+wave(j*.26,5),1,2,(j+n)%5?gold:ivory);
  }
  function bag(a,n,goods){
    const {box,r,e}=a;
    a.plank(0,0,168,92);box(30,18,108,70,peach,oak,cream);
    for(let j=0;j<8;j++)box(33+j*13,20,11,65,wood,oak,peach);
    box(25,11,118,12,peach,wine,cream);
    for(let i=0;i<goods.length;i++){
      const x=48+35*(i%3),y=40+29*Math.floor(i/3),v=goods[i];
      if(v===0){e(x,y,13,12,red);e(x,y-2,12,10,peach);r(x-2,y-15,3,7,sea);r(x+2,y-13,7,3,leaf);}
      if(v===1){e(x,y,13,13,cream);e(x,y,7,7,wine);r(x+8,y,6,13,cream);}
      if(v===2){box(x-13,y-11,26,22,mint,ink,cream);a.text(x,y-4,'RICE',sea);}
      if(v===3){e(x,y,14,12,lav);e(x,y,7,7,pink);r(x-9,y-6,9,2,ivory);}
      if(v===4){box(x-13,y-12,24,26,cream,wine,ivory);r(x-9,y-4,15,6,red);r(x-9,y+4,9,1,wine);}
      if(v===5)mitten(a,x,y,3);
    }
  }
  function rabbit(a,n){
    const {r,e,box}=a;
    r(0,0,168,92,ink);box(3,2,162,88,plum,wine,lav);r(8,7,152,78,dark);
    for(let i=0;i<5;i++)r(15,24+11*i,74+noise(6,i)%38,2,sea);
    const elapsed=n%68,x=elapsed<32?20+3*elapsed:116,y=62-Math.abs(wave(n*.45,elapsed<32?6:1));
    e(x,y,17,3,ink);e(x,y-12,13,12,ivory);e(x-10,y-14,5,6,ivory);
    e(x+4,y-25,12,11,ivory);
    for(const j of [-3,3]){
      e(x+4+j,y-40,3,11,ivory);e(x+4+j,y-39,1,8,pink);
      r(x+7+j,y-26,2,2,ink);
      e(x+6+j,y-12+(elapsed<32?0:-7+wave(n*.4,4)),3,5,cream);
    }
    r(x+6,y-23,3,2,pink);
    a.text(83,73,'PRESS A KEY',mint);
  }
  function key(a,x){
    a.e(x,85,4,4,wine);a.e(x,85,3,3,gold);a.e(x,85,1,1,oak);
    a.r(x+2,84,8,2,gold);a.r(x+9,85,2,3,gold);
  }
  function lamp(a,j){
    a.e(32+45*j,17+wave(j*2,3),9,9,'#ffcc713f');
  }
  function guide(p,clock,{x,y,hitbox}){
    const {rect:r}=p,u=Math.round(x),v=Math.max(9,(hitbox?.y??y-28)+1)+wave(clock*3,2);
    for(let i=0;i<5;i++){
      r(u+i-5,v+i,11-i*2,1,wine);
      if(i<4)r(u+i-4,v+i,9-i*2,1,i===0?ivory:gold);
    }
    r(u-4,v-1,9,1,wine);
  }
  return {markers,room,kettle,intro,map,film,visitor,notes,fold,captions,signal,melody,pears,bag,rabbit,key,lamp,guide};
})();
