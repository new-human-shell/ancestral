/* The mirror at Hoggard. The left half of the sheet is the only portrait
   used on the map or during the entrance, even if the player skips ahead. */
'use strict';
window.FarmSixReveal=(()=>{
  const night='#0b0a20',ink='#17152c',deep='#292044',iris='#59478a',violet='#7964a9',
    ice='#b4dce8',white='#fffff9',cyan='#6ef4ff',burgundy='#6e1d45',ruby='#ad3054',
    red='#e34f5d',peach='#ff8d71',bronze='#915047',amber='#e29155',gold='#ffca66',cream='#ffeeb4';
  const {round,sin,cos,PI}=Math;
  const ease=(t,at,duration)=>{
    const v=Math.max(0,Math.min(1,(t-at)/duration));
    return v*v*(3-2*v);
  };
  function pen(d){
    const {rect:r,poly,ellipse:e}=FarmArt.brush(d);
    function p(c,...coords){
      const pts=[];
      for(let k=0;k<coords.length;k+=2)pts.push([round(coords[k]),round(coords[k+1])]);
      poly(pts,c);
    }
    function l(c,w,...coords){
      for(let k=0;k<coords.length-2;k+=2){
        const x=coords[k],y=coords[k+1],dx=coords[k+2]-x,dy=coords[k+3]-y;
        const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
        for(let j=0;j<=n;j++)r(x+j*dx/n,y+j*dy/n,w,w,c);
      }
    }
    function star(x,y,s,c){
      p(c,x,y-s,x+s*.2,y-s*.2,x+s*.72,y,x+s*.2,y+s*.2,x,y+s,x-s*.2,y+s*.2,x-s*.72,y,x-s*.2,y-s*.2);
      r(x,y,1,1,white);
    }
    function glow(x,y,s,c){
      const g=d.createRadialGradient(x,y,0,x,y,s);
      g.addColorStop(0,c+'a0');g.addColorStop(.4,c+'48');g.addColorStop(1,c+'00');
      r(x-s,y-s,s*2,s*2,g);
    }
    return {r,p,e,l,star,glow};
  }
  function sheet(w,h,paint){
    const c=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const d=c.getContext('2d');d.imageSmoothingEnabled=false;
    paint(pen(d));return c;
  }
  function sky({r,e,p,l,star,glow}){
    r(0,0,352,216,night);glow(161,99,150,iris);
    for(let i=0;i<154;i++){
      const x=FarmArt.noise(i,3)%352,y=FarmArt.noise(i,7)%216;
      r(x,y,1,1,[violet,ice,iris][i%3]);if(i%24===0)star(x,y,4,gold);
    }
    for(let i=0;i<7;i++){
      const x=14+i*54;
      p(ink,x-24,216,x-20,98,x,35+i%2*20,x+20,98,x+24,216);
      l(iris,1,x-18,96,x,36+i%2*20,x+18,96);
      r(x-22,96,45,2,deep);r(x-20,99,41,1,iris);
      for(let u=x-15;u<x+20;u+=7)r(u,101,4,115,deep);
    }
    e(176,175,165,45,night);e(176,170,159,43,bronze);e(176,169,157,42,deep);
    e(176,169,144,35,iris);e(176,169,142,34,ink);
    e(176,169,105,25,bronze);e(176,169,102,24,deep);
    for(let i=0;i<48;i++){
      const v=i*PI/24;
      l(amber,1,176+cos(v)*143,169+sin(v)*35,176+cos(v)*155,169+sin(v)*41);
    }
  }

  function torch(a,i,t){
    const {p,e,r,glow}=a,angle=(i-2.5)*PI/6;
    const x=round(176+144*cos(angle)),y=round(169+38*sin(angle));
    const n=round(t*12)+i,burn=ease(t,.15+i*.15,.18);
    e(x,y,9,3,night);r(x-4,y-22,9,22,ink);r(x-2,y-17,2,15,bronze);
    p(amber,x-9,y-23,x+10,y-23,x+4,y-16,x-4,y-16);
    e(x,y-23,9,2,night);
    if(!burn)return;
    const height=round(15*burn)+1;
    glow(x,y-26,25,red);
    for(let j=-2;j<=2;j++){
      const u=x+j*2,v=y-24;
      const top=height-round(3*Math.abs(j))+n%3;
      if(top<2)continue;
      p(peach,u-3,v,u+2*sin(j+n),v-top,u+3,v);
      r(u,v-top-(n+j)%8,1,1,gold);
    }
    e(x,y-26,4,4,gold);e(x,y-25,2,3,cream);
    r(x-8,y-23,17,1,gold);e(x,y+1,8,1,'#ff8d7150');
  }
  function constellation(a,t){
    const {star,p,l,e,glow,r}=a;
    glow(176,98,166,violet);
    for(let i=0;i<12;i++){
      const v=i*PI/6+t*.08,u=v+PI/6;
      l(iris,1,176+145*cos(v),99+99*sin(v),176+145*cos(u),99+99*sin(u));
      star(176+145*cos(v),99+99*sin(v),5+sin(t*4+i),gold);
    }
    for(const side of [-1,1]){
      const x=176+side*137,y=55+round(sin(t*2+side)*3);
      glow(x,y,38,ruby);
      p(burgundy,x-35,y,x-11,y-7,x,y-43,x+10,y-7,x+35,y,x+9,y+9,x,y+32,x-10,y+9);
      star(x,y,32,peach);star(x,y,19,cream);
      e(x,y,9,5,ink);e(x,y,4,5,red);r(x-1,y-4,2,8,night);r(x-3,y-4,2,2,white);
    }
  }
  const entrance=5.1,unmask=1.9;
  let parka,room;
  function preload(){
    if(parka)return;
    parka=new Image();
    parka.src='art/six-parka.webp';
    parka.decode?.().catch(()=>{});
  }
  // A slow first decode or an offline cache miss must not leave an empty
  // encounter, or bake a missing portrait into the dialogue card.
  function outline(d,hood){
    const {p,e,r,l}=pen(d);
    p(ink,0,212,7,166,59,132,157,128,205,165,212,212);
    p('#bf0a26',3,212,10,167,71,139,154,138,202,166,209,212);
    e(106,hood?91:119,90,hood?88:64,'#9b6551');
    e(104,hood?89:117,85,hood?84:60,'#ffdfad');
    if(hood){
      p('#e7192c',34,108,51,67,111,39,169,75,173,122,110,181);
      p('#0c0816',36,110,56,76,110,55,165,84,170,119,110,181);
      l(cyan,3,73,94,90,100);l(cyan,3,135,94,118,100);
    }else{
      e(105,62,55,53,'#77768c');
      p('#d5d4d8',51,72,54,28,74,14,109,8,145,16,162,43,138,60,100,38,74,43);
      p('#cf7c56',57,51,74,36,124,39,147,63,140,111,110,139,79,137,58,111);
      for(const x of [62,96]){l(ink,4,x,70,x+21,76);r(x+3,78,7,4,ink);}
      l(bronze,3,87,79,79,99,93,100);l(ink,2,70,111,90,115,114,108);
    }
    l('#7c0f2c',9,34,145,115,177,171,137);r(112,179,6,33,ink);r(111,178,8,12,gold);
  }
  function sprite(d,hood,x,bottom,size){
    preload();
    d.save();d.imageSmoothingEnabled=false;
    d.translate(round(x-size/2),round(bottom-size));
    if(parka.complete&&parka.naturalWidth){
      // Leave the gutter and the bottom bleed outside the source rectangle.
      const n=parka.naturalHeight;
      d.drawImage(parka,(hood?0:n)+3,0,n-6,n-4,0,0,size,size);
    }else{
      d.scale(size/212,size/212);outline(d,hood);
    }
    d.restore();
  }

  // The head stays on the same pixel grid as the first pose. All three
  // outfits therefore share the same profile and eye line.
  function bareHead(d){
    d.save();d.beginPath();
    for(const [x,y] of [[-18,-99],[-19,-111],[-19,-125],[-12,-134],[1,-139],[18,-136],
      [25,-128],[27,-111],[22,-104],[21,-95],[15,-90],[11,-83],[3,-77],[-5,-76],
      [-12,-79],[-17,-86]])d.lineTo(x,y);
    d.closePath();d.clip();sprite(d,false,0,-45,94);d.restore();
  }
  function suit({p,e,l,r},t){
    const navy='#17244b',blue='#34497b',lapel='#253563',seam='#657e9f',shirt='#75aee7';
    p(night,-38,-6,-32,-54,-40,-74,-16,-88,18,-87,40,-76,35,-46,42,-6,5,-14,0,-22,-8,-13);
    p(blue,-34,-9,-28,-55,-38,-73,-15,-86,16,-86,38,-74,31,-52,38,-10,9,-17,-1,-28,-9,-16);
    p(navy,-31,-12,-25,-52,-33,-73,-19,-78,21,-82,37,-72,28,-47,36,-13,9,-18,0,-34,-11,-18);
    p(shirt,-18,-77,12,-88,22,-77,2,-29,-11,-65);
    p('#ac5039',-11,-87,14,-87,7,-70,1,-64,-10,-71);
    p(ice,-16,-81,-3,-70,-10,-60,0,-68,6,-59,18,-82,11,-81,0,-68);
    l('#4175b2',2,1,-67,-1,-43);
    for(let i=0;i<3;i++)r(1,-62+8*i,2,2,white);
    for(const k of [-1,1]){
      const x=n=>k*n;
      p(lapel,x(12),-87,x(30),-76,x(19),-69,x(27),-63,0,-28);
      l(seam,1,x(13),-84,x(27),-76,x(17),-69,x(24),-63,0,-28);
      p(night,x(35),-75,x(42),-74,x(49),-35,x(35),-23,x(26),-34);
      p(lapel,x(36),-72,x(40),-71,x(46),-37,x(35),-29,x(30),-35);
      l(blue,2,x(39),-70,x(42),-45,x(33),-32);
    }
    p(white,18,-55,24,-60,27,-56,31,-58,29,-53,18,-53);
    l(seam,1,17,-53,30,-54);
    e(2,-24,2,2,bronze);r(1,-25,2,2,gold);
    // A folder of redactions under his arm.
    const lift=round(2*sin(2*t));
    p(night,-48,-54+lift,-18,-50+lift,-23,-15,-52,-20);
    p(amber,-47,-52+lift,-20,-49+lift,-24,-17,-50,-21);
    p(cream,-44,-54+lift,-22,-50+lift,-26,-21,-48,-24);
    for(let j=0;j<4;j++)l(ink,2,-43,-48+j*6+lift,-31+j%2*4,-46+j*6+lift);
    for(const k of [-1,1]){
      e(39*k,-31,7,7,night);e(39*k,-31,6,6,'#b36049');
      for(let j=0;j<3;j++)l('#ffc18a',2,43*k,-35+j*3,36*k,-34+j*3);
    }
    e(40,-39,5,4,night);e(40,-39,4,3,gold);e(40,-39,2,2,blue);
  }
  function armour(d,{p,e,l,r,star,glow},t,lock){
    const iron='#34466c',steel='#637ea4',edge='#c6e2ed',dark='#111328',heat='#ff233b';
    for(const k of [-1,1]){
      d.save();d.scale(k,1);
      // Pistons and exhaust below the breastplate.
      p(dark,6,-55,32,-55,34,-12,14,-7,5,-23);
      p(iron,9,-52,29,-52,31,-15,15,-11,9,-24);
      for(let j=0;j<5;j++)l(j===4?edge:steel,2,10,-46+j*6,27,-51+j*6);
      p(ink,9,-31,33,-36,36,-13,14,-11);
      p(steel,11,-30,31,-33,32,-19,15,-15);
      l(edge,2,12,-30,30,-33);l(dark,3,15,-26,28,-29);
      p('#16849f',14,-15,32,-17,25,2+4*sin(13*t),23,-4,18,0);
      p(cyan,17,-15,29,-16,24,-3,21,-7,19,-4);
      d.translate(round(17*(1-lock)),round(-21*(1-lock)));
      // Layered shoulder plates and three lit vents.
      p(dark,14,-90,34,-110,49,-102,61,-70,45,-59,19,-68);
      p(iron,16,-89,35,-107,47,-100,58,-72,43,-64,23,-70);
      p(steel,17,-89,35,-106,47,-99,52,-85,33,-92);
      l(edge,2,18,-90,35,-106,46,-100,50,-91);
      p('#9b1236',23,-85,41,-88,56,-76,45,-71,32,-79);
      l(heat,2,26,-85,41,-87,55,-76);
      for(let j=0;j<3;j++)l(cyan,1,35+4*j,-76+2*j,32+4*j,-70+2*j);
      const bob=round(3*sin(3*t+k));
      d.translate(0,bob);
      e(44,-57,13,13,dark);e(44,-57,10,10,steel);e(44,-57,8,8,iron);e(44,-57,4,4,heat);
      p(night,35,-56,54,-52,58,-22,41,-15,30,-28);
      p(iron,37,-53,52,-50,55,-25,42,-18,33,-28);
      l(edge,2,37,-49,34,-31,42,-21);l(steel,3,47,-50,52,-28);
      for(let i=0;i<3;i++)l(ice,2,36+i*6,-31,39+i*6,-24);
      r(39,-47,9,9,dark);r(40,-46,7,3,heat);r(41,-46,5,1,peach);
      d.restore();
    }
    p(dark,-25,-87,25,-87,38,-63,24,-37,0,-29,-25,-37,-38,-63);
    for(const k of [-1,1]){
      d.save();d.scale(k,1);
      p(iron,0,-75,23,-83,34,-64,20,-41,0,-35);
      p(steel,0,-75,23,-83,30,-71,18,-71,0,-54);
      l(edge,2,0,-74,23,-82,28,-73);
      l(heat,2,29,-63,17,-47,7,-43);
      for(let j=0;j<3;j++)l(ice,1,20+j*3,-69,16+j*3,-63);
      d.restore();
    }
    e(0,-54,15,15,dark);e(0,-54,13,13,steel);e(0,-54,11,11,iron);
    const pulse=round(2*sin(t*6));
    e(0,-54,9+pulse,9+pulse,'#257fad');e(0,-54,6+pulse,6+pulse,cyan);
    glow(0,-54,19,cyan);star(0,-54,8+pulse,white);
  }
  function form(d,phase,t,lock=1){
    const a=pen(d);
    if(phase===1)suit(a,t);
    else armour(d,a,t,lock);
    bareHead(d);
    if(phase===2){
      const {r,l,e,star,glow}=a;
      l(ink,6,5,-105,20,-109,20,-92);
      l(ice,2,7,-105,22,-108,22,-95);
      e(2,-103,9,7,ink);e(2,-103,8,6,'#7188aa');e(2,-103,6,5,night);
      e(2,-103,4,4,'#ed1837');r(1,-105,3,3,white);star(1,-104,6,peach);glow(2,-103,13,red);
    }
  }

  // The distant figure stands inside the circle. The hem passes below
  // the frame as the camera comes in for the conversation.
  function hem(d,{p,e,l},w,y){
    d.save();d.translate(176,y);d.scale(w/86,w/86);
    e(0,29,52,6,'#080620aa');
    p(ink,-41,-6,41,-6,47,26,23,23,13,31,-14,29,-27,25,-48,28);
    for(const k of [-1,1]){
      p('#830923',3,-3,k*40,-4,k*45,23,k*26,19,k*13,26,3,24);
      p('#ca0c20',k*3,-1,k*33,-1,k*38,14,k*21,11,k*18,20);
      l('#390e22',3,k*24,-2,k*29,21);
      l('#ec4351',1,k*3,11,k*15,12,k*22,8);
    }
    l(ink,3,4,0,1,26);l(amber,1,5,0,2,24);
    d.restore();
  }

  // Draw both sleeves in coordinates relative to the grasp on the ruff.
  // The gold shearling gloves close around the trim, then release it.
  function glove(d,a,side,t){
    const {p,l}=a;
    const u=t-(side===1 ? .055 : 0),reach=ease(u,0,.41),grip=ease(u,.31,.14)-ease(u,.76,.18);
    const pull=ease(u,.5,.34),drop=ease(u,.84,.45);
    if(!reach||drop===1)return;
    const x=176+side*(108-38*reach+19*pull+7*drop);
    const y=254-130*reach-19*sin(pull*PI)+24*pull+119*drop;
    d.save();d.translate(round(x),round(y));d.scale(side,1);
    p(ink,-11,19,21,3,55,51,77,113,10,113,-3,59);
    p('#970927',-8,20,20,8,52,53,73,113,13,113,0,56);
    p('#f21728',1,26,22,16,46,51,27,59,13,81);
    p('#5a0727',-8,32,8,40,25,34,8,48,11,77);
    p('#cc1028',12,80,24,65,49,56,63,84,38,80,22,94);
    p('#f01926',24,69,50,58,51,69,35,68,24,79);
    l('#650724',3,12,71,23,61,45,53,50,49);
    l('#fe5241',1,19,70,27,63,44,59);
    l('#ff6950',2,25,22,43,48,25,56);
    p(ink,-17,23,-27,7,-24,-10,-15,-23,1,-24,14,-18,24,2,22,22,4,33,-8,32);
    p('#b56b35',-16,21,-24,6,-21,-10,-14,-20,0,-22,12,-17,22,3,20,20,3,30,-7,30);
    p('#f1b953',-20,7,-20,-8,-12,-19,-1,-20,11,-15,19,5,9,18,4,25,-9,24);
    for(let j=0;j<4;j++){
      const v=-14+j*7,k=round(-23+5*grip+Math.abs(j-1)*2);
      l('#a3572d',4,k,v+3,-8,v-2,2,v);
      l('#ffdb81',4,k,v,-8,v-5,1,v-3);
      l('#ffe6a2',1,k,v,-8,v-5);
    }
    p('#c48036',-13,18,0,2,6,-4,14,-1,11,9,0,22);
    l('#ffdc78',5,-10,16,4,0,9,-1);
    l('#fff1af',2,-11,16,2,1,7,-2);
    l('#5f1324',4,-12,31,5,34,25,22);
    d.restore();
  }

  // The ruff is one continuous arch. As it rolls down behind his head,
  // the front edge rises from his cheeks, then clears the hairline.
  function pullBack(d,a,t){
    const q=ease(t,.48,.48);
    if(q===0)sprite(d,true,176,232,228);
    else{
      if(q<1){
        d.save();
        d.beginPath();d.rect(62,0,228,176);d.clip();
        sprite(d,true,176,232+round(91*q),228);
        d.restore();
      }
      sprite(d,false,176,232+round(7*sin(q*PI)),228);
      const lift=round(88*ease(t,.48,.29));
      if(lift<88){
        // Conceal the lower edge of the lining in its own shadow.
        d.save();d.translate(0,-lift);
        d.beginPath();
        d.moveTo(62,0);d.lineTo(290,0);d.lineTo(290,113);
        d.lineTo(220,129);d.lineTo(176,82);d.lineTo(131,112);d.lineTo(62,145);
        d.closePath();d.clip();
        d.globalAlpha=1-ease(lift,13,53);
        sprite(d,true,176,232,228);d.restore();
      }
    }
    for(const side of [-1,1])glove(d,a,side,t);
    if(t>.49&&t<1.55){
      const dt=t-.49;
      for(let i=0;i<65;i++){
        const s=i%2?1:-1,speed=34+i*73%130;
        const x=176+s*(48+i*17%45+dt*speed),y=48+i*43%90-dt*(64+i*53%155)+220*dt*dt;
        if(i%8===0)a.star(x,y,3,cream);
        else a.r(x,y,1+i%3,2,i%3?ice:white);
      }
    }
  }
  function draw(d,seconds){
    const t=Math.max(0,Math.min(entrance+unmask,seconds)),age=t-entrance;
    const a=pen(d),{r,glow,star}=a,approach=ease(t,2.2,2.4);
    const w=round(86+142*approach),floor=round(148+84*approach+13*(1-ease(t,1.34,.84)));
    d.save();d.imageSmoothingEnabled=false;
    room??=sheet(352,216,sky);
    d.drawImage(room,0,0);
    d.globalAlpha=.88-.61*ease(t,0,2.3);
    r(0,0,352,216,night);d.globalAlpha=1;
    for(let i=0;i<12;i++)if(i<3||i>8)torch(a,i,t);
    if(approach){
      d.globalAlpha=approach*.95;r(0,0,352,216,night);d.globalAlpha=approach;
      constellation(a,t);d.globalAlpha=1;
    }
    if(t>1.22){
      d.globalAlpha=ease(t,1.22,.75);
      glow(176,floor-w*.53,round(w*.65),age>.60?ruby:iris);
      if(age>0)pullBack(d,a,age);
      else{
        if(floor<216)hem(d,a,w,floor);
        sprite(d,true,176,floor,w);
        if(approach===1){
          for(const x of [163,190])glow(x,106,round(8+2*sin(5*t)),cyan);
          star(190,106,3,white);
        }
      }
      d.globalAlpha=1;
    }
    if(approach<1){
      d.globalAlpha=1-approach;
      for(let i=3;i<9;i++)torch(a,i,t);
    }
    d.restore();
  }
  return {draw,sprite,form,preload,entrance,unmask};
})();
