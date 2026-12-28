/* Four tables, three jobs for each. The skating trace, icing, bell setting
   and path of the light are the actual patterns saved in the parcels. */
'use strict';
window.FarmWinterGifts=(()=>{
  const W=()=>FarmWinter,A=()=>FarmWinterArt;
  const {text,fine,actions}=FarmPage;
  const verb=k=>['Sugar the tiles','Set the hands','Lace up','Light the boat'][W().index(k)%4];
  const state=(k,fallback)=>W().read().trials?.[k]??fallback;
  const store=(k,v)=>W().update('trials',k,v);
  const pad='<div class="wx-row" data-pad></div>';
  const controls=(root,list)=>{
    const el=root.querySelector('[data-pad]');actions(list,el);return [...el.children];
  };
  function table(k,alt,html,hint,submit,list=[]){
    const w=W();
    const root=w.page(w.title(k),w.art(alt)+html+pad+'<p role="status" class="wx-status"></p>'+
      '<details><summary>'+esc(w.name(k)+'’s idea')+'</summary>'+text(hint)+'</details>',[
        ['Wrap it up',submit,'finish'],...list,['Leave it with '+w.name(k),()=>w.ask(k),'return'],w.back]);
    const a=w.kit(root),msg=line=>root.querySelector('[role=status]').textContent=line;
    function touch(fn){
      const el=a.d.canvas;
      el.onclick=e=>{
        const b=el.getBoundingClientRect();fn(188*(e.clientX-b.left)/b.width,110*(e.clientY-b.top)/b.height);
      };
    }
    return {a,root,msg,touch};
  }
  const icing=[
    ['...1011.','...110..','..1111..','..1111..','.111111.','11111111','11111111','.111111.'],
    ['.....11.','...1111.','..11111.','.1111111','11111111','.1.11.1.','.1111.1.','.1111.1.'],
    ['..1111..','.110011.','11011011','10111101','10111101','11011011','.110011.','..1111..']
  ];
  const scratch=[[1,3,2,1],[3,2,3,2],[2,1,3,1]];
  function biscuit(k,j){
    const twist=state(k,scratch[j]).slice(),pattern=icing[j],names=['Top left','Top right','Bottom left','Bottom right'];
    const {root,a,msg,touch}=table(k,'An iced biscuit cut in four. A smaller intact one sits on the right.',
      fine('Turn the four tiles to look like the little one.'),
      '“There’s a single sugar pearl in the corner of each piece. On my sample the pearls are at the four outside corners.”',
      finish);
    const buttons=controls(root,names.map((name,i)=>[name,()=>rotate(i),'tile-'+i]));
    function paint(){
      A().icing(a,pattern,twist,j);
      const next=twist.findIndex(Boolean);
      msg(next<0?'All four pearls on the outside.':'A pearl is turned in at the '+names[next].toLowerCase()+'.');
      buttons.forEach((b,i)=>b.setAttribute('aria-label',names[i]+' · pearl at '+names[corner(i,twist[i])].toLowerCase()));
    }
    function corner(i,t){const ring=[0,1,3,2];return ring[(ring.indexOf(i)+t)%4];}
    function rotate(i){twist[i]=(twist[i]+1)%4;store(k,twist);paint();}
    function finish(){
      if(twist.some(Boolean)){paint();return;}
      W().wrap(k,{kind:'icing',pattern});
    }
    touch((x,y)=>{if(x>9&&x<106&&y>5&&y<102)rotate((x<57?0:1)+(y<53?0:2));});paint();
  }
  const dials=[[[3,6,9],[2,1,3]],[[9,3,6],[3,2,1]],[[0,0,0],[1,3,2]]];
  const hour=n=>(n%12+12)%12,face=n=>hour(n)||12;
  function clocks(k,j){
    const [goal,turns]=dials[j];
    const hands=state(k,goal.map((v,i)=>hour(v-turns[i]+(turns[i-1]||0)))).slice();
    let direction=1;
    const {root,a,msg,touch}=table(k,'Three clock hands turning against each other, with three fixed marks',
      fine('Point the hands at the gold marks · '+goal.map(face).join(' · ')),
      '“A wheel turns the one immediately to its right back one hour. Start on the left. The one on the far right can turn by itself.”',
      finish);
    const buttons=controls(root,[...['Left','Middle','Right'].map((name,i)=>[name,()=>turn(i),'dial-'+i]),
      ['Reverse',()=>{direction*=-1;paint();},'reverse']]);
    function paint(){
      A().dials(a,hands,goal);
      buttons[3].textContent=direction===1?'Reverse':'Forward';
      msg(hands.map(face).join(' · ')+'   '+(hands.every((v,i)=>v===goal[i])?'The hands click into place.':direction===1?'Turn forward.':'Turn backward.'));
    }
    function turn(i){
      hands[i]=hour(hands[i]+direction);
      if(i<2)hands[i+1]=hour(hands[i+1]-direction);
      store(k,hands);paint();FarmDevices.sound([hands[i]]);
    }
    function finish(){
      const i=hands.findIndex((v,j)=>v!==goal[j]);
      if(i!==-1){msg('The '+['left','middle','right'][i]+' hand belongs on '+face(goal[i])+'.');return;}
      W().wrap(k,{kind:'hands',hands});
    }
    touch(x=>turn(Math.min(2,Math.floor(x/63))));paint();
  }
  // Cell 20 is the entrance at lower left. A skate can stop only at
  // a post or a bank. The undone edge is kept off the finished print.
  const rinks=[
    [[2,16],[0,6,12],14],
    [[24,3,5],[23,8,1,12],22],
    [[23,2,9,15,0],[22,7,18,16,6],1]
  ];
  const dir={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
  function slide(at,delta,blocks){
    const [u,v]=dir[delta],path=[];
    let x=at%5+u,y=Math.floor(at/5)+v;
    while(x>=0&&x<5&&y>=0&&y<5&&!blocks.includes(5*y+x)){
      path.push(5*y+x);x+=u;y+=v;
    }
    return path;
  }
  // Shortest continuation from the skater's actual position. A tiny
  // breadth-first search over the post where we stopped and the lights.
  function direction(at,lit,blocks,picks,last){
    const fill=path=>picks.reduce((mask,k,i)=>mask+(path.includes(k)?1<<i:0),0);
    const queue=[[at,fill(lit),'']],seen=new Set();
    for(let i=0;i<queue.length;i++){
      const [where,mask,first]=queue[i],key=where*64+mask;
      if(seen.has(key))continue;
      seen.add(key);
      if(where===last&&mask===(1<<picks.length)-1)return first;
      for(const d of Object.keys(dir)){
        const next=slide(where,d,blocks);
        if(next.length)queue.push([next.at(-1),mask|fill(next),first||d]);
      }
    }
  }
  function skate(k,j){
    const [blocks,picks,last]=rinks[j],runs=state(k,[]).slice();
    let busy=false;
    const {root,a,msg,touch}=table(k,'Five by five ice rink. Skate from the bottom left to the red flag by way of the golden lights.',
      fine('Brush every star and stop at the flag. You’ll slide until you hit the edge or a snowbank.'),
      '“The ice keeps your marks. If you get stuck, undo a turn and ask me which way to go.”',
      finish,[['A nudge',hint,'hint'],['Unpick a turn',undo,'undo'],['Fresh ice',reset,'reset']]);
    const path=()=>[20,...runs.flat()],at=()=>path().at(-1),lit=()=>picks.filter(v=>path().includes(v));
    const buttons=controls(root,[['↑ Up',()=>move('up'),'up'],['→ Right',()=>move('right'),'right'],
      ['← Left',()=>move('left'),'left'],['↓ Down',()=>move('down'),'down']]);
    function desc(at){return 'row '+(1+Math.floor(at/5))+', column '+(1+at%5);}
    function paint(){
      A().ice(a,path(),blocks,picks,last);
      msg('Skater · '+desc(at())+'. '+lit().length+' / '+picks.length+' stars.'+
        (at()===last&&lit().length===picks.length?' The last picture came out.':''));
      buttons.forEach((b,i)=>{
        const next=slide(at(),['up','right','left','down'][i],blocks);
        b.disabled=!next.length;
        b.setAttribute('aria-label',b.textContent+(next.length?' · to '+desc(next.at(-1)):' · snow'));
      });
      a.d.canvas.setAttribute('aria-label','Ice. Flag at '+desc(last)+'. Stars left at '+picks.filter(v=>!path().includes(v)).map(desc).join('. '));
    }
    function hint(){
      const d=direction(at(),lit(),blocks,picks,last);
      msg(d===undefined?'I’d take a step back.':d?'“Try going '+d+'.”':'You’re there.');
    }
    function undo(){if(!busy){runs.pop();store(k,runs);paint();}}
    function reset(){if(!busy){runs.length=0;store(k,runs);paint();}}
    function move(d){
      if(busy)return;
      const segment=slide(at(),d,blocks);
      if(!segment.length)return;
      if(runs.length>=120){msg('The film’s full. Take a step back or start on fresh ice.');return;}
      busy=true;
      let i=0;
      function step(){
        if(!root.isConnected||!modal.open)return;
        if(i<segment.length&&W().moving()){
          A().ice(a,path().concat(segment.slice(0,++i)),blocks,picks,last);
          return setTimeout(step,64);
        }
        const before=lit().length;
        runs.push(segment);store(k,runs);busy=false;
        if(lit().length>before)FarmDevices.sound([2+2*lit().length]);
        paint();
      }
      step();
    }
    function finish(){
      if(busy)return;
      if(at()!==last||lit().length!==picks.length)return hint();
      W().wrap(k,{kind:'ice',path:path()});
    }
    touch((x,y)=>{
      const dx=x-54-(at()%5)*20,dy=y-15-Math.floor(at()/5)*20;
      move(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');
    });paint();
  }
  // Mirror direction 0 is /, 1 is backslash. Follow real reflections
  // and stop on a repeated ray in case a player closes a light loop.
  const harbors=[
    [[[2,2],[2,0],[5,0],[5,2]],2,[1,0,0,1]],
    [[[1,2],[1,4],[4,4],[4,0],[6,0],[6,3]],3,[1,0,1,0,0,1]],
    [[[1,2],[1,0],[3,0],[3,4],[5,4],[5,1]],1,[1,1,0,0,1,0]]
  ];
  function beam(posts,bits,out){
    const seen=new Set(),touched=new Set(),trace=[[-1,2]];
    let x=-1,y=2,u=1,v=0;
    for(;;){
      x+=u;y+=v;trace.push([x,y]);
      if(x<0||x>6||y<0||y>4)break;
      const key=[x,y,u,v].join(',');
      if(seen.has(key))break;seen.add(key);
      const i=posts.findIndex(([a,b])=>a===x&&b===y);if(i===-1)continue;
      touched.add(i);[u,v]=bits[i]?[v,u]:[-v,-u];
    }
    return {trace,touched,right:x===7&&y===out};
  }
  function harbor(k,j){
    const [posts,out,raw]=harbors[j],bits=state(k,raw).slice();
    const {root,a,msg,touch}=table(k,'A little harbor. Send a ray from the lantern to each numbered mirror and then to the boat.',
      fine('Catch all the mirrors in the beam. Let it come to rest on the little boat at the right.'),
      '“The mirrors are numbered in sailing order. If the light misses a mirror, turn the last one it touched.”',
      finish);
    const buttons=controls(root,posts.map((_,i)=>[String(i+1),()=>turn(i),'mirror-'+i]));
    buttons[0].parentElement.classList.add('wx-thirds');
    function paint(){
      const ray=beam(posts,bits,out);
      A().harbor(a,posts,bits,out,ray);
      msg((ray.touched.size<posts.length?'The beam touched '+[...ray.touched].map(i=>i+1).join(', ')+'.':
        ray.right?'A small yellow window comes on.':'The boat’s dark. Try the last mirror.'));
      buttons.forEach((b,i)=>{
        b.textContent=(i+1)+'  '+(bits[i]?'╲':'╱');b.classList.toggle('lit',ray.touched.has(i));
        b.setAttribute('aria-label','Mirror '+(i+1)+(bits[i]?' · down to the right':' · up to the right')+(ray.touched.has(i)?' · lit':''));
      });
    }
    function turn(i){bits[i]^=1;store(k,bits);paint();}
    function finish(){
      const ray=beam(posts,bits,out);
      if(!ray.right||ray.touched.size!==posts.length){msg('The light slips past the boat. Try mirror '+([...ray.touched].at(-1)+1)+'.');return;}
      W().wrap(k,{kind:'beam',trace:ray.trace});
    }
    touch((x,y)=>{
      const i=posts.findIndex(([u,v])=>Math.abs(x-28-u*21)<13&&Math.abs(y-13-v*21)<14);
      if(i!==-1)turn(i);
    });paint();
  }
  function start(k){[biscuit,clocks,skate,harbor][W().index(k)%4](k,W().group(k));}
  return {verb,start};
})();
