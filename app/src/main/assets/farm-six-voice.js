/* Optional rapid reading of the trial transcript. Story dialogue is text only. */
'use strict';
window.FarmSixVoice=(()=>{
  function attach(root){
    const bridge=window.AncestralNative,local=bridge?.speakQuest&&bridge.stopQuestVoice;
    const web=window.speechSynthesis;
    const panel=root.querySelector('.six-playlist'),mode=panel.querySelector('select');
    let enabled=FarmLife.get('sixClerk',false),speaking=false;
    const button=document.createElement('button');
    button.type='button';
    function update(){
      button.textContent='Court clerk  ·  '+(enabled?'on':'off');
      button.setAttribute('aria-pressed',String(enabled));
      button.disabled=mode.value==='silent';
    }
    function quiet(){
      if(!speaking)return;
      speaking=false;
      if(local)bridge.stopQuestVoice();
      else web?.cancel();
    }
    function readTranscript(line){
      quiet();
      if(!enabled||!line||document.hidden||mode.value==='silent'||!panel.hidden)return;
      if(local){
        bridge.speakQuest('court',line);speaking=true;
      }else if(web){
        const available=web.getVoices().filter(v=>v.localService&&/^en[-_]/i.test(v.lang));
        if(!available.length)return;
        const u=new SpeechSynthesisUtterance(line);
        u.voice=available.find(v=>v.lang==='en-US')||available[0];
        u.pitch=.88;u.rate=3.1;
        web.speak(u);speaking=true;
      }
    }
    if(local||web){
      panel.insertBefore(button,panel.querySelector('[data-return]'));update();
      button.onclick=()=>{enabled=!enabled;FarmLife.set('sixClerk',enabled);quiet();update();};
      mode.addEventListener('change',()=>{quiet();update();});
    }
    const hide=()=>{if(document.hidden)quiet();};
    document.addEventListener('visibilitychange',hide);
    return {readTranscript,quiet,close(){quiet();document.removeEventListener('visibilitychange',hide);}};
  }
  return {attach};
})();
