/* Garden Plaza in the school years. Dates are local game dates. Re-entering
   from the concourse must not reroll a shift, a friend or a course result. */
'use strict';
window.FarmTilt=(()=>{
  const date=t=>(t.year+FarmYears.age()-3)*10000+(t.month+1)*100+t.day;
  const era=(t=FarmDay.time())=>date(t)>=19980824&&date(t)<20050815;
  const cabinet='Dance Dance Revolution Extreme · 8th Mix';
  const course=['MAX 300 Heavy','MAX Unlimited Heavy','The Legend of MAX Heavy',
    'Paranoia Survivor Max Heavy','Paranoia Survivor Max Oni'];
  const names={judy:'Judy',mandi:'Mandi',jarrod:'Jarrod'};
  const lines={
    judy:'“He said one more game. I finished my entire pretzel three games ago.”',
    mandi:'“We made a deal. He picks the last song and I pick the movie.”',
    jarrod:'“He plays it with his feet, I play it with my hands. We’re thinking of taking it on the road.”'
  };
  // A pair can finish early. The cabinet stays free on re-entry for the
  // rest of this half-hour without changing a save or the next shift.
  const period=t=>date(t)*100+Math.floor(t.minutes/30);
  let finished;
  const done=['Step away',()=>closeModal(),'back'];
  // Six runs per hour. Each pair contains a clear and a miss, in a
  // date-dependent order. A miss stops the run at the actual missed song.
  function run(day,attempt,minute){
    const seed=day+Math.floor(attempt/2)*7;
    const clear=(seed+attempt)%2===0,stop=clear?4:2+seed%3;
    const i=Math.min(stop,Math.floor(minute/2)),ended=i===stop&&minute>=2*stop+1;
    const failed=ended&&!clear,passed=ended&&clear;
    const scores=course.slice(0,i+1).map((title,j)=>({
      title,grade:failed&&i===j?'FAILED':(day+attempt*3+j)%13?'AA':'A'
    }));
    return {attempt,scores,failed,passed,title:course[i],grade:scores[i].grade,
      doubles:(day+attempt)%3!==1,playing:true,player:'jason'};
  }
  function state(t=FarmDay.time()){
    const day=date(t),open=FarmMall.open(t),age=FarmSchoolDays.jasonAge(t);
    const schoolYears=era(t)&&day>=20010824,senior=schoolYears&&day>=20040824;
    const after=senior&&t.minutes>=1260&&t.minutes<1320;
    const basic={open,age,staff:schoolYears&&open,after,playing:false,working:false,studying:false,
      doubles:false,cleaning:false,chatting:false,kid:false,friend:null,player:null,partner:null};
    if(after)return {...basic,...run(day,Math.floor((t.minutes-1260)/10),t.minutes%10)};
    if(!basic.staff||FarmSchoolDays.at('hoggard',t).open||window.FarmWilmingtonOutings?.date(t))return basic;
    const slot=Math.floor(t.minutes/30),phase=(day*7+slot)%10;
    if(!phase||finished===period(t))return basic;
    if(day>=20030824&&!senior&&(phase===1||phase===6))return {...basic,cleaning:true};
    if(senior&&[1,4,6,9].includes(phase))return {...basic,working:true,studying:true,kid:phase!==1};
    const friend=day>=20020824?['judy','mandi','jarrod','judy','mandi'][(day+slot)%5]:'jarrod';
    if(phase===3||phase===7)return {...basic,chatting:true,friend};
    const together=phase===5||phase===8,working=senior&&phase===2;
    const partner=together?{...AvatarMaker.preset(friend==='jarrod'?2:friend==='judy'?0:5,friend==='jarrod'?'Male':'Female','teen'),
      ...FarmStudents.friends[friend],visualAge:age-Number(friend!=='jarrod'),hat:0}:null;
    return {...basic,playing:true,working,kid:working,doubles:!together&&phase!==4,
      player:'jason',friend:together?friend:null,partner,friends:together,
      title:phase===2?'SURVIVOR MAX':together?'TWO PLAYERS':phase===4?'SINGLES':'DOUBLES'};
  }
  const changed=(a,b)=>a.minutes!==b.minutes&&era(b)&&b.minutes>=1260&&b.minutes<1320;
  function make(t){
    const s=state(t),map=FarmTiltArt.room(s);
    map.seats=FarmTiltStaff.seats(s);
    if(s.chatting){
      map.seats.push({x:95,y:155,fixed:true,face:'right'},{x:119,y:155,fixed:true,face:'left'});
      // The two leave the conversation together after the famous question.
      let leaving=false;
      map.stepActor=(a,{dt,travel,animate,clock})=>{
        if(!a.person.tiltChat)return false;
        if(a.person.walkOff){
          if(a.person.walkOff==='laugh')a.laughUntil=clock+1.4;
          a.person.walkOff=null;leaving=true;
        }
        if(leaving){
          const goal=a.person.historyId?218:240;
          animate(a,travel(a,goal,187,dt*24));
        }
        return true;
      };
    }
    function look(id,label,x,y,u,v,w,h){
      const o={kind:'look',mall:true,tilt:true,id,label,x,y,hitbox:{x:u,y:v,w,h}};
      map.targets.push(o);return o;
    }
    const pad=look('dance',cabinet,170,151,111,10,118,132);
    if(s.partner){
      const k=s.friend;
      pad.partner={tiltPartner:true,student:k,name:names[k],age:s.partner.visualAge,sex:k==='jarrod'?'Male':'Female',
        appearance:s.partner,line:lines[k],
        // Same answer and reaction as a classmate on the arcade floor.
        set walkOff(reply){
          finished=period(t);map.youngerJason=null;map.depart(reply);
        }};
    }
    const desk=look('counter',s.studying?'Jason · Calculus':'Change counter',55,121,8,42,83,70);
    look('tekken','Tekken',251,124,231,27,40,87);
    look('hoops','Hoop Fever',291,124,272,12,43,102);
    look('metal-slug','Metal Slug 5',351,124,326,19,51,95);
    look('change','Change machine',406,124,387,23,38,91);
    look('pinball','Orbit & Surf',469,124,431,27,77,87);
    if(s.playing||s.studying)map.youngerJason=s.studying?desk:pad;
    map.targets.push({kind:'portal',id:'exit',to:'food-plaza',dir:'down',label:'Garden Plaza',
      x:170,y:221,arrival:map.spawn,hitbox:{x:126,y:210,w:88,h:26}});
    return map;
  }
  function locals(t,local){
    const s=state(t),cast=FarmTiltStaff.locals(s,t,local);
    if(!s.chatting)return cast;
    const k=s.friend,flags={mall:true,tilt:true,tiltChat:true};
    const boy=k==='jarrod';
    cast.push({...local('school-jason','Jason',s.age,'Male','jason',{hair:3,facial:0,shirtColor:'#38678b'}),
      ...flags,student:'jason',historyId:'jason',line:'“She says I count out loud. Do I count out loud?”'},
      {...local('school-'+k,names[k],s.age-Number(!boy),boy?'Male':'Female',boy?2:k==='judy'?0:5,
        {...FarmStudents.friends[k],hat:0}),...flags,student:k,line:lines[k]});
    if(boy){
      cast[cast.length-2].line='“Bwoop. Ba-deep. That’s my left shoe. Ask him to do the right.”';
      cast[cast.length-1].line='“Ba-dermp. You’re welcome. I’m the right shoe.”';
    }
    return cast;
  }
  const meet=(p,t)=>p.tiltStaff?FarmTiltStaff.meet(p,t,state(t)):FarmStudents.meet(p);
  function talk(study){
    if(FarmLife.role==='jason'&&!FarmYears.future())return FarmPage.scene('Don’t touch your younger self',
      'Causality warning. It’s safe to watch from here. Let someone else talk to him.',[done]);
    return FarmPage.scene('Jason',FarmPage.turn('tilt-'+(study?'counter':'floor'),study?[
      '“The calculus is easy. Why is the algebra so hard?”',
      '“Damn. Forgot how to add fractions.”',
      '“If I can get it from a picture, why do I have to memorize it? Wait. Let me try something.”'
    ]:['“I always miss that one when I look down.”','“Both sides, one credit. Watch my left foot.”']),[done]);
  }
  function use(o,t){
    const s=state(t);
    if(!s.open)return windowView(t);
    if(o.id==='counter'){
      if(s.studying)return FarmPage.scene('Calculus',[
        'A pencil stops over a fraction. Jason turns the notebook sideways and starts drawing little rectangles.',
        'His Tilt apron jingles when he leans over the counter.'
      ],[['Talk to Jason',()=>talk(true),'talk'],['Get quarters',()=>FarmTiltGames.change(),'change'],done]);
      return FarmTiltGames.change();
    }
    if(o.id==='dance'&&s.playing){
      const line=s.friend?names[s.friend]+' takes the right pad. Jason taps the count on the side of the cabinet.':
        s.doubles?'Jason crosses from one pad to the other. Both hands are free.':'Jason is playing singles, hands off the bar.';
      return FarmPage.scene(cabinet,[line,'A quarter waits on the rail for the next game.'],[
        ['Talk to Jason',()=>talk(false),'talk'],
        ...(o.partner?[['Talk to '+o.partner.name,()=>FarmStudents.meet(o.partner),'partner']]:[]),
        ['Watch a song',()=>watch(s),'watch'],done]);
    }
    return FarmTiltGames.game(o.id);
  }
  // Use elapsed seconds instead of counting timer callbacks. A dropped
  // frame must not leave the dancers a beat behind the music.
  function project(root,draw){
    const screen=root.querySelector('canvas'),d=screen.getContext('2d');
    const start=performance.now();
    function frame(){
      if(!screen.isConnected||!modal.open)return;
      if(draw(d,(performance.now()-start)/1000)!==false)requestAnimationFrame(frame);
    }
    frame();
  }
  function watch(s){
    const root=FarmPage.show('Tilt',FarmPage.canvas(340,208,'The dancers through the window')+
      FarmPage.text('On the request list · Cartoon Heroes Heavy, Colors Heavy, Colors Oni'),[done]);
    project(root,FarmTiltArt.front(s));
  }
  // A miniature original instrumental for each stretch of the course.
  // One score unit is one footwork tick. No credits or high scores change.
  function cue(s){
    const m=FarmHomeMusic,track=s.scores.length-1;
    const q=m.piece(FarmTiltMotion.beats*4,15/FarmTiltMotion.bpm(s),'After closing');
    const changes=[[0,3,-2,5,0],[2,5,0,7,2],[-2,0,5,3,-2],[0,-5,-2,-3,0],[0,-5,3,-2,0]];
    for(let i=0;i<q.span;i++){
      const chord=changes[track][i>>4],count=i%16;
      if(i%4===0)m.put(q,i,-26,'knock',1.1,.46);
      if(i%8===4)m.put(q,i,3,'swish',1.3,.24);
      if(i%4===2)m.put(q,i,9,'swish',.63,.11);
      if(i%4===0||count===7||count===14)m.put(q,i,chord+(count===14?7:0),'floor',1.9,.22);
      if(i%2===0||track===4&&i>=48){
        const note=chord+[0,7,12,15,7,10,3,7][(i+(i>>1)+track)%8];
        m.put(q,i,note,track%2?'radio':'ivory',1.4,.13,i%4?.27:-.27);
      }
    }
    return q;
  }
  function windowView(t){
    const s=state(t),{show,canvas,text}=FarmPage;
    const root=show('Tilt · Closed',canvas(340,208,'Inside the glass doors at Tilt')+
      (s.after?text('Legend Road · '+(s.doubles?'Doubles':'Singles')+' · No bar')+
        '<div role="status" class="run-board"></div>':text('The arcade opens at 10 AM. The mall doors stay open.')),[done]);
    const board=root.querySelector('.run-board'),m=FarmHomeMusic;
    let active,front,score,start;
    function enter(current){
      active=current;
      front=FarmTiltArt.front(active);
      if(!board)return;
      board.innerHTML=text(active.scores.map(row=>row.grade+' · '+row.title).join('   /   '))+
        (active.failed?text('A shoe catches the edge. Course over.'):active.passed?text('Course cleared. He steps down, grinning.'):'');
      if(active.failed||active.passed)return;
      score=cue(active);
      m.play(root,score,{external:true});
      start=performance.now();
    }
    enter(s);
    project(root,d=>{
      if(!board||active.failed||active.passed){front(d,0);return false;}
      const position=m.position(root);
      const elapsed=position<0?(performance.now()-start)/1000:position*score.unit;
      if(elapsed>=score.unit*(score.span-.002)){
        const minute=2*active.scores.length-1;
        const finish=run(date(t),s.attempt,minute);
        enter({...s,...(finish.failed||finish.passed?finish:run(date(t),s.attempt,minute+1))});
        front(d,0);
      }else front(d,elapsed);
    });
    return root;
  }
  return {era,state,changed,make,locals,meet,use,windowView};
})();
