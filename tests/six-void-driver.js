// Work from the visible copy and receiver dials. No game data is changed.
window.voidPilot=()=>{
  const ui=modal.querySelector('.six-controls');
  if(!ui)return;
  const mode=ui.dataset.college;
  if(mode==='void-walk'){
    sixPilot.advance(Number(ui.dataset.goal));return;
  }
  sixPilot.stop();
  const buttons=[...ui.querySelectorAll('button')];
  let next=buttons[0];
  if(mode==='void-splice'||mode==='void-dial'){
    const [current,goal]=ui.querySelector('h3').textContent.replace(/\s/g,'').split('→');
    const i=[...current].findIndex((letter,k)=>letter!==goal[k]);
    // Pull the first missing letter one position to the left.
    next=buttons[mode==='void-dial'?i:current.indexOf(goal[i],i+1)-1];
  }
  if(!next)throw Error('Missing Void action in '+modal.innerText);
  if(!next.disabled)next.click();
};
