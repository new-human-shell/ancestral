/* The little telephone has its own contacts, not the address book of a
   device. Carry the current trip between rooms without keeping a dialog up. */
'use strict';
window.FarmDayOffPage=H=>{
  const {D,A,own,where}=H;
  const {show,canvas,animate,text,fine,actions}=FarmPage;
  const {actor,name}=D;
  const say=(k,line)=>'<div class="life-speaker off-person">'+avatar(actor(k),'life-portrait')+
    '<div><b>'+esc(name(k))+'</b>'+text(line)+'</div></div>';
  function paint(root,draw,rate=100){
    let a;
    return animate(root,(_,n,d)=>{
      a??=FarmPlacesArt.kit(d.canvas);draw(a,n,d);
    },rate);
  }
  function press(c,f,drag=false,release=null){
    const at=(e,fn)=>{
      const r=c.getBoundingClientRect();
      if(r.width&&r.height)fn((e.clientX-r.left)*A.w/r.width,(e.clientY-r.top)*A.h/r.height,e);
    };
    c.classList.add('off-touch');
    if(!drag){c.onclick=e=>at(e,f);return;}
    c.style.touchAction='none';
    let held=null;
    c.onpointerdown=e=>{
      if(held!==null)return;
      held=e.pointerId;c.setPointerCapture(e.pointerId);at(e,f);
    };
    c.onpointermove=e=>{if(e.pointerId===held)at(e,f);};
    c.onpointerup=e=>{if(e.pointerId===held){held=null;if(release)at(e,release);}};
    c.onlostpointercapture=c.onpointercancel=e=>{if(held===e.pointerId)held=null;};
  }
  const leave=['Put it away',()=>closeModal(),'off-leave'];
  const back=['‹ Number Zero',()=>H.phone(),'off-phone'];
  const present=['Back to the present',()=>FarmDay.present(),'off-present'];
  function page(title,body,list,opt={}){
    if(!own())return;
    const inTown=where();
    const score=opt.road?'busfare':'picnic';
    const root=show(title,'<span data-score="'+score+'"></span>'+(opt.alt?canvas(A.w,A.h,opt.alt):'')+body,
      [...list,!opt.front&&back,leave,inTown&&present],opt.work?'off-work':'off');
    root.classList.add('off-page');
    if(opt.draw)paint(root,opt.draw,opt.rate??100);
    return root;
  }
  function bench(title,alt,body,rows=[],opt={}){
    const root=page(title,'<div class="off-status" role="status"></div><div class="off-keys"></div><div class="off-extra"></div>'+body,
      rows,{...opt,alt,work:true});
    const status=root.querySelector('.off-status'),keys=root.querySelector('.off-keys'),more=root.querySelector('.off-extra');
    function update(line,top,bottom=[],columns=3,active=[]){
      const previous=document.activeElement,choice=previous?.dataset?.choice;
      const restore=choice&&(keys.contains(previous)||more.contains(previous));
      status.textContent=line;
      keys.replaceChildren();more.replaceChildren();keys.style.setProperty('--off-cols',columns);
      actions(top,keys);actions(bottom,more);
      if(active.length)Array.from(keys.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(active.includes(i))));
      if(restore){
        const buttons=[...keys.children,...more.children];
        (buttons.find(b=>b.dataset.choice===choice)||buttons[0])?.focus({preventScroll:true});
      }
    }
    return {root,status,update};
  }
  const notes=list=>{if(own())window.FarmDevices?.sound?.(list);};
  return {say,paint,press,page,bench,text,fine,notes,leave,back,present};
};
