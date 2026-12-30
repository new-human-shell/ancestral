/* Four independent calendars. Walking, conversations, club equipment and
   the band all read the same current errand, including after a reload. */
'use strict';
window.FarmSixCollege=(()=>{
  const campuses={
    boone:{index:9,city:'Boone',school:'Appalachian State University',cue:'oak',
      food:'Trivette Hall',location:'West campus, past Duck Pond.',
      stops:['Trivette Hall','Walker Hall','Garwood Hall','Duck Pond','East radio'],patrol:18},
    river:{index:10,city:'Wilmington',school:'Cape Fear Community College',cue:'tape',
      food:'Front Street Café',location:'By the river, on Front Street.',
      stops:['Café','Cape Fear CC','Riverwalk','East radio','Pier radio'],patrol:23},
    elac:{index:11,city:'Los Angeles',school:'East Los Angeles College',cue:'table',
      food:'Cafeteria 101',location:'F5 Student Center, off the main quad.',
      stops:['F5 cafeteria','Art museum','Bailey','West radio','East radio'],patrol:13},
    ucsb:{index:12,city:'Santa Barbara',school:'UC Santa Barbara',cue:'bridge',
      food:'De La Guerra Dining Commons',location:'East of the lagoon, near Campus Point.',
      stops:['De La Guerra','Storke Tower','Library','Lagoon','West radio'],patrol:14},
    waterloo:{index:13,city:'Waterloo',school:'University of Waterloo',cue:'years',
      food:'Brubakers Food Court',location:'Student Life Centre, inside Ring Road by the creek.',
      stops:['Student Life','Math & CS','Davis Centre','Creek','Ring Road'],patrol:19}
  };
  // Every route records one track. Year boundaries are the times the two
  // musicians come back through town to pick up the next piece of tape.
  const food={orders:[[1,'meal']],reply:'Kit   ·   Thanks. Got a pencil? The tape’s come loose.'};
  const routes={
    jason:{name:'Jason',start:2005,track:'Guitar',terms:[
      {campus:'boone',...food},
      {campus:'boone',ask:'Kit   ·   Hear the ducks? They’re in time. Get a little of that on tape.',
        orders:[[4,'sample','Quack','Splash','112121'],[3,'mix',5]],
        reply:'Jason   ·   That last one’s me stepping in the pond.'},
      {campus:'boone',ask:'Sol   ·   There’s a guitar coming through the radio. Can you find out where it’s coming from?',
        orders:[[5,'mix',11],[2,'sample','Low','High','12212']],
        reply:'Jason   ·   That’s my guitar. Jarrod’s playing it.'},
      {campus:'boone',ask:'Kit   ·   He left you eight bars. Take the recorder to Walker. The dean’s got the key.',
        orders:[[2,'guard',20],[5,'sample','E','G','1211221']],
        reply:'Jason   ·   Leave the count-in. I want him to hear me.'}
    ]},
    jarrod:{name:'Jarrod',start:2005,track:'Drums',terms:[
      {campus:'river',...food},
      {campus:'river',ask:'Sol   ·   That boat’s got a better kick drum than I do. Take the mic down to the river.',
        orders:[[3,'sample','Horn','Wake','122121'],[5,'mix',7],[2,'guard',25]],
        reply:'Jarrod   ·   You’ll give it to Jason? He’s up in Boone.'}
    ]},
    mei:{name:'Mei',start:2013,track:'Bells',terms:[
      {campus:'elac',...food},
      {campus:'elac',ask:'Mei   ·   I’m transferring. Can I take the tape?\nKit   ·   Sure. Make a copy at the museum first.',
        orders:[[2,'mix',13],[5,'sample','Left','Right','212211'],[3,'guard',24]],
        reply:'Sol   ·   We’ll see you in Santa Barbara.'},
      {campus:'ucsb',...food,reply:'Mei   ·   You drove all the way up here for toast?'},
      {campus:'ucsb',ask:'Kit   ·   No. Listen to those bells. There’s a recording of them in the library.',
        orders:[[3,'guard',13],[4,'mix',14],[2,'sample','Ding','Dong','1221122']],
        reply:'Mei   ·   Play that with the guitar. Right there.'}
    ]},
    ramya:{name:'Ramya',start:2019,track:'Bass',terms:[
      {campus:'waterloo',...food},
      {campus:'waterloo',ask:'Ramya   ·   Something’s hissing on the tape.\nSol   ·   That’s a goose. Try the other side of the creek.',
        orders:[[4,'sample','Hiss','Honk','211221'],[2,'mix',6]],
        reply:'Ramya   ·   It followed me.'},
      {campus:'waterloo',ask:'Kit   ·   Someone’s playing the bass part on Ring Road. Can you get a clean signal?',
        orders:[[5,'mix',9],[3,'sample','A','C','1121122']],
        reply:'Ramya   ·   Wait. I know this song.'},
      {campus:'waterloo',ask:'Ramya   ·   It’s missing the last two notes.\nKit   ·   The lab’s got a bass. Ask for the key at Davis.',
        orders:[[3,'guard',19],[2,'mix',15],[5,'sample','D','E','2112121']],
        reply:'Ramya   ·   Try it now. From the top.'}
    ]}
  };
  const ids=Object.keys(routes);
  const taps=[3,6,12,8]; // which of the four adjacent studio channels each switch flips
  function start({controls,button,fx,score,state:s,save,fight,change,done,leave,deck,heading}){
    let walk,area,active,book,route,term,campus,all,walkers,mode,closed=false;
    let dx=0,dy=0,keys=new Map(),clock=0,quietUntil=0,bandUntil=0,saveAt=0,toast='',until=0;
    s.books??={};s.gone??=[];s.tracks??=[];
    const task=()=>term.orders[book.at-1];
    const goal=()=>task()?.[0]??0;
    const target=()=>all[goal()].name;
    const points=()=>all.filter(p=>p.i!==6||!book.cleared);
    const schoolYear=()=>s.year+'–'+String(s.year+1).slice(-2);
    function remember(){
      book.xy=walk.position();saveAt=clock;save();
    }
    function idle(){
      keys.clear();dx=dy=0;walk?.stop();
    }
    function reset(next){
      mode=next;deck.hide();idle();controls.replaceChildren();controls.scrollTop=0;
      controls.dataset.college=next;
    }
    function text(tag,copy){
      const n=document.createElement(tag);n.textContent=copy;controls.append(n);return n;
    }
    function row(){const n=text('div','');n.className='six-row';return n;}
    function action(label,fn,host=controls,main=false){
      return button(host,label,fn,main?'six-primary':'');
    }
    function flash(copy){
      toast=copy;until=clock+2.3;deck.update();
    }
    function status(){
      heading(route.name+' · '+campus.city,s.year+'   ›   '+target());
    }
    // Let the pickup finish even if the player reads the line quickly.
    function campusMusic(){
      if(clock>=bandUntil){bandUntil=0;score.cue(campus.cue);}
    }
    function resume(){
      if(closed)return;
      reset('walk');status();
      controls.dataset.goal=goal();
      for(const p of all)if(p.type!=='enemy')p.type=p.i===goal()?'memory':'talk';
      campusMusic();deck.show({dir,press,prompt,step:walk.step});
    }
    function description(){
      if(!book.at)return 'Two guys are playing your song downtown.';
      if(!task())return term.orders[0][1]==='meal'?'Bring lunch to Sol and Kit.':'Take the tape to Sol and Kit.';
      const [i,k,n]=task();
      if(k==='meal')return campus.food+' · '+campus.location;
      if(k==='guard')return 'Get past the '+FarmSixBattle.name(n)+' at '+all[i].name+'.';
      return (k==='mix'?'Connect the tape deck at ':'Record the sound at ')+all[i].name+'.';
    }
    function menu(){
      reset('map');remember();status();
      text('p',description()+'  Blue is you. Gold is your stop. Red is staff.');
      const buttons=row();action('Back',resume,buttons,true);action('Switch',choose,buttons);
      action('Controls',()=>{
        reset('help');
        text('p','Walk with the pad or tap the ground. A interacts. B stops. X shows the campus. Y switches people. Each keeps their own place and year.');
        action('Back',resume,controls,true);
      },buttons);
      action('Save & leave',()=>{remember();closed=true;leave();},buttons);
    }
    function prompt(){
      if(active!=null)return 'A  '+all[active].name;
      return 'X  Map      Y  Switch';
    }
    function press(id){
      if(closed||mode!=='walk')return;
      if(id==='action'){
        if(active!==null)trigger(active);else flash(target()+'   ·   X  Map');
      }else if(id==='telephone'||id==='zr')choose();
      else if(id==='cancel')idle();
      else menu();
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
        if(key==='back'&&['map','help','sample','mix','meal','duo','arrival','challenge'].includes(mode)){
          resume();return true;
        }
        return false;
      }
      if(key==='ok')press('action');
      else if(key==='back')menu();
      else{keys.set(source,key);dir();}
      return true;
    }
    function load(id){
      s.route=id;s.party=[id];route=routes[id];
      book=s.books[id]??={term:0,at:0};
      s.year=route.start+book.term;s.age=18+book.term;term=route.terms[book.term];
      campus=campuses[term.campus];
      const base=FarmSixCollegeArt.build(term.campus,id);
      area={...base,draw:(d,t)=>base.draw(d,t,mode==='duo',walkers)};
      const [bx]=base.points[0];
      walkers=[0,1].map(i=>{
        const left=i?bx+56:(term.campus==='river'?73:22),right=i?base.w-20:bx-42;
        return {key:term.campus+'.'+i,cart:i===0,x:i?right:left,y:area.h-(i?40:29),left,right,face:i?'left':'right'};
      }).filter(p=>!s.gone.includes(p.key));
      all=['Sol & Kit',...campus.stops].map((name,i)=>({i,name,type:'talk'}));
      const encounter=campus.patrol;
      all.push({i:6,type:'enemy',encounter,name:FarmSixBattle.name(encounter),
        lane:{left:term.campus==='waterloo'?114:term.campus==='river'?73:35,
          right:area.w-42,y:term.campus==='river'?156:169,speed:17}});
      active=null;until=0;quietUntil=clock+1.6;
      const [x,y]=book.xy||area.spawn;
      walk=FarmSixWalk.create({index:campus.index,area,x,y,points,trigger,cast:()=>s.party,
        nearby(i){active=i;deck.update();}});
      status();remember();
    }
    function choose(){
      reset('choose');remember();
      heading('The band',s.tracks.length+'/4 tracks');
      text('p',s.tracks.length?'Who’s next?':'Who goes first?');
      const picks=row();picks.style.display='grid';picks.style.gridTemplateColumns='repeat(2, minmax(0, 1fr))';
      const lineup=[s.route,...ids.filter(id=>id!==s.route)].filter(id=>!s.tracks.includes(id));
      for(const [i,id] of lineup.entries()){
        const r=routes[id],n=s.books[id]?.term||0,c=campuses[r.terms[n].campus];
        const pick=action(r.name+'  ·  '+(r.start+n)+'\n'+c.city,()=>{
          if(id!==s.route)load(id);
          if(book.intro)resume();else arrival();
        },picks,!i);
        pick.style.whiteSpace='pre-line';
      }
    }
    function arrival(){
      reset('arrival');book.intro=true;remember();campusMusic();
      heading(route.name+' · '+s.age,schoolYear()+'   /   Year '+(book.term+1));
      text('h3',campus.school);
      if(!book.term)text('p',({
        jason:'I was just holding his hand. Where’d everybody go?',
        jarrod:'Mom? I can taste my coffee again.',
        ramya:'There’s snow in my shoes. I was inside.',
        mei:'I know this place. I used to go here.'
      })[s.route]);
      else text('p',term.campus==='ucsb'&&book.term===2?'Transfer accepted. Two more years.':'Sol and Kit are back in town.');
      const buttons=row();action('Downtown',resume,buttons,true);action('Switch',choose,buttons);
    }
    function visit(){
      reset('duo');remember();score.cue('silence');
      if(clock>=bandUntil){fx('band');bandUntil=clock+3.2;}
      heading(campus.city,schoolYear());
      if(!book.at){
        function ask(){
          if(term.orders[0][1]==='meal'){
            reset('duo');text('p','Sol   ·   Four fried chickens and a Coke.');
            text('p','Kit   ·   And white toast. Plain.');
            action('Where?',()=>{
              reset('duo');text('h3',campus.food);text('p',campus.location);
              action('Go get lunch',advance,controls,true);
            },controls,true);
          }else{
            for(const line of term.ask.split('\n'))text('p',line);
            action('Take the recorder',advance,controls,true);
          }
        }
        if(!book.term){
          text('p','Sol   ·   We’re getting the band back together.');
          action('What does that mean?',()=>{
            reset('duo');text('p','Kit   ·   You’ll understand in time.');
            action('What do you need me to do?',ask,controls,true);
          },controls,true);
        }else ask();
      }else if(task()){
        text('p',task()[1]==='meal'?'Sol   ·   Four fried chickens, a Coke and some plain white toast.':description());
        action('Back',resume,controls,true);
      }else{
        text('p',term.reply);
        action(book.term+1===route.terms.length?'Finish the track':s.route==='mei'&&book.term===1?'Transfer to UCSB':'Next year',finishYear,controls,true);
      }
    }
    function finishYear(){
      const id=s.route;
      if(book.term+1<route.terms.length){
        s.books[id]={term:book.term+1,at:0};
        load(id);arrival();return;
      }
      if(!s.tracks.includes(id))s.tracks.push(id);
      reset('graduation');remember();fx('find');score.cue('victory',true);
      heading(route.name+' · '+(s.year+1),s.tracks.length+'/4 tracks');
      text('h3',id==='jarrod'?'Associate’s degree':'Bachelor’s degree');
      text('p',campus.school+'   ·   '+route.track+' recorded.');
      if(s.tracks.length===4)action('Play it together',()=>{closed=true;done();},controls,true);
      else action('Find the others',choose,controls,true);
    }
    function advance(){
      book.at++;book.food=0;book.sample='';book.mix=0;
      remember();fx('find');resume();flash(target());
    }
    function meal(wrong=false){
      reset('meal');
      heading(campus.food,route.name+'   ·   '+s.year);
      if(book.food===2){
        text('p','Matt   ·   The toast’s on top.');
        action('Take the order',advance,controls,true);
      }else{
        const toast=book.food===1;
        text('p',toast?'Matt   ·   Anything else?':'Aretha   ·   What can I get you?');
        const items=toast?['Butter on wheat','White toast, plain']:['Four fried chickens and a Coke','Four pieces and a Coke'];
        if(wrong)text('p',toast?'Kit said plain.':'He said four chickens. Whole ones.');
        items.forEach((label,n)=>action(label,()=>{
          if(n!==book.food){meal(true);return;}
          book.food=n+1;fx('click');remember();meal();
        }));
      }
    }
    function mix(){
      reset('mix');
      const target=task()[2],show=n=>taps.map((_,k)=>n&(1<<k)?'●':'○').join('   ');
      heading(all[goal()].name,'Patch bay');
      text('p','Match the lights. Each switch flips the channels on its label.');
      const lamps=text('h3',show(book.mix)+'   →   '+show(target));
      lamps.setAttribute('aria-label','Current lights, then target');
      const buttons=row();
      taps.forEach((mask,i)=>action(['1 + 2','2 + 3','3 + 4','4'][i],()=>{
        book.mix^=mask;remember();fx('click');
        if(book.mix===target)advance();else mix();
      },buttons));
      action('Unplug',resume);
    }
    function sample(retry=false){
      reset('sample');
      const [,,a,b,pattern]=task(),tape=book.sample||'';
      const instrument={jason:'jam-guitar',jarrod:'jam-kit',mei:'note',ramya:'jam-tom'}[s.route];
      const pitch={A:45,C:48,D:50,E:52,G:55};
      score.cue('silence');
      const note=n=>n==='1'?a:b;
      heading(all[goal()].name,'Take '+(book.takes||1)+'  ·  '+tape.length+'/'+pattern.length);
      text('p',retry?'Missed one. Try the whole bar again.':'Play the bar back in order.');
      text('h3',[...pattern].map(note).join('  '));
      const buttons=row();
      for(const n of ['1','2'])action(note(n),()=>{
        if(pattern[tape.length]!==n){
          book.takes=(book.takes||1)+1;book.sample='';fx('step');remember();sample(true);return;
        }
        book.sample=tape+n;
        const key=pitch[note(n)]??(s.route==='jarrod'?Number(n)-1:n==='1'?64:69);
        fx(instrument,key);
        if(book.sample===pattern)advance();else{remember();sample();}
      },buttons);
      action('Stop',resume,buttons);
    }
    function battle(n,patrol=false){
      reset('battle');remember();
      fight(n,()=>{
        if(closed)return;
        active=null;quietUntil=clock+2;
        if(patrol){book.cleared=true;walk.refresh();remember();resume();}
        else advance();
      });
    }
    function trigger(i){
      if(mode!=='walk'||closed)return;
      idle();
      if(i===6){battle(all[i].encounter,true);return;}
      if(i===0){visit();return;}
      if(i!==goal()){flash(all[i].name+'   ·   Try '+target());return;}
      const [,kind,n]=task();
      if(kind==='meal')meal();
      if(kind==='mix')mix();
      if(kind==='sample')sample();
      if(kind==='guard'){
        reset('challenge');remember();heading(all[i].name,schoolYear());
        text('p',FarmSixBattle.name(n)+'   ·   You need a pass to use the studio.');
        const buttons=row();
        action('Challenge',()=>battle(n),buttons,true);action('Leave',resume,buttons);
      }
    }
    function downtown(dt){
      const [x,y]=walk.position();
      for(const person of walkers){
        person.x+=dt*(person.face==='right'?1:-1)*(person.cart?6:9);
        if(person.x>=person.right)person.face='left';
        if(person.x<=person.left)person.face='right';
        if(person.retreat){
          if(Math.hypot(x-person.retreat[0],y-person.retreat[1])<40)continue;
          person.retreat=null;
        }
        if(clock<quietUntil||Math.hypot(x-person.x,y-person.y)>14)continue;
        reset('change');remember();
        change(person.key,gone=>{
          if(closed)return;
          if(gone){
            s.gone.push(person.key);walkers=walkers.filter(p=>p!==person);
          }else{
            person.retreat=[x,y];
            const left=x>(person.left+person.right)/2;
            person.x=left?person.left:person.right;person.face=left?'right':'left';
          }
          quietUntil=clock+3;remember();resume();
        });
        break;
      }
    }
    function draw(d,t,play){
      if(closed)return;
      const dt=Math.min(.1,Math.max(0,t-clock));clock=t;
      if(bandUntil&&(mode==='walk'||mode==='arrival'))campusMusic();
      if(mode==='map'){walk.overview(d,t,goal());return;}
      if(mode==='meal'){FarmSixCollegeArt.counter(d,t,campus.food,book.food>0,book.food===2);return;}
      if(mode==='mix'||mode==='sample'){
        FarmSixCollegeArt.recorder(d,t,mode,task(),book.mix,book.sample);return;
      }
      const live=play&&mode==='walk';
      walk.draw(d,t,dt,live);
      if(!live||mode!=='walk')return;
      downtown(dt);
      if(mode!=='walk')return;
      if(t-saveAt>1.4){
        const [x,y]=walk.position();
        if(x!==book.xy[0]||y!==book.xy[1])remember();else saveAt=t;
      }
      if(until>t){
        const y=8-(d.canvas.height-216)/2;
        d.save();d.fillStyle='#13273af2';d.fillRect(45,y,262,24);
        d.font='19px "Ancestral Pixel",monospace';d.textAlign='center';d.fillStyle='#fff2cb';
        d.fillText(toast,176,y+17,254);d.restore();
      }
    }
    const initial=ids.includes(s.route)?s.route:ids.includes(s.lead)?s.lead:'jason';
    load(initial);
    if(s.tracks.includes(initial))finishYear();
    else if(book.intro)resume();
    else if(s.direct)arrival();
    else choose();
    return {draw,input,up:key=>{if(keys.delete(key))dir();},idle,
      tap:(x,y)=>{if(mode==='walk')walk.tap(x,y);else if(mode==='map')resume();},
      backdrop:(d,t)=>walk.backdrop(d,t),stop(){closed=true;idle();}};
  }
  return {start};
})();
