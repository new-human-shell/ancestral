// Read one ordinary story page at a time. Games, tool panels and editable
// fields keep their own controls. No scene or saved game owns the cursor.
'use strict';
window.FarmSpeech=(()=>{
  const dialog=document.getElementById('modal'),content=document.getElementById('modal-content');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const choices='.life-actions > button,.actions > button,.dialogue-exit,.way-back';
  const controls='input,textarea,select,canvas,summary,a,video,audio,[contenteditable],[data-instrument],[role="application"]';
  const unread='farm-unread';
  let root,current,frame;
  function finish(){
    if(!frame)return false;
    cancelAnimationFrame(frame);frame=0;
    CSS.highlights.delete(unread);
    return true;
  }
  // A highlight hides only the ink still to come. Layout, accessible names,
  // selection, copy and text nodes are complete from the very first frame.
  function read(){
    finish();
    const speed=window.FarmKit?.option?.('text');
    if(motion.matches||speed==='instant'||!CSS.highlights||!window.Highlight)return;
    const ranges=[],steps=[],pace=speed==='slow'?34:14;
    const segments=Intl.Segmenter&&new Intl.Segmenter(undefined,{granularity:'grapheme'});
    let at=0;
    for(const p of root.querySelectorAll(':scope > p:not([role]),.life-speaker p,.farm-speaker p,.calling > p')){
      if(!p.getClientRects().length)continue;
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
          at+=pace*(/[.!?…]/.test(ch)?5:/[,;:\n]/.test(ch)?3:1);
        }
      }
    }
    if(!steps.length)return;
    CSS.highlights.set(unread,new Highlight(...ranges));
    const start=performance.now();
    let i=0;
    function reveal(){
      if(!root?.isConnected||!dialog.open)return finish();
      const elapsed=performance.now()-start;
      while(i<steps.length&&steps[i].at<=elapsed){
        const {range,node,end}=steps[i++];
        range.setStart(node,end);
      }
      if(i<steps.length)frame=requestAnimationFrame(reveal);else finish();
    }
    frame=requestAnimationFrame(reveal);
  }
  function visible(){
    return [...root.querySelectorAll(choices)].filter(b=>!b.disabled&&!b.hidden&&!b.hasAttribute('data-way-hidden')&&b.getClientRects().length);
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
      (dialog.dataset.kind==='farm-talk'&&content.querySelector('#editor'));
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
    if(!dialog.open||!root?.isConnected||root.querySelector(controls))return false;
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
    const b=target.closest?.(choices);
    return b&&root?.contains(b)&&!b.disabled?b:null;
  }
  // Preserve native Tab and Escape, including returning to a parent folder.
  document.addEventListener('keydown',e=>{
    if(e.target!==document.body&&!dialog.contains(e.target))return;
    if(!root||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing||e.target.closest(controls))return;
    if(e.target.matches('.close')&&!current&&e.key==='Enter')return;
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
    select(b);finish();
    // A short glint stays under the thumb even if the reply replaces the
    // entire page synchronously. Never delay or replay a native click.
    if(!e.detail||motion.matches)return;
    const box=dialog.getBoundingClientRect(),flash=document.createElement('span');
    flash.className='speech-flash';flash.setAttribute('aria-hidden','true');
    flash.style.setProperty('--px',Math.round(e.clientX-box.left-dialog.clientLeft)+'px');
    flash.style.setProperty('--py',Math.round(box.bottom-dialog.clientTop-e.clientY-dialog.scrollTop)+'px');
    dialog.append(flash);setTimeout(()=>flash.remove(),170);
  },true);
  return {press};
})();
