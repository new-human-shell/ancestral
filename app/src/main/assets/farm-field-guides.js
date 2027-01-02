// Three local reading apps share a reader and use the same specimens as play.
'use strict';
window.FarmFieldGuides=(()=>{
  const titles={fish:'Fish',rocks:'Rocks',trees:'Trees'};
  const ids=Object.keys(titles);
  const examples={fish:'Bluegill, Thames…',trees:'Redwood, oak…',rocks:'Chalk, granite…'};
  const places={
    austin:'Austin & Pflugerville, TX',santabarbara:'Santa Barbara & Isla Vista, CA',
    pyongyang:'Pyongyang · 평양',bodega:'Bodega Bay, CA',
    'alumni-sonoma':'Sonoma State · Rohnert Park, CA','alumni-gw':'George Washington University · Washington, DC',
    'alumni-ilam':'Ilam · Christchurch, NZ','alumni-hopkins':'Johns Hopkins · Baltimore, MD',
    'alumni-miami':'University of Miami · Coral Gables, FL'
  };
  const waters={fresh:'Fresh water',tidal:'Tidal water',salt:'Salt water'};
  const clean=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const el=(tag,style,text)=>{
    const node=document.createElement(tag);
    if(style)node.className=style;
    if(text)node.textContent=text;
    return node;
  };
  function local(){
    const area=FarmGame.inspect().area||'outside';
    if(area.startsWith('alumni-'))return area;
    if(area.startsWith('bodega-'))return 'bodega';
    return FarmTowns.cityFor(area)||FarmTowns.key;
  }
  function groups(app,id){
    if(app==='fish')return Object.entries(waters).map(([key,label])=>
      [label,FarmFish.list(id,key).map(name=>({name}))]);
    const region=FarmField.all(id);
    if(app==='trees')return [[true,'Hardwood'],[false,'Softwood']].map(([kind,label])=>
      [label,region.trees.filter(t=>t.hardwood===kind)]);
    return [['Rock · game resistance',region.rocks]];
  }
  function references(list){
    if(!list?.length)return;
    const refs=el('details','field-refs');
    const native=window.AncestralNative&&AncestralNative.platform!=='web';
    refs.append(el('summary','','Sources · '+list.length));
    for(const [name,url] of list){
      const link=el('a','',name+(native?' · Copy link':' ↗'));
      link.href=url;link.target='_blank';link.rel='noopener noreferrer';
      // As in the Cloudflare reader, native WebViews keep their local page.
      if(native)link.onclick=async e=>{
        e.preventDefault();
        try{
          if(window.AncestralGPT?.copy)AncestralGPT.copy(link.href,false);
          else await navigator.clipboard.writeText(link.href);
          toast('Link copied');
        }catch{
          const input=el('textarea');input.value=link.href;input.readOnly=true;
          link.after(input);input.focus();input.select();input.onblur=()=>input.remove();
        }
      };
      refs.append(link);
    }
    return refs;
  }
  function icon(app){
    const canvas=el('canvas');
    canvas.width=canvas.height=36;canvas.setAttribute('aria-hidden','true');
    FarmDevices.appIcon(canvas,app);
    return canvas;
  }
  function open(){
    showModal('Nature','farm-guide','<div id="nature-guides"></div>',()=>{});
    modal.querySelector('#modal-title').prepend(icon('nature'));
    const grid=modal.querySelector('#nature-guides');
    for(const id of ids){
      const tile=el('button');
      tile.type='button';tile.dataset.app=id;
      tile.append(icon(id),titles[id]);
      tile.onclick=()=>{
        // Touch browsers may leave focus on the page instead of the button.
        tile.focus({preventScroll:true});
        openGuide(id);
      };
      grid.append(tile);
    }
  }
  function openGuide(app){
    const notes=FarmFieldReading[app],links=FarmFieldSources[app];
    const ids=Object.keys(notes).filter(id=>id!=='intro');
    const current=local(),home=ids.includes(current)?current:'austin';
    const labels={...Object.fromEntries(FarmTowns.all.map(t=>[t.id,t.place])),...places};
    ids.sort((a,b)=>labels[a].localeCompare(labels[b],'en'));
    const entries=ids.map(id=>{
      const rows=groups(app,id).filter(([,items])=>items.length);
      const terms=rows.flatMap(([label,items])=>[label,...items.map(t=>t.name)]);
      const index=clean([labels[id],...notes[id],...terms,...links[id].map(([name])=>name)].join(' '));
      return {id,rows,index};
    });
    showModal(titles[app],'farm-guide',
      '<div id="field-reader" data-guide="'+app+'">'+
        '<div class="field-nav"><select id="field-place" aria-label="Choose a place"></select>'+
        '<button type="button" id="field-find">Find</button><button type="button" id="field-why">Why?</button></div>'+
        '<div class="field-nav" hidden><input type="search" id="field-query" autocomplete="off" spellcheck="false" aria-label="Search all places">'+
        '<button type="button" id="field-done">Done</button></div>'+
        '<article class="field-scroll" tabindex="0"></article></div>',()=>{});
    const root=modal.querySelector('#editor'),by=name=>root.querySelector('#field-'+name);
    const page=root.querySelector('.field-scroll'),place=by('place'),query=by('query'),find=by('find'),why=by('why');
    const header=modal.querySelector('.dialog-head'),title=header.querySelector('h2');
    const toggle=el('label','field-mode');
    toggle.innerHTML='<input type="checkbox" id="field-grug"> Grug';
    const grug=toggle.firstElementChild;
    title.after(toggle);
    title.prepend(icon(app));
    const short={...Object.fromEntries(FarmTowns.all.map(t=>[t.id,t.name])),pyongyang:'Pyongyang',
      'alumni-gw':'Washington, DC','alumni-miami':'Coral Gables','alumni-hopkins':'Baltimore'};
    const {townFinds={},finds={}}=FarmLife.get('yard',{});
    // Earlier fish records included the town, but earlier wood and rock
    // records have no location. Never award one of those to every town.
    const found=(id,name)=>!!townFinds[id+'/'+app+'/'+name]||app==='fish'&&
      Object.keys(waters).some(k=>finds[(FarmTowns.all.find(c=>c.id===id)?.name||labels[id])+' · '+k+' · '+name]>0);
    for(const {id,rows} of entries){
      const species=[...new Set(rows.flatMap(([,items])=>items.map(i=>i.name)))];
      const tally=species.filter(name=>found(id,name)).length;
      place.add(new Option((short[id]||labels[id].split(' · ')[0])+' · '+tally+'/'+species.length,id));
    }
    place.value=home;query.placeholder=examples[app];
    const read=pair=>grug.checked?pair[1].split('|').join('\n\n'):pair[0];
    const prose=pair=>el('p','field-prose',read(pair));
    let view='local',savedTop=0,savedOpen=false;
    function specimens(rows){
      for(const [group,items] of rows){
        const caption=el('h3','field-group',group);
        if(app==='rocks')caption.textContent=grug.checked?'How hard is it to break?':'Rock · game resistance';
        page.append(caption);
        const list=el('ul','field-list');
        for(const item of items){
          const row=el('li','field-specimen',item.name);
          row.dataset.name=item.name;
          if(found(place.value,item.name)){
            row.dataset.found='true';
            row.append(el('b','field-found','✓ Found'));
          }
          if(item.color)row.style.setProperty('--swatch',item.color);
          if(item.mohs){
            const n=el('span','field-rank',String(item.mohs));
            n.setAttribute('aria-label','Resistance '+item.mohs+' of 7');
            n.style.setProperty('--amount',100*item.mohs/7+'%');row.append(n);
          }
          list.append(row);
        }
        page.append(list);
      }
    }
    function render(){
      page.replaceChildren();
      const search=view==='find',intro=view==='intro';
      place.parentElement.hidden=search;query.parentElement.hidden=!search;
      why.textContent=intro?'Done':'Why?';
      why.setAttribute('aria-expanded',String(intro));
      if(search){
        const keys=clean(query.value).split(' ');
        const matches=entries.filter(t=>keys.every(k=>t.index.includes(k)));
        page.append(el('h3','field-group',matches.length+' '+(matches.length===1?'place':'places')));
        if(!matches.length)page.append(prose(['No matches. Try a shorter search.','Nothing found.|Try a shorter word.']));
        for(const {id,rows} of matches){
          const b=el('button','field-match',labels[id]);b.type='button';b.dataset.place=id;
          const names=[...new Set(rows.flatMap(([,items])=>items.map(t=>t.name)))];
          const hits=names.filter(name=>keys.some(k=>k&&clean(name).includes(k)));
          b.append(el('small','',(hits.length?hits:names).join(' · ')));
          b.onclick=()=>{place.value=id;show('local');place.focus({preventScroll:true});};
          page.append(b);
        }
      }else if(intro){
        for(const [heading,normal,short] of notes.intro)
          page.append(el('h3','field-idea',heading),prose([normal,short]));
      }else{
        page.append(el('h3','field-idea',labels[place.value]),prose(notes[place.value]));
        specimens(entries.find(t=>t.id===place.value).rows);
      }
      const refs=!search&&references(links[intro?'intro':place.value]);
      if(refs)page.append(refs);
    }
    function show(next,restore=false){
      if(view==='local'&&next!=='local'){
        savedTop=page.scrollTop;savedOpen=!!page.querySelector('details')?.open;
      }
      view=next;render();
      if(restore&&savedOpen)page.querySelector('details').open=true;
      page.scrollTop=restore?savedTop:0;
      if(next==='find'){query.focus();query.select();}
    }
    function back(){
      if(view==='local')return false;
      const action=view==='find'?find:why;
      show('local',true);action.focus({preventScroll:true});return true;
    }
    place.onchange=()=>show('local');
    why.onclick=()=>view==='intro'?back():show('intro');
    find.onclick=()=>show('find');
    by('done').onclick=back;
    query.oninput=()=>{render();page.scrollTop=0;};
    FarmNavigation.onBack(back,root);
    FarmGrug.bind(grug,()=>{
      // Anchor on the same paragraph, list or source as the text reflows.
      const top=node=>node.getBoundingClientRect().top-page.getBoundingClientRect().top;
      const index=[...page.children].findIndex(n=>top(n)+n.offsetHeight>0);
      const offset=index>=0?top(page.children[index]):0;
      const expanded=page.querySelector('details')?.open;
      render();
      if(expanded)page.querySelector('details').open=true;
      if(index>=0)page.scrollTop+=top(page.children[index])-offset;
    });
    render();
  }
  return {open,ids};
})();
