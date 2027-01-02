/* Back belongs to the current visit. Keep the actual controls (including drafts,
   event listeners and open choice folders) in memory. Replaying a choice could
   spend money, send another message or advance the story a second time. */
'use strict';
window.FarmNavigation=(()=>{
  let stack=[],current=null,mode=null;
  const handlers=new WeakMap(),destinations=new WeakMap();
  const owner=()=>window.FarmGame?.isOpen()&&FarmLife.profile&&
    (window.FarmNameless?.active||FarmFamilyKeys.authorized())&&
    FarmLife.keyFor(FarmLife.profile,FarmLife.visiting)+'/'+FarmFamilyKeys.seat();
  const active=()=>modal.open&&current&&current.owner===owner()&&current.form===modalContent.querySelector('#editor');
  const reset=()=>{stack=[];current=null;mode=null;};
  // A render hint applies only to the next synchronous render.
  function next(push){
    const hint=mode={push};
    queueMicrotask(()=>{if(mode===hint)mode=null;});
  }
  function capture(){
    const focus=modalContent.contains(document.activeElement)?document.activeElement:null;
    const scroll=[modal,modalContent,...modalContent.querySelectorAll('*')]
      .filter(el=>el.scrollTop||el.scrollLeft).map(el=>[el,el.scrollLeft,el.scrollTop]);
    return {page:current,nodes:[...modalContent.childNodes],focus,scroll};
  }
  function restore(frame){
    if(frame.page.owner!==owner()){reset();return false;}
    current=frame.page;
    dialogKind=modal.dataset.kind=current.kind;
    modalContent.replaceChildren(...frame.nodes);
    if(!modal.open)modal.showModal();
    modal.scrollTop=modalContent.scrollTop=0;
    for(const [el,x,y] of frame.scroll){el.scrollLeft=x;el.scrollTop=y;}
    if(frame.focus?.isConnected)frame.focus.focus({preventScroll:true});
    current.form.dispatchEvent(new Event('farm-resume'));
    if(current?.launcher){
      const icon=current.launcher;
      if(icon.isConnected){
        icon.focus({preventScroll:true});
        const slot=icon.getBoundingClientRect(),dock=icon.parentElement.getBoundingClientRect();
        if(slot.top<dock.top||slot.bottom>dock.bottom)icon.scrollIntoView({block:'start'});
      }
    }
    return true;
  }
  // Called before replacing #editor. Identical redraws (e.g. a sent text or
  // changing a setting) replace the page. In-place pages register below.
  function begin(kind,title){
    const id=owner(),hint=mode;
    mode=null;
    if(!active()||!id||kind==='six'||current.kind==='six'||modal.querySelector('.close[hidden]'))reset();
    if(!id||kind==='six')return;
    const different=current&&(current.kind!==kind||current.title!==title);
    if(current&&(hint?.push??different)){
      stack.push(capture());
      if(stack.length>48)stack.splice(1,1);
    }
    current={kind,title,owner:id};
  }
  function mount(){
    if(!current)return;
    current.form=modalContent.querySelector('#editor');
    const b=document.createElement('button');
    b.type='button';b.className=stack.length?'game-return pocket-return':'game-return';
    b.title=stack.at(-1)?.page.launcher?'Back to my phone':'Back';
    b.setAttribute('aria-label',b.title);
    b.innerHTML='<svg aria-hidden="true" width="24" height="20" viewBox="0 0 24 20" fill="currentColor"><path d="M9 2h4v3h-3v3h12v4H10v3h3v3H9v-3H6v-3H3V8h3V5h3z"/></svg>';
    // Leave the arrow unlabelled visually until the player holds it.
    let timer,held=false;
    const stop=()=>clearTimeout(timer);
    b.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      held=false;
      timer=setTimeout(()=>{
        if(!b.isConnected||!modal.open)return;
        held=true;
        const prior=stack.at(-1)?.page,destination=destinations.get(current?.form)?.();
        const hint=document.createElement('span');
        hint.className='back-hint';hint.setAttribute('role','status');
        hint.textContent=destination?'Back to '+destination:prior?.launcher?'Back to my phone':prior?.title?'Back to '+prior.title:'Back to the game';
        b.after(hint);setTimeout(()=>hint.remove(),2000);
      },520);
    };
    b.onpointerleave=b.onpointerup=b.onpointercancel=stop;
    b.oncontextmenu=e=>e.preventDefault();
    b.onclick=e=>{stop();if(held&&e.detail){held=false;return;}if(b.isConnected&&modal.open)handleBack();};
    modalContent.querySelector('.dialog-head').prepend(b);
  }
  function onBack(callback,root){
    const form=root.closest('#editor');
    if(!form)return;
    destinations.delete(form);
    handlers.set(form,()=>root.isConnected&&callback());
    const b=modalContent.querySelector('.game-return');
    if(b){b.title='Back';b.setAttribute('aria-label','Back');}
  }
  function trail(root){
    const steps=[];
    onBack(()=>{
      if(!steps.length)return false;
      steps.pop().undo();return true;
    },root);
    const form=root.closest('#editor');
    if(form)destinations.set(form,()=>root.isConnected&&steps.at(-1)?.name);
    return undo=>{
      const name=modalContent.querySelector('#modal-title')?.textContent.trim();
      steps.push({undo,name});if(steps.length>64)steps.shift();
    };
  }
  function back(){
    if(!active()){
      // A seat may be revoked while a picker is open. Discard its controls,
      // including the old phone icons. Rebuild only the current player's phone.
      const phone=current&&current.owner!==owner()&&stack.some(frame=>frame.page.phoneRoute);
      reset();
      if(phone&&owner()){FarmDevices.home();return true;}
      return false;
    }
    if(handlers.get(current.form)?.())return true;
    return pop();
  }
  function pop(){
    return active()&&!!stack.length&&restore(stack.pop());
  }
  // End a completed transaction at its own live parent, even if a picker,
  // editor and confirmation were opened along the way.
  function returnTo(root){
    if(!active())return false;
    const form=root.closest('#editor');
    for(let i=stack.length-1;i>=0;i--){
      if(stack[i].page.form===form)return restore(stack.splice(i)[0]);
    }
    return false;
  }
  function suspend(){
    if(!active())return null;
    const frame=capture(),parents=stack;
    return ()=>{
      if(modal.open||frame.page.owner!==owner())return false;
      stack=parents;
      return restore(frame);
    };
  }
  function launch(icon,route){
    if(active()){current.launcher=icon;current.phoneRoute=route;}
  }
  const phoneRoute=()=>active()&&stack.find(frame=>frame.page.phoneRoute)?.page.phoneRoute;
  // A Phone shortcut ends the app visit. Reopening the launcher as a
  // child would make Back open the app the player just left.
  function returnToPhone(){
    const icon=active()&&stack.find(frame=>frame.page.launcher)?.page.launcher;
    return !!icon&&returnTo(icon);
  }
  return {phoneRoute,returnToPhone,begin,mount,reset,back,pop,returnTo,onBack,trail,suspend,launch,push:()=>next(true),replace:()=>next(false)};
})();
