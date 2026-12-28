/* A negative at Briarwood, a gauge on a ledge and one very small curling
   match on an air table. Nothing waits on the speed of the player. */
'use strict';
window.FarmSwapJourneys=H=>{
  const {A,q,access,write,note,audio,page,panel,paint,pointer}=H;
  const {actions,text,fine}=FarmPage;
  const {w,h,rand,wave}=A;
  const {ink,deep,blue,cloud,aqua,mint,teal,pine,green,leaf,light,gold,white,cream,sand,yellow,peach,tomato,
    red,rose,wine,lilac,purple,bark,oak,wood,brick}=A.paint;
  const local=id=>q().sideWork?.[id]||{};
  function save(id,part){return write({sideWork:{...q().sideWork,[id]:{...local(id),...part}}});}
  function picture(a,n){
    const {r,e,f,box,line}=a;
    r(0,0,w,h,sand);box(5,4,200,144,cream,bark,white);
    r(10,10,190,80,brick);
    e(40,36,20,20,light);
    for(let i=0;i<7;i++){
      const x=14+i*32,y=68-rand(34,i)%23;
      r(x,y,5,40,bark);e(x,y,23,14,wood);e(x+7,y-8,17,10,oak);
    }
    r(10,83,190,59,wood);for(let i=0;i<130;i++)r(11+rand(i,5)%185,86+rand(i,8)%52,4,1,brick);
    line(20,31,190,43,bark,2);
    for(let i=0;i<4;i++){
      const x=28+i*37,y=37+i*3;
      r(x,y-6,4,12,oak);r(x-2,y+2,11,26,white);r(x-2,y+6,11,4,red);
      if(i!==2)e(x+8,y+27,11,6,white);
    }
    e(111,114,62,10,'#41324188');
    e(97,91,48,24,bark);e(102,92,35,18,oak);
    for(const x of [60,73,116,131]){
      r(x,99,9,19,bark);e(x+6,118,8,4,cream);
    }
    e(141,74,26,23,oak);e(130,73,10,18,bark);e(150,68,7,10,wood);
    e(151,77,2,3,ink);r(151,76,1,1,cream);
    e(159,84,18,9,cream);e(174,81,6,4,ink);
    for(let i=0;i<16;i++)e(62-2*i,88-2*i+wave(i*.4,6),5,5,bark);
    r(146,91,18,14,cream);r(146,95,18,4,red);
    for(let i=0;i<13;i++)e(161+i,93+i*2,5,6,sand);
    for(const x of [21,29,169,177,185])r(x,130,4,4,cream);
  }
  function negative(done,goBack){
    const v=new Set(local('wash').tiles||[]);
    const root=page('A very dark piece of glass','Wipe nine panes of glass to find out what happened on the washing line.',
      text('Grandma says, “I’ve already counted the socks. Count the teeth.”')+
      '<div class="swap-reading" aria-live="polite"></div><div class="swap-find"></div><div class="swap-lower"></div>'+
      fine('Wipe the picture with a finger, or lift the cloth from each pane below.'),[
        ['See the negative',()=>{if(save('wash',{tiles:[]})){v.clear();update();}},'reset'],
        ['At the kitchen table',goBack,'back']
      ]);
    const hint=root.querySelector('.swap-reading'),lower=root.querySelector('.swap-lower'),grid=root.querySelector('.swap-find');
    function update(){
      hint.textContent=v.size===9?'The missing half is still in somebody’s mouth.':v.size+' of 9 panes clear.';
      [...grid.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(v.has(j))));
      lower.replaceChildren();
      actions([v.size===9&&['Look where the line ends',done,'finish']],lower);
    }
    function reveal(i){
      if(i<0||i>8||v.has(i))return;
      if(!save('wash',{tiles:[...v,i]}))return;
      v.add(i);audio([2+v.size]);update();
    }
    actions(['Top left','Top','Top right','Left','Center','Right','Bottom left','Bottom','Bottom right']
      .map((l,j)=>[l,()=>reveal(j),'glass'+j]),grid);
    update();
    const c=paint(root,(a,n)=>{
      picture(a,n);
      for(let j=0;j<9;j++){
        if(v.has(j))continue;
        const x=Math.floor(j%3*w/3),y=Math.floor(Math.floor(j/3)*h/3);
        a.box(x,y,70,51,'#23162bf0',wine,red);
        for(let i=0;i<5;i++)a.r(x+rand(i,j)%36,y+3+rand(i,8)%45,29,1,'#ffb8a322');
        a.e(x+34,y+25,2,2,'#fff0af9b');
      }
      if(!v.size)for(let i=0;i<10;i++)a.e(32+i*15,25+wave(.26*n+i,4),1,1,cream);
    },85);
    c.classList.add('swap-rub');
    let active;
    function rub(e){
      const b=c.getBoundingClientRect(),u=(e.clientX-b.left)/b.width,v=(e.clientY-b.top)/b.height;
      if(u>=0&&u<1&&v>=0&&v<1)reveal(Math.floor(u*3)+Math.floor(v*3)*3);
    }
    c.onpointerdown=e=>{if(active==null){active=e.pointerId;c.setPointerCapture(active);rub(e);}};
    c.onpointermove=e=>{if(e.pointerId===active)rub(e);};
    c.onpointercancel=c.onlostpointercapture=c.onpointerup=()=>{active=null;};
  }
  const instructions=[
    ['The high pool',5,'The mark just below a full cup. Watch the tallest ledge.'],
    ['The line of green weed',2,'A third of the cup left. Look for the middle ledge.'],
    ['A little shell',4,'After the water turns, try two thirds of the cup.']
  ];
  function shore(a,n,state){
    const {r,e,box,line}=a;
    const t=state.depth,top=107-8*t;
    A.pattern(a,n,true);
    for(let j=0;j<5;j++){
      const x=j*45-7,y=48+rand(4,j)%16;
      e(x,y,38,9,blue);e(x+3,y+3,24,7,pine);
    }
    r(0,top,w,h-top,blue);
    for(let j=0;j<110;j++){
      const x=rand(j,48)%w,y=top+rand(17,j)%(h-top);
      r(x+wave(j+n*.13,3),y,5,1,j%3?cloud:aqua);
    }
    for(let i=0;i<3;i++){
      const x=29+i*52,y=107-instructions[i][1]*8;
      r(x-15,y,30,130-y,pine);e(x,y,19,8,teal);e(x,y-3,13,4,cloud);
      for(let j=0;j<7;j++)e(x-16+5*j,y+4,3,2,green);
      const dz=i===1?6:0;
      if(i===2){e(x,y-5,7,5,peach);r(x-2,y-9,4,2,cream);}
      if(i===1)for(let j=0;j<5;j++)line(x+j*3-6,y-3,x+j*3-5,y-dz-5,leaf);
      if(y>top)r(x-19,top,38,123-top,'#4185a3c9');
      else r(x-15,y+6,30,top-y,'#eeeeaa44');
      if(i<=state.part)e(x,y-15,4,4,i<state.part?mint:yellow);
    }
    for(let j=0;j<26;j++)e(j*8,top+wave(.17*n+j,2),5,1,white);
    box(160,39,45,89,cream,bark,white);
    box(167,58,26,50,'#f5edd8',teal);
    r(169,top,22,107-top,aqua);
    for(let j=0;j<7;j++)r(168,107-j*8,j%2?7:13,1,bark);
    a.text(182,45,'MUG',bark);a.text(182,113,String(t)+' OF 6',ink);
    const goal=state.part<3?instructions[state.part][1]:state.depth;
    line(193,107-goal*8,201,107-goal*8,red,2);
    for(let j=0;j<3;j++){e(85+j*15,138,5,5,ink);e(85+j*15,138,4,4,j<state.part?yellow:cream);}
  }
  function tide(done,goBack){
    const state={depth:6,part:0,...local('lunch')};
    const root=page('Mika’s three waterlines','A marked mug and three stone ledges. Adjust the water to each mark.',
      '<div class="swap-reading" aria-live="polite"></div><div class="swap-three"></div><div class="swap-lower"></div>'+
      fine('Slide the waterline on the cup, or let the tide fall and rise by one mark at a time.'),[
        ['Start a new tide',()=>{if(save('lunch',{depth:6,part:0}))tide(done,goBack);},'reset'],
        ['Back to the shore',goBack,'back']
      ]);
    const hint=root.querySelector('.swap-reading'),lower=root.querySelector('.swap-lower');
    function render(msg=''){
      const full=state.part===3,goal=instructions[state.part];
      hint.textContent=full?'All three marks are on the cup.':(msg||goal[0]+'. '+goal[2])+' · '+state.depth+' of 6.';
      lower.replaceChildren();actions([full&&['Turn the mug around',done,'finish']],lower);
    }
    function water(depth){
      if(state.part===3)return;
      const t=Math.max(0,Math.min(6,depth));
      if(t!==state.depth&&save('lunch',{...state,depth:t})){state.depth=t;render();}
    }
    function mark(){
      if(state.part===3)return;
      const d=instructions[state.part][1]-state.depth;
      if(d)return render('Bring the water '+(d>0?'up ':'down ')+Math.abs(d)+' marks');
      if(!save('lunch',{...state,part:state.part+1}))return;
      state.part++;audio([state.depth+2,11]);render();
    }
    actions([['Lower',()=>water(state.depth-1),'lower'],['Mark',mark,'mark'],['Raise',()=>water(state.depth+1),'raise']],
      root.querySelector('.swap-three'));
    render();const c=paint(root,(a,n)=>shore(a,n,state));
    c.classList.add('swap-rub');
    let hand;
    function slide(e){
      const b=c.getBoundingClientRect(),y=(e.clientY-b.top)*h/b.height;
      water(Math.round((107-y)/8));
    }
    c.onpointerdown=e=>{if(hand==null){hand=e.pointerId;c.setPointerCapture(hand);slide(e);}};
    c.onpointermove=e=>{if(e.pointerId===hand)slide(e);};
    c.onpointercancel=c.onlostpointercapture=c.onpointerup=()=>{hand=null;};
  }
  // The table is folded at the walls. Reflected positions come from an
  // unfolded line, so slow frames and the still version land identically.
  const launchRows=[{y:44,m:0},{y:116,m:1},{y:69,m:1}];
  function aim(k){
    const z=launchRows[k],y0=80,dy=z.m?2*127-z.y-y0:z.y-y0;
    return Math.round(dy/9);
  }
  function point(u,bearing){
    const lo=30,hi=127,span=hi-lo;
    const unfold=80+bearing*9*u;
    const d=((unfold-lo)%(span*2)+2*span)%(2*span);
    return [23+163*u,lo+span-Math.abs(span-d)];
  }
  function rinkArt(a,n,s){
    const {r,e,line,box,text}=a;
    A.pattern(a,n);
    box(6,9,198,135,deep,ink,blue);
    box(11,24,188,111,aqua,ink,white);
    for(let j=0;j<12;j++)line(12,j*9+27,197,j*9+27,'#f9ffff55');
    for(let j=0;j<33;j++)line(12+j*6,26,12+j*6,133,'#3b849530');
    line(105,26,105,132,teal);e(105,79,16,16,teal);e(105,79,15,15,aqua);
    const target=launchRows[Math.min(2,s.stage)];
    box(182,target.y-10,16,20,red,wine,peach);
    r(184,target.y-6,12,12,cream);r(184,target.y-1,12,2,red);
    if(!s.moving){
      for(let j=0;j<27;j++){
        const [x,y]=point(j/27,s.bearing);
        e(x,y,1,1,target.m&&s.bearing<=5?blue:teal);
      }
    }
    for(let i=0;i<3;i++){
      e(24+14*i,16,5,5,ink);e(24+14*i,16,3,3,i<s.stage?light:aqua);
    }
    const [x,y]=point(s.u,s.bearing);
    e(x,y+3,8,4,'#23415c77');A.icon(a,'truck',x,y,.85);
    text(133,14,target.m?'ONE BANK':'DIRECT',white);
  }
  function puck(done,goBack){
    const s={stage:local('night').stage||0,bearing:0,u:0,moving:false};
    const root=page('After hours','A truck glides over an air table. Send it to the red mark on the right.',
      '<div class="swap-reading" aria-live="polite"></div><div class="swap-three"></div><div class="swap-lower"></div>'+
      fine('Choose a direction by tapping the table or using the controls. The dotted path reflects off the walls. Then send it.'),[
        ['Start at the first mark',()=>{if(save('night',{stage:0}))puck(done,goBack);},'reset'],['Back to the rink',goBack,'back']
      ]);
    const hint=root.querySelector('.swap-reading'),lower=root.querySelector('.swap-lower');
    function update(msg=''){
      const over=s.stage===3,goal=launchRows[s.stage];
      hint.textContent=over?'Three stops. The last one is exactly where you left the little bell.':(msg||
        (goal.m?'Bounce it once off the bottom edge.':'Aim right at the mark.'))+' · '+(s.bearing===0?'Straight':s.bearing>0?'Down '+s.bearing:'Up '+-s.bearing);
      lower.replaceChildren();
      actions([over&&['Ring the bell',done,'finish'],!over&&['See Lee’s line',()=>turn(aim(s.stage)),'aim']],lower);
    }
    function turn(b){if(s.moving||s.stage===3)return;s.bearing=Math.max(-12,Math.min(16,b));s.u=0;update();}
    function arrive(){
      s.moving=false;s.u=1;
      const [,y]=point(1,s.bearing),t=launchRows[s.stage];
      if(Math.abs(y-t.y)>5||t.m&&80+s.bearing*9<127)return update('Very nearly. Try Lee’s line.');
      if(!save('night',{stage:s.stage+1}))return;
      s.stage++;s.bearing=0;s.u=0;audio([7,11,12+s.stage]);update();
    }
    function send(){
      if(s.stage===3)return;
      if(s.moving||H.reduced())return arrive();
      s.moving=true;s.u=0;hint.textContent='It’s off. Tap Send again to arrive.';
    }
    actions([['Aim up',()=>turn(s.bearing-1),'up'],['Send',send,'send'],['Aim down',()=>turn(s.bearing+1),'down']],
      root.querySelector('.swap-three'));
    update();const c=paint(root,(a,n)=>{
      if(s.moving){
        s.u=Math.min(1,s.u+.045);
        if(s.u>=1)arrive();
      }
      rinkArt(a,n,s);
    },45);
    pointer(c,(x,y)=>turn(Math.round((y-80)/9*163/Math.max(20,x-23))));
  }
  return {wash:negative,lunch:tide,night:puck};
};
