/* Sound cards. Letter names are read with an installed voice when one
   is available. Paleo-Hebrew uses the corresponding Hebrew letter names. */
'use strict';
window.ABCAlphabet=(()=>{
  const latin='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const names='ay bee see dee ee eff gee aitch eye jay kay ell em en oh pee cue ar ess tee you vee double-u ex why zee'.split(' ');
  const latinCards=lower=>Array.from(latin,(letter,i)=>[lower?letter.toLowerCase():letter,letter,names[i].replace('-',' ')]);
  const greek='ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ';
  const english='Alpha Beta Gamma Delta Epsilon Zeta Eta Theta Iota Kappa Lambda Mu Nu Xi Omicron Pi Rho Sigma Tau Upsilon Phi Chi Psi Omega'.split(' ');
  const modern='άλφα βήτα γάμμα δέλτα έψιλον ζήτα ήτα θήτα γιώτα κάππα λάμδα μι νι ξι όμικρον πι ρο σίγμα ταυ ύψιλον φι χι ψι ωμέγα'.split(' ');
  const greekCards=lower=>Array.from(greek,(ch,i)=>[lower?ch.toLowerCase():ch,english[i],modern[i]]);
  const hebrew='אבגדהוזחטיכלמנסעפצקרשת';
  const letters='Alef Bet Gimel Dalet He Vav Zayin Het Tet Yod Kaf Lamed Mem Nun Samekh Ayin Pe Tsadi Qof Resh Shin Tav'.split(' ');
  const readings='אָלֶף בֵּית גִּימֶל דָּלֶת הֵא וָו זַיִן חֵית טֵית יוֹד כַּף לָמֶד מֵם נוּן סָמֶךְ עַיִן פֵּא צָדִי קוֹף רֵישׁ שִׁין תָּו'.split(' ');
  const hebrewCards=paleo=>Array.from(hebrew,(ch,i)=>[paleo?String.fromCodePoint(0x10900+i):ch,letters[i],readings[i]]);
  const finals=Array.from('ךםןףץ',(ch,i)=>{
    const index=hebrew.indexOf('כמנפצ'[i]);
    return [ch,'Final '+letters[index],readings[index]+' סופית'];
  });
  // The first six deck indices are in older players' saves. Append new
  // decks only. The script name groups cases and blocks in the quiz.
  const cyrillic='АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
  const russian='а бэ вэ гэ дэ е ё жэ зэ и и-краткое ка эль эм эн о пэ эр эс тэ у эф ха цэ че ша ща твёрдый-знак ы мягкий-знак э ю я'.split(' ');
  const cyrNames='Ah Beh Veh Geh Deh Ye Yo Zhe Ze Ee Short-I Ka El Em En Oh Pe Er Es Te Oo Ef Kha Tse Che Sha Shcha Hard-sign Y Soft-sign Eh Yu Ya'.split(' ');
  const cyrCards=lower=>Array.from(cyrillic,(ch,i)=>[lower?ch.toLowerCase():ch,cyrNames[i].replace('-',' '),russian[i].replace('-',' ')]);
  // Private-use slots are internal to our own font. They are never sent to
  // speech as text. Use the same easy letter names as the two Hebrew decks.
  const proto=hebrewCards(false).map(([,name,voice],i)=>[String.fromCodePoint(0xe000+i),name,voice]);
  const kana='あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん';
  const romaji='a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n'.split(' ');
  const kanaCards=kata=>Array.from(kana,(syllable,i)=>{
    const ch=kata?String.fromCodePoint(syllable.codePointAt(0)+0x60):syllable;
    return [ch,romaji[i],syllable];
  });
  const jamo='ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㄲㄸㅃㅆㅉㅐㅒㅔㅖㅘㅙㅚㅝㅞㅟㅢ';
  const jamoNames='giyeok nieun digeut rieul mieum bieup siot ieung jieut chieut kieuk tieut pieup hieut a ya eo yeo o yo u yu eu i ssanggiyeok ssangdigeut ssangbieup ssangsiot ssangjieut ae yae e ye wa wae oe wo we wi ui'.split(' ');
  const jamoVoice='기역 니은 디귿 리을 미음 비읍 시옷 이응 지읒 치읓 키읔 티읕 피읖 히읗 아 야 어 여 오 요 우 유 으 이 쌍기역 쌍디귿 쌍비읍 쌍시옷 쌍지읒 애 얘 에 예 와 왜 외 워 웨 위 의'.split(' ');
  const jamoCards=Array.from(jamo,(ch,i)=>[ch,jamoNames[i],jamoVoice[i]]);
  const blocks='가나다라마바사아자차카타파하야어여오요우유으이한글';
  const blockNames='ga na da ra ma ba sa a ja cha ka ta pa ha ya eo yeo o yo u yu eu i han geul'.split(' ');
  const blockCards=Array.from(blocks,(ch,i)=>[ch,blockNames[i],ch]);
  const world='Ancestral World';
  const decks=[
    ['Latin ABC',latinCards(false),'en-US','Ancestral Alphabet','Latin'],
    ['Latin abc',latinCards(true),'en-US','Ancestral Alphabet','Latin'],
    ['Greek capitals',greekCards(false),'el-GR','Ancestral Alphabet','Greek'],
    ['Greek small',[...greekCards(true),['ς','Final sigma','σίγμα τελικό']],'el-GR','Ancestral Alphabet','Greek'],
    ['Hebrew',[...hebrewCards(false),...finals],'he-IL','Ancestral Hebrew','Hebrew'],
    ['Paleo-Hebrew',hebrewCards(true),'he-IL','Ancestral Phoenician','Paleo-Hebrew'],
    ['Cyrillic capitals',cyrCards(false),'ru-RU',world,'Cyrillic'],
    ['Cyrillic small',cyrCards(true),'ru-RU',world,'Cyrillic'],
    ['Proto-Sinaitic',proto,'he-IL','Ancestral Proto','Proto-Sinaitic'],
    ['Hangul letters',jamoCards,'ko-KR',world,'Hangul'],
    ['Hangul blocks',blockCards,'ko-KR',world,'Hangul'],
    ['Hiragana',kanaCards(false),'ja-JP',world,'Hiragana'],
    ['Katakana',kanaCards(true),'ja-JP',world,'Katakana']
  ];
  // Short cues for English-only devices. A local voice in the alphabet's
  // language always takes precedence, including for single kana.
  function fallback(deck,card){
    const lang=decks[deck][2],name=card[1];
    if(lang==='en-US')return card[2];
    if(lang==='ja-JP'||lang==='ko-KR'){
      const easy={a:'ah',i:'ee',u:'oo',e:'eh',o:'oh',n:'nn',eo:'uh',eu:'euh',ae:'eh',oe:'weh',
        ui:'euh ee',yeo:'yuh',yae:'yeh',wae:'weh',wi:'wee',we:'weh',wo:lang==='ja-JP'?'oh':'wuh',
        shi:'shee',chi:'chee',tsu:'tsoo',geul:'guhl'};
      if(easy[name])return easy[name];
      if(/^[a-z]{1,3}[aiueo]$/.test(name))return name.slice(0,-1)+easy[name.slice(-1)];
    }
    return name;
  }
  let current;
  function stop(){
    if(!current)return;
    current=null;
    window.speechSynthesis?.cancel();
  }
  function speak(deck,card,unavailable){
    const synth=window.speechSynthesis;
    if(!synth||!window.SpeechSynthesisUtterance)return unavailable();
    try{
      const voices=synth.getVoices().filter(v=>v.localService);
      const language=decks[deck][2];
      const find=lang=>voices.find(v=>v.lang===lang)||voices.find(v=>v.lang.split(/[-_]/)[0]===lang.slice(0,2));
      const native=find(language),voice=native||find('en-US');
      if(!voice)return unavailable();
      const utterance=current=new SpeechSynthesisUtterance(native?card[2]:fallback(deck,card));
      utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=.8;
      utterance.onend=()=>{if(current===utterance)current=null;};
      utterance.onerror=()=>{if(current===utterance){current=null;unavailable();}};
      synth.speak(utterance);
    }catch{current=null;unavailable();}
  }
  function short(deck,row){
    // Short Latin equivalents for the quiz, not the traditional names.
    const equivalents={
      Hebrew:Object.fromEntries('Alef:A Bet:B Gimel:G Dalet:D He:H Vav:V Zayin:Z Het:KH Tet:T Yod:Y Kaf:K Lamed:L Mem:M Nun:N Samekh:S Ayin:A Pe:P Tsadi:TS Qof:Q Resh:R Shin:SH Tav:T'.split(' ').map(x=>x.split(':'))),
      Greek:Object.fromEntries('Alpha:A Beta:B Gamma:G Delta:D Epsilon:E Zeta:Z Eta:E Theta:TH Iota:I Kappa:K Lambda:L Mu:M Nu:N Xi:KS Omicron:O Pi:P Rho:R Sigma:S Tau:T Upsilon:Y Phi:F Chi:KH Psi:PS Omega:O'.split(' ').map(x=>x.split(':'))),
      Cyrillic:Object.fromEntries('Ah:A Beh:B Veh:V Geh:G Deh:D Ye:YE Yo:YO Zhe:ZH Ze:Z Ee:I Short-I:Y Ka:K El:L Em:M En:N Oh:O Pe:P Er:R Es:S Te:T Oo:U Ef:F Kha:KH Tse:TS Che:CH Sha:SH Shcha:SHCH Hard-sign:Ъ Y:Y Soft-sign:Ь Eh:E Yu:YU Ya:YA'.split(' ').map(x=>x.split(':'))),
      Hangul:Object.fromEntries('giyeok:G nieun:N digeut:D rieul:R mieum:M bieup:B siot:S ieung:NG jieut:J chieut:CH kieuk:K tieut:T pieup:P hieut:H ssanggiyeok:KK ssangdigeut:TT ssangbieup:PP ssangsiot:SS ssangjieut:JJ'.split(' ').map(x=>x.split(':')))
    };
    const family=deck[4];
    const map=equivalents[['Paleo-Hebrew','Proto-Sinaitic'].includes(family)?'Hebrew':family];
    const name=row[1].replace(/^Final /,'');
    return map?.[name]||map?.[name.replace(' ','-')]||name.toUpperCase();
  }
  return {decks,speak,stop,fallback,short};
})();
