/* Pixel architecture, measured from the middle of each front step. */
'use strict';
window.FarmPyongyangLandmarks=(()=>{
  const ink='#382d43',blue='#35516b',stone='#d8cfbd',lit='#fff2cf',shade='#a89896',
    gold='#ffd16c',red='#ce3542',pine='#26514c',deep='#49283a',rust='#844237',copper='#bf6d43',glint='#ffbc68';
  function start({d},x,y,w,h){
    d.save();d.translate(Math.round(x-w/2),Math.round(y-h));
  }
  function stairs({r},x,y,w){
    for(let i=0;i<3;i++){
      r(x+4-2*i,y+3*i,w-8+4*i,3,shade);
      r(x+4-2*i,y+3*i,w-8+4*i,1,lit);
    }
    r(x,y+9,w,1,ink);
  }
  function hotel(a,x,y,day){
    const {r,f,line,d}=a,glass=day>=20110714;
    start(a,x,y,142,155);
    // The two smaller fins interrupt the outline near the base.
    const edge=t=>Math.ceil(t*.29)+(t>=107?7:0);
    for(let v=4;v<145;v++){
      const w=edge(v),band=v%21<2;
      r(68-w,v,w*2+7,1,ink);
      r(69-w,v,2*w+4,1,band?blue:glass?'#b3dfe2':stone);
      if(v<14)continue;
      const u=w-3;
      r(71-u,v,u,1,glass?(band?'#4394ae':'#62bbcd'):(v%4?'#766a6c':shade));
      r(71,v,u,1,glass?(band?'#214465':'#25577e'):(v%4?'#504959':'#827475'));
      if(glass&&v>30){
        const streak=Math.round(v*.29);
        r(71-streak+4,v,3,1,'#dcffff8c');r(72-streak+9,v,1,1,'#dcffff7c');
        r(72+streak-5,v,2,1,'#4091b1');
        if(v>118)r(71-streak+9,v,streak*2-18,1,'#1e426550');
      }
    }
    for(const side of [-1,1]){
      line(71+side*38,114,71+side*38,106,ink,2);
      line(71+side*38,107,71+side*50,144,stone,2);
      line(71+side*38,107,71+side*47,143,blue);
      for(let i=6;i<37;i+=4)r(71+side*i,14+i*3.5,1,130-i*3.5,'#d7f7ff42');
    }
    r(68,29,6,112,blue);r(69,30,2,111,lit);r(72,31,1,110,'#baf9ff');
    for(let i=0;i<7;i++){
      const u=i+5,v=13+3*i;
      r(71-u,v,u*2,3,blue);r(71-u,v,u*2,1,lit);r(72,v+1,u-1,1,shade);
    }
    r(70,0,2,7,ink);r(68,5,6,2,ink);r(69,5,2,1,lit);r(67,9,8,2,blue);r(69,9,4,1,lit);
    // Broad, still shuttered approach to the unfinished hotel.
    f([[4,148],[17,139],[125,139],[138,148],[138,154],[4,154]],ink);
    r(12,144,118,8,stone);r(12,144,118,2,lit);r(13,147,116,3,blue);
    for(let u=15;u<130;u+=6)r(u,147,2,4,stone);
    r(43,138,56,15,ink);r(44,139,54,5,stone);r(44,139,54,2,lit);r(47,145,48,7,blue);
    for(let u=44;u<=95;u+=17)r(u,144,3,9,lit);
    r(28,152,86,3,shade);r(28,152,86,1,lit);
    d.restore();
  }

  // The portraits and bronze figures are fixed architectural features.
  function portrait({r,e,f,box},x,second){
    const hair=second?'#322838':'#666171',skin='#f0a16d',sun='#ffcf92',cheek='#d57451';
    box(x-21,51,42,48,shade,ink,lit);box(x-19,53,38,44,'#fbebc7','#905944',gold);
    f([[x-18,96],[x-18,88],[x-7,83],[x+6,83],[x+18,88],[x+18,96]],second?'#4c5436':blue);
    r(x-6,81,12,9,cheek);
    if(second){
      f([[x-8,82],[x,89],[x-3,94],[x-13,86]],'#8d804c');
      f([[x+8,82],[x,89],[x+4,94],[x+13,86]],'#75673b');
      r(x,89,1,7,ink);r(x+1,93,1,2,gold);
    }else{
      f([[x-8,82],[x,87],[x+7,82],[x+4,96],[x-4,96]],lit);
      f([[x-3,87],[x+3,87],[x+1,90],[x+3,96],[x-3,96],[x-1,90]],'#973741');
      f([[x-8,82],[x-4,96],[x-12,90],[x-10,89],[x-14,86]],ink);
      f([[x+8,82],[x+4,96],[x+12,90],[x+10,89],[x+14,86]],ink);
    }
    e(x,70,12,12,hair);e(x,second?64:66,second?12:11,second?8:7,ink);
    if(!second){r(x-9,60,6,2,'#918681');r(x+7,62,3,4,'#918681');}
    for(const s of [-1,1])e(x+11*s,74,2,4,cheek);
    e(x,74,11,12,cheek);e(x-1,73,10,12,skin);e(x-2,68,8,6,sun);
    if(!second)r(x-11,64,3,6,hair);
    else{
      e(x,76,11,10,cheek);e(x-1,76,10,9,skin);
      e(x,61,10,4,ink);r(x-8,61,4,1,hair);
      r(x-10,63,3,2,ink);r(x+7,63,3,2,ink);
    }
    for(const s of [-1,1]){
      const u=x+5*s;
      r(u-3,68,6,1,hair);
      if(!second)box(u-4,70,9,5,sun,ink);
      else r(u-2,71,4,1,rust);
      r(u-1,72,3,1,ink);r(u-3,76,6,2,'#ed855b');
    }
    if(!second)r(x-1,71,3,1,ink);
    r(x-1,76,3,1,cheek);r(x-4,79,9,3,rust);r(x-3,79,7,2,lit);
    r(x-5,78,1,2,rust);r(x+5,78,1,2,rust);
  }
  function square(a,x,y,day){
    const {r,d,f,line,box}=a;
    start(a,x,y,210,111);
    // The curved tile roofs of the Grand People's Study House rise above the tribune.
    function roof(cx,v,w){
      const l=cx-w/2,h=cx+w/2;
      box(l+13,v+10,w-26,22,blue,ink);
      for(let u=l+14;u<h-14;u+=8){r(u,v+13,3,18,lit);r(u+3,v+13,1,15,shade);}
      r(l+13,v+23,w-26,2,stone);
      f([[l,v+5],[l+15,v+7],[l+19,v],[h-19,v],[h-15,v+7],[h,v+5],[h-9,v+15],[l+9,v+15]],ink);
      f([[l+3,v+7],[l+16,v+8],[l+20,v+2],[h-20,v+2],[h-16,v+8],[h-3,v+7],[h-13,v+12],[l+13,v+12]],pine);
      for(let u=l+21;u<h-20;u+=3)line(u,v+3,u+Math.sign(u-cx)*3,v+11,'#519590');
      r(l+20,v+1,w-40,1,gold);r(l+11,v+13,w-22,1,'#b05034');
    }
    roof(37,17,74);roof(173,17,74);roof(105,0,124);
    box(2,34,206,71,stone,ink,lit);
    r(3,38,204,9,blue);r(3,38,204,3,ink);r(2,48,206,2,shade);
    for(let u=7;u<208;u+=14)r(u,38,3,10,shade);
    for(let v=54;v<102;v+=8){
      r(3,v,204,1,'#ac999335');
      for(let u=v%16<8?8:19;u<207;u+=22)r(u,v,1,8,'#ac999335');
    }
    for(const u of [3,152]){
      r(u,54,55,5,shade);
      for(let j=2;j<53;j+=7)r(u+j,55,5,3,blue);
    }
    if(day>=20120413){portrait(a,82,false);portrait(a,128,true);}else portrait(a,105,false);
    for(const s of [-1,1]){
      for(let i=0;i<4;i++){
        const u=105+s*(95-i*12),v=69+i*7;
        box(u-9,v,18,38-i*7,shade,ink,lit);r(u-6,v+1,9,33-i*7,stone);
        r(u-7,v-6,14,6,pine);r(u-5,v-8,10,5,'#528252');
      }
    }
    stairs(a,44,101,122);d.restore();
  }
  function bronze({r,e,f,d,line},u,second){
    d.save();d.translate(u,102);
    for(const s of [-1,1]){
      const j=s>0?2:-12;
      r(j,-45,11,44,deep);r(j+1,-41,7,40,rust);r(j+2,-39,2,35,copper);
      r(j+2,-33,1,26,glint);r(j-2,-3,15,4,deep);r(j,-3,9,1,copper);
    }
    if(!second){
      f([[-10,-69],[-20,-73],[-29,-88],[-36,-86],[-28,-67],[-12,-56]],deep);
      f([[-11,-68],[-21,-72],[-30,-86],[-34,-85],[-24,-68],[-10,-60]],rust);
      line(-31,-85,-22,-72,glint,2);line(-23,-72,-13,-67,copper,3);
      f([[-28,-88],[-32,-99],[-34,-98],[-34,-94],[-38,-99],[-40,-97],[-35,-86]],deep);
      line(-38,-97,-34,-88,copper,2);line(-34,-86,-29,-88,glint);
    }else{
      f([[-8,-67],[-17,-62],[-20,-48],[-19,-30],[-12,-31]],deep);
      r(-18,-54,4,22,copper);r(-18,-50,1,14,glint);r(-18,-36,4,2,rust);
    }
    f([[9,-66],[15,-63],[22,-48],[15,-35],[11,-34]],deep);
    f([[12,-64],[20,-49],[14,-40]],rust);line(14,-46,19,-50,copper,2);
    f([[-6,-70],[6,-70],[14,-64],[17,-24],[10,-23],[7,-41],[-6,-41],[-12,-21],[-20,-23],[-14,-63]],deep);
    f([[-5,-69],[5,-69],[12,-64],[14,-30],[7,-46],[-6,-43],[-13,-23],[-18,-24],[-13,-62]],rust);
    const coat=second?-39:-45;
    f([[-9,-65],[-1,-69],[5,-66],[6,coat],[-7,coat]],copper);
    line(-13,-61,-17,-26,copper,3);line(-13,-59,-17,-29,glint);
    line(8,-65,12,-41,copper,2);line(9,-61,12,-43,glint);
    line(-9,-65,-2,-58,deep);line(5,-66,-2,-58,deep);line(-2,-58,-2,coat,rust);
    for(let v=-54;v<coat;v+=5)r(-4,v,1,2,glint);
    if(!second){r(-3,-68,4,3,deep);r(-2,-65,2,6,deep);}
    else r(-6,-42,12,2,rust);
    e(0,-75,7,9,deep);e(-1,-75,6,7,rust);e(-2,-75,4,6,copper);
    e(0,-81,6,second?4:3,deep);r(-4,-82,6,1,copper);
    r(-5,-78,7,1,glint);r(-6,-76,5,2,deep);r(0,-76,5,2,deep);
    r(-3,-76,2,1,glint);r(0,-76,2,1,copper);r(-2,-74,1,2,glint);
    r(-4,-71,6,1,deep);r(-3,-70,4,1,glint);d.restore();
  }
  function mansu(a,x,y,day){
    const {r,f,line,d,box}=a;
    start(a,x,y,206,126);
    box(3,34,200,64,stone,ink,lit);
    for(const v of [39,49]){
      r(4,v,198,5,blue);r(4,v,198,2,ink);
      for(let u=7;u<203;u+=13)r(u,v,3,5,shade);
      r(2,v-2,202,2,lit);
    }
    // Snow-covered Paektu mosaic behind the figures.
    box(29,56,148,36,'#f9c28e',shade,lit);
    const peaks=[[30,79],[53,74],[65,67],[76,70],[96,59],[108,61],[120,58],[141,69],[149,67],[163,74],[176,76]];
    f([...peaks,[176,90],[30,90]],'#80929c');
    for(let i=1;i<peaks.length-1;i++){
      const [u,v]=peaks[i],s=u<103?-1:1;
      f([peaks[i-1],[u,v],[u+s*8,v+11],[u-2,v+4],[u+s*5,v+13],[u-s*5,v+5]],lit);
      line(u,v+8,u+s*18,v+14,stone,2);
    }
    r(4,94,198,6,pine);
    for(const s of [-1,1]){
      const u=103+91*s;
      r(u,36,2,63,ink);r(u-1,35,4,3,gold);
      f([[u,39],[u-11*s,43],[u-22*s,40],[u-27*s,45],[u-26*s,80],[u-14*s,85],[u,77]],'#8c2638');
      f([[u,39],[u-11*s,43],[u-21*s,42],[u-16*s,76],[u-5*s,72]],red);
      line(u-s*4,42,u-s*6,65,'#fc6640',2);
      for(let i=0;i<7;i++){
        const b=u-s*i*5,v=81-i%3*4;
        a.e(b,v,2,3,deep);r(b-2,v+2,6,94-v,deep);r(b-2,v,2,2,glint);r(b-2,v+4,2,7,copper);
      }
    }
    const pair=day>=20120413;
    bronze(a,pair?78:103,false);
    if(pair)bronze(a,131,true);
    box(40,103,126,15,stone,ink,lit);
    r(44,104,118,2,shade);r(45,106,116,1,lit);
    stairs(a,3,116,200);
    for(let i=0;i<32;i++){
      const u=42+i*4,v=113+(i*5%3);
      r(u-1,v,5,3,pine);r(u,v-2,3,3,[red,'#e66a78',gold,lit][i%4]);
    }
    d.restore();
  }

  function juche(a,x,y){
    const {r,f,e,d,line,box}=a;
    start(a,x,y,118,158);
    for(let i=0;i<14;i++){
      const w=11+Math.floor(i*.8),v=25+i*8;
      r(59-w,v,2*w,8,blue);r(60-w,v,w,7,stone);r(59,v,w-1,7,shade);
      r(63-w,v,2*w-8,7,'#7e7b87');r(64-w,v,2*w-10,1,shade);
      r(55+w,v,2,7,blue);
    }
    // Gold 주체 characters, drawn on the same pixel grid as the stone.
    for(const [off,c] of [[1,deep],[0,gold]]){
      const u=52+off,v=39+off;
      r(u+1,v,10,2,c);line(u+5,v+1,u+1,v+4,c,2);line(u+6,v+1,u+10,v+4,c,2);
      r(u,v+7,13,2,c);r(u+5,v+9,2,4,c);
      r(u+2,v+22,3,1,c);r(u,v+24,7,2,c);
      line(u+3,v+26,u,v+31,c,2);line(u+3,v+26,u+5,v+30,c,2);
      r(u+6,v+27,3,2,c);r(u+8,v+22,1,12,c);r(u+11,v+21,2,14,c);
    }
    e(59,23,12,4,ink);e(59,24,10,2,gold);
    f([[50,23],[45,16],[51,7],[51,12],[58,4],[66,0],[63,8],[71,5],[69,12],[73,15],[68,23]],'#a8273e');
    f([[51,22],[48,16],[56,11],[61,4],[60,13],[68,9],[67,15],[71,16],[65,22]],'#f5492f');
    f([[55,21],[53,17],[58,12],[57,18],[65,13],[63,18],[66,17],[61,21]],'#ffad3e');
    box(11,126,96,18,shade,ink,lit);box(5,141,108,8,stone,ink,lit);
    for(let u=14;u<107;u+=8)r(u,128,3,12,stone);
    // Worker, intellectual and farmer lift hammer, brush and sickle.
    for(const s of [-1,1,0]){
      const u=59+s*15,v=s?109:100;
      line(u,v+8,59-s*4,90,deep,5);line(u,v+9,59-s*4,90,copper,2);
      e(u,v,5,6,deep);e(u-1,v,3,4,copper);r(u-4,v-4,8,3,deep);r(u-3,v,5,1,rust);
      f([[u-7,v+6],[u,v+4],[u+7,v+6],[u+10,140],[u-10,140]],deep);
      f([[u-5,v+7],[u+4,v+6],[u+8,137],[u+1,128],[u-6,137]],rust);
      line(u-5,v+8,u-7,135,copper,2);line(u+3,v+8,u+6,134,copper);
      r(u-5,v+14,10,1,deep);r(u-4,v+7,5,1,glint);
      if(s)line(u+s*5,v+6,u+s*11,130,deep,4);
    }
    r(57,82,4,15,deep);f([[59,74],[63,81],[59,86],[55,81]],copper);
    line(41,83,70,97,deep,3);line(41,83,70,97,copper);
    f([[32,84],[45,77],[49,82],[36,89]],deep);line(33,84,44,78,copper,2);
    line(49,96,77,82,deep,3);line(49,96,77,82,copper);
    f([[67,77],[77,79],[82,84],[81,90],[76,93],[79,87],[76,83]],rust);
    stairs(a,0,148,118);d.restore();
  }
  function arch(a,x,y){
    const {d,r,f,e,line,box,text}=a;
    start(a,x,y,160,132);
    // Leave the opening transparent so the road and sky continue through it.
    const dusk='#72616a',ivory='#f4e1c4';
    for(let v=48;v<132;v++){
      const gap=radius=>Math.round(Math.sqrt(Math.max(0,radius**2-Math.min(0,v-88)**2)));
      for(const s of [-1,1]){
        const span=(u,w,c)=>r(s===1?80+u:80-w,v,w-u,1,c);
        span(gap(16),53,ink);span(gap(17),25,blue);span(gap(19),25,dusk);
        span(gap(22),53,v%6?shade:dusk);span(gap(23),34,ivory);
        span(gap(29),35,v%6?stone:shade);
      }
    }
    // Two rows of 35 carved azaleas.
    for(const radius of [25,28])for(let i=0;i<35;i++){
      const theta=(i+.5)*Math.PI/35,u=80+Math.cos(theta)*radius,v=88-Math.sin(theta)*radius;
      r(u-1,v,3,1,shade);r(u,v-1,1,3,shade);r(u,v,1,1,lit);
    }
    for(const side of [-1,1]){
      const u=80+side*42;
      box(u-13,49,26,80,ivory,dusk,lit);
      r(u-12,51,3,76,lit);r(u+9,51,3,76,shade);
      for(let v=57;v<128;v+=7)r(u-12,v,24,1,'#ab878544');
      text(u,69,side===1?'1945':'1925',rust);
      // Cast reliefs beneath each date.
      e(u,96,8,7,shade);e(u,97,8,7,ivory);
      for(let i=0;i<6;i++){
        const b=u+(i-3)*3+1,t=98+Math.abs(i-2)*2;
        line(b,t+4,b+side*3,t-4,deep,2);
        r(b-1,t-2,3,3,deep);r(b-1,t-2,2,1,glint);
        r(b-1,t+1,4,20-i%3,deep);r(b-1,t+2,2,13,copper);r(b-1,t+3,1,4,glint);
      }
      box(u-10,119,21,4,shade,ink,lit);
      box(u-16,124,32,8,stone,dusk,lit);r(u-16,129,32,2,shade);
    }
    box(25,29,110,27,stone,ink,lit);
    box(52,36,56,18,dusk,blue,shade);
    for(let u=56;u<106;u+=3)r(u,41,1,10,shade);
    for(const u of [38,122]){
      box(u-13,32,26,25,stone,dusk,ivory);box(u-7,39,14,16,ink,shade);
      for(let j=-6;j<=6;j+=4)r(u+j,40,1,14,dusk);
      box(u-18,52,36,6,stone,ink,lit);r(u-16,58,32,2,dusk);
    }
    // Projecting eaves and the deep shadow of the stone brackets.
    f([[8,19],[152,19],[135,37],[25,37]],dusk);
    for(let i=0;i<32;i++){
      const u=17+i*4;
      line(u,21,80+(u-80)*.83,35,ink,2);line(u,21,80+(u-80)*.83,32,shade);
    }
    for(const [left,v,h] of [[36,0,7],[26,6,9],[7,14,9]]){
      const w=160-2*left;
      box(left,v,w,h,stone,dusk,lit);r(left+1,v+h-3,w-2,2,shade);
      for(let i=left+9;i<160-left;i+=10)r(i,v+2,1,h-5,'#aa918255');
    }
    d.restore();
  }

  // The view to the west from the Juche Tower. The two museums frame
  // the long axis from the river to the green roofs of the Study House.
  function deck(a,day){
    const {r,f,e,box,line}=a,noise=FarmArt.noise;
    a.fade(0,48,['#649dcc','#80bed9','#add5da','#fed591','#f5bb8d']);
    e(41,16,9,9,'#fff2be');
    for(const u of [3,48,131,185]){
      const v=5+u%13;
      e(u,v,16,1,'#fff6d787');r(u-23,v+2,54,1,'#fff6d787');
    }
    for(let u=0;u<218;u++){
      const y=Math.round(21+Math.sin(u/17)*4+Math.sin(u/7)*2+Math.cos(u/3));
      r(u,y,1,34,'#8aa1ad');r(u,27+Math.cos(u/10)*4,1,37,'#638497');
    }
    for(let row=0;row<3;row++)for(let u=-3;u<218;){
      const n=noise(u,row),w=5+n%6,v=34+10*row-n%11;
      r(u,v,w,22,['#b5b8b6','#dbbcaa','#e2cfa9'][n%3]);r(u+w-3,v,3,22,'#657d8d');
      r(u,v,w,1,lit);
      for(let j=v+2;j<v+21;j+=3)r(u+1,j,w-4,1,'#84929a');
      u+=w+1;
    }
    if(day>=19870828){
      f([[158,46],[170,8],[173,8],[185,46]],blue);
      f([[158,46],[170,8],[172,8],[172,46]],day>=20110714?'#8bc0cc':shade);
      for(let i=0;i<4;i++)r(168-i,10+2*i,7+2*i,1,blue);
      r(171,5,1,4,blue);
    }
    r(0,60,218,38,'#558270');
    f([[83,58],[135,58],[175,96],[43,96]],'#ddbaa2');
    for(let u=88;u<=130;u+=7)line(u,62,109+(u-109)*2,96,'#c89c89');
    for(const y of [65,69,74,80,87])r(142-y,y,54+2*(y-60),1,'#f8cfad');
    for(const [u,v,w] of [[83,41,16],[135,41,16],[109,30,22],[109,43,26]]){
      box(u-w+4,v+6,2*w-8,12,blue,ink,lit);
      for(let i=u-w+5;i<u+w-4;i+=4)r(i,v+7,2,10,lit);
      f([[u-w,v+3],[u-w+7,v+4],[u-w+10,v],[u+w-10,v],[u+w-7,v+4],[u+w,v+3],[u+w-3,v+8],[u-w+3,v+8]],pine);
      for(let j=11-w;j<w-9;j+=3)line(u+j,v+1,u+j+Math.sign(j)*2,v+6,'#457776');
      line(u-w+10,v,u+w-10,v,gold);r(u-w+4,v+6,2*w-8,1,'#569888');
    }
    for(let i=0;i<3;i++)r(88-i*2,61+i*2,42+i*4,1,lit);
    for(const s of [-1,1]){
      const x=109+s*73;
      f([[x-27,59],[x+27,59],[x+24-s*16,47],[x-24-s*16,47]],'#718286');
      for(let j=-23;j<27;j+=4)line(x+j,58,x+j-s*14,48,'#829291');
      box(x-27,59,54,23,stone,shade,lit);
      for(let u=x-24;u<x+25;u+=5){r(u,63,3,16,blue);r(u-1,63,1,16,lit);}
      r(x-26,69,52,1,stone);r(x-26,80,52,2,lit);
      for(let j=0;j<10;j++){
        const u=x-30+j*7,v=84+noise(j,s)%4;
        e(u,v,6,4,pine);e(u-1,v-2,4,3,'#809a53');
      }
      const u=109+s*37;
      r(u,72,1,17,ink);r(u,72,9,5,red);r(u,73,7,1,'#ff6955');
    }
    r(0,90,218,7,blue);r(0,90,218,1,lit);r(0,95,218,1,stone);
    r(151,87,13,6,ink);r(151,87,13,4,lit);r(152,88,11,2,blue);r(151,91,13,1,red);
    a.fade(97,164,['#537d91','#4b96ac','#429ab4','#3787a8','#297694']);
    for(let i=0;i<220;i++){
      const v=98+noise(i,4)%58,u=noise(i,8)%218;
      r(u,v,2+i%9,1,Math.abs(u-39)<(v-70)/4?'#ffdf9daa':i%3?'#c4e6e76b':'#245e8699');
    }
    // A river ferry passing a small sailboat.
    line(51,125,28,129,'#e1faf6');line(50,125,35,123,'#b5e5ea');
    e(64,126,17,1,blue);f([[50,122],[80,122],[76,126],[51,126]],ink);
    r(53,118,21,4,lit);r(52,122,26,1,red);
    for(let x=54;x<73;x+=3)r(x,119,2,2,blue);
    r(59,115,9,3,lit);r(61,113,3,2,red);r(65,116,2,1,blue);
    line(149,111,170,114,'#c4e6e7');r(132,111,18,1,blue);
    f([[131,108],[148,108],[146,111],[135,111]],ink);
    r(140,96,1,12,blue);f([[139,96],[139,107],[132,107]],lit);f([[142,99],[147,107],[142,107]],gold);
    for(let x=12;x<218;x+=48){
      box(x,142,8,28,blue,ink,lit);r(x+1,149,2,15,shade);
      e(x+4,139,5,5,ink);e(x+4,139,4,4,copper);r(x+2,136,3,2,gold);
    }
    r(0,143,218,7,ink);r(0,144,218,3,copper);r(0,144,218,1,gold);
    r(0,158,218,3,ink);r(0,158,218,1,shade);
  }
  return {hotel,mansu,juche,square,arch,deck};
})();
