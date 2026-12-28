/* The corner by the outlet. The room is quite bright and the window
   mostly reflects the two people in front of it. */
'use strict';
window.FarmBoothArt=(()=>{
  const ink='#211e33',night='#242942',lake='#36416c',tile='#56496a',sky='#6583a9',mist='#96bbcf',
    pine='#29474e',leaf='#447471',sage='#84a681',plum='#713d56',red='#b54d4a',rose='#dd6b55',
    wood='#7b4342',cedar='#ab644b',flax='#e0a162',gold='#f6bd68',lemon='#ffdc8b',cream='#ffefc5',
    sun='#fffedc',paper='#e1d6b3',slate='#41465c';
  const noise=FarmArt.noise,cache=new Map();
  function person(a,k,x,y,dir='down',step=0,scale=1){
    if(!cache.has(k)){
      const male=k==='jason'||k==='chef';
      const row=k==='chef'?[4,'Male',45]:k==='mara'?[13,'Female',41]:null;
      const profile=row?AvatarMaker.preset(row[0],row[1],3):AvatarMaker.namedPreset(k,male?'Male':'Female');
      cache.set(k,FarmSprites.create(profile,0,row?.[2]||(k==='luna'?3:34),false));
    }
    const f=cache.get(k).frame(dir,step),w=Math.round(24*scale),h=Math.round(32*scale);
    a.d.drawImage(f,Math.round(x-w/2),Math.round(y-h),w,h);
  }
  function glass(a,x,y,w,h,n,rain=true){
    const {r,e,line}=a;
    r(x,y,w,h,night);
    for(let j=0;j<4;j++)r(x,y+j*6,w,6,[ink,night,lake,tile][j]);
    for(let j=0;j<24;j++){
      const u=x+noise(j,51)%w,v=y+2+noise(j,4)%18;
      r(u,v,1,1,j%3?mist:cream);
    }
    for(let i=0;i<Math.floor(w/15);i++){
      const u=x+i*15,v=y+16+noise(i,84)%20;
      r(u,v,15,h-v+y,pine);r(u+2,v+2,9,4,lake);
      if(i%3)r(u+6,v+4,4,4,i%2?gold:cream);
    }
    r(x,y+h-13,w,13,lake);r(x,y+h-8,w,3,slate);
    for(let j=0;j<Math.floor(w/20);j++)r(x+j*20,y+h-9,7,1,sky);
    const u=x+(n*4)%(w+90)-45;
    if(u>x+13&&u<x+w-15){
      r(u-11,y+h-17,22,6,ink);r(u-6,y+h-20,10,4,ink);
      e(u+10,y+h-14,2,1,sun);e(u-11,y+h-14,2,1,rose);
      r(u+8,y+h-11,6,1,lemon);
    }
    if(rain)for(let j=0;j<w/2;j++){
      const v=(noise(j,21)+n*3)%(h-6);
      line(x+3+noise(j,34)%(w-4),y+v,x+1+noise(j,34)%(w-4),y+v+5,'#a9ced86e');
    }
  }
  function cup(a,x,y,n,side){
    const {r,e,box}=a;
    e(x,y+1,9,2,wood);e(x,y,9,2,cream);e(x+6*side,y-4,3,4,cream);e(x+6*side,y-4,2,2,cedar);
    box(x-5,y-8,11,9,cream,wood,sun);e(x,y-8,5,2,cream);e(x,y-8,4,1,wood);
    r(x+1,y-5,2,4,paper);
    for(let j=0;j<7;j++)r(x+Math.sin(j/2+n/4)*2,y-10-(n+j*3)%15,2,1,'#fff5d677');
  }
  function screen(a,x,y,dir,closed,lit){
    const {line,r,e}=a;
    r(x-15,y,31,2,ink);r(x-15,y+2,31,1,wood);r(x-15,y,31,1,slate);
    if(closed){r(x-15,y-2,31,2,ink);return;}
    for(let i=0;i<4;i++){
      const u=x+dir*(11+i),v=y-20;
      line(u+dir*4,v,u,y,i?ink:sky);
    }
    r(x+dir*13-1,y-5,2,2,red);
    if(lit)for(let k=0;k<6;k++){
      const u=x+dir*(5+k);
      r(u-4,y-15+2*k,4,1,'#c7f1fe6a');
    }
  }
  function booth(a,n,status='work',rain=true){
    const {r,e,f,box,d}=a;
    const closed=status==='close'||status==='empty';
    r(0,0,208,112,cedar);box(6,1,196,65,wood,ink,gold);
    glass(a,9,4,190,58,n,rain);
    if(status!=='empty'){
      d.save();d.globalAlpha=.23;
      person(a,'ramya',31,63,'left',0,1.08);person(a,'jason',169,64,'right',0,1.05);
      d.restore();
    }
    for(const x of [12,61,144,195]){r(x,2,3,62,wood);r(x,4,1,58,flax);}
    r(7,5,192,2,plum);r(0,63,208,8,wood);r(0,63,208,2,flax);
    r(0,71,208,41,plum);
    for(let j=0;j<8;j++){r(26*j,72,2,40,ink);r(26*j+2,72,2,40,red);}
    for(const dir of [-1,1]){
      const u=104+dir*62;
      const v=u+26*dir;
      box(v-15,51,31,59,red,ink,rose);
      for(let j=0;j<3;j++)r(v-9+j*9,57,2,51,plum);
      box(u-27,93,54,14,red,ink,rose);
    }
    if(status!=='empty'){
      const left=status==='over'?87:47;
      const right=status==='over'?133:161;
      person(a,'jason',left,99+Math.floor(Math.sin(n/9)),status==='outside'?'up':'right',0,1.71);
      person(a,'ramya',right,99+Math.floor(Math.cos(n/8)),status==='outside'?'up':'left',0,1.71);
    }
    e(104,104,70,13,ink);box(46,89,116,22,wood,'#3e2a39',gold);
    e(104,94,65,10,wood);e(104,91,65,10,flax);r(48,96,112,2,gold);
    for(const x of [65,77,116,142])r(x,91,4,1,cedar);
    if(status!=='empty'){
      screen(a,80,89,1,closed,n%7<3);screen(a,128,89,-1,closed,n%5<2);
      if(status==='phone'){
        box(97,94,14,7,sky,ink,cream);
        if(n%9<6)r(99,95,10,4,sun);
      }
    }
    cup(a,54,92,n,-1);cup(a,155,92,n+7,1);
    r(103,0,2,18,ink);e(104,18,16,8,'#973247');e(104,20,18,5,cream);e(104,21,9,3,sun);
    f([[89,21],[119,21],[172,91],[35,91]],'#ffcd6122');e(104,28,27,20,'#ffebac15');
  }
  function note(a,n,j,done=false){
    const {r,e,box,line}=a;
    r(0,0,208,112,wood);
    for(let i=0;i<9;i++){
      r(0,13*i,208,1,cedar);r(0,13*i+1,208,1,plum);
      const x=noise(i,48)%93;
      r(x,13*i+7,45,1,'#ed965049');
    }
    box(7,10,97,77,slate,ink,sky);
    box(10,13,91,68,night,ink,lake);
    box(3,83,104,23,slate,ink,sky);
    for(let y=0;y<3;y++)for(let i=0;i<13;i++){
      const x=9+i*7;
      r(x,86+4*y,6,3,ink);
      if(!done&&(y*13+i+n*4)%29===2)r(x,86+4*y,6,1,cream);
    }
    r(40,98,26,3,ink);r(48,93,3,3,red);
    r(12,14,87,10,lake);a.text(54,17,['CHAPTER 1','ONE WORD','THE EDGE','IX','BOTH','NOTE'][j],cream);
    for(let i=0;i<6;i++){
      const w=11+noise(i,j)%58;
      r(16,31+i*6,i===5&&!done?14:w,2,i===2?lemon:i===5?sage:mist);
    }
    if(!done&&n%10<6)r(34,59,2,6,cream);
    r(13,74,85,5,pine);r(64,75,34,3,leaf);
    box(117,36,71,72,slate,ink);
    box(115,34,71,72,cream,ink,paper);
    a.text(150,40,'TABLE 7',wood);
    for(let i=0;i<8;i++){
      r(122,51+i*5,23+noise(i,74)%23,1,cedar);
      r(173,51+i*5,7,1,cedar);
    }
    if(done){
      line(128,79,134,85,red,2);line(134,85,146,69,red,2);
    }
    line(159,102,194,48,ink,4);line(159,101,194,47,red,3);r(157,103,3,3,slate);
    r(123,93,55,1,wood);r(123,97,35,2,wood);
    e(163,18,20,12,plum);e(162,16,20,12,cream);e(161,16,15,9,wood);
    e(161,16,14,8,cedar);e(159,15,13,7,wood);e(173,13,3,1,paper);
  }
  function familiar(a,n,day=false,letter=false){
    const {box,line,e,r}=a;
    r(0,0,208,112,day?flax:lake);
    for(let i=0;i<14;i++)r(i*16,0,2,110,day?cedar:slate);
    box(12,7,77,51,wood,ink,flax);
    if(day){
      r(15,10,71,45,mist);r(15,37,71,18,sage);e(61,34,15,11,leaf);e(55,25,11,11,leaf);
    }else glass(a,15,10,71,45,n);
    box(10,55,81,5,cedar,wood,flax);r(49,8,3,48,wood);r(12,29,75,3,wood);
    box(130,5,61,50,plum,ink,gold);
    box(133,8,55,44,leaf,wood,cream);
    for(let i=0;i<5;i++)e(137+i*11,48-i%3*5,4+i%2,6,sage);
    e(158,27,8,9,cream);e(154,19,5,5,cream);e(150,18,1,1,ink);r(146,20,7,2,flax);
    r(0,67,208,45,wood);
    for(let i=0;i<10;i++)r(0,68+6*i,208,2,cedar);
    if(day){
      const x=96+Math.round(Math.sin(n/6));
      e(100,96,82,16,ink);e(100,89,82,17,flax);
      person(a,'luna',61,80,'right',0,1.46);
      person(a,letter?'ramya':'mei',140,82,'left',0,1.54);
      r(36,80,127,17,flax);cup(a,133,87,n,1);
      box(x-19,76,34,24,paper,wood,cream);
      for(let i=0;i<4;i++)r(x-15,79+i*4,noise(i,6)%16+5,1,slate);
      if(letter){line(97,87,108,94,red,2);line(108,94,120,79,red,2);}
      r(45,93,22,3,rose);r(45,96,22,1,red);
    }else{
      box(22,66,165,38,plum,ink,cedar);
      box(24,52,161,45,slate,ink,mist);
      for(let j=0;j<3;j++){
        const x=54+50*j;
        e(x,62,22,10,cream);
        person(a,['mei','jason','ramya'][j],x,86+Math.round(Math.sin(n/9+j*2)),j===0?'right':j===2?'left':'down',0,1.33);
      }
      for(let j=0;j<34;j++){
        const y=75+Math.round(Math.sin(j*.7+n/19));
        r(27+j*4.6,y,5,96-y,lake);r(27+j*4.6,y,5,2,sky);
        if(j%4===0)r(27+j*4.6,y+5,2,18,slate);
      }
      e(91,90,18,6,plum);e(87,87,9,5,ink);r(79,80,4,9,ink);r(89,81,4,7,ink);
      r(83,88,2,1,lemon);r(88,88,2,1,lemon);
      line(99,89,116,83,plum,3);r(114,82,3,5,plum);
      r(0,0,208,112,'#14204144');
    }
  }
  function quiet(a,n,mode='phone'){
    const {r,e,box}=a;
    r(0,0,208,112,night);glass(a,0,0,208,82,n);
    box(0,74,209,39,wood,plum,flax);
    if(mode==='phone'){
      box(80,6,49,91,slate,ink,sky);
      box(83,12,43,74,lake,ink,mist);
      r(99,9,11,1,ink);e(104,91,3,3,ink);
      e(104,38,15,15,leaf);person(a,'mei',104,51,'down',0,.99);
      a.text(104,59,'MEI',cream,2);
      for(let i=0;i<3;i++)e(97+i*7,76+Math.round(Math.sin(i-n*.5)),2,2,cream);
      cup(a,42,83,n,-1);cup(a,161,83,n+7,1);
    }else{
      box(53,46,102,58,plum,ink,flax);box(55,48,98,54,cream,wood,lemon);
      const t=mode==='work'?'ONE MORE':'COME HOME';
      a.text(103,56,t,plum,2);
      for(let j=0;j<4;j++)r(65,73+j*6,41+noise(j,6)%37,1,wood);
      r(91,74,3,22,flax);
    }
  }
  return {person,booth,note,familiar,quiet,glass,cup,colors:{ink,night,lake,tile,sky,mist,pine,leaf,sage,plum,red,rose,wood,cedar,flax,gold,lemon,cream,sun,paper,slate}};
})();
