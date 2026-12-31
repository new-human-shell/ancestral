/* A civil-date journal. Only the caller knows where a given book lives.
   Never infer anything about the game from the device's real-life dates. */
'use strict';
window.FarmCycles=(()=>{
  const flows=['Not logged','Spotting','Light','Medium','Heavy'];
  const symptoms=['Cramps','Headache','Bloating','Fatigue','Tenderness','Backache','Nausea','Mood changes'];
  const windows=[7,30,90,183,365];
  const months='January February March April May June July August September October November December'.split(' ');
  const day=86400000,ms=d=>Date.parse(d+'T00:00:00Z'),iso=t=>new Date(t).toISOString().slice(0,10);
  const valid=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(ms(d))&&iso(ms(d))===d;
  const diff=(a,b)=>(ms(a)-ms(b))/day,plus=(d,n)=>iso(ms(d)+n*day);
  const label=d=>months[Number(d.slice(5,7))-1].slice(0,3)+' '+Number(d.slice(-2))+', '+d.slice(0,4);
  const span=(a,b)=>label(a)+' – '+label(b);
  const count=n=>n+' day'+(n===1?'':'s');
  const flow=entry=>Number.isInteger(entry?.period)&&flows[entry.period]?entry.period:0;
  const hasEntry=e=>!!(flow(e)||e?.notes||e?.symptoms?.length);
  function el(parent,tag,text,cls){
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text!=null)node.textContent=text;
    parent.append(node);return node;
  }
  const line=(p,text,cls)=>el(p,'div',text,cls),hint=(p,text)=>el(p,'small',text);
  const row=p=>line(p,'','yh-row');
  function button(p,key,text,act,pressed){
    const b=el(p,'button',text);b.type='button';b.dataset.cycle=key;b.onclick=act;
    if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));
    return b;
  }
  function field(p,name,title,type,value){
    const input=el(el(p,'label',title,'yh-field'),'input');
    input.name=name;input.type=type;input.value=value;input.autocomplete='off';
    return input;
  }
  function badge(p){
    const c=el(p,'canvas');c.width=c.height=18;c.setAttribute('aria-hidden','true');
    const ctx=c.getContext('2d');
    const rect=(x,y,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);};
    rect(1,3,16,15,'#13192b');rect(2,2,14,14,'#ffdca6');rect(2,2,14,4,'#f07792');
    for(const x of [4,12]){rect(x,0,2,4,'#86afbc');rect(x,0,1,3,'#c4f4ed');}
    [5,10].forEach(x=>rect(x,7,3,1,'#ae3e63'));
    [10,10,8,6,4,2].forEach((w,i)=>rect(9-w/2,8+i,w,1,'#ae3e63'));
    rect(5,8,2,1,'#ff9fbb');
  }
  function withoutLog(entry){
    const rest={...entry};delete rest.period;delete rest.symptoms;delete rest.notes;
    return rest;
  }
  // Count adjacent dates with logged flow. Spotting is a separate observation.
  function runs(dates,days){
    const periods=[];
    for(const d of dates)if(flow(days[d])>1){
      const prev=periods.at(-1);
      if(prev&&diff(d,prev.end)===1){prev.end=d;prev.length++;}
      else periods.push({start:d,end:d,length:1});
    }
    return periods;
  }
  function open({root,real,date,owner,read,write,story}){
    const pane=el(root,'section',null,'cy-book');
    let view='calendar',month=date.slice(0,8)+'01',length=30,compare=30,end=date;
    let book,days,dates,periods,logged,cycleLength,periodLength,expected,showEstimate;
    const tabsSeen=[];
    let editing=false;
    FarmNavigation.onBack(()=>{
      if(editing){refresh();return true;}
      if(!tabsSeen.length)return false;
      view=tabsSeen.pop();refresh();return true;
    },pane);
    function fail(message){
      pane.querySelector('.yh-error')?.remove();
      const msg=line(pane,message,'yh-error');msg.setAttribute('role','alert');
      msg.scrollIntoView({block:'nearest'});
    }
    function save(next){
      let saved=false;
      try{saved=write(next);}catch{}
      if(saved)refresh();
      else fail('Could not save. Your changes are still here. Check device storage and try again.');
    }
    function clear(){
      pane.replaceChildren();
      const dialog=pane.closest('dialog');if(dialog)dialog.scrollTop=0;
    }
    function refresh(){
      editing=false;clear();
      try{book=read()||{};}
      catch{return fail('Could not open this journal. Reopen Health to try again.');}
      days=book.days||{};
      if(Array.isArray(days)||typeof days!=='object')return fail('Could not open these dates. No changes were made.');
      // Retain later entries, but do not reveal them when the game clock rewinds.
      dates=Object.keys(days).filter(d=>valid(d)&&d<=date&&hasEntry(days[d])).sort();
      logged=dates.filter(d=>flow(days[d]));periods=runs(dates,days);
      cycleLength=Number.isInteger(book.cycleLength)&&book.cycleLength>0&&book.cycleLength<=365?book.cycleLength:28;
      periodLength=Number.isInteger(book.periodLength)&&book.periodLength>0&&book.periodLength<=cycleLength?book.periodLength:Math.min(5,cycleLength);
      const last=periods.at(-1)?.start||'';
      expected=last?plus(last,cycleLength):'';
      const late=expected?Math.max(0,diff(date,expected)):0;
      const head=line(pane,'','cy-head');badge(head);
      const info=line(head,'');
      line(info,'Period · '+owner,'yh-title');hint(info,label(date));
      button(head,'log',hasEntry(days[date])?'Edit today':'Log today',()=>edit(date));
      const summary=line(pane,'','cy-summary');
      const paused=!real&&story&&story({root:line(pane,'','cy-story'),today:date,late,expected,last,cycleLength,refresh});
      showEstimate=!paused&&book.estimates!==false;
      if(last&&!paused){
        line(summary,'Cycle day '+(1+diff(date,last))+' · Started '+label(last));
        if(showEstimate){
          hint(summary,'Estimated start '+label(expected)+' · '+(late?count(late)+' past estimate':
            expected===date?'Today':'In '+count(diff(expected,date))));
        }
      }else if(!last&&!paused)hint(summary,'Tap a date to log flow, symptoms or a note.');
      const tabs=row(pane);
      for(const [key,title] of Object.entries({calendar:'Calendar',trends:'Trends',history:'History'}))
        button(tabs,key,title,()=>{if(view!==key){tabsSeen.push(view);if(tabsSeen.length>64)tabsSeen.shift();view=key;refresh();}},key===view);
      if(view==='calendar')calendar();
      if(view==='history')history(dates);
      if(view==='trends')trends();
      button(pane,'settings','Lengths & estimates',settings);
      if(real)hint(pane,'Saved only on this device.'+(showEstimate&&expected?' Estimates are approximate. Don’t use them for birth control.':''));
    }
    function calendar(){
      const title=line(pane,'','cy-month'),m=Number(month.slice(5,7))-1;
      const shift=n=>{const d=new Date(ms(month));d.setUTCMonth(m+n);return iso(d);};
      const change=n=>{month=shift(n);refresh();};
      button(title,'previous','‹',()=>change(-1)).setAttribute('aria-label','Previous month');
      const back=button(title,'today',months[m]+' '+month.slice(0,4),()=>{month=date.slice(0,8)+'01';refresh();});
      back.setAttribute('aria-label',back.textContent+' · Return to today');
      button(title,'next','›',()=>change(1)).setAttribute('aria-label','Next month');
      const grid=line(pane,'','cy-grid'),first=plus(month,-((new Date(ms(month)).getUTCDay()+6)%7));
      for(const wd of ['M','T','W','T','F','S','S'])hint(grid,wd);
      const cells=Math.ceil(diff(shift(1),first)/7)*7;
      for(let i=0;i<cells;i++){
        const d=plus(first,i),entry=d<=date?days[d]:null;
        const b=button(grid,d,String(Number(d.slice(-2))),()=>edit(d));
        b.disabled=d>date;
        if(d===date)b.setAttribute('aria-current','date');
        if(d.slice(0,7)!==month.slice(0,7))b.classList.add('cy-out');
        const pred=showEstimate&&expected&&d>=expected&&diff(d,expected)<periodLength;
        if(flow(entry))b.dataset.mark='period';
        else if(pred)b.dataset.mark='estimate';
        if(entry?.notes||entry?.symptoms?.length)b.classList.add('cy-note');
        b.setAttribute('aria-label',[label(d),flow(entry)?flows[entry.period]:pred?'Estimate':'',b.classList.contains('cy-note')?'Journal':''].filter(Boolean).join(' · '));
      }
      const key=line(pane,'','cy-key');
      hint(key,'Flow').dataset.mark='period';
      if(showEstimate&&expected)hint(key,'Estimate').dataset.mark='estimate';
      hint(key,'Journal').className='cy-note';
      if(month.slice(0,7)!==date.slice(0,7))button(pane,'jump','Today',back.onclick);
    }
    function edit(d){
      editing=true;
      clear();
      const existing=days[d]||{},recorded=hasEntry(existing);
      const header=row(pane);
      button(header,'cancel','‹ Back',refresh);
      line(header,real?'Period · Real life':owner+' · Game','cy-owner');
      const when=field(pane,'day','Date','date',d);when.max=date;when.min='0001-01-01';
      line(pane,'Flow','yh-title');
      let chosen=flow(existing);
      const picker=line(pane,'','cy-flows');
      function choose(value){
        chosen=value;
        Array.from(picker.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===value)));
        repeat.parentElement.hidden=!chosen;
      }
      flows.forEach((name,i)=>button(picker,'flow-'+i,name,()=>choose(i)));
      const repeat=field(pane,'through','Repeat flow through (optional)','date','');
      repeat.max=date;repeat.min=d;when.onchange=()=>{repeat.min=when.value;};
      choose(chosen);
      line(pane,'Symptoms','yh-title');
      const tags=line(pane,'','cy-tags'),selected=new Set(existing.symptoms||[]);
      for(const name of symptoms)button(tags,'symptom-'+name.toLowerCase().replace(' ','-'),name,e=>{
        if(selected.has(name))selected.delete(name);else selected.add(name);
        e.currentTarget.setAttribute('aria-pressed',String(selected.has(name)));
      },selected.has(name));
      const notes=el(el(pane,'label','Notes','yh-field'),'textarea');
      notes.name='notes';notes.value=existing.notes||'';notes.rows=3;notes.autocomplete='off';notes.spellcheck=false;
      function store(remove){
        const start=remove?d:when.value,until=remove||!chosen||!repeat.value?start:repeat.value;
        if(!valid(start)||!valid(until)||start>date||start<when.min||until<start||until>date)
          return fail('Choose a date and an optional end date from then through today.');
        if(diff(until,start)>365)return fail('Log up to one year at a time.');
        if(start!==d&&hasEntry(days[start]))return fail('That day already has an entry. Open it in the calendar to edit it.');
        const next={...days};
        function put(key,item){if(Object.keys(item).length)next[key]=item;else delete next[key];}
        put(d,withoutLog(existing));
        if(!remove){
          const item={...next[start]};
          if(chosen)item.period=chosen;
          if(selected.size)item.symptoms=[...selected];
          if(notes.value.trim())item.notes=notes.value;
          if(!hasEntry(item)&&!recorded)return fail('Choose flow or a symptom, or write a note.');
          put(start,item);
          // A range fills blanks only. Keep any flow, symptoms and notes already logged.
          for(let i=1;i<=diff(until,start);i++){
            const key=plus(start,i);
            if(!flow(next[key]))put(key,{...next[key],period:chosen});
          }
        }
        month=start.slice(0,8)+'01';
        save({...book,days:next});
      }
      const actions=row(pane);
      button(actions,'save','Save',()=>store(false));
      if(recorded)button(actions,'delete','Delete day',e=>{
        e.currentTarget.disabled=true;
        line(pane,'Remove flow, symptoms and notes for '+label(d)+'?');
        const confirm=row(pane);
        button(confirm,'confirm','Remove',()=>store(true));
        button(confirm,'keep','Keep',()=>{confirm.previousElementSibling.remove();confirm.remove();actions.lastChild.disabled=false;});
        confirm.scrollIntoView({block:'nearest'});
      });
    }
    function settings(){
      editing=true;
      clear();
      line(pane,'Lengths & estimates','yh-title');
      hint(pane,'A period starts on the first of consecutive days marked Light, Medium or Heavy. Spotting stays in your log.');
      const cycle=field(pane,'cycleLength','Days between starts','number',cycleLength);
      const duration=field(pane,'periodLength','Days of flow','number',periodLength);
      for(const input of [cycle,duration]){input.min=1;input.max=365;input.inputMode='numeric';}
      let on=book.estimates!==false;
      const title=()=>on?'Estimates on':'Estimates off';
      button(pane,'estimates',title(),e=>{
        on=!on;e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.textContent=title();
      },on);
      hint(pane,'The estimate adds your cycle length to the latest start. Missing logs can shift it.');
      const actions=row(pane);
      button(actions,'save','Save',()=>{
        const n=cycle.valueAsNumber,m=duration.valueAsNumber;
        if(!Number.isInteger(n)||!Number.isInteger(m)||n<1||n>365||m<1||m>n)
          return fail('Enter whole days from 1 to 365. Flow cannot exceed cycle length.');
        save({...book,cycleLength:n,periodLength:m,estimates:on});
      });
      button(actions,'cancel','Cancel',refresh);
      if(dates.length)button(pane,'clear','Clear period journal',e=>{
        e.currentTarget.disabled=true;
        line(pane,'Permanently erase this '+(real?'device':'game')+' journal for '+owner+'?');
        const confirm=row(pane);
        button(confirm,'confirm','Erase',()=>{
          const next={...days};
          for(const d of dates){
            const rest=withoutLog(next[d]);
            if(Object.keys(rest).length)next[d]=rest;else delete next[d];
          }
          save({...book,days:next});
        });
        button(confirm,'keep','Keep',settings);
        confirm.scrollIntoView({block:'nearest'});
      });
    }
    function history(keys){
      if(!keys.length)return hint(pane,'No entries yet.');
      const list=line(pane,'','yh-list cy-list');
      for(const d of [...keys].reverse()){
        const item=days[d];
        const b=button(list,d,label(d)+(flow(item)?' · '+flows[item.period]:''),()=>edit(d));
        if(item.symptoms?.length)hint(b,item.symptoms.join(' · '));
        if(item.notes)hint(b,item.notes);
      }
    }
    function trends(){
      const start=plus(end,1-length),previous=plus(start,-compare);
      const range=(from,through)=>logged.filter(d=>d>=from&&d<=through);
      const current=range(start,end),prior=range(previous,plus(start,-1));
      const options=(key,active,change)=>{
        const bar=row(pane);bar.classList.add('cy-options');
        for(const n of windows)button(bar,key+n,n,()=>{change(n);refresh();},n===active);
      };
      line(pane,'Days to show','yh-title');
      options('days-',length,n=>length=n);
      const pager=line(pane,'','cy-month');
      button(pager,'earlier','‹',()=>{end=plus(start,-1);refresh();}).setAttribute('aria-label','Earlier dates');
      hint(pager,span(start,end));
      const next=button(pager,'later','›',()=>{end=[plus(end,length),date].sort()[0];refresh();});
      next.disabled=end===date;next.setAttribute('aria-label','Later dates');
      if(current.length){
        const last=current.at(-1);
        line(pane,'Last logged · '+flows[flow(days[last])]+' · '+label(last));
        const chart=el(pane,'canvas',null,'cy-chart');
        chart.width=Math.max(current.length*2,280);chart.height=64;
        const ctx=chart.getContext('2d'),step=chart.width/current.length;
        const scrub=el(pane,'input',null,'cy-scrub');
        scrub.type='range';scrub.min=0;scrub.max=current.length-1;scrub.value=current.length-1;
        scrub.setAttribute('aria-label','Browse logged days');
        const detail=button(pane,'detail','',()=>edit(current[+scrub.value]));
        function draw(){
          const focus=current[+scrub.value];
          detail.textContent=label(focus)+' · '+flows[flow(days[focus])]+' · Edit';
          scrub.setAttribute('aria-valuetext',detail.textContent);
          ctx.clearRect(0,0,chart.width,chart.height);
          current.forEach((d,i)=>{
            const h=flow(days[d])*15;
            ctx.fillStyle=d===focus?'#ffde8f':'#f195b1';
            ctx.fillRect(Math.floor(i*step),64-h,Math.max(1,Math.floor(step*.8)),h);
          });
        }
        const pick=e=>{
          const rect=chart.getBoundingClientRect();
          scrub.value=Math.floor((e.clientX-rect.left)*current.length/rect.width);
          draw();
        };
        chart.onpointerdown=e=>{chart.setPointerCapture(e.pointerId);pick(e);};
        chart.onpointermove=e=>{if(chart.hasPointerCapture(e.pointerId))pick(e);};
        scrub.oninput=draw;draw();
      }
      line(pane,'Compare with previous days','yh-title');
      options('prior-',compare,n=>compare=n);
      hint(pane,span(previous,plus(start,-1)));
      const stats=line(pane,'','cy-counts');
      ['Flow','This','Prior'].forEach(t=>hint(stats,t));
      for(const [i,name] of ['Logged',...flows.slice(1)].entries()){
        line(stats,name);
        for(const list of [current,prior])line(stats,String(i?list.filter(d=>flow(days[d])===i).length:list.length));
      }
      const starts=periods.filter(r=>r.start>=start&&r.start<=end);
      if(starts.length){
        line(pane,'Period starts','yh-title');
        for(const r of starts.slice().reverse()){
          const prev=periods[periods.indexOf(r)-1];
          hint(pane,label(r.start)+' · '+count(r.length)+' of flow'+(prev?' · '+count(diff(r.start,prev.start))+' since prior start':''));
        }
      }
      line(pane,'History','yh-title');
      history(current);
    }
    refresh();
  }
  return {open};
})();
