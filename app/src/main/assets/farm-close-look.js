/* An object stays put as the player changes magnification. The first
   view uses chunky texels. At arm's length resolve the ink on a spine. */
'use strict';
window.FarmCloseLook=(()=>{
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const source=name=>'art/scarborough/'+name+'.webp';
  function button(text,action,label){
    const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;
    if(label)b.setAttribute('aria-label',label);
    return b;
  }
  // Use tiny, invented figures for the snapshots. The only photographic
  // textures on these doors are the two sheets of finger painting.
  function fridge(){
    const c=document.createElement('canvas');c.width=146;c.height=154;
    const g=c.getContext('2d');
    const r=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
    r(0,0,146,154,'#392e36');
    for(const x of [1,74]){
      const colors=['#cfc2ac','#f6e0c1','#998979','#76695e','#938470','#76675b','#473e3c'];
      let left=x;
      [3,2,4,9,30,18,5].forEach((w,i)=>{r(left,0,w,140,colors[i]);left+=w;});
    }
    r(1,143,144,11,'#8d7c70');r(7,139,133,3,'#352f31');r(9,144,129,1,'#bca995');
    const shirts=['#bb3938','#592f47','#e79039','#386289','#285850','#fae7cd'];
    [[10,9,29,20,6],[45,3,19,25,4],[11,36,27,20,4],[18,68,18,24,2],[44,74,25,16,4],
      [48,89,15,19,2],[27,102,17,18,1],[28,119,17,18,2],[80,11,20,18,5],[113,24,12,22,1],
      [81,36,20,15,4],[81,56,21,16,3],[86,78,14,20,2],[110,68,19,17,4],[115,84,18,18,2],
      [118,103,17,18,2]].forEach(([x,y,w,h,k],i)=>{
        r(x+1,y+2,w,h,'#44383a');r(x,y,w,h,'#ecd8cb');
        r(x+1,y+1,w-2,h-2,['#a36958','#817b8f','#644059','#a59582'][i%4]);
        for(let j=0;j<k;j++){
          const u=x+Math.floor(w*(j+.45)/k),v=y+h-7-(j+i)%4;
          r(u-2,v,4,y+h-v-1,shirts[(i+j)%6]);r(u-1,v-3,3,3,j%2?'#bd7859':'#e6a97b');
          r(u-2,v-4,4,2,'#382c33');r(u-2,v-2,1,2,'#382c33');
        }
        r(x+1,y+1,2,2,'#cec3b7');r(x+1,y+1,1,1,'#fff8df');
      });
    return Promise.all(['paint','hands'].map(async(name,i)=>{
      const img=new Image();img.src=source(name);await img.decode();
      g.drawImage(img,...(i?[77,97,36,28]:[40,27,32,44]));
    })).then(()=>c);
  }

  // A plain edge gives nothing away. Pull a single cartridge forward to
  // read its label. No floor layout or box art is part of the cabinet.
  function cartridge(i){
    const c=document.createElement('canvas');c.width=132;c.height=87;
    const g=c.getContext('2d'),r=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
    const ink='#241d28',colors=['#448b43','#763d85','#37739b','#2d2837','#397354','#42408d','#252431'];
    r(0,0,132,87,'#39232a');r(0,79,132,8,'#9d522b');r(0,79,132,2,'#f1b263');
    for(let j=0;j<7;j++){
      const x=11+j*16;
      r(x,14,14,63,'#827a7a');r(x+1,11,12,65,'#b8b4a9');r(x+2,10,9,2,'#eee5c9');
      r(x+9,13,3,63,'#948e8d');r(x+6,12,1,64,'#797375');r(x,24,14,1,'#757077');
      if(j===5)r(x+1,28,6,7,'#7f705d');
    }
    if(i<0)return c;
    r(0,0,132,87,'#18122091');
    r(9,19,114,63,ink);r(10,17,112,62,'#716d73');r(11,16,110,60,'#b0afb3');
    for(let j=0;j<9;j++)r(12+5*j,15-j,108-j*10,3,'#b0afb3');
    r(45,7,42,1,'#dad8d1');r(13,17,2,57,'#e1dacf');
    for(const x of [22,107]){
      r(x,16,2,59,'#726d71');r(x+2,16,1,59,'#dad6c9');
      r(x===22?11:109,28,12,3,'#88848a');r(x===22?11:109,31,12,1,'#dddbd2');
    }
    r(27,19,77,50,ink);r(28,20,75,47,colors[i]);r(28,61,75,6,'#1c1b27');
    r(30,22,9,4,'#ded5c4');r(32,23,4,2,'#8a3830');r(31,54,7,6,'#fff2d6');
    g.font='bold 10px monospace';g.fillStyle='#fff3c7';g.textAlign='center';
    const lines=[['SUPER','MARIO 64'],['MARIO','PARTY'],['MARIO KART','64'],['GOLDENEYE','007'],['DISNEY’S','TARZAN'],['BOMBERMAN','64'],['NAMCO','MUSEUM 64']][i];
    lines.forEach((s,j)=>g.fillText(s,66,38+j*12));
    if(i===5){
      r(43,42,42,7,'#b49771');r(47,40,39,3,'#c4a381');r(52,49,36,3,'#947757');
      r(12,19,7,14,'#5e5350');r(112,65,8,8,'#605853');
    }
    return c;
  }

  const aims={...FarmShelfFocus,
    advent:[[.60,.39,3.2],[.50,.68,1.75],[.50,.77,1.75],[.50,.86,1.75],[.50,.93,1.75]],
    flower:[[.5,.76,1.8]],upper:[[.59,.46,4.2]],stocking:[[.59,.39,2.5]],
    mantel:[[.60,.28,3.9]],'side-table':[[.72,.77,2.6]],
    notes:[[.44,.51,1.45],[.85,.42,1.9]],harry:[[.32,.57,1.75],[.78,.25,3.8]],
    mom:[[.58,.53,1.5],[.21,.91,4]],retron:[[.6,.33,1.65]],
    snacks:[[.54,.39,2.1]],peppa:[[.56,.54,1.4]],movie:[[.17,.46,2.5]],
    posters:[[.11,.32,3.2],[.58,.38,2.1],[.82,.53,3.2]],
    sheet:[[.25,.52,1.9],[.76,.55,2]],
    wave:[[.46,.78,2.1]],down:[[.49,.35,2.9]],books:[[.52,.20,1.5]],
    moon:[[.47,.36,2.2]],barn:[[.46,.20,3.1]]
  };
  function show(first,places,back,selected){
    const root=FarmPage.show(first.name,
      '<div class="detail-frame"><div class="detail-stage"><canvas></canvas></div>'+
      '<div class="detail-controls"></div></div><div class="detail-rail"><div class="detail-location"></div>'+
      '<div class="detail-links"></div><div class="detail-items"></div></div>',[],'house-detail');
    const find=s=>root.querySelector(s),stage=find('.detail-stage'),canvas=find('canvas');
    const links=find('.detail-links'),labels=find('.detail-items'),ctrl=find('.detail-controls');
    const location=find('.detail-location'),title=modal.querySelector('#modal-title');
    const trail=[],touches=new Map();
    let playback;
    let place,picture,scale=1,x=0,y=0,chosen=-1,drag,version=0,rect;
    const minus=button('−',()=>zoom(scale/1.6),'Zoom out'),plus=button('+',()=>zoom(scale*1.6),'Zoom in');
    const fit=button('1×',()=>zoom(1),'Fit view');
    const read=button('Aa',()=>{
      const on=root.classList.toggle('reading');
      read.setAttribute('aria-pressed',String(on));
      if(on)labels.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
      render();
    },'Read labels');
    ctrl.append(minus,fit,plus,read);
    const up=button('‹',()=>{
      if(!trail.length){if(back)back();else closeModal();return;}
      const state=trail.pop();visit(state.place,state.chosen,state);
    },'Back');
    up.className='detail-back';
    modal.querySelector('.dialog-head').prepend(up);
    const resize=new ResizeObserver(()=>render());resize.observe(stage);
    // A modal can be replaced by another page without firing close.
    const cleanup=new MutationObserver(()=>{
      if(root.isConnected)return;
      resize.disconnect();cleanup.disconnect();touches.clear();clearInterval(playback);
    });
    cleanup.observe(modal,{childList:true,subtree:true});
    const g=canvas.getContext('2d');
    function render(){
      if(!picture||!root.isConnected)return;
      const w=stage.clientWidth,h=stage.clientHeight;
      if(!w||!h)return;
      const iw=picture.width,ih=picture.height;
      const [u,v,r,s]=place.id==='tv-n64'&&chosen>=0?[0,0,1,1]:place.crop||[0,0,1,1];
      const ratio=Math.min(w/(iw*r),h/(ih*s))*scale;
      const width=iw*r*ratio,height=ih*s*ratio;
      x=clamp(x,-Math.max(0,(width-w)/2),Math.max(0,(width-w)/2));
      y=clamp(y,-Math.max(0,(height-h)/2),Math.max(0,(height-h)/2));
      rect={left:(w-width)/2+x,top:(h-height)/2+y,width,height,scale};
      const res=scale<1.2 ? .53 : scale<2 ? .8 : Math.min(2,window.devicePixelRatio||1);
      const cw=Math.round(w*res),ch=Math.round(h*res);
      if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
      g.setTransform(cw/w,0,0,ch/h,0,0);g.clearRect(0,0,w,h);
      g.imageSmoothingEnabled=ratio*res<1;
      g.drawImage(picture,iw*u,ih*v,iw*r,ih*s,rect.left,rect.top,width,height);
      if(place.id==='broadcast'||place.id==='peppa-show'){
        FarmHouseScreens.paint(g,place.id==='broadcast'?'tv':'tablet',rect.left,rect.top,width,height);
      }
      fit.textContent=Number(scale.toFixed(1))+'×';minus.disabled=scale<=1;plus.disabled=scale>=8;
      stage.classList.toggle('panning',scale>1);
    }
    function zoom(n,u=0,v=0){
      const next=clamp(n,1,8);
      x=u+(x-u)*next/scale;y=v+(y-v)*next/scale;
      scale=next;render();
    }
    function focus(i){
      chosen=i;
      for(const row of labels.children)row.setAttribute('aria-current',String(+row.dataset.slot===i));
      const active=labels.querySelector('[aria-current=true]');
      if(active)labels.scrollTop=active.offsetTop-10;
      if(place.id==='tv-n64'){
        picture=cartridge(i);zoom(1);
      }else if(aims[place.id]?.[i]&&rect){
        const [u,v,n]=aims[place.id][i];
        scale=n;x=(.5-u)*rect.width*n/rect.scale;y=(.5-v)*rect.height*n/rect.scale;render();
      }
    }
    function go(key){
      trail.push({place,chosen,scale,x,y,scroll:labels.scrollTop,linkScroll:links.scrollTop});
      visit(places.get(key));
    }
    async function visit(next,index=-1,state){
      const token=++version;clearInterval(playback);
      place=next;picture=null;rect=null;x=y=0;scale=1;chosen=-1;touches.clear();
      title.textContent=place.name;location.textContent=place.dir.split('/').join('  ›  ');
      up.hidden=!trail.length&&!back;
      up.setAttribute('aria-label',trail.length?'Back to '+trail.at(-1).place.name:'Back to results');
      up.toggleAttribute('data-grep-back',!up.hidden);
      root.classList.remove('reading');links.replaceChildren();labels.replaceChildren();
      read.hidden=!place.items.some(Boolean);read.setAttribute('aria-pressed','false');
      stage.setAttribute('aria-busy','true');canvas.setAttribute('aria-label',place.name);
      g.clearRect(0,0,canvas.width,canvas.height);
      for(const key of place.pages){
        const target=places.get(key);
        const b=button(target.name,()=>go(key));b.dataset.detail=key;
        const icon=document.createElement('canvas');icon.width=74;icon.height=70;
        icon.setAttribute('aria-hidden','true');
        const thumb=img=>{
          const [u,v,r,s]=target.crop||[0,0,1,1],w=img.width*r,h=img.height*s;
          const f=Math.max(74/w,70/h),ctx=icon.getContext('2d');
          ctx.drawImage(img,img.width*u,img.height*v,w,h,(74-w*f)/2,(70-h*f)/2,w*f,h*f);
        };
        if(target.art.startsWith('portrait-'))thumb(FarmMantel.picture(+target.art.slice(9)));
        else if(target.art==='fridge')fridge().then(thumb);
        else {const img=new Image();img.onload=()=>thumb(img);img.src=source(target.art);}
        b.prepend(icon);links.append(b);
      }
      place.items.forEach((item,i)=>{
        if(!item)return;
        const row=button(item,()=>focus(i));row.dataset.slot=i;
        const tag=document.createElement('small');tag.textContent=String(i+1).padStart(2,'0');
        row.prepend(tag);labels.append(row);
      });
      root.classList.toggle('has-labels',!read.hidden);
      root.classList.toggle('has-links',links.childElementCount>0);
      links.scrollTop=labels.scrollTop=0;
      const image=new Image();
      try{
        if(next.art.startsWith('portrait-'))picture=FarmMantel.picture(+next.art.slice(9));
        else if(next.art==='fridge'){const door=await fridge();if(token!==version)return;picture=door;}
        else {image.src=source(next.art);await image.decode();if(token!==version)return;picture=image;}
        if(token!==version)return;
        render();
        if((place.id==='broadcast'||place.id==='peppa-show')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
          playback=setInterval(render,100);
        if(index>=0)focus(index);
        if(state){({scale,x,y}=state);labels.scrollTop=state.scroll;links.scrollTop=state.linkScroll;render();}
      }catch(err){
        if(token===version)location.textContent='View unavailable · '+place.dir;
      }finally{if(token===version)stage.removeAttribute('aria-busy');}
    }
    function press(u,v){
      if(!rect)return;
      const tx=(u-rect.left)/rect.width,ty=(v-rect.top)/rect.height;
      if(scale===1&&tx>=0&&tx<=1&&ty>=0&&ty<=1){
        const key=place.id;
        if(key==='mantel')return go(ty>.57?'stocking':'portrait-'+Math.min(7,Math.floor(tx*8)));
        if(key==='tree')return go(ty<.54?'upper':ty<.82?'ornaments':'branches');
        if(key==='dollhouse')return go('doll-'+(ty<.32?'attic':ty<.49?'bedroom':ty<.64?'wash':ty<.79?'kitchen':'lounge'));
        if(key==='sunroom')return go(ty>.78?'towers':tx<.4?'fort':tx>.64?'imac':ty<.34?'tree':'dollhouse');
        if(key==='ornaments'||key==='branches'){
          const spots=key==='ornaments'?[[.45,.28,'brain'],[.33,.62,'globe'],[.54,.646,'heart']]:
            [[.215,.13,'brain'],[.154,.41,'globe'],[.26,.42,'heart']];
          for(const [x,y,dest] of spots)if(Math.hypot((tx-x)*.75,ty-y)<.073)return go(dest);
        }
        if(key==='peppa')return go('peppa-show');
        if(key==='coffee')return go(ty<.32?'notes':'harry');
        if(key==='aquarium')return go('volcano');
        if(key==='small-tv')return go(tx<.7?'broadcast':'retron');
        if(key==='tv'){
          if(tx<.27&&ty>.14&&ty<.85)return go(['tv-top','tv-dvd','tv-tapes','tv-discs','tv-vhs'][Math.floor((ty-.14)*5/.71)]);
          if(tx>.77&&ty>.45)return go(ty<.61?'tv-snes':'tv-n64');
          if(ty<.8)return go(ty>.56?'tv-ps2':'tv-centre');
        }
        if(key==='books'&&ty>.32)return go(ty<.67?'books-top':'books-base');
        if(key==='left-games')return go(ty<.14?'left-top':ty<.39?'left-2':ty<.6?'left-3':ty<.79?'left-4':'left-base');
        if(key==='right-games')return go(ty<.52?'right-top':'right-2');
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
        if(aims[key]){
          const dist=aims[key].map(([x,y])=>Math.hypot((tx-x)*rect.width,(ty-y)*rect.height));
          const min=Math.min(...dist);
          if(min<Math.max(24,Math.min(rect.width,rect.height)*.15))return focus(dist.indexOf(min));
        }
      }
      zoom(scale===1?2.6:1,u-stage.clientWidth/2,v-stage.clientHeight/2);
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
      drag={last:fingers(),moved:touches.size>1,start:point(e)};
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
    };
    stage.onwheel=e=>{
      e.preventDefault();const [u,v]=point(e);
      zoom(scale*Math.exp(-.003*e.deltaY),u-stage.clientWidth/2,v-stage.clientHeight/2);
    };
    visit(first,selected);
  }
  return {show,fridge};
})();
