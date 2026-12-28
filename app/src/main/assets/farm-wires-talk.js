/* Still up? The speaker on the other end keeps talking if the
   phone is set down. There's no deadline to answer. */
'use strict';
window.FarmWireTalk=(()=>{
  const L=FarmWireLife,F=FarmWireFilm,A=FarmWireAfter;
  const {wrap,option,inbox,prints}=F,{text,fine}=FarmPage;
  const clock=(title,tag)=>'<div class="wire-time"><span>'+esc(title)+'</span><span>'+esc(tag)+'</span></div>';
  const line=(name,words,id='0')=>'<div class="wire-line wire-'+id+'">'+
    (name?'<b>'+esc(name)+'</b>':'')+'<span>'+esc(words)+'</span></div>';
  const own=(words,said)=>said?line('You',words,'self'):'<div class="wire-small">'+esc(words)+'</div>';
  function print(n,rows){
    return rows.map(([i,words],j)=>line(j&&rows[j-1][0]===i?'':L.sender(n,i),words,i)).join('');
  }
  const when=n=>'<div class="wire-small">'+esc(L.nights[n].time)+' · '+esc(L.who(n))+'</div>';
  function portrait(c,k,age=3){
    const a=FarmPlacesArt.kit(c);
    a.r(0,0,24,24,FarmSkyArt.C.deep);
    FarmWireFigures.actor(a,k,12,39,'down',0,1.27,false,age);
  }
  function profile(n){
    return '<div class="wire-names">'+L.nights[n].cast.map((k,i)=>'<span><canvas width="24" height="24" data-portrait="'+k+'"></canvas>'+
      esc(L.name(k))+'</span>').join('')+'</div>';
  }
  const faces=root=>root.querySelectorAll('[data-portrait]').forEach(c=>portrait(c,c.dataset.portrait));
  const optionList=n=>L.nights[n].choices.map(([line],i)=>[line,()=>{
    if(L.pick(n,i))show(n);
  },'reply'+i]);
  function scroll(root,follow=false){
    const el=root.querySelector('.wire-log');
    if(el&&follow)el.scrollTop=el.scrollHeight;
  }
  function animate(root,n,log,options,after){
    let visible=0,timer=0;
    const bubbles=root.querySelectorAll('.wire-line');
    const advance=root.querySelector('[data-wire="advance"]'),skip=root.querySelector('[data-wire="skip"]');
    const live=root.querySelector('.wire-live'),controls=root.querySelector('.wire-tools');
    const bottom=root.querySelector('.life-actions'),box=root.querySelector('.wire-log');
    const done=()=>{
      clearTimeout(timer);controls.remove();live.remove();
      bottom.replaceChildren();FarmPage.actions([...options,...after],bottom);
    };
    function put(fast=false){
      if(!root.isConnected||!modal.open||visible>=bubbles.length)return;
      clearTimeout(timer);
      const follow=fast||box.scrollTop+box.clientHeight>box.scrollHeight-18;
      do{bubbles[visible++].hidden=false;}while(fast&&visible<bubbles.length);
      if(visible>=bubbles.length)done();
      else{
        live.textContent=L.sender(n,log[visible][0])+' is typing…';
        timer=setTimeout(()=>put(),Math.min(3100,730+log[visible-1][1].length*30));
      }
      scroll(root,follow);
    }
    advance.onclick=()=>put();skip.onclick=()=>put(true);
    for(const q of bubbles)q.hidden=true;
    put();
  }
  function show(n,instant=false){
    if(!L.own()||!L.is(n))return;
    const ns=L.nights[n],p=L.photo(n),i=L.choice(n),known=L.row(n).opened;
    if(!L.read(n))return;
    const first=i==null,auto=first&&!known&&!instant&&FarmSkyArt.motion();
    let html=clock(ns.time,ns.spot)+profile(n)+'<div class="wire-log" tabindex="0" aria-label="Conversation">'+print(n,ns.first);
    if(!first){
      const [words,answer]=ns.choices[i];
      html+=own(words,i!==2)+print(n,answer)+print(n,ns.call);
      if(p){
        html+='<div class="wire-post">'+F.canvas(ns.angles[L.chosen(n)])+'</div>'+print(n,ns.answers[L.chosen(n)]);
        if(A.echo(n).length)html+='<div class="wire-small">Some time later</div>'+print(n,A.echo(n));
        html+='<div class="wire-small">'+esc(A.label())+'</div>'+text(A.note(n));
      }
    }
    html+='</div>';
    if(auto)html+='<div class="wire-live"></div><div class="wire-tools">'+option('advance','Next')+option('skip','Read all')+'</div>';
    const options=first?optionList(n):[
      p&&['What we kept',()=>FarmWirePhotos.stack(n),'roll',ns.angles[L.chosen(n)]],
      [p?'Take another picture':'Open the camera',()=>FarmWireCamera.camera(n),'camera',ns.spot+' · '+ns.time],
      ['Walk to '+ns.spot.toLowerCase(),()=>FarmGame.visitPlace(ns.street),'street','Look for the camera on three legs.'],
      p&&FarmWireCrowd.invite(),p&&['What else could I have said?',()=>drafts(n),'drafts']
    ];
    const after=[inbox,L.back];
    const root=FarmPage.show(ns.title,wrap(html),auto?after:[...options,...after],'wire');
    faces(root);
    if(auto)animate(root,n,ns.first,options,after);
    else{
      if(p){F.still(root.querySelector('.wire-post canvas'),n,p);A.mark(n);}
      scroll(root,!first);
    }
  }
  function drafts(n,i=L.choice(n)){
    const ns=L.nights[n],[words,replies]=ns.choices[i];
    FarmPage.show('The other replies',wrap(clock(ns.title,'A draft')+own(words,i!==2)+print(n,replies))+
      fine('The conversation you kept stays as it was.'),[
        ...ns.choices.map(([words],j)=>i!==j&&[words,()=>drafts(n,j),'draft'+j]),
        F.chat(n),inbox,L.back
      ],'wire');
  }
  function answers(n,i){
    const p=L.frames(n)[i],ns=L.nights[n];
    if(!F.fit(n,i,p))return;
    const next=L.next();
    const root=FarmPage.show(ns.angles[i],wrap(clock(ns.time,ns.spot)+F.canvas(ns.view)+
      print(n,ns.answers[i])+'<div class="wire-small">'+esc(A.label())+'</div>'+text(A.note(n,i)),'outofframe'),[
        FarmWireCrowd.invite(),
        L.amount()===10&&['A message from the party',()=>FarmWireCrowd.start(),'final'],
        next>=0&&['Read the next message',()=>show(next),'next',L.title(next)],
        ['Look through the other shots',()=>FarmWirePhotos.stack(n),'roll'],
        ['Back to the camera',()=>FarmWireCamera.camera(n,p,true),'camera'],
        F.chat(n),prints,inbox,L.back
      ],'wire');
    F.still(root.querySelector('canvas'),n,p);
    A.mark(n);
  }
  return {clock,line,own,print,when,portrait,faces,profile,show,drafts,answers};
})();
