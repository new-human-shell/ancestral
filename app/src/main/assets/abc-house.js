/* ABC House. The same bitmap drives both the faded paper and the check.
   Sound clips and outlines live in the app. No microphone, network or login. */
'use strict';
window.ABCHouse=(()=>{
  const meaning=[
    ['First words',ABCCards.slice(0,36)],
    ['Kangxi',ABCCards.filter(c=>c[3]!=='H')],
    ['Heisig-style',ABCCards.filter(c=>c[3]!=='K')]
  ];
  const side=112,minAccuracy=.74,prize='Hooray! You earned some tickets!';
  const key='abcHouse';
  let decks=meaning;
  let dialog,book,deck,card,mask,near,pen,won,down,travel,last,savedFocus,owner,beforeStroke,onTrack;
  const $=id=>dialog.querySelector('#abc-'+id);
  const current=()=>decks[deck][1][card];
  const sound=()=>decks!==meaning;
  const glyph=ch=>sound()?ch:(book.traditional?window.ABCTraditional:window.ABCSimplified)?.[ch]||ch;
  const font=index=>sound()?'"'+decks[index][3]+'"':book.traditional?
    '"Ancestral Traditional","Ancestral Practice"':'"Ancestral Practice","Ancestral Traditional"';
  const lang=index=>sound()?decks[index][2]:(book.traditional?'zh-Hant':'zh-Hans');
  const stamps=new Set([...ABCCards,...ABCAlphabet.decks.flatMap(d=>d[1])].map(row=>row[0]));
  const player=()=>FarmLife.keyFor(FarmLife.profile,FarmLife.visiting);
  const voices={};
  let audio,turn=0,voice,resetGames;
  function stop(){
    turn++;
    ABCAlphabet.stop();
    if(voice){voice.stop();voice=null;}
  }
  function load(language){
    if(!voices[language]){
      voices[language]=new Promise((resolve,reject)=>{
        const s=document.createElement('script');
        s.src='abc-'+language+'.js';
        s.onload=()=>resolve(window.ABCSounds[language]);
        s.onerror=()=>{delete voices[language];reject(Error(language));};
        document.head.append(s);
      });
    }
    return voices[language];
  }
  window.ABCSounds={};
  async function say(...list){
    stop();
    const id=turn;
    try{
      audio??=new AudioContext();
      await audio.resume();
      let previous;
      for(const [language,word] of list){
        // Leave a whole second after the last clip ends. A fresh tap or
        // leaving the room cancels the rest of the old phrase.
        if(previous&&previous!==language){
          await new Promise(resolve=>setTimeout(resolve,1000));
          if(id!==turn)return;
        }
        previous=language;
        const clips=await load(language);
        if(id!==turn)return;
        const bytes=Uint8Array.from(atob(clips[word]),c=>c.charCodeAt(0));
        const buffer=await audio.decodeAudioData(bytes.buffer);
        if(id!==turn)return;
        window.FarmScore?.duck(buffer.duration*1000+300);
        const src=voice=audio.createBufferSource();
        src.buffer=buffer;src.connect(audio.destination);
        await new Promise(resolve=>{src.onended=resolve;src.start();});
        if(id!==turn)return;
        voice=null;
      }
    }catch{if(id===turn)$('message').textContent='Tap a word to hear it again.';}
  }
  const english=()=>['english',current()[1]],chinese=()=>['mandarin',current()[2]];
  function listen(which='both',prompt=false){
    if(sound()){
      stop();
      ABCAlphabet.speak(deck,current(),()=>{if(!prompt)$('message').textContent='No voice installed';});
    }else if(which==='both')say(english(),chinese(),...(prompt&&!book.tickets?[['english','Trace the shape.']]:[]));
    else say(which==='english'?english():chinese());
  }
  // Integer raster coordinates keep finger tolerance independent of screen size.
  function pixels(ctx){
    const rgba=ctx.getImageData(0,0,side,side).data;
    const bits=new Uint8Array(side*side);
    for(let i=0;i<bits.length;i++)bits[i]=+(rgba[i*4+3]>96);
    return bits;
  }
  function spread(bits,radius){
    // Two sliding windows, including the boundaries of the paper.
    function pass(src,step,stride){
      const out=new Uint8Array(bits.length);
      for(let j=0;j<side;j++){
        let hits=0;
        const start=j*stride;
        for(let i=-radius;i<side;i++){
          const add=i+radius,remove=i-radius-1;
          if(add<side)hits+=src[start+add*step];
          if(remove>=0)hits-=src[start+remove*step];
          if(i>=0)out[start+i*step]=+(hits>0);
        }
      }
      return out;
    }
    return pass(pass(bits,1,side),side,1);
  }
  function guide(){
    const ctx=$('guide').getContext('2d',{willReadFrequently:true});
    ctx.clearRect(0,0,side,side);
    ctx.font='112px '+font(deck);
    const ch=glyph(current()[0]),m=ctx.measureText(ch);
    const w=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
    const scale=Math.min(.94,86/Math.max(w,h));
    ctx.save();ctx.translate(side/2,side/2);ctx.scale(scale,scale);
    ctx.fillStyle='#b4c8c1';ctx.fillText(ch,m.actualBoundingBoxLeft-w/2,m.actualBoundingBoxAscent-h/2);ctx.restore();
    mask=pixels(ctx);near=spread(mask,6);
    $('ink').setAttribute('aria-label','Trace '+ch+' · '+current()[1]+(sound()?'':' · '+current()[2]));
  }
  function result(){
    const ink=pixels(pen),filled=spread(ink,5);
    let stamped=0,good=0,count=0,hits=0;
    for(let i=0;i<mask.length;i++){
      if(mask[i]){count++;hits+=filled[i];}
      if(ink[i]){stamped++;good+=near[i];}
    }
    const coverage=hits/Math.max(1,count),accuracy=good/Math.max(1,stamped);
    // A filled square or repeated zigzags can cover an entire dense character.
    const scribble=stamped>Math.max(700,count*2.6)||travel>Math.max(120,count*.74);
    // Keep the generous check for a child who asks us to look. Automatic
    // credit waits for every part of the outline, in any order, within the
    // same finger-width margin. Three strokes of 木 can already reach 80%.
    const pass=coverage>=.80&&accuracy>=minAccuracy&&!scribble;
    return {coverage,accuracy,pass,complete:pass&&hits===count,reset:scribble||accuracy<.55};
  }
  function point(e){
    const r=$('ink').getBoundingClientRect();
    return [(e.clientX-r.left)*side/r.width,(e.clientY-r.top)*side/r.height];
  }
  function stroke(e){
    const pt=point(e);
    if(!last)last=pt;
    travel+=Math.hypot(pt[0]-last[0],pt[1]-last[1]);
    pen.beginPath();pen.moveTo(...last);pen.lineTo(...pt);pen.stroke();
    last=pt;
  }
  function draw(e){
    if(e.pointerId!==down)return;
    e.preventDefault();
    for(const sample of e.getCoalescedEvents?.()||[])stroke(sample);
    stroke(e);
  }
  function begin(e){
    if(won||down!==null||e.button!==0||!mask)return;
    beforeStroke={ink:pen.getImageData(0,0,side,side),travel};
    down=e.pointerId;e.currentTarget.setPointerCapture(down);last=null;
    draw(e);
  }
  function undoStroke(){
    pen.putImageData(beforeStroke.ink,0,0);
    travel=beforeStroke.travel;
  }
  function reward(){
    if(won)return;
    won=true;
    book.tickets+=3;
    if(!book.stamps.includes(current()[0]))book.stamps.push(current()[0]);
    save();
    dialog.classList.add('won');
    $('message').textContent='Hooray! +3 tickets';
    $('again').textContent='Again';
    $('submit').disabled=true;
    $('progress').value=1;
    celebrate();
  }
  function submit(){
    if(won||down!==null||!mask)return;
    const score=result();
    if(score.pass)return reward();
    const retry=score.reset&&score.coverage>0;
    $('message').textContent=retry?'Tap Erase to try again':'Keep tracing the gray lines';
    $('erase').classList.toggle('suggest',retry);
    say(['english',retry?'Try again!':'Keep going!']);
  }
  function finish(e){
    if(e.pointerId!==down)return;
    if(e.type==='pointerup')draw(e);
    down=null;last=null;
    if(e.type!=='pointerup')return undoStroke();
    const score=result();
    if(score.complete)return reward();
    if(onTrack&&(score.reset||score.accuracy<minAccuracy)){
      // A stray swipe should not spoil the work already on the page.
      // Keep the good strokes and their progress, including after a turn.
      undoStroke();
    }else{
      onTrack=score.coverage>0&&score.accuracy>=minAccuracy&&!score.reset;
      $('progress').value=Math.min(.94,score.coverage*score.accuracy);
    }
    $('message').textContent='Trace the gray lines';
    $('erase').classList.remove('suggest');
  }
  function celebrate(words=[],cheer=['celebrate',prize]){
    say(...words,cheer);
    if(audio?.state==='running'){
      for(const [i,hz] of [523,659,784].entries()){
        const note=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.09;
        note.frequency.value=hz;note.type='triangle';
        note.connect(gain);gain.connect(audio.destination);
        gain.gain.setValueAtTime(.12,t);gain.gain.exponentialRampToValueAtTime(.001,t+.22);
        note.start(t);note.stop(t+.23);
      }
    }
  }
  function clear(){
    down=null;travel=0;last=null;won=false;onTrack=false;
    pen.clearRect(0,0,side,side);pen.lineCap='round';pen.lineJoin='round';
    pen.lineWidth=7.8;pen.strokeStyle='#177b86';
    dialog.classList.remove('won');
    $('progress').value=0;$('again').textContent='Erase';
    $('submit').disabled=false;
    $('message').textContent='Trace with your finger';
    $('erase').classList.remove('suggest');
  }
  function save(){
    $('total').textContent=book.tickets;
    // Keep the original deck and card fields for existing Meaning saves.
    if(sound()){book.soundDeck=deck;book.soundCard=card;}
    else{book.deck=deck;book.card=card;}
    if(owner===player())FarmLife.set(key,{...book});
  }
  function selectSection(id){
    decks=id==='sound'?ABCAlphabet.decks:meaning;
    book.section=sound()?'sound':'meaning';
    const index=sound()?book.soundDeck:book.deck;
    deck=Number.isInteger(index)&&decks[index]?index:0;
    const page=sound()?book.soundCard:book.card;
    card=Number.isInteger(page)&&decks[deck][1][page]?page:0;
    for(const b of $('sections').children)b.setAttribute('aria-pressed',String(b.dataset.section===book.section));
  }
  function changeSection(id){
    if(!$('library').hidden){
      if(id!==book.section){selectSection(id);show(card,false);}
      library();return;
    }
    if(id===book.section)return library();
    selectSection(id);show(card);
  }
  function show(index,speak=true){
    const len=decks[deck][1].length;
    card=(index+len)%len;
    $('library').hidden=true;$('practice').hidden=!$('play').hidden;
    $('actions').prepend($('sections'));
    $('library').replaceChildren();
    $('exit').setAttribute('aria-label','Return to Ancestral');
    $('cards').setAttribute('aria-pressed','false');
    const [ch,en,zh]=current();
    $('word').textContent=en;
    $('sound').textContent=sound()?'':zh;
    $('character').textContent=glyph(ch);
    $('character').style.fontFamily=font(deck);
    $('character').lang=lang(deck);
    $('listen-label').textContent=sound()?'Hear name':'Hear both';
    $('number').textContent=(card+1)+' / '+len;
    $('lesson').textContent=decks[deck][0];
    clear();guide();save();
    if(speak)listen('both',true);
  }
  function library(which=deck){
    stop();down=null;
    $('practice').hidden=true;
    const shelf=$('library');
    shelf.hidden=false;
    $('exit').setAttribute('aria-label','Back to the alphabet');
    $('cards').setAttribute('aria-pressed','true');
    const sections=$('sections');
    shelf.innerHTML='<div class="abc-tabs"></div><div class="abc-picks"></div>';
    const [tabs,tiles]=shelf.children;
    shelf.prepend(sections);
    shelf.classList.toggle('abc-letters',sound());
    if(!sound()){
      const forms=document.createElement('div');
      forms.className='abc-forms';
      for(const [label,traditional] of [['Simplified',false],['Traditional',true]]){
        const b=document.createElement('button');b.type='button';
        b.id='abc-'+label.toLowerCase();b.textContent=label;
        b.setAttribute('aria-pressed',String(book.traditional===traditional));
        b.onclick=()=>{
          if(book.traditional===traditional)return;
          book.traditional=traditional;show(card,false);library(which);
        };
        forms.append(b);
      }
      tabs.before(forms);
    }
    decks.forEach(([name,words],i)=>{
      const b=document.createElement('button');b.type='button';
      b.textContent=name+' · '+words.length;
      b.setAttribute('aria-pressed',String(i===which));
      b.onclick=()=>library(i);
      tabs.append(b);
    });
    decks[which][1].forEach(([ch,en,zh],i)=>{
      const b=document.createElement('button');b.type='button';
      b.innerHTML='<span></span><small></small><em></em>';
      b.children[0].lang=lang(which);b.children[0].style.fontFamily=font(which);
      b.children[0].textContent=glyph(ch);b.children[1].textContent=en;b.children[2].textContent=sound()?'':zh;
      if(book.stamps.includes(ch))b.classList.add('done');
      b.onclick=()=>{deck=which;show(i);};
      tiles.append(b);
    });
    if(which===deck)tiles.children[card].scrollIntoView({block:'nearest'});
  }
  function back(){
    if(window.ABCCats?.back()||window.ABCDuel?.back())return true;
    if(!dialog?.open)return false;
    if(!$('library').hidden){
      $('actions').prepend($('sections'));
      $('library').hidden=true;$('practice').hidden=false;$('library').replaceChildren();
      $('exit').setAttribute('aria-label','Return to Ancestral');
      $('cards').setAttribute('aria-pressed','false');
    }else{
      stop();down=null;dialog.close();
      if(FarmGame.isOpen())FarmGame.pause(false);
      savedFocus?.focus?.({preventScroll:true});
    }
    return true;
  }
  // A little meadow behind the slate, painted in game pixels at any aspect ratio.
  function meadow(){
    if(!dialog?.open)return;
    const field=$('field'),w=field.width=Math.round(field.clientWidth/3),h=field.height=Math.round(field.clientHeight/3);
    const {rect:r,ellipse:o,poly:f}=FarmArt.brush(field.getContext('2d'));
    const ground=Math.floor(.82*h);
    for(let i=0;i<5;i++)r(0,h*i/5,w,h/5+1,['#76c5e6','#8ad6eb','#a2e0ed','#b9eee9','#ffedb5'][i]);
    const cloud=(x,y)=>{
      for(const off of [2,0]){
        const c=off?'#b6e4f2':'#fffae6';
        r(x,y+off,27,3,c);r(x+4,y-3+off,19,4,c);r(x+8,y-6+off,8,3,c);
      }
    };
    for(let x=-8;x<w;x+=82)cloud(x,Math.round(h*.17)+x%13);
    for(let x=35;x<w;x+=104)cloud(x,Math.round(h*.39)-x%14);
    for(let x=-15;x<w+80;x+=62){
      o(x,ground,49,Math.round(h*.18)+x%7,'#72bcb5');
      o(x-8,ground+2,37,Math.round(h*.14),'#83cfac');
    }
    for(let x=-12;x<w+32;x+=17){
      const y=ground+2-x%5;
      o(x,y,15,11,'#479981');o(x,y-3,14,10,'#86c66d');o(x-4,y-7,8,7,'#addb71');
    }
    r(0,ground,w,h,'#9ed065');r(0,ground,w,2,'#e4e97f');
    for(let x=0;x<w;x+=26){
      r(x+5,ground-6,3,7,'#bf8959');r(x+5,ground-7,2,7,'#ffdf9e');
      r(x,ground-4,26,2,'#f7cd88');r(x,ground-4,26,1,'#fff5ba');
    }
    function tree(x,y){
      r(x-2,y-19,5,19,'#814e42');r(x-1,y-12,2,12,'#b76c43');
      for(const [a,b] of [[-5,0],[5,0],[0,-8]]){
        o(x+a,y-18+b,8,10,'#306e68');o(x+a,y-20+b,8,9,'#449967');
        o(x+a-1,y-23+b,6,6,'#80bc57');o(x+a-2,y-25+b,4,3,'#b5d759');
        r(x+a-2,y-20+b,2,2,'#fe7652');
      }
    }
    for(let x=5;x<w;x+=89)tree(x,ground+3);
    const x=w-43,y=ground;
    r(x,y-23,29,23,'#9a5147');r(x+1,y-22,27,21,'#ffe3a0');
    r(x+21,y-37,5,12,'#994056');r(x+21,y-37,3,12,'#f09665');
    for(let i=0;i<16;i++){
      r(x+11-i,y-38+i,7+i*2,2,'#803e4f');
      r(x+12-i,y-38+i,4+i*2,1,i%4?'#dc584d':'#ff9670');
    }
    r(x+11,y-14,7,14,'#80464c');r(x+12,y-13,5,13,'#328480');r(x+12,y-7,1,1,'#ffca59');
    for(const a of [3,20]){
      r(x+a,y-17,6,7,'#935150');r(x+a+1,y-16,4,5,'#86daed');r(x+a+1,y-16,1,5,'#fff1bf');
      r(x+a-1,y-10,8,1,'#d6704c');
    }
    f([[x+13,y],[x+16,y],[x+27,h],[x-15,h]],'#f6d284');
    for(let i=0;i<w/2;i++){
      const a=i*67%w,b=ground+4+(i*29%Math.max(1,h-ground-4));
      if(a>x-7&&a<x+22)continue;
      r(a,b,3,1,'#78b558');r(a+2,b-1,1,1,'#78b558');
      if(i%5===0){r(a,b-2,1,2,'#398165');r(a-1,b-3,3,2,i%2?'#fff8ce':'#ff9264');r(a,b-3,1,1,'#f7b331');}
    }
  }
  const speaker='<i class="abc-speaker" aria-hidden="true"></i>';
  function build(){
    dialog=document.createElement('dialog');dialog.id='abc-house';dialog.setAttribute('aria-label','ABC House');
    dialog.innerHTML=`
      <canvas id="abc-field" aria-hidden="true"></canvas>
      <div class="abc-top">
        <button id="abc-exit" aria-label="Return to Ancestral"><i class="abc-left"></i></button>
        <div class="abc-title"><b>A</b><b>B</b><b>C</b> House</div>
        <button id="abc-together">Play together</button>
        <div class="abc-bank" title="Tickets"><i></i><span id="abc-total"></span><small> tickets</small></div>
      </div>
      <div id="abc-rooms" role="navigation" aria-label="ABC House games"></div>
      <div id="abc-play" hidden></div>
      <div id="abc-practice">
        <div class="abc-board">
          <div class="abc-paper">
            <canvas id="abc-guide" width="112" height="112" aria-hidden="true"></canvas>
            <canvas id="abc-ink" width="112" height="112"></canvas>
            <div class="abc-stars" aria-hidden="true">★　★　★</div>
          </div>
        </div>
        <div class="abc-actions" id="abc-actions">
          <div id="abc-sections" aria-label="Learn the Alphabet" role="group">
            <button id="abc-sound-tab" data-section="sound">Sound</button>
            <button id="abc-meaning-tab" data-section="meaning">Meaning</button>
          </div>
          <button id="abc-cards" aria-label="Choose a card" aria-pressed="false"><i></i>
            <span id="abc-lesson"></span><span id="abc-number"></span></button>
          <div class="abc-words">
            <button id="abc-english">${speaker}<span id="abc-word"></span></button>
            <button id="abc-mandarin">${speaker}<span id="abc-character" lang="zh-CN"></span><span id="abc-sound"></span></button>
          </div>
          <button id="abc-listen">${speaker}<span id="abc-listen-label">Hear both</span></button>
        </div>
        <div class="abc-feedback">
          <span id="abc-message" role="status"></span>
          <progress id="abc-progress" value="0" max="1" aria-label="Tracing progress"></progress>
        </div>
        <div class="abc-controls">
          <button id="abc-prev" aria-label="Previous card"><i class="abc-left"></i></button>
          <button id="abc-erase"><i></i><span id="abc-again">Erase</span></button>
          <button id="abc-submit"><i aria-hidden="true"></i>Submit</button>
          <button id="abc-next">Next<i class="abc-right"></i></button>
        </div>
      </div>
      <div id="abc-library" hidden></div>`;
    document.body.append(dialog);
    resetGames=ABCPlay.attach($('rooms'),$('play'),{
      say,save,
      cats(){
        if(!$('library').hidden)back();
        stop();down=null;last=null;
        ABCCats.open(dialog,book,save);
      },
      switchTo(id){
        if(!$('library').hidden)back();
        stop();down=null;last=null;
        $('practice').hidden=id!=='trace';
        if(id==='trace')listen('both',true);
      },
      award(words,cheer){
        book.tickets+=3;save();celebrate(words,cheer);
      }
    });
    pen=$('ink').getContext('2d',{willReadFrequently:true});
    const canvas=$('ink');
    canvas.onpointerdown=begin;canvas.onpointermove=draw;
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=finish;
    // WebView may suppress the next click after a quick swipe. Handle touch
    // releases on the fixed controls, leaving the scrolling picker native.
    for(const b of $('practice').querySelectorAll('button')){
      let release=-Infinity;
      b.addEventListener('pointerup',e=>{
        if(e.pointerType!=='touch'||down!==null)return;
        release=performance.now();
        if(b.contains(document.elementFromPoint(e.clientX,e.clientY)))b.click();
      });
      b.addEventListener('click',e=>{
        if(e.detail&&e.pointerType!=='mouse'&&performance.now()-release<500)e.stopImmediatePropagation();
      },true);
    }
    dialog.oncontextmenu=e=>e.preventDefault();
    dialog.oncancel=e=>{e.preventDefault();back();};
    $('exit').onclick=back;
    $('together').onclick=()=>{stop();ABCDuel.invite();};
    $('cards').onclick=()=>library();
    for(const b of $('sections').children)b.onclick=()=>changeSection(b.dataset.section);
    $('english').onclick=()=>listen('english');
    $('mandarin').onclick=()=>listen('mandarin');
    $('listen').onclick=()=>listen();
    $('prev').onclick=()=>show(card-1);
    $('next').onclick=()=>show(card+1);
    $('erase').onclick=()=>{stop();clear();};
    $('submit').onclick=submit;
    new ResizeObserver(meadow).observe(dialog);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  }
  async function open(){
    if(dialog?.open)return;
    if(!dialog)build();
    savedFocus=document.activeElement;
    owner=player();
    const saved=FarmLife.get(key,{});
    book={tickets:Number.isSafeInteger(saved?.tickets)&&saved.tickets>0?saved.tickets:0,
      stamps:Array.isArray(saved?.stamps)?saved.stamps.filter(c=>stamps.has(c)):[],
      deck:saved?.deck,card:saved?.card,soundDeck:saved?.soundDeck,soundCard:saved?.soundCard,
      traditional:saved?.traditional===true};
    book.kittens=saved?.kittens;
    book.rounds={};
    for(const id of ['count','find','twins','build','puppies']){
      const value=saved?.rounds?.[id];
      if(Number.isSafeInteger(value)&&value>=0)book.rounds[id]=value;
    }
    book.language=['english','mandarin'].includes(saved?.language)?saved.language:'both';
    resetGames(book);$('practice').hidden=false;
    selectSection(saved?.section);
    FarmGame.pause(true);
    dialog.showModal();meadow();
    mask=null;
    const fonts=new Set(['Ancestral Practice','Ancestral Traditional',...ABCAlphabet.decks.map(d=>d[3])]);
    const ready=Promise.allSettled([...fonts].map(f=>document.fonts.load('112px "'+f+'"')));
    // Unlock audio during the original touch, including on Android WebView.
    listen('both',true);
    await ready;
    if(dialog.open)show(card,false);
  }
  function shortcut(head){
    const brand=head.querySelector('.farm-brand');
    let button=head.querySelector('#abc-shortcut');
    const luna=FarmLife.role==='luna';
    if(!button&&luna){
      button=document.createElement('button');
      button.id='abc-shortcut';button.type='button';
      button.setAttribute('aria-label','Play ABC House');
      button.append(FarmABCTablets.makeStamp());
      button.onclick=open;
      brand.prepend(button);
    }
    if(button)button.hidden=!luna;
    brand.classList.toggle('abc-player',luna);
  }
  return {open,back,shortcut,say,stop};
})();
