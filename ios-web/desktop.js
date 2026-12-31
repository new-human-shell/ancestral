// Keyboard and pointer adapter for the shared web and Linux game.
// All gameplay actions still run through the ordinary farm buttons.
'use strict';
window.FarmDesktop=(()=>{
  const linux=/AncestralLinux\//.test(navigator.userAgent);
  const screen=matchMedia('(min-width: 640px)'+(linux?'':' and (hover: hover) and (pointer: fine)'));
  const html=document.documentElement,modal=document.getElementById('modal');
  const byId=id=>document.getElementById(id);
  const click=id=>byId('farm-'+id).click();
  const controller='ancestral.desktop.showPad';
  let root,pad=localStorage.getItem(controller)==='1';
  function layout(){
    html.classList.toggle('desktop-game',screen.matches);
    html.classList.toggle('desktop-pad',screen.matches&&pad);
    if(root&&screen.matches&&!byId('desktop-keys'))install();
  }
  screen.addEventListener('change',layout);
  layout();

  function tool(id){
    if(FarmLife.visiting){
      if(id==='phone')click('telephone');
      return;
    }
    FarmGame.releaseControls();
    root.querySelector('.yard-belt [data-tool="'+id+'"]')?.click();
  }
  const shortcuts={
    e:()=>click('action'),f:()=>click('telephone'),m:()=>click('chart'),t:()=>click('clock'),
    i:()=>click('settings'),x:()=>click('homes'),p:()=>tool('phone'),b:()=>tool('pack'),
    h:()=>tool('hoe'),'?':()=>{FarmGame.releaseControls();Homestead.controls();}
  };
  // FarmGame calls this only while the world owns the keyboard. Story scenes,
  // text fields, mini-games and the laptop retain their own bindings.
  function keydown(e){
    const key=e.key.toLowerCase();
    if(!Object.hasOwn(shortcuts,key))return false;
    e.preventDefault();
    if(!e.repeat)shortcuts[key]();
    return true;
  }
  function button(id,text,title,action){
    const b=document.createElement('button');
    b.id='desktop-'+id;b.type='button';b.className='desktop-key';
    b.textContent=text;b.title=title;b.onclick=action;
    return b;
  }
  function install(){
    const head=root.querySelector('.farm-head'),stage=root.querySelector('.farm-stage');
    const canvas=byId('farm-canvas');
    for(const [id,key] of [['chart','M'],['clock','T'],['settings','I']]){
      const b=byId('farm-'+id);
      b.title=b.getAttribute('aria-label')+' ('+key+')';
      b.setAttribute('aria-keyshortcuts',key);
    }
    const keys=button('keys','Controls','Keyboard and mouse controls (?)',shortcuts['?']);
    keys.setAttribute('aria-keyshortcuts','?');
    head.append(keys);
    if(document.fullscreenEnabled){
      const full=button('full','','',async()=>{
        try{
          if(document.fullscreenElement)await document.exitFullscreen();
          else await html.requestFullscreen();
        }catch{FarmGame.note('Full screen is unavailable in this window.');}
      });
      const update=()=>{
        full.title=document.fullscreenElement?'Exit full screen':'Full screen';
        full.setAttribute('aria-label',full.title);
      };
      update();document.addEventListener('fullscreenchange',update);
      head.append(full);
    }
    const act=button('act','','Interact (E, Enter or Space)',shortcuts.e);
    const use=button('use','','Use tool (F or right-click)',shortcuts.f);
    const back=button('back','Back','Stop or go back (Esc)',()=>click('cancel'));
    const bar=document.createElement('div');
    bar.className='desktop-bar';
    for(const [b,k] of [[act,'E'],[use,'F'],[back,'Esc']]){
      b.dataset.key=k;
      b.setAttribute('aria-keyshortcuts',k==='Esc'?'Escape':k);
      bar.append(b);
    }
    stage.append(bar);
    // Reuse the exact interaction labels as they change with proximity,
    // carrying a child, sitting down, choosing a tool or selecting a target.
    const source=byId('farm-action'),item=byId('farm-telephone');
    function labels(){
      act.textContent=source.getAttribute('aria-label');
      use.textContent=item.getAttribute('aria-label').split(' · ').at(-1);
    }
    const observe=new MutationObserver(labels);
    for(const b of [source,item])observe.observe(b,{attributes:true,attributeFilter:['aria-label']});
    labels();
    const active=()=>screen.matches&&!root.hidden&&!root.classList.contains('cartridge')&&!document.querySelector('dialog[open]');
    const focus=()=>{if(active())canvas.focus({preventScroll:true});};
    // A click on an item shouldn't bind the next Space press to that item.
    root.addEventListener('click',e=>{if(e.detail&&e.target.closest('button'))focus();});
    modal.addEventListener('close',focus);
    stage.addEventListener('pointerdown',e=>{
      if(!active()||e.button!==2||e.pointerType!=='mouse'||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.target!==canvas&&!e.target.matches('.farm-name-tag'))return;
      e.preventDefault();focus();shortcuts.f();
    });
  }

  function guide(row,guest){
    const entries=[
      row('WASD','Walk','Use the arrows or click a destination.'),
      row('E','Talk or interact','Enter and Space work too.'),
      row('Tab','Choose a target','Shift + Tab goes the other way.'),
      row('Esc','Back','Stop walking, leave a room or close a panel.'),
      !guest&&row('F','Use a tool','Right-click the ground or press Y.'),
      !guest&&row('[ ]','Cycle tools','Pick an item on the belt or press its key.'),
      !guest&&row('P','Phone','Use arrows to pick an app and Enter to open it.'),
      !guest&&row('B','Backpack','Check supplies and rest.'),
      row('M','Map','See the area and nearby places.'),
      row('− +','Zoom','Scroll on the world. Press 0 for 100%.'),
      row('I','Settings','Change the sound, belt and dialogue.'),
      row('T','Clock','Check the time and nearby activity.')
    ];
    return '<dl class="farm-controls-guide desktop-guide">'+entries.filter(Boolean).join('')+'</dl>'+
      '<label class="desktop-touch"><input type="checkbox" id="desktop-pad"'+(pad?' checked':'')+'> Show the on-screen gamepad</label>';
  }
  modal.addEventListener('change',e=>{
    if(e.target.id!=='desktop-pad')return;
    pad=e.target.checked;localStorage.setItem(controller,pad?'1':'0');layout();
  });
  // The phone uses a live app grid and a separate dock. Never assume a
  // fixed catalog or move the pinned buttons out of their original parent.
  modal.addEventListener('keydown',e=>{
    if(!screen.matches||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
    if(modal.dataset.kind!=='life-phone'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
    if(e.target.closest('input,textarea,select,[contenteditable]'))return;
    const apps=[...modal.querySelectorAll('.pocket-main .pocket-apps button:enabled')].filter(b=>b.getClientRects().length);
    if(!apps.length)return;
    const i=apps.indexOf(e.target),last=apps.length-1;
    let next=0;
    if(e.key==='End')next=last;
    else if(i>=0&&e.key!=='Home'){
      const cols=getComputedStyle(apps[i].parentElement).gridTemplateColumns.split(' ').length;
      next=i+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols})[e.key];
    }
    e.preventDefault();
    apps[Math.max(0,Math.min(next,last))].focus();
  });
  new MutationObserver(()=>{
    if(!screen.matches||!modal.open)return;
    if(document.body.hasAttribute('data-invite-only'))modal.querySelector('.invite-entry')?.focus();
    if(modal.dataset.kind==='life-phone'){
      const phone=modal.querySelector('.pocket-main');
      phone?.querySelector('.pocket-dock button')?.focus({preventScroll:true});
    }
  }).observe(byId('modal-content'),{childList:true});

  return {mount(node){root=node;layout();},keydown,guide,
    get enabled(){return screen.matches;},get compact(){return screen.matches&&!pad;}};
})();
