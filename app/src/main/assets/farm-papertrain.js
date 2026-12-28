/* One finger taller. A working railway on the floor of the preschool.
   Track, points and old tickets live in the current household only. */
'use strict';
window.FarmPaperTrain=(()=>{
  const {get,open,show,text,fine,actions,canvas,animate,event}=FarmPage;
  const A=FarmPaperTrainArt,T=FarmPaperTrack;
  const age=()=>FarmYears.age(),mine=()=>!!FarmLife.household;
  const read=()=>mine()?get('papertrain',{}):{};
  const save=patch=>mine()&&FarmLife.merge({papertrain:{...read(),...patch}});
  const sound=notes=>FarmDevices.sound(notes);
  const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stamp=()=>'<span data-score="papertrain"></span>';
  const cloth=()=>get('loomRoom',{}).orders?.[1]?.cloth;
  const back=()=>[['Back to the railway',home,'home'],['Return to the present',()=>FarmDay.present(),'present','Your own house and time']];
  const names=['Red','Blue','Green','Plum'];
  const done=id=>!!read().ran?.[id];
  const upcoming=()=>T.plans.find(m=>!m.free&&!done(m.id))||T.byId.blank;
  function entry(){
    if(!mine())return;
    return ['One finger taller',home,'papertrain',read().current?'The children’s railway · '+T.byId[read().current]?.name:
      'Lay track and run a train between the cubbies.'];
  }
  function draw(root,fn,rate=84){
    let a;
    return animate(root,(p,n,d)=>{
      a??=FarmPlacesArt.kit(d.canvas);fn(a,n,d);
    },rate);
  }
  function stage(root,m,cast,year=age()){
    const still=quiet(),flags=cloth();
    draw(root,(a,n)=>A.stage(a,m,still?18:n,year,cast,flags,m.id==='points'),still?0:110);
  }
  const S=FarmPaperPeople({T,read,save,draw,back,board,open,stage,stamp,cloth,ride,home,age});
  function home(){
    if(!mine())return;
    const q=read(),count=T.plans.filter(m=>!m.free&&done(m.id)).length;
    const m=T.byId[q.current]||T.byId.yard;
    const root=show('One finger taller',stamp()+canvas(188,90,'A working paper railway, with flags from the loom and a giraffe beside the cubbies.')+
      text(age()>=8?'Under a little forest of coat hooks, the paper unrolls along creases somebody made years ago. Four names on the back of the ticket.':
        '“A tunnel,” says Pip, “should be one finger taller than your tallest passenger.” Daisy goes to get the giraffe.')+
      fine(count+' of 8 trains in. The paper keeps the tracks wherever you leave them.'),[
        [q.current?'Back to '+m.name:'Take the controls',()=>board(m),'start',q.current?'The rails on the last page':'A short run to the cubbies'],
        done(m.id)&&['Get off at this stop',()=>S.address(m),'station'],
        ['Choose a line',lines,'lines','Build tracks · dispatch trains · move the points'],
        ['Who’s at the other platform?',()=>S.passing(),'platform'],
        ['A fresh roll of paper',()=>board(T.byId.blank),'free',q.title||'Make your own route.'],
        Object.keys(q.parcels||{}).filter(k=>k!=='blank').length===8&&['The extra ticket',S.epilogue,'new'],
        ['Go to the cubbies','little-preschool','cubbies'],back()[1]
      ],'papertrain');
    stage(root,T.byId.long,['Pip','Luna','Daisy','Miko']);
  }
  function ride(m){if(mine())return done(m.id)?S.address(m):board(m);}
  function lines(){
    if(!mine())return;
    const m=upcoming();
    const root=show('The children’s timetable',stamp()+canvas(188,90,'A train passing through a row of coat hooks.')+
      fine('The first four trains need tracks. On the last four the rails are down and the signals are yours.'),[
        ...T.plans.map((p,i)=>[(p.free?'':(i+1)+' · ')+p.name+(done(p.id)?' ✓':''),()=>ride(p),'line-'+p.id,
          done(p.id)?'Visit the station or run it again.':p.short]),
        ...back()
      ],'papertrain');
    stage(root,m,['Nell','Ivo','Sal']);
  }
  function filing(){
    const m=T.byId.blank,q=read(),plan=T.empty(m,q.routes?.blank);
    const root=show('The page in the margin',stamp()+canvas(188,90,'Four children on the last page of the railway.')+
      text('The train goes from A6 to '+T.name(plan.path.at(-1))+'. There’s a place at the top of the page for its name.')+
      '<input maxlength="42" aria-label="Name the railway" placeholder="The window line" class="pt-input">',[
        ['Write it in',()=>{
          const title=root.querySelector('input').value.trim()||'The window line';
          if(save({title}))S.address(m);
        },'title'],['Try a different route',()=>board(m),'more'],...back()
      ],'papertrain');
    root.querySelector('input').value=q.title||'';
    stage(root,m,['Pip','Luna','Miko','Daisy']);
  }
  function board(m){
    if(!mine())return;
    save({current:m.id});
    const q=T.empty(m,read().routes?.[m.id]),still=quiet();
    const state={base:A.ground(m),cloth:cloth(),cargo:S.cargo(m),run:T.test(m,q),running:false,
      started:false,finished:false,pos:0,cursor:null,hint:null,spin:null};
    const root=show(m.free&&read().title?read().title:m.name,stamp()+
      '<div class="pt-brief">'+text(m.message)+(state.cargo?fine('On board · '+state.cargo.name):'')+'</div>'+
      canvas(A.W,A.H,'Eight columns A to H, six rows 1 to 6. '+m.message)+
      '<div class="pt-progress" role="status"></div><div class="pt-keys"></div>'+
      '<div class="pt-controls"></div><div class="pt-tools"></div>'+
      '<details><summary>How the paper train works</summary>'+text(m.mode?
        'Tap the arrows to change the points or turn the round tin lid. The train takes the light rails. Where two trains cross, leave one whole beat clear for the last carriage.':
        'Tap adjacent squares or draw along the grid. A tap farther along the same row or column lays several pieces. The letters are columns and the numbers are rows. Undo lifts the last piece.')+
        text('Run rolls the whole train. One beat moves it a single square. An unfinished run always stops safely. Your track and switch positions will be here when you come back.')+
        text('Keyboard · use the arrows to lay track. Backspace undoes the last piece. You can also use the named controls below the board.')+
        '</details>',[
          done(m.id)&&['Meet at the station',()=>S.address(m),'station'],
          ['Other trains',lines,'lines'],...back()
        ],'papertrain');
    const el=sel=>root.querySelector('.pt-'+sel),status=el('progress');
    const screen=root.querySelector('canvas');
    screen.tabIndex=0;screen.classList.add('pt-grid');
    const message=value=>{status.textContent=value;};
    let holding=null,previous=-1,lastBeat=-1,marks=0;
    function retain(){
      save({routes:{...read().routes,[m.id]:{path:q.path.slice(),turns:q.turns.slice(),wait:q.wait,color:q.color}}});
    }
    function sync(){
      state.run=T.test(m,q);
      state.started=state.running=state.finished=false;state.pos=0;state.hint=null;marks=0;lastBeat=-1;
    }
    function controls(part,rows,n=2){
      const area=el(part);
      const focus=area.contains(document.activeElement)?document.activeElement.dataset.choice:null;
      area.replaceChildren();area.style.setProperty('--pt',n);actions(rows,area);
      for(const b of area.children)if(b.dataset.choice===focus)b.focus({preventScroll:true});
    }
    function initial(){
      if(m.mode)return state.run.tracks.map((t,i)=>names[t.color]+' to '+T.name(m.trains[i].to)).join(' · ')+
        (m.delay?' · Blue waits '+q.wait:'');
      return m.free?('A6 → '+T.name(q.path.at(-1))+' · '+q.path.length+' squares'):T.arrived(m,q.path)?
        'The two platforms are connected. Run the train.':
        'Tap next to '+T.name(q.path.at(-1))+' · next stop '+T.name(T.wanted(m,q.path));
    }
    function build(){
      if(state.started)return;
      message(initial());
      if(m.mode){
        controls('keys',[
          ...m.switches.map((s,i)=>[(s.type==='wheel'?'Lid ':'Point ')+T.name(s.at),()=>setPoint(i),'turn'+i,
            'To '+T.name(T.active(m,q,i))]),
          m.delay&&['Blue waits '+q.wait,delay,'delay','Add a beat · up to '+m.delay]
        ],Math.min(3,m.switches.length+Number(!!m.delay)));
      }else{
        controls('keys',[[-8,'Up','up'],[-1,'Left','left'],[1,'Right','right'],[8,'Down','down']].map(([d,word,id])=>[
          word,()=>lay(q.path.at(-1)+d),id
        ]),4);
      }
      controls('controls',[
        ['Run',run,'go'],['One beat',beat,'beat']
      ]);
      controls('tools',[
        !m.mode&&['Undo',undo,'undo'],['Hint',hint,'hint'],['Clear',clear,'clear'],
        m.free&&['Paint · '+names[q.color],()=>{q.color=(q.color+1)%4;edit();},'paint']
      ],m.mode?2:3);
    }
    function edit(){
      sync();retain();build();
    }
    function clear(){
      Object.assign(q,T.empty(m));state.spin=null;state.cursor=null;edit();
    }
    function undo(){
      if(q.path.length>1)q.path.pop();state.cursor=null;edit();
    }
    function lay(n){
      if(m.mode||state.started)return;
      const at=q.path.at(-1);
      let error='';
      if(T.inside(n)&&(n%8===at%8||Math.floor(n/8)===Math.floor(at/8))){
        const delta=Math.sign(n-at)*(n%8===at%8?8:1);
        for(let i=0;i<8&&at!==n&&q.path.at(-1)!==n;i++){
          const before=q.path.at(-1);
          error=T.lay(m,q.path,before+delta);
          if(error||before===q.path.at(-1))break;
        }
      }else error=T.lay(m,q.path,n);
      state.cursor=null;
      if(at!==q.path.at(-1))edit();
      if(error){state.cursor=T.inside(n)?n:null;message(error);}
    }
    function setPoint(i){
      if(state.started)return;
      const place=m.switches[i];
      const [x,y]=A.xy(place.at);
      const angle=to=>{
        const [u,v]=A.xy(to);return Math.atan2(v-y,u-x);
      };
      const from=angle(T.active(m,q,i));
      q.turns[i]=(q.turns[i]+1)%place.options.length;
      const to=angle(T.active(m,q,i));
      const arc=Math.atan2(Math.sin(to-from),Math.cos(to-from));
      state.spin=still?null:{i,from,to:from+arc,pct:0};
      sound([place.type==='point'?4:7]);edit();
    }
    function delay(){
      if(!m.delay||state.started)return;
      q.wait=(q.wait+1)%(m.delay+1);edit();
    }
    function hint(){
      if(!m.mode){
        const v=T.hint(m,q.path);
        state.hint=v;
        message(v===null?'Time to run the train.':v===undefined?'This path has closed itself in. Undo a little or start fresh.':'Pip points to '+T.name(v)+'.');
        return;
      }
      if(state.run.good)return message('The route looks clear. Start the train.');
      const test=T.empty(m);
      let best;
      const choices=m.switches.reduce((p,s)=>p*s.options.length,1);
      for(let wait=0;wait<=(m.delay||0)&&!best;wait++){
        test.wait=wait;
        for(let c=0;c<choices;c++){
          let n=c;
          test.turns=m.switches.map(s=>{const v=n%s.options.length;n=Math.floor(n/s.options.length);return v;});
          if(T.test(m,test).good){best={...test};break;}
        }
      }
      if(!best)return;
      const i=best.turns.findIndex((n,i)=>n!==q.turns[i]);
      if(i>=0){
        const s=m.switches[i];state.hint=s.at;
        message('Try sending '+T.name(s.at)+' toward '+T.name(T.active(m,best,i))+'.');
      }else message('Try having blue wait '+best.wait+' extra beats.');
    }
    function stampTicket(){
      if(!state.run.good)return;
      retain();
      if(!done(m.id)){
        if(!save({ran:{...read().ran,[m.id]:age()}}))return;
        event('papertrain-'+m.id,m.arrival);
      }
      sound([0,4,7,12]);
    }
    function drive(){
      controls('keys',[]);
      if(state.finished){
        const success=state.run.good;
        message(success?m.arrival:state.run.reason);
        controls('controls',[
          success&&[m.free?'Name the railway':'Step off here',()=>m.free?filing():S.address(m),'arrive'],
          success&&!m.free&&['Next train',()=>board(upcoming()),'next'],
          ['Back to the tracks',()=>{sync();build();},'edit']
        ]);
        controls('tools',[]);return;
      }
      controls('controls',[
        [state.running?'Pause':'Continue',()=>{state.running=!state.running;drive();},'pause'],
        ['One beat',beat,'beat']
      ]);
      controls('tools',[['Back to the tracks',()=>{sync();build();},'edit']]);
    }
    function tick(pos){
      state.pos=Math.min(pos,state.run.stop);
      const k=Math.floor(state.pos+.00001);
      if(k!==lastBeat){
        lastBeat=k;
        const at=state.run.tracks.map(t=>names[t.color]+' · '+T.name(t.path[clamp(k-t.delay,0,t.path.length-1)]));
        message(at.join('  /  '));
        if(m.id==='drums'&&m.via.includes(q.path[k])){
          const tones=state.cargo?(state.cargo.pick?[2,0,2]:[7,11,14]):[0,4,7];
          sound([tones[marks++]]);
        }
      }
      if(state.pos>=state.run.stop-.000001){
        state.pos=state.run.stop;state.running=false;state.finished=true;
        stampTicket();drive();
      }
    }
    function run(){
      state.started=true;state.running=true;state.pos=0;drive();
      if(still)tick(state.run.stop);else tick(0);
    }
    function beat(){
      if(state.finished)return;
      state.started=true;state.running=false;drive();tick(Math.floor(state.pos)+1);
    }
    function useTile(n){
      if(n<0||state.started)return;
      if(m.mode){
        const i=m.switches.findIndex(s=>s.at===n);
        if(i!==-1)setPoint(i);
        else if(m.delay&&m.trains[1].from===n)delay();
        else message('Tap a round arrow or use the controls under the board.');
      }else lay(n);
    }
    function tile(e){
      const b=screen.getBoundingClientRect();
      return A.hit((e.clientX-b.left)/b.width*A.W,(e.clientY-b.top)/b.height*A.H);
    }
    screen.onpointerdown=e=>{
      if(e.button||holding!=null||state.started)return;
      e.preventDefault();screen.focus({preventScroll:true});
      holding=e.pointerId;screen.setPointerCapture(holding);previous=tile(e);useTile(previous);
    };
    screen.onpointermove=e=>{
      if(holding!==e.pointerId||m.mode)return;
      const n=tile(e);
      if(n!==previous){previous=n;useTile(n);}
    };
    screen.onpointerup=screen.onpointercancel=screen.onlostpointercapture=e=>{
      if(e.pointerId===holding)holding=null;
    };
    screen.onkeydown=e=>{
      if(state.started||m.mode)return;
      const dir={ArrowUp:-8,ArrowDown:8,ArrowRight:1,ArrowLeft:-1}[e.key];
      if(dir){e.preventDefault();lay(q.path.at(-1)+dir);}
      if(e.key==='Backspace'){e.preventDefault();undo();}
    };
    build();
    draw(root,(a,n)=>{
      if(state.spin&&state.spin.pct<1)state.spin.pct=Math.min(1,state.spin.pct+.24);
      if(state.running&&!state.finished)tick(state.pos+.18);
      A.board(a,m,q,state,still?0:n);
    },75);
  }
  function clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v));}
  FarmLife.register({papertrain:home});
  return {entry};
})();
