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
  function line(id){
    if(!ABCHouse.bts())return ideas[id];
    if(id==='added')return 'How many photocards did you add?';
    return BTSHouse.rooms[id]?.[2]||ideas[id];
  }
  const bands={trace:'rm',count:'jin',find:'suga',twins:'hope',puppies:'jimin',
    build:'v',picnic:'jk',music:'hope',garden:'jimin',dress:'v'};
  let people=family,adults=Object.keys(people);
  let house,api,key,adult,button,overlay,tip,team=false,grown=false,fade;
  const cycles={abcHouse:0,btsHouse:0};
  const panel=()=>house.querySelector('#abc-play [data-game="'+key+'"]');
  const studio=()=>house.querySelector('#abc-studio');
  const prompt=id=>line(id)!==ideas[id]?api.speak(line(id)):api.familyLine(adult,ideas[id],id);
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
    overlay.oncancel=e=>{e.preventDefault();ABCHouse.back();};
    overlay.onclick=e=>{if(e.target===overlay)back();};
    document.body.append(overlay);
  }
  function showTurn(){
    const turns=team&&!panel()?.setTeam;
    const child=turns&&!grown;
    const label=child?'Your turn':people[adult];
    button.innerHTML='<span>'+(child?ABCHouse.bts()?BTSHouse.avatar(ABCDressing.member()):ABCDressing.portrait('luna'):portrait(adult))+'</span><b>'+label+'</b>';
    button.setAttribute('aria-label',(turns?label+(grown?'’s turn':'')+'. ':'')+'Get help from '+people[adult]);
    button.classList.toggle('af-team',turns);
    button.classList.toggle('af-child',child);
  }
  function enter(id){
    people=ABCHouse.bts()?Object.fromEntries(BTSHouse.ids.map(id=>[id,BTSHouse.name(id)])):family;
    adults=Object.keys(people);
    key=id;adult=(ABCHouse.bts()?bands:original)[id];button.hidden=false;
    if(key==='trace')adult=adults[cycles[house.dataset.edition]%(ABCHouse.bts()?7:adults.length)];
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
      b.onclick=()=>{select(id);api.familyLine(id,people[id]);};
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
  return {attach,enter,pass,back,leave,cheer,match,point,newCard,speaker:()=>key&&adult};
})();

/* The ticket balance and purchases share a single save. A time request is
   local to the open dialog until a grown-up approves it at the device. */
