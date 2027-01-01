/* The same loose cartridge is on sale in both GameStops. Its save and
   return address belong to the player who picked it up. */
'use strict';
window.FarmCartridge=(()=>{
  const cost=21,cash=()=>state.farm?.coins??1000;
  const owned=()=>FarmLife.get('onTimeCartridge')===true||FarmOnTimeTrip.active();
  const play=()=>owned()&&FarmOnTimeTrip.play();
  function buy(){
    if(owned())return shop();
    if(FarmLife.visiting)return toast('Come back on your own game to spend family money.');
    if(cash()<cost)return toast('You need $'+(cost-cash())+' more.');
    // Follow the workbench's shared purse + personal item transaction.
    const before=state.farm;
    if(!FarmOutings.persist(f=>{f.coins=(f.coins??1000)-cost;}))return;
    if(!FarmLife.merge({onTimeCartridge:true})){
      if(before)state.farm=before;else delete state.farm;
      save();return;
    }
    shop();
  }
  function shop(){
    const got=owned();
    const shelf='<div class="ot-store"><button type="button" class="ot-flip" aria-label="Turn the cartridge over" aria-pressed="false">'+
      '<canvas width="210" height="144" role="img" aria-label="On Time. Jarrod raises his sword in front of a golden clock above a snowy street."></canvas>'+
      '<span>Turn it over</span></button><div class="ot-tag">'+
      '<b>'+(got?'On your phone':'1 player · 16-bit')+'</b><span>Wallet &nbsp;$'+cash()+'</span></div></div>';
    const root=FarmPage.show('On Time',shelf,[
      got?['Play On Time',play,'on-time-play']:['Buy for $'+cost,buy,'on-time-buy','Adds On Time to your phone'],
      [got?'Keep browsing':'Put it back',closeModal,'leave']
    ],'cartridge');
    const flip=root.querySelector('.ot-flip'),canvas=flip.querySelector('canvas');
    const face=canvas.getAttribute('aria-label');
    paint(canvas,false);
    flip.onclick=()=>{
      const back=flip.getAttribute('aria-pressed')==='false';
      paint(canvas,back);
      flip.setAttribute('aria-pressed',String(back));
      flip.setAttribute('aria-label',back?'Show the front':'Turn the cartridge over');
      flip.querySelector('span').textContent=back?'Show the front':'Turn it over';
      canvas.setAttribute('aria-label',back?'N days ago. Isla Vista, December 10, 2016, 11:33 PM.':face);
    };
    return root;
  }
  const ink='#191533',night='#252044',milk='#fffbda',gold='#ffca58',rust='#b55027',wine='#72244b';
  function paint(canvas,back){
    const a=FarmPlacesArt.kit(canvas),{d,r,f,e,text,box,line}=a;
    const dark='#48485e',mid='#9899aa',stone='#bcbeca',light='#e7e6ed';
    d.clearRect(0,0,210,144);
    // Stepped shell, recessed label well, finger ribs, security screws.
    for(const [j,c] of [[0,ink],[2,dark],[4,light],[6,stone]]){
      r(5+j,9+j,200-j*2,131-j*2,c);r(9+j,5+j,192-j*2,135-j*2,c);
    }
    r(7,11,2,125,mid);r(200,12,3,125,'#747586');r(10,133,190,4,mid);
    for(const x of [10,182]){
      box(x,16,18,91,mid,dark,light);
      for(let y=18;y<105;y+=8){
        r(x,y,18,5,stone);r(x,y,18,1,light);r(x,y+6,18,1,'#727588');
      }
      for(const [s,c] of [[6,light],[5,dark],[3,'#77778b'],[2,mid]])e(x+9,119,s,s,c);
      line(x+8,120,x+10,118,dark);
    }
    box(30,7,150,102,mid,light,dark);r(31,10,2,98,'#66677d');
    box(33,8,144,98,night,dark,ink);
    box(38,114,134,13,mid,light,dark);r(39,116,131,9,'#79798b');
    r(41,119,127,6,'#555568');r(43,120,123,4,'#35354d');
    f([[96,128],[114,128],[105,135]],light);f([[96,127],[114,127],[105,134]],dark);
    if(back){
      box(37,13,136,87,'#2a3046',ink,'#62677b');
      text(105,19,'N DAYS AGO',gold,2);
      // The postmark on the first outgoing envelope, in local time.
      box(81,37,48,27,milk,ink,'#fffefa');
      f([[82,38],[128,38],[105,56]],'#d6ae84');
      f([[82,38],[128,38],[105,53]],'#ffedb2');
      for(const x of [85,125])line(x,61,105,48,'#b79f82');
      e(105,52,4,4,'#bc3145');r(103,50,4,1,'#ff9f78');
      text(105,70,'ISLA VISTA',milk);text(105,79,'DEC 10 2016  -  11.33 PM',gold);
      for(let i=0;i<84;i++)if(FarmArt.noise(i,12)%3)r(63+i,89,1,6,stone);
      return;
    }
    d.save();d.beginPath();d.rect(35,10,140,86);d.clip();label(a);d.restore();
    r(35,96,140,1,gold);text(57,99,'OT-121016','#afdeed');text(150,99,'1 PLAYER',milk);
  }
  // One little print run. All the coordinates here are label pixels.
  function label(a){
    const {r,e,f,line}=a,ice='#a3f4ff',teal='#2fbcc5',snow='#f3fff5';
    for(const [i,c] of ['#12112e','#1d1948','#2b2c6d','#375291','#4787ad','#69bfbd','#ffd785'].entries())r(35,10+i*9,140,10,c);
    const sparkle=(x,y,col)=>{r(x-2,y,5,1,col);r(x,y-2,1,5,col);r(x,y,1,1,snow);};
    f([[35,60],[104,12],[83,34],[155,10],[87,56]],'#24618f');
    f([[35,63],[98,23],[81,39],[126,17],[68,55]],'#258d9e');
    for(let i=0;i<104;i++)r(35+FarmArt.noise(i,9)%140,11+FarmArt.noise(i,5)%56,1,1,i%3?ice:milk);
    // 11:33 in Isla Vista. Gold minute ring with broken sections.
    const cx=139,cy=47;
    for(const [s,c] of [[34,'#ffd35230'],[32,rust],[31,gold],[30,milk],[29,'#3d2452'],[25,rust],[24,gold],[23,night],[22,'#1b3b63'],[20,'#246995']])e(cx,cy,s,s,c);
    function radial(i,start,end,c,w=1){
      const t=i*Math.PI/30,x=Math.sin(t),y=-Math.cos(t);
      line(cx+start*x,cy+start*y,cx+end*x,cy+end*y,c,w);
    }
    for(let i=0;i<60;i++)radial(i,i%5?27:24,28,i%5?gold:milk,i%5?1:2);
    for(let i=0;i<12;i++)radial(i*5,18,20,gold);
    for(const [i,len] of [[57.75,15],[33,22]]){
      radial(i,-4,len,ink,3);radial(i,-4,len,gold,2);radial(i,-4,len,milk);
    }
    e(cx,cy,3,3,rust);e(cx,cy,2,2,gold);
    sparkle(157,22,milk);sparkle(137,16,snow);
    for(let i=0;i<11;i++){
      const x=37+i*15,h=51+FarmArt.noise(i,0)%21;
      f([[x-18,83],[x,h],[x+21,83]],'#365382');
      f([[x-9,h+14],[x,h],[x+10,h+13],[x+1,h+8],[x-3,h+12],[x-5,h+10]],ice);
    }
    e(99,94,100,19,'#c9ecff');e(74,98,57,13,'#799ecd');
    // The light left on at Jarrod's.
    for(const [x,y] of [[40,56],[65,61],[159,57],[170,46]]){
      for(let j=0;j<3;j++){
        f([[x-5-j*2,y+12+j*7],[x,y+j*6],[x+6+j*2,y+12+j*7]],'#163453');
        f([[x-4,y+9+j*6],[x,y+j*6],[x+3,y+6+j*6],[x,y+4+j*6]],ice);
      }
    }
    r(42,68,25,13,night);r(56,62,3,8,wine);
    f([[38,70],[50,60],[57,65],[63,65],[70,71]],wine);
    line(38,70,50,60,snow,2);line(50,60,61,70,snow,2);line(57,65,64,65,snow,2);
    for(const x of [45,49,60,63]){r(x,73,2,4,gold);r(x,73,2,1,milk);}
    r(54,73,4,8,rust);r(55,74,2,7,gold);r(42,81,24,2,snow);
    for(let j=0;j<4;j++)r(55-j*4,83+j*3,5,2,'#729bc1');
    // The traveling party. Jason with a satchel and a wind-up brass robot.
    e(81,91,15,2,'#516999');e(154,91,15,2,'#516999');
    r(71,76,4,14,ink);r(80,76,4,14,ink);r(69,88,6,3,night);r(80,88,6,3,night);
    f([[70,68],[83,69],[90,82],[65,82]],ink);f([[71,69],[81,69],[87,80],[68,80]],'#225bbc');
    r(74,70,3,10,teal);r(70,68,12,3,ice);r(69,75,7,6,rust);line(70,76,81,69,gold);
    e(77,61,8,8,ink);r(72,59,11,8,'#ffb16b');r(74,61,9,5,'#ffe3a3');
    r(73,61,2,3,ink);r(79,61,2,3,ink);r(74,66,6,2,wine);r(71,58,12,2,'#623143');
    r(152,70,4,11,night);e(154,69,2,2,rust);r(153,68,2,2,gold);
    r(147,75,14,11,ink);r(149,76,11,8,gold);r(148,77,11,5,night);
    r(150,78,2,3,ice);r(155,78,2,3,ice);r(151,84,8,5,rust);r(151,85,7,2,gold);
    for(const x of [146,159]){r(x,83,4,5,rust);r(x,83,4,2,gold);r(x+(x===146?3:-2),89,4,2,ink);}
    // Billowing scarf, coat, raised steel and a shock of copper hair.
    f([[111,63],[121,56],[139,62],[149,58],[162,61],[144,64],[139,70],[116,69]],wine);
    f([[117,60],[123,57],[139,62],[152,58],[143,64],[134,65]],'#ff713b');
    f([[116,62],[131,69],[142,82],[153,86],[130,94],[113,88],[97,98],[86,95],[100,74]],ink);
    f([[117,63],[131,74],[139,84],[146,86],[124,87],[113,80],[100,92],[96,91]],'#452450');
    f([[106,64],[119,60],[129,81],[111,87],[97,78]],'#137e8c');
    f([[106,63],[109,63],[109,78],[101,77]],ice);line(116,66,122,78,teal,3);
    line(100,79,127,74,ink,4);line(100,79,127,74,rust,2);r(110,76,6,5,gold);r(112,77,3,3,rust);
    f([[98,80],[113,82],[106,99],[88,99]],ink);f([[98,83],[107,84],[99,95],[92,95]],'#28476a');
    f([[114,81],[124,79],[139,97],[117,98]],ink);line(124,84,132,94,'#354065',4);
    f([[120,67],[130,61],[139,75],[130,79],[123,74]],ink);r(123,67,9,6,teal);r(121,66,9,2,ice);
    f([[92,72],[101,64],[108,66],[102,77],[87,80]],ink);
    f([[76,31],[83,36],[102,68],[98,72],[76,39]],ink);
    f([[77,33],[83,38],[101,67],[98,70],[78,40]],snow);line(78,39,98,69,'#68bbda',2);
    line(91,72,104,63,ink,4);line(91,72,104,63,gold,2);
    r(97,70,7,6,wine);r(98,70,5,4,'#ffab5d');r(96,72,5,1,gold);
    e(111,51,13,13,ink);e(111,53,11,10,'#e5804e');r(101,52,16,7,'#ffc184');r(104,58,11,4,'#ffdda0');
    r(101,52,5,2,ink);r(104,53,2,4,ink);r(110,52,5,2,ink);r(110,53,2,4,ink);
    r(107,59,4,1,wine);
    f([[98,55],[97,47],[92,44],[101,43],[97,38],[106,39],[111,30],[114,38],[128,32],[122,41],[136,40],[124,48],[131,51],[119,59],[116,50],[109,46],[107,52],[104,48]],ink);
    f([[98,52],[99,47],[96,45],[106,44],[100,40],[108,41],[111,34],[114,40],[125,35],[120,42],[132,41],[121,48],[127,51],[120,55],[117,49],[109,44],[106,49],[104,46]],'#cc313b');
    f([[99,49],[102,45],[110,42],[111,37],[113,42],[122,38],[118,44],[127,43],[119,48],[111,44],[106,46]],'#ff7834');
    r(103,44,6,1,'#ffd565');r(115,42,5,1,'#ffb437');
    line(102,62,115,65,wine,4);line(104,62,119,63,'#ff593a',3);
    sparkle(83,43,milk);sparkle(42,53,snow);sparkle(167,38,gold);
    type(a);
  }
  function type({r,line}){
    // Sloped slab capitals with hand-set serifs, pressed in gold foil.
    const masks=['0eee0/e333e/e303e/e303e/e303e/e333e/0eee0','e003e/ee03e/efe3e/e3e3e/e33fe/e33ee/e303e',
      'eeeee/e0e0e/00e00/00e00/00e00/00e00/0eee0','eee/0e0/0e0/0e0/0e0/0e0/eee',
      'e000e/ee0ee/efefe/e3e3e/e303e/e303e/e303e','eeeee/e300e/e3000/eeee0/e3000/e300e/eeeee'];
    const points=[];
    let x=40;
    masks.forEach((m,i)=>{
      const rows=m.split('/');
      rows.forEach((row,y)=>[...row].forEach((b,j)=>{
        if(b==='e'||b==='f')points.push([x+j*2+Math.floor((6-y)/2),17+y*2,y]);
      }));
      x+=rows[0].length*2+(i===1?6:2);
    });
    for(const [x,y] of points)r(x-1,y,5,5,ink);
    for(const [x,y] of points)r(x-1,y-1,4,4,wine);
    for(const [x,y,t] of points)r(x,y,2,2,[milk,milk,'#ffe981',gold,'#ef842c',gold,milk][t]);
    line(41,34,76,34,gold);line(88,34,100,34,gold);
    r(44,36,18,1,rust);
  }
  return {owned,play,shop};
})();
