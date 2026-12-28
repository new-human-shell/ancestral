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
  const adult=['Deep-sea Diner','Snowy Little Town','The Lantern Academy','Quiet sailboats'];
  let adultChannel=3,adultOn=null,extraKetchup=0;
  const price=item=>item.includes('plate')||item.includes('pancake +')?12:item.includes('sandwich')||item.includes('tenders')?8:item.includes('ketchup')?0:item.includes('Coffee')?3:item.length%5+1;
  function kidsTitle(t){return kids[(t.day+Math.floor((t.minutes-960)/25)+kids.length*20)%kids.length];}
  function kidsChannel(t){return kids.indexOf(kidsTitle(t));}
  function adultShow(){return {title:adult[adultChannel],channel:adultChannel,on:adultOn};}
  function clockChanged(before,after){if(before&&before.day!==after.day)adultOn=null;if(!before?.sleep&&after.sleep)adultOn=false;}
  function tv(){
    const html='<div class="farm-tv-menu"><p>Snuggle up. Pick something to watch.</p>'+adult.map((name,i)=>'<button type="button" class="btn '+(adultOn&&i===adultChannel?'green':'')+'" data-channel="'+i+'"><span class="farm-tv-thumb channel-'+i+'"></span>'+esc(name)+'</button>').join('')+'<button type="button" class="btn" id="farm-tv-off">Turn TV off</button></div>';
    showModal('Bedroom TV','farm-tv',html,closeModal);
    for(const b of modal.querySelectorAll('[data-channel]'))b.onclick=()=>{adultChannel=Number(b.dataset.channel);adultOn=true;closeModal();toast('Watching '+adult[adultChannel]);};
    modal.querySelector('#farm-tv-off').onclick=()=>{adultOn=false;closeModal();};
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
    function display(){
      showModal(esc(title),'farm-market',extra+'<div class="farm-market-list">'+items.map((item,i)=>'<button class="btn" type="button" data-order="'+i+'">'+esc(item)+' · '+price(item)+'g</button>').join('')+'</div><p class="muted">In-game only · '+(state.farm?.coins??1000)+'g · '+(state.farm?.pantry?.length||0)+' items in the family bag.</p><details><summary>Family bag</summary><p>'+esc((state.farm?.pantry||[]).slice(-12).join(', ')||'Empty')+'</p></details>'+btn('Done','close-modal','','green'),closeModal);
      for(const b of modal.querySelectorAll('[data-order]'))b.onclick=()=>{
        const item=items[Number(b.dataset.order)];
        if(item.includes('Beer')&&FarmGame.inspect().role==='luna')return toast('Chocolate milk for you!');
        if((state.farm?.coins??1000)<price(item))return toast('Not enough game coins.');
        if(!persist(farm=>{farm.coins=(farm.coins??1000)-price(item);farm.pantry=[...(farm.pantry||[]),item].slice(-100);}))return;
        toast('Got '+item+'.');display();
      };
    }
    display();
  }
  function lunaBreakfast(){
    const spellings=['KATCHUP','CATCHUP','KETCHUP'];
    showModal('Luna at IHOP','farm-breakfast','<div class="farm-breakfast-plate"><div class="ihop-plate"><i class="happy-pancake"><b></b></i><i class="bacon bacon-one"></i><i class="bacon bacon-two"></i><i class="sausage sausage-one"></i><i class="sausage sausage-two"></i><i class="egg"></i></div><b>2 sausages · 2 bacon strips · eggs</b><small>Chocolate milk</small></div><p>“Eat eat '+spellings[extraKetchup%3]+'!”</p><p>'+['Luna wiggles in her booth seat.','Luna shakes a little pepper on the table. “Daddy, look!”','Luna hops on the booth seat and laughs.'][extraKetchup%3]+'</p><button type="button" class="btn green" id="extra-ketchup">More ketchup</button> '+btn('Done','close-modal'),closeModal);
    modal.querySelector('#extra-ketchup').onclick=()=>{extraKetchup++;lunaBreakfast();};
  }
  function triviaNight(t){
    if(!t.trivia)return FarmDay.showText('Wednesday trivia','Wednesdays, 6–9 PM. The questions are easy. The teams have not been informed of this.');
    let index=t.day%trivia.length;
    function ask(){
      const [question,answers,solution]=trivia[index];
      showModal('Wednesday trivia','farm-trivia','<p>“Okay, teams, listen carefully!”</p><h3>'+esc(question)+'</h3><div class="farm-market-list">'+answers.map((a,i)=>'<button type="button" class="btn" data-answer="'+i+'">'+esc(a)+'</button>').join('')+'</div><p class="muted">Team 2 asks for a hint. Team 3 is writing an essay.</p>',closeModal);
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
    if(zone==='ihop'&&id==='ketchup'){lunaBreakfast();return true;}
    if(zone==='ihop'&&['order','booth'].includes(id)){order('IHOP breakfast · open 24 hours',breakfast,'<p>Happy-face pancakes all day and all night.</p>');return true;}
    return false;
  }
  return {look,tv,kidsTitle,kidsChannel,adultShow,clockChanged,bedtimeLine,wake,lunaBreakfast};
})();
