/* Row, sail or ask for one safe stroke. Nothing moves while you
   think. Coordinates, the tide and the next impact have a text view. */
'use strict';
window.FarmSkyRace=(()=>{
  const B=FarmSkyWake,H=FarmSkyHands,A=FarmSkyArt;
  const {show,text,fine,canvas,animate}=FarmPage;
  const S=()=>FarmSky;
  const jobs=[
    ['A line of washing broke loose between two buildings.','Get both brass pegs. Tie one end round the post by the little ferry light.'],
    ['A train of bell buoys has got tangled on a drowned traffic light.','Lift the bells off the chain. The traffic can take care of itself.'],
    ['The pictures in the water are wearing thin.','Save the three reels and bring them to the projectionist.'],
    ['The greenhouse has sprung a leak.','Pick up the last three seeds before everything is salt.'],
    ['Twenty-six desks are circling the school. A girl waves a slate from the window.','Three others slipped away when the legs came up.'],
    ['A boy on the roof is trying to fly a kite straight down.','Get the kites loose from the teeth in the wind.'],
    ['The last library in this part of the world has just opened its windows.','Four loose pages have flown into the strait. Save them.'],
    ['The tide is caught in the escapement.','Get all four weights and bring them back to the little ship.'],
    ['Each time the whale breathes, a brass pin cuts deeper into the harness.','Pull all six pins. Steer back to the green light while the clock is open.']
  ];
  const finish=[
    'The two pegs bite. Overhead a sheet billows into an enormous sail. The little boat jumps.',
    'A whole string of brass bells rings. The first car through the intersection is a little silver fish.',
    'For the length of a heartbeat the whole sky is the same patch of white light that you get between reels.',
    'Three little roots wind around your wrist. For a second it’s hard to say whose hand is holding whose.',
    'There are three different ways of writing the number four. One of them has a smiley face in it.',
    'The string twitches. Far under the keel, somebody is learning to fly a boat.',
    'One page is still wet with ink. The two sides of your hand are having an argument about a comma.',
    'The last brass weight comes to rest in the umbrella. For the first time, all the clocks on the roofs agree.',
    'The minute hand stops. A thin red line appears between the teeth. A whole clock tower slides off the back of a sleeping animal.'
  ];
  const resume=n=>S().state().crossings?.[n];
  const best=n=>S().state().best?.[n];
  const log=()=>S().log();
  const coord=i=>'ABCDEFGHI'[B.X(i)]+(B.Y(i)+1);
  const badge=q=>B.left(q).length?'Find '+B.map(q).noun:'Follow the light';
  const b=(label,verb,caption='',no=false,attr='')=>'<button type="button" class="sky-key" data-row="'+verb+'"'+(no?' disabled':'')+attr+'>'+esc(label)+(caption?'<small>'+esc(caption)+'</small>':'')+'</button>';
  const deck=j=>Math.min(2,1+Number(!!S().found(j)));
  const blip=v=>FarmScore.chime(v);
  function keep(n,v){
    const xs={...S().state().crossings};
    if(v)xs[n]=v;else delete xs[n];
    S().update({crossings:xs});
  }
  function begin(n){
    const s=S();
    if(!Number.isInteger(n)||n<0||n>8||n!==8&&n>s.furthest()||n===8&&!s.state().ports?.[7])return s.log();
    const m=B.maps[n],old=resume(n),record=best(n);
    const party=old?.crew||s.crew();
    const title=m.name;
    const lines=jobs[n].map(text).join('');
    const formal='Three strokes to a wave. The water moves you one square in the direction of the arrow. Red squares bite after you drift.';
    const root=show(title,'<span data-score="brasswater"></span><div class="sky-pic">'+canvas(216,173,title)+'</div>'+lines+
      text(formal)+fine('Pick up all the gold pieces. Reach the lamp. Take all the time you like.')+
      (record?fine('Fewest strokes · '+record.count+(record.clean?' · Dry crossing':'')):'')+
      fine(party.map(H.name).join(' · ')),[
      old&&['Keep rowing',()=>play(n,old),'continue',badge(old.q)+' · '+old.moves+' strokes'],
      [old?'Begin again':'Cast off',()=>play(n,newTrip(n)),'start',old?'Start over with the current crew':s.crew().map(H.name).join(', ')],
      ['Change the crew',()=>s.pick(()=>begin(n)),'crew'],
      ['How to steer',()=>manual(n),'instructions'],['The ship’s log',log,'log'],['Leave it here',()=>closeModal(),'leave']
    ],'sky');
    draw(root,()=>old?.q||B.begin(n),()=>false);
  }
  function newTrip(n){
    const s=S(),bonus=Math.min(3,Math.floor(s.bounty()/6));
    return {q:B.begin(n,bonus),crew:s.crew(),past:[],moves:0};
  }
  function renderMap(q){
    const m=B.map(q),storm=B.trouble(q);
    const hits=storm.map(coord).join(', ')||'All clear';
    return 'You’re at '+coord(q.i)+'. Lamp at '+coord(m.dock)+'. '+m.noun+' at '+(B.left(q).map(coord).join(', ')||'none left')+
      '. Rocks at '+m.open.flatMap((ok,i)=>ok?[]:[coord(i)]).join(', ')+'. Next bite · '+hits+'.';
  }
  function draw(root,get,point){
    let kit;
    const node=animate(root,(_,n,d)=>{
      kit??=FarmPlacesArt.kit(d.canvas);A.chart(kit,get(),n,point());
    },A.motion()?120:0);
    return node;
  }
  function manual(n){
    show('Three strokes to a wave',[
      'Tap an adjacent square, use the arrow keys or the four directions. Wait spends a stroke without rowing.',
      'On your third stroke, check two things. Where will the current carry you? Is that square about to get teeth?',
      'A rock stops you safely. Drifting through a gold piece picks it up. After collecting everything, you’re safe as soon as you reach the light.',
      'Each person can use a trick between strokes. Bring back something of theirs and they get to use it twice.',
      'The umbrella has five ribs. Six discoveries out at sea give you another. Undo goes back up to forty steps. Ask for a heading to see one safe move.',
      'You can also ask the crew to row one stretch at a time. The water will wait for you.'
    ].map(text).join(''),[['Back aboard',()=>begin(n),'boat']],'sky');
  }
  function play(n,save){
    const key=n===8?'minutehand':'brasswater';
    const m=B.maps[n],s=S();
    let trip=save,aiming=-1,hint='',note='';
    const root=show(m.name,'<div class="sky-race" data-score="'+key+'">'+
      '<div class="sky-course" aria-live="polite"></div>'+canvas(216,173,'Arrow keys to row. Space to wait.')+
      '<div class="sky-line"></div><div class="sky-deck"></div></div>',[],'sky');
    const chart=root.querySelector('canvas'),course=root.querySelector('.sky-course');
    const line=root.querySelector('.sky-line'),controls=root.querySelector('.sky-deck');
    function forward(q,strokes=1,silent=false){
      if(!q)return;
      const prev=trip.q;
      trip={...trip,q,past:[...trip.past.slice(-39),[prev,trip.moves]],moves:trip.moves+strokes};
      if(!silent){
        if(q.mask!==prev.mask)blip(2);
        if(q.ribs<prev.ribs)note='A little crack. One rib bent.';
        else if(q.mask!==prev.mask)note=B.left(q).length?'Aboard!':'That’s all. Head for the lamp.';
        else if(q.turn>prev.turn&&B.stage(q)===0)note='Wave '+B.wake(q)+' · '+B.arrows[B.wind(prev)];
      }
    }
    function skill(i,dir){
      const q=trip.q,k=trip.crew[i];
      return B.trick(q,i,H.job(k),dir,deck(k));
    }
    const act=verb=>{
      if(!root.isConnected||!modal.open)return;
      let q=trip.q;
      const oldHint=hint;
      hint='';note='';
      if(verb==='undo'&&trip.past.length){
        const [old,moves]=trip.past.at(-1);
        trip={...trip,q:old,moves,past:trip.past.slice(0,-1)};aiming=-1;
      }else if(verb==='reset'){trip=newTrip(n);aiming=-1;}
      else if(verb==='book')return manual(n);
      else if(verb==='map')return log();
      else if(verb==='present')return s.home();
      else if(verb==='hint'){
        aiming=-1;
        hint=B.plan(q)[0]||'';
        note=hint?'“'+B.words[hint]+'. Start there.”':'Try a trick or take a step back.';
      }else if(verb==='guide'&&oldHint){
        aiming=-1;
        const steps=B.plan(q);
        for(let d of steps)forward(B.stroke(trip.q,d),1,true);
        if(trip.q.mask!==q.mask)blip(2);
        note='The crew takes '+steps.length+(steps.length===1?' stroke.':' strokes.');
      }else if(verb==='cancel')aiming=-1;
      else if(verb.startsWith('trick')){
        const j=Number(verb.slice(5)),k=trip.crew[j];
        if(B.aim.includes(H.job(k)))aiming=j;
        else{
          const z=skill(j);
          if(z){forward(z,0);blip(j+1);note=H.name(k)+' · '+H.trick(k)[0];}
          aiming=-1;
        }
      }else if(Object.hasOwn(B.dir,verb)){
        if(aiming<0)forward(B.stroke(q,verb));
        else{
          const z=skill(aiming,verb);
          if(z){forward(z,0);blip(aiming+1);aiming=-1;}
        }
      }
      if(B.done(trip.q))return victory(n,trip);
      keep(n,trip);refresh(verb);
    };
    function refresh(verb){
      const {q,crew}=trip,steps=3-B.stage(q),wind=B.wind(q),moving=q.free?' + 1':'';
      const count=B.left(q).length;
      const words=(wind==='o'?'Anchored':B.arrows[wind]+' '+B.words[wind])+' · '+steps+moving+' to wave';
      course.innerHTML='<b>'+esc(words)+'</b><span>'+q.ribs+' ribs</span><b>'+(!count?'Lamp':count+' of '+m.items.length+' left')+'</b>';
      chart.setAttribute('aria-label',renderMap(q));
      if(!A.motion())A.chart(FarmPlacesArt.kit(chart),q,0,hint);
      if(!q.ribs){
        line.textContent='The crew paddles into the shallows. Time for repairs.';
        controls.innerHTML=b('Undo','undo','Bring the last rib back',!trip.past.length)+b('Try again','reset')+b('Ship’s log','map');
        return;
      }
      const move=d=>{
        const z=aiming<0?B.stroke(q,d):skill(aiming,d);
        const caution=z&&z.ribs<q.ribs;
        const key=hint===d?' sky-tip':caution?' sky-bite':'';
        const c=aiming<0&&d==='o'?'Wait':B.arrows[d];
        return '<div class="sky-'+d+key+'">'+b(c,d,z?caution?'Bite':coord(z.i):'',!z,
          ' aria-label="'+B.words[d]+(z?' to '+coord(z.i)+(caution?' · lose one rib':''):'')+'"')+'</div>';
      };
      const view=controls.querySelector('details')?.open;
      const name=aiming>=0?H.name(crew[aiming]):'';
      line.textContent=aiming>=0?name+' · Choose the heading.':note||(steps===1?'Wave next. Check the landing square.':'Use a trick or take a stroke.');
      const tools=crew.map((k,i)=>{
        const left=deck(k)-B.charge(q,i),t=H.trick(k);
        const off=B.aim.includes(H.job(k))?!['n','s','e','w'].some(d=>skill(i,d)):!skill(i);
        return b(H.name(k),'trick'+i,t[0]+' × '+left,off,' aria-label="'+escAttr(H.name(k)+'. '+t[1]+' '+left+' left.')+'"');
      }).join('');
      controls.innerHTML='<div class="sky-pad">'+['w','n','s','e'].map(move).join('')+
        (aiming>=0?'<div class="sky-o">'+b('Back','cancel')+'</div>':move('o'))+
        '<div class="sky-undo">'+b('Undo','undo','',!trip.past.length)+'</div><div class="sky-hint">'+
        b(hint?'Row it':'Hint',hint?'guide':'hint',hint?'To a find':'')+'</div></div>'+
        '<div class="sky-skills">'+tools+'</div><details'+(view?' open':'')+'><summary>Tricks and chart · '+trip.moves+' strokes</summary>'+
        crew.map(k=>text(H.name(k)+' · '+H.trick(k)[1])).join('')+text(renderMap(q))+'</details>'+
        '<div class="sky-skills">'+b('Rules','book')+b('Ship’s log','map')+b('Present','present')+'</div>';
      if(verb&&Object.hasOwn(B.dir,verb))chart.focus({preventScroll:true});
    }
    chart.tabIndex=0;
    chart.onclick=e=>{
      const r=chart.getBoundingClientRect(),q=trip.q;
      const x=Math.floor(((e.clientX-r.left)*216/r.width-A.ox)/A.tile),y=Math.floor(((e.clientY-r.top)*173/r.height-A.oy)/A.tile);
      if(x<0||y<0||x>=B.W||y>=B.H||!q.ribs)return;
      const a=x-B.X(q.i),b=y-B.Y(q.i);
      if(!a&&!b)return act(aiming<0?'o':'cancel');
      if(!a||!b)act(a?a<0?'w':'e':b<0?'n':'s');
    };
    controls.onclick=e=>{const btn=e.target.closest('[data-row]');if(btn&&!btn.disabled)act(btn.dataset.row);};
    root.addEventListener('keydown',e=>{
      const d=({ArrowLeft:'w',ArrowDown:'s',ArrowUp:'n',ArrowRight:'e',' ':'o',z:'undo',h:'hint'})[e.key];
      if(!d||e.key===' '&&e.target!==chart||!trip.q.ribs&&d!=='undo')return;
      e.preventDefault();e.stopPropagation();if(!e.repeat)act(d);
    });
    draw(root,()=>trip.q,()=>hint);
    keep(n,trip);refresh();chart.focus({preventScroll:true});
  }
  function victory(n,trip){
    const {moves,crew,q}=trip,s=S(),before=best(n),clean=q.ribs===q.max;
    const score={count:moves,crew,clean};
    const better=!before||before.count>moves||before.count===moves&&clean;
    const record=better?score:before;
    keep(n,null);
    s.update({best:{...s.state().best,[n]:record}});
    blip(4);
    const root=show(B.maps[n].name,'<span data-score="teacup"></span>'+canvas(216,173,'All cargo ashore')+
      text(finish[n])+fine(moves+' strokes · '+crew.map(H.name).join(', ')+(clean?' · Dry crossing':'')),[
      [n===8?'Listen':'Come ashore',()=>s.after(n,crew,!before),'ashore'],
      before&&['Another way through',()=>begin(n),'again','Best · '+record.count],['The ship’s log',log,'log']
    ],'sky');
    draw(root,()=>q,()=>false);
  }
  return {begin,best,resume};
})();
