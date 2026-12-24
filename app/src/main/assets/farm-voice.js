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
    if (!raw || raw.version !== 1 || typeof raw.guidance !== 'string' ||
        !raw.guidance.trim() || length(raw.guidance) > FarmVoiceSpec.maxGuidance) return null;
    const lines = checkedLines(raw.lines);
    return lines && {version:1,guidance:raw.guidance.trim(),lines};
  }

  function reply(text, person) {
    if (typeof text !== 'string' || text.length > 40000) return null;
    const body = text.trim();
    const fence = body.match(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i);
    try {
      const data = JSON.parse(fence ? fence[1] : body);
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

  function command(type,payload={}) {
    return new Promise((resolve,reject) => {
      const requestId = uid();
      function finish() {
        clearTimeout(timer);
        window.removeEventListener('plan-result',receive);
      }
      function receive({detail}) {
        if (detail?.type !== type || detail.requestId !== requestId) return;
        finish();
        resolve(detail);
      }
      const timer = setTimeout(() => {
        finish();
        reject(Error('The agent did not reply in time. Your description is saved here.'));
      },window.Plan?.manual ? 1200000 : type === 'voiceLogin' ? 620000 : 150000);
      window.addEventListener('plan-result',receive);
      try {window.Plan.command(type,JSON.stringify({...payload,requestId}));}
      catch {finish();reject(Error('The agent connection is unavailable. Try again.'));}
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
      'placeholder="What do they call you? What’s on their mind? Give an example in their own words."></textarea></label>' +
      '<p class="muted">Your agent gets this description, your names, their relationship, age and the interests and skills in their profile. The new lines become their farm greetings.</p>' +
      '<p id="farm-voice-status" role="status" aria-live="polite"></p>' +
      '<div class="actions"><button type="submit" class="btn green" id="farm-voice-generate" hidden>Generate greetings</button>' +
      '<button type="button" class="btn" id="farm-voice-connect" hidden>Connect ChatGPT</button>' +
      '<button type="button" class="textbtn" id="farm-voice-back">Back to conversation</button></div>',generate);
    const field = modalContent.querySelector('[name=guidance]'), status = $('#farm-voice-status');
    const send = $('#farm-voice-generate'), connect = $('#farm-voice-connect');
    const active = () => modal.open && field.isConnected && dialogKind === 'farm-voice';
    field.value = draft ?? person.voice?.guidance ?? '';
    let account = null, selected = -1, waiting = false;

    function keepDraft(value) {
      drafts.set(draftKey,value);
      try {localStorage.setItem(draftKey,value);} catch {}
    }
    function controls() {
      send.hidden = !account?.connected;
      connect.hidden = !window.Plan || !!account?.connected;
      connect.textContent = window.Plan?.label ? 'Connect agent' : account?.signedIn ? 'Enable ChatGPT plan access' : 'Connect ChatGPT';
      send.textContent = window.Plan?.manual ? 'Prepare ChatGPT request' : 'Generate greetings';
      send.disabled = waiting || !field.value.trim() || length(field.value) > FarmVoiceSpec.maxGuidance;
      connect.disabled = waiting;
      field.readOnly = waiting;
    }
    function setAccount(packet) {
      selected = packet.selected ?? -1;
      account = packet.accounts?.[selected] || null;
    }
    function baseStatus() {
      if (!window.Plan) return 'Voice generation is available in the installed app with a connected agent.';
      if (length(field.value)>FarmVoiceSpec.maxGuidance) return 'Keep the description within '+FarmVoiceSpec.maxGuidance+' characters.';
      return account?.connected ? 'Connected to ' + (account.email || 'ChatGPT') + '.' :
        'Connect your agent, then generate greetings from this description.';
    }
    function errorMessage(packet) {
      if (String(packet.reason || '').includes('subscription_sharing_usage_limit_exceeded'))
        return 'ChatGPT reached its usage limit. Your existing greetings are still available.';
      return packet.message || 'The agent could not complete this request.';
    }
    field.oninput = () => {
      keepDraft(field.value);
      status.textContent = baseStatus();
      controls();
    };
    $('#farm-voice-back').onclick = () => {
      const current = getPerson(person.id);
      if (current) talk(current); else closeModal();
    };

    async function accountStep(type) {
      if (waiting || !window.Plan) return;
      waiting = true;
      controls();
      status.textContent = type === 'voiceLogin' ? (window.Plan?.label ? 'Choose how to connect your agent.' : 'Complete sign-in in your browser, then return here.') : 'Checking your connected agent…';
      try {
        const packet = await command(type,type === 'voiceLogin' ? {index:selected,consent:!!account?.signedIn} : {});
        if (!active()) return;
        setAccount(packet);
        status.textContent = packet.message ? errorMessage(packet) : baseStatus();
      } catch (e) {if (active()) status.textContent = e.message;}
      finally {waiting = false;if (active()) controls();}
    }

    async function generate() {
      const guidance = field.value.trim();
      if (waiting || !account?.connected || !guidance || length(guidance)>FarmVoiceSpec.maxGuidance) return;
      const member = getPerson(person.id);
      if (!member || member.name !== person.name) {status.textContent = 'This profile changed. Reopen their conversation.';return;}
      const input = JSON.stringify(context(member,guidance)), previous = JSON.stringify(member.voice ?? null);
      keepDraft(guidance);
      waiting = true;
      controls();
      status.textContent = window.Plan?.manual ? 'Send the request in ChatGPT, then return with its reply.' : 'Writing greetings for ' + member.name + '…';
      try {
        const email = account.email || '', index = selected;
        const packet = await command('generateVoice',{instructions:FarmVoiceSpec.instruction,input,
          account:index,email,model:Workshop.preferredModel() || ''});
        if (!active()) return;
        setAccount(packet);
        if (packet.message) throw Error(errorMessage(packet));
        if (selected !== index || !account?.connected || (account.email || '') !== email)
          throw Error('The connected account changed. Check the account and try again.');
        const current = getPerson(member.id);
        if (!current || JSON.stringify(context(current,guidance)) !== input ||
            JSON.stringify(current.voice ?? null) !== previous)
          throw Error('This profile changed while the agent was writing. Reopen the conversation and try again.');
        const lines = reply(packet.result,current);
        if (!lines) throw Error('The agent returned an incomplete or mismatched voice. Your existing greetings were kept. You can try again.');
        FamilyAgent.saveVoice(current,{version:1,guidance,lines});
        drafts.delete(draftKey);
        try {localStorage.removeItem(draftKey);} catch {}
        talk(getPerson(member.id));
        toast(lines.length + ' greetings saved for ' + current.name + '.');
      } catch (e) {if (active()) status.textContent = e.message;}
      finally {waiting = false;if (active()) controls();}
    }
    connect.onclick = () => accountStep('voiceLogin');
    controls();
    status.textContent = baseStatus();
    if (window.Plan) accountStep('voiceAccount');
  }
  return {normalize,edit};
})();
