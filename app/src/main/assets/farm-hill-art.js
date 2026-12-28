/* The Signal Hill palette. All surfaces are drawn in integer pixel
   coordinates. The hill is seen again at a different scale in the
   classroom glass and in the walking maps. */
'use strict';
window.FarmHillArt=(()=>{
  const S=FarmHill,G=FarmHillSigns,N=FarmArt.noise;
  const color={
    black:'#17172e',night:'#242145',ink:'#392239',wine:'#642741',plum:'#7d3c57',berry:'#a64455',
    wood:'#723934',oak:'#a25032',clay:'#c26c43',rust:'#bc4534',red:'#ed5841',orange:'#f08c37',apricot:'#ffb864',
    pale:'#f7ce94',paper:'#ffe9b9',milk:'#fff4dc',shine:'#ffffed',yellow:'#ffdf50',sun:'#ffcc3f',
    reed:'#d0ae58',lime:'#cdd84b',grass:'#869d3a',leaf:'#5c7a36',fir:'#2c5839',pine:'#123c36',
    water:'#156678',aqua:'#2699a2',mint:'#66d5bc',foam:'#bcf5d6',sky:'#81cacd',glass:'#6ba4cc',
    indigo:'#212c56',deep:'#294777',blue:'#3c71ac',iris:'#6b62a3',violet:'#984981',rose:'#e4818b',
    ash:'#6a5963',stone:'#b38a7d',sand:'#dfaa7d',dusk:'#9f8298',cloud:'#f5c4ac'
  };
  const {black,night,ink,wine,plum,berry,wood,oak,clay,rust,red,orange,apricot,pale,paper,milk,shine,yellow,sun,
    reed,lime,grass,leaf,fir,pine,water,aqua,mint,foam,sky,glass,indigo,deep,blue,iris,violet,rose,ash,stone,sand,dusk,cloud}=color;
  const dyes=[rust,deep,fir,orange,violet];
  function kit(base,n=0){
    const {d,w,h,line,text,fade}=base;
    const r=(x,y,a,b,c)=>base.r(x,y,Math.round(a),Math.round(b),c);
    const e=(x,y,a,b,c)=>base.e(x,y,Math.round(a),Math.max(1,Math.round(b)),c);
    const f=(v,c)=>base.f(v.map(([x,y])=>[Math.round(x),Math.round(y)]),c);
    const box=(x,y,a,b,c,z=black,lit)=>base.box(x,y,Math.round(a),Math.round(b),c,z,lit);
    function stamp(x,y,size,fn){
      d.save();d.translate(Math.round(x),Math.round(y));d.scale(size,size);fn();d.restore();
    }
    function tag(x,y,t,c=black,sz=1){
      const width=sz*(4*t.length+2*(t.match(/[MNW]/g)||[]).length-1)+10;
      box(x-width/2,y,width,8+5*sz,c,ink,apricot);text(x,y+4,t,milk,sz);
    }
    const shadow=(x,y,a=12,b=3)=>e(x,y,a,b,'#34153052');
    const star=(x,y,c=yellow)=>{r(x-2,y,5,1,c);r(x,y-2,1,5,c);r(x,y,1,1,shine);};
    const glow=(x,y,k=10)=>{e(x,y,k*1.55,k*1.55,'#ffca391a');e(x,y,k,k,'#ffe33528');};
    const flag=(x,y,size=1,c=red)=>{
      stamp(x,y,size,()=>{
        r(0,-25,2,26,wood);r(0,-25,1,26,pale);e(0,-26,2,2,yellow);
        const dy=Math.round(2*Math.sin(n*.28));
        f([[1,-24],[10,-25],[19,-21+dy],[14,-18+dy],[19,-14+dy],[10,-17],[1,-15]],c);
        r(4,-22,4,4,paper);r(5,-21,2,2,c);
      });
    };
    function pineTree(x,y,size=1,c=fir,cold=false){
      stamp(x,y,size,()=>{
        shadow(0,0,10,2);r(-1,-15,3,16,wood);
        for(let i=0;i<3;i++){
          const ht=-6-i*6,w=10-i*2;
          f([[-w,ht],[0,ht-14],[w+1,ht],[3,ht-1],[1,ht+2]],pine);
          f([[-w,ht-1],[0,ht-14],[0,ht],[2,ht+1]],c);
          if(cold)f([[-w+3,ht-4],[0,ht-14],[w-3,ht-4],[1,ht-7],[-3,ht-4]],foam);
        }
      });
    }
    function bird(x,y,c=milk,v=0){
      const k=Math.round(Math.sin(.47*n+v)*2);
      e(x,y,2,1,c);line(x,y,x+4,y-1-k,c);line(x,y,x-3,y-1-k,c);
    }
    function lamp(x,y,size=1,lit=true){
      stamp(x,y,size,()=>{
        if(lit)glow(0,-7,9);
        r(-4,-3,9,3,black);r(-3,-2,7,1,orange);r(-3,-12,7,9,ink);
        r(-2,-11,5,7,lit?orange:ash);if(lit){r(-1,-10,3,5,yellow);r(0,-9,1,3,milk);}
        r(-4,-13,9,2,black);r(-3,-13,7,1,sun);e(0,-15,2,2,black);r(0,-15,1,3,paper);
      });
    }
    function bell(x,y,size=1,lit=true){
      stamp(x,y,size,()=>{
        if(lit)glow(0,-8,11);
        e(0,-3,3,3,ink);e(0,-3,2,2,apricot);e(0,-17,3,3,ink);e(0,-17,2,2,sun);
        e(0,-10,6,6,ink);r(-6,-11,13,6,ink);
        e(0,-10,5,5,sun);r(-5,-10,11,4,sun);r(2,-13,3,7,orange);r(4,-11,1,5,rust);
        r(-3,-12,1,4,milk);r(-1,-13,1,1,paper);r(-6,-6,13,2,wood);
        r(-8,-5,17,3,black);r(-7,-5,15,2,sun);r(-6,-5,6,1,shine);
      });
    }
    function sheep(x,y,size=1,mirror=false){
      stamp(x,y,size,()=>{
        if(mirror)d.scale(-1,1);
        shadow(0,0,10,2);
        for(const i of [-5,3]){r(i,-6,2,6,ink);r(i+2,-5,1,4,wood);}
        e(0,-7,8,5,ink);e(0,-8,7,5,sand);
        for(const [a,b] of [[-5,-9],[-2,-11],[2,-10],[4,-8]]){
          e(a,b,4,3,paper);r(a-1,b-2,3,1,milk);
        }
        e(-8,-7,2,2,paper);r(5,-11,5,7,ink);e(9,-6,2,2,ink);
        r(8,-10,1,2,milk);e(5,-11,3,3,wood);e(5,-11,2,2,sun);r(5,-12,1,2,oak);
        r(8,-12,3,1,ink);
      });
    }
    function bag(x,y,size=1){
      stamp(x,y,size,()=>{
        shadow(0,0,9,2);e(0,-8,7,6,ink);e(0,-8,6,5,apricot);e(-2,-10,3,2,pale);
        f([[-9,-8],[9,-8],[6,0],[-6,0]],ink);f([[-7,-7],[7,-7],[5,-1],[-5,-1]],oak);
        r(-7,-7,15,2,orange);r(-6,-3,12,1,reed);for(let k=-4;k<=4;k+=4)r(k,-6,1,5,apricot);
      });
    }
    function roll(x,y,size=1,c=paper){
      stamp(x,y,size,()=>{
        shadow(0,0);box(-8,-17,17,17,c,wood,milk);
        for(let j=0;j<4;j++)r(-4,-13+j*3,9-(j%2)*3,1,clay);
        box(-10,-18,20,4,pale,wood,milk);box(-10,-3,20,4,sand,wood,pale);
        e(4,-4,3,3,rust);r(3,-5,2,2,sun);
      });
    }
    function child(x,y,size=1,coat=red,dir=1,walk=0){
      stamp(x,y,size,()=>{
        d.scale(dir,1);
        shadow(0,0,6,1);
        r(-3-walk,-4,3,5,black);r(1+walk,-4,3,5,black);r(1+walk,-3,2,2,wood);
        f([[-5,-3],[-3,-12],[2,-12],[5,-3]],black);
        f([[-4,-4],[-2,-11],[2,-11],[4,-4]],coat);r(-2,-8,1,4,paper);r(2,-9,2,3,apricot);
        r(-4,-17,8,7,ink);r(-1,-16,5,6,sand);r(0,-16,4,5,pale);r(2,-15,1,2,black);
        r(-4,-18,7,3,black);r(-5,-16,4,5,wood);r(-4,-10,8,1,yellow);
        r(-5,-19,8,2,coat);r(-3,-20,5,1,coat);r(-5,-17,10,1,ink);r(-2,-19,4,1,paper);
      });
    }
    function pot(x,y,size=1,c=blue){
      stamp(x,y,size,()=>{
        shadow(0,0);e(0,-7,8,7,ink);e(0,-7,7,6,c);r(-5,-10,2,5,sky);r(-5,-14,11,3,ink);
        r(-5,-14,11,1,pale);r(-6,-5,13,1,sun);r(-4,-1,9,1,ink);
      });
    }
    function windowPane(x,y,a,b,lit=true){
      box(x,y,a,b,lit?apricot:deep,wood,pale);
      r(x+1,y+2,a-2,Math.max(2,b-5),lit?yellow:blue);r(x+1,y+2,2,b-4,lit?milk:sky);
      r(x+Math.floor(a/2),y,1,b,wood);r(x,y+Math.floor(b/2),a,1,wood);r(x-1,y+b,a+2,1,oak);
      if(lit)glow(x+a/2,y+b/2,a*.6);
    }
    function house(x,y,size=1,roof=rust,lit=false){
      stamp(x,y,size,()=>{
        shadow(0,0,24,4);
        box(-19,-26,39,27,clay,ink,paper);r(-18,-23,28,23,paper);r(10,-23,9,23,sand);
        r(-18,-24,36,4,stone);
        box(10,-41,6,21,clay,ink,paper);r(9,-42,8,2,ink);
        f([[-25,-21],[-10,-38],[10,-38],[26,-21]],ink);
        f([[-23,-23],[-9,-37],[10,-37],[24,-23]],roof);
        f([[-22,-23],[-9,-36],[0,-36],[-10,-23]],'#ffffff22');
        for(let i=-6;i<=6;i+=4)line(i,-36,i+Math.floor(i*.9),-24,ink+'50');
        r(-12,-38,25,1,apricot);r(-23,-23,47,1,apricot);r(-25,-21,51,2,ink);
        box(-5,-15,11,15,wood,ink,clay);r(-3,-13,7,13,ink);
        e(2,-6,1,1,sun);r(-7,-1,15,2,sand);
        windowPane(-16,-16,8,9,lit);windowPane(8,-16,8,9,lit);
        r(-18,-3,13,3,stone);r(6,-3,13,3,ash);
      });
    }
    function tower(x,y,size=1,s,lit=true,wire=false){
      stamp(x,y,size,()=>{
        shadow(0,1,18,3);box(-11,-43,23,44,sand,ink,pale);r(-9,-40,11,40,paper);
        r(5,-39,5,39,stone);r(-7,-19,3,8,ink);r(0,-19,3,8,ink);
        r(-13,-26,27,3,ink);r(-12,-26,25,1,apricot);r(-12,-5,24,4,wood);
        const c=S.law(s,5)===0?orange:deep;
        f([[-16,-41],[0,-58],[17,-41]],black);f([[-14,-42],[0,-56],[15,-42]],c);
        f([[-9,-42],[0,-56],[0,-42]],'#ffffff33');r(-16,-41,32,1,apricot);r(0,-62,1,6,wood);star(0,-62);
        if(wire){for(let i=0;i<4;i++){box(-10+5*i,-37,5,8,(lit&&i!==2)?yellow:ash,black,pale);}}
        else windowPane(-6,-38,12,10,lit);
        if(lit)glow(0,-33,13);
      });
    }
    return {d,w,h,n,line,text,fade,r,e,f,box,stamp,tag,shadow,star,glow,flag,pineTree,bird,lamp,bell,sheep,bag,roll,child,pot,windowPane,house,tower};
  }
  function skywork(a,s,ground,age=S.now(s)){
    const {w,fade,e,r,line,f,n,star,glow}=a,t=S.slot(s),late=t===3;
    const skies=[
      [blue,glass,sky,'#b9e0cc',paper,pale],[deep,blue,glass,sky,'#abe5db',foam],
      [indigo,iris,violet,rose,apricot,pale],[black,night,indigo,deep,iris,dusk]
    ];
    fade(0,ground,skies[t]);
    const x=Math.floor(w*[.26,.55,.78,.75][t]),y=Math.floor(ground*[.35,.21,.39,.27][t]);
    if(late){
      for(let i=0;i<w/3;i++){
        const u=N(i,3)%w,v=N(i,25)%ground;
        if(i%21===0)star(u,v,i%42===0?sky:milk);else r(u,v,1,1,(i+n)%13===1?milk:glass);
      }
      e(x,y,9,9,milk);e(x+3,y-2,8,8,indigo);
    }else{
      glow(x,y,13);e(x,y,9,9,t===2?yellow:milk);r(x-15,y+4,32,1,paper);
      for(let j=0;j<6;j++){
        const cx=(N(j,33)+Math.floor(n/4))%(w+44)-24,cy=4+N(j,31)%Math.floor(ground*.57);
        const hue=t===2?'#ffd397a8':'#fff8dfba';
        e(cx,cy,18,2,hue);e(cx-4,cy-2,8,3,hue);e(cx+6,cy-1,6,2,hue);r(cx-17,cy+3,30,1,'#ffeed872');
      }
    }
    for(let i=0;i<2;i++){
      const step=Math.floor(ground*(i?.67:.82)),off=15+age;
      for(let j=-1;j<=Math.ceil(w/step);j++){
        const cx=j*step+N(j+2,i+14)%17+off;
        const ht=ground*(i?.35:.65)-N(j,age+i)%8,tip=ground-ht;
        const col=late?(i?indigo:deep):i?deep:t===2?plum:blue;
        f([[cx-step,ground],[cx-step*.45,ground-.5*ht],[cx-step*.34,ground-.53*ht],[cx,tip],[cx+step,ground]],col);
        f([[cx,tip],[cx+step,ground],[cx+step*.56,ground],[cx+step*.26,ground-.37*ht],[cx+step*.17,ground-.28*ht]],'#19172b42');
        if(!i){
          const shade=late?iris:t===2?cloud:foam;
          f([[cx,tip],[cx+step*.36,tip+ht*.36],[cx+step*.1,tip+ht*.19],[cx+step*.04,tip+ht*.29],
            [cx-step*.07,tip+ht*.17],[cx-step*.21,tip+ht*.30]],shade);
          line(cx,tip,cx-step*.3,tip+.45*ht,late?dusk:milk);
        }
      }
    }
    r(0,ground-2,w,2,late?ink:pine);
  }
  function canal(a,s,y,h,n=a.n){
    const {w,r,e}=a,late=S.dark(s);
    r(0,y,w,h,late?deep:water);r(0,y+2,w,Math.max(1,h-5),late?indigo:aqua);
    for(let j=0;j<w/3;j++){
      const u=(N(j,26)+n*(1+j%3))%w,v=y+1+N(j,5)%Math.max(1,h-2);
      r(u,v,1+N(9,j)%12,1,late?j%6===0?apricot:blue:j%5===0?foam:mint);
    }
    for(let j=0;j<w/12;j++){const u=N(j,55)%w;e(u,y+h-2,3+j%6,1,late?ash:stone);}
  }
  function panorama(a,s,age,hero=''){
    const {r,e,f,line,w,h,n,child,sheep,pineTree,house,flag,bird,tower,shadow}=a;
    const late=S.dark(s),y=59;
    skywork(a,s,y,age);canal(a,s,y,29);
    for(let i=0;i<4;i++)pineTree(9+59*i,y,.76,leaf,S.climate(s)===4);
    house(35,y,.81,age%2?deep:rust,late&&S.law(s,5)!==1||!!s.final?.note);
    if(age>=2)house(64,y,.57,deep,late);if(age>=3)house(130,y,.63,rust,late);
    if(age>=5){
      tower(160,y,.83,s,true,true);for(let j=0;j<3;j++)line(43,28+j*2,151,35+j*2,ink);
    }else house(157,y,.9,deep,late||!!s.final?.note);
    if(age>=4)flag(180,y-8,1.15,rust);
    if(!late)bird(65+(n%96),14+3*Math.sin(n*.14),milk);
    for(let k=0;k<2;k++){
      const x=k?143:0;r(x,65,50,23,ink);r(x,65,50,15,leaf);r(x,65,50,4,lime);
      for(let j=0;j<17;j++)r(x+N(j,k)%49,65+N(j,k+44)%13,2,1,grass);
    }
    if(age===0){
      for(let i=0;i<4;i++){e(57+i*25,75,9,5,ash);e(56+i*25,73,8,3,pale);}
    }else{
      const color=age>=4?stone:oak;
      for(let i=0;i<5;i++){r(54+i*21,69,4,19,wood);r(54+i*21,69,2,19,color);}
      r(44,68,104,5,ink);r(44,68,104,3,color);r(44,67,104,1,pale);
      for(let j=0;j<9;j++)r(48+j*12,56,2,12,wood);
      r(49,56,97,1,wood);if(S.law(s,0)===1)r(49,60,97,1,wood);
    }
    child(46,68,1,red);child(146,68,1,blue,-1);
    if(age===0||hero==='arrival')sheep(20,78,1.12);
    else if(age>=3)child(64+n%65,68,.73,orange,1,n%2);
    if(age>=1&&S.law(s,0)===0)r(47,62,100,1,sun);
    if(late||s.final?.note){a.lamp(35,69,.9);if(S.law(s,5)===1||s.final?.note)a.lamp(160,69,.9);}
    r(0,87,w,h-87,night);r(0,87,w,1,sun);
    if(hero!=='arrival')a.text(w/2,90,'YEAR '+S.years[age],paper);
    else for(let j=0;j<8;j++)G.ink(a,j,52+12*j,88,1,s,pale,null);
  }
  function fabric(a,s,x,y,trim,dye,size=1){
    const {r,f,box,stamp}=a,c=dyes[dye||0];
    stamp(x,y,size,()=>{
      box(-39,-3,79,4,orange,black,pale);box(-34,0,69,40,c,ink,pale);
      for(let i=0;i<7;i++){
        r(-31+i*10,39,3,4,wood);r(-31+i*10,39,1,5,apricot);
        for(let j=0;j<2;j++){
          const l=-30+i*10,v=j===0?7:32;
          f([[l-4,v],[l,v-3],[l+4,v],[l,v+3]],paper);r(l-1,v-1,2,2,sun);
        }
      }
      for(let j=0;j<6;j++){
        const x=-31+11*j;
        r(x-1,12,10,16,ink);r(x,13,8,14,apricot);
        G.ink(a,trim?.[j]??(j%2?6:2),x+1,16,1,s,ink,pale);
      }
      r(-32,10,65,1,sun);r(-32,29,65,1,sun);
    });
  }
  function table(a,c=wood){
    const {r,e,line,w,h}=a;
    r(0,0,w,h,c);
    for(let i=0;i<h;i+=12){
      r(0,i,w,1,ink);r(0,i+1,w,1,clay);r((i*53)%w,i,2,11,ink);
      for(let j=0;j<4;j++)r(N(i,j+5)%w,i+2+N(i,j)%9,14+N(i,j)%28,1,j%2?'#2b123733':'#ffc07524');
    }
    for(let j=0;j<9;j++){
      const x=N(j,50)%w,y=N(j,25)%h;e(x,y,7,1,'#25132038');r(x-2,y,4,1,'#190f2a6b');
    }
    for(const x of [0,w-6]){r(x,0,6,h,ink);r(x+1,0,4,h,clay);r(x+2,0,1,h,apricot);}
  }
  function paperBox(a,x,y,w,h,c=paper){
    const {r,box,line}=a;
    r(x+3,y+3,w,h,'#24102a66');box(x,y,w,h,c,wood,milk);
    r(x+2,y+2,w-3,1,pale);r(x+1,y+h-3,w-2,1,sand);
    for(let j=0;j<9;j++)r(x+2+N(j,y)%Math.max(1,w-6),y+2+N(j,x)%Math.max(1,h-5),2,1,'#ad5c3c18');
  }
  function row(a,s,ids,x,y,width,size=2,focus=-1,outline=false,cell=null){
    if(!ids?.length)return;
    const count=Math.max(1,Math.floor(width/10));
    ids=ids.slice(0,count);
    const pitch=cell||Math.min(10*size+1,Math.floor(width/ids.length));
    size=Math.min(size,Math.max(1,Math.floor(pitch/10)));
    const begin=x-(ids.length-1)*pitch/2,t=size*9;
    ids.forEach((id,i)=>{
      const u=Math.round(begin+pitch*i),v=Math.round(y);
      const side=Math.floor(t/2),top=v-side;
      if(focus===i||outline){
        a.box(u-side-2,top-2,t+4,t+4,focus===i?sun:wood,ink,focus===i?milk:apricot);
        if(focus===i)a.f([[u-3,top-5],[u+4,top-5],[u,top-1]],yellow);
      }
      if(id!=null)G.ink(a,id,u-side+size,top+size,size,s,ink,focus===i?milk:paper);
      else{
        a.r(u-side,top,t,t,pale);a.r(u-side+2,top+t-3,t-4,1,wood);
      }
    });
  }
  function press(a,s,p){
    const {r,e,w,box,text,line}=a;
    table(a);box(8,5,176,85,ink,black,clay);
    for(let k=0;k<3;k++){
      const y=19+28*k;
      const stamps=k===0?p.goal:k===1?p.q.slots.map(v=>v.flip?G.mirror(G.glyph(s,v.id)):G.glyph(s,v.id)):p.output;
      box(14,y-12,40,24,[deep,wood,fir][k],black,apricot);
      text(34,y-2,['ORDER','METAL','PAPER'][k],paper);
      box(56,y-12,119,24,k===1?ash:pale,black,k===1?stone:paper);
      row(a,s,stamps,114,y,110,2,k===1?p.q.at:-1,k===1,27);
    }
    box(177,23,6,49,oak);e(180,24,4,4,red);r(179,21,2,1,paper);
  }
  function papers(a,s,p){
    const {r,e,w,h,tag,text,line,box,star}=a,k=p.kind;
    table(a);
    if(k==='press')return press(a,s,p);
    if(k==='word'||k==='packet'||k==='sheet'||k==='page'||k==='answer'||k==='lantern'){
      const group=p.ids||[],stamp=p.stamp;
      paperBox(a,15,11,w-30,71);
      for(let j=0;j<3;j++){
        const y=19+3*j; r(28,y,43-j*8,1,sand);r(99,y,56-16*j,1,sand);
        r(28,65+3*j,96-j*17,1,sand);
      }
      if(group.length>15){
        row(a,s,group.slice(0,15),96,37,150,1);
        row(a,s,group.slice(15,30),96,52,150,1);
      }else row(a,s,group,96,45,150,k==='word'?4:3);
      for(const x of [13,w-18]){box(x,8,7,78,sand,wood,milk);r(x+2,11,1,70,milk);}
      if(stamp!=null){
        r(142,68,8,19,wine);r(152,68,7,16,rust);e(150,70,13,13,wood);
        e(150,69,12,12,red);e(150,69,10,10,rust);G.ink(a,stamp,144,63,2,s,pale,null);
      }
      if(k==='lantern'||k==='answer')a.lamp(26,87,1.7);
      return;
    }
    if(k==='cuts'){
      const inc=p.ids.length>6?2:3;
      for(let i=0;i<p.ids.length;i++){
        const x=29+44*(i%4),y=26+45*Math.floor(i/4);
        box(x-17,y-19,36,37,ash,ink,pale);box(x-16,y-18,33,32,sand,stone,paper);
        G.ink(a,p.ids[i],x-3*inc,y-4*inc,inc,s,ink,null);
      }
      return;
    }
    if(k==='name'){
      skywork(a,s,43);canal(a,s,42,15);
      a.house(30,44,.8,red,true);a.house(162,44,.8,deep,true);
      a.bell(96,43,1.35);
      for(let i=0;i<2;i++)row(a,s,p.ids.slice(i*2,i*2+2),48+i*96,74,80,3,p.at-i*2,true,37);
      return;
    }
    if(k==='proof'||k==='restore'||k==='strip'){
      const old=k==='strip'?p.goal:p.old,items=k==='proof'?p.ids:p.items;
      const length=Math.min(15,Math.max(old.length,items.length)),size=length>7?1:2;
      for(let i=0;i<2;i++){
        const y=22+46*i;
        paperBox(a,13,y-18,166,39,i?paper:pale);
        const ids=i===0?old.slice(0,length):Array.from({length},(_,j)=>items[j]??null);
        row(a,s,ids,96,y+2,153,size,i===1&&k!=='proof'?items.length:-1);
      }
      if(k==='proof'){
        const pitch=Math.min(10*size+1,Math.floor(153/length));
        for(let i=0;i<Math.min(old.length,length);i++){
          if(items[i]!=null&&G.glyph(s,items[i])!==old[i])star(96+(i-(length-1)/2)*pitch,46);
        }
      }
      return;
    }
    if(k==='wage'){
      for(let i=0;i<3;i++){
        const x=41+55*i;
        box(x-23,15,46,63,i===p.at?yellow:clay,ink,pale);
        box(x-21,18,42,58,oak);r(x-19,40,38,4,pale);r(x-2,20,4,55,pale);
        if(i<p.at||p.help&&p.at===i)G.ink(a,p.ids[i],x-10,36,3,s);
        else{e(x,45,11,10,ink);text(x,40,'?',paper,2);}
        if(i<p.at)a.star(x,10);
      }
      return;
    }
    if(k==='cloth'){
      fabric(a,s,95,8,p.draft.line,p.draft.dye,1.75);
      a.star(95+(p.draft.at-2.5)*19,90);
    }
  }
  function cutter(a,s,p){
    const {r,box,e,text,star}=a;
    table(a);box(4,2,113,113,ash,ink,pale);
    for(let j=0;j<49;j++){
      const x=8+15*(j%7),y=6+15*Math.floor(j/7),cut=p.bits[j]==='1';
      box(x,y,15,15,cut?night:sand,p.at===j?sun:ash,cut?black:pale);
      r(x+1,y+13,13,1,cut?dusk:stone);if(p.at===j)star(x+7,y+8,cut?yellow:ink);
    }
    box(125,9,57,48,ink,black,apricot);text(153,15,'CUT',pale);G.ink(a,p.bits,143,26,3,s);
    a.roll(147,100,1.35);a.bell(167,102,.95);
  }
  function relay(a,s,p){
    const {r,e,box,text,line,glow}=a,{q,list}=p;
    const input=FarmHillWire.bits(q.input),out=FarmHillWire.line(q.input,q.pins);
    table(a);box(12,4,168,87,night,black,apricot);
    text(43,10,'SWITCH',paper);text(149,10,'LAMP',paper);
    const colors=[red,sun,mint,glass];
    for(let j=0;j<4;j++){
      const x=70,y=24+14*j,z=24+14*q.pins.indexOf(j);
      line(x,y+1,121,z+1,black,3);line(x,y,121,z,colors[j],2);
    }
    for(let j=0;j<4;j++){
      const y=24+14*j,on=out[j]==='1';
      const c=colors[j],t=q.pins[j];
      box(42,y-5,22,11,ink,black,ash);box(input[j]==='1'?53:43,y-4,10,9,input[j]==='1'?c:ash,black,paper);
      text(35,y-2,'ABCD'[j],c);e(68,y,3,3,c);
      if(q.wire===j)box(119,y-6,43,13,plum,yellow,sun);
      e(123,y,3,3,colors[t]);text(157,y-2,'ABCD'[j],colors[t]);
      if(on)glow(141,y,7);e(141,y,5,5,black);e(141,y,4,4,on?yellow:ash);r(139,y-2,2,2,on?milk:stone);
    }
    G.ink(a,list[parseInt(out,2)],166,42,1,s);
    if(p.goal!=null)G.ink(a,p.goal,18,42,1,s);
    if(q.letters.length)row(a,s,q.print,96,82,162,1);
    else text(96,80,'THE LINE IS QUIET',stone);
  }
  function machine(a,s,p){
    const {r,e,f,box,text,line,star,glow}=a;
    const {board:b,frame:v}=p,L=FarmHillLanguage;
    r(0,0,192,112,black);box(1,0,114,112,ash,night,pale);box(4,2,108,108,night,ink,indigo);
    const u=k=>6+13*(k%8),z=k=>4+13*(k>>3);
    for(let k=0;k<64;k++){
      const x=u(k),y=z(k),wall=b.walls.includes(k),stair=b.stairs.includes(k);
      if(wall){
        r(x,y,12,12,(k+(k>>3))%2?night:indigo);
        r(x,y,12,1,deep);r(x+6,y+1,1,4,black);r(x,y+5,12,1,black);
        r(x+2,y+6,1,6,black);r(x+3,y+6,9,1,deep);
      }else{
        r(x,y,12,12,stone);r(x,y,12,10,sand);r(x,y,12,2,pale);
        if(stair){
          for(let j=0;j<3;j++){
            r(x,y+j*4,12,3,v.tick%2?deep:aqua);r(x,y+j*4,12,1,v.tick%2?blue:foam);
          }
        }
      }
      if(p.at===k){
        for(const [a,b] of [[0,0],[11,0],[0,11],[11,11]])r(x+a-1,y+b-1,3,3,yellow);
      }
    }
    b.targets.forEach((k,j)=>{
      const x=u(k),y=z(k),c=j?blue:red;
      box(x+1,y,10,11,c,ink,milk);r(x+3,y+3,6,8,j?indigo:wine);r(x+7,y+6,1,1,yellow);
      r(x,y+10,12,2,c);
    });
    b.lamps.forEach(k=>{
      const x=u(k),y=z(k),lit=v.lights.includes(k);
      if(lit)glow(x+6,y+5,9);
      r(x+4,y+1,4,10,black);r(x+2,y+3,8,6,black);r(x+3,y+3,6,5,lit?yellow:ash);
      r(x+5,y+4,2,3,lit?milk:plum);
    });
    for(let z0=0;z0<v.people.length;z0++){
      const i=v.people.length===1?0:(v.active+1+z0)%2,h=v.people[i],k=h.k;
      const x=u(k),y=z(k),c=i?blue:red;
      e(x+5,y+6,4,4,ink);e(x+5,y+5,3,3,c);r(x+4,y+3,3,1,milk);r(x+3,y+9,5,2,c);
      const [dx,dy]=L.move[h.d],nx=x+5,ny=y+5;
      f([[nx+dx*7,ny+dy*7],[nx+3*dx+3*dy,ny+3*dy-3*dx],[nx+3*dx-3*dy,ny+3*dy+3*dx]],
        i===v.active?yellow:paper);
      if(b.lamps.includes(k)&&v.lights.includes(k))star(x+1,y+1);
    }
    box(117,2,73,108,indigo,ink,stone);
    text(153,9,'BEAT '+v.tick,paper);
    const i=v.active,t=v.people[i],face=L.compass[t.d].toUpperCase();
    box(125,20,56,14,i?blue:rust,black,apricot);text(153,25,(i?'BLUE ':'RED ')+face,milk);
    text(153,40,'LAMPS '+v.lights.length+' OF '+b.lamps.length,pale);
    for(let j=0;j<b.people.length;j++){
      const x=140+j*28;
      a.child(x,71,.92,j?blue:red,j?-1:1);
      if(b.targets[j]===v.people[j].k)star(x,76);
    }
    if(p.at!=null)text(153,89,'PAINT',sun);
    else if(v.op>=0)G.ink(a,L.glyph(v.op),146,84,2,s,black,paper);
    else a.bell(153,102,1,false);
  }
  function counting(a,s,p){
    const {r,e,w,text,box,line,tag,bag,sheep}=a;
    skywork(a,s,32);r(0,32,w,35,grass);
    for(let i=0;i<w;i+=14){
      r(i,26,3,13,wood);r(i,26,1,11,sand);
    }
    r(0,29,w,2,oak);r(0,33,w,1,wood);
    for(let j=0;j<Math.abs(p.n);j++){
      const x=98+(j-(Math.abs(p.n)-1)/2)*29;
      if(p.k===0)sheep(x,56,1.27,p.n<0);else bag(x,56,1.24);
    }
    tag(27,40,p.n>0?'IN':'OUT',p.n>0?fir:rust);
    box(4,61,w-8,33,wood,ink,pale);
    for(let j=0;j<2;j++){
      text(27,67+j*14,j?'GRAIN':'SHEEP',paper);
      for(let i=0;i<9;i++){
        const x=51+15*i,y=69+j*14;
        e(x,y,6,4,ink);
        if(i<p.tally[j]){e(x,y-1,5,3,j?apricot:paper);r(x-2,y-3,3,1,milk);}
      }
    }
  }
  function atlas(a,s,p){
    const {r,e,w,h,line,tag,star,bell,shadow}=a;
    table(a);paperBox(a,10,5,172,86,pale);
    const xs=[40,96,152];
    for(let i=0;i<18;i++){
      const y=8+i*4;
      r(92+3*Math.sin(i*.8),y,8,4,aqua);r(94+3*Math.sin(i*.8),y,2,4,foam);
    }
    r(92,18,10,60,stone);
    for(let j=0;j<2;j++){
      const y=27+j*39;
      r(38,y,116,5,wood);r(38,y+1,116,2,sand);
    }
    for(const x of xs){r(x-2,27,5,40,wood);r(x-1,27,2,40,sand);}
    S.order.forEach((k,j)=>{
      const x=xs[j%3],y=j<3?25:65;
      shadow(x,y+9,18,2);
      if(j===5)a.tower(x,y+5,.45,s,true,S.now(s)>=5);
      else if(j===1){
        a.box(x-18,y-4,36,7,oak,ink,paper);r(x-14,y-6,2,11,wood);r(x+12,y-6,2,11,wood);
        r(x-14,y-6,28,1,wood);
      }else a.house(x,y+6,.47,dyes[j%5],k===p.k);
      tag(x,y+7,S.places[k][1],k===p.k?fir:ink);
      if(p.k===k)bell(x+17,y+3,.8);
      if(s.notes[S.now(s)+'/'+k])star(x-14,y-7);
    });
  }
  function room(a,s,p){
    const {w,h,n,r,e,box,line,star,shadow,pot,roll,child,lamp,windowPane}=a;
    table(a,oak);r(9,3,w-18,65,clay);r(9,6,w-18,52,sand);
    for(let x=12;x<w;x+=35){r(x,3,3,61,wood);r(x,3,1,61,pale);}
    r(9,52,w-18,5,wood);r(9,53,w-18,1,pale);
    for(let j=0;j<2;j++)windowPane(20+j*124,11,29,33,!S.dark(s)||s.house.lamp===1);
    fabric(a,s,96,7,s.house.trim,s.house.dye,1.05);
    if(s.house.carpet===1){
      box(42,67,108,27,dyes[s.house.dye||0],ink,pale);box(48,70,96,21,oak,yellow);
      for(let j=0;j<12;j++){r(46+j*9,91,2,4,sand);r(46+j*9,64,2,4,sand);}
    }
    const visitor=p.kind==='person';
    box(11,63,58,20,oak,ink,pale);box(15,53,55,23,paper,ink,milk);box(28,54,43,21,deep,black,blue);
    r(33,56,3,18,pale);r(59,56,3,18,paper);r(16,56,9,17,milk);
    box(128,62,53,12,wood,ink,sand);r(129,71,4,11,ink);r(174,71,4,11,ink);
    if(s.house.tree===1){
      pot(116,68,1.1);
      for(let j=0;j<=S.now(s);j++){
        const x=116+(j%2?1:-1)*(6+j%3),y=47-j*3;
        line(116,55,x,y,wood,2);e(x,y,5,3,fir);r(x-3,y-2,4,1,lime);
      }
    }
    if(s.house.mirror){box(9,11,12,22,deep,wood,milk);r(11,14,8,14,sky);line(11,25,18,16,milk);}
    if(s.house.birds===1)for(let j=0;j<2;j++)a.bird(71+j*44,12+j*5,yellow,j*2);
    if(s.house.lamp===1||visitor)lamp(163,63,1.34);
    if(s.house.book===1)roll(139,62,.88);
    if(s.house.museum){box(62,64,21,21,glass,wood,pale);a.bell(72,81,.68);r(64,66,1,13,foam);}
    if(s.backpage){
      e(156,77,15,4,paper);for(let j=0;j<3;j++)e(148+j*7,74-j%2*3,4,5,lime);
    }
    if(visitor)child(95,82,1.74,dyes[p.id%5],p.id%2?-1:1);
    if(p.kind==='fragment'){
      paperBox(a,75,44,36,41);G.ink(a,p.stamp,83,54,3,s,ink,pale);star(101,47);
    }
    if(p.kind==='school'){
      box(55,58,82,15,oak,ink,paper);r(59,73,3,16,ink);r(130,73,3,16,ink);
      for(let i=0;i<3;i++)a.roll(72+25*i,66,.86);
      child(48,84,1.3,red);child(140,85,1.23,blue,-1);
    }
  }
  function evening(a,s,p){
    const {w,h,n,r,e,f,box,text,line,lamp,star,child}=a;
    const glow=1+Math.sin(n*.21);
    skywork(a,{...s,step:3},65);
    canal(a,s,62,18);
    a.house(95,64,1.22,deep,true);a.pineTree(55,68,1.3,fir,true);a.pineTree(130,68,1.6,fir,true);
    for(let j=0;j<4;j++)a.bird(45+j*18+Math.floor(n/3)%65,18+5*(j%2),paper,j);
    r(0,75,w,21,wood);r(0,76,w,2,apricot);
    for(const x of [0,w-18]){
      r(x,0,18,h,wine);r(x+3,0,3,h,berry);r(x+9,0,3,h,ink);
      for(let j=0;j<8;j++)r(x+5,10*j,2,2,pale);
    }
    r(0,0,w,6,ink);r(0,2,w,1,pale);
    for(let i=0;i<4;i++){
      const x=[33,57,137,163][i],y=93;
      child(x,y,(p.face===i?2.1:i===1?1.12:1.72),[fir,red,deep,violet][i],i<2?1:-1);
    }
    a.glow(96,68,16+glow);lamp(96,90,1.7);a.star(97,58+glow);
    if(p.stamp){a.box(148,8,22,22,wood,ink,pale);G.ink(a,p.stamp,152,12,2,s);}
  }
  function counter(a,s,p){
    const {r,e,w,h,box,roll,bell,child,bag,pot,lamp}=a;
    skywork(a,s,45);r(0,45,w,51,stone);
    for(let i=0;i<8;i++)a.pineTree(8+25*i,47,.65);
    box(15,15,5,70,wood);box(172,15,5,70,wood);
    for(let j=0;j<14;j++){
      const x=12+12*j,c=j%2?paper:rust;
      a.f([[x+7,7],[x+18,7],[x+12,27],[x,27]],c);e(x+6,27,6,4,c);
    }
    child(92,70,1.8,blue);box(12,57,168,27,wood,ink,pale);
    for(let j=0;j<8;j++)G.ink(a,j,23+j*19,65,2,s);
    pot(32,59,1.12);bag(62,58,1.1);roll(121,59,1.15);lamp(156,59,1.35);
  }
  function album(a,s,p){
    const {w,h,r,e,box,star,roll,bell,lamp}=a;
    table(a);paperBox(a,21,9,75,78);paperBox(a,96,9,75,78);
    r(94,11,3,73,stone);r(98,14,1,65,pale);
    for(let n=0;n<7;n++){
      for(let i=0;i<6;i++){
        const item=s.notes[n+'/'+S.order[i]],x=32+(i>=3?76:0)+(i%3)*19,y=14+n*10;
        r(x-1,y-1,11,9,sand);
        if(item)G.ink(a,item.stamp,x+1,y,1,s,ink,pale);
        else r(x+1,y+5,6,1,wood);
      }
    }
    r(102,11,3,80,rust);r(103,12,1,75,red);
    lamp(18,78,1.4);bell(170,88,1.1);
  }
  function paint(base,s,p,n=0){
    const a=kit(base,n),k=p.kind;
    if(k==='atlas')return atlas(a,s,p);
    if(k==='stonecut')return cutter(a,s,p);
    if(k==='sheep')return counting(a,s,p);
    if(k==='machine')return machine(a,s,p);
    if(k==='relay')return relay(a,s,p);
    if(k==='market')return counter(a,s,p);
    if(k==='album')return album(a,s,p);
    if(['word','packet','sheet','page','answer','lantern','name','proof','restore','strip','press','cloth','cuts','wage'].includes(k))return papers(a,s,p);
    if(['last','door'].includes(k))return evening(a,s,p);
    if(['room','person','fragment','school'].includes(k))return room(a,s,p);
    if(k==='bell'){
      table(a);a.roll(40,80,2.2);a.roll(152,80,2.2);a.bell(96,81,3.5);
      G.ink(a,27,86,7,3,s,sun,null);a.star(71,27+4*Math.sin(n*.38));
      return;
    }
    if(k==='years'){
      panorama(a,s,S.now(s));
      for(let i=0;i<7;i++){a.box(12+i*25,61,21,22,i===S.now(s)?yellow:i<=s.age?paper:ash);G.ink(a,i,16+i*25,65,2,s,ink,null);}
      return;
    }
    if(k==='wires')return panorama(a,s,5);
    panorama(a,s,p.age??S.now(s),k);
  }
  return {color,dyes,kit,paint,skywork,canal,fabric,table,paperBox,row,panorama};
})();
