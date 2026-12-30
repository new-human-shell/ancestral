/* Everybody, hold still. Six lost negatives from the family sitting. The
   dogs' editorial board distinguishes an archival fact, a reconstruction
   and a drawing even when it can't decide which year's photograph it is. */
'use strict';
window.FarmBriarStories=(()=>{
  const {state,save,plates,room,rolls,event,map,visit,faces}=FarmBriar;
  const ui=()=>FarmElsewhere.ui;
  const card=(title,line,links=[],pic=null,note='')=>{
    const {canvas,action,panel,motion}=ui(),commands={};
    const buttons=links.filter(Boolean).map(([key,label,fn,green])=>{
      commands[key]=fn;
      return action(key,label,green?'green':'');
    }).join('');
    const body=(pic?canvas(pic.alt||title,pic.width||168,pic.height||76):'')+
      (line?'<p>'+esc(line)+'</p>':'')+(note?'<div class="away-pencil">'+esc(note)+'</div>':'')+
      '<div class="br-actions">'+buttons+'</div>';
    const root=panel(title,body,commands,'briar');
    if(pic){
      const image=root.querySelector('canvas'),draw=t=>FarmBriarArt.print(image,pic.key,pic,t);
      draw(0);
      if(pic.duration){
        if(matchMedia('(prefers-reduced-motion: reduce)').matches)draw(pic.duration);
        else motion(root,t=>{draw(Math.min(t,pic.duration));return t<pic.duration;});
      }
    }
    return root;
  };
  const close=['close','Keep walking',()=>closeModal()];
  const back=['map','Back fields map',map];
  const reader=()=>FarmYears.future()?'Luna':FarmLife.profile?.name||'Reader';
  const imprint=key=>({key:'plate',room:key,alt:room(key).title+' · a reconstruction from the family album'});
  const frames=[
    'The photographer asked Petie to leave his stick outside. Petie has complied. It extends through the front door and the back door at the same time.',
    'The two diaries share a binding. When the pages close, a pencil mark from one side leaves a faint impression on the other.',
    'A boat, an upturned dinghy and one extremely dry airman. The rescuers have started to hang the towels out to dry.',
    'Three dogs in a frame, moving too fast to count. Neither of the two surviving photographs looks like this. Archie labels this one “How it felt.”',
    'Jack crosses the road to let himself in. The dog in the window gets up and follows him. Oscar has been holding the door.',
    'In the fraction of a second the shutter is open, Roxy is on both sides of the fence.'
  ];
  function finish(key){
    const q=room(key);
    if(!plates().includes(key)){
      save({plates:[...plates(),key]});
      event(key,'A glass negative for the family sitting. '+q.mark+'.');
      window.FarmKeepsakes?.keep?.('briar-plate:'+key,q.title+' · Glass negative',frames[q.i]);
    }
    const count=plates().length,next=rolls.find(r=>!plates().includes(r.key));
    card(q.title,frames[q.i],[
      next?['next','Visit '+next.place.replace(/^The /,'the '),()=>visit(next.key),true]:['kitchen','Take them to the kitchen',()=>visit('kitchen'),true],
      ['edit','Add a caption',()=>editor(key)],back,close
    ],imprint(key),count+' / 6   ·   '+q.mark);
  }

  // Big Stick diplomacy. Walls and posts are closed rectangles in tile
  // coordinates. Every translation sweeps out a rectangle. A quarter-turn
  // sweeps two opposite circular sectors. Test the closest point of a post
  // in each sector, including corners missed by checking only end poses.
  const missions=[
    {title:'The cattle gate',w:13,h:11,r:2.03,start:[2,7,1],end:[10,3,0],
      walls:[[6,0,1,3],[6,4,1,7],[8,6,3,1]]},
    {title:'The bank vault',w:13,h:11,r:2.16,start:[3,8,1],end:[10,8,1],
      walls:[[6,0,1,3],[6,4,1,7],[7,6,3,1],[11,6,2,1],[0,6,2,2]]},
    {title:'A matter of protocol',w:17,h:13,r:2.29,start:[2,9,1],end:[14,9,0],
      walls:[[5,0,1,3],[5,4,1,9],[11,0,1,9],[11,10,1,3],[6,6,2,1],[9,6,2,1],[13,0,4,2]]}
  ];
  const steps={up:[0,-1,'↑'],left:[-1,0,'←'],turn:[0,0,'Turn'],right:[1,0,'→'],down:[0,1,'↓']};
  function move(m,at,dir){
    const [x,y,v]=at,[dx,dy]=steps[dir],turn=dir==='turn',u=x+dx,z=y+dy;
    const radius=m.r,pad=.095,rx=turn||!v?radius+pad:.39,ry=turn||v?radius+pad:.39;
    if(u-rx<-.5||u+rx>m.w-.5||z-ry<-.5||z+ry>m.h-.5)return null;
    for(const [i,j,w,h] of m.walls){
      // Relative to the center, expand each wall by the shaft thickness.
      const lo=i-x-.5-pad,hi=lo+w+2*pad,top=j-y-.5-pad,bot=top+h+2*pad;
      if(turn){
        for(const sx of [-1,1]){
          const sy=v?-sx:sx;
          if((sx>0?hi<0:lo>0)||(sy>0?bot<0:top>0))continue;
          const cx=Math.max(lo,-hi,0),cy=Math.max(top,-bot,0);
          if(cx*cx+cy*cy<=radius*radius)return null;
        }
      }else{
        const a=v?0:radius,b=v?radius:0;
        if(lo<=a+Math.max(0,dx)&&hi>=-a+Math.min(0,dx)&&top<=b+Math.max(0,dy)&&bot>=-b+Math.min(0,dy))return null;
      }
    }
    return [u,z,turn?1-v:v];
  }
  const same=(a,b)=>a.every((v,i)=>b[i]===v);
  function hint(m,pos){
    const q=[[pos,[]]],seen=new Set();
    for(const [at,route] of q){
      if(same(at,m.end))return route;
      if(seen.has(at.join()))continue;
      seen.add(at.join());
      for(const key of Object.keys(steps)){
        const to=move(m,at,key);
        if(to)q.push([to,[...route,key]]);
      }
    }
    return null;
  }
  // End gate model
  function court(i){
    const record=state().doors||[],first=record.findIndex(n=>!n);
    if(i==null&&record.length===3&&first<0){
      return card('The three treaties','The doors are all the same width they were before Petie started negotiating.',
        [...missions.map((m,j)=>['gate-'+j,m.title+' · '+record[j],()=>court(j)]),
         ['glass','See the negative',()=>finish('barn')],back,close],imprint('barn'));
    }
    if(i==null)i=record.length;
    const m=missions[i],saved=state().mission;
    const trail=saved?.index===i?saved.trail.slice():[m.start];
    const {action,panel,canvas,motion}=ui();
    const buttons=Object.entries(steps).map(([k,[,,label]])=>action(k,label,k==='turn'?'green':'')).join('');
    const root=panel((i+1)+' · '+m.title,canvas('Petie’s stick must fit the green slot. The red posts are solid.',m.w*10,m.h*10)+
      '<p role="status" class="br-comment">Fit the whole stick in the green slot. Allow room for the tips when you turn.</p>'+
      '<div class="away-controls">'+buttons+action('undo','Undo')+'</div>'+
      '<div class="br-actions">'+action('hint','Ask Archie')+action('reset','Start again')+'</div>',
      {...Object.fromEntries(Object.keys(steps).map(k=>[k,()=>advance(k)])),reset:()=>{save({mission:null});court(i);},
       undo:()=>{if(trail.length>1)trail.pop();keep();show();},
       hint:()=>{
         const route=hint(m,trail.at(-1));
         note.textContent=route?'Archie marks the next move. '+steps[route[0]][2]+'   ·   '+route.length+' left on this route.':
           'Even Archie can’t draw a path from here. Back up a step.';
       }},'briar-stick');
    const note=root.querySelector('[role=status]'),image=root.querySelector('canvas');
    let version=0;
    function keep(){save({mission:{index:i,trail}});}
    function paint(pos,contact=false){
      FarmBriarArt.print(image,'stick',{m,pos,i,contact});
    }
    function show(prev){
      const pos=trail.at(-1),current=++version;
      note.textContent='Petie has negotiated '+(trail.length-1)+' move'+(trail.length===2?'':'s')+'. Fit the stick on green.';
      if(!prev||matchMedia('(prefers-reduced-motion: reduce)').matches)return paint(pos);
      motion(root,t=>{
        if(current!==version)return false;
        const f=Math.min(1,t/.16);
        if(f===1){paint(pos);return false;}
        paint([prev[0]+(pos[0]-prev[0])*f,prev[1]+(pos[1]-prev[1])*f,prev[2]+(pos[2]===prev[2]?0:f)]);
      },30);
    }
    function advance(k){
      const prev=trail.at(-1),at=move(m,prev,k);
      if(!at){
        version++;paint(prev,true);
        note.textContent=k==='turn'?'A tip clips the corner on its way around. Back up and try the turn with room on both sides.':'The stick caught. The ambassador will negotiate everything but its length.';
        return;
      }
      if(trail.length>256)return note.textContent='Archie is out of graph paper. Undo a few moves or start again.';
      trail.push(at);
      if(!same(at,m.end)){keep();show(prev);return;}
      record[i]=Math.min(record[i]||Infinity,trail.length-1);
      save({doors:record,mission:null});
      if(i===2)return finish('barn');
      card('Terms accepted · '+(trail.length-1)+' moves',i===0?
        'Petie has agreed to pass through the gate end first. The gate, for its part, has agreed to remain open.':
        'The bank has accepted a deposit of one stick. There is some question as to whether both ends belong to the same account.',
        [['next','Next · '+missions[i+1].title,()=>court(i+1),true],['again','Try for fewer moves',()=>court(i)],close],imprint('barn'));
    }
    paint(trail.at(-1));
  }

  const leaves=[
    ['“If you pass our old gate on the way back from the shops, will you make the sound it used to make? I can’t quite remember.”',1,'A note tucked in the envelope addressed to Pipes.'],
    ['“It was easier to be afraid of a name. He had a face. I can still draw it.”',0,'The same ruled page as Charles’s memorial to a dog of the other side.'],
    ['A blot, a few illegible letters and three creases from a breast pocket. The postmark reads WILMINGTON.',1,'Piper lived near Mickey’s childhood home in Wilmington.'],
    ['Inside the back cover is a little drawing. Two circles, a wire and the outline of a long nose.',0,'A pair of spectacles. Charlie balanced them very low indeed.'],
    ['“The sound has stopped. Its absence sounds exactly like it.” The ink has gone through three sheets.',1,'Mickey wrote east of the fighting. The sound kept him awake.'],
    ['A field receipt bearing H. M. and a stamp from the Western Front. One replacement lens.',0,'Hancock Mahan. The second and third names were the ones that would fit.']
  ];
  function letters(i=state().letters||0,note=''){
    if(i===leaves.length){
      return card('A proposed photograph','Between the diaries lies a tiny drawing of two dogs sharing one blanket. It’s unsigned. The duty rosters put the boys on different fronts. Both died very young.',
        [['drawing','Keep it as a drawing',()=>file('Drawing')],['wish','File it under wishes',()=>file('A wish')]],
        imprint('wire'),'Two student editors are waiting to know which drawer to use.');
    }
    const [line,correct,hint]=leaves[i];
    function file(label){save({diaries:label,letters:0});finish('wire');}
    function choose(a){
      if(a!==correct)return letters(i,'Grandma turns it over. '+hint);
      save({letters:i+1});letters(i+1,hint);
    }
    card('The sorting office · '+(i+1)+' / 6',line,[
      ['charles','Charlie · west',()=>choose(0)],['mickey','Mickey · east',()=>choose(1)],
      ['hint','Hold up to the light',()=>letters(i,hint)],close
    ],{key:'letters',i,alt:'Two stacks with an unplaced paper between them.'},note||'Six loose leaves from a reconstruction. Put each in the right diary.');
  }
  // Two sets of bearings, with a drift between them. Any pair of the
  // three stations in a set locates a unique cell.
  const surveys=[
    {stations:[[1,5,'NE','1 · Buoy'],[7,5,'NW','2 · Launch'],[4,0,'S','3 · Beacon']],target:[4,2],initial:[2,3]},
    {stations:[[2,5,'NE','1 · Buoy'],[6,5,'N','2 · Launch'],[0,1,'E','3 · Beacon']],target:[6,1],initial:[4,2]}
  ];
  const bearing={NE:[1,-1],NW:[-1,-1],N:[0,-1],S:[0,1],E:[1,0]};
  const square=([x,y])=>'ABCDEFGHI'[x]+(y+1);
  function rescue(){
    const survey=state().survey||{i:0,heard:[]},q=surveys[survey.i];
    const cursor=survey.cursor||q.initial.slice(),{heard}=survey;
    const {action,panel,canvas}=ui();
    const names=q.stations.map((s,i)=>action('listen-'+i,s[3],heard.includes(i)?'green':'')).join('');
    const body=canvas('Chart A through I, rows 1 through 6. Take two bearings and aim at their intersection.',170,110)+
      '<div class="br-actions br-three">'+names+'</div>'+
      '<p class="br-comment" role="status"></p><div class="away-controls">'+
       action('up','↑')+action('left','←')+action('chart',survey.i?'Retrieve':'Flare','green')+
       action('right','→')+action('down','↓')+action('hint','Chart')+'</div>';
    const root=panel(survey.i?'The second tin':'Off Scotland · 1944',body,{
      ...Object.fromEntries(q.stations.map((s,i)=>['listen-'+i,b=>{
        if(!heard.includes(i))heard.push(i);
        b.classList.add('green');paint();
      }])),up:()=>move(0,-1),left:()=>move(-1,0),right:()=>move(1,0),down:()=>move(0,1),
      hint:()=>paint('Listen at any two stations. Tap the crossing of their lines or move the red sight with the arrows, then press '+(survey.i?'Retrieve.':'Flare.')),
      chart:()=>{
        if(heard.length<2)return paint('One line alone won’t do. Try two listening posts.');
        if(!same(cursor,q.target))return paint('Only water at '+square(cursor)+'. Where do the lines meet?');
        if(!survey.i){
          save({survey:{i:1,heard:[]}});
          return card('An empty sea','The flare lights up exactly the spot on the cuff. No dinghy. The port engine goes quiet. Yogi finds a second tin of soup.',
            [['tin','Turn the tin opener',rescue,true],close],imprint('signals'),
            'This was how his mother got Whiskers in from the far pasture.');
        }
        save({survey:null,retrieved:true});
        card('A familiar complaint','Two short barks, then a long protest. Yogi brings the launch alongside an overturned dinghy. Buddy seizes his friend by the scruff of the neck.',
          [['rub','Find a warm towel',()=>towels(0),true]],imprint('signals'));
      }
    },'briar-sea');
    const img=root.querySelector('canvas'),note=root.querySelector('[role=status]');
    function move(dx,dy){
      cursor[0]=Math.min(8,Math.max(0,cursor[0]+dx));cursor[1]=Math.min(5,Math.max(0,cursor[1]+dy));paint();
    }
    img.onclick=e=>{
      const b=img.getBoundingClientRect();
      cursor[0]=Math.round(((e.clientX-b.left)*170/b.width-18)/17);
      cursor[1]=Math.round(((e.clientY-b.top)*110/b.height-19)/16);move(0,0);
    };
    function paint(message){
      save({survey:{...survey,cursor}});
      FarmBriarArt.print(img,'chart',{q,heard,cursor,bearing});
      const directions=heard.map(j=>square(q.stations[j])+' → '+q.stations[j][2]).join('   ·   ');
      note.textContent=message||(heard.length?'Sight '+square(cursor)+'   ·   '+directions+'\n'+
        (heard.length<2?'Take a second bearing.':'Aim at the intersection. Then press '+(survey.i?'Retrieve.':'Flare.')):
        survey.i?'The dinghy drifted. Listen at two stations for Whiskers answering the tin opener.':'Buddy needs a position for the flare. Listen from two places, then tap where the lines cross.');
    }
    paint();
  }
  function towels(n){
    if(!state().retrieved){
      return card('At the stove','Three towels, getting warm. Buddy checks his watch. The launch should be here by now.',
        [['chart','Listen at the radio',rescue,true],close],imprint('signals'));
    }
    const lines=[
      'Whiskers looks up at you from under the towel. Every hair is sticking straight out. Buddy points at the row above the stove.',
      'Buddy lifts a corner of the second towel, frowns and replaces it. Whiskers turns over of his own accord.',
      'Half an hour after docking, a claw emerges from the laundry and gives the sign for another. Yogi takes you aside. “He always looks like that.”'
    ];
    card('The drying of an airman',lines[n],[
      n<2&&['another','Another towel',()=>towels(n+1)],
      ['done',n<2?'Ask Yogi about his hair':'Hang them up',()=>{save({towels:n+1});finish('signals');},true]
    ],{key:'towels',n,alt:'Captain Buddy and a heap of increasingly dry towels.'});
  }

  // The brothers get up to greet their friend whenever they can see him.
  // The blue camper screens a short stretch of his route. The timer runs
  // on commands, so the same photograph is possible at any reading speed.
  function timer(){
    const trail=(state().shutter||[[1,7,9,'start']]).slice(),tick=trail.length-1;
    const [b,y,w,mode]=trail.at(-1),ready=tick===4;
    const visible=mode!=='hide'&&[b,y,w].every(x=>x>=5&&x<=9)&&new Set([b,y,w]).size===3;
    const proceed=(mode,n)=>{
      const x=Math.min(11,b+n),approach=pos=>mode==='hide'?pos:pos+Math.sign(x-pos);
      save({shutter:[...trail,[x,approach(y),approach(w),mode]]});timer();
    };
    const reset=()=>{save({shutter:null});timer();};
    const seen=ready?(visible?'The shutter catches all three in the frame, just before the brothers knock Buddy over.':
      mode==='hide'?'Two dogs and a very attractive rear window. Buddy is behind it.':
      'A fine photograph of the place the brothers got up from. Try hiding behind the camper for part of the run.'):
      'Buddy has '+(4-tick)+' beats. Get three dogs in three different yellow spaces. When they can see Buddy, the brothers move one step toward him.';
    const root=card('Sunday · 1973',seen,[
      !ready&&['walk','Walk one',()=>proceed('walk',1)],
      !ready&&['run','Run two',()=>proceed('run',2)],
      !ready&&b<5&&['hide','Behind camper · one',()=>proceed('hide',1)],
      !ready&&['wait','Wait',()=>proceed('wait',0)],
      ready&&visible&&['keep','Keep the blur',()=>{save({shutter:null});finish('garden');},true],
      tick&&['undo','Undo',()=>{save({shutter:trail.slice(0,-1)});timer();}],
      tick&&['reset','Wind it up again',reset]
    ],{key:'camera',height:102,tick,b,y,w,mode,prev:trail.at(-2),duration:.48,
      alt:'Buddy '+b+', Yogi '+y+', Whiskers '+w+'. Frame covers 5 to 9.'},
      'Buddy '+b+'   ·   Yogi '+y+'   ·   Whiskers '+w+'   ·   Frame 5–9');
    root.querySelector('canvas').classList.add('br-focus');
  }

  const bends=[[0,2],[0,2],[0,1],[1,2],[0,2],[0,3],[0,1],[0,2],[0,2]];
  const startTurns=[0,1,0,2,0,0,0,0,1];
  function trace(turns){
    const roads=bends.map((ports,i)=>ports.map(p=>(p+turns[i])%4));
    const path=[];let at=0,enter=3,won=false;
    while(!path.includes(at)){
      const exits=roads[at];
      if(!exits.includes(enter))break;
      path.push(at);
      const out=exits[Number(exits[0]===enter)];
      if(at===8&&out===1){won=true;break;}
      const x=at%3+[0,1,0,-1][out],y=Math.floor(at/3)+[-1,0,1,0][out];
      if(x<0||x>=3||y<0||y>=3)break;
      at=x+y*3;enter=(out+2)%4;
    }
    return {path,roads,won};
  }
  function comic(){
    const turns=(state().turns||startTurns).slice(),route=trace(turns);
    const count=route.path.length,commands={reset:()=>{save({turns:null});comic();},
      finish:()=>{save({turns:null});finish('woods');},hint:()=>{
        const ideal=[1,1,2,0,1,0,0,1,1];
        const n=turns.findIndex((v,i)=>(v-ideal[i])%(bends[i][1]-bends[i][0]===2?2:4)!==0);
        if(n!==-1)note.textContent='Archie points to panel '+(n+1)+'. Rotate until the line runs '+['east','east','south','south','west','west','east','east','east'][n]+'.';
      }};
    const {canvas,panel,action}=ui();
    const keys=turns.map((v,i)=>{
      commands['panel-'+i]=()=>{
        turns[i]=(v+1)%4;save({turns});comic();
      };
      return action('panel-'+i,(i+1)+' · '+route.roads[i].map(q=>'↑→↓←'[q]).join(''),route.path.includes(i)?'green':'');
    }).join('');
    const root=panel('The way home',canvas('Nine panels. Connect the arrow on the left to the window on the right.',166,126)+
      '<p class="br-comment" role="status">'+(route.won?'Jack found the window. Unfortunately he’s decided to wait here for himself to get back.':
       'Tap a panel to rotate it. Join the left arrow to the window at bottom right. Jack made it through '+count+' of 9.')+'</p>'+
      '<div class="br-actions">'+(route.won?action('finish','Open the front door','green'):action('hint','Ask Archie'))+action('reset','Shuffle')+'</div>'+
      '<details class="br-panels"><summary>Turn a panel by number</summary><div class="br-actions br-three">'+keys+'</div></details>',
      commands,'briar');
    const img=root.querySelector('canvas'),note=root.querySelector('[role=status]');
    img.classList.add('br-focus');
    FarmBriarArt.print(img,'comic',route);
    img.onclick=e=>{
      const box=img.getBoundingClientRect();
      const x=Math.floor(((e.clientX-box.left)*166/box.width-20)/42),y=Math.floor((e.clientY-box.top)*3/box.height);
      if(x>=0&&x<3&&y>=0&&y<3)commands['panel-'+(x+3*y)]();
    };
  }

  // Oakhurst. The committee's orders are local story props. Nothing is
  // purchased from the household accounts.
  function fence(){
    const stage=state().fence||0;
    const titles=['The Oakhurst committee','Two fences','Motion to close all doors','Request for bids','Installation','Test result'];
    const notes=[
      'The secretary asks for a modest wooden fence. Roxy brings a stick and places it carefully between the surveyor’s feet.',
      'Roxy has cleared our fence, crossed the street and cleared the neighbor’s fence. The committee congratulates itself on having selected such a sound fence.',
      'The second fence is taller than the first. Roxy jumps back over it to see how the paperwork is coming along.',
      'The house is sealed. Roxy is asleep on the doormat, outside. The committee has received one bid for a self-calibrating four-beam terrier containment system.',
      'A truck backs up to the swing. The technician asks you to light all four lamps. Each switch also flips its neighbors.',
      'The technician signs for the installation. Roxy is on the other side of the street. She has been holding the pen in her mouth for the last ten minutes.'
    ];
    const choices=[];
    const next=()=>{save({fence:stage+1});fence();};
    const lamps=state().lamps||0,doors=state().shut||0;
    let note='';
    if(stage<2)choices.push(['raise',stage?'Raise it to six feet':'Build the fence',next,true]);
    if(stage===2){
      for(const [i,name] of ['Front','Kitchen','Screen'].entries())choices.push(
        ['door-'+i,(doors&(1<<i)?'✓ ':'')+name,()=>{save({shut:doors^(1<<i)});fence();},!!(doors&(1<<i))]);
      if(doors===7)choices.push(['inspect','Check the doormat',next,true]);
    }
    if(stage===3){
      note='Estimate   $8,417,203.14 in imaginary county funds. Includes one pen.';
      choices.push(['order','Accept the bid',next,true]);
    }
    if(stage===4){
      for(let i=0;i<4;i++)choices.push(['beam-'+i,(lamps&(1<<i)?'Lit':'Off')+' · '+(i+1),()=>{
        save({lamps:lamps^[3,7,14,12][i]});fence();
      },!!(lamps&(1<<i))]);
      if(lamps===15)choices.push(['test','Complete installation',next,true]);
      else{
        note='Starting dark, the two switches on the ends would cover the whole yard.';
        choices.push(['dark','Power down',()=>{save({lamps:0});fence();}]);
      }
    }
    if(stage===5)choices.push(['throw','Throw her the stick',()=>{
      save({socks:Math.max(1,state().socks||0)});finish('yard');
    },true],['inspection','Inspect the laundry',()=>socks()]);
    card(titles[stage],notes[stage],[...choices,close],
      {key:'fence',height:92,stage,lamps,doors,duration:2.4,alt:'Roxy crosses the red line at Oakhurst.'},note);
  }
  function socks(){
    const n=state().socks||0;
    const notes=[
      'Two red uniforms. Four long white tube socks. At the bottom of the basket a nose is showing through the wicker.',
      'Three and a half tube socks. The half ends just below the red stripe. There is a small wet patch on the lawn.',
      'Two socks. Each belongs to a different pair. From the point of view of the sporting goods store there are now two separate emergencies.',
      'One. Dad has hung it on the line by itself. Somebody has stationed a chair directly under the sock.',
      'No socks. There is one dog, asleep, as far from the laundry as the house allows.'
    ];
    card('Soccer kit · Oakhurst',notes[n],[
      n<4&&['count','Count again',()=>{save({socks:n+1});socks();}],
      n===4&&['laundry','Next wash',()=>{save({socks:0});socks();}],
      ['yard','Find Roxy',fence],close
    ],{key:'socks',n,alt:'The basket and a decreasing number of socks.'});
  }
  // The storybook bank has its own ledger. Interest is measured in
  // fetches, never cash. A deposit survives reloading and changing dates.
  function deposit(){
    const ledger=state().bank||{},held=ledger.asset,today=ui().day(FarmDay.time());
    const days=Math.min(30,Math.max(0,today-(ledger.since??today)));
    const amount=(ledger.fetches||0)+(held==='ball'?days+1:0);
    const put=asset=>{save({bank:{...ledger,asset,since:today}});deposit();};
    const take=()=>{
      save({bank:{fetches:amount,withdrawn:held}});
      if(held==='steak')event('bank','The bank paid out a receipt for a steak, with gravy.');
      deposit();
    };
    const pay=()=>{
      save({ribbon:true,bank:{...ledger,asset:null,withdrawn:'ribbon',fetches:amount-3}});
      event('ribbon','Petie put a blue ribbon on the family portrait.');deposit();
    };
    const line=held==='ball'?'Petie rolls the tennis ball a little way out of the vault. Then he runs after it and puts it back. The interest is palpable.':
      held==='steak'?'The deposit has been accepted. The door of the vault has a small, excellent smell.':
      ledger.withdrawn==='steak'?'The bank presents your receipt. The steak is accounted for under “Staff meals.”':
      ledger.withdrawn==='ribbon'?'Petie asks for it back. He thinks it goes with his tie. Grandma knots it firmly to the frame.':
      'In his comics, Archie gave Petie a bank. Petie runs it from inside the vault. What would you like to put away?';
    card('A small branch bank',line,[
      !held&&['ball','One tennis ball',()=>put('ball')],
      !held&&['steak','One steak',()=>put('steak')],
      held&&['withdraw','Withdraw deposit',take,true],
      !held&&!state().ribbon&&amount>=3&&['ribbon','Frame ribbon · 3 fetches',pay,true],
      ['map','The sitting',map],close
    ],{key:'bank',held,alt:'Petie at the counter of his bank.'},
      'Balance   '+amount+' fetches. A ball earns one on deposit and one each day, up to 30 days.'+(!state().ribbon?' A ribbon for the family portrait costs three.':''));
  }

  const facts={
    deed:['The Waxhaw deed','The deed says Briarwood Farm. Petie can name every rut between here and the old road. On his school record the address is in New York City. He has made a remarkably thorough study of his holiday destination.'],
    boots:['Property recovered','Three men arrived wearing boots and left carrying shoes. Six boots were booked into evidence. The county has heard from the left foot of one claimant.'],
    correction:['A letter to the editor','Catherine has written to the county about a story involving Petie. She objects to the adjective “stray.” Where, she asks, do they think she keeps her good dishes? The next printing includes a house.'],
    west:['Western Front','A reconstruction of Charlie’s spectacles. Someone has drawn the face of another dog reflected in the left lens. In his diary Charlie kept returning to the thought that this stranger might have been his brother.'],
    east:['Eastern Front','Mickey’s diary is open to a page about a sound he can’t forget. One corner is folded over a note from Piper. She kept the other half in Wilmington.'],
    pocket:['A breast pocket','Piper’s writing paper has a green border. She bought one box in Wilmington. There were twenty-four sheets. She used one on a dog who lived right down the street.'],
    roster:['The reconstruction','The caption says they met. Charlie’s duties were in the west. Mickey’s were in the east. The photographer’s mark is the same as the one under Archie’s cartoons.'],
    cuff:['A very short string','The pencil is tied to the telephone. It reaches Buddy’s left wrist. The log, half a foot further away, was apparently filled in later.'],
    medal:['Service record','Buddy’s promotion to Golden Retriever has been entered on his birth certificate. The file also contains a St. Christopher medal belonging to Whiskers. No two observers agree on who is pictured on it.'],
    dispute:['The rank of Buddy Tillotson','The damp cuff is marked Sgt. Tillotson. The account of the operation calls him Captain throughout. The cuff has shrunk since 1944. This may account for the loss of rank.'],
    volkswagen:['Sunday drivers','Buddy always takes the wheel. In the mirror you can see Yogi on the wrong side of the van, cheerfully waving people past. There are flower petals in the glove compartment.'],
    collars:['Two floral collars','One smells of marigolds, one of petrol. In the wartime portrait Whiskers stood at the left. In this one, he has stepped across to lean on his brother.'],
    pond:['Wood Stock Full','Buddy went into the pond and waited for a stick to fetch him. The stick made a start, then a duck altered the current. By supper it had reached his knee.'],
    quote:['Attributed to Yogi','“I have no objection to being quoted. I would just occasionally like to go first.”\n\nArchie pencilled this into the margin yesterday. There is nothing in the archive to suggest Yogi ever said it.'],
    negative:['Jack in the woods','Oscar has a very particular black patch over one ear. Once you’ve seen it, you can find him in a photo the size of a postage stamp. Somebody has written JACK on the sleeve anyway.'],
    window:['Through the window','Jack sits opposite his own portrait. Someone gets up to draw the curtains. He waits outside until they have left a little gap.'],
    bark:['Five trees','From the left, Archie has labelled them FIRST, SECOND, THIRD, FOURTH and THE PROBLEM. The last one has a familiar little tooth mark at about ankle height.'],
    street:['Old road','Jack’s house is number 14. Number 14 across the street is a reflection in the plate-glass window of a shop that has long since closed.'],
    swing:['June 4','You can hear the kitchen door and then, very faintly, “I thought you had her.” There’s a red thread caught in the screw that holds the seat.'],
    cap:['Roxy at the wheel','A balloon hat beside a pair of sunglasses. In the original photograph Roxy wears the hat. Archie gives her both, and the keys.'],
    visitor:['Another fence','The neighbor says Roxy has never been a problem. She arrives, she collects the ball, and most days she brings it back.'],
    kettle:['Grandma at the sink','“It’s funny. You try to collect a picture of every dog, you get all sorts of other things. Wallpaper. People’s knees. The old stove. Who would ever remember to take a picture of the stove?”']
  };
  const voices={
    petie:['Petie offers you the end of a stick. The other end is still in the barn.','He raises his monocle. There’s a new stick on the counter and a little space for your initials.'],
    charles:['Charlie peers at a loose page through his round spectacles. It mentions a broken lens. Does it belong in his diary or Mickey’s?','He folds the leaf until the picture inside it touches the words. He puts it back.'],
    mickey:['Mickey nudges two diaries toward you. The loose sheets slipped out when he went looking for Piper’s letter. One diary belongs to Charlie. Can you sort out whose pages are whose?','Mickey closes his diary. You can still see a corner of Piper’s letter where he marked the page.'],
    piper:['Piper recognizes the postmark on a letter in the pile. She sent it to Mickey from Wilmington. That page goes with his diary.','She has written “Dear Mick” on the back of an old railway timetable. A whole new letter.'],
    buddy:['Buddy paws at the radio. Two stations have heard Whiskers calling for help. Their bearings should tell you where to send the boat.','Buddy has lined the medals up in order of importance. The tin opener comes first.'],
    whiskers:['Two short barks. He watches you closely to see whether you need the third one.','Whiskers turns onto the side that has had fewer towels.'],
    yogi:['He draws a line across the chart with his nose. The navigator measures from the end of the wet patch.','Yogi reaches over and switches off the engine. You can hear his brother breathing in the next bunk.'],
    oscar:['He trots down the path and doubles back to check you’re still there. You realize you’ve been calling him by the wrong name.','Oscar puts one paw on the corner of the right picture.'],
    jack:['Jack has stopped across the road from his house. The light’s on. Surely he must be in.','You can see him through the window, patiently waiting for you to come home too.'],
    archie:['Archie has drawn a little picture of himself drawing a little picture of Jack. He’s looking for a smaller pencil.','The newest strip is a full-page Sunday. Jack’s inside the house in every single panel.'],
    roxy:['You have walked all the way across the field to meet Roxy. Roxy has walked the same distance in the opposite direction, twice.','Roxy has brought a stick over the fence. She wants to know whether you’re allowed out.']
  };
  function meet(dog,key){
    if(key==='kitchen')return expose();
    const own=key==='fields'?rolls.find(q=>q.key!=='garden'&&({
      petie:'barn',roxy:'yard',jack:'woods'
    })[dog]===q.key):room(key);
    const gardenLines={
      buddy:'Buddy tries to explain the concept of a self-timer. The brothers are so pleased to see him they keep getting up.',
      yogi:'Yogi is wearing his driving glasses. He’d like to see if you can find the driver in either of Buddy’s pictures.',
      whiskers:'Whiskers rests his head on his brother’s shoulder. A little way off you hear the shutter being wound.'};
    const done=plates().includes(own.key);
    const copy=key==='yard'&&dog==='oscar'?'Oscar sits outside the gate. He looks up just in time to see Roxy sail over it.':
      key==='garden'&&done?'Buddy finally made it into the picture. All three are sitting together by the blue camper.':
      key==='garden'?gardenLines[dog]:voices[dog][Number(done)];
    const known=state().met||[];
    if(!known.includes(dog))save({met:[...known,dog]});
    card(faces[dog],copy,[
      ['task',done?'Play again · '+own.place:own.task,()=>use(own.action,own.key),true],
      ['record','Read about '+faces[dog],()=>FarmAlbum.dog(dog,FarmDay.time())],
      key==='fields'&&['visit','Visit '+own.place.replace(/^The /,'the '),()=>visit(own.key)],
      close
    ],{key:'portrait',dog,alt:faces[dog]+' in the back fields.'});
  }

  const captions=[
    ['A visitor from New York','A local informant of extraordinary confidence'],
    ['Separate fronts','Two pages in the same binding'],
    ['Sergeant Tillotson · cuff','Captain Tillotson · station log'],
    ['An accident of light','The photographer comes into view'],
    ['Oscar · corrected in pencil','Jack · a label on Oscar’s sleeve'],
    ['A successful installation','An unsuccessful fence']
  ];
  function editor(key){
    if(!key){
      const slips=state().slips||{};
      return card('The editors’ desk','Grandma slides six pairs of captions across the table. Whichever you put on top, the other goes in the sleeve behind it.',
        [...rolls.map(q=>['slip-'+q.key,(slips[q.key]!=null?'✓ ':'')+q.title,()=>editor(q.key)]),['tray','Go to the enlarger',expose,true],close]);
    }
    const q=room(key),slips=state().slips||{},answers=captions[q.i];
    const keep=choice=>{
      const added={...slips,[key]:choice};
      save({slips:added});
      if(Object.keys(added).length===rolls.length)event('editor','The editors filed all twelve captions behind six pictures.');
      card('Filed · '+q.title,answers[choice],[['edit','Next file',()=>editor(rolls[(q.i+1)%6].key)],['tray','Enlarger',expose],close],
        imprint(key),'On the reverse   '+answers[1-choice]);
    };
    card(q.title,'Which slip goes on top?',
      [...answers.map((label,j)=>['claim-'+j,label,()=>keep(j),slips[key]===j]),['desk','Other files',()=>editor()],close],
      imprint(key),'Both accounts stay in the album.');
  }
  const seams=['Start','Postmark','Cuff','Wheel','Road','Window','End'];
  function expose(){
    const found=plates(),s=state();
    if(s.sitting)return portrait();
    if(found.length<6){
      const missing=rolls.filter(q=>!found.includes(q.key));
      return card('A hundred years of light','The enlarger has six slots. Each one wants a glass negative. Archie has marked the empty ones on your field map.',
        [...missing.map(q=>['visit-'+q.key,'Visit '+q.place.replace(/^The /,'the '),()=>visit(q.key)]),back,close],
        {key:'map',done:found,alt:'Your six stops across the fields.'},missing[0].place+'   ·   '+missing[0].task);
    }
    const strip=s.strip||[],n=strip.length;
    const {action,panel,canvas}=ui(),commands={back:()=>{save({strip:strip.slice(0,-1)});expose();},
      clear:()=>{save({strip:[]});expose();},light:()=>{
        if(n!==6)return;
        save({sitting:true,by:reader(),at:FarmLife.get('age',3)});
        event('sitting','Six pieces of glass made a photograph that took a hundred years.');
        portrait(true);
      }};
    const body=canvas('Six frames being aligned on the kitchen table.',168,66)+
      '<p role="status">'+(n===6?'The perforations line up. Ready for the light.':
      'Match the right edge of one piece of glass to the left edge of the next. Find “'+seams[n]+'” on the left.')+'</p>'+
      '<div class="br-rolls">'+[4,2,5,0,3,1].filter(i=>!strip.includes(i)).map(i=>{
        commands['plate-'+i]=()=>{
          if(i!==n){note.textContent='The edges overlap. Find “'+seams[n]+'” on the left.';return;}
          save({strip:[...strip,i]});expose();
        };
        return '<button type="button" class="btn" data-away="plate-'+i+'"><span>'+esc(rolls[i].place)+'<small>'+seams[i]+' → '+seams[i+1]+'</small></span></button>';
      }).join('')+'</div><div class="br-actions">'+(n===6?action('light','Switch on the enlarger','green'):'')+
      (n?action('back','Lift one')+action('clear','Take them out'):'')+'</div>';
    const root=panel('The kitchen darkroom',body,commands,'briar'),note=root.querySelector('[role=status]');
    FarmBriarArt.print(root.querySelector('canvas'),'strip',{strip});
  }
  function portrait(first=false){
    const s=state(),future=FarmYears.future()&&s.at<28;
    const label=future?'Luna turns the picture over. Her finger fits in a little smudge beside '+s.by+'’s name.':'Grandma studies the family picture. “Look,” she says. “The stove.”';
    const responses=[
      future&&!s.later&&['sign','Leave your thumbprint',()=>{
        save({later:true});event('grown','Luna left her thumbprint on the back of the family sitting.');portrait();
      },true],
      ['notes','Turn the photograph over',()=>{
        const rows=rolls.map(q=>{
          const j=s.slips?.[q.key]??0;
          return q.date+'   ·   '+captions[q.i][j]+'\n    '+captions[q.i][1-j];
        });
        card('Two sides of the glass',rows.join('\n\n'),[
          ['front','Turn it back',()=>portrait()],['editor','Editors’ desk',()=>editor()],close
        ],null,'Filed by '+s.by+(s.later?' and Luna':'')+'. '+(s.diaries||'Drawing')+' kept between the diaries.');
      }],['again','Develop it again',()=>portrait(true)],['album','Grandma’s album',()=>FarmAlbum.photo(0,FarmDay.time())],close];
    card('The Russell family sitting',label,responses,
      {key:'portraitAll',height:110,duration:first?4.2:0,ribbon:s.ribbon,later:s.later,
       alt:'Eleven dogs in front of the old kitchen. The glass shows the blue camper, the boats and the fence.'},
      s.later?'In Luna’s handwriting   “I remember this stove. I’ve never seen this stove.”':
        'The shutter caught them all in the same fraction of a second. Each of them supplied a different second.');
  }

  const tasks={court,letters,rescue,timer,comic,fence,socks,deposit,'negative-tray':expose,editor,
    album:()=>FarmLife.open('loose-prints'),towels:()=>towels(0)};
  function use(id,key){
    if(tasks[id])return tasks[id]();
    const [title,line]=facts[id],q=room(key);
    const marks=state().seen||[];
    if(!marks.includes(id))save({seen:[...marks,id]});
    const dossier=({deed:'petie',correction:'petie',west:'charles',east:'mickey',pocket:'piper',quote:'yogi',dispute:'buddy',
      medal:'whiskers',negative:'oscar',street:'jack',cap:'roxy'})[id];
    const img=dossier?{key:'portrait',dog:dossier,alt:faces[dossier]+' in the family papers.'}:q?imprint(key):null;
    card(title,line,[
      q&&['task',plates().includes(key)?'Play again · '+q.place:q.task,()=>use(q.action,key),true],
      id==='kettle'&&['album','Grandma’s album',()=>FarmAlbum.grandma(FarmDay.time())],
      id==='kettle'&&['home','Visit Grandma’s house',()=>FarmGame.visitPlace('grandma')],
      id==='medal'&&['service','The award case',()=>card('Medal of service','One for a bearing, one for a recovery, and one for being so exceptionally easy to find by the second tin.',[close],{key:'medals'})],
      q&&['slip','Compare the captions',()=>editor(key)],close
    ],img);
  }
  function family(key,t=FarmDay.time(),person){
    const today=FarmDogs.day(t),s=state();
    const link=(id,label)=>[id,label,()=>family(id,t)];
    const abbey=link('abbey','Look at Abbey’s photos');
    const bay=link('eileen','Read Eileen’s postcard');
    switch(key){
      case 'beth':
        return card('Beth',s.eggs===today?'“Three eggs? I counted two. Where’d you find the other one?”':
          '“See the green house through that window? That’s my mother’s. Go around the pond and you’ll come right out by her porch.”',
          [link('house','Did you build this place?'),abbey,bay,close]);
      case 'house':
        return card('Beth','“Jerry and I did. There’s a picture of us standing in the doorway before we had a door. Or much of a wall.”',
          [link('notch','How’d you fit the logs together?'),abbey,close]);
      case 'jerry':
        return card('Jerry','“Hold your hand right here where these two logs meet. Feel how tight that is? Beth and I cut every one of those by hand.”',
          [link('notch','Look at the corner'),link('hearth','Sit by the fire'),close]);
      case 'notch':
        return card('The corner','There’s a little hollow cut into the underside of each log. The one below fits inside it. At the very back of the notch you can still feel the pencil line.',
          [link('house','Ask Beth about the house'),close]);
      case 'abbey':
        return card('Abbey','Beth turns the page. “She did gymnastics. You’d sit there holding your breath the whole time she was on that beam.”',
          [today>=20110806&&link('recent','Turn the page'),bay,close],
          {key:'beam',alt:'Abbey balancing on the beam in the gym.'},'October 21 · Abbey’s birthday');
      case 'recent':
        return card('Abbey and Stephen',today>=20180206?
          '“They live in Rocky River, Ohio. Abbey teaches yoga now. First thing she tells you to do is breathe.”':
          'A photograph slips out of the wedding invitation. Beth turns it over so you can read the date.',
          [link('abbey','Back to the beam'),close],{key:'abbey',alt:'Abbey in a green dress and black sunglasses.'},
          'Abbey and Stephen · Married August 6, 2011');
      case 'eileen':
        return card('Eileen’s postcard','“See the little white house? Go down the hill from there. I’ll meet you by the water.”',
          [['bay','Visit Eileen in Bodega Bay',()=>FarmBodega.visit(),true],close],
          {key:'bay',alt:'Sailboats off a green headland in Bodega Bay.'},'Bodega Bay, California');
      case 'chris':
        if(person.age<3)return card('Chris','Chris reaches for the shiny button on your sleeve.',[close]);
        if(person.age<18)return card('Chris','“Wanna see the chickens? Come on. I’ll show you where they hide the eggs.”',[close]);
        return card('Chris','“My mom took this one. I’d just put the pack on. I hadn’t even made it off the porch.”',
          [link('service','Is that your Air Force pack?'),abbey,close],{key:'trail',alt:'Chris with his dark green hiking pack.'});
      case 'service':
        return card('Chris','“No, that’s my hiking pack. When I was in the Air Force I got real good at packing light. Then I’d come home and Mom would fill it up with food.”',
          [abbey,bay,close]);
      case 'hearth':
        return card('By the fire','The clock ticks. Through the window you can see the green house on the other side of the pond.',
          [link('house','Ask about the cabin'),bay,close]);
      case 'hens':
        if(s.eggs===today)return card('The chicken coop','One hen checks the empty scoop. Then she checks your other hand.',[close]);
        if(s.hens!==today)return card('The chicken coop','A red hen stands on the lid of a tin marked FEED. Five more hurry over when you lift it.',
          [['feed','Scatter a scoop of feed',()=>{save({hens:today});family('hens',t);},true],close]);
        return card('The chicken coop','While the hens are busy, you find two eggs together in the straw. A third is tucked behind the feed tin.',
          [['collect','Take all three to the cabin',()=>{save({eggs:today});closeModal();visit('cabin');},true],close]);
      case 'eggs':
        return card('The kitchen table',s.eggs===today?
          'Beth lifts the smallest egg. “Behind the feed tin? I’ve been looking for that nest for a week.”':
          'Beth sets a basket on the table. “Would you check for eggs? The coop’s just to the right of the cabin.”',
          [s.eggs===today&&abbey,close]);
    }
  }
  return {use,meet,expose,family};
})();
