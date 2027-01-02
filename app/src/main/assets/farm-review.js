/* Admin answers belong to the signed-in adult on this device, independent
   of the character, save slot or date. Only an explicit email shares them. */
'use strict';
window.FarmReview=(()=>{
  const {node,button}=FarmInbox;
  const allowed=()=>!!(window.FarmSixChurch?.admin()&&FarmFamilyKeys.authorized()&&
    ['jason','mei','ramya'].includes(FarmFamilyKeys.seat())&&!FarmTogether.playOnly()&&!FarmJoin.current()?.paused);
  const valid=(s,n)=>typeof s==='string'&&!!s.trim()&&s.length<=n&&!/[\u0000-\u001f]/.test(s);
  function validate(rows,existing){
    if(!Array.isArray(rows)||!rows.length||existing.length+rows.length>100)
      throw Error('Paste a list of questions. Up to 100 fit here in total.');
    const ids=new Set(existing.map(q=>q.id));
    return rows.map((row,i)=>{
      const {id,area,q,grug,why,options}=row||{};
      if(typeof id!=='string'||!/^[a-z0-9][a-z0-9-]{0,47}$/.test(id)||ids.has(id))
        throw Error('Question '+(i+1)+' needs a new ID. Use lowercase letters, numbers and dashes.');
      if(!valid(area,40)||!valid(q,180)||(grug!==undefined&&!valid(grug,180))||
        (why!==undefined&&!valid(why,180))||!Array.isArray(options)||options.length<2||options.length>5||
        !options.every(o=>valid(o,120))||new Set(options.map(o=>o.trim())).size!==options.length)
        throw Error('Check the area, question and 2 to 5 different choices for question '+(i+1)+'.');
      ids.add(id);
      return {id,area,q,grug,why,options};
    });
  }

  function open(){
    if(!allowed())return;
    const owner=FarmFamilyKeys.seat(),key='ancestral.admin-questions.v2.'+owner;
    const questions=FarmAdminQuestions.slice();
    let raw,data;
    try{
      raw=localStorage.getItem(key);
      data=raw?JSON.parse(raw):{answers:{},extra:[]};
      if(data.extra.length)questions.push(...validate(data.extra,questions));
      if(!data.answers||typeof data.answers!=='object')throw Error();
    }catch{return toast('Could not read your Admin answers. Your saved copy is untouched.');}

    // Leave the first round intact on this device. Only answered items appear
    // in history, and none of them count toward or enter the new email draft.
    const previous=[];
    let archiveError=false;
    try{
      const old=JSON.parse(localStorage.getItem('ancestral.admin-questions.v1.'+owner));
      if(old){
        const rows=FarmAdminPreviousQuestions.slice();
        if(old.extra?.length)rows.push(...validate(old.extra,rows));
        for(const row of rows){
          const a=old.answers[row.id];
          if(Number.isInteger(a?.choice)&&row.options[a.choice]!==undefined)
            previous.push({...row,answer:row.options[a.choice],note:a.note});
        }
      }
    }catch{archiveError=true;}

    const root=FarmPage.show('Admin','<div id="aq"></div>',[],'admin-questions');
    const box=root.querySelector('#aq'),form=root.closest('form');
    const bar=node(box,'div','aq-bar'),logo=node(bar,'img');
    logo.src='art/admin-rabbit.png';logo.alt='';
    const stats=node(bar,'div','aq-stats'),count=node(stats,'div');
    count.id='aq-count';count.setAttribute('aria-live','polite');
    const meter=node(node(stats,'div','aq-track'),'div');
    const email=button(bar,'Email',draft,'aq-gold');
    email.id='aq-email';email.setAttribute('aria-label','Email my answers');
    const content=node(box,'div','aq-content'),history=[];
    let index=next(-1),view='question',filter='All';
    const mode=node(box,'label','aq-mode'),toggle=node(mode,'input');
    toggle.id='aq-grug';toggle.type='checkbox';
    node(mode,'span','','Grug · Talk simple');
    const wording=q=>FarmGrug.words(q.grug||q.q,q.q);
    function reword(){
      if(!active())return;
      const title=content.querySelector('#aq-question');
      if(title)title.textContent=wording(questions[index]);
      for(const b of content.querySelectorAll('[data-aq-index]'))
        b.querySelector('.aq-prompt').textContent=wording(questions[b.dataset.aqIndex]);
    }

    function active(){
      if(!box.isConnected||!modal.open)return false;
      if(!allowed()||owner!==FarmFamilyKeys.seat()){closeModal();return false;}
      return true;
    }
    function save(){
      if(!active())return false;
      try{
        if(localStorage.getItem(key)!==raw){toast('Answers changed elsewhere. Open Admin again.');closeModal();return false;}
        const value=JSON.stringify(data);
        localStorage.setItem(key,value);
        raw=value;
        return true;
      }catch{
        toast('Out of space. This edit was not saved.');
        data=raw?JSON.parse(raw):{answers:{},extra:[]};
        return false;
      }
    }
    const totals=()=>{
      const n=questions.filter(done).length;
      return n+' answered · '+(questions.length-n)+' remaining';
    };
    function done(q){return q.options[data.answers[q.id]?.choice]!==undefined;}
    function next(start){
      for(let i=1;i<=questions.length;i++){
        const n=(start+i)%questions.length;
        if(!done(questions[n]))return n;
      }
      return -1;
    }
    function draft(){
      if(!active())return;
      const answered=questions.filter(done);
      if(!answered.length)return;
      const hits=answered.filter(q=>data.answers[q.id].choice===0).length;
      const subject='Ancestral Admin · '+totals();
      const lines=[subject,'Admin account: '+owner,'First choice predicted correctly on '+hits+' of '+answered.length+' questions.',
        'These are review decisions, including requests to keep things as they are. Notes belong to the person answering.'];
      questions.forEach(({id,area,q,grug,why,options},i)=>{
        const a=data.answers[id];
        if(!done(questions[i]))return;
        lines.push('',(i+1)+'. '+area+' ['+id+']',a.grug&&grug?grug:q);
        if(why)lines.push(why);
        lines.push('Answer '+(a.choice+1)+': '+options[a.choice],
          'Prediction (1): '+options[0]);
        if(a.note?.trim())lines.push('Note: '+a.note.trim());
      });
      FarmEmail.compose({subject,body:lines.join('\n')});
    }
    function page(name){
      view=name;
      mode.remove();
      content.replaceChildren();
      content.scrollTop=0;
      count.textContent=totals();
      const n=questions.filter(done).length;
      email.disabled=!n||name==='previous';
      meter.style.width=100*n/questions.length+'%';
    }
    function go(i){
      if(!active())return;
      if(i!==index&&index>=0)history.push(index);
      index=i;
      show();
    }
    function show(){
      page('question');
      const q=questions[index];
      const nav=node(content,'div','aq-row');
      const prev=button(nav,'Previous',()=>{index=history.pop();show();});
      prev.id='aq-prev';prev.disabled=!history.length;
      button(nav,'All questions',list).id='aq-list';
      if(!q){
        node(content,'h2','','All caught up.');
        node(content,'div','aq-hint','Your answers are saved on this phone. Email them to yourself or review them here.');
        button(content,'Email my answers',draft,'aq-gold').id='aq-finish';
        return;
      }
      const answer=data.answers[q.id]||{},answered=done(q);
      const section=node(content,'div','aq-area');
      node(section,'span','',String(index+1).padStart(2,'0')+' / '+questions.length);
      node(section,'strong','',q.area);
      section.append(mode);
      node(content,'h2','',wording(q)).id='aq-question';
      if(q.why)node(content,'div','aq-why',q.why);
      const choices=node(content,'div','aq-choices');
      q.options.forEach((option,i)=>{
        const b=button(choices,'',()=>{
          data.answers[q.id]={choice:i,note:note.value,grug:toggle.checked};
          if(save())go(next(index));
        });
        b.dataset.aqOption=i;
        b.setAttribute('aria-pressed',String(i===answer.choice));
        node(b,'span','aq-num',i+1);
        node(b,'span','aq-label',option);
        if(!i)node(b,'span','aq-guess','My guess');
      });
      const note=node(content,'textarea');
      note.id='aq-note';note.rows=2;note.maxLength=450;
      note.placeholder='Optional note before you choose';
      note.setAttribute('aria-label','Optional note');
      note.value=answer.note||'';
      note.oninput=()=>{
        data.answers[q.id]={...answer,note:note.value};
        if(!save())note.value=data.answers[q.id]?.note||'';
      };
      const foot=node(content,'div','aq-row');
      if(answered)button(foot,'Clear answer',()=>{
        data.answers[q.id]={note:note.value};
        if(save())show();
      }).id='aq-clear';
      else node(foot,'span','aq-hint','Tap a choice to save and go on.');
      button(foot,answered?'Continue':'Skip',()=>go(next(index)),'aq-dark').id='aq-skip';
    }
    function list(){
      page('list');
      const head=node(content,'div','aq-row');
      button(head,'Back',show);
      button(head,'Add questions',add,'aq-dark').id='aq-add';
      const settings=node(content,'div','aq-row aq-settings');
      if(previous.length)button(settings,'Past answers ('+previous.length+')',archive).id='aq-past';
      if(archiveError)node(settings,'span','aq-error','Could not open past answers.');
      settings.append(mode);
      const tabs=node(content,'div','aq-row aq-tabs');
      for(const label of ['All','Remaining','Answered']){
        button(tabs,label,()=>{filter=label;list();}).setAttribute('aria-pressed',String(filter===label));
      }
      const rows=node(content,'div','aq-choices');
      questions.forEach((q,i)=>{
        const answered=done(q);
        if(filter!=='All'&&answered!==(filter==='Answered'))return;
        const b=button(rows,'',()=>go(i));
        b.dataset.aqIndex=i;
        node(b,'span','aq-num',i+1);
        const text=node(b,'span','aq-label');
        node(text,'strong','',q.area+(answered?' · Answered':''));
        node(text,'span','aq-prompt',wording(q));
      });
      if(!rows.childElementCount)node(rows,'div','aq-hint',filter==='Answered'?'No answers yet.':'All caught up.');
    }
    function archive(){
      if(!active())return;
      page('previous');
      button(content,'Back',list);
      node(content,'h2','','Past answers');
      node(content,'div','aq-hint','These stay on this phone. Your next email includes only the new round.');
      for(const row of previous){
        const entry=node(content,'article','aq-past');
        node(entry,'strong','',row.area);
        node(entry,'div','',row.q);
        node(entry,'b','',row.answer);
        if(row.note)node(entry,'div','aq-hint',row.note);
      }
    }
    function add(){
      page('add');
      button(content,'Back',list);
      node(content,'h2','','Questions from an agent');
      node(content,'div','aq-hint','Paste a JSON list. Put the best guess first in each set of 2 to 5 choices. New questions stay on this phone.');
      node(content,'pre','',JSON.stringify([{id:'map-rain',area:'Map',q:'Should the map show current rainfall?',grug:'Show rain on the map?',why:'Rain waters your crops.',options:['Yes','No']}],null,2));
      const input=node(content,'textarea');
      input.id='aq-json';input.rows=4;input.maxLength=100000;input.placeholder='Paste questions here';input.spellcheck=false;
      input.setAttribute('aria-label','JSON questions');
      const error=node(content,'div','aq-error');
      error.setAttribute('role','alert');
      button(content,'Add to my questions',()=>{
        let rows;
        try{rows=validate(JSON.parse(input.value),questions);}
        catch(e){error.textContent=e instanceof SyntaxError?'Paste a valid JSON list.':e.message;return;}
        data.extra.push(...rows);
        if(!save())return;
        const start=questions.length;
        questions.push(...rows);
        filter='All';
        go(start);
      },'aq-dark').id='aq-import';
    }
    FarmNavigation.onBack(()=>{
      if(view==='question')return false;
      if(view==='add'||view==='previous')list();else show();
      return true;
    },box);
    form.addEventListener('farm-resume',active);
    FarmGrug.bind(toggle,reword);
    show();
  }
  return {allowed,open};
})();
