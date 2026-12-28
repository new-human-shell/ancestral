/* Games played in the space between two seats. This is a second
   drawing pass over existing hands and shoes. The normal walking,
   talking, bed covers, name tags and A cursor keep their own layers. */
'use strict';
window.FarmPassingPlay=(()=>{
  const D=FarmPassingData;
  const {mod,clamp,mix}=D;
  const {C,wave,pi,item,line,curve,glint,ring,shadeAt,heart,star}=FarmPassingArt;
  const step=(v,a,b)=>clamp((v-a)/(b-a),0,1);
  const smooth=v=>v*v*(3-2*v);
  const slide=(v,a,b)=>smooth(step(v,a,b));
  const rise=(v,a,b)=>Math.sin(pi*slide(v,a,b));
  const arm=(a,age)=>a.species?3:a.role==='luna'?(age<8?5:age<15?7:9):a.child?6:9;
  const towards=(a,x)=>x<a.x?-1:1;
  const side=(a,listener)=>a.task?.prop==='music'||a.task?.prop==='phone'?-1:
    a.task?.prop==='key'?-1:a.face==='left'?-1:a.face==='right'?1:towards(a,listener.x);
  const body=(a,b)=>Math.round(a.x)+b*(a.task?12:8);
  const tintFor=k=>D.colors[D.hash(k)%D.colors.length];
  function aside(p,x,y,c,n,b,two){
    for(let i=0;i<(two?2:1);i++){
      const u=x+b*(4+4*i),v=y-4+(i?3:0);
      item(p,'note',u,v-wave(n*.33+i,2),n,b,c);
    }
  }
  function tick(p,x,y,b,c){
    line(p,x+b*6,y-2,x+b*9,y-4,c);line(p,x+b*6,y+1,x+b*9,y+2,c);
  }
  const motions=new Set(('hold admire make read write stack count catch drop float bounce quiet shine hang shake measure turn play fold pour sip drift tune grow step sleep coil tag offer repair kick open blow warm flower pet draw wink hush mix choose race inspect nod pulse shine copy stitch wash wrap watch fish press pass roll exchange same echo signal trade duet teach check share pourtwo throw together').split(' '));
  function solo(p,a,scene,n,progress,age,listener,still,k){
    const [motion,id,,,other]=scene;
    const b=side(a,listener),color=tintFor(k),X=Math.round(a.x),Y=Math.round(a.y),x=body(a,b);
    const h=arm(a,age),y=Y-h+1;
    const t=still?.84:progress;
    const breath=wave(n*.18),up=rise(t,.08,.57),late=rise(t,.52,.93);
    const hand=(u=0,v=0,which=id,tint=color)=>item(p,which,x+u*b,y+v,n,b,tint);
    const low=(u=0,v=0,which=id,tint=color)=>item(p,which,x+u*b,Y+v,n,b,tint);
    const look=(u=0,v=0)=>glint(p,x+u*b,y+v-9,n,3,C.butter);
    switch(motion){
    case 'sleep':case 'hush':case 'quiet':
      hand(0,2+breath);
      if(other)low(7,0,other);
      if(motion==='sleep')for(let i=0;i<2;i++){
        const t=mod(Math.floor(n*.5)+i*8,16);
        if(t<13)p.rect(x+(3+i*3)*b,y-7-t,2,1,C.linen);
      }
      break;
    case 'read':case 'inspect':
      hand(0,breath);
      if(other)hand(motion==='read'?2:5,-1+wave(n*.11,2),other,C.red);
      if(t>.34&&t<.48)line(p,x-3,y-7,x+2,y-9,C.paper,2);
      if(motion==='inspect')look(2,0);
      break;
    case 'write':case 'draw':case 'press':case 'make':case 'stitch':
      {
        hand(1,2);
        const dx=motion==='press'?0:wave(n*.36,3),dy=motion==='press'?wave(n*.44,2):wave(n*.59);
        if(motion==='stitch'){
          curve(p,x,y-3,x+b*(6+dx),y-2+dy,3+breath,C.red);
          p.rect(x-3,y-2,Math.max(1,Math.round(5*t)),1,C.pink);
        }
        hand(5+dx,dy-1,other||(motion==='make'?'clip':motion==='stitch'?'needle':'pencil'),C.honey);
      }break;
    case 'count':case 'stack':
      for(let i=0;i<3;i++){
        const q=slide(t,.04+i*.21,.2+i*.21);
        if(q>0)hand((1-q)*6,i*(motion==='stack'?-3:-1)+2-(1-q)*4,i===1&&other||id,i===0?color:i===1?C.lapis:C.rose);
      }break;
    case 'kick':case 'bounce':case 'catch':case 'drop':
      {
        const kick=motion==='kick',drop=motion==='drop',caught=motion==='catch';
        const out=kick?rise(t,.03,.95):rise(t,.14,.89);
        const u=(kick?23:6)*out,toss=step(t,.13,.8);
        const start=drop?-h*(1-slide(t,.14,.4)):0;
        const v=kick?-Math.abs(Math.sin(out*2*pi))*3:drop?start-Math.abs(Math.sin(step(t,.4,.81)*2*pi))*(1-t)*5:
          caught?-h-Math.sin(toss*pi)*14:-(4+9*(1-t))*Math.abs(Math.sin(toss*3*pi));
        shadeAt(p,x+u*b,Y+1,4);low(u,v);
        if(other)low(-1,0,other);
        if(!still&&t>.37&&t<.43)tick(p,x+u*b,Y+v-2,b,C.linen);
      }break;
    case 'float':case 'drift':case 'blow':case 'fish':
      {
        const q=slide(t,.12,.85),u=3+16*q+wave(n*.12,2),v=motion==='fish'?h-1:4-Math.sin(q*pi)*10+breath;
        if(other)hand(0,0,other);
        if(motion==='fish'){
          curve(p,x,y-7,x+b*u,y+v-3,4,C.linen);
          ring(p,x+b*u,Y,5,C.sky);
        }
        hand(u,v);
        if(motion==='blow'&&t>.35)hand(u-6,v+4,id,C.sky);
      }break;
    case 'admire':case 'shine':case 'choose':case 'wink':case 'watch':
      hand(0,-2*up+breath);
      if(other)hand(8,3-4*late,other,C.blue);
      if(motion==='wink'&&t>.38&&(D.family.includes(k)||a.species))heart(p,x+6*b,y-8+breath);
      else if(motion!=='watch')look(3,-1);
      break;
    case 'hang':case 'measure':case 'coil':case 'wrap':
      {
        const length=10+Math.round(up*8+late*6);
        curve(p,x,y-6,x+b*length,y-2,2+2*breath,color,motion==='wrap'?2:1);
        hand();
        hand(length,-1+breath,other||'clip',C.oat);
      }break;
    case 'signal':case 'shake':case 'turn':case 'nod':case 'pulse':
      {
        const q=t>.25&&t<.6&&!still;
        hand(q&&motion!=='nod'?wave(n*.94,2):0,q?wave(n*.74,2):breath);
        if(q&&(n>>2)%2===0)tick(p,x,y-5,b,C.butter);
        if(other&&t>.5)low(7,0,other,C.sky);
      }break;
    case 'echo':case 'play':case 'tune':
      hand(0,breath);
      if(other)hand(5,2+wave(n*.46,2),other,C.rose);
      aside(p,x+b*5,y-6,C.butter,n,b,motion==='tune'||t>.43);
      break;
    case 'fold':case 'open':case 'tag':
      hand(t<.43?0:2,-2*up,t<.43?id:other||'fold');
      if(t>.34&&t<.46)p.rect(x-2,y-6,3,6,C.linen);
      break;
    case 'mix':case 'wash':
      low(1,-1);
      hand(1+wave(n*.47,3),3+breath,other||'spoon');
      if(t>.25)hand(5,1+breath,motion==='mix'?'drop':'bubble',C.sky);break;
    case 'pour':
      hand(0,-3-3*up);
      hand(10,4,other||'cup',C.blue);
      if(t>.2&&t<.57)curve(p,x+2*b,y-6,x+10*b,y,1,C.sky,2);
      break;
    case 'sip':case 'warm':
      hand(-1*up,2-4*up-late*2);
      if(other)low(6,0,other);
      if(id!=='tea')FarmPassingArt.vapor(p,x,y-6-3*up,n);
      break;
    case 'grow':case 'flower':
      low(4,0);
      if(other||t>.41)low(4+breath,-3*slide(t,.31,.75),other||'flower',C.pink);
      break;
    case 'step':case 'pet':case 'race':
      {
        const u=1+rise(t,.18,.82)*(motion==='race'?18:6);
        const v=motion==='race'?0:wave(n*.32,1);
        shadeAt(p,x+u*b,Y+1,4);
        low(u,v);
        if(other)low(2,0,other,C.butter);
      }break;
    case 'offer':
      hand(5*up,breath);
      if(other&&t>.45)hand(6,2*breath,other,C.blue);
      else if(t>.5&&!other){
        if(D.family.includes(k)||a.species)heart(p,x+6*b,y-8+breath);
        else if(t<.65)tick(p,x,y-5,b,C.butter);
      }
      break;
    case 'repair':
      low(4,-1);
      hand(5+breath,5+wave(n*.44,3),other||'ruler',C.silver);
      if(t>.42&&t<.56)star(p,x+10*b,y+3,C.butter,2);
      break;
    default:
      hand(0,breath);
      if(other)low(8,0,other,C.blue);
      break;
    }
  }

  function pair(p,a,b,scene,n,progress,age,still,k,l){
    const [motion,id,,,answer]=scene,dir=towards(a,b.x);
    const close=Math.abs(a.x-b.x)<27;
    // Seats across a table are sometimes in a column. Both hands go
    // to the same side so a small travelling object misses their faces.
    const da=close?1:dir,db=close?1:-dir;
    const ax=body(a,da),ay=Math.round(a.y),bx=body(b,db),by=Math.round(b.y);
    const ya=ay-arm(a,age)+1,yb=by-arm(b,age)+1;
    const t=still?.84:progress,c=tintFor(k),d=tintFor(l);
    const first=rise(t,.03,.46),second=rise(t,.43,.9),bounce=wave(n*.25);
    const A=(id0=id,u=0,v=0,tint=c)=>item(p,id0,ax+u*da,ya+v,n,da,tint);
    const B=(id0=answer||id,u=0,v=0,tint=d)=>item(p,id0,bx+u*db,yb+v,n,db,tint);
    const at=(q,z,key=id,tint=c)=>item(p,key,mix(ax,bx,q),mix(ya,yb,q)-4*z*q*(1-q),n,q<.9?da:db,tint);
    switch(motion){
    case 'roll':case 'race':
      {
        const round=step(t,.12,.88),q=still?.92:motion==='roll'?slide(t,.2,.65):rise(t,.08,.93);
        const u=mix(ax,bx,q),v=mix(ay,by,q);
        shadeAt(p,u,v+1,4);
        if(answer&&motion==='roll')B(answer,2,5);
        if(answer&&motion==='race')item(p,answer,mix(bx,ax,q),mix(by,ay,q)+4,n,db,d);
        const hop=id==='ball'?Math.abs(Math.sin(round*3*pi))*5:0;
        item(p,id,u,v-hop,n,da,c);
        if(!still&&q>.88&&q<.96)tick(p,bx,by-6,da,C.butter);
      }break;
    case 'pass':case 'exchange':case 'throw':case 'trade':case 'share':
      {
        const q=slide(t,.2,.52);
        const height=motion==='throw'?14:motion==='pass'?2:6;
        if(motion==='share'){
          if(t<.28)A();
          else{
            A(answer||'half',-1,bounce);
            at(slide(t,.28,.58),height,answer||'half');
          }
        }else if(motion==='trade'){
          at(q,-4);at(1-slide(t,.49,.79),8,answer||id,d);
        }else{
          at(q,height);
          if(answer){if(t>.52)B(answer,4,-4*second);else B(answer,4,1);}
        }
        if(!still&&t>.51&&t<.59)tick(p,bx,yb-5,da,C.linen);
      }break;
    case 'teach':case 'copy':case 'echo':
      {
        const learn=motion==='teach',q=step(t,.13,.44);
        A(id,2*first,-4*first);
        if(t>.32||still)B(answer||id,3*second,-5*second);
        if(learn&&q>0&&q<1&&!still)at(q,6,'star',C.butter);
        if(motion==='echo'){
          if(t<.39||still)aside(p,ax,ya-7,C.butter,n,da,false);
          if(t>.48)aside(p,bx,yb-6,C.sky,n,db,true);
        }
      }break;
    case 'signal':case 'check':
      {
        A(id,0,-4*first);B(answer||id,0,-4*second);
        if(motion==='signal'){
          if(first>.5||still)tick(p,ax,ya-11,da,C.butter);
          if(second>.5||still)tick(p,bx,yb-11,db,C.cloud);
        }else if(t>.46)glint(p,bx+db*5,yb-9,n,9,C.paper);
      }break;
    case 'duet':
      A(id,0,bounce);B(answer||id,0,-bounce);
      aside(p,ax,ya-7,C.butter,n,da,false);aside(p,bx,yb-5,C.cloud,n,db,true);
      break;
    case 'together':
      {
        const q=slide(t,.14,.48);
        A(id,q*2,bounce);B(answer||id,q*2,bounce);
        if(t>.4)heart(p,(ax+bx)/2,(ya+yb)/2-7+bounce);
      }break;
    case 'measure':case 'coil':
      {
        const v=motion==='coil'?5:1;
        curve(p,ax,ya-3,bx,yb-3,v+bounce,c);
        A();B(answer||'clip');
        if(motion==='coil')at(slide(t,.15,.84),-v,'ribbon',C.rose);
      }break;
    case 'pourtwo':
      A(id,0,bounce);B(answer||id,0,bounce);
      if(t>.25&&id!=='tea')FarmPassingArt.vapor(p,ax,ya-8,n);
      if(t>.35&&(answer||id)!=='tea')FarmPassingArt.vapor(p,bx,yb-8,n+4);
      break;
    default:
      A(id,first*2,bounce);B(answer||id,second*2,-bounce);
      break;
    }
  }

  function draw(frame,scene){
    const {p,sprites,clock,player}=frame;
    const {a,b,k,l,moment,start,age,still,duration}=scene;
    const n=still?0:Math.floor(10*clock);
    const q=clamp((clock-start)/duration,0,1);
    const y=Math.max(a.y,b?.y||a.y)+.12;
    if(b)sprites.push({y,draw:()=>pair(p,a,b,moment,n,q,age,still,k,l)});
    else sprites.push({y,draw:()=>solo(p,a,moment,n,q,age,player,still,k)});
  }
  return {arm,towards,side,body,tintFor,slide,rise,motions,solo,pair,draw};
})();
