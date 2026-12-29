/* One car at a time for the younger Jason. On the day he changes cars,
   the pickup stays behind on the pad beside the garage. */
'use strict';
window.FarmWilmingtonCars=(()=>{
  function at(t){
    if(!t.preview)return null;
    const date=(t.year+FarmYears.age()-3)*10000+(t.month+1)*100+t.day;
    if(date<20020714||date>=20050815)return null;
    return date<20030714?'nissan':'corolla';
  }
  function location(t){
    if(!at(t))return null;
    if(FarmSchoolDays.at('hoggard',t).open)return 'hoggard';
    const outing=FarmWilmingtonOutings.date(t);
    if(outing)return outing==='lunch'?'mall':outing==='drive'?'street':outing;
    const tilt=FarmTilt.state(t);
    if(tilt.after||tilt.working||tilt.cleaning||tilt.playing||tilt.chatting)return 'mall';
    return t.minutes>=390&&t.minutes<1350?'street':'home';
  }
  const ink='#252237',silver='#a7b9c2',chrome='#e9f0e6',amber='#ffc253',red='#d45343';
  const frames=new Map();
  function sprite(kind,driver=false,phase=0,friend=''){
    const key=kind+driver+phase+friend;
    if(frames.has(key))return frames.get(key);
    const canvas=Object.assign(document.createElement('canvas'),{width:96,height:44});
    const {box,e,r,f,line}=FarmPlacesArt.kit(canvas);
    const truck=kind!=='corolla',wreck=kind==='deer';
    const [light,body,low]=truck?['#6cb67e','#277652','#16483e']:['#ffe8bb','#d9b88a','#937760'];
    e(47,40,46,4,'#261e3442');r(9,32,wreck?69:77,5,ink);
    if(truck){
      // Single cab, long bed, chrome horn cleats with an extra turn of rope.
      box(3,17,40,17,body,ink,light);r(5,15,36,3,low);
      for(const x of [9,22,35]){
        r(x-2,13,5,4,ink);r(x-4,12,9,2,ink);r(x-4,12,8,1,chrome);
        r(x-1,14,3,2,silver);r(x-3,16,7,1,chrome);
      }
      for(let i=0;i<26;i++){
        const y=14+Math.round(5*Math.sin(i*Math.PI/13)**2);
        r(9+i,y,1,2,'#9c5537');r(9+i,y,1,1,'#f4c786');
      }
      f([[42,33],[42,3],[64,3],[73,17],[89,18],[92,34]],ink);
      f([[44,32],[44,5],[63,5],[72,19],[89,20],[90,32]],body);
      r(45,4,18,1,light);box(46,6,18,13,'#346078',ink);
      line(64,6,70,16,'#80a9ae',2);r(47,7,15,2,'#8acdd2');
      r(43,18,2,16,ink);r(67,19,1,14,low);r(48,21,6,2,chrome);
    }else{
      // Low four-door profile, champagne body molding and the long rear glass.
      f([[3,34],[4,19],[15,17],[30,6],[59,5],[74,17],[91,20],[94,33]],ink);
      f([[5,33],[6,20],[16,19],[31,8],[58,7],[73,19],[89,21],[92,32]],body);
      f([[21,18],[32,8],[58,8],[70,18]],ink);
      f([[24,17],[32,9],[57,9],[67,17]],'#47738a');
      r(32,9,26,2,'#92bbbe');r(43,8,3,11,ink);
      line(25,18,30,30,low);r(44,18,1,13,low);r(68,17,1,15,low);
      for(const x of [30,47])r(x,20,6,2,low);
      r(7,21,12,3,red);r(24,18,14,1,light);
    }
    r(5,25,85,2,low);r(6,26,82,1,light);r(5,32,85,2,low);
    r(3,20,4,7,red);r(2,30,10,4,ink);r(3,30,8,2,silver);
    if(driver){
      // A side view of the same brown hair and blue shirt as at Hoggard.
      if(friend){
        const u=truck?50:36,v=truck?12:13;
        const adult=friend==='instructor',hair=adult?'#81736a':friend==='judy'?'#452f32':'#c49d6f';
        e(u-1,v,5,5,hair);
        r(u-2,v-2,6,5,'#f0bb8d');r(u+2,v-1,1,1,ink);
        r(u-3,v+3,8,3,adult?'#8d4640':friend==='judy'?'#267d82':'#34303d');
        if(!adult)r(u-4,v-2,2,7,hair);
        r(u+1,v+1,2,1,'#a75b46');
      }
      const x=truck?friend?58:54:53,y=truck?12:13;
      e(x,y,5,5,'#53342e');r(x-2,y-1,7,5,'#f6c08c');
      r(x+3,y,1,1,ink);r(x+4,y+2,2,1,'#f6c08c');
      r(x-4,y+3,9,3,'#4776a1');line(x+6,18,x+10,14,ink,2);
      r(x+4,16,6,2,'#f6c08c');
    }
    box(64,16,6,4,body,ink,light);
    if(wreck){
      // Buckled hood and folded bumper. A note under the wiper survives.
      canvas.getContext('2d').clearRect(71,9,25,29);
      f([[67,24],[72,11],[78,15],[82,13],[86,21],[83,30],[91,37],[70,35]],ink);
      f([[69,23],[72,14],[78,18],[81,15],[84,21],[79,25],[73,23]],body);
      line(71,14,78,19,light);line(81,17,77,23,low,2);
      line(77,25,84,23,silver,2);line(82,29,88,35,silver,3);
      r(83,22,3,3,amber);r(76,23,2,3,red);
      box(57,4,14,13,'#fff7cb',ink);r(59,6,10,1,red);
      for(const j of [9,11,13])r(60,j,j===13?4:8,1,low);
    }else{
      r(82,21,10,4,chrome);r(82,22,3,3,amber);
      r(84,29,10,5,ink);r(85,30,8,2,silver);
    }
    for(const x of [20,truck?74:76]){
      e(x,33,truck?10:9,9,ink);e(x,33,6,6,low);e(x,33,5,5,silver);
      for(let j=0;j<4;j++){
        const angle=j*Math.PI/2+phase*Math.PI/4;
        r(x+3*Math.sin(angle)-1,32+3*Math.cos(angle),2,2,ink);
      }
      r(x-1,32,3,2,chrome);
    }
    frames.set(key,canvas);
    return canvas;
  }
  function vehicle(kind,left,top,x,y,t){
    const pickup=kind==='nissan',wreck=kind==='deer';
    const label=pickup||wreck?'1996 Nissan pickup':'1992 Toyota Corolla';
    const text=wreck?'A deer was here.':pickup?
      (FarmSchoolDays.jasonAge(t)<16?'Jason’s learner’s permit is dated July 14, 2002. ':'')+
      'Jason’s dad fitted boat cleats along the bed of the green pickup. The rope slips under one horn, around the other, then back across the load.':
      'The paint on Jason’s Corolla looks silver until the sun hits it. Then it’s champagne.';
    return {kind:'look',id:wreck?'wilm-deer':'wilm-car',label,text,x,y,hitbox:{x:left,y:top,w:96,h:43}};
  }
  function driveway(a){
    const kind=at(a.time);
    if(!kind)return;
    function park(key,left,top){
      a.canvas.getContext('2d').drawImage(sprite(key),left,top);
      a.block(key,left+4,top+21,87,21);a.front(left,top+42,96,42);
      a.targets.push(vehicle(key,left,top,left+48,top+52,a.time));
    }
    if(kind==='corolla')park('deer',76,414);
    if(location(a.time)==='home')park(kind,207,494);
  }
  function parking(place,t,d,blocks,targets){
    if(location(t)!==place)return;
    const kind=at(t);
    const [x,y,u,v]={
      mall:[17,219,121,247],hoggard:[15,264,63,316],
      beach:[433,238,425,269],movie:[475,225,466,255]
    }[place];
    const target=vehicle(kind,x,y,u,v,t);
    if(place==='mall')target.mall=true;
    if(place==='beach'||place==='movie')target.wilmOuting=true;
    d.drawImage(sprite(kind),x,y);blocks.push({key:kind,x:x+4,y:y+21,w:87,h:21});
    targets.push(target);
  }
  function street(t,w,center){
    if(location(t)!=='street')return null;
    const friend=FarmSchoolDays.jasonAge(t)<16?'instructor':
      FarmWilmingtonOutings.date(t)==='drive'?FarmWilmingtonOutings.partner(t):'';
    const type=at(t),cars=[0,1].map(i=>sprite(type,true,i,friend));
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    return (d,n)=>{
      const span=w+100,travel=(still?0:n*65)+w*.46;
      const reverse=Math.floor(travel/span)%2;
      d.save();d.imageSmoothingEnabled=false;
      if(reverse){d.translate(w,0);d.scale(-1,1);}
      const x=Math.round(travel%span)-64,y=center+(reverse?-3:5);
      if(t.night){
        d.fillStyle='#fff4aa50';d.fillRect(x+59,y-7,22,4);
      }
      d.drawImage(cars[Math.floor(travel/6)%2],x,y-23,65,30);d.restore();
    };
  }
  return {at,location,driveway,parking,street};
})();
