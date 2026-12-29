/* A two-colour film, printed a frame at a time. No video player, network
   calls or image downloads. Same print in the window and on the TV. */
'use strict';
window.FarmJingArt=(()=>{
  const ink='#201932',dark='#302144',plum='#523555',violet='#75517a',blue='#385379',
    teal='#327173',jade='#69b4a0',pale='#b8ded0',cream='#fff0c2',honey='#efad63',
    sand='#df8962',clay='#b45857',wood='#76444a',gold='#ffe396',sea='#1689c1';
  const n=FarmArt.noise,reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const positive=(x,m)=>(x%m+m)%m;
  let last=-1,print;
  function film(frame){
    const k=reduced()?32:positive(Math.floor(frame),288);
    if(last===k)return print;
    last=k;
    if(!print)print=make(160,90);
    const a=FarmPlacesArt.kit(print),{r,e,f,line,w,h}=a;
    const sky='#009efa',rose='#fd008d',flare='#b4fdf7',edge='#41449a',deep='#047ddb',pink='#e30590';
    r(0,0,w,h,sky);
    const phase=k*Math.PI/144,swell=Math.sin(phase),bar=Math.floor(k/72);
    const x=75+Math.round(33*Math.sin(phase*.99)),y0=22+9*Math.sin(phase*2);
    // A gust of pink paper. A broad tree trunk becomes a vertical
    // print of somebody turning, then unravels into the empty blue.
    for(let y=0;y<90;y++){
      const m=Math.max(0,1-Math.abs(y-y0)/11);
      const mid=x+6*Math.cos(phase*3+y*.057)+Math.sin(y*.23+.09*k)*2;
      const span=7+5*swell+6*m+5*Math.sin(y*.04+phase*2)**2;
      const rim=mid+span+Math.round(n(y,Math.floor(k/2))%4);
      const left=mid-span+(n(y,k>>3)%3)-m*4;
      r(left-1,y,rim-left+1,1,'#8052bb');
      r(left,y,rim-left,1,rose);
      for(let j=0;j<9;j++){
        const v=n(y*11+j,k>>1),fog=Math.max(0,Math.sin(.11*y+k*.05)*.37+.56);
        const u=rim+(v%21-11)*fog;
        r(u,y,1+(v%4),1,j%3?(v%8===2?edge:sky):v%19===2?flare:rose);
      }
    }
    // A figure puts a coat on, waits, lifts one arm and walks out.
    const cx=31+Math.round(8*Math.sin(phase*2)-Math.cos(phase)*3),cy=20+2*Math.sin(phase*4);
    const sway=Math.floor(Math.sin(k*.1)*2),reach=12*Math.sin(phase);
    e(cx,cy,6,8,rose);r(cx-4,cy+3,8,7,rose);
    f([[cx-6,cy+6],[cx+7,cy+6],[cx+10,cy+34],[cx-8,cy+34]],rose);
    line(cx-6,cy+8,cx-11,cy+23,rose,4);
    line(cx-11,cy+23,cx-5,cy+30,rose,3);
    line(cx+5,cy+8,cx+10+sway,cy+19,rose,4);
    line(cx+10+sway,cy+19,cx+8+reach,cy+22-reach,rose,3);
    for(const side of [-1,1]){
      const leg=cx+side*5-2;
      line(leg,cy+30,leg+side*sway,cy+53,rose,5);
      r(leg+side*sway-1,cy+56,8,3,rose);
    }
    if(bar>1){
      for(let i=0;i<80;i++){
        const m=n(i,k>>2),y=(k+i*3)%61;
        r(cx+(m%23)-10,cy+y,2+m%4,1,sky);
      }
      const cat=156-(k-144)*.7;
      e(cat,77,7,4,pink);e(cat-6,73,4,4,rose);
      f([[cat-9,73],[cat-10,67],[cat-3,73],[cat-1,67],[cat-2,74]],rose);
      line(cat+5,77,cat+10,70+sway,pink,2);
      for(let i=-1;i<=1;i+=2)r(cat+i*4,79,2,(i*sway<0?3:5),rose);
    }
    for(let i=0;i<36;i++){
      const f=n(i,k>>1),z=Math.floor(10*Math.sin(phase*3));
      r(x+z+(f%17)-3,Math.round(y0+f%15-6),f%3+1,2,f%2?'#47d3fc':flare);
    }
    for(let j=0;j<60;j++){
      const v=n(j,k>>2);r(v%w,(v>>10&255)%h,v%7===1?2:1,1,j%7?deep:pink);
    }
    for(let y=0;y<h;y++){
      r(0,y,1+n(y,k)%2,1,deep);r(158,y,2,1,edge);r(159,y,1,1,ink);
      if(y>28&&y<56)r(0,y,3+Math.floor(Math.sin((y-28)/9)*2),1,rose);
    }
    r(0,0,w,1,'#07194556');r(0,89,w,1,'#0719455e');
    return print;
  }
  function play(c,k){
    const d=c.getContext('2d');d.imageSmoothingEnabled=false;
    d.drawImage(film(k),0,0,c.width,c.height);
  }

  function books(a,x,y,count,seed){
    for(let i=0;i<count;i++){
      const h=8+n(i,seed)%7,col=[clay,gold,pale,violet,jade,sea,sand][n(i+1,seed)%7];
      a.r(x+i*4,y-h,3,h,col);a.r(x+i*4,y-h+2,3,1,cream);
    }
  }
  function thinkpad(a,x,y){
    const {r,box,f}=a;
    box(x,y,39,26,dark,ink,violet);r(x+3,y+3,33,19,ink);
    f([[x+10,y+5],[x+4,y+19],[x+16,y+19]],'#2ca8d7');
    a.e(x+10,y+19,2,4,ink);r(x+12,y+11,2,1,ink);
    for(let i=0;i<5;i++)r(x+19,y+6+i*3,8+n(x,i)%8,1,i===0?jade:pale);
    box(x-2,y+25,43,12,dark,ink,blue);
    for(let k=0;k<3;k++)for(let i=0;i<9;i++)r(x+2+i*4,y+27+k*2,3,1,violet);
    r(x+19,y+29,2,2,'#ff3d4d');r(x+34,y+34,2,1,'#ff3d4d');
  }
  function pot(a,x,y){
    const {e,r,box}=a;
    for(let i=0;i<6;i++){
      a.line(x,y-6,x+(i%3-1)*8,y-19-i,teal);
      e(x+(i%3-1)*8,y-18-i*2,4+(i%3),6,i%2?jade:teal);
      r(x+(i%3-1)*8-1,y-24-i*2,1,4,pale);
    }
    box(x-9,y-13,18,13,clay,ink,sand);box(x-10,y-14,20,5,wood,ink,sand);
  }
  function floor(a){
    const {w,h,r}=a;
    r(0,0,w,98,plum);r(0,0,w,6,ink);r(0,9,w,2,violet);
    for(let i=0;i<w;i+=12)r(i,12,1,75,'#eedaff11');
    r(0,89,w,10,dark);r(0,90,w,2,sand);
    r(0,99,w,h-99,dark);
    for(let y=99;y<h;y+=9){
      for(let x=y%2?-34:0;x<w;x+=69){
        r(x,y,68,8,n(x,y)%2?wood:'#70414b');r(x,y,68,1,'#ffefaa18');
        r(x+13+n(x,y)%30,y+4,9+n(y,x)%16,1,'#38103a33');
      }
    }
    r(0,0,7,h,ink);r(w-8,0,8,h,ink);
  }
  function windowpane(a,x,y,w,h,t){
    const {box,r,line,e}=a;
    box(x,y,w,h,ink,ink,sand);
    r(x+3,y+3,w-6,h-6,t.night?blue:sea);
    e(x+w-18,y+16,7,7,t.night?cream:gold);
    if(t.night)e(x+w-15,y+13,6,6,blue);
    for(let i=0;i<(w-13)/10;i++){
      const hi=11+n(i,y)%17;
      r(x+4+i*10,y+h-hi,10,hi-3,teal);r(x+7+i*10,y+h-hi+2,3,4,t.night?gold:jade);
    }
    r(x+w/2-1,y+2,3,h-4,ink);r(x+1,y+12,w-2,2,ink);
    for(let i=0;i<4;i++)line(x+3+i*4,y+19,x+14+i*4,y+4,'#e8fbfe55');
    box(x-4,y+h-2,w+8,6,wood,ink,sand);
  }
  function flat(a,t,married){
    const {w,h,r,e,line,f,box}=a;
    floor(a);
    windowpane(a,23,22,82,54,t);pot(a,108,86);
    // The television has curved glass, a red power light, and a low stand.
    box(122,25,100,64,dark,ink,violet);box(125,28,94,58,ink,plum,blue);
    box(131,32,82,48,sea);r(209,82,3,1,clay);r(170,82,5,1,pale);
    e(172,115,56,5,dark);box(116,88,112,26,wood,ink,sand);
    box(120,92,105,16,ink);books(a,121,107,12,7);
    box(183,95,36,10,plum,ink,violet);r(186,97,24,2,ink);r(215,100,2,1,jade);
    r(119,114,5,3,ink);r(220,114,5,3,ink);
    // A second, narrower path of light from the laptop.
    e(61,118,44,5,dark);box(17,84,88,25,wood,ink,sand);
    box(19,94,83,11,plum,ink,clay);r(19,106,6,13,ink);r(96,106,6,13,ink);
    thinkpad(a,38,60);
    r(87,77,9,11,cream);e(96,82,3,3,gold);e(96,82,1,1,wood);r(87,79,9,2,jade);
    // Bed, patchwork, a paper crane and last night's paperback.
    box(w-92,45,75,65,wood,ink,sand);box(w-91,72,73,52,pale,ink,cream);
    for(const x of married?[w-85,w-54]:[w-69])box(x,75,27,13,cream,wood,gold);
    r(w-90,90,71,29,teal);
    for(let j=0;j<3;j++)for(let i=0;i<7;i++)r(w-89+i*10,91+j*9,9,8,(i+j)%2?jade:blue);
    box(w-93,116,77,10,wood,ink,sand);
    r(w-90,126,5,4,ink);r(w-24,126,5,4,ink);
    box(w-87,17,64,22,blue,ink,honey);
    for(let i=0;i<6;i++)f([[w-86+i*9,36],[w-76+i*9,21+n(i,1)%8],[w-70+i*9,36]],i%2?jade:teal);
    // Woven rug and a single cushion.
    box(94,139,151,76,violet,dark,clay);box(99,143,141,68,plum,honey);
    for(let i=0;i<12;i++){
      const x=105+i*11;
      for(const y of [148,206]){r(x,y,5,1,sand);r(x+2,y-2,1,5,sand);}
    }
    for(let j=0;j<19;j++){r(90,j*4+139,4,2,clay);r(245,j*4+139,4,2,clay);}
    for(const radius of [25,16,9]){
      for(const s of [-1,1]){
        line(169,178-radius*.6,169+radius*s,178,sand);
        line(169+radius*s,178,169,178+radius*.6,sand);
      }
    }
    // A narrow bookcase and a well-worn chair.
    e(46,216,39,6,dark);box(14,155,65,60,wood,ink,honey);
    for(let i=0;i<3;i++){box(17,159+17*i,59,16,ink,dark);books(a,19,174+17*i,14,20+i);}
    box(260,173,64,43,teal,ink,jade);box(265,178,54,21,blue,ink,jade);
    box(264,194,55,18,teal,ink,jade);
    for(const x of [256,312])box(x,188,14,27,teal,ink,pale);
    box(276,187,19,12,clay,dark,honey);box(281,182,18,12,honey,dark,cream);
    r(258,216,6,5,ink);r(318,216,6,5,ink);
    const left=174;
    r(left-27,h-11,54,11,ink);a.sign(left,h-22,'OUT',plum);
    f([[133,74],[210,74],[245,207],[96,207]],'#009cff21');
    for(let i=0;i<7;i++)r(122+i*12,125+n(1,i)%14,8,1,'#98d6ff33');
  }
  function court(a,t,where){
    const {r,e,f,box,line,w,h}=a;
    a.horizon(93,t.night);
    // Across the street, the sky leaks through the fire escapes.
    for(let i=0;i<30;i++){
      const y=57+n(i,17)%20;
      r(i*15,y,15,121-y,t.night?blue:violet);
      for(let j=0;j<4;j++)r(i*15+3,y+5+j*12,4,5,n(i,j)%2?pale:gold);
    }
    r(0,112,w,h-112,t.night?dark:violet);
    for(let i=0;i<h-112;i+=11)for(let j=0;j<w+20;j+=31){
      r(j-(i%2)*14,112+i,30,10,n(i,j)%2?t.night?plum:'#95666a':t.night?'#483455':'#a17272');
      if(n(i,j)%7===0)r(j-(i%2)*14,112+i,30,1,'#eab88066');
    }
    box(125,8,151,107,wood,ink,clay);
    for(let i=0;i<13;i++)for(let j=0;j<12;j++)r(127+j*12+(i%2)*3,11+i*8,11,7,n(i,j)%2?wood:'#854853');
    box(121,6,159,7,plum,ink,honey);
    windowpane(a,135,23,60,45,t);windowpane(a,209,23,56,45,t);
    box(177,62,50,55,teal,ink,jade);box(182,66,40,50,blue,ink,jade);
    box(187,69,30,21,gold,ink,cream);r(201,70,2,19,wood);r(188,77,28,2,wood);
    r(188,96,4,3,gold);r(169,89,5,8,cream);r(170,91,3,3,clay);
    a.sign(202,49,'2F',blue);
    for(let i=0;i<4;i++)box(171-i*3,114+i*4,62+i*6,5,plum,ink,violet);
    for(const x of [151,250])pot(a,x,116);
    FarmPlacesArt.doorNote(a,247,82);
    // A reading room run by the people who live upstairs.
    box(286,49,118,72,teal,ink,jade);
    windowpane(a,296,68,39,39,t);box(346,66,38,55,wood,ink,honey);
    box(351,71,28,30,gold,ink,cream);r(363,71,2,30,wood);r(354,106,3,3,gold);
    box(281,40,124,22,blue,ink,jade);a.text(343,49,'READING ROOM',cream);
    for(let i=0;i<10;i++){r(283+i*12,62,12,7,i%2?jade:pale);r(284+i*12,69,10,2,i%2?teal:jade);}
    box(322,172,54,41,wood,ink,sand);box(325,175,48,33,plum,ink);
    for(let i=0;i<3;i++)box(329+i*13,178+n(i,3)%8,12,16,i%2?pale:cream,wood);
    for(let i=0;i<2;i++)r(325+i*45,213,4,11,ink);
    a.sign(349,162,'NOTICES',teal);
    // A pear tree big enough for a bench and one paper lantern.
    e(74,126,51,11,dark);r(64,58,16,67,ink);
    r(67,60,9,62,wood);line(72,98,35,70,wood,6);line(72,98,111,61,wood,7);
    for(let j=0;j<22;j++){
      const x=14+n(j,23)%99,y=41+n(j,63)%32;
      e(x,y,24,17,t.night?dark:teal);e(x,y-6,23,16,t.night?blue:jade);
      for(let i=0;i<4;i++)r(x+(n(i,j)%24)-13,y-(n(j,i)%18),3,3,t.night?teal:pale);
      if(j%3===1)e(x-4,y+3,3,4,honey);
    }
    r(108,71,1,27,ink);e(108,98,7,10,sand);e(108,98,5,9,gold);
    for(const y of [88,107])r(104,y,9,2,ink);
    f([[104,102],[112,102],[144,218],[39,218]],'#ffd66b24');
    // A bench, worn only at the ends.
    e(85,211,58,6,dark);
    for(let j=0;j<3;j++)box(41,172+j*7,88,7,wood,ink,sand);
    box(37,192,97,11,wood,ink,sand);
    r(48,193,21,1,honey);r(101,193,24,1,honey);
    for(const x of [40,126]){r(x,180,4,33,ink);box(x-5,189,13,5,teal,ink,jade);}
    if(where==='bench'){r(105,187,14,8,blue);r(108,185,10,3,pale);}
    if(t.night)for(let i=0;i<27;i++){
      const x=n(i,31)%w,y=150+n(i,29)%80;
      r(x,y,2+n(i,77)%12,1,i%2?'#0faadc47':'#ff9fb235');
    }
    a.sign(202,h-23,'TOWN',teal);
  }
  function club(a,t){
    const {w,h,r,e,box}=a;
    floor(a);
    windowpane(a,32,19,64,48,t);windowpane(a,w-97,19,64,48,t);
    box(104,16,141,59,wood,ink,honey);
    box(108,20,133,51,teal,ink,jade);
    a.text(174,27,'PHILOSOPHY',cream,2);
    for(let i=0;i<3;i++){r(125,47+i*6,36+n(i,11)%34,1,pale);r(201,47+i*6,26,1,pale);}
    r(209,72,14,2,cream);
    for(const x of [49,299]){
      box(x-38,80,76,35,wood,ink,sand);
      for(let i=0;i<2;i++){box(x-34,82+i*15,68,15,ink);books(a,x-32,96+i*15,16,i+x);}
    }
    for(const x of [61,282]){
      e(x,212,49,7,dark);
      for(let i=0;i<2;i++)box(x-29+35*i,157,25,37,teal,ink,jade);
      box(x-44,179,89,27,wood,ink,sand);r(x-42,204,5,11,ink);r(x+38,204,5,11,ink);
      for(let j=0;j<3;j++){box(x-37+j*26,182+n(j,x)%5,19,14,cream,wood);r(x-33+j*26,189,9,1,clay);}
    }
    pot(a,114,108);pot(a,235,108);
    box(140,90,67,18,wood,ink,sand);r(142,107,5,9,ink);r(199,107,5,9,ink);
    e(169,89,9,9,gold);r(167,78,4,5,wood);r(163,97,13,2,ink);
    a.sign(173,h-23,'OUT',teal);
  }
  function paint(c,id,t,where,married){
    const a=FarmPlacesArt.kit(c),still=reduced();
    if(id==='jing-flat')flat(a,t,married);
    else if(id==='jing-club')club(a,t);
    else court(a,t,where);
    return (d,p,clock)=>{
      const sec=still?4:clock;
      d.drawImage(c,0,0);
      if(id==='jing-flat'){
        d.drawImage(film(sec*9),132,33,80,46);
        const u=Math.round(19*Math.cos(sec*.35));
        for(let i=0;i<8;i++)p.rect(151+u+i%2*13,115+i*6,19-i*1.5,2,'#fa009636');
        p.rect(91,66+Math.sin(sec),1,6,'#fff6bf88');
        p.rect(94,69-Math.cos(sec),1,5,'#fff6bf88');
        p.rect(96,82,2,1,Math.floor(sec)%3===0?gold:cream);
      }else if(id==='jing-landing'){
        d.drawImage(film(sec*9),139,29,52,35);
        p.rect(163,29,3,35,ink);p.rect(139,41,52,2,ink);
        if(t.night)p.ellipse(108,99,18,18,'#ffdc8842');
        if(!married||FarmYears.age()<=15){
          const pet=PetArt.frame({pet:{species:'cat',breed:'orange-tabby'}},sec%10>7?'right':'left',0);
          if(pet)d.drawImage(pet,156,36);
        }
        for(let i=0;i<7;i++){
          const x=45+i*9+16*Math.sin(sec*.32+i),y=69+((sec*10+i*31)%145);
          p.rect(x,y,2,2,cream);p.rect(x+2,y-1,1,2,sand);
        }
      }
    };
  }
  function glass(p,x,y,beat){
    p.rect(x,y,1,3,cream);p.rect(x-1,y+3,3,3,'#82eee3');p.rect(x,y+3,2,1,cream);
    if(beat){p.rect(x+3,y,3,1,gold);p.rect(x+4,y-1,1,3,cream);}
  }
  function ornament(p,actor,x,y){
    const side=actor.face==='left'?-1:1;
    glass(p,x+side*6,y-15-(actor.walking?Math.floor(actor.stride/3)%2:0),
      actor.walking&&Math.floor(actor.stride/5)%3===0);
  }
  return {paint,play,ornament,thinkpad,glass,windowpane,books,pot};
})();
