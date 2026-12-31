/* Drafts and answers live only in the open phone. Local actions are the
   player's existing shortcuts. A model reply is display text, never code. */
'use strict';
window.FarmWobot=(()=>{
  const setting='ancestral.wobot.grug';
  function paint(d){
    const r=(x,y,w,h,c)=>{d.fillStyle=c;d.fillRect(x,y,w,h);};
    const mint='#b5e6c8',amber='#ee986c';
    r(8,3,2,3,mint);r(8,2,2,2,amber);
    r(4,5,10,8,mint);r(3,6,12,6,mint);
    r(5,13,3,1,mint);r(5,14,1,1,mint);
    r(4,6,10,5,'#203133');
    for(const x of [6,11])r(x,7,1,3,mint);
    for(const x of [2,15])r(x,7,1,3,amber);
  }
  function open(apps){
    const native=window.AncestralNative,phone=!!native?.openWobot;
    const canAsk=!!window.Plan&&!window.FarmNameless?.active;
    showModal('Wobot','farm-wobot',
      '<div id="wb-head"><canvas width="18" height="18" aria-hidden="true"></canvas>'+
      '<span></span><label><input id="wb-grug" type="checkbox" checked> Grug</label></div>'+
      '<div id="wb-reply" role="status"></div>'+
      '<textarea id="wb-draft" maxlength="1000" aria-label="Wobot draft" rows="3" autocomplete="off"></textarea>'+
      '<div id="wb-row"><button type="button" id="wb-mic"></button><button type="button" id="wb-ask"></button>'+
      '<button type="button" id="wb-stop" hidden>Stop</button></div>'+
      '<div id="wb-local"></div><div id="wb-note" role="status"></div>'+
      '<button type="button" id="wb-open"></button><div id="wb-detail"></div>',()=>{});
    const root=modal.querySelector('#editor'),get=id=>root.querySelector('#wb-'+id);
    const field=get('draft'),toggle=get('grug'),reply=get('reply'),mic=get('mic'),ask=get('ask'),
      stop=get('stop'),transfer=get('open'),local=get('local'),status=get('note');
    paint(root.querySelector('canvas').getContext('2d'));
    try{toggle.checked=localStorage.getItem(setting)!=='0';}catch{}
    const active=()=>root.isConnected&&modal.open,words=(short,full)=>toggle.checked?short:full;
    const note=value=>{status.textContent=value;};
    let recording=null,busy=false,login=false,selected=-1,signedIn=false;
    const normalize=value=>value.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
    const aliases={roads:['maps','directions'],dates:['date','today'],score:['songs'],system:['settings'],field:['inventory']};
    function shortcuts(){
      local.replaceChildren();
      const value=normalize(field.value).replace(/^(?:open|show|go to|launch|find) (?:me )?(?:the )?/,'');
      if(/^(where am i|what time is it|what day is it|time|location)$/.test(value)){
        const here=document.createElement('span');
        here.textContent=FarmGame.inspect().place+' · '+FarmPocket.date()+' · '+FarmDay.time().label;
        local.append(here);
      }
      const matches=value?apps.filter(a=>[a.name,...(aliases[a.id]||[])].some(name=>normalize(name)===value)):
        ['roads','dates','score'].map(id=>apps.find(a=>a.id===id)).filter(Boolean);
      for(const app of matches){
        const button=document.createElement('button');
        button.type='button';button.dataset.wbApp=app.id;
        button.textContent=value?'Open '+app.name:app.name;
        button.onclick=()=>{if(active()&&!busy&&!recording)app.open();};
        local.append(button);
      }
    }
    function controls(){
      const locked=busy||!!recording;
      get('head').querySelector('span').textContent=words('What need doing?','How can I help?');
      field.placeholder=words('Try “open map”','Ask a question or name an in-game app');
      mic.textContent=recording?words('Stop','Stop dictation'):words('Talk','Dictate');
      mic.setAttribute('aria-pressed',String(!!recording));mic.disabled=busy;
      mic.hidden=!window.AncestralGPT?.start&&!window.SpeechRecognition&&!window.webkitSpeechRecognition;
      ask.hidden=!canAsk||busy;
      ask.textContent=login?words('Connect GPT','Connect ChatGPT'):words('Ask GPT','Ask ChatGPT');
      ask.disabled=locked||!field.value.trim();stop.hidden=!busy;
      field.setAttribute('aria-busy',String(locked));toggle.disabled=locked;
      transfer.disabled=locked;
      transfer.textContent=phone?words('Open Wobot ↗','Continue in Wobot ↗'):words('Wobot web ↗','Open Wobot companion ↗');
      get('detail').textContent=native?.platform==='ios'?
        words('No app? Web opens. You choose when to send.','Review in Wobot. Its web companion opens if the app is missing.'):phone?
        words('Check words in Wobot. You start it.','Review this draft in Wobot before starting phone control.'):
        words('Web makes draft. Android does taps.','Review on Android. Draft links may stay in browser history.');
      if(!locked){
        shortcuts();
        note(canAsk?words('Game buttons work offline. GPT gets words only if asked.','Shortcuts work offline. Ask ChatGPT uses your account.'):
          words('Game buttons work offline.','Type an app name to open it offline.'));
      }
      local.hidden=locked;
    }
    toggle.onchange=()=>{try{localStorage.setItem(setting,toggle.checked?'1':'0');}catch{}controls();};
    field.oninput=()=>{reply.textContent='';controls();};
    field.onbeforeinput=e=>{if(recording||busy)e.preventDefault();};
    mic.onclick=()=>{
      if(recording)return recording.stop();
      if(busy)return;
      const watch=new MutationObserver(()=>{if(!active())recording?.finish();});
      const background=()=>{if(document.hidden&&!window.AncestralGPT?.start)recording?.finish();};
      watch.observe(modal,{childList:true,subtree:true,attributeFilter:['open']});
      document.addEventListener('visibilitychange',background);
      FarmGPT.listen(field,active,note,{
        start:value=>{recording=value;reply.textContent='';controls();},
        input:()=>{},
        finish:()=>{
          watch.disconnect();document.removeEventListener('visibilitychange',background);
          recording=null;if(active())controls();
        }
      });
    };
    ask.onclick=async()=>{
      const input=field.value.trim();
      if(!canAsk||busy||recording||!input)return;
      const connecting=login;
      busy=true;controls();note(words('One moment…','Checking your connection…'));
      try{
        const auth=await FarmVoice.command(connecting?'voiceLogin':'voiceAccount',{index:selected,consent:signedIn},active,stop);
        if(!active())return;
        const account=auth.accounts?.[auth.selected];
        selected=auth.selected??-1;signedIn=!!account?.signedIn;login=!account?.connected;
        if(login||connecting){
          reply.textContent=auth.message||(login?words('Connect GPT. Then ask.','Connect to ChatGPT before asking a question.'):
            words('GPT ready. Tap Ask GPT.','Connected. Tap Ask ChatGPT to send your question.'));
          return;
        }
        note(words('GPT thinking…','Waiting for a reply…'));
        const packet=await FarmVoice.command('generateVoice',{account:auth.selected,email:account.email||'',
          model:Workshop.preferredModel()||'',instructions:'You are Wobot, an assistant in Ancestral. Answer briefly. You can only read this question. You cannot see or control the phone or perform actions. '+words('Use short, simple Grug-style sentences.','Use natural language.'),input},active,stop);
        if(!active())return;
        if(packet.selected!==auth.selected||packet.accounts?.[packet.selected]?.email!==account.email)throw Error('Account changed. Ask again.');
        reply.textContent=packet.message||packet.result?.trim()||words('No answer. Try again.','No response. Please retry.');
      }catch(e){
        if(active())reply.textContent=e.message==='Stopped writing greetings.'?'Stopped.':e.message;
      }finally{
        busy=false;if(active()){controls();reply.scrollTop=0;reply.scrollIntoView({block:'nearest'});}
      }
    };
    transfer.onclick=()=>{
      if(!active()||busy||recording)return;
      const prompt=field.value.trim();
      try{
        if(native?.openWobot)native.openWobot(prompt);
        else window.open('https://ld0.org/wobot/'+(prompt?'#prompt='+encodeURIComponent(prompt):''),'_blank','noopener,noreferrer');
      }catch{note(words('Could not open. Try ld0.org/wobot/','Open ld0.org/wobot/ to continue.'));}
    };
    controls();
  }
  return {open,paint};
})();
