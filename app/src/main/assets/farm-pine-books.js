/* Pine Valley's low shelves. A reader leaves a gap for one book at a time.
   The bindings and endpapers are our own library designs. */
'use strict';
window.FarmPineBooks=(()=>{
  const {show,canvas,text,fine}=FarmPage;
  const ink='#392839',gold='#ffd377',paper='#fff4ce',brunhoff='Jean de Brunhoff';
  const shelves=[
    ['Picture books & stories',[
      ['love','Love You Forever','Robert Munsch','The paper crackles inside the front cover.','#853951','heart'],
      ['unicorns','Unicorns Are Overrated','','One stubborn speck of glitter follows your thumb.','#613d83','star'],
      ['cheese','The Stinky Cheese Man and Other Fairly Stupid Tales','Jon Scieszka','You give the book a cautious sniff. Just paper.','#95502a','moon'],
      ['broccoli','Broccoli Is Trying to Kill Me','Katie Evans','Someone has put a tiny green sticker over the price.','#236043','tree'],
      ['tollbooth','The Phantom Tollbooth','Norton Juster','A bus transfer is keeping someone’s place.','#264d79','ship'],
      ['clown','The Clown of God','Tomie dePaola','The gilt along the edge catches the light from the pond.','#8c342f','sun'],
      ['worst','Unicorns Are the Worst!','Alex Willan','You can feel the dent where somebody wrote on a sheet of paper on top of this book.','#34556d','star']
    ]],
    ['Babar the Elephant',[
      ['babar','The Story of Babar',brunhoff,'A little handprint shows up when you tilt the cover.','#116056','crown'],
      ['travels','The Travels of Babar',brunhoff,'A folded corner springs right back when you smooth it out.','#2d5086','ship'],
      ['king','Babar the King',brunhoff,'Three strips of clear tape are holding the spine together.','#733147','crown'],
      ['children','Babar and His Children',brunhoff,'The bottom edge is worn smooth from sliding in and out of the shelf.','#57407d','heart'],
      ['christmas','Babar and Father Christmas',brunhoff,'A dry pine needle falls out on the carpet.','#255940','tree']
    ]],
    ['Embryo & Fetus',[
      ['parenting','Parenting Tricks for Kids','','A tiny sock is tucked between the pages. It makes a surprisingly good bookmark.','#306174','moon']
    ]],
    ['More from the low shelves',[
      ['snow','The Snowy Day','Ezra Jack Keats','A bit of white paper from a hole punch drops into your palm.','#244c71','star'],
      ['chair','A Chair for My Mother','Vera B. Williams','A library sticker has come loose at one corner. You press it down.','#954230','heart'],
      ['ducklings','Make Way for Ducklings','Robert McCloskey','There’s a row of tiny pencil dots along the bottom. You count eight.','#38603e','sun'],
      ['house','The Little House','Virginia Lee Burton','A pressed clover leaf has left a faint green shadow.','#604072','moon']
    ]]
  ];
  const books=shelves.flatMap(([,rows])=>rows);
  const held=()=>books.find(([id])=>id===FarmLife.get('pineBook'));
  const carrying=()=>held()?.[1]||'';
  const reader=['The reading room',()=>FarmBooks.open('library'),'books'];
  const marks={
    heart:[0,198,495,511,511,254,124,56,16],
    star:[16,16,56,56,511,254,124,56,16],
    moon:[60,112,224,192,192,224,241,126,60],
    tree:[16,56,124,56,254,124,511,16,16],
    crown:[16,273,443,511,511,254,0,254,0],
    ship:[16,24,92,222,16,511,254,0,341],
    sun:[16,146,56,124,511,124,56,146,16]
  };
  function stamp({r},mark,x,y,s){
    marks[mark].forEach((row,i)=>{
      for(let j=0;j<9;j++)if(row&(256>>j))r(x+j*s,y+i*s,s,s,i<4?paper:gold);
    });
  }
  function browse(search='',top=0){
    const root=show('Children’s books',
      '<input type="search" aria-label="Find a book" placeholder="Find a title or author" autocomplete="off">'+
      '<div class="pine-shelf"></div>',
      [reader,['Leave the shelf',closeModal,'leave']]);
    const input=root.querySelector('input'),shelf=root.querySelector('.pine-shelf');
    input.style.cssText='width:100%;min-height:44px;padding:6px 10px;background:#fff7dc;border:2px solid #935331';
    shelf.style.cssText='max-height:clamp(166px,48dvh,430px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y;background:#482c2b;border:3px solid #653928;margin-top:8px;color:#fff2c7';
    function fill(){
      const q=input.value.trim().toLowerCase();
      shelf.replaceChildren();
      for(const [section,rows] of shelves){
        const matches=rows.filter(([id,title,author])=>
          [title,author,section,id==='love'?'I Love You Forever':''].some(s=>s.toLowerCase().includes(q)));
        if(!matches.length)continue;
        const label=document.createElement('div');
        label.style.cssText='font:20px/1.1 var(--farm-pixel);color:#462637;text-align:center;background:#edb670;padding:4px;border-block:2px solid #925132;box-shadow:inset 0 2px #ffda95,inset 0 -2px #c88248';
        label.textContent=section;shelf.append(label);
        for(const book of matches){
          const [id,title,,,color,mark]=book,chosen=book===held();
          const b=document.createElement('button');
          b.type='button';b.dataset.choice='book-'+id;
          b.style.cssText='display:flex;align-items:center;gap:8px;width:100%;min-height:48px;padding:6px 16px 6px 9px;font-size:19px;color:#fff8dd;border:2px solid #3c2730;border-radius:5px;text-align:left;line-height:1.05;box-shadow:inset 0 3px #ffffff35,inset 0 -4px #180e253d;background:linear-gradient(90deg,transparent calc(100% - 12px),#eebb68 0 calc(100% - 10px),transparent 0 calc(100% - 7px),#eebb68 0 calc(100% - 5px),transparent 0),'+(chosen?'#462f2b':color);
          const emblem=document.createElement('canvas');
          emblem.width=emblem.height=13;emblem.setAttribute('aria-hidden','true');
          emblem.style.cssText='width:26px;flex:none;image-rendering:pixelated;border-inline:2px solid #eebb68';
          if(!chosen)stamp(FarmPlacesArt.kit(emblem),mark,2,2,1);
          b.append(emblem,document.createTextNode((chosen?'In hand · ':'')+title));
          b.onclick=()=>inspect(book,input.value,shelf.scrollTop);
          shelf.append(b);
        }
      }
      if(!shelf.childElementCount)shelf.innerHTML=text('No matching books.');
    }
    input.value=search;input.oninput=fill;
    input.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing){
        e.preventDefault();
        const matches=shelf.querySelectorAll('button');
        if(matches.length===1)matches[0].click();else input.blur();
      }
    };
    fill();shelf.scrollTop=top;
  }
  function cover(a,book){
    const {box,r,line,e}=a,[,,,,cloth,mark]=book;
    a.plank(0,0,a.w,a.h,['#854439','#b96541','#db8a54']);
    // The corner of a second stack, a pencil and a loose paper bookmark.
    for(let i=0;i<3;i++){
      const y=22-i*5;
      box(-4,y,38-i*3,45,[ink,'#3d786e','#294b60'][i],ink,paper);
      r(0,y+41,32-i*3,2,paper);
    }
    for(const y of [16,19,22,25])r(1,y,20,1,gold);
    box(125,0,14,42,'#af4241',ink,paper);
    for(let i=0;i<4;i++)r(126+i,38-i,12-i*2,1,gold);
    line(113,72,142,50,ink,6);line(114,73,143,51,gold,4);
    line(114,73,143,51,paper);r(143,50,4,4,'#e98e86');
    line(115,74,111,78,paper,2);r(110,78,2,2,ink);
    // The cloth, bound edge and gilt tooling repeat the spine’s mark.
    r(45,12,65,73,'#33192966');box(42,5,65,76,cloth,ink,paper);
    r(44,7,4,70,'#ffffff27');r(49,7,2,71,'#26173766');
    r(44,77,62,2,paper);r(91,77,6,8,'#b13539');
    box(54,11,48,61,cloth,gold);
    for(const x of [55,99])for(const y of [12,69])r(x,y,2,2,paper);
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6;
      e(78+19*Math.cos(t),39+19*Math.sin(t),1,1,gold);
    }
    stamp(a,mark,65,26,3);
    r(64,62,28,1,gold);r(69,65,18,1,gold);
  }
  function inside(back){
    const root=show('Inside the front cover',
      '<figure>'+canvas(164,123,'Paper checkout slip in a pocket, last borrower')+
      '<div>Joey Tribbiani</div><time datetime="2003-10-23">OCT 23 2003</time></figure>',
      [['Close the cover',back,'cover'],['Keep walking',closeModal,'leave']]);
    const slip=root.querySelector('figure'),picture=slip.querySelector('canvas');
    slip.style.cssText='position:relative;margin:0;container-type:inline-size';
    picture.style.margin='0';
    slip.querySelector('div').style.cssText='position:absolute;top:39%;left:15%;color:#203a60;font:italic bold 16px/1.1 Georgia,serif;font-size:6cqw;transform:rotate(-3deg)';
    slip.querySelector('time').style.cssText='position:absolute;left:20%;top:54%;font:bold 14px/1.05 monospace;font-size:4.8cqw;letter-spacing:.04em;border:2px solid;padding:1px 4px;color:#a73e38;transform:rotate(-5deg)';
    const a=FarmPlacesArt.kit(picture),{box,r,line}=a;
    a.plank(0,0,a.w,a.h);
    box(5,4,169,115,'#853951',ink,gold);
    box(9,8,114,107,'#e8c59d',ink,paper);
    for(let x=13;x<120;x+=13)for(let y=11;y<110;y+=13){
      r(x,y,3,1,'#cc957c');r(x+1,y-1,1,3,'#cc957c');
    }
    r(123,9,5,105,'#643145');box(127,9,44,106,'#c99871',ink);
    for(let i=0;i<4;i++)r(129+i*2,10+i,38,103-2*i,['#fbe8c2','#dcc4a0','#e8d3a8',paper][i]);
    // The card slides behind the folded pocket.
    r(21,19,96,90,'#2d1d343b');box(19,16,95,90,'#fff3ca','#a9734e','#fff8df');
    a.text(66,21,'PINE VALLEY LIBRARY','#714334');
    r(23,29,87,1,'#bf6952');r(23,31,87,1,'#bf6952');
    a.text(66,35,'LAST BORROWER','#50445c');
    for(const y of [45,62,79])r(23,y,87,1,'#9abcb4');
    r(15,85,103,24,'#aa714b');r(16,86,101,22,'#d6a46a');
    r(16,86,101,2,'#f8d299');line(16,87,36,107,'#b88453');line(116,87,96,107,'#b88453');
    stamp(a,'heart',62,93,1);
  }
  function inspect(book,search='',top=0){
    const [id,title,author,observation]=book,carried=held(),inHand=carried===book;
    const back=()=>browse(search,top),flip=()=>inside(()=>inspect(book,search,top));
    function take(){
      FarmLife.set('pineBook',inHand?'':id);
      if(inHand)return back();
      closeModal();FarmGame.note('Carrying '+title,3);
    }
    const root=show(title,canvas(152,88,'Cloth binding with a gold foil emblem')+
      (author?fine(author):'')+text(observation),[
        [inHand?'Return to shelf':carried?'Swap books':'Pick up',take,inHand?'return':'pickup',carried&&!inHand?'Put back '+carried[1]:''],
        id==='love'&&['Open the front cover',flip,'open-cover'],
        ['Browse the shelf',back,'shelf'],reader]);
    const picture=root.querySelector('canvas');
    cover(FarmPlacesArt.kit(picture),book);
    if(id==='love'){picture.style.cursor='pointer';picture.onclick=flip;}
  }
  function open(){
    const book=held();
    if(book)inspect(book);else browse();
  }
  return {open,carrying};
})();
