/* The picture buttons, faces, numbers and prompts all work without a network.
   The vocabulary games share their recordings with the tracing cards. */
'use strict';
window.ABCPlay=(()=>{
  const lessons=[['trace','Learn the Alphabet','pencil'],['puppies','Puppies','pup'],['count','Count','兔'],['find','Listen','鸟'],['twins','Twins','pair'],['build','Build','blocks']];
  const animals='猫兔鸟狗鱼牛',pictures=Array.from('木月兔日鱼狗花猫山鸟牛雨');
  const card=ch=>ABCCards.find(row=>row[0]===ch);
  const words=(ch,language='both')=>{
    const [,en,zh]=card(ch),a=['english',en],b=['mandarin',zh];
    return language==='english'?[a]:language==='mandarin'?[b]:[a,b];
  };
  function shuffle(list){
    for(let i=list.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  }
  // Paint on a small fixed grid. Large targets retain the same crisp edges.
  function art(kind,happy=false){
    const c=document.createElement('canvas');c.width=c.height=48;c.setAttribute('aria-hidden','true');
    const d=c.getContext('2d'),{rect:r,ellipse:e,poly:p}=FarmArt.brush(d);
    const ink='#422942',milk='#fff9dd',pink='#ff9097',gold='#ffbf43',leaf='#22855e',lime='#91d24d';
    const oval=(x,y,w,h,color)=>{e(x,y,w,h,ink);e(x,y,w-1,h-1,color);};
    function eyes(x,y){
      for(const i of [-1,1]){
        const a=x+i*8;
        e(a+i*3,y+4,3,2,pink);
        if(happy){r(a-2,y,5,1,ink);r(a-1,y-1,3,1,ink);}
        else{e(a,y,2,3,ink);r(a-1,y-2,2,2,'white');}
      }
    }
    function sprout(y){
      r(22,y,4,43-y,leaf);
      for(const x of [17,30]){
        oval(x,y+6,7,4,leaf);e(x,y+5,5,2,lime);
      }
    }
    if(kind==='pencil'){
      p([[3,44],[7,29],[34,2],[46,13],[18,40]],ink);
      p([[6,41],[9,30],[34,4],[44,13],[17,38]],gold);
      p([[6,41],[9,30],[17,38]],'#ffdfa2');p([[6,41],[7,36],[11,40]],ink);
      p([[28,11],[34,4],[44,13],[37,20]],pink);
      p([[26,13],[29,10],[39,19],[36,22]],ink);
      p([[11,28],[25,14],[27,16],[13,30]],milk);
    }else if(kind==='pair'){
      for(const [x,col] of [[13,'#b080de'],[33,'#78dce5']]){
        oval(x,24,12,15,col);oval(x-3,20,6,5,milk);r(x-5,18,3,4,ink);
        r(x+3,18,3,4,ink);r(x-2,26,6,2,ink);
      }
    }else if(kind==='door'){
      oval(24,22,18,19,ink);r(6,22,37,23,ink);
      e(24,22,16,17,'#ba6660');r(8,21,33,22,'#b96351');
      for(let i=9;i<41;i+=4){const top=23-Math.floor(Math.sqrt(250-(i-24)**2));r(i,top,3,42-top,'#eb9961');}
      r(5,42,39,3,ink);r(6,42,37,1,gold);
      oval(24,18,8,8,ink);e(24,18,6,6,'#408ea2');
      r(23,12,2,13,milk);r(18,17,13,2,milk);oval(35,32,3,3,gold);r(34,30,2,2,milk);
    }else if(kind==='carrot'){
      for(const [x,y] of [[15,12],[24,8],[33,12]]){oval(x,y,5,7,leaf);e(x-1,y-1,3,5,lime);}
      r(21,12,6,9,leaf);
      p([[11,18],[15,15],[33,15],[37,18],[35,26],[26,45],[22,45],[13,26]],ink);
      p([[13,19],[16,17],[32,17],[35,19],[33,26],[25,43],[23,43],[15,26]],'#f16a2e');
      p([[14,19],[30,18],[27,30],[23,40],[16,26]],'#ffa334');
      r(16,19,9,2,'#ffe28d');r(27,25,7,2,'#b8492e');r(17,29,6,2,'#c34a26');r(23,35,5,2,'#c34a26');
    }else if(kind==='花'){
      sprout(27);
      for(let i=0;i<8;i++)oval(24+Math.round(12*Math.cos(i*.7854)),18+Math.round(12*Math.sin(i*.7854)),5,6,'#ff8896');
      oval(24,18,8,8,gold);r(19,14,5,2,'#fffbb3');
    }else if(kind==='木'){
      r(18,17,11,27,ink);r(20,18,7,25,'#af5e35');r(21,18,2,22,'#e79450');
      for(const [x,y] of [[14,23],[32,23],[23,14]]){
        oval(x,y,11,11,leaf);e(x-1,y-2,9,8,'#5cb35e');e(x-3,y-5,5,4,lime);
        r(x-3,y+1,4,4,'#e64346');r(x-2,y+1,2,2,'#ffcf7a');
      }
    }else if(kind==='月'){
      oval(21,24,18,20,'#ffce56');e(22,21,15,17,'#fff183');
      d.globalCompositeOperation='destination-out';e(31,17,16,18,'black');d.globalCompositeOperation='source-over';
      for(const [x,y] of [[35,12],[25,23],[41,29]]){
        r(x-1,y-5,3,11,'#ef9328');r(x-4,y-1,9,3,'#ef9328');r(x-1,y-2,3,5,'#fff99b');
      }
    }else if(kind==='日'){
      for(let i=0;i<12;i++)e(Math.round(24+20*Math.cos(i*Math.PI/6)),Math.round(24+20*Math.sin(i*Math.PI/6)),2,2,'#ef8332');
      oval(24,24,16,16,'#ffa428');e(23,22,14,13,'#ffdf63');eyes(24,23);r(21,29,7,1,ink);
    }else if(kind==='山'){
      for(const [x,y,col] of [[31,6,'#518e9c'],[16,14,'#589073']]){
        p([[x,y],[x-16,41],[x+16,41]],ink);p([[x,y+3],[x-14,40],[x+14,40]],col);
        p([[x,y+3],[x-13,39],[x,39]],'#91c6ad');
        p([[x,y+3],[x-5,y+17],[x,y+14],[x+3,y+18],[x+5,y+15]],'white');
      }
    }else if(kind==='雨'){
      for(const [x,y] of [[13,19],[24,14],[35,19]])oval(x,y,10,10,'#66a4d7');
      r(8,17,33,10,'#86badc');e(22,12,7,5,milk);r(9,14,18,4,milk);
      for(const x of [10,19,28,37]){const y=x%2?37:32;p([[x,y-4],[x-3,y+5],[x+2,y+5]],'#197fb7');}
    }else if(kind==='鱼'){
      p([[26,24],[45,10],[44,38]],ink);p([[29,24],[43,14],[42,34]],'#f08b62');
      oval(20,24,17,13,'#f36a39');e(18,22,14,10,'#ffa24d');r(21,14,4,21,milk);
      oval(12,22,5,6,milk);e(11,22,2,3,ink);r(10,20,1,2,'white');r(8,30,5,1,ink);
      oval(28,26,6,4,'#dc512d');
    }else if(kind==='鸟'){
      for(const x of [17,29]){r(x,37,2,7,ink);r(x-3,43,7,2,ink);}
      p([[26,28],[46,19],[44,32],[32,36]],ink);p([[28,28],[44,22],[42,31],[32,35]],'#3a96c8');
      oval(22,26,16,15,'#418ab7');e(21,23,14,12,'#7acef4');e(18,31,10,8,milk);
      oval(30,30,8,6,'#2b8bbd');e(29,28,5,2,'#54c0d4');
      p([[0,24],[10,20],[10,27]],'#cd601e');e(15,21,2,3,ink);r(14,19,2,2,'white');
      r(21,7,3,6,ink);r(24,6,5,3,ink);
    }else{
      const rabbit=kind==='兔',cat=kind==='猫',dog=kind==='狗',cow=kind==='牛';
      const coat=rabbit||cow?milk:cat?'#efa444':'#c77942';
      for(const i of [-1,1]){
        const x=24+i*10;
        if(rabbit){oval(x,14,6,13,coat);e(x,15,3,10,pink);}
        if(cat){p([[x-8,22],[x+6*i,4],[x+8,22]],ink);p([[x-6,21],[x+5*i,8],[x+6,21]],pink);}
        if(cow){oval(x,13,4,9,gold);oval(x+6*i,17,7,5,ink);e(x+6*i,17,4,2,pink);}
        if(dog)oval(x+5*i,23,7,14,'#7d4435');
      }
      oval(24,29,18,15,coat);e(24,33,13,9,milk);
      if(cat)for(const x of [19,23,27])r(x,16,2,x===23?7:4,'#be572d');
      if(cow)e(13,24,6,6,'#70535a');
      eyes(24,27);
      if(cow){oval(24,36,10,6,pink);r(18,35,2,3,ink);r(28,35,2,3,ink);}
      else{
        r(21,31,6,2,ink);r(23,33,2,2,ink);r(20,35,3,1,ink);r(25,35,3,1,ink);
        if(happy){r(21,36,6,4,ink);r(22,38,4,2,pink);}
        if(cat)for(const x of [3,38]){r(x,33,8,1,ink);r(x,36,8,1,ink);}
      }
    }
    return c;
  }
  function button(parent,label,click){
    const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);
    b.onclick=click;parent.append(b);return b;
  }
  function hop(el){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    el.animate([{transform:'translateY(0)'},{transform:'translateY(-8px)'},{transform:'translateY(0)'}],{duration:300});
  }
  function picnic(board,n,say,win,hint){
    const digits='一二三四五',goal=n%5+1,ch=digits[goal-1];
    let count=0;
    board.innerHTML='<div class="abc-rabbit"></div><div class="abc-patch"></div>';
    const [lawn,patch]=board.children;
    const prompt=()=>say(...words(ch));
    const bunny=button(lawn,'Rabbit',()=>{hop(bunny);say(...words('兔'));});
    bunny.className='picnic-bunny';bunny.append(art('兔'));
    const bubble=button(lawn,'Hear '+goal,prompt);
    bubble.innerHTML='<b>'+goal+'</b><span lang="zh-CN">'+ch+'</span><small>'+card(ch)[2]+'</small>';
    bubble.className='abc-bubble';
    function feed(b){
      if(b.disabled)return;
      b.disabled=true;
      const carrot=b.firstChild;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const from=b.getBoundingClientRect(),to=bunny.getBoundingClientRect();
        const x=to.left+to.width*.5-from.left-from.width*.5,y=to.top+to.height*.7-from.top-from.height*.5;
        const flight=carrot.animate([{transform:'scale(1)'},{transform:'translate('+x*.48+'px,'+(y*.65-24)+'px) rotate(24deg)'},{transform:'translate('+x+'px,'+y+'px) scale(.15)'}],{duration:360,easing:'ease-in-out'});
        flight.onfinish=()=>carrot.remove();
      }else carrot.remove();
      b.dataset.picked=String(++count);
      b.setAttribute('aria-label','Fed '+count);
      b.append(art('花'));
      hop(bunny);
      if(count===goal){bunny.replaceChildren(art('兔',true));win(ch);}
      else{
        hint((goal-count)+' more!');
        say(...words(digits[count-1]));
      }
    }
    for(let i=0;i<goal;i++){
      const b=button(patch,'Feed carrot '+(i+1),()=>feed(b));
      b.append(art('carrot'));
    }
    return {prompt,hint:goal===1?'Tap the carrot!':'Tap '+goal+' carrots!'};
  }
  function listen(board,n,say,win,hint,book,save){
    const ch=pictures[n%pictures.length],target=card(ch);
    const options=shuffle([ch,...shuffle(pictures.filter(i=>i!==ch)).slice(0,2)]);
    let language=book.language,solved=false;
    const prompt=()=>say(...words(ch,language));
    board.innerHTML='<div class="abc-languages"></div><div class="abc-question"></div><div class="abc-pictures"></div>';
    const [tabs,question,pics]=board.children;
    const hear=button(question,'Hear the word',prompt);
    function update(){
      for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.voice===language));
      hear.innerHTML='<i class="abc-speaker"></i>'+(language==='mandarin'?'':target[1])+
        (language==='english'?'':'<span lang="zh-CN">'+ch+'</span><small>'+target[2]+'</small>');
    }
    for(const [id,name] of [['english','English'],['both','Both'],['mandarin','中文']]){
      const b=button(tabs,name,()=>{book.language=language=id;save();update();prompt();});
      b.dataset.voice=id;b.textContent=name;
    }
    update();
    for(const option of options){
      const b=button(pics,card(option)[1],()=>{
        if(solved){say(...words(option,language));return;}
        hop(b);
        if(option!==ch){
          b.classList.add('abc-heard');
          hint('Try another picture');
          say(...words(option,language),...words(ch,language));
          return;
        }
        b.classList.add('abc-match');solved=true;
        b.replaceChildren(art(ch,true));win(ch,language);
      });
      b.append(art(option));
    }
    return {prompt,hint:'Tap the picture!'};
  }
  function twins(board,n,say,win,hint){
    const pairs=Math.min(animals.length,2+Math.floor(n/3));
    const friends=shuffle(pairs<4?Array.from(animals):pictures.slice()).slice(0,pairs);
    const deck=shuffle([...friends,...friends]);
    let open=[],matched=0;
    board.innerHTML='<div class="abc-doors"></div>';
    const doors=board.firstChild;
    doors.dataset.pairs=String(pairs);
    function close(b){
      b.replaceChildren(art('door'));b.setAttribute('aria-label','Open door '+(b.index+1));b.className='';
    }
    function flip(b){
      const ch=deck[b.index];
      if(b.classList.contains('abc-match'))return say(...words(ch));
      // Leave two different animals visible until the child chooses to move on.
      if(open.length===2){open.forEach(close);open=[];}
      if(open[0]===b)return say(...words(ch));
      b.replaceChildren(art(ch));b.setAttribute('aria-label',card(ch)[1]);b.className='abc-open';hop(b);
      open.push(b);
      if(open.length===2&&deck[open[0].index]===ch){
        for(const friend of open){friend.className='abc-match';friend.replaceChildren(art(ch,true));}
        open=[];matched++;
        if(matched===pairs)return win(ch);
        hint(pairs-matched===1?'One pair left!':(pairs-matched)+' pairs left!');
      }else hint(open.length===1?'Find its twin!':'Try two more!');
      say(...words(ch));
    }
    deck.forEach((ch,i)=>{
      const b=button(doors,'',()=>flip(b));b.index=i;close(b);
    });
    return {prompt:()=>{},hint:'Open two doors!'};
  }
  function attach(nav,stage,{say,switchTo,award,save,cats}){
    const activities={puppies:ABCPuppies.play,count:picnic,find:listen,twins,build:(...args)=>ABCBuild.play(...args)};
    let active='trace',book;
    function round(id){
      const panel=document.createElement('section');
      panel.dataset.game=id;
      const n=book.rounds[id]||0;
      panel.innerHTML='<div class="abc-playboard"></div><div class="abc-finish"><span role="status"></span><button type="button">Next<i class="abc-right"></i></button></div>';
      const [board,foot]=panel.children;
      const [message,next]=foot.children;
      let won=false;
      function win(ch,language){
        if(won||active!==id||!panel.isConnected)return;
        won=true;
        panel.classList.add('abc-happy');
        message.textContent='Hooray! +3 tickets';
        book.rounds[id]=n+1;
        award(ch?words(ch,language):[],game.cheer);
      }
      const game=activities[id](board,n,say,win,line=>{message.textContent=line;},book,save);
      message.textContent=game.hint;
      next.onclick=()=>{
        if(!won&&id!=='twins'){book.rounds[id]=n+1;save();}
        panel.replaceWith(round(id));
      };
      panel.replay=game.prompt;game.prompt();
      return panel;
    }
    function select(id){
      if(active===id&&id!=='trace')return stage.querySelector('[data-game="'+id+'"]').replay();
      active=id;switchTo(id);
      stage.hidden=id==='trace';
      for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.room===id));
      for(const panel of stage.children)panel.hidden=panel.dataset.game!==id;
      if(id!=='trace'){
        const existing=stage.querySelector('[data-game="'+id+'"]');
        if(existing)existing.replay();
        else stage.append(round(id));
      }
    }
    for(const [id,label,image] of lessons){
      const b=button(nav,label,()=>select(id));
      const icon=id==='puppies'?ABCPuppies.icon():id==='build'&&window.ABCBuild?ABCBuild.icon():art(image);
      b.dataset.room=id;b.append(icon,document.createTextNode(label));
    }
    const kittens=button(nav,'Cat Sort',cats);
    kittens.dataset.room='cats';kittens.append(ABCCatArt.icon(),document.createTextNode('Cats'));
    return saved=>{
      book=saved;active='trace';stage.replaceChildren();stage.hidden=true;
      for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.room==='trace'));
    };
  }
  return {attach,art,words,pictures,shuffle};
})();
