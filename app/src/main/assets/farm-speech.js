// Read one ordinary story page at a time. Games, tool panels and editable
// fields keep their own controls. No scene or saved game owns the cursor.
'use strict';
window.FarmSpeech=(()=>{
  const dialog=document.getElementById('modal'),content=document.getElementById('modal-content');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const choices='.life-actions > button,.actions > button,.away-actions > button,.dialogue-exit,.way-back';
  const controls='input,textarea,select,canvas,summary,a,video,audio,[contenteditable],[data-instrument],[role="application"]';
  const unread='farm-unread';
  // Keep a short reading history for this session only. Reopening a menu
  // or a conversation should leave familiar lines visible immediately.
  const seen=new Set();
  const segments=Intl.Segmenter&&new Intl.Segmenter(undefined,{granularity:'grapheme'});
  let root,current,frame,skip;
  function showSkip(){
    if(!skip?.isConnected){
      skip=document.createElement('button');
      skip.type='button';skip.className='speech-skip';
      skip.textContent='Show all';
      skip.setAttribute('aria-label','Show all dialogue now');
      skip.onclick=()=>finish();
      content.querySelector('.dialog-head .close')?.before(skip);
    }
    skip.disabled=false;
  }
  function finish(){
    if(!frame)return false;
    cancelAnimationFrame(frame);frame=0;
    CSS.highlights.delete(unread);
    if(skip)skip.disabled=true;
    return true;
  }
  // A highlight hides only the ink still to come. Layout, accessible names,
  // selection, copy and text nodes are complete from the very first frame.
  function read(){
    finish();
    const speed=window.FarmKit?.option?.('text');
    if(motion.matches||speed==='instant'||!CSS.highlights||!window.Highlight)return;
    const ranges=[],steps=[],pace=speed==='slow'?34:14;
    // Deliver mail immediately, without caching or animating its contents.
    const greeting=root.querySelector('#farm-speech-kind');
    if(greeting&&greeting.textContent!=='Farm greeting')return;
    const lines=[...root.querySelectorAll(root.hasAttribute('data-story-dialogue')?
      ':scope > p:not([role]),.six-speech p':':scope > p:not([role]),.life-speaker p,.farm-speaker p,.calling > p')];
    // Leave long reading pages and short status notices alone.
    const size=lines.reduce((n,p)=>n+p.textContent.length,0);
    if(size>720||size<8)return;
    let at=0;
    for(const p of lines){
      if(!p.getClientRects().length||getComputedStyle(p).visibility==='hidden')continue;
      const key=[speed,dialog.dataset.kind,content.querySelector('#modal-title')?.textContent,p.textContent].join('\n');
      if(seen.has(key))continue;
      seen.add(key);
      if(seen.size>96)seen.delete(seen.values().next().value);
      if(at)at+=pace*6;
      const walk=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
      for(let node=walk.nextNode();node;node=walk.nextNode()){
        if(!node.data.trim())continue;
        const range=new Range();
        range.selectNodeContents(node);ranges.push(range);
        const letters=segments?segments.segment(node.data):node.data;
        let end=0;
        for(const part of letters){
          const ch=part.segment??part;
          end+=ch.length;
          steps.push({at,node,end,range});
          at+=pace*(/[.!?…。！？]/.test(ch)?6:/[,;:，、；：\n]/.test(ch)?3:1);
        }
      }
    }
    if(!steps.length)return;
    if(!root.hasAttribute('data-story-dialogue'))showSkip();
    CSS.highlights.set(unread,new Highlight(...ranges));
    const rate=Math.max(1,at/(speed==='slow'?8800:3600));
    const start=performance.now();
    let i=0;
    function reveal(){
      if(!root?.isConnected||!dialog.open)return finish();
      const elapsed=(performance.now()-start)*rate;
      while(i<steps.length&&steps[i].at<=elapsed){
        const {range,node,end}=steps[i++];
        range.setStart(node,end);
      }
      if(i<steps.length)frame=requestAnimationFrame(reveal);else finish();
    }
    frame=requestAnimationFrame(reveal);
  }
  function visible(){
    const selector=root.hasAttribute('data-story-dialogue')?':scope > button,.six-row > button':choices;
    return [...root.querySelectorAll(selector)].filter(b=>!b.disabled&&!b.hidden&&!b.hasAttribute('data-way-hidden')&&b.getClientRects().length);
  }
  function select(button){
    if(current===button)return;
    current?.removeAttribute('data-speech-selected');
    current=button;
    current?.setAttribute('data-speech-selected','');
  }
  function sync(){
    const list=visible();
    if(!list.includes(current))select(list.find(b=>!b.matches('.way-back'))||list[0]);
  }
  const changes=new MutationObserver(records=>{
    // A household greeting can turn into a message while the page stays open.
    if(records.some(r=>r.target.id==='farm-speech'))read();
    sync();
  });
  function page(){
    changes.disconnect();finish();select(null);root=null;
    if(!dialog.open)return;
    const panel=content.querySelector('#editor > .little-life')||
      (dialog.dataset.kind==='farm-talk'&&content.querySelector('#editor'))||
      (dialog.dataset.kind==='away-visit'&&content.querySelector('#editor > .away-panel'));
    // Only plain visits use the dialogue controls. Maps, puzzles, custom
    // layouts and train timetables keep their own keyboard and focus.
    if(panel?.matches?.('.away-panel')&&(!panel.querySelector(':scope > .away-actions [data-act="close-modal"]')||
      panel.querySelector(':scope > :not(p,.away-actions)')))return;
    if(!panel||panel.querySelector(controls))return;
    if(panel.matches('.little-life')&&panel.querySelector(':scope > :not(p,.life-note,.life-speaker,.life-actions,.dialogue-exit,.calling)'))return;
    root=panel;
    root.setAttribute('data-speech','');
    sync();read();
    changes.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['data-way-hidden','disabled','hidden']});
  }
  new MutationObserver(page).observe(content,{childList:true});
  motion.addEventListener('change',()=>{if(motion.matches)finish();});
  function press(key){
    if(!dialog.open||!root?.isConnected||!root.hasAttribute('data-story-dialogue')&&root.querySelector(controls))return false;
    if(key==='a'){
      if(finish())return true;
      sync();
      if(!current)return false;
      current.click();return true;
    }
    if(key!=='up'&&key!=='down')return false;
    const list=visible();
    if(!list.length)return false;
    const i=list.indexOf(current),up=key==='up';
    const next=i===-1?(up?list.length-1:0):(i+list.length+(up?-1:1))%list.length;
    select(list[next]);
    current.focus({preventScroll:true});
    current.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    return true;
  }
  function reply(target){
    const b=target.closest?.(root?.hasAttribute('data-story-dialogue')?'button':choices);
    return b&&root?.contains(b)&&!b.disabled?b:null;
  }
  // Preserve native Tab and Escape, including returning to a parent folder.
  document.addEventListener('keydown',e=>{
    if(e.target!==document.body&&!dialog.contains(e.target))return;
    if(!root||root.hasAttribute('data-story-dialogue')||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing||e.target.closest(controls))return;
    if(e.target.matches('.speech-skip')||e.target.matches('.close')&&!current&&e.key==='Enter')return;
    const key={ArrowUp:'up',ArrowDown:'down',Enter:'a',a:'a',A:'a'}[e.key];
    if(!key)return;
    if((key==='a'&&e.repeat)||press(key)){e.preventDefault();e.stopPropagation();}
  });
  dialog.addEventListener('focusin',e=>{
    if(!root?.isConnected)return;
    if(e.target.matches('.close'))select(null);
    else point(e);
  });
  function point(e){
    const b=reply(e.target);
    if(b)select(b);
  }
  dialog.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')point(e);});
  dialog.addEventListener('pointerdown',point);
  dialog.addEventListener('click',e=>{
    if(!root?.isConnected)return;
    const b=reply(e.target);
    if(!b){
      if(!e.target.closest('button,'+controls))finish();
      return;
    }
    select(b);
    // A thumb on Next should finish a half-read line, just like A or a tap
    // on the scene. Actual choices still take a single deliberate press.
    if(finish()&&e.detail&&b.matches('.six-next')&&b.textContent==='Next'&&root.hasAttribute('data-story-dialogue')){
      e.preventDefault();e.stopPropagation();return;
    }
    // A short glint stays under the thumb even if the reply replaces the
    // entire page synchronously. Never delay or replay a native click.
    if(!e.detail||motion.matches)return;
    const box=dialog.getBoundingClientRect(),flash=document.createElement('span');
    flash.className='speech-flash';flash.setAttribute('aria-hidden','true');
    flash.style.setProperty('--px',Math.round(e.clientX-box.left-dialog.clientLeft)+'px');
    flash.style.setProperty('--py',Math.round(box.bottom-dialog.clientTop-e.clientY-dialog.scrollTop)+'px');
    dialog.append(flash);setTimeout(()=>flash.remove(),170);
  },true);
  function story(panel,onLine){
    const game=panel.closest('.six-game');
    let signature='',alive=true;
    const enabled=()=>{
      if(!dialog.open||!panel.isConnected||game.hasAttribute('data-deck'))return false;
      const mode=game.dataset.six,college=panel.dataset.college;
      if(['field','battle','bag','jam','takes','costume','yearbook','notes','guide','camp','help','wait'].includes(mode))return false;
      if(mode==='college'&&['walk','choose','guests','map','help','mix','sample','battle','void-walk','void-map','void-splice','void-dial','void-coda'].includes(college))return false;
      if(panel.querySelector('input,textarea,select,[role="application"],.six-roster,.six-list,[data-outside]'))return false;
      return !!panel.querySelector(':scope > p:not([role=status]),.six-speech p')&&
        [...panel.children].every(e=>e.matches('p,h3,button,.six-row,.six-speech'));
    };
    function refresh(){
      if(!alive)return;
      if(!enabled()){
        if(root===panel){finish();select(null);root=null;}
        panel.removeAttribute('data-story-dialogue');panel.removeAttribute('data-speech');signature='';return;
      }
      panel.setAttribute('data-story-dialogue','');panel.setAttribute('data-speech','');
      if(root!==panel){finish();select(null);root=panel;signature='';}
      sync();
      const copy=[...panel.querySelectorAll(':scope > p:not([role=status]),.six-speech p')].filter(n=>getComputedStyle(n).visibility!=='hidden').map(n=>n.textContent).join('\n');
      const who=panel.querySelector('.six-speech h3')?.textContent||'';
      const page=who+'\n'+copy;
      if(page!==signature){
        signature=page;read();
        if(copy&&who&&panel.dataset.ending!=='sleeve')onLine?.(who,copy);
      }
    }
    const observer=new MutationObserver(refresh);
    observer.observe(panel,{childList:true,subtree:true,characterData:true,attributes:true,
      attributeFilter:['data-college','data-band','data-ending','hidden','disabled','style']});
    observer.observe(game,{attributes:true,attributeFilter:['data-six','data-deck']});
    refresh();
    return ()=>{alive=false;observer.disconnect();if(root===panel){finish();select(null);root=null;}};
  }
  // The school, college and Side B share the same speaker box. Puzzles
  // and administrative screens stay outside this helper.
  // Match the two sides of Jarrod’s room. Keep each person on their
  // side across consecutive lines, younger selves, calls and later scenes.
  function portraitSide(pane,id){
    pane.dataset.side=['jarrod','mei','cindy','elwood','yhwh'].includes(id)?'right':'left';
  }
  function line(panel,entry,portrait,t=0){
    const words=Array.isArray(entry)?entry:String(entry).split('   ·   ');
    const speaker=words.length>1?words[0]:'',copy=words.length>1?words.slice(1).join('   ·   '):words[0];
    const pane=document.createElement('div');pane.className='six-speech';
    const id=({'Mei Mei':'mei','Yahweh':'yhwh','YHWH':'yhwh','Yucheng':'kite','Yucheng Sun':'kite','Yucheng (Kite)':'kite','Bryan':'brian'})[speaker]||
      Object.keys(window.FarmSixGuests?.names||{}).find(key=>FarmSixGuests.names[key]===speaker)||speaker.toLowerCase();
    portraitSide(pane,id);
    if(portrait&&['jake','elwood','jason','jarrod','ramya','mei','luna','gpt','yhwh','kite','jing','susie','brian','judy','mark',...window.FarmSixGuests?.ids||[]].includes(id)){
      const face=document.createElement('canvas');face.width=face.height=48;
      portrait(face.getContext('2d'),id,0,0,t,{look:'plain',pose:'talk'});
      pane.append(face);
    }
    const body=document.createElement('div'),name=document.createElement('h3'),text=document.createElement('p');
    if(speaker){name.textContent=speaker;body.append(name);}
    text.textContent=copy;body.append(text);pane.append(body);panel.append(pane);
    return pane;
  }
  return {press,story,finish,line,portraitSide};
})();

