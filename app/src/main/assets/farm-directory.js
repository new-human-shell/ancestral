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
  let active,reading;
  function contactResults(token,rows,status,more=false){
    if(!reading||reading.token!==token)return;
    const {root,profile,buffer,finish}=reading;
    if(!modal.open||!root.isConnected||FarmLife.visiting||profile!==FarmCards.bookKey()){
      reading=null;return;
    }
    if(Array.isArray(rows))for(const row of rows)if(row?.name)buffer.push(row);
    if(more)return;
    reading=null;
    finish(status==='ok'||status==='limited'?buffer:[],status);
  }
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
  function open(mode,cards,tools,extras=[],recent=[],prefer='',conversations,restore={}){
    const saved=mode==='saved',title=saved?'Saved contacts':titles[mode],calls=mode==='calls',contacts=mode==='cards'||saved;
    const native=window.AncestralNative;
    const canRead=mode==='cards'&&native?.inviteContacts;
    const canChoose=mode==='cards'&&navigator.contacts?.select;
    let phoneBook=restore.phoneBook||[],status=restore.status||'';
    let observed,access,assignments=[],request=0,chosen=!!(restore.tab||prefer);
    const profile=FarmCards.bookKey(),seat=FarmFamilyKeys.seat();
    const visible=node=>node.isConnected&&modal.open&&!FarmLife.visiting&&!window.FarmNameless?.active&&
      !!profile&&FarmFamilyKeys.authorized()&&seat===FarmFamilyKeys.seat()&&profile===FarmCards.bookKey();
    // Keep sign-in addresses in this view only. No contact data goes to the
    // game roster, story saves, stars, Calls, Messages or a different player.
    async function reload(){
      if(mode!=='cards'||!visible(root))return;
      const id=++request;
      access=FarmInvites.listAccess().then(info=>info.assignments).catch(()=>[]);
      const rows=await access;
      if(id!==request)return;
      access=null;
      if(!visible(root)||!Array.isArray(rows))return;
      if(!assignments.length&&!rows.length)return;
      assignments=rows;
      redraw();
    }
    function redraw(){
      const top=root.querySelector('.directory-list')?.scrollTop||0;
      const search=root.querySelector('input');
      const typing=document.activeElement===search,at=search?.selectionStart;
      sync(true);
      if(typing){
        const next=root.querySelector('input');
        next.focus({preventScroll:true});next.setSelectionRange(at,at);
      }
      root.querySelector('.directory-list').scrollTop=top;
    }
    function goBack(){
      const top=root.querySelector('.directory-list')?.scrollTop||0;
      const current=tab,term=query;
      return ()=>{
        if(contacts&&profile!==FarmCards.bookKey())return closeModal();
        open(mode,cards,tools,extras,recent,current,conversations,{tab:current,query:term,top,phoneBook,status});
      };
    }
    function readContacts(explicit=false){
      if(!visible(root))return;
      const token=uid();
      reading={root,token,profile,buffer:[],finish:(rows,result)=>{
        if(result==='cancel')return;
        status=result;phoneBook=rows;
        redraw();
      }};
      try{
        if(canRead)native.inviteContacts(token,'name','',explicit?'allowRoster':'roster');
        else if(explicit&&canChoose){
          navigator.contacts.select(['name','tel','email'],{multiple:true}).then(rows=>contactResults(token,
            rows.map(c=>({name:c.name?.[0],phone:c.tel?.[0],email:c.email?.[0]})),'ok'))
            .catch(e=>contactResults(token,[],e.name==='AbortError'?'cancel':'denied'));
        }else reading=null;
      }catch{contactResults(token,[],'error');}
    }
    const localKey=profile+'.private-directory';
    // Remember the badge and the player's own favourites, never use either
    // of them to decide who has joined or who can receive a real message.
    let local={};
    if(profile)try{local=JSON.parse(localStorage.getItem(localKey))||{};}catch{}
    const setOf=value=>new Set(Array.isArray(value)?value:[]);
    const celebrated=setOf(local.celebrated);
    let favourites=setOf(local.favourites);
    function save(){
      if(!profile||profile!==FarmCards.bookKey())return;
      try{localStorage.setItem(localKey,JSON.stringify({celebrated:[...celebrated],favourites:[...favourites]}));}
      catch{toast('The phone could not save your stars.');}
    }
    let snapshot;
    const present=()=>snapshot&&!FarmTogether.familyActive()?snapshot:people();
    let roster=people(),groups=contacts?cards(roster,phoneBook):null;
    const showPlayers=roster.length||conversations&&FarmTogether.active();
    let tab=restore.tab||groups?.target||prefer||(showPlayers?'joined':contacts&&(groups.potential.length||!groups.game.length)?'potential':'game');
    const selected=new Map();
    let query=restore.query||'',refreshFaces;
    showModal(title,'life-'+mode,'<section class="directory"></section>',()=>{});
    const root=modal.querySelector('.directory');
    const remember=FarmNavigation.trail(root);
    function switchTab(next,term=''){
      chosen=true;
      if(tab===next)return;
      const prev=tab,search=query,top=root.querySelector('.directory-list').scrollTop;
      remember(()=>{
        tab=prev;query=search;render();
        root.querySelector('.directory-list').scrollTop=top;
      });
      tab=next;query=term;render();
    }
    function finishEdit(){
      if(!FarmNavigation.returnTo(root))FarmCards.savedContacts();
    }
    function imported(rows){
      const restored=FarmNavigation.returnTo(root);
      if(!restored||!saved&&rows?.length)FarmCards.savedContacts();
    }
    root.closest('form').addEventListener('farm-resume',()=>{
      active={root,update:sync,reload};
      if(visible(root))try{
        favourites=setOf(JSON.parse(localStorage.getItem(localKey))?.favourites);
      }catch{}
      if(contacts){redraw();reload();}
      else if(calls)redraw();
      else sync();
    });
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
    function address(field,value){
      // Prefer breaking at the domain on narrow screens without inserting
      // spaces or invisible characters into the selected address.
      const at=value.indexOf('@');
      if(at<0)field.textContent=value;
      else field.append(value.slice(0,at),document.createElement('wbr'),value.slice(at));
    }
    function details(row,picture,id){
      if(!visible(root))return;
      const back=goBack();
      const page=FarmPage.show(row.name,'<header class="contact-heading"></header><div class="directory-details"></div>',[
        !saved&&row.action&&['Play together',row.action,'contact-play'],
        saved&&row.contact.id.startsWith('import:')&&['Edit contact',()=>FarmContactImport.edit(row.contact,finishEdit),'edit-saved'],
        saved&&(row.contact.phone||row.contact.email)&&['Allow sign-in',()=>FarmInvites.contacts([row.contact],back),'allow-saved'],
        row.edit&&['Edit contact',()=>row.edit(()=>FarmNavigation.returnTo(page)||back()),'contact-edit']
      ],'cards');
      const header=page.querySelector('.contact-heading');
      header.append(picture.cloneNode(true));
      const favorite=button(header,'',()=>{
        if(!visible(page))return;
        if(favourites.has(id))favourites.delete(id);else favourites.add(id);
        save();paint();
      },'contact-star');
      function paint(){
        const on=favourites.has(id);
        favorite.setAttribute('aria-pressed',String(on));
        favorite.textContent=on?'★ Favorite':'☆ Favorite';
      }
      paint();
      const box=page.querySelector('.directory-details');
      const edit=page.querySelector('[data-choice=contact-edit]');
      if(edit)edit.hidden=!row.assigned;
      function draw(contact){
        box.replaceChildren();
        const role=row.role||((contact?.character&&present().includes(contact.character))?contact.character:'');
        const person={name:row.name,id:contact?.id||row.key,role,
          phone:contact?.phone||'',email:contact?.email||'',photo:contact?.photo||picture.querySelector('img')?.src||''};
        for(const [key,label,action] of [['phone','Mobile','SMS'],['email','Email','Write']]){
          if(!contact?.[key])continue;
          const item=document.createElement('div'),field=document.createElement('span'),title=document.createElement('small');
          title.textContent=label;
          address(field,contact[key]);item.append(title,field);box.append(item);
          button(item,action,()=>{
            if(visible(page))(key==='phone'?FarmSMS:FarmEmail).open(person);
          },'contact-'+key);
        }
        if(role||person.phone||person.email)button(box,'What?',()=>{if(visible(page))FarmWhat.open(person);},'contact-what');
        else box.textContent='No phone number or email saved.';
      }
      if(saved){
        draw(row.contact);
        page.closest('form').addEventListener('farm-resume',()=>{if(!visible(page))closeModal();});
        return;
      }
      // A tap may beat the first directory response. Share that request
      // rather than opening the multiplayer menu or showing a stale number.
      let revision=0;
      async function refreshCard(waiting){
        const id=++revision;
        box.textContent='Checking contact…';
        let contact;
        try{
          const rows=await (waiting||FarmInvites.listAccess().then(info=>info.assignments));
          contact=rows.find(c=>c.role===row.role);
        }catch{if(id===revision&&visible(page))box.textContent='Couldn’t load contact details.';return;}
        if(id!==revision||!visible(page))return;
        if(edit)edit.hidden=!contact;
        if(contact)draw(contact);
        else if(row.assigned)FarmNavigation.pop()||back();
        else draw(row.contact);
      }
      if(access)refreshCard(access);
      else draw(row.contact);
      page.closest('form').addEventListener('farm-resume',()=>refreshCard());
    }
    function sync(recheck=false){
      if(contacts&&profile!==FarmCards.bookKey()){if(root.isConnected)closeModal();return;}
      const next=present();
      if(recheck||String(next)!==String(roster)){
        if(!saved&&!selected.size&&!query&&next.some(k=>!roster.includes(k)))tab='joined';
        else if(!next.length&&roster.length&&tab==='joined'&&!conversations)tab='game';
        if(contacts){
          groups=cards(next,phoneBook,assignments);
          if(!chosen&&!saved&&!next.length&&!query&&!selected.size&&groups.potential.length)tab='potential';
          const eligible=new Map(groups.potential.filter(p=>!p.assigned).map(p=>[p.key,p.contact]));
          for(const key of selected.keys()){
            const c=eligible.get(key),old=selected.get(key);
            if(!c||c.name!==old.name||c.phone!==old.phone||c.email!==old.email||c.character!==old.character)selected.delete(key);
          }
        }
        roster=next;render();
      }else if(tab==='joined'||mode==='cards'&&query.trim()){
        const live=online();
        root.querySelectorAll('[data-player]').forEach(row=>{
          const value=live.has(row.dataset.player)?'Here now':'Away';
          if(row.textContent!==value)row.textContent=value;
        });
      }else if(tab==='potential')refreshFaces?.();
    }
    function render(){
      observed?.disconnect();observed=null;refreshFaces=null;
      const joined=tab==='joined',potential=tab==='potential',live=online();
      root.innerHTML='<div class="directory-tabs" role="group" aria-label="Directory"></div>'+
        (contacts?'<div class="directory-search"><input type="search" placeholder="Search" aria-label="Find someone" autocomplete="off"></div>':'')+
        '<div class="directory-award" role="status" hidden></div>'+
        '<div class="directory-extra"></div><div class="directory-list"></div>'+
        '<div class="directory-hint" role="status"></div><div class="directory-tools"></div>';
      modal.scrollTop=0;
      const tabs=root.querySelector('.directory-tabs'),hint=root.querySelector('.directory-hint'),
        list=root.querySelector('.directory-list'),award=root.querySelector('.directory-award');
      const shelves=contacts?[['joined','Humans'],['potential','Potential Humans'],['game','NPCs']]:
        [['joined','Players'],['game','Characters']];
      if(saved)tabs.hidden=true;
      for(const [k,label] of saved?[]:shelves){
        const b=button(tabs,label,()=>{
          switchTab(k);
          if(k==='potential'&&canRead&&status==='permission')readContacts(true);
        });
        b.dataset.shelf=k;b.setAttribute('aria-pressed',String(k===tab));
      }
      const toolsRow=root.querySelector('.directory-tools');
      const gameOnly=contacts&&tab==='game';
      links(gameOnly?[!FarmLife.visiting&&!window.FarmNameless?.active&&
        ['Add contact',()=>FarmContactImport.edit(null,imported,query),'new-contact'],
        !FarmLife.visiting&&!window.FarmNameless?.active&&
        ['Add and invite',()=>FarmContactImport.edit(null,finishEdit,query,true),'add-contact'],...tools.filter(t=>t[2]==='phone')]:
        [!FarmLife.visiting&&['Invite',()=>FarmInvites.picker('',goBack()),'invite'],...tools],toolsRow);
      if(!saved&&contacts&&potential&&(canChoose&&!canRead||['permission','denied','error','limited'].includes(status))){
        const label=canRead?(status==='limited'?'Update contacts':status==='denied'?'Enable contacts':'Allow contacts'):'Choose contacts';
        button(root.querySelector('.directory-extra'),label,()=>readContacts(true),'match-contacts');
      }
      if(joined&&conversations)return conversations(list,hint,roster);
      const shelfRows=shelf=>shelf==='joined'?roster.map(k=>({
        ...groups?.players?.get(k),name:FarmLife.names[k],key:k,choice:'player-'+k,face:FarmPage.portrait(k),
        detail:live.has(k)?'Here now':'Away',
        action:()=>present().includes(k)?FarmTogether.contact(k):sync()
      })):contacts?groups[shelf]:cards;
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
        search.oninput=()=>{
          const change=!!query.trim()!==!!search.value.trim();
          query=search.value;
          if(change&&gameOnly)redraw();else arrange();
        };
        if(!saved&&!FarmLife.visiting&&!window.FarmNameless?.active){
          button(search.parentNode,'Saved',()=>FarmCards.savedContacts(),'saved-list');
          button(search.parentNode,'Import',()=>FarmContactImport.open(imported),'import');
        }
      }
      if(contacts&&(!gameOnly||query.trim())){
        if(saved){
          button(search.parentNode,'+ Add',()=>FarmContactImport.edit(null,finishEdit,query),'add-contact');
          button(search.parentNode,'Import',()=>FarmContactImport.open(finishEdit),'import');
        }
        batch=document.createElement('div');
        batch.className='directory-batch';
        const notice=document.createElement('small');
        notice.textContent='Allow these people to sign in with their saved email or mobile number.';
        batch.append(notice);root.append(batch);
        button(batch,'Cancel',()=>{
          selected.clear();
          for(const row of records)row.update();
          toolbar();
        },'cancel-invites');
        send=button(batch,'',()=>{
          const count=selected.size;
          sync(true);
          if(count!==selected.size)return toast('Contacts changed. Check your selection.');
          if(count)FarmInvites.contacts([...selected.values()],goBack());
        },'send-invites');
      }
      // Selection belongs to the directory, independent of filtering and
      // scrolling. Neither tapping a name nor opening the import tool sends.
      function toolbar(){
        if(!batch)return;
        toolsRow.hidden=!!selected.size;batch.hidden=!selected.size;
        send.textContent='Allow sign-in ('+selected.size+')';
      }
      const later=new WeakMap();
      if(window.IntersectionObserver)observed=new IntersectionObserver(items=>{
        for(const item of items)if(item.isIntersecting){
          observed?.unobserve(item.target);
          later.get(item.target)?.();
        }
      },{root:list,rootMargin:'160px 0px'});
      function record(row,shelf){
        const joined=shelf==='joined',potential=shelf==='potential';
        const id=shelf+':'+row.key;
        const li=document.createElement('div');li.className='directory-row';
        const showCard=saved||row.assigned||joined&&contacts;
        const entry=button(li,'',showCard?()=>details(row,picture,id):potential?()=>{
          if(!saved&&!row.contact.email&&!row.contact.phone)return row.invite(goBack());
          if(!selected.has(row.key)&&selected.size>=24)return toast('Invite up to 24 at a time.');
          if(selected.has(row.key))selected.delete(row.key);else selected.set(row.key,row.contact);
          update();toolbar();
        }:row.action,row.choice);
        entry.className='directory-entry';
        entry.setAttribute('aria-keyshortcuts','F');
        li.toggleAttribute('data-starred',favourites.has(id));
        const picture=document.createElement('span');picture.className='directory-face';
        if(row.thumbnail){
          const paint=()=>{if(picture.isConnected)picture.innerHTML=row.thumbnail();};
          if(observed){later.set(picture,paint);observed.observe(picture);}else picture.innerHTML=row.thumbnail();
        }else if(row.face)picture.innerHTML=row.face;
        else picture.textContent=row.name.slice(0,1).toUpperCase();
        const body=document.createElement('span');
        body.textContent=row.name;
        if(mode==='cards'){
          const label=document.createElement('small');
          label.className='directory-source';
          label.textContent=shelves.find(([key])=>key===shelf)[1];
          body.append(label);
        }
        const destinations=[row.contact?.phone,row.contact?.email].filter(Boolean);
        for(const value of destinations){
          const line=document.createElement('small');
          line.className='directory-address';address(line,value);body.append(line);
        }
        if(!destinations.length||potential&&!saved||joined&&!row.assigned&&row.contact){
          const sub=document.createElement('small');
          sub.textContent=row.assigned?(destinations.length?'Can sign in':'Add email or mobile'):
            joined&&row.contact?'On this device':row.detail||'Game character';
          if(joined&&!row.contact)sub.dataset.player=row.key;
          body.append(sub);
        }
        entry.append(picture,body);
        if(potential&&row.assigned){
          if(row.edit)button(li,'Edit',()=>row.edit(goBack()),'edit-known-'+row.key).className='directory-view';
          return {entry,li,id,name:row.name,aliases:row.aliases,contact:row.contact,update};
        }
        if(potential&&!saved){
          const invite=button(li,'Invite',()=>row.invite(goBack()),'invite-known-'+row.key);
          invite.className='directory-view';invite.setAttribute('aria-label','Invite '+row.name);
          update();
          return {entry,li,id,name:row.name,aliases:row.aliases,contact:row.contact,update};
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
            const edit=button(li,'Edit',()=>FarmContactImport.edit(row.contact,finishEdit),'edit-'+row.key);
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
        const star=button(li,'',()=>{toggle(entry);arrange();});
        star.className='directory-star';
        star.innerHTML='<i aria-hidden="true"></i>';
        function update(){
          const on=favourites.has(id);
          li.toggleAttribute('data-starred',on);
          if(potential){
            if(saved||row.assigned)return;
            const checked=selected.has(row.key);
            li.toggleAttribute('data-selected',checked);
            entry.setAttribute('aria-pressed',String(checked));
            return;
          }
          star.setAttribute('aria-pressed',String(on));
          star.setAttribute('aria-label',(on?'Unstar ':'Star ')+row.name);
        }
        update();
        return {entry,li,id,name:row.name,aliases:row.aliases,contact:row.contact,update};
      }
      const records=shelfRows(tab).map(row=>record(row,tab));
      let allLoaded=false;
      if(potential&&saved){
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
        const q=query.trim().toLowerCase();
        if(q&&mode==='cards'&&!allLoaded){
          for(const [key] of shelves)if(key!==tab)for(const row of shelfRows(key))records.push(record(row,key));
          allLoaded=true;
        }
        records.sort((a,b)=>Number(favourites.has(b.id))-Number(favourites.has(a.id))||collator.compare(a.name,b.name));
        const term=FarmInvites.matchName(q);
        const matchesQuery=r=>[r.name,...(r.aliases||[]),r.contact?.phone,r.contact?.email].some(v=>
          v&&(v.toLowerCase().includes(q)||term&&FarmInvites.matchName(v).includes(term)));
        const matches=q?records.filter(matchesQuery):records.filter(r=>r.id.startsWith(tab+':'));
        if(mode==='cards')for(const row of matches)row.li.querySelector('.directory-source').hidden=!q;
        list.replaceChildren(...matches.map(r=>r.li));
        list.scrollTop=0;
        if(q){
          hint.textContent=matches.length?'':'No matches.';
          if(mode==='cards'&&matches.length&&!matches.some(r=>r.id.startsWith(tab+':'))){
            const [key,label]=shelves.find(([k])=>matches[0].id.startsWith(k+':'));
            button(hint,'Go to '+label,()=>switchTab(key,query),'matches');
          }
          return;
        }
        if(!matches.length){
          hint.textContent=joined?'Invite a friend to play here.':saved?'Tap + Add to save a contact.':
            potential?(status==='denied'?'Contacts are off. Allow them in your device settings.':
            !status&&!canRead&&!canChoose?'This browser cannot read phone contacts. Use the mobile app.':
            status==='ok'||status==='limited'?'No unjoined characters match your contacts.':'Match characters to names in your phone contacts.'):'No other characters.';
        }else if(saved)hint.textContent='Hold a name to favorite it.';
        else if(potential)hint.textContent=matches.some(r=>r.entry.hasAttribute('aria-pressed'))?'Select names to allow sign-in.':'';
        else if(contacts)hint.textContent='';
        else if(joined)hint.textContent=calls?'Tap a name to wave or leave a note.':'Choose a player to send a letter.';
        else hint.textContent=calls?'These calls don’t dial real numbers.':'These chats stay in your story.';
      }
      arrange();
      press(list,toggle,arrange,'.directory-entry');
      const history=!joined&&calls&&(typeof recent==='function'?recent():recent);
      if(history?.length){
        const log=document.createElement('div');
        log.className='directory-recent';
        log.textContent='Recent game calls';
        for(const x of history){
          const item=document.createElement('small');
          item.textContent=x.name+' · '+x.label;log.append(item);
        }
        hint.after(log);
      }
      toolbar();
    }
    active={root,update:sync,reload};render();
    reload();
    if(restore.top)root.querySelector('.directory-list').scrollTop=restore.top;
    if(canRead&&FarmFamilyKeys.seat()===FarmLife.role)readContacts();
    // A trusted organizer may be playing solo. Ask for the accepted seats
    // without starting a multiplayer session or transmitting any contacts.
    if(mode==='cards'&&!FarmLife.visiting&&!FarmTogether.familyActive()&&navigator.onLine){
      const key=FarmLife.keyFor(FarmLife.profile);
      FarmJoin.identity('family-me').then(info=>{
        if(!root.isConnected||!modal.open||FarmLife.visiting||key!==FarmLife.keyFor(FarmLife.profile)||
            FarmTogether.familyActive()||info.as!==FarmLife.role||!Array.isArray(info.roster))return;
        FarmJoin.portraits(info.profiles);
        snapshot=info.roster.filter(k=>k!==info.as&&Object.hasOwn(FarmLife.names,k))
          .sort((a,b)=>collator.compare(FarmLife.names[a],FarmLife.names[b]));
        if(String(snapshot)!==String(roster))redraw();
      }).catch(()=>{}); // The local cast remains available offline.
    }

  }
  return {open,press,refresh,contactResults,reload:()=>active?.reload()};
})();
