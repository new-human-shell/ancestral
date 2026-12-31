/* The desk copies. No connection is needed to read or enlarge the pages.
   Source plates in art/we-*.png, reduced to a local 24-colour palette
   the-book-of-we.org/_wtn/pages/ → genesis-1, genesis-2-opening,
     genesis-7, exodus-15, genesis-11, genesis-15, mistress/alphabet-history-1,
     mistress/authors-1.  the-book-of-us.org/pages/ → creation, zero-and-one,
     shell, babel. Covers from the same sites and LD's Burn Math Class art.
   Samuel and math are illustrated notes made for the game from the manuscripts
   in the-book-of-we/we-the-nameless/eng/08-samuel and
   new-human-school/burn-math-class (1c Ex Nihilo and 2c The Infinite Power). */
'use strict';
window.FarmWeBooks=(()=>{
  const root='art/we-';
  const inks={genesis:'#106363',samuel:'#584571',math:'#ad4128',sudocode:'#314970'};
  const gold='#fcd475',paper='#fff4ce',ink='#271c2d';
  function draw({rect:r},x,y,key='sudocode'){
    const color=inks[key];
    r(x-7,y-4,14,9,ink);r(x-6,y+2,12,2,'#d8a574');r(x-6,y+2,12,1,paper);
    r(x-7,y-5,14,7,ink);r(x-6,y-4,12,5,color);r(x-5,y-4,1,5,ink);
    if(key==='math'){
      for(let i=0;i<3;i++){r(x-2+i*3,y-i-1,1,1+i,gold);r(x-2+i*3,y-i-2,1,1,paper);}
    }else if(key==='sudocode'){
      r(x-2,y-3,1,1,paper);r(x-1,y-2,1,1,paper);r(x-2,y-1,1,1,paper);r(x+1,y-1,3,1,'#ff967a');
    }else{
      r(x-2,y-3,1,2,gold);r(x+2,y-3,1,2,gold);r(x-1,y-1,1,1,gold);r(x+1,y-1,1,1,gold);r(x,y-2,1,1,gold);
      r(x+3,y+2,2,3,key==='genesis'?'#de5331':'#65c5e6');
    }
  }
  function drawOpen({rect:r},x,y){
    r(x-14,y-5,28,11,ink);r(x-13,y-4,26,9,'#a86734');r(x-12,y-5,24,9,'#e7b775');
    for(const k of [-12,1]){
      const a=x+k;r(a,y-6,11,9,paper);r(a+2,y-7,7,1,paper);
      r(a+1,y-5,9,1,'#d1a06c');
      for(let i=0;i<3;i++){
        const c=['#4c79b0','#458069','#4c79b0'][i];
        r(a+1,y-3+i*2,3+i%2,1,c);r(a+6,y-3+i*2,3-i%2,1,c);
      }
    }
    r(x-1,y-5,2,9,'#deaf74');r(x,y+1,2,6,'#ae352f');r(x,y+1,1,5,'#f46b48');
  }
  const amz=id=>'https://www.amazon.com/dp/'+id;
  const catalog={
    genesis:{
      title:'We the Nameless · Genesis',
      editions:[['Paperback',amz('B0HNQ23QKT')],['Hardback',amz('B0HNTRXTLP')],['Kindle',amz('B0HNR3B4MB')]],
      leaves:[
        ['one','two','Two beginnings','Start in the blue ink. See where the green sneaks in halfway through a verse?'],
        ['flood','sea','Rain and a song','At the flood, follow just one color. At the sea, find the line where the letters themselves change.'],
        ['bricks','terror','A brick and a shadow','The first reader drew a brick. The next one underlined the question about what’s following Abe.'],
        ['abc','sources','A key in the binding','Trace one letter down the left page. Then try the color key on the very first spread.']
      ]
    },
    samuel:{
      title:'We the Nameless · Samuel',
      editions:[['Samuel draft · LD','https://ld0.org/order?book=samuel']],
      note:'The print copy is a work in progress.',
      leaves:[
        ['lyre','dance','An instrument case','One musician, twice. Is David playing for the same audience both times?'],
        ['sling','loom','Two names in the margin','The class left both names in the book. Someone’s going to have to bring a second bookmark.']
      ]
    },
    math:{
      title:'Burn Math Class',
      editions:[['Basic Books',amz('0465053734')]],
      leaves:[
        ['grid','slices','Inventing area','The little kids brought the tiles. The big kids have to explain where the two goes.'],
        ['bend','lens','The infinite magnifying glass','Our youngest geometer wants to know how a crooked road can be straight under her feet.']
      ]
    },
    sudocode:{
      title:'Sudocode · The Book of Roots',
      editions:[['Paperback',amz('B0HVR5ZZS4')],['Kindle',amz('B0HVQT2XPZ')]],
      leaves:[
        ['creation','zero-and-one','Starting from nothing','Zero gets a whole machine. The first thing Zero does is check whether anything is on it.'],
        ['shell','babel','A shell and a tower','Two people are trying to agree on the meaning of “here.” A few pages later they invent Babel.']
      ]
    }
  };
  const labels={
    one:'Genesis 1 · Creation in blue',two:'Genesis 2 · A second voice in green',
    flood:'Genesis 7 · Two accounts of the flood',sea:'Exodus 15 · The Song of the Sea',
    bricks:'Genesis 11 · Bricks at Babel',terror:'Genesis 15 · A big dark terror',
    abc:'The history of the alphabet',sources:'How to read the colors',
    creation:'/sys/kernel/Creation · Page 14','zero-and-one':'/root/0 · Page 16',
    shell:'/bin/sh · Page 21',babel:'/bin/babel · Page 37'
  };
  // Each of the other leaves has a small working model. The ink changes in
  // place, leaving the other side of the spread intact.
  const notes={
    lyre:['I Samuel 16','A lyre for Saul','A king can command an army. But when the bad spirit comes, it takes a kid with a lyre to give him a little peace.','Pluck a string','Saul can breathe again. Where did the spirit go?'],
    dance:['II Samuel 6','On the road','The box is on its way to Jerusalem. This time David has a whole band. And someone is watching from a window.','Beat the drum','The cymbals come in. Michal is still at the window.'],
    sling:['I Samuel 17','A sling','Five smooth stones from the water. The one that matters fits in a shepherd’s sling. Who’s holding it?','Read the name','David. Leave your finger here and read the next account.'],
    loom:['II Samuel 21','A weaver’s beam','Here’s Goliath again. The shaft of his spear is compared to part of a loom. Who gets the credit in verse 19?','Read the name','Elhanan of Bethlehem. Bring that other page over here.'],
    grid:['Chapter 1','Make a unit','Tell me how big this floor is. You can use one little square to measure it. How many copies will you need?','Lay the tiles','Four rows of six. Twenty-four squares.'],
    slices:['Chapter 1','Make a cut','Save half the floor for the piano. Cut corner to corner. Which half is bigger?','Turn one half','They fit on top of each other. Each half covers twelve squares.'],
    bend:['Chapter 2','Curvy stuff','A cart on a bend keeps changing direction. Which way is it going at this exact point?','Draw a tangent','Try following the short straight line. For a moment the two paths look the same.'],
    lens:['Chapter 2','Look closer','Center a magnifying glass on the dot. Can you make a curve look straight without changing the curve?','Magnify','Keep the dot still. Even the bend starts to look like a straight road.']
  };
  function illustration(c,id,active){
    const p=FarmArt.brush(c.getContext('2d')),{rect:r,ellipse:e,poly}=p;
    const rust='#c95434',blue='#355a79',mint='#52816e',ochre='#da8c41',sand='#f9e6b4';
    const d=c.getContext('2d');d.clearRect(0,0,c.width,c.height);
    if(id==='grid'||id==='slices'){
      r(5,3,74,50,ink);r(6,4,72,48,sand);
      for(let i=0;i<6;i++)for(let j=0;j<4;j++){
        r(6+12*i,4+12*j,12,12,'#cba16d');
        r(6+12*i,4+12*j,11,11,id==='slices'||active?(i+j)%2===0?gold:ochre:sand);
      }
      if(id==='grid'&&!active)r(6,4,11,11,mint);
      if(id==='slices'){
        poly([[6,4],[78,4],[78,52]],active?paper:blue);
        if(active)poly([[6,4],[6,52],[78,52]],blue);
        for(let i=0;i<72;i+=3)r(6+i,4+Math.floor(i*2/3),2,1,ink);
      }
    }else if(id==='bend'||id==='lens'){
      for(let i=4;i<84;i+=6)r(i,4,1,48,'#ebd2a2');
      for(let j=4;j<53;j+=6)r(4,j,76,1,'#ebd2a2');
      for(let i=-38;i<38;i++){
        const y=28-i*.45-i*i/(id==='lens'&&active?450:36);
        if(y>1)r(42+i,y,1,2,blue);
        if(id==='bend'&&active&&Math.abs(i)<19)r(42+i,28-i*.45,1,1,rust);
      }
      if(id==='lens'){
        const radius=active?22:13;
        for(let j=0;j<13;j++)r(41+radius*.7+j,27+radius*.7+j,5,5,ink);
        for(let t=0;t<6.29;t+=.025)r(41+Math.cos(t)*radius,27+Math.sin(t)*radius,2,2,mint);
      }
      e(42,28,3,3,rust);r(41,26,2,2,gold);
    }else if(id==='sling'){
      for(let i=0;i<5;i++){e(18+i*12,46-i%2*2,5,3,blue);r(16+i*12,44-i%2*2,4,1,paper);}
      poly([[14,4],[18,4],[39,27],[35,29]],ochre);poly([[72,7],[68,7],[47,29],[51,31]],ochre);
      e(43,29,11,7,ink);e(43,27,10,6,rust);e(43,25,8,4,ochre);
    }else if(id==='loom'){
      for(const x of [17,63])r(x,9,5,41,ink);
      for(let x=23;x<64;x+=3)r(x,12,1,34,ochre);
      for(let y=31;y<45;y+=2)r(22,y,41,2,y%4===1?rust:blue);
      for(const y of [8,44]){r(11,y,62,6,ink);r(12,y+1,60,3,ochre);}
      poly([[9,19],[12,22],[65,16],[66,14]],mint);poly([[61,12],[77,14],[63,19]],blue);
    }else{
      const music=id==='lyre';
      if(music){
        e(42,35,17,14,ink);e(42,34,15,13,ochre);e(42,26,13,11,paper);
        for(const x of [25,54]){r(x,10,5,23,ink);r(x+1,11,3,22,ochre);e(x+2,9,4,4,rust);}
        r(25,12,34,3,ink);r(31,36,22,3,ink);
        for(let i=0;i<6;i++)r(32+i*4,15,1,21,active&&i===3?rust:blue);
      }else{
        r(15,20,54,24,ink);r(16,22,52,20,ochre);e(42,43,27,6,ink);e(42,42,26,5,rust);
        r(12,16,60,8,ink);r(13,17,58,6,ochre);e(42,17,29,7,ink);e(42,17,27,6,gold);
        for(let x=23;x<65;x+=5)r(x,26,2,12,blue);
      }
      if(active)for(const [x,y] of [[9,23],[71,11],[69,40]]){e(x,y,3,2,blue);r(x+2,y-10,1,10,blue);r(x+2,y-10,5,2,blue);}
    }
  }
  function open(key,index){
    if(!Object.hasOwn(catalog,key))return;
    const book=catalog[key],mark='we-page.'+key;
    let n=index??FarmLife.get(mark,0),leaf='',shop=false,active=false;
    if(!Number.isInteger(n)||!book.leaves[n])n=0;
    function button(id,label,extra=''){
      return '<button type="button" data-leaf="'+id+'" '+extra+'>'+label+'</button>';
    }
    function page(id){
      const note=notes[id],title=note?.[1]||labels[id];
      const art=note?'<span>'+note[0]+'</span><strong>'+title+'</strong><canvas width="84" height="56"></canvas><span>'+note[2]+'</span>':
        '<canvas width="105" height="150"></canvas>';
      return button(id,art,'class="we-paper" aria-label="Read '+title+'"');
    }
    let fromReader=false;
    const pages=[];
    function previous(){
      if(fromReader&&shop)return !!FarmNavigation.pop();
      if(!pages.length)return false;
      [leaf,shop,n]=pages.pop();active=false;render();return true;
    }
    function read(){
      shop=false;
      return FarmWeReader.open(key,()=>{fromReader=false;render('preview');},()=>{fromReader=true;shop=true;render('back');});
    }
    function render(focus=''){
      const [a,b,heading,hint]=book.leaves[n],note=notes[leaf];
      const compare=leaf===a?b:a;
      let html;
      if(shop){
        html='<div class="we-volume"><img alt="" src="'+root+key+'.png"><div><h3>'+book.title+'</h3>'+
          '<p>'+(book.note||'Jason Wilkes')+'</p></div></div>'+
          '<p>'+(key==='samuel'?'Read the draft at LD':key==='genesis'?'Read the full book in Kindle or choose a print copy.':'Find an edition')+'</p><div class="we-editions">'+(key==='genesis'?[2,0,1]:book.editions.map((_,i)=>i)).map(i=>{const [name,url]=book.editions[i];return button('go'+i,
            (url.startsWith('https://www.amazon.com/')?'Amazon · ':'')+name+' ↗');}).join('')+'</div>'+
          '<small>Opens outside Ancestral. No order is placed here.</small>'+button('back','Back to the book');
      }else if(leaf){
        html='<div class="we-controls">'+button('back','‹ Book')+button(compare,'Other page')+'</div>';
        if(note){
          html+='<div class="we-note"><small>'+note[0]+'</small><h3>'+note[1]+'</h3><canvas width="84" height="56"></canvas>'+
            '<p>'+note[2]+'</p>'+button('try',active?'Reset':note[3])+
            '<p role="status">'+(active?note[4]:'')+'</p></div>';
        }else{
          html+='<h3>'+labels[leaf]+'</h3><div class="we-scroll" tabindex="0"><img alt="'+labels[leaf]+'" src="'+root+leaf+'.png"></div>'+
            '<small>Drag to read the page.</small>'+button('size','Fit to page');
        }
      }else{
        html=(FarmWeReader.has(key)?button('preview','Read the book'):'')+
          '<div class="we-open">'+page(a)+page(b)+'</div><small>Tap either page to read</small>'+
          '<h3>'+heading+'</h3><p>'+hint+'</p><div class="we-controls">'+button('prev','‹ Prev')+
          '<span>'+(n+1)+' / '+book.leaves.length+'</span>'+button('next','Next ›')+'</div>'+
          '<div class="we-footer">'+button('shop',key==='genesis'?'Full book':'Find a copy')+button('activity',({genesis:'Walk to Egypt',samuel:'Who killed Goliath?',math:'Build a bridge',sudocode:'Build a computer'})[key])+'</div>';
      }
      showModal(book.title,'we-reader','<section class="we-ink we-'+key+'">'+html+'</section>',()=>{});
      const el=modal.querySelector('.we-ink');
      FarmNavigation.onBack(previous,el);
      const scroll=el.querySelector('.we-scroll');
      if(scroll){
        // Keep native touch panning. Mouse users can pull the sheet too.
        scroll.onpointerdown=e=>{
          if(e.pointerType!=='mouse'||e.button!==0)return;
          scroll.setPointerCapture(e.pointerId);
          const x=e.clientX+scroll.scrollLeft,y=e.clientY+scroll.scrollTop;
          scroll.onpointermove=move=>{
            scroll.scrollLeft=x-move.clientX;scroll.scrollTop=y-move.clientY;
          };
          scroll.onlostpointercapture=()=>{scroll.onpointermove=null;};
        };
        const img=scroll.querySelector('img');
        img.ondragstart=e=>e.preventDefault();
        img.onload=()=>{
          if(!scroll.classList.contains('we-fit')){
            scroll.scrollLeft=40;scroll.scrollTop=book===catalog.sudocode?100:10;
          }
        };
        if(img.complete)img.onload();
      }
      for(const c of el.querySelectorAll('canvas')){
        const id=c.closest('[data-leaf]')?.dataset.leaf||leaf;
        if(notes[id])illustration(c,id,active);
        else{
          // Rasterise the plate on a tiny grid for the two-page view only.
          const img=new Image();
          img.onload=()=>{
            const d=c.getContext('2d');
            d.imageSmoothingQuality='high';
            d.drawImage(img,0,0,c.width,c.height);
          };
          img.src=root+id+'.png';
        }
      }
      el.onclick=e=>{
        const btn=e.target.closest('button[data-leaf]');if(!btn)return;
        const id=btn.dataset.leaf;
        if(id==='back'&&previous())return;
        if(id==='preview'||(id==='back'&&shop&&fromReader))return read();
        if([a,b,'shop'].includes(id)){
          pages.push([leaf,shop,n]);if(pages.length>48)pages.shift();
        }
        if(id==='activity'){
          if(key==='genesis')return FarmAbraham.open(()=>render('activity'));
          return FarmBooks.open(key==='sudocode'?'sudo':key);
        }
        if(shop&&id.startsWith('go')){
          const url=book.editions[Number(id.slice(2))]?.[1];
          if(!url)return;
          if(window.FarmWeExternal)window.FarmWeExternal(url);
          else window.open(url,'_blank','noopener,noreferrer');
          return;
        }
        if(id==='size'){
          const fit=el.querySelector('.we-scroll').classList.toggle('we-fit');
          btn.textContent=fit?'Read closer':'Fit to page';
          return;
        }
        if(id==='back'){leaf='';shop=false;}
        else if(id==='shop')shop=true;
        else if(id==='try'){
          active=!active;
          if(active&&(leaf==='lyre'||leaf==='dance'))FarmScore.chime();
        }
        else if(id==='prev'||id==='next'){
          const count=book.leaves.length;
          n=(n+(id==='prev'?-1:1)+count)%count;
          FarmLife.set(mark,n);
        }else if(id===a||id===b)leaf=id;
        if(id!=='try')active=false;
        render(id);
      };
      modal.scrollTop=0;
      if(focus)(el.querySelector('[data-leaf="'+focus+'"]')||el.querySelector('button')).focus({preventScroll:true});
    }
    if(index==null&&FarmWeReader.has(key))return read();
    render();
  }
  return {draw,drawOpen,open};
})();
