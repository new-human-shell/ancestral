/* The little book is a single recto printed in eight panels. The folding
   views sample that same sheet, including the upside-down top row. */
'use strict';
window.FarmFoldArt=(()=>{
  const ink='#2a223a',graphite='#574155',blue='#34477b',deep='#262a50',mid='#486697',teal='#357678',
    green='#60a888',mint='#9dd4b9',hot='#b54946',rose='#e68069',gilt='#fbaf50',gold='#feda81',
    light='#fff8db',paper='#fbe9b9',shade='#e6c796',tan='#b57b54',wood='#834639',red='#a75433';
  const surface=(w,h)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;
    return FarmPlacesArt.kit(c);
  };
  const overlay=(a,x,y,r,colors)=>colors.forEach((c,i)=>a.e(x,y,r-i*3,r-i*3,c));
  function desk(a){
    const {w,h,r}=a;
    a.plank(0,0,w,h,[wood,red,tan]);
    for(let i=0;i<h;i+=23){
      r(0,i,w,2,'#451f3755');
      for(let j=0;j<3;j++)r((i*7+j*61)%w,i+4,12,1,'#f7bb8155');
    }
  }
  function pen({r,d,f},x,y){
    d.save();d.translate(x,y);d.rotate(-.18);
    r(-2,0,5,45,ink);r(-1,1,3,43,gilt);r(-1,1,1,42,gold);
    r(-2,2,5,2,rose);r(-2,4,5,2,mid);r(-2,6,5,1,light);
    f([[-2,44],[2,44],[0,50]],paper);r(0,48,1,2,ink);d.restore();
  }
  // Eight original woodcut-sized illustrations. A window has the same
  // position in every plate. Facing pages can share the source of light.
  function plate(a,i,lit=false){
    const {r,e,f,line,box,text}=a;
    const floor=34,bg=lit?['#48527a','#57435d','#573e5a','#453557']:['#bbe2cb','#a9bec7','#a6d5be','#b6c4dc'];
    const wall=bg[i%4];
    r(0,0,36,46,i===1?deep:lit?'#f5cc8b':paper);
    if(i===1){
      text(18,5,'ONE',paper);text(18,12,'ROOM',gold);
      r(3,20,30,1,mid);r(4,19,4,1,paper);r(27,19,4,1,paper);
      box(11,24,14,16,lit?gilt:blue,light);
      r(17,24,2,16,light);r(11,31,14,1,light);
      e(15,28,2,2,gold);e(16,27,2,2,lit?gilt:blue);
      for(let j=0;j<7;j++)r(4+j*4,42,2,1,rose);
      return;
    }
    r(2,2,32,35,wall);
    for(let x=4;x<34;x+=6)r(x,2,1,32,lit?'#22244655':'#fff7d946');
    r(2,floor,32,6,lit?wood:tan);r(2,33,32,1,graphite);
    box(16,6,14,15,lit?gold:mid,deep,lit?light:blue);
    if(lit){e(23,12,4,4,gilt);r(17,17,12,3,rose);}
    else{e(20,10,2,2,light);e(21,9,2,2,mid);r(25,14,1,1,light);}
    r(22,6,1,14,deep);r(16,13,13,1,deep);r(14,21,18,2,graphite);
    if(lit)f([[16,23],[29,23],[23,38],[3,38]],'#ffd07758');
    const chair=(x,y)=>{
      r(x,y,2,15,wood);r(x+6,y+9,2,6,ink);
      r(x+1,y+1,2,7,hot);r(x+1,y+8,7,2,red);r(x,y+8,9,1,gilt);
    };
    const books=(x,y,n)=>{
      for(let j=0;j<n;j++){
        const dx=x+(j%2),dy=y-j*2;
        r(dx,dy,9,2,[mid,hot,teal,gilt][j%4]);r(dx+1,dy+1,7,1,light);
      }
    };
    if(i===2){
      r(5,10,8,23,wood);r(6,11,6,22,tan);r(10,22,1,1,gold);
      r(5,36,14,2,hot);r(6,36,12,1,gilt);
    }
    if(i===3){
      box(4,23,11,13,tan,wood,gold);r(8,23,2,12,shade);
      books(18,34,2);books(22,29,3);
    }
    if(i===4){chair(8,21);books(10,27,5);books(20,34,3);}
    if(i>=5){
      chair(6,21);books(17,34,4);r(15,26,15,2,ink);r(15,26,15,1,tan);
      if(i>=6){r(18,24,8,2,light);line(19,24,23,20,ink);}
      if(i>=7){
        r(28,18,1,8,ink);r(25,25,6,1,ink);
        e(28,19,3,3,light);f([[25,14],[30,14],[32,19],[24,19]],gilt);
      }
      if(i===8){
        r(3,8,11,10,paper);r(7,7,3,2,hot);
        line(4,13,8,10,blue);line(8,10,12,13,blue);box(5,13,7,4,tan,blue);
        chair(26,23);r(10,36,13,2,gilt);r(11,36,11,1,hot);
      }
    }
    text(18,40,String(i),deep);
  }
  function page(a,i,x,y,k=1,lit=false){
    const p=surface(36,46);plate(p,i,lit);a.d.drawImage(p.d.canvas,x,y,36*k,46*k);
  }
  const layout=[[5,4,3,2],[6,7,8,1]];
  function printed(lit){
    const a=surface(144,92);
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){
      a.d.save();a.d.translate(i*36,j*46);
      if(!j){a.d.translate(36,46);a.d.rotate(Math.PI);}
      page(a,layout[j][i],0,0,1,lit);a.d.restore();
    }
    return a.d.canvas;
  }
  function typed(){
    const a=surface(144,92),{r,e,box,text,line}=a;
    r(0,0,144,92,paper);r(13,0,1,92,'#e89282');
    for(let i=0;i<11;i++)r(0,8+i*8,144,1,'#87a6b6');
    for(let j=0;j<3;j++)e(5,13+j*33,3,3,shade);
    text(42,11,'DRAFT',blue);text(118,11,'2017',wood);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++)r(19+i*24,21+j*8,20-(j*7+i*3)%11,1,blue);
    box(93,58,42,20,shade,wood);text(114,63,'HOLD',hot);r(99,71,27,1,tan);
    line(25,70,66,70,graphite);
    for(let i=0;i<5;i++)line(25+10*i,68,31+10*i,73,graphite);
    return a.d.canvas;
  }
  function creases(a,s,x,y){
    const {r}=a,c=s.folds||0;
    for(const [bit,k] of [[1,72],[2,36],[2,108]]){
      if(c&bit){r(x+k-1,y,1,92,'#3023345c');r(x+k,y,1,92,'#fff4c87d');}
      else for(let j=1;j<92;j+=5)r(x+k,y+j,1,2,wood);
    }
    if(c&4){r(x,y+45,144,1,'#30233458');r(x,y+46,144,1,'#fff8dbb9');}
    else for(let i=0;i<144;i+=5)r(x+i,y+46,2,1,wood);
    if(c===7){
      for(let i=0;i<72;i+=4)r(x+36+i,y+45,2,2,hot);
      for(let i of [36,108])a.e(x+i,y+46,3,3,ink);
      if(s.cut)r(x+36,y+45,18*s.cut,2,ink);
    }
  }
  function flat(a,s,turn=0,q=0){
    const {d,r}=a,x=20,y=13;
    desk(a);pen(a,7,54);
    const front=printed(!!s.lamp),back=typed(),top=s.verso?back:front,under=s.verso?front:back;
    r(x+2,y+3,144,92,graphite);
    d.drawImage(top,x,y);
    creases(a,s,x,y);
    if(!turn)return;
    const tilt=turn===8?q:Math.sin(q*Math.PI);
    const angle=Math.cos(Math.PI*tilt);
    function flap(l,t,w,h,pivot,vertical){
      if(turn===8){desk(a);pen(a,7,54);}
      else r(x+l,y+t,w,h,'#73412d');
      if(Math.abs(angle)<.01)return;
      d.save();
      if(vertical){d.translate(x,y+pivot);d.scale(1,angle);d.translate(0,-pivot);}
      else{d.translate(x+pivot,y);d.scale(angle,1);d.translate(-pivot,0);}
      if(angle<0){
        d.translate(144,0);d.scale(-1,1);
        d.drawImage(under,144-l-w,t,w,h,144-l-w,t,w,h);
      }else d.drawImage(top,l,t,w,h,l,t,w,h);
      r(l,t,w,h,'rgba(43,28,50,'+(Math.abs(Math.sin(Math.PI*tilt))*.34)+')');
      d.restore();
    }
    if(turn===1)flap(72,0,72,92,72,false);
    if(turn===2){flap(0,0,36,92,36,false);flap(108,0,36,92,108,false);}
    if(turn===4)flap(0,0,144,46,46,true);
    if(turn===8)flap(0,0,144,92,72,false);
  }
  function scissors(a,cut){
    if(cut===4)return;
    const x=56+18*cut,y=59,{e,line}=a;
    for(const k of [-1,1]){
      const j=cut%2?6:9;
      line(x,y+k*2,x-26,y-j*k,ink,3);line(x,y+k*2,x-26,y-j*k,light,2);
      e(x-28,y-j*k,6,5,ink);e(x-28,y-j*k,5,4,hot);e(x-28,y-j*k,2,2,shade);
    }
    e(x-17,y,2,2,ink);e(x-17,y,1,1,gold);
  }
  // Looking down at a one-cut book. Each of the four central edges stays
  // 36 pixels long as the slit opens into a diamond, then into a cross.
  function pinch(a,z,lit){
    const {d,r,f,line}=a;
    desk(a);
    const theta=(z/4)*Math.PI/2,dx=36*Math.cos(theta),dy=36*Math.sin(theta),x=92,y=36;
    // Move the eye as the ridge closes so that all four wings are visible.
    const eye=-Math.PI/5*(Math.max(z-2,0)/2)**2;
    const pt=[[-36-dx,0],[-dx,0],[0,-dy],[dx,0],[36+dx,0],[0,dy]].map(([u,v])=>
      [x+Math.cos(eye)*u-Math.sin(eye)*v,y+(Math.sin(eye)*u+Math.cos(eye)*v)*.65]);
    function card(i,j,k,shadow){
      const [l,t]=pt[i],[u,v]=pt[j];
      f([[l+3,t+49],[u+3,v+49],[u+9,v+53],[l+9,t+53]],'#3423307a');
      if(Math.abs(u-l)>1){
        d.save();d.transform((u-l)/36,(v-t)/36,0,1,l,t);
        page(a,k,0,0,1,lit);if(shadow)r(0,0,36,46,'#4a305b54');d.restore();
      }
      line(l,t,u,v,light,2);line(l,t+46,u,v+46,ink);line(l,t,l,t+46,tan);line(u,v,u,v+46,tan);
    }
    card(1,2,4,true);card(2,3,3,true);card(0,1,6,false);card(3,4,1,false);
    if(pt[5][0]>pt[3][0])card(3,5,8,true);else card(5,3,8,false);
    card(1,5,7,false);
    for(let j of [-1,1]){
      const hand=92+j*(43+dx);
      line(hand,61,hand+j*9,61,gold,2);line(hand,61,hand+j*5,56,gold,2);line(hand,61,hand+j*5,66,gold,2);
    }
  }
  function turn(a,i,lit=false,edge=0){
    desk(a);
    const x=i===1||i===8?56:20;
    const {r,d}=a;
    r(x+3,15,i===1||i===8?72:144,93,graphite);
    r(x,14,i===1||i===8?72:144,92,tan);
    r(x,12,i===1||i===8?72:144,92,shade);
    if(i>1&&i<8){
      page(a,i,x,10,2,lit);page(a,i+1,x+72,10,2,lit);
      r(x+69,10,3,92,'#5a31485c');r(x+72,10,2,92,'#46274585');
      if(edge){
        const q=Math.cos(Math.PI*Math.abs(edge));d.save();d.translate(92,10);d.scale(q*(edge<0?-1:1),1);
        page(a,q>0?(edge>0?i+1:i):(edge>0?i+2:i-1),0,0,2,lit);
        r(0,0,72,92,'#623c5262');d.restore();
      }
    }else page(a,i,x,10,2,lit);
    pen(a,7,25);
  }
  function lamp(a,n,s){
    const {r,e,box,d,line}=a;
    a.horizon(66,true);r(0,68,184,5,deep);a.plank(0,73,184,45,[wood,'#694439',tan]);
    r(0,73,184,45,'#2621486b');r(22,0,4,72,ink);r(164,0,4,73,ink);r(0,25,184,3,deep);
    overlay(a,92,62,54,['#f69c5525','#fab44c29','#fc985c22','#ffd34e24']);
    e(92,91,58,9,'#38192f80');e(92,88,46,9,gilt);e(92,88,45,7,ink);
    for(let j=0;j<4;j++){
      const x=37+j*27,y=38+(j%2?7:0),v=j%2?-7:7;
      d.save();d.transform(.75,v/36,0,1,x,y);
      page(a,j+4,0,0,1,true);
      r(0,0,36,46,j%2?'#6f39274b':'#ffcc6944');
      d.restore();line(x,y,x+27,y+v,gold);
      if(j===1)overlay(a,x+17,y+9,7,['#ffdb7e40','#fff4cf80']);
    }
    e(89,31,4,4,light);
    if(s.fridge){
      d.save();d.translate(132,85);d.scale(.75,.75);
      r(-2,-2,52,36,paper);FarmLulu.picture(r,s.fridge.cells);d.restore();
    }
    for(let i=0;i<9;i++)r(40+(i*17)%106,16+(i*23+Math.sin(n*.35+i)*3)%37,1,1,gold);
  }
  function counter(a,x,y,n){
    const {e,r,line}=a;
    overlay(a,x,y-10,23,['#fec25b17','#ffd05b21','#ffde8738']);
    r(x-11,y-1,22,2,ink);e(x,y-14,4,3,light);
    for(let j=0;j<4;j++){
      const u=x-10+j*5,v=y-13+j%2;
      r(u,v,5,12,j%2?gilt:gold);r(u,v,1,12,tan);
      r(u+1,v+3,3,4,j===2?light:hot);r(u+2,v+3,1,4,wood);
    }
    const i=(n*3|0)%8;r(x-6+i*2,y-16-i%4,1,1,light);
  }
  function staple(a,left,right,held){
    const {r,e,d,box,line,text}=a;
    desk(a);pen(a,160,27);
    for(let j=0;j<4;j++)box(27-j,14-j,122,91,paper,wood,light);
    d.drawImage(typed(),29,14,110,74);
    text(84,90,'ROOMS  2017',mid);
    r(41,22,18,2,graphite);r(51,37,15,1,graphite);
    for(let j=0;j<5;j++)r(75+j*3,34,1,4,wood);
    if(held)return;
    for(let j=0;j<2;j++){
      const x=74+22*j,sgn=j?1:-1,y=[left,right][j]?5:44;
      line(x-7,21,x-5+4*sgn,y,graphite,3);line(x+6,21,x+4+4*sgn,y,graphite,3);
      line(x-5+4*sgn,y,x+4+4*sgn,y,graphite,3);
      line(x-6,21,x-4+4*sgn,y,light);line(x+7,21,x+5+4*sgn,y,light);
      line(x-4+4*sgn,y,x+4+4*sgn,y,light);
    }
    box(61,13,48,15,ink,deep,graphite);r(66,17,37,2,blue);
    for(let j of [62,93]){r(j,26,15,3,mid);r(j,26,15,1,light);}
  }
  function spool(a,rows){
    const {w,r,e,d,box,text}=a;
    a.plank(0,0,w,118,[graphite,wood,tan]);box(6,21,172,90,mid,ink,blue);
    box(9,26,166,79,shade,graphite,light);
    for(let x of [14,169]){e(x,56,9,10,ink);e(x,56,6,8,teal);e(x,56,3,3,mint);}
    box(19,50,145,14,ink);r(20,50,143,1,blue);
    box(33,93,117,9,ink);r(36,95,10,5,green);text(88,95,'READY',gold);
    for(let x of [134,140])r(x,95,5,3,hot);
    const h=9+13*rows;
    r(29,57-h,126,h+2,paper);r(29,57-h,126,1,light);
    for(let j=0;j<9;j++)for(let x of [32,151]){
      if(53-8*j>57-h)e(x,53-8*j,1,1,graphite);
    }
    if(rows>0){
      d.drawImage(typed(),1,5,142,18,35,59-h,115,14);
      for(let j=1;j<rows;j++)for(let x of [46,79,110])r(x,63-h+13*j,17+(j*x%13),1,blue);
    }
    if(rows===4){
      d.drawImage(printed(false),0,0,144,92,36,61,110,27);r(35,61,113,27,'#ffffff55');
    }else{
      for(let x=26;x<161;x+=8)r(x,77,5,2,graphite);
    }
  }
  function shadow(a,slot,on){
    const {r,e,line,box,f}=a;
    a.horizon(49,slot===3);
    r(0,49,184,69,deep);r(0,44,184,5,graphite);
    for(let i=0;i<6;i++){
      const x=4+30*i,y=13+(i*5)%18;
      box(x,y,27,48,blue,ink,mid);
      for(let j=0;j<3;j++)for(let k=0;k<3;k++)r(x+j*8+3,y+4+k*9,5,5,(i===2&&k===0&&j===1)?on?gold:deep:((i*3+j+k+slot)%4===0?rose:deep));
    }
    r(0,41,184,8,wood);r(0,41,184,1,tan);
    for(let x of [8,90,171])r(x,0,4,49,graphite);
    a.plank(0,49,184,69,[wood,red,tan]);
    box(34,53,113,57,paper,wood,light);
    for(let x=38;x<140;x+=5)for(let y=58;y<109;y+=5)r(x,y,1,1,mid);
    for(let x of [56,121]){
      r(x,65,2,35,blue);r(x-11,90,27,1,blue);
      line(x,66,x+17,85,blue);line(x,66,x-11,90,blue);
    }
    if(on)f([[75,23],[76,23],[118+slot*15,106],[54+slot*15,106]],'#ffdc633c');
    if(slot<3){
      const x=10+slot*17;
      for(let i=0;i<3;i++)f([[i*77-x,49],[i*77+19-x,49],[i*77+57-2*x,118],[i*77+30-2*x,118]],'#2e244951');
    }else r(0,49,184,69,'#2625476f');
    pen(a,157,57);if(slot===3&&on)e(75,21,4,4,'#ffe58464');
  }
  function stub(a,edge){
    const {r,d,box,e,text}=a;desk(a);
    box(35,12,115,88,paper,ink,light);r(41,17,103,70,deep);
    for(let i=0;i<5;i++){
      const y=27+i%2*5,x=44+i*19;
      box(x,y,19,53,mid,ink,blue);
      for(let j=0;j<2;j++)for(let k=0;k<4;k++)r(x+j*8+3,y+4+k*10,5,5,(j+k+i)%4?deep:gold);
    }
    r(44,77,98,9,teal);for(let j=0;j<9;j++)r(48+j*11,78+j%4,6,1,mint);
    r(47,19,3,64,wood);r(109,19,3,64,wood);r(41,43,103,3,wood);
    e(91,61,5,5,gilt);e(98,62,4,5,rose);r(89,55,5,2,green);
    text(93,90,'17  10  17',wood);
    const x=25+edge*81,y=49+edge*12;
    d.save();d.translate(x,y);d.rotate(.1+edge*.22);
    box(0,0,112,33,gilt,red,gold);r(5,4,4,25,hot);text(46,8,'ONE WAY',ink,2);
    r(14,20,60,1,wood);for(let j=0;j<9;j++)r(16+6*j,22,3,6,mid);r(85,0,1,32,wood);text(97,12,'29',blue);d.restore();
  }
  return {flat,scissors,pinch,turn,lamp,counter,staple,spool,shadow,stub};
})();
