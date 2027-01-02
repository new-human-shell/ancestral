/* The guide is bundled for offline use. "Install" pins its availability to
   this character, not to the owner of the real device or a borrowed phone. */
'use strict';
window.FarmBtsIdeas=(()=>{
  const installed=()=>FarmLife.get('btsIdeasInstalled')===true;
  let reader=null;

  function openURL(link){
    let target;
    try{target=new URL(link);}catch{return;}
    if(target.protocol!=='https:'||target.username||target.password)return;
    if(window.AncestralNative?.openBook)AncestralNative.openBook(target.href);
    else window.open(target.href,'_blank','noopener,noreferrer');
  }
  function back(){
    if(!reader?.dialog.open)return false;
    if(!reader.app?.back?.())reader.close();
    return true;
  }
  function open(){
    if(reader?.dialog.open)return;
    const dialog=document.createElement('dialog');
    dialog.id='bts-ideas-reader';
    dialog.setAttribute('aria-label','BTS Ideas');
    dialog.innerHTML=`<div class="bi-tools">
      <button type="button" data-ideas="back" autofocus>‹ Back</button>
      <button type="button" data-ideas="real" aria-label="Get BTS Ideas on Android or iPhone">Get on Android or iPhone <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14"><path d="M3 13 13 3H5m8 0v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </div><div id="bts-ideas-root"></div>`;
    const host=dialog.querySelector('#bts-ideas-root');
    const view=host.attachShadow({mode:'open'});
    const focus=document.activeElement;
    function close(){
      if(reader?.dialog!==dialog)return;
      const previous=reader;
      reader=null;
      previous.app?.destroy?.();
      dialog.close();
      dialog.remove();
      if(focus?.isConnected)focus.focus({preventScroll:true});
    }
    reader={dialog,close};
    dialog.querySelector('[data-ideas=back]').onclick=back;
    dialog.querySelector('[data-ideas=real]').onclick=()=>openURL('https://ld0.org/bts-ideas/');
    dialog.oncancel=e=>{e.preventDefault();back();};
    dialog.onclose=close;
    // Outside the shadow tree the keyboard target is the host. Don't let
    // game shortcuts consume a letter typed into the guide's search box.
    dialog.addEventListener('keydown',e=>{
      if(!['Escape','BrowserBack'].includes(e.key))e.stopPropagation();
    });
    document.body.append(dialog);
    dialog.showModal();
    try{
      reader.app=window.mountBTSIdeas(view,{
        openURL,close,playerKey:FarmLife.keyFor(FarmLife.profile||state.profile,FarmLife.visiting)
      });
    }catch(error){
      close();
      toast('BTS Ideas could not open. Try Install on real phone at the booth.');
      console.error(error);
    }
  }
  function installAndOpen(){
    // The family Ideas page can be opened before a first walk.
    if(!FarmLife.profile)FarmLife.start({profile:state.profile});
    if(!installed()&&!FarmLife.merge({btsIdeasInstalled:true}))return;
    open();
  }
  return {installed,installAndOpen,open,back};
})();
