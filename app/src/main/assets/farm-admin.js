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
  const back=document.getElementById('back-to-farm');
  back.innerHTML='<span aria-hidden="true">‹</span> World';
  back.title='Return to the game';
  document.getElementById('farm-return').lastElementChild.hidden=true;
  nav.setAttribute('aria-label','Family apps');
  const phone=document.createElement('button');
  phone.id='admin-phone';phone.type='button';phone.textContent='Phone';
  phone.setAttribute('aria-label','Back to my phone');
  phone.hidden=true;phone.onclick=phoneBack;
  back.after(phone);
  function fromPhone(route){
    view.fromPhone=route;
    phone.hidden=false;
  }
  function phoneBack(){
    const route=view.fromPhone;
    if(!route||FarmGame.isOpen()||!FarmFamilyKeys.authorized())return false;
    Homestead.open();
    FarmDevices.restorePhone(route);
    return true;
  }

  function open(section='home'){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    // A full-screen editor may be reached through System or Messages.
    // Keep only the launching icon and scroll position for this player.
    const route=window.FarmDevices?.phoneLink(modal.dataset.kind)?.phoneRoute;
    if(modal.open)closeModal();
    switch(section){
      case 'profile':case 'interests':case 'skills':navigate('family','self');break;
      case 'projects':navigate('ideas',null,{projects:true});break;
      case 'ideas':navigate('ideas');break;
      case 'messages':case 'family':case 'about':case 'settings':navigate(section);break;
      case 'gpt':navigate('settings');Workshop.open();break;
      default:navigate('home');
    }
    if(route)fromPhone(route);
  }
  // Same ideas and task records, grouped here by work in progress.
  function projects(){
    const openTasks=tasks().filter(t=>!t.done);
    const group=(label,records)=>records.length?'<section class="region">'+
      heading('seed',label)+records.map(ideaCard).join('')+'</section>':'';
    return pageHead('Projects','Shared work and open tasks',btn('+ New project','add-project','','green'))+
      '<section class="region" id="open-tasks">'+FamilyAgent.taskList(openTasks)+'</section>'+
      group('In progress',state.projects.filter(p=>p.stage==='Building'||p.stage==='Launched'))+
      group('On the shelf',state.projects.filter(p=>p.stage==='Idea'||p.stage==='Paused'))+
      textBtn('Browse all ideas','all-ideas');
  }
  function settings(){
    const row=(art,label,sub,action)=>'<button type="button" class="admin-row" data-admin="'+action+'">'+
      icon(art)+'<span>'+label+'<small>'+sub+'</small></span><i aria-hidden="true">›</i></button>';
    return pageHead('Settings','On this device')+'<div class="admin-list">'+
      row('kin','My profile','Character, interests and skills','profile')+
      row('agent','ChatGPT workshop','Account, model and tools','gpt')+
      row('github','Connections','GitHub and project integrations','connections')+
      row('message','Text signature','Customize the end of your texts','sms')+
      (window.FarmSystem?row('gear','System','Game settings and permissions','system'):'')+
      '</div>'+settingsPanels();
  }
  function activate(action){
    if(action==='connections')return FarmConnections.open();
    if(action==='sms')return Inbox.action('sms-footer');
    if(action==='system'){
      Homestead.open();
      return FarmSystem.open();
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
    phone.hidden=!view.fromPhone;
    main.dataset.app=tab;
    gear.setAttribute('aria-pressed',String(tab==='settings'));
    if(tab==='family'&&!detail)search();
    if(tab==='settings')for(const b of main.querySelectorAll('[data-admin]'))b.onclick=()=>activate(b.dataset.admin);
    const heading=main.querySelector('h1');
    main.setAttribute('aria-label',heading?.textContent||'Family apps');
  }
  return {open,settings,projects,decorate,fromPhone,phoneBack};
})();
