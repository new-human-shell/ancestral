/* A follow exists for one live walk. The room serializes changes to the
   graph. A local tap can cancel even while the reply is still in flight. */
'use strict';
window.FarmFollow=(()=>{
  const names={jason:'Jason',mei:'Mei',ramya:'Ramya',luna:'Luna'};
  const name=k=>Object.hasOwn(names,k)?names[k]:'That player';
  const offline=k=>name(k)+' isn’t here live. Only the automatic “zombie” routine is running.';
  let active='',request=null,renewAt=Infinity,chip;
  function label(){
    if(!chip&&active){
      chip=document.createElement('button');chip.type='button';chip.id='farm-trail';
      chip.onclick=()=>stop();
      document.querySelector('.farm-stage').append(chip);
    }
    if(!chip)return;
    chip.hidden=!active;
    chip.textContent=active?'Following '+name(active)+'  ×':'';
    chip.ariaLabel='Stop following '+name(active);
  }
  function end(reason='',release=true){
    if(!active&&!request)return false;
    const was=active||request?.role;
    active='';renewAt=Infinity;
    request?.resolve?.(reason||'Follow cancelled.');
    request=release&&FarmTogether.active()?{role:''}:null;
    if(request)FarmTogether.flush();
    label();
    if(was&&reason&&FarmGame.isOpen())FarmGame.note(reason,5);
    return !!was;
  }
  const stop=()=>end('Stopped following.');
  function start(role,valid=()=>true){
    if(!FarmSpaceTime.allowed())return 'Space Time access is required.';
    if(!Object.hasOwn(names,role))return 'Choose a player in your shared world.';
    if(role===FarmLife.role)return 'Space-time singularity. You’re already right behind yourself.';
    if(!FarmTogether.members().includes(role))return name(role)+' isn’t connected here. The local character is automated. Join the same world first.';
    end('',false);
    return new Promise(resolve=>{
      request={role,resolve,valid};
      FarmTogether.flush();
    });
  }
  function outgoing(){
    if(active&&!request&&performance.now()>=renewAt)request={role:active};
    return request;
  }
  function errorFor(msg,role){
    if(msg.followError==='cycle')return 'Causality paradox. '+(msg.cycle||[]).map(name).join(' → ')+'.';
    if(msg.followError==='denied')return 'Space Time access expired. Check your key in System.';
    if(!Object.hasOwn(msg,'following'))return 'This world needs an update to follow players.';
    return offline(role);
  }
  function confirm(sent,msg){
    if(sent!==request)return;
    if(!sent&&!active)return;
    const role=sent?.role??active;
    if(!role){request=null;return;}
    if(sent?.valid&&!sent.valid())return end('');
    if(msg.following!==role||!FarmTogether.pose(role)){
      const reason=errorFor(msg,role);
      return end(reason,msg.following===role);
    }
    if(!FarmSpaceTime.allowed())return end('Space Time access expired.');
    if(sent&&msg.followUntil){
      const remaining=msg.followUntil-msg.now;
      renewAt=performance.now()+(remaining>16000?remaining-15000:remaining);
    }
    if(sent?.resolve){
      if(!FarmSpaceTime.at())FarmSpaceTime.setAt();
      if(!FarmGame.joinTrail(FarmTogether.pose(role)))return end('No safe landing here. Try again outside.');
      active=role;label();
      FarmGame.note('Following '+name(role)+' · B or walk to stop',4);
      sent.resolve('');
      FarmTogether.flush();
    }
    request=null;
  }
  function step(){
    if(!active)return null;
    const pose=FarmTogether.pose(active);
    if(!pose||!FarmSpaceTime.allowed()){
      end(pose?'Space Time access expired.':offline(active));return null;
    }
    return pose;
  }
  return {start,stop,end,step,outgoing,confirm,name,get target(){return active;}};
})();
