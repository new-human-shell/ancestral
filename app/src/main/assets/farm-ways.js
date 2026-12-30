// A fork in a conversation is a view of the current page. Only the original
// buttons can spend time, advance a scene or change a save.
'use strict';
window.FarmWays=(()=>{
  const group=(label,ways,caption='')=>({label,ways,caption});
  const menus=new WeakMap();
  const key=b=>b.dataset?.choice||'';
  function title(b){
    const label=b.label||b.getAttribute?.('aria-label')||b.querySelector?.('b')?.textContent||
      b.firstChild?.textContent||b.textContent||'';
    return label.replace(/^[‹●★✓□·\s]+/u,'').split(/\s+·\s+/)[0].trim();
  }
  // Newly added entries also get short paths. Break long catalogues into
  // balanced ranges, never a chain of 'more' pages. Give small sets real labels.
  function divide(rows){
    if(rows.length<=4)return rows;
    const n=rows.length<=6?2:3,parts=[];
    let at=0;
    while(at<rows.length){
      const size=Math.ceil((rows.length-at)/(n-parts.length));
      const block=rows.slice(at,at+size),names=block.map(title);
      const first=names[0],last=names.at(-1);
      // Keep the actual choices on the button, even for longer phrases.
      // A numbered range alone gives no clue what is behind it.
      const label=first&&last&&first!==last?first+(size===2?' & ':' … ')+last:'';
      const short=label&&label.length<=42;
      parts.push(group(short?label:first||'More choices',divide(block),short?'':names.slice(1).join(' · ')));
      at+=size;
    }
    return parts;
  }
  const nav=/^(?:back|close|leave|done|stay|guide|home|map|menu|present|exit|return|phone|clock|off-leave|off-phone|off-present|later-back|later-present)$/;
  function layout(rows,kind,exit){
    // Keep a thumb exit on the same page without swallowing the last two
    // choices. Give a four-option scene its own grouping when it needs one.
    if(rows.length<=(exit?3:4)||rows.some(x=>x.ways))return divide(rows);
    const plan=window.FarmPaths?.(kind,rows);
    if(plan)return divide(compact(plan));
    // Let the player act first. Navigation shares a separate branch on
    // crowded pages. No matching against translated dialogue or player text.
    const travel=rows.filter(x=>nav.test(key(x)));
    const local=rows.filter(x=>!travel.includes(x));
    if(travel.length>=2&&local.length){
      const away=group('Where to next?',travel,travel.slice(0,2).map(title).join(' · '));
      if(local.length<=3)return [...local,away];
      return [local[0],group('More choices',local.slice(1),local.slice(1,3).map(title).join(' · ')),away];
    }
    if(rows.length<=6)return [rows[0],rows[1],group('More choices',rows.slice(2),rows.slice(2,4).map(title).join(' · '))];
    return divide(rows);
  }
  // A conditional row can disappear, including the last row of a whole branch.
  function compact(rows){
    return rows.filter(Boolean).flatMap(row=>{
      if(!row.ways)return [row];
      const items=compact(row.ways);
      return items.length<2?items:[group(row.label,divide(items),row.caption)];
    });
  }
  function arrange(box,list,kind=''){
    menus.get(box)?.status.disconnect();
    const entries=compact(list);
    // A piano or a real-time puzzle needs its whole control surface.
    const isTool=b=>b.dataset?.instrument==='true'||
      kind==='life-on-three'&&/^(key[0-7]|crank[0-9]|do[a-z0-9]|up|down|brake)$/.test(key(b))||
      kind==='life-midnight'&&/^lane[0-2]$/.test(key(b));
    const controls=entries.filter(isTool);
    const options=entries.filter(b=>!isTool(b));
    const exit=options.find(b=>!b.ways&&(title(b)==='Step away'||b.matches?.('.away-actions > [data-dismiss]')||
      kind==='life-neighbor'&&key(b)==='bye'&&b.hasAttribute('data-dismiss')));
    let rows=compact(layout(options.filter(b=>b!==exit),kind,exit));
    if(exit)rows.push(exit);
    if(rows.length>4)rows=[rows[0],rows[1],group('More choices',rows.slice(2,-1),rows.slice(2,-1).map(title).join(' · ')),rows.at(-1)];
    rows=compact(rows);
    if(!rows.some(row=>row.ways)){
      box.replaceChildren(...controls,...rows);
      menus.delete(box);
      return;
    }
    const trail=document.createElement('div'),back=document.createElement('button'),name=document.createElement('strong');
    trail.className='way-trail';back.type='button';back.className='way-back';back.textContent='‹ Back';
    name.setAttribute('aria-live','polite');trail.append(back,name);
    const nodes=[...controls,trail],parents=new Map(),groups=new Map();
    function add(branch,parent=''){
      for(const item of branch){
        let b=item;
        if(item.ways){
          b=document.createElement('button');b.type='button';b.className='way-choice';
          b.textContent=item.label;
          if(item.caption){
            const note=document.createElement('small');note.textContent=item.caption;b.append(note);
          }
          const id=String(groups.size+1);
          b.dataset.way=id;groups.set(id,b);
          b.onclick=()=>step(id);
        }
        b.dataset.within=parent;
        nodes.push(b);parents.set(b,parent);
        if(item.ways)add(item.ways,b.dataset.way);
      }
    }
    // A hidden or disabled final reply can strand a player in an empty
    // folder. Keep its path and callbacks intact for when it returns.
    add(rows);
    const children=new Map();
    for(const [node,p] of parents){
      if(!children.has(p))children.set(p,[]);
      children.get(p).push(node);
    }
    let current='';
    function step(id,focus=true,target=null){
      current=id;
      trail.hidden=!id;
      name.textContent=groups.get(id)?.firstChild.textContent||'';
      for(const [b,p] of parents)b.toggleAttribute('data-way-hidden',p!==id);
      if(!focus)return;
      const next=target||nodes.find(b=>parents.get(b)===id&&!b.disabled&&!b.hidden)||back;
      next.focus({preventScroll:true});
      // Keep the scene in view if it still fits. Long lists may have been
      // reached from the bottom of a scrolled modal.
      const anchor=id?trail:next;
      anchor.scrollIntoView({block:'nearest',behavior:'instant'});
      next.scrollIntoView({block:'nearest',behavior:'instant'});
    }
    function up(){
      if(!current||!box.contains(trail))return false;
      const b=groups.get(current);
      step(parents.get(b),true,b);return true;
    }
    back.onclick=up;
    box.replaceChildren(...nodes);
    function available(){
      for(const [id,folder] of [...groups].reverse()){
        const items=children.get(id);
        const hidden=items.every(b=>b.hidden),disabled=items.every(b=>b.hidden||b.disabled);
        if(folder.hidden!==hidden)folder.hidden=hidden;
        if(folder.disabled!==disabled)folder.disabled=disabled;
      }
      let id=current;
      while(id&&groups.get(id).disabled)id=parents.get(groups.get(id));
      if(id!==current)step(id);
    }
    // Replacing a menu must not leave an observer on its old controls.
    const status=new MutationObserver(()=>{
      if(box.contains(trail))available();
    });
    menus.set(box,{up,list,trail,status});
    available();step('',false);
    status.observe(box,{subtree:true,attributes:true,attributeFilter:['hidden','disabled']});
  }
  function previous(box){
    const menu=menus.get(box);
    return menu&&box.contains(menu.trail)?menu.list:Array.from(box.children);
  }
  function back(root){
    if(root.dataset.kind==='six'&&window.FarmSixQuest?.back())return true;
    if(root.dataset.kind==='life-paris-study'){
      const frame=root.querySelector('[data-choice=frame]');
      if(frame){frame.click();return true;}
    }
    const trails=Array.from(root.querySelectorAll('.way-trail:not([hidden])'));
    const box=trails.find(t=>t.parentElement.contains(document.activeElement))||trails.at(-1);
    return !!box&&!!menus.get(box.parentElement)?.up();
  }
  return {group,arrange,previous,back};
})();
