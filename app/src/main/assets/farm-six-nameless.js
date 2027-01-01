/* Two Fridays meet at 5:59. Saved station numbers still address the same rooms. */
'use strict';
window.FarmSixNameless=(()=>{
  const {sin,cos,round,floor,PI}=Math;
  const names={...FarmSixGuests.names,jason:'Jason',jarrod:'Jarrod',ramya:'Ramya',mei:'Mei Mei',luna:'Luna',gpt:'GPT',yhwh:'YHWH',
    brian:'Bryan',judy:'Judy',mandi:'Mandi',kite:FarmPeople.profile('kite').first,mark:'Mark',susie:'Susie',jing:'Jing',
    dante:'Dante',stokes:'Stokes',sarah:'Sarah',molly:'Molly',cindy:'Cindy',overton:'Officer Overton',deputy:'Officer What’s-Her-Face'};
  const ink='#12122b',bronze='#915948',mint='#76dfcd',white='#fff6d7',honey='#ffc86a',dusk='#423555',copper='#ca7854';
  const stations=['Line nine','Photo booth','Exchange','The last minute','Modernity'];
  const coords=[[303,373],[100,243],[507,246],[305,167],[305,65]];
  // Two rotary dials with a single bridge over the river. Each lit room
  // opens the next span. Stone edges and handrails follow the same shape.
  const platforms=[[225,331,158,94],[41,196,121,94],[445,196,121,94],[242,123,125,91],[240,16,130,75]];
  const bridges=[
    [[86,269,29,120],[86,360,152,29]],[[370,360,152,29],[493,269,29,120]],
    [[490,152,29,68],[350,152,169,27],[89,152,29,68],[89,152,167,27]],[[290,70,30,78]]
  ];
  const within=([x,y,w,h],u,v)=>u>x+3&&u<x+w-3&&v>y+3&&v<y+h-3;
  const intro=[
    ['clock','DECEMBER 30, 2026    /    WILMINGTON'],
    ['jarrod','So anyway, it never rang.'],
    ['jason','You didn’t give it a chance.'],
    ['ramya','Does it ever occur to either of you to say hello?'],
    ['jarrod','He was in the middle of being wrong.'],
    ['luna','Mommy, count us.'],
    ['mei','Eight. Ready? Say cheese.'],
    ['ramya','Wait. There are nine people on the call.'],
    ['gpt','There’s a picture where the name goes.'],
    ['jason','That hood. Mei, that’s the guy in both of your pictures.'],
    ['mei','Look at the cable coming out of his sleeve. Follow it.']
  ];
  const clues=[
    ['Mock trial','Who wore the little clip-on tie?',['The judge','The kitchen phone','The vice principal'],1,'His mom made him take it off for picture day.'],
    ['The ticket window','Who bought the two tickets?',['Judy and Mandi','Our parents','Jarrod and me'],2,'I’d like my dollar back.'],
    ['Uncle Jarrod','How did Luna recognize Jarrod before they ever met?',['Daddy showed her pictures','He called her','They met at the mall'],0,'She called him Uncle before I did.']
  ];
  function sticker(day,seats){
    const lines=['FOR MY DAD AND HIS FRIEND. PLEASE RETURN BY '+day.toUpperCase()+'.'];
    if(seats)lines.push(day+'   ·   '+seats+' chairs');
    return lines;
  }
  function start(args){
    const {controls,button,heading,deck,fx,score,state:s,done,save,leave,drawHero,portrait,outside,root,rehearsal}=args;
    const tracks=(args.tracks||[]).filter(id=>Object.hasOwn(names,id));
    const party=[...new Set([...tracks,...Object.keys(names)])];
    const playable=id=>tracks.includes(id)&&(id!=='yhwh'||args.canYahweh?.());
    const leader=()=>playable(s.lead)?s.lead:'jason';
    let waitForAudio=0;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cinema,clue=0,cueTime=0,entranceTime=0,mode,walk,now=0,closed=false,near=null,photo=outside.print(),duet,battle,at=0;
    let dx=0,dy=0,keys=new Map(),speaker='',next,clock=0,beat,laughter=-10;
    // Small, uneven shoulder lifts under the cowl, timed to the two
    // sampled breaths. The first line can be held as long as the player likes.
    const laughPeaks={scoff:[.105],cackle:[.111,.323,.525,.687,.973]};
    let chuckleAt=-10,chucklePeaks=[];
    function chuckle(){
      const dt=now-chuckleAt;
      if(reduced||dt>1.35)return 0;
      let lift=0;
      for(const peak of chucklePeaks){
        const offset=dt-peak;
        lift+=Math.exp(-((offset/(offset<0?.057:peak>.95?.17:.094))**2));
      }
      return lift;
    }
    s.step??=0;
    const day=()=>s.duet?.day||'Wednesday';
    const routes=Array.from({length:bridges.length+1},(_,i)=>bridges.slice(0,i).flat());
    const spans=()=>routes[Math.min(s.step,bridges.length)];
    const points=()=>stations.map((name,i)=>({i,name,type:'talk'})).filter(p=>p.i<=s.step);
    const area={leader:leader(),w:608,h:454,spawn:[301,404],points:coords,draw:sky,
      walk:(x,y)=>platforms.some(b=>within(b,x,y))||spans().some(b=>within(b,x,y))};
    function idle(){dx=dy=0;keys.clear();walk?.stop();}
    function panel(kind,caption){
      deck.hide();idle();mode=kind;controls.dataset.ending=mode;controls.replaceChildren();controls.scrollTop=0;
      next=null;at=now;
      const reveal=['hood','mask','title','fight','retry'].includes(kind);
      heading(reveal?'Modernity':'The Nameless',caption==='Modernity'?'Line nine':caption||'December 30 · 5:59 PM');
    }
    function text(tag,copy,el=controls){
      const out=document.createElement(tag);out.textContent=copy;el.append(out);return out;
    }
    const act=(label,fn,main=true,el=controls)=>button(el,label,fn,main?'six-primary':'');
    function say(lines,after,kind='conversation'){
      let k=0;
      function line(){
        if(k===lines.length){speaker='';return after();}
        const [who,words,music,pause=0,action]=lines[k++];speaker=who;
        if(kind==='hood'&&Number.isInteger(action)){
          clue=action;cueTime=now;
          if(clue===1||clue===6)fx('receiver');
          if(clue===2)fx('find');
          if(clue===3)fx('scratch');
          if(clue===4||clue===5)fx('toll');
        }
        panel(kind,who==='clock'?(kind==='home'?'6:00 PM':'5:59 PM'):names[who]||who);
        if(music)score.cue(music,true);
        const box=text('div','');box.className='six-speech';FarmSpeech.portraitSide(box,who);
        if(names[who]){
          const card=text('canvas','',box);card.width=card.height=48;
          portrait(card.getContext('2d'),who,0,0,now,{look:who==='brian'?'high':'plain'});
        }
        const copy=text('div','',box);
        text('h3',names[who]||who,copy);
        FarmSixAscension.speech(text('p',words,copy));
        // A tap during a pause only brings in the line. All the actors
        // share the same scene clock, which stops when a menu is open.
        const speak=()=>{
          beat=null;box.style.visibility='';speaker=who;
          if(action==='scoff'||action==='cackle'){
            chuckleAt=now;chucklePeaks=laughPeaks[action];fx(action);
          }
          if(action==='laugh'&&now-laughter>2.35){laughter=now;fx('note',67);}
        };
        if(pause){
          speaker='';box.style.visibility='hidden';beat={until:now+pause,speak};
          if(action==='laugh'){laughter=now;fx('note',67);}
        }
        else speak();
        next=()=>beat?beat.speak():line();
        const b=act('Next',next);b.classList.add('six-next');
      }
      line();
    }
    function checkpoint(){if(walk)s.xy=walk.position();save();}
    function advance(){
      s.step++;fx('find');checkpoint();build();resume();
    }
    function build(){
      const [x,y]=s.xy||area.spawn;
      area.revision=s.step;area.leader=leader();near=null;
      walk=FarmSixWalk.create({index:50,x,y,area,points,trigger,nearby(i){near=i;deck.update();},
        cast:()=>['jarrod','luna','mei','ramya'].filter(id=>id!==area.leader).slice(0,3)});
    }
    function resume(){
      panel('walk',stations[s.step]);score.cue('archive');controls.dataset.goal=String(s.step);
      deck.show({dir,press,step:walk.step,prompt:()=>near==null?'X  Map   Y  Friends':'A  '+stations[near]});
    }
    function map(){
      panel('map',stations[s.step]);checkpoint();
      text('p',['See who’s on line nine.','Take the west bridge to Mei’s photo booth.',
        'Follow the other cable east. The exchange still has a dial tone.',
        'Go north from the exchange to the clock.','Cross the last bridge. Somebody’s waiting.'][s.step]);
      const row=text('div','');row.className='six-row';
      act('Back',resume,true,row);act('Party',people,false,row);act('Save & leave',leave,false,row);
    }
    let partyScroll=0,gearBack=null;
    function gear(id,back){
      panel('gear',names[id]);gearBack=back;
      const u=FarmSixFinal.member(id,args.wear);
      const row=text('div','');row.className='six-row';
      act('Back',back,false,row);
      text('h3',names[id]+'  ·  '+u.move,row);
      text('p',u.hp+' HP  ·  '+u.mp+' MP  ·  Strike '+u.power);
      args.equipment(id,names,()=>gear(id,back));
    }
    function outfit(){
      panel('gear','Party and gear');gearBack=retry;
      const row=text('div','');row.className='six-row';
      act('Back',retry,false,row);
      for(const id of FarmSixGuests.displayOrder(party)){
        act(names[id],()=>gear(id,outfit),!!args.wear[id],row).dataset.party=id;
      }
    }
    function profile(id){
      const recording=tracks.includes(id)?FarmSixCollege.recording(id,true):null;
      panel('sleeve',recording?'Line '+(tracks.indexOf(id)+1)+' · '+(recording.city||'The Void'):names[id]);
      const info=text('div','');info.className='six-speech';FarmSpeech.portraitSide(info,id);
      const card=text('canvas','',info);card.width=card.height=48;
      portrait(card.getContext('2d'),id,0,0,now,{look:id==='brian'?'high':'plain'});
      const copy=text('div','',info);
      text('h3',names[id],copy);
      text('p',outside.note(id)||({brian:'If you’re going over there, swing by and get me.',stokes:'I already picked teams.',dante:'I’ve got the ball.',molly:'Can I have my pen back?',sarah:'Just a second.',mandi:'I left a space for you in the picture.',cindy:'I cut yours into triangles.',overton:'Who’s watching that goat?',deputy:'I am.'})[id]||'I saved you a seat.',copy);
      const actions=text('div','');actions.className='six-row';
      act('Back',()=>people(partyScroll),false,actions);
      if(args.equipment)act('Change gear',()=>gear(id,()=>profile(id)),false,actions).dataset.changeGear='';
      if(playable(id)&&area.leader!==id)act('Lead with '+names[id],()=>{
        s.lead=id;checkpoint();build();resume();
      },true,actions).dataset.lead=id;
    }
    function people(scroll=0){
      panel('friends',party.length+' together');text('h3','Everybody’s here');
      text('p','Pick one of the eight callers to lead.');
      const row=text('div','');row.className='six-row';
      act('Back',resume,false,row);
      for(const id of FarmSixGuests.displayOrder(party)){
        const b=act(names[id],()=>{
          partyScroll=controls.scrollTop;
          profile(id);
        },playable(id),row);b.dataset.party=id;
      }
      controls.scrollTop=scroll;
    }
    function dir(x=dx,y=dy){
      if(mode!=='walk')return;
      dx=x;dy=y;
      for(const k of keys.values()){
        x+=Number(k==='right')-Number(k==='left');y+=Number(k==='down')-Number(k==='up');
      }
      walk.direction(x,y);
    }
    function press(id){
      if(mode!=='walk')return;
      if(id==='action')return near==null?map():walk.engage(near);
      if(id==='cancel')return idle();
      if(id==='telephone')return people();
      map();
    }
    function input(key,source=key){
      if(duet){if(key==='back')duet.back();return true;}
      if(battle)return battle.input(key);
      if(mode==='walk'){
        if(key==='back')map();else if(key==='ok')press('action');else{keys.set(source,key);dir();}
        return true;
      }
      if(key==='back'&&mode==='gear'){gearBack();return true;}
      if(key==='back'&&mode==='sleeve'){people(partyScroll);return true;}
      if(key==='back'&&['friends','map','quiz'].includes(mode)){resume();return true;}
      if(key==='ok'&&next){next();return true;}
      return false;
    }
    function trigger(i){
      if(mode!=='walk')return;
      checkpoint();panel('listen');
      if(i<s.step){
        if(i===1)return showPrint();
        if(i===0)return people();
        return say([[i===2?'ramya':'jarrod',i===2?'It’s '+day()+'. I wrote it down.':'It moved. Look at the second hand.']],resume);
      }
      if(i===0)return say([
        ['jarrod','Line nine. Listen.'],
        ['Line nine · Jason','Hey, dude. I was just about to call you.'],
        ['jarrod','You sent me that yesterday.'],
        ['jason','No, I didn’t.'],
        ['Line nine · Jason','What’s a good day for you?'],
        ['jarrod','Wednesday.'],
        ['Line nine · Jason','What’s a good day for you?'],
        ['luna','He told you.'],
        ['gpt','It’s only got Jason’s half of the conversation.'],
        ['mei','That’s my camera on the other end of the wire. Maybe it got the other half. Come and look.']
      ],advance);
      if(i===1)return say([
        ['mei','I took this picture on Friday. Look at the space between you.'],
        ['jason','That’s where Luna climbed in.'],
        ['mei','I know. So why’s the chair empty?'],
        ['luna','Can I pick where I sit?'],
        ['mei','Yes, baby. Show me.']
      ],showPrint);
      if(i===2)return say([
        ['ramya','It can ask you a question. It won’t wait for the answer.'],
        ['jason','I’ll ask everybody after lunch.'],
        ['jarrod','Dude.'],
        ['jason','What?'],
        ['jarrod','It’s six.'],
        ['jason','So it’s after lunch. Hand me the phone.']
      ],connect);
      if(i===3)return say([
        ['gpt','The clock’s going again. All nine lines lit up at once.'],
        ['jarrod','One of those is us. The others all said “maybe next time.”'],
        ['jason','How do you tell?'],
        ['jarrod','What did we go to court over?']
      ],()=>quiz(0));
      reveal();
    }
    function drawPrint(d,x,y,w,h){
      d.canvas.sixLocalOnly=true;
      d.drawImage(photo,x,y,w,h);
    }
    function showPrint(){
      outside.photo(image=>{
        photo=image;
        if(s.step!==1)return resume();
        say([['luna','Right there.'],['mei','Okay. Now who’s going to sit next to you?'],
          ['luna','Ask them.'],['jason','I think that phone over there works.']],advance);
      },resume);
    }
    function connect(){
      duet=FarmSixDuet.start({root,button,rehearsal,state:s,save:checkpoint,
        done(){duet=null;say([['jason',day()+'.'],['jarrod','Did he pick a day for you?'],
          ['jason','No. I had to wait for an answer.'],
          ...(s.duet?.seats?[
            ['luna','How many chairs?'],
            ['jason',s.duet.seats+'.'],
            ['luna','I’ll get mine.']]:[]),
          ['luna','Look. The clock.']],advance);},
        cancel(){duet=null;resume();},leave});
    }
    function quiz(k){
      const [title,q,choices,right,answer]=clues[k];
      panel('quiz',title+'   ·   '+(k+1)+' / 3');text('p',q);
      choices.forEach((v,i)=>act(v,()=>{
        if(i!==right){
          fx('scratch');return say([['Line nine · Jason','Maybe next time.'],['jarrod',['It had a cord, dude.','Dude, who else would’ve paid to see that?','We’d never even had a phone call.'][k]]],()=>quiz(k));
        }
        fx('note',[52,55,59][k]);say([['jason',answer]],()=>k<2?quiz(k+1):advance());
      },false));
    }
    function reveal(){
      cinema=FarmSixAscension.stage(args.d,drawHero,tracks);
      score.cue('ben');clue=0;
      say([
        ['Line nine · Jason','Sorry, dude. Can we do it next week?'],
        ['jason','I didn’t say that.'],
        ['jarrod','I know. You say “Hey, man” when you’re about to cancel.'],
        ['Line nine · Jason','Hey, man.','',.58],
        ['jarrod','Unplug it.'],
        ['mei','I did.','',.4],
        ['luna','Daddy, why’s your mouth still talking in there?'],
        ['Modernity','Because he’s busy. You wanted to play with him. Now he can do both.','',.45,-1],
        ['jason','Lulu. Come sit up here with me.'],
        ['Line nine · Jason','Lulu. Come sit up here with me.','',.48],
        ['luna','There’s no lap.'],
        ['ramya','Jarrod, leave it running. Every time it uses his voice, it sends a copy somewhere.'],
        ['jarrod','Where?'],
        ['ramya','Look at the return address.','',0,1],
        ['jason','ben-giver@yahoo. You’re telling me the end of the world still uses Yahoo?'],
        ['jason','Can you pull up a picture? Try Ben. I can’t make out the rest.'],
        ['gpt','Closest match. Itamar Ben-Gvir.','',.4,2],
        ['jason','Ben Gvir?'],
        ['jarrod','Dude, you’d see the glasses. They’d be sticking out of the hood.'],
        ['ramya','Bunny, what did you actually search for?'],
        ['jason','Ben.*'],
        ['ramya','That’ll get you Ben-Gvir. It’ll also get you Benjamin.'],
        ['jarrod','Ben & Jerry’s.'],
        ['jason','Okay, I’m taking suggestions.','',.36],
        ['mei','Go back to the address. Read the whole thing.','',0,3],
        ['jarrod','Ben. Giver. At Yahoo.'],
        ['mei','I took one picture. He gave us two Fridays.'],
        ['jason','Wait. YHWH, how do you say “he gave” in Hebrew?'],
        ['yhwh','נתן. Natan.','',.35,4],
        ['jason','Nun, tav, nun. N, T, N. Now stick the Yahoo on the end.'],
        ['jarrod','Netan… yahu.','silence',.42,5],
        ['ramya','Benjamin. We had the wrong Ben.'],
        ['mei','Why did the music stop?'],
        ['gpt','He picked up.','',.75,6],
        ['Modernity','I can hear you, gentlemen.'],
        ['jarrod','Modernity? Dude, I thought we killed you at the mall.'],
        ['Modernity','You killed Jeffrey Epstein.'],
        ['jason','His badge said Modernity.'],
        ['Modernity','It’s a title.','',.5],
        ['jarrod','Oh. Shit. Whose shift is it?'],
        ['jason','Netanyahu? Didn’t they vote you out?'],
        ['Modernity','Ha.','',.38,'scoff'],
        ['Modernity','Ha ha ha ha ha!','',.42,'cackle'],
        ['Modernity','Oh, you poor, ignorant child. You still think voting matters?','',.6],
        ['jarrod','Give me my friend back.'],
        ['Modernity','Of course. Which year would you like him from?','',.5],
        ['jarrod','Dude.','',.52],
        ['jason','Yeah?'],
        ['jarrod','What year is it?'],
        ['jason','I have no fucking idea.'],
        ['jarrod','That one.','',.42]
      ],()=>{
        panel('mask','The other Friday');
        waitForAudio=entranceTime=0;score.cue('wing',true);
        const skip=act('Skip entrance',title);
        skip.dataset.skipEntrance='';
      },'hood');
    }
    function title(){
      if(mode!=='mask')return;
      score.hold?.('wing',false);
      panel('title','The other Friday');fx('impact');
      text('h3','BENJAMIN NETANYAHU');
      text('blockquote','“I can give you every afternoon you ever spent together.”');
      next=launch;
      act('We’re already using this one.',launch);
    }
    function retry(){
      panel('retry','The other Friday');
      text('p','Jarrod   ·   Brace when you see the big one coming. Then hit him back.');
      const row=text('div','');row.className='six-row';
      act('Try again',launch,true,row);
      if(args.equipment)act('Change gear',outfit,false,row);
      act('Save & leave',leave,false,row);
    }
    function launch(){startFight();}
    function startFight(file){
      cinema?.stop();cinema=null;
      panel('fight','The other Friday');
      if(file?.stage==='won')score.cue('silence');
      else if(file)score.cue('wing',false,file.music);
      else score.cue('wing');
      // A chosen walking lead takes the first turn, without moving or
      // replacing any of the eight callers in the save.
      const order=playable(s.lead)?[s.lead,...party.filter(id=>id!==s.lead)]:party;
      battle=FarmSixFinal.start({...args,party:order,preview:rehearsal?s.preview:null,
        playback:rehearsal&&s.playback===true,resume:file,
        checkpoint:rehearsal?null:boundary=>{s.finale=boundary;checkpoint();},
        win(){
          battle=null;delete s.finale;s.step=5;checkpoint();finish();
        },
        lose(){
          battle=null;delete s.finale;score.cue('lost');retry();
        }});
    }
    function finish(){
      say([
        ['clock','DECEMBER 30, 2026   /   6:00 PM','silence'],
        ['jason','Hey, man.'],
        ['jarrod','Oh, shit. Here it comes.'],
        ['jason','Can I come over tomorrow?'],
        ['jarrod','You’re still here.'],
        ['mei','Bunny. He’s sitting right next to you.'],
        ['luna','Daddy. You can hang up now.'],
        ['ramya','I heard that chair squeak once. Mei, how many pictures did you get?'],
        ['mei','Wait. Look at the picture.'],
        ['jarrod','There she is. Right between us.','home',.55],
        ['jason','I used to ride my bike over here and leave it in the yard.'],
        ['jarrod','Right in the middle of the driveway.'],
        ['jason','Yeah. I’d stay till your mom said I had to go home.'],
        ['jarrod','She was trying to get the car out.'],
        ['jason','You know what I miss?'],
        ['jason','Having to go home in the middle of a game.'],
        ['jarrod','How come?'],
        ['jason','Because I knew I’d be back tomorrow. I didn’t even have to ask.'],
        ['jason','I’d like to have that again.','',.45],
        ['ramya','Well, YHWH, you’re sort of in charge of these things. What do you think about all that?'],
        ['yhwh','What?','',1.25],
        ['ramya','What?'],
        ['yhwh','I wasn’t listening. Can you say that again?','',.35],
        ['ramya','Oh, YHWH.','',.85,'laugh'],
        ['jarrod','This is probably a stupid question. Are we still on for '+day()+'?'],
        ['jason','Yeah.'],
        ['jarrod','Okay.'],
        ['jason','You don’t have to wait till then, you know.'],
        ['jarrod','I wasn’t going to.'],
        ['luna','Daddy. You have to write it on the sticker.'],
        ['jason','What do I write?'],
        ['luna','Where to bring you back.']
      ],()=>{
        panel('return',day()+' · The other Friday');
        for(const line of sticker(day(),s.duet?.seats))text('p',line);
        act('Put the sticker on',()=>{stop();done();});
      },'home');
    }
    function stop(){closed=true;cinema?.stop();idle();duet?.stop();battle?.stop();deck.hide();delete controls.dataset.ending;delete controls.dataset.goal;}
    function draw(d,t,playing){
      if(closed)return;
      const dt=Math.max(0,Math.min(mode==='mask' ? .25 : .1,t-now));now=t;
      if(beat&&playing&&now>=beat.until)beat.speak();
      if(battle)return battle.draw(d,t,playing);
      if(mode==='map')return walk.overview(d,t,s.step);
      if(cinema){
        if(mode==='mask'){
          const live=playing&&!document.hidden;
          score.hold?.('wing',!live);
          if(live){
            // Let the decoder open the recording before the first beat.
            // A missing or stalled file can never trap the player here.
            const pos=reduced?null:score.elapsed?.('wing');
            if(pos===0&&entranceTime===0&&waitForAudio<1.65)waitForAudio+=dt;
            else{
              const nextTime=entranceTime+dt;
              entranceTime=pos!=null&&Math.abs(pos-nextTime)<.65?
                Math.max(entranceTime,nextTime-.15*dt,Math.min(nextTime+.25,pos)):nextTime;
            }
            if(entranceTime>=(reduced ? .65 : 9.11))title();
          }
        }
        cinema.overture(d,t,mode,entranceTime,clue,now-cueTime,chuckle());
        return;
      }
      if(mode==='home'||mode==='return')return tableau(d,t);
      walk.draw(d,t,dt,playing&&mode==='walk',speaker);
      if(playing&&mode==='walk'&&t-clock>2){clock=t;checkpoint();}
    }
    function tableau(d,t){
      const {r,e,line}=FarmPlacesArt.kit(d.canvas);
      const pad=(d.canvas.height-216)/2,left=d.canvas.sixLeft||0;
      d.save();d.imageSmoothingEnabled=false;
      r(-left,-pad,d.canvas.width,d.canvas.height,ink);
      {
        // Back in Wilmington. The frame holds the player's print.
        r(-left,-pad,d.canvas.width,89+pad,'#322841');
        for(let x=-left;x<352+left;x+=19)r(x,-pad,1,89+pad,'#3e2e47');
        r(-left,86,d.canvas.width,8,bronze);r(-left,86,d.canvas.width,2,'#c68059');
        r(-left,94,d.canvas.width,d.canvas.height/2+24,'#392c41');
        for(let y=94;y<230+pad;y+=9)r(-left,y,d.canvas.width,1,'#4e3540');
        for(const x of [24,262]){
          r(x,17,66,61,bronze);r(x+3,20,60,55,honey);
          r(x+5,22,56,51,'#263159');
          for(let i=0;i<24;i++)r(x+6+i*17%54,24+floor((i*i*23+t*7)%43),1,2,white);
          r(x+5,64,56,9,'#566790');
          for(let j=0;j<6;j++){
            const h=8+(j*17+x)%10;
            r(x+5+j*9,73-h,9,h,ink);r(x+7+j*9,77-h,2,2,honey);
          }
          r(x+31,21,4,53,bronze);r(x+5,45,56,3,bronze);
          r(x-4,76,74,4,'#bc7957');r(x-4,76,74,1,honey);
        }
        const lights=[mint,'#fa8b76',honey,'#8bbdff'];
        for(let k=0;k<=Math.ceil(pad/60);k++){
          for(let x=-left;x<352+left;x+=5){
            const y=round(3-60*k-11*cos(x*PI/88));
            line(x,y,x+5,round(3-60*k-11*cos((x+5)*PI/88)),ink);
            if((x+left)%15)continue;
            const lamp=lights[((x+left)/15+k)%4];
            e(x,y+3,4,4,lamp+'30');r(x-1,y+2,3,4,lamp);r(x,y+2,1,2,white);
          }
        }
        r(24,156,304,56,'#8e4c4e');r(26,158,300,52,'#c3805e');r(29,160,294,48,'#6c404d');
        for(let i=0;i<24;i++)for(const k of [0,1]){
          r(21+i*13,154+k*58,2,3,honey);e(38+i*12,164+k*39,2,1,'#b97059');
        }
        r(112,5,128,91,bronze);r(115,8,122,85,white);
        if(photo?.width)drawPrint(d,120,12,112,74);
        else{r(120,12,112,74,dusk);drawHero(d,'luna',176,65,t,{pose:'win'});}
        // Keep all the faces in the frame, even in the 216px landscape
        // view. Extra space on a phone lets the back row spread out.
        const columns=pad>=64?10:Math.min(13,Math.max(12,Math.ceil(party.length/3))),rows=Math.ceil(party.length/columns);
        const spacing=Math.min(49,floor((75+pad)/Math.max(1,rows-1)));
        const step=Math.floor(336/columns);
        party.forEach((id,i)=>{
          const row=floor(i/columns),width=Math.min(columns,party.length-row*columns);
          const x=round(176+(i%columns-(width-1)/2)*step+(row%2?2:-2));
          const y=132+row*spacing;
          const age=t-laughter-((7*i)%11)*.029;
          const laugh=age>=0&&age<2.35,hop=laugh?round(Math.abs(sin(age*12))*4*(1-age/2.35)):0;
          drawHero(d,id,x,y-hop,t,{pose:laugh?'talk':speaker===id?'talk':'idle',face:'down',look:id==='brian'?'high':'plain'});
          if(laugh&&sin(age*12)>.05){
            // A pair of small, hand-drawn laughter ticks at each shoulder.
            for(const side of [-1,1]){
              const u=x+side*10,v=y-hop-24;
              line(u,v,u+3*side,v-2,honey);line(u,v+3,u+4*side,v+3,white);
            }
          }
        });
      }
      d.restore();
    }
    function sky(d,t){
      const {r,e,line}=FarmPlacesArt.kit(d.canvas);
      r(0,0,608,454,ink);
      for(let i=0;i<175;i++){
        const x=(i*239)%608,y=(i*163)%454;
        r(x,y,1,1,sin(i+t*1.4)>.6?honey:'#494470');
      }
      for(let j=0;j<2;j++){
        const cx=j?506:102;
        for(const [radius,color] of [[117,'#21203e'],[112,ink],[102,'#242343'],[99,ink],[44,'#22233e']])e(cx,246,radius,radius,color);
        for(let i=0;i<8;i++){
          const a=i*PI/4+(j?-1:1)*t/30;
          e(cx+77*cos(a),246+77*sin(a),13,13,'#242140');
        }
      }
      for(const [x,y,w,h] of [...spans(),...platforms]){
        r(x-3,y-3,w+6,h+11,'#261b34');r(x-2,y-2,w+4,h+4,copper);
        r(x,y,w,h,'#5c3c4a');r(x+2,y+2,w-4,h-4,dusk);
        for(let v=5;v<h-4;v+=10)for(let u=5;u<w-4;u+=20){
          r(x+u,y+v,Math.min(18,w-u-4),Math.min(8,h-v-4),(u+v)%30?'#584057':'#523952');
        }
        for(let u=4;u<w;u+=14)r(x+u,y+h-1,3,2,honey);
      }
      d.save();d.font='11px "Ancestral Pixel",monospace';d.textAlign='center';
      for(const [i,[x,y]] of coords.entries()){
        if(i>s.step)continue;
        const color=i===s.step?honey:mint;
        if(i===4)FarmSixVisitor.early(d,x,y,.88,true,reduced?0:t);
        else if(i===3){
          e(x,y-19,16,16,bronze);e(x,y-19,14,14,white);
          line(x,y-19,x,y-30,ink,1);line(x,y-19,x+5,y-12,ink,2);
        }else if(i===1){
          r(x-22,y-33,44,29,white);r(x-20,y-31,40,25,ink);
          if(photo?.width)drawPrint(d,x-20,y-31,40,25);
          else{e(x,y-19,9,9,'#518195');e(x,y-19,6,6,ink);e(x+2,y-21,2,2,white);}
        }else if(i===2){
          r(x-10,y-34,20,31,'#872b40');r(x-8,y-32,16,14,ink);
          for(let j=0;j<9;j++)r(x-5+4*(j%3),y-15+floor(j/3)*4,3,2,color);
          r(x-6,y-28,12,3,mint);r(x-6,y-27,3,4,mint);r(x+3,y-27,3,4,mint);
        }else{
          r(x-15,y-27,30,24,ink);r(x-13,y-25,26,20,copper);
          e(x,y-15,8,8,ink);e(x,y-15,4,4,honey);
          const lift=round(2*sin(13*t));
          r(x-16,y-33+lift,32,4,mint);
          for(const v of [-16,8])r(x+v,y-30+lift,8,5,mint);
        }
        r(x-40,y-51,80,14,ink);d.fillStyle=color;d.fillText(stations[i],x,y-41,76);
        if(i===s.step)e(x,y+7+2*sin(t*3),3,2,honey);
      }
      d.restore();
    }
    build();
    if(s.step===5)finish();
    else if(s.step===2&&rehearsal&&!s.xy){
      walk.stop();s.xy=[506,261];build();connect();
    }else if(s.step===4&&rehearsal&&!s.xy)s.direct?launch():reveal();
    else if(!rehearsal&&s.step===4&&FarmSixFinal.valid(s.finale))startFight(s.finale);
    else if(!s.intro&&s.step===0){
      score.cue('hall');say(intro,()=>{s.intro=true;checkpoint();resume();});
    }else resume();
    return {draw,input,idle,stop,tap(x,y){if(mode==='walk')walk.tap(x,y);else if(battle)battle.tap(x,y);else if(next)next();},
      snapshot(){
        if(walk)s.xy=walk.position();
        if(battle&&!rehearsal)s.finale=battle.snapshot();
      },
      up(source){if(keys.delete(source))dir();}};
  }
  return {start,sticker};
})();

