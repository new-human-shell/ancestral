// The same two lines appear on the farm and in local phone notifications.
window.BedtimeAlerts = (() => {
  'use strict';
  const notes = [
    {id:'mei', minute:30, body:'Bunny, come to bed!'},
    {id:'ramya', minute:40, body:'Bunny, come see your goyls!'}
  ];
  const supported = () => typeof window.AncestralNative?.bedtime === 'function';
  const nightKey = 'ancestral.bedtime.quiet';
  let schedule = [], previous, status, quietNight;
  try { quietNight = localStorage.getItem(nightKey); } catch {}
  function evening() {
    const d = new Date();
    if (d.getHours()*60+d.getMinutes()<405) d.setDate(d.getDate()-1);
    return d.toDateString();
  }
  function goodnight() {
    quietNight = evening();
    try { localStorage.setItem(nightKey,quietNight); } catch {}
    // Keep both senders in the recurring plan so they return next evening.
    send('goodnight');
  }
  function messages() {return quietNight===evening() ? [] : schedule.map(note => ({...note}));}

  function sync(roles) {
    schedule = notes.filter(note => roles?.[note.id]).map(note => ({
      ...note, name:String(roles[note.id]).trim().slice(0,60)
    }));
    const key = JSON.stringify(schedule);
    if (previous === key) return;
    previous = key;
    send('sync');
  }
  function send(action) {
    if (!supported()) return;
    try {
      window.AncestralNative.bedtime(action,JSON.stringify(schedule));
    } catch {
      update({...status,error:FarmGrug.words('No alert. Open game again.','Could not reach phone notifications. Reopen Ancestral to try again.')});
    }
  }
  function update(result) {
    status = result;
    if (result.quiet) quietNight = evening();
    const panel = document.querySelector('#bedtime-controls');
    if (!panel) return;
    const {words} = FarmGrug;
    const {enabled,allowed,error,tested} = result;
    const blocked = enabled && !allowed, available = schedule.length > 0;
    const message = error || (tested ? 'Test notification sent.' :
      !available ? words('Add Mei or Ramya for reminders.','Add Mei or Ramya to this household to receive bedtime messages.') :
      blocked ? words('Let Ancestral show alerts in phone settings.','Allow Ancestral notifications in your phone settings to see these messages.') :
      enabled && quietNight===evening() ? words('Quiet now. Back tomorrow night.','Quiet for tonight. Reminders return next evening.') :
      enabled ? words('Bedtime alerts on.','Bedtime notifications are on.') : 'Bedtime notifications are off.');
    panel.querySelector('[role=status]').textContent = message;
    const buttons = panel.querySelector('.actions');
    buttons.replaceChildren();
    if (!supported()) return;
    function button(label,action,primary=false) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.className = primary ? 'btn green' : 'btn';
      b.onclick = () => {
        if (action !== 'settings') for (const item of buttons.children) item.disabled = true;
        send(action);
      };
      buttons.append(b);
    }
    if (available && blocked) button('Phone settings','settings',true);
    if (available && enabled && allowed) button('Test now','test',true);
    if (enabled) button('Turn off','disable');
    else if (available) button('Turn on','enable',true);
  }
  function settings() {
    const {words} = FarmGrug;
    const rows = schedule.map(n =>
      '<p><strong>'+esc(n.name)+' · 8:'+n.minute+' pm</strong><br>'+esc(n.body)+'</p>').join('');
    showModal(words('Time for bed','Bedtime notifications'),'bedtime-alerts',
      (rows ? '<div class="panel">'+rows+'</div>' : '')+
      '<p>'+words('Phone reminds you each night, even with game closed. Local time. No text sent.',
        'These characters can send a reminder to this device each evening, even when Ancestral is closed. Times follow your local clock. No SMS is sent.')+'</p>'+
      '<div id="bedtime-controls"><p class="details" role="status">'+words('Checking…','Checking notifications…')+'</p><div class="actions"></div></div>',
      closeModal);
    if (supported()) send('sync');
    else update({error:words('Use phone app for alerts.','Bedtime notifications are available in the Ancestral phone app.')});
  }
  // Pick up a permission change on returning from system settings.
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden && previous !== undefined) send('sync');
  });
  return {sync,goodnight,messages,settings,supported,update};
})();
