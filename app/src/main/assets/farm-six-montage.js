/* Short silent films for the two long jumps. The caller owns the clock,
   music and skip button. Scrubbing the clock never touches the party. */
'use strict';
window.FarmSixMontage=(()=>{
  const {round,sin,cos}=Math,W=176,H=108;
  const ink='#19162d',paper='#fff4cc',gold='#ffcc6d',terra='#ce5543',jade='#7be3cf',wood='#814337';
  const ease=t=>{const q=Math.min(1,Math.max(0,t));return q*q*(3-2*q);};
  const person=(d,id,x,y,t,face,pose='idle')=>FarmSixArt.draw(d,id,x,y,t,{look:id==='yhwh'?'cloud':'plain',face,pose});
  function room(d,i,x,y,t){
    d.save();d.translate(-round(x),-round(y));
    FarmSixPlaces.get(i).draw(d,t);
    d.restore();
  }
  // Three match cuts in the middle of a single walk. The tape counter
  // keeps moving through the edit and slows as they reach the doors.
  const cuts=[
    [0,'MAR 2001',126,140],
    [2.1,'SEP 2002',161,73],
    [3.7,'FEB 2003',552,114],
    [5.1,'OCT 2004',10,175],
    [6.6,'MAY 2005',280,42]
  ];
  function years(d,a,t){
    const {r,box,e,text,line}=a;
    let i=0;
    while(i+1<cuts.length&&t>=cuts[i+1][0])i++;
    const [start,date,left,top]=cuts[i],s=t-start,final=i===4;
    const stop=final?ease(s/1.97):0,delta=final?round(36*stop):round(26*s);
    room(d,i?3:2,left+delta,top,t);
    if(i===2){
      r(0,0,W,H,'#19306750');
      for(let j=0;j<66;j++){
        const u=(j*67+t*32)%W,v=(j*19+t*120)%H;
        line(u,v,u+1,v+4,'#d2fcff83');
      }
    }else if(i===3){
      r(0,0,W,H,'#ef621930');
      for(let j=0;j<17;j++){
        const u=(j*23+17*t+4*cos(t+j))%W,v=(j*61+11*t+6*sin(j+t*3))%H;
        r(u,v,3,1,gold);r(u+1,v+1,2,1,terra);
      }
    }
    const y=71+round(22*stop),x=69+round(6*stop);
    // A strip of tape trails the boys from one year to the next.
    for(let n=0;n<46;n++){
      const v=y-10+round((1+n*.07)*sin(n*.3+t*6));
      r(x-n-7,v,2,2,ink);if(n%8===0)r(x-n-7,v,1,1,terra);
    }
    for(const [id,offset,delay] of [['jarrod',0,.15],['jason',31,0]]){
      const arrived=final&&s>1.8+delay;
      person(d,id,x+offset,y+round(2*sin(t*2+offset)),t+delay,arrived?'up':'right',arrived?'idle':'walk');
    }
    // A thin tracking tear at each splice.
    if(i&&s<.19){
      for(let k=0;k<4;k++){
        const y=round((k*23+s*367)%H);
        r(0,y,W,1,'#bcead376');r(round(74+sin(k+s*71)*62),y-2,23,1,paper);
      }
    }
    box(5,90,58,14,'#17152ee8',ink,'#735463');
    for(const u of [11,19]){
      e(u,97,3,3,'#876879');e(u,97,2,2,ink);
      r(u+2*cos(t*7),97+2*sin(t*7),1,1,gold);
    }
    r(11,94,8,1,gold);r(11,100,8,1,gold);
    text(42,95,date,paper);
  }

  function practice(d,a,s){
    const {e,r,line,box,f}=a;
    room(d,0,75,98,s);
    // The sun passes across the rug while the boys work out the ending.
    const shaft=round(38*ease(s/3));
    for(const u of [0,29,57]){
      f([[u+shaft,0],[u+shaft+23,0],[u+shaft+87,H],[u+shaft+62,H]],'#ffdb8426');
    }
    const beat=Math.floor(s*4),pick=round(sin(s*4*Math.PI)*2);
    person(d,'jason',56,74+Number(pick>1),s,'down');
    person(d,'jarrod',118,74+Number(pick<0),s,'down');
    // Jason frets the riff on the same sunburst guitar as the sofa duet.
    line(50,69,43,81,ink);line(43,81,30,86,ink);line(30,86,0,79,ink);
    for(const [u,v,z] of [[49,65,7],[56,63,6]]){
      e(u,v,z,z,ink);e(u,v,z-1,z-1,terra);e(u,v,z-3,z-3,gold);
    }
    e(55,63,3,3,ink);
    line(57,61,82,54,ink,4);line(58,62,83,55,wood,2);
    box(81,53,6,5,wood,ink,gold);line(49,65,83,55,paper);
    const u=65+[0,2,4,2,0,2,6,2][beat%8];
    box(u,60-round((u-65)*.28),4,4,'#edac73',wood,paper);
    box(49,62+pick,4,4,'#edac73',wood,paper);
    for(const sign of [-1,1]){
      const x=118+7*sign;
      box(x-6,67,13,9,'#28768a',ink,jade);
      e(x,67,6,3,ink);e(x,67,5,2,paper);r(x-4,71,1,4,jade);r(x+4,71,1,4,jade);
      const tip=61+sign*pick*3;
      line(x,63,x+sign*3,tip,ink,2);line(x,63,x+sign*3,tip,gold);
      box(x-2,61,4,4,'#edac73',wood,paper);
    }
    line(138,57,138,75,ink,2);
    e(138,58,6,2,ink);e(138,57,5,1,gold);
  }
  function game(d,a,s){
    const {r,line,f,e}=a;
    room(d,0,8,9,s+4);
    // Pick up the loose controller painted on the bedroom floor.
    d.drawImage(d.canvas,246+(d.canvas.sixLeft||0),146+(d.canvas.height-216)/2,66,36,89,73,33,18);
    r(0,0,W,H,'#25174861');
    // Both controllers are in. Two tiny ships dip under a flight of stars.
    r(55,14,40,27,'#171733');
    for(let j=0;j<17;j++)r(56+j*13%38,14+((j*17+s*(6+j%6))%26),1,1,j%3?paper:jade);
    for(const sign of [-1,1]){
      const u=round(75+sign*(9+sin(s*3)*4)),v=round(31+4*sin(s*3+sign));
      f([[u-4,v+3],[u,v-4],[u+4,v+3],[u,v+1]],sign===1?gold:jade);
      r(u,v-1,1,2,paper);r(u,v+3,1,1+round(1+cos(s*21)),terra);
      const x=75+sign*22;
      line(75+sign*5,63,75+sign*9,72,ink);
      line(75+sign*9,72,x,81,ink);
      person(d,sign===1?'jarrod':'jason',x,94-Number(sin(6*s+sign)>.5),s,'up');
    }
    e(75,32,37,28,sin(s*8)>.1?'#7ed3ff18':'#62e8e519');
  }
  function sofa(d,a,s){
    const {r,e,box,line,f}=a;
    room(d,5,17,85,s+7);
    // Two plates. One slice left. Both of them look at it.
    box(73,13,52,26,'#f0cd92',wood,paper);box(75,15,48,21,'#be8a5b',wood);
    for(const x of [86,111]){
      e(x,25,10,7,wood);e(x,24,10,7,paper);e(x,24,7,5,'#f6d6ac');
    }
    for(let j=0;j<8;j++)r(78+(j*7)%39,21+(j*5)%9,1,1,wood);
    f([[93,21],[104,20],[99,29]],gold);
    line(94,20,104,19,wood,2);line(94,20,104,19,'#ed984d');
    for(const dx of [-2,2])r(99+dx,22,2,2,terra);
    for(const [id,x,turn] of [['jason',80,1.58],['jarrod',112,.67]]){
      e(x,78,9,3,'#4e2b3252');
      // The edge of the seat hides the lower part of the field frame.
      d.save();d.beginPath();d.rect(x-12,47,24,31);d.clip();
      person(d,id,x,84,s,s>turn?x<90?'right':'left':'up');d.restore();
    }
    r(0,0,W,H,'#d96a1e1c');
    // Warm light from the hall comes on as the afternoon slips away.
    const fade=ease((s-.5)/2.4);
    d.save();d.globalAlpha=fade;
    r(0,0,W,H,'#2519433a');
    for(let i=0;i<5;i++)e(94,63,79-i*9,60-i*7,'#ffd5890b');
    d.restore();
  }
  function draw(d,kind,age){
    d.save();
    const t=Math.max(0,Math.min(9.6,age)),a=FarmPlacesArt.kit(d.canvas);
    d.scale(2,2);
    if(kind==='years')years(d,a,t);
    else{
      const shot=t<3.2?0:t<6.4?1:2,s=t-shot*3.2;
      [practice,game,sofa][shot](d,a,s);
      const shade=.55*(1-ease(Math.min(s,3.2-s)/.33));
      if(shade){d.globalAlpha=shade;a.r(0,0,W,H,ink);}
    }
    d.globalAlpha=1-ease(Math.min(t,9.6-t)/.46);
    a.r(0,0,W,H,ink);d.restore();
  }
  return {draw};
})();
