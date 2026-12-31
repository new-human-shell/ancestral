/* Come · an invitation starts with a person, without a phone or email
   requirement. Only an explicit decision on the inviting device admits them. */
'use strict';
window.FarmCome=(()=>{
  const {text,fine,actions}=FarmPage,{sheet,act}=FarmTrust;
  const base='https://ld0.org/yhwh/ios/ancestral/#come=';
  const valid=id=>/^[0-9a-f]{32}$/.test(id);
  const visible=root=>root.isConnected&&modal.open;
  const hosted=(op,fields)=>FarmJoin.identity('identity-come-'+op,fields);
  const guestName=row=>row.name+(row.active?' · Signed in':'');
  function open(){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(FarmLife.visiting||!FarmFamilyKeys.authorized())return;
    const root=sheet('Come',
      '<div class="come-start">'+
      '<div class="come-current"></div>'+
      '<label for="come-name">Who’s coming?</label>'+
      '<div class="come-person"><input id="come-name" class="porch-box" placeholder="New guest’s name" enterkeyhint="go" maxlength="60" autocomplete="off">'+
      '<button type="button" class="come-face" aria-label="Change guest portrait"><img alt=""><span>Change</span></button></div>'+
      '<div class="come-picks"></div><div class="come-action"></div>'+
      fine('Show a QR code or send a link. You’ll approve them here.')+
      '<div class="come-saved" hidden><label for="come-player">Or invite a returning player</label>'+
      '<select class="porch-box" id="come-player"></select><div class="come-again"></div></div>'+
      '<div class="come-tools"></div></div>');
    const input=root.querySelector('#come-name'),players=root.querySelector('#come-player');
    const picks=root.querySelector('.come-picks'),current=root.querySelector('.come-current');
    const primary=root.querySelector('.come-action'),tools=root.querySelector('.come-tools');
    let records=[],revision,active,look=Math.floor(Math.random()*16),appearance;
    const face=root.querySelector('.come-face');
    function portrait(){
      appearance=AvatarMaker.normalize(AvatarMaker.preset(look%16,look%2?'Male':'Female'));
      face.querySelector('img').src=AvatarMaker.image(appearance,'portrait');
    }
    face.onclick=()=>{look=(look+1)%16;portrait();};
    portrait();
    function start(row){
      if(active)return showInvite(active);
      const name=input.value.trim();
      if(!row&&!name){input.focus();root.querySelector('.porch-hint').textContent='Enter a name or choose a returning player.';return;}
      input.blur();
      return act(root,async()=>{
        if(!row&&!records.length)await loadPlayers();
        if(!visible(root))return;
        const match=!row&&records.find(x=>same(x.name,name));
        if(match)return choose(match);
        await create(row,name);
      });
    }
    function choose(row){
      const name=input.value.trim();
      const pick=sheet('Which '+name+'?',text('There’s already a player with this name.'),[
        ['Invite '+row.name,()=>act(pick,()=>create(row,'',pick)),'come-existing','Keep their character and progress'],
        ['Create a new guest',()=>act(pick,()=>create(null,name,pick)),'come-different','A different person with the same name'],
        ['Cancel',()=>FarmNavigation.pop()||open(),'come-back']]);
    }
    async function create(row,name,page=root){
      const data=row?{role:row.role,ifContactRevision:revision}:
        {profile:{name,sex:appearance.sex,appearance}};
      const {invite}=await hosted('open',data);
      if(!visible(page))return;
      if(page!==root)FarmNavigation.replace();
      showInvite(invite,row);
    }
    function same(a,b){return a.trim().toLowerCase()===b.trim().toLowerCase();}
    function suggestions(){
      picks.replaceChildren();
      const q=input.value.trim().toLowerCase();
      if(q)actions(records.filter(row=>row.name.toLowerCase().includes(q)).slice(0,3)
        .map(row=>['Invite '+row.name,()=>start(row),'come-suggest','Returning player']),picks);
    }
    input.oninput=suggestions;
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();start();}};
    actions([['Make invitation',()=>start(),'come-start']],primary);
    actions([['Invite this player',()=>{
      const row=records.find(r=>r.role===players.value);
      if(row)return start(row);
      players.focus();
      root.querySelector('.porch-hint').textContent='Choose a player first.';
    },'come-again']],root.querySelector('.come-again'));
    actions([['Help sign in',()=>FarmJoin.help(open),'come-help'],
      ['Manage access',()=>FarmInvites.requests(open),'come-manage'],
      ['Save a phone or email',()=>FarmInvites.picker(input.value.trim(),open),'come-save']],tools);
    async function loadPlayers(){
      const data=await FarmInvites.listAccess(true);
      if(!visible(root))return;
      revision=data.contactRevision;
      records=data.assignments.filter(r=>r.role!==FarmFamilyKeys.seat()).sort((a,b)=>a.name.localeCompare(b.name));
      const saved=players.value;
      players.replaceChildren(new Option('Choose a player…',''),...records.map(r=>new Option(guestName(r),r.role)));
      if(records.some(r=>r.role===saved))players.value=saved;
      root.querySelector('.come-saved').hidden=!records.length;
      const count=data.pending?.length;
      tools.querySelector('[data-choice=come-help]').textContent='Help sign in'+(count?' · '+count+' waiting':'');
      suggestions();
    }
    async function refresh(){
      try{
        const [{invite}]=await Promise.all([hosted('status'),loadPlayers()]);
        if(!visible(root))return;
        active=invite;
        current.replaceChildren();
        if(active)actions([['Continue with '+active.name,()=>showInvite(active),'come-resume',
          active.answer?'Ready for approval':'Show the QR code or resend the link']],current);
        for(const el of root.querySelectorAll('.come-start > :not(.come-current):not(.come-tools):not(.come-saved)'))el.hidden=!!active;
        root.querySelector('.come-saved').hidden=!!active||!records.length;
      }catch(e){if(visible(root))root.querySelector('.porch-hint').textContent=e.message;}
    }
    root.closest('form').addEventListener('farm-resume',refresh);
    refresh();
  }
  function showInvite(invite,row){
    if(!valid(invite?.link))return;
    const link=invite.link,url=base+link;
    const root=sheet('Invite '+invite.name,
      '<div class="come-host"><div class="come-response" aria-live="polite"></div>'+
      '<div class="come-send">'+
      '<div class="come-scan"><canvas class="come-qr" aria-label="Come invitation QR code"></canvas>'+
      '<div>'+text('Scan with their camera and tap Join.')+
      fine('Already in the app? Tap Join with Come and enter')+
      '<strong class="come-number">'+esc(invite.code.slice(0,4)+' '+invite.code.slice(4))+'</strong></div></div>'+
      '<div class="come-share"></div><input class="porch-box come-link" aria-label="Invitation link" readonly hidden>'+
      '</div><div class="come-clock" role="status"></div><div class="come-end"></div></div>');
    const qr=root.querySelector('.come-qr'),field=root.querySelector('.come-link');
    const response=root.querySelector('.come-response'),clock=root.querySelector('.come-clock');
    const send=root.querySelector('.come-send'),end=root.querySelector('.come-end');
    const message='Come play Ancestral with me! Open this link and tap Join. '+url;
    const slot=FarmFamilyKeys.seat(),live=()=>visible(root)&&slot===FarmFamilyKeys.seat();
    let timer,busy=false,finished=false,answer=null;
    field.value=url;
    if(!FarmComeQR.draw(qr,url))qr.hidden=true;
    const draft=channel=>{
      if(!live()||finished||answer)return;
      const to=FarmTrust.contact(channel==='email'?row?.email:row?.phone);
      FarmTrust.compose(to||'',message,channel);
    };
    async function copy(){
      if(!live()||finished||answer)return;
      field.hidden=false;
      if(await FarmTrust.copy(field,'Copied. Share the link with your guest.'))field.hidden=true;
    }
    async function share(){
      if(!live()||finished||answer)return;
      try{
        if(window.PorchNative?.share)return PorchNative.share(message);
        if(navigator.share)return await navigator.share({text:message});
      }catch(e){if(e.name==='AbortError')return;}
      return copy();
    }
    actions([['Email',()=>draft('email'),'come-email'],['Text',()=>draft('sms'),'come-sms'],
      ['Copy link',copy,'come-copy'],(window.PorchNative?.share||navigator.share)&&['Share…',share,'come-share']],root.querySelector('.come-share'));
    function exit(){if(!FarmNavigation.pop())open();}
    function finish(note){
      clearTimeout(timer);
      finished=true;
      send.hidden=true;
      clock.textContent='';
      response.replaceChildren();
      response.insertAdjacentHTML('afterbegin',text(note));
      end.replaceChildren();
      actions([['Done',exit,'come-done']],end);
    }
    function decide(accept){
      if(finished||!live()||accept&&!answer)return;
      return act(root,async()=>{
        await hosted(accept?'admit':'close',{link,answer:answer?.id});
        if(!live())return;
        if(accept){FarmTogether.flush();finish(invite.name+' can play now. Their device will remember them.');}
        else{finished=true;clearTimeout(timer);exit();}
      });
    }
    actions([['Cancel invitation',()=>decide(false),'come-cancel']],end);
    function update(v){
      if(!v||v.link!==link)return finish('This invitation has ended.');
      const left=Math.max(0,Math.ceil((v.until-Date.now())/60000));
      clock.textContent=left?'Expires in '+left+(left===1?' minute':' minutes'):'Checking expiration…';
      if(v.answer?.id===answer?.id)return;
      answer=v.answer;
      send.hidden=!!answer;
      response.replaceChildren();
      if(!answer)return;
      const device={android:'Android',ios:'iPhone or iPad',browser:'Browser'}[answer.platform]||'Device';
      response.insertAdjacentHTML('afterbegin','<div class="come-match">'+fine(device)+
        '<strong>'+esc(answer.match)+'</strong>'+text('Ask for the words on their screen. Let them in only if both words match.')+'</div>');
      actions([['Let '+invite.name+' in',()=>decide(true),'come-admit']],response);
      modal.scrollTop=0;
    }
    async function refresh(){
      clearTimeout(timer);
      if(!live()||finished||busy)return;
      busy=true;
      try{
        if(document.hidden||root.hasAttribute('aria-busy'))return;
        const {invite:v}=await hosted('status');
        if(live()&&!finished&&!root.hasAttribute('aria-busy'))update(v);
      }catch{if(live())clock.textContent='Reconnecting…';}
      finally{busy=false;if(live()&&!finished)timer=setTimeout(refresh,1800);}
    }
    update(invite);
    root.closest('form').addEventListener('farm-resume',refresh);
    timer=setTimeout(refresh,1200);
  }
  function join(token='',message=''){
    if(window.FarmNameless?.active||FarmLife.visiting)return;
    if(FarmJoin.waiting())return FarmJoin.signIn();
    if(FarmFamilyKeys.authorized()||FarmJoin.current()){
      return sheet('You’re signed in',text('Open the invitation on the device that needs to join. Your character here hasn’t changed.'),
        [['Done',closeModal,'come-close']]);
    }
    const linked=valid(token);
    const root=sheet('Join with Come',
      '<div class="come-guest">'+(linked?
        text('Ready to play? Your host will see a request when you tap Join.'):
        '<label for="come-ticket">Enter the invitation number or paste the link.</label>'+
        '<input id="come-ticket" class="porch-box" placeholder="0000 0000" inputmode="numeric" autocomplete="off" maxlength="140" enterkeyhint="go">')+
      '<div class="come-action"></div></div>',[
        ['Back to sign-in',()=>{if(!root.hasAttribute('aria-busy'))FarmJoin.signIn();},'come-back']]);
    const field=root.querySelector('#come-ticket');
    const submit=()=>act(root,async()=>{
      const raw=linked?token:field.value.trim();
      const ticket=raw.startsWith(base)?raw.slice(base.length):raw.replace(/[\s-]/g,'');
      if(!valid(ticket)&&!/^\d{8}$/.test(ticket))throw Error('Use the eight digits or the full Come link.');
      field?.blur();
      await FarmJoin.meet(root,ticket);
    });
    actions([['Join',submit,'come-join']],root.querySelector('.come-action'));
    if(field)field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit();}};
    if(message||token&&!linked)root.querySelector('.porch-hint').textContent=message||'Incomplete invitation. Ask for a new link.';
    modal.querySelector('.close').hidden=true;
    return root;
  }
  return {open,join};
})();
