/* The porch still owns access, room changes, clocks, letters and the yard.
   This channel carries disposable poses and live foosball frames. No request queue, predictions
   across walls, or storage writes. Losing it simply resumes ordinary polls. */
'use strict';
window.FarmMotion=(()=>{
  const path='wss://thedynamiclinker.com/yhwh/ios/ancestral/api/together?motion=';
  let socket,ready=false,peers=[],previous,previousRoom,sentAt=0,lastMove=-Infinity;
  let deadline,ping,retry=0,attempt=0,seenAt=0;
  const poses=new Map();
  function clear(){
    const s=socket;socket=null;ready=false;peers=[];poses.clear();
    clearTimeout(deadline);clearInterval(ping);
    previous=previousRoom=null;sentAt=0;
    if(s)try{s.close();}catch{}
  }
  function reset(){
    clear();retry=attempt=0;lastMove=-Infinity;
  }
  function wants(){
    return !socket&&typeof WebSocket==='function'&&navigator.onLine!==false&&performance.now()>=retry;
  }
  function connect(ticket,room,allowed,flush){
    if(!wants()||!/^[a-f0-9]{64}$/.test(ticket)||!/^(?:family|[a-f0-9]{32})$/.test(room))return;
    let ws;
    const fail=()=>{
      if(ws!==socket)return;
      clear();retry=performance.now()+Math.min(60000,3000*2**Math.min(5,attempt++));flush();
    };
    try{ws=socket=new WebSocket(path+room);}catch{retry=performance.now()+30000;return;}
    deadline=setTimeout(fail,4800);
    ws.onerror=ws.onclose=fail;
    ws.onopen=()=>{if(socket===ws)ws.send(JSON.stringify({ticket}));};
    ws.onmessage=e=>{
      if(socket!==ws||typeof e.data!=='string'||e.data.length>1024)return;
      let packet;
      try{packet=JSON.parse(e.data);}catch{return fail();}
      if(!packet||typeof packet!=='object')return;
      const now=performance.now();
      if(!ready){
        if(packet.ready!==true)return fail();
        clearTimeout(deadline);ready=true;seenAt=now;
        ping=setInterval(()=>{
          if(socket!==ws)return;
          if(performance.now()-seenAt>5500||ws.readyState!==1)return fail();
          ws.send(JSON.stringify({ping:Math.floor(performance.now())}));
        },2500);
      }
      if(Number.isFinite(packet.pong)){seenAt=now;attempt=0;return;}
      if(packet.foos){
        window.FarmFoosball?.receive(packet.foos);
        return;
      }
      if(Array.isArray(packet.peers)){
        peers=packet.peers.filter(k=>allowed(k));
        for(const k of poses.keys())if(!peers.includes(k))poses.delete(k);
        previous=null;flush();return;
      }
      const {role,position:p}=packet;
      if(!p||!peers.includes(role)||!allowed(role)||!Number.isInteger(p.x)||!Number.isInteger(p.y)||
         !['left','right','up','down'].includes(p.face))return;
      poses.set(role,{p,at:now});
    };
  }
  // Never let a slower HTTP response overwrite the last few steps of a walk.
  function sample(role,fallback,now){
    const fast=poses.get(role);
    if(!fast||!fallback||fast.p.place!==fallback.place||fast.p.day!==fallback.day||now-fast.at>1900)return fallback;
    return fast.p;
  }
  function paint(actor,role,reported){
    const now=performance.now(),p=sample(role,reported,now);
    const delta=Math.max(0,now-actor.stamp),dx=p.x-actor.x,dy=p.y-actor.y;
    const jump=actor.place!==p.place||actor.day!==p.day||delta>500||Math.hypot(dx,dy)>38||!Number.isFinite(delta);
    const factor=jump?1:1-Math.exp(-delta/(p===reported?72:32));
    if(jump){actor.x=p.x;actor.y=p.y;}
    else{actor.x+=dx*factor;actor.y+=dy*factor;}
    const moving=p.walking||!jump&&Math.hypot(dx,dy)>.7;
    Object.assign(actor,{place:p.place,day:p.day,stamp:now,face:p.face,walking:moving,stride:moving?Math.floor(now/110)%4:0});
    return actor;
  }
  function tick(p,flush){
    if(!p)return;
    const now=performance.now(),key=p.place+'/'+p.day;
    const boundary=previousRoom!==key;
    const edge=previous&&p.walking!==previous.walking;
    const changed=boundary||!previous||edge||p.face!==previous.face||p.x!==previous.x||p.y!==previous.y;
    if(p.walking||edge)lastMove=now;
    if(boundary||edge)flush();
    previousRoom=key;
    if(!ready||!peers.length){previous=p;return;}
    if(!changed&&now-sentAt<1100)return;
    // Coalesce moves when the network is slower than the walking animation.
    // Always try to deliver the last stationary pose, even after a short tap.
    if(socket.readyState!==1||socket.bufferedAmount>2048||now-sentAt<46){
      if(edge)previous={...previous,walking:p.walking,x:NaN};
      return;
    }
    socket.send(JSON.stringify({position:p}));sentAt=now;previous=p;
  }
  function delay(others,walking){
    if(!others.length)return 1850;
    if(ready&&others.every(k=>peers.includes(k)))return 1250;
    if(walking||performance.now()-lastMove<1100)return 105;
    return 465;
  }
  function foosball(id,peer,frame){
    if(!ready||!peers.includes(peer)||socket.readyState!==1||socket.bufferedAmount>2048)return false;
    socket.send(JSON.stringify({foos:{id,frame}}));
    return true;
  }
  return {connect,reset,wants,paint,tick,delay,sample,foosball};
})();
