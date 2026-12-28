/* A lunch counter on an otherwise blank sheet of paper. The three clocks
   agree on the minute. They disagree on which way the seconds should go. */
'use strict';
window.FarmVoidArt=(()=>{
  const ink='#322c40',slate='#44516b',steel='#85a7b8',ice='#d4e6e4',white='#ffffff',
    cream='#fff7da',gold='#f2b35d',brass='#945236',red='#bc4046',coral='#f37864',
    mint='#77d3bd',sea='#328b8d',teal='#1e5465',skin='#e69c72',light='#ffd095';
  function clock(a,x,hour,tick){
    const {e,r,line}=a,y=16;
    e(x+1,y+2,12,12,'#eeeaf1');
    e(x,y,12,12,ink);e(x,y,11,11,brass);e(x,y-1,11,10,gold);
    e(x,y,10,10,ink);e(x,y,9,9,cream);e(x,y+1,8,8,white);
    r(x-5,6,5,1,cream);r(x+8,9,1,2,cream);
    const at=(angle,n)=>[x+Math.sin(angle*Math.PI/6)*n,y-Math.cos(angle*Math.PI/6)*n];
    for(let i=0;i<12;i++)r(...at(i,8),1,1,i%3?steel:ink);
    line(x,y,...at(hour,5),ink,2);line(x,y,...at(0,7),ink);
    line(x,y,...at(tick/5,7),red);e(x,y,1,1,brass);r(x,y,1,1,gold);
  }
  function server(a,frame){
    const {r,e,f,box,line}=a;
    // Tied apron, pleated paper cap and a little red pencil behind her ear.
    e(34,42,7,9,ink);e(32,38,4,5,ink);e(32,38,3,3,'#69404c');
    f([[24,61],[27,53],[38,48],[46,48],[55,54],[57,61]],ink);
    f([[26,61],[28,54],[38,49],[46,49],[54,55],[55,61]],sea);
    f([[28,58],[29,54],[38,50],[42,56],[47,50],[53,55],[54,59]],mint);
    r(38,46,8,5,ink);r(39,47,6,5,skin);
    f([[35,51],[40,55],[44,55],[48,51],[49,52],[49,61],[34,61]],white);
    r(37,56,9,1,ice);r(47,55,1,5,ice);
    e(42,41,9,9,ink);e(43,42,7,7,skin);e(45,42,6,6,light);
    e(36,44,2,2,skin);r(35,46,2,2,gold);
    f([[33,43],[34,35],[47,32],[51,37],[44,37],[40,40],[37,40],[37,44]],ink);
    r(36,36,6,1,'#70454e');line(32,39,34,44,red);
    const blink=frame%41===39;
    for(const x of [41,48]){
      r(x,41,blink?2:1,blink?1:2,ink);r(x-1,39,2,1,brass);
    }
    r(39,44,3,1,coral);r(49,44,2,1,coral);r(44,46,3,1,red);r(47,45,1,1,red);
    f([[32,29],[48,29],[47,35],[35,35]],ink);
    f([[34,30],[47,30],[46,34],[36,34]],white);r(35,31,11,1,red);
    // Glass carafe with a second cup's worth of coffee.
    const bob=Math.round(Math.sin(frame/8));
    box(53,49+bob,7,8,white,ink);r(55,50+bob,3,5,teal);
    e(63,54+bob,6,6,ink);e(63,54+bob,5,5,ice);
    e(63,55+bob,5,4,brass);r(58,53+bob,11,3,ink);
    r(60,51+bob,1,5,white);r(61,57+bob,4,1,gold);
    r(58,47+bob,12,3,ink);r(59,47+bob,9,1,coral);r(61,46+bob,4,1,ink);
    e(53,55+bob,3,3,ink);e(53,55+bob,2,2,light);r(52,55+bob,3,1,skin);
  }
  function counter(a){
    const {r,f,e,box,line}=a;
    r(0,60,180,30,ink);r(0,61,180,15,'#b5e8db');r(0,61,180,1,white);
    for(const x of [-5,27,73,116,172]){
      f([[x,62],[x+6,62],[x-8,76],[x-14,76]],'#d2f4e9');line(x+9,62,x-5,75,'#e7fff7');
    }
    for(const [y,c] of [[77,white],[78,steel],[80,teal],[81,sea],[82,ink],[83,red],[84,coral],[86,red],[88,ink],[89,steel]])r(0,y,180,1,c);
    // Napkins and sugar at the far end.
    e(13,67,12,2,mint);box(2,53,14,14,steel,ink,white);box(4,55,10,10,ice,slate,white);
    r(5,59,8,2,slate);f([[5,60],[13,60],[12,65],[8,63],[5,65]],white);
    box(18,57,8,10,ice,slate,white);r(19,60,6,5,white);
    box(18,54,8,4,steel,slate,white);line(22,55,24,52,slate);
    // A bell, worn bright on top.
    e(38,69,8,2,mint);e(37,66,6,4,ink);e(37,66,5,3,gold);
    r(31,66,13,2,brass);r(30,68,15,1,ink);r(36,60,3,2,ink);r(34,64,2,1,cream);
  }
  function coffee(a,n){
    const {e,r}=a;
    e(94,72,16,3,mint);e(91,71,15,3,teal);e(91,70,15,3,white);e(91,70,11,2,steel);
    e(101,64,5,4,teal);e(101,64,4,3,white);e(101,64,3,2,'#b5e8db');
    e(91,64,9,7,ink);r(82,60,19,4,ink);e(91,64,8,6,ice);
    e(92,64,7,5,white);r(83,60,17,5,white);e(91,60,9,3,ink);e(91,60,8,2,white);
    e(91,60,7,1,brass);r(86,60,12,1,ink);r(93,59,3,1,gold);r(85,65,2,2,ice);
    for(let j=0;j<3;j++)for(let i=0;i<11;i++){
      const y=(i+n*.4)%14;
      r(86+j*5+Math.sin(y/2+j+n/5),56-y,1,1,y<6?steel:ice);
    }
  }
  function guest(a){
    const {r,e,f,line,box}=a;
    // We only see a coat from the back, a pencil and an open notebook.
    f([[112,64],[140,62],[148,73],[116,75]],teal);
    f([[112,63],[140,61],[147,72],[116,74]],cream);line(125,63,129,73,gold);
    for(const x of [117,122,127])e(x,67,1,1,slate);
    line(117,67,122,70,slate);line(122,70,127,67,slate);r(121,65,3,1,slate);
    for(const y of [64,67,70])r(131,y,6,1,steel);
    e(149,52,11,12,ink);e(149,52,10,11,slate);
    e(144,52,6,9,skin);r(138,52,2,5,light);r(137,52,6,1,ink);
    e(149,49,10,9,steel);e(147,48,8,7,ice);
    for(const [x,y] of [[139,47],[145,44],[152,45],[156,48]])r(x,y,3,1,white);
    r(144,53,3,8,steel);r(142,53,3,4,skin);
    f([[140,63],[145,58],[157,56],[168,61],[174,90],[133,90]],ink);
    f([[143,62],[157,57],[167,62],[172,89],[135,89]],slate);
    f([[144,60],[154,55],[159,59],[147,64]],ink);
    line(136,66,129,57,ink,2);line(135,65,130,58,gold);
    e(136,67,4,3,brass);e(136,66,3,2,light);
    line(138,66,147,74,ink,6);line(139,66,148,74,slate,4);
    box(135,77,37,15,red,ink,coral);r(138,79,31,1,'#ffab79');
    for(const x of [133,171])box(x,82,4,10,steel,slate,white);
  }
  function draw(brush,frame,d){
    const a=FarmPlacesArt.kit(d.canvas),n=matchMedia('(prefers-reduced-motion: reduce)').matches?0:frame;
    brush.rect(0,0,180,90,white);
    const tick=Math.floor(n/10);
    clock(a,42,9,20-tick);clock(a,90,12,15);clock(a,138,3,40+tick);
    server(a,n);counter(a);coffee(a,n);guest(a);
  }
  return {draw};
})();
