/* Use the device's installed voices, never transmit a line or record audio. */
'use strict';
window.FarmSixVoice=(()=>{
  function attach(root){
    const bridge=window.AncestralNative,local=bridge?.speakQuest&&bridge.stopQuestVoice;
    const web=window.speechSynthesis;
    const panel=root.querySelector('.six-playlist'),mode=panel.querySelector('select');
    let enabled=FarmLife.get('sixSpoken',true),speaking=false;
    const button=document.createElement('button');
    button.type='button';
    function update(){
      button.textContent='Luna & the clerk  ·  Voices '+(enabled?'on':'off');
      button.setAttribute('aria-pressed',String(enabled));
      button.disabled=mode.value==='silent';
    }
    function quiet(){
      if(!speaking)return;
      speaking=false;
      if(local)bridge.stopQuestVoice();
      else web?.cancel();
    }
    function speak(id,line){
      quiet();
      if(!enabled||!line||document.hidden||mode.value==='silent'||!panel.hidden)return;
      const child=id==='luna';
      if(local){
        bridge.speakQuest(id,line);speaking=true;
      }else if(web){
        const available=web.getVoices().filter(v=>v.localService&&/^en[-_]/i.test(v.lang));
        if(!available.length)return;
        const u=new SpeechSynthesisUtterance(line);
        u.voice=available.find(v=>v.lang==='en-US')||available[0];
        u.pitch=child?1.45:.88;u.rate=child ? .9:3.1;
        web.speak(u);speaking=true;
      }
    }
    if(local||web){
      panel.insertBefore(button,panel.querySelector('[data-return]'));update();
      button.onclick=()=>{enabled=!enabled;FarmLife.set('sixSpoken',enabled);quiet();update();};
      mode.addEventListener('change',()=>{quiet();update();});
      if(!local)web.getVoices();
    }
    const hide=()=>{if(document.hidden)quiet();};
    document.addEventListener('visibilitychange',hide);
    return {speak,quiet,close(){quiet();document.removeEventListener('visibilitychange',hide);}};
  }
  return {attach};
})();
