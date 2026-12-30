/* A one-second shutter at Hoggard. The camera's lamp predicts the same
   crossing the shutter will see, even when a frame lands a little late. */
'use strict';
window.FarmSixPhoto=(()=>{
  const ink='#1c1a35',paper='#fff5d6',gold='#ffd876',mint='#8cfcd0',red='#fb866e';
  const {round,sin,abs}=Math;
  const walkers=[
    ['stokes','Nice one of Stokes.'],
    ['sarah','Sarah didn’t even slow down.'],
    ['molly','Molly’s going to want a copy.']
  ];
  // As one student clears the frame, the next enters from the other side.
  function traffic(t){
    const n=Math.floor((t+.6)/3.2),offset=round(64*(t-1-3.2*n));
    const [id,comment]=walkers[n%walkers.length];
    return {id,comment,x:88+(n%2?-offset:offset),face:n%2?'left':'right',clear:abs(offset)>31};
  }
  function scene(d,a,t,run,held){
    const {r,line,e,box,text}=a;
    d.save();d.translate(-316,-38);FarmSixPlaces.get(3).draw(d,t);d.restore();
    // Two weighted bunches of blue and gold balloons flank the school steps.
    for(const s of [-1,1]){
      const u=88+65*s;
      e(u+3,82,7,2,'#5224375e');
      for(const k of [-1,1,0]){
        const x=u+9*k+round(2*sin(t*2+k+s)),y=38-7*(1-abs(k))+round(2*sin(t+k));
        const c=k===0?gold:'#345192';
        line(x,y+7,u,81,'#594147');
        r(x-1,y+7,3,2,c);
        e(x,y,7,9,ink);e(x,y,6,8,c);
        e(x-2,y-3,3,3,k===0?'#ffe699':'#729de5');r(x-3,y-5,2,2,paper);
      }
      box(u-4,78,9,5,'#465487',ink,gold);
    }
    const p=traffic(t),shutter=run>=1,blocked=!held&&!p.clear;
    const crowd=held?0:Math.max(0,1-abs(88-p.x)/56);
    const spread=18+round(8*crowd);
    const actor=(id,x,y,face,pose='idle')=>FarmSixArt.draw(d,id,x,y,t,{
      face,pose,look:id==='jason'||id==='jarrod'?'plain':'high'});
    // Brian has to get from the timer to his spot between the other two.
    const progress=Math.min(1,run/.88);
    const x=round(139-51*progress);
    actor('jason',88-spread,80,blocked?'right':'down');
    actor('jarrod',88+spread,80,blocked?'left':'down');
    actor('brian',x,79+round(11*sin(progress*Math.PI)),
      progress===1?'down':'left',progress>0&&progress<1?'walk':'idle');
    if(!held)actor(p.id,p.x,86,blocked&&shutter?'down':p.face,blocked&&shutter?'idle':'walk');
    for(let i=0;i<15;i++){
      const x=round((17*i+t*8+3*sin(t+i))%176),y=round((i*37+t*13)%103);
      r(x,y,i%3?1:2,1,i%2?paper:'#ffad97');
    }
    if(shutter){
      // Freeze the exposure, including the accidental portraits.
      r(0,0,176,108,'#f5a86316');
      r(0,0,176,5,paper);r(0,5,5,88,paper);r(171,5,5,88,paper);r(0,93,176,15,paper);
      text(88,98,blocked?'OUTTAKE':'CLASS OF 2005',ink);
      return;
    }
    for(const sx of [-1,1])for(const sy of [-1,1]){
      const x=88+sx*81,y=54+sy*47;
      line(x,y,x-sx*10,y,ink,2);line(x,y,x,y-sy*10,ink,2);
      line(x,y,x-sx*10,y,paper);line(x,y,x,y-sy*10,paper);
    }
    box(64,90,49,13,ink,ink,'#50465a');
    if(run>0){
      for(let i=0;i<10;i++)r(69+i*4,94,3,5,i<run*10?gold:'#514e63');
    }else{
      const go=held||traffic(t+1).clear,light=go?mint:red;
      e(73,96,2,2,light);text(92,94,go?'GO':'WAIT',light);
    }
  }
  function start({d,controls,button,fx,leave,done}){
    const art=FarmPlacesArt.kit(d.canvas);
    let elapsed=0,previous=null,deadline=null,shot=null,stopped=false;
    let held=false,ready,snap,actions=[],cursor=0;
    function stop(){stopped=true;}
    function exit(callback){if(!stopped){stop();callback();}}
    function show(message,choices){
      controls.replaceChildren();
      const caption=document.createElement('p');caption.setAttribute('role','status');
      caption.textContent=message;controls.append(caption);
      const row=document.createElement('div');row.className='six-row';controls.append(row);
      cursor=0;actions=[];
      for(const [key,name,go] of [...choices,['back','Back',()=>exit(leave)]]){
        const b=button(row,name,go,actions.length?'':'six-primary');
        b.setAttribute('data-photo-'+key,'');actions.push(b);
      }
    }
    function lamp(){
      const clear=held||traffic(elapsed+1).clear;
      if(clear===ready)return;
      ready=clear;
      snap.dataset.clear=clear?'yes':'no';
      snap.setAttribute('aria-label',clear?'Go. Start timer':'Wait. Start timer');
    }
    function aim(){
      shot=deadline=ready=null;
      show('Tap on GO. Brian has one second to get in.',[['snap','Start timer',shoot]]);
      snap=actions[0];lamp();
    }
    function shoot(){
      if(stopped||shot||deadline!==null)return;
      deadline=elapsed+1;fx('click');
      // Keep Back in its own column so a second tap cannot cancel the shot.
      show(held?'Brian, hold ’em a sec.':'One second…',[['busy','Start timer',()=>{}]]);
      actions[0].disabled=true;
    }
    function expose(){
      shot=traffic(deadline);
      fx('click');
      if(held||shot.clear){
        show('All three of us.',[['keep','Keep photo',()=>exit(done)]]);
      }else{
        show(shot.comment,[['retry','Try again',aim],['help','Ask Brian',()=>{
          held=true;shot=deadline=null;shoot();
        }]]);
      }
    }
    function draw(ctx,t,play=true){
      if(stopped)return;
      if(play&&previous!==null&&!shot)elapsed+=Math.max(0,t-previous);
      previous=play?t:null;
      if(deadline!==null&&!shot&&elapsed>=deadline-1e-6)expose();
      if(deadline===null)lamp();
      const when=shot?deadline:elapsed;
      ctx.save();ctx.scale(2,2);
      scene(ctx,art,when,shot?1:deadline===null?0:Math.max(0,1+when-deadline),held);
      ctx.restore();
    }
    function input(key){
      if(stopped)return false;
      if(key==='back')exit(leave);
      else if(key==='ok'){
        if(deadline===null||shot)actions[cursor].click();
      }else if(['up','down','left','right'].includes(key)){
        cursor=(cursor+actions.length+(['up','left'].includes(key)?-1:1))%actions.length;
        actions[cursor].focus({preventScroll:true});
      }else return false;
      return true;
    }
    aim();return {draw,input,stop};
  }
  return {start};
})();
