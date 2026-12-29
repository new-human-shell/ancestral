/* The party lives entirely inside the cartridge. A reload in a battle or a
   puzzle returns to the field with the last earned rewards intact. */
'use strict';
window.FarmSixWorld=(()=>{
  const names={jason:'Jason',ramya:'Ramya',mei:'Mei',luna:'Luna',jarrod:'Jarrod',gpt:'GPT',yhwh:'YHWH'};
  const gear={
    pin:['Safety pin','25% less damage'],pick:['Guitar pick','25% more power'],
    bell:['Bicycle bell','40% more healing received'],watch:['Wristwatch','25% faster'],
    ribbon:['Red ribbon','Resists Delay']
  };
  const finds={14:'bell',15:'pin',24:'pick',25:'watch',34:'ribbon',35:'pick',43:'ribbon'};
  const themes=['','school','hoggard','future','hall','home'];
  const memories={12:'court',13:'oak',30:'table',31:'bridge',33:'fountain',40:'steps',42:'years',43:'archive'};
  const bosses={2:'guardian',5:'principal',8:'dustbin',9:'lastcall',10:'final',11:'boss'};
  const arms=['Kitchen steel','Live wire','Silverware'];
  function create({s,save,root,controls,canvas,d,button,blank,choose,say,score,voice,fx,leave,heading,setCaption,opening}){
    const {places,scenes}=FarmSixStory,{tasks}=FarmSixPuzzles;
    let walk,battle,jam,near=null,nearButton,mode,clock=0,cinema=null,held='',closed=false;
    let lights=0;
    const place=()=>places[s.map],memory=i=>10*s.map+i,has=i=>s.done.includes(memory(i));
    // Save identity comes from the encounter, not the order of the map icons.
    // Existing cartridges already identify the last battle as 10.
    const cast=()=>Object.keys(names).filter(id=>{
      if(id==='gpt')return s.map>3||(s.map===3&&s.seen===3);
      if(id==='yhwh')return s.wins.includes(11);
      return true;
    });
    const level=()=>Math.min(6,1+Math.floor(s.wins.length*.46+s.done.filter(v=>tasks[v]).length*.08)+Number(s.items.length>=6));
    const weapon=()=>s.wins.includes(9)?2:s.wins.includes(4)?1:0;
    const party=()=>cast().map(id=>({id,level:level(),weapon:weapon(),accessory:s.wear[id]||null}));
    const spot=i=>points().find(p=>p.i===i);
    const checkpoint=()=>{if(walk)s.xy=walk.position();save();};
    function points(){
      const m=s.map;
      return place()[2].flatMap((name,i)=>{
        if(has(i))return [];
        let type='memory',encounter,locked=false;
        if(m<4){
          if(i===4||i===5)type='chest';
          if(i>=6&&i<=8){
            type=i===8?'boss':'enemy';encounter=(m-1)*3+i-6;
            locked=i===8&&![0,1,2,3,6,7].every(has);
          }
          if(i===9){type='gate';locked=!has(8);}
        }else if(m===4){
          if(i>=4){
            type='boss';encounter=i+5;
            locked=i===4?![0,1,2].every(has):i===6?!has(4):!has(6);
          }
        }else{type='friend';locked=i===2&&!(has(0)&&has(1));}
        return [{name,type,i,locked,encounter}];
      });
    }
    const status=()=>s.map<4?(has(8)?'Step through the gate':
      [0,1,2,3].filter(has).length+' / 4 memories    ·    '+[6,7].filter(has).length+' / 2 patrols'):
      s.map===4?(has(6)?'Enter the ring':has(4)?'Face the black cloud':([0,1,2].filter(has).length+' / 3 seals   ·   Reach the stairs')):
      s.ended?'A good Wednesday':'Make a memory together';
    function header(){heading(place()[0],place()[1]+'  ·  Lv '+level());}
    function row(){
      const el=document.createElement('div');el.className='six-row';controls.append(el);return el;
    }
    function hint(text){
      const el=document.createElement('p');el.textContent=text;controls.append(el);return el;
    }
    function mark(i){
      if(!has(i))s.done.push(memory(i));
      near=null;nearButton=null;checkpoint();
    }
    function halt(){held='';walk?.stop();}
    function menu(state){
      halt();mode=state;blank(state);nearButton=null;
    }
    function nearby(i){
      near=i;
      if(nearButton)nearButton.textContent=spot(i)?.name||'Find a trail';
    }
    function guide(){
      menu('guide');
      const pending=points().sort((a,b)=>Number(a.locked)-Number(b.locked));
      hint('Pick a place to walk there.');
      const grid=row();grid.classList.add('six-list');
      for(const p of pending){
        const sym=p.locked?'◇':{chest:'▣',enemy:'!',boss:'★',memory:'◆',gate:'↗',friend:'♥'}[p.type];
        const b=button(grid,sym+'  '+p.name,()=>{field();walk.go(p.i);});
        b.dataset.waypoint=p.i;
        if(p.locked)b.classList.add('dim');
      }
      button(controls,'Back',field);
    }
    function hold(dir){if(mode!=='field')return;held=dir;walk.direction(dir);}
    function release(dir){if(dir===held){held='';walk.direction(null);}}
    function field(){
      if(closed)return;
      if(s.ended)return credits();
      menu('field');header();setCaption();score.cue(themes[s.map]);
      const a=document.createElement('div');a.className='six-nav';controls.append(a);
      const pad=document.createElement('div');pad.className='six-dpad';a.append(pad);
      for(const [dir,v] of [['up','▲'],['left','◀'],['down','▼'],['right','▶']]){
        const b=button(pad,v,()=>{});b.dataset.pad=dir;b.setAttribute('aria-label','Walk '+dir);
        b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);hold(dir);};
        b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>release(dir);
      }
      const right=document.createElement('div');right.className='six-right';a.append(right);
      const label=document.createElement('span');label.textContent=status();right.append(label);
      nearButton=button(right,'Find a trail',()=>spot(near)?trigger(near):guide(),'six-primary');
      nearby(near);
      button(right,'Map',guide).dataset.map='';button(right,'Party',()=>bag(field));
    }
    function bag(back,selected='jason'){
      menu('bag');const group=row();group.classList.add('six-roster');
      for(const id of cast()){
        const b=button(group,names[id],()=>bag(back,id),id===selected?'six-primary':'');
        const portrait=document.createElement('canvas');portrait.width=portrait.height=48;
        FarmSixArt.portrait(portrait.getContext('2d'),id,0,0,0,{look:'plain'});b.prepend(portrait);
      }
      hint('Lv '+level()+' · '+arms[weapon()]+'  +'+(weapon()*4)+(selected==='jarrod'&&!s.reunion?'  /  COVID':''));
      const curr=s.wear[selected];
      if(curr)hint(gear[curr].join('   ·   '));
      else hint(s.items.length?'Choose an accessory.':'Find a chest to equip accessories.');
      const list=row();
      for(const item of new Set(s.items)){
        const users=cast().filter(id=>s.wear[id]===item);
        const free=s.items.filter(v=>v===item).length-users.length;
        button(list,curr===item?'Remove '+gear[item][0]:gear[item][0]+(free?'':' · '+names[users[0]]),()=>{
          if(curr===item)delete s.wear[selected];
          else{
            if(!free)delete s.wear[users[0]];
            s.wear[selected]=item;
          }
          fx('find');save();bag(back,selected);
        });
      }
      if(selected==='yhwh')button(controls,'Talk to YHWH',()=>{
        const lines=FarmSixStory.cloudTalk,index=s.cloudLine||0;
        s.cloudLine=(index+1)%lines.length;save();
        say(lines[index],()=>bag(back,selected));
      }).dataset.cloudTalk='';
      button(controls,'Back',back,'six-primary');
    }
    const encounters=()=>s.skirmishes?' + '+s.skirmishes+' roaming':'';
    function playSong(back){
      menu('jam');heading('The white sofa','Jason & Jarrod');
      jam=FarmSixJam.start({controls,button,score,fx,done(){
        jam=null;header();score.cue('home');back();
      }});
    }
    function pause(){
      if(jam){jam.input('back');return true;}
      if(mode==='field'||mode==='guide'){
        checkpoint();menu('camp');
        choose('Camp  ·  '+place()[0]+'   ·   '+FarmSixQuest.progress(s)+'%',s.wins.length+' / 12 battles'+encounters()+'    ·    '+s.items.length+' / 7 keepsakes    ·    '+s.falls+' defeats',[
          ['Continue',field],['Party and gear',()=>bag(pauseMenu)],['How to play',help],['Save and leave',leave]]);
        return true;
      }
      if(mode==='puzzle'){field();return true;}
      return false;
    }
    function pauseMenu(){mode='field';pause();}
    function help(){
      say(['clock Tap the ground to walk, hold the arrows, or use Map to pick a destination. A gold diamond is a memory. A hollow one means you have unfinished business.',
        'clock Recover four memories and beat both patrols to reach the guardian. You can run from roaming enemies. Use Map to travel safely.',
        'clock Nobody attacks while you choose. Strike builds one Bond. Brace builds two and softens the next attack. A Double costs three. Watch the forecast.',
        'clock Every fight starts at full health, even after a defeat. You keep your equipment and all completed memories.'],field);
    }
    function treasure(i,back){
      const item=finds[memory(i)],who=cast().find(id=>!s.wear[id]);
      s.items.push(item);if(who)s.wear[who]=item;
      mark(i);fx('find');
      choose(gear[item][0],gear[item][1]+'. '+(who?names[who]+' puts it on.':'Added to the bag.'),[
        ['Keep going',back],['Change gear',()=>bag(back,who||'jason')]]);
    }
    function puzzle(i){
      const id=memory(i);menu('puzzle');score.cue(memories[id]||themes[s.map]);
      FarmSixPuzzles.start({id,root:controls,leave:field,done(){
        menu('reward');
        if(id===43)return treasure(i,field);
        const old=level();mark(i);fx('find');header();
        const messages={10:'The disk puts the two boys on the same bus route.',11:'The guitar leaves an A-shaped dent.',12:'Two trails lead from the gym to the oak.',13:'The save file has two names. They took turns.',
          20:'A note rings out from the world’s least comfortable instrument.',21:'Luna packs both boots. The party has acquired a pair.',22:'Somebody laughs just after the last chord.',23:'Admit one. There are five tiny names on the back.',
          30:'A spoon hits porcelain. For a second the room fills with voices.',31:'The bridge opens to foot traffic for the first time in centuries.',32:'The postman stays for tea.',33:'Luna raises her teaspoon. In the water it casts the shadow of a great sword.',
          40:'The first pair of torches catches.',41:'Six months fall off the clock.',42:'The staircase returns to its proper length.'};
        choose(tasks[id][2],messages[id]+(level()>old?'  Party level up!':''),[['Continue',field]]);
      }});
    }
    function trigger(i){
      if(mode!=='field'||!spot(i))return;
      const p=spot(i),id=memory(i);menu('event');checkpoint();
      if(p.locked){
        const needs=points().filter(q=>!q.locked&&q.type!=='chest'&&memory(q.i)!==43).map(q=>q.name);
        return choose(p.name,'Still waiting for '+needs.join(', ')+'.',[['Show me',guide],['Back',field]]);
      }
      if(p.type==='chest')return treasure(i,field);
      if(p.type==='enemy'||p.type==='boss')return challenge(i,p);
      if(p.type==='gate'){
        const remaining=points().filter(q=>q.type==='chest').length;
        const depart=()=>say(scenes[id],()=>{cinema=null;mark(i);travel(s.map+1);});
        const go=()=>{
          if(id!==19)return depart();
          cinema={kind:'bus',stage:0,at:clock};
          const sit=lines=>{
            cinema={kind:'bus',stage:2,at:clock};
            say(lines,depart);
          };
          choose('The late bus','Jason stops beside the seat.',[
            ['Move the backpack',()=>sit(scenes.offer)],
            ['Ask if you can sit down',()=>sit(scenes.ask)]]);
        };
        return remaining?choose(p.name,'There '+(remaining===2?'are two unopened chests':'is one unopened chest')+' here. You can keep going without them.',[
          ['Stay a little longer',guide],['Leave this year',go]]):go();
      }
      if(p.type==='friend'){
        const lines=[...scenes[id]];
        if(id===51&&s.message==='pizza')lines.unshift('mei You have sauce in your beard. Here, let me get it.');
        const finish=()=>say(lines,()=>{
          mark(i);
          if(i===2){s.ended=true;save();credits();}
          else field();
        });
        if(id===51)return say(scenes.sofa,()=>choose('The white sofa','Jarrod pulls up a stool.',[
          ['Play a few bars',()=>playSong(finish)],['Put the guitar down',finish]]));
        return finish();
      }
      if(memories[id])score.cue(memories[id]);
      say(scenes[id],()=>puzzle(i));
    }
    function challenge(i,p){
      const n=p.encounter,begin=()=>fight(i,n);
      if(n===10)return approach(begin);
      if(n===11)return say(scenes.cloud,begin);
      if(n===2&&!s.tried){
        setCaption('The Hall Pass');score.cue('trial');
        return FarmSixTrial.start({say,choose,done(){
          s.tried=true;save();setCaption();say(scenes[18],begin);
        }});
      }
      if(n===2||n===5||n===8||n===9)return say(scenes[memory(i)],begin);
      if(!s.wins.length&&!s.tutorial){
        s.tutorial=true;save();
        return say(['jarrod Hold up. In here, if you don’t pick a move, everybody waits. Even the bad guys.',
          'ramya Strike earns one Bond. Brace earns two and protects you. Get three and pick Double to work together.',
          'mei My Double gets everybody back on their feet. Watch the forecast before you spend that Bond.'],begin);
      }
      begin();
    }
    function travel(index){
      s.map=index;s.xy=null;s.seen=0;walk=null;near=null;save();fx('warp');enter();
    }
    function enter(){
      if(s.ended)return credits();
      if(s.map===4&&s.wins.includes(10)&&!s.callPending)return travel(5);
      const [x,y]=s.xy||FarmSixPlaces.get(s.map).spawn;
      walk=FarmSixWalk.create({index:s.map,x,y,points,trigger,nearby,cast,encounter:n=>fight(null,n)});
      lights=s.map===4?(s.stretched?12:0):0;
      header();score.cue(themes[s.map]);menu('arrive');
      if(s.callPending)return friday();
      if(s.seen===s.map)return field();
      say(scenes['arrive'+s.map],()=>{
        s.seen=s.map;checkpoint();
        if(s.map===1)return choose('Keep the afternoon','Tap a gold spark or use Map to walk there. Recover four memories and face both patrols. Find chests for gear.',[
          ['Explore the school',field],['How to play',help]]);
        field();
      });
    }

    function approach(begin){
      function reveal(){
        menu('reveal');setCaption('The mirror');score.cue('hood');
        cinema={kind:'reveal',at:clock};
        hint('The torches go out. A voice carries across the room.');
        const start=()=>{
          if(mode!=='reveal')return;
          cinema.frozen=true;mode='boss';
          const still=(kind,lines,next)=>{
            cinema={kind,at:clock};
            say(lines,next);
          };
          say(scenes.hood,()=>{
            fx('warp');
            still('modernity',scenes.unmasked,()=>{
              still('girlfriend',scenes.partner,()=>{
                still('modernity',scenes.final,()=>{
                  cinema=null;setCaption();s.revealed=true;save();begin();
                });
              });
            });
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
          choose('December 2027','The hall grew another year. This time someone at the far end is walking toward you.',[
            ['Meet him halfway',reveal],['Check the party',()=>bag(reveal)]]);
        });
      }};
    }
    function friday(){
      menu('reunion');setCaption('Friday at six');
      say(scenes.won.slice(0,2),()=>{
        choose('Friday   ·   5:59 PM','Jarrod   ·   Mobile',[
          ['Call Jarrod',()=>say([...scenes.won.slice(2),...scenes[s.message==='pizza'?'pizza':'door']],()=>{
            s.callPending=false;s.reunion=true;setCaption();travel(5);
          })]]);
      });
    }
    function fight(i,n){
      checkpoint();menu('battle');cinema=null;setCaption();
      const skirmish=i===null;
      const title=skirmish?FarmSixBattle.name(n):n===10?'Modernity':n===11?'YHWH':place()[2][i];
      const number=n===11?11:n===10?12:n+1;
      heading(title,skirmish?'Encounter  ·  Lv '+level():'Wait mode   ·   Lv '+level()+'   ·   '+number+' / 12');
      let music=bosses[n]||'battle';
      score.cue(music);
      const background=s.map<=3?walk.backdrop:(ctx,t)=>FarmSixPlaces.arena(ctx,s.map,t,12);
      battle=FarmSixBattle.start({canvas,controls,party:party(),encounter:n,background,skirmish,sunflower:s.wins.includes(11),
        finalPhase(){music='last';score.cue(music);},
        court:on=>score.cue(on?'trial':music),
        clerk:text=>text?voice.readTranscript(text):voice.quiet(),finish:({win,fled})=>{
        battle=null;menu('result');
        if(skirmish){
          if(win)s.skirmishes=(s.skirmishes||0)+1;
          else if(!fled)s.falls++;
          checkpoint();return field();
        }
        if(!win){
          s.falls++;save();score.cue('lost');
          const again=()=>fight(i,n);
          choose('Time slips','You wake just before the fight, with every memory intact. Brace builds two Bond. Mei’s Double revives fallen friends.',[
            ['Try again',again],['Change gear',()=>bag(again)],['Regroup on the map',field]]);
          return;
        }
        const before=level(),old=weapon();
        if(!s.wins.includes(n))s.wins.push(n);
        if(n===10)s.callPending=true;
        mark(i);
        if(n===10)return friday();
        if(n===11){
          score.cue('hall');
          menu('harvest');cinema={kind:'harvest',at:clock};
          return say(scenes.harvest,()=>{
            cinema=null;
            say([...scenes.beans,...scenes.aside],()=>{
              choose('YHWH joined the party','Plant Seed marks one foe. Harvest restores the party. Use Bumper Crop with a partner to reap every mark.',[
                ['Continue',field],['Equip YHWH',()=>bag(field,'yhwh')]]);
            });
          });
        }
        if(n===9)lights=6;
        score.cue(themes[s.map]);
        const line=before===level()?'The party catches its breath.':'Everyone reached level '+level()+'.';
        choose('Time reclaimed',line+(old!==weapon()?' New weapons for the whole party! Power +4.':' All HP restored.'),[
          ['Continue',field],['Party and gear',()=>bag(field)]]);
      }});
    }
    function credits(){
      if(!walk){
        const [x,y]=s.xy||FarmSixPlaces.get(5).spawn;
        walk=FarmSixWalk.create({index:5,x,y,points,trigger,nearby,cast});
      }
      menu('ending');score.cue('credits');heading('Six Feet Apart','Christmas break  ·  2026');
      choose('A good Wednesday',s.wins.length+' battles'+encounters()+'   ·   '+s.items.length+' keepsakes   ·   '+s.falls+' defeats.  The label on the cartridge is still wet.',[
        ['Go home',leave],['Play a song with Jarrod',()=>playSong(credits)],['Read the label again',()=>say(scenes[52],credits)],['Play again',()=>{
          choose('Rewind the cartridge?','Your reunion stays in the world. Start the adventure again from the first phone call?',[
            ['Keep this ending',credits],['Rewind',()=>{
              Object.assign(s,{phase:'start',map:0,xy:null,done:[],items:[],wins:[],wear:{},falls:0,ended:false,
                skirmishes:0,cloudLine:0,tutorial:false,tried:false,stretched:false,revealed:false,seen:0});
              save();opening();
            }]]);
        }]]);
    }
    function draw(t,dt,play,speaker){
      if(closed||battle||!walk)return;
      if(play)clock+=dt;
      if(jam)return jam.draw(d,clock,play);
      const film=cinema,age=film?clock-film.at:0;
      if(film?.kind==='bus')return FarmSixBus.draw(d,age,film.stage);
      if(film?.kind==='harvest'){
        FarmSixPlaces.arena(d,4,clock,12);
        const k=Math.min(1,age/2.4);
        d.fillStyle='#15122c99';d.fillRect(0,0,352,216);
        const {ellipse,rect}=FarmArt.brush(d);
        const f=Math.sin(Math.PI*k);
        ellipse(176,165,44,8,'#08081f80');
        for(let i=0;i<9;i++)ellipse(176,113,35+i*7,42+i*5,'#ffdf5810');
        d.save();d.translate(176,161);
        if(k<.65){d.globalAlpha=Math.min(1,(.65-k)*5);d.scale(1.3,1.3);FarmSixArt.draw(d,'cloud',0,0,clock);}
        d.restore();
        if(k>.4){
          d.save();d.translate(176,161);d.scale(2.55,2.55);d.globalAlpha=Math.min(1,(k-.4)*6);
          FarmSixArt.draw(d,'yhwh',0,0,clock,{face:'down',look:'quest'});d.restore();
        }
        for(let j=0;j<72;j++){
          const a=j*2.4+age,r=18+f*(j%19)*4;
          rect(176+r*Math.cos(a),167-((j*19+age*52)%113),2,3,j%3?'#e4c05a':'#9ede73');
        }
        if(k>.47&&k<.6){d.fillStyle='#fff3d59c';d.fillRect(0,0,352,216);}
        return;
      }
      if(film?.kind==='modernity'||film?.kind==='girlfriend'){
        FarmSixMall.reveal(d,film.kind);
        return;
      }
      if(film?.kind==='reveal'){
        FarmSixReveal.draw(d,film.frozen?5.1:Math.min(age,5.1));
        if(!film.frozen&&age>=5.1)film.end();
        return;
      }
      if(film?.kind==='stretch')walk.moveTo(256,Math.round(film.from+Math.min(1,age/3)*(380-film.from)));
      if(s.map===4&&!film){
        const path=Math.min(6,Math.max(0,Math.floor((603-walk.position()[1])/53)));
        const count=Math.max(path,2*[0,1,2].filter(has).length);
        if(lights<count){lights++;fx('note',54+lights*2);}
      }
      walk.draw(d,clock,dt,play&&mode==='field',speaker,lights);
      if(film?.kind==='stretch'){
        d.fillStyle='#21122bcd';d.fillRect(104,14,144,31);
        d.textAlign='center';d.font='20px "Ancestral Pixel",monospace';d.fillStyle='#ffe8a9';
        const month=Math.min(12,Math.floor(age*4));
        d.fillText(new Date(2026,11+month,1).toLocaleDateString('en-US',{month:'short',year:'numeric'}),176,36);
        if(age>3.25)film.end();
      }
    }
    function input(key){
      if(jam)return jam.input(key);
      if(battle)return battle.input(key);
      if(mode==='field'){
        if(key==='back')pause();
        else if(key==='ok')nearButton.click();
        else hold(key);
        return true;
      }
      if(mode==='puzzle'&&controls.querySelector('[data-dir="'+key+'"]')){
        controls.querySelector('[data-dir="'+key+'"]').click();return true;
      }
      if(key==='back'&&['guide','camp','puzzle','bag'].includes(mode)){field();return true;}
      return false;
    }
    function up(key){
      const dir=({w:'up',a:'left',s:'down',d:'right',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'})[key];
      if(dir)release(dir);
    }
    function tap(e){
      if(mode!=='field')return;
      const r=canvas.getBoundingClientRect();
      walk.tap((e.clientX-r.left)*352/r.width,(e.clientY-r.top)*216/r.height);
    }
    function close(){closed=true;halt();jam?.stop();battle?.stop();}
    return {enter,draw,input,up,tap,halt,pause,close};
  }
  return {create};
})();
