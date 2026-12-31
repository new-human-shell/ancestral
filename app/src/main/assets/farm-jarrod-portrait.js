/* The framed picture lives on the room's cached background. Load the
   other canvases only when someone actually opens the collection. */
'use strict';
window.FarmParisPortrait=(()=>{
  const src=id=>'art/eric-'+id+'.png';
  const blue=new Image();
  blue.src=src('blue');
  const captions=[
    ['Flat Eric in Blue','Flat Eric reclines in a blue satin dress and red heels.'],
    ['Annual Leave','Four paintings in a single frame.'],
    ['The Paris Parcel','A woman holds a bouquet. Flat Eric hangs over her shoulder.']
  ];
  const panels=[
    ['The Smoking Section','A frankfurter smoulders at the corner of Eric’s mouth.'],
    ['Season to Taste','Two men in felt suits salt a single enormous sugar cube.'],
    ['One Carry-On','One seat, one seatbelt, two puppets.'],
    ['Out of Office','A very small island. An unusually thorough shoulder massage.']
  ];
  function paint(d,x,y,w,h){
    d.save();
    d.fillStyle='#381e26';d.fillRect(x+2,y+3,w,h);
    ['#361d27','#b77937','#ffdb81','#894527','#e9ae4e','#4b2a26'].forEach((color,i)=>{
      d.fillStyle=color;d.fillRect(x+i,y+i,w-2*i,h-2*i);
    });
    for(const u of [x+1,x+w-5])for(const v of [y+1,y+h-5]){
      d.fillStyle='#a25524';d.fillRect(u,v,4,4);
      d.fillStyle='#ffe299';d.fillRect(u,v,3,2);
    }
    d.fillStyle='#f8c167';d.fillRect(x+w/2-7,y+h-4,14,3);
    d.restore();
    function render(){
      d.save();d.imageSmoothingEnabled=true;d.imageSmoothingQuality='high';
      d.drawImage(blue,x+6,y+6,w-12,h-12);d.restore();
    }
    if(blue.naturalWidth)render();
    else blue.addEventListener('load',render,{once:true});
  }
  function viewer(image){
    return '<div class="eric-viewer"><div class="eric-study" tabindex="0" aria-label="Drag to explore">'+image+'</div>'+
      '<div class="eric-zoom"><button type="button" aria-label="Zoom out">−</button>'+
      '<button type="button" aria-label="Fit painting">Fit</button>'+
      '<button type="button" aria-label="Zoom in">+</button></div></div>';
  }
  function controls(root,x=.5,y=.5,closeUp=false){
    const view=root.querySelector('.eric-study'),img=view.querySelector('img');
    const [out,fit,plus]=root.querySelectorAll('.eric-zoom button');
    const pointers=new Map();
    let scale=1;
    function zoom(factor){
      scale=Math.max(1,Math.min(6,factor));
      img.style.setProperty('--zoom',scale);
      out.disabled=scale===1;plus.disabled=scale===6;
    }
    // Keep the point under the fingers (or the centre of the view) fixed.
    function move(factor,from,to=from){
      const r=img.getBoundingClientRect();
      const u=(from.x-r.left)/r.width,v=(from.y-r.top)/r.height;
      if(factor!==scale)zoom(factor);
      const q=img.getBoundingClientRect();
      view.scrollLeft+=q.left+u*q.width-to.x;
      view.scrollTop+=q.top+v*q.height-to.y;
    }
    function centre(factor){
      const r=view.getBoundingClientRect();
      move(factor,{x:r.left+r.width/2,y:r.top+r.height/2});
    }
    out.onclick=()=>centre(scale/1.5);
    fit.onclick=()=>zoom(1);
    plus.onclick=()=>centre(scale*1.5);
    function gesture(){
      const [a,b=a]=pointers.values();
      return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,
        span:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
    }
    view.onpointerdown=e=>{
      if(e.button!==0)return;
      view.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,e);
    };
    view.onpointermove=e=>{
      if(!pointers.has(e.pointerId))return;
      const a=gesture();
      pointers.set(e.pointerId,e);
      const b=gesture();
      move(a.span?scale*b.span/a.span:scale,a,b);
    };
    view.onlostpointercapture=e=>pointers.delete(e.pointerId);
    zoom(closeUp?2*Math.max(view.clientWidth,view.clientHeight)/Math.min(view.clientWidth,view.clientHeight):1);
    view.scrollLeft=x*view.scrollWidth-view.clientWidth/2;
    view.scrollTop=y*view.scrollHeight-view.clientHeight/2;
  }
  // Keep the live quest mounted underneath. FarmPage.show would replace it.
  function inspect(root,dismiss){
    const panel=document.createElement('section'),[title,alt]=captions[0];
    panel.className='eric-inspect';
    panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',title);
    panel.innerHTML='<div class="eric-bar"><h3>'+esc(title)+'</h3><button type="button">Back</button></div>'+
      viewer('<img alt="'+escAttr(alt)+'" src="'+blue.getAttribute('src')+'">');
    const siblings=[...root.children].filter(el=>!el.inert);
    for(const el of siblings)el.inert=true;
    root.append(panel);
    controls(panel);
    const back=panel.querySelector('.eric-bar button');
    back.onclick=dismiss;back.focus({preventScroll:true});
    return ()=>{panel.remove();for(const el of siblings)el.inert=false;};
  }
  function show(index=0,detail=-1){
    const zoom=detail>=0;
    const [title,description]=zoom?panels[detail]:captions[index];
    const piece=(key,alt)=>'<img alt="'+escAttr(alt)+'" src="'+src(key)+'">';
    const grid=index===1&&!zoom;
    const image=grid?panels.map(([name,alt],i)=>
      '<button data-panel="'+i+'" aria-label="'+escAttr(name)+'">'+piece('trip-'+i,alt)+'</button>').join(''):
      '<button type="button" class="eric-lens" aria-label="Look closer at '+escAttr(title)+'">'+
        piece(zoom?'trip-'+detail:index===2?'paris':'blue',description)+'</button>';
    const plaque=zoom?description:grid?'Choose a panel to look closer.':index===2?
      'On the back, a Paris postmark and Jason’s handwriting. “For Jarrod.”':
      'Oil on canvas · 1 of 3';
    const root=FarmPage.show(title,
      '<div class="eric-frame'+(grid?' eric-four':'')+'">'+image+'</div><div class="eric-plaque">'+esc(plaque)+'</div>',
      zoom?[['All four',()=>show(1),'all'],['Next panel ›',()=>show(1,(detail+1)%4),'next']]:
        [['‹ '+captions[(index+2)%3][0],()=>show((index+2)%3),'prev'],
         [captions[(index+1)%3][0]+' ›',()=>show((index+1)%3),'next']],'paris');
    for(const b of root.querySelectorAll('[data-panel]'))b.onclick=()=>show(1,Number(b.dataset.panel));
    const lens=root.querySelector('.eric-lens');
    if(lens)lens.onclick=e=>{
      const img=lens.querySelector('img'),r=img.getBoundingClientRect();
      const x=e.detail?(e.clientX-r.left)/r.width:.5,y=e.detail?(e.clientY-r.top)/r.height:.5;
      // Take the frame off and centre the close-up on the spot the player touched.
      const close=FarmPage.show(title,viewer(img.outerHTML),[['Back to the frame',()=>FarmNavigation.pop()||show(index,detail),'frame']],'paris-study');
      controls(close,x,y,true);
    };
  }
  return {paint,show,inspect};
})();
