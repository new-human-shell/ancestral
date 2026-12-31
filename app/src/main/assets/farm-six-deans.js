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
    'I can hear a duck on that recording. Where’s his release?',
    'How do I get a duck to sign a release?',
    'I’d suggest a little bread. Blue ink, please.',
    'Oh, for God’s sake. He’s tenured. He can do whatever he wants.');
  appoint(55,'river','Cape Fear','The Bursar','#1c517d','#5ccfee','Overdraft','Past Due',
    'There’s a replacement fee for that tape.',
    'It’s right here.',
    'Yes. We’ll have to replace it when you take it.',
    'Keep the receipt. It’s the only copy I have.');
  appoint(56,'elac','East LA','The Registrar','#265743','#ffc948','Fetch','Shred Transcript',
    'Santa Barbara sent your transcript back. It’s got teeth marks.',
    'I gave it to you in a sealed envelope.',
    'I had to get the envelope open, Mei.',
    'I’ll walk this one up myself. Where’s my leash?');
  appoint(57,'ucsb','UC Santa Barbara','The Provost','#244881','#ffd24a','Noise Complaint','Rope Them In',
    'I have six complaints about the bells on your tape.',
    'I paused it two minutes ago. That’s the tower.',
    'Then turn the tower down.',
    'All right. I’ll have a word with the tower.');
  appoint(58,'waterloo','Waterloo','The Chancellor','#242436','#ffca36','Prerequisite','Stack Overflow',
    'The computer says you’re one course short.',
    'Scroll down.',
    'I’ve been using this system since before you were born.',
    'Oh. The little wheel.');
  appoint(59,'chapel','Chapel Hill','The Comptroller','#4585bb','#bce5ff','Late Fee','Charge Again',
    'That reel is nineteen years overdue.',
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

  function install({waves,foes}){
    for(const {id,number,title,move,retort} of Object.values(offices)){
      waves[number]=[[id,136,16]];
      foes[id]=[title,101,[[move,.88,'one',12],['Rubber Stamp',1.92],[retort,1.09]]];
    }
  }

  const ink='#18152c',black='#302839',shade='#45374e',paper='#fff2cb',white='#fffcf0',
    gold='#ffca58',honey='#df8536',red='#e54b46',wine='#772437',teal='#3ca7b1',ice='#a6dffe',
    sky='#608eb5',slate='#40516b',brown='#743b31',tan='#b87148',peach='#f7b578';
  const {round,sin,cos,PI}=Math;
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
    if(k==='ucsb'){
      for(let q=0;q<3;q++)line(9+q,-17,16+q,-7,ink,2);
      for(let q=0;q<3;q++)line(9+q,-17,16+q,-7,gold);
      e(16,-13,6,8,ink);e(16,-13,5,7,honey);e(16,-13,4,6,ink);e(16,-13,3,5,gold);e(16,-13,2,4,coat);
    }else if(k==='boone'){
      line(12,-3,17,-32,ink,4);line(12,-3,17,-32,tan,2);
      e(17,-32,3,3,ink);e(17,-32,2,2,gold);r(16,-33,2,1,white);
      box(11,-14,6,5,peach,ink,paper);
    }
    d.save();d.translate(cast?-2:0,nod);
    if(['boone','ucsb','ecu'].includes(k)){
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
  function line(office,who,index,args,t){
    const student=index===1;
    const pane=FarmSpeech.line(args.controls,[student?who:office.title,office.lines[index]],args.portrait,t);
    // The field and the dialogue window agree on who is facing whom.
    pane.dataset.side=student?'left':'right';
    if(!student){
      const icon=Object.assign(document.createElement('canvas'),{width:48,height:48});
      icon.getContext('2d').drawImage(frame(office,t,false),-5,-1);
      pane.prepend(icon);
    }
  }
  // From the stage the campus is seen in elevation, not from overhead.
  function horizon({r,f,e,line},office,t,lintel){
    const key=office.key,mountain=key==='boone'||key==='ilam'||key==='sonoma';
    const shore=['river','miami','ucsb','shanghai'].includes(key);
    const span=122-lintel;
    for(const [i,c] of ['#4c588e','#736994','#a37893','#cf9290','#f6bc85','#fdd089'].entries()){
      r(0,lintel+Math.floor(i*span/6),352,Math.ceil(span/6)+1,c);
    }
    const sun=round(lintel+span*.62);
    e(129,sun,22,22,'#ffe2a83f');e(129,sun,16,16,'#ffeda9');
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
    box(176-half,lintel+7,2*half,23,coat,ink,trim);
    text(176,lintel+14,label,paper,2);
    for(const x of [183-half,169+half])e(x,lintel+18,2,2,trim);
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
  // Bracing specifically against Rubber Stamp returns it to the sender.
  function spell(a,event,p){
    const {a:u,effects,name,returned}=event,office=byId.get(u.id);
    if(!office)return false;
    const {d,r,e,line,box,text}=a,hero=effects[0].u;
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
      const count=name===office.move?4:8;
      for(let i=0;i<count;i++){
        const z=Math.max(0,q-i*.035),dx=sin(3*i),dy=cos(3*i);
        const x=round(x0+(x1-x0)*z+dx*(b*70+4));
        const y=round(y0+(y1-y0)*z-(18+i*6)*sin(z*PI)+dy*(b*44+4));
        d.save();d.translate(x,y);d.rotate(i+z*4);
        if(i%2){
          box(-6,-8,13,16,paper,ink);r(-4,-6,9,2,office.coat);
          r(-4,-2,9,1,slate);r(-4,1,5,1,slate);r(1,3,3,3,red);
        }else{
          box(-7,-4,15,9,office.coat,ink,office.trim);
          line(-6,-3,0,2,office.trim);line(6,-3,0,2,office.trim);
        }
        d.restore();
      }
    }
    return true;
  }
  return {offices,install,draw,line,scene,stage,spell,isDean:id=>byId.has(id)};
})();
