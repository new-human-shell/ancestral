/* Stage lighting. The two witnesses need their spots. The red light
   triggers the ringer, so it has to stay off. */
'use strict';
window.FarmSixMixer=(()=>{
  const ink='#121827',panel='#324158',edge='#708aa2',black='#0d1521',steel='#a9c1c9',
    paper='#fff4cd',gold='#ffc669',red='#ff7666',mint='#8ef4be',ice='#87d7fa';
  const tracks=['Jason','Jarrod','Ringer'],colors=[gold,ice,red];
  const beat=.245,round=Math.round;
  const center=i=>68+108*i;

  function emblem({box,r,line,e},i,x,y){
    const c=colors[i];
    box(x-10,y-9,20,13,'#425765',ink,steel);
    r(x-4,y-12,8,3,ink);r(x-12,y-7,3,7,steel);r(x+9,y-7,3,7,steel);
    e(x,y,8,8,ink);e(x,y,6,6,c);e(x-2,y-2,2,2,paper);
  }

  function chassis(){
    const canvas=Object.assign(document.createElement('canvas'),{width:352,height:216});
    const art=FarmPlacesArt.kit(canvas),{r,box,line,e,text}=art;
    r(0,0,352,216,ink);
    for(const x of [1,341]){
      box(x,1,10,214,'#884737','#341d2c',gold);
      for(let i=0;i<14;i++)r(x+2+i*3%5,4+i*14,1,11,i%2?'#a75736':'#603636');
      for(const y of [12,203]){e(x+5,y,3,3,ink);e(x+5,y,2,2,steel);line(x+4,y+1,x+6,y-1,panel);}
    }
    box(11,1,330,214,'#1b293d',steel,panel);
    box(15,5,322,23,black,edge);
    for(let i=0;i<3;i++){
      const x=center(i);
      box(x-52,31,105,180,panel,ink,edge);
      for(let k=0;k<7;k++)r(x-47,36+k*2,7,1,ink);
      text(x-29,38,'0'+(i+1),colors[i],2);
      emblem(art,i,x+16,44);
      // The faders sit in a calibrated metal rail next to a peak meter.
      box(x-43,61,23,104,black,edge);
      for(let k=0;k<16;k++)r(x-39,66+6*k,15,4,k<2?'#562c39':k<6?'#544336':'#244449');
      box(x+8,65,9,96,black,edge);
      for(let k=0;k<=10;k++){
        const length=k%5===0?11:6;
        r(x+2-length,73+k*8,length,1,steel);
        r(x+23,73+k*8,length,1,steel);
      }
      text(x+40,70,'10',steel);text(x+39,110,'5',steel);text(x+39,150,'0',steel);
      // A strip of masking tape with a torn edge.
      r(x-45,188,90,17,'#ecd196');r(x-44,188,88,15,paper);
      for(let k=0;k<8;k++)r(x-46+k%2,188+2*k,2,1,panel);
      text(x,191,tracks[i].toUpperCase(),ink,2);
    }
    return canvas;
  }

  function start({d,controls,button,fx,done,leave}){
    const canvas=d.canvas,art=FarmPlacesArt.kit(canvas),base=chassis();
    const muted=[false,false,false],level=[0,0,0],amount=[.8,.8,1];
    const handles=[...amount],actions=[];
    let solo=-1,last=null,time=0,step=-1,cursor=0,closed=false,held=null,paused=false;
    const live=i=>solo<0?!muted[i]:solo===i;
    const ready=()=>solo<0&&!muted[0]&&!muted[1]&&muted[2];
    function row(){
      const div=document.createElement('div');div.className='six-row';controls.append(div);return div;
    }
    const channels=row(),audition=row(),footer=row();
    function make(parent,label,fn){
      const b=button(parent,label,fn);actions.push(b);return b;
    }
    const mute=tracks.map((_,i)=>{
      const b=make(channels,'',()=>setMuted(i,!muted[i]));
      b.style.flex='1 1 0';b.style.paddingInline='2px';b.dataset.mute=i+1;return b;
    });
    const solos=tracks.map((name,i)=>{
      const b=make(audition,'Test '+(i+1),()=>{
        if(closed)return;
        solo=solo===i?-1:i;listen();
      });
      b.setAttribute('aria-label','Test '+name);b.dataset.solo=i+1;return b;
    });
    const back=make(footer,'Back',()=>exit(leave));
    const finish=make(footer,'Lights set',()=>{if(ready())exit(done);});
    back.dataset.mixBack='';finish.dataset.mixDone='';
    function refresh(){
      tracks.forEach((name,i)=>{
        const action=muted[i]?'On':'Off';
        mute[i].textContent=action+' '+(i+1);
        mute[i].setAttribute('aria-label',action+' '+name);
        mute[i].setAttribute('aria-pressed',String(muted[i]));
        mute[i].classList.toggle('six-primary',muted[i]);
        solos[i].setAttribute('aria-pressed',String(solo===i));
        solos[i].classList.toggle('six-primary',solo===i);
      });
      finish.disabled=!ready();finish.classList.toggle('six-primary',ready());
    }
    function listen(){
      FarmSixSynth.stopJam();level.fill(0);refresh();
    }
    function setMuted(i,off){
      if(closed)return;
      muted[i]=off;solo=-1;listen();
    }
    function strike(i,effect,n,volume){
      if(!live(i))return;
      level[i]=volume;fx(effect,n);
    }
    function play(n){
      // Each lamp has a separate test cue, including the test tone on the phone.
      const i=n%12;
      if(i===0)strike(0,'step',0,.8);
      if(i===4)strike(1,'click',0,.85);
      if(i===8)strike(2,'receiver',0,1);
    }

    // The faders are two-position switches. Their full travel is usable
    // by touch. The buttons below the deck are an equivalent keyboard path.
    function point(evt){
      const bounds=canvas.getBoundingClientRect();
      return {x:(evt.clientX-bounds.left)*canvas.width/bounds.width-(canvas.sixLeft||0),y:(evt.clientY-bounds.top)*canvas.height/bounds.height-(canvas.height-216)/2};
    }
    function grab(evt){
      if(held||closed||paused||evt.button!==0)return;
      const {x,y}=point(evt),i=round((x-80)/108);
      if(i<0||i>2||Math.abs(x-center(i)-12)>34||y<58||y>170)return;
      held={i,id:evt.pointerId};
      canvas.setPointerCapture(evt.pointerId);move(evt);
    }
    function move(evt){
      if(held?.id===evt.pointerId)handles[held.i]=Math.min(1,Math.max(0,(153-point(evt).y)/80));
    }
    function drop(evt){
      if(held?.id!==evt.pointerId)return;
      const {i}=held;held=null;
      if(evt.type==='pointerup')setMuted(i,point(evt).y>118);
    }
    const listeners={pointerdown:grab,pointermove:move,pointerup:drop,lostpointercapture:drop,pointercancel:drop};
    for(const [type,fn] of Object.entries(listeners))canvas.addEventListener(type,fn);

    function draw(ctx,t,playing=true){
      if(closed)return;
      const dt=last===null?0:Math.max(0,Math.min(.2,t-last));last=t;
      if(!playing||document.hidden){
        if(!paused){FarmSixSynth.stopJam();level.fill(0);held=null;}
        paused=true;return;
      }
      paused=false;time+=dt;
      const n=Math.floor(time/beat);
      if(n!==step){step=n;play(n);}
      ctx.drawImage(base,0,0);
      const {r,box,text}=art;
      const label=solo>=0?'TEST   '+tracks[solo].toUpperCase():ready()?'RINGER OFF':'TURN OFF THE RINGER';
      text(157,12,label,ready()?mint:gold,2);
      for(let i=0;i<8;i++)r(277+i*7,13,5,7,n%8===i?gold:panel);
      for(let i=0;i<3;i++){
        const x=center(i),color=colors[i];
        const peak=round(level[i]*16);
        for(let k=0;k<peak;k++)r(x-39,156-6*k,15,4,k>=14?red:k>=10?gold:mint);
        level[i]=Math.max(0,level[i]-dt*(i===2?1.8:i===1?3:2));
        if(i!==held?.i)handles[i]+=((muted[i]?0:amount[i])-handles[i])*Math.min(1,dt*19);
        const y=153-round(80*handles[i]);
        r(x-4,y-5,36,19,ink);box(x-6,y-9,37,19,'#7a92a5',black,steel);
        r(x-5,y-7,35,5,'#d2e3dd');r(x-5,y-1,35,3,ink);r(x-4,y,33,1,color);
        r(x-4,y+5,33,1,edge);
        const status=solo===i?'TEST':!live(i)?'OFF':i===2&&peak>12?'RING':'ON';
        const light=status==='TEST'?gold:status==='OFF'?steel:status==='RING'?red:mint;
        box(x-43,168,87,17,black,ink);r(x-35,174,5,5,light);
        text(x+4,172,status,light,2);
      }
    }
    function input(key){
      if(closed)return false;
      if(key==='back')exit(leave);
      else if(key==='ok')actions[cursor].click();
      else if(['left','right','up','down'].includes(key)){
        const next=key==='up'?-3:key==='down'?3:key==='left'?-1:1;
        do{cursor=(cursor+next+actions.length)%actions.length;}while(actions[cursor].disabled);
        actions[cursor].focus({preventScroll:true});
      }else return false;
      return true;
    }
    function stop(){
      if(closed)return;
      closed=true;FarmSixSynth.stopJam();
      for(const [type,fn] of Object.entries(listeners))canvas.removeEventListener(type,fn);
      if(held&&canvas.hasPointerCapture(held.id))canvas.releasePointerCapture(held.id);
    }
    function exit(fn){if(!closed){stop();fn();}}
    refresh();
    return {draw,input,stop};
  }
  return {start};
})();
