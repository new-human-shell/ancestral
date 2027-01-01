/* A walk around a campus from a page in Faces. Keep the current day and
   the public map's return address separate from the Space Time bookmark.
   The actual academic dates live in FarmPeople, not the player's save. */
'use strict';
window.FarmAlumni=(()=>{
  const schools={
    ilam:{key:'kite',name:'University of Canterbury',place:'Ilam · Christchurch',
      stops:['Puaka–James Hight','Engineering Core','Ernest Rutherford','Stream recording','Ilam radio'],
      local:['Anika','Listen when you walk over the bridge.','What am I listening for?','The railing. It keeps ringing after you stop.']},
    gw:{key:'abbey',name:'George Washington University',place:'Foggy Bottom · Washington, DC',
      stops:['Dining hall','Studio','Practice hall','University Yard','Campus radio'],
      local:['Dee','Do you know how to get a whole room to stop talking?','How?','Stand on one foot. They all want to see if you’ll fall over.']},
    miami:{key:'cynthia-clegg',name:'University of Miami',place:'Coral Gables · Florida',
      stops:['Dining hall','Newsroom','Press','Notes from Lake Osceola','Student radio'],
      local:['Jo','If you’re going by the newsroom, tell them the paper’s late.','How late?','It’s tomorrow.']},
    sonoma:{key:'eileen',name:'Sonoma State University',place:'Rohnert Park · California',
      stops:['Dining hall','Art studio','Workshop','Sketchbook','Student radio'],
      local:['Luis','I’ve been trying to draw a bird for half an hour.','Keeps flying away?','No. It keeps looking at me.']},
    hopkins:{key:'jim',name:'Johns Hopkins University',place:'Baltimore · Maryland',
      stops:['Campus café','Library','Science hall','Courtyard','Campus radio'],
      local:['Mara','I’m headed to the library.','Mind if I walk with you?','Sure. It’s right across the courtyard.']}
  };
  const destinations=Object.fromEntries(Object.entries(schools).map(([code,s])=>[s.key,'alumni-'+code]));
  const has=id=>Object.values(destinations).includes(id);
  const canVisit=key=>Object.hasOwn(destinations,key)&&FarmGame.isOpen()&&FarmSpaceTime.allowed();
  function visit(key){
    if(!canVisit(key))return false;
    const prev=FarmDay.position();
    if(!has(prev.map)){
      const {scene,map,house,x,y,face,label}=prev;
      FarmLife.set('campusReturn',{scene,map,house,x,y,face,label,townId:FarmTowns.key});
    }
    FarmFollow.end();
    if(FarmTowns.guiding)FarmTowns.guide('');
    FarmGame.visitPlace(destinations[key]);
    return true;
  }
  function back(){
    const p=FarmLife.get('campusReturn');
    // A postcard can also take you here, without a departure point.
    if(!p||!['inside','outside'].includes(p.scene)||typeof p.map!=='string'||has(p.map)||
      !Number.isFinite(p.x)||!Number.isFinite(p.y)||!FarmGame.standWhere(p))FarmGame.lane();
  }
  const ink='#232039',navy='#284263',sea='#36828c',cream='#ffefc5',gold='#ffc666',clay='#a95239';
  function make(id,t){
    const code=id.slice(7),school=schools[code],island=code==='ilam';
    const field=FarmSixCollegeArt.build(code,school.key,t.year);
    const {w,h,points,blocks,bounds:{left,top,bottom,right}}=field;
    const [bx,by]=points[0];
    const foliage=FarmFieldArt.trip(id,w,h,blocks);
    const targets=[];
    function add(key,label,x,y,width,height){
      targets.push({kind:'look',id:key,label,x,y,alumni:id,hitbox:{x:x-width/2,y:y-height,w:width,h:height+6}});
    }
    add('return','Return to '+(FarmLife.get('campusReturn')?.label||'Homestead Lane'),64,h-17,104,25);
    add('board','Campus directory',bx,by,48,42);
    for(const [i,label] of school.stops.entries())add(['lunch','west','east','listen','radio'][i],label,...points[i+1],i<3?96:48,i<3?74:45);
    if(island)add('bridge','Cross the footbridge',374,218,36,19);
    return {name:school.name,w,h,bounds:{x:left,y:top,w:right-left+1,h:bottom-top+1},
      spots:{},seats:[],blocks,targets,spawn:{x:bx+47,y:by+18},paint(d,p,tick){
        field.draw(d,tick,null);foliage(d);
        const {box,r,line,e,f,sign,text}=FarmPlacesArt.kit(d.canvas);
        box(25,h-26,78,22,navy,ink,cream);text(67,h-19,'RETURN',cream);
        f([[31,h-15],[38,h-20],[38,h-10]],gold);
        box(bx-19,by-37,39,27,clay,ink,cream);
        for(const k of [-13,12])r(bx+k,by-10,3,9,ink);
        for(let i=0;i<3;i++){
          const x=bx-15+11*i;
          r(x,by-33,9,17,i===1?gold:cream);
          for(let j=0;j<4;j++)r(x+2,by-30+3*j,5-j%2,1,sea);
        }
        if(island){
          for(let i=0;i<9;i++)r(359,206+3*i,32,2,'#b99878');
          for(const x of [352,393])box(x,204,5,31,navy,ink,cream);
          const spring=t.month>=8&&t.month<=10;
          if(spring)for(let i=0;i<30;i++)r((i*27+tick*5)%w,103+i*8+Math.sin(i+tick)*6,2,2,'#ffe5ea');
          for(let i=0;i<11;i++)r((i*13+tick*12)%139,211+i%3*5,6,1,'#b6e6e3');
        }else if(code==='sonoma'){
          for(let i=0;i<3;i++){
            const x=24+i*25,y=234+i%2*16;
            line(x-10,y,x,y-37,ink,2);line(x+10,y,x,y-37,ink,2);
            box(x-10,y-31,22,20,cream,clay,gold);e(x+1,y-21,6,6,[sea,clay,navy][i]);
          }
        }else if(code==='miami'){
          for(const x of [33,377]){
            line(x,256,x+6,212,clay,5);
            for(let i=-2;i<=2;i++){
              const u=x+6+14*i,v=190+i*i*8;
              f([[x+6,211],[u,v],[u+5,v+11],[u+4,v+18],[x+6,216]],'#286943');
              line(x+6,211,u,v,'#7eae4d',2);
            }
          }
        }else{
          for(const x of [33,376]){
            r(x,200,3,56,ink);r(x-7,196,17,6,navy);r(x-5,185,13,12,gold);r(x-7,181,17,5,ink);
            f([[x-7,181],[x+1,172],[x+10,181]],navy);
          }
          sign(205,246,code==='hopkins'?'CAMPUS WALK':'UNIVERSITY YARD',navy);
        }
        if(t.night)r(0,0,w,h,'#18144348');
      }};
  }
  const kiteLines=[
    ['I’ve been taking the long way to Engineering.','Did you get lost?','Once. Now I do it on purpose. That path goes over the stream.'],
    ['Could you walk across the bridge for me?','What are you looking at?','The water. When your foot comes down there’s a little ripple under the railing.'],
    ['I spend half my time in Engineering and half of it over at Rutherford.','Do they make you take that much physics?','No. Theoretical physics was what I wanted to do in the first place.'],
    ['Can you take the other end of this tape?','How far do I walk?','To the end of the bridge. I want to know how long it is. I know how long it sounds.']
  ];
  function locals(id,t,local){
    const code=id.slice(7),school=schools[code],p=FarmPeople.profile(school.key);
    const m=t.minutes??720,n=FarmDogs.day(t);
    if(m<420||m>=1260)return [];
    const [name,...lines]=school.local;
    const person=local(id+'-local',name,20,code==='sonoma'?'Male':'Female',3,{hat:0,glasses:0,facial:0,shirtColor:sea});
    const list=[{...person,line:lines,alumni:id,studentSeat:{x:127,y:161,path:[{x:127,y:161},{x:195,y:161}]}}];
    // No guessed enrollment years for Eileen or Cindy. Abbey's school
    // record identifies a graduation year but not her full enrollment.
    let guest,line;
    if(code==='ilam'&&FarmPeople.student(school.key,n)){
      const age=FarmPeople.age(school.key,n);
      guest=local(school.key,p.first,age,'Female','kite',FarmPeople.appearance(school.key,n));
      const term=Math.floor(n/10000)-p.study.start-Number(t.month+1<p.study.termMonth);
      line=kiteLines[term]||kiteLines[0];
    }else if(code==='gw'&&Math.floor(n/10000)===p.education[0][1]&&t.month<=4){
      const age=p.education[0][1]-p.possibleYears[0]-1;
      guest=local(school.key,p.first,age,'Female',1,{...FarmSixGuests.look('abbey').appearance,visualAge:age});
      line=['I think I can still make it across the whole room in a handstand.','Still?','I used to do it all the time. Could you move that chair?'];
    }
    if(guest)list.push({...guest,alumni:id,cardKey:school.key,historyId:school.key,line,
      studentSeat:{x:code==='ilam'?372:281,y:171,path:[{x:code==='ilam'?372:281,y:171},{x:320,y:171}]}});
    return list;
  }
  const leave=['Walk on',()=>closeModal(),'leave'];
  function meet(p,t){
    const [line,question,answer]=p.line;
    const show=(s,actions)=>FarmPage.show(p.name,'<div class="life-speaker">'+avatar(p,'life-portrait')+
      FarmPage.text('“'+s+'”')+'</div>',[...actions,leave],'talk');
    return show(line,[[question,()=>show(answer,[]),'answer'],
      p.cardKey&&!FarmLife.visiting&&['Exchange cards',()=>FarmCards.exchange(p,p.alumni,t),'cards']]);
  }
  function play(root,notes,voice='bell'){
    const m=FarmHomeMusic,s=m.piece(notes.length+2,.19,'Campus radio');
    notes.forEach((note,i)=>{if(note!==null)m.put(s,i,note,voice,2,.46);});
    m.play(root,s,{external:true});
  }
  function bridge(offset=0){
    const quiet=offset===2;
    const body=FarmPage.canvas(200,95,'Two rhythms and the vibration they make together')+
      FarmPage.text(quiet?'The model goes quiet. Both feet still hit the deck, half a beat apart.':
        'Two people cross a model bridge. How far behind the first walker should the second start to keep the deck still?');
    const root=FarmPage.show('The footbridge',body,[
      ['Start together',()=>bridge(0),'same'],['A quarter beat later',()=>bridge(1),'quarter'],
      ['Half a beat later',()=>bridge(2),'half'],leave]);
    const {r,box,line}=FarmPlacesArt.kit(root.querySelector('canvas'));
    box(0,0,200,95,navy,ink,sea);r(0,76,200,19,sea);
    for(const x of [12,181])box(x,49,7,40,cream,ink,gold);
    for(let x=15;x<185;x++){
      const a=x*Math.PI/25,b=a+offset*Math.PI/2;
      const y=55+Math.round(6*(Math.sin(a)+Math.sin(b)));
      r(x,y,2,3,cream);r(x,14+Math.round(7*Math.sin(a)),2,2,gold);r(x,33+Math.round(7*Math.sin(b)),2,2,'#a0e4da');
    }
    line(0,75,199,75,'#88c1d8');
    play(root,offset===0?[0,null,null,null,0]:offset===1?[0,4,null,null,0,4]:[0,null,4,null,0,null,4],'knock');
    if(quiet)FarmPage.set('bridge-beat',true);
    return root;
  }
  const scenes={
    ilam:[
      ['A library book lies open to a page about waves. Whoever was reading it used their lunch receipt as a bookmark.','Read the receipt','One cheese scone. On the back, in pencil, “Try half a beat.”'],
      ['Two little wind-up figures are standing on a bridge in the lab.','Wind them up',bridge],
      ['A physics student is drawing two waves, one on top of the other.','Why draw two?','“So I can add them. If one goes up just as far as the other goes down, they cancel.”'],
      ['Someone left a recorder by the path over the stream.','Press play','Footsteps, a splash and a hollow little note that dies away.']
    ],
    gw:[
      ['A student is saving a seat with a gym bag.','Is this taken?','“Just the sandwich. Here, I’ll move my stuff.”'],
      ['A strip of tape runs the length of the studio floor.','Follow it','You look down to check your footing and step off the tape.'],
      ['There’s a second strip of tape in here. A voice from the door says, “Pick a spot on the far wall.”','Try again','You keep your eyes on a thumbtack in the wall. You make it to the end.'],
      ['Someone left a pair of shoes under the bench.','Look closer','A student is doing a handstand on the grass. There’s a whole row of shoes.']
    ],
    miami:[
      ['A newspaper protects the table from a spilled cup of coffee.','Lift the cup','The stain has made a perfect circle around a typo.'],
      ['“Read this out loud. The the lake is closed for swimming.”','Read it slowly','You say “the” twice. The editor circles the second one.'],
      ['The printer offers you a warm copy.','Read the headline','THE LAKE IS CLOSED FOR SWIMMING.'],
      ['Somebody is keeping a tally of what they see by the lake.','Add one','One more white bird. Somebody’s used the margin for its footprints.']
    ],
    hopkins:[
      ['The café is quiet.','Look around','A few people are reading over their coffee.'],
      ['The library doors are open.','Look at the directory','Reading rooms and collections are listed inside.'],
      ['A notice board stands outside the science hall.','Read it','A campus seminar is listed. No date survives in this album.'],
      ['There is a bench in the courtyard.','Sit for a moment','Leaves move over the brick in the wind.']
    ],
    sonoma:[
      ['A napkin by your plate has a drawing of the table on it.','Unfold it','The table has a drawing of the napkin on it.'],
      ['A student is drawing without looking at the paper.','What are you drawing?','“Your hand. Hold it there a second.”'],
      ['There’s a long sheet of paper taped to the wall. Everybody who comes in adds something.','Draw a door','Someone on the other side draws a hand turning the knob.'],
      ['A sketchbook lies open on the bench.','Turn the page','Twenty-seven tiny sketches of the same bird. In the last one it’s looking straight at you.']
    ]
  };
  function use(o,t){
    if(o.id==='return')return back();
    const code=o.alumni.slice(7),school=schools[code],p=FarmPeople.profile(school.key);
    const scene=(s,actions=[])=>FarmPage.scene(o.label,s,[...actions,leave]);
    if(o.id==='board'){
      let note='The two buildings across the lawn are open. The radio is by the path.';
      if(code==='ilam'){
        const s=p.study;
        note=FarmPeople.student(school.key,t)?
          p.first+' studies civil engineering here. Look for her near Rutherford between seven in the morning and nine at night.':
          p.first+'’s civil engineering years are February '+s.start+' through January '+s.end+'.';
      }
      if(code==='hopkins')note='Johns Hopkins was listed in Jim’s profile. His role and dates are unknown. This is an undated, stylized campus visit, not a reconstruction of his student years.';
      if(code==='gw')note='Abbey’s class graduated in '+p.education[0][1]+'. The practice hall is between the studio and the dining hall.';
      return scene([school.name+' · '+school.place,note],[['Return to where I was',back,'return']]);
    }
    if(o.id==='radio'){
      const fixed=code==='ilam'&&FarmPage.get('bridge-beat');
      const root=scene(fixed?'A note from Engineering. “We moved the second walker half a beat. Thanks for coming by.”':
        '“You’re listening to campus radio. We recorded this just outside.”');
      play(root,{ilam:[2,2,9,5,2,9],miami:[7,4,0,4,5,7],sonoma:[0,7,9,12,4],hopkins:[0,7,9,12,4],gw:[9,7,4,7,5,4]}[code],'guitar');
      return root;
    }
    if(o.id==='bridge')return scene('The metal rail hums under your hand. On the far bank, the engineering lab has a little model of this crossing.',[
      ['Tap the railing',()=>play(scene('The last note hangs in the air.'),[2,2,9,5,2,9]),'tap']]);
    const [line,ask,answer]=scenes[code][['lunch','west','east','listen'].indexOf(o.id)];
    return scene(line,[[ask,()=>typeof answer==='function'?answer():scene(answer),'more']]);
  }
  return {has,canVisit,visit,make,locals,meet,use};
})();
