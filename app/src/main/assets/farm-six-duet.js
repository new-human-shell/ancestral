/* The player asks in person, by phone, or in their own SMS app. The only
   answer the game can hear is a letter sent by the other Ancestral seat.
   Neither the phone number nor the letter belongs in a cartridge save. */
'use strict';
window.FarmSixDuet=(()=>{
  const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const ticket=()=>100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000;
  const members=()=>FarmTogether.members().filter(k=>k!==FarmLife.role);
  const connected=card=>card?.as===FarmLife.role&&members().includes(card.peer);
  const name=peer=>FarmLife.names[peer]||'your friend';
  function answer(card){
    if(!connected(card))return;
    for(const e of FarmTogether.inbox()){
      if(e.outgoing||e.kind!=='note'||e.peer!==card.peer||e.who!==card.peer||
          e.to&&e.to!==card.as||!(e.id>card.after))continue;
      const words=e.line.trim().toLowerCase().replace(/[#,.!?]/g,'').split(/\s+/);
      if(words.length!==2||!words.includes(String(card.number)))continue;
      const day=days.find(k=>words.includes(k.toLowerCase())||words.includes(k.slice(0,3).toLowerCase()));
      if(day)return day;
    }
  }
  function openPhone(number,body){
    const device=window.AncestralNative;
    if(body){
      if(device?.openSms)return device.openSms(number,body);
      const separator=/iPhone|iPad/.test(navigator.userAgent)?'&':'?';
      location.href='sms:'+number+separator+'body='+encodeURIComponent(body);
    }else if(device?.openDialer)device.openDialer(number);
    else if(window.NativeCapabilities?.request){
      NativeCapabilities.request('duet-'+ticket(),JSON.stringify({
        op:'intent',action:'android.intent.action.DIAL',uri:'tel:'+number
      }));
    }else location.href='tel:'+number;
  }
  // A pair of place settings. The little paper slip changes from an
  // invitation number to the weekday the other player actually wrote.
  function table(canvas,label){
    canvas.width=174;canvas.height=50;canvas.setAttribute('aria-hidden','true');
    Object.assign(canvas.style,{width:'min(100%, 348px)',height:'auto',alignSelf:'center'});
    const {r,e,box,text}=FarmPlacesArt.kit(canvas);
    const ink='#101f32',wood='#834435',gold='#fec36d',mint='#78d0b5',cream='#ffedba';
    r(0,0,174,50,ink);
    for(let i=0;i<3;i++){
      const x=2+57*i;
      box(x,1,56,29,'#223659',ink,'#4a6577');
      r(x+28,2,1,26,ink);r(x,17,55,1,ink);
      for(let j=0;j<8;j++)r(x+3+(j*29+i*13)%50,4+(j*23+i*3)%19,1,1,j%3?'#629593':cream);
    }
    e(90,10,6,6,cream);e(93,8,6,6,'#223659');
    r(0,28,174,22,wood);r(0,28,174,2,gold);
    for(let i=0;i<4;i++)r(0,33+i*5,174,1,'#5b3236');
    for(const k of [-1,1]){
      const x=87+58*k;
      e(x,39,17,4,ink);e(x,38,15,3,mint);
      e(x+k*9,31,5,4,cream);e(x+k*9,31,3,2,wood);
      e(x,36,9,2,cream);r(x-9,26,19,10,cream);r(x-7,33,15,2,mint);
      e(x,26,9,3,cream);e(x,26,7,2,wood);
      for(const u of [x-4,x+2])for(let j=0;j<8;j++)
        r(u+Math.sin(j*.86)*1.5,20-j,1,1,'#ffedbaa8');
    }
    box(46,22,83,24,cream,ink,gold);r(48,25,79,1,wood);
    text(87,30,label,ink,2);
  }
  function start({root,button,rehearsal,state,save,done,cancel,leave}){
    const overlay=document.createElement('div'),previous=document.activeElement;
    overlay.className='six-admin';overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Find a day');
    root.append(overlay);
    let card=rehearsal?null:state.duet,closed=false,timer,back;
    // The host keeps the invitation underneath its save confirmation.
    // Pause keyboard handling and reply checks until the player decides.
    const shown=()=>!closed&&overlay.isConnected&&!overlay.inert;
    function stop(){
      if(closed)return;
      closed=true;clearInterval(timer);
      window.removeEventListener('keydown',key,true);
      overlay.remove();
      if(previous?.isConnected)previous.focus({preventScroll:true});
    }
    function end(fn){if(shown()){stop();fn();}}
    function key(e){
      if(!shown()||e.ctrlKey||e.metaKey||e.altKey)return;
      e.stopPropagation();
      if(e.key==='Escape'){e.preventDefault();if(!e.repeat)back();return;}
      if(e.target.tagName==='INPUT'&&e.key!=='Tab')return;
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Tab',' ','Enter'].includes(e.key))return;
      e.preventDefault();
      const items=[...overlay.querySelectorAll('input,button:enabled')],i=items.indexOf(document.activeElement);
      if(e.key==='Enter'||e.key===' '){
        if(!e.repeat&&i>=0)items[i].click();
        return;
      }
      const prev=e.key==='ArrowLeft'||e.key==='ArrowUp'||e.key==='Tab'&&e.shiftKey;
      items[i<0?(prev?items.length-1:0):(i+(prev?-1:1)+items.length)%items.length]?.focus();
    }
    window.addEventListener('keydown',key,true);
    function text(tag,copy){
      const n=document.createElement(tag);n.textContent=copy;overlay.append(n);return n;
    }
    function action(label,fn,primary=false){
      return button(overlay,label,fn,primary?'six-primary':'');
    }
    function page(mode,title,onBack=()=>end(cancel),slip='FOR TWO'){
      clearInterval(timer);back=onBack;
      overlay.replaceChildren();overlay.dataset.duet=mode;overlay.scrollTop=0;
      if(innerHeight>640&&!['text','call'].includes(mode)){
        table(text('canvas',''),slip);
      }
      text('h3',title);
    }
    function footer(){
      if(rehearsal)action('Scene test only',()=>end(done)).dataset.skipDuet='';
      else if(leave)action('Save & leave',()=>leave());
      action('Back',back);
      // Keep the next confirming press away from a send, test skip or exit.
      overlay.tabIndex=-1;overlay.focus({preventScroll:true});
    }
    function groupOptions(selected=[]){
      page('group','Who should be there?',pick,'SAVE A SEAT');
      const peers=members();
      selected=selected.filter(k=>peers.includes(k));
      text('p','Pick at least two friends. You’ll all have to agree on a day. No invitations go out automatically.');
      for(const peer of peers){
        const checked=selected.includes(peer);
        const b=action((checked?'✓  ':'')+name(peer),()=>{
          const scroll=overlay.scrollTop;
          groupOptions(checked?selected.filter(id=>id!==peer):[...selected,peer]);
          overlay.scrollTop=scroll;
          [...overlay.querySelectorAll('[data-peer]')].find(b=>b.dataset.peer===peer)?.focus({preventScroll:true});
        });
        b.setAttribute('aria-pressed',String(checked));
        b.dataset.peer=peer;
      }
      action('Find a day',()=>invite(selected[0],selected),true).disabled=selected.length<2;
      footer();
    }
    function pick(){
      page('pick','One more part',card&&connected(card)&&!card.group?listen:undefined);
      const peers=members();
      if(peers.length){
        text('p','“We should get together sometime.” How many times have you said that?');
        text('p','Pick someone to ask for a day. They’ll need to answer from their own account.');
        if(peers.length>1)action('Get a group together',()=>groupOptions(),true);
        for(const peer of peers)action(name(peer),()=>invite(peer));
      }else{
        text('p','Who would you like to see? Connect with them in Play together. Then come back here to ask them for a day.');
        if(!rehearsal&&leave)action('Save & open Play together',()=>leave(()=>FarmTogether.menu()),true);
        action('Check for players',pick);
      }
      footer();
    }
    function invite(peer,group){
      if(!members().includes(peer)||group?.some(id=>!members().includes(id)))return pick();
      const after=FarmTogether.inbox().reduce((n,e)=>Math.max(n,e.id),0);
      card={as:FarmLife.role,peer,after,number:ticket(),...(group?{group} : {})};
      if(!rehearsal){state.duet=card;save();}
      listen();
    }
    function question(){
      return 'When can we get together? Send me a letter in Ancestral with a day and our game number, like “Friday '+card.number+'”.';
    }
    function phone(sms){
      if(!connected(card))return pick();
      page(sms?'text':'call',sms?'Review a text':'Talk it over',listen);
      text('p',question());
      text('p','Enter the number for '+name(card.peer)+'. It stays out of your save.');
      const input=text('input','');
      input.type='tel';input.autocomplete='off';input.maxLength=32;
      input.placeholder='Phone number with country code';input.setAttribute('aria-label','Phone number');
      Object.assign(input.style,{fontSize:'18px',padding:'10px',minWidth:'0'});
      const status=text('p',sms?'You choose whether to send in Messages.':'Check the number before you call.');
      status.setAttribute('role','status');
      action(sms?'Open Messages':'Open Phone',()=>{
        if(!connected(card))return pick();
        const number=FarmPhoneNumbers.canonical(input.value);
        if(!number){status.textContent='Check the number, including its country code.';return;}
        input.value='';
        try{openPhone(number,sms?question():'');listen();}
        catch{status.textContent='Couldn’t open that app. You can ask in person, too.';}
      },true);
      footer();
    }
    // One invitation, one fresh reply from each linked seat. The newest
    // valid reply replaces an earlier day if somebody needs to reschedule.
    function replies(){
      if(!Array.isArray(card?.group)||card.as!==FarmLife.role||card.group.length<2||
          new Set(card.group).size!==card.group.length)return [];
      return card.group.map(peer=>answer({...card,peer}));
    }
    function commonDay(answers){
      return answers.length&&answers.every(day=>day===answers[0])?answers[0]:null;
    }
    function rollCall(){
      const peers=members(),group=card.group;
      if(!Array.isArray(group)||card.as!==FarmLife.role||group.some(id=>!peers.includes(id))||group.length<2||
          !group.includes(card.peer)||new Set(group).size!==group.length)return pick();
      const votes=replies(),day=commonDay(votes);
      if(day)return agree(day);
      page('roll','Getting the band back together',undefined,String(card.number));
      const conflict=new Set(votes.filter(Boolean)).size>1;
      text('p',conflict?'Different days. Ask who can move. A new answer replaces the old one.':
        'Ask each person for a day. When everybody picks the same one, the clock will start.');
      text('p','Each friend writes you a letter in Ancestral, like “Friday '+card.number+'”.');
      for(const [i,peer] of group.entries()){
        action(name(peer)+'   ·   '+(votes[i]||'Ask'),()=>{
          card.peer=peer;
          page('contact','Ask '+name(peer),listen,String(card.number));
          text('p',question());
          text('p','They can reply in Phone → Messages → '+name(card.as)+' → Write a letter.');
          action('Review a text',()=>phone(true));
          action('Call by phone',()=>phone(false));
          footer();
        });
      }
      function check(){
        if(!shown()||document.hidden)return;
        if(group.some(id=>!members().includes(id))||votes.join()!==replies().join())listen();
      }
      timer=setInterval(check,1200);
      action('Check for replies',()=>{if(!rehearsal)FarmTogether.flush();check();});
      action('Change the group',()=>groupOptions(group));
      footer();
    }
    function listen(){
      if(card?.group)return rollCall();
      if(!connected(card))return pick();
      const day=answer(card);
      if(day)return agree(day);
      page('wait','Ask '+name(card.peer),undefined,String(card.number));
      text('p',question());
      text('p','You can ask in person, too. They can reply in Phone → Messages → '+name(card.as)+' → Write a letter.');
      action('Review a text',()=>phone(true));
      action('Call by phone',()=>phone(false));
      const status=text('p','Waiting for a letter from '+name(card.peer)+'…');
      status.setAttribute('role','status');
      function check(){
        if(!shown()||document.hidden)return;
        if(!connected(card))return pick();
        const day=answer(card);
        if(day)agree(day);
      }
      timer=setInterval(check,1200);
      action('Check for a reply',()=>{
        if(!rehearsal)FarmTogether.flush();
        status.textContent='Checking… Leave and come back whenever you like.';
        check();
      });
      action('Ask someone else',pick);
      footer();
    }
    function agree(day){
      page('answer',card.group?'Everybody can make it on '+day:name(card.peer)+' suggested '+day,undefined,day.toUpperCase());
      text('p','Does '+day+' work for you?');
      action(day+' works',()=>{
        if((card.group?commonDay(replies()):answer(card))!==day)return listen();
        // Rehearsals have a fresh, disposable quest state. Keep the agreed
        // day through the scene, without saving it or the invitation.
        state.duet=card.group?{day,seats:card.group.length+1}:{day};
        if(!rehearsal)save();
        end(done);
      },true);
      action('Try another day',()=>invite(card.peer,card.group));
      action('Ask someone else',pick);
      text('p','Nothing goes out from here. Tell them what you decide.');
      footer();
    }
    // Accepting a day and walking to the next station are separate saves.
    // A reload during the conversation in between must keep the reply.
    if(days.includes(card?.day)){
      page('agreed','You picked '+card.day,undefined,card.day.toUpperCase());
      action('Tell the others',()=>end(done),true);
      action('Ask someone else',pick);
      footer();
    }else if(connected(card)||card?.group)listen();else pick();
    return {stop,back(){if(shown())back();return true;}};
  }
  return {start};
})();
