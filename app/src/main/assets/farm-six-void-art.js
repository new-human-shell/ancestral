/* The End of Education. The paving stones and their collision mask come
   from the same plan. Only the lamps, rain and tiny stars move. */
'use strict';
window.FarmSixVoidArt=(()=>{
  const {round,sin,cos}=Math,{noise}=FarmArt;
  const night='#0d1028',ink='#161833',sea='#163552',blue='#285580',slate='#386589',
    sky='#83c4dc',mist='#c6e3e4',ice='#f5ffed',aqua='#66e8c5',pine='#206762',
    grape='#423267',lilac='#b4a0ea',pink='#ef8299',berry='#9c4467',
    oak='#8a4d47',honey='#d27e49',gold='#ffbd60',cream='#ffedb1';
  const slopes=[sky,lilac,gold];
  function spark({r},x,y,c=ice,n=2){
    r(x-n,y,n*2+1,1,c);r(x,y-n,1,n*2+1,c);r(x,y,1,1,ice);
  }
  function field(a,x,y,w,h,t=0){
    const {r}=a;
    r(x,y,w,h,night);
    for(let k=0;k<w*h/840;k++){
      const u=x+noise(k,31)%w,v=y+noise(k,7)%h;
      if(k%14===0)spark(a,u,v,slopes[k%3],1+Number(sin(t+k)>.7));
      else r(u,v,1,1,[blue,grape,slate,sky][k%4]);
    }
  }
  function clock({r,e,line},x,y,t){
    for(const [radius,c] of [[13,ink],[12,honey],[11,gold],[10,sea]])e(x,y,radius,radius,c);
    for(let n=0;n<12;n++){
      const q=n*Math.PI/6;
      r(x+sin(q)*8,y-cos(q)*8,1,1,n%3?sky:cream);
    }
    line(x,y,x-4,y-3,cream);
    line(x,y,x+6*sin(t*.75),y-6*cos(t*.75),ice);
    r(x,y,2,2,gold);
  }
  function platform({r,f,line,box},x,y,w,h){
    const slab=(top,depth,c)=>f([[x+5,top],[x+w-5,top],[x+w,top+5],[x+w,top+depth-5],
      [x+w-5,top+depth],[x+5,top+depth],[x,top+depth-5],[x,top+5]],c);
    slab(y+7,h,ink);slab(y+5,h,grape);slab(y+2,h,blue);slab(y,h,sky);
    for(let u=10;u<w-5;u+=10)r(x+u,y+h,1,4,ink);
    slab(y+1,h-2,sea);
    for(let j=3;j<h-3;j+=6)for(let i=4;i<w-4;i+=10){
      const u=x+i+(j%12<6?0:4),v=y+j;
      if(u+8<x+w)r(u,v,8,4,[blue,'#284d74','#29496f'][noise(i,j)%3]);
    }
  }
  function house(a,x,y){
    const {r,e,line,f,box,text}=a;
    box(x-27,y-30,55,31,blue,ink,sky);
    box(x+13,y-45,10,24,slate,ink,sky);box(x+11,y-46,14,5,sea,ink,lilac);
    for(const [u,c] of [[2,ink],[0,lilac],[-2,grape]]){
      f([[x-34-u,y-25+u],[x,y-51-u],[x+34+u,y-25+u]],c);
    }
    for(let k=0;k<4;k++)r(x-8-k*6,y-42+k*5,17+k*12,1,berry);
    box(x-6,y-21,13,21,oak,ink,gold);r(x-3,y-19,7,5,cream);r(x+3,y-9,2,2,gold);
    for(const u of [x-17,x+17]){
      box(u-6,y-19,13,12,honey,ink,cream);
      r(u-4,y-17,9,8,cream);r(u,y-17,1,8,oak);r(u-4,y-13,9,1,oak);
      r(u-7,y-7,15,2,sky);
    }
    e(x,y-34,6,6,ink);e(x,y-34,5,5,gold);e(x,y-34,4,4,grape);
    line(x-5,y-29,x+5,y-39,gold);
    box(x-37,y-66,75,12,grape,ink,lilac);text(x,y-62,'UPPER WEST VOID',ice);
  }
  function phone({r,box,e,line,text},x,y){
    box(x-12,y-42,25,42,berry,ink,pink);box(x-14,y-40,29,11,cream,ink,gold);
    text(x,y-37,'CALL',berry);
    box(x-9,y-28,19,28,night,ink,sky);
    box(x-6,y-23,13,16,blue,ink,sky);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)r(x-3+i*3,y-17+j*3,2,2,ice);
    line(x-5,y-21,x+5,y-21,aqua,2);r(x-6,y-21,3,4,aqua);r(x+4,y-21,3,4,aqua);
    r(x-14,y-1,29,3,pink);
  }
  function diner(a,x,y){
    const {r,box,e,text}=a;
    box(x-36,y-33,73,29,grape,ink,pink);
    for(let j=0;j<5;j++){
      const u=x-31+j*13;
      box(u,y-29,11,13,honey,ink,cream);r(u+2,y-28,7,9,cream);
      r(u+4,y-28,2,10,honey);
    }
    box(x-39,y-38,79,7,berry,ink,pink);
    box(x-27,y-48,55,13,ink,berry,pink);text(x,y-44,'BEWEIS BAR',cream);
    spark(a,x-33,y-42,cream,4);spark(a,x+34,y-42,cream,4);
    box(x-39,y-15,79,13,berry,ink,gold);r(x-37,y-12,75,2,pink);
    for(const u of [x-26,x-13,x+13,x+26]){
      r(u-1,y-5,3,7,slate);e(u,y+1,4,1,ink);e(u,y-5,5,3,ink);e(u,y-6,4,2,pink);
    }
  }
  function roof({r,box,f,line,e,text},x,y){
    box(x-30,y-26,61,25,slate,ink,sky);
    f([[x-33,y-26],[x-18,y-41],[x+18,y-41],[x+33,y-26]],pine);
    for(let j=0;j<5;j++){
      const u=x-28+j*12;
      line(u-2,y-26,u*.6+x*.4,y-41,aqua);box(u,y-25,10,20,sea,pine,aqua);
      r(u+1,y-24,1,12,sky);
      const v=y-12-j%3*3;
      r(u+5,v,1,y-v-3,aqua);e(u+3,v+3,2,1,pine);e(u+6,v,2,1,aqua);
    }
    box(x-26,y-47,53,12,pine,ink,aqua);text(x,y-43,'GLASSHOUSE',ice);
    box(x-32,y-5,65,5,pine,ink,aqua);
  }
  function build(leader,book){
    const w=464,h=340,base=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(base),{r,e,f,line,box,text}=a;
    const points=[[232,198],[376,198],[88,88],[88,198],[376,88],[172,88],[232,88],[292,88]];
    const paths=[[109,77,20,127],[311,77,20,127],[88,187,288,22],[88,77,288,22],[218,198,28,66]],
      islands=[[188,169,88,61],[309,173,113,54],[44,67,88,51],[54,173,68,51],[309,67,108,51],[196,241,72,32]];
    const walk=(x,y)=>[paths,islands].some(parts=>parts.some(([u,v,b,c])=>x>=u+3&&x<=u+b-3&&y>=v+3&&y<=v+c-3));
    field(a,0,0,w,h);
    for(const rectangle of [...paths,...islands])platform(a,...rectangle);
    for(const x of [119,321,232]){
      const y=x===232?224:109,len=x===232?25:18;
      r(x-10,y,20,len,sea);
      for(let v=0;v<len;v+=5)r(x-8,y+v,16,3,slate);
    }
    for(const [x,y] of [[88,93],[376,93],[88,201],[376,201],[232,202],[232,252]]){
      e(x,y,17,7,ink);e(x,y,16,6,slate);e(x,y,14,5,sea);
      f([[x-7,y],[x,y-3],[x+7,y],[x,y+3]],sky);
      f([[x-4,y],[x,y-2],[x+4,y],[x,y+2]],sea);
    }
    for(let i=0;i<3;i++){
      const [x,y]=points[5+i];
      box(x-11,y-10,23,22,ink,night,slopes[i]);
      for(let k=0;k<=i;k++)r(x-i*3-1+k*6,y-4,3,9,slopes[i]);
    }
    for(const [x,y] of [[196,175],[269,175],[196,224],[269,224],[50,114],[126,114],[340,114],[411,114]]){
      r(x-2,y-16,5,16,ink);r(x,y-13,1,12,gold);box(x-4,y-20,9,9,honey,ink,gold);
      r(x-2,y-18,5,5,cream);e(x,y-16,12,11,'#ffca6521');
    }
    r(229,150,7,24,ink);r(232,150,1,24,sky);r(225,172,15,2,ink);
    box(201,116,63,12,ink,night,gold);text(232,120,'LAST STOP',cream);
    house(a,88,76);phone(a,88,183);diner(a,376,184);roof(a,376,76);
    return {w,h,spawn:[232,252],leader,points,walk,draw(d,t){
      d.drawImage(base,0,0);
      const art=FarmPlacesArt.kit(d.canvas);
      clock(art,232,148,t);
      for(let j=0;j<20;j++){
        const x=noise(j,123)%w,y=noise(j,126)%h;
        if((y<29||y>289||y>130&&y<155&&Math.abs(x-232)>46)&&sin(t*2+j)>.5)spark(art,x,y,sky,2);
      }
      for(let j=0;j<3;j++){
        const q=(t*.35+j/3)%1;
        art.e(105+q*19,28-q*28,2+round(q*4),2,slate+'66');
      }
      if(leader==='yhwh'&&book.term>=2){
        for(let j=0;j<21;j++)art.r(343+noise(17,j)%67,35+(t*38+j*13)%38,1,3,sky);
      }
      if(book.term===2&&book.at>0){
        for(let i of new Set(book.rung||[])){
          const [x,y]=points[i+5];spark(art,x,y-15+sin(t*3),slopes[i],3);
        }
      }
    }};
  }
  // Use the same character scale as the field. The close-up has its own
  // counter so the menu can be turned over without hiding the two speakers.
  function guest(d,id,x,y,t,face,pose='idle'){
    d.save();d.translate(x,y);d.scale(2,2);
    FarmSixArt.draw(d,id,0,0,t,{look:id==='yhwh'?'cloud':'plain',pose,face});
    d.restore();
  }
  let server;
  function waitress(a,x,y,notes){
    const {d,r,box,line}=a;
    server??=FarmSprites.create({...AvatarMaker.preset(0,'Female'),hat:0,facial:0,visualAge:49,
      hair:19,hairColor:'#452f53',shirtColor:'#258a86',pantsColor:'#3b436b',shirt:5,skin:'#ba744c'},0,49);
    d.save();d.translate(x,y);d.scale(2,2);d.drawImage(server.frame('down'),-12,-31);
    box(-6,-13,13,13,ice,ink,cream);r(-4,-9,8,5,sky);
    if(notes){
      box(-10,-19,13,14,cream,oak,gold);r(-7,-20,7,3,berry);
      for(let i=0;i<3;i++)r(-8,-15+i*3,8-i,1,oak);
      line(8,-17,2,-11,gold,2);
    }
    d.restore();
  }
  function room(d,t){
    const a=FarmPlacesArt.kit(d.canvas);
    field(a,-(d.canvas.sixLeft||0),-(d.canvas.height-216)/2,d.canvas.width,d.canvas.height,t);
    return a;
  }
  const menus={
    regular:['BEER','WINE','LIQUOR'],luna:['WATER','ORANGE JUICE','CHOCOLATE MILK','HAPPY FACE PANCAKE'],
    gpt:['POWER','RAM','DISK UPGRADE'],yhwh:['MILK','HONEY','WATER']
  };
  function icon(a,k,x,y){
    const {r,e,box,line}=a;
    if(k==='POWER'){
      box(x-7,y-4,13,9,pine,ice);r(x+6,y-2,2,5,ice);
      for(let j=0;j<3;j++)r(x-5+j*3,y-2,2,5,aqua);
    }else if(k==='RAM'){
      box(x-8,y-4,17,8,pine,aqua);for(let j=0;j<3;j++)r(x-6+j*5,y-2,3,4,night);
      for(let j=0;j<7;j++)r(x-6+j*2,y+4,1,2,gold);
    }else if(k==='DISK UPGRADE'){
      box(x-7,y-5,15,12,sky,ice);e(x-1,y,4,4,slate);e(x-1,y,2,2,ice);r(x+3,y+4,2,1,gold);
    }else if(k==='HAPPY FACE PANCAKE'){
      e(x,y,8,7,honey);e(x,y-1,7,6,gold);r(x-3,y-3,2,2,oak);r(x+2,y-3,2,2,oak);
      r(x-3,y+1,1,1,oak);r(x-2,y+2,5,1,oak);r(x+3,y+1,1,1,oak);
    }else{
      const c=({'CHOCOLATE MILK':honey,'ORANGE JUICE':gold,WINE:pink,LIQUOR:berry,BEER:gold,MILK:ice,HONEY:gold})[k]||sky;
      box(x-5,y-5,11,11,c,ice,cream);r(x-3,y-2,1,6,ice);line(x,y-4,x+4,y-8,ice);
    }
  }
  function counter(d,t,route,menu,notes,selected,age=0){
    const a=room(d,t),{r,e,box,text,line}=a;
    for(let x of [32,282]){
      r(x,16-d.canvas.height,2,d.canvas.height+17,slate);
      box(x-9,31,20,7,honey,ink,gold);box(x-11,37,24,6,cream,oak,ice);
      e(x,42,26,21,'#ffedb119');
    }
    box(17,80,309,65,grape,ink,lilac);
    for(let j=0;j<6;j++)r(25,90+j*9,288,2,berry);
    box(32,4,196,99,berry,ink,pink);box(35,7,190,93,night,pink);
    text(130,12,'BEWEIS BAR',cream,2);spark(a,71,16,pink,6);spark(a,189,16,pink,6);
    r(43,28,174,1,berry);
    menus[menu].forEach((k,i)=>{icon(a,k,56,40+16*i);text(144,36+16*i,k,ice,2);});
    waitress(a,260,122,notes);
    box(7,109,338,58,berry,ink,pink);box(10,112,332,20,honey,ink,gold);
    r(12,127,328,4,cream);r(11,138,330,5,pink);r(11,161,330,2,grape);
    for(let i=0;i<4;i++){
      const x=48+i*85;r(x-4,164,9,40,slate);r(x-1,167,2,30,sky);
      e(x,202,19,5,night);e(x,201,17,4,slate);e(x,199,10,3,sky);
      e(x,167,24,10,ink);e(x,164,23,10,berry);e(x,161,22,8,pink);
    }
    if(selected){d.save();d.translate(175,111);d.scale(2,2);icon(a,selected,0,0);d.restore();}
    // Show the hatch when she checks his chest, then test the silent mic.
    const inspect=route==='gpt'&&notes;
    guest(d,route,133,171,inspect?age:t,'right',inspect?(selected?'panic':'panel'):'idle');
  }
  function sittingRoom(d,t,id,who){
    const a=room(d,t),{r,e,line,box,text}=a;
    platform(a,27,127,298,65);
    box(60,56,233,89,oak,ink,gold);box(65,62,223,72,slate,berry,sky);
    for(let j=0;j<7;j++){
      box(74+j*30,72,25,55,grape,slate,lilac);
      r(77+j*30,76,19,42,night);
      spark(a,88+j*30,83+noise(16,j)%21,sky,1);
    }
    clock(a,177,57,t);
    e(174,164,95,19,grape);e(174,164,90,17,pink);e(174,164,86,15,berry);
    for(const [x,c,shade] of [[102,ice,sky],[250,lilac,slate]]){
      box(x-24,118,49,33,berry,ink,pink);
      box(x-20,137,41,13,oak,ink,honey);
      const y=116+round(2*sin(t*1.8+x));
      for(const [n,color] of [[2,ink],[1,shade],[0,c]]){
        e(x,y+1,20+n,9+n,color);e(x-8,y-4,11+n,9+n,color);e(x+5,y-6,10+n,12+n,color);
      }
      const shift=x<176?3:-3;
      for(const i of [-4,4])r(x+i+shift,y-5,2,4,ink);
      if(shift>0){line(x-15,y+4,x-12,y+10,honey);line(x-12,y+10,x-9,y+4,honey);r(x-14,y+6,5,1,honey);}
      if(who===(shift>0?'Mathematics':'Metamathematics')){
        r(x-1+shift,y+2,4,sin(t*14)>0?3:1,ink);spark(a,x,y-29,gold,4);
      }
    }
    box(133,139,85,13,honey,oak,gold);
    for(const x of [137,210])r(x,152,5,9,oak);
    box(149,125,50,14,night,oak,cream);text(174,130,'S. KLEENE',ice);
    guest(d,id,176,188,t,'up');
    if(!who)e(176,57,34,34,'#fffadb60');
  }
  const beads=['A','B','C'];
  function splice(d,t,goal,row){
    const a=room(d,t),{r,e,line,box,text}=a;
    box(23,40,306,136,grape,ink,lilac);box(29,46,294,124,sea,ink,sky);
    for(const x of [55,297]){
      e(x,108,23,23,night);e(x,108,20,20,slate);e(x,108,16,16,sea);e(x,108,3,3,gold);
      for(let j=0;j<3;j++)e(x+11*cos(j*2.094+t),108+11*sin(j*2.094+t),3,3,sky);
    }
    for(const [v,seq] of [[81,goal],[133,row]]){
      r(57,v-2,238,5,ink);
      for(let i=0;i<seq.length;i++){
        const x=176+(i-(seq.length-1)/2)*32,k=seq[i];
        const ok=row[i]===goal[i];
        box(x-14,v-14,29,29,night,ok?aqua:slate,ok?aqua:sky);
        text(x,v-7,beads[k],slopes[k],3);
        if(ok)r(x-2,96,5,23,aqua);
      }
    }
    text(176,24,'ORIGINAL',ice,2);text(176,183,'COPY',cream,2);
  }
  function switchboard(d,t,dials,target){
    const a=room(d,t),{r,e,line,box,text}=a;
    box(43,35,266,146,berry,night,pink);
    box(50,42,252,132,grape,ink,pink);
    text(176,51,'LONG DISTANCE',cream,2);
    for(let i=0;i<3;i++){
      const x=96+80*i,y=114;
      e(x,y,36,36,night);e(x,y,32,32,sea);e(x,y,21,21,ink);
      for(let n=0;n<6;n++){
        const q=n*Math.PI/3,v=round(y-cos(q)*26),u=round(x+sin(q)*26);
        e(u,v,5,5,n===target[i]?gold:slate);
        if(n===dials[i]){e(u,v,3,3,aqua);line(x,y,u,v,aqua,2);}
      }
      e(x,y,15,15,ink);e(x,y,13,13,target[i]===dials[i]?pine:blue);
      text(x,y-7,String(dials[i]),ice,3);
      e(x,y+46,4,4,ink);e(x,y+46,3,3,target[i]===dials[i]?aqua:berry);
    }
    text(176,193,'MATCH THE GOLD DOTS',gold,2);
  }
  return {build,menus,counter,sittingRoom,splice,switchboard};
})();
