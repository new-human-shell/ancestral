/* One free volume per church, on the current player's world shelf. The
   cartridge can read the shelf, but jumping between chapters never edits it. */
'use strict';
window.FarmSixChurch=(()=>{
  // Titles in the author's order (the-book-of-we.org, "The series").
  // The last two similar-sounding titles are deliberately different.
  const titles=['Genesis','Exodus','Leviticus','Numbers','Deuteronomy',
    'Joshua','Judges','Samuel','Kings','Dudetheyreontome'];
  const editions=[
    ['austin','waterloo','hyderabad'],['edmonton','beijing','saltlake'],['santabarbara','shanghai','pasadena'],
    ['escondido','sandiego','carlsbad','lajolla'],['boone','changchun','woodstock'],['charlotte','paris','chapel'],
    ['wilmington','yunnan','greenville'],['losangeles','london','fujian'],['seattle','newyork','rockyriver']
  ];
  const key='weVolumes';
  const town=city=>FarmTowns.all.find(t=>t.id===city)?.name;
  const last=titles.length-1;
  function copies(){
    const saved=FarmLife.get(key),valid=[];
    if(Array.isArray(saved))for(const item of saved){
      if(!item||!FarmWeDoors.door(item.city)||!titles.includes(item.title))continue;
      if(valid.some(v=>v.city===item.city||v.title===item.title))continue;
      if(item.title===titles[last]&&valid.length!==last)continue;
      valid.push(item);
    }
    return valid;
  }
  const tally=()=>copies().length;
  // A purchased travel pass and a public demo walk are not developer seats.
  // The alternative player is local art only. No change of identity or role.
  const admin=()=>!FarmLife.visiting&&!FarmNameless.active&&FarmLife.household&&
    ['jason','mei','ramya'].includes(FarmLife.role)&&FarmFamilyKeys.switchAdmin();
  const faces=()=>window.FarmFaces?.ids||FarmPeople.facesIds;
  const canPlay=()=>!!admin()||tally()===titles.length;
  // Forms are costumes on this save only. Never swap accounts, relationship
  // roles, keys, access gates, position, or a live player's presence.
  const form=()=>{
    if(FarmLife.get('weCloud')===true&&canPlay())return 'yhwh';
    const id=FarmLife.get('weForm');
    return id&&faces().includes(id)&&admin()?id:null;
  };
  const active=()=>form()==='yhwh';
  const forms=()=>admin()?faces().filter(id=>id!==FarmLife.role):canPlay()?['yhwh']:[];
  const formName=id=>{
    const p=FarmPeople.profile(id);
    return [p?.first,p?.family].filter(Boolean).join(' ')||id;
  };
  function restoreSelf(){
    // Reset is never gated by a book count or admin access. A full disk
    // must not trap the current session inside a form either.
    if(!FarmLife.merge({weCloud:false,weForm:null})){
      FarmLife.set('weCloud',false);FarmLife.set('weForm',null);
    }
    body=null;
    if(typeof modal!=='undefined'&&modal.open)closeModal();
    toast('Back in your own shoes');return true;
  }
  function selectForm(id){
    if(!id||id===FarmLife.role)return restoreSelf();
    if(!forms().includes(id))return false;
    if(!FarmLife.merge({weCloud:id==='yhwh',weForm:id==='yhwh'?null:id}))return false;
    body=null;
    if(typeof modal!=='undefined'&&modal.open)closeModal();
    toast('Playing as '+formName(id));return true;
  }
  function switchPlayer(){
    return active()?restoreSelf():selectForm('yhwh');
  }
  let body=null;
  function actor(id,t){
    if(id==='robert-young'){
      t??=FarmDay.time();
      const key='form:'+id+':'+t.dayOfWeek;
      if(body?.id!==key)body={id:key,sex:'Male',appearance:FarmRobert.actor(t).appearance};
      return body;
    }
    if(body?.id==='form:'+id)return body;
    const p=FarmPeople.profile(id);
    if(!p)return;
    const sex=p.portraitSex||(['jason','mark','scott','jarrod','brian','jim','chris','jeff-keller','mullis','nash','campbell','rob','pearson'].includes(id)?'Male':'Female');
    const preset=id==='susie'?'susie-older':id;
    let age=p.born?Math.max(0,Math.floor((20261230-p.born)/10000)):null;
    if(id==='kite')age=FarmPeople.age(id,20261230);
    const known=window.FarmFaces?.castForInvites()(id)||
      (Object.hasOwn(FarmLife.names,id)?FarmLife.storyActor(id):FarmSixGuests.look(id,true));
    const base=p.portraitLook?{...AvatarMaker.preset(5,sex),hat:0,glasses:0,...p.portraitLook}:
      window.FarmAlbumPortraits?.appearance(id)||known?.appearance||
      (AvatarMaker.namedPresets.some(x=>x.id===preset)?AvatarMaker.namedPreset(preset,sex):AvatarMaker.preset(5,sex));
    // Never copy a contact, guest identity or story role into the player.
    body={id:'form:'+id,sex:base.sex||sex,appearance:base,age:known?.age??age,avatar:known?.avatar??0};
    return body;
  }
  function head(canvas,profile){
    // The preview is cut out of the real 24px walking sheet, not the
    // full-sized profile portrait. Keep the button's hit area larger.
    const look=typeof appearanceFor==='function'?appearanceFor(profile):profile.appearance;
    const age=typeof currentAge==='function'?currentAge(profile):profile.age;
    const sheet=FarmSprites.create(look,Number(profile.avatar)||0,age,false,profile.whorl);
    const d=canvas.getContext('2d');d.imageSmoothingEnabled=false;d.clearRect(0,0,24,16);
    d.drawImage(sheet.frame('down',0),0,Math.max(0,sheet.headOffset-1),24,16,0,0,24,16);
  }
  function offer(city,list){
    if(!FarmWeDoors.door(city)||list.length>last||list.some(v=>v.city===city))return;
    if(list.length===last)return titles[last];
    // If another branch already handed out this edition, look in the
    // cupboard. Any ten distinct churches can finish a collection.
    const start=Math.max(0,editions.findIndex(group=>group.includes(city)));
    for(let i=0;i<last;i++){
      const title=titles[(start+i)%last];
      if(!list.some(v=>v.title===title))return title;
    }
  }
  const done=['Step away',()=>closeModal(),'done'];
  const view=['My books',()=>open(),'shelf'];
  const change=()=>[active()?'Play as myself':'Play as YHWH',switchPlayer,'cloud'];
  function bookcase(copies){
    const {show,text,fine,canvas,animate}=FarmPage;
    const count=copies.length;
    const list=titles.map((title,i)=>{
      const copy=copies.find(c=>c.title===title);
      return '<li>'+(copy?'<b>'+title+'</b> · '+esc(town(copy.city)):i===last&&count<last?'…':title)+'</li>';
    });
    const hint=count===titles.length?'You found all ten.':count===last?'One more church. Pick a city you haven’t collected a book in.':
      count?'One free book per city. Look for the little brass mark over a door.':'Start at the Church of We in Austin.';
    const all=[form()&&!active()&&['Return to myself',restoreSelf,'self'],canPlay()&&change()];
    for(const title of ['Genesis','Samuel'])if(copies.some(v=>v.title===title))
      all.push(['Read '+title,()=>FarmWeBooks.open(title.toLowerCase()),'read-'+title.toLowerCase()]);
    const root=show('We the Nameless',fine(count+' / 10 books')+canvas(155,44,'Your collection')+
      text(hint)+'<ol>'+list.join('')+'</ol>',[...all,done]);
    animate(root,({rect:r})=>{
      const gold='#ffcd58';
      r(0,0,155,44,'#261b34');r(0,37,155,7,'#90472a');r(0,37,155,2,gold);r(0,42,155,2,'#431d26');
      for(let i=0;i<10;i++){
        const x=8+i*14,h=25+(i*7)%9,y=37-h;
        const filled=copies.some(v=>v.title===titles[i]);
        r(x,y,12,h,filled?['#287986','#bd5337','#625487','#307047','#ac7630'][i%5]:'#3d2e47');
        if(!filled)continue;
        r(x+1,y+1,1,h-2,'#fff3ae80');r(x+2,y+3,8,1,gold);r(x+2,33,8,2,gold);
        r(x+3,y+8,6,6,'#ffedb7');r(x+4,y+10,4,1,'#663537');
      }
    },0);
  }
  function open(){bookcase(copies());}
  function puff(person){
    person.leftBooks=true;
    const {show,text,canvas,animate}=FarmPage;
    const root=show('The Nameless',canvas(128,52,'The robe disappears in a puff of smoke.')+text('“We’ll see...”'),[view,done]);
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start=performance.now();
    animate(root,({rect:r,ellipse:e},frame,d)=>{
      const ratio=still?1:Math.min(1,Math.max(0,(performance.now()-start-480)/900));
      r(0,0,128,52,'#211833');r(0,42,128,10,'#49334a');
      for(const x of [12,26,100,114]){
        r(x,0,3,42,'#332344');r(x-1,10,5,3,'#cb9a5c');
      }
      d.save();d.globalAlpha=1-ratio;
      d.drawImage(FarmNameless.frame('down',0,'Male'),52,11);
      d.restore();
      if(ratio>0&&ratio<1){
        d.save();d.globalAlpha=Math.sin(Math.PI*ratio);
        for(let i=0;i<14;i++)e(64+Math.round(Math.sin(i*11)*ratio*26),
          34-Math.round((8+i*2)*ratio),7,6,i%3?'#c8b6d9':'#9888b4');
        d.restore();
      }
      r(56,42,17,3,'#1a142a');r(58,39,12,3,'#bc6156');r(59,36,13,3,'#45aaa0');
    },still?0:60);
  }
  function austin(person){
    const {scene}=FarmPage;
    scene('The Nameless',['“We’re a church. An actual church.”',
      '“We certainly didn’t start a church so we could sell books tax-free.”'],[
      ['I didn’t ask about taxes.',()=>scene('The Nameless',[
        '“Dude, we’ve sold zero copies. We don’t even tell anybody about the books.”',
        '“You had to come in here to find out they exist.”'],[
        ['That doesn’t seem like very good marketing.',()=>puff(person),'marketing'],
        ['I’ll keep it to myself.',()=>scene('The Nameless','“Thanks. Take one for a friend.”',[done]),'secret']
      ]),'tax'],
      ['Where are the other churches?',directions,'where'],done
    ]);
  }
  function directions(){
    FarmPage.scene('The Nameless',['“There’s one in every city. Austin’s the only one with a sign.”',
      '“See the mark on the cover? Look for it on a door. Sometimes it’s on a ladder.”'],[view,done]);
  }
  function take(person,title){
    const list=copies(),city=person.city;
    if(offer(city,list)!==title)return meet(person);
    const next=[...list,{city,title}];
    if(!FarmLife.merge({[key]:next}))return;
    const count=next.length,complete=count===titles.length;
    if(complete)FarmLife.event('we-ten','I collected ten volumes in ten cities. A cloud followed me home.');
    const line=complete?'“You can put the books down now, Abraham.”':
      count===last?'“Nine. Good. The next church can give you the last one.”':
      city==='austin'?'“See this little mark? There’s a door with that mark in every city. We each give you one book.”':
      '“Show them your copy in the next city. That way you won’t get two.”';
    FarmPage.show(title,FarmPage.fine(town(city)+' · '+count+' / 10 books')+FarmPage.text(line),[
      city==='austin'&&['So you’re a bookstore?',()=>austin(person),'church'],
      complete?change():city!=='austin'&&['Which door?',directions,'where'],view,done
    ]);
  }
  function meet(person){
    if(person.leftBooks)return open();
    const list=copies(),title=offer(person.city,list);
    const greeting=title?'“Want a copy of '+title+'? It’s free.”':list.length===titles.length?
      '“I see you found all ten.”':'“You’ve got our copy. Have you tried the next town?”';
    FarmPage.scene('The Nameless',greeting,[
      title&&['Take '+title,()=>take(person,title),'take-book'],
      !title&&person.city==='austin'&&['So you’re a bookstore?',()=>austin(person),'church'],
      view,done
    ]);
  }
  function keeper(d,p,actor){
    const x=Math.round(actor.x),y=Math.round(actor.y);
    p.ellipse(x,y,8,2,'#21153555');
    if(actor.person.leftBooks){
      for(let i=0;i<3;i++)FarmWeBooks.draw(p,x+i%2*2,y-4-8*i,i%2?'samuel':'genesis');
      return;
    }
    d.drawImage(FarmNameless.frame(actor.face||'down',0,'Male'),x-12,y-31);
    if(actor.face!=='up')FarmWeBooks.draw(p,x+(actor.face==='left'?-6:6),y-11,'genesis');
  }
  function player(d,actor,t,id=form()){
    if(id==='gpt'){
      FarmSixArt.draw(d,id,actor.x,actor.y,t,{face:actor.face||'down',look:'plain',pose:actor.walking?'walk':'idle',scale:.84});
      return;
    }
    if(id!=='yhwh')return;
    // Walking uses the embodied figure and the same gait as everyone else.
    // At rest, briefly drift into the familiar seed-cloud; return to the
    // embodied form as soon as the player moves. A quiet hover otherwise.
    const cloud=!actor.walking&&t%18>=14;
    FarmSixArt.draw(d,'yhwh',actor.x,actor.y,t,{face:actor.face||'down',
      look:cloud?'cloud':'quest',pose:actor.walking?'walk':'idle',scale:cloud?1:.84});
  }
  return {tally,canPlay,admin,active,form,forms,formName,selectForm,restoreSelf,actor,head,open,meet,keeper,player};
})();

