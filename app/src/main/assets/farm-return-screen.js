/* Two silent shorts for the January flight. A tray belongs to a passenger,
   even when they get up or swap seats. Nothing here advances the world clock. */
'use strict';
window.FarmReturnScreen=(()=>{
  const trays=new Map(),menu=['Pretzels','Cookies','Apple juice','Water'];
  const key=id=>id+'/'+FarmLife.profile.id+'/'+FarmLife.role;
  function serve(id,name){
    if(menu.includes(name))trays.set(key(id),{name,left:3});
  }
  const ink='#192337',cream='#fff3cb',gold='#ffcb67',teal='#8be5cf',red='#de574a';
  function star({r},x,y,n){
    r(x-n,y,2*n+1,1,gold);r(x,y-n,1,2*n+1,gold);r(x-1,y-1,3,3,cream);
  }

  // A hermit crab finds a house. The next wave gives it a ride home.
  function shell(a,t){
    const {r,f,e,box,line,fade}=a;
    fade(0,40,['#977ba1','#da8391','#f19784','#ffb17f','#ffd58c']);
    e(118,34,13,13,'#ffebaa');e(118,34,10,10,cream);
    for(let i=0;i<7;i++)r((i*53+t/4)%190-24,9+i*4,14+i%3*7,2,'#ffce98');
    r(0,40,160,50,'#368095');r(0,46,160,10,'#49a9ad');r(0,53,160,13,'#73cfc4');
    for(let i=0;i<43;i++){
      const x=(43*i+4*Math.sin(t/7+i))%160,y=41+i%16;
      r(x,y,3+i%9,1,Math.abs(x-113)<11?gold:'#9fe0cf');
    }
    f([[0,31],[13,32],[31,36],[48,43],[0,43]],'#49596a');
    f([[10,35],[14,14],[20,14],[24,37]],cream);
    r(12,24,10,5,red);box(12,12,10,6,gold,ink);r(10,17,14,2,ink);
    f([[10,12],[17,7],[24,12]],ink);
    for(let i=0;i<2;i++){
      const x=45+t*.56+i*14,y=26+Math.sin(t/6+i)*2-i*5,v=Math.sin(t/2+i)*2;
      line(x-3,y-v,x,y,ink);line(x,y,x+3,y-v,ink);
    }
    r(0,57,160,33,'#f8ce8b');
    for(let i=0;i<36;i++)r((i*41)%160,61+i*7%29,2,1,i%2?cream:'#de9c70');
    const ride=Math.max(0,t-104);
    const x=Math.min(101,12+t*1.6)-ride*1.35,y=73-Math.max(0,t-119)*.91;
    const lift=Math.max(0,1-Math.abs(t-63)/6)*11;
    e(x,y+3,15,2,'#ce926b');
    const sx=t<56?101:x,sy=t<56?71:y-2-lift;
    e(sx,sy-5,10,8,'#863d54');e(sx,sy-6,9,7,'#c26470');e(sx-1,sy-7,7,5,'#ff9786');
    e(sx-2,sy-7,4,3,'#b34e62');r(sx-4,sy-8,5,2,'#ffb786');r(sx-4,sy-12,7,1,cream);
    for(const dir of [-1,1]){
      for(let i=0;i<3;i++){
        const dx=dir*(5+i*3),tip=y+3+(Math.floor(t/2)+i)%2;
        line(x+dx,y,x+dx+dir,tip,ink);r(x+dx+dir,tip,2,1,red);
      }
      const claw=y-3-Math.abs(Math.sin(t/4))*4;
      line(x+dir*6,y,x+dir*12,claw,red,2);
      e(x+dir*13,claw,3,3,red);r(x+dir*13,claw-3,1,2,gold);
    }
    e(x,y,8,3,'#833954');e(x,y-1,8,3,'#ec5142');r(x-4,y-3,8,1,'#ff9570');
    for(const dx of [-4,4]){
      r(x+dx,y-8,2,6,red);e(x+dx+1,y-7,2,2,cream);r(x+dx+(ride?0:1),y-8,2,2,ink);
    }
    if(t>=68&&t<92)star(a,x-10,y-18,2+Math.floor(t/4)%3);
    const wave=Math.max(0,1-Math.abs(t-115)/22);
    for(let i=0;i<160;i+=2){
      const water=60+21*wave+2*Math.sin(i/7+t/5);
      r(i,56,2,Math.round(water)-56,'#73cfc4');r(i,water-2,2,3,cream);
    }
  }

  // A falling star lands in the smokestack. The engine whistles it back up.
  function train(a,t){
    const {r,e,box,line,f,fade}=a;
    fade(0,66,['#171c44','#252b60','#38417a','#5b5594','#b276a9','#f7a68f']);
    for(let i=0;i<52;i++)r((i*43)%160,(i*31)%45,1,1,i%9===Math.floor(t/5)%9?cream:'#858bc2');
    e(134,19,10,10,cream);e(130,16,9,9,'#30396f');
    f([[0,43],[24,27],[38,36],[54,29],[96,52],[124,34],[143,41],[160,26],[160,68],[0,68]],'#444878');
    for(let i=0;i<160;i+=4){
      const y=45+Math.sin(i/17)*7+i%3*2;
      f([[i-5,64],[i,y],[i+5,64]],'#273657');
    }
    r(0,63,160,27,'#3a5983');
    for(let i=0;i<38;i++)r(i*47%160+Math.sin(t/6+i)*3,66+i*11%24,3+i%5,1,i%3?'#617a9c':'#fdbea3');
    for(let i=0;i<160;i+=25){
      r(i,66,4,18,ink);line(i+2,82,i+24,67,ink,2);line(i+2,67,i+24,82,ink,2);r(i-1,83,7,2,ink);
    }
    r(0,64,160,4,ink);r(0,64,160,1,'#be898d');
    const x=t*1.55-13;
    for(let i=0;i<3;i++){
      const u=x-69-i*39;
      box(u,48,37,13,'#367d8a',ink,teal);r(u,57,36,3,'#214665');
      for(let j=0;j<5;j++)r(u+2+j*7,51,4,5,j%2?cream:gold);
      for(const dx of [6,30])e(u+dx,61,3,3,ink);
    }
    r(x-32,56,39,5,ink);box(x-28,41,13,18,red,ink);r(x-30,39,17,3,ink);
    r(x-25,44,7,7,gold);box(x-16,48,21,10,'#366074',ink,teal);
    r(x-3,40,6,9,ink);r(x-5,39,10,3,ink);r(x-4,41,8,1,gold);
    e(x+5,52,2,2,cream);f([[x+7,52],[x+28,47],[x+28,57]],'#ffd07766');
    for(const dx of [-23,-12,-2]){
      e(x+dx,59,4,4,ink);e(x+dx,59,3,3,red);r(x+dx+2*Math.cos(t),59+2*Math.sin(t),1,1,cream);
    }
    for(let i=0;i<8;i++){
      const age=(i*4+t)%32;
      e(x-age*1.9,36-age*.55,2+Math.floor(age/5),2+Math.floor(age/7),'#a893b7');
    }
    if(t<=52){
      const y=-10+t*.93;
      line(80,y-10,68,y,gold);star(a,68,y,4);
    }else if(t>60){
      const u=Math.min(1,(t-60)/43);
      for(let i=0;i<7;i++){
        const dx=Math.cos(i*.9)*21,dy=Math.sin(i*.9)*11;
        star(a,80+u*dx,38-u*(21+dy),i===0?4:2);
      }
    }
  }

  function tray({r,box,e,text,line},snack){
    box(11,121,170,30,'#b3c3c1',ink,cream);box(16,125,160,22,'#d4dfd5','#80989d','#eff4da');
    // Boarding pass stub, napkin and cup recess.
    box(23,128,44,16,cream,'#969079');r(24,129,42,4,'#3e788b');
    for(let i=0;i<11;i++)r(48+Math.floor(i*1.6),135,1,6,ink);
    r(27,136,16,2,ink);r(27,140,9,1,'#a38562');
    box(74,127,47,17,'#ffffe5','#a5afad');line(76,142,118,128,'#e3e4cc');
    e(148,136,16,7,'#879ca3');e(148,137,14,6,'#a7b8b9');
    if(!snack){text(97,133,'FLY', '#849595');return;}
    if(snack.name==='Water'||snack.name==='Apple juice'){
      const juice=snack.name==='Apple juice',level=139-snack.left*5;
      box(137,121,23,20,'#eaf5ed','#647683');r(139,level,19,140-level,juice?'#e09639':'#8acee2');
      e(148,level,9,3,juice?gold:'#b3eefb');r(141,124,2,13,'#fff9e5');
      e(148,121,11,3,cream);e(148,121,9,2,'#a5caca');
    }else for(let i=0;i<snack.left;i++){
      const x=84+i*13,y=136-i%2*3;
      if(snack.name==='Cookies'){
        e(x,y,7,6,'#9b522f');e(x,y-1,6,5,'#e29a4a');
        for(const [dx,dy] of [[-3,-2],[2,-3],[0,1],[4,1]])r(x+dx,y+dy,2,2,'#723c37');
      }else{
        for(const dx of [-3,3]){e(x+dx,y-1,4,4,'#b65924');e(x+dx,y-1,2,2,cream);}
        line(x-5,y+4,x+4,y-4,'#e38733',2);line(x+4,y+4,x-5,y-4,'#e38733',2);
      }
    }
  }

  const films=[['Shell Game',shell],['Night Train',train]],end=150;
  function open(id,seat){
    const {show,canvas,animate}=FarmPage,first=id==='return-aa6089';
    let movie=first?0:1,frame=0,running=false;
    const root=show('Seat '+seat+' · '+(first?'ILM → CLT':'CLT → AUS'),
      '<section class="air-window">'+canvas(192,154,'Seatback movie screen and snack tray')+'</section>',[
        ['Play',toggle,'film-play'],['Switch movie',swap,'film-other'],
        ['Snacks',snack,'tray'],['Seat map',()=>FarmReturnCabins.choose(id),'seat-map']
      ],'cabin');
    const screen=root.querySelector('canvas'),art=FarmPlacesArt.kit(screen);
    const film=Object.assign(document.createElement('canvas'),{width:160,height:90}),a=FarmPlacesArt.kit(film);
    const button=key=>root.querySelector('[data-choice="'+key+'"]');
    const play=button('film-play'),other=button('film-other'),food=button('tray');
    screen.onclick=event=>{
      const rect=screen.getBoundingClientRect();
      if((event.clientY-rect.top)*screen.height/rect.height>=118)snack();
      else toggle();
    };
    function toggle(){
      if(frame===end)frame=0;
      running=!running;refresh();
    }
    function swap(){
      movie=1-movie;frame=0;running=true;refresh();
    }
    function snack(){
      const order=trays.get(key(id));
      if(order){
        if(--order.left===0)trays.delete(key(id));
        refresh();return;
      }
      show('Snacks and drinks','',menu.map((name,i)=>[name,()=>{
        serve(id,name);
        if(FarmNavigation.returnTo(root))refresh();else open(id,seat);
      },'snack-'+i]),'cabin');
    }
    function refresh(){
      const title=films[movie][0],order=trays.get(key(id));
      play.textContent=(running?'Pause':frame===end?'Replay':frame?'Resume':'Play')+' '+title;
      other.textContent='Play '+films[1-movie][0];
      food.textContent=order?(menu.indexOf(order.name)<2?'Eat ':'Drink ')+order.name.toLowerCase():'Snacks and drinks';
      screen.setAttribute('aria-label',title+' · '+(running?'Playing':frame===end?'The end':frame?'Paused':'Ready')+
        (order?' · '+order.name:''));
      paint();
    }
    function paint(){
      const {r,box,text}=art;
      r(0,0,192,154,'#334e6a');
      for(const x of [4,186])for(let y=0;y<154;y+=5)r(x,y,2,3,'#52708a');
      box(10,4,172,113,ink,'#0c162b','#7892a0');
      text(37,7,first?'AA6089':'AA1847','#a6c7d8');text(146,7,'SEAT '+seat,teal);
      for(let i=0;i<8;i++)r(85+i*3,8,1,3,'#526681');
      films[movie][1](a,!running&&!frame?38:frame);
      if(!running){
        const title=frame===end?'THE END':frame?'PAUSED':films[movie][0].toUpperCase();
        const y=frame?36:11;
        a.box(27,y,106,20,'#14223bea',ink,gold);a.text(80,y+5,title,cream,2);
      }
      screen.getContext('2d').drawImage(film,16,14);
      r(17,109,148,2,'#465870');r(17,109,Math.round(148*frame/end),2,teal);
      r(171,108,3,3,running?teal:gold);
      tray(art,trays.get(key(id)));
    }
    refresh();
    animate(root,()=>{
      if(!running)return;
      if(++frame===end){running=false;refresh();}else paint();
    },80);
  }
  return {open,serve,shorts:films,frames:end};
})();
