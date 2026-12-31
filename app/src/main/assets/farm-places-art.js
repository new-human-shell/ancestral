/* Static scenery is baked once per visit. Only snow, water, lamps, the
   pendulum and a few other animated details run while walking. */
'use strict';
window.FarmPlacesArt=(()=>{
  const stops=[[56,'edmonton','Edmonton'],[139,'santabarbara','Santa Barbara'],
    [222,'california','California'],[305,'trading','New York'],[388,'escondido','Escondido'],[471,'carolina','Carolina']];
  const ink='#462b38',walnut='#89422c',red='#b5433e',amber='#ec9947',gold='#ffd571',cream='#fff2c8',sky='#7ecade';
  const navy='#243553',teal='#265969',green='#327655',grass='#89c259',snow='#f6fbeb',noise=(...n)=>FarmArt.noise(...n);
  const glyph={
    A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',
    I:'72227',J:'11152',K:'55655',L:'44447',M:[17,27,21,17,17],N:[17,25,21,19,17],
    O:'25552',P:'65644',Q:'25573',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',
    W:[17,17,21,27,17],X:'55255',Y:'55222',Z:'71247','-':'00700',0:'25552',1:'26227',
    2:'61247',3:'61216',4:'55711',5:'74616',6:'34652',7:'71222',8:'25252',9:'25716',"'":'22000','.':'00002','?':'61202'
  };
  // A pinned sheet beside a door always opens the old visiting options.
  function doorNote({r,box},x,y){
    box(x-8,y-9,17,20,walnut,ink,amber);
    r(x-6,y-7,13,16,cream);r(x+3,y+6,4,3,gold);
    r(x-2,y-10,5,5,ink);r(x-1,y-9,3,3,red);r(x-1,y-9,2,1,cream);
    r(x-4,y-3,9,2,teal);r(x-4,y+1,9,1,walnut);r(x-4,y+4,6,1,walnut);
  }
  function kit(canvas){
    const d=canvas.getContext('2d'),{rect:r,ellipse:e,poly:f}=FarmArt.brush(d),w=canvas.width,h=canvas.height;
    d.imageSmoothingEnabled=false;
    const box=(x,y,w,h,c,edge=ink,lit)=>{
      r(x,y,w,h,edge);r(x+1,y+1,w-2,h-2,c);
      if(lit)r(x+1,y+1,w-2,1,lit);
    };
    function line(x,y,u,v,c,size=1){
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));
      for(let i=0;i<=n;i++)r(x+i*(u-x)/n,y+i*(v-y)/n,size,size,c);
    }
    const stamp=(name,x,y,v=0)=>{
      const image=FarmArt.stamp(name,v);
      if(window.FarmMaterials?.stamp(name,x,y,image)===false)return;
      d.drawImage(image,Math.round(x-image.width/2),Math.round(y-image.height+2));
    };
    const width=str=>str.length*4+2*(str.match(/[MNW]/g)||[]).length-1;
    function text(x,y,str,c=cream,scale=1){
      // Hangul blocks need the full height of the enamel plaques. Preserve
      // the centerline of the little five-row Roman glyphs.
      if(/[가-힣]/.test(str)){
        d.save();d.fillStyle=c;d.textAlign='center';d.textBaseline='middle';
        d.font='bold '+(scale===1?10:12)+'px "Ancestral Pyongyang","Noto Sans CJK KR",sans-serif';
        d.fillText(str,x,y+Math.ceil(2.5*scale));d.restore();
        return;
      }
      let left=Math.round(x-width(str)*scale/2);
      for(const ch of str){
        const rows=glyph[ch],n=Array.isArray(rows)?5:3;
        if(rows)for(let i=0;i<5;i++)for(let j=0;j<n;j++)if(rows[i]&(1<<(n-1-j)))r(left+j*scale,y+i*scale,scale,scale,c);
        left+=(n+1)*scale;
      }
    }
    const sign=(x,y,str,col=walnut)=>{
      const half=Math.ceil(width(str)/2)+5;
      box(x-half,y,half*2,13,col,ink,gold);text(x,y+4,str);
    };
    function fade(y0,y1,colors){
      for(let i=0;i<colors.length;i++)r(0,y0+Math.floor(i*(y1-y0)/colors.length),w,Math.ceil((y1-y0)/colors.length),colors[i]);
    }
    function horizon(y,night=false){
      fade(0,y,night?['#202445','#293762','#495381','#a87996']:['#5eb0dc','#7fcdea','#9adee8','#fddea4']);
      if(night){
        for(let i=0;i<w/4;i++)r(noise(i,y)%w,noise(51,i)%y,1,1,i%2?'#ffffff93':cream);
        e(w-41,17,8,8,cream);e(w-37,15,7,7,'#293762');
      }else{
        e(w-29,21,11,11,'#fff4bd');
        for(let x=8;x<w;x+=53){
          const v=7+noise(x,y)%14;
          e(x,v,16,2,'#f8edd3');e(x+5,v-3,8,4,'#fff9da');e(x-3,v-2,8,3,'#fff9da');
        }
      }
      for(let i=0;i<2;i++){
        const points=[[0,y]];
        for(let x=0;x<w+15;x+=14)points.push([x,y-2-(1-i)*9-noise(x,i)%15]);
        points.push([w,y]);
        f(points,night?['#544475','#373659'][i]:['#73a9a5','#468d79'][i]);
      }
    }
    function meadow(y=39,night=false){
      horizon(y,night);r(0,y,w,h-y,grass);
      for(let i=0;i<w*(h-y)/60;i++){
        const x=noise(i,45)%w,b=y+noise(i,46)%(h-y);
        e(x,b,2+i%5,2,['#82b951','#95ca5b','#8bc955'][i%3]);
        if(i%4===0){r(x,b,1,3,green);r(x-2,b+1,2,1,'#5d9d49');r(x+1,b+1,2,1,'#c5dc57');}
      }
      for(let x=5;x<w;x+=22)stamp('tree',x,y+26+noise(x,81)%9,1);
    }
    function flowers(x,y,n){
      for(let i=0;i<n;i++){
        const a=x+4*i,b=y-4+noise(i,x)%6;
        r(a,b,1,5,green);r(a-2,b+2,2,1,'#367341');r(a+1,b+2,2,1,'#d0dd5f');
        r(a-1,b-1,3,3,['#dc5368',cream,'#fb9122','#986ab7'][noise(i,y)%4]);r(a,b,1,1,gold);
      }
    }
    function lane(x,y,u,v,width=13){
      const len=Math.hypot(u-x,v-y);
      for(const [size,c] of [[width+2,'#b9a94a'],[width,'#e8ac5c'],[width-2,'#f6d28a']])
        for(let i=0;i<=len;i+=3)e(x+i*(u-x)/len,y+i*(v-y)/len,size,size-2,c);
      for(let i=0;i<len;i++){
        const m=(noise(i,51)%100)/100;
        r(x+m*(u-x)+noise(i,23)%13-7,y+m*(v-y)+noise(i,54)%13-7,1+i%4,1,i%2?'#dfac66':'#fff1a9');
      }
    }
    function plank(x,y,w,h,colors=['#bb7044','#d68b51','#ecab69']){
      r(x,y,w,h,colors[0]);
      for(let b=y;b<y+h-6;b+=8){
        r(x,b,w,7,colors[1]);r(x,b,w,1,colors[2]);
        for(let a=x+noise(b,x)%35;a<x+w-7;a+=36){r(a,b,1,7,colors[0]);r(a+2,b+3,6,1,colors[2]);}
      }
    }
    function room(paper,light,top=0,wall=54){
      r(0,top,w,h-top,ink);r(5,top+4,w-10,h-top-9,walnut);
      plank(8,wall,w-16,h-8-wall);r(8,top+7,w-16,wall-top-8,paper);
      for(let x=12;x<w-9;x+=8){r(x,top+7,1,wall-top-10,light);r(x-2,top+16,5,1,light);}
      box(7,wall-5,w-14,6,walnut,ink,amber);
      for(const x of [3,w-10])box(x,top+4,7,h-top-9,walnut,ink,amber);
    }
    function window(x,y,w=30,h=31,night=false){
      box(x,y,w,h,amber,walnut,gold);
      r(x+3,y+3,w-6,h-6,night?navy:sky);r(x+3,y+h-11,w-6,8,night?'#607ca2':'#85be68');
      r(x+6,y+8,10,1,cream);r(x+9,y+6,4,2,cream);
      r(x+(w>>1)-1,y+2,2,h-4,gold);r(x+2,y+(h>>1),w-4,2,gold);box(x-2,y+h-2,w+4,5,amber);
    }
    function rug(x,y,w,h,palette=['#8f3b52','#c35a60','#f5a562']){
      const [a,b,c]=palette;
      for(let i=0;i<w;i+=4){r(x+i,y-2,1,h+4,cream);}
      box(x,y,w,h,c,a);box(x+3,y+3,w-6,h-6,a,b);
      const half=(h>>1)-6;
      for(let i=x+half+5;i<x+w-half;i+=2*half+1){
        const cy=y+(h>>1);
        for(const [l,col] of [[half,c],[half-2,b],[3,cream]])f([[i-l,cy],[i,cy-l],[i+l,cy],[i,cy+l]],col);
      }
    }
    function table(x,y,w){
      const a=x-(w>>1);
      e(x,y,w>>1,4,'#52273342');
      for(const xx of [a+3,a+w-8])box(xx,y-14,5,14,walnut);
      box(a,y-27,w,18,walnut);box(a-1,y-30,w+2,17,amber,walnut,gold);
      for(let i=0;i<w-8;i+=13)r(a+2+i,y-22+i%5,6,1,'#d57b36');
    }
    function books(x,y,n){
      for(let i=0;i<n;i++){
        const u=x+i*4,ht=7+noise(x,i)%6;
        box(u,y-ht,5,ht,[teal,red,'#6e7285',green,amber][i%5]);r(u+1,y-ht+3,3,1,gold);
      }
    }
    function crate(x,y,tag){
      box(x,y,34,25,'#ce8e51',walnut,'#edc481');
      r(x+14,y+1,6,7,'#eabb72');r(x+6,y+10,22,9,cream);
      text(x+17,y+12,tag,walnut);
    }
    function dog(key,x,y,face='down',pose=0,scale=1){
      const sprite=FarmElsewhere.petFrame({placeDog:key,pet:{species:'dog',breed:key==='buddy'?'golden-retriever':'jack-russell'}},face,pose);
      if(sprite)d.drawImage(sprite,x-12*scale,y-31*scale,24*scale,32*scale);
    }
    return {d,r,e,f,w,h,box,line,text,sign,stamp,fade,horizon,meadow,flowers,lane,plank,room,window,rug,table,books,crate,dog};
  }
  function markings(d,key,face,pose){
    const {rect:r,ellipse:e}=FarmArt.brush(d),side=face==='left'||face==='right';
    // The Jack Russell sheet bobs on frames 2 and 4. Color only Piper's
    // patches, before adding her ribbon, in portraits and all life stages.
    // A file-backed WebView cannot safely read the atlas pixels at runtime.
    if(key==='piper'){
      d.save();
      if(face==='left'){d.translate(24,0);d.scale(-1,1);}
      d.translate(0,pose===2||pose===4?-1:0);
      const patch=(x,y,w=1,h=1)=>r(x,y,w,h,'#181922');
      if(side){
        patch(18,17);patch(17,18,3,2);patch(15,19);patch(16,20,3,2);
        patch(8,20,3,4);patch(7,21,1,2);patch(11,21);
        if(pose===1)patch(3,19,2);
        if(pose!==3)patch(3,20,3);
        if(pose===3)patch(3,21);
        patch(4,21,2);patch(4,22,1,pose===1?1:2);
      }else{
        patch(15,16,2);patch(16,17,3,2);patch(17,19,2);patch(18,20);
        if(face==='up'){
          patch(8,17,3);patch(6,18,6);patch(7,19,5);patch(7,20,4);
        }else{
          patch(8,17,2,2);patch(6,18);patch(7,19,1,2);
        }
      }
      d.restore();
    }
    const dy=pose===1||pose===3?-1:0;
    d.save();d.translate(0,dy);
    if(face==='left'){d.translate(24,0);d.scale(-1,1);}
    const x=side?16:12;
    if(key==='whiskers'||key==='jack'||key==='oscar'){
      const c=key==='whiskers'?'#fff8e6':key==='jack'?'#6f432e':'#30303c';
      r(x-4,16,3,2,c);r(x-3,15,3,2,c);r(x+2,16,3,2,c);
      if(side)r(8,20,4,3,c);
      if(key==='whiskers'){r(x-5,22,2,3,c);r(x+3,21,2,4,c);}
    }
    if(key==='yogi'||key==='archie')r(x-1,16,2,3,cream);
    if(key==='piper'){
      e(x-4,15,3,3,'#e76589');e(x+2,15,3,3,'#e76589');r(x-2,14,3,3,'#ffc6a0');
      r(x-6,14,2,2,cream);r(x+2,14,2,2,cream);
    }
    if(key==='buddy'||key==='mickey'){
      const c=key==='buddy'?'#2e5246':'#706154';
      e(x,14,6,3,ink);e(x-1,13,5,2,c);
      r(x-4,14,10,1,amber);r(x-5,15,12,1,ink);
      if(key==='buddy'){e(x-2,10,2,2,red);r(x+2,13,2,2,gold);}
    }
    if(face==='down'&&(key==='petie'||key==='charles')){
      for(const a of key==='charles'?[8,15]:[8]){
        e(a,20,3,3,key==='charles'?ink:'#bd8642');e(a,20,2,2,cream);r(a,19,2,2,ink);
      }
      if(key==='petie'){r(5,21,1,5,gold);r(6,25,2,1,gold);}
      else r(11,19,2,1,ink);
    }
    const collar={archie:'#20b3ac',whiskers:'#56638f',yogi:'#ef8241',roxy:'#d72f47',dipper:'#674698',buddy:'#296455',oscar:'#f0b746',piper:'#478b54'};
    if(collar[key]){
      if(side)r(13,20,2,6,collar[key]);
      else {r(7,25,10,2,collar[key]);if(face==='down')r(11,26,2,2,gold);}
    }
    if(key==='whiskers'&&face==='down'){e(12,27,2,2,gold);r(12,26,1,2,cream);}
    d.restore();
  }

  function neighborhood(a,t,props){
    const {w,h,r,e,f,stamp,meadow,flowers,lane,box,text,sign}=a;
    meadow(41,t.night);lane(3,160,w,160,17);
    for(let x=6;x<w;x+=45)stamp('fence',x,220);
    for(const x of [97,235,368,500]){
      lane(x,120,x,157,11);flowers(x-45,130,7);flowers(x+18,133,7);
    }
    stamp('twoStorey',97,118,1);sign(97,63,'GRANDMA',teal);
    barn(a,235,118);sign(235,64,'BRIARWOOD',red);
    // The future school is still growing. One wall opens to the courtyard.
    box(305,48,126,70,'#e9b975',walnut,cream);
    for(let x=309;x<429;x+=8)r(x,51,1,62,'#bd8540');
    for(const x of [316,334,385,403])FarmArt.windowBox(FarmArt.brush(a.d),x,81,13,18);
    box(355,82,26,36,teal);r(367,83,2,35,ink);r(362,99,2,3,gold);r(372,99,2,3,gold);
    f([[299,59],[319,33],[419,33],[437,59]],navy);
    f([[300,55],[321,33],[417,33],[435,55]],'#477784');
    for(let j=0;j<4;j++)r(318-j*4,37+j*5,101+j*8,2,teal);
    f([[340,52],[368,19],[396,52]],ink);f([[344,52],[368,23],[392,52]],gold);
    e(368,39,8,8,cream);r(367,33,2,6,ink);r(368,38,5,2,ink);sign(368,60,'NEW HUMAN SCHOOL',teal);
    for(let j=0;j<3;j++)box(351-2*j,111+j*3,35+4*j,4,'#dbb074',walnut,cream);
    // The station has a long platform awning and a hand-painted clock.
    box(456,56,89,62,'#7a4245',ink,gold);box(460,62,81,47,'#af6860');
    for(let x=463;x<538;x+=12)box(x,79,10,20,t.night?gold:sky);
    box(489,79,23,39,teal);r(490,82,20,12,gold);r(500,81,1,34,ink);
    f([[445,67],[461,44],[538,44],[555,67]],navy);r(446,65,108,4,teal);
    e(500,42,14,14,ink);e(500,42,12,12,gold);e(500,42,10,10,cream);r(499,33,2,10,ink);r(500,42,7,2,ink);
    sign(500,58,'ELSEWHEN',teal);
    for(const x of [16,160,303,442,556])stamp('pine',x,112);
    stamp('tree',303,205);stamp('tree',447,228);
    box(180,185,6,20,walnut);sign(183,182,'NOTICE',green);
    if(props.bench){
      for(const x of [375,403])r(x,190,4,16,ink);
      for(let j=0;j<3;j++)box(372,185+j*6,37,5,amber);
    }
    for(const x of [15,207,337,463,533])flowers(x,h-14,7);
    sign(25,134,'TOWN');f([[5,140],[10,135],[10,145]],cream);
    sign(504,183,'TRAINS',teal);f([[525,185],[531,190],[525,195]],cream);
    return (d,p,clock)=>{
      const v=Math.floor(clock/60)%12*Math.PI/6;
      p.rect(499+Math.sin(v)*7,41-Math.cos(v)*7,2,2,red);
    };
  }

  function barn({r,f,box,line},x,y){
    box(x-42,y-54,84,54,'#ab373b',ink,'#fb8864');
    for(let i=-40;i<40;i+=6)r(x+i,y-51,2,48,'#d8533b');
    f([[x-49,y-48],[x-31,y-79],[x,y-90],[x+31,y-79],[x+49,y-48]],ink);
    f([[x-45,y-49],[x-29,y-76],[x,y-87],[x+29,y-76],[x+45,y-49]],'#5b5969');
    f([[x-36,y-49],[x-24,y-71],[x,y-81],[x+24,y-71],[x+36,y-49]],red);
    box(x-11,y-74,22,15,ink,cream);r(x-8,y-72,15,10,'#562d35');r(x-1,y-72,2,10,cream);
    box(x-20,y-42,40,41,cream);box(x-17,y-39,34,38,red);
    line(x-15,y-37,x+14,y-4,cream,2);line(x+14,y-37,x-15,y-4,cream,2);r(x,y-37,2,35,cream);
  }

  function grandma(a,t){
    const {r,e,room,window,box,table,rug,books,stamp,crate,sign}=a;
    room('#d4906e','#f0b480');window(23,13,39,31,t.night);window(237,12,35,31,t.night);
    rug(87,119,118,41);
    for(const [i,name] of ['mark','susie-older','jason','mei','ramya','luna'].entries()){
      const x=74+27*i,age=name==='luna'?3:34;
      box(x,13,23,26,gold);box(x+3,16,17,20,'#749995');
      const portrait=FarmSprites.create({...AvatarMaker.namedPreset(name),visualAge:age}).frame();
      a.d.drawImage(portrait,4,age===3?6:2,16,19,x+4,16,16,19);
    }
    box(138,51,37,30,'#954965');box(141,54,30,18,'#ce7380');
    for(const x of [140,168])box(x,64,6,15,'#bf697a');
    table(72,99,69);box(50,60,39,24,'#4f7858');
    for(const x of [52,71]){
      box(x,62,17,19,cream);r(x+2,65,13,10,teal);
      e(x+7,70,3,3,amber);r(x+3,77,9,1,walnut);
    }
    for(const [x,y] of [[33,70],[89,62],[91,72]]){
      box(x,y,13,12,cream,walnut);r(x+2,y+2,9,6,'#917368');
    }
    table(226,83,50);books(207,55,4);
    for(let i=0;i<3;i++){box(221+i*4,50+i*3,15,10,cream);r(224+i*4,54+i*3,8,1,ink);}
    table(36,182,42);e(35,149,10,7,teal);r(28,144,15,3,'#88cfc5');r(34,140,4,4,ink);
    r(21,145,8,3,teal);e(45,150,4,4,teal);r(48,145,3,3,cream);
    crate(215,148,'HOME');crate(242,146,'BOOKS');crate(227,126,'2017');stamp('pot',274,100);
    sign(72,84,'ALBUMS',teal);
    return (d,p,clock,now)=>{
      for(let j=0;j<3;j++)p.rect(21+Math.sin(j+clock*2)*2,143-(j*5+clock*8)%17,2,3,'#fff9cebc');
      if(FarmAlbum.newMail(now)){
        const y=48+Math.round(Math.sin(clock*2));
        p.rect(230,y,17,12,ink);p.rect(231,y+1,15,10,cream);
        p.poly([[231,y+1],[246,y+1],[238,y+7]],'#dfa16b');p.rect(237,y+5,3,3,red);
      }
    };
  }

  function swing({r,e,line,box},x,y){
    line(x-26,y-50,x-34,y,ink,3);line(x+26,y-50,x+32,y,ink,3);
    box(x-29,y-53,60,5,amber);
    for(const a of [-11,10]){line(x+a,y-49,x+a,y-8,ink);line(x+a+1,y-49,x+a+1,y-8,cream);}
    e(x,y,17,3,'#543c3534');box(x-14,y-9,29,6,red,ink,gold);
  }
  function farm(a,t,roxy){
    const {r,e,w,h,box,meadow,lane,flowers,stamp,table,sign,books,crate,text}=a;
    meadow(34,t.night);
    for(let x=20;x<w;x+=44)stamp('fence',x,82);
    if(roxy){
      lane(144,h,144,155);lane(73,145,264,145,12);
      stamp('tree',35,82);stamp('tree',86,71);swing(a,73,112);
      for(let x=141;x<225;x+=8)box(x,69,7,30,'#cc8752',walnut,cream);
      box(138,81,86,5,'#b46439');sign(181,65,'GATE',green);
      stamp('basket',279,111);
      for(const [x,c] of [[268,'#d83d4c'],[274,'#397a58']]){
        r(x,88,4,14,c);r(x-3,99,6,4,c);r(x,90,4,2,cream);
      }
      for(const x of [232,258,285])stamp('tree',x,191);
      stamp('pine',299,189);flowers(244,197,9);
    }else{
      lane(233,h,233,129);lane(43,158,440,158);
      barn(a,73,107);sign(73,56,'BRIARWOOD');stamp('hay',38,110);
      table(193,109,70);books(167,80,4);
      for(let x=190;x<214;x+=8){box(x,74,15,13,cream);r(x+3,77,9,1,walnut);r(x+4,80,6,1,walnut);}
      table(306,107,74);box(282,58,46,27,teal);box(286,62,25,17,'#46545b');
      for(let i=0;i<5;i++)r(288+i*5,64,1,13,navy);
      r(320,50,2,10,ink);e(319,69,5,5,gold);sign(306,81,'RADIO');
      table(426,106,65);box(402,67,42,20,cream);r(408,70,5,13,'#75ad78');r(412,79,26,2,red);r(434,71,2,8,red);
      table(104,228,57);box(89,191,31,17,red);r(91,193,27,13,cream);r(105,194,1,12,walnut);text(104,197,'DOGS',ink);
      e(432,239,86,26,'#468866');e(436,239,82,24,'#398eb1');e(438,238,78,21,'#60c2c8');
      for(let i=0;i<30;i++)r(365+noise(i,5)%116,222+noise(i,3)%31,4+i%10,1,'#b0e5d6');
      flowers(19,217,8);flowers(318,225,6);
      lane(300,164,300,231,8);
      for(const x of [278,317])box(x,196,6,27,walnut,ink,gold);
      for(const y of [205,216])box(283,y,35,5,amber,walnut,cream);
      a.line(285,217,315,206,walnut,2);sign(300,191,'FIELDS',green);
      r(311,206,5,4,gold);
    }
    for(let x=0;x<w;x+=46)if(Math.abs(x-(roxy?144:233))>38)stamp('fence',x,h-3);
    return (d,p,c,now,sprites)=>{
      if(roxy){
        if(!FarmElsewhere.ui.get('sock')){
          p.rect(281,88,4,14,red);p.rect(278,99,6,4,red);p.rect(281,90,4,2,cream);
        }
      }else{
        // Petie keeps his stick between diplomatic missions.
        sprites.push({y:151.1,draw:()=>{
          for(let j=0;j<48;j++){
            const y=144-Math.floor(j/8);p.rect(26+j,y,1,3,ink);p.rect(26+j,y+1,1,1,amber);
          }
          for(let j=0;j<6;j++)p.rect(66+j,139-j,2,2,walnut);
        }});
        p.rect(318,77,3,2,Math.floor(c*2)%2?gold:red);
        for(let i=0;i<8;i++)p.rect(372+i*14+Math.sin(c+i)*3,228+i%3*6,7,1,cream);
      }
    };
  }
  function station(a){
    const {r,w,h,e,f,box,horizon,text,sign,stamp,books}=a;
    horizon(80,true);r(0,72,w,30,navy);
    for(let x=0;x<w;x+=13)r(x,86,5,23,walnut);
    r(0,91,w,2,'#a89cab');r(0,104,w,2,'#a89cab');
    r(0,110,w,h-110,'#8d7974');
    for(let y=111;y<h;y+=12)for(let x=-10+(y%24?0:11);x<w;x+=24)r(x,y,23,11,'#ad9790');
    r(0,116,w,3,navy);for(let x=0;x<w;x+=6)r(x,120,4,2,gold);
    const colors=['#3e6598','#328984','#a04459','#415986','#99627a','#347161'];
    for(const [i,[x]] of stops.entries()){
      box(x-40,47,81,57,colors[i],navy,gold);r(x-38,100,77,3,ink);
      for(const a of [-33,20]){
        box(x+a,61,14,20,gold,navy,cream);r(x+a+2,64,10,6,'#ffefd1');r(x+a+1,71,12,2,navy);
        r(x+a+2,77,6,3,ink);r(x+a+4,74,3,3,ink);
      }
      box(x-13,57,26,46,navy);r(x-11,59,22,40,'#131d37');
      for(let j=0;j<3;j++)box(x-13-j,95+j*6,27+2*j,6,'#735357',ink,cream);
      r(x-11,61,2,31,gold);r(x+9,61,2,31,gold);
      for(const side of [-1,1])e(x+side*24,104,6,5,ink);
      sign(x,45,['EDMONTON','SANTA BARBARA','CALIFORNIA','NEW YORK','ESCONDIDO','CAROLINA'][i],colors[i]);
      text(x,80,'0'+(i+1));
    }
    sign(24,132,'ROAD',navy);f([[4,138],[10,133],[10,143]],cream);
    for(const x of [89,139])r(x,182,4,23,ink);
    box(82,165,68,30,navy,ink,gold);text(116,170,'ELSEWHEN',gold);text(116,181,'DEPARTURES');
    stamp('shelf',329,200);books(314,180,3);e(337,177,7,7,ink);e(337,177,6,6,cream);r(336,172,1,6,ink);r(337,177,3,1,ink);
    box(437,163,20,39,red);box(433,158,28,13,red);r(439,162,16,3,ink);r(441,176,12,9,cream);
    r(0,220,w,16,navy);
    return (d,p,c)=>{
      for(let i=0;i<14;i++){
        const a=(i*119+Math.floor(c*8))%w;
        p.rect(a,5+noise(i,11)%30,2,1,'#ffefae89');
      }
    };
  }
  function edmonton(a){
    const {r,w,h,e,f,box,sign,horizon,stamp,line}=a;
    horizon(70,true);r(0,63,w,h-63,'#c6ddee');
    for(let i=0;i<270;i++)e(noise(i,0)%w,69+noise(2,i)%(h-69),5+i%7,1+i%3,i%2?'#dfeaf4':'#b0cfe2');
    for(let x=0;x<w;x+=24){
      const top=37+noise(x,8)%24;
      box(x,top,25,84-top,'#6c5267',navy);
      r(x,top,25,3,snow);
      for(let y=top+6;y<78;y+=9)for(let j=3;j<22;j+=7)box(x+j,y,5,7,noise(x+j,y)%4?navy:gold);
    }
    for(const x of [7,122,238,334]){
      stamp('pine',x,103);for(let j=0;j<4;j++)r(x-j*2-2,62+j*8,5+4*j,2,snow);
    }
    for(let i=0;i<17;i++)e(176+Math.sin(i*.6)*10+(i%2?3:-3),222-6*i,2,1,'#93b7d7');
    e(66,132,42,12,'#709fbd');e(65,129,41,12,snow);e(65,128,36,8,'#68b5df');
    for(let i=-3;i<=3;i++){
      const x=64+i*7,y=124-28+Math.abs(i)*7;
      f([[x-5,128],[x,y],[x+6,129]],'#abe9f9');line(x,y,x+4,126,snow);
    }
    r(58,87,12,29,'#7696b5');e(64,89,14,6,snow);e(64,87,13,4,'#9bcee4');e(64,84,3,8,cream);
    box(149,54,70,62,navy,ink,gold);sign(184,44,'PHYSICS',teal);
    box(265,46,74,67,walnut);r(266,46,72,3,snow);
    for(const x of [270,293,316]){box(x,55,18,37,gold);r(x+8,55,2,37,ink);r(x,72,18,2,ink);}
    sign(302,94,'LIBRARY',red);stamp('pine',337,194);
    return (d,p,c)=>{

      const angle=Math.sin(c*3)*.66,x=184+Math.sin(angle)*40,y=61+Math.cos(angle)*40;
      for(let j=0;j<40;j++)p.rect(184+Math.sin(angle)*j,61+Math.cos(angle)*j,1,1,cream);
      p.ellipse(x,y,5,5,amber);p.ellipse(x-1,y-1,3,3,gold);
      for(let j=0;j<4;j++)p.rect(63+j*7,105+Math.sin(c+j)*4,2,2,snow);
    };
  }
  function chalk(a,x,y,w,label,bg='#275354'){
    const {box,text,r,line}=a;
    box(x,y,w,46,amber,walnut,gold);r(x+3,y+3,w-6,40,bg);
    text(x+w/2,y+7,label);
    r(x+10,y+41,11,2,cream);r(x+w-12,y+41,6,2,gold);
    line(x+9,y+36,x+9,y+17,cream);line(x+9,y+36,x+w-10,y+36,cream);
    for(let j=0;j<38;j++){const v=j/37;r(x+11+v*(w-25),y+35-v*v*19,2,1,gold);}
    line(x+w*.45,y+35,x+w-12,y+18,'#ef9e93');
  }
  function santa(a){
    const {r,w,e,f,room,box,table,books,crate,sign}=a;
    room('#d0bd83','#f6dc9a',35,81);r(0,0,w,35,'#9dd5e7');
    e(313,10,9,9,cream);r(0,14,w,20,'#448bb2');r(0,23,w,12,'#42bcbd');
    for(let i=0;i<86;i++)r(noise(i,13)%w,16+noise(i,4)%19,4+i%6,1,i%3?'#8ee5cd':cream);
    for(const x of [4,34,218,356]){
      r(x,12,3,26,walnut);
      for(let j=0;j<7;j++)e(x+Math.sin(j)*8,11+Math.cos(j)*3,6,3,j%2?green:'#5b9248');
    }
    chalk(a,24,53,83,'OFFICE');chalk(a,243,54,116,'ROOM 200');
    box(146,71,53,36,'#c2d0d9',navy);box(151,58,44,16,cream,navy);
    box(148,63,49,6,'#abbccf',navy);box(142,75,61,11,teal);
    r(146,78,28,4,'#9fccab');r(187,78,4,4,'#ff764c');r(193,78,5,4,gold);
    for(const y of [87,96]){box(152,y,41,10,'#d0d4cc',navy);r(165,y+2,13,2,navy);}
    table(72,198,68);books(46,169,6);box(72,161,22,21,cream);for(let j=0;j<4;j++)r(76,165+j*3,11+j%2*4,1,navy);
    crate(294,174,'2017');crate(323,171,'DRAFT');crate(308,150,'TEX');
    sign(206,56,'COPY',red);
    // Across the hall from the noticeboard, a path through the grass.
    box(145,153,6,36,walnut);box(125,150,45,29,teal,ink,gold);
    for(let j=0;j<3;j++)box(129+j*12,160+j%2,11,14,j===1?gold:cream,walnut);
    sign(147,147,'SEMINAR',teal);
    r(382,110,14,40,grass);r(382,122,14,17,'#f6cf91');
    for(const x of [383,389,395]){bloom(a,'daisy',x,119);bloom(a,'poppy',x,151);}
    r(0,119,21,21,'#f6cf91');sign(24,119,'CEP',teal);f([[8,120],[2,125],[8,130]],ink);
    sign(359,121,'GARDEN',teal);r(378,126,11,3,ink);f([[386,122],[393,127],[386,133]],ink);
    return (d,p,c)=>{
      const x=Math.round((c*4)%w);p.rect(x,21,12,2,ink);
      p.poly([[x+1,20],[x+6,10],[x+6,20]],cream);p.poly([[x+7,12],[x+10,20],[x+7,20]],red);
      const job=FarmElsewhere.ui.get('copier');
      if(Math.floor(2*c)%2)p.rect(194,79,2,2,job?.jam?red:'#93e997');
      for(let i=0;i<Math.floor((job?.stack||0)/20);i++){
        p.rect(200+i%2,89-i*2,24,2,navy);p.rect(201+i%2,89-i*2,22,1,cream);
      }
    };
  }
  // Stems use one little pattern in the flower bed, on the stone and between
  // the pages. A pressed flower and a growing one keep the same silhouette.
  function bloom({r},kind,x,y,s=1){
    const dot=(i,j,w,h,c)=>r(x+i*s,y+j*s,w*s,h*s,c);
    dot(0,-8,1,9,'#355e48');
    dot(-2,-4,2,2,'#628646');dot(1,-3,2,2,'#4b7452');
    if(kind==='sunflower'){
      dot(-2,-12,5,7,'#e6922a');dot(-3,-11,7,5,'#ffd454');dot(-1,-10,3,3,'#7a412b');
      dot(0,-10,1,1,'#d18a37');dot(-2,-12,4,1,'#ffe592');
    }else if(kind==='lupine'){
      for(let i=0;i<4;i++){
        const j=i%2?0:-2;
        dot(j,-5-i*2,3,2,'#645097');dot(j,-6-i*2,2,1,'#cfb2ed');
      }
      dot(0,-13,1,2,'#907ac9');
    }else if(kind==='rosemary'){
      for(let i=0;i<4;i++){
        dot(-1,-4-i*2,3,1,'#50756b');dot(-2,-5-i*2,1,1,'#658c82');dot(2,-5-i*2,1,1,'#94bb92');
      }
      dot(-2,-7,2,1,'#b191d6');dot(1,-9,2,1,'#dec4ef');dot(0,-12,1,2,'#678d84');
    }else if(kind==='daisy'){
      dot(-1,-11,3,7,cream);dot(-3,-9,7,3,snow);dot(-2,-10,5,5,snow);dot(-1,-9,3,3,'#cf862d');dot(-1,-9,3,2,gold);
    }else{
      dot(-3,-10,7,3,'#e7612e');dot(-2,-7,5,1,'#ba4630');dot(-3,-10,2,2,'#ffac33');
      dot(-1,-9,4,2,'#ff9420');dot(1,-10,2,1,gold);dot(-1,-10,2,1,'#933b2c');
    }
  }
  function coast(a,night){
    const {w,r,e,fade,f}=a,x=w/2+25;
    fade(0,44,night?['#222842','#30365a','#454c74','#675783','#a67d97']:['#809fc9','#a9c0d5','#e5c0af','#ffcc97','#ffe8a9']);
    for(let i=0;i<w/5;i++)r(noise(i,91)%w,noise(i,7)%38,night?1:3+noise(i,8)%23,1,night?'#fff5ce9c':'#ffddb770');
    e(x,29,14,14,night?'#9ea0dc2e':'#fff2993d');e(x,29,10,10,night?'#efe4bd':cream);
    if(night)e(x-5,26,9,9,'#494b70');
    for(let j=0;j<2;j++){
      const left=j?x+13:x-117,points=[[left,44]];
      for(let i=0;i<=14;i++)points.push([left+i*6,44-Math.round(Math.sin(.22*i)*(4+noise(i,j)%5))]);
      points.push([left+100,44]);f(points,night?'#37395f':'#907c91');
    }
    fade(44,83,night?['#495581','#394976','#33436b','#263757']:['#9483a0','#688eac','#4787a2','#37879a','#327c86']);
    for(let i=0;i<w;i++){
      const y=noise(14,i)%35,u=i%3?noise(i,38)%w:x+noise(i,99)%(9+y)-4-(y>>1);
      r(u,45+y,1+noise(i,17)%8,1,i%3?night?'#9ba7cd3d':'#ffebe352':night?'#cac6cd83':'#ffdfacbd');
    }
    r(0,44,w,1,night?'#ccb2c073':'#ffddac');
  }
  function glints(r,x,c){
    for(let i=0;i<21;i++){
      const y=noise(i,77)%26;
      if(Math.sin(c*2+i*3)>.25)r(x+noise(i,34)%(10+y)-(y>>1)-5,45+y,1+i%6,1,cream);
    }
  }
  function garden(a,t,props){
    const {r,e,box,f,line,w,h,text}=a;
    coast(a,t.night);
    // A pair of old cypresses above the water, both leaning inland.
    for(const [x,y,s] of [[10,82,1],[310,84,-1],[62,82,-1],[103,92,1],[247,92,-1]]){
      if(window.FarmMaterials?.prop('tree',x,y,{w:30,h:58,label:'Cypress'})===false)continue;
      const dark='#244350';
      f([[x-6,y],[x-2,y-26],[x+s*11,y-51],[x+s*15,y-50],[x+4,y-26],[x+5,y]],dark);
      line(x,y-24,x-s*24,y-43,dark,4);line(x,y-33,x+s*27,y-42,dark,3);
      line(x,y-18,x+s*10,y-21,dark,3);line(x+s*10,y-21,x+s*18,y-31,dark,2);
      line(x+s*2,y-2,x+s*2,y-27,'#8b7054',2);
      for(const [dx,dy,rx] of [[-24,-43,17],[20,-32,12],[1,-42,19],[28,-47,14],[10,-55,24],[-13,-52,13]]){
        const u=x+dx*s,v=y+dy;
        e(u,v,rx,6,dark);e(u,v-3,rx-1,5,'#295853');
        for(let i=0;i<13;i++){
          const m=noise(i,u)%(rx*2-6)-rx+3;
          e(u+m,v-6+noise(i,v)%5,4,3,i%3?'#377161':'#4b8466');
          r(u+m,v-9+noise(i,v)%5,4,1,'#8da46b');
        }
      }
    }
    r(0,79,w,h-79,'#799e67');
    for(let x=0;x<w;x+=3){
      const y=80+noise(x,7)%5;
      e(x,y,6,3,'#598460');r(x,y-4,2,4,'#9dba67');
    }
    for(let i=0;i<410;i++){
      const x=noise(i,98)%w,y=85+noise(i,12)%(h-86);
      e(x,y,noise(i,12)%7+3,2,i%3?'#709665':'#87a966');
      r(x+2,y-1,2,1,'#b4c771');r(x+1,y-2,1,2,'#567d56');
    }
    // Wind a fine gravel path round the beds. All the grass is walkable.
    for(const [size,c] of [[14,'#728050'],[12,'#ceab76'],[10,'#e7c890']]){
      for(let i=0;i<=100;i++){
        const v=i/100;
        const edge=noise(i>>1,65)%2;
        e(177-15*Math.sin(v*3),116+144*v,size+edge+3,size,c);
        e(84+178*v,151+19*Math.sin(v*4.1),size,size-1+edge,c);
        e(172+76*v,193+30*Math.sin(v*1.67),size+edge,size-2,c);
      }
    }
    for(let i=0;i<72;i++){
      const x=noise(i,11)%20,y=125+noise(i,18)%120;
      r(167+x-15*Math.sin((y-116)/48),y,1+i%4,1,i%3?'#cfa36f':'#ffde9e');
    }
    for(let i=0;i<400;i++){
      const x=noise(i,111)%w,y=110+noise(i,76)%150;
      r(x,y,2+i%2,1,i%2?'#fff7b954':'#655d4640');
    }
    for(let x=0;x<w;x+=6){
      if(x<147||x>206)flowersEdge(x,91+noise(x,3)%9);
      if(x<130||x>240)flowersEdge(x,239+noise(x,12)%15);
    }
    function flowersEdge(x,y){
      e(x,y-3,6,4,'#4a7752');e(x+2,y-5,4,4,'#63914c');
      if(x%4===0)bloom(a,x%8===0?'daisy':'lupine',x,y);
    }
    // The only engraving is a first name.
    e(177,116,35,7,'#526c4b');
    if(props.stone){
      e(177,114,28,6,'#354752');
      for(const [dx,dy,col] of [[0,0,'#444c59'],[-1,1,'#98958c'],[-3,2,'#eee4c8'],[-4,3,'#d6d1b8']]){
        e(177+dx,87+dy,21,14,col);r(156+dx,87+dy,43,25,col);
      }
      text(174,91,'JOHN','#4a5360');
      text(174,100,'11-10-2023','#4a5360');
      box(149,109,54,9,'#898d87',navy,'#ede3bf');r(152,112,46,1,'#c6c5af');
    }else{
      for(let i=0;i<9;i++)bloom(a,i%2?'lupine':'daisy',153+i*6,112+i%3*2);
    }
    for(const [x,y] of [[54,198],[105,209],[302,172],[38,119],[319,213]]){
      e(x,y,14,4,'#4a7752');
      for(let j=0;j<6;j++){
        const u=x-11+j*4,v=y+noise(j,x)%8-5;
        e(u,v,4,3,j%3?'#6e894e':'#548960');
        if(j%2)bloom(a,y%2?'daisy':'poppy',u,v+4);
      }
    }
    for(const x of [138,145,206,212])bloom(a,'rosemary',x,117);
    // Flower bed with a little pair of shears.
    a.d.save();a.d.translate(16,0);
    e(68,154,38,5,'#556c4d');box(34,127,68,25,'#7b5038',ink,'#efd096');box(33,145,70,10,'#ae6542',ink,'#ffc47b');
    for(let i=0;i<2;i++)['poppy','daisy','lupine','rosemary'].forEach((k,j)=>{
      for(let m=0;m<3;m++)bloom(a,k,39+16*j+m*5+i*2,135+i*10+noise(m,j)%3);
    });
    for(let i=0;i<2;i++){
      line(92,154+i*5,104,160-i*7,navy,2);
      e(92,154+i*5,3,2,red);e(92,154+i*5,1,1,cream);
    }
    // A book under a little peaked roof, and a bench facing the sea.
    a.d.translate(-30,0);
    e(276,136,24,4,'#496d53');box(272,107,9,30,walnut,ink,amber);
    box(255,99,42,24,'#945d3e');box(253,120,46,5,amber);
    for(const x of [257,276]){
      box(x,104,19,16,cream,'#a16d43');r(x+2,107,13,1,'#c89757');
      r(x+3,111,10,1,'#c89757');r(x+3,114,8,1,'#c89757');
    }
    bloom(a,'poppy',286,118);
    f([[249,102],[276,85],[303,102]],ink);f([[251,100],[276,87],[301,100]],teal);r(250,100,52,2,sky);
    a.d.restore();
    if(props.bench){
      e(244,210,38,6,'#546c47');
      for(const u of [217,266])box(u,181,6,30,walnut);
      for(const v of [179,187,197,201])box(210,v,69,7,'#b77448',ink,'#ffcf8c');
    }
    if(t.night)r(0,76,w,h-76,'#14224c6e');
    return (d,p,c)=>{
      glints(p.rect,202,c);
      const visits=FarmElsewhere.ui.get('gardenVisits',[]);
      // Keep a small sprig from each visit here. The whole collection fits in the book.
      for(let i=0;i<Math.min(visits.length,5);i++){
        const entry=visits[visits.length-1-i];
        bloom({r:p.rect},entry.kind,192-i*8,119+i%2*2);
      }
    };
  }
  function car({r,e,box,f},x,y){
    e(x,y,53,6,'#25193178');
    box(x-49,y-26,100,20,'#c44a48',ink,'#ff8872');r(x-45,y-18,91,3,'#ec6753');
    f([[x-35,y-26],[x-23,y-46],[x+20,y-46],[x+38,y-26]],ink);
    f([[x-31,y-26],[x-22,y-43],[x+17,y-43],[x+33,y-26]],'#7893ad');
    r(x-3,y-44,4,20,ink);r(x-28,y-26,60,3,red);r(x-3,y-26,1,19,walnut);
    for(const a of [-30,29]){e(x+a,y-9,10,10,ink);e(x+a,y-9,6,6,'#7c7a84');e(x+a,y-9,4,4,cream);}
    r(x+41,y-23,8,6,gold);r(x-47,y-23,5,5,'#fa573f');
  }
  function california(a){
    const {r,w,h,e,box,f,sign,horizon,table,books,line}=a;
    horizon(76,true);r(0,67,w,h-67,'#4b4057');
    for(let i=0;i<300;i++)r(noise(3,i)%w,68+noise(i,5)%(h-68),1+i%4,1,i%2?'#493d56':'#5c5061');
    for(let i=0;i<7;i++)line(i*70-35,138,i*70-17,87,'#af8a84',2);
    for(let x=5;x<w;x+=28)r(x,161,16,2,'#d4b58d');
    car(a,82,125);
    f([[131,102],[178,93],[184,122],[131,108]],'#fff1a938');
    box(207,54,100,61,red,navy,cream);r(208,91,98,13,'#ebe1b3');
    box(200,44,114,14,'#e16954');r(203,48,108,3,gold);
    for(let x=213;x<300;x+=19){box(x,62,17,26,'#ee9041');r(x+1,64,14,8,gold);r(x+8,62,1,24,walnut);}
    box(246,61,22,53,teal);r(248,64,18,23,gold);r(261,91,3,2,cream);
    sign(257,31,'BREAKFAST',red);
    box(353,38,99,78,'#be744f',navy,'#efb367');
    for(let y=43;y<112;y+=7)r(354,y,97,1,'#9f6045');
    box(346,32,113,9,teal,navy,sky);windowAt(362,51);windowAt(417,51);
    function windowAt(x,y){
      box(x,y,24,31,amber);r(x+2,y+2,20,25,gold);r(x+11,y+1,2,28,walnut);r(x,y+14,23,2,walnut);
      r(x+5,y+9,5,1,cream);r(x+8,y+6,1,4,cream);
    }
    box(389,64,25,52,teal);box(392,68,19,14,gold);r(408,94,3,3,gold);
    box(381,115,42,6,walnut,navy,cream);sign(402,26,'APARTMENT',teal);
    table(277,201,64);books(254,172,9);box(285,169,15,12,cream);
    return (d,p,c)=>{
      for(let j=0;j<11;j++)p.rect((j*73+Math.floor(c*7))%w,53+j%2*4,3,2,j%2?red:gold);
      p.rect(204,48,106,2,Math.sin(c*1.5)>.96?red:cream);
    };
  }

  function apartment(a){
    const {r,e,h,w,room,window,box,text,table,stamp,books,rug}=a;
    room('#e0b781','#eed398',0,66);
    window(99,13,40,39,true);window(197,13,40,39,true);
    box(24,15,54,33,'#7c4a40',walnut,amber);
    for(const x of [26,52]){box(x,17,23,28,'#b56848',walnut);r(x+17,31,3,3,gold);}
    box(20,62,66,38,walnut);box(18,58,70,12,'#e0a76d',walnut,cream);
    for(const x of [23,54])box(x,71,29,26,'#b86942',walnut,amber);
    box(29,57,21,6,navy);e(39,51,9,7,teal);box(34,42,10,4,gold);
    r(47,47,6,3,ink);r(51,45,3,5,ink);
    for(const x of [62,72]){box(x,50,7,11,red);e(x+3,50,3,1,cream);}
    box(146,12,40,43,cream,walnut,gold);r(151,17,30,12,teal);text(166,20,'MAY');
    for(let i=0;i<21;i++)r(152+i%7*4,32+Math.floor(i/7)*7,3,3,i%6?amber:red);
    stamp('shelf',258,99);stamp('shelf',278,99);
    box(222,79,28,18,amber,walnut,gold);r(231,54,4,26,ink);
    e(233,50,8,7,gold);box(222,40,23,12,amber,ink,gold);r(219,50,29,3,gold);
    rug(82,130,133,38,['#884660','#b77066','#f6d478']);
    box(27,145,73,48,navy);box(29,147,69,40,'#396367',navy,'#549482');
    for(const x of [33,64])box(x,163,31,18,'#45877f',navy,'#669d8f');
    box(32,150,18,16,red);r(37,152,7,10,gold);
    table(243,198,79);books(211,171,5);box(245,155,27,22,red);
    box(243,154,14,20,cream);box(256,153,14,20,cream);
    for(let i=0;i<4;i++){r(245,157+i*4,9,1,walnut);r(259,156+i*4,7,1,walnut);}
    return (d,p,c,now,sprites)=>{
      for(let i=0;i<3;i++)p.rect(36+4*i+Math.sin(c*2+i),40-(c*4+4*i)%13,2,3,'#fff7cf8a');
      if(FarmElsewhere.ui.get('lamp',true))p.ellipse(233,51,22,23,'#ffdb6d44');
      else sprites.push({y:h+1,draw:()=>p.rect(0,0,w,h,'#18174a73')});
    };
  }
  function bell({r,e,f,box},x,y){
    box(x-25,y-38,50,7,amber,ink,gold);r(x-2,y-34,4,9,walnut);
    e(x,y-5,5,5,walnut);e(x,y-5,3,3,gold);
    f([[x-17,y-8],[x-12,y-24],[x-6,y-30],[x+6,y-30],[x+12,y-24],[x+17,y-8]],ink);
    f([[x-15,y-8],[x-11,y-23],[x-5,y-29],[x+5,y-29],[x+11,y-23],[x+15,y-8]],amber);
    r(x-6,y-24,6,14,gold);box(x-20,y-11,40,6,gold,walnut,cream);
  }
  function trading(a){
    const {r,w,e,box,room,sign,table,text}=a;
    room('#737599','#9d9daf',0,76);
    r(7,7,w-14,31,navy);
    for(let i=0;i<38;i++){
      const x=9+i*9,top=10+noise(i,2)%12;
      r(x,top,8,38-top,'#494c72');for(let j=0;j<3;j++)r(x+j*2,top+2+j%2*4,1,2,gold);
    }
    table(72,108,109);
    for(let j=0;j<3;j++){
      const x=21+j*35;box(x,44,33,38,'#193446',ink);r(x+13,81,6,7,ink);
      for(let i=0;i<13;i++)r(x+4+i*2,70-i*(j===1?.55:.28)-noise(j,i)%10,2,3,i%3?'#7fd989':'#ea816d');
      text(x+16,48,['OPEN','CLOSE','OPEN'][j],gold);
    }
    box(184,50,82,57,walnut,navy,amber);bell(a,225,104);sign(225,43,'NYSE',teal);
    table(318,108,42);
    for(const x of [306,318]){box(x,71,13,17,cream);r(x+2,73,9,4,red);r(x+3,80,7,2,navy);}
    table(89,199,70);box(67,158,32,24,teal);e(83,159,11,4,cream);
    r(84,158,20,7,cream);r(103,159,10,24,cream);for(let i=0;i<5;i++)r(105,161+4*i,6,1,red);
    return (d,p,c)=>{
      for(let i=0;i<30;i++){
        const x=(i*29+Math.floor(c*9))%(w-25)+8;
        p.rect(x,32,9+i%4,2,i%3?'#79d7a2':'#ffa687');
      }
    };
  }
  function escondido(a){
    const {r,e,room,box,rug,books,crate,text}=a;
    room('#d5b975','#efd389',0,66);
    a.window(230,14,23,39);a.window(93,14,39,39);
    crate(28,70,'TX');crate(58,66,'BOOKS');crate(42,46,'LUNA');books(81,70,6);
    box(163,22,17,68,'#f8e7c5',walnut);
    for(let i=0;i<15;i++)r(164,25+i*4,i%4?4:8,1,ink);
    r(169,69,10,2,red);
    box(257,41,58,17,amber);for(let x=264;x<310;x+=13){r(x,49,2,15,ink);r(x-4,62,5,2,ink);}
    rug(34,161,88,37);
    for(let i=0;i<4;i++){
      const x=54+i*12,y=i===3?165:176;
      box(x,y,13,13,[red,green,teal,amber][i]);text(x+6,y+4,'LUNA'[i]);
    }
    // Open patio with a strip of lawn and the tree just outside the door.
    box(218,139,125,88,'#add970',walnut);
    for(let j=0;j<6;j++)for(let i=0;i<9;i++){
      const x=219+i*13,y=140+j*14;
      if(i===0||j===0||j===5)r(x,y,12,13,'#dcab78');
    }
    a.flowers(233,163,3);a.flowers(310,198,4);
    e(277,191,42,10,'#96a34b');box(272,149,10,45,walnut);
    for(let i=0;i<6;i++){
      const x=277+24*Math.sin(i),y=139+15*Math.cos(i);
      e(x,y,16,15,green);e(x-1,y-3,14,11,'#76b944');
      e(x-5,y+5,4,4,'#d9772c');e(x-6,y+4,3,3,'#ffb537');r(x-7,y-1,2,2,'#2b7b39');
    }
    window.FarmEscondidoArt?.front?.(a);
    return (d,p,c)=>p.rect(98+Math.sin(c)*9,48,8,1,cream);
  }
  function carolina(a){
    const {r,e,f,room,box,table,rug,window,stamp,sign}=a;
    room('#ba6451','#d7815a',0,75);rug(87,170,133,36,['#22474e','#327157','#77ae6d']);
    for(let x=122;x<255;x+=25)stamp('pine',x,64);
    for(let x=116;x<255;x+=8){r(x,55,3,3,x%3?gold:cream);r(x+1,54,1,5,cream);}
    r(63,94,17,39,walnut);
    for(let j=3;j>=0;j--){
      const y=22+19*j,w=14+j*9;
      f([[72,y],[72+w,y+37],[72,y+43],[72-w,y+37]],'#164a42');
      f([[72,y],[72+w-4,y+35],[72,y+39],[72-w+3,y+35]],'#287051');
      f([[72,y],[68,y+34],[72-w+5,y+34]],'#4b9953');
      for(let i=0;i<7;i++)e(72+(i-3)*w*.22,y+28+(i%3)*2,2,2,[red,cream,gold][i%3]);
    }
    r(69,15,6,17,gold);r(63,21,18,5,gold);
    for(const [i,x] of [35,59,82].entries()){box(x,114+i*2,22,18,[red,teal,amber][i]);r(x+8,115+i*2,4,16,gold);r(x+1,120+i*2,20,3,gold);}
    table(204,110,52);box(192,73,23,18,cream);
    f([[192,73],[204,84],[215,73]],'#ebb26e');e(203,82,3,3,red);
    window(277,37,72,63,true);sign(311,101,'NOEL',green);
    table(298,211,85);e(293,189,12,7,cream);e(293,188,8,5,'#f1bf76');r(273,181,2,14,snow);r(312,181,2,14,snow);
    box(323,178,10,10,teal);e(328,178,4,2,cream);
    return (d,p,c)=>{
      if(FarmLife.get('wrap',false))for(let i=0;i<8;i++)p.rect(65+i,117,1,16,i%2?'#dc7894':'#81c8df');
      for(let i=0;i<17;i++)p.rect(282+noise(i,5)%60,41+(i*3+c*10)%54,2,2,snow);
      for(let i=0;i<16;i++){
        const x=72+Math.sin(i*7)*(10+i),y=42+i*5;
        if(Math.sin(c*2+i)>0)p.ellipse(x,y,2,2,gold);
      }
    };
  }
  const scenes={neighborhood,grandma,briarwood:(a,t)=>farm(a,t,false),oakhurst:(a,t)=>farm(a,t,true),
    elsewhen:station,edmonton,santabarbara:santa,garden,california,apartment,trading,escondido,carolina};
  function paint(floor,id,t,targets,props={stone:true,bench:true}){
    const a=kit(floor),motion=scenes[id](a,t,props);
    const back=targets.find(q=>q.id==='exit');
    if(back.dir==='down'){
      a.sign(back.x,back.y-6,back.to==='elsewhen'?'ELSEWHEN':back.to==='grandma'?'GRANDMA':back.to==='california'?'DINER':back.to==='santabarbara'?'CAMPUS':'ROAD',teal);
      a.f([[back.x-4,back.y+9],[back.x+5,back.y+9],[back.x,back.y+14]],gold);
    }
    return motion;
  }
  return {paint,stops,kit,doorNote,markings,swing,car,bell,coast,glints,bloom};
})();
