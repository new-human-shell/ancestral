/* The album holds composition and instant, not a screenshot or an image
   from the device. No duplicate bitmaps are kept in the game save. */
'use strict';
window.FarmWirePhotos=(()=>{
  const L=FarmWireLife,F=FarmWireFilm,A=FarmWireAfter,{text,fine,group}=FarmPage;
  const {wrap,canvas,option,inbox,prints,chat}=F;
  const shutter=(n,p,stopped=true)=>FarmWireCamera.camera(n,p,stopped);
  const header=(n,i)=>'<div class="wire-time"><span>'+esc(L.nights[n].time)+'</span><span>'+
    esc(L.nights[n].angles[i])+'</span></div>';
  function all(){
    const a=[];
    L.nights.forEach((ns,n)=>{
      for(let i=0;i<3;i++)if(L.frames(n)[i])a.push([n,i]);
    });
    return a;
  }
  function album(){
    if(!L.own())return;
    const total=L.extent();
    const contents=L.nights.map((ns,n)=>{
      const p=L.photo(n),i=L.chosen(n);
      return '<button type="button" class="wire-thumb" data-stack="'+n+'">'+(p?canvas(ns.angles[i]):'<span class="wire-sky">'+esc(ns.time)+'</span>')+
        '<strong>'+esc(ns.spot)+'</strong><small>'+esc(p?ns.angles[i]:ns.title)+'</small></button>';
    }).join('');
    const root=FarmPage.show('The album',wrap('<div class="wire-time"><span>'+total+' / 30</span><span>'+L.rare()+
      ' in focus</span></div><div class="wire-grid">'+contents+'</div>','outofframe')+
      fine('A view to the left, a view to the right and one small thing you might have missed.'),[
        group('The group picture',[L.amount()===10&&['One more photograph',()=>FarmWireCrowd.start(),'final'],FarmWireCrowd.invite()]),
        group('Look closer',[
          total>0&&['Turn the pages',()=>print(...all()[0]),'turn',A.label()],
          L.rare()===10&&['In the margins',()=>FarmWireCrowd.margins(),'edges']
        ]),
        group('Put the album away',[inbox,L.back])
      ],'wire');
    const draw=F.make();
    for(const button of root.querySelectorAll('[data-stack]')){
      const n=+button.dataset.stack,p=L.photo(n);
      button.onclick=()=>p?stack(n):FarmWireTalk.show(n);
      if(p)draw(button.querySelector('canvas').getContext('2d'),n,p);
    }
    FarmWires.directory(root.querySelector('.wire-grid'));
  }
  function stack(n){
    if(!L.own()||!L.is(n))return;
    if(!L.done(n))return FarmWireTalk.show(n);
    const ns=L.nights[n],shots=L.frames(n),kept=L.chosen(n);
    const html=ns.angles.map((name,i)=>{
      const label=shots[i]?name:['Look left','Look right','Something in the middle'][i];
      const caption=shots[i]?(kept===i?'Sent to the group':'Kept in the album'):i===2?ns.cue:'Try this angle';
      return '<button type="button" class="wire-sheet" data-shot="'+i+'">'+
        (shots[i]?canvas(name):'<span class="wire-negative">+</span>')+
        '<span><b>'+esc(label)+'</b><small>'+esc(caption)+'</small></span></button>';
    }).join('');
    const root=FarmPage.show(ns.spot,wrap(html,'outofframe')+text(ns.trace),[
      ['Take the camera back',()=>shutter(n,null,false),'camera'],prints,group('Put the album away',[chat(n),inbox,L.back])
    ],'wire');
    for(let i=0;i<3;i++){
      const b=root.querySelector('[data-shot="'+i+'"]');
      if(shots[i])F.still(b.querySelector('canvas'),n,shots[i]);
      b.onclick=()=>shots[i]?print(n,i):shutter(n,{f:2,x:[12,116,F.fitted(n)][i]},false);
    }
  }
  function print(n,i,zoom=false){
    if(!L.own()||!L.is(n))return;
    const ns=L.nights[n],p=L.frames(n)[i];
    if(!F.fit(n,i,p))return stack(n);
    const list=all(),here=list.findIndex(([k,j])=>n===k&&i===j);
    const around=step=>print(...list[(here+list.length+step)%list.length]);
    const root=FarmPage.show(ns.angles[i],wrap(header(n,i)+
      '<div class="wire-paper'+(zoom?' wire-large':'')+'">'+canvas(ns.angles[i])+'</div><div class="wire-tools">'+
      option('prev','←')+option('zoom',zoom?'Fit':'Enlarge')+option('next','→')+'</div>'+
      text(A.note(n,i))+'<div class="wire-small">'+esc(A.label())+' · '+(here+1)+' / '+list.length+'</div>'+
      FarmWireTalk.print(n,ns.answers[i])+
      (A.echo(n).length?'<div class="wire-small">Some time later</div>'+FarmWireTalk.print(n,A.echo(n)):''),
      'outofframe'),[
        group('This picture',[
          ['The seconds around it',()=>shutter(n,p,false),'play'],
          L.chosen(n)!==i&&['Use this one on the cover',()=>{if(L.save(n,{selected:i}))stack(n);},'keep']
        ]),
        group('More pictures',[['The other angles',()=>stack(n),'roll'],prints]),
        group('Put the album away',[chat(n),inbox,L.back])
      ],'wire');
    const paper=root.querySelector('.wire-paper');
    F.still(paper.querySelector('canvas'),n,p);
    if(zoom)paper.scrollLeft=(paper.scrollWidth-paper.clientWidth)/2;
    for(const [id,fn] of [['prev',()=>around(-1)],['next',()=>around(1)],['zoom',()=>print(n,i,!zoom)]])root.querySelector('[data-wire="'+id+'"]').onclick=fn;
    A.mark(n);
  }
  return {all,album,stack,print};
})();
