/* Two Jasons, one broom. The deal belongs to this visit. It doesn't change
   the visitor's credits, job or profile. */
'use strict';
window.FarmTiltStaff=(()=>{
  const offer='“I’ll finish your sweeping for a free game.”';
  const hire='“That guy’s doing my job for free games. Should probably hire him or something.”';
  const request='“Gimme a dollar! I wanna play Hoop F’eva!”';
  const fixed=(x,y,face)=>({x,y,face,fixed:true});
  const kidHere=s=>s.working&&s.kid;
  function seats(s){
    if(!s.staff)return [];
    const spots=s.cleaning?[fixed(171,161,'left'),fixed(149,161,'right')]:[fixed(265,154,'left')];
    if(kidHere(s))spots.push(fixed(198,202,'up'));
    return spots;
  }
  function locals(s,t,local){
    if(!s.staff)return [];
    const worker={mall:true,tilt:true,tiltStaff:true};
    const list=[{...local('tilt-mullis','Jason',FarmPeople.age('mullis',t),'Male',5,FarmHometown.mullis),...worker,shiftRole:'mullis'}];
    if(s.cleaning)list.push({...local('school-jason','Jason',s.age,'Male','jason',{
      hair:3,facial:0,glasses:0,shirtColor:'#38678b',shoes:1
    }),...worker,shiftRole:'wilkes',historyId:'jason'});
    if(kidHere(s))list.push({...local('tilt-kid','Who’s this kid again?',8,'Male',3,{
      hair:6,hairColor:'#241d26',skin:'#9a5940',shirt:8,shirtColor:'#e6753c',
      pants:2,pantsColor:'#354d97',shoes:1,shoeColor:'#f8ead1',expression:1
    }),...worker,shiftRole:'kid',atPads:s.playing});
    return list;
  }
  function meet(person,t,s){
    if(person.shiftRole==='kid'){
      const bye=['See you around',closeModal,'bye'];
      return FarmPage.show(person.name,'<div class="life-speaker">'+avatar(person,'life-portrait')+
        FarmPage.text(request)+'</div>',[['Hoop Fever?',()=>FarmPage.scene(person.name,[
          '“F’eva. Like FOREVER.”','He points to the clock above the hoop. “Except that thing keeps stopping me.”'
        ],[bye]),'hoops'],bye]);
    }
    const mullis=person.shiftRole==='mullis';
    const line=mullis?s.cleaning?hire:s.working?
      '“Somebody yelled ‘Jason!’ and both of us went over. Now we go by last names.”':
      '“You get used to all the machines going at once. I can hear one quarter hit the floor from clear across the room.”':
      person.task==='glass'?'“It’s just Windex and paper towels. Look at that. I got all the fingerprints off the inside. They’re all on the outside.”':offer;
    const face=mullis?'<canvas width="32" height="32" class="life-portrait"></canvas>':avatar(person,'life-portrait');
    const root=FarmPage.show(person.name,'<div class="life-speaker">'+face+FarmPage.text(line)+'</div>',
      [['See you around',closeModal,'bye']]);
    if(mullis){
      const d=root.querySelector('canvas').getContext('2d');
      d.fillStyle='#553d7d';d.fillRect(0,0,32,32);
      d.drawImage(FarmSprites.create(person.appearance,0,24,false).frame('down',0),4,0);
      detail(FarmArt.brush(d),{person,face:'down'},16,31,0,d);
    }
    return root;
  }
  const rounds=[[280,146],[395,128],[466,155],[361,181],[294,178],[230,161],[102,157],[51,134],[44,175],[114,181],[235,178]];
  const hoops=[[219,173,0],[0,0,3.6],[94,154,0],[239,155,0],[291,124,5],[279,186,1],[142,181,2]];
  // Feet positions along the prize counter, both aisles and the stage,
  // then the two mirrors, storefront panes and glass doors.
  const chores=[
    [149,161,'offer',3.2,'right'],[149,161,'handoff',1.3,'right'],
    [52,156,'sweep'],[37,127,'sweep'],[97,127,'sweep'],[106,166,'sweep'],
    [40,185,'sweep'],[153,191,'sweep'],[285,186,'sweep'],[291,128,'sweep'],
    [245,128,'sweep'],[241,156,'sweep'],[360,127,'sweep'],[473,128,'sweep'],
    [472,185,'sweep'],[352,182,'sweep'],[108,156,'sweep'],[69,131,'sweep'],
    [34,161,'glass',3,'left'],[60,212,'glass',3,'down'],[153,220,'glass',3,'down'],
    [187,220,'glass',3,'down'],[253,212,'glass',3,'down'],[391,212,'glass',3,'down'],
    [470,212,'glass',3,'down'],[483,161,'glass',3,'right'],
    [154,151,'credit',4,'up']
  ];
  function tick(actors,dt,clock,player,travel,animate,pathTo){
    const manager=actors.find(a=>a.person.shiftRole==='mullis');
    if(!manager)return;
    const junior=actors.find(a=>a.person.shiftRole==='wilkes');
    const kid=actors.find(a=>a.person.shiftRole==='kid');
    // Use the same solid floor and personal space rules as the player.
    function move(a,x,y,speed){
      const dest=a.detour?.[0]||{x,y};
      // A diagonal slide along the paradox boundary can count as movement
      // indefinitely. Stop at the first obstruction and plan a way around.
      const distance=travel(a,dest.x,dest.y,dt*speed);
      animate(a,distance);
      if(a.detour?.length&&Math.hypot(dest.x-a.x,dest.y-a.y)<1)a.detour.shift();
      if(Math.hypot(x-a.x,y-a.y)<1){a.detour=null;a.stuck=0;return true;}
      if(distance){a.stuck=0;return false;}
      a.stuck=(a.stuck||0)+dt;
      if(clock>=(a.retryAt||0)){
        a.detour=pathTo({x,y},null,a);a.retryAt=clock+1;
      }
      // A visitor parked in front of a pane can keep that one dirty.
      if(a.stuck>1.6){a.stuck=0;a.detour=null;return true;}
      return false;
    }
    if(kid){
      const stop=kid.stop||0,asking=stop===1;
      const [x,y,pause]=hoops[stop];
      const [u,v]=asking?(kid.person.atPads?[170,151]:[55,121]):[x,y];
      kid.words=null;
      if(move(kid,u,v,29)){
        if(asking||stop===4)kid.face='up';
        if(asking)kid.words=['GIMME A DOLLAR!','I WANNA PLAY HOOP F’EVA!'];
        kid.wait=(kid.wait||0)+dt;
        if(kid.wait>=pause){
          kid.wait=0;
          kid.stop=asking&&kid.person.atPads?3:(stop+1)%hoops.length;
        }
      }
    }
    manager.words=null;manager.broom=false;manager.reach=0;
    const i=junior?.chore||0;
    if(junior&&(i<2||i===chores.length-1)){
      if(move(manager,171,161,24))manager.face='left';
    }else{
      const index=manager.round||0;
      if(move(manager,...rounds[index],15))manager.round=(index+1)%rounds.length;
    }
    if(!junior)return;
    const [x,y,job,seconds=0,face]=chores[i];
    const arrived=move(junior,x,y,job==='sweep'?22:26);
    junior.person.task=job;junior.words=null;junior.broom=job==='sweep';junior.reach=0;
    junior.wiping=job==='glass'&&arrived;
    if(job==='offer'){
      manager.broom=true;
      junior.words=['I’LL FINISH YOUR SWEEPING','FOR A FREE GAME'];
    }else if(job==='handoff'){
      manager.words=['DEAL'];
      const progress=Math.min(1,(junior.wait||0)/.9);
      manager.broom=progress<.5;junior.broom=!manager.broom;
      manager.reach=Math.round(12*progress);
      junior.reach=12-manager.reach;
    }else if(job==='credit'&&arrived)junior.words=['1 CREDIT'];
    else if(i===6||i===7)manager.words=['THAT GUY IS DOING MY','JOB FOR FREE GAMES'];
    else if(i===8||i===9)manager.words=['SHOULD PROBABLY HIRE','HIM OR SOMETHING'];
    if(!arrived)return;
    if(face)junior.face=face;
    junior.wait=(junior.wait||0)+dt;
    if(junior.wait>=seconds){junior.wait=0;junior.chore=(i+1)%chores.length;}
  }

  function detail(p,a,x,y,clock,d){
    const {rect:r,poly:f}=p;
    const ink='#1f172c',white='#fff7dc',skin='#f4be8c';
    const box=(u,v,w,h,c,edge=ink,lit)=>{
      r(u,v,w,h,edge);r(u+1,v+1,w-2,h-2,c);
      if(lit)r(u+1,v+1,w-2,1,lit);
    };
    function line(u,v,b,c,color,size=1){
      const n=Math.max(Math.abs(u-b),Math.abs(v-c),1);
      for(let i=0;i<=n;i++)r(u+(b-u)*i/n,v+(c-v)*i/n,size,size,color);
    }
    const side=a.face==='left'?-1:1;
    if(a.person.shiftRole==='mullis'){
      // Keep the logo on his chest as he turns, below the curls of
      // the walking sheet. Leave room by the coin pouch for his arms.
      const navy='#21316b',blue='#3156b7',arm=a.person.appearance.skin;
      const swing=a.walking?Math.round(Math.sin((a.stride||0)*.5)*2):0;
      if(a.face==='left'||a.face==='right'){
        r(x-3,y-18,7,2,navy);
        box(x-4,y-17,9,10,navy,ink,blue);
        const palm=x-side*swing;
        box(x+side*3-2,y-11,5,5,'#3e2551',ink,'#de385d');
        r(x+side*3,y-9,1,1,'#ffd85b');
        line(x-1,y-16,palm-1,y-12,ink,4);
        line(x,y-15,palm,y-12,blue,2);
        box(palm-1,y-10,4,4,arm);
      }else{
        const back=a.face==='up';
        if(!back)r(x-4,y-18,9,1,navy);
        FarmTiltArt.uniform({r,box},x,y-17,back);
        for(const sign of [-1,1]){
          const u=x+sign*6-2,h=back?0:sign*swing;
          box(u,y-12,4,4+h,navy,ink,blue);
          box(u,y-10+h,4,4,arm);
        }
      }
    }
    if(a.broom){
      const sweep=a.person.task==='sweep',dx=sweep?Math.round(6*Math.sin(clock*6)):0;
      const tip=x+side*(11+dx),grip=x+side*(5+a.reach);
      const pole=grip-Math.round((tip-grip)*.55);
      line(pole,y-18,tip,y-4,ink,3);
      line(pole,y-18,tip,y-4,'#f9bd64',2);
      if(a.reach)line(x+side*3,y-13,grip,y-13,skin,2);
      r(grip-1,y-13,4,3,skin);
      f([[tip-3,y-5],[tip+4,y-5],[tip+6,y+1],[tip-5,y+1]],'#e6a147');
      r(tip-3,y-5,7,2,'#c33f43');
      for(let i=-3;i<=3;i+=2)r(tip+i,y-2,1,3,'#ffdf77');
      if(sweep)for(let i=0;i<3;i++)r(tip+side*(6+i*2),y-i%2,1,1,'#eed8c6');
    }
    if(a.person.task==='glass'){
      const hand=x-side*6;
      box(hand-2,y-11,6,8,'#2da8dc');r(hand-1,y-12,3,2,'#b2f4ff');r(hand-2,y-14,6,2,'#f54f55');
      const reach=a.face==='down'?9:12;
      const u=x+side*reach+Math.round(3*Math.sin(clock*5)),v=y-(a.face==='down'?5:14)+Math.round(5*Math.cos(clock*5));
      if(a.wiping){
        line(x+side*4,y-13,u,v,skin,2);
        for(let i=0;i<3;i++)r(u+side*(4+i*2),v+2-i*3,1,1,'#7efbff');
        if(Math.sin(clock*5)>.3){r(u-3,v-6,5,1,white);r(u-1,v-8,1,5,white);}
      }
      const tx=a.wiping?u:x+side*7,ty=a.wiping?v:y-9;
      r(tx-2,ty-2,6,6,'#a4c5db');r(tx-2,ty-2,5,5,white);r(tx+1,ty+1,2,2,'#e8f1f9');
    }
    if(a.words){
      const half=a.words.length>1?56:24;
      const u=Math.max(half+2,Math.min(518-half,x)),v=y-(a.child?35:42)-7*a.words.length;
      box(u-half,v,2*half+1,6+7*a.words.length,white);
      const tail=v+5+7*a.words.length;
      f([[x-3,tail],[x+3,tail],[x,tail+4]],white);
      const {text}=FarmPlacesArt.kit(d.canvas);
      a.words.forEach((row,i)=>{
        const top=v+3+7*i;
        text(u,top,row,ink);
        // The shared signs only have capitals and digits.
        const width=str=>str.length*4+2*(str.match(/[MNW]/g)||[]).length;
        const left=u-width(row)/2+1;
        if(row.includes('’'))r(left+width(row.split('’')[0]),top,1,2,ink);
        if(row.endsWith('!')){
          const end=left+width(row)-4;
          r(end,top,1,3,ink);r(end,top+4,1,1,ink);
        }
      });
    }
  }
  return {seats,locals,meet,tick,detail};
})();
