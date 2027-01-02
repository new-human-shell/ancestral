/* Each story player has a separate journal, even on a shared browser. */
'use strict';
window.FarmKin=(()=>{
  const {show,text,fine,portrait,get,set}=FarmPage;
  const adults=['jason','ramya','mei'],players=[...adults,'luna'];
  const pine=t=>FarmDogs.day(t)>=19900101&&FarmDogs.day(t)<19970101;
  const key=()=>FarmLife.role;
  const titles={jason:'Jason',ramya:'Ramya',mei:'Mei',luna:'Luna',susie:'Susie',mark:'Mark',scott:'Scott',sheila:'Sheila',gage:'Gage',campbell:'Campbell',nash:'Nash',taylor:'Taylor',hayes:'Baby Hayes',solomon:'Solomon',grandma:'Grandma'};
  const family={nash:'Stepbrother',scott:'Dad',sheila:'Stepmom',susie:'Mom',mark:'Stepdad',luna:'Daughter',hayes:'Nash & Taylor’s baby',solomon:'Cat'};
  const city=(id,t)=>players.includes(id)?(t.returnTrip?.townId||(FarmTowns.holiday(t)?'wilmington':'austin')):
    id==='solomon'?'austin':id==='grandma'?'charlotte':['gage','campbell'].includes(id)?'wilmington':'';
  const title=id=>titles[id]||'Your farm';
  const clean=s=>typeof s==='string'?s.trim().slice(0,56):'';
  const normalized=s=>s.trim().toLowerCase();
  function choose(){
    if(FarmLife.visiting)return;
    if(FarmTogether.active())return FarmTogether.menu();
    const luna=['Luna',()=>start('luna'),'inside-luna','With Jason, Mei and Ramya'];
    show('Who’s playing?','<div class="porch-pair kin-portraits">'+adults.map(portrait).join('')+'</div>',[
      ['Jason',()=>start('jason'),'inside','With Mei, Ramya and Luna'],
      ['Ramya',()=>start('ramya'),'inside-ramya','With Jason, Mei and Luna'],
      ['Mei',()=>start('mei'),'inside-mei','With Jason, Ramya and Luna'],
      FarmLife.profile?.story?FarmPage.group('Other farms',[luna,['My own farm',()=>start(''),'inside-return']],'Luna · My own farm'):luna
    ],'porch');
  }
  function mirror(){
    if(FarmLife.visiting)return FarmPage.scene('The mirror','You catch your own reflection in the glass.',[['Step away',closeModal]]);
    if(!players.includes(key()))return choose();
    const together=FarmTogether.active(),others=together?[]:adults.filter(id=>id!==key());
    const line=together?'You’re walking together.':'Whose day would you like to see?';
    show('The mirror','<div class="porch-pair kin-portraits">'+[key(),...others].map(portrait).join('')+'</div>'+text(line),[
      ['Stay as '+title(key()),closeModal,'mirror-stay'],
      together&&['Play together',FarmTogether.menu,'mirror-together'],
      ...others.map((id,i)=>['Play as '+title(id),()=>start(id),i?'mirror-'+id:'mirror-switch'])
    ],'porch');
  }
  function start(id){
    if(!FarmFamilyKeys.authorized()||FarmLife.visiting||FarmTogether.active())return;
    if(id&&!players.includes(id))return;
    try{
      if(!id||id===Homestead.owner())localStorage.removeItem(Homestead.storyKey);
      else localStorage.setItem(Homestead.storyKey,'file:'+id);
      localStorage.setItem('ancestral.chosen.v1','1');
    }catch{return toast('Couldn’t save your place.');}
    Homestead.leaveAccount();Homestead.open();
    if(id&&!window.FarmOnTimeTrip?.active()&&!FarmGame.inspect().asleep&&FarmGame.inspect().sitting!=='bed'){
      if(FarmReturnTrip.live())FarmGame.openTravelDay();
      else if(FarmTowns.vacation(FarmDay.time()))FarmGame.visitParents();
      else FarmGame.goHome();
    }
  }
  let dismissFirst=()=>{};
  function welcome(stage){
    dismissFirst();
    stage.querySelector('.kin-first')?.remove();
    if(!FarmFamilyKeys.authorized()||FarmLife.visiting||FarmLife.profile?.story||FarmLife.profile?.invited||!Homestead.newPlayer()||FarmTogether.active()||localStorage.getItem('ancestral.chosen.v1'))return;
    const first=document.createElement('div');first.className='kin-first';
    for(const id of adults){
      const b=document.createElement('button');b.type='button';
      b.innerHTML=portrait(id);b.append(title(id));b.setAttribute('aria-label','Play as '+title(id));
      b.dataset.player=id;b.onclick=()=>start(id);first.append(b);
    }
    const tablet=document.createElement('button');tablet.type='button';
    tablet.innerHTML=portrait('luna');tablet.append('Luna');tablet.dataset.tablet='luna';
    tablet.setAttribute('aria-label','Play as Luna or sign in');
    tablet.onclick=()=>FarmLunaTablet.setup();first.append(tablet);
    const join=document.createElement('button');join.type='button';
    join.dataset.choice='welcome-invite';join.textContent='Sign in';
    join.onclick=()=>FarmTrust.signIn();first.append(join);
    stage.append(first);
    const dismiss=()=>{first.remove();stage.removeEventListener('pointerdown',outside,true);};
    function outside(e){if(!first.contains(e.target))dismiss();}
    dismissFirst=dismiss;
    stage.addEventListener('pointerdown',outside,true);
  }
  function extra(){
    const list=get('kinBook',[]);
    return Array.isArray(list)?list.filter(c=>c&&clean(c.name)&&typeof c.id==='string').slice(0,150):[];
  }
  function roster(){
    const t=FarmDay.time();
    const ids=key()==='ramya'?['jason','mei','luna']:Object.keys(titles).filter(id=>id!==key());
    const all=new Map(),add=c=>{const n=normalized(c.name);if(n&&n!==key()&&!all.has(n))all.set(n,c);};
    if(Homestead.owner()===key())for(const c of state.members)add({name:c.name,id:normalized(c.name),relation:clean(c.relation),local:c.id});
    for(const id of ids)add({id,name:title(id),relation:(key()==='jason'?family[id]:'')||'',city:city(id,t)||'wilmington'});
    if(key()==='jason'){
      const inLaws={'history:satish':'Father-in-law','history:roopa':'Mother-in-law',
        'history:father':'Father-in-law','history:mother':'Mother-in-law'};
      for(const c of FarmFamilyHistory.connections()){
        if(!inLaws[c.id])continue;
        const n=normalized(c.name),old=all.get(n);
        all.set(n,{...old,...c,relation:old?.relation||inLaws[c.id]});
      }
      const nash=all.get('nash');
      if(nash&&!nash.relation)nash.relation=family.nash;
    }
    for(const c of extra()){
      if(c.id==='history:father'&&c.name==='梅松林？')add({...c,name:'梅松林'});
      else add(c);
    }
    return [...all.values()].map(c=>city(c.id,t)?{...c,city:city(c.id,t)}:c);
  }
  function customHouses(houses){
    if(FarmLife.visiting||!players.includes(key()))return houses;
    const result=[...houses];
    for(const c of extra()){
      if(!c.created||!/^kin-[a-z0-9]+$/.test(c.id)||result.some(h=>h.id===c.id))continue;
      const person=resident(c);
      result.push({id:c.id,name:person.name+'’s house',residents:[person]});
    }
    // The side street already has their shared house and studio. A contact
    // can generate another house on the Austin lane. Omit that duplicate
    // from the world view, preserving contact cards and residence settings.
    const wilmington=p=>!p.pet&&/^(gage|campbell)( tillotson)?$/i.test(p.name?.trim());
    return result.flatMap(h=>{
      const residents=h.residents.filter(p=>!wilmington(p));
      if(residents.length===h.residents.length)return [h];
      if(h.id!=='home'&&!residents.length)return [];
      return [{...h,residents}];
    });
  }
  function resident(c){
    const sex=c.sex==='Male'?'Male':'Female';
    return {id:c.id,story:true,name:clean(c.name),sex,appearance:AvatarMaker.preset(c.id.charCodeAt(4)%16,sex),line:clean(c.greeting)||'Good to see you. Come on in.'};
  }
  // A roster entry is generally just a name and a stable cast key. Resolve
  // it the same way for the family book, phone thumbnails and invite editor.
  function identity(c,t=FarmDay.time(),entry){
    if(c.appearance||c.cardPicture)return c;
    if(c.created)return resident(c);
    const id=c.id;
    if(entry===undefined)entry=FarmFamilyHistory.find(id,t);
    if(entry?.person)return entry.person;
    if(id.startsWith('history:')&&entry===null){
      // Before their first scene the family book still knows their face.
      const current=FarmFamilyHistory.find(id,{...t,year:new Date().getFullYear()});
      if(current?.person)return current.person;
    }
    if(id==='grandma')return FarmElsewhere.locals('grandma',t)[0];
    if(['gage','campbell','scott','sheila'].includes(id)){
      const door=['gage','campbell'].includes(id)?'neighbor-gage':'neighbor-scott';
      const p=FarmElsewhere.locals(door,{...t,minutes:720}).find(p=>p.neighborKey===id);
      if(p)return p;
    }
    const preset=AvatarMaker.namedPresets.find(p=>p.id===id||p.label===c.name);
    if(!preset)return FarmCards.identities().find(row=>row.id===id)||c;
    const sex=['mark','scott','gage','nash','hayes','jason'].includes(preset.id)?'Male':'Female';
    return FarmYears.visual({id,name:c.name,sex,appearance:AvatarMaker.namedPreset(preset.id,sex)},id);
  }
  function face(person){
    if(person.appearance)return avatar(person,'life-portrait');
    if(FarmCards.allowedPhoto(person.cardPicture))return '<img class="life-portrait" alt="" src="'+person.cardPicture+'">';
    return '<b class="life-portrait">'+esc(person.name.slice(0,1))+'</b>';
  }
  function member(c){
    const t=FarmDay.time(),entry=c.created?undefined:FarmFamilyHistory.find(c.id,t);
    const spot=entry===null?'':entry?FarmTowns.cityFor(entry.door):city(c.id,t)||c.city;
    const inTown=FarmTowns.all.find(t=>t.id===spot);
    const doors={scott:'neighbor-scott',sheila:'neighbor-scott',gage:'neighbor-gage',campbell:'neighbor-gage',nash:'neighbor-nash',taylor:'neighbor-nash',hayes:'neighbor-nash',mark:'parents',susie:'parents',grandma:'grandma',solomon:'rabbit',jason:'rabbit',mei:'rabbit',ramya:'rabbit',luna:'rabbit'};
    const where=entry===null?'No address in this year':c.created?'Homestead Lane':inTown?.name;
    const library=t.pineValley&&(players.includes(c.id)||FarmDay.parents(c.id))&&!FarmTogether.pose(c.id);
    const holiday=players.includes(c.id)&&FarmTowns.holiday(t);
    const trip=players.includes(c.id)&&t.returnTrip&&!FarmReturnTrip.atHome(t.returnTrip)&&t.returnTrip;
    const outing=c.id==='ramya'&&!FarmTogether.peerRole()?.split(',').includes(c.id)&&FarmWalkies.schedule(t);
    const local=c.local&&state.members.find(p=>p.id===c.local);
    const person=local||identity(c,t,entry);
    const canInvite=!FarmLife.visiting&&FarmInvites.knownPerson(c)&&c.id!==key()&&c.id!=='solomon'&&!c.id.startsWith('dog:')&&!person?.pet&&!local?.pet;
    const picture=entry===null||person.pet?'':face(person);
    show(c.name,(picture?'<div class="porch-pair">'+picture+'</div>':'')+fine([c.relation,trip?trip.label:library?'Pine Valley Library · Wilmington':holiday?'Wilmington':where,outing&&FarmWalkies.whereabouts[outing],entry?.note].filter(Boolean).join(' · '))+
      (c.greeting?text(c.greeting):''),[
      canInvite&&['Invite '+c.name,()=>FarmFamilyKeys.invitePerson(person,c.id,()=>member(c)),'kin-invite'],
      FarmTogether.partner(c.id)&&['Leave a letter',()=>FarmTogether.familyActive()?FarmTogether.choosePeer(c.id):FarmTogether.talk(),'kin-talk'],
      trip?['Join the family',()=>FarmGame.enterTravelStage(FarmDay.time().returnTrip),'kin-map']:
      (library||holiday||inTown||c.created)&&['Show the way',()=>FarmTowns.guide(library||holiday?'wilmington':c.created?'austin':spot,outing||(library||holiday?FarmDay.location(c.id,'rabbit',t):c.created?'outside':entry?.door||doors[c.id]||''),c.name),'kin-map'],
      ['Family book',book,'kin-home']
    ],'porch');
  }
  function create(invite=false,initialName='',returnTo=null){
    const previous=invite?returnTo||(()=>FarmInvites.picker(initialName)):book;
    const root=show('Someone new','<div class="kin-form"><label>First name<input maxlength="45" autocomplete="off" data-kin-name></label>'+
      '<label>Relation (optional)<input maxlength="44" placeholder="Friend, cousin…" data-kin-relation></label>'+
      '<label>Greeting (optional)<input maxlength="56" placeholder="What do they say?" data-kin-greeting></label>'+
      '<label>Portrait<select data-kin-sex><option>Female</option><option>Male</option></select></label><small role="status"></small></div>',[
        [invite?'Create and invite':'Add to family',()=>{
          const field=k=>clean(root.querySelector('[data-kin-'+k+']').value),name=field('name');
          if(!name||normalized(name)===key()||roster().some(c=>normalized(c.name)===normalized(name))){
            root.querySelector('small').textContent=name?'That name is in the book already.':'What’s their name?';return;
          }
          append({id:'kin-'+Date.now().toString(36),name,created:true,relation:field('relation'),greeting:field('greeting'),sex:field('sex')},invite,previous);
        },'kin-save'],['Back',previous,'kin-back']
      ],'porch');
    if(invite)FarmDevices.invitePage(root,true,previous);
    const field=root.querySelector('[data-kin-name]');
    field.value=initialName.slice(0,field.maxLength);
  }
  function append(c,invite=false,returnTo=null){
    if(extra().length>=150)return toast('The family book is full.');
    if(!set('kinBook',[...extra(),c]))return;
    if(c.created)Homestead.refresh();
    if(invite)return FarmInvites.contact(resident(c),c.id,returnTo);
    book();
  }
  function list(add=false){
    const known=new Set([key(),...roster().map(c=>normalized(c.name))]);
    const records=add?Object.keys(titles).map(id=>({name:title(id),id,city:city(id,FarmDay.time())||'wilmington'}))
      .concat(FarmFamilyHistory.connections(),FarmCards.people().map(c=>({id:c.key,name:c.name})),AvatarMaker.namedPresets.map(p=>({id:p.id,name:p.label})))
      .filter(c=>{const n=normalized(c.name);if(known.has(n))return false;known.add(n);return true;}):roster();
    const root=show(add?'Someone I know':title(key())+'’s family','<div class="kin-form"><input type="search" aria-label="Find someone" placeholder="Find someone…"><div data-kin-rows></div></div>',[['Back',book,'kin-back']],'porch');
    const field=root.querySelector('input'),rows=root.querySelector('[data-kin-rows]');
    function draw(page=0){
      rows.replaceChildren();
      const match=records.filter(c=>normalized(c.name+' '+(c.relation||'')).includes(normalized(field.value)));
      if(!match.length)rows.textContent='No names here yet.';
      function button(label,action){
        const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;rows.append(b);
      }
      for(const c of match.slice(page,page+3))button(c.name,()=>add?append(c):member(c));
      if(match.length>3)button((page+3<match.length?'Next':'First')+' · '+(page/3+1)+' / '+Math.ceil(match.length/3),()=>draw(page+3<match.length?page+3:0));
    }
    field.oninput=()=>draw();draw();
  }
  function book(){
    if(!players.includes(key()))return choose();
    const people=roster();
    show(title(key())+'’s family',text(people.slice(0,3).map(c=>c.name).join(' · '))+fine(people.length+' in the family book'),[
      ['Open the book',()=>list(),'kin-list'],['Add someone I know',()=>list(true),'kin-known'],['Someone new',create,'kin-new']
    ],'porch');
  }
  function menu(){
    if(FarmLife.profile?.invited)return show(FarmLife.profile.name,FarmTrust.profileFace(FarmLife.profile),[
      ['Profile & invitations',()=>FarmFamilyKeys.open(),'keys-open'],
      ['Return to previous story',Homestead.resumeStory,'keys-story'],
      ['Change story character',choose,'kin-switch']
    ],'porch');
    if(!players.includes(key()))return choose();
    show(title(key()),'<div class="porch-pair">'+portrait(key())+'</div>',[
      ['My family',book,'kin-book'],['Change player',choose,'kin-switch'],
      ['Profile & family settings',()=>{closeModal();FarmGame.editFamily();},'kin-settings']
    ],'porch');
  }
  return {pine,start,welcome,dismiss:()=>dismissFirst(),choose,mirror,menu,roster,customHouses,book,create,identity,face};
})();
