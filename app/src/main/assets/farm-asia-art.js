/* Integer tile work. Bake buildings once per visit, letting small things
   like the laundry, a sparrow or a shuttle keep moving at street level. */
'use strict';
window.FarmAsiaArt=(()=>{
  const ink='#34243d',wine='#702431',red='#c63832',ruby='#8c2631',coral='#f26641',gold='#fcb13e',
    yellow='#ffdd68',white='#fff6d8',sand='#edbf82',ochre='#b2774c',cocoa='#713f43',
    jade='#247467',aqua='#5bbdb4',teal='#184f58',blue='#3964ab',sky='#85cfe8',navy='#23365f',
    moss='#549446',light='#aecf5d',pine='#1d5547',deep='#33233a43';
  const noise=(...n)=>FarmArt.noise(...n);
  // Cached streets should also get the custom signs if the user arrives
  // before both local fonts have become available on first launch.
  let loading=typeof document!=='undefined'&&document.fonts?.load('12px "Ancestral Pixel"','电梯 చాయ్')
    .catch(()=>{}).finally(()=>{loading=null;});
  function native(a,x,y,s,max,size=12,col=white){
    const d=a.d,te=/[\u0c00-\u0c7f]/.test(s);
    const face='px "Ancestral Pixel","'+(te?'Noto Sans Telugu':'Noto Sans CJK SC')+'",sans-serif';
    d.save();d.textAlign='center';d.textBaseline='alphabetic';d.fillStyle=col;
    // Fit the ink, including the marks beneath Telugu consonant clusters.
    d.font='23'+face;
    const ref=d.measureText(s),height=ref.actualBoundingBoxAscent+ref.actualBoundingBoxDescent;
    d.font=Math.max(size,Math.floor(23*Math.min((size+.5)/(height||23),max/ref.width)))+face;
    const box=d.measureText(s);
    const baseline=y+Math.round((box.actualBoundingBoxAscent-box.actualBoundingBoxDescent)/2);
    d.fillText(s,x,baseline,max);
    d.globalAlpha=.68;d.fillText(s,x,baseline,max);d.restore();
  }
  function paving(a,y,redStreet=false){
    const {r,w,h}=a;
    r(0,y,w,h-y,redStreet?'#b17860':'#a19487');
    for(let j=y;j<h;j+=10)for(let i=-(j%20);i<w;i+=22){
      const z=noise(i,j);
      r(i+1,j+1,21,9,(redStreet?['#d69d71','#e1aa7e','#dfad83']:['#c8b6a0','#d8c8b1','#d7c5a9'])[z%3]);
      r(i+2,j+1,20,1,'#fff4c55f');
      r(i+2+z%14,j+4,3,1,'#6f443827');
    }
  }
  function skyline(a,t,hot=false){
    const {r,e,w}=a;
    a.horizon(143,t.night);
    for(let x=-2;x<w;x+=23){
      const y=30+noise(x,100)%59,c=t.night?'#354063':hot?'#da9688':'#8dabb4';
      r(x,y,24,112-y,c);r(x+17,y,6,112-y,'#4d53714d');
      r(x+6,y-5,14,6,c);r(x+12,y-9,1,8,c);
      for(let i=x+2;i<x+16;i+=5)for(let j=y+3;j<107;j+=7)
        r(i,j,3,4,t.night&&noise(i,j)%4===0?gold:'#39436146');
    }
    r(0,105,w,42,hot?ochre:jade);
    for(let i=0;i<w;i+=19)e(i,115,15,12+noise(i,2)%9,pine);
  }
  function arrow(a,x,y,word,dir='down'){
    a.sign(x,y-11,word,navy);
    const pts=dir==='down'?[[x-5,y+2],[x+6,y+2],[x,y+8]]:[[x-8,y+5],[x,y+1],[x,y+9]];
    a.f(pts,gold);
  }
  function gate(a,x,y,w,h,c=wine){
    const {r,e}=a,rad=w>>1;
    e(x,y-h+rad,rad,rad,c);r(x-rad,y-h+rad,2*rad+1,h-rad,c);
  }
  function amberLamp(a,x,y){
    a.r(x,y-3,1,22,wine);a.e(x,y+5,5,7,ruby);a.e(x,y+4,4,6,red);
    a.r(x-1,y,1,8,coral);a.r(x-3,y-2,7,2,yellow);a.r(x-2,y+11,5,2,gold);a.r(x,y+13,1,5,red);
  }
  function roof(a,x,y,radius,h,cobalt=false){
    const {r,e,line}=a;
    const [lo,mid,hi,edge]=cobalt?[navy,blue,'#5199cc',aqua]:['#9b4131','#e87d27',gold,yellow];
    const shape=(i)=>Math.round(y-h*Math.pow(1-Math.abs(i)/radius,2)-Math.max(0,Math.abs(i)-radius+6));
    for(let i=-radius;i<=radius;i++){
      const v=shape(i),k=noise(i,y);
      r(x+i,v,1,y-v+4,lo);
      r(x+i,v,1,y-v,i%3===0?mid:k%7===0?mid:hi);
      r(x+i,v,1,2,edge);
    }
    for(const d of [1,-1]){
      line(x+d*(radius-5),y-1,x+d*(radius+1),y-7,lo,2);
      r(x+d*radius-1,y-10,3,4,edge);
      e(x+d*(radius-6),y-6,1,2,lo);
    }
    r(x-radius+5,y,2*radius-9,2,edge);r(x-radius+6,y+2,2*radius-11,2,teal);
    for(let i=-radius+8;i<radius-6;i+=5)r(x+i,y+3,2,2,aqua);
    if(cobalt){r(x-1,y-h-8,3,10,gold);e(x,y-h-5,3,3,yellow);r(x,y-h-11,1,4,gold);}
    else {const half=radius>>1;r(x-half,y-h,half*2,Math.ceil(h*.75),mid);
      for(let i=x-half;i<x+half;i+=3)r(i,y-h,2,Math.ceil(h*.75),hi);
      r(x-half-4,y-h-2,half*2+8,3,lo);r(x-half-4,y-h-3,half*2+8,2,edge);
      for(const i of [-1,1])e(x+(half+3)*i,y-h-4,2,3,hi);}
  }
  function columns(a,x,y,n,dy){
    const {r,box}=a;
    box(x-n*7-2,y,n*14+5,dy,wine,ink);
    for(let i=-n;i<=n;i++){
      const u=x+i*7;
      r(u-1,y+1,4,dy-2,ruby);r(u,y+1,2,dy-2,red);r(u,y+3,1,dy-5,coral);
      r(u-1,y+1,4,2,jade);r(u-1,y+dy-2,4,2,gold);
      if(i<n){r(u+3,y+4,2,dy-8,teal);r(u+3,y+6,2,1,gold);}
    }
  }
  function steps(a,x,y,n){
    const {r,box}=a;
    for(let i=0;i<n;i++){
      const k=i*2;
      box(x-19-k,y+i*3,39+k*2,4,'#d3bca4',ochre,white);
      for(const d of [-1,1])r(x+(18+k)*d-2,y-1+i*3,5,4,white);
    }
  }
  function pavilion(a,x,y){
    columns(a,x,y-48,8,25);roof(a,x,y-53,74,23);
    columns(a,x,y-20,10,23);roof(a,x,y-25,89,20);
    for(const u of [x-48,x+48])amberLamp(a,u,y-19);
    a.box(x-5,y-15,11,16,teal,ink,gold);
    a.box(x-20,y-42,41,16,teal,ink,gold);
    native(a,x,y-34,y===94?'天安门':'太和殿',37,11,yellow);
  }
  function block(a,x,y,cn,t){
    const {box,r,f}=a,b=cn?'#ad6148':'#b65d83',light=cn?'#ebae7a':'#f19d90';
    f([[x-35,y-95],[x-45,y-89],[x-45,y-4],[x-35,y]],cocoa);
    box(x-36,y-95,72,95,b,cocoa,light);
    box(x-38,y-99,77,6,light,cocoa,white);
    box(x+12,y-108,18,10,navy,ink,blue);
    for(let i=0;i<4;i++){
      const v=y-90+i*17;
      for(let j=0;j<3;j++){
        const u=x-30+j*22;
        box(u,v,16,13,t.night&&j!==i?gold:navy,ink,t.night?white:sky);
        r(u+1,v+3,14,1,light);r(u+8,v+1,1,11,light);
        r(u-2,v+9,20,2,white);r(u-1,v+13,19,2,cocoa);
        if((i+j)%3===0){r(u,v+6,13,1,ink);r(u+2,v+6,5,6,i===1?gold:red);r(u+8,v+6,4,7,aqua);}
      }
    }
    box(x-12,y-23,25,24,teal,ink,aqua);r(x-9,y-17,18,8,sky);r(x,y-18,1,18,ink);r(x+3,y-7,3,1,yellow);
    box(x-20,y-33,41,14,cn?jade:navy,ink);
    native(a,x,y-26,cn?'单元门':'ఇల్లు',38,11);
    for(const i of [x+24,x-24]){box(i-4,y-8,9,9,red,wine,gold);a.flowers(i-4,y-8,3);}
  }
  function stoneLion(a,x,y){
    const {r,e,box}=a;
    box(x-11,y-10,23,11,'#b09167',cocoa,sand);r(x-12,y-6,25,1,white);
    e(x,y-17,9,10,cocoa);e(x,y-18,8,8,sand);
    for(let i=0;i<8;i++){
      const u=Math.round(x+Math.cos(i*.8)*8),v=Math.round(y-28+Math.sin(i*.8)*8);
      e(u,v,4,4,ochre);e(u,v-1,3,3,sand);r(u,v-1,2,2,white);
    }
    e(x,y-28,7,7,'#efc277');
    for(const u of [x-4,x+4]){r(u-1,y-30,3,2,ink);box(u-2,y-16,5,6,sand,ochre,white);}
    r(x-2,y-27,5,2,cocoa);r(x-3,y-24,7,1,cocoa);
  }
  function square(a,t,lion){
    const {r,e,line,f,box}=a;
    skyline(a,t);paving(a,133);
    for(const x of [3,128,339,455])a.stamp('tree',x,137);
    r(113,96,232,34,wine);r(114,98,230,30,red);r(112,95,234,4,gold);
    for(let x=117;x<334;x+=8)r(x,97,3,2,yellow);
    for(const x of [145,187,230,273,315]){
      gate(a,x,127,17,22,wine);gate(a,x,127,13,20,ink);
      r(x-10,128,21,10,white);r(x-9,128,19,10,'#c9a585');
    }
    pavilion(a,230,94);
    r(115,130,230,8,jade);r(116,131,228,2,aqua);
    for(const x of [145,187,230,273,315]){
      r(x-10,127,21,13,white);r(x-8,127,17,13,'#d1b595');
      for(let i=-2;i<=2;i++){r(x+i*4,130,2,1,white);r(x+i*4,135,2,1,white);}
    }
    for(const x of [128,332]){
      r(x,61,2,72,cocoa);r(x,60,1,72,white);e(x,60,2,2,gold);
      f([[x+1,63],[x+21,65],[x+23,77],[x+1,75]],red);r(x+3,65,3,3,yellow);
    }
    columns(a,54,100,5,38);roof(a,54,96,47,21,true);
    box(36,102,37,15,navy,ink,gold);native(a,54,109,'天坛',35);
    gate(a,54,138,15,20,ink);
    block(a,398,139,true,t);
    if(lion)stoneLion(a,306,159);
    a.sign(230,134,'PALACE',teal);a.sign(54,137,'PARK',teal);
    box(85,181,10,9,red,cocoa,gold);
    for(const x of [125,334]){
      box(x-7,144,15,5,'#e6d8c7',ochre,white);box(x-4,110,9,35,'#e6d8c7',ochre,white);
      for(let k=0;k<6;k++)line(x-3,114+5*k,x+3,111+5*k,'#bb9e86');
      box(x-10,110,21,5,'#e6d8c7',ochre,white);
      for(const dx of [-8,8])e(x+dx,110,4,3,white);
      box(x-5,106,11,5,'#e6d8c7',ochre,white);e(x,103,3,4,white);
    }
    for(const x of [23,402]){
      box(x,219,38,12,ochre,cocoa,white);a.flowers(x+2,221,9);
    }
    arrow(a,230,242,'ROADS');
  }
  function courtyard(a,t,palace){
    const {r,e,box}=a;skyline(a,t);paving(a,131);
    for(let x=0;x<356;x+=26)a.stamp('tree',x,140);
    for(let i=0;i<3;i++){
      const u=93-9*i;
      box(u,103+i*11,340-u*2,14,'#d6b9a1',ochre,white);
      for(let x=u;x<339-u;x+=6)r(x,99+i*11,2,10,white);
    }
    if(palace){
      pavilion(a,170,104);
      box(45,155,35,17,cocoa,ink,gold);
      e(62,154,20,6,ink);e(62,153,18,5,gold);e(62,153,15,4,teal);
      r(56,151,8,1,aqua);
    }else{
      for(let j=0;j<3;j++){
        const y=45+j*20;
        columns(a,170,y,4+j,21);roof(a,170,y-3,39+j*11,19,true);
      }
      r(80,178,2,12,cocoa);e(81,187,4,2,navy);
      for(let j=-1;j<2;j++)a.line(81,181,80+j*5,171,[coral,white,red][j+1],2);
    }
    if(!palace){
      box(151,76,39,16,navy,ink,gold);native(a,170,84,'祈年殿',36,11,yellow);
    }
    steps(a,170,104,13);
    for(const x of [4,293])a.flowers(x,221,11);
    arrow(a,170,232,'SQUARE');
  }
  function tower(a,x,y,s){
    const {r,box,e,f}=a;
    box(x-s,y+23,s*2+1,112-y,sand,cocoa,white);
    r(x-s+2,y+34,3,98-y,white);r(x+s-3,y+27,3,108-y,ochre);
    for(const j of [27,40,53,69,89]){
      const b=y+j;
      box(x-s-2,b,2*s+5,6,ochre,cocoa,white);
      for(let u=x-s;u<x+s;u+=4)r(u,b+2,2,2,gold);
      gate(a,x,b,5,6,cocoa);
    }
    e(x,y+17,s+1,10,cocoa);e(x,y+17,s,9,sand);
    f([[x-s,y+18],[x,y+5],[x+s,y+18]],sand);r(x-3,y+12,2,9,white);
    r(x,y,1,11,cocoa);e(x,y+5,2,2,gold);
  }
  function charminar(a){
    const {box,e,r,line}=a;
    for(const x of [193,267])tower(a,x,7,6);
    box(178,57,105,81,sand,cocoa,white);
    for(let x=191;x<278;x+=9){
      gate(a,x,69,5,9,cocoa);r(x-2,57,5,2,white);r(x-1,53,3,4,sand);
    }
    for(const x of [180,280])tower(a,x,16,9);
    box(185,69,90,5,ochre,cocoa,white);
    gate(a,230,138,70,63,cocoa);gate(a,230,138,65,59,white);gate(a,230,138,60,56,ochre);
    gate(a,230,138,56,53,wine);gate(a,230,138,46,44,ink);gate(a,230,138,35,37,'#8c7785');
    for(const x of [218,232,245])r(x-5,117-noise(x,1)%8,10,17,ochre);
    r(212,126,37,12,'#d68c51');r(212,126,37,1,yellow);
    for(const x of [199,261]){e(x,85,5,5,cocoa);e(x,85,4,4,sand);e(x,85,2,2,white);}
    e(230,71,9,9,ink);e(230,71,8,8,white);
    for(let i=0;i<12;i++)r(230+6*Math.sin(i*Math.PI/6),71+6*Math.cos(i*Math.PI/6),1,1,cocoa);
    box(185,137,91,21,jade,ink,gold);native(a,230,148,'చార్మినార్',85,16);
  }
  function stall(a,x,y,w,c){
    const {box,r,e}=a;
    box(x,y-54,w,54,cocoa,ink,white);
    box(x+4,y-40,w-8,36,ink);
    for(let i=0;i<w;i+=6){
      const u=x+i,col=i%12?c:white;
      r(u,y-43,6,9,col);e(u+2,y-34,3,2,col);
    }
    box(x+3,y-11,w-6,11,c,ink,gold);r(x+3,y-6,w-6,1,yellow);
    for(let i=0;i<w-6;i+=7)e(x+6+i,y-9,2,2,gold);
  }
  function auto(a,x,y){
    const {box,e,r,f}=a;
    e(x,y,23,5,deep);
    for(const u of [x-14,x+13]){e(u,y-2,5,5,ink);e(u,y-2,2,2,'#b3c6c4');}
    box(x-18,y-22,37,18,yellow,ink,white);
    box(x-9,y-20,16,13,ink);r(x-6,y-11,11,3,cocoa);
    f([[x-24,y-10],[x-17,y-24],[x+17,y-24],[x+20,y-21],[x+15,y-11],[x+7,y-11],[x+7,y-20],[x-14,y-20],[x-14,y-10]],ink);
    r(x-19,y-10,10,4,gold);r(x-21,y-12,5,3,aqua);
    r(x-22,y-9,4,3,white);r(x+17,y-10,2,3,red);
  }
  function bazaar(a,t){
    const {box,r,e,line}=a;
    skyline(a,t,true);paving(a,133,true);
    for(const x of [7,143,299,386])a.stamp('tree',x,136);
    charminar(a);block(a,414,138,false,t);
    stall(a,21,138,108,red);stall(a,305,138,66,jade);
    a.sign(73,79,'NIMRAH',ruby);
    box(68,108,43,17,jade,ink,gold);native(a,89,117,'చాయ్',40,13);
    for(const x of [32,43,54]){
      box(x,114,9,14,'#bd967b',wine,white);r(x+1,116,7,3,gold);r(x+1,123,6,3,sand);
    }
    box(306,76,63,18,blue,ink,gold);native(a,337,85,'గాజులు',54,12);
    for(let y=109;y<126;y+=7)for(let i=315;i<363;i+=4){
      e(i,y,2,3,[red,jade,gold,aqua,yellow,coral][noise(i,y)%6]);r(i,y-2,1,2,white);
    }
    for(const a1 of [0,1]){
      const x=a1?285:0;
      for(let i=0;i<173;i+=4){
        const v=(a1?24:39)+Math.sin(i*Math.PI/173)*19;
        r(x+i,v,4,1,ink);
        if(i%12===0){line(x+i,v,x+i,v+4,ink);e(x+i,v+5,2,2,[gold,coral,yellow,aqua][i/12%4]);}
      }
    }
    for(const x of [113,129,145]){
      const c=x===113?red:x===129?gold:white;
      box(x-6,176,13,8,ochre,cocoa,gold);
      for(let i=0;i<16;i++)e(x-6+noise(i,x)%13,177-noise(x,i)%7,2,2,c);
    }
    auto(a,36,202);arrow(a,35,217,'AUTO','left');arrow(a,230,242,'ROADS');
  }
  function fish(a,t,built){
    const {r,box,line,e,f}=a;skyline(a,t,true);paving(a,126);
    r(0,187,340,32,'#655b66');r(0,188,340,3,'#423746');
    for(let i=0;i<340;i+=21){r(i,201,12,2,sand);r(i,211,20,1,'#817479');}
    for(const x of [0,17,319,332])a.stamp('tree',x,139);
    if(built){
      for(const x of [83,121,159,197,235])box(x,98,9,36,'#9db4bb',navy,white);
      f([[189,55],[227,53],[287,24],[271,69],[292,109],[240,91],[191,90]],navy);
      f([[194,57],[228,55],[284,28],[268,69],[288,105],[240,88],[193,88]],'#c9dbe0');
      f([[236,67],[281,34],[268,68],[285,101]],'#91afb9');
      line(236,67,283,29,white,2);line(236,67,285,101,white,2);
      e(143,74,101,45,navy);e(143,73,99,43,'#93aab5');e(143,67,96,37,'#cce0e3');
      e(143,60,91,29,'#e7eeeb');
      for(let y=35;y<=110;y+=3){
        const k=Math.ceil(92*Math.sqrt(1-((y-73)/43)**2));
        for(let x=146-k+(y%2)*3;x<140+k;x+=6)r(x,y,4,1,'#5d6b8335');
      }
      for(const y of [55,74,93])for(let x=108;x<(y===74?239:224);x+=10){
        box(x,y,8,8,teal,navy,t.night?gold:aqua);r(x+2,y+3,2,3,t.night?gold:sky);
      }
      f([[88,40],[100,38],[107,113],[90,109]],navy);
      r(94,42,4,68,'#4384ac');
      e(71,62,11,11,navy);e(71,62,9,9,blue);e(69,60,4,4,sky);e(68,59,2,2,white);
      line(45,77,70,83,navy,2);line(70,83,81,78,navy,2);
      for(let i=0;i<10;i++)box(94+i*2,109+i*3,29,4,sand,ochre,white);
      a.sign(169,118,'NFDB',blue);
    }else{
      for(let x=51;x<294;x+=21)a.stamp('tree',x,131);
      r(44,126,258,13,'#c4956d');
      for(let x=45;x<300;x+=7)r(x,124,2,15,cocoa);
      r(43,129,260,2,ochre);
    }
    for(const x of [35,224])a.flowers(x,139,15);
    box(275,151,4,36,ochre,cocoa);box(247,144,60,19,jade,ink);
    native(a,277,154,'బస్ స్టాప్',56,12);
    arrow(a,170,232,'OLD CITY');
  }
  function elevator(a,x,up){
    const {box,r}=a;
    box(x-23,12,46,49,'#928889',ink,white);
    box(x-18,19,36,42,'#b9ccd3',navy,white);
    r(x,20,1,40,navy);r(x-15,22,3,36,'#f9f2db');r(x+6,20,6,40,'#909cac');
    box(x-8,10,17,10,navy,ink);a.text(x,13,up?'1F':'5F',gold);
    box(x-28,33,5,10,blue,ink);r(x-27,up?35:39,3,2,yellow);
  }
  function landing(a,t){
    const {box,r,line}=a;
    a.room('#becab7','#d7dfc9',0,62);paving(a,62);
    box(18,14,70,66,cocoa,ink,white);
    for(let i=0;i<11;i++)box(23,20+i*5,60,6,['#a59185','#b49f8d'][i%2],cocoa,white);
    for(const u of [0,1])line(28+u*48,15,18+u*68,76,wine,3);
    a.sign(53,74,'5F',navy);a.f([[48,72],[58,72],[53,66]],gold);
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      box(99+i*14,23+j*10,14,10,jade,teal,aqua);r(103+i*14,27+j*10,6,1,ink);
    }
    elevator(a,185,true);native(a,185,69,'电梯',31,11,ink);
    a.rug(92,156,56,24);arrow(a,120,184,'SQUARE');arrow(a,30,146,'ROADS','left');
    box(201,135,15,13,wine,ink,coral);a.stamp('planter',209,140);
  }
  function fifthFloor(a,t){
    const {r,e,box,f}=a;
    a.room('#edc99f','#ffdfb1',0,58);
    box(37,16,47,31,ink,cocoa,gold);r(40,19,41,25,blue);
    e(49,25,4,4,yellow);f([[40,40],[57,24],[68,40],[75,34],[81,38],[81,44],[40,44]],jade);
    elevator(a,271,false);amberLamp(a,25,21);amberLamp(a,205,21);
    // A high view over the roofs. The dark red lattice sits behind the curtains.
    box(111,10,70,44,t.night?navy:sky,cocoa,ochre);
    e(135,22,5,5,t.night?white:yellow);
    f([[113,40],[129,27],[139,35],[150,24],[178,37],[178,49],[113,49]],t.night?'#405477':'#67a3bb');
    for(const [x,y] of [[117,31],[129,37],[140,33],[152,28],[164,36]]){
      r(x,y,12,18,t.night?'#516082':'#b0c9c5');r(x-1,y,14,2,teal);
      for(let i=x+2;i<x+11;i+=4)for(let j=y+4;j<48;j+=5)r(i,j,2,3,t.night&&noise(i,j)%2?gold:navy);
    }
    for(const x of [118,126,161,169])r(x,12,2,38,wine);
    for(const y of [17,23,39,45])for(const x of [118,161])r(x,y,10,2,wine);
    box(110,49,72,6,cocoa,wine,sand);
    for(const u of [106,173])for(let x=0;x<12;x+=4){
      r(u+x,11,4,43,'#ad494d');r(u+x,11,2,42,'#f17d69');
    }
    r(104,8,85,3,cocoa);
    // Paired borders and a square-knot medallion on the living-room carpet.
    for(let x=99;x<210;x+=4)r(x,89,1,78,sand);
    box(99,91,111,74,sand,wine);box(101,93,107,70,wine,red);
    box(108,100,93,56,ruby,sand);
    for(const x of [119,189])for(const y of [111,145]){
      for(const [n,c] of [[7,sand],[5,red],[2,white]])f([[x-n,y],[x,y-n],[x+n,y],[x,y+n]],c);
    }
    for(const [n,c] of [[24,gold],[22,red],[18,wine],[14,sand],[12,red]])f([[154-n,128],[154,128-n],[154+n,128],[154,128+n]],c);
    for(const x of [144,152])for(const y of [118,126])box(x,y,13,13,red,sand);
    for(let j=0;j<12;j++)for(const y of [96,159])r(108+j*8,y,4,1,sand);
  }
  function oldCityFlat(a,t){
    const {r,e,box,line,f}=a;
    a.room('#ffe5b7','#ffe5b7',0,58);
    r(10,43,286,15,teal);r(10,45,286,9,jade);
    for(let x=15;x<295;x+=10)f([[x-3,49],[x,46],[x+3,49],[x,52]],aqua);
    // Stone tiles with dark insets, in place of the timber floor upstairs in Beijing.
    r(10,58,286,160,'#b69e84');
    for(let x=10;x<296;x+=22)for(let y=58;y<218;y+=20){
      r(x+1,y+1,21,19,['#ebd6b1','#f2debc','#efe0c2'][noise(x,y)%3]);
      r(x+1,y+1,21,1,'#fff3da');r(x+2,y+3,4,1,'#fff0d1');
      if(x>10&&y>58)f([[x-2,y],[x,y-2],[x+2,y],[x,y+2]],jade);
    }
    for(const x of [11,291])r(x,58,4,160,teal);
    r(11,213,284,4,teal);
    // Paired arches frame the rooftops and the wire that caught a kite.
    for(const x of [126,166]){
      gate(a,x,55,43,49,teal);gate(a,x,55,39,46,aqua);
      gate(a,x,55,35,44,t.night?navy:sky);
      for(let i=0;i<3;i++){
        const u=x-17+i*11,y=33+(noise(x,i)%7);
        r(u,y,12,13,t.night?'#816578':[coral,sand,ochre][i]);r(u,y,12,1,white);
        r(u+3,y+3,3,5,t.night?gold:navy);
      }
    }
    line(110,22,143,28,ink);line(150,28,183,22,ink);
    f([[153,23],[159,18],[165,23],[160,31]],red);f([[153,23],[159,18],[160,31]],yellow);
    for(let x=108;x<186;x+=6)r(x,41,2,14,teal);
    r(106,39,80,3,teal);box(105,52,83,6,ochre,cocoa,white);
    for(const x of [92,186]){
      box(x,13,14,42,jade,teal,aqua);
      for(let y=18;y<53;y+=4)r(x+2,y,10,2,aqua);
    }
    for(let x=92;x<=200;x+=4)e(x,8+Math.abs(Math.sin((x-92)*Math.PI/54))*7,2,2,(x%8)?gold:coral);
    box(216,12,61,39,cocoa,ink,sand);
    a.books(219,28,13);a.books(219,47,13);r(216,29,61,2,gold);
    r(288,38,2,29,pine);
    for(const y of [40,49,58]){
      e(284,y,5,3,pine);e(292,y-4,4,3,moss);r(283,y-1,4,1,light);
    }
    box(282,64,14,9,coral,cocoa,gold);
    // An ivory mat around a small, sepia family photograph.
    box(37,16,47,31,white,cocoa,gold);r(40,19,41,25,'#b68056');
    if(FarmFamilyHistory.people('hyderabad-home',t).some(p=>!p.pet))for(const x of [47,73,60]){
      const y=x===60?30:26;
      e(x,y+10,7,4,x===47?teal:x===60?gold:ruby);
      e(x,y,5,5,ink);e(x,y+2,4,4,sand);r(x-4,y-2,9,2,cocoa);
      r(x-2,y+1,1,1,ink);r(x+2,y+1,1,1,ink);
    }
    // Concentric flower petals and little rice-flour dots around the centre.
    for(let i=0;i<16;i++){
      const point=(angle,n)=>[154+Math.sin(angle)*n,128+Math.cos(angle)*n*.79];
      const u=i*Math.PI/8;
      for(const [size,c] of [[46,white],[42,i%2?jade:'#b84153'],[32,i%2?aqua:coral]]){
        f([[154,128],point(u-.25,size*.68),point(u,size),point(u+.25,size*.68)],c);
      }
      e(...point(u+.196,48),2,2,white);
    }
    for(const [n,c] of [[19,white],[17,red],[14,gold],[8,ruby],[5,yellow]])e(154,128,n,n*.79,c);
  }
  function apartment(a,t,china,baby){
    const {r,e,box}=a;
    if(china)fifthFloor(a,t);
    else oldCityFlat(a,t);
    const accent=china?red:jade;
    for(const x of [184,196]){
      box(x,181,8,12,accent,cocoa,sand);r(x,183,8,3,white);
    }
    for(const x of [36,57,78])box(x,74,12,13,sand,cocoa,white);
    a.table(63,114,63);
    if(china){
      e(59,93,17,6,teal);e(59,92,16,5,white);
      for(let i=0;i<4;i++){e(47+i*7,92,3,3,sand);r(46+i*7,90,4,2,white);}
      r(79,88,1,11,wine);r(82,88,1,11,wine);
    }else{
      box(33,85,61,16,jade,teal,aqua);
      for(let i=36;i<=90;i+=6)r(i,86,2,14,teal);
      for(let i=0;i<3;i++)box(53,94-i*5,18,6,'#8d979a',ink,white);
      box(56,79,12,5,'#9faca9',ink,white);r(51,84,2,13,ink);r(70,84,2,13,ink);
      e(81,94,7,4,white);e(81,94,6,3,gold);e(81,93,4,2,coral);
    }
    if(china){
      box(27,139,66,43,'#426c88',ink,white);
      for(const x of [31,60]){
        box(x,149,29,23,'#6c99aa',ink,white);box(x+6,144,16,13,'#f7dc9b',cocoa,gold);
      }
    }else{
      box(27,144,66,35,cocoa,ink,sand);
      for(let x=31;x<92;x+=5)r(x,146,2,17,ochre);
      box(28,157,64,17,ruby,ink,gold);
      for(let x=31;x<92;x+=6)r(x,160,1,11,coral);
      for(const x of [31,78]){
        box(x,148,11,22,jade,ink,aqua);
        for(const y of [151,154,165])r(x+1,y,9,1,yellow);
        box(x,175,6,7,cocoa,ink,sand);
      }
    }
    a.table(246,164,62);
    if(china){
      box(232,131,27,17,wine,cocoa,gold);
      for(const x of [234,247]){box(x,132,11,14,white,ochre);r(x+2,134,7,8,jade);e(x+5,138,2,2,sand);}
      a.books(263,139,3);
    }else{
      box(230,115,35,27,'#cfb79d',ink,white);
      box(234,119,27,18,navy,ink);r(237,125,6,2,aqua);r(237,129,12,1,aqua);
      box(229,143,34,6,'#cbbbab',cocoa,white);for(let i=0;i<8;i++)r(231+i*4,145,1,2,cocoa);
    }
    if(baby){box(134,113,31,21,white,cocoa,gold);r(137,117,25,13,sky);}
    box(132,193,43,25,teal,ink,gold);
    arrow(a,153,207,china?'1F':'OLD CITY');
    if(!china)arrow(a,273,207,'ROADS');
  }
  function dog(d,person,u){
    const a=FarmPlacesArt.kit(d.canvas);
    a.plank(0,0,150,58,[ochre,'#d68b51','#ecab69']);
    a.rug(7,25,136,28,person.placeDog==='peter'?[wine,red,sand]:[navy,jade,gold]);
    const chasing=u>0&&u<1,x=Math.round(104-34*Math.sin(u*Math.PI/2));
    const frame=FarmDogs.frame(person,chasing?'left':'down',chasing?Math.floor(u*10)%4:0);
    a.e(x,46,17,4,deep);
    if(frame)d.drawImage(frame,x-24,-15,48,64);
    const back=person.placeDog==='simba'?Math.max(0,(u-.8)*5):0;
    const bx=Math.round(17+56*(Math.min(1,u*1.3)-back));
    a.e(bx,48,6,2,deep);a.e(bx,43,5,5,wine);a.e(bx,42,4,4,red);a.r(bx-3,39,3,2,white);
  }
  function shuttle(d,i,side){
    const a=FarmPlacesArt.kit(d.canvas),{r,e,line}=a;
    a.r(0,0,128,52,'#ffd98f');
    for(const x of [21,92]){
      a.box(x,31,14,15,navy,ink,blue);a.box(x-2,40,20,8,red,ink,white);
    }
    const x=64+(side?1:-1)*29,y=31-Math.round(17*Math.abs(Math.sin(i*.22)));
    e(x,47,5,1,deep);e(x,y,4,2,navy);
    for(let j=-1;j<=1;j++)line(x,y-2,x+j*5,y-11,[coral,white,red][j+1],2);
  }
  function lift(d,up,i){
    const a=FarmPlacesArt.kit(d.canvas),{r,box}=a;
    const stage=Math.min(4,Math.floor(i/3)),floor=up?stage+1:5-stage,gap=i<2?7-i*7:i>12?7*(i-12):0;
    r(0,0,142,62,navy);box(20,4,102,58,'#a47762',ink,sand);
    box(29,18,85,44,wine,ink,gold);box(28,18,44-gap,44,'#909ca3',navy,white);
    box(71+gap,18,44-gap,44,'#c1c3b0',navy,white);
    box(35,5,73,13,ink);
    for(let n=1;n<=5;n++)a.text(30+n*14,9,String(n),floor===n?yellow:'#8b7576');
  }
  function draw(id,t,w,h,baby,built,pocket){
    const a=FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width:w,height:h}));
    // Keep a removed lion out of the later repaint when the font loads.
    const lion=id==='beijing-square'&&window.FarmMaterials?.prop('marble',306,159,{block:'lion',target:'lion',w:26,h:40,label:'Lion'})!==false;
    function bake(){
      switch(id){
        case 'beijing-square':square(a,t,lion);break;
        case 'beijing-lobby':landing(a,t);break;
        case 'beijing-palace':case 'beijing-park':courtyard(a,t,id==='beijing-palace');break;
        case 'hyderabad-street':bazaar(a,t);break;
        case 'hyderabad-fish':fish(a,t,built);break;
        default:apartment(a,t,id==='beijing-home',baby);
      }
      if(t.night)a.r(0,0,w,h,id.endsWith('home')?'#5123491c':'#24245e55');
    }
    bake();
    if(loading)loading.then(bake);
    return (d,p,clock,now,sprites)=>{
      d.drawImage(a.d.canvas,0,0);
      if(id==='beijing-square'){
        const x=Math.round(104+8*Math.sin(clock*.9)),y=Math.round(54+5*Math.sin(clock*1.5));
        for(let i=y;i<181;i++)p.rect(x+(89-x)*(i-y)/(181-y),i,1,1,cocoa);
        for(const side of [-1,1]){
          p.poly([[x,y-3],[x+side*13,y-6],[x+side*9,y+2],[x+side*3,y+3],[x+side*5,y+9],[x,y+4]],wine);
          p.poly([[x,y-2],[x+side*10,y-4],[x+side*7,y+1],[x,y+2]],coral);
          p.ellipse(x+side*5,y-1,1,1,white);
        }
        for(let i=0;i<3;i++){
          const u=167+13*i,v=223+Math.round(Math.sin(i*4)*6);
          p.ellipse(u,v,6,1,deep);p.ellipse(u,v-3,4,2,'#708199');p.rect(u-4,v-4,3,1,navy);
          const j=v-(Math.sin(clock*3+i)>0?7:4);
          p.ellipse(u+3,j,2,2,navy);p.rect(u+4,j-1,1,1,white);p.rect(u+5,j,2,1,gold);
        }
      }
      if(baby)sprites.push({y:135,draw:()=>{p.rect(134,127,31,7,sand);p.rect(134,126,31,2,cocoa);}});
      if(id==='hyderabad-home'&&pocket().loop){
        for(let i=0;i<4;i++)p.rect(236+i*4,121+(Math.floor(clock*9)+i*3)%12,6,2,aqua);
      }
      if(id==='hyderabad-street'){
        const m=(now||t).minutes;
        for(const [turn,n] of [[m/720,4],[m/60,6]]){
          const angle=turn*Math.PI*2;
          for(let i=0;i<=n;i++)p.rect(230+Math.sin(angle)*i,71-Math.cos(angle)*i,1,1,ink);
        }
        for(let i=0;i<3;i++)p.ellipse(37+i*8,110-(Math.floor(clock*10)+i*4)%12,1,2,'#fffadc8c');
      }
      if(id==='beijing-park'||id==='beijing-square'){
        const x=Math.round((clock*20)%(w+20))-10,y=26+Math.round(6*Math.sin(clock*2)),v=Math.round(Math.sin(clock*8)*2);
        p.rect(x,y,4,2,navy);p.rect(x-1,y+v,2,1,navy);p.rect(x+3,y+v,2,1,navy);
      }
      if(id==='hyderabad-fish'&&built&&t.night){
        for(let j=0;j<3;j++)p.rect(122+j*36,56,7,5,Math.sin(j+clock)>0?gold:yellow);
      }
    };
  }
  return {draw,lift,shuttle,dog,sign:native};
})();
