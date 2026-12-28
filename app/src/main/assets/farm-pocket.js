/* A phone is for talking. Never read the private address book, dial a number
   or dispatch a message outside the game. Conversations travel in the save. */
'use strict';
window.FarmPocket=(()=>{
  const {open,get,set,group,show,scene,text,fine}=FarmPage;
  const back=['Phone','phone','phone'];
  const date=()=>{const t=FarmDay.time();return [t.year+FarmYears.age()-3,t.month+1,t.day].map(n=>String(n).padStart(2,'0')).join('-');};
  const stamp=()=>date()+' '+String(FarmDay.time().minutes).padStart(4,'0');
  const missed=()=>FarmDay.time().year>=2016&&get('ivCalls',[]).length>0;
  const familyNow=()=>FarmLife.household&&FarmDay.time().year>=2023;
  function people(){
    const t=FarmDay.time(),out=new Map();
    const add=c=>{
      const id=c.name.toLowerCase();
      if(id===FarmLife.role||id==='luna'&&FarmYears.age()<8||id==='mei'&&date()<'2016-09-01'||id==='ramya'&&t.year<2023)return;
      if(!out.has(id))out.set(id,{...c,id});
    };
    if(familyNow())for(const key of ['mei','ramya','jason','luna'])add({name:FarmLife.names[key],key});
    if(missed()&&FarmLife.role==='jason')add({name:'Breezy',key:'breezy'});
    for(const c of FarmCards.people())if(c.date?c.date<=date():c.year<=t.year)add(c);
    return [...out.values()].sort((a,b)=>a.name.localeCompare(b.name));
  }
  function directory(rows){
    if(rows.length<=3)return rows;
    const n=Math.ceil(rows.length/3),groups=[];
    for(let i=0;i<rows.length;i+=n){
      const part=rows.slice(i,i+n);
      groups.push(group(part[0][0]+' – '+part.at(-1)[0],directory(part)));
    }
    return groups;
  }
  function choose(label,action){
    const cards=people().map(c=>[c.name,()=>action(c),'to-'+c.id]);
    return group(label,directory(cards));
  }
  function calls(){
    const log=get('localCalls',[]).filter(x=>x.when<=stamp()).slice(-3).reverse();
    const root=show('Calls',log.length?fine('Recent calls')+log.map(x=>text(x.name+'  ·  '+x.label)).join(''):fine('Choose someone to ring or listen to a message.'),[
      people().length&&choose('Call someone',call),
      ['Voicemail',FarmCards.voicemail,'voicemail',missed()?'Breezy · Isla Vista':'No messages yet'],
      ['Play together',()=>FarmTogether.menu(),'together']
    ],'calls');
    root.querySelector('[data-choice=voicemail]').dataset.app='voicemail';
  }
  function messages(){
    const storm=FarmIV.phone(FarmDay.time());
    const available=people();
    show('Messages',fine(storm?'Rain on the windows. The group is typing…':available.length||familyNow()?'Conversations':'Exchange cards with somebody nearby to start a conversation.'),[
      storm,familyNow()&&['Howse · family chat',()=>FarmDevices.family(),'family'],
      available.length&&choose('Direct messages',thread),back
    ],'messages');
  }
  function reach(c){
    const person=people().find(p=>p.name===c.name);
    if(!person)return scene(c.name,'No connection in this year.',[['Contacts',FarmCards.book],back]);
    scene(c.name,'The line is free.',[
      ['Call',()=>call(person),'call'],['Message',()=>thread(person),'message'],['Contacts',FarmCards.book]]);
  }
  function reply(c,where=false){
    const t=FarmDay.time(),night=t.minutes<390||t.minutes>=1350;
    if(c.id==='helen')return night?'🌙💤':where?'🚲🥯':'👋💛';
    if(night)return '';
    // A later letter in Sent is not a reply. These are story cards, never
    // the player's linked contacts or the real Ancestral inbox.
    if(FarmLife.role==='jason'&&c.key===c.id){
      const d=date();
      switch(c.id){
        case 'avery':
          if(d>'2017-03-30')return '';
          if(d>='2017-03-26')return 'I have so much to tell you. Are you still awake?';
          break;
        case 'debbie':
          if(d>'2017-10-07')return '';
          if(d>'2017-08-21')return 'Hey. Do you have a minute?';
          break;
        case 'erin':return d<='2015-04-20'?'Hey, do we need anything on the way home?':d==='2015-05-08'?'Oh, hey. Have a good weekend.':'';
        case 'john':return d<='2017-04-24'?'Are you on campus? There’s a talk you ought to catch.':'';
        case 'leda':
          if(d<='2017-05-05')return 'Have you tried the new buttons yet?';
          if(d<='2017-06-15')return 'How’s the CV coming along?';
          return d==='2017-08-29'?'Did you get my letter?':'';
        case 'bagel':if(d>'2017-10-03')return '';break;
      }
    }
    if(where&&['ramya','mei'].includes(c.id)&&familyNow()){
      const place=FarmDay.location(c.id,'rabbit',t);
      if(c.id==='ramya'&&FarmWalkies.walking(place))return 'On a walk '+FarmWalkies.whereabouts[place]+'. Come find me!';
      if(place==='school')return 'At preschool. Let me get back to you.';
      if(place==='panera')return 'Panera. The table with the plug.';
      if(place==='upstairs')return 'Upstairs. I thought I heard you come in.';
      if(place==='rabbit')return 'At the house. You coming back soon?';
    }
    return ({
      mei:'Hi, Bunny. I was just about to call you.',ramya:'One second, Bun. Let me put this down.',
      luna:'Wait, wait. Can you hear this?',jason:'Hey! I’ve got a minute.',
      breezy:t.year>=2025?'Shhh. We just got the baby down.':'Hiiii! Do you have a second? A real second?',
      debbie:'I’ve got everybody’s order. What do you want?',bagel:'Warrior? Wrong number. 🥯',
      avery:'I was walking. Keep talking, I can do both.',daniel:'A miracle. The telephone works in America.'
    })[c.id]||'';
  }
  function call(c){
    if(FarmTogether.partner(c.id))return FarmTogether.talk();
    const words=reply(c),t=FarmDay.time();
    set('localCalls',[...get('localCalls',[]),{name:c.name,label:date()+' · '+t.label,when:stamp()}].slice(-32));
    const end=['Hang up',calls,'end'];
    scene(c.name,words||'It rings and rings. After the tone, you can leave a message.',[
      words&&['Got a minute?',()=>scene(c.name,reply(c,true)||'The line goes quiet.',[end]),'ask'],
      ['Send a message',()=>thread(c),'message'],end]);
  }
  function thread(c){
    if(FarmTogether.partner(c.id))return FarmTogether.letters();
    const now=stamp(),log=get('directMessages',[]),rows=log.filter(x=>x.id===c.id&&x.when<=now).sort((a,b)=>a.when.localeCompare(b.when));
    const root=show(c.name,fine('Messages · '+date())+'<div class="life-chat">'+rows.slice(-24).map(x=>
      '<div class="'+(x.me?'out':'in')+'"><b>'+esc(x.label)+'</b>'+esc(x.body)+'</div>').join('')+'</div>'+
      '<div class="life-line"><input type="text" maxlength="280" aria-label="Write a message" placeholder="Message"><button type="button" class="life-option" data-send>Send</button></div>',[
      ['Call',()=>call(c),'call'],['Messages',messages,'messages'],back
    ],'messages');
    const field=root.querySelector('input'),box=root.querySelector('.life-chat');
    box.scrollTop=box.scrollHeight;
    function send(){
      const body=field.value.trim();if(!body)return;
      const row={id:c.id,when:stamp(),label:date()+' · '+FarmDay.time().label};
      log.push({...row,me:true,body});
      const response=reply(c,/where|location/i.test(body));
      if(response&&rows.at(-1)?.when!==row.when)log.push({...row,me:false,body:response});
      set('directMessages',log.slice(-160));thread(c);
    }
    field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();send();}};
    root.querySelector('[data-send]').onclick=send;
  }
  function dates(){
    const t=FarmDay.time(),area=FarmGame.inspect().area||'',entries=[];
    if(area.startsWith('iv-')&&FarmIV.phone(t))entries.push('Indian Provokers · messages');
    if(area.startsWith('cep-')&&t.year>=2011&&date()<'2017-08-21')entries.push('Wednesday · Noon to 3 PM · Lab meeting');
    if(FarmDevices.atHome()&&familyNow()&&FarmYears.age()===3)entries.push(t.weekday?'8 AM · Preschool':'Breakfast together');
    if(t.year===2017&&t.month===7&&t.day===21)entries.push('Solar eclipse');
    const trip=['jason','ramya','mei','luna'].includes(FarmLife.role)&&date()>='2026-12-20'&&date()<='2027-01-02';
    if(trip)entries.push('January 2 · Fly home together · Wilmington → Charlotte → Austin');
    const post=FarmVoid.postmarks(date())[0];
    const memo='agenda.'+date();
    const paper=post?fine(post.names+' · '+post.title)+text(post.detail):'';
    const letter=post?.names==='Kara'&&date()>='2016-12-13'&&['Read On Time','on-time','letters'];
    const root=show('Calendar',fine(['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][t.dayOfWeek]+' · '+date())+
      entries.map(text).join('')+paper+'<textarea maxlength="320" aria-label="Day note" placeholder="Remember this day…">'+esc(get(memo,''))+'</textarea>',[
        ['Save note',()=>{set(memo,root.querySelector('textarea').value.trim());open('phone');},'save'],trip&&['Boarding passes',()=>FarmFlights.open(),'passes'],letter,back],'calendar');
  }
  return {calls,messages,reach,missed,date,dates};
})();