window.ABCTicketShop=(()=>{
  const svg=body=>'<svg aria-hidden="true" viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
  const ball=svg(`
    <circle cx="50" cy="50" r="45" fill="#fff8df"/>
    <path d="M24 13Q55 2 74 12Q92 27 81 52Q69 24 24 13" fill="#36b6d9"/>
    <path d="M95 48Q93 79 67 91Q40 100 16 79Q72 88 81 42Z" fill="#ef5575"/>
    <path d="M6 42Q10 20 27 11Q67 5 78 37Q47 17 6 53Z" fill="#ffbe2f"/>
    <path d="M10 69Q30 84 62 73T94 39A45 45 0 0 1 10 69" fill="#96364529"/>
    <circle cx="79" cy="43" r="12" fill="#fff9ed" stroke="#e2a158" stroke-width="3"/>
    <circle cx="50" cy="50" r="45" fill="none" stroke="#784662" stroke-width="4"/>
    <path d="M17 40Q23 24 32 21" fill="none" stroke="white" stroke-width="6"/>`);
  const kite=svg(`
    <path d="M48 66C44 91 17 60 18 92" stroke="#655576" stroke-width="3.5" fill="none"/>
    <path d="M23 73L34 78L40 69L43 83L33 79L26 86Z" fill="#f54a78" stroke="#a63873" stroke-width="2"/>
    <path d="M21 25L71 4L92 49L48 71Z" fill="#ffdf5a"/>
    <path d="M21 25L71 4L59 38Z" fill="#fd7754"/>
    <path d="M21 25L59 38L48 71Z" fill="#27c7aa"/>
    <path d="M59 38L92 49L48 71Z" fill="#5887ea"/>
    <path d="M21 25L71 4L92 49L48 71ZM21 25L92 49M71 4L48 71" fill="none" stroke="#603e72" stroke-width="4"/>
    <path d="M37 24L58 15" stroke="#fff8" stroke-width="4"/>`);
  const clock=svg(`
    <path d="M37 9H63M50 10V22" stroke="#734382" stroke-width="12"/>
    <circle cx="50" cy="55" r="40" fill="#af87e8" stroke="#693e83" stroke-width="5"/>
    <circle cx="50" cy="55" r="32" fill="#fffae8"/>
    <path d="M50 32V55L66 61" fill="none" stroke="#4b4770" stroke-width="7"/>
    <circle cx="50" cy="55" r="6" fill="#ed527b"/>`);
  const stock=[
    {id:'bunny',name:'Bunny',cost:3,word:2,clip:'rabbit'},
    {id:'ball',name:'Beach ball',cost:3,art:ball},
    {id:'kitten',name:'Kitten',cost:6,word:7,clip:'cat'},
    {id:'bird',name:'Bluebird',cost:6,word:9,clip:'bird'},
    {id:'kite',name:'Kite',cost:9,art:kite},
    {id:'puppy',name:'Puppy',cost:9,word:5,clip:'dog'},
    {id:'five',name:'5 more minutes',cost:6,minutes:5,art:clock},
    {id:'ten',name:'10 more minutes',cost:12,minutes:10,art:clock}
  ];
  // RM hosts the collection. Keep IDs, prices and the approval flow unchanged.
  const member={bunny:6,kitten:2,bird:4,kite:1,ball:3,puppy:5};
  const card=item=>ABCHouse.bts()&&!item.minutes;
  const title=item=>card(item)?BTSHouse.names[member[item.id]]:item.name;
  const art=item=>card(item)?BTSHouse.avatar(member[item.id]):item.art||ABCPorch.sheet('words',item.word,4,3);
  const ticket='<i class="ts-ticket" aria-hidden="true">★</i>';
  const handoff='Take this to your mommy and daddy and ask them if they approve the purchase.';
  const timeLeft=until=>Math.max(0,Math.ceil((until-Date.now())/1000));
  const validUntil=value=>Number.isSafeInteger(value)&&value>Date.now()&&timeLeft(value)<=600?value:0;
  function attach(house,{save,speak,stop,current}){
    const open=house.querySelector('#abc-shop-open'),exit=house.querySelector('#abc-exit');
    const shop=document.createElement('dialog');
    shop.id='abc-shop';shop.setAttribute('aria-label','Ticket Shop');
    document.body.append(shop);
    const finish=document.createElement('div');
    finish.id='abc-time-up';finish.hidden=true;finish.setAttribute('role','status');
    finish.textContent='Time’s up! Check with your grown-up.';
    house.append(finish);
    let book,until,interval,hide;
    function leave(){
      clearInterval(interval);clearTimeout(hide);
      delete exit.dataset.remaining;delete open.dataset.remaining;finish.hidden=true;
    }
    function tick(){
      const seconds=timeLeft(until);
      if(!seconds){
        leave();finish.hidden=false;
        hide=setTimeout(()=>{finish.hidden=true;},6000);
        if(shop.open){
          const message=shop.querySelector('.ts-tip');
          if(message)message.textContent=finish.textContent;
          for(const b of shop.querySelectorAll('[data-time]'))b.disabled=false;
        }
        return;
      }
      const time=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
      exit.dataset.remaining=time;
      open.dataset.remaining=time;
      const message=shop.querySelector('.ts-tip');
      if(message)message.textContent='Extra play time · '+time;
    }
    function startTimer(){
      leave();
      if(timeLeft(until)){tick();interval=setInterval(tick,1000);}
    }
    function load(saved,record,other){
      book=saved;
      const owned=stock.filter(item=>!item.minutes&&Array.isArray(record?.owned)&&record.owned.includes(item.id));
      book.shop={owned:owned.map(item=>item.id),until:validUntil(record?.until)};
      until=Math.max(book.shop.until,validUntil(other?.until));
      startTimer();
    }
    function close(){
      stop();shop.close();shop.replaceChildren();
    }
    function back(){
      if(!shop.open)return false;
      if(!ABCHouse.bts()&&shop.querySelector('.ts-preview'))shelf();
      else close();
      return true;
    }
    shop.oncancel=e=>{e.preventDefault();back();};
    function frame(){
      stop();
      shop.classList.toggle('ts-band',ABCHouse.bts());
      shop.innerHTML=`<div class="ts-bar"><b>${ABCHouse.bts()?'Photo Shop':'Ticket Shop'}</b>
        <span aria-label="${book.tickets} tickets">${ticket} ${book.tickets}</span>
        <button aria-label="Back" class="ts-close">‹</button></div><div class="ts-body"></div>`;
      shop.querySelector('.ts-close').onclick=back;
      shop.scrollTop=0;
      return shop.lastElementChild;
    }
    function play(item){
      const toy=shop.querySelector('[data-play="'+item.id+'"]');
      if(!toy)return;
      if(card(item)){
        const i=member[item.id];
        shop.querySelector('.ts-tip').textContent=title(item)+' · '+ABCKorean.chant[i]+' · '+BTSHouse.tag(i);
        ABCHouse.say(['speech',title(item)],['korean',ABCKorean.chant[i]]);
        return;
      }
      if(item.clip)ABCHouse.say(['english',item.clip]);
      else speak(item.name);
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      function bounce(node){
        node.animate([{transform:'none'},{transform:'translateY(-32%) rotate(-9deg)',offset:.35},
          {transform:'translateY(0) scaleY(.89)',offset:.8},{transform:'none'}],{duration:570});
      }
      if(item.id==='ball'){
        toy.animate(['none','translate(-95%,-85%) rotate(-100deg)','translate(-175%,0) rotate(-200deg)',
          'translate(-80%,-70%) rotate(-105deg)','none'].map(transform=>({transform})),{duration:960});
        for(const pet of shop.querySelectorAll('[data-play=puppy],[data-play=bunny],[data-play=kitten]'))bounce(pet);
      }else if(item.id==='bird'||item.id==='kite'){
        toy.animate([{transform:'none'},{transform:'translate(60%,-14%) rotate(15deg)'},
          {transform:'translate(-35%,5%) rotate(-15deg)'},{transform:'none'}],{duration:1450,easing:'ease-in-out'});
      }else bounce(toy);
    }
    function shelf(newItem){
      const body=frame();
      body.innerHTML=`<div class="ts-field" role="group" aria-label="${ABCHouse.bts()?'My BTS lineup':'My meadow'}">
          <div class="ts-sun">${ABCHouse.bts()?'★':ABCPorch.sheet('words',3,4,3)}</div>
          <div class="ts-child">${ABCHouse.bts()?BTSHouse.avatar(0):ABCDressing.portrait()}</div></div>
        <div class="ts-tip" role="status"></div>
        <div class="ts-grid"></div><div class="ts-time"></div>`;
      const [field,tip,grid,times]=body.children;
      tip.textContent=book.shop.owned.length?'Tap a friend or toy to play!':'Pick a friend or toy for your meadow!';
      if(ABCHouse.bts())tip.textContent=book.shop.owned.length?'Tap a photocard to hear the name.':'Collect six photocards to join RM!';
      if(timeLeft(until))tick();
      for(const item of stock){
        const owned=book.shop.owned.includes(item.id);
        const b=document.createElement('button');
        b.dataset.item=item.id;
        b.setAttribute('aria-label',owned?'Play with '+title(item):title(item)+', '+item.cost+' tickets');
        b.innerHTML=art(item)+'<b>'+title(item)+'</b><span>'+(owned?'✓ Play':ticket+' '+item.cost)+'</span>';
        if(item.minutes){
          b.dataset.time=item.minutes;b.disabled=!!timeLeft(until);times.append(b);
        }else grid.append(b);
        if(owned){
          b.className='ts-owned';
          const toy=document.createElement('button');
          toy.dataset.play=item.id;toy.setAttribute('aria-label','Play with '+title(item));
          toy.innerHTML=art(item);field.append(toy);
          toy.onclick=b.onclick=()=>play(item);
        }else b.onclick=()=>preview(item);
      }
      if(newItem)play(newItem);
    }
    function preview(item){
      const body=frame();
      const enough=book.tickets>=item.cost,ask=enough&&item.minutes;
      const detail=document.createElement('div');
      detail.className='ts-preview';
      body.append(detail);
      detail.innerHTML=art(item)+`<b>${title(item)}</b>
        <span class="ts-price">${ticket} ${item.cost} tickets</span>`;
      const message=document.createElement('p');
      const missing=item.cost-book.tickets;
      message.textContent=!enough?'Earn '+missing+' more ticket'+(missing===1?'':'s')+'!':
        ask?handoff:card(item)?'Add this photocard to your lineup?':'Add this to your meadow?';
      detail.append(message);
      let answer,field;
      if(ask){
        const a=12+Math.floor(Math.random()*7),b=6+Math.floor(Math.random()*8);
        answer=a+b;
        const gate=document.createElement('label');
        gate.innerHTML=`<b>Grown-ups</b> Approving starts a ${item.minutes}-minute timer here and spends ${item.cost} tickets.
          <span>${a} + ${b} = <input type="text" inputmode="numeric" maxlength="2" autocomplete="off" placeholder="?"></span>`;
        field=gate.querySelector('input');detail.append(gate);
      }
      const actions=document.createElement('div');
      actions.className='ts-actions';detail.append(actions);
      const cancel=document.createElement('button');
      cancel.textContent=enough?'No thanks':ABCHouse.bts()?'Shop':'Back';cancel.onclick=()=>shelf();
      actions.append(cancel);
      if(enough){
        const buy=document.createElement('button');
        buy.textContent=ask?'Approve':'Buy for '+item.cost;buy.dataset.buy=item.id;
        if(ask){
          buy.disabled=true;
          field.oninput=()=>{buy.disabled=field.value!==String(answer);};
        }
        buy.onclick=()=>{
          if(!shop.open||!detail.isConnected||!current()||book.tickets<item.cost||
             book.shop.owned.includes(item.id)||ask&&(field.value!==String(answer)||timeLeft(until)))return;
          buy.disabled=true;
          book.tickets-=item.cost;
          if(ask){
            until=Date.now()+item.minutes*60000;
            book.shop={...book.shop,until};
          }else book.shop={...book.shop,owned:[...book.shop.owned,item.id]};
          save();
          if(ask){startTimer();close();}
          else shelf(item);
        };
        actions.append(buy);
      }
      if(ask)ABCHouse.say(['directions',handoff]);
      else speak(title(item)+'. '+item.cost+' tickets. '+message.textContent);
    }
    open.onclick=()=>{
      if(!current()||shop.open||house.dataset.page!=='yard')return;
      shelf();shop.showModal();
    };
    return {back,load,leave(){if(shop.open)close();leave();}};
  }
  return {attach};
})();
