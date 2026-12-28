/* Five people in a wave, six letters sewn on a sweater. Two friends
   at the good sink and one immaculate step at precisely the wrong end. */
'use strict';
window.FarmDayOffClub=H=>{
  const {begin,paint,press,notes,A,D}=H;
  const V=FarmDayOffViews,I=FarmDayOffInteriors;
  const {w,h,wave,pi,fit,rnd,mod}=A;
  const {ink,black,navy,denim,blue,lake,sea,cyan,sky,iris,mist,ice,cream,white,lemon,sun,honey,rust,orange,red,
    coral,rose,pink,shell,violet,blush,bark,wood,clay,sand,beige,pine,deep,teal,grass,green,bud,lime}=A.C;

  function cheer(k){
    const {s,root,update,finish}=begin(k,'Five chairs on the green. Get all five people to stand.',
      'Cue one seat. The two neighbors copy it. Anyone already on their feet sits down. Find the sequence that gets the whole row up together.',
      {row:0,moves:0});
    const toggle=(mask,j)=>mask^([3,7,14,28,24][j]);
    const standing=i=>!!(s.row&1<<i);
    const mask=i=>1<<i;
    function help(){
      for(let j=1;j<32;j++){
        let val=s.row,first=-1;
        for(let i=0;i<5;i++)if(j&mask(i)){val=toggle(val,i);if(first<0)first=i;}
        if(val===31)return cue(first);
      }
    }
    function cue(i){
      if(s.row===31)return;
      s.row=toggle(s.row,i);s.moves++;notes([0,3+i,5+i]);sync();
    }
    const people=['breezy','michelle','linn','leda','jami'].map(D.actor);
    function sync(){
      const on=people.map((_,i)=>standing(i)?i:-1).filter(i=>i>=0),done=on.length===5;
      update(done?'The whole row is on its feet.':on.length+' standing. '+(5-on.length)+' sitting.',
        done?[]:people.map((_,j)=>['Seat '+(j+1),()=>cue(j),'cue'+j,standing(j)?'Up':'Down']),
        done?[finish('Look at Debbie','Five chairs. A standing ovation in '+s.moves+' cues.')]:
         [['Help with a cue',help,'assist'],['Everyone sit',()=>{s.row=0;s.moves=0;sync();},'clear']],3,on);
    }
    sync();
    const c=paint(root,(a,raw)=>{
      const n=A.frame(raw);
      A.skybox(a,67,w,.1*n);A.tree(a,12,73,1.3,bud,true);A.tree(a,214,72,1.25,green);
      A.hedge(a,0,75,w);V.grassFloor(a,0,74,w,72);a.r(0,119,w,3,ice);
      for(let i=0;i<5;i++){
        const x=28+i*44,u=standing(i)?wave(n*.19+i,2):10;
        A.scale(a,x,104,1.65,()=>A.chair(a,0,0,teal));
        A.sprite(a,people[i],x,95+u,'down',0,1.45);
        a.box(x-9,107,18,11,standing(i)?sun:navy,ink,cream);
        a.text(x,110,String(i+1),standing(i)?ink:white);
        if(standing(i))A.sparkle(a,x-12,49+u,3+wave(n*.23+i),lemon);
      }
      const x=116+wave(n*.07,87);
      A.sprite(a,D.actor(k),x,146,wave(n*.07+pi/2,2)<0?'left':'right',Math.floor(n/4)%4);
      A.bunt(a,0,8,w,4,16);
    });
    press(c,x=>cue(fit(Math.floor(x/44),0,4)));
  }
  function stitch(k){
    const {s,root,update,finish}=begin(k,'A sweater with DEBBIE embroidered in blue. Line up the six stitches with the red thread.',
      'Tightening one letter pulls its neighbor up as well. Three stitch heights. Start at the left and leave each letter centered on the line.',
      {y:[2,0,2,1,2,0]});
    const next=()=>s.y.findIndex(v=>v!==1);
    function pull(j,count=1){
      if(next()<0)return;
      for(let i=j;i<Math.min(j+2,6);i++)s.y[i]=mod(s.y[i]-count,3);
      notes([4+j]);sync();
    }
    const letters='DEBBIE'.split('');
    function sync(){
      const first=next(),done=first<0,heights=['high','in line','low'];
      update(done?'Now you can read it from the gate.':'Letter '+(first+1)+' is too '+heights[s.y[first]]+'. Each tug lifts the next stitch too.',
        done?[]:letters.map((c,i)=>[(i+1)+' · '+c,()=>pull(i),'tug'+i,heights[s.y[i]]]),
        done?[finish('Try it on','Six blue letters, right across her shoulders.')]:[['Tug the next stitch',()=>pull(first,mod(s.y[first]-1,3)),'assist']],
        3,s.y.map((v,i)=>v===1?i:-1));
    }
    sync();
    const c=paint(root,(a,raw)=>{
      const n=A.frame(raw),{r,e,line,box,f,text}=a;
      r(0,0,w,h,wood);
      for(let j=0;j<9;j++)r(0,j*17,w,2,bark);
      f([[6,40],[58,17],[85,12],[150,12],[185,22],[226,42],[220,142],[6,142]],ink);
      f([[7,42],[58,19],[85,14],[150,14],[184,24],[225,43],[219,141],[7,141]],cream);
      e(116,17,38,16,beige);e(116,12,33,15,wood);
      for(let j=0;j<48;j++)r(12+j*4,43,2,93,'#db9e4433');
      r(14,67,203,1,coral);r(14,90,203,1,coral);
      for(let j=0;j<6;j++){
        const x=38+j*31,y=70+(s.y[j]-1)*19;
        text(x,y,letters[j],blue,3);
        for(let i=0;i<6;i++)r(x-7+i*3,y+17,2,1,s.y[j]===1?teal:rose);
        if(next()===j){
          line(x+12,y+3,x+25,y-19,denim,2);line(x+13,y+1,x+24,y-19,ice,1);
          e(x+25,y-19,2,3,navy);line(x+25,y-19,x+37,y-25+wave(n*.23,2),blue);
        }
      }
      text(116,118,'CAPTAIN OF TUESDAY',navy);
    });
    press(c,x=>pull(fit(Math.round((x-38)/31),0,5)));
  }
  function handle(k){
    const {s,root,update,finish}=begin(k,'An unfinished handle on the right of a soup cup. Bend five short sections into one loop.',
      'Choose a section to turn it a quarter. The pale drawing is the shape your hand needs. Join the two marks on the cup.',
      {angles:[1,1,0,3,1]});
    const nodes=[[147,38],[177,38],[177,69],[177,100],[147,100]];
    const ends=[[2,0],[2,1],[3,1],[3,2],[0,2]],dirs=[[1,0],[0,1],[-1,0],[0,-1]];
    const names=['Top','Shoulder','Middle','Elbow','Bottom'];
    const cycle=j=>j%2===0?2:4;
    const next=()=>s.angles.findIndex((v,i)=>v%cycle(i)!==0);
    function bend(j){
      if(next()<0)return;
      s.angles[j]=mod(s.angles[j]+1,cycle(j));notes([3+j*2]);sync();
    }
    function sync(){
      const j=next(),done=j<0;
      update(done?'A handle big enough to get your thumb through.':names[j]+' · '+(cycle(j)-s.angles[j])+' more quarter turns.',
        done?[]:names.map((name,i)=>[name,()=>bend(i),'bend'+i,s.angles[i]%cycle(i)?'Turn':'Joined']),
        done?[finish('Give Breezy the cup','A soup cup with a handle wide enough for two thumbs.')]:
          [['Join the first loose end',()=>{s.angles[j]=0;sync();},'assist']],3,s.angles.map((v,i)=>v%cycle(i)?-1:i));
    }
    sync();
    const c=paint(root,(a,raw)=>{
      const {e,r,line,box,text}=a,n=A.frame(raw);
      r(0,0,w,h,beige);I.windowView(a,11,5,96,79);V.boards(a,wood,bark);
      e(108,121,91,17,ink);e(108,118,87,16,sky);e(95,116,69,12,ice);
      const stroke=(j,angle,color,size)=>{
        const [x,y]=nodes[j];
        for(const v of ends[j]){
          const [dx,dy]=dirs[mod(v+angle,4)];
          line(x-size/2,y-size/2,x+dx*16-size/2,y+dy*16-size/2,color,size);
        }
        e(x,y,size/2,size/2,color);
      };
      for(let j=0;j<5;j++)stroke(j,0,cream,14);
      for(let j=0;j<5;j++)stroke(j,s.angles[j],ink,12);
      for(let j=0;j<5;j++)stroke(j,s.angles[j],s.angles[j]%cycle(j)?clay:teal,9);
      for(let j=0;j<5;j++)if(j===next())A.sparkle(a,nodes[j][0],nodes[j][1],4+wave(n*.13),lemon);
      box(22,31,112,73,teal,ink,cream);e(78,104,55,14,teal);
      e(78,33,56,12,cream);e(78,33,51,9,navy);e(78,35,49,7,honey);
      for(let i=0;i<8;i++)e(41+i*10,35+wave(i*1.8,3),4,2,i%2?green:orange);
      for(let j=0;j<5;j++){e(40+j*19,73+wave(j,5),6,7,ice);e(40+j*19,73+wave(j,5),3,3,sun);}
    });
    press(c,(x,y)=>{
      const dist=nodes.map(([u,v])=>Math.hypot(x-u,y-v));
      bend(dist.indexOf(Math.min(...dist)));
    });
  }
  // Neither vessel has a four on it. Pour until one vessel is full or
  // the other is empty. The hint searches from the actual current state.
  function soup(k){
    const {s,root,update,finish}=begin(k,'Eight measures of soup and bowls holding eight, five and three. Leave four in each of the two biggest bowls.',
      'Choose where to pour from and then where to pour to. Each pour runs until the first bowl is empty or the next one is full.',
      {bowls:[8,0,0],first:-1,moves:0});
    const amounts=[8,5,3],titles=['Big','Medium','Small'];
    const ready=b=>b[0]===4&&b[1]===4;
    function pour(b,i,j){
      const u=Math.min(b[i],amounts[j]-b[j]);
      if(i===j||!u)return null;
      const next=b.slice();next[i]-=u;next[j]+=u;return next;
    }
    function assist(){
      const todo=[[s.bowls,null]],seen=new Set();
      while(todo.length){
        const [b,key]=todo.shift();
        if(seen.has(b.join()))continue;
        seen.add(b.join());
        if(ready(b)){s.first=key[0];tap(key[1]);return;}
        for(let i=0;i<3;i++)for(let j=0;j<3;j++){
          const n=pour(b,i,j);
          if(n)todo.push([n,key||[i,j]]);
        }
      }
    }
    function tap(i){
      if(ready(s.bowls))return;
      if(s.first<0){if(s.bowls[i])s.first=i;}
      else{
        const n=pour(s.bowls,s.first,i);s.first=-1;
        if(n){s.bowls=n;s.moves++;notes([5,4,2]);}
      }
      sync();
    }
    function sync(){
      const done=ready(s.bowls);
      const status=done?'Exactly half for each of you.':s.first<0?'Pour from which bowl? We want 4, 4 and 0.':'Pour the '+titles[s.first].toLowerCase()+' one into which bowl?';
      update(status,done?[]:titles.map((name,i)=>[name,()=>tap(i),'bowl'+i,s.bowls[i]+' of '+amounts[i]]),
        done?[finish('Sit down on the step','Two equal portions, in '+s.moves+' pours.')]:
         [['Give me a hand',assist,'assist'],['Start over',()=>{s.bowls=[8,0,0];s.first=-1;s.moves=0;sync();},'clear']],3,[s.first]);
    }
    sync();
    const c=paint(root,(a,raw)=>{
      const {e,r,line,box,text}=a,n=A.frame(raw);
      A.skybox(a,76,w,n*.15);A.hedge(a,0,79,w);r(0,77,w,69,clay);
      for(let j=0;j<3;j++){
        const x=42+j*74,y=115,u=amounts[j]*10,v=s.bowls[j]*10;
        A.shadow(a,x,y,29,5);
        box(x-26,y-u,52,u,s.first===j?sun:teal,ink,cream);
        r(x-23,y-u+3,46,u-6,denim);e(x,y-u,26,6,s.first===j?lemon:ice);e(x,y-u,23,4,denim);
        if(v){
          r(x-22,y-v,44,v-2,honey);e(x,y-v,22,5,orange);
          for(let z=0;z<6;z++){e(x-15+z*6,y-v+wave(n*.21+z*2),2,1,z%2?green:cream);}
        }
        for(let z=1;z<amounts[j];z++)r(x-22,y-z*10,z===4?21:6,z===4?2:1,z===4?lemon:cream);
        text(x,123,String(s.bowls[j]),cream,2);
      }
    });
    press(c,x=>tap(fit(Math.floor(x*3/w),0,2)));
  }

  function floor(k){
    const {s,root,update,finish}=begin(k,'An upstairs floor. Start at the wrong cross. Dance across all the noisy boards to the second cross.',
      'Cross every board once, moving up, down, left or right. Back up one step or let Erin find the next one.',
      {trail:[0]});
    const nextMoves=t=>{
      const j=t.at(-1);
      return [j-4,j+1,j+4,j-1].filter(i=>i>=0&&i<16&&Math.abs(i%4-j%4)<=1&&!t.includes(i)&&(i!==12||t.length===15));
    };
    function solve(t){
      if(t.length===16)return [];
      for(const j of nextMoves(t)){
        const rest=solve([...t,j]);
        if(rest)return [j,...rest];
      }
    }
    function move(i){
      if(nextMoves(s.trail).includes(i)){
        s.trail.push(i);notes([[0,4,5,7,9,11,12][i%7]]);
      }else if(i===s.trail.at(-2))s.trail.pop();
      sync();
    }
    function help(){
      let route=solve(s.trail);
      while(!route&&s.trail.length>1){s.trail.pop();route=solve(s.trail);}
      if(route?.length)move(route[0]);
    }
    function sync(){
      const done=s.trail.length===16,j=s.trail.at(-1),steps=nextMoves(s.trail);
      const out=done?'You land on the other X.':steps.length?'Row '+(Math.floor(j/4)+1)+', board '+(j%4+1)+' · '+(16-s.trail.length)+' left.':'No moves here. Step back or let Erin unpick this bit.';
      const dirs=['Up','Right','Down','Left'];
      update(out,[j-4,j+1,j+4,j-1].map((v,i)=>steps.includes(v)&&[dirs[i],()=>move(v),'dir'+i]),
        done?[finish('Take it from the top','From one chalk cross to the other, sixteen notes.')]:
         [s.trail.length>1&&['Back a step',()=>{s.trail.pop();sync();},'undo'],['Let Erin lead',help,'assist']],2);
    }
    sync();
    const c=paint(root,(a,raw)=>{
      const {e,r,box,line,text}=a,n=A.frame(raw),next=nextMoves(s.trail),j=s.trail.at(-1);
      const X=i=>59+i%4*38,Y=i=>23+Math.floor(i/4)*33;
      r(0,0,w,h,bark);
      for(let i=0;i<13;i++){r(i*20,0,19,h,wood);r(i*20,0,1,h,sand);}
      for(let i=0;i<16;i++){
        const x=X(i),y=Y(i);
        box(x-19,y-16,38,33,next.includes(i)?sun:s.trail.includes(i)?teal:clay,ink,cream);
        if(i===0||i===12){line(x-8,y-8,x+8,y+8,cream,3);line(x+8,y-8,x-8,y+8,cream,3);}
        if(next.includes(i))A.sparkle(a,x,y,4+wave(n*.2),white);
      }
      s.trail.forEach((i,z)=>{
        const p=s.trail[z-1];
        if(z)line(X(i),Y(i),X(p),Y(p),cream,2);
        e(X(i)+(z%2?3:-3),Y(i)-1,3,5,ink);e(X(i)+(z%2?3:-3),Y(i)+6,2,2,ink);
      });
      A.sprite(a,D.actor(k),X(j),Y(j)+12,'down',Math.floor(n/4)%4);
    });
    press(c,(x,y)=>{
      const i=Math.floor((x-40)/38),j=Math.floor((y-7)/33);
      if(i>=0&&i<4&&j>=0&&j<4)move(i+j*4);
    });
  }

  function knock(k){
    const {s,root,update,finish}=begin(k,'A closed door and a square of light. Answer Erin with one more knock than you heard.',
      'Count the little lights and knock once more than Erin did. Ring the tiny bell when you’re done. You can listen again.',
      {row:0,beats:0});
    const counts=[1,3,2,4],heard=()=>counts[s.row]||0;
    let ringing=-1;
    function listen(){
      notes(Array.from({length:heard()},()=>2));ringing=0;
    }
    function more(){
      if(s.row===counts.length)return;
      notes([7]);s.beats=mod(s.beats+1,7);sync();
    }
    function answer(){
      if(s.beats!==heard()+1)return sync('Try one more than '+heard()+'.');
      s.row++;s.beats=0;sync();listen();
    }
    function assist(){s.beats=heard()+1;answer();}
    function sync(hint){
      const done=s.row===counts.length;
      update(done?'The ceiling answers.':hint||'Erin · '+heard()+' knocks. You · '+s.beats+'.',
        done?[]:[['Knock',more,'knock'],['Bell',answer,'bell'],['Clear',()=>{s.beats=0;sync();},'clear']],
        done?[finish('Open the latch','The ceiling joins in after the fifth knock.')]:
          [['Listen again',listen,'listen'],['Answer together',assist,'assist']]);
    }
    sync();
    const c=paint(root,(a,raw)=>{
      const {r,e,line,box,text}=a,n=A.frame(raw),done=s.row===counts.length;
      r(0,0,w,h,iris);for(let i=0;i<13;i++)r(i*21,0,2,h,violet);
      r(0,126,w,20,wood);r(0,128,w,2,sand);
      box(67,3,99,124,bark,ink,sand);box(73,8,87,118,done?lemon:navy,ink,cream);
      box(73,9,done?63:84,114,wood,ink,sand);
      for(let j=0;j<3;j++)box(79,15+j*34,done?49:70,31,bark,ink,clay);
      for(let i=0;i<heard();i++){
        const glow=A.still()||ringing<0||ringing>i*4;
        e(88+i*17,29,6,6,glow?lemon:navy);e(87+i*17,27,3,3,glow?white:denim);
      }
      if(ringing>=0&&++ringing>heard()*4)ringing=-1;
      e(139,63,7,7,ink);e(139,61,6,6,honey);e(137,59,2,2,lemon);
      for(let i=0;i<s.beats;i++)e(86+11*i,97,4,4,cyan);
      A.scale(a,35,130,2,()=>A.chair(a,0,0,teal));
      if(done){
        A.sprite(a,D.actor(k),165,131+wave(n*.2),'left',0,1.75);
        A.bunt(a,0,4,w,1,15,6);
      }else{
        const y=100+wave(n*.13,3);
        r(166,y,66,21,shell);e(167,y+6,13,13,shell);r(188,y-3,48,26,teal);r(187,y-3,7,26,ice);
        for(let j=0;j<3;j++)r(157,y-1+j*5,10,1,rose);
      }
    },45);
    press(c,(x,y)=>x>126&&x<155&&y>47&&y<76?answer():more());
  }
  return {debbie:[cheer,stitch],breezy:[handle,soup],erin:[floor,knock]};
};
