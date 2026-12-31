/* A final signature for each tape. Appointments are attached to campuses,
   not biographies. The two unnamed schools get fictional heraldry. */
'use strict';
window.FarmSixDeans=(()=>{
  const offices={},byId=new Map();
  function appoint(number,key,short,title,coat,trim,move,retort,...lines){
    const id='dean-'+key;
    offices[key]={number,key,id,short,title,coat,trim,move,retort,lines};
    byId.set(id,offices[key]);
  }
  // Stable encounter numbers follow Miss Trainer. These aren't yearbook staff.
  appoint(54,'boone','App State','The Dean','#353043','#ffc63a','Duck Pond Hold','Mountain of Forms',
    'I can hear a duck on that call. Where’s his release?',
    'How do I get a duck to sign a release?',
    'I’d suggest a little bread. Blue ink, please.',
    'Oh, for God’s sake. He’s tenured. He can do whatever he wants.');
  appoint(55,'river','Cape Fear','The Bursar','#1c517d','#5ccfee','Overdraft','Past Due',
    'There’s a replacement fee for that pass.',
    'It’s right here.',
    'Yes. We’ll have to replace it when you take it.',
    'Keep the receipt. It’s the only copy I have.');
  appoint(56,'elac','East LA','The Registrar','#265743','#ffc948','Fetch','Shred Transcript',
    'Santa Barbara sent your transcript back. It’s got teeth marks.',
    'I gave it to you in a sealed envelope.',
    'I had to get the envelope open, Mei.',
    'I’ll walk this one up myself. Where’s my leash?');
  appoint(57,'ucsb','UC Santa Barbara','The Provost','#244881','#ffd24a','Noise Complaint','Rope Them In',
    'I have six complaints about the bells on your line.',
    'I hung up two minutes ago. That’s the tower.',
    'Then turn the tower down.',
    'All right. I’ll have a word with the tower.');
  appoint(58,'waterloo','Waterloo','The Chancellor','#242436','#ffca36','Prerequisite','Stack Overflow',
    'The computer says you’re one course short.',
    'Scroll down.',
    'I’ve been using this system since before you were born.',
    'Oh. The little wheel.');
  appoint(59,'chapel','Chapel Hill','The Comptroller','#4585bb','#bce5ff','Late Fee','Charge Again',
    'That book is nineteen years overdue.',
    'Read the name on the checkout slip.',
    'It’s in Latin. It’ll take a minute.',
    'That’s my signature.');
  appoint(60,'shanghai','Shanghai','The Director','#803347','#75dcad','Canal Toll','Double Vision',
    'Two bridges. Two permits.',
    'The second bridge is a reflection.',
    'Then I’ll need a copy of the permit.',
    'Hold it over the water. There. Two.');
  appoint(61,'ilam','Canterbury','Vice-Chancellor','#912b39','#ffcb78','Load Test','Resonance',
    'You certified that bridge for a hundred people.',
    'Yes. Unless they all march in step.',
    'How long do I have to cancel a parade?',
    'Right. I’ll tell the drummers to take the bus.');
  appoint(62,'unknown','College town','Acting President','#5d426f','#f7b964','Lost Records','Who Goes There',
    'What’s the name of this institution?',
    'You’re the president.',
    'Acting. I’ve been trying to find out who I’m filling in for.',
    'Do me a favor. If you see me in the yearbook, circle it.');
  appoint(63,'ecu','East Carolina','The Treasurer','#542480','#ffc540','Seize Assets','Walk the Plank',
    'Security needs to review those four hours of footage.',
    'They just did. Both of them.',
    'At the same time? Then who was guarding my office?',
    'Have you got any footage of a man walking off with a desk?');
  appoint(64,'gw','George Washington','The President','#284c78','#ecce8f','Deduction','Floor Exercise',
    'I’m taking a point off for a late landing.',
    'Did you start the clock when I left the mat?',
    'I started it when I left the house.',
    'I’ll give you back the twenty minutes I spent looking for parking.');
  appoint(65,'sonoma','Sonoma State','The Chair','#214485','#73d6ef','Red Tape','Repaint',
    'Someone’s covered the wall in ink.',
    'You asked us to draw on the whiteboard.',
    'I asked you to draw a whiteboard. We’re out of funds.',
    'Could you draw us a couple of erasers?');
  appoint(66,'miami','Miami','The Editor','#1a6752','#ff802e','Cut for Space','Hurricane Warning',
    'I’ve cut a second off the end of every sentence. Saved a whole minute.',
    'That’s where the last words were.',
    'The important thing is we came in under.',
    'I’d like to offer you my sincerest.');
  // Extra stops from the directory. These hearings don't assign new terms.
  appoint(67,'alberta','Alberta','The Governor','#155344','#ffc942','Cold Storage','Early Thaw',
    'No files leave winter storage until the thaw.',
    'You’re sitting on the radiator.',
    'I’m the official thermometer.',
    'There. I can feel my toes. It’s spring.');
  appoint(68,'temple','Temple','The Rector','#89263c','#ffdfbc','Night Shift','Quiet Hours',
    'Office hours are midnight to one.',
    'It’s twelve thirty.',
    'I meant the other midnight.',
    'I’ll change the sign. As soon as it gets dark.');
  // A fictional heron in surgical scrubs.
  appoint(69,'musc','MUSC','Chief of Staff','#214879','#80dfd4','Pulse Check','Grand Rounds',
    'I’m afraid your phone has no pulse.',
    'Try pressing Redial.',
    'Stand back. I’ve done this before.',
    'Dial tone. Discharged.');
  const lastClass={
    Luna:['The school abolished itself. You’re the only one still here.',
      'I’m waiting for my spoons.',
      'But they’re the hands on the clock!',
      'Here. I gave the clock the afternoon off.'],
    GPT:['The school voted to abolish itself. I heard two ayes.',
      'The second one was my echo.',
      'Without it we didn’t have a quorum.',
      'Oh dear. We’re open again. You’re late.'],
    YHWH:['We closed the school. Your rain is still here.',
      'I can make it stop.',
      'Please don’t. I sleep rather well to it.',
      'Approved. Could you leave the line open?']
  };
  appoint(70,'void','End of Education','Dean of Nothing','#392c70','#7debd5','Borrowed Time','Falling Grades',
    ...lastClass.Luna);

  // [HP, recovery, first hit, delay, reply, delay]. A quick clerk collects
  // twice, a slow one holds you up. Always leave time to return the stamp.
  const plans={
    boone:   [151,109,.75,21,1.18, 0],
    river:   [132, 95,.94, 0,1.06,10],
    elac:    [125,114,.81, 6,1.25, 0],
    ucsb:    [130,102,1.1, 0, .81,14],
    waterloo:[161,110,.69,20,1.38, 0],
    chapel:  [136, 98,.94, 0, .94, 0],
    shanghai:[140,107,.81, 8, .81, 8],
    ilam:    [156,111,1.2, 0, .88,18],
    unknown: [135,115,.75,22,1.19, 4],
    ecu:     [144, 97,1.1, 0, .88, 6],
    gw:      [155,100,.88, 7,1.13, 7],
    sonoma:  [136,109,.69,19,1.19, 0],
    miami:   [131, 96,.69, 6,1.25, 0],
    alberta: [153,116,.94,24, .75, 0],
    temple:  [156,106,.75,12,1.06,12],
    musc:    [138, 96,.88, 0, .88, 8],
    void:    [132,112,.69,18,1.13, 0]
  };
  function install({waves,foes}){
    for(const {key,id,number,title,move,retort} of Object.values(offices)){
      const [hp,recovery,hit,hold,reply,lag]=plans[key];
      waves[number]=[[id,hp,16]];
      foes[id]=[title,recovery,[[move,hit,'one',hold],['Rubber Stamp',1.92],[retort,reply,'one',lag]]];
    }
  }

  const ink='#18152c',black='#302839',shade='#45374e',paper='#fff2cb',white='#fffcf0',
    gold='#ffca58',honey='#df8536',red='#e54b46',wine='#772437',teal='#3ca7b1',ice='#a6dffe',
    sky='#608eb5',slate='#40516b',brown='#743b31',tan='#b87148',peach='#f7b578';
  const {round,sin,cos,PI}=Math;
  function hourglass({r,f,box},x,y){
    for(const dir of [-1,1]){
      const v=y+dir*6;
      f([[x-6,v],[x+7,v],[x,y-dir*2]],ink);
      f([[x-4,v],[x+5,v],[x,y]],ice);
      box(x-6,v-1,13,3,honey,ink,gold);
    }
    r(x-2,y-4,5,1,honey);r(x-1,y-3,3,1,honey);r(x,y-2,1,6,gold);
    f([[x-4,y+5],[x,y+2],[x+5,y+5]],honey);
  }
  // Graduation dress over the animal or mountaineer silhouette.
  function figure(a,office,sway,nod,cast){
    const {d,r,e,line,box,f}=a,{coat,trim,key:k}=office;
    const p=(c,...xy)=>{const pts=[];for(let i=0;i<xy.length;i+=2)pts.push([xy[i],xy[i+1]]);f(pts,c);};
    function eye(x,y,c=white){
      r(x-1,y-1,5,5,ink);r(x,y,3,3,c);r(x,y+1,2,2,ink);
      r(x,y+1,1,1,white);line(x-2,y-2,x+3,y-1,ink,2);
    }
    function trimCap(){
      p(ink,-14,-39,-2,-44,12,-39,0,-34);
      p(coat,-11,-39,-2,-43,9,-39,0,-36);
      line(-10,-39,-1,-36,trim);line(10,-39,12+sway,-31,gold);
      r(11+sway,-32,3,5,ink);r(12+sway,-32,1,4,gold);
    }
    function plume(color){
      p(ink,5,-38,11,-45,18,-46,16,-40,8,-37);
      p(color,6,-38,12,-44,17,-45,15,-41,8,-38);
      line(8,-39,15,-43,paper);
    }
    if(k==='void'){
      for(const side of [-1,1]){
        d.save();d.scale(side,1);
        const tip=cast?-30:-24+sway;
        p(ink,4,-23,12,-20,24,tip,21,-13,24,-9,17,-8,19,-4,8,-6);
        p('#6550a5',6,-21,12,-18,22,tip+2,19,-13,22,-10,15,-9,17,-5,8,-8);
        line(13,-18,20,tip+3,trim);
        r(18,-15,1,5,gold);r(16,-13,5,1,paper);r(13,-11,1,1,ice);
        d.restore();
      }
    }
    if(k==='river'){
      // A ray's fins open like a gown, leaving the barbed tail behind it.
      line(4,-11,18,-8+sway,ink,3);line(18,-8+sway,25,-21+sway,ink,2);
      line(5,-11,18,-8+sway,trim);line(18,-8+sway,25,-21+sway,trim);
      p(ink,21,-21+sway,27,-26+sway,26,-18+sway);
      for(const side of [-1,1]){
        d.save();d.scale(side,1);
        p(ink,3,-30,15,-26,26,-34+sway,21,-20,8,-10);
        p(coat,5,-28,15,-24,24,-31+sway,20,-21,8,-12);
        p(trim,6,-28,15,-24,24,-31+sway,16,-22);
        d.restore();
      }
    }
    if(k==='shanghai'){
      for(let i=0;i<17;i++){
        const x=round(5+i+sin(i*.3)*3),y=round(-8-13*i/16+sin(i*.24)*5)+sway;
        e(x,y,i<11?4:3,i<11?4:3,ink);e(x,y,i<11?3:2,i<11?3:2,'#358473');
        if(i%3===0)r(x-2,y-3,2,2,trim);
      }
    }
    for(const x of [-6,4]){
      r(x,-7,6,7,ink);r(x+1,-6,3,4,shade);r(x-3,-3,9,3,ink);r(x-2,-2,4,1,trim);
    }
    // Gown, two velvet panels, collar, medal, striped right sleeve.
    p(ink,-10,-22,7,-23,13,-18,17+sway,-4,10,-5,1,-3,-12,-5,-10,-12,-16,-11,-15,-18);
    p(coat,-9,-21,7,-21,12,-17,15+sway,-6,9,-7,2,-5,-10,-6,-8,-16,-14,-13,-13,-17);
    p(black,-3,-20,6,-20,11,-6,4,-5,-5,-5);
    p(trim,-10,-21,-5,-20,-3,-13,6,-20,10,-20,7,-17,-2,-9);
    p(paper,-8,-21,5,-21,-3,-14);
    line(-4,-11,-7,-6,trim,2);line(1,-11,4,-6,trim,2);
    e(-2,-11,3,3,ink);e(-2,-11,2,2,gold);r(-3,-12,2,1,white);
    for(let i=0;i<3;i++)line(8,-16+i*3,12+i,-18+i*3,trim);
    if(k==='void'){
      for(const [x,y] of [[-6,-10],[2,-13],[6,-7]]){
        r(x-1,y,3,1,trim);r(x,y-1,1,3,paper);
      }
      hourglass(a,15,-12+sway);
    }else if(k==='ucsb'){
      for(let q=0;q<3;q++)line(9+q,-17,16+q,-7,ink,2);
      for(let q=0;q<3;q++)line(9+q,-17,16+q,-7,gold);
      e(16,-13,6,8,ink);e(16,-13,5,7,honey);e(16,-13,4,6,ink);e(16,-13,3,5,gold);e(16,-13,2,4,coat);
    }else if(k==='boone'){
      line(12,-3,17,-32,ink,4);line(12,-3,17,-32,tan,2);
      e(17,-32,3,3,ink);e(17,-32,2,2,gold);r(16,-33,2,1,white);
      box(11,-14,6,5,peach,ink,paper);
    }else if(k==='alberta'){
      // A scarf and a striped mitten clutching a thermometer.
      p(ink,-11,-19,12,-22,14,-16,6,-14,9,-5,3,-4,0,-14,-10,-14);
      p(trim,-10,-18,11,-21,12,-17,4,-15,7,-6,4,-6,1,-15,-9,-15);
      for(const y of [-12,-9])line(3,y,6,y-1,coat,2);
      box(13,-26,5,19,white,ink);
      r(15,-22,1,12,red);e(15,-10,3,3,ink);e(15,-10,2,2,red);
      for(let i=0;i<3;i++)r(16,-23+i*3,1,1,black);
      e(18,-13,5,4,ink);e(18,-13,4,3,trim);r(19,-15,2,5,coat);
    }else if(k==='temple'){
      // A watch with both hands pointing at twelve.
      line(4,-18,12,-10,ink,3);line(4,-18,12,-10,gold);
      e(13,-11,7,7,ink);e(13,-11,6,6,honey);e(13,-11,5,5,paper);
      r(13,-15,1,5,wine);r(12,-12,3,2,ink);r(13,-8,1,1,honey);
    }else if(k==='musc'){
      for(const color of [ink,trim]){
        const w=color===ink?3:1;
        line(-7,-18,-1,-9,color,w);line(-1,-9,5,-17,color,w);
        line(-1,-9,6,-6,color,w);line(6,-6,11,-13,color,w);
      }
      e(12,-14,4,4,ink);e(12,-14,3,3,ice);e(12,-14,2,2,slate);
    }
    d.save();d.translate(cast?-2:0,nod);
    if(k==='void'){
      const lilac='#cbbdff';
      e(-2,-28,15,11,ink);e(-2,-28,14,10,lilac);
      // One eye tells the time. The other has a star for a pupil.
      for(const x of [-9,4]){
        e(x,-28,8,8,ink);e(x,-28,7,7,x<0?gold:trim);e(x,-28,6,6,'#161334');
        if(x<0){
          for(const dx of [-5,5]){r(x+dx,-28,1,1,paper);r(x,-28+dx,1,1,paper);}
          line(x,-28,x-3,-31,paper);line(x,-28,x+sway,-32,gold);r(x-1,-29,2,2,white);
        }else{
          r(x-4,-28,7,1,trim);r(x-1,-32,1,9,trim);r(x-2,-29,3,3,white);r(x+2,-31,1,1,gold);
        }
      }
      p(ink,-7,-24,-3,-27,1,-24,-3,-17);
      p(gold,-6,-24,-3,-26,0,-24,-3,-20);r(-4,-24,2,2,honey);
      p(ink,-21,-39,-2,-46,18,-39,10,-35,-2,-33,-14,-35);
      p(coat,-18,-39,-2,-45,15,-39,9,-36,-2,-34,-13,-36);
      line(-18,-39,-3,-35,trim);line(-3,-35,15,-39,trim);
      e(-3,-40,3,3,gold);e(-2,-41,2,2,coat);
      line(15,-39,18+sway,-30,gold);
      r(16+sway,-29,5,1,gold);r(18+sway,-31,1,5,paper);
    }else if(['boone','ucsb','ecu'].includes(k)){
      // Felt hat, gaucho's brim and feathered tricorn.
      const hair=k==='boone'?brown:ink;
      e(-1,-28,11,11,ink);e(-1,-28,10,10,hair);e(-4,-28,8,8,peach);
      e(4,-27,3,3,brown);e(4,-27,2,2,tan);
      eye(-10,-30);eye(-4,-30);
      r(-12,-26,6,3,brown);r(-12,-26,5,2,peach);r(-11,-26,2,1,paper);
      if(k==='boone'){
        p(ink,-13,-24,-8,-23,-6,-25,0,-24,5,-26,6,-20,2,-17,1,-13,-2,-16,-6,-12,-12,-16);
        p(brown,-12,-23,-7,-22,-5,-24,0,-23,4,-25,5,-20,1,-17,0,-15,-2,-18,-6,-14,-11,-17);
        for(const x of [-10,-7,-3,0,3])line(x,-21,x-1,-18+(x%3),tan);
        r(-9,-22,6,2,ink);r(-8,-22,5,1,white);
        p(ink,-16,-33,-13,-36,-10,-44,5,-44,9,-37,14,-36,14,-32,-13,-31);
        p(black,-13,-34,-11,-36,-9,-43,4,-43,8,-36,12,-35,11,-33,-11,-32);
        line(-10,-42,3,-42,shade);r(-11,-37,19,2,trim);r(-6,-38,4,4,honey);r(-5,-37,2,2,paper);
      }else{
        p(ink,-14,-22,-8,-25,-5,-24,-2,-25,4,-24,2,-20,-5,-23,-10,-20);
        r(-9,-20,6,1,wine);
        if(k==='ucsb'){
          r(-11,-21,15,3,red);p(wine,-9,-18,0,-18,-6,-12);
          p(ink,-20,-35,-10,-36,-8,-42,7,-42,9,-36,17,-35,13,-31,-16,-31);
          p(coat,-18,-34,-9,-35,-7,-41,6,-41,8,-35,15,-34,12,-32,-15,-32);
          r(-9,-37,17,2,gold);r(-16,-33,29,1,trim);
        }else{
          line(-10,-32,5,-26,ink,2);e(-2,-28,4,3,ink);r(-3,-29,3,1,shade);
          plume(trim);
          p(ink,-17,-40,-8,-37,-3,-44,4,-44,8,-38,14,-40,11,-31,-13,-31);
          p(coat,-16,-39,-8,-35,-2,-43,3,-43,8,-36,13,-38,10,-33,-12,-33);
          line(-13,-33,10,-33,gold,2);e(-2,-38,3,3,paper);r(-4,-38,1,1,ink);r(-1,-38,1,1,ink);
        }
      }
    }else if(k==='alberta'){
      // Round ears jut out from under a knitted toque.
      for(const x of [-13,10]){
        e(x,-36,6,6,ink);e(x,-36,5,5,honey);e(x,-36,3,3,brown);
      }
      e(-1,-28,14,11,ink);e(-1,-28,13,10,honey);
      e(-4,-29,10,8,gold);
      eye(-11,-32);eye(-3,-32);
      e(-9,-23,10,6,ink);e(-9,-23,9,5,paper);
      e(-13,-26,4,2,ink);r(-15,-27,4,1,slate);
      r(-13,-24,1,4,ink);line(-13,-21,-6,-22,ink);
      r(-10,-24,1,1,brown);r(-7,-25,1,1,brown);
      e(-1,-39,10,6,ink);e(-1,-39,9,5,coat);
      e(1+sway,-45,4,2,ink);e(1+sway,-45,3,1,gold);
      for(const x of [-8,-4,0,4,8])r(x,-42,1,4,'#448361');
      box(-12,-39,22,4,trim,ink,paper);r(-11,-37,20,1,honey);
    }else if(k==='temple'){
      // A horned night owl with a heart-shaped white facial disc.
      p(ink,-17,-43,-4,-37,3,-37,14,-45,12,-26,-2,-16,-15,-26);
      p(coat,-15,-40,-4,-35,3,-35,12,-42,11,-27,-2,-18,-14,-27);
      e(-2,-29,14,11,ink);e(-2,-29,13,10,wine);
      for(const x of [-9,3]){
        e(x,-29,7,8,white);e(x,-29,6,6,ink);e(x,-29,5,5,gold);
        e(x-1,-29,3,4,ink);r(x-2,-32,2,2,paper);r(x,-28,1,1,white);
      }
      p(ink,-16,-36,-1,-33,10,-37,6,-32,-3,-29,-13,-32);
      line(-14,-35,-4,-32,trim,2);line(-3,-32,7,-35,trim,2);
      p(ink,-7,-26,-3,-28,1,-26,-3,-19);
      p(honey,-6,-26,-3,-27,0,-26,-3,-21);r(-4,-26,2,3,gold);
      for(let i=0;i<3;i++)line(6,-24+i*2,12+sway,-27+i*2,trim);
    }else if(k==='musc'){
      // The beak extends past the mask. A scrub cap ties behind the crest.
      p(ink,-9,-32,5,-35,9,-31,3,-23,8,-17,-3,-15,-7,-19,-2,-27);
      p(white,-8,-32,4,-34,7,-31,1,-23,6,-18,-3,-16,-5,-19,0,-27);
      line(2,-28,-2,-20,sky,2);line(0,-19,5,-18,ice);
      e(-3,-33,12,8,ink);e(-3,-33,11,7,paper);
      line(-14,-33,8,-37,slate,2);eye(-10,-34,gold);
      p(ink,-10,-32,-28,-29,-27,-28,-9,-26,-5,-29);
      p(gold,-10,-31,-25,-29,-10,-28,-6,-30);line(-22,-29,-9,-29,honey);
      line(-6,-30,6,-34,ink);box(-10,-30,13,7,trim,ink,ice);
      r(-8,-27,9,1,teal);
      p(ink,-15,-36,-13,-42,2,-44,9,-41,11,-36);
      p(teal,-13,-37,-12,-41,2,-43,8,-40,9,-37);
      r(-13,-39,22,2,trim);r(-9,-41,9,1,ice);
      for(const y of [-40,-32])line(8,-37,16+sway,y,teal,2);
    }else if(k==='ilam'||k==='miami'||k==='unknown'){
      const owl=k==='unknown',ibis=k==='miami',c=owl?tan:ibis?paper:slate;
      e(-2,-29,12,11,ink);e(-2,-29,11,10,c);
      p(ink,-13,-33,-15,-39,-7,-36,3,-36,10,-39,8,-30);
      p(c,-12,-31,-14,-37,-6,-34,3,-34,8,-37,7,-30);
      if(owl){
        for(const x of [-8,2]){
          e(x,-29,6,6,ink);e(x,-29,5,5,paper);e(x,-29,4,4,gold);e(x-1,-29,2,3,ink);r(x-1,-31,2,2,white);
        }
        p(ink,-7,-25,-2,-26,-4,-20);p(honey,-6,-25,-3,-25,-4,-22);trimCap();
      }else{
        if(!ibis)p(paper,-13,-29,-7,-32,-6,-25,6,-32,2,-22,-6,-19,-12,-22);
        eye(-8,-31,ibis?ice:gold);
        if(ibis){
          p(ink,-8,-26,-14,-29,-22,-26,-26,-20,-26,-15,-21,-21,-11,-21);
          p(trim,-9,-25,-14,-28,-21,-25,-25,-20,-25,-18,-21,-22,-12,-22);
          line(-19,-24,-9,-24,wine);r(-16,-27,4,1,paper);
        }else{
          p(ink,-8,-25,-15,-28,-20,-24,-19,-19,-16,-22,-9,-22);
          p(gold,-9,-25,-15,-27,-19,-24,-19,-21,-17,-23,-10,-23);
          for(let i=0;i<3;i++)line(2+i*3,-28,6+i*3,-23,ink);
        }
        trimCap();
      }
    }else if(k==='gw'){
      e(-1,-29,12,11,ink);e(-1,-29,11,10,slate);
      for(const x of [-10,4]){e(x,-34,4,4,ink);e(x,-34,3,3,sky);}
      eye(-9,-31);eye(0,-31);
      e(-7,-23,13,7,ink);e(-7,-23,12,6,sky);e(-8,-24,11,4,'#96b2c4');
      for(const x of [-15,-5]){e(x,-24,2,2,ink);r(x-1,-20,3,3,paper);}
      line(-14,-21,-6,-21,ink);
      p(ink,-16,-42,-6,-39,-3,-44,5,-43,7,-39,14,-42,10,-34,-12,-34);
      p(coat,-14,-40,-6,-38,-2,-43,4,-42,7,-38,12,-40,9,-35,-11,-35);
      line(-11,-35,9,-35,trim);e(6,-38,2,2,red);r(6,-39,1,2,paper);
    }else if(k==='river'){
      e(-2,-29,13,10,ink);e(-2,-29,12,9,coat);e(-4,-25,10,6,trim);
      for(const x of [-12,3]){
        p(ink,x,-30,x-3,-38,x,-38,x+5,-30);
        p(trim,x,-31,x-2,-37,x+3,-31);
        eye(x,-31,ice);
      }
      line(-12,-24,2,-23,ink,2);r(-10,-24,2,2,paper);r(-1,-23,2,2,paper);trimCap();
    }else if(k==='chapel'){
      for(const x of [-10,0,6]){e(x,-32,6,8,ink);e(x,-32,5,7,white);}
      e(-4,-27,10,10,ink);e(-4,-27,9,9,paper);e(-9,-23,7,5,white);
      eye(-9,-31,ice);r(-14,-24,6,2,ink);r(-11,-22,1,2,ink);
      for(let j=0;j<29;j++){
        const q=j*.27,rad=9-.245*j,u=round(5+rad*sin(q)),v=round(-31-rad*cos(q));
        e(u,v,3,3,ink);e(u,v,2,2,j%4?honey:brown);r(u-1,v-1,2,1,gold);
      }
      eye(-9,-30,ice);r(-10,-38,9,4,coat);r(-10,-36,8,1,trim);
    }else if(k==='shanghai'){
      for(const x of [-7,6]){
        line(x,-32,x+6,-42,ink,4);line(x,-32,x+6,-42,gold,2);
        line(x+4,-38,x+3,-43,honey,2);
      }
      e(0,-28,12,10,ink);e(0,-28,11,9,'#25957d');
      p(ink,6,-34,16,-37,13,-31,17,-31,10,-22,6,-21);
      p(trim,9,-34,15,-36,11,-30,15,-30,11,-25);
      e(-10,-24,9,5,ink);e(-10,-24,8,4,trim);
      eye(-7,-32,gold);r(-17,-26,2,2,ink);line(-15,-23,-3,-23,ink);
      r(-10,-22,2,3,paper);line(-14,-23,-21+sway,-17,gold);line(-4,-22,10,-17,gold);
    }else{
      const lion=k==='waterloo',wolf=k==='sonoma',fur=lion?honey:wolf?sky:slate;
      if(lion){
        for(let i=0;i<11;i++){
          const x=round(12*sin(i*.57)),y=round(-28+11*cos(i*.57));
          e(x,y,5,5,ink);e(x,y,4,4,brown);e(x-1,y-1,3,3,tan);
        }
      }
      for(const x of [-9,5]){
        p(ink,x-4,-29,x-2,-42,x+7,-32,x+5,-27);
        p(fur,x-3,-30,x-1,-40,x+6,-32,x+4,-28);
        p(lion?tan:peach,x-1,-31,x,-37,x+4,-32);
      }
      e(-2,-28,12,10,ink);e(-2,-28,11,9,fur);
      p(paper,-11,-31,-6,-27,-4,-35,-1,-27,7,-30,3,-22,-4,-19,-11,-23);
      eye(-11,-30,wolf?gold:ice);eye(-3,-30,lion?gold:ice);
      const nose=wolf?-18:-14;
      e(nose+5,-23,7,4,ink);e(nose+5,-23,6,3,paper);
      e(nose,-25,3,2,ink);r(nose-1,-26,2,1,slate);line(nose+1,-22,-5,-22,ink);
      if(lion){
        p(ink,-9,-35,-11,-44,-5,-40,-2,-46,2,-40,7,-43,5,-35);
        p(gold,-8,-36,-10,-42,-5,-39,-2,-44,2,-39,6,-41,4,-36);r(-8,-37,13,1,paper);
        r(-3,-40,3,3,red);
      }else if(wolf){
        for(let j=0;j<3;j++)line(5+j,-26+j*2,12+sway,-28+j*2,ice,2);
        r(-7,-20,2,3,white);
      }else{
        line(0,-21,6,-23,ink);r(-6,-20,3,3,red);r(-5,-20,1,2,white);
      }
    }
    d.restore();
    // The seal rises to strike. Behind it the fingers still grip the handle.
    const x=cast?-22:-14,y=cast?-21:-10;
    line(-9,-16,x,y,ink,6);line(-9,-16,x,y,coat,4);
    box(x-3,y-4,7,7,brown,ink,honey);e(x,y-4,4,3,ink);e(x,y-4,3,2,red);
    r(x-6,y+1,13,5,ink);r(x-5,y+2,11,2,honey);r(x-5,y+4,11,1,red);
    e(x+3,y,3,3,ink);e(x+3,y,2,2,paper);
  }

  const sprites=new Map();
  function frame(office,t,cast){
    const sway=round(1.4*sin(t*3.1)),nod=cast?-2:round(.65*sin(t*4.2));
    const key=office.id+' '+sway+' '+nod;
    if(!sprites.has(key)){
      const cell=Object.assign(document.createElement('canvas'),{width:58,height:50});
      const a=FarmPlacesArt.kit(cell);
      a.d.translate(29,49);figure(a,office,sway,nod,cast);
      sprites.set(key,cell);
    }
    return sprites.get(key);
  }
  function draw(a,id,t,cast){
    const office=byId.get(id);
    if(!office)return false;
    const {d,e}=a;
    e(0,-2,35,6,'#15122a66');
    d.drawImage(frame(office,t,cast),-58,-98,116,100);
    return true;
  }
  function portrait(office,t=0){
    const icon=Object.assign(document.createElement('canvas'),{width:48,height:48});
    icon.getContext('2d').drawImage(frame(office,t,false),-5,-1);
    icon.setAttribute('aria-hidden','true');
    return icon;
  }
  function line(office,who,index,args,t){
    const student=index===1;
    const lines=office.key==='void'?lastClass[who]||office.lines:office.lines;
    const pane=FarmSpeech.line(args.controls,[student?who:office.title,lines[index]],args.portrait,t);
    // The field and the dialogue window agree on who is facing whom.
    pane.dataset.side=student?'left':'right';
    if(!student)pane.prepend(portrait(office,t));
  }
  // From the stage the campus is seen in elevation, not from overhead.
  function horizon({r,f,e,line},office,t,lintel){
    const key=office.key,mountain=['boone','ilam','sonoma','alberta'].includes(key);
    const shore=['river','miami','ucsb','shanghai','musc'].includes(key);
    const span=122-lintel;
    if(key==='void'){
      // The building is gone. Its clock still hangs above the last stop.
      r(0,lintel,352,span+2,'#0d1028');
      for(let i=0;i<span;i++){
        const x=44+i*89%267,y=lintel+i;
        r(x,y,1,1,i%3?sky:paper);
        if(i%11===0){
          const reach=sin(t+i)>.6?2:1;
          r(x-reach,y,2*reach+1,1,ice);r(x,y-reach,1,2*reach+1,office.trim);
        }
      }
      const x=118,y=round(lintel+span*.54);
      e(x,y,23,23,'#43356c');e(x,y,20,20,'#6c5390');e(x-4,y-3,16,15,'#a287c7');
      for(let i=-41;i<=41;i++){
        const h=round(-i*.32+7*Math.sqrt(1-(i/41)**2));
        r(x+i,y+h,1,3,office.trim);r(x+i,y+h,1,1,paper);
        if(Math.abs(i)>23)r(x+i,y+h-5,1,1,sky);
      }
      const cx=177,v=round(lintel+span*.56+2*sin(t));
      line(cx,lintel,cx,v,slate);
      e(cx,v,14,14,ink);e(cx,v,13,13,honey);e(cx,v,12,12,gold);e(cx,v,11,11,office.coat);
      for(let i=0;i<12;i++)r(cx+9*sin(i*PI/6),v-9*cos(i*PI/6),1,1,paper);
      for(const angle of [t*.15,t*1.8]){
        const u=round(cx+7*sin(angle)),w=round(v-7*cos(angle));
        line(cx,v,u,w,paper);e(u,w,1,2,white);
      }
      return;
    }
    const colors=key==='temple'?['#12162c','#171e36','#242e50','#363f63','#655271','#9b6e7d']:
      key==='alberta'?['#305076','#416099','#4e86ac','#75afc5','#aad4df','#fedbba']:
      ['#4c588e','#736994','#a37893','#cf9290','#f6bc85','#fdd089'];
    for(const [i,c] of colors.entries()){
      r(0,lintel+Math.floor(i*span/6),352,Math.ceil(span/6)+1,c);
    }
    const sun=round(lintel+span*.62);
    e(129,sun,22,22,'#ffe2a83f');e(129,sun,16,16,key==='temple'?paper:'#ffeda9');
    if(key==='temple'){
      e(135,sun-4,14,14,colors[3]);
      for(let i=1;i<36;i++)r(40+i*83%260,lintel+i*31%round(.7*span),1,1,white);
    }
    for(let i=0;i<11;i++){
      const x=round((i*39+t*(2+i%2))%305),y=round(lintel+span*(.31+i%4*.084));
      r(x,y,23+i%4*4,2,'#ffe0cd52');r(x+14,y-2,8+i%3*7,2,'#ffe0cd52');
    }
    for(let j=0;j<2;j++){
      const strip=[[0,124]];
      for(let x=0;x<=370;x+=23){
        const y=97+12*j-(mountain?31:9)*(1+sin(x*.047+j))*Math.abs(cos(x*.056+office.number));
        strip.push([x,round(y)]);
      }
      strip.push([370,124]);f(strip,j?'#434265':'#6f5b81');
    }
    if(shore){
      r(0,100,352,24,'#586b94');
      for(let i=0;i<38;i++){
        const x=round(i*41%352+4*sin(t*2+i));
        r(x,101+i*7%22,6+i%15,1,Math.abs(x-124)<18?paper:'#8b8fb0');
      }
    }
    const roof='#302b4e',wall='#4b395e';
    for(const [x,y,w] of [[36,86,49],[69,96,32],[175,77,78],[202,42,24],[246,67,62]]){
      r(x,y,w,124-y,wall);r(x,y,4,123-y,roof);
      f([[x-5,y],[x+round(w/2),y-(w===24?18:9)],[x+w+5,y]],roof);r(x-4,y,w+8,3,roof);
      for(let j=0;j<3;j++)for(let i=5;i<w-4;i+=8){
        r(x+i,y+7+j*9,4,6,roof);
        if((x+i+j)%3===1)r(x+i,y+7+j*9,2,5,'#ffbb7a');
      }
    }
    e(214,55,9,9,roof);e(214,55,7,7,'#eab57c');
    line(214,55,214,50,ink,2);line(214,55,219,56,ink,2);
    for(const x of [46,68,91,177,258,288,302]){
      const y=100-round(8*sin(x));
      r(x-2,y,5,124-y,ink);
      if(mountain){
        for(let i=0;i<3;i++)f([[x-11-i*2,y+6+i*7],[x,y-21+i*6],[x+11+i*2,y+6+i*7]],roof);
      }else{
        e(x,y,10,15,roof);e(x+4,y+8,13,10,roof);
      }
    }
    if(key==='alberta'){
      for(let i=0;i<48;i++){
        const x=round(49+i*97%253+5*sin(t+i*3)),y=round(lintel+(i*17+t*(8+i%4))%span);
        r(x,y,2,2,i%2?white:ice);
      }
    }else if(key==='musc'){
      for(let i=0;i<3;i++){
        const x=116+i*13,y=70-i*5,tip=round(3*sin(t*3+i));
        line(x-5,y+tip,x,y,ink);line(x,y,x+5,y+tip,ink);
      }
    }
  }
  function stage(d,t,office){
    const a=FarmPlacesArt.kit(d.canvas),{r,line,e,box,f,text}=a;
    const top=(216-d.canvas.height)/2,left=-(d.canvas.sixLeft||0);
    const w=d.canvas.width,end=left+w,bottom=top+d.canvas.height;
    const {coat,trim,short}=office;
    const lintel=round(20+top*.76);
    horizon(a,office,t,lintel);
    // Velvet and brass. The open center frames the distant quad on tall screens.
    for(const x of [32,320]){
      const start=x-22;
      box(start,lintel,44,139-lintel,coat,ink,trim);
      for(let j=0;j<5;j++){
        r(start+3+j*8,lintel+1,3,127-lintel,'#170e335e');
        r(start+6+j*8,lintel+1,2,127-lintel,'#fff7d11f');
      }
      box(start-4,113,52,14,brown,ink,honey);
      box(start-6,125,56,8,tan,ink,paper);
      box(start+3,67,38,6,honey,ink,trim);
      e(x,69,7,7,ink);e(x,69,6,6,honey);e(x,69,4,4,trim);r(x-2,66,3,2,white);
      box(start-4,lintel,52,17,brown,ink,honey);
      box(start-6,lintel+14,56,6,tan,ink,trim);
    }
    // Fill the extra width when a tablet sees beyond the side curtains.
    for(const [x,width] of [[left,12-left],[340,end-340]])if(width>0){
      r(x,lintel,width,132-lintel,coat);
      for(let i=0;i<width;i+=12)r(x+i,lintel,4,132-lintel,'#130f2955');
    }
    r(left,top,w,lintel-top+4,ink);r(left,lintel,w,3,trim);
    for(let i=0;i<4;i++){
      const x=32+i*72;
      for(let j=0;j<36;j++){
        const y=round(lintel+5+13*sin(PI*j/36));
        r(x+2*j,lintel+1,2,y-lintel,coat);r(x+2*j,y,2,2,trim);
      }
    }
    const label=short.toUpperCase(),half=label.length*4+17;
    const center=office.key==='void'&&lintel>0?140:176;
    box(center-half,lintel+7,2*half,23,coat,ink,trim);
    text(center,lintel+14,label,paper,2);
    for(const x of [center+7-half,center-7+half])e(x,lintel+18,2,2,trim);
    // Back rail, strip lights, boards and the skirt at the lip of the stage.
    r(left,122,w,19,brown);r(left,122,w,3,ink);r(left,125,w,2,trim);
    for(let i=left;i<end;i+=14)r(i,127,2,12,black);
    r(left,139,w,62,tan);r(left,138,w,2,ink);
    for(let i=-12;i<=12;i++)line(176+i*24,140,176+i*42,201,brown);
    for(const y of [146,156,170,188]){
      r(left,y,w,2,brown);r(left,y+2,w,1,'#ffda875d');
    }
    r(left,199,w,bottom-199,ink);r(left,200,w,4,honey);r(left,201,w,2,gold);
    if(bottom>210){
      r(left,207,w,bottom-207,coat);
      for(let i=left;i<end;i+=15){
        r(i,207,6,bottom-207,'#17102a57');r(i+7,207,2,bottom-207,'#fffdec1e');
      }
      const h=Math.min(102,bottom-210);
      f([[134,207],[218,207],[218,196+h],[176,207+h],[134,196+h]],ink);
      f([[136,207],[216,207],[216,194+h],[176,205+h],[136,194+h]],trim);
      f([[139,207],[213,207],[213,192+h],[176,202+h],[139,192+h]],coat);
      if(h>58){
        // Open book with a ribbon marker.
        for(const x of [151,177]){
          box(x,225,25,29,brown,ink,paper);r(x+2,224,21,26,paper);
          for(let i=0;i<4;i++)r(x+5,229+4*i,15,1,tan);
        }
        r(175,225,3,32,red);
      }
    }
  }
  function scene(d,t,office,student,drawHero,approved){
    const a=FarmPlacesArt.kit(d.canvas),{r,e,box,text}=a;
    e(101,170,25,5,'#140e2866');e(248,170,46,7,'#140e2866');
    d.save();d.translate(101,170);d.scale(3,3);
    drawHero(d,student,0,0,t,{face:'right',pose:approved?'win':'idle'});d.restore();
    d.drawImage(frame(office,t,false),161,23,174,150);
    // The last thing left on campus is a signature. Give the player the
    // same form back on the other side of the fight, with the hold lifted.
    const y=113+round(2*sin(t*2));
    box(143,y,45,49,paper,ink,white);r(148,y+6,31,3,office.coat);
    for(let i=0;i<4;i++)r(148,y+12+i*4,i===3?15:32,1,tan);
    const color=approved?'#116054':wine;
    box(140,y+29,51,13,paper,color);
    text(165,y+33,approved?'APPROVED':'ON HOLD',color);
  }
  // Each office throws something from its desk. Coordinates are local to
  // one projectile so the wave and the return volley use the same art.
  function token({d,r,e,f,line,box,text},{key,coat,trim},i,z,reply){
    const swing=sin(i+6*z);
    switch(key){
      case 'void':
        if(!reply){
          d.rotate(PI*z);hourglass({r,f,box},0,0);return;
        }
        // The marks are posted on shooting stars, highest grade first.
        line(2,-3,13,-21,trim,2);line(4,-1,16,-15,ice);
        f([[0,-12],[4,-5],[12,-4],[7,2],[8,10],[0,7],[-8,10],[-7,2],[-12,-4],[-4,-5]],gold);
        box(-5,-5,11,11,coat,ink);text(0,-2,'ABCDF'[i%5],white);return;
      case 'boone':
        if(reply)break;
        e(0,6,11,2,ice);e(0,3,8,5,ink);e(0,3,7,4,gold);
        e(-4,-2,5,5,ink);e(-4,-2,4,4,gold);r(-6,-4,2,2,ink);r(-11,-2,4,2,honey);
        e(2,2+round(2*swing),3,2,paper);return;
      case 'river':
        d.rotate(.4*swing);box(-10,-5,21,11,'#89c783',ink,paper);
        r(-8,-3,17,7,'#49836c');e(0,0,4,4,paper);text(0,-2,'1',coat);return;
      case 'chapel':
      case 'ecu':{
        const w=round(2+6*Math.abs(cos(10*z+i)));
        e(0,0,w+1,9,ink);e(0,0,w,8,key==='ecu'?gold:ice);e(0,0,w-1,7,key==='ecu'?honey:coat);
        if(w>4){
          if(key==='chapel')text(0,-2,reply?'2':'1',white);
          else{e(0,-1,4,4,paper);r(-2,1,5,3,paper);r(-3,-1,2,2,ink);r(1,-1,2,2,ink);}
        }
        return;
      }
      case 'elac':
        d.rotate(i+z*5);
        if(reply)for(let j=-2;j<=2;j++)box(4*j,-10+round(5*sin(i+j)),3,16,paper,brown);
        else{
          r(-8,-6,16,11,ink);r(-7,-5,14,9,white);line(-7,-5,0,0,coat);line(7,-5,0,0,coat);
          for(let j=-1;j<=1;j++)r(3*j,2,2,3,ink);
        }
        return;
      case 'ucsb':
        d.rotate(swing*.6);
        if(reply){
          e(0,0,11,8,ink);e(0,0,10,7,gold);e(0,0,8,5,coat);
          line(6,6,14,10,honey,2);
        }else{
          e(round(swing*4),6,3,3,ink);e(0,-2,7,7,ink);e(0,-2,6,6,honey);
          box(-9,1,19,5,gold,ink,paper);r(-4,-6,2,6,gold);
        }
        return;
      case 'waterloo':
        box(-7,-7,15,15,coat,ink,trim);text(0,-5,String(i%2),trim,2);return;
      case 'shanghai':
        for(const sign of [-1,1]){
          const y=sign*round(7+6*Math.abs(swing));
          box(-7,y-5,15,11,sign===1?teal:coat,ink,trim);
          line(-5,y,5,y,paper);r(-3,y-2,1,5,white);r(2,y-2,1,5,white);
        }
        return;
      case 'ilam':
        d.rotate(-.7+.2*swing);
        for(const c of [ink,ice]){
          const size=c===ink?4:2;
          line(-5,-10,-5,0,c,size);line(5,-10,5,0,c,size);
          line(-5,0,5,0,c,size);line(0,0,0,10,c,size);
        }
        for(const s of [-1,1])line(s*9,-10,s*round(10+swing*2),-3,gold,2);
        return;
      case 'gw':
        d.rotate(.18*swing);r(-2,4,5,10,ink);r(-1,4,3,9,tan);
        box(-9,-8,19,15,paper,ink,trim);text(0,-6,String(10-i),coat,2);return;
      case 'sonoma':
        if(reply){
          const dye=[teal,red,gold,ice][i%4];
          e(0,0,7,7,dye);e(6,-4,5,4,dye);e(-8,5,3,3,dye);r(-4,-4,4,2,paper);
        }else{
          d.rotate(i+z*5);r(0,-8,19,5,red);r(0,-8,19,1,peach);
          e(0,0,8,8,ink);e(0,0,7,7,red);e(0,0,4,4,paper);e(0,0,3,3,wine);
        }
        return;
      case 'miami':
        if(reply)break;
        for(const s of [-1,1]){
          const y=s*round(4+3*swing);
          line(-11,y,6,-s*4,ink,4);line(-11,y,6,-s*4,ice,2);
          e(7,s*4,5,5,ink);e(7,s*4,4,4,trim);e(7,s*4,2,2,coat);
        }
        e(0,0,2,2,ink);return;
      case 'alberta':
        d.rotate(i+z*3);
        for(let j=0;j<6;j++){
          d.rotate(PI/3);r(0,0,2,11,ice);line(0,5,4,8,white);line(0,5,-3,8,white);
        }
        e(0,0,3,3,white);return;
      case 'temple':
        d.rotate(swing*.7);
        f([[-7,6],[-3,-6],[6,-11],[7,-6],[4,-4],[6,-4],[1,3]],paper);
        line(-9,10,5,-9,coat,2);line(-9,10,-5,5,gold);return;
      case 'musc':
        box(-12,-8,25,16,ink,trim);
        line(-10,0,-4,0,trim);line(-4,0,-2,-6,trim);line(-2,-6,1,5,white);
        line(1,5,4,0,trim);line(4,0,10,0,trim);r(-10+round(z*19),-6,1,12,'#ffffff55');return;
    }
    d.rotate(i+z*4);
    if(i%2){
      box(-6,-8,13,16,paper,ink);r(-4,-6,9,2,coat);
      r(-4,-2,9,1,slate);r(-4,1,5,1,slate);r(1,3,3,3,red);
    }else{
      box(-7,-4,15,9,coat,ink,trim);
      line(-6,-3,0,2,trim);line(6,-3,0,2,trim);
    }
  }
  // Bracing specifically against Rubber Stamp returns it to the sender.
  function spell(a,event,p){
    const {a:u,effects,name,returned}=event,office=byId.get(u.id);
    if(!office)return false;
    const {d,r,e,box,text}=a,hero=effects[0].u;
    const q=Math.min(1,p/.46),b=Math.max(0,Math.min(1,(p-.46)/.38));
    const x0=u.x-42,y0=u.y-39,x1=hero.x,y1=hero.y-30;
    if(name==='Rubber Stamp'){
      const x=round(x0+(x1-x0)*q+(returned?(u.x-x1)*b:0));
      const y=round(y0+(y1-y0)*q-63*sin(q*PI)-(returned?41*sin(b*PI):0));
      const color=returned&&b?teal:red;
      if(p<.6||returned&&b<1){
        box(x-9,y-29,19,21,brown,ink,honey);e(x,y-29,14,8,ink);e(x,y-29,12,6,color);
        r(x-8,y-33,11,2,paper);box(x-25,y-13,51,12,brown,ink,honey);r(x-23,y-5,47,4,color);
      }
      if(p>.46){
        const cx=returned?181:x1,cy=returned?110:y1;
        d.save();d.translate(cx,cy);d.rotate(-.14);
        box(-35,-11,70,22,paper,color);text(0,-5,returned?'RETURNED':'DENIED',color,2);
        d.restore();
      }
    }else{
      const reply=name===office.retort,grades=reply&&office.key==='void',count=grades?5:reply?7:4;
      for(let i=0;i<count;i++){
        const z=Math.min(1,p/.46-i*(grades ? .115 : .065));
        if(z<0)continue;
        const x=round(x0+(x1-x0)*z+sin(2.4*i)*(b*56+3));
        const path=grades?y1-86*(1-z*z):y0+(y1-y0)*z-(18+i*6)*sin(z*PI);
        const y=round(path+cos(2.4*i)*(b*39+3));
        d.save();d.translate(x,y);d.globalAlpha*=Math.min(1,(1-p)*4);
        token(a,office,i,z,reply);d.restore();
      }
    }
    return true;
  }
  return {offices,install,draw,portrait,line,scene,stage,spell,isDean:id=>byId.has(id)};
})();
