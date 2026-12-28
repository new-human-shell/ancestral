/* On Time. The dated pages are correspondence. The window and all the
   interactions beyond the letters are an imagined scene. */
'use strict';
window.FarmOnTime=(()=>{
  const {get,set,event,show,fine,text,canvas,animate,open,scene}=FarmPage;
  const {letters,notes}=FarmOnTimeText;
  const room='isla-vista',has=id=>id===room;
  const title='On Time';
  const stepIn=()=>FarmGame.visitPlace(room);
  const where=()=>FarmGame.inspect().area===room;
  const mark=()=>'<span data-score="unwritten"></span>';
  const end=['Put it down',()=>closeModal(),'end'];
  const months='January February March April May June July August September October November December'.split(' ');
  const labels=['First letter','On Time','Two days later','Kara writes back','One last thing'];
  function front(back=null){
    const here=where(),finished=get('timeRead',[]);
    const root=show(title,mark()+canvas(174,73,'A nearly empty desk looking out over the Pacific at night')+
      '<div class="ot-cover"><div class="ot-kicker">ISLA VISTA &nbsp; / &nbsp; DECEMBER 2016</div>'+
      text('Kara finished Burn Math Class and wrote to the author. Two weeks passed. Then she received a letter from a point in their friendship they hadn’t reached yet.')+
      fine('Five real emails, abridged. Private details are omitted. Each clock shows the writer’s local time.')+'</div>',[
        FarmPage.group('The first envelope',letters.slice(0,3).map((m,i)=>letter(m,i)),'First letter · On Time · Two days later'),
        FarmPage.group('The reply',letters.slice(3).map((m,i)=>letter(m,i+3)),'Kara writes back · One last thing'),
        !here&&['Step through the window',stepIn,'window','An imagined room in Isla Vista, 11:33 PM.'],
        here&&['Go back to the desk',closeModal,'desk'],
        back&&['Back to the inbox',back,'back']
      ],'on-time');
    function letter(m,i){return [(finished.includes(i)?'✓  ':'')+labels[i],()=>read(i,back),'mail-'+i,m.from+' · '+m.date];}
    animate(root,(_,n,d)=>FarmOnTimeArt.postcard(d.canvas,n,get('acrosticSnow')),145);
  }
  function markup(s){
    return esc(s).replace(/\[(R{0,2}\d+)\]/g,(match,id)=>Object.hasOwn(notes,id)?
      '<button type="button" class="ot-foot" data-foot="'+id+'" aria-label="Read footnote '+id+'">'+match+'</button>':match);
  }
  function read(i,back=null,highlight=false){
    const m=letters[i],reply=i===1;
    function textOf(p,j){
      let body=reply?markup(p):esc(p);
      if(reply&&p.startsWith('So...\nN days ago...')){
        body=body.split('\n').map((s,j)=>j<4?'<b>'+s[0]+'</b>'+s.slice(1):s).join('\n')+
          '<button type="button" id="ot-acrostic">Look at the left margin ↗</button>';
      }
      if(i===0)body=body.replace('feel less alone','<mark id="ot-alone">feel less alone</mark>');
      return '<p>'+body+'</p>';
    }
    const nav='<div class="ot-tools"><button type="button" id="ot-index">‹ Letters</button><span>'+(i+1)+' / 5</span>'+
      '<button type="button" id="ot-size" aria-pressed="'+!!get('largeLetter')+'">Aa +</button></div>';
    const article='<article class="ot-page'+(get('largeLetter')?' ot-large':'')+'"><div class="ot-line"><b>'+m.from+'</b><time>'+m.date+'</time></div>'+
      '<h3>'+esc(m.subject)+'</h3>'+m.paragraphs.map(textOf).join('')+(reply?' <p>)</p>':'')+'</article>';
    const root=show(m.subject,mark()+nav+article+fine('2016 · From the correspondence of Jason Wilkes · Abridged'),[
      i<4&&['Read next  →  '+labels[i+1],()=>read(i+1,back),'next'],
      reply&&['The footnotes',()=>catalog(()=>read(i,back)),'footnotes'],
      i===4&&['Read the first letter again',()=>read(0,back,true),'again'],
      !where()&&['Step into the room',stepIn,'enter'],
      ['All five letters',()=>front(back),'all'],end
    ],'on-time');
    const articleNode=root.querySelector('article');
    root.querySelector('#ot-index').onclick=()=>front(back);
    root.querySelector('#ot-size').onclick=e=>{
      const value=articleNode.classList.toggle('ot-large');
      set('largeLetter',value);e.currentTarget.setAttribute('aria-pressed',String(value));
    };
    const acrostic=root.querySelector('#ot-acrostic');
    if(acrostic)acrostic.onclick=()=>snow(()=>read(1,back));
    for(const ref of root.querySelectorAll('[data-foot]'))ref.onclick=()=>{
      const wasOpen=ref.getAttribute('aria-expanded')==='true';
      root.querySelectorAll('.ot-aside').forEach(node=>node.remove());
      root.querySelectorAll('[data-foot]').forEach(b=>b.setAttribute('aria-expanded','false'));
      if(wasOpen)return;
      const insert=document.createElement('span');
      ref.setAttribute('aria-expanded','true');ref.after(insert);
      insert.className='ot-aside';
      displayNote(insert,ref.dataset.foot,[],()=>{ref.setAttribute('aria-expanded','false');insert.remove();ref.focus();},back);
    };
    if(highlight){
      root.querySelector('#ot-alone')?.scrollIntoView({block:'center'});
      event('on-time-loop','A footnote in the reply took me all the way back to Kara.');
    }
    const readList=get('timeRead',[]);
    if(!readList.includes(i))set('timeRead',[...readList,i]);
  }
  function displayNote(node,id,history,done,back){
    const loop=history.includes(id);
    const path=[...history,id].slice(-8);
    node.innerHTML='<strong>Footnote '+id+'</strong>'+markup(notes[id])+
      (history.length?'<small>'+path.map(n=>'['+n+']').join(' → ')+'</small>':'')+
      (loop?'<small>You’ve already been here. The exit is in [R1].</small>':'');
    for(const link of node.querySelectorAll('[data-foot]'))link.onclick=()=>displayNote(node,link.dataset.foot,path,done,back);
    const add=(name,run,key)=>{
      const b=document.createElement('button');b.type='button';b.textContent=name;b.className='ot-resume';b.dataset.note=key;b.onclick=run;node.appendChild(b);
    };
    if(id==='RR1')add('Find the original words',()=>read(0,back,true),'trace');
    if(id==='R1'&&history.length>=2){
      add('Leave the loop through a window',stepIn,'escape');
      event('ot-recursion','I followed the footnotes until one of them noticed.');
    }
    add('Back to the page',done,'done');
    node.scrollIntoView({block:'nearest'});
  }
  function catalog(done=()=>front()){
    const root=show('Notes on time',mark()+text('Choose a number. They appear here in the order they were written.')+
      '<div class="ot-grid">'+['1','4','3','R1','9','6','2','5','10','12','7','R2','RR1','8'].map(n=>
        '<button type="button" data-num="'+n+'">['+n+']</button>').join('')+'</div><div class="ot-output" aria-live="polite"></div>',[
      ['Back to the letter',done,'return'],end
    ],'on-time');
    const out=root.querySelector('.ot-output');
    for(const n of root.querySelectorAll('[data-num]'))n.onclick=()=>{
      out.className='ot-output ot-aside';displayNote(out,n.dataset.num,[],()=>{out.innerHTML='';out.className='ot-output';});
    };
  }
  function snow(done=null){
    const enabled=!!get('acrosticSnow');
    const root=show('Four first letters',mark()+canvas(174,73,'The window in the letter')+
      '<div class="ot-snow">'+['So…','N days ago…','On December the 10th…','When I first responded…'].map(l=>'<div><b>'+l[0]+'</b>'+l.slice(1)+'</div>').join('')+'</div>'+
      fine(enabled?'It’s snowing over the Pacific.':'The weather in the margin is different from the weather outside.'),[
        [enabled?'Let it clear':'Let it snow',()=>{set('acrosticSnow',!enabled);snow(done);},'weather'],
        !where()&&['Look out the window',stepIn,'window'],done&&['Go back to the letter',done,'letter'],end
      ],'on-time');
    function letter(m,i){return [(finished.includes(i)?'✓  ':'')+labels[i],()=>read(i,back),'mail-'+i,m.from+' · '+m.date];}
    animate(root,(_,n,d)=>FarmOnTimeArt.postcard(d.canvas,n,enabled),120);
  }
  function clock(side=1){
    const time=FarmDay.time();
    const year=time.year+(FarmYears.age()-3);
    const dates=[Date.UTC(2016,11,10),Date.UTC(year,time.month,time.day),Date.UTC(year+25,time.month,time.day)];
    const when=new Date(dates[side]),days=Math.round((dates[side]-dates[0])/86400000);
    const root=show('N days',mark()+'<div class="ot-n">'+days.toLocaleString()+'</div>'+
      fine(months[when.getUTCMonth()]+' '+when.getUTCDate()+', '+when.getUTCFullYear())+
      text('It’s been N days since we started talking.')+
      fine('One way to count, starting on the night of the reply. The clock in this room moves on its own.'),[
        ['The first reply',()=>clock(0),'then'],['The year you’re visiting',()=>clock(1),'now'],
        ['Twenty-five years after that',()=>clock(2),'later'],['Read On Time',()=>read(1),'read'],end
      ],'on-time');
    root.querySelector('[data-choice="'+['then','now','later'][side]+'"]').disabled=true;
  }
  // The correspondence is the original edition. These encounters are fiction.
  const scraps=[
    ['Fiddler in the Dark','I drew a hat because the narrator needed one. Now I have to go back and put a hook in the first paragraph.','A perfectly good hook in the middle of a sentence. Someone’s finally hung a hat on it.'],
    ['A Child Named K','If I make something and never show it to you, can you still be glad I made it?','I’ve got no idea what went in this little box. I’m keeping the box.'],
    ['I, Carus','If a person’s about to fly too close to the sun, everybody draws the sun. I want to know what the ground looked like.','From up here you can see the place where the ground gave you a push.']
  ];
  function margin(late=false){
    if(late?!(FarmYears.future()&&FarmGame.inspect().area==='elsewhen'):!where())return;
    const k=get('paperHook',null),kept=Number.isInteger(k)&&scraps[k];
    const name=late?'Clark':'Kara';
    const intro=late?'“I started with the right brace. It was going to take a while to get to the left one.” He turns the timetable upside down.':
      '“I’ve left two little fences around the part I haven’t written.” She draws { } in the margin. “Go on. Pick something to put in there.”';
    const row=i=>[scraps[i][0],()=>{
      if(!late)set('paperHook',i);
      scene(name,['“'+scraps[i][late?2:1]+'”',late?'In the corner of the ticket, in pencil,  }  {':'She closes the book on a very small slip of paper.'],[
        ['Turn the page',()=>margin(late),'page'],end],'on-time');
    },'scrap'+i];
    const opening=late?text(intro):'<div class="life-speaker">'+avatar(FarmCEPPeople.actor('kara',2016),'life-portrait')+'<div>'+text(intro)+'</div></div>';
    show(name,fine(late?'Elsewhen · Twenty-five years on':'Isla Vista · December 2016')+opening+
      (late&&kept?text('Under the timetable, a scrap marked “'+kept[0]+'”.'):''),
      late&&kept?[row(k),FarmPage.group('The other scraps',[0,1,2].filter(i=>i!==k).map(row)),end]:[row(0),row(1),row(2)],'on-time');
  }
  function meet(person){
    if(person?.id==='past:left-brace')return margin();
    if(person?.id==='past:right-brace')return margin(true);
    const luna=FarmYears.future(),kept=get('senderWord');
    const prompt=luna?'The man at the desk is younger than you expected. He has written the same two sentences on the back of his receipt in three different orders.':
      'There’s a little wheel spinning next to “Sending”. The man at the desk is holding his breath.';
    show('11:33 PM',mark()+fine('An imagined minute in Isla Vista')+text(prompt)+
      (kept?text('Under the bowl, in your handwriting, “'+kept+'”'):'')+
      text(luna?'“I was going to ask whether it ever gets any easier to write to somebody,” he says. “But you’re standing here, so I guess you did.”':
        'He takes a breath. “I always think it’s going to make that little sound at the other end. The minute I hit send. But it makes it here.”'),[
      [kept?'Leave another word':'Write on the receipt',receipt,'receipt'],
      ['Listen for the sound',()=>scene('Across the room',luna?'Somewhere at the other end of the table, a child says a word that you used to know how to say.':
        'A spoon slips into a bowl in the apartment above. He laughs. It was exactly the right sound.',[
          ['Stay until the reply',()=>read(3),'reply'],end]),'listen'],
      ['What did you write?',()=>read(1),'read'],end
    ],'on-time');
  }
  function receipt(){
    const root=show('On the back',mark()+text('One line, in the little space below the total.')+
      '<textarea rows="3" maxlength="160" aria-label="On the receipt">'+esc(get('senderWord',''))+'</textarea>'+
      fine('A private note in this story. It will still be here in another year.'),[
        ['Slide it under the bowl',()=>{
          const line=root.querySelector('textarea').value.trim().slice(0,160);
          if(FarmLife.merge({senderWord:line}))meet();
        },'keep'],end
      ],'on-time');
  }
  function use(t){
    if(t.id==='mail')return front();
    if(t.id==='notes')return catalog();
    if(t.id==='snow')return snow();
    if(t.id==='clock')return clock();
    const note=get('senderWord');
    scene('Coffee and a rice bowl',note?'On the back of a faded receipt, “'+note+'”':'The receipt is still warm enough to curl. The man at the desk has been here a long time. His coffee has a little skin on it.',
      [['Turn it over',receipt,'receipt'],['Sit with the author',meet,'sit'],end]);
  }
  function locals(id,t,local){
    const who=local('before-send','Jason',29,'Male','jason',{hair:3,facial:0,shirtColor:'#38678b'});
    const kara=FarmCEPPeople.actor('kara',2016);
    const visitor=local('left-brace',kara.name,kara.age,kara.sex,5,kara.appearance);
    who.onTime=visitor.onTime=true;return [who,visitor];
  }
  function make(){
    const targets=[],blocks=[],w=448,h=266;
    for(const [id,name,x,y,width] of [['dinner','Coffee and a rice bowl',65,128,86],['mail','On Time',224,128,106],
      ['clock','N days',383,128,78],['snow','A note in the margin',65,224,79],['notes','Notes on time',381,224,83]]){
      blocks.push({key:id,x:x-(width>>1),y:y-22,w:width,h:22});
      targets.push({id,kind:'look',label:name,onTime:true,x,y:y+7,hitbox:{x:x-(width>>1),y:y-70,w:width,h:71}});
    }
    targets.push({kind:'portal',id:'exit',to:'santabarbara',label:'Back to campus',x:224,y:248,arrival:{x:224,y:223},dir:'down',hitbox:{x:183,y:239,w:82,h:27}});
    const floor=document.createElement('canvas');floor.width=w;floor.height=h;
    return {w,h,name:'Isla Vista · 11:33 PM',bounds:{x:9,y:105,w:w-18,h:150},targets,blocks,spots:{},
      seats:[{x:169,y:155,face:'right',fixed:true},{x:282,y:167,face:'left',fixed:true}],spawn:targets.at(-1).arrival,paint:FarmOnTimeArt.room(floor)};
  }
  FarmLife.register({'on-time':()=>front()});
  return {front,has,locals,make,meet,use};
})();
