'use strict';

// Only the native bridge holds the installation credential and talks to the relay.
const Inbox = (() => {
  const footer = 'This message was sent from the Ancestral app, which is a real actual app made by Jason Wilkes just by whispering into his phone while driving back home from the farm on Dec. 23rd 2026, while Mei and Luna were asleep in the back seat.';
  const calls = new Map();
  const sending = new Set();
  const readRequests = new Map();
  let myPhone = '', statusLoaded = false, statusError = '';
  let activeThread = null, received = [], inboxBefore = null, inboxPages = 0;
  let lastGrants = '';

  const {canonical,normalize:addressKey}=FarmPhoneNumbers;

  function request(action, payload = {}) {
    return new Promise((resolve, reject) => {
      if (!native?.mailRequest) return reject(Error('Update Ancestral to open your inbox.'));
      const id = uid();
      const timeout = setTimeout(() => {
        calls.delete(id);
        reject(Error('The inbox took too long to reply. Try again.'));
      }, 45000);
      calls.set(id, {resolve, reject, timeout});
      try {
        native.mailRequest(id, action, JSON.stringify(payload));
      } catch (e) {
        clearTimeout(timeout);
        calls.delete(id);
        reject(e);
      }
    });
  }

  window.mailResult = (id, ok, result) => {
    const call = calls.get(id);
    if (!call) return;
    calls.delete(id);
    clearTimeout(call.timeout);
    if (ok) call.resolve(result);
    else call.reject(Error(typeof result === 'string' ? result : result?.error || 'Could not reach the inbox.'));
  };

  function readOnce(key, action, payload) {
    if (!readRequests.has(key)) {
      readRequests.set(key, request(action, payload).finally(() => readRequests.delete(key)));
    }
    return readRequests.get(key);
  }

  function grants() {
    try { return JSON.parse(native.smsAccess()); } catch { return {read:false, send:false}; }
  }

  function canText(phone) {
    return /^\+?\d{1,20}$/.test(String(phone || '').replace(/[().\s-]/g,''));
  }

  function currentRecipient() {
    return view.smsRecipient || getPerson(detail);
  }

  function updateDraft(value) {
    if (view.channel === 'sms' && 'smsDraft' in view) {
      view.smsDraft = value;
    } else if (detail) {
      state.drafts[detail] = value;
      save();
    }
  }

  function openCarrier(phone, body = '') {
    phone = addressKey(phone);
    const member = state.members.find(p => addressKey(p.phone) === addressKey(phone));
    const options = {channel:'sms'};
    if (!member) options.smsRecipient = {id:'',name:phone,phone};
    if (!member || body) options.smsDraft = body;
    navigate('messages',member?.id || null,options);
  }

  function composeCarrier(body = '') {
    showModal('New text message','sms-compose',
      input('phone','Recipient number','','Phone number','tel',true,80)
      + '<p id="sms-address-error" class="mail-error" role="status"></p>' + foot('Open conversation'),values => {
        const phone = addressKey(values.get('phone'));
        if (!canText(phone)) {
          $('#sms-address-error').textContent = 'Enter a phone number or numeric short code.';
          return;
        }
        closeModal();
        openCarrier(phone,body);
      });
  }

  function receiveSmsIntent() {
    if (!native?.takeSmsIntent || (modal.open && !window.FarmSMS?.active()) || document.hidden || !FarmFamilyKeys.authorized()) return;
    let intent;
    try { intent = JSON.parse(native.takeSmsIntent()); } catch { return; }
    if (!intent) return;
    const phone = String(intent.phone || '').trim().slice(0,80);
    const body = String(intent.body || '').slice(0,6000);
    if (window.FarmSMS && window.FarmGame?.isOpen() && !FarmLife.visiting && FarmFamilyKeys.authorized()) {
      return FarmSMS.open(phone ? {phone} : null,body);
    }
    if (phone) openCarrier(phone,body);
    else { navigate('messages'); composeCarrier(body); }
  }
  window.smsIntentAvailable = receiveSmsIntent;

  function roleButton(access) {
    return access.roleAvailable && !access.roleHeld
      ? btn('Make Ancestral my SMS app','sms-role','','small') : '';
  }

  function otherTexts() {
    const list = $('#sms-other-list');
    if (!list || !list.parentElement.open) return;
    try {
      const senders = JSON.parse(native.smsSenders());
      if (!Array.isArray(senders)) throw Error();
      const known = new Set(state.members.map(p => addressKey(p.phone)));
      const rows = senders.filter(s => s.phone && !known.has(addressKey(s.phone)));
      list.innerHTML = rows.length ? rows.map(s =>
        '<button type="button" class="sms-sender" data-act="sms-thread" data-id="'+escAttr(s.phone)+'"><strong>'
        +esc(s.phone)+'</strong><small>'+esc(new Date(s.time).toLocaleDateString())+(s.unread?' · Unread':'')+'</small></button>'
      ).join('') : '<p class="muted">No texts from other numbers.</p>';
    } catch { list.textContent = 'Android couldn’t load your texts.'; }
  }

  const smsRoleNote = '<p class="muted details">The default app gets all your texts. Ancestral handles plain texts only. For photos, group messages or RCS, keep your usual messaging app.</p>';

  function carrierPanel() {
    const access = grants();
    lastGrants = JSON.stringify(access);
    if (!access.roleAvailable && !access.roleHeld) return '';
    return '<section class="panel"><div class="region-head"><h3>Phone texts</h3>'+textBtn('New text','sms-new')+'</div>'
      + (access.roleHeld ? '<p class="muted">Ancestral is your default SMS app.</p>' : '')
      + '<details id="sms-default" class="mail-options"><summary>Default SMS app</summary>'+smsRoleNote
      + (access.roleHeld ? '' : '<div class="actions">'+roleButton(access)+'</div>')+'</details>'
      + (access.roleHeld && access.read && native?.smsSenders
        ? '<details id="sms-other" class="mail-options"><summary>Texts from other numbers</summary><div id="sms-other-list"></div></details>' : '')
      + '</section>';
  }

  function setup() {
    const setupForm = input('phone','Your mobile number',state.profile.phone,'+1 …','tel',true,80)
      + '<p class="muted">On your old device, open Messages in Ancestral and choose Show recovery key. Enter that key here.</p>'
      + input('recovery','Inbox recovery key','','Enter your saved key','password',true,128)
      + '<p id="mail-claim-error" class="mail-error" role="status"></p>' + foot('Restore inbox');
    showModal('Restore a phone inbox','mail-claim',setupForm,async values => {
      const form = $('#editor'), submit = form.querySelector('button[type=submit]');
      if (submit.disabled) return;
      const phone = canonical(values.get('phone'));
      const error = form.querySelector('#mail-claim-error');
      if (!phone) { error.textContent = 'Enter your mobile number, including the country code outside the US or Canada.'; return; }
      const recoveryKey = String(values.get('recovery') || '').trim();
      if (!/^[A-Za-z0-9_-]{32,128}$/.test(recoveryKey)) { error.textContent = 'Enter your original inbox recovery key.'; return; }
      submit.disabled = true;
      submit.textContent = 'Opening…';
      error.textContent = '';
      try {
        const result = await request('claim', {phone,recoveryKey});
        myPhone = result.phone;
        statusLoaded = true;
        statusError = '';
        if (form.isConnected) closeModal();
        if (tab === 'messages') render();
        toast('Inbox opened for ' + myPhone);
      } catch (e) {
        error.textContent = e.message;
        submit.disabled = false;
        submit.textContent = 'Restore inbox';
      }
    });
  }

  async function showRecovery() {
    try {
      const result = await request('recovery');
      if (tab !== 'messages' || modal.open) return;
      showModal('Inbox recovery key','mail-key',
        '<p>Save this key to reopen the inbox for ' + esc(myPhone) + ' after reinstalling. Anyone with it can read your messages.</p>'
        + '<p id="mail-key"><code>' + esc(result.recoveryKey) + '</code></p>'
        + '<div class="form-foot"><button class="btn green" type="submit">Done</button></div>',closeModal);
    } catch (e) { toast(e.message); }
  }

  function editFooter() {
    const {words}=FarmGrug;
    showModal(words('Sign texts','Text signature'),'sms-footer',
      '<label class="mail-footer"><input type="checkbox" name="enabled" ' + (state.settings.smsFooterEnabled === false ? '' : 'checked')
      + '> '+words('Add these words to my texts','Add a footnote to phone texts')+'</label><label class="field"><span>'+words('My words','Footnote text')+'</span><textarea name="footer" maxlength="1200">'
      + esc(state.settings.smsFooter ?? footer) + '</textarea></label>' + foot(), values => {
        state.settings.smsFooterEnabled = values.has('enabled');
        state.settings.smsFooter = String(values.get('footer') || '').trim();
        save(); closeModal(); render(); toast('Text signature saved');
      });
  }

  function inboxHeader() {
    const links = '<div class="actions">' + (window.FarmMail ? btn('Message history','mail-home','','green') : '')
      + btn('Manage players','mail-invites','','small') + '</div>';
    if (!statusLoaded && !statusError) return links + '<p>Opening your inbox…</p>';
    if (statusError) return links + '<p class="mail-error">' + esc(statusError) + '</p>' + textBtn('Try again','mail-refresh');
    if (myPhone) return '<h3>Your inbox · Ancestral</h3><p>' + esc(myPhone) + '</p>' + links + textBtn('Show recovery key','mail-key');
    return '<h3>Messages in Ancestral</h3>' + links + textBtn('Restore a phone inbox','mail-setup');
  }

  function readId(peer, account = myPhone) {
    try { return Number(localStorage.getItem('ancestral.mail.read.' + account + '.' + peer)) || 0; } catch { return 0; }
  }

  function markFarmRead(account,peer,id) {
    if (Number.isSafeInteger(id) && id > readId(peer,account)) {
      try {localStorage.setItem('ancestral.mail.read.' + account + '.' + peer, String(id));} catch {}
    }
  }

  // Deliver received words in order, sharing the conversation's existing read position.
  // The relay pages newest-first, so keep a bounded batch of the oldest unread messages.
  async function farmMessages(number, stillOpen) {
    const peer = canonical(number);
    if (!peer) return null;
    const {phone:account} = await readOnce('status','status',{});
    if (!account || !stillOpen()) return null;
    const seen = readId(peer,account);
    let before = null, latest = null, unread = [], more = false;
    do {
      const page = await readOnce('thread/' + peer + '/' + before,'thread',before ? {peer,before} : {peer});
      if (!stillOpen()) return null;
      const rows = page.messages;
      if (!Array.isArray(rows)) throw Error('Invalid thread response.');
      const incoming = rows.filter(m => m.from === peer && m.to === account && Number.isSafeInteger(m.id) && typeof m.body === 'string');
      if (!latest && incoming.length) latest = incoming[incoming.length-1];
      const newer = incoming.filter(m => m.id > seen);
      if (newer.length) {
        unread = newer.concat(unread);
        if (unread.length > 32) {unread.length = 32;more = true;}
      }
      if (latest && rows.length && rows[0].id <= seen) break;
      const next = page.nextBefore;
      if (!Number.isSafeInteger(next) || next < 1 || before !== null && next >= before) break;
      before = next;
    } while (stillOpen());
    return {account,peer,unread:unread.length>0,more,messages:unread.length ? unread : latest ? [latest] : []};
  }

  function members() {
    const people = state.members.filter(p => !p.pet);
    if (!people.length) return empty('message','Add someone to write to','Choose who belongs in your conversations.',btn('+ Add family member','add-person','','green'));
    const incoming = new Map(received.map(item => [item.peer, item]));
    return people.map(p => {
      const peer = canonical(p.phone), request = incoming.get(peer);
      const unread = request && request.lastId > readId(peer);
      return '<button class="panel click-card contact-row" data-act="open-chat" data-id="' + escAttr(p.id) + '">' + avatar(p)
        + '<div><h3>' + esc(p.name) + '</h3><p class="muted">' + esc(p.phone || 'Add phone number') + '</p>'
        + (unread ? '<small>New message</small>' : '') + '</div><span>›</span></button>';
    }).join('');
  }

  function requests() {
    const known = new Set(state.members.map(p => canonical(p.phone)));
    const waiting = received.filter(item => !known.has(item.peer));
    const list = waiting.map(item => '<div class="settings-line"><span>' + esc(item.peer) + '</span>'
      + btn('Add &amp; read','mail-add',item.peer,'small') + '</div>').join('');
    const older = inboxBefore ? textBtn('Load more senders','mail-inbox-older') : '';
    return list || older ? '<section class="panel mail-requests"><h3>Message requests</h3>'
      + (list ? '<p class="muted details">Add a sender to open their conversation.</p>' : '') + list + older + '</section>' : '';
  }

  function listPage() {
    return pageHead('Messages','',textBtn('Text signature','sms-footer')) + '<div id="mail-account" class="panel">' + inboxHeader()
      + '</div>'+carrierPanel()+'<div id="mail-requests">' + requests() + '</div><p id="mail-list-error" class="mail-error" role="status"></p>'
      + '<div id="mail-members">' + members() + '</div>';
  }

  function threadState(peer) {
    if (activeThread?.peer !== peer) {
      activeThread = {peer, rows:new Map(), before:null, pages:0, registered:null, error:''};
    }
    return activeThread;
  }

  function cloudStatus(thread) {
    if (statusError) return esc(statusError)+' '+textBtn('Switch to Phone text','mail-channel','sms');
    if (!myPhone) return statusLoaded ? 'To text them now, tap Phone text. Have an old Ancestral inbox? Restore it below.' : 'Opening your inbox…';
    if (!thread.peer) return 'Edit the phone number to include its country code.';
    if (thread.error) return esc(thread.error) + ' ' + textBtn('Retry','mail-refresh');
    if (thread.registered === false) return 'This number has no Ancestral inbox. Invite them below or choose Phone text.';
    if (thread.registered === true) return 'This number has an Ancestral inbox.';
    return 'Checking this number’s inbox…';
  }

  function cloudLog(thread) {
    const items = [...thread.rows.values()].sort((a,b) => a.id - b.id);
    if (!items.length) return myPhone && thread.pages ? '<p class="muted">No Ancestral messages yet.</p>' : '';
    return (thread.before ? textBtn('Earlier messages','mail-older') : '') + items.map(m => bubble(m.body,m.from===myPhone,m.at,'Ancestral')).join('');
  }

  function bubble(body, outgoing, timestamp, label) {
    if(label==='Ancestral'&&/^\[Ancestral house key v1\] (jason|mei|ramya) [a-f0-9]{64}$/.test(body))body=outgoing?'House key invitation sent. Share the private code by SMS.':'House key invitation received. Check your SMS for the private code, then open the farm’s Visit menu.';
    return '<div class="bubble' + (outgoing ? ' out' : '') + '">' + esc(body) + '<small>'
      + esc(new Date(timestamp).toLocaleString()) + ' · ' + esc(label) + '</small></div>';
  }

  function smsOptions(access, id) {
    if (access.composerOnly) return '<details class="mail-options"><summary>Text options</summary>'
      + textBtn('Edit text signature','sms-footer') + '</details>';
    const read = access.read ? '' : btn('Allow SMS history','request-sms','read','small');
    const send = access.send ? '' : btn('Allow sending here','request-sms','send','small');
    return '<details class="mail-options"><summary>SMS options</summary><div class="actions">'
       + read + send + roleButton(access) + btn(access.roleHeld?'Open another SMS app':'Open SMS app','open-sms',id,'small') + '</div>'
      + textBtn('Edit text signature','sms-footer')
      + (access.roleAvailable && !access.roleHeld ? smsRoleNote : '') + '</details>';
  }

  function threadPage(p) {
    const access = grants();
    if (!view.channel) view.channel = state.settings.chatChannels?.[p.id] || (access.roleHeld ? 'sms' : 'app');
    const sms = view.channel === 'sms', peer = canonical(p.phone), thread = threadState(peer);
    const temporary = !!view.smsRecipient;
    lastGrants = JSON.stringify(access);
    const heading = btn('Messages','all-messages','','small plain back') + '<div class="chat-head">' + (temporary ? '' : avatar(p))
      + '<div><h2>' + esc(p.name) + '</h2><p class="muted">' + (temporary ? 'Phone text' : esc(p.phone || 'No phone number yet')) + '</p></div>'
      + (temporary ? btn('Add to family','sms-add',p.phone,'small') : btn('Edit','edit-person',p.id,'small')) + '</div>';
    if (!p.phone) return heading + empty('message','Add a phone number','Choose a contact or enter their phone number.',btn('Edit profile','edit-person',p.id,'green'));
    const channels = '<div class="mail-channels" role="group" aria-label="Message service">'
      + ['app','sms'].map(channel => {
        const chosen = sms === (channel === 'sms');
        return '<button type="button" class="btn small' + (chosen ? ' green' : '') + '" data-act="mail-channel" data-id="' + channel
          + '" aria-pressed="' + chosen + '">' + (channel === 'app' ? 'Ancestral' : 'Phone text') + '</button>';
      }).join('') + '</div>';
    const status = !sms ? cloudStatus(thread) : access.send ? 'You’ll confirm before sending a text from this phone.'
      : 'Review and send this text in your messaging app.';
    const footerText = state.settings.smsFooterEnabled === false ? '' : state.settings.smsFooter ?? footer;
    const options = sms ? smsOptions(access,p.id) : '';
    const composeLabel = sms && access.composerOnly ? 'Continue to Messages' : sms ? access.send ? 'Send SMS' : 'Continue to SMS app' : !myPhone && statusLoaded ? 'Restore a phone inbox' : thread.registered===false ? 'Invite to Ancestral' : 'Send in Ancestral';
    const compose = !sms || canText(p.phone);
    const draftOnly = !sms && !myPhone;
    const draft = sms && 'smsDraft' in view ? view.smsDraft : state.drafts[p.id] || '';
    return heading + (temporary ? '' : channels) + '<p class="mail-status" id="mail-status">' + status + '</p>' + options
      + '<div class="chat-log" id="chat-log">' + (sms ? '' : cloudLog(thread)) + '</div>' + (compose ? '<div class="sms-compose">'
      + '<label class="field"><span>' + (draftOnly ? 'Draft on this device' : 'Write a message') + '</span><textarea id="sms-body" maxlength="' + (sms ? 6000 : 4096)
      + '" placeholder="Write a message…">' + esc(draft) + '</textarea></label>'
      + (sms && footerText ? '<details class="mail-options"><summary>Text signature included</summary><p>' + esc(footerText) + '</p></details>' : '')
      + '<div class="actions"><button type="button" class="btn green" '+(!sms && !statusLoaded ? 'hidden ' : '')+'data-act="send-message" data-id="' + escAttr(p.id) + '"'
      + (!sms && sending.has(peer) ? ' disabled' : '') + '>' + (sending.has(peer) && !sms ? 'Sending…' : composeLabel) + '</button></div></div>' : '<p class="muted">This sender uses a name and cannot receive SMS replies.</p>');
  }

  function page() {
    const p = currentRecipient();
    if (p && p.id !== 'self') return threadPage(p);
    detail = null;
    return listPage();
  }

  function refreshSms(scroll) {
    const log = $('#chat-log'), p = currentRecipient(), access = grants();
    if (!p?.phone || !log || !access.read) return;
    try {
      const rows = JSON.parse(native.thread(p.phone));
      if (!Array.isArray(rows)) throw Error();
      log.innerHTML = rows.length ? rows.reverse().map(m => bubble(m.body,m.type!==1,m.time,
        m.type===5 ? 'SMS · Failed' : m.type===4 || m.type===6 ? 'SMS · Pending' : 'SMS')).join('')
        : '<p class="muted">No texts with this number yet.</p>';
      if (access.roleHeld && native.markSmsRead && !document.hidden && !modal.open) {
        const latest = rows.filter(m=>m.type===1).at(-1);
        if (latest && log.dataset.readId !== String(latest.id)) {
          log.dataset.readId = String(latest.id);
          native.markSmsRead(p.phone);
        }
      }
      if (scroll) main.scrollTop = main.scrollHeight;
    } catch {
      log.innerHTML = '<p>Could not load this conversation.</p>' + btn('SMS settings','sms-settings','','small');
    }
  }

  async function refresh(older=false, scroll=false) {
    if (tab !== 'messages') return;
    if (currentRecipient() && view.channel === 'sms') { refreshSms(scroll); return; }
    if (!statusLoaded) {
      try {
        const result = await readOnce('status','status',{});
        myPhone = result.phone || '';
        statusLoaded = true; statusError = '';
        if (tab === 'messages' && view.channel !== 'sms') render();
      } catch (e) {
        statusError = e.message;
        if (tab === 'messages' && !detail && $('#mail-account')) $('#mail-account').innerHTML = inboxHeader();
        if (tab === 'messages' && detail && view.channel !== 'sms' && $('#mail-status')) $('#mail-status').innerHTML = cloudStatus(activeThread);
      }
      return;
    }
    if (!myPhone) return;
    if (!detail) { await refreshList(older); return; }
    const p = getPerson(detail), peer = canonical(p?.phone);
    if (!peer) return;
    const thread = threadState(peer), log = $('#chat-log');
    const before = older ? thread.before : null;
    if (older && !before) return;
    try {
      const result = await readOnce('thread/' + peer + '/' + before,'thread',before ? {peer,before} : {peer});
      if (!log || !log.isConnected || activeThread !== thread) return;
      for (const m of result.messages) thread.rows.set(m.id,m);
      if (older || !thread.pages) thread.before = result.nextBefore;
      thread.pages++;
      thread.registered = result.registered;
      const submit = document.querySelector('[data-act=send-message]');
      if (submit && !sending.has(peer)) submit.textContent = thread.registered ? 'Send in Ancestral' : 'Invite to Ancestral';
      thread.error = '';
      const seen = result.messages.filter(m => m.from === peer).at(-1)?.id || 0;
      if (seen > readId(peer)) { try { localStorage.setItem('ancestral.mail.read.' + myPhone + '.' + peer, String(seen)); } catch {} }
      const distance = main.scrollHeight - main.scrollTop - main.clientHeight;
      const height = main.scrollHeight;
      const sameLog = log.innerHTML === cloudLog(thread);
      if (!sameLog) log.innerHTML = cloudLog(thread);
      if (older && !sameLog) main.scrollTop += main.scrollHeight - height;
      else if (scroll || (!older && (thread.pages===1 || distance < 50))) main.scrollTop = main.scrollHeight;
    } catch (e) {
      if (!log?.isConnected) return;
      thread.error = e.message;
    }
    if (log?.isConnected && $('#mail-status')) $('#mail-status').innerHTML = cloudStatus(thread);
  }

  async function refreshList(older) {
    const container = $('#mail-requests'), before = older ? inboxBefore : null;
    if (!container || (older && !before)) return;
    try {
      const result = await readOnce('inbox/' + before,'inbox',before ? {before} : {});
      if (!container.isConnected) return;
      const peers = new Map(received.map(t => [t.peer,t]));
      for (const item of result.threads) {
        if (!peers.has(item.peer) || item.lastId >= peers.get(item.peer).lastId) peers.set(item.peer,item);
      }
      received = Array.from(peers.values()).sort((a,b) => b.lastId-a.lastId);
      if (older || inboxPages <= 1) inboxBefore = result.nextBefore;
      inboxPages = older ? inboxPages + 1 : Math.max(inboxPages,1);
      container.innerHTML = requests();
      $('#mail-members').innerHTML = members();
      $('#mail-list-error').textContent = '';
    } catch (e) {
      if (container.isConnected) $('#mail-list-error').innerHTML = esc(e.message) + ' ' + textBtn('Retry','mail-refresh');
    }
  }

  function smsText(body) {
    const suffix = state.settings.smsFooterEnabled === false ? '' : (state.settings.smsFooter ?? footer).trim();
    return body && suffix ? body + '\n\n' + suffix : body;
  }

  function openSms(id, body) {
    const p = getPerson(id) || view.smsRecipient;
    if (!p?.phone) return toast('Add a phone number first');
    if (native) native.openSms(p.phone, smsText(body));
    else toast('SMS is available in the Android app.');
  }

  function sendSms(p, body) {
    const composed = smsText(body);
    if (composed.length > 6000) return toast('Shorten this SMS or its footnote to fit 6,000 characters.');
    if (!native || !grants().send) return openSms(p.id,body);
    const recipient = esc(p.name + ' (' + p.phone + ')');
    showModal('Send SMS?','confirm','<p>From this phone to ' + recipient + '</p>'
      + '<div class="sms-preview" tabindex="0">' + esc(composed) + '</div>'
      + '<p class="muted">Carrier charges may apply.</p>' + foot('Send SMS'), () => {
      closeModal();
      const result = native.sendSms(p.phone,composed);
      if (result !== 'Submitted to Android') return toast(result);
      updateDraft(''); render();
      toast('Sent to Android. Delivery isn’t confirmed.');
      setTimeout(() => { if (detail === p.id && view.channel === 'sms') refresh(false,true); },1200);
    });
  }

  async function send(p) {
    if (!p?.phone) return;
    if (view.channel !== 'sms' && !myPhone) {
      if (!statusLoaded) return toast(statusError || 'Opening your inbox…');
      return setup();
    }
    if (view.channel !== 'sms' && activeThread?.registered===false) return invitePerson(p.id);
    const body = ($('#sms-body')?.value || '').trim();
    if (!body) return toast('Write a message first');
    if (view.channel === 'sms') return sendSms(p,body);
    const peer = canonical(p.phone);
    if (!peer) return toast('Edit the contact and include their country code.');
    if (body.length > 4096) return toast('Ancestral messages can have up to 4,096 characters.');
    if (sending.has(peer)) return;
    const tracking = 'ancestral.mail.send.' + myPhone + '.' + peer;
    const button = document.querySelector('[data-act="send-message"]');
    sending.add(peer);
    if (button) { button.disabled = true; button.textContent = 'Sending…'; }
    try {
      // A lost reply, app restart or retry must not deliver the same draft twice.
      const pending = JSON.parse(localStorage.getItem(tracking) || 'null');
      const clientId = pending?.body === body ? pending.clientId : uid();
      localStorage.setItem(tracking,JSON.stringify({clientId,body}));
      const result = await request('send',{peer,body,clientId});
      if (state.drafts[p.id]?.trim() === body) {
        delete state.drafts[p.id];
        save();
        if (detail === p.id && $('#sms-body')?.value.trim() === body) $('#sms-body').value = '';
      }
      localStorage.removeItem(tracking);
      if (activeThread?.peer === peer) {
        activeThread.rows.set(result.message.id,result.message);
        activeThread.registered = result.registered;
      }
      if (tab === 'messages' && detail === p.id && view.channel !== 'sms') {
        render();
      }
      toast(result.registered ? 'Sent in Ancestral.' : 'No phone inbox. Use an invitation instead.');
    } catch (e) {
      toast(e.message);
      if (button?.isConnected && $('#mail-status')) $('#mail-status').textContent = 'Your draft is here. ' + e.message;
    } finally {
      sending.delete(peer);
      if (tab === 'messages' && detail === p.id && view.channel !== 'sms') {
        const current = document.querySelector('[data-act="send-message"]');
        if (current) { current.disabled = false; current.textContent = 'Send in Ancestral'; }
      }
    }
  }

  function action(act, id) {
    switch (act) {
      case 'mail-channel':
        const channel = id === 'sms' ? 'sms' : 'app';
        if (channel === view.channel) break;
        navigate('messages',detail,{...view,channel});
        if (detail) {
          (state.settings.chatChannels ||= {})[detail] = view.channel;
          save();
        }
        break;
      case 'sms-role': native?.requestSmsRole?.(); break;
      case 'sms-new': composeCarrier(); break;
      case 'sms-thread': openCarrier(id); break;
      case 'sms-add': personEditor('',id,{channel:'sms',smsDraft:view.smsDraft || ''}); break;
      case 'mail-invite-person': invitePerson(detail); break;
      case 'mail-invites': FarmFamilyKeys.open(); break;
      case 'mail-home': window.FarmMail.open(); break;
      case 'mail-setup': setup(); break;
      case 'mail-key': showRecovery(); break;
      case 'mail-older': case 'mail-inbox-older': refresh(true); break;
      case 'mail-refresh': refresh(); break;
      case 'mail-add': personEditor('',id); break;
      case 'sms-footer': editFooter(); break;
      case 'request-sms': native ? native.requestSms(id) : toast('SMS is available on Android'); break;
      case 'sms-settings': native?.smsSettings(); break;
      case 'open-sms': openSms(id,$('#sms-body')?.value.trim() || ''); break;
      case 'send-message': send(currentRecipient()); break;
    }
  }

  window.smsChanged = () => {
    window.dispatchEvent(new Event('ancestral-sms-changed'));
    if (tab !== 'messages' || modal.open || document.hidden) return;
    if (lastGrants !== JSON.stringify(grants())) render();
    else {refresh();otherTexts();}
  };
  document.addEventListener('toggle',e=>{if(e.target.id==='sms-other')otherTexts();},true);
  return {page,refresh,action,openSms,updateDraft,receiveSmsIntent,farmMessages,markFarmRead,houseRequest:request};
})();
