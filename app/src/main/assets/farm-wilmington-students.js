/* A visit to school borrows its cast from that school year. The walks and
   conversations stay on this campus, outside the visitor's family save. */
'use strict';
window.FarmStudents=(()=>{
  const friends={
    brian:{
      hair:5,hairColor:'#c4a56c',skin:'#efb790',eyes:'#4e7880',eyeShape:8,expression:1,
      shirt:8,shirtColor:'#297678',pantsColor:'#354a6a',shoes:1,shoeColor:'#f6edd5'
    },
    jarrod:{
      hair:1,hairColor:'#b54c24',glasses:0,skin:'#f3bd9e',eyes:'#49726c',shirtColor:'#303443',pantsColor:'#405776'
    },
    judy:{
      stature:'short',faceShape:1,skin:'#f1bd9b',hair:9,hairColor:'#77432f',eyes:'#76939c',
      eyeShape:8,noseShape:1,brows:2,expression:1,shirt:0,shirtColor:'#267d82',pants:2,
      shoeColor:'#f4edde',pendant:'chai'
    },
    mandi:{
      faceShape:5,skin:'#f7d2ba',hair:8,hairColor:'#e3c17e',eyes:'#52856e',
      eyeShape:2,noseShape:2,brows:6,expression:2,shirt:0,shirtColor:'#34303d',pants:5,pantsColor:'#415774',
      shoeColor:'#262336',detail:2
    }
  };
  const fixed=(x,y)=>({x,y,fixed:true});
  const pace=(x,y,u,v)=>({x,y,path:[{x,y},{x:u,y:v}]});
  function locals(id,t,local){
    const {open,grade,year}=FarmSchoolDays.at(id,t);
    if(!open)return [];
    const list=[],high=id==='hoggard',little=id==='winter-park';
    function add(key,name,age,sex,preset,look,studentSeat,line){
      const p=local('school-'+key,name,age,sex,preset,{hat:0,shoes:1,...look});
      Object.assign(p,{student:key,studentSeat,wilmSchools:true,line});
      list.push(p);
      return p;
    }
    const first=little?5:high?14:11;
    add('mia','Mia',first+1,'Female',3,{shirtColor:'#c35a54'},pace(204,126,244,126),
      little?'“If you put all your crayons in rainbow order, where does the brown one go?”':
        '“We got out early. We’re going to stand right here and see how long it takes anybody to notice.”');
    add('sam','Sam',first+1,'Male',6,{shirt:8,hair:6},pace(222,138,262,138),
      little?'“I can go all the way across the monkey bars. I can’t get down yet.”':
        '“Quiz? She said we were having a short discussion. Oh, man.”');
    add('lee','Lee',first+2,'Male',8,{shirt:7},pace(372,129,419,129),
      little?'“We found a frog. You have to come very quietly.”':
        '“There’s a bird in the gym. Everybody except the bird is trying to get it out.”');
    add('anna','Anna',first+2,'Female',12,{shirt:2},pace(389,140,436,140),
      little?'“I’m the line leader. Is everybody here?”':'“I like the part of band practice when everybody tunes up.”');
    add('jo','Jo',first,'Female',5,{shirtColor:'#cb7c33'},pace(203,244,274,244),
      little?'“I got to feed the fish today!”':'“You know what’s good on a cafeteria roll? Another cafeteria roll.”');
    add('cam','Cam',first,'Male',9,{shirtColor:'#478b8a'},pace(229,259,300,259),
      little?'“We’re making a town out of blocks. So far the whole thing is bridges.”':'“My locker’s on the other end. Race you.”');
    if(high){
      add('beth','Beth',17,'Female',0,{shirt:5},pace(114,179,151,179),
        '“We’ve got exactly one song left before the bell.”');
      add('rob','Rob',16,'Male',1,{shirt:2},pace(114,223,144,223),
        '“I’ve got a license. My sister’s got the car.”');
      add('dee','Dee',17,'Female',3,{shirt:7},pace(114,267,151,267),
        '“Three of us have been trying to remember the name of the song. You know the one. Da da DAA.”');
      add('ditch','Senior',17,'Male',7,{shirt:7,shirtColor:'#485765'},fixed(559,192),
        'He glances over his shoulder. “Did the bell ring already?”');
    }
    function addJudy(seat){
      const judy=add('judy','Judy',FarmPeople.age('judy',t),'Female',0,friends.judy,seat,
        '“I run with Nero after school. He wins every time, unless there’s a squirrel.”');
      judy.cardKey='judy';
      list.push({id:'past:school-nero',student:'nero',name:'Nero',wilmSchools:true,
        pet:{species:'dog',breed:'scruffy-black'},studentSeat:fixed(seat.x+18,seat.y+7)});
    }
    // Judy's senior year is one year after Jason and Bryan graduate.
    if(grade===null){
      if(high&&year===2005)addJudy(pace(375,227,375,180));
      return list;
    }
    // January 14 falls in the second half of the academic year.
    const age=FarmSchoolDays.jasonAge(t);
    const jason=add('jason','Jason',age,'Male','jason',{
      hair:age<11?1:3,facial:0,glasses:0,shirtColor:age<11?'#2b8580':'#38678b'
    },fixed(262,170),grade<3?'“I can count forever. I just have to stop for lunch.”':
      grade<6?'“How far do you think you could fold a piece of paper if the paper was really big?”':
      grade<9?'“Jarrod says he called me. I dialed all seven numbers. We’re going to court.”':
      '“If you figure out a different way to do it and you get the same answer, why is it wrong?”');
    jason.historyId='jason';
    if(grade<6)return list;
    const bryan=add('brian','Bryan',FarmPeople.age('brian',t),'Male',0,{...friends.brian,hair:high?21:5,facial:high?1:0,shirtColor:high?'#8ebce7':'#297678'},
      fixed(244,170),high?'“We’re going over to Jarrod’s to finish that game. You coming?”':
        '“Sup, dudes. Have you seen what Jarrod wrote on the back of his binder?”');
    bryan.cardKey='brian';
    add('jarrod','Jarrod',FarmPeople.age('jarrod',t),'Male',2,friends.jarrod,grade<10?fixed(280,170):fixed(238,199),grade<9?
      '“I picked up the phone to call Jason and there he was. It never even rang.”':
      '“If you see Jason, tell him I thought it over and he’s still wrong.”');
    if(grade<10)return list;
    // A different walk home in different semesters. Both classmates are
    // still here when one is walking with Jason.
    jason.companion=grade===10||grade===11&&t.month>=7?'judy':'mandi';
    const judyFirst=jason.companion==='judy';
    addJudy(judyFirst?fixed(280,170):fixed(375,227));
    add('mandi','Mandi',age-1,'Female',5,friends.mandi,judyFirst?fixed(375,227):fixed(280,170),
    '“Nirvana. Want the other earphone? Hang on, you have to hear the beginning.”');
    return list;
  }

  function meet(actor){
    const p=actor.person||actor,bye=['See you around',closeModal,'bye'];
    if(p.student==='nero')return FarmPage.scene('Nero','Judy’s scruffy black dog leans his whole weight against your shin.',[
      ['Scratch behind his ears',()=>FarmPage.scene('Nero','He tips his head sideways until you find exactly the right spot.',[bye]),'pet'],bye]);
    const dialog=(line,choices=[bye])=>FarmPage.show(p.name,
      '<div class="life-speaker">'+avatar(p,'life-portrait')+FarmPage.text(line)+'</div>',choices);
    // Jason can join in with Jarrod but still can't address his younger self.
    if(p.student==='jarrod'&&FarmLife.role==='jason'&&!FarmYears.future()){
      const tilt=p.tilt||p.tiltPartner;
      const [a,b,c]=FarmPage.turn(tilt?'jarrod-steps':'jarrod-hall',tilt?[
        ['Great jorb with the feets there, Jarrod.', 'We’re taking it on the road.', 'The road ain’t got no arrows.'],
        ['I think you missed one.', 'Shoe was on lunch.', 'Oh, sorbry. My regards to the shoe.'],
        ['What’s my score?', 'The machine wants you to come in and talk to somebody.', 'Again?']
      ]:[
        ['Joorrrb?', 'Shh. Indoor jorb.', '…jorb.'],
        ['Whose binder is this?', 'It says right there. Property of the state.', 'Oh good. That’s us.'],
        ['Is it Wednesday yet?', 'Only from the elbows down.', 'G’Wednesday to your pants, then.']
      ]);
      return FarmPage.show('Jarrod',FarmPage.say('jason',a)+
        '<div class="life-speaker">'+avatar(p,'life-portrait')+'<div><b>Jarrod</b>'+FarmPage.text(b)+'</div></div>'+
        FarmPage.say('jason',c),[bye]);
    }
    if(['judy','mandi'].includes(p.student)&&FarmLife.role==='jason'&&!FarmYears.future()){
      const answer=yes=>{
        p.walkOff=yes?'laugh':'quiet';
        closeModal();
        FarmGame.note(p.name+(yes?' laughs. “Yeah, right.”':' · “Oh.”'),4);
      };
      return dialog('“Wait a second. You look really familiar. Are you famous?”',[
        ['Yes',()=>answer(true),'yes'],['No',()=>answer(false),'no']]);
    }
    if(p.student==='mandi')return dialog(p.line,[
      ['What’s a good movie?',()=>dialog('“Seven. Or Requiem for a Dream. Maybe don’t watch them both on the same night.”'),'movies'],bye]);
    if(p.student==='brian')return dialog(p.line,[
      [p.appearance.facial?'What time?':'What’s it say?',()=>dialog(p.appearance.facial?
        '“Right after school. I’m going straight over.”':'“‘If found, please return this binder to somebody who cares.’ They gave it back to him.”'),'band'],bye]);
    if(p.student==='judy')return dialog(p.line,[
      ['What’s that necklace?',()=>dialog('“Chai. It’s Hebrew. It means life.”'),'chai'],bye]);
    return dialog(p.line);
  }

  // The friends share a few stretches of the walk, then split up.
  // Other students use the ordinary two-stop paths from their seats.
  const circuit=[[324,170],[344,209],[284,214],[242,203],[262,170]];
  function tick(actors,area,time,dt,clock,player,travel,animate,pathTo){
    if(!FarmSchoolDays.ids.includes(area))return;
    const find=key=>actors.find(a=>a.person.student===key);
    function walk(a,x,y,speed=18){
      if(!a)return;
      const dest=a.detour?.[0]||{x,y};
      const step=travel(a,dest.x,dest.y,speed*dt,true);
      animate(a,step);
      if(a.detour?.length&&Math.hypot(dest.x-a.x,dest.y-a.y)<1)a.detour.shift();
      if(!step&&Math.hypot(x-a.x,y-a.y)>4&&clock>=(a.retryAt||0)){
        a.detour=pathTo?.({x,y},null,a);
        a.retryAt=clock+1;
      }
    }
    const senior=find('ditch');
    if(senior){
      if(Math.hypot(player.x-senior.x,player.y-senior.y)<62&&!senior.leaving)senior.leaving=clock;
      const elapsed=clock-senior.leaving;
      if(elapsed>=14)senior.leaving=0;
      if(!senior.leaving)walk(senior,559,192);
      else if(elapsed<4||elapsed>=10)walk(senior,559,253);
      else walk(senior,509,253);
    }
    const jason=find('jason'),judy=find('judy');
    if(!jason){
      if(judy){
        if(judy.person.walkOff==='laugh')judy.laughUntil=clock+1.7;
        delete judy.person.walkOff;
        walk(find('nero'),judy.x+18,judy.y+7,38);
      }
      return;
    }
    jason.bell??=clock;
    const stage=Math.floor((clock-jason.bell)/4)%circuit.length;
    const mandi=find('mandi'),jarrod=find('jarrod');
    const leaving=judy?.person.walkOff?judy:mandi?.person.walkOff?mandi:null;
    if(leaving){
      if(leaving.person.walkOff==='laugh')leaving.laughUntil=clock+1.7;
      delete leaving.person.walkOff;
      jason.departure={girl:leaving,start:clock,x:player.x<310?370:244,y:player.y<183?225:154};
      jason.detour=leaving.detour=null;
    }
    const trip=jason.departure;
    if(trip&&clock-trip.start>=10)jason.departure=null;
    const pair=jason.departure?.girl||(stage<3&&jason.person.companion?find(jason.person.companion):null);
    if(jason.departure)walk(jason,trip.x,clock-trip.start<5?trip.y:370-trip.y,17);
    else walk(jason,...circuit[stage]);
    if(!pair)walk(find('brian'),jason.x-18,jason.y,24);
    else walk(find('brian'),stage%2?222:246,stage%2?220:176);
    if(jarrod){
      if(!pair)walk(jarrod,jason.x+18,jason.y,24);
      else walk(jarrod,stage%2?222:246,stage%2?202:158);
    }
    for(const girl of [judy,mandi]){
      if(!girl)continue;
      if(girl===pair)walk(girl,jason.x+18,jason.y,34);
      else walk(girl,stage%2?382:364,girl===judy?232:190);
      girl.linked=girl===pair&&girl.person.student===jason.person.companion&&
        Math.abs(girl.x-jason.x-18)<2&&Math.abs(girl.y-jason.y)<2;
    }
    if(judy)walk(find('nero'),judy.x+18,judy.y+7,38);
  }
  function pendant({rect:r},face,x,y){
    if(face==='up')return;
    const u=x+(face==='left'?-3:face==='right'?3:0);
    if(face==='down')for(const k of [-1,1])r(u+2*k,y-16,1,2,'#c8af85');
    r(u-1,y-14,3,3,'#214835');r(u,y-14,1,2,'#87e1ac');r(u-1,y-13,1,1,'#45a972');
  }
  function detail({rect:r,ellipse:e},a,x,y,clock){
    const key=a.person.student;
    if(key==='ditch'&&!a.leaving&&!a.walking){
      const rise=clock%5;
      if(rise<1.4){
        e(x+7+rise*4,y-18-rise*7,2,1,'#e8eeefab');
        e(x+9+rise*5,y-20-rise*8,3,2,'#edf2eb87');
      }
    }
    if(key==='mandi'){
      pendant({rect:r},a.face,x,y);
      const hand=a.face==='left'||a.face==='right'?-1:5;
      r(x+hand-1,y-12,3,1,'#9dd0d4');r(x+hand-1,y-10,3,1,'#f7b458');r(x+hand-1,y-11,3,1,'#703650');
    }
    if(a.linked){
      if(key==='mandi'){
        // One earphone each. The wire hangs slack between them.
        for(let i=0;i<=10;i++)r(x-14+i,y-20+Math.round(6*Math.sin(i*Math.PI/10)),1,2,'#262039');
        for(const u of [x-14,x-4])r(u,y-21,2,2,'#f6dfc1');
      }else{
        // Both short sleeves meet the forearms, even on a side-facing step.
        const h=y-10+(a.walking?Math.round(Math.sin(clock*5)):0);
        for(const side of [-1,1]){
          const elbow=x-9+side*5;
          r(elbow-1,h-4,3,4,side<0?'#365781':'#215e66');
          r(elbow-1,h-1,3,2,'#975949');
          r(elbow-1-side*2,h,3,2,'#e8aa82');
        }
        r(x-11,h+1,5,2,'#874838');r(x-10,h+1,3,1,'#ffd19b');
      }
    }
    if(clock<a.laughUntil){
      const b=y-29-Math.round(2*Math.abs(Math.sin(clock*10)));
      for(const u of [x-7,x+5]){r(u,b-2,2,2,'#ffed91');r(u+1,b,2,1,'#ffed91');}
    }
  }
  return {locals,meet,tick,detail,friends,pendant};
})();
