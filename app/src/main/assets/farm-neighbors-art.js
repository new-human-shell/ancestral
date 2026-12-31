/* Pixel sets for the garden and the two loose prints. The garden, the
   photographs and the movie use the same bench, lamp, hat and clothesline. */
'use strict';
window.FarmNeighborsArt=(()=>{
  const ink='#302239',plum='#643a47',oak='#985134',caramel='#d58849',sand='#efbc72',
    cream='#fff2c5',gold='#ffcb4e',red='#cb4b42',blue='#4a8fb5',teal='#31766b',
    dark='#1c4350',mud='#873f3d',leaf='#509053',lime='#a6c34a',peach='#ff9980';
  function wheel(a,x,y,radius,angle=0,c=teal){
    const {e,line,r}=a;
    e(x,y,radius+1,radius+1,ink);e(x,y,radius,radius,c);e(x,y,radius-2,radius-2,plum);
    for(let i=0;i<4;i++){
      const h=angle+i*Math.PI/2;
      line(x,y,x+Math.cos(h)*(radius-2),y+Math.sin(h)*(radius-2),c,2);
    }
    e(x,y,3,3,ink);e(x,y,2,2,gold);r(x-1,y-1,1,1,cream);
  }
  function projector(a,x,y,n=0,on=false){
    const {r,box,f}=a;
    box(x-15,y-18,28,17,dark,ink,blue);
    r(x-9,y-2,20,3,ink);box(x+12,y-15,8,9,plum,ink,caramel);
    r(x+18,y-14,2,7,on?cream:teal);
    if(on)f([[x+20,y-14],[x+42,y-26],[x+42,y+2],[x+20,y-8]],'#fff2af55');
    wheel(a,x-10,y-24,8,n/4,sand);wheel(a,x+9,y-24,7,n/5,peach);
    for(let i=0;i<5;i++)r(x+i*2,y-13,1,6,ink);
    r(x-16,y-13,8,3,caramel);r(x-18,y-15,4,7,ink);
  }
  function pot(a,x,y,plant=true,c=red){
    const {r,e,box}=a;
    box(x-6,y-10,12,11,c,plum,peach);box(x-7,y-12,15,4,caramel,plum,sand);
    r(x-4,y-8,2,6,peach);
    if(!plant)return;
    for(let i=-1;i<=1;i++){
      r(x+i*3,y-21+i*2,1,10-i*2,teal);
      e(x+i*5,y-17+i*3,3,2,leaf);e(x+i*5,y-18+i*3,2,1,lime);
      e(x+i*4,y-21+i*2,3,3,c);e(x+i*4,y-21+i*2,1,1,gold);
    }
  }
  function sheet(a,x,y,w,h,night=false,screen=false){
    const {r,box,line,e}=a,u=x-w/2;
    for(const pos of [u-5,u+w+2])box(pos,y-5,4,h+18,oak,ink,sand);
    line(u-9,y,u+w+8,y,ink,2);
    box(u,y+1,w,h,night?'#ebdfb7':cream,plum,'#fffbe5');
    for(let j=0;j<4;j++){r(u+2+j*(w-6)/4,y+3,2,h-4,'#bd895d28');r(u+3+j*(w-7)/4,y-3,3,7,caramel);}
    if(screen){
      e(x+5,y+h/2,12,11,gold);hat(a,x,y+h/2+3,ink);line(u+3,y+h-4,u+w-4,y+h-4,sand);
    }
  }
  function hat(a,x,y,c=ink){
    a.r(x-10,y-2,21,3,c);a.r(x-5,y-9,12,8,c);a.r(x-4,y-10,9,1,c);
    a.r(x-5,y-5,12,2,c===ink?gold:red);
  }
  function bright(a,x,y,color=gold){
    a.e(x,y,7,7,color+'22');a.e(x,y,4,4,color+'55');
    a.r(x-1,y-2,3,5,color);a.r(x,y-1,1,2,cream);
  }
  function garland(a,y){
    for(let x=0;x<a.w;x++){
      const pos=y+Math.sin(x*Math.PI/80)*5;
      a.r(x,pos,1,2,ink);
      if(x%13===6){a.r(x,pos+1,1,4,oak);bright(a,x,pos+6,[gold,peach,'#aafde0'][x%3]);}
    }
  }
  function camera(a,x,y){
    const {r,e,line,box}=a;
    for(const u of [-13,0,13])line(x,y-25,x+u,y,ink,2);
    box(x-12,y-37,24,15,plum,ink,caramel);r(x-6,y-40,8,3,ink);
    e(x,y-30,6,6,ink);e(x,y-30,4,4,blue);e(x,y-30,3,3,dark);r(x-2,y-32,2,2,cream);
  }
  function bench(a,x,y,fresh=true){
    const {r,box,e}=a;
    const color=fresh?teal:'#836354',light=fresh?'#69ba87':'#bfa07b';
    e(x,y,32,4,'#5428444a');
    for(const u of [-25,21])box(x+u,y-36,5,36,oak);
    for(const j of [-32,-25])box(x-29,y+j,58,7,color,ink,light);
    box(x-32,y-17,64,10,color,ink,light);
    for(let k=1;k<3;k++)r(x-31,y-16+k*3,62,1,light);
    r(x-15,y-27,7,2,'#5eb476');
  }
  function garden(a,s,n=0,which=2){
    const {w,h,r,e,meadow,flowers}=a,night=which===2;
    meadow(23,night);if(night)r(0,22,w,h-22,'#1e245f84');
    flowers(0,49,36);pot(a,18,53,which!==0);pot(a,31,55,!!s.seed,peach);
    sheet(a,77,18,52,25,night,night&&!!s.strip);bench(a,129,56,!night);
    if(!night){
      camera(a,47,69);
      if(which){
        for(const x of [139,151])a.line(x,6,x-9,52,oak,3);
        for(let j=0;j<6;j++)a.line(139-j*1.4,9+j*7,151-j*1.4,9+j*7,sand,2);
        a.line(48,39,53,58,plum);
      }
    }
    else {garland(a,5);if(s.belt)projector(a,38,65,n,true);}
    if(night)for(let i=0;i<3;i++)e(12+i*57+Math.sin(n/3+i)*7,57+Math.cos(i+n/4)*4,1,1,gold);
    if(!night){r(0,0,w,h,'#d18a3b55');for(let i=0;i<70;i++)r(i*17%w,i*57%h,1,2,'#fff1de4a');}
  }
  function belts(a,dirs,n,on){
    const {r,line,box,text}=a;
    a.plank(0,0,160,74);box(3,4,154,66,dark,ink,blue);
    for(const x of [7,151])for(const y of [8,63]){a.e(x,y,2,2,ink);r(x-1,y,3,1,sand);}
    for(let i=0;i<4;i++){
      const x=23+i*38,dir=dirs[i];
      if(i<3){
        const target=dir===dirs[i+1]?1:-1;
        for(const sign of [-1,1]){
          line(x,36+sign*10,x+38,36+sign*10*target,ink,3);
          line(x+1,36+sign*10,x+39,36+sign*10*target,gold,2);
        }
      }
      wheel(a,x,36,11,.18*n*dir,on?gold:blue);
      const d=[1,-1,-1,1][i];
      for(const [u,y,c] of [[d,15,cream],[dir,56,d===dir?'#8fe3ac':peach]]){
        line(x-7,y,x+7,y,c);
        for(let k=1;k<4;k++)r(x+(7-k)*u,y-k,1,2*k+1,c);
      }
    }
  }
  function shadow(a,i,ending,n=0){
    const {r,e,box,line,f}=a;
    r(0,0,160,74,ink);box(4,1,152,72,sand,plum);
    r(8,5,144,64,cream);e(91,30,24,24,gold);
    for(let x=9;x<152;x++)r(x,58+Math.sin(x/23)*3,1,8,plum);
    r(9,64,143,5,plum);
    for(let x=46;x<85;x+=8){r(x,40,5,23,ink);f([[x,40],[x+2,37],[x+5,40]],ink);}
    r(42,51,50,4,ink);
    f([[101,44],[126,44],[123,62],[105,62]],ink);r(99,44,30,4,ink);
    if(i===0||i===4&&!ending){
      e(27,36,9,9,ink);e(25,55,13,15,ink);r(31,35,7,3,ink);
      for(let k=0;k<3;k++)line(12,16+k*4,29+k*4,15+k*3,caramel);
    }
    if(i>=3){r(113,25,3,22,leaf);e(108,33,7,3,leaf);e(121,38,7,3,leaf);}
    const [x,y]=[[39,23],[68,19],[113,45],[113,30],ending?[113,22]:[27,31]][i];
    if(i===4&&ending){e(114,25,9,8,red);e(114,25,5,5,gold);}
    hat(a,x,y+Math.round(Math.sin(n/2)*.6));
    for(let x=10;x<145;x+=9)for(const y of [1,70])r(x,y,5,3,ink);
  }
  function hand(a,id,n){
    const {box,e,line,r,f}=a;
    a.plank(0,0,160,74);box(2,3,156,69,cream,ink);
    e(80,37,48,31,'#fffceb');r(67,42,22,29,ink);
    const b=2*Math.sin(n/2);
    e(81,35,20,17,ink);
    if(id===1){f([[98,23],[135,37+b],[98,37]],ink);f([[95,42],[122,45-b],[80,38]],ink);}
    else if(id===2){for(const x of [71,84])e(x,19+b,5,14,ink);e(100,41,4,3,ink);}
    else for(let j=0;j<4;j++)line(65+j*8,29,49+j*15,13+b,ink,6);
    if(id)e(89,31,2,2,cream);
  }
  function seed(a,kind,grown){
    a.room('#e9c883','#d6a266',0,50);
    a.window(12,4,136,37);a.box(8,46,144,8,caramel);
    for(let i=0;i<5;i++){
      const x=25+i*26;
      pot(a,x,47,grown,kind==='sweet peas'?'#b26aaf':kind==='sunflowers'?gold:red);
      if(!grown&&kind){a.r(x,32,1,5,teal);a.e(x-1,32,2,1,leaf);}
    }
  }
  function walk(a,n=0){
    const {r,e,meadow,line,d}=a;
    meadow(16);a.stamp('fence',35,36);a.stamp('fence',101,36);
    r(0,37,160,27,'#deb575');for(let j=-1;j<5;j++)line(13+52*j,37,4+52*j,64,caramel);
    const x=74+Math.round(6*Math.sin(n/4));
    const t=FarmDay.time();
    if(FarmDogs.alive('dipper',t)){
      const img=FarmElsewhere.petFrame(FarmDogs.actor('dipper',t),'right',Math.floor(n/3)%2);
      e(x,57,24,3,'#7d432d55');
      if(img)d.drawImage(img,x-24,0,48,64);
    }else pot(a,x,48,true,red);
    for(let i=0;i<6;i++)e(120+i*3,48+4*Math.sin(i*.6),1,1,cream);
  }
  function paper(a,fold,s){
    if(fold===1)seed(a,s.seed,!!s.seed);else if(fold===2)walk(a);else garden(a,s,0,s.shows?.length?2:1);
    for(let i=1;i<54;i+=3)a.r(0,i,160,1,'#fff1c444');
  }
  function booth(a,side,n){
    const {r,box,line,e}=a;
    r(0,0,160,58,ink);
    for(let i=0;i<4;i++){
      a.window(2+i*40,0,37,22,true);box(4+40*i,25,31,22,blue,ink,'#aff3eb');
    }
    a.plank(0,44,160,14);a.sign(78,0,'ALL NIGHT',red);
    a.table(90,56,78);
    for(const x of [64,103]){
      box(x,22,16,13,ink);r(x+2,24,12,9,teal);r(x-2,35,21,3,'#69808b');
      for(let k=0;k<3;k++)r(x+3,25+k*3,4+(k+n)%6,1,k%2?peach:cream);
    }
    e(92,32,5,3,cream);e(92,32,4,2,oak);r(87,33,10,5,cream);
    box(8,34,9,9,cream);r(10,36,1,4,ink);r(13,36,1,4,ink);
    if(side){
      for(const [x,y,u,v] of [[13,39,20,48],[20,48,48,48],[48,48,49,25],[49,25,61,25]])line(x,y,u,v,'#f98a33',2);
      if(side===2||side===true){line(48,27,56,20,'#f98a33',2);line(56,20,104,20,'#f98a33',2);}
    }
  }
  function nameplate(a,x,y,sign,roof){
    a.sign(x,y,sign,roof);
    if(!sign.includes('+'))return;
    // Leave room for the plus in the pixel font, which only has letters and digits.
    const mid=x+(sign.startsWith('GAGE')?-9:sign.startsWith('NASH')?-3:-1);
    a.r(mid-2,y+6,5,1,cream);a.r(mid,y+4,1,5,cream);
  }
  // The Wilmington family house, facing the street. Keep the one-car
  // garage below the second floor, with its own arched dormer.
  function parents(a,x,y,t){
    const {r,e,box,f,line}=a;
    const white='#fff9e8',shade='#c2c9c9',wall='#a6b9b0',glass=t.night?'#ffd78b':'#344d5b';
    function arch(u,v){
      e(u,v,5,5,ink);e(u,v,4,4,white);e(u,v,3,3,glass);
      r(u-5,v,11,9,ink);r(u-4,v,9,9,white);r(u-3,v,7,8,glass);
      r(u,v-4,1,12,shade);r(u-4,v,9,1,shade);r(u-3,v+4,7,1,shade);
      for(const d of [-1,1])line(u,v,u+d*2,v-2,shade);
    }
    function pane(u,v){
      box(u-4,v,9,14,white,'#52646b');r(u-2,v+2,5,10,glass);
      r(u,v+2,1,10,shade);for(let i=0;i<3;i++)r(u-2,v+4+i*3,5,1,shade);
    }
    function roof(l,v,w,h){
      f([[l,v],[l+w-6,v],[l+w,v+h],[l+4,v+h]],ink);
      for(let i=1;i<h;i++){
        const off=Math.ceil(i*4/h),u=l+off,vv=v+i;
        r(u,vv,w-7,1,['#7a5d55','#9e7d67','#ac8c74'][i%3]);
        if(i%3===1)for(let j=2+(i%2)*3;j<w-10;j+=7)r(u+j,vv,1,2,'#7a6253');
      }
      r(l+4,v+h,w-4,2,white);
      if(t.night&&t.christmas)f([[l,v],[l+w-6,v],[l+w,v+h],[l+4,v+h]],'#0d1029b0');
      if(t.christmas&&!t.night)for(let i=6;i<w-2;i+=3){
        const z=1+FarmArt.noise(i,w)%3;
        r(l+i,v+h+2,1,z,shade);r(l+i,v+h+z+1,1,1,white);
      }
    }
    // Right wing and inset chimney.
    e(x-1,y-3,52,6,'#32413259');
    box(x-25,y-54,63,52,wall,ink,white);
    for(let j=-51;j<-4;j+=3)r(x-24,y+j,61,1,'#81999a');
    box(x+26,y-76,8,19,white,ink,shade);
    for(let i=0;i<5;i++)r(x+27,y-72+3*i,6,1,shade);
    box(x+25,y-78,10,4,ink,'#636e72',white);
    roof(x-32,y-73,72,21);
    for(const dx of [-19,18])pane(x+dx,y-49);
    // Arched upper light and the two narrow side lights under a cross gable.
    f([[x-14,y-51],[x,y-64],[x+14,y-51]],ink);
    f([[x-12,y-51],[x,y-62],[x+12,y-51]],white);
    f([[x-10,y-50],[x,y-60],[x+10,y-50]],wall);
    for(const d of [-1,1]){
      r(x+d*7-2,y-46,5,10,white);
      r(x+d*7-1,y-45,3,8,glass);
    }
    arch(x,y-44);
    if(t.night&&t.christmas)r(x-24,y-50,61,16,'#11102983');
    // Low attached garage, one projecting dormer casting a long shadow.
    box(x-51,y-33,28,31,wall,ink,white);
    for(let i=0;i<9;i++)r(x-50,y-31+3*i,26,1,'#7e9490');
    box(x-48,y-22,22,20,white,'#6a716d',shade);
    for(let i=0;i<3;i++){
      r(x-45+i*6,y-19,5,3,glass);r(x-47,y-14+4*i,20,1,shade);
    }
    roof(x-54,y-58,34,25);
    f([[x-34,y-52],[x-22,y-41],[x-21,y-36],[x-34,y-36]],'#302f3e98');
    box(x-46,y-51,14,16,wall,ink,white);
    f([[x-48,y-51],[x-39,y-58],[x-30,y-51]],ink);
    f([[x-46,y-51],[x-39,y-57],[x-32,y-51]],white);
    f([[x-45,y-50],[x-39,y-55],[x-33,y-50]],wall);
    arch(x-39,y-45);
    // White porch wraps past the east wall.
    box(x-23,y-28,70,24,'#5c706d',ink);r(x+38,y-27,9,22,'#233d34');
    roof(x-27,y-34,76,6);
    for(const dx of [-18,18])pane(x+dx,y-25);
    box(x-5,y-25,11,21,white,ink);r(x-3,y-23,7,18,'#632438');
    for(const dx of [-8,8]){
      box(x+dx-1,y-22,3,5,ink);r(x+dx,y-21,1,2,t.night?gold:white);
    }
    if(t.christmas){
      e(x,y-17,3,3,white);r(x-1,y-18,3,3,'#632438');r(x-1,y-20,3,1,red);
    }
    r(x+2,y-10,1,2,gold);
    r(x-24,y-7,72,5,'#894535');
    for(let j=-23;j<45;j+=5)r(x+j,y-5,4,1,'#b9664a');
    for(const j of [-24,-12,-4,9,24,36,46]){
      r(x+j,y-27,2,20,white);r(x+j-1,y-27,4,1,white);
    }
    for(const [l,w] of [[-24,21],[9,39]]){
      r(x+l,y-14,w,2,white);r(x+l,y-8,w,1,white);
      for(let i=0;i<w;i+=2)r(x+l+i,y-12,1,4,white);
    }
    for(let j=0;j<4;j++){
      r(x-3-j,y-7+j*2,13+2*j,2,'#613632');r(x-3-j,y-7+j*2,13+2*j,1,'#bf8462');
    }
    for(const u of [-4,9]){
      const d=u<0?-1:1;
      line(x+u,y-14,x+u+d*3,y-8,white,2);r(x+u+d*3,y-8,2,9,white);
    }
    // Front shrub, palm trunk, sago palms and the double mailbox.
    e(x-45,y-9,9,12,'#1c443b');e(x-47,y-11,7,10,'#44683f');
    for(let i=0;i<32;i++)r(x-52+FarmArt.noise(i,3)%11,y-18+FarmArt.noise(i,2)%13,2,1,i%2?'#749948':'#5e804e');
    function palm(u,v,h,size){
      r(u-1,v-h,3,h,'#544034');
      for(let j=0;j<h;j+=3)r(u,v-j,2,1,'#ab8658');
      for(const d of [-1,1])for(let j=-1;j<3;j++){
        const m=u+d*(size-2*Math.abs(j)),n=v-h+j*3;
        line(u,v-h,m,n-2,j%2?'#3b6739':'#779438',2);
        line(m,n-2,m+d*2,n+1,j>0?'#31513a':'#a4b743');
      }
    }
    palm(x+33,y-2,26,9);palm(x+19,y-1,4,6);palm(x+45,y-1,4,5);
    for(const u of [x-54,x-48]){
      r(u+2,y-3,2,7,white);box(u,y-7,6,5,'#39403e',ink,shade);
    }
  }
  function porch(a,x,key,width,t,era){
    const {r,e,f,box,line}=a;
    if(key==='family-nc'){
      f([[x-49,107],[x-27,107],[x-2,137],[x-32,137]],'#bdb9ad');
      line(x-45,117,x-22,117,'#96938d');
      f([[x-30,130],[x-26,125],[x-22,130]],cream);
      parents(a,x,111,t);nameplate(a,x,15,era.pine?'MARK':'MARK + SUSIE',dark);
      return;
    }
    const half=width/2;
    const [siding,roof,sign]={
      gage:[teal,plum,'GAGE + CAMPBELL'],
      nash:[sand,teal,'NASH + TAYLOR']
    }[key];
    const top=52;
    e(x,108,half+2,6,'#3022394a');
    box(x-half,top,width,110-top,siding,ink,cream);
    for(let y=top+4;y<107;y+=5)r(x-half+1,y,width-2,1,'#fff6d144');
    box(x+half-15,top-17,9,14,oak);box(x+half-17,top-18,13,5,sand);
    f([[x-half-2,top+3],[x-half+9,top-16],[x+half-9,top-16],[x+half+2,top+3]],ink);
    f([[x-half,top+1],[x-half+10,top-14],[x+half-10,top-14],[x+half,top+1]],roof);
    for(let j=0;j<3;j++)r(x-half+9-j*3,top-11+5*j,width-18+j*6,1,'#ffffff33');
    if(key==='gage'){
      for(const side of [-1,1]){
        const u=x+side*33;
        a.window(u-12,70,24,23,t.night);
        for(const j of [-17,12])box(u+j,72,5,20,blue,ink,cream);
        box(u-13,38,26,14,cream,ink,sand);a.window(u-9,38,18,12,t.night);
        a.f([[u-17,38],[u,27],[u+17,38]],ink);
        a.f([[u-13,37],[u,30],[u+13,37]],red);
      }
      // Campbell dries prints above Gage’s bicycle.
      line(x+17,78,x+48,74,plum);
      for(let i=0;i<3;i++){
        const u=x+19+i*10,v=78-i;
        box(u,v,9,11,[peach,cream,gold][i],ink);r(u+3,v-2,2,4,oak);
        r(u+2,v+6,5,1,plum);r(u+3,v+4,3,2,plum);
      }
      for(const u of [-43,-26]){e(x+u,104,6,6,ink);e(x+u,104,5,5,siding);}
      line(x-43,104,x-35,95,cream);line(x-35,95,x-26,104,cream);
      line(x-26,104,x-29,92,red);r(x-31,92,6,2,ink);r(x-39,94,6,2,ink);
      pot(a,x+38,110,true,peach);
    }else{
      for(const u of [-1,1])a.window(x+u*(half-9)-5,74,10,17,t.night);
      pot(a,x+half-8,109,true,gold);
    }
    box(x-9,73,18,36,oak,ink,sand);box(x-6,77,12,12,t.night?gold:cream);
    r(x,78,1,10,caramel);r(x-5,82,10,1,caramel);r(x+5,95,2,2,gold);
    box(x-13,108,26,5,caramel,ink,sand);box(x-15,112,30,3,sand);
    nameplate(a,x,55,sign,roof);
  }
  function pineStreet(a,x,night){
    const {box,r,e,line,f}=a;
    e(x,109,49,6,'#30223955');
    box(x+22,26,10,24,red,ink,peach);box(x+20,24,14,5,mud,ink,sand);
    box(x-44,55,88,56,'#53964b',ink,cream);
    for(let y=58;y<107;y+=5)r(x-43,y,86,1,'#89b952');
    f([[x-50,58],[x-39,37],[x+39,37],[x+50,58]],ink);
    f([[x-47,56],[x-38,39],[x+38,39],[x+47,56]],dark);
    for(let i=0;i<3;i++)r(x-37-i*3,42+i*5,75+i*6,1,teal);
    f([[x-31,55],[x,24],[x+31,55]],ink);
    f([[x-27,55],[x,28],[x+27,55]],cream);
    f([[x-23,55],[x,32],[x+23,55]],leaf);
    e(x,45,7,7,ink);e(x,45,6,6,cream);e(x,45,5,5,night?gold:blue);
    r(x,40,1,10,cream);r(x-5,45,10,1,cream);
    box(x-45,55,90,4,cream);a.sign(x,56,'5005 PINE STREET','#184935');
    for(const j of [-1,1]){
      const u=x+j*27;
      a.window(u-9,72,18,20,night);
      for(const dx of [-13,9])box(u+dx,73,4,19,dark,ink,teal);
      box(u-11,94,23,6,cream,ink,sand);a.flowers(u-9,93,6);
      box(x+j*43-2,59,5,51,cream,plum);
    }
    box(x-10,71,21,37,mud,ink,peach);box(x-7,74,15,31,red);
    box(x-6,75,13,12,night?gold:cream);r(x,76,1,10,plum);r(x-5,80,11,1,plum);
    r(x+5,94,2,2,gold);box(x-13,107,27,5,sand);box(x-16,111,33,4,cream);
    for(let i=0;i<3;i++)line(x-32+i*4,109,x-29+i*4,110,[cream,peach,blue][i]);
    e(x+28,111,4,4,plum);e(x+28,110,3,3,red);r(x+26,109,4,1,cream);
  }
  function broadPorch(a,x,night,roxy){
    const {box,r,e,f,line}=a;
    e(x,109,71,6,'#30223955');
    box(x-66,45,132,62,'#aa5541',ink,sand);
    for(let j=0;j<14;j++){
      const y=47+j*4;
      r(x-65,y,130,1,'#db8655');
      for(let i=0;i<15;i++)r(x-64+i*8+(j%2)*4,y-3,1,3,'#db8655');
    }
    box(x-48,16,11,25,mud,ink,peach);box(x-50,14,15,5,oak,ink,sand);
    f([[x-71,46],[x-54,24],[x+54,24],[x+71,46]],ink);
    f([[x-68,44],[x-53,26],[x+53,26],[x+68,44]],'#485171');
    for(let i=0;i<4;i++)r(x-53-i*3,28+i*4,107+i*6,1,'#75859a');
    for(const off of [-46,0,46]){
      const u=x+off,wide=off?22:31,y=off?22:9;
      box(u-wide+4,40,wide*2-8,25,'#c16a4f',ink,cream);
      f([[u-wide,42],[u,y],[u+wide,42]],ink);
      f([[u-wide+3,41],[u,y+4],[u+wide-3,41]],cream);
      f([[u-wide+8,41],[u,y+8],[u+wide-8,41]],'#bd6548');
      if(!off){e(u,29,7,7,plum);e(u,29,5,5,cream);r(u,24,1,11,oak);r(u-5,29,11,1,oak);}
      for(const d of [-9,9])a.window(u+d-6,43,12,14,night);
    }
    box(x-68,61,136,8,dark,ink,cream);r(x-65,68,130,4,plum);
    box(x-66,105,132,6,caramel,ink,sand);
    for(const off of [-62,-37,-14,14,37,62]){
      box(x+off-2,68,5,38,cream,ink,sand);box(x+off-3,99,7,7,sand);
    }
    for(const off of [-49,-25,25,49])a.window(x+off-8,74,16,20,night);
    for(const off of [-1,1]){
      const left=off===1?x+18:x-61;
      r(left,94,44,2,cream);
      for(let i=0;i<9;i++)r(left+1+i*5,95,2,10,cream);
    }
    box(x-10,72,20,33,teal,ink,lime);box(x-7,75,14,13,night?gold:cream);
    r(x-5,93,9,3,dark);r(x+5,93,2,2,gold);box(x-16,106,32,5,sand);box(x-19,110,38,5,cream);
    nameplate(a,x,58,'SCOTT + SHEILA',plum);
    pot(a,x-52,111,true,peach);
    if(roxy){
      box(x+29,98,25,14,sand,plum);f([[x+25,99],[x+41,88],[x+58,99]],ink);
      f([[x+29,98],[x+41,90],[x+54,98]],red);
      e(x+41,106,5,5,plum);r(x+36,106,10,6,plum);
      e(x+25,111,3,3,blue);r(x+24,109,2,1,cream);
    }
  }
  function house(a,x,index,night,era){
    if(index===2&&era.pine)return pineStreet(a,x,night);
    if(index===2&&era.large)return broadPorch(a,x,night,era.roxy);
    const {r,e,f,box,line}=a;
    const paint=[red,leaf,'#759a88'][index];
    const roof=[ink,dark,plum][index];
    e(x,108,51,5,'#3022394a');box(x-44,57,88,51,paint,ink,sand);
    for(let y=61;y<105;y+=7)r(x-42,y,84,1,'#fff4be40');
    if(index===1){
      for(let j=0;j<5;j++)a.stamp('tree',x-43+j*20,87,j%2);
      for(const u of [-1,1]){a.stamp('fence',x+u*33,106);pot(a,x+u*29,109);}
      sheet(a,x,62,39,24,night,true);
    }else{
      box(x-25+index*11,25,13,27,oak);r(x-28+index*11,23,19,5,sand);
      f([[x-52,62],[x-33,34-index*2],[x+28,34-index*2],[x+52,62]],ink);
      f([[x-49,60],[x-32,36-index*2],[x+27,36-index*2],[x+48,60]],roof);
      for(let j=0;j<4;j++){
        const y=41+j*5-index;
        line(x-33-j*4,y,x+30+j*4,y,paint);
        for(let k=0;k<6;k++)r(x-30+k*11+j%2*6,y-3,1,3,'#ffffff33');
      }
      r(x-46,62,92,4,caramel);r(x-44,66,88,2,ink);
      for(const u of [-1,1]){
        a.window(x+u*27-10,71,20,22,night);pot(a,x+u*33,109,true,index===0?gold:peach);
      }
      box(x-10,74,20,33,oak);box(x-7,78,14,12,night?gold:cream);r(x+5,95,2,2,gold);
    }
    box(x-17,105,34,6,caramel,ink,sand);box(x-20,110,40,4,sand);
    nameplate(a,x,57,['MUSIC','GARDEN','SCOTT + SHEILA'][index],roof);
  }
  // The tip plants for one step and swings forward on the next.
  function cane(p,actor,x,y,pose){
    const side=['left','down'].includes(actor.face)?-1:1;
    const lift=pose===2?2:pose===3?1:0;
    const u=x+side*6,v=y-12-lift;
    const reach=[2,1,3,4,3][pose];
    for(let j=0;j<12;j++){
      const l=u+side*Math.round(j*reach/11);
      p.rect(l-1,v+j,3,1,ink);p.rect(l,v+j,1,1,caramel);
    }
    p.rect(u+side*reach-1,v+10,3,2,ink);
    p.rect(u-3,v-1,7,3,ink);p.rect(u-2,v,5,1,gold);
    p.rect(u-side*2-1,v-1,3,3,'#e7b38d');
  }
  function piano(a,x,y){
    const {box,r,e}=a;
    for(const v of [-27,23])box(x+v,y-17,5,17,plum);
    box(x-31,y-56,62,42,oak,ink,caramel);box(x-33,y-56,66,5,plum,ink,sand);
    box(x-27,y-49,54,18,plum,ink,oak);box(x-17,y-47,34,15,cream);
    for(let i=1;i<=4;i++)r(x-15,y-47+i*3,29,1,'#baa392');
    for(let i=0;i<7;i++)e(x-13+i*4,y-36-i*3%9,1,1,ink);
    box(x-32,y-29,64,17,plum);box(x-29,y-28,58,11,cream,ink);
    for(let i=0;i<14;i++){
      r(x-28+i*4,y-20,1,3,oak);
      if(![0,3].includes(i%7))r(x-29+i*4,y-28,3,7,ink);
    }
    box(x-20,y-10,40,8,oak,plum,sand);r(x-18,y-3,3,4,ink);r(x+15,y-3,3,4,ink);
  }
  function guitar(a,x,y){
    const {e,r,box}=a;
    e(x,y,21,3,'#35203966');
    for(let i=0;i<2;i++){
      e(x,y-17,16-i,15-i,i?caramel:ink);e(x,y-33,12-i,11-i,i?sand:ink);
    }
    e(x,y-28,6,6,plum);
    box(x-3,y-62,7,30,plum);box(x-5,y-71,11,11,oak);r(x-6,y-14,13,3,ink);
    for(let i=0;i<3;i++){
      r(x-2+i*2,y-64,1,51,cream);
      r(x-7,y-69+i*4,2,2,gold);r(x+6,y-69+i*4,2,2,gold);
    }
  }
  function record(a,x,y){
    a.table(x,y,62);a.box(x-29,y-44,58,25,sand);
    for(const u of [-23,23]){a.box(x+u-5,y-42,11,21,plum);for(const v of [-37,-28])a.e(x+u,y+v,4,4,ink);}
    a.e(x,y-32,14,10,ink);a.e(x,y-32,5,4,red);a.r(x,y-32,2,1,gold);
    a.line(x+13,y-39,x+9,y-27,cream,2);
  }
  function item(a,key,x,y,s,place,era,tick=0){
    const {r,e,box,line,table}=a;
    const old=place==='first'||place==='second',screen=place==='screening';
    switch(key.replace(/-[ab]$/,'')){
      case 'rocker':
        for(const d of [-15,15]){
          for(let j=-16;j<=16;j++){
            const v=y-2-Math.floor(j*j/74);
            r(x+d+j,v,2,3,ink);r(x+d+j,v,2,1,caramel);
          }
          for(const h of [8,23])box(x+d-3,y-h-10,5,10,oak,ink,sand);
        }
        box(x-21,y-62,42,36,oak,ink,caramel);
        for(let j=-17;j<19;j+=6)r(x+j,y-57,3,27,sand);
        box(x-23,y-63,46,6,caramel,ink,sand);
        box(x-20,y-28,40,12,plum,ink,red);
        for(const d of [-22,15])box(x+d,y-37,7,19,caramel,ink,sand);
        box(x-16,y-44,32,16,teal,ink,cream);
        for(let j=0;j<5;j++)e(x-12+j*6,y-35,2,2,gold);
        break;
      case 'tea-tray':
        table(x,y,70);e(x,y-22,28,7,cream);e(x,y-23,26,5,oak);
        box(x+1,y-48,13,16,cream,ink,sand);r(x+3,y-45,9,10,oak);
        box(x-14,y-54,20,31,'#a2dfe5',ink,cream);r(x-13,y-44,18,19,'#b45628');
        box(x-17,y-55,25,4,cream,teal);r(x-12,y-50,2,22,'#fff6c9aa');
        for(const u of [-6,0]){e(x+u,y-42,4,4,gold);e(x+u,y-42,3,3,cream);r(x+u,y-45,1,6,sand);}
        for(const u of [-24,9,18]){
          box(x+u,y-35,9,15,'#cbe2e1',ink,cream);
          r(x+u+1,y-30,7,8,caramel);r(x+u+2,y-31,4,3,cream);
        }
        break;
      case 'family-frame':
        box(x-29,y-29,58,27,oak,ink,sand);
        for(let j=0;j<2;j++){box(x-26,y-25+j*11,52,10,caramel);r(x-3,y-21+j*11,6,2,gold);}
        box(x-32,y-32,64,6,sand,ink,cream);
        box(x-22,y-68,44,36,caramel,ink,sand);box(x-19,y-65,38,30,cream,plum);
        r(x-16,y-62,32,21,'#91b8bc');
        for(const d of [-8,8]){
          e(x+d,y-46,7,6,d<0?blue:red);
          e(x+d,y-54,6,6,d<0&&!era.pine&&!era.large?'#ded1bd':oak);
          e(x+d,y-52,5,4,'#efb88a');
          for(const q of [-2,2])r(x+d+q,y-53,1,2,ink);
        }
        if(era.pine||era.roxy){
          if(era.roxy)for(const u of [-4,4])e(x+u,y-47,2,2,oak);
          e(x,y-45,5,5,era.pine?oak:cream);
          e(x,y-43,4,3,era.pine?'#efb88a':cream);
          for(const u of [-2,2])r(x+u,y-45,1,2,ink);
          if(era.roxy)r(x-1,y-42,3,2,ink);
        }
        break;
      case 'wood-train':
        e(x,y-12,31,11,plum);e(x,y-12,29,9,sand);e(x,y-12,26,8,plum);e(x,y-12,24,6,'#b67047');
        for(const u of [-22,-6,10]){
          box(x+u,y-14,15,10,u===10?red:u===-6?blue:gold);
          for(const j of [3,11]){e(x+u+j,y-4,3,3,ink);e(x+u+j,y-4,1,1,cream);}
        }
        box(x+9,y-22,9,10,red);r(x+11,y-20,5,5,cream);r(x+21,y-20,3,7,ink);r(x+20,y-21,5,3,ink);
        for(let i=0;i<3;i++)e(x+20-i*5,y-25-i*3,2+i,2+i,cream);
        break;
      case 'pencil':
        box(x-24,y-53,48,52,caramel,ink,sand);box(x-18,y-49,38,48,oak,ink,caramel);
        for(let j=0;j<2;j++)box(x-14,y-46+j*22,29,20,caramel,plum,sand);
        e(x+13,y-25,2,2,gold);
        for(let i=0;i<Math.min(era.year-1989,7);i++)r(x-23,y-14-i*4,i%2?3:5,1,ink);
        a.sign(x+1,y-45,'JASON',teal);break;
      case 'roxy-bed':
        e(x,y-10,33,12,ink);e(x,y-11,32,11,oak);e(x,y-14,32,10,sand);
        e(x,y-14,30,9,plum);e(x,y-13,28,7,red);
        for(let i=0;i<3;i++){
          const u=x-11+i*8,v=y-14-i%2*4,c=[cream,gold,blue][i];
          box(u,v-6,6,11,c);r(u-3,v,6,4,c);r(u+1,v-3,4,1,teal);
        }
        for(let i=-4;i<=4;i++)r(x+i*6,y-4-Math.abs(i),2,3,sand);
        a.sign(x,y-34,'ROXY',dark);break;
      case 'cleats':
        a.rug(x-35,y-19,70,18,[mud,red,sand]);
        for(const u of [-22,2]){
          box(x+u,y-30,13,18,teal);box(x+u,y-19,21,12,dark,ink,blue);
          r(x+u+1,y-10,19,3,cream);r(x+u+3,y-26,6,1,cream);r(x+u+3,y-23,6,1,cream);
          for(let j=0;j<4;j++)r(x+u+2+j*5,y-7,3,2,plum);
        }
        break;
      case 'card':
        box(x-28,y-39,56,39,oak,ink,sand);box(x-21,y-30,42,30,plum);
        for(let i=0;i<4;i++)box(x-20+i*10,y-7,11,7,caramel);
        box(x-32,y-41,64,6,caramel,ink,cream);
        box(x-10,y-57,21,17,cream);
        for(const j of [-1,1]){
          e(x+j*4,y-48,2,3,gold);r(x+j*4-1,y-54,3,2,gold);
        }
        break;
      case 'mobile':
        r(x,y-97,1,30,plum);line(x-28,y-65,x+28,y-69,oak,3);
        e(x,y-67,4,4,plum);e(x,y-67,3,3,red);
        r(x-21,y-65,1,23,plum);r(x+21,y-69,1,36,plum);
        e(x+21,y-28,10,10,ink);e(x+21,y-28,9,9,blue);e(x+26,y-30,8,8,'#e7b379');
        e(x-21,y-39,10,7,oak);e(x-21,y-39,9,6,gold);
        e(x-15,y-45,5,5,gold);e(x-22,y-40,5,3,cream);
        r(x-14,y-47,2,2,ink);r(x-11,y-44,5,2,red);
        break;
      case 'quilt':
        box(x-24,y-58,48,58,teal,ink,cream);
        for(let i=0;i<4;i++)for(let j=0;j<5;j++){
          const u=x-20+10*i,v=y-54+10*j;
          r(u,v,10,10,[gold,cream,peach,blue][(i+j*3)%4]);
          r(u+1,v+1,2,2,cream);r(u+6,v+6,3,1,cream);
        }
        break;
      case 'post':
        box(x-3,y-37,7,37,oak);box(x-25,y-43,51,31,oak,ink,sand);
        for(let i=0;i<3;i++){
          box(x-19+i*13,y-38+i%2*2,13,20,i===1?cream:sand,caramel);r(x-14+i*13,y-36+i%2*2,2,2,red);
          for(let j=0;j<4;j++)r(x-17+i*13,y-30+j*3,8-j%2*3,1,plum);
        }break;
      case 'prints':case 'c-note':case 'g-note':
        table(x,y,57);box(x-17,y-37,35,20,key==='prints'?blue:cream,ink);
        line(x-16,y-36,x,y-26,ink);line(x,y-26,x+16,y-36,ink);e(x,y-26,3,3,red);break;
      case 'plants':
        table(x,y,65);for(let i=0;i<3;i++)pot(a,x-19+19*i,y-22,!old?!!s.seed||i!==1:i||place==='second',[red,peach,gold][i]);
        if(!old&&s.seed)a.sign(x,y-67,'FREE',teal);break;
      case 'sheet':case 'play':
        sheet(a,x,y-65,screen?84:62,49,screen,screen);
        if(!old&&!screen)a.sign(x,y-24,'SHOW',red);break;
      case 'bench':
        if(window.FarmMaterials?.prop('bench',x,y,{block:key,w:64,h:36,label:'Garden bench'})===false){
          // The green paint is still a clue in the two photographs.
          for(const dx of [-22,18]){r(x+dx,y-4,9,3,oak);r(x+dx,y-5,7,2,teal);}
          break;
        }
        bench(a,x,y,old);
        if(place==='second')for(const j of [-1,1])line(x+j*20,y-64,x+j*23,y,oak,3);
        if(place==='second')for(let h=0;h<6;h++)r(x-20,y-62+10*h,40,3,caramel);
        break;
      case 'camera':case 'camera-night':
        if(place==='second')line(x-8,y-28,x+38,y+4,ink);
        camera(a,x,y);break;
      case 'basket':case 'snacks':
        table(x,y,63);e(x,y-33,14,12,oak);e(x,y-33,11,10,cream);box(x-17,y-32,34,15,caramel);
        for(let i=0;i<8;i++)r(x-15+i*4,y-31,2,12,sand);
        r(x-18,y-33,37,4,red);break;
      case 'keys':piano(a,x,y);break;
      case 'guitar':guitar(a,x,y);break;
      case 'cabinet':record(a,x,y);break;
      case 'jacket':case 'tools':
        box(x-31,y-64,62,62,oak);box(x-33,y-68,66,6,caramel);
        for(let i=0;i<3;i++){
          const v=y-45+i*19;
          box(x-27,v-14,54,16,plum);if(key==='jacket'){
            a.books(x-26,v,8);e(x+16,v-6,7,7,ink);e(x+16,v-6,3,3,[gold,red,teal][i]);
          }else{
            box(x-25,v-12,50,12,caramel,plum,sand);
            r(x-7,v-8,14,3,plum);
          }
        }break;
      case 'library':
        box(x-23,y-36,46,33,plum);box(x-21,y-33,42,26,red);
        for(const v of [-26,18])box(x+v,y-22,9,22,mud,plum,peach);
        box(x-17,y-20,35,12,red,plum,peach);a.books(x-12,y-13,5);break;
      case 'belt':
        table(x,y,58);projector(a,x,y-23,tick,!!s.belt);break;
      case 'bike':
        for(const v of [-20,20])wheel(a,x+v,y-31,15,tick*.2,blue);
        for(const h of [-1,1]){line(x+h*20,y-31,x+h*8,y-4,red,3);r(x+h*8-5,y-4,11,4,ink);}
        line(x-20,y-32,x+20,y-32,red,2);line(x-8,y-4,x+17,y-32,red,2);break;
      case 'crate':a.crate(x-17,y-25,'FREE');break;
      case 'wash':
        line(x-36,y-56,x+33,y-39,ink,2);
        for(let i=0;i<3;i++){
          const u=x-30+22*i,v=y-54+5*i;
          box(u,v,18,23,cream);r(u+7,v-3,3,7,caramel);hat(a,u+8,v+17);
        }break;
      case 'film':
        table(x,y,68);box(x-19,y-55,38,34,cream);hat(a,x,y-31);r(x-26,y-22,15,3,red);break;
      case 'hats':
        box(x-2,y-64,5,64,plum);r(x-19,y-2,39,3,ink);
        for(let i=-1;i<=1;i++){
          line(x,y-47,x+i*17,y-54,oak,3);box(x+i*15-7,y-50,15,37,[red,blue,teal][i+1]);
          r(x+i*15,y-47,2,34,cream);
        }break;
      case 'lamp':
        table(x,y,51);bright(a,x,y-33);
        box(x-11,y-26,22,4,plum);r(x-2,y-38,4,13,oak);box(x-13,y-43,26,12,gold,plum,cream);break;
    }
  }
  function room(place,w,h,t,points,read,doors,era){
    const floor=document.createElement('canvas');floor.width=w;floor.height=h;
    const a=FarmPlacesArt.kit(floor),{r,e,box}=a;
    const s=read(),street=place==='street',old=place==='first'||place==='second';
    const outdoor=street||old||place==='yard'||place==='screening',screen=place==='screening',night=screen||!old&&t.night;
    if(outdoor){
      a.meadow(49,night);
      a.lane(0,154,w,154,18);a.lane(w/2,157,w/2,h,17);
      if(street)for(const [key,x,width] of doors){
        a.lane(x,154,x,100,10);
        const index=['music','yard','scott'].indexOf(key);
        if(index<0)porch(a,x,key,width,t,era);
        else house(a,x,index,night,era);
      }
      else{
        for(let j=4;j<w;j+=44)a.stamp('fence',j,84);
        for(let i=0;i<8;i++)a.flowers(i*42,87,12);
        if(!old)garland(a,15);
        if(screen)for(const x of [60,126,194,260]){
          e(x,163,19,5,'#45234355');box(x-13,149,26,10,oak,ink,sand);
        }
      }
      for(const x of [2,w-29])for(const y of [115,182,231])a.flowers(x,y,8);
      if(old){a.r(5,116,9,3,cream);a.r(9,112,2,10,cream);a.r(299,118,9,3,cream);a.r(303,114,2,10,cream);}
    }else{
      const pine=place==='scott'&&era.pine,large=place==='scott'&&era.large;
      a.room(...({music:['#806277','#997681'],campbell:['#da9564','#f4b978'],gage:['#598a8a','#72aa9f'],nash:['#c07851','#e7b379'],
        scott:pine?['#8bbc69','#cce694']:large?['#ac674f','#d2875a']:['#6d8f83','#efc997']}[place]),0,87);
      const theme=place==='music'||large?[plum,red,gold]:pine?[dark,blue,cream]:[dark,teal,'#8ecba8'];
      a.rug(25,127,w-50,38,theme);a.rug(w/2-24,173,48,48,theme);
      if(place==='nash'){
        e(160,146,28,14,plum);e(160,145,27,13,cream);e(160,145,24,11,gold);
        for(const j of [-1,1])e(160+j*19,145,3,3,cream);
      }
      if(large){
        for(const x of [155,w-155]){
          box(x-24,22,48,63,oak,ink,sand);
          for(let i=0;i<3;i++){
            box(x-21,26+i*19,42,17,plum);a.books(x-19,42+i*19,8);
          }
        }
        if(era.roxy)for(let j=0;j<7;j++){
          const x=88+j*42,y=193+(j%2?6:0)+Math.round(5*Math.sin(j));
          e(x,y,3,2,'#7e372f88');for(let i=-1;i<=1;i++)e(x+2*i,y-4+Math.abs(i),1,1,'#7e372f88');
        }
      }
      if(pine)a.sign(w/2,17,'5005 PINE STREET','#184935');
      for(const x of [104,w-105]){
        a.window(x-13,21,28,44,night);pot(a,x,81);
        a.f([[x-12,71],[x+12,71],[x+44,132],[x+9,132]],night?'#7299ee33':'#ffeca833');
      }
      for(const x of [73,w-72]){a.r(x,9,1,16,ink);bright(a,x,27);}
    }
    for(const {key,x,y} of points)item(a,key,x,y,s,place,era);
    if(place==='gage'){
      box(287,117,33,59,oak,ink,cream);box(291,121,28,50,dark,ink,caramel);
      box(294,125,20,14,cream,plum,sand);r(299,134,10,2,ink);r(302,130,5,4,ink);
      a.text(305,144,'STUDIO',cream);
      a.f([[304,154],[311,159],[304,164]],gold);r(297,158,9,3,gold);r(289,172,30,2,gold);
    }
    if(place==='music'&&window.FarmLift){
      box(287,117,33,59,oak,ink,cream);box(291,121,28,50,dark,ink,caramel);
      for(let i=0;i<6;i++)r(293+4*i,125,3,13,cream);
      for(let i of [1,2,4,5])r(291+4*i,125,3,8,ink);
      a.text(305,143,'LIFT',gold);r(291,153,24,1,sand);e(295,158,2,2,gold);
      r(288,172,32,2,gold);
    }
    a.sign(w/2,h-20,street?'BACK':place==='campbell'?'KITCHEN':'OUT');
    if(old)r(0,0,w,h,'#ce884744');
    if(night&&outdoor)r(0,0,w,h,'#15214766');
    if(street&&night&&t.christmas){
      for(const [key,x] of doors)if(key==='family-nc')FarmWilmingtonLights.street(a,x,111);
    }
    const moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    return (d,p,clock)=>{
      d.drawImage(floor,0,0);
      const b=FarmPlacesArt.kit(d.canvas),n=moving?clock:0;
      if(street)FarmFood.sign(b,n);
      if(street||place==='gage'||place==='campbell')window.FarmSideRideArt?.near(b,place,n,w);
      if(night&&outdoor&&!street)garland(b,15);
      if(screen){
        sheet(b,160,43,84,49,true,true);
        b.f([[107,180],[119,45],[201,45]],'#fff8bc25');
      }
      if(outdoor&&!old){
        for(let i=0;i<8;i++)if((i+Math.floor(n*1.7))%3)b.e(11+i*(w-34)/8+Math.cos(n+i)*7,189+14*Math.sin(i+n*.5),1,1,night?gold:cream);
      }
      if(place==='gage'&&read().belt)projector(b,160,85,n*6,true);
      if(place==='music')for(let i=0;i<3;i++){
        const x=150+i*8,y=30-(n*7+i*9)%21;
        b.e(x+Math.sin(n+i)*4,y,2,1,gold);b.r(x+2+Math.sin(n+i)*4,y-6,1,6,gold);
      }
    };
  }
  return {parents,room,garden,belts,shadow,hand,seed,walk,booth,paper,record,cane};
})();
