/* Four handles per side. The host alone moves the ball, awards goals and
   serves. Guests send absolute rod positions plus edge counts for kicks. */
'use strict';
window.FarmFoosballGame=(()=>{
  const W=272,H=144,X=26,Y=48,R=4,goal=26,step=1/180,stroke=.31;
  const teams=[[0,1,3,5],[7,6,4,2]],roles=['Goal','Back','Mid','Front'];
  const lines=[[72],[38,106],[18,45,72,99,126],[25,72,119]];
  const travel=[49,29,11,18];
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const random=range=>(Math.random()*2-1)*range;
  const round=Math.round;
  let current;
  function match(){
    const rods=[];
    teams.forEach((team,side)=>team.forEach((i,j)=>{
      rods[i]={side,x:17+34*i,dir:side?-1:1,men:lines[j],limit:travel[j],
        aim:0,offset:0,speed:0,kick:0,count:0,hit:false};
    }));
    return {rods,score:[0,0],delay:1.8,winner:0,scorer:0,serve:Math.random()<.5?1:-1,
      ball:{x:W/2,y:H/2,vx:0,vy:0},think:0,slow:0,zone:-1,stuck:0};
  }
  function restart(s,side=0){
    Object.assign(s.ball,{x:W/2,y:H/2,vx:0,vy:0});
    s.scorer=side;s.delay=side?1.95:1.15;s.serve*=-1;
    s.slow=s.stuck=0;
  }
  function strike(r){
    if(r.kick>0)return;
    r.kick=stroke;r.hit=false;r.count++;
  }
  function swing(r){
    if(!r.kick)return 0;
    const age=stroke-r.kick;
    return 10*r.dir*Math.sin(Math.PI*Math.min(1,age/.205));
  }
  function slide(r,dt,pace){
    const old=r.offset;
    r.offset+=clamp(r.limit*r.aim/100-old,-pace*dt,pace*dt);
    r.speed=(r.offset-old)/dt;
    r.kick=Math.max(0,r.kick-dt);
  }
  function nearest(r,y){
    let closest=r.men[0];
    for(const v of r.men)if(Math.abs(v+r.offset-y)<Math.abs(closest+r.offset-y))closest=v;
    return closest;
  }
  function aim(r,y){
    return clamp(100*(y-nearest(r,y))/r.limit,-100,100);
  }
  // Choose one reachable shot and cover the goal with a delayed read of
  // the trajectory. The opponent has the same travel stops and kick delay.
  function computer(s,dt){
    const b=s.ball;
    s.think-=dt;
    if(s.think>0)return;
    s.think=.11+Math.random()*.09;
    const close=teams[1].map(i=>s.rods[i]).sort((a,c)=>Math.abs(a.x-b.x)-Math.abs(c.x-b.x))[0];
    for(const i of teams[1]){
      const r=s.rods[i];
      if(r!==close&&i!==7)continue;
      const ahead=b.vx>10?clamp((r.x-b.x)/b.vx,0,.18):0;
      const target=i===7?clamp(b.y+b.vy*ahead,44,100):b.y+b.vy*ahead;
      r.aim=aim(r,target+random(i===7?11:7));
      if(Math.abs(r.x-b.x)<22&&b.x<r.x+9&&Math.random()<.77)strike(r);
    }
  }
  function touch(b,r,y){
    const dx=b.x-r.x-swing(r),dy=b.y-y;
    // A rotating toe sweeps out toward the opposition. Which edge catches
    // the ball and how fast the handle is moving both change the shot.
    if(!r.hit&&r.kick>stroke-.155&&Math.abs(dy)<11&&
       (b.x-r.x)*r.dir>=-5&&dx*r.dir<10){
      const angle=clamp(dy*.083+r.speed*.0023,-1.03,1.03);
      b.vx=r.dir*230*Math.cos(angle);b.vy=230*Math.sin(angle);
      b.x=r.x+swing(r)+r.dir*10.2;
      r.hit=true;return;
    }
    const d=Math.hypot(dx,dy);
    if(d>=9.5)return;
    const nx=d?dx/d:r.dir,ny=d?dy/d:0;
    b.x+=nx*(9.5-d);b.y+=ny*(9.5-d);
    const approaching=b.vx*nx+(b.vy-r.speed)*ny;
    if(approaching>=0)return;
    b.vx-=1.78*approaching*nx;b.vy-=1.78*approaching*ny;
    const scale=Math.min(1,255/Math.hypot(b.vx,b.vy));
    b.vx*=scale;b.vy*=scale;
  }
  function simulate(s,npc){
    if(s.winner)return;
    const b=s.ball;
    for(const r of s.rods)slide(r,step,npc&&r.side?92:260);
    if(s.delay>0){
      s.delay=Math.max(0,s.delay-step);
      if(!s.delay){
        b.vx=s.serve*83;
        b.vy=(38+Math.random()*50)*(Math.random()<.5?-1:1);
      }
      return;
    }
    if(npc)computer(s,step);
    // Fixed substeps keep even the strongest shot below half a ball radius.
    b.x+=b.vx*step;b.y+=b.vy*step;
    b.vx*=1-.165*step;b.vy*=1-.165*step;
    for(const r of s.rods){
      if(Math.abs(r.x-b.x)>21)continue;
      for(const y of r.men)touch(b,r,y+r.offset);
    }
    if(b.y<R||b.y>H-R){
      b.y=clamp(b.y,R,H-R);b.vy=(b.y===R?1:-1)*Math.abs(b.vy)*.89;
    }
    if(Math.abs(b.y-H/2)>goal-R){
      if(b.x<R||b.x>W-R){
        b.x=clamp(b.x,R,W-R);b.vx=(b.x===R?1:-1)*Math.abs(b.vx)*.88;
      }
    }else if(b.x<0||b.x>W){
      const point=b.x<0?1:0;
      if(++s.score[point]===5){
        s.winner=point+1;b.x=clamp(b.x,0,W);b.vx=b.vy=0;
      }else restart(s,point+1);
      return;
    }
    // Two stationary rows can trap a ball. Serve it again without a point.
    const zone=Math.floor((b.x+17)/34);
    if(s.zone!==zone){s.zone=zone;s.stuck=0;}
    s.stuck+=step;s.slow=Math.hypot(b.vx,b.vy)<13?s.slow+step:0;
    if(s.slow>.95||s.stuck>5)restart(s);
  }

  // Frames contain no names or executable commands. Repeated or reordered
  // input cannot replay a kick, and a lost frame cannot lose a rod position.
  const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  const list=(a,n,min,max)=>Array.isArray(a)&&a.length===n&&a.every(v=>integer(v,min,max));
  function send(m){
    const {state:s}=m,n=++m.sent,b=s.ball;
    if(m.mode==='host'){
      m.send({t:'s',n,p:[b.x*10,b.y*10,b.vx,b.vy].map(round),
        r:s.rods.map(r=>round(100*r.offset/r.limit)),k:s.rods.map(r=>round(1000*r.kick)),
        a:s.score.slice(),d:round(s.delay*1000),w:s.winner});
    }else{
      const team=teams[1].map(i=>s.rods[i]);
      m.send({t:'i',n,r:team.map(r=>round(r.aim)),k:team.map(r=>r.count)});
    }
  }
  function receive(f){
    const m=current;
    if(!m||!f||!integer(f.n,m.seen+1,1e9))return;
    const s=m.state;
    if(m.mode==='host'){
      if(f.t!=='i'||!list(f.r,4,-100,100)||!list(f.k,4,0,1e9))return;
      teams[1].forEach((i,j)=>{
        const r=s.rods[i];
        r.aim=f.r[j];
        if(f.k[j]>m.kicks[j]){strike(r);m.kicks[j]=f.k[j];}
      });
    }else if(m.mode==='guest'){
      if(f.t!=='s'||!list(f.p,4,-4000,4000)||!list(f.r,8,-100,100)||
         !list(f.k,8,0,400)||!list(f.a,2,0,5)||!integer(f.d,0,3000)||!integer(f.w,0,2))return;
      const [x,y,vx,vy]=f.p;
      if(x<0||x>W*10||y<0||y>H*10)return;
      Object.assign(s.ball,{x:x/10,y:y/10,vx,vy});
      if(f.a[0]>s.score[0])s.scorer=1;
      if(f.a[1]>s.score[1])s.scorer=2;
      if(!f.d)s.scorer=0;
      s.score=f.a.slice();s.delay=f.d/1000;s.winner=f.w;
      for(const [i,r] of s.rods.entries()){
        if(r.side)continue; // local handles remain responsive between frames
        r.aim=f.r[i];r.kick=f.k[i]/1000;
      }
      m.extrapolate=.11;
    }else return;
    m.seen=f.n;
  }
  function predict(m,dt){
    const s=m.state,b=s.ball;
    for(const r of s.rods)slide(r,dt,260);
    // The guest only extrapolates the picture. Goal decisions always wait
    // for the host, even if a late packet leaves the ball on the line.
    const delta=Math.min(m.extrapolate,dt);
    m.extrapolate-=delta;
    b.x=clamp(b.x+b.vx*delta,0,W);b.y=clamp(b.y+b.vy*delta,R,H-R);
  }
  // Table art is drawn at its native pixel resolution. Only the rods,
  // figures, ball, score beads and selection marker move each frame.
  const ink='#202032',pearl='#fff9d8',brass='#f9c155';
  const jerseys=[['#831e32','#d33136','#ff6f52'],['#091731','#182e63','#4571ae']];
  const note='Joey and Chan over here · Oct 23 2003';
  function pencil(a){
    // One pencil stroke at a time, including the long tail on the y.
    const pen={
      J:'2070 5056381807',o:'543314061728465443',e:'056453231407284766',
      y:'0415284653 6457291a0a',a:'532305173844 536758',n:'0307 15435368',
      d:'70672807142354',C:'70602004172857',h:'2007 15335348',
      v:'03172863',r:'1307 15143353',O:'501004173857706040',c:'5313072857',
      t:'31460828 0353','2':'012050610757','3':'00603254672807',
      '0':'3010041738577040','·':'1424'
    };
    let x=44;
    const paths=Array.from(note,ch=>pen[ch]?.split(' '));
    paths.forEach((strokes,i)=>{
      const y=32+round(Math.sin(i*.59));
      if(strokes)for(const points of strokes){
        let prev;
        for(let p=0;p<points.length;p+=2){
          const v=parseInt(points[p+1],16),u=Number(points[p]);
          const next=[x+u*.79-v*.09,y+v];
          if(prev)a.line(...prev,...next,'#4b4951bc');
          prev=next;
        }
      }
      x+=strokes?7:4;
    });
    a.line(46,43,94,42,'#48434e67');a.line(94,42,106,43,'#48434e67');
  }
  function table(){
    const c=Object.assign(document.createElement('canvas'),{width:324,height:228});
    const a=FarmPlacesArt.kit(c),{box,r,line,e}=a;
    // Ash frame and pale laminate, mitered corners and screw slots.
    a.plank(0,0,324,228,['#3f2731','#5d3932','#774432']);
    box(4,26,316,181,'#766b64',ink,'#cabbb1');
    box(4,22,316,181,'#aaa8a0',ink,pearl);
    box(7,24,310,176,'#d5d4c7','#7a7478','#fefdea');
    r(9,25,306,2,'#eeeede');r(8,44,308,1,'#aba8a1');
    for(const x of [13,311])for(const y of [30,195]){
      e(x,y,3,3,'#fcf2d7');e(x,y-1,3,3,'#74737c');r(x-2,y-1,5,1,ink);
    }
    pencil(a);
    box(X-3,Y-3,W+6,H+6,'#193733','#59505a','#f4eed7');
    const chalk='#d9e9c6';
    for(let x=0;x<8;x++)r(X+34*x,Y,34,H,x%2?'#3a885b':'#398359');
    for(let i=0;i<1150;i++)r(X+FarmArt.noise(i,54)%W,Y+FarmArt.noise(81,i)%H,1,1,i%2?'#d5f38917':'#09223514');
    const mid=X+W/2,cy=Y+H/2;
    for(let i=0;i<180;i++){
      const rad=i*Math.PI/90;
      r(mid+Math.cos(rad)*25,cy+Math.sin(rad)*25,1,1,chalk);
    }
    r(mid,Y+3,1,H-6,chalk);e(mid,cy,2,2,chalk);
    for(const y of [Y+3,Y+H-4])r(X+3,y,W-6,1,chalk);
    for(const [x,sign] of [[X,1],[X+W,-1]]){
      const left=(n)=>sign===1?x:x-n;
      r(x+3*sign,Y+3,1,H-6,chalk);
      for(const [w,h] of [[40,46],[13,32]]){
        r(x+sign*w,cy-h,1,h*2,chalk);
        for(const y of [cy-h,cy+h])r(left(w)+sign*3,y,w-3,1,chalk);
      }
      e(x+29*sign,cy,2,2,chalk);
      for(const [y,dy] of [[Y,1],[Y+H,-1]])for(let i=0;i<16;i++){
        const t=i*Math.PI/30;
        r(x+sign*(3+Math.cos(t)*9),y+dy*(3+Math.sin(t)*9),1,1,chalk);
      }
      const net=x+(sign===1?-14:0);
      box(net,cy-goal-2,14,2*goal+4,'#182734',ink);
      for(let y=cy-goal+3;y<cy+goal;y+=5)r(net+1,y,12,1,'#475a61');
      for(let u=net+3;u<net+14;u+=5)r(u,cy-goal,1,2*goal,'#475a61');
      for(const y of [cy-goal,cy+goal])box(net-1,y-2,17,4,pearl,ink);
    }
    r(X,Y,W,5,'#16232c2e');r(X,Y,4,H,'#16232c2e');
    for(let i=0;i<8;i++)for(const y of [Y-4,Y+H-1]){
      const x=X+17+34*i;
      box(x-5,y,11,6,'#706d71',ink,'#c6cbd0');
    }
    return c;
  }
  function paint(m){
    const {art:a,ctx:d,state:s}=m,{r,e,box,line}=a;
    d.drawImage(m.board,0,0);
    for(const rod of s.rods){
      const {side,dir}=rod,x=X+rod.x,palette=jerseys[side],grip=side?3:201;
      const selected=rod===m.selected;
      // Slide the grip a little with each move. The actual travel is shown
      // by the row of players, including the washers at the rail.
      const at=grip+round(rod.offset/rod.limit*3);
      r(x-2,Y,5,H,'#0f36294d');r(x+2,Y+1,3,H-3,'#1024304d');
      r(x-1,Y-2,3,H+4,'#454352');r(x-1,Y-2,2,H+4,'#9eaaac');
      r(x,Y-2,1,H+4,'#faf8e8');
      if(side)r(x-1,at+19,3,6,'#8b8585');else r(x-1,Y+4+H,3,at-196,'#8b8585');
      box(x-5,at,11,23,'#99512d',selected?brass:ink,'#ed9a4d');
      r(x-3,at+3,2,18,'#e79544');r(x+2,at+2,2,19,'#703a26');
      for(const y of [at+3,at+17])r(x-4,y,9,2,'#4d2c24');
      r(x-4,at+10,9,4,palette[1]);r(x-4,at+10,9,1,palette[2]);
      if(selected){
        const y=side?Y+5:Y+H-6;
        a.f([[x-5,y],[x+5,y],[x,y-dir*5]],brass);
        r(x-5,at+5,1,12,pearl);
      }
      for(const men of rod.men){
        const y=round(men+rod.offset+Y),u=round(swing(rod)),toe=x+u,head=x-round(u*.5);
        e(x+2,y+4,7,5,'#14352f80');
        if(selected)e(x,y,9,9,'#ffe77757');
        box(x-4,y-6,9,13,palette[0],ink,palette[2]);
        if(u)line(x-2,y-2,toe-2,y-2,palette[1],5);
        box(toe-2,y-3,5,7,palette[0],ink,palette[1]);
        box(x-5,y-4,11,9,palette[1],ink,palette[2]);
        r(x-4,y+3,9,1,palette[0]);r(x+dir*3,y-3,1,7,palette[2]);
        e(head,y,4,4,ink);e(head,y-1,3,3,palette[1]);
        r(head-2,y-3,3,1,palette[2]);r(head-2,y-2,1,2,pearl);
      }
    }
    const {x,y}=s.ball;
    e(X+x+1,Y+y+2,5,5,'#161d3280');e(X+x,Y+y,5,5,ink);e(X+x,Y+y,4,4,'#efc781');
    e(X+x,Y+y-1,4,3,'#fff9da');r(X+x-2,Y+y-3,3,2,'#fff');
    r(X+x+1,Y+y+1,2,2,'#eb9d45');
  }

  function select(m,r){
    m.selected=r;
    for(const b of m.root.querySelectorAll('[data-rod]'))
      b.setAttribute('aria-pressed',String(Number(b.dataset.rod)===m.state.rods.indexOf(r)));
  }
  function clear(m){
    m.drags.clear();m.press.clear();
  }
  function controls(m){
    const {root,canvas,state:s}=m,own=teams[m.side].map(i=>s.rods[i]).sort((a,b)=>a.x-b.x);
    const point=e=>{
      const rect=canvas.getBoundingClientRect();
      return {x:(e.clientX-rect.left)/rect.width*canvas.width-X,y:(e.clientY-rect.top)/rect.height*canvas.height-Y};
    };
    canvas.onpointerdown=e=>{
      if(s.winner||e.button!==0)return;
      const {x,y}=point(e);
      const rod=own.reduce((near,r)=>Math.abs(x-r.x)<Math.abs(x-near.x)?r:near);
      if(Array.from(m.drags.values()).some(t=>t.rod===rod))return;
      e.preventDefault();canvas.setPointerCapture(e.pointerId);
      select(m,rod);
      if(y>0&&y<H)rod.aim=aim(rod,y);
      m.drags.set(e.pointerId,{rod,y,start:rod.aim});
      canvas.focus({preventScroll:true});
    };
    canvas.onpointermove=e=>{
      const drag=m.drags.get(e.pointerId);
      if(!drag)return;
      const {rod,y,start}=drag;
      rod.aim=clamp(start+100*(point(e).y-y)/rod.limit,-100,100);
    };
    canvas.onpointerup=e=>{
      const drag=m.drags.get(e.pointerId);
      if(drag)strike(drag.rod);
      m.drags.delete(e.pointerId);
    };
    canvas.onlostpointercapture=canvas.onpointercancel=e=>m.drags.delete(e.pointerId);
    for(const b of root.querySelectorAll('[data-rod]')){
      b.onclick=()=>select(m,s.rods[Number(b.dataset.rod)]);
    }
    // A quick tap moves one notch. Keep holding for continuous motion.
    function nudge(key,sign){
      m.selected.aim=clamp(m.selected.aim+sign*20,-100,100);
      m.press.set(key,sign);
    }
    for(const b of root.querySelectorAll('[data-slide]')){
      const dir=Number(b.dataset.slide);
      b.onpointerdown=e=>{
        if(e.button!==0)return;
        b.setPointerCapture(e.pointerId);nudge(e.pointerId,dir);
      };
      b.onpointerup=b.onlostpointercapture=b.onpointercancel=e=>m.press.delete(e.pointerId);
      b.onclick=e=>{if(!e.detail)m.selected.aim=clamp(m.selected.aim+dir*20,-100,100);};
    }
    const kick=root.querySelector('[data-foos=kick]');
    kick.onpointerdown=e=>{if(!e.button)strike(m.selected);};
    kick.onclick=e=>{if(!e.detail)strike(m.selected);};
    function key(e){
      if(!root.isConnected||e.altKey||e.ctrlKey||e.metaKey||s.winner)return;
      const k=e.key.toLowerCase(),index=own.indexOf(m.selected);
      if(k===' '&&e.target.closest?.('button')&&e.target.matches('.close,[data-foos=exit]'))return;
      if(!['1','2','3','4','arrowleft','arrowright','arrowup','arrowdown','w','s',' '].includes(k))return;
      e.preventDefault();e.stopPropagation();
      if(e.type==='keyup'){m.press.delete(k);return;}
      if(e.repeat)return;
      if(k===' ')strike(m.selected);
      else if(k==='arrowleft'||k==='arrowright')select(m,own[(index+(k==='arrowleft'?3:1))%4]);
      else if(Number(k))select(m,own[Number(k)-1]);
      else nudge(k,k==='arrowup'||k==='w'?-1:1);
    }
    const signal=m.abort.signal;
    for(const type of ['keydown','keyup'])window.addEventListener(type,key,{capture:true,signal});
    window.addEventListener('blur',()=>clear(m),{signal});
    document.addEventListener('visibilitychange',()=>{clear(m);m.last=performance.now();},{signal});
    modal.addEventListener('close',()=>{if(!modal.open)leave(m);},{signal});
    root.querySelector('[data-foos=exit]').onclick=()=>leave(m);
    root.querySelector('[data-foos=again]').onclick=()=>open(m.options);
    select(m,s.rods[teams[m.side][2]]);
  }
  function status(m){
    const {state:s,root}=m;
    const mark=s.score.join('/')+'-'+(s.delay>0)+'-'+s.winner+'-'+(m.seen===0);
    if(m.mark===mark)return;
    m.mark=mark;
    for(let i=0;i<2;i++){
      root.querySelector('[data-goals="'+i+'"]').textContent=s.score[i];
      root.querySelector('[data-beads="'+i+'"]').style.setProperty('--points',s.score[i]);
    }
    const line=root.querySelector('[role=status]');
    if(s.winner){
      line.textContent=m.side+1===s.winner?'You win!':(s.winner===1?'Red':'Blue')+' wins!';
      root.querySelector('.foos-play').hidden=true;
      root.querySelector('.foos-end').hidden=false;
      root.querySelector('[data-foos=again]').hidden=m.mode!=='npc';
    }else if(m.mode==='guest'&&!m.seen)line.textContent='Waiting for the serve…';
    else if(s.delay>0&&s.scorer)line.textContent=(s.scorer===1?'Red':'Blue')+' scores!';
    else line.textContent='First to 5';
  }
  function frame(m,now){
    if(current!==m)return;
    if(!m.root.isConnected||!modal.open)return leave(m);
    const dt=clamp((now-m.last)/1000,0,.08),s=m.state;
    m.last=now;
    if(!s.winner){
      for(const dir of m.press.values())m.selected.aim=clamp(m.selected.aim+dir*dt*230,-100,100);
      if(m.mode==='guest')predict(m,dt);
      else{
        m.accum+=dt;
        while(m.accum>=step){simulate(s,m.mode==='npc');m.accum-=step;}
      }
    }
    if(m.mode!=='npc'&&now-m.lastSend>=(s.winner&&m.sentResult?500:84)){
      m.lastSend=now;send(m);m.sentResult=!!s.winner;
    }
    if(!m.finalDrawn){
      status(m);paint(m);
      m.finalDrawn=!!s.winner;
    }
    m.frame=requestAnimationFrame(t=>frame(m,t));
  }
  function close(){
    const m=current;
    if(!m)return;
    current=null;
    m.abort.abort();cancelAnimationFrame(m.frame);
    if(m.root.isConnected&&modal.open)closeModal();
  }
  function leave(m){
    if(current!==m)return;
    close();m.onExit();
  }
  function open(options={}){
    const {mode='npc',opponent='Computer',send=()=>{},onExit=()=>{}}=options;
    close();
    const side=mode==='guest'?1:0;
    const board=table();
    const labels=side?[opponent,'You']:['You',opponent];
    const score=i=>'<div class="foos-team"><span>'+esc(labels[i])+'</span><i data-beads="'+i+'"></i><b data-goals="'+i+'">0</b></div>';
    const rows=teams[side].map((i,j)=>'<button type="button" data-rod="'+i+'" aria-label="'+roles[j]+' rod">'+roles[j]+'</button>');
    if(side)rows.reverse();
    showModal('Foosball','foosball',
      '<section class="foos" data-side="'+side+'"><div class="foos-score">'+score(0)+'<strong role="status"></strong>'+score(1)+'</div>'+
      '<canvas width="'+board.width+'" height="'+board.height+'" tabindex="0" aria-label="Foosball table. Pencil on the rail reads '+note+'. Choose a rod with 1 to 4. Move with Up and Down. Space kicks."></canvas>'+
      '<div class="foos-play"><div class="foos-rods">'+rows.join('')+'</div>'+
      '<div class="foos-controls"><button type="button" data-slide="-1" aria-label="Move rod up">▲</button>'+
      '<button type="button" data-foos="kick">Kick '+(side?'←':'→')+'</button>'+
      '<button type="button" data-slide="1" aria-label="Move rod down">▼</button></div>'+
      '<p>Drag a '+(side?'blue':'red')+' rod. Lift to kick.</p></div>'+
      '<div class="foos-end" hidden><button type="button" data-foos="again">Play again</button>'+
      '<button type="button" data-foos="exit">Leave table</button></div></section>',()=>{});
    modal.scrollTop=0;
    const root=modal.querySelector('.foos'),canvas=root.querySelector('canvas');
    const m=current={root,canvas,board,ctx:canvas.getContext('2d'),art:FarmPlacesArt.kit(canvas),
      state:match(),mode,side,send,onExit,options,abort:new AbortController(),
      drags:new Map(),press:new Map(),sent:0,seen:0,kicks:[0,0,0,0],lastSend:-Infinity,
      accum:0,extrapolate:0,last:performance.now()};
    controls(m);canvas.focus({preventScroll:true});
    frame(m,m.last);
  }
  return {open,receive,close,active:()=>!!current};
})();
