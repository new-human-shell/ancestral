/* Wall views from the long blue couch and from the glassed-in sunroom.
   South looks back towards the front door. The stairs are on the west. */
'use strict';
window.FarmWallsLiving=(room,side,k)=>{
  if(room!=='living'&&room!=='sunroom')return false;
  const {r,e,line,frame,pic,door,win,hit,text,screen,christmas}=k;
  const ink='#352332',dark='#1f1c2a',navy='#26324e',slate='#425775',lake='#2e7285',sky='#7fbbcf',
        ivory='#edd3ad',paper='#fff4cf',white='#fffbe8',stone='#a88c7b',pearl='#ded5c6',steel='#75808e',
        oak='#734037',bark='#552f30',cedar='#ac5c34',tan='#d18a4d',gold='#ffc358',ginger='#f2943b',
        pine='#164130',moss='#337041',leaf='#679c4b',lime='#b2cd61',aqua='#68cfc9',
        ruby='#98213c',red='#e34742',rose='#f2a593',lilac='#9677c8',shade='#4e2e4733';
  // The same little woven threads and lights stay put when the view turns.
  let seed=4959;
  const roll=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;};
  const rainbow=[red,ginger,gold,leaf,aqua,slate,lilac];
  const bulbs=['#ff4349','#ffca53','#56fff1','#ffe997','#5b97ff','#ff86cc','#92fd64'];
  const path=(coords,c)=>{
    for(let j=2;j<coords.length;j+=2)line(coords[j-2],coords[j-1],coords[j],coords[j+1],c);
  };
  function star(x,y,d,c){
    for(let j=0;j<5;j++){
      const a=j*Math.PI*.4;
      line(x,y,x+Math.round(Math.sin(a)*d),y-Math.round(Math.cos(a)*d),c);
    }
    e(x,y,Math.ceil(d*.49),Math.ceil(d*.49),c);
  }
  function glow(x,y,c){
    e(x,y,4,4,c+'2d');e(x,y,2,2,c+'61');e(x,y,1,1,c);r(x,y,1,1,white);
  }
  function greens(x,y,d){
    e(x,y,d,2,shade);frame(x-8,y-16,17,16,lake,navy);
    r(x-6,y-15,4,13,sky);r(x-10,y-17,21,4,pine);r(x-9,y-16,19,2,aqua);
    for(let j=0;j<11;j++){
      const u=x+Math.round((j-5)*d/6),v=y-20-Math.round((1-Math.abs(j-5)/5)*d)-(j%2)*5;
      line(x,y-17,u,v,pine);e(u,v,4,7,pine);e(u-1,v-1,3,6,[moss,leaf,moss][j%3]);
      line(u+1,v+2,u-2,v-4,j%3?leaf:lime);
    }
  }
  function lamp(x,y,floor){
    const h=floor?88:22;
    e(x,y,12,2,shade);e(x,y-2,10,3,bark);r(x-2,y-h,5,h-2,bark);r(x-1,y-h,2,h-2,tan);
    if(!floor){e(x,y-8,8,7,lake);e(x-3,y-10,2,3,sky);}
    const b=y-h;
    e(x,b-3,Math.min(x,26),27,'#ffc84a28');e(x,b-6,19,23,'#fff2994d');
    for(let i=0;i<19;i++){
      const w=(floor?15:10)+(floor?-1:1)*Math.floor(i/4);
      r(x-w,b-18+i,2*w+1,1,i===0||i===18?tan:gold);r(x-w+2,b-18+i,2*w-4,1,ivory);
      r(x-w+4,b-18+i,w,1,paper);
    }
    r(x-5,b-1,11,2,white);
  }
  function fireplace(){
    frame(143,74,101,67,ivory,stone);r(145,76,97,8,paper);
    for(const x of [145,228]){
      frame(x,85,14,54,paper,stone);r(x+2,88,10,49,ivory);r(x+3,89,1,47,white);
      r(x-1,86,16,3,white);r(x-1,134,16,5,paper);
    }
    frame(159,91,69,48,oak,ink);frame(161,92,65,45,dark,stone);
    for(let y=94;y<99;y+=2)r(163,y,61,1,'#574049');
    frame(163,100,61,36,'#281c26',tan);
    for(let i=0;i<4;i++)r(164,104+i*8,59,1,'#452634');
    for(let j=0;j<7;j++){
      const x=175+j*6,y=124-(j%3)*4;
      e(x,124,5,6,ruby);e(x,y,2,6,'#cb4d2c');e(x,123,3,4,ginger);r(x,120,1,6,gold);
    }
    for(const y of [126,131])for(const x of [168,194]){
      r(x,y,26,5,bark);r(x+2,y+1,22,1,cedar);e(x+1,y+2,2,2,tan);r(x+1,y+2,1,1,bark);
    }
    r(164,134,59,2,ink);r(140,137,107,5,stone);r(141,137,105,3,paper);
    frame(140,69,107,9,tan,oak);r(141,70,105,5,paper);r(143,74,101,2,ivory);
    // Small flowers, birds and stems in the tapestry.
    frame(168,10,53,45,'#274a47',oak);r(170,12,49,41,'#44564c');
    for(let i=0;i<32;i++){
      const x=174+roll(41),y=15+roll(32);
      line(x,y,x+2,y+4,moss);
      if(i%2){e(x,y,2,2,i%3?ivory:rose);r(x,y,1,1,cedar);}
      else e(x,y,2,1,leaf);
    }
    e(196,32,6,4,navy);e(200,29,3,3,sky);r(202,29,3,1,gold);
    path([188,39,195,31,188,32,183,27,193,29],sky);
    hit('mantel',161,8,61,45);
    if(christmas){
      // Alternating wire stars and snowmen, then a single hanging stocking.
      for(let j=0;j<8;j++){
        const x=150+j*12,y=63;
        if(j%2){
          e(x,y-4,4,4,paper);r(x-4,y-8,9,2,red);r(x-2,y-10,5,2,ruby);e(x,y+2,5,5,ivory);
        }else star(x,y,7,gold);
        e(x,y,4,4,cedar);e(x,y,3,3,j===5?rose:ivory);
        r(x-1,y-2,3,4,'#e8a070');r(x-2,y-2,5,1,j%3?ink:oak);r(x-2,y+2,5,1,j%2?navy:ruby);
        hit('portrait-'+j,x-6,53,12,16);
      }
      for(let j=0;j<98;j++){
        const u=145+j,v=69+j%2;
        r(u,v-1,1,3,j%2?pine:moss);
        if(j%7===0){line(u,v+2,u,v+6,oak);glow(u,v+7,j%3?'#ffcc58':'#ff8950');}
      }
      for(const [x,y,c] of [[155,90,gold],[169,86,tan],[181,89,moss],[215,87,stone],[232,86,ginger]]){
        line(x,75,x,y,cedar);e(x,y,4,5,oak);e(x,y-1,3,4,c);r(x-2,y-3,2,2,white);
      }
      for(let j=0;j<24;j++){
        const x=195-Math.floor(j/4);
        r(x,79+j,16,1,j<6?white:ruby);r(x+2,79+j,11,1,j<6?ivory:red);
      }
      e(192,103,11,6,ruby);e(185,103,5,5,paper);star(198,93,4,paper);
      hit('stocking',182,78,30,33);
    }else{
      for(let i=0;i<5;i++)pic('portrait-'+i,149+i*19,54,14,15);
    }
    hit('mantel',142,111,102,31);
  }
  function whale(){
    path([35,33,51,12,72,28],oak);
    e(57,34,22,9,bark);e(60,32,20,10,oak);
    for(let i=0;i<12;i++)r(27+i,23+i,5+Math.floor(i/2),5,oak);
    e(26,23,8,3,oak);e(32,20,7,3,oak);line(19,18,22,22,oak);line(24,22,33,19,tan);
    for(let i=0;i<7;i++)r(56-i,40+i,6-Math.floor(i/2),1,bark);
    e(70,32,2,2,ink);r(70,31,1,1,white);r(72,37,7,1,ivory);
    if(christmas){
      for(let i=0;i<12;i++)r(72+Math.floor(i/3),15+i,2+i,1,red);
      line(74,15,70,19,ruby);e(70,19,2,2,white);line(72,24,87,27,paper);line(72,25,87,28,paper);
    }
    hit('whale',18,10,72,38);
  }
  function televisions(){
    frame(12,98,82,43,'#352733',dark);
    for(let i=0;i<3;i++){
      const x=15+i*26;
      frame(x,104,24,33,dark,ink);
      if(i===0)for(let j=0;j<5;j++)r(x+3+j*4,112+j%2*2,3,21,[ivory,steel,slate,oak,pearl][j]);
      else {r(x+2,112,20,6,navy);r(x+4,114,7,1,steel);r(x+17,114,3,1,aqua);}
    }
    frame(7,50,92,51,navy,dark);r(9,51,88,1,steel);r(51,99,5,1,white);
    screen('tv',10,53,86,44);
    if(christmas)for(let j=0;j<80;j++){
      const x=14+j,y=101+Math.round(2*Math.sin(j*.2));
      r(x,y-1,1,4,j%3?pine:leaf);if(j%8===1)r(x,y,2,2,gold);
    }
    frame(102,69,36,27,dark,ink);r(104,71,32,22,navy);line(105,84,116,72,slate);r(117,96,6,5,dark);
    r(101,100,38,4,dark);r(104,121,33,3,ink);
    for(const x of [104,134])r(x,104,3,36,dark);
    frame(110,111,21,10,navy,dark);frame(115,105,11,9,steel,dark);r(117,106,7,6,ruby);r(119,108,4,2,gold);
    r(113,116,5,2,steel);r(124,116,2,2,red);
    hit('small-tv',102,68,37,36);hit('retron',106,104,28,19);
    pic('mom',106,23,27,25);
  }
  function coffeeTable(){
    for(const x of [20,88])r(x,134,5,9,bark);
    frame(12,128,90,11,oak,ink);r(13,129,88,5,cedar);r(14,134,86,2,tan);
    for(let j=0;j<3;j++){r(18,126-j*3,22,3,j%2?slate:red);r(20,126-j*3,19,2,paper);}
    r(18,119,23,2,gold);hit('harry',15,116,26,15);
    frame(43,109,35,24,red,ruby);frame(48,105,25,5,red,ruby);r(51,107,19,2,ink);
    frame(45,111,31,20,navy,dark);screen('tablet',46,112,29,18);
    frame(81,114,14,17,moss,pine);r(82,115,12,1,lime);r(84,118,8,5,ivory);r(85,120,6,1,leaf);
    hit('snacks',80,113,18,18);hit('coffee',12,133,90,10);
  }
  function east(){
    whale();televisions();fireplace();
    // Octopus on three canvas panels over the chaise.
    for(let j=0;j<3;j++)frame(252+j*20,21,20,39,ivory,stone);
    e(281,32,6,8,oak);e(280,31,4,6,cedar);
    for(let j=0;j<8;j++){
      const x=255+j*7,y=49+j%3*3,d=j<4?-1:1;
      path([281,37,x-d*6,y-5,x,y,x+d*3,y-4,x+d*2,y-6,x,y-5],bark);
    }
    r(278,33,2,1,paper);hit('chaise',252,21,60,39);
    frame(250,109,31,32,ivory,stone);r(251,110,29,4,white);
    for(let x=253;x<278;x+=4)r(x,117,2,21,stone);
    lamp(264,110,false);
    frame(279,96,34,39,ivory,stone);r(281,97,30,4,paper);
    frame(263,116,52,24,paper,stone);r(264,130,50,2,ivory);r(264,136,50,3,stone);
    for(let i=0;i<3;i++)r(300+i*3,95,4,28,[lake,navy,sky][i]);
    e(281,114,12,5,oak);e(282,113,10,4,tan);hit('chaise',260,93,55,48);
    e(118,133,10,10,slate);e(118,132,9,9,sky);e(115,130,5,7,lilac);e(116,127,3,2,white);
    coffeeTable();
  }
  function aquarium(){
    frame(11,96,91,45,bark,ink);
    for(const x of [13,56]){
      frame(x,99,43,40,'#423039',dark);r(x+2,101,38,1,oak);r(x+20,111,3,9,gold);
    }
    frame(9,38,94,61,lake,dark);r(12,40,88,12,sky);r(12,44,88,2,'#c3f6ff');
    for(let j=0;j<5;j++)r(12,49+9*j,88,9,['#279dc8','#2c8dbc','#267aab','#2267a2','#304d8c'][j]);
    for(let i=0;i<90;i++)r(12+i*31%86,88+i*5%8,3,2,[sky,slate,white,lilac][i%4]);
    frame(7,34,98,7,ink,dark);r(9,35,93,1,steel);r(39,31,35,3,dark);
    for(let j=0;j<96;j++)r(13+roll(80),46+roll(42),1+roll(4),1,'#acfbff3b');
    for(const x of [17,22,29,42,71,81,90,95]){
      const y=51+x*19%21;
      line(x,y,x,91,pine);
      for(let v=y;v<89;v+=4){
        e(x-2,v,2,1,moss);e(x+2,v+1,2,1,x%2?aqua:leaf);
        r(x-3,v,2,1,lime);
      }
    }
    frame(27,68,10,24,steel,navy);r(29,81,6,11,navy);r(31,64,3,5,slate);
    for(let i=0;i<6;i++)e(31+i%3,47+i*3,1,1,white);
    e(46,85,8,6,paper);r(42,87,10,5,ivory);r(42,83,3,3,dark);r(48,83,3,3,dark);
    for(let i=0;i<13;i++)r(60-Math.floor(i*.5),79+i,7+i,1,i%3?ruby:rose);
    r(60,77,7,3,red);
    for(const [x,y,c] of [[29,56,ginger],[54,70,rose],[78,59,gold]]){
      e(x,y,7,4,c);e(x-8,y,2,4,c);r(x-2,y-3,2,7,paper);r(x+3,y-2,2,2,ink);
    }
    r(12,43,2,48,'#c3ffff74');r(96,43,1,48,'#c3ffff74');
    hit('aquarium',7,31,98,41);hit('volcano',10,72,92,24);hit('aquarium',11,96,91,45);
  }
  function south(){
    aquarium();win(115,18,53,88);
    for(let i=0;i<16;i++){
      r(118,22+i*5,47,4,'#f7dfad');r(118,25+i*5,47,1,tan);
    }
    r(129,23,1,82,white);r(156,23,1,82,white);
    frame(178,17,53,73,tan,oak);
    for(let i=0;i<5;i++){
      r(181+i*10,18,1,71,cedar);r(182+i*10,18,1,71,'#ffb875');
    }
    for(const d of [-1,1]){
      path([204,43,204+d*6,34,204+d*14,29,204+d*24,30],oak);
      path([204+d*5,49,204+d*12,44,204+d*20,44,204+d*14,49,204+d*5,49],oak);
      path([204+d*4,45,204+d*2,59,204+d*6,62,204,64],oak);
      path([204+d*9,71,204+d*4,69,204,70,204+d*8,71,204+d*3,74,204,74],oak);
      path([204+d*22,48,204+d*15,75,204+d*6,82,204,85],oak);
    }
    hit('carving',178,17,53,73);
    frame(254,18,58,124,paper,stone);frame(258,21,50,120,ivory,tan);
    e(283,44,20,18,navy);r(261,44,44,20,ivory);
    for(let i=-2;i<=2;i++)line(283,44,283+i*8,28+Math.abs(i)*4,paper);
    for(const x of [262,284])for(const y of [50,92])frame(x,y,20,37,paper,stone);
    r(260,44,45,3,white);e(302,86,3,3,bark);r(300,84,3,3,gold);
    if(christmas){
      for(let i=0;i<28;i++)e(282+Math.round(13*Math.sin(i*.224)),64+Math.round(14*Math.cos(i*.224)),4,4,i%2?white:ivory);
      r(275,46,15,6,ruby);r(280,45,5,12,red);
    }
    hit('foyer',254,18,58,124);
    pic('portrait-1',235,47,15,19);
    greens(204,140,18);
    frame(130,110,29,30,pearl,stone);e(144,110,14,5,white);e(144,110,10,3,stone);
    for(const x of [134,139,144,149,154])r(x,114,1,10,white);
  }
  function sofas(x,y,c,d,h,w,n){
    e(x+Math.floor(w/2),y-3,Math.floor(w/2),4,shade);
    frame(x+3,y-53,w-6,51,d,ink);
    const width=Math.floor((w-12)/n);
    for(let i=0;i<n;i++){
      const u=x+6+i*width;
      frame(u,y-54,width,35,c,d);r(u+2,y-53,width-4,3,h);r(u+1,y-49,2,23,h);
      frame(u,y-23,width,14,c,d);r(u+1,y-22,width-2,4,h);
      for(let j=0;j<93;j++)r(u+4+roll(width-8),y-50+roll(38),1+roll(2),1,j%2?'#d6fbff12':'#22003910');
      for(let j=0;j<4;j++)r(u+2+j,y-50-j,2,1,h);
    }
    for(const u of [x,x+w-11]){
      frame(u,y-34,11,31,c,ink);r(u+1,y-33,9,5,h);r(u+1,y-5,9,5,bark);
    }
    r(x+10,y-8,w-21,4,d);
  }
  function west(){
    // Left margin of the main staircase with its spindles and greenery.
    for(let i=0;i<5;i++){
      const x=i*10,y=35+i*17;
      r(x,y,10,141-y,ivory);r(x,y,10,3,bark);r(x+1,y+3,2,141-y-3,stone);
      r(x+3,y-15,3,35,paper);r(x+4,y-14,1,32,white);
    }
    line(0,14,53,104,oak);line(0,15,53,105,bark);
    if(christmas)for(let j=1;j<20;j++){
      const x=2+Math.floor(j*2.5),y=17+j*4;
      e(x,y,3,3,pine);r(x-2,y-2,4,2,leaf);r(x,y,2,2,j%2?red:gold);
    }
    hit('stairs',0,14,50,126);
    door(259,52,'kitchen');lamp(65,140,true);
    frame(132,12,50,66,paper,oak);
    const stripes=[sky,stone,ivory,slate,gold,ivory,leaf];
    for(let j=1;j<20;j++){
      const w=Math.round(16*Math.sqrt(1-((j-10)/10)**2));
      r(157-w,16+j,2*w,1,stripes[Math.floor(j/3)]);
    }
    r(156,36,2,18,leaf);
    for(const d of [-1,1])for(let j=1;j<12;j++){
      const w=Math.round(9*Math.sqrt(1-((j-6)/6)**2));
      r(157+11*d-w,37+j,2*w,1,stripes[Math.floor(j/2)]);
    }
    r(134,52,46,24,navy);
    for(let j=0;j<5;j++)r(139+j%3*2,55+4*j,36-j*3,1,pearl);
    hit('flower',132,12,50,66);
    sofas(83,141,slate,navy,'#617798',159,3);
    frame(155,116,19,4,navy,dark);r(156,117,2,1,red);r(163,117,6,1,steel);
    hit('sofa-blue',82,86,161,56);
    for(const x of [51,76])r(x,115,4,26,paper);
    frame(49,111,33,6,ivory,oak);frame(51,131,29,6,ivory,oak);
    r(54,128,20,4,slate);r(55,129,15,2,paper);
    e(68,108,5,3,white);glow(68,106,'#7bcaff');
    hit('side-table',50,105,31,36);
  }
  function fir(x,y,s){
    const point=(u,v)=>[x+Math.round(u*s),y+Math.round(v*s)];
    const light=(u,v,c)=>{const [a,b]=point(u,v);if(s<1)r(a,b,2,2,c);else glow(a,b,c);};
    r(x-4,y-19,9,19,oak);
    for(let j=0;j<4;j++){
      const d=4-j;
      for(let i=0;i<38;i++){
        const w=Math.floor((i+5)*(.44+d*.17)),h=106-(d-1)*19-i;
        const [u,v]=point(-w,-h),[z]=point(w,-h);
        r(u,v,z-u,1,i>31?pine:i>23?moss:'#206247');
        if(i%3===0)r(u+1,v,Math.max(1,Math.floor(w*s)),1,'#3a8849');
      }
      for(let i=0;i<66;i++){
        const v=9+roll(28),w=Math.floor((v+3)*(.42+d*.17));
        const [u,b]=point(roll(w*2)-w,v-106+(d-1)*19);
        r(u,b,roll(3)+1,2,[pine,leaf,moss,'#255837'][roll(4)]);
      }
    }
    for(let j=0;j<5;j++)for(let i=0;i<9+2*j;i++){
      const d=9+6*j,u=roll(2*d)-d;
      light(u,-86+j*15+roll(11)-Math.round(Math.abs(u)/4),bulbs[roll(7)]);
    }
    const [a,b]=point(0,-108);
    e(a,b,9,9,'#ffda5838');star(a,b,Math.round(s*10),gold);star(a,b,Math.round(s*6),white);
  }
  function north(){
    door(94,132,null);
    frame(98,29,125,110,'#656060',paper);
    for(let i=0;i<4;i++)win(102+i*29,34,28,65);
    r(100,100,121,37,'#8c6660');r(105,105,111,29,'#7c9199');
    for(let i=0;i<22;i++)r(107+roll(106),110+roll(22),2,1,'#c2d9e776');
    if(christmas){
      fir(160,128,.76);
      frame(94,9,132,17,ruby,ink);
      for(const x of [100,218]){e(x,17,5,4,pine);r(x,14,1,7,lime);r(x-2,16,4,2,red);}
      text('Peace on Earth',119,13,paper);hit('banner',94,9,132,17);
    }else greens(155,123,18);
    doll(175,132,1);
    hit('sunroom',98,29,125,110);
    if(christmas){
      path([38,23,55,10,72,23],oak);
      frame(39,23,34,62,ruby,bark);
      for(let i=0;i<27;i++){
        const w=Math.floor(i/2);
        r(56-w,28+i,1+w*2,1,pine);if(i%4===1)r(56-w/2,27+i,2,2,bulbs[i%7]);
      }
      star(56,28,4,gold);
      for(let i=0;i<24;i++){
        const u=41+i%6*5,v=58+Math.floor(i/6)*6;r(u,v,5,5,pine);r(u+2,v+1,1,3,tan);
      }
      for(let j=0;j<4;j++)pic('portrait-'+j,75,23+j*15,12,13);
      hit('advent',39,21,35,64);
    }else pic('portrait-1',40,28,39,44);
    lamp(21,141,true);sofas(30,141,stone,'#745753',ivory,57,1);
    hit('advent',30,88,57,53);
    pic('mom',247,40,29,23);greens(284,140,22);
    frame(237,111,32,7,cedar,bark);r(238,112,30,2,tan);
    for(const x of [240,262])r(x,118,4,23,oak);
    frame(241,95,10,16,sky,navy);r(243,99,6,4,white);r(243,106,6,1,slate);
    frame(251,99,13,12,paper,ruby);r(252,107,11,4,red);star(257,103,3,gold);
    hit('side-table',237,95,32,46);
  }
  function doll(x,y,s){
    const b=(u,v,w,h,c)=>r(x+u*s,y+v*s,w*s,h*s,c);
    b(1,-30,40,30,oak);b(2,-29,38,28,tan);
    for(let i=0;i<10;i++)b(19-2*i,-39+i,4+4*i,2,i<2?red:ruby);
    for(let i=0;i<8;i++)b(19-2*i,-37+i,4+4*i,1,cedar);
    b(32,-37,3,5,cedar);b(32,-38,4,2,red);b(20,-34,3,3,gold);
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      const a=i*13+2,v=-29+j*10,c=[rose,ivory,moss,slate,gold,sky,pearl,ruby,ivory][3*j+i];
      b(a,v,12,8,oak);b(a,v+1,11,6,c);b(a+1,v+1,3,3,paper);
      b(a+2,v+5,8,2,ink);b(a+2,v+4,7,2,c===ivory?sky:gold);b(a+8,v+1,2,3,white);
      b(a,v+8,13,1,gold);
    }
    b(11,-9,11,9,cedar);b(13,-8,5,2,ivory);
    if(s===2){
      hit('dollhouse',x,y-79,83,17);
      hit('doll-attic',x,y-62,83,10);
      hit('doll-bedroom',x,y-52,83,11);
      hit('doll-wash',x,y-41,83,12);
      hit('doll-kitchen',x,y-29,83,13);
      hit('doll-lounge',x,y-16,83,16);
    }
  }
  function panes(){
    for(let i=0;i<5;i++){
      const x=7+i*62;
      win(x,20,58,96);
      if(k.night)for(let j=0;j<14;j++){
        const u=x+5+roll(46);
        if(Math.abs(u-x-29)>2)r(u,27+roll(30),1,1,j%4?'#9bc2e47c':paper);
      }
    }
    for(const x of [101,132,181,210]){
      e(x,12,6,3,x%2?lake:leaf);r(x-8,9,3,6,tan);r(x+3,11,1,1,dark);
    }
  }
  function garden(){
    panes();
    greens(35,138,21);greens(66,139,14);greens(299,138,15);
    e(152,134,55,7,shade);
    if(christmas){
      fir(151,136,1);
      e(147,80,7,6,ruby);e(146,79,6,5,rose);r(145,74,1,10,ruby);
      path([142,77,144,78,143,81,144,82],red);path([149,74,147,78,150,81],red);
      e(167,98,7,7,navy);e(167,97,6,6,lake);r(164,93,5,5,lime);r(169,98,4,3,leaf);
      line(162,98,172,96,sky);r(168,90,2,2,gold);
      path([118,101,113,94,113,91,116,90,119,94,122,90,125,92,125,95,118,101],white);
      for(const x of [112,135,172]){
        frame(x,122,17,15,x%2?slate:ruby,ink);r(x+7,122,3,15,gold);r(x+1,126,15,2,gold);
      }
      hit('upper',128,15,47,36);hit('ornaments',122,51,59,19);hit('brain',137,70,20,17);
      hit('globe',158,88,20,19);hit('heart',108,86,20,19);hit('branches',118,108,61,13);
      hit('tree',104,121,91,18);
    }else{
      greens(141,138,20);greens(181,137,18);
    }
    doll(202,141,2);
  }
  function desk(){
    panes();greens(35,140,23);
    for(const x of [70,198]){
      frame(x,97,8,44,ivory,oak);r(x+1,98,2,41,paper);r(x-1,131,10,4,tan);
    }
    frame(61,89,155,12,ivory,oak);r(62,90,153,4,paper);r(63,96,151,2,stone);
    frame(91,25,89,53,pearl,ink);frame(92,26,87,44,'#15192b',dark);
    r(92,26,2,44,navy);r(133,72,4,3,ink);
    for(let i=0;i<4;i++)line(102+i,67,134+i,28,'#273044');
    if(christmas)for(let i=0;i<24;i++){
      const y=29+roll(36),x=136+roll(y-11)-Math.floor((y-11)/2);
      glow(x,y,bulbs[i%7]);
    }
    r(132,78,9,7,steel);r(119,84,35,3,pearl);
    frame(80,86,65,5,pearl,steel);for(let i=0;i<16;i++)r(82+i*4,87,2,2,white);
    e(164,88,13,3,lake);e(164,86,5,3,navy);
    pic('portrait-3',187,62,17,22);
    frame(218,90,76,51,steel,ink);
    for(const y of [92,116]){frame(220,y,72,22,'#a5afb0',slate);r(239,y+3,33,3,steel);}
    frame(215,63,83,29,pearl,slate);r(217,65,79,8,white);frame(224,76,64,12,navy,ink);
    r(231,80,48,10,paper);r(237,84,35,1,stone);r(290,76,4,2,aqua);
    frame(226,57,61,7,white,steel);r(234,59,45,1,stone);r(231,55,49,3,paper);
    // Wooden chair back and the small toy dog on the rug.
    for(const x of [85,134])r(x,80,5,62,cedar);
    frame(82,111,60,10,ivory,oak);frame(81,78,61,7,tan,oak);
    for(let x=94;x<131;x+=9)r(x,85,4,27,tan);
    e(187,135,14,5,oak);e(179,129,8,7,ink);e(178,131,5,4,ivory);r(175,129,4,2,dark);
    for(const x of [173,184])r(x,124,4,9,bark);r(193,137,5,3,white);
    hit('imac',90,25,91,54);hit('imac',215,53,83,87);hit('imac',82,79,60,52);
  }
  function back(){
    door(66,184,null);
    frame(70,28,176,114,ivory,paper);r(73,99,170,40,oak);
    r(73,78,170,3,white);r(73,95,170,4,paper);r(75,121,166,16,'#76939b');
    frame(83,52,33,46,paper,stone);r(85,53,9,41,slate);r(97,53,17,41,slate);r(85,73,29,2,paper);
    frame(131,65,53,35,ink,dark);r(132,67,51,18,lake);r(134,69,47,3,sky);
    for(let i=0;i<10;i++)r(134+i*5,78+i%3,2,6-i%3,leaf);
    e(147,75,4,2,gold);e(168,78,3,2,rose);
    frame(197,47,35,51,tan,oak);path([204,64,213,71,213,81,220,84,212,86],oak);
    line(213,71,226,63,oak);line(203,71,208,73,oak);line(218,73,225,71,oak);
    for(const x of [86,116,146,176,206])r(x,102,1,18,cedar);
    // The lower heads of the couch and the chaise frame the floor beyond.
    frame(76,99,33,25,paper,stone);r(78,100,29,3,white);r(84,115,26,7,ivory);
    frame(205,99,35,25,slate,navy);r(207,101,31,4,'#647fa2');r(202,115,26,7,navy);
    line(156,30,156,46,bark);e(156,48,7,4,white);
    for(const d of [-1,1]){
      line(156,43,156+d*25,38,oak);line(155,44,155+d*25,39,cedar);line(155,45,155+d*25,40,bark);
    }
    hit('living',70,28,176,80);
    const colors=[red,ginger,gold,leaf,aqua,navy,lilac,rose,steel,white];
    for(const [n,start,cols] of [[10,0,2],[9,2,3],[8,5,2],[7,7,1],[6,8,2],[5,11,1],[4,12,2],[3,14,1],[1,17,1]]){
      for(let j=0;j<n;j++){
        const x=103+6*(start+j%cols),y=135-5*Math.floor(j/cols);
        frame(x,y,6,6,n===7?rainbow[j]:colors[n-1],ink);r(x+1,y+1,4,1,'#ffffff85');r(x+2,y+2,2,2,shade);
      }
    }
    hit('towers',99,108,117,34);greens(30,141,21);greens(288,141,20);
  }
  function cushions(){
    panes();
    frame(46,61,94,71,navy,dark);r(48,63,90,5,slate);
    for(let i=0;i<55;i++){
      const x=30+Math.floor(i*.25);
      r(x,78+i,84,1,navy);r(x+2,78+i,78,1,slate);r(x+6,78+i,70,1,'#31445d');
    }
    frame(26,61,118,17,slate,navy);r(27,62,116,3,'#627697');
    frame(57,78,55,54,dark,ink);frame(58,115,54,16,ruby,bark);
    for(let i=0;i<6;i++)r(58+i*8,118+i%2*4,9,7,red);
    frame(98,117,66,23,navy,dark);r(100,118,62,9,slate);r(102,119,56,2,'#6079a0');
    hit('fort',24,61,138,80);
    for(let j=0;j<26;j++)r(64+roll(30),120+roll(9),2,2,j%2?ruby:ginger);
    greens(179,141,20);greens(294,140,17);
    for(const x of [209,266])r(x,94,6,47,oak);
    frame(201,86,79,11,cedar,bark);r(202,87,77,3,tan);r(213,123,57,5,oak);
    for(let j=0;j<3;j++){r(222,119-j*4,37,4,rainbow[j]);r(223,120-j*4,34,2,paper);}
    pic('portrait-7',210,63,17,23);pic('portrait-3',233,67,13,19);
    frame(249,69,24,18,paper,ruby);r(250,81,22,5,red);r(254,73,12,1,ruby);r(256,76,8,1,ruby);
    hit('side-table',248,68,27,19);hit('side-table',201,87,79,54);
  }
  const draw=room==='living'?[north,east,south,west]:[garden,desk,back,cushions];
  draw[side]();
  if(room==='living')window.FarmWilmingtonVisit?.wall?.(side,k);
  return true;
};
