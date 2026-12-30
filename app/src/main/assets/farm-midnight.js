/* One ordinary grocery. Ordinary time for a walk-in, a clock on the
   wall of each remembered evening when a player picks up the badge.
   The till, music and parcels are local objects in this save. */
'use strict';
window.FarmMidnight=(()=>{
  const {get,set,open,text,fine,show,animate,canvas,event}=FarmPage;
  const D=()=>FarmMidnightNights,A=()=>FarmMidnightArt,T=()=>FarmMidnightTill,B=()=>FarmMidnightAlley,R=()=>FarmMidnightReel;
  const read=()=>get('halfway',{});
  const write=values=>set('halfway',{...read(),...values});
  const job=()=>read().on?read().job:null;
  const patch=values=>{if(job())write({job:{...job(),...values}});};
  const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const recast=()=>FarmGame.recast();
  const has=id=>typeof id==='string'&&id.startsWith('midnight-')&&D().stops.includes(id.slice(9));
  const room=k=>'midnight-'+k;
  const area=()=>FarmGame.inspect().area;
  const count=n=>Array.from({length:8},(_,i)=>(n>>i)&1).reduce((a,b)=>a+b,0);
  const exit=['Step away',()=>closeModal(),'leave'];
  const bookRow=['The shift book',()=>guide(),'guide'];
  const picture=(kind,p={},height=108)=>({height,label:A().label(kind,p),paint:(a,n)=>A().card(a,n,kind,p)});
  function panel(title,pic,lines=[],buttons=[],aside='',music='aisles',rate=0){
    const prev=document.activeElement;
    const key=prev?.closest?.('.little-life')?.dataset?.mdTitle===title&&prev?.matches?.(':focus-visible')?prev.dataset?.choice:null;
    const root=show(title,'<div class="md-page" data-score="'+music+'">'+
      (pic?'<div class="md-frame">'+canvas(224,pic.height||108,pic.label)+'</div>':'')+
      lines.filter(Boolean).map(text).join('')+(aside?fine(aside):'')+'</div>',buttons,'midnight');
    if(root.dataset)root.dataset.mdTitle=title;
    if(key){
      const next=Array.from(root.querySelectorAll('.life-option'));
      const active=next.find(b=>b.dataset.choice===key)||next[0];
      active?.focus?.();
    }
    if(pic)animate(root,(_,n,d)=>pic.paint(FarmPlacesArt.kit(d.canvas),n),quiet()?0:rate);
    return root;
  }
  function touch(root,act){
    const image=root.querySelector('.life-pixel');
    image.classList.add('md-touch');
    image.addEventListener('click',e=>{
      const r=image.getBoundingClientRect();
      act((e.clientX-r.left)*image.width/r.width,(e.clientY-r.top)*image.height/r.height);
    });
  }
  function go(id,target){
    if(area()!==id)FarmGame.visitPlace(id);
    else closeModal();
    if(target)FarmGame.walkTo({kind:'look',id:target});
  }
  function summary(){
    const s=read(),q=s.job,done=s.n||0;
    return {shifts:done,on:!!s.on,request:q&&q.load===3&&q.turn<2?D().title(D().guests[q.n*2+q.turn].k):'',
      bin:!!s.path,windows:count(s.visits),favors:Object.keys(s.done||{}).length,parcel:s.parcel,
      stamp:q?.n??done,finished:done===12,seen:!!s.last,film:R().count(),lit:!!s.film?.on};
  }
  // Do not install a simulated date in the household or change its age.
  function local(t=FarmDay.time()){
    const q=job();
    if(!q)return {minutes:t.minutes,year:FarmYears.age(),label:t.label,night:t.night,live:true};
    const [year,start]=D().nights[q.n];
    const at=start+q.load*4+q.turn*23+(q.bag?.length||0)*2+(q.steps?.length?5:0)+(q.bin?9:0);
    const minutes=q.n===11?Math.min(1439,at):at%1440;
    return {minutes,year,label:FarmCallClock.display(minutes),night:true,live:false};
  }
  const when=()=>{
    const q=job(),t=local();
    return q?'Night '+(q.n+1)+' · '+t.label+' · Luna at '+t.year:t.label+' · Town time';
  };
  function hint(s=read()){
    if(Number.isInteger(s.parcel))return D().parcels[s.parcel][3]+' · '+D().parcels[s.parcel][4];
    if(s.job){
      const j=s.job;
      if(!s.on)return 'Your badge is on the hook. Night '+(j.n+1)+' is right where you left it.';
      if(j.load<3)return 'Rafi is at the loading bay. '+(3-j.load)+' cases left.';
      if(j.turn===2)return j.bin?'Sign the night book.':'Take the bin out or hand over the shift.';
      if(j.solved)return 'The last thing in the bag is ready to go.';
      const q=D().guests[j.n*2+j.turn];
      return D().title(q.k)+' · '+(j.steps?.length?q.work:T().order(q.want));
    }
    if(s.last&&s.film?.order?.length&&!s.film?.on&&s.film.shadow===undefined)return s.film.order.length===8?
      'The projector is ready. Go to the cutting table.':'A film for the wall · '+s.film.order.length+' of 8 pieces on the cutting table.';
    if(s.n===12)return s.last?'There are still slips on the window hook.':'Luna has the key. Turn the last page.';
    if(s.n)return 'Next night · '+D().nights[s.n][2];
    return 'Nita can use a hand with the night shift.';
  }
  function guide(){
    const s=read(),j=job(),out=!has(area()),n=s.n||0,t=FarmDay.time();
    const heading=j?D().nights[n][2]:'Halfway Grocery';
    const first=!s.job&&!n;
    const details=first?'A grocery halfway between the station and the hospital. There’s a very small window at the side. It’s open at all hours.':
      j?'A page from Nita’s book. The rest of town keeps its own time.':'The little window’s lit. You can pick up a shift or just stop in for a minute.';
    const loaded=j&&j.load===3;
    const prompt=loaded?(j.turn<2?'Back to the order':'Hand over the shift'):'Unpack a case';
    const carton=j&&!loaded;
    panel(heading,picture('cover'),[details,!first?hint(s):''],[
      !j&&n<12&&[s.job?'Pin the badge back on':first?'Help on the night shift':'Take the next shift',begin,'start',D().nights[n][2]],
      j&&[prompt,()=>out?go(room(carton?'dock':'market'),carton?'cases':'counter'):counter(),'resume'],
      j&&['Put the badge back',()=>pause(),'pause','Keep your place and visit at town time'],
      n===12&&[s.last?'The last page':'Turn the last page',last,'last'],
      Number.isInteger(s.parcel)&&['Carry it over',()=>carry(s.parcel),'carry',D().parcels[s.parcel][3]],
      [area()===room('market')?'Walk to the till':'Step into the shop',()=>go(room('market'),out?null:'counter'),'store'],
      ['The side window',()=>T().windowOrder(),'window','One quick order · '+t.label],
      n>0&&['Things on the return shelf',shelf,'parcel'],R().invite(),
      ['The bin run',()=>B().start(),'bin','The long slope out back'],
      s.answers?.length&&['The roll of receipts',receipts,'slips'],
      ['The neighborhood',directions,'routes'],
      exit
    ],j?when():'Open 24 hours · '+t.label,j?'aisles':'porchlight',166);
  }
  function begin(){
    const s=read(),n=s.n||0;
    if(n>=12)return last();
    if(s.job){
      write({on:true});
      if(!has(area()))return go(room('market'),'counter');
      recast();return counter();
    }
    const [year,start,title,first,second]=D().nights[n];
    panel(title,picture('intro',{n}),[first,second,
      n===0?'Put on the badge to try one evening from her shift book. You can hang it back up at any time. Your place is kept.':''
    ],[
      ['Pin on the badge',()=>{
        write({on:true,job:{n,turn:0,bag:[],load:0,cash:[],steps:[]}});
        B().sound('door',n);
        if(!has(area()))return go(room('market'),'counter');
        recast();startOfNight();
      },'pin'],bookRow,exit
    ],'Night '+(n+1)+' · '+FarmCallClock.display(start)+' · '+(year===28?'Luna behind the counter':'Luna at '+year),
      'porchlight',168);
  }
  function startOfNight(){
    const j=job();if(!j)return guide();
    panel('A knock at the back',picture('guest',{k:'rafi'}),[
      'The delivery is here.',j.n?'Rafi has his pencil behind his ear.':'“You can do it from my list,” Nita says, “or go back there and get him to show you.”'
    ],[
      ['Go to the stockroom',()=>go(room('dock'),'cases'),'dock'],['See the cases',()=>T().delivery(),'cases'],
      j.n>0&&['Restock with Rafi',()=>T().restock(),'restock'],bookRow,exit
    ],when(),'aisles',162);
  }
  function pause(){
    if(!job())return guide();
    write({on:false});if(has(area()))recast();
    panel('On the hook',picture('badge'),['The second pin on the back of the badge has a little bend in it. It holds.'],[
      ['Pick it up again',begin,'resume'],['The window',()=>T().windowOrder(),'window'],bookRow,exit
    ],when(),'aisles',160);
  }
  function counter(){
    const j=job();
    if(!j)return guide();
    if(j.load<3)return startOfNight();
    if(j.turn>=2)return endOfNight();
    return T().request();
  }
  function handoff(j){
    if(!T().ready(j))return counter();
    const q=D().guests[j];
    panel(D().title(q.k),picture('guest',{n:j,k:q.k,bag:q.want}),[
      q.out
    ],[
      ...q.choices.map(([label],i)=>[label,()=>give(j,i),'give'+i]),bookRow,exit
    ],when(),'aisles',160);
  }
  function give(index,i){
    if(!T().ready(index))return counter();
    const q=D().guests[index],s=read(),j=job();
    const answers=[...(s.answers||[])];answers[index]=i;
    write({...T().charge(),answers,job:{n:j.n,turn:j.turn+1,load:3,bag:[],cash:[],steps:[]}});
    B().sound('bag',index);recast();
    panel(D().title(q.k),picture('out',{n:index,k:q.k}),[
      q.choices[i][1],aside(index)
    ],[
      [j.turn?'The other end of the counter':'The door opens',counter,'next'],
      ['Keep the slip',()=>paper(index),'slip'],bookRow,exit
    ],when(),'porchlight',145);
  }
  function endOfNight(){
    const j=job();if(!j||j.turn<2)return counter();
    panel('The last few minutes',picture('back',{n:j.n}),[
      D().nights[j.n][5],
      j.bin?'The blue bin is back against the wall.':
        '“Do you want to run the bin down to the gate? The slope makes it go almost by itself.”'
    ],[
      !j.bin&&['Walk out back',()=>go(room('porch'),'bin'),'walk'],
      !j.bin&&['Take the bin',()=>B().start(),'bin','Try the slope with no clock'],
      [j.bin?'Sign the book':'Leave the bin to Nita and sign out',sign,'sign'],bookRow,exit
    ],when(),'porchlight',172);
  }
  function sign(){
    const j=job();if(!j||j.turn!==2)return counter();
    const n=j.n+1;
    write({n,on:false,job:null});recast();
    if(n===1)event('md-first','Halfway Grocery. Nita gave me the pink copy of the delivery slip.');
    if(n===7)event('md-wall','Susie put a minute’s work up on the wall.');
    if(n===12)return last();
    const q=D().parcels[n-1];
    panel('The pink copy',picture('slip',{j:2*n-1}),[
      n===1?'Nita writes the date with a little space in the middle. “I never quite know which day to put for these.”':
        D().nights[n-1][2]+'. Two little initials at the bottom.',
      q?'On the return shelf · '+q[4]+'.':''
    ],[
      ['Take the next shift',begin,'next',D().nights[n][2]],
      q&&['Look on the return shelf',()=>parcel(n-1),'favor',q[3]],
      ['Read the slips',receipts,'slips'],bookRow,exit
    ],n+' evenings in the book','porchlight',150);
  }
  function last(){
    const s=read();if(s.n!==12)return guide();
    if(!s.last){
      write({last:true});event('md-last','One hand on the door at Halfway Grocery. Someone had shown her how to do that a long time ago.');
    }
    panel('Where the tape starts',picture('last',{ear:s.answers[0]===0},128),D().last(s),[
      ['Wait until the bus comes',morning,'wait'],
      ['The first two slips',()=>paper(0),'first'],bookRow,exit
    ],'11:59 PM','till',126);
  }
  function morning(){
    const s=read(),mark=s.answers[20]===0;
    panel('The bit she plays',picture('light',{final:true},124),[
      'The bus comes round the corner. Luna sets the board down. Mavis gets on at the back.',
      '“I thought you were driving,” Luna says.',
      '“Oh, I haven’t driven one of these in years.”',
      mark?'Luna taps the two pencils together, once at either end of the counter.':'Luna taps her fingers up to the pencil mark in the counter and stops.',
      'In the little gap before the next bar she hears the back door of the bus shut.'
    ],[
      ['Play it with her',()=>B().reprise(),'tune',B().caption()],
      ['Turn the sign round',()=>go(room('crossing')),'door'],
      ['One more job in town',shelf,'parcel'],['The old slips',receipts,'slips'],exit
    ],'Midnight','till',135);
  }

  function aside(j){
    const s=read(),p=get('sideStreet',{}),v=get('quietForest',{});
    return ({
      0:v.arch?'There’s a little strip of tape on the hinge of her old X220.':'',
      1:s.answers[0]===0?'There’s a little ear on the end of every bag now.':'A small loop appears on the handle of her route book.',
      2:get('record')?'Under the title he marks eight places in the rhythm from his record cabinet.':'',
      3:get('stationRow',{}).breezy?.piece?'There’s already a recording of the bus in the booth.': '',
      4:p.shows?.length?'She asks if you remember who sat right by the gate that night.':'',
      6:v.loan?'Ruth has an extra paperback on top, wrapped in brown paper.':'',
      8:v.guest?'One drawing in the guest book has lost its corner to the icing.':'',
      11:s.path?'It’s the same wheel you hear halfway down the slope.':'',
      12:p.seed?'There’s a whole envelope labeled WATERING.':'',
      14:v.answers?.[0]?'Someone in the reading room still wants to know if the bell is ringing.':'',
      16:p.tune?'There are two familiar notes on the end of the take.':'',
      19:v.paws?'A line of orange hair is caught inside the sleeve.':'',
      21:s.done?.[7]!==undefined?'She’s put an extra little dot on the route map for the hospital stop.':'',
      22:v.guest?'Eli has used an old copy of the guest book as a backing board.':''
    })[j]||'';
  }
  function receipts(){
    const s=read(),n=s.answers?.length||0;if(!n)return guide();
    panel('The roll of receipts',picture('slip',{j:n-1}),[
      'One copy for the drawer. One to keep. A pencil has gone straight through both of them.'
    ],[
      ...D().nights.map((q,i)=>2*i<n&&[q[2],()=>paper(2*i),'night'+i,
        D().guests.slice(i*2,Math.min(n,i*2+2)).map(p=>D().title(p.k)).join(' · ')]),
      s.last&&['Where the tape starts',last,'last'],bookRow,exit
    ],'Turn a slip over to try the little job again.','aisles',155);
  }
  function paper(j){
    const s=read(),all=s.answers||[],q=D().guests[j];
    if(!q||all[j]===undefined)return receipts();
    const i=Math.floor(j/2),night=D().nights[i],chosen=q.choices[all[j]];
    panel(chosen[2],picture('slip',{j}),[
      q.in,q.ask,D().relay(s,j),q.out,chosen[1]
    ],[
      ['Try the work again',()=>T().work(j,true),'try','Your original slip stays in the drawer'],
      (j===0||j===19||j===22)&&['Open the envelope',()=>doctor(j),'orange'],
      [2,10,16,20].includes(j)&&['A sound from the counter',()=>B().reprise(),'tune',B().caption()],
      j+1<all.length&&['Next slip',()=>paper(j+1),'next',D().title(D().guests[j+1].k)],
      j>0&&['Previous slip',()=>paper(j-1),'previous',D().title(D().guests[j-1].k)],
      ['All the nights',receipts,'slips'],bookRow,exit
    ],night[2]+' · '+D().title(q.k),'porchlight',155);
  }
  function doctor(j,page=0){
    const late=j===22;
    const lines=late?[
      'The chair is empty. The two patches on it are different ages. One is the exact orange of the old cushion.',
      'Jing tilts the negative. There’s a reflection in the television. A girl with a camera is sitting cross-legged on the floor.',
      '“When she found out you could see her she wanted to do it again,” says Eli. “We were losing the light.”'
    ]:[
      'A little sequence of still pictures by Jing Lin. In the first one there’s a paper grocery bag and a very large cat.',
      'In the second one the bag has a tail. The cat is nowhere to be seen.',
      'In the third there’s just a cat. It takes a minute to see that he’s sitting on the bag.'
    ];
    panel(late?'The orange chair':'A film in three pictures',picture('cat',{page,late}),[lines[page]],[
      [page===2?'Run it back':'Turn it over',()=>doctor(j,(page+1)%3),'frame'],
      !late&&['Jing’s other film','blue-hour','film'],['The paper sleeve',()=>paper(j),'slip'],exit
    ],'林静 · '+(page+1)+' / 3',late?'till':'porchlight',146);
  }
  function directions(){
    panel('Two ways home',picture('light'),[
      'The short way goes through the hospital parking lot. The long way brings you out at the west end of Station Row.',
      'The people that work here disagree about which is which.'
    ],[
      ['The shop',room('market'),'market'],['The loading bay',room('porch'),'porch'],
      ['Community hospital','call-street','call'],['Station Row','row-square','station'],
      ['Pear Tree Court','jing-landing','court'],['Susie’s garden','neighbor-yard','yard'],
      ['Mark’s music room','neighbor-music','music'],['The last bus','last-bus','bus'],bookRow,exit
    ],'Open all night','porchlight',180);
  }
  function shelf(){
    const s=read(),n=Math.min(8,s.n||0);
    if(!n)return panel('The return shelf',picture('badge'),[
      '“It started with one bag that belonged to somebody,” Nita says. “Now I’ve got a whole shelf.”',
      'The first bag comes in at the end of the first shift.'
    ],[bookRow,exit]);
    const count=Object.keys(s.done||{}).length;
    panel('The return shelf',picture('tray'),[
      count===8?'Eight little things came back in place of what went out. Nita puts a hand on the shelf. “Funny. It’s the same weight.”':
        'Nita clips a note to each bag. “If you happen to be going that way.”',
      Number.isInteger(s.parcel)?'With you · '+D().parcels[s.parcel][4]+'.':''
    ],[
      R().invite(),...D().parcels.slice(0,n).map((q,i)=>[q[4],()=>parcel(i),'pack'+i,
        q[3]+(s.done?.[i]!==undefined?' · something came back':s.parcel===i?' · with you':'')]),
      count===8&&['Shake the shelf',()=>B().shelf(),'play',B().caption()],
      bookRow,exit
    ],'You can leave a shift in the middle of an order.','aisles',154);
  }
  function parcel(i){
    const s=read(),p=D().parcels[i],done=s.done?.[i];
    if(!p||!(s.n>i))return shelf();
    const held=Number.isInteger(s.parcel);
    panel(p[4],picture('parcel',{i,after:done!==undefined}),[
      p[5],done!==undefined?p[6+done][1]:'',done!==undefined?p[8]:'',
      held&&s.parcel!==i&&done===undefined?'Leave the other bag on the shelf to take this one.':''
    ],[
      done===undefined&&s.parcel!==i&&[held?'Trade bags':'Clip it to your bag',()=>{write({parcel:i});parcel(i);},'take'],
      done===undefined&&s.parcel===i&&['Carry it to '+p[3],()=>carry(i),'carry'],
      s.parcel===i&&['Put it back on the shelf',()=>{write({parcel:null});shelf();},'put'],
      done!==undefined&&['Look where it went',()=>carry(i),'visit'],R().invite(),
      ['All the bags',shelf,'shelf'],exit
    ],p[3],'aisles',135);
  }
  const dropId=i=>'halfway-'+i;
  function carry(i){go(D().parcels[i][0],dropId(i));}
  const destination=[
    ['The pear tree','quiet-forest'],['Listen in Radio Room B','row-signal'],['Susie’s picture show','susie'],
    ['The hospital','call-hall'],['Jing’s questions','reading-room'],['Mark’s records','record-shelf'],
    ['The Interval','row-cinema'],['The streetlight','call-street']
  ];
  function peg(i){
    const s=read(),p=D().parcels[i],done=s.done?.[i];
    const held=s.parcel===i,ready=s.n>i,late=i===0&&FarmYears.future();
    const openShop=['Go to Halfway Grocery',()=>go(room('market'),'shelf'),'store'];
    if(!ready)return panel('A green peg',picture('parcel',{i}),[
      'A clean paper bag, folded flat. On the inside of the fold there’s a drawing of a lit shop window.',
      'HALFWAY GROCERY · BY THE HOSPITAL · OPEN ALL NIGHT'
    ],[openShop,bookRow,exit],'','porchlight',172);
    const deposit=k=>{
      if(read().parcel!==i||read().done?.[i]!==undefined)return;
      write({parcel:null,done:{...s.done,[i]:k}});
      if(Object.keys(read().done).length===8)event('md-returns','The return shelf at the grocery filled up again.');
      B().sound('paper',i);peg(i);
    };
    const [label,url]=destination[i];
    panel(p[3],picture('parcel',{i,after:done!==undefined}),[
      done!==undefined?late?'Jing lines the paper up with an old set of curtains. There’s a small orange tail on the bottom of one of them.':p[6+done][1]:
        !held?'A little ticket from the return shelf. Nita has '+p[4].toLowerCase()+' for this spot.':
          late?'Jing is making a new paper theater to match the one she used to keep on the orange chair.':p[5],
      done!==undefined?'Back to the shop · '+p[8]:''
    ],[
      held&&[p[6][0],()=>deposit(0),'put0'],held&&[p[7][0],()=>deposit(1),'put1'],
      R().peg(i),done!==undefined&&['Hear it',()=>B().gift(i),'hear',B().caption()],
      done===undefined&&!held&&['Go and collect it',()=>go(room('market'),'shelf'),'collect'],
      [label,url,'visit'],openShop,exit
    ],'Halfway Grocery','porchlight',134);
  }

  function person(k,year=local().year){
    let who;
    if(['breezy','isha','avery'].includes(k))who=FarmRow.person(k,year);
    else if(k==='jing'){
      const p=FarmJing.person(),age=19+year;
      who={...p,age,appearance:{...p.appearance,hair:age>=34?20:8,hairColor:age>=47?'#51404d':'#251d31',visualAge:age}};
    }else{
      const [name,start,sex,preset,color]=D().cast[k],age=start+year-3;
      const look=typeof preset==='string'?AvatarMaker.namedPreset(preset,sex):AvatarMaker.preset(preset,sex,age>=60?4:3);
      who={name,age,sex,appearance:{...look,visualAge:age,shirtColor:color}};
    }
    // Recalled customers have no effects on the real day's participants.
    const {name,sex,age,appearance}=who;
    return {name,sex,age,appearance,id:'midnight:'+k,midnightPort:k};
  }
  const clerk=t=>t.minutes>=1080||t.minutes<390?'nita':'rafi';
  const visitor=j=>j&&j.load>=3&&j.turn<2?D().guests[2*j.n+j.turn].k:null;
  function locals(id,t){
    const j=job(),year=local(t).year;
    if(id===room('crossing')&&!j)return [person(D().windowOrders[Math.floor(t.minutes/180)][0],year)];
    if(id===room('dock')&&j&&j.load<3)return [person('rafi',year)];
    if(id!==room('market'))return [];
    const row=[person(j?'nita':clerk(t),year)],k=visitor(j);
    if(k){
      row.push(person(k,year));
      const companion=D().partner(2*j.n+j.turn);
      if(companion)row.push(person(companion,year));
    }
    return row;
  }
  function make(id,t){
    const k=id.slice(9),i=D().stops.indexOf(k);
    const [w,h,top]=[[516,286,117],[432,291,104],[354,271,104],[460,282,110]][i];
    const targets=[],blocks=[],seats=[];
    function portal(key,to,label,x,y,dir,ax,ay,b){
      const [u,v,w,h]=b;
      targets.push({kind:'portal',id:key,to,label,x,y,dir,arrival:{x:ax,y:ay},hitbox:{x:u,y:v,w,h}});
    }
    function item(id,label,x,y,width,height,depth=20){
      const left=x-width/2;
      targets.push({kind:'look',id,label,midnightPort:k,x,y,hitbox:{x:left,y:y-height-7,w:width,h:height+3}});
      if(depth)blocks.push({key:id,x:left,y:y-depth-8,w:width,h:depth});
    }
    function fixed(x,y,face='down'){seats.push({x,y,face,fixed:true});}
    if(k==='crossing'){
      portal('exit','call-street','Community hospital',22,191,'left',51,191,[2,140,43,58]);
      portal('station','row-square','Station Row',494,191,'right',465,191,[472,140,43,58]);
      portal('store',room('market'),'Halfway Grocery',251,150,'up',251,171,[209,66,86,80]);
      portal('porch',room('porch'),'Around the back',438,133,'up',438,155,[403,59,72,73]);
      blocks.push({key:'front',x:126,y:110,w:260,h:30});
      item('sign','The shift book',169,151,70,53,0);
      item('window','The side window',339,151,80,67,0);
      item('lamp','Streetlight',80,139,48,76,15);
      item('stop','Bus stop',97,247,96,58,14);
      item('seat','Sit for a minute',379,246,78,43,18);
      item('water','Lights in the water',242,256,98,39,0);
      fixed(389,163,'left');
    }else if(k==='market'){
      portal('exit',room('crossing'),'Out to the street',213,276,'down',213,253,[181,264,64,27]);
      portal('dock',room('dock'),'Stockroom',410,166,'right',383,166,[389,131,42,43]);
      portal('porch',room('porch'),'Loading bay',22,166,'left',49,166,[1,131,42,43]);
      item('counter','The till',215,139,76,76,29);
      item('shelf0','The two pots',70,135,100,91,30);
      item('shelf1','Bread and fruit',70,235,100,54,27);
      item('shelf2','The cooler',352,135,100,103,30);
      item('shelf3','Odds and ends',352,235,100,54,27);
      item('shelf','The return shelf',154,243,40,39,14);
      item('book','The shift book',269,243,40,39,14);
      fixed(153,131);fixed(267,156,'left');fixed(116,156,'right');
    }else if(k==='dock'){
      portal('exit',room('market'),'Shop floor',21,160,'left',49,160,[0,121,42,52]);
      portal('porch',room('porch'),'Loading bay',177,255,'down',177,228,[145,242,64,29]);
      item('cases','The delivery',174,136,108,96,30);
      item('invoice','The pink copy',65,126,70,69,19);
      item('stock','Cases on the shelves',293,127,86,83,27);
      item('hook','The badge',75,225,85,49,16);
      item('radio','A tiny radio',279,224,86,50,17);
      fixed(214,164,'left');
    }else{
      portal('exit',room('crossing'),'The front of the store',230,266,'down',230,239,[198,254,64,28]);
      portal('dock',room('dock'),'Stockroom',116,134,'up',116,157,[70,51,94,80]);
      portal('market',room('market'),'Shop floor',439,169,'right',411,169,[419,123,40,51]);
      item('bin','The bin run',302,141,88,78,24);
      item('gate','The easy slope',74,241,90,63,20);
      item('chair','The folding chair',385,238,58,49,17);
      item('sound','Listen to the wheels',290,232,78,50,18);
      item('lamp','Porch light',211,133,48,82,13);
      blocks.push({key:'wall',x:68,y:96,w:98,h:28});
    }
    const c=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const wall=local(t),j=job(),asLuna=j&&wall.year===28;
    const name=D().names[i];
    const map={name,w,h,targets,blocks,seats,spots:{},bounds:{x:10,y:top,w:w-20,h:h-top-7},
      spawn:targets[0].arrival,roomAt:()=>j?name+' · '+local(t).label:name};
    map.paint=A().room(c,k,map,wall);
    if(asLuna||j&&['mark','susie'].includes(FarmLife.role)){
      map.drawSelf=(d,p,a)=>{
        A().apron(FarmPlacesArt.kit(d.canvas),a,!!asLuna);
        return true;
      };
    }
    return map;
  }
  // A two-way crossing and eight tiny physical returns. Never place a
  // new pin over a door, a private note, or another game's interaction.
  const ext={
    'row-square':[24,163,'left',53,163],
    'call-street':[383,146,'right',356,146]
  };
  function prepare(area,map){
    if(!map?.targets||map.targets.some(t=>t.halfway))return;
    const p=ext[area];
    if(p){
      const [x,y,dir,u,v]=p;
      map.targets.push({kind:'portal',id:'halfway',halfway:true,to:room('crossing'),label:'Halfway Grocery',
        x,y,dir,arrival:{x:u,y:v},hitbox:{x:x-18,y:y-26,w:36,h:35}});
    }
    const i=D().parcels.findIndex(([id])=>id===area);
    if(i<0)return;
    const [,x,y]=D().parcels[i],key=dropId(i),s=read();
    const label=s.parcel===i?'Leave the parcel':s.done?.[i]!==undefined?'The little return':'A green peg · Halfway Grocery';
    map.targets.push({kind:'look',id:key,midnightPort:'outside',halfway:true,x,y,label,
      hitbox:{x:x-14,y:y-33,w:28,h:35}});
  }
  function paint({area,map,d,clock,sprites}){
    if(!ext[area]&&!D().parcels.some(p=>p[0]===area))return;
    const a=FarmPlacesArt.kit(d.canvas),n=quiet()?0:Math.floor(clock*7);
    for(const t of map.targets){
      if(!t.halfway)continue;
      if(t.kind==='portal')A().crossing(a,t.x,t.y,t.dir,n);
      else sprites.push({y:t.y-5,draw:()=>A().peg(a,t.x,t.y-5,Number(t.id.slice(8)),read(),n)});
    }
  }

  const desk=[
    '“When we started, the bank was at one end of the street and my mother’s house was at the other. She said she could overlook us from the upstairs window. She could.”',
    '“I’ve ordered a clock without a second hand. I want to see how long a minute is without help.”',
    '“Susie asked me what I do all night. Then she stood beside me for two hours. I think I preferred the question.”',
    '“The bus used to turn outside my bedroom. My son could say NEXT STOP before he could say very much else.”',
    '“I was going to get them a cake stand. They asked for a shelf. And I knew exactly what kind.”',
    '“I used to eat dinner in the stockroom. I had to take the price stickers off everything before I could enjoy it.”',
    '“I wanted to see the pictures. So I’ve had a folding chair set up. If a customer comes in we’ll go from the beginning.”',
    '“Jing’s students took the pencil away to measure it. It’s come back sharpened at both ends.”',
    '“I’ve been on a record once before. They recorded a concert in the park and I dropped a spoon.”',
    '“You see where the counter stops? That’s where I can sit down now. One of the children suggested it.”',
    '“Somebody brought me a postcard of this building. I’ve never seen the roof before.”',
    '“Do you remember the register that went ding when you shut it? I’ve still got the little bit of metal that made the ding.”'
  ];
  function meet(p){
    const j=job(),k=p.midnightPort;
    if(k===visitor(j))return counter();
    if(!j&&area()===room('crossing'))return T().windowOrder();
    if(k==='rafi'&&j)return T().delivery();
    const line=k==='nita'?desk[j?.n??Math.min(11,read().n||0)]:
      k==='rafi'?'“I get to run the place until six. First thing I do is get all my boxes in the wrong order. Breaks up the afternoon.”':
      k==='eli'?(j.n===4?'“I’ve come all the way down the hill in somebody else’s shoes. I have to go back anyway. Would you tell Jing I’ve found the onion?”':
        '“She’s got one of those pictures in her bag. I know she has, because she made me promise not to tell you what’s in her bag.”'):
      k==='jing'?'“The girl would like to know how long it’s a wedding cake. She’s put a piece aside for tomorrow.”':
      k==='susie'&&j.n===8?'“He knows perfectly well who that is. He was sitting on the other end of the stool.”':
      k==='mark'&&j.n===5?'“I have to get him to let me do that part. It won’t be any good if he fixes the wheel.”':
      k==='mark'?'“It sounds different going out. I think it’s the little chain.”':
        '“There’s room for one more photograph if I pull the string tight.”';
    panel(D().title(k),picture('guest',{k,n:j?.n*2}),[line],[
      j&&['How’s it going?',counter,'order'],!j&&['The self-service window',()=>T().windowOrder(),'window'],bookRow,exit
    ],when(),'aisles',155);
  }
  function bench(key){
    const t=local(),s=read(),c=FarmCallClock.state(FarmDay.time());
    const near=area()===room('crossing');
    const first=near?
      t.live&&c.away&&!FarmYears.future()?'There’s a light on in the hall across the road. The little wheels of a cart go by the window.':
        t.night?'The sign is reflected in a puddle. There’s room for the whole word except the Y.':
          'A grocery truck goes by. A moment later it comes back. The driver leans out to read the number on the building.':
      t.night?'There’s an enormous moth with its feet on the underside of the lampshade. When you move it moves.':
        'The chair faces the wall. Someone has set up a very small garden in the cracks at the foot of it.';
    const lines=[
      'Somewhere behind you Nita tears a strip off the paper roll. A paper bag opens with a single pop.',
      'The noise from the bus stop goes quiet when the bus comes. Through the open doors you can hear somebody practicing a word.',
      'A person carrying two cups of coffee reaches the door. Another person moves in from the side and opens it.',
      'A sparrow comes down to see if the puddle is still there. It is. The sparrow goes all the way in.',
      'There’s a small patch of pavement where no light reaches. You notice it when a pair of white shoes goes in and disappears.',
      'The grocery door gets about an inch from closing. A hand comes around from the other side.',
      'The lights on the top floor go out. The window above the loading bay gets a little brighter.',
      'A lady with a sack of bread rests it on the back of the bench for a while, making a pillow for somebody who isn’t there.'
    ];
    const scene=(s.sat||0)%lines.length;
    panel(key==='water'?'The other window':key==='chair'?'A folding chair':'A little while',
      picture('light',{night:t.night}),[first,lines[scene],
        s.last&&scene===2?'The first person holds the door until the second one is through.':''
      ],[
      key==='chair'&&s.film?.on&&['What’s on the wall',()=>R().watch(),'project'],
      ['Sit another minute',()=>{write({sat:(scene+1)%lines.length});bench(key);},'sit'],
      s.path&&['Listen to the sound from the alley',()=>B().listen(),'listen',B().caption()],bookRow,exit
    ],t.label+' · '+(near?'Outside the shop':'Around the back'),'porchlight',180);
  }
  function supplies(){
    const q=job();
    panel('Under the shelves',picture('all',{bag:[],bins:T().stock()}),[
      D().goods.map(([title],i)=>title+' '+T().stock()[i]).join(' · '),
      'At the back of each row the label on the box is turned around. “If you see that one, tell me.”'
    ],[q&&q.load<3&&['Check the delivery',()=>T().delivery(),'cases'],bookRow,exit],when());
  }
  function hook(){
    const j=job();
    panel('The red badge',picture('badge'),[
      'HALFWAY GROCERY. Below the lettering a little space where your name would go.',
      j?'The second pin keeps coming loose.':'There’s a clean shirt on the next hook.'
    ],[
      j&&['Put the badge back',pause,'pause'],j&&['Back to the order',counter,'counter'],
      !j&&(read().n||0)<12&&['Take a shift',begin,'start'],bookRow,exit
    ],when(),'aisles');
  }
  function use(t){
    const key=t.id;
    if(t.midnightPort==='outside')return peg(Number(key.slice(8)));
    if(/^shelf[0-3]$/.test(key))return T().shelf(Number(key.slice(-1)));
    switch(key){
      case 'sign':case 'book':return guide();
      case 'counter':return counter();
      case 'shelf':return shelf();
      case 'window':return T().windowOrder();
      case 'bin':case 'gate':return B().start();
      case 'radio':case 'sound':return B().radio();
      case 'seat':case 'water':case 'chair':case 'lamp':return bench(key);
      case 'cases':return job()&&job().load<3?T().delivery():supplies();
      case 'invoice':return receipts();
      case 'hook':return hook();
      case 'stock':return supplies();
      case 'stop':return directions();
    }
  }
  FarmLife.register({halfway:guide,'halfway-window':()=>T().windowOrder(),'halfway-bag':shelf,
    'halfway-alley':()=>B().start(),'halfway-book':receipts,'halfway-film':()=>R().desk()});
  window.FarmBowl?.register?.({key:'halfway',id:'halfway',icon:'book',name:'A folded slip',title:'Halfway Grocery',
    place:'The night counter',district:'court',read:s=>{
      if(!s.job&&!s.n&&!Number.isInteger(s.parcel))return null;
      return {what:s.job?D().nights[s.job.n][2]+'.':s.n===12?'The last page from the shop.':'A light in the shop window.',
        hint:hint(s),action:'Open the shift book',route:'halfway',finished:!!s.last&&!Number.isInteger(s.parcel)&&(!s.film?.order?.length||s.film.on||s.film.shadow!==undefined)};
    }});
  return {has,make,locals,use,meet,prepare,paint,summary,read,write,job,patch,local,when,person,go,recast,
    panel,picture,touch,guide,exit,counter,handoff,paper,shelf,endOfNight};
})();
