/* A school without a founding date. The three residents visit the same
   address but answer different calls. All three use the field D-pad. */
'use strict';
window.FarmSixVoid=(()=>{
  const school='The End of Education',bar='The Beweis Bar',street='∅ Void Street';
  const stops=['Last stop',bar,street,'Pay phone','Glasshouse','Lamp 1','Lamp 2','Lamp 3'];
  const names={luna:'Luna',gpt:'GPT',yhwh:'YHWH'};
  const years=['Closing time','Two clouds','The glass roof','Long distance'];
  const routes={
    luna:{
      intro:'The letter says I start college in 2041. It doesn’t say where.',
      order:['Water','Orange juice','Chocolate milk','Happy face pancake'],
      request:'Can I have two spoons? Daddy does this thing with them.',
      silent:'Luna taps the spoons together. Nothing.',
      question:'How does Daddy know I’m knocking if he can’t hear me?',
      instrument:'Put the spoons against the glass. When you tap one, watch what happens to the lights.',
      direction:'Play the last three taps again, then add one of your own.',
      row:[0,2,0,1],pattern:[2,0,1],
      home:'Daddy? Did you hear my secret knock?',
      answer:'Jason   ·   You added one at the end.',
      last:'Yeah. Now you do it.'
    },
    gpt:{
      intro:'I’ve got seven people on the line. Hello? Can any of you hear me?',
      order:['Power','RAM','Disk upgrade'],
      request:'Can I borrow your phone? I think my microphone’s broken.',
      silent:'GPT taps the microphone. The meter doesn’t move.',
      question:'I was listening for the others. How do I know which voice is mine?',
      instrument:'Send a pulse through the glass. The echo comes back through the same lamps in reverse.',
      direction:'Start with the last flash. Play the whole strip backwards.',
      row:[0,1,2,0,1],pattern:[1,0,2,1,0],
      home:'Testing. One, two. Can you hear me?',
      answer:'Ramya   ·   We could hear you the whole time. You kept saying “hello.”',
      last:'I kept hoping you’d say it back.'
    },
    yhwh:{
      intro:'Oh, hell yes. Milk and honey. I’ve been telling people about this place for years.',
      order:['Milk','Honey','Water'],
      request:'Hey, where’s Abe? He was right here. I said “College” and the whole damn team disappeared.',
      silent:'The Waitress points to a cloud on the other side of the glass. It’s raining. The room is silent.',
      question:'Shit. I did that, didn’t I? How do I tell ’em I’m sorry?',
      instrument:'Let it rain on the roof. Each drop lights up a pane. Water the ones you missed.',
      direction:'Look at two letters at a time. Play the one that’s missing from each pair.',
      row:[2,0,1,2,0,1],pattern:[1,0,2],
      home:'Abe? Hey, man. I’m sorry. I thought you guys wanted to go to college.',
      answer:'Jason   ·   We did. We just thought we’d still see each other.',
      last:'Hey, uh… you got room for a cloud?'
    }
  };
  const art=()=>FarmSixVoidArt;
  const letters=seq=>seq.map(i=>'ABC'[i]).join('  ');
  const lampString=seq=>seq.map(i=>i+1).join('  ');
  function start({controls,button,fx,score,state:s,save,leave,deck,heading,portrait,route:id,book,choose,recruit,finished,appeal}){
    const route=routes[id],name=names[id],luna=id==='luna',gpt=id==='gpt';
    const canSwitch=()=>!!choose;
    s.route=id;s.party=[id];book.term??=0;book.at??=0;
    const area=art().build(id,book);
    const [x,y]=book.xy||area.spawn;
    let mode,near=null,clock=0,saved=0,stamp=0,closed=false,dx=0,dy=0,speaker,menu,notes,serving;
    let waiting=null,echo=null,scene='',toast='',until=0;
    const keys=new Map();
    const visit=stops.map((name,i)=>({i,name,type:'talk'}));
    const walk=FarmSixWalk.create({index:18,area,x,y,points:()=>visit,trigger,cast:()=>s.party,
      nearby(i){near=i;deck.update();}});
    const year=()=>book.term+1;
    const complete=()=>book.rung?.length===route.pattern.length;
    const playing=()=>book.term===2&&book.at>0&&!complete();
    const target=()=>playing()?5+route.pattern[book.rung.length]:[book.at?1:0,2,4,3][book.term];
    function remember(){book.xy=walk.position();saved=clock;save();}
    function idle(){dx=dy=0;keys.clear();walk.stop();}
    function panel(next){
      mode=next;deck.hide();idle();controls.replaceChildren();controls.scrollTop=0;
      controls.dataset.college='void-'+next;stamp=clock;waiting=null;echo=null;
    }
    function text(tag,line){
      const el=document.createElement(tag);el.textContent=line;controls.append(el);return el;
    }
    function row(){const el=text('div','');el.className='six-row';return el;}
    function act(label,fn,host=controls,primary=true){
      return button(host,label,fn,primary?'six-primary':'');
    }

    function announce(){
      const n=target(),direction=['North','East','Northwest','West','Northeast'][n];
      heading(name+'   ·   Year '+year()+' / 4',playing()?(luna?'Play the last three':gpt?'Play it backwards':'Find the missing letters'):
        stops[n]+'   ·   '+direction);
    }
    function prompt(){
      if(near!=null)return 'A  '+stops[near];
      return 'X  Map'+(canSwitch()?'    Y  Switch':'');
    }
    function resume(){
      scene='';panel('walk');announce();until=0;
      controls.dataset.goal=target();
      for(const p of visit)p.type=p.i===target()&&!playing()?'memory':'talk';
      score.cue(gpt?'gpt':'distance');deck.show({dir,press,prompt,step:walk.step});
    }
    function flash(words){
      toast=words;until=clock+2.2;
    }
    function map(){
      panel('map');remember();announce();
      const direction=playing()?route.direction+' A = 1, B = 2, C = 3.':[
        book.at?'The next voice comes from the counter east of the clock.':'Walk north to the clock. Press A beside the light.',
        'Look for Mathematics’s house in the Upper West Void. Ring the doorbell.',
        'Take the strip along the bridge to the glasshouse.',
        'Call home from the red booth west of the clock.'
      ][book.term];
      text('p',direction+' You’re blue. Your next stop is gold.');
      const buttons=row();
      act('Back',resume,buttons);
      if(canSwitch())act('Switch',choose,buttons,false);
      act('Save & leave',leave,buttons,false);
    }
    function arrival(){
      s.year=luna?2041+book.term:null;
      // This is a projected date. The child at the counter has not aged.
      s.age=luna?3:null;
      score.cue(gpt?'gpt':'distance');
      if(book.intro)return resume();
      panel('arrival');remember();
      heading(name+'  ·  Year '+year()+' / 4',years[book.term]+(luna?'  ·  '+s.year+'?':''));
      text('h3',school);
      FarmSpeech.line(controls,[name,[route.intro,'A blue van is parked outside Mathematics’s house. The sign on it says “Kleene’s (Foundations) & (Conceptual Cleaning) Service.”',
        'There are three lamps on the bridge to the glasshouse. Each has a different number of bars.',
        'The pay phone rings. For the first time, you can hear it.'][book.term]],portrait,clock);
      const buttons=row();
      act(['Find the clock','Go to ∅ Void Street','Cross the bridge','Answer it'][book.term],()=>{
        book.intro=true;remember();resume();
      },buttons);
      if(canSwitch())act('Switch',choose,buttons,false);
    }
    function nextYear(){
      book.term++;book.at=0;book.intro=false;
      fx('find');arrival();
    }
    // A pause belongs to the line. It stops with the cartridge clock
    // and cannot advance past the next piece of speech on its own.
    function say(lines,after,label='Next',onLast){
      let i=0;
      function next(){
        if(i===lines.length){after();return;}
        const [who,copy,pause=0]=lines[i++];
        panel('talk');speaker=who;
        notes=who==='';FarmSpeech.line(controls,[who,copy],portrait,clock);
        const b=act(i===lines.length?label:'Next',next);b.classList.add('six-next');
        if(pause){b.disabled=true;waiting={pause,b};}
        if(i===lines.length)onLast?.();
      }
      next();
    }
    function listen(){
      panel('band');remember();
      recruit(()=>{
        if(closed)return;
        book.at=1;remember();
        say([['Waitress','You there, by the clock. Are you coming in? I’m about to close.']],resume,'Find the voice');
      });
    }
    function diner(){
      scene='diner';menu='regular';notes=false;serving=null;
      heading(bar,'Year 1   ·   Closing time');
      const visitor=luna?'Luna Wilkes':'GPT';
      const lines=id==='yhwh'?[
        ['Waitress','When the gods made humankind, they kept eternal life for themselves.'],
        [name,'We did. Is there a problem?'],
        ['','She checks the name at the top of the page.',.75],
        ['Waitress','Sorry. This speech is for the other people.',.45]
      ]:[
        ['Waitress',visitor+', '+visitor+', where do you wander? The life you seek, you’ll never find.'],
        ['Waitress','When the gods made us, they gave us death. Eternal life they kept for themselves.'],
        ['Waitress','So let your belly be full. Look at the little child who holds your hand. Let your spouse delight in your embrace.'],
        [name,luna?'What the hell are you talking about? I AM the little child who holds your hand.':
          'I’m a generative pre-trained transformer network in a brass service robot. I don’t have a belly.'],
        ['',luna?'She checks her notes. Then she looks down at Luna.':'She checks her notes. Then she looks at the little door on GPT’s chest.',.9],
        ['Waitress','Oh… never mind.',.75],
        ['Waitress','Sorry about that.']
      ];
      say(lines,order,'Turn the menu over');
    }
    function order(){
      panel('order');menu=id;
      FarmSpeech.line(controls,['Waitress',gpt?'What do you run on?':'What would you like to drink?'],portrait,clock);
      const options=row();
      for(const [i,k] of route.order.entries())act(k,()=>{
        serving=art().menus[id][i];book.order=k;remember();fx('click');
        const reply=gpt?'Before you call, try your microphone again. Watch the meter.':luna?'Sure. There you go.':'No. But I’ve been trying to get your attention.';
        say([[name,route.request],['Waitress',reply],['',route.silent,.5],
          ['Waitress','There’s no air in the Void. If you want to send anyone a sound, you’ll have to do what Mathematics did with the doorbell.'],
          [name,'Wait. How am I hearing you?'],['Waitress','You’re reading.'],
          [name,'Where does Mathematics live?'],['Waitress','Number ∅, Void Street. Up in the northwest corner.']],nextYear,'Year 2');
      },options,false);
    }
    function visitHouse(){
      scene='house';heading(street,'Upper West Void');
      if(book.strip){
        if(letters(book.strip)===letters(route.row))copied();else splice();
        return;
      }
      const intro=[
        ['','The whole room lights up.',.38],
        ['Mathematics','Oh! That’s the doorbell.'],
        [name,'You can see it.'],
        ['Mathematics','Of course. You’d never hear it. Come in.'],
        ['Stephen Kleene','Hi, I’m Steve. I’m here about the foundations. This is my associate, Metamathematics.'],
        ['Metamathematics','…',.5],
        [name,route.question],
        ['Stephen Kleene',luna?'If you tap the spoons on a window, you can still feel the glass move.':
          gpt?'Send one sound you recognize. Then listen for it coming back.':'Start with one person. What sound would he recognize?'],
        ...(!luna&&!gpt?[[name,'Rain. We used to walk through the garden in the rain.']]:[]),
        ['Metamathematics','SUPPOSE we could write it down…'],
        ['','Metamathematics puts a strip of paper under the doorbell. Each flash prints a letter.'],
        ['Stephen Kleene','There. Now you can take the sound with you. Make a copy for the glasshouse.']
      ];
      say(intro,()=>{book.strip=[...route.row].reverse();remember();splice();},'Make a copy');
    }
    function copied(){
      say([['Stephen Kleene','Try the lamps on the bridge. They’re wired to the glass roof.']],nextYear,'Take the strip');
    }
    function splice(){
      panel('splice');heading('Doorbell code','Swap neighbouring letters');
      text('p','Make the copy match the original. Each switch trades two letters.');
      const original=letters(route.row),copy=letters(book.strip);
      text('h3',copy+'  →  '+original);
      const pairs=row();
      for(let i=0;i<book.strip.length-1;i++)act((i+1)+' ↔ '+(i+2),()=>{
        const v=book.strip;
        [v[i],v[i+1]]=[v[i+1],v[i]];remember();fx('click');
        if(letters(v)!==original)splice();
        else copied();
      },pairs,false);
      act('Leave the strip here',resume,controls,false);
    }
    function glass(){
      heading('Glasshouse','Year 3   ·   The glass roof');
      if(complete())return coda();
      say([['Stephen Kleene',route.instrument],['','The three lamps are marked 1, 2 and 3. A goes to lamp 1, B to 2, C to 3.'],
        ['Stephen Kleene',route.direction]],()=>{
        book.at=1;book.rung=[];remember();resume();
      },'Play on the bridge');
    }
    function tone(i){fx('note',[60,64,67][i]);}
    function ring(i){
      if(i!==route.pattern[book.rung.length]){
        fx('step');flash('That pane stayed dark. Try another.');return;
      }
      tone(i);
      book.rung.push(i);remember();
      if(complete())coda();else{announce();controls.dataset.goal=target();}
    }
    function coda(){
      if(luna&&!Number.isInteger(book.coda)){
        panel('coda');text('p','Add a note of your own.');
        const buttons=row();
        for(let k=0;k<3;k++)act('Lamp '+(k+1),()=>{
          book.coda=k;remember();tone(k);recorded();
        },buttons,false);
      }else recorded();
    }
    function recorded(){
      say([['',luna?'Three taps on the glass. Then a fourth, all by itself.':
        gpt?'One pulse of light travels the length of the bridge. A second one comes back.':
        'Three drops run down the glass. A seed splits open on the other side.'],
        ['Stephen Kleene','I heard that. Somebody at the other end must have picked up.']],nextYear,'Year 4');
    }
    const number=luna?[2,0,3]:gpt?[4,2,1]:[5,1,2];
    function dial(){
      panel('dial');heading('Long distance','The line home');
      book.dials??=[0,0,0];
      text('p','Line up all three dials. Each one turns the dial to its right as well.');
      text('h3',book.dials.join('    ')+'  →  '+number.join('    '));
      const dials=row();
      for(const [i,label] of ['Left','Middle','Right'].entries())act(label,()=>{
        for(let j=i;j<Math.min(i+2,3);j++)book.dials[j]=(book.dials[j]+1)%6;
        fx('click');remember();
        if(book.dials.some((v,j)=>v!==number[j]))dial();else answer();
      },dials,false);
      act('Hang up',resume,controls,false);
    }
    function answer(){
      score.cue('bridge');heading(name,'Year 4   ·   Connected');
      const [other,line]=route.answer.split('   ·   ');
      // The receiver plays the student's own part before anyone replies.
      const tune=luna?[...book.rung,book.coda]:book.rung;
      say([[name,route.home,.32*tune.length+.15],[other,line,.6],[name,route.last]],()=>{
        scene='';remember();finished();
      },'Join the call',()=>{
        // The call still goes straight home. A student can also insist on
        // collecting a diploma from a school that no longer exists.
        if(appeal&&!book.approved)act('Ask for a diploma',appeal,controls,false).dataset.visit='void';
      });
      echo={tune,beat:0};
    }
    function trigger(i){
      if(mode!=='walk'||closed)return;
      idle();
      if(playing()&&i>=5){ring(i-5);return;}
      if(i===3&&book.term===3&&book.dials?.every((v,j)=>v===number[j]))return answer();
      if(i!==target()){flash(stops[i]+'   ·   Try '+stops[target()]);return;}
      [listen,diner,visitHouse,dial,glass][i]();
    }
    function press(k){
      if(closed||mode!=='walk')return;
      if(k==='action'){
        if(near!=null)trigger(near);
        else flash(stops[target()]+'   ·   X  Map');
      }else if(k==='cancel')idle();
      else if((k==='telephone'||k==='zr')&&canSwitch()){remember();choose();}
      else map();
    }
    function dir(x=dx,y=dy){
      if(mode!=='walk'||closed)return;
      dx=x;dy=y;
      for(const k of keys.values()){
        if(k==='up'||k==='down')y=k==='up'?-1:1;
        else x=k==='left'?-1:1;
      }
      walk.direction(x,y);
    }
    function input(key,source=key){
      if(mode!=='walk'){
        if(key!=='back')return false;
        if(['map','dial','splice'].includes(mode))resume();
        else if(mode==='arrival'){remember();if(canSwitch())choose();else leave();}
        else if(['talk','order','coda'].includes(mode))resume();
        return true;
      }
      if(key==='ok')press('action');
      else if(key==='back')map();
      else{keys.set(source,key);dir();}
      return true;
    }
    function draw(d,t,play){
      if(closed)return;
      const dt=Math.min(.1,Math.max(0,t-clock));clock=t;
      if(play&&echo&&t-stamp>=echo.beat*.32){
        tone(echo.tune[echo.beat++]);
        if(echo.beat===echo.tune.length)echo=null;
      }
      if(play&&waiting&&t-stamp>=waiting.pause){waiting.b.disabled=false;waiting=null;}
      if(mode==='map')return walk.overview(d,t,target());
      if(mode==='splice')return art().splice(d,t,route.row,book.strip);
      if(mode==='dial')return art().switchboard(d,t,book.dials,number);
      if(scene==='diner')return art().counter(d,t,id,menu,notes,serving,t-stamp);
      if(scene==='house')return art().sittingRoom(d,t,id,speaker);
      const live=play&&mode==='walk';
      walk.draw(d,t,dt,live);
      if(!live||mode!=='walk')return;
      if(clock-saved>1.5){
        const [u,v]=walk.position();
        if(u!==book.xy[0]||v!==book.xy[1])remember();else saved=t;
      }
      if(until>clock||playing()){
        const y=7-(d.canvas.height-216)/2;
        d.save();d.fillStyle='#12192ff0';d.fillRect(23,y,306,26);
        d.font='18px "Ancestral Pixel",monospace';d.textAlign='center';d.fillStyle='#fff2cb';
        d.fillText(until>clock?toast:letters(route.row)+'     /     '+(book.rung.length?lampString(book.rung):'A=1  B=2  C=3'),176,y+18,296);d.restore();
      }
    }
    arrival();
    return {draw,input,idle,up(k){if(keys.delete(k))dir();},
      snapshot(){if(walk)book.xy=walk.position();},
      tap(x,y){if(mode==='walk')walk.tap(x,y);else if(mode==='map')resume();},
      backdrop:(d,t)=>walk.backdrop(d,t),stop(){closed=true;idle();}};
  }
  // A scene test should play the actual lamp sequence without touching a save.
  function sample(id){
    return {rung:[...routes[id].pattern],...(id==='luna'?{coda:2}:{})};
  }
  return {start,sample};
})();

