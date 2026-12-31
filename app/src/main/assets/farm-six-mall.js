/* Les Bien. Keep the original shop and badge illustrations as prints;
   the talking cutouts use the same stage without changing a saved print. */
'use strict';
window.FarmSixMall=(()=>{
  const ink='#171328',night='#0c0b19',plum='#482844',rose='#a93f56',red='#e6515c',
    oak='#a05742',honey='#df9059',gold='#ffcb73',ivory='#fff0c8',white='#fffbed',
    blue='#344365',lake='#207079',mint='#8fdfc8',silver='#a7b3bc',
    skin='#e8a078',tan='#b96952',lit='#ffd3a1',brown='#69363a';
  const chestnut={shade:'#3e2222',base:'#683721',glint:'#9b5630',light:'#ca864c'};
  const plates=new Map();
  function plate(key,draw){
    if(!plates.has(key)){
      const c=Object.assign(document.createElement('canvas'),{width:352,height:216});
      const a=FarmPlacesArt.kit(c);
      a.p=(color,...xy)=>{
        const pts=[];
        for(let i=0;i<xy.length;i+=2)pts.push([xy[i],xy[i+1]]);
        a.f(pts,color);
      };
      a.l=(color,w,...xy)=>{
        for(let i=0;i+3<xy.length;i+=2)a.line(xy[i],xy[i+1],xy[i+2],xy[i+3],color,w);
      };
      a.spark=(x,y,n,col)=>{a.r(x-n,y,n*2+1,1,col);a.r(x,y-n,1,n*2+1,col);a.r(x,y,1,1,white);};
      draw(a);plates.set(key,c);
    }
    return plates.get(key);
  }
  function rack({r,e,l,p,box},x){
    const wool=[rose,'#d57660','#dca158','#4b9491','#556697','#956189'];
    box(x,43,84,79,plum,ink,honey);
    box(x+3,47,78,70,'#482339',oak);
    for(const u of [x+5,x+75])box(u,54,4,61,honey,ink,gold);
    box(x+3,53,78,4,honey,ink,gold);
    for(let i=0;i<6;i++){
      const u=x+13+i*11,v=65+i%3*2,h=v+32+(i%2)*5,c=wool[(i+(x>120?3:0))%6];
      l(gold,1,u-2,54,u,52,u+2,54,u,57,u,v-4,u-8,v,u+8,v,u,v-4);
      p(ink,u-3,v-3,u-10,v+1,u-12,h-6,u-8,h-6,u-8,h,u+8,h,u+8,h-6,u+12,h-6,u+10,v+1,u+3,v-3);
      p(c,u-3,v-2,u-9,v+2,u-11,h-7,u-7,h-7,u-7,h-1,u+7,h-1,u+7,h-7,u+11,h-7,u+9,v+2,u+3,v-2,u,v+2);
      l('#fff0c878',1,u-9,v+3,u-4,v,u,v+4,u+3,v);
      l('#37163185',2,u-6,v+6,u-7,h-8);r(u,h-15,1,12,'#34163170');
      if(i%2===0){r(u+2,v+8,3,6,ivory);r(u+2,v+12,3,1,tan);}
    }
    box(x-2,111,88,11,oak,ink,honey);e(x+42,124,45,3,'#29133063');
  }
  function interior(a){
    const {r,e,p,l,box,text,spark}=a;
    r(0,0,352,126,'#c97a66');
    for(let x=0;x<352;x+=8){r(x,0,2,120,'#b96b61');r(x+2,2,1,115,'#e39071');}
    box(-2,112,356,11,oak,ink,gold);
    r(0,123,352,93,'#be7355');
    for(let y=124;y<216;y+=13){
      r(0,y,352,12,'#dc9568');r(0,y,352,1,'#f2b577');
      for(let x=y*3%62-62;x<352;x+=62){
        r(x,y,1,12,'#af6754');r(x+3,y+3,2,1,oak);r(x+57,y+9,1,1,oak);
        r(x+9,y+4,20+x%8,1,'#eaa975');r(x+15,y+8,12,1,'#d0865c');
      }
    }
    r(0,123,352,8,'#4d203739');
    box(-5,-2,362,12,plum,ink,honey);r(0,8,352,1,gold);
    rack(a,8);rack(a,260);
    for(const x of [49,303]){
      r(x-1,9,3,17,plum);e(x,28,11,7,oak);e(x,30,10,5,gold);
      e(x,31,8,3,white);p('#fff0b623',x-8,31,x+8,31,x+45,98,x-45,98);
    }
    for(const x of [102,216]){
      box(x,39,34,84,plum,ink,gold);
      for(let j=0;j<5;j++){
        r(x+3+j*6,41,4,80,rose);r(x+3+j*6,41,1,72,'#df605b');
      }
    }
    box(136,38,80,80,oak,ink,gold);box(141,43,70,69,'#5a3350',plum,honey);
    for(let k=0;k<2;k++){
      const y=73+k*30;
      for(const x of [146,178]){
        for(let i=0;i<4;i++)box(x+i%2,y-6-i*5,26,6,[rose,lake,blue,honey][(k+i)%4],ink,'#efc189');
      }
      box(140,y,72,4,oak,ink,gold);
    }
    box(103,4,146,38,plum,ink,gold);box(106,7,140,32,'#234c52',honey,gold);
    for(const x of [117,235])spark(x,23,4,gold);
    text(176,17,'LES BIEN',ink,3);text(176,15,'LES BIEN',ivory,3);
    // Gift counter and a pair of red rain boots on the end display.
    box(133,110,86,31,oak,plum,honey);box(130,105,92,7,honey,ink,gold);
    box(150,118,51,14,plum,ink,honey);text(176,123,'GIFT WRAP',ivory);
    for(const [x,y] of [[143,90],[158,95],[195,87]]){
      box(x,y,16,105-y,rose,plum,red);r(x+6,y,3,105-y,gold);
      l(gold,1,x+7,y,x+3,y-3,x+6,y-4,x+7,y,x+10,y-4,x+12,y-3,x+7,y);
    }
    e(39,180,46,6,'#4e233c69');box(-4,149,76,30,oak,ink,honey);
    box(-6,144,81,9,honey,plum,gold);
    for(const x of [24,49]){
      box(x,123,14,22,red,plum,'#ff9676');box(x-9,136,23,9,red,plum,'#ff9676');
      r(x+1,134,11,5,red);r(x-8,142,21,2,plum);r(x+1,126,12,2,gold);r(x+3,129,2,5,'#ffa588');
    }
  }
  function shopper({d,p,l,r,e,box}){
    // A broad wig, dark glasses and a folded scarf.
    d.save();d.translate(232,106);
    e(0,60,28,5,'#58214266');
    for(const x of [-12,3]){box(x,31,10,25,blue,ink);box(x-4,52,14,7,ink,ink,'#725069');}
    p(ink,-15,0,11,0,21,14,16,22,19,40,-18,40,-16,24,-24,19);
    p('#7a4880',-14,1,10,1,19,14,13,20,17,38,-16,38,-14,23,-22,18);
    l('#be7292',2,-10,4,-3,15,-7,36);r(-15,24,29,3,plum);box(-5,23,6,5,honey,ink,gold);
    l(ink,2,13,25,16,17,21,17,24,25);box(9,24,19,16,lake,ink,mint);r(17,27,3,4,gold);
    e(-2,-13,22,23,ink);e(-2,-13,20,22,chestnut.shade);e(-5,-11,14,15,skin);
    p(chestnut.base,-23,-5,-20,-26,-13,-34,2,-36,13,-29,19,-16,17,4,9,-5,8,-20,1,-25,-11,-19,-18,-19);
    l(chestnut.glint,3,-18,-25,-8,-32,3,-32);l(chestnut.light,1,-16,-27,-8,-32,-4,-32);
    l(chestnut.glint,2,3,-28,11,-21,13,-8);
    r(-20,-15,32,3,ink);
    for(const x of [-19,-5]){box(x,-16,12,9,blue,ink);r(x+1,-11,10,4,ink);l(silver,1,x+2,-12,x+5,-15);}
    r(-11,-4,6,2,rose);l(ink,7,-18,-2,-6,3,8,-2);l(mint,4,-17,-1,-5,4,9,-1);
    l(lake,4,4,4,1,15,6,20);d.restore();
  }
  function sweeper({d,p,l,r,e,box,text}){
    d.save();d.translate(119,112);
    e(-8,70,40,6,'#57213968');
    for(const x of [-13,4]){
      box(x,37,13,31,blue,ink,silver);box(x-5,62,18,8,plum,ink,'#8f6471');
    }
    p(ink,-15,-2,10,-3,21,4,24,25,18,29,18,45,-17,45,-18,30,-29,24,-25,9);
    p(lake,-14,-1,10,-2,19,5,22,24,16,28,16,43,-15,43,-15,27,-27,23,-23,10);
    p('#389891',-13,0,-1,9,-10,33,-15,33,-15,23,-24,20,-21,9);
    l(ink,2,-1,8,-1,42);r(-14,35,30,4,blue);
    box(2,9,15,10,ivory,ink,gold);text(9,12,'JE',ink);r(6,12,3,1,ink);
    e(-6,-17,21,22,ink);e(-6,-18,20,20,silver);e(-8,-14,15,16,tan);e(-9,-15,14,15,lit);
    p(white,-25,-15,-26,-27,-20,-25,-21,-33,-11,-31,-13,-38,-3,-34,2,-38,10,-30,14,-18,6,-12,2,-26,-7,-22,-17,-26);
    l(silver,2,-20,-28,-9,-24,1,-28,7,-20);
    for(const x of [-18,-6]){l(brown,2,x,-17,x+5,-16);r(x+1,-14,3,4,ink);}
    // The waxed moustache is conspicuously darker than his hair.
    p(night,-10,-8,-17,-10,-24,-6,-28,-11,-29,-5,-24,0,-17,-1,-10,-5,-3,0,5,0,10,-5,9,-11,5,-6,-2,-10);
    r(-13,-11,5,3,skin);
    // One hand on either side of the broom handle.
    l(ink,12,13,24,-3,26,-9,22);l(lake,8,15,25,-1,27,-7,23);
    l(ink,5,-43,73,-3,6);l(honey,3,-42,74,-2,7);l(gold,1,-42,74,-2,7);
    for(const [x,y] of [[-23,30],[-11,15]]){
      box(x-3,y-3,10,10,skin,ink,lit);r(x,y+2,6,1,tan);
    }
    e(-51,84,25,3,'#60233467');
    p(ink,-45,58,-33,64,-41,86,-71,76);p(honey,-44,60,-35,65,-42,84,-68,75);
    for(let j=0;j<6;j++)l(gold,2,-45+j*2,65+j,-65+4*j,74+j*2);
    l(brown,4,-49,61,-36,68);l(red,2,-48,62,-36,68);
    for(let j=0;j<14;j++)r(-80+j*7%33,83+j*11%8,1+j%3,1+j%2,oak);
    d.restore();
  }
  function closeup({d,r,l,p,box,text,spark}){
    r(0,0,352,216,'#16132835');
    l(ink,4,133,126,159,140,183,140);l(gold,2,134,127,160,141,184,141);
    spark(129,126,5,ivory);
    box(174,62,168,106,ink,night,gold);box(177,65,162,100,lake,honey,mint);
    p('#15515e',178,65,206,65,183,164,178,164);
    box(187,77,141,77,ivory,ink,gold);box(189,79,137,20,plum,ivory);
    text(257,84,'LES BIEN',gold,2);
    for(const x of [197,317])spark(x,89,3,honey);
    // The handwritten initials on the clerk's pin.
    d.save();d.translate(257,124);
    l(blue,2,-44,-7,-41,-13,-31,-16,-14,-16,-8,-13,-17,7,-23,16,-30,20,-39,20,-44,17,-43,13,-36,10,-12,4,3,-2);
    l(blue,3,-14,-14,-22,6,-28,15,-33,19);
    l(blue,2,35,-11,38,-15,33,-17,22,-16,13,-12,8,-7,9,-4,15,-2,25,-3,20,-6,11,-3,3,2,-1,9,3,14,16,15,29,11,40,4);
    l(blue,3,17,-13,10,-7,10,-4);l(blue,3,7,1,1,8,4,12);
    d.restore();
  }
  function partner({p,r,l,e}){
    const hair=chestnut.base,glint=chestnut.glint;
    p(night,4,214,10,183,49,161,66,143,135,144,145,161,185,180,199,214);
    p(brown,78,124,124,120,129,165,148,180,103,211,56,171,75,156);
    p(tan,80,141,119,128,124,165,133,172,100,201,65,168,78,158);
    p(skin,88,153,112,143,115,166,126,178,99,192,74,170);
    p('#ebe4cf',49,167,75,153,101,195,127,157,149,170,118,216,79,216);
    p(ink,1,216,8,186,64,155,98,216);p(ink,103,216,133,154,186,182,200,216);
    l(blue,3,55,166,42,179,61,182,52,188,86,216);
    l(blue,3,136,161,156,181,141,182,146,191,116,214);
    l(gold,1,75,160,90,177,104,181,124,161);e(103,182,3,4,ivory);
    p(night,53,130,35,103,36,68,31,60,38,36,59,20,80,14,113,17,148,34,166,59,158,106,141,127,121,130);
    for(const x of [52,144]){
      e(x,97,10,18,brown);e(x,96,8,16,skin);e(x,95,5,10,tan);r(x-2,99,4,7,brown);
      e(x,113,4,5,honey);e(x-1,111,3,3,white);
    }
    p(brown,50,63,95,32,148,65,142,109,121,134,103,146,89,146,70,133,54,107);
    p(tan,52,63,95,33,145,66,139,108,120,132,103,145,90,145,71,131,56,105);
    p(skin,54,65,99,36,139,71,133,104,123,115,118,129,102,142,89,142,75,129,60,103);
    p(lit,57,65,81,46,114,48,129,66,117,73,88,74,74,70,60,78);
    p(lit,58,96,77,101,86,107,74,116,62,110);p(lit,106,107,117,101,129,96,123,108,116,113);
    p(hair,42,102,35,69,37,47,54,27,82,16,104,20,119,18,145,34,161,57,155,75,146,96,140,85,120,66,106,42,99,59,80,72,62,74,77,61,56,75,51,94);
    p(glint,39,64,48,40,72,26,91,24,72,33,58,47,75,38,94,33,76,51,54,63,61,52);
    p(glint,116,25,136,32,153,54,130,39,141,57,125,46);
    l(chestnut.shade,3,40,82,67,64,100,38,81,61,63,73);
    l(chestnut.light,1,44,54,66,36,79,33);l(glint,2,117,46,126,61,148,78);
    for(const side of [-1,1]){
      const x=n=>96+n*side;
      p(tan,x(7),83,x(16),75,x(34),77,x(29),92,x(16),96);
      p(white,x(8),87,x(18),82,x(32),84,x(23),91,x(13),90);
      e(x(20),86,5,5,brown);e(x(20),86,3,5,night);r(x(19)-1,84,2,2,white);
      l(ink,2,x(8),87,x(17),82,x(24),82,x(29),84,x(35),81);
      l(brown,1,x(14),91,x(22),92,x(30),87);
      l(hair,2,x(6),78,x(23),70,x(35),75);
    }
    p(tan,97,82,101,87,102,99,106,105,97,109,91,106);
    p(lit,95,82,99,102,91,105);
    l(brown,1,87,105,91,105,96,108,101,105,104,105);
    l(tan,1,84,107,75,113,71,120);l(tan,1,106,108,116,113,120,120);
    p(rose,73,118,90,114,96,116,102,114,119,118,105,126,95,128,83,125);
    p(white,77,118,96,119,113,118,103,122,91,122);
    l(plum,1,74,117,90,118,99,118,117,117);l(lit,1,91,125,101,125);
    l(tan,1,89,130,100,131);p(lit,83,134,104,132,107,135,99,139,90,138);
  }
  function card(a,woman,fallback){
    const {r,e,l,box,text,spark}=a;
    const wash=woman?['#28132d','#552042','#973454','#db6055']:['#15203d','#24365b','#285879','#388c93'];
    r(0,0,352,216,night);box(5,5,342,206,wash[0],plum);
    for(let i=1;i<4;i++)e(100,102,99-i*6,102-i*6,wash[i]);
    for(let i=0;i<24;i++)spark(24+i*77%166,14+i*31%178,1+i%3,i%2?ivory:gold);
    if(fallback)partner(a);
    r(190,14,1,188,honey);r(193,14,1,188,plum);
    const x=266;
    for(const y of [51,155]){r(211,y,110,1,honey);spark(x,y,5,gold);}
    text(x,66,woman?'GIRLFRIEND':'MODERNITY',woman?'#ff9c98':mint,2);
    text(x,94,woman?'GHISLAINE':'JEFFREY',ivory,3);
    text(x,117,woman?'MAXWELL':'EPSTEIN',ivory,3);
    text(x,173,'SIX FEET APART',gold);text(x,185,'A WORK OF FICTION',ivory);
    for(const x of [0,347])r(x,0,5,216,night);
    for(const y of [0,211])r(0,y,352,5,night);
    for(const x of [5,346])r(x,5,1,206,honey);
    for(const y of [5,210])r(5,y,342,1,honey);
    for(const x of [8,343])for(const y of [8,207])spark(x,y,5,gold);
  }
  const photos={};
  function preload(){
    for(const name of ['cutouts','snapshot']){
      if(photos[name])continue;
      const image=photos[name]=new Image();
      image.src='art/six-'+name+'.webp';
      image.decode?.().catch(()=>{});
    }
  }
  const ready=name=>photos[name]?.complete&&photos[name].naturalWidth;
  // The three paper heads share a 160 by 224 cell. Each has its own
  // hinge, lip line, speaking rhythm and camera distance.
  const cuts=[
    {lip:181,x:51,height:140,center:160,beats:[1,0,3,0,1,2,0,3,1,0,2,0,1,0,3,1,0,1]},
    {lip:172,x:85,height:180,center:198,beats:[2,3,0,2,0,3,1,0,2,1,0,3]},
    {lip:159,x:115,height:158,center:115,beats:[1,3,1,0,3,0,1,2,0,2,3,0,1,0,2]}
  ];
  function clerk(d,index,age){
    const {lip,x,height,center,beats}=cuts[index];
    const open=beats[Math.floor(age*9)]||0,offset=index*160;
    const {rect:r,poly:f}=FarmArt.brush(d);
    const mouth=lip-4;
    d.save();d.translate(center,161-height);d.scale(height/224,height/224);
    // The clerk's teal uniform, collar and pin stay put when he talks.
    f([[-128,305],[-122,222],[-48,193],[40,189],[120,227],[130,305]],ink);
    f([[-122,305],[-117,226],[-48,197],[41,193],[115,231],[123,305]],lake);
    f([[-64,198],[-27,178],[34,182],[58,199],[0,253]],mint);
    f([[-47,190],[-25,170],[30,180],[45,191],[0,229]],plum);
    r(44,231,52,30,ink);r(46,233,48,26,ivory);
    d.font='17px "Ancestral Pixel",monospace';d.textAlign='center';d.fillStyle=ink;d.fillText('J.E.',70,254);
    d.translate(-80,0);
    if(open){
      r(x-27,mouth-19,56,25,night);r(x-15,mouth-6,33,8,'#a32249');
      r(x-21,mouth-open*5,42,4,ivory);
    }
    // Pivot the entire upper piece of paper. The jaw is a separate cut.
    d.drawImage(photos.cutouts,offset,lip,160,224-lip,0,lip,160,224-lip);
    d.translate(80,lip-5*open);d.rotate((index===0?1:-1)*open*.029);d.translate(-80,-lip);
    d.drawImage(photos.cutouts,offset,0,160,lip,0,0,160,lip);
    d.translate(x,mouth-5);
    for(const side of [-1,1]){
      d.save();d.scale(side,1);d.rotate(.025*open);
      f([[-3,1],[3,-9],[12,-13],[29,-9],[48,0],[57,-1],[63,-12],[64,0],[57,10],[43,14],[16,8],[2,4]],'#0e0814');
      f([[5,-5],[14,-10],[28,-7],[49,3],[31,0]],'#372337');
      d.restore();
    }
    d.restore();
  }
  function shop(d,badge=false,shot=0,age=Infinity){
    const image=plate(badge?'pin':'shop',a=>{
      interior(a);shopper(a);sweeper(a);if(badge)closeup(a);
    });
    const close=shot&&ready('cutouts');
    d.save();d.imageSmoothingEnabled=false;
    d.fillStyle='#26182b';d.fillRect(0,0,352,216);
    for(let i=0;i<13;i++){
      d.fillStyle=i%3?'#321d31':'#51283e';d.fillRect(0,5+i*17,352,2);
    }
    d.fillStyle='#130f21';d.fillRect(26,10,309,205);
    d.fillStyle='#fff2d5';d.fillRect(21,4,310,206);
    d.fillStyle='#a46243';d.fillRect(28,11,296,170);
    d.save();d.beginPath();d.rect(29,12,294,168);d.clip();
    if(close){
      const sx=[22,46,10][shot-1],sw=[174,139,214][shot-1];
      d.drawImage(plate('racks',interior),sx,44,sw,Math.round(sw*4/7),29,12,294,168);
      d.fillStyle='#35132a60';d.fillRect(29,12,294,168);
      clerk(d,shot-1,age);
    }else d.drawImage(image,0,3,352,201,29,12,294,168);
    d.restore();
    d.fillStyle=ink;d.font='13px "Ancestral Pixel",monospace';d.textAlign='center';d.textBaseline='middle';
    d.fillText(close?['J.E.    /    LES BIEN','J.E.    /    DETAIL','GIFT WRAP    /    COUNTER'][shot-1]:'INDEPENDENCE MALL    /    6:24 PM',176,195);
    d.restore();
  }
  function reveal(d,who){
    const woman=who==='girlfriend',fallback=woman&&!ready('cutouts');
    d.drawImage(plate(fallback?'stand-in':who,a=>card(a,woman,fallback)),0,0);
    if(fallback)return;
    d.save();d.beginPath();d.rect(6,6,184,204);d.clip();
    if(woman)d.drawImage(photos.cutouts,480,0,192,224,8,9,180,210);
    else FarmSixReveal.sprite(d,false,98,230,220);
    d.restore();
  }
  function together(d,age){
    if(!ready('snapshot'))return reveal(d,'girlfriend');
    const v=Math.min(1,age/.38),drop=Math.round(32*(1-v)**2);
    d.save();
    d.drawImage(plate('shop',a=>{interior(a);shopper(a);sweeper(a);}),0,0);
    d.fillStyle='#1b1128cb';d.fillRect(0,0,352,216);
    d.translate(176,108-drop);d.rotate(-.04+.125*(1-v)**2);
    d.fillStyle=night;d.fillRect(-98,-98,207,207);
    d.fillStyle='#fff2da';d.fillRect(-103,-102,206,204);
    d.drawImage(photos.snapshot,0,0,340,310,-96,-95,192,175);
    d.fillStyle=ink;d.textAlign='center';d.textBaseline='middle';d.font='12px "Ancestral Pixel",monospace';
    d.fillText('LES BIEN    /    STAFF PARTY',0,91);
    d.restore();
  }
  return {preload,shop,reveal,together};
})();
