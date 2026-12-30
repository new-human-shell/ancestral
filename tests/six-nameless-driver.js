// Walk the map and use the same menu labels as a player.
window.sideB=()=>{
  const root=modal.querySelector('.six-game'),tray=root?.querySelector('.six-controls');
  if(!root)return;
  if(root.hasAttribute('data-deck'))return sixPilot.advance(Number(tray.dataset.goal));
  sixPilot.stop();
  if(root.querySelector('[data-skip-print]'))return root.querySelector('[data-skip-print]').click();
  if(root.querySelector('[data-skip-duet]'))return root.querySelector('[data-skip-duet]').click();
  const mode=tray.dataset.ending;
  if(mode==='mask')return;
  if(mode==='fight')return sixFinalPilot();
  const choices=[...tray.querySelectorAll('button')];
  const action=mode==='quiz'?choices.find(b=>['The chair','So it wouldn’t say zero','Daddy showed her pictures'].includes(b.textContent)):choices[0];
  if(!action)throw Error('No action at '+mode+' '+modal.innerText);
  action.click();
};
