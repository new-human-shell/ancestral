/* The Russell Dynasty. The six 6×9 jackets follow history.dog/book/print_layout.py.
   The leaves are the published LuaLaTeX reading copy, not a new press proof.
   Each WebP holds nine consecutive pages, left to right, starting at page 2.
   See tools/history-dog-pages.sh for the pinned source and export settings. */
'use strict';
window.FarmHistoryDog=(()=>{
  const D=HistoryDogData, {covers,papers,generations,images}=D;
  const people=[...D.dogs,...D.extras];
  // The printed folios of the December 26 edition. Roxy lives in the web archive only.
  const paperPages=[4,6,8,10,12,14,16,18,20,22,24,26,28,31,32,33,34,35,36];
  const profilePages=[38,39,40,41,42,43,44,45,46,47,48,49,null,78,79,80,82];
  const family=[[55,'Helen Mahan'],[56,'Ron Mahan'],[57,'Christopher Myles'],[58,'Abbey Myles'],
    [59,'Daniel Myles'],[60,'Jason Wilkes'],[61,'Cynthia Clegg'],[62,'Meimei Wilkes'],[63,'Ramya Kottapalli'],
    [64,'Baby Hayes Tillotson'],[65,'Nash Tillotson'],[66,'Mark Tillotson'],[69,'Susie Tillotson'],
    [70,'Gage Tillotson'],[71,'Campbell Tillotson'],[72,'James Clegg'],[74,'Luna Wilkes'],[75,'Hanson']];
  const contents=[[2,'Frontispiece'],[3,'The family papers'],...papers.map((p,i)=>[paperPages[i],p.title]),
    [30,'Archie Comics'],[37,'The Encyclopedia'],...people.flatMap((p,i)=>profilePages[i]?[[profilePages[i],p.name]]:[]),
    [53,'Pictures without dogs'],[54,'The Humancyclopedia'],...family,[77,'Live Stock Photos'],[81,'Places']].sort((a,b)=>a[0]-b[0]);
  const names=['Petie','Charles','Micky','Yogi & Whiskers','Jack','Archie'];
  const pic=(image,name='')=>'<img src="'+images[image]+'" alt="'+escAttr(name)+'">';
  const btn=(action,label,style='')=>'<button type="button" data-hd="'+action+'" class="'+style+'">'+label+'</button>';
  const line=(action,image,title,note='')=>btn(action,(image?pic(image):'')+'<span>'+esc(title)+
    (note?'<small>'+esc(note)+'</small>':'')+'</span><i aria-hidden="true">›</i>','hd-row');
  const heading=s=>'<h3>'+esc(s)+'</h3>';
  const prose=s=>s?'<div class="hd-prose">'+esc(s)+'</div>':'';
  const bar=html=>'<div class="hd-bar">'+html+'</div>';
  const website=()=>btn('site','Visit history.dog ↗','hd-link');
  const current=()=>Math.max(0,covers.findIndex(c=>c.id===FarmLife.get('historyDog.jacket')));
  const ribbon=()=>{const n=FarmLife.get('historyDog.page',2);return Number.isInteger(n)&&n>=2&&n<=82?n:2;};
  function external(url){
    if(window.AncestralNative?.openBook)AncestralNative.openBook(url);
    else window.open(url,'_blank','noopener,noreferrer');
  }
  function screen(title,kind,html,onAction){
    showModal(esc(title),'history-'+kind,'<section class="hd hd-'+kind+'">'+html+'</section>',()=>{});
    const root=modal.querySelector('.hd');
    root.onclick=e=>{
      const button=e.target.closest('[data-hd]');
      if(!button||!root.isConnected)return;
      const [op,key]=button.dataset.hd.split('/'),n=Number(key);
      switch(op){
        case 'site':return external('https://history.dog/');
        case 'pdf':return external('https://history.dog/history-dog.pdf');
        case 'archive':return open();
        case 'shelf':return shelf();
        case 'jacket':return book(covers[n].id);
        case 'read':return reader(n);
        case 'index':return index(key==='search');
        case 'era':return era(n);
        case 'profile':return article(people[n],profilePages[n]);
        case 'paper':return article(papers[n],paperPages[n]);
        case 'plate':return enlarge(key);
        default:onAction?.(op,n);
      }
    };
    return root;
  }
  function open(){
    const root=screen('history.dog','archive',
      '<canvas class="hd-farm" role="img" aria-label="A Jack Russell at Briarwood Farm in Waxhaw"></canvas>'+
      btn('shelf','<span class="hd-mini">'+jacket(covers[current()])+'</span>'+
        '<span>The Russell <em>Dynasty</em><small>See all six hardcovers</small></span><i aria-hidden="true">›</i>','hd-feature')+
      bar(btn('index','Encyclopedia')+btn('index/search','Search'))+
      heading('The generations')+generations.map((g,i)=>line('era/'+i,g.image,g.title,
        ['Petie','Charles and Mickey','Whiskers and Yogi','Jack and Archie'][i])).join('')+
      heading('Family papers')+line('paper/0','album','Six sittings','The family album')+
      line('read/30','archie','Archie Comics',D.comicsIntro)+
      bar(btn('pdf','Original PDF ↗','hd-link')+website()));
    FarmHistoryArt.draw(root.querySelector('canvas'));
  }
  function era(n){
    const g=generations[n];
    screen(g.title,'era',btn('plate/'+g.image,pic(g.image,g.title),'hd-photo')+
      prose(g.summary)+papers.map((p,i)=>p.era===g.title?line('paper/'+i,p.image,p.title):'').join(''));
  }
  function index(search=false){
    const root=screen(search?'Search history.dog':'The Encyclopedia','index',
      '<input type="search" autocomplete="off" placeholder="Search names, stories and comics" aria-label="Search the archive">'+
      '<div class="hd-results"></div>'+website());
    const field=root.querySelector('input'),result=root.querySelector('.hd-results');
    function filter(){
      const q=field.value.trim().toLowerCase(),matches=(...values)=>values.join(' ').toLowerCase().includes(q);
      const sections=[
        ['The Russell Dynasty',people.map((p,i)=>matches(p.name,p.role,p.lead,...Object.values(p.facts),...Object.values(p.sections))?
          line('profile/'+i,p.image,p.name,p.role):'').join('')],
        ['The family papers',papers.map((p,i)=>matches(p.title,p.text,p.era,p.caption)?line('paper/'+i,p.image,p.title,p.era):'').join('')],
        ['The Humancyclopedia',family.map(([page,name])=>matches(name)?line('read/'+page,null,name,'Page '+page):'').join('')]
      ];
      result.innerHTML=sections.map(([name,rows])=>rows?heading(name)+rows:'').join('')||prose('No matches in the archive.');
    }
    field.oninput=filter;filter();
    if(search)field.focus();
  }
  function article(entry,page){
    const title=entry.name||entry.title;
    const facts=Object.entries(entry.facts||{}).map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('');
    screen(title,'article',
      btn('plate/'+entry.image,pic(entry.image,title),'hd-photo'+(entry.comic?' hd-comic':''))+
      (entry.caption||entry.role?'<div class="hd-caption">'+esc(entry.caption||entry.role)+'</div>':'')+
      (page?bar(btn('read/'+page,'See page '+page+' in the book','hd-primary')):'')+
      prose(entry.text||entry.lead)+(facts?'<dl>'+facts+'</dl>':'')+
      Object.entries(entry.sections||{}).map(([key,value])=>heading(key)+prose(value)).join(''));
  }
  function enlarge(image){
    screen('Family archive','photo-view',pic(image),null);
  }
  // Real evergreen cloth and brass rules. Large and miniature jackets share geometry.
  function jacket(c,back=false){
    return '<span class="hd-cloth'+(back?' hd-back':'')+'"><span class="hd-frame"></span>'+
      (back?'<span class="hd-quote">'+esc(D.quote)+'</span><span class="hd-mark">HISTORY.DOG</span>':
        '<span class="hd-place">WAXHAW, NORTH CAROLINA</span>'+
        '<span class="hd-title">The Russell <em>Dynasty</em></span>'+pic(c.image,c.name)+
        '<span class="hd-credit">From The Hancock Mahan Clegg<br>Myles Wilkes Tillotson</span><span class="hd-mark">FAMILY ARCHIVE</span>')+
      '</span>';
  }
  function shelf(home){
    if(!home&&modal.querySelector('.hd-shelf'))FarmNavigation.push();
    const here=home==='wilmington'?'Mark & Susie’s house':home==='pflugerville'?'Yayayay House':'';
    const start=home==='pflugerville'?3:0;
    const root=screen('The Russell Dynasty','shelf',
      '<div class="hd-locale">'+(here||'Waxhaw, North Carolina')+'</div>'+
      '<div class="hd-rack">'+covers.map((c,i)=>here&&(i<start||i>=start+3)?'':
        btn('jacket/'+i,jacket(c)+'<span class="hd-label">'+esc(names[i])+'</span>','hd-volume')).join('')+'</div>'+
      '<div class="hd-imprint">'+esc(D.credit)+'</div>'+
      bar((here?btn('shelf','All six covers','hd-primary'):'')+btn('archive','history.dog')+btn('pdf','PDF ↗','hd-link')));
    root.dataset.home=home||'all';
  }
  function book(id){
    let i=covers.findIndex(c=>c.id===id),view='front';
    if(i<0)i=0;
    const root=screen(D.title,'book','',op=>{
      if(op==='customize')return external('https://history.dog/order?cover='+covers[i].id);
      if(op==='next'||op==='prev'){
        i=(i+(op==='next'?1:-1)+covers.length)%covers.length;
        view='front';
      }else view=op;
      render();
    });
    function render(){
      const c=covers[i],page=ribbon();
      FarmLife.set('historyDog.jacket',c.id);
      root.dataset.cover=c.id;
      root.innerHTML='<div class="hd-switch">'+btn('prev','‹<span class="hd-sr"> Previous cover</span>')+
        '<span aria-live="polite">'+esc(c.name)+'<small>6 × 9 in · Matte hardcover</small></span>'+
        btn('next','›<span class="hd-sr"> Next cover</span>')+'</div>'+
        '<div class="hd-desk">'+(view==='wrap'?'<div class="hd-wrap">'+jacket(c,true)+'<span class="hd-spine"></span>'+jacket(c)+'</div>':
        btn('read/2',jacket(c,view==='back'),'hd-display'))+'</div>'+
        bar([['front','Front'],['wrap','Full cover'],['back','Back cover']].map(([k,l])=>
          '<button type="button" data-hd="'+k+'" aria-pressed="'+(view===k)+'">'+l+'</button>').join(''))+
        bar(btn('read/2','Open book','hd-primary')+(page>2?btn('read/'+page,'Resume · '+page):''))+
        bar(btn('customize','Customize & print on history.dog ↗','hd-link'));
    }
    root.closest('form').addEventListener('farm-resume',render);
    render();
  }
  function titleAt(n){return contents.filter(([page])=>page<=n).at(-1)[1];}
  function leaf(n){
    const k=n-2;
    return '<span class="hd-leaf"><span class="hd-print hd-tile-'+(k%9)+'">'+
      '<img src="art/dynasty-'+Math.floor(k/9)+'.webp" alt="'+escAttr(titleAt(n))+' · page '+n+'"></span></span>';
  }
  function zoom(n){
    const root=screen('Page '+n,'zoom','<div class="hd-pan">'+leaf(n)+'</div>'+bar(btn('fit','Fit page')));
    root.querySelector('[data-hd=fit]').onclick=()=>handleBack();
  }
  function reader(start){
    let page=start;
    const wide=matchMedia('(min-width:680px) and (min-height:440px)');
    const spread=()=>wide.matches?page-page%2:page;
    const root=screen('The Russell Dynasty','reader',
      '<div class="hd-open"></div><div class="hd-turn"></div>'+
      bar(btn('contents','Contents')+btn('zoom','Zoom')+btn('pdf','PDF ↗','hd-link')),action);
    function show(n){
      page=Math.max(2,Math.min(82,n));
      FarmLife.set('historyDog.page',page);
      const first=spread(),last=wide.matches&&first<82?first+1:first;
      root.dataset.page=page;
      root.querySelector('.hd-open').innerHTML=btn('zoom/'+first,leaf(first),'hd-sheet')+
        (last!==first?btn('zoom/'+last,leaf(last),'hd-sheet'):'');
      root.querySelector('.hd-turn').innerHTML=btn('prev','‹ Prev')+
        '<span aria-live="polite">'+esc(titleAt(page))+'<small>'+(first===last?first:first+'–'+last)+' / 82</small></span>'+
        btn('next','Next ›');
      root.querySelector('[data-hd=prev]').disabled=first===2;
      root.querySelector('[data-hd=next]').disabled=last===82;
    }
    function action(op,n){
      if(op==='contents'){
        screen('Contents','contents',contents.map(([num,title])=>
          btn('jump/'+num,'<span>'+esc(title)+'</span><strong>'+num+'</strong>','hd-row')).join(''),(_,num)=>{
          if(FarmNavigation.returnTo(root))show(num);
        });
      }else if(op==='zoom')zoom(n||page);
      else if(op==='next'||op==='prev')show(spread()+(op==='next'?1:-1)*(wide.matches?2:1));
    }
    const paper=root.querySelector('.hd-open');
    let startPoint;
    paper.addEventListener('touchstart',e=>{startPoint=e.touches.length===1?e.touches[0]:null;},{passive:true});
    paper.addEventListener('touchend',e=>{
      if(!startPoint)return;
      const pt=e.changedTouches[0],dx=pt.clientX-startPoint.clientX,dy=pt.clientY-startPoint.clientY;
      startPoint=null;
      if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy)){
        e.preventDefault();action(dx<0?'next':'prev');
      }
    },{passive:false});
    const form=root.closest('form');
    form.addEventListener('farm-resume',()=>show(page));
    form.onkeydown=e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();e.stopPropagation();action(e.key==='ArrowRight'?'next':'prev');
      }
    };
    // Keep a spread synchronized when turning the device, without global listeners.
    const observer=new ResizeObserver(()=>{
      if(!root.isConnected){observer.disconnect();return;}
      if((paper.childElementCount===2)!==(wide.matches&&page<82))show(page);
    });
    function watch(){observer.observe(root);}
    form.addEventListener('farm-resume',watch);
    show(page);watch();
  }
  return {open,shelf,book};
})();
