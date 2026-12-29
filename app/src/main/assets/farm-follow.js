/* Only a live trail belongs to the shared room. A zombie walks the routine
   already running in this copy of the game, even in a solo story. */
'use strict';
window.FarmFollow=(()=>{
  const names={jason:'Jason',mei:'Mei',ramya:'Ramya',luna:'Luna'};
  const name=k=>Object.hasOwn(names,k)?names[k]:'That player';
  const missing=k=>'Zombie '+name(k)+' has no reachable routine here.';
  let active='',zombie=false,request=null,renewAt=Infinity,chip;
  function label(){
    if(!chip&&active){
      chip=document.createElement('button');chip.type='button';chip.id='farm-trail';
      chip.onclick=()=>stop();
      document.querySelector('.farm-stage').append(chip);
    }
    if(!chip)return;
    chip.hidden=!active;
    const who=(zombie?'Zombie ':'')+name(active);
    chip.classList.toggle('zombie',zombie);
    chip.textContent=active?'Following '+who+'  ×':'';
    chip.setAttribute('aria-label','Stop following '+who+(zombie?' · Computer-controlled':' · Live'));
  }
  function end(reason='',release=true){
    if(!active&&!request)return false;
    const was=active||request?.role,network=!!request||!!active&&!zombie;
    active='';zombie=false;renewAt=Infinity;
    request?.resolve?.(reason||'Follow cancelled.');
    request=release&&network&&FarmTogether.active()?{role:''}:null;
    if(request)FarmTogether.flush();
    label();
    if(was&&reason&&FarmGame.isOpen())FarmGame.note(reason,5);
    return !!was;
  }
  const stop=()=>end('Stopped following.');
  function local(role){
    if(!FarmLife.household&&!FarmSpaceTime.at())FarmSpaceTime.setAt();
    const p=FarmGame.localTrail(role);
    if(!p||!FarmGame.joinTrail(p)){
      const reason=missing(role);
      if(!modal.open)FarmGame.note(reason,5);
      return reason;
    }
    active=role;zombie=true;label();
    FarmGame.note('Following Zombie '+name(role)+' · Computer-controlled',5);
    return '';
  }
  function start(role,valid=()=>true){
    if(!FarmSpaceTime.allowed())return 'Space Time access is required.';
    if(!Object.hasOwn(names,role))return 'Choose a player.';
    if(role===FarmLife.role)return 'Space-time singularity. You’re already right behind yourself.';
    if(!valid())return 'Follow cancelled.';
    const live=!!FarmTogether.pose(role);
    end('',!live);
    if(!live)return local(role);
    return new Promise(resolve=>{
      request={role,resolve,valid};
      FarmTogether.flush();
    });
  }
  function outgoing(){
    if(active&&!zombie&&!request&&performance.now()>=renewAt)request={role:active};
    return request;
  }
  function confirm(sent,msg){
    if(sent!==request)return;
    const role=sent?.role??active;
    if(!role){request=null;return;}
    if(zombie)return;
    if(sent?.valid&&!sent.valid())return end('');
    if(!FarmSpaceTime.allowed())return end('Space Time access expired.');
    if(msg.followError==='cycle')return end('Causality paradox. '+(msg.cycle||[]).map(name).join(' → ')+'.',false);
    if(msg.followError==='denied')return end('Space Time access expired. Check your key in System.',false);
    if(!Object.hasOwn(msg,'following'))return end('This world needs an update to follow players.',false);
    const pose=FarmTogether.pose(role);
    if(!pose){
      // The player may have stepped away between a tap and the reply.
      // A running trail waits for step() so a new room never closes a dialog.
      if(sent?.resolve){
        request=null;
        if(msg.following===role){request={role:''};FarmTogether.flush();}
        sent.resolve(local(role));
      }else request=null;
      return;
    }
    if(msg.following!==role)return end('Live follow ended. Choose '+name(role)+' again.',false);
    if(sent&&msg.followUntil){
      const remaining=msg.followUntil-msg.now;
      renewAt=performance.now()+(remaining>16000?remaining-15000:remaining);
    }
    if(sent?.resolve){
      if(!FarmLife.household&&!FarmSpaceTime.at())FarmSpaceTime.setAt();
      if(!FarmGame.joinTrail(pose))return end('No safe landing here. Try again outside.');
      active=role;label();
      FarmGame.note('Following '+name(role)+' live · B or walk to stop',4);
      sent.resolve('');
      FarmTogether.flush();
    }
    request=null;
  }
  function step(){
    if(!active)return null;
    if(!FarmSpaceTime.allowed()){end('Space Time access expired.');return null;}
    const pose=FarmTogether.pose(active);
    if(zombie){
      if(pose){
        end(name(active)+' is live again. Choose Follow to join them.');
        return null;
      }
      const npc=FarmGame.localTrail(active);
      if(!npc)end(missing(active));
      return npc;
    }
    if(pose)return pose;
    const role=active;
    end();
    local(role);
    return null;
  }
  return {start,stop,end,step,outgoing,confirm,name,roles:Object.keys(names),get target(){return active;},get zombie(){return zombie;}};
})();
