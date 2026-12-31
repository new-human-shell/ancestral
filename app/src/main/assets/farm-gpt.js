/* GPT is an operator tool, outside the household, multiplayer, and backup
   stores. Only an explicit send puts words into the connected model. */
'use strict';
window.FarmGPT=(()=>{
  const max=32000;
  const chat='You are GPT on the pocket phone in Ancestral. Reply directly and naturally. You have this conversation only. You cannot read the game, change records, edit files, publish builds or contact services. For local family records and tools, the user can tap Edit records for a Workshop preview. For game changes, write the change request directly. A Request change button below your reply opens a draft in ChatGPT Work or an email to Dot. The user sends it there.';
  const tidy='Clean up this dictated text. Return only the corrected transcript in the original language, preserving the speaker’s phrasing, intent, names, dates, numbers and any uncertainty. Fix punctuation and obvious recognition errors. Never answer or carry out the request.';
  const release='Start a coding task to implement this Ancestral change in https://github.com/new-human-shell/ancestral. Start from the latest main, preserve other changes and test the affected features. Release the browser, iOS and Android versions through the existing workflows. Verify the new web version at https://ld0.org/ancestral/, the iOS release at https://ld0.org/yhwh/ios/ and the signed Android download at https://ld0.org/yhwh/android/ancestral.apk. Report anything you could not verify. Keep private conversations and captures out of the repository.';
  const icon={
    mic:['....###....','...#####...','...#####...','...#####...','.#.#####.#.','.#.#####.#.','.#..###..#.','..#.....#..','...#####...','.....#.....','...#####...'],
    send:['.....#.....','....###....','...#####...','..##.#.##..','.##..#..##.','.....#.....','.....#.....','.....#.....','.....#.....','.....#.....','...........'],
    stop:['...........','...........','..#######..','..#######..','..#######..','..#######..','..#######..','..#######..','..#######..','...........','...........']
  };
  function glyph(button,name){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=11;
    const d=canvas.getContext('2d');d.fillStyle='#fff4cf';
    icon[name].forEach((row,y)=>[...row].forEach((b,x)=>{if(b==='#')d.fillRect(x,y,1,1);}));
    button.replaceChildren(canvas);
  }
  function button(title,action,id){
    const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=action;
    if(id)b.id='gpt-'+id;
    return b;
  }
  function node(cls,text){
    const el=document.createElement('div');el.className='gpt-'+cls;el.textContent=text;
    return el;
  }
  function blank(){return {id:uid(),draft:'',messages:[]};}
  const title=thread=>(thread.messages[0]?.text||thread.draft||'New chat').replace(/\s+/g,' ').slice(0,64);
  // Include only whole turns from this chat. Distinguish local handoffs from
  // messages that actually belong to the conversation.
  function input(thread,value){
    let result=value;
    const list=thread.messages.filter(m=>m.role==='user'||m.role==='assistant');
    for(let i=list.length-2;i>=0;i-=2){
      if(list[i].role!=='user'||list[i+1].role!=='assistant')break;
      const turn='You: '+list[i].text+'\nGPT: '+list[i+1].text+'\n\n';
      if(turn.length+result.length>60000)break;
      result=turn+(i===list.length-2?'You: ':'')+result;
    }
    return result;
  }
  function open(file){
    showModal('GPT','farm-gpt',
      '<div class="gpt-top"></div><div id="gpt-log" role="log" aria-label="Chat"></div>'+
      '<div id="gpt-clip"></div><div id="gpt-status" role="status"></div>'+
      '<div id="gpt-modes"></div><div class="gpt-compose">'+
        '<button type="button" id="gpt-mic" aria-label="Dictate" title="Dictate"></button>'+
        '<textarea rows="2" aria-label="Message GPT" id="gpt-ask" maxlength="'+max+'"></textarea>'+
        '<button type="button" id="gpt-send"></button></div>'+
      '<div id="gpt-foot"></div>',()=>{});
    const field=$('#gpt-ask'),log=$('#gpt-log'),clip=$('#gpt-clip'),status=$('#gpt-status'),
      send=$('#gpt-send'),mic=$('#gpt-mic'),foot=$('#gpt-foot'),top=modal.querySelector('.gpt-top');
    const active=()=>modal.open&&field.isConnected;
    const note=s=>{status.textContent=s;};
    let mode=file?'release':'chat',thread=blank(),threads=[],key='',account=null,selected=-1,manual=false,
      busy=false,recording=null,unclean='',storageError=false,screen='chat';
    const pages=[];
    function remember(){
      const query=log.querySelector('[type=search]')?.value;
      const request=log.querySelector('#gpt-release-text')?.value;
      pages.push({mode,screen,thread,query,request,top:log.scrollTop});
      if(pages.length>48)pages.shift();
    }
    function up(){
      if(!pages.length)return false;
      const page=pages.pop();
      mode=page.mode;
      if(thread!==page.thread)choose(page.thread);
      if(page.screen==='list'){
        list();
        const search=log.querySelector('[type=search]');
        if(search&&page.query){search.value=page.query;search.oninput();}
      }else if(page.screen==='handoff')handoff(page.request,true);
      else if(page.screen==='setup')setup();
      else show();
      log.scrollTop=page.top;return true;
    }
    FarmNavigation.onBack(up,log);
    const recent=button('Chats',()=>{if(screen==='list')up();else{remember();list();}},'chats');
    const fresh=button('+ New',()=>{remember();file=null;choose(blank());},'new');
    const settings=button('Connect',()=>account?.connected?workshop(true):connect(true),'account');
    const halt=button('Stop',null,'cancel');
    top.append(recent,fresh,settings,halt);
    const modes=[['chat','Chat'],['app-edit','Edit records'],['release','Change game']].map(([id,label])=>button(label,()=>{
      if(mode!==id||screen!=='chat')remember();
      mode=id;
      const latest=thread.messages.at(-1);
      if(id==='release'&&!field.value.trim()&&latest?.role==='assistant')return handoff(latest.text);
      if(screen!=='chat')show();controls();
    },id));
    $('#gpt-modes').append(...modes);
    const clean=button('Polish',()=>ask(true),'polish');
    const undo=button('Undo polish',()=>{field.value=unclean;edit();},'undo');
    const external=button('Open ChatGPT ↗',()=>copy('',true),'external');
    const post=button('Set up Dot',()=>{if(screen!=='setup'){remember();setup();}},'dot');
    foot.append(post,clean,undo,external);
    function controls(){
      const locked=busy||!!recording;
      recent.disabled=fresh.disabled=settings.disabled=locked;
      recent.textContent=screen==='list'?'‹ Chat':'Chats';
      settings.textContent=manual?'ChatGPT setup':account?.connected?'Account · Model':'Connect';
      field.setAttribute('aria-busy',locked);
      for(const b of modes){b.disabled=locked;b.setAttribute('aria-pressed',b.id==='gpt-'+mode);}
      const name=mode==='release'?'Review release request':mode==='app-edit'?'Review edits':'Send message';
      send.title=name;send.setAttribute('aria-label',name);send.disabled=locked||!field.value.trim();
      field.placeholder=mode==='release'?'Describe a game change…':mode==='app-edit'?'Describe the edit…':'Message GPT…';
      mic.disabled=busy;mic.classList.toggle('recording',!!recording);
      mic.title=recording?'Stop dictation':'Dictate';mic.setAttribute('aria-label',mic.title);
      if(mic.dataset.icon!==mic.title){mic.dataset.icon=mic.title;glyph(mic,recording?'stop':'mic');}
      clean.hidden=!account?.connected||manual||!field.value.trim()||locked||!!unclean;
      undo.hidden=!unclean||locked;
      external.disabled=post.disabled=locked;
      post.hidden=mode!=='release';
      post.textContent=dotAddress()?'Dot mail':'Set up Dot';
      const reading=screen==='handoff'||screen==='setup';
      modal.dataset.gptView=screen;
      if(reading){note(screen==='setup'?'Choose an address in ChatGPT.':'Review your draft. Nothing sends automatically.');return;}
      if(!locked)note(storageError?'Couldn’t save on this device. Copy your words before closing.':
        mode==='release'?'Review your request before sending it to ChatGPT or Dot.':
        mode==='app-edit'?'Preview edits to family records or tools in the Workshop.':
        !account?.connected?'Type a draft or connect to chat.':
        manual?'Open the prompt in ChatGPT. Bring its reply back here.':'GPT sees recent messages here. Usage charges may apply.');
    }
    function save(){
      if(!key)return;
      threads=threads.filter(c=>c.id!==thread.id);
      if(thread.draft||thread.messages.length)threads.unshift(thread);
      try{localStorage.setItem(key,JSON.stringify(threads));storageError=false;}
      catch{storageError=true;}
    }
    function edit(){
      thread.draft=field.value;unclean='';save();controls();
    }
    function choose(item){
      thread=item;field.value=item.draft;unclean='';show();
    }
    function accountKey(packet){
      const a=packet.accounts?.[packet.selected];
      return 'ancestral.gpt.v1.'+(a?.connected?'account.'+(a.email||packet.selected):'draft');
    }
    function restore(packet){
      selected=packet.selected??-1;account=packet.accounts?.[selected]||null;
      manual=!!window.Plan?.manual;
      const next=accountKey(packet);
      if(next===key){field.value=thread.draft;return;}
      const draft=field.value;
      key=next;threads=[];pages.length=0;
      try{
        const data=JSON.parse(localStorage.getItem(key)||'[]');
        if(Array.isArray(data))threads=data.filter(c=>c&&typeof c.id==='string'&&typeof c.draft==='string'&&
          Array.isArray(c.messages)&&c.messages.every(m=>typeof m?.text==='string'));
      }catch{storageError=true;}
      choose(draft?{...blank(),draft}:file?blank():threads[0]||blank());
    }
    async function connect(login){
      if(!window.Plan){restore({});note('Open ChatGPT to continue on this device.');return;}
      busy=true;controls();note(login?'Complete the connection and return here.':'Checking the connected account…');
      let error='';
      try{
        const result=await FarmVoice.command(login?'voiceLogin':'voiceAccount',{index:selected,consent:!!account?.signedIn},active);
        if(active()){restore(result);error=result.message||'';}
      }catch(e){if(active()){error=e.message;if(!key)restore({});}}
      finally{busy=false;if(active()){controls();if(error)note(error);}}
    }
    function message(row){
      const mine=row.role==='user',reply=row.role==='assistant';
      const item=node(mine?'mine':reply?'reply':'handoff','');
      item.append(node('by',mine?'You':reply?'GPT':'Release draft'),node('words',row.text));
      const actions=node('links','');
      actions.append(button('Copy',()=>copy(row.text)),button('Use in draft',()=>{
        if(busy||recording)return;
        const value=(field.value?field.value+'\n':'')+row.text;
        if(value.length>max)return note('Too long to append. Copy the message instead.');
        field.value=value;edit();field.focus();
      }));
      if(reply||row.role==='release')actions.prepend(button(reply?'Request change':'Reopen draft',()=>{remember();handoff(row.text,!reply);},'release-'+log.childElementCount));
      item.append(actions);log.append(item);
    }
    function show(){
      screen='chat';log.replaceChildren();clip.replaceChildren();
      if(!thread.messages.length){
        const hero=node('hero',''),canvas=document.createElement('canvas');
        canvas.width=74;canvas.height=48;
        const {r,e,stamp}=FarmPlacesArt.kit(canvas);
        e(37,39,31,4,'#112c2c');
        stamp('tree',23,37);stamp('pine',52,38);
        r(20,18,33,24,'#16272c');r(22,20,29,20,'#fff1c7');r(24,22,25,14,'#48ae93');
        for(const u of [31,42]){r(u,25,2,4,'#15393c');r(u-2,30,3,1,'#ffb483');}
        r(34,32,6,1,'#163238');r(33,31,1,1,'#163238');r(40,31,1,1,'#163238');
        for(let i=0;i<5;i++)r(28+i,39+i,6-i,2,'#fff1c7');
        for(const [x,y] of [[59,9],[13,15],[47,5]]){r(x-2,y,5,1,'#ffcc61');r(x,y-2,1,5,'#fff2c3');}
        hero.append(canvas,node('hello','What’s on your mind?'),node('hint','Chats are saved here. Your speech provider may process dictation online.'));
        log.append(hero);
      }else thread.messages.forEach(message);
      if(file){
        const size=(file.size/1048576).toFixed(1);
        clip.append(node('hint',file.name+' · '+size+' MB · Attach separately in ChatGPT.'),
          button('Save clip',()=>window.FarmRecorder?.save(file),'save-clip'),
          button('Remove',()=>{file=null;show();},'remove-clip'));
      }
      log.scrollTop=log.scrollHeight;controls();
    }
    function list(){
      screen='list';controls();log.replaceChildren(node('hint','On this device · '+(account?.email||'Drafts')));
      if(!threads.length)log.append(node('hint','No saved chats yet.'));
      const search=document.createElement('input');
      search.type='search';search.placeholder='Search chats';search.setAttribute('aria-label','Search chats');
      const rows=node('history','');
      function filter(){
        const q=search.value.toLowerCase().trim();rows.replaceChildren();
        for(const item of threads){
          if(q&&!item.draft.toLowerCase().includes(q)&&!item.messages.some(m=>m.text.toLowerCase().includes(q)))continue;
          const row=node('row',''),remove=button('Delete',()=>{
            if(remove.textContent==='Delete'){remove.textContent='Confirm';return;}
            threads=threads.filter(c=>c.id!==item.id);
            for(const page of pages)if(page.thread.id===item.id)page.thread=blank();
            if(item.id===thread.id){thread=blank();field.value='';unclean='';}
            save();controls();list();
          });
          row.append(button(title(item),()=>{remember();choose(item);}),remove);rows.append(row);
        }
      }
      search.oninput=filter;
      if(threads.length)log.append(search,rows);
      filter();log.scrollTop=0;
    }
    async function ask(polish=false){
      const value=field.value.trim();
      if(!value||busy||recording)return;
      if(!account?.connected)return connect(true);
      if(screen!=='chat')show();
      busy=true;controls();halt.hidden=false;
      const pending=node('mine',polish?'Polishing draft…':value);
      log.append(pending);log.scrollTop=log.scrollHeight;
      note(manual?'Paste your ChatGPT reply to continue.':polish?'Cleaning up the transcript…':'Thinking…');
      let error='';
      try{
        const packet=await FarmVoice.command('generateVoice',{account:selected,email:account.email||'',
          model:Workshop.preferredModel()||'',instructions:polish?tidy:chat,
          input:polish?value:input(thread,value)},active,halt);
        if(!active())return;
        if(packet.message)throw Error(packet.message);
        if(packet.selected!==selected||accountKey(packet)!==key)throw Error('The account changed. Reopen GPT to continue.');
        if(typeof packet.result!=='string'||!packet.result.trim())throw Error('Empty reply. Your draft is here to retry.');
        if(polish){
          if(packet.result.length>max)throw Error('That revision is too long. Kept your draft.');
          unclean=field.value;field.value=packet.result.trim();
        }else{
          thread.messages.push({role:'user',text:value},{role:'assistant',text:packet.result});
          field.value='';unclean='';
        }
        thread.draft=field.value;save();show();
      }catch(e){error=String(e.message).replace('Stopped writing greetings.','Stopped. Your draft is here.');}
      finally{
        busy=false;halt.hidden=true;pending.remove();
        if(active()){controls();if(error)note(error);}
      }
    }
    function workshop(accountOnly){
      if(busy||recording)return;
      const text=field.value.trim();
      Workshop.open();
      if(accountOnly)$('#ws-account-box').open=true;
      else{
        const request=$('#ws-ask');
        request.maxLength=Math.max(request.maxLength,max);
        request.value=text;request.dispatchEvent(new Event('input'));
        if($('#ws-send').hidden)$('#ws-account-box').open=true;
        request.focus();
      }
      // Read account selection again when the account drawer returns.
      $('#ws-ask').closest('dialog').addEventListener('close',()=>{
        if(!active())return;
        field.value='';connect(false);
      },{once:true});
    }
    async function copy(text,launch=false){
      if(recording||busy)return false;
      try{
        if(window.AncestralGPT?.copy)window.AncestralGPT.copy(text,launch);
        else{
          if(text){
            let ok=false;
            // Keep the window.open gesture in this same event on mobile.
            const tmp=document.createElement('textarea');
            tmp.value=text;tmp.readOnly=true;
            modalContent.append(tmp);tmp.select();
            try{ok=document.execCommand('copy');}catch{}
            tmp.remove();
            if(!ok)await navigator.clipboard.writeText(text);
          }
          if(launch)window.open('https://chatgpt.com/','_blank','noopener,noreferrer');
        }
        if(text)note(launch?'Copied. Paste into your ChatGPT conversation.':'Copied.');
        return true;
      }catch{note('Select the text, copy, then open ChatGPT.');return false;}
    }
    // Keep the account's model authorization separate from external apps.
    // Only an explicit action sends the reviewed text to a fixed destination.
    function validDot(s){return /^(?!\.)(?!.*\.\.)[a-z0-9.-]{1,30}@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)?dotmail\.com$/.test(s)&&!s.includes('.@');}
    function dotAddress(){
      try{const address=localStorage.getItem(key+'.dot')||'';return validDot(address)?address:'';}
      catch{return '';}
    }
    function launch(kind,text='',address=''){
      if(recording||busy||!active())return;
      if(kind==='email'&&!validDot(address))return note('Check your Dot address.');
      const instructions={work:'Check the draft in ChatGPT and tap Send.',email:'Check the From address in Mail and tap Send.',
        dots:'Choose your Dot and ask it to set up email.',share:'Choose an app, then review and send.'};
      try{
        if(window.AncestralGPT?.compose)AncestralGPT.compose(kind,text,address);
        else if(kind==='email')location.href='mailto:'+address+'?subject=Ancestral%20release&body='+encodeURIComponent(text);
        else if(kind==='share')navigator.share({text,...(file&&navigator.canShare?.({files:[file]})?{files:[file]}:{})})
          .catch(e=>{if(active())note(e.name==='AbortError'?'Your draft is still here.':'Couldn’t share. Try Copy.');});
        else window.open(kind==='dots'?'https://chatgpt.com/dots':workLink(text),'_blank','noopener,noreferrer');
        note(instructions[kind]);
      }catch{note('Couldn’t open that app. Your draft is still here.');}
    }
    function workLink(text){return 'https://chatgpt.com/?prompt='+encodeURIComponent(text)+'&surface=work';}
    function setup(back=()=>up()||show()){
      if(busy||recording)return;
      screen='setup';controls();
      const panel=node('post',''),label=document.createElement('label'),value=document.createElement('input');
      label.textContent='Your Dot’s email';value.type='email';value.id='gpt-address';value.spellcheck=false;
      value.autocapitalize='none';value.autocomplete='off';value.maxLength=107;
      value.placeholder='name@dotmail.com';value.value=dotAddress();label.append(value);
      const choices=node('links','');
      function storeAddress(remove){
        const address=value.value.trim().toLowerCase();
        if(!remove&&!validDot(address)){
          value.setAttribute('aria-invalid','true');value.focus();
          return note('Enter your full personal or workspace Dot address ending in dotmail.com.');
        }
        try{
          if(remove)localStorage.removeItem(key+'.dot');else localStorage.setItem(key+'.dot',address);
        }catch{return note('Couldn’t save this address on your device.');}
        back();note(remove?'Address removed.':'Address saved. Choose Email Dot in your request.');
      }
      choices.append(button('Save address',()=>storeAddress(false),'save-dot'),button('Back',back,'back-dot'));
      if(value.value)choices.append(button('Forget address',()=>storeAddress(true),'forget-dot'));
      value.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();storeAddress(false);}};
      const art=document.createElement('canvas');art.width=42;art.height=20;
      const {rect:r,poly:p}=FarmArt.brush(art.getContext('2d'));
      r(11,3,22,16,'#0b1922');r(12,4,20,13,'#efa45b');
      p([[12,17],[22,8],[32,17]],'#ffcd7b');p([[12,4],[22,13],[32,4]],'#fff0c9');
      for(const x of [19,22])r(x,9,3,3,'#bc434e');
      r(20,11,4,2,'#bc434e');r(21,13,2,1,'#bc434e');
      for(const [x,y] of [[5,12],[37,5],[8,3]]){r(x-2,y,5,1,'#f0b86e');r(x,y-2,1,5,'#ffffd3');}
      panel.append(art,node('hello','Mail for Dot'),
        node('hint','1. Open your Dot and ask “Set up an email address for yourself.” Confirm a permanent handle. Already have one? Check Customize → Contact info.'),
        button('Open Dots ↗',()=>launch('dots'),'open-dots'),
        node('hint','2. Enter the address from Dot’s welcome email. It stays on this device.'),label,choices,
        node('hint','3. In Change game, review the request and choose Email Dot. Send from the email on your ChatGPT account. Dot can start a coding task if you’ve set up Ancestral in Codex Cloud.'));
      log.replaceChildren(panel);log.scrollTop=0;
    }
    function handoff(source=field.value.trim(),resume=false){
      if(busy||recording||!source)return;
      screen='handoff';controls();
      const request=document.createElement('textarea');request.id='gpt-release-text';
      request.setAttribute('aria-label','Release request');request.maxLength=64000;
      const prefix=release+(file?' I will attach a game recording separately.':'');
      request.value=resume?source:prefix+'\n\n'+source;
      const actions=node('links',''),address=dotAddress();
      const intro=node('hint','');
      function take(kind){
        const text=request.value.trim();if(!text)return;
        if(thread.messages.at(-1)?.text!==text){thread.messages.push({role:'release',text});save();}
        launch(kind,text,kind==='email'?address:'');
      }
      const work=button('Open in ChatGPT ↗',()=>take('work'),'publish');
      const mail=button('Email Dot ↗',()=>take('email'),'email-dot');
      const share=button(file&&navigator.canShare?.({files:[file]})?'Share with clip':'Share…',()=>take('share'),'share');
      const editDot=button(address?'Change Dot':'Set up Dot',()=>{remember();setup();},'edit-dot');
      const copyOnly=button('Copy',()=>copy(request.value),'copy-request');
      actions.append(work);
      if(address)actions.append(mail);
      if(navigator.share||window.AncestralGPT?.compose)actions.append(share);
      actions.append(copyOnly,editDot);
      function check(){
        const text=request.value.trim();
        let fits=false;
        try{fits=workLink(text).length<=7600;}catch{}
        work.disabled=!text||!fits;mail.disabled=share.disabled=copyOnly.disabled=!text;
        intro.textContent=fits?'Open a draft in ChatGPT Work. Its text may stay in browser history. Check your account before you send.':
          'Too long for a ChatGPT link. Use Email Dot, Share or Copy to keep the whole request.';
      }
      request.oninput=check;check();
      log.replaceChildren(node('by','Review game change'),intro,request,actions);
      if(address)log.append(node('hint','To '+address+' · Send from your ChatGPT account email.'));
      if(source.length>64000&&!resume)note('Long reply. Review the full text before sharing.');
      log.scrollTop=0;
    }
    send.onclick=()=>{
      if(mode==='chat')return ask();
      if(mode==='app-edit')return workshop(false);
      if(screen!=='handoff'){remember();handoff();}
    };
    // Keep the same editable element during recognition. Android keyboards
    // can lose their input connection when a partial arrives in a read-only field.
    field.onbeforeinput=e=>{if(busy||recording)e.preventDefault();};
    field.oninput=()=>{if(screen!=='chat')show();edit();};
    field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&(e.metaKey||e.ctrlKey)){e.preventDefault();send.click();}};
    function dictate(){
      if(recording)return recording.stop();
      if(busy)return;
      if(screen!=='chat')show();
      listen(field,active,note,{
        start:session=>{recording=session;controls();},
        input:()=>{unclean='';thread.draft=field.value;save();},
        finish:()=>{recording=null;if(active())edit();}
      });
    }
    mic.onclick=dictate;
    const background=()=>{if(document.hidden&&!window.AncestralGPT?.start)recording?.finish();};
    document.addEventListener('visibilitychange',background);
    const watch=new MutationObserver(()=>{
      if(!active()){watch.disconnect();document.removeEventListener('visibilitychange',background);recording?.finish();file=null;}
    });
    watch.observe(modal,{childList:true,subtree:true,attributeFilter:['open']});
    glyph(send,'send');halt.hidden=true;show();connect(false);
  }
  // Both phone assistants use the same native and browser recognition sessions.
  // Callers own their drafts and decide whether to save them.
  function listen(field,active,note,hooks){
    field.blur();
    const max=field.maxLength,id=uid(),base=field.value,bridge=window.AncestralGPT;
    let live=true,committed=base,interim='',stopping=false,recognizer,timer,ready=!bridge?.start;
    const join=(a,b)=>[a.trimEnd(),b.trim()].filter(Boolean).join(' ');
    function finish(error=''){
      if(!live)return;
      live=false;clearTimeout(timer);clearInterval(ticker);
      window.removeEventListener('gpt-speech',reply);
      if(bridge?.start)bridge.stop(id,true);
      else recognizer?.abort();
      hooks.finish();
      if(!active())return;
      note(error||(!field.value.trim()?'No speech heard. Tap the mic to try again.':'Review your words before sending.'));
    }
    function stop(){
      if(stopping)return;
      stopping=true;clearTimeout(timer);timer=setTimeout(()=>finish(),4500);note('Finishing…');
      try{if(bridge?.start)bridge.stop(id,false);else recognizer.stop();}catch{finish();}
    }
    function update(){
      if(!live||!active())return;
      const value=join(committed,interim);
      field.value=value.slice(0,max);field.scrollTop=field.scrollHeight;
      hooks.input();
      if(value.length>=max)finish('Draft full. Check the last words.');
    }
    function reply({detail:q}){
      if(q?.id!==id||!live)return;
      if(q.event==='done'){finish(q.text);return;}
      ready=true;
      if(q.event==='segment'){committed=join(committed,q.text);interim='';update();}
      if(q.event==='partial'){interim=q.text;update();}
    }
    hooks.start({id,stop,finish});
    const start=Date.now(),tick=()=>{
      const elapsed=Math.floor((Date.now()-start)/1000);
      if(!stopping)note(!ready?'Starting microphone…':'Device dictation · '+Math.floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0')+' · Tap to stop');
    };
    const ticker=setInterval(tick,1000);tick();timer=setTimeout(stop,300000);
    try{
      if(bridge?.start){window.addEventListener('gpt-speech',reply);bridge.start(id);return;}
      const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
      if(!Speech||window.AncestralNative?.platform==='ios')throw Error();
      recognizer=new Speech();recognizer.lang=navigator.language;recognizer.continuous=true;recognizer.interimResults=true;
      recognizer.onresult=e=>{
        committed=base;interim='';
        for(const row of Array.from(e.results)){
          if(row.isFinal)committed=join(committed,row[0].transcript);
          else interim=join(interim,row[0].transcript);
        }
        update();
      };
      recognizer.onerror=e=>finish(e.error==='not-allowed'?'Microphone blocked. Allow access or try your keyboard.':'Dictation stopped. Check the last words or try your keyboard.');
      recognizer.onend=()=>finish();recognizer.start();
    }catch{finish('Tap the microphone on your keyboard to dictate.');field.focus();}
  }
  return {open,listen};
})();
