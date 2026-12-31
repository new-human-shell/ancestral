/* Optional, same-screen family play. A hint never spends a ticket or takes a turn.
   This module only sees the activity inside ABC House, never the contact list. */
'use strict';
window.ABCFamily=(()=>{
  const family={jason:'Daddy',mei:'Mommy',ramya:'Ramya',susie:'Grandma',mark:'Grandpa'};
  const original={trace:'jason',count:'mei',find:'ramya',twins:'mark',puppies:'mei',
    build:'jason',picnic:'susie',music:'ramya',garden:'jason',dress:'mei'};
  const ideas={
    "trace": "Take turns drawing one line at a time. Can you meet in the middle?",
    "count": "Give the bunny one carrot each. How many more does the bunny need?",
    "find": "One of you says the word. The other finds the picture. Then swap!",
    "twins": "Each pick a door. Can you remember what was hiding there?",
    "build": "One of you picks a block. The other finds where it fits.",
    "puppies": "Take turns giving clues. What do you see in just one picture?",
    "dress": "Close your eyes. Let someone change one thing. What changed?",
    "music": "Play two notes. Can your partner play them backwards?",
    "garden": "Take turns watering the flowers. How many drops will make them match?",
    "picnic": "Take turns helping Everly. Can you tell the story together?",
    "match": "You drew it! Can you find it again?",
    "added": "How many carrots did you add?"
};
  const portrait=(id,pose='wave')=>ABCHouse.bts()?BTSHouse.avatar(id,pose):ABCFamilyArt.portrait(id,pose);
  const line=id=>ABCHouse.bts()&&id==='picnic'?'Take turns packing the picnic. Can you tell the story together?':ideas[id];
  const bands={trace:'rm',count:'jin',find:'suga',twins:'hope',puppies:'jimin',
    build:'v',picnic:'jk',music:'ramya',garden:'jimin',dress:'v'};
  let people=family,adults=Object.keys(people);
  let house,api,key,adult,button,overlay,tip,team=false,grown=false,fade;
  const cycles={abcHouse:0,btsHouse:0};
  const panel=()=>house.querySelector('#abc-play [data-game="'+key+'"]');
  const studio=()=>house.querySelector('#abc-studio');
  const prompt=id=>line(id)!==ideas[id]?api.speak(line(id)):api.say(['family-voice',id]);
  const speaker='<i aria-hidden="true" class="abc-speaker"></i>';
  function attach(root,tools){
    house=root;api=tools;
    button=document.createElement('button');
    button.id='abc-helper';button.hidden=true;button.onclick=help;
    house.querySelector('.abc-bank').before(button);
    tip=document.createElement('aside');
    tip.id='abc-five';tip.hidden=true;tip.setAttribute('aria-hidden','true');house.append(tip);
    house.addEventListener('pointerdown',quiet,true);
    overlay=document.createElement('dialog');
    overlay.id='abc-family';overlay.setAttribute('aria-label','Play with family');
    overlay.oncancel=e=>{e.preventDefault();back();};
    overlay.onclick=e=>{if(e.target===overlay)back();};
    document.body.append(overlay);
  }
  function showTurn(){
    const turns=team&&!panel()?.setTeam;
    const child=turns&&!grown;
    const label=child?'Your turn':people[adult];
    button.innerHTML='<span>'+(child?ABCDressing.portrait('luna'):portrait(adult))+'</span><b>'+label+'</b>';
    button.setAttribute('aria-label',(turns?label+(grown?'’s turn':'')+'. ':'')+'Get help from '+people[adult]);
    button.classList.toggle('af-team',turns);
    button.classList.toggle('af-child',child);
  }
  function enter(id){
    people=ABCHouse.bts()?Object.fromEntries(BTSHouse.ids.map(id=>[id,BTSHouse.name(id)])):family;
    adults=Object.keys(people);
    key=id;adult=(ABCHouse.bts()?bands:original)[id];button.hidden=false;
    if(key==='trace')adult=adults[cycles[house.dataset.edition]%adults.length];
    showTurn();
  }
  function pass(){
    if(!team)return;
    grown=!grown;showTurn();
  }
  function quiet(){
    clearTimeout(fade);
    if(tip){tip.hidden=true;tip.replaceChildren();}
  }
  function back(){
    if(!overlay?.open)return false;
    overlay.close();overlay.replaceChildren();api.stop();
    return true;
  }
  function leave(){
    quiet();back();
    if(team)panel()?.setTeam?.(false);
    button.hidden=true;team=grown=false;
    key=null;studio().hint=null;studio().pauseForHelp=null;
  }
  function cheer(){
    quiet();
    if(!key||overlay.open)return;
    tip.innerHTML=portrait(adult,'cheer')+'<b>'+people[adult]+'</b>';
    tip.hidden=false;
    if(key==='trace'&&!team)cycles[house.dataset.edition]++;
    fade=setTimeout(quiet,2150);
  }
  function hint(){
    if(key==='trace'){
      if(!house.querySelector('#abc-library').hidden)house.querySelector('#abc-exit').click();
      api.traceHint();
    }else{
      const activity=panel()||studio();
      if(activity.hint)activity.hint();
      else house.querySelector('#abc-host').click();
    }
  }
  function frame(){
    quiet();api.stop();
    overlay.innerHTML='<section><button class="af-close" aria-label="Close">×</button><div class="af-hello"></div></section>';
    overlay.querySelector('.af-close').onclick=back;
    return overlay.firstElementChild;
  }
  function hello(page,message,pose){
    page.querySelector('.af-hello').innerHTML='<div class="af-big">'+portrait(adult,pose)+'<b>'+people[adult]+'</b></div>'+
      '<button class="af-words">'+speaker+' '+line(message)+'</button>';
    page.querySelector('.af-words').onclick=()=>prompt(message);
  }
  function help(){
    if(!key||overlay.open)return;
    studio().pauseForHelp?.();
    const page=frame();
    const friends=document.createElement('div');friends.className='af-faces';
    page.append(friends);
    function select(id){
      const previous=adult;
      adult=id;hello(page,key,'hint');
      for(const b of friends.children)b.setAttribute('aria-pressed',String(b.dataset.adult===adult));
      if(team&&id!==previous)panel()?.setTeam?.(true,adult);
      showTurn();
    }
    for(const id of adults){
      const b=document.createElement('button');
      b.dataset.adult=id;b.innerHTML=portrait(id)+'<span>'+people[id]+'</span>';
      b.onclick=()=>{select(id);api.speak(people[id]);};
      friends.append(b);
    }
    select(adult);
    const actions=document.createElement('div');actions.className='af-actions';page.append(actions);
    actions.innerHTML='<button data-family="hint"><span aria-hidden="true">★</span> Hint</button>'+
      '<button data-family="turns"><span aria-hidden="true">'+(team?'☀':'⇄')+'</span> '+(team?'Play solo':'Take turns')+'</button>';
    actions.firstChild.onclick=()=>{back();hint();};
    actions.lastChild.onclick=()=>{
      back();team=!team;grown=false;showTurn();
      panel()?.setTeam?.(team,adult);
      if(team&&key==='trace'&&!house.classList.contains('won'))hint();
    };
    overlay.showModal();prompt(key);
  }
  function match(target,others,font,lang,done){
    const page=frame();hello(page,'match','wave');
    const row=document.createElement('div');row.className='af-match';page.append(row);
    const choices=ABCPlay.shuffle([target,...others]);
    let solved=false;
    for(const ch of choices){
      const b=document.createElement('button');b.textContent=ch;b.style.fontFamily=font;
      b.lang=lang;row.append(b);
      b.onclick=()=>{
        if(solved)return;
        api.stop();
        if(ch!==target){
          b.disabled=true;
          page.querySelector('.af-big').innerHTML=portrait(adult,'hint')+'<b>'+target+'</b>';
          page.querySelector('.af-big b').style.fontFamily=font;
          return;
        }
        solved=true;b.classList.add('af-found');
        page.querySelector('.af-big').innerHTML=portrait(adult,'cheer')+'<b>'+people[adult]+'</b>';
        const again=page.querySelector('.af-words');
        again.textContent='High five!';again.onclick=back;
        done();
        // Stay until the child taps. No new round starts on a timer.
        for(const other of row.children)if(other!==b)other.disabled=true;
        b.onclick=back;
        house.querySelector('#abc-listen').click();
      };
    }
    overlay.showModal();prompt('match');
  }
  function point(node){
    if(!node)return;
    node.classList.add('af-point');
    setTimeout(()=>node.classList.remove('af-point'),2700);
  }
  function newCard(){
    if(key==='trace'&&!team){
      adult=adults[cycles[house.dataset.edition]%adults.length];
      showTurn();
    }
  }
  return {attach,enter,pass,back,leave,cheer,match,point,newCard};
})();
