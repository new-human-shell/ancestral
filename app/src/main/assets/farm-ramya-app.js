/* Ramya's work-in-progress. The game clock and the player's little-world
   save are shared by both screens. No sensors, contacts or real health data. */
'use strict';
window.FarmRamyaApp=(()=>{
  const activities={
    walk:['Walkies','min',10],squats:['Squats','reps',8],row:['Row','strokes',10],
    run:['Run','laps',1],water:['Water','cups',1]
  };
  const date=()=>{
    const t=FarmDay.time();
    return Math.floor(Date.UTC(t.year+FarmYears.age()-3,t.month,t.day)/86400000);
  };
  const valid=(kind,n)=>Object.hasOwn(activities,kind)&&Number.isInteger(n)&&n>=1&&n<=999;
  function saved(){
    const entries=FarmLife.get('walkies',[]);
    return Array.isArray(entries)?entries.filter(r=>r&&valid(r.kind,r.n)&&Number.isInteger(r.day)&&typeof r.time==='string'):[];
  }
  const colors=['#31848e','#ec5161','#2777b6','#7144ac'];
  const capColor=()=>colors[FarmLife.get('walkiesCap',0)]||colors[0];
  const unitOf=(unit,n)=>n===1&&unit.endsWith('s')?unit.slice(0,-1):unit;
  const total=(kind,day=date())=>saved().reduce((s,r)=>s+(r.day===day&&r.kind===kind?r.n:0),0);
  function log(kind,n,manual=false){
    if(!valid(kind,n))return false;
    const t=FarmDay.time(),entry={kind,n,day:date(),time:t.label,manual};
    return FarmLife.merge({walkies:[entry,...saved()].slice(0,600)});
  }
  function park(root){
    const t=FarmDay.time();
    const runner=FarmSprites.create({...AvatarMaker.namedPreset('ramya','Female'),hat:2,
      hatColor:capColor(),shirtColor:'#f38a95',pantsColor:'#332943'});
    const bg=Object.assign(document.createElement('canvas'),{width:166,height:65});
    const a=FarmPlacesArt.kit(bg),{r,e,box}=a;
    a.horizon(37,t.night);
    r(0,36,166,29,t.night?'#397158':'#87c45e');
    for(const x of [4,158])a.stamp('tree',x,44);
    for(let i=0;i<4;i++){
      const x=i*46;
      r(x,38,46,2,'#af5644');box(x,35,4,10,'#f8ab64');
      a.flowers(x+6,44,8);
    }
    r(0,46,166,13,'#bd7743');r(0,47,166,11,'#f1c582');
    for(let i=0;i<40;i++)r(FarmArt.noise(i,8)%166,47+i%10,3,1,i%2?'#f8dc9d':'#db9765');
    a.flowers(0,64,44);
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    FarmPage.animate(root,({rect:r,ellipse:e},tick,d)=>{
      d.imageSmoothingEnabled=false;d.drawImage(bg,0,0);
      const step=(tick+50)%214,right=step<107,x=30+(right?step:213-step),side=right?1:-1;
      e(x,55,9,2,'#5a454666');
      d.drawImage(runner.frame(right?'right':'left',still?0:1+Math.floor(tick/2)%4),x-12,24);
      const u=x-side*19,v=53-Math.round(4*Math.abs(Math.sin(tick*.36)));
      e(u,55,6,1,'#75444477');e(u-side*6,v-1,2,2,'#ffe9ce');e(u,v-2,5,3,'#fff7ee');
      e(u+side*3,v-4,3,3,'#fff7ee');
      for(const j of [-1,2]){e(u+j,v-8,1,3,'#fff7ee');r(u+j,v-10,1,3,'#ef948a');}
      r(u+side*4,v-5,1,1,'#431b2c');r(u+side*6,v-4,1,1,'#d25969');
    },still?0:110);
  }
  function desk(back){FarmDesk.open('desktop',back,null,'ramya');}
  function open(back=closeModal,insideDesk=false){
    const steps=[];
    function up(){
      if(steps.length){[kind,n,history]=steps.pop();render();return true;}
      if(insideDesk||!FarmNavigation.pop())back();
      return true;
    }
    let kind='walk',n=activities[kind][2],message='',history=false;
    function render(){
      const [name,unit]=activities[kind],walk=total('walk'),cups=total('water');
      const day=date(),fmt=d=>new Date(d*86400000).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'});
      const list=saved().filter(r=>r.day===day);
      const btn=(id,label,cls='')=>'<button type="button" data-walkies="'+id+'" class="'+cls+'">'+label+'</button>';
      const picker=Object.entries(activities).map(([k,[label]])=>btn(k,label,k===kind?'selected':'')).join('');
      const count=Object.keys(activities).filter(k=>k!=='walk'&&k!=='water').reduce((sum,k)=>sum+list.filter(r=>r.kind===k).length,0);
      const details=history?'<div class="wk-history">'+Array.from({length:7},(_,j)=>{
        const d=day-j,entries=saved().filter(r=>r.day===d);
        return '<div><b>'+fmt(d)+'</b>'+(!entries.length?' · —':entries.map(row=>{
          const [label,unit]=activities[row.kind];
          return '<div>'+esc(row.time)+' · '+label+' · '+row.n+' '+unitOf(unit,row.n)+(row.manual||row.kind==='walk'?'':' · Cowboys Fit')+'</div>';
        }).join(''))+'</div>';
      }).join('')+'</div>':
      '<div class="wk-modes">'+picker+'</div>'+
      '<div class="wk-row">'+btn('less','−')+'<label>'+name+' <input type="number" aria-label="'+name+' '+unit+'" min="1" max="999" inputmode="numeric" id="wk-value" value="'+n+'"> <span id="wk-unit">'+unitOf(unit,n)+'</span></label>'+btn('more','+')+'</div>'+
      btn('add','Log '+name.toLowerCase(),'wk-add')+
      '<div class="wk-note" role="status">'+esc(message||'“I was going to count steps. Then I remembered I leave my phone on the kitchen counter.”')+'</div>';
      if(insideDesk)FarmNavigation.replace();
      showModal('Walkies','walkies','<div id="wk"><div class="wk-row"><span>Ramya’s prototype</span><span>'+fmt(day)+'</span></div>'+
        FarmPage.canvas(166,65,'Ramya in her baseball cap and a small rabbit out for a walk')+
        '<div class="wk-totals"><span>'+walk+' min walking</span><span>'+count+' gym '+(count===1?'set':'sets')+'</span><span>'+cups+' '+unitOf('cups',cups)+'</span></div>'+
        details+'<div class="wk-row">'+btn('back','‹ Back')+btn('week',history?'Today':'7 days')+(list.length?btn('undo','Undo last'):'')+btn('cap','Cap')+'</div></div>',()=>{});
      const root=modal.querySelector('#wk');
      FarmNavigation.onBack(up,root);
      park(root);
      const input=root.querySelector('#wk-value');
      if(input)input.oninput=()=>{
        n=input.valueAsNumber;
        root.querySelector('#wk-unit').textContent=unitOf(unit,n);
        root.querySelector('[data-walkies=add]').disabled=!Number.isInteger(n)||n<1||n>999;
      };
      root.onclick=ev=>{
        const k=ev.target.closest('[data-walkies]')?.dataset.walkies;
        if(!k)return;
        if(k==='back')return up();
        if(k==='week'||(Object.hasOwn(activities,k)&&k!==kind)){
          steps.push([kind,n,history]);if(steps.length>64)steps.shift();
        }
        if(k==='week')history=!history;
        if(k==='cap')FarmLife.set('walkiesCap',(FarmLife.get('walkiesCap',0)+1)%colors.length);
        if(k==='undo'){
          const index=saved().findIndex(r=>r.day===date());
          if(index>=0&&FarmLife.merge({walkies:saved().filter((_,i)=>i!==index)}))message='Last entry undone.';
        }
        if(k==='add'&&log(kind,n,true)){
          message=kind==='walk'?'“Okay, that counts. Even if we did end up at the bakery.”':kind==='water'?'“That was my glass. The other one is for the plant.”':name+' · '+total(kind)+' '+unitOf(unit,total(kind))+' today.';
        }
        if(Object.hasOwn(activities,k)){kind=k;n=activities[k][2];message='';}
        if(k==='less'||k==='more')n=Math.min(999,Math.max(1,(Number.isInteger(n)?n:0)+(k==='less'?-1:1)));
        if(!Number.isInteger(n)||n<1||n>999)n=activities[kind][2];
        render();
      };
    }
    render();
  }
  return {open,desk,log,total,capColor};
})();
