/* Only What? attaches a card. A visible message asks for its own preview by
   ID. No URL, referrer, cookies or image requests go to an outside site here. */
'use strict';
window.FarmLinkPreview=(()=>{
  function link(raw){
    if(raw.length>2048||raw.includes('\\'))return;
    try{
      const u=new URL(raw.replace(/^http:\/\//i,'https://').replace(/^www\./i,'https://www.'));
      if(u.protocol!=='https:'||u.username||u.password||u.port||u.href.length>2048||
         !/^(?:[a-z0-9-]+\.)+[a-z][a-z0-9-]*$/.test(u.hostname)||
         /(?:^|\.)(?:local|internal|lan|localhost|home|arpa|onion)$/.test(u.hostname))return;
      return u;
    }catch{}
  }
  function anchor(u){
    const a=document.createElement('a');
    a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';
    a.onclick=e=>{
      if(!window.PorchNative?.openWhatLink)return;
      e.preventDefault();
      if(e.isTrusted)PorchNative.openWhatLink(u.href);
    };
    return a;
  }
  function attach(box,body,alive,room){
    const matches=body.matchAll(/\b(?:https?:\/\/|www\.)[^\s<>"'\x60]+/gi);
    let first,until=0;
    const text=document.createDocumentFragment();
    for(const match of matches){
      const raw=match[0].replace(/[.,;:!?\]})。，、！？）]+$/u,'');
      const u=link(raw);
      if(!u)continue;
      if(!first)first={u,raw};
      const a=anchor(u);a.textContent=raw;
      text.append(body.slice(until,match.index),a);
      until=match.index+raw.length;
    }
    if(!first)return;
    const {u,raw}=first;
    const alone=body.trim()===raw;
    text.append(body.slice(until));
    box.replaceChildren();
    if(!alone)box.append(text);
    const card=anchor(u),art=document.createElement('span'),info=document.createElement('span');
    card.className='wt-link';card.dir='ltr';
    const headline=document.createElement('bdi'),site=document.createElement('small');
    headline.textContent=u.pathname==='/'&&!u.search?u.hostname:u.pathname.slice(1)+u.search;
    site.textContent=u.hostname;info.append(headline,site);art.className='wt-link-art';
    card.append(art,info);box.append(card);
    const message=Number(box.closest('article').dataset.id);
    if(!Number.isSafeInteger(message)||!room)return;
    const watch=new IntersectionObserver(async entries=>{
      if(!entries.some(e=>e.isIntersecting)||!alive())return;
      watch.disconnect();
      try{
        const preview=await FarmTogether.what('what-preview',{room,message});
        if(!alive()||!card.isConnected)return;
        if(preview.title)headline.textContent=preview.title;
        if(preview.site&&preview.site.toLowerCase()!==u.hostname)
          site.textContent=u.hostname+' · '+preview.site;
        if(/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(preview.image)){
          const img=new Image();img.alt='';img.decoding='async';
          img.onload=()=>art.replaceChildren(img);img.src=preview.image;
        }
      }catch{} // The original destination remains available offline.
    },{root:box.closest('.wt-log'),rootMargin:'100px'});
    watch.observe(card);
  }
  return {attach};
})();
