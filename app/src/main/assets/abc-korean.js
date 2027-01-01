/* BTS House. Keep the Korean spelling and spoken form together. Letter names
   follow 한글 맞춤법 §4, romanization follows the National Institute of Korean
   Language (https://www.korean.go.kr/front_eng/roman/roman_01.do).
   A block is always traced as a unit, even in a longer vocabulary word. */
'use strict';
window.ABCKorean=(()=>{
  const font='Ancestral Hangul';
  if(window.FontFace&&document.fonts)
    document.fonts.add(new FontFace(font,'url("fonts/Ancestral-Hangul.woff") format("woff")'));

  // A letter has a name and an example sound. Say syllables, not isolated
  // compatibility jamo, so the voice cannot guess a spelling or a language.
  const consonants='ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉ';
  const names='기역 니은 디귿 리을 미음 비읍 시옷 이응 지읒 치읓 키읔 티읕 피읖 히읗 쌍기역 쌍디귿 쌍비읍 쌍시옷 쌍지읒'.split(' ');
  const roman='giyeok nieun digeut rieul mieum bieup siot ieung jieut chieut kieuk tieut pieup hieut ssanggiyeok ssangdigeut ssangbieup ssangsiot ssangjieut'.split(' ');
  const vowelOrder='ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅔㅟㅝㅒㅖㅘㅙㅚㅞㅢ';
  const vowels=Array.from(vowelOrder,(ch,i)=>{
    const sound='아야어여오요우유으이애에위워얘예와왜외웨의'[i];
    const name='a ya eo yeo o yo u yu eu i ae e wi wo yae ye wa wae oe we ui'.split(' ')[i];
    return [ch,name,sound,sound,sound,'ㅇ + '+ch+' = '+sound,sound];
  });
  const a='가나다라마바사아자차카타파하까따빠싸짜';
  const initialSound=['g','n','d','r','m','b','s','','j','ch','k','t','p','h','kk','tt','pp','ss','jj'];
  const consonantCards=Array.from(consonants,(ch,i)=>[
    ch,roman[i],a[i]+' '+initialSound[i]+'a',names[i],a[i],ch+' + ㅏ = '+a[i],a[i]
  ]);

  // Decompose each modern Hangul syllable once. Both the visible equation
  // and the spoken part names come from these same letters. Children hear
  // each block on its own and can listen to the full name in context.
  const first='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const middle='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  const last=' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
  const endings=['','k','k','k','n','n','n','t','l','k','m','p','l','l','p','l','m','p','p','t','t','ng','t','t','k','t','p','t'];
  function block(ch,spelling='',examples=[]){
    const n=ch.charCodeAt(0)-0xAC00;
    const onset=first[Math.floor(n/588)],vowel=middle[Math.floor(n/28)%21],tail=n%28;
    const index=consonants.indexOf(onset),v=vowels.find(row=>row[0]===vowel);
    const parts=[onset,vowel],sounds=[names[index],v[3]];
    if(tail){parts.push(last[tail]);sounds.push(names[consonants.indexOf(last[tail])]);}
    const reading=spelling||initialSound[index]+v[1]+endings[tail];
    const full=examples.map(([name])=>name);
    const note=examples.length===1?examples[0].join(' · '):
      full.length?full.join(' · '):parts.join(' + ')+' = '+ch;
    return [ch,parts.join('+'),reading,ch,sounds.join(', '),note,full.join(', ')||ch];
  }

  // Family and given names, with their familiar spellings in English.
  // https://www.koreana.or.kr/koreana/na/ntt/selectNttInfo.do?bbsId=1114&nttSn=52103
  const members=[
    ['김남준','Kim','Nam','Joon'],['김석진','Kim','Seok','Jin'],['민윤기','Min','Yoon','Gi'],
    ['정호석','Jung','Ho','Seok'],['박지민','Park','Ji','Min'],['김태형','Kim','Tae','Hyung'],
    ['전정국','Jeon','Jung','Kook']
  ];
  const chant=members.map(([name])=>name);
  const matches=ch=>chant.flatMap((name,i)=>name.includes(ch)?[i]:[]);
  function syllables(){
    // One card per block. Keep all the examples when a name is shared.
    const spellings=new Map();
    for(const [name,...parts] of members){
      Array.from(name).forEach((ch,i)=>spellings.set(ch,parts[i]));
    }
    return Array.from(spellings,([ch,spelling])=>{
      const examples=members.filter(([name])=>name.includes(ch)).map(([name,family,start,end])=>
        [name,family+' '+start+end.toLowerCase()]);
      return block(ch,spelling,examples);
    }).sort((a,b)=>a[2].localeCompare(b[2],'en'));
  }
  const nameCards=syllables();
  function blocks(age){
    const syllables=age===4?'아가간강감갈각':'아가간강';
    const series=age===4?['가나다라마바사아자차카타파하','고노도로모보소오조초코토포호','기니디리미비시이지치키티피히']:[a.slice(0,14)];
    const examples=Array.from(series[0],(_,i)=>series.map(row=>row[i]).join('')).join('');
    return Array.from(new Set(syllables+examples),ch=>block(ch));
  }

  // Picture keys identify the existing artwork and recorded English prompts.
  // Counting uses the stand-alone native Korean numerals.
  const pictures={
    木:['나무','tree','namu'],月:['달','moon','dal'],兔:['토끼','rabbit','tokki'],
    日:['해','sun','hae'],鱼:['물고기','fish','mulgogi'],狗:['개','dog','gae'],
    花:['꽃','flower','kkot'],猫:['고양이','cat','goyangi'],山:['산','mountain','san'],
    鸟:['새','bird','sae'],牛:['소','cow','so'],雨:['비','rain','bi'],
    一:['하나','one','hana'],二:['둘','two','dul'],三:['셋','three','set'],
    四:['넷','four','net'],五:['다섯','five','daseot'],六:['여섯','six','yeoseot'],
    七:['일곱','seven','ilgop'],八:['여덟','eight','yeodeol'],九:['아홉','nine','ahop'],十:['열','ten','yeol']
  };
  const vocab=([ch,meaning,sound])=>[ch,meaning,sound,ch];
  const word=ch=>vocab(pictures[ch]);
  const easy=[
    ...Array.from('牛雨鸟日狗月山',word),
    ...[['코','nose','ko'],['차','car','cha'],['배','boat','bae'],['손','hand','son'],['눈','eye','nun']].map(vocab)
  ];
  const words=[
    ...[['문','door','mun'],['집','home','jip'],['물','water','mul'],['불','fire','bul'],['발','foot','bal'],
      ['입','mouth','ip'],['말','horse','mal'],['강','river','gang'],['돌','stone','dol'],['콩','bean','kong'],
      ['책','book','chaek'],['북','drum','buk'],['숲','forest','sup'],['옷','clothes','ot']].map(vocab),
    word('花'),...easy
  ];
  const deck=(name,rows)=>[name,rows,'ko-KR',font,'Hangul'];
  const makeDecks=age=>[
    deck('Vowels',age===3?vowels.slice(0,14):vowels),
    deck('Consonants',age===3?consonantCards.slice(0,14):consonantCards),
    deck('Syllables',nameCards),deck('Blocks',blocks(age)),deck('Words',age===3?easy:words)
  ];
  const starter=makeDecks(3),next=makeDecks(4);
  const decks=age=>age===4?next:starter;
  const cards=next.flatMap(d=>d[1]);
  const context=row=>row[5]||'';
  const example=row=>row[6]||row[3];

  // Left button names the parts, right button reads the resulting sound.
  // For words the left button plays the same English recording as ABC House.
  function prompts(row,which='both'){
    const [ch,label,,spoken,sample]=row;
    const pair=ch.charCodeAt(0)<0xAC00?[['korean',spoken],['korean',sample]]:
      sample?[['korean',sample],['korean',ch]]:[['english',label],['korean',spoken]];
    if(which==='english')return [pair[0]];
    if(which!=='both')return [pair[1]];
    return pair[0][1]===pair[1][1]?[pair[0]]:pair;
  }

  // Use only installed voices. A stale native onDone, a late browser error
  // or a tap during a language change must never advance a different phrase.
  let current,serial=0;
  function finish(id,ok){
    if(!current||current.id!==id)return;
    const job=current;
    current=null;
    clearTimeout(job.timer);
    job.resolve(ok);
  }
  function stop(){
    const job=current;
    if(!job)return;
    finish(job.id,false);
    if(job.native)window.AncestralNative?.stopQuestVoice?.();
    else if(job.voice)window.speechSynthesis.cancel();
  }
  function speak(text,lang='ko-KR'){
    stop();
    const code=lang.slice(0,2)==='en'?'en':'ko';
    return new Promise(resolve=>{
      const id=++serial;
      const job=current={id,resolve,native:!!window.AncestralNative?.speakQuest};
      job.timer=setTimeout(()=>{if(current===job)stop();},6500);
      try{
        if(job.native){
          window.AncestralNative.speakQuest('abc-'+code+'-'+id,text);
          return;
        }
        const synth=window.speechSynthesis;
        const voices=synth?.getVoices().filter(v=>v.localService&&v.lang.split(/[-_]/)[0]===code);
        if(!voices?.length||!window.SpeechSynthesisUtterance)return finish(id,false);
        const u=job.voice=new SpeechSynthesisUtterance(text);
        u.voice=voices.find(v=>v.lang===lang)||voices[0];
        u.lang=u.voice.lang;u.rate=.78;u.pitch=1.04;
        u.onend=()=>finish(id,true);
        u.onerror=()=>finish(id,false);
        synth.speak(u);
      }catch{finish(id,false);}
    });
  }
  const notice=(lang='ko-KR')=>'Add a local '+(lang.startsWith('en')?'English':'Korean')+' voice';
  return {decks,cards,chant,matches,word,prompts,context,example,speak,stop,finish,notice};
})();
