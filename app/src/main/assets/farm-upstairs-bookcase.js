/* One shelf at the top of the main stairs. Register the contents before
   visiting Wilmington so even a distant laptop can find the papers. */
'use strict';
window.FarmUpstairsBookcase=(()=>{
  const shelf=[],directory='US/NC/Wilmington/Susie and Mark/upstairs bookcase/';
  function add(item){
    shelf.push(item);
    item.pages.forEach(({text,title},i)=>{
      const num=item.folder?i+1:i;
      const file=num?String(num).padStart(2,'0'):'00-cover';
      // Preserve the physical line breaks in Aa. Index the handwritten
      // paragraphs as sentences so phrases can run across a line wrap.
      const body=item.folder?text.split('\n\n').map(p=>p.replace(/\n/g,' ')).join('\n'):text;
      const heading=title&&!body.includes(title)?'['+title+']\n':'';
      FarmWorldText.register(directory+item.title+'/'+file+'.txt',heading+body,{open:back=>read(item,i,back)});
    });
  }

  function open(){
    const root=FarmPage.show('Upstairs bookcase','<div class="landing-shelf"></div>',[],'puppy-cover');
    const row=root.querySelector('.landing-shelf');
    for(const item of shelf){
      const button=document.createElement('button');
      button.type='button';
      button.className=item.folder?'manila-binding':'puppy-binding';
      button.setAttribute('aria-label','Open '+item.title+' · '+item.byline);
      button.innerHTML='<span><canvas aria-hidden="true"></canvas></span><strong></strong><small></small>';
      const canvas=button.querySelector('canvas');
      canvas.width=item.folder?128:96;canvas.height=item.folder?96:120;
      item.cover(canvas);
      button.querySelector('strong').textContent=item.title;
      button.querySelector('small').textContent=item.byline;
      button.onclick=()=>read(item);
      row.append(button);
    }
  }

  function read({title,slug,pages,folder},current=0,returnToResults){
    const root=FarmPage.show(title,
      '<div class="puppy-leaf"><div class="shelf-photo"><img draggable="false" alt=""></div>'+
      '<div class="puppy-words" hidden></div></div>'+
      '<div class="puppy-controls">'+
      '<button type="button" aria-label="Previous page">‹</button>'+
      '<output aria-live="polite"></output>'+
      '<button type="button" aria-label="Enlarge photograph" aria-pressed="false">+</button>'+
      '<button type="button" aria-label="Show transcription" aria-pressed="false">Aa</button>'+
      '<button type="button" aria-label="Next page">›</button></div>',[],'puppy-reader');
    const leaf=root.querySelector('.puppy-leaf'),img=leaf.querySelector('img'),words=leaf.lastElementChild;
    const caption=document.createElement('div');
    if(folder){
      caption.className='shelf-caption';
      leaf.before(caption);
      root.classList.add('shelf-folder');
    }
    const [prev,zoom,transcript,next]=root.querySelectorAll('button'),page=root.querySelector('output');
    const back=modal.querySelector('.dialog-head .game-return');
    FarmNavigation.onBack(()=>{
      if(leaf.classList.contains('magnified')){enlarge(false);return true;}
      if(!words.hidden){transcript.click();return true;}
      return false;
    },root);
    if(back){
      back.classList.add('shelf-back');
      if(returnToResults)back.dataset.grepBack='';
    }
    function labelBack(){
      const overlay=leaf.classList.contains('magnified')||!words.hidden;
      back?.setAttribute('aria-label',overlay?'Back':returnToResults?'Back to grep':'Back to bookcase');
    }

    let start=null;
    function enlarge(on){
      leaf.classList.toggle('magnified',on);labelBack();
      zoom.setAttribute('aria-pressed',String(on));
      zoom.setAttribute('aria-label',on?'Fit photograph':'Enlarge photograph');
      zoom.textContent=on?'−':'+';
      leaf.scrollLeft=(leaf.scrollWidth-leaf.clientWidth)/2;
      leaf.scrollTop=(leaf.scrollHeight-leaf.clientHeight)/2;
    }
    function paint(){
      const {file,alt,text,rotation}=pages[current];
      if(folder)caption.textContent=pages[current].title;
      img.alt=alt+' '+text;
      img.src='art/'+slug+'-'+file;
      img.classList.toggle('turn-right',rotation===90);
      img.classList.toggle('turn-left',rotation===-90);
      words.textContent=text;words.scrollTop=0;
      enlarge(false);
      page.textContent=folder?(current+1)+' / '+pages.length:current?'Page '+current+' / '+(pages.length-1):'Cover';
      const active=document.activeElement;
      prev.disabled=current===0;
      next.disabled=current===pages.length-1;
      if(active===prev&&prev.disabled)next.focus({preventScroll:true});
      if(active===next&&next.disabled)prev.focus({preventScroll:true});
    }
    function turn(step){
      if(!pages[current+step])return;
      current+=step;
      paint();
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const edge=step>0?'left center':'right center';
        leaf.animate([
          {transformOrigin:edge,transform:'perspective(900px) rotateY('+(step*38)+'deg)',filter:'brightness(.72)'},
          {transformOrigin:edge,transform:'none',filter:'brightness(1)'}
        ],{duration:230,easing:'ease-out'});
      }
    }
    prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);
    zoom.onclick=()=>enlarge(!leaf.classList.contains('magnified'));
    transcript.onclick=()=>{
      enlarge(false);
      words.hidden=!words.hidden;labelBack();
      img.parentElement.hidden=!words.hidden;
      zoom.disabled=!words.hidden;
      transcript.setAttribute('aria-pressed',String(!words.hidden));
      transcript.setAttribute('aria-label',words.hidden?'Show transcription':'Show photograph');
    };
    leaf.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||leaf.classList.contains('magnified'))return;
      start=e;leaf.setPointerCapture(e.pointerId);
    };
    leaf.onpointercancel=()=>{start=null;};
    leaf.onpointerup=e=>{
      if(start?.pointerId!==e.pointerId)return;
      const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>Math.max(25,Math.abs(dy)))turn(dx<0?1:-1);
      else if(Math.hypot(dx,dy)<8&&words.hidden){
        const box=leaf.getBoundingClientRect();
        turn(e.clientX<box.left+box.width/2?-1:1);
      }
    };
    root.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return;
      e.stopPropagation();e.preventDefault();turn(e.key==='ArrowRight'?1:-1);
    };
    paint();(next.disabled?prev:next).focus({preventScroll:true});
  }
  return {add,open};
})();
