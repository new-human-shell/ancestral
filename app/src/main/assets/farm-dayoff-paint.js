/* Number Zero's livery. All the little pictures are made on the game's
   integer grid, with the original characters riding in the upper windows. */
'use strict';
window.FarmDayOffPaint=(()=>{
  const D=FarmDayOffData;
  const w=232,h=146,W=500,H=324,pi=Math.PI;
  const C={
    ink:'#282339',black:'#1a192e',navy:'#263653',denim:'#36517a',blue:'#507ac0',lake:'#3987a4',sea:'#37aaa9',
    cyan:'#8ae3d7',sky:'#90cff1',iris:'#6962a2',mist:'#b2dce6',ice:'#def7eb',cream:'#fff1c6',white:'#fff8e7',
    lemon:'#ffe684',sun:'#ffc352',honey:'#df902b',rust:'#b65029',orange:'#f88e44',red:'#c43835',coral:'#ef5d4e',
    rose:'#a44362',pink:'#f18399',shell:'#f3b3ad',violet:'#905a91',blush:'#d498b5',
    bark:'#66383d',wood:'#975135',clay:'#c77549',sand:'#e5ac68',beige:'#efd79e',
    pine:'#17504e',deep:'#1b6657',teal:'#298368',grass:'#47964b',green:'#78b945',bud:'#bcd94c',lime:'#e4ed87'
  };
  const {ink,black,navy,denim,blue,lake,sea,cyan,sky,iris,mist,ice,cream,white,lemon,sun,honey,rust,orange,red,
    coral,rose,pink,shell,violet,blush,bark,wood,clay,sand,beige,pine,deep,teal,grass,green,bud,lime}=C;
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame=n=>still()?0:n;
  const rnd=(i,j,s=0)=>FarmArt.noise(Math.floor(i),Math.floor(j),s);
  const wave=(t,r=1)=>Math.round(Math.sin(t)*r);
  const mod=D.mod;
  const fit=(x,a,b)=>Math.min(b,Math.max(a,x));
  const kit=canvas=>FarmPlacesArt.kit(canvas);
  function scale(a,x,y,z,fn){
    const d=a.d;d.save();d.translate(Math.round(x),Math.round(y));d.scale(z,z);fn();d.restore();
  }
  function clip(a,x,y,u,v,fn){
    const d=a.d;d.save();d.beginPath();d.rect(x,y,u,v);d.clip();fn();d.restore();
  }
  function sparkle(a,x,y,r=2,c=white){
    a.r(x-r,y,r*2+1,1,c);a.r(x,y-r,1,r*2+1,c);
  }
  function cloud(a,x,y,r,c){
    const {e}=a;
    e(x,y,r,Math.round(r*.22),c);e(x-r*.3,y-r*.18,Math.round(r*.5),Math.round(r*.34),c);
    e(x+r*.4,y-r*.12,Math.round(r*.36),Math.round(r*.24),c);
  }
  function skybox(a,bottom=79,width=w,offset=0,dusk=false){
    const {r,e,f}=a;
    const colors=dusk?[navy,denim,iris,violet,rose,coral,shell]:[lake,blue,sky,mist,ice,cream,lemon];
    for(let i=0;i<7;i++)r(0,Math.floor(i*bottom/7),width,Math.ceil(bottom/7)+1,colors[i]);
    const x=width*.75,y=bottom*.29;
    e(x,y,15,15,'#fff0b848');e(x,y,12,12,dusk?cream:lemon);
    if(dusk){e(x+5,y-5,10,10,iris);for(let i=0;i<26;i++)r(rnd(i,7)%width,rnd(i,0)%Math.floor(bottom*.44),1,1,white);}
    for(let i=0;i<7;i++){
      const px=mod(i*113-offset,width+90)-39,py=9+rnd(i,4)%Math.floor(bottom*.48);
      cloud(a,px,py,10+rnd(i,3)%18,dusk?blush:ice);
    }
    for(let j=0;j<3;j++){
      const pts=[[0,bottom]];
      for(let i=0;i<width+14;i+=12){
        const t=i+offset*(1.4+j*.37);
        pts.push([i,bottom-28+j*9+wave(.051*t+j,7)+wave(.11*t+j*2,4)]);
      }
      f([...pts,[width,bottom]],(dusk?[iris,denim,navy]:[sky,sea,teal])[j]);
    }
  }
  function shadow(a,x,y,xr,yr=3){a.e(x,y,xr,yr,'#25153455');}
  function tree(a,x,y,z=1,c=green,cherry=false){
    const {e,line,r}=a;
    scale(a,x,y,z,()=>{
      shadow(a,1,0,13,3);r(-3,-27,6,27,bark);r(-2,-24,2,23,clay);
      for(const j of [-1,1])line(0,-10,j*10,-26,bark,2);
      for(let i=0;i<5;i++){
        const u=[-9,9,0,-4,7][i],v=[-25,-24,-31,-37,-37][i];
        e(u,v,11,11,pine);e(u,v-2,10,10,c===bud?grass:deep);
        e(u-2,v-4,8,7,c);
        for(let n=0;n<6;n++){
          const X=u+rnd(i,n)%15-9,Y=v+rnd(n,i)%11-10;
          r(X,Y,3,2,n%2?bud:lime);
          if(cherry&&n%3)e(X+1,Y+5,2,2,coral);
        }
      }
    });
  }
  function hedge(a,x,y,width,c=green){
    const {e,r}=a;
    r(x,y-9,width,10,pine);
    for(let i=0;i<width;i+=9){
      const j=rnd(x+i,y)%4;
      e(x+i,y-8-j,7,7,deep);e(x+i-1,y-10-j,6,5,c);r(x+i-3,y-14-j,4,2,bud);
      if(i%4===0)r(x+i-2,y-9-j,3,2,lemon);
    }
  }
  function water(a,x,y,width,height,n=0,glare=false){
    a.r(x,y,width,height,lake);
    for(let i=0;i<width*height/90;i++){
      const u=x+rnd(i,90)%width,v=y+rnd(i,14)%height,d=Math.min(width+x-u,3+rnd(i,17)%14);
      a.r(u,v,d,1,i%3===0?cyan:sea);
    }
    if(glare)for(let j=0;j<height;j+=4){
      const u=x+width*.66+wave(.22*j+n*.11,7);
      a.r(u,y+j,fit(12+wave(j*.27-n*.2,8),1,width*.23),1,j%3?lemon:cream);
    }
  }
  function pane(a,x,y,width,height,bright=false){
    const {box,r,line}=a;
    box(x-2,y-2,width+4,height+5,wood,ink,sand);
    box(x,y,width,height,bright?sun:denim,ink);
    r(x+1,y+2,width-2,height*.4,bright?lemon:lake);
    line(x+2,y+height-2,x+width-3,y+1,bright?cream:sky);
    r(x+width*.5,y,1,height,ink);r(x,y+height*.48,width,1,bark);
    r(x-3,y+height,width+6,2,cream);
  }
  function house(a,x,y,u=63,v=60,c=clay,open=false){
    const {box,r,line,f}=a;
    box(x,y-v,u,v,c,bark,sand);
    r(x+u-7,y-v+2,6,v-3,'#6b26384a');
    box(x+8,y-v-15,9,20,clay,bark,sand);
    f([[x-4,y-v+1],[x+7,y-v-12],[x+u-8,y-v-12],[x+u+5,y-v+1]],navy);
    line(x-3,y-v,x+u+3,y-v,ink,3);line(x+7,y-v-11,x+u-9,y-v-11,blue,2);
    for(let i=0;i<Math.floor(u/24);i++)pane(a,x+7+i*23,y-v+7,15,14,open);
    box(x+7,y-25,14,25,open?ink:teal,bark,cream);r(x+10,y-21,8,7,cyan);r(x+17,y-11,2,2,lemon);
    pane(a,x+u-28,y-24,20,14,open);r(x+u-30,y-7,22,4,bark);
    for(let i=0;i<7;i++)a.e(x+u-27+i*3,y-8,2,2,i%3?grass:pink);
    r(x-1,y-3,u+2,3,wood);r(x+3,y-2,21,3,sand);
  }
  function bunt(a,x,y,to,v,count=12,sag=10){
    const {f,line}=a;
    const row=i=>[x+(to-x)*i/count,y+(v-y)*i/count+wave(pi*i/count,sag)];
    for(let i=0;i<count;i++){
      const [X,Y]=row(i),[u,w]=row(i+1);
      line(X,Y,u,w,ink);
      f([[X+2,Y+1],[u-2,w+1],[(X+u)/2,(Y+w)/2+8]], [sun,coral,white,cyan,pink][i%5]);
    }
  }
  function chair(a,x,y,c=teal){
    const {line,r,box}=a;
    for(const j of [-1,1])line(x+j*6,y,x+j*5,y-16,ink,2);
    box(x-7,y-20,15,9,c,ink,cream);box(x-8,y-10,17,6,c,ink,lemon);
    r(x-4,y-16,10,1,'#fff8d586');
  }
  function parasol(a,x,y,c=coral){
    const {r,e,line,f}=a;
    r(x-1,y-38,3,39,ink);r(x,y-36,1,34,sand);e(x,y-39,2,2,sun);
    for(let i=0;i<6;i++){
      const u=x-24+8*i,b=y-25;
      f([[x,y-39],[u,b],[u+9,b]],i%2?cream:c);e(u+4,b,4,3,i%2?beige:c);
    }
    line(x-25,y-26,x+24,y-26,ink);
  }
  const sheets=new Map();
  function sprite(a,p,x,y,dir='down',pose=0,z=1){
    if(!p)return;
    const key=p.id+'-'+p.age;
    if(!sheets.has(key)){
      if(sheets.size>70)sheets.clear();
      sheets.set(key,FarmSprites.create(p.appearance,0,p.age,false));
    }
    const image=sheets.get(key).frame(dir,pose);
    const width=24*z,height=32*z;
    a.d.drawImage(image,Math.round(x-width/2),Math.round(y-height),width,height);
  }
  function wheel(a,x,y,r,t=0){
    a.e(x,y,r+2,r+2,black);a.e(x,y,r,r,navy);a.e(x,y,r-2,r-2,sand);
    for(let i=0;i<4;i++){
      const q=t+pi*i/2;
      a.line(x,y,x+(r-2)*Math.cos(q),y+(r-2)*Math.sin(q),bark,2);
    }
    a.e(x,y,2,2,cream);
  }
  function bus(a,x,y,n=0,z=1,players=[],float=false){
    const {e,r,line,box,f}=a;
    scale(a,x,y,z,()=>{
      shadow(a,0,-1,75,7);
      box(-71,-52,139,45,teal,ink,cream);
      box(-68,-49,137,39,pine,ink,cyan);
      r(-70,-25,138,11,teal);r(-70,-21,138,4,sun);
      r(-70,-15,137,2,orange);r(-72,-44,141,2,cream);
      for(let j=0;j<6;j++){
        const u=-65+18*j;
        box(u,-42,17,17,denim,ink,ice);
        f([[u+2,-40],[u+13,-40],[u+2,-30]],lake);
        r(u+1,-39,15,1,sky);
        if(players[j])clip(a,u+1,-40,15,14,()=>sprite(a,players[j],u+8,-16));
      }
      box(45,-44,23,21,sky,black,white);r(56,-41,1,18,ink);
      line(47,-26,56,-40,cream);r(49,-23,15,8,ink);a.text(56,-22,'0',lemon);
      box(23,-42,20,31,sun,ink,cream);r(32,-40,2,29,bark);
      for(const u of [26,35])r(u,-39,5,15,navy);
      box(-31,-25,43,12,ink,black);a.text(-9,-22,'NUMBER 0',cream);
      for(let i=0;i<28;i++){
        const u=-69+i*5,v=-55-wave(n*.27+i,1);
        e(u,v,4,4,deep);e(u-1,v-2,3,3,i%2?green:bud);
        if(i%4===0)e(u,v-4,2,2,i%8?pink:lemon);
      }
      r(-72,-54,142,3,pine);r(-72,-52,142,2,lemon);
      for(let i=0;i<9;i++)r(-68+i*16,-66,2,14,navy);
      r(-69,-66,132,2,ink);r(-68,-65,130,1,sand);
      chair(a,-46,-59,rose);chair(a,-22,-59,blue);parasol(a,7,-58,orange);
      box(35,-69,23,10,clay,bark,sand);hedge(a,40,-69,15);
      for(const dx of [-45,46]){
        wheel(a,dx,-9,9,n*.34);
        if(float)for(let j=0;j<6;j++){
          const t=n*.35+j*pi/3,u=dx+14*Math.cos(t),v=-8+14*Math.sin(t);
          line(dx,-8,u,v,wood,2);r(u-3,v-2,7,5,sun);r(u-2,v-2,5,1,cream);
        }
      }
      r(66,-23,5,6,lemon);r(-73,-24,4,6,red);
      r(62,-11,11,5,bark);r(62,-11,11,2,ice);
    });
  }
  function ticket(k,p,stop){
    const id=D.index(k);
    return (a,frameNo)=>{
      const n=frame(frameNo),{box,e,r,line,text}=a;
      r(0,0,w,h,pine);
      for(let i=0;i<29;i++)r(i*8,0,1,h,'#93dec73c');
      const c=[coral,teal,iris,honey][id%4];
      box(12,12,208,122,sand,ink,white);box(14,14,204,116,beige,bark,cream);
      r(16,16,200,28,c);text(82,25,'NUMBER ZERO',cream,2);r(20,48,125,2,clay);
      for(let j=0;j<14;j++)r(150,19+j*8,1,5,bark);
      for(const u of [13,219])for(let i=0;i<8;i++)e(u,25+13*i,3,3,pine);
      box(157,21,54,72,sky,ink,white);
      clip(a,159,23,50,68,()=>{
        cloud(a,168+wave(.09*n,5),37,15,ice);
        hedge(a,155,90,55);
        sprite(a,p,184,97+wave(.12*n),n%50<6?'left':'down',0,2);
      });
      text(81,62,D.name(k).toUpperCase(),ink,2);
      text(81,85,D.stops[stop][1],bark);
      for(let i=0;i<7;i++){
        const x=29+17*i;r(x,105,17,2,bark);
        e(x,106,4,4,ink);e(x,106,3,3,D.road[i]===stop?coral:cream);
      }
      text(184,99,'DAY OFF',ink);
      text(184,111,String(id+1).padStart(2,'0'),c,2);
      if(n%9<6)sparkle(a,204,29+wave(.25*n),2,white);
    };
  }
  function riders(group,flags){
    return (a,frameNo)=>{
      const n=frame(frameNo);
      a.r(0,0,w,h,pine);
      for(let i=0;i<6;i++){
        const x=5+i%3*76,y=4+Math.floor(i/3)*72;
        a.box(x,y,70,66,teal,ink,sun);
        if(!group[i])continue;
        const p=group[i];
        a.box(x+4,y+5,62,45,sky,ink,cream);
        clip(a,x+5,y+6,60,42,()=>{
          cloud(a,x+24+wave(.1*n+i,4),y+19,16,ice);
          sprite(a,p,x+35,y+70+wave(.14*n+i),Math.floor(n/22+i)%4===0?'right':'down',0,2);
        });
        if(flags[i]){
          a.e(x+60,y+11,5,5,ink);a.e(x+60,y+11,4,4,flags[i]===2?sun:coral);
        }
        a.text(x+35,y+55,p.name.toUpperCase(),cream);
      }
    };
  }
  function together(one,two){
    return (a,frameNo)=>{
      const {r,box}=a,n=frame(frameNo);
      skybox(a,95,w,n*.33);tree(a,34,100,1.8);tree(a,214,101,1.2,bud);
      r(0,92,w,54,grass);r(0,99,w,47,green);
      box(42,108,146,24,rose,bark,cream);
      for(let i=0;i<14;i++)r(48+10*i,109,4,21,'#fff0c345');
      sprite(a,one,89,109+wave(.11*n),n%40<30?'right':'down',0,2);
      sprite(a,two,143,109+wave(.15*n),n%37<26?'left':'down',0,2);
      box(104,104,24,17,clay,bark,sand);r(110,102,13,2,cream);
      bunt(a,0,2,w,9,14,17);
    };
  }
  const preview=(stop,k)=>((a,n)=>FarmDayOffViews.postcard(a,stop,k,frame(n)));
  return {w,h,W,H,pi,C,frame,still,rnd,wave,mod,fit,kit,scale,clip,sparkle,cloud,skybox,shadow,tree,hedge,water,
    pane,house,bunt,chair,parasol,sprite,wheel,bus,ticket,riders,together,preview};
})();
