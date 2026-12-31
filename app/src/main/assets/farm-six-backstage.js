/* Two ways up to the original blue tape. Pull scenery clear of the lift
   and run power to it, in either order. All movement uses the same 2x
   household sprites and the same display as the rest of the cartridge. */
'use strict';
window.FarmSixBackstage=(()=>{
  const ink='#131627',night='#222337',steel='#566382',silver='#a5bbd2',paper='#fff5cd',
    gold='#ffce67',red='#fd7665',wine='#793449',mint='#85efc5',blue='#68cafa',teal='#387780';
  const {sin,cos,round,abs,min,max,floor}=Math;
  const directions=['up','right','down','left'],arrows=['▲','▶','▼','◀'];
  const span=str=>str.length*4+2*(str.match(/[MNW]/g)||[]).length-1;
  const roomNames={wings:'THE WINGS',props:'SCENE SHOP',loft:'FLY LOFT',band:'BAND ROOM',
    pit:'ORCHESTRA PIT',bridge:'CATWALK',deck:'TAPE DECK'};
  const songs={wings:'hoggard',props:'oak',loft:'oak',band:'silence',pit:'archive',bridge:'steps',deck:'portal'};
  const marks=[19,15],initialFlats=[14,30],obstacles=[11,22,28,33];
  const center=n=>[24+n%9*38,66+floor(n/9)*33];
  const neighbor=(n,i)=>n<9&&i===0||n%9===8&&i===1||n>=36&&i===2||n%9===0&&i===3?-1:n+[-9,1,9,-1][i];
  // Each room exposes a one-move hint. Search the actual position including
  // mistakes and both movable flats, so advice never assumes an ideal play.
  function firstMove(start,finish,next,key,count=4){
    const queue=[[start,null]],seen=new Set([key(start)]);
    for(let i=0;i<queue.length;i++){
      const [current,initial]=queue[i];
      for(let k=0;k<count;k++){
        const step=next(current,k);
        if(!step)continue;
        const id=key(step);
        if(seen.has(id))continue;
        const hint=initial??k;
        if(finish(step))return hint;
        seen.add(id);queue.push([step,hint]);
      }
    }
    return null;
  }
  function moveFlat([pos,a,b],k){
    const to=neighbor(pos,k);
    if(to<0||obstacles.includes(to))return;
    if(to!==a&&to!==b)return [to,a,b];
    const beyond=neighbor(to,k);
    if(beyond<0||beyond===a||beyond===b||obstacles.includes(beyond))return;
    return [to,to===a?beyond:a,to===b?beyond:b];
  }
  const parked=([,a,b])=>marks.includes(a)&&marks.includes(b);
  const flatHint=tiles=>firstMove(tiles,parked,moveFlat,([p,a,b])=>p+45*(min(a,b)+45*max(a,b)));
  // The box sets share one counterweight. Each pull raises its own skyline
  // by a notch and lowers the next. The brass rail shows the landing.
  const target=[3,1,4,2],loftStart=[0,2,3,5];
  function pull(heights,i){
    const other=(i+1)%4;
    if(heights[i]>=5||!heights[other])return;
    const out=heights.slice();out[i]++;out[other]--;return out;
  }
  const level=heights=>heights.every((n,i)=>n===target[i]);
  // Bits clockwise from north. The brass jacks can make short routes too.
  // Hints offer one solution, but any continuous path powers the lift.
  const turn=mask=>((mask<<1)&15)|(mask>>3);
  const wired=[10,12,6,12,6,9,5,5,3,10,9,3];
  const breakers=[5,9,12,3,12,6,10,5,9,5,3,6];
  function voltage(wires){
    const live=wires[0]&8?[0]:[];
    for(let j=0;j<live.length;j++){
      const k=live[j];
      for(let dir=0;dir<4;dir++){
        if(!(wires[k]&(1<<dir)))continue;
        if(k%4===3&&dir===1||k%4===0&&dir===3)continue;
        const next=k+[-4,1,4,-1][dir];
        if(wires[next]&(1<<((dir+2)%4))&&!live.includes(next))live.push(next);
      }
    }
    return live;
  }
  const lit=wires=>!!(wires[11]&2)&&voltage(wires).includes(11);
  // Only player steps move the light. Red marks its next sweep. The lamp
  // follows a folded track on two different levels of the fly gallery.
  const gallery=[18,19,10,11,12,3,4,13,22,31,30,29,38,32,33,24,15,16,17,26,42,41];
  const beams=[[10,11,12,13,12,11],[31,32,33,24,33,32],[17,16,15,16,17,26]];
  const swept=(n,t)=>beams.some(seq=>seq[t%6]===n);
  function crossing([pos,t],dir){
    const to=dir===4?pos:neighbor(pos,dir),next=(t+1)%6;
    if(gallery.includes(to)&&!swept(to,next))return [to,next];
  }
  function plate(a,x,y,s,color=gold){
    const w=span(s)+6;
    a.box(x-floor(w/2),y,w,10,night,ink,color);a.text(x,y+3,s,color);
  }
  function roadCase(a,x,y,large=false){
    const {r,box}=a,h=large?26:18,w=large?33:27;
    x-=floor(w/2);y-=h;
    box(x+2,y+2,w-3,h,ink,ink);
    box(x,y,w,h,night,ink,silver);r(x+1,y+2,w-2,3,steel);
    for(const v of [3,w-6]){
      r(x+v,y+1,2,h-2,steel);r(x+v,y+1,2,1,paper);r(x+v,y+h-4,2,2,silver);
    }
    r(x+1,y+6,w-2,1,ink);box(x+floor(w/2)-4,y+9,9,4,steel,ink,silver);
  }
  function flat(a,x,y,n,locked){
    const {box,r,e,f,line}=a,c=locked?mint:gold;
    e(x,y+2,18,5,'#0e102974');
    for(const k of [-11,11]){e(x+k,y,3,3,ink);e(x+k,y,1,1,silver);}
    box(x-14,y-25,29,23,n?'#634584':'#24747d',ink,c);
    if(n){
      for(const i of [-10,-6,7,10])r(x+i,y-20+i%5,1,1,paper);
      e(x,y-14,8,8,paper);e(x+4,y-16,7,7,'#634584');
    }else{
      e(x+7,y-17,4,4,gold);f([[x-13,y-5],[x-3,y-21],[x+9,y-5]],'#89d87c');
      f([[x-5,y-5],[x+6,y-14],[x+13,y-5]],'#32745b');
    }
    box(x-16,y-6,33,5,'#a05f4a',ink,c);
    for(const k of [-1,1])line(x+k*14,y-9,x+k*16,y-6,ink);
  }
  function tape(a,x,y,t){
    const {r,box,e}=a;
    box(x-18,y-11,37,23,'#2d71b1',ink,blue);box(x-15,y-8,31,13,paper,ink);
    box(x-9,y-4,19,7,steel,ink);
    for(const h of [-9,9]){
      e(x+h,y-1,4,4,ink);e(x+h,y-1,3,3,silver);
      r(x+h+round(1.6*sin(t*2)),y-1+round(1.6*cos(t*2)),2,2,ink);
    }
    r(x-10,y+7,21,3,night);r(x-4,y-7,9,1,red);
  }
  function person(d,id,x,y,t,face='down',pose='idle'){
    d.save();d.translate(round(x),round(y));d.scale(2,2);
    FarmSixArt.draw(d,id,0,0,t,{look:'plain',face,pose});d.restore();
  }
  // Paint the floorboards, orchestra seats, curved drapes and old rigging
  // once per room. Everything in motion stays on the original canvas.
  function background(room){
    const canvas=Object.assign(document.createElement('canvas'),{width:352,height:216});
    const a=FarmPlacesArt.kit(canvas),{r,e,f,line,box}=a,noise=FarmArt.noise;
    r(0,0,352,216,ink);
    if(room==='bridge'||room==='deck'){
      a.horizon(83,true);
      for(let i=0;i<11;i++)for(let k=0;k<8;k++){
        const x=8+i*32+(k%2)*5,y=74+k*20;
        box(x,y,27,18,'#71354b',ink,'#b84b50');r(x+3,y+2,20,12,'#592d45');r(x+4,y+12,17,2,'#863549');
      }
      r(0,62,352,154,'#140b246d');
      for(let x=6;x<352;x+=32){
        line(x,0,x,39,ink,3);e(x,39,6,6,ink);e(x,39,3,3,gold);
        f([[x-3,42],[x+3,42],[x+24,119],[x-22,119]],'#ffe09a14');
      }
      for(const n of gallery){
        const [x,y]=center(n);
        box(x-19,y-18,39,34,'#242c4d',ink,silver);
        for(let k=-15;k<=15;k+=5)r(x+k,y-13,2,26,'#46557b');
        for(const k of [-17,15])r(x+k,y-13,2,27,steel);
      }
      return canvas;
    }
    if(room==='loft'){
      a.horizon(162,true);r(0,146,352,70,night);
      for(let n=0;n<4;n++){
        const x=20+n*79;box(x,35,74,128,'#1416369a',ink,steel);
        for(let i=0;i<=5;i++)r(x+3,142-i*20,67,1,'#a6c2e641');
      }
      for(let i=0;i<12;i++)r(6+i*30,190,26,3,'#362f48');
      for(const y of [19,22,164,197])r(0,y,352,2,steel);
      return canvas;
    }
    for(let i=0;i<18;i++){
      const x=i*20;
      for(let y=0;y<54;y+=10){
        r(x-(y%20?10:0),y,19,9,noise(i,y)%2?'#613844':'#663744');
        r(x-(y%20?10:0),y,18,1,'#915058');
      }
    }
    for(let y=48;y<216;y+=11){
      r(0,y,352,10,['#905147','#935647','#985846','#874745'][noise(y,0)%4]);
      r(0,y,352,1,'#d2845d');
      for(let i=0;i<22;i++){
        const x=noise(y,i)%352;
        if(i%4)r(x,y+2+i%7,4+i,1,'#361c3032');
        else {r(x,y,1,10,'#562f3d');r(x+2,y+5,1,1,'#ffc582');}
      }
    }
    for(let x=12;x<352;x+=38)for(let y=68;y<215;y+=33)r(x,y,3,2,'#eabf8e77');
    for(const x of [12,339]){
      r(x,12,3,33,steel);e(x+1,26,3,4,gold);
      f([[x,28],[x+2,28],[x+62,130],[x-62,130]],'#ffca6c1b');
    }
    if(room==='props'){
      for(let x=28;x<350;x+=55){roadCase(a,x,49);if(x%2===0)roadCase(a,x,31);}
      for(const n of obstacles)roadCase(a,...center(n),true);
    }else{
      for(let i=0;i<18;i++){
        const x=i*20,h=47-round(sin(i*.74)*5);
        r(x,0,20,h,wine);r(x+3,0,6,h,'#9a3649');r(x+4,0,2,h,'#b94149');
        r(x+12,0,4,h,'#542642');r(x,0,3,h-2,'#59203b');
        r(x,h-3,20,2,gold);e(x+7,h-1,4,3,'#cc7648');
      }
      for(const edge of [-1,1])for(let i=0;i<3;i++){
        const x=176+edge*(146+i*12);
        f([[x-18,0],[x+16,0],[x+edge*19,108],[x+edge*5,97]],i%2?'#8e2c42':'#b44444');
      }
      a.box(134,24,84,55,night,ink,gold);
      for(let x=139;x<=212;x+=7)r(x,26,2,51,'#605064');
      for(let x=136;x<218;x+=8)r(x,72,4,5,gold);
      for(const x of [92,259]){roadCase(a,x,99,true);roadCase(a,x,72);}
    }
    return canvas;
  }

  function start({d,controls,button,fx,score,state:s,save,fight,done,leave,riff,deck:controller}){
    const a=FarmPlacesArt.kit(d.canvas),{r,e,line,f,text,box}=a;
    const notes=[52,55,57,59,62],keys=['E','G','A','B','D'],lights=[red,gold,mint,blue,'#dd96ff'];
    const melody=riff?.length===4&&riff.every(n=>notes.includes(n))?riff:[52,55,59,57];
    const phrases=[melody,[57,59,62,59,57],[...melody.slice(2),62,59,...melody.slice(0,2)]];
    const resetProps=()=>{s.pos=26;s.flats=[...initialFlats];s.history=[];};
    if(!s.room)Object.assign(s,{room:'wings',pos:40,flats:[...initialFlats],history:[],heights:[...loftStart],
      bars:0,wires:[...breakers],beat:0,leader:0,guards:[]});
    let closed=false,suspended=false,t=0,last,backdrop,info,mark=null,controlsByName,cursor=0,face='up',
      previous=null,glide=0,suggestion='',fly=[],sequence=-1,entered=[],echoAt=0,feedback='',shading=0,phase=0,slow=false;
    let onDeck=false,options=false,held=null,repeatAt=0,previousHeights=null;
    const room=()=>s.room;
    const raised=()=>s.loft&&s.pit;
    const exit=fn=>{if(!closed){stop();save();fn();}};
    const keysForRoom=()=>Array.from(controls.querySelectorAll('[data-back]:enabled'));
    function make(host,key,label,fn,primary=false){
      const b=button(host,label,()=>{
        if(closed||suspended||key!=='back'&&(glide>0||sequence>=0))return;
        options=false;
        if(key!=='hint'){suggestion='';feedback='';}
        fn();
      },primary?'six-primary':'');
      b.dataset.back=key;controlsByName[key]=b;
      return b;
    }
    function node(cls,host=controls){
      const el=document.createElement('div');el.className=cls;host.append(el);return el;
    }
    function row(){return node('six-row');}
    function status(msg,host=controls){
      info=document.createElement('span');info.setAttribute('role','status');info.style.cssText='text-align:center;line-height:1.02;color:var(--mint);font-size:19px';
      info.textContent=msg;host.append(info);
    }
    function foot(host,extra){
      if(extra)extra(host);
      make(host,'hint',room()==='deck'&&!slow?'No timer':'Hint',hint);
      make(host,'back',options?'Return to school':'Back',()=>exit(leave));
    }
    function pad(){
      // Keep the commands addressable for hints and keyboard input. The real
      // controller is already mounted in the cartridge, including on phones.
      const nav=controller?controls:node('six-nav'),pad=node(controller?'':'six-dpad',nav);
      if(controller)pad.hidden=true;
      directions.forEach((key,i)=>{
        const b=make(pad,key,arrows[i],()=>step(i));
        if(!controller)b.dataset.pad=key;
        b.setAttribute('aria-label',key);
      });
      return controller?row():node('six-right',nav);
    }
    function busy(){
      const active=glide>0||sequence>=0;
      controls.toggleAttribute('data-back-busy',active);
    }
    function note(message){
      if(info)info.textContent=message;
    }
    function label(key){
      const b=controlsByName[key];
      if(b&&!b.disabled)b.dataset.backSuggested='';
    }
    function hint(){
      let action,txt;
      const current=room();
      if(current==='props'){
        if(s.parked)action='stairs';
        else{
          const k=flatHint([s.pos,...s.flats]);
          action=k===null?'reset':directions[k];
          txt=k===null?'A flat is stuck. Reset the shop.':'Push each flat onto a gold X.';
        }
      }else if(current==='loft'){
        action=s.loft?'return':'pull'+firstMove(s.heights,level,pull,a=>a.join(''));
        txt=s.loft?'The lift is clear.':'One rises, the next drops.';
      }else if(current==='band'){
        action=s.bars===3?'pit':sequence>=0?'again':'key'+notes.indexOf(phrases[s.bars][entered.length]);
      }else if(current==='pit'){
        if(s.pit)action='return';
        else{
          const n=s.wires.findIndex((v,i)=>v!==wired[i]);cursor=n;
          action='turn';txt='Turn the marked jack.';
        }
      }else if(current==='bridge'){
        const k=firstMove([s.pos,s.beat],v=>v[0]===26,crossing,z=>z.join('/'),5);
        action=k==null?'reset':k===4?'wait':directions[k];
      }else if(current==='deck'){
        slow=true;phase=round(phase*12)%12/12;action=ready()?'stop':'wind';
      }else action=raised()?'upstairs':s.loft?'rightDoor':'leftDoor';
      suggestion=action;
      render();if(txt)note(txt);
    }
    const tileRoom=()=>room()==='wings'||room()==='bridge'||
      (room()==='props'&&!s.parked)||(room()==='pit'&&!s.pit);
    function hidePad(){
      held=null;
      if(onDeck){onDeck=false;controller.hide();}
    }
    const hintLabel=()=>directions.includes(suggestion)?'Step '+suggestion:controlsByName[suggestion]?.textContent||'Hint';
    function prompt(){
      if(suggestion)return 'Y  '+hintLabel();
      if(feedback)return feedback;
      if(room()==='wings')return raised()?'A  Take lift':'A  Choose a door';
      if(room()==='bridge')return 'A  Wait   ·   Avoid red';
      if(room()==='pit')return 'A  Turn jack';
      return 'Push to X   ·   B  Undo';
    }
    function move(dx,dy){
      if(!onDeck||glide||suspended||closed)return;
      if(room()==='pit')return moveCursor(dx,dy);
      const horizontal=dx>0?1:3,vertical=dy>0?2:0;
      if(dx&&dy){
        // Never cut through the corner of a wall, push a flat diagonally,
        // or jump a bend in the catwalk and evade a lamp's next sweep.
        const x=neighbor(s.pos,horizontal),y=neighbor(s.pos,vertical);
        if(free(x)&&free(y)&&room()!=='bridge'){
          const target=neighbor(x,vertical);
          if(!free(target))return;
          if(room()==='props')rememberFlats();
          face=directions[horizontal];suggestion='';feedback='';
          return stride(target);
        }
        if(!free(x)&&!free(y))return;
        if(!free(x))dx=0;
      }
      controlsByName[directions[dx?horizontal:vertical]].click();
    }
    function dir(dx,dy){
      if(!onDeck||(!dx&&!dy)){held=null;return;}
      held=[dx,dy];repeatAt=t+.36;
      move(dx,dy);
    }
    function actions(){
      options=true;hidePad();render();
    }
    function press(id){
      if(!onDeck||glide||closed||suspended)return;
      const use=key=>controlsByName[key]?.click();
      if(id==='telephone')return use(suggestion||'hint');
      if(id==='cancel'){
        if(fly.length||held||suggestion){fly=[];held=null;suggestion='';render();return;}
        return room()==='props'&&s.history.length?use('undo'):actions();
      }
      if(id==='action'){
        if(room()==='bridge')return use('wait');
        if(room()==='pit')return use('turn');
        if(room()==='wings')return raised()?use('upstairs'):actions();
        const n=neighbor(s.pos,directions.indexOf(face));
        if(s.flats.includes(n))return use(face);
        feedback='Face a flat to push it.';controller.update();return;
      }
      if(room()==='wings'&&!raised()){
        if(id==='zl')return use('leftDoor');
        if(id==='zr')return use('rightDoor');
      }
      actions();
    }
    function guard(id,then){
      if(s.guards.includes(id))return then();
      suspended=true;hidePad();save();
      fight(id,()=>{
        if(closed)return;
        suspended=false;s.guards.push(id);save();
        const origin=room();then();
        if(room()===origin)score?.cue(songs[origin]);
      });
    }
    function transfer(name,pos=40){
      const before=room();
      s.room=name;s.pos=pos;glide=0;cursor=0;face='up';fly=[];previous=null;
      feedback='';suggestion='';shading=.22;held=null;
      if(before==='band')FarmSixSynth.stopJam();
      if(name==='bridge')s.beat=0;
      if(name==='props'&&!s.parked)resetProps();
      save();activate();
    }
    function activate(){
      backdrop=background(room());score?.cue(songs[room()]);
      // A quit during the Side B fight leaves the party at the deck.
      if(room()==='bridge'&&s.pos===26)return guard(31,()=>transfer('deck'));
      if(room()==='band'&&s.bars<3)playEcho();
      else render();
    }
    function gate(n){
      if(n===18)return guard(30,()=>transfer('props',26));
      if(n===26)return guard(29,()=>transfer('band'));
      if(n===4&&raised())return guard(15,()=>transfer('bridge',18));
    }
    function free(n){
      if(n<0)return false;
      if(room()==='wings')return ![11,15,2,6].includes(n);
      if(room()==='props')return !obstacles.includes(n)&&!s.flats.includes(n);
      return gallery.includes(n);
    }
    function route(n){
      if(s.pos===n)return [];
      const q=[[s.pos,[]]],visited=new Set([s.pos]);
      for(let i=0;i<q.length;i++){
        const [here,path]=q[i];
        for(let k=0;k<4;k++){
          const dest=neighbor(here,k);
          if(!free(dest)||visited.has(dest))continue;
          if(dest===n)return [...path,k];
          visited.add(dest);q.push([dest,[...path,k]]);
        }
      }
      return null;
    }
    function walkTo(n){
      if(room()==='wings'&&s.pos===n)return gate(n);
      const path=route(n);
      if(!path?.length)return;
      fly=path;step(fly.shift());
    }
    function rememberFlats(){
      s.history.push([s.pos,...s.flats]);
      if(s.history.length>96)s.history.shift();
    }
    function stride(n){
      previous=s.pos;s.pos=n;glide=.18;fx('step');busy();
    }
    function moveCursor(dx,dy){
      const col=(cursor%4+dx+4)%4,row=(floor(cursor/4)+dy+3)%3;
      cursor=row*4+col;fx('click');
      if(suggestion){suggestion='';render();}
    }
    function step(k){
      const curr=room();
      if(curr==='pit')return moveCursor([0,1,0,-1][k],[-1,0,1,0][k]);
      const old=s.pos,newPos=k===4?old:neighbor(old,k);
      if(k<4)face=directions[k];
      if(curr==='props'&&!s.parked){
        const out=moveFlat([s.pos,...s.flats],k);
        if(!out){fly=[];feedback='Push from the other side.';render();return;}
        rememberFlats();
        s.flats=out.slice(1);
        if(parked(out)){s.parked=true;s.history=[];fly=[];fx('find');}
      }else if(curr==='bridge'){
        if(!gallery.includes(newPos))return;
        if(!crossing([old,s.beat],k)){
          s.caught=(s.caught||0)+1;
          feedback='Spotted! Try a different step.';
          s.pos=s.checkpoint?22:18;s.beat=0;shading=.3;fx('click');save();render();return;
        }
        s.beat=(s.beat+1)%6;
        if(newPos===22)s.checkpoint=true;
      }else if(!free(newPos)){fly=[];return;}
      stride(newPos);
    }
    function arrived(){
      busy();
      if(fly.length)return step(fly.shift());
      save();
      if(room()==='wings'&&[18,26,4].includes(s.pos)){
        if(s.pos===4&&!raised())feedback='Lift needs power and clearance.';
        else return gate(s.pos);
      }
      if(room()==='bridge'&&s.pos===26)return guard(31,()=>transfer('deck'));
      render();
    }
    function playEcho(){
      entered=[];feedback='';sequence=0;echoAt=0;
      render();
    }
    function guitar(i){
      const needed=phrases[s.bars][entered.length];
      fx('jam-guitar',notes[i]);
      if(needed===notes[i]){
        entered.push(notes[i]);
        if(entered.length===phrases[s.bars].length){
          s.bars++;save();entered=[];
          if(s.bars<3){playEcho();echoAt=t+.76;return;}
          fx('find');
        }
      }else feedback='Try that note again.';
      render();
    }
    function gear(i){
      const next=pull(s.heights,i);
      if(!next)return;
      previousHeights=s.heights;s.heights=next;s.loft=level(next);
      fx(s.loft?'find':'step');save();render();
    }
    function rotate(i){
      suggestion='';cursor=i;s.wires[i]=turn(s.wires[i]);s.pit=lit(s.wires);
      fx(s.pit?'find':'click');save();render();
    }
    // Logical tape is a loop, so the same white leader comes round again.
    // The untimed mode advances one tick by hand with exactly the same cue.
    const cue=()=>[3,9,6][s.leader]/12;
    const ready=()=>abs(phase-cue())<.078;
    function brake(){
      if(!ready()){feedback='A little closer to the white stripe.';fx('click');render();return;}
      fx('find');s.leader++;phase=0;
      if(s.leader===3){s.completed=true;return exit(done);}
      save();render();
    }
    function render(){
      if(closed||suspended)return;
      controls.replaceChildren();controls.scrollTop=0;controlsByName={};mark=null;
      controls.dataset.backRoom=room();
      const current=room();
      if(current==='wings'){
        const nav=pad();
        const title=raised()?'Follow the blue tape.':s.loft?'Power the lift.':s.pit?'Clear the lift.':'Tape’s upstairs. Fix the lift.';
        status(title,nav);
        if(raised())make(nav,'upstairs','Take lift',()=>walkTo(4),true);
        else{
          make(nav,'leftDoor',s.loft?'Props ✓':'Props',()=>walkTo(18));
          make(nav,'rightDoor',s.pit?'Band ✓':'Band',()=>walkTo(26));
        }
        foot(nav);
      }else if(current==='props'&&!s.parked){
        const nav=pad();
        status('Push both sets onto the Xs.',nav);
        make(nav,'undo','Undo',()=>{
          const out=s.history.pop();s.pos=out[0];s.flats=out.slice(1);save();render();
        }).disabled=!s.history.length;
        make(nav,'reset','Reset',()=>{
          if(s.pos!==26||s.flats.some((n,i)=>n!==initialFlats[i])){
            rememberFlats();s.pos=26;s.flats=[...initialFlats];feedback='Reset   ·   B to undo';
          }
          save();render();
        });
        foot(nav);
      }else if(current==='props'){
        status(s.bonus?'Crew passes. Start each fight with an extra Bond.':'Stairs are clear. Something’s rattling in a road case.');
        const nav=row();
        make(nav,'stairs','Climb to the loft',()=>transfer('loft'),true);
        if(!s.bonus)make(nav,'case','Open case',()=>guard(4,()=>{s.bonus=true;save();render();}));
        foot(row(),parent=>make(parent,'return','Wings',()=>transfer('wings',19)));
      }else if(current==='loft'){
        if(s.loft){
          status('The scenery’s clear of the lift.');
          make(row(),'return','Slide down to the wings',()=>transfer('wings',19),true);
        }else{
          status('Raise one set, lower the next. Match all four gold lines.');
          const nav=row();
          for(let i=0;i<4;i++){
            const b=make(nav,'pull'+i,'Pull '+'ABCD'[i],()=>gear(i));
            b.disabled=!pull(s.heights,i);
          }
        }
        foot(row(),p=>{
          if(s.loft)return;
          make(p,'undo','Undo',()=>{
            s.heights=previousHeights;previousHeights=null;save();render();
          }).disabled=!previousHeights;
          make(p,'reset','Reset',()=>{
            if(s.heights.some((n,i)=>n!==loftStart[i]))previousHeights=s.heights;
            s.heights=[...loftStart];save();render();
          });
        });
      }else if(current==='band'){
        if(s.bars===3){
          status('The amp works. The lift’s on the same circuit.');
          make(row(),'pit','Follow the cable',()=>guard(3,()=>transfer('pit')),true);
          foot(row());
        }else{
          status(sequence>=0?'Listen to Jarrod’s part.':'Play it back. Take your time.');
          const nav=row();
          keys.forEach((key,i)=>{
            const b=make(nav,'key'+i,key,()=>guitar(i));
            b.disabled=sequence>=0;b.style.color=lights[i];b.style.flex='1 1 0';
          });
          foot(row(),p=>make(p,'again','Hear it again',playEcho));
        }
      }else if(current==='pit'){
        if(s.pit){
          status('Power’s back.');
          make(row(),'return','Take the stairs to the wings',()=>transfer('wings',25),true);
          foot(row());
        }else{
          const nav=pad();
          status('Wire the amp to the lift.',nav);
          make(nav,'turn','Turn jack',()=>rotate(cursor),true);foot(nav);
        }
      }else if(current==='bridge'){
        const nav=pad();
        status('Red is the next sweep.',nav);
        make(nav,'wait','Wait one beat',()=>step(4),true);foot(nav);
      }else if(current==='deck'){
        status(slow?'Wind to the white stripe.':'Brake when the needle hits the white stripe.');
        const nav=row();
        if(slow)make(nav,'wind','Wind',()=>{phase=(phase+1/12)%1;fx('click');render();});
        mark=make(nav,'stop','Brake',brake,true);
        foot(row());
      }
      if(controller&&tileRoom()&&options){
        make(row(),'resume','Keep playing',render,true);
      }
      if(feedback)note(feedback);
      if(suggestion){
        label(suggestion);
        const b=controlsByName[suggestion];
        if(b)b.style.outline='2px solid var(--mint)';
      }
      busy();
      if(controller&&tileRoom()&&!options){
        if(onDeck)controller.update();
        else{onDeck=true;controller.show({dir,press,prompt});}
      }else hidePad();
    }

    function tag(x,y,str,color=gold){
      const w=span(str)*2+12;
      box(x-w/2,y,w,19,night,ink,color);text(x,y+5,str,color,2);
    }
    function shine(x,y,c){
      const k=round(1.4+sin(t*5));
      r(x-2-k,y,5+k*2,1,c);r(x,y-2-k,1,5+k*2,c);r(x-1,y-1,3,3,paper);
    }
    function hero(x,y){
      e(x,y-2,15,5,'#20091e66');
      person(d,'jason',x,y,t,face,glide?'walk':'idle');
      const h=y-61+round(2*sin(t*5));
      f([[x-7,h-3],[x+7,h-3],[x,h+6]],ink);
      f([[x-5,h-2],[x+5,h-2],[x,h+4]],gold);
    }
    function guide(x,y,radius=16,col=gold){
      for(const sign of [-1,1])for(const dx of [-1,1]){
        line(x+dx*radius,y+sign*radius,x+dx*(radius-6),y+sign*radius,col,2);
        line(x+dx*radius,y+sign*radius,x+dx*radius,y+sign*(radius-6),col,2);
      }
    }
    function floorScene(){
      const props=room()==='props',bridge=room()==='bridge';
      const [x,y]=center(s.pos),[ox,oy]=center(previous??s.pos);
      const tx=round(x+(ox-x)*glide/.18),ty=round(y+(oy-y)*glide/.18);
      if(props){
        for(const n of marks){
          const [xx,yy]=center(n);
          guide(xx,yy-7,15);
          line(xx-9,yy-13,xx+8,yy-2,ink,4);line(xx-9,yy-2,xx+8,yy-13,ink,4);
          line(xx-9,yy-13,xx+8,yy-2,gold,3);line(xx-9,yy-2,xx+8,yy-13,gold,3);
        }
        for(const [id,n] of s.flats.entries())flat(a,...center(n),id,marks.includes(n));
        if(s.parked){
          for(let i=0;i<5;i++)box(5,90+i*10,37,11,'#a57157',ink,paper);
          tag(43,62,'STAIRS',mint);
          person(d,'jarrod',272,161,t,'left');
          if(!s.bonus)shine(253,145,gold);
        }
      }else if(bridge){
        for(const n of gallery){
          const [u,v]=center(n);
          if(swept(n,(s.beat+1)%6)){
            r(u-18,v-15,36,30,'#cb314ba8');
            guide(u,v-1,13,red);r(u-1,v-10,3,10,paper);r(u-1,v+2,3,3,paper);
          }
        }
        for(const path of beams){
          const [u,v]=center(path[s.beat]);
          f([[u-6,22],[u+6,22],[u+19,v+2],[u-19,v+2]],'#ffe66b35');
          e(u,v,18,8,'#fff08e89');e(u,v,11,5,'#fff4b9c7');
          box(u-6,20,13,9,ink,ink,steel);r(u-4,27,9,3,gold);
        }
        tape(a,325,126,t);shine(340,112,mint);
        if(s.checkpoint){r(157,137,38,3,mint);plate(a,176,142,'SAFE',mint);}
      }else{
        const glow=raised()?mint:gold;
        for(const [u,flag] of [[145,s.loft],[207,s.pit]]){
          e(u,36,6,6,ink);e(u,36,4,4,flag?mint:red);r(u-1,34,2,2,paper);
        }
        if(raised()){
          r(148,25,55,47,ink);r(152,26,47,40,'#b78550');
          for(let i=0;i<6;i++)r(156+i*7,26,2,40,'#ffeeba50');
          e(175,67,22,5,'#fffbd391');shine(181,53,paper);
        }
        tag(176,5,'LIFT',glow);
        for(const [u,name,cleared] of [[32,'PROPS',s.loft],[320,'BAND',s.pit]]){
          const c=cleared?mint:gold,k=u<100?-1:1;
          box(u-25,82,51,56,'#8b503c',ink,c);r(u-21,85,43,51,night);r(u-22,131,45,5,'#c66e45');
          for(let j=0;j<3;j++)r(u-19+j*14,87,11,42,'#17172a');
          tag(u,66,name,c);
          for(let j=0;j<2;j++){
            const v=u+round(3*sin(t*4))*k-6*k+11*j*k;
            line(v,101,v+7*k,108,c,2);line(v+7*k,108,v,115,c,2);
          }
        }
        for(const [id,u,v] of [['ramya',56,191],['mei',289,193],['luna',321,194],['jarrod',98,195]]){
          person(d,id,u,v,t,u<176?'right':'left');
        }
        if(!raised()){
          plate(a,105,117,s.loft?'CLEAR':'ROPES',s.loft?mint:paper);
          plate(a,247,117,s.pit?'POWER ON':'NO POWER',s.pit?mint:paper);
        }
      }
      hero(tx,ty);
      if(props)tag(176,4,'SCENE SHOP',s.parked?mint:paper);
      if(bridge)tag(176,4,'CATWALK',paper);
    }
    function loft(){
      const colors=['#5c418c','#385b82','#406895','#624d85'];
      for(let i=0;i<4;i++){
        const x=57+i*79,h=142-s.heights[i]*20,goal=142-target[i]*20;
        const on=h===goal,accent=on?mint:gold;
        for(const dx of [-24,24]){
          r(x+dx-1,18,3,h-12,ink);r(x+dx,18,1,h-12,silver);
          e(x+dx,24,5,5,ink);e(x+dx,24,3,3,'#c28858');r(x+dx,24,1,1,gold);
        }
        box(x-31,h,63,153-h,colors[i],ink,paper);
        for(let j=0;j<4;j++){
          const u=x-29+15*j,v=h+5+((i+j)*9)%14;
          if(v>150)continue;
          box(u,v,14,154-v,'#1f2746',night);
          for(let k=v+3;k<150;k+=6)for(let w=0;w<2;w++)r(u+3+w*5,k,3,3,(k+w)%4?gold:steel);
        }
        r(x-31,h+1,63,3,on?mint:silver);
        for(let j=0;j<10;j++)r(x-34+j*7,goal+1,5,3,accent);
        for(const k of [-1,1]){
          f([[x+k*35,goal-4],[x+k*28,goal+2],[x+k*35,goal+8]],accent);
        }
        box(x-33,167,67,27,on?teal:steel,ink,accent);
        text(x,176,'ABCD'[i]+'  '+s.heights[i]+'-'+target[i],on?mint:paper,2);
        if(suggestion==='pull'+i)shine(x-26,180,gold);
      }
      tag(176,1,'FLY LOFT',paper);
      for(let j=0;j<8;j++)e(37+j*40,206,3,3,s.loft?mint:'#ad704c');
    }
    function rehearsal(){
      r(0,0,352,26,night);tag(176,4,'BAND ROOM    '+min(s.bars+1,3)+' OF 3',gold);
      for(let k=0;k<2;k++){
        const x=k?297:55;
        box(x-22,34,45,54,night,ink,steel);
        for(let j=0;j<5;j++)r(x-16+j*7,39,3,3,j?'#c3865b':mint);
        e(x,64,17,17,ink);e(x,64,14,14,steel);e(x,64,11,11,night);
        e(x,64,5+round(sin(t*15)),5+round(sin(t*15)),silver);
        e(x,64,3,3,steel);
      }
      person(d,'jarrod',137,91,t,'right',sequence>=0?'talk':'idle');
      person(d,'jason',214,91,t,'left');
      box(12,98,328,108,night,ink,silver);r(16,102,320,39,ink);
      if(s.bars===3){
        text(176,115,'SOUND CHECK',mint,2);
        for(let i=0;i<20;i++)r(34+i*15,179-abs(round(13*sin(t*5+i))),12,4+abs(round(13*sin(t*5+i))),lights[i%5]);
        return;
      }
      const phrase=phrases[s.bars],litKey=sequence>0?phrase[sequence-1]:null;
      const x0=176-20*(phrase.length-1);
      for(let i=0;i<phrase.length;i++){
        const x=x0+40*i,n=notes.indexOf(phrase[i]);
        const heard=sequence>i,played=entered.length>i;
        box(x-17,106,35,30,played?teal:night,heard||played?lights[n]:steel);
        text(x,114,heard||played?keys[n]:'-',played?mint:lights[n],3);
      }
      for(let i=0;i<5;i++){
        const x=56+i*60,lit=litKey===notes[i]||suggestion==='key'+i;
        box(x-29,147,59,53,lit?lights[i]:'#ece6d5',ink,paper);
        r(x-27,193,55,5,lit?paper:lights[i]);text(x,173,keys[i],ink,3);
        if(i<4)box(x+22,146,15,26,night,ink,steel);
      }
    }
    function socket(){
      r(0,0,352,216,night);
      for(const x of [3,337]){
        box(x,0,12,216,steel,ink,silver);
        for(let i=0;i<7;i++)e(x+6,15+i*31,3,3,night);
      }
      tag(176,7,'ORCHESTRA PIT',s.pit?mint:paper);
      const live=voltage(s.wires),ox=98,oy=60,k=52;
      box(67,28,218,168,ink,steel,silver);
      for(let i=0;i<12;i++){
        const x=ox+(i%4)*k,y=oy+floor(i/4)*k,c=live.includes(i)?mint:'#c39d83';
        box(x-25,y-25,51,51,'#323b52',night,'#556386');
        for(let j=0;j<4;j++)if(s.wires[i]&(1<<j)){
          const dx=[0,1,0,-1][j],dy=[-1,0,1,0][j];
          line(x-6,y-6,x+dx*25-6,y+dy*25-6,ink,13);
          line(x-4,y-4,x+dx*25-4,y+dy*25-4,c,9);
          line(x-3,y-3,x+dx*25-3,y+dy*25-3,live.includes(i)?paper:'#f7b978',2);
        }
        e(x,y,11,11,ink);e(x,y,9,9,c);e(x,y,6,6,night);r(x-2,y-2,5,5,c);
        if(cursor===i&&!s.pit)guide(x,y,23,paper);
      }
      tag(43,32,'AMP',mint);r(30,58,46,6,mint);
      e(34,61,8,8,ink);e(34,61,5,5,mint);
      const col=s.pit?mint:red;
      tag(307,176,'LIFT',col);r(277,161,43,6,col);e(317,163,8,8,ink);e(317,163,5,5,col);
      for(let j=0;j<14;j++)r(299,119-j*6,15,4,s.pit?mint:steel);
      for(let j=0;j<5;j++)r(39,148+j*5,20,2,steel);
      r(66,203,220,3,ink);r(66,203,round(220*live.length/12),3,mint);
    }
    function deck(){
      const labels=['FIND THE START','CLEAR THE SPLICE','FREE THE TAPE'];
      box(6,4,340,210,night,ink,silver);
      tag(176,12,labels[s.leader],gold);
      box(23,39,306,117,'#24548c',ink,blue);box(31,46,290,97,paper,ink,gold);
      box(75,71,202,45,'#3e6788',ink);
      for(let j=0;j<2;j++){
        const x=j?248:104,radius=j?35-s.leader*7:23+s.leader*7;
        e(x,94,43,43,ink);e(x,94,41,41,'#729fbf');
        e(x,94,radius,radius,'#362436');e(x,94,19,19,ink);e(x,94,17,17,paper);
        for(let k=0;k<6;k++){
          const theta=k*Math.PI/3+phase*2*Math.PI*(j?1:-1);
          e(x+round(cos(theta)*13),94+round(sin(theta)*13),3,3,ink);
        }
        e(x,94,9,9,ink);e(x,94,6,6,steel);
        for(let k=-3;k<4;k++)r(x+k*8,51,3,2,night);
      }
      for(let j=0;j<3;j++){e(161+j*15,94,6,6,ink);e(161+j*15,94,4,4,j<s.leader?mint:j===s.leader?gold:steel);}
      line(104,117+s.leader*7,248,129-s.leader*7,'#482336',2);
      box(23,165,306,39,ink,steel,silver);
      const x=35+round(phase*282),center=35+round(cue()*282);
      for(let i=0;i<=12;i++)r(34+round(i/12*282),173,2,9,steel);
      r(center-21,170,43,28,paper);r(x-3,170,7,28,ready()?teal:red);
      f([[x-7,165],[x,174],[x+7,165]],gold);
    }
    // On taller screens the scenery above and below the stage stays in
    // view. The illuminated route is also a second set of doors in the wings.
    function margins(){
      const h=max(0,Math.ceil((d.canvas.height-216)/2));
      if(!h)return;
      const current=room(),high=current==='bridge'||current==='deck';
      r(0,-h,352,h,ink);r(0,216,352,h,ink);
      for(let k=0;k<h;k+=30){
        const y=-h+k;
        r(0,y,352,2,'#3e405d');
        for(let x=2;x<352;x+=50){
          line(x,y,x+24,y+29,'#2d3049',2);line(x+24,y+29,x+49,y,'#2d3049',2);
        }
      }
      for(const x of [5,17,332,345]){
        r(x,-h,2,h,'#9c6d52');
        for(let i=5;i<h;i+=12)r(x-1,i-h,4,3,'#f9bb6d');
      }
      for(const x of [42,95,256,310]){
        r(x-1,-h,3,h,steel);e(x,-7,6,6,ink);e(x,-7,4,4,'#af6c45');r(x-1,-9,2,4,paper);
      }
      const y=-floor(h/2);
      if(h>=48){
        // The same seed-dropping smoke that follows the player in town.
        // Its native aspect ratio keeps the whole cloud within this margin.
        FarmWeather.drawCloud(d,176,y,Math.min(298,Math.floor(h*2.55)),t);
        if(h>=98){
          const centerY=y-21;
          for(let j=0;j<11;j++)line(173-j*4,centerY+4+round(5*sin(j*.65+t)),169-j*4,centerY+4+round(5*sin((j+1)*.65+t)),'#df7381',2);
          tape(a,176,centerY+round(2*sin(t*2)),t);
          if(!high)shine(195,centerY-8,gold);
          const rail=y+18;
          for(const [k,x,flag,name] of [['props',78,s.loft,'ROPES'],['pit',274,s.pit,'POWER']]){
            const glow=flag?mint:k===current||current==='band'&&k==='pit'||current==='loft'&&k==='props'?gold:silver;
            line(x,rail,176,rail,glow,2);line(x,rail-34,x,rail,glow,2);
            tag(x,rail-37,name,glow);
            e(x,rail,6,6,ink);e(x,rail,4,4,glow);
          }
          tag(176,rail-8,high?'CATWALK':'LIFT',raised()?mint:gold);
        }else tag(176,y-10,roomNames[current],paper);
      }
      for(let i=0;i<h;i+=21){
        const y=222+i;
        for(let j=0;j<12;j++){
          const x=5+j*30;
          box(x,y,25,19,'#611f40',ink,'#934552');r(x+4,y+2,17,12,'#451c38');
          r(x-1,y+8,3,9,'#936050');r(x+24,y+8,3,9,'#936050');
        }
      }
      if(h>=72){
        const y=216+min(h-8,82);
        for(const [id,x] of [['stokes',78],['brian',137],['molly',214],['sarah',277]]){
          person(d,id,x,y,t,'up',s.completed?'win':'idle');
          box(x-14,y-16,29,19,'#74304c',ink,'#ab4856');
          r(x-10,y-12,21,12,'#5c2741');
        }
        if(h>=100){
          const caption=({
            wings:raised()?'BOTH LIGHTS GREEN':'ORIGINAL TAPE UPSTAIRS',
            props:s.parked?'FIRE STAIRS OPEN':'MOON AND MOUNTAIN',
            loft:s.loft?'LIFT CLEAR':'A TO B TO C TO D TO A',
            band:s.bars===3?'FOLLOW THE CABLE':'YOUR GUITAR AND HIS DRUMS',
            pit:s.pit?'POWER ON':'TAP A JACK TO TURN IT',
            bridge:'STAY OUT OF THE RED',
            deck:slow?'WIND BY HAND':'WATCH THE WHITE STRIPE'
          })[current];
          tag(176,216+h-23,caption,s.bonus?mint:paper);
        }
      }
      for(let x=7;x<352;x+=16){
        r(x-1,216,8,6,night);e(x+3,219,2,2,high?'#7793da':gold);
      }
    }
    function draw(ctx,now,playing=true){
      if(closed||suspended)return;
      if(typeof ctx==='number')now=ctx;
      const dt=last==null?0:max(0,min(.2,now-last));last=now;
      if(playing&&!document.hidden){
        t+=dt;shading=max(0,shading-dt);
        if(glide>0){glide=max(0,glide-dt);if(!glide)arrived();}
        if(held&&onDeck&&!glide&&t>=repeatAt){repeatAt=t+.21;move(...held);}
        if(sequence>=0&&t>=echoAt){
          const phrase=phrases[s.bars];
          if(sequence<phrase.length){fx('jam-tom',phrase[sequence++]);echoAt=t+.56;}
          else{sequence=-1;render();}
        }
        if(room()==='deck'&&!slow){
          phase=(phase+dt/(3.3-.36*s.leader))%1;
          mark?.classList.toggle('six-primary',ready());
        }
      }
      if(closed||suspended)return;
      margins();d.drawImage(backdrop,0,0);
      if(room()==='loft')loft();
      else if(room()==='band')rehearsal();
      else if(room()==='pit')socket();
      else if(room()==='deck')deck();
      else floorScene();
      if(onDeck){
        plate(a,47,9,'Y  '+hintLabel().toUpperCase(),mint);
        plate(a,305,9,'X  MENU',paper);
      }
      if(shading)r(0,0,352,216,'rgba(19,17,36,'+min(1,shading*3)+')');
    }
    function tap(x,y){
      if(closed||suspended||options||glide||sequence>=0||y>=216)return;
      if(y<0){
        if(room()==='wings'&&d.canvas.height>=412){
          if(x<118)walkTo(18);
          else if(x>234)walkTo(26);
          else walkTo(4);
        }
        return;
      }
      if(onDeck&&y<25){
        if(x<88)return press('telephone');
        if(x>264)return press('homes');
      }
      const k=room(),cell=min(8,max(0,round((x-24)/38)))+9*min(4,max(0,round((y-66)/33)));
      const hit=key=>controlsByName[key]?.click();
      if(k==='wings'){
        if(x<77&&y>50&&y<154)return walkTo(18);
        if(x>275&&y>50&&y<154)return walkTo(26);
        if(x>118&&x<232&&y<82)return walkTo(4);
        return walkTo(cell);
      }
      if(k==='props'){
        if(s.parked)return hit(x<90?'stairs':x>214?'case':'');
        if(!s.flats.includes(cell))return walkTo(cell);
      }
      if(k==='bridge'||k==='props'){
        const dir=directions.findIndex((_,i)=>neighbor(s.pos,i)===cell);
        if(dir>=0)return hit(directions[dir]);
        if(k==='bridge'&&cell===s.pos)return hit('wait');
      }
      if(k==='loft'&&!s.loft)return hit('pull'+round((x-57)/79));
      if(k==='band'&&s.bars<3&&y>133)return hit('key'+round((x-56)/60));
      if(k==='pit'&&!s.pit&&x>=72&&x<280&&y>=34&&y<190)rotate(floor((x-72)/52)+4*floor((y-34)/52));
      if(k==='deck')hit('stop');
    }
    function input(key){
      if(closed||suspended)return false;
      if(key==='back'){
        if(options)controlsByName.resume.click();
        else if(onDeck){fly=[];held=null;actions();}
        else exit(leave);
        return true;
      }
      if(glide||sequence>=0)return true;
      if(onDeck&&key==='ok'){press('action');return true;}
      const btns=keysForRoom().filter(b=>!b.closest('[hidden]')),i=btns.indexOf(document.activeElement);
      if(key==='ok'){
        const main=btns.find(b=>b.hasAttribute('data-back-suggested'))||btns.find(b=>b.classList.contains('six-primary'));
        (btns[i]||main||btns[0])?.click();
      }else if(!options&&controlsByName[key])controlsByName[key].click();
      else if(directions.includes(key)){
        const step=key==='up'||key==='left'?-1:1;
        btns[(max(0,i)+step+btns.length)%btns.length].focus({preventScroll:true});
      }else return false;
      return true;
    }
    function stop(){
      if(closed)return;
      closed=true;hidePad();FarmSixSynth.stopJam();
      delete controls.dataset.backRoom;delete controls.dataset.backBusy;
    }
    activate();
    return {draw,input,tap,stop};
  }
  return {start};
})();

