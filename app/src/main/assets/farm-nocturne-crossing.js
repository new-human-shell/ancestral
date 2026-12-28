/* Three ways of getting a sentence across a distance. Nothing is timed
   against the player. A moving picture can always be stepped through. */
'use strict';
window.FarmNocturneCrossing=H=>{
  const {A,S,paint,pointer,audio,lab,memo,keep,resolve,track}=H;
  const {w,h,wave}=A;
  const {black,ink,dark,deep,blue,water,violet,lilac,pink,rose,wine,red,tomato,peach,amber,gold,
    light,cream,snow,ice,sky,cloud,lily,foam,teal,pine,leaf,mint,wood,bark,oak,green}=A.colors;
  const mod=(i,m)=>(i%m+m)%m;
  function fruits(k,role){
    const mei=role==='mei',order=track(k).keys;
    const lab0=lab(k,role,'Three gates between rows of pumpkins. Connect each numbered light to the next.');
    const origins=mei?[0,...order]:[2,...[...order].reverse()];
    const wants=origins.slice(1).map((row,j)=>mod(row-origins[j],3));
    const X=i=>23+i*54,Y=j=>31+j*38;
    const rows=['top','middle','bottom'];
    let v=memo(k,role).gates||wants.map((x,i)=>(x+1+i%2)%3),hint=-1,run=false,frame=0,pass=false;
    function path(){
      const p=origins.slice(0,1);
      for(const j of v)p.push((p.at(-1)+j)%3);
      return p;
    }
    const first=()=>v.findIndex((x,i)=>x!==wants[i]);
    function shift(i){
      const next=v.map((x,j)=>j===i?(x+1)%3:x);
      if(!keep(k,role,{gates:next}))return;
      v=next;hint=-1;run=false;pass=false;audio([2+3*path()[i+1]]);update();
    }
    function test(){
      if(A.even()||run){run=false;pass=first()<0;hint=first();update();return;}
      run=true;frame=0;audio(path().flatMap((j,i)=>[[7,4,11][j],i%2?7:null]));update();
    }
    function update(){
      const p=path().slice(1);
      const msg=pass?(mei?'A tiny sneeze. Then “晚安.”':'“Where is it?” Two voices answer at once.'):
        run?'A sound travels down the vine. Tap again to skip to the answer.':
        hint>=0?'Turn gate '+(hint+1)+' until the sound reaches the '+rows[origins[hint+1]]+' lantern.':
        first()<0?'A line of light all the way across. Send the sound.':
        'Follow the lit mouths · '+origins.slice(1).map(j=>rows[j]).join(', ')+'.';
      lab0.show(msg,v.map((x,i)=>['Gate '+(i+1),()=>shift(i),'gate'+i,'To '+rows[p[i]]]),
        pass?[['Listen at the last lantern',()=>resolve(k,role),'finish']]:
          [[run?'Arrive':mei?'Knock':'Ask',test,'send'],first()>=0&&['Listen closer',()=>{hint=first();update();},'hint'],
            hint>=0&&['Turn this gate',()=>shift(hint),'assist']],3,[hint]);
    }
    update();
    const c=paint(lab0.root,(a,n)=>{
      const {r,e,line,box,text}=a,p=path();
      if(run&&++frame>=36){run=false;pass=first()<0;hint=first();update();}
      A.skyway(a,w,56,k);r(0,47,w,87,pine);
      for(let j=0;j<34;j++){
        const x=A.n(37,j)%w,y=51+A.n(1,j)%76;
        e(x,y,8,3,teal);e(x-4,y-2,6,3,leaf);
      }
      for(let j=0;j<3;j++){
        const x=X(j)+27;
        r(x,22,3,102,bark);box(x-7,6,17,14,deep,hint===j?gold:ink);
        text(x+1,10,String(j+1),cream);
        for(let i=0;i<3;i++)line(X(j),Y(i),X(j+1),Y((i+v[j])%3),green,2);
        line(X(j),Y(p[j]),X(j+1),Y(p[j+1]),ink,5);
        line(X(j),Y(p[j]),X(j+1),Y(p[j+1]),light,3);
      }
      for(let j=0;j<4;j++)for(let i=0;i<3;i++){
        const x=X(j),y=Y(i),yes=i===origins[j];
        if(yes){e(x,y,15,15,cream);e(x,y,14,14,amber);}
        A.pumpkin(a,x,y,yes?11:8,n+j*4);
        if(i===p[j])e(x,y+10,3,3,yes?mint:red);
      }
      if(run){
        const i=Math.min(2,Math.floor(frame/12)),u=frame/12-i;
        const x=X(i+u),y=Y(p[i]+(p[i+1]-p[i])*u);
        A.bloom(a,x,y,4,light);A.spark(a,x,y,4,snow);
      }
    },60);
    pointer(c,(x,y)=>{const j=Math.round((x-50)/54);if(j>=0&&j<3)shift(j);});
  }
  function windscreen(a,n,curve,sign,stop=0){
    const {r,e,f,line,box,text}=a;
    A.skyway(a,w,75,'road');
    r(0,65,w,57,pine);
    for(let i=0;i<6;i++)A.fir(a,11+i*36,80,28+A.n(47,i)%39);
    const horizon=61;
    for(let j=0;j<51;j++){
      const t=j/50,x=104+curve*(1-t)*(1-t)*36,u=6+65*t*t;
      r(x-u,horizon+j,u*2,1,j%2?ink:dark);
      r(x-u,horizon+j,2+2*t,1,cream);r(x+u-2,horizon+j,2+2*t,1,cream);
      if((1/(t+.15)*34+n*.75)%9<5)r(x-1,horizon+j,2*t+1,1,gold);
    }
    for(const dir of [-1,1])for(let j=0;j<5;j++){
      const t=((j*20+n*1.1)%100)/100,x=104+curve*(1-t)*(1-t)*36+dir*(12+85*t*t),y=horizon+47*t;
      line(x,y,x,y-6-t*22,black,2);e(x,y-7-t*22,1+t*2,1+t*2,j%2?cream:gold);
    }
    r(0,0,w,6,black);f([[0,0],[22,0],[6,117],[0,134]],ink);f([[w,0],[w-24,0],[w-6,117],[w,134]],ink);
    box(78,8,51,15,blue,ink,cloud);e(87+wave(n*.08,3),16,3,3,light);
    if(sign){
      r(164,47,4,35,black);box(139,34,54,19,teal,black,cream);
      text(166,41,sign,cream);
    }
    if(stop===1){box(17,51,54,34,wood,ink,peach);A.windowpane(a,24,57,39,16,gold);}
    if(stop===2)A.bus(a,38,83,1,foam,.85);
    if(stop===3){A.pool(a,2,68,204,43);A.handrail(a,0,95,208);}
    r(0,109,w,25,black);
    e(65,130,32,25,blue);e(65,131,26,20,ink);
    line(65,127,65+curve*21,102,dark,5);
    for(let j=0;j<6;j++)r(132+j*5,117,3,3,j%2?tomato:foam);
    e(169,124,16,7,bark);e(169,122,11,5,cream);
    if(A.even()||n%80<60)r(177,125,4,6,gold);
  }
  function drive(k,role){
    const choices=['Left','Straight','Right'],signs=['HILL','LIGHTS','SEA'];
    const arms=track(k).keys;
    const path=[arms[0],arms[1],arms[2],arms[1],2];
    const talks=[
      'The sign looks entirely different at night. There’s a little white place where a letter came off.',
      'Mei is counting the lights. She gets to ten. Then she starts counting again at seven.',
      'The cup holder holds a line of coins and the crumpled corner of a map.',
      'She makes the smallest possible adjustment to the car seat. Her eyes are still closed.',
      'And the last turn gives way to a long, bright line of water.'
    ];
    const stops=[
      'A diner with a sign that says ALWAYS. One person is cleaning the other side of the A.',
      'A bus whose last passenger has just got off. The driver is doing a little dance in the aisle.',
      'An empty beach. Mei takes one shoe off just long enough to dip her toes in the sand.'
    ];
    const lab0=lab(k,role,'The coast road after midnight, seen from the passenger seat.');
    let i=memo(k,role).mile||0,curve=0,stop=0,line='',now=0,turn=-50,bends=0;
    function take(j){
      if(i>=path.length)return;
      turn=now;curve=j-1;bends++;
      if(j!==path[i]){
        stop=j+1;line=stops[j];audio([7,4]);update();return;
      }
      if(!keep(k,role,{mile:i+1}))return;
      stop=i===4?3:0;line=talks[i++];audio([4+i,9+i]);update();
    }
    function update(){
      const done=i>=path.length;
      lab0.show((line?line+' ':'')+(done?'':(i+1)+'/5 · '+choices[path[i]]+' toward '+signs[path[i]].toLowerCase()+'.'),
        done?[]:choices.map((label,j)=>[label,()=>take(j),'turn'+j,signs[j]]),
        done?[['Stay for the last light',()=>resolve(k,role),'finish']]:
          [['Ask Mei',()=>{line='“'+choices[path[i]]+'. I’d know this part in my sleep.”';update();},'hint']]);
    }
    update();
    const c=paint(lab0.root,(a,n)=>{
      now=n;
      const t=Math.min(1,(n-turn)/15),rot=A.even()?curve:curve*Math.cos((t-.3)*Math.PI*.85)*(1-t);
      windscreen(a,n+bends*3,rot,i<5?signs[path[i]]:'OCEAN',stop);
    },80);
    pointer(c,(x,y)=>take(Math.floor(x*3/w)));
  }
  function buses(k,role){
    const order=track(k).keys,trip=[6+order[0],3+order[1]];
    const lab0=lab(k,role,'Two toy buses approaching the same sofa. Each dot on the carpet is one stop.');
    let delay=memo(k,role).delay||0,beat=0,playing=false,ticks=0,ran=false;
    const arrival=()=>[trip[0],trip[1]+delay];
    const limit=()=>Math.max(...arrival());
    const inTime=()=>arrival()[0]===arrival()[1];
    function advance(){
      if(beat<limit())beat++;
      if(beat>=limit()){
        playing=false;ran=true;audio(inTime()?[4,7,11]:[4,2]);
      }
      update();
    }
    function adjust(delta){
      const d=Math.min(5,Math.max(0,delay+delta));
      if(!keep(k,role,{delay:d}))return;
      delay=d;ran=false;playing=false;ticks=0;beat=0;update();
    }
    function run(){
      if(ran){beat=0;ran=false;}
      if(A.even()){beat=limit();advance();return;}
      playing=!playing;update();
    }
    function update(){
      const [x,y]=arrival();
      const status=ran?(inTime()?'Two headlights at the same instant!':y<x?'Blue is early. Add '+(x-y)+' to its wait.':'Blue is late. Take '+(y-x)+' off its wait.'):
        'Red · '+x+' stops. Blue · '+trip[1]+' stops and '+delay+' waiting. Now · '+beat;
      lab0.show(status,[['Earlier',()=>adjust(-1),'earlier'],[playing?'Pause':'Run',run,'run'],['Later',()=>adjust(1),'later']],
        ran&&inTime()?[['Take the bus',()=>resolve(k,role),'finish']]:
          [['One stop',()=>{playing=false;if(ran){beat=0;ran=false;}advance();},'step'],['Use the timetable',()=>adjust(x-y),'assist']]);
    }
    update();
    paint(lab0.root,(a,n)=>{
      if(playing&&++ticks%8===0)advance();
      const {box,r,e,text,line}=a;
      A.skyway(a,w,52,'road');box(0,48,w,86,wine,ink,lilac);
      for(let j=0;j<2;j++){
        const y=74+39*j,d=trip[j],now=beat+(playing?ticks%8/8:0),xf=i=>25+i*151/d;
        line(23,y,177,y,deep,5);
        for(let i=0;i<=d;i++){
          e(xf(i),y+2,4,4,ink);e(xf(i),y+2,3,3,i<=now-delay*j?light:rose);
        }
        const x=xf(Math.min(d,Math.max(0,now-delay*j)));
        A.bus(a,x,y-1,1,j?sky:tomato,.86);A.chair(a,193,y+7,teal);
      }
      box(53,13,105,22,deep,black,gold);text(105,22,'WAIT  '+delay+'   STOP  '+beat,cream);
    },80);
  }
  function cloth(a,x,y,width,height,t,c){
    const {f,line,r}=a,u=wave(t,6);
    f([[x,y],[x+width,y],[x+width-u,y+height*.44],[x+width+u*.6,y+height],[x+u,y+height+1],[x-u,y+height*.56]],c);
    for(let j=0;j<4;j++){
      const X=x+j*width/4;
      line(X,y,X-u,y+height*.49,'#56275052',2);
      line(X-u,y+height*.49,X+u*.8,y+height,'#56275052',3);
    }
    r(x-2,y-2,width+5,3,ink);r(x-1,y-1,width+3,1,gold);
  }
  function curtains(k,role){
    const lab0=lab(k,role,'Three curtains above three little hanging sails. Match each pair’s count.');
    const beats=[3,4,5],wanted=track(k).keys;
    let values=memo(k,role).values||wanted.map(i=>(i+1)%3);
    const first=()=>values.findIndex((x,i)=>x!==wanted[i]);
    function turn(i){
      const next=values.map((x,j)=>i===j?(x+1)%3:x);
      if(!keep(k,role,{values:next}))return;
      values=next;audio([4+values[i]*2]);update();
    }
    function update(){
      const i=first();
      lab0.show(i<0?'Three pairs. Each has its own time.':'The '+['left','middle','right'][i]+' curtain moves on a count of '+beats[wanted[i]]+'. Give its sail the same count.',[
        ...values.map((x,j)=>[['Left','Middle','Right'][j],()=>turn(j),'sail'+j,'Count '+beats[x]])
      ],i<0?[['Hear them together',()=>resolve(k,role),'finish']]:
        [['Turn the loose sail',()=>turn(i),'assist']],3,values.map((x,j)=>x===wanted[j]?j:-1));
    }
    update();
    const c=paint(lab0.root,(a,n)=>{
      const {r,e,line,text,box}=a;
      A.skyway(a,w,83,'breath');A.pool(a,0,81,w,53,lilac);
      [0,1,2].forEach((j)=>{
        const x=41+j*63,C=[pink,cream,ice][j],v=beats[values[j]],t=beats[wanted[j]];
        cloth(a,x-22,7,44,47,n/t*.59,C+'d1');
        box(x-10,28,20,15,deep,ink,C);text(x,33,String(t),cream);
        line(x,56,x,77,ink,2);e(x,79,16,16,v===t?teal:deep);
        A.sail(a,x,75,1.57+Math.sin(n/v*.59)*.66,20,C);
        box(x-17,107,34,17,v===t?teal:deep,ink,light);text(x,111,String(v),cream,2);
      });
    },85);
    pointer(c,(x,y)=>{const i=Math.round((x-41)/63);if(i>=0&&i<3)turn(i);});
  }
  function minute(k,role){
    const lab0=lab(k,role,'The same day on two windowsills. Make a little space for both chairs in one square of light.');
    const slots=['The kettle clicks','The front step','Five after lunch','The last page','Before supper','After goodnight'];
    const want=track(k).keys[0]===2?3:0;
    const sets=[[0,2],[1,3],[3,5],[0,4],[2,4],[1,5]];
    const tasks=['Tea','Letters','Lunch','Book','Dishes','Bed'];
    let indices=memo(k,role).chairs||[0,2];
    const values=()=>indices.map(j=>sets[j]);
    const shared=()=>values()[0].filter(i=>values()[1].includes(i));
    function choose(i,j){
      const next=indices.map((v,z)=>i===z?j:v);
      if(!keep(k,role,{chairs:next}))return;
      indices=next;audio([3+indices[i]]);update();
    }
    function shift(i){choose(i,(indices[i]+1)%sets.length);}
    function update(){
      const both=shared(),v=values();
      lab0.show(both.length?'Free together · '+both.map(i=>slots[i]).join(', '):
        'Find a minute you can keep. You · '+v[0].map(j=>tasks[j]).join(', ')+'. Ramya · '+v[1].map(j=>tasks[j]).join(', ')+'.',[
        ['Move your chair',()=>shift(0),'mine'],['Move hers',()=>shift(1),'hers']
      ],both.length?both.map((slot,j)=>[slots[slot],()=>{if(keep(k,role,{minute:slot}))resolve(k,role);},j?'second':'finish']):
        [['Try '+slots[want].toLowerCase(),()=>{
          const next=want===3?[1,2]:[0,3];if(!keep(k,role,{chairs:next}))return;indices=next;update();
        },'assist']],2);
    }
    update();
    const c=paint(lab0.root,(a,n)=>{
      const {r,e,line,f,box,text}=a,v=values(),both=shared();
      A.skyway(a,w,74,'breath');r(0,73,w,h-73,bark);
      for(let i=0;i<6;i++){
        const x=9+i*32,b=both.includes(i);
        if(b)f([[x+5,15],[x+23,15],[x+46,131],[x-3,131]],'#ffec8788');
        for(let j=0;j<2;j++){
          const y=16+j*23;
          box(x,y,29,21,b?light:v[j].includes(i)?j?foam:pink:deep,ink,cream);
          text(x+14,y+8,tasks[i].slice(0,4).toUpperCase(),v[j].includes(i)?deep:ice);
        }
      }
      cloth(a,3,8,18,88,n*.1,rose+'b0');cloth(a,186,8,18,88,n*.12,sky+'b0');
      if(both.length)A.bloom(a,102,86,19,gold);
      for(let j=0;j<2;j++){
        const x=104+(j?1:-1)*(both.length?15:53);
        A.chair(a,x,114,j?teal:wine);
        box(x-9,90,20,11,cream,oak,light);r(x,92,1,8,wood);
      }
      if(both.length)A.spark(a,104,74+wave(n*.24),3,light);
    });
    pointer(c,(x,y)=>shift(y<40||y>63&&x<104?0:1));
  }
  return {patch:fruits,road:(k,role)=>role==='mei'?drive(k,role):buses(k,role),
    breath:(k,role)=>role==='mei'?curtains(k,role):minute(k,role)};
};
