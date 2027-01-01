/* The party lives entirely inside the cartridge. A reload in a battle or a
   scene returns to the field with the last earned rewards intact. */
'use strict';
window.FarmSixWorld=(()=>{
  const names={jason:'Jason',ramya:'Ramya',mei:'Mei',luna:'Luna',jarrod:'Jarrod',gpt:'GPT',yhwh:'YHWH',mandi:'Mandi',judy:'Judy'};
  const gear={
    pin:['Safety pin','25% less damage'],pick:['Arcade token','25% more power'],
    bell:['Bicycle bell','40% more healing received'],watch:['Wristwatch','25% faster'],
    ribbon:['Red ribbon','Resists Delay']
  };
  const finds={14:'bell',15:'pin',24:'pick',25:'watch',34:'ribbon',35:'pick',43:'ribbon'};
  const themes=['','school','hoggard','future','hall','home'];
  // A chapter follows its people. Patrols, spare gear and the yearbook
  // remain on the field for players who want to take the long way round.
  const paths={
    1:[0,1,2,3,8,9],
    2:[3,0,2,1,8,9],
    3:[0,1,3,2,8,9],
    // Older saves may still need the storm fight (46) before the last bell.
    4:[0,1,2,4,6,5]
  };
  const memories={12:'court',13:'oak',30:'table',31:'bridge',33:'fountain',40:'steps',42:'years',43:'archive'};
  const bosses={2:'guardian',5:'principal',8:'dustbin',9:'lastcall',10:'final',11:'boss',53:'principal'};
  const arms=['Kitchen steel','Live wire','Silverware'];
  function create({s,save,rehearsal,rememberLine,roomCast,root,controls,controlsAPI,canvas,d,button,blank,choose,say,score,fx,leave,heading,setCaption,opening}){
    const {places,scenes}=FarmSixStory;
    // A four-track reunion on an older cartridge was a valid ending. Keep
    // the four recordings but don't skip the second half of the new board.
    if(s.college?.completed&&!FarmSixCollegeGrid.recordedAll(s.college)){
      s.college.completed=false;s.college.board=!!s.college.tracks?.length;
      if(s.atNameless){s.atNameless=false;s.atCollege=true;}
    }
    let walk,battle,jam,near=null,mode,clock=0,cinema=null,closed=false;
    let lights=0,greeting=null;
    const held=new Map();
    let padX=0,padY=0;
    const signed=n=>(s.signatures||[]).includes(n);
    const schoolList=()=>FarmSixBattle.staff(s.map);
    // Existing six/eight-signature pages keep their bonus after the roster grows.
    const fullPage=()=>[1,3].some(index=>FarmSixBattle.staff(index).filter(signed).length>=(index===1?6:8));
    function schoolFight(n,after,patrol){
      fight(null,n,after,false,patrol);
    }
    const place=()=>places[s.map],memory=i=>10*s.map+i,has=i=>s.done.includes(memory(i));
    // Save identity comes from the encounter, not the order of the map icons.
    // Existing cartridges already identify the last battle as 10.
    const canYahweh=()=>window.FarmSixChurch?.canPlay()??FarmSpaceTime.allowed();
    const homeLead=()=>window.FarmOnTimeTrip?.active()?'jason':window.FarmSixChurch?.active()&&canYahweh()?'yhwh':
      ['jason','mei','ramya','jarrod','luna','gpt'].includes(FarmLife.role)?FarmLife.role:'jason';
    const outside=window.FarmSixOutside?.create({root,button,fx,score,rehearsal,checkpoint:()=>checkpoint()});
    const cast=()=>s.street?[homeLead()]:s.atCollege?[s.college.route||s.college.lead]:Object.keys(names).filter(id=>{
      if(id==='mandi')return s.map===3&&!has(2)&&!s.wins.includes(11)&&(s.mandi||has(1));
      if(id==='judy')return s.map===3&&!s.split&&(s.judy||has(3)||has(2));
      if(id==='jarrod')return !s.split;
      if(id==='gpt')return s.map>3||(s.map===3&&s.seen===3);
      if(id==='yhwh')return s.wins.includes(11);
      return true;
    });
    // Family and sofa can be visited in either order. Give the map a hint
    // without locking the other visit behind it.
    const goal=()=>(s.map===5?[0,1,2]:paths[s.map])?.find(i=>!has(i));
    // Side fights are optional. A direct route still reaches each boss at
    // the right strength, even if the player hasn't opened a single chest.
    const level=()=>Math.min(6,Math.max([1,1,3,4,5,6][s.map],1+Math.floor(s.wins.length*.46+s.done.filter(v=>v%10<4).length*.08)+Number(s.items.length>=6)));
    const weapon=()=>s.wins.includes(9)?2:s.wins.includes(4)||s.map>2?1:0;
    const party=()=>cast().map(id=>({id,level:level(),weapon:weapon(),accessory:s.wear[id]||null}));
    const spot=i=>points().find(p=>p.i===i);
    const checkpoint=()=>{if(walk)s.xy=walk.position();save();};
    function points(){
      const m=s.map;
      const pending=place()[2].flatMap((name,i)=>{
        const onPath=paths[m]?.includes(i);
        if(onPath&&i!==goal()){
          if(m===1&&i<4)return [{i,name,type:'talk',scene:'classmate'}];
          return [];
        }
        if(has(i))return [];
        let type='memory',encounter,locked=false;
        if(m<=3){
          if(i===4||i===5)type='chest';
          if(i>=6&&i<=8){type=i===8?'boss':'enemy';encounter=(m-1)*3+i-6;}
          if(i===9)type='gate';
        }else if(m===4&&i>=4){
          type='boss';encounter=i+5;
        }else if(m===5){
          type='friend';locked=i===2&&!(has(0)&&has(1));
        }
        return [{name,type,i,locked,encounter}];
      });
      if(m===1){
        pending.push({name:'Officer Overton',type:'talk',i:10,scene:'overton'},
          {name:'Officer What’s-Her-Face',type:'talk',i:11,scene:'deputy'},
          {name:'Stokes',type:'talk',i:12,scene:'stokes'},
          {name:'Cafeteria',type:'talk',i:13,scene:'lunch'});
      }else if(m===3){
        if(!cast().includes('mandi'))pending.push({name:'Mandi',type:'talk',i:10,scene:'mandi'});
        if(!cast().includes('judy'))pending.push({name:'Judy',type:'talk',i:11,scene:'judy'});
        pending.push({i:12,type:'talk',name:'Hoggard High',scene:'hall'},
          {i:13,type:'talk',name:'Cafeteria',scene:'lunch'},{i:14,type:'talk',name:'Picnic table',scene:'picnic'});
      }
      for(const p of FarmSixWalk.routes(m))if(!s.patrols?.includes(p.key))pending.push(p);
      return pending;
    }
    function header(){heading(place()[0],place()[1]+'  ·  Lv '+level());}
    function row(){
      const el=document.createElement('div');el.className='six-row';controls.append(el);return el;
    }
    function hint(text){
      const el=document.createElement('p');el.textContent=text;controls.append(el);return el;
    }
    function mark(i){
      if(!has(i))s.done.push(memory(i));
      if(near!==null&&!spot(near))near=null;
      checkpoint();
    }
    // A puzzle can borrow the field controller for its walkable turns.
    // Never carry an arrow across a screen, encounter or controller swap.
    let puzzle=null;
    const deck={
      show(bindings){
        deck.hide();halt();puzzle=bindings;
        root.dataset.deck='';controlsAPI.update?.();
      },
      hide(){
        if(!puzzle)return;
        const previous=puzzle;puzzle=null;
        delete root.dataset.deck;previous.dir(0,0);
        FarmGame.releaseControls();
      },
      update(){controlsAPI.update?.();}
    };
    function halt(){held.clear();padX=padY=0;walk?.stop();jam?.idle?.();puzzle?.dir(0,0);}
    function menu(state){
      deck.hide();halt();mode=state;blank(state);FarmGame.releaseControls();
    }
    function prompt(){
      if(puzzle)return puzzle.prompt();
      const p=spot(near);
      return p?'A  '+p.name:s.wins.length||s.skirmishes||s.fights?'X  Map    Y  Party':'X  Map    Select  Help';
    }
    function nearby(i){
      near=i;controlsAPI.update?.();
    }
    function guide(){
      menu('guide');
      if(s.map<=3){
        const extras=row(),list=schoolList(),count=FarmSixNotes.count;
        button(extras,'Yearbook  '+list.filter(signed).length+'/'+list.length,yearbook).dataset.yearbook='';
        button(extras,'Pass a note  '+(s.notes?.[s.map]||0)+'/'+count,notes).dataset.notes='';
      }
      hint('You’re blue   ·   '+(spot(goal())?.name||place()[0])+' in gold');
      const actions=row();
      button(actions,'Party',()=>bag(guide));
      button(actions,'Back',field,'six-primary');
    }
    function yearbook(){
      menu('yearbook');header();
      const all=schoolList(),missing=all.filter(n=>!signed(n));
      hint((s.map===3?'Hoggard':'Roland Grise')+'   ·   '+(all.length-missing.length)+' / '+all.length+' signatures');
      hint(missing.length?'Win a fight to get a signature. Get '+(s.map===3?8:6)+' to start fights with an extra Bond.':'Social Closeness   ·   Start each fight with enough Bond for a Double.');
      const grid=row();grid.classList.add('six-list');
      for(const n of all){
        const b=button(grid,(signed(n)?'✓ ':'')+FarmSixBattle.name(n),()=>schoolFight(n,yearbook));
        b.dataset.schoolFoe=n;
      }
      const footer=row();
      button(footer,s.express?'Patrols passive':'Patrols active',()=>{
        s.express=!s.express;save();yearbook();
      }).dataset.express='';
      button(footer,'Back',guide,'six-primary');
    }
    function notes(){
      menu('notes');heading('Pass a note',place()[0]);
      const chapter=s.map,book=s.notes||(s.notes={});
      const level=book[chapter]||0;
      const back=()=>{jam=null;header();guide();};
      jam=FarmSixNotes.start({d,controls,button,fx,chapter,
        level:level===FarmSixNotes.count?0:level,
        pass(n){book[chapter]=Math.max(book[chapter]||0,n);save();},done:back,leave:back});
    }
    function steer(x=padX,y=padY){
      if(puzzle)return puzzle.dir(x,y);
      if(mode!=='field')return;
      padX=x;padY=y;
      for(const dir of held.values()){
        if(dir==='up'||dir==='down')y=dir==='up'?-1:1;
        else x=dir==='left'?-1:1;
      }
      walk.direction(x,y);
    }
    function press(id){
      if(puzzle)return puzzle.press(id);
      if(mode!=='field')return;
      if(id==='action'){
        if(spot(near))walk.engage(near);
        return;
      }
      if(id==='cancel')return halt();
      if(id==='homes'||id==='zl')return guide();
      if(id==='telephone'||id==='zr')return bag(field);
      if(id==='select')return help();
      if(id==='start')return pause();
    }
    function field(){
      if(closed)return;
      // Four-track saves retain their tapes. Let players take the new path
      // explicitly from the old end card. Never throw away a year in progress.
      if(s.ended)return credits();
      menu('field');header();setCaption();score.cue(themes[s.map]);controlsAPI.update?.();
    }
    // Transfers use the same inventory even after the roster expands.
    // Equipping the last copy moves it from the person named in the menu.
    function equipment(selected,labels,refresh){
      const curr=s.wear[selected];
      if(curr)hint(gear[curr].join('   ·   '));
      else hint(s.items.length?'Choose an accessory.':'Find a chest to equip accessories.');
      const list=row();
      for(const item of new Set(s.items)){
        const users=Object.keys(s.wear).filter(id=>s.wear[id]===item);
        const free=s.items.filter(v=>v===item).length-users.length;
        button(list,curr===item?'Remove '+gear[item][0]:gear[item][0]+(free?'':' · '+(labels[users[0]]||FarmSixGuests.names[users[0]]||names[users[0]])),()=>{
          if(curr===item)delete s.wear[selected];
          else{
            if(!free)delete s.wear[users[0]];
            s.wear[selected]=item;
          }
          fx('find');save();refresh();
        }).dataset.equip=item;
      }
    }
    let returnFromBag;
    function bag(back,selected='jason'){
      returnFromBag=back;
      menu('bag');const group=row();group.classList.add('six-roster');
      for(const id of cast()){
        const b=button(group,names[id],()=>bag(back,id),id===selected?'six-primary':'');
        const portrait=document.createElement('canvas');portrait.width=portrait.height=48;
        FarmSixArt.portrait(portrait.getContext('2d'),id,0,0,0,{look:'plain'});b.prepend(portrait);
      }
      hint('Lv '+level()+' · '+arms[weapon()]+'  +'+(weapon()*4)+(selected==='jarrod'&&!s.reunion?'  /  COVID':''));
      equipment(selected,names,()=>bag(back,selected));
      if(selected==='yhwh')button(controls,'Talk to YHWH',()=>{
        const lines=FarmSixStory.cloudTalk.filter(lines=>!s.split||!lines.some(line=>line.includes('jarrod '))),index=(s.cloudLine||0)%lines.length;
        s.cloudLine=(index+1)%lines.length;save();
        returnFromBag=()=>bag(back,selected);
        say(lines[index],returnFromBag);
      }).dataset.cloudTalk='';
      button(controls,'Back',back,'six-primary');
    }
    const encounters=()=>(s.fights?' + '+s.fights+' on the way':'')+(s.skirmishes?' + '+s.skirmishes+' roaming':'');
    function rematch(back){
      menu('jam');heading('The white sofa','Jason & Jarrod');
      jam=FarmSixJam.start({controls,button,score,fx,done(){
        jam=null;header();score.cue('home');back();
      }});
    }
    function tape(back){
      menu('takes');heading('Jarrod’s studio','Solo guitar');score.cue('silence');
      const resume=()=>{jam=null;header();score.cue(s.ended?'credits':'home');back();};
      jam=FarmSixTakes.start({d,controls,button,fx,leave:resume,done:resume});
    }
    function pause(){
      if(outside?.active())return outside.back();
      if(cancelLook){cancelLook();return true;}
      if(mode==='bag'){returnFromBag();return true;}
      if(jam){jam.input('back');return true;}
      if(mode==='field'||mode==='guide'){
        checkpoint();menu('camp');
        choose('Camp  ·  '+place()[0]+'   ·   '+FarmSixQuest.progress(s)+'%',s.wins.length+' battles'+encounters()+'    ·    '+s.items.length+' / 7 keepsakes    ·    '+s.falls+' defeats',[
          ['Continue',field],['Party and gear',()=>bag(pauseMenu)],['How to play',()=>help(pauseMenu)],['Save and leave',leave]]);
        return true;
      }
      return false;
    }
    function pauseMenu(){mode='field';pause();}
    let returnFromHelp;
    function help(back=field){
      returnFromHelp=back;
      menu('help');
      say(['clock Walk with the pad or tap the ground. Press A beside a person, a chest or a door. B stops walking.',
        'clock X opens the map. Y shows the party. Pink dots are patrols. Keep your distance or run if they catch you.',
        'clock The gold bar fills as your turn approaches. It waits for you to choose. The green bar is HP. Each blue mark is one MP.',
        'clock Tap a foe or press Target to switch. In the final battle, drag across the sky to turn the camera.',
        'clock Use MP for a personal skill. Strike restores one MP and earns one Bond. Brace gives two of each and softens the next hit.',
        'clock Spend three Bond on a Double. Pick Mei to heal everyone, including anyone who’s down.',
        'clock A gold line links two staff members about to attack together. Take either one out to stop it.',
        'clock Every fight starts at full health, even after a defeat. You keep your equipment and all completed memories.'],back);
    }
    function treasure(i,back){
      const item=finds[memory(i)],who=cast().find(id=>!s.wear[id]);
      s.items.push(item);if(who)s.wear[who]=item;
      mark(i);fx('find');
      choose(gear[item][0],gear[item][1]+'. '+(who?names[who]+' puts it on.':'Added to the bag.'),[
        ['Keep going',back],['Change gear',()=>bag(back,who||'jason')]]);
    }
    function playActivity(kind,title,start,done){
      menu(kind);heading(title,place()[0]);
      const resume=next=>{jam=null;menu('event');header();next();};
      jam=start({d,controls,button,fx,done:()=>resume(done),leave:()=>resume(field)});
    }
    function complete(i){
      cinema=null;setCaption();mark(i);field();
    }
    // Each expedition owns its rooms and movement. The party, its gear,
    // the victory cue and the retry menu stay in the same combat system.
    let suspended=null,cancelLook=null;
    // The field and the gear screen use the same sprite cache.
    function costume(key,after){
      suspended=jam;jam=null;menu('costume');heading('Appearance',names[cast()[0]]);
      const who=cast()[0];
      function resume(gone){
        cancelLook=null;jam=suspended;suspended=null;menu('college');after(gone);
      }
      cancelLook=()=>resume(false);
      FarmSixChange.editor(controls,roomCast.look(who),patch=>{
        if(patch){
          const closet=s.college.clothes??={};
          closet[who]={...closet[who],...patch};
          roomCast.dress(who,closet[who]);checkpoint();
        }
        resume(!!patch);
      },()=>{cancelLook=null;fight(null,52,()=>resume(false));},key.endsWith('.1')?1:0);
    }
    function expedition(key,title,game,then){
      const state=s[key]??={};
      if(state.completed)return then();
      const enterRoom=()=>{menu(key);heading(title,place()[0]);};
      const leaveRoom=()=>{deck.hide();jam=null;header();setCaption();};
      function engage(n,won){
        suspended=jam;jam=null;
        fight(null,n,()=>{
          jam=suspended;suspended=null;
          enterRoom();won();
        },true);
      }
      enterRoom();
      // A save in combat can request the rematch in start() itself.
      let pending;
      jam=game.start({d,controls,button,fx,score,rememberLine,state,deck,cast,heading,change:costume,save:checkpoint,riff:s.riff,
        root,wear:s.wear,equipment:s.items.length?equipment:null,tracks:s.college?.tracks,recordingBooks:s.college?.books,canYahweh,drawHero:roomCast.draw,portrait:roomCast.portrait,getLook:roomCast.look,sound:outside?.sound,real:outside?.real,outside,rehearsal,
        fight:(...args)=>{if(jam)engage(...args);else pending=args;},
        done(){
          state.completed=true;checkpoint();leaveRoom();menu('event');then();
        },
        leave(afterSave){
          checkpoint();
          if(s.atCollege||s.atNameless)return leave(afterSave); // Host confirmation may cancel.
          leaveRoom();field();
        }});
      if(pending)engage(...pending);
    }
    function schoolDay(i){
      const finish=()=>complete(i);
      const note=kind=>{cinema={kind:'paper',state:kind,at:clock};};
      if(i===0)return say(scenes[10],()=>{
        note('blank');
        choose('From Jarrod','Wanna come over after school?',[
          ['Write him back',()=>say(scenes.borrow,finish)]]);
      });
      if(i===1)return say(scenes[11],()=>{
        note('blank');
        function answer(reply){
          s.reply=reply;note('written');fx('step');
          say([reply==='brian'?'sarah Yeah. He’s over at the court with Dante.':
            'sarah I’ll give it to him. Dante’s looking for you. He’s on the court.'],finish);
        }
        choose('Write back','Wanna come over after school?',[
          ['Yeah. I’ll bring the other controller.',()=>answer('pad')],['Yeah. Bryan too?',()=>answer('brian')]]);
      });
      if(i===2){
        const yard=()=>expedition('yard','Two-hand touch',FarmSixYard,()=>{
          score.cue('school');
          say(['brian Hey. Can I talk to you guys over by the tree?'],finish);
        });
        if(s.hoop)return yard();
        return say(scenes[12],()=>playActivity('hoops','Basketball',FarmSixHoops.start,()=>{
          s.hoop=true;checkpoint();
          say(['stokes That’s six. Two-hand touch?',
            'jarrod Me, Jason and Bryan.',
            'stokes You can’t pick both of ’em.',
            '~450 brian He just did.'],yard);
        }));
      }
      say(scenes[13],()=>{
        score.cue('silence');note('changed');
        say(scenes.changed.slice(0,3),()=>{cinema=null;score.cue('oak');say(scenes.changed.slice(3),finish);});
      });
    }
    function concert(i){
      const finish=()=>complete(i);
      if(i===0){
        score.cue('silence');
        return playActivity('mixer','Light booth',FarmSixMixer.start,()=>{
          score.cue('tape');say(scenes.mixed,finish);
        });
      }
      if(i===2){
        menu('jam');heading('Mock trial','Jason & Jarrod');
        jam=FarmSixJam.start({controls,button,score,fx,stage:true,done(riff){
          jam=null;
          if(riff)s.riff=riff;
          finish();
        }});
        return;
      }
      if(i===1){
        // Both statements bear the same handwriting. Read in either order.
        const heard=new Set();
        function inspect(){
          if(heard.size===2){cinema=null;return say(scenes.copies,finish);}
          cinema={kind:'tapes',at:clock};
          const tracks=[['copy','Read the red file'],['master','Read the blue file']];
          choose('Wednesday','Evidence   ·   March 14, 2001',tracks.filter(([key])=>!heard.has(key)).map(([key,label])=>[label,()=>{
            heard.add(key);fx('click');score.cue('silence');
            cinema={kind:'tapes',at:clock,playing:key};
            say(scenes[key],inspect);
          }]));
        }
        return inspect();
      }
      finish();
    }
    function graduation(i){
      if(i===3)return playActivity('photo','Class photo',FarmSixPhoto.start,()=>{
        fx('click');say(scenes.printed,()=>complete(i));
      });
      if(i===0)return choose('Lunch','Jarrod slides his tray over.',[
        ['Make room for GPT',()=>say(['jarrod There’s Bryan. Where’s he going with the camera?'],()=>complete(i))],
        ['Offer GPT a sandwich',()=>say(['gpt I don’t eat.', 'jason It’s chicken.', '~450 gpt Yeah, I’ll take one.'],()=>complete(i))]]);
      complete(i);
    }
    function hall(i){
      if(i===0)return playActivity('distance','Modernity',FarmSixDistance.start,()=>complete(i));
      if(i===1)return choose('Incoming call','Jarrod   ·   Friday at 5:59 PM',[
        ['Pick up',()=>say(scenes.pickup,()=>complete(i))]]);
      if(i===2)return expedition('exchange','The exchange',FarmSixExchange,()=>complete(i));
      if(i===3)return treasure(i,field);
      complete(i);
    }
    function trigger(i){
      if(mode!=='field'||!spot(i))return;
      const p=spot(i),id=memory(i);menu('event');checkpoint();
      if(p.key)return schoolFight(p.encounter,null,p.key);
      if(p.scene==='classmate'){
        const line=['molly I’ve got to get to class.', 'sarah Hang on, I’m getting my stuff.',
          'dante You want to play?', 'brian I’ll be by the tree.'][i];
        return say([line],field);
      }
      if(['lunch','hall','picnic'].includes(p.scene)){
        const game=s.map===1?FarmSixLunch.middle:FarmSixLunch[p.scene==='lunch'?'high':p.scene];
        return expedition(s.map===1?'griseLunch':'hoggardLunch',p.name,game,field);
      }
      if(p.scene==='judy'||p.scene==='mandi'&&!has(2)){
        const id=p.scene;
        return say(scenes[id],()=>choose(p.name,'',[
          ['Come with us',()=>{s[id]=true;checkpoint();field();}],['See you later',field]]));
      }
      if(p.type==='talk')return say(scenes[p.scene],field);
      if(p.locked){
        const needs=points().filter(q=>!q.locked&&q.type!=='talk'&&q.type!=='chest'&&memory(q.i)!==43).map(q=>q.name);
        return choose(p.name,'Still waiting for '+needs.join(', ')+'.',[['Show me',guide],['Back',field]]);
      }
      if(p.type==='chest')return treasure(i,field);
      if(p.type==='enemy'||p.type==='boss')return challenge(i,p);
      if(p.type==='gate'){
        if(id===29){
          if(s.wins.includes(11))return nextYear();
          const trailer=()=>expedition('trailer','Miss Trainer',FarmSixTrailer,nextYear);
          if(s.backstage?.completed)return trailer();
          return expedition('backstage','Backstage',FarmSixBackstage,()=>say(scenes[29],trailer));
        }
        if(id===39&&!s.wins.includes(11)){s.judy=true;return say(scenes[39],()=>storm(i));}
        return say(id===39?scenes.crossed:scenes[id],()=>{mark(i);travel(s.map+1);});
      }
      if(p.type==='friend'){
        if(id===52)cinema={kind:'still',at:clock};
        const lines=[...scenes[id]];
        if(id===51&&s.message==='pizza')lines.unshift('mei Bunny. Sauce in your beard.');
        const finish=()=>say(lines,()=>{
          if(id===52)cinema=null;
          if(i===2&&!s.ended)return paradox();
          mark(i);
          if(i===2){s.ended=true;save();credits();}
          else field();
        });
        if(id===51)return say(scenes.sofa,()=>choose('The white sofa','Jarrod hands you a controller.',[
          ['Play Zero Rings',()=>rematch(finish)],['Scoot over',finish]]));
        return finish();
      }
      if(memories[id])score.cue(memories[id]);
      if(s.map===1)return schoolDay(i);
      if(id===42&&s.exchange)return hall(i);
      if(id===32){
        const letters=()=>expedition('post','The mail room',FarmSixPost,()=>say(scenes[32],()=>{
          delete s.wear.mandi;complete(i);
        }));
        if(s.post||s.garden?.completed)return letters();
        const cut=()=>expedition('garden','The back way',FarmSixCut,letters);
        if(s.garden)return cut();
        return say(scenes.beansAgain,cut);
      }
      const proceed=s.map===2?concert:s.map===3?graduation:hall;
      say(scenes[id],()=>proceed(i));
    }
    function challenge(i,p){
      const n=p.encounter,begin=()=>fight(i,n);
      if(n===10)return approach(begin);
      if(n===11)return storm(i); // A pre-0.135 save already past the concert.
      if(n===2||n===5||n===8||n===9)return say(scenes[memory(i)],begin);
      begin();
    }
    function travel(index){
      s.map=index;s.xy=null;s.seen=0;walk=null;near=null;save();fx('warp');enter();
    }
    function enter(){
      // Four-track saves retain their tapes. Let players take the new path
      // explicitly from the old end card. Never throw away a year in progress.
      if(s.ended)return credits();
      if(s.map===4&&s.wins.includes(10)&&!s.callPending)return travel(5);
      // Old saves may have just stepped through the gate before the next map loaded.
      if(s.map<4&&has(9))return travel(s.map+1);
      if(s.map===4){FarmSixReveal.preload();FarmSixMall.preload();}
      const [x,y]=s.xy||FarmSixPlaces.get(s.map).spawn;
      walk=FarmSixWalk.create({index:s.map,x,y,points,trigger,nearby,cast,roam:()=>!s.express});
      lights=s.map===4?(s.stretched?12:0):0;
      header();score.cue(themes[s.map]);menu('arrive');
      if(s.street){
        roomCast.dress(homeLead(),FarmLife.get('streetLook',{}));
        return fight(null,52,leave);
      }
      if(s.atNameless)return nameless();
      if(s.atCollege)return college();
      if(s.joining)return s.split?separate():recruit();
      if(s.callPending)return friday();
      if(s.map===2&&s.trailer&&!s.trailer.completed&&goal()===9){field();return trigger(9);}
      if(s.map===3&&s.garden?.inside&&!s.garden.completed&&goal()===2){
        field();return trigger(2);
      }
      if(s.seen===s.map)return field();
      say(scenes['arrive'+s.map],()=>{
        greeting=null;
        s.seen=s.map;checkpoint();
        if(s.map===4&&s.split)return say(scenes.aside,field);
        field();
      },s.map===3?line=>{greeting={line,at:clock};}:null);
    }

    function storm(i){
      menu('storm');setCaption('The black cloud');
      heading('The black cloud',s.map===3?'Hoggard · Last bell':'The amphitheater');
      score.cue('silence');
      const film=cinema={kind:'storm',at:clock};
      const line=document.createElement('div');
      line.className='six-wind';controls.append(line);
      film.wind=()=>{
        if(film.playing)return;
        film.playing=true;
        line.textContent='The dark wind begins to blow.';
        score.cue('boss',true);
      };
      const begin=()=>{
        if(mode!=='storm'||cinema!==film)return;
        const skipped=!film.playing;
        film.wind();film.hold=true;mode='summoned';
        say(skipped?['cloud '+line.textContent,...scenes.cloud]:scenes.cloud,()=>fight(i,11));
      };
      film.end=begin;
      button(controls,'Skip entrance',begin);
    }
    function montage(kind,then){
      menu('montage');
      heading(kind==='years'?'Fast forward':'Christmas break',kind==='years'?'2001 – 2005':'Wilmington   ·   2026');
      const film=cinema={kind:'montage',cut:kind,at:clock,end(){
        if(cinema!==film||mode!=='montage')return;
        cinema=null;then();
      }};
      button(controls,'Skip montage',film.end);
    }
    function nextYear(){
      setCaption();cinema=null;
      say(scenes.rewind,()=>montage('years',()=>{mark(9);travel(3);}));
    }
    function nameless(){
      s.atNameless=true;s.atCollege=false;checkpoint();
      expedition('nameless','The Nameless',FarmSixNameless,()=>{
        s.atNameless=false;s.ended=true;s.split=false;checkpoint();
        score.cue('home');credits();
      });
    }
    function college(){
      s.atCollege=true;
      s.college??={lead:homeLead()};
      for(const [id,patch] of Object.entries(s.college.clothes||{}))roomCast.dress(id,patch);
      checkpoint();
      expedition('college','College',FarmSixCollege,()=>{
        s.atCollege=false;
        for(const id of Object.keys(s.college.clothes||{}))roomCast.dress(id,null);
        // Older saves that were split at the last bell still need to
        // hear the first ending before the center of the tape can open.
        if(s.map<5){mark(9);return travel(4);}
        s.atNameless=true;checkpoint();reel(true,nameless);
      });
    }
    function firstDay(){
      // The role is entirely local to the cartridge. Jarrod and GPT can
      // lead a run without being assigned a household login.
      const follow=lead=>{
        s.atCollege=true;s.college={lead};mark(2);checkpoint();reel(false,college);
      };
      const current=homeLead(),who=id=>id==='mei'?'Mei Mei':names[id];
      const others=()=>choose('First day','Whose part do you want to play first?',
        [...FarmSixCollegeGrid.core.map(id=>[who(id),()=>follow(id)]),['Back',firstDay]]);
      choose('College','Everyone gets a different first day. You’ll find the others when you finish yours.',[
        ['Follow '+who(current),()=>follow(current)],['Follow someone else',others]]);
    }
    function reel(reunion,then){
      menu('record');setCaption();score.cue('silence');
      heading(reunion?'Eight callers':'College',reunion?'Wilmington · 5:59 PM':'First days');
      if(reunion)fx('click');else fx('warp');
      const record=FarmSixRecord.create(reunion,s.riff?.length?s.riff:[52,55,59,57],fx,s.college?.tracks);
      const film=cinema={kind:'record',at:clock,record,end(){
        if(cinema!==film||mode!=='record')return;
        cinema=null;fx('click');then();
      }};
      button(controls,'Skip',film.end);
    }
    function separate(){
      menu('rift');heading('The last bell','Hoggard · 3:14 PM');setCaption();
      hint('The cord pulls tight.');
      score.cue('portal');fx('warp');
      const film=cinema={kind:'rift',at:clock,end(){
        if(cinema!==film||mode!=='rift')return;
        cinema=null;recruit();
      }};
      button(controls,'Skip',film.end);
    }
    function recruit(){
      menu('harvest');setCaption('The amphitheater');
      cinema={kind:'harvest',at:clock};
      say(s.split?scenes.harvest:scenes.legacy,()=>{
        score.cue('tape');
        say(scenes.beans,()=>{
          const onward=()=>{
            delete s.joining;cinema=null;
            setCaption();
            if(s.map===3){mark(9);return travel(4);}
            checkpoint();
            if(s.map===2)return nextYear();
            field();
          };
          choose('YHWH joined the party','Sunflower seeds added to Snacks. Plant Seed marks a foe. Harvest heals the party.',[
            ['Continue',onward],['Equip YHWH',()=>bag(onward,'yhwh')]]);
        });
      });
    }
    function approach(begin){
      function reveal(){
        menu('reveal');setCaption('The mirror');score.cue('hood');
        const entrance=cinema={kind:'reveal',at:clock};
        hint('The torches go out. A voice carries across the room.');
        const start=()=>{
          if(cinema!==entrance||mode!=='reveal')return;
          cinema.frozen=true;mode='boss';
          const still=(kind,lines,next)=>{
            cinema={kind,at:clock};
            say(lines,next);
          };
          const identifications=()=>{
            mode='boss';
            const finish=()=>{cinema=null;setCaption();s.revealed=true;save();begin();};
            const challenge=()=>still('modernity',scenes.final,finish);
            const party=()=>{fx('click');still('snapshot',scenes.accomplices,challenge);};
            const partner=()=>still('girlfriend',scenes.partner,party);
            still('modernity',scenes.unmasked,partner);
          };
          say(scenes.hood,()=>{
            fx('warp');
            if(matchMedia('(prefers-reduced-motion: reduce)').matches)return identifications();
            menu('reveal');
            const film=cinema={kind:'unmask',at:clock,end(){
              if(cinema===film&&mode==='reveal')identifications();
            }};
            button(controls,'Skip reveal',film.end);
          });
        };
        cinema.end=start;
        button(controls,'Skip entrance',start);
      }
      if(s.revealed)return begin();
      if(s.stretched)return reveal();
      score.cue('distance');fx('warp');
      menu('stretch');
      hint('December 2026    /    Six feet to go');
      cinema={kind:'stretch',at:clock,from:walk.position()[1],end:()=>{
        cinema=null;mode='boss';
        say(scenes.stretch,()=>{
          s.stretched=true;checkpoint();setCaption();
          score.cue('silence');
          choose('Jarrod','“Who called who?”',[
            ['Face the man in the hood',reveal],
            ['Check the party',()=>{cinema=null;bag(reveal);}]]);
        });
      }};
    }
    function friday(){
      menu('reunion');setCaption();
      say(scenes.won.slice(0,2),()=>{
        choose('Friday   ·   5:59 PM','Jarrod   ·   Mobile',[
          ['Call Jarrod',()=>say([...scenes.won.slice(2),...scenes[s.message==='pizza'?'pizza':'door']],()=>{
            montage('wednesday',()=>{s.callPending=false;s.reunion=true;setCaption();travel(5);});
          })]]);
      });
    }
    function fight(i,n,after,route=false,patrol=null){
      checkpoint();menu('battle');cinema=null;setCaption();
      const skirmish=i===null&&!route;
      const title=i===null?FarmSixBattle.name(n):n===10?'Epstein':n===11?'YHWH':place()[2][i];
      const number=s.wins.length+(s.fights||0)+1;
      heading(title,skirmish?'Encounter  ·  Lv '+level():'Wait mode   ·   Lv '+level()+'   ·   Battle '+number);
      score.cue(bosses[n]||'battle');
      const background=n===11?FarmSixStorm.arena:suspended?.backdrop?suspended.backdrop:s.map<=3?walk.backdrop:(ctx,t)=>FarmSixPlaces.arena(ctx,s.map,t,12);
      battle=FarmSixBattle.start({canvas,controls,party:party(),encounter:n,background,skirmish,round:s.skirmishes||0,sunflower:s.wins.includes(11),
        extraSnack:Number(!!(n>=9&&n<=10&&s.exchange?.bonus))+Number(!!s.griseLunch?.ate)+Number(!!s.hoggardLunch?.ate),
        extraBond:fullPage()||s.map>=4&&s.garden?.stars===3||(s.map===1&&s.yard?.bonus)||(s.map===2&&s.backstage?.bonus)||(s.map>=3&&s.post?.keepsakes>0),
        victory:n<10||skirmish||route?()=>score.cue('victory',true):null,
        finalPhase(){score.cue('last');},
        finish:({win,fled})=>{
        battle=null;menu('result');
        if(skirmish){
          if(win){
            if(patrol)(s.patrols??=[]).push(patrol);
            s.skirmishes=(s.skirmishes||0)+1;
            if(!s.signatures)s.signatures=[];
            if(!signed(n))s.signatures.push(n);
          }else if(!fled)s.falls++;
          checkpoint();
          if(after&&(win||fled||s.atCollege||s.street)){if(!s.atCollege)score.cue(themes[s.map]);return after();}
          return field();
        }
        if(!win){
          s.falls++;save();score.cue('lost');
          const again=()=>fight(i,n,after,route);
          if(s.atCollege)return choose('Time slips','You wake up just before the fight.',[
            ['Try again',again],['Save and leave',leave]]);
          function regroup(){
            menu('result');
            choose('Time slips','You wake just before the fight, with every memory intact. Brace builds two Bond. Mei’s Double revives fallen friends.',[
              ['Try again',again],['Change gear',()=>bag(regroup)],['Regroup on the map',()=>{suspended?.stop();suspended=null;if(s.garden?.inside)s.garden.inside=false;checkpoint();field();}]]);
          }
          return regroup();
        }
        if(route){
          s.fights=(s.fights||0)+1;
          if(schoolList().includes(n)&&!signed(n))(s.signatures??=[]).push(n);
          after();checkpoint();return;
        }
        const before=level(),old=weapon();
        if(!s.wins.includes(n))s.wins.push(n);
        if(n===10)s.callPending=true;
        if(n===11){
          // Keep 46 as the storm milestone for older saves. On the new
          // route, save the split before the film so a reload can resume it.
          if(!s.done.includes(46))s.done.push(46);
          s.joining=true;s.split=s.map===3;delete s.wear.judy;checkpoint();
          return s.split?separate():recruit();
        }
        const found=n===9&&s.split;
        if(found)s.split=false;
        mark(i);
        if(n===10)return friday();
        if(found){
          lights=6;score.cue('tape');
          return say(scenes.found,field);
        }
        if(n===9)lights=6;
        score.cue(themes[s.map]);
        const line=before===level()?'The party catches its breath.':'Everyone reached level '+level()+'.';
        choose('Time reclaimed',line+(old!==weapon()?' New weapons for the whole party! Power +4.':' All HP restored.'),[
          ['Continue',field],['Party and gear',()=>bag(field)]]);
      }});
    }
    function paradox(){
      const checks=new Set();
      function inspect(){
        if(checks.size===2){
          score.cue('portal');fx('warp');
          cinema={kind:'label',at:clock};
          return say(scenes.nextWednesday,()=>{
            choose('Wednesday   /   Slot 2','Luna   ·   Roland Grise, October 2000',[
              ['Ask Luna',finish],['Listen again',()=>{score.cue('silence');say(scenes.incoming,finish);}]]);
          });
        }
        const choices=[
          ['Look at Luna’s boots',scenes.boots],
          ['Check the call log',scenes.missed]
        ];
        choose('Jarrod’s room','Friday   /   5:59 PM',choices.filter(([label])=>!checks.has(label))
          .map(([label,lines])=>[label,()=>{checks.add(label);say(lines,inspect);}]));
      }
      function finish(){
        score.cue('tape');
        cinema={kind:'splice',at:clock};
        say(scenes.splice,()=>{
          cinema=null;setCaption();
          if(!s.college)return firstDay();
          mark(2);
          if(s.college.completed)return reel(true,nameless);
          s.atCollege=true;checkpoint();
          reel(false,college);
        });
      }
      score.cue('silence');inspect();
    }
    function credits(){
      if(!walk){
        const [x,y]=s.xy||FarmSixPlaces.get(5).spawn;
        walk=FarmSixWalk.create({index:5,x,y,points,trigger,nearby,cast});
      }
      menu('ending');score.cue('credits');heading('Six Feet Apart','Christmas break  ·  2026');
      const day=s.nameless?.duet?.day||'Wednesday';
      function readLabel(){
        if(!s.nameless?.completed)return say([...scenes[52],...scenes.nextWednesday],credits);
        const [label,seats]=FarmSixNameless.sticker(day,s.nameless.duet?.seats);
        choose(seats||day+' · The other Friday',label,[['Back',credits]]);
      }
      choose('A good '+day,s.wins.length+' battles'+encounters()+'   ·   '+s.items.length+' keepsakes   ·   '+s.falls+' defeats.  The label on the cartridge is still wet.',[
        ...(!s.nameless?.completed?[[s.college?.tracks?.length>=8?'The Nameless':'Continue to the college board',()=>{
          s.ended=false;s.atCollege=true;s.college??={lead:homeLead()};
          s.college.board=!!s.college.tracks?.length;s.college.completed=false;college();
        }]]:[]),
        ['Go home',leave],['Play Zero Rings',()=>rematch(credits)],['Jarrod’s studio',()=>tape(credits)],['Read the label again',readLabel],['Erase the local print and notes',()=>choose('Clear the notes and picture on this device?','The game save and music stay here.',[
          ['Keep them',credits],['Erase notes and photo',()=>{outside.erase();credits();}]])],['Play again',()=>{
          choose('Rewind the cartridge?','Your reunion stays in the world. Start the adventure again from the first phone call?',[
            ['Keep this ending',credits],['Rewind',()=>{
              Object.assign(s,{phase:'start',map:0,xy:null,done:[],items:[],wins:[],wear:{},falls:0,ended:false,
                atNameless:false,nameless:null,hoop:false,trailer:null,mandi:false,judy:false,griseLunch:null,hoggardLunch:null,college:null,atCollege:false,split:false,joining:false,yard:null,garden:null,exchange:null,backstage:null,post:null,fights:0,skirmishes:0,signatures:[],notes:{},patrols:[],cloudLine:0,tutorial:false,reply:null,riff:null,stretched:false,revealed:false,seen:0});
              save();opening();
            }]]);
        }]]);
    }
    function draw(t,dt,play,speaker){
      if(closed||battle||!walk)return;
      if(play)clock+=dt;
      if(cancelLook&&suspended){suspended.draw(d,clock,false);return;}
      if(jam){FarmSixPlaces.wings(d,clock,s.map);return jam.draw(d,clock,play);}
      const film=cinema,age=film?clock-film.at:0;
      if(film&&film.kind!=='paper'&&film.kind!=='tapes')FarmSixPlaces.wings(d,clock,s.map);
      if(film?.kind==='splice'&&speaker==='clock')film.developed=true;
      if(film?.kind==='still'||film?.developed){
        walk.draw(d,clock,dt,false,speaker,lights);
        FarmSixVisitor.friday(d,age,!!film.developed);return;
      }
      if(film?.kind==='label'||film?.kind==='splice'){
        walk.draw(d,clock,dt,false,speaker,lights);
        FarmSixPaper.label(d,age);return;
      }
      if(film?.kind==='tapes'){
        walk.draw(d,clock,dt,false,speaker,lights);
        FarmSixPaper.tapes(d,age,film.playing);return;
      }
      if(film?.kind==='paper'){
        walk.draw(d,clock,dt,false,speaker,lights);
        FarmSixPaper.draw(d,film.state,age,s.reply);
        return;
      }
      if(film?.kind==='montage'){
        FarmSixMontage.draw(d,film.cut,Math.min(age,9.6));
        if(age>=9.6)film.end();
        return;
      }
      if(film?.kind==='storm'){
        FarmSixStorm.entrance(d,Math.max(film.hold?9:0,age));
        if(age>=5)film.wind();
        if(!film.hold&&age>=9)film.end();
        return;
      }
      if(film?.kind==='record'){
        film.record.draw(d,age);
        if(age>=film.record.end)film.end();
        return;
      }
      if(film?.kind==='rift'){
        FarmSixStorm.rift(d,age);
        if(age>=5.2)film.end();
        return;
      }
      if(film?.kind==='harvest'){
        FarmSixStorm.arena(d,age);
        // The gap at Jason’s shoulder is where Jarrod stood.
        for(const [id,x,y] of [['ramya',46,136],['jarrod',106,133],['jason',159,154],['mei',63,181],['luna',112,179],['yhwh',253,146]]){
          if(id==='jarrod'&&s.split)continue;
          d.save();d.translate(x,y);d.scale(2,2);
          FarmSixArt.draw(d,id,0,0,clock,{face:id==='yhwh'?'left':'right',pose:id===speaker?'talk':'idle'});
          d.restore();
        }
        return;
      }
      if(film?.kind==='snapshot'){
        FarmSixMall.together(d,matchMedia('(prefers-reduced-motion: reduce)').matches?1:age);
        return;
      }
      if(film?.kind==='modernity'||film?.kind==='girlfriend'){
        FarmSixMall.reveal(d,film.kind);
        return;
      }
      if(film?.kind==='reveal'){
        const end=FarmSixReveal.entrance;
        FarmSixReveal.draw(d,film.frozen?end:Math.min(age,end));
        if(!film.frozen&&age>=end)film.end();
        return;
      }
      if(film?.kind==='unmask'){
        FarmSixReveal.draw(d,FarmSixReveal.entrance+age);
        if(age>=FarmSixReveal.unmask)film.end();
        return;
      }
      if(film?.kind==='stretch')walk.moveTo(256,Math.round(film.from+Math.min(1,age/3)*(380-film.from)));
      if(s.map===4&&!film){
        const path=Math.min(6,Math.max(0,Math.floor((603-walk.position()[1])/53)));
        const count=Math.max(path,2*[0,1,2].filter(has).length);
        if(lights<count){lights++;fx('note',54+lights*2);}
      }
      if(mode==='guide')return walk.overview(d,clock,goal());
      const visitor=greeting&&FarmSixRobot.entrance(greeting.line,clock-greeting.at);
      walk.draw(d,clock,dt,play&&mode==='field'&&root.dataset.six==='field',speaker,lights,visitor);
      if(film?.kind==='stretch'){
        d.fillStyle='#21122bcd';d.fillRect(104,14,144,31);
        d.textAlign='center';d.font='20px "Ancestral Pixel",monospace';d.fillStyle='#ffe8a9';
        const month=Math.min(12,Math.floor(age*4));
        d.fillText(new Date(2026,11+month,1).toLocaleDateString('en-US',{month:'short',year:'numeric'}),176,36);
        if(age>3.25)film.end();
      }
    }
    function input(key,source=key){
      if(outside?.active())return key==='back'?outside.back():true;
      if(cancelLook&&key==='back'){cancelLook();return true;}
      if(jam)return jam.input(key,source);
      if(battle)return battle.input(key);
      if(mode==='field'){
        if(key==='back')pause();
        else if(key==='ok')press('action');
        else{held.set(source,key);steer();}
        return true;
      }
      if(key==='back'&&mode==='yearbook'){guide();return true;}
      if(key==='back'&&mode==='bag'){returnFromBag();return true;}
      if(key==='back'&&mode==='help'){returnFromHelp();return true;}
      if(key==='back'&&['guide','camp'].includes(mode)){field();return true;}
      return false;
    }
    function up(key){jam?.up?.(key);if(held.delete(key))steer();}
    function tap(e){
      const r=canvas.getBoundingClientRect();
      const x=(e.clientX-r.left)*canvas.width/r.width-(canvas.sixLeft||0),y=(e.clientY-r.top)*canvas.height/r.height-(canvas.height-216)/2;
      if(cancelLook)return;
      if(jam)return jam.tap?.(x,y);
      if(mode==='field')walk.tap(x,y);
      else if(mode==='guide')field();
    }
    function step(x,y,tapped){
      if(!puzzle)return walk?.step(x,y);
      if(puzzle.step)return puzzle.step(x,y);
      // Tile rooms move once on pointerdown. AT clicks have no pointer.
      if(!tapped){puzzle.dir(x,y);puzzle?.dir(0,0);}
    }
    function close(){closed=true;outside?.close();deck.hide();halt();jam?.stop();suspended?.stop();battle?.stop();}
    return {enter,draw,input,up,tap,halt,pause,close,prompt,steer,step,press,snapshot(){if(jam?.snapshot)jam.snapshot();else if(walk&&!s.atCollege&&!s.atNameless)s.xy=walk.position();},playScene:i=>trigger(i)};
  }
  return {create};
})();

