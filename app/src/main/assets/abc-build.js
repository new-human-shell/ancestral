/* Wooden block puzzles. The same pieces stamp the pattern card, tray and play mat. */
'use strict';
window.ABCBuild=(()=>{
  const W=112,H=96,ink='#392a47',cream='#fffadb';
  const colors={
    red:['#ff5a54','#ab3544','#ff9f82','#ffdbd0'],
    blue:['#359ee8','#2559a4','#86e1ff','#cbe8f8'],
    gold:['#ffca39','#da7823','#fff394','#ffebad'],
    green:['#56ce86','#157e6a','#b0f48a','#ccf1d5'],
    plum:['#a584e5','#634595','#e6b6ff','#e9ddff']
  };
  const block=(name,color,shape,x,y,w,h,detail)=>({name,color,shape,x,y,w,h,detail});
  // The first piece in each pattern gets a double-width bin when space is tight.
  const models=[
    ['Boat',[
      block('Blue hull','blue','hull',2,62,108,31,'hull'),
      block('Gold sail','gold','right',57,12,46,50),
      block('Red sail','red','left',9,2,46,60,'star')
    ]],
    ['House',[
      block('Red roof','red','peak',1,3,110,45,'round'),
      block('Green window','green','box',5,48,34,45,'pane'),
      block('Blue door','blue','box',39,48,34,45,'door'),
      block('Gold window','gold','box',73,48,34,45,'pane')
    ]],
    ['Truck',[
      block('Red bumper','red','box',2,34,108,28,'bumper'),
      block('Purple wheel','plum','disc',68,62,32,32,'wheel'),
      block('Blue cab','blue','cab',63,2,41,32,'cab'),
      block('Green cargo','green','box',5,4,58,30,'cargo'),
      block('Purple wheel','plum','disc',12,62,32,32,'wheel')
    ]],
    ['Rocket',[
      block('Red nose','red','peak',32,1,48,30),
      block('Blue fin','blue','right',76,35,34,42),
      block('Gold flame','gold','flame',37,68,38,27,'fire'),
      block('Purple body','plum','box',36,31,40,37,'round'),
      block('Green fin','green','left',2,35,34,42)
    ]]
  ];
  function canvas(w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;c.setAttribute('aria-hidden','true');
    return c;
  }
  function paint(piece,guide=false){
    const {shape,w,h,color,detail}=piece;
    const c=canvas(w,h),d=c.getContext('2d'),{rect:r,ellipse:e,poly:p}=FarmArt.brush(d);
    const [face,side,shine,tint]=colors[color],cx=w>>1,cy=h>>1;
    // Inset the bevel pixel by pixel so the dark rim stays the same thickness
    // on a sloped sail, a wheel and a flat face, even in the small picture card.
    const rim=guide?'#537080':ink;
    if(shape==='disc')e(cx,cy,cx-1,cy-1,rim);
    else if(shape==='peak')p([[0,h-5],[cx-3,0],[cx+3,0],[w,h-5],[w-2,h],[2,h]],rim);
    else if(shape==='left')p([[0,h-5],[w-5,0],[w,2],[w,h-2],[w-2,h],[1,h]],rim);
    else if(shape==='right')p([[0,2],[5,0],[w,h-5],[w-1,h],[2,h],[0,h-2]],rim);
    else if(shape==='hull')p([[2,0],[w-2,0],[w,4],[w-16,h],[16,h],[0,4]],rim);
    else if(shape==='cab')p([[0,2],[2,0],[w-12,0],[w,15],[w,h],[0,h]],rim);
    else if(shape==='flame')p([[2,0],[w-2,0],[w,4],[cx+2,h],[cx-2,h],[0,4]],rim);
    else p([[0,3],[3,0],[w-3,0],[w,3],[w,h-3],[w-3,h],[3,h],[0,h-3]],rim);
    const mask=d.getImageData(0,0,w,h).data;
    const inside=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&mask[4*(x+y*w)+3];
    for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
      if(!inside(x-2,y)||!inside(x+2,y)||!inside(x,y-2)||!inside(x,y+2))continue;
      const high=!inside(x,y-4)||!inside(x-3,y),low=!inside(x,y+5)||!inside(x+4,y);
      const tone=guide?(high?'#96afb5':tint):low?side:high?shine:face;
      r(x,y,1,1,tone);
    }
    if(guide)return c;
    if(detail==='star'){
      const x=w-16,y=h-19;
      p([[x,y-10],[x+3,y-4],[x+10,y-3],[x+5,y+2],[x+6,y+9],[x,y+5],[x-6,y+9],[x-5,y+2],[x-10,y-3],[x-3,y-4]],cream);
    }
    function glass(x,y,rad){
      e(x,y,rad,rad,ink);e(x,y,rad-2,rad-2,cream);
      e(x,y,rad-4,rad-4,'#23719d');e(x,y-1,rad-5,rad-5,'#60d4ee');
      r(x-2,y-3,3,2,cream);
    }
    if(detail==='round')glass(cx,cy+(shape==='peak'?6:0),shape==='peak'?10:13);
    if(detail==='hull'){
      r(6,5,w-12,3,cream);
      for(const x of [cx-20,cx,cx+20])glass(x,17,7);
    }
    if(detail==='pane'){
      r(6,8,22,24,side);r(7,8,20,22,cream);r(9,10,16,18,'#28719e');
      r(9,10,16,6,'#7cd7ee');r(10,11,3,3,cream);
      r(16,10,2,18,cream);r(9,18,16,2,cream);r(5,30,24,3,cream);
    }
    if(detail==='door'){
      e(cx,17,11,11,side);r(cx-11,17,23,24,side);
      e(cx,17,9,9,'#23638b');r(cx-9,17,19,24,'#23638b');
      e(cx,16,6,6,'#8ef4ea');r(cx-5,16,11,6,'#8ef4ea');
      r(cx-1,9,2,14,cream);r(cx-6,15,13,2,cream);
      e(cx+5,29,3,3,'#ffcd42');r(cx+4,27,2,2,cream);
    }
    if(detail==='bumper'){
      r(6,6,w-12,4,cream);r(6,16,9,6,'#ffdb75');r(w-15,16,9,6,'#ffdb75');
      for(let x=31;x<80;x+=10)r(x,15,5,6,side);
    }
    if(detail==='cargo'){
      for(let x=10;x<53;x+=10){r(x,7,4,15,side);r(x+1,7,3,14,shine);}
    }
    if(detail==='cab'){
      p([[7,6],[26,6],[34,17],[34,20],[7,20]],cream);
      p([[10,8],[25,8],[31,17],[10,17]],'#65d7e7');r(12,8,3,6,'white');
      r(7,23,8,2,side);
    }
    if(detail==='wheel'){
      e(cx,cy,10,10,ink);e(cx,cy,8,8,cream);e(cx,cy,5,5,'#f9ab33');r(cx-2,cy-3,3,2,'white');
    }
    if(detail==='fire')p([[10,5],[28,5],[19,18]],'#f35b36');
    return c;
  }
  function icon(){
    const c=canvas(48,48),d=c.getContext('2d');
    d.imageSmoothingEnabled=false;
    for(const piece of [
      block('','red','peak',1,2,46,21),
      block('','blue','box',4,23,20,22),
      block('','gold','box',24,23,20,22)
    ])d.drawImage(paint(piece),piece.x,piece.y);
    return c;
  }
  function play(board,n,say,win,hint,book,save){
    const [name,pieces]=models[n%models.length];
    board.innerHTML=`
      <div class="abc-build">
        <div class="abc-kit">
          <div class="abc-bin" role="group" aria-label="Blocks"></div>
          <div class="abc-pattern"><div class="abc-postcard" role="img"><span></span><div class="abc-dots"></div></div></div>
          <div class="abc-blueprint"><div class="abc-mat" role="group"></div></div>
        </div>
      </div>`;
    const kit=board.firstElementChild;
    const card=kit.querySelector('.abc-postcard'),dots=card.lastElementChild;
    const mat=kit.querySelector('.abc-mat'),bin=kit.querySelector('.abc-bin');
    const picture=canvas(W,H),image=picture.getContext('2d');
    card.firstElementChild.textContent=name;
    card.setAttribute('aria-label','Build a '+name.toLowerCase());
    dots.before(picture);
    mat.setAttribute('aria-label',name+' outlines');
    bin.dataset.pieces=String(pieces.length);
    // Tabbing visits the blocks first. Keyboard selection moves to the matching outline.
    let selected=null,drag=null,count=0;
    const slots=[],buttons=[],startHint='Drag or tap a block';
    const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
    function button(parent,label,i){
      const el=document.createElement('button');
      el.type='button';el.setAttribute('aria-label',label);el.dataset.piece=String(i);
      parent.append(el);return el;
    }
    function select(i){
      selected=i;
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      for(const slot of slots)slot.classList.toggle('abc-fit',!slot.disabled&&matches(slot));
    }
    function matches(slot){
      return selected!==null&&pieces[selected].name===pieces[slot.dataset.piece].name;
    }
    function attempt(slot,keyboard=false){
      if(selected===null){hint('Pick a block first');return;}
      if(!slot||slot.disabled||!matches(slot)){
        if(slot&&motion())slot.animate([{translate:'-3px'},{translate:'3px'},{translate:'0px'}],{duration:150});
        hint('Try the bright shape');
        return;
      }
      const b=buttons[selected],sprite=b.firstChild;
      slot.replaceChildren(sprite);
      slot.disabled=b.disabled=true;
      slot.setAttribute('aria-label',pieces[selected].name+' in place');
      select(null);
      dots.children[count++].classList.add('abc-filled');
      if(motion())sprite.animate([{transform:'scale(1.10)'},{transform:'scale(.94)'},{transform:'scale(1)'}],{duration:210});
      if(count===pieces.length){
        win();
        if(keyboard)board.nextElementSibling?.querySelector('button')?.focus();
      }else{
        hint(count===pieces.length-1?'One more block!':startHint);
        if(keyboard)buttons.find(el=>!el.disabled).focus();
      }
    }
    function near(e){
      return slots.find(slot=>{
        if(slot.disabled||!matches(slot))return false;
        const r=slot.getBoundingClientRect(),pad=Math.min(24,Math.max(12,r.height*.18));
        return e.clientX>=r.left-pad&&e.clientX<=r.right+pad&&e.clientY>=r.top-pad&&e.clientY<=r.bottom+pad;
      });
    }
    function move(e){
      if(e.pointerId!==drag?.id)return;
      if(!drag.ghost){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
        select(drag.index);
        const b=buttons[selected],r=slots[selected].getBoundingClientRect();
        const ghost=drag.ghost=paint(pieces[selected]);
        ghost.className='abc-floating';
        ghost.style.width=r.width+'px';ghost.style.height=r.height+'px';
        kit.append(ghost);b.classList.add('abc-lift');
      }
      const r=near(e)?.getBoundingClientRect(),style=drag.ghost.style;
      style.left=(r?r.left+r.width/2:e.clientX)+'px';
      style.top=(r?r.top+r.height/2:e.clientY-12)+'px';
      drag.ghost.classList.toggle('abc-snap',!!r);
    }
    function end(e){
      if(e.pointerId!==drag?.id)return;
      const {index,ghost}=drag;
      drag=null;
      if(!ghost)return;
      ghost.remove();buttons[index].classList.remove('abc-lift');
      if(e.type==='pointerup'&&board.getClientRects().length)attempt(near(e));
      else{select(null);hint(startHint);}
    }
    pieces.forEach((piece,i)=>{
      const sprite=paint(piece);
      image.drawImage(sprite,piece.x,piece.y);
      dots.append(document.createElement('i'));
      const slot=button(mat,'Place '+piece.name.toLowerCase(),i);
      slot.style.left=piece.x*100/W+'%';slot.style.top=piece.y*100/H+'%';
      slot.style.width=piece.w*100/W+'%';slot.style.height=piece.h*100/H+'%';
      slot.append(paint(piece,true));slots.push(slot);
      slot.onclick=e=>{if(!drag)attempt(slot,e.detail===0);};
      const b=button(bin,piece.name,i);b.append(sprite);buttons.push(b);
      let moved=false;
      b.onpointerdown=e=>{
        if(drag||e.button!==0||!e.isPrimary)return;
        moved=false;b.setPointerCapture(e.pointerId);
        drag={id:e.pointerId,index:i,x:e.clientX,y:e.clientY};
      };
      b.onpointermove=e=>{move(e);if(drag?.ghost)moved=true;};
      b.onpointerup=b.onpointercancel=b.onlostpointercapture=end;
      b.onclick=e=>{
        if(drag||(e.detail&&moved))return;
        select(i);hint('Tap its shape!');
        if(e.detail===0)slots.find(s=>!s.disabled&&matches(s)).focus();
      };
    });
    select(null);
    return {prompt:()=>{},hint:startHint};
  }
  return {play,icon};
})();
