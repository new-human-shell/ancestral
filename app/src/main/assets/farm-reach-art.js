/* Reach. The long table is the sky. Pins, spools, thimbles, books and
   scraps of other people's projects become architecture down here. */
'use strict';
window.FarmReachArt=(()=>{
  const N=FarmArt.noise;
  const ink='#292037',deep='#1d3150',blue='#405e91',plum='#77354b',brick='#b24146',rose='#f77f69',
    sea='#1d6e80',foam='#9bd7d8',river='#2497a7',teal='#1e5659',moss='#358258',leaf='#80bc55',
    mint='#96e5a3',wine='#5b3044',wood='#8e4937',tile='#bd6138',copper='#d78047',amber='#eca34e',
    sun='#ffd46b',cream='#ffefbd',white='#fff9e0',purple='#6f4986',lilac='#b37fac',paper='#ffe5ac';
  const roofs={dock:[brick,blue],press:[plum,blue],tram:[tile,moss],loft:[brick,copper],song:[purple,sea]};
  const labels={dock:'FERRY',press:'PRESS',tram:'TRAM',loft:'SAILS',song:'SONG'};
  const color={dock:river,press:plum,tram:moss,loft:copper,song:purple};
  const keys=Object.keys(labels);
  const kit=c=>FarmPlacesArt.kit(c);
  function surface(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function light(a,x,y,c=sun){
    for(const r of [13,8,5])a.e(x,y,r,r,c+(r===5?'8c':'2c'));
    a.e(x,y,2,3,white);a.r(x-4,y,9,1,cream);
  }
  function glass(a,x,y,w,h,c=gold){
    const {r,box}=a;
    box(x,y,w,h,c,ink,cream);
    r(x+3,y+3,2,h-4,'#fff5d577');r(x+w/2-1,y,2,h,wood);r(x,y+h/2, w,2,wood);
    r(x-2,y+h-1,w+4,3,wine);
  }
  const gold=sun;
  function spool(a,x,y,c,scale=1){
    const {e,r,line}=a;
    e(x,y,11*scale,3*scale,ink);e(x,y-1,10*scale,3*scale,copper);
    r(x-8*scale,y-19*scale,16*scale,17*scale,c);r(x-6*scale,y-18*scale,3*scale,16*scale,'#ffedd93d');
    for(let i=0;i<6;i++)line(x-8*scale,y-(14-i*2)*scale,x+7*scale,y-(16-i*2)*scale,'#fff6e262');
    e(x,y-19*scale,11*scale,3*scale,ink);e(x,y-20*scale,10*scale,3*scale,paper);e(x,y-20*scale,4*scale,1*scale,wood);
  }
  function lantern(a,x,y,c=rose){
    const {e,r}=a;
    e(x,y,7,10,ink);e(x,y,6,9,c);e(x,y,3,8,cream);
    for(const y0 of [y-8,y+7])r(x-5,y0,10,2,wood);
    r(x-4,y-10,8,2,sun);r(x,y+8,1,7,gold);
  }
  function cloud(a,x,y,n=1,c=white){
    for(const [u,v,r] of [[-10,0,7],[-3,-3,9],[5,0,8],[13,1,5]])a.e(x+u*n,y+v*n,r*n,r*.6*n,c);
  }
  function roof(a,x,y,w,h,c){
    const {box,r,f}=a;
    f([[x-w-2,y],[x-w+12,y-h],[x+w-14,y-h],[x+w+2,y]],ink);
    f([[x-w+1,y-2],[x-w+14,y-h+2],[x+w-16,y-h+2],[x+w-1,y-2]],c);
    for(let j=0;j<4;j++){
      const v=y-3-j*(h-3)/4;
      r(x-w+3+4*j,v,2*w-5-8*j,2,'#20142544');r(x-w+4+4*j,v-2,w-4*j,1,'#ffedad5f');
    }
    box(x-w-2,y-1,2*w+5,6,wood,ink,amber);
  }
  function wheel(a,x,y,n,radius=14,nSpokes=8,c=amber){
    const {e,line,box}=a;
    e(x,y,radius+2,radius+2,ink);e(x,y,radius,radius,c);e(x,y,radius-3,radius-3,wine);
    for(let i=0;i<nSpokes;i++){
      const angle=n+Math.PI*2*i/nSpokes,dx=Math.cos(angle),dy=Math.sin(angle);
      line(x,y,x+(radius-2)*dx,y+(radius-2)*dy,c,2);
      const u=x+radius*dx,v=y+radius*dy;
      box(u-2,v-2,5,5,c,wood,gold);
    }
    e(x,y,5,5,ink);e(x,y,4,4,c);e(x-1,y-1,2,2,cream);
  }
  function gears(a,teeth,turns){
    a.plank(0,0,172,83,[wine,wood,tile]);a.r(0,64,172,19,river);
    const c=[12,18,teeth],x=[36,70,92+teeth];
    for(let i=0;i<3;i++){
      const n=2*Math.PI*turns*12/c[i]*(i===1?-1:1)+(i===1?Math.PI/c[i]:0);
      const u=x[i];wheel(a,u,39,n,c[i],c[i],i===0?amber:i===1?foam:rose);
      a.e(u+c[i]*Math.sin(n),39+c[i]*Math.cos(n),2,2,white);a.text(u,4,String(c[i]),cream);
      if(i===1)continue;
      for(let j=0;j<16;j++)a.r(u-21+N(i,j)%47,64+N(j,4)%17,4,1,foam);
    }
  }
  function fabric(a,n,q){
    const {w,h,r}=a;
    r(0,0,w,h,wood);
    for(let i=0;i<w;i+=4)for(let j=0;j<h;j+=4){
      const c=q.colors[Number(q.design[(j/4%8)*8+i/4%8])];
      r(i,j,4,4,c);r(i,j,1,4,'#ffffff33');r(i,j+3,4,1,'#28263332');
    }
  }
  function pennant(a,x,y,c){
    a.r(x,y,2,21,ink);a.f([[x+1,y],[x+16,y+4],[x+1,y+9]],c);
  }
  function leaves(a,x,y,j=0){
    const {e,line}=a;
    e(x,y,16,4,'#25153455');
    for(let i=0;i<7;i++){
      const u=x-12+i*4,v=y-7-N(i,j)%12;
      line(x,y,u,v,teal,2);e(u,v,6,6,teal);e(u,v-2,5,5,i%2?moss:leaf);e(u-1,v-4,2,1,mint);
      if(i%3===2){e(u,v-5,3,3,N(i,j)%2?rose:cream);e(u,v-5,1,1,sun);}
    }
  }
  function bean(a,x,y,size){
    const {e,line}=a;
    for(let i=0;i<4+size*6;i++){
      const u=x+5*Math.sin(i/4),v=y-i*4;
      line(u,v,u+1,v-4,teal,6);line(u+1,v,u+2,v-4,leaf,3);
      if(i%3===0){
        const q=i%2?1:-1;
        line(u,v,u+q*16,v-8,moss,3);e(u+q*23,v-10,14,7,teal);e(u+q*23,v-12,13,7,leaf);
        line(u+q*13,v-9,u+q*34,v-14,moss,2);e(u+q*22,v-16,5,1,mint);
      }
    }
    e(x-3,y,18,8,wood);e(x-3,y-2,17,8,copper);e(x-8,y-5,6,2,cream);
  }
  function tree(a,n,level){
    const {w,h,r}=a;
    a.fade(0,h,[teal,river,foam,sun]);cloud(a,22,38);r(0,h-15,w,16,moss);
    for(let j=0;j<4;j++)leaves(a,j<2?14+j*21:78+j*20,h-8,j*3);
    a.plank(0,0,w,9,[wood,tile,copper]);bean(a,82,82,level);
    for(let j=0;j<4;j++)a.e(61+j*12,17+(n*2+j*17)%61,1,2,mint);
  }
  function model(a,x,y,s){
    a.table(x,y,53);
    for(let i=0;i<5;i++){
      const u=x-20+i*10,v=y-29;
      const built=s.homes?.includes(keys[i]);a.box(u-4,v-10,9,13,built?paper:copper,wood);
      a.f([[u-5,v-10],[u,v-16],[u+5,v-10]],built?color[keys[i]]:wood);
      a.r(u-1,v-6,3,5,built?gold:ink);
    }
    a.sign(x,y-21,'REACH',sea);
  }
  function booth(a,k,x,y,paint,built,s){
    const {r,e,f,line,box,sign}=a,c=roofs[k][paint||0];
    e(x,y,48,7,'#25173655');
    for(const u of [x-35,x+30])box(u,y-9,6,15,wood);
    if(!built){
      a.plank(x-39,y-8,78,10,[wood,copper,amber]);
      for(let j=0;j<3;j++)box(x-37+34*j,y-62,7,59,copper,wood,sun);
      line(x-32,y-11,x+36,y-59,wood,6);line(x-31,y-12,x+36,y-60,amber,3);
      for(const v of [y-57,y-42])box(x-43,v,86,7,copper,wood,gold);
      a.f([[x-45,y-51],[x-30,y-67],[x+28,y-67],[x+45,y-51]],c);
      for(let i=0;i<9;i++)r(x-44+10*i,y-51,10,6,i%2?paper:c);
      if(k==='dock')wheel(a,x+31,y-19,.8,13,6);
      else if(k==='loft'){spool(a,x-22,y-7,rose);spool(a,x+28,y-9,mint);}
      else if(k==='press'){a.books(x-31,y-9,7);a.books(x+9,y-9,5);}
      else if(k==='song'){for(let i=0;i<5;i++)box(x+11+i*5,y-24-i*2,5,15+i*2,amber);}
      else {box(x-38,y-22,28,11,c);for(let j=0;j<2;j++)e(x-32+15*j,y-11,4,4,ink);}
      if(s?.work?.[k])pennant(a,x+31,y-81,sun);
      sign(x,y-40,labels[k],c);return;
    }
    box(x-42,y-69,84,68,k==='song'?plum:paper,ink,cream);
    for(let j=0;j<14;j++)r(x-41+6*j,y-62,1,57,'#63183439');
    box(x-11,y-38,22,36,wood,ink,amber);r(x+5,y-21,2,3,sun);
    for(const i of [-1,1]){
      glass(a,x+25*i-9,y-41,18,24,sun);
      box(x+37*i-3,y-57,6,56,tile,wood,copper);
    }
    if(k==='loft')for(let j=0;j<5;j++)lantern(a,x-32+j*16,y-52,j%2?sun:rose);
    if(k==='song')for(let j=0;j<5;j++)box(x-30+j*12,y-80+3*Math.abs(j-2),8,25,amber,ink,sun);
    roof(a,x,y-61,48,k==='tram'?18:26,c);
    if(k==='dock'){wheel(a,x+32,y-20,0,21,8,paint?blue:brick);pennant(a,x-26,y-96,rose);}
    if(k==='press')for(let j=0;j<12;j++)e(x-43+j*8,y-54,4,6,j%2?white:c);
    if(k==='tram'){box(x-7,y-86,14,27,teal);e(x,y-77,4,4,rose);e(x,y-67,4,4,mint);}
    sign(x,y-50,labels[k],c);
    box(x-45,y-6,91,7,wood,ink,paper);
    if(s?.returned?.[k]){pennant(a,x+23,y-98,gold);r(x+27,y-95,3,2,white);}
  }
  function raise(a,k,n,i,done){
    a.fade(0,a.h,[sea,river,foam,cream]);cloud(a,15,20);cloud(a,145,27);
    a.r(0,a.h-16,a.w,16,teal);a.plank(15,73,136,11,[wood,copper,amber]);
    a.d.save();a.d.translate(0,5);a.d.scale(.87,.87);
    booth(a,k,95,78,i,done);
    if(done&&k==='dock')wheel(a,127,58,n*.13,21,8,i?blue:brick);
    a.d.restore();
    for(let j=0;j<15;j++)a.r((N(j,1)+n*2)%a.w,82+N(j,7)%7,4,1,foam);
    if(!done)for(let j=0;j<9;j++)a.r((N(j,3)+n)%a.w,(j*13+n)%68,3,2,j%2?sun:cream);
  }
  function map(a,n,s,later){
    const {w,h,r,e,line,box}=a;
    r(0,0,w,h,river);for(let j=0;j<80;j++)r((N(j,3)+n/5)%w,N(j,6)%h,4+j%5,1,foam);
    box(8,30,164,30,copper,wood,amber);r(36,55,6,21,copper);r(140,55,6,21,copper);
    for(let j=0;j<5;j++){
      const k=keys[j],x=25+32*j,done=s.homes?.includes(k);
      box(x-11,20,23,22,done?cream:amber);
      a.f([[x-14,24],[x,11],[x+14,24]],done?roofs[k][s.paint?.[k]||0]:wood);
      r(x-3,31,6,10,done?gold:ink);a.text(x,48,labels[k],ink);
      if(s.returned?.[k])pennant(a,x,2,cream);
    }
    for(const x of [36,143]){
      e(x,76,29,10,paper);e(x,74,28,9,leaf);e(x,70,16,6,moss);
    }
    if(s.homes?.includes('dock'))wheel(a,36,70,n/9,7,6);
    if(s.festival)for(let j=0;j<7;j++)light(a,20+j*24,59+j%2*4);
    if(later)line(63,76,116,76,cream,3);
  }
  function clock(a,n,later){
    const {r,e,line}=a;
    a.plank(0,0,158,62,[wine,wood,tile]);
    for(const [j,x] of [41,117].entries()){
      const on=Number(later)===j;
      for(const [h,c] of [[27,ink],[25,on?sun:copper],[21,on?cream:wood]])e(x,31,h,h,c);
      for(let m=0;m<12;m++)e(x+17*Math.sin(.5236*m),31+17*Math.cos(.5236*m),1,1,ink);
      line(x,31,x+(j?11:-11),27,ink,2);line(x,31,x,14,ink);e(x,31,2,2,brick);
      if(on)light(a,x+16,14);
    }
    wheel(a,79,31,n*.09,9,6,amber);
  }
  const actors=new Map();
  function person(a,name,x,y,side,n=0,big=false){
    const [age,sex,preset]=FarmReach.names[name],years=age+(big?12:0),key=name+years;
    if(!actors.has(key)){
      const look=typeof preset==='string'?AvatarMaker.namedPreset(preset,sex):AvatarMaker.preset(preset,sex,ageStage({age:years}));
      actors.set(key,FarmSprites.create({...look,visualAge:years},0,years,false));
    }
    a.d.drawImage(actors.get(key).frame(side,n),x-12,y-31,24,32);
  }
  function classroom(a,n,k,later){
    const {w,h,r}=a,b=FarmReach.branches[k];
    a.room(color[k],wood,0,37);a.plank(0,36,w,h-36,[wood,copper,amber]);
    glass(a,9,3,25,27,foam);glass(a,w-34,3,25,27,foam);
    a.sign(83,5,labels[k],color[k]);a.table(83,64,62);
    if(k==='loft')spool(a,84,45,rose);else if(k==='tram')FarmAnnexArt.monitor(a,84,46,'01');
    else if(k==='press')a.books(64,43,10);else if(k==='dock')wheel(a,83,31,n*.08,10,6);
    else for(let i=0;i<3;i++)r(62,31+i*3,44,1,i%2?cream:sun);
    person(a,b.child,42,54,'right',n%16===0?1:0,later);
    person(a,later?b.grown:b.mentor,124,55,'left');
    if(!later&&n%28<5)r(47,22,5,2,cream);
  }
  function book(a,n,i){
    const {r,w,h}=a;
    a.plank(0,0,w,h,[wine,wood,tile]);a.books(6,24,38);r(1,24,w,4,ink);
    for(const x of [35,84]){a.box(x,12,49,51,cream,wine,white);for(let j=0;j<7;j++)r(x+7,26+4*j,31-j%4,1,wood);}
    r(80,14,3,49,'#bc7d5266');a.text(59,17,'VOL '+(i+1),ink);a.r(89,20,31,3,brick);
    light(a,19,34+Math.sin(n*.25));a.line(108,56,140,36,ink,3);a.line(110,55,139,37,sun);
  }
  function notes(a,tune,at){
    const {r,e,line}=a;
    r(0,0,168,64,deep);
    for(let i=0;i<5;i++)r(0,14+i*8,168,1,blue);
    tune.forEach((v,i)=>{
      const x=12+20*i,y=46-5*v,lit=at===i;
      if(lit)light(a,x,31);
      if(v===6){r(x-4,31,8,3,foam);return;}
      e(x,y,5,4,lit?gold:cream);line(x+4,y,x+4,y-14,lit?gold:cream,2);
    });
  }
  function telescope(a,at,positions,stars){
    const {r,e,line}=a;
    r(0,0,180,106,ink);e(90,53,77,50,copper);e(90,53,73,47,deep);
    for(let i=0;i<78;i++){
      const u=N(i,4)%126-63,v=N(i,5)%80-40;
      if((u/72)**2+(v/46)**2<1)r(90+u,53+v,1,1,cream);
    }
    for(const [i,x] of positions.entries()){
      let q=(x-at+16)%16;if(q>7)q-=16;
      const u=90+q*22;
      if(Math.abs(q)>3)continue;
      light(a,u,53,stars.includes(i)?mint:sun);
      if(stars.includes(i))a.text(u,65,String(i+1),mint);
      else r(u-3,64,7,1,rose);
    }
    for(const j of [-1,1]){
      line(90,53+j*9,90,53+j*24,foam);
      line(90+j*8,53,90+j*18,53,foam);
    }
  }
  function festival(a,n,s){
    const {r,e,w}=a;
    a.fade(0,105,[ink,deep,blue,purple,rose]);
    for(let j=0;j<65;j++)r(N(j,4)%w,N(j,6)%48,1,1,j%2?cream:foam);
    e(136,16,10,10,cream);e(140,13,9,9,ink);
    r(0,67,w,38,sea);
    for(const [i,k] of keys.entries()){
      const x=20+i*35;
      a.d.save();a.d.translate(x,68);a.d.scale(.32,.32);booth(a,k,0,0,s.paint[k],true,s);a.d.restore();
      light(a,x,59);
      for(let j=0;j<8;j++)r(x-3+Math.sin(j+n*.2)*3,70+4*j,7+(j*3)%7,1,j%2?gold:rose);
    }
    for(let j=0;j<7;j++){
      const y=92-(N(j,4)+n*.8)%96,x=(27*j+8*Math.sin(n/9+j)+w)%w;
      e(x,y,7,7,'#fdd76342');r(x-3,y-5,6,10,rose);r(x-2,y-3,4,6,cream);
    }
  }
  function sky(a,y,night){
    const {r,e,w,h}=a;
    a.fade(0,y,night?[ink,deep,blue,purple,rose]:['#438acd','#86c2db','#a6e0db','#ffe295']);
    if(!night){
      for(let j=0;j<7;j++)cloud(a,16+j*131,24+N(j,4)%28,1.5);
    }else for(let j=0;j<90;j++)r(N(j,5)%w,N(j,7)%y,j%7?1:2,1,cream);
    e(w-65,28,11,11,night?cream:sun);
    if(night)e(w-61,24,10,10,deep);
    for(let i=0;i<w;i+=26){
      const height=13+N(i,1)%32;
      a.f([[i-32,y+1],[i,y-height],[i+23,y+1]],night?blue:teal);
      if(i%52===0)a.f([[i-10,y-height+10],[i,y-height],[i+7,y-height+10]],night?lilac:foam);
    }
    r(0,y,w,h-y,night?deep:river);
    for(let j=0;j<240;j++)r(N(j,3)%w,y+N(j,6)%(h-y),5+j%12,1,j%2?'#abdbd874':'#d7ffcb59');
  }
  function post(a,x,y){
    a.box(x-4,y-24,9,25,wood,ink,amber);
    a.e(x,y-24,5,2,ink);a.e(x,y-25,4,2,cream);a.r(x-4,y-15,9,4,copper);
  }
  function pier(a,y,h){
    const {w,r}=a;
    a.plank(0,y,w,h,[wood,copper,amber]);
    for(let i=0;i<w;i+=34){
      post(a,i+4,y+5);
      if(i%68)post(a,i+5,y+h+16);
    }
    for(const v of [y+4,y+h-6])r(0,v,w,2,wood);
    a.box(0,y+h-3,w,8,wood,ink,amber);
  }
  function shed(a,x,y,label,c=plum){
    const {box}=a;
    box(x-35,y-54,70,54,amber,ink,gold);roof(a,x,y-49,40,20,c);
    for(let i of [-22,22])glass(a,x+i-7,y-28,14,17,foam);
    box(x-10,y-32,20,32,wood,ink,gold);a.r(x+5,y-15,2,3,cream);a.sign(x,y-45,label,c);
  }
  function boat(a,x,y,s){
    const {r,e,line,f}=a;
    f([[x-40,y-19],[x+40,y-19],[x+29,y-2],[x-24,y-2]],ink);
    f([[x-36,y-17],[x+37,y-17],[x+28,y-4],[x-23,y-4]],plum);r(x-37,y-19,74,4,sun);
    a.box(x-23,y-37,41,19,cream,wood,gold);
    a.box(x-20,y-52,9,15,brick);r(x-22,y-52,13,4,ink);a.box(x-7,y-32,19,9,sea);
    wheel(a,x+17,y-17,0,13,8,s.paint?.dock?blue:brick);
    line(x+5,y-55,x+5,y-37,ink,2);
    if(s.delivered?.loft)for(let i=0;i<4;i++)pennant(a,x+3+i*6,y-58+i*3,i%2?mint:gold);
    a.sign(x-8,y-14,'ISLE',sea);
  }
  function tower(a,x,y,done){
    const {r,e,line,box}=a;
    box(x-39,y-36,78,36,'#b7b4ca',ink,white);e(x,y-42,35,32,ink);e(x,y-42,33,30,blue);
    for(let j=-2;j<=2;j++)r(x+j*9,y-66,3,33,deep);
    box(x-41,y-39,82,7,blue,ink,foam);box(x-13,y-33,26,33,deep,ink,foam);
    if(done){
      r(x+3,y-62,22,22,ink);line(x+8,y-54,x+27,y-74,ink,13);line(x+9,y-54,x+28,y-73,gold,10);
      line(x+21,y-78,x+39,y-60,ink,4);light(a,x+36,y-75);
    }else{
      a.f([[x-37,y-41],[x-15,y-72],[x+8,y-77],[x+34,y-64],[x+42,y-32]],purple);
      a.f([[x-37,y-41],[x-13,y-66],[x+6,y-61],[x-9,y-41]],lilac);
    }
    a.sign(x,y-41,'HILL',deep);r(x-20,y-3,41,4,cream);
  }
  function square(a,s,later){
    const {r,w,h,box}=a;
    sky(a,67,later||s.festival);
    for(let j=0;j<3;j++){
      const x=15+j*326;
      box(x-11,0,22,131,wood,ink,copper);r(x-4,0,3,129,tile);
    }
    a.plank(0,0,w,15,[wine,wood,tile]);
    if(s.homes?.includes('tram')){
      for(let x=0;x<w;x+=15)r(x,27,5,7,ink);
      r(0,30,w,3,deep);r(0,27,w,1,cream);
    }
    pier(a,119,158);
    a.plank(w/2-32,h-31,64,34,[wood,tile,amber]);
    for(const [i,k] of keys.entries()){
      const x=83+i*130;
      leaves(a,x-55,141,3*i);booth(a,k,x,127,s.paint?.[k],s.homes?.includes(k),s);
    }
    a.rug(17,163,w-34,27,[teal,sea,foam]);
    for(let i=0;i<19;i++){
      const x=26+i*35;r(x,154,4,3,'#ffd9746d');r(x+1,195,5,2,'#6d203e5c');
    }
    for(let x=23;x<w;x+=68){
      if(x>w/2-60&&x<w/2+60)continue;
      r(x,275,1,3,cream);r(x+13,275,1,3,cream);
    }
    shed(a,61,266,'ROOM',plum);
    if(s.homes?.includes('dock'))boat(a,174,266,s);
    else {a.crate(152,242,'BOAT');a.crate(177,243,'KIT');}
    // Clock and guide flank the exit. The vertical path sits between them.
    for(const x of [269,413]){
      for(const d of [-16,12])box(x+d,217,5,45,wood);
    }
    a.e(269,226,23,23,ink);a.e(269,226,21,21,gold);a.e(269,226,18,18,cream);
    a.line(269,226,269,212,ink,2);a.line(269,226,269+(later?11:-11),222,plum,2);
    a.sign(269,247,'YEAR',wine);
    box(385,205,56,40,wood,ink,gold);box(390,210,46,30,river);
    for(let i=0;i<5;i++){a.e(396+8*i,221+i%2*5,5,4,cream);a.e(396+8*i,219+i%2*5,3,3,leaf);}
    a.sign(413,247,'MAP',teal);
    for(const u of [-25,25]){leaves(a,512+u,262);bean(a,512+u,257,1);}
    a.sign(512,240,'GARDEN',teal);tower(a,621,266,s.homes?.length===5);
    if(later)for(let j=0;j<6;j++)spool(a,27+j*124,156,j%2?lilac:rose);
  }
  function wall(a,k,f){
    const {r,h,w,box}=a;
    a.room(color[k]||plum,k==='loft'?amber:tile,0,90);
    a.plank(8,88,w-16,h-96,[wood,tile,copper]);
    for(let x=9;x<w-8;x+=23)r(x,8,1,75,'#23162833');
    for(const x of [114,252]){
      glass(a,x-15,24,30,46,f?blue:foam);
      a.f([[x-12,54],[x+12,54],[x+59,168],[x+8,168]],f?'#abcdfb36':'#ffd7784a');
      leaves(a,x,83,x);
    }
    a.rug(19,136,w-38,37,[ink,color[k]||plum,cream]);
    a.rug(161,183,44,59,[wood,color[k]||plum,gold]);
    for(const x of [23,343]){
      box(x-5,15,11,81,wood,ink,copper);r(x-9,27,18,5,ink);light(a,x,38);
    }
  }
  function signal(a,x,y){
    const {box,e}=a;
    box(x-3,y-40,7,42,ink);box(x-9,y-77,19,43,plum,ink,copper);
    e(x,y-65,6,6,rose);e(x,y-47,6,6,mint);
  }
  function table(a,x,y,k,s){
    const {r,line,e,box}=a;
    a.table(x,y,87);
    if(k==='dock'){
      a.f([[x-20,y-18],[x,y-53],[x+20,y-18]],ink);
      line(x-43,y-54,x+42,y-48,ink,6);line(x-43,y-54,x+42,y-48,sun,3);
      for(const [v,j] of [[-32,2],[12,1],[28,2]])for(let i=0;i<j;i++)box(x+v-6,y-61-11*i,12,12,i?rose:cream);
      e(x,y-48,5,5,wood);
    }else if(k==='press'){
      for(let j of [-31,26])box(x+j,y-73,6,51,wood,ink,amber);
      box(x-37,y-73,74,8,tile,wood,amber);
      box(x-5,y-63,11,18,slate);line(x-20,y-59,x+19,y-65,ink,3);
      box(x-24,y-48,48,12,ink,wood);box(x-30,y-34,60,14,cream);a.text(x,y-29,'THE TIDE',deep);
    }else if(k==='tram'){
      signal(a,x+38,y-9);
      box(x-40,y-61,64,44,teal,ink,foam);r(x-34,y-55,52,18,deep);a.text(x-8,y-49,'0110',mint,2);
      for(let i=0;i<4;i++)box(x-34+i*13,y-33,11,10,i===1||i===2?gold:blue);
    }else if(k==='loft'){
      a.f([[x,y-90],[x+30,y-54],[x,y-18],[x-30,y-54]],cream);
      for(let j=0;j<5;j++){
        const v=5+(j>2?4-j:j)*6;
        r(x-v,y-77+j*10,2*v,7,j%2?rose:sun);
      }
      line(x,y-88,x,y-21,brick,2);spool(a,x-33,y-20,rose);spool(a,x+34,y-20,lilac);
    }else{
      box(x-32,y-78,64,63,plum,ink,amber);e(x,y-43,19,19,tile);e(x,y-43,16,16,ink);
      for(let j=0;j<7;j++)r(x-18+j*6,y-73,1,56,cream);
      for(let j=0;j<7;j++)e(x-18+j*6,y-68,2,2,amber);
    }
  }
  const slate='#51658d';
  function nature(a,k,points,s,f){
    const {r,w,h,e,box}=a;
    sky(a,73,f||s.festival);
    if(k==='isle'){
      pier(a,106,148);boat(a,73,117,s);shed(a,244,116,'WHEEL',sea);
      FarmAnnexArt.shelf(a,386,115,3);shed(a,79,222,'POST',plum);
      a.table(406,222,71);box(396,176,18,21,teal);r(401,166,8,12,mint);r(403,169,3,24,foam);
    }else if(k==='orchard'){
      r(0,95,w,h-95,'#8cbc4e');
      for(let i=0;i<290;i++){
        const x=N(i,2)%w,y=99+N(i,32)%(h-99);
        r(x,y,3,1,i%5?mint:teal);if(i%7===0)e(x,y,2,2,i%2?rose:cream);
      }
      a.lane(0,156,w,156,19);a.lane(w/2,155,w/2,h,15);
      for(let x=0;x<w;x+=29)leaves(a,x,96,x);
      bean(a,244,116,s.sluice?3:s.water||0);
      for(const x of [50,104,378,451])box(x,42,5,69,wood,ink,copper);
      box(50,48,59,5,wood);box(50,55,57,43,cream);a.r(55,59,48,32,white);
      a.line(378,53,452,53,ink,2);
      for(const j of [0,1,2])lantern(a,393+j*23,68,j===1?gold:rose);
      a.table(84,222,93);a.books(51,200,16);a.sign(84,175,'WORDS',teal);
      table(a,408,222,'loft',s);
    }else{
      sky(a,84,true);pier(a,105,145);
      tower(a,184,116,true);model(a,55,116,s);glass(a,276,45,57,69,blue);light(a,302,76);
      a.table(61,223,73);a.sign(61,179,'SCORE',plum);a.table(304,221,67);
      FarmAnnexArt.paper(a,292,192);a.line(300,203,318,177,ink,2);
    }
  }
  function room(a,k,s,f){
    wall(a,k,f);
    if(k==='hall'){
      FarmAnnexArt.shelf(a,30,117,4);
      a.box(130,40,106,79,wood,ink,amber);
      for(let j=0;j<4;j++)for(let i=0;i<5;i++){
        const x=134+i*20,y=45+j*17;
        a.box(x,y,19,16,ink);if(N(i,j)%4)FarmAnnexArt.paper(a,x+1,y+4);
      }
      model(a,303,116,s);a.table(60,222,65);a.table(306,222,74);
      a.e(60,180,16,16,ink);a.e(60,180,14,14,cream);a.line(60,180,69,182,ink,2);a.line(60,181,60,167,ink,2);
      FarmAnnexArt.paper(a,300,198);FarmAnnexArt.paper(a,281,190);
    }else{
      table(a,183,117,k,s);
      a.table(57,118,64);a.books(31,97,7);FarmAnnexArt.paper(a,61,89);
      a.box(269,42,76,74,teal,ink,copper);a.text(307,57,labels[k],paper);
      for(let j=0;j<6;j++)a.r(281,71+j*6,47-N(j,1)%13,1,cream);
      a.r(273,105,22,3,white);
      FarmAnnexArt.shelf(a,34,222,3);
      a.table(303,222,78);a.crate(287,171,k==='press'?'INK':k==='loft'?'SILK':'POST');
      if(s.delivered?.[k])pennant(a,314,165,mint);
      if(k==='loft')for(let j=0;j<3;j++)spool(a,278+j*25,201,j%2?gold:rose);
      if(k==='song')for(let j=0;j<4;j++)a.box(261+7*j,158-5*j,8,29+5*j,amber,ink,gold);
      if(k==='tram')for(let j=0;j<25;j++)a.r(96+7*j,234,3,7,deep);
    }
  }
  function make(k,w,h,points,s,f,t){
    const c=surface(w,h),a=kit(c);
    if(k==='square')square(a,s,f);
    else if(['orchard','isle','summit'].includes(k))nature(a,k,points,s,f);
    else room(a,k,s,f);
    a.sign(w/2,h-21,k==='square'?'UP':'OUT',teal);
    if(f&&k!=='square')a.r(0,0,w,h,'#32104425');
    const moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cached;
    return (d,p,clock,now)=>{
      d.drawImage(c,0,0);
      const n=moving?clock:0,b=kit(d.canvas),s=FarmReach.read();
      if(k==='square'){
        if(s.homes?.includes('dock'))wheel(b,115,107,n*.6,21,8,s.paint?.dock?blue:brick);
        if(s.homes?.includes('tram')){
          const x=(n*23)%(w+50)-35;
          b.box(x,9,39,17,s.paint?.tram?moss:copper,ink,sun);
          for(let j=0;j<3;j++)b.box(x+4+j*11,12,8,8,skyBlue);
          for(const j of [8,29])b.e(x+j,26,3,3,ink);
        }
        if(s.festival||f||now.night)b.r(0,0,w,h,s.festival?'#29114e55':'#24114730');
        if(s.festival||f)for(const [i,g] of keys.entries()){
          if(s.homes?.includes(g))light(b,84+130*i,103+Math.sin(n),sun);
          if(s.returned?.[g]||s.festival)lantern(b,133+130*i,126+4*Math.sin(i+n),rose);
        }
        if(!s.homes?.length){light(b,415,214+Math.sin(n*2)*4);}
      }else if(k==='orchard'){
        if(s.fridge)FarmLulu.picture((x,y,w,h,col)=>b.r(55+x,59+y,w,h,col),s.fridge.cells);
        if(cached!==s.water){
          cached=s.water;
          if(s.water)bean(a,244,116,s.sluice?3:s.water);
        }
        if(s.sluice)for(let j=0;j<18;j++)b.r(228+N(j,4)%42,57+(j*11+n*13)%54,2,3,foam);
      }else if(k==='isle'){
        wheel(b,246,94,n*(s.sluice ? .4 : .1),19,12,amber);
        wheel(b,75+15,100,n*.4,13,8,s.paint?.dock?blue:brick);
      }else if(k==='summit')light(b,303,76+4*Math.sin(n));
      else if(k==='hall')window.FarmFolds?.counter?.(b,58,111,n);
      if(keys.includes(k)&&s.homes?.includes(k)){
        const chime=s.delivered?.[({dock:'loft',press:'tram',tram:'song',loft:'press',song:'dock'})[k]];
        if(chime){
          if(k==='press')for(let j=0;j<12;j++)b.e(270+N(j,3)%73,47+N(j,7)%64,1,1,gold);
          if(k==='tram')FarmPlacesArt.bell(b,267,196);
          if(k==='song')for(let j=0;j<2;j++)b.crate(89+j*32,188,'');
          if(k==='dock')for(let j=0;j<4;j++)pennant(b,266+j*18,34+j%2*4,j%2?rose:gold);
          if(k==='loft')for(let j=0;j<5;j++)lantern(b,102+j*39,30+3*Math.sin(n+j),j%2?sun:rose);
        }
        light(b,184,75+3*Math.sin(n));
      }
      for(let j=0;j<(s.festival?34:14);j++){
        const x=(N(j,4)+n*5)%w,y=(N(j,5)+n*3)%(h-48);
        b.r(x,y,2,1,j%2?'#ffe6989c':'#ffffff72');
      }
    };
  }
  const skyBlue='#a6d6ec';
  return {make,model,map,clock,raise,classroom,book,fabric,tree,gears,notes,telescope,festival};
})();
