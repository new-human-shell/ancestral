// One real decision. During animation let the cartridge clock run.
window.sixFinalPilot=()=>{
  const panel=document.querySelector('.sb-panel[data-final-stage]');
  if(!panel)return false;
  const pick=key=>{
    const b=panel.querySelector('[data-final="'+key+'"]:enabled');
    if(!b)throw Error('No '+key+' in '+panel.innerText);
    b.click();return true;
  };
  const stage=panel.dataset.finalStage;
  if(stage==='action'){panel.querySelector('[data-skip-invocation]')?.click();return false;}
  if(stage==='fade')return false; // Receipt-verified builds before Gift.
  if(stage==='memory')return panel.querySelector('[data-final=continue]:enabled')?pick('continue'):false;
  if(stage==='giftTalk')return panel.querySelector('[data-final=next]:enabled')?pick('next'):false;
  if(stage==='gift'||stage==='celebration'){
    panel.querySelector('[data-skip-invocation]:enabled')?.click();return false;
  }
  if(stage==='choice'){
    const health=[...panel.querySelectorAll('.sb-life em')].map(b=>parseInt(b.style.width));
    const low=Math.min(...health),info=panel.querySelector('.sb-threat').textContent;
    const enabled=k=>panel.querySelector('[data-final="'+k+'"]:enabled');
    if(enabled('gift'))return pick('gift');
    if(info.includes('counter'))return pick('brace');
    if(panel.querySelector('[data-octet]:enabled'))return pick('double');
    if(low<63&&/Heal all|Heal \+ revive/.test(enabled('solo')?.textContent))return pick('solo');
    if(enabled('double')&&!info.includes('Repeat double')){
      pick('double');
      const allies=[...panel.querySelectorAll('[data-ally]:enabled')];
      const best=(low<63&&allies.find(b=>b.textContent.includes('Heal + revive')))||
        allies.find(b=>b.textContent.includes('108 damage'))||
        allies.find(b=>b.textContent.includes('Hit + shield'))||allies[0];
      if(best){best.click();return true;}
      panel.querySelector('[data-cancel]').click();
    }
    if(info.includes('Repeat strike')||info.includes('−1 Bond')||low<24)return pick('brace');
    return pick('strike');
  }
  if(stage==='copy'){
    const answer=[...panel.querySelectorAll('button')].find(b=>/Send the new squirrel|Squeeze her hand|Text him/.test(b.textContent));
    return pick(answer.dataset.final);
  }
  // Exercise the optional reunion as well as the battle in story traversals.
  if(stage==='won'&&panel.querySelector('[data-final=epilogue]'))return pick('epilogue');
  return pick({offer:'listen',loop:'retry',reply:'back',won:'finish',lost:'regroup'}[stage]);
};
