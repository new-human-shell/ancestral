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
  const decks=[
    ['Latin ABC',latinCards(false),'en-US','Ancestral Alphabet'],
    ['Latin abc',latinCards(true),'en-US','Ancestral Alphabet'],
    ['Greek capitals',greekCards(false),'el-GR','Ancestral Alphabet'],
    ['Greek small',[...greekCards(true),['ς','Final sigma','σίγμα τελικό']],'el-GR','Ancestral Alphabet'],
    ['Hebrew',[...hebrewCards(false),...finals],'he-IL','Ancestral Hebrew'],
    ['Paleo-Hebrew',hebrewCards(true),'he-IL','Ancestral Phoenician']
  ];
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
      const utterance=current=new SpeechSynthesisUtterance(native?card[2]:card[1]);
      utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=.8;
      utterance.onend=()=>{if(current===utterance)current=null;};
      utterance.onerror=()=>{if(current===utterance){current=null;unavailable();}};
      synth.speak(utterance);
    }catch{current=null;unavailable();}
  }
  return {decks,speak,stop};
})();
