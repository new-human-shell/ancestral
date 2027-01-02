/* Optional writing games. Each question keeps the source deck and page so
   a child can go directly from an unfamiliar shape to drawing that card. */
'use strict';
window.ABCScripts=(()=>{
  const alphabets=ABCAlphabet.decks;
  const script=deck=>deck[4]||'Hanzi';
  const samples={
    Latin:'B',Greek:'Ω',Cyrillic:'Ж',Hebrew:'ב','Paleo-Hebrew':'𐤁','Proto-Sinaitic':'\ue001',
    Hanzi:'木',Hangul:'한',Hiragana:'あ',Katakana:'ア'
  };
  let names;
  const lesson=deck=>api.korean&&api.meaning.includes(deck);
  const shuffle=items=>ABCPlay.shuffle([...items]);
  // Never ask a child to tell identical letters apart by their font. For
  // example Α, A and А can all be the same outline, as can へ and ヘ.
  const relatives=[['Latin','Greek','Cyrillic'],['Hanzi','Hiragana','Katakana','Hangul']];
  function distractors(name,ch){
    const avoid=new Set([name]);
    for(const group of relatives)if(group.includes(name))group.forEach(n=>avoid.add(n));
    if('ΟοOoОоㅇ'.includes(ch))['Latin','Greek','Cyrillic','Hangul'].forEach(n=>avoid.add(n));
    if('二ニ十\ue006\ue015'.includes(ch))['Hanzi','Katakana','Proto-Sinaitic'].forEach(n=>avoid.add(n));
    if('IilΙιІ丨ㅣ'.includes(ch))['Latin','Greek','Cyrillic','Hangul','Hanzi'].forEach(n=>avoid.add(n));
    return shuffle(names.filter(n=>!avoid.has(n))).slice(0,2);
  }
  let panel,api,selected,playing,selections;
  const $=id=>panel.querySelector('#as-'+id);
  function finish(){
    api.stop();panel.close();panel.remove();panel=null;api=null;selected=null;
  }
  function back(){
    if(!panel?.open)return false;
    if(playing)menu();
    else if(selections.length){selected=selections.pop();menu();}
    else finish();
    return true;
  }
  function trace(deck,index){
    // Keep the exact question, shuffled choices and solved state when a
    // child detours into tracing. Re-running a quiz could award twice.
    const saved=[panel,api,selected,playing,names,selections],go=api.trace;
    const target=document.activeElement;
    finish();
    go(deck,index,()=>{
      [panel,api,selected,playing,names,selections]=saved;
      document.body.append(panel);panel.showModal();
      target?.focus({preventScroll:true});
    });
  }
  function shape(deck,ch){return deck[4]?ch:api.hanzi(ch);}
  function draw(node,deck,ch){
    node.lang=deck[2]||(api.traditional?'zh-Hant':'zh-Hans');
    node.style.fontFamily=deck[4]?'"'+deck[3]+'"':api.traditional?
      '"Ancestral Traditional","Ancestral Practice"':'"Ancestral Practice","Ancestral Traditional"';
    node.textContent=shape(deck,ch);
  }
  function speakCard(deck,row){
    if(lesson(deck))api.say(['korean',row[3]]);
    else if(deck[4])api.readLetter(alphabets.indexOf(deck),row,true);
    else api.say(['mandarin',row[2]]);
  }
  function label(deck,row){
    if(lesson(deck)&&['Syllables','Blocks'].includes(deck[0]))return row[2];
    if(lesson(deck))return row[1];
    if(!deck[4])return row[1]+' · '+row[2];
    return ABCAlphabet.short(deck,row);
  }
  function group(name){
    if(api.korean&&name==='Hangul')return api.meaning;
    return name==='Hanzi'?api.meaning:alphabets.filter(d=>script(d)===name);
  }
  function open(tools,quick=false){
    if(panel)return;
    api=tools;selected=api.selection;selections=[];
    names=Object.keys(samples).filter(name=>!api.korean||name!=='Hanzi');
    panel=document.createElement('dialog');panel.id='abc-writing';
    panel.setAttribute('aria-labelledby','as-title');
    panel.oncancel=e=>{e.preventDefault();ABCHouse.back();};
    panel.onclick=e=>{if(e.target===panel)back();};
    document.body.append(panel);
    if(quick)quiz(false,true);else menu();panel.showModal();
  }
  function frame(title){
    api.stop();
    panel.innerHTML='<section><header><button id="as-back" aria-label="Back">‹</button>'+
      '<h2 id="as-title"></h2><button id="as-close" aria-label="Close">×</button></header></section>';
    $('title').textContent=title;
    if(api.korean)$('title').prepend(BTSHouse.face(0,96));
    $('back').onclick=ABCHouse.back;$('close').onclick=finish;
    return panel.firstElementChild;
  }
  function menu(){
    playing=false;
    const page=frame('Scripts & quizzes');
    page.className='as-menu';
    page.insertAdjacentHTML('beforeend','<div id="as-grid" role="group" aria-label="Choose a writing system"></div>'+
      '<div id="as-decks" role="group" aria-label="Choose a set"></div>'+
      '<footer><button id="as-trace">Trace</button><button id="as-name">Name it</button>'+
      '<button id="as-script">Which script?</button></footer>');
    function select(deck){
      if(deck!==selected){
        if(selections.length===64)selections.shift();
        selections.push(selected);
      }
      selected=deck;
      for(const b of $('grid').children)b.setAttribute('aria-pressed',String(b.dataset.script===script(deck)));
      const tabs=$('decks'),decks=group(script(deck));
      tabs.replaceChildren();
      if(decks.length===1){
        tabs.textContent=deck[0]+' · '+deck[1].length;
      }else for(const choice of decks){
        const b=document.createElement('button');
        b.textContent=choice[0];
        b.setAttribute('aria-pressed',String(choice===deck));
        b.onclick=()=>{select(choice);api.speak(choice[0]);$('decks').querySelector('[aria-pressed=true]').focus({preventScroll:true});};
        tabs.append(b);
      }
    }
    for(const name of names){
      const b=document.createElement('button');
      b.dataset.script=name;
      b.innerHTML='<span aria-hidden="true"></span><b></b>';
      draw(b.firstChild,group(name)[0],samples[name]);
      b.lastChild.textContent=name;
      b.onclick=()=>{
        if(script(selected)!==name)select(script(api.selection)===name?api.selection:group(name)[0]);
        api.speak(name);
      };
      $('grid').append(b);
    }
    select(selected);
    $('trace').onclick=()=>trace(selected,null);
    $('name').onclick=()=>quiz(false);
    $('script').onclick=()=>quiz(true);
    const active=$('grid').querySelector('[aria-pressed=true]');
    active.autofocus=true;
    if(panel.open)active.focus();
  }
  function quiz(mixed,quick=false){
    playing=true;
    let scripts=[],pages=[];
    if(quick){
      const chosen=(api.quizDecks||[]).map(i=>alphabets[i]).filter(Boolean);
      if(!chosen.length)chosen.push(selected);
      const random=api.random;
      let pool=[];
      const next=()=>{
        if(!pool.length){
          pool=chosen.flatMap(deck=>deck[1].map((row,index)=>[deck,index]));
          if(random)pool=shuffle(pool);
        }
        const [deck,index]=pool.shift();
        question(deck,index,false,next);
      };
      next();
      return;
    }
    const first=selected===api.selection?api.page:null;
    function next(){
      // One pass through every script before repeating. A name game stays
      // in the chosen deck and gives every card a turn.
      let deck=selected,index;
      if(mixed){
        if(!scripts.length)scripts=[script(selected),...shuffle(names.filter(n=>n!==script(selected)))];
        const name=scripts.shift();
        if(name!==script(selected))deck=shuffle(group(name))[0];
        index=Math.floor(Math.random()*deck[1].length);
      }else{
        if(!pages.length)pages=shuffle(deck[1].keys());
        index=pages.pop();
      }
      question(deck,index,mixed,next);
    }
    if(first==null)return next();
    if(mixed)scripts=shuffle(names.filter(n=>n!==script(selected)));
    else pages=shuffle(selected[1].keys()).filter(i=>i!==first);
    question(selected,first,mixed,next);
  }
  function question(deck,index,mixed,next){
    const name=script(deck),row=deck[1][index],ch=shape(deck,row[0]);
    const what=!deck[4]||lesson(deck)&&deck[0]==='Words'?'What does it mean?':deck[2]==='ja-JP'||deck[2]==='ko-KR'?'What sound?':'Which letter?';
    const page=frame(mixed?'Which script?':what);
    page.className='as-quiz';
    page.insertAdjacentHTML('beforeend','<div class="as-round">'+
      '<button id="as-model" aria-label="Repeat question"><span id="as-shape"></span><b id="as-clue"></b></button>'+
      '<div id="as-choices"></div></div><footer><button id="as-draw">Trace it</button>'+
      '<strong role="status" id="as-result"></strong><button id="as-next">Next ›</button></footer>');
    draw($('shape'),deck,row[0]);
    if(api.korean){
      const members=deck===api.meaning[2]?ABCKorean.matches(row[0]):[];
      $('title').firstChild.replaceWith(BTSHouse.face(members[0]??index%7,96));
    }
    const caption=label(deck,row);
    $('clue').textContent=mixed?caption:name;
    const prompt=()=>{
      if(mixed){
        if(deck[4]&&!lesson(deck))api.speak('This is '+ABCAlphabet.short(deck,row)+'. Which writing system?');
        else speakCard(deck,row);
      }else api.speak(what);
    };
    $('model').onclick=prompt;
    $('draw').onclick=()=>trace(deck,index);
    $('next').onclick=next;
    let solved=false;
    const answer=mixed?name:row;
    const labels=new Set([caption]);
    const others=mixed?distractors(name,ch):shuffle(deck[1]).filter(r=>{
      const text=label(deck,r);
      if(shape(deck,r[0])===ch||labels.has(text))return false;
      labels.add(text);return true;
    }).slice(0,2);
    for(const option of shuffle([answer,...others])){
      const line=document.createElement('div');
      line.innerHTML='<button class="as-hear"><i class="abc-speaker"></i></button><button class="as-answer"></button>';
      const [hear,pick]=line.children;
      // Spell out the Latin letter name so an uppercase quiz isn't just
      // matching two identical printed letters.
      const text=mixed?option:deck[2]==='en-US'?option[2]:label(deck,option);
      pick.textContent=text;
      hear.setAttribute('aria-label','Hear '+text);
      hear.onclick=()=>mixed?api.speak(option):deck[4]&&!lesson(deck)&&deck[2]!=='en-US'?api.speak(text):speakCard(deck,option);
      pick.onclick=()=>{
        if(solved||pick.disabled)return;
        if(option!==answer){
          pick.disabled=true;
          $('result').textContent='Try again';
          api.say(['english','Try again!']);
          return;
        }
        solved=true;
        pick.classList.add('as-right');
        for(const b of $('choices').querySelectorAll('.as-answer'))b.disabled=true;
        $('clue').textContent=caption+' · '+name;
        $('result').textContent='★ +3 tickets';
        api.award();
        const sayAnswer=()=>deck[4]&&!lesson(deck)&&deck[2]!=='en-US'&&!mixed?api.speak(caption):speakCard(deck,row);
        $('model').onclick=sayAnswer;
        sayAnswer();
        $('next').focus({preventScroll:true});
      };
      $('choices').append(line);
    }
    $('model').focus({preventScroll:true});
    prompt();
  }
  return {open,back,close(){if(panel)finish();}};
})();
