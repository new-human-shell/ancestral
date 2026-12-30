/* Live search on a personal phone. A result may open its source in place.
   Neither the query nor the return route outlives the phone session. */
'use strict';
window.FarmGrep=(()=>{
  function open(){
    const mount=()=>FarmPage.show('grep','',[],'grep');
    const root=mount(),app=document.createElement('div');
    app.className='grep-app';
    app.innerHTML=
      '<div class="grep-tools"><input type="search" aria-label="Search @world" placeholder="Search @world" '+
        'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search">'+
        '<button type="button" aria-label="Match case" aria-pressed="false" title="Match case">Aa</button></div>'+
      '<div class="grep-meta"><button type="button" aria-expanded="false" aria-label="Filter by path">@world</button>'+
        '<output aria-live="polite"></output></div>'+
      '<input class="grep-scope" type="search" aria-label="World path" placeholder="/us/nc/ilm" '+
        'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" hidden>'+
      '<div class="grep-results" aria-label="Results" role="region" tabindex="0"></div>';
    root.prepend(app);
    const [field,scope]=app.querySelectorAll('input'),[match,filter]=app.querySelectorAll('button');
    const count=app.querySelector('output'),list=app.lastElementChild;
    let exact=false;
    function inspect(hit,row){
      const top=list.scrollTop,back=modal.querySelector('.pocket-return');
      hit.open(()=>{
        if(back&&!back.samePlayer())return;
        mount().prepend(app);
        if(back)modal.querySelector('.dialog-head').prepend(back);
        list.scrollTop=top;row.focus({preventScroll:true});
      },hit);
    }
    function render(){
      const query=field.value.trim(),path=scope.hidden?'/':scope.value;
      const hits=FarmWorldText.search(query,{ignoreCase:!exact,path});
      const rows=document.createDocumentFragment();
      let row,current,files=0;
      for(const hit of hits){
        if(current!==hit.path){
          current=hit.path;files++;
          const item=document.createElement(hit.open?'button':'div');
          if(hit.open){
            item.type='button';item.onclick=()=>inspect(hit,item);
          }
          item.className='grep-file';
          const label=document.createElement('code');
          label.textContent=hit.path;
          item.append(label);rows.append(item);row=item;
        }
        const line=document.createElement('span'),number=document.createElement('i');
        number.textContent=hit.number;
        line.append(number);
        if(query){
          const mark=document.createElement('mark');
          mark.textContent=hit.line.slice(hit.offset,hit.offset+query.length);
          line.append(hit.line.slice(0,hit.offset),mark,hit.line.slice(hit.offset+query.length));
        }else line.append(hit.line);
        row.append(line);
      }
      count.textContent=hits.length+' line'+(hits.length===1?'':'s')+' · '+files+' file'+(files===1?'':'s');
      if(!files){
        const empty=document.createElement('div');
        empty.className='grep-empty';
        empty.textContent=path&&path!=='/'?'No matches here. Tap @world to search everywhere.':
          exact?'No matches. Tap Aa to ignore case.':'No matches in @world.';
        rows.append(empty);
      }
      list.replaceChildren(rows);list.scrollTop=0;
    }
    for(const input of [field,scope]){
      input.oninput=render;
      input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();input.blur();}};
    }
    match.onclick=()=>{exact=!exact;match.setAttribute('aria-pressed',String(exact));render();};
    filter.onclick=()=>{
      scope.hidden=!scope.hidden;filter.setAttribute('aria-expanded',String(!scope.hidden));
      if(!scope.hidden)scope.focus();
      render();
    };
    render();
  }
  return {open};
})();
