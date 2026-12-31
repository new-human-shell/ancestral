/* Riverside. A disused railway dining car on a siding. At 28 it
   rests on two black pontoons. Scenery is painted once per visit. */
'use strict';
window.FarmThursdayArt=(()=>{
  const ink='#251f38',slate='#363657',steel='#495375',blue='#376786',duck='#33736e',pool='#51a8a9',tint='#99d3bf',
    dark='#214759',pine='#315e52',leaf='#76a061',lime='#bfd57b',light='#fbeea0',cream='#ffeace',honey='#ffca68',
    sand='#db9c59',wood='#a2674b',coffee='#663941',peach='#f49472',red='#c75249',wine='#80394a',mauve='#7a5278',
    pink='#e37587',paper='#fffbdc',shade='#241a3e49';
  const C={ink,slate,steel,blue,duck,pool,tint,dark,pine,leaf,lime,light,cream,honey,sand,wood,coffee,peach,red,wine,mauve,pink,paper,shade};
  const cache=new Map(),{noise}=FarmArt;
  function person(a,k,x,y,face='down',step=0,scale=1,age=FarmYears.age()){
    const key=k+age;
    if(!cache.has(key)){
      const p=FarmRow.keys.includes(k)?FarmRow.person(k,age):FarmYears.visual({appearance:AvatarMaker.namedPreset(k,k==='jason'?'Male':'Female')},k);
      // Film and prints preserve the age of the people in them, even when
      // Luna watches them a generation later.
      if(k==='luna'&&age!==FarmYears.age()){
        const grown=age===15;
        p.age=age;
        Object.assign(p.appearance,{hair:grown?20:10,shirt:grown?1:2,shirtColor:grown?'#605d94':'#bd5869',visualAge:age,detail:grown?0:3});
      }
      cache.set(key,FarmSprites.create(p.appearance,0,p.age||(k==='luna'?age:35),false));
    }
    const c=cache.get(key).frame(face,step),w=Math.round(24*scale),h=Math.round(32*scale);
    a.d.drawImage(c,Math.round(x-w/2),Math.round(y-h),w,h);
  }
  function glow(a,x,y){
    const {r,e}=a;
    for(const [size,color] of [[24,'#ffcb5d13'],[17,'#ffcb5d19'],[12,'#ffeb7c2d'],[7,honey],[5,paper]])e(x,y,size,size,color);
    r(x-8,y-6,16,2,ink);r(x-4,y-9,8,3,coffee);r(x-2,y-8,4,1,sand);
    r(x-5,y+5,10,2,coffee);r(x-3,y+7,6,1,ink);
  }
  function hills(a,age,y){
    const {w,r,e,f,fade}=a;
    const colors={3:['#906f99','#c77a96','#f49881','#ffc077','#ffd594'],5:['#5875a5','#7096b5','#c8be9d','#ffd299','#ffe79a'],
      8:['#6c7e9e','#9897b1','#ae9eb3','#ccb0aa','#f4c795'],15:['#373553','#4a5681','#8b6995','#b3708a','#e68076'],
      28:['#454170','#755997','#aa6492','#ee8981','#f6b371']}[age];
    fade(0,y,colors);
    const nx=(age*17+86)%(w-40)+20;
    e(nx,y-22,18,18,'#fffab62e');e(nx,y-22,12,12,age===15?cream:light);
    for(let j=0;j<45;j++){
      const x=noise(j,6)%w,v=noise(9,j)%(y-10);
      if(age>=15)r(x,v,1,1,light);
      if(j%4===0){r(x,v,noise(j,4)%40+5,2,'#ffd8be48');r(x-8,v+2,14,1,'#ffd8be50');}
    }
    for(let j=0;j<2;j++){
      const points=[[0,y]];
      for(let i=0;i<=w+12;i+=10)points.push([i,y-9-Math.sin((i+87*j)/46)*5-noise(i,j)%6-(1-j)*13]);
      points.push([w+1,y]);f(points,j?steel:mauve);
    }
    for(let i=0;i<w;i+=8){
      const v=y-6-noise(i,15)%13;
      r(i,v,9,y-v,slate);
      if(noise(i,27)%3)r(i+3,v+2,2,3,age>=15?honey:peach);
      if(!(i%64))r(i+4,v-9,1,12,slate);
    }
  }
  function tree(a,x,y,age){
    const {line,r,e}=a,v=age>8?27:age>3?20:13;
    e(x,y,22,4,shade);r(x-4,y-v-16,8,v+16,ink);r(x-2,y-v-16,3,v+16,coffee);r(x+1,y-19,1,19,wood);
    for(let i=-1;i<=1;i++){
      line(x-2,y-13,x+i*(v-5),y-v-14,ink,4);
      const l=x+i*(v-5),u=y-v-21-(i?0:12);
      e(l,u,v+3,v,i===-1?dark:pine);
      for(let j=0;j<2*v;j++){
        const offset=noise(x,j)%v*2-v;
        const top=Math.round(u-v*Math.sqrt(1-offset*offset/(v*v)));
        r(l+offset,top,4,4,i===-1?duck:j%4?leaf:lime);
        r(l+offset-2,top+7+noise(j,x)%9,3,2,age===5?peach:age===15?wood:leaf);
      }
    }
  }
  function sign(a,x,y,title,col=wine){
    const h=title.length*2+11;
    a.box(x-h,y,h*2,17,col,ink,sand);
    for(let i of [-1,1])a.r(x+i*(h-4)-1,y+8,2,2,honey);
    a.text(x,y+6,title,cream);
  }
  function bench(a,x,y,col=red){
    a.e(x,y,30,5,shade);
    for(let i of [-19,15])a.box(x+i,y-21,4,21,wood,ink);
    for(let v of [-21,-16,-10])a.box(x-24,y+v,48,5,col,ink,sand);
    a.r(x-24,y-6,48,2,coffee);
    for(let u of [-18,17])a.r(x+u,y-19,1,1,cream);
  }
  function apple(a,x,y,c){
    a.e(x-2,y,4,5,c);a.e(x+2,y,4,5,c);a.r(x-4,y-3,2,2,cream);
    a.r(x,y-8,1,5,coffee);a.r(x+1,y-7,4,2,pine);a.r(x+3,y-8,3,1,lime);
  }
  function clock(a,x,y){
    const {r,e,line}=a;
    e(x,y,18,18,ink);e(x,y,16,16,coffee);e(x,y,15,15,light);e(x,y,13,13,cream);
    for(let i=0;i<12;i++)r(x+11*Math.sin(Math.PI*i/6),y+11*Math.cos(Math.PI*i/6),1,1,ink);
    line(x,y,x-1,y+7,ink,2);line(x,y,x+10,y+3,ink);e(x,y,1,1,red);
  }
  function parcel(a,x,y){
    a.box(x-15,y-18,30,18,sand,ink,honey);a.r(x-12,y-10,23,2,wood);
    a.box(x-9,y-14,18,9,cream,coffee);a.r(x-1,y-18,3,18,paper);
  }
  function table(a,x,y,age,cups=3){
    const {r,e,box}=a;
    e(x,y-2,55,7,shade);
    for(let i of [-46,-32,32,46])box(x+i,y-18,5,18,coffee,ink);
    box(x-56,y-34,112,24,coffee,ink,sand);box(x-56,y-35,112,20,wood,ink,honey);
    r(x-55,y-28,110,1,coffee);r(x-55,y-22,110,1,coffee);
    if(age===15){parcel(a,x-31,y-24);parcel(a,x+24,y-22);parcel(a,x+22,y-39);return;}
    if(age===8||age===3){
      r(x-50,y-34,100,19,cream);
      for(let i=0;i<13;i++)r(x-50+8*i,y-34,4,19,'#ec865d6d');
      for(let i=0;i<3;i++)r(x-50,y-34+7*i,100,4,'#df584348');
    }
    for(let i=0;i<cups;i++){
      const u=x-32+i*34,v=y-23-i%2*4;
      e(u,v,10,4,coffee);e(u,v-1,9,4,cream);e(u,v-1,6,2,i%2?red:honey);
      r(u-8,v-2,7,2,paper);r(u+6,v-3,6,1,steel);
      r(u-15,v-8,6,6,tint);r(u-14,v-7,1,4,paper);r(u-15,v-8,6,2,dark);
    }
  }
  function prop(a,x,y,k,age){
    const {r,box,line,e}=a;
    if(k==='debbie'){
      box(x-20,y-62,41,62,age===3?tint:age<15?pool:steel,ink,paper);
      r(x+17,y-60,3,59,blue);r(x-19,y-44,36,2,dark);r(x-18,y-42,35,1,cream);
      for(const v of [-55,-38]){r(x-16,y+v,3,8,dark);r(x-15,y+v,1,7,cream);}
      for(let i=0;i<5;i++){
        const u=x-8+noise(x,i)%16,v=y-38+noise(i,x)%19;
        r(u,v,7,8,[pink,light,paper,peach,cream][i]);r(u+3,v,2,2,[wine,red,blue][i%3]);
      }
      apple(a,x+2,y-66,red);return;
    }
    if(k==='breezy'){bench(a,x,y,age===5?duck:red);if(age===15)parcel(a,x-5,y-9);return;}
    if(k==='erin'){
      e(x,y,28,5,shade);box(x-17,y-22,34,21,wine,ink,red);
      box(x-8,y-26,14,6,ink);r(x-6,y-25,10,3,sand);
      for(let i of [-11,10]){r(x+i,y-21,3,19,sand);r(x+i,y-15,3,3,cream);}
      r(x-4,y-11,6,7,paper);r(x-4,y-9,5,1,red);return;
    }
    if(k==='sakura'){
      for(let i of [-13,13]){r(x+i,y-42,4,42,coffee);r(x+i+2,y-42,1,41,sand);}
      for(let i=0;i<3;i++){
        const v=y-47+13*i,u=x+i*6-6;
        box(u-22,v,44,12,i===1?duck:coffee,ink,sand);
        a.text(u,v+3,['TO HERE','HALF','TO THERE'][i],cream);
      }
      return;
    }
    if(k==='phone'){
      box(x-21,y-58,42,59,wine,ink,red);
      box(x-19,y-52,38,27,steel,ink,tint);r(x-17,y-48,3,18,blue);
      box(x-12,y-48,25,19,tint,ink,paper);
      box(x-10,y-45,9,12,coffee,ink);e(x+6,y-40,5,5,cream);e(x+6,y-40,3,3,wood);
      for(let j=0;j<17;j++)r(x-8+(j%3),y-34+j,2,2,ink);
      return;
    }
    e(x,y,31,6,shade);
    for(let n of [-21,18])box(x+n,y-16,5,16,coffee,ink);
    box(x-27,y-26,54,13,wood,ink,sand);
    if(k==='isha'){
      for(const s of [-1,1])line(x-2,y-34,x+14*s-1,y-18,ink,2);
      box(x-11,y-49,22,15,steel,ink,tint);box(x-6,y-52,12,4,ink,ink,steel);
      e(x,y-42,6,6,ink);e(x,y-42,4,4,blue);r(x-2,y-45,3,2,paper);r(x+7,y-46,2,2,red);
      box(x+12,y-30,6,9,slate,ink,cream);
    }else if(k==='leda'){
      for(let i=-1;i<=1;i++){
        e(x+14*i,y-22,6,2,coffee);r(x-4+14*i,y-30,9,9,i===0?red:cream);
        e(x+14*i,y-30,4,2,i===0?peach:paper);
      }
    }else{
      box(x-16,y-41,32,21,steel,ink,tint);
      for(let j of [-8,8]){e(x+j,y-44,9,9,ink);e(x+j,y-44,7,7,wood);e(x+j,y-44,2,2,cream);}
      line(x-13,y-40,x+19,y-23,ink);
      r(x-12,y-27,8,3,red);r(x+4,y-28,8,3,light);
    }
  }
  function car(a,age){
    const {r,box,w,h,e,line}=a;
    hills(a,age,84);
    r(0,84,w,38,dark);
    const main=age<=5?duck:age===15?coffee:dark;
    r(0,0,w,32,main);r(0,29,w,4,ink);r(0,28,w,2,sand);
    for(let i=0;i<10;i++){
      const x=i*84;
      box(x,6,84,21,main,ink,blue);
      for(let j=0;j<3;j++)r(x+7,11+j*4,70,2,dark);
      r(x,31,12,86,main);r(x+1,33,2,72,steel);r(x+11,31,1,80,ink);
      for(let y=36;y<=97;y+=26)r(x+6,y,2,2,sand);
      for(let j=0;j<3;j++)line(x+28+j*16,33,x+13+j*16,74,'#ffffef17',4);
      r(x+46,33,3,65,ink);r(x+48,33,1,65,sand);
      r(x+12,35,72,6,ink);r(x+12,35,72,2,wood);
      if(age!==15)for(let j=0;j<2;j++){
        const u=x+(j?70:12);
        r(u,37,14,48,wine);r(u+3,38,3,45,red);r(u+8,38,2,45,red);
        r(u+2,64,10,3,honey);r(u+7,64,4,4,sand);
      }
    }
    r(0,87,w,33,main);r(0,86,w,4,ink);r(0,88,w,2,sand);
    r(0,117,w,7,ink);r(0,117,w,1,sand);
    for(let y=94;y<117;y+=6)r(0,y,w,1,'#1a274585');
    for(let j=0;j<10;j++){
      const x=j*84;
      r(x,90,3,27,dark);
      if(j===4)continue;
      r(x+6,0,2,30,ink);if(age!==15&&j%2===0)glow(a,x+7,33);
    }
    clock(a,385,45);sign(a,385,69,age===15?'LAST DAY':age===28?'FOR HIRE':'RIVERSIDE');
    r(0,124,w,h,coffee);
    for(let j=0;j<15;j++)for(let i=-1;i<13;i++){
      const x=i*72+((j%2)*33),y=124+j*9;
      const c=[wood,'#ab7053','#9a5e48','#965844'][noise(26+i,18+j)%4];
      r(x+1,y,71,8,c);r(x+5,y,53,1,'#ffbf7647');r(x+8,y+5,22,1,'#89473d56');
      r(x+3,y+3,1,1,coffee);r(x+68,y+3,1,1,coffee);
    }
    r(0,124,w,9,shade);
    r(0,152,w,47,wine);r(0,155,w,2,sand);r(0,194,w,2,sand);
    for(let j=0;j<70;j++){
      const x=12*j;
      for(let i of [-1,1]){r(x+2,175+i*12,9,1,wood);r(x+3,175+i*9,4,1,wood);}
      if(age>=15)r(x,173,4,1,wood);
    }
    r(0,h-23,w,23,ink);r(0,h-22,w,13,dark);r(0,h-22,w,2,sand);
    for(let x=6;x<w;x+=16)r(x,h-17,2,2,wood);
    box(355,h-31,60,30,dark,ink,tint);sign(a,385,h-28,'PIER',blue);
  }
  function diner(a,x,y,age){
    const {r,e,box}=a;
    for(let s of [-1,1]){
      const u=x+s*82;
      for(let i of [-10,10]){e(u+i,y-7,10,10,ink);e(u+i,y-7,6,6,steel);e(u+i,y-7,3,3,ink);}
      box(u-23,y-12,46,7,slate,ink,steel);
    }
    box(x-116,y-73,232,58,duck,ink,pool);box(x-120,y-70,240,43,blue,ink,pool);
    box(x-122,y-74,244,10,dark,ink,pool);
    box(x-97,y-82,194,9,steel,ink,tint);box(x-76,y-84,152,3,steel,ink);
    r(x-115,y-27,230,6,duck);r(x-115,y-31,230,3,sand);r(x-118,y-62,236,1,honey);
    for(let s of [-1,1])for(let j=0;j<4;j++){
      const u=x+s*(26+j*25);
      box(u-10,y-57,21,21,age===15?slate:age===28?pool:sand,ink,paper);
      r(u-9,y-56,19,4,age===15?steel:honey);
      r(u-8,y-51,2,12,'#fff6d58a');r(u+5,y-51,1,8,paper);
      r(u-10,y-43,20,1,ink);r(u-9,y-40,18,3,age===15?steel:wine);
    }
    box(x-13,y-59,26,48,coffee,ink,wood);box(x-10,y-56,20,43,dark,ink,sand);
    box(x-8,y-54,16,18,age===15?steel:honey,ink,cream);r(x+6,y-31,2,2,honey);
    for(let i=0;i<3;i++)box(x-17-i*2,y-14+i*5,34+i*4,6,dark,ink,tint);
    sign(a,x,y-83,age===28?'DEPOT':age===15?'THURSDAY':'RIVERSIDE');
  }
  function pier(a,age){
    const {w,h,r,e,line,box}=a;
    hills(a,age,91);r(0,91,w,h,blue);r(0,92,w,14,steel);
    for(let i=0;i<199;i++){
      const y=91+noise(i,44)%73;
      r(noise(i,38)%w,y,2+noise(i,11)%13,1,i%6?dark:pool);
    }
    if(age===28){
      e(421,137,131,8,shade);box(294,124,252,17,ink,ink,steel);r(299,131,242,2,red);
      for(let i of [316,342,501,527]){e(i,134,8,8,slate);e(i,134,4,4,ink);}
    }else{
      for(let x=273;x<551;x+=39){r(x,94,8,56,ink);r(x+2,107,2,32,wood);}
      r(262,123,300,7,ink);r(267,128,290,1,wood);
    }
    diner(a,420,125,age);
    for(let i=0;i<3;i++)box(381-i*3,125+6*i,78+i*6,6,wood,ink,honey);
    for(let i=0;i<19;i++){
      const x=i*44;
      if(x>365&&x<472)continue;
      r(x,116,5,33,ink);r(x+1,117,2,31,sand);
      for(let y of [120,131])if(x!==352){
        line(x+4,y,x+22,y+5,coffee,2);line(x+22,y+5,x+44,y,coffee,2);
      }
      if(i%3===0)glow(a,x+2,112);
    }
    for(let j=0;j<13;j++)for(let i=-1;i<14;i++){
      const x=i*67+((j%2)*29),y=144+j*8;
      const c=age>=15?[coffee,'#75474c','#8f5351'][noise(i+26,j)%3]:[wood,'#99554b','#a6604d'][noise(i+15,j)%3];
      r(x,y,67,8,coffee);r(x+1,y,66,7,c);r(x+3,y+1,40,1,'#ffe69325');
      r(x+3,y+4,1,1,ink);r(x+64,y+4,1,1,ink);
    }
    r(0,247,w,h-247,dark);
    for(let i=0;i<80;i++)r(noise(i,13)%w,248+noise(i,62)%16,6,1,blue);
    for(const x of [10,210,302,553,681,812]){
      if(window.FarmMaterials?.prop('tree',x,147,{w:44,h:86})!==false)tree(a,x,147,age);
    }
    for(let x of [85,153,293,465,718]){
      r(x-2,230,5,32,ink);r(x-1,232,2,22,wood);e(x+1,230,4,2,sand);
    }
    box(390,240,60,31,wood,ink,sand);sign(a,420,243,'STATION',dark);
    for(let x of [130,645]){
      line(x-86,57,x-32,74,ink);line(x-32,74,x+22,77,ink);line(x+22,77,x+94,45,ink);
      for(let v of [x+94,x-86]){r(v,43,3,105,ink);r(v+2,48,1,94,coffee);}
      for(let i=-3;i<=3;i++){
        const v=x+i*23,y=75-Math.round(i*i*2.1);
        r(v,y,1,6,ink);e(v,y+6,3,3,[peach,honey,paper,tint][(i+3)%4]);
      }
    }
    if(age===15)for(let x of [226,657,740])parcel(a,x,144);
    if(age===28)for(let x of [146,690]){
      box(x-20,130,40,16,wood,ink,honey);e(x,131,16,8,pine);
      for(let j=0;j<6;j++)e(x-12+j*4,121+noise(j,x)%5,2,2,j%2?pink:light);
    }
  }
  function paint(c,out,age,props){
    const a=FarmPlacesArt.kit(c);
    (out?pier:car)(a,age);
    for(const [k,,x,y] of props){
      if(k==='clock')continue;
      if(k==='table'||k==='today')table(a,x,y,age,age===28?1:3);
      else if(k==='chart'){a.r(x-3,y-32,6,32,coffee);sign(a,x,y-45,'618');}
      else if(k==='seat'){
        if(window.FarmMaterials?.prop('bench',x,y,{block:k,target:k,w:48,h:21})!==false)bench(a,x,y,duck);
      }
      else prop(a,x,y,k,age);
    }
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    return (d,p,clock)=>{
      const t=still?0:Math.floor(clock*12);
      d.drawImage(c,0,0);
      for(let j=0;j<(out?28:18);j++){
        const x=(noise(88,j)+t)%(c.width+20)-12,y=out?94+noise(j,41)%15:50+noise(j,1)%23;
        if(out?x<245||x>564:(x%84>28&&x%84<41||x%84>51&&x%84<65))p.rect(x,y,3,1,t%12<5?cream:honey);
      }
      const m=FarmThursday.marks();
      if(out){
        if(age>=5&&m.sakura!=null)p.rect(m.sakura?624:419,149,3,91,'#f9f0c0ab');
        if(age>=8&&m.isha!=null&&t%110===17&&!still)p.rect(0,0,c.width,c.height,'#ffedc321');
      }else{
        if(m.debbie!=null){p.ellipse(374,121,5,4,m.debbie?lime:red);p.rect(374,115,1,4,ink);}
        if(m.breezy!=null)p.rect(204,127,14,3,m.breezy?honey:tint);
        if(age===28&&FarmThursday.served())for(let x of [357,390,421]){p.ellipse(x,122,9,4,cream);p.ellipse(x,122,5,2,red);}
      }
    };
  }
  return {C,paint,person,apple,prop,bench,glow,clock,table,hills,diner,sign};
})();
