/* A ribbon of road assembled from shallow strips. Only the nearest
   part of the route and the visible sky are painted. All distances in
   the renderer are independent of the device pixel ratio or frame rate. */
'use strict';
window.FarmCoastArt=(()=>{
  const ink='#191b31',mist='#ffedc3',sun='#ffcb73',glass='#5c92a5',frost='#ebf1dc',lamp='#ffec8c',red='#ff5850';
  const palettes=[
    ['#141630','#252847','#41406d','#936079','#1d203d','#2a3149','#293858','#353e5b','#404864'],
    ['#24214b','#3c3a6f','#885889','#ee9981','#312e4b','#443b5a','#315670','#4e5269','#565973'],
    ['#6a5b93','#bf818c','#e8a47d','#ffd297','#4f4662','#744d65','#4e8696','#696078','#73697d'],
    ['#6d9ab8','#98bbcf','#f5c69b','#fee2a4','#415c62','#557263','#5a9ba5','#676a76','#727582'],
    ['#575c94','#bf6f8c','#f58b6c','#ffc35e','#4d3d57','#805357','#64718c','#61546a','#705f77'],
    ['#383461','#744671','#bb5c73','#e09577','#332940','#473449','#364764','#444359','#4b475f'],
    ['#232845','#424671','#645781','#aa6481','#262642','#423652','#2b4260','#383854','#3e405c'],
    ['#0c1329','#1e2344','#373458','#55446d','#171c32','#2c2b42','#233250','#303452','#3b405c']
  ];
  const noise=(i,j)=>FarmArt.noise(i,j);
  const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
  function paintCar(a,x,y,k,direction,shade='#993b43',braking=false){
    const {r,e}=a;
    const w=Math.round(37*k),h=Math.round(23*k);
    if(w<3){r(x,y,2,1,red);return;}
    const t=(u,v,z,n,c)=>r(x+(u-18)*k+direction*(22-v)*.12,y+(v-22)*k,Math.max(1,z*k),Math.max(1,n*k),c);
    e(x,y,w*.62,h*.16,'#11182ba6');
    t(1,10,34,12,ink);t(5,5,26,8,ink);t(8,2,20,4,ink);t(10,1,16,1,ink);
    t(3,10,30,10,shade);t(6,6,24,9,shade);t(9,3,18,4,shade);
    t(9,2,18,2,'#ffa76a');t(7,5,22,7,ink);t(9,6,18,4,'#405273');
    t(13,7,4,3,'#536580');t(9,6,6,1,'#7ea4b3');t(21,6,5,2,'#87a3ae');
    t(1,9,5,2,ink);t(30,9,5,2,ink);t(3,12,30,1,'#dc775a');t(3,18,30,2,'#74768b');
    t(2,20,6,3,ink);t(28,20,6,3,ink);t(10,14,16,1,ink);t(15,15,6,3,'#fadf9e');
    for(const u of [3,26]){
      t(u,14,7,3,red);t(u+1,14,5,1,braking?mist:'#ff9c63');
      if(braking)e(x+(u-15)*k,y-7*k,7*k,5*k,'#ff575044');
    }
  }
  function tree(a,x,y,k,kind,col){
    const {r,f,e,line}=a;
    if(k<.12){r(x,y-3,2,3,col);return;}
    const h=k*48;
    r(x-2*k,y-h,4*k,h,ink);
    if(kind===0){
      for(const m of [-1,1])for(let i=0;i<3;i++){
        const v=y-h+(i-1)*7*k;
        line(x,y-h,x+m*11*k,v,col,Math.max(1,4*k));
        line(x+m*10*k,v,x+m*17*k,v+4*k,col,Math.max(1,2*k));
      }
    }else if(kind===1){
      e(x,y-h+9*k,13*k,11*k,col);e(x-12*k,y-h+14*k,8*k,9*k,col);e(x+10*k,y-h+14*k,10*k,8*k,col);
      for(let i=0;i<6;i++)e(x+k*(noise(i,44)%24-12),y-h+k*(noise(i,3)%14+5),2*k,2*k,'#d5754d');
    }else{
      for(let i=0;i<3;i++)f([[x,y-h*(1.2-i*.22)],[x-(8+3*i)*k,y-h*(.77-i*.22)],[x+(8+3*i)*k,y-h*(.77-i*.22)]],col);
    }
  }
  function vista(a,leg,D,angle){
    const {w,r,e,f}=a,col=palettes[leg];
    a.fade(0,46,col.slice(0,4));
    const moon=leg===0||leg>=6,light=moon?mist:sun;
    const sx=clamp(Math.round((leg<4?126:55)-angle*.12),23,w-20),sy=[19,38,39,24,35,41,25,20][leg];
    if(moon||leg===1)for(let j=0;j<70;j++)r((noise(j,220)+w-Math.floor(angle*.05))%w,noise(j,881)%37,1,1,j%5?'#ffdfb588':mist);
    e(sx,sy,18,18,'#ffe69515');e(sx,sy,13,13,'#ffe69528');e(sx,sy,moon?6:11,moon?6:11,light);
    if(moon)e(sx-3,sy-1,5,5,col[1]);
    if(!moon)for(let i=0;i<8;i++){
      const u=((w*3+noise(i,24)-angle*.17-D*.03)%(w+35))-20,y=11+noise(i,34)%25;
      r(u,y,14+i*3,2,'#fff4c360');r(u+6,y-1,12,1,'#fff4c330');
    }
    for(const far of [1,0]){
      const horizon=45,coast=[0,1,3,4,7].includes(leg);
      for(let x=0;x<w;x++){
        const z=(x+angle*(far?.15:.28)+D*.007+leg*63);
        const ht=coast&&((leg<4?x:w-x)<w*.43)?0:Math.floor((12+7*Math.sin(z*.063)+2*Math.sin(z*.32)+4*Math.cos(z*.117))*(far?.92:.64));
        if(ht>0)r(x,horizon-ht,1,ht+2,far?col[5]:col[4]);
      }
    }
    for(let i=0;i<16;i++){
      const x=Math.round(w*.46+i*6-angle*.15),level=36+noise(i,leg)%7;
      r(x,level,5,48-level,col[4]);
      if(i%3)r(x+1,level+2,2,1,sun);
    }
    return col;
  }
  const curve=(leg,d)=>Math.sin(d*.018+leg*1.81)*13+Math.sin(d*.0057+leg)*28+Math.sin(d*.041)*3;
  const dx=(leg,d,z)=>curve(leg,d+z)-curve(leg,d);
  function road(c,state){
    const a=FarmPlacesArt.kit(c),{w,h,r,f,e,line,box,text}=a;
    const {leg,dist:D,lane,turn,markers,paused}=state;
    const light=leg===0||leg>=5,sea=[0,1,3,4,7].includes(leg),angle=curve(leg,D);
    const col=vista(a,leg,D,angle),top=45,bottom=h+7,trace=[];
    const center=(q,z)=>w*.5+dx(leg,D,z)*(.4+.6*q)-lane*(5+13*q);
    const scale=z=>18/(18+z);
    function at(z,u){
      const q=scale(z);
      return {q,x:center(q,z)+u*(2+q*99),y:top+q*(bottom-top)};
    }
    for(let y=top;y<h;y++){
      const q=(y-top+1)/(bottom-top),z=Math.min(220,18/q-18),x=center(q,z),hw=2+99*q;
      const n=(Math.floor((D+z)*.19)%2);
      r(0,y,w,1,col[4+n]);
      if(sea){
        const edge=leg<4?x-hw*1.35:x+hw*1.35;
        if(leg<4)r(0,y,Math.max(0,edge),1,col[6]);else r(edge,y,w,1,col[6]);
        if(y%2)r(leg<4?edge*.4:w-(w-edge)*.4,y,Math.max(1,5+Math.sin(y*4+D*.12)*4),1,'#ffdf8880');
      }
      r(x-hw-3*q-1,y,2*hw+6*q+2,1,n?'#ffcf89':'#b95352');
      r(x-hw,y,hw*2,1,col[7+n]);
      for(const sign of [-1,1]){
        r(x+sign*hw*.954,y,1+q,1,'#ecd4a2');
        if((D+z)%10<4.5)r(x+sign*hw*.316,y,1+q,1,'#f2dca1');
      }
      if(light&&q>.15){
        const beam=Math.max(0,(.98-q)*.45);
        r(x+lane*hw*.58-hw*beam-7,y,hw*beam*2+14,1,q>.36?'#fff3b226':'#fff3b212');
      }
    }
    const props=[];
    for(let i=Math.ceil(D/10);i<(D+175)/10;i++){
      const z=i*10-D;
      for(const side of [-1,1]){
        const {x,y,q}=at(z,side*(i%3?1.09:1.36));
        if(x<-17||x>w+17)continue;
        props.push([z,()=>{
          const treeSide=sea?(leg<4?1:-1):side;
          if(side===treeSide&&!(i%3))tree(a,x,y,q,leg===2||leg===5?1:leg===6?2:0,col[4]);
          else if(leg===3||leg===6){
            r(x-q,y-47*q,2*q,47*q,ink);r(x+(side<0?0:-9*q),y-47*q,9*q,2*q,ink);
            const bulb=x-side*8*q;e(bulb,y-45*q,2*q,2*q,lamp);if(light)e(bulb,y-45*q,6*q,6*q,'#ffb24322');
          }else{
            r(x-q,y-12*q,2*q+1,12*q,ink);r(x-q,y-12*q,2*q+1,4*q,side<0?mist:sun);
          }
        }]);
      }
    }
    for(const m of markers){
      const z=m.at-D;if(m.hit||z<-1||z>140)continue;
      const {x,y,q}=at(z,m.lane*.636);
      props.push([z,()=>{
        const b=Math.max(3,Math.floor(10*q)),yc=y-12*q-2;
        e(x,yc,b*1.25,b*1.25,'#fff0923f');e(x,y,b,Math.max(1,b/4),'#130e2888');
        box(x-b,yc-b*.7,b*2+1,b*1.4+1,m.gold?lamp:mist,ink,red);
        line(x-b+1,yc-b*.7+1,x,yc+1,red);line(x,yc+1,x+b-1,yc-b*.7+1,red);
      }]);
    }
    props.sort((a,b)=>b[0]-a[0]);for(const [,paint] of props)paint();
    const carX=at(3.5,lane*.636).x;
    paintCar(a,carX,h-6,1,turn,'#a33f45',paused);
    for(let i=0;i<markers.length;i++){
      const m=markers[i];box(5+i*7,5,6,5,m.hit?(m.gold?sun:mist):D>m.at?col[1]:ink,ink);
    }
    const next=markers.find(m=>!m.hit&&m.at>D+1);
    if(next){
      box(w-43,3,40,14,'#225656',ink,mist);
      text(w-23,8,['LEFT','CENTER','RIGHT'][next.lane+1]);
    }
    if(paused){box(w/2-26,51,52,15,ink,ink,glass);text(w/2,56,'PAUSED',mist);}
  }
  return {road,tree,paintCar,ray:lamp};
})();

