/* Every case has a problem-first and a name-first way in. Both use the
   same offline text, links and prompts, and the game's Grug preference. */
'use strict';
window.FarmCloudflare=(()=>{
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
          '<div class="cf-tools"><input id="cf-query" type="search" placeholder="Problem, Unix or cloud term" aria-label="Search by problem, Unix or Cloudflare term" autocomplete="off" spellcheck="false">'+
          button('Guide','data-cf-guide')+'</div>'+
          '<div id="cf-list" class="cf-scroll" aria-label="Unix to Cloudflare"></div>'+
        '</div>'+
      '</div>',()=>{});
    const root=modal.querySelector('#editor'), by=id=>root.querySelector('#cf-'+id);
    const book=by('guide'),chapter=by('chapter'),dictionary=by('dictionary'),list=by('list'),query=by('query');
    const toolbar=chapter.parentElement, label=document.createElement('label');
    label.className='cf-mode';
    label.innerHTML='<input id="cf-grug" type="checkbox" checked><span>Grug · Talk simple</span>';
    modal.querySelector('.dialog-head h2').after(label);
    const toggle=label.firstElementChild;
    const read=pair=>pair[Number(toggle.checked)]??pair[0];
    const copyButton=()=>button('Copy prompt','data-cf-copy');
    const diagram='<figure class="cf-map" aria-label="The shared room in Ancestral">'+
      '<div><span>Jason</span><span>Mei</span><span>Ramya</span></div>'+
      '<div class="cf-wires" aria-hidden="true"><span>↕</span><span>↕</span><span>↕</span></div>'+
      '<div class="cf-protocol">WebSockets</div><b>AncestralPorch<br>Durable Object</b>'+
      '<div class="cf-wires" aria-hidden="true"><span>↓</span><span>↓</span></div>'+
      '<div><span>Live positions in RAM</span><span>Saved ideas in storage</span></div></figure>';
    let experiment='';
    function garden(){
      const target=book.querySelector('[data-cf-race]');
      target.innerHTML='<div>'+button('Two copies','data-race="split"')+button('One garden','data-race="shared"')+
        '</div><p role="status"></p>';
      updateGarden();
    }
    function updateGarden(){
      const target=book.querySelector('[data-cf-race]');
      for(const b of target.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.race===experiment));
      const output=target.querySelector('p');
      if(!experiment){
        output.textContent=read(['Try both. Luna’s update arrives first in each run.','Try both ways. Luna’s tap gets there first each time.']);
        return;
      }
      const first={carrots:1},second=experiment==='split'?{carrots:1}:first;
      const take=plot=>{if(!plot.carrots)return 0;plot.carrots--;return 1;};
      const luna=take(first),mei=take(second);
      output.textContent='Luna +'+luna+'  ·  Mei +'+mei+'  ·  '+(luna+mei)+
        (mei?read([' carrots. Both copies started at one.',' carrots. Each phone gave away the same carrot.']):
          read([' carrot. Mei’s update found zero rows to change.',' carrot. By the time Mei tried, Luna had already picked it.']));
    }
    function example(i,byName=false){
      const data=terms[i],index=toggle.checked?4:2;
      const [problem,server,pressure,cloud]=data[index];
      const step=(name,text)=>'<div class="cf-step"><h4>'+name+'</h4><p>'+esc(text)+'</p></div>';
      const summary=byName?'<strong>'+esc(data[0])+'</strong><small>'+esc(data[1])+'</small>':esc(problem);
      return '<details class="cf-case" data-term="'+i+'"><summary>'+summary+'</summary>'+
        (byName?step(read(['The problem','What do you need?']),problem):'')+
        step(read(['On a Linux server','How to do it on Linux']),server)+
        step(read(['What would you invent?','What gets in the way?']),pressure)+
        step(esc(data[0]),cloud)+
        '<blockquote>'+esc(data[index+1])+'</blockquote>'+copyButton()+
        ' <a target="_blank" rel="noopener noreferrer" href="'+docs(data[6])+'">Docs ↗</a></details>';
    }
    function render(){
      const selected=chapter.selectedIndex;
      chapter.replaceChildren();
      book.innerHTML=guide.map(({title,body,ids},i)=>{
        chapter.add(new Option(read(title),i));
        const story=body.map(pair=>{
          const line=read(pair);
          if(line.startsWith('<blockquote>'))return line+copyButton();
          return /^<(pre|div|button)/.test(line)?line:'<p>'+line+'</p>';
        }).join('');
        const cases=ids.length?'<h4 class="cf-more">'+read(['Try another problem','Try another example'])+'</h4>'+
          ids.map(id=>example(id)).join(''):'';
        const refs=ids.map(id=>'<a href="'+docs(terms[id][6])+'" target="_blank" rel="noopener noreferrer">'+
          esc(terms[id][0])+'</a>').join(' · ');
        return '<section><h3>'+read(title)+'</h3>'+story+cases+
          (refs?'<details class="cf-refs"><summary>Sources</summary>'+refs+'</details>':'')+'</section>';
      }).join('');
      chapter.selectedIndex=Math.max(0,selected);
      book.querySelector('[data-cf-diagram]').outerHTML=diagram;
      garden();
    }
    const names=terms.map(entry=>normalize(entry.flat().join(' ')));
    function filter(){
      const keys=normalize(query.value.trim()).split(/\s+/);
      list.innerHTML=terms.map((_,i)=>keys.every(k=>names[i].includes(k))?example(i,true):'').join('');
      if(!list.children.length)list.textContent=read(['No matches. Try a shorter search.','I couldn’t find that. Try fewer words.']);
      list.scrollTop=0;
    }
    // Anchor the paragraph, including within an open case, across readings.
    const y=(pane,node)=>node.getBoundingClientRect().top-pane.getBoundingClientRect().top;
    function mark(pane){
      const selector='section > :not(details),summary,.cf-step,details > blockquote,details > button';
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
        restoreGuide=mark(book);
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
    FarmGrug.bind(toggle,()=>{
      const restore=mark(book.hidden?list:book);
      const expanded=[...root.querySelectorAll('details')].map(d=>d.open);
      render();
      if(list.children.length||!dictionary.hidden)filter();
      root.querySelectorAll('details').forEach((d,i)=>{d.open=expanded[i];});
      restore();progress();
    });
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
      if(b.dataset.race){experiment=b.dataset.race;updateGarden();}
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
