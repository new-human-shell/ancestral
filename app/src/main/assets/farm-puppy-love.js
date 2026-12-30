/* The shelf copy is a sprite. Once it's open, each leaf uses the untouched
   photograph and the same transcription that Terminal searches. */
'use strict';
window.FarmPuppyLove=(()=>{
  const directory='US/NC/Wilmington/Susie and Mark/upstairs bookcase/Puppy Love/';
  const pages=[
    [304546,'Hand-drawn cover',`Puppy Love
By Jason & Susie Wilkes`],
    [304547,'Mickey wears a party hat beside his doghouse.',`M
Mickey is a little dog,
His coat is white and brown.
And every day when we come home,
He acts just like a clown.`],
    [304548,'Mickey chases a tennis ball.',`Woof
He hops and runs and licks and barks,
And in general acts real hyper.
He begs to go and see his friend,
A small puppy named Piper.`],
    [304550,'Mickey runs down the road to Piper’s house.',`Piper is a little dog.
She lives on down our street.
One day last March, our luck was great,
And Piper and Mickey did meet.`],
    [304551,'Mickey sits between two halves of a broken barricade.',`These two pups are six months old.
They’re both Jack Russell Terriers.
And when it comes to having fun,
They break down all the barriers.`],
    [304552,'Mickey thinks of Piper under a tree surrounded by toys.',`Daily Growl
I ♥ Piper
As true friends do, they share their toys.
Piper never goes for other boys.`],
    [304553,'A heart-shaped photograph of the dogs beneath a rainbow.',`It is said that dogs are Man’s best friend
And usually this is true.
But when it comes to Mickey,
Only Piper will do.`]
  ];
  pages.forEach(([, ,text],i)=>FarmWorldText.register(directory+(i?'0'+i:'00-cover')+'.txt',text));

  function cover(c){
    const {rect:r,ellipse:e,poly}=FarmArt.brush(c.getContext('2d'));
    const {line}=FarmPlacesArt.kit(c),ink='#412735';
    const pencil=(points,color,size=2)=>{
      for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],color,size);
    };
    // Comb binding and the uneven edges of the construction paper.
    r(3,0,93,120,ink);r(4,1,91,118,'#d69a61');r(5,2,89,115,'#f5d298');
    r(6,2,87,1,'#ffeab6');r(6,115,87,1,'#e4b476');r(6,118,87,1,'#fff1c3');
    for(let y=6;y<116;y+=8){
      r(4,y,6,4,'#875535');r(0,y-1,8,4,ink);
      r(1,y,6,2,'#fff0ca');r(1,y+1,6,1,'#d5b490');
    }
    for(let i=0;i<175;i++)r(11+FarmArt.noise(i,1)%81,4+FarmArt.noise(i,2)%109,1,1,i%4?'#f1c58d':'#fbe3ae');
    const green='#2f7955',blue='#316899',red='#ba4b41';
    const p=(x,y,color,height)=>pencil([[x,y+height],[x+1,y],[x+6,y],[x+9,y+2],[x+10,y+5],[x+8,y+8],[x+5,y+9],[x+1,y+8]],color);
    p(16,9,ink,17);
    pencil([[33,15],[32,22],[34,25],[39,26],[42,24],[43,17]],green);
    p(48,16,blue,15);p(63,17,'#d27a62',16);
    pencil([[78,18],[81,27],[87,19]],'#784368');
    pencil([[81,27],[76,34]],'#784368');
    const dog=[[27,58],[40,50],[48,43],[44,39],[47,36],[51,36],[58,40],[57,47],
      [61,52],[70,49],[74,49],[77,53],[78,59],[76,61],[70,60],[67,58],[65,61],
      [70,74],[70,78],[67,80],[44,78],[42,76],[42,71],[32,73],[28,72],[27,69],
      [29,66],[37,63],[27,65],[23,64],[21,61],[23,57],[27,58]];
    poly(dog,'#c47b4b');
    poly([[28,62],[40,59],[36,63],[26,65]],'#e9a16b');
    poly([[42,72],[51,74],[63,74],[67,69],[70,78],[65,80],[43,78]],'#ad603e');
    for(let i=0;i<53;i++)r(44+FarmArt.noise(i,3)%17,53+FarmArt.noise(i,4)%17,1,2+i%4,i%2?'#ce8756':'#be7346');
    pencil(dog,ink);pencil([[47,38],[51,38],[56,41]],'#e69f6a',1);
    e(24,60,3,3,ink);e(23,59,1,1,'#a88772');e(45,54,1,1,ink);
    for(const [x,y,s] of [[72,53,2],[70,56,1],[75,55,1]])e(x,y,s,s,'#88392b');
    pencil([[17,89],[16,105],[29,104]],red);
    pencil([[39,94],[35,98],[35,103],[38,105],[43,104],[46,100],[45,96],[42,94],[39,94]],ink);
    pencil([[53,94],[55,105],[63,93]],blue);
    pencil([[70,99],[82,99],[81,95],[78,93],[73,94],[70,98],[70,102],[74,105],[81,105]],green);
  }

  function takeOut(){
    const root=FarmPage.show('Upstairs bookcase',
      '<button type="button" class="puppy-binding" aria-label="Open Puppy Love by Jason and Susie Wilkes">'+
      '<canvas width="96" height="120" aria-hidden="true"></canvas>'+
      '<span>Jason &amp; Susie Wilkes</span></button>',
      [['Open Puppy Love',read,'read'],['Put it back',closeModal,'leave']],'puppy-cover');
    cover(root.querySelector('canvas'));
    root.querySelector('.puppy-binding').onclick=read;
  }

  function read(){
    const root=FarmPage.show('Puppy Love',
      '<div class="puppy-leaf"><img draggable="false" alt=""><div class="puppy-words" hidden></div></div>'+
      '<div class="puppy-controls">'+
      '<button type="button" aria-label="Previous page">‹</button>'+
      '<output aria-live="polite"></output>'+
      '<button type="button" aria-label="Show transcription" aria-pressed="false">Aa</button>'+
      '<button type="button" aria-label="Next page">›</button></div>',[],'puppy-reader');
    const leaf=root.querySelector('.puppy-leaf'),img=leaf.querySelector('img'),words=leaf.lastElementChild;
    const [prev,transcript,next]=root.querySelectorAll('button'),page=root.querySelector('output');
    let current=0,start=null;
    function paint(){
      const [source,description,text]=pages[current];
      img.alt=description+' '+text;
      img.src='art/puppy-love-'+source+'.webp';
      words.textContent=text;
      page.textContent=current?'Page '+current+' / '+(pages.length-1):'Cover';
      const active=document.activeElement;
      prev.disabled=current===0;
      next.disabled=current===pages.length-1;
      if(active===prev&&prev.disabled)next.focus({preventScroll:true});
      if(active===next&&next.disabled)prev.focus({preventScroll:true});
    }
    function turn(step){
      if(!pages[current+step])return;
      current+=step;
      paint();
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const edge=step>0?'left center':'right center';
        leaf.animate([
          {transformOrigin:edge,transform:'perspective(900px) rotateY('+(step*-38)+'deg)',filter:'brightness(.72)'},
          {transformOrigin:edge,transform:'none',filter:'brightness(1)'}
        ],{duration:230,easing:'ease-out'});
      }
    }
    prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);
    transcript.onclick=()=>{
      img.hidden=!img.hidden;words.hidden=!img.hidden;
      transcript.setAttribute('aria-pressed',String(img.hidden));
      transcript.setAttribute('aria-label',img.hidden?'Show photograph':'Show transcription');
    };
    leaf.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      start=e;leaf.setPointerCapture(e.pointerId);
    };
    leaf.onpointercancel=()=>{start=null;};
    leaf.onpointerup=e=>{
      if(start?.pointerId!==e.pointerId)return;
      const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>Math.max(25,Math.abs(dy)))turn(dx<0?1:-1);
      else if(Math.hypot(dx,dy)<8&&!img.hidden){
        const box=leaf.getBoundingClientRect();
        turn(e.clientX<box.left+box.width/2?-1:1);
      }
    };
    root.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return;
      e.stopPropagation();e.preventDefault();turn(e.key==='ArrowRight'?1:-1);
    };
    paint();next.focus({preventScroll:true});
  }
  return {takeOut};
})();
