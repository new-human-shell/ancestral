/* Walkable airport shops, restrooms, baggage claim, and family boarding. */
'use strict';
window.FarmReturnTerminals=(()=>{
  const terminals={
    wilmington:{code:'ILM',store:'Port City Java',sign:'PORT CITY JAVA',color:'#396b65',walls:'#e8ddc3',feature:'Coffee by the curb at Wilmington International.'},
    charlotte:{code:'CLT',store:'1897 Market',sign:'1897 MARKET',color:'#435849',walls:'#d5e2dd',feature:'The Atrium · white rocking chairs by the windows.'},
    austin:{code:'AUS',store:'Amy’s Ice Creams',sign:'AMYS ICE CREAMS',color:'#b94b59',walls:'#e6c89a',feature:'Barbara Jordan Terminal · ice cream and guitars on the way to baggage claim.'}
  };
  const rooms=new Map();
  for(const city of Object.keys(terminals))for(const room of ['hall','men','women']){
    const prefix=city+'-terminal-';
    rooms.set(prefix+room,{city,room,prefix,...terminals[city]});
    if(city==='wilmington')rooms.set(prefix+'gate-'+room,{city,room,prefix:prefix+'gate-',airside:true,...terminals[city]});
  }
  for(const [city,room] of [['wilmington','lounge'],['wilmington','bridge'],['charlotte','bridge']]){
    rooms.set(city+'-terminal-'+room,{city,room,...terminals[city]});
  }
  const has=id=>rooms.has(id);
  function airport(city,t,aircraft){
    const stage=t.returnTrip;
    if(!stage||!terminals[city]||stage.townId!==city)return null;
    if(stage.map!=='airport'&&!(city==='wilmington'&&['parents-yard','return-to-ilm'].includes(stage.map)))return null;
    return FarmReturnBoarding.terminal({city,...terminals[city]},portal,aircraft);
  }
  function start(city){
    if(!FarmReturnTrip.airport(city))return;
    FarmGame.walkTo({kind:'look',id:city==='wilmington'?'check-in':'scan-pass'});
  }
  const portal=(id,label,to,x,y,dir,arrival)=>({kind:'portal',id,label,to,x,y,dir,arrival,
    hitbox:{x:x-18,y:y-28,w:36,h:31}});
  function addGate(city,art,targets){
    if(!terminals[city])return;
    const {box,text}=art;
    box(84,141,71,14,'#344959','#233240','#cfbc86');
    text(120,146,'ARRIVALS  >','#fff1cf');
    targets.push(portal('concourse','Concourse · restrooms and baggage claim',city+'-terminal-hall',120,158,'up',{x:120,y:163}));
  }
  function hall(s){
    const w=480,h=198,c=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const {r,box,e,line,text}=FarmPlacesArt.kit(c),ink='#34414d',white='#fff1d3';
    r(0,0,w,h,s.walls);r(0,75,w,h-75,'#c6bea9');
    for(let y=89;y<h;y+=20)r(0,y,w,1,'#aca99d');
    for(let x=0;x<w;x+=29){r(x,76,1,h-76,'#b6b4a3');box(x,8,28,39,'#9dc4d3',ink,'#d0e9eb');}
    box(50,36,102,49,s.color,ink,white);text(101,43,s.sign,white);
    box(61,53,79,22,'#dac09c',ink);r(58,71,85,5,'#6e564a');
    for(let i=0;i<5;i++){r(66+i*12,64,6,6,i%2?'#fff0bd':'#9a5741');}
    if(s.city==='charlotte')for(let x=162;x<205;x+=23){
      for(const dx of [0,7])line(x+dx,61,x+dx+2,82,white,2);
      box(x-1,72,12,3,white,ink);line(x-4,84,x+14,82,white,2);
    }
    if(s.city==='austin'){
      box(155,38,49,41,'#564052',ink);e(176,66,7,8,'#d8a352');line(177,64,187,45,'#dcad6b',3);
    }
    if(s.city==='wilmington'){
      box(157,42,45,34,'#89bac4',ink);
      for(let i=0;i<4;i++)line(161+i*9,67,167+i*9,62,'#e5efe0',2);
      line(180,65,180,48,white,2);line(178,50,168,62,white,2);
    }
    const targets=[portal('gate','Return to gates',s.airside?'wilmington-terminal-lounge':'airport',23,96,'left',{x:33,y:108})];
    for(const [room,x,label] of [['men',237,'MEN'],['women',293,'WOMEN']]){
      box(x-16,38,33,46,ink,'#263548');box(x-13,52,26,30,'#6f8990',ink);
      text(x,43,label,white);targets.push(portal(room,label==='MEN'?'Men’s restroom':'Women’s restroom',s.prefix+room,x,91,'up',{x,y:103}));
    }
    box(351,90,106,35,'#75838b',ink);box(360,97,88,18,ink,'#a3a59f');
    for(let x=364;x<447;x+=9)r(x,99,3,13,'#5c6770');
    box(379,88,17,10,'#926943',ink);box(415,90,18,11,'#7b4c60',ink);
    box(348,37,108,16,ink,'#677d7b');text(402,42,'BAGGAGE CLAIM',white);
    box(6,64,33,18,ink);text(22,70,'GATES',white);
    const look=(id,label,x,y)=>({kind:'look',terminalStop:true,id,label,x,y,hitbox:{x:x-31,y:y-32,w:62,h:34}});
    targets.push(look('store',s.store,101,86),look('claim','Baggage claim',400,138),
      portal('exit','Ground transport and curb','town-walk',454,179,'down',{x:445,y:163}));
    if(s.city==='austin')targets.push(portal('red-garage','Walk to the Red Garage','return-garage',363,178,'down',{x:365,y:165}));
    text(449,182,'CURB',ink);if(s.city==='austin')text(357,182,'RED GARAGE',ink);
    return {name:s.code+(s.airside?' · gate concourse':' · arrivals concourse'),w,h,targets,blocks:[{key:'carousel',x:351,y:93,w:106,h:33}],
      seats:[],spots:{},spawn:{x:35,y:106},bounds:{x:7,y:80,w:w-14,h:h-86},paint(d){d.drawImage(c,0,0);}};
  }
  function restroom(s){
    const men=s.room==='men',w=190,h=160,c=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const {r,box,e,text}=FarmPlacesArt.kit(c),ink='#425663',white='#f2eedb';
    r(0,0,w,h,'#b4c9c4');
    for(let x=0;x<w;x+=15)for(let y=0;y<h;y+=15)box(x,y,15,15,y<64?'#d5e1d4':'#a6bdbb','#92a8a6');
    const targets=[],spots={};
    for(const [i,x] of [52,119].entries()){
      const stall=!men||i===1,id=stall?'stall-'+i:'urinal';
      box(x-22,19,44,51,'#849fa1',ink);box(x-12,26,24,18,white,ink);
      e(x,52,12,8,white);e(x,51,7,4,'#87a8b0');
      if(stall){box(x-23,24,4,53,'#577778',ink);box(x+18,24,4,53,'#577778',ink);}
      else for(const dx of [-20,18])box(x+dx,32,3,32,'#668588',ink);
      const spot={x,y:55,face:'up',stall};spots[id]=spot;
      targets.push({id,kind:'restroom',spot:id,verb:'Use',label:stall?'Use stall':'Use urinal',x,y:77,hitbox:{x:x-20,y:20,w:40,h:54}});
    }
    text(90,127,'EXIT',ink);
    targets.push(portal('exit','Back to concourse',s.prefix+'hall',90,141,'down',{x:90,y:120}));
    return {name:s.code+' · '+(men?'Men’s':'Women’s')+' restroom',w,h,targets,blocks:[],seats:[],spots,
      spawn:{x:91,y:115},bounds:{x:7,y:50,w:176,h:99},paint(d){d.drawImage(c,0,0);},
      drawSelf(d,p,actor){
        const slot=Object.values(spots).find(v=>v.stall&&actor.x===v.x&&actor.y===v.y);
        if(!slot||!this.occupied)return false;
        p.rect(slot.x-20,25,39,49,'#517275');p.rect(slot.x-18,27,35,43,'#749598');
        p.rect(slot.x+10,48,4,2,'#efb17e');return true;
      }};
  }
  function use(t){
    if(t.terminalAction)return t.terminalAction();
    const s=rooms.get(FarmGame.inspect().area);
    if(!s)return;
    if(t.id==='store')return FarmReturnBoarding.order(s);
    FarmReturnBoarding.claim(s);
  }
  function make(id){
    const s=rooms.get(id);
    if(s.room==='bridge')return FarmReturnBoarding.bridge(s,portal);
    if(s.room==='lounge')return FarmReturnBoarding.terminal(s,portal);
    return s.room==='hall'?hall(s):restroom(s);
  }
  return {has,hall:id=>['hall','lounge','bridge'].includes(rooms.get(id)?.room),make,addGate,use,
    airport,start,spots:FarmReturnBoarding.spots,locals:()=>[],city:id=>rooms.get(id)?.city};
})();
