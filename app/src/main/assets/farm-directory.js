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
  function open(mode,cards,tools,extras=[],recent=[],prefer='',conversations){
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
    let roster=people(),groups=contacts?cards(roster):null;
    const showPlayers=roster.length||conversations&&FarmTogether.active();
    let tab=groups?.target||prefer||(showPlayers?'joined':contacts&&(groups.potential.length||!groups.game.length)?'potential':'game');
    const selected=new Map();
    let query='',refreshFaces;
    showModal(title,'life-'+mode,'<section class="directory"></section>',()=>{});
    const root=modal.querySelector('.directory');
    root.classList.toggle('directory-contacts',contacts);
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
    function sync(recheck=false){
      const next=people();
      if(recheck||String(next)!==String(roster)){
        if(!selected.size&&!query&&next.some(k=>!roster.includes(k)))tab='joined';
        else if(!next.length&&tab==='joined'&&!conversations)tab='game';
        if(contacts){
          groups=cards(next);
          const eligible=new Map(groups.potential.filter(p=>!p.direct).map(p=>[p.key,p.contact]));
          for(const key of selected.keys()){
            const c=eligible.get(key),old=selected.get(key);
            if(!c||c.name!==old.name||c.phone!==old.phone||c.email!==old.email||c.character!==old.character)selected.delete(key);
          }
        }
        roster=next;render();
      }else if(tab==='joined'){
        const live=online();
        root.querySelectorAll('[data-player]').forEach(row=>{
          const value=live.has(row.dataset.player)?'Here now':'Away';
          if(row.textContent!==value)row.textContent=value;
        });
      }else if(tab==='potential')refreshFaces();
    }
    function render(){
      refreshFaces=null;
      const joined=tab==='joined',potential=tab==='potential',live=online();
      root.innerHTML='<div class="directory-tabs" role="group" aria-label="Directory"></div>'+
        (contacts?'<div class="directory-search"><input type="search" placeholder="Find someone" aria-label="Find someone" autocomplete="off"></div>':'')+
        '<div class="directory-award" role="status" hidden></div>'+
        '<div class="directory-extra"></div><div class="directory-list"></div>'+
        '<div class="directory-hint" role="status"></div><div class="directory-tools"></div>';
      modal.scrollTop=0;
      const tabs=root.querySelector('.directory-tabs'),hint=root.querySelector('.directory-hint'),
        list=root.querySelector('.directory-list'),award=root.querySelector('.directory-award');
      const shelves=contacts?[['joined','Humans'],['potential','Potential Humans'],['game','NPCs']]:
        [['joined','Players'],['game','Characters']];
      for(const [k,label] of shelves){
        const b=button(tabs,label,()=>{if(k!==tab){tab=k;query='';render();}});
        b.dataset.shelf=k;b.setAttribute('aria-pressed',String(k===tab));
      }
      const toolsRow=root.querySelector('.directory-tools');
      links([!FarmLife.visiting&&['Invite',()=>FarmInvites.picker(),'invite'],...tools],toolsRow);
      if(joined&&conversations)return conversations(list,hint,roster);
      const rows=joined?roster.map(k=>({
        name:FarmLife.names[k],key:k,choice:'player-'+k,face:FarmPage.portrait(k),
        detail:live.has(k)?'Here now':'Away',
        action:()=>people().includes(k)?FarmTogether.contact(k):sync()
      })):contacts?groups[tab]:cards;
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
      let batch,send,search;
      if(contacts){
        search=root.querySelector('input');
        search.value=query;
        search.oninput=()=>{query=search.value;arrange();};
        button(search.parentNode,'+ Add',()=>FarmContactImport.open(()=>FarmCards.book('potential')),'import');
        batch=document.createElement('div');
        batch.className='directory-batch';
        const notice=document.createElement('small');
        notice.textContent='Allow these people to sign in with their saved email or mobile number.';
        batch.append(notice);root.append(batch);
        send=button(batch,'',()=>{
          const count=selected.size;
          sync(true);
          if(count!==selected.size)return toast('Contacts changed. Check your selection.');
          if(count)FarmInvites.contacts([...selected.values()],()=>FarmCards.book('potential'));
        },'send-invites');
        button(batch,'Cancel',()=>{
          selected.clear();
          for(const row of records)row.update();
          toolbar();
        },'cancel-invites');
      }
      // Selection belongs to the directory, independent of filtering and
      // scrolling. Neither tapping a name nor opening the import tool sends.
      function toolbar(){
        if(!contacts)return;
        toolsRow.hidden=!!selected.size;batch.hidden=!selected.size;
        send.textContent='Allow sign-in ('+selected.size+')';
      }
      const records=rows.map(row=>{
        const id=tab+':'+row.key;
        const li=document.createElement('div');li.className='directory-row';
        const entry=button(li,'',row.direct?row.action:potential?()=>{
          if(!selected.has(row.key)&&selected.size>=24)return toast('Invite up to 24 at a time.');
          if(selected.has(row.key))selected.delete(row.key);else selected.set(row.key,row.contact);
          update();toolbar();
        }:row.action,row.choice);
        entry.className='directory-entry';
        const picture=document.createElement('span');picture.className='directory-face';
        if(row.face)picture.innerHTML=row.face;
        else picture.textContent=row.name.slice(0,1).toUpperCase();
        const body=document.createElement('span'),sub=document.createElement('small');
        body.textContent=row.name;sub.textContent=row.detail||'Game character';
        if(joined)sub.dataset.player=row.key;
        body.append(sub);entry.append(picture,body);
        if(row.direct){
          const invite=button(li,'Invite',row.invite,'invite-known-'+row.key);
          invite.className='directory-view';invite.setAttribute('aria-label','Invite '+row.name);
          return {entry,li,id,name:row.name,update(){}};
        }
        if(potential){
          let picker,shown;
          function portrait(lookup){
            const {face,choose}=lookup(row.contact);
            if(shown!==face){
              if(face)picture.innerHTML=face;
              else picture.textContent=row.name.slice(0,1).toUpperCase();
              shown=face;
            }
            if(!choose){picker?.remove();picker=null;return;}
            if(!picker){
              picker=button(li,'',choose,'portrait-'+row.key);
              picker.className='directory-view';
            }
            picker.onclick=choose;
            const label=face?'Face':'Link';
            if(picker.textContent!==label){
              picker.textContent=label;
              picker.setAttribute('aria-label',(face?'Change':'Link')+' portrait for '+row.name);
            }
          }
          if(row.contact.id.startsWith('import:')){
            const edit=button(li,'Edit',()=>FarmContactImport.edit(row.contact,()=>FarmCards.book('potential')),'edit-'+row.key);
            edit.className='directory-view';
            edit.setAttribute('aria-label','Edit '+row.name);
          }else if(row.action){
            const view=button(li,'View',row.action,'card-'+row.contact.character);
            view.className='directory-view';
            view.setAttribute('aria-label','View '+row.name+' in the game');
          }
          update();
          return {entry,li,id,name:row.name,contact:row.contact,update,portrait};
        }
        entry.setAttribute('aria-keyshortcuts','F');
        const star=button(li,'',()=>{toggle(entry);arrange();});
        star.className='directory-star';
        star.innerHTML='<i aria-hidden="true"></i>';
        function update(){
          if(potential){
            const checked=selected.has(row.key);
            li.toggleAttribute('data-selected',checked);
            entry.setAttribute('aria-pressed',String(checked));
            return;
          }
          const on=favourites.has(id);
          li.toggleAttribute('data-starred',on);
          star.setAttribute('aria-pressed',String(on));
          star.setAttribute('aria-label',(on?'Unstar ':'Star ')+row.name);
        }
        update();
        return {entry,li,id,name:row.name,update};
      });
      if(potential){
        refreshFaces=()=>{
          const lookup=groups.portraits();
          for(const row of records)row.portrait?.(lookup);
        };
        refreshFaces();
      }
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
        const q=query.trim().toLowerCase();
        const matchesQuery=r=>[r.name,r.contact?.phone,r.contact?.email].some(v=>v?.toLowerCase().includes(q));
        const matches=q?records.filter(matchesQuery):records;
        list.replaceChildren(...matches.map(r=>r.li));
        list.scrollTop=0;
        if(!matches.length&&q){
          // A friend can move from Potential Humans to Humans while the book
          // is open. Keep their name in the field when switching to a match.
          const other=shelves.find(([k])=>k!==tab&&(k==='joined'?
            roster.some(key=>matchesQuery({name:FarmLife.names[key]})):groups[k].some(matchesQuery)));
          hint.textContent='No matches in this tab.';
          if(other)button(hint,'Show matches in '+other[1],()=>{tab=other[0];render();},'matches');
          return;
        }
        if(!matches.length){
          hint.textContent=joined?'Invite a friend to play here.':potential?'Tap + Add to type a name or import contacts.':
            'To add someone, choose the Contact card and tap a character.';
        }else if(potential)hint.textContent=matches.some(r=>r.contact)?'Select names to send invites.':'Tap Invite to add an email or phone.';
        else if(contacts)hint.textContent='Hold a name to star it';
        else if(joined)hint.textContent=calls?'Tap a name to wave or leave a note.':'Choose a player to send a letter.';
        else hint.textContent=calls?'These calls don’t dial real numbers.':'These chats stay in your story.';
      }
      arrange();
      if(!potential)press(list,toggle,arrange,'.directory-entry');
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
      toolbar();
    }
    active={root,update:sync};render();
  }
  return {open,press,refresh};
})();
