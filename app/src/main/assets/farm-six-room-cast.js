/* The same people on a visit, on the road and during a battle.
   Capture the current household once per visit, never patch its appearances. */
'use strict';
window.FarmSixRoomCast=(()=>{
  const ages={susie:19,mark:19,jing:19,kite:19,jason:39,jarrod:39,cindy:64,ramya:36,mei:36,luna:3,overton:44,deputy:36,jake:30,elwood:28};
  const officers={
    overton:{sex:'Male',hair:0,skin:'#e6a57f',faceShape:1,eyeShape:10,brows:4,expression:0},
    deputy:{sex:'Female',hair:20,hairColor:'#493128',skin:'#eab48c',
      faceShape:4,eyeShape:8,brows:2,detail:2,expression:2}
  };
  // The classmates live in the school year, even when the speaker portrait
  // is requested without a year. Their clothes and faces use the usual editor.
  const classmates={
    dante:{sex:'Male',hair:1,hairColor:'#251a21',skin:'#965436',eyes:'#49312d',
      faceShape:2,eyeShape:8,shirt:5,shirtColor:'#435aa5',pants:5,pantsColor:'#24355c'},
    brian:{sex:'Male',hair:5,hairColor:'#c4a56c',skin:'#efb790',eyes:'#4e7880',
      eyeShape:8,expression:1,shirt:8,shirtColor:'#297678',pantsColor:'#354a6a'},
    sarah:{sex:'Female',hair:19,hairColor:'#e9c57d',skin:'#f2c3a5',eyes:'#598090',
      faceShape:4,eyeShape:9,expression:1,shirt:0,shirtColor:'#bb5066',pantsColor:'#53688b'},
    stokes:{sex:'Male',hair:3,hairColor:'#68422e',skin:'#ecb68f',eyes:'#624334',
      faceShape:1,stature:'tall',pear:true,pockets:true,shirt:7,shirtColor:'#bd6334',pants:5,pantsColor:'#374563'},
    molly:{sex:'Female',hair:20,hairColor:'#774731',skin:'#f7c9a9',eyes:'#677750',
      faceShape:5,detail:1,stature:'tall',shirt:15,shirtColor:'#7960a0',pantsColor:'#3b4c6e'}
  };
  const girls=['mandi','judy'];
  const human=id=>FarmSixGuests.ids.includes(id)||Object.hasOwn(ages,id)||Object.hasOwn(classmates,id)||girls.includes(id);
  function person(id){
    if(id==='jake'||id==='elwood'){
      const jake=id==='jake',sex='Male',age=ages[id];
      return {sex,age,appearance:{...AvatarMaker.preset(5,sex),bandSuit:true,
        visualAge:age,stature:jake?'short':'tall',pear:jake,faceShape:jake?1:5,
        skin:jake?'#e3aa85':'#e9b28d',hair:jake?5:3,hairColor:'#30252a',
        glasses:6,glassesColor:'#1c2024',facial:jake?5:0,expression:3,
        hat:5,hatColor:'#292c32',shirt:5,shirtColor:'#28292f',pants:6,
        pantsColor:'#22242b',shoes:2,shoeColor:'#15171c',background:'#9bb6ad'}};
    }
    const visitor=FarmSixGuests.look(id);
    if(visitor)return visitor;
    if(Object.hasOwn(officers,id)){
      const style=officers[id];
      return {sex:style.sex,age:ages[id],appearance:{...AvatarMaker.preset(0,style.sex),
        hat:0,shirt:1,shirtColor:'#38567e',pants:1,pantsColor:'#23314b',shoeColor:'#28293a',...style}};
    }
    if(id==='jarrod'||id==='cindy'){
      const room=id==='jarrod'?'neighbor-jarrod-up':'neighbor-jarrod';
      const local=window.FarmElsewhere?.locals?.(room,window.FarmDay?.time?.())
        ?.find(p=>p.id==='past:neighbor-'+id);
      if(local)return local;
      if(id==='cindy')return {sex:'Female',age:64,avatar:1,appearance:{...AvatarMaker.preset(1,'Female',4),
        hair:17,hairColor:'#694433',glasses:0,hat:0,skin:'#efb890',shirt:11,shirtColor:'#598780',
        pantsColor:'#574658',eyes:'#534233'}};
      return {sex:'Male',age:39,avatar:2,appearance:{...AvatarMaker.preset(2,'Male'),...window.FarmStudents?.friends?.jarrod}};
    }
    const sex=['jason','mark'].includes(id)?'Male':'Female';
    if(id==='kite'){
      const term=FarmPeople.profile(id).study.start*10000+201;
      return {sex,age:FarmPeople.age(id,term),appearance:FarmPeople.appearance(id,term)};
    }
    if(['jing','susie','mark'].includes(id)){
      const adult=id==='jing'?window.FarmJing?.person?.()?.appearance:AvatarMaker.namedPreset(id==='susie'?'susie-older':id,sex);
      return {sex,age:19,appearance:{...AvatarMaker.preset(5,sex),...adult,visualAge:19,
        ...(id==='jing'?{hair:8,hairColor:'#251d31'}:{})}};
    }
    return (id==='jason'&&window.FarmLife?.profile)||window.FarmLife?.storyActor?.(id)||
      window.Homestead?.actor?.(id)||{sex,age:ages[id],appearance:AvatarMaker.namedPreset(id,sex)};
  }
  function badge(d,x,y,side=false){
    d.fillStyle='#d28930';d.fillRect(x,y,side?1:3,2);d.fillRect(side?x:x+1,y+2,1,1);
    d.fillStyle='#ffe073';d.fillRect(x,y,side?1:2,2);
    d.fillStyle='#fffbce';d.fillRect(x,y,1,1);
  }
  function sandwich(d,x,y,face){
    // Toasted bun, two sesame seeds, lettuce and crisp chicken in a paper sleeve.
    x+=face==='left'?-8:face==='right'?8:face==='up'?9:-6;
    const r=(a,b,w,h,c)=>{d.fillStyle=c;d.fillRect(x+a,y+b,w,h);};
    const edge='#3f1d26',bun='#eba54c',cream='#fff4bf';
    r(-5,-5,10,7,edge);r(-3,-6,6,9,edge);
    r(-3,-5,6,3,bun);r(-4,-4,8,2,bun);r(-2,-5,1,1,cream);r(1,-4,1,1,cream);
    r(-5,-2,9,1,'#9bd24c');r(-4,-1,9,2,'#b6531e');r(-3,-1,3,1,'#ffdc82');
    r(1,0,3,1,'#ffb444');r(-4,1,8,1,bun);r(-5,0,3,2,cream);r(-4,2,7,1,'#e2c3ad');
  }
  function frog(d,x,y,rear){
    const r=(a,b,w,h,c)=>{d.fillStyle=c;d.fillRect(x+a,y+b,w,h);};
    const rim='#18373b',leaf='#509343',light='#acd851';
    r(-6,-1,12,5,rim);r(-5,-1,10,4,leaf);r(-3,0,6,2,light);
    for(const i of [-5,2]){
      r(i-1,-3,5,5,rim);r(i,-4,3,6,rim);r(i,-3,3,5,light);
      if(!rear){r(i,-2,3,3,'#fff8d3');r(i+1,-1,1,2,rim);}
    }
    for(const i of [-7,5]){r(i,2,2,7,rim);r(i,2,1,6,leaf);}
  }
  // The photo Jason sent from the porch. Draw at the lock screen's native
  // pixel size so the elbow is still legible on the smallest phones.
  function wallpaper(d,pair=false){
    const ink='#322030',wood='#834631',rim='#e59c58',light='#ffd898',
      fur='#c26935',belly='#ffe5ac',cream='#fff6d5';
    const r=(x,y,w,h,color)=>{d.fillStyle=color;d.fillRect(x,y,w,h);};
    const oval=(x,y,w,h,c)=>{
      for(let i=-h;i<=h;i++){
        const a=Math.round(w*Math.sqrt(1-i*i/((h+.3)**2)));
        r(x-a,y+i,a*2+1,1,c);
      }
    };
    function sitter(){
      // Slatted porch chair and its sunlit armrest.
      for(let x=10;x<=45;x+=7){
        const y=31+Math.round((x-30)**2/56);
        r(x,y,6,50,wood);r(x,y,5,48,rim);r(x,y,5,2,light);
      }
      for(const x of [12,47])r(x,71,5,21,wood);
      r(7,75,48,6,wood);r(7,75,48,2,light);r(4,59,20,5,wood);r(4,59,20,2,light);
      // Plume, haunches, belly, and feet hanging over the edge of the seat.
      for(const [x,y,w,h] of [[46,65,9,10],[51,53,7,13],[48,42,9,9],[42,42,6,6]]){
        oval(x,y,w,h,ink);oval(x,y,w-1,h-1,wood);oval(x+1,y-2,w-2,h-3,rim);
      }
      oval(50,51,3,9,fur);oval(42,46,4,4,wood);
      oval(32,61,13,15,ink);oval(32,61,12,14,fur);oval(30,61,8,13,belly);
      for(const x of [21,40]){
        oval(x,69,6,6,ink);oval(x,69,5,5,fur);
        oval(x-2,76,4,7,ink);oval(x-2,76,3,6,rim);oval(x-2,76,2,4,wood);
      }
      oval(38,60,4,6,wood);oval(37,59,3,5,fur);oval(35,63,3,2,ink);
      r(10,54,15,5,ink);r(12,54,12,4,fur);r(12,54,9,1,rim);
      r(10,51,5,7,wood);r(11,50,3,6,rim);oval(12,49,3,3,ink);r(11,47,3,2,wood);
      for(const x of [22,38]){
        oval(x,35,4,6,ink);oval(x,35,3,5,fur);oval(x,36,1,4,'#f99c7c');
      }
      oval(30,43,12,10,ink);oval(30,43,11,9,fur);oval(29,45,13,6,wood);
      for(const x of [23,35]){
        oval(x,42,3,4,rim);oval(x,42,2,3,ink);r(x-1,40,2,2,cream);
        oval(x,48,5,3,belly);
      }
      oval(29,48,6,4,belly);r(27,44,5,2,ink);r(28,46,3,1,ink);r(29,47,1,2,wood);
      r(30,48,3,1,wood);r(33,47,1,1,wood);
    }
    if(pair){
      d.save();d.translate(-57,-31);
      r(0,0,114,62,cream);r(2,2,110,58,'#499393');
      for(let i=0;i<21;i++){
        oval(6+5*i,10+i*7%9,4,6,'#68b491');oval(6+5*i,18+i*5%11,4,6,'#326e62');
      }
      r(2,25,110,35,'#bb744b');r(2,25,110,2,light);
      for(let i=0;i<5;i++)r(2,30+i*6,110,1,'#974e3d');
      // Same porch, wide enough this time to show who took the next chair.
      d.translate(56,-28);sitter();
      d.scale(-.9,.9);d.translate(-1,9);sitter();d.restore();return;
    }
    d.save();d.translate(-32,-51);
    r(3,0,58,102,'#101124');r(0,3,64,96,'#101124');r(2,2,60,98,'#555370');
    d.beginPath();d.rect(3,3,58,96);d.clip();
    r(3,3,58,96,'#234f65');r(3,17,58,52,'#499393');
    for(let i=0;i<14;i++){
      const x=7+i*4;
      oval(x,26+i*7%9,4,8,'#68b491');oval(x,35+i*5%11,4,11,'#326e62');
    }
    r(3,46,58,52,'#bb744b');r(3,46,58,3,light);
    for(let i=0;i<8;i++)r(3,53+i*6,58,1,'#974e3d');
    sitter();
    r(24,3,16,2,'#101124');r(21,95,22,1,cream);
    d.fillStyle=cream;d.font='13px "Ancestral Pixel",monospace';d.textAlign='center';
    d.fillText('1:43',32,16);d.restore();
  }
  // The tag is still legible underneath the two pen strokes.
  function gift(d,elapsed){
    const r=(x,y,w,h,color)=>{d.fillStyle=color;d.fillRect(x,y,w,h);};
    const ink='#2d1927',paper='#ffe9b6',green='#307362';
    d.save();
    r(0,0,352,216,'#0d1024af');
    d.translate(0,Math.round(24*(1-Math.min(1,elapsed*3))**3));
    r(59,52,223,128,'#100c2066');
    r(54,43,216,130,ink);r(57,46,210,124,green);
    r(60,50,204,102,'#98ce9b');r(64,54,196,94,'#54313c');
    // Folded tissue paper, and the matching pair of red rubber boots.
    for(let x=68;x<256;x+=4){
      const y=57+Math.round(3*Math.sin(x*.3));
      r(x,y,4,144-y,x%28===0?'#d09e80':'#f4d9aa');
    }
    for(const [x,y] of [[79,66],[122,71]]){
      d.save();d.translate(x,y);
      r(0,0,34,62,ink);r(3,3,28,55,'#b03337');r(6,3,21,50,'#ed5243');
      r(-2,-2,38,12,ink);r(1,1,32,6,'#ffb056');r(4,1,20,2,'#ffe59b');
      r(8,12,4,28,'#ff9b66');r(26,39,18,24,ink);r(42,43,8,20,ink);
      r(4,42,37,17,'#ed5243');r(40,46,7,13,'#d13839');
      r(4,54,43,5,'#b12b39');r(29,44,10,3,'#ff9164');
      r(0,60,50,6,ink);r(3,60,44,2,'#faae56');
      for(let i=0;i<6;i++)r(i*8+1,64,6,4,ink);
      d.restore();
    }
    r(58,154,208,3,'#58a67b');r(148,153,15,17,'#ffc963');
    r(185,89,115,66,ink);r(188,92,109,60,paper);
    r(192,96,101,52,'#ca814c');r(193,97,99,50,paper);
    r(199,113,6,6,'#995335');r(200,114,4,4,ink);
    for(let i=0;i<28;i++)r(173+i,101+Math.round(i*.5),2,2,'#eab054');
    d.fillStyle='#3c2730';d.textAlign='left';d.font='19px "Ancestral Pixel",monospace';
    d.fillText('To Luna',211,115,76);d.fillText('Uncle Jarrod',210,137,77);
    for(let i=0;i<30;i++){r(209+i,134-Math.floor(i/5),2,1,ink);r(209+i,128+Math.floor(i/4),2,1,ink);}
    d.restore();
  }
  function create(){
    const people=new Map(),clothes={};
    function schoolmate(id,high){
      const age=high?17:13;
      if(Object.hasOwn(classmates,id)||girls.includes(id)){
        const style=girls.includes(id)?{sex:'Female',...FarmStudents.friends[id]}:classmates[id];
        return {age,appearance:{...AvatarMaker.preset(0,style.sex,2),hat:0,shoes:1,
          shoeColor:'#f6edd5',...style,...(id==='brian'&&high?{hair:21,shirtColor:'#8ebce7'}:{}),facial:id==='brian'&&high?1:0}};
      }
      // Read a real school day without changing the live household clock.
      if(window.FarmElsewhere&&window.FarmYears){
        const time={...FarmDay.time(),year:(high?2004:2000)-FarmYears.age()+3,
          month:high?2:9,day:high?10:4,minutes:850,night:false};
        const pupil=FarmElsewhere.locals(high?'hoggard':'roland-grise',time).find(p=>p.student===id);
        if(pupil)return pupil;
      }
      // The standalone cartridge has no city calendar.
      const base=id==='jarrod'?{...AvatarMaker.preset(2,'Male'),...FarmStudents.friends.jarrod}:
        {...AvatarMaker.namedPreset('jason','Male'),hair:3,facial:0,glasses:0,shirtColor:'#38678b'};
      return {age,appearance:{...base,hat:0,shoes:1,visualAge:age}};
    }
    function member(id,lookName){
      const student=(Object.hasOwn(classmates,id)||girls.includes(id))&&(!FarmSixGuests.ids.includes(id)||lookName==='teen'||lookName==='high')||
        (id==='jason'||id==='jarrod')&&(lookName==='teen'||lookName==='high');
      const key=student?(lookName==='high'?'high':'teen')+id:id;
      if(!people.has(key)){
        const actor=student?schoolmate(id,lookName==='high'):person(id),legacy=Number(actor.avatar)||0;
        const age=(!student&&typeof currentAge==='function'?currentAge(actor):actor.age)??ages[id];
        const appearance=!student&&typeof appearanceFor==='function'?appearanceFor(actor):actor.appearance;
        const look=clothes[id]?{...appearance,...clothes[id]}:appearance;
        // Borrow only the stock short limb lengths on the walking sheet.
        // Both officers keep adult records, faces and conversation portraits.
        const body=FarmSprites.create(id==='deputy'?{...look,visualAge:3}:look,legacy,age,false,actor.whorl);
        const card=AvatarMaker.worldSprite(look,legacy,age);
        const officer=Object.hasOwn(officers,id);
        if(officer)badge(card.getContext('2d'),30,37);
        people.set(key,{body,card,look,top:officer||look.pendant==='chai'?2:0});
      }
      return people.get(key);
    }
    function draw(d,id,x,y,t=0,opt={}){
      if(!human(id))return FarmSixArt.draw(d,id,x,y,t,opt);
      const {body}=member(id,opt.look),face=opt.face||'down',pose=opt.pose;
      const walk=pose==='walk'||pose==='attack'?1+Math.floor(t*10)%4:0;
      const cough=pose==='cough'&&Math.sin(t*20)>0;
      const bob=(pose==='talk'&&Math.sin(t*10)>.55?-1:0)+(cough?1:0);
      x=Math.round(x);y=Math.round(y);
      d.save();d.imageSmoothingEnabled=false;
      d.fillStyle='#22153759';d.fillRect(x-6,y-1,12,3);
      const hit=pose==='hit',guard=pose==='guard';
      const lift=pose==='win'?-Math.round(3*Math.abs(Math.sin(t*7))):guard?2:0;
      const dx=(face==='left'?-1:1)*(hit?-3:pose==='attack'?3:0);
      if(pose==='down'){
        d.translate(x+13,y-7);d.rotate(-Math.PI/2);
        d.drawImage(body.frame(face),-12,-31);
      }else{
        const frame=body.frame(face,walk),py=y-31+bob+lift;
        if(id==='stokes'){
          // Keep his regular head and feet. Add width through the shoulders and jersey.
          d.drawImage(frame,0,0,24,15,x-12+dx,py,24,15);
          d.drawImage(frame,0,15,24,11,x-16+dx,py+15,32,11);
          d.drawImage(frame,0,26,24,6,x-14+dx,py+26,28,6);
        }else d.drawImage(frame,x-12+dx,py);
        // Chosen Judy has one visible eye. Keep the glow on the mirrored
        // 2×2 profile eye in the walking sheet, before the battle scales it.
        if(opt.eyeGlow&&face==='left'){
          const ex=x+dx-5,ey=py+9+body.headOffset-(walk===2||walk===4?1:0);
          d.fillStyle='#17152c';d.fillRect(ex,ey-1,3,3);
          d.fillStyle=opt.eyeGlow;d.fillRect(ex,ey,2,2);
          d.fillStyle='#eefffc';d.fillRect(ex,ey,1,1);
        }
      }
      if(Object.hasOwn(officers,id)&&face!=='up'&&pose!=='down'){
        const by=y-16+body.headOffset+bob+lift-(walk&&walk%2===0?1:0);
        badge(d,x+dx+(face==='left'?-4:face==='right'?3:1),by,face!=='down');
      }
      if(opt.sandwich)sandwich(d,x,y-10+bob-(walk&&walk%2===0?1:0),face);
      if(id==='luna'&&(opt.look==='quest'||opt.look==='frog'))
        frog(d,x,y-29+body.headOffset+bob-(walk&&walk%2===0?1:0),face==='up');
      if(cough){
        const k=face==='left'?-1:1;
        d.fillStyle='#fcf6e1';d.fillRect(x+k*9,y-20,2,1);d.fillRect(x+k*12,y-22,1,1);
      }
      d.restore();
    }
    function portrait(d,id,x,y,t=0,opt={}){
      if(!human(id))return FarmSixArt.portrait(d,id,x,y,t,opt);
      const {card,top}=member(id,opt.look);
      d.save();d.imageSmoothingEnabled=false;
      d.drawImage(card,4,top,40,40,x,y,48,48);
      if(id==='luna'&&(opt.look==='quest'||opt.look==='frog')){
        d.translate(x+24,y+23);d.scale(2,2);frog(d,0,0,false);
      }
      d.restore();
    }
    function dress(id,patch){
      clothes[id]=patch;
      for(const key of [id,'high'+id,'teen'+id])people.delete(key);
    }
    return {draw,portrait,wallpaper,gift,dress,look:id=>member(id).look};
  }
  return {create,wallpaper};
})();

