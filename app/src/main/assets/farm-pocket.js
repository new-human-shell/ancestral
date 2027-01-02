/* A phone is for talking. Never read the private address book, dial a number
   or dispatch a message outside the game. Conversations travel in the save. */
'use strict';
window.FarmPocket=(()=>{
  const {open,get,set,show,scene,text,fine}=FarmPage;
  const back=['Phone','phone','phone'];
  const date=()=>{const t=FarmDay.time();return [t.year+FarmYears.age()-3,t.month+1,t.day].map(n=>String(n).padStart(2,'0')).join('-');};
  const stamp=()=>date()+' '+String(FarmDay.time().minutes).padStart(4,'0');
  const missed=()=>FarmDay.time().year>=2016&&get('ivCalls',[]).length>0;
  const familyNow=()=>FarmLife.household&&FarmDay.time().year>=2023;
  // Older story threads used a lowercased display name as the ID.
  const oldKiteName='Yucheng';
  function people(){
    const t=FarmDay.time(),out=new Map();
    const add=c=>{
      const id=c.key==='kite'?c.key:c.name.toLowerCase();
      if(id===FarmLife.role||id==='luna'&&FarmYears.age()<8||id==='mei'&&date()<'2016-09-01'||id==='ramya'&&t.year<2023)return;
      // Keep different cards from people with the same first name distinct.
      if(!out.has(c.key))out.set(c.key,{...c,id:[...out.values()].some(q=>q.id===id)?c.key:id});
    };
    if(familyNow())for(const key of ['mei','ramya','jason','luna'])add({name:FarmLife.names[key],key});
    if(missed()&&FarmLife.role==='jason')add({name:'Breezy',key:'breezy'});
    for(const c of FarmCards.people(true))if(c.date?c.date<=date():c.year<=t.year)add(c);
    return [...out.values()].sort((a,b)=>a.name.localeCompare(b.name));
  }
  function directory(action){
    return people().map(c=>({key:c.key,name:c.name,choice:'to-'+c.id,action:()=>action(c),
      face:c.face||(Object.hasOwn(FarmLife.names,c.key)?FarmPage.portrait(c.key):''),
      detail:c.place?c.place+' · '+c.year:'Story character'}));
  }
  function calls(prefer){
    const log=()=>get('localCalls',[]).filter(x=>x.when<=stamp()).slice(-3).reverse()
      .map(x=>x.key==='kite'||(!x.key&&x.name===oldKiteName)?{...x,name:FarmPeople.profile('kite').first}:x);
    FarmDirectory.open('calls',directory(call),[
      ['Voicemail',FarmCards.voicemail,'voicemail',missed()?'Breezy · Isla Vista':''],back
    ],[],log,prefer==='game'?'game':'');
  }
  function messages(prefer,conversations){
    const storm=FarmIV.phone(FarmDay.time());
    FarmDirectory.open('messages',directory(c=>thread(c,true)),[
      ['Message history',()=>FarmMail.open(),'message-history'],
      !FarmLife.visiting&&['Phone texts',FarmMessages.phoneTexts,'phone-texts'],
      FarmTogether.active()&&['Foosball',FarmFoosball.inbox,'foosball'],back
    ],[
      storm,familyNow()&&['Howse · Story chat',()=>FarmDevices.family(),'family']
    ],[],prefer==='game'?'game':'',conversations);
  }
  function contactActions(c){
    const person=people().find(p=>c.key?p.key===c.key:p.name===c.name);
    return person?[
      ['Message',()=>thread(person),'message'],['Call',()=>call(person),'call']
    ]:[];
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
    if(where&&['ramya','mei','jason','luna'].includes(c.id)&&familyNow()){
      if(t.returnTrip&&!FarmReturnTrip.atHome(t.returnTrip))return t.returnTrip.label;
      const place=FarmDay.location(c.id,'rabbit',t);
      if(c.id==='ramya'&&FarmWalkies.walking(place))return 'On a walk '+FarmWalkies.whereabouts[place]+'. Come find me!';
      if(place.startsWith('parents'))return 'In Wilmington at Mark and Susie’s. Come on over!';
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
    const words=reply(c),t=FarmDay.time();
    if(words)FarmReconnections.story(c.key,'call');
    set('localCalls',[...get('localCalls',[]),{key:c.key,name:c.name,label:date()+' · '+t.label,when:stamp()}].slice(-32));
    const end=['Hang up',()=>FarmNavigation.pop()||calls('game'),'end'];
    const line=(words,buttons)=>show(c.name,fine('Story call · '+date())+'<div class="calling">'+text(words)+'</div>',buttons,'calls');
    line(words||'No answer.',[
      words&&['Keep talking',()=>line(reply(c,true)||'The line goes quiet.',[end]),'ask'],
      ['Write a message',()=>{
        FarmNavigation.pop();
        if(!modal.querySelector('.game-thread'))thread(c);
      },'message'],end]);
  }
  function thread(c,fromMessages=false){
    const ids=c.key==='kite'?[c.id,oldKiteName.toLowerCase(),c.name.toLowerCase()]:[c.id];
    const now=stamp(),log=get('directMessages',[]),rows=log.filter(x=>ids.includes(x.id)&&x.when<=now).sort((a,b)=>a.when.localeCompare(b.when));
    const root=show(c.name+' · Story chat',fine('Messages stay in the game.')+'<div class="life-chat">'+(rows.length?rows.slice(-24).map(x=>
      '<div class="'+(x.me?'out':'in')+'"><b>'+esc(x.label)+'</b>'+esc(x.body)+'</div>').join(''):
      '<p>Say hello to '+esc(c.name)+'.</p>')+'</div>'+
      '<div class="life-line"><input type="text" maxlength="280" aria-label="Write a message" placeholder="Message"><button type="button" class="life-option" data-send>Send</button></div>',[
      ['Call',()=>call(c),'call'],['Messages',()=>{
        if(fromMessages&&FarmNavigation.pop())return;
        FarmNavigation.replace();FarmMessages.open('game');
      },'messages']
    ],'messages');
    root.classList.add('game-thread');
    const field=root.querySelector('input'),box=root.querySelector('.life-chat');
    box.scrollTop=box.scrollHeight;
    function send(){
      const body=field.value.trim();if(!body)return;
      const row={id:c.id,when:stamp(),label:date()+' · '+FarmDay.time().label};
      log.push({...row,me:true,body});
      const response=reply(c,/where|location/i.test(body));
      if(response&&rows.at(-1)?.when!==row.when)log.push({...row,me:false,body:response});
      if(set('directMessages',log.slice(-160)))FarmReconnections.story(c.key,'write');
      thread(c,fromMessages);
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
    const trip=FarmFlights.family();
    if(trip)entries.push('January 2 · Fly home together · Wilmington → Charlotte → Austin',
      ...FarmFlights.schedule.slice(trip.to==='charlotte'?0:1));
    const post=FarmVoid.postmarks(date())[0];
    const memo='agenda.'+date();
    const paper=post?fine(post.names+' · '+post.title)+text(post.detail):'';
    const letter=post?.names==='Kara'&&date()>='2016-12-13'&&['Read On Time','on-time','letters'];
    const root=show('Calendar','<div class="calendar-day">'+fine(['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][t.dayOfWeek]+' · '+date())+
      entries.map(text).join('')+paper+'</div><textarea maxlength="320" aria-label="Day note" placeholder="Remember this day…"></textarea>'+
      '<small class="life-note" role="status" data-note-status>Notes save automatically.</small>',[
        ['Done',()=>{if(save()&&!FarmDevices.phoneBack())open('phone');},'save'],
        !FarmLife.visiting&&!window.FarmNameless?.active&&['Calendar flights',()=>{if(save())FarmFlights.calendar();},'calendar-flights'],
        trip&&['Boarding passes',()=>FarmFlights.open(),'passes'],letter],'calendar');
    const field=root.querySelector('textarea'),status=root.querySelector('[data-note-status]');
    field.value=get(memo,'');
    // A phone shortcut replaces this whole dialog, sometimes without firing
    // change or blur. Save to the character and day we opened as we type.
    let saved=true;
    function save(){
      if(saved&&field.value===get(memo,''))return true;
      saved=set(memo,field.value);
      status.textContent=saved?'Saved':'Storage full. Keep this note open.';
      return saved;
    }
    field.oninput=save;
  }
  return {calls,messages,contactActions,missed,date,dates};
})();
