/* The last appointment. One fixed-size pixel stage, with independent
   planes for the braziers, mantle, face, glass, and the late arrival. */
'use strict';
window.FarmSixReveal=(()=>{
  const night='#0b0a20',ink='#17152c',deep='#292044',plum='#323267',
    iris='#59478a',violet='#7964a9',steel='#536589',slate='#7898ac',ice='#b4dce8',
    silver='#d7e5f6',white='#fffff9',blue='#294769',cyan='#44ffe7',aqua='#39acca',
    burgundy='#6e1d45',ruby='#ad3054',red='#e34f5d',peach='#ff8d71',
    bronze='#915047',amber='#e29155',gold='#ffca66',cream='#ffeeb4';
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
  // Small coordinates here and below are local to a 240 × 224 portrait.
  function shoulders({r,p,e,l,star}){
    p(night,0,224,11,186,38,171,65,162,40,112,85,132,154,132,199,112,177,164,208,176,229,186,240,224);
    p(plum,7,224,17,187,72,165,101,178,117,224);
    p(plum,124,224,144,175,175,166,220,188,234,224);
    p(deep,48,117,105,144,124,184,162,139,194,117,172,169,130,224,106,224);
    l(bronze,4,47,117,96,139,119,175,151,141,191,117);
    l(gold,1,48,116,95,137,119,173,151,139,193,116);
    for(const side of [-1,1]){
      const x=n=>120+side*n;
      p(ink,x(44),160,x(89),164,x(115),186,x(108),201,x(60),199,x(34),179);
      p(burgundy,x(42),161,x(83),166,x(111),185,x(108),194,x(71),193,x(36),178);
      p(ruby,x(42),162,x(81),167,x(100),181,x(71),182,x(41),175);
      l(red,2,x(45),164,x(77),168,x(89),173);
      l(bronze,3,x(40),170,x(64),187,x(109),189);
      l(gold,1,x(41),171,x(65),186,x(109),188);
      for(let j=0;j<7;j++){
        const u=x(69+j*6),n=195+j%3*4;
        l(bronze,3,u,190,u+side*3,n);
        l(gold,1,u,191,u+side*3,n-2);
      }
      p(iris,x(12),224,x(18),189,x(60),175,x(36),211);
      l(gold,2,x(6),219,x(23),194,x(66),172);
      l(bronze,1,x(17),223,x(29),196,x(67),177);
      star(x(77),176,5,cream);
    }
    p(ink,98,189,120,165,143,189,120,219);
    p(amber,102,189,120,169,138,189,120,214);
    p(plum,106,189,120,173,134,189,120,209);
    star(120,190,16,cyan);star(120,190,9,white);
  }
  function hair({p,l}){
    // Silver locks sweep up from a pronounced widow's peak.
    p(ink,64,176,42,154,61,154,47,131,60,123,51,64,39,39,66,49,51,19,81,30,81,8,110,18,130,6,151,21,174,13,171,32,201,23,182,55,194,54,178,88,185,127,173,121,194,155,175,151,180,174,141,160,130,133,97,132,95,155);
    p(steel,71,171,49,157,68,159,52,134,63,132,53,59,45,44,73,52,57,24,85,36,85,13,109,22,131,11,149,25,171,17,166,35,197,27,174,59,190,57,174,86,180,121,164,103,189,151,167,139,175,167,144,158,129,127,98,131,91,152);
    p(ice,66,167,74,161,61,128,67,137,63,90,77,100,87,141,84,155);
    p(ice,166,159,161,132,180,146,167,116,161,86,153,114,146,147);
    p(silver,78,98,53,51,74,58,63,30,92,42,87,15,106,27,128,14,151,30,169,21,156,44,189,33,171,59,181,62,158,106,145,57,117,64);
    p(white,83,71,65,42,99,56,91,23,116,45,113,23,131,14,127,36,145,30,139,50,164,34,151,55,176,47,160,71);
    p(slate,81,82,66,49,90,65,74,43,111,59,100,34,122,52,126,31,135,52,160,38,152,59,175,47,156,88);
    l(white,2,65,63,74,84,69,142);l(silver,1,72,99,75,142,64,153);
    l(silver,2,165,85,162,118,181,147);l(white,1,159,88,158,129,168,159);
  }
  function visage({r,p,e,l}){
    p(ink,94,123,147,124,149,160,120,175,94,159);
    p(steel,96,126,144,130,145,154,120,171,97,156);
    p(blue,97,128,141,133,108,160,97,155);
    // Angular ears, jaw and cheek planes, deliberately asymmetric.
    for(const side of [-1,1]){
      const x=n=>120+side*n;
      p(ink,x(39),90,x(65),73,x(54),105,x(40),116);
      p(slate,x(40),92,x(61),79,x(51),103,x(40),111);
      p(steel,x(42),97,x(57),86,x(47),103);
      l(ice,1,x(41),92,x(60),80);
      e(x(50),108,3,4,bronze);e(x(50),106,2,3,gold);
    }
    p(ink,75,63,93,43,121,53,147,41,165,60,161,103,150,126,137,144,119,154,98,141,82,117,75,91);
    p(steel,79,65,94,48,120,58,145,45,161,61,158,103,146,125,135,140,119,149,101,138,86,114,79,92);
    p(ice,81,67,95,50,122,62,144,49,158,61,154,92,143,103,149,111,139,124,131,139,118,145,105,134,98,116,85,104);
    p(silver,87,73,96,54,120,66,129,61,139,69,127,79,113,76,105,70);
    p(slate,151,57,156,65,155,84,136,89,127,113,124,90,139,71);
    // Deep, empty sockets. The light comes on a beat after the hood falls.
    p(blue,81,72,105,78,117,88,112,98,94,99,85,91);
    p(blue,125,88,140,76,156,73,153,90,141,99,130,98);
    p(ink,87,82,113,88,110,94,97,96,89,92);
    p(ink,129,88,153,80,148,92,137,95,131,94);
    p(plum,82,68,95,70,114,84,118,85,114,88,94,77);
    p(plum,124,84,133,75,153,65,149,73,131,84,127,89);
    l(white,1,85,68,96,70,113,83);l(white,1,129,77,145,68,154,64);
    p(silver,86,95,100,101,112,100,94,107);
    p(steel,85,101,106,110,96,119,108,133,92,118);
    p(steel,150,96,137,104,132,113,141,108);
    p(slate,122,88,127,111,119,115,112,109);
    l(blue,2,115,111,122,113,127,109);l(white,2,117,96,115,106,118,107);
    // Only one corner of his smile rises.
    p(deep,99,117,111,121,128,119,140,112,134,122,122,128,109,126);
    p(white,105,120,118,122,130,119,136,116,130,122,118,125,110,124);
    l(steel,1,137,109,141,111,140,116);l(white,1,112,129,122,130,128,128);
    p(slate,107,133,119,138,133,131,122,143,116,144);
    l(silver,1,126,64,130,66,125,70);l(steel,1,112,65,116,69,111,68);
  }

  function cowl({p,l,star}){
    p(night,40,165,50,66,78,23,121,4,161,20,189,54,201,169,160,156,124,179,79,156);
    p(plum,43,159,54,65,82,24,120,8,157,22,185,57,198,162,154,141,87,148);
    p(iris,51,143,60,65,87,24,113,14,97,41,70,70);
    p(deep,129,15,161,47,183,105,166,66,157,36);
    p(ink,163,106,190,151,169,145);
    p(night,61,144,72,75,96,49,120,27,143,46,171,83,180,142,138,162,118,175);
    l(bronze,4,58,146,69,76,96,46,120,24,142,42,171,80,179,143);
    l(gold,1,59,146,70,74,95,47,120,25,146,48,173,81,181,141);
    l(steel,1,49,116,58,86,67,72,77,42,95,34,109,21);
    l(steel,1,134,19,158,32,161,49,182,71,181,98,190,129);
    for(const [x,y] of [[54,100],[66,72],[77,43],[95,34],[159,32],[182,71],[183,105],[190,129]])star(x,y,4,cream);
    star(121,22,12,gold);
  }
  function visor({p,l,star}){
    p(blue,119,49,80,76,89,124,119,152);
    p(ice,119,49,80,76,110,81);
    p(slate,119,53,111,82,119,144);
    p(silver,82,78,89,118,95,96);p(steel,89,123,105,103,119,148);
    p(aqua,104,103,119,146,114,113);
    l(gold,1,85,75,114,85,118,116);l(cyan,1,119,49,119,151);
    star(89,70,5,white);
  }
  function scholar({r,p,e,l,star}){
    const skin='#b4d77d',shade='#67986b',dark='#24546a',lime='#def59a';
    p(ink,8,138,15,96,35,80,76,82,99,107,107,138);
    p(plum,13,138,18,97,34,86,74,85,90,100,104,138);
    p(iris,23,136,30,91,51,99,44,131,32,124);
    p(violet,73,93,92,107,99,138,89,130,85,137,80,114);
    p(amber,30,83,54,96,78,80,75,90,54,105,28,88);
    p(cream,32,84,53,93,75,81,69,90,53,99,38,93);
    for(const side of [-1,1]){
      const x=n=>50+side*n;
      p(ink,x(22),44,x(48),36,x(43),60,x(27),71);
      p(shade,x(23),49,x(45),40,x(40),56,x(25),66);
      l(lime,2,x(27),46,x(44),40,x(38),49);
      p(dark,x(32),50,x(42),44,x(33),59);
    }
    e(49,57,32,31,ink);e(49,57,30,29,shade);
    p(ink,20,62,25,80,43,94,64,87,74,70);
    p(shade,23,65,27,79,43,91,61,84,74,65);
    e(45,55,26,25,skin);e(32,70,8,6,lime);e(61,66,9,6,lime);
    // Oval wire glasses, with pupils looking up towards the wizard.
    for(const [x,y] of [[27,54],[56,52]]){
      e(x,y,13,12,ink);e(x,y,12,11,gold);e(x,y,10,9,cream);
      e(x-4,y-4,4,5,ink);r(x-7,y-7,2,2,white);l(white,1,x+3,y+5,x+7,y+1);
    }
    l(bronze,2,39,52,43,51);l(ink,2,68,51,81,46);
    l(ink,2,17,38,27,34,32,37);l(ink,2,43,36,60,30,66,33);
    p(dark,45,51,26,65,35,71,48,66);p(lime,42,51,26,64,33,67,43,65);
    p(ink,29,72,40,74,66,66,57,79,41,84,32,79);
    p(white,31,74,43,75,61,69,55,75,42,79,34,78);
    r(42,75,1,5,ink);r(49,73,1,5,ink);r(51,81,5,2,lime);
    // Mortarboard and tassel.
    p(ink,14,20,74,12,79,38,54,27,16,36);
    p(plum,17,23,71,16,75,33,55,23,20,31);
    p(ink,1,20,53,1,109,11,54,28);
    p(plum,8,19,54,4,104,12,54,24);
    l(violet,1,9,19,54,5,94,11);
    l(gold,1,55,14,97,20,99,39);e(99,40,3,3,amber);
    p(gold,99,41,105,52,95,54);r(97,47,1,7,bronze);
    star(55,13,5,gold);
    // Clasped hands and a sheaf of already approved forms.
    p(ink,61,103,91,88,108,129,77,142);
    p(cream,64,104,90,92,104,127,79,139);
    for(let i=0;i<4;i++)l(amber,1,69+i*2,106+i*4,89+i*2,97+i*4);
    e(89,124,5,5,ruby);
    p(ink,16,131,23,104,42,96,61,105,68,123,48,132,35,122);
    p(shade,20,128,26,105,42,99,59,108,65,121,51,128,35,119);
    for(let i=0;i<4;i++){
      l(skin,3,24+i,106+i*5,41,98+i*5,57,108+i*5);
      l(dark,1,41,101+i*5,57,111+i*5);
    }
    l(lime,2,24,105,41,98,57,108);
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
    glow(155,98,166,violet);
    for(let i=0;i<12;i++){
      const v=i*PI/6+t*.08,u=v+PI/6;
      l(iris,1,155+145*cos(v),99+99*sin(v),155+145*cos(u),99+99*sin(u));
      star(155+145*cos(v),99+99*sin(v),5+sin(t*4+i),gold);
    }
    for(const side of [-1,1]){
      const x=side<0?36:284,y=55+round(sin(t*2+side)*3);
      glow(x,y,38,ruby);
      p(burgundy,x-35,y,x-11,y-7,x,y-43,x+10,y-7,x+35,y,x+9,y+9,x,y+32,x-10,y+9);
      star(x,y,32,peach);star(x,y,19,cream);
      e(x,y,9,5,ink);e(x,y,4,5,red);r(x-1,y-4,2,8,night);r(x-3,y-4,2,2,white);
    }
  }
  let layers;
  function prepare(){
    if(layers)return;
    const portrait=fn=>sheet(240,224,fn);
    layers={sky:sheet(352,216,sky),mantle:portrait(shoulders),face:portrait(a=>{hair(a);visage(a);}),
      hood:portrait(cowl),glass:portrait(visor),assistant:sheet(112,138,scholar),scratch:portrait(()=>{})};
  }
  function wizard(t,opening,flames){
    const {scratch,face,mantle,hood,glass}=layers,d=scratch.getContext('2d'),{r,e,p,l,star,glow}=pen(d);
    d.clearRect(0,0,240,224);
    d.drawImage(mantle,0,0);
    if(opening>0){
      d.drawImage(face,0,0);
      if(flames>0){
        d.globalAlpha=flames;
        for(const x of [101,139]){
          const n=x<120?-1:1;
          glow(x,89,17,cyan);
          p(cyan,x-n*9,91,x+n*10,86,x+n*6,91,x,93);
          e(x,90,3,2,white);
          for(let k=0;k<3;k++){
            const u=x+n*(7+2*k),h=round(3+4*sin(t*11+x+k));
            p(aqua,u,89,u+n*6,83-h,u+n*3,88);
          }
        }
        star(137,89,4+sin(t*4),white);d.globalAlpha=1;
      }
    }
    if(opening<1){
      // The hood drops down the back, the two plates of the visor fly apart.
      d.save();
      d.globalAlpha=1-ease(opening,.45,.55);
      const dy=round(110*opening);
      d.drawImage(hood,0,dy);
      const shift=round(opening*83);
      d.drawImage(glass,-shift,round(shift*.35));
      d.translate(240,0);d.scale(-1,1);d.drawImage(glass,-shift,round(shift*.35));
      d.restore();
    }
    if(opening===0){
      glow(120,100,23,aqua);
      l(cyan,1,120,51,120,150);
      star(120,88+sin(t*2)*23,5+sin(t*7)*2,white);
    }
    star(120,190,10+sin(t*4)*3,white);
    return scratch;
  }
  function sprite(d,who,x,y,t,width){
    prepare();
    const small=who==='academia',open=Number(who!=='hooded');
    const img=small?layers.assistant:wizard(t,open,open),h=round(width*img.height/img.width);
    d.save();d.imageSmoothingEnabled=false;
    d.drawImage(img,round(x-width/2),round(y-h),width,h);
    d.restore();
  }
  function draw(d,seconds){
    prepare();
    const t=Math.max(0,Math.min(10,seconds)),a=pen(d),{r,e,p,l,star,glow}=a;
    const approach=ease(t,2.2,2.4),unmask=ease(t,5.56,.66),lit=ease(t,6.05,.6);
    const x=round(176-33*approach),w=round(92+148*approach),h=round(w*224/240);
    const floor=round(177+46*approach+13*(1-ease(t,1.34,.84)));
    d.save();d.imageSmoothingEnabled=false;
    d.drawImage(layers.sky,0,0);
    d.globalAlpha=.88-.61*ease(t,0,2.3);
    r(0,0,352,216,night);d.globalAlpha=1;
    for(let i=0;i<12;i++)if(i<3||i>8)torch(a,i,t);
    if(approach){
      d.globalAlpha=approach*.95;r(0,0,352,216,night);d.globalAlpha=approach;
      constellation(a,t);d.globalAlpha=1;
    }
    glow(x,floor-h*.56,round(w*.6),lit?cyan:iris);
    if(t>1.22){
      d.globalAlpha=ease(t,1.22,.75);
      d.drawImage(wizard(t,unmask,lit),round(x-w/2),floor-h,w,h);
      d.globalAlpha=1;
    }
    if(approach<1){
      d.globalAlpha=1-approach;
      for(let i=3;i<9;i++)torch(a,i,t);
      d.globalAlpha=1;
    }
    if(t>=5.15&&t<6.85){
      const burst=ease(t,5.15,.78)*(1-ease(t,5.96,.89));
      d.globalAlpha=burst;
      for(let j=0;j<21;j++){
        const v=j*2.4,dist=round(76+unmask*(51+j*5));
        const u=x+cos(v)*dist,y=93+sin(v)*dist*.7;
        l(ice,1,u,y,x+cos(v)*(dist-31),93+sin(v)*(dist-31)*.7);
        p(j%2?cyan:ice,u-5,y-3,u+8,y+9,u+2,y-6);
      }
      glow(x,90,118,cyan);star(x,90,96*burst,white);
      d.globalAlpha=.78*burst*burst;r(0,0,352,216,ice);d.globalAlpha=1;
    }
    // An ingratiating bow, with a glint on the outside lens.
    if(t>7.15){
      const entry=ease(t,7.15,.84),bow=ease(t,8.1,.36)-ease(t,8.54,.59);
      const u=round(248-6*entry-8*bow),v=round(220-134*entry+17*bow);
      d.drawImage(layers.assistant,u,v);
      if(t>8.6)star(u+62,v+48,round(4+8*Math.max(0,sin(5*(t-8.6)))),white);
    }
    d.restore();
  }
  return {draw,sprite};
})();
