/* An offline excerpt from the author's Kindle manuscript. No remote markup,
   account or store requests. The bookshop owns the existing edition links. */
'use strict';
window.FarmWeReader=(()=>{
  const books={
    genesis:{title:'Genesis',name:'Genesis',chapters:WeGenesis},
    samuel:{title:'Samuel',name:'I Samuel',chapters:WeSamuel}
  };
  const has=key=>Object.hasOwn(books,key);
  const prefix='ancestral.we.reading.v1.';
  const read=k=>{try{return JSON.parse(localStorage.getItem(prefix+k));}catch{return null;}};
  const keep=(k,o)=>{try{localStorage.setItem(prefix+k,JSON.stringify(o));}catch{}};
  function button(id,s,attrs=''){
    return '<button type="button" data-read="'+id+'" '+attrs+'>'+s+'</button>';
  }
  function legend(rows){
    return rows.map(([label,body])=>'<section data-mark><h4>'+label+'</h4><p>'+body+'</p></section>').join('');
  }
  function chapter(rows){
    const noteLinks=s=>s.replace(/<sup>\[?(\d+)\]?<\/sup>/g,(_,i)=>
      '<sup>'+button('note',i,'aria-label="Read note '+i+'" data-note="'+i+'"')+'</sup>');
    return rows.map(([n,he,en,comment,notes])=>'<section data-mark class="wr-verse">'+
      '<h4>'+n+'</h4><p lang="he" dir="rtl">'+he+'</p><p class="wr-en">'+noteLinks(en)+'</p>'+
      (comment?'<div class="wr-comment">'+noteLinks(comment)+'</div>':'')+
      (notes.length?'<details><summary>'+notes.length+(notes.length===1?' note':' notes')+'</summary>'+
        '<ol>'+notes.map(s=>'<li tabindex="-1">'+s+' '+button('return','↩','aria-label="Back to text"')+'</li>').join('')+'</ol></details>':'')+'</section>').join('');
  }
  function open(key,desk,editions){
    if(!has(key))return;
    const {title,name,chapters}=books[key],f=WeFront;
    const saved=read(key);
    let size=[0,1,2,3].includes(read('size'))?read('size'):1;
    const stops=[
      ['Title page',()=>'<div class="wr-title" data-mark><strong>We</strong><em>The Nameless</em>'+
        '<span>'+title+'</span><small>'+(key==='samuel'?'Draft preview':'Reading preview')+'</small></div>'+
        '<p class="wr-intro">Hebrew, English and commentary. Your place is saved offline.</p>'+
        '<div class="wr-start">'+button('1','Opening pages')+button('8','Chapter 1')+button('9','Chapter 2')+'</div>'],
      ['The History of the Alphabet',()=>[WeAlphabet1,WeAlphabet2].map((src,i)=>
        '<figure data-mark>'+button('zoom','<img width="'+(i?745:748)+'" height="'+(i?985:1015)+'" alt="History of the Alphabet, plate '+(i+1)+'" src="'+src+'">','aria-label="Enlarge plate '+(i+1)+'" aria-pressed="false"')+
        '<figcaption>Plate '+(i+1)+' of 2 · Tap to enlarge</figcaption></figure>').join('')],
      ['Translation',()=>f.quote.map(p=>'<p data-mark>'+p+'</p>').join('')+'<p class="wr-source">—John Tooby</p>'],
      ['Contents',()=>'<nav aria-label="Preview contents">'+stops.map(([s],i)=>button(String(i),s,i===3?'aria-current="page"':'')).join('')+'</nav>'],
      ['The Authors',()=>'<p class="wr-center"><i>or</i><br>We: The Nameless</p>'+
        '<div class="wr-key"><b class="w-j">J</b><b class="w-e">E</b><b class="w-p">P</b><b class="w-r">R</b></div>'+
        legend(f.authors)+'<ol type="A">'+f.notes.map(s=>'<li>'+s+'</li>').join('')+'</ol>'],
      ['The Source Fonts',()=>legend(f.fonts)],
      ['The Primeval Sources',()=>'<p data-mark>'+f.intro+'</p>'+legend(f.primeval)],
      ['Publication notices',()=>f.notices.map((lines,i)=>'<section data-mark><h4>'+(i?'II':'I')+'</h4>'+
        '<p>'+lines.map((l,j)=>'<span class="w-'+'abc'[j]+'">'+l+'</span>').join(' ')+'</p></section>').join('')],
      [name+' 1',()=>chapter(chapters[0])],
      [name+' 2',()=>chapter(chapters[1])]
    ];
    let index=Number.isInteger(saved?.index)&&stops[saved.index]?saved.index:0;
    const header=title+(key==='samuel'?' · Draft preview':' · Preview');
    showModal(header,'we-preview','<div class="wr wr-'+key+'"><div class="wr-bar">'+
      button('desk','‹ Desk')+'<select aria-label="Go to a section">'+stops.map(([s],i)=>
        '<option value="'+i+'">'+s+'</option>').join('')+'</select>'+
      button('smaller','A−','aria-label="Smaller text"')+button('larger','A+','aria-label="Larger text"')+'</div>'+
      '<article tabindex="0" aria-label="Reading pane"></article><div class="wr-bar wr-foot">'+
      button('prev','‹ Previous')+'<output></output>'+button('next','Next ›')+'</div></div>',()=>{});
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
      if(!node||!(at.offset>0&&at.offset<=1))return;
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
      control('next').textContent=end?'Editions ↗':'Next ›';
      root.querySelector('output').textContent=(index+1)+' / '+stops.length;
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
        const verse=b.closest('.wr-verse'),notes=verse.querySelector('details');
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
      if(id==='desk'){keep(key,mark());return desk();}
      if(id==='editions'||id==='next'&&index===stops.length-1){keep(key,mark());return editions();}
      if(id==='smaller'||id==='larger'){
        const at=mark();
        size+=id==='smaller'?-1:1;
        adjust(at);keep('size',size);return;
      }
      if(id==='prev'||id==='next')go(index+(id==='prev'?-1:1));
      else if(stops[Number(id)])go(Number(id));
    };
    modal.scrollTop=0;
    go(index,saved);
  }
  return {has,open};
})();
