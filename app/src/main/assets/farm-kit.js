/* The little wooden case. The same farm book carries its preferences, the
   campus stamps, the yard and the journal from one device to the next. */
'use strict';
window.FarmKit=(()=>{
  const tabs={settings:'Settings',bag:'Bag',journal:'Journal',degrees:'Degrees'};
  const choices={text:['quick','slow','instant'],belt:['auto','small','full']};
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
  function option(key){
    const opts=choices[key],value=read()[key];
    return opts?.includes(value)?value:opts?.[0];
  }
  // A visit is a separate keepsake. Going back to freshman year rewinds
  // degree eligibility, but does not erase a stamp from another visit.
  function record(area,t){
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
      box(5,11,14,10,cream,dark,gold);f([[1,12],[11,2],[22,12]],ink);f([[4,11],[11,4],[19,11]],rose);
      box(8,12,6,9,pine,dark,teal);r(12,16,1,1,gold);r(15,13,3,3,blue);r(16,5,3,4,oak);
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
  function settings(panel){
    const descriptions={
      text:{slow:'Take your time with each line.',quick:'A brisk pace for conversations.',instant:'Show the whole line at once.'},
      belt:{auto:'The belt changes as you travel.',small:'Keep the short belt on screen.',full:'Keep all your tools in view.'}
    };
    function switcher(k,title,image,buttons){
      const row=el('section','kit-row'),head=el('h3','',title),group=el('div','kit-switch'),hint=el('p','kit-note');
      head.prepend(icon(image));head.id='kit-'+k;
      group.setAttribute('role','group');group.setAttribute('aria-labelledby',head.id);
      const refresh=()=>{
        const selected=option(k);
        for(const btn of group.children)btn.setAttribute('aria-pressed',String(btn.dataset.value===selected));
        hint.textContent=descriptions[k][selected];
      };
      for(const value of buttons){
        const btn=button('',()=>{
          if(option(k)===value||!write({[k]:value}))return;
          refresh();
          if(k==='belt')FarmYard.preference();
        },value[0].toUpperCase()+value.slice(1));
        btn.dataset.option=k;btn.dataset.value=value;group.append(btn);
      }
      refresh();row.append(head,group,hint);panel.append(row);
    }
    if(!FarmLife.visiting){
      const who=['jason','ramya','mei','luna'].includes(FarmLife.role)?FarmLife.names[FarmLife.role]+' · Family / player':'Jason or Ramya';
      const pick=action(who,()=>FarmKin.menu(),'player','family');pick.id='kit-player';panel.append(pick);
    }
    const light=action('Play together',()=>FarmTogether.menu(),'together','key');
    light.classList.add('porch-open');light.id='kit-together';panel.append(light);
    switcher('text','Dialogue speed','speech',['slow','quick','instant']);
    switcher('belt','Tool belt','belt',choices.belt);
    const edit=action('Profile & family',()=>{closeModal();FarmGame.editFamily();},'family','family');
    edit.id='kit-family';
    const row=el('div','kit-actions kit-personal');
    row.append(FarmIcons.button(panel),edit);panel.append(row);
  }
  function bag(panel){
    const q=FarmLife.get('yard',{})||{},grid=el('div','kit-inventory');
    const goods={wood:'Wood',stone:'Stone',grass:'Grass',fish:'Fish',turnip:'Turnip',sunflower:'Sunflower',bean:'Bean',can:'Water'};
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
      tile.append(icon(key),label,quantity);
      grid.append(tile);
    }
    panel.append(el('h3','kit-count','Yard supplies'),grid);
    const ring=FarmIV.keys();
    if(ring.length){
      const key=el('p','kit-key');key.append(icon('key'),el('span','',ring.join(' · ')));panel.append(key);
    }
    if(!FarmLife.visiting){
      const actions=el('div','kit-actions');
      actions.append(action('Backpack',()=>FarmYard.pack(),'pack','bag'),action('Save / load',()=>FarmSave.menu(),'save','journal'));panel.append(actions);
    }
  }
  function journal(panel){
    const book=FarmLife.get('journal',[]);
    const entries=(Array.isArray(book)?book:[]).filter(q=>q&&typeof q.caption==='string');
    let page=0;
    function render(){
      panel.replaceChildren();
      const count=entries.length,pages=Math.max(1,Math.ceil(count/3));
      panel.append(el('h3','kit-count',count===1?'One discovery':count+' discoveries'));
      if(!count){
        const empty=el('div','kit-blank');
        empty.append(icon('star'),el('p','','The first page is still blank.'),
          el('p','kit-note','Try following the stones to the center of the labyrinth above Del Playa.'));
        panel.append(empty);return;
      }
      const list=el('ol','kit-entries');
      for(const entry of entries.slice(page*3,page*3+3)){
        const row=el('li','kit-entry'),copy=el('div');
        copy.append(el('small','',entry.day||''),el('p','',entry.caption));
        row.append(icon('star'),copy);list.append(row);
      }
      panel.append(list);
      if(pages<=1)return;
      const foot=el('div','kit-pages');
      function more(delta){
        const btn=button('kit-action',()=>{
          page+=delta;render();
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
    title.append(el('span','','Field notes'),el('small','',label(day(t))));
    showModal('Field notes','farm-kit','<div class="kit-case"><div class="kit-tabs" role="tablist" aria-label="Field notes"></div>'+
      '<div id="kit-panel" role="tabpanel"></div></div>',()=>{});
    modal.querySelector('#modal-title').replaceChildren(title);
    const strip=modal.querySelector('.kit-tabs'),panel=modal.querySelector('#kit-panel');
    const pages={settings,bag,journal,degrees};
    function select(key,focus=false){
      for(const tab of strip.children){
        const on=tab.dataset.kitTab===key;
        tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;
        if(on&&focus)tab.focus({preventScroll:true});
      }
      panel.setAttribute('aria-labelledby','kit-tab-'+key);panel.dataset.page=key;
      panel.replaceChildren();pages[key](panel,t);
      modal.scrollTop=0;modalContent.scrollTop=0;panel.scrollTop=0;
    }
    for(const [key,name] of Object.entries(tabs)){
      const tab=button('kit-tab',()=>select(key,true));tab.id='kit-tab-'+key;tab.dataset.kitTab=key;
      tab.setAttribute('role','tab');tab.setAttribute('aria-controls','kit-panel');
      const stamps=key==='degrees'&&(FarmLife.role!=='jason'||FarmLife.visiting);
      tab.append(icon(stamps?'stamp':key),el('span','',stamps?'Stamps':name));strip.append(tab);
    }
    strip.onkeydown=e=>{
      const keys=Object.keys(tabs),n=keys.indexOf(e.target.dataset.kitTab);
      const next={ArrowLeft:n-1,ArrowUp:n-1,ArrowRight:n+1,ArrowDown:n+1,Home:0,End:keys.length-1}[e.key];
      if(next===undefined)return;
      e.preventDefault();select(keys[(next+keys.length)%keys.length],true);
    };
    select(Object.hasOwn(tabs,first)?first:'settings',true);
  }
  return {open,option,record,awards};
})();
