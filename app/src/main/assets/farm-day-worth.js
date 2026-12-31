/* One offline volume, whether opened on the low shelves or at the reading desk.
   The game stores a location in the text so a phone can reflow it on rotation. */
'use strict';
window.FarmDayWorth=(()=>{
  // The 44 × 55 plate is also stamped on the cloth binding at Pine Valley.
  function cover({r,e,text},x=0,y=0){
    const ink='#14263d',stone='#24465a',light='#fbd387',mint='#a9e579';
    const block=(u,v,w,h,c)=>r(x+u,y+v,w,h,c);
    block(0,0,44,55,ink);
    text(x+22,y+2,'WHAT A DAY','#fff0bb');
    text(x+22,y+10,'IS WORTH',light);
    for(const u of [2,39])block(u,12,3,1,'#c99054');
    for(const [u,v] of [[3,24],[10,18],[34,18],[40,28],[4,46],[37,49]]){
      block(u,v,1,3,light);block(u-1,v+1,3,1,light);
    }
    for(const [v,c] of [[19,stone],[22,'#437078'],[24,'#7dc2b8']]){
      e(x+22,y+36,34-v+4,36-v,c);block(v-16,36,76-2*v,7,c);
    }
    block(9,32,26,8,'#efaa7b');block(9,35,26,4,light);
    e(x+22,y+32,5,5,'#fff3b4');
    for(let i=0;i<2;i++)for(let u=8;u<36;u++){
      const v=31+i*6+Math.floor(3*Math.cos(u/3+i*5))+u%2;
      block(u,v,1,43-v,i?'#21565c':'#467682');
    }
    for(let i=0;i<8;i++)block(20+Math.round(2*Math.sin(i))-Math.floor(i/2),39+i,4+i,1,i%2?'#75c1ae':'#ffd886');
    block(9,45,27,2,stone);block(13,47,18,1,ink);
    // Two cotyledons, dark underneath and sunlit at the tips.
    block(21,42,2,10,'#88bd64');
    for(let j=0;j<5;j++){
      block(14+j,41+j,4,2,j<3?mint:'#5a9a5a');
      block(26-j,39+j,4,3,j<3?mint:'#5a9a5a');
    }
    block(14,41,4,1,'#f9f29c');block(26,39,4,1,'#f9f29c');
    block(16,51,12,1,'#c79050');block(12,52,20,1,light);
  }

  // The local edition contains text, inline emphasis and HTTPS source links.
  // Escape every span before adding our limited markup.
  function inline(source){
    const style=s=>esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
    let out='',start=0;
    for(const m of source.matchAll(/\[([^\]]+)\]\((https:\/\/(?:[^\s()]|\([^\s()]*\))+)\)/g)){
      out+=style(source.slice(start,m.index))+'<a href="'+esc(m[2])+'" target="_blank" rel="noopener noreferrer">'+style(m[1])+'</a>';
      start=m.index+m[0].length;
    }
    return out+style(source.slice(start));
  }
  function paragraph(s){
    const h=s.match(/^#{2,5}\s+(.*)$/);
    return h?'<h4>'+inline(h[1])+'</h4>':'<p>'+inline(s)+'</p>';
  }
  const button=(key,label,attrs='')=>'<button type="button" data-worth="'+key+'" '+attrs+'>'+label+'</button>';
  function open(back=()=>FarmBooks.open('library')){
    const book=window.DayWorthText;
    if(!book?.parts?.some(p=>p.chapters.length)){
      return FarmPage.show('What a Day Is Worth',FarmPage.text('This copy is unavailable. Try opening the book again.'),[['Back to the shelf',back,'shelf']]);
    }
    const heading=s=>s.replace(/^([IVXLCDM]+|\d+)\s{2,}/,'$1 · ');
    const chapters=book.parts.flatMap(part=>part.chapters.map(c=>({...c,title:heading(c.title),part:part.title})));
    const saved=FarmLife.get('books',{}).worth,player=FarmLife.profile;
    const sizes=[16,18,20,23,26];
    let size=sizes.includes(saved?.size)?saved.size:18;
    let index=Number.isInteger(saved?.index)&&chapters[saved.index]?saved.index:0;
    let at=saved||null,done=!!saved?.done,page=0,count=1,stride=0;
    showModal(esc(book.title),'day-worth','<section class="dw" data-book="worth">'+
      '<div class="dw-bar">'+button('shelf','‹ Shelf')+button('menu','Contents')+
      button('smaller','A−','aria-label="Smaller text"')+button('larger','A+','aria-label="Larger text"')+'</div>'+
      '<div class="dw-paper"><div class="dw-list" tabindex="0"></div>'+
      '<article hidden tabindex="0" aria-label="Book text"></article></div>'+
      '<div class="dw-bar dw-foot">'+button('prev','‹ Prev')+'<span aria-live="polite" role="status"></span>'+
      button('next','Next ›')+'</div></section>',()=>{});
    modal.scrollTop=0;
    const root=modal.querySelector('.dw'),list=root.querySelector('.dw-list'),body=root.querySelector('article');
    const title=modal.querySelector('#modal-title'),status=root.querySelector('[role=status]');
    const key=k=>root.querySelector('[data-worth="'+k+'"]');
    function alive(){return root.isConnected&&modal.open&&player===FarmLife.profile;}
    function save(){
      if(!at||!alive())return;
      const books=FarmLife.get('books',{});
      books.worth={...at,index,size,done};
      FarmLife.set('books',books);
    }
    function type(){
      root.style.setProperty('--dw-size',size+'px');
      key('smaller').disabled=size===sizes[0];
      key('larger').disabled=size===sizes.at(-1);
    }
    function front(contents){
      root.dataset.mode=contents?'contents':'cover';
      title.textContent=book.title;
      body.hidden=true;
      list.hidden=false;
      key('prev').textContent=contents?'‹ Cover':'Contents';
      key('next').textContent=at?'Resume ›':'Read ›';
      status.textContent='';
      if(contents){
        let n=0;
        list.innerHTML='<h3>Contents</h3>'+book.parts.map(p=>'<h4>'+inline(p.title)+'</h4>'+
          p.chapters.map(c=>{
            const i=n++;
            return button(i,inline(heading(c.title)),i===index&&at?'aria-current="location"':'');
          }).join('')).join('');
      }else{
        list.innerHTML='<div class="dw-jacket">'+button('read','<canvas width="44" height="55" aria-label="'+esc(book.title)+'"></canvas>','aria-label="Open the book"')+
          '<h3>'+inline(book.sub)+'</h3>'+[book.about,book.note].filter(Boolean).map(paragraph).join('')+'</div>';
        cover(FarmPlacesArt.kit(list.querySelector('canvas')));
      }
      list.scrollTop=0;
      list.focus({preventScroll:true});
      if(contents)list.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
    }

    // A column is one page. Save the first visible character, even when a
    // paragraph spans several pages or contains italic words and source links.
    function column(node,offset=0){
      const range=document.createRange();
      range.setStart(node,offset);
      range.setEnd(node,Math.min(offset+1,node.length));
      const x=range.getBoundingClientRect().left-body.getBoundingClientRect().left+body.scrollLeft;
      return Math.floor((x+1)/stride);
    }
    function locate(mark){
      const row=body.children[mark?.row];
      if(!row)return 0;
      const walker=document.createTreeWalker(row,NodeFilter.SHOW_TEXT);
      let offset=mark.offset||0;
      while(walker.nextNode()){
        const node=walker.currentNode;
        if(node.length>offset)return column(node,offset);
        offset-=node.length;
      }
      return 0;
    }
    function position(){
      if(!page)return {row:0,offset:0};
      const edge=body.getBoundingClientRect().left;
      for(const [row,el] of Array.from(body.children).entries()){
        if(!Array.from(el.getClientRects()).some(r=>r.left>=edge-2&&r.left<edge+stride-2))continue;
        const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
        let offset=0;
        while(walker.nextNode()){
          const node=walker.currentNode;
          if(node.length&&column(node,node.length-1)>=page){
            let lo=0,hi=node.length-1;
            while(lo<hi){
              const m=(lo+hi)>>1;
              if(column(node,m)<page)lo=m+1;else hi=m;
            }
            return {row,offset:offset+lo};
          }
          offset+=node.length;
        }
      }
      return {row:0,offset:0};
    }
    function turn(to,keep=false){
      page=Math.max(0,Math.min(to,count-1));
      body.scrollLeft=page*stride;
      key('prev').textContent=page||index?'‹ Prev':'‹ Cover';
      key('next').textContent=page===count-1&&index===chapters.length-1?'Finish':'Next ›';
      status.textContent=(page+1)+' / '+count;
      status.setAttribute('aria-label',chapters[index].title+', page '+(page+1)+' of '+count);
      if(!keep||!at){at=position();save();}
    }
    function layout(target=at){
      if(body.hidden||!alive()||!body.clientWidth)return;
      stride=body.getBoundingClientRect().width+parseFloat(getComputedStyle(body).columnGap);
      count=Math.max(1,1+Math.round((body.scrollWidth-body.clientWidth)/stride));
      turn(target==='last'?count-1:locate(target),!!target&&target!=='last');
    }
    function chapter(i,where=null){
      index=i;
      const c=chapters[index];
      root.dataset.mode='read';
      title.textContent=c.title;
      key('menu').textContent='Contents';
      list.hidden=true;
      body.hidden=false;
      body.innerHTML='<div class="dw-part">'+inline(c.part)+'</div><h3>'+inline(c.title)+'</h3>'+c.paras.map(paragraph).join('');
      body.scrollLeft=0;
      layout(where);
      body.focus({preventScroll:true});
    }
    function step(n){
      if(body.hidden){
        if(n>0)return chapter(index,at);
        return front(root.dataset.mode==='cover');
      }
      if(n<0&&page===0)return index?chapter(index-1,'last'):front(false);
      if(n>0&&page===count-1){
        if(index+1<chapters.length)return chapter(index+1);
        done=true;save();return front(true);
      }
      turn(page+n);
    }
    const remember=FarmNavigation.trail(root);
    function visit(action){
      const mode=root.dataset.mode,old=index,place=at,scroll=list.scrollTop;
      remember(()=>{
        if(mode==='read')chapter(old,place);
        else {front(mode==='contents');list.scrollTop=scroll;}
      });
      action();
    }
    root.onclick=e=>{
      const b=e.target.closest('[data-worth]');
      if(!b||!alive())return;
      const id=b.dataset.worth;
      if(id==='shelf')return FarmNavigation.pop()||back();
      if(id==='menu')return visit(()=>front(true));
      if(id==='read')return visit(()=>step(1));
      if(id==='prev'||id==='next'||id==='read')return step(id==='prev'?-1:1);
      if(id==='smaller'||id==='larger'){
        size=sizes[sizes.indexOf(size)+(id==='smaller'?-1:1)];
        type();layout();save();return;
      }
      if(/^\d+$/.test(id))visit(()=>chapter(Number(id)));
    };
    root.onkeydown=e=>{
      if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
      if(['ArrowLeft','ArrowRight'].includes(e.key)||(!body.hidden&&['PageUp','PageDown'].includes(e.key))){
        e.preventDefault();step(['ArrowLeft','PageUp'].includes(e.key)?-1:1);
      }
    };
    let touch=null;
    body.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null;};
    body.ontouchcancel=()=>{touch=null;};
    body.ontouchend=e=>{
      if(!touch||e.touches.length)return;
      const end=e.changedTouches[0],dx=end.clientX-touch.clientX,dy=end.clientY-touch.clientY;
      touch=null;
      if(Math.abs(dx)>Math.max(44,1.6*Math.abs(dy))&&window.getSelection()?.isCollapsed)step(dx<0?1:-1);
    };
    // Moving keyboard focus to a link on a different leaf also turns the page.
    body.onfocusin=e=>{
      if(e.target.matches('a')){
        const node=document.createTreeWalker(e.target,NodeFilter.SHOW_TEXT).nextNode();
        if(node)turn(column(node));
      }
    };
    type();
    if(at)chapter(index,at);else front(false);
    const resize=new ResizeObserver(()=>{if(!alive())resize.disconnect();else layout();});
    resize.observe(root);
  }
  FarmLife.register({worth:()=>open()});
  return {cover,open};
})();
