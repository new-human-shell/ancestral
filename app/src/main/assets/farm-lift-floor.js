/* A model of the moving rail. Two hands on a single piece of wood.
   Tap an end to look at its turns. All legal moves are offered by name. */
'use strict';
window.FarmLiftFloor=(()=>{
  const G=()=>FarmLift,D=()=>FarmLiftLandings,M=()=>FarmLiftMoves,H=()=>FarmLiftRoom,A=()=>FarmLiftArt;
  const ink='#211d37',plum='#45253b',blue='#30609f',sky='#8ed6e4',sea='#347d75',
    pine='#194756',red='#be384b',rose='#f86c50',gold='#ffd466',cream='#fff1c5',
    mint='#abe8b9',jade='#369474',rust='#923c39',white='#ffffe4',wood='#be7351';
  const palette=[
    ['#9b6752','#714b48','#b7774d'],['#8e6b53','#5e4b4f','#c17751'],
    ['#48637a','#364368','#6f8598'],['#765777','#47395e','#a4566a'],
    ['#557375','#304d68','#969278'],['#646892','#414978','#7572ac'],
    ['#6c775b','#39535e','#907051'],['#955c56','#59405a','#b27054']
  ];
  const size=24,W=268;
  const top=29,ox=g=>(W-g.w*size)/2,tail=g=>top+size*g.h;
  const center=(g,i)=>[ox(g)+g.x(i)*size+12,top+g.y(i)*size+12];
  const slot=(g,x,y)=>{
    const u=Math.floor((x-ox(g))/size),v=Math.floor((y-top)/size);
    return u>=0&&v>=0&&u<g.w&&v<g.h?u+g.w*v:-1;
  };
  function spark(a,x,y,c=gold){
    a.r(x-4,y,9,1,c);a.r(x,y-4,1,9,c);a.r(x-1,y-1,3,3,white);
  }
  function arrow(a,x,y,d,c=cream){
    const dx=[0,1,0,-1][d],dy=[-1,0,1,0][d],r=a.r;
    for(let i=-3;i<=3;i++)r(x+(3-Math.abs(i))*dx+dy*i,y+(3-Math.abs(i))*dy+dx*i,2,2,c);
    r(x-4*dx,y-4*dy,2+3*Math.abs(dx),2+3*Math.abs(dy),c);
  }
  function wheel(a,x,y,c,focus){
    const {r,e}=a;
    e(x,y,8,8,ink);e(x,y-1,7,7,c);e(x,y-1,5,5,c===red?rose:blue);
    if(focus){e(x,y-1,6,6,gold);e(x,y-1,5,5,c);}
    a.text(x,y-3,c===red?'R':'B',white);
    r(x-4,y-6,3,1,c===red?cream:sky);r(x+4,y+2,1,2,plum);
  }
  function upright(a,redSpot,blueSpot,focus){
    const {r,e,box:b}=a;
    const horizontal=redSpot[1]===blueSpot[1],x=Math.min(redSpot[0],blueSpot[0]),y=Math.min(redSpot[1],blueSpot[1]);
    const rect=(u,v,w,h,c)=>horizontal?r(x+u,y+v,w,h,c):r(x+v,y+u,h,w,c);
    const box=(u,v,w,h,c,f,l)=>horizontal?b(x+u,y+v,w,h,c,f,l):b(x+v,y+u,h,w,c,f,l);
    rect(-10,-5,45,18,'#170f29a1');
    box(-9,-11,43,22,'#743849',ink,gold);rect(-7,-8,39,6,'#b86044');
    box(-5,-5,35,12,plum,ink,wood);
    for(let i=0;i<10;i++){
      rect(-2+i*3,-2,3,7,cream);rect(-2+i*3,4,3,1,'#ce9471');
      if(![2,6,9].includes(i))rect(i*3,-3,2,5,ink);
    }
    rect(7,-8,11,1,gold);
    wheel(a,...redSpot,red,focus===1);wheel(a,...blueSpot,blue,focus===2);
  }
  function ground(a,g,q,i,pal){
    const {r,e,box:b,line,text:t}=a,[x,y]=center(g,i),c=g.land[i],can=M().open(g,q,i);
    if(c==='#'){
      b(x-12,y-12,24,24,ink,'#17182d');b(x-11,y-11,22,18,plum,ink,'#956153');
      b(x-9,y-9,18,13,'#50344a','#36263f','#735064');
      r(x-8,y-7,2,2,wood);r(x+6,y-7,2,2,wood);r(x-9,y+8,16,1,'#8f4b47');
      return;
    }
    const alt=(g.x(i)+g.y(i))%2;
    b(x-12,y-12,24,24,pal[alt],ink,pal[2]);
    r(x-10,y-9,20,2,'#ffe2ae25');r(x-10,y+7,20,2,'#52283f42');
    r(x-9,y-8,1,1,'#ffe4a580');r(x+8,y-8,1,1,'#ffe4a580');
    if(c===':'||c==='~'){
      const glow=c===':'?gold:mint;
      if(!can){
        r(x-11,y-11,22,22,ink);r(x-8,y-8,16,16,'#292649');
        for(let j=0;j<3;j++)r(x-6+j*4,y-7,2,14,'#3c3659');
        r(x-6,y-8,12,2,glow);r(x-6,y+7,12,1,glow);
      }else{
        b(x-10,y-10,20,20,c===':'?'#aa714b':'#456f70',glow);r(x-8,y-2,16,1,glow);
      }
      t(x,y-3,c===':'?'I':'II',can?ink:glow);
    }else if(c==='G'){
      b(x-11,y-11,22,22,jade,cream,mint);
      if(g.red)wheel(a,x,y+1,i===g.goal[0]?red:blue,false);
      else{e(x,y,6,6,pine);r(x-3,y-1,7,2,mint);r(x,y-3,1,7,mint);}
    }else if(c==='*'){
      const on=!!(q.k&g.bits[i]);
      b(x-6,y+2,13,6,plum,ink);e(x,y-2,7,7,ink);e(x,y-2,6,6,on?gold:pine);
      if(on){e(x,y-2,4,4,cream);spark(a,x,y-2);}
      else{e(x,y-3,3,3,wood);r(x-1,y-4,3,4,cream);}
    }else if(c==='X'){
      if(can){r(x-9,y-8,4,16,jade);r(x+6,y-8,4,16,jade);return;}
      b(x-10,y-10,20,20,red,ink,rose);line(x-6,y-6,x+4,y+5,cream,3);line(x-6,y+5,x+4,y-6,cream,3);
    }else if(c==='+'){
      b(x-10,y-10,20,20,pine,ink,mint);e(x-3,y-3,5,5,gold);e(x-3,y-3,2,2,pine);
      line(x,y,x+5,y+5,gold,2);r(x+2,y+6,4,2,gold);
    }else if(c==='o'){
      e(x,y,10,10,ink);e(x,y,9,9,sky);e(x,y,7,7,pine);e(x,y,4,4,ink);r(x-3,y-6,4,1,white);
    }else if(c==='@'&&!M().hasPenny(g,q)){
      e(x,y+2,7,7,ink);e(x,y,7,7,'#f28b3d');e(x,y-1,5,5,gold);t(x,y-3,'1',rust);
      r(x-3,y-5,5,1,cream);
    }else if('012'.includes(c)){
      b(x-10,y-10,20,20,can?pine:red,ink,can?mint:rose);
      for(let j=-8;j<=5;j+=5){
        r(x+j,y-8,3,3,can?gold:cream);r(x+j+2,y+6,3,3,can?gold:cream);
      }
      t(x,y-3,String(Number(c)+1),cream);
      if(!can){r(x-6,y,13,1,cream);r(x-7,y-2,2,5,cream);}
    }
  }
  const rowH=26;

  // The rail is one piece. At a corner the moving end traces a
  // quarter-circle while the other wheel stays in the same socket.
  function carry(a,g,q,old,t){
    const A=center(g,old.a),B=center(g,old.b),C=center(g,q.a),D=center(g,q.b);
    const v=t*t*(3-2*t),bob=Math.round(Math.sin(v*Math.PI)*2);
    const blend=(u,w)=>[u[0]+(w[0]-u[0])*v,u[1]+(w[1]-u[1])*v-bob];
    if((old.a===q.a)===(old.b===q.b)){
      upright(a,blend(A,C),blend(B,D),0);return;
    }
    const held=old.a===q.a,p=held?A:B,from=held?B:A,to=held?D:C;
    const arc=v*Math.PI/2;
    const point=j=>p[j]+(from[j]-p[j])*Math.cos(arc)+(to[j]-p[j])*Math.sin(arc);
    const x=point(0),y=point(1),dx=(x-p[0])/size,dy=(y-p[1])/size;
    function band(left,high,w,h,c,offset=0){
      const xy=(u,z)=>[Math.round(p[0]+dx*u-dy*z),Math.round(p[1]+dy*u+dx*z)+offset];
      a.f([xy(left,high),xy(left+w,high),xy(left+w,high+h),xy(left,high+h)],c);
    }
    band(-9,-10,42,20,'#170f2988',5);band(-9,-10,42,20,ink);
    band(-8,-9,40,18,wood);band(-6,-7,36,14,plum);band(-4,-5,32,9,cream);
    for(let i=0;i<10;i++)if(![2,6,9].includes(i))band(-3+i*3,-5,2,5,ink);
    wheel(a,p[0],p[1],held?red:blue,false);wheel(a,x,y,held?blue:red,false);
  }
  function crossing(c,from,paint,duration=116){
    if(!from||G().quiet()||!c.isConnected)return;
    const a=FarmPlacesArt.kit(c);
    let at=null;
    const step=stamp=>{
      if(!c.isConnected||!c.closest('dialog')?.open)return;
      at??=stamp;
      const t=Math.min(1,(stamp-at)/duration);
      if(document.hidden||t>=1){paint(a);return;}
      paint(a,{from,t});
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function draw(a,i,q,focus=0,hands=false,hint='',show='',still=false,moving=null){
    const m=M(),g=D().board(i),f=D().floor(i),r=a.r,b=a.box,t=a.text;
    const y=tail(g),p=g.years&&q.y?palette[(f+3)%8]:palette[f];
    a.fade(0,y+34,[ink,plum,ink]);
    b(ox(g)-4,top-4,g.w*size+8,g.h*size+8,p[2],ink,gold);
    for(let j=0;j<g.size;j++)ground(a,g,q,j,p);
    for(let j=0;j<g.w;j++)t(ox(g)+j*size+12,18,String.fromCharCode(65+j),cream);
    for(let j=0;j<g.h;j++)t(ox(g)-8,top+j*size+10,String(1+j),cream);
    const marks=g.bells.filter(n=>q.k&g.bits[n]).length;
    b(3,2,262,15,pine,ink,sea);
    const phase=g.years?(q.y?'DOOR II':'DOOR I'):'LEVEL '+(f+1);
    t(27,7,phase,cream);
    if(g.pulse)t(99,7,'BEAT '+(q.t+1)+' NEXT '+((q.t+1)%3+1),gold);
    else t(96,7,i>=16?'SERVICE RAIL':i%2?'FAR SIDE':'NEAR SIDE',sky);
    t(172,7,g.bells.length?'LAMPS '+marks+'-'+g.bells.length:'ON THREE',cream);
    t(237,7,m.hasPenny(g,q)?'PENNY':'',gold);
    if(m.won(g,q))for(const n of g.goal)spark(a,...center(g,n));
    if(!still){
      const {safe,extra}=m.choices(g,q,hands?Infinity:0);
      const showMe=hands?extra:safe;
      for(const move of showMe){
        const match=hint===move.key;
        if(!move.click.length||!match&&(move.n<4?focus!==0:move.n<6?focus!==1:focus!==2))continue;
        for(const n of move.click){
          const [u,v]=center(g,n),facing=move.n<4?move.n:m.turn(g,q,move.n).d;
          const c=match?gold:hands?'#b498cd':focus===1?rose:focus===2?sky:mint;
          a.e(u+5,v+4,6,6,ink);arrow(a,u+5,v+3,facing,c);
          if(match){r(u-10,v-10,20,2,gold);r(u-10,v+9,20,2,gold);}
        }
      }
    }
    if(moving)carry(a,g,q,moving.from,moving.t);
    else upright(a,center(g,q.a),center(g,q.b),focus);
    for(const k of [q.a,q.b]){
      const [u,v]=center(g,k);
      if(g.land[k]==='+')spark(a,u,v-9,gold);
      if(g.land[k]==='o')r(u-4,v+9,9,2,sky);
    }
    if(still){
      b(34,y+5,200,rowH,sea,ink,mint);t(134,y+15,show||'ON THREE',cream);
      return;
    }
    const opts=['ROLL','RED','BLUE','KEY','WAIT'];
    for(let j=0;j<5;j++){
      const x=5+52*j,hot=j===focus||j===3&&hint==='8'||j===4&&hint==='9';
      const off=j===3&&!g.years||j===4&&!g.pulse;
      b(x,y+5,50,22,hot?gold:off?plum:[sea,red,blue,pine,pine][j],ink,off?plum:cream);
      t(x+25,y+13,off?'-':opts[j],hot?ink:cream);
    }
  }
  const place=(g,n)=>String.fromCharCode(65+g.x(n))+(g.y(n)+1);
  function inventory(g,q){
    const list=g.bells.filter(j=>!(q.k&g.bits[j])).map(j=>place(g,j));
    return ['Red '+place(g,q.a),'Blue '+place(g,q.b),
      (g.red?'Red to ':'To ')+place(g,g.goal[0])+' and '+place(g,g.goal[1]),
      g.years?'Door '+(q.y?'II':'I'):'',
      list.length?'Lamps '+list.join(', '):g.notes?'All lit':'',
      g.pulse?'Next beat '+((q.t+1)%3+1):''].filter(Boolean).join(' · ');
  }
  function description(g,q){
    const out=[inventory(g,q)];
    const word={'#':'wall',R:'floor',B:'floor',G:'green',X:'gate','*':'lamp',o:'socket','@':'penny','+':'key',':':'first floor','~':'second floor'};
    for(let y=0;y<g.h;y++){
      const cells=[];
      for(let x=0;x<g.w;x++){
        const n=x+g.w*y,k=g.land[n];if('.RB'.includes(k))continue;
        cells.push(place(g,n)+' '+(word[k]||'raised on beat '+(Number(k)+1)));
      }
      if(cells.length)out.push(cells.join(', '));
    }
    return out.join('. ');
  }
  function thing(g,q,j){
    const c=g.land[j],description={
      '#':'A solid piece of wall.',G:g.red?'Red goes on '+place(g,g.goal[0])+'. Blue goes on '+place(g,g.goal[1])+'.':'Set both ends down on the two green squares.',
      o:'A round socket. You can swing the other end over a blocked corner.',
      '+':'A brass key. Park either end here to change the year.',
      '*':q.k&g.bits[j]?'Already lit.':'Take a wheel across this lamp.',
      X:'A gate. Light all the lamps to draw back the bolt.',
      '@':M().hasPenny(g,q)?'You have the penny.':'A penny. Extra, if you want it.',
      ':':'Floor in the first year. An opening in the second.',
      '~':'Floor in the second year. An opening in the first.'
    };
    return place(g,j)+' · '+(description[c]||('012'.includes(c)?'This square comes up on beat '+(Number(c)+1)+'.':'There’s room here for a wheel.'));
  }

  const storage=(i,practice)=>(practice?'p':'s')+i;
  const save=(i,practice,job)=>G().patch('rolls',storage(i,practice),job);
  function load(i,practice){
    const g=D().board(i),m=M(),id=storage(i,practice),old=G().read().rolls?.[id];
    const supply=Math.max(old?.supply||0,G().offhand(D().floor(i)));
    const line=old?.line||'';
    return {supply,line:m.replay(g,line,supply)?line:''};
  }
  const art=(i,q,focus,hands=false,hint='',still=false)=>({
    width:W,height:tail(D().board(i))+33,label:description(D().board(i),q),
    paint:a=>draw(a,i,q,focus,hands,hint,'',still)
  });
  function open(i,practice=true,ui={}){
    const g=D().board(i),m=M(),f=D().floor(i),host=G(),job=load(i,practice);
    if(!practice&&!host.active(i))return host.resume();
    const {line,supply}=job,q=m.replay(g,line,supply),won=m.won(g,q),coin=m.hasPenny(g,q);
    const full=!!ui.full&&!coin;
    const complete=won&&!full;
    const {safe,extra}=m.choices(g,q,supply);
    const guiding=ui.guide&&!complete?m.guide(g,line,full,supply):null;
    const rewind=guiding?.back||0,hint=rewind||!guiding?'':guiding.path[0];
    const recommendation=safe.find(v=>v.key===hint);
    const hands=!!ui.hands&&!!extra.length&&!guiding&&!complete;
    const options=hands?extra:safe;
    let focus=ui.focus||0;
    if(recommendation)focus=recommendation.n<4||recommendation.n>=8?0:recommendation.n<6?1:2;
    const answer=rewind?'Go back '+rewind+' moves to the last open route.':
      recommendation?'Try · '+recommendation.title:!safe.length&&!complete?'No ordinary move here. Try a hand or go back one.':'';
    const helper=host.read().hand?.[f],caption=helper!==undefined?host.name(helper):'Orla';
    const back=()=>practice?host.rack(f):host.resume();
    const refresh=(values={})=>open(i,practice,{...ui,note:'',previous:null,...values});
    function reset(next,sound=true){
      if(sound)H().fx('wheel',next.length%7);
      save(i,practice,{supply,line:next});
      refresh({hands:false,focus:0,previous:Math.abs(next.length-line.length)===1?q:null});
    }
    function choose(move){
      if(!move||complete)return;
      if(line.length>=256)return refresh({note:'The paper is full. Lift a step, start over, or let Orla take it from here.'});
      if(move.next.k!==q.k)H().fx('bell',i%7);
      else if(move.n===8)H().fx('key',q.y?4:6);
      else H().fx(move.n===9?'tap':'wheel',(move.next.a+move.next.b)%8);
      reset(line+move.key,false);
    }
    const pad=host.read().gear?.[f],carried=pad!==undefined?FarmLiftPassengers.prop(f,pad).name:'';
    const hintText=hands?(carried?carried+' · ':'')+caption+' can lift a tight corner, hold a beat or turn a key from here.':
      !line.length?D().guidance[i]:focus?'Swing '+(focus===1?'red around blue.':'blue around red.'):
      'Roll both wheels, or turn one end around the other.';
    const enter=()=>host.reward(i,practice,job,q);
    const note=complete?'Both ends are down.'+(coin?' A penny ticks against the rail.':''):
      answer||ui.note||hintText;
    const root=host.page(g.title,art(i,q,focus,hands,hint),[
      note,inventory(g,q)
    ],[
      complete&&[practice?'Let the catch down':'Set it down',enter,'down'],
      complete&&!coin&&['Go back for the penny',()=>refresh({full:true,guide:true}),'penny'],
      ...(!complete?options.map(move=>[move.title,()=>choose(move),'do'+move.key]):[]),
      rewind>0&&['Back to the open route',()=>reset(line.slice(0,-rewind)),'undoAll'],
      line.length&&['Undo',()=>reset(line.slice(0,-1)),'undo'],
      !complete&&[ui.guide?'Put the hint away':'Next move',()=>refresh({guide:!ui.guide,hands:false}),'suggest'],
      !complete&&supply>q.used&&[hands?'Use the two handles':'Ask '+caption,()=>{
        if(!extra.length)return refresh({note:'Keep that hand for when you need it. All the open moves here are ordinary ones.'});
        refresh({hands:!hands,guide:false});
      },'hands',(supply-q.used)+' spare · show extra moves'],
      !complete&&!coin&&[full?'Just get to the other side':'Show a route via the penny',
        ()=>refresh({full:!full,guide:true,hands:false}),'via'],
      !complete&&['Let Orla take this turn',()=>showMe(i,practice,full),'show','Watch it travel or skip to the end'],
      ['How to move',()=>manual(()=>open(i,practice,ui)),'manual'],
      line.length&&['From the beginning',()=>reset(''),'reset'],
      ['Out to the landing',()=>host.visit(f),'doors'],
      [practice?'All the rails':'Set the handle down',back,'back'],host.close
    ],(practice?'Spare rail':'Landing '+(f+1))+' · '+line.length+' moves · '+(coin?'Penny in hand':'Extra penny at '+place(g,g.penny)),'castors',0);
    for(const button of root.querySelectorAll('.life-option')){
      const key=button.dataset.choice;
      if(/^do[0-9a-j]$/.test(key))button.classList.add('lf-move');
      if(recommendation&&key==='do'+hint||rewind&&key==='undoAll'){
        button.classList.add('lf-hint');button.setAttribute('aria-description','Suggested move');
      }
    }
    const c=root.querySelector('.life-pixel');
    crossing(c,ui.previous,(a,motion)=>draw(a,i,q,focus,hands,hint,'',false,motion));
    if(!complete){
      host.touch(root,(x,y)=>{
        if(y>=tail(g)+3){
          const k=Math.floor((x-5)/52);
          if(k>=0&&k<=2)return refresh({focus:k,guide:false});
          if(k===3||k===4){
            const act=options.find(v=>v.n===k+5);
            if(act)return choose(act);
            return refresh({note:k===3?(g.years?'Put one end on the key and leave both ends on solid ground.':'Only one floor on this rail.'):
              (g.pulse?'You can’t wait here. The floor will come up under you.':'No clock on this floor.')});
          }
          return;
        }
        const j=slot(g,x,y);if(j<0)return;
        if(j===q.a||j===q.b){
          const value=j===q.a?1:2;
          return refresh({focus:value===focus?0:value,guide:false});
        }
        const move=options.find(v=>v.click.includes(j)&&(focus===0?v.n<4:focus===1?v.n>=4&&v.n<6:v.n>=6&&v.n<8));
        if(move)return choose(move);
        refresh({note:thing(g,q,j)});
      });
      c.tabIndex=0;
      c.addEventListener('keydown',e=>{
        if(e.altKey||e.metaKey||e.ctrlKey)return;
        const k=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','q','e','a','d','k',' '].indexOf(e.key);
        if(k<0&&e.key!=='Backspace')return;
        e.preventDefault();e.stopPropagation();
        if(k===-1&&line.length)reset(line.slice(0,-1));
        if(k>=0)choose(options.find(v=>v.n===k));
        document.querySelector('dialog[open] .lf .life-pixel')?.focus?.({preventScroll:true});
      });
    }
  }
  function showMe(i,practice=true,full=false){
    const g=D().board(i),m=M(),host=G(),job=load(i,practice);
    if(!practice&&!host.active(i))return host.resume();
    const route=m.guide(g,job.line,full,job.supply);
    if(!route)return open(i,practice);
    const here=job.line.slice(0,job.line.length-route.back),end=here+route.path;
    let head=0,done=false;
    if(host.quiet())return finish();
    function finish(){
      done=true;
      const proposal=m.guide(g,job.line,full,job.supply);
      if(!proposal)return open(i,practice);
      save(i,practice,{supply:job.supply,line:job.line.slice(0,job.line.length-proposal.back)+proposal.path});
      H().fx('bell',i%8);open(i,practice);
    }
    const root=host.page(g.title,art(i,m.replay(g,here,job.supply),0,false,'',true),[
      route.back?'Orla rolls back as far as the last open turn.':'“You tell me when you want to take over.”'
    ],[
      ['See the last move',finish,'skip'],
      ['Take it from here',()=>{
        done=true;save(i,practice,{supply:job.supply,line:end.slice(0,here.length+head)});
        open(i,practice);
      },'stop'],
      ['Keep my original place',()=>{done=true;open(i,practice);},'cancel']
    ],'Orla’s turn · '+route.path.length+' movements','castors');
    const image=root.querySelector('.life-pixel');
    function frame(){
      if(done||!image.isConnected||!root.closest('dialog')?.open)return;
      if(document.hidden){setTimeout(frame,260);return;}
      if(head===route.path.length)return finish();
      const ch=route.path[head++],q=m.replay(g,end.slice(0,here.length+head),job.supply);
      const before=m.replay(g,end.slice(0,here.length+head-1),job.supply);
      const cue=m.describe(g,before,Number(ch)).toUpperCase();
      crossing(image,before,(a,motion)=>draw(a,i,q,0,false,'',cue,true,motion),189);
      H().fx('wheel',head%7,.63);setTimeout(frame,320);
    }
    setTimeout(frame,360);
  }
  function manual(back=()=>G().home(),n=0){
    const g=G();
    const lessons=[
      ['Two handles',0,'The piano rides on two wheels. Roll it in any open direction. Get both ends onto the two green squares. If those have letters, match the red R and blue B.',
        'Use the buttons, or tap an arrow on the rail. Tap a wheel to see its turns. Tap Roll for both wheels again.'],
      ['Making a turn',1,'The named wheel moves. The other one stays still. Red up means the red wheel will finish directly above the blue one.',
        'A turning end needs an empty corner to swing through. A sky-blue ring can hold one wheel up for a turn over a wall.'],
      ['Lights and gates',3,'Run either wheel across every round lamp. Once lit, a lamp stays on. The red X gates open when the last lamp lights.',
        'Every rail has a penny marked 1. Pick it up for a note on the piano or leave it and come back on the spare rail.'],
      ['Two years',4,'Roll a wheel onto the brass key. Turn it and the floor changes. I is solid on the first side. II is solid on the other.',
        'Both wheels need somewhere to stand when you change the floor. Look at the lit planks before you turn the key.'],
      ['Three beats',6,'A numbered stripe rises on its beat and lies flat for the other two. Check Next. If it says 2 you can move onto a 1 or a 3.',
        'Every roll and every turn is one beat. Wait a beat with both wheels on a safe part of the floor. There’s no timer.'],
      ['Another hand',9,'Ask a helper to see extra moves. They can lift a blocked turn, hold the beat for you or change doors away from a key. Only the extra moves spend a hand.',
        'Choose a pad from the drawer and spend a minute with a person here for two more hands. The Next move button can lead you out without any.'],
      ['A second try',15,'Undo any step. Let Orla finish a turn if you like. You keep your place even while visiting another landing.',
        'With the rail focused, use arrows to roll, Q and E for red, A and D for blue, K for the key, Space to wait. Backspace undoes a move.']
    ];
    const [title,i,first,second]=lessons[n];
    g.page(title,art(i,D().board(i).initial,0),[first,second],[
      ['Back to the piano',back,'back'],
      ...lessons.map(([what],j)=>j!==n&&[what,()=>manual(back,j),'rule'+j]),
      g.close
    ],'The freight pass · '+(n+1)+' / '+lessons.length,'castors');
  }
  return {open,manual,showMe};
})();
