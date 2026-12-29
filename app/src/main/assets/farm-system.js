/* Settings on the player's real device. The world save contains neither
   account credentials nor a cached copy of any operating-system grant. */
'use strict';
window.FarmSystem=(()=>{
  const permissions={
    microphone:['Microphone','Dictate a draft in GPT.'],
    speech:['Speech recognition','Turn dictation into text. Apple may process speech when on-device recognition is unavailable.'],
    camera:['Camera','Take a photo with the phone camera.'],
    savePhotos:['Save photos','Add a picture you choose to keep. This does not grant access to read the library.'],
    notifications:['Notifications','Show alerts such as the family’s bedtime reminder.'],
    contacts:['Read contacts','Let supported tools look up contacts on this device.'],
    calendar:['Read calendar','Let supported tools read calendar events on this device.'],
    sms:['Messages','Compose a message in the system composer. The game cannot read the inbox.'],
    readSMS:['Read SMS','Read text threads for contacts on this phone.'],
    sendSMS:['Send SMS','Send messages through this phone’s carrier. Carrier charges may apply.'],
    smsRole:['Default SMS app','Choose which app handles incoming SMS and MMS on this phone.'],
    location:['Approximate location','Let supported tools use a general area while the app is open.'],
    precise:['Precise location','Request exact coordinates while the app is in use. Android can keep the location approximate.'],
    activity:['Physical activity','Use supported step and motion sensors.'],
    bluetooth:['Nearby devices','Connect to paired Bluetooth devices.'],
    photos:['Photos','Allow image access for supported tools.'],
    videos:['Videos','Allow video access for supported tools.'],
    music:['Music & audio','Allow supported tools to read audio files.'],
    media:['Shared storage','Read shared files where supported on this version of Android.'],
    updates:['Install updates','Allow Android to present installation prompts for updates from Ancestral.']
  };
  const labels={allowed:'Allowed',limited:'Limited',ask:'Not asked',off:'Off',blocked:'Blocked',
    restricted:'Restricted',unavailable:'Unavailable',unknown:'Unknown',picker:'Picker only',composer:'Composer',prompt:'Ask first'};
  const device=()=>window.AncestralNative;
  const platform=()=>device()?.platform==='ios'?'iOS':typeof device()?.appPermissions==='function'?'Android':'Browser';
  let panel=null,serial=0;
  const live=()=>panel?.root.isConnected&&modal.open;
  const button=(id,text,cls='')=>'<button type="button" data-system="'+id+'" class="'+cls+'">'+text+'</button>';
  const icon=key=>key==='spacetime'?'<canvas width="18" height="18" aria-hidden="true"></canvas>':
    '<img alt="" src="art/'+key+'.png">';
  function home(){
    panel=null;
    const version=document.querySelector('meta[name=ancestral-version]')?.content;
    const apps=[
      ['permissions','Permissions','lock',()=>open('permissions')],
      ['updates',FarmUpdates.ready()?'Update ready':'Updates','seed',()=>FarmUpdates.open()],
      ['space','Space Time','spacetime',()=>space()],
      ['connections','Connections','github',()=>FarmConnections.open()],
      ['gpt','GPT workshop','agent',()=>FarmAdmin.open('gpt')],
      ['profile','My profile','kin',()=>FarmAdmin.open('profile')],
      ['family','Family','heart-shared',()=>FarmAdmin.open('family')],
      ['save','Save / load','book',()=>FarmSave.menu()],
      ['game','Game options','pet-holland-lop',()=>FarmKit.open('settings')],
      ['admin','Settings','gear',()=>FarmAdmin.open('settings')],
      ['about','About','home',()=>FarmAdmin.open('about')]
    ];
    showModal('System','system','<div class="sys"><div class="sys-version"><span>Ancestral'+(version?' · '+esc(version):'')+
      '</span><span>'+platform()+'</span></div><div class="sys-grid">'+
      apps.map(([key,title,art])=>button(key,icon(art)+'<span>'+title+'</span>')).join('')+
      button('sort','<span>Sort by color</span><span class="sys-state" aria-hidden="true"></span>','sys-sort')+
      '</div></div>',()=>{});
    FarmDevices.appIcon(modal.querySelector('[data-system=space] canvas'),'spacetime');
    apps.forEach(([id,,,action])=>modal.querySelector('[data-system="'+id+'"]').onclick=action);
    const sort=modal.querySelector('[data-system=sort]');
    sort.setAttribute('role','switch');
    sort.setAttribute('aria-description','Off sorts apps by name. Stars stay first and pinned apps stay in place.');
    function showSort(){
      const enabled=FarmDevices.sortByColor;
      sort.setAttribute('aria-checked',String(enabled));
      sort.lastElementChild.textContent=enabled?'On':'Off';
    }
    sort.onclick=()=>{FarmDevices.sortByColor=!FarmDevices.sortByColor;showSort();};
    showSort();
  }
  function space(){
    if(FarmSpaceTime.allowed())return FarmSpaceTime.open();
    const {show,text,fine}=FarmPage;
    const pane=show('Space Time',text('Use a developer key, all permanent upgrades or an active top-tier subscription.')+
      fine('Ordinary travel is always available from Map.')+'<small role="status" class="life-note"></small>',[
      ['Check access',async()=>{
        const line=pane.querySelector('[role=status]');line.textContent='Checking…';
        const status=await FarmAccess.refresh();
        if(!pane.isConnected||!modal.open)return;
        if(FarmSpaceTime.allowed())return FarmSpaceTime.open();
        line.textContent=status==='offline'?'No signal. Try again online.':status==='locked'?'No matching key or upgrades.':'Return to your own character first.';
      },'access-check'],['Manage players',()=>FarmFamilyKeys.open(),'access-keys'],
      ['Flight wallet',()=>FarmAirPass.open(null,space),'access-wallet'],['Back',home,'access-back']]);
  }
  function open(tab='home'){
    if(tab!=='permissions')return home();
    const browser=platform()==='Browser';
    showModal('Permissions','system','<div class="sys"><div class="sys-toolbar">'+button('back','‹ System')+
      button('refresh','Refresh')+'</div><div class="sys-note" role="status">Checking '+platform()+'…</div>'+
      '<div class="sys-list"></div>'+(browser?'<div class="sys-note">Change access in the site settings for this browser.</div>':
      button('settings','Open '+platform()+' settings','sys-primary'))+'</div>',()=>{});
    const root=modal.querySelector('.sys');
    panel={root,note:root.querySelector('[role=status]'),list:root.querySelector('.sys-list'),rows:{},selected:''};
    root.onclick=ev=>{
      const key=ev.target.closest('[data-system]')?.dataset.system;
      if(!key)return;
      if(key==='back')return home();
      if(key==='refresh')return refresh();
      if(key==='settings'){
        if(platform()==='iOS')device().appSettings();
        else device().smsSettings();
        return;
      }
      if(key==='request')return request(panel.selected);
      if(!Object.hasOwn(panel.rows,key))return;
      panel.selected=panel.selected===key?'':key;
      draw(true);
    };
    refresh();
  }
  function canAsk(key,status){
    if(!['off','ask','prompt','limited','unknown'].includes(status))return false;
    if(platform()==='Android')return status!=='unknown'&&key!=='updates';
    if(platform()==='iOS')return status==='ask';
    return key==='notifications'?typeof window.Notification?.requestPermission==='function':
      ['camera','microphone'].includes(key)&&!!navigator.mediaDevices?.getUserMedia;
  }
  function draw(focus=false){
    if(!live())return;
    const {list,selected,rows}=panel;
    const prior=list.scrollTop;
    let count=0;
    list.innerHTML=Object.keys(permissions).filter(key=>Object.hasOwn(rows,key)).map(key=>{
      const [title,detail]=permissions[key],status=Object.hasOwn(labels,rows[key])?rows[key]:'unknown';
      if(status==='allowed')count++;
      const shown=selected===key;
      const picker=status==='picker';
      const blurb=picker?'Choose one phone number at a time in the contact picker.':
        key==='camera'&&platform()==='Android'?'Use the camera with supported tools. The Camera shortcut can also open the system camera app.':
        platform()==='Browser'&&['microphone','camera'].includes(key)?detail+' A permission check turns the device on briefly and stops it without saving anything.':detail;
      const action=canAsk(key,status)?button('request',key==='smsRole'?'Choose SMS app':'Request access','sys-primary'):'';
      return '<div class="sys-entry"><button type="button" data-system="'+key+'" aria-expanded="'+shown+'"><span>'+title+'</span>'+
        '<span class="sys-state sys-'+status+'">'+labels[status]+'</span></button>'+
        (shown?'<div class="sys-detail">'+blurb+action+'</div>':'')+'</div>';
    }).join('');
    list.scrollTop=prior;
    panel.note.textContent=list.children.length?platform()+' · '+count+' allowed · Tap a row for details':'No permission information available.';
    const chosen=list.querySelector('[aria-expanded=true]');
    if(focus&&chosen){
      chosen.focus({preventScroll:true});
      chosen.parentElement.scrollIntoView({block:'nearest'});
    }
  }
  function receive(rows){
    if(!live()||!rows||typeof rows!=='object')return;
    panel.rows=rows;
    draw();
  }
  const webNames={microphone:'microphone',camera:'camera',notifications:'notifications',location:'geolocation'};
  async function webRead(id){
    const rows={};
    for(const [key,name] of Object.entries(webNames)){
      try{
        const result=await navigator.permissions.query({name});
        rows[key]=({granted:'allowed',denied:'blocked',prompt:'prompt'})[result.state]||'unknown';
      }catch{
        rows[key]=key==='notifications'?({granted:'allowed',denied:'blocked',default:'prompt'})[window.Notification?.permission]||'unavailable':'unknown';
      }
      if(['camera','microphone'].includes(key)&&!navigator.mediaDevices?.getUserMedia)rows[key]='unavailable';
    }
    if(id===serial)receive(rows);
  }
  function refresh(){
    if(!live())return;
    const id=++serial,native=device();
    try{
      if(platform()==='iOS')return native.appPermissions();
      if(platform()==='Browser')return webRead(id);
      const rows=JSON.parse(native.appPermissions());
      if(typeof native.smsAccess==='function'){
        const sms=JSON.parse(native.smsAccess());
        if(typeof sms.read==='boolean')rows.readSMS=sms.read?'allowed':'off';
        if(typeof sms.send==='boolean')rows.sendSMS=sms.send?'allowed':'off';
        if(sms.roleAvailable||sms.roleHeld)rows.smsRole=sms.roleHeld?'allowed':'off';
      }
      receive(rows);
    }catch{panel.note.textContent='Could not check permissions. Try Refresh.';}
  }
  async function request(key){
    if(!live()||!canAsk(key,panel.rows[key]))return;
    const current=panel,native=device();
    current.root.querySelector('[data-system=request]').disabled=true;
    current.note.textContent='Waiting for '+platform()+'…';
    try{
      if(platform()==='Browser'){
        if(key==='notifications')await Notification.requestPermission();
        else{
          const stream=await navigator.mediaDevices.getUserMedia({audio:key==='microphone',video:key==='camera'});
          for(const track of stream.getTracks())track.stop();
        }
        if(current===panel)refresh();
      }else if(key==='readSMS'||key==='sendSMS')native.requestSms(key==='readSMS'?'read':'send');
      else if(key==='smsRole')native.requestSmsRole();
      else native.requestAppPermission(key);
    }catch{
      if(current===panel&&live()){
        refresh();
        current.note.textContent='Couldn’t request access. Check device settings.';
      }
    }
  }
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  return {open,refresh,receive};
})();
