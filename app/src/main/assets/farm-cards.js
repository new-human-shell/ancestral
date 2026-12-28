// Exchanging a card is story progress. The link to a real address book is
// local to this installation and deliberately outside every save/visit.
'use strict';
window.FarmCards=(()=>{
  const {show,text,fine,open,get,group}=FarmPage;
  const professors={jeff:'Jeff Hirst',rick:'Richard Klima',vicky:'Vicky Klima',eric:'Eric Marland',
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
    try{return new Map(JSON.parse(localStorage.getItem(privateKey())||'[]').map(([k,v])=>[canonical(k),v]));}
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
    return person?{name:person.name,phone:person.phone}:{name:professors[c.key]||c.name};
  }
  function face(c,rec={}){
    const src=rec.photo||c.face;
    if(allowedPhoto(src))return '<img class="calling-face" alt="" src="'+src+'">';
    return '<b class="calling-face">'+esc(c.name.slice(0,1))+'</b>';
  }
  function exchange(p,area,t){
    if(FarmLife.visiting||!p?.name||p.pet)return;
    const key=keyOf(p),known=list().find(x=>x.key===key);
    if(known)return card(known);
    const name=p.name.split(' ')[0];
    const picture=p.cardKey?window.FarmCampusNorthArt?.portrait?.(p.cardKey)?.toDataURL?.():
      p.appearance?AvatarMaker.image(p.appearance,'portrait'):'';
    const row={key,name,face:allowedPhoto(picture)?picture:'',place:FarmGame.inspect().place,year:t.year};
    if(['friend','student','baby'].includes(key)||p.age<4)return show(name,text('A wave will do.'),[leave],'cards');
    show(name,'<div class="calling">'+face(row)+text('You take a blank card out of your pocket. Ask '+name+' for a name and number?')+'</div>',[
      ['Exchange cards',()=>{
        if(FarmLife.merge({exchanges:[row,...list()]}))card(row);
      },'exchange','Save to Contacts on your game phone'],leave
    ],'cards');
  }
  function card(c){
    const rec=details(c),y=FarmDay.time().year;
    const title=rec.later&&y>=rec.after?rec.later:rec.name||c.name;
    const words=text(title)+text(rec.phone||'No number on this card')+
      (rec.archived?fine('From an old address book · number may have changed'):'')+fine(c.place+' · '+c.year);
    show(c.name+'’s card','<div class="calling">'+face(c,rec)+'<div>'+words+'</div></div>',[
      ['Contacts',book,'contacts'],[links().has(c.key)?'Change link':'Link a contact',()=>link(c),'link','Only on this device'],
      ['Put the card away',()=>closeModal(),'leave']
    ],'cards');
  }
  function book(){
    if(FarmLife.visiting)return;
    const people=list().sort((a,b)=>a.name.localeCompare(b.name));
    const rows=people.map(c=>[c.name,()=>card(c),'card-'+c.key,c.place]);
    const choose=(rs)=>rs.length<=3?rs:Array.from({length:Math.ceil(rs.length/Math.ceil(rs.length/3))},(_,i)=>{
      const n=Math.ceil(rs.length/3),a=rs.slice(n*i,n*(i+1));
      return group(a[0][0]+' – '+a.at(-1)[0],choose(a));
    });
    show('Contacts',fine(people.length+' exchanged · '+links().size+' private links')+
      (rows.length?'':text('Select the little card beside the backpack. Face someone and press Y, or tap them.')),[
        rows.length&&group('People I’ve met',choose(rows)),
        ['My address book',settings,'links','Connect names and portraits on this device'],
        ['Back to phone','phone','phone']
      ],'cards');
  }
  function settings(){
    show('My address book',text('Private links stay on this device. Your game save carries the cards you’ve collected, without the linked numbers and photos.'),[
      ['Load a private file',()=>native?native.importBackup():$('#backup-file').click(),'load','Ancestral-contacts.json'],
      links().size&&['Clear private links',()=>show('Clear private links?',text('Your in-game cards will stay in Contacts.'),[
        ['Clear names, numbers and pictures',()=>{if(write(new Map()))book();},'clear'],['Keep them',book,'keep']],'cards'),'reset'],
      ['Back to Contacts',book,'contacts']
    ],'cards');
  }
  let waiting;
  function link(c){
    const root=show('Link '+c.name,text('Choose one person. This does not send a message or edit their real contact.'),[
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
      '<label class="field">Number<input name="number" type="tel" maxlength="60" autocomplete="off"></label>'+
      fine(entry.photo?'The photo will become a pixel portrait.':'Stored locally on this device.'),[
      ['Keep on this device',async()=>{
        const name=root.querySelector('[name=fullname]').value.trim(),phone=root.querySelector('[name=number]').value.trim();
        if(!name)return toast('Add a name first.');
        const photo=await miniature(entry.photo).catch(()=>'');
        if(!root.isConnected||!modal.open)return;
        const d=links();d.set(c.key,{name,phone,photo});if(write(d))card(c);
      },'keep'],['Go back',()=>card(c),'back']
    ],'cards');
    root.querySelector('[name=fullname]').value=entry.name||c.name;
    root.querySelector('[name=number]').value=entry.phone||'';
  }
  function receive(doc){
    if(FarmLife.visiting||!modal.open||modal.dataset.kind!=='life-cards')return toast('Open Contacts → My address book first.');
    const items=doc?.cards;
    if(doc?.ancestralContacts!==1||!Array.isArray(items)||!items.length||items.length>500||
      items.some(c=>!c||typeof c.key!=='string'||!/^[a-z][a-z0-9-]{0,55}$/.test(c.key)||typeof c.name!=='string'||c.name.length>90||
        (c.photo&&!allowedPhoto(c.photo))||(c.phone&&(typeof c.phone!=='string'||c.phone.length>60))||
        (c.later&&(typeof c.later!=='string'||!Number.isInteger(c.after)))))return toast('Choose an Ancestral contact file.');
    const root=show('Link '+items.length+' contacts?',text('After an exchange, the card can show the name, number and pixel portrait from this file. Your existing links take priority.'),[
      ['Link on this device',async()=>{
        const d=links();
        try{
          for(const c of items)if(!d.has(c.key))d.set(c.key,{name:c.name,phone:c.phone||'',photo:await miniature(c.photo),archived:true,after:c.after,later:c.later});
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
      FarmGame.note('Breezy called · Phone → Voicemail',6);
  }
  function voicemail(){
    const calls=get('ivCalls',[]);
    show('Voicemail',text(calls.length?'Breezy · Isla Vista':'No messages yet.'),[
      ...calls.map(c=>[c.day,()=>show('Breezy',fine(c.day)+text(messages[c.n]),[['Back',voicemail,'back'],leave],'cards'),'message']),
      ['Phone','phone','phone']
    ],'cards');
  }
  FarmLife.register({contacts:book,voicemail});
  return {book,exchange,receive,receiveContact,check,voicemail};
})();
