/* ABC House. The same bitmap drives both the faded paper and the check.
   Sound clips and outlines live in the app. No microphone, network or login. */
'use strict';
window.ABCHouse=(()=>{
  const chineseDecks=[
    ['First words',ABCCards.slice(0,36)],
    ['Kangxi',ABCCards.filter(c=>c[3]!=='H')],
    ['Heisig-style',ABCCards.filter(c=>c[3]!=='K')]
  ];
  const side=112,prize='Hooray! You earned some tickets!';
  // Revisit familiar marks in new combinations without changing the old decks.
  const combinations=Array.from('林森本木日月明晶口唱门问间人从众山石岩火炎水上中下四五六七八九十马鸟鱼车风猫树好妈爸',
    ch=>ABCCards.find(row=>row[0]===ch)).filter(Boolean);
  const nextDecks=[['Word families',combinations],...chineseDecks];
  // Margins are measured on the same 112px canvas at every display size.
  // Submit forgives short tips. Even the oldest level allows a finger to
  // wobble, lift and retrace. The writing rules are separate from the decks.
  function tolerance(age){
    const step=Math.max(0,Math.min(age-3,4));
    return {margin:9-Math.ceil(step/2),reach:step?6:7,coverage:step ? .75 : .68,
      accuracy:.76+.025*step,complete:step ? .98 : .965,line:.39+.035*step,
      drift:10-step,ink:1.58-.04*step,distance:.224-.008*step};
  }
  let edition='abcHouse',level=3,key=edition,meaning=chineseDecks,decks=meaning;
  const bts=()=>edition==='btsHouse';
  const title=()=>bts()?'BTS House':'ABC House';
  let dialog,book,deck,card,mask,near,pen,won,down,travel,last,savedFocus,owner,beforeStroke,onTrack;
  let rule,lines,segments,anchor;
  // A few unfinished pages stay in memory for this player. Keep ink out of saves.
  const drafts=new Map();
  const pageKey=()=>[key,book.section,deck,card,glyph(current()[0])].join('/');
  const $=id=>dialog.querySelector('#abc-'+id);
  const current=()=>decks[deck][1][card];
  const sound=()=>decks!==meaning;
  const hanzi=ch=>(book.traditional?window.ABCTraditional:window.ABCSimplified)?.[ch]||ch;
  const glyph=ch=>sound()||bts()?ch:hanzi(ch);
  const font=index=>sound()||bts()?'"'+decks[index][3]+'"':book.traditional?
    '"Ancestral Traditional","Ancestral Practice"':'"Ancestral Practice","Ancestral Traditional"';
  const lang=index=>sound()||bts()?decks[index][2]:(book.traditional?'zh-Hant':'zh-Hans');
  const stamps=new Set([...ABCCards,...ABCAlphabet.decks.flatMap(d=>d[1])].map(row=>row[0]));
  const player=()=>FarmLife.keyFor(FarmLife.profile,FarmLife.visiting);
  const voices={};
  let audio,turn=0,voice,resetGames,porch,shop,spoken,nativeSpeech=false;
  const everly=new Map([
    ["Hi, I'm Everly! Let's pick two apples for our picnic.",'picnic'],
    ['Hi Luna! Let’s play!','luna'],
    ['Hi! I’m Everly. Let’s play!','play']
  ]);
  // Fixed greetings are packaged, variable prompts use an installed local voice.
  function speak(text,preferBritish=false,person){
    stop();
    if(!dialog?.open||document.hidden||!text)return;
    const line=String(text).slice(0,500);
    music?.duck(Math.min(9500,500+line.length*70));
    if(!person&&line==='How many carrots did you add?')return familyLine(ABCFamily.speaker(),line,'added');
    if(everly.has(line))return say(['everly',everly.get(line)]);
    try{
      if(window.AncestralNative?.speakQuest){
        nativeSpeech=true;
        const part=person?'abc'+person[0].toUpperCase()+person.slice(1):preferBritish?'abcPig':'abc';
        AncestralNative.speakQuest(part,line);
        return;
      }
      const synth=window.speechSynthesis;
      const local=synth?.getVoices().filter(v=>v.localService&&/^en[-_]/i.test(v.lang));
      const v=(preferBritish&&local?.find(v=>/^en[-_]GB/i.test(v.lang)))||local?.[0];
      if(!v)return;
      const u=spoken=new SpeechSynthesisUtterance(line);
      u.voice=v;u.lang=v.lang;u.rate=.87;u.pitch=1.09;
      if(person)window.FamilyVoices?.local(u,person,local);
      u.onend=u.onerror=()=>{if(spoken===u)spoken=null;};
      window.FarmScore?.duck(Math.min(9500,500+line.length*70));
      synth.speak(u);
    }catch{spoken=null;}
  }
  // The same idea may be spoken by either parent. Match the actual words
  // so edited cards never play a recording of a previous prompt.
  function familyLine(person,line,idea){
    if(!dialog?.open||document.hidden||!line)return;
    if(!bts()&&$('parent-voices').checked&&person){
      if(person==='jason'||person==='mei')return say(['parents',line,person,idea]);
      if(!idea||window.AncestralNative?.speakQuest||window.speechSynthesis?.getVoices().some(v=>v.localService&&/^en[-_]/i.test(v.lang)))
        return speak(line,false,person);
    }
    return idea?say(['family-voice',idea]):speak(line);
  }
  function stop(){
    turn++;
    ABCAlphabet.stop();
    window.ABCKorean?.stop();
    if(nativeSpeech){nativeSpeech=false;window.AncestralNative?.stopQuestVoice?.();}
    if(spoken){spoken=null;window.speechSynthesis?.cancel();}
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
      if(id!==turn)return;
      let previous;
      for(const [language,word,person] of list){
        // Leave a whole second after the last clip ends. A fresh tap or
        // leaving the room cancels the rest of the old phrase.
        if(previous&&previous!==language){
          await new Promise(resolve=>setTimeout(resolve,1000));
          if(id!==turn)return;
        }
        previous=language;
        if(language==='korean'||language==='korean-en'||language==='speech'){
          const locale=language==='korean'?'ko-KR':'en-US';
          if(!window.ABCKorean){speak(word);return;}
          music?.duck(Math.min(8000,700+word.length*110));
          const ok=await ABCKorean.speak(word,locale);
          if(id!==turn)return;
          if(!ok&&bts()&&dialog.dataset.activity==='trace'&&language!=='speech')
            $('message').textContent=ABCKorean.notice(locale);
          continue;
        }
        // Keep imported recordings on the device. Load the built-in pack
        // only on a parent turn that has no matching custom recording.
        let clip;
        if(language==='parents'){
          clip=window.FamilyVoices?.clip('abc',person,word)??(await load('parents'))[person]?.[word];
        }else{
          clip=(await load(language))[word];
        }
        if(id!==turn)return;
        if(language.startsWith('pig-')&&!clip)return speak(word,true);
        if(!clip)throw Error('Missing audio clip');
        const bytes=Uint8Array.from(atob(clip),c=>c.charCodeAt(0));
        const buffer=await audio.decodeAudioData(bytes.buffer);
        if(id!==turn)return;
        music?.duck(buffer.duration*1000+300);
        window.FarmScore?.duck(buffer.duration*1000+300);
        const src=audio.createBufferSource();
        src.buffer=buffer;src.connect(audio.destination);
        await new Promise(resolve=>{src.onended=resolve;src.start();voice=src;});
        if(id!==turn)return;
        voice=null;
      }
    }catch{
      if(id!==turn)return;
      // A first visit can lose the network before the offline pack arrives.
      const [pack,caption,person,idea]=list[0]||[];
      if(pack==='parents')return idea?say(['family-voice',idea]):speak(caption,false,person);
      if(pack?.startsWith('pig-'))speak(caption,true);
      else $('message').textContent='Tap a word to hear it again.';
    }
  }
  const english=()=>['english',current()[1]],chinese=()=>['mandarin',current()[2]];
  function readLetter(index,row,prompt=false){
    stop();
    music?.duck(1600);
    ABCAlphabet.speak(index,row,()=>{
      if(window.AncestralNative?.speakQuest)speak(ABCAlphabet.fallback(index,row));
      else if(!prompt)$('message').textContent='No voice installed';
    });
  }
  function listen(which='both',prompt=false){
    if(sound()){
      readLetter(deck,current(),prompt);
    }else if(bts())say(...ABCKorean.prompts(current(),which));
    else if(which==='both')say(english(),chinese(),...(prompt&&!book.tickets?[['english','Trace the shape.']]:[]));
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
  // Locate straight bars on the actual guide, including short crossbars.
  // Scan both ways for a solid strip with a flat edge. Keep one line for
  // the whole thickness of a bar, ignoring corners and small font details.
  function guideLines(){
    const runs=[],bars=[];
    for(const axis of [0,1]){
      const along=axis?side:1,across=axis?1:side;
      for(let v=2;v<side-2;v++){
        let start=0,flat=0;
        for(let u=0;u<=side;u++){
          const i=v*across+u*along;
          if(u<side&&mask[i]&&mask[i-2*across]&&mask[i+2*across]){
            if(!mask[i-3*across]||!mask[i+3*across])flat++;
            continue;
          }
          if(u-start>=20&&flat>=8)runs.push({axis,v,start,end:u});
          start=u+1;flat=0;
        }
      }
    }
    runs.sort((a,b)=>(b.end-b.start)-(a.end-a.start));
    for(const r of runs){
      const same=bars.find(b=>b.axis===r.axis&&Math.abs(b.v-r.v)<=8&&b.start<r.end&&b.end>r.start);
      if(!same)bars.push(r);
      else if(Math.abs(same.start-r.start)<4&&Math.abs(same.end-r.end)<4)same.v=(same.v+r.v)/2;
    }
    return bars;
  }
  // Only motion along the bar counts. Wide pen tips, dots, repeated passes
  // and two uprights close together cannot paint in the middle of ㅐ.
  function lineScore(){
    let length=0,covered=0,missing=-1;
    for(const {axis,v,start,end} of lines){
      const marked=new Uint8Array(side);
      for(const [a,b] of segments){
        const du=b[axis]-a[axis],dv=b[1-axis]-a[1-axis];
        if(Math.abs(du)<=Math.abs(dv))continue;
        const lo=Math.max(start,Math.round(Math.min(a[axis],b[axis])));
        const hi=Math.min(end,Math.round(Math.max(a[axis],b[axis])));
        for(let u=lo;u<hi;u++){
          const y=a[1-axis]+(u+.5-a[axis])*dv/du;
          if(Math.abs(y-v)<=rule.drift)marked[u]=1;
        }
      }
      const span=marked.reduce((n,x)=>n+x,0);
      length+=end-start;covered+=span;
      // Leave space for a small gap at each end of a short connecting bar.
      const required=rule.line+(end-start>=55 ? .18 : 0);
      if(missing<0&&span<(end-start)*required){
        const mid=Math.floor((start+end)/2);
        missing=axis?mid*side+Math.round(v):Math.round(v)*side+mid;
      }
    }
    return {length,covered,missing};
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
    mask=pixels(ctx);near=spread(mask,rule.margin);lines=guideLines();
    $('ink').setAttribute('aria-label','Trace '+ch+' · '+current()[1]+(sound()?'':' · '+current()[2]));
  }
  function result(){
    const ink=pixels(pen),filled=spread(ink,rule.reach);
    let stamped=0,good=0,count=0,hits=0;
    for(let i=0;i<mask.length;i++){
      if(mask[i]){count++;hits+=filled[i];}
      if(ink[i]){stamped++;good+=near[i];}
    }
    const coverage=hits/Math.max(1,count),accuracy=good/Math.max(1,stamped);
    const {length,covered,missing}=lineScore();
    // On shapes almost entirely made of bars (about seven pixels wide),
    // most movement should follow those bars. Allow for curves elsewhere.
    const stray=length*7>count*.9&&covered<travel*.61;
    const scribble=stamped>count*rule.ink+90||travel>count*rule.distance+40;
    const pass=coverage>=rule.coverage&&accuracy>=rule.accuracy&&!scribble&&
      travel>=count*.053&&missing<0&&!stray;
    return {coverage,accuracy,pass,complete:pass&&coverage>=rule.complete,
      missing,reset:scribble||accuracy<rule.accuracy-.15||stray&&missing<0};
  }
  function point(e){
    const r=$('ink').getBoundingClientRect();
    return [(e.clientX-r.left)*side/r.width,(e.clientY-r.top)*side/r.height];
  }
  function stroke(e){
    const pt=point(e);
    if(!last)anchor=last=pt;
    travel+=Math.hypot(pt[0]-last[0],pt[1]-last[1]);
    // Measure direction over several pixels so touch jitter and event rate
    // don't matter. Start afresh after each lift, in either direction.
    if(Math.hypot(pt[0]-anchor[0],pt[1]-anchor[1])>=4){
      segments.push([anchor,pt]);anchor=pt;
    }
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
    hideCue();
    beforeStroke={ink:pen.getImageData(0,0,side,side),travel,segments};
    segments=segments.slice();
    e.currentTarget.setPointerCapture(e.pointerId);down=e.pointerId;last=null;
    draw(e);
  }
  function cancelStroke(){
    if(down==null)return;
    // Drop ownership before releasing capture. Late move/up events from this
    // finger must never restore ink or award a ticket after Erase.
    const id=down,canvas=$('ink');
    down=null;last=null;
    undoStroke();
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  }
  function undoStroke(){
    pen.putImageData(beforeStroke.ink,0,0);
    travel=beforeStroke.travel;segments=beforeStroke.segments;
  }
  function hideCue(){
    $('cue')?.remove();
  }
  // Mark the middle of a substantial uncovered patch. Never paint the ink,
  // change the scoring bitmap, or take the next stroke for the player.
  function traceHint(){
    hideCue();
    if(won){$('recall')?.click();return;}
    if(!mask||down!==null)return;
    const filled=spread(pixels(pen),rule.reach);
    let best=-1,spot=-1;
    for(let i=0;i<mask.length;i++){
      if(!mask[i]||filled[i])continue;
      let density=0;
      for(let y=-5;y<=5;y+=2)for(let x=-5;x<=5;x+=2){
        const j=i+x+y*side;
        if(mask[j]&&!filled[j])density++;
      }
      if(density>best){best=density;spot=i;}
    }
    if(spot<0)spot=lineScore().missing;
    if(spot<0){$('erase').classList.add('suggest');return;}
    const dot=document.createElement('i');
    dot.id='abc-cue';dot.setAttribute('aria-hidden','true');
    dot.style.left=(spot%side+.5)/side*100+'%';
    dot.style.top=(Math.floor(spot/side)+.5)/side*100+'%';
    $('ink').after(dot);
  }
  function reward(restoring=false){
    if(won)return;
    hideCue();won=true;
    if(!restoring){
      drafts.delete(pageKey());
      book.tickets+=3;
      if(!book.stamps.includes(current()[0]))book.stamps.push(current()[0]);
      save();
    }
    dialog.classList.add('won');
    $('message').textContent='Hooray! +3 tickets';
    $('again').textContent='Again';
    $('submit-label').textContent='Continue';
    $('progress').value=1;
    const recall=document.createElement('button');
    recall.id='abc-recall';recall.textContent='Find it';
    recall.onclick=()=>{
      const answer=glyph(current()[0]);
      const options=Array.from(new Set(decks[deck][1].map(([c])=>glyph(c)))).filter(c=>c!==answer);
      ABCFamily.match(answer,ABCPlay.shuffle(options).slice(0,level===4?3:2),font(deck),lang(deck),()=>{
        recall.textContent='Found it!';
      });
    };
    $('submit').before(recall);
    if(!restoring)celebrate();
  }
  function submit(){
    if(down!==null||!mask)return;
    if(won)return show(card+1);
    const score=result();
    if(score.pass)return reward();
    const retry=score.reset&&score.coverage>0;
    $('message').textContent=retry?'Tap Erase to try again':'Keep tracing the gray lines';
    $('erase').classList.toggle('suggest',retry);
    if(!retry)traceHint();
    say(['english',retry?'Try again!':'Keep going!']);
  }
  function finish(e){
    if(e.pointerId!==down)return;
    if(e.type!=='pointerup')return cancelStroke();
    draw(e);
    down=null;last=null;
    const score=result();
    if(score.complete)return reward();
    const earlier=$('progress').value;
    if(onTrack&&(score.reset||score.accuracy<rule.accuracy)){
      // A stray swipe should not spoil the work already on the page.
      // Keep the good strokes and their progress, including after a turn.
      undoStroke();
    }else{
      onTrack=score.coverage>0&&score.accuracy>=rule.accuracy&&!score.reset;
      const progress=Math.min(score.missing<0 ? .94 : .85,score.coverage*score.accuracy);
      $('progress').value=progress;
      const key=pageKey();
      drafts.delete(key);
      drafts.set(key,{ink:pen.getImageData(0,0,side,side),travel,segments,onTrack,progress});
      if(drafts.size>8)drafts.delete(drafts.keys().next().value);
      eraseLabel(false);
    }
    if($('progress').value>earlier+.005)ABCFamily.pass();
    if($('progress').value<=earlier+.005||score.missing>=0&&score.coverage>=.94)traceHint();
    $('message').textContent='Trace the gray lines';
    $('erase').classList.remove('suggest');
  }
  function celebrate(words=[],cheer=['celebrate',prize]){
    porch.cheer();
    if(cheer)say(...words,cheer);else stop();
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
  function eraseLabel(undo){
    $('again').textContent=undo?'Undo':'Erase';
    $('erase').classList.toggle('undo',undo);
  }
  function resume(){
    const draft=drafts.get(pageKey());
    if(!draft)return;
    if(draft.erased)return eraseLabel(true);
    pen.putImageData(draft.ink,0,0);
    travel=draft.travel;segments=draft.segments;onTrack=draft.onTrack;
    $('progress').value=draft.progress;
    $('message').textContent='Trace the gray lines';
  }
  function clear(){
    cancelStroke();
    down=null;travel=0;segments=[];last=null;won=false;onTrack=false;
    hideCue();
    $('recall')?.remove();
    pen.clearRect(0,0,side,side);pen.lineCap='round';pen.lineJoin='round';
    pen.lineWidth=7.8;pen.strokeStyle='#177b86';
    dialog.classList.remove('won');
    $('progress').value=0;eraseLabel(false);
    $('submit-label').textContent='Submit';
    $('message').textContent='Trace with your finger';
    $('erase').classList.remove('suggest');
  }
  function save(){
    $('total').textContent=book.tickets;
    // Keep the original deck and card fields for existing Meaning saves.
    if(sound()){book.soundDeck=deck;book.soundCard=card;}
    else{
      book.deck=deck;book.card=card;
      if(bts()&&deck===2)book.syllable=current()[0];
    }
    if(owner===player())FarmLife.set(key,{...book,rounds:{...book.rounds}});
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
  function hideShelf(){
    $('actions').prepend($('sections'));
    $('library').hidden=true;$('library').replaceChildren();
    $('practice').hidden=!$('play').hidden;
    $('cards').setAttribute('aria-pressed','false');
  }
  // A tab, picker, or quiz can all lead to the very same drawing. Record
  // the actual way in, including the scroll position of the long decks.
  function rememberTrace({reopen,enter}={}){
    if(bts())return;
    const section=book.section,which=deck,index=card;
    const finished=won&&{key:pageKey(),ink:pen.getImageData(0,0,side,side)};
    const picks=$('library').querySelector('.abc-picks');
    const shelf=Number($('library').dataset.deck),offset=picks?.scrollTop;
    porch.remember(()=>{
      enter?.();
      if(section!==book.section||which!==deck||index!==card){
        selectSection(section);deck=which;show(index,false);
      }else hideShelf();
      if(finished&&!won&&pageKey()===finished.key){pen.putImageData(finished.ink,0,0);reward(true);}
      if(offset!=null){
        library(shelf);
        $('library').querySelector('.abc-picks').scrollTop=offset;
      }
      reopen?.();
    });
  }
  function changeSection(id){
    if(!$('library').hidden&&id===book.section)return;
    rememberTrace();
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
    hideShelf();
    const [ch,en,zh]=current();
    $('word').textContent=en;
    $('chinese').hidden=sound()||bts();
    const ko=bts()&&!sound();
    $('hangul').hidden=!ko;
    Array.from($('hangul').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(deck===i)));
    const context=ko&&ABCKorean.context?.(current());
    $('example').hidden=!context;
    $('example').textContent=context||'';
    if(context&&deck===2){
      const photos=ABCKorean.matches(ch).map(i=>BTSHouse.face(i,88));
      $('example').prepend(...photos);
    }
    $('example').onclick=()=>{
      const word=ABCKorean.example?.(current());
      if(word)say(['korean',word]);
      else listen();
    };
    for(const b of $('chinese').children)b.setAttribute('aria-pressed',String(book.traditional===(b.dataset.form==='traditional')));
    $('sound').textContent=sound()?'':zh;
    $('character').textContent=glyph(ch);
    $('character').style.fontFamily=font(deck);
    $('character').lang=lang(deck);
    $('listen-label').textContent=sound()?'Hear name':'Hear both';
    $('number').textContent=(card+1)+' / '+len;
    $('lesson').textContent=decks[deck][0];
    clear();guide();resume();save();ABCFamily.newCard();
    if(speak)listen('both',true);
  }
  function explore(which,quick=false){
    // Browsing or playing a quiz must not change the child's tracing page.
    ABCScripts.open({
      meaning,hanzi,korean:bts(),traditional:book.traditional,stop,say,speak,readLetter,
      selection:decks[which],page:which===deck?card:null,
      quizDecks:book.quizDecks?.length?book.quizDecks:[which],random:book.quizRandom,
      award(){book.tickets+=3;save();},
      trace(chosen,index,reopen){
        rememberTrace({reopen});
        const target=meaning.includes(chosen)?'meaning':'sound';
        const changed=target!==book.section;
        if(changed)selectSection(target);
        const which=decks.indexOf(chosen);
        if(index==null){
          // Selecting a script opens its cards, with an explicit choice of
          // case or variant, without throwing away the current drawing.
          if(changed)show(card,false);
          library(which);
        }else{
          deck=which;show(index);
        }
      }
    },quick);
  }
  function library(which=deck){
    stop();cancelStroke();
    $('practice').hidden=true;
    const shelf=$('library');
    shelf.hidden=false;
    shelf.dataset.deck=which;
    shelf.classList.remove('abc-options-open');
    $('cards').setAttribute('aria-pressed','true');
    const sections=$('sections');
    shelf.innerHTML='<div class="abc-tabs"></div><div class="abc-picks"></div>';
    const [tabs,tiles]=shelf.children;
    const header=document.createElement('div');
    header.className='abc-shelf-head';
    const more=document.createElement('button');
    more.id='abc-scripts';more.type='button';more.textContent='Scripts & quizzes';
    more.setAttribute('aria-haspopup','dialog');
    more.onclick=()=>explore(which);
    header.append(sections,more);
    shelf.prepend(header);
    if(sound()&&!bts()){
      const row=document.createElement('div');row.className='abc-quick';
      const toggle=document.createElement('button');toggle.type='button';toggle.textContent='Alphabets ▾';toggle.setAttribute('aria-expanded','false');
      const ok=document.createElement('button');ok.type='button';ok.textContent='OK';ok.id='abc-deck-ok';
      const quiz=document.createElement('button');quiz.type='button';quiz.textContent='Quiz';quiz.id='abc-quick-quiz';
      const options=document.createElement('div');options.className='abc-quiz-options';options.hidden=true;
      const settings=document.createElement('div');settings.className='abc-quiz-order';
      const random=document.createElement('button');random.type='button';
      const updateRandom=()=>{random.textContent=book.quizRandom?'Random ✓':'In order ✓';random.setAttribute('aria-pressed',String(book.quizRandom));};
      random.onclick=()=>{book.quizRandom=!book.quizRandom;updateRandom();save();};updateRandom();
      const all=document.createElement('button');all.type='button';all.textContent='All';all.onclick=()=>{
        book.quizDecks=ABCAlphabet.decks.map((_,i)=>i);refresh();save();
      };
      const only=document.createElement('button');only.type='button';only.textContent='Only this';only.onclick=()=>{
        book.quizDecks=[which];refresh();save();
      };
      settings.append(random,all,only);options.append(settings);
      const choose=document.createElement('select');choose.setAttribute('aria-label','Open alphabet');
      for(const [index,[name]] of ABCAlphabet.decks.entries()){
        const option=document.createElement('option');option.value=index;option.textContent=name;choose.append(option);
      }
      choose.value=which;choose.onchange=()=>{book.quizDecks=[Number(choose.value)];save();library(Number(choose.value));};
      options.append(choose);
      const checks=document.createElement('div');checks.className='abc-quiz-checks';options.append(checks);
      const refresh=()=>{
        const chosen=book.quizDecks?.length?book.quizDecks:[which];
        for(const checkbox of checks.querySelectorAll('input'))checkbox.checked=chosen.includes(Number(checkbox.value));
      };
      ABCAlphabet.decks.forEach(([name],i)=>{
        const label=document.createElement('label');const input=document.createElement('input');input.type='checkbox';input.value=i;
        input.onchange=()=>{
          const chosen=new Set(book.quizDecks?.length?book.quizDecks:[which]);
          if(input.checked)chosen.add(i);else chosen.delete(i);
          book.quizDecks=chosen.size?[...chosen]:[which];refresh();save();
        };
        label.append(input,name);checks.append(label);
      });refresh();
      toggle.onclick=()=>{options.hidden=!options.hidden;toggle.setAttribute('aria-expanded',String(!options.hidden));shelf.classList.toggle('abc-options-open',!options.hidden);};
      ok.onclick=()=>{deck=which;if(!book.quizDecks?.length)book.quizDecks=[which];show(0,false);};
      quiz.onclick=()=>{if(!book.quizDecks?.length)book.quizDecks=[which];save();explore(which,true);};
      row.append(toggle,quiz,ok);tabs.after(row,options);shelf.classList.add('abc-quick-shelf');
    }else shelf.classList.remove('abc-quick-shelf','abc-options-open');
    tabs.classList.toggle('abc-wide-tabs',decks.length===4);
    shelf.classList.toggle('abc-letters',sound()||bts());
    if(!sound()&&!bts()){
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
    // Retain the familiar first page. Extra writing systems open in
    // smaller groups so their tabs never push the cards off a phone.
    decks.forEach(([name,words],i)=>{
      if(sound()&&i>=6&&decks[i][4]!==decks[which][4])return;
      const b=document.createElement('button');b.type='button';
      b.textContent=name+' · '+words.length;
      b.setAttribute('aria-pressed',String(i===which));
      b.onclick=()=>{if(which!==i){rememberTrace();if(sound()&&!bts()){book.quizDecks=[i];save();}library(i);}};
      tabs.append(b);
    });
    tabs.style.setProperty('--decks',decks.length===4?4:Math.min(3,tabs.childElementCount));
    decks[which][1].forEach(([ch,en,zh],i)=>{
      const b=document.createElement('button');b.type='button';
      b.innerHTML='<span></span><small></small><em></em>';
      b.children[0].lang=lang(which);b.children[0].style.fontFamily=font(which);
      b.children[0].textContent=glyph(ch);b.children[1].textContent=sound()?ABCAlphabet.short(decks[which],decks[which][1][i]):en;b.children[2].textContent=sound()?'':zh;
      if(bts()&&!sound()&&which===2){
        const group=document.createElement('div');
        group.className='ot7-syllable';
        for(const member of ABCKorean.matches(ch))group.append(BTSHouse.face(member,80));
        b.append(group);
      }
      if(book.stamps.includes(ch))b.classList.add('done');
      b.onclick=()=>{rememberTrace();deck=which;show(i);};
      tiles.append(b);
    });
    if(which===deck)tiles.children[card].scrollIntoView({block:'nearest'});
  }
  function closeActivities(){
    window.ABCScripts?.close();window.ABCPlay?.closeMath();window.ABCCats?.close();window.ABCCatSudoku?.close();
  }
  function back(){
    if(suspended)return false;
    if(dialog?.open&&owner!==player()){close();return true;}
    if(dialog?.open&&$('settings-panel').open){$('settings-panel').close();return true;}
    if(window.ABCDuel?.back()||shop?.back())return true;
    // BTS activities may open over another lesson or directly over the yard.
    // Leave them together, keeping the current shelf and the player's book.
    if(dialog?.open&&bts()&&(dialog.dataset.page!=='yard'||$('cats')||$('sudoku'))){
      cancelStroke();closeActivities();
      if(!$('library').hidden)hideShelf();
      porch.home();return true;
    }
    if(window.ABCScripts?.back()||window.ABCFamily?.back()||window.ABCPlay?.mathBack()||
       window.ABCCats?.back()||window.ABCCatSudoku?.back())return true;
    if(!dialog?.open)return false;
    cancelStroke();
    if(dialog.dataset.page==='classic'&&!$('play').hidden&&$('play').querySelector('[data-game]:not([hidden])')?.back?.())return true;
    if(porch.back())return true;
    close();return true;
  }
  // Signing out must never play backwards through a child's activities.
  let suspended=false,music;
  function close(){
    window.ABCDuel?.close();
    if(!dialog?.open&&!suspended)return;
    if($('settings-panel').open)$('settings-panel').close();
    cancelStroke();
    if(suspended)modal.removeEventListener('close',abandon);
    suspended=false;
    closeActivities();
    music?.destroy();music=null;
    porch.leave();shop.leave();dialog.close();
    if(bts())window.FarmScore?.refresh?.();
    if(FarmGame.isOpen())FarmGame.pause(false);
    savedFocus?.focus?.({preventScroll:true});
  }
  function abandon(){if(!modal.open)close();}
  function alerts(pane){
    suspended=true;stop();music?.mute(true);
    pane.close();dialog.close();
    modal.addEventListener('close',abandon);
    FarmFoosball.settings(()=>{
      if(!suspended||owner!==player())return false;
      modal.removeEventListener('close',abandon);
      suspended=false;
      if(!FarmNavigation.pop())closeModal();
      dialog.showModal();pane.showModal();music?.mute(false);
      pane.querySelector('[data-race=alerts]').focus({preventScroll:true});
      return true;
    });
  }
  const speaker='<i class="abc-speaker" aria-hidden="true"></i>';
  function build(){
    dialog=document.createElement('dialog');dialog.id='abc-house';dialog.setAttribute('aria-label','ABC House');
    dialog.innerHTML=`
      <div class="abc-top">
        <button id="abc-exit" aria-label="Return to Ancestral"><i class="abc-left"></i></button>
        <button id="abc-bts-music" data-bts-music hidden aria-label="Mute BTS music">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 17V5l11-2v12M9 9l11-2M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0"/>
            <path class="bts-off" d="M3 3l18 18"/>
          </svg>
        </button>
        <div id="abc-ages" role="group" aria-label="Choose an age">
          <button data-age="3">Age 3</button><button data-age="4">Age 4</button>
        </div>
        <button id="abc-settings" aria-label="Settings" aria-haspopup="dialog" title="Settings">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" aria-hidden="true">
            <circle cx="12" cy="12" r="6.5" stroke-width="3.5"/>
            <path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2" stroke-width="3.7" stroke-linecap="round"/>
          </svg>
        </button>
        <button id="abc-host"></button>
        <div id="abc-hangul" role="group" aria-label="Hangul practice" hidden>
          <button>Vowels</button><button>Consonants</button><button>Syllables</button>
        </div>
        <div id="abc-chinese" role="group" aria-label="Chinese characters" hidden>
          <button data-form="simplified">Simplified</button><button data-form="traditional">Traditional</button>
        </div>
        <button id="abc-together">Play together</button>
        <div class="abc-bank"><i></i><span id="abc-total"></span>
          <button id="abc-shop-open" aria-haspopup="dialog" aria-label="Ticket Shop">Shop</button></div>
      </div>
      <dialog id="abc-settings-panel" aria-labelledby="abc-settings-heading">
        <h2 id="abc-settings-heading">Settings</h2>
        <label><input id="abc-parent-voices" type="checkbox" aria-describedby="abc-parent-detail">
          Experimental Daddy and Mommy voices</label>
        <p id="abc-parent-detail">Try voices based on Jason and Mei. Turn off for the original voices.</p>
        <div id="abc-voice-files"></div>
        <div id="abc-voice-samples" role="group" aria-label="Try a voice">
          <button data-voice-person="jason">Daddy</button>
          <button data-voice-person="mei">Mommy</button>
          <button data-voice-person="ramya">Ramya</button>
        </div>
        <button id="abc-settings-done">Done</button>
      </dialog>
      <div id="abc-yard"></div>
      <div id="abc-studio" hidden></div>
      <div id="abc-caption" role="status" hidden></div>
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
          <button id="abc-example" hidden></button>
          <span id="abc-message" role="status"></span>
          <progress id="abc-progress" value="0" max="1" aria-label="Tracing progress"></progress>
        </div>
        <div class="abc-controls">
          <button id="abc-prev" aria-label="Previous card"><i class="abc-left"></i></button>
          <button id="abc-erase"><i></i>${ABCPlay.replayIcon}<span id="abc-again">Erase</span></button>
          <button id="abc-submit"><i aria-hidden="true"></i><span id="abc-submit-label">Submit</span></button>
        </div>
      </div>
      <div id="abc-library" hidden></div>`;
    document.body.append(dialog);
    ABCFamily.attach(dialog,{familyLine,speak,stop,traceHint(){
      if(!$('library').hidden){rememberTrace();hideShelf();}
      traceHint();
    }});
    shop=ABCTicketShop.attach(dialog,{save,speak,stop,current:()=>owner===player()});
    function award(words,cheer){
      book.tickets+=3;save();celebrate(words,cheer);
    }
    porch=ABCPorch.attach(dialog,{save,say,speak,stop,familyLine,numbers(){
      ABCPlay.numberRoom(bts()?'write':'quiz',1,book,save,award,say);
    },sudoku(){
      stop();cancelStroke();
      ABCCatSudoku.open(dialog,book,save);
    }});
    resetGames=ABCPlay.attach($('rooms'),$('play'),{
      say,save,
      cats(){
        stop();cancelStroke();
        ABCCats.open(dialog,book,save);
      },
      switchTo(id,select){
        const previous=dialog.dataset.activity;
        if(dialog.dataset.page==='classic'){
          if(previous==='trace'){
            if(id!==previous||!$('library').hidden)rememberTrace({enter:id!==previous?()=>select(previous):null});
          }else if(id!==previous)porch.remember(()=>select(previous));
        }
        if(!$('library').hidden)hideShelf();
        stop();cancelStroke();
        porch.classic(id);
        $('practice').hidden=id!=='trace';
        if(id==='trace')listen('both',true);
      },
      award
    });
    pen=$('ink').getContext('2d',{willReadFrequently:true});
    const canvas=$('ink');
    canvas.onpointerdown=begin;canvas.onpointermove=draw;
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=finish;
    // WebView may suppress the next click after a quick swipe. Handle touch
    // releases on the fixed controls, leaving the scrolling picker native.
    // Opening the card picker moves controls under the releasing finger.
    // Some WebViews report the follow-up click as a mouse, which would
    // immediately Undo an Erase. A real new press resets this guard, and
    // keyboard or programmatic clicks have detail 0.
    let release=-Infinity;
    dialog.addEventListener('pointerdown',()=>{release=-Infinity;},true);
    dialog.addEventListener('click',e=>{
      if(e.detail&&performance.now()-release<500)e.stopImmediatePropagation();
    },true);
    for(const b of dialog.querySelectorAll('#abc-practice button,#abc-chinese button,#abc-hangul button')){
      b.addEventListener('pointerup',e=>{
        if(e.pointerType!=='touch'||(down!==null&&b!==$('erase')))return;
        release=performance.now();
        if(b.contains(document.elementFromPoint(e.clientX,e.clientY)))b.click();
      });
    }
    dialog.oncontextmenu=e=>e.preventDefault();
    dialog.oncancel=e=>{
      // File inputs also bubble a cancel event when the picker is dismissed.
      if(e.target!==dialog)return;
      e.preventDefault();
      back();
    };
    $('exit').onclick=back;
    const settings=$('settings-panel');
    const refreshVoices=window.FamilyVoices?.controls($('voice-files'),stop);
    $('settings').onclick=()=>{stop();refreshVoices?.();settings.showModal();};
    settings.onclose=stop;
    for(const b of $('voice-samples').children){
      b.onclick=()=>familyLine(b.dataset.voicePerson,b.textContent+' is home.');
      b.insertAdjacentHTML('afterbegin',speaker);
    }
    $('settings-done').onclick=()=>settings.close();
    $('parent-voices').onchange=()=>{
      stop();
      if(!bts()&&owner===player())FarmLife.set('abcHouseParentVoices',$('parent-voices').checked);
    };
    for(const b of $('ages').children)b.onclick=()=>{
      if(level===Number(b.dataset.age)||dialog.dataset.page!=='yard')return;
      porch.leave();
      FarmLife.set(edition+'Age',Number(b.dataset.age));
      start();
    };
    Array.from($('hangul').children).forEach((b,i)=>b.onclick=()=>{
      if(!bts()||sound()||down!==null)return;
      rememberTrace();
      if(deck===i)return library();
      deck=i;show(0);
    });
    for(const b of $('chinese').children)b.onclick=()=>{
      const traditional=b.dataset.form==='traditional';
      if(sound()||bts()||book.traditional===traditional||down!==null)return;
      book.traditional=traditional;
      show(card,false);
    };
    $('together').onclick=()=>{stop();ABCDuel.invite();};
    $('cards').onclick=()=>{rememberTrace();library();};
    for(const b of $('sections').children)b.onclick=()=>changeSection(b.dataset.section);
    $('english').onclick=()=>listen('english');
    $('mandarin').onclick=()=>listen('mandarin');
    $('listen').onclick=()=>listen();
    $('prev').onclick=()=>show(card-1);
    $('erase').onclick=()=>{
      // A second finger can erase while the first is still on the page.
      // Only a fresh tap on the empty page can undo the erase.
      const key=pageKey(),draft=drafts.get(key);
      if(won)drafts.delete(key);
      else if(draft)draft.erased=down!==null||!draft.erased;
      stop();clear();
      resume();
    };
    $('submit').onclick=submit;
    document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelStroke();stop();}});
  }
  let greeted=false;
  async function open(app){
    if(dialog?.open)return;
    if(suspended)close();
    edition=app==='btsHouse'?'btsHouse':'abcHouse';
    if(!bts())window.FarmABCTablets?.beforePlay();
    if(!dialog)build();
    savedFocus=document.activeElement;
    return start();
  }
  async function start(){
    const lastKey=key;
    const age=FarmLife.get(edition+'Age',3);
    level=Number.isInteger(age)&&age>=4?4:3;
    rule=tolerance(level===3?3:age);
    key=edition+(level===4?'Four':'');
    if(owner!==player())drafts.clear();
    const previous=owner===player()&&lastKey===key?book:null;
    meaning=bts()?ABCKorean.decks(level):level===4?nextDecks:chineseDecks;
    dialog.dataset.edition=edition;
    dialog.dataset.age=level;
    $('parent-voices').checked=!bts()&&FarmLife.get('abcHouseParentVoices',true)!==false;
    dialog.setAttribute('aria-label',title());
    $('rooms').setAttribute('aria-label',title()+' games');
    $('meaning-tab').textContent=bts()?'Hangul':'Meaning';
    for(const b of $('ages').children)b.setAttribute('aria-pressed',String(Number(b.dataset.age)===level));
    if(bts())for(const row of ABCKorean.cards)stamps.add(row[0]);
    owner=player();
    const saved=FarmLife.get(key,{});
    book={tickets:Number.isSafeInteger(saved?.tickets)&&saved.tickets>0?saved.tickets:0,
      stamps:Array.isArray(saved?.stamps)?saved.stamps.filter(c=>stamps.has(c)):[],
      deck:saved?.deck,card:saved?.card,soundDeck:saved?.soundDeck,soundCard:saved?.soundCard,
      traditional:saved?.traditional===true,quizRandom:saved?.quizRandom!==false,
      quizDecks:Array.isArray(saved?.quizDecks)?saved.quizDecks.filter(i=>Number.isInteger(i)&&ABCAlphabet.decks[i]):[]};
    // The old name deck opened with stage names. Restore a surviving
    // syllable by its glyph, never an unrelated card at the old position.
    if(bts()&&book.deck===2){
      const ch=saved.syllable??'알엠진슈가제이홉지민뷔정국김남준석윤기호박태형전'[saved.card];
      book.card=Math.max(0,meaning[2][1].findIndex(row=>row[0]===ch));
      book.syllable=meaning[2][1][book.card][0];
    }
    book.kittens=saved?.kittens;
    for(const part of ['look','music','picnic','garden','idea','costume','sudoku'])book[part]=saved?.[part];
    if(bts())book.angry=saved?.angry;
    else book.fling=saved?.fling;
    book.rounds={};
    const rounds=['count','find','twins','build','puppies','numbers','write','hanzi','plus','times','house','family'];
    for(const id of rounds){
      const value=saved?.rounds?.[id];
      if(Number.isSafeInteger(value)&&value>=0)book.rounds[id]=value;
    }
    book.language=['english',bts()?'korean':'mandarin'].includes(saved?.language)?saved.language:'both';
    book.numberGuide=saved?.numberGuide!==false;
    book.mathVoice=['both','english',bts()?'korean':'mandarin'].includes(saved?.mathVoice)?saved.mathVoice:book.language;
    // A second tap on Home can close the house. Reuse the board callbacks
    // only if we're reopening the same player's unchanged lessons.
    if(previous&&previous.tickets===book.tickets&&rounds.every(id=>previous.rounds[id]===book.rounds[id])){
      book=Object.assign(previous,book);
    }else if(previous)drafts.clear();
    // Keep balances and collectibles in the existing age-specific book.
    // An approved timer keeps running even if the player switches ages.
    shop.load(book,saved?.shop,FarmLife.get(edition+(level===4?'':'Four'),{})?.shop);
    resetGames(book);$('practice').hidden=false;
    selectSection(saved?.section);
    FarmGame.pause(true);
    const visit=!bts()&&!window.ABCStandalone&&window.FarmNeighbors?.houseIdeas?.();
    porch.start(book,visit);
    if(!dialog.open)dialog.showModal();
    if(bts()&&!music&&window.AngryBTS?.houseMusic){
      music=AngryBTS.houseMusic(dialog,owner);
      window.FarmScore?.refresh?.();
    }
    $('bts-music').hidden=!music;
    mask=null;
    const fonts=new Set(['Ancestral Practice','Ancestral Traditional',...ABCAlphabet.decks.map(d=>d[3])]);
    if(bts())fonts.add('Ancestral Hangul');
    const ready=Promise.allSettled([...fonts].map(f=>document.fonts.load('112px "'+f+'"')));
    // Warm the local voices and trace guides without interrupting another room.
    window.speechSynthesis?.getVoices();
    const opening=book;
    show(card,false);
    if(visit)porch.classic('house');
    else if(!bts()&&!greeted&&FarmLife.role==='luna'){
      greeted=true;
      say(['everly','welcome']);
      porch.greet();
    }
    await ready;
    if(dialog.open&&book===opening&&down===null&&!travel&&!won)guide();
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
  // Each M starts a pen stroke. Use the same centerlines for the visible
  // guide and the check, independent of the fonts available on this device.
  const numerals=[
    'M50 14C17 14 17 86 50 86S83 14 50 14',
    'M50 14V86',
    'M25 32C30 4 82 8 72 39Q69 50 24 85H77',
    'M26 24C51 1 96 26 48 48C92 45 76 104 24 78',
    'M61 14L20 63H81M61 14V86',
    'M72 15H33L29 46C88 21 90 105 26 80',
    'M67 15Q25 40 27 65C30 95 76 93 74 63C73 38 38 38 27 59',
    'M22 15H78L40 86',
    'M50 49C-14 4 114 4 50 49C-26 98 126 98 50 49',
    'M73 39C73 6 26 6 26 37C26 67 69 64 73 39Q71 65 35 86',
    'M20 15V85M65 15C36 15 36 85 65 85S94 15 65 15'
  ];
  const chineseNumerals=[
    'M23 11H77M13 22L11 38M13 22H89L85 36M50 11V42M24 30L34 32M24 39L34 41M64 30L74 32M64 39L74 41M50 44Q36 60 10 68M50 44Q68 61 90 67M46 57L53 62M29 70H71L51 82M39 78L62 91',
    'M11 51H89',
    'M23 28H77M11 73H89',
    'M20 20H80M27 48H73M11 80H89',
    'M13 21V82M13 21H87V82M41 21Q42 55 23 65M59 21V55Q59 61 66 61H78M13 79H87',
    'M19 16H81M46 16L32 82M21 44H71L68 82M11 82H89',
    'M44 13L55 26M11 36H89M39 51Q29 71 14 83M62 51Q79 67 86 82',
    'M10 48L87 33M42 11V72Q42 83 54 83H78Q88 83 88 63',
    'M37 32Q33 60 10 81M57 16Q64 63 90 81',
    'M44 12Q44 68 10 85M14 37H70L61 73Q59 83 70 83H81Q90 83 90 66',
    'M11 43H89M50 11V89'
  ];
  // Sample by distance, rather than touch event rate. A short lift or
  // retracing a line in reverse is fine. A tap has no direction or length.
  function numberSamples(points){
    const marks=[];
    let a=points[0];
    for(const b of points){
      const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
      if(d<1.6)continue;
      const steps=Math.ceil(d/3);
      for(let i=0;i<steps;i++){
        const t=(i+.5)/steps;
        marks.push({x:a.x+t*dx,y:a.y+t*dy,u:dx/d,v:dy/d});
      }
      a=b;
    }
    return marks;
  }
  function numberCheck(model,marks,free,tight){
    const target=model.flat();
    if(!marks.length||marks.length>target.length*3.5)return {hint:target[0]};
    if(free){
      // Center and resize a smaller handwritten answer when using blank paper.
      const box=list=>{
        const xs=list.map(p=>p.x),ys=list.map(p=>p.y);
        const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
        return {x:(l+r)/2,y:(t+b)/2,size:Math.max(r-l,b-t)};
      };
      const a=box(marks),b=box(target),scale=b.size/a.size;
      if(scale>2.5)return {hint:target[0]};
      marks=marks.map(p=>({...p,x:(p.x-a.x)*scale+b.x,y:(p.y-a.y)*scale+b.y}));
    }
    const radius=tight?5:7.5;
    const near=(p,list)=>list.some(q=>Math.abs(p.u*q.u+p.v*q.v)>.65&&
      (p.x-q.x)**2+(p.y-q.y)**2<radius*radius);
    let hits=0,hint;
    for(const stroke of model){
      // A small break is fine. A long missing section can turn a 5 into
      // a 3 even if the shared bottom curve was drawn perfectly.
      let gap=0,missing=0;
      for(const p of stroke){
        if(near(p,marks)){gap=0;hits++;continue;}
        missing++;
        if(!hint)hint=p;
        if(++gap>6)return {hint:p};
      }
      if(missing>stroke.length*.6)return {hint:stroke[0]};
    }
    // Also check the reverse: a long extra curve could close a 3 into an 8.
    let good=0,stray=0;
    for(const p of marks){
      if(near(p,target)){good++;stray=0;}
      else if(++stray>5)return {hint};
    }
    return {hint,pass:hits>=target.length*.74&&good>=marks.length*.78};
  }
  function writeNumber(stage,{n,chinese,english,art,hear,done,next,change,guide,setGuide,finished,draft}){
    const prompt=chinese?'Write '+english+' in Chinese.':'Write the number '+english+'.';
    const paths=(chinese?chineseNumerals:numerals)[n].slice(1).split('M');
    stage.classList.add('an-write');
    stage.innerHTML=`
      <div class="an-lesson">
        ${art}
        <button type="button" data-hear><i class="abc-speaker" aria-hidden="true"></i>${prompt}</button>
        <button type="button" data-select-number aria-expanded="false" aria-label="Choose a number, now ${n}">${n} <i aria-hidden="true"></i></button>
      </div>
      <div class="an-pad">
        <div class="an-sheet">
          <svg data-model viewBox="0 0 100 100" aria-hidden="true">
            ${paths.map(path=>'<path d="M'+path+'"/>').join('')}
            <circle r="2.7" fill="#f7bf46" stroke="#8e561e" stroke-width=".7"/>
          </svg>
          <canvas data-ink width="600" height="600" aria-label="${prompt}"></canvas>
        </div>
        <div class="an-choices" hidden></div>
      </div>
      <div class="an-pens">
        <button type="button" data-guide>Guide</button>
        <button type="button" data-undo disabled>Undo</button>
        <button type="button" data-erase disabled>Erase</button>
      </div>`;
    const find=s=>stage.querySelector(s);
    const canvas=find('[data-ink]'),ctx=canvas.getContext('2d');
    const paper=find('.an-sheet'),choices=find('.an-choices'),select=find('[data-select-number]');
    const toggle=find('[data-guide]'),undo=find('[data-undo]'),erase=find('[data-erase]');
    const model=Array.from(stage.querySelectorAll('[data-model] path'),path=>{
      const length=path.getTotalLength(),steps=Math.ceil(length/3);
      return numberSamples(Array.from({length:steps+1},(_,i)=>path.getPointAtLength(length*i/steps)));
    });
    // Tabs retain completed strokes in memory only. An interrupted pointer
    // never becomes part of a draft or a completed answer.
    const history=(finished||draft||[]).slice();
    let active=null,complete=false,disposed=false;
    ctx.scale(6,6);ctx.lineCap=ctx.lineJoin='round';
    ctx.lineWidth=chinese&&n===0?4:6;ctx.strokeStyle='#146797';
    function line(a,b){
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    }
    function check(){
      const score=numberCheck(model,history.flatMap(numberSamples),!guide,chinese&&n===0);
      const cue=find('[data-model] circle');
      cue.style.display=score.pass||!score.hint?'none':'';
      if(score.hint){
        cue.setAttribute('cx',score.hint.x);cue.setAttribute('cy',score.hint.y);
      }
      undo.disabled=erase.disabled=!history.length;
      return score.pass;
    }
    function restore(){
      ctx.clearRect(0,0,100,100);
      for(const points of history)points.forEach((p,i)=>line(points[i-1]||p,p));
      check();
    }
    function cancel(){
      if(!active)return;
      const {id}=active;
      active=null;
      if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
      restore();
    }
    function draw(e){
      if(e.pointerId!==active?.id||disposed)return;
      e.preventDefault();
      const r=canvas.getBoundingClientRect(),points=active.points;
      for(const sample of [...(e.getCoalescedEvents?.()||[]),e]){
        const pt={x:100*(sample.clientX-r.left)/r.width,y:100*(sample.clientY-r.top)/r.height};
        const prev=points[points.length-1];
        if(prev&&Math.hypot(pt.x-prev.x,pt.y-prev.y)<.4)continue;
        line(prev||pt,pt);points.push(pt);
      }
    }
    canvas.onpointerdown=e=>{
      if(active||complete||disposed||e.button!==0||paper.hidden)return;
      canvas.setPointerCapture(e.pointerId);
      active={id:e.pointerId,points:[]};
      draw(e);
    };
    canvas.onpointermove=draw;
    canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===active?.id)cancel();};
    canvas.onpointerup=e=>{
      if(e.pointerId!==active?.id||disposed||!stage.isConnected)return;
      draw(e);
      history.push(active.points);active=null;
      if(!check())return;
      success();
      done(history.slice());
    };
    function success(){
      complete=true;
      stage.classList.add('an-written');
      find('.an-pens').innerHTML='<span role="status">Great work!</span><button type="button" data-more>Next →</button>';
      find('[data-more]').onclick=next;
    }
    function showGuide(){
      toggle.setAttribute('aria-pressed',String(guide));
      find('[data-model]').style.visibility=guide?'visible':'hidden';
      check();
    }
    showGuide();
    toggle.onclick=()=>{guide=!guide;showGuide();setGuide(guide);};
    undo.onclick=()=>{cancel();history.pop();restore();};
    erase.onclick=()=>{cancel();history.length=0;restore();};
    find('[data-hear]').onclick=hear;
    function picker(open){
      cancel();paper.hidden=open;choices.hidden=!open;
      select.setAttribute('aria-expanded',String(open));
      if(open)find('[data-pick="'+n+'"]').focus({preventScroll:true});
      else select.focus({preventScroll:true});
    }
    select.onclick=()=>picker(choices.hidden);
    for(let i=0;i<=10;i++){
      const b=document.createElement('button');
      b.type='button';b.textContent=i;b.dataset.pick=i;
      b.setAttribute('aria-pressed',String(i===n));
      b.onclick=()=>i===n?picker(false):change(i);
      choices.append(b);
    }
    if(history.length)restore();
    if(finished)success();
    const dispose=()=>{disposed=true;cancel();};
    dispose.draft=()=>history.slice();
    dispose.back=()=>{
      if(choices.hidden)return false;
      picker(false);return true;
    };
    return dispose;
  }
  return {open,back,close,alerts,shortcut,say,stop,speak,familyLine,writeNumber,age:()=>level,bts,music:()=>music,traditional:()=>!!book?.traditional};
})();
