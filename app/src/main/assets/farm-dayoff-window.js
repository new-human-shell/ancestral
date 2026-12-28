/* A brass pull above the window. Somebody else spots it? Back up as
   many stops as you like. Number Zero keeps no timetable. */
'use strict';
window.FarmDayOffWindow=H=>{
  const {D,A,plan,edit,guide,arrive,pause,say,paint,press,notes,text,fine,bench}=H;
  const {features,actor,friends,name}=D;
  const {w,h,wave,fit,mod}=A;
  const {ink,black,navy,denim,blue,lake,sea,cyan,sky,iris,mist,ice,cream,white,lemon,sun,honey,rust,orange,red,
    coral,rose,pink,shell,violet,blush,bark,wood,clay,sand,beige,pine,deep,teal,grass,green,bud,lime}=A.C;
  const {step,road,sight,street,mark}=FarmDayOffStreet;
  const elsewhere={
    bicycle:['Try the little bell','It rings twice. A head comes up out of the shopping.'],
    phone:['Hold the door','The door springs open. On the shelf someone has left the entire recipe for an apple pie.'],
    dog:['Wave to the dog','It disappears. Just when you think it’s gone somebody opens the other window.'],
    piano:['Play from the curb','One key makes three sounds. The last is a very small wheel stopping.'],
    ladder:['Count the rungs','The pigeon has just gone up one. That’s eleven, counting the one it’s standing on.'],
    rug:['Hold down a corner','The whole house shakes out of it. Three pennies, a hair elastic and an impossibly small sock.'],
    puddle:['Look straight down','For a little while the sun comes out at the bottom of your shoe.'],
    van:['Peek in the back','They’re selling plants upstairs and taking bets on how tall they’ll get downstairs.'],
    chairs:['Look for the stairs','A pigeon has the middle seat. The other two are for whoever can get up there.'],
    clock:['See what time it is','A woman with an armful of laundry says, “Oh, you’ve got ages.”'],
    trees:['Check the branches','A length of red thread runs up into the tidiest tree and comes down again on the other side.'],
    balloons:['Let out the string','Seven shadows drift across the road and tie themselves in a knot on the bonnet of a car.']
  };
  function ride(k){
    const p=friends[k];
    if(!plan(k)||plan(k).extra)return guide(k);
    const wanted=road.indexOf(p.feature),who=actor(k),second=H.companion(k);
    let offset=(wanted-2-D.index(k)%3)*step,moving=!A.still(),down=null,paused=false,seen=false,swung=-1;
    const nearest=()=>Math.round(offset/step);
    const here=()=>sight(nearest());
    const board=bench('The window seat','The street sliding past a bus window. Pull the ring to stop beside '+features[p.feature]+'.',
      say(k,'Would you pull the cord if you see '+features[p.feature]+'?')+
        fine('Pull anywhere to look around. Drag to scroll or move one stop at a time. The same road comes round again.'),
      [['Wait for '+features[p.feature],()=>{offset=wanted*step;paused=false;down=null;ring();},'help'],
        ['Go straight there',()=>arrive(k),'direct'],['Back to the seats',()=>guide(k),'guide'],pause(k)],{road:true});
    function ring(){
      if(paused)return;
      offset=nearest()*step;paused=true;moving=false;seen=false;swung=0;
      notes([11,7]);
      if(here()===p.feature)edit(k,{sight:here()});
      update();
    }
    function advance(dir){
      moving=false;paused=false;seen=false;swung=-1;
      offset=(nearest()+dir)*step;update();
    }
    function run(){
      if(A.still())return advance(1);
      paused=false;moving=!moving;seen=false;swung=-1;down=null;update();
    }
    function watch(){
      seen=true;notes(here()==='piano'?[0,7,12,0]:here()==='bicycle'?[14,14]:[2,7]);update();
    }
    function caption(){
      return here()===p.feature?'There it is · '+features[here()]:'Outside · '+features[here()]+'. Looking for '+features[p.feature]+'.';
    }
    function update(){
      const id=here(),right=id===p.feature;
      const msg=paused?(seen?elsewhere[id][1]:right?name(k)+' · '+p.windowLine:'Number Zero draws up beside '+features[id]+'.'):caption();
      board.update(msg,paused?[
        [right?'Get off here':'Walk from here',()=>arrive(k,id),'getoff'],
        [elsewhere[id][0],watch,'look'],['Keep going',run,'resume']
      ]:[['‹ Back',()=>advance(-1),'back'],['Pull',ring,'bell'],['Next ›',()=>advance(1),'next']],
      paused?(right?[]:[['Next block',()=>advance(1),'next']]):
        [[A.still()?'Another block':moving?'Hold the view':'Let it roll',run,'roll']],paused?1:3);
    }
    update();
    const c=paint(board.root,(a,raw)=>{
      const {e,r,line,box,text}=a,n=A.frame(raw);
      if(moving&&!down){
        const before=here();
        offset+=A.still()?0:2;
        if(before!==here())board.status.textContent=caption();
      }
      if(swung>=0)swung++;
      const tug=swung>0&&swung<13&&n?wave(A.pi*swung/13,8):0;
      if(paused&&seen){
        A.skybox(a,112,w,n*.17);
        A.house(a,2,110,79,69,sand,true);
        A.tree(a,197,107,2.1,bud);
        A.hedge(a,7,108,w);r(0,108,w,39,beige);
        A.scale(a,116,121,1.5,()=>mark(a,here(),0,0,n,true));
      }else{
        street(a,offset,n,w,paused?nearest():-1000);
        r(0,0,w,11,ink);r(0,8,w,5,teal);r(0,12,w,2,cream);
        for(const j of [0,221]){box(j,9,11,113,teal,ink,cyan);r(j+2,13,2,96,pine);}
        r(0,115,w,31,pine);r(0,115,w,4,lemon);r(0,119,w,4,teal);
        r(0,6,w,3,sun);r(0,6,w,1,cream);
        for(let j=0;j<12;j++){const x=24+16*j; e(x,133,4,4,ink);e(x,133,3,3,sight(j)===here()?lemon:sight(j)===p.feature?coral:ice);}
        line(31,23,66,14,'#ffffff31',4);line(20,40,87,19,'#ffffff24',2);
        const u=189+wave(n*.12,paused?0:3),v=34+tug;
        line(189,5,u,v-9,ink,4);line(189,5,u,v-9,lemon,2);
        for(let j=0;j<20;j++) {
          const x=u+wave(j*A.pi/10,11),y=v+wave(j*A.pi/10+A.pi/2,10);
          e(x,y,3,3,ink);
        }
        for(let j=0;j<20;j++)e(u+wave(j*A.pi/10,11),v+wave(j*A.pi/10+A.pi/2,10),2,2,j<9?sun:cream);
        if(here()===p.feature)A.sparkle(a,u+10,v-8,3+wave(n*.23),white);
        if(paused)A.sprite(a,who,34,121,n%38<20?'right':'down');
        if(paused&&second)A.sprite(a,actor(second),201,120,'left');
      }
    },50);
    press(c,(x,y,e)=>{
      if(!down||e.type==='pointerdown'){down={x,y,offset};return;}
      if(paused||down.x>163&&down.y<55)return;
      if(Math.abs(x-down.x)>4){
        moving=false;offset=down.offset+down.x-x;board.status.textContent=caption();
      }
    },true,(x,y)=>{
      if(!down)return;
      const tap=Math.abs(down.x-x)<5||down.x>163&&down.y<55;
      down=null;
      if(paused)return seen?run():watch();
      if(tap)ring();else update();
    });
  }
  /* Late on the return run the road takes in the familiar places first.
     A few quiet minutes under the lit windows, in the player's own order. */
  ride.home=(start=H.q().last)=>{
    const places=H.seen().sort((a,b)=>H.book(a).first.day-H.book(b).first.day);
    if(!places.length)return H.phone();
    const here=places.includes(start)?places.indexOf(start):0;
    const len=places.length;
    const lines={
      court:'Two kitchen windows cast such long squares of light you could set the table in them.',
      parade:'At the end of the parade someone is bringing in the last of the fruit.',
      hall:'The floor’s been swept and the chairs turned upside down on the tables, except one.',
      fields:'The white lines on the grass shine a little after everything else has gone dark.',
      cut:'You can see where the water is by the second row of windows under the first.',
      arches:'One little door open at the end of the arches. Somebody’s putting a bicycle away.',
      lido:'There’s still a little blue light coming through the hedge at the shallow end.'
    };
    const board=bench('The long way home','The bus goes past lit windows in the evening. Move along the street or sit where you can wave.',
      text('On the way back the windows give the light back to the street.')+
      fine('Tap the glass to wave. The stops belong to the days you’ve had together. Go back and forth as often as you like.'),
      [['On the upper lawn',()=>H.go('garden'),'garden'],
       ['Go home',()=>FarmDay.present(),'home-now']],{road:true});
    let index=here,t=0,turn=1,rolling=false,replied=false,hand=0;
    const person=()=>places[index];
    function display(){
      const k=person(),b=H.book(k),p=friends[k];
      const event=b.after?.program||p.answers[b.i][1];
      const body=replied?name(k)+' · '+event:lines[p.where]+' '+name(k)+' · '+H.detail(k)+'.';
      board.update(body,[
        ['‹ Go back',()=>travel(-1),'previous'],
        [replied?'Take a seat':'Wave',waveHello,'wave'],
        ['Next stop ›',()=>travel(1),'forward']
      ],[
        !A.still()&&[rolling?'Stay here':'Let it roll',()=>{rolling=!rolling;if(!rolling)t=0;display();},'roll'],
        ['A word with '+name(k),()=>H.ask(k),'visit'],
        ['Walk here',()=>H.go(p.where),'street']
      ],3);
    }
    function travel(dir){
      turn=dir;t=0;replied=false;hand=0;
      if(len===1){replied=true;display();return;}
      index=mod(index+dir,len);display();
    }
    function waveHello(){
      const k=person();
      replied=!replied;rolling=false;t=0;hand=0;
      if(replied){
        if(!H.book(k).waved)H.remember(k,{waved:true});
        notes([4,9]);
      }
      display();
    }
    display();
    const picture=paint(board.root,(a,raw)=>{
      const {r,e,line,box,f,text}=a,n=A.frame(raw);
      if(n&&rolling){
        t++;
        if(t>=144)travel(turn);
      }
      if(replied&&n)hand++;
      const slide=fit((t-100)/44,0,1),offset=Math.round(247*turn*(.5-.5*Math.cos(Math.PI*slide)));
      const u=index*247+offset;
      A.skybox(a,94,w,u*.08,true);
      for(let i=0;i<8;i++){
        const x=mod(i*45-u*.28,310)-40,v=49+A.rnd(i,1)%28;
        r(x,v,32,35,navy);r(x+4,v-8,3,8,ink);
        for(let j=0;j<3;j++)r(x+3+j*9,v+5,4,8,(i+j)%3?iris:sun);
      }
      r(0,86,w,60,ink);
      for(let i=-1;i<=1;i++){
        const x=116+i*247-offset;
        if(x<-106||x>w+106)continue;
        const id=places[mod(index+i,len)],b=H.book(id),p=friends[id];
        if(p.where==='cut'||p.where==='lido')A.water(a,x-107,81,215,28,n,true);
        for(const q of [-1,1]){
          A.house(a,x+q*80-27,92,58,37+Math.abs(i+q)*5,q<0?iris:rose,true);
          r(x+q*80-27,53,58,40,'#3022474d');
          A.tree(a,x+q*56,97,1.1,teal);
        }
        box(x-49,31,98,69,rose,ink,shell);box(x-52,28,104,7,bark,ink,beige);
        A.pane(a,x-37,44,30,28,true);A.pane(a,x+8,44,28,28,true);
        A.clip(a,x-36,44,29,27,()=>{
          A.sprite(a,actor(id),x-21,82+wave(n*.15),n%38<24?'down':'right',0,1.3);
          if(!i&&replied){
            const h=A.still()?1:wave(.24*n,3);
            line(x-17,68,x-11+h,54,shell,3);e(x-10+h,54,3,3,cream);
          }
        });
        FarmDayOffTraces.draw(a,id,x+23,71,n,b.i,.9);
        box(x-40,79,80,15,pine,ink,sun);
        text(x,84,name(id).toUpperCase(),lemon);
        if(b.guest){
          const p=actor(b.guest);
          A.sprite(a,p,x+52,102,'left',0,1);
        }
        if(replied&&!i){
          for(let j=0;j<5;j++){
            const y=51-mod(j*13+hand*.9,43);
            A.sparkle(a,x-31+wave(j*4+n*.08,18),y,2,white);
          }
        }
      }
      r(0,106,w,40,navy);r(0,106,w,4,lemon);r(0,110,w,5,teal);
      for(const x of [8,216])box(x,0,8,113,pine,ink,ice);
      for(let i=0;i<9;i++){
        const x=36+i*20;
        r(x,131,21,2,honey);
        if(len<2&&i!==4)continue;
        const k=places[mod(index+i-4,len)];
        e(x,131,i===4?7:4,i===4?7:4,ink);
        e(x,131,i===4?6:3,i===4?6:3,i===4?sun:H.book(k).waved?coral:cream);
      }
      if(replied){
        const x=174+wave(n*.19,5),y=80+wave(.14*n,2);
        r(x-7,y+14,20,52,denim);e(x+3,y+9,10,12,shell);
        for(let i=0;i<4;i++)r(x-6+i*5,y-9+Math.abs(2-i),4,16,shell);
      }
    },80);
    press(picture,(x,y)=>y<108?waveHello():travel(x<116?-1:1));
  };
  return ride;
};
