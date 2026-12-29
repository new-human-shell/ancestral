/* A walking phrase is stored as a few points on the fictional floor.
   The other pair of feet can follow it without changing the household clock. */
'use strict';
window.FarmNocturneWalk=H=>{
  const {S,A,q,write,access,has,here,token,track,focus,found,lit,audio,note,question,travel,board,game,light}=H;
  const {rooms,paths,names}=S;
  const {W,H:height,centers}=A;
  const {ink,deep,foam,light:gold,cream,rose,pink}=A.colors;
  const coord=(x,y)=>[Math.round(x),Math.round(y)];
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  let trail=null,life=null;
  function shorten(k,points){
    if(points.length<73)return points;
    return points.filter((p,i)=>!i||i===points.length-1||i%2===0||
      centers(k).some(goal=>distance(goal,p)<3));
  }
  function record(k,xy){
    const id=token(k);
    const saved=track(k);
    const progress=q().paths?.[id];
    if(trail?.id!==id||trail?.saved!==progress)trail={id,pts:[...saved.pts],near:null,saved:progress};
    const last=trail.pts.at(-1);
    if(!last||distance(last,xy)>9)trail.pts=shorten(k,[...trail.pts,xy]);
    return trail;
  }
  function mark(k,i,manual=false){
    if(!access()||!paths.includes(k)||i<0||i>2)return;
    const old=track(k),id=token(k),xy=centers(k)[i];
    if(old.keys.includes(i)){
      if(!manual)FarmGame.note(S.clues[k][i],3);
      return;
    }
    const order=[...old.keys,i],points=manual?old.pts:record(k,xy).pts;
    const pts=shorten(k,[...points.slice(-72),...(!points.length||distance(points.at(-1),xy)>0?[xy]:[])]);
    if(!write({paths:{...q().paths,[id]:{keys:order,pts}}}))return;
    audio(order.length===3?[4,7,11,14]:[2+i*3,7+i*2]);
    if(!manual)FarmGame.note(order.length===3?'Three lights · try the workbench up ahead.':
      order.length+' of 3 · '+S.clues[k][i],5);
    if(order.length===3)note('feet-'+id,names[focus(k)]+' followed the long way round.');
  }
  function step(area,player,clock,t){
    if(!has(area)||!access()||!player){trail=null;return;}
    const k=area.slice(9);
    if(!paths.includes(k)||lit(k))return;
    const here=coord(player.x,player.y),trace=record(k,here);
    const close=centers(k).findIndex(p=>distance(p,here)<=19);
    if(close!==trace.near){
      trace.near=close;
      if(close>=0&&!track(k).keys.includes(close))mark(k,close);
    }
  }
  function reset(k){
    if(!access()||!paths.includes(k))return;
    const rest={...q().paths};delete rest[token(k)];
    const memo={...q().memo};delete memo[token(k)];
    if(write({paths:rest,memo})){trail=null;return true;}
    return false;
  }
  function echoSheet(key){
    const age=FarmYears.age();
    if(life?.key===key&&life?.age===age)return life.sprite;
    const a=FarmYears.visual({appearance:AvatarMaker.namedPreset(key,'Female')},key).appearance;
    const sprite=FarmSprites.create({...a,shirtColor:key==='mei'?'#ee9568':'#809cce'},0,null,false);
    life={key,age,sprite};return sprite;
  }
  function motion(pts,z){
    if(pts.length<2)return;
    const lengths=[];let length=0;
    for(let i=1;i<pts.length;i++){
      const d=distance(pts[i-1],pts[i]);lengths.push(d);length+=d;
    }
    if(!length)return;
    const p=z*7%(length+81);
    let d=p;
    for(let i=0;i<lengths.length;i++){
      const l=lengths[i];
      if(d>l){d-=l;continue;}
      const [x,y]=pts[i],[u,v]=pts[i+1],f=l?d/l:1;
      const dir=Math.abs(x-u)>Math.abs(y-v)?u>x?'right':'left':v>y?'down':'up';
      return {x:Math.round(x+(u-x)*f),y:Math.round(y+(v-y)*f),dir,pose:1+Math.floor(p/7)%4};
    }
    return {x:pts.at(-1)[0],y:pts.at(-1)[1],dir:'down',pose:0};
  }
  function trace(a,k,z,sprites){
    const {e,d,r}=a,who=focus(k),color=A.tone(who),route=track(k);
    const pts=route.pts||[],first=route.keys.length;
    let u=0;
    for(let i=1;i<pts.length;i++){
      const [x,y]=pts[i-1],[xx,yy]=pts[i],l=distance(pts[i-1],pts[i]);
      for(let j=0;j<l;j+=12){
        const off=u++%2?2:-2,px=x+(xx-x)*j/l,py=y+(yy-y)*j/l;
        e(px+off,py,2,1,color+'86');r(px+off,py-2,1,1,cream);
      }
    }
    const ghost=motion(pts,z);
    if(ghost&&first){
      const {x,y,dir,pose}=ghost;
      sprites.push({y:y-1,draw:()=>{
        e(x,y,8,2,color+'49');
        d.save();d.globalAlpha=.66;d.drawImage(echoSheet(who).frame(dir,pose),x-12,y-30);d.restore();
        A.spark(a,x+5,y-29+A.wave(z*.4,2),2,color);
      }});
    }
    for(let i=0;i<3;i++)A.pavement(a,i,z,who,route.keys.includes(i),!route.keys.includes(i),k);
  }
  function scene(k,targets,allowed){
    const floor=A.baked(k,targets),low=A.even(),path=paths.includes(k);
    const sky=Object.assign(document.createElement('canvas'),{width:W,height:126}),skyArt=FarmPlacesArt.kit(sky);
    let a,frame=-1;
    return (d,p,clock,t,sprites,player)=>{
      const z=low?0:clock*6;
      a??=FarmPlacesArt.kit(d.canvas);
      d.drawImage(floor,0,0);
      if(frame!==Math.floor(z)){
        frame=Math.floor(z);
        skyArt.d.clearRect(0,0,W,126);A.panorama(skyArt,k,frame);
      }
      d.drawImage(sky,0,0);
      if(!allowed||!access())return;
      const role=path?focus(k):'mei';
      const enabled=!path||lit(k);
      if(k==='eaves')for(let i=0;i<6;i++)for(let j=0;j<2;j++){
        const who=S.roles[j],x=24+78*i+26*j;
        if(found(paths[i],who)){
          A.windowpane(a,x,44,22,32,A.tone(who),true);
          A.spark(a,x+6,52+A.wave(z*.23+i,3),2,cream);
        }
      }
      if(path){trace(a,k,z,sprites);H.between.seat(a,k,z,sprites);}
      for(const t of targets){
        if(t.kind==='portal'||t.pic==='step'||t.pic==='bench')continue;
        if(t.pic==='note'){
          sprites.push({y:t.y-8,draw:()=>{
            a.r(t.x-2,t.y-40,4,32,ink);a.r(t.x-1,t.y-39,2,30,gold);
            FarmPlacesArt.doorNote(a,t.x,t.y-36);
          }});
          continue;
        }
        const active=t.pic==='stand'?enabled:t.pic===role;
        sprites.push({y:t.y-8,draw:()=>A.device(a,t,k,z,role,active)});
      }
      if(player&&light())sprites.push({y:player.y+.1,draw:()=>H.lamp.walkArt(a,player,z)});
      A.motes(a,z);
    };
  }
  function make(id){
    const k=id.slice(9),info=rooms[k],path=paths.includes(k),allowed=access();
    const targets=[],blocks=[],seats=[],bounds={x:8,y:101,w:W-16,h:219};
    const ring=['landing',...paths],pos=ring.indexOf(k);
    function gate(side,to,id=to){
      const down=side==='down',left=side==='left',x=down?246:left?19:W-19,y=down?310:208;
      const arrival={x:down?x:x+(left?29:-29),y:down?282:y};
      const hitbox=down?{x:x-31,y:y-15,w:62,h:32}:{x:left?0:W-48,y:y-37,w:48,h:54};
      targets.push({kind:'portal',id,dir:side,x,y,arrival,hitbox,to:to==='town'?to:'nocturne-'+to,
        flag:rooms[to]?.[1]||'TOWN',label:rooms[to]?.[0]||'Main Street'});
    }
    function target(id,pic,x,y,flag,label,wide=55,tall=57){
      const pad=pic==='step';
      targets.push({kind:'look',id,pic,nocturnePort:k,x,y,label,flag,enter:pic==='door',
        hitbox:{x:x-wide/2,y:pad?y-17:y-tall,w:wide,h:pad?34:tall+4}});
      if(!pad)blocks.push({key:id,x:x-wide/2,y:y-26,w:wide,h:18});
    }
    gate('down',k==='landing'?'town':'landing','exit');
    if(allowed){
      if(pos>=0){
        gate('left',ring[(pos+ring.length-1)%ring.length]);
        gate('right',ring[(pos+1)%ring.length]);
      }
      target('book','book',78,286,'BOOK','A folded street map');
      target('home','door',W-78,286,'HOME','The door to your own room');
      if(path){
        centers(k).forEach(([x,y],i)=>target('step'+i,'step',x,y,'',info[3][i],48,32));
        target('work','stand',246,140,'TRY','The workbench · '+info[4],68,69);
        target('mei','mei',77,145,'MEI','Mei’s window');
        target('ramya','ramya',W-77,145,'RAMYA','Ramya’s window');
        targets.push(H.between.target(k));
        seats.push({x:172,y:222,fixed:true,face:'right'},{x:320,y:222,fixed:true,face:'left'});
      }else{
        target('work','stand',246,140,k==='landing'?'BEGIN':'LIGHT',k==='landing'?'A sentence left hanging':'A light in every window',68,71);
        target('mei','mei',115,184,'MEI','A warm patch of light');
        target('ramya','ramya',W-115,184,'RAMYA','An open book at the window');
        target('idea','book',178,250,'IDEA','A notebook at 12:47');
        target('roof','door',W-178,250,k==='landing'?'ROOF':'DOOR',k==='landing'?'Up under the eaves':'The strip under the door');
        if(k==='landing'){
          Object.assign(targets.at(-1),{to:'nocturne-eaves',arrival:{x:W-178,y:266}});
          target('roof-note','note',W-136,250,'','A note from the roof',28,51);
        }
      }
    }
    return {w:W,h:height,bounds,blocks,targets,seats,spots:{},name:info[0],spawn:targets[0].arrival,
      paint:scene(k,targets,allowed)};
  }
  function locals(id,t,local){
    const k=id.slice(9);
    if(!access()||!paths.includes(k))return [];
    return S.roles.map(role=>{
      const y=FarmYears.age()-3;
      const guest=local('nocturne-'+role,names[role]+' · a voice in the dark',32+y,'Female',role,
        {shirtColor:role==='mei'?'#d88070':'#8473bc'});
      return {...FarmYears.visual(guest,role),nocturnePort:role};
    });
  }
  function meet(p){if(access()&&paths.includes(here()))question(here(),p.nocturnePort);}
  function use(t){
    const k=t.nocturnePort;
    if(!access()||here()!==k)return;
    if(t.id==='book')return board();
    if(t.id==='bench')return H.between.open(k);
    if(t.id==='home')return H.returnHome();
    if(t.id==='idea')return H.paper();
    if(t.id==='roof')return travel(k==='eaves'?'landing':'eaves');
    if(t.id==='roof-note')return H.eaves();
    if(S.roles.includes(t.id))return paths.includes(k)?question(k,t.id):H.choose(t.id);
    if(t.id==='work'){
      if(k==='eaves')return H.eaves();
      if(k==='landing')return H.begin();
      return lit(k)?game(k):question(k,focus(k));
    }
    if(t.pic==='step'){
      const index=Number(t.id.slice(-1));
      if(track(k).keys.includes(index))FarmGame.note(S.clues[k][index],4);
      else mark(k,index);
    }
  }
  return {step,make,locals,meet,use,mark,reset,motion};
};
