/* The device owner's real profiles, inbox and projects, reached through
   the in-game phone. They keep using the existing family store and editors.
   None of these actions changes the character chosen for a story visit. */
'use strict';
window.FarmAdmin=(()=>{
  const header=document.getElementById('header'),nav=document.getElementById('nav');
  const gear=document.createElement('button');
  gear.id='admin-settings';gear.type='button';gear.title='Settings';
  gear.setAttribute('aria-label','Settings');
  gear.innerHTML='<img src="art/gear.png" alt="">';
  gear.onclick=()=>open('settings');
  header.append(gear);
  const world=document.getElementById('back-to-farm');
  world.textContent='World';world.title='Return to the game';world.setAttribute('aria-label',world.title);
  function backButton(){
    const b=document.createElement('button');
    b.type='button';b.className='admin-back';
    b.title='Back';b.setAttribute('aria-label','Back');
    b.innerHTML='<svg aria-hidden="true" width="24" height="20" viewBox="0 0 24 20" fill="currentColor"><path d="M9 2h4v3h-3v3h12v4H10v3h3v3H9v-3H6v-3H3V8h3V5h3z"/></svg>';
    b.onclick=()=>window.handleBack();
    return b;
  }
  const previous=backButton();
  previous.id='admin-back';
  world.before(previous);
  document.getElementById('farm-return').lastElementChild.hidden=true;
  nav.setAttribute('aria-label','Family apps');
  const phone=document.createElement('button');
  phone.id='admin-phone';phone.type='button';phone.textContent='Phone';
  phone.setAttribute('aria-label','Open my phone');
  phone.hidden=true;phone.onclick=phoneBack;
  world.before(phone);
  function fromPhone(route){
    view.navigation.phone=route;
    phone.hidden=false;
  }
  function phoneBack(){
    const route=view.navigation?.phone;
    if(!route||FarmGame.isOpen()||!FarmFamilyKeys.authorized())return false;
    Homestead.open();
    FarmDevices.restorePhone(route);
    return true;
  }

  // History belongs to this visit. Store routes only, so changes made on
  // another page (a new idea, a renamed person) are reflected on return.
  function snapshot(){
    const {navigation,...options}=view;
    return {tab,detail,query,stageFilter,options,scroll:main.scrollTop,
      search:main.querySelector('#family-find')?.value};
  }
  function enter(to,id,options){
    let navigation=view.navigation;
    if(FarmGame.isOpen()){
      navigation={pages:[],resume:window.FarmNavigation?.suspend(),phone:window.FarmNavigation?.phoneRoute?.()};
      if(modal.open)closeModal();
      FarmGame.close();
    }else{
      navigation??={pages:[]};
      if(tab!==to||detail!==id||!!view.projects!==!!options.projects||
          view.channel!==options.channel||view.smsRecipient?.phone!==options.smsRecipient?.phone){
        navigation.pages.push(snapshot());
        if(navigation.pages.length>64)navigation.pages.shift();
      }
    }
    return {...options,navigation};
  }
  function restore(page,navigation){
    tab=page.tab;detail=page.detail;query=page.query;stageFilter=page.stageFilter;
    view={...page.options,navigation};
    render();
    const field=main.querySelector('#family-find');
    if(field&&page.search){field.value=page.search;field.oninput();}
    main.scrollTop=page.scroll;
  }
  function back(){
    const navigation=view.navigation;
    if(!navigation||!FarmFamilyKeys.authorized())return false;
    if(main.querySelector('#family-order.show-moves')){
      main.querySelector('#family-reorder').click();return true;
    }
    while(navigation.pages.length){
      const page=navigation.pages.pop();
      if(page.detail&&!(page.tab==='ideas'?project(page.detail):getPerson(page.detail)))continue;
      restore(page,navigation);return true;
    }
    Homestead.open();
    if(!navigation.resume?.()&&navigation.phone)FarmDevices.restorePhone(navigation.phone);
    return true;
  }
  function modalHeader(){
    if(FarmFamilyKeys.authorized())modalContent.querySelector('.dialog-head')?.prepend(backButton());
  }
  // House forms replace each other in the same dialog. Keep the live form
  // so a detour into a resident's settings doesn't erase an unsaved name.
  function child(openForm){
    if(FarmGame.isOpen()||!modal.open)return openForm();
    const prior=[...modalContent.childNodes],kind=dialogKind,scroll=modal.scrollTop;
    openForm();
    if(!prior[0].isConnected)modalContent.querySelector('#editor').parentForm=()=>{
      dialogKind=modal.dataset.kind=kind;
      modalContent.replaceChildren(...prior);modal.scrollTop=scroll;
      return true;
    };
  }
  function dialogBack(){
    return modalContent.querySelector('#avatar-maker')?.previousSection?.()||
      modalContent.querySelector('#editor')?.parentForm?.();
  }
  function open(section='home'){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    switch(section){
      case 'profile':case 'interests':case 'skills':navigate('family','self');break;
      case 'projects':navigate('ideas',null,{projects:true});break;
      case 'ideas':navigate('ideas');break;
      case 'messages':case 'family':case 'about':case 'settings':navigate(section);break;
      case 'gpt':Workshop.open();break;
      default:navigate('home');
    }
  }
  // Same ideas and task records, grouped here by work in progress.
  function projects(){
    const openTasks=tasks().filter(t=>!t.done);
    const group=(label,records)=>records.length?'<section class="region">'+
      heading('seed',label)+records.map(ideaCard).join('')+'</section>':'';
    return pageHead('Projects','Shared work and open tasks',btn('+ New project','add-project','','green'))+
      FarmFamilyIdeas.panel()+
      '<section class="region" id="open-tasks">'+FamilyAgent.taskList(openTasks)+'</section>'+
      group('In progress',state.projects.filter(p=>p.stage==='Building'||p.stage==='Launched'))+
      group('On the shelf',state.projects.filter(p=>p.stage==='Idea'||p.stage==='Paused'))+
      textBtn('Browse all ideas','all-ideas');
  }
  function settings(){
    const row=(art,label,sub,action)=>'<button type="button" class="admin-row" data-admin="'+action+'">'+
      icon(art)+'<span>'+label+'<small>'+sub+'</small></span><i aria-hidden="true">›</i></button>';
    const {words}=FarmGrug;
    return pageHead('Settings',words('This device','On this device'))+
      '<label class="admin-grug"><input type="checkbox" id="admin-grug"> Grug <small>'+
      words('Few words. Whole game.','Simple wording across Ancestral')+'</small></label><div class="admin-list">'+
      row('kin',words('Me','My profile'),words('My face. What I like and do.','Character, interests and skills'),'profile')+
      row('agent',words('ChatGPT','ChatGPT workshop'),words('Pick brain and tools','Account, model and tools'),'gpt')+
      row('github',words('Link apps','Connections'),words('GitHub and other tools','GitHub and project integrations'),'connections')+
      row('message',words('Sign texts','Text signature'),words('Words at end of texts','Customize the end of your texts'),'sms')+
      (window.FarmSystem?row('gear','System',words('Game setup and what game can use','Game settings and permissions'),'system'):'')+
      '</div>'+settingsPanels();
  }
  const settingsPages=new WeakMap();
  function backToSettings(){
    const origin=settingsPages.get(modalContent.querySelector('#editor'));
    if(!origin||!FarmFamilyKeys.authorized())return false;
    const {page,navigation}=origin;
    closeModal();FarmGame.close();
    restore(page,navigation);
    return true;
  }
  function activate(action){
    if(action==='connections')return FarmConnections.open();
    if(action==='sms')return Inbox.action('sms-footer');
    if(action==='system'){
      const origin={page:snapshot(),navigation:view.navigation};
      Homestead.open();
      FarmSystem.open();
      settingsPages.set(modalContent.querySelector('#editor'),origin);
      return;
    }
    open(action);
  }
  // Search public profile fields only. Private notebook entries stay private.
  function search(){
    const field=document.getElementById('family-find');
    if(!field)return;
    const list=document.getElementById('family-order');
    const order=document.getElementById('family-reorder');
    const entries=[...main.querySelectorAll('.family-card')].map(card=>{
      const p=getPerson(card.querySelector('.family-profile').dataset.id);
      return [card,[p.name,p.relation,p.id==='self'?'Self':'',p.likes,p.knows,p.skills].join(' ').toLowerCase()];
    });
    field.oninput=()=>{
      const term=field.value.trim().toLowerCase();
      let count=0;
      for(const [card,words] of entries){
        card.hidden=!words.includes(term);
        if(!card.hidden)count++;
      }
      // Do not accidentally change the order of people hidden by the filter.
      if(order){
        if(term&&list.classList.contains('show-moves'))order.click();
        order.disabled=!!term;
        list.classList.toggle('filtering',!!term);
      }
      document.getElementById('family-empty').hidden=!!count;
    };
  }
  function decorate(){
    phone.hidden=!view.navigation?.phone;
    main.dataset.app=tab;
    gear.setAttribute('aria-pressed',String(tab==='settings'));
    if(tab==='family'&&!detail)search();
    if(tab==='settings'){
      for(const b of main.querySelectorAll('[data-admin]'))b.onclick=()=>activate(b.dataset.admin);
      FarmGrug.bind(main.querySelector('#admin-grug'),()=>{
        const expanded=main.querySelector('details')?.open;
        main.innerHTML=settings();decorate();
        if(expanded)main.querySelector('details').open=true;
        main.querySelector('#admin-grug').focus({preventScroll:true});
      });
    }
    const heading=main.querySelector('h1');
    main.setAttribute('aria-label',heading?.textContent||'Family apps');
  }
  return {open,settings,projects,decorate,fromPhone,phoneBack,enter,back,modalHeader,child,dialogBack,backToSettings};
})();
