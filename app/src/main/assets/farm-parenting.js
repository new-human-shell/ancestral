/* One immutable manuscript for the two copies. Keep the opening definitions
   and the two-stanza title together on the one library leaf. The rest uses
   paragraph boundaries, so the same page number works on any screen. */
'use strict';
window.FarmParenting=(()=>{
  const title='Parenting Tricks for Kids';
  const rule=/^[-=]{3,}$/;
  const emphasis=s=>esc(s).replace(/\*(?!\()([^*\n]+)\*/g,'<em>$1</em>');
  function pages(){
    const parts=FarmParentingText.trim().split(/\n{2,}/);
    // The closing fence follows a line of prose. A double rule after
    // the title marks the end of the opening leaf.
    const end=parts.findIndex((p,i)=>i>0&&p.endsWith('\n```'))+2;
    const result=[parts.slice(0,end)];
    let page=[],words=0;
    for(const block of parts.slice(end)){
      const n=block.trim().split(/\s+/).length;
      if(page.length&&(words+n>285||block.startsWith('# Last page'))){
        result.push(page);page=[];words=0;
      }
      page.push(block);words+=n;
    }
    if(page.length)result.push(page);
    return result;
  }
  function render(block){
    if(rule.test(block.trim()))return '<hr>';
    const lines=block.split('\n').map(s=>s.trim());
    if(lines[0]==='```lines'||lines.at(-1)==='```')
      return '<p class="parenting-verse">'+lines.filter(l=>!l.startsWith('```')).map(emphasis).join('<br>')+'</p>';
    const head=lines.findIndex(line=>rule.test(line));
    const label=head>0?'<h3>'+lines.slice(0,head).map(emphasis).join('<br>')+'</h3>':'';
    const body=(head>0?lines.slice(head+1):lines).map((s,i)=>
      (i&&/^\d+\. /.test(s)?'<br>':'')+emphasis(s)).join(' ');
    return label+(body?'<p>'+body+'</p>':'');
  }
  function open(back){
    const preview=!!back,all=pages();
    const leaves=preview?all.slice(0,1):all;
    let index=preview?0:FarmLife.get('parentingPage',0);
    if(!Number.isInteger(index)||!leaves[index])index=0;
    const root=FarmPage.show(title,
      '<div class="parenting-header">Radicalize! · Chapter 47</div>'+
      '<article tabindex="0" class="parenting-page" aria-label="Chapter text"></article>'+
      (preview?'':'<input type="range" min="1" step="1" max="'+leaves.length+'" aria-label="Go to page">')+
      '<div class="parenting-footer" role="status"></div>',
      preview?[['Back to cover',back,'cover']]:[
        ['‹ Previous',()=>go(index-1),'previous'],['Next ›',()=>go(index+1),'next']
      ],'parenting');
    const paper=root.querySelector('article'),range=root.querySelector('input');
    const status=root.querySelector('[role=status]');
    function go(n){
      if(!leaves[n])return;
      index=n;
      paper.innerHTML=leaves[n].map(render).join('');
      paper.scrollTop=0;
      status.textContent=preview?'Library preview · 1 of 1':'Page '+(n+1)+' of '+leaves.length;
      if(preview)return;
      range.value=String(n+1);
      root.querySelector('[data-choice=previous]').disabled=n===0;
      root.querySelector('[data-choice=next]').disabled=n===leaves.length-1;
      if(n!==FarmLife.get('parentingPage',0))FarmLife.set('parentingPage',n);
    }
    go(index);
    if(preview)return;
    range.oninput=()=>go(Number(range.value)-1);
    root.onkeydown=e=>{
      if(e.target===range||e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
      e.preventDefault();e.stopPropagation();go(index+(e.key==='ArrowRight'?1:-1));
    };
    let start;
    paper.onpointerdown=e=>{if(e.isPrimary)start=e;};
    paper.onpointerup=e=>{
      if(start?.pointerId!==e.pointerId)return;
      const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>Math.max(42,Math.abs(dy)*1.5))go(index+(dx<0?1:-1));
    };
    paper.onpointercancel=()=>{start=null;};
    paper.focus({preventScroll:true});
  }
  return {preview:back=>open(back),read:()=>open()};
})();
