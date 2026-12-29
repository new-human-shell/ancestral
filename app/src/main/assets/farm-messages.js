/* Real player conversations use the signed-in seat's receipts. No message
   body, portrait or address is copied into a character's story save. */
'use strict';
window.FarmMessages=(()=>{
  function badge(button){
    const count=FarmTogether.unread();
    const mark=button.querySelector('.message-badge');
    if(!count)mark?.remove();
    else{
      const dot=mark||document.createElement('span');
      dot.className='message-badge';
      dot.textContent=String(count);
      dot.setAttribute('aria-hidden','true');
      if(!mark)button.append(dot);
    }
    const label=button.getAttribute('aria-label').replace(/, \d+ unread$/,'');
    button.setAttribute('aria-label',label+(count?', '+count+' unread':''));
  }
  function when(at){
    const time=new Date(at),now=new Date();
    return time.toDateString()===now.toDateString()?
      time.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}):
      time.toLocaleDateString(undefined,{month:'short',day:'numeric',year:time.getFullYear()!==now.getFullYear()?'numeric':undefined});
  }
  function conversation({peer,name,last,unread}){
    const row=document.createElement('button');
    row.type='button';row.className='message-thread';row.dataset.choice='thread-'+peer;
    row.innerHTML=FarmPage.portrait(peer)+'<span class="message-copy"><span class="message-head"><strong></strong><time></time></span><span class="message-preview" dir="auto"></span></span>';
    row.querySelector('strong').textContent=name;
    if(last)row.querySelector('time').textContent=when(last.at);
    row.querySelector('.message-preview').textContent=last?
      (last.outgoing?'You · ':'')+last.line:'Write a message';
    if(unread){
      const count=document.createElement('span');
      count.className='message-unread';count.textContent=String(unread);
      count.setAttribute('aria-label',unread+' unread');
      row.querySelector('time').before(count);
    }
    row.onclick=()=>FarmTogether.thread(peer);
    return row;
  }
  function render(list,hint,roster){
    const threads=new Map();
    for(const last of FarmTogether.inbox()){
      const {peer,name}=last;
      if(!threads.has(peer))threads.set(peer,{peer,name,last,unread:0});
      if(last.unread)threads.get(peer).unread++;
    }
    // Include every other player, even before the first letter is sent.
    for(const peer of roster)if(!threads.has(peer))threads.set(peer,{peer,name:FarmLife.names[peer]});
    const selected=list.contains(document.activeElement)&&document.activeElement.dataset.choice;
    list.replaceChildren(...Array.from(threads.values(),conversation));
    if(selected)Array.from(list.children).find(b=>b.dataset.choice===selected)?.focus({preventScroll:true});
    hint.textContent=threads.size?'Tap a player to read or write.':FarmTogether.active()?
      'Invite someone to start a conversation.':'Join family play to see your conversations.';
  }
  function mount(list,hint,roster){
    list.classList.add('message-inbox');
    list.setAttribute('aria-label','Player conversations');
    render(list,hint,roster);
  }
  function refresh(){
    if(!modal.open)return;
    const button=modal.querySelector('.pocket-main [data-app=messages]');
    if(button)badge(button);
    const list=modal.querySelector('.message-inbox');
    if(list)render(list,modal.querySelector('.directory-hint'),FarmTogether.members());
  }
  function phoneTexts(){
    const fromPhone=!!modal.querySelector('.pocket-return'),player=FarmLife.role;
    FarmAdmin.open('messages');
    if(fromPhone)FarmAdmin.fromPhone({id:'messages',player,top:0});
  }
  function open(prefer){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    FarmPocket.messages(prefer,mount);
  }
  return {open,refresh,badge,phoneTexts};
})();
