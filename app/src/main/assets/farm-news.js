/* A paper you can read offline. Its clock is the phone's local time, even
   while the family album is open to a different century. */
'use strict';
window.FarmNews=(()=>{
  const stories=[
    ['shampoo','Consumer affairs','Is your shampoo lying to you?',
      'According to the bottle, 97 percent of people saw a difference after one wash. So did we. There was less shampoo.',
      'The company says its claims have been independently verified.',
      'We asked for the name of the independent party. It was the conditioner.'],
    ['bus','World','Epstein sighted in Tel Aviv. Is it AI?',
      'In the seven seconds of footage reviewed by this newspaper, the man is behind a bus for six. For the seventh, so is the camera.',
      'We sent the video to three of the world’s leading experts in artificial intelligence. All three asked to see it without the bus.',
      'Our graphics department has now removed the bus. There’s a second bus.'],
    ['x','Education','School district to find x once and tell everybody',
      'The answer will be announced over the intercom at 8:15 Monday morning.',
      '“I got six,” said a seventh grader who asked to remain anonymous in case it wasn’t six.',
      'A teacher has raised the possibility that x could be different on Tuesday. The board will hear from her in closed session.'],
    ['clock','Science','Researchers halt aging in fourteen clocks',
      'All fourteen remain exactly as old as they were when the batteries came out.',
      'A preliminary trial in humans was less encouraging. By the time the participants had figured out how to open the little door on the back, one had turned forty.'],
    ['moth','Opinion','An open letter to whoever put the glass in this door',
      'I can see the light. I can see a perfectly good way of getting to the light.',
      'I have now tried that way several thousand times, at considerable personal expense.',
      'Please open the door. I will be on the other side of it, trying to get out.'],
    ['chair','City desk','Town approves second place to go',
      'The council voted 6–1 to put a bench across the street from the bench.',
      '“I’d like to be able to go somewhere else and still see if anybody comes,” said the man who has been sitting on the first bench since April.',
      'He voted against it. That afternoon he’d seen somebody coming.'],
    ['tooth','Markets','Tooth Fairy asks child to stop doing that',
      'A fourth tooth in six days has forced the fairy to sell a small position in municipal bonds.',
      'The child says the loose one on the left is probably good for another week.',
      'During the interview he kept moving it back and forth with his tongue.'],
    ['tape','Arts','Band reunites to listen to tape of last time band reunited',
      'At the end of side A, somebody on the tape said, “We should do this more often.”',
      'The drummer got up and turned it over.',
      'Side B begins with the sound of four men laughing. None of them can remember why. They’ve been playing that part all afternoon.'],
    ['rain','Weather','Heavy rain expected inside one sleeve',
      'A cold front is moving down the right arm of a man washing a pan.',
      'The man says he felt the first drops at his wrist. He is holding very still.',
      'Residents of the elbow have been advised to move to higher ground.'],
    ['plane','Travel','Connecting flight arrives just in time to see itself leave',
      'Passengers at Gate B7 applauded as the aircraft they were still on pulled away from the gate.',
      'The airline has issued each passenger a voucher for one night at the airport hotel.',
      'The hotel says everybody’s already checked in.'],
    ['book','Investigations','Tax shelter accused of giving away all the merchandise',
      'Investigators examining a church basement found three hundred books, a tin of biscuits and no cash register.',
      '“We watched a man walk out with a book,” the lead investigator said. “We followed him for six blocks waiting for somebody to collect the money.”',
      'He got home and read it.'],
    ['dog','Courts','Girl, 3, wins right to call every dog a puppy',
      'The dog at the center of the case is sixteen. He has a gray muzzle, a prescription diet and one good ear.',
      'When the plaintiff said “puppy,” he stood up.',
      'The defense rested. So did the dog.'],
    ['plate','Dining','Waiter tells man to enjoy his meal. Man says “You too.” They do.',
      'Instead of spending the next forty years thinking about what he’d said, the man slid the other chair out with his foot.',
      'The waiter had fifteen minutes left on his break. He went to the kitchen and came back with two forks.',
      'They split the pie.'],
    ['phone','Technology','Phone dies. Man remembers how to get home.',
      'After a brief period of uncertainty, the man recognized a tree.',
      '“There used to be a gas station there,” he said a little farther on. “That’s where we turned.”',
      'He made it home eleven minutes early and sat in the car trying to remember who “we” was.'],
    ['goat','Traffic','Goat in parked car declines to say who was driving',
      'The goat was in the passenger seat when an officer approached. By the time he got around to that side of the vehicle, it was in the driver’s seat.',
      'This continued for some time.',
      'The officer has requested a second officer.'],
    ['mail','Business','Entire office out of office. Work continues at usual pace.',
      'At 9:01 an automatic reply thanked a second automatic reply for reaching out.',
      'The second thanked the first for its patience and referred it to a third, who was on vacation until Thursday.',
      'By lunch they’d picked a date for the picnic.'],
    ['moon','Space','Moon follows family all the way to grandma’s house',
      'The family took three left turns, stopped for gas and went through a tunnel.',
      '“I thought we’d lost him,” said a witness in the back seat. “Then I looked out Mommy’s window.”',
      'A curtain has been left open in the guest room so he’ll know where they are.'],
    ['key','Housing','Man who moved out in 1998 still has key to this house',
      'It’s the little brass one between the mailbox key and the plastic tag from a grocery store that closed in 2004.',
      '“You can throw it away,” the present owner told him.',
      '“I know,” he said.'],
    ['governor','Politics','Local politician eats baby, promoted to governor',
      'The vote was 8–1. The lone dissenter said she’d been under the impression they were voting on whether to have him arrested.',
      'The committee declined to release the minutes, citing a need to protect the family.',
      '“Which family?”',
      '“His.”'],
    ['vampire','Employment','Vampire hired to run blood bank',
      'He was the only applicant willing to work nights. He had six hundred years of relevant experience. And he’d been standing outside the building waiting to be invited in since 1973.',
      'In his first week, the new director reduced waste to zero.',
      'He has also reduced inventory to zero.'],
    ['press','Media','Investigation finds every local newspaper but this one accepts bribes',
      'Our reporters spent six months attempting to bribe the editors of every newspaper in town. Every single one took the money.',
      'We asked our own editor why he’d declined to participate.',
      '“You can’t offer a man his own money,” he said.'],
    ['password','Justice','Court rules man is same person he was three passwords ago',
      'The defendant identified six bicycles, two traffic lights and a corner of a bus.',
      'Under cross-examination he correctly named his first pet. The prosecution then produced a veterinary record in which the name was capitalized.',
      'The jury deliberated for thirty seconds. By then the verdict had expired.'],
    ['stone','Labor','Sisyphus offered opportunity to work from home',
      'On Monday morning a truck backed up to the house and tipped a boulder onto the lawn.',
      '“It’s flat here,” he told the driver.',
      'The driver looked at his clipboard. “The hill’s coming Wednesday.”'],
    ['microscope','Research','Study finds more research needed. Second study scheduled.',
      'The original study, which took nine years, was designed to determine whether a second study was necessary.',
      'The first eight years were inconclusive.',
      'Then somebody pointed out that if everyone went home, the lab would have to get rid of the espresso machine.']
  ];
  // Six headlines every four local hours. A whole deck runs before
  // reshuffling. Keep the lead page clear of the previous edition even
  // across decks, without saving a reading history or consulting a server.
  const size=6,editions=stories.length/size;
  function shuffle(seed){
    const order=stories.slice();
    for(let i=order.length-1;i>0;i--){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const j=Math.floor(seed/4294967296*(i+1));
      [order[i],order[j]]=[order[j],order[i]];
    }
    return order;
  }
  function edition(now){
    const slot=Math.floor(now.getHours()/4);
    const number=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)*6+slot;
    const cycle=Math.floor(number/editions),start=(number-cycle*editions)*size;
    const order=shuffle(cycle),prior=new Set(shuffle(cycle-1).slice(-size));
    // Swaps use only the middle pages. The last six stay in their
    // original positions, so the preceding edition is always knowable.
    let j=size;
    for(let i=0;i<size;i++)if(prior.has(order[i])){
      while(prior.has(order[j]))j++;
      [order[i],order[j]]=[order[j],order[i]];
    }
    return {order:order.slice(start).concat(order.slice(0,start)),slot,
      date:now.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})};
  }
  function illustrate(canvas,id,index,large){
    const {r,e,f,line,box,d,w,h}=FarmPlacesArt.kit(canvas);
    const ink='#202a36',milk='#fff0cc',gold='#efb540',berry='#ab3041',teal='#175664',mint='#80bfb5',blue='#5685ad';
    const [bg,tint]=[['#99cabc','#337575'],['#edb285','#b45843'],['#86a9c9','#365285']][index%3];
    r(0,0,w,h,bg);
    const x=w>>1,y=h>>1;
    if(large){
      // Two-colour newsprint with a small registration offset.
      for(let k=0;k<22;k++){
        const a=k*Math.PI/11;
        f([[x,y],[x+100*Math.cos(a),y+100*Math.sin(a)],[x+100*Math.cos(a+.14),y+100*Math.sin(a+.14)]],tint+'35');
      }
      e(x,y,29,29,milk);e(x,y,27,27,bg);
    }
    for(let u=0;u<w;u+=3)for(let v=(u%2)*2;v<h;v+=4)if(Math.abs(u-x)>15)r(u,v,1,1,tint+'6a');
    d.save();d.translate(x-16,y-16);
    e(16,29,13,2,tint);
    switch(id){
      case 'shampoo':
        box(12,1,9,6,berry);box(9,6,15,22,milk,ink,'#fff');r(11,5,11,3,milk);
        r(10,12,13,10,teal);e(16,17,4,3,milk);e(16,17,2,2,ink);
        for(const [u,v] of [[5,6],[2,12],[28,2],[27,22]]){e(u,v,2,2,milk);r(u,v,1,1,bg);}
        break;
      case 'bus':
        e(22,8,7,7,gold);
        for(let i=0;i<6;i++)box(i*5+1,7+(i*3)%6,5,11,milk,teal);
        box(0,12,32,15,berry,ink,gold);
        for(const k of [2,8,14,20,26])box(k,14,5,7,mint,ink,milk);
        r(2,23,28,1,milk);for(const k of [6,26]){e(k,27,3,3,ink);e(k,27,1,1,milk);}
        break;
      case 'x':
        box(0,5,32,22,teal,ink,gold);line(7,10,16,19,milk,2);line(7,19,16,10,milk,2);
        r(20,13,7,2,milk);r(20,17,7,2,milk);r(13,23,15,3,gold);break;
      case 'clock':case 'plate':
        e(16,16,13,13,ink);e(16,16,12,12,milk);
        if(id==='plate'){
          e(16,16,10,10,berry);e(16,16,8,8,milk);
          f([[11,10],[24,13],[16,23]],gold);line(10,9,24,12,berry,3);
        }else{
          r(15,6,2,11,ink);line(16,16,23,19,ink,2);e(16,16,2,2,berry);
          for(const k of [7,23])box(k-3,1,8,5,berry);
        }break;
      case 'moth':
        for(const s of [-1,1]){
          e(16+s*7,14,6,9,ink);e(16+s*7,14,5,8,gold);e(16+s*6,21,4,5,berry);
          e(16+s*8,13,3,3,ink);e(16+s*8,13,2,2,milk);line(16,12,16+s*4,2,ink);
        }
        e(16,18,2,8,ink);break;
      case 'chair':
        for(const k of [5,24])r(k,9,3,19,ink);
        for(const v of [7,12,19])box(2,v,28,5,gold,ink,milk);break;
      case 'tooth':
        for(const k of [11,21]){e(k,12,8,9,ink);e(k,12,7,8,milk);e(k,19,4,9,ink);e(k,17,4,9,milk);}
        r(11,8,10,10,milk);e(23,22,7,7,ink);e(23,22,6,6,gold);r(22,18,2,8,milk);break;
      case 'tape':
        box(0,6,32,21,ink,ink,milk);box(2,8,28,14,berry);
        r(4,11,24,2,gold);for(const k of [9,23]){e(k,16,4,4,ink);e(k,16,3,3,milk);e(k,16,2,2,ink);}
        r(9,24,14,2,mint);break;
      case 'rain':
        for(const k of [8,16,24])e(k,12,7,k===16?10:6,ink);r(4,13,24,5,ink);
        for(const k of [5,13,21,29])line(k,20,k-4,26,milk,2);break;
      case 'plane':
        f([[1,12],[5,12],[10,16],[26,4],[31,4],[29,10],[11,23],[4,25]],ink);
        f([[2,5],[7,4],[22,10],[14,16]],milk);f([[16,16],[24,12],[24,29],[21,29]],milk);
        line(10,20,28,6,berry,2);break;
      case 'book':
        for(const k of [1,16]){box(k,7,15,19,milk);for(const v of [12,15,18,21])r(k+3,v,v%5+6,1,ink);}
        r(21,7,3,9,berry);break;
      case 'dog':case 'goat':
        for(const k of [7,25]){
          if(id==='goat')line(k,4,16,17,ink,3);
          e(k,15,5,id==='goat'?3:8,ink);
        }
        e(16,17,10,11,id==='dog'?gold:milk);e(16,22,7,5,milk);
        for(const k of [12,20])e(k,15,1,2,ink);
        e(16,20,3,2,ink);r(15,23,3,3,berry);if(id==='goat')r(13,26,6,5,ink);
        break;
      case 'phone':
        box(7,1,18,30,teal,ink,milk);box(9,4,14,21,ink);
        box(12,10,8,10,milk,milk);r(14,8,4,2,milk);r(13,11,6,8,ink);r(14,16,4,2,berry);r(14,27,4,1,milk);break;
      case 'mail':
        box(1,7,30,19,milk);line(1,7,16,18,ink);line(16,18,30,7,ink);
        e(16,18,4,4,berry);r(15,16,2,4,gold);break;
      case 'moon':
        e(16,16,14,14,ink);e(17,15,12,12,milk);e(22,11,10,10,ink);
        for(const k of [7,21,24]){r(k,11+k%9,3,1,milk);r(k+1,10+k%9,1,3,milk);}break;
      case 'governor':
        // A campaign button, complete with a victory ribbon.
        for(const k of [8,17])f([[k,17],[k+7,17],[k+8,31],[k+4,28],[k-1,31]],berry);
        e(16,13,12,12,ink);e(16,13,11,11,milk);e(16,13,9,9,teal);
        f([[16,6],[18,11],[23,11],[19,15],[20,20],[16,17],[12,20],[13,15],[9,11],[14,11]],gold);break;
      case 'vampire':
        f([[0,3],[16,13],[32,3],[26,26],[16,31],[6,26]],ink);
        e(16,13,10,10,milk);f([[5,8],[16,1],[27,8],[20,7],[16,12],[12,7]],ink);
        for(const k of [10,20])r(k,13,3,2,berry);
        r(10,17,13,2,ink);for(const k of [12,19])f([[k,18],[k+3,18],[k+1,22]],'#fff');
        f([[10,23],[16,26],[22,23],[22,29],[16,26],[10,29]],berry);break;
      case 'press':
        box(4,5,24,23,milk);r(6,7,20,3,berry);r(6,12,8,8,ink);
        for(const v of [12,15,18])r(16,v,9,1,ink);
        box(0,20,32,9,mint,teal);e(16,24,4,4,teal);r(15,21,2,6,gold);
        for(const u of [3,24])r(u,23,5,3,teal);break;
      case 'password':
        e(16,12,10,11,ink);e(16,12,6,7,bg);box(3,12,26,17,gold,ink,milk);
        e(16,19,3,3,ink);r(15,20,3,5,ink);break;
      case 'stone':
        f([[0,27],[32,9],[32,32],[0,32]],teal);line(0,27,31,10,ink,2);
        e(16,10,10,10,ink);e(16,10,9,9,blue);e(14,7,6,5,mint);
        line(18,1,14,8,ink);line(14,8,16,10,ink);
        for(const k of [5,16,24])r(k,29-k/3,4,1,gold);break;
      case 'microscope':
        e(16,16,11,11,ink);e(16,16,8,8,bg);r(1,12,15,11,bg);
        line(8,11,16,2,ink,5);line(9,11,17,2,milk,3);e(17,9,4,4,ink);e(17,9,2,2,gold);
        box(3,19,16,3,milk);r(8,18,5,2,berry);box(4,26,25,4,ink,ink,teal);break;
      case 'key':
        e(9,10,8,8,ink);e(9,10,7,7,gold);e(9,10,4,4,bg);
        line(12,14,26,28,ink,4);line(13,14,27,28,gold,3);line(20,22,24,18,gold,3);line(24,26,29,21,gold,3);break;
    }
    d.restore();
  }
  let timer;
  function open(){
    const shell=FarmPage.show('News','<section class="daily-paper"></section>',[],'news').querySelector('.daily-paper');
    let issue,reading=false,all=false,collapsedTop=0;
    FarmNavigation.onBack(()=>{
      if(reading)return back();
      if(!all)return false;
      all=false;front();shell.scrollTop=collapsedTop;
      shell.querySelector('[data-news=more]').focus({preventScroll:true});
      return true;
    },shell);
    function button(parent,label,key,click){
      const el=document.createElement('button');el.type='button';el.dataset.news=key;
      el.textContent=label;el.onclick=click;parent.append(el);return el;
    }
    function masthead(){
      shell.innerHTML='<div class="daily-mast"><div>The Daily Maybe</div><small><strong>SATIRE</strong> '+esc(issue.date)+
        '<span>'+['Midnight','Dawn','Morning','Noon','Evening','Late'][issue.slot]+' edition</span></small></div>';
    }
    function picture(parent,story,big){
      const canvas=document.createElement('canvas');
      canvas.width=big?144:38;canvas.height=big?52:38;
      canvas.setAttribute('aria-hidden','true');
      illustrate(canvas,story[0],stories.indexOf(story),big);parent.append(canvas);
    }
    function read(story){
      const [id,section,headline,...paragraphs]=story,scroll=shell.scrollTop;
      reading=true;masthead();
      const nav=document.createElement('div');nav.className='daily-links';shell.append(nav);
      const back=button(nav,'‹ Headlines','back',()=>{
        const before=issue;
        reading=false;refresh();
        if(before===issue){
          front();
          shell.querySelector('[data-news="'+id+'"]')?.focus({preventScroll:true});
          shell.scrollTop=scroll;
        }
      });
      const article=document.createElement('article');article.dataset.story=id;shell.append(article);
      article.innerHTML='<small>'+esc(section)+'</small><h3>'+esc(headline)+'</h3>';
      picture(article,story,true);
      for(const line of paragraphs){const p=document.createElement('p');p.textContent=line;article.append(p);}
      if(id==='shampoo')article.insertAdjacentHTML('beforeend','<footer>Sponsored by shampoo<small>Don’t worry, it’s a different brand.</small></footer>');
      shell.scrollTop=0;back.focus({preventScroll:true});
    }
    function front(){
      masthead();
      const feed=document.createElement('div');feed.className='daily-feed';shell.append(feed);
      for(const [i,story] of issue.order.slice(0,all?stories.length:size).entries()){
        const [id,section,headline]=story;
        const link=button(feed,'',id,()=>read(story));
        link.innerHTML='<span><small>'+esc(section)+'</small>'+esc(headline)+'</span>';
        picture(link,story,i===0);
      }
      button(shell,all?'Top of the page':'More headlines',all?'top':'more',()=>{
        if(all){shell.scrollTop=0;return;}
        collapsedTop=shell.scrollTop;
        all=true;front();shell.scrollTop=collapsedTop;
        shell.querySelectorAll('.daily-feed button')[size].focus();
      });
      shell.scrollTop=0;
    }
    function refresh(){
      clearTimeout(timer);
      if(!shell.isConnected||!modal.open||reading)return;
      const now=new Date(),next=edition(now);
      if(!issue||next.date!==issue.date||next.slot!==issue.slot){issue=next;all=false;front();}
      const boundary=new Date(now);
      boundary.setHours(4*(next.slot+1),0,0,20);
      timer=setTimeout(refresh,Math.max(1000,boundary-now));
    }
    refresh();
  }
  function back(){
    const b=modal.open&&modal.querySelector('.daily-paper [data-news=back]');
    if(!b)return false;
    b.click();return true;
  }
  FarmLife.register({news:open});
  return {open,back};
})();
