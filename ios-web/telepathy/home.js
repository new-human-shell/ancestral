'use strict';
FarmTelepathyMap.draw(document.querySelector('canvas'));
document.querySelector('#play').onclick=()=>FarmTelepathy.open(document.querySelector('#clue').value.trim());

const install=document.querySelector('#install'),button=document.querySelector('#prompt');
if(navigator.standalone)install.hidden=true;
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  button.hidden=false;
  button.onclick=()=>{
    button.hidden=true;
    event.prompt().catch(()=>{}); // The menu instructions stay available.
  };
});
window.addEventListener('appinstalled',()=>{install.hidden=true;});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
