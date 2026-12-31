/* Names on the counter, map and cards can change. The scene identifiers
   in letters, recipes and saved games stay the same. */
'use strict';
window.FarmCoffee=(()=>{
  const {show,scene,text,fine,get,event}=FarmPage;
  const labels={Mara:'Hayley',Jo:'Jasmine',Bea:'Helen',Cal:'Hudson',Tess:'Angela',Sid:'Vince',
    Headset:'Rachel','Window seat':'Randy','Tuesday regular':'Isha',
    'Window regular':'Omar','Booth regular':'Karima','cafe-bread':'Elisa','cafe-pastry':'Dimitri'};
  // Roy is the original picture-show ticket for the window seat.
  const label=name=>name==='Roy'?labels['Window seat']:Object.hasOwn(labels,name)?labels[name]:name;
  function contactName(key){
    const id=/^(?:local:)?walk:(.+)$/.exec(key)?.[1];
    return Object.hasOwn(labels,id)?labels[id]:'';
  }
  function diner(p){
    return Object.hasOwn(labels,p.name)?{...p,counterName:p.name,name:label(p.name)}:p;
  }
  const local=s=>typeof s==='string'?s.replace(/\b(Jo|Bea|Cal|Tess|Sid|Mara|Roy)\b/g,label):s;
  function shift(id,group,make,visiting=true){
    const people=group.map(row=>make(...row));
    if(id==='bbq'){
      const left=make('Window regular',10,'Male',55,'Pull up a chair. Karima and I need a third opinion. Is a brisket sandwich still a sandwich if you eat the bread first?');
      const right=make('Booth regular',7,'Female',46,'Omar and I got every trivia question right last Wednesday. Unfortunately it was Thursday.');
      people.push({...left,name:label(left.name),counterRole:'brisket',bbqRegular:1},{...right,name:label(right.name),counterRole:'tea',bbqRegular:2});
      return people;
    }
    for(const p of people){
      p.counterName=p.name;p.name=labels[p.name]||p.name;
      if(p.counterName==='Jo'){
        p.appearance={...p.appearance,hair:20,hairColor:'#3d2722',eyes:'#593b26',eyeShape:4,skin:'#e0a479',shirtColor:'#345c46',facial:0,glasses:0,hat:0};
        if(visiting&&named())p.line='Hi, Mei. I left you a sleeve by the dark roast.';
      }
    }
    for(const [id,sex,avatar,line] of [
      ['bread','Female',6,'I tucked the cookie into its own little bag this time. No more cream cheese on your chocolate chips.'],
      ['pastry','Male',2,'See the corner on this one? That’s where all the cinnamon went. I saved it for you.']]){
      const p=make('cafe-'+id,avatar,sex,23,line);
      p.appearance.shirtColor='#38664c';people.push({...p,name:label(p.name),counterRole:id});
    }
    return people;
  }
  const named=()=>FarmGame.inspect().area==='panera'&&get('lastCup')===FarmPocket.date();
  const leave=['Step away',()=>closeModal(),'leave'];
  function chat(p){
    const bbq=p.bbqRegular,who=bbq?'':named()?'Mei! ':'';
    const speech='<div class="life-speaker">'+avatar(p,'life-portrait')+'<div>'+text(who+p.line)+'</div></div>';
    const hint=bbq?'Look for the little yellow sockets. Both tables are good.':'By the window. I can keep an eye on your stuff if you get up for a refill.';
    show(p.name,speech,[!bbq&&['Enter my number',checkIn,'sip-club'],['Where’s a good place to work?',()=>scene(p.name,hint,[leave]),'outlet'],leave],'neighbor');
  }
  const digits=value=>FarmPhoneNumbers.canonical(value).replace(/^\+1(?=\d{10}$)/,'');
  async function usual(number){
    const own=digits(FarmCards.clubNumber());
    if(own&&number===own)return true;
    if(!window.crypto?.subtle)return false;
    // An offline membership lookup. Neither the input nor its digest is
    // ever added to a save, a card or a network request.
    const bytes=new TextEncoder().encode('Ancestral/StoneHill/SipClub/'+number);
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    return [...digest].map(x=>x.toString(16).padStart(2,'0')).join('')==='884212333310fcbb09ba4cb56ed3ba4226d22b59f8e7e014a3abdc58b0197a69';
  }
  function checkIn(){
    if(FarmGame.inspect().area!=='panera')return;
    const reader=show('Coffee club','<div class="sip-reader"><label>Phone number<input type="tel" inputmode="tel" autocomplete="off" maxlength="24" placeholder="(   )   –    "></label></div>',[
      ['Check in',submit,'coffee'],leave
    ],'coffee');
    const input=reader.querySelector('input'),button=reader.querySelector('[data-choice=coffee]');
    input.value=FarmCards.clubNumber();input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submit();}};
    input.oninput=()=>input.setCustomValidity('');
    async function submit(){
      if(button.disabled)return;
      const number=digits(input.value);
      if(!/^\d{10}$/.test(number)){input.setCustomValidity('Ten digits, please.');input.reportValidity();return;}
      button.disabled=true;input.value='';
      const mei=await usual(number).catch(()=>false);
      if(!reader.isConnected||!modal.open||FarmGame.inspect().area!=='panera')return;
      if(!FarmYard.pour(mei)){button.disabled=false;return;}
      FarmLife.set('lastCup',mei?FarmPocket.date():null);
      event('sip-club','The first cup at Stone Hill.');
      const extra=['an orange scone','a cinnamon roll','a chocolate croissant'][FarmDay.time().day%3];
      const staff=FarmDay.locals('panera',FarmDay.time())[0];
      const words=mei?'“Mei! Here’s your coffee. Take '+extra+' too. I put a napkin in there.”':'“Here you go. Lids are just around the corner.”';
      show('Jasmine','<div class="life-speaker">'+avatar(staff,'life-portrait')+'<div>'+text(words)+'</div></div>'+
        fine(mei?'Coffee +1   ·   Pastry +1   ·   $0.00':'Coffee +1   ·   $0.00'),[
          ['Find a plug',()=>{closeModal();FarmGame.walkTo({kind:'work',id:'work'});},'seat'],leave]);
    }
  }
  return {shift,chat,local,checkIn,named,diner,label,contactName};
})();
