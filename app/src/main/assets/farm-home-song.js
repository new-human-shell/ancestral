/* After the Oh. The first four dots stay in the kitchen. New takes and
   notes added at the five marks on the door never overwrite that scrap. */
'use strict';
window.FarmHomeSong=(()=>{
  const M=FarmHomeMusic,A=FarmHomeSongArt,S=FarmHomeSongStory;
  const {show,canvas,actions,animate,text,fine,get,set,event,open}=FarmPage;
  const read=()=>get('homeSong',{});
  const save=patch=>set('homeSong',{...read(),...patch});
  const family=()=>FarmLife.household&&!FarmLife.visiting;
  const air=()=>read().air,ages=[3,5,8,15,28],done=s=>[s.air,s.young,s.school,s.bass,s.record];
  const finished=s=>done(s).slice(0,4).every(Boolean);
  const clone=value=>JSON.parse(JSON.stringify(value));
  function summary(){
    const s=read();
    return {ready:!!s.air,title:s.air?.title||'',steps:s.air?[...s.air.steps]:[],child:!!s.young,taught:!!s.school,
      older:!!s.record,layers:done(s).filter(Boolean).length,ending:s.record?S.closing[s.record.ending][0]:'',
      shared:!!s.air&&!!s.shared};
  }
  function refrain(){
    const s=read();
    if(!s.home||!s.air)return null;
    // Fit eight strokes over two bars of 6. Let the last beat breathe.
    const slots=[0,1,3,4,6,7,9,10],song=Array(12).fill(null);
    s.air.steps.forEach((pitch,i)=>{song[slots[i]]=pitch;});
    return song;
  }
  function play(root){
    const s=read();
    if(!root||!s.shared||!s.air||s.silent)return false;
    return M.play(root,M.phrase(s.air.steps,'reed',.255),{external:true});
  }
  function mark(k,line){event('air-'+k,line);}
  const noteLine=steps=>steps.map(M.label).join(' · ');
  const story=(key,s)=>'<p class="hs-story"><b>'+esc(key)+'</b> '+esc(s)+'</p>';
  const region=(id,cls='')=>'<div data-hs="'+id+'" class="'+cls+'"></div>';
  const status='<p role="status" class="hs-advice"></p>';
  const button=(key,label,kind='',attr='')=>'<button type="button" data-hm="'+key+'" class="hs-key '+kind+'" '+attr+'>'+esc(label)+'</button>';
  const line=(rows,cls='')=>'<div class="hs-row '+cls+'">'+rows.map(row=>button(...row)).join('')+'</div>';
  const field=(key,placeholder,n,value='')=>'<input type="text" data-name="'+key+'" aria-label="'+esc(placeholder)+'" maxlength="'+n+'" placeholder="'+esc(placeholder)+'" value="'+esc(value)+'">';
  const row=u=>u.map((v,i)=>['cell'+i,String(v)]);
  const steps8=Array.from({length:8},(_,i)=>i);
  const keys=()=>line(row(M.letters),'hs-keys');
  const meter=(count=8)=>'<div class="hs-meter">'+Array.from({length:count},(_,i)=>'<i data-pulse="'+i+'"></i>').join('')+'</div>';
  const out=['Close the drawer',()=>closeModal(),'exit'];
  const hub=['Kitchen table',()=>travel('table'),'table'];
  const title=(part)=>S.pages[part].title;

  function travel(to,patch={}){
    M.stop();save({view:to,...patch});run();
  }
  function scene(heading,image,body='',choices=[],top=true){
    M.stop();
    const silent=read().silent;
    const bar='<div class="hs-top">'+(top?button('home','‹ Table'):'<b>'+(heading==='After the Oh'?'Five marks':'After the Oh')+'</b>')+
      button('silent',silent?'Sound off':'Sound on')+button('halt','Stop')+'</div>';
    const root=show(heading,'<div class="hs" data-score="mute">'+bar+
      canvas(A.width,A.height,image.alt||heading)+body+'</div>',choices,'home-song');
    const find=k=>root.querySelector('[data-hm="'+k+'"]');
    const area=k=>root.querySelector('[data-hs="'+k+'"]');
    const input=k=>root.querySelector('[data-name="'+k+'"]');
    const advice=t=>{const e=root.querySelector('.hs-advice');if(e)e.textContent=t;};
    const pressed=(k,yes)=>find(k)?.setAttribute('aria-pressed',String(!!yes));
    const bind=(key,fn)=>{const b=find(key);if(b)b.onclick=()=>fn();};
    const selectors=(group,n,current,choose)=>{
      for(let i=0;i<n;i++){
        pressed(group+i,i===current);bind(group+i,()=>choose(i));
      }
    };
    const c=root.querySelector('canvas'),kit=FarmPlacesArt.kit(c);
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame=0;
    const paint=patch=>{
      if(patch)Object.assign(image,patch);
      if(c.isConnected)A.draw(kit,image,frame,still?Math.floor(M.position(root)):M.position(root));
    };
    if(still)paint();
    else animate(root,(_,i)=>{frame=i;paint();},93);
    const touch=fn=>{c.classList.add('hs-touch');c.onclick=e=>{
      const b=c.getBoundingClientRect();fn((e.clientX-b.left)*A.width/b.width,(e.clientY-b.top)*A.height/b.height);
    };};
    const hotkeys=fn=>{
      root.addEventListener('keydown',e=>{
        if(e.isComposing||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea'))return;
        if(!/^[1-8]$/.test(e.key))return;
        e.preventDefault();e.stopPropagation();fn(Number(e.key)-1);
      });
    };
    function hear(piece,fn=null,end=null){
      const ok=M.play(root,piece,{silent:!!read().silent,onBeat:n=>{
        for(const cell of root.querySelectorAll('[data-pulse]')){
          const count=cell.parentNode.children.length;
          cell.classList.toggle('sounding',n>=0&&Number(cell.dataset.pulse)===n%count);
        }
        if(fn)fn(n);
        paint();
      },onStop:end});
      if(!ok)advice('The house is asleep. You can still use the pictures.');
      return ok;
    }
    bind('home',()=>travel(air()?'table':'start'));
    bind('halt',()=>M.stop());
    bind('silent',()=>{
      M.stop();save({silent:!read().silent});find('silent').textContent=read().silent?'Sound off':'Sound on';
    });
    return {root,find,area,input,advice,pressed,bind,selectors,paint,touch,hotkeys,hear};
  }

  function opening(){
    const {opening}=S.pages[0];
    const destination=read().destination;
    const p=scene(title(0),{view:'wash',alt:'Ramya standing between a washer and a steaming kettle.'},
      story('Luna at three',opening)+meter()+status,[
        ['Listen to the last spin',()=>p.hear(M.wash(M.home.map(v=>v!=null))),'play'],
        ['Catch the four knocks',()=>travel('wash'),'wash'],
        ['Mark’s record cabinet','mark','mark'],out],false);
    p.advice(destination==='tin'?'Mei’s tune stays in the red tin. Pick out the kitchen tune first, then play both together.':
      destination==='teen'?'Before Luna takes her part upstairs, she needs the notes she heard when she was three.':
      'Play uses sounds made on this device. The pictures tell the same story with the sound off.');
  }
  function washing(){
    const target=M.home.map(v=>v!=null),cells=read().knocks||[true,false,false,false,false,false,false,false];
    const p=scene('One shoe in the drum',{view:'wash',cells},
      text('The shoe knocks four times as the drum slows. Start on 1. The next knock comes one space later. Then two spaces later. Then three.')+
      region('hits','hs-hits')+meter()+status+line([['play','The washer'],['mine','My knocks']]),[
        ['Put the dots on paper',check,'check'],['Go back to the kettle',()=>travel('start'),'back']]);
    function refresh(){
      const target=p.area('hits');target.innerHTML=steps8.map(i=>button('hit'+i,String(i+1),cells[i]?'hs-yes':'')).join('');
      steps8.forEach(i=>{
        p.pressed('hit'+i,cells[i]);
        p.bind('hit'+i,()=>tap(i));
      });
      const at=cells.flatMap((v,i)=>v?[i]:[]);
      const gaps=at.slice(1).map((t,i)=>t-at[i]);
      p.advice(at.length+' / 4 knocks'+(gaps.length?'   ·   Gaps of '+gaps.join(', '):''));
      p.paint({cells});
    }
    function tap(i){
      if(i===0)return p.advice('The first knock is on 1.');
      cells[i]=!cells[i];save({knocks:cells});refresh();
      if(cells[i])p.hear(M.phrase([-7-i*.5],'knock',.15));else M.stop();
    }
    function check(){
      const bad=target.findIndex((v,i)=>v!==cells[i]);
      if(bad>=0)return p.advice((target[bad]?'A knock is missing on ':'Listen for a pause on ')+(bad+1)+'.');
      mark('washer','Ramya wrote down the last spin. One shoe, four dots and an “Oh!”');
      travel('scrap');
    }
    p.bind('play',()=>p.hear(M.wash(target)));
    p.bind('mine',()=>p.hear(M.wash(cells,false)));
    p.hotkeys(tap);refresh();
  }

  // Notes can be entered by tapping a square, tapping a letter, or using
  // 1–8 on a keyboard. The little rest on the eighth beat of the first
  // take is reserved. The second take is entirely the player's.
  function paper(original=true){
    const s=read(),draft=original?s.first||M.home:s.draft?.lead||s.air.steps;
    let sel=0,steps=[...draft];
    const history=[],lock=original;
    const p=scene(original?'The one dry corner':'The pencil side',{view:'keys',steps,sel,lock,
      alt:'Eight columns, low D at the bottom, high D at the top. Tap a note to put it on this beat.'},
      (original?text('“The last sound was somebody saying Oh!” Keep one beat for what happens after. You can move any of the other dots.'):
        fine('A second version. The first page stays under the kettle.'))+
      region('strip','hs-hits')+keys()+status+
      line([['play','Play'],['rest','Rest'],['undo','Undo'],['restore','Original']])+
      (original?field('title','Name this little song',28,s.name||''):''),
      [[original?'Leave a beat open':'Play it with someone',keep,'keep'],[original?'Check the knocks':'Leave it in pencil',()=>travel(original?'wash':s.cutting?'final':'duet'),'back']],!original);
    const input=p.input('title');
    if(input)input.oninput=()=>save({name:input.value});
    function update(){
      const strip=p.area('strip');
      strip.innerHTML=steps.map((v,i)=>button('slot'+i,M.label(v),i===7&&lock?'hs-lock':'',
        'aria-label="Beat '+(i+1)+', '+M.nameFor(v)+'"')).join('');
      p.selectors('slot',8,sel,i=>{sel=i;update();});
      p.selectors('cell',8,M.scale.indexOf(steps[sel]),k=>place(M.scale[k]));
      p.paint({steps,sel});
      p.advice((sel===7&&lock?'One beat for the next person.':'Beat '+(sel+1)+' · '+M.nameFor(steps[sel])+'   ·   Tap a letter or touch the paper.'));
    }
    function store(){
      save(original?{first:steps}:{draft:{...read().draft,lead:steps}});
      update();
    }
    function place(v){
      if(lock&&sel===7)return p.advice('This beat stays open. Try a different column.');
      M.stop();history.push([steps.slice(),sel]);steps[sel]=v;
      if(v!=null)p.hear(M.phrase([v],'ivory',.28));
      sel=(sel+1)%(lock?7:8);store();
    }
    function keep(){
      if(M.sounding(steps).length<2)return p.advice('Keep at least two notes for someone to remember.');
      const title=input?.value.trim()||'After the Oh';
      if(original){
        mark('air','Four dots became a little song with a beat left open.');
        const next=s.destination==='tin'?'tin':s.destination==='teen'?'intro':'memory';
        travel(next,{air:{steps,title},index:next==='intro'?3:0,destination:null});
      }else travel(s.cutting?'final':'duet',{draft:{...read().draft,lead:steps}});
    }
    p.bind('undo',()=>{
      if(!history.length)return p.advice('This is where you began.');
      M.stop();[steps,sel]=history.pop();store();
    });
    p.bind('restore',()=>{
      M.stop();history.push([steps.slice(),sel]);steps=(original?M.home:s.air.steps).slice();sel=0;store();
    });
    p.bind('rest',()=>place(null));
    p.bind('play',()=>p.hear(M.phrase(steps,'ivory')));
    p.touch((x,y)=>{const pair=A.keys(x,y);if(pair){sel=pair[0];place(M.scale[pair[1]]);}});
    p.hotkeys(i=>place(M.scale[i]));
    update();
  }
  function table(){
    const s=read(),memories=done(s),at=ages.indexOf(FarmYears.age()),count=memories.filter(Boolean).length;
    const ready=finished(s);
    const music=s.record||s.draft;
    const p=scene('After the Oh',{view:'room',chapter:Math.max(0,at),steps:s.air.steps,done:count-1,who:music?.who},
      story(s.air.title==='After the Oh'?'By the kettle':s.air.title,FarmYears.future()?'I can still sing the first four notes. Some days the fourth is different. I want to know when I started doing that.':
        'Five pencil marks on a kitchen table. Open a scene at any age. The year outside these pages stays where you left it.')+
        meter()+region('pages','hs-pages')+status,
      [['Play the first page',()=>p.hear(M.phrase(s.air.steps,'ivory')),'play'],
        ['Arrange a record',()=>travel('duet'),'duet','Play with five partners. Write a second part.'],
        s.takes?.length&&['The record shelf',()=>travel('shelf'),'shelf'],
        family()&&['Mei’s red tin',()=>travel('tin'),'tin'],
        ['Where the tune can go',()=>travel('share'),'share',s.shared?'At home and out in town.':'Choose where the first page can play.'],
        ['Mark’s cabinet','mark','mark'],['New Human School','school','school'],out],false);
    actions(S.pages.map((page,i)=>[
      page.age+'   ·   '+page.title,()=>travel(memories[i]?'memory':'intro',{index:i}),'age-'+page.age,
      memories[i]?'Read and listen again':i===4&&!ready?'A room for all four pages':page.person
    ]),p.area('pages'));
    p.advice(count+' / 5 marks'+(at>=1?'   ·   In the house today, Luna is '+ages[at]+'.':''));
  }

  const activities=['start','toy','class','bass','final'];
  function intro(){
    const s=read(),i=s.index,page=S.pages[i],waiting=i===4&&!finished(s);
    const p=scene(page.title,{view:'room',chapter:i,steps:s.air.steps,empty:waiting},
      fine('An imagined visit   ·   Luna at '+page.age)+text(page.opening)+
      (waiting?story('In the drawer','There are three paper sleeves in the drawer. Two of them have a picture on the front. The other has somebody’s phone number. Open the earlier pages to hear what’s inside.'):''),
      [!waiting&&[['','A raisin for a ticket','Mark’s cupboard','Try the left hand','Sit down at the table'][i],()=>travel(activities[i]),'begin'],
        waiting&&['The next sleeve',()=>travel('intro',{index:done(s).findIndex(v=>!v)}),'next'],
        ['The tune under the kettle',()=>p.hear(M.phrase(s.air.steps,'felt')),'play'],hub]);
  }
  function memory(){
    const s=read(),i=s.index,page=S.pages[i],next=done(s).findIndex(v=>!v);
    const p=scene(page.title,{view:'room',chapter:i,steps:s.air.steps,done:i,who:s.record?.who},
      fine('Luna at '+page.age+'   ·   '+s.air.title)+text(page.close)+
      (i===4?story('In Luna’s hand',s.lastLine||S.closing[s.record.ending][1]):'')+
      meter()+'<details><summary>On the back, in Luna’s hand at 28</summary>'+text(page.margin)+'</details>',[
        ['Play this page',listen,'play'],
        next>0&&['Next · '+title(next),()=>travel('intro',{index:next}),'next'],
        i===2&&['Take it off the shelf',()=>travel('class'),'school'],
        i===3&&['Try the other bass',()=>travel('bass'),'bass'],
        i===4&&['Listen to the whole house',()=>travel('concert',{chosen:-1}),'concert'],
        ['Play together',()=>travel('duet'),'duet'],hub]);
    function listen(){
      const pieces=[()=>M.phrase(s.air.steps,'ivory'),()=>M.phrase(s.young.steps,'tin'),
        ()=>M.spools(s.school.notes,s.school.reel),()=>M.backing(s.bass.radio,s.bass.chosen),
        ()=>M.suite(s.record.parts||s,s.record)];
      p.hear(pieces[i]());
    }
  }

  function toy(){
    const s=read(),lead=M.four(s.air.steps),v=s.toy||{extra:[],played:[],hidden:false};
    const round=v.extra.length;
    // Luna borrows the note the player just added before starting a new call.
    const call=round===0?lead.slice(0,2):round===1?[lead[2],lead[1],v.extra[0]]:
      [v.extra[1],lead[3],v.extra[0],lead[0]];
    const p=scene('The yellow key',{view:'toy',phrase:call,alt:'Eight colored keys, from low D on the left to the D above.'},
      story('Luna','“First you play mine. Then you play one more, and I’ll remember it for next time.”')+
      fine('Round '+(round+1)+' / 3   ·   Tap a key, a letter or 1–8.')+region('echo','hs-rules')+
      keys()+status+line([['play','Luna’s turn'],['mine','My turn'],['undo','Undo']])+
      line([['peek',v.hidden?'Show notes':'Play by ear'],['again','Clear my notes']]),
      [['Give her the extra note',keep,'keep'],hub]);
    function refresh(){
      const wrong=v.played.findIndex((n,i)=>i<call.length&&n!==call[i]);
      const extra=v.played.length>call.length;
      p.area('echo').innerHTML='<div><b>Luna</b> '+esc(v.hidden?'?  '.repeat(call.length):noteLine(call))+'</div>'+
        '<div><b>You</b> '+esc(noteLine(v.played)||'…')+'</div>';
      p.advice(wrong>=0?'Listen to note '+(wrong+1)+' again.':extra?'That last note is yours. Luna is learning it.':
        v.played.length===call.length?'One more. You get to pick it.':'Play Luna’s '+call.length+' notes in order.');
      p.find('peek').textContent=v.hidden?'Show notes':'Play by ear';
      p.root.querySelector('[data-choice=keep]').disabled=!extra||wrong!==-1;
      save({toy:v});p.paint({phrase:call,tip:M.scale.indexOf(v.played.at(-1))});
    }
    function tap(k){
      if(k<0||k>7)return;
      if(v.played.length>call.length)v.played.pop();
      const note=M.scale[k];v.played.push(note);refresh();
      p.hear(M.phrase([note],'tin',.29));
    }
    function keep(){
      if(v.played.length!==call.length+1||!call.every((v0,i)=>v.played[i]===v0))return;
      const extra=[...v.extra,v.played.at(-1)];
      if(extra.length<3)return travel('toy',{toy:{extra,played:[],hidden:v.hidden}});
      const reply=M.answer(s,[...lead,...extra,null],0,extra[2]%4);
      const steps=[...lead,...extra,reply.at(-1)??12];
      mark('child','We took turns under the kitchen table. Luna played the last note.');
      travel('memory',{young:{steps,extra},toy:null,index:1});
    }
    p.bind('play',()=>{p.paint({phrase:call,tip:-1});p.hear(M.phrase(call,'tin',.39));});
    p.bind('mine',()=>{if(v.played.length){p.paint({phrase:v.played,tip:-1});p.hear(M.phrase(v.played,'tin',.39));}});
    p.bind('undo',()=>{M.stop();v.played.pop();refresh();});
    p.bind('peek',()=>{v.hidden=!v.hidden;refresh();});
    p.bind('again',()=>{M.stop();v.played=[];refresh();});
    steps8.forEach(i=>p.bind('cell'+i,()=>tap(i)));
    p.hotkeys(tap);p.touch((x,y)=>{if(y>=46)tap(Math.floor((x-21)/18));});refresh();
  }
  const classroom=()=>get('books',{}).school||{};
  const rhythm=(v,fallback)=>typeof v==='string'&&/^[01]{8}$/.test(v)?v:fallback;
  function materials(){
    const sheet=classroom(),tab=get('record',{}),song=read().air.steps,takes=get('sideStreet',{}).tune;
    const list=[
      ['At home',M.four(song),'The notes Ramya wrote down.'],
      ['Ari’s four',M.four(read().young?.steps||[7,4,0,9]),'From underneath the piano.']
    ];
    if(Array.isArray(takes)&&takes.length>=4)list.push(['From the music room',takes.slice(-4),'Includes the ending you wrote with Mark.']);
    const roll=rhythm(get('bellSong'),rhythm(sheet.song,'10100110'));
    return {list,roll,tab:rhythm(tab.pattern,'10110101'),
      where:get('bellSong')?'The actual school bell':sheet.song?'Mark’s classroom rhythm':'Ari’s spare paper roll',
      switchboard:!!tab.pattern};
  }
  function school(){
    const source=materials(),s=read(),drill=s.drill;
    const p=scene('Mark’s cupboard',{view:'room',chapter:2,steps:s.air.steps},
      text(s.school?'Ari has left the tape on the shelf with a paper clip marking exactly where the answer starts.':
        'There’s a small spool on the highest shelf. Mark holds the piano pedal down with a book while Ari finds something to stand on.')+
      story('The two rolls',source.where+'   ·   '+source.roll+'\n'+(source.switchboard?'Your Tabulate rhythm':'Mark’s eight switches')+'   ·   '+source.tab),
      [drill&&['Resume the lesson',()=>travel('spools'),'continue'],
        s.school&&['Hear the school copy',()=>p.hear(M.spools(s.school.notes,s.school.reel)),'play'],
        ...source.list.map(([name,notes,caption],i)=>['Start with '+name,()=>{
          const {roll,tab,where}=source;
          travel('spools',{drill:{roll,tab,where,notes,name,index:0}});
        },'reel-'+i,caption]),
        ['Punch a paper roll','duet-table','roll'],['Mark’s Tabulate','mark','mark'],hub]);
  }
  function spools(){
    const v=read().drill,[name,storyLine,coda,target]=S.cuts[v.index];
    const goal={...target},steps=v.notes;
    if(v.index===2)goal.start=Math.max(1,v.roll.indexOf('0')+1);
    const current=v.current||{speed:1,start:0,flip:false};
    const caption=t=>(t.speed===.5?'Half speed':t.speed===2?'Double speed':'Normal speed')+
      (t.flip?', backward':', forward')+', start on tick '+(t.start+1);
    const p=scene(name,{view:'tape',current,goal,notes:steps,alt:'Two horizontal strips of sixteen ticks. The top is the target. The bottom is your answer.'},
      fine('Lesson '+(v.index+1)+' / 3   ·   '+v.name)+text(storyLine)+
      story('Top strip',caption(goal))+status+meter(16)+
      line([['half','½×'],['one','1×'],['two','2×'],['flip','Turn over']])+
      line([['left','‹ Earlier'],['right','Later ›'],['play','Play']])+
      line([['model','Hear the top'],['hint','Ari’s clue']]),[
        ['Run it for Mark',test,'test'],['Put the reel back',()=>travel('class'),'shelf'],hub]);
    function refresh(){
      current.start=Math.max(0,Math.min(16-8/current.speed,current.start));
      p.paint({current});
      p.pressed('flip',current.flip);p.pressed('half',current.speed===.5);p.pressed('one',current.speed===1);p.pressed('two',current.speed===2);
      p.find('left').disabled=current.start===0;p.find('right').disabled=current.start===16-8/current.speed;
      p.advice('Your strip   ·   '+caption(current)+'.');
      save({drill:{...v,current}});
    }
    function clue(){
      const tip=current.speed!==goal.speed?(current.speed<goal.speed?'Run the tape faster.':'Run it more slowly.'):
        current.flip!==goal.flip?'Turn it over. The tape runs in the other direction.':
        current.start!==goal.start?'Move the tape '+(current.start<goal.start?'later.':'earlier.'):'Both strips match. Let’s try it.';
      p.advice('Ari   “'+tip+'”');
    }
    function test(){
      if(current.flip!==goal.flip||current.start!==goal.start||current.speed!==goal.speed)return clue();
      const last=v.index===2;
      const screen=scene(name,{view:'tape',current,goal,notes:steps},
        text(coda)+story('The spool',caption(current)+'.')+meter(16),[
          ['Play it',()=>screen.hear(M.spools(steps,current)),'play'],
          [last?'Leave a copy for Ari':'The next piece of tape',()=>{
            if(!last)return travel('spools',{drill:{...v,index:v.index+1,current:null}});
            mark('ari','At school, Ari learned to play a note backwards. Her pupil took the spool home.');
            travel('memory',{index:2,school:{roll:v.roll,tab:v.tab,notes:steps,reel:{...current}},drill:null});
          },'next'],hub]);
    }
    for(const [k,fn] of Object.entries({
      half:()=>{current.speed=.5;},one:()=>{current.speed=1;},two:()=>{current.speed=2;},
      flip:()=>{current.flip=!current.flip;},left:()=>{current.start--;},right:()=>{current.start++;}
    }))p.bind(k,()=>{M.stop();fn();refresh();});
    p.bind('play',()=>p.hear(M.spools(steps,current)));
    p.bind('model',()=>p.hear(M.spools(steps,goal)));
    p.bind('hint',clue);
    p.touch((x,y)=>{if(y>=51){M.stop();current.start=Math.floor((x-12)/10);refresh();}});
    refresh();
  }
  function frequency(){
    const b=window.FarmRow?.entry('breezy')||{},actual=b.sent;
    return actual?.length===4?{row:[...actual],long:!!b.pronounced,live:true}:
      {row:[0,2,1,3],long:false,live:false};
  }
  function bass(){
    const s=read(),v=s.stairs||{radio:frequency(),keys:[0,0,0,0],sel:0},first=v.first,second=!!first;
    const notes=v.radio.row.map(i=>M.chime[i]);
    const p=scene('The left hand',{view:'radio',row:notes,sel:v.sel,keys:v.keys},
      fine((v.radio.live?'Your station ID from Radio Room B':'The late show on Radio Room B')+
        '   ·   '+(v.radio.long?'On the beat':'With a pickup'))+
      text(second?'“Now keep all four high notes. Change one of the chords underneath them. Can you make the same tune mean two things?”':
        '“The radio’s doing the top part. Give each note a chord it fits. I can hear it through the stairs.”')+
      region('notes','hs-choices')+meter()+status+
      region('chords','hs-chords')+
      line([['play','Play together'],['hint','Find one']]),
      [[second?'Keep both versions':'Slide it under the door',keep,'keep'],
        first&&['Listen to the first',()=>p.hear(M.backing(v.radio,first)),'first'],
        ['Make a station ID','row-signal','radio'],
        ['Start with today’s radio',()=>travel('bass',{stairs:null}),'reset'],hub]);
    const bad=()=>notes.findIndex((n,i)=>!M.fits(v.keys[i],n));
    function refresh(){
      p.area('notes').innerHTML=notes.map((n,i)=>button('note'+i,M.label(n),M.fits(v.keys[i],n)?'hs-ok':'hs-miss')).join('');
      p.area('chords').innerHTML=M.chords.map(([name],k)=>button('chord'+k,name)).join('');
      p.selectors('note',4,v.sel,i=>{v.sel=i;refresh();p.hear(M.phrase([notes[i]],'radio'));});
      p.selectors('chord',5,v.keys[v.sel],i=>{
        v.keys[v.sel]=i;refresh();
        const q=M.backing(v.radio,[i]);q.notes=q.notes.filter(t=>t.voice==='floor'||t.voice==='guitar');
        q.span=2;M.put(q,.12,notes[v.sel],'radio',1.56,.23);p.hear(q);
      });
      const key=v.keys[v.sel],n=notes[v.sel],[name,,pitches]=M.chords[key];
      p.advice(name+'   ·   '+pitches.map(n=>M.label(n%12)).join(' ')+
        '   ·   '+(M.fits(key,n)?'Includes ':'Missing ')+M.label(n)+'.');
      save({stairs:v});p.paint({sel:v.sel,keys:v.keys});
    }
    function hint(){
      const j=bad(),i=j>=0?j:v.sel,current=v.keys[i];
      v.sel=i;
      const fits=M.chords.map((_,k)=>k).filter(k=>M.fits(k,notes[i]));
      v.keys[i]=fits[(fits.indexOf(current)+1)%fits.length];
      refresh();
    }
    function keep(){
      if(bad()>=0){
        v.sel=bad();refresh();return p.advice('Listen again on '+(v.sel+1)+'. Find a chord with '+M.label(notes[v.sel])+' in it.');
      }
      if(!second){
        return travel('bass',{stairs:{...v,first:v.keys.slice(),sel:0}});
      }
      if(v.keys.every((k,j)=>k===first[j]))return p.advice('Try a different bass under one note. The radio stays just as it was.');
      const both=[first,v.keys];
      const c=scene('Under the door',{view:'room',chapter:3,steps:[...notes,...notes]},
        text('“The first time I thought she was coming home. The second time I thought she was leaving. How did you do that with one hand?”')+
        meter()+line([['one','Play the first'],['two','Play the second']]),
        both.map((keys,i)=>[i?'Put the second on top':'Put the first on top',()=>{
          mark('stairs','Luna left the door ajar. We made two songs with the same four notes.');
          travel('memory',{index:3,bass:{radio:v.radio,both,chosen:keys},stairs:null});
        },'pick-'+i,keys.map(k=>M.chords[k][0]).join(' · ')]));
      c.bind('one',()=>c.hear(M.backing(v.radio,first)));c.bind('two',()=>c.hear(M.backing(v.radio,v.keys)));
    }
    p.bind('play',()=>p.hear(M.backing(v.radio,v.keys)));p.bind('hint',hint);
    p.touch((x,y)=>{if(y>=73){v.sel=Math.min(3,Math.max(0,Math.floor((x-16)/40)));refresh();}});
    refresh();
  }

  const tempos=[.365,.298,.216],names=['Softly','Walking','Hurrying'];
  const voices=['ivory','guitar','tin','bow','reed'],colors=['Piano','Guitar','Toy','Bow','Reed'];
  const fresh=s=>({lead:s.air.steps.slice(),who:2,variation:0,timbre:'ivory',tempo:tempos[1],ending:0,title:s.air.title});
  const pieces=s=>clone({air:s.air,young:s.young,school:s.school,bass:s.bass});
  function duet(final=false){
    const s=read(),v=s.draft||fresh(s),keys=s.bass?.chosen;
    const q=mode=>M.duet(s,v.lead,v.who,v.variation,keys,mode,v.tempo,v.timbre);
    const p=scene(final?'Luna’s record':'A second player',{view:'room',chapter:4,who:v.who,steps:v.lead},
      (final?text('The first side is the piece of paper by the kettle. I get the other side. I’ve always wanted to hear us play together.'):fine('Your part is the top line. The second player has heard it already.'))+
      region('duo','hs-rules')+meter()+
      line([['lead','You'],['reply','Partner'],['both','Both']])+
      status+region('players','hs-chords')+
      line([['new','Another answer'],['write','Edit notes']])+
      line([['tone',colors[voices.indexOf(v.timbre)]+' ›'],['tempo',names[tempos.indexOf(v.tempo)]+' ›']])+
      field('take','Title for this record',30,v.title),
      [[final?'The last bar':'Listen to a whole take',()=>travel(final?'finale':'concert',{draft:v,chosen:-2}),'suite'],
        !final&&['Save this take',keep,'keep'],
        finished(s)&&!final&&!s.record&&['Luna at 28',()=>travel('intro',{index:4}),'older'],
        ['Use the first page',()=>travel(final?'final':'duet',{draft:fresh(s)}),'reset'],hub]);
    function refresh(){
      const guest=M.members[v.who];
      p.area('duo').innerHTML='<div><b>You</b>'+esc(noteLine(v.lead))+'</div><div><b>'+esc(guest.name.split(' ')[0])+'</b>'+esc(noteLine(q('reply').reply))+'</div>';
      p.area('players').innerHTML=M.members.map((entry,i)=>button('guest'+i,entry.name.split(' ')[0])).join('');
      p.selectors('guest',M.members.length,v.who,i=>{M.stop();v.who=i;refresh();});
      p.find('tone').textContent=colors[voices.indexOf(v.timbre)]+' ›';
      p.find('tempo').textContent=names[tempos.indexOf(v.tempo)]+' ›';
      p.advice(guest.move);p.paint({who:v.who,steps:v.lead});save({draft:v,cutting:final});
    }
    function keep(){
      const list=s.takes||[];
      if(list.length>=12)return p.advice('All twelve sleeves are full. Keep working on the draft at the table.');
      const take=clone({...v,title:v.title.trim()||'Take '+(list.length+1),parts:pieces(s)});
      travel('shelf',{takes:[...list,take]});
    }
    p.input('take').oninput=()=>{v.title=p.input('take').value;save({draft:v});};
    p.bind('new',()=>{v.variation=(v.variation+1)%4;refresh();p.hear(q('both'));});
    p.bind('write',()=>travel('edit',{draft:v,cutting:final}));
    for(const key of ['lead','reply','both'])p.bind(key,()=>p.hear(q(key)));
    p.bind('tone',()=>{v.timbre=voices[(voices.indexOf(v.timbre)+1)%voices.length];refresh();p.hear(q('lead'));});
    p.bind('tempo',()=>{v.tempo=tempos[(tempos.indexOf(v.tempo)+1)%tempos.length];refresh();p.hear(q('both'));});
    refresh();
  }
  function finale(){
    const s=read(),v=s.draft;
    const p=scene('The last bar',{view:'sleeve',steps:v.lead,who:v.who},
      story(M.members[v.who].name,S.choruses[v.who][1])+
      region('endings','hs-pages')+status+meter()+line([['hear','Hear this ending']])+
      field('line','A line on the record sleeve',120,s.line||''),
      [['Put it in the kitchen',()=>{
        const title=v.title.trim()||s.air.title;
        const record=clone({...v,title,parts:pieces(s)});
        mark('record','Luna made a record with someone on the other side of the table.');
        travel('concert',{record,lastLine:p.input('line').value.trim(),chosen:-1,cutting:false,index:4});
      },'cut'],['Take it back to the piano',()=>travel('final'),'edit'],hub]);
    function choose(i){
      M.stop();v.ending=i;save({draft:v});p.selectors('end',3,i,choose);p.advice(S.closing[i][1]);
    }
    p.area('endings').innerHTML=S.closing.map(([label],i)=>button('end'+i,label)).join('');
    p.bind('hear',()=>{
      const all=M.suite(s,v),q=M.piece(8,v.tempo);
      q.notes=all.notes.filter(note=>note.at>=56).map(note=>({...note,at:note.at-56}));p.hear(q);
    });
    p.input('line').oninput=()=>save({line:p.input('line').value});
    choose(v.ending);
  }
  function shelf(){
    const s=read(),list=s.takes||[];
    const active=s.record||list.at(-1)||s.draft||fresh(s);
    scene('The record shelf',{view:'sleeve',steps:active.lead,who:active.who},
      fine('Each sleeve keeps the notes, the two parts and the rooms where you found them. New arrangements leave earlier copies alone.'),
      [s.record&&[s.record.title,()=>travel('concert',{chosen:-1}),'final','The kitchen copy   ·   Luna at 28'],
        ...list.map((t,i)=>[t.title,()=>travel('concert',{chosen:i}),'take-'+i,
          (i+1)+'   ·   '+M.members[t.who].name+'   ·   '+colors[voices.indexOf(t.timbre)]]),
        ['A new arrangement',()=>travel('duet'),'duet'],hub]);
  }
  function concert(){
    const s=read(),idx=s.chosen,final=idx===-1,pencil=idx===-2;
    const t=final?s.record:pencil?s.draft:s.takes[idx],owner=t.parts||s;
    const guest=M.members[t.who],suite=M.suite(owner,t);
    const p=scene(t.title||s.air.title,{view:'stage',steps:t.lead,who:t.who,
      reel:owner.school?.reel,source:owner.school?.notes,alt:'Eight views of a song changing hands, from the washing machine to the kitchen window.'},
      fine((final?'Luna’s record':pencil?'In pencil':'Take '+(idx+1))+'   ·   '+guest.name+'   ·   '+Math.round(suite.unit*64)+' seconds')+
      meter()+status+line([['run','Play all'],['part','This part']])+
      region('parts','hs-choices')+region('scene','hs-caption')+
      (final&&s.lastLine?story('On the sleeve',s.lastLine):''),
      [final&&['Turn the sleeve over',()=>travel('memory',{index:4}),'memory'],
        pencil&&['Back to the players',()=>travel('duet'),'duet'],
        !pencil&&['Borrow these notes',()=>travel('duet',{draft:{...fresh(s),lead:[...t.lead],who:t.who,timbre:t.timbre,tempo:t.tempo}}),'copy','Replace the pencil draft. Saved takes stay here.'],
        (s.record||s.takes?.length)&&['Record shelf',()=>travel('shelf'),'shelf'],hub]);
    let part=0;
    function light(k){
      part=k;p.advice((k+1)+' / 8   ·   '+M.scenes[k]);
      for(const j of steps8)p.pressed('bar'+j,j===k);
      p.area('scene').textContent=k===7?S.closing[t.ending][1]:S.lines[k];
    }
    function listen(all){
      const start=all?0:part*8;
      const q=all?suite:M.piece(8,suite.unit);
      if(!all)q.notes=suite.notes.filter(v=>v.at>=start&&v.at<start+8).map(note=>({...note,at:note.at-start}));
      p.paint({offset:start});
      p.hear(q,j=>{if(j>=0&&j%8===0)light((j+start)/8);});
    }
    p.area('parts').innerHTML=steps8.map(i=>button('bar'+i,String(i+1),'','aria-label="'+esc(M.scenes[i])+'"')).join('');
    steps8.forEach(i=>p.bind('bar'+i,()=>{M.stop();light(i);listen(false);}));
    p.bind('run',()=>listen(true));p.bind('part',()=>listen(false));light(0);
  }
  // Optional, local duet. No notes from the biscuit tin enter the record
  // shelf, town refrain, summary or an instrument learned by a partner.
  function tin(){
    if(!family())return travel('table');
    const s=read(),me=get('duetHours',{}).mei||{},tune=me.tune;
    const ready=Array.isArray(tune)&&tune.length===8;
    const reel=ready?tune.map(v=>v==null?null:[0,2,4,7,9][v]):[];
    const names={bus:'the bus',cups:'Jo’s cups',bell:'the bell',register:'the register'};
    const colors=Object.keys(names).filter(k=>me.sound?.[k]);
    const p=scene('Mei’s red tin',{view:'biscuit',steps:s.air.steps},
      text(ready?'Mei puts a hand on the lid. “Do you know what I was doing when I heard that beat?”':
        'The tin has a few buttons in it. Then the tin itself starts keeping time.')+
      (ready?story('In the lid',['Wait for me!','Wait a second!','This is for you!'][me.call]||'One more time.')+
        fine((me.take===1?'Jo’s duet. ':'')+'Only here, with Mei. This plays the notes on a little reed and leaves them in her tin.'):
        fine('Find the other side of the song in Mei’s morning, when Luna is three.'))+
      meter()+status,
      [ready&&['Sing my own version back to Mei',sing,'sing'],
        ['Play the kitchen tune',()=>p.hear(M.phrase(s.air.steps,'cup')),'air'],
        FarmYears.age()===3&&['Two Mornings','two-mornings','mei'],
        FarmYears.age()!==3&&['The marks on the door','years','years'],hub]);
    function sing(){
      const q=M.piece(16,.18);
      M.line(q,reel,'reed',0,1,.232,-.34);
      M.line(q,reel,'reed',8,1,.21,-.33);
      M.line(q,s.air.steps,'felt',8,1,.257,.44,-12,1.65);
      if(me.sound?.cups)M.put(q,7.54,12,'cup',1,.168,.12);
      p.advice(colors.length?'Mei remembers '+colors.map(k=>names[k]).join(', ')+'.':'First Mei’s part, then both.');
      p.hear(q,k=>p.paint({steps:k>=0&&k<8?reel:s.air.steps}));
    }
  }
  function share(){
    const s=read();
    const p=scene('Where the tune can go',{view:'sleeve',steps:s.air.steps,who:0},
      text('Let the first eight beats turn up in the music at home, or let the town learn them. You can change your mind whenever you like.')+
      story('Only in this game','The tune stays in this save. The note on the sleeve and Mei’s music stay in the kitchen.')+
      meter()+status,
      [[s.home?'Stop the home refrain':'Let it play at home',()=>travel('share',{home:!s.home}),'home',
        'The celesta in Three Coats on One Hook plays it on the second pass.'],
        [s.shared?'Take it out of the town book':'Let the town learn it',()=>travel('share',{shared:!s.shared}),'share',
          'Eight notes for the players in town.'],
        ['Hear those eight beats',()=>p.hear(M.phrase(s.air.steps,'reed')),'play'],
        ['The listening room','score','score'],hub]);
    p.advice('Home refrain '+(s.home?'on':'off')+'   ·   Town book '+(s.shared?'on':'off'));
  }
  function run(){
    const s=read(),view=s.view;
    if(!s.air&&!['start','wash','scrap'].includes(view))return opening();
    const views={start:opening,wash:washing,scrap:paper,table,intro,memory,toy,class:school,spools,bass,
      edit:()=>paper(false),duet,final:()=>duet(true),finale,shelf,concert,tin,share};
    (views[view]||table)();
  }
  function arrive(destination){
    const s=read();
    if(!s.air){
      save({destination});return run();
    }
    if(destination==='teen')return travel(s.bass?'memory':'intro',{index:3});
    travel(destination==='tin'?'tin':'table');
  }
  FarmLife.register({'home-song':run,'home-song-table':()=>arrive('table'),
    'home-song-tin':()=>arrive('tin'),'home-song-teen':()=>arrive('teen')});
  return {summary,refrain,play,run};
})();
