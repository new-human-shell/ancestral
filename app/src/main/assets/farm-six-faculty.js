/* The mascots take the field. Rooms and battles use the same walking
   frames, drawn from the heels up on the same one-pixel grid. */
'use strict';
window.FarmSixFaculty=(()=>{
  const ids={knight:44,rider:45,barded:46,viking:47,horticulture:48,rawls:49,french:50,senior:51};
  const staff={
    horticulture:{age:46,sex:'Male',hair:3,hairColor:'#614038',shirtColor:'#34724d',skin:'#dc976c'},
    rawls:{age:41,sex:'Female',hair:5,hairColor:'#271e27',shirtColor:'#b6365a',skin:'#c88157'},
    french:{age:58,sex:'Female',hair:6,hairColor:'#a6a2ae',shirtColor:'#6d459a',skin:'#f0af88',glasses:1},
    senior:{age:45,sex:'Female',hair:8,hairColor:'#1e1424',shirtColor:'#254061',skin:'#cf926f'}
  };
  function install({waves,foes,school,middle,high}){
    function patrol(id,name,hp,power,interval,...moves){
      const n=ids[id];
      school[id]=staff[id]||{age:34};
      foes[id]=[name,interval,moves];
      waves[n]=[[id,hp,power]];
      (n<ids.viking?middle:high).push(n);
    }
    patrol('knight','Knight',105,15,61,['Shield Bash',.9,'one',31],['Longsword',1.4]);
    patrol('rider','Mounted Knight',126,16,52,['Charge',.88,'two'],['Lance',1.35]);
    // The horse can hardly budge. The lance has no such problem.
    patrol('barded','Knight in Full Plate',152,18,83,['Heavy Lance',1.55],['Full Plate',.94,'two',20]);
    patrol('viking','Viking',213,17,53,['Summon Thor',.86,'all'],['Summon Odin',1.24,'two',15],['Summon Loki',.86,'two',35],['Axe Throw',1.57]);
    patrol('horticulture','Horticulture Teacher',217,16,45,
      ['Get it out of the air.',1.04,'all'],['PVC Pipe',1.56],['Boxford Holly',.83,'two',16],
      ['Liriope',.67,'all'],['Pyracantha',1.57]);
    patrol('rawls','Miss Rawls',161,12,50,['Egyptian Accent',.83],['Fumer',.52,'all'],['Blessé',1.21]);
    patrol('french','French Teacher',273,17,42,
      ['Blessé',1.5],['Fumer',.75,'all'],['Geler',.87,'two',34],['Dormir',.81,'one',63]);
    patrol('senior','English Teacher',205,21,73,['Senior Project',1.94,'all'],['Rough Draft',.91,'two']);
    // Summons borrow the caller's stage. They never count as signatures.
    function helper(id,name,move,amount){
      school[id]={age:52};foes[id]=[name,78,[[move,amount]]];
    }
    helper('jacob','Jacob','Wrestle',1.1);
    helper('jasonParents','Mark & Susie','This is not a game.',.8);
    helper('ramyaParents','Satish & Roopa','Your relationship is invalid.',.8);
    helper('thor','Thor','Thunder',.86);
    helper('odin','Odin','Spear',1.24);
    helper('loki','Loki','Trick',.86);
    return ids;
  }
  const ink='#1c1730',midnight='#34324d',blue='#304782',azure='#406cc9',navy='#21325d',
    shade='#4b5575',steel='#778ba5',silver='#b4cee0',ice='#e4fbff',snow='#fffbe6',
    brown='#582b37',rust='#974438',copper='#cf7037',orange='#ffac54',gold='#ffd262',
    sun='#fff29e',wine='#812045',red='#df3650',coral='#ff7367',mint='#88e3ba';
  // All figures face screen left. Sprite flipping also reverses the stride.
  function boot({r,line},x,step,plate){
    const u=x+step,y=step<0?-4:-3;
    line(x-1,-9,u-1,y-1,ink,4);line(x,-8,u,y,plate?steel:rust,2);
    r(x-1,-7,3,2,plate?silver:orange);r(x-1,-7,2,1,plate?ice:gold);
    r(u-3,y,6,3,ink);r(u-2,y,4,2,plate?shade:brown);r(u-2,y,2,1,plate?ice:copper);
  }
  function helm({r,e,f,line},sway,heavy){
    // A feather nods independently of the visor.
    const x=heavy?10:8;
    f([[0,-28],[-1,-33],[3,-35],[x,-34],[x+3,-29+sway],[6,-30],[4,-32],[2,-29]],ink);
    f([[0,-29],[0,-32],[4,-34],[x,-33],[x+2,-30+sway],[6,-31],[3,-33],[2,-29]],heavy?gold:red);
    r(2,-34,5,1,heavy?sun:coral);r(0,-32,2,2,heavy?copper:wine);
    e(0,-24,7,7,ink);e(0,-24,6,6,shade);e(-1,-25,5,5,steel);
    e(-2,-26,4,3,silver);r(-4,-28,4,1,ice);r(-5,-27,2,3,ice);
    r(-2,-31,3,7,ink);r(-1,-30,2,5,heavy?gold:steel);r(-1,-30,1,5,heavy?sun:ice);
    r(-7,-26,12,2,midnight);r(-7,-26,8,1,ice);
    r(-7,-24,11,3,ink);r(-5,-23,2,1,gold);r(0,-23,1,1,sun);
    f([[-8,-23],[-5,-21],[4,-23],[5,-18],[1,-16],[-6,-16],[-8,-18]],ink);
    f([[-7,-22],[-5,-20],[3,-22],[4,-19],[1,-17],[-6,-17]],steel);
    r(-7,-21,2,3,silver);r(-7,-21,1,2,ice);
    for(const j of [-5,-3,-1])r(j,-20,1,3,midnight);
    line(-5,-16,2,-17,heavy?gold:ice);
    e(4,-23,2,2,ink);e(4,-23,1,1,gold);r(4,-24,1,1,sun);
  }
  function knight(a,step,sway,casting,mounted,heavy){
    const {d,r,e,f,line}=a;
    if(!mounted){
      boot(a,-3,step,true);boot(a,2,-step,true);
    }
    d.save();d.translate(0,Math.abs(step)>1?-1:0);
    const trim=heavy?gold:silver,field=heavy?red:azure;
    f([[2,-17],[7,-16],[11+sway,-6],[4,-8],[0,-14]],ink);
    f([[4,-16],[6,-15],[10+sway,-7],[5,-9],[1,-14]],heavy?wine:blue);
    r(-6,-18,12,11,ink);r(-5,-16,10,7,shade);e(-2,-14,4,3,steel);r(-5,-15,4,2,ice);
    r(-5,-10,10,2,brown);r(-3,-10,3,2,gold);
    if(mounted){r(-3,-12,5,9,ink);r(-2,-11,3,6,steel);r(-4,-4,5,2,ink);r(-3,-4,4,1,silver);}
    e(-6,-15,3,3,ink);e(-6,-15,2,2,steel);r(-7,-17,3,1,trim);
    helm(a,sway,heavy);
    const h=casting?-18:-12;
    if(mounted||casting){
      const tip=mounted?-29:-19;
      line(-5,h-1,tip+3,h-1,ink,3);line(-4,h,tip+3,h,mounted?gold:ice);
      f([[tip-3,h],[tip+5,h-3],[tip+4,h],[tip+5,h+3]],ink);
      f([[tip,h],[tip+4,h-2],[tip+4,h+2]],ice);
      if(mounted&&!heavy){
        f([[-21,h],[-14,h+2],[-11,h+6+sway],[-18,h+4]],red);r(-20,h+1,5,1,coral);
      }
    }else{
      f([[-10,-12],[-14,-25],[-10,-22],[-8,-12]],ink);
      line(-13,-23,-10,-13,silver,2);line(-13,-23,-10,-13,ice);r(-12,-14,7,2,ink);r(-12,-14,6,1,gold);
    }
    e(-8,h,2,2,ink);e(-8,h,1,1,steel);r(-9,h-1,2,1,ice);
    // School colours and a block K on a narrow heater shield.
    d.translate(mounted?3:4,mounted?-1:0);
    f([[-6,-16],[0,-18],[6,-16],[5,-8],[0,-4],[-5,-8]],ink);
    f([[-5,-15],[0,-17],[5,-15],[4,-9],[0,-5],[-4,-9]],gold);
    f([[-4,-14],[0,-16],[4,-14],[3,-9],[0,-7],[-3,-9]],field);
    r(-2,-14,1,6,snow);line(-1,-12,1,-14,snow);line(-1,-11,1,-9,snow);
    r(-4,-15,4,1,sun);d.restore();
  }
  function horse(a,step,sway,casting,heavy){
    const {d,r,e,f,line}=a,coat=heavy?shade:rust,light=heavy?steel:copper,edge=heavy?ice:orange;
    const s=heavy?Math.sign(step):step;
    function leg(x,k,near){
      const u=x+s*k+(near?-1:2),y=k*s>0?-5:-3,knee=x+(x>0?-1:1),tone=near?light:coat;
      line(x-2,-15,knee-2,-10,ink,5);line(knee-1,-8,u-1,y-1,ink,4);
      line(x-1,-14,knee-1,-9,tone,3);line(knee,-8,u,y,tone,2);
      r(u-2,y,5,3,ink);r(u-1,y,3,1,near?silver:shade);
      if(heavy){r(knee-1,-7,4,2,steel);r(knee-1,-7,3,1,gold);}
    }
    leg(-6,-1,false);leg(11,1,false);
    f([[9,-19],[16,-18],[19,-14],[19+sway,-9],[22+sway,-6],[16,-7],[12,-13]],ink);
    line(13,-17,18+sway,-9,brown,2);line(14,-17,18+sway,-12,rust);
    d.save();d.translate(0,Math.abs(s)===2?-1:0);
    e(2,-15,14,7,ink);e(2,-15,13,6,coat);e(2,-17,12,4,light);
    leg(-10,1,true);leg(8,-1,true);
    e(10,-15,5,5,light);r(9,-20,4,1,edge);line(6,-13,10,-11,coat);
    f([[-14,-12],[-18,-25],[-16,-31],[-12,-27],[-9,-28],[-4,-17],[-4,-12]],ink);
    f([[-13,-12],[-17,-24],[-15,-28],[-11,-26],[-6,-17],[-5,-12]],light);
    for(let i=0;i<4;i++)line(-11+i,-27+2*i,-8+i,-25+2*i,brown,2);
    // Blazed muzzle, dark eye, brass bit and loop of reins.
    f([[-9,-22],[-16,-27],[-21,-24],[-25,-17],[-22,-14],[-15,-17],[-11,-17]],ink);
    f([[-11,-22],[-16,-26],[-20,-23],[-24,-17],[-21,-15],[-15,-18],[-12,-18]],light);
    line(-20,-23,-23,-18,edge);r(-23,-18,5,3,heavy?steel:'#e4ad7c');r(-22,-17,2,1,ink);
    r(-19,-22,4,2,ink);r(-18,-22,1,1,snow);
    line(-23,-19,-19,-16,brown);line(-13,-25,-18,-17,brown);
    line(-18,-17,-11,-14,ink);line(-11,-14,-5,-20,ink);
    if(heavy){
      // Chanfron and stepped brass-edged plates over neck and hindquarters.
      line(-19,-25,-22,-20,ice,2);line(-17,-26,-14,-24,silver,2);
      for(let j=0;j<3;j++){
        const x=-14+j,y=-22+j*3;
        line(x,y,x+6,y-1,ink,3);line(x,y,x+6,y-1,silver,2);r(x,y,2,1,gold);
      }
      for(let i=0;i<3;i++){
        const x=4+i*3;
        r(x,-20,4,11,ink);r(x,-19,3,9,steel);r(x,-19,1,8,silver);r(x,-11,3,2,gold);
      }
      line(5,-20,12,-20,ice);line(11,-19,14,-16,gold);
    }
    r(-19,-18,3,2,gold);r(-19,-18,1,1,sun);
    r(-7,-22,15,11,ink);r(-6,-21,13,9,heavy?wine:navy);r(-6,-14,13,2,gold);
    d.translate(0,-15);knight(a,0,sway,casting,true,heavy);d.restore();
  }
  function norse(a,id,step,sway,casting){
    const {d,r,e,f,line,box}=a,thor=id==='thor',odin=id==='odin',loki=id==='loki',god=id!=='viking';
    const cloth=odin?blue:loki?'#197468':wine,trim=odin?ice:loki?mint:coral;
    const beard=odin?steel:loki?midnight:thor?rust:copper,locks=odin?snow:loki?shade:thor?coral:orange;
    boot(a,-3,step,false);boot(a,2,-step,false);
    d.save();d.translate(0,Math.abs(step)>1?-1:0);
    f([[-5,-17],[6,-19],[12+sway,-5],[7,-7],[5,-4],[-3,-11]],ink);
    f([[0,-17],[5,-18],[10+sway,-7],[6,-9],[5,-6]],cloth);
    line(5,-17,9+sway,-9,trim);box(-6,-17,12,11,cloth,ink,trim);
    r(-5,-9,10,2,brown);r(-1,-9,3,2,gold);
    e(-1,-22,7,7,ink);e(-1,-22,6,6,'#ce744d');r(-7,-23,10,5,'#ffbd79');
    r(-8,-20,3,1,orange);
    e(-1,-26,7,4,ink);e(-1,-26,6,3,steel);e(-2,-27,4,2,silver);
    r(-8,-25,15,3,ink);r(-7,-24,13,1,gold);
    r(-7,-22,10,3,'#ffa967');r(-7,-22,2,2,ink);r(-3,-22,2,2,ink);
    r(-5,-29,2,8,ink);r(-5,-28,2,7,gold);r(-5,-28,1,3,sun);
    if(odin){r(-3,-22,4,3,midnight);line(-3,-21,4,-24,ink);r(-7,-22,1,1,ice);}
    for(const k of [-1,1]){
      const x=k*6;
      line(x-1,-27,k*10-1,-31,ink,3);line(x,-26,k*10,-30,snow);
      r(k*10-1,-32,3,3,ink);r(k*10,-32,1,3,sun);
      if(god)line(x,-26,k*8,-31,trim,2);
    }
    const y=casting?-17:-12;
    if(odin){
      // A raven on the cloak, visible even when the spear is raised.
      e(10,-23,3,2,ink);e(9,-26,2,2,ink);r(8,-26,1,1,gold);
      r(6,-26,2,1,ink);line(11,-23,16,-19,ink,2);line(10,-23,13,-22,shade);
    }
    if(loki)for(const k of [-1,1]){
      line(k*10,-30,k*6,-37,ink,2);line(k*10,-30,k*6,-37,gold);
    }
    line(-6,-15,-11,y-1,ink,3);line(-7,-14,-11,y,cloth,2);d.save();d.translate(-4,0);
    line(-10,y-11,-7,y+6,ink,3);line(-9,y-10,-6,y+6,orange);e(-8,y,2,2,ink);e(-8,y,1,1,copper);
    if(odin||loki){
      line(-10,y-17,-9,y-5,gold,2);
      f([[-11,y-26],[-14,y-18],[-10,y-14],[-7,y-18]],ink);
      f([[-11,y-24],[-13,y-18],[-10,y-15],[-8,y-18]],trim);r(-11,y-21,1,6,snow);
    }else if(thor){
      box(-15,y-13,13,8,shade,ink,ice);r(-14,y-12,2,6,gold);r(-5,y-12,2,6,gold);
      r(-9,y-12,1,5,snow);r(-11,y-10,5,1,snow);
    }else{
      f([[-8,y-11],[-14,y-13],[-16,y-8],[-14,y-4],[-8,y-7]],ink);
      f([[-9,y-10],[-14,y-12],[-15,y-8],[-14,y-5],[-9,y-8]],steel);
      r(-15,y-10,1,4,ice);r(-14,y-11,1,2,snow);
    }
    d.restore();
    // Loose forked beard in front of the tunic and behind the shield.
    f([[-8,-20],[-3,-19],[2,-21],[3,-14],[-2,-9],[-4,-11],[-6,-10]],ink);
    f([[-7,-19],[-3,-18],[2,-20],[2,-15],[-2,-10],[-4,-13],[-6,-11]],beard);
    for(const j of [-6,-3,0])r(j,-18,1,j===-3?6:4,locks);
    r(-5,-17,3,1,ink);r(-5,-18,4,1,locks);
    e(5,-12,7,7,ink);e(5,-12,6,6,gold);e(5,-12,5,5,cloth);
    for(let i=0;i<4;i++){
      d.save();d.translate(5,-12);d.rotate(i*Math.PI/2);
      f([[0,0],[0,-5],[3,-4],[4,-3]],god?trim:azure);r(0,-5,1,1,sun);d.restore();
    }
    e(5,-12,3,3,ink);e(5,-12,2,2,steel);r(4,-13,2,1,ice);d.restore();
  }
  const sheets=new Map();
  function teacher(a,id,frame,casting){
    const {d,r,e,line,box}=a,look=staff[id];
    if(!sheets.has(id))sheets.set(id,FarmSprites.create({...AvatarMaker.preset(0,look.sex),hat:0,
      shirt:1,pantsColor:'#363047',shoeColor:'#352233',glasses:0,...look},0,look.age));
    const body=sheets.get(id),sprite=body.frame('left',frame);
    // Keep the standard face and foot cycle. Give each coat its own cut.
    const width=({rawls:32,french:40,senior:19})[id]||24;
    const seam=14+body.headOffset;
    d.drawImage(sprite,0,0,24,seam,-12,-31,24,seam);
    d.drawImage(sprite,0,seam,24,9,-Math.round(width/2),seam-31,width,9);
    d.drawImage(sprite,0,seam+9,24,23-seam,-12,seam-22,24,23-seam);
    if(id==='rawls'||id==='french'){
      const gray=id==='french',dark=gray?shade:ink,light=gray?silver:'#463348';
      const y=body.headOffset-28-(frame===2||frame===4?1:0);
      for(const [x,j] of [[-5,1],[-2,0],[1,-1],[4,0],[5,3],[5,6],[5,8],...(gray?[[5,10],[4,12]]:[])]){
        e(x,y+j,2,2,dark);r(x-1,y+j-1,2,1,light);r(x-1,y+j,1,1,light);
      }
      // Fitted cardigan, turned back cuff and a small collar pin.
      const back=gray?6:4;
      r(back-1,y+14,2,7,ink);r(back-2,y+14,2,6,look.shirtColor);
      r(back-3,y+20,3,1,gray?midnight:wine);r(-3,y+13,2,1,gold);
      if(gray){e(-4,y+6,3,3,ink);e(-4,y+6,2,2,ice);r(-5,y+5,1,2,ink);r(-2,y+5,4,1,ink);}
    }
    const h=casting?-17:-12;
    line(-2,-14,-8,h+1,ink,3);line(-2,-14,-8,h+1,look.shirtColor,2);
    if(id==='horticulture'){
      line(-9,h,-9,h-6,'#286443');e(-11,h-6,2,1,'#529d39');e(-7,h-7,2,1,'#a1cf4a');
      r(-9,h-8,1,2,mint);box(-12,h-2,7,6,rust,ink,orange);r(-12,h-2,7,1,copper);
    }else{
      box(-11,h-4,8,10,id==='senior'?midnight:blue,ink,ice);
      r(-10,h-3,6,2,snow);r(-10,h-1,6,5,id==='senior'?silver:blue);
      if(id==='senior'){r(-9,h,4,1,ink);r(-9,h+2,2,1,red);}
      else{r(-8,h-1,2,5,snow);r(-6,h-1,2,5,red);}
    }
    r(-7,h+1,4,3,brown);r(-7,h+1,3,2,look.skin);r(-7,h+1,2,1,'#ffc492');
  }
  // The big horses are a few hundred brush strokes each. Cache only the
  // finite combinations of stride and plume, never one image per tick.
  const frames=new Map();
  function figure(id,frame,sway,casting){
    const key=id+':'+frame+':'+sway+':'+Number(casting);
    if(frames.has(key))return frames.get(key);
    const image=document.createElement('canvas');
    image.width=60;image.height=54;
    const a=FarmPlacesArt.kit(image),{d}=a,step=[0,-2,0,2,0][frame];
    d.translate(34,52);
    if(id==='knight')knight(a,step,sway,casting,false,false);
    else if(id==='rider'||id==='barded')horse(a,step,sway,casting,id==='barded');
    else if(staff[id])teacher(a,id,frame,casting);
    else if(id==='jacob'){
      if(!sheets.has(id))sheets.set(id,FarmSprites.create({...AvatarMaker.preset(0,'Male'),hair:6,hairColor:'#3d1e1a',
        hat:0,glasses:0,facial:4,shirt:1,shirtColor:'#db9944',pantsColor:'#784532',skin:'#b5683a'},0,43));
      d.drawImage(sheets.get(id).frame('left',frame),-12,-31);
      a.line(-11,-22,-9,0,ink,2);a.line(-11,-22,-9,0,gold);a.line(-11,-22,-8,-24,gold,2);
    }else norse(a,id,step,sway,casting);
    frames.set(key,image);return image;
  }
  const visitors=new Map();
  function visitor(d,id,t,casting,v){
    const mom=id==='judyMom',date=id==='ramyaDate',key=id+v;
    if(!visitors.has(key)){
      const look={...AvatarMaker.preset(0,mom?'Female':'Male'),hair:mom?17:[3,6,1][v],
        skin:mom?'#d4cea7':date?'#8f8559':'#c0b899',hairColor:mom?'#544150':date?'#261f31':'#56332d',
        glasses:mom||v===1?1:0,facial:mom?0:[0,1,4][v],hat:0,
        shirt:mom?11:1,shirtColor:mom?'#884976':['#4c5e9a','#346a6a','#9a4943'][v],pantsColor:'#353043'};
      visitors.set(key,FarmSprites.create(look,0,mom?47:22));
    }
    const {e,r,line,box}=FarmPlacesArt.kit(d.canvas);
    e(0,0,9,2,'#21152d82');
    d.drawImage(visitors.get(key).frame('left',casting?1:0),-12,-31);
    for(const x of [-7,-3]){r(x,-21,3,3,ink);r(x,-20,2,1,mint);}
    const x=casting?-16:-10;
    line(-3,-10,x,-13,ink,4);line(-3,-10,x,-13,'#aaba83',2);
    if(mom){
      box(x-3,-19,8,10,snow,ink,ice);r(x-1,-16,4,1,red);r(x-1,-14,3,1,red);
    }else{
      line(x,-9,x-2,-19,mint,1);e(x-1,-16,2,1,azure);e(x-2,-20,3,3,ink);e(x-2,-20,2,2,coral);
      r(x-3,-21,1,1,snow);
      const y=-31-Math.round(Math.sin(t*4)*2);
      r(6,y,2,2,red);r(9,y,2,2,red);r(7,y+2,3,1,red);r(8,y+3,1,1,red);
    }
  }
  function draw(d,id,x,y,t=0,{face='left',walking=false,casting=false,variant=0}={}){
    if(id==='change'&&window.FarmSixChange){FarmSixChange.draw(d,x,y,t,true,face);return true;}
    if(['judyMom','ramyaDate','judyDate'].includes(id)){
      d.save();d.translate(Math.round(x),Math.round(y));if(face==='right')d.scale(-1,1);
      visitor(d,id,t,casting,variant);d.restore();return true;
    }
    if(!(id in ids)&&!['jacob','ramyaParents','jasonParents','thor','odin','loki'].includes(id))return false;
    const heavy=id==='barded',frame=walking?1+Math.floor(t*(heavy?1.5:8))%4:casting?1:0;
    const sway=staff[id]?0:Math.round(Math.sin(t*4));
    d.save();d.translate(Math.round(x),Math.round(y));if(face==='right')d.scale(-1,1);
    d.imageSmoothingEnabled=false;
    if(id==='jasonParents'||id==='ramyaParents'){
      const j=id==='jasonParents';
      FarmSixArt.shade(d,j?'mark':'satish',6,-4,t);
      FarmSixArt.shade(d,j?'susie':'roopa',-6,0,t);
    }else d.drawImage(figure(id,frame,sway,casting),-34,-52);
    d.restore();return true;
  }
  return {ids,install,draw};
})();
