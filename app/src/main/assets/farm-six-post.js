/* Hoggard's mail slot has a door on each side. The two sides happen to be
   twenty-one years apart. Move either friend, leaving the other where he is. */
'use strict';
window.FarmSixPost=(()=>{
  const names=['Jason','Jarrod'],years=[2005,2026],dirs={up:[0,-1],left:[-1,0],right:[1,0],down:[0,1]};
  const arrows={up:'↑',left:'←',right:'→',down:'↓'};
  // @ starts, $ pickup, M two sides of one box, X destination, * lost note.
  // A switch belongs to the other side's shutter. Tracks cross gaps both ways.
  // No timers. The one on a switch will wait as long as his friend needs him.
  const stops=[
    {
      name:'The other side',parcel:'Photo',sender:0,song:'archive',
      intro:'“Dude, I see your hand in my mailbox.” Find the photo. Walk it to the blue box and see what comes out in 2026.',
      paper:'“I’m back in town. You guys still over at Bryan’s?”',
      rooms:[[
        '@..##...M',
        '##..#.#.#',
        '*#..#.#..',
        '...#..##.',
        '.#...#.$.',
        '...#.....'
      ],[
        'X..#....M',
        '.#.#.#.#.',
        '.#...#.#.',
        '.#####.#.',
        '...#...#.',
        '.#...#.#@'
      ]]
    },{
      name:'Faculty boxes',parcel:'Key',sender:1,song:'archive',enemy:18,
      intro:'The office key is still on the hook in 2026. Switch to Jason. Stand on A to let Jarrod through.',
      paper:'“I got the job. Don’t tell anybody. Okay, tell Jason.”',
      rooms:[[
        '...B...M.',
        '.#.#.###.',
        'a..#....X',
        '##.#.####',
        '@..#....*'
      ],[
        '@..#...M.',
        '##.#.###.',
        '.#A#.##.$',
        '..!..##.#',
        '.###.b..#'
      ]]
    },{
      name:'The loading dock',parcel:'Film',sender:0,song:'fountain',enemy:32,
      intro:'Somebody ordered a second set of prints. Get the film to Jarrod. Walk onto a track to ride the cart.',
      paper:'“I’ve got an extra ticket. Come get it before Mom sells it.”',
      rooms:[[
        '@..#~~~#...M',
        '##.#~~~#.##.',
        '...#~~~#.##.',
        '.#..===..#..',
        '.###~~~###.#',
        '...#~~~#.!.#',
        '.#..===..#.#',
        '*#.#~~~#.#.$'
      ],[
        'X..#~~~#...M',
        '##..===..#.#',
        '..##~~~###.#',
        '.#..~~~#...#',
        '.#.#~~~#.###',
        '...#~~~#...#',
        '##..===..#.#',
        '@..#~~~#...#'
      ]]
    },{
      name:'Lost and found',parcel:'Ticket',sender:1,song:'fountain',enemy:22,
      intro:'A ticket fell out of the film can. Get it back to Jason. Take turns holding the shutters.',
      paper:'“You left the other controller here again. I’ll save your spot.”',
      rooms:[[
        '@..#....M',
        '.#.#B###.',
        '.#...#...',
        '##.###.#.',
        'a..#c..#X',
        '.###.###.'
      ],[
        '....####M',
        '.##.####C',
        'b.#......',
        '###.#####',
        '###.!....',
        '@..A.$.#*'
      ]]
    },{
      name:'The night shift',parcel:'Stub',sender:0,song:'years',enemy:33,
      intro:'“Return to sender.” Find the other half of the ticket. Use the rails to get past the belt.',
      paper:'“Wednesday works for me. Leave the side door open.”',
      rooms:[[
        '*...#..#..M',
        '.##.#.a#.##',
        '.#..#....#.',
        '.#.....#...',
        '~~|~~~~~|~~',
        '~~|~~~~~|~~',
        '...#..$#...',
        '.###.#.#.#.',
        '@....#...#.'
      ],[
        'X..#...#..M',
        '.#.#.#.#.#.',
        '.#...#.#...',
        '##.###A#.#.',
        '~~|~~~|~|~~',
        '~~|~~~|~|~~',
        '#....#..!..',
        '####.#.##.#',
        '######.#@..'
      ]]
    },{
      name:'Dead letters',parcel:'Claim slip',sender:1,song:'steps',enemy:34,
      intro:'The last cart is full of letters in Jason’s handwriting. Bring the claim slip back to the counter.',
      paper:'“No, I don’t care what we do. Just come over.”',
      rooms:[[
        'a..#~~~#....M',
        '##.#~~~#.#.#.',
        '...#~~~#.#.#.',
        '.#..===.B#.##',
        '...#~~~#.#..#',
        '##.#~~~#.#..#',
        '..@#~~~#..X##',
        '.###~~~#.##.#',
        '...#~~~#c..*#'
      ],[
        '@..#~~~#...#M',
        '.#.#~~~#.#.#.',
        '.#.#~~~#b#.#.',
        '.#.A===..#.#.',
        '.###~~~###.#.',
        '...#~~~#...#C',
        '##.#~~~#.##..',
        '$..#~~~..!...',
        '.###~~~#...##'
      ]]
    }
  ];
  function build(area){
    const maps=area.rooms.map(rows=>{
      const w=rows[0].length,h=rows.length,grid=rows.join('');
      const step=(p,dir)=>{
        const [dx,dy]=dirs[dir];
        let q=p,cell;
        do{
          const x=q%w+dx,y=Math.floor(q/w)+dy;
          if(x<0||x>=w||y<0||y>=h)return;
          q=y*w+x;cell=grid[q];
          if('#~'.includes(cell)||cell==='='&&dy||cell==='|'&&dx)return;
        }while(cell==='='||cell==='|');
        return q;
      };
      return {w,h,grid,neighbors:Array.from(grid,(_,p)=>Object.keys(dirs).map(dir=>[dir,step(p,dir)]).filter(([,q])=>q!=null))};
    });
    const {sender}=area,receiver=1-sender;
    const initial=()=>({p:maps.map(m=>m.grid.indexOf('@')),who:sender,phase:0});
    const held=(s,i)=>maps[1-i].grid[s.p[1-i]].toUpperCase();
    const open=(s,i,q)=>!/[ABC]/.test(maps[i].grid[q])||held(s,i)===maps[i].grid[q];
    function move(s,key){
      const i=s.who;
      if(key==='swap')return {...s,who:1-i};
      const q=maps[i].neighbors[s.p[i]].find(([k])=>k===key)?.[1];
      if(q==null||!open(s,i,q))return;
      const p=s.p.slice();p[i]=q;
      const at=j=>maps[j].grid[p[j]];
      let phase=s.phase,who=i;
      if(!phase&&at(sender)==='$')phase=1;
      if(phase===1&&at(sender)==='M'){phase=2;who=receiver;}
      if(phase===2&&at(receiver)==='M')phase=3;
      if(phase===3&&at(receiver)==='X')phase=4;
      return {p,phase,who};
    }
    // Hint and tap-to-walk use precisely the same legal moves as the d-pad.
    // A map tap stays in the visible year. Hints may alternate between years.
    function route(s,target=null){
      const id=o=>((o.phase*2+o.who)*maps[0].grid.length+o.p[0])*maps[1].grid.length+o.p[1];
      const seen=new Set([id(s)]),queue=[{s,prev:null}];
      for(let i=0;i<queue.length;i++){
        const item=queue[i],v=item.s;
        if(target==null?v.phase===4:v.p[s.who]===target){
          const out=[];
          for(let a=item;a.prev;a=a.prev)out.push(a.key);
          return out.reverse();
        }
        if(target!=null&&(v.who!==s.who||v.phase===4))continue;
        const add=key=>{
          const next=move(v,key);
          if(!next||seen.has(id(next)))return;
          seen.add(id(next));queue.push({s:next,key,prev:item});
        };
        for(const [key] of maps[v.who].neighbors[v.p[v.who]])add(key);
        if(target==null)add('swap');
      }
      return [];
    }
    return {maps,initial,held,move,route};
  }

  const ink='#15172e',paper='#fff6d9',gold='#ffda74',amber='#eb8c40',mint='#87ffd4',
    sky='#70dcff',pink='#ff8fb2',coral='#f56860',navy='#293554',teal='#236278';
  const tile=24,mid=12,xy=(m,p)=>[p%m.w*tile+mid,Math.floor(p/m.w)*tile+mid];
  const {round,sin,abs,min,max}=Math;
  const clamp=(v,a,b)=>min(max(v,a),b);

  // Paint both years once per room. The school keeps the same furniture,
  // but the second shift has fluorescent lights and the windows have iced up.
  function floor(map,year,index){
    const picture=document.createElement('canvas');
    const width=map.w*tile,height=map.h*tile,border=160;
    picture.width=width+border*2;picture.height=height+border*2;
    const {r,box,line,e,text}=FarmPlacesArt.kit(picture);
    picture.getContext('2d').translate(border,border);
    const base=year?'#39445f':'#ca8763',facing=year?'#1d3246':'#703b3a',edge=year?'#719aaa':'#f6b969';
    const paint=year?'#264864':'#8f5846',shadow=year?'#152339':'#894c43';
    const wall=year?'#17233e':'#44253b';
    r(-border,-border,picture.width,picture.height,wall);
    for(let x=-border;x<width+border;x+=24)for(let y=-border;y<height+border;y+=24){
      r(x,y,23,23,'#19173444');r(x+1,y+1,22,1,'#e3e7e70a');
    }
    for(const y of [-105,height+63]){
      r(-border,y,picture.width,10,ink);r(-border,y+2,picture.width,6,paint);r(-border,y+3,picture.width,2,shadow);
      for(let x=-border;x<width+border;x+=48)box(x,y-2,6,13,edge,ink,paper);
    }
    // Sunlit upper windows, old green pigeonholes and an enamel mail-room sign.
    box(-9,-40,width+18,height+52,paint,ink,edge);
    for(let x=0;x<width;x+=tile){
      box(x,-39,tile,-1+40,facing,ink,edge);box(x+2,-36,20,28,year?'#4786a4':'#abdce0',ink,sky);
      for(let k=0;k<4;k++){
        const u=x+4+k*4,h=4+(x+3*k+index*4)%9;
        r(u,-9-h,4,h,year?'#172749':'#6797a2');r(u+1,-8-h,2,2,year?gold:paper);
      }
      r(x+11,-36,2,28,facing);r(x+2,-27,20,2,facing);
      r(x,-8,24,2,edge);
      box(x,height+2,tile,8,facing,ink,edge);
      for(let i=2;i<23;i+=5)r(x+i,height+5,3,2,ink);
    }
    const c=round(width/2);
    box(c-38,-31,76,17,navy,ink,gold);text(c,-27,'HOGGARD',gold,2);
    for(let y=0;y<height;y+=24){
      for(const x of [-16,width+1]){
        box(x,y,16,24,facing,ink,edge);
        for(let i=2;i<22;i+=7){
          box(x+2,y+i,12,6,paint,ink,base);
          r(x+4,y+i+2,8,2,paper);
        }
      }
    }
    for(let n=0;n<map.grid.length;n++){
      const kind=map.grid[n],[x,y]=xy(map,n);
      if('~=|'.includes(kind)){
        r(x-mid,y-mid,tile,tile,'#11162a');
        for(let z=-10;z<mid;z+=6){
          r(x-12,y+z,tile,3,'#262943');r(x-12,y+z,tile,1,'#373852');
        }
        if(kind==='|'){
          for(let k=-12;k<12;k+=6)box(x-9,y+k,18,5,facing,ink);
          for(const k of [-6,5]){r(x+k,y-12,3,24,amber);r(x+k+1,y-12,1,24,gold);}
        }
        if(kind==='='){
          for(let k=-12;k<12;k+=6)box(x+k,y-9,5,18,facing,ink);
          for(const k of [-6,5]){r(x-12,y+k,24,3,amber);r(x-12,y+k+1,24,1,gold);}
        }
        continue;
      }
      r(x-mid,y-mid,24,24,base);
      for(let i=-12;i<12;i+=12)for(let j=-12;j<12;j+=12){
        if(i===j)r(x+i,y+j,12,12,'#ffffff0d');
        r(x+i,y+j,12,1,'#170e3d22');r(x+i,y+j,1,12,'#752f3f19');
        r(x+i+1,y+j+1,10,1,'#ffeedd24');r(x+i+1,y+j+1,1,10,'#ffeedd1f');
        r(x+i+3+(n*7+index)%6,y+j+8,2,1,'#301d4418');
      }
    }
    for(let n=0;n<map.grid.length;n++)if(map.grid[n]==='#'){
      const [x,y]=xy(map,n),kind=(n*7+index)%6;
      r(x-10,y+9,22,5,'#2318395b');
      if(kind<3){ // filing carts
        box(x-12,y-12,24,23,paint,ink,edge);
        for(let k=-9;k<9;k+=9){
          box(x-10,y+k,20,9,facing,ink,base);
          r(x-4,y+k+2,8,3,paper);r(x-2,y+k+3,4,1,'#74636a');r(x-3,y+k+6,6,1,ink);
        }
        if(kind===1){
          r(x-5,y-15,11,4,ink);r(x-4,y-14,9,2,paper);r(x-2,y-14,3,1,coral);
        }
      }else if(kind<5){
        box(x-12,y-13,24,24,facing,ink,edge);
        for(let j=-10;j<9;j+=10)for(let i=-10;i<10;i+=7){
          box(x+i,y+j,7,9,ink,shadow);
          const high=1+(n+i*j+82)%4;
          r(x+i+1,y+j+7-high,5,high,year?'#8fb3c5':'#c77d52');
          r(x+i+1,y+j+7-high,5,1,paper);
        }
      }else{
        box(x-11,y-10,22,20,year?'#88736b':'#d0864f',ink,gold);
        r(x-10,y-4,20,1,ink);r(x-2,y-9,5,18,'#edbd77');r(x-1,y-9,1,18,paper);
        box(x-9,y,8,6,paper,shadow);r(x-7,y+2,4,1,ink);r(x-7,y+3,2,1,ink);
      }
    }
    return picture;
  }

  function start({d,controls,button,fx,score,state:s,save,fight,done,leave,deck}){
    const art=FarmPlacesArt.kit(d.canvas),{r,box,line,e,text,f}=art;
    let area,maze,pictures,camera,panes=[],mode,stopped=false,assisting=false;
    let time=0,last=null,flash=0,warning='',until=0,face=['down','down'];
    let queued=[],held='',nextAt=0,anim=null,solution=null,focus,swap,help,assist,info;
    const pads={},undo=[],redo=[];
    let verticalFirst=false,deckActive=false;
    const paused=()=>!!anim||mode!=='walk'||stopped;
    const current=()=>s.walk,who=()=>current().who,room=()=>maze.maps[who()];
    const inactive=()=>1-who();
    const keyName=k=>k==='swap'?'Swap':deck?k:arrows[k];
    const reduce=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const say=(v,life=1.65)=>{warning=v;until=time+life;};
    const cancel=()=>{held='';queued=[];};
    function undock(){
      if(!deckActive)return;
      deckActive=false;deck.hide();
    }
    const stop=()=>{stopped=true;cancel();anim=null;undock();};
    function exit(fn){
      if(stopped||mode==='battle')return;
      stop();save();fn();
    }
    function reset(next){
      cancel();mode=next;focus=null;
      if(next!=='walk')undock();
      controls.replaceChildren();controls.scrollTop=0;
    }
    function cmd(host,id,label,fn,main=false){
      const b=button(host,label,()=>{if(!stopped)fn();},main?'six-primary':'');
      b.dataset.post=id;
      return b;
    }
    function add(host,kind,value='',cls=''){
      const el=document.createElement(kind);el.textContent=value;el.className=cls;host.append(el);return el;
    }
    function panel(type,title,body,label,action){
      reset(type);
      add(controls,'h3',title);
      const p=add(controls,'p',body);p.style.fontSize='19px';
      focus=cmd(controls,type,label,action,true);focus.dataset.postNext='';
    }
    function lost(){
      panel('paper','Found a real note',area.paper,
        s.keepsakes===1?'Keep it   ·   +1 Bond':'Keep note   ·   '+s.keepsakes+' / '+stops.length,main);
    }
    function plan(){
      if(!solution)solution=maze.route(current());
      return solution;
    }
    function target(){
      const phase=current().phase,side=phase<2?area.sender:1-area.sender;
      return {side,mark:['$','M','M','X'][phase],label:['Find the '+area.parcel.toLowerCase(),'To the blue box','Get it from the box','To the green door'][phase]};
    }
    function refresh(){
      if(mode!=='walk')return;
      for(const b of Object.values(pads))b.classList.remove('six-primary');
      swap.textContent='Switch to '+names[inactive()];swap.disabled=help.disabled=!!anim;
      const {side}=target(),other=maze.held(current(),who());
      const stand=room().grid[current().p[who()]];
      info.textContent=/[abc]/.test(stand)?'Holding '+stand.toUpperCase():/[ABC]/.test(other)?other+' is open':names[side]+'’s turn';
      info.hidden=assisting;
      help.textContent=assisting?'Hide':'Hint';
      assist.hidden=!assisting;
      if(assisting){
        const key=plan()[0];
        assist.disabled=!!anim;assist.dataset.postNext='';
        if(pads[key])pads[key].classList.add('six-primary');
        assist.textContent=key?'Next   '+keyName(key):'Reset room';
        focus=assist;
      }else{
        delete assist.dataset.postNext;focus=swap;
      }
      if(deckActive)deck.update();
    }
    function pointer(b,key){
      b.onpointerdown=ev=>{
        if(paused()||ev.button!==0)return;
        ev.preventDefault();
        if(b.setPointerCapture)b.setPointerCapture(ev.pointerId);
        cancel();held=key;nextAt=time+.35;step(key);
      };
      b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{if(held===key)held='';};
      b.onclick=ev=>{
        // A physical press already took its first step on pointerdown.
        if(!ev.detail&&!paused()){cancel();step(key);}
      };
    }
    function main(){
      reset('walk');
      let right=controls;
      // When launched outside the cartridge the host has no farm controller.
      if(!deck){
        const nav=add(controls,'div','','six-nav'),pad=add(nav,'div','','six-dpad');
        for(const k of Object.keys(dirs)){
          const b=pads[k]=cmd(pad,k,arrows[k],()=>step(k));
          b.dataset.pad=k;b.setAttribute('aria-label','Walk '+k);pointer(b,k);
        }
        right=add(nav,'div','','six-right');
      }
      info=add(right,'span');
      swap=cmd(right,'swap','',()=>{cancel();step('swap');},true);
      swap.style.fontSize='17px';
      cmd(right,'map','Map',()=>{if(!anim)chart();});
      help=cmd(right,'hint','Hint',()=>{if(anim)return;cancel();assisting=!assisting;refresh();});
      assist=cmd(right,'next','',()=>{
        if(paused())return;
        cancel();
        const key=plan()[0];
        if(key)step(key);else restart();
      },true);
      refresh();
      if(deck){
        deckActive=true;
        deck.show({dir,press,prompt});
      }
    }
    function prompt(){
      return assisting?'Y  '+assist.textContent+'   B  Hide':'A  Swap   X  Map   Y  Hint';
    }
    function press(id){
      if(!deckActive)return;
      if(id==='cancel'&&(held||queued.length||anim||assisting)){
        cancel();assisting=false;refresh();return;
      }
      if(paused())return;
      cancel();
      switch(id){
        case 'action':swap.click();break;
        case 'homes':chart();break;
        case 'telephone':(assisting?assist:help).click();break;
        case 'cancel':case 'start':menu();break;
        case 'select':instructions();break;
        case 'zl':rewind(undo,redo);break;
        case 'zr':rewind(redo,undo);break;
      }
    }
    function dir(dx,dy){
      if(!deckActive)return;
      if(!dx&&!dy){held='';return;}
      const x=dx<0?'left':'right',y=dy<0?'up':'down';
      held=dx&&dy?[x,y]:[dx?x:y];
      queued=[];
      nextAt=time+(anim?0:.35);
      if(!anim)stride();
    }
    function stride(){
      if(typeof held==='string')return step(held);
      // A diagonal is two ordinary turns, never a jump through a corner.
      // Slide along a shelf if one way is blocked. Check the gate each turn.
      const [x,y]=held;
      let key=x;
      if(y){
        const first=verticalFirst?y:x;
        key=maze.move(current(),first)?first:(verticalFirst?x:y);
        verticalFirst=key===x;
      }
      step(key);
    }
    function rewind(from,to){
      if(!from.length){say(from===undo?'Nothing to undo':'Nothing to redo');return;}
      // Only room positions and parcel ownership rewind. A rescued note or
      // a won fight stays collected, even when the party retraces its steps.
      to.push(current());s.walk=from.pop();
      solution=null;warning='';flash=0;
      save();refresh();
    }
    function menu(){
      reset('menu');
      add(controls,'h3',area.name);
      const row=add(controls,'div','','six-row');
      focus=cmd(row,'back','Resume',main,true);
      cmd(row,'guide','Controls',instructions);
      cmd(row,'retry','Reset room',restart);
      cmd(row,'leave','Leave',()=>exit(leave));
    }
    function instructions(){
      panel('guide','Mail room','A swaps years. X opens both maps. Y shows a hint. Press Y again to take that step. B stops the hint or walk. L undoes a step. R redoes it.','Back',main);
    }
    function chart(){
      reset('map');
      const p=add(controls,'p','Tap either map to walk there. Stand on a gold letter to open the matching red shutter in the other year.');
      p.style.fontSize='18px';
      const row=add(controls,'div','','six-row');
      focus=cmd(row,'back','Back',main,true);
      cmd(row,'other','Switch',()=>{main();step('swap');});
      cmd(row,'retry','Reset room',restart);
      cmd(row,'leave','Leave',()=>exit(leave));
    }
    function restart(){
      const start=maze.initial();
      if(deck&&JSON.stringify(start)!==JSON.stringify(current())){
        undo.push(current());redo.length=0;
        if(undo.length>128)undo.shift();
        say('Reset room   ·   L to undo');
      }
      s.walk=start;solution=null;save();main();
    }
    function setup(){
      undo.length=redo.length=0;
      area=stops[s.index];
      maze=build(area);
      pictures=maze.maps.map((m,i)=>floor(m,i,s.index));
      if(!s.walk)s.walk=maze.initial();
      solution=null;flash=0;warning='';
      score.cue(area.song);
      if(s.pending)return startBattle();
      if(s.walk.phase===4)return delivery();
      if(s.ready)return main();
      panel('start',(s.index+1)+' / '+stops.length+'   ·   '+area.name,area.intro,'Go',()=>{
        s.ready=true;save();main();
      });
    }
    function startBattle(){
      reset('battle');s.pending=true;save();
      fight(area.enemy,()=>{
        if(stopped||mode!=='battle')return;
        s.cleared=true;s.pending=false;score.cue(area.song);save();main();
      });
    }
    function delivery(){
      fx('heal');
      if(s.index===stops.length-1){
        panel('finish','Jason’s mail','Every envelope in the cart is addressed to Jarrod.','Open one',()=>exit(done));
        return;
      }
      s.index++;s.ready=s.cleared=s.found=false;s.walk=null;save();setup();
    }
    function step(key){
      if(paused())return;
      const before=current(),i=before.who,p=before.p[i],m=room(),after=maze.move(before,key);
      if(!after){
        face[i]=key;
        const q=m.neighbors[p].find(([k])=>k===key)?.[1],g=m.grid[q];
        if(q!=null&&/[ABC]/.test(g))say(names[1-i]+' needs to hold '+g);
        cancel();return;
      }
      if(deck){
        undo.push(before);redo.length=0;
        if(undo.length>128)undo.shift();
      }
      if(solution?.[0]===key)solution.shift();else solution=null;
      if(key==='swap'){
        cancel();s.walk=after;flash=time+.28;fx('warp');warning='';
        save();refresh();return;
      }
      face[i]=key;
      const from=xy(m,p),to=xy(m,after.p[i]),n=(abs(from[0]-to[0])+abs(from[1]-to[1]))/tile;
      anim={from,to,after,at:time,duration:reduce ? .08 : n>1 ? .18*n : .22,ride:n>1};
      swap.disabled=assist.disabled=help.disabled=true;
    }
    function arrive(){
      const old=s.walk.phase;
      s.walk=anim.after;anim=null;
      const {p,phase}=s.walk,i=who(),cell=room().grid[p[i]];
      if(phase===4)return delivery();
      if(old!==phase){
        cancel();
        fx(old===1?'warp':'find');
        if(old===1)flash=time+.28;
        say(old===1?(phase===3?'Handed it straight through!':'Other side  ·  '+years[i]):area.parcel+' collected');
      }else if(/[abc]/.test(cell)){
        fx('note',64);say('Holding '+cell.toUpperCase()+' for '+names[1-i]);
      }else if(/[ABC]/.test(cell))fx('guard');
      else fx('step');
      if(cell==='!'&&!s.cleared)return startBattle();
      if(cell==='*'&&!s.found){
        s.found=true;s.keepsakes++;save();fx('find');return lost();
      }
      save();refresh();
    }
    function tick(t,play){
      if(last!=null&&play)time+=max(0,t-last);
      last=t;
      if(!play){cancel();return;}
      if(mode!=='walk')return;
      if(anim&&time>=anim.at+anim.duration)arrive();
      if(paused())return;
      if(queued.length)step(queued.shift());
      else if(held&&time>=nextAt)stride();
    }
    function input(key){
      if(stopped||mode==='battle')return false;
      if(key==='back'){
        if(['map','menu','guide'].includes(mode))main();
        else if(mode==='walk'){
          if(held||queued.length||anim||assisting){cancel();assisting=false;refresh();}
          else menu();
        }else exit(leave);
        return true;
      }
      if(paused()&&anim)return true;
      if(key==='ok'){
        if(deckActive)press('action');
        else if(controls.contains(document.activeElement))document.activeElement.click();
        else focus?.click();
        return true;
      }
      if(mode==='walk'&&dirs[key]){cancel();step(key);return true;}
      return false;
    }
    function cellAt(i,q){
      const ch=maze.maps[i].grid[q];
      if((s.found&&ch==='*')||(s.cleared&&ch==='!')||(s.walk.phase!==0&&ch==='$'))return '.';
      return ch;
    }
    function feature(i,q,ch,x,y){
      const here=s.walk.p[i]===q&&!anim;
      const bob=reduce?0:round(1.6*sin(time*4));
      const glow=(col,h)=>{
        const z=y-h+bob;
        for(let k=0;k<4;k++)r(x-3+k,z+k,7-2*k,1,col);
      };
      const dest=target();
      if(ch===dest.mark&&i===dest.side&&!here)glow(ink,28);
      if(ch==='$'||ch==='*'){
        const note=ch==='*',c=note?pink:gold;
        e(x,y+3,8,3,'#23203d88');
        const u=y-9+bob;
        if(!note&&area.parcel==='Key'){
          line(x-4,u+7,x+6,u-3,ink,4);line(x-4,u+7,x+6,u-3,c,2);
          e(x+5,u-1,5,5,ink);e(x+5,u-1,4,4,c);e(x+5,u-1,2,2,ink);
          r(x-6,u+7,5,3,ink);r(x-5,u+6,2,3,c);r(x-2,u+8,2,3,c);
        }else if(!note&&(area.parcel==='Photo'||area.parcel==='Film')){
          box(x-8,u-3,17,15,paper,ink,c);
          r(x-6,u-1,13,9,navy);r(x-6,u+5,13,3,teal);r(x-6,u,13,2,sky);
          for(const [k,col] of [[-4,coral],[0,gold],[4,amber]]){
            r(x+k-1,u+4,3,3,col);r(x+k-1,u+3,3,1,paper);
          }
        }else{
          box(x-8,u,17,11,paper,ink,c);
          line(x-7,u+1,x,u+6,c);line(x,u+6,x+7,u+1,c);
          r(x-1,u+5,3,3,note?'#c62b55':amber);
        }
        for(const k of [-1,1]){
          const u=x+9*k,v=y-8-k*bob;
          r(u-1,v,3,1,c);r(u,v-1,1,3,c);
        }
      }
      if(ch==='M'){
        box(x-9,y-10,19,18,'#236397',ink,sky);
        box(x-10,y-13,21,8,sky,ink,paper);
        r(x-7,y-10,15,3,ink);r(x-5,y-7,11,2,paper);r(x-2,y-7,5,2,coral);
        text(x,y-2,'BOX',paper);
        if(i===dest.side&&s.walk.phase===2){
          r(x-7,y-15+bob,14,6,paper);r(x-4,y-14+bob,4,1,amber);
        }
      }
      if(ch==='X'){
        box(x-11,y-17,22,23,'#174644',ink,mint);
        box(x-8,y-14,16,20,'#348972',ink);
        r(x+4,y-3,2,2,gold);
        for(let k=0;k<4;k++)r(x-3+k,y-k-9,7-2*k,1,paper);
        r(x-1,y-10,3,6,paper);
        r(x-11,y+6,22,2,mint);
      }
      if(ch==='!'){
        box(x-9,y-12+bob,19,15,coral,ink,'#ffcea1');
        box(x-6,y-8+bob,13,6,navy,ink);
        for(const k of [-1,1]){
          r(x+3*k-1,y-6+bob,2,2,paper);r(x+6*k-2,y+3+bob,4,3,ink);
        }
        box(x-4,y-23+bob,9,12,paper,ink);r(x-1,y-21+bob,2,5,coral);r(x-1,y-15+bob,2,2,coral);
      }
      if(/[abc]/.test(ch)){
        const c=here?mint:gold;
        e(x,y+3,10,7,ink);e(x,y+1,10,7,c);e(x,y+1,8,6,navy);
        text(x,y-2,ch.toUpperCase(),c);
      }
      if(/[ABC]/.test(ch)){
        const open=maze.held(s.walk,i)===ch;
        for(const k of [-1,1])box(x+k*10-1,y-14,4,22,navy,ink,open?mint:coral);
        if(!open){
          box(x-9,y-13,19,17,shadowColor(i),ink);
          for(let j=-8;j<9;j+=4)r(x+j,y-12,2,15,coral);
          box(x-5,y-9,11,10,ink,ink,coral);text(x,y-6,ch,paper);
        }else r(x-8,y+5,17,2,mint);
      }
      if(ch===dest.mark&&i===dest.side&&!here)glow(gold,29);
    }
    function shadowColor(i){return i?'#413755':'#86364c';}
    function symbols(i,q){
      const ch=cellAt(i,q);
      return ({'#':'#20243c','~':ink,'=':amber,'|':amber,$:gold,'!':coral,'*':pink,X:mint,M:sky})[ch]||
        (/[ABC]/.test(ch)?maze.held(s.walk,i)===ch?mint:coral:/[abc]/.test(ch)?gold:'#5e6882');
    }
    function mapAt(i,x,y,scale,wide){
      const {w,h,grid}=maze.maps[i],fog=wide?'#111329':'#121833e8';
      box(x-3,y-3,w*scale+6,h*scale+6,fog,who()===i?gold:sky);
      for(let j=0;j<grid.length;j++){
        const u=x+j%w*scale,v=y+Math.floor(j/w)*scale,c=symbols(i,j),k=cellAt(i,j);
        const marker=wide&&/[$!*XMABCabc]/.test(k);
        r(u,v,scale,scale,c);
        if(wide){
          if(marker){
            let label=k.toUpperCase();
            if(k==='$')label='P';
            if(k==='*')label='N';
            if(k==='!')label='F';
            if(k==='X')label='GO';
            if(k==='M')label='BOX';
            text(u+scale/2,v+round(scale/2)-2,label,ink);
          }else if(k==='|')r(u+scale/2,v,1,scale,ink);
          else if(k==='=')r(u,v+scale/2,scale,1,ink);
        }
      }
      const p=s.walk.p[i],u=x+p%w*scale,v=y+Math.floor(p/w)*scale;
      const dot=wide?6:scale;
      const dx=round(u+(scale-dot)/2),dy=wide?v+scale-4:v;
      box(dx-1,dy-1,dot+2,dot+2,paper,ink);
      if(wide&&i===who()){
        const x0=round(dx+dot/2),y0=dy-4+round(sin(4*time));
        for(let j=0;j<3;j++)r(x0-2+j,y0+j-2,5-2*j,1,paper);
      }
    }
    function label(str,x,y,size,color,align='center',limit=320){
      d.save();d.textAlign=align;d.textBaseline='middle';d.fillStyle=color;
      d.font=size+'px "Ancestral Pixel",monospace';
      d.fillText(str,round(x),round(y),limit);d.restore();
    }
    function atlas(edge){
      r(0,-edge,352,216+2*edge,'#101729f5');
      const tall=edge>=75,half=108+edge,body=half-55;
      label(area.name,176,15-edge,20,gold);
      panes=maze.maps.map((m,i)=>{
        const k=tall?min(27,Math.floor(295/m.w),Math.floor((body-12)/m.h)):
          min(18,Math.floor(156/m.w),Math.floor((123+edge*1.3)/m.h));
        const cx=tall?176:90+i*172,cy=tall?110+(i-.5)*(body+22):111;
        const x=round(cx-m.w*k/2),y=round(cy-m.h*k/2);
        label(names[i]+'  ·  '+years[i],cx,y-15,17,i===who()?gold:sky);
        mapAt(i,x,y,k,true);
        return {x,y,k};
      });
      label('P   '+area.parcel+'      BOX   Mailbox      GO   Exit',176,185+edge,16,paper);
      label('N   Note      F   Fight      A–C   Shutters',176,202+edge,16,sky);
    }
    // Point at the location of the parcel, not the solution to the route.
    // Keep the arrow below the clock and above the current objective.
    function arrow(goal,map,edge){
      if(goal.side!==who()||!goal.mark||mode==='map')return;
      const p=map.grid.indexOf(goal.mark);
      if(p<0)return;
      const [a,b]=xy(map,p),x=(a-camera.left)*2,y=(b-camera.top)*2-edge;
      const u=clamp(x,15,337),v=clamp(y,64-edge,169+edge);
      if(x===u&&y===v)return;
      const angle=Math.atan2(y-v,x-u);
      d.save();d.translate(u,v);d.rotate(angle);
      f([[13,0],[-7,-11],[-5,0],[-7,11]],ink);
      f([[9,0],[-4,-7],[-2,0],[-4,7]],gold);d.restore();
    }
    function draw(_d,t,play=true){
      if(stopped)return;
      tick(t,play);
      if(stopped||mode==='battle')return;
      const edge=max(0,Math.floor((d.canvas.height-216)/2)),i=who(),map=room();
      const p=current().p[i];
      const progress=anim?clamp((time-anim.at)/anim.duration,0,1):0;
      const ride=!!anim?.ride;
      let [x,y]=xy(map,p);
      if(anim){
        x+=round((anim.to[0]-x)*progress);
        y+=round((anim.to[1]-y)*progress);
      }
      const tileHeight=108+edge;
      const left=clamp(x-88,-13,max(-13,map.w*tile-163));
      const above=max(40,round((tileHeight-map.h*tile)/2)+12);
      const top=clamp(y-round(tileHeight*.53),-above,max(-above,map.h*tile-tileHeight+above));
      camera={left,top,edge};
      d.save();d.imageSmoothingEnabled=false;
      d.translate(0,-edge);d.scale(2,2);d.translate(-left,-top);
      d.drawImage(pictures[i],-160,-160);
      for(let q=0;q<map.grid.length;q++){
        const [u,v]=xy(map,q),k=cellAt(i,q);
        if(u<left-12||u>left+188||v<top-12||v>top+tileHeight+32)continue;
        if(k==='~'){
          const offset=round((time*7)%6);
          for(let dy=-11;dy<10;dy+=6)r(u-10,v+dy+offset,20,1,'#52486a');
        }
        if('XM!*ABCabc$'.includes(k))feature(i,q,k,u,v);
      }
      if(ride){
        for(const k of [-1,1])e(x+k*7,y+9,3,3,ink);
        box(x-12,y-6,25,15,amber,ink,gold);
      }
      const actor=i?'jarrod':'jason';
      FarmSixArt.draw(d,actor,x,y+(ride?-3:4),time,{pose:anim&&!ride?'walk':'idle',look:'plain',face:face[i]});
      if(ride){
        box(x-11,y-3,23,10,amber,ink,gold);r(x-10,y,21,2,navy);
      }
      if((s.walk.phase===1&&i===area.sender)||(s.walk.phase===3&&i!==area.sender)){
        box(x+5,y-15,10,7,paper,ink,gold);
        line(x+6,y-14,x+10,y-11,amber);line(x+10,y-11,x+13,y-14,amber);
      }
      if(queued.length){
        let v=anim?anim.after:s.walk;
        for(const k of queued){
          v=maze.move(v,k);
          if(!v||v.who!==i)break;
          const [u,w]=xy(map,v.p[i]);e(u,w,2,2,teal);r(u,w,1,1,mint);
        }
      }
      d.restore();
      if(mode==='map')return atlas(edge);
      if(flash>time&&!reduce){
        d.save();d.globalAlpha=(flash-time)*.82;r(0,-edge,352,216+edge*2,sky);d.restore();
      }
      const topY=-edge+5;
      box(5,topY,208,23,ink,i?sky:gold);
      label(names[i]+'  ·  '+years[i]+'    '+(s.index+1)+' / '+stops.length,14,topY+11,18,i?sky:gold,'left',175);
      box(156,topY+6,16,11,paper,ink,pink);line(157,topY+7,164,topY+12,pink);line(164,topY+12,170,topY+7,pink);
      label(s.keepsakes+'/'+stops.length,191,topY+11,16,pink);
      const k=4;
      mapAt(i,344-map.w*k,topY+4,k,false);
      const bottom=216+edge-27,goal=target();
      arrow(goal,map,edge);
      const notice=warning&&time<until;
      const phrase=notice?warning:names[goal.side]+'   ·   '+(goal.label||'Delivered');
      const width=min(322,Math.max(154,round(phrase.length*7.6+24)));
      box(176-width/2,bottom,width,23,ink,notice?gold:mint);
      label(phrase,176,bottom+11,17,notice?gold:paper,'center',width-10);
    }
    function tap(x,y){
      if(stopped||!camera||mode==='battle')return;
      if(mode==='map'){
        for(const [i,pane] of panes.entries()){
          const {k}=pane,m=maze.maps[i];
          const col=Math.floor((x-pane.x)/k),row=Math.floor((y-pane.y)/k);
          if(col<0||row<0||col>=m.w||row>=m.h)continue;
          const p=col+m.w*row;
          if('#~'.includes(m.grid[p]))return;
          main();
          if(i!==who())step('swap');
          return go(p);
        }
        return main();
      }
      if(mode!=='walk'){focus?.click();return;}
      if(anim)return;
      const {left,top,edge}=camera,m=room();
      if(x>338-4*m.w&&y+edge<4*m.h+15)return chart();
      cancel();
      const col=Math.floor((left+x/2)/tile),row=Math.floor((top+(y+edge)/2)/tile);
      if(col<0||row<0||col>=m.w||row>=m.h)return;
      go(col+m.w*row);
    }
    function go(p){
      const m=room();
      if('=|'.includes(m.grid[p])){
        const [a,b]=xy(m,s.walk.p[who()]),[u,v]=xy(m,p);
        if(a===u||b===v)step(a===u?(v<b?'up':'down'):(u<a?'left':'right'));
        return;
      }
      queued=maze.route(current(),p);
      if(!queued.length&&p!==current().p[who()]){
        const gate=maze.maps[who()].grid[p];
        say(/[ABC]/.test(gate)?names[inactive()]+' needs to hold '+gate:'Can’t reach it yet');
      }
      if(queued.length)step(queued.shift());
    }
    s.index??=0;s.keepsakes??=0;
    setup();
    return {input,draw,tap,stop};
  }
  return {start};
})();
