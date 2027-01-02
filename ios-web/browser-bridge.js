/* Safari and Home Screen adapters for the shared mobile UI. */
(() => {
  'use strict';
  const prefix = 'ancestral.web.';
  if(location.hostname==='ancestral.run')return;
  const store = localStorage;
  const slot = name => prefix + name;
  const read = name => store.getItem(slot(name)) || '';
  const write = (name, value) => store.setItem(slot(name), value);
  const family = () => JSON.parse(read('family') || '{"data":"","undo":null}');
  let observed = family().data;
  function commit(expected, next, undo) {
    try {
      if (typeof next !== 'string' || family().data !== expected) return false;
      write('family', JSON.stringify({data:next, undo}));
      observed = next;
      return true;
    } catch {return false;}
  }
  function report(message) {
    const toast = document.getElementById('toast');
    if (toast) {
      toast.textContent = message;
      toast.classList.add('visible');
      setTimeout(() => toast.classList.remove('visible'), 4200);
    }
  }
  function sms(phone, body) {
    if (typeof phone !== 'string' || !/^[+\d ()\-.]+$/.test(phone)) return;
    const number = phone.replace(/[^0-9+]/g,'');
    if (!/^\+?\d{3,15}$/.test(number)) return;
    location.href = 'sms:' + number + (body ? '&body=' + encodeURIComponent(body) : '');
  }
  async function post(action, input, key) {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 15000);
    try {
      const response = await fetch('/api/ancestral/v1/' + action, {
        method:'POST', credentials:'omit', redirect:'error', cache:'no-store', signal:stop.signal,
        headers:{'Authorization':'Bearer ' + key, 'Content-Type':'application/json', Accept:'application/json'},
        body:JSON.stringify(input)
      });
      const result = await response.json();
      if (!response.ok) throw Error(result.error || 'Could not open the inbox. Try again.');
      return result;
    } catch (error) {
      if (error instanceof TypeError || error.name === 'AbortError' || error instanceof SyntaxError)
        throw Error('Could not reach the inbox. Check your connection and try again.');
      throw error;
    } finally {clearTimeout(timer);}
  }
  async function mail(action, input) {
    const active = read('activeNumber');
    if (action === 'status') return {phone:active};
    if (action === 'claim') {
      const phone = input.phone || '';
      if (!/^\+[1-9]\d{6,14}$/.test(phone)) throw Error('Enter your number with its country code.');
      if (active && active !== phone) throw Error('This installation already has an inbox.');
      const field = 'mailKey.' + phone;
      const key = input.recoveryKey || read(field);
      if (!/^[\w-]{32,128}$/.test(key)) throw Error('Check your recovery key.');
      // Require an authenticated lookup first, including on pre-update relays.
      if (!(await post('peer',{peer:phone},key)).registered) throw Error('Check the original number and inbox recovery key.');
      const result = await post(action,{phone},key);
      if (result.phone !== phone) throw Error('The inbox returned a different number.');
      write(field,key);
      write('activeNumber',phone);
      return result;
    }
    if (!active) throw Error('Restore your existing inbox in Messages.');
    const key = read('mailKey.' + active);
    if (action === 'recovery') return {recoveryKey:key};
    if (!['inbox','peer','thread','send'].includes(action)) throw Error('Unknown inbox action.');
    return post(action,input,key);
  }
  let mailQueue = Promise.resolve();
  window.AncestralNative = {
    openLuTube(){
      if(document.querySelector('dialog.lutube-phone'))return;
      const dialog=document.createElement('dialog'),frame=document.createElement('iframe');
      dialog.className='lutube-phone';
      frame.title='LuTube';
      frame.allow='autoplay; encrypted-media';
      frame.src='lutube/index.html';
      const close=e=>{
        if(e.source!==frame.contentWindow||e.origin!==location.origin||!dialog.open)return;
        if(e.data!=='lu-close'&&e.data!=='lu-update')return;
        dialog.close();
        if(e.data==='lu-update')window.FarmUpdates?.open();
      };
      dialog.onclose=()=>{window.removeEventListener('message',close);dialog.remove();};
      window.addEventListener('message',close);
      dialog.append(frame);document.body.append(dialog);dialog.showModal();
    },
    platform:'web', linux:/AncestralLinux\//.test(navigator.userAgent),
    load() {observed=family().data; return observed;},
    save(next) {if (next === observed && family().data === next) return true; return commit(observed,next,null);},
    saveAgent(before,after) {return commit(before,after,before);},
    canUndoAgent() {return family().undo !== null;},
    undoAgent(before) {const previous=family().undo; return previous !== null && commit(before,previous,null);},
    exportBackup(json) {
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
      link.download=json.startsWith('{"ancestralGame":')?'ancestral-game.json':json.startsWith('{\n  "ancestralKeepsakes":')?'ancestral-keepsakes.json':'ancestral-backup.json';
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
    },
    importBackup() {document.getElementById('backup-file').click();},
    contactPickerAvailable:!!navigator.contacts?.select,
    async pickContact() {
      if (!navigator.contacts?.select) {
        document.querySelector('#editor [name=phone]')?.focus();
        report('Enter or paste their phone number.');return;
      }
      try {
        const fields=['name','tel'];
        const supported=await navigator.contacts.getProperties?.();
        if(supported?.includes('icon'))fields.push('icon');
        const [contact]=await navigator.contacts.select(fields,{multiple:false});
        if(!contact)return;
        const value={name:contact.name?.[0],phone:contact.tel?.[0]},icon=contact.icon?.[0];
        if(icon&&icon.size<175000){
          value.photo=await new Promise(resolve=>{
            const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>resolve('');r.readAsDataURL(icon);
          });
        }
        window.receiveContact(JSON.stringify(value));
      } catch(error) {if(error.name!=='AbortError')report('Enter or paste their phone number.');}
    },
    openGithub(url) {try {if (new URL(url).origin==='https://github.com') window.open(url,'_blank','noopener,noreferrer');}catch{}},
    openWebsite() {window.open('https://ld0.org/ancestral/download','_blank','noopener,noreferrer');},
    openSms:sms,
    smsAccess() {return JSON.stringify({read:false,send:false,roleHeld:false,roleAvailable:false,composerOnly:true});},
    mailRequest(id,action,raw) {
      mailQueue = mailQueue.then(async () => {
        try {window.mailResult(id,true,await mail(action,JSON.parse(raw)));}
        catch(error) {window.mailResult(id,false,error.message);}
      });
    }
  };

  const el = (tag,text) => {
    const node=document.createElement(tag);
    if(text!==undefined)node.textContent=text;
    return node;
  };
  function button(text,action) {
    const b=el('button',text);b.type='button';b.className='btn';b.onclick=action;return b;
  }
  let cancelHandoff=null;
  function handoff(instructions,input) {
    if (cancelHandoff) return Promise.reject(Error('Finish the open ChatGPT request first.'));
    const previousFocus=document.activeElement;
    return new Promise((resolve,reject) => {
      const prompt=instructions+'\n\n'+input;
      const dialog=el('dialog');dialog.id='ancestral-handoff';dialog.setAttribute('aria-labelledby','handoff-title');
      const heading=el('h2','Ask ChatGPT');heading.id='handoff-title';
      const link='https://chatgpt.com/?prompt='+encodeURIComponent(prompt);
      const fits=link.length<=7600;
      const introduction=el('p',fits?'Open this request in ChatGPT and tap Send. The link may stay in browser history. Paste the reply here.':'This request is long. Share or copy it to ChatGPT, then paste the reply here.');
      const status=el('p');status.setAttribute('role','status');
      const promptBox=el('textarea');promptBox.id='handoff-prompt';promptBox.readOnly=true;promptBox.value=prompt;
      const promptLabel=el('label','Request');promptLabel.htmlFor=promptBox.id;
      const reply=el('textarea');reply.id='handoff-reply';reply.spellcheck=false;reply.autocapitalize='none';reply.maxLength=180000;
      const replyLabel=el('label','ChatGPT reply');replyLabel.htmlFor=reply.id;
      const actions=el('div');actions.className='handoff-actions';
      const copy=button('Copy request',async()=>{
        try {await navigator.clipboard.writeText(prompt);status.textContent='Request copied.';}
        catch {promptBox.focus();promptBox.select();status.textContent='Select Copy to copy the request.';}
      });
      const open=el('a',fits?'Open request in ChatGPT ↗':'Open ChatGPT ↗');open.href=fits?link:'https://chatgpt.com/';open.target='_blank';open.rel='noopener noreferrer';open.className='btn';
      actions.append(open,copy);
      if (navigator.share) actions.append(button('Share request',async()=>{
        try {await navigator.share({text:prompt});}
        catch(e){if(e.name!=='AbortError')status.textContent='Use Copy request to share this text.';}
      }));
      function finish(text) {
        cancelHandoff=null;dialog.close();dialog.remove();
        if (previousFocus?.isConnected)previousFocus.focus();
        if(text)resolve(text);else reject(Error('ChatGPT request canceled. Your draft is saved.'));
      }
      const apply=button('Use reply',()=>finish(reply.value.trim()));apply.disabled=true;apply.classList.add('green');
      reply.oninput=()=>{apply.disabled=!reply.value.trim();};
      const footer=el('div');footer.className='handoff-actions';footer.append(apply,button('Cancel',()=>finish('')));
      dialog.oncancel=e=>{e.preventDefault();finish('');};
      cancelHandoff=()=>finish('');
      dialog.append(heading,introduction,promptLabel,promptBox,actions,status,replyLabel,reply,footer);
      document.body.append(dialog);dialog.showModal();open.focus();
    });
  }
  const agentLabel='ChatGPT handoff';
  window.Plan = {label:agentLabel,manual:true, async command(type,raw) {
    const args=JSON.parse(raw);
    let result='',message='';
    try {
      if (type==='login' || type==='voiceLogin') write('agent','handoff');
      else if (type==='cancel') cancelHandoff?.();
      else if (type==='signOut') {cancelHandoff?.();store.removeItem(slot('agent'));}
      else if(type==='usage') window.open('https://chatgpt.com/','_blank','noopener,noreferrer');
      else if(type==='checkPlan') message='Handoff uses the account you choose in ChatGPT. You can check usage there.';
      else if(type==='generateVoice' || type==='extend') {
        if(read('agent')!=='handoff')throw Error('Choose ChatGPT handoff first.');
        result=await handoff(String(args.instructions),String(args.input));
      }
    } catch(error) {message=error.message;}
    const connected=read('agent')==='handoff';
    // Dispatch after the caller has finished updating its pending UI.
    queueMicrotask(()=>window.dispatchEvent(new CustomEvent('plan-result',{detail:{
      type,requestId:args.requestId,label:agentLabel,manual:true,result,message,
      selected:connected?0:-1,accounts:connected?[{email:agentLabel,connected:true,signedIn:true}]:[],
      textModels:connected?[{slug:'chatgpt-handoff',display:agentLabel}]:[]
    }})));
  }};
  if (!window.AncestralNative.linux && 'serviceWorker' in navigator) {
    window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}),{once:true});
  }
})();
