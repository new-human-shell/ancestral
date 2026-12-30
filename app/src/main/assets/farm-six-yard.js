/* Three on three, with the ball moving one beat before the defense.
   A play only advances on input. No invisible dice or response timers. */
'use strict';
window.FarmSixYard=(()=>{
  const players=['jason','jarrod','brian'],names=['Jason','Jarrod','Bryan'];
  const rivals=['stokes','sarah','molly'];
  const ink='#161d35',chalk='#fff5d0',red='#902640',gold='#ffe188',blue='#95edfd',mint='#b0ffb5';
  const plays=[
    {title:'Kickoff',song:'court',fight:28,coach:'Get to the blue end zone. Red marks show where the other team will be.',
      // The cones on the sideline mark the only part of the row in bounds.
      length:16,gates:{5:[0,3],11:[4,6]},sweeps:[[3,0],[7,4],[10,6],[14,2]]},
    {title:'The short field',song:'school',fight:26,coach:'Run between each pair of cones. Pass across the field to slip past a blitz.',
      length:20,gates:{4:[4,6],9:[0,2],14:[5,6],18:[1,3]},sweeps:[[2,6],[6,3],[8,1],[11,2],[13,4],[17,5],[19,0]],wide:true},
    {title:'Two-hand touch',song:'oak',fight:27,coach:'Stokes is following the ball. Fake him out by throwing to the other side.',
      length:22,gates:{4:[1,2],8:[3,4],12:[5,6],16:[0,1],20:[3,4]},sweeps:[[2,0],[5,8],[7,4],[10,1],[13,4],[15,6],[19,9],[21,0]],wide:true,blitz:true},
    {title:'Last play',song:'court',coach:'All three of you have to touch the ball before you score.',
      length:25,gates:{3:[0,2],6:[4,6],10:[3,4],14:[0,1],17:[4,5],21:[1,2],24:[4,5]},
      sweeps:[[2,0],[5,3],[8,6],[11,9],[13,2],[16,0],[19,6],[22,1]],wide:true,blitz:true,relay:true}
  ];
  const labels=['Cut left','Run','Cut right','Wait','Pass left','Pass right','Sprint'];
  const initial=()=>({row:0,tick:0,who:0,col:3,mask:1});
  // Friends run the two outside routes. The nearest cuts behind the runner
  // when he reaches a sideline, so one passing option is always available.
  function lineup(q){
    const x=q.col;
    const lanes=[x,x<2?x+1:x-2,x>4?x-1:x+2];
    return lanes.map((_,i)=>lanes[(i+3-q.who)%3]);
  }
  const wrap=v=>6-Math.abs(6-v%12);
  function defense(play,row,beat){
    const pair=play.sweeps.find(([r])=>r===row);
    if(!pair)return [];
    const x=wrap(pair[1]+beat),other=x<3?x+1:x-1;
    return play.wide?[x,other]:[x];
  }
  function plan(p,q,k){
    const lane=lineup(q),who=k===4?(q.who+1)%3:k===5?(q.who+2)%3:q.who;
    let col=lane[who]+(k<3?k-1:0),steps=k===3?0:k===6?2:1;
    if(col<0||col>6)return 'Out of bounds.';
    const mask=q.mask|(1<<who),tick=(q.tick+1)%12;
    for(let i=steps?1:0;i<=steps;i++){
      const row=Math.min(p.length,q.row+i),g=p.gates[row];
      if(g&&(col<g[0]||col>g[1]))return 'Stay between the cones.';
      if(defense(p,row,q.tick+1).includes(col))return 'Tagged! Try another lane.';
      if(p.blitz&&i>0&&row%4===2&&col===q.col)return 'Stokes is coming. Cut or pass.';
      if(row===p.length){
        if(p.relay&&mask!==7)return 'Give everybody a turn first.';
        break;
      }
    }
    return {col,who,row:Math.min(q.row+steps,p.length),mask,tick};
  }
  // Search only on request. A blocked run can be taken back without
  // restarting the drive. Every earlier handoff is preserved.
  function route(p,q){
    const todo=[[q,null]],seen=new Set();
    for(let j=0;j<todo.length;j++){
      const [s,first]=todo[j];
      const hash=[s.col,s.row,s.tick,p.relay?s.mask:0,s.who].join('/');
      if(seen.has(hash))continue;
      seen.add(hash);
      for(const i of [6,1,4,5,0,2,3]){
        const next=plan(p,s,i);
        if(typeof next==='string')continue;
        if(next.row===p.length)return first??i;
        todo.push([next,first??i]);
      }
    }
    return -1;
  }
  function start({d,controls,button,fx,score,state:s,save,fight,done,leave}){
    s.round??=0;s.history??=[];s.q??=initial();s.tags??=0;
    let p,stopped=false,time=0,origin=null,startAt=0,clock=0,flight=false,menu,advice,focus;
    const a=FarmPlacesArt.kit(d.canvas),{r,e,box,line,f,text}=a;
    const phase=()=>s.q.row===p.length?'goal':s.ready?'play':'setup';
    const row=()=>{const div=document.createElement('div');div.className='six-row';controls.append(div);return div;};
    function cmd(host,id,label,fn,primary=false){
      const b=button(host,label,()=>{if(!stopped&&!flight)fn();},primary?'six-primary':'');
      b.dataset.yard=id;if(primary)focus=b;return b;
    }
    function banner(msg){
      advice=document.createElement('p');advice.setAttribute('role','status');
      advice.textContent=msg;controls.append(advice);
    }
    function stop(){stopped=true;delete controls.dataset.yardBusy;}
    function back(){stop();save();leave();}
    function reset(){
      controls.replaceChildren();controls.scrollTop=0;menu=[];focus=null;
      delete controls.dataset.yardBusy;
    }
    function ready(){
      p=plays[s.round];score.cue(p.song);
      reset();
      if(phase()==='goal')return goal();
      if(s.ready)return render();
      banner(p.coach);
      const buttons=row();
      cmd(buttons,'start',p.title,()=>{s.ready=true;save();render();},true).dataset.yardNext='';
      cmd(buttons,'back','Back',back);
    }
    function goal(){
      reset();
      const next=()=>{
        if(s.round===plays.length-1){s.bonus=s.tags===0;stop();done();return;}
        s.round++;s.q=initial();s.ready=false;s.history=[];save();ready();
      };
      const pass=!!p.fight;
      banner(['Stokes   “That was out.”  /  Sarah   “Ask a teacher.”','Molly   “Hey. No getting help from the teachers.”','Bryan   “Tie game. Last one wins.”',
        'Stokes   “You still can’t pick both of ’em.”'][s.round]);
      cmd(row(),'score',pass?FarmSixBattle.name(p.fight):'Meet Bryan by the tree',()=>{
        if(pass)fight(p.fight,next);else next();
      },true).dataset.yardNext='';
    }
    function hint(){
      const i=route(p,s.q);
      const b=i<0?controls.querySelector('[data-yard="undo"]'):menu[i];
      if(!b)return;
      for(const k of menu)k.classList.remove('six-primary');
      focus=b;b.classList.add('six-primary');b.dataset.yardNext='';
      advice.textContent=i<0?'Take that play back.':(i===3?'Let them run past.':b.textContent+' is open.');
    }
    function undo(){
      if(!s.history.length)return;
      s.q=s.history.pop();origin=null;save();render();
    }
    function run(k){
      const q=plan(p,s.q,k);
      if(typeof q==='string'){
        s.tags++;fx('click');advice.textContent=q;
        return;
      }
      origin=s.q;s.history.push(s.q);s.q=q;save();
      flight=true;startAt=clock;controls.dataset.yardBusy='';
      fx(k===4||k===5?'note':'step',k===4?62:57);
    }
    function render(){
      reset();
      if(phase()==='goal')return goal();
      const q=s.q;
      const need=p.relay&&q.mask!==7?'  ·  Need '+names.filter((v,i)=>!(q.mask&(1<<i))).join(' & '):'';
      banner(names[q.who]+'    ·    '+(p.length-q.row)+' to go'+need);
      const top=row(),pass=row(),nav=row();
      for(let i=0;i<7;i++){
        const j=(q.who+(i===4?1:2))%3;
        const v=i===4||i===5?'To '+names[j]:labels[i];
        menu[i]=cmd(i<3?top:i===3?nav:pass,String(i),v,()=>run(i));
      }
      const u=cmd(nav,'undo','Undo',undo);u.disabled=!s.history.length;
      cmd(nav,'hint','Hint',hint);cmd(nav,'back','Back',back);focus=menu[1];
    }
    function draw(ctx,t,play){
      if(stopped)return;
      if(time&&play)clock+=Math.max(0,t-time);
      time=t;
      const q=s.q,k=flight?Math.min(1,(clock-startAt)/.36):1,last=flight?origin:q;
      const pad=(d.canvas.height-216)/2;
      const x=u=>u*44+44,y=v=>Math.round(149+pad*.28-(v-last.row-k*(q.row-last.row))*47);
      const mid=(u,v)=>Math.round(u+(v-u)*k);
      d.save();
      r(0,-pad,352,216+pad*2,'#1a4050');
      const min=Math.floor(q.row-7),max=Math.ceil(q.row+9);
      function shade(v){return p.wide?(v%2?'#397960':'#3f8463'):(v%2?'#478454':'#55915c');}
      for(let v=min;v<=max;v++){
        const h=y(v)-35;
        const zone=v>=p.length||v<0;
        r(11,h,330,47,v<0?'#8a4142':zone?'#1a6386':shade(v));
        r(11,h,2,47,chalk);r(339,h,2,47,chalk);
        for(let j=0;j<26;j++){
          const n=FarmArt.noise(v+15,j);
          r(16+n%313,h+((n>>4)&31),n%4+1,2,'#ffeab62b');
        }
        if(v%4===0||v===p.length){
          r(12,h+46,329,2,'#faefcb88');
          for(let j=0;j<7;j++)r(x(j)-1,h+43,2,7,'#faefcb88');
        }
        if(!zone){
          for(let j=0;j<7;j++){r(x(j),h+20,1,6,'#fffcea8e');}
          if(!(v%2))text(329,h+12,String(p.length-v),chalk);
        }
        if(v===p.length)text(176,h+14,'ROLAND GRISE',chalk,2);
        const gate=p.gates[v];
        if(gate){
          for(let j=0;j<7;j++){
            const u=x(j);
            if(j>=gate[0]&&j<=gate[1]){
              r(u-21,h+36,43,3,gold);continue;
            }
            r(u-21,h+1,43,44,'#39294b6b');
            box(u-11,h+29,23,5,red,ink);
            f([[u-8,h+28],[u,h+9],[u+8,h+28]],'#ff9151');
            r(u-4,h+20,9,3,chalk);
          }
        }
      }
      function sprite(id,u,v,face,pose){
        e(u,v,17,5,'#10263468');
        d.save();d.translate(u,v);d.scale(2,2);
        FarmSixArt.draw(d,id,0,0,clock,{face,pose});d.restore();
      }
      const before=lineup(last),after=lineup(q),inkBlue='#113246';
      const layers=[];
      for(const [j,[v,phase]] of p.sweeps.entries()){
        const u=mid(x(wrap(phase+last.tick)),x(wrap(phase+last.tick+1)));
        if(v<min||v>max)continue;
        const z=y(v);
        if(!flight){
          for(const dest of defense(p,v,q.tick+1)){
            const g=x(dest);
            box(g-19,z-33,39,43,'#b32040a8',red,'#f99682');
            line(g-8,z-22,g+8,z-6,chalk,2);line(g+8,z-22,g-8,z-6,chalk,2);
          }
        }
        layers.push([z,()=>sprite(rivals[j%3],u,z,'down',flight?'walk':'idle')]);
      }
      if(!flight&&p.blitz&&q.row%4===1){
        box(x(q.col)-19,y(q.row+1)-32,39,43,'#b32040af',red);
        text(x(q.col),y(q.row+1)-22,'!',chalk,2);
      }
      for(let j=0;j<3;j++){
        const u=mid(x(before[j]),x(after[j])),v=y(q.row)+Math.round((q.row-last.row)*(1-k)*47)+(q.who===j?0:22);
        layers.push([v,()=>{
          sprite(players[j],u,v,'up',flight?'walk':'idle');
          const name=names[j].toUpperCase();
          const w=name.length*6+8;
          box(u-w/2,v+4,w,12,inkBlue,ink,q.who===j?gold:blue);text(u,v+6,name,q.who===j?gold:chalk);
        }]);
      }
      for(const [,fn] of layers.sort(([a],[b])=>a-b))fn();
      const ballX=mid(x(last.col),x(q.col))+11,ballY=Math.round(128+pad*.28-35*Math.sin(k*Math.PI));
      e(ballX,ballY,10,6,ink);e(ballX,ballY,8,5,'#ab4b2b');r(ballX-3,ballY-2,7,2,chalk);
      const hud=2-pad,low=215+pad;
      box(4,hud,164,22,inkBlue,ink,gold);text(86,hud+6,'P.E.   '+(s.round+1)+' / '+plays.length+'    '+(p.length-q.row)+' YD',gold);
      box(182,hud,166,22,inkBlue,ink,blue);text(265,hud+6,'NEXT    '+(p.blitz&&q.row%4===1?'BLITZ':'RED SQUARES'),chalk);
      if(pad>36){
        box(27,low-30,298,25,inkBlue,ink,blue);
        for(let i=0;i<3;i++)text(78+i*98,low-22,names[i].toUpperCase()+((q.mask&(1<<i))?' +':''),(q.mask&(1<<i))?mint:chalk);
      }
      d.restore();
      if(flight&&k===1){
        flight=false;
        if(q.row===p.length)fx('find');
        render();
      }
    }
    function input(key){
      if(key==='back')back();
      else if(key==='ok')focus?.click();
      else if(menu.length)menu[({left:0,up:1,right:2,down:3})[key]]?.click();
      return true;
    }
    function tap(u,v){
      if(phase()!=='play'){focus?.click();return;}
      const i=Math.round((u-44)/44),lanes=lineup(s.q),dist=i-s.q.col;
      if(Math.abs(dist)<2)menu[1+dist]?.click();
      else if(lanes.includes(i))menu[lanes.indexOf(i)===(s.q.who+1)%3?4:5]?.click();
    }
    ready();
    return {draw,input,stop,tap};
  }
  return {start};
})();
