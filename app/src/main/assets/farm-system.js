/* Settings on the player's real device. The world save contains neither
   account credentials nor a cached copy of any operating-system grant. */
'use strict';
window.FarmSystem=(()=>{
  const {words}=FarmGrug;
  const permissions={
    microphone:['Microphone','Talk to GPT. Record voice notes in What?','Dictate in GPT or record voice notes in What?'],
    speech:['Speech recognition','Turn speech into words. Your voice may go online.','Turn dictation into text. Speech may be processed online when local recognition is unavailable.'],
    camera:['Camera','Take a picture.','Take a photo with the camera.'],
    savePhotos:['Save photos','Save a picture without seeing your other photos.','Save a picture without giving Ancestral access to your photo library.'],
    notifications:['Notifications','Show alerts, like bedtime.','Show alerts such as the family’s bedtime reminder.'],
    contacts:['Read contacts','Find people in my contacts.','Look up people in your device’s contacts.'],
    calendar:['Read calendar','Read my calendar.','Read events from your calendar.'],
    sms:['Messages','Review the text before sending. Your inbox stays private.','Review and send a text in your messaging app. Ancestral can’t read your inbox.'],
    readSMS:['Read SMS','See old texts here.','Show your text history with your contacts in Ancestral.'],
    sendSMS:['Send SMS','Send texts. May cost money.','Send texts from this device. Carrier charges may apply.'],
    smsRole:['Default SMS app','Which app gets texts and pictures?','Choose which app handles incoming SMS and MMS.'],
    location:['Approximate location','See roughly where you are while you play.','Use your general area while Ancestral is open.'],
    precise:['Precise location','See your exact spot while you play. A rough location works too.','Request exact coordinates while the app is in use. You can keep your location approximate.'],
    activity:['Physical activity','Count steps. Sense movement.','Use supported step and motion sensors.'],
    bluetooth:['Nearby devices','Talk to paired Bluetooth devices.','Connect to paired Bluetooth devices.'],
    photos:['Photos','See my pictures.','Read photos on this device.'],
    videos:['Videos','See my videos.','Read videos on this device.'],
    music:['Music & audio','Read my sound files.','Read audio files on this device.'],
    media:['Shared storage','Read shared files.','Read shared files where supported.'],
    updates:['Install updates','Ask before installing updates.','Allow installs from Ancestral. You’ll be asked before installing an update.']
  };
  const labels={allowed:'Allowed',limited:'Limited',ask:'Not asked',off:'Off',blocked:'Blocked',
    restricted:'Restricted',unavailable:'Unavailable',unknown:'Unknown',picker:'You choose',composer:'Via text app',prompt:'Ask first'};
  const device=()=>window.AncestralNative;
  const platform=()=>device()?.platform==='ios'?'iOS':typeof device()?.appPermissions==='function'?'Android':'Browser';
  let panel=null,serial=0;
  const live=()=>panel?.root.isConnected&&modal.open;
  const button=(id,text,cls='')=>'<button type="button" data-system="'+id+'" class="'+cls+'">'+text+'</button>';
  function page(title,cls,body=''){
    panel=null;
    showModal(title,'system','<div class="sys '+cls+'">'+body+'</div>',()=>{});
    return modal.querySelector('.sys');
  }
  function appIcon(key){
    const c=document.createElement('canvas');
    c.width=c.height=18;c.setAttribute('aria-hidden','true');
    FarmDevices.appIcon(c,key);return c;
  }
  function link(parent,key,art,title,run,note=''){
    const b=document.createElement('button');
    b.type='button';b.className='sys-link';b.dataset.system=key;
    const label=document.createElement('span'),value=document.createElement('small');
    label.textContent=title;value.textContent=note;
    b.append(art,label,value);b.onclick=run;parent.append(b);
    return b;
  }
  function group(root,title){
    const section=document.createElement('section'),h=document.createElement('h3');
    section.className='sys-group';h.textContent=title;section.append(h);root.append(section);
    return section;
  }
  function family(root){
    // Use the same town panorama as the field kit. The private directory
    // belongs to the device owner, even while playing a different character.
    const landscape=FarmWalks.scene(FarmTowns.here(),FarmDay.time()).canvas;
    landscape.setAttribute('aria-hidden','true');
    const b=document.createElement('button');
    b.type='button';b.dataset.system='family';b.className='sys-family';
    function portrait(){
      b.innerHTML=avatar(state.profile,'sys-portrait')+'<span>'+esc(state.profile.name)+'<small>Profile &amp; family</small></span>';
      b.prepend(landscape);
    }
    portrait();
    let visited=false;
    b.onclick=()=>{visited=true;FarmAdmin.open('family');};
    root.closest('form').addEventListener('farm-resume',()=>{
      if(visited){visited=false;portrait();}
    });
    root.append(b);
  }
  function home(){
    const guest=window.FarmNameless?.active,own=!guest&&!FarmLife.visiting;
    const root=page('System','sys-home');
    if(own)family(root);
    const prefs=document.createElement('section');
    prefs.className='sys-prefs';
    prefs.innerHTML='<label class="sys-grug"><span>Grug<small></small></span><input type="checkbox" id="sys-grug"></label>'+
      '<section class="kit-row sys-order"><h3 id="sys-order"><i aria-hidden="true"></i>Sort apps</h3>'+
      '<div class="kit-switch" role="group" aria-labelledby="sys-order" aria-description="Stars stay first. Pinned apps stay in place.">'+
      button('name','Name')+button('sort','Color')+'</div></section>';
    root.append(prefs);
    if(guest)FarmNameless.system(prefs.querySelector('.sys-grug'));
    const grug=prefs.querySelector('.sys-grug');
    grug.prepend(FarmKit.icon('speech'));
    const name=prefs.querySelector('[data-system=name]'),sort=prefs.querySelector('[data-system=sort]');
    function order(){
      const byColor=FarmDevices.sortByColor;
      name.setAttribute('aria-pressed',String(!byColor));sort.setAttribute('aria-pressed',String(byColor));
      prefs.querySelector('.sys-order').classList.toggle('by-color',byColor);
    }
    name.onclick=()=>{FarmDevices.sortByColor=false;order();};
    sort.onclick=()=>{FarmDevices.sortByColor=true;order();};
    FarmKit.yearRow(prefs,FarmDay.time(),'Year');
    FarmKit.musicRow(prefs,'Music');
    const game=link(prefs,'game',FarmKit.icon('pad'),'Controls',controls);
    const rest=document.createElement('div');rest.className='sys-rest';root.append(rest);
    if(own){
      const access=group(rest,'Access');
      link(access,'permissions',FarmKit.icon('key'),'Permissions',()=>open('permissions'));
      link(access,'connections',FarmKit.icon('system'),'Connections',()=>FarmConnections.open(),'GPT · GitHub');
      // Travel itself already has a home on the phone once unlocked.
      if(!FarmSpaceTime.allowed())link(access,'space',appIcon('spacetime'),'Space Time',space,'Check access');
    }
    const data=own?group(rest,'Saves & updates'):rest;
    if(own){
      link(data,'save',appIcon('saves'),'Game saves',()=>FarmSave.menu());
      link(data,'backup',FarmKit.icon('family'),'Family backup',backup);
    }
    const updates=link(data,'updates',appIcon('updates'),guest?'Update All':'Updates',()=>FarmUpdates.open());
    FarmKit.updateWifiRow(data);
    function showUpdate(){
      const ready=FarmUpdates.ready();
      updates.classList.toggle('sys-ready',ready);
      updates.lastChild.textContent=ready?'Ready':FarmUpdates.version;
    }
    function repaint(){
      grug.querySelector('small').textContent=words('Simple words everywhere','Use plain language across Ancestral');
      game.lastChild.textContent=FarmKit.option('pad')==='left'?'Buttons on left':'Buttons on right';
      if(own){
        root.querySelector('[data-system=save] small').textContent=words('Your world','Save or load');
        root.querySelector('[data-system=backup] small').textContent=words('Notes & ideas','Profiles & notes');
      }
      order();showUpdate();
    }
    FarmGrug.bind(grug.querySelector('input'),repaint);
    root.closest('form').addEventListener('farm-resume',repaint);
    updates.addEventListener('updatebadge',showUpdate);
    repaint();
  }
  function controls(){
    const root=page('Game controls','sys-controls');
    FarmKit.handRow(root);
    FarmKit.controlRows(root);
    link(root,'guide',FarmKit.icon('journal'),'How to play',()=>Homestead.controls());
  }
  function backup(){
    page('Family backup','sys-backup',familyBackup());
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
      ['Flight wallet',()=>FarmAirPass.open(null,space),'access-wallet'],['Back',()=>FarmNavigation.pop()||home(),'access-back']]);
  }
  function open(tab='home'){
    if(tab!=='permissions'||window.FarmNameless?.active||FarmLife.visiting)return home();
    const browser=platform()==='Browser';
    const root=page('Permissions','sys-permissions',
      '<div class="sys-toolbar"><span class="sys-note" role="status">Checking…</span>'+
      button('refresh',words('Check again','Refresh'))+'</div><div class="sys-list"></div>'+
      (browser?'<div class="sys-note">'+words('Change access in site settings.','Manage permissions in the settings for this site.')+'</div>':
        button('settings',words('Open device settings','Manage device permissions'),'sys-primary')));
    panel={root,note:root.querySelector('[role=status]'),list:root.querySelector('.sys-list'),rows:{},selected:''};
    root.onclick=ev=>{
      const key=ev.target.closest('[data-system]')?.dataset.system;
      if(!key)return;
      if(key==='refresh')return refresh();
      if(key==='settings'){
        if(platform()==='iOS')device().appSettings();
        else device().smsSettings();
        return;
      }
      if(key==='request')return request(panel.selected);
      if(!Object.hasOwn(panel.rows,key))return;
      panel.selected=panel.selected===key?'':key;
      draw(key);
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
  const badges={microphone:'record',speech:'messages',camera:'camera',savePhotos:'images',notifications:'watch',
    contacts:'contacts',calendar:'dates',sms:'sms',readSMS:'sms',sendSMS:'sms',smsRole:'sms',location:'roads',
    precise:'globe',activity:'walkies',bluetooth:'phone',photos:'images',videos:'videos',music:'music',media:'field',updates:'updates'};
  function draw(focus){
    if(!live())return;
    const {list,selected,rows}=panel;
    const prior=list.scrollTop;
    if(!focus&&list.contains(document.activeElement))focus=document.activeElement.closest('.sys-entry')?.firstElementChild.dataset.system;
    let count=0;
    list.innerHTML=Object.keys(permissions).filter(key=>Object.hasOwn(rows,key)).map(key=>{
      const [title,short,full]=permissions[key],detail=words(short,full),status=Object.hasOwn(labels,rows[key])?rows[key]:'unknown';
      if(status==='allowed')count++;
      const shown=selected===key;
      const picker=status==='picker';
      const blurb=picker?words('Pick one number at a time.','Choose one phone number at a time from your contacts.'):
        key==='camera'&&platform()==='Android'?words('Take a picture here or in the camera app.','Take photos in Ancestral. The Camera shortcut can also open your camera app.'):
        platform()==='Browser'&&['microphone','camera'].includes(key)?detail+words(' This quick test saves nothing.',' This check turns it on briefly without saving anything.'):detail;
      const hint=status==='blocked'&&platform()!=='Browser'?words(' Change this in device settings.',' To change this, open device settings below.'):'';
      const action=canAsk(key,status)?button('request',key==='smsRole'?words('Pick a text app','Choose SMS app'):words('Ask now','Request access'),'sys-primary'):'';
      return '<div class="sys-entry"><button type="button" data-system="'+key+'" aria-expanded="'+shown+'"><span>'+title+'</span>'+
        '<span class="sys-state sys-'+status+'">'+labels[status]+'</span></button>'+
        (shown?'<div class="sys-detail">'+blurb+hint+action+'</div>':'')+'</div>';
    }).join('');
    for(const row of list.querySelectorAll('[aria-expanded]'))row.prepend(appIcon(badges[row.dataset.system]));
    list.scrollTop=prior;
    panel.note.textContent=list.children.length?count+' of '+list.children.length+' allowed':words('No details.','No permission information available.');
    if(focus){
      const chosen=list.querySelector('[data-system="'+focus+'"]');
      chosen?.focus({preventScroll:true});
      chosen?.parentElement.scrollIntoView({block:'nearest'});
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
    }catch{panel.note.textContent=words('Can’t check. Try again.','Could not check permissions. Try again.');}
  }
  async function request(key){
    if(!live()||!canAsk(key,panel.rows[key]))return;
    const current=panel,native=device();
    current.root.querySelector('[data-system=request]').disabled=true;
    current.note.textContent=words('Waiting…','Waiting for your choice…');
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
        current.note.textContent=words('Check your device settings.','Couldn’t request access. Check device settings.');
      }
    }
  }
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  return {open,refresh,receive};
})();
