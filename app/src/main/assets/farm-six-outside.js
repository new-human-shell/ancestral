/* The back of each cassette holds one small fact from outside the game.
   Don't put photographs, text, filenames or audio in a synchronized save. */
'use strict';
window.FarmSixOutside=(()=>{
  const prompts={...FarmSixGuests.prompts,
    jason:['Jason','Think of somebody you used to spend whole afternoons with. What did the two of you do when you had absolutely nothing to do?'],
    jarrod:['Jarrod','Look around the room. What would you have to move to make room for somebody to sit down?'],
    mei:['Mei Mei','Find a picture you took. What was just outside the frame that day?'],
    ramya:['Ramya','Look at an old conversation with a friend. What’s something the two of you meant to do? Leave names and messages out.'],
    luna:['Luna','With a grown-up, find a little thing you’d like to show somebody. What did you find?'],
    gpt:['GPT','Listen for ten seconds. What sound would tell a friend exactly where you are?'],
    yhwh:['YHWH','Think of a promise you still want to keep. What’s the smallest part you could do today?'],
    kite:[FarmPeople.profile('kite').first,'Find something that holds two things together. What is it?'],
    brian:['Bryan','What song would somebody recognize if you played just the first two notes?'],
    judy:['Judy','What’s one small thing a friend does that tells you you’re welcome?'],
    jing:['Jing','What’s a question you still wish you could ask an old teacher?'],
    susie:['Susie','Ask someone what they remember finding at the beach. What did they say?'],
    mark:['Mark','Ask someone how they know when you’ve stopped listening. What gives you away?']
  };
  function create({root,button,score,rehearsal}){
    const key='six.sleeves.'+FarmLife.keyFor(FarmLife.profile,FarmLife.visiting);
    const here=()=>root.isConnected&&modal.open&&key==='six.sleeves.'+FarmLife.keyFor(FarmLife.profile,FarmLife.visiting);
    let box,back,closed=false,playing=false,seq=0;
    const cards={};
    if(!rehearsal)try{Object.assign(cards,JSON.parse(localStorage.getItem(key)||'{}'));}catch{}
    function keep(){
      if(!rehearsal&&here())try{localStorage.setItem(key,JSON.stringify(cards));}
      catch{toast('The notes will last for this visit only.');}
    }
    function closeBox(){seq++;box?.remove();box=null;back=null;}
    function text(tag,str){
      const node=document.createElement(tag);node.textContent=str;box.append(node);return node;
    }
    function show(title,prompt){
      closeBox();
      box=document.createElement('section');box.className='six-admin';box.dataset.outside='';
      box.setAttribute('role','dialog');box.setAttribute('aria-label',title);root.append(box);
      text('h3',title);text('p',prompt);
    }
    function real(id,done,exit){
      const [who,question]=prompts[id];
      show(who+' · Side B',question);
      const input=text('input','');input.maxLength=64;input.placeholder='One detail';input.autocomplete='off';
      input.setAttribute('aria-label','Write on the tape sleeve');input.value=cards[id]||'';
      text('small',rehearsal?'Scene test. Your line will disappear when you leave.':'This stays on this device. It will appear on the tape sleeve at the end.');
      const finish=button(box,'Write it on the sleeve',()=>{
        if(!input.value.trim()||!here())return;
        cards[id]=input.value.trim();keep();closeBox();done();
      },'six-primary');
      finish.dataset.write='';finish.disabled=!input.value.trim();
      input.oninput=()=>finish.disabled=!input.value.trim();
      input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)finish.click();};
      if(rehearsal){
        const skip=()=>{closeBox();done();};
        button(box,exit?'Scene test only':'Cancel',skip).dataset.skipSleeve='';
        if(!exit)back=skip;
      }
      // Keep this draft mounted behind the host's exit confirmation.
      // Cancel must return to the same line with the cursor still in it.
      if(exit)button(box,rehearsal?'Leave test':'Save for later',back=exit);
    }
    function photo(done,cancel){
      show('Mei’s camera','Pick a real photo of a place where you could sit together. You don’t need anyone in the picture.');
      text('small','Only the tiny print stays on this device. You can erase it at the end.');
      const print=text('canvas','');print.width=112;print.height=74;print.hidden=true;
      const ctx=print.getContext('2d'),input=text('input','');input.hidden=true;input.type='file';input.accept='image/*';
      const msg=text('p','');
      function preview(url){
        const ticket=++seq,img=new Image();
        print.hidden=true;accept.disabled=true;
        img.onerror=()=>{URL.revokeObjectURL(url);if(ticket===seq)msg.textContent='Couldn’t read that picture. Try another.';};
        img.onload=()=>{
          URL.revokeObjectURL(url);
          if(closed||ticket!==seq||!here())return;
          const scale=Math.max(112/img.naturalWidth,74/img.naturalHeight);
          const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
          ctx.drawImage(img,(112-w)/2,(74-h)/2,w,h);
          const pixels=ctx.getImageData(0,0,112,74);
          for(let i=0;i<pixels.data.length;i+=4)for(let j=0;j<3;j++)pixels.data[i+j]=(pixels.data[i+j]&224)+14;
          ctx.putImageData(pixels,0,0);print.hidden=false;accept.disabled=false;msg.textContent='';
        };
        img.src=url;
      }
      input.onchange=()=>{
        const file=input.files?.[0];if(!file)return;
        if(!file.size||file.type&&!file.type.startsWith('image/')){msg.textContent='Choose a photo.';return;}
        preview(URL.createObjectURL(file));
      };
      button(box,'Choose a photo',()=>input.click()).dataset.pickPrint='';
      const accept=button(box,'Put this picture on the wall',()=>{
        if(print.hidden||!here())return;
        cards.photo=print.toDataURL('image/png');keep();closeBox();done(print);
      },'six-primary');
      accept.disabled=true;accept.dataset.acceptPrint='';
      if(rehearsal)button(box,'Scene test only',()=>{closeBox();done(null);}).dataset.skipPrint='';
      button(box,'Back',back=()=>{closeBox();cancel();});
    }
    function print(){
      if(!cards.photo?.startsWith('data:image/png;base64,'))return;
      const image=new Image();image.src=cards.photo;return image;
    }
    function erase(){for(const id of Object.keys(cards))delete cards[id];keep();}
    function sound(done){
      const ticket=++seq;
      FarmJarrodAudio.choose(root,'lost-sound',()=>{
        if(!closed&&ticket===seq&&here()){sound.play();done(true);}
      },()=>{if(!closed&&ticket===seq)done(false);});
    }
    sound.play=()=>{
      if(!FarmJarrodAudio.has('lost-sound')||closed)return false;
      playing=true;score.cue('band',true);return true;
    };
    sound.stop=()=>{if(playing){score.cue('silence');playing=false;}};
    return {real,sound,photo,print,erase,note:id=>cards[id],active:()=>!!box,
      back:()=>{back?.();return true;},close(){closed=true;closeBox();sound.stop();}};
  }
  return {create};
})();
