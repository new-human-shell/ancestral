/* A discarded print job. Each copy is legible on its own. Nothing here
   sends mail, advances the calendar or changes the old list of contacts. */
'use strict';
window.FarmFolds=(()=>{
  const {show,actions,canvas,text,fine,get,set,event,open,animate}=FarmPage;
  const A=FarmFoldArt;
  const read=()=>get('oneRoom',{});
  const save=data=>set('oneRoom',{...read(),...data});
  const back=['Put it back',()=>closeModal(),'back'];
  const page=(title,label,body,list)=>show(title,canvas(184,118,label)+body,[...list,back],'folds');
  const controls='<div class="fp-fingers"></div>';
  const live='<p class="fp-aside" role="status"></p>';
  const card=line=>'<article class="fp-leaf">'+esc(line)+'</article>';
  const brush=root=>FarmPlacesArt.kit(root.querySelector('canvas'));
  const moving=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
  function trace(key){
    const traces=get('traces2017',[]);
    if(!traces.includes(key))set('traces2017',[...traces,key]);
  }
  function hands(root,list){
    const row=root.querySelector('.fp-fingers');
    row.replaceChildren();actions(list,row);
    return [...row.children];
  }
  function tween(root,ms,draw,next){
    const t=performance.now();
    function step(now){
      if(!root.isConnected||!modal.open)return;
      const u=moving()?Math.max(0,Math.min(1,(now-t)/ms)):1;
      draw(u);
      if(u<1)requestAnimationFrame(step);else next();
    }
    step(t);
  }
  function touch(el,fn){
    el.onclick=e=>{
      const b=el.getBoundingClientRect();
      fn((e.clientX-b.left)*184/b.width,(e.clientY-b.top)*118/b.height);
    };
  }
  const paper=label=>[label,()=>read().book?book():sheet(),'paper'];
  function clip(){
    let left=false,right=false;
    const root=page('Two wire handles','A heavy binder clip with both handles down',
      controls+live,[['Squeeze',squeeze,'press']]);
    const a=brush(root),note=root.querySelector('[role=status]');
    const buttons=hands(root,[['Left handle',()=>lift(0),'left'],['Right handle',()=>lift(1),'right']]);
    function draw(){
      A.staple(a,left,right,false);
      [left,right].forEach((v,i)=>buttons[i].setAttribute('aria-pressed',String(v)));
      note.textContent=left&&right?'The handles stand up next to each other.':
        left||right?'One handle sticks up over the edge.':'The wires lie flat against the first and last pages.';
    }
    function lift(j){if(j===0)left=!left;else right=!right;draw();}
    function squeeze(){
      if(!left||!right){note.textContent='There’s nothing to squeeze. Try lifting both handles.';return;}
      save({free:true});trace('clip-teeth');
      const leaf=page('A stack of manuscripts','A blue page with a shipping label and a row of pinpricks',
        text('Six title pages. Every one of them has a little rainbow of rust where the wire bit into it.')+
        (get('traces2017',[]).includes('mail-label')?fine('A forwarding sticker. I’ve seen the other half of this one.'):fine('The address is gone. A box on the label says HOLD.'))+
        card('Rooms with the lights on\nNotes for a talk\n2017'),[
        paper('Lift the lined sheet'),['The office window','campus-office','office'],['Put the clip back on',clip,'again']]);
      A.staple(brush(leaf),true,true,true);
    }
    touch(a.d.canvas,x=>lift(x<85?0:1));draw();
  }
  const job=[
    'A strip of clean paper comes up between the rollers.',
    'DRAFT     ·     2017\nSubject    a forwarding address',
    'I’ve gone back to the office to pick up a few things.',
    'Could you hold any mail that comes for me until',
    'There’s a picture on the side facing the table.'
  ];
  function queue(){
    let n=read().rows||0;
    const root=page('One page waiting','A dot matrix printer with a knob on either end',
      controls+'<article class="fp-leaf" role="status"></article><p class="fp-aside"></p>'+fine('Kleene · a printout of an unsent draft'),[
        ['Slide the paper out',remove,'eject'],['Close the lid','desktop','desk']]);
    const a=brush(root),status=root.querySelector('[role=status]');
    const buttons=hands(root,[['Roll back',()=>roll(-1),'rewind'],['Line feed',()=>roll(1),'feed']]);
    function roll(step){
      n=Math.max(0,Math.min(4,n+step));
      if(step)save({rows:n});
      if(n>=3)trace('paper-draft');
      A.spool(a,n);buttons[0].disabled=!n;buttons[1].disabled=n===4;
      status.textContent=(n?job.slice(1,Math.min(4,n+1)).join('\n'):job[0]);
      root.querySelector('.fp-aside').textContent=n===4?job[4]:'';
    }
    function remove(){
      if(n<4){status.textContent='Still caught in the roller. Turn the knob on the right.';return;}
      save({verso:false});sheet();
    }
    touch(a.d.canvas,x=>roll(x<92?-1:1));roll(0);
  }
  function project(){
    let slot=read().window||0,on=read().bulb??true;
    const root=page('On the other side of the list','A graph in moving stripes of afternoon light',
      controls+live+card('Rooms with the lights on\n\nFrom this desk, is it possible to count the people still at work?'),[
      ['Try the switch',switchLight,'light'],paper('A small drawing in the corner'),
      ['Walk out by the water','campus-tide','out']]);
    const note=root.querySelector('[role=status]'),a=brush(root);
    const buttons=hands(root,[['Earlier',()=>change(-1),'earlier'],['Later',()=>change(1),'later']]);
    function change(dir){
      slot=Math.max(0,Math.min(3,slot+dir));save({window:slot,bulb:on});A.shadow(a,slot,on);
      buttons[0].disabled=!slot;buttons[1].disabled=slot===3;
      note.textContent=[
        'Noon. I can’t see a thing past the reflection of my hand.',
        'Three. A strip of sun has gone halfway across the desk.',
        'Five. More windows light up as the people go home.',
        on?'Eight. There’s one square of yellow directly opposite me.':'Eight. It was the reflection of my own lamp.'
      ][slot];
      if(slot===3&&!on){trace('room-lamp');save({reflection:true});}
    }
    function switchLight(){on=!on;change(0);}
    touch(a.d.canvas,()=>switchLight());change(0);
  }
  function photo(){
    let edge=read().ticket?1:0,busy=false;
    const root=page('Under the ferry ticket','A small photograph partly covered by a stub',
      controls+live,[paper('The book folded around the print'),['Back to the ferry','exchange-ferry','ferry']]);
    const note=root.querySelector('[role=status]'),a=brush(root);
    const [button]=hands(root,[['Pull the stub out',move,'pull']]);
    function draw(){
      A.stub(a,edge);
      note.textContent=!edge?'The ticket has gone soft from staying in my pocket. There’s a stiff little rectangle behind it.':
        read().lamp?'Two oranges on a windowsill. The dots of light are the same shape as the holes in the paper shade.':
        'Two oranges on a windowsill. In pencil on the back, “I got the light right this time.”';
      button.textContent=edge?'Put the stub back':'Pull the stub out';
    }
    function move(){
      if(busy)return;
      busy=true;tween(root,460,q=>A.stub(a,edge?1-q:q),()=>{
        edge=1-edge;busy=false;save({ticket:!!edge});if(edge)trace('two-oranges');draw();
      });
    }
    touch(a.d.canvas,move);draw();
  }

  // Crease, open, cut, then squash. The player can stop, study the
  // reverse, leave, come back or flatten the booklet at any time.
  function sheet(){
    trace('lined-leaf');
    const root=page('Between two flaps','A sheet of lined paper, with a row of upside-down pictures on the back',
      controls+live+'<details><summary>Faint creases</summary>'+
      text('Fold the short edges together. Open it up. Bring both ends to the middle and open it again. Make one crease the long way. There’s a cut between the two dark dots.')+
      '</details>',[
        ['Turn the sheet over',()=>fold(8),'flip'],['Try a clean copy',fresh,'fresh'],
        read().book&&['Read the other copy',()=>book(),'read']]);
    const a=brush(root),note=root.querySelector('[role=status]');
    let busy=false;
    function render(msg=''){
      const s=read();
      A.flat(a,s);
      if(s.verso){
        hands(root,[['Look at the other side',()=>fold(8),'front']]);
        note.textContent='2017. A forwarding label stuck over a draft. One line trails off at the word “until.”';
      }else if(s.folds!==7){
        const rows=[['End to end',()=>fold(1),'half'],['Ends to middle',()=>fold(2),'ends'],['Lengthwise',()=>fold(4),'long']];
        const buttons=hands(root,[...rows,['Along the line',()=>render('The scissors need a crease to follow. There are four creases in all.'),'slit']]);
        for(const [i,flag] of [1,2,4].entries())buttons[i].setAttribute('aria-pressed',String(!!(s.folds&flag)));
        note.textContent=msg||(s.folds?'The folded edge leaves a pale stripe. Another one runs across it.':
          'A stray piece of paper. Half the rooms are upside down. The numbers seem to be all wrong.');
      }else{
        const cut=s.cut||0;
        A.scissors(a,cut);
        if(cut===4){
          hands(root,[['Stand it on edge',pinch,'stand']]);
          note.textContent='The paper opens in the middle. The two ends are still attached.';
        }else{
          hands(root,[['One snip',snip,'snip']]);
          note.textContent=cut?'The blades are on the line. Keep going to the second dot.':'The blades fit into a tiny notch. These are the only two dots.';
        }
      }
    }
    function fresh(){
      if(busy)return;
      save({cut:0,folds:0,verso:false,pressure:0});render();
    }
    function fold(bit){
      if(busy)return;
      const s=read();
      busy=true;
      tween(root,bit===8?340:560,q=>A.flat(a,s,bit,q),()=>{
        busy=false;
        if(bit===8)save({verso:!s.verso});
        else save({folds:(s.folds||0)|bit});
        render();
        const id=({1:'half',2:'ends',4:'long'})[bit];
        if(id)root.querySelector('[data-choice="'+id+'"]')?.focus({preventScroll:true});
      });
    }
    function snip(){
      if(busy)return;
      save({cut:Math.min(4,(read().cut||0)+1)});render();
    }
    touch(a.d.canvas,(x,y)=>{
      const s=read();
      if(s.verso)return fold(8);
      if(s.folds===7)return s.cut===4?pinch():snip();
      if(Math.abs(y-59)<11)return fold(4);
      fold(Math.abs(x-92)<20?1:2);
    });
    render();
  }
  function pinch(){
    let z=read().pressure||0,busy=false;
    const root=page('A small opening','The slit opens into a diamond as you press the two ends together',
      controls+live,[['Close around the blue cover',bind,'bind'],['Open it out',()=>{save({pressure:0});sheet();},'flat']]);
    const a=brush(root),note=root.querySelector('[role=status]');
    const buttons=hands(root,[['Pull apart',()=>press(-1),'pull'],['Press the ends in',()=>press(1),'push']]);
    function draw(){
      A.pinch(a,z,!!read().lamp);
      note.textContent=['The pictures face out. There’s a little gap along the top.',
        'The two sides move away from one another.','From above it looks like a diamond.',
        'The two inside corners almost touch.','Four little wings. The blue cover is on the right.'][z];
      buttons[0].disabled=!z;buttons[1].disabled=z===4;
    }
    function press(direction){
      if(busy||z+direction<0||z+direction>4)return;
      busy=true;
      tween(root,240,q=>A.pinch(a,z+direction*q,!!read().lamp),()=>{
        z+=direction;save({pressure:z});busy=false;draw();
      });
    }
    function bind(){
      if(busy)return;
      if(z!==4){note.textContent='The inside corners have to meet first.';return;}
      save({book:true});trace('little-volume');
      event('one-room','A book of eight pages made with one cut in an old piece of paper.');
      book(1);
    }
    touch(a.d.canvas,()=>press(z<4?1:-1));draw();
  }
  const lines={
    1:'A dot of orange peel is stuck to the blue ink.\n\nONE ROOM\n2017',
    2:'The man downstairs says this room is a single.\n\nI’ve brought a great many books.',
    4:'I gave them the chair.\n\nI took it back. I made them into a table instead.',
    6:'At the table I drew a room with a window.\n\nI drew the light on the table so I could see what I was doing.',
    8:'The other chair is in a different hand.'
  };
  const pages=[1,2,4,6,8];
  function book(index=read().page||1){
    let i=index,busy=false;
    const root=page('One Room','The covers and facing pages of a little hand printed book',
      controls+'<article class="fp-leaf" role="status"></article><div class="fp-corner"></div>',[
      ['Unfold it again',()=>{save({folds:7,cut:4,verso:false,pressure:0});sheet();},'flat'],
      ['Put it on the low shelf','reach-hall','hall']]);
    const a=brush(root),note=root.querySelector('[role=status]'),last=root.querySelector('.fp-corner');
    const buttons=hands(root,[['‹ Earlier',()=>turn(-1),'prev'],['Next ›',()=>turn(1),'next']]);
    function draw(){
      save({page:i});A.turn(a,i,!!read().lamp);note.textContent=lines[i];
      if(i===8&&read().reflection)note.textContent+=' Two little squares of light, one just the reflection of the other.';
      buttons[0].disabled=i===1;buttons[1].disabled=i===8;
      last.replaceChildren();
      if(i===8||read().lamp)actions([[read().lamp?'See it after dark':'Open the covers until they touch',light,'lamp']],last);
    }
    function turn(direction){
      const next=pages[pages.indexOf(i)+direction];if(busy||!next)return;
      busy=true;
      tween(root,300,q=>{
        if(i===1||i===8){if(q>.5)A.turn(a,next,!!read().lamp);}
        else A.turn(a,i,!!read().lamp,direction*q);
      },()=>{busy=false;i=next;draw();});
    }
    touch(a.d.canvas,x=>turn(x<92?-1:1));draw();
  }
  function light(){
    const s=get('reach',{}),later=FarmReach.later(),drawing=s.fridge;
    save({lamp:true});
    const root=page('On the low shelf','Light is coming through windows cut in the folded book',
      text(later?'Someone’s drawn a whole street on the back. The light in the library comes on when the first person comes in.':
        'The paper stays open by itself. Luna sets it over the little light on the library desk. Eight windows come on.')+
      (drawing?fine('Beside it, a copy of Luna’s drawing · '+drawing.caption):
        read().ticket?fine('Two oranges in a little rectangle of light.'):''),
      [['Read it under the lamp',()=>book(1),'read'],['Go into the long room','reach-hall','hall'],
        ['Bring a picture from home',()=>FarmReachTown.gallery(),'picture']]);
    animate(root,(_,n,d)=>A.lamp(FarmPlacesArt.kit(d.canvas),n,s),moving()?280:0);
  }
  function shelf(){
    const s=read();
    if(s.lamp)return light();
    if(s.book)return book();
    const root=page('In a gap between books','One sheet with a crease across its middle',
      text('There’s a blue corner sticking out. Aster has left a piece of string around the book to keep it from falling apart.')+
      fine('It comes flat when you take off the string.'),[paper('Take it out')]);
    A.flat(brush(root),{folds:4});
  }
  function counter(a,x,y,n){if(read().lamp)A.counter(a,x,y,n);}
  FarmLife.register({'paper-queue':queue,'one-room':shelf});
  return {clip,project,photo,sheet,shelf,counter,read};
})();
