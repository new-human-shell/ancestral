/* Three papers, ten little cutout sets. No user words are ever painted
   into the town. The only cameos are the visitor and object in the proof. */
'use strict';
window.FarmFootstepsArt=(()=>{
  const ink='#34243a',grape='#73516c',berry='#983852',red='#dc5541',petal='#ff9982',
    rust='#9c513d',wood='#703b38',tan='#d18958',gold='#ffbd56',lemon='#ffe58d',ivory='#fff5ce',
    teal='#305670',sea='#31818b',foam='#85c7b2',slate='#5b6b8e',pine='#235357',leaf='#398362',lime='#95c95d';
  // Cover, ribbon, highlight, sky gradient, far hills, near hills.
  const papers=[
    [berry,red,petal,['#776095','#be7894','#fa9280','#ffbb7b','#ffe393'],'#b17286','#725b77'],
    ['#224868',sea,foam,['#4995b8','#74bece','#95d9ce','#ffdd9d','#ffd392'],'#729998','#546f83'],
    ['#413675','#8564b6','#c6a6ec',['#22244c','#383465','#51487a','#806197','#d2949b'],'#6a538a','#3c3e73']
  ];
  const brush=c=>FarmPlacesArt.kit(c),noise=(u,v)=>FarmArt.noise(u,v);
  function paper(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  function starlet(a,x,y,t=0,filled=true){
    const {e,r,f,line}=a,[base,col,lit]=papers[t];
    const shape=(x,y,c)=>f([[x-7,y-2],[x-2,y-3],[x,y-8],[x+2,y-3],[x+7,y-2],[x+4,y+1],[x+5,y+6],[x,y+4],[x-5,y+6],[x-4,y+1]],c);
    e(x,y,9,8,'#fff2c11a');
    for(const [u,v] of [[-1,0],[1,0],[0,-1],[0,1],[0,2]])shape(x+u,y+v,ink);
    shape(x,y,filled?lemon:lit);
    f([[x,y-8],[x,y],[x-7,y-2],[x-2,y-3]],ivory);
    f([[x,y],[x+5,y+6],[x,y+4],[x-5,y+6]],filled?gold:col);
    f([[x,y],[x+4,y+1],[x+5,y+6]],filled?tan:base);
    line(x,y,x+6,y-2,ivory);r(x-1,y-1,2,2,ivory);
  }
  function star(d,x,y,t,prop,clock,traced){
    const a=brush(d.canvas),{e,r,line}=a;
    e(x,y,11,3,'#23193866');e(x,y-12,16,14,'#ffe79239');
    if(prop){
      d.save();d.translate(x-3,y-1);d.scale(.75,.75);
      FarmAtlasArt.object(a,prop,0,0);d.restore();
    }
    const u=x+(prop?7:0),v=y-(prop?21:14);
    const [base,col,lit]=papers[t];
    line(u,v+3,u-3,v+13,base,3);line(u,v+3,u-3,v+13,col);
    line(u,v+3,u+4,v+10,base,3);line(u,v+3,u+4,v+10,lit);
    if(traced){line(u,v+6,u-8,v+8,col,2);r(u-1,v+5,4,3,ivory);}
    starlet(a,u,v,t,!traced);
    if(!traced){
      const x=u-8+Math.floor(clock*3)%3*9,y=v-9-Math.floor(clock*4)%4;
      r(x-1,y,3,1,ivory);r(x,y-1,1,3,ivory);
    }
  }
  function roof(a,x,y,w,h,t){
    const {r,f,box,line}=a,[base,col,lit]=papers[t];
    box(x,y,w,h,tan,wood,lemon);r(x+w-5,y,4,h-1,rust);r(x+w-8,y-10,3,7,wood);
    f([[x-3,y+1],[x+3,y-7],[x+w-5,y-7],[x+w+2,y+1]],ink);
    f([[x-2,y],[x+4,y-6],[x+w-6,y-6],[x+w,y]],base);
    line(x+4,y-6,x+w-6,y-6,lit);
    for(let i=4;i<w-6;i+=4)line(x+i,y-5,x+i-3,y,col);
    for(let i=3;i<w-4;i+=6){r(x+i-1,y+2,5,6,wood);r(x+i,y+3,3,3,lemon);}
  }
  function map(c,list,t){
    const a=brush(c),{r,w,h,line,f,e}=a,[base,col,lit]=papers[t];
    r(0,0,w,h,base);
    for(let y=1;y<h;y+=6){r(0,y,w,1,'#120c2638');r(0,y+1,w,1,'#fff6d31f');}
    for(let x=0;x<w;x+=13)r(x,0,2,h,'#fcb17212');
    for(let i=0;i<4;i++){
      const x=12+i*40,y=i%2?6:10,u=x+40,v=i%2?10:6;
      f([[x+1,y+4],[u+1,v+4],[u+1,v+h-13],[x+1,y+h-13]],'#180c3159');
      f([[x,y],[u,v],[u,v+h-16],[x,y+h-16]],i%2?'#f6d295':'#fbe7ad');
      line(x,y,u,v,ivory);line(x,y+1,x,y+h-17,i%2?'#dbb588':'#ffeeb8');
    }
    for(let i=0;i<12;i++){
      const x=19+(i*27)%148,y=15+(i*19)%(h-34);
      r(x-3,y,6,5,'#bf8a683d');r(x+5,y,3,5,'#925b4d33');r(x-3,y+7,10,3,'#b7735436');
    }
    for(let x=12;x<172;x++){
      const y=h-23+Math.sin(x*.07)*3-Math.abs(x-90)*.092;
      r(x,y,1,7,foam);if(!(x%7))r(x,y+2,3,1,ivory);if(!(x%2))r(x,y+7,1,1,sea);
    }
    for(let i=0;i<5;i++){
      const x=33+28*i,y=(i%2?16:h-22)+(i%3)*2;
      if(i%2)roof(a,x,y,12,9,t);
      else{e(x,y-3,6,5,pine);e(x-2,y-5,5,4,leaf);r(x,y-2,2,8,wood);}
    }
    const spots=list.length||5,path=[];
    for(let j=0;j<spots;j++){
      const x=spots===1?w/2:24+Math.round(136*j/(spots-1));
      path.push([x,h*.48+(j%2?-1:1)*(h-38)*.31]);
    }
    for(let j=1;j<spots;j++){
      const [x,y]=path[j-1],[u,v]=path[j];
      for(let k=0;k<2;k++){
        const n=Math.round(Math.hypot(u-x,v-y));
        for(let l=0;l<n;l++)if(!k||l%5<3){
          const progress=l/n;
          r(x-1+(u-x)*progress,y-1+(v-y)*(.5-.5*Math.cos(progress*Math.PI)),2-k,2-k,k?col:base);
        }
      }
    }
    const next=list.findIndex(p=>!p.at);
    path.forEach(([x,y],j)=>{
      if(j===next||!list.length&&j===spots-1)starlet(a,x,y,t);
      else{e(x,y,5,5,base);e(x,y-1,4,4,ivory);e(x,y-1,3,3,list[j]?.at?gold:col);r(x-1,y-3,2,1,ivory);}
    });
    line(5,15,22,3,tan,4);line(5,15,22,3,lemon,2);
    line(161,h-4,178,h-16,tan,4);line(161,h-4,178,h-16,lemon,2);
  }
  function sky(a,t){
    const {r,e,f,fade,w,h}=a,[,,,sky,far,near]=papers[t],y=h-20;
    fade(0,y,sky);
    const x=144;
    if(t===2)for(let i=0;i<50;i++)r(noise(i,2)%w,noise(i,3)%(h-22),1,1,ivory);
    for(let j=4;j>0;j--)e(x,22,10+j*5,10+j*4,'#ffe3910c');
    e(x,22,10,10,ivory);if(t===2)e(x-4,19,9,9,sky[1]);
    for(let i=0;i<5;i++){
      const u=i*41-4,v=12+((i*11)%13);
      e(u,v,17,1,'#ffe4c790');e(u+6,v-2,9,2,'#fff7d670');
    }
    for(let i=0;i<2;i++)for(let x=-10;x<w+50;x+=26){
      const v=y-13+i*7-noise(x,i)%18;
      f([[x-36,y],[x,v],[x+52,y]],i?near:far);
    }
    r(0,y-5,w,8,teal);
    for(let i=0;i<46;i++)r(i*4,y-4+noise(i,8)%5,5,1,i%3?sea:foam);
  }
  function tree(a,x,y,auburn=false){
    const {line,e,r}=a,[deep,mid,top]=auburn?[wood,rust,tan]:[pine,leaf,lime];
    r(x-2,y-26,5,28,wood);r(x-1,y-23,2,22,rust);
    line(x,y-8,x-10,y-24,wood,2);line(x+1,y-16,x+9,y-28,wood,2);
    for(let j=0;j<12;j++){
      const u=x-11+noise(x,j)%24,v=y-21-noise(j,x)%17;
      e(u,v,9,7,deep);e(u-1,v-3,8,5,mid);e(u-4,v-6,4,2,top);
      r(u-2,v-4,2,2,auburn?gold:foam);
    }
  }
  function sprig(a,x,y,scale=1){
    const {line,e,r}=a;
    for(let j=0;j<5;j++){
      let v=j*3*scale;
      line(x,y,x+(j-2)*2,y-7-v,pine);
      e(x+(j%2?3:-4),y-4-v,4,2,j%2?leaf:lime);
    }
    r(x,y-20,2,3,gold);
  }
  function windows(a,x,y,n){
    const {r,box}=a;
    for(let i=0;i<n;i++){
      const u=x+12*i;
      box(u,y,10,15,gold,wood,ivory);
      r(u+1,y+9,8,5,tan);r(u+5,y,1,15,wood);r(u,y+6,10,1,wood);r(u-1,y+15,12,1,lemon);
    }
  }
  function books(a,x,y,t){
    const {box,r}=a,cols=[berry,slate,sea,tan,papers[t][2]];
    box(x,y,28,34,ink,wood,tan);
    for(let j=0;j<3;j++){
      for(let k=0;k<23;k+=3){
        const h=5+noise(j,k)%4,u=x+2+k,v=y+10+j*10;
        r(u,v-h,2,h,cols[noise(j,k)%5]);r(u,v-h+1,2,1,lemon);
      }
      r(x+1,y+10+j*10,26,2,rust);r(x,y+10+j*10,27,1,tan);
    }
  }
  function tile(a,idx,x,y,col){
    a.box(x,y,11,11,col,wood,lemon);a.text(x+5,y+3,'ABC'[idx],ivory);
  }
  function landmark(a,place,t,y){
    const {r,f,line,e,box,w,sign}=a,[base,col,lit]=papers[t];
    // The same level all along the bottom lets these stages join end to end.
    r(0,y,w,22,tan);r(0,y,w,2,lemon);
    for(let j=0;j<5;j++){
      r(0,y+4+j*4,w,1,rust);
      for(let u=9+17*(j%2);u<w;u+=34)r(u,y+1+j*4,1,3,rust);
    }
    switch(place){
      case 'town':
        for(let j=0;j<5;j++)roof(a,8+j*35,y-19-j%2*8,34,20+j%2*8,(t+j)%3);
        box(29,y-44,27,45,tan,wood,lemon);box(27,y-42,31,26,berry,wood);
        e(42,y-30,11,11,ink);e(42,y-30,9,9,ivory);line(42,y-30,42,y-38,berry);line(42,y-30,48,y-26,ink,2);
        f([[23,y-43],[42,y-59],[61,y-43]],ink);f([[27,y-45],[42,y-56],[57,y-45]],col);
        r(41,y-63,2,8,gold);e(42,y-64,2,2,lemon);
        tree(a,145,y);tree(a,162,y,true);
        for(let v=0;v<3;v++)box(125,y-12+4*v,39,5,tan,wood,lemon);
        break;
      case 'panera':case 'ihop':{
        const coffee=place==='panera',accent=coffee?leaf:teal;
        box(4,y-45,73,46,coffee?rust:sea,wood,tan);
        box(8,y-30,64,29,wood,ink,tan);windows(a,10,y-21,5);
        box(6,y-48,69,17,accent,ink,lit);a.text(40,y-43,coffee?'PANERA':'IHOP',ivory);
        for(let i=0;i<10;i++){
          const x=5+i*7;
          r(x,y-31,7,5,i%2?ivory:col);e(x+3,y-26,4,3,i%2?lemon:base);
        }
        tree(a,161,y,true);
        box(124,y-7,42,8,red,wood,petal);
        for(let j=0;j<2;j++)box(121+43*j,y-23,8,25,red,wood,petal);
        box(129,y-11,35,4,lemon,wood);
        if(coffee){
          e(145,y-15,10,4,rust);e(145,y-17,9,4,gold);
          for(let i=0;i<3;i++)line(140+4*i,y-19,138+4*i,y-16,ivory);
        }else{
          for(let i=0;i<3;i++){e(145,y-13-i*3,11,2,rust);e(145,y-14-i*3,11,2,gold);}
          r(140,y-21,8,2,ivory);
        }
        break;
      }
      case 'school':case 'annex':case 'stacks':{
        const preschool=place==='school',bookshelf=place==='stacks';
        box(7,y-42,73,43,preschool?tan:rust,wood,lemon);
        roof(a,10,y-40,67,16,t);windows(a,13,y-21,5);
        sign(43,y-39,preschool?'PRESCHOOL':bookshelf?'LIBRARY':'SCHOOL',teal);
        if(bookshelf){
          books(a,17,y-28,t);books(a,139,y-32,t);FarmAtlasArt.object(a,'lamp',147,y-33);
        }else if(preschool){
          tree(a,148,y);tile(a,0,139,y-11,red);tile(a,1,150,y-11,sea);tile(a,2,144,y-22,leaf);
        }else{
          tree(a,162,y);
          box(129,y-32,29,5,tan,ink,lemon);r(130,y-28,3,28,wood);r(155,y-28,3,28,wood);
          for(let i=0;i<2;i++){
            const x=132+i*12;
            r(x+3,y-30,2,6,ink);r(x,y-25,11,12,ink);r(x+1,y-24,9,10,i?gold:col);r(x+3,y-27,4,3,lemon);
            r(x+5,y-15,1,4,wood);
          }
        }
        break;
      }
      case 'loop-garden':{
        f([[14,y-32],[45,y-51],[79,y-32],[79,y],[14,y]],'#d6ffef80');
        line(12,y-31,45,y-51,pine,3);line(45,y-51,79,y-32,pine,3);
        for(let i=0;i<5;i++)r(13+i*16,y-31,2,31,pine);
        r(14,y-31,64,2,pine);r(14,y-14,64,2,pine);
        for(const x of [24,44,65,137,151,164]){
          sprig(a,x,y-8,x%3?1:1.7);box(x-6,y-11,12,12,red,wood,petal);
        }
        break;
      }
      case 'loop-quay':
        r(0,y-13,w,13,sea);
        for(let i=0;i<42;i++)r(noise(i,1)%w,y-11+i%10,9,1,i%2?foam:teal);
        r(39,y-46,2,40,wood);line(40,y-45,67,y-8,wood);
        f([[37,y-43],[37,y-12],[9,y-12]],ivory);f([[44,y-35],[44,y-12],[61,y-12]],col);
        f([[6,y-9],[71,y-9],[59,y-2],[17,y-2]],ink);r(10,y-8,57,2,tan);
        for(const x of [117,144,171])box(x-3,y-11,7,16,rust,wood,lemon);
        for(let i=0;i<54;i++)r(i+117,y-8+4*Math.abs(Math.sin(Math.PI*i/27)),1,2,lemon);
        f([[140,y-40],[148,y-32],[139,y-19],[131,y-34]],ink);r(138,y-34,2,5,red);line(139,y-20,151,y-13,col);
        break;
      default:{
        const garden=place==='neighbor-street';
        roof(a,99,y-28,61,29,t);tree(a,28,y,true);tree(a,53,y,!garden);
        if(garden)tree(a,160,y);
        for(let i=0;i<18;i++){
          if(i>6&&i<12)continue;
          const x=i*10;
          r(x,y-16,5,17,lemon);r(x+4,y-16,1,17,tan);r(x,y-12,10,3,ivory);
          if(i%2===1)sprig(a,x+2,y-1);
          if(garden)e(x+4,y-12,3,3,i%2?red:gold);
        }
        break;
      }
    }
  }
  function cameo(a,p,q,t,due,y){
    const {d,e}=a,person=q&&p.name&&due,object=q&&p.item;
    const x=object?105:92;
    if(person){
      const data=FarmFootsteps.sprite(q);
      const frame=data.pet?PetArt.frame({id:'atlas-'+q.kind,pet:data.pet},'down',0):
        FarmSprites.create(data.appearance,0,data.age,false).frame('down',0);
      e(x,y+8,12,3,'#37203370');
      if(frame)d.drawImage(frame,x-17,y-37,34,46);
    }
    if(object)FarmAtlasArt.object(a,q.prop,person?74:92,y+9);
    const u=object&&person?78:person||object?112:92;
    e(u,y-18,16,15,'#ffde7c2d');e(u,y-18,12,12,'#ffde7c52');
    starlet(a,u,y-(person&&object?32:18),t);
  }
  function border(a,t){
    const {r,w,h,line}=a,[base,col,lit]=papers[t];
    r(0,0,3,h,base);r(w-3,0,3,h,base);r(0,0,w,3,base);r(0,h-3,w,3,base);
    for(let i=6;i<w-5;i+=6){r(i,1,3,1,lit);r(i,h-2,3,1,lit);}
    for(let i=6;i<h-6;i+=6){r(1,i,1,3,lit);r(w-2,i,1,3,lit);}
    line(-1,12,12,-1,col,4);line(-1,12,12,-1,lit,2);
    line(w-14,h-2,w-2,h-14,col,4);line(w-14,h-2,w-2,h-14,lit,2);
  }
  function card(c,p,q,t,due,ritual=false){
    const a=brush(c),{w,h,e,r,line}=a;
    sky(a,t);landmark(a,p.place,t,h-20);
    if(ritual){
      for(let i=0;i<5;i++)e(w/2,h*.57,25+i*2,29+i*2,'#fff3cc24');
      for(let i=0;i<20;i++){
        const v=i*Math.PI/10,x=w/2+35*Math.cos(v),y=h*.55+30*Math.sin(v);
        line(x,y,x+Math.cos(v)*5,y+Math.sin(v)*5,ivory);
      }
    }
    cameo(a,p,q,t,due,h-20);border(a,t);
  }
  function rubbing(c,p,q,t,due){
    const a=brush(c),{d,w,h,r,line}=a;
    const under=paper(w,h),cover=paper(w,h),sketch=brush(cover);
    card(under,p,q,t,due);
    sketch.r(0,0,w,h,'#fae4b3');
    for(let i=0;i<1700;i++){
      const x=noise(i,9)%w,y=noise(i,10)%h;
      sketch.r(x,y,1+i%4,1,i%3?'#80464313':'#fff8dc90');
    }
    for(let i=-3;i<=3;i++){
      sketch.line(0,h/2+i*13,w,h/2+i*13,'#98635028');
      sketch.line(w/2+i*22,0,w/2+i*22,h,'#98635028');
    }
    for(let i=0;i<12;i++)sketch.r((i+.5)*w/12-3,h-14,6,2,grape);
    sketch.line(39,h/2,145,h/2,grape);
    for(const v of [-6,6]){
      sketch.line(39,h/2,46,h/2+v,grape,2);sketch.line(145,h/2,138,h/2+v,grape,2);
    }
    starlet(sketch,w/2,h/2,t);border(sketch,t);
    // Reveal every row with a jagged pencil edge. Keep the completed
    // picture whole even where the player went outside the paper.
    return bits=>{
      if(bits.every(Boolean)){d.drawImage(under,0,0);return;}
      d.drawImage(cover,0,0);
      for(let j=0;j<bits.length;j++)if(bits[j]){
        const x=Math.round(j*w/bits.length),u=Math.round((j+1)*w/bits.length);
        for(let y=0;y<h;y+=2){
          const left=bits[j-1]?x:Math.max(0,x-noise(j,y)%4);
          const right=bits[j+1]?u:Math.min(w,u+noise(y,j)%5);
          d.drawImage(under,left,y,right-left,2,left,y,right-left,2);
        }
        r(x+3,h-14,6,2,ivory);
      }
    };
  }
  function panorama(c,pairs,t){
    const a=brush(c),{w,h,d,r,line,e,f}=a;
    const backdrop=paper(w,h);sky(brush(backdrop),t);
    const slides=pairs.map(([p,q])=>{
      const el=paper(w,h),art=brush(el);
      landmark(art,p.place,t,h-20);cameo(art,p,q,t,p.seen,h-20);
      return el;
    });
    return (i,n)=>{
      d.drawImage(backdrop,0,0);
      const progress=Math.max(0,(n-20)/10),dx=Math.round(w*(.5-.5*Math.cos(progress*Math.PI)));
      for(let j=0;j<4;j++){
        const u=((j*69+n+30*i)%244)-30,v=12+(j*11)%21;
        e(u,v,16,1,'#fffbe16b');e(u+4,v-2,9,2,'#fffbe156');
      }
      d.drawImage(slides[i],-dx,0);
      if(dx)d.drawImage(slides[(i+1)%slides.length],w-dx,0);
      // A folded bird flies in front of the cutout buildings.
      const x=20+5*n,y=24-8*Math.sin(n*Math.PI/15);
      const flap=Math.round(6*Math.sin(n*Math.PI/3));
      f([[x-8,y-1],[x-2,y+4],[x+8,y-2]],wood);
      f([[x-8,y-2],[x-2,y+3],[x+8,y-3]],ivory);
      f([[x-5,y],[x-9,y-5-flap],[x+1,y]],lemon);line(x-5,y,x-9,y-5-flap,ivory);
      for(let j=0;j<16;j++){
        const u=(noise(j,43)+n)%w,v=(noise(j,29)+h-n)%h;
        r(u,v,2,1,ivory);if((j+n)%6<2)r(u,v-1,1,3,lemon);
      }
      border(a,t);
    };
  }
  return {map,card,star,rubbing,panorama};
})();
