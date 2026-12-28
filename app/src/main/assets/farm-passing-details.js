/* Attached to existing furniture, sills and shop counters. An
   interaction can set the same tiny detail in motion at arm's length.
   No objects are inserted into the map's targets or collision grid. */
'use strict';
window.FarmPassingBits=(()=>{
  const D=FarmPassingData,A=FarmPassingArt;
  const {C,wave,curve,item,glint,shadeAt,ring,vapor,pi}=A;
  const {mod}=D;
  const {onCamera}=FarmPassingSky;
  const painters={},shelves={};
  // An outing can leave a harmless object on a familiar counter. Use
  // only the two choices from the ticket, never the player's own words.
  function shelf(area,k,x,y){(shelves[area]??=[]).push({k,x,y});}
  function token(k){
    const v=D.visit(k),g=D.solo[k];
    if(!v||!g)return '';
    const after=v.after===0||v.after===1?g.again?.[2*v.i+v.after]:null;
    return (after||g.memory?.[v.i])?.[1]||'';
  }
  function room(area,rows,art){
    const spots=D.details[area]??=[];
    const byId=D.responses[area]??={};
    for(const row of rows){
      const [id,x,y,motion,thing,line,end,other,color,depth]=row;
      const spot={area,id,x,y,motion,thing,line,end,other,color,depth,beat:D.hash(area+'-'+id)%149};
      spots.push(spot);
      if(id&&line)byId[id]=spot;
    }
    if(art)painters[area]=art;
  }
  const gestures=new Set(('still chime lamp haze steam page turn lean shine sprig flight sail trail wave spin fold ring glide hang glass line puff sew print toss beat grow falling shelter wait water crawl dip nest pile').split(' '));
  const picture=(value,q)=>typeof value==='function'?value(q):value;
  function render(p,spot,q,n,hot,distance,still){
    const {x,y,beat,color,motion}=spot,r=p.rect,e=p.ellipse;
    const w=q.climate,k=n+beat,t=mod(k,96),b=beat%2?1:-1;
    const id=picture(spot.thing,q),other=picture(spot.other,q);
    if(!id)return;
    const near=distance<37*37&&distance>6*6,on=hot||near;
    const lift=still?0:wave(k*.18);
    const u=still?0:hot?wave(n*.59,2):near?wave(k*.26):0;
    const a=still?0:mod(k,64);
    const busy=!still&&(on||t<24),drift=busy?wave(k*.22,2):0;
    const small=(v=id,dx=0,dy=0,shade=color)=>item(p,v,x+dx,y+dy,n,b,shade);
    const flash=(dx=0,dy=0)=>glint(p,x+dx,y+dy,k,4,w.night?C.butter:C.paper);
    switch(motion){
    case 'chime':
      small(id,u);
      if(busy){
        r(x-7+u,y-7,2,1,C.butter);r(x+6+u,y-7,2,1,C.butter);
        if(hot||a%19<13)small(other||'note',8,y>24?-9+drift:-1,C.linen);
      }break;
    case 'lamp':case 'haze':
      if(w.night||w.wet||w.fog||hot){
        e(x,y-6,on?14:11,8,'#ffce5b26');e(x,y-6,8,5,'#ffe68b34');
        if(other)small(other,-8,0);
      }
      small();if(hot)flash(4,-10);break;
    case 'steam':case 'puff':
      small();
      if(other)small(other,8,0,C.clay);
      if(w.morning||w.lunch||w.cold||on||motion==='steam')vapor(p,x-1,y-8,k,'#fff6deba');
      if(hot)vapor(p,x+2,y-7,k+6,C.paper);
      break;
    case 'page':
      small();
      if(busy||w.sky==='wind'){
        if(other)small(other,6+drift,-3+lift);
        else{r(x+2+drift,y-11,3,5,C.paper);r(x+2+drift,y-10,1,3,C.sky);}
      }break;
    case 'turn':case 'fold':
      if(on||t<11)small(other||id,0,u);
      else small();
      break;
    case 'lean':
      small(id,u,-Math.abs(u));
      if(other)small(other,b*8,-1+lift);
      break;
    case 'shine':case 'glass':
      small();
      if(on||w.sunny)flash(3,-8);
      if(other&&on)small(other,-7,1);
      break;
    case 'sprig':case 'grow':
      small(id);
      if(other&&(w.season!=='winter'||on))small(other,lift,-7-Math.abs(u),C.pink);
      if(hot)A.butterfly(p,x+8+drift,y-12+lift,n,C.gold);
      break;
    case 'flight':
      {
        const z=near||hot?8:0,h=still?0:wave(k*.07,7);
        const dx=still?0:wave(k*.03,12+z);
        small(id,dx,h-z);if(other)small(other,0,1);
      }break;
    case 'wait':case 'nest':
      {
        if(other)small(other,-7,1);
        const off=motion==='nest'&&w.night;
        if(off){r(x-4,y-2,7,2,C.wood);r(x-3,y-3,5,1,C.oat);}
        else{
          const lift=busy?Math.max(0,wave(k*.51,2)):0;
          small(id,drift,-lift);
          if(hot)small('note',6,y>15?-10+u:0,C.butter);
        }
      }break;
    case 'sail':case 'water':
      {
        const u=still?0:wave(k*.055,6+(on?5:0));
        r(x+u-7,y+1,15,1,C.mist);r(x+u-5+drift,y+3,7,1,C.silver);
        small(id,u,lift);
        if(other&&on)small(other,13-u*.3,lift);
        if(hot)ring(p,x+u-9,y+1,3,C.cloud);
      }break;
    case 'line':case 'hang':
      curve(p,x-10,y-9,x+9,y-9,2+lift,C.bark);
      small(id,u,1+lift);
      if(other)small(other,10+u,lift);
      break;
    case 'sew':
      small();
      curve(p,x,y-3,x+8+drift,y-7-u,4,C.red);
      small(other||'needle',9+drift,-2-u,C.silver);
      break;
    case 'ring':
      small(id);
      if(on||t<18)ring(p,x,y+1,still?5:2+mod(t,7),C.mist);
      break;
    case 'beat':
      small(id);
      if(on||t<22)small(other||'note',5+drift,-8+drift,C.butter);
      if(hot)small('note',10,-11-lift,C.linen);
      break;
    case 'trail':case 'glide':case 'crawl':
      {
        const drift=still?0:wave(k*(motion==='crawl'?.014:.07),motion==='crawl'?6:on?14:7);
        shadeAt(p,x+drift,y+1,4);small(id,drift);
        if(other)small(other,-12,0);
        if(hot&&motion==='trail')vapor(p,x+drift-3,y-10,k);
      }break;
    case 'toss':case 'dip':
      if(other)small(other);
      small(id,drift,motion==='dip'?lift-2:-Math.abs(drift)*4-(other?4:0));
      break;
    case 'spin':
      {
        small();
        const j=still?0:(k*(on?.3:.08))%(pi*2);
        r(x+wave(j,3),y-5+wave(j+pi/2,3),2,1,C.linen);
        if(other&&on)small(other,8,-5+lift,C.gold);
      }break;
    case 'print':
      {
        if(other)small(other);
        const out=still?5:hot?12:near?8:Math.max(0,10-Math.abs(t-12));
        if(out>0)small(id,out,1);
      }break;
    case 'wave':
      small(id,drift,lift);
      if(other&&on)small(other,-6,0);
      break;
    case 'falling':
      small(id);
      if(busy||w.sky==='wind'){
        const d=still?4:mod(k,21);small(other||'leaf',5+drift,d-11);
      }break;
    case 'shelter':
      small();
      if(w.wet||w.snow||hot)small(other||'umbrella',2+lift,-6,C.rose);
      break;
    case 'pile':
      small();
      small(other||id,-1,-3,C.lapis);
      if(on)small(id,drift,-6,C.oat);
      break;
    default:
      small();if(other)small(other,9,0);
      break;
    }
  }
  function start(q,map){
    const admitted=[],objects={};
    for(const spot of D.details[q.area]||[]){
      const target=spot.id&&map.targets.find(z=>z.id===spot.id);
      const v={spot,target};
      admitted.push(v);
      if(target&&spot.line)objects[target.id]=v;
    }
    for(const s of shelves[q.area]||[]){
      const thing=token(s.k);
      if(!thing)continue;
      const spot={x:s.x,y:s.y,motion:'still',thing,beat:0,color:D.colors[D.hash(s.k)%D.colors.length]};
      admitted.push({spot});
    }
    return {admitted,objects,painter:painters[q.area]};
  }
  function draw(f,q,s,active,still){
    const n=still?0:Math.floor(f.clock*10);
    if(s.painter)s.painter(f,q,n,active,still);
    for(const {spot} of s.admitted){
      const {x,y,depth}=spot;
      if(!onCamera(x,y,f,28))continue;
      const dist=(x-f.player.x)**2+(y-f.player.y)**2;
      if(depth)f.sprites.push({y:depth+.03,draw:()=>render(f.p,spot,q,n,active===spot,dist,still)});
      else render(f.p,spot,q,n,active===spot,dist,still);
    }
  }
  return {room,painters,shelves,shelf,token,gestures,start,draw,picture,render};
})();
