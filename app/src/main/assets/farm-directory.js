/* The game phone. A confirmed player and an exchanged card may share a name.
   Only the live roster confers membership. Numbers, portraits from the real
   handset and the roster itself never go in an exported game. */
'use strict';
window.FarmDirectory=(()=>{
  // Shared by app icons and directory entries. Paint the star during a hold,
  // then sort on release, so nothing else can move under the player's thumb.
  function press(container,toggle,arrange,selector='button'){
    let hold=null,blockTap=false;
    function finish(){
      if(!hold)return;
      clearTimeout(hold.timer);
      hold=null;
      if(blockTap&&container.isConnected)arrange();
    }
    container.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      finish();blockTap=false;
      const b=e.target.closest(selector);
      if(!b)return;
      hold={id:e.pointerId,x:e.clientX,y:e.clientY,top:container.scrollTop,dialog:modal.scrollTop};
      b.setPointerCapture(e.pointerId);
      hold.timer=setTimeout(()=>{
        if(!b.isConnected||!modal.open||Math.abs(hold.top-container.scrollTop)>3||Math.abs(hold.dialog-modal.scrollTop)>3)return;
        blockTap=true;toggle(b);
      },500);
    };
    container.onpointermove=e=>{
      if(!hold||hold.id!==e.pointerId||blockTap)return;
      if(Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10){
        finish();blockTap=true;
      }
    };
    container.onpointerup=container.onpointercancel=container.onlostpointercapture=e=>{
      if(hold?.id===e.pointerId)finish();
    };
    container.oncontextmenu=e=>e.preventDefault();
    container.addEventListener('click',e=>{
      if(blockTap&&e.detail){e.preventDefault();e.stopPropagation();}
    },true);
    container.onkeydown=e=>{
      if(e.key.toLowerCase()!=='f'||e.ctrlKey||e.altKey||e.metaKey||e.repeat||hold)return;
      const b=e.target.closest(selector);if(!b)return;
      e.preventDefault();toggle(b);arrange();
      b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'});
    };
  }
  let active;
  function refresh(){
    if(!active)return;
    if(!active.root.isConnected||!modal.open){active=null;return;}
    active.update();
  }
  const titles={cards:'Contacts',calls:'Calls',messages:'Messages'};
  const collator=new Intl.Collator('en',{sensitivity:'base',numeric:true});
  const people=()=>FarmLife.visiting?[]:[...new Set(FarmTogether.members?.()||[])]
    .filter(k=>typeof k==='string'&&k!==FarmLife.role&&Object.hasOwn(FarmLife.names,k))
    .sort((a,b)=>collator.compare(FarmLife.names[a],FarmLife.names[b]));
  const online=()=>new Set((FarmTogether.peerRole()||'').split(','));
  function open(mode,cards,tools,extras=[],recent=[],prefer=''){
    const title=titles[mode],calls=mode==='calls',contacts=mode==='cards';
    const localKey=FarmLife.keyFor(FarmLife.profile)+'.private-directory';
    // Remember the badge and the player's own favourites, never use either
    // of them to decide who has joined or who can receive a real message.
    let local={};
    if(!FarmLife.visiting)try{local=JSON.parse(localStorage.getItem(localKey))||{};}catch{}
    const setOf=value=>new Set(Array.isArray(value)?value:[]);
    const celebrated=setOf(local.celebrated),favourites=setOf(local.favourites);
    function save(){
      if(FarmLife.visiting)return;
      try{localStorage.setItem(localKey,JSON.stringify({celebrated:[...celebrated],favourites:[...favourites]}));}
      catch{toast('The phone could not save your stars.');}
    }
    let roster=people(),tab=prefer||(!roster.length?'game':'joined');
    if(contacts&&!cards.length&&!roster.length){
      // Keep the first blank page playable with the story controller.
      const root=FarmPage.show(title,FarmPage.text('Exchange a card in the game to keep it here. People who join Play together get their own page.'),
        tools,'cards');
      active={root,update(){if(people().length)open(mode,cards,tools,extras,recent);}};
      return;
    }
    showModal(title,'life-'+mode,'<section class="directory"></section>',()=>{});
    const root=modal.querySelector('.directory');
    function button(parent,label,action,choice){
      const b=document.createElement('button');
      b.type='button';b.textContent=label;b.onclick=action;
      if(choice)b.dataset.choice=choice;
      parent.append(b);return b;
    }
    function links(items,parent){
      for(const item of items.filter(Boolean)){
        const [name,act,id,caption]=item;
        const b=button(parent,name,()=>typeof act==='function'?act():FarmLife.open(act),id);
        if(id==='voicemail')b.dataset.app='voicemail';
        if(caption){const row=document.createElement('small');row.textContent=caption;b.append(row);}
      }
    }
    function sync(){
      const next=people();
      if(String(next)!==String(roster)){
        if(next.some(k=>!roster.includes(k)))tab='joined';
        else if(!next.length)tab='game';
        roster=next;render();
      }else if(tab==='joined'){
        const live=online();
        root.querySelectorAll('[data-player]').forEach(row=>{
          const value=live.has(row.dataset.player)?'Here now':'Joined · away';
          if(row.textContent!==value)row.textContent=value;
        });
      }
    }
    function render(){
      const joined=tab==='joined',live=online();
      const rows=joined?roster.map(k=>({
        name:FarmLife.names[k],key:k,choice:'player-'+k,face:FarmPage.portrait(k),
        detail:live.has(k)?'Here now':'Joined · away',
        action:()=>people().includes(k)?FarmTogether.contact(k):sync()
      })):cards;
      root.innerHTML='<div class="directory-tabs" aria-label="Directory"></div>'+
        '<div class="directory-award" role="status" hidden></div>'+
        '<div class="directory-extra"></div><div class="directory-list"></div>'+
        '<div class="directory-hint" role="status"></div><div class="directory-tools"></div>';
      modal.scrollTop=0;
      const tabs=root.querySelector('.directory-tabs'),hint=root.querySelector('.directory-hint'),
        list=root.querySelector('.directory-list'),award=root.querySelector('.directory-award');
      for(const [k,label] of [['joined','Joined · '+roster.length],['game','Game · '+cards.length]]){
        const b=button(tabs,label,()=>{if(k!==tab){tab=k;render();}});
        b.dataset.shelf=k;b.setAttribute('aria-pressed',String(k===tab));
      }
      if(joined){
        const first=roster.filter(k=>!celebrated.has(k));
        if(first.length){
          first.forEach(k=>celebrated.add(k));save();
          award.innerHTML='<i aria-hidden="true"></i><span></span>';
          award.lastChild.textContent=first.map(k=>FarmLife.names[k]).join(' & ')+' joined! +'+first.length+
            (first.length===1?' porch light':' porch lights');
          award.hidden=false;
          FarmScore.chime();
        }
      }else links(extras,root.querySelector('.directory-extra'));
      const records=rows.map(row=>{
        const id=tab+':'+row.key;
        const li=document.createElement('div');li.className='directory-row';
        const entry=button(li,'',row.action,row.choice);
        entry.className='directory-entry';entry.setAttribute('aria-keyshortcuts','F');
        const picture=document.createElement('span');picture.className='directory-face';
        if(row.face)picture.innerHTML=row.face;
        else picture.textContent=row.name.slice(0,1).toUpperCase();
        const body=document.createElement('span'),sub=document.createElement('small');
        body.textContent=row.name;sub.textContent=row.detail||'Game character';
        if(joined)sub.dataset.player=row.key;
        body.append(sub);entry.append(picture,body);
        const star=button(li,'',()=>{toggle(entry);arrange();});
        star.className='directory-star';
        star.innerHTML='<i aria-hidden="true"></i>';
        function update(){
          const on=favourites.has(id);
          li.toggleAttribute('data-starred',on);
          star.setAttribute('aria-pressed',String(on));
          star.setAttribute('aria-label',(on?'Unstar ':'Star ')+row.name);
        }
        update();
        return {entry,li,id,name:row.name,update};
      });
      function toggle(entry){
        const row=records.find(r=>r.entry===entry);
        if(!row)return;
        const on=!favourites.has(row.id);
        if(on)favourites.add(row.id);else favourites.delete(row.id);
        save();row.update();
        hint.textContent=row.name+(on?' starred':' unstarred');
      }
      function arrange(){
        records.sort((a,b)=>Number(favourites.has(b.id))-Number(favourites.has(a.id))||collator.compare(a.name,b.name));
        list.replaceChildren(...records.map(r=>r.li));
        list.scrollTop=0;
      }
      arrange();
      press(list,toggle,arrange,'.directory-entry');
      hint.textContent=rows.length?'Hold a name to star it':joined?'Invite someone through Play together. They’ll appear here after they join.':
        contacts?'Exchange a game card with someone to add them here.':'No game contacts in this year.';
      if(!joined&&calls&&recent.length){
        const log=document.createElement('div');
        log.className='directory-recent';
        log.textContent='Recent game calls';
        for(const x of recent){
          const item=document.createElement('small');
          item.textContent=x.name+' · '+x.label;log.append(item);
        }
        hint.after(log);
      }
      links(tools,root.querySelector('.directory-tools'));
    }
    active={root,update:sync};render();
  }
  return {open,press,refresh};
})();
