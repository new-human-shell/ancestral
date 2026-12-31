/* Pacific walks & the North Saskatchewan. The sky, terraced hills, masonry
   and foliage are drawn on entry. Only things that move repaint each tick. */
'use strict';
window.FarmWalksWest=(()=>{
  const ink='#31283e',walnut='#784031',cedar='#aa5833',clay='#da8240',ochre='#e5a85e',
    honey='#ffcf65',cream='#fff1bc',foam='#effff7',umber='#482743',coral='#ea5038',
    jade='#17604e',fir='#16444b',leaf='#529540',lime='#b2d552',slate='#424d71',
    shade='#2822423f',azure='#69c9e0',cherry='#c03448',n=FarmArt.noise;
  function sky(a,t,sun,top,warm=false){
    const {r,e,fade,w}=a;
    const low=t.minutes>=1020||t.minutes<480;
    fade(0,top,t.night?['#1b213e','#242959','#343a74','#454985','#605690','#8e6f99','#d68c85']:
      warm||low?['#5b85d0','#729cd8','#94b1de','#c7bddd','#feb7a6','#ffcb99','#ffe498']:
      ['#458fce','#57a8db','#6bbae2','#7ecdea','#96deed','#b1e8f1','#ffedbe']);
    const y=t.night?23:low?Math.floor(top*.62):31;
    if(t.night)for(let i=0;i<70;i++){
      const x=n(i,3)%w,b=n(9,i)%top;
      r(x,b,1,1,i%3?'#fff9cc99':foam);
      if(!(i%13)){r(x-1,b,3,1,'#fffbcb99');r(x,b-1,1,3,'#fffbcb99');}
    }
    e(sun,y,24,24,'#fffec91f');e(sun,y,16,16,'#fffec939');
    e(sun,y,11,11,cream);e(sun-1,y-1,9,9,t.night?foam:'#ffffdb');
    if(t.night){e(sun+4,y+3,3,3,'#eee0bd');e(sun-3,y-3,2,2,'#efe6c9');}
    for(let x=-15;x<w+35;x+=53+n(x,4)%23){
      const b=14+n(x,3)%(top-22);
      if(Math.abs(x-sun)<31&&Math.abs(b-y)<19)continue;
      const lit=t.night?'#666497':warm||low?'#ffe3b7':'#fff6de';
      const dark=t.night?'#414675':warm||low?'#f5bda9':'#dceff4';
      e(x,b,27,3,dark);r(x-33,b+1,12,1,lit);
      for(const [u,rad] of [[-15,4],[-7,8],[4,6],[12,4]]){
        e(x+u,b-rad+3,rad+3,rad,dark);e(x+u-1,b-rad+1,rad+2,rad-2,lit);
      }
      r(x+8,b+5,15,1,lit);r(x+26,b+5,5,1,lit);
    }
  }
  // A continuous bank with a jagged upper edge and a second, shaded facet.
  function ridge(a,t,base,range,seed,colors){
    const {w,f,r}=a;
    const points=[];
    for(let x=0;x<=w+5;x+=5){
      const wave=Math.sin(x*.031+seed)+.5*Math.sin(x*.07+seed);
      const y=Math.floor(base+wave*range+n(x,seed)%4);
      points.push([x,y]);
      if(n(x,seed+1)%3)r(x,y-1,3,2,t.night?slate:colors[0]);
    }
    const fill=base+range*2+6;
    f([...points,[w+5,fill],[0,fill]],t.night?colors[2]:colors[0]);
    for(let j=1;j<points.length;j++){
      const [x,y]=points[j];
      if(y>points[j-1][1])f([points[j-1],[x,y],[x+7,fill],[x+1,fill]],t.night?'#17254535':colors[1]);
    }
  }
  function water(a,t,y,h,skyBlue,deep){
    const {r,w,fade}=a;
    fade(y,y+h,t.night?['#515381','#394673','#233c63','#20365b']:[skyBlue,deep]);
    for(let i=0;i<200;i++)r(n(i,h)%w,y+n(y,i)%h,1+i%9,1,i%3?'#fffcdb49':'#13528f40');
  }
  function wink(r,c,y,h,left=0,width=280){
    for(let i=0;i<32;i++){
      const k=c*.75+i*1.73,x=left+n(i,h)%width+Math.sin(k)*2;
      if(Math.cos(k)>.2)r(x,y+n(i,y)%h,1+i%5,1,foam);
    }
  }
  function gull(r,x,y,c){
    r(x-3,y,2,1,ink);r(x+2,y,2,1,ink);r(x-1,y+1,3,1,ink);
    const v=Math.round(Math.sin(c*6));
    r(x-5,y+v,2,1,ink);r(x+4,y+v,2,1,ink);
  }
  function brick(a,y,h,colors,tileW=14){
    const {r,w}=a;
    r(0,y,w,h,colors[0]);
    for(let v=y;v<y+h;v+=7){
      for(let x=v%2?-tileW/2:0;x<w;x+=tileW){
        const id=n(x,v);
        r(x,v,tileW-1,6,colors[1+id%(colors.length-1)]);
        r(x+1,v,tileW-3,1,'#fffbb635');
        if(id%5===0)r(x+3,v+2,3,1,'#74323226');
      }
    }
  }
  function rail(a,y,white=false){
    const {r,box,w}=a;
    const wood=white?'#e9c99e':'#9d4b35',sun=white?foam:honey;
    for(const b of [y-8,y-17])box(0,b,w,5,wood,umber,sun);
    for(let x=10;x<w;x+=26){
      box(x-3,y-19,7,20,wood,umber);r(x-2,y-18,2,17,sun);
      box(x-4,y-21,9,4,wood,umber,sun);
      r(x-1,y-15,2,2,ink);r(x-1,y-7,2,2,ink);
      r(x-3,y+1,8,2,shade);
    }
  }
  function grass(a,y,colors){
    const {r,e,w,h}=a;
    r(0,y,w,h-y,colors[0]);
    for(let i=0;i<(h-y)*5;i++){
      const x=n(i,y)%w,b=y+n(73,i)%(h-y);
      e(x,b,2+i%5,1+i%2,colors[1+i%2]);
      if(i%3===0){r(x,b,1,3,colors[3]);r(x-2,b+1,2,1,colors[3]);r(x+1,b+1,2,1,colors[4]);}
    }
  }
  function shrub(a,x,y,d,palette,flower){
    const {e,r}=a;
    e(x,y,d+2,3,shade);
    for(let i=-d;i<=d;i+=4){
      const b=y-Math.round(Math.sqrt(d*d-i*i)*.6)-n(i,x)%4;
      e(x+i,b+3,6,5,palette[0]);r(x+i-2,b+2,6,y-b,palette[0]);
      e(x+i-1,b,5,4,palette[1]);r(x+i-4,b-3,4,1,palette[2]);r(x+i-5,b-2,3,1,palette[2]);
      if(flower&&n(x,i)%3){r(x+i,b-2,3,3,flower);r(x+i,b-2,2,1,cream);}
    }
  }
  function palm(a,x,y,height,slope){
    if(y<=125&&window.FarmMaterials?.prop('tree',x,y,{w:28,h:height+25,label:'Palm'})===false)return;
    const {r,e,f,line}=a;
    e(x,y,14,3,shade);
    const v=y-height,u=x+slope;
    f([[x-5,y],[u-3,v],[u+3,v],[x+5,y]],umber);
    line(x-3,y-4,u-2,v,cedar,4);line(x-3,y-3,u-2,v,ochre,2);
    for(let k=3;k<height-5;k+=5)r(x-2+slope*k/height,y-k,5,2,walnut);
    for(const [side,len,high,fall] of [[1,19,5,18],[-1,15,4,16],[1,30,10,9],[-1,32,10,7],[1,26,18,-3],[-1,22,19,-8],[1,9,21,-18]]){
      for(let i=0;i<len;i++){
        const p=i/len,b=v+fall*p-high*4*p*(1-p),broad=Math.floor(Math.sin(Math.PI*p)*6)+1;
        r(u+i*side,b,1,broad+3,p<.3||i%4===2?fir:jade);
        r(u+i*side,b,1,1+Math.floor(p*2),p<.4?leaf:lime);
        if(i%4===1)r(u+i*side,b+broad,1,6-i%3,fir);
      }
    }
    for(const i of [-3,2,5]){e(u+i,v+3-i%2,3,4,walnut);r(u+i-2,v+1-i%2,2,2,ochre);}
  }
  function dusk(a,t,base){
    if(t.night)a.r(0,base,a.w,a.h-base,'#18205056');
  }
  function sail(a,x,y,h,color){
    const {r,f}=a;
    r(x,y-h,1,h,walnut);
    f([[x-1,y-h+2],[x-1,y-4],[x-h*.52,y-4]],cream);
    f([[x+2,y-h+6],[x+2,y-4],[x+h*.4,y-4]],color);
    r(x-10,y-3,21,2,ink);r(x-8,y-1,16,2,cedar);r(x-12,y+1,23,1,foam);
  }
  function sandiego(a,t){
    const {r,e,f,box,line}=a;
    sky(a,t,85,72);
    ridge(a,t,59,6,17,['#9fa4be','#7172a46a','#4a4979']);
    water(a,t,73,47,'#52bfcf','#2881a7');
    // Downtown towers at the north end of the bay.
    for(let x=133;x<280;x+=14){
      const h=12+n(x,5)%25,y=73-h;
      box(x+2,y-4,9,6,slate,ink,cream);box(x,y,14,h,'#476e94',slate,azure);
      for(let j=y+3;j<70;j+=4)for(let i=x+2;i<x+12;i+=4)
        r(i,j,2,2,t.night?(n(i,j)%3?honey:ink):'#add8df');
      r(x+2,75,9,2+h%7,shade);
    }
    // Coronado Bridge climbs across the water.
    for(let x=0;x<180;x++){
      const y=69-Math.round(14*Math.sin(x/56));
      if(x%24===0){
        f([[x-4,y],[x+5,y],[x+2,y+11],[x+2,78],[x-1,78],[x-1,y+11]],slate);
        r(x-1,y+4,1,73-y,cream);r(x-4,78,8,1,foam);
      }
      r(x,y,1,4,slate);r(x,y,1,1,cream);
    }
    sail(a,77,92,37,coral);sail(a,183,84,23,honey);
    brick(a,117,81,['#b5684a','#efa568','#f4ba7b','#e29a67']);
    rail(a,118,true);
    for(const [x,h,dx] of [[16,66,6],[43,75,-8],[267,85,-9]])palm(a,x,120,h,dx);
    // A life ring on the rail.
    e(141,107,12,12,ink);e(141,107,11,11,coral);
    r(139,96,5,22,foam);r(130,105,22,5,foam);
    e(141,107,7,7,walnut);e(141,107,6,6,azure);r(136,105,11,4,cream);
    grass(a,192,['#8bc251','#80b64c','#9dce51',leaf,lime]);
    for(let x=5;x<300;x+=27)shrub(a,x,211+n(x,4)%16,17,[fir,jade,lime],x%2?coral:honey);
    for(let x=-12;x<305;x+=32)shrub(a,x,248,19,[fir,leaf,lime],cream);
    palm(a,52,244,53,-9);palm(a,204,247,52,7);
    dusk(a,t,45);
    return {name:'San Diego Bay',look:{x:141,y:127,label:'Life ring',
      line:'Peek through the ring! A pelican folds its wings, dives for a fish and pops up on the other side of the sailboat.',
      night:'See the two little moons? One is in the sky. The other bobs on the waves under the bridge.'},
      animate(p,c){
        wink(p.rect,c,93,4);gull(p.rect,c*12%340-30,28+6*Math.sin(c*.6),c);
        gull(p.rect,c*12%340-45,23+6*Math.sin(c*.6),c+.8);
      }};
  }
  function santabarbara(a,t){
    const {r,e,f,line,box,stamp}=a;
    sky(a,t,108,68);
    ridge(a,t,50,6,16,['#a699b6','#6b77a258','#4a4979']);
    ridge(a,t,59,5,11,['#7487a1','#4677954a','#353d66']);
    water(a,t,63,56,'#55becf','#269da8');
    // The wharf piles are mirrored below the red-roofed bait shop.
    for(let x=-2;x<83;x+=10){
      r(x,83,3,17,walnut);line(x,84,x+10,98,cedar,2);r(x,100,2,6,shade);
    }
    box(-2,80,91,6,cedar,walnut,ochre);
    box(15,56,52,24,'#f2cb86',walnut,cream);
    for(let x=19;x<61;x+=9)box(x,61,7,14,t.night?honey:'#3185a0',walnut,foam);
    f([[9,58],[22,45],[61,45],[73,58]],walnut);
    for(let i=0;i<4;i++)box(21-i*3,46+i*3,40+i*6,4,coral,cedar,ochre);
    r(41,33,1,12,ink);f([[42,33],[53,36],[42,38]],cherry);
    sail(a,122,78,21,ochre);sail(a,193,89,39,coral);sail(a,243,76,24,cream);
    // Santa Barbara tiled promenade with alternating blue diamonds.
    brick(a,116,83,['#b47754','#ebaf71','#eba46c','#efb878']);
    for(const y of [120,180]){
      r(0,y,280,10,jade);r(0,y+1,280,8,cream);
      for(let x=0;x<280;x+=10)f([[x,y+1],[x+4,y+5],[x,y+9],[x-4,y+5]],'#1d7d94');
    }
    rail(a,119,true);
    for(const [x,h,dx] of [[15,69,3],[72,81,-9],[250,74,13],[277,59,-4]])palm(a,x,121,h,dx);
    // Brass telescope and tripod.
    line(145,104,138,120,ink,2);line(146,104,153,120,ink,2);line(146,104,146,122,walnut,2);
    line(136,103,155,96,ink,5);line(137,103,155,96,ochre,3);
    line(136,103,155,96,honey);box(154,95,5,8,azure);r(134,103,4,5,ink);
    grass(a,192,['#8bc251','#80b64c','#9dce51',leaf,lime]);
    for(let i=0;i<8;i++)shrub(a,i*38,211,18,[fir,jade,lime],i%3?'#fa5185':'#f0a645');
    for(let i=0;i<7;i++)stamp('fence',12+i*43,222);
    for(let x=-12;x<305;x+=27)shrub(a,x,246,19,[fir,leaf,lime],x%2?cherry:cream);
    palm(a,43,241,45,-9);palm(a,222,228,34,6);
    dusk(a,t,39);
    if(t.night)for(let x=19;x<61;x+=9)e(x+3,67,9,12,'#ffe8852b');
    return {name:'Cabrillo Boulevard',look:{x:146,y:127,label:'Brass telescope',
      line:'The lens is still warm. A pelican glides so close to the water that its reflection touches its belly.',
      night:'The little gold lights at the end of Stearns Wharf break into long ribbons in the water.'},
      animate(p,c){
        wink(p.rect,c,90,8,85,151);
        gull(p.rect,c*11%340-30,33+5*Math.sin(c*.6),c);gull(p.rect,c*11%340-48,30+4*Math.sin(c*.6),c+.6);
      }};
  }
  function ferry(a,t,x,y){
    const {rect:r,poly:f}=a;
    function box(u,v,w,h,col){r(u,v,w,h,fir);r(u+1,v+1,w-2,h-2,col);}
    f([[x-31,y-6],[x+32,y-6],[x+24,y],[x-24,y]],fir);
    r(x-31,y-7,63,2,cream);
    for(const i of [-1,1]){
      box(x+14*i-5,y-23,11,8,cream);r(x+14*i-4,y-21,8,3,t.night?honey:slate);
      r(x+14*i,y-29,1,6,ink);
      r(x+14*i-1,y-29,3,1,coral);
    }
    box(x-4,y-22,9,10,jade);r(x-4,y-20,9,2,foam);
    for(const v of [y-16,y-11]){
      box(x-22,v,45,6,foam);
      for(let i=-20;i<21;i+=4)r(x+i,v+2,2,2,t.night?honey:slate);
    }
    r(x-33,y,65,1,foam);
    r(x-7,y+2,19,1,'#dbf6ffff');
  }
  function wheel(a,t,x,y,h){
    const {line,e,r}=a;
    for(const u of [-1,1]){line(x,y,x+u*13,y+30,ink,4);line(x+1,y,x+1+u*13,y+30,foam,2);}
    for(let i=0;i<18;i++){
      const ang=i*Math.PI/9,point=b=>[x+h*Math.cos(b),y+h*Math.sin(b)];
      const [u,v]=point(ang);
      line(x,y,u,v,t.night?azure:cream);
      line(u,v,...point(ang+Math.PI/9),t.night?cream:slate,2);
      r(u-2,v,5,5,ink);r(u-1,v+1,3,2,t.night?honey:azure);
    }
    e(x,y,5,5,ink);e(x,y,4,4,cream);e(x,y,2,2,cherry);
  }
  function lamp(a,t,x,y){
    const {box,r,e}=a;
    e(x,y,11,3,shade);
    box(x-2,y-36,5,35,slate);r(x-1,y-31,1,26,'#84b1bb');
    box(x-4,y-7,9,7,slate,ink,azure);
    box(x-6,y-47,13,14,t.night?honey:cream);r(x,y-46,1,12,walnut);
    r(x-7,y-48,15,2,ink);r(x-4,y-50,9,2,ink);r(x-1,y-52,3,2,ink);
    if(t.night){e(x,y-40,18,17,'#ffea9e2d');e(x,y-40,11,10,'#fffbc051');}
  }
  function seattle(a,t){
    const {r,e,f,box,line}=a;
    sky(a,t,130,72);
    ridge(a,t,58,7,6,['#859db2','#76669f55','#414976']);
    ridge(a,t,66,4,2,['#4d8894','#214c6f40','#303d6a']);
    // An apron of low islands and a patch of sky to either side of the peak.
    f([[4,73],[68,45],[87,28],[99,28],[126,52],[171,73]],t.night?slate:'#8493b2');
    f([[42,57],[68,45],[87,28],[99,28],[126,52],[110,46],[116,56],[95,37],[90,47],[87,40],[67,54],[73,44]],t.night?'#b9b4cf':foam);
    water(a,t,71,51,'#5899ae','#387e91');
    for(let x=180;x<282;x+=7){r(x,74,3,16,ink);line(x-7,74,x,86,walnut,2);}
    box(181,74,101,5,cedar);r(179,74,101,2,cream);
    if(t.year>=2012)wheel(a,t,220,43,27);
    for(const x of [176,251]){
      box(x,52,33,23,coral,walnut,cream);
      f([[x-3,53],[x+18,43],[x+37,53]],fir);
      for(let i=0;i<3;i++)box(x+3+i*10,57,7,12,t.night?honey:azure,walnut,cream);
    }
    // A boardwalk of staggered fir planks with dark iron bolts.
    r(0,121,280,93,walnut);
    for(let x=-3;x<=281;x+=11){
      const split=134+n(x,1)%49;
      r(x,121,10,90,x%2?'#b78168':'#c99166');r(x+1,122,1,89,'#e6b982');
      r(x,split,10,1,walnut);
      for(const b of [127,split-2,split+2,194]){
        r(x+2,b,2,1,slate);r(x+7,b,2,1,slate);
      }
      for(let i=0;i<4;i++)r(x+3+n(i,x)%5,129+n(x,i)%53,1,4+i,'#7f433728');
    }
    for(let x=-8;x<280;x+=37){
      for(const dy of [0,6])for(let k=0;k<37;k++)r(x+k,104+dy+5*Math.sin(Math.PI*k/37),1,2,ink);
      box(x-4,99,9,24,cedar);box(x-5,98,11,5,ochre);r(x-3,104,2,16,ochre);
    }
    const ring=177;
    for(const [rad,color] of [[12,ink],[11,coral],[7,ink],[6,cedar]])e(ring,111,rad,rad,color);
    for(const i of [-1,1]){r(ring-2,109+9*i,5,5,foam);r(ring-2+9*i,109,5,5,foam);}
    for(const x of [28,65,237,268])shrub(a,x,122,13,[fir,jade,'#70b270'],x%2?'#7e7ed9':'#d670a6');
    water(a,t,199,48,'#327c8f','#245c75');
    rail(a,201);
    // Ropes, lobster buoys and the bows of two small fishing boats below.
    for(const x of [-20,165]){
      f([[x,227],[x+92,227],[x+74,245],[x+12,245]],fir);
      r(x+1,227,90,3,foam);r(x+8,236,74,2,coral);
      box(x+29,207,36,20,foam,ink,honey);
      box(x+26,205,42,4,jade);
      for(let i=0;i<4;i++)box(x+31+i*8,211,8,9,t.night?honey:slate,ink,azure);
      r(x+18,211,2,16,walnut);line(x+19,212,x+47,224,walnut);
      for(let i=0;i<3;i++){e(x+40+i*11,234,3,5,ink);e(x+40+i*11,234,2,3,i%2?cream:coral);}
    }
    dusk(a,t,47);
    lamp(a,t,58,126);lamp(a,t,237,126);
    return {name:'Elliott Bay',look:{x:ring,y:130,label:'Life ring',
      line:'You rest your elbows on the rail. For a second, the ferry and its reflection make one enormous wedding cake.',
      night:'A horn sounds low across the bay. A row of little square windows slides out from behind the pier.'},
      animate(p,c){
        wink(p.rect,c,88,10,76,148);
        // Keep the boat between the two lamps, in front of the distant pier.
        const x=150-40*Math.cos(c*.28);
        const y=94+Math.round(Math.sin(c*3)),dir=Math.sign(Math.sin(c*.28));
        if(dir){
          p.rect(x-31*dir-6,y+2,12,1,foam);
          p.rect(x-35*dir-5,y+1,10,1,cream);
        }
        ferry(p,t,Math.round(x),y);
        gull(p.rect,280-c*12%324,22+5*Math.sin(c*.8),c);
      }};
  }
  function spruce(a,x,y,h,snow){
    if(y>=112&&y<=125&&window.FarmMaterials?.prop('pine',x,y,{w:h/2,h})===false)return;
    const {r,e,f}=a;
    const mid=snow?'#617fa1':'#257358',sun=snow?'#cde0ed':'#89b249';
    e(x,y,Math.floor(h/4),3,shade);r(x-2,y-12,5,12,walnut);r(x-1,y-8,1,7,ochre);
    for(let i=3;i>=0;i--){
      const b=y-h+Math.floor(h*i*.18),bottom=b+Math.floor(h*.37),w=Math.floor(h*(.13+i*.045));
      f([[x,b],[x+w,bottom-2],[x+2,bottom+1],[x-w,bottom-2]],fir);
      f([[x,b],[x+3,bottom-3],[x-w+2,bottom-4]],mid);
      f([[x,b],[x-1,bottom-8],[x-w+2,bottom-4]],sun);
      if(snow)for(let z=-w+1;z<w;z+=4){
        const v=b+Math.floor(Math.abs(z)*.31*h/w);
        e(x+z,v+1,3,2,sun);e(x+z,v,3,2,foam);
      }
    }
  }
  function edmonton(a,t){
    const {r,e,line,box}=a;
    const snow=t.month>=10||t.month<3;
    sky(a,t,104,66);
    const woods=snow?['#7391a6','#60769743','#404975']:['#749d89','#3b766949','#344565'];
    ridge(a,t,44,6,12,woods);
    for(let x=154;x<258;x+=10){
      const y=13+n(x,4)%24;
      box(x,y,11,56-y,t.night?'#41436d':'#9293a6',slate);
      for(let b=y+3;b<48;b+=5)for(let u=x+2;u<x+10;u+=4)r(u,b,2,2,t.night&&n(u,b)%3?honey:azure);
    }
    ridge(a,t,53,4,7,woods);
    water(a,t,63,56,snow?'#75b9d1':'#3bafb1',snow?'#467da7':'#2d909a');
    // The steel lattice of the High Level Bridge crosses over a bend of ice.
    for(let x=2;x<280;x+=44){
      const base=74+n(x,3)%8;
      for(const i of [0,11]){line(x+i,51,x+i*2-6,base,ink,3);line(x+i,51,x+i*2-6,base,slate);}
      line(x,52,x+16,base,ink);line(x+11,52,x-6,base,ink);
      r(x-9,base,31,4,slate);r(x-8,base,28,1,snow?foam:ochre);r(x-6,base+4,25,3,shade);
    }
    for(let x=-3;x<280;x+=14){
      line(x,53,x+7,45,ink,2);line(x+7,45,x+14,53,ink,2);
    }
    box(0,42,280,5,walnut,ink,snow?foam:ochre);r(0,53,280,2,ink);
    for(let x=-5;x<280;x+=48){r(x,25,1,17,ink);r(x-3,25,7,1,ink);}
    r(0,26,280,1,slate);
    if(snow)for(let i=0;i<14;i++){
      const x=n(i,5)%280,y=87+n(i,8)%17;
      e(x,y,7+i%5,2,'#bedae3');e(x-1,y-1,7+i%5,2,foam);
    }
    grass(a,111,snow?['#d4e8f1','#dfeef3','#edf7f5','#a2c6df',foam]:
      ['#8cc553','#7fba4f','#97cd55',leaf,lime]);
    for(const x of [3,32,51,63,93,212,242,263,277])spruce(a,x,114+n(x,2)%9,30+n(x,4)%43,snow);
    rail(a,122,snow);
    // A pair of red chairs facing the river. A second set of footprints.
    for(const x of [113,152]){
      e(x+9,122,15,4,shade);
      for(let i=0;i<5;i++)box(x+i*4,107-Math.min(i,4-i),5,16,coral,walnut,snow?foam:honey);
      box(x-2,113,25,4,cherry);r(x-3,121,27,3,cherry);r(x+1,122,19,1,honey);
    }
    for(let x=0;x<280;x++){
      const b=153+Math.round(5*Math.sin(x*.035));
      r(x,b-19,1,39,snow?'#b1d2e5':'#b3864d');r(x,b-17,1,35,snow?'#c7deea':'#f4cf82');
      if(x%8===0)e(x,b+(x%16?5:1),3,1,shade);
    }
    for(let x=-7;x<297;x+=19){
      if(snow){e(x,201,24,13,'#c1e0ef');e(x,198,24,11,foam);}
      else shrub(a,x,205,17,[fir,leaf,lime],cream);
    }
    for(const x of [-5,21,49,91,186,209,236,274])spruce(a,x,239+n(x,10)%14,30+n(x,5)%36,snow);
    for(let i=0;i<7;i++){
      const x=127+i*7,y=227+Math.round(6*Math.sin(i*.55));
      e(x,y,2,1,shade);e(x-2,y+3,2,1,shade);
    }
    // A hare is hiding in the lee of the spruce.
    const coat=snow?foam:'#cf965a';
    e(117,226,9,3,shade);e(118,222,7,5,coat);e(112,218,4,4,coat);
    r(110,210,2,8,coat);r(114,209,2,7,coat);r(110,210,1,3,fir);r(114,209,1,3,fir);
    r(111,217,2,2,ink);e(125,220,2,2,foam);
    dusk(a,t,42);
    return {name:'High Level Bridge',look:{x:141,y:131,label:'Two red chairs',
      line:snow?'Someone cleared the snow off both seats. A little pair of footprints leads from one to the next and all the way into the spruce.':
        'You feel the rumble in the wooden armrest before you hear the little car on the bridge.',
      night:'The last windows across the river switch off one by one. For a moment the bridge is all stars.'},
      animate(p,c){
        const r=p.rect,x=Math.round((c*15+100)%332)-34;
        wink(r,c,84,10,105,80);
        if(!t.night){
          r(x+7,32,1,10,ink);r(x+7,28,9,1,ink);r(x+14,26,1,7,ink);
          r(x,30,28,12,ink);r(x+1,31,26,9,cherry);r(x-1,30,30,2,honey);
          for(let j=2;j<27;j+=5)r(x+j,33,4,4,cream);
          r(x,38,28,1,honey);r(x+26,38,2,2,foam);
        }

      }};
  }
  // The cars have staircase floors but level windows.
  function incline(r,t,x,y){
    for(let i=0;i<4;i++){
      const u=x+i*7,v=y+i*4;
      r(u,v-16,8,15,ink);r(u+1,v-15,7,13,'#e8702f');r(u+1,v-13,6,8,walnut);
      r(u+2,v-12,4,6,t.night?honey:'#95d4da');r(u+1,v-4,7,1,honey);
      r(u-1,v-16,10,2,cherry);r(u-2,v-17,11,1,cream);
      r(u,v-2,4,3,ink);
    }
    r(x+28,y-4,5,15,coral);r(x+29,y-2,3,7,slate);r(x+29,y+7,3,2,honey);
  }
  function losangeles(a,t){
    const {r,e,box,line,f,text}=a;
    sky(a,t,174,80,true);
    // Bunker Hill from below, backed by the sunset-colored office towers.
    for(const [x,y,w] of [[5,39,20],[24,18,22],[51,28,28],[84,44,24],[105,13,30],[136,54,18],[156,67,17],[169,53,28],[200,31,23],[220,9,23],[243,25,25],[264,47,20]]){
      const wall=t.night?'#353464':'#a47e97';
      box(x,y,w,116-y,wall,slate,'#debaad');
      r(x+2,y-3,w-6,4,wall);r(x+7,y-6,2,6,slate);r(x+w-5,y,5,110-y,slate);
      for(let b=y+4;b<112;b+=6)for(let u=x+2;u<x+w-5;u+=4)
        r(u,b,2,3,t.night?n(u,b)%3?'#5e5376':honey:n(u,b)%3?'#ecc1b5':'#deb29f');
    }
    f([[0,49],[78,49],[192,116],[280,93],[280,125],[0,125]],fir);
    for(let i=0;i<50;i++){
      const x=i*6,y=Math.min(113,Math.max(52,Math.round(x*.57)))+n(i,4)%9;
      e(x,y,10,10,jade);e(x-2,y-3,8,7,leaf);e(x-3,y-6,6,2,lime);
    }
    // Arcade, wooden trestles and two tracks running up to the hilltop station.
    brick(a,119,79,['#c98575','#fcc38c','#ecae86','#fab884'],22);
    box(0,59,54,61,'#ed9d6a',walnut,cream);
    for(let x=0;x<47;x+=18){e(x+8,75,7,9,walnut);r(x+1,73,14,44,walnut);r(x+2,75,10,40,umber);}
    for(let x=58;x<151;x+=15){
      const y=Math.round(x*.56+35);
      r(x,y,4,120-y,ink);r(x+1,y,1,120-y,ochre);
      line(x,y,Math.min(157,x+15),118,cedar,3);line(x,118,x+15,y+7,walnut,2);
    }
    for(const [off,d] of [[15,slate],[13,ink],[11,ochre],[8,ink],[5,walnut],[3,honey],[1,ink],[0,ochre]])
      line(52,47+off,174,116+off,d,3);
    box(11,30,56,27,coral,walnut,cream);box(7,25,63,7,cherry,walnut,honey);
    for(let x=15;x<65;x+=10)box(x,35,8,17,t.night?honey:azure,walnut,cream);
    box(7,53,63,5,clay,walnut,cream);
    for(let i=0;i<8;i++)box(113+i*6,100+i*3,9,5,'#f1c184',walnut,cream);
    line(112,94,157,117,ink,2);
    // Station arch, cream spandrel and old-fashioned ticket window.
    for(const x of [162,224]){
      box(x,74,13,49,coral,walnut,honey);box(x-2,103,17,18,clay,walnut,cream);
      box(x+3,77,7,26,cherry,walnut,honey);box(x-2,70,17,7,ochre,walnut,cream);
      e(x+6,67,4,4,walnut);e(x+6,66,3,3,honey);
    }
    for(let i=-33;i<=33;i++){
      const v=62+Math.round(i*i*.011);
      r(199+i,v,1,16,walnut);r(199+i,v+1,1,13,coral);r(199+i,v+1,1,2,cream);
    }
    box(166,67,67,12,cherry,walnut,cream);text(199,71,'ANGELS FLIGHT');
    box(191,92,30,29,clay,walnut,honey);box(187,88,38,7,cherry,walnut,honey);
    box(195,98,20,13,walnut);box(197,99,16,9,t.night?honey:azure);
    for(let x=199;x<=212;x+=4)r(x,99,1,9,walnut);
    box(192,110,28,4,cream,walnut);box(191,117,30,5,cherry);
    palm(a,16,119,57,12);palm(a,252,118,81,6);
    for(const x of [5,32,58,97,232,265])shrub(a,x,122,11,[fir,jade,lime],'#f95f98');
    for(const y of [126,176]){
      r(0,y,280,5,walnut);r(0,y+1,280,3,honey);
      for(let x=0;x<280;x+=10)r(x,y+1,5,3,cherry);
    }
    r(0,186,280,61,'#66617c');r(0,186,280,3,cream);r(0,189,280,3,walnut);
    for(let x=0;x<280;x+=24)if(x<63||x>163)r(x,207,16,2,cream);
    for(let x=82;x<164;x+=13)r(x,191,8,48,'#ffdcac9f');
    r(0,227,280,20,ochre);r(0,227,280,3,honey);
    for(let i=0;i<9;i++)shrub(a,i*33,249,22,[fir,jade,lime],'#fd6893');
    for(const x of [9,48,208,263])shrub(a,x,232,15,[fir,jade,lime],cream);
    dusk(a,t,49);
    lamp(a,t,76,128);lamp(a,t,266,122);
    return {name:'Bunker Hill',look:{x:203,y:130,label:'Angels Flight',
      line:'One car goes up. One car comes down. Right in the middle two children at opposite windows wave at exactly the same time.',
      night:'Little gold squares climb the hill. Halfway up they pass another set coming down.'},
      animate(p,c){
        const trip=Math.round(31+31*Math.sin(c*.52));
        for(const [i,k] of [[trip,0],[62-trip,10]])incline(p.rect,t,65+i,54+Math.round(i*.565)+k);
        // Just a glimpse of a convertible below the arcade.
        const r=p.rect,x=Math.round((c*34+32)%416)-76;
        r(x+4,217,51,3,shade);r(x+7,204,30,9,ink);
        r(x+21,200,5,6,walnut);r(x+21,198,6,4,ink);
        for(let i=0;i<9;i++)r(x+34-i,207-i,3,1,azure);
        for(const u of [x+12,x+43]){p.ellipse(u,214,5,5,ink);p.ellipse(u,214,2,2,foam);}
        r(x,205,55,9,cherry);r(x+1,205,53,2,coral);r(x+2,210,52,1,cream);
        r(x+20,208,7,1,ink);r(x+52,208,4,4,honey);r(x,207,3,4,coral);
      }};
  }
  function citrus(a,x,y){
    if(y<=125&&window.FarmMaterials?.prop('tree',x,y,{w:44,h:48,material:'orange'})===false)return;
    const {r,e,line}=a;
    e(x,y,18,4,shade);r(x-4,y-23,8,23,walnut);r(x-2,y-18,2,16,clay);
    for(const i of [-1,1])line(x,y-9,x+12*i,y-29,walnut,3);
    for(const [u,v] of [[0,-37],[-11,-32],[12,-29],[-15,-23],[0,-23],[13,-20],[-5,-17]]){
      e(x+u,y+v,11,9,fir);e(x+u-1,y+v-2,10,8,jade);e(x+u-3,y+v-4,7,5,leaf);
      for(let j=0;j<5;j++)r(x+u-7+n(u,j)%11,y+v-8+n(j,v)%6,3,1,lime);
      const m=x+u-4+n(x,v)%6,b=y+v-3+n(x,u)%5;
      e(m,b,3,3,cedar);e(m,b-1,3,3,'#ff901d');r(m-2,b-3,3,2,honey);r(m-1,b-4,1,1,cream);
    }
  }
  function escondido(a,t){
    const {r,e,f,box,text,stamp}=a;
    sky(a,t,89,65);
    ridge(a,t,47,10,8,['#bd8e89','#6d547c4f','#5b4d7c']);
    ridge(a,t,57,8,13,['#d4a25e','#986e654e','#534467']);
    ridge(a,t,69,6,7,['#919c56','#5a744655','#3a4958']);
    r(0,78,280,51,'#c4bb56');
    for(let j=0;j<4;j++)for(let x=-12+j%2*8;x<287;x+=15){
      const y=70+j*10+n(x,j)%5;
      e(x,y,10,7,'#2d7051');e(x-2,y-2,8,5,'#62993b');e(x-3,y-5,6,2,'#acd04c');
      for(let k=0;k<3;k++)r(x-5+n(x,k)%10,y-k*2,2,2,honey);
    }
    // Adobe farmhouse, tapered bell tower and barrel tiles.
    box(186,51,60,37,'#e0ac66',walnut,cream);box(199,29,20,34,'#edc389',walnut,cream);
    e(209,37,6,7,walnut);r(203,36,13,11,walnut);e(209,38,3,5,honey);r(205,41,9,2,ochre);
    f([[194,30],[209,16],[224,30]],walnut);f([[196,29],[209,19],[222,29]],coral);
    box(206,19,6,3,clay);r(208,14,2,6,walnut);
    for(let i=0;i<4;i++){
      const x=194-i*4,w=43+i*8;
      r(x,48+i*3,w,4,walnut);r(x+1,48+i*3,w-2,3,coral);
      for(let j=0;j<w-4;j+=6)r(x+j+2,48+i*3,3,1,ochre);
    }
    for(let x=191;x<245;x+=14)box(x,65,9,14,t.night?honey:jade,walnut,cream);
    grass(a,106,['#9abd4a','#91b349','#aed154',leaf,lime]);
    for(let x=-3;x<285;x++){
      const b=153+Math.round(7*Math.sin(x*.036));
      r(x,b-22-n(x,3)%3,1,47,'#b68944');r(x,b-21,1,43,'#f1bc71');r(x,b-17,1,35,'#fed589');
      if(x%2)r(x,b+n(4,x)%32-15,1+x%4,1,x%3?'#eeb366':cream);
    }
    rail(a,117);
    for(const x of [3,46,86,201,247,281])citrus(a,x,118+n(x,1)%6);
    // Honor stand. Sun-faded awning, wooden trays, coin jar.
    for(const x of [112,165])box(x,87,5,33,clay,walnut,cream);
    box(109,103,63,19,clay,walnut,cream);
    for(let x=109;x<170;x+=7){r(x,105,2,16,walnut);r(x+2,110,2,8,ochre);}
    for(let i=0;i<9;i++){
      const x=105+i*8,color=i%2?coral:cream;
      r(x,79,8,9,color);e(x+4,88,4,3,walnut);e(x+4,87,4,3,color);
    }
    box(104,76,75,5,clay,walnut,honey);box(117,66,48,14,jade,walnut,honey);text(141,71,'ORANGES');
    box(153,94,8,10,azure,walnut,cream);r(154,99,6,3,honey);r(152,93,10,2,walnut);
    for(let x=118;x<151;x+=6){e(x,101,3,3,cedar);e(x,100,3,3,'#fa9515');r(x-2,98,3,1,honey);}
    box(107,103,68,5,cedar,walnut,cream);stamp('bin',106,124,1);stamp('bin',172,124,1);
    for(let i=0;i<6;i++){stamp('fence',22+i*46,203);a.flowers(5+i*46,206,8);}
    for(let i=0;i<8;i++)citrus(a,5+i*41,238+n(i,8)%8);
    for(let x=1;x<300;x+=24)shrub(a,x,248,14,[fir,jade,lime],'#c98dec');
    dusk(a,t,49);
    if(t.night){r(206,66,7,12,honey);e(209,71,10,10,'#ffc66042');}
    return {name:'The orange groves',look:{x:141,y:127,label:'Roadside stand',
      line:'There’s nobody here. Just a jar of coins and a note on the last bag. “The little ones are sweeter.”',
      night:'The air is cool in the spaces between trees. There’s a single light on in the kitchen up the hill.'},
      animate(p,c){
        const r=p.rect;
        if(t.night){
          for(let i=0;i<9;i++)if(Math.sin(i+c*2)>.25)r(20+i*29+Math.cos(c+i)*4,99+i%4*7+Math.sin(c+i)*3,2,2,honey);
        }else for(let i=0;i<3;i++){
          const x=48+89*i+Math.sin(c*.8+i)*27,y=109+Math.cos(c*1.5+i)*11;
          const wing=1+Math.round(1+Math.sin(c*14));
          r(x-wing,y-1,wing,3,cream);r(x+1,y-1,wing,3,honey);r(x,y,1,3,walnut);
        }
      }};
  }
  // Six short approaches to the family streets. Each town borrows the
  // top of its own arrival scene for the skyline over the crossroads.
  const views={
    saltlake:['Wasatch Range','Snow still fills the creases in the mountains. Down here the pavement is warm enough to sit on.'],
    pasadena:['Colorado Street Bridge','A car crosses the Arroyo. From down here all I see is a little flash of sun moving along the rail.'],
    woodstock:['Shenandoah Valley','The last bell rings. A second later, somewhere over the roofs, I hear it again.'],
    rockyriver:['Lake Erie','The river opens out into the lake. A sailboat drifts past the end of the breakwater.'],
    chapel:['The Old Well','Someone ahead of me leans in for a drink. A whole line of people waits under the trees.'],
    greenville:['Tar River','The greenway follows the bend in the river. Every now and then a bicycle bell gives me a second to step aside.']
  };
  function approach(id,a,t){
    const {r,f,e,box,line}=a,[name,copy]=views[id],west=id==='saltlake'||id==='pasadena',
      river=id==='rockyriver'||id==='greenville',snow=id==='saltlake'&&(t.month<3||t.month>9);
    sky(a,t,id==='saltlake'?214:90,100,id==='woodstock'||id==='pasadena');
    if(west){
      for(const [x,y,w] of [[16,21,81],[69,34,46],[164,11,78],[239,23,67],[115,39,73]]){
        f([[x-w,88],[x,y],[x+w,88]],t.night?ink:slate);
        f([[x-w,88],[x,y],[x-4,60],[x+19,88]],t.night?'#414476':'#8d8cac');
        if(snow||id==='saltlake')f([[x-.35*w,y+(88-y)*.35],[x,y],[x+w*.33,y+(88-y)*.33],[x+7,y+11],[x+2,y+19],[x-4,y+12]],foam);
      }
    }
    ridge(a,t,62,west?6:10,id.length,['#617e93','#3d62808a','#413e70']);
    ridge(a,t,71,6,id.charCodeAt(1),['#35706d','#255654','#1f334e']);
    grass(a,78,[snow?'#c3d8e2':'#71a851',snow?'#d8e5ed':'#91bc59',snow?foam:'#689445',snow?'#a8bfca':jade,snow?foam:lime]);
    if(river){
      water(a,t,75,44,'#54bed3',id==='rockyriver'?'#3179a1':'#267a78');
      if(id==='rockyriver'){
        sail(a,111,101,49,coral);sail(a,184,85,26,honey);
        for(let x=192;x<280;x+=6)e(x,93,6,2+n(x,11)%3,slate);
      }else{
        for(let x=0;x<280;x+=7)shrub(a,x,77,8+n(x,15)%7,[fir,jade,lime]);
        for(const x of [9,67,126,186,242]){
          box(x,57,10,33,walnut,ink,ochre);r(x,58,3,29,cedar);r(x-3,90,16,1,foam);
        }
        box(0,52,280,8,slate,ink,cream);
        for(let x=0;x<280;x+=5)r(x,46,2,7,slate);
        r(0,45,280,2,ink);
      }
    }else if(id==='saltlake'){
      for(let x=0;x<280;x+=17){
        const y=43+n(x,6)%30;
        box(x,y,18,86-y,x%3?'#b48476':slate,ink,cream);
        for(let j=y+5;j<82;j+=6)for(let i=x+3;i<x+15;i+=5)r(i,j,3,4,t.night?honey:fir);
      }
      for(const x of [111,123,183,194,271])spruce(a,x,112,54+n(x,4)%28,snow);
    }else if(id==='pasadena'){
      for(const x of [4,80,156,232]){
        box(x,38,12,60,'#d89460',umber,cream);r(x+1,39,3,55,'#ffde9e');
        for(let i=0;i<=65;i++){
          const y=47+Math.floor(33*((i-32)/32)**2);
          if(i%10===0)r(x+11+i,37,3,y-36,cream);
          r(x+11+i,y,1,6,walnut);r(x+11+i,y-1,1,5,'#ffc47a');
        }
        for(let i=0;i<76;i+=5)r(x+i,26,2,8,slate);
      }
      r(0,26,280,2,walnut);box(0,33,280,8,ochre,walnut,cream);
      palm(a,93,111,77,-12);palm(a,252,117,87,8);
    }else if(id==='woodstock'){
      for(const x of [4,51,98,145,192,239]){
        const y=55+n(x,28)%17;
        f([[x-2,y],[x+22,y-17],[x+47,y]],slate);
        box(x,y,45,103-y,x%2?'#e6b976':'#ae583c',walnut,cream);
        for(const i of [4,17,30])box(x+i,y+6,9,14,t.night?honey:fir,ink,cream);
        box(x+16,82,12,21,cedar,ink,honey);
      }
      box(148,33,38,70,cream,walnut,foam);box(156,20,22,25,cream,walnut,foam);
      f([[152,20],[167,3],[182,20]],slate);e(167,32,8,8,walnut);e(167,32,6,6,foam);
      r(166,27,2,6,ink);r(167,32,5,1,ink);
      for(let x=152;x<186;x+=9)r(x,53,3,50,cedar);
    }else{
      for(let x=4;x<=280;x+=30)spruce(a,x,94,36+n(x,5)%36,false);
      for(let k=0;k<4;k++)box(105+k*4,103-4*k,93-k*8,5,'#cb8260',walnut,cream);
      for(const x of [118,128,170,180])box(x,48,7,44,foam,slate,cream);
      a.d.save();a.d.beginPath();a.d.rect(105,12,94,35);a.d.clip();
      e(151,46,41,28,ink);e(151,46,39,26,'#5d9fc0');e(145,40,27,19,azure);
      a.d.restore();
      box(106,44,91,10,foam,slate,cream);
      r(150,10,3,10,slate);e(151,10,3,3,honey);
      box(144,72,15,21,'#7e9b94',ink,cream);box(138,70,27,6,'#769aa6',ink,foam);
    }
    if(river)rail(a,119,true);
    else for(const x of [7,79,95,211,254,274])shrub(a,x,116,15,[fir,jade,lime],id==='pasadena'?coral:cream);
    lamp(a,t,220,122);
    brick(a,122,67,id==='chapel'?['#885044','#c67657','#bb6247','#d38562']:['#a36b4e','#eaad6d','#f7c378','#eab375']);
    for(const y of [120,188]){r(0,y,280,4,walnut);r(0,y,280,2,cream);}
    for(let x=0;x<280;x+=19)shrub(a,x,228+n(x,11)%20,19,[fir,jade,lime],x%3?cream:coral);
    dusk(a,t,50);
    return {name,look:{x:151,y:127,label:name,line:copy},animate({rect},c){
      if(river)wink(rect,c,77,25);
      if(id==='rockyriver')gull(rect,115+15*Math.sin(.5*c),30+Math.sin(2*c),c);
      if(id==='pasadena')rect((18*c)%300-12,25,6,2,foam);
    }};
  }
  function lajolla(a,t){
    const {r}=a;
    sky(a,t,103,78);
    ridge(a,t,63,7,21,['#899eb3','#757e946a','#414468']);
    for(let x=0;x<280;x+=18){
      const h=9+n(x,7)%17;
      a.box(x,82-h,19,h,'#52778f',slate,'#b5dae2');
      for(let v=85-h;v<80;v+=5)r(x+2,v,14,2,t.night?honey:'#91c6d5');
    }
    FarmLaJollaArt.temple(a,181,82,.57);
    ridge(a,t,81,4,18,['#487955','#143c3f55','#233553']);
    water(a,t,88,37,'#56bed0','#277998');
    sail(a,82,108,22,honey);
    brick(a,120,76,['#b76b45','#e8a364','#edb476','#e29961']);
    rail(a,120,true);
    for(const [x,h,dx] of [[9,59,7],[259,70,-7],[276,53,-4]])palm(a,x,121,h,dx);
    grass(a,193,['#92bd53','#79a74a','#adcc54',leaf,lime]);
    for(let x=-3;x<300;x+=23)shrub(a,x,221+n(x,9)%15,20,[fir,jade,lime],x%2?coral:honey);
    for(let x=-8;x<290;x+=30)shrub(a,x,251,19,[fir,leaf,lime],cream);
    // The west-facing bench frames the spires across the lagoon.
    if(window.FarmMaterials?.prop('bench',141,127,{w:39,h:20})!==false){
      for(const x of [127,154])r(x,112,3,15,ink);
      for(const y of [107,112,120])a.box(122,y,39,5,cedar,ink,ochre);
    }
    dusk(a,t,88);
    return {name:'Across the lagoon',look:{x:141,y:132,label:'The white spires',
      line:'A strip of fog erases the bottom of the temple. For a minute the whole thing hangs in the air.',
      night:'A car passes. For a second there are two temples. One on the hill and one in the glass.'},
      animate(p,time){
        wink(p.rect,time,92,15,0,278);
        if(!t.night)gull(p.rect,Math.floor(time*11)%300-10,34+Math.round(3*Math.sin(time)),time);
      }};
  }
  return {carlsbad:(a,t)=>FarmCarlsbad.walk(a,t),lajolla,santabarbara,losangeles,escondido,sandiego,seattle,edmonton,
    ...Object.fromEntries(Object.keys(views).map(id=>[id,(a,t)=>approach(id,a,t)]))};
})();
