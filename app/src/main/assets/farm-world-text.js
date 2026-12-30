/* Only transcriptions supplied with the game belong in @world. Register
   on script load so searches also reach rooms the player hasn't visited. */
'use strict';
window.FarmWorldText=(()=>{
  const entries=new Map();
  function register(path,text){
    if(entries.has(path))throw new Error('Duplicate world file '+path);
    entries.set(path,text);
  }
  function files(){
    return Array.from(entries,([path,text])=>({path,text}));
  }
  return {register,files};
})();
