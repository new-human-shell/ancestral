/* A little notebook in each phone. The first page stays at memo.<role> so
   earlier saves, and a line jotted down at breakfast, keep working. */
'use strict';
window.FarmNotes=(()=>{
  const clean=s=>s.normalize('NFC').trim().replace(/\s+/gu,' ');
  const key=s=>clean(s).toLowerCase();
  const allowed=s=>!!s&&s.length<=120&&!/[\[\]|\r\n]/u.test(s);
  const pattern=/\[\[([^\[\]|\r\n]+)(?:\|[^\[\]\r\n]+)?\]\]/gu;
  function links(text){
    return [...text.matchAll(pattern)].filter(m=>allowed(clean(m[1])));
  }
  function button(label,action){
    const b=document.createElement('button');
    b.type='button';b.textContent=label;b.onclick=action;
    return b;
  }
  function open(id,desk,back){
    const get=FarmLife.get,cover='memo.'+id,shelf='notebook.'+id;
    const saved=get(shelf,{}),pages=[{title:'My note',text:get(cover,'')}];
    const byName=new Map([[key(pages[0].title),pages[0]]]);
    for(const v of Array.isArray(saved?.pages)?saved.pages:[]){
      if(typeof v?.title!=='string'||typeof v.text!=='string'||!allowed(clean(v.title))||byName.has(key(v.title)))continue;
      const page={title:clean(v.title),text:v.text};
      byName.set(key(page.title),page);pages.push(page);
    }
    const trail=[];
    let current=byName.get(typeof saved?.last==='string'?key(saved.last):'')||pages[0];
    function persist(){
      return FarmLife.merge({[cover]:pages[0].text,[shelf]:{last:current.title,pages:pages.slice(1)}});
    }
    // Keep note objects live so a return never undoes edits. Search is a
    // screen in its own right, including when it creates a brand new note.
    function previous(){
      const prior=trail.pop();
      if(!prior)return false;
      current=prior.page;persist();
      FarmNavigation.replace();
      if(prior.query!==undefined)index(prior);
      else edit(false,prior);
      return true;
    }
    function visit(title,from){
      title=clean(title);
      if(!allowed(title))return;
      let next=byName.get(key(title));
      const created=!next;
      if(created){
        next={title,text:''};
        byName.set(key(title),next);pages.push(next);
      }
      if(current===next&&from.query===undefined)return;
      trail.push(from);
      current=next;persist();
      FarmNavigation.replace();edit(created);
    }
    function index(prior){
      const root=FarmPage.show('Find or add a note',
        '<div class="note-book"><input type="search" aria-label="Find or create a note" placeholder="Search or type a new title" maxlength="120" autocomplete="off">'+
        '<div class="note-search"></div></div>',[['Back to '+current.title,previous,'note-back']],'notes');
      FarmNavigation.onBack(previous,root);
      const input=root.querySelector('input'),results=root.querySelector('.note-search');
      const choose=title=>visit(title,{page:current,query:input.value,top:results.scrollTop});
      const matches=()=>{
        const title=clean(input.value),q=key(title);
        results.replaceChildren();
        const list=pages.filter(v=>key(v.title).includes(q)||v.text.toLowerCase().includes(q));
        list.sort((a,b)=>Number(key(b.title).startsWith(q))-Number(key(a.title).startsWith(q)));
        if(allowed(title)&&!byName.has(q)){
          const add=button('+ New note · '+title,()=>choose(title));
          add.dataset.noteNew='';results.append(add);
        }
        for(const v of list)results.append(button(v.title,()=>choose(v.title)));
        if(!results.childElementCount)results.textContent='Use a title without brackets or a vertical bar.';
      };
      input.oninput=matches;
      input.onkeydown=e=>{
        if(e.isComposing)return;
        if(e.key==='Enter'){e.preventDefault();results.querySelector('button')?.click();}
        if(e.key==='Escape'){e.preventDefault();previous();}
      };
      input.value=prior?.query??'';
      matches();results.scrollTop=prior?.top??0;input.focus({preventScroll:true});
    }
    function edit(focus=false,prior){
      const body='<section class="note-book">'+
        '<div class="note-heading"><button type="button" data-note-prev aria-label="Previous note">‹</button>'+
        '<h3></h3><button type="button" data-note-index>Find or add</button></div>'+
        '<div class="note-sheet"><textarea class="connections-notes" aria-label="My note" placeholder="Write a note… It saves as you type." '+
        'aria-autocomplete="list" aria-controls="note-options"></textarea><div class="note-ink"></div></div>'+
        '<small class="note-help" hidden>Choose a note or type a title in the brackets.</small>'+
        '<div id="note-options" role="listbox" aria-label="Note titles" hidden></div>'+
        '<div class="note-tools"><button type="button" data-note-link>Link a note</button><small role="status"></small></div>'+
        '<div class="note-incoming"></div></section>';
      const root=FarmPage.show('Notes',body,[
        ['ChatGPT & GitHub',()=>FarmConnections.open('',field.value),'connections'],desk,trail.length?['‹ Back',()=>handleBack(),'back']:back
      ],'notes');
      const find=s=>root.querySelector(s),field=find('textarea'),ink=find('.note-ink'),status=find('.note-tools small');
      const list=find('#note-options'),help=find('.note-help'),prev=find('[data-note-prev]');
      find('h3').textContent=current.title;
      prev.hidden=!trail.length;
      const position=()=>({page:current,top:field.scrollTop,start:field.selectionStart,end:field.selectionEnd});
      if(trail.at(-1)?.query!==undefined)prev.setAttribute('aria-label','Back to note search');
      prev.onclick=()=>handleBack();
      FarmNavigation.onBack(()=>{
        if(list.hidden)return previous();
        dismiss();return true;
      },root);
      find('[data-note-index]').onclick=()=>{
        trail.push(position());FarmNavigation.replace();index();
      };
      field.value=current.text;
      field.maxLength=Math.max(2800,field.value.length);
      FarmConnections.addMic(field);
      find('.note-tools').prepend(find('.links-mic-row'));
      const incoming=pages.filter(v=>v!==current&&links(v.text).some(m=>key(m[1])===key(current.title)));
      if(incoming.length){
        const holder=find('.note-incoming');
        holder.textContent='Linked from';
        for(const v of incoming)holder.append(button(v.title,()=>visit(v.title,position())));
      }
      // A transparent copy only paints underlines and receives taps over the
      // linked words. The textarea owns selection, wrapping, IME and dictation.
      const sync=()=>{ink.scrollTop=field.scrollTop;ink.scrollLeft=field.scrollLeft;};
      function paint(){
        const s=field.value;
        ink.replaceChildren();
        let start=0;
        for(const m of links(s)){
          const title=clean(m[1]),known=byName.has(key(title));
          const a=document.createElement('a');
          a.setAttribute('role','link');a.tabIndex=0;a.textContent=m[0];
          a.dataset.noteTarget=title;
          a.title=(known?'Open ':'Create ')+title;
          if(!known)a.className='note-missing';
          a.onclick=()=>visit(title,position());
          a.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();a.click();}};
          ink.append(s.slice(start,m.index),a);
          start=m.index+m[0].length;
        }
        ink.append(s.slice(start)+'\u200b');sync();
      }
      field.onscroll=sync;
      function save(){
        current.text=field.value;
        status.textContent=persist()?'Saved':'Not saved';
        paint();
      }
      let pick=0,entries=[],from=0,to=0;
      function dismiss(){
        list.hidden=help.hidden=true;list.replaceChildren();entries=[];
        field.removeAttribute('aria-activedescendant');
      }
      function select(i){
        pick=(i+entries.length)%entries.length;
        [...list.children].forEach((el,n)=>el.setAttribute('aria-selected',String(n===pick)));
        const active=list.children[pick];
        field.setAttribute('aria-activedescendant',active.id);
        if(active.offsetTop<list.scrollTop)list.scrollTop=active.offsetTop;
        else if(active.offsetTop+active.offsetHeight>list.scrollTop+list.clientHeight)
          list.scrollTop=active.offsetTop+active.offsetHeight-list.clientHeight;
      }
      function replace(text,start,end,caret){
        if(field.value.length-(end-start)+text.length>field.maxLength){
          status.textContent='Page full';return;
        }
        field.focus({preventScroll:true});
        field.setRangeText(text,start,end,'end');
        if(caret!=null)field.setSelectionRange(caret,caret);
        dismiss();save();
      }
      const choose=i=>replace('[['+entries[i]+']]',from,to);
      function suggest(){
        dismiss();
        const pos=field.selectionStart;
        if(pos!==field.selectionEnd)return;
        const m=/\[\[([^\[\]|\r\n]*)$/u.exec(field.value.slice(0,pos));
        if(!m)return;
        const title=clean(m[1]),q=key(title);
        from=m.index;
        const tail=/^[^\[\]|\r\n]*\]\]/u.exec(field.value.slice(pos));
        to=pos+(tail?.[0].length||0);
        const matches=pages.map(v=>v.title).filter(s=>key(s).includes(q));
        matches.sort((a,b)=>Number(key(b).startsWith(q))-Number(key(a).startsWith(q)));
        entries=matches;
        if(allowed(title)&&!byName.has(q))entries.push(title);
        if(!entries.length)return;
        entries.forEach((s,i)=>{
          const row=button(byName.has(key(s))?s:'Link to “'+s+'”',()=>choose(i));
          row.id='note-match-'+i;row.tabIndex=-1;row.setAttribute('role','option');
          row.onmousedown=e=>e.preventDefault();
          list.append(row);
        });
        list.hidden=false;select(0);
        help.hidden=!!q;
      }
      find('[data-note-link]').onclick=()=>{
        const a=field.selectionStart,b=field.selectionEnd;
        replace('[['+field.value.slice(a,b)+']]',a,b,a===b?a+2:null);
        if(a===b)suggest();
      };
      field.onbeforeinput=e=>{
        if(e.isComposing||e.inputType!=='insertText'||e.data!==']')return;
        const n=field.selectionStart;
        if(n===field.selectionEnd&&field.value[n]===']'&&e.cancelable){
          e.preventDefault();field.setSelectionRange(n+1,n+1);dismiss();
        }
      };
      field.oninput=e=>{
        if(e.isComposing)return;
        const n=field.selectionStart;
        if(e.data==='['&&field.value.slice(Math.max(0,n-2),n)==='[['&&
          field.value.slice(n,n+2)!==']]'&&field.value.length+2<=field.maxLength){
          field.setRangeText(']]',n,n,'start');
        }
        save();suggest();
      };
      field.oncompositionend=()=>{save();suggest();};
      field.onclick=suggest;
      field.onkeydown=e=>{
        if(e.isComposing||list.hidden)return;
        if(['ArrowUp','ArrowDown','Enter','Escape','Tab'].includes(e.key)){
          e.preventDefault();e.stopPropagation();
          if(e.key==='Escape')dismiss();
          else if(e.key==='ArrowDown'||e.key==='ArrowUp')select(pick+(e.key==='ArrowDown'?1:-1));
          else choose(pick);
        }else if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key))dismiss();
      };
      paint();
      if(prior){
        field.setSelectionRange(prior.start,prior.end);
        field.scrollTop=prior.top;sync();
      }
      if(focus)field.focus();
    }
    edit();
  }
  return {open};
})();
