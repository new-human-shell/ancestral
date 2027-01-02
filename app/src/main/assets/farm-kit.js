/* The little wooden case. The same farm book carries its preferences, the
   campus stamps, the yard and the journal from one device to the next. */
'use strict';
window.FarmKit=(()=>{
  const {words}=FarmGrug;
  const tabs={settings:'Settings',family:'Family',bag:'Bag',journal:'Discoveries',degrees:'Degrees',audio:'Sound',system:'System'};
  const choices={text:['quick','slow','instant'],belt:['full','small'],beltRows:['1','2','3'],pad:['right','left'],size:['regular','small','large'],glasses:FarmGlasses.modes,angryGuide:['off','on']};
  const dates=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const schools=[
    {id:'boone',award:'Bachelor’s degree',where:'Appalachian State University',place:'Boone',at:20090531,date:'May 2009',color:'#bb7430'},
    {id:'edmonton',award:'Master’s degree',where:'University of Alberta',place:'Edmonton',at:20111117,date:'Nov 17, 2011',color:'#357658'},
    {id:'ucsb',award:'Master’s degree',where:'UC Santa Barbara',place:'Santa Barbara',at:20150612,date:'Jun 12, 2015',color:'#336b9b'}
  ];
  const day=t=>t.year*10000+(t.month+1)*100+t.day;
  const label=n=>dates[Math.floor(n/100)%100-1]+' '+n%100+', '+Math.floor(n/10000);
  const read=()=>FarmLife.get('kit',{})||{};
  const write=values=>FarmLife.merge({kit:{...read(),...values}});
  // Space Time also has non-creator passes. Recheck the seat when reading
  // the preference so a transferred save cannot enable the overlay.
  const canGuide=()=>window.FarmSixChurch?.admin()&&window.FarmSpaceTime?.allowed();
  function option(key){
    const opts=choices[key],value=read()[key];
    if(key==='angryGuide'&&value==='on'&&!canGuide())return 'off';
    return opts?.includes(value)?value:opts?.[0];
  }
  // A visit is a separate keepsake. Going back to freshman year rewinds
  // degree eligibility, but does not erase a stamp from another visit.
  function applyPad(){
    const controls=document.querySelector('.farm-deck');
    if(controls){
      controls.classList.toggle('kit-left',option('pad')==='left');
      if(controls.dataset.size!==option('size'))controls.dataset.size=option('size');
    }
  }
  function record(area,t){
    applyPad();
    if(!area||FarmLife.visiting)return;
    const k=/^boone(?:-|$)/.test(area)?'boone':
      /^(ualberta(?:-|$)|edmonton$|campus-(snow|rink|shelves|glass|window)$)/.test(area)?'edmonton':
      /^(santabarbara$|cep-|campus-(courtyard|office|class|meeting|dig|tide)$)/.test(area)?'ucsb':null;
    if(!k)return;
    const visits=read().visits||{};
    if(!Number.isInteger(visits[k]))write({visits:{...visits,[k]:day(t)}});
  }
  function awards(t=FarmDay.time()){
    return FarmLife.role==='jason'&&!FarmLife.visiting?schools.filter(s=>s.at<=day(t)).map(s=>s.id):[];
  }
  function el(tag,cls,title){
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(title!=null)node.textContent=String(title);
    return node;
  }
  function button(cls,click,title){
    const b=el('button',cls,title);b.type='button';b.onclick=click;return b;
  }
  function canvas(w,h){
    const c=el('canvas');c.width=w;c.height=h;c.setAttribute('aria-hidden','true');return c;
  }
  const ink='#422331',dark='#683529',oak='#9e4e29',copper='#d97e36',amber='#f3a141',gold='#ffcd58',cream='#fff2b4',
    paper='#fff8da',blue='#467aab',aqua='#79cdd1',navy='#294164',plum='#82446e',red='#b33940',rose='#ef5b4c',
    light='#b6d84d',leaf='#649235',pine='#23624c',teal='#31897c';
  function icon(k,tone){
    if(k==='glasses')return FarmGlasses.icon();
    if(k==='mail')return FarmMail.envelope();
    if(k==='bag'||k==='can'){
      const c=FarmYardArt.icon(k==='bag'?'pack':'can');c.setAttribute('aria-hidden','true');return c;
    }
    const c=canvas(24,24),a=FarmPlacesArt.kit(c),{r,e,f,box,line}=a;
    if(k==='settings'){
      for(let n=0;n<8;n++){
        const x=12+Math.round(Math.sin(n*Math.PI/4)*9),y=12+Math.round(Math.cos(n*Math.PI/4)*9);
        box(x-3,y-3,6,6,amber,dark,cream);
      }
      for(const [rad,col] of [[9,ink],[8,gold],[6,copper],[5,cream],[4,ink],[3,teal]])e(12,12,rad,rad,col);
      r(6,7,3,1,paper);r(7,6,3,1,paper);r(16,16,2,1,oak);r(10,10,4,2,navy);
    }else if(k==='system'){
      box(1,3,22,16,navy,ink,aqua);box(4,6,16,10,pine,ink,teal);
      line(6,8,9,10,cream);line(9,10,6,13,cream);r(12,12,5,1,light);
      box(9,18,6,4,blue);box(5,21,14,2,navy);r(18,17,2,1,gold);
    }else if(k==='pad'){
      box(1,6,22,14,teal,ink,aqua);box(3,5,7,3,navy);box(14,5,7,3,navy);
      r(6,10,3,8,ink);r(3,12,9,3,ink);r(6,10,2,2,cream);
      e(18,12,2,2,rose);e(15,16,2,2,gold);r(17,11,2,1,paper);
    }else if(k==='aim'){
      for(const [x,y] of [[2,15],[5,9],[9,6],[13,5],[17,7],[20,11]])e(x,y,1,1,plum);
      for(const [radius,color] of [[4,ink],[3,rose],[2,paper],[1,red]])e(19,18,radius,radius,color);
    }else if(k==='audio'){
      box(1,9,8,8,copper,ink,cream);f([[5,10],[14,3],[14,22],[5,16]],ink);
      f([[6,11],[12,7],[12,18],[6,15]],gold);r(9,10,2,6,cream);
      for(let i=0;i<2;i++){
        const u=16+i*3;line(u,9-i*3,u+2,11-i,teal,2);r(u+2,11-i,2,4+i*2,teal);line(u+2,14+i,u,16+i*3,teal,2);
      }
    }else if(k==='music'){
      line(8,6,19,3,ink,3);line(8,8,19,5,plum,2);r(8,7,3,12,ink);r(19,5,3,11,ink);
      for(const [x,y] of [[6,18],[17,15]]){e(x,y,4,4,ink);e(x,y,3,2,rose);r(x-2,y-1,2,1,cream);}
    }else if(k==='calendar'){
      box(2,5,20,17,paper,ink);r(3,6,18,5,red);
      for(const x of [6,16])box(x,2,3,6,amber,ink);
      for(const x of [5,10,15])for(const y of [12,16])r(x,y,3,3,x===10?rose:teal);
    }else if(k==='journal'){
      box(3,4,18,18,oak,ink,copper);box(4,3,16,17,paper,dark,cream);
      box(3,2,17,16,teal,ink,aqua);r(3,3,3,14,pine);r(6,3,1,14,dark);
      r(9,5,8,5,cream);r(11,7,4,1,copper);r(11,14,4,8,red);r(11,14,2,6,rose);
      r(4,5,3,2,amber);r(4,13,3,2,amber);line(9,12,16,12,pine);
    }else if(k==='degrees'){
      box(5,10,14,9,navy,ink,blue);r(8,16,8,2,blue);
      f([[0,8],[12,2],[23,8],[23,10],[12,16],[0,10]],ink);
      f([[1,8],[12,3],[22,8],[12,13]],blue);f([[3,8],[12,4],[19,8],[12,11]],navy);
      r(11,7,3,2,gold);line(13,8,21,11,amber);r(21,11,1,7,gold);box(19,16,5,6,copper,dark,gold);r(21,17,1,4,gold);
    }else if(k==='degree'){
      box(1,4,22,15,cream,dark,paper);box(3,6,18,11,paper,tone);
      for(let i=0;i<3;i++)r(6,8+2*i,11-i*2,1,oak);
      r(13,16,3,7,tone);r(17,16,3,6,tone);e(16,16,4,4,dark);e(16,16,3,3,gold);r(15,14,2,2,paper);
    }else if(k==='stamp'){
      box(2,3,20,18,paper,dark,cream);box(4,5,16,14,aqua,tone);
      e(15,9,2,2,cream);f([[5,17],[10,9],[15,17]],pine);f([[9,17],[15,12],[18,17]],teal);r(5,17,14,1,light);
    }else if(k==='speech'){
      box(1,3,22,14,cream,dark,paper);f([[6,16],[12,16],[5,22]],dark);f([[7,15],[11,15],[6,20]],cream);
      for(let i=0;i<3;i++)r(5+i*5,9,3,3,red);
    }else if(k==='belt'){
      for(const x of [1,9,17]){box(x,8,6,13,copper,dark,amber);r(x+1,12,4,1,cream);r(x+2,15,2,2,gold);}
      line(4,10,6,2,oak,2);r(4,2,5,4,blue);r(5,2,4,1,aqua);r(11,3,2,7,teal);e(12,5,3,3,light);r(19,4,2,6,red);
    }else if(k==='family'){
      // A two-pixel ridge, centered on the seam between columns 11 and 12.
      box(4,10,16,12,cream,dark,gold);
      r(5,11,14,2,copper);r(5,13,14,1,gold);r(5,19,14,2,amber);
      for(let y=0;y<=10;y++){
        r(11-y,1+y,y*2+2,1,ink);
        if(y>=2)r(13-y,1+y,y*2-2,1,y===10?red:rose);
        if(y>=3&&y<=9)r(13-y,1+y,2,1,'#ff9763');
        if(y>=5&&y<=9)r(9+y,1+y,2,1,red);
      }
      r(1,12,22,1,dark);r(3,12,18,1,red);
      for(const x of [5,15]){
        box(x,14,4,5,blue,dark,aqua);r(x+1,15,2,1,paper);
      }
      box(9,14,6,8,pine,ink,teal);r(10,15,4,1,leaf);r(13,18,1,1,gold);
      r(8,21,8,1,oak);r(8,22,8,1,ink);
    }else if(k==='wood'){
      for(const [x,y] of [[9,11],[6,7],[3,14]]){
        box(x,y,13,8,oak,ink,copper);r(x+3,y+2,8,1,amber);
        e(x+2,y+4,4,4,dark);e(x+2,y+4,3,3,amber);e(x+2,y+4,1,1,oak);
      }
    }else if(k==='stone'){
      f([[1,17],[4,9],[11,4],[17,6],[22,13],[21,19],[12,21],[4,20]],ink);
      f([[2,17],[5,10],[11,5],[16,7],[21,14],[19,18],[4,19]],'#606482');
      f([[4,13],[5,10],[11,5],[16,7],[14,13],[8,16]],'#9badb0');line(6,10,11,6,paper);r(15,14,3,2,navy);
    }else if(k==='grass'){
      for(let i=1;i<=6;i++){
        const x=i*3+1,y=3+i%3*2;
        line(12,21,x,y,pine,2);line(11,21,x,y,i%2?leaf:light);r(x-1,y,3,3,leaf);r(x-1,y,1,2,light);
      }
      box(7,13,10,4,amber,dark,gold);
    }else if(k==='fish'){
      f([[13,11],[22,5],[20,12],[22,19],[13,15]],navy);f([[10,8],[15,4],[14,10]],navy);
      e(9,12,8,6,navy);e(9,12,7,5,teal);e(8,13,6,3,aqua);
      r(6,15,6,2,paper);r(5,10,3,3,ink);r(5,10,1,1,paper);line(10,12,13,10,blue,2);line(18,12,21,8,aqua);
    }else if(k==='turnip'){
      line(12,12,7,4,leaf,3);line(12,10,17,3,pine,2);e(16,5,4,3,leaf);e(7,4,3,2,light);
      e(12,14,8,7,dark);e(12,14,7,6,paper);r(11,18,2,5,cream);
      e(12,12,7,4,plum);e(10,11,4,2,'#ea8bc3');r(7,10,3,1,paper);
    }else if(k==='sunflower'){
      line(12,12,13,22,pine,2);e(8,19,4,2,leaf);e(17,17,3,2,light);
      for(let i=0;i<8;i++){
        const x=12+Math.round(Math.cos(Math.PI*i/4)*6),y=9+Math.round(Math.sin(Math.PI*i/4)*6);
        e(x,y,3,3,oak);e(x,y,2,2,gold);
      }
      e(12,9,5,5,dark);e(11,8,3,3,oak);r(9,7,3,1,copper);
    }else if(k==='bean'){
      f([[4,4],[14,6],[19,10],[20,17],[16,22],[12,18],[6,17],[3,12]],pine);
      f([[5,5],[14,7],[18,11],[19,16],[16,20],[12,17],[7,16],[4,12]],leaf);
      for(const [x,y] of [[7,9],[11,12],[15,16]]){
        e(x,y,3,3,pine);e(x,y,2,2,light);r(x-1,y-1,2,1,cream);
      }
      line(5,7,8,2,pine,2);
    }else if(k==='carrot'){
      for(const [x,y] of [[12,2],[19,3],[20,8]]){
        line(13,10,x,y,pine,2);e(x,y+1,2,2,pine);e(x-1,y,2,1,leaf);r(x-1,y-1,2,1,light);
      }
      f([[1,23],[5,12],[10,6],[14,6],[18,10],[18,14],[12,19]],dark);
      f([[3,21],[6,12],[11,7],[14,8],[17,11],[16,14],[11,18]],'#f47723');
      f([[4,20],[7,12],[11,8],[15,9]],amber);
      line(8,12,11,9,cream);r(12,14,4,1,oak);r(6,15,3,1,copper);r(8,17,2,1,gold);
    }else if(k==='wild'){
      for(const [x,y,c] of [[12,5,paper],[5,10,'#ff8ca9'],[18,11,'#bcafff']]){
        line(x,y,12,21,pine,2);line(x,y,11,20,leaf);
        e(x,y,4,4,plum);r(x-1,y-4,3,9,c);r(x-4,y-1,9,3,c);
        e(x,y,2,2,copper);r(x-1,y-1,3,3,gold);r(x-1,y-1,1,1,cream);
      }
      f([[12,20],[4,17],[4,15],[10,16]],leaf);r(4,15,4,1,light);
      r(9,18,6,3,red);r(9,18,5,1,rose);r(11,19,2,1,cream);
    }else if(k==='pumpkin'){
      line(11,9,13,3,pine,3);line(12,7,14,3,leaf);
      e(17,5,4,2,pine);e(17,4,3,1,leaf);r(16,3,2,1,light);
      for(const x of [6,18,12]){
        const h=x===12?8:7;
        e(x,14,5,h,dark);e(x,14,4,h-1,'#d45119');
        e(x,13,4,h-2,'#f8871c');e(x-1,12,2,h-4,amber);
        r(x-2,10,2,2,gold);r(x-1,9,2,1,cream);
      }
    }else if(k==='tomato'){
      e(12,14,10,8,ink);e(12,14,9,7,red);e(11,13,8,6,rose);
      e(9,12,5,4,'#fa7952');r(6,11,3,2,paper);r(8,10,2,1,cream);
      f([[12,6],[6,4],[9,7],[5,10],[11,9],[12,12],[14,9],[19,10],[16,7],[18,4]],pine);
      line(12,8,14,2,pine,2);line(11,7,14,3,light);
      r(8,7,7,1,leaf);r(10,7,3,1,light);
    }else if(k==='coffee'){
      for(const x of [7,12]){r(x,1,2,3,paper);r(x+1,4,2,2,paper);}
      e(11,20,10,2,dark);e(11,19,9,2,cream);e(18,13,4,4,ink);e(18,13,3,3,cream);e(18,13,2,2,oak);
      box(3,8,15,10,teal,ink,aqua);r(5,17,11,3,ink);r(6,15,9,4,teal);r(5,10,2,6,aqua);
      e(10,8,7,2,ink);e(10,8,6,2,cream);e(10,8,5,1,dark);r(7,8,4,1,copper);
    }else if(k==='pastry'){
      e(12,17,10,4,ink);e(12,16,10,4,cream);e(12,16,7,3,amber);
      for(const [x,y,w] of [[5,13,3],[19,13,3],[8,10,4],[16,10,4],[12,9,4]]){
        e(x,y,w,5,dark);e(x,y,w-1,4,copper);e(x,y-1,w-1,3,amber);
        r(x-1,y-3,2,2,cream);r(x-1,y+2,2,1,oak);
      }
    }else if(k==='key'){
      line(8,16,19,5,dark,4);line(8,16,19,5,gold,2);r(17,7,5,2,amber);r(15,10,4,2,amber);
      e(7,17,6,6,dark);e(7,17,5,5,amber);e(7,17,3,3,dark);e(7,17,2,2,cream);
    }else{
      f([[11,1],[15,8],[23,9],[17,15],[19,23],[11,19],[4,23],[5,15],[0,9],[8,8]],dark);
      f([[11,3],[14,9],[20,10],[15,15],[17,20],[11,17],[6,20],[7,15],[3,10],[9,9]],gold);
      r(10,7,2,6,cream);r(8,9,6,2,paper);
    }
    return c;
  }
  function action(title,run,key,image){
    const b=button('kit-action',run);b.dataset.kitAction=key;
    if(image)b.append(icon(image));
    b.append(el('span','',title));return b;
  }
  function switcher(panel,k,title,image,buttons,current=()=>option(k),change=v=>write({[k]:v}),labels={}){
    const row=el('section','kit-row'),head=el('h3','',title),group=el('div','kit-switch');
    head.prepend(icon(image));head.id='kit-'+k;
    group.setAttribute('role','group');group.setAttribute('aria-labelledby',head.id);
    function refresh(){
      for(const b of group.children)b.setAttribute('aria-pressed',String(b.dataset.value===current()));
    }
    for(const v of buttons){
      const btn=button('',()=>{
        if(current()===v)return;
        change(v);refresh();
        if(k==='belt')FarmYard.preference();
        if(k==='pad'||k==='size')applyPad();
      },labels[v]||v[0].toUpperCase()+v.slice(1));
      if(k==='glasses')btn.prepend(FarmGlasses.preview(v));
      btn.dataset.option=k;btn.dataset.value=v;group.append(btn);
    }
    // A child settings page can change the same option before Back.
    row.refresh=refresh;
    refresh();row.append(head,group);panel?.append(row);return row;
  }
  // The latch only changes visibility. Restore the same row count after
  // stepping through a door, cycling tools or reloading a saved game.
  function toggleBelt(){
    write({belt:option('belt')==='small'?'full':'small'});
    FarmYard.preference();
  }
  function beltRows(panel){
    const current=()=>option('belt')==='small'?'small':option('beltRows')==='1'?'full':option('beltRows');
    const change=v=>v==='small'?write({belt:v}):write({belt:'full',beltRows:v==='full'?'1':v});
    const row=switcher(panel,'belt',words('Tool rows','Tool belt'),'belt',['small','full','2','3'],current,change,
      {small:'Tuck',full:'1 row',2:'2 rows',3:'3 rows'});
    row.classList.add('kit-belt');
    return row;
  }
  function actions(panel,...buttons){
    const row=el('div','kit-actions');row.append(...buttons.filter(Boolean));panel.append(row);
  }
  function postcard(panel,t,family=false){
    const traveler=!family&&window.FarmNameless?.active&&FarmLife.profile?.nameless;
    const town=FarmTowns.here(),who=traveler?'Nameless':FarmLife.names[FarmLife.role]||FarmLife.profile?.name||'Player';
    const b=button('kit-postcard',()=>family?FarmAdmin.open('family'):traveler?FarmNameless.choose():FarmKin.menu());
    b.id=family?'kit-people':'kit-player';
    const scene=FarmWalks.scene(town,t),view=canvas(212,48),a=FarmPlacesArt.kit(view);
    a.d.drawImage(scene.canvas,0,0,280,92,0,0,212,48);
    a.r(0,43,212,5,'#557539');
    for(let i=0;i<7;i++)a.flowers(4+32*i,45,5);
    const party=family?['jason','mei','ramya','luna']:[FarmLife.role];
    const figures=canvas(family?98:42,48),ink=FarmPlacesArt.kit(figures);
    figures.className='kit-figures';
    for(const [i,k] of party.entries()){
      const look=family?AvatarMaker.namedPreset(k,k==='jason'?'Male':'Female'):FarmLife.profile?.appearance;
      if(!look)continue;
      const sprite=traveler?FarmNameless:FarmSprites.create(look,0,k==='luna'?FarmYears.age():look.visualAge||30);
      const x=family?17+21*i:21;
      ink.e(x,44,10,2,'#27343888');
      ink.d.drawImage(sprite.frame('down',0),x-17,1,34,45);
    }
    const caption=el('span','kit-caption');
    caption.append(el('strong','',family?'Family':who),el('small','',family?'Open address book':town.name+' · '+t.label));
    b.append(view,figures,caption);b.setAttribute('aria-label',family?'Open family':traveler?'Choose Nameless traveler':who+' · Player & family');
    panel.append(b);
  }
  // The field kit and the phone edit the same preferences. Keep their
  // side effects (live belt, control deck and soundtrack) together here.
  function controlRows(panel){
    switcher(panel,'text',words('How fast words appear','Dialogue speed'),'speech',['slow','quick','instant']);
    beltRows(panel);
    switcher(panel,'size','D-pad & buttons','pad',['small','regular','large']);
    if(canGuide())switcher(panel,'angryGuide',words('Show aim in fling games','Angry BTS & Family Fling · Aim guide'),'aim',choices.angryGuide);
    switcher(panel,'glasses',words('Spot robots','They Live glasses'),'glasses',choices.glasses);
    const glasses=panel.lastElementChild;
    glasses.classList.add('kit-glasses');
    glasses.append(el('small','',words('Tap the glasses on your belt. Only robots change.','Use the glasses on your tool belt to spot automated characters. Live players stay the same.')));
  }
  function handRow(panel){
    switcher(panel,'pad',words('Action buttons','Action button side'),'pad',['left','right']);
  }
  function settings(panel,t){
    const update=action('',()=>FarmUpdates.quick(),'install-update','star');
    function showUpdate(){
      update.hidden=!FarmUpdates.shortcut();
      update.lastChild.textContent=FarmUpdates.action()+(FarmUpdates.offered?' · '+FarmUpdates.offered:'');
    }
    update.addEventListener('updatebadge',showUpdate);
    update.refresh=showUpdate;
    showUpdate();panel.append(update);
    const mode=el('label','kit-grug');
    mode.innerHTML='<input id="kit-grug" type="checkbox"> Grug · Talk simple <small></small>';
    mode.lastChild.textContent=words('Simple words everywhere','Use plain language across Ancestral');
    panel.append(mode);
    FarmGrug.bind(mode.firstChild,()=>{
      panel.replaceChildren();
      settings(panel,t);
      panel.querySelector('#kit-grug').focus({preventScroll:true});
    });
    panel.append(action('Device settings',()=>FarmSystem.open(),'device','system'));
    if(!FarmLife.visiting)postcard(panel,t);
    actions(panel,action(words('How to play','Controls'),()=>Homestead.controls(),'guide','pad'),
      !window.FarmNameless?.active&&action(words('Old messages','Message history'),()=>FarmMail.open(),'mail','mail'));
    controlRows(panel);
    if(window.FarmSixChurch&&(FarmSixChurch.canPlay()||FarmSixChurch.tally()))
      panel.append(action('We the Nameless · '+FarmSixChurch.tally()+' / 10',FarmSixChurch.open,'we-books','journal'));
    if(window.FarmNameless?.active){
      panel.append(el('p','kit-note','You’re exploring as Nameless. Reload to start a fresh walk.'),action('Space Time',()=>FarmSpaceTime.open(),'space','star'));
      return;
    }
    const light=action('Play together',()=>FarmTogether.menu(),'together','key');
    light.classList.add('porch-open');light.id='kit-together';
    actions(panel,light,FarmIcons.button(panel));
    const edit=action(words('Me and family','Profile & family'),()=>{closeModal();FarmGame.editFamily();},'family','family');
    edit.id='kit-family';panel.append(edit);
  }
  function family(panel,t){
    if(window.FarmNameless?.active){
      panel.append(el('h3','kit-count','Find someone'));
      for(const role of ['jason','mei','ramya','luna'])panel.append(action(FarmLife.names[role],()=>{
        FarmSpaceTime.open();
        const field=modal.querySelector('#st [type=search]');
        field.value=FarmLife.names[role];field.oninput();
        modal.querySelector('[data-destination="person-'+role+'"]')?.click();
      },role,'stamp'));
      return;
    }
    if(FarmLife.visiting){
      panel.append(el('h3','kit-count','Visiting'),el('p','kit-note','Return home to edit your family.'));
      return;
    }
    postcard(panel,t,true);
    actions(panel,action(words('Me','My profile'),()=>FarmAdmin.open('profile'),'profile','stamp'),
      action(words('Play as…','Change player'),()=>FarmKin.menu(),'switch','family'));
    panel.append(action('Invite someone',()=>FarmInvites.picker(),'invite','mail'),
      action('My family book',()=>FarmKin.book(),'people','journal'));
    actions(panel,action(words('Who can play','Manage players'),()=>FarmFamilyKeys.open(),'family-keys','key'),
      action('Play together',()=>FarmTogether.menu(),'porch','star'));
  }
  function musicRow(panel,title=words('Music','Soundtrack')){
    const current=()=>FarmScore.inspect();
    switcher(panel,'music',title,'audio',['off','quiet','full'],()=>{
      const s=current();return s.enabled?(s.quiet?'quiet':'full'):'off';
    },v=>{
      FarmLife.set('score',{...FarmLife.get('score',{}),enabled:v!=='off',quiet:v==='quiet'});
      if(v==='off')FarmScore.update(FarmGame.inspect().area||'outside',FarmDay.time(),FarmGame.isOpen());
      else FarmScore.listenHere();
    });
  }
  function audio(panel){
    panel.append(el('h3','kit-count',words('Walking music','Music on your walks')));
    const first=canvas(160,37),{e,box,line,r}=FarmPlacesArt.kit(first);
    first.className='kit-radio';
    r(0,0,160,37,pine);
    for(let i=0;i<19;i++){
      const x=i*9,h=Math.round(8+5*Math.sin(i*2)+4*Math.cos(i*.7));
      box(x,32-h,6,h,teal,navy,aqua);
    }
    for(let y=7;y<28;y+=4)r(0,y,160,1,'#fff5ce30');
    for(let i=0;i<7;i++){
      const x=15+21*i,y=[25,19,23,13,17,9,21][i];
      line(x+2,y,x+2,y-8,ink,2);e(x,y,4,3,ink);e(x,y-1,3,2,i%2?gold:cream);
    }
    panel.append(first);
    musicRow(panel);
    panel.append(el('p','kit-note',words('New place, new tune. Night sounds different too.','The music changes with the place and time of day.')),
      action('Listen to a track',()=>FarmLife.open('score'),'score','music'),
      action('Open Videos',()=>FarmVideos.open(),'videos','system'));
  }
  function yearRow(panel,t,title=words('Which year?','Show the year as')){
    switcher(panel,'calendar',title,'calendar',['P.A.','old'],
      ()=>FarmLife.get('oldCalendar',false)?'old':'P.A.',()=>{
        FarmFamilyHistory.toggle();FarmFamilyHistory.counter(document.getElementById('farm-era'),t);
      });
    const years=FarmFamilyHistory.yearLabels(t);
    for(const b of panel.querySelectorAll('[data-option=calendar]'))b.textContent=years[b.dataset.value];
  }
  function updateWifiRow(panel){
    if(window.AncestralUpdates)switcher(panel,'updateWifi','Wi-Fi only for automatic app updates','star',['off','on'],
      ()=>FarmUpdates.wifiOnly?'on':'off',v=>{FarmUpdates.wifiOnly=v==='on';});
  }
  function system(panel,t){
    handRow(panel);
    yearRow(panel,t);
    if(window.FarmNameless?.active){
      actions(panel,action('System',()=>FarmSystem.open(),'system','system'),
        action('Update All',()=>FarmUpdates.open(),'updates','star'));
      return;
    }
    panel.append(action('Device settings',()=>FarmSystem.open(),'system','system'));
    actions(panel,action('Update All',()=>FarmUpdates.open(),'updates','star'),
      !FarmLife.visiting&&action(words('Save or open','Save / load'),()=>FarmSave.menu(),'save-file','journal'));
    updateWifiRow(panel);
    if(!FarmLife.visiting)panel.append(action('Home & projects',()=>FarmAdmin.open('home'),'admin','family'));
  }
  function purchaseIcon(name,snack,shirt){
    const c=canvas(16,16),{r,e,box,line,f}=FarmPlacesArt.kit(c);
    if(snack?.art==='pie'){
      e(8,12,7,2,ink);e(8,11,7,2,aqua);
      box(3,7,11,6,oak,ink,copper);e(8,7,7,4,dark);e(8,7,6,3,amber);
      r(5,5,7,1,cream);
      for(const x of [5,8,11])line(x-1,8,x,6,oak);
    }else if(snack?.art==='bun'){
      e(8,9,7,5,dark);e(8,8,6,5,copper);e(8,7,6,4,gold);
      for(const x of [3,7,11]){line(x,6,x+2,9,oak);line(x,9,x+2,6,oak);}
      r(6,4,4,1,paper);
    }else if(name==='Eggs'){
      box(1,7,14,7,teal,ink,aqua);
      for(const [x,y] of [[4,7],[12,7],[8,6]]){
        e(x,y,3,4,dark);e(x,y,2,3,cream);r(x-1,y-2,2,2,paper);
      }
      r(2,9,12,3,teal);r(2,9,12,1,aqua);
    }else if(snack?.art==='ginger'){
      box(6,1,5,9,oak,ink,gold);box(4,6,9,10,copper,ink,amber);
      r(5,8,7,5,cream);r(6,9,5,2,pine);r(5,1,7,2,red);r(7,3,1,4,gold);
    }else if(snack?.art==='crisps'){
      box(2,1,12,14,red,ink,rose);r(3,4,10,7,teal);
      for(const x of [3,6,9,12]){r(x,1,1,2,cream);r(x,13,1,2,gold);}
      e(7,7,4,2,gold);e(10,9,2,2,amber);r(5,6,4,1,paper);
    }else if(shirt){
      f([[0,6],[5,2],[11,2],[16,6],[14,9],[12,8],[12,15],[4,15],[4,8],[2,9]],ink);
      r(5,3,6,11,shirt.color);r(3,5,10,3,shirt.color);r(6,2,4,2,ink);
      e(8,9,3,3,paper);e(8,9,2,2,rose);r(5,9,7,1,navy);
    }else{
      const types=[[/^Apples$/,'apple'],[/milk|tea\b|smoothie/i,'glass'],[/cookie/i,'cookie'],
        [/bread|pretzel/i,'bread'],[/pancake/i,'pancakes'],[/burger|melt|sandwich/i,'sandwich'],
        [/cap\b|hat\b/i,'hat'],[/field guide|last bus|lighthouse/i,'book'],[/coffee/i,'mug'],
        [/ketchup/i,'jar'],[/noodles|bowl/i,'bowl'],[/carrots|greens/i,'basket'],[/duck/i,'duck']];
      const art=snack?.art||types.find(([re])=>re.test(name))?.[1]||'parcel';
      FarmPassingArt.item(FarmArt.brush(c.getContext('2d')),art,8,13);
    }
    return c;
  }
  // Render from the household's actual purchase list in both bags. Never
  // copy purchases into the yard save or into a visiting player's inventory.
  function purchases(refresh){
    const bag=state.farm?.pantry;
    if(!bag?.length||FarmLife.visiting)return document.createDocumentFragment();
    const snacks=[...Object.values(FarmLondon.snacks),...Object.values(window.FarmTeeter?.snacks||{}),...(window.FarmKeepsakes?.meals||[])],stacks=new Map();
    for(const item of bag.slice().reverse()){
      const food=snacks.find(s=>s.item===item||s.single===item);
      const name=food?.single||item;
      if(!stacks.has(name))stacks.set(name,{food,count:0});
      stacks.get(name).count+=food?.item===item?food.count||1:1;
    }
    const section=el('section','kit-purchases'),head=el('div','kit-purchase-title','Family bag');
    section.setAttribute('aria-label','Family bag');
    head.append(el('span','',bag.length+' / 100 slots'));section.append(head);
    for(const [name,{food,count}] of stacks){
      const shirt=FarmLondonMap.shirt(name);
      const verb=food?(food.drink?'Drink':'Eat'):shirt?(shirt.wearing?'Take off':'Wear'):'';
      const tile=el(verb?'button':'div','kit-bought');
      tile.dataset.purchase=name;
      tile.append(purchaseIcon(name,food,shirt),el('span','',name+' ×'+count));
      if(verb){
        tile.type='button';
        tile.append(el('span','kit-use',verb));
        tile.setAttribute('aria-label',verb+' '+name+' · '+count+' in bag');
        tile.onclick=()=>{
          if(!tile.isConnected||!modal.open)return;
          const focused=document.activeElement===tile;
          const scroll=[modal.scrollTop,modalContent.scrollTop,section.parentNode.scrollTop];
          if(!(food?FarmYard.snack(food):shirt.toggle()))return;
          refresh();
          const next=modal.querySelector('.kit-purchases');
          if(next){
            next.parentNode.scrollTop=scroll[2];
            if(focused)Array.from(next.querySelectorAll('button')).find(b=>b.dataset.purchase===name)?.focus({preventScroll:true});
          }
          modalContent.scrollTop=scroll[1];modal.scrollTop=scroll[0];
        };
      }
      section.append(tile);
    }
    return section;
  }
  function bag(panel){
    const q=FarmLife.get('yard',{})||{},grid=el('div','kit-inventory');
    const goods={wood:'Wood',stone:'Stone',grass:'Grass',fish:'Fish',turnip:'Turnip',sunflower:'Sunflower',bean:'Bean',can:'Water',
      carrot:'Carrot',wild:'Wildflowers',pumpkin:'Pumpkin',tomato:'Tomato'};
    const cafe={coffee:'Coffee',pastry:'Pastry'};
    for(const [key,name] of Object.entries({...goods,...cafe})){
      const count=key==='can'?q.water??5:q.stuff?.[key]||0;
      if(key in cafe&&!count)continue;
      const tile=el('div','kit-slot'),quantity=el('span','kit-qty',count);
      tile.dataset.item=key;
      if(key in cafe)tile.classList.add('kit-snack');
      if(!count)tile.classList.add('kit-empty');
      const label=el('span','kit-name',name);
      if(key==='sunflower')label.replaceChildren('Sun',el('wbr'),'flower');
      if(key==='wild')label.replaceChildren('Wild',el('wbr'),'flowers');
      if(key==='pumpkin')label.replaceChildren('Pump',el('wbr'),'kin');
      tile.append(icon(key),label,quantity);
      grid.append(tile);
    }
    panel.append(purchases(()=>{panel.replaceChildren();bag(panel);}),el('h3','kit-count','Yard supplies'),grid);
    const ring=FarmIV.keys();
    if(ring.length){
      const key=el('p','kit-key');key.append(icon('key'),el('span','',ring.join(' · ')));panel.append(key);
    }
    if(!FarmLife.visiting){
      const actions=el('div','kit-actions');
      actions.append(action('Backpack',()=>FarmYard.pack(),'pack','bag'),action('Collection',()=>FarmKeepsakes.cabinet(),'collection','journal'),action(words('Save or open','Save / load'),()=>FarmSave.menu(),'save','journal'));panel.append(actions);
    }
  }
  function journal(panel){
    const book=FarmLife.get('journal',[]);
    const earlier=(Array.isArray(book)?book:[]).filter(q=>q&&typeof q.caption==='string');
    const people=FarmReconnections.entries();
    let page=0,archive=false;
    function remember(){
      const state=[page,archive];
      panel.remember(()=>{[page,archive]=state;render();});
    }
    function render(){
      panel.replaceChildren();panel.scrollTop=0;
      const entries=archive?earlier:people;
      const count=entries.length,pages=Math.max(1,Math.ceil(count/3));
      const nav=el('div','kit-memories');
      nav.append(el('h3','kit-count',archive?'Places & stories':'People'));
      if(earlier.length)nav.append(action(archive?'People':'Places & stories',()=>{remember();archive=!archive;page=0;render();},'switch-journal'));
      panel.append(nav);
      if(!count){
        const empty=el('div','kit-blank');
        empty.append(icon('family'),el('p','','Who will you run into?'),
          el('p','kit-note','Talk to someone in Contacts. You’ll see who was playing and who you met in a memory.'));
        panel.append(empty);return;
      }
      const list=el('ol','kit-entries');
      for(const entry of entries.slice(page*3,page*3+3)){
        const row=el('li','kit-entry'),copy=el('div');
        if(!archive){
          row.dataset.encounter=entry.kind;
          copy.append(el('span','kit-kind',entry.tag));
        }
        copy.append(el('p','',entry.caption),el('small','',[entry.day,archive?'':entry.place].filter(Boolean).join(' · ')));
        row.append(icon(archive?'star':entry.kind==='player'?'family':entry.kind==='past'?'journal':'calendar'),copy);list.append(row);
      }
      panel.append(list);
      if(pages<=1)return;
      const foot=el('div','kit-pages');
      function more(delta){
        const btn=button('kit-action',()=>{
          remember();page+=delta;render();
          panel.querySelector('[data-page="'+delta+'"]:enabled')?.focus({preventScroll:true});
        },delta<0?'Newer':'Older');
        btn.dataset.page=delta;
        btn.disabled=page+delta<0||page+delta>=pages;
        return btn;
      }
      foot.append(more(-1),el('span','',(page+1)+' / '+pages),more(1));panel.append(foot);
    }
    render();
  }
  function degrees(panel,t){
    const have=awards(t),visits=read().visits||{},owner=FarmLife.role==='jason'&&!FarmLife.visiting;
    const stamps=schools.filter(s=>Number.isInteger(visits[s.id]));
    panel.append(el('h3','kit-count',owner?have.length+' of 3 degrees':stamps.length+' of 3 campus stamps'));
    for(const school of schools){
      const earned=have.includes(school.id),visited=stamps.includes(school);
      const row=el('article','kit-award'),copy=el('div');
      row.dataset.campus=school.id;row.dataset.earned=earned;
      const title=el('strong','',owner?school.award:school.place);
      copy.append(title,el('p','',school.where),el('small','',owner?(earned?'Earned · ':'From ')+school.date:visited?'Visited':'No stamp yet'));
      if(visited)copy.append(el('small','kit-visit','First visit · '+label(visits[school.id])));
      row.append(icon(owner?'degree':'stamp',school.color),copy);
      if(owner?!earned:!visited)row.classList.add('kit-locked');
      panel.append(row);
    }
  }
  function open(first='settings'){
    const t=FarmDay.time(),title=el('span','kit-heading');
    title.append(el('span','','Settings'),el('small','',label(day(t))));
    showModal('Settings','farm-kit','<div class="kit-case"><div class="kit-tabs" role="tablist" aria-label="Game menu"></div>'+
      '<div id="kit-panel" role="tabpanel"></div></div>',()=>{});
    modal.querySelector('#modal-title').replaceChildren(title);
    const strip=modal.querySelector('.kit-tabs'),panel=modal.querySelector('#kit-panel');
    const pages={settings,family,bag,journal,degrees,audio,system};
    const remember=panel.remember=FarmNavigation.trail(panel);
    function select(key,focus=false,returning=false){
      const prior=panel.dataset.page,top=panel.scrollTop;
      if(!returning&&prior&&key!==prior)remember(()=>{select(prior,true,true);panel.scrollTop=top;});
      for(const tab of strip.children){
        const on=tab.dataset.kitTab===key;
        tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;
        if(on&&focus)tab.focus({preventScroll:true});
      }
      title.firstChild.textContent=document.getElementById('kit-tab-'+key).textContent;
      panel.setAttribute('aria-labelledby','kit-tab-'+key);panel.dataset.page=key;
      panel.replaceChildren();pages[key](panel,t);
      modal.scrollTop=0;modalContent.scrollTop=0;panel.scrollTop=0;
    }
    for(const [key,name] of Object.entries(tabs)){
      const tab=button('kit-tab',()=>select(key,true));tab.id='kit-tab-'+key;tab.dataset.kitTab=key;
      tab.setAttribute('role','tab');tab.setAttribute('aria-controls','kit-panel');
      const stamps=key==='degrees'&&(FarmLife.role!=='jason'||FarmLife.visiting);
      tab.title=stamps?'Stamps':name;tab.setAttribute('aria-label',tab.title);
      tab.append(icon(stamps?'stamp':key),el('span','',stamps?'Stamps':name));strip.append(tab);
    }
    const menu=strip.parentElement,keys=Object.keys(tabs);
    function cycle(delta){
      const i=keys.indexOf(strip.querySelector('[aria-selected=true]').dataset.kitTab);
      select(keys[(keys.length+i+delta)%keys.length],true);
    }
    function move(dir){
      const tab=strip.querySelector('[aria-selected=true]'),active=document.activeElement;
      const enabled=[...panel.querySelectorAll('button:enabled,#kit-grug')].filter(b=>b.offsetWidth);
      const vertical=matchMedia('(min-width:550px) and (max-height:520px)').matches;
      if(!enabled.includes(active)){
        if(!enabled.length&&(dir==='up'||dir==='down')){panel.scrollBy(0,(dir==='up'?-1:1)*panel.clientHeight*.8);return;}
        if(dir===(vertical?'right':'down')){
          if(enabled.length)enabled[0].focus();
          else panel.scrollBy(0,panel.clientHeight*.8);
        }else if(dir==='up'&&panel.scrollTop>0)panel.scrollBy(0,-panel.clientHeight*.8);
        else cycle(dir==='left'||dir==='up'?-1:1);
        return;
      }
      const rect=active.getBoundingClientRect(),dx=Number(dir==='right')-Number(dir==='left'),dy=Number(dir==='down')-Number(dir==='up');
      let pick,best=Infinity;
      for(const b of enabled){
        const box=b.getBoundingClientRect(),x=box.left-rect.left+(box.width-rect.width)/2,y=box.top-rect.top+(box.height-rect.height)/2;
        const along=x*dx+y*dy,across=Math.abs(y*dx-x*dy);
        if(along<3||dx&&Math.abs(y)>rect.height/2)continue;
        const cost=along+across*.7;
        if(cost<best){pick=b;best=cost;}
      }
      if(pick){pick.focus({preventScroll:true});pick.scrollIntoView({block:'nearest'});}
      else if(dir==='up'||dir==='left')tab.focus();
    }
    menu.onkeydown=e=>{
      if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==='Home'||e.key==='End')select(e.key==='Home'?keys[0]:keys.at(-1),true);
      else if(e.key==='['||e.key===']')cycle(e.key==='['?-1:1);
      else if(e.key.startsWith('Arrow'))move(e.key.slice(5).toLowerCase());
      else return;
      e.preventDefault();e.stopPropagation();
    };
    menu.pad=(hit,a,b)=>{
      if(hit(b))handleBack();
      else if(hit(9))closeModal();
      else if(hit(4)||hit(6))cycle(-1);
      else if(hit(5)||hit(7))cycle(1);
      else if(hit(a)){
        if(panel.contains(document.activeElement))document.activeElement.click();
        else move(matchMedia('(min-width:550px) and (max-height:520px)').matches?'right':'down');
      }else for(const [i,key] of ['up','down','left','right'].entries())if(hit(i+12))move(key);
      return true;
    };
    let lastMode=FarmGrug.enabled();
    panel.closest('form').addEventListener('farm-resume',()=>{
      if(lastMode===FarmGrug.enabled()){
        for(const row of panel.querySelectorAll('.kit-row,[data-kit-action="install-update"]'))row.refresh?.();
        return;
      }
      lastMode=FarmGrug.enabled();
      const key=panel.dataset.page;
      if(['settings','family','system','audio'].includes(key))select(key,false,true);
    });
    select(Object.hasOwn(tabs,first)?first:'settings',true);
  }
  const pad=(hit,a,b)=>modal.querySelector('.kit-case')?.pad?.(hit,a,b);
  return {open,option,record,awards,pad,icon,purchases,beltRows,toggleBelt,controlRows,handRow,yearRow,musicRow,updateWifiRow};
})();
