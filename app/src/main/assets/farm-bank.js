/* Threadneedle Street. The counters, rail siding and cash room use the
   same pocket and London account as the old green machines. Only a cart
   arriving at the lower platform can open the cash room. */
'use strict';
window.FarmBank=(()=>{
  const {show,text,fine,canvas}=FarmPage,ink='#211d36',navy='#273450',teal='#145457',
    jade='#318979',turquoise='#73c7ac',cream='#fff2c1',brass='#d58c41',gold='#ffd36b',
    walnut='#763b33',oak='#a35638',rose='#e94d42',wine='#8c2736',stone='#bf9071';
  const {noise}=FarmArt,done=['Step away',()=>closeModal(),'done'];
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const staff=[
    ['Pip','Accounts','“A deposit? Of course. Do you have a head for heights?”',
      '“Sir, I am a Brindlewick.” Pip straightens his tie. “You can’t go around guessing people’s titles by the shape of their ears.”'],
    ['Ada','Withdrawals','“For a withdrawal, take the little cart on your right. Mind the third bend. That’s where we lost the decimal point.”',
      '“I am a Brindlewick, and I have never been knighted.” She lowers her voice. “My sister has. Twice. It was a clerical error.”'],
    ['Ned','Enquiries','“Perfectly ordinary bank. Current accounts, standing orders, a mile and a half of narrow-gauge railway.”',
      '“Sir, I am a Brindlewick. And that’s a rather sweeping generalisation about people who work underground.”']
  ];
  function shield(a,x,y){
    a.f([[x-6,y],[x+7,y],[x+6,y+8],[x,y+13],[x-5,y+8]],ink);
    a.f([[x-5,y+1],[x+6,y+1],[x+5,y+7],[x,y+11],[x-4,y+7]],gold);
    a.f([[x-4,y+2],[x+5,y+2],[x+4,y+7],[x,y+10],[x-3,y+7]],wine);
    a.f([[x-4,y+2],[x+1,y+2],[x,y+9],[x-3,y+6]],rose);
    a.r(x-3,y+2,3,1,cream);
  }
  // Leaf ears, frock coats and three distinct hats. Anchor at the counter.
  function clerk(a,x,y,i,blink=false,cross=false){
    const {r,e,f,line,box}=a,[dark,skin,light,tie]=[
      ['#297565','#78c880','#c2ee95',rose],['#535091','#938fe0','#e3bcef',gold],
      ['#207181','#5ac5b0','#bffbd2','#f27549']][i];
    box(x-8,y-10,17,12,navy,ink,'#596389');
    f([[x-5,y-10],[x+6,y-10],[x,y-2]],cream);r(x-1,y-9,3,6,tie);
    for(const s of [-1,1]){
      const u=x+17*s;
      f([[x+5*s,y-21],[u,y-24],[x+13*s,y-15],[x+5*s,y-13]],ink);
      f([[x+6*s,y-20],[u-s,y-23],[x+12*s,y-16],[x+6*s,y-15]],skin);
      line(x+8*s,y-17,u-4*s,y-20,dark);
    }
    e(x,y-16,9,8,ink);e(x,y-16,8,7,dark);e(x,y-17,8,6,skin);e(x-2,y-19,5,3,light);
    for(const s of [-1,1]){
      const u=x+4*s;
      if(blink)r(u-2,y-16,5,1,ink);
      else{e(u,y-16,2,3,ink);r(u-1,y-18,2,2,cream);r(u,y-14,1,1,gold);}
      if(cross)line(u+2*s,y-21,u-2*s,y-18,ink,2);
      r(x+5*s-1,y-12,2,1,dark);
    }
    r(x-1,y-12,3,1,ink);if(!cross)r(x+2,y-13,1,1,ink);
    if(i===0){box(x-6,y-31,13,9,navy,ink,'#63708d');r(x-5,y-25,11,2,wine);}
    if(i===1){e(x,y-23,8,5,teal);e(x-5,y-26,3,3,gold);r(x-6,y-27,3,3,rose);}
    if(i===2){box(x-8,y-27,17,6,navy,ink,'#63708d');r(x-7,y-24,15,1,gold);r(x-1,y-26,3,2,gold);}
    r(x-10,y-23,21,2,ink);
  }
  function lamp(a,x,y){
    a.e(x,y-6,14,12,'#ffd16129');a.r(x-1,y-9,3,10,brass);
    a.e(x,y,5,1,walnut);a.e(x,y-1,4,1,gold);
    a.e(x,y-9,7,4,teal);a.e(x-1,y-10,5,3,jade);
    a.r(x-4,y-12,5,1,turquoise);a.r(x-7,y-8,15,3,gold);a.r(x-5,y-7,11,1,cream);
  }
  function counter(a,x,y,i,n){
    clerk(a,x,y,i,(n+i*.87)%3.7<.13);
    a.box(x-29,y-2,59,18,walnut,ink,brass);
    a.box(x-29,y-3,59,6,oak,ink,gold);
    a.box(x-26,y+4,53,10,teal,brass);a.text(x,y+6,staff[i][1].toUpperCase(),cream);
    a.r(x+7,y-4,11,4,cream);a.r(x+9,y-3,6,1,stone);
    for(const s of [-1,1])a.e(x+7*s,y-3,2,2,[turquoise,'#bbb4ff','#a4efd2'][i]);
    lamp(a,x-21,y-1);
  }
  function vehicle(a,x,y,sprite,roll){
    const {box,r,e,f}=a;
    box(x-17,y-20,34,10,walnut,ink,gold);
    if(sprite)a.d.drawImage(sprite,x-12,y-38);
    f([[x-19,y-18],[x+19,y-18],[x+13,y-4],[x-13,y-4]],ink);
    f([[x-17,y-17],[x+17,y-17],[x+12,y-6],[x-12,y-6]],teal);
    r(x-16,y-16,32,3,jade);r(x-19,y-19,38,2,gold);
    for(const dx of [-10,10]){
      r(x+dx-1,y-17,3,10,brass);r(x+dx,y-15,1,6,cream);
      e(x+dx,y-4,5,5,ink);e(x+dx,y-4,4,4,'#777789');e(x+dx,y-4,3,3,navy);
      r(x+dx-1,y-5,3,3,brass);r(x+dx+Math.cos(roll)*3,y-4+Math.sin(roll)*3,1,1,cream);
    }
    shield(a,x,y-17);
  }
  function hall(t){
    const w=278,h=206,floor=document.createElement('canvas');
    floor.width=w;floor.height=h;
    const a=FarmPlacesArt.kit(floor),{r,e,f,box,line,sign}=a;
    r(0,0,w,h,ink);box(4,3,w-8,h-7,oak,walnut,gold);
    for(let y=83;y<h-12;y+=10)for(let x=8;x<w-13;x+=10){
      const j=((x+y-91)/10)%2;
      r(x,y,10,10,j?'#dea979':'#bd865e');
      r(x,y,9,9,j?'#f3d2a1':'#d89f72');r(x+1,y,7,1,j?cream:'#eebf89');
    }
    r(8,6,w-16,78,teal);box(8,6,w-16,9,walnut,ink,brass);
    for(const x of [48,106,164]){
      e(x,42,24,23,stone);e(x,42,21,21,navy);e(x,42,19,19,t.night?'#5a6392':'#61a2b2');
      for(let i=-16;i<=16;i+=4)line(x,43,x+i,43-Math.round(Math.sqrt(350-i*i)),teal);
      box(x-21,42,43,22,t.night?navy:'#93cfc7',ink,brass);
      for(let i=-15;i<18;i+=6)r(x+i,43,1,21,teal);
      r(x-20,53,40,1,teal);
    }
    for(const x of [18,76,134,192,262]){
      box(x-6,14,13,77,stone,walnut,cream);r(x-5,16,3,70,cream);r(x,16,2,70,'#eed7a9');
      for(const y of [14,80])box(x-9,y,19,8,brass,walnut,gold);
      shield(a,x,29);
    }
    sign(106,14,'BANK OF ENGLAND',teal);
    e(106,40,12,12,ink);e(106,40,11,11,brass);e(106,40,9,9,cream);
    for(const [minutes,len] of [[t.minutes/60*5,5],[t.minutes,8]])
      line(106,40,106+Math.sin(minutes*Math.PI/30)*len,40-Math.cos(minutes*Math.PI/30)*len,ink);
    // The marble corridor ends in a narrow-gauge siding.
    e(227,56,26,27,brass);e(227,56,23,24,ink);r(204,56,47,30,ink);
    for(let y=49;y<=103;y+=6)r(219-(y-49)/3,y,16+2*(y-49)/3,3,walnut);
    for(const s of [-1,1])line(227+s*5,49,227+s*19,105,'#b5abb0',2);
    sign(227,22,'VAULTS',wine);vehicle(a,227,99,null,0);
    box(85,108,107,90,wine,walnut,gold);box(88,111,101,84,'#ab3941',brass);
    for(let y=116;y<192;y+=8)for(const x of [93,183])f([[x-2,y],[x,y-3],[x+2,y],[x,y+3]],gold);
    for(const x of [104,173])for(const y of [124,145,166]){
      f([[x-5,y],[x,y-8],[x+5,y],[x,y+8]],wine);
      f([[x-4,y],[x,y-6],[x+4,y],[x,y+6]],'#cd6244');
      r(x-1,y-1,3,3,gold);
    }
    for(let j=0;j<2;j++){
      const x=j?231:45;
      box(x-24,155,49,17,walnut,ink,brass);box(x-25,141,51,17,oak,walnut,gold);
      r(x-19,144,19,10,cream);r(x-9,144,1,10,stone);
      for(let k=0;k<3;k++)r(x-17,145+k*3,6,1,stone);
      lamp(a,x+16,151);shield(a,x,158);
    }
    sign(139,184,'THREADNEEDLE ST',teal);
    const spawn={x:139,y:159},targets=[{kind:'portal',id:'exit',to:'london-city',label:'Threadneedle Street',
      x:139,y:189,dir:'down',arrival:spawn,hitbox:{x:86,y:180,w:107,h:23}}];
    const stop=(id,label,x,y,b)=>targets.push({id,label,x,y,kind:'look',bank:true,londonWalk:true,
      hitbox:{x:b[0],y:b[1],w:b[2],h:b[3]}});
    staff.forEach(([name,job],i)=>stop('clerk-'+i,name+' · '+job,48+58*i,120,[20+58*i,54,57,59]));
    stop('cart','Mine cart · To the vaults',227,115,[202,21,52,85]);
    stop('coat','The red shield',45,180,[19,134,52,39]);
    stop('form','A stack of red forms',231,180,[205,134,52,39]);
    const still=reduced();
    return {name:'Bank of England',w,h,bounds:{x:12,y:108,w:254,h:88},
      blocks:[{key:'desks',x:16,y:92,w:178,h:21},...[45,231].map(x=>({key:'ledger',x:x-24,y:148,w:49,h:24}))],
      targets,seats:[],spots:{},spawn,
      paint(d,p,n){
        d.drawImage(floor,0,0);
        const a=FarmPlacesArt.kit(d.canvas);
        for(let i=0;i<3;i++)counter(a,48+i*58,97,i,still?1:n);
      }};
  }

  function hatch(a,x,y,n){
    const {r,e,line}=a;
    for(const [size,c] of [[30,ink],[28,brass],[26,gold],[25,'#758695'],[23,navy],[21,ink]])e(x,y,size,size,c);
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6;
      e(x+24*Math.cos(angle),y+24*Math.sin(angle),1,1,cream);
    }
    // The door rolls aside, uncovering little shelves of ingots.
    for(let j=0;j<3;j++){
      for(let i=-1;i<=1;i++){
        const u=x+i*9,v=y+j*10-11;
        r(u-4,v,8,5,brass);r(u-3,v-1,6,3,gold);r(u-3,v-1,5,1,cream);
      }
      r(x-14,y+j*10-6,29,2,oak);
    }
    const l=x+Math.round(n*39);
    e(l,y,21,21,ink);e(l,y,20,20,'#67778a');e(l,y,18,18,navy);
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3+n*Math.PI;
      line(l,y,l+Math.cos(angle)*16,y+Math.sin(angle)*16,brass,2);
    }
    e(l,y,10,10,gold);e(l,y,8,8,navy);shield(a,l,y-5);
  }
  // Track and bogies use the same elevation curve in both directions.
  const ease=u=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,u)));
  function grade(x,lake){
    if(lake)return 78+72*ease((x-139)/146)+84*ease((x-505)/158);
    const u=(x-139)/524;
    return 78+ease(u)*156+(u>0&&u<1?Math.sin(Math.PI*u)**2*Math.sin(Math.PI*4*u)*11:0);
  }
  function tracks(lake){
    const height=x=>Math.round(grade(x,lake));
    const sheet=document.createElement('canvas');sheet.width=804;sheet.height=290;
    const a=FarmPlacesArt.kit(sheet),{r,e,f,line,box,sign,w,h}=a;
    const accents=lake?['#233551','#275a73','#48a4af','#a4ffdf']:['#4a263d','#873441','#ee6644','#ffcf73'];
    r(0,0,w,h,'#100f24');
    for(let i=0;i<450;i++){
      const x=noise(i,13)%w,y=noise(5,i)%h;
      e(x,y,5+i%13,3+i%11,i%3?ink:accents[0]);
    }
    for(let x=0;x<w;x+=8){
      const y=height(x)-40-noise(x,66)%27;
      f([[x-5,0],[x+9,0],[x+6,y-10],[x+2,y],[x-2,y-12]],'#100f24');
      line(x+2,y-1,x+6,y-10,accents[1]);
    }
    for(let x=119;x<687;x+=23){
      const y=height(x)-8-noise(2,x)%42;
      for(let i=0;i<3;i++){
        const u=x+6*i,top=y-5-noise(x,i)%17;
        f([[u-5,y],[u,top],[u+3,top+3],[u+3,y]],accents[1]);
        f([[u,top],[u+2,top+2],[u+1,y-1]],accents[2]);
        r(u,top,2,2,accents[3]);
      }
    }
    if(lake){
      for(const x of [323,330,331,339,455,458]){
        r(x,85,3,80,'#33758e');r(x,88,1,76,'#8ddbca');
        for(let j=0;j<4;j++)r(x,88+noise(x,j)%60,3,4,accents[1]);
      }
      r(267,161,265,129,'#144158');
      for(const x of [332,456])e(x,163,19,2,'#59aac0');
      for(let i=0;i<230;i++){
        const x=noise(i,23)%253+267,y=noise(i,42)%56+161;
        r(x,y,2+i%12,1,i%3?accents[1]:accents[2]);
      }
      for(let i=0;i<77;i++){
        const x=noise(i,64)%318+201,y=height(x)-noise(i,46)%44-6;
        e(x,y,4,4,'#8adfb51c');r(x,y,1,2,accents[3]);
        if(x>267)r(x,161+noise(i,41)%13,3,1,'#8adfb589');
      }
    }
    for(let x=8;x<w;x+=36){
      const y=height(x),v=height(x+36);
      r(x,y+1,5,h-y,walnut);r(x+1,y+1,2,h-y,oak);
      line(x,y+9,x+36,v+41,walnut,3);line(x,y+41,x+36,v+9,oak,2);
      if(x%108!==44)continue;
      r(x,y-65,5,73,walnut);r(x+1,y-65,2,73,oak);
      box(x-10,y-60,27,5,oak,ink,brass);r(x+13,y-55,1,6,brass);
      e(x+13,y-46,17,17,'#ffc4621f');box(x+10,y-49,7,8,gold,walnut);
      r(x+12,y-47,3,4,cream);
    }
    for(const x of [91,724]){
      const y=height(x);
      for(let i=0;i<9;i++)for(let j=0;j<10;j++)box(x-87+i*18+j%2*9,y-72+j*9,19,10,'#75555b',ink,'#956760');
      for(const s of [-1,1])box(x+48*s-3,y-70,7,74,walnut,ink,brass);
      sign(x,y-63,x===91?'BANK':'VAULT 17',teal);
      if(x>700)hatch(a,x+24,y-29,0);
      else{counter(a,x-29,y-18,2,1);shield(a,x+30,y-56);}
    }
    for(let x=0;x<w;x++){
      const y=height(x);
      r(x,y,1,7,ink);r(x,y+1,1,2,'#adb9c2');r(x,y+4,1,2,'#574657');
      if(x%8===0){r(x,y+4,4,6,walnut);r(x,y+3,4,3,brass);r(x+1,y+3,2,1,cream);}
    }
    sign(400,height(400)-43,lake?'GLOWWORM LAKE':'GARNET SEAM',lake?teal:wine);
    return sheet;
  }
  function passenger(direction){
    const p=FarmLondonMap.outfit(FarmLife.profile);
    return FarmSprites.create(appearanceFor(p),Number(p.avatar)||0,currentAge(p)).frame(direction);
  }
  const aboard=root=>modal.open&&root.isConnected&&FarmGame.inspect().area==='london-bank';
  function ride(lake,up=false){
    const still=reduced(),sheet=tracks(lake),sprite=passenger(up?'left':'right');
    let speed=1,progress=0,last;
    const root=show(up?'Up to the banking hall':'Down to the vaults',
      canvas(192,100,'Riding a mine cart through '+(lake?'a cavern full of glowworms':'a seam of red garnets'))+
      '<p role="status"></p>',[
        !still&&['Pull the brake',()=>{
          speed=speed===1?.35:1;
          root.querySelector('[data-choice=brake]').textContent=speed===1?'Pull the brake':'Release brake';
        },'brake'],
        ['Ring the bell',()=>FarmScore.chime(),'bell']
      ],'rail');
    const a=FarmPlacesArt.kit(root.querySelector('canvas')),{d,r,e}=a,status=root.querySelector('p');
    FarmScore.chime();
    function frame(now){
      if(!root.isConnected||!modal.open)return;
      progress=Math.min(1,progress+(now-(last??now))*speed/(still?850:up?2900:lake?5400:4000));last=now;
      const travel=up?1-progress:progress;
      const x=127+Math.round(565*ease(still?Math.round(travel*2)/2:travel)),y=Math.round(grade(x,lake));
      const left=Math.min(sheet.width-a.w,Math.max(0,x-(up?121:71))),top=y-69;
      d.drawImage(sheet,-left,-top);
      const u=x-left,b=up?-1:1;
      e(u+20*b,52,23,17,'#ffe69b27');
      a.f([[u+17*b,49],[u+76*b,39],[u+76*b,74],[u+17*b,55]],'#ffed912c');
      // A rigid car, tilted through the two axle contact points.
      d.save();d.translate(u,69);d.rotate(Math.atan2(grade(x+10,lake)-grade(x-10,lake),20));
      vehicle(a,0,0,sprite,x/5);a.box(18*b-2,-20,5,6,gold,ink,cream);d.restore();
      a.box(3,3,58,12,ink,brass);a.text(32,7,Math.round((y-78)*2)+' FT DOWN',gold);
      r(4,94,184,4,ink);r(5,95,Math.round(progress*182),2,teal);r(4+Math.round(progress*182),94,3,4,gold);
      const caption=progress<.23?(up?'The winch takes the strain.':'The floor falls away.') :
        progress>.8?(up?'Daylight through the grille.':'Vault 17. Mind the step.'):
        lake?'Green lights ripple across the lake.':'Red crystals flash past the headlamp.';
      if(status.textContent!==caption)status.textContent=caption;
      if(progress<1)return requestAnimationFrame(frame);
      if(!aboard(root))return closeModal();
      if(up){closeModal();FarmGame.note('Banking hall · All change.',3);}
      else vault(lake);
    }
    requestAnimationFrame(frame);
  }

  const pocket=()=>state.farm?.coins??1000,account=()=>FarmLife.get('londonAccount',0);
  const valid=n=>Number.isSafeInteger(n)&&n>=0;
  const balances=()=>valid(pocket())&&valid(account())?
    'Pocket £'+pocket()+'   ·   Vault £'+account():'The ledger is damaged. Load an earlier game.';
  function machine(){
    show('Bank Machine™',text(balances())+fine('Game money only. For cash in or out, take the mine cart at the Bank of England. The nearest Tube stop is Bank.'),[
      ['Show me the way',()=>FarmLondon.guide('bank'),'guide'],done]);
  }
  function vault(lake){
    const sizes=[10,50,100,1];
    let index=0;
    const root=show('Vault 17 · The deep line',canvas(192,78,'An iron vault opens on three shelves of gold')+
      '<p data-balance></p><small class="life-note" role="status">Game money only.</small>',[
        ['Deposit',()=>move(sizes[index]),'deposit'],
        ['Withdraw',()=>move(-sizes[index]),'withdraw'],
        ['Change amount',()=>{index=(index+1)%sizes.length;refresh();},'amount'],
        ['Ride back up',()=>ride(lake,true),'return']
      ],'vault');
    const receipt=root.querySelector('[role=status]');
    const amount=key=>root.querySelector('[data-choice='+key+']');
    function refresh(){
      const n=sizes[index];
      root.querySelector('[data-balance]').textContent=balances();
      amount('deposit').textContent='Deposit £'+n;
      amount('withdraw').textContent='Withdraw £'+n;
      amount('amount').textContent='Change amount to £'+sizes[(index+1)%sizes.length];
      const damaged=!valid(pocket())||!valid(account());
      amount('deposit').disabled=damaged||!valid(pocket()-n)||!valid(account()+n);
      amount('withdraw').disabled=damaged||!valid(account()-n)||pocket()+n>1000000;
    }
    function move(n){
      if(!aboard(root))return;
      const cash=pocket(),was=account();
      if(!valid(cash)||!valid(was)||!valid(cash-n)||!valid(was+n)||cash-n>1000000)return refresh();
      // Cash lives with household supplies, the account with the current
      // player. Neither should move alone if a device rejects either write.
      if(!FarmLife.merge({londonAccount:was+n}))return;
      if(!FarmOutings.persist(f=>{f.coins=cash-n;})){
        FarmLife.merge({londonAccount:was});refresh();return;
      }
      receipt.textContent=(n>0?'Deposited':'Withdrew')+' £'+Math.abs(n)+' · Saved to your game.';
      FarmScore.chime();refresh();
    }
    refresh();
    const a=FarmPlacesArt.kit(root.querySelector('canvas')),{r,box,e,sign}=a;
    let start;
    function open(now){
      if(!root.isConnected||!modal.open)return;
      start??=now;
      const n=reduced()?1:Math.min(1,(now-start)/900);
      r(0,0,a.w,a.h,ink);
      for(let i=0;i<4;i++)for(let j=0;j<5;j++){
        const x=3+i*48,y=3+j*13;
        box(x,y,44,12,navy,ink,'#566681');r(x+18,y+4,9,3,brass);r(x+21,y+5,3,1,ink);
      }
      for(const x of [12,122,181]){r(x,0,1,11,brass);e(x,12,9,10,'#ffde7333');e(x,12,3,4,gold);}
      r(0,66,192,12,walnut);r(0,66,192,2,brass);
      hatch(a,83,35,n);vehicle(a,26,68,null,0);
      sign(164,50,'XVII',teal);
      if(n<1)requestAnimationFrame(open);
    }
    requestAnimationFrame(open);
  }
  function platform(){
    const root=show('The customer railway',canvas(192,74,'Your cart waits at the bank platform')+
      text('“Both lines go to Vault 17. The direct line is quicker. The other one has glowworms.”'),[
        ['Board · Garnet express',()=>ride(false),'express'],
        ['Board · Glowworm Lake',()=>ride(true),'lake'],done
      ],'rail');
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.d.drawImage(tracks(false),0,-12);
    vehicle(a,127,66,passenger('right'),0);
  }
  function talk(i,offended=false){
    const [name,job,greeting,reply]=staff[i];
    const root=show(name+' · '+job,canvas(144,46,name+' at the counter')+text(offended?reply:greeting),
      offended?[['My apologies, '+name+'.',()=>talk(i),'sorry'],['About that cart…',platform,'board'],done]:
      [['Take the mine cart',platform,'board'],['Excuse me, Sir Goblin…',()=>talk(i,true),'sir'],
        ['Your Goblinness…',()=>talk(i,true),'your'],done],'counter');
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.r(0,0,144,46,teal);
    for(let j=0;j<4;j++){
      const x=j<2?j*16+4:j*16+85;
      a.box(x,3,8,43,oak,walnut,brass);shield(a,x+4,6);
    }
    a.box(34,2,76,47,navy,brass,gold);
    a.r(0,36,144,10,walnut);a.r(0,35,144,2,gold);
    clerk(a,72,36,i,false,offended);
    lamp(a,45,35);a.r(87,33,15,5,cream);a.r(88,34,10,1,stone);
    if(offended){a.text(92,5,'?',gold,2);a.r(57,40,29,1,rose);}
  }
  function use(o){
    if(o.id==='cart')return platform();
    if(o.id==='coat')return FarmPage.scene('The coat of arms',
      'A red shield hangs above an empty hook. The label reads “COAT OF ARMS”. In pencil underneath, “Would whoever took the coat please return it. It has my arms in it.”',[done]);
    if(o.id==='form')return FarmPage.scene('Loss prevention',
      '“If you have lost a red shield, please complete the form stamped with a red shield.”\n\nThe ink pad is dry. Someone has pressed a small, very red shield into the paper by hand.',[
        ['Turn the form over',()=>FarmPage.scene('Form 17B','“Have you tried looking on the back of this form?”\n\nThere it is.',[done]),'turn'],done]);
    if(o.id.startsWith('clerk-'))talk(Number(o.id.slice(-1)));
  }
  return {hall,machine,use};
})();
