/* A single possession at Roland Grise. A pass draws Stokes across the
   lane. Catch and shoot before he gets there, or swing it back across. */
'use strict';
window.FarmSixHoops=(()=>{
  const ink='#2b243a',gold='#ffd36b',cream='#fff0bc',red='#b13c36',rust='#824234',
    teal='#31757b',pine='#213f51',mint='#92ead1',white='#fffdeb',shade='#342b4c4a';
  const {round,sin,cos,PI}=Math;
  const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,v)=>a+(b-a)*v;
  const team=[['brian','Brian',26,75],['jason','Jason',88,98],['jarrod','Jarrod',150,75]];
  const mark=[[43,65],[103,76],[133,65]];
  const rim=[88,22],flight=.42,closeout=1.85,release=.15,swish=1.06;
  const hand=n=>[team[n][2]+(n===2?-8:8),team[n][3]-11];

  function court(){
    const canvas=Object.assign(document.createElement('canvas'),{width:176,height:108});
    const {r,e,f,line,box,text}=FarmPlacesArt.kit(canvas),noise=FarmArt.noise;
    r(0,0,176,33,'#ffcf89');r(0,0,176,9,'#f3a575');
    for(let i=0;i<45;i++){
      const x=i*4,y=15-noise(i,9)%9;
      e(x,y,7,4,'#cf7560');e(x,y+5,9,5,'#9d5050');
    }
    // Afternoon light on the chain link and the edge of the schoolyard.
    r(0,21,176,15,'#456653');r(0,26,176,6,'#839249');
    for(const x of [17,58,122,160]){
      r(x-2,2,5,27,rust);r(x-1,4,2,25,'#5f3538');r(x-2,7,1,21,'#e99750');
      for(const sign of [-1,1])line(x,19,x+sign*11,5,rust,2);
      for(let i=0;i<26;i++){
        const u=x+noise(i,x)%41-20,y=10-noise(x,i)%20;
        e(u,y,7,5,'#993f3b');e(u,y-2,6,4,i%3?'#d85f37':'#e9983f');
        e(u-1,y-4,4,2,i%2?'#ffb83c':gold);
      }
    }
    for(let x=-25;x<176;x+=6){
      line(x,29,x+16,13,'#3c39475e');line(x,13,x+16,29,'#fff5c846');
    }
    for(let x=1;x<176;x+=34){r(x,10,3,22,pine);r(x,11,1,20,'#aec3ad');}
    r(0,12,176,2,pine);r(0,12,176,1,'#d7c69b');
    for(const x of [5,138]){
      box(x,15,33,13,'#234958',ink,'#537479');text(x+16,19,x===5?'ROLAND':'GRISE',cream);
    }
    r(0,32,176,76,'#c77757');r(0,32,176,3,'#91474a');r(0,35,176,1,'#efad69');
    const quad=(x1,x2,y1,y2,c)=>f([[x1,y1],[176-x1,y1],[176-x2,y2],[x2,y2]],c);
    quad(21,-13,38,109,cream);quad(22,-11,39,109,'#d98660');
    // A free throw stripe and the faded blue paint inside the key.
    function arc(rx,ry,y,from,to,c){
      for(let i=from;i<=to;i++){
        const t=i*PI/160;
        r(88+rx*cos(t),y+ry*sin(t),1,1,c);
      }
    }
    arc(63,51,36,3,157,cream);
    quad(70,63,38,65,cream);quad(71,64,39,64,teal);
    for(const x of [65,108])for(let i=0;i<3;i++)r(x+(x<88?1:-1)*i,59-i*6,4,1,cream);
    arc(21,11,64,0,160,cream);
    for(let i=160;i<320;i+=20)arc(21,11,64,i,i+10,'#d4e3bb');
    for(let i=0;i<480;i++){
      const x=noise(i,12)%176,y=34+noise(i,13)%74;
      r(x,y,1+i%3,1,i%2?'#fff9d326':'#6337451e');
    }
    for(let i=0;i<38;i++){
      const edge=i%2?0:176,dx=i%2?1:-1;
      const x=edge+dx*(noise(i,22)%23),y=35+noise(i,53)%70;
      e(x,y,4,2,'#381f4211');
      if(i%3===0){r(x,y,3,1,rust);r(x+1,y-1,2,1,gold);}
    }
    // Backboard, pole and glass. The front lip of the rim is drawn over the shot.
    line(88,34,123,47,shade,3);r(84,19,9,16,ink);r(86,21,5,12,'#77909a');
    box(70,3,37,20,cream,ink,white);box(73,6,31,14,'#9ebbc1',rust);
    f([[74,7],[82,7],[75,16]],'#deebc6');
    box(80,11,17,10,'#ebd9a8',red);r(84,19,9,2,ink);
    return canvas;
  }

  function start({d,controls,button,fx,done,leave}){
    const backdrop=court(),{r,e,line}=FarmPlacesArt.kit(d.canvas);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let assist=reduced,closed=false,t=0,last=null,at=0,who=1,guard=mark[1],from=hand(1);
    let phase='hold',made=false,blocked=false,cover=1,called='';
    const age=()=>t-at;
    const open=()=>phase==='hold'&&cover<1;
    function row(){
      const div=document.createElement('div');div.className='six-row';controls.append(div);return div;
    }
    const message=document.createElement('p');
    message.setAttribute('role','status');controls.append(message);
    const actions=row(),tools=row();
    const left=button(actions,'',()=>pass(-1)),shoot=button(actions,'Shoot',shot),
      right=button(actions,'',()=>pass(1)),slow=button(tools,'',toggle),back=button(tools,'Back',()=>end(leave));
    shoot.dataset.hoop='shoot';slow.dataset.hoop='assist';back.dataset.hoop='back';
    function target(dir){
      return dir<0?(who===0?1:0):(who===2?1:2);
    }
    function refresh(){
      const name=team[who][1];
      let prompt;
      if(phase==='pass')prompt='To '+name+'…';
      else if(phase==='shoot')prompt=made?'In!':blocked?'Stokes got a hand on it.':'';
      else if(open())prompt=name+'’s open. Shoot!';
      else prompt=name+' is covered. Pass!';
      if(prompt!==called){called=prompt;message.textContent=prompt||' ';}
      for(const b of [left,right]){
        const [id,label]=team[target(b===left?-1:1)];
        b.textContent=label;b.dataset.hoop=id;
        b.setAttribute('aria-label','Pass to '+label);
        b.disabled=phase!=='hold';
      }
      shoot.disabled=phase!=='hold';shoot.classList.toggle('six-primary',open());
      slow.textContent=assist?'No timer ✓':'No timer';
      slow.setAttribute('aria-pressed',String(assist));slow.disabled=phase==='shoot';
    }
    function end(fn){if(!closed){closed=true;fn();}}
    function toggle(){if(!closed&&phase!=='shoot'){assist=!assist;refresh();}}
    function pass(dir){
      if(phase!=='hold'||closed)return;
      from=hand(who);who=target(dir);
      phase='pass';at=t;refresh();
    }
    function shot(){
      if(phase!=='hold'||closed)return;
      blocked=!open();phase='shoot';at=t;refresh();
    }
    function update(dt){
      const a=age();
      if(phase==='pass'&&a>=flight){
        // A rapid return pass can find Stokes still standing in that lane.
        phase='hold';cover=Math.abs(guard[0]-mark[who][0])<8?1:0;
        fx('step');refresh();
      }else if(phase==='shoot'){
        if(blocked&&a>=1.05){
          phase='hold';refresh();
        }else if(!blocked&&a>=swish&&!made){
          made=true;fx('find');refresh();
        }
        if(made&&a>=1.96)end(done);
      }else if(open()&&!assist){
        const next=clamp(cover+dt/closeout);
        guard=guard.map((n,i)=>mix(n,mark[who][i],(next-cover)/(1-cover)));
        cover=next;
        if(!open())refresh();
      }
    }

    // All coordinates are map pixels. The stock people are drawn in the
    // same transform as on the grounds, including the flight of the ball.
    function player(n,x,y,dir,pose,jump=0){
      e(x+4,y,9,2,shade);
      FarmSixArt.draw(d,n,x,y-jump,t,{look:'plain',face:dir,pose});
    }
    function ball(x,y){
      x=round(x);y=round(y);
      e(x,y,4,4,ink);e(x,y,3,3,'#ff952a');
      r(x-2,y+1,5,1,'#cb4b25');r(x-1,y+2,3,1,rust);
      const k=round(sin(t*11)*2);
      line(x-2,y-k,x+2,y+k,'#7f3324');line(x-k,y+2,x+k,y-2,'#7f3324');
      r(x-2,y-2,2,1,cream);
    }
    function playBall(a){
      let [x,y]=hand(who);
      if(phase==='pass'){
        const p=clamp(a/flight);
        x=mix(from[0],x,p);y=mix(from[1],y,p)-48*p*(1-p);
      }else if(phase==='hold'){
        y+=7*(1-Math.abs(sin(t*6)));
      }else{
        // The short gather lifts the ball from the hip. The following
        // parabolic flight finishes just inside the front edge of the rim.
        const h=clamp(a/release);y-=14*h;
        if(blocked){
          const p=clamp((a-release)/.85);
          x=mix(x,guard[0],sin(p*PI));y+=14*p-50*p*(1-p);
        }else if(a<=swish){
          const p=clamp((a-release)/(swish-release));
          x=mix(x,rim[0],p);y=mix(y,rim[1],p)-98*p*(1-p);
        }else{
          const p=a-swish;
          x+=rim[0]-x+(who===2?-15:15)*p;
          y=p<.45?22+20*p+59*p*p:43+10*(p-.45)-115*(p-.45)*(.9-p);
        }
      }
      ball(x,y);
    }
    function draw(ctx,now,play=true){
      if(closed)return;
      const dt=last===null||!play?0:Math.max(0,now-last);last=now;
      t+=dt;update(dt);
      if(closed)return;
      const a=age(),jump=phase==='shoot'?round(5*sin(PI*clamp(a/.52))):0;
      d.save();d.scale(2,2);d.drawImage(backdrop,0,0);
      if(!reduced)for(let i=0;i<6;i++){
        const x=(i*61+t*7)%176,y=(i*13+t*5)%40;
        r(x+3*sin(t+i),y,2,1,i%2?'#ffbe5c':'#fb8251');
      }
      const net=made?round(3*sin(PI*clamp((a-swish)/.28))):0;
      for(let k=-2;k<=2;k++)line(88+k*3,22,88+k*2,31+net,white);
      for(const y of [25,28+net])r(83,y,11,1,cream);
      e(88,22,8,3,red);e(88,22,6,2,'#a46344');
      const [gx,gy]=guard;
      player('stokes',gx,gy,open()?(gx>mark[who][0]?'left':'right'):'down',
        open()&&!assist?'walk':'idle',blocked?jump:0);
      for(const [i,[id,,x,y]] of team.entries()){
        if(i===who){
          e(x,y,13,4,ink);e(x,y,12,3,open()||made?mint:gold);e(x,y,10,2,rust);
          if(phase==='hold'){
            const top=y-36;
            for(let j=0;j<5;j++)r(x-4+j,top+j,9-2*j,1,ink);
            for(let j=0;j<3;j++)r(x-2+j,top+1+j,5-2*j,1,open()?mint:gold);
          }
        }
        player(id,x,y,i===1?'up':i===0?'right':'left',made?'win':'idle',i===who?jump:0);
      }
      playBall(a);
      if(!made||a<swish+.1){r(82,24,13,2,red);r(82,24,13,1,'#fa7735');}
      if(open()&&!assist){
        const x=team[who][2],y=team[who][3]+6;
        r(x-13,y,26,4,ink);r(x-12,y+1,round(24*(1-cover)),2,mint);
      }
      d.restore();
    }
    function input(key){
      if(closed)return false;
      if(key==='back')end(leave);
      else if(key==='ok'||key==='up')shot();
      else if(key==='left'||key==='right')pass(key==='left'?-1:1);
      else if(key==='down')toggle();
      else return false;
      return true;
    }
    refresh();
    return {draw,input,stop(){closed=true;}};
  }
  return {start};
})();
