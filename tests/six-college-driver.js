// Use the same buttons as a player. The next stop is the gold map marker.
// Read the patch lights, note names and current take from the visible panels.
window.collegePilot=()=>{
  const root=modal.querySelector('.six-game'),ui=root?.querySelector('.six-controls');
  if(root?.dataset.six!=='college')return sixPilot.stop();
  const write=root.querySelector('[data-outside] [data-write]');
  if(write){
    const note=root.querySelector('[data-outside] input');
    note.value='The cup on the desk';note.dispatchEvent(new Event('input'));
    write.click();return;
  }
  if(ui.dataset.college?.startsWith('void-'))return voidPilot();
  if(root.hasAttribute('data-deck')){
    sixPilot.advance(Number(ui.dataset.goal));return;
  }
  sixPilot.stop();
  const buttons=[...ui.querySelectorAll('button')];
  let next=buttons[0];
  if(ui.dataset.college==='choose'||ui.dataset.college==='guests'){
    next=ui.querySelector('[data-route]');
  }else if(ui.dataset.college==='band'){
    if(!next)return;
    next=buttons.find(b=>b.textContent.includes('too bad'))||next;
  }else if(ui.dataset.college==='mix'){
    const [before,goal]=ui.querySelector('h3').textContent.replace(/\s/g,'').split('→');
    next=buttons[[...before].findIndex((lit,i)=>lit!==goal[i])];
  }else if(ui.dataset.college==='sample'){
    const pattern=ui.querySelector('h3').textContent.split(/\s+/);
    const i=Number(root.querySelector('.six-head small').textContent.match(/(\d+)\//)[1]);
    next=buttons.find(b=>b.textContent===pattern[i]);
  }else if(ui.dataset.college==='meal'){
    next=buttons.find(b=>/Four fried chickens|White toast|Take the order/.test(b.textContent));
  }
  if(!next||next.disabled)throw Error('Missing college action in '+modal.innerText);
  next.click();
};
