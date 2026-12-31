'use strict';
window.FarmCloseLook=(()=>{
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  function button(text,action,label){
    const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;
    if(label)b.setAttribute('aria-label',label);
    return b;
  }
  const aims={...FarmShelfFocus,
    step:[[.88,.24,3.5]],island:[[.29,.68,2.6]],stools:[[.4,.34,3.6]],cabinet:[[.41,.17,2.55]],
    advent:[[.60,.39,3.2],[.50,.68,1.75],[.50,.77,1.75],[.50,.86,1.75],[.50,.93,1.75]],
    flower:[[.5,.76,1.8]],upper:[[.59,.46,4.2]],stocking:[[.59,.39,2.5]],
    mantel:[[.60,.28,3.9]],'side-table':[[.72,.77,2.6]],
    notes:[[.68,.54,1.8],[.53,.21,2.5]],harry:[[.55,.2,1.25]],'fly-guy':[[.33,.35,1.9]],
    mom:[[.58,.53,1.5],[.21,.91,4]],retron:[[.6,.33,1.65]],
    snacks:[[.54,.39,2.1]],peppa:[[.56,.54,1.4]],movie:[[.17,.46,2.5]],
    posters:[[.11,.32,3.2],[.58,.38,2.1],[.82,.53,3.2]],
    sheet:[[.25,.52,1.9],[.76,.55,2]],
    wave:[[.46,.78,2.1]],down:[[.49,.35,2.9]],books:[[.52,.20,1.5]],
    moon:[[.47,.36,2.2]],barn:[[.46,.20,3.1]]
  };
  function show(first,places,back,selected){
    const root=FarmPage.show(first.name,
      '<div class="detail-stage"><canvas></canvas><img hidden draggable="false" alt=""></div>'+
      '<div class="detail-mode" role="group" aria-label="View"></div><div class="detail-controls"></div>'+
      '<div class="detail-count" aria-live="polite" hidden></div>'+
      '<div class="detail-caption" aria-live="polite" hidden></div>',[],'house-detail');
    const find=s=>root.querySelector(s),stage=find('.detail-stage'),canvas=find('canvas');
    const caption=find('.detail-caption'),ctrl=find('.detail-controls'),title=modal.querySelector('#modal-title');
    const trail=[],touches=new Map();
    let playback,layer,level,photo=false,artView,images=[],frame=0;
    const modes=find('.detail-mode'),count=find('.detail-count');
    const print=stage.querySelector('img');
    const game=button('Game art',()=>{if(photo)visit(place,artView.chosen,artView);});
    const real=button('Photo',()=>{
      if(photo)return;
      artView={scale,x,y,chosen,reading:!caption.hidden};showPhoto();
    });
    const prevPhoto=button('‹',()=>slide(-1),'Previous original photo');
    const nextPhoto=button('›',()=>slide(1),'Next original photo');
    modes.append(game,real);
    let place,picture,scale=1,x=0,y=0,chosen=-1,drag,version=0,rect;
    const minus=button('−',()=>zoom(scale/1.6),'Zoom out'),plus=button('+',()=>zoom(scale*1.6),'Zoom in');
    const fit=button('1×',()=>zoom(1),'Fit view');
    fit.className='detail-fit';
    const rewind={broadcast:'aristocats',aristocats:'butler',butler:'waltz',waltz:'movie','peppa-show':'one'};
    const previous=button('◂◂',()=>go(rewind[place.id]),'Earlier scene');
    const read=button('Aa',()=>{
      if(!caption.hidden){caption.hidden=true;return;}
      showLabel(chosen>=0?chosen:place.items.findIndex(Boolean));
    },'Read inscription');
    ctrl.append(prevPhoto,minus,fit,plus,nextPhoto,read,previous);
    function showLabel(i){
      if(!place.items[i])return;
      caption.textContent=place.items[i];caption.hidden=false;
    }
    const up=button('‹',()=>{
      if(!trail.length){if(back)back();else closeModal();return;}
      const state=trail.pop();visit(state.place,state.chosen,state);
    },'Back');
    up.className='detail-back';
    modal.querySelector('.dialog-head').prepend(up);
    const resize=new ResizeObserver(()=>render());resize.observe(stage);
    const cleanup=new MutationObserver(()=>{
      if(root.isConnected)return;
      resize.disconnect();cleanup.disconnect();touches.clear();clearInterval(playback);release();
    });
    cleanup.observe(modal,{childList:true,subtree:true});
    const g=canvas.getContext('2d');
    const channels={broadcast:'tv','peppa-show':'tablet',aristocats:'aristocats'};
    function release(){
      print.removeAttribute('src');print.hidden=true;
      images=[];
    }
    function mode(on){
      release();photo=on;
      game.setAttribute('aria-pressed',String(!on));real.setAttribute('aria-pressed',String(on));
      stage.dataset.view=on?'photo':'art';canvas.hidden=on;
      count.hidden=prevPhoto.hidden=nextPhoto.hidden=true;
      previous.hidden=on||!rewind[place.id];
      read.hidden=on||!place.items.some(Boolean)||!!channels[place.id];
      caption.hidden=true;caption.textContent='';ctrl.hidden=false;
      touches.clear();drag=null;
    }
    function slide(step){
      if(photo&&images.length>1)showPhoto((frame+step+images.length)%images.length);
    }
    async function showPhoto(n=0){
      const token=++version;
      clearInterval(playback);mode(true);stage.removeAttribute('data-level');
      images=FarmHomePhotos.list(place);frame=n;
      count.hidden=prevPhoto.hidden=nextPhoto.hidden=images.length<=1;
      count.textContent=(n+1)+' / '+images.length;
      fit.textContent='1×';minus.disabled=true;plus.disabled=true;
      picture=layer=rect=null;scale=1;x=y=0;
      stage.classList.remove('panning');
      stage.setAttribute('aria-busy','true');
      try{
        print.alt=place.name;
        print.src=images[n];
        await print.decode();
        if(token!==version||!root.isConnected)return;
        picture=print;render();print.hidden=false;
      }catch{
        if(token===version){caption.hidden=false;caption.textContent='Photo unavailable';}
      }finally{if(token===version)stage.removeAttribute('aria-busy');}
    }
    function render(){
      if(!picture||!root.isConnected)return;
      const w=stage.clientWidth,h=stage.clientHeight;
      if(!w||!h)return;
      const iw=photo?picture.naturalWidth:picture.width,ih=photo?picture.naturalHeight:picture.height;
      const ratio=Math.min(w/iw,h/ih)*scale;
      const width=iw*ratio,height=ih*ratio;
      x=clamp(x,-Math.max(0,(width-w)/2),Math.max(0,(width-w)/2));
      y=clamp(y,-Math.max(0,(height-h)/2),Math.max(0,(height-h)/2));
      rect={left:(w-width)/2+x,top:(h-height)/2+y,width,height,scale};
      fit.textContent=Number(scale.toFixed(1))+'×';minus.disabled=scale<=1;plus.disabled=scale>=8;
      stage.classList.toggle('panning',scale>1);
      if(photo){
        // Let the browser sample the actual image at the display's device
        // pixel ratio. Never draw photos into the low-resolution game canvas.
        Object.assign(print.style,{left:rect.left+'px',top:rect.top+'px',width:width+'px',height:height+'px'});
        return;
      }
      const detail=scale<1.5?1:scale<3?2:scale<5.75?3:4;
      if(level!==detail||!layer){
        level=detail;
        layer=FarmLoftArt.get(place.id,level,chosen);
        stage.dataset.level=String(level);
      }
      // A very wide illustration must not allocate a screen full of
      // native-resolution empty rows above and below the artwork.
      const pixel=Math.max(width/layer.width,w/2048,h/2048);
      const cw=Math.max(1,Math.round(w/pixel)),ch=Math.max(1,Math.round(h/pixel));
      if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
      g.setTransform(cw/w,0,0,ch/h,0,0);g.clearRect(0,0,w,h);
      g.imageSmoothingEnabled=false;
      if(channels[place.id])FarmHouseScreens.paint(g,channels[place.id],rect.left,rect.top,width,height,level);
      else g.drawImage(layer,rect.left,rect.top,width,height);
    }
    function zoom(n,u=0,v=0){
      const next=clamp(n,1,8);
      x=u+(x-u)*next/scale;y=v+(y-v)*next/scale;
      scale=next;render();
    }
    function focus(i,readLabel=true){
      chosen=i;
      if(readLabel)showLabel(i);else caption.hidden=true;
      if(place.id==='tv-n64'){
        picture=FarmLoftArt.get(place.id,1,i);layer=null;zoom(1);
      }else if(aims[place.id]?.[i]&&rect){
        const [u,v,n]=FarmLoftGames.focus(place.id,i)||aims[place.id][i];
        scale=n;x=(.5-u)*rect.width*n/rect.scale;y=(.5-v)*rect.height*n/rect.scale;render();
      }
    }
    function go(key){
      trail.push({place,chosen,scale,x,y});visit(places.get(key));
    }
    function visit(next,index=-1,state){
      const token=++version;clearInterval(playback);
      place=next;picture=layer=rect=null;x=y=0;scale=1;chosen=-1;touches.clear();
      title.textContent=place.name;caption.hidden=true;caption.textContent='';
      up.hidden=!trail.length&&!back;
      up.setAttribute('aria-label',trail.length?'Back to '+trail.at(-1).place.name:'Back');
      up.toggleAttribute('data-grep-back',!up.hidden);
      mode(false);
      stage.setAttribute('aria-busy','true');canvas.setAttribute('aria-label',place.name);
      stage.dataset.object=place.id;
      try{
        picture=FarmLoftArt.get(next.id);render();
        if(channels[place.id]&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
          playback=setInterval(render,100);
        if(index>=0)focus(index);
        if(state){
          ({scale,x,y}=state);render();
          if(state.reading===false)caption.hidden=true;
        }
      }catch(err){
        if(token===version){caption.hidden=false;caption.textContent='View unavailable · '+place.name;}
      }finally{if(token===version)stage.removeAttribute('aria-busy');}
    }
    function press(u,v){
      if(!rect)return;
      const tx=(u-rect.left)/rect.width,ty=(v-rect.top)/rect.height;
      if(photo){
        if(tx<0||tx>1||ty<0||ty>1){zoom(1);return;}
        zoom(scale>=7.99?1:scale*2,u-stage.clientWidth/2,v-stage.clientHeight/2);return;
      }
      if(place.spots){
        let best=Infinity,id;
        for(const s of place.spots){
          const distance=Math.hypot((tx-s.x)*.75,ty-s.y)/s.r;
          if(distance<=1&&distance<best){best=distance;id=s.id;}
        }
        if(id)return go(id);
      }
      if(tx>=0&&tx<=1&&ty>=0&&ty<=1){
        const key=place.id;
        if(key==='stairs'&&ty>.39)return go('step');
        if(key==='pantry')return go(tx<.25?'oven':tx<.55?'up':tx<.86&&ty>.47?'garage-steps':'garage-shelves');
        if(key==='up'&&tx>.35&&tx<.56&&ty>.10&&ty<.24)return go('books');
        if(key==='garage'&&ty<.48&&(tx<.34||tx>.48))return go(tx<.34?'vac':'garage-shelves');
        if(key==='lamp'&&tx<.15&&ty>.65)return go('right-3');
        if(key==='lamp'&&ty>.47&&tx<.43)return go('sail');
        if(key==='window'&&ty>.68)return go('bench');
        if(key==='mantel')return go(ty>.57?'stocking':'portrait-'+Math.min(7,Math.floor(tx*8)));
        if(key==='tree')return go(ty<.54?'upper':ty<.82?'ornaments':'branches');
        if(key==='dollhouse')return go('doll-'+(ty<.32?'attic':ty<.49?'bedroom':ty<.64?'wash':ty<.79?'kitchen':'lounge'));
        if(key==='sunroom')return go(ty>.78?'towers':tx<.4?'fort':tx>.64?'imac':ty<.34?'tree':'dollhouse');
        if(key==='peppa')return go('peppa-show');
        if(key==='coffee')return go(tx>.76&&ty<.48?'fly-guy':ty<.32?'notes':'harry');
        if(key==='aquarium')return go('volcano');
        if(key==='small-tv')return go(tx<.7?'broadcast':'retron');
        if(key==='tv'){
          if(tx<.27&&ty>.14&&ty<.85)return go(['tv-top','tv-dvd','tv-tapes','tv-discs','tv-vhs'][Math.floor((ty-.14)*5/.71)]);
          if(tx>.77&&ty>.45)return go(ty<.61?'tv-snes':'tv-n64');
          if(ty<.8)return go(ty>.56?'tv-ps2':'tv-centre');
        }
        if(key==='books'&&ty>.32)return go(ty<.67?'books-top':'books-base');
        const row=FarmLoftGames.row(key,ty);
        if(row)return go(row);
        const box=FarmLoftGames.find(key,tx,ty);
        if(box>=0&&scale===1)return focus(box,false);
        if(key==='room'){
          if(tx>.20&&tx<.38&&ty>.30&&ty<.67)return go('tv');
          if(tx>=.38&&tx<.50&&ty>.19&&ty<.60)return go('left-games');
          if(tx>=.50&&tx<.60&&ty>.46&&ty<.60)return go('chest');
          if(tx>=.60&&tx<.73&&ty>.20&&ty<.34)return go('right-games');
          if(tx>=.60&&tx<.93&&ty>.35&&ty<.85)return go('tent');
        }
        if(key==='toys'){
          if(ty>.80&&tx>.48)return go(tx<.67?'barn':'play');
          if(ty>.30&&tx<.72)return go('books');
        }
        if(key==='play'&&tx<.32&&ty<.32)return go('barn');
        if(key==='sofa'){
          if(ty<.24)return go('posters');
          if(tx<.45)return go('tent');
          if(tx>.84&&ty<.56)return go('down');
          if(ty>.55&&tx>.55)return go('sofa-chaise');
        }
        if(key==='barn')return go(ty<.52?'hay':'stable');
        if(key==='tent')return go('inside');
        if(key==='inside')return go('sheet');
        if(key==='play'&&ty>.57&&tx>.41)return go('moon');
        if(key==='fridge')return go(tx<.5?'paint':'hands');
        if(key==='tv-n64'){
          if(chosen>=0){visit(place);return;}
          if(ty<.44)return go('tv-stack');
          return focus(clamp(Math.floor((tx-.16)*10.3),0,6));
        }
        if(scale===1&&aims[key]){
          const dist=aims[key].map(([x,y])=>Math.hypot((tx-x)*rect.width,(ty-y)*rect.height));
          const min=Math.min(...dist);
          if(min<Math.max(24,Math.min(rect.width,rect.height)*.15))return focus(dist.indexOf(min),false);
        }
      }
      if(tx<0||tx>1||ty<0||ty>1){if(scale>1)zoom(1);else up.click();return;}
      const next=scale>=7.99?1:Math.min(8,scale*2);
      x=(.5-tx)*rect.width*next/scale;y=(.5-ty)*rect.height*next/scale;
      scale=next;render();
    }
    function point(e){
      const b=stage.getBoundingClientRect();return [e.clientX-b.x,e.clientY-b.y];
    }
    function fingers(){
      const [[u,v],[a,b]=[u,v]]=[...touches.values()];
      return [(u+a)/2,(v+b)/2,Math.hypot(u-a,v-b)];
    }
    stage.onpointerdown=e=>{
      if(touches.size>=2||!picture)return;
      stage.setPointerCapture(e.pointerId);touches.set(e.pointerId,point(e));
      drag={last:fingers(),moved:touches.size>1,start:point(e),swipe:photo&&touches.size===1&&scale===1};
    };
    stage.onpointermove=e=>{
      if(!touches.has(e.pointerId))return;
      touches.set(e.pointerId,point(e));
      const [u,v,d]=fingers(),[a,b,old]=drag.last;
      if(!drag.moved&&Math.hypot(u-drag.start[0],v-drag.start[1])<5)return;
      drag.moved=true;x+=u-a;y+=v-b;
      if(d&&old)zoom(scale*d/old,u-stage.clientWidth/2,v-stage.clientHeight/2);else render();
      drag.last=[u,v,d];
    };
    stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{
      if(!touches.delete(e.pointerId))return;
      if(touches.size)drag.last=fingers();
      else if(!drag.moved&&e.type==='pointerup')press(...point(e));
      else if(drag.swipe&&e.type==='pointerup'){
        const [u,v]=point(e),dx=u-drag.start[0];
        if(Math.abs(dx)>Math.max(48,Math.abs(v-drag.start[1])*1.5))slide(dx<0?1:-1);
      }
    };
    stage.onwheel=e=>{
      e.preventDefault();const [u,v]=point(e);
      zoom(scale*Math.exp(-.003*e.deltaY),u-stage.clientWidth/2,v-stage.clientHeight/2);
    };
    visit(first,selected);
  }
  return {show};
})();
