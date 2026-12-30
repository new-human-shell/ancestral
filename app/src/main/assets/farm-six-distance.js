/* Fold the hall along its centerline. An unpaired step moves the floor
   under both friends. Paired footsteps rewind the calendar instead. */
'use strict';
window.FarmSixDistance=(()=>{
  const {round,sin,cos,min,max,PI}=Math;
  const ink='#17142c',slate='#34344f',rim='#77789a',steel='#b4bdd4',gold='#ffce70',
    bronze='#b56d44',wine='#752645',pearl='#fff4d3',mint='#75ffde',rose='#ff978d';
  const dates=['MAY','JUN','JUL','AUG','SEP','OCT','NOV'];
  const ease=n=>{const x=min(1,max(0,n));return x*x*(3-2*x);};
  const windowSeconds=1.8;
  // Each half slides outward to reveal the next arch and its runner.
  function corridor(){
    const canvas=Object.assign(document.createElement('canvas'),{width:176,height:108});
    const {r,box,line,e,f}=FarmPlacesArt.kit(canvas);
    r(0,0,176,108,ink);
    for(let y=0;y<5;y++)for(let x=-1;x<8;x++)
      box(x*25+y%2*12,y*13,26,14,slate,ink,'#4b4a65');
    for(let x=21;x<176;x+=43){
      for(const [n,c] of [[0,ink],[1,bronze],[2,rim],[4,ink],[5,'#253a65']]){
        e(x,28,19-n,21-n,c);r(x-19+n,28,38-2*n,34,c);
      }
      for(let j=0;j<13;j++)r(x+j*7%25-12,20+j*17%29,1,1,j%3?'#8399c1':pearl);
      for(let j=0;j<4;j++)r(x-14,39+5*j,28,5,['#434c7b','#6d6190','#966989','#d89081'][j]);
      for(const sign of [-1,1]){
        line(x,26,x+sign*11,18,steel);
        r(x+sign*7-1,17,2,45,ink);r(x+sign*7,17,1,45,rim);
        r(x+sign*19-2,28,5,34,slate);r(x+sign*19-2,28,1,34,rim);
        box(x+sign*19-3,26,7,5,rim,ink,gold);
      }
      r(x-1,13,2,49,ink);r(x,13,1,49,rim);r(x-14,38,29,2,ink);
      box(x-20,58,41,5,slate,ink,rim);
    }
    for(let i=0;i<3;i++)for(let x=-1;x<9;x++)
      box(x*22+11*(i%2),63+i*15,23,16,'#393851',ink,'#555572');
    box(-2,70,180,22,wine,ink,bronze);r(0,73,176,1,gold);r(0,88,176,1,gold);
    for(let x=7;x<176;x+=15){
      f([[x,76],[x+6,81],[x,85],[x-6,81]],'#a34452');
      e(x,81,2,2,wine);r(x,81,1,1,bronze);
      for(const y of [71,90])r(x-2,y,5,1,gold);
    }
    return canvas;
  }
  function calendar(a,months,motion){
    const {r,box,e,text,line}=a;
    const date=round(months);
    box(47,2,82,18,ink,bronze,gold);
    text(88,6,dates[date]+' 2005',date?gold:mint,2);
    for(const [rad,col] of [[16,ink],[15,bronze],[14,gold],[13,slate],[11,ink]])e(88,35,rad,rad,col);
    for(let i=0;i<12;i++){
      const z=i*PI/6;
      r(88+round(11*sin(z)),35-round(11*cos(z)),1,1,i%3?steel:gold);
    }
    const angle=(months+14/60)*2*PI;
    line(88,35,88+round(7*cos(angle/12)),35+round(7*sin(angle/12)),gold,2);
    line(88,35,88+round(10*sin(angle)),35-round(10*cos(angle)),pearl);
    e(88,35,2,2,bronze);r(88,35,1,1,pearl);
    if(motion>0&&motion<1){
      for(let i=0;i<8;i++){
        const q=(motion-i*.05)/.65;
        if(q<0||q>1)continue;
        const x=88+(i%2?1:-1)*round(q*69),y=35+round(17*q-18*sin(q*PI));
        r(x-3,y,6,6,pearl);r(x-3,y,6,1,wine);r(x-1,y+2,2,2,bronze);
      }
    }
  }
  function start({d,controls,button,fx,done,leave}){
    const a=FarmPlacesArt.kit(d.canvas),wall=corridor();
    const {r,e,box,text}=a;
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let stopped=false,phase,lead,clock=0,previous=null,at=0,strides=0,assist=!!reduced;
    let buttons=[],cursor=0,leadDistance=0;
    function stop(){stopped=true;}
    function exit(cb){if(!stopped){stop();cb();}}
    function menu(state,message,choices){
      phase=state;at=clock;buttons=[];cursor=0;
      controls.replaceChildren();
      const prompt=document.createElement('p');prompt.setAttribute('role','status');
      prompt.textContent=message;controls.append(prompt);
      const row=()=>{const el=document.createElement('div');el.className='six-row';controls.append(el);return el;};
      const main=row(),other=choices.length>1?row():main;
      for(const [name,title,go] of [...choices,['back','Back',()=>exit(leave)]]){
        const active=go&&name!=='back'&&name!=='together';
        const b=button(name==='back'||name==='together'?other:main,title,go||(()=>{}),
          active?'six-primary':'');
        b.disabled=!go;b.setAttribute('data-distance-'+name,'');
        if(go)buttons.push(b);
      }
    }
    function first(){
      fx('step');menu('split','Six months in one step.',[['moving','Take a step',null]]);
    }
    function move(id){
      if(phase==='waiting'&&lead!==id)return pair();
      if(phase!=='ready')return;
      lead=id;fx('step');
      choose('waiting',id==='jason'?'Now Jarrod.':'Now Jason.');
    }
    function pair(){
      if(phase!=='ready'&&phase!=='waiting')return;
      fx('step');fx('note',[55,59,62][strides]);
      leadDistance=phase==='waiting'?7*ease((clock-at)/.34):0;
      choose('pair','');
    }
    function choose(state,note){
      const busy=state==='pair'||state==='slip';
      const action=id=>busy||lead===id?null:()=>move(id);
      const choices=[['jason','Jason →',action('jason')],['jarrod','← Jarrod',action('jarrod')]];
      if(assist)choices.push(['together','Step together',busy?null:pair]);
      menu(state,note,choices);
    }
    function ready(){
      lead=null;
      choose('ready',strides===0?'Tap both names, one right after the other.':
        strides===1?'Two more steps.':'One more.');
    }
    function advance(){
      const age=clock-at;
      if(phase==='split'&&age>=1.65)ready();
      else if(phase==='waiting'&&age>=windowSeconds){
        assist=true;
        choose('slip','The floor moved again.');
      }else if(phase==='slip'&&age>=.85)ready();
      else if(phase==='pair'&&age>=1.05){
        lead=null;strides++;
        if(strides<3)ready();
        else{
          fx('find');
          menu('met','The clock’s stopped.',[['finish','Keep going',()=>exit(done)]]);
        }
      }
    }
    function draw(ctx,t,play=true){
      if(stopped)return;
      if(play&&previous!==null)clock+=max(0,t-previous);
      previous=play?t:null;
      if(play)advance();
      const age=clock-at,start=phase==='start',split=phase==='split',
        waiting=phase==='waiting',slip=phase==='slip',pairing=phase==='pair',met=phase==='met';
      const stretch=start?0:split?ease((age-.28)/1.2):1;
      const step=pairing?ease(age/.95):0;
      const motion=split?stretch:step,groups=strides+step;
      const slide=round(31*stretch-groups*10);
      const months=6*stretch-2*groups;
      const gap=35+31*stretch-19*groups;
      const push=slip?sin(min(1,age/.85)*PI)*6:0;
      ctx.save();ctx.scale(2,2);
      for(const side of [-1,1]){
        ctx.save();ctx.translate(88,0);ctx.scale(side,1);
        ctx.beginPath();ctx.rect(0,0,88,108);ctx.clip();
        ctx.drawImage(wall,slide+round(push)-45,0);ctx.restore();
      }
      // Three pairs of footholds light up as the hall gives back time.
      for(let n=1;n<=3;n++)for(const sign of [-1,1]){
        const x=88+sign*(66-19*n);
        for(const k of [0,1]){
          const color=groups>=n?mint:gold;
          box(x-2+4*k,81-4*k,3,5,color,ink);
        }
      }
      calendar(a,months,motion);
      for(const [id,sign] of [['jason',-1],['jarrod',1]]){
        const active=id===lead;
        let advance=0;
        if(split&&id==='jason')advance=8*ease(age/.31)*(1-stretch);
        if(active)advance=waiting?7*ease(age/.34):slip?7*(1-ease(age/.5)):leadDistance*(1-step);
        const x=round(88+sign*(gap+push-advance));
        const walking=(split&&id==='jason'&&age<.35)||(waiting&&active&&age<.34)||pairing||slip;
        const called=waiting&&!active;
        if(called){
          const v=43+round(sin(clock*7)*2);
          a.f([[x-4,v],[x+4,v],[x,v+5]],ink);a.f([[x-3,v],[x+3,v],[x,v+4]],mint);
        }
        ctx.save();
        if(id==='jarrod')ctx.globalAlpha=met?.22:.55+.12*sin(clock*7);
        FarmSixArt.draw(ctx,id,x,81,clock,{look:'plain',pose:walking?'walk':'idle',face:sign<0?'right':'left'});
        ctx.restore();
      }
      if(waiting){
        box(45,94,86,8,ink,bronze);
        r(47,96,round(82*(1-age/windowSeconds)),4,mint);
      }else if(!met){
        for(let n=0;n<3;n++){
          e(73+15*n,98,4,4,ink);e(73+15*n,98,3,3,n<strides?mint:bronze);
          e(73+15*n,98,2,2,n<strides?pearl:slate);
        }
      }else{
        box(69,93,38,12,ink,bronze);text(88,97,'3 14 PM',mint);r(79,98,1,1,mint);r(79,100,1,1,mint);
      }
      ctx.restore();
    }
    function input(key){
      if(stopped)return false;
      if(key==='back')exit(leave);
      else if(key==='ok'){
        if(!['slip','pair','split'].includes(phase))buttons[cursor]?.click();
      }else if(key==='left'||key==='right')move(key==='left'?'jason':'jarrod');
      else if(key==='up'||key==='down'){
        cursor=(cursor+buttons.length+(key==='up'?-1:1))%buttons.length;
        buttons[cursor].focus({preventScroll:true});
      }else return false;
      return true;
    }
    menu('start','Walk over to Jarrod.',[['step','Take a step',first]]);
    return {draw,input,stop};
  }
  return {start};
})();