/* The road at walking speed. At each stop the panoramas and the pictures
   pasted into the glove-box album use the very same buildings and props. */
window.FarmCoastScenes=(()=>{
  const kit=FarmPlacesArt.kit;
  const ink='#22223c',plum='#4c3651',wood='#904e39',red='#c14d46',peach='#fb9f60',
    gold='#ffcc70',egg='#ffedb9',milk='#fff5d9',mint='#a3d5bd',blue='#396b85',jade='#337670',denim='#45638d';
  const keys=['turnout','grove','station','breakfast','library','laundry','sky','porch'];
  const inside=key=>['breakfast','flat','laundry','porch'].includes(key);
  const noise=(i,j)=>FarmArt.noise(i,j);
  const star=(a,x,y,c=egg)=>{a.r(x-2,y,5,1,c);a.r(x,y-2,1,5,c);a.r(x,y,1,1,milk);};
  function flower(a,x,y,f=red){
    const {box,r,e}=a;
    box(x-8,y-9,16,9,f);box(x-10,y-11,20,4,peach);
    for(let i=0;i<5;i++){
      const u=x-8+i*4,v=y-13-noise(i,y)%11;
      r(u,v,1,y-v-11,jade);e(u-2,v,4,2,i%2?'#3d9368':'#70b263');e(u+2,v-1,3,2,'#a4c665');
      if(i%2){e(u,v-4,3,3,milk);r(u,v-4,1,1,gold);}
    }
  }
  function coffee(a,x,y,col=red,hot=false){
    const {r,e,box}=a;
    e(x,y,11,3,wood);e(x,y-1,10,3,milk);
    box(x+4,y-10,6,6,milk);r(x+4,y-8,4,2,wood);
    box(x-6,y-12,13,12,milk);r(x-4,y-7,9,2,col);e(x,y-11,6,2,egg);e(x,y-11,5,1,wood);
    if(hot)for(let i=0;i<6;i++)r(x+(i>>1)%2,y-15-i,2,1,'#fff4ddac');
  }
  function keyring(a,x,y){
    const {r,e,box}=a;
    for(let i=0;i<2;i++){
      const u=x+10*i-5,v=y-3*i;
      e(u,v,5,5,wood);e(u,v,4,4,i?peach:gold);e(u,v,2,2,ink);
      box(u-2,v+4,5,11,i?peach:gold,wood);r(u+2,v+10,3,2,gold);r(u+2,v+13,2,1,peach);
    }
    r(x-4,y-4,9,2,egg);r(x-5,y-2,1,4,gold);
  }
  function book(a,x,y,w=41,h=21,binding=red){
    const {box,r}=a;
    const half=Math.floor(w/2);
    box(x-half-2,y-h-1,w+4,h+4,binding);
    for(const u of [x-half,x]){
      box(u,y-h-2,half+1,h+1,milk,wood,egg);
      for(let i=0;i<h-6;i+=3)r(u+3,y-h+1+i,half-5-i%4,1,i===9?red:'#cca773');
    }
    r(x,y-h-1,1,h,peach);r(x+4,y-6,2,9,blue);
  }
  function keyCoat(a,x,y){
    const {r,box,line,e}=a;
    e(x,y,20,3,'#48233a66');box(x-2,y-43,5,43,wood);box(x-15,y-38,31,4,wood,ink,peach);
    line(x-10,y-37,x+8,y-35,plum,3);line(x+6,y-34,x+15,y-14,plum,6);line(x-8,y-34,x-16,y-12,plum,6);
    box(x-9,y-33,21,30,blue);r(x-6,y-31,5,27,denim);r(x+2,y-30,2,27,mint);
    for(let i=0;i<3;i++)r(x+4,y-28+i*8,2,2,gold);
    keyring(a,x+13,y-36);
  }
  function streetlight(a,x,y,k=1){
    const {e,r,box,line}=a,h=63*k;
    box(x-2,y-h,5,h,denim);box(x-5,y-7,11,7,ink);line(x,y-h+9,x+9,y-h,ink,2);
    box(x-1,y-h-3,21,4,ink);box(x+9,y-h-5,14,8,blue);r(x+11,y-h,10,3,egg);
    for(let i=0;i<3;i++)e(x+16,y-h+2,17-i*5,14-i*4,'#ffdf7525');
    a.f([[x+10,y-h+3],[x+21,y-h+3],[x+43,y],[x-8,y]],'#ffda731b');e(x+17,y,23,3,'#ffdb7252');
  }
  function bungalow(a,x,y,n,windows=true){
    const {r,box}=a;
    const w=7+n%7,h=6+n%12;
    box(x-w,y-h,2*w,h+1,plum,ink);box(x-w-1,y-h-1,2*w+2,3,ink,ink);
    if(windows)for(let i=0;i<3;i++)if(n+i&2)r(x-w+3+i*4,y-h+4,2,3,n%3?peach:gold);
  }
  function horizon(a,key,y,t=0){
    const {w,r,fade,e,f,line,box}=a;
    const day=key==='pools'||key==='breakfast'||key==='flat',dawn=key==='grove'||key==='station';
    const sun=day||dawn||key==='library';
    const palette=day?['#629cc0','#7cc0d5','#a0dbdb','#ffdda2']:
      key==='station'?['#606099','#ac7197','#f4907c','#ffc77b']:
      dawn?['#323463','#6f5584','#b26b8b','#ffad78']:
      key==='library'?['#645282','#a66075','#f48164','#fdb965']:
      ['#161f44','#263360','#4b5283','#b1748b'];
    fade(0,y,palette);
    if(!day&&key!=='library')for(let i=0;i<w/3;i++){
      const x=noise(i,222)%w,k=noise(i,333)%Math.max(y-14,1);
      if(i%32===0)star(a,x,k,gold);else r(x,k,1,1,i%4?'#ffe2bf99':egg);
    }
    const u=Math.round(w*.71),v=Math.round(y*(sun?.39:.26));
    for(let i=0;i<3;i++)e(u,v,22-i*5,22-i*5,'#ffdd7425');
    e(u,v,sun?11:7,sun?11:7,sun?gold:egg);
    if(!sun)e(u-2,v-2,6,6,palette[1]);
    if(sun)for(let i=0;i<9;i++){
      const x=Math.round((t*2+noise(i,344))%(w+36))-36,k=noise(i,432)%Math.floor(y*.6)+7;
      r(x,k,11+i*5,2,'#fff2c575');r(x+8,k-2,15,2,'#fff4ca50');
    }
    const water=['turnout','pools','breakfast','flat'].includes(key);
    if(water){
      fade(y-18,y,sun?['#477e9d','#5aa9b0','#71bbc0','#bce0cc']:['#2b3f63','#37547b','#4a638a','#536987']);
      for(let i=0;i<w*.5;i++){
        const x=Math.round((noise(45,i)+7*t)%(w+7))-7,b=y-16+noise(32,i)%16;
        r(x,b,1+i%7,1,Math.abs(x-u)<13?gold:'#d2f2e95c');
      }
    }
    if(!day){
      for(let i=0;i<2;i++){
        const edge=water?w*.52:w;
        const pts=[[0,y]];
        for(let x=0;x<=edge+6;x+=8)pts.push([x,y-6-noise(x,i)%9-(1-i)*9-6*Math.sin(x*.063+i)]);
        pts.push([edge+12,y]);f(pts,i?sun?'#6c555c':'#2e3151':sun?'#935f63':'#48395c');
      }
      for(let i=0;i<w/17;i++){
        const x=i*14+5;
        if(!water||x<w*.48)bungalow(a,x,y,noise(i,11)%26,!sun||dawn);
      }
    }
    if(key==='pools'){
      for(const [p,k] of [[.21,1],[.52,.58]]){
        const x=Math.round(w*p);
        line(x,y-13,x,y-13-21*k,wood);
        f([[x+1,y-14],[x+1,y-14-20*k],[x+13*k,y-14]],milk);r(x-5*k,y-13,18*k,2,red);
      }
    }
    if(key==='station'){
      for(let i=0;i<2;i++){r(0,y-2+i*5,w,3,ink);r(0,y-2+i*5,w,1,egg);}
      for(let x=8;x<w;x+=72){r(x,y-35,2,34,ink);r(x-6,y-34,13,2,ink);}
      r(0,y-31,w,1,plum);
    }
    if(key==='grove')for(let x=8;x<w;x+=31)FarmCoastArt.tree(a,x,y,.68+noise(8,x)%3*.1,1,'#264346');
    if(key==='turnout'||key==='pools')for(let x of [11,w-23])FarmCoastArt.tree(a,x,y,.99,0,key==='pools'?jade:'#202342');
  }
  function checker(a,y,key){
    const {w,h,r}=a,dim=key==='laundry';
    r(0,y,w,h-y,dim?'#544c66':'#c07c61');
    for(let j=y;j<h;j+=13)for(let i=0;i<w;i+=13){
      const even=(i/13+(j-y)/13)%2===0;
      r(i,j,12,12,dim?even?'#71698a':'#5d5d80':even?'#de9572':'#f1be84');
      r(i,j,12,1,dim?'#79718a':'#ffd49e');
    }
  }
  function interior(a,key){
    const {w,h,r,box,line,plank,rug,sign,e}=a,night=key==='porch'||key==='laundry';
    const wash=key==='laundry',diner=key==='breakfast',flat=key==='flat';
    r(0,0,w,h,night?plum:wood);
    plank(0,83,w,h-83,flat?['#a05d49','#d78960','#fac578']:['#552f43','#81505d','#a5665d']);
    if(diner||wash)checker(a,83,key);
    for(let x=0;x<w;x+=9){r(x,6,8,77,wash?'#43516d':night?'#663e59':flat?'#f2be72':'#bf574a');r(x,6,1,77,night?'#725069':'#ffbd74');}
    box(2,0,w-4,7,night?'#56506c':peach);
    const panel=document.createElement('canvas');panel.width=w;panel.height=50;
    horizon(kit(panel),key,50);
    for(let x=26;x<w;x+=99){
      box(x-4,14,102,59,wood);a.d.drawImage(panel,x,0,94,50,x,18,94,50);
      for(let j=0;j<3;j++)box(x-2+47*j,17,4,52,gold);
      for(let i=0;i<6;i++)line(x+11+i*13,57,x+4+i*13,67,'#fff4c03c',3);
      box(x-6,68,106,5,peach,ink,egg);
      if(!wash){
        for(let i=0;i<5;i++)box(x-4+i*20,9,21,14,i%2?red:egg);
      }
    }
    box(0,78,w,7,wood,plum,peach);
    for(const x of [108,w-109]){
      r(x,4,2,22,ink);e(x+1,25,12,6,ink);e(x+1,24,10,5,jade);e(x+1,28,8,2,egg);
      e(x+1,32,23,22,'#ffdf6528');e(x+1,32,15,13,'#ffef7540');
      a.f([[x-8,28],[x+10,28],[x+42,136],[x-40,136]],'#ffcd6717');
    }
    if(!diner&&!wash)rug(115,133,121,42,flat?['#306061','#5aa087','#f6ba60']:['#6e3658','#a24556','#ec9c5c']);
    box(1,1,8,h-2,wood,plum,peach);box(w-9,1,8,h-2,wood,plum,peach);
    box(0,h-9,w,9,wood,ink,gold);
    if(wash||diner)sign(w/2,6,wash?'LAST WASH':'SUN-UP CAFE',wash?blue:red);
  }
  function exterior(a,key){
    const {w,h,r,e,box}=a,beach=key==='pools',night=key==='turnout'||key==='sky';
    horizon(a,key,84);
    const palette=beach?['#e8b66e','#fee0a2','#d08a56']:key==='station'?['#855e63','#9f6c58','#d59364']:
      key==='grove'?['#72505f','#8b5e60','#ba795c']:night?['#373558','#414364','#505273']:['#914b55','#a85d57','#c2775c'];
    r(0,84,w,h-84,palette[1]);r(0,84,w,7,palette[0]);
    for(let i=0;i<630;i++){
      const x=noise(i,923)%w,y=85+noise(i,497)%(h-85);
      r(x,y,i%8+1,1,palette[i%3]);
      if(beach&&i%29===0)e(x,y,2,1,egg);
    }
    if(beach){
      for(let i=0;i<2;i++){
        const x=i?316:28;
        for(let j=0;j<10;j++){
          const u=x+noise(j,i)%20,v=143+noise(i,j)%15;
          e(u,v,12,5,'#b58d72');e(u,v-2,10,4,'#76bdb2');
        }
      }
    }else{
      if(key==='station'){
        for(let y=99;y<h;y+=15){r(0,y,w,1,palette[0]);r(0,y+1,w,1,palette[2]);}
        for(let x=10;x<w;x+=28)box(x,88,24,4,gold);
      }else{
        for(let x=0;x<w;x+=26)box(x+6,68,5,28,wood,ink,peach);
        for(let y of [71,83])box(0,y,w,6,night?plum:wood,ink,night?denim:peach);
        streetlight(a,107,99);streetlight(a,232,95,.83);
      }
      r(0,h-32,w,32,ink);r(0,h-30,w,30,night?'#22283e':'#4d4454');
      for(let x=3;x<w;x+=24)r(x,h-16,14,2,gold);
    }
  }
  function roadside(a,key,x,y,n){
    const {r,e,box,sign,line,f}=a;
    if(key==='turnout'){
      box(x-20,y-52,41,51,denim);box(x-23,y-57,47,8,blue,ink,mint);
      box(x-17,y-45,34,42,blue);sign(x,y-65,'CALL',blue);
      if(n===3){
        box(x-11,y-42,22,29,'#355066');for(let u of [-9,7])for(let v of [-40,-17])r(x+u,y+v,2,2,egg);
      }else{
        box(x-12,y-42,24,30,'#719db0');box(x-3,y-38,13,8,ink);r(x-1,y-36,8,2,mint);
        for(let i=0;i<3;i++)for(let j=0;j<3;j++)r(x-2+4*i,y-28+5*j,2,2,egg);
        box(x-14,y-40,8,21,ink);box(x-12,y-37,3,15,plum);
        line(x-12,y-21,x-16,y-10,ink);line(x-16,y-10,x-4,y-12,ink);
      }
    }
    if(key==='grove'){
      for(let u of [-32,29])box(x+u,y-48,5,48,wood);
      box(x-37,y-23,74,22,wood,ink,peach);
      for(let i=0;i<9;i++){
        const u=x-36+8*i;
        box(u,y-48,9,7,i%2?milk:red);r(u,y-41,8,3,i%2?egg:peach);
        for(let j=0;j<2;j++){e(u+5,y-30+6*j,4,4,'#b24828');e(u+5,y-31+6*j,3,3,j?gold:peach);r(u+4,y-32+6*j,2,1,egg);}
      }
      sign(x,y-58,'ORANGES',jade);sign(x,y-19,'3 FOR 1',red);
    }
    if(key==='station'){
      for(let u of [-30,26])box(x+u,y-48,6,48,wood);
      box(x-37,y-49,74,41,ink,plum,gold);
      for(let i=0;i<3;i++){a.text(x-10,y-37+9*i,['650','715','735'][i]);a.text(x+15,y-37+9*i,'P '+(i+1),gold);}
      e(x,y-51,15,15,plum);e(x,y-51,12,12,egg);line(x,y-51,x-1,y-42,ink,2);line(x,y-51,x+8,y-52,ink);r(x,y-51,2,2,red);
    }
    if(key==='library'||key==='flat'){
      box(x-33,y-51,66,49,wood,ink,peach);
      for(let i=0;i<3;i++){
        const v=y-48+i*15;
        box(x-30,v,60,14,plum);a.books(x-28,v+13,12+i);
      }
      a.sign(x,y-60,'BORROW',blue);
    }
    if(key==='laundry'){
      box(x-33,y-40,66,39,blue,ink,mint);
      for(let i=0;i<5;i++)box(x-30+12*i,y-35,11,17,'#34576c');
      for(let i=0;i<4;i++){
        const u=x-21+i*14,v=y-40+i%2*4;
        box(u,v,8,14,[red,blue,gold,mint][i]);box(u-5,v+11,13,8,[red,blue,gold,mint][i]);r(u,v+3,7,2,egg);
      }
      sign(x,y-56,'LOST - FOUND',red);
    }
    if(key==='sky'){
      box(x-3,y-44,7,43,wood);box(x-33,y-55,66,42,'#293763',ink,gold);
      for(let i=0;i<22;i++)r(x-29+noise(i,101)%58,y-50+noise(i,10)%31,1,1,egg);
      let prev=null;
      for(let [u,v] of [[-23,-35],[-8,-44],[12,-37],[17,-27],[-9,-23],[-23,-35]]){
        if(prev)line(x+prev[0],y+prev[1],x+u,y+v,mint);star(a,x+u,y+v);prev=[u,v];
      }
    }
    if(key==='porch'){
      box(x-24,y-61,49,61,wood);box(x-21,y-58,43,55,'#ae6850',plum,peach);
      box(x-13,y-54,26,19,blue);r(x-1,y-53,2,17,peach);r(x-12,y-46,24,2,peach);
      box(x-18,y-30,36,6,wood);keyring(a,x,y-24);e(x+16,y-24,3,3,gold);
    }
    if(key==='breakfast'){
      for(const u of [-36,23]){box(x+u,y-36,14,35,red,ink,peach);box(x+u-2,y-21,18,14,red,ink,peach);}
      a.table(x,y,49);coffee(a,x-15,y-28);coffee(a,x+15,y-28,blue);book(a,x,y-15,22,10);
    }
    if(key==='pools'){
      e(x,y-10,41,13,'#c58865');e(x,y-12,38,12,jade);e(x,y-13,35,10,'#8ccec3');
      for(let i=0;i<32;i++){
        const j=i*.5,d=i*.44;e(x+Math.cos(j)*d,y-13+Math.sin(j)*d*.68,3,3,i%3?red:peach);
      }
      line(x-29,y-10,x-18,y-10,milk);line(x+11,y-17,x+24,y-17,milk);
    }
  }

  function object(a,id,x,y,key){
    const {r,e,f,box,sign,text,line,table,plank}=a;
    const tableBook=()=>{
      table(x,y,46);book(a,x,y-17,27,11);
    };
    e(x,y,23,4,'#34243b50');
    switch(id){
      case 'wheel':FarmCoastArt.paintCar(a,x,y,1.35,0,'#bd4340',true);break;
      case 'coat':keyCoat(a,x,y);break;
      case 'flat':
        box(x-25,y-48,50,48,'#743e3b');
        for(let i=0;i<7;i++)box(x-20,y-7-5*i,40,7,wood,ink,peach);
        sign(x,y-48,'UPSTAIRS',blue);break;
      case 'pools':
        box(x-18,y-54,37,54,wood);box(x-14,y-51,29,49,'#86c5cf');
        r(x-13,y-26,27,10,blue);r(x-13,y-17,27,14,'#f1c874');r(x-12,y-20,17,2,milk);
        sign(x,y-54,'BEACH',jade);break;
      case 'step':a.rug(x-26,y-20,52,21);text(x,y-11,'HOME');break;
      case 'fern':
        table(x,y,51);flower(a,x,y-26);r(x-22,y-31,9,10,'#d8a366');sign(x,y-62,'SUN',jade);break;
      case 'shelf':
        box(x-24,y-39,48,39,wood);
        for(let i=0;i<2;i++){box(x-22,y-35+15*i,44,14,plum);a.books(x-17,y-22+15*i,9);}
        flower(a,x-15,y-39,jade);break;
      case 'grill':
        table(x,y,49);box(x-20,y-30,40,15,egg);for(let i=0;i<3;i++){e(x-9+i*8,y-22,5,4,peach);e(x-9+i*8,y-24,4,3,gold);}coffee(a,x+13,y-26);break;
      case 'window':case 'light':
        table(x,y,52);flower(a,x+14,y-24);coffee(a,x-11,y-19,blue);break;
      case 'kettle':
        table(x,y,52);box(x-14,y-39,19,18,ink);box(x-12,y-37,16,9,peach);e(x-5,y-24,13,9,blue);
        r(x-10,y-30,8,2,mint);line(x+5,y-25,x+13,y-31,blue,4);coffee(a,x+15,y-18);break;
      case 'dryer':case 'washer':
        box(x-24,y-48,48,48,'#81a7b1',ink,milk);
        box(x-21,y-46,42,9,mint);r(x-18,y-43,13,3,blue);
        for(let i=0;i<4;i++)r(x-1+i*5,y-43,3,3,i===2?red:wood);
        e(x,y-19,17,17,ink);e(x,y-19,15,15,egg);e(x,y-19,13,13,denim);
        e(x-5,y-13,6,3,red);e(x+3,y-11,5,2,mint);r(x-4,y-30,9,2,milk);break;
      case 'basket':
        box(x-23,y-24,46,23,'#5a98a2',ink,egg);
        for(let j=0;j<2;j++)for(let i=0;i<5;i++)box(x-19+8*i,y-18+j*7,6,6,blue);
        box(x-25,y-25,50,5,mint);break;
      case 'radio':
        table(x,y,47);box(x-17,y-41,34,21,red,ink,peach);line(x+12,y-41,x+19,y-52,ink);
        e(x-7,y-30,7,7,ink);e(x-7,y-30,5,5,plum);box(x+3,y-37,11,7,gold);r(x+7,y-36,1,5,wood);
        break;
      case 'town':
        for(let u of [-26,21])box(x+u,y-32,6,33,wood);
        box(x-35,y-43,70,34,'#232342');
        for(let i=0;i<6;i++)bungalow(a,x-28+11*i,y-12,noise(i,32)%8);
        text(x,y-38,'LOOKOUT',mint);
        break;
      case 'horizon':case 'scope':
        for(const i of [-1,1])line(x,y-22,x+i*13,y-1,ink,3);
        box(x-4,y-27,9,22,denim);
        line(x-12,y-25,x+10,y-39,ink,11);line(x-12,y-23,x+10,y-37,blue,7);
        line(x+8,y-41,x+16,y-34,gold,4);r(x-13,y-25,6,4,egg);
        break;
      case 'glass':
        box(x-16,y-35,32,34,blue);box(x-12,y-30,24,11,plum);r(x-10,y-25,20,3,ink);r(x-3,y-24,7,2,gold);
        r(x-9,y-15,18,3,mint);text(x,y-9,'25');break;
      case 'scale':
        table(x,y,50);box(x-14,y-42,28,19,jade);box(x-19,y-44,38,6,peach);e(x,y-32,7,7,egg);
        line(x,y-32,x+1,y-37,red);e(x-5,y-48,4,4,peach);e(x+3,y-49,5,5,gold);break;
      case 'slice':
        table(x,y,42);e(x,y-21,17,6,milk);for(let u of [-7,0,8]){e(x+u,y-25,5,5,peach);e(x+u,y-26,4,4,gold);}
        break;
      case 'grove':
        FarmCoastArt.tree(a,x,y,1.35,1,'#315743');FarmCoastArt.tree(a,x,y-4,.9,1,'#387850');
        for(let i=0;i<12;i++){const u=x-17+noise(i,8)%34,v=y-29-noise(i,11)%21;e(u,v,3,3,peach);r(u,v-2,1,1,egg);}
        a.crate(x-20,y-21,'FRUIT');break;
      case 'case':
        box(x-9,y-29,18,13,ink);box(x-6,y-26,12,8,gold);box(x-23,y-23,46,22,wood,ink,peach);
        for(const u of [-15,10])box(x+u,y-22,5,20,red);box(x-5,y-16,14,8,egg);break;
      case 'tickets':case 'waiting':case 'lamps':case 'slot':
        box(x-24,y-45,48,45,key==='library'?blue:wood);box(x-20,y-33,40,23,id==='slot'?plum:egg);
        if(id==='slot'){box(x-15,y-26,30,8,ink);r(x-10,y-21,12,9,milk);}
        else if(key==='library')a.books(x-18,y-10,8);
        else {r(x-1,y-30,2,21,wood);r(x-18,y-23,36,2,wood);}
        box(x-26,y-10,52,5,wood,ink,gold);
        sign(x,y-49,({tickets:'TICKETS',waiting:'WAIT',lamps:'READ',slot:'RETURNS'})[id],id==='slot'?red:jade);break;
      case 'lamp':
        tableBook();box(x-17,y-41,4,14,denim);e(x-15,y-39,7,6,gold);r(x-21,y-38,12,1,egg);break;
      case 'map':tableBook();break;
      case 'rocks':
        for(let i=0;i<6;i++){const u=x-18+i*7,v=y-7-noise(i,44)%9;e(u,v,11,8,'#755463');e(u,v-3,9,5,'#a27d72');}
        e(x+4,y-4,5,3,red);for(let i of [-1,1])line(x+4,y-4,x+4+8*i,y-9,red,2);
        break;
      case 'kite':
        line(x-10,y-2,x+7,y-36,wood);f([[x-5,y-41],[x+8,y-55],[x+19,y-43],[x+7,y-23]],red);
        f([[x+8,y-55],[x+19,y-43],[x+7,y-23]],peach);line(x-5,y-41,x+18,y-43,egg);
        for(let i=0;i<3;i++)box(x-6*i,y-23+i*8,8,3,red);break;
      case 'bucket':
        box(x-11,y-30,22,18,ink);box(x-8,y-28,16,16,egg);
        box(x-13,y-21,26,20,red,wood,peach);box(x-16,y-23,32,4,peach);
        star(a,x,y-10);break;
    }
  }
  function floor(canvas,key,n,targets){
    const a=kit(canvas),{d,w,h,box,r,text,sign}=a;
    if(inside(key))interior(a,key);else exterior(a,key);
    for(let i=1;i<targets.length;i++){
      const {id,x,y,kind}=targets[i],v=y-(kind==='portal'?6:7);
      if(i===2&&id!=='fern')roadside(a,key,x,v,n);
      else object(a,id,x,v,key);
    }
    for(const x of [24,325])if(inside(key)&&key!=='laundry')flower(a,x,121,key==='flat'?red:jade);
    if(key==='grove'||key==='library')for(let x=15;x<w;x+=28)a.flowers(x,89,4);
    sign(174,225,['flat','pools'].includes(key)?'CAFE':'CALIFORNIA',jade);
    a.f([[170,239],[178,239],[174,243]],gold);
    // Only moving details are redrawn when the player moves.
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    return (context,t)=>{
      if(reduced)return;
      const v=FarmArt.brush(context),r=v.rect,e=v.ellipse;
      if(key==='station'){
        const x=Math.round((t*33)%590)-213;
        context.save();context.beginPath();
        for(const [l,w] of [[0,30],[84,50],[214,49],[320,28]])context.rect(l,52,w,32);
        context.clip();
        for(let i=0;i<4;i++){
          const u=x+i*52;r(u,56,51,20,ink);r(u+1,58,49,14,'#c0544c');r(u+1,70,49,3,egg);
          for(let j=0;j<5;j++)r(u+3+j*9,60,6,6,gold);
          e(u+8,78,4,4,ink);e(u+41,78,4,4,ink);
        }
        context.restore();
      }
      if(key==='breakfast')for(const x of [159,189])for(let i=0;i<6;i++)r(x+Math.sin(t*2+i*.6),67-i,2,1,'#fff6c686');
      if(key==='laundry')for(const x of [56,292])e(x+7*Math.sin(4*t+x),89+7*Math.cos(4*t+x),4,2,x===56?peach:mint);
      if(key==='pools')for(let i=0;i<14;i++){
        const x=(t*5+34*i)%340;r(x,68+noise(i,9)%13,2+i%6,1,egg);
      }
      if(key==='porch'||key==='flat')for(let i=0;i<12;i++)r(121+noise(i,17)%87,60+noise(i,8)%62+Math.sin(t+i)*5,1,1,egg);
      if(key==='grove'||key==='sky'||key==='turnout')for(let i=0;i<20;i++)if(Math.sin(t*3+i*5)>.68)r(noise(i,11)%325,noise(i,21)%34,2,1,egg);
    };
  }

  const sprites=new Map();
  function person(a,id,x,y,face='down',scale=1){
    if(!sprites.has(id)){
      const options=id==='mei'?{hair:8,shirtColor:'#b84b57'}:id==='jason'?{hair:3,shirtColor:'#4d505e'}:{};
      const look={...AvatarMaker.namedPreset(id,id==='jason'?'Male':'Female'),visualAge:id==='jason'?30:28,...options};
      sprites.set(id,FarmSprites.create(look));
    }
    const sprite=sprites.get(id).frame(face,0);
    a.d.drawImage(sprite,x-12*scale,y-31*scale,24*scale,32*scale);
  }
  function desk(a){
    a.plank(0,0,a.w,a.h,['#804045','#a75648','#c96e50']);
    for(let i=0;i<3;i++){
      a.r(i,i,a.w-2*i,1,'#24193332');a.r(i,a.h-1-i,a.w-2*i,1,'#24193332');
    }
  }
  function envelope(a,x,y,col=egg){
    const {f,box,r,line}=a;
    box(x-18,y-12,37,25,col,wood);
    line(x-17,y-10,x,y+2,wood);line(x,y+2,x+17,y-10,wood);
    line(x-17,y+10,x-5,y-1,wood);line(x+5,y-1,x+17,y+10,wood);r(x-2,y-1,4,4,red);
  }
  function token(a,n,x,y){
    const {box,r,e,text,line}=a;
    switch(n){
      case 0:e(x,y,10,10,wood);e(x,y-1,9,9,gold);e(x,y-1,7,7,peach);text(x,y-3,'25',wood);break;
      case 1:
        for(let i=0;i<40;i++){const j=i*.32;e(x+Math.sin(j)*i*.27,y+Math.cos(j)*i*.23,2,2,i%4?peach:gold);}
        e(x+12,y+6,4,2,jade);break;
      case 2:box(x-14,y-8,29,16,mint);text(x,y-4,'ONE',blue);e(x-1,y-2,2,2,wood);break;
      case 3:line(x+5,y-7,x-9,y+10,ink,3);line(x+5,y-7,x-9,y+9,mint,2);e(x+6,y-8,5,7,ink);e(x+6,y-8,4,6,milk);e(x+7,y-8,2,4,mint);break;
      case 4:box(x-5,y-13,11,26,red);a.f([[x-4,y+12],[x,y+8],[x+4,y+12]],egg);star(a,x,y-5);break;
      case 5:
        for(let i=0;i<3;i++)e(x,y,10-2*i,10-2*i,[ink,mint,denim][i]);
        for(let i=0;i<4;i++)e(x-2+4*(i%2),y-2+4*(i>>1),1,1,egg);
        break;
      case 6:box(x-12,y-11,25,22,denim);star(a,x+5,y-4);star(a,x-7,y+4);line(x-4,y+2,x+2,y-3,gold);break;
      case 7:keyring(a,x,y-4);break;
    }
  }
  function carPan(a,key,t,pic){
    const {w,h,box,r,e,text,sign,line}=a;
    if(key==='breakfast')return diner(a,pic,t);
    if(key==='porch'){
      horizon(a,'sky',66,t);
      box(84,12,104,57,plum,ink,wood);box(81,7,102,8,ink,ink,denim);
      for(let i=0;i<3;i++){
        const u=94+i*35;
        box(u,23,23,25,i===1?gold:blue);r(u+11,23,2,25,plum);r(u,34,22,2,plum);
        if(i===1){e(u+11,34,23,22,'#ffe57c19');flower(a,u+11,48);}
      }
      r(89,52,90,2,ink);for(let i=0;i<6;i++)r(93+15*i,52,2,16,ink);
      r(0,66,w,h-66,'#373558');streetlight(a,21,69);
      FarmCoastArt.paintCar(a,73,78,1.3,0,'#b23843',true);
      if(pic.key==='key')keyring(a,153,60);
      return;
    }
    const beach=key==='pools',inside=key==='laundry'||key==='flat';
    horizon(a,key,57,t);a.r(0,57,w,31,beach?'#e7bc7d':inside?'#97575d':'#514158');
    if(inside){
      a.plank(0,56,w,34);a.window(5,6,37,38,key==='laundry');
      if(key==='laundry'){object(a,'washer',144,69,key);object(a,'dryer',36,69,key);}
      else{object(a,'light',36,68,key);person(a,'mei',150,77,'left',2);}
      if(key==='flat')object(a,'fern',95,72,key);else roadside(a,key,90,77,pic.week);
    }else if(beach){
      roadside(a,key,91,79,pic.week);person(a,'mei',107,61,'left');person(a,'jason',81,62,'right');object(a,'kite',154,72,key);
    }else{
      r(0,61,w,27,'#38354a');r(0,63,w,2,'#66566b');
      for(let i=0;i<w;i+=22)r(i,81,15,2,gold);
      if(pic.key==='dash'){
        streetlight(a,27,70);FarmCoastArt.paintCar(a,63,78,1.75,0,'#bf4344',true);
        box(87,35,88,26,ink,plum,gold);text(131,40,'BONJOUR',mint,2);text(131,53,'0 KM',gold);
      }else{
        if(key==='library'||key==='grove')streetlight(a,16,65,.86);
        if(key==='turnout')streetlight(a,144,64,.82);
        FarmCoastArt.paintCar(a,47,76,1.2,0,'#b83e42',true);roadside(a,key,124,71,pic.week);
        if(key==='sky')star(a,46,17+Math.round(Math.sin(t)*2));
      }
    }
  }
  function diner(a,pic,t){
    const {r,e,box,text,w,h,sign}=a;
    horizon(a,'breakfast',57,t);r(0,57,w,31,wood);
    for(let i=0;i<4;i++)box(i*59,-1,4,62,wood,ink,peach);
    box(0,47,w,6,wood,ink,egg);
    for(let i=0;i<9;i++){
      box(i*20,0,21,10,i%2?red:milk);r(i*20+1,7,19,3,i%2?'#9b3a42':egg);
    }
    for(const x of [17,163])box(x-17,30,34,49,red,ink,peach);
    person(a,'jason',44,79,'right',2);person(a,'mei',133,79,'left',2);
    box(0,60,w,34,wood);a.plank(4,62,w-8,25);
    coffee(a,44,71,red,true);coffee(a,134,70,blue,true);
    book(a,70,82,29,15);book(a,108,82,29,15,blue);
    if(pic.word)box(67,73,13,2,gold);
    if((pic.week??pic.n)===3)keyring(a,91,56);
    else if((pic.week??pic.n)===1)flower(a,93,61);
    else if((pic.week??pic.n)===2){a.f([[83,57],[93,62],[80,63]],milk);a.f([[95,58],[90,61],[98,64]],milk);}
    else{e(88,61,10,3,milk);e(88,59,8,3,gold);}
    if(pic.key==='scene')sign(90,11,'SUN-UP CAFE',jade);
  }
  function illustrate(canvas,pic,t=0){
    const a=kit(canvas),{d,w,h,r,f,e,box,text,sign,line}=a;
    const {n}=pic,key=pic.key;
    d.clearRect(0,0,w,h);
    if(key==='dash'||key==='home'||key==='key'||key==='scene'){
      return carPan(a,key==='dash'?'turnout':key==='scene'?pic.room||keys[n]:'porch',t,pic);
    }
    if(key==='books')return diner(a,pic,t);
    if(key==='stars'){
      const {path,edges,coords,joined}=pic;
      a.fade(0,h,['#191d3e','#222b51','#303762','#483c65']);
      for(let i=0;i<70;i++)r(noise(i,23)%w,noise(i,3)%h,1,1,i%5?'#fff3cf55':milk);
      edges.forEach(([j,k],i)=>{
        const [x,y]=coords[j],[u,v]=coords[k],traced=joined.includes(i);
        line(x,y,u,v,traced?gold:'#6899c2',traced?2:1);
      });
      coords.forEach(([x,y],i)=>{
        const active=i===path.at(-1);
        e(x,y,6,6,active?peach:ink);star(a,x,y,active?milk:path.includes(i)?gold:mint);
        text(x,y-12,''+(i+1),egg);
      });
      return;
    }
    if(key==='dial'){
      horizon(a,'turnout',65);r(0,65,w,h-65,plum);streetlight(a,23,73);
      roadside(a,'turnout',65,77,n);
      box(98,34,70,24,ink,plum,gold);text(133,41,pic.digits.padEnd(3,'-').split('').join(' '),mint,2);
      text(133,26,'M E I',egg);return;
    }
    desk(a);
    switch(key){
      case 'fruit':{
        const {sum,goal,load}=pic,slope=Math.sign(sum-goal)*10;
        box(84,36,12,36,jade);box(68,68,44,7,jade);line(36,30-slope,143,30+slope,ink,3);e(90,31,6,6,peach);e(90,31,3,3,ink);
        for(let i=0;i<2;i++){
          const x=i?144:36,y=30+(i?slope:-slope);
          for(const u of [-24,24])line(x,y,x+u,y+28,ink);
          box(x-26,y+25,53,6,gold);
          if(!i){box(x-11,y+8,22,17,plum);text(x,y+14,''+goal);}
          else load.forEach((k,j)=>{
            const u=x+(j-1)*13,v=y+20;
            e(u,v,k+2,k+2,wood);e(u,v-1,k+1,k+1,gold);r(u-1,v-k-3,4,2,mint);text(u,v-3,''+k,wood);
          });
        }
        text(90,11,sum===goal?'LEVEL':'ORANGES',egg);
        break;
      }
      case 'train':{
        pic.rows.forEach((time,i)=>{
          const x=15+i*39,used=pic.used.includes(i);
          box(x,18,33,49,used?mint:egg,wood);box(x+3,21,27,12,blue);text(x+16,25,'P '+(i+1));
          text(x+16,39,time.replace(':',' '),wood);r(x+4,51,25,1,peach);
          if(used)e(x+17,58,4,4,wood);else r(x+9,56,14,4,red);
        });
        break;
      }
      case 'shelf':
        box(17,8,146,65,plum,ink);box(14,71,152,7,wood,ink,peach);
        for(let i=0;i<4;i++){
          const chosen=pic.order[i],col=[red,jade,blue,peach][chosen],x=33+i*29;
          if(col){box(x,16+i*3,24,55-i*3,col);box(x+3,25+i*2,18,16,egg);text(x+12,30+2*i,''+(chosen+1),wood);r(x+2,61,20,2,gold);}
          else text(x+12,44,'?',mint,2);
        }break;
      case 'socks':
        for(let i=0;i<6;i++){
          const x=i*28+11,v=pic.deck[i],show=pic.found.includes(i)||pic.facing.includes(i);
          box(x,19,20,30,show?[red,blue,jade][v]:egg);box(x-6,43,26,14,show&&v===1?blue:egg);
          if(!show)text(x+10,30,'?',wood);
          if(show&&v===0)r(x,24,20,4,egg);
          if(show&&v===2)for(let j=0;j<3;j++)e(x+5+j*4,24+j*6,2,2,egg);
          box(x,18,20,6,milk);text(x+9,66,''+(i+1),egg);
          if(pic.found.includes(i))star(a,x+10,11,gold);
        }break;
      case 'pins':
        box(19,9,142,68,plum,ink,gold);
        pic.pins.forEach((k,i)=>{
          const x=52+38*i,v=pic.shape[i];
          box(x-13,14,26,57,ink);box(x-9,50-k*13,18,19+k*13,k===v?mint:gold,wood,egg);
          for(let j=0;j<8;j++)r(x-12+j*3,50-v*13,2,2,red);
          text(x,59,''+k,wood);
        });break;
      case 'letter':
        box(14,10,151,70,egg,wood);envelope(a,45,34,peach);envelope(a,50,40,gold);
        for(let i=0;i<5;i++)box(83,21+i*10,[62,51,42,55,28][i],7,pic.bits&(1<<i)?i===3?red:blue:'#efcc9b',wood);
        if(pic.bits&8)token(a,n,58,54);
        break;
      case 'later':case 'glove':
        box(14,10,103,65,egg,wood);
        for(let i=0;i<5;i++)r(29+18*i,11,2,63,'#d9b880');
        for(let i=0;i<8;i++){
          const x=23+i*11;
          line(x,42+Math.sin(i)*19,x+11,42+Math.sin(i+1)*19,red,2);e(x,42+Math.sin(i)*19,2,2,blue);
        }
        for(let j=0;j<=n;j++)envelope(a,116+j*7,26+9*j,j%2?mint:egg);
        keyring(a,96,57);
        if(key==='later')person(a,'luna',133,77,'left',2);
        break;
      case 'tape':
        box(33,8,114,72,ink,plum,gold);box(39,14,102,49,mint);
        box(41,16,98,15,egg);text(90,21,['A - COAST','B - COFFEE','END'][n],wood);
        box(55,34,70,24,plum);
        for(const x of [68,112]){
          e(x,46,9,9,egg);e(x,46,5,5,ink);
          for(let j=0;j<4;j++){
            const b=t*3+j*Math.PI/2;
            line(x+Math.cos(b)*4,46+Math.sin(b)*4,x+Math.cos(b)*8,46+Math.sin(b)*8,ink,2);
          }
        }
        box(64,67,52,8,plum);e(73,71,2,2,egg);e(108,71,2,2,egg);
        break;
    }
  }
  return {floor,illustrate};
})();
