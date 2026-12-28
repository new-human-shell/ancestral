/* A little invitation shared by a shop sign, Debbie's phone and Hurry's run.
   The thread belongs to this copy of Station Row. No phone, mail or camera API. */
'use strict';
window.FarmHelen=(()=>{
  const {show,text,fine,event,canvas,animate}=FarmPage;
  const read=()=>FarmRow.entry('helen'),save=patch=>FarmRow.remember('helen',patch);
  const later=['I’ll come by later',()=>closeModal(),'later'];
  const portrait=(emoji,description)=>
    '<div class="life-speaker"><img class="life-portrait" src="'+FarmPortraits.image('helen')+'" alt="">'+
    '<div><b>Helen</b><p><span role="img" aria-label="'+escAttr(description)+'">'+emoji+'</span></p></div></div>';
  const wash=()=>FarmGame.inspect().area==='row-wash';
  function entry(source){
    const s=read();
    const label=s.reply?'Helen is waiting for you':s.photo?'Helen’s photograph':
      source==='sign'?'A sticker on the back':source==='turtle'?'A message tucked under the run':'Debbie’s friend Helen';
    return [label,()=>open(source),'helen',s.reply?'By the turtle in the wash house':s.photo?'🐢 📷':'🐢 🏁 ❓'];
  }
  function open(source){
    const s=read();
    if(s.reply)return wash()?arrived():directions();
    if(s.photo)return album();
    const line=source==='sign'?'A turtle sticker. Under it Debbie has pinned a printout of a message from her friend Helen.':
      source==='turtle'?'On the back of a laundry ticket, Debbie has copied out a message from her friend Helen.':
        '“Oh, it’s Helen.” Debbie pushes her glasses up with her wrist and tilts the phone your way.';
    invite(line);
  }
  function invite(line){
    show('Debbie & Helen',text(line)+portrait('🐢 🏁 ❓','Turtle, finish line, question mark')+
      text('Debbie wrote back, “He’s almost there.” That was forty minutes ago.'),[
      ['🐢 💨',()=>answer('fast'),'fast','He’s flying!'],
      ['🐢 💤',()=>answer('nap'),'nap','He stopped for a nap.']
    ],'station');
  }
  function answer(reply){
    save({reply});
    directions();
  }
  function directions(){
    const fast=read().reply==='fast';
    show('Debbie & Helen',(fast?portrait('🏃‍♀️ 💨 🥧 🥧 🥧','Running with three pies'):portrait('🤫 🫖 🥧 🥧 🥧','Quiet, a teapot and three pies'))+
      text('Debbie sends a voice note. “Those are egg tarts. My parents used to drive us halfway across L.A. for those.”')+
      text('“Listen. Helen found this old clip of our moms ordering in Cantonese.” Two voices in perfect unison, “三個蛋撻，唔該！” Then both girls crack up.'),[
      ['Meet Helen by the turtle',()=>{
        if(wash())return arrived();
        FarmGame.visitPlace('row-wash');
        FarmGame.walkTo({kind:'look',id:'turtle'});
      },'wash','The wash house on Station Row'],later
    ],'station');
  }
  function arrived(){
    const fast=read().reply==='fast';
    const root=show('The finish line',canvas(160,68,'Hurry beside three egg tarts and a strip of red ribbon')+
      portrait('🐢 🔍','A turtle under a magnifying glass')+
      text(fast?'Helen comes in out of breath. The egg tarts have all slipped to the same end of the box.':
        'Helen has wrapped the little bell over the door in a sock. She pours the tea without letting the lid rattle.')+
      text('Hurry is exactly where Debbie left him. Helen hands you one end of a red ribbon.'),[
      ['Bring the finish line to him',()=>finish('ribbon'),'ribbon'],
      ['Sit down and wait with her',()=>finish('wait'),'wait']
    ],'station');
    draw(root,fast);
  }
  function finish(choice){
    save({photo:{choice,reply:read().reply},reply:null});
    event('helen-'+choice,choice==='wait'?'Helen caught the moment Hurry put a foot on the other side.':'A picture of Hurry winning a race against a piece of ribbon.');
    album();
  }
  function album(){
    const {choice,reply}=read().photo,wait=choice==='wait';
    const root=show('Helen’s photograph',canvas(160,68,wait?'Hurry crossing the ribbon':'The ribbon crossing Hurry')+
      (wait?portrait('☕️ ☕️ ☕️ … 🐢 🏆','Three cups of tea, a long wait and a turtle with a trophy'):
        portrait('🏁 💨 🐢 😂','A speeding finish line, a turtle and tears of laughter'))+
      text(wait?'In the picture Helen’s finger is a blur. She was pointing at the foot. It’s the sharpest thing in the picture.':
        'Debbie has circled the streak of red. “Dude. Look how fast the finish line was going.”')+
      fine(reply==='fast'?'Three little yellow circles at one end of the box.':'There’s still a sock on the bell.'),[
      ['Send Helen another update',()=>invite('A new message arrives from Helen. Same question. Same turtle.'),'again'],
      ['Go see Hurry',()=>{if(wash())FarmRowPrint.use('wash','turtle');else FarmGame.visitPlace('row-wash');},'hurry'],
      ['Put the photo back',()=>closeModal(),'done']
    ],'station');
    draw(root,reply==='fast',choice);
  }
  // In one picture the turtle moves. In the other the ribbon does.
  function draw(root,fast,choice){
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const a=FarmPlacesArt.kit(root.querySelector('.life-pixel'));
    const {r,e,line,box}=a,ink='#392336',cream='#fff0c4',red='#b83740';
    animate(root,(_,n)=>{
      r(0,0,160,68,'#a46141');
      for(let x=2;x<160;x+=12){r(x,0,1,68,'#854735');r(x+1,0,1,68,'#c98754');}
      box(4,4,152,60,'#d9a060',ink,cream);box(8,8,144,52,cream,'#7f503a','#fee8a7');
      box(14,12,67,20,'#e3b57c',ink,cream);
      for(let i=0;i<3;i++){
        const x=(fast?42:26)+i*(fast?15:21);
        e(x,23,7,6,'#874230');e(x,21,7,6,'#e08c3c');e(x,21,5,4,'#ffcf47');r(x-3,19,4,1,cream);
      }
      const stage=still?1:Math.min(n/40,1),left=choice==='ribbon';
      const ribbon=126-(left?Math.round(stage*84):0),x=38+(choice==='wait'?Math.round(stage*87):0);
      if(left)for(let i=1;i<=3;i++)line(ribbon+i*4,38,ribbon+i*10,38,'#e49678');
      r(ribbon,10,3,48,red);r(ribbon,10,1,48,'#fd7d5c');
      for(let v=0;v<2;v++)for(let h=0;h<4;h++)r(ribbon-1+h*3,11+v*3,3,3,(h+v)%2?cream:ink);
      const step=Math.floor(n/5)%2;
      e(x,53,15,3,'#b57a4844');
      for(const j of [-1,1])r(x+(6+step)*j,49,4,5,'#466147');
      e(x+12,45,6,5,ink);e(x+12,45,5,4,'#b6d16a');r(x+14,42,2,2,ink);
      e(x,43,11,9,ink);e(x,43,10,8,'#698748');r(x-10,47,21,2,'#c2da76');
      for(let i=-1;i<=1;i++)e(x+5*i,41+Math.abs(i)*2,2,3,'#bad471');
    },still?0:95);
  }
  return {entry};
})();
