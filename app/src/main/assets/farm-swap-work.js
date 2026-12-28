/* Three working instruments at different scales. A receipt records the
   arrangement on the table, including any other way of balancing the trays. */
'use strict';
window.FarmSwapWork=H=>{
  const {A,B,page,paint,q,write,audio,here,access,finish,station,pointer}=H;
  const {text,fine,actions}=FarmPage;
  const {ink,deep,blue,cloud,aqua,mint,teal,pine,green,leaf,light,gold,white,cream,sand,yellow,peach,tomato,
    red,rose,wine,lilac,purple,bark,oak,wood,brick}=A.paint;
  const letters='ABCDEFGH';
  const first=(v,t)=>v.findIndex((n,i)=>n!==t[i]);
  const answer=(hint,c)=>hint?'Try '+c[hint.index]+'. '+hint.reason:'Everything is in place.';
  const board=(a,n)=>{A.pattern(a,n);a.box(6,6,A.w-12,A.h-12,sand,oak,white);};
  function inkWork(level,side){
    const masks=[
      [0,1,4,5,9],[3,6,7,10],[12,8,9,13],[15,10,11,14],
      [2,5,6,10,14],[7,9,10,11],[1,4,6,8,13]
    ].slice(0,[4,6,7][level]);
    const goal=(side?[[0,1,3],[0,2,3,5],[0,1,3,5,6]]:[[0,2],[1,2,4,5],[0,2,3,4,6]])[level];
    const target=masks.map((m,j)=>Number(goal.includes(j)));
    const result=flags=>Array.from({length:16},(_,k)=>masks.reduce((n,m,j)=>(n+flags[j]*m.includes(k))%2,0));
    const want=result(target),diff=v=>result(v).filter((n,i)=>n!==want[i]).length;
    const note=level===0?'Dots':level===1?'Type':'Sign';
    function paint(a,n,v,help){
      const {box,r,text,e}=a;
      board(a,n);
      const have=result(v);
      for(const j of [0,1]){
        const x=j?113:15;
        box(x,12,82,14,deep,ink,cloud);text(x+41,17,j?'PAPER':note.toUpperCase(),cream);
        box(x,28,82,82,white,bark,cream);
        const layer=j?have:want;
        layer.forEach((p,i)=>{
          const u=x+4+i%4*19,y=32+Math.floor(i/4)*19;
          box(u,y,17,17,p?[wine,teal,blue][level]:cream,sand);
          if(p)e(u+8,y+8,3,3,white);
          if(j&&p!==want[i]){r(u+1,y+1,5,2,tomato);r(u+1,y+1,2,5,tomato);}
          if(j&&help>=0&&masks[help].includes(i))box(u+2,y+2,13,13,'#fff6d643',gold);
        });
      }
      masks.forEach((mask,j)=>{
        const x=105+26*(j-(masks.length-1)/2);
        a.box(x-12,115,24,27,v[j]?teal:wood,j===help?yellow:bark,cream);
        for(let i=0;i<16;i++)a.r(x-6+3*(i%4),117+3*Math.floor(i/4),2,2,mask.includes(i)?white:ink);
        text(x,132,letters[j],white);
      });
    }
    return {
      lead:'Make the paper on the right match the pattern on the left. Press a stamp twice to undo it. A second coat lifts ink off.',
      alt:'Two grids of sixteen squares. Red corners mark differences. Each stamp shows its own four by four print.',
      initial:target.map(()=>0),done:v=>!diff(v),
      options:v=>v.map((flag,i)=>[letters[i]+(flag?' ✓':''),'stamp'+i]),
      click:(v,i)=>{v[i]=1-v[i];audio([7+i,3+i]);},
      tap:(x,y)=>y>=112?Math.floor((x-105)/26+masks.length/2):-1,
      label:v=>diff(v)+' squares to change. '+(v.some(Boolean)?'On the page · '+v.map((f,i)=>f?letters[i]:'').join(''):'A clean page.'),
      hint:v=>({index:first(v,target),reason:'Press the stamp with the gold edge.'}),
      paint
    };
  }
  function trayWork(level,side){
    const lumps=[[1,2,3,4,2],[2,5,3,1,4,2],[4,3,5,2,1,6,3,2]][level];
    const target=[[0,0,1,2,2],[0,2,0,2,1,1],[2,0,2,1,0,0,1,2]][level].map(i=>(i+side)%3);
    const names=['Left','Middle','Right'];
    const colors=[red,teal,blue];
    const sum=v=>[0,1,2].map(i=>v.reduce((t,k,j)=>t+(i===k?lumps[j]:0),0));
    const want=sum(target),balanced=v=>first(want,sum(v))<0;
    const point=(k,v)=>{
      const tray=v[k],x=43+tray*62,y=70+Math.max(-12,Math.min(12,(sum(v)[tray]-want[tray])*3));
      const i=v.slice(0,k).filter(t=>t===tray).length;
      return [x-16+16*(i%3),y-13-Math.floor(i/3)*15];
    };
    function paint(a,n,v,help){
      const {box,r,e,line,text}=a;
      board(a,n);
      box(10,12,190,11,wood,ink,cream);
      const totals=sum(v);
      totals.forEach((s,j)=>{
        const x=43+j*62,dy=Math.max(-12,Math.min(12,(s-want[j])*3)),y=70+dy;
        box(x-27,97,54,39,s===want[j]?teal:deep,ink,s===want[j]?mint:cloud);
        text(x,102,names[j].toUpperCase(),white);
        text(x,113,String(s)+'   '+String(want[j]),cream,2);
        text(x,126,'HAVE   NEED',light);
        e(x,19,6,6,bark);e(x,19,4,4,light);
        for(const dx of [-23,23])line(x,20,x+dx,y-1,bark);
        r(x-28,70,56,1,'#74293f9b');box(x-26,y-4,52,8,s===want[j]?mint:wood,bark,white);
      });
      v.forEach((j,i)=>{
        const [x,y]=point(i,v);box(x-8,y-7,16,15,colors[j],i===help?yellow:ink,white);
        text(x,y-2,letters[i]+lumps[i],white);
      });
    }
    return {
      lead:'Each label gives a weight. Tap a bag to move it one tray right. After the right tray it comes back to the left. Match each total below.',
      alt:'Three suspended trays. Amounts below show the total mass and the target from left to right.',
      initial:lumps.map((v,i)=>(i+level+1)%3),done:balanced,
      options:v=>v.map((where,i)=>[letters[i]+' · '+lumps[i],'bag'+i,names[where]]),
      click:(v,i)=>{v[i]=(v[i]+1)%3;audio([2+v[i]*5]);},
      tap:(x,y,v)=>v.findIndex((j,i)=>{const [u,t]=point(i,v);return Math.abs(u-x)<9&&Math.abs(t-y)<9;}),
      label:v=>sum(v).map((n,i)=>names[i]+' '+n+' of '+want[i]).join(' · '),
      hint:v=>{const i=first(v,target);return {index:i,reason:'Move '+letters[i]+' to the '+names[target[i]].toLowerCase()+' tray.'};},
      paint
    };
  }
  function wheelWork(level,side){
    const names=['Outer','Middle','Inner'],colors=[red,teal,blue],steps=[6,8,10][level];
    const target=[1+level+side,steps-2,2+side];
    const wrap=x=>(x+steps)%steps;
    const toGo=(p,j)=>wrap(target[j]-p);
    function wheel(a,n,v,help){
      const {r,e,line,box,text}=a;
      board(a,n);e(77,76,67,67,bark);e(77,76,65,65,deep);
      for(let j=0;j<3;j++){
        const radius=55-j*16,good=v[j]===target[j];
        e(77,76,radius+9,radius+9,ink);e(77,76,radius+8,radius+8,colors[j]);e(77,76,radius-7,radius-7,ink);
        for(let i=0;i<steps;i++){
          const angle=2*Math.PI*i/steps-Math.PI/2,x=77+radius*Math.cos(angle),y=76+radius*Math.sin(angle);
          if(i===target[j])e(x,y,7,7,light);
          e(x,y,5,5,i===v[j]?mint:ink);
          if(i===v[j])e(x,y,2,2,good?white:deep);
        }
        const y=19+j*39;
        box(146,y,54,34,colors[j],j===help?yellow:ink,white);
        text(173,y+6,names[j].toUpperCase(),cream);text(173,y+16,String(toGo(v[j],j)),white,2);
      }
      e(77,76,12,12,light);e(77,76,6,6,red);
      const angle=2*Math.PI*((n%48)/48)-Math.PI/2;
      line(77,76,77+Math.cos(angle)*12,76+Math.sin(angle)*12,white);
      text(173,135,'TO GO',ink);
    }
    return {
      lead:'Turn the wheels until each pale bead sits in its gold ring. Each number tells how many more clicks.'+
        (level?' The '+(level===1?'outer wheel turns the middle one too.':'two larger wheels also turn the next one in. Work from outside in.'):''),
      alt:'Three circles with a bright bead and a golden hollow on each.',
      initial:[0,0,0],done:v=>first(v,target)<0,
      options:v=>names.map((name,i)=>[name,'wheel'+i,toGo(v[i],i)+' clicks']),
      click:(v,i)=>{
        v[i]=wrap(v[i]+1);
        if(i<level)v[i+1]=wrap(v[i+1]+1);
        audio(v.map((x,j)=>x===target[j]?[2,7,11][j]:i===j?4:null));
      },
      tap:(x,y)=>x>=143?Math.floor((y-17)/39):Math.round((55-Math.hypot(x-77,y-76))/16),
      label:v=>names.map((name,j)=>name+' '+toGo(v[j],j)).join(' · '),
      hint:v=>({index:first(v,target),reason:'Finish one wheel at a time from outside in.'}),paint:wheel
    };
  }
  const machines={ink:inkWork,tray:trayWork,wheel:wheelWork};
  function open(id,replay=false){
    if(!access()||id!==here())return;
    const spot=B.spots[id],memo=q().work?.[id];
    if(!spot||!machines[spot.game]||!spot.need.every(key=>q().sent?.[key]))return;
    const twist=Number(q().first?.[id]===spot.need[1]);
    const m=machines[spot.game](spot.level,twist);
    let v=[...(!replay&&memo?.length===m.initial.length?memo:m.initial)],hint=null;
    const history=[];
    const root=page(spot.title,m.alt,
      '<div class="swap-reading" aria-live="polite"></div><div class="swap-parts"></div><div class="swap-lower"></div>'+
      fine(m.lead)+text(B.stories[id].do),[
        ['Undo one move',()=>{if(history.length)save(history.pop());},'undo'],
        ['Start this one again',()=>{history.push([...v]);save([...m.initial]);},'again'],
        ['Back to '+spot.name,()=>station(id),'stall']
      ]);
    const pieces=root.querySelector('.swap-parts'),status=root.querySelector('.swap-reading'),lower=root.querySelector('.swap-lower');
    function save(next){
      if(!replay&&!write({work:{...q().work,[id]:next}}))return;
      hint=null;v=next;render();
    }
    function move(i){
      if(!Number.isInteger(i)||i<0||i>=v.length)return;
      const next=[...v];
      history.push([...v]);if(history.length>48)history.shift();
      m.click(next,i);save(next);
    }
    function render(){
      const win=m.done(v),opts=m.options(v),focused=document.activeElement;
      const key=(pieces.contains?.(focused)||lower.contains?.(focused))&&focused?.dataset?.choice;
      status.textContent=win?'That fits. Give it a try.':hint?answer(hint,spot.game==='wheel'?['Outer','Middle','Inner']:letters):
        m.label(v);
      pieces.replaceChildren();lower.replaceChildren();
      pieces.style.setProperty('--swap-cols',String(opts.length%3===0?3:opts.length===5?3:4));
      actions(opts.map(([name,key,sub],j)=>[name,()=>move(j),key,sub]),pieces);
      if(hint)pieces.children[hint.index]?.classList.add('swap-hit');
      actions([win?[replay?'Try that version':spot.game==='tray'?'Let go':spot.game==='ink'?'Pull a print':'Start the wheel',()=>{
        if(!m.done(v))return;
        audio([2,7,11,14]);if(replay)station(id);else finish(id);
      },'finish']:['A little help',()=>{hint=m.hint(v);render();},'show'],
      !win&&hint&&['Do that move',()=>move(hint.index),'assist']],lower);
      if(key){
        const el=[...pieces.children,...lower.children].find(b=>b.dataset.choice===key)||lower.children[0];
        el?.focus({preventScroll:true});
      }
    }
    render();
    const c=paint(root,(a,n)=>m.paint(a,n,v,hint?.index??-1));
    pointer(c,(x,y)=>move(m.tap(x,y,v)));
  }
  return {open};
};
