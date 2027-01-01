// Exchanging a card is story progress. The link to a real address book is
// local to this installation and deliberately outside every save/visit.
'use strict';
window.FarmCards=(()=>{
  const {show,text,fine,get,set}=FarmPage;
  const cardNames={jeff:'Jeff Hirst',rick:'Richard Klima',vicky:'Vicky Klima',eric:'Eric Marland',
    leda:'Leda Cosmides',john:'John Tooby'};
  const leave=['Step away',()=>closeModal(),'leave'];
  // A role can be reassigned. Bind the phone book to the stable account, not
  // its rotating device fingerprint, and isolate visits to other story roles.
  function bookKey(){
    const profile=FarmLife.profile;
    if(!profile||FarmLife.visiting||window.FarmNameless?.active||!window.FarmFamilyKeys?.authorized())return '';
    const active=FarmTogether.familyCacheId(),view=localStorage.getItem('ancestral.family-view.v1')||'';
    const session=FarmJoin.current(),seat=FarmFamilyKeys.seat();
    if(active&&active!==view)return '';
    const match=/^family\.[a-f0-9]{32}\.([a-z0-9]+)\.(jason|legacy-mei|legacy-ramya|[a-f0-9]{32})\.[a-f0-9]{64}$/.exec(view);
    if(session&&match&&session.role!==match[1])return '';
    const role=active&&match?match[1]:seat;
    const account=match&&match[1]===role?match[2]:
      role==='jason'||/^[a-f0-9]{32}$/.test(role)?role:
      !session&&['mei','ramya'].includes(role)?'legacy-'+role:'';
    if(!account)return '';
    const key=FarmLife.keyFor(profile);
    // Keep the owner's existing slot. The same non-owner account can appear
    // as either a signed-in profile or its joined character on this phone.
    if(account==='jason'&&role==='jason'&&FarmLife.role==='jason')return key;
    if(profile.invited&&profile.id==='account:'+account||FarmLife.role===role&&account!=='jason')
      return FarmLife.keyFor({id:'account:'+account,invited:true});
    return key+'.account.'+account;
  }
  const ownsHousehold=()=>!!FarmLife.profile&&!FarmLife.profile.invited&&Homestead.owner()===FarmLife.role&&
    bookKey()===FarmLife.keyFor(FarmLife.profile);
  const privateKey=()=>bookKey()+'.private-cards';
  // A few original characters carry scene IDs. A card collected in the
  // first release must still open after the same visitor changes rooms.
  const aliases=new Map([
    ['local:past:left-brace','kara'],['local:past:grad','sangin'],
    ['local:past:first-mei','mei'],['local:past:before-mei','mei']
  ]);
  const canonical=k=>aliases.get(k)||k;
  function list(includeFamiliar=false){
    const entries=get('exchanges'),rows=new Map();
    if(Array.isArray(entries))for(const row of entries){
      if(!row||typeof row.key!=='string'||typeof row.name!=='string')continue;
      const key=canonical(row.key);
      if(!rows.has(key))rows.set(key,{...row,key,name:key==='kite'?FarmPeople.profile(key).first:FarmCoffee.contactName(key)||row.name});
    }
    if(includeFamiliar)for(const row of FarmReconnections.met())if(!rows.has(row.key))rows.set(row.key,row);
    return [...rows.values()];
  }
  function links(){
    if(!bookKey())return new Map();
    try{return new Map(JSON.parse(localStorage.getItem(privateKey())||'[]').map(([k,v])=>[canonical(k),{...v,phone:FarmPhoneNumbers.normalize(v.phone)}]));}
    catch{return new Map();}
  }
  function write(data){
    if(!bookKey())return false;
    try{localStorage.setItem(privateKey(),JSON.stringify([...data]));return true;}
    catch{toast('Couldn’t save the link. Check device storage.');return false;}
  }
  const allowedPhoto=s=>typeof s==='string'&&s.length<240000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
  async function miniature(src){
    if(!allowedPhoto(src))return '';
    const img=new Image();img.src=src;await img.decode();
    const c=document.createElement('canvas');c.width=c.height=56;
    const d=c.getContext('2d'),n=Math.min(img.width,img.height);
    d.drawImage(img,(img.width-n)/2,(img.height-n)/2,n,n,0,0,56,56);
    const data=d.getImageData(0,0,56,56);
    for(let i=0;i<data.data.length;i+=4){
      for(let j=0;j<3;j++)data.data[i+j]=Math.round(data.data[i+j]/24)*24;
    }
    d.putImageData(data,0,0);return c.toDataURL();
  }
  function keyOf(p){
    // Stable cast keys bridge multiple scenes. An unrelated relative who
    // happens to share a first name must never inherit a character's number.
    const id=String(p.id||'');
    const exact=window.FarmCast?.forScene(id);
    if(exact)return exact;
    const raw=p.cardKey||p.cepKey||p.ivKey||p.stationRow;
    if(raw)return raw==='sakura'?'bagel':String(raw);
    if(/^story:/.test(id))return id.slice(6);
    if(/^flat:[a-z]+$/.test(id)&&p.flatPort===id.slice(5))return p.flatPort==='sakura'?'bagel':p.flatPort;
    const first=p.name?.toLowerCase().split(' ')[0];
    if(first&&/^(past:|noon:|loop:|tram:|bindery:|row:|[a-z]+-)/.test(id)&&
      (id.split(/[:_-]/).includes(first)||first==='bagel'&&id.includes('sakura')))return first;
    return canonical('local:'+id);
  }
  function details(c){
    const rec=links().get(c.key);
    if(rec)return rec;
    const person=ownsHousehold()&&state.members.find(p=>'local:'+p.id===c.key);
    return person?{name:person.name,phone:person.phone,email:person.email}:{name:cardNames[c.key]||c.name};
  }
  // Match a saved game card to an explicit character ID, never by a shared
  // phone number or by guessing from a first name.
  function character(key){
    if(!key.startsWith('local:'))return canonical(key);
    const id=key.slice(6);
    if(id.startsWith('history:'))return id;
    if(Homestead.owner()===FarmLife.role){
      const member=state.members.find(p=>p.id===id);
      if(member)return FarmDay.role(member)||key;
    }
    return canonical(key);
  }
  function privateContacts(){
    if(FarmLife.visiting)return [];
    return [...links()].filter(([,v])=>v.phone||v.email).map(([key,v])=>({
      id:'card:'+key,name:v.name,phone:v.phone||'',email:v.email||'',character:character(key),
      ...(allowedPhoto(v.photo)?{photo:v.photo}:{})
    }));
  }
  function face(c,rec={}){
    if(window.FarmLondonVisitors?.owns(c))return FarmLondonVisitors.face();
    const current=c.key==='kite'&&FarmDogs.day()>=20260101?FarmPeople.appearance('kite'):
      FarmFamilyHistory.refreshLook(c.name,c.appearance);
    const src=rec.photo||(current!==c.appearance?AvatarMaker.image(current,'portrait'):c.face||(c.appearance?AvatarMaker.image(c.appearance,'portrait'):''));
    if(allowedPhoto(src))return '<img class="calling-face" alt="" src="'+src+'">';
    return '<b class="calling-face">'+esc(c.name.slice(0,1))+'</b>';
  }
  // Older exchanges kept just the portrait. Never use a private contact's
  // linked photo or phone number to fill in a game invitation.
  function identities(){
    return list(true).filter(c=>!window.FarmLondonVisitors?.owns(c)).map(c=>{
      const person={id:c.key,name:c.name,sex:c.sex};
      if(c.appearance)person.appearance=AvatarMaker.normalize(FarmFamilyHistory.refreshLook(c.name,c.appearance));
      else if(allowedPhoto(c.face))person.cardPicture=c.face;
      return person;
    });
  }
  function exchange(p,area,t){
    if(FarmLife.visiting||!p?.name||p.pet)return;
    if(p.cabRank)return FarmLondonVisitors.exchange(p.cabRank);
    const key=keyOf(p),known=list().find(x=>x.key===key||x.key==='local:'+p.id);
    if(known)return card(known);
    const name=p.counterName||p.counterRole||key==='daniel-sneezer'?p.name:p.name.split(' ')[0];
    const campus=p.cardKey&&window.FarmCampusNorthArt?.portrait?.(p.cardKey);
    const picture=key==='kite'?FarmPortraits.image('kite'):campus?campus.toDataURL():
      p.appearance?AvatarMaker.image(p.appearance,'portrait'):'';
    const row={key,name,face:allowedPhoto(picture)?picture:'',place:key==='kite'?'Friendbook':FarmGame.inspect().place,year:t.year,date:FarmPocket.date()};
    if(p.sex||p.appearance?.sex)row.sex=p.sex||p.appearance.sex;
    if(p.appearance)row.appearance=AvatarMaker.normalize(p.appearance);
    if(['friend','student','baby'].includes(key)||p.age<4)return show(name,text('A wave will do.'),[leave],'cards');
    show(name,'<div class="calling">'+face(row)+text('Save '+name+' for calls and messages in the game?')+'</div>',[
      ['Add to Contacts',()=>{
        if(FarmLife.merge({exchanges:[row,...list()]}))card(row);
      },'exchange'],['Not now',closeModal,'leave']
    ],'cards');
  }
  function kite(){
    if(FarmLife.role!=='jason'||FarmLife.visiting||FarmPocket.date()<'2022-03-16')return;
    exchange({id:'story:kite',name:FarmPeople.profile('kite').first,age:FarmPeople.age('kite',FarmDay.time())},null,FarmDay.time());
  }
  function card(c,gameOnly=false){
    if(window.FarmLondonVisitors?.owns(c))return FarmLondonVisitors.card();
    const actions=FarmPocket.contactActions(c);
    const person=!gameOnly&&FarmInvites.roster().find(item=>item.ids.has(character(c.key)));
    const name=cardNames[c.key]||c.name;
    const about=FarmPeople.card(c.key,FarmDay.time());
    const info=text(name===c.name?(c.cast?'Game character':'Saved in Contacts'):name)+fine([c.place,c.year].filter(Boolean).join(' · '))+
      (about?fine(about):'');
    const note=actions.length?'Calls and messages stay in the game.':'You can’t call or message '+c.name+' at this point in the story.';
    const root=show(c.name,'<div class="calling">'+face(c)+'<div>'+info+'</div></div>'+fine(note),[
      ...actions,['Contacts',()=>gameOnly&&FarmNavigation.pop()||book('game',c.key),'contacts'],
      person&&[links().has(c.key)||details(c).phone||details(c).email?'Edit contact':'Add contact info',()=>link(c),'link']
    ],'cards');
    root.classList.add('game-contact');
    // Use the phone’s own icons. Static images keep the gamepad controls.
    for(const [,,key] of actions){
      const icon=document.createElement('canvas');icon.width=icon.height=18;
      FarmDevices.appIcon(icon,key==='call'?'calls':'messages');
      const img=new Image();img.src=icon.toDataURL();img.alt='';
      root.querySelector('[data-choice='+key+']').prepend(img);
    }
  }
  // A portrait is a local display preference. Never turn a phone match into
  // a character assignment for invitations, messages or the joined roster.
  const portraitKey=()=>bookKey()+'.private-portraits';
  function portraitLinks(){
    if(!bookKey())return new Map();
    try{return new Map(JSON.parse(localStorage.getItem(portraitKey())||'[]'));}
    catch{return new Map();}
  }
  function savePortraits(data){
    if(!bookKey())return false;
    try{
      if(data.size)localStorage.setItem(portraitKey(),JSON.stringify([...data]));
      else localStorage.removeItem(portraitKey());
      return true;
    }catch{toast('Couldn’t save the portrait link. Check device storage.');return false;}
  }
  function portraits(contacts){
    const numbers=new Map(),choices=new Map(),manual=portraitLinks();
    const canonical=FarmPhoneNumbers.canonical;
    function assign(phone,id){
      const number=canonical(phone);
      if(!number)return;
      if(!numbers.has(number))numbers.set(number,id);
      else if(numbers.get(number)!==id)numbers.set(number,null);
    }
    // Use the original ID, never the display name, email or guessed role.
    for(const [id,entry] of links())assign(entry.phone,id);
    if(ownsHousehold()){
      for(const person of state.members){
        if(person.pet)continue;
        const id='local:'+person.id;
        assign(person.phone,id);
        choices.set(id,{name:person.name,group:'Family',image:()=>FarmKin.face(person)});
      }
    }
    for(const [id,name] of Object.entries(FarmLife.names)){
      if(id!==FarmLife.role)choices.set(id,{name,group:'Player',image:()=>FarmPage.portrait(id)});
    }
    for(const c of FarmKin.roster()){
      if(c.local||c.id==='solomon'||c.id.startsWith('dog:')||choices.has(c.id))continue;
      choices.set(c.id,{name:c.name,group:'Family',image:()=>FarmKin.face(FarmKin.identity(c))});
    }
    for(const c of list(true)){
      if(!choices.has(c.key))choices.set(c.key,{name:c.name,group:'Card',image:()=>face(c)});
    }
    // Remove pointers when the last copy of the number is deleted or edited.
    if(manual.size){
      const current=new Set(contacts.map(c=>canonical(c.phone)).filter(Boolean));
      const before=manual.size;
      for(const number of manual.keys())if(!current.has(number))manual.delete(number);
      if(before!==manual.size)savePortraits(manual);
    }
    return contact=>{
      if(allowedPhoto(contact.photo))return {face:'<img class="calling-face" alt="" src="'+contact.photo+'">'};
      const image=id=>choices.get(id)?.image();
      // An explicit card or household member keeps their own face even
      // when several people share a phone. Never infer a role for an import.
      const source=contact.id.startsWith('member:')?'local:'+contact.id.slice(7):
        contact.id.startsWith('card:')?contact.id.slice(5):'';
      const own=source&&image(source);
      if(own?.includes('<img'))return {face:own};
      const number=canonical(contact.phone);
      if(!number)return {};
      const found=numbers.get(number);
      const auto=found&&image(found);
      if(auto?.includes('<img'))return {face:auto};
      if(numbers.has(number)&&!found)return {};
      const selected=manual.get(number);
      return {face:image(selected),choose:()=>pickPortrait(number,choices,selected)};
    };
  }
  function pickPortrait(number,choices,selected){
    if(FarmLife.visiting)return;
    const owner=portraitKey(),back=savedContacts;
    const root=show('Link portrait',fine('Choose a character for '+number+'. Only this phone uses the link.')+
      '<div class="directory-portraits"><input type="search" aria-label="Find a character" placeholder="Find a character" autocomplete="off"><div></div></div>',[
        selected&&['Remove link',()=>saveLink(''),'portrait-remove'],['Back',()=>FarmNavigation.pop()||back(),'portrait-back']
      ],'cards');
    function saveLink(id){
      if(!root.isConnected||!modal.open||FarmLife.visiting||portraitKey()!==owner)return;
      const data=portraitLinks();
      if(id)data.set(number,id);else data.delete(number);
      if(savePortraits(data)&&!FarmNavigation.pop())back();
    }
    const field=root.querySelector('input'),results=root.querySelector('.directory-portraits div');
    const rows=[...choices].sort((a,b)=>a[1].name.localeCompare(b[1].name));
    function render(){
      const q=field.value.trim().toLowerCase();
      results.replaceChildren();results.scrollTop=0;
      const matches=rows.filter(([,c])=>c.name.toLowerCase().includes(q));
      let offset=0;
      function more(){
        for(const [id,c] of matches.slice(offset,offset+24)){
          const pic=c.image();
          if(!pic?.includes('<img'))continue;
          const b=document.createElement('button');
          b.type='button';b.className='life-option';b.dataset.portrait=id;
          b.innerHTML=pic;b.append(c.name);
          const group=document.createElement('small');group.textContent=c.group;b.append(group);
          b.setAttribute('aria-pressed',String(id===selected));
          b.onclick=()=>saveLink(id);results.append(b);
        }
        offset+=24;
        if(offset<matches.length){
          const next=document.createElement('button');
          next.type='button';next.textContent='More characters';next.className='life-option';
          next.onclick=()=>{next.remove();more();};results.append(next);
        }
      }
      more();
      if(!results.childElementCount)results.textContent='No matching characters.';
    }
    field.oninput=render;render();
  }
  // Email and SMS use the same Humans roster. Never search the device
  // phone book, send message data to the family service or cache grants.
  async function joinedEmails(){
    const emails=new Set();
    await forJoinedContacts(c=>{
      const email=FarmTrust.contact(c.email);
      if(email?.includes('@'))emails.add(email.toLowerCase());
    });
    return [...emails];
  }
  async function joinedPhones(){
    const names=new Map();
    await forJoinedContacts((c,role)=>{
      const phone=FarmPhoneNumbers.canonical(c.phone);
      if(!phone)return;
      // Shared numbers qualify, but don't guess which player wrote a text.
      names.set(phone,names.has(phone)?'':c.name||FarmLife.names[role]||'');
    });
    return [...names].map(([phone,name])=>({phone,name}));
  }
  async function forJoinedContacts(add){
    const session=()=>FarmJoin.current()?.key||localStorage.getItem('ancestral.family-device.v1');
    const book=bookKey(),seat=FarmFamilyKeys.seat(),key=session();
    if(!book||!seat||seat!==FarmLife.role||!key)return;
    async function read(op){
      if(!navigator.onLine)return;
      let timer;
      try{
        return await Promise.race([FarmJoin.identity(op),new Promise(done=>{timer=setTimeout(done,3000);})]);
      }catch{return null;}finally{clearTimeout(timer);}
    }
    const [access,solo]=await Promise.all([read('identity-list'),!FarmTogether.familyActive()&&read('family-me')]);
    if(book!==bookKey()||seat!==FarmFamilyKeys.seat()||seat!==FarmLife.role||key!==session())return;
    const snapshot=!FarmTogether.familyActive()&&solo?.as===seat&&Array.isArray(solo.roster);
    const roster=new Set(snapshot?solo.roster:FarmTogether.members());
    roster.delete(seat);
    const assigned=new Map(),cast=new Map();
    for(const row of Array.isArray(access?.assignments)?access.assignments:[]){
      if(roster.has(row?.role))assigned.set(row.role,row);
    }
    for(const role of roster){
      const row=assigned.get(role);
      const id=row?.castId||(snapshot?solo.profiles?.[role]?.castId:FarmJoin.castId(role));
      if(id)cast.set(id,role);
      if(row)add(row,role);
    }
    const links=FarmInvites.associations();
    for(const c of FarmContactImport.list()){
      const link=c.character?'character:'+c.character:'person:'+c.id;
      const role=roster.has(c.character)?c.character:cast.get(c.character)||links.get(link)?.role;
      // An edited or removed address in Contacts supersedes the older local copy.
      if(roster.has(role)&&!assigned.has(role))add(c,role);
    }
  }
  // Character IDs decide who has joined. Name matches only suggest a
  // destination and never change the player roster. No raw phonebook rows
  // become game people. Old private cards remain in Saved numbers.
  function classify(roster,focus,phoneBook=[],assignments=[]){
    const cast=FarmInvites.directoryRoster(),source=list(true),localCards=new Map();
    const known=new Map();
    for(const entry of cast)for(const id of entry.ids)known.set(id,entry);
    for(const c of source){
      const id=character(c.key);
      const found=known.get(id)||known.get(c.key);
      if(found)localCards.set(found,c);
      else if(!known.has(id)&&id!==FarmLife.role){
        const entry={id,name:c.name,aliases:[c.name],ids:new Set([id]),resolve:()=>({...c,id}),thumbnail:()=>face(c)};
        cast.push(entry);known.set(id,entry);localCards.set(entry,c);
      }
    }
    const joined=new Set(roster),already=FarmInvites.joinedLookup();
    for(const role of [...roster,FarmLife.role]){
      const key=FarmJoin.castId(role);
      if(key)joined.add(key);
    }
    // Invite and Contacts share the same grants. Resolve them by stable role,
    // cast ID or this player's explicit link. Never join by name or number.
    const links=FarmInvites.associations(),players=new Map(),pending=new Map();
    const byRole=new Map(assignments.map(a=>[a.role,a]));
    const local=new Map();
    for(const c of FarmContactImport.list()){
      if(!c.character)continue;
      const entry=known.get(c.character);
      if(entry)local.set(entry,c);
    }
    const linked=new Map();
    for(const entry of cast){
      const role=entry.role||links.get('character:'+entry.id)?.role;
      if(role)linked.set(role,entry);
    }
    for(const role of new Set([...roster,...byRole.keys()])){
      if(role===FarmLife.role)continue;
      const assigned=byRole.get(role);
      const entry=known.get(assigned?.castId||FarmJoin.castId(role))||linked.get(role);
      const name=FarmLife.names[role]||assigned?.name;
      const contact=assigned||local.get(entry);
      const person={contact,assigned,aliases:entry?.aliases,role,
        edit:role!=='jason'?goBack=>FarmInvites.select(entry?.role||'',
          entry?.resolve()||FarmJoin.actor(role)||{id:role,name},'',goBack,role):null};
      if(roster.includes(role)){
        players.set(role,person);
        if(entry)joined.add(entry.id);
      }else if(assigned){
        // The same records are visible before the first sign-in, including
        // people added on a different device with no local address-book row.
        const key=entry?.id||role;
        pending.set(key,{...person,key,name,thumbnail:entry?.thumbnail,choice:'potential-'+key});
      }
    }
    // Include joined players and the current player in disambiguation so a
    // relative's first name can't silently become an unrelated NPC's number.
    const exact=new Map(),other=new Map(),names=new Map();
    function claim(index,value,entry){
      const key=FarmInvites.matchName(value);
      if(key)index.set(key,index.has(key)&&index.get(key)!==entry?null:entry);
    }
    claim(exact,FarmLife.names[FarmLife.role],null);
    for(const entry of cast){
      claim(exact,entry.name,entry);
      for(const value of entry.aliases)claim(other,value,entry);
    }
    for(const c of phoneBook){
      const key=FarmInvites.matchName(c?.name);
      const entry=exact.has(key)?exact.get(key):other.get(key);
      // A namesake on the device cannot turn a fictional character into
      // an invitation target. The person can still be picked in Invite.
      if(!entry||!FarmInvites.knownPerson(entry))continue;
      const matches=names.get(entry)||[];
      if(!matches.length)names.set(entry,matches);
      matches.push(c);
    }
    const game=[],potential=[...pending.values()];
    let target;
    for(const entry of cast){
      const {id,name,aliases}=entry,knownCard=localCards.get(entry);
      const selected=focus&&(entry.ids.has(character(focus))||knownCard?.key===focus);
      if([...entry.ids].some(k=>joined.has(k)||already({character:k}))){
        if(selected)target='joined';
        continue;
      }
      if(pending.has(id)){
        if(selected)target='potential';
        continue;
      }
      const matches=names.get(entry)||[];
      const saved=local.get(entry);
      const explicit=saved&&!saved.id.startsWith('card:');
      const contact=explicit?saved:{id:'phonebook:'+id,name,character:id,castId:entry.castId};
      if(!explicit&&matches.length===1){
        contact.phone=FarmPhoneNumbers.canonical(matches[0].phone)||'';
        const email=FarmTrust.contact(matches[0].email);
        contact.email=email?.includes('@')?email:'';
      }
      const meet=()=>knownCard||{...entry.resolve(),name,key:id,cast:true};
      const invite=goBack=>FarmInvites.select(entry.role||'',
        {...entry.resolve(),name,storyKey:id,phone:contact.phone||'',email:contact.email||''},'',goBack);
      const row={key:id,name,aliases:[...aliases,...(entry.searchTerms||[])],character:id,thumbnail:entry.thumbnail};
      if(explicit||matches.length){
        const detail=explicit?'On this device':matches.length>1?'Choose a contact':
          contact.phone||contact.email?'Phone suggestion':'Add email or mobile';
        potential.push({...row,contact,invite,choice:'potential-'+id,detail});
        if(selected)target='potential';
      }else{
        game.push({...row,choice:'card-'+id,action:()=>card(meet(),true),
          detail:[knownCard?.place,knownCard?.year].filter(Boolean).join(' · ')||entry.place||'Game character'});
        if(selected)target='game';
      }
    }
    return {game,potential,target,players};
  }
  function book(prefer,focus){
    if(FarmLife.visiting)return;
    if(prefer!=='game'&&prefer!=='potential'&&prefer!=='joined')prefer='';
    if(!prefer&&window.FarmLondonVisitors?.nearby())return FarmLondonVisitors.card(true);
    FarmDirectory.open('cards',(roster,rows,assignments)=>classify(roster,focus,rows,assignments),[
        ['Manage',settings,'links'],
        ['Phone','phone','phone']
      ],[],[],prefer);
  }
  function savedContacts(){
    if(FarmLife.visiting)return;
    function directory(){
      const rows=FarmContactImport.list().map(c=>({name:c.name,key:c.id,contact:c,choice:'potential-'+c.id,
        detail:c.phone||c.email||'On this device',action:c.id.startsWith('card:')?()=>card({key:c.id.slice(5),name:c.name}):null}));
      return {potential:rows,game:[],portraits:()=>portraits(FarmContactImport.list())};
    }
    FarmDirectory.open('saved',directory,[
      ['Back',()=>FarmNavigation.pop()||settings(),'saved-back'],['Phone','phone','phone']
    ],[],[],'potential');
  }
  function settings(){
    const count=links().size,directory=modal.querySelector('.directory');
    const contacts=()=>directory&&FarmNavigation.returnTo(directory)||book();
    show('Saved numbers',text(count?count+' linked on this device.':'Private to this device.'),[
      ['Saved contacts',savedContacts,'saved-contacts'],
      ['Import a contact file',()=>native?.importBackup?native.importBackup():$('#backup-file').click(),'load'],
      count&&['Remove all numbers',()=>show('Remove private numbers?',text('This removes the names, numbers and photos you added here. Your game contacts stay.'),[
        ['Remove all',()=>{if(write(new Map()))contacts();},'clear'],['Cancel',()=>FarmNavigation.pop()||settings(),'keep']],'cards'),'reset'],
      ['Back to Contacts',contacts,'contacts']
    ],'cards');
  }
  let waiting;
  function receiveContact(c){
    const request=waiting;waiting=null;
    if(!request?.root.isConnected||!modal.open||FarmLife.visiting||request.owner!==bookKey())return false;
    link(request.c,c);return true;
  }
  function link(c,entry=details(c)){
    const owner=bookKey();
    if(!owner)return toast('Sign in to use private contacts.');
    function saved(){
      // Finish the editor and redraw the same card with its updated actions.
      // Back from there goes to the results, never the completed transaction.
      if(FarmNavigation.pop())FarmNavigation.replace();
      card(c);
    }
    const root=show(c.name+' · Contact','<div class="calling">'+(allowedPhoto(entry.photo)?face(c,entry):'')+
      fine('Save to let '+c.name+' sign in. Game calls and messages stay in the game.')+'</div>'+
      '<div class="number-fields"><label class="field">Name<input maxlength="90" name="fullname" autocomplete="off"></label>'+
      '<label class="field">Phone number<input name="number" type="tel" maxlength="60" autocomplete="off"></label>'+
      '<label class="field">Email<input name="email" type="email" maxlength="254" autocomplete="off" autocapitalize="off" spellcheck="false"></label></div>',[
      ['Save',async()=>{
        const name=root.querySelector('[name=fullname]').value.trim(),phone=FarmPhoneNumbers.normalize(root.querySelector('[name=number]').value);
        if(!name)return toast('Add a name first.');
        const email=root.querySelector('[name=email]').value.trim();
        if(!phone&&!email)return toast('Add a phone number or email.');
        if(email&&!FarmTrust.contact(email)?.includes('@'))return toast('Check the email address.');
        if(phone&&!FarmPhoneNumbers.canonical(phone))return toast('Check the phone number and country code.');
        const photo=await miniature(entry.photo).catch(()=>'');
        if(!root.isConnected||!modal.open||owner!==bookKey())return;
        const d=links(),previous=d.get(c.key);
        d.set(c.key,{...previous,name,phone,email,photo});
        if(write(d)){
          FarmInvites.saved({id:'card:'+c.key,character:character(c.key),name,phone,email},previous);
          saved();
        }
      },'keep'],
      (native?.platform!=='web'||navigator.contacts?.select)&&native?.pickContact&&['Choose from phone contacts',()=>{waiting={root,c,owner};native.pickContact();},'pick'],
      links().has(c.key)&&['Remove local link',()=>{const d=links();d.delete(c.key);if(write(d))saved();},'unlink'],
      ['Back',()=>FarmNavigation.pop()||card(c),'back']
    ],'cards');
    root.querySelector('[name=fullname]').value=entry.later&&FarmDay.time().year>=entry.after?entry.later:entry.name||c.name;
    root.querySelector('[name=number]').value=FarmPhoneNumbers.normalize(entry.phone);
    root.querySelector('[name=email]').value=entry.email||'';
  }
  // Optional profile pages live only in this player's local address book.
  // The public directory, contact picker, invitations and saves get no pages.
  const validPages=pages=>Array.isArray(pages)&&pages.length<=10&&pages.every(allowedPhoto);
  function privatePages(id){
    if(!FarmLife.profile||FarmLife.visiting||FarmLife.profile.story||!FarmFamilyKeys.authorized())return [];
    const pages=links().get(id)?.pages;
    return validPages(pages)?pages:[];
  }
  function receive(doc){
    if(FarmLife.visiting||!modal.open||modal.dataset.kind!=='life-cards')return toast('Open Contacts → Saved numbers first.');
    const owner=privateKey();
    const items=doc?.cards;
    if(doc?.ancestralContacts!==1||!Array.isArray(items)||!items.length||items.length>500||
      items.some(c=>!c||typeof c.key!=='string'||!/^[a-z][a-z0-9-]{0,55}$/.test(c.key)||typeof c.name!=='string'||c.name.length>90||
        (c.photo&&!allowedPhoto(c.photo))||(c.pages&&!validPages(c.pages))||(c.phone&&(typeof c.phone!=='string'||c.phone.length>60))||
        (c.later&&(typeof c.later!=='string'||!Number.isInteger(c.after)))))return toast('Choose an Ancestral contact file.');
    const root=show('Import contacts?',text(items.some(c=>c.pages)?
      'Add private profile pictures and contact details on this device. Existing numbers stay the same.':
      'Only new names and numbers will be added to this device.'),[
      ['Import '+items.length+(items.length===1?' contact':' contacts'),async()=>{
        const d=links();
        try{
          for(const c of items){
            const old=d.get(c.key);
            if(!old)d.set(c.key,{name:c.name,phone:FarmPhoneNumbers.normalize(c.phone),photo:await miniature(c.photo),
              pages:c.pages,archived:true,after:c.after,later:c.later});
            else if(c.pages)d.set(c.key,{...old,phone:old.phone||FarmPhoneNumbers.normalize(c.phone),pages:old.pages||c.pages});
          }
          if(root.isConnected&&modal.open&&!FarmLife.visiting&&owner===privateKey()&&write(d)){
            FarmNavigation.replace();book('potential');
          }
        }catch{toast('Couldn’t read a portrait. No links changed.');}
      },'accept'],['Cancel',()=>FarmNavigation.pop()||book(),'back']
    ],'cards');
  }
  const messages=[
    '“I went all the way to Freebirds with him. I’d already eaten. Anyway, where are you?”',
    '“I locked my bike to yours. I thought that would save time. Call me when you get this.”',
    '“Hey. I’m outside Cajé. There’s a whole table in the sun and I’m keeping my foot on the other chair.”'
  ];
  function check(area,t){
    if(!area?.startsWith('iv-')||t.year!==2016||FarmLife.visiting||FarmLife.role!=='jason')return;
    const k=[t.month,t.day,Math.floor(t.minutes/360)].join('-');
    if(get('ivRing')===k)return;
    const old=get('ivCalls',[]);
    if(FarmLife.merge({ivRing:k,ivCalls:[{n:(1+(old[0]?.n??-1))%messages.length,day:FarmLife.today(t)},...old].slice(0,3)}))
      FarmGame.note('Breezy called · Calls → Voicemail',6);
  }
  function voicemail(){
    const calls=FarmPocket.missed()?get('ivCalls',[]):[];
    if(calls.length)set('heardIV',calls[0].day);
    show('Voicemail',text(calls.length?'Breezy · Isla Vista':'No messages yet.'),[
      ...calls.map(c=>[c.day,()=>show('Breezy',fine(c.day)+text(messages[c.n]),[['Back',()=>FarmNavigation.pop()||voicemail(),'back'],leave],'cards'),'message']),
      ['Phone','phone','phone']
    ],'cards');
  }
  FarmLife.register({contacts:book,voicemail});
  return {bookKey,ownsHousehold,joinedEmails,joinedPhones,clubNumber:()=>links().get('sip-club')?.phone||'',
    people:(known=false)=>list(known).filter(c=>!window.FarmLondonVisitors?.owns(c)).map(c=>({key:c.key,name:c.name,year:c.year,date:c.date,place:c.place,face:c.face?face(c):''})),
    characterKey:p=>character(keyOf(p)),book,savedContacts,privateContacts,privatePages,exchange,kite,receive,receiveContact,check,voicemail,identities,allowedPhoto};
})();
