/* Local documentation only. The two readings share chapter, paragraph and term IDs. */
'use strict';
window.FarmCloudflare=(()=>{
  const setting='ancestral.cloudflare.grug';
  const diagram='<figure class="cf-map" aria-label="Three phones connected to one Durable Object">'+
    '<div><span>Jason’s phone</span><span>Mei’s phone</span><span>Ramya’s phone</span></div>'+
    '<div class="cf-wires" aria-hidden="true"><span>↕</span><span>↕</span><span>↕</span></div>'+
    '<div class="cf-protocol">WebSockets</div><b>AncestralPorch<br>Durable Object</b>'+
    '<div class="cf-wires" aria-hidden="true"><span>↓</span><span>↓</span></div>'+
    '<div><span>Live positions in RAM</span><span>Persistent SQLite storage</span></div></figure>';
  const sources=[
    [],['workers/static-assets/','workers/reference/how-workers-works/','workers/runtime-apis/bindings/'],
    ['workers/platform/storage-options/','kv/concepts/how-kv-works/','durable-objects/concepts/what-are-durable-objects/'],
    ['durable-objects/concepts/what-are-durable-objects/','durable-objects/best-practices/websockets/'],
    ['workflows/','durable-objects/api/alarms/','r2/buckets/event-notifications/','k2/'],
    ['tunnel/','workers/configuration/routing/','workers/reference/protocols/'],
    ['realtime/sfu/','workers-ai/','vectorize/','ai-search/','sandbox/'],
    ['cf/','workers/versions-and-deployments/','workers/ci-cd/builds/','workers/observability/logs/'],
    ['workers/runtime-apis/nodejs/fs/','containers/','containers/faq/'],[]
  ];
  const docs=path=>'https://developers.cloudflare.com/'+path;
  const button=(text,attr)=>'<button type="button" '+attr+'>'+text+'</button>';
  const normalize=text=>text.toLowerCase().replace(/[-_·]/g,' ');
  function open(){
    const {guide,terms}=FarmCloudflareBook();
    showModal('Cloudflare','farm-cloudflare',
      '<div id="cf-reader">'+
        '<div class="cf-tools"><select id="cf-chapter" aria-label="Jump to section"></select>'+
          button('Dictionary','data-cf-index aria-controls="cf-dictionary"')+'</div>'+
        '<div id="cf-guide" class="cf-scroll" tabindex="0" aria-label="Cloudflare guide"></div>'+
        '<div id="cf-dictionary" hidden>'+
          '<div class="cf-tools"><input id="cf-query" type="search" placeholder="epoll, files, cron…" aria-label="Find a Unix or Cloudflare term" autocomplete="off" spellcheck="false">'+
          button('Guide','data-cf-guide')+'</div>'+
          '<div id="cf-list" class="cf-scroll" aria-label="Unix to Cloudflare"></div>'+
        '</div>'+
      '</div>',()=>{});
    const root=modal.querySelector('#editor'), by=id=>root.querySelector('#cf-'+id);
    const book=by('guide'),chapter=by('chapter'),dictionary=by('dictionary'),list=by('list'),query=by('query');
    const toolbar=chapter.parentElement, label=document.createElement('label');
    label.className='cf-mode';
    label.innerHTML='<input id="cf-grug" type="checkbox" checked> Grug';
    modal.querySelector('.dialog-head h2').after(label);
    const toggle=label.firstElementChild;
    try{
      // Honor the spelling used by the first release until the user picks a mode.
      toggle.checked=(localStorage.getItem(setting)??localStorage.getItem('ancestral.cloudflare.grog'))!=='0';
    }catch{}
    const read=pair=>pair[Number(toggle.checked)]??pair[0];
    function render(){
      chapter.replaceChildren();
      book.innerHTML=guide.map(([title,...paragraphs],i)=>{
        chapter.add(new Option(read(title),i));
        const links=sources[i].map(path=>'<a href="'+docs(path)+'">'+path.slice(0,-1)+'</a>').join(' · ');
        return '<section><h3>'+read(title)+'</h3>'+paragraphs.map(read).join('\n')+
          (links?'<details class="cf-refs"><summary>Sources</summary>'+links+'</details>':'')+'</section>';
      }).join('');
      book.querySelector('[data-cf-diagram]').outerHTML=diagram;
      book.querySelector('th:nth-child(3)').closest('table').classList.add('cf-storage');
      book.querySelector('blockquote').insertAdjacentHTML('afterend',button('Copy prompt','data-cf-copy'));
      for(const a of book.querySelectorAll('a')){a.target='_blank';a.rel='noopener noreferrer';}
    }
    const names=terms.map(entry=>normalize(entry.join(' ')));
    function filter(){
      const keys=normalize(query.value.trim()).split(/\s+/);
      const fragment=document.createDocumentFragment();
      terms.forEach((entry,i)=>{
        if(!keys.every(k=>names[i].includes(k)))return;
        const row=document.createElement('details');
        row.dataset.term=i;
        row.innerHTML='<summary><strong></strong><small></small></summary><p></p><blockquote></blockquote>'+
          button('Copy prompt','data-cf-copy')+' <a target="_blank" rel="noopener noreferrer">Docs ↗</a>';
        row.querySelector('strong').textContent=entry[0];
        row.querySelector('small').textContent=entry[1];
        row.querySelector('a').href=docs(entry[6]);
        fragment.append(row);
      });
      list.replaceChildren(fragment);
      if(!list.children.length)list.textContent=toggle.checked?'Grug find nothing. Try shorter word.':'No matches. Try a shorter search.';
      translateTerms();
      list.scrollTop=0;
    }
    function translateTerms(){
      const n=toggle.checked?4:2;
      for(const row of list.children){
        const data=terms[row.dataset.term];
        row.querySelector('p').textContent=data[n];
        row.querySelector('blockquote').textContent=data[n+1];
      }
    }
    // Retain the same paragraph even when the other reading is much longer.
    const y=(pane,node)=>node.getBoundingClientRect().top-pane.getBoundingClientRect().top;
    function mark(pane,selector){
      const nodes=[...pane.querySelectorAll(selector)];
      const index=nodes.findIndex(node=>node.getBoundingClientRect().bottom>pane.getBoundingClientRect().top);
      if(index<0)return ()=>{};
      const top=y(pane,nodes[index]);
      return ()=>{
        const peer=pane.querySelectorAll(selector)[index];
        if(peer)pane.scrollTop+=y(pane,peer)-top;
      };
    }
    function progress(){
      if(book.hidden)return;
      let i=0;
      for(const section of book.children)if(y(book,section)<=2)i++;
      const end=book.scrollTop+book.clientHeight>=book.scrollHeight-1;
      chapter.selectedIndex=end?book.children.length-1:Math.max(0,i-1);
    }
    let lastFocus,restoreGuide;
    function showDictionary(on,from){
      if(on){
        lastFocus=from;
        restoreGuide=mark(book,'section > :not(table), tbody tr');
        if(!list.children.length)filter();
      }
      book.hidden=toolbar.hidden=on;
      dictionary.hidden=!on;
      if(on)query.focus({preventScroll:true});
      else{
        restoreGuide?.();
        (lastFocus?.isConnected?lastFocus:chapter).focus({preventScroll:true});
        progress();
      }
    }
    toggle.onchange=()=>{
      try{localStorage.setItem(setting,toggle.checked?'1':'0');}catch{}
      const restore=book.hidden?mark(list,'details'):mark(book,'section > :not(table), tbody tr');
      const refs=[...book.querySelectorAll('details')].map(d=>d.open);
      render();
      book.querySelectorAll('details').forEach((d,i)=>{d.open=refs[i];});
      if(list.children.length)translateTerms();
      else if(!dictionary.hidden)filter();
      restore();progress();
    };
    chapter.onchange=()=>{
      const section=book.children[chapter.selectedIndex];
      book.scrollTop+=y(book,section);
    };
    book.onscroll=progress;
    query.oninput=filter;
    query.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();query.blur();}};
    const back=()=>{
      if(dictionary.hidden)return false;
      showDictionary(false);return true;
    };
    FarmNavigation.onBack(back,root);
    async function copy(value,control){
      try{
        if(window.AncestralGPT?.copy)AncestralGPT.copy(value,false);
        else await navigator.clipboard.writeText(value);
        if(control.tagName==='A')toast('Link copied');
        else{
          control.textContent='Copied!';
          setTimeout(()=>{control.textContent='Copy prompt';},1500);
        }
      }catch{
        const box=document.createElement('textarea');
        box.readOnly=true;box.value=value;box.setAttribute('aria-label','Select and copy');
        control.after(box);box.focus();box.select();
        box.onblur=()=>box.remove();
      }
    }
    root.addEventListener('click',e=>{
      const b=e.target.closest('button,a');
      if(!b)return;
      if(b.hasAttribute('data-cf-index'))showDictionary(true,b);
      if(b.hasAttribute('data-cf-guide'))back();
      if(b.hasAttribute('data-cf-copy'))copy(b.previousElementSibling.textContent,b);
      // Native viewers restrict external navigation. Leave the game in place.
      if(b.tagName==='A'&&window.AncestralNative&&AncestralNative.platform!=='web'){
        e.preventDefault();copy(b.href,b);
      }
    });
    render();
  }
  return {open};
})();
