/* The station board. A browse never moves the clock. The only trips
   through time are the explicitly dated meeting buttons. */
'use strict';
window.FarmRollCall=(()=>{
  const T=FarmRollTimes,A=FarmRollArt,L=FarmAlongLife;
  const {show,canvas,fine,animate}=FarmPage;
  const entry=()=>T.own()&&['Who’s out?',()=>home(),'whos-out','Find a neighbor · see where friends cross paths'];
  const present=['Return to the present',FarmDay.present,'present'];
  const people=['Back to People','people','people'];
  const front=()=>({n:T.now(),live:true,group:-1,tab:0,search:''});
  const label=q=>q.live?'Now · '+T.clock(q.n):T.display(q.n);
  const pin=k=>T.starred(k)?'★ ':'';
  const kit=c=>FarmPlacesArt.kit(c);
  const key=(name,v,title)=>'<button type="button" data-'+name+'="'+v+'">'+esc(title)+'</button>';
  function home(q=front()){
    if(!T.own())return;
    if(q.live)q.n=T.now();
    const root=show('Who’s out?', '<div class="roll-board">'+canvas(216,98,'Shop fronts · choose a neighborhood below')+
      '<div class="roll-nav">'+key('day',-1,'−1 day')+key('day',0,'Now')+key('day',1,'+1 day')+'</div>'+
      '<b class="roll-face"></b><input type="range" min="0" max="1439" step="1" aria-label="Time to look up">'+
      fine('Slide to look ahead. Time stays put until you choose a trip.')+
      '<div class="roll-areas">'+T.groups.map((s,i)=>key('area',i,s)).join('')+'</div>'+
      '<input type="search" aria-label="Look up a neighbor" placeholder="Find a name or place" autocomplete="off">'+
      '<div class="roll-nav">'+['All 40','Out','★ Saved','Recent'].map((s,i)=>key('rolltab',i,s)).join('')+'</div>'+
      '<div class="roll-cards"></div></div>',[
        ['Jing Lin · 静林','quiet-forest','jing','Quiet Forest'],['Mark · The hospital','on-call','mark'],FarmAlong.entry(),people,present
      ],'rollcall');
    const one=s=>root.querySelector(s),list=one('.roll-cards'),range=one('[type=range]'),search=one('[type=search]');
    let crowd=[],frame=0;
    const draw=(ctx=one('.life-pixel'))=>A.board(kit(ctx),crowd,q.n,frame,q.group);
    const name=Object.fromEntries(T.F.keys.map(k=>[k,T.name(k)]));
    const stamps={};
    function update(){
      crowd=T.crowd(q.n);range.value=q.n-T.noon(q.n);
      range.setAttribute('aria-valuetext',T.clock(q.n));
      one('.roll-face').textContent=label(q)+' · '+crowd.filter(z=>z.room).length+' out';
      search.value=q.search;
      for(let b of root.querySelectorAll('[data-area]'))b.setAttribute('aria-pressed',+b.dataset.area===q.group);
      for(let b of root.querySelectorAll('[data-rolltab]'))b.setAttribute('aria-pressed',+b.dataset.rolltab===q.tab);
      const s=q.search.trim().toLowerCase(),stars=T.stars(),rec=T.recent(),order=q.tab===3?rec:stars;
      const rows=crowd.filter(z=>(q.group===-1||q.group===z.group)&&
        (name[z.k]+' '+z.label+' '+T.groups[z.group]).toLowerCase().includes(s)&&
        (!q.tab||(q.tab===1?z.room:order.includes(z.k))));
      rows.sort((a,b)=>((order.indexOf(a.k)+41)%41)-((order.indexOf(b.k)+41)%41));
      list.innerHTML=rows.map(({k,label,room})=>'<button type="button" data-friend="'+k+'">'+
        '<canvas height="34" width="30" aria-hidden="true"></canvas><span><b>'+esc(pin(k)+name[k])+
        '</b><small>'+(room?'● ':'')+esc(label)+'</small></span></button>').join('')||
        fine(q.tab===2?'Save a star on a neighbor’s page.':q.tab===3?'Neighbors you visit will appear here.':'No matches at this hour.');
      for(let b of list.querySelectorAll('button')){
        const k=b.dataset.friend,c=b.querySelector('canvas');
        if(!stamps[k]){FarmAlongArt.portrait(c,k);stamps[k]=c;}
        else c.getContext('2d').drawImage(stamps[k],0,0);
        b.onclick=()=>person(k,q);
      }
      draw();
    }
    function district(i){q.group=i===q.group?-1:i;update();}
    for(const b of root.querySelectorAll('[data-area]'))b.onclick=()=>district(+b.dataset.area);
    for(const b of root.querySelectorAll('[data-day]'))b.onclick=()=>{
      const d=+b.dataset.day;q.n=d?q.n+d*1440:T.now();q.live=q.n===T.now();update();
    };
    for(const b of root.querySelectorAll('[data-rolltab]'))b.onclick=()=>{
      q.tab=+b.dataset.rolltab;if(!q.tab){q.group=-1;q.search='';}update();
    };
    range.oninput=()=>{q.n=T.noon(q.n)+Number(range.value);q.live=q.n===T.now();update();};
    search.oninput=()=>{q.search=search.value;if(q.search){q.group=-1;q.tab=0;}update();};
    update();
    const c=animate(root,(_,t,d)=>{frame=t;draw(d.canvas);},FarmSkyArt.motion()?180:0);
    c.onclick=e=>{const r=c.getBoundingClientRect();district(Math.min(3,Math.floor(4*(e.clientX-r.left)/r.width)));};
  }
  const back=q=>['Who’s out?',()=>home(q),'board'];
  const caption=p=>T.clock(p.start)+' – '+T.clock(p.end)+' · '+p.label;
  function plate(k,j,n,items){
    const title=[k,j].filter(Boolean).map(T.name).join(' & ');
    const root=show(title,'<div class="roll-board">'+canvas(186,72,title)+
      '<b class="roll-face">'+esc(T.display(n))+'</b><canvas class="roll-track" width="240" height="'+(j?52:32)+'" aria-label="Day at a glance"></canvas>'+
      fine((j?'White bars show the hours together. ':'')+'Colored blocks show time in town. Gold means home.')+'</div>',items,'rollcall');
    A.person(kit(root.querySelector('.life-pixel')),k,j,n);
    A.ribbon(kit(root.querySelector('.roll-track')),n,k,j);
  }
  function person(k,q=front()){
    if(!T.own()||!T.valid(k))return;
    if(q.live)q.n=T.now();
    const n=q.n,p=T.state(k,n),others=T.together(k,n),name=T.name(k),next=T.windowFor(k,n);
    const friends=[...new Set([...others,...L.known(k)])];
    const when=others.length?'With '+others.map(T.name).join(', '):T.groups[p.group];
    plate(k,null,n,[
      p.room&&[q.live?'Meet '+name+' now':'Visit at '+T.clock(n),()=>T.visit(k,q.live?null:n),'meet',p.label+' · '+when],
      !p.room&&[p.label+' · See the front door',()=>FarmFlatDoor.door(k),'door',T.F.courts[p.group][0]+' · No time change'],
      !p.room&&next&&['Next time out · '+next.label,()=>T.visit(k,next.at),'next',T.display(next.at)],
      [(T.starred(k)?'★ Saved · Remove star':'☆ Save '+name),()=>{T.star(k);person(k,q);},'star'],
      FarmAlong.offer(k),['Where friends cross paths',()=>friendsPage(k,q),'friends',friends.map(T.name).join(', ')],
      ['The day’s timetable',()=>schedule(k,q),'times',T.date(n)],back(q),
      p.room&&['Their front door',()=>FarmFlatDoor.door(k),'door'],FarmDayOff.invite(k),FarmWires.offer(k),FarmLot.offer(k),FarmSkyTown.offer(k),
      ['Around '+T.groups[p.group],()=>T.H.schedule(k),'district'],people,present
    ]);
  }
  function schedule(k,q){
    const n=q.n;
    plate(k,null,n,[
      ...T.shifts(k,n).map((v,i)=>[v.label,v.room?()=>T.visit(k,v.start+1):()=>FarmFlatDoor.door(k),'shift-'+i,
        T.clock(v.start)+' – '+T.clock(v.end)+(v.room?' · Go at '+T.clock(v.start+1):' · Front door only')]),
      ['Previous day',()=>schedule(k,{...q,live:n-1440===T.now(),n:n-1440}),'previous'],
      ['Next day',()=>schedule(k,{...q,live:n+1440===T.now(),n:n+1440}),'tomorrow'],
      [T.name(k),()=>person(k,q),'person'],back(q),present
    ]);
  }
  function friendsPage(k,q){
    const list=[...new Set([...T.together(k,q.n),...L.known(k),...T.F.keys])].filter(j=>j!==k);
    plate(k,null,q.n,[[T.name(k),()=>person(k,q),'person'],back(q),
      ...list.map(j=>{
        const p=T.windowFor(k,q.n,j);
        return [T.name(j),()=>pair(k,j,q),'pair-'+j,p?p.label+' · '+T.display(p.at):'Invite both for a walk'];
      }),present]);
  }
  function pair(k,j,q){
    const n=q.n,next=T.windowFor(k,n,j),together=T.together(k,n).includes(j);
    plate(k,j,n,[
      next&&[together?'Meet them '+(q.live?'now':'at '+T.clock(n)):'Next meeting · '+next.label,
        ()=>{T.remember(j);T.visit(k,together?(q.live?null:n):next.at);},'both',next.label+' · '+T.display(together?n:next.at)],
      ['Ask both for a walk',()=>FarmAlongTalk.invite([k,j]),'walk',next?'All three of us':'Their routes don’t cross this week. You can still walk together.'],
      ...T.shares(k,j,n).map((p,i)=>[p.label,()=>{T.remember(j);T.visit(k,p.start+1);},'overlap-'+i,caption(p)+' · Go at '+T.clock(p.start+1)]),
      ...[k,j].map(v=>[T.name(v),()=>person(v,q),'look-'+v,T.state(v,n).label]),
      ['Another friend',()=>friendsPage(k,q),'friends'],back(q),present
    ]);
  }
  FarmLife.register({'whos-out':()=>home()});
  return {entry,home,person};
})();
