/* A person's voice is inert family data. Only an explicit request opens the model transport. */
const FarmVoice = (() => {
  'use strict';
  const length = value => Array.from(value).length;
  const clip = (value,limit) => Array.from(String(value || '')).slice(0,limit).join('');
  const lineKey = line => line.normalize('NFC').toLowerCase().replace(/\s+/gu,' ');
  const drafts = new Map();

  function checkedLines(raw) {
    if (!Array.isArray(raw) || raw.length < FarmVoiceSpec.minLines || raw.length > FarmVoiceSpec.maxLines) return null;
    const seen = new Set(), result = [];
    for (const entry of raw) {
      if (typeof entry !== 'string' || /[\u0000-\u001f\u007f-\u009f]/u.test(entry)) return null;
      const line = entry.trim(), key = lineKey(line);
      if (!line || length(line) > FarmVoiceSpec.maxLine || seen.has(key)) return null;
      seen.add(key);
      result.push(line);
    }
    return result;
  }

  function normalize(raw) {
    if (!raw || raw.version !== 1 || typeof raw.guidance !== 'string' || !raw.guidance.trim()) return null;
    const lines = checkedLines(raw.lines);
    return lines && {version:1,guidance:raw.guidance.trim(),lines};
  }

  function reply(text, person) {
    if (typeof text !== 'string' || text.length > 40000) return null;
    const body = text.trim();
    // Allow a handoff or a model to wrap a single answer. Never choose
    // between multiple objects, or extract an object from a larger payload.
    const fence = body.match(/^[^`[\]{}]*```(?:json)?\s*([\s\S]+?)\s*```[^`[\]{}]*$/i);
    const answer = (fence ? fence[1] : body).match(/^[^`[\]{}]*(\{[\s\S]*\})[^`[\]{}]*$/);
    if (!answer) return null;
    try {
      const data = JSON.parse(answer[1]);
      if (!data || data.version !== 1 || data.personId !== person.id || data.personName !== person.name ||
          Object.keys(data).some(k => !['version','personId','personName','lines'].includes(k))) return null;
      return checkedLines(data.lines);
    } catch {return null;}
  }

  function context(person,guidance) {
    return {personId:person.id,personName:person.name,relationship:person.relation,age:currentAge(person),
      likes:clip(person.likes,360),knows:clip(person.knows,360),skills:clip(person.skills,360),
      listenerName:state.profile.name,guidance};
  }

  // The Android WebView has a serial worker. Release a dismissed request
  // before another editor has to wait behind it. Only cancel on bridges supporting a request ID.
  // A global cancel could interrupt a different operation.
  const canStop = () => window.Plan?.cancelVoiceByID===true ||
    (native && !native.platform && !window.Plan?.label && !window.Plan?.manual);
  function command(type,payload,active,stop) {
    return new Promise((resolve,reject) => {
      const requestId = uid();
      const writing = type === 'generateVoice';
      let done = false;
      function finish() {
        done = true;
        clearTimeout(timer);
        document.removeEventListener('visibilitychange',schedule);
        observer.disconnect();
        if (stop) stop.onclick = null;
        window.removeEventListener('plan-result',receive);
      }
      function abandon(reason) {
        if (done) return;
        finish();
        if (writing && canStop()) {
          try {window.Plan.command('cancelVoice',JSON.stringify({requestId}));} catch {}
        }
        reject(Error(reason));
      }
      function receive({detail}) {
        if (detail?.type !== type || detail.requestId !== requestId) return;
        finish();
        resolve(detail);
      }
      const timeout = type === 'voiceAccount' ? 30000 : window.Plan?.manual ? 1200000 :
        type === 'voiceLogin' ? 620000 : 190000;
      const deadline = Date.now()+timeout;
      let timer;
      function schedule() {
        clearTimeout(timer);
        // Android delivers queued replies on resume. Give them a chance to
        // arrive before declaring a timeout after a long trip to the browser.
        if (!document.hidden) timer = setTimeout(() => abandon(writing ? 'The agent did not reply in time.' :
          'The account check timed out. Reopen the voice editor to try again.'),Math.max(5000,deadline-Date.now()));
      }
      document.addEventListener('visibilitychange',schedule);
      schedule();
      const observer = new MutationObserver(() => {if (!active()) abandon('Canceled.');});
      observer.observe(modal,{childList:true,subtree:true,attributeFilter:['open']});
      if (stop) stop.onclick = () => abandon('Stopped writing greetings.');
      window.addEventListener('plan-result',receive);
      const failed = () => abandon('The agent connection is unavailable. Try again.');
      try {
        const result = window.Plan.command(type,JSON.stringify({...payload,requestId}));
        if (result?.catch) result.catch(failed);
      } catch {failed();}
    });
  }

  function edit(person,talk) {
    const draftKey = 'ancestral.voiceDraft.v1.' + person.id;
    let draft = drafts.get(draftKey);
    if (draft == null) {
      try {draft = localStorage.getItem(draftKey);} catch {}
    }
    showModal('Teach ' + esc(person.name) + '’s voice','farm-voice',
      '<label class="field"><span>How do they talk to you?</span><textarea name="guidance" rows="4" ' +
      'placeholder="What do they call you? Give an example in their own words."></textarea></label>' +
      '<button type="button" class="textbtn" id="farm-voice-draft" hidden>Resume unsaved note</button>' +
      '<div class="actions"><button type="submit" class="btn green" id="farm-voice-add">Save note</button>' +
      '<button type="button" class="btn" id="farm-voice-generate" hidden>Generate greetings</button>' +
      '<button type="button" class="btn" id="farm-voice-stop" hidden>Stop</button>' +
      '<button type="button" class="btn" id="farm-voice-connect" hidden>Connect ChatGPT</button></div>' +
      '<p id="farm-voice-status" role="status" aria-live="polite"></p>' +
      '<details id="farm-voice-history"><summary></summary><div class="voice-history-body"></div></details>' +
      '<p class="muted">Your agent gets just the new description or the latest saved note, plus your names, their relationship, age, interests and skills.</p>' +
      '<button type="button" class="textbtn" id="farm-voice-back">Back to conversation</button>',saveNote);
    const field = modalContent.querySelector('[name=guidance]'), status = $('#farm-voice-status');
    const send = $('#farm-voice-generate'), connect = $('#farm-voice-connect'), add = $('#farm-voice-add');
    const stop = $('#farm-voice-stop');
    const resume = $('#farm-voice-draft'), history = $('#farm-voice-history');
    const active = () => modal.open && field.isConnected && dialogKind === 'farm-voice';
    let account = null, selected = -1, waiting = false, generating = false;
    let retry = false, unsaved = null, reconnect = false;
    let selectedNote = null, showTrash = false, activeCount = 0, playable = [];
    // Older editors sometimes left a copy of already-submitted guidance in this slot.
    if (draft && (draft === person.voice?.guidance || FarmVoiceHistory.notes(person).some(n => n.text === draft))) draft = '';

    function keepDraft(value) {
      draft = value;
      if (value) drafts.set(draftKey,value); else drafts.delete(draftKey);
      try {
        if (value) localStorage.setItem(draftKey,value); else localStorage.removeItem(draftKey);
      } catch {}
    }
    function member() {
      const current = getPerson(person.id);
      if (!current || current.name !== person.name) throw Error('This profile changed. Reopen their conversation.');
      return current;
    }
    function renderHistory(current) {
      const notes = FarmVoiceHistory.notes(current);
      const trashed = notes.filter(n => n.deletedAt).length;
      activeCount = notes.length - trashed;
      history.querySelector('summary').textContent = 'Voice history (' + activeCount + ')';
      const visible = notes.filter(n => Boolean(n.deletedAt) === showTrash);
      const rows = visible.map(note => {
        const chosen = selectedNote === note.id;
        const date = note.createdAt ? new Date(note.createdAt).toLocaleString() : 'Earlier description';
        const action = showTrash
          ? '<button type="button" class="btn small" id="farm-voice-restore">Restore note</button>'
          : '<button type="button" class="btn small" id="farm-voice-trash"><span aria-hidden="true">🗑</span> Move to trash</button>';
        return '<li><button type="button" class="voice-history-row" data-note-id="' + escAttr(note.id) +
          '" aria-expanded="' + chosen + '"><small>' + esc(date) + '</small><span class="farm-voice-note-text">' +
          esc(note.text) + '</span></button>' + (chosen ? action : '') + '</li>';
      });
      playable = FarmVoiceHistory.available(notes, current.voiceHistory || []);
      const greetings = !showTrash && playable.length > 1
        ? '<h3>Saved greetings</h3><ol>' + playable.map((entry,index) =>
          '<li><span>“' + esc(entry.lines[0]) + '”</span><br>' +
          (index === playable.length - 1 ? '<small>In use</small>' :
            '<button type="button" class="btn small" data-voice-version="' + index + '">Use these greetings</button>') +
          '</li>').reverse().join('') + '</ol>' : '';
      history.querySelector('.voice-history-body').innerHTML = greetings +
        '<button type="button" id="farm-voice-show-trash" class="textbtn">' +
        (showTrash ? 'Back to active notes' : 'Trash (' + trashed + ')') + '</button>' +
        (rows.length ? '<ol>' + rows.join('') + '</ol>' : '<p class="muted">' +
        (showTrash ? 'Trash is empty.' : 'No active voice notes.') + '</p>');
    }
    function controls() {
      const hasNew = Boolean(field.value.trim());
      resume.hidden = !draft || Boolean(field.value);
      resume.disabled = generating;
      stop.hidden = !(generating && canStop());
      send.hidden = !account?.connected || !stop.hidden;
      connect.hidden = !window.Plan || (!!account?.connected && !reconnect);
      connect.textContent = window.Plan?.label ? 'Connect agent' : reconnect ? 'Reconnect ChatGPT' :
        account?.signedIn ? 'Enable ChatGPT plan access' : 'Connect ChatGPT';
      send.textContent = unsaved ? 'Retry save' : window.Plan?.manual ? 'Prepare ChatGPT request' :
        hasNew ? 'Save & generate greetings' : retry && !generating ? 'Retry greetings' : 'Generate greetings';
      send.disabled = waiting || !(hasNew || activeCount);
      add.disabled = generating || !hasNew;
      connect.disabled = waiting;
      field.readOnly = generating;
      for (const action of history.querySelectorAll('[data-voice-version],#farm-voice-trash,#farm-voice-restore'))
        action.disabled = generating;
    }
    function appendPending() {
      const current = member();
      const text = field.value.trim();
      if (!text) return current;
      const updated = FamilyAgent.saveVoiceData(current,FarmVoiceHistory.add(current,text));
      field.value = '';
      keepDraft('');
      showTrash = false;
      selectedNote = null;
      renderHistory(updated);
      controls();
      return updated;
    }
    function saveNote() {
      if (generating || !field.value.trim()) return;
      try {
        appendPending();
        status.textContent = 'Note saved to voice history.';
        field.focus();
      } catch (e) {status.textContent = e.message;}
    }
    history.onclick = event => {
      const button = event.target.closest('button');
      if (!button) return;
      try {
        let current = member();
        if (button.id === 'farm-voice-show-trash') {
          showTrash = !showTrash;
          selectedNote = null;
        } else if (button.hasAttribute('data-voice-version')) {
          if (generating) return;
          const entry = playable[Number(button.dataset.voiceVersion)];
          const updated = FamilyAgent.saveVoiceData(current,FarmVoiceHistory.restore(current,entry));
          talk(updated);
          return;
        } else if (button.dataset.noteId) {
          selectedNote = selectedNote === button.dataset.noteId ? null : button.dataset.noteId;
        } else if (button.id === 'farm-voice-trash' || button.id === 'farm-voice-restore') {
          if (generating) return;
          const previousLines = current.voice?.lines;
          current = FamilyAgent.saveVoiceData(current,FarmVoiceHistory.toggle(current,selectedNote));
          unsaved = null;
          retry = false;
          selectedNote = null;
          status.textContent = showTrash ? 'Note restored.' : 'Note moved to trash.';
          if (JSON.stringify(previousLines) !== JSON.stringify(current.voice?.lines)) {
            status.textContent += current.voice ? ' Saved greetings restored.' : ' Using default greetings.';
          }
        }
        renderHistory(current);
        controls();
        const focusTarget = selectedNote ? history.querySelector('[aria-expanded="true"]') : history.querySelector('#farm-voice-show-trash');
        focusTarget?.focus({preventScroll:true});
      } catch (e) {status.textContent = e.message;}
    };
    resume.onclick = () => {
      field.value = draft || '';
      unsaved = null;
      retry = false;
      controls();
      field.focus();
    };
    function setAccount(packet) {
      selected = packet.selected ?? -1;
      account = packet.accounts?.[selected] || null;
      reconnect = /^HTTP 401\b/.test(packet.reason || '');
    }
    function baseStatus() {
      if (!window.Plan) return 'Voice generation is available in the installed app with a connected agent.';
      return account?.connected ? 'Connected to ' + (account.email || 'ChatGPT') + '.' :
        'You can save notes now. Connect your agent to generate greetings.';
    }
    function errorMessage(packet) {
      if (String(packet.reason || '').includes('subscription_sharing_usage_limit_exceeded'))
        return 'ChatGPT reached its usage limit. Your existing greetings are still available.';
      if (/Could not finish this step|connection details below|connection step below/i.test(packet.message)){
        const stage = packet.stage === 'Load models' ? 'loading available models' :
          packet.stage === 'Refresh sign-in' ? 'renewing sign-in' : generating ? 'writing greetings' : 'checking your account';
        if (packet.reason === 'Timed out') return 'ChatGPT timed out while ' + stage + '.';
        if (packet.reason === 'Unexpected response') return 'ChatGPT returned an unreadable reply while ' + stage + '.';
        if (/^HTTP 400\b/.test(packet.reason)) return 'ChatGPT declined this request. Try a shorter note or a different model.';
        return 'The connection failed while ' + stage + '. Check your internet connection and try again.';
      }
      return packet.message || 'The agent could not complete this request.';
    }
    field.oninput = () => {
      keepDraft(field.value);
      unsaved = null;
      retry = false;
      status.textContent = baseStatus();
      controls();
    };
    function up() {
      if (selectedNote) selectedNote = null;
      else if (showTrash) showTrash = false;
      else return false;
      renderHistory(member());controls();return true;
    }
    window.FarmNavigation?.onBack(up,history);
    $('#farm-voice-back').onclick = () => {
      if (up() || window.FarmNavigation?.pop()) return;
      const current = getPerson(person.id);
      if (current) talk(current); else closeModal();
    };

    async function accountStep(type) {
      if (waiting || !window.Plan) return;
      waiting = true;
      controls();
      status.textContent = type === 'voiceLogin' ? (window.Plan?.label ? 'Choose how to connect your agent.' : 'Complete sign-in in your browser, then return here.') : 'Checking your connected agent…';
      try {
        const packet = await command(type,type === 'voiceLogin' ? {index:selected,consent:!!account?.signedIn} : {},active);
        if (!active()) return;
        setAccount(packet);
        status.textContent = packet.message ? errorMessage(packet) : baseStatus();
      } catch (e) {if (active()) status.textContent = e.message;}
      finally {waiting = false;if (active()) controls();}
    }

    function snapshot(target) {
      const note = FarmVoiceHistory.latest(target);
      if (!note) return null;
      const guidance = note.text.trim();
      return {id:note.id, input:JSON.stringify(context(target,guidance)), previous:JSON.stringify(target.voice ?? null)};
    }
    function commit(request,lines) {
      const current = getPerson(person.id), now = current && snapshot(current);
      if (!now || now.id !== request.id || now.input !== request.input || now.previous !== request.previous) {
        unsaved = null;
        throw Error('This profile changed while the agent was writing. Reopen the conversation and try again.');
      }
      const voice = {version:1,guidance:FarmVoiceHistory.guidance(current),lines};
      const patch = FarmVoiceHistory.generated(current,voice);
      // Keep the validated take only in this editor. A storage failure should
      // not force a second model request or a second copy of the same note.
      unsaved = {request,lines};
      const saved = FamilyAgent.saveVoiceData(current,patch);
      unsaved = null;
      talk(saved);
      toast(lines.length + ' greetings saved for ' + current.name + '.');
    }
    async function generate() {
      if (waiting || !account?.connected) return;
      try {
        if (unsaved) return commit(unsaved.request,unsaved.lines);
        const target = appendPending();
        const request = snapshot(target);
        if (!request) return;
        waiting = generating = true;
        controls();
        status.textContent = window.Plan?.manual ? 'Send the request in ChatGPT, then return with its reply.' : 'Writing greetings for ' + target.name + '…';
        const email = account.email || '', index = selected;
        const packet = await command('generateVoice',{instructions:FarmVoiceSpec.instruction,input:request.input,
          account:index,email,model:Workshop.preferredModel() || ''},active,stop);
        if (!active()) return;
        setAccount(packet);
        if (packet.message) throw Error(errorMessage(packet));
        if (selected !== index || !account?.connected || (account.email || '') !== email)
          throw Error('The connected account changed. Check the account and try again.');
        const lines = reply(packet.result,target);
        if (!lines) throw Error('The agent returned an incomplete or mismatched voice. Your existing greetings were kept.');
        commit(request,lines);
      } catch (e) {
        if (!active()) return;
        retry = generating && !unsaved;
        status.textContent = unsaved ? 'Could not save these greetings. Check storage and retry the save without asking the agent again.' :
          e.message + (retry ? ' Your note is saved.' : '');
      }
      finally {waiting = generating = false;if (active()) controls();}
    }
    send.onclick = generate;
    renderHistory(person);
    connect.onclick = () => accountStep('voiceLogin');
    controls();
    status.textContent = baseStatus();
    if (window.Plan) accountStep('voiceAccount');
  }
  // Use the same request IDs, account checks, cancellation and iOS handoff
  // for other story editors. Callers supply only what the player chose to send.
  async function illustrate(instructions,input,active,stop){
    const who=await command('voiceAccount',{},active);
    const index=who.selected,account=who.accounts?.[index];
    if(!account?.connected)throw Error('Connect your agent in Settings first, or sketch the place offline.');
    const email=account.email||'';
    const answer=await command('generateVoice',{instructions,input,account:index,email,
      model:Workshop.preferredModel()||''},active,stop);
    if(answer.message||answer.reason)throw Error('Couldn’t finish the sketch. Your words are still here.');
    if(answer.selected!==index||!answer.accounts?.[index]?.connected||(answer.accounts[index].email||'')!==email)
      throw Error('The connected account changed. Please try again.');
    return answer.result;
  }
  return {normalize,checkedLines,edit,illustrate,command};
})();
