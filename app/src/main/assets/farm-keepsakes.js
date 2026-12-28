/* The parts of a day that don't happen on cue. */
'use strict';
window.FarmKeepsakes=(()=>{
  const {get,set,event,today,open,show,scene,say,text,fine,canvas,animate,turn}=FarmPage;
  const names=FarmLife.names;
  const back=['‹ Keepsakes','journal','journal'];
  function story(){
    if(FarmLife.role!=='jason'||FarmLife.visiting)return;
    const on=get('storyFamily',false);
    scene('A family to come home to',on?'Put the extra characters away for now? The story stays on this device.':
      'Add the missing members of Jason’s story family to the game on this device. Your own people and their house assignments stay as you made them. The extra characters won’t appear in Contacts or Messages.',[
      [on?'Use my household':'Bring them home',()=>{
        set('storyFamily',!on);closeModal();FarmGame.refresh({houses:Homestead.layout()});
        if(!on)FarmGame.goHome();
      },'cast'],['Leave it as it is',closeModal]]);
  }
  const thoughts=[
    ['What if the first chapter of a book was the problem the reader would have had to invent the book to solve?','What if we print it on the back cover? Then they can close the book and get started.','math'],
    ['Build a school where you bring in the thing you broke. On graduation day everybody takes something home that works.','I have a stapler for the first class.','school'],
    ['Somewhere there’s a child who thinks the sun goes out at night because we close the curtains.','She asked me about it yesterday. She thinks WE go out.','light'],
    ['A keyboard for every writing system there has ever been. You start with a picture of the thing.','Start with the thing she keeps drawing on our grocery list.','writing'],
    ['A program small enough that one person could keep the entire thing in their head. Including the part that built it.','Do I have to keep the compiler bug in my head too?','terminal'],
    ['Print the exact wrong version. Put the correction in a sealed envelope.','There are already several hundred unsealed copies of the wrong version.','library'],
    ['Is there a way to save the part of a photograph the photographer is standing in?','There are a few mirrors in those old pictures.','elsewhen'],
    ['A loom is already a computer. Make it run the tune from the living room.','The cat will listen to it by sitting on it.','workshop'],
    ['The two people who would most enjoy talking to each other are writing almost the same letter to somebody else.','Forward them both. Wait, did you say you wanted to start another company?','people'],
    ['A book that lets you press a key and see the word before it was translated. Then again. Then again.','If you keep pressing it, do you get an actual sheep?','we'],
    ['The company makes enough to buy the people who work there their own time back. Then it stops getting bigger.','Can that be the whole business plan?','company'],
    ['A house that lets you meet your father when he’s younger than you are.','Show him just one picture. See if he can tell who she is.','years']
  ];
  function ideas(){
    const t=FarmDay.time(),date=today(t);
    const written=get('thoughts',[]),spent=get('ideaDates',[]).includes(date),hidden=get('forgotten',[]);
    const available=thoughts.map((_,i)=>i).filter(i=>!hidden.includes(i)&&!written.some(s=>s.n===i));
    const n=available[new Date(t.year,t.month,t.day,12).getDay()%available.length];
    const current=!spent&&n!==undefined;
    function choose(key){
      set('ideaDates',[...get('ideaDates',[]),date].slice(-100));
      if(key==='forget'){
        set('forgotten',[...hidden,n]);
        scene('By morning','You remember having had an idea.',[['Check the notebook',ideas],['Go back to sleep',closeModal]]);return;
      }
      const line=root.querySelector('textarea').value.trim()||thoughts[n][0];
      const row={date,n,line,told:key==='tell'};set('thoughts',[row,...written]);
      event('first-idea','A line written before morning could take it away.');
      if(row.told){
        const reply=line===thoughts[n][0]?thoughts[n][1]:'Leave the notebook open. I want to see that in the morning.';
        show('At the edge of sleep',say('ramya',reply),[['Underline it',ideas],['Let her sleep',closeModal]]);
      }else ideas();
    }
    const root=show(t.minutes===47?'12:47 AM':'The nightstand',canvas(140,50,'A narrow line of light over a half-open notebook')+
      (current?text('Just as you’re about to fall asleep…')+'<textarea rows="4" maxlength="500" aria-label="An idea">'+esc(thoughts[n][0])+'</textarea>':
      fine(written.length?'Some mornings you can read your handwriting.':'There is a pen mark on the sheet. No words.'))+
      written.map(row=>'<div class="life-paper">'+fine(row.date+(row.told?' · Ramya heard this one':''))+text(row.line)+'</div>').join(''),[
      current&&['Write it down',()=>choose('save'),'save'],current&&['Tell Ramya',()=>choose('tell'),'tell'],
      current&&['I’ll remember it tomorrow',()=>choose('forget'),'forget'],
      ...written.map((w,i)=>['Follow the idea · '+w.line.slice(0,32)+'…',thoughts[w.n][2],'follow'+i]),
      window.FarmNocturne?.ideasEntry?.(),
      ['Write to Luna instead','write-letter','letter'],['Put the pen down',closeModal]]);
    animate(root,({rect:r,ellipse:e,poly:f},n)=>{
      r(0,0,140,50,'#2c233e');r(0,36,140,14,'#593a48');r(9,4,34,26,'#3c4873');
      e(19,12,5,5,'#ffe5ab');e(21,10,5,5,'#3c4873');r(25,4,2,26,'#201f35');
      f([[106,12],[114,12],[133,49],[46,49]],'#a8744d');r(109,16,3,23,'#55364d');
      r(100,38,21,3,'#44314a');f([[104,5],[118,5],[124,19],[98,19]],'#ffbf60');r(98,18,26,2,'#fff5a6');
      r(39,28,53,18,'#694449');r(42,27,48,16,'#ddba86');r(66,27,1,16,'#96795c');
      for(let i=0;i<4;i++)r(46,30+i*3,10+i*2,1,'#895752');
      if(current)for(let i=0;i<4;i++)r(75+i*2,9+Math.cos(n*.2+i)*2,1,1,'#ffe78f');
    });
  }
  const projects={
    mei:[
      ['From down here','photographs','She has a strip of masking tape on the tripod. It’s exactly as high as Lulu’s eyes.',
        'I’m trying to find out what she sees from the back seat. All this time I thought she was pointing at the horses.',
        'A roll of low photographs. One sky, fourteen door handles and a very good shot of Ramya’s hand.',
        'Sit on the floor with me. Look now. See the yellow flowers? We can’t see a single one standing up.','Draw the view','draw'],
      ['Words only we have','language','Mei’s notebook has two narrow columns and a wide blank space.',
        'I was going to put the English on the right. Where do I put the things only the four of us understand?',
        'On the last page somebody has pasted the wrapper from breakfast. There’s a tiny word underneath it.',
        'Lulu tried to tell a friend what it meant. She ended up having to tell her what happened that whole day.','Add a word','words'],
      ['The wrong side','cloth','A swatch of thread is taped to each of four cups. The numbers are underneath.',
        'I keep designing the side I get to see. She’s got her face against the other one.',
        'Three of the cups have lost their labels. One swatch has gone shiny from being rubbed.',
        'She found it in the dark. She didn’t even open her eyes. That’s what I wanted to know.','Look at the other side','workshop'],
      ['What Solomon does all day','cats','An empty cardboard box rests beside the new cat bed.',
        'I’m moving the box six inches every day. When do you suppose he’ll notice?',
        'The box is in the doorway now. Nobody can leave without asking the cat to move.',
        'I moved the bed instead. He waited until I put the box back where the bed was. We both learned something.','Open the album','cat']
    ],
    ramya:[
      ['A copy for one person','print','The sheets on the table have been folded twice. They have page numbers but no title.',
        'A reader wrote to tell me where he closed the book. I’ve been trying to write just the page he needed.',
        'She made three versions. One is an entire chapter. The shortest has two arrows and a question mark.',
        'He sent me the back of the envelope. He got there a completely different way. I kept the stamp.','Read the margin','margins'],
      ['A free Tuesday','work','Ramya has written “Tuesday” across the whole top of the whiteboard.',
        'I want to make this work so well we can both be unreachable for a day. Even if I spend it working.',
        'A list of calls has been crossed out. Beside it is a program that fits on one sheet.',
        'Mei and I got in the car with no plan. We got all the way to the end of the block before we started laughing.','Try a smaller company','company'],
      ['An unfinished tune','record','There are dots on a scrap of paper by the kettle.',
        'I thought I was remembering a song. Then I realized it was the way the washing machine used to stop.',
        'There’s a recording of the last spin cycle, a door opening and somebody going “Oh!”',
        'Mark said leave the “Oh!” in. I was going to, anyway.','Go play it','home-song'],
      ['Who gets to teach?','school','An index card taped to the door reads “What did you figure out this week?”',
        'I want the first person who comes to our school to be the first teacher. I have no idea what they know.',
        'One child brought in a knot that nobody else could untie. He went home with enough string for everybody.',
        'It took us till Thursday. Now he’s teaching us to tie it again.','Visit the school','school']
    ]
  };
  // Three ordinary intervals per day. Catch up on arrival without an alarm,
  // an idle timer or a server. Previews can move backwards without erasing work.
  function tick(t){
    const day=Date.UTC(t.year,t.month,t.day)/86400000;
    return day*3+(t.minutes>=1080?2:t.minutes>=720?1:0);
  }
  function advance(t){
    if(!FarmLife.household||FarmYears.future())return;
    const now=tick(t),base=get('startTick',null);
    if(base===null)set('startTick',now);
    const start=base??now;
    const log=get('happenings',[]);
    let changed=false;
    for(const k of ['mei','ramya']){
      const step=k==='mei'?5:7;
      const from=get('progress.'+k,0);
      const max=Math.floor((now-start)/step);
      if(max<=from)continue;
      for(let i=from;i<Math.min(max,projects[k].length);i++){
        const row=projects[k][i];
        log.push({at:start+(i+1)*step,k,i,line:row[4]});
      }
      set('progress.'+k,max);changed=true;
    }
    if(changed)set('happenings',log.sort((a,b)=>b.at-a.at));
  }
  function current(k,t=FarmDay.time()){
    const now=tick(t),start=get('startTick',now),duration=k==='mei'?5:7;
    const elapsed=Math.max(0,now-start),i=Math.floor(elapsed/duration)%projects[k].length;
    return {row:projects[k][i],i,fraction:elapsed%duration};
  }
  function undertaking(k,index){
    const t=FarmDay.time();advance(t);
    const c=current(k,t),i=index??c.i,p=projects[k][i],history=get('happenings',[]).filter(x=>x.k===k&&x.at<=tick(t));
    const done=history.some(x=>x.i===i);
    const choice=get('help.'+k+i);
    const root=show(p[0],canvas(146,48,'A project on the table in two pools of light')+
      fine(names[k]+' · '+(done?'An earlier project':c.fraction>1?'In progress':'A new idea'))+
      text(done?p[4]:p[2])+say(k,done?p[5]:p[3])+
      (choice?text(choice==='tea'?'There’s a ring on the table from the cup you left.':'A chair is still pulled up beside hers.'):''),[
      [p[6],p[7],'help'],!done&&!choice&&['Keep her company',()=>{set('help.'+k+i,'seat');undertaking(k,i);},'sit'],
      !done&&!choice&&['Bring a cup and slip away',()=>{set('help.'+k+i,'tea');undertaking(k,i);},'cup'],
      done&&['What are you doing now?',()=>undertaking(k),'now'],
      ['Look at the table after everyone leaves',traces,'history'],['Let her get back to it',closeModal]]);
    animate(root,({rect:r,ellipse:e},n)=>{
      r(0,0,146,48,t.night?'#432e47':'#ae7c5b');e(88,25,60,25,'#ebb672');r(22,11,75,31,'#9f6b50');r(20,8,75,31,'#ffe4ab');
      r(56,8,2,31,'#c6a376');
      for(let j=0;j<6;j++)r(26,13+j*4,22-((j+i)%3)*3,1,'#75434a');
      for(let j=0;j<6;j++)r(62+j*4,15+Math.sin(j+i)*4,3,12-j%3,k==='mei'?'#a55657':'#488281');
      if(choice==='tea'){e(114,29,11,5,'#75464b');r(104,21,18,9,'#5f9688');e(113,21,9,4,'#efe0ad');e(113,21,7,3,'#714038');for(let j=0;j<3;j++)r(113+Math.sin(n*.3+j)*3,13-j*3,2,2,'#fff0cb');}
    });
  }
  function traces(){
    const t=FarmDay.time();advance(t);
    const history=get('happenings',[]).filter(x=>x.at<=tick(t));
    show('While I was out',text('A few of the things they’ve left on the table.'),[
      ...['mei','ramya'].map(k=>[names[k]+' · '+current(k).row[0],()=>undertaking(k),'now-'+k]),
      ['The kitchen window','afternoon','afternoon','Mei & Ramya'],
      ...history.map(({k,i,line,at})=>[projects[k][i][0],()=>undertaking(k,i),'past-'+k+i,names[k]+' · '+new Date(Math.floor(at/3)*86400000).toLocaleDateString(undefined,{timeZone:'UTC'})+'\n'+line]),back]);
  }
  function trace(k,t){
    if(!['mei','ramya'].includes(k))return '';
    const entry=get('happenings',[]).find(x=>x.k===k&&x.at<=tick(t)&&!get('mention'+k+x.i));
    if(!entry)return '';
    set('mention'+k+entry.i,true);return projects[k][entry.i][5];
  }
  function remember(k=FarmLife.role){
    if(!Object.hasOwn(names,k))k='jason';
    const data=get('told.'+k,[]),who=names[k];
    const root=show('In '+who+'’s own words',fine('Something you actually say, a little memory, or a plan. On this device only. Additions can turn up when you meet in the house.')+
      '<textarea rows="3" maxlength="500" placeholder="As I would say it…" aria-label="A line in my own words"></textarea>'+
      '<label>When <select aria-label="When"><option>Any time</option><option>Morning</option><option>Evening</option><option>In bed</option></select></label>',
      [['Keep this line',()=>{
        const s=root.querySelector('textarea').value.trim();if(!s)return;
        if(data.length>=FarmLife.limits.lines)return toast('These pages are full. Choose a line below to remove it first.');
        set('told.'+k,[{s,when:root.querySelector('select').value},...data]);remember(k);
      },'keep'],
      ...data.map(({s,when},i)=>[s,()=>scene(when,s,[window.FarmFootsteps?.words(k,s,when),['Remove this line',()=>{set('told.'+k,data.filter((_,j)=>i!==j));remember(k);},'remove'],['Leave it here',()=>remember(k)]]),'line'+i,when]),
      ['Switch person',people,'people'],back]);
  }
  const people=()=>show('In our own words',fine('Personal touches stay in this save. Let each person choose the words they want to keep.'),Object.entries(names).map(([k,n])=>[n,()=>remember(k),k]));
  function learned(k,t,bed=false){
    const period=bed?'In bed':t.minutes<720?'Morning':t.minutes>=1020?'Evening':'Afternoon';
    const list=get('told.'+k,[]).filter(q=>q.when==='Any time'||q.when===period);
    if(list.length&&turn('tell.'+k,[true,false,false]))return turn('myline.'+k,list).s;
    return trace(k,t);
  }
  function meet(a,zone,t,original){
    if(!['mark','susie','jason'].includes(a.role))return false;
    const k=a.role;
    if(k==='jason'&&!FarmLife.household)return false;
    const line=learned(k,t)||a.person.line||({jason:'Here. You have to see the part where it breaks.',mark:'I’ve been thinking about the records where they left the mistake in.',susie:'Try feeding them from the other side. Watch the little silver one.'})[k];
    const path={jason:['At the laptop','desktop'],mark:['One more record','mark'],susie:['Go see the fish','fish']}[k];
    show(names[k],say(k,line),[[...path,'follow'],k==='mark'&&['Are you on call?','on-call','call'],k==='susie'&&['What are you planning?','susie','plan'],k==='jason'&&['May I see your phone?',()=>FarmDevices.home('jason'),'borrow'],original&&['Usual greeting and messages',original,'original']]);
    return true;
  }
  function shelves(){
    const label=slot=>new Date(slot.at).toLocaleString()+' · '+(slot.data.journal||[]).length+' keepsakes';
    function choose(i){
      const saved=FarmLife.snapshot(i);
      scene('Shelf '+i,saved?label(saved):'There is room for a copy here.',[
        saved&&['Return to this copy',()=>{if(FarmLife.restore(i))shelves();},'restore'],
        ['Save this world here',()=>{if(FarmLife.snapshot(i,true))shelves();},'save'],['Cancel',shelves]]);
    }
    const undo=FarmLife.snapshot('undo');
    show('The high shelf',text('Keep up to three local copies of this story, including its drawings and letters. Your actual contacts, the ordinary clock and the old farm settings stay as they are.')+
      fine('These copies are on this device. Removing the app or clearing its data can erase them.'),[
        ...[1,2,3].map(i=>{const slot=FarmLife.snapshot(i);return ['Shelf '+i,()=>choose(i),'slot'+i,slot?label(slot):'Empty'];}),
        undo&&['Undo the last return',()=>{if(FarmLife.restore('undo'))shelves();},'undo',label(undo)],!FarmLife.visiting&&['Save / load game','transfer','transfer'],['Save or open a keepsake file','letterbox','file'],['Copy the letters and journal',transcript,'paper'],back]);
  }
  function transcript(){
    const letters=get('letters',[]).map(l=>l.author+' · '+l.date+' · For Luna at '+l.to+'\n'+l.body);
    const pages=get('journal',[]).map(l=>l.day+'\n'+l.caption);
    const lines=Object.entries(names).flatMap(([k,n])=>get('told.'+k,[]).map(l=>n+' · '+l.when+'\n'+l.s));
    const root=show('A paper copy',fine('This copy includes your private letters and family lines. Select and copy it somewhere you want to keep it.')+
      '<textarea readonly rows="10" aria-label="Journal and letters">'+esc([...letters,...lines,...pages].join('\n\n'))+'</textarea>',[
      ['Select all',()=>{const el=root.querySelector('textarea');el.focus();el.select();},'select'],['Back to the shelf',shelves]]);
  }
  FarmLife.register({story,ideas,traces,'my-words':people,'save-world':shelves,undertaking});
  return {advance,learned,current,meet};
})();
