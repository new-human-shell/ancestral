// Exchanging a card is story progress. The link to a real address book is
// local to this installation and deliberately outside every save/visit.
'use strict';
window.FarmCards=(()=>{
  const {show,text,fine,get,set}=FarmPage;
  const cardNames={kite:'Yuzheng Sun',jeff:'Jeff Hirst',rick:'Richard Klima',vicky:'Vicky Klima',eric:'Eric Marland',
    leda:'Leda Cosmides',john:'John Tooby'};
  const leave=['Step away',()=>closeModal(),'leave'];
  const privateKey=()=>FarmLife.keyFor(FarmLife.profile)+'.private-cards';
  // A few original characters carry scene IDs. A card collected in the
  // first release must still open after the same visitor changes rooms.
  const aliases=new Map([
    ['local:past:left-brace','kara'],['local:past:grad','sangin'],
    ['local:past:first-mei','mei'],['local:past:before-mei','mei']
  ]);
  const canonical=k=>aliases.get(k)||k;
  function list(){
    const entries=get('exchanges'),rows=new Map();
    if(Array.isArray(entries))for(const row of entries){
      if(!row||typeof row.key!=='string'||typeof row.name!=='string')continue;
      const key=canonical(row.key);
      if(!rows.has(key))rows.set(key,{...row,key});
    }
    return [...rows.values()];
  }
  function links(){
    try{return new Map(JSON.parse(localStorage.getItem(privateKey())||'[]').map(([k,v])=>[canonical(k),{...v,phone:FarmPhoneNumbers.normalize(v.phone)}]));}
    catch{return new Map();}
  }
  function write(data){
    try{localStorage.setItem(privateKey(),JSON.stringify([...data]));return true;}
    catch{toast('Couldn’t save the link. Check device storage.');return false;}
  }
  const allowedPhoto=s=>typeof s==='string'&&s.length<240000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
  async function miniature(src){
    if(!allowedPhoto(src))return '';
    const img=new Image();img.src=src;await img.decode();
    const c=document.createElement('canvas');c.width=c.height=56;
    const d=c.getContext('2d'),n=Math.min(img.width,img.height);
    d.drawImage(img,(img.width-n)/2,(img.height-n)/2,n,n,0,0,56,56);
    const data=d.getImageData(0,0,56,56);
    for(let i=0;i<data.data.length;i+=4){
      for(let j=0;j<3;j++)data.data[i+j]=Math.round(data.data[i+j]/24)*24;
    }
    d.putImageData(data,0,0);return c.toDataURL();
  }
  function keyOf(p){
    // Stable cast keys bridge multiple scenes. An unrelated relative who
    // happens to share a first name must never inherit a character's number.
    const raw=p.cardKey||p.cepKey||p.ivKey||p.stationRow;
    if(raw)return raw==='sakura'?'bagel':String(raw);
    const id=String(p.id||'');
    if(/^story:/.test(id))return id.slice(6);
    const first=p.name?.toLowerCase().split(' ')[0];
    if(first&&/^(past:|noon:|loop:|tram:|bindery:|row:|[a-z]+-)/.test(id)&&
      (id.split(/[:_-]/).includes(first)||first==='bagel'&&id.includes('sakura')))return first;
    return canonical('local:'+id);
  }
  function details(c){
    const rec=links().get(c.key);
    if(rec)return rec;
    const person=state.members.find(p=>'local:'+p.id===c.key);
    return person?{name:person.name,phone:person.phone}:{name:cardNames[c.key]||c.name};
  }
  function face(c,rec={}){
    if(window.FarmLondonVisitors?.owns(c))return FarmLondonVisitors.face();
    const current=FarmFamilyHistory.refreshLook(c.name,c.appearance);
    const src=rec.photo||(current!==c.appearance?AvatarMaker.image(current,'portrait'):c.face);
    if(allowedPhoto(src))return '<img class="calling-face" alt="" src="'+src+'">';
    return '<b class="calling-face">'+esc(c.name.slice(0,1))+'</b>';
  }
  // Older exchanges kept just the portrait. Never use a private contact's
  // linked photo or phone number to fill in a game invitation.
  function identities(){
    return list().filter(c=>!window.FarmLondonVisitors?.owns(c)).map(c=>{
      const person={id:c.key,name:c.name,sex:c.sex};
      if(c.appearance)person.appearance=AvatarMaker.normalize(FarmFamilyHistory.refreshLook(c.name,c.appearance));
      else if(allowedPhoto(c.face))person.cardPicture=c.face;
      return person;
    });
  }
  function exchange(p,area,t){
    if(FarmLife.visiting||!p?.name||p.pet)return;
    if(p.cabRank)return FarmLondonVisitors.exchange(p.cabRank);
    const key=keyOf(p),known=list().find(x=>x.key===key);
    if(known)return card(known);
    const name=p.counterName||p.counterRole?p.name:p.name.split(' ')[0];
    const picture=key==='kite'?FarmPortraits.image('kite'):p.cardKey?window.FarmCampusNorthArt?.portrait?.(p.cardKey)?.toDataURL?.():
      p.appearance?AvatarMaker.image(p.appearance,'portrait'):'';
    const row={key,name,face:allowedPhoto(picture)?picture:'',place:key==='kite'?'Friendbook':FarmGame.inspect().place,year:t.year,date:FarmPocket.date()};
    if(p.sex||p.appearance?.sex)row.sex=p.sex||p.appearance.sex;
    if(p.appearance)row.appearance=AvatarMaker.normalize(p.appearance);
    if(['friend','student','baby'].includes(key)||p.age<4)return show(name,text('A wave will do.'),[leave],'cards');
    show(name,'<div class="calling">'+face(row)+text('You take a blank card out of your pocket. Ask '+name+' for a name and number?')+'</div>',[
      ['Exchange cards',()=>{
        if(FarmLife.merge({exchanges:[row,...list()]}))card(row);
      },'exchange','Save to Contacts on your game phone'],leave
    ],'cards');
  }
  function kite(){
    if(FarmLife.role!=='jason'||FarmLife.visiting||FarmPocket.date()<'2022-03-16')return;
    exchange({id:'story:kite',name:'Kite',age:FarmAge.kite},null,FarmDay.time());
  }
  function card(c){
    if(window.FarmLondonVisitors?.owns(c))return FarmLondonVisitors.card();
    const rec=details(c),y=FarmDay.time().year;
    const title=rec.later&&y>=rec.after?rec.later:rec.name||c.name;
    const words=text(title)+text(rec.phone||'No number on this card')+
      fine('Game card · '+c.place+' · '+c.year)+(links().has(c.key)?fine('Linked on this device only.'):'');
    show(c.name+'’s card','<div class="calling">'+face(c,rec)+'<div>'+words+'</div></div>',[
      ['Call or message in game',()=>FarmPocket.reach(c),'reach'],['Contacts',()=>book('game'),'contacts'],[links().has(c.key)?'Change link':'Link a contact',()=>link(c),'link']
    ],'cards');
  }
  function book(prefer){
    if(FarmLife.visiting)return;
    if(prefer!=='game'&&window.FarmLondonVisitors?.nearby())return FarmLondonVisitors.card(true);
    const rows=list().map(c=>({name:c.name,key:c.key,choice:'card-'+c.key,action:()=>card(c),
      face:face(c),detail:c.place+' · '+c.year}));
    FarmDirectory.open('cards',rows,[
        ['My address book',settings,'links'],
        ['Play together',()=>FarmTogether.menu(),'together'],
        ['Back to phone','phone','phone']
      ],[],[],prefer==='game'?'game':'');
  }
  function settings(){
    show('My address book',text(links().size?links().size+' names in the book.':'The pages are blank.'),[
      ['Import contacts',()=>native?native.importBackup():$('#backup-file').click(),'load'],
      links().size&&['Clear address book',()=>show('Clear address book?',text('Keep the cards. Erase the names and numbers?'),[
        ['Clear names, numbers and pictures',()=>{if(write(new Map()))book();},'clear'],['Keep them',book,'keep']],'cards'),'reset'],
      ['Back to Contacts',book,'contacts']
    ],'cards');
  }
  let waiting;
  function link(c){
    const root=show('Link '+c.name,text('Who goes with this card?'),[
      (native?.platform!=='web'||navigator.contacts?.select)&&native?.pickContact&&['Choose from contacts',()=>{waiting={root,c};native.pickContact();},'pick'],
      ['Enter a name and number',()=>edit(c,details(c)),'write'],
      links().has(c.key)?['Unlink this contact',()=>{const d=links();d.delete(c.key);if(write(d))card(c);},'unlink']:['Back',()=>card(c),'back']
    ],'cards');
  }
  function receiveContact(c){
    const request=waiting;waiting=null;
    if(!request?.root.isConnected||!modal.open||FarmLife.visiting)return false;
    edit(request.c,c);return true;
  }
  function edit(c,entry){
    const root=show('Link '+c.name,'<label class="field">Full name<input maxlength="90" name="fullname" autocomplete="off"></label>'+
      '<label class="field">Number<input name="number" type="tel" maxlength="60" autocomplete="off"></label>',[
      ['Save card',async()=>{
        const name=root.querySelector('[name=fullname]').value.trim(),phone=FarmPhoneNumbers.normalize(root.querySelector('[name=number]').value);
        if(!name)return toast('Add a name first.');
        const photo=await miniature(entry.photo).catch(()=>'');
        if(!root.isConnected||!modal.open)return;
        const d=links();d.set(c.key,{name,phone,photo});if(write(d))card(c);
      },'keep'],['Go back',()=>card(c),'back']
    ],'cards');
    root.querySelector('[name=fullname]').value=entry.name||c.name;
    root.querySelector('[name=number]').value=FarmPhoneNumbers.normalize(entry.phone);
  }
  function receive(doc){
    if(FarmLife.visiting||!modal.open||modal.dataset.kind!=='life-cards')return toast('Open Contacts → My address book first.');
    const items=doc?.cards;
    if(doc?.ancestralContacts!==1||!Array.isArray(items)||!items.length||items.length>500||
      items.some(c=>!c||typeof c.key!=='string'||!/^[a-z][a-z0-9-]{0,55}$/.test(c.key)||typeof c.name!=='string'||c.name.length>90||
        (c.photo&&!allowedPhoto(c.photo))||(c.phone&&(typeof c.phone!=='string'||c.phone.length>60))||
        (c.later&&(typeof c.later!=='string'||!Number.isInteger(c.after)))))return toast('Choose an Ancestral contact file.');
    const root=show('Link '+items.length+' contacts?',text('Keep the old entries and fill in the blanks?'),[
      ['Add to address book',async()=>{
        const d=links();
        try{
          for(const c of items)if(!d.has(c.key))d.set(c.key,{name:c.name,phone:FarmPhoneNumbers.normalize(c.phone),photo:await miniature(c.photo),archived:true,after:c.after,later:c.later});
          if(root.isConnected&&modal.open&&write(d))book();
        }catch{toast('Couldn’t read a portrait. No links changed.');}
      },'accept'],['Cancel',book,'back']
    ],'cards');
  }
  const messages=[
    '“I went all the way to Freebirds with him. I’d already eaten. Anyway, where are you?”',
    '“I locked my bike to yours. I thought that would save time. Call me when you get this.”',
    '“Hey. I’m outside Cajé. There’s a whole table in the sun and I’m keeping my foot on the other chair.”'
  ];
  function check(area,t){
    if(!area?.startsWith('iv-')||t.year!==2016||FarmLife.visiting||FarmLife.role!=='jason')return;
    const k=[t.month,t.day,Math.floor(t.minutes/360)].join('-');
    if(get('ivRing')===k)return;
    const old=get('ivCalls',[]);
    if(FarmLife.merge({ivRing:k,ivCalls:[{n:(1+(old[0]?.n??-1))%messages.length,day:FarmLife.today(t)},...old].slice(0,3)}))
      FarmGame.note('Breezy called · Calls → Voicemail',6);
  }
  function voicemail(){
    const calls=FarmPocket.missed()?get('ivCalls',[]):[];
    if(calls.length)set('heardIV',calls[0].day);
    show('Voicemail',text(calls.length?'Breezy · Isla Vista':'No messages yet.'),[
      ...calls.map(c=>[c.day,()=>show('Breezy',fine(c.day)+text(messages[c.n]),[['Back',voicemail,'back'],leave],'cards'),'message']),
      ['Phone','phone','phone']
    ],'cards');
  }
  FarmLife.register({contacts:book,voicemail});
  return {clubNumber:()=>links().get('sip-club')?.phone||'',
    people:()=>list().filter(c=>!window.FarmLondonVisitors?.owns(c)).map(c=>({key:c.key,name:c.name,year:c.year,date:c.date,place:c.place,face:c.face?face(c):''})),
    book,exchange,kite,receive,receiveContact,check,voicemail,identities,allowedPhoto};
})();
