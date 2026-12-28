/* The eight hanging boxes. A finite path problem under the floorboards.
   The rider never needs to press anything against a timer. */
'use strict';
window.FarmMeasureRide=(()=>{
  const S=FarmMeasureState,H=FarmMeasureHand,C=FarmMeasureCast,M=FarmMeasureMachines,D=FarmMeasureSound,A=FarmMeasureArt;
  const {page,date,ribbon,text,fine,slip,speak,buttons,put,grid,status}=H;
  const {black,ink,dusk,delft,blue,sea,teal,wave,mint,foam,ice,shine,paper,cream,gold,lemon,peach,orange,red,brick,
    rust,berry,plum,brown,wood,clay,brass,pewter,steel,chalk,mist,violet,rose,grass,sage,leaf,fir,pool,water,slate}=A.palette;
  const lift=['The midnight wheel','measure-ride','ride'];
  const down=['Under the floor','measure-bath','bath'];
  const shutter=['Look out from the top','measure-high','high'];
  const words={
    erin:['A brown roof. The room I drew goes right under it.',
      'You can see the chalk marks on the terrace from up here. They look like a whole neighborhood. We meant to put in one extra room.',
      'She puts her hand flat against the window. Her thumb covers the big brick building and the bit beside it where a pear tree could go.'],
    diana:['The little red box. I’ve been writing to that bend in the road.',
      'When we’re over the library would you drop this for me? Oh, wait. I’m not sure I want to know where it goes yet.',
      'She has left the envelope open. When the wheel comes down the letter has a little curl at the edge from the steam.'],
    jocelyn:['That tiny light is the headlamp of a bicycle.',
      'They paid me to make the wheel go round. I used to go round this town because I liked it. Think I might give it a go again in the morning.',
      'The bicycle crosses the bridge. Then the light comes back very fast, as if somebody has remembered the milk.'],
    max:['There’s a book on the move, just past the station.',
      'I spent a whole summer on the paragraph at the bottom of that page. If we’re over the right house I’d love to see somebody turn it.',
      'The little square of white in the window goes gray for a second and brightens again. He sits back.'],
    kathy:['The laundry is holding up the roof. Dinner must be ready.',
      'Look at that long table. At one end they’re having coffee and at the other end somebody’s just met somebody else and they’re still standing up.',
      'She tilts her head until the two ends of the table line up and it looks as though everyone is sitting on the same chair.'],
    debbie:['The clean shirts on that line are waving to us.',
      'I’ve got all those things to put away when I get home. They can dance a little longer. See that green bit there?',
      'A white flag furls itself around a very small turtle. On the back of it is an invitation to dinner.'],
    breezy:['That window with the red bulb is where I spend the mornings.',
      'It’s nice to be on this end of the radio. Go on. Say something that’ll sound good coming around the corner.',
      'You hold the edge of a ticket up to the wind. At first there’s a rasp. Then it whistles a clear high note right over the roofs.'],
    nazanin:['Look. Both windows are open.',
      'Last week the child sang a note right back to me. I waited a little too long, I think. Tonight she’s singing the whole thing.',
      'All the loose things on the balcony start to rattle very softly together. One of them has learned to sing along.'],
    amelie:['The lift has just let another page go.',
      'We’re moving sideways fastest right here. It’s the same speed as over there. I mean we’re going an entirely different way at the very same speed.',
      'She puts her hand out. For a moment a piece of paper turns with the box. Then the box curves away.'],
    tracy:['That’s the big place we put all the books in.',
      'If they’d put a window in a book I could have done this at work. I am trying to get past that thought. Just give me a minute.',
      'Her glasses fill up with the city and all the people moving under the lights. She takes them off and polishes them and puts the city back.'],
    isha:['The camera is still going on the roof. Hold still.',
      'What do you suppose this ride looks like to a camera with the shutter open the whole time? I’m hoping for a very large orange.',
      'She takes her hands off the rail. Two little crescents of light disappear. A little later they come round again.'],
    tadeg:['All of the clocks. For once I can see all of them.',
      'If you like, tomorrow I can get them to agree. It’s rather nice like this. You can pick the one that gives you the longest time to get there.',
      'A minute hand falls into place. The first four clocks strike in a row. The one at the far end of town gets the last word.'],
    vanessa:['The back row has the best view after all.',
      'We’re all facing the same way. If we took the backs off the seats we’d be standing in a crowd at the edge of town.',
      'Across the wheel somebody has stood up to take a bow. Every one of the eight boxes applauds.'],
    madeleine:['The last train is leaving. I’m still on it, usually.',
      'My favorite thing is when the light goes around the bend. There’s just a second where, if you didn’t know about the bridge, it could have gone anywhere.',
      'A bell swings in a little house of its own. A square of yellow follows the bend out over the water and goes out.']
  };
  const gondola=i=>i===0?'Home':String(i);
  const end=path=>path[path.length-1];
  const next=(path,n)=>(end(path)+n)%8;
  function finish(path,gears){
    if(path.length===8)return [];
    for(const n of gears){
      const to=next(path,n);
      if(path.includes(to))continue;
      const rest=finish([...path,to],gears);
      if(rest)return [n,...rest];
    }
    return null;
  }
  function witness(a,b){
    const path=[0];
    for(const k of finish([0],[a,b])||[])path.push(next(path,k));
    return path;
  }
  function queue(s,r,i){
    const jobs=S.tools[i].pair.filter(k=>s.jobs[k]);
    return r.pick?.[i]&&jobs.includes(r.pick[i])?r.pick[i]:
      jobs.find(k=>!r.saw?.[k])||jobs[0];
  }
  function ready(s){
    const r=s.ride;
    if(!r.seats){
      Object.assign(r,{seats:[0],riders:[],pick:{},saw:{},rides:0,gears:[2,3],records:[],home:null});
      S.write(s);
    }
    return r;
  }
  function evening(s){
    return {...s,clock:s.clock-S.watch(s)+5};
  }
  function dock(){
    const s=S.read(),no=S.lampsOn(s),can=S.canRide(s),r=ready(s),j=r.seats.length-1;
    if(!can){
      page('The last ride',ribbon('Lamps by the canal',no+' / 7')+
        text('A small notice on a little door in the side of the wheel says that everyone who works here gets a free ride at midnight.')+
        slip('Mathematics','People tend to miss it. Things are always breaking just as they get their coats on.')+
        text('Mend one thing for somebody in each workshop. Leave a lamp on when you’re done. The lamps will call the ride.'),
        [
          H.next(s),...S.tools.filter(t=>!S.complete(s,t.i)).map(t=>[t.title,()=>FarmMeasureBench.desk(t.i),'bench-'+t.i,
            t.pair.map(C.name).join(' and ')]),
          H.guide,H.map,H.back
        ],'evening');
      return;
    }
    page('The last ride',date(s)+ribbon('Eight boxes above the canal',j+' / 7 guests')+
      (!r.home?text('The clock is keeping midnight for you. Seven lamps go on in the great wheel. A door opens in the eighth box.')+
        slip('Reader','This one’s ours. Can you bring an empty one down for each person in line? They’ve waited all week for this.'):
        text('A curl of steam wraps itself round the doorway. “Did we all fit last time?” asks the Book. “I’ve made room on the back of my ticket.”'))+
      (r.home?slip('On the ticket',r.home.line):'')+
      fine('The wheel moves one pull at a time. You can leave it and pick up right here.'),[
        [j===7?'Pull out over the water':j?'Keep loading the wheel':'Open the lower gate',()=>start(),'board',
          j===7?'Everyone aboard':r.gears.join(' or ')+' spokes a pull'],
        r.home&&shutter,['Who’s coming?',guests,'guests'],['Try new gears',gearbox,'gears'],
        r.home&&['Our old tickets',stubs,'tickets',r.rides+' rides'],
        S.openBath(s)&&down,H.people,H.sound(dock),H.map,H.guide,H.back
      ],{kind:'ride',h:144,custom:a=>loader(a,s,r,0,0,false),alt:'Eight numbered boxes hang on an old waterwheel over the canal.'});
  }
  function start(){
    const s=S.read(),r=ready(s);
    if(!S.canRide(s))return dock();
    if(!r.launched){
      r.launched=true;S.step(s,M.wrap(5-S.watch(s),8));
    }
    if(r.seats.length===8&&r.aloft)return high();
    drive();
  }
  function guests(){
    const s=S.read(),r=ready(s);
    if(!S.canRide(s))return dock();
    const root=page('One from each desk',text('Either person you’ve helped can take the seat. There’s always another trip.')+
      grid('riders',1),[
        ['To the platform',start,'board'],lift,H.rooms,H.guide,H.back
      ],'note');
    function draw(){
      buttons(root,'riders',S.tools.map(t=>{
        const {i,pair}=t,k=r.riders[i]||queue(s,r,i),other=S.partner(k);
        return [(r.riders[i]?'Box '+r.seats[i+1]+'   ·   ':'')+C.name(k)+'   ·   '+S.tool(s,i),()=>{
          if(r.riders[i])return;
          if(!s.jobs[other])return FarmMeasureCases.visit(i,pair.indexOf(other)+1);
          r.pick[i]=other;S.write(s);D.call(i);draw();
        },'who-'+i,r.riders[i]?'Already aboard':s.jobs[other]?'Change to '+C.name(other):'Or help '+C.name(other),null,!!r.riders[i]];
      }));
    }
    draw();
  }
  function clear(r){
    r.seats=[0];r.riders=[];r.launched=false;r.aloft=false;r.glimpses={};r.pick={};
  }
  function gearbox(){
    const s=S.read(),r=ready(s),model=r.gears.slice();
    if(!S.canRide(s))return dock();
    const root=page('A tooth at a time',
      text('Each lever jumps a fixed number of boxes. See what happens when you change the gears. The chalk dots show all the boxes you can reach from Home with those two jumps.')+
      grid('knobs',4)+status('gearinfo')+grid('fit')+
      fine('Trying a pair here leaves your boarding line alone. Fitting a different pair starts the line over. Your old tickets are safe.'),[
        ['More about the chalk dots',parity,'why'],lift,H.guide,H.back
      ],{kind:'ride',h:121,custom:a=>gears(a,model),alt:'Two brass gears beside eight chalk marks on a circle.'});
    function draw(){
      const path=finish([0],model),seen=reach(model);
      root.redraw();
      buttons(root,'knobs',model.flatMap((k,i)=>[-1,1].map(d=>[(i?'Blue ':'Red ')+(d===1?'+':'−'),()=>{
        model[i]=1+M.wrap(k-1+d,7);D.key(6,model[i]);draw();
      },'gear-'+i+'-'+(d===1?'up':'down'),k+' notches'])));
      put(root,'gearinfo',ribbon('Jump '+model[0]+' or '+model[1],seen.length+' / 8 boxes')+
        text('Reachable   ·   '+seen.map(gondola).join('  '))+
        (path?fine('There’s a way to get everybody in.'):slip('A little trouble','The reachable boxes make a smaller ring of their own. You can never get to '+gondola(M.list(8).find(v=>!seen.includes(v)))+' with these.')));
      buttons(root,'fit',[
        ['Fit these gears',()=>{
          if(!path)return;
          if(!M.same(r.gears,model)){clear(r);r.gears=model.slice();S.write(s);}
          start();
        },'fit-pair',model[0]+' and '+model[1],null,!path],
        ['Original pair',()=>{model.splice(0,2,2,3);draw();},'defaults','2 and 3']
      ]);
    }
    draw();
  }
  function reach(model){
    const set=[0];
    for(const k of set)for(const n of model)if(!set.includes((k+n)%8))set.push((k+n)%8);
    return set.sort((a,b)=>a-b);
  }
  function parity(){
    const s=S.read();
    if(!s.stubs.odd){s.stubs.odd=true;S.write(s);}
    page('A ride for even numbers',
      text('Put in two gears with even numbers of marked notches. Home is zero. It’s even. Add an even jump and you stay on an even number. Going past the top and taking off eight leaves it even, too.')+
      slip('Reader','So we need one odd jump to get off this little ring.')+
      text('See what happens if you keep using that odd jump all by itself. One, three, five or seven. None of them shares a factor bigger than one with eight. You’ll visit every box before you come back to Home.')+
      slip('Author','The lady from the last shift figured it out yesterday by putting one foot up against the rim and giving it a good push.'),[
        ['Turn the chalk gears',gearbox,'gears'],lift,H.guide,H.back
      ],'note');
  }
  function drive(){
    const s=S.read(),r=ready(s);
    if(!S.canRide(s))return dock();
    let n=0,when=-99,turn=0,note='',talk='';
    const root=page('At the lower gate',
      status('line')+grid('levers')+status('seat')+grid('deck')+status('voice'),[
        ['How it works',driving,'help'],['Who’s in line?',guests,'guests'],H.sound(drive),lift,H.guide,H.quit
      ],{kind:'ride',h:143,rate:70,custom:(a,x,p,time)=>{
        n=time;loader(a,s,r,turn,n-when,true);
      },alt:'The next two possible boxes carry a red flag and a blue one. Each occupied box shows a lighted face.'});
    function draw(){
      const i=r.riders.length,path=r.seats,k=i<7?queue(s,r,i):'',seated=i===7;
      root.redraw();
      put(root,'line',ribbon(seated?'Everyone aboard':C.name(k)+'   ·   '+S.tool(s,i),i+' / 7 riders'));
      const rows=seated?[['Pull out over the canal',ascent,'off','The box at the top has a view']]:
        r.gears.map((jump,m)=>{
          const to=next(path,jump),used=path.includes(to);
          return [(m?'Blue   ':'Red   ')+'+'+jump,()=>shift(m),'pull-'+m,'Box '+gondola(to)+(used?'   ·   full':'   ·   free'),null,used];
        });
      buttons(root,'levers',rows);
      const possible=finish(path,r.gears);
      const track=path.map(gondola).join(' → ');
      put(root,'seat',fine(track)+(note?slip('From the gate',note):seated?text('The Book swings the gate shut with an uncommonly long arm.'):
        !possible?text('From here you can’t get all the way round. Pull back a step or ask for the next turn.'):
        text('Jump to an empty box for '+C.name(k)+'. Go round again after 7.')));
      put(root,'voice',talk);
      buttons(root,'deck',[
        ['Pull back',()=>rewind(),'undo','Undo one stop',null,!i],
        !seated&&['Next turn',()=>hint(),'hint','Help me load'],
        !seated&&s.jobs[S.partner(k)]&&['Invite '+C.name(S.partner(k)),()=>{
          r.pick[i]=S.partner(k);note='';S.write(s);draw();
        },'switch','For this trip']
      ]);
    }
    function rotate(jump){
      when=H.quiet()||jump===0?-99:n;
      turn=jump;S.write(s);draw();
    }
    function shift(m){
      const jump=r.gears[m],to=next(r.seats,jump);
      if(r.seats.includes(to)||r.riders.length===7)return;
      const i=r.riders.length,k=queue(s,r,i);r.riders.push(k);r.seats.push(to);
      note='';talk=speak(k,words[k][0]);D.call(i);rotate(jump);
    }
    function rewind(){
      if(!r.riders.length)return;
      const old=r.seats.pop(),left=r.riders.pop();
      note='';talk=text(C.name(left)+' steps back onto the platform.');D.key(0,r.seats.length);
      rotate(-M.wrap(old-end(r.seats),8));
    }
    function hint(){
      const path=finish(r.seats,r.gears);
      if(!path){
        rewind();note='Backing up to a fork in the track. Try the next turn again.';draw();return;
      }
      shift(r.gears.indexOf(path[0]));
      if(path.length>1){
        note='We jumped '+path[0]+'. There’s still a way to reach every empty box.';draw();
      }
    }
    H.touch(root,(x,y)=>{
      if(!r.riders||r.riders.length===7)return;
      for(const j of [0,1]){
        const jump=r.gears[j],[u,v]=at(jump,0);
        if(Math.hypot(x-u,y-v)<16){shift(j);return;}
      }
    });
    draw();
  }
  function driving(){
    page('Turn the two handles',
      text('Bring each of the seven empty boxes to the gate once. You start with Home in front of you. One handle jumps the red number of boxes. The other jumps the blue number.')+
      slip('An example','You’re at box 6. A jump of 3 goes past 7, past Home, and lands on 1. Adding 3 to 6 and taking off a whole turn of 8 gives 1.')+
      text('Tap a handle or one of the flagged boxes. A lit box is already full. If the route gets tangled, pull back or ask for the next turn. The wheel remembers your place when you get off.'),[
        ['Back to the gate',drive,'board'],['A different pair of handles',gearbox,'gears'],lift,H.guide
      ],'evening');
  }


  function ascent(){
    const s=S.read(),r=ready(s);
    if(r.riders.length!==7)return dock();
    if(!r.aloft){
      r.aloft=true;r.glimpses={};S.write(s);
    }
    D.chorus();
    page('One box at the very top',
      text('You come up past the window of the lift. Above the lift is a river that hasn’t been there before. Then you realize the whole town is upside down in the canal.')+
      slip('Reader','The person who made this place must have been up here once.')+
      text('You look at the Author. The Author is holding on to the rail with both hands. Mathematics has taken off her shoes.'),[
        ['Look where they’re pointing',high,'view'],['Go straight home',letter,'homeview'],H.sound(ascent),H.guide,H.quit
      ],{kind:'high',h:137,rate:110,custom:a=>summit(a,s,0,true),alt:'The old baths sink beneath a cabin climbing high over a line of canal lights.'});
  }
  function high(){
    const s=S.read(),r=ready(s);
    const list=r.aloft?r.riders:r.home?.riders;
    if(!list||list.length!==7)return dock();
    if(!r.glimpses)r.glimpses={};
    let which=list.findIndex(k=>!r.glimpses[k]);if(which<0)which=0;
    const root=page('From the upper window',
      status('view')+grid('windows',4)+status('people'),[
        [r.aloft?'Follow the light home':'The words on our ticket',r.aloft?letter:()=>ticket(r.home),'homeview'],
        ['Play our seven chimes',()=>D.chorus(true),'play'],lift,H.guide,H.quit
      ],{kind:'high',h:132,rate:134,custom:a=>summit(a,s,which),alt:'The home of each rider seen from the upper windows of the wheel.'});
    function see(i){
      which=i;
      const k=list[i],where=S.tools[i],detail=s.jobs[k];
      r.saw[k]=1;r.glimpses[k]=1;
      const all=Object.keys(r.saw).length===14;
      if(all&&!s.stubs.sky){
        S.note(s,'All fourteen neighbors got a look at the town from up on the wheel.');
        S.award('sky','Fourteen riders at the top of the wheel. A new window came to light.');
        s.stubs.sky=true;
      }
      S.write(s);root.redraw();
      put(root,'view',ribbon(where.title,Object.keys(r.glimpses).length+' / 7 views'));
      buttons(root,'windows',[
        ...list.map((id,j)=>[(r.glimpses[id]?'✓ ':'')+C.name(id),()=>{D.key(j,4);see(j);},'view-'+j,'',i===j]),
        [all?'Window 15':'Home',all?doorkeeper:r.aloft?letter:()=>ticket(r.home),'window']
      ]);
      put(root,'people',speak(k,words[k][1])+text(words[k][2])+
        slip(detail.word,detail.after)+(all?fine('There’s an extra light on. Try window 15.'):fine('Across all the rides, '+Object.keys(r.saw).length+' of 14 neighbors have had a look down.')));
    }
    H.touch(root,(x,y)=>see(M.wrap(which+(x<102?-1:1),7)));
    see(which);
  }
  function doorkeeper(){
    const s=S.read();
    if(!s.stubs.sky)return high();
    page('One light too many',
      text('An extra window has opened between two close buildings. In it a very large eye is trying to see around a bit of curtain.')+
      slip('The Book','It’s my first trip. When you close me there’s no telling where we’ll go. I wanted to see what I look like from outside.')+
      text('There is a tiny copy of the wheel in the pupil. If you take one step closer, you can see where you’re standing.')+
      (s.stubs.author?text('The extra chair has been squeezed in under the curtain. At last the Book gets to sit down.'):
        fine('There’s a place for a chair here. Somebody chalked a big question mark on the floor.')),[
        s.stubs.author?['Let it ride',()=>{
          s.stubs.fifteen=true;S.write(s);D.chorus();
          page('Side by side',text('You slide one finger into the gutter and hold two pages open together. The Book looks out at the town. On the left page it is midnight. On the right the sun is just coming up.')+
            slip('Mathematics','If we’re very quiet we can keep both for a while.'),[shutter,lift,H.guide,H.back],
            {kind:'high',h:131,custom:a=>summit(a,s,7)});
        },'fifteen']:H.wall,
        shutter,lift,H.guide,H.back
      ],{kind:'high',h:131,custom:a=>summit(a,s,7)});
  }
  const years={
    3:['Luna is standing with both hands on the window. She’s found the square of gold on the road that could be the kitchen.',
      '“Whose house is that?”\n“Ours.”\n“Who’s in it?”',
      'For a second you all try to answer. Then you see the cat coming down the middle of the road with an air of great purpose.',
      'Nobody at all. We’re all up here.'],
    5:['Luna has been counting the houses out loud. She misses the same little red one on every turn.',
      '“I’m saving it.”\n“For when?”\n“For when I get tired. Then there’s only one left.”',
      'Mei lifts her a little. There it is, right where she left it.',
      'One more house, when you’re ready.'],
    8:['The houses by the curve in the road look just like the little square tables in the drying room. Luna has been fitting them together with her fingers.',
      '“If we took the fence away, would we have one big yard or two little doors?”',
      'Ramya has drawn a path around both houses on the back of her ticket. Everyone wants to put in another tree.',
      'Leave one gate in the hedge.'],
    15:['There’s one blue rectangle of light in a kitchen window. Luna is trying to take a picture of it. Every time she gets it lined up, the dark glass gives her a picture of the three of you behind her.',
      '“Should we move?”\n“Wait.”',
      'She turns the flash off. In the photograph you are all in the kitchen. The front of the house is a long way below you.',
      'Stay exactly there.'],
    28:['Luna knows which is the kitchen window. There’s a little gap in the middle where the curtains don’t quite meet. Somebody meant to let the hem out a long time ago.',
      '“I used to wait for the car to turn in,” she says. “The light filled that whole gap.”',
      'Ramya reaches across the box for Mei’s hand. You’d forgotten, until this moment, that there were people in that house waiting to see the lights of your car.',
      'I could tell from the bend you were coming home.']
  };
  function letter(){
    const s=S.read(),r=ready(s);
    if(!r.aloft||r.riders.length!==7)return dock();
    const age=S.midday(),[start,say,rest,line]=years[age]||years[3];
    const root=page('The little gap in the curtains',
      ribbon('At home','Luna   ·   '+age)+text(start)+slip('Above the canal',say)+text(rest)+
      fine('Keep these words on the ticket, or put down your own. They stay in the Book.')+H.field('letter','One line from the top',96,r.draft||line,true),[
        ['Bring everyone down',()=>{
          const message=H.get(root,'letter').value.trim().slice(0,96)||r.draft?.trim()||line;
          const m={line:message,age,at:s.clock,riders:r.riders.slice(),path:r.seats.slice(),gears:r.gears.slice(),num:++r.rides};
          r.records.unshift(m);if(r.records.length>16)r.records.length=16;
          r.home=m;delete r.draft;clear(r);
          S.note(s,'A ride all the way over the water. The ticket is in your pocket.');
          S.award('home','The night school took a turn over the roofs. Everyone fit.');
          S.step(s);D.chorus();ticket(m,true);
        },'land'],
        shutter,lift,H.guide,H.quit
      ],{kind:'high',h:126,custom:a=>summit(a,s,7),alt:'A lit kitchen at a bend in the road. The wheel and its riders are reflected in the window.'});
    H.get(root,'letter').oninput=e=>{r.draft=e.target.value.slice(0,96);S.write(s);};
  }
  function ticket(m,just=false){
    const s=S.read(),r=ready(s);
    if(!m)return dock();
    page('A ticket with a soft edge',
      ribbon('Ride '+m.num+'   ·   '+S.caption({...s,clock:m.at}),'Luna   ·   '+m.age)+
      (just?text('There’s a second or two, coming down, when the little box and the tram below it are going the same way at the same speed. A woman on the train looks up. You can read the title of her book.')+
        slip('Burn Math Class','On the open page a little picture of eight boxes is going round.'):text('The ticket still has the shape of your hand.'))+
      slip('Written at the top',m.line)+text(m.riders.map(C.name).join('   ·   '))+
      fine('Two handles   ·   '+m.gears.join(' / ')+'     Boxes   ·   '+m.path.map(gondola).join(' → '))+
      (S.openBath(s)?slip('A voice under the floor','“You’ve done the top half of the wheel. Come and see where the bottom half goes.”'):
        fine('A blue door has appeared underneath the floor. There’s room on it for all fourteen repair tickets.')),[
        S.openBath(s)&&down,FarmMeasureLetter.link,H.next(s),['Look at the other tickets',stubs,'tickets'],shutter,
        ['Play the repairs',()=>D.chorus(true),'play'],lift,H.tools,H.guide,H.books,H.home
      ],{kind:'high',h:121,custom:a=>summit(a,s,7)});
  }
  function stubs(){
    const s=S.read(),r=ready(s);
    page('The ticket roll',ribbon(r.rides+' rides',Object.keys(r.saw).length+' of 14 views')+
      text('The last sixteen rides stay on the roll. Old tickets make surprisingly good paper boats.'),[
        ...r.records.map(m=>['Ride '+m.num+'   ·   Luna at '+m.age,()=>ticket(m),'ticket-'+m.num,m.line]),
        S.openBath(s)&&down,lift,H.guide,H.back
      ],'note');
  }


  function at(slot,offset){
    return A.ray(102,65,48,Math.PI/2+(slot-offset)*A.TAU/8);
  }
  function car(a,x,y,id,k=undefined,redFlag=false,blueFlag=false,lamp=false){
    const {r,box,e,walker,line,disk}=a;
    const on=k!==undefined,c=on?id?A.colors[S.index(k)]:red:pool;
    const u=Math.round(x),v=Math.round(y);
    if(lamp)a.halo(u,v,26);
    line(u,v-10,u-8,v,c,2);line(u,v-10,u+8,v,c,2);
    box(u-11,v-8,23,16,on?gold:slate,black,on?lemon:steel);
    box(u-12,v-9,25,3,c,black,paper);
    r(u-8,v-5,16,9,on?cream:ink);
    if(k)walker(u,v+15,k,null,0,u>102?-1:1);
    if(on&&!k){
      for(let i=0;i<3;i++)disk(u+(i-1)*5,v,2,[brown,plum,wood][i],ink);
      disk(u+1,v+4,2,peach,ink);
    }
    box(u-11,v+3,23,11,c,black,on?peach:mist);
    a.text(u,v+6,id===0?'HOME':String(id),cream);
    r(u-9,v+13,18,1,brown);disk(u,v-10,2,brass,ink);
    if(redFlag||blueFlag){
      const arm=u>102?-1:1;
      const flag=(offset,color)=>{
        box(u-9+offset,v-5,19,9,color,black,cream);
        a.arrow(u+offset,v-1,Math.PI/2,paper,3);
      };
      if(redFlag)flag(blueFlag?-6:0,brick);
      if(blueFlag)flag(redFlag?6:0,blue);
    }
    if(lamp){a.star(u-14,v-4,gold);a.star(u+14,v-4,gold);}
  }
  function loader(a,s,r,delta,elapsed,active){
    const {r:rect,w,h,n,line,box,tag,gear,disk,ring}=a;
    const pos=end(r.seats)-delta*Math.max(0,1-elapsed/10)**2;
    const now=evening(s),base=h-27;
    A.sky(a,now,base,43);A.buildings(a,now,base);A.canal(a,s,base);
    for(let j=0;j<4;j++){
      const x=[7,w-9,29,w-31][j];
      box(x-1,base-58+j*8,4,61-j*8,brown,black,peach);
      a.lantern(x,base-50+j*8,1.37);
    }
    const turn=-pos*A.TAU/8;
    for(const dir of [-1,1]){
      line(102,65,102+dir*31,base+7,black,8);
      line(102,66,102+dir*31,base+7,wood,5);line(102,68,102+dir*31,base+7,brass,2);
    }
    for(let j=0;j<8;j++){
      const [x,y]=at(j,pos),[u,v]=at(j+1,pos);
      line(102,65,x,y,ink,6);line(102,65,x,y,clay,4);line(102,65,x,y,gold);
      line(x,y,u,v,black,4);line(x,y,u,v,orange,2);
    }
    for(const radius of [28,44,50]){
      ring(102,65,radius,black,4);ring(102,65,radius-.2,wood,3);ring(102,65,radius,gold);
    }
    gear(102,65,16,turn,brass,10,5);
    for(let j=0;j<8;j++){
      const [x,y]=at(j,pos),here=r.seats.indexOf(j),k=here===0?null:r.riders[here-1];
      const mark=active&&here===-1&&elapsed>=9;
      car(a,x,y,j,k,mark&&next(r.seats,r.gears[0])===j,mark&&next(r.seats,r.gears[1])===j,here!==-1&&j===end(r.seats));
    }
    for(let j=0;j<19;j++){
      const dx=(j*3+n)%21,v=Math.round((j%3)*5+(-1+.04*dx)*dx);
      rect(149+dx,base-1+v,1,2,foam);rect(46-dx,base-1+v,1,2,foam);
    }
    for(let j=0;j<2;j++){
      const x=j?w-20:19;
      gear(x,66,12,(j?1:-1)*turn*.5,j?blue:red,8,4);
      tag(x,82,String(r.gears[j]),j?delft:brick);
    }
    box(15,131,174,10,brown,black,brass);
    for(let i=0;i<18;i++)rect(21+i*9,133,3,6,wood);
    if(r.riders.length<7&&S.canRide(s)){
      const k=queue(s,r,r.riders.length);
      a.walker(130,131,k,null,0,-1,1.19);
    }
  }
  function gears(a,model){
    const {r,w,h,n,box,board,line,disk,ring,gear}=a;
    a.fade(0,h,[dusk,pool,water]);
    board(8,5,w-16,h-13,wood);box(13,10,w-26,h-23,ink,black,brass);
    const seen=reach(model);
    for(const i of M.list(8)){
      const [x,y]=A.ray(68,58,37,A.TAU*i/8+Math.PI/2);
      for(const j of [0,1]){
        const to=(i+model[j])%8,[u,v]=A.ray(68,58,37,A.TAU*to/8+Math.PI/2);
        if(!seen.includes(i))continue;
        line(x,y,u,v,j?sea:brick);
      }
    }
    for(const i of M.list(8)){
      const [x,y]=A.ray(68,58,37,A.TAU*i/8+Math.PI/2);
      disk(x,y,8,seen.includes(i)?gold:pewter,black);a.text(x,y-2,String(i),seen.includes(i)?ink:mist);
    }
    gear(134,40,20,n*.03,red,12,4);
    gear(162,71,20,-n*.03,blue,12,4);
    for(const j of [0,1]){
      const x=j?162:134,y=j?71:40;
      for(let k=0;k<model[j];k++)disk(...A.ray(x,y,14,(j?-1:1)*n*.03+k*A.TAU/model[j]),2,gold,ink);
      disk(x,y,6,ink);a.text(x,y-2,String(model[j]),cream);
    }
  }
  function cabin(a,dy){
    const {r,w,h,line,box}=a;
    box(-2,h-24+dy,w+4,30,clay,black,peach);
    r(0,h-14+dy,w,18,rust);
    for(let x=4;x<w;x+=13)box(x,h-20+dy,9,18,wood,ink,brass);
    for(const left of [true,false]){
      const x=left?4:w-5,t=left?1:-1;
      box(x-4,-1,9,h-21+dy,wood,ink,brass);
      line(x,h-44+dy,x+21*t,h-20+dy,ink,5);line(x,h-44+dy,x+21*t,h-20+dy,clay,3);
      line(x,21,x+21*t,2,ink,5);line(x,21,x+21*t,2,clay,3);
      for(let y=23;y<h-26+dy;y+=20)r(x,y,2,2,brass);
    }
    box(-2,-4,w+4,11,wood,ink,brass);
    box(-2,h-26+dy,w+4,5,brass,ink,cream);
  }
  function summit(a,s,i,up=false){
    const {w,h,n,r,e,f,box,line,disk,wheel,gear,lantern,halo,star}=a;
    const now=evening(s),m=Math.min(1,n/22),dy=up?Math.round((m-1)*38):0,y=h-56+dy;
    A.sky(a,now,y+7,38);
    A.buildings(a,s,y-8,0,w,.74);A.canal(a,s,y-9);
    for(let u=-6;u<w+5;u+=21){
      r(u,y-7,4,20,ink);box(u-1,y+8,7,5,brown,black,clay);
      line(u,y+2,u+10,y-7,wood,2);line(u+20,y+2,u+10,y-7,wood,2);
    }
    box(-3,y-11,w+6,5,clay,ink,cream);
    A.tram(a,(n*2+186+i*29)%(w+91)-7,y-11);
    const x=87+(i%3)*9,b=y+16;
    box(x-39,b-32,78,38,i%2?rust:wood,ink,clay);
    f([[x-44,b-31],[x-31,b-44],[x+30,b-44],[x+44,b-31]],black);
    f([[x-42,b-32],[x-30,b-43],[x+29,b-43],[x+41,b-32]],i%2?teal:delft);
    for(let k=0;k<3;k++)r(x-26-k*3,b-42+k*4,54+k*6,1,i%2?mint:steel);
    box(x-44,b+2,89,5,clay,ink,peach);
    for(const u of [x-31,x+30]){
      A.arch(a,u,b,5,22,wood,clay,paper);
      box(u-4,b-18,9,18,gold,brown,cream);r(u,b-18,1,18,ink);
    }
    const on=i===7;
    if(on)halo(x,b-10,37);
    box(x-22,b-29,45,31,paper,brown,cream);
    box(x-20,b-27,41,28,on?lemon:ink,ink,brass);
    if(on){
      box(x-14,b-19,26,12,wood,black,peach);r(x-11,b-16,19,4,brown);
      box(x-7,b-23,8,5,teal,ink,foam);
      for(const t of [-1,1]){
        const p=x+t*14;
        for(let j=0;j<21;j++)r(p-6+Math.round(t*Math.sin(j*.29)*2),b-25+j,12,1,red);
        for(let j=0;j<3;j++)r(p-5+j*3,b-25,1,21,brick);
        r(p-6,b-10,14,2,brass);
      }
      ringLight(a,x,b-12,n);
    }else{
      A.device(a,i,x,b-2,.58,true);a.badge(x+40,b-34,i,s.learn[i]?.glyph??0);
    }
    for(const u of [21,w-23]){
      const bw=29,bh=u===21?18:28;
      box(u-bw/2,y+13-bh,bw,bh,brick,ink,clay);box(u-16,y+11-bh,32,5,brown,black,brass);
      for(let j=0;j<3;j++)box(u-11+j*8,y+18-bh,6,bh-8,j===i%3?gold:delft,ink,clay);
      r(u-5,y-bh,7,12,brown);r(u-7,y-bh,11,2,ink);
    }
    for(let j=0;j<8;j++){
      const px=w-(n*2+j*19)%w,py=13+(j*7)%16+3*Math.sin(n*.36+j);
      line(px,py,px+2,py+1,paper);line(px+2,py+1,px+4,py,paper);
    }
    if(up)wheel(w-25,h+26+dy*2,52,n*.027,true,7);
    cabin(a,Math.round(Math.sin(n*.18)));
    for(const x of [20,w-21])lantern(x,26,1.15);
    if(s.stubs.fifteen)star(35,31,gold,3);
  }
  function ringLight(a,x,y,n){
    a.ring(x,y,10,'#ffd97a7a',1);
    for(const i of M.list(8)){
      const [u,v]=A.ray(x,y,10,n*.08+i*Math.PI/4);
      a.r(u,v,2,2,i%2?'#ffffd699':'#dafff6d0');
    }
  }
  FarmLife.register({'measure-ride':dock,'measure-high':high,'measure-gears':gearbox});
  return {dock,down,shutter,start,drive,guests,gearbox,finish,witness,reach,queue,ready,high,letter,ticket,stubs,loader,summit};
})();
