/* A small portable projector. Canvas taps are shortcuts. Every action
   also has a labelled button. Keyboard controls belong to the open page. */
'use strict';
window.FarmPawHand=(()=>{
  const S=FarmPawState,A=FarmPawPaint,C=FarmPawCast,D=FarmPawCards,M=FarmPawModel;
  const {open,text,fine,show,canvas,animate,actions}=FarmPage;
  const room=['The projection desk','paw-desk','desk'];
  const book=['Back to Radicalize','radical','book'];
  const street=['Eight reels','paw-street','street'];
  const booth=['Find a seat','paw-booth','booth'];
  const studio=['Two orange cats','paw-studio','studio'];
  const tin=['Outtakes','paw-tin','tin'];
  const letters=['The invitations','paw-notes','notes'];
  const nextDay=['The next morning','paw-dawn','dawn'];
  const leave=['Keep my place',()=>closeModal(),'leave'];
  const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const escape=v=>esc(String(v));
  const label=(left,right='')=>'<div class="dp-label"><b>'+escape(left)+'</b><span>'+escape(right)+'</span></div>';
  const slip=(top,line)=>'<div class="dp-slip"><b>'+escape(top)+'</b>'+text(line)+'</div>';
  const para=(...lines)=>lines.filter(Boolean).map(text).join('');
  const read=(k,q)=>'<div class="life-speaker dp-speaker">'+avatar(C.actor(k),'life-portrait')+
    '<div><b>'+escape(C.name(k))+'</b>'+text('“'+q+'”')+'</div></div>';
  const quote=q=>'<p class="dp-quote">'+escape(q)+'</p>';
  const badge=(q,good=false)=>'<span class="dp-badge'+(good?' dp-good':'')+'">'+escape(q)+'</span>';
  const cycle=(line,stamp)=>'<div class="dp-caption">'+badge(stamp)+escape(line)+'</div>';
  const chunk=(title,body,expanded=false)=>'<details class="dp-folio"'+(expanded?' open':'')+'><summary>'+escape(title)+'</summary>'+body+'</details>';
  const grid=(k,col=2,extra='')=>'<div class="dp-grid dp-g'+col+' '+extra+'" data-doctor="'+k+'"></div>';
  const status=(k,extra='')=>'<div role="status" class="dp-status '+extra+'" data-doctor="'+k+'"></div>';
  const slot=(k,extra='')=>'<div class="'+extra+'" data-doctor="'+k+'"></div>';
  const input=(k,ask,value='',max=42)=>'<input type="text" aria-label="'+escAttr(ask)+'" placeholder="'+escAttr(ask)+
    '" value="'+escAttr(String(value))+'" maxlength="'+max+'" data-doctor="'+k+'">';
  const get=(root,k)=>root.querySelector('[data-doctor="'+k+'"]');
  const put=(root,k,html)=>{get(root,k).innerHTML=html;};
  const tell=(root,k,line)=>{get(root,k).textContent=line;};
  function buttons(root,k,options){
    const el=get(root,k);
    const focus=el.contains(document.activeElement)?document.activeElement.dataset.choice:'';
    const rows=options.filter(Boolean);
    el.replaceChildren();actions(rows,el);
    rows.forEach(([name,fn,key,,pressed,disabled,style,aria],i)=>{
      const b=el.children[i];
      if(pressed!=null)b.setAttribute('aria-pressed',String(!!pressed));
      if(disabled)b.disabled=true;
      if(style)b.classList.add('dp-'+style);
      if(aria)b.setAttribute('aria-label',aria);
      if(focus&&focus===key)(disabled?root:b).focus({preventScroll:true});
    });
    return el;
  }
  function canvasAt(k,width=224,height=112,description='A frame of Jing’s film',first=false){
    return '<canvas class="dp-image'+(first?' life-pixel':'')+'" data-doctor="'+k+'" width="'+width+'" height="'+height+
      '" role="img" aria-label="'+escAttr(description)+'"></canvas>';
  }
  function touch(target,handler){
    target.classList.add('dp-touch');
    target.onclick=e=>{
      const q=target.getBoundingClientRect();
      if(!q.width||!q.height)return;
      handler((e.clientX-q.left)*target.width/q.width,(e.clientY-q.top)*target.height/q.height);
    };
  }
  function keys(root,fn){
    root.tabIndex=-1;
    root.onkeydown=e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing||e.target.matches('input,textarea,select'))return;
      if(!root.isConnected)return;
      if(fn(e.key,e)){e.preventDefault();e.stopPropagation();}
    };
    root.focus({preventScroll:true});
  }
  const descriptions={
    title:'Jing at a projector. Doctor, a large orange cat, sits on the sill against the moon.',
    dawn:'A red lantern over the chimney. Two cups in the morning light.',
    empty:'Six empty chairs and a single cup in front of a row of bright windows.',
    desk:'Eight numbered film tins by a window and a cat.',
    street:'Eight houses along the route from the kitchen to the camera.',
    after:'People gather in the street. The invitations have changed the houses.',
    booth:'Two seats in the projection booth. A cat sleeps under the table.',
    hall:'A private screening in a room full of people.',
    cats:'Two different orange cats share the same windowsill.'
  };
  function page(title,body,list=[],picture='',style=''){
    const p=typeof picture==='string'?{kind:picture}:picture;
    const art=p?.kind;
    const score=p?.track||(art==='cats'||art==='street'||style==='play'?'pawprints':'tealeaves');
    const image=art?canvas(224,112,p.alt||descriptions[art]||title):'';
    const root=show(title,'<div class="dp dp-'+(style||'page')+'" data-score="'+score+'">'+image+body+'</div>',list,'paw');
    if(art){
      const base=FarmPlacesArt.kit(root.querySelector('.life-pixel')),s=S.read();
      animate(root,(_,n)=>D.paint(base,p,s,n),quiet()||p.still?0:172);
    }
    return root;
  }
  function sound(back){
    return [S.read().sound?'Quiet paws':'Hear Doctor',()=>{
      FarmPawSound.enable(!S.read().sound);
      back();
    },'sound','Optional little sounds'];
  }
  const clues={
    l:'Move left',r:'Move right',u:'Climb up',d:'Climb down',m:'Call out',w:'Wait a turn',p:'Use a paw'
  };
  const keymap={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',a:'l',d:'r',w:'u',s:'d',
    p:'p',e:'p',m:'m',c:'m',t:'w','.':'w',z:'undo',Backspace:'undo',x:'redo',h:'hint',i:'scent'};
  const filmstrip=str=>'<div class="dp-strip" aria-label="'+escAttr(Array.from(str,k=>M.names[k]).join(', '))+'">'+
    Array.from(str,k=>'<span aria-hidden="true">'+M.icons[k]+'</span>').join('')+'</div>';
  return {open,text,fine,room,book,street,booth,studio,tin,letters,nextDay,leave,quiet,escape,label,slip,para,read,quote,badge,
    cycle,chunk,grid,status,slot,input,get,put,tell,buttons,canvasAt,touch,keys,page,sound,clues,keymap,filmstrip};
})();
