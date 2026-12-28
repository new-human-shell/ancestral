/* Compact controls for the seven desks. Canvas gestures are conveniences.
   Every movement can also be made with a labelled button or a key. */
'use strict';
window.FarmMeasureHand=(()=>{
  const S=FarmMeasureState,A=FarmMeasureArt;
  const {open,text,fine,show,canvas,actions,animate}=FarmPage;
  const back=['Back to the floor',()=>closeModal(),'close'];
  const guide=['The hanging key','measure-guide','guide'];
  const map=['Plan of the baths','measure-map','map'];
  const tools=['My instruments','measure-tools','tools'];
  const people=['The night shift','measure-people','people'];
  const lab=['The workroom','measure-lab','lab'];
  const night=['The night orders','measure-round','round'];
  const home=['Back to the family',()=>FarmDay.present(),'home'];
  const books=['Burn Math Class','math','book'];
  const ride=['Ride the wheel','measure-ride','ride'];
  const wall=['Wall of good mistakes','measure-wall','wall'];
  const rooms=['Seven little workshops','measure-rooms','rooms'];
  const time=['Wait for a bell','measure-time','time'];
  const quit=['Leave it here',()=>closeModal(),'close'];
  const walk=k=>()=>open(S.room(k));
  const desk=i=>['The '+S.tools[i].short.toLowerCase()+' bench',()=>FarmMeasureBench.desk(i),'bench'];
  const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const place=()=>S.present()||'hall';
  const visit=(k,id,kind='look')=>{
    walk(k)();FarmGame.walkTo({kind,id});
  };
  const next=s=>[...S.next(s),'next'];
  const ribbon=(left,right='')=>'<div class="ms-ribbon"><b>'+esc(String(left))+'</b><span>'+esc(String(right))+'</span></div>';
  const date=s=>'<div class="ms-date">'+esc(S.caption(s))+'</div>';
  const slip=(title,line)=>'<section class="ms-leaf"><b>'+esc(String(title))+'</b>'+text(line)+'</section>';
  const speak=(k,line,quote=true)=>{
    const p=FarmMeasureCast.actor(k);
    return '<div class="life-speaker ms-speaker">'+avatar(p,'life-portrait')+'<div><b>'+esc(p.name)+'</b>'+
      text(quote?'“'+line+'”':line)+'</div></div>';
  };
  function field(key,ask,max,value='',big=false){
    const attr=' data-ms="'+key+'" maxlength="'+max+'" placeholder="'+escAttr(ask)+'" aria-label="'+escAttr(ask)+'" ';
    return big?'<textarea '+attr+' rows="3">'+esc(String(value))+'</textarea>':
      '<input type="text" '+attr+' value="'+escAttr(String(value))+'">';
  }
  const status=key=>'<div class="ms-status" data-ms="'+key+'" role="status"></div>';
  const grid=(key,n=2)=>'<div class="ms-grid ms-g'+n+'" data-ms="'+key+'"></div>';
  const get=(root,key)=>root.querySelector('[data-ms="'+key+'"]');
  const put=(root,key,html)=>get(root,key).innerHTML=html;
  function buttons(root,key,list){
    const el=get(root,key),rows=list.filter(Boolean);
    const focus=el.contains(document.activeElement)?document.activeElement.dataset.choice:'';
    el.replaceChildren();actions(rows,el);
    rows.forEach((row,i)=>{
      const btn=el.children[i],glyph=row[6];
      if(row[4]!=null)btn.setAttribute('aria-pressed',String(!!row[4]));
      if(row[5])btn.disabled=true;
      if(glyph!=null){
        const icon=document.createElement('canvas');
        icon.className='ms-icon';icon.width=icon.height=19;icon.setAttribute('aria-hidden','true');
        const a=A.kit(FarmPlacesArt.kit(icon));
        a.badge(9,9,glyph,S.read().learn[glyph]?.glyph??0);
        btn.prepend(icon);
      }
      if(focus&&focus===row[2]&&!btn.disabled)btn.focus({preventScroll:true});
    });
    return el;
  }
  const water=k=>['tank','drive','wheel','below','ride','bath','evening','high'].includes(k);
  function page(title,body,opts=[],art=null){
    const s=S.read(),p=typeof art==='string'?{kind:art}:art;
    const track=p?.score||(water(p?.kind)||p?.i>=5?'waterwheel':'calipers');
    const image=p?canvas(p.w||204,p.h||104,p.alt||title):'';
    const root=show(title,'<div class="ms" data-score="'+track+'">'+image+body+'</div>',opts,'measure');
    if(p){
      const layer=FarmPlacesArt.kit(root.querySelector('.life-pixel'));
      let time=0;
      root.redraw=()=>A.paint(layer,s,p,time);
      animate(root,(_,n)=>{time=n;root.redraw();},quiet()||p.static?0:p.rate||157);
    }
    return root;
  }
  function touch(root,fn){
    const el=root.querySelector('.life-pixel');
    el.classList.add('ms-touch');
    el.onclick=e=>{
      const box=el.getBoundingClientRect();
      fn((e.clientX-box.left)*el.width/box.width,(e.clientY-box.top)*el.height/box.height);
    };
  }
  function sound(again){
    return [S.read().sound?'Mute the workshops':'Try the sounds',()=>{
      const on=!S.read().sound;
      FarmMeasureSound.enable(on);
      if(on)FarmMeasureSound.call(0);
      again();
    },'sound','Little bells, wheels and strings'];
  }
  return {open,text,fine,back,guide,map,tools,people,lab,night,home,books,ride,wall,rooms,time,quit,walk,desk,quiet,
    place,visit,next,ribbon,date,slip,speak,field,status,grid,get,put,buttons,page,touch,sound};
})();
