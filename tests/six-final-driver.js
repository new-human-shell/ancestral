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
  if(stage==='fade')return false;
  if(stage==='choice'){
    const [hp,bond]=[...panel.querySelectorAll('.sb-team b')].map(b=>Number(b.textContent));
    const info=panel.querySelector('.sb-threat').textContent;
    if(info.includes('counter'))return pick('brace');
    if(hp<207&&bond>=2&&!info.includes('Repeat mend'))return pick('mend');
    if(bond>=3&&panel.querySelector('[data-final=double]:enabled')&&!info.includes('Repeat double'))return pick('double');
    if(info.includes('Repeat strike')||hp<75||info.includes('Lose 1 Bond'))return pick('brace');
    return pick('strike');
  }
  if(stage==='copy'){
    const answer=[...panel.querySelectorAll('button')].find(b=>/Start on F|Squeeze her hand|Knock/.test(b.textContent));
    return pick(answer.dataset.final);
  }
  return pick({offer:'listen',loop:'retry',reply:'back',won:'finish',lost:'regroup'}[stage]);
};
