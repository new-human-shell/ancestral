/* Poopsie's Picnic. One story, four experiments and a hat that fits everyone. */
'use strict';
window.ABCPicnic=(()=>{
  const svg=(body,box='0 0 100 100',stretch=false)=>`<svg aria-hidden="true" viewBox="${box}" ${stretch?'preserveAspectRatio="none"':''} fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const wrap=(cls,body,box='')=>`<span class="pp-${cls}" data-box="${box}" aria-hidden="true">${body}</span>`;
  const at=(x,y,w,h)=>[x,y,w,h].join(',');
  const button=(cls,key,label,art,box='')=>`<button type="button" class="pp-${cls}" data-pick="${key}" aria-label="${label}" data-box="${box}">${art}</button>`;
  const nums=['zero','one','two','three','four','five','six'];
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  const family={everly:'Everly',luna:'Luna',susie:'Grandma',mark:'Grandpa',mena:'Mena',poopsie:'Poopsie'};
  const speak=svg('<g fill="#fff9da"><path d="M16 36h14l21-17v62L30 64H16z"/></g><path stroke="#fff9da" stroke-width="8" d="M65 37q11 13 0 26M76 25q21 25 0 50"/>');
  const arrow=svg('<path stroke="#fff9da" stroke-width="13" d="M21 50h54M51 24l26 26-26 26"/>');
  const again=svg('<path stroke="#fff9da" stroke-width="10" d="M25 37a28 28 0 1 1 2 31M22 17v23h22"/>');
  const stem='<path stroke="#7d4128" stroke-width="6" d="M50 38Q49 19 59 9"/><path fill="#99db49" stroke="#28634d" stroke-width="3.5" d="M49 26Q26 33 22 7Q45 5 49 26Z"/>';
  const apple=svg(`<path fill="#fa4846" stroke="#982e4b" stroke-width="4" d="M50 33C12 13-4 59 27 89Q34 94 45 91Q50 89 56 91Q76 99 86 67C99 25 66 22 50 33Z"/><path fill="#cf3050" d="M18 67Q52 100 87 53Q85 90 66 90Q51 86 36 90Q27 90 18 67Z"/><path stroke="#ffdbac" stroke-width="8" d="M26 52Q26 44 34 43"/>${stem}`);
  const pear=svg(`<path fill="#ffcf47" stroke="#9d5828" stroke-width="4" d="M50 25C29 25 40 42 20 58C-3 92 62 101 79 85C97 69 69 54 66 41Q63 25 50 25Z"/><path fill="#ff9d3c" d="M21 81Q65 92 73 55Q103 94 42 91Q25 89 21 81Z"/><path stroke="#fff4ba" stroke-width="7" d="M29 70Q29 66 35 61"/>${stem}`);
  const flower=(petals,heart)=>`<g fill="${petals}">${repeat(6,i=>`<ellipse cx="50" cy="28" rx="14" ry="21" transform="rotate(${i*60} 50 50)"/>`)}<circle cx="50" cy="50" r="16" fill="${heart}"/></g>`;
  const sun=svg(`${repeat(10,i=>`<path d="M50 3v9" transform="rotate(${36*i} 50 50)" stroke="#ffcf49" stroke-width="6"/>`)}<circle cx="50" cy="50" r="32" fill="#ffda4f" stroke="#f5a734" stroke-width="3"/><path stroke="#985032" stroke-width="4" d="M39 46v3M61 46v3M44 57q6 8 12 0"/><path stroke="#ff9354" stroke-width="5" d="M31 54h3M66 54h3"/>`);
  const marks=[
    ['flower',svg(flower('#ed5b7a','#ffd446'))],
    ['leaf',svg('<path fill="#53c584" stroke="#157261" stroke-width="5" d="M25 75Q-4 22 86 12Q91 106 25 75Z"/><path stroke="#157261" stroke-width="5" d="M13 88L67 33M35 66V47M46 54h17"/>')],
    ['sun',sun],
    ['heart',svg('<path fill="#9671d7" stroke="#654095" stroke-width="5" d="M50 86C-39 29 27-7 50 33C73-7 139 29 50 86Z"/><path stroke="#e4c4ff" stroke-width="6" d="M20 40q2-11 10-11"/>')]
  ];
  const basket=svg(`<path stroke="#904324" stroke-width="11" d="M26 58C20-6 80-6 74 58"/><path stroke="#e9973e" stroke-width="5" d="M26 58C20-6 80-6 74 58"/>
    <path fill="#eba245" stroke="#964b2b" stroke-width="4" d="M9 47h82l-8 37q-2 8-10 8H27q-9 0-11-8Z"/>
    <path stroke="#c37134" stroke-width="4" d="M17 67h66M20 80h60M28 54l5 34M44 54l1 34M57 54l-2 34M72 54l-5 34"/>
    <path fill="#fff6ce" stroke="#972f48" stroke-width="2" d="M13 50l19 21 19-19 19 17 16-19z"/>
    <path stroke="#f24d5c" stroke-width="4" d="M25 54l9 11M37 54l-9 10M61 54l9 10M74 54l-8 9"/>
    <rect x="4" y="43" width="92" height="12" rx="6" fill="#ffca54" stroke="#964b2b" stroke-width="4"/>`);
  const hat=svg(`<path fill="#ffd365" stroke="#8e4f2c" stroke-width="3" d="M18 36Q22 29 24 10Q26 2 35 4L50 7L68 4Q77 5 77 14L82 36C100 35 104 48 83 52Q50 58 17 52C-4 48 0 35 18 36Z"/>
    <path fill="#d9503f" d="M22 27Q49 34 78 27L80 37Q50 45 20 37Z"/><path stroke="#ffedaf" stroke-width="5" d="M31 20l1-8M12 43h7"/>`,'0 0 100 58');
  const shrub=svg(`<path fill="#388e63" stroke="#266555" stroke-width="4" d="M17 89Q-3 83 9 66Q2 43 25 39C22 17 52 7 63 29Q82 25 83 47Q102 51 91 69Q101 97 65 90Q52 96 36 89Z"/>
    <path fill="#73bf55" d="M10 64Q5 40 28 41C23 15 55 12 62 32Q80 25 81 51Q89 43 93 61Q81 55 72 65Q71 52 56 64Q38 54 37 69Q32 53 10 64Z"/>
    <g transform="translate(17 44) scale(.23)">${flower('#fff4cf','#ffb138')}</g><g transform="translate(53 28) scale(.21)">${flower('#ffada4','#ffe085')}</g>
    <path stroke="#a7db59" stroke-width="4" d="M22 74l7 4 3-7M55 75l5 4 4-6M41 32l2 5 6-3"/>`);
  const stump=svg(`<path fill="#d68343" stroke="#804435" stroke-width="4" d="M18 32Q21 66 7 81Q7 90 28 86Q64 93 72 86Q101 88 88 78Q80 64 81 32Z"/>
    <path stroke="#9b5132" stroke-width="5" d="M27 49l-4 20M42 61l-2 21M73 54l3 24"/><ellipse cx="49.5" cy="32" rx="32" ry="11" fill="#fcc478" stroke="#804435" stroke-width="4"/>
    <ellipse cx="50" cy="32" rx="20" ry="5" stroke="#d78745" stroke-width="3"/><ellipse cx="57" cy="63" rx="8" ry="12" fill="#76402e" stroke="#f4ac5b" stroke-width="3"/>`);
  const tail=svg(`<path fill="#ff993a" stroke="#7a3929" stroke-width="5" d="M23 92Q76 50 35 40C-4 31 33-9 68 21Q105 56 48 98Z"/>
    <path stroke="#c45a29" stroke-width="9" d="M49 37L60 24M59 52l18-4M54 70l11 7"/><path fill="#ffeed2" d="M40 15Q9 20 36 37L42 38Z"/>`);
  const cloud=svg('<path fill="#fffef1" d="M9 43C-7 43 0 19 17 24C19 3 42-6 54 16Q75 7 80 29C106 25 103 43 92 43Z"/>','0 0 100 48');
  const juice=svg(`<path d="M47 54L62 8H80" stroke="#317276" stroke-width="8"/>
      <path fill="#fffbea" stroke="#4c6381" stroke-width="4" d="M17 27H82L74 92H25Z"/>
      <path fill="#ffab32" d="M24 44Q42 37 57 44L76 42 71 86H29Z"/>
      <path stroke="#ffeaab" stroke-width="6" d="M34 51l2 17"/>
      <circle cx="21" cy="30" r="17" fill="#ffce39" stroke="#dc732d" stroke-width="3"/>
      <path stroke="#fff1b3" stroke-width="4" d="M21 19V41M10 30H32"/>`);
  const pine=svg('<path stroke="#854e43" stroke-width="9" d="M50 82v15"/><path fill="#3b927e" d="M46 9q4-8 8 0l21 36H65l19 36Q47 93 16 81l19-36H25Z"/><path fill="#55b48c" d="M46 9q4-8 8 0L50 82 16 81l19-36H25Z"/>');
  function meadow(page){
    const dusk=page===4;
    const grass=svg(`<path fill="#7fceba" d="M0 24Q150 -15 310 58Q498 -2 683 46Q778 15 900 30V300H0Z"/>
      <path fill="#5cb082" d="M0 24Q290 17 411 93Q702 28 900 49V300H0Z"/>
      <path fill="#a6d65e" d="M0 99Q202 31 484 98Q778 47 900 94V300H0Z"/>
      <path fill="#b9e470" d="M0 106Q196 65 483 106Q797 51 900 125V270H0Z"/>
      <path fill="#a5d663" d="M0 209Q280 156 470 198Q752 172 900 198V300H0Z"/>
      <path fill="#86c561" d="M0 229Q427 302 900 222V300H0Z"/>`,'0 0 900 300',true);
    return wrap('meadow',wrap('sun',sun,at(page===3?1:81,dusk?24:1,18,22))+wrap('sky',cloud,at(11,5,26,16))+wrap('sky',cloud,at(58,19,19,11))+
      wrap('hills',grass)+[[3,17,16,30],[13,27,11,21],[79,23,11,27],[86,12,16,37]].map(p=>wrap('spruce',pine,at(...p))).join('')+
      repeat(17,i=>wrap('sprig',i%3?svg('<path stroke="#72b454" stroke-width="11" d="M21 34L45 70 72 28"/>'):svg(flower(i%2?'#fffde5':'#ff9e79','#f9b72b')),at(i*83%99-2,54+i*19%40,6,4+i%5))));
  }
  function orchard(){
    return wrap('tree',svg(`<path fill="#ab613e" stroke="#82412b" stroke-width="6" d="M61 390Q94 333 89 286L45 215L65 195L127 257L239 201L222 239L157 290Q143 354 197 392L132 381L100 399L101 382Z"/>
      <path stroke="#dc8b49" stroke-width="11" d="M140 301Q128 332 145 365M106 317L99 356"/>
      <path fill="#237961" d="M0 0H900V220Q867 268 805 239Q719 312 626 248Q558 292 468 252Q351 307 297 259Q211 304 140 257Q33 294 0 235Z"/>
      <path fill="#369759" d="M0 0H900V154Q848 259 765 205Q687 259 628 222Q533 273 449 213Q353 285 263 231Q202 271 121 219Q44 266 0 202Z"/>
      <path fill="#62b94f" d="M0 0H900V47Q812 137 719 100Q674 147 594 137Q522 186 466 124Q381 188 326 111Q220 149 181 101Q37 166 0 105Z"/>
      <path fill="#98d654" d="M0 0H900V24Q772 98 697 49Q533 119 462 51Q336 101 247 53Q77 86 0 65Z"/>
      ${repeat(27,i=>`<g transform="translate(${i*131%877} ${i*29%220}) rotate(${i%2?32:-14})" fill="${i%2?'#a9dc54':'#6ac656'}"><path d="M0 0Q0 24 32 13Q21-2 0 0ZM42 8Q62 24 69-2Q47-8 42 8Z"/></g>`)}`,'0 0 900 480',true));
  }
  const four=()=>window.ABCHouse.age()===4;
  // A fresh picnic varies both the number of guests and the number each gets.
  function lesson(round){
    const [servings,each]=four()?[[2,2],[3,2],[2,3]][round%3]:
      [[2,1],[2,2],[3,1],[2,3],[3,2]][Math.min(round,4)];
    const words=round%2?'pear':'apple';
    const motif=four()?[[0,0,1,0,0,1],[2,0,3,2,0,3],[2,1,1,2,1,1],[3,1,2,3,1,2,3]][round%4]:
      [[0,1,0,1,0],[1,0,1,0,1,0],[2,2,0,2,2,0],[3,1,1,3,1,1],[2,3,0,2,3,0]][Math.min(round,4)];
    const pattern=motif.map(n=>(n+round)%marks.length);
    const choices=[...new Set(pattern)].sort((a,b)=>a-b);
    if(four()&&choices.length===2)choices.splice(1,0,marks.findIndex((_,i)=>!choices.includes(i)));
    if(round%2===0)choices.reverse();
    return {guests:['luna','mena','everly'].slice(0,servings),each,total:each*servings,
      words,fruit:round%2?pear:apple,hide:[1,0,2][round%3],pattern,choices};
  }
  function restore(input){
    const round=Number.isSafeInteger(input?.round)&&input.round>=0&&input.round<1e8?input.round:0;
    const page=Number.isInteger(input?.page)&&input.page>=0&&input.page<=4?input.page:0;
    const {total,guests}=lesson(round);
    const picked=Array.isArray(input?.picked)?[...new Set(input.picked.filter(i=>Number.isInteger(i)&&i>=0&&i<total))]:[];
    const plates=guests.map((_,i)=>{
      const n=input?.plates?.[i];
      return Number.isInteger(n)&&n>=0&&n<=total?n:0;
    });
    if(plates.reduce((a,b)=>a+b,0)>total)plates.fill(0);
    return {round,page,picked,plates,found:input?.found===true,finished:input?.finished===true};
  }

  function mount(host,api){
    const bts=window.ABCHouse.bts();
    const members={everly:0,mark:1,mena:2,luna:3,susie:4,wave:5,poopsie:6};
    const names=bts?Object.fromEntries(Object.entries(members).map(([id,i])=>[id,BTSHouse.names[i]])):family;
    const ears=svg('<g fill="#fff9fe" stroke="#633d81" stroke-width="5"><ellipse cx="25" cy="47" rx="15" ry="42" transform="rotate(-12,25,47)"/><ellipse cx="75" cy="47" rx="15" ry="42" transform="rotate(12,75,47)"/></g><path stroke="#f8a4cb" stroke-width="13" d="M20 24L29 68M80 24L71 68"/>');
    const root=document.createElement('div');
    root.className=bts?'pp-book pp-tour':'pp-book';
    root.innerHTML=`<div class="pp-scene"></div><div class="pp-story">
      ${button('voice','voice','Hear the story again',speak)}
      <div class="pp-text"><span role="status"></span><div class="pp-pages"></div></div>
      ${button('next','next','Turn the page',arrow)}</div>`;
    host.replaceChildren(root);
    const $=sel=>root.querySelector(sel);
    const scene=$('.pp-scene'),message=$('.pp-text span'),next=$('.pp-next');
    function player(who,box,crowned=false){
      if(bts){
        const badge='<span class="pp-body pp-star" data-pp-member="'+members[who]+'"><b>'+names[who]+'</b>';
        return wrap('actor',badge+(crowned?wrap('hat',hat):'')+'</span>',box);
      }
      const pet=who==='poopsie'||who==='mena';
      const image=api.friend(who)+(crowned?wrap('hat',hat):'');
      return wrap('actor',wrap(pet?'body pp-pet':'body',image),box);
    }
    let state=restore(api.book.picnic),plan=lesson(state.round),instruction='',mistakes=0;
    let wearing='poopsie';
    function save(){api.book.picnic=state;api.save();}
    function tell(line){
      message.textContent=line;api.speak(line);
    }
    function ready(){
      return [state.picked.length===plan.total,state.found,state.finished,state.plates.every(n=>n===plan.each),true][state.page];
    }
    function stock(){return plan.total-state.plates.reduce((a,b)=>a+b,0);}
    function prompt(){
      const {page,picked}=state,{total,words,each,hide}=plan;
      switch(page){
        case 0:
          if(ready())return `${cap(nums[total])} ${words}s! Let's find ${names.poopsie}.`;
          if(!picked.length&&bts)return `Help RM and j-hope pick ${nums[total]} ${words}s for the picnic!`;
          if(!picked.length)return `Hi, I'm ${names.everly}! Let's pick ${nums[total]} ${words}s for our picnic.`;
          return `${cap(nums[picked.length])} in the basket. Pick ${nums[total-picked.length]} more!`;
        case 1:
          if(ready())return `There you are, ${names.poopsie}! Behind the ${['basket','bush','stump'][hide]}!`;
          if(!four()&&!state.round&&bts)return "Where’s Jung Kook? Look for bunny ears!";
          if(!four()&&!state.round)return "Where's Poopsie? Look for a striped tail!";
          return [`Find ${names.poopsie} next to ${names.susie}, far from ${names.mark}.`,`Find ${names.poopsie} between ${names.susie} and ${names.mark}.`,`Find ${names.poopsie} next to ${names.mark}, far from ${names.susie}.`][hide];
        case 2:
          if(ready())return `A ${marks[plan.pattern.at(-1)][0]}! ${names.mena}'s blanket is ready.`;
          return `${names.mena}'s blanket is missing a patch. What comes next?`;
        case 3:
          if(ready())return `${cap(nums[each])} ${words}${each===1?'':'s'} each! Everybody has the same.`;
          if(!stock())return 'Who has the fewest? Tap their plate to share.';
          return `Tap the plates. Give everyone the same number of ${words}s.`;
        case 4:return wearing==='poopsie'?`${names.poopsie}'s wearing ${names.mark}'s hat! Tap a friend.`:'Tap a friend to pass the hat.';
      }
    }
    function cluster(n,slots=n){
      return repeat(slots,i=>wrap('piece'+(i>=n?' pp-empty':''),plan.fruit));
    }
    function pick(){
      const {total,fruit,words}=plan;
      // Four servings leave two extra fruits of the other kind. Rotate
      // positions instead of IDs to keep a half-picked tree on reload.
      const mixed=four()&&total===4;
      const positions=total===2?[[32,12],[68,18]]:
        total===3?[[20,15],[50,8],[80,15]]:
        total===4&&!mixed?[[15,16],[38,3],[62,17],[85,6]]:
        [[11,17],[27,1],[42,19],[58,2],[73,18],[89,1]];
      const w=positions.length===6?16:24,h=positions.length===6?32:34;
      return orchard()+player('everly',at(3,50,29,47))+player('luna',at(68,50,29,47))+
        wrap('hamper',basket,at(30,47,40,47))+
        wrap('meter',cluster(state.picked.length,total))+
        positions.map((_,i)=>{
          if(state.picked.includes(i))return '';
          const [x,y]=positions[mixed?(i*5+state.round+2)%6:i];
          const image=i<total?fruit:(words==='apple'?pear:apple);
          return button('fruit',i,'Pick '+(image===apple?'an apple':'a pear'),image,at(x-w/2,y,w,h));
        }).join('');
    }
    function peek(){
      const {hide}=plan;
      return player('susie',at(10,9,28,48))+player('mark',at(62,9,28,48),true)+
        [basket,shrub,stump].map((prop,i)=>{
          const clue=i===hide&&(!four()||mistakes)?wrap('tail',bts?ears:tail):'';
          const pos=at(2+i*33,43,30,54);
          if(i===hide&&state.found)return wrap('found',player('poopsie'),pos);
          return button('hider',i,'Look behind the '+['basket','bush','stump'][i]+(clue?(bts?', bunny ears':', striped tail'):''),wrap('hide-box',clue+wrap('place',prop)),pos);
        }).join('');
    }
    function blanket(){
      const {pattern,choices}=plan;
      const patches=pattern.map((n,i)=>{
        const blank=i===pattern.length-1&&!state.finished;
        return wrap('patch'+(blank?' pp-blank':''),blank?'?':marks[n][1]);
      }).join('');
      const sample=pattern.slice(0,state.finished?pattern.length:-1).map(n=>marks[n][0]).join(', ');
      const offer=choices.map(i=>button('choice'+(mistakes>=2&&i===pattern.at(-1)?' pp-help':''),i,'Add '+marks[i][0],marks[i][1])).join('');
      return player('mena',at(31,0,38,37))+
        button('quilt','quilt','Hear the pattern. '+sample,patches)+
        (state.finished?wrap('ribbon',repeat(3,i=>marks[pattern[i]][1])):`<div class="pp-choices">${offer}</div>`);
    }
    function share(){
      const {guests,words}=plan;
      const dishes=guests.map((name,i)=>{
        const n=state.plates[i];
        const count=n+' '+words+(n===1?'':'s');
        const prop=player(name)+wrap('plate',wrap('pile',cluster(n))+`<b>${n}</b>`);
        return button('guest',i,names[name]+"'s plate, "+count,prop);
      }).join('');
      return wrap('cloth','')+`<div class="pp-plates">${dishes}</div>`+
        (stock()?wrap('tray',basket+cluster(stock())):wrap('balanced',ready()?svg('<path stroke="#fff9da" stroke-width="15" d="M20 46L44 72 82 26"/>'):'?'));
    }
    function finale(){
      const cast=bts?Object.keys(members):['susie','everly','mark','luna','poopsie','mena'];
      const dish=wrap('dish',cluster(plan.each));
      const feast=wrap('feast',juice+dish+(plan.guests.length===3?dish:basket)+dish+juice);
      return wrap('cloth','')+`<div class="pp-cast">${cast.map(n=>button('pal',n,'Give '+names[n]+' the hat',
        player(n,undefined,n===wearing))).join('')}</div>`+feast;
    }
    // Give proportions via JS so the same scene also works under style-src 'self'.
    function layout(){
      for(const el of scene.querySelectorAll('[data-box]:not([data-box=""])')){
        const [x,y,w,h]=el.dataset.box.split(',');
        Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
      }
    }
    function paint(){
      scene.dataset.page=state.page;
      scene.innerHTML=meadow(state.page)+[pick,peek,blanket,share,finale][state.page]();
      if(bts)for(const badge of scene.querySelectorAll('[data-pp-member]')){
        badge.prepend(BTSHouse.face(Number(badge.dataset.ppMember)));
      }
      layout();
      $('.pp-pages').innerHTML=repeat(5,i=>`<i class="${i<=state.page?'pp-read':''}"></i>`);
      next.hidden=!ready();
      next.innerHTML=state.page===4?again:arrow;
      next.setAttribute('aria-label',state.page===4?'New picnic':'Turn the page');
      instruction=prompt();
    }
    const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
    function bounce(node){
      if(node&&motion())node.animate([{translate:'0 0'},{translate:'0 -10%'},{translate:'0 0'}],{duration:310});
    }
    function fly(from,to){
      if(!motion()||!from||!to)return;
      const target=to.getBoundingClientRect();
      const dx=from.left+from.width/2-target.left-target.width/2,dy=from.top+from.height/2-target.top-target.height/2;
      const size=Math.min(from.width,from.height)/Math.max(1,Math.min(target.width,target.height));
      to.animate([{transform:`translate(${dx}px,${dy}px) scale(${size}) rotate(-12deg)`},
        {transform:`translate(${dx*.4}px,${dy*.5-28}px) scale(${(size+1)*.52}) rotate(8deg)`},
        {transform:'none'}],{duration:380,easing:'ease-out'});
    }
    function choose(b,keyboard,drop){
      const key=b.dataset.pick;
      if(key==='voice'){tell(instruction);return;}
      if(key==='next'){
        if(!ready())return;
        const won=state.page===3;
        if(state.page===4){
          state=restore({round:state.round+1});
          plan=lesson(state.round);wearing='poopsie';
        }else state.page++;
        mistakes=0;
        save();
        if(won)api.reward();
        paint();
        if(keyboard)scene.querySelector('button')?.focus();
        tell(instruction);return;
      }
      if(key==='quilt'){
        tell(plan.pattern.slice(0,state.finished?plan.pattern.length:-1).map(n=>marks[n][0]).join(', ')+(state.finished?'.':' ... ?'));
        return;
      }
      if(ready()&&state.page!==4){bounce(next);tell(instruction);return;}
      const i=Number(key);
      let line='',from=b.getBoundingClientRect(),to='';
      switch(state.page){
        case 0:
          if(i>=plan.total){
            bounce(b);
            const left=plan.total-state.picked.length;
            tell((plan.words==='apple'?'A pear!':'An apple!')+' We need '+nums[left]+' more '+plan.words+(left===1?'':'s')+'.');
            return;
          }
          state.picked.push(i);
          to='.pp-meter .pp-piece:nth-child('+state.picked.length+')';
          break;
        case 1:
          if(i!==plan.hide){
            if(four()&&mistakes===0){mistakes++;paint();bounce($('.pp-tail'));}
            else bounce(b);
            tell('Look for '+(bts?'bunny ears':'a tail')+' behind the '+['basket','bush','stump'][plan.hide]+'.');return;
          }
          state.found=true;break;
        case 2:
          if(i!==plan.pattern.at(-1)){
            mistakes++;bounce(b);
            const shapes=plan.pattern.slice(0,-1).map(n=>marks[n][0]);
            if(mistakes>=2)$('[data-pick="'+plan.pattern.at(-1)+'"]').classList.add('pp-help');
            tell(mistakes===1?shapes.join(', ')+'. What comes next?':'Try the '+marks[plan.pattern.at(-1)][0]+'.');
            return;
          }
          state.finished=true;to='.pp-patch:last-child';break;
        case 3:{
          // Once the basket is empty, tapping a smallest pile transfers one
          // from a largest pile. The total stays fixed and the spread shrinks.
          const piles=state.plates,full=piles.indexOf(Math.max(...piles));
          let src=$('.pp-tray .pp-piece:last-child');
          if(stock()===0){
            if(piles[i]!==Math.min(...piles)){
              const least=piles.indexOf(Math.min(...piles));
              bounce($('[data-pick="'+least+'"] .pp-plate'));
              tell('Give one to '+names[plan.guests[least]]+'.');return;
            }
            src=$('[data-pick="'+full+'"] .pp-piece:last-child');
            piles[full]--;
          }
          from=src?.getBoundingClientRect();
          piles[i]++;
          to='[data-pick="'+i+'"] .pp-piece:last-child';
          if(stock())line=cap(nums[piles[i]])+' for '+names[plan.guests[i]]+'.';
          break;
        }
        case 4:
          from=$('.pp-hat').getBoundingClientRect();
          wearing=key;to='.pp-hat';
          line=bts?{
            everly:"RM! Is that a hat or a tiny museum?",
            mark:"One giant hat for Jin, The Astronaut!",
            mena:"SUGA! Is that a hat or a cat bed?",
            luna:"j-hope! Hope it fits!",
            susie:"Jimin! Can a mochi wear a hat?",
            wave:"V! I purple your hat!",
            poopsie:"Jung Kook! Is there room for bunny ears?"
          }[key]:{
            luna:`${names.luna}! Can you balance a sock on your head?`,
            mark:`${names.mark}! Where did you get that hat?`,
            susie:`${names.susie}! What else could be a hat?`,
            everly:`I'm ${names.everly}! Let's trade hats.`,
            poopsie:"Poopsie! Can you purr like a cat?",
            mena:"Mena! How would you put on a hat with a trunk?"
          }[key];
          break;
      }
      api.pass();
      if(state.page!==4)save();
      paint();
      if(to)fly(drop||from,$(to));
      if(!bts&&state.page===1)bounce($('.pp-found'));
      if(ready()&&state.page!==4)bounce(next);
      if(keyboard){
        const target=ready()&&state.page!==4?next:scene.querySelector('[data-pick="'+key+'"]')||scene.querySelector('button');
        target?.focus();
      }
      tell(line||instruction);
    }
    // Touching a fruit or patch is enough. A child who tries dragging it
    // gets to carry it. Plates and friends accept drops anywhere on the body.
    let drag,handled;
    root.onpointerdown=e=>{
      if(drag||e.button!==0||!e.isPrimary)return;
      handled=null;
      const source=e.target.closest('.pp-fruit,.pp-choice,.pp-tray .pp-piece,.pp-pal');
      if(!source)return;
      const hat=source.querySelector('.pp-hat');
      if(source.matches('.pp-pal')&&!hat)return;
      const piece=hat||source.querySelector('svg');
      source.setPointerCapture(e.pointerId);
      drag={source,piece,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
    };
    root.onpointermove=e=>{
      if(e.pointerId!==drag?.id)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.moved&&Math.hypot(dx,dy)<7)return;
      drag.moved=true;
      drag.source.classList.add('pp-lift');
      drag.piece.style.translate=dx+'px '+dy+'px';
    };
    root.onpointerup=root.onpointercancel=root.onlostpointercapture=e=>{
      if(e.pointerId!==drag?.id)return;
      const {source,piece,moved}=drag;
      drag=null;
      if(!moved)return;
      const from=piece.getBoundingClientRect();
      source.classList.remove('pp-lift');
      piece.style.translate='';
      if(e.type!=='pointerup')return;
      handled=source;
      let target=source;
      if(state.page>=3){
        target=[...scene.querySelectorAll('.pp-guest,.pp-pal')].find(el=>{
          const box=el.getBoundingClientRect();
          return e.clientX>=box.left-6&&e.clientX<=box.right+6&&e.clientY>=box.top-8&&e.clientY<=box.bottom+8;
        });
      }
      if(target)choose(target,false,from);
    };
    // Some touch browsers omit the simulated click just after a fling.
    // Let a deliberate tap on the arrow turn the page on release.
    next.onpointerup=e=>{
      if(e.pointerType==='touch'&&e.isPrimary&&!drag&&document.elementFromPoint(e.clientX,e.clientY)===next){
        handled=next;
        choose(next,false);
      }
    };
    root.onclick=e=>{
      const target=e.target.closest('button[data-pick]');
      if(drag||e.detail&&handled===target)return;
      if(target&&root.contains(target))choose(target,e.detail===0);
    };
    paint();tell(instruction);
    host.hint=()=>{
      if(ready()&&state.page!==4){ABCFamily.point(next);return;}
      const pick=i=>scene.querySelector('[data-pick="'+i+'"]');
      const targets=[()=>scene.querySelector('[data-pick]'),()=>pick(plan.hide),
        ()=>pick(plan.pattern.at(-1)),()=>pick(state.plates.indexOf(Math.min(...state.plates))),()=>pick('poopsie')];
      ABCFamily.point(targets[state.page]());
      tell(instruction);
    };
    return ()=>{root.onclick=null;root.remove();api.stop();};
  }
  return {mount};
})();
