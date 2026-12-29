/* Only in-world purchases and scenes; no real commerce, prescriptions or streaming. */
'use strict';
window.FarmOutings=(()=>{
  const grocery=['Apples','Eggs','Milk','Bread','Carrots','Chocolate milk','Ketchup','Bacon','Mini pancakes','Rabbit greens'];
  const barbecue=['Chicken tenders','Brisket plate','Pulled pork sandwich','Mac & cheese','Beer (adult character)','Iced tea'];
  const breakfast=['Happy-face pancake + 2 sausages + 2 bacon strips + eggs','Chocolate milk','Extra ketchup','Coffee','Stack of pancakes'];
  const trivia=[
    ['Which sitcom friend famously said “How you doin’?”',['Joey','Ross','A guy named Gary'],'Joey'],
    ['What was the name of the purple dinosaur with a children’s TV show?',['Barney','Godzilla','Richard'],'Barney'],
    ['What handheld console had a gray case, a green screen and a game about falling blocks?',['Game Boy','A microwave','A fax machine'],'Game Boy'],
    ['What was the virtual pet on a tiny egg-shaped keychain called?',['Tamagotchi','Typewriter','A potato'],'Tamagotchi'],
    ['What did people use to rewind a VHS tape?',['A VCR','A toaster','The internet'],'A VCR']
  ];
  const kids=['Metro Critters','Metro Critters: Snow Day','Midnight Pumpkin Parade','Tiny Garden Brigade','Puddle Family','The Dingo Cousins','Bouncy Shapes Singalong','Rabbit Rocket'];
  const adult=[
    {name:'SpongeBob SquarePants',title:'Deep-sea Diner'},
    {name:'South Park',title:'Snowy Little Town'},
    {name:'Harry Potter',title:'The Lantern Academy'},
    {name:'Quiet sailboats',title:'Quiet sailboats'}
  ];
  let adultChannel=null,adultOn=null,extraKetchup=0;
  const price=item=>item.includes('plate')||item.includes('pancake +')?12:item.includes('sandwich')||item.includes('tenders')?8:item.includes('ketchup')?0:item.includes('Coffee')?3:item.length%5+1;
  function kidsTitle(t){return kids[(t.day+Math.floor((t.minutes-960)/25)+kids.length*20)%kids.length];}
  function kidsChannel(t){return kids.indexOf(kidsTitle(t));}
  // Paint the same 40 x 22 frame in the guide and on the room's little set.
  function drawTV(p,left,top,c,clock){
    const r=(x,y,w,h,tint)=>p.rect(left+x,top+y,w,h,tint);
    const e=(x,y,w,h,tint)=>p.ellipse(left+x,top+y,w,h,tint);
    const beat=Math.floor(clock*6),white='#fff9db',ink='#19243d';
    if(c<3&&clock%10>=4)return FarmTV[c](r,e,clock%10-4);
    if(c===0){
      // A jellyfish drifts past the pineapple burger stand on the reef.
      r(0,0,40,22,'#2cbedc');r(0,7,40,10,'#1ca6cd');r(0,13,40,5,'#1389bb');
      r(0,17,40,5,'#ffdf8f');r(0,17,40,1,'#fff4bd');
      for(const x of [1,22,35]){
        r(x,12,1,6,'#196f7a');r(x+1,15,2,1,'#84d94f');r(x+2,13,1,3,'#84d94f');
      }
      const lime='#76e54f',pine='#076556',orange='#f6751c',lemon='#ffda38';
      for(let i=0;i<5;i++){
        r(5+i,1+i,3,2,pine);r(15-i,1+i,3,2,pine);
        r(6+i,1+i,2,1,lime);r(15-i,1+i,2,1,lime);
      }
      r(10,0,3,6,pine);r(10,1,1,4,lime);
      e(11,18,8,2,'#ce9352');e(11,12,6,7,'#9f4327');e(11,12,5,7,orange);
      e(11,11,5,6,lemon);
      for(let y=7;y<15;y+=2)for(let x=7+(y%4);x<=15;x+=4)r(x,y,2,1,orange);
      e(9,11,2,2,ink);e(9,11,1,1,'#75edee');r(8,10,1,1,white);
      e(13,15,3,3,ink);r(10,15,7,4,ink);r(11,15,5,4,'#2581a0');r(12,16,1,1,white);
      // A giant burger sign jiggles above the post.
      const j=11+Math.round(Math.sin(clock*3));
      r(22,11,2,7,'#734528');e(23,j,5,3,ink);e(23,j-1,4,2,'#ffb73c');r(21,j-2,2,1,white);
      r(18,j,11,1,lime);r(18,j+1,11,1,'#8c3424');r(19,j+2,9,1,'#ff9b2f');
      const x=32+Math.round(Math.sin(clock)*2),y=7+Math.round(Math.cos(clock*2)*3);
      for(let i=-2;i<=2;i+=2){
        r(x+i,y,1,4,'#ef65ac');r(x+i+(beat%2?1:-1),y+4,1,2,'#ffb5f0');
      }
      e(x,y,4,3,'#d43897');e(x,y-1,3,2,'#ff83cc');r(x-2,y-2,2,1,'#fff5ff');
      r(x-4,y+1,9,1,'#ffb0ed');
      for(let i=0;i<6;i++){
        const a=[3,23,37,5,28,36][i],b=1+(i*7+16-beat%17)%17;
        if(i%2)e(a,b,1,1,'#88e4ee');
        r(a,b,1,1,white);
      }
    }else if(c===1){
      // Paper mountains, a two-line town sign and a passing school bus.
      r(0,0,40,22,'#78c7f5');
      for(const [x,y] of [[8,1],[19,4],[30,0]]){
        for(let i=0;i<12;i++){
          const a=Math.max(0,x-i),b=Math.min(39,x+i);
          r(a,y+i,b-a+1,1,i<4?'#ffffff':'#695a9e');
          if(i>=4)r(x,y+i,b-x+1,1,'#847ac1');
        }
      }
      r(0,12,40,10,'#eefbfe');
      for(const x of [3,9,14,24,31,36]){
        const y=5+x%3;
        for(let i=0;i<8;i++)r(x-(i>>1),y+i,1+2*(i>>1),1,i%3===0?'#ffffff':'#196842');
      }
      for(const x of [5,22])r(x,11,2,7,'#694537');
      r(2,2,24,14,'#382235');r(3,3,22,12,'#795039');r(3,9,22,1,'#5e3826');
      const glyph={S:'74717',O:'75557',U:'55557',T:'72222',H:'55755',P:'75744',A:'25755',R:'65765',K:'55655'};
      for(const [word,x,y] of [['SOUTH',4,4],['PARK',6,10]])
        for(let i=0;i<word.length;i++)for(let j=0;j<5;j++)for(let k=0;k<3;k++)
          if(glyph[word[i]][j]&(4>>k))r(x+i*4+k,y+j,1,1,white);
      r(0,19,40,3,'#636387');
      // Pull up at the stop, wait, then drive off the right edge of the set.
      const phase=(clock+2)%7;
      const bus=23+Math.round(phase<2?-10*(2-phase)**2:phase>5?5*(phase-5)**2:0);
      function stripe(x,y,w,h,tint){
        const a=Math.max(0,bus+x),b=Math.min(40,bus+x+w);
        if(b>a)r(a,y,b-a,h,tint);
      }
      stripe(0,13,13,7,ink);stripe(1,13,11,6,'#ffb400');stripe(12,16,4,4,ink);stripe(12,16,3,3,'#ffb400');
      for(let i=1;i<12;i+=3)stripe(i,14,2,2,'#264364');
      stripe(0,17,13,1,ink);stripe(14,17,1,1,white);
      for(const i of [3,12]){stripe(i-2,18,5,3,ink);stripe(i-1,20,3,2,ink);stripe(i,19,1,1,white);}
      for(let i=0;i<10;i++)r(26+(5*i+Math.floor(beat/5))%14,(7*i+beat)%13,1,1,'#ffffff');
    }else if(c===2){
      // Spires rise from a lake. A sealed letter leaves a trail of sparks.
      r(0,0,40,22,'#29225e');r(0,7,40,11,'#594298');r(0,11,40,7,'#895395');
      e(32,6,6,6,'#605799');e(32,6,4,4,'#fff1be');
      for(let i=0;i<10;i++)r(1+i*3,(i*5)%8,1,1,beat%10===i?white:'#a698eb');
      const slate='#171635',candle='#ffc654';
      r(2,12,22,6,slate);
      for(const [x,y,w] of [[4,6,2],[10,0,3],[16,5,2],[21,3,2],[25,8,1]]){
        for(let i=0;i<2*w+2;i++)r(x-(i>>1),y+i,1+2*(i>>1),1,slate);
        r(x-w+1,y+w*2+1,2*w-1,17-y-w*2,slate);
        for(let j=y+w*2+2;j<17;j+=3)r(x,j,1,2,candle);
      }
      for(let i=0;i<7;i++)r(5+i*3,14,1,2,(beat+i)%13?candle:white);
      r(0,18,40,4,'#162551');
      for(let i=0;i<8;i++)r(i*5+(beat+i)%3,18+i%4,3,1,i<5?'#a67969':'#827ecc');
      const x=23+Math.round(Math.sin(clock*1.7)*10),y=10+Math.round(Math.sin(clock*3)*4);
      for(let i=1;i<=4;i++)r(x-5-i*2,y+i%3,1,1,(beat+i)%3?candle:white);
      r(x-5,y-3,11,7,'#643458');r(x-4,y-2,9,5,white);
      for(let i=0;i<4;i++)for(const dir of [-1,1])r(x+(4-i)*dir,y-2+(i>>1),1,1,'#c08546');
      e(x,y,1,1,'#b8212f');
    }else{
      r(0,0,40,22,'#4576c1');r(0,17,40,5,'#3d9f9c');e(32,6,4,4,'#ffec99');
      const x=left+20+Math.round(Math.sin(clock*.9)*5),y=top+12+Math.floor(clock*3)%2;
      p.poly([[x-8,y+4],[x+7,y+4],[x+4,y+8],[x-4,y+8]],ink);
      p.poly([[x,y-9],[x,y+3],[x-7,y+3]],white);p.poly([[x+1,y-5],[x+1,y+3],[x+6,y+3]],'#ea7490');p.rect(x-9,y+8,5,1,'#b4e2ff');
    }
  }
  function adultShow(t=FarmDay.time()){
    const channel=adultChannel??t.day%3;
    return {...adult[channel],channel,on:adultOn};
  }
  function tvOff(){adultOn=false;}
  function clockChanged(before,after){
    if(before&&!after.lightsOut&&(before.day!==after.day||before.lightsOut||before.sleep&&!after.sleep)){
      adultChannel=null;adultOn=null;
    }
    if(after.lightsOut&&adultChannel===null)adultChannel=adultShow(before||after).channel;
    if((!before?.sleep&&after.sleep)||(!before?.lightsOut&&after.lightsOut))tvOff();
  }
  function tv(){
    if(window.FarmHearth?.remote())return;
    const t=FarmGame.inspect().time,current=adultShow(t);
    const on=current.on??(t.bedtime&&!t.sleep&&!t.breakfast&&!t.lightsOut);
    const html='<p>Snuggle up. Pick something to watch.</p><div class="farm-tv-menu">'+adult.map(({name,title},i)=>{
      const playing=on&&i===current.channel;
      return '<button type="button" class="btn '+(playing?'green':'')+'" aria-pressed="'+playing+'" data-channel="'+i+'"><canvas aria-hidden="true" class="farm-tv-thumb" width="40" height="22"></canvas><span>'+esc(name)+(title===name?'':'<small>'+esc(title)+'</small>')+'</span></button>';
    }).join('')+'<button type="button" class="btn" id="farm-tv-off">Turn TV off</button></div>';
    showModal('Bedroom TV','farm-tv',html,closeModal);
    const previews=[];
    for(const b of modal.querySelectorAll('[data-channel]')){
      const channel=Number(b.dataset.channel);
      previews.push(FarmArt.brush(b.querySelector('canvas').getContext('2d')));
      b.onclick=()=>{adultChannel=channel;adultOn=true;closeModal();toast('Watching '+adult[channel].name);};
    }
    const guide=modal.querySelector('.farm-tv-menu');
    const [diner,town,academy,boats,off]=guide.children;
    FarmPage.arrange(guide,[
      FarmPage.group('Something funny',[diner,town],'Deep-sea Diner or Snowy Little Town'),
      FarmPage.group('Something to drift off to',[academy,boats],'The Lantern Academy or Quiet sailboats'),
      off
    ]);
    let frame=0;
    function preview(){
      if(!guide.isConnected||!modal.open)return;
      previews.forEach((p,i)=>drawTV(p,0,0,i,1+frame/6));
      frame++;
      setTimeout(preview,167);
    }
    preview();
    modal.querySelector('#farm-tv-off').onclick=()=>{tvOff();closeModal();};
  }
  function bedtimeLine(n){
    return 'Okay, Luna, '+n+' more '+(n===1?'episode':'episodes')+'. '+(n===1?'拉钩，上吊，一百年不许变！ Luna: 一百年不变！ (Pinky promise!)':'Then we go brush our teeth, okay?');
  }
  function wake(actor,onWake){
    showModal(esc(actor.person.name),'farm-wake','<p>Sleeping comfortably.</p><div class="actions"><button type="button" class="btn green" id="wake-character">Gently wake up</button>'+btn('Let sleep','close-modal')+'</div>',closeModal);
    modal.querySelector('#wake-character').onclick=()=>{onWake();closeModal();toast(actor.person.name+' wakes up.');};
  }
  function persist(change){
    const before=state.farm;
    state.farm=Homestead.normalized(before,state.members)||{version:1,names:{},residence:{}};
    change(state.farm);
    if(!save()){if(before)state.farm=before;else delete state.farm;return false;}
    return true;
  }
  function order(title,items,extra=''){
    showModal(esc(title),'farm-market',extra+'<div class="farm-market-list">'+items.map((item,i)=>'<button class="btn" type="button" data-order="'+i+'">'+esc(item)+' · '+price(item)+'g</button>').join('')+
      '</div><p class="muted" data-total role="status"></p><details><summary>Family bag</summary><p data-bag></p></details>'+btn('Done','close-modal','','green'),closeModal);
    // Keep the player in the same aisle when they put something in the bag.
    function receipt(){
      const bag=state.farm?.pantry||[];
      modal.querySelector('[data-total]').textContent=(state.farm?.coins??1000)+'g · '+bag.length+' items in the family bag.';
      modal.querySelector('[data-bag]').textContent=bag.slice(-12).join(', ')||'Empty';
    }
    const list=modal.querySelector('.farm-market-list'),buttons=Array.from(list.children);
    for(const b of buttons)b.onclick=()=>{
      const item=items[Number(b.dataset.order)];
      if(item.includes('Beer')&&FarmGame.inspect().role==='luna')return toast('Chocolate milk for you!');
      if((state.farm?.coins??1000)<price(item))return toast('Not enough game coins.');
      if(state.farm?.pantry?.length>=100)return toast('The family bag is full.');
      if(!persist(farm=>{farm.coins=(farm.coins??1000)-price(item);(farm.pantry??=[]).push(item);}))return;
      toast('Got '+item+'.');receipt();
    };
    const aisle=(label,...ids)=>FarmPage.group(label,ids.map(i=>buttons[i]));
    FarmPage.arrange(list,items===grocery?[
      aisle('Fruit and vegetables',0,4,9),aisle('The cold case',1,2,5,7),aisle('Bread, pancakes and ketchup',3,6,8)
    ]:items===barbecue?[
      aisle('From the pit',0,1,2),buttons[3],aisle('Drinks',4,5)
    ]:[
      aisle('Pancakes',0,4),aisle('Something to drink',1,3),buttons[2]
    ]);
    receipt();
  }
  function lunaBreakfast(){
    const spellings=['KATCHUP','CATCHUP','KETCHUP'];
    showModal('Luna at IHOP','farm-breakfast','<div class="farm-breakfast-plate"><div class="ihop-plate"><i class="happy-pancake"><b></b></i><i class="bacon bacon-one"></i><i class="bacon bacon-two"></i><i class="sausage sausage-one"></i><i class="sausage sausage-two"></i><i class="egg"></i></div><b>2 sausages · 2 bacon strips · eggs</b><small>Chocolate milk</small></div><p>“Eat eat '+spellings[extraKetchup%3]+'!”</p><p>'+['Luna wiggles in her booth seat.','Luna shakes a little pepper on the table. “Daddy, look!”','Luna hops on the booth seat and laughs.'][extraKetchup%3]+'</p><button type="button" class="btn green" id="extra-ketchup">More ketchup</button> '+btn('Done','close-modal'),closeModal);
    modal.querySelector('#extra-ketchup').onclick=()=>{extraKetchup++;lunaBreakfast();};
  }
  function triviaNight(t){
    function sideshow(){
      const play=document.createElement('button');
      play.type='button';play.className='btn';play.dataset.choice='terrible';
      play.textContent='Play Terrible Trivia';
      play.onclick=()=>FarmTerrible.open(()=>triviaNight(FarmDay.time()));
      modal.querySelector('#editor').append(play);
    }
    if(!t.trivia){
      FarmDay.showText('Wednesday trivia','Wednesdays, 6–9 PM. The questions are easy. The teams have not been informed of this.');
      return sideshow();
    }
    let index=t.day%trivia.length;
    function ask(){
      const [question,answers,solution]=trivia[index];
      showModal('Wednesday trivia','farm-trivia','<p>“Okay, teams, listen carefully!”</p><h3>'+esc(question)+'</h3><div class="farm-market-list">'+answers.map((a,i)=>'<button type="button" class="btn" data-answer="'+i+'">'+esc(a)+'</button>').join('')+'</div><p class="muted">Team 2 asks for a hint. Team 3 is writing an essay.</p>',closeModal);
      sideshow();
      for(const b of modal.querySelectorAll('[data-answer]'))b.onclick=()=>{
        const ok=answers[Number(b.dataset.answer)]===solution;
        showModal('Trivia host','farm-trivia','<p>'+esc(ok?'Correct! The room gasps. The host looks deeply relieved.':'Nope. The other teams are still thinking.')+'</p><button type="button" class="btn green" id="next-trivia">Next question</button> '+btn('Done','close-modal'),closeModal);
        modal.querySelector('#next-trivia').onclick=()=>{index=(index+1)%trivia.length;ask();};
      };
    }
    ask();
  }
  function pharmacy(t){
    if(FarmGame.inspect().role!=='jason')return FarmDay.showText('Pharmacy','The pharmacist waves hello.');
    const month=t.year+'-'+(t.month+1),refill=state.farm?.refill;
    if(t.day!==22)return FarmDay.showText('Pharmacy','The next monthly in-game pickup is on the 22nd.');
    if(refill?.month===month&&refill.done)return FarmDay.showText('Pharmacy','You already picked up this month’s order. Congratulations on surviving the bureaucracy.');
    const delay=(t.year*12+t.month)%3!==0;
    if(delay&&refill?.month!==month){
      showModal('Pharmacy','farm-pharmacy','<p>“We have the prescription. Unfortunately the computer doesn’t believe we have the prescription.”</p><button type="button" class="btn" id="call-prescriber">Call prescriber (in game)</button> '+btn('Come back later','close-modal'),closeModal);
      modal.querySelector('#call-prescriber').onclick=()=>{if(persist(farm=>farm.refill={month,done:false})){closeModal();toast('Twenty minutes of hold music later... try the counter again.');}};
    }else{
      showModal('Prescription pickup','farm-pharmacy','<p>In-game monthly refill:</p><ul><li>Adderall 30 mg instant release</li><li>Adderall 30 mg extended release</li></ul><p>“It’s ready. Apparently the computers have reconciled.”</p><button type="button" class="btn green" id="refill-pickup">Pick up</button>',closeModal);
      modal.querySelector('#refill-pickup').onclick=()=>{if(persist(farm=>farm.refill={month,done:true})){closeModal();toast('Monthly in-game pickup complete.');}};
    }
  }
  function look(zone,target,t){
    const id=target.id;
    if(zone==='heb'&&['groceries','checkout'].includes(id)){order('H-E-B grocery bag',grocery);return true;}
    if(zone==='heb'&&id==='pharmacy'){pharmacy(t);return true;}
    if(zone==='bbq'&&id==='trivia'){triviaNight(t);return true;}
    if(zone==='bbq'&&['order','booth'].includes(id)){order('BBQ menu',barbecue);return true;}
    if(zone==='ihop'&&id==='booth'&&t.ihopWork&&window.FarmBooth?.eligible()){FarmBooth.menu();return true;}
    if(zone==='ihop'&&id==='ketchup'){lunaBreakfast();return true;}
    if(zone==='ihop'&&['order','booth'].includes(id)){order('IHOP breakfast · open 24 hours',breakfast,'<p>Happy-face pancakes all day and all night.</p>');return true;}
    return false;
  }
  return {persist,look,tv,tvOff,drawTV,kidsTitle,kidsChannel,adultShow,clockChanged,bedtimeLine,wake,lunaBreakfast};
})();
