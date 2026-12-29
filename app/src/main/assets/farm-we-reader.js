/* An offline excerpt from the author's Kindle manuscript. No remote markup,
   account or store requests. The bookshop owns the existing edition links. */
'use strict';
window.FarmWeReader=(()=>{
  const books={
    genesis:{title:'Genesis',parts:WeGenesisEpub},
    samuel:{title:'Samuel',parts:WeSamuelEpub}
  };
  const has=key=>Object.hasOwn(books,key);
  const prefix='ancestral.we.reading.v1.';
  const read=k=>{try{return JSON.parse(localStorage.getItem(prefix+k));}catch{return null;}};
  const keep=(k,o)=>{try{localStorage.setItem(prefix+k,JSON.stringify(o));}catch{}};
  function button(id,s,attrs=''){
    return '<button type="button" data-read="'+id+'" '+attrs+'>'+s+'</button>';
  }
  function plate(src,label){
    return '<figure data-mark>'+button('zoom','<img alt="'+label+'" src="'+src+'">','aria-label="Enlarge '+label+'" aria-pressed="false"')+
      '<figcaption>'+label+' · Tap to enlarge</figcaption></figure>';
  }
  function open(key,desk,editions){
    if(!has(key))return;
    const {title,parts}=books[key],f=FarmWeEpub.load(key,parts);
    const saved=read(key);
    let size=[0,1,2,3].includes(read('size'))?read('size'):1;
    const stops=[
      ['Title page',()=>'<div class="wr-title" data-mark><strong>We</strong><em>The Nameless</em>'+
        '<span>'+title+'</span><small>Chapters 1 and 2</small></div>'+
        '<div class="wr-start">'+button('8','Read chapter 1')+button('9','Chapter 2')+button('1','Opening pages')+'</div>'],
      ['The History of the Alphabet',()=>f.alphabet.map((src,i)=>plate(src,'Plate '+(i+1)+' of 2')).join('')],
      ['Translation',()=>f.front('translation')],
      ['Contents',()=>'<nav aria-label="Preview contents">'+stops.map(([s],i)=>button(String(i),s,i===3?'aria-current="page"':'')).join('')+'</nav>'],
      ['The Authors',()=>f.front('the-authors')],
      ['The Source Fonts',()=>f.front('the-source-fonts')],
      ['The Primeval Sources',()=>f.front('the-primeval-sources')],
      ['Publication notices',()=>WeNotices.map((lines,i)=>'<section data-mark>'+plate(f.notices[i],'Notice '+(i+1))+
        '<p>'+lines.map((l,j)=>'<span class="w-'+'abc'[j]+'">'+l+'</span>').join(' ')+'</p></section>').join('')],
      ...f.chapters.map(c=>[c.title,()=>c.html])
    ];
    let index=Number.isInteger(saved?.index)&&stops[saved.index]?saved.index:8;
    const header=title+(key==='samuel'?' · Draft preview':' · Free preview');
    showModal(header,'we-preview','<div class="wr wr-'+key+'"><div class="wr-bar">'+
      button('desk','More')+'<select aria-label="Go to a section">'+stops.map(([s],i)=>
        '<option value="'+i+'">'+s+'</option>').join('')+'</select>'+
      button('smaller','A−','aria-label="Smaller text"')+button('larger','A+','aria-label="Larger text"')+'</div>'+
      '<article tabindex="0" aria-label="Reading pane"></article><div class="wr-bar wr-foot">'+
      button('prev','‹ Previous')+button('editions',key==='samuel'?'Draft':'Full book')+button('next','Next ›')+'</div></div>',()=>{});
    const root=modal.querySelector('.wr'),body=root.querySelector('article'),menu=root.querySelector('select');
    const references=new WeakMap();
    const control=id=>root.querySelector('[data-read="'+id+'"]');
    const mark=()=>{
      let row=0,offset=0;
      const top=body.getBoundingClientRect().top;
      for(const [i,node] of body.querySelectorAll('[data-mark]').entries()){
        const box=node.getBoundingClientRect();
        if(box.top>top+1)break;
        row=i;
        offset=Math.min(1,Math.max(0,(top-box.top)/Math.max(1,box.height)));
      }
      return {index,row,offset};
    };
    function adjust(at){
      root.dataset.size=size;
      control('smaller').disabled=size===0;
      control('larger').disabled=size===3;
      const node=Number.isInteger(at?.row)&&body.querySelectorAll('[data-mark]')[at.row];
      if(!node||!(at.offset>=0&&at.offset<=1)||(!at.row&&!at.offset))return;
      const box=node.getBoundingClientRect();
      body.scrollTop+=box.top-body.getBoundingClientRect().top+at.offset*box.height;
    }
    function go(i,at){
      index=i;
      menu.value=String(index);
      const [heading,draw]=stops[i];
      const end=i===stops.length-1;
      body.innerHTML=(i?'<h3>'+heading+'</h3>':'')+draw()+
        (end?'<p class="wr-end">'+(key==='samuel'?'End of the draft preview.':'End of the preview.')+'</p>':'')+
        '<div class="wr-after">'+button('editions',key==='samuel'?'Samuel draft at LD ↗':'Kindle &amp; print editions ↗')+'</div>';
      body.scrollTop=0;
      control('prev').disabled=i===0;
      control('next').textContent=end?'Contents':i===8?'Chapter 2 ›':'Next ›';
      control('prev').textContent=i===8?'‹ Opening pages':'‹ Previous';
      adjust(at);
      keep(key,mark());
      body.focus({preventScroll:true});
    }
    let frame;
    body.onscroll=()=>{
      if(!frame)frame=requestAnimationFrame(()=>{
        frame=null;
        if(root.isConnected&&modal.open)keep(key,mark());
      });
    };
    menu.onchange=()=>go(Number(menu.value));
    root.onclick=e=>{
      const b=e.target.closest('[data-read]');
      if(!b)return;
      const id=b.dataset.read;
      if(id==='note'||id==='return'){
        const verse=b.closest('.wr-verse,.wr-front'),notes=verse.querySelector('details');
        if(!notes)return;
        const line=id==='note'?notes.querySelectorAll('li')[Number(b.dataset.note)-1]:b.closest('li');
        if(!line)return;
        const target=id==='note'?line:references.get(line)||notes.querySelector('summary');
        if(id==='note'){references.set(line,b);notes.open=true;}
        target.scrollIntoView({block:'center'});
        target.focus({preventScroll:true});
        return;
      }
      if(id==='zoom'){
        const zoom=b.classList.toggle('wr-zoom');
        b.setAttribute('aria-pressed',String(zoom));
        b.setAttribute('aria-label',zoom?'Fit plate':'Enlarge plate');
        b.nextElementSibling.textContent=zoom?'Drag to read · Tap to fit':'Tap to enlarge';
        return;
      }
      if(id==='desk'){
        keep(key,mark());
        const again=()=>open(key,desk,editions);
        return FarmPage.show(title,'',[
          ['Keep reading',again,'resume-ebook'],
          ['Pictures',desk,'book-pictures'],
          [key==='genesis'?'Walk to Egypt':'Who killed Goliath?',()=>key==='genesis'?FarmAbraham.open(again):FarmBooks.open('samuel'),'play-book']
        ],'book-more');
      }
      if(id==='next'&&index===stops.length-1)return go(3);
      if(id==='editions'){keep(key,mark());return editions();}
      if(id==='smaller'||id==='larger'){
        const at=mark();
        size+=id==='smaller'?-1:1;
        adjust(at);keep('size',size);return;
      }
      if(id==='prev'||id==='next')go(id==='prev'&&index===8?3:index+(id==='prev'?-1:1));
      else if(stops[Number(id)])go(Number(id));
    };
    modal.scrollTop=0;
    go(index,saved);
  }
  return {has,open};
})();
