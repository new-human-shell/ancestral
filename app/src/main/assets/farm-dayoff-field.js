/* Rolled, launched, paddled and floated. Each game can be stepped or
   assisted, and the same visible trajectory is used to judge a landing. */
'use strict';
window.FarmDayOffField=H=>{
  const {D,A,table,notes,won,paint,press}=H;
  const {w,h,wave,pi,fit,rnd}=A;
  const {ink,black,navy,denim,blue,lake,sea,cyan,sky,iris,mist,ice,cream,white,lemon,sun,honey,rust,orange,red,
    coral,rose,pink,shell,violet,blush,bark,wood,clay,sand,beige,pine,deep,teal,grass,green,bud,lime}=A.C;
  const round=Math.round;
  const first=(list,i)=>list[fit(i,0,list.length-1)];
  // A flying or rolling object can always be brought straight to rest by
  // a second press. No input has to coincide with the animation.
  function course(k,run,setup){
    const box=table(k,setup.alt,setup.help);
    let left=setup.start[0],right=setup.start[1],time=0,playing=false,result='',finished=false,shot=[];
    const end=s=>s.at(-1);
    const landing=end(run(...setup.want));
    const test=p=>Math.hypot(p.x-landing.x,p.y-landing.y)<=setup.tolerance;
    function aim(x,y){
      playing=false;time=0;result='';finished=false;
      left=fit(round(x),...setup.limits[0]);right=fit(round(y),...setup.limits[1]);
      shot=run(left,right);update();
    }
    function stop(){
      playing=false;time=shot.length-1;finished=test(end(shot));
      result=finished?setup.end:setup.miss(end(shot),landing);
      notes(finished?[4,7,11]:[7,4]);update();
    }
    function launch(){
      if(playing||A.still())return stop();
      time=0;playing=true;finished=false;result='';notes([2,4]);update();
    }
    function update(){
      const [a,b]=setup.labels;
      const status=playing?'Tap again to see the landing.':result||setup.read(left,right);
      box.update(status,[[a+' −',()=>aim(left-1,right),'less-a'],[a+' +',()=>aim(left+1,right),'more-a'],
        [b+' −',()=>aim(left,right-1),'less-b'],[b+' +',()=>aim(left,right+1),'more-b']],
        finished?[[setup.after,()=>won(k,setup.end),'finish'],['Another go',()=>aim(left,right),'again']]:
        [[playing?'Land':setup.verb,launch,'send'],!playing&&['Show me the angle',()=>aim(...setup.want),'assist']],2);
    }
    aim(left,right);
    const c=paint(box.root,(a,frame)=>{
      if(playing){
        time+=setup.rate||2;
        if(time>=shot.length-1)stop();
      }
      setup.draw(a,A.frame(frame),landing,shot,first(shot,time),time,left,right,finished);
    },55);
    press(c,(x,y)=>{if(!playing)aim(...setup.touch(x,y));},true);
  }
  function bowl(k){
    const [angle,pace,bias,ground,end]={
      debbie:[-3,5,1,green,'One little bend at the end. The black bowl kisses the jack.'],
      vanessa:[3,6,-1,mist,'The blue disc stops on the chalk.'],
      andy:[-2,4,-1,clay,'The little leather ball rolls back half an inch. Close enough.'],
      kira:[1,5,1,grass,'Right through the hoops. The blackbird takes a step to the left.']
    }[k];
    const dx=(pace,bias)=>bias*pace*pace*.62;
    function run(angle,power){
      const points=[];
      for(let i=0;i<=44;i++){
        const t=i/44,u=1-(1-t)*(1-t);
        points.push({x:116+angle*13*u+dx(power,bias)*u*u,y:129-(17+13*power)*u});
      }
      return points;
    }
    course(k,run,{
      alt:'Aim along a dotted line and roll into the innermost ring.',
      help:'Drag across the rink to aim, or change the angle and push below. The little dots show where it will roll.',
      labels:['Angle','Push'],limits:[[-4,4],[1,7]],start:[0,3],want:[angle,pace],tolerance:8,end,
      read:(x,y)=>'Angle '+x+' · Push '+y+' · Bends '+(bias>0?'right':'left')+'.',
      miss:(p,g)=>Math.abs(p.y-g.y)>8?p.y>g.y?'A little short. Push harder.':'Ease off the push.':
        p.x<g.x?'Try a little farther right.':'Try a little farther left.',
      touch:(x,y)=>{
        const power=fit(round((112-y)/13),1,7);
        return [(x-116-dx(power,bias))/13,power];
      },
      verb:k==='kira'?'Tap':k==='vanessa'?'Slide':'Roll',after:'Look up',
      draw(a,n,g,shot,p,time,angle,pace,finished){
        const {r,e,line,box}=a;
        r(0,0,w,h,ground);
        for(let i=0;i<13;i++)r(0,12*i,w,6,'#fffed818');
        for(let i=0;i<130;i++)r(rnd(i,4)%w,rnd(i,8)%h,3,1,'#23253b20');
        for(const dx of [-1,1]){
          const x=116+97*dx;r(x,0,2,h,cream);
          for(let y=8;y<145;y+=14)r(x-(dx<0?4:0),y,6,2,cream);
        }
        for(let i=0;i<3;i++)e(g.x,g.y,22-7*i,18-6*i,[cream,coral,lemon][i]);
        if(k==='kira'){
          for(const i of [4,11,22]){
            const gate=run(1,5)[i];
            for(const dx of [-1,1])r(gate.x+11*dx,gate.y-6,2,10,ink);
            r(gate.x-11,gate.y-7,24,3,cream);
          }
          const x=g.x+31+(finished?-7:0);
          e(x,g.y,5,3,ink);e(x-3,g.y-3,3,3,black);r(x-8,g.y-4,4,2,sun);r(x,g.y+1,1,4,ink);
        }
        if(k==='debbie')e(g.x,g.y,3,3,white);
        if(!time)for(let i=0;i<44;i+=3)e(shot[i].x,shot[i].y,1,1,i%2?ink:cream);
        const disc=k==='vanessa';
        A.shadow(a,p.x,p.y+3,8);
        e(p.x,p.y,7,disc?4:7,ink);e(p.x-1,p.y-1,5,disc?3:5,disc?blue:k==='kira'?red:navy);
        e(p.x-2,p.y-3,2,1,cream);r(p.x+wave(time*.5,4),p.y+1,2,2,orange);
        if(finished)A.sparkle(a,p.x+9,p.y-4+wave(.2*n),3,white);
      }
    });
  }
  function fly(k){
    const [angle,speed,gust,end]={
      hayley:[3,5,-.3,'The little green glider stops with one wheel on either side of the line.'],
      amelie:[4,3,.23,'The paper parasol lands right side up.'],
      diana:[2,5,.19,'The end of the tail goes over the stripe. The kite steadies in the air.']
    }[k];
    function run(pitch,thrust){
      const points=[];
      let x=17,y=83,vx=1.5+thrust*.34,vy=-1.6-pitch*.38;
      for(let i=0;i<94;i++){
        points.push({x,y,vx,vy});
        if(y>=110)break;
        x+=vx+(i>14&&i<34?gust:0);
        y=Math.min(110,y+vy);vx*=.995;vy+=.13;
      }
      return points;
    }
    const wants=run(angle,speed).at(-1).x;
    course(k,run,{
      alt:'Set the lift and push to carry it to the striped landing patch.',
      help:'Touch the sky to adjust the arc. More lift keeps it up longer. Aim near the flag.',
      labels:['Lift','Push'],limits:[[1,5],[1,6]],start:[1,2],want:[angle,speed],tolerance:12,end,
      read:(a,b)=>'Lift '+a+' · Push '+b+' · '+(gust>0?'A following wind.':'Into the wind.'),
      miss:p=>p.x<wants?'More lift or a stronger push.':'Past the flag. A lighter push.',
      touch:(x,y)=>[(99-y)/17,(x-55)/26],verb:'Let go',after:'Follow the flight',rate:3,
      draw(a,n,g,shot,p,time,angle,pace,finished){
        const {e,r,f,line}=a;A.skybox(a,114,w,n*.24);r(0,111,w,35,green);
        for(let i=0;i<60;i++)r(rnd(i,14)%w,115+rnd(i,7)%30,5,2,i%2?grass:bud);
        r(g.x-12,113,24,6,cream);r(g.x-10,114,20,4,sun);
        r(g.x,86,2,26,bark);f([[g.x,86],[g.x,94],[g.x+15*Math.sign(gust),89+wave(.25*n)]],red);
        for(let i=0;i<shot.length;i+=4)if(!time)e(shot[i].x,shot[i].y,1,1,ink);
        let {x,y}=p;
        const kite=k==='diana';
        if(kite&&time)y=Math.min(y,finished?36:52);
        if(kite){
          line(13,120,x,y,cream);
          f([[x-11,y],[x+1,y-13],[x+11,y],[x+1,y+16]],coral);
          f([[x-11,y],[x+1,y-13],[x+1,y+16]],sun);
          line(x-10,y,x+11,y,cream);line(x+1,y-12,x+1,y+16,bark);
          let u=x,v=y+16;
          for(let j=0;j<14;j++){
            const X=x+wave(j*.41+n*.2,4),Y=v+5;line(u,v,X,Y,orange,2);if(j%4===0)r(X-2,Y,6,3,red);u=X;v=Y;
          }
          if(finished)r(x,108,1,10,lemon);
        }else if(k==='hayley'){
          f([[x-17,y-6],[x+18,y],[x-13,y+6],[x-7,y]],pine);
          f([[x-16,y-6],[x+18,y],[x-4,y]],green);r(x-13,y,26,1,lemon);
        }else A.scale(a,x,y+10,.62,()=>A.parasol(a,0,0,pink));
        if(finished)A.sparkle(a,g.x,99+wave(n*.18,2),3,lemon);
      }
    });
  }
  function paddle(k){
    const [course,tone,caption]={
      sakura:[[1,0,0,1,2,1],teal,'The wheels fold up again. The sandwiches are quite dry.'],
      jocelyn:[[1,2,2,1,0,0,1],coral,'A bright red boat disappears round the bend.'],
      daniel:[[1,0,1,2,1],sky,'An official time of hardly anything at all.'],
      kathy:[[1,1,2,1,0,1],sun,'The ferry arrives exactly one duck behind.']
    }[k];
    const box=table(k,'Three lanes of water. Steer through the next open gap.',
      'Use a single paddle to go up or down one lane. Use both to keep straight. Each stroke waits for you.');
    const X=i=>26+round(i*180/(course.length-1)),Y=i=>33+i*37;
    let i=0,step=1,wrong='',stroke=0;
    const words=['Up','Straight','Down'];
    const target=()=>course[i+1]-course[i];
    function move(dir){
      if(dir!==target()){wrong='Try '+words[target()+1].toLowerCase()+' at that post.';notes([2,0]);}
      else{wrong='';i++;step=A.still()?1:0;stroke+=3;notes([2+course[i]*3,7+i]);}
      update();
    }
    function update(){
      const done=i===course.length-1;
      box.update(done?caption:wrong||'Gate '+(i+1)+' of '+(course.length-1)+' · '+words[target()+1]+'.',
        done?[]:words.map((label,j)=>[label,()=>move(j-1),'stroke'+j,['Left wheel','Both','Right wheel'][j]]),
        done?[['At the far side',()=>won(k,caption),'finish']]:[['Show me a stroke',()=>move(target()),'assist']]);
    }
    update();
    const picture=paint(box.root,(a,raw)=>{
      const {r,e,line,box}=a,n=A.frame(raw);
      A.water(a,0,0,w,h,n,true);
      if(k==='daniel'){
        for(const y of [0,h-9])r(0,y,w,9,ice);
        e(6,72,5,12,white);e(226,72,5,12,white);
      }else for(let j=0;j<23;j++)for(const y of [1,h-1]){
        const x=j*11;e(x,y,10,7,pine);e(x,y-3,8,5,grass);
      }
      for(let j=0;j<course.length;j++){
        for(let b=0;b<3;b++){
          const x=X(j),y=Y(b);
          if(b===course[j]){
            e(x,y,9,4,j<=i?cyan:sea);e(x,y,5,2,blue);
            if(j===i+1)A.sparkle(a,x,y+wave(n*.15),4,lemon);
          }else{
            e(x,y,6,3,denim);box(x-4,y-8,9,10,clay,bark,lemon);r(x-3,y-5,7,3,white);
          }
        }
      }
      step=Math.min(1,step+.14);const f=.5-.5*Math.cos(step*pi),j=Math.max(0,i-1);
      const x=X(j)+(X(i)-X(j))*f,y=Y(course[j])+(Y(course[i])-Y(course[j]))*f;
      for(let b=0;b<4;b++)r(x-21-3*b,y+wave(n*.2+b*2,4),3,1,ice);
      if(k==='sakura')A.bus(a,x,y+7,n+stroke,.31,[],true);
      else{
        e(x,y+2,14,5,ink);e(x+1,y,13,4,tone);r(x-6,y-8,10,9,cream);r(x-8,y-9,14,3,red);
        A.wheel(a,x,y+2,4,n*.23+stroke);
      }
      if(k==='kathy'){
        const u=Math.min(222,x+20),v=y+4+wave(.19*n);
        e(u,v,6,3,lemon);e(u+3,v-3,3,3,lemon);r(u+5,v-4,4,2,orange);r(u+3,v-5,1,1,ink);
      }
    },75);
    press(picture,(x,y)=>{if(i<course.length-1)move(fit(round((y-Y(course[i]))/37),-1,1));});
  }
  const pools={
    leda:['..#...g','..##...','.#..#..','......#','s..#...'],
    max:['#....#g','...#...','...#..#','..#....','s...#..'],
    rachel:['#.#....','.....#.','..#g...','....#..','s.#....']
  };
  function swim(k){
    const board=pools[k],directions=[[0,-1],[-1,0],[1,0],[0,1]],labels=['Up','Left','Right','Down'];
    const end={leda:'Both floats nudge the other side at once.',max:'A fine place in the shade.',rachel:'Right into the middle. The meeting can begin.'}[k];
    const box=table(k,'A little float in a tiled pool. Aim for the yellow circle.',
      'One push carries it all the way to the next lane rope or the edge of the pool. The yellow circle catches it.');
    const X=i=>32+28*i,Y=j=>22+25*j;
    const goal=([x,y])=>board[y][x]==='g';
    function glide([x,y],i){
      const [dx,dy]=directions[i];
      while(board[y+dy]?.[x+dx]&&board[y+dy][x+dx]!=='#'){
        x+=dx;y+=dy;if(board[y][x]==='g')break;
      }
      return [x,y];
    }
    function route(p){
      const queue=[[p,[]]],seen=new Set();
      for(const [point,path] of queue){
        if(goal(point))return path;
        if(seen.has(String(point)))continue;
        seen.add(String(point));
        for(let i=0;i<4;i++)queue.push([glide(point,i),[...path,i]]);
      }
      return [];
    }
    let at=[0,4],start=at,elapsed=1,history=[],message='';
    function push(i){
      const dest=glide(at,i);
      if(String(at)!==String(dest)){
        history=[...history.slice(-48),at];start=at;at=dest;elapsed=A.still()?1:0;message='';notes([3+i*2,7+i]);
      }else message='A lane rope is in the way. ';
      update();
    }
    function update(){
      const done=goal(at),path=route(at);
      box.update(done?end:message+'Float · column '+(at[0]+1)+', row '+(at[1]+1)+'. '+
        (path.length?'A way through in '+path.length+' pushes.':'Try from the first tile again.'),
        done?[]:labels.map((label,i)=>[label,()=>push(i),'push'+i]),
        done?[['Back to the edge',()=>won(k,end),'finish']]:
          [path.length&&['Take a good push',()=>push(path[0]),'assist'],
            history.length&&['Undo',()=>{at=history.pop();elapsed=1;message='';update();},'undo'],
            ['First tile',()=>{at=[0,4];history=[];elapsed=1;message='';update();},'reset']],4);
    }
    update();
    const c=paint(box.root,(a,n0)=>{
      const n=A.frame(n0),{r,e,box}=a;
      r(0,0,w,h,beige);A.water(a,17,7,198,130,n,true);
      board.forEach((row,y)=>[...row].forEach((ch,x)=>{
        const u=X(x),v=Y(y);
        r(u-13,v-12,26,23,(x+y)%2?'#ddfcff36':'#007c8c47');
        if(ch==='#'){
          box(u-12,v-9,24,16,coral,rose,shell);
          for(let i=-8;i<10;i+=7)r(u+i,v-8,3,14,white);
        }
        if(ch==='g'){
          e(u,v,12,11,sun);e(u,v,9,8,lake);
          A.sparkle(a,u+wave(.12*n,4),v,3,lemon);
        }
      }));
      elapsed=Math.min(1,elapsed+.09);
      const t=1-(1-elapsed)**2,x=X(start[0])+(X(at[0])-X(start[0]))*t,y=Y(start[1])+(Y(at[1])-Y(start[1]))*t+wave(n*.15);
      e(x,y+4,11,7,denim);
      if(k==='rachel'){
        e(x,y,11,10,pink);e(x,y,6,5,lake);r(x-8,y-5,4,2,cream);
      }else{
        box(x-10,y-6,21,13,k==='leda'?blue:sun,ink,cream);r(x-7,y-3,4,6,ice);r(x+6,y-4,2,8,cream);
      }
    },60);
    press(c,(x,y)=>{
      if(goal(at))return;
      const dx=x-X(at[0]),dy=y-Y(at[1]);push(Math.abs(dx)>Math.abs(dy)?dx<0?1:2:dy<0?0:3);
    });
  }
  return {bowl,fly,paddle,swim};
};
