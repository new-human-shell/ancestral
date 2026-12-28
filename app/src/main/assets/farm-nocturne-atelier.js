/* Three workshops. Stop-motion film, actual paths of reflected light and
   a small experiment in changing only one thing at a time. */
'use strict';
window.FarmNocturneAtelier=H=>{
  const {A,S,paint,pointer,audio,lab,memo,keep,resolve,track}=H;
  const {w,h,wave}=A;
  const {black,ink,dark,deep,blue,water,violet,lilac,pink,rose,wine,red,tomato,peach,amber,gold,
    light,cream,snow,ice,sky,cloud,lily,foam,teal,pine,leaf,mint,wood,bark,oak}=A.colors;
  function frame(k,role){
    const mei=role==='mei';
    const shots=mei?[
      [2,'Find the ear that folds back.','The cat has heard something behind the camera.'],
      [5,'Watch the hand come around the door.','That hand is just about to put the kettle down.'],
      [8,'Stop where the window jumps.','The whole picture has caught a little of that laugh.']
    ]:[
      [10,'Look for the finger on the bell.','One finger. The next stop must be hers.'],
      [7,'Find the empty place on the seat.','There’s a pale square where a ticket was lying.'],
      [3,'Where did the ticket start out?','In the pocket of the person waving at us.']
    ];
    const lab0=lab(k,role,mei?'Twelve frames of an orange cat on a chair.':'Twelve frames inside a bus just before the bell.');
    let z=0,stage=memo(k,role).shot||0,playing=false,counter=0;
    const captions=mei?[
      'A whisker at the door.','Two ears straight up.','One ear folds back.','The other ear follows.',
      'The kitchen door moves.','A hand and the edge of a kettle.','The pot comes down.','A bright square on the glass.',
      'The window jumps up.','A little shake down.','The kettle holds still.','Somebody puts a hand over the lens.'
    ]:[
      'The doors are open.','A woman on the step.','The hem of a coat.','A red ticket in the pocket.',
      'The little step recedes.','A hand waves goodbye.','A passenger gets up.','A pale empty square on a seat.',
      'Two people sit down.','A sleeve moves.','One finger on the bell.','The doors are open.'
    ];
    function shift(delta){playing=false;z=(z+delta+12)%12;update();}
    function snap(){
      playing=false;
      if(stage>=3)return;
      const delta=shots[stage][0]-z;
      if(delta)return update('Try '+Math.abs(delta)+' frame'+(Math.abs(delta)===1?'':'s')+(delta<0?' earlier.':' later.'));
      if(!keep(k,role,{shot:stage+1}))return;
      audio([4,9,12+stage]);stage++;update(shots[stage-1][2]);
    }
    function update(msg){
      const goal=shots[stage]?.[1]||'All three frames are on the strip.';
      lab0.show((msg?msg+' ':'')+goal+'  '+(z+1)+'/12 · '+captions[z],[
        ['Earlier',()=>shift(-1),'earlier'],
        [playing?'Pause':A.even()?'Advance':'Play',()=>{if(A.even())return shift(1);playing=!playing;counter=0;update();},'play'],
        ['Later',()=>shift(1),'later']
      ],stage<3?[['Clip this frame',snap,'clip'],['Find the detail',()=>shift(shots[stage][0]-z),'assist']]:
        [['Run the three together',()=>resolve(k,role),'finish']]);
    }
    update();
    const c=paint(lab0.root,(a,n)=>{
      if(playing&&++counter%8===0){z=(z+1)%12;lab0.status.textContent=(shots[stage]?.[1]||'')+' '+(z+1)+'/12 · '+captions[z];}
      const {d,r,e,f,box,line,text}=a;
      r(0,0,w,h,black);box(19,4,170,94,deep,wine,wood);
      d.save();d.beginPath();d.rect(24,8,160,84);d.clip();
      if(mei){
        d.translate(z===8?2:0,z===8?-6:z===9?3:0);
        r(18,0,174,110,wood);
        for(let i=0;i<24;i++)r(18+8*i,3,3,100,'#59233a38');
        A.windowpane(a,43,17,45,42,cloud);e(58,31,6,6,cream);
        r(24,70,164,24,bark);r(24,72,164,2,red);
        box(141,10,36,64,z>=4?dark:oak,ink,cream);
        A.chair(a,91,89,wine);
        A.cat(a,67+Math.min(z,6)*5,54,z);
        if(z===2||z===3)f([[79,39],[89,45],[85,47]],wood);
        if(z>=5){
          const x=z===5?142:123,y=z===5?47:69;
          if(z===5){line(168,38,x,y,teal,7);e(x+1,y,6,4,peach);}
          box(x-9,y-10,16,11,tomato,ink,amber);f([[x-7,y-7],[x-16,y-13],[x-11,y-2]],red);
          r(x-2,y-13,4,4,ink);e(x-5,y-6,2,2,cream);
        }
        if(z===11){
          e(138,67,62,40,peach);
          for(let i=0;i<4;i++)line(87+i*17,54,56+i*24,6+i%2*7,peach,14);
        }
      }else{
        r(24,7,160,91,teal);
        for(let x=29;x<182;x+=43)A.windowpane(a,x,13,31,33,blue);
        r(24,69,160,26,ink);
        for(const x of [69,102,136,164])A.chair(a,x,87,x%2?red:water);
        if(z===7)box(94,71,16,10,cream,snow,light);
        for(let i=0;i<(z<8?1:2);i++){
          const x=i?121:35+Math.min(z,6)*5;
          box(x-10,49,22,32,i?violet:blue,ink,ice);
          e(x,42,10,11,ink);e(x,43,8,8,peach);r(x+4,41,2,2,ink);r(x+5,45,2,1,wine);
          r(x-7,65,12,8,deep);
          if(z===3)box(x-6,60,11,8,tomato,ink,light);
          if(z===5)line(x+10,54,x+19,35,peach,5);
        }
        r(150,6,6,88,amber);e(153,37,7,7,wine);e(153,37,4,4,tomato);
        if(z===10||z===9){
          line(129,57,142,44,violet,7);e(145,42,4,5,peach);
          line(144,39,z===10?152:145,z===10?37:35,peach,3);
        }
      }
      d.restore();
      for(const x of [6,193])for(let i=0;i<8;i++)box(x,6+i*12,9,8,i<stage?gold:wood,ink);
      for(let i=0;i<12;i++){
        const x=9+16*i,lit=shots.slice(0,stage).some(s=>s[0]===i);
        box(x,105,15,23,i===z?red:lit?teal:deep,i===z?gold:blue,cream);
        text(x+7,114,String(i+1),cream);
        if(lit)r(x+4,122,7,2,light);
      }
    },70);
    pointer(c,(x,y)=>{if(y>=97)shift(Math.max(0,Math.min(11,Math.floor((x-9)/16)))-z);},true);
  }

  const optics={
    mei:{start:[0,3],dir:[1,0],mirrors:[[1,3],[1,1],[3,1],[3,3],[5,3]],goal:[5,-1],code:[0,0,1,1,0]},
    ramya:{start:[3,0],dir:[0,1],mirrors:[[3,1],[1,1],[1,3],[4,3],[4,2],[6,2]],goal:[6,5],code:[0,0,1,0,0,1]}
  };
  function beam(p,v){
    let [x,y]=p.start,[dx,dy]=p.dir;
    const points=[[x,y]],met=[];
    for(let i=0;i<58;i++){
      const j=p.mirrors.findIndex(t=>t[0]===x&&t[1]===y);
      if(j>=0){
        met.push(j);
        [dx,dy]=v[j]?[dy,dx]:[-dy,-dx];
      }
      x+=dx;y+=dy;points.push([x,y]);
      if(x<0||x>6||y<0||y>4)break;
    }
    const won=x===p.goal[0]&&y===p.goal[1]&&new Set(met).size===v.length;
    return {met,points,won};
  }
  function glass(k,role){
    const p=optics[role],mei=role==='mei',color=A.tone(role);
    let v=memo(k,role).bits||p.code.map((b,i)=>i%3===1?b:1-b),clue=-1;
    const lab0=lab(k,role,'Turn the little mirrors to carry the light through all the panes to the '+(mei?'top':'bottom')+'.');
    const X=x=>32+24*x,Y=y=>20+23*y;
    function flip(i){
      const next=v.map((b,j)=>i===j?1-b:b);
      if(!keep(k,role,{bits:next}))return;
      v=next;clue=-1;
      const {met,won}=beam(p,v);
      audio(won?(mei?[4,7,9,7,11]:[9,7,4,7,2,0]):[2+met.length*2]);render();
    }
    function render(){
      const b=beam(p,v),count=new Set(b.met).size;
      const msg=b.won?(mei?'月亮出来了 · Here comes the moon.':'A whole sky on the floor.'):(clue>=0?
        'Turn mirror '+(clue+1)+'.':'Reach all '+v.length+' mirrors and send the light out at the '+(mei?'top.':'bottom.'))+
        ' '+count+' lit.';
      lab0.show(msg,v.map((m,i)=>[(i+1)+' · '+(m?'↘':'↗'),()=>flip(i),'mirror'+i]),
        b.won?[[mei?'Hold the last note':'Let the sky in',()=>resolve(k,role),'finish']]:
          [['A little help',()=>{clue=v.findIndex((u,j)=>u!==p.code[j]);render();},'hint'],
            clue>=0&&['Turn it',()=>flip(clue),'assist']],3,[clue]);
    }
    render();
    const c=paint(lab0.root,(a,n)=>{
      const {line,box,r,e,text}=a,B=beam(p,v);
      A.skyway(a,w,82,k);r(0,79,w,56,pine);
      box(17,6,174,117,dark,ink,foam);
      for(let i=0;i<7;i++)for(let j=0;j<5;j++){
        const x=X(i),y=Y(j);
        box(x-11,y-10,23,21,(i+j)%2?deep:water,pine,teal);
      }
      for(let i=1;i<B.points.length;i++){
        const [x,y]=B.points[i-1],[u,t]=B.points[i];
        line(X(x)-1,Y(y)-1,X(u)-1,Y(t)-1,color+'57',5);
        line(X(x),Y(y),X(u),Y(t),color,2);
      }
      p.mirrors.forEach(([u,t],i)=>{
        const x=X(u),y=Y(t),dir=v[i]?1:-1;
        if(i===clue)e(x,y,11,11,gold);
        e(x,y,10,10,B.met.includes(i)?teal:violet);
        line(x-7,y-dir*7,x+7,y+dir*7,ink,3);line(x-7,y-dir*7,x+7,y+dir*7,cream,2);
        box(x+2,y-11,9,10,deep,ink);text(x+6,y-9,String(i+1),cream);
      });
      const idx=Math.floor(n*.45)%B.points.length,at=B.points[idx];
      A.spark(a,X(at[0]),Y(at[1]),3,snow);
      const ux=X(p.goal[0]),uy=mei?4:127;
      e(ux,uy,9,6,gold);e(ux,uy,6,4,B.won?cream:wine);
      A.globe(a,X(p.start[0]),Y(p.start[1]),.85,color);
      A.ivy(a,7,0,106);A.ivy(a,202,1,114,true);
    });
    pointer(c,(x,y)=>{
      const i=p.mirrors.findIndex(([u,t])=>Math.abs(X(u)-x)<13&&Math.abs(Y(t)-y)<13);
      if(i>=0)flip(i);
    });
  }
  function cups(k,role){
    const lab0=lab(k,role,'Two cups and one silver spoon. The hand reaches toward the spoon each time.');
    let {redSide=0,spoonSide=0,trials=[]}=memo(k,role);
    let hover=false,reply='',last=0,now=0;
    const combination=()=>redSide*2+spoonSide;
    function move(a,b){
      redSide=a;spoonSide=b;hover=false;reply='';
      audio([2+a*5+b*2]);update();
    }
    function tryIt(){
      if(!trials.includes(combination())){
        const next=[...trials,combination()];
        if(!keep(k,role,{redSide,spoonSide,trials:next}))return;
        trials=next;
      }
      hover=true;last=now;
      reply='She took the '+(spoonSide===0?'left':'right')+' one. '+(redSide===spoonSide?'The red cup.':'This time it was blue.');
      audio([7,9]);update();
    }
    function next(){
      const v=[0,1,3,2].find(i=>!trials.includes(i));
      if(v!=null)move(Math.floor(v/2),v%2);
    }
    function choose(which){
      if(which==='spoon')return resolve(k,role);
      reply=which==='left'?'She chose the right twice. What went with her?':'She took the blue cup twice. What was in it?';
      update();
    }
    function update(){
      const done=trials.length===4;
      const msg=reply||(done?'What did she pick every time?':
        trials.includes(combination())?'Try changing one thing at a time.':'Red on the '+(redSide?'right':'left')+'. Spoon on the '+(spoonSide?'right':'left')+'.');
      lab0.show(msg+' · '+trials.length+' of 4',[
        ['Swap colors',()=>move(1-redSide,spoonSide),'color'],
        ['Watch',tryIt,'test'],['Move spoon',()=>move(redSide,1-spoonSide),'spoon']
      ],done?[['Red',()=>choose('red'),'red'],['Left',()=>choose('left'),'left'],['The spoon',()=>choose('spoon'),'finish']]:
        [['An untried pair',next,'assist']]);
    }
    update();
    paint(lab0.root,(a,n)=>{
      now=n;
      const {box,r,e,line,text}=a;
      A.skyway(a,w,69,k);box(0,66,w,68,wood,bark,light);
      for(let j=0;j<8;j++)r(0,69+8*j,w,2,bark);
      const xs=[59,147];
      xs.forEach((x,i)=>{
        const c=redSide===i?tomato:sky;
        e(x,94,33,6,ink);box(x+15,68,20,21,c,ink);r(x+19,73,12,11,wood);
        box(x-21,60,43,34,c,ink,cream);e(x,60,21,4,ink);e(x,60,18,3,bark);
        r(x-16,66,3,21,'#fff9bd65');
        A.spark(a,x+6,77,redSide===i?2:4,cream);
        if(i===spoonSide)A.spoon(a,x,62,-1.32,28,ice);
      });
      if(hover){
        const t=A.even()?1:Math.min(1,(n-last)/7),x=103+(xs[spoonSide]-103)*t;
        line(103,-8,x,30+t*33,teal,14);e(x+5,32+t*33,8,9,peach);
        for(let j=0;j<3;j++)r(x+j*5,35+t*33,3,8,peach);
      }
      for(let i=0;i<4;i++){
        const x=11+i*47,lit=trials.includes(i),left=i<2;
        box(x,105,44,24,deep,combination()===i?gold:ink);
        for(const j of [0,1]){
          const u=x+5+j*10;r(u,116,8,8,(j===0)===left?tomato:sky);
          if(i%2===j)r(u+4,109,2,9,cream);
        }
        text(x+33,114,lit?(i%2?'R':'L'):'?',lit?mint:light);
      }
    });
  }
  const strips=[
    ['The bridge stood','The bridge had stood'],['for a hundred years.','for a century.'],
    ['He took the boat','He took the ferry'],['anyway.','.']
  ];
  function drafts(k,role){
    const lab0=lab(k,role,'Two versions of the same sentence, each on four paper strips.');
    let v=memo(k,role).strips||[1,1,1,1],message='';
    const words=()=>strips.map((s,i)=>s[v[i]]).join(' ').replace(' .','.');
    function flip(i){
      const next=v.map((p,j)=>j===i?1-p:p);
      if(!keep(k,role,{strips:next}))return;
      v=next;message=i===3&&!v[3]?'There’s the extra little word.':'';
      audio([9-i,7]);update();
    }
    function update(){
      lab0.show((message?message+' ':'')+words(),strips.map((s,i)=>[
        (i+1)+' · '+(v[i]?'New':'Old'),()=>flip(i),'line'+i,s[v[i]]==='.'?'Full stop':s[v[i]]
      ]),[
        ['Read it aloud',()=>{message=v[3]?'He sounds very sure. Try the old ending.':'“Anyway.” Ramya laughs.';update();},'hear'],
        !v[3]&&['Keep this version',()=>resolve(k,role),'finish']
      ],2,v.map((x,i)=>x?-1:i));
    }
    update();
    const c=paint(lab0.root,(a,n)=>{
      const {r,box,text,line,e}=a;
      A.skyway(a,w,65,k);r(0,59,w,75,bark);
      const tilt=wave(n*.28,1)+2*v.reduce((s,x)=>s+x,0)-4;
      r(102,56,5,71,amber);e(104,124,30,4,wood);line(49,18-tilt,159,18+tilt,light,3);
      for(let j=0;j<2;j++){
        const x=52+j*104,y=29+(j?1:-1)*tilt;
        line(x,y-11,x-38,y+69,amber);line(x,y-11,x+38,y+69,amber);
        box(x-42,y,84,82,cream,ink,peach);text(x,y+6,j?'NEW':'OLD',bark);
        v.forEach((q,i)=>{
          const u=y+17+i*15;
          box(x-38,u,76,13,q===j?teal:snow,wood);
          const names=[['STOOD','HAD STOOD'],['HUNDRED','CENTURY'],['BOAT','FERRY'],['ANYWAY','STOP']];
          text(x,u+4,names[i][j],q===j?cream:deep);
        });
      }
      e(104,17,5,5,wine);e(104,17,2,2,cream);
    });
    pointer(c,(x,y)=>{
      const j=x<104?0:1,i=Math.floor((y-45)/15);
      if(i>=0&&i<4&&v[i]!==j)flip(i);
    });
  }
  return {frame,glass,scale:(k,role)=>role==='mei'?cups(k,role):drafts(k,role)};
};
