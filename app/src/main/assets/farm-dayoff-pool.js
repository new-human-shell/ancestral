/* Notes by the pool, notes above the washing machines. */
'use strict';
window.FarmDayOffPool=H=>{
  const {A,D,begin,paint,press,notes}=H;
  const I=FarmDayOffInteriors,V=FarmDayOffViews;
  const {w,h,wave,pi,fit,rnd,mod}=A;
  const {ink,black,navy,denim,blue,lake,sea,cyan,sky,iris,mist,ice,cream,white,lemon,sun,honey,rust,orange,red,
    coral,rose,pink,shell,violet,blush,bark,wood,clay,sand,beige,pine,deep,teal,grass,green,bud,lime}=A.C;

  function rope(k){
    const {s,root,update,finish}=begin(k,'Two boards on a pool. Put a knot in the string at each place you meet.',
      'Leda’s board is blue. Yours is yellow. Choose how far to push your board to meet Leda’s exactly, then tie a knot.',
      {push:3,pool:0,trial:false,knots:[]});
    const lengths=[7,11,15],blueGo=[4,5,9];
    const done=()=>s.pool===lengths.length;
    const row=()=>Math.min(2,s.pool),distance=()=>lengths[row()],other=()=>blueGo[row()];
    const gap=()=>distance()-s.push-other(),correct=()=>s.trial&&gap()===0;
    let phase=s.trial?1:0;
    function set(i){
      if(done())return;
      phase=0;s.push=fit(Math.round(i),1,distance()-1);s.trial=false;sync();
    }
    function launch(){
      if(done())return;
      phase=A.still()?1:0;s.trial=true;notes([1,5,8]);sync();
    }
    function tie(){
      if(!correct()||done())return;
      s.knots.push(s.push);s.pool++;s.trial=false;if(done())s.trial=true;
      phase=done()?1:0;notes([9,12]);sync();
    }
    function help(){
      if(correct())return tie();
      set(distance()-other());launch();
    }
    function sync(){
      const status=done()?'Three knots. A wet handful of string.':correct()?'Right there. Tie it before you forget.':
        s.trial?(gap()<0?'Past by ':'Short by ')+Math.abs(gap())+'. Try another push.':
        'Across · '+distance()+'. Leda · '+other()+'. You · '+s.push+'.';
      update(status,done()?[]:[['Shorter',()=>set(s.push-1),'minus'],[correct()?'Tie':'Push off',correct()?tie:launch,'push'],['Longer',()=>set(s.push+1),'plus']],
        done()?[finish('Bring the string in','Three little journeys across the water · '+s.knots.join(', ')+'.')]:
         [[correct()?'Tie the knot':'Let Leda guide one',help,'assist']]);
    }
    sync();
    const c=paint(root,(a,raw)=>{
      const {e,r,line,box,text}=a,n=A.frame(raw);V.tiles(a);
      r(0,0,w,h,ice);A.water(a,0,18,w,88,n,true);
      for(let j=0;j<19;j++)for(const y of [29,95])e(5+j*13,y+wave(j*.51+n*.12),6,3,j%2?red:cream);
      r(20,61,192,1,ice);
      for(let i=0;i<=distance();i++)r(20+i*192/distance(),57,2,9,ice);
      if(s.trial)phase=Math.min(1,phase+.05);
      const u=phase*(2-phase),x=20+192*s.push*u/distance(),v=212-192*other()*u/distance();
      for(const [X,b,color] of [[x,-1,sun],[v,1,blue]]){
        const Y=61+wave(n*.15+b*3);
        e(X+b*8,Y+3,14,8,denim);e(X+b*9,Y,10,7,color);r(X+b*8,Y-4,3,4,white);
        if(phase<1)for(let i=0;i<3;i++)r(X+b*(18+i*6),Y+wave(i+n*.19,5),4,2,cream);
      }
      line(17,122,215,122,bark,3);line(17,122,215,122,sand);
      for(let j=0;j<s.knots.length;j++){
        const t=20+j*63+5*s.knots[j];
        e(t,122,7,7,bark);e(t,122,5,5,sand);e(t,122,2,2,wood);
      }
      if(correct()&&phase>=1)A.sparkle(a,x,62,4+wave(n*.16),lemon);
      text(29,7,'YOU',ink);text(191,7,'LEDA',ink);
    },50);
    press(c,(x,y)=>y>107&&correct()?tie():set((x-20)*distance()/192));
  }

  function corner(k){
    const {s,root,update,finish}=begin(k,'A long paper bookmark sticking out of an open book. Fold each end to the nearest blue dots.',
      'Each fold shortens the paper on one end and turns a letter over. Fit it between the blue threads without covering any of the three words.',
      {left:0,right:0});
    const L=()=>s.left,R=()=>8-s.right;
    const done=()=>L()===2&&R()===6;
    function fold(side,amount){
      s[side]=fit(s[side]+amount,0,4);notes([3+s[side]]);sync();
    }
    function help(){
      const q=L()!==2?'left':'right';fold(q,s[q]<2?1:-1);
    }
    function sync(){
      const side=L()!==2?'left':'right';
      const msg=done()?'Folded to the two threads. On the back · YOU MAY WATCH.':
        (s[side]<2?'Fold the ':'Open the ')+side+' end '+Math.abs(2-s[side])+' more.';
      update(msg,done()?[]:[
        ['Fold left',()=>fold('left',1),'left'],['Fold right',()=>fold('right',1),'right'],
        ['Open left',()=>fold('left',-1),'ol'],['Open right',()=>fold('right',-1),'or']],
        done()?[finish('Mark her place','On the back of a wet bookmark · YOU MAY WATCH.')]:[['Fold together',help,'assist']],2);
    }
    sync();
    const c=paint(root,(a,raw)=>{
      const {r,e,line,box,text,f}=a,n=A.frame(raw);A.water(a,0,0,w,h,n,true);
      box(9,17,214,119,denim,ink,cream);box(14,13,203,118,beige,ink,sand);
      for(const x of [16,116]){
        box(x,10,101,116,cream,wood,white);
        for(let i=0;i<13;i++)r(x+9,21+i*7,65+rnd(i,45)%19,2,sand);
      }
      r(114,13,3,113,wood);
      const X=i=>16+i*22;
      for(const j of [2,6]){
        r(X(j)-1,19,3,96,blue);
        for(let i=0;i<3;i++)e(X(j),28+i*38,4,4,sky);
      }
      for(let j=L();j<=R();j++){
        const x=X(j),y=55+wave(n*.1+j,1);
        box(x-11,y,23,29,j===L()||j===R()?ice:mist,denim,white);
        if(j>2&&j<6)text(x,y+13,['YOU','MAY','WATCH'][j-3],ink);
        if(j===L()||j===R()){
          f([[x-9,y+3],[x+9,y+13],[x-9,y+26]],cyan);
          if(j===R())f([[x+9,y+3],[x-9,y+13],[x+9,y+26]],blue);
        }
      }
      if(done())A.sparkle(a,175,91,4+wave(n*.2),lemon);
      for(let i=0;i<3;i++)e(194+wave(i,13),30+7*i,4,6,'#437eda69');
    });
    press(c,(x,y)=>fold(x<116?'left':'right',y<88?1:-1));
  }

  function shade(k){
    const {s,root,update,finish}=begin(k,'Three folding chairs on the pavement. Nobody can see when two people sit in the same column.',
      'Choose three places under the striped awnings. One per row and one per column, so everyone can see the horn at the far end.',
      {chair:[0,0,0],row:0});
    const safe=[[1,3],[1,2],[2,3]];
    const good=i=>safe[i].includes(s.chair[i]);
    const clear=i=>s.chair.filter(x=>x===s.chair[i]).length===1;
    const misplaced=()=>s.chair.findIndex((v,i)=>!good(i)||!clear(i));
    function move(i,j){
      s.row=i;s.chair[i]=mod(j,4);notes([5+i*2]);sync();
    }
    function help(){
      const routes=[[1,2,3],[3,1,2]],dist=r=>r.filter((x,i)=>s.chair[i]!==x).length;
      const r=dist(routes[0])<=dist(routes[1])?routes[0]:routes[1];
      const i=r.findIndex((x,j)=>s.chair[j]!==x);if(i>=0)move(i,r[i]);
    }
    function sync(){
      const j=misplaced(),done=j===-1;
      const status=done?'A clear view and three patches of shade.':
        'Chair '+(j+1)+(good(j)?' is in somebody’s way.':' needs shade in column '+(safe[j][0]+1)+' or '+(safe[j][1]+1)+'.');
      update(status,done?[]:s.chair.map((c,i)=>['Seat '+(i+1),()=>move(i,c+1),'chair'+i,'Column '+(c+1)]),
        done?[finish('Wave them in','Three places under three different awnings.')]:
          [['Find a shady spot',help,'assist']],3,s.chair.map((_,i)=>good(i)&&clear(i)?i:-1));
    }
    sync();
    const c=paint(root,(a,raw)=>{
      const {r,e,box,text,line}=a,n=A.frame(raw);
      r(0,0,w,h,beige);
      for(let j=0;j<7;j++)r(0,j*24,w,1,sand);
      V.striped(a,2,2,228,14,coral);
      for(let i=0;i<3;i++){
        const y=51+42*i;
        for(let j=0;j<4;j++){
          const x=39+j*51;
          box(x-22,y-29,46,39,safe[i].includes(j)?denim:sand,wood,cream);
          if(safe[i].includes(j)){
            for(let d=0;d<4;d++)r(x-18+10*d,y-27,4,31,'#d4edff2f');
          }else A.sparkle(a,x+10,y-20,3+wave(n*.13+j),lemon);
          if(i===0)text(x,16,String(j+1),ink);
        }
        const x=39+s.chair[i]*51;
        A.shadow(a,x,y+1,16,4);
        A.scale(a,x,y,1.28,()=>A.chair(a,0,0,good(i)&&clear(i)?teal:coral));
        text(8,y-7,String(i+1),ink);
      }
    });
    press(c,(x,y)=>move(fit(Math.round((y-40)/42),0,2),fit(Math.round((x-39)/51),0,3)));
  }

  function signal(k){
    const {s,root,update,finish}=begin(k,'Two rows of upstairs windows. Pass each wave through the open windows to the last house.',
      'Each wave travels to a neighbor along a clothesline. A closed window holds the turn up. Pass both yellow stars before the end. Each window can wave once per verse.',
      {current:0,played:[0],round:0});
    const rows=[
      [[1,3],[0,4],[5],[0,4],[1,3,5],[2,4]],
      [[1,3],[0,2,4],[1,5],[0],[1,5],[2,4]],
      [[1,3],[0,2],[1,5],[0,4],[3,5],[2,4]]
    ];
    const through=[[1,4],[1,2],[3,4]];
    const done=()=>s.round>=3;
    const row=()=>Math.min(s.round,2);
    const links=()=>rows[row()];
    const options=()=>links()[s.current].filter(j=>!s.played.includes(j));
    const suggested=()=>through[row()].concat(5);
    function again(){
      if(done())return;
      s.current=0;s.played=[0];sync();
    }
    function pass(i){
      if(done()||!options().includes(i))return;
      notes([[0,4,7,2,5,9][i]]);s.current=i;s.played.push(i);
      if(i===5&&through[row()].every(j=>s.played.includes(j))){
        s.round++;
        if(!done()){s.current=0;s.played=[0];}
        notes([2,7,12]);
      }
      sync();
    }
    function help(){
      const path=[0,...suggested()];
      if(!s.played.every((v,i)=>path[i]===v)){s.current=0;s.played=[0];}
      pass(path[s.played.length]);
    }
    function sync(){
      const msg=done()?'Three waves all the way up the street.':s.current===5?'Someone missed it. Send it again.':
        'Wave '+(s.round+1)+' · through '+through[row()].map(i=>i+1).join(' and ')+' to window 6. You’re at '+(s.current+1)+'.';
      update(msg,done()?[]:options().map(i=>['Window '+(i+1),()=>pass(i),'wave'+i]),
        done()?[finish('Listen from the top','Three little waves. A sound coming back from round the bend.')]:
          [['Pass it along',help,'assist'],['Start this wave again',again,'clear']],2);
    }
    sync();
    const X=i=>43+i%3*73,Y=i=>41+Math.floor(i/3)*65;
    const cast=[k,'michael','danielle','charles','linn','tracy'].map(D.actor);
    const c=paint(root,(a,raw)=>{
      const {r,e,box,text,line}=a,n=A.frame(raw);
      r(0,0,w,h,clay);
      for(let j=0;j<11;j++)for(let z=-1;z<9;z++)box(z*29+j%2*14,j*14,30,15,clay,wood,sand);
      for(let i=0;i<6;i++){
        for(const j of links()[i]){
          if(i>=j)continue;
          const color=s.played.includes(i)&&s.played.includes(j)?lemon:navy;
          line(X(i),Y(i),X(j),Y(j),color,3);
        }
      }
      for(let i=0;i<6;i++){
        const x=X(i),y=Y(i),lit=s.played.includes(i),star=through[row()].includes(i);
        box(x-23,y-26,46,49,lit?teal:wood,ink,cream);box(x-20,y-23,40,43,lit?lemon:denim,ink,sky);
        A.sprite(a,cast[i],x,y+17+wave(n*.19+i),'down');
        box(x-22,y+15,44,10,lit?teal:navy,ink,cream);text(x,y+18,String(i+1),white);
        if(star||s.current===i)A.sparkle(a,x-12,y-13,lit?2:4+wave(n*.16),star?lemon:ice);
        if(s.current===i)line(x+4,y+10,x+12+wave(n*.18,3),y-5,shell,3);
      }
    });
    press(c,(x,y)=>pass(fit(Math.round((x-43)/73),0,2)+(y>74?3:0)));
  }
  return {leda:[rope,corner],isha:[shade,signal]};
};
