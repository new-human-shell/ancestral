/* The paper doors belong to a December, including its last few lights
   in January. The night tram uses the ordinary farm calendar preview. */
'use strict';
window.FarmWinter=(()=>{
  const {open,show,text,fine,actions,get,set,event,animate,canvas}=FarmPage;
  const A=FarmWinterArt,G=FarmWinterGifts,N=FarmWinterNight,F=()=>FarmLoop;
  const clock=()=>FarmDay.time();
  const year=(t=clock())=>t.month===0&&t.day<=3?t.year-1:t.year;
  const state=()=>get('christmas',{});
  const read=(y=year())=>state()[y]||{};
  const write=(patch,y=year())=>set('christmas',{...state(),[y]:{...read(y),...patch}});
  const update=(field,key,val)=>write({[field]:{...read()[field],[key]:val}});
  const moving=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kit=root=>FarmPlacesArt.kit(root.querySelector('canvas'));
  const draw=(root,fn,delay=220)=>animate(root,(_,n,d)=>fn(FarmPlacesArt.kit(d.canvas),n),moving()?delay:0);
  const art=label=>canvas(188,110,label);
  const row=(root,cls,list)=>{const el=root.querySelector('.'+cls);el.replaceChildren();actions(list,el);return el;};
  const page=(title,body,list,night=false)=>show(title,(night?'<span data-score="lanterns"></span>':'')+body,list,'winter');
  const back=['Step away',()=>closeModal(),'back'];
  const color=['Red wool','Blue paper','Pine and gold'];
  const stops=['market','wye','strand','quay'],mirrors=['glass','bell','rink','tide'];
  const label=k=>F().label(k),name=k=>F().name(k);
  const keys=['hayley','madeleine','kara','michael','michelle','jocelyn','rachel','nazanin','rae','marjorie','serina','emily'];
  const index=k=>keys.indexOf(k);
  const home=k=>stops[index(k)%4];
  const group=k=>Math.floor(index(k)/4);
  const recipient=k=>keys[(index(k)+1)%12];
  const giver=k=>keys[(index(k)+11)%12];
  const date=k=>index(k)+13;
  const stamp=(y,d,m=960)=>Date.UTC(y,11,d)/60000+m;
  const day=(t=clock())=>t.month===11?t.day:t.month===0&&t.day<=3?31+t.day:0;
  const midnight=(t=clock())=>day(t)===24&&t.minutes===1439||day(t)===25&&t.minutes<13;
  const done=(k,s=read())=>!!s.sent?.[k];
  const wrapped=(k,s=read())=>s.wrapped?.[k];
  const number=(s=read())=>keys.filter(k=>done(k,s)).length;
  const years=()=>Object.keys(state()).map(Number).sort((a,b)=>b-a);
  const previous=(y=year())=>years().find(v=>v<y&&read(v).sky);
  const tagYear=y=>number(read(y))?y:years().find(v=>number(read(v)));
  const story=(k,line)=>F().bubbles([[k,line]]);
  const toStop=k=>()=>open('loop-'+k);
  const plan=k=>['The little calendar',()=>calendar(year(),k),'dates'];
  const present=()=>clock().preview&&['Return to the present',FarmDay.present,'present'];
  const speaker={
    hayley:['A pear in sugar','Madeleine eats her lunch standing up, right over the wires. Can we make something that won’t leave crumbs?',
      'I put the switch back on the hook. When I turned around my shadow was eating a pear.'],
    madeleine:['A watch with three hands','Elsa puts her watch in her shoe to dance. I’m making one that keeps time in threes.',
      'I can hear it from the other side of the floor. The last three steps of every dance have got easier.'],
    kara:['The gull','Michael asked how to spell the sound of a bird landing on the ice. Do you think we could draw it for him?',
      'I tried writing it in the book. All the other words had to move over to make room for the wings.'],
    michael:['A night light','Michelle always sits furthest from the door. Could we get a little of the light from these boats into her window?',
      'Do you know what it looks like from inside? As if the river comes the whole way down our street.'],
    michelle:['A little house','Jocelyn mentioned a house she used to pass on her way home. Small. Always smelled of ginger.',
      'It’s got the chimney on the wrong side. Just like the real one.'],
    jocelyn:['The long second','Rachel says the second before the flash goes off is the one everyone ought to see.',
      'I put it on the counter. People go still to look at it, then I take the picture.'],
    rachel:['The double exposure','Nazanin has never seen herself skate. I tried to get both turns onto the same piece of film.',
      'That’s me going out there. And a moment later that’s me passing myself on the way back.'],
    nazanin:['A bottle of morning','Rae is the first one out in the morning. Can we send a little sun on ahead?',
      'Today was the first time in my life I’ve turned a corner and caught the sun coming round the other way.'],
    rae:['The wheel','Marjorie lent me a wheel. The one I gave back was in considerably worse shape.',
      'That was very thoughtful. It turns much more easily now I’ve bitten a piece out of it.'],
    marjorie:['A very early bell','Serina wants a bell that knows when she’s ready. The three hands should point the same way.',
      'I set it for five minutes earlier than anybody expected. You should’ve seen how fast they got to their seats.'],
    serina:['The curtain call','Emily’s always back at the counter by the end. I thought we’d send the very last dance down on its own.',
      'It got here two minutes after the last customer went out. I had the whole floor to myself.'],
    emily:['A window after closing','Hayley looks back to make sure she’s turned everything off. I want there to be something to see.',
      'All the chairs were up on the tables. For once I could see the river right through the shop.']
  };
  const title=k=>speaker[k][0];
  function showYear(y,d,m,where){
    {if(!FarmDay.waitUntil(stamp(y,d,m)))return;}open('loop-'+where);
  }
  function calendar(y=year(),where='market'){
    const s=read(y),t=clock(),delta=y===year()?day(t):0,box=tagYear(y),old=previous(y);
    const root=page('December '+y,art('Twelve little doors cut in a foldout of the Green Line')+
      fine('Dec 13–24 · Tap a door. Visits use the farm clock preview.')+'<div class="wx-doors"></div>',[
        ['To the lanterns',()=>{if(!delta)showYear(y,13,960,where);else toStop(where)();},'market',label(where)],
        ['The last tram',()=>timetable(y,where),'tram','Dec 24 · 11:59 PM'],
        box&&['The box of tags',()=>tags(box),'tags'],
        old&&['A thread caught in the hinge',()=>N.oldStar(old),'thread','Christmas '+old],
        ['Christmas morning',()=>{if(!delta||day()!==25){if(!FarmDay.waitUntil(stamp(y,25,470)))return;}tree();},'morning'],
        ['The whole calendar','seasons','calendar'],present(),back]);
    const buttons=row(root,'wx-doors',keys.map(k=>[String(date(k)),()=>dated(k,y),'day-'+date(k)]));
    keys.forEach((k,i)=>{
      const btn=buttons.children[i];btn.classList.toggle('hung',done(k,s));btn.classList.toggle('ready',!!wrapped(k,s)&&!done(k,s));
      if(delta===date(k))btn.setAttribute('aria-current','date');
      btn.setAttribute('aria-label','December '+date(k)+' · '+name(k)+(done(k,s)?' · delivered':wrapped(k,s)?' · wrapped':''));
    });
    draw(root,(a,n)=>A.advent(a,n,s,delta));
  }
  function dated(k,y){
    const here=y===year()&&day()>=date(k),s=read(y),place=home(k);
    const root=page('December '+date(k),art(title(k))+fine(name(k)+' · '+label(place))+
      story(k,speaker[k][1]),[
        here&&[done(k)?'Read the tag':wrapped(k)?'Look at the parcel':'Sit down together',()=>ask(k),'ask'],
        ['Walk to the lantern',()=>showYear(y,date(k),960,place),'walk','Visit Dec '+date(k)+' · 4 PM'],
        ['Close the little door',()=>calendar(y,place),'dates'],back]);
    draw(root,(a,n)=>A.gift(a,n,k,wrapped(k,s)));
  }
  function invite(k){
    if(!keys.includes(k)||!clock().christmas)return false;
    const c=read().parcel;
    if(c&&recipient(c)===k)return handOption(c);
    return [done(k)?'The little tag':wrapped(k)?'The wrapped parcel':title(k),()=>ask(k),'christmas','Dec '+date(k)];
  }
  function ask(k){
    if(day()<date(k))return dated(k,year());
    const item=wrapped(k),to=recipient(k);
    if(done(k))return receipt(k);
    if(item)return parcel(k);
    const root=page(title(k),art('A little workshop going up in the snow')+story(k,speaker[k][1])+
      (done(giver(k))?fine('Beside '+name(k)+' · '+title(giver(k))):''),[
        [G.verb(k),()=>G.start(k),'make'],['Where is '+name(to)+'?',()=>F().route(to),'recipient'],plan(home(k)),back]);
    draw(root,(a,n)=>A.gift(a,n,k));
  }
  function wrap(k,work){
    const cloth=get('optimalOffcut'),choices=[...color];
    if(cloth?.design?.length===64&&cloth.colors?.length===2)choices.push('A scrap from Optimal');
    const root=page('Wrap it up',art(title(k))+text('On the tag · '+name(recipient(k)))+fine('Choose some paper.'),[
      ...choices.map((paper,i)=>[paper,()=>{
        const gift={work,paper,i};
        if(i===3)gift.cloth={design:cloth.design,colors:cloth.colors};
        update('wrapped',k,gift);parcel(k);
      },'wrap-'+i]),['Try that again',()=>G.start(k),'again'],back]);
    draw(root,(a,n)=>A.gift(a,n,k,{work}));
  }
  function parcel(k){
    const s=read(),item=wrapped(k),to=recipient(k),dst=home(to),held=s.parcel===k;
    const root=page('For '+name(to),art('A parcel with a little gold tag')+
      fine(item.paper+' · '+title(k))+text('There’s a hook for this by the lantern at '+label(dst)+'.'),[
        !held&&[s.parcel?'Trade parcels':'Tuck it under your arm',()=>{write({parcel:k});parcel(k);},'take',
          s.parcel?'Leave '+title(s.parcel).toLowerCase()+' here until later.':''],
        held&&['Walk to '+label(dst),toStop(dst),'route'],
        held&&['Find '+name(to),()=>F().route(to),'recipient'],
        held&&['Set it down',()=>{write({parcel:null});parcel(k);},'put'],
        ['Change the wrapping',()=>wrap(k,item.work),'again'],plan(home(k)),back]);
    draw(root,(a,n)=>A.gift(a,n,k,item));
  }
  const handOption=k=>['Leave '+name(recipient(k))+'’s parcel',()=>deliver(k),'hand',title(k)];
  function carrying(where){
    const k=read().parcel;if(!k)return false;
    const to=recipient(k),dst=home(to);
    return where===dst?handOption(k):['For '+name(to),toStop(dst),'route',label(dst)+' · '+title(k)];
  }
  function deliver(k){
    const s=read();if(s.parcel!==k||!wrapped(k))return;
    write({parcel:null,sent:{...s.sent,[k]:FarmCallClock.number(clock())}});
    event('winter-'+year()+'-'+k,'A tag on the Green Line. From '+name(k)+' to '+name(recipient(k))+'.');
    receipt(k);
  }
  function receipt(k,y=year()){
    const s=read(y),to=recipient(k),item=wrapped(k,s),next=home(to);
    const root=page('On the back of the tag',art(title(k)+' with the paper off')+
      fine(name(k)+' · '+title(k)+' · '+item.paper)+story(to,speaker[k][2]),[
        year()===y&&[done(to)?'A tag for '+name(recipient(to)):name(to)+'’s idea',()=>ask(to),'next'],
        ['The box of tags',()=>tags(y),'tags'],['The last tram',()=>timetable(y,next),'tram'],back]);
    draw(root,(a,n)=>A.gift(a,n,k,item,true));
  }
  function tags(y=year()){
    const s=read(y),others=years().filter(v=>y!==v&&number(read(v)));
    page('A box of tags · '+y,text('There are lengths of string between some of the names.'),[
      ...keys.filter(k=>done(k,s)).map(k=>[name(k)+' → '+name(recipient(k)),()=>receipt(k,y),k,title(k)]),
      ...others.map(v=>['December '+v,()=>tags(v),'year-'+v]),
      ['Back to the calendar',()=>calendar(y),'dates'],back]);
  }
  function stop(where){
    const s=read(),t=clock(),m=midnight(t),friends=keys.filter(k=>home(k)===where);
    if(!t.christmas)return calendar(year(),where);
    const root=page(label(where),art('The Christmas lantern outside the station')+
      fine('December lights · '+t.label)+text(m?'The snow is falling up. There’s a car on the other side of the tracks.':
        number(s)===12?'Somebody’s tied the two ends of the string together.':
        'The glass is warm. Three little envelopes hang from the hook.'),[
        carrying(where),m&&N.board(where),
        ...friends.map(k=>[name(k),()=>ask(k),'make-'+k,'Dec '+date(k)+' · '+
          (done(k)?'A note in return':wrapped(k)?'Wrapped':title(k))]),
        !m&&['A time written on the glass',()=>timetable(year(),where),'tram','11:59 PM'],plan(where),
        ['Susie’s tree','christmas-tree','tree'],present(),back],m);
    draw(root,(a,n)=>A.lantern(a,n,where,s,m));
  }
  function timetable(y=year(),where='market'){
    const local=year()===y&&midnight();
    const root=page('One last car',art('A green car with snow on the steps')+
      fine('Christmas Eve · '+y)+text('On the sign the minute before midnight has been written down twice.'),[
        local?N.board(where):['Wait by the lamp',()=>{showYear(y,24,1439,where);stop(where);},'wait','Visit Dec 24 · 11:59 PM'],
        ['Early Christmas morning',()=>{{if(!FarmDay.waitUntil(stamp(y,25,470)))return;}tree();},'morning','Visit Dec 25 · 7:50 AM'],
        ['The little calendar',()=>calendar(y,where),'dates'],present(),back],local);
    draw(root,(a,n)=>A.car(a,n,where,local),145);
  }
  function tree(){
    const s=read(),t=clock(),chosen=!!s.sky,old=previous(),box=tagYear(year());
    const root=page('The glass star',art('A family Christmas tree with a little glass star')+
      text(chosen?'A different star on the tree this time. When the lamps go out it stays bright for a few seconds longer.':
      t.christmas?'Mark holds the little ladder still. Susie threads a red loop through the glass. Inside the star is a tiny green train.':'A little train in the box of ornaments. A few grains of sugar fall out of the wheels.'),[
        chosen&&['Around the table',N.breakfast,'table'],
        old&&['A second star in the glass',()=>N.oldStar(old),'thread','Christmas '+old],
        ['The White Spot','years','years'],['The doors in the lid',()=>calendar(),'dates','December '+year()],
        midnight()?N.board('market'):['Turn the star over',()=>timetable(),'tram','Dec 24 · 11:59 PM'],
        box&&['Strings and tags',()=>tags(box),'tags'],
        ['Christmas in North Carolina','carolina','carolina','An imagined visit'],present(),back],chosen);
    draw(root,(a,n)=>A.tree(a,n,s));
  }
  function paint(d,id,n){A.platform(FarmPlacesArt.kit(d.canvas),id,n,read(),midnight());}
  FarmLife.register({'christmas-tree':tree,'winter-fair':()=>calendar(),'last-tram':()=>timetable()});
  return {has:N.has,locals:N.locals,make:N.make,meet:N.meet,use:N.use,
    invite,paint,stop,read,year,write,update,clock,day,midnight,stops,mirrors,keys,index,recipient,home,group,number,done,wrapped,
    page,row,story,draw,kit,art,back,moving,label,name,title,stamp,present,timetable,calendar,tree,toStop,wrap,ask,carrying};
})();
