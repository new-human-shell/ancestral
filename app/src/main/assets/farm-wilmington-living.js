/* From the front door, the aquarium sits to the right. The opening behind
   the grey chair leads straight through to the sunroom and its wall of glass. */
'use strict';
window.FarmWilmingtonLiving=(a,{detail,pager,line,photo,fern})=>{
  const {time,r,e,f,ink,wood,cedar,honey,gold,linen,shade,blue,aqua,mint,rose,teal,
    block,front,area,look,frame,wall,threshold,tile,motion,box,noise,phone,
    targets,fishTank,christmasTree,dynasty}=a;
  const dark='#262233',navy='#223047',chalk='#fffbe4',ivory='#eddab8',putty='#b9a38c',
        pine='#1e4d42',leaf='#4b8d51',red='#a62a39',scarlet='#df4347',
        cobalt='#435f86',ice='#a9d1e7',steel='#687d8c',chrome='#c6cfd1';
  const bulbs=['#72dcff','#fce55b','#ff5868','#66ffb1','#988bff','#ff9628'];
  const holiday=time.christmas;
  function star(x,y,rad,color){
    const p=[];
    for(let i=0;i<10;i++){
      const u=i*Math.PI/5,s=i%2?rad*.48:rad;
      p.push([x+Math.round(s*Math.sin(u)),y-Math.round(s*Math.cos(u))]);
    }
    f(p,color);
  }
  function sunroom(){
    area('Sunroom',485,5,163,134);
    tile(486,36,162,103,['#b69678','#e4c59a','#ebcda9']);
    wall(485,6,6,131);
    r(491,8,157,28,ivory);
    for(let i=0;i<5;i++){
      const x=493+i*31;
      frame(x,9,30,27,time.night?'#18203e':'#99dcea',chalk);
      r(x+2,11,26,2,time.night?'#2d3861':'#68a8ca');
      for(let j=0;j<5;j++){
        const u=x+4+j*5,h=noise(u,13)%8+5;
        f([[u-3,34],[u,34-h],[u+3,34]],time.night?'#131d29':'#538370');
        if(time.night)r(u,28+j%3,1,1,bulbs[j]);
      }
      r(x+1,10,2,24,'#f6fffe36');r(x+1,22,28,1,ivory);r(x+14,10,1,24,ivory);
      r(x,35,30,2,putty);r(x,35,30,1,chalk);
    }
    // Starfish on the pale blue rug and toys scattered along its edges.
    frame(495,45,147,76,'#879cb1','#627e8f');
    for(const [x,y,k] of [[513,63,15],[554,74,27],[581,64,19],[619,64,21],[610,104,16],[521,105,14]]){
      star(x,y,k,'#c6bdab');star(x,y,k*.82,'#d8ccb3');
    }
    for(let i=0;i<140;i++)r(496+noise(i,2)%143,46+noise(i,8)%73,2,1,'#dcdac954');
    for(const [x,y,j] of [[517,94,0],[512,98,1],[523,91,3],[524,98,2],[529,94,4],[600,105,2],[604,96,5]]){
      r(x,y,4,3,ink);r(x,y-1,4,3,bulbs[j]);r(x+1,y-2,2,2,chalk);
    }
    detail('sunroom','Sunroom windows',532,47,527,7,17,28);
    // Two leaning navy foam cushions and a red blanket. The ABC tablet
    // stands on the cushion at the front of this fort.
    block('cushions',492,43,32,27);
    e(510,68,19,5,shade);frame(492,36,31,24,navy,dark);
    for(const x of [493,508]){
      frame(x,34,15,25,'#344763',dark);r(x+1,35,13,2,cobalt);r(x+1,38,2,19,blue);
    }
    frame(493,56,30,12,navy,dark);r(494,57,28,3,cobalt);
    r(511,54,14,5,red);line(518,54,523,64,scarlet,3);
    frame(493,65,30,15,navy,dark);r(494,66,28,8,cobalt);
    detail('fort','Cushion fort',532,61,491,33,32,22);
    // Leave room for the old tree action on the presents. Its ornaments
    // have their own close-up, even when the presents are put away.
    if(holiday){
      christmasTree(558,71);
      targets.find(t=>t.id==='tree').hitbox=box(537,60,43,12);
      for(let j=0;j<35;j++){
        const v=noise(j,88)%34+25,k=Math.floor((v-16)*.45);
        const u=558+noise(j,26)%(2*k+1)-k;
        e(u,v,1,1,bulbs[j%6]);r(u,v-1,1,1,chalk);
      }
      // Pink brain, blue globe and a white wire heart.
      e(552,47,3,2,rose[2]);r(552,46,1,3,rose[1]);r(550,46,2,1,rose[3]);
      e(566,51,3,3,blue);r(565,49,3,2,mint);r(564,51,2,2,aqua);r(566,53,1,1,ice);
      for(const d of [-1,1]){r(559+2*d,33,2,2,chalk);line(559+3*d,35,559,39,chalk);}
    }else{
      fern(558,65);fern(545,70);fern(573,70);
    }
    detail('tree','Ornaments',584,61,539,10,39,50);
    office();
    dollhouse();
    // The doubles and the 3×3 square flank a rainbow seven.
    // The empty spot between the yellow three and the red one stays open.
    const towers=['#efe9e5','#aaa6a4','#d83b7c','#ab62c0','#433898','#36b5ce','#84bd41','#fff56b','#ed9a38','#f04c41'];
    for(const [n,start,cols] of [[10,0,2],[9,2,3],[8,5,2],[7,7,1],[6,8,2],[5,11,1],[4,12,2],[3,14,1],[1,17,1]]){
      for(let j=0;j<n;j++){
        const x=517+2*(start+j%cols),y=130-Math.floor(j/cols)*2;
        r(x,y-1,2,2,n===7?towers[9-j]:towers[10-n]);r(x,y-1,1,1,'#ffffff86');r(x+1,y,1,1,'#23183166');
      }
    }
    frame(496,116,15,10,'#87b7ce',blue);r(498,117,11,1,ice);
    detail('towers','Counting towers',534,131,516,110,37,23);
  }
  function office(){
    fern(589,56);
    block('computer',599,50,46,28);
    for(const x of [599,623])r(x,56,3,16,putty);
    frame(596,46,33,14,putty,wood);r(597,47,31,10,chalk);
    frame(598,23,28,25,chrome,dark);r(599,24,26,19,'#142134');
    f([[599,24],[618,24],[606,42],[599,42]],'#263451');
    if(holiday)for(let j=1;j<=15;j++){
      const y=26+noise(j,9)%16;
      r(605+noise(j,4)%13,y,1,1,bulbs[j%6]);
    }
    r(611,44,2,2,dark);r(609,48,6,2,steel);r(606,49,12,2,chrome);
    frame(599,52,18,5,chrome,steel);
    for(let k=0;k<7;k++)r(601+k*2,53,1,2,chalk);
    e(622,54,3,2,blue);r(621,52,2,2,ice);
    frame(628,45,18,27,steel,dark);
    for(const y of [49,60]){r(630,y,15,10,'#95a2a3');r(634,y+1,6,2,steel);}
    frame(628,30,18,18,chrome,steel);r(629,31,16,4,chalk);r(631,39,13,5,dark);r(632,41,11,4,chalk);
    for(const x of [602,618])r(x,60,2,18,wood);
    frame(602,64,18,9,putty,wood);r(603,65,16,4,ivory);
    for(let x=602;x<=618;x+=4)r(x,58,2,10,cedar);
    r(601,57,20,3,wood);r(602,57,18,1,honey);
    detail('imac','iMac and printer',616,86,595,23,51,55);
    // Little stuffed dog beside the desk.
    e(624,84,5,3,dark);e(621,81,4,3,wood);r(619,81,3,3,ivory);
    for(const x of [617,624])r(x,79,2,4,dark);
    r(627,85,2,3,ivory);r(618,83,2,1,dark);
  }
  function dollhouse(){
    block('dollhouse',551,93,39,13);front(549,106,44,42);
    e(571,105,25,4,shade);
    frame(551,76,39,30,cedar,wood);
    f([[549,78],[570,65],[592,78]],'#dd9247');
    for(const d of [-1,1]){
      line(569,65,569+d*21,77,wood,3);line(570,65,570+d*21,77,red,2);
    }
    e(570,72,3,3,wood);e(570,72,2,2,gold);
    r(583,66,4,7,cedar);r(583,65,5,2,red);
    for(let j=0;j<3;j++){
      const y=77+j*9;
      r(551,y,39,2,gold);
      for(let i=0;i<3;i++){
        const x=553+12*i;
        r(x,y+2,11,7,[wood,'#934942','#b47f3b','#8d7946',teal[1],putty][(i+j*3)%6]);
        r(x+1,y+5,8,3,[rose[3],ivory,'#a7c67d'][(i+j)%3]);
        r(x+1,y+3,2,3,gold);r(x+3,y+3,4,1,linen);
        r(x+1,y+8,1,1,dark);r(x+8,y+8,1,1,dark);
      }
    }
    frame(558,97,13,10,'#bc884f',wood);r(560,99,6,2,ivory);
    detail('dollhouse','Dollhouse',569,112,549,67,44,40);
  }
  function floor(){
    area('Living room',444,139,204,185);
    // Long boards run from the front windows to the two doorways.
    for(let i=0;i<26;i++){
      const x=444+8*i,w=Math.min(8,648-x);
      r(x,143,w,181,['#9b503a','#a65e47','#99523e','#b46549'][i%4]);
      r(x,143,1,181,'#763639');r(x+1,143,1,181,'#c17852');
      for(let y=144+noise(i,9)%34;y<323;y+=36){
        r(x,y,w,1,'#783936');r(x+2,y+1,w-2,1,'#c87b4e');
        if(y<304)r(x+3+noise(x,y)%(w-3),y+6,1,6+noise(x,y)%7,'#f79d5e65');
      }
    }
    // A faded blue Persian rug with gold corner rosettes and coral vines.
    const salmon='#dc926e',wheat='#eec092',moss='#94a785',base='#355266',petal='#ffdbad';
    frame(478,182,137,108,base,ink);frame(480,184,133,104,base,wheat);
    frame(485,189,123,94,'#476879',salmon);frame(487,191,119,90,'#456278','#254549');
    for(let i=0;i<380;i++){
      const x=noise(i,3)%130+481,y=noise(i,7)%101+185;
      r(x,y,2,1,i%2?'#fbddac2a':'#1e435459');
    }
    for(const y of [187,285])for(let x=483;x<612;x+=7){
      r(x,y-1,3,2,salmon);r(x+1,y-2,1,4,wheat);r(x+4,y,2,1,moss);
    }
    for(const x of [483,610])for(let y=193;y<283;y+=8){
      r(x-1,y,2,3,salmon);r(x-2,y+1,4,1,wheat);r(x,y+4,1,2,moss);
    }
    for(let row=0;row<4;row++)for(let col=0;col<5;col++){
      const x=498+24*col,y=202+22*row,k=(row+col)%2;
      for(const d of [-1,1]){
        line(x,y+d*9,x+d*10,y+d*5,moss);
        r(x+d*8-1,y+d*6,3,2,moss);r(x+d*8,y+d*6,1,1,petal);
        r(x+d*10-1,y-1,3,3,salmon);r(x+d*10,y,1,1,wheat);
      }
      for(let j=0;j<8;j++){
        const u=x+Math.sin(j*.785)*5,v=y+Math.cos(j*.785)*5;
        e(u,v,2,2,k?salmon:moss);r(u,v,1,2,k?petal:wheat);
      }
      e(x,y,4,4,k?wheat:salmon);e(x,y,2,2,k?base:'#884c49');r(x,y,1,1,petal);
    }
    detail('rug','Flowers underfoot',542,276,512,259,64,30);
    detail('living','Living room',507,303,483,291,51,23);
  }
  function hallway(){
    wall(479,137,36,6);threshold(535,137,40);wall(555,137,93,6);
    // White cased opening with a narrow embroidered red banner.
    for(const x of [513,553]){
      r(x,109,4,36,putty);r(x+1,110,2,33,chalk);r(x,141,4,3,ivory);
    }
    r(512,107,46,5,putty);r(513,108,44,3,chalk);r(514,107,42,3,red);
    for(let x=516;x<554;x+=6)r(x,108,3,1,gold);
    // Advent hanging and little photographs by the reading chair.
    r(479,104,34,37,'#d7c48e');r(479,104,34,2,chalk);
    line(483,112,491,106,wood);line(491,106,500,112,wood);
    r(480,111,22,2,wood);frame(482,113,18,27,red,ink);
    f([[491,114],[498,125],[484,125]],pine);
    for(let i=0;i<8;i++)r(487+noise(i,6)%8,118+noise(i,17)%7,2,2,bulbs[i%6]);
    for(let i=0;i<24;i++){
      const x=484+i%6*2.5,y=127+Math.floor(i/6)*3;
      r(x,y,2,2,pine);r(x,y,1,1,ivory);
    }
    for(let i=0;i<4;i++)photo(502,106+i*8,8,7,i);
    detail('advent','Advent calendar',484,154,478,105,34,35);
    // The long stem and striped petals in the recessed niche over the sofa.
    frame(446,146,20,29,ivory,wood);r(448,164,16,9,navy);
    r(456,155,1,9,putty);
    for(let i=0;i<4;i++){
      const y=149+i*3,w=[5,7,6,3][i];
      r(456-w,y,2*w,3,[steel,putty,gold,'#91a281'][i]);
    }
    for(let i=0;i<3;i++)r(450+i,166+i*2,10-i,1,chrome);
    detail('flower','Striped flower',455,172,446,146,20,29);
    // Grey reading chair below the pictures.
    block('armchair',493,147,29,16);
    e(506,170,19,4,shade);
    frame(492,143,30,26,'#968584','#564756');r(494,144,26,3,'#d7c5b3');
    frame(496,157,23,12,'#b8a694','#6d5e63');r(497,158,21,4,'#d3bfac');
    for(const x of [491,517]){frame(x,152,7,19,'#ad9f92','#574f5a');r(x+1,153,5,7,'#e0cfb8');r(x+1,170,4,2,wood);}
    r(480,145,2,27,dark);e(481,171,6,2,dark);
    f([[472,141],[490,141],[485,151],[476,151]],putty);r(474,143,14,3,linen);
  }
  function sofa(){
    block('sofa',462,185,19,79);
    e(482,264,22,5,shade);frame(460,180,40,86,navy,dark);
    for(let i=0;i<3;i++){
      const y=182+i*26;
      frame(461,y,17,27,'#385178',navy);
      r(462,y+1,15,3,'#59779b');r(463,y+4,3,21,cobalt);
      r(476,y+6,1,17,'#2d405e');
      frame(478,y,22,27,'#3f5f89',navy);
      r(479,y+1,20,3,'#617da3');r(479,y+4,3,22,'#354b6f');
      r(497,y+4,2,19,'#527099');
      for(let j=0;j<9;j++)r(481+noise(i,j)%15,y+5+noise(j,i)%19,2,1,'#afc7ce1c');
    }
    for(const y of [178,259]){
      frame(459,y,42,10,cobalt,navy);r(460,y+1,40,3,'#6e8caf');r(462,y+7,36,2,'#2c4563');
    }
    frame(479,224,14,4,navy,dark);r(480,225,2,1,scarlet);r(486,225,4,1,steel);
    detail('sofa-blue','Blue sofa',500,226,459,178,40,90);
    // Two-level side table, charger, the little illuminated wire tree,
    // Mark's pager and the shoes spilling out from the stairs.
    block('side table',453,277,27,9);
    for(const x of [452,477])r(x,272,3,21,ivory);
    frame(451,284,30,6,ivory,wood);r(455,282,21,5,blue);r(456,283,16,2,chalk);
    frame(450,269,32,13,putty,wood);r(451,270,30,9,ivory);
    pager(466,274);
    e(455,269,4,2,steel);r(454,259,2,10,putty);
    for(let j=-3;j<=3;j++){
      const x=455+j*2,y=249+Math.abs(j)*3;
      line(455,266,x,y,chrome);e(x,y,2,2,'#fffac74d');r(x,y,2,2,chalk);
    }
    detail('side-table','Lamp table',446,279,445,246,15,26);
    for(const [x,y,c] of [[449,304,navy],[466,299,ivory],[475,307,putty],[458,312,dark]]){
      for(const d of [0,5]){
        e(x+d,y,2,4,c);r(x+d-1,y-2,3,2,wood);r(x+d-1,y+1,3,1,chalk);
      }
    }
  }
  function coffee(){
    block('coffee table',529,214,40,37);
    e(548,249,26,6,shade);
    for(const x of [529,564])r(x,237,4,16,ink);
    line(531,237,563,250,wood,2);line(531,250,563,237,wood,2);
    frame(526,204,45,41,'#854435',ink);r(527,205,43,36,'#a45b3a');
    for(let y=207;y<241;y+=6){r(528,y,41,1,'#7f4436');r(528,y+1,41,1,'#c1734e');}
    r(528,205,41,1,'#f0a965');r(528,241,41,1,'#ce8055');
    // Snack bag, green water bottle and pink cup.
    f([[550,204],[564,201],[566,217],[554,219]],pine);
    f([[551,205],[561,203],[564,215],[554,217]],leaf);
    line(554,207,562,205,linen,3);line(556,211,561,209,gold);
    frame(542,200,6,12,'#398b57',pine);r(543,197,4,4,leaf);r(544,203,1,7,mint);
    r(530,200,7,11,rose[2]);r(529,199,9,3,red);r(531,203,3,6,rose[3]);
    // Red case and handle, with space for the moving tablet picture.
    r(531,214,18,3,red);r(533,212,14,3,scarlet);
    frame(527,216,26,20,red,dark);r(528,217,24,2,scarlet);r(528,219,2,16,scarlet);
    frame(530,219,20,14,'#80d5e6',dark);r(531,229,18,3,mint);
    r(539,233,2,1,ivory);
    detail('peppa','Luna’s red tablet',519,239,527,212,26,24);
    // Picture book below the tablet. Tap the snacks for the table close-up
    // or the three hardcovers beside the tablet for the family archive.
    frame(530,236,17,7,ivory,wood);r(532,237,12,2,honey);r(535,239,6,2,steel);
    r(547,239,16,1,gold);r(543,239,4,1,rose[2]);
    detail('coffee','Coffee table',572,250,553,201,18,15);
    dynasty(553,216,552,255,box(553,216,22,32));
  }
  function screens(){
    // The whale and the framed drawing hang above the two screens.
    r(555,111,93,49,'#dec996');r(555,111,93,2,ivory);r(555,156,93,4,chalk);
    line(564,125,574,115,wood);line(574,115,584,125,wood);
    f([[558,117],[563,120],[567,118],[565,124],[571,124],[580,121],[586,122],[588,128],
       [583,131],[578,131],[573,135],[574,131],[568,130],[562,125]],'#624437');
    r(582,125,2,2,dark);r(583,128,5,1,linen);
    if(holiday){
      f([[579,120],[586,116],[590,124]],red);line(580,120,586,122,chalk,2);e(590,124,2,2,chalk);
    }
    detail('whale','Hanging whale',546,158,557,113,34,23);
    frame(594,115,20,20,ivory,dark);r(596,117,16,16,chalk);
    r(598,123,11,1,steel);r(598,124,1,7,steel);r(608,124,1,7,steel);
    for(const x of [600,604,609]){r(x,119,2,2,steel);r(x,121,1,3,blue);}
    r(601,127,5,4,putty);r(603,129,1,2,ivory);
    detail('mom','Merry Christmas, Mom',606,185,593,114,22,22);
    // TV and console. The two black bezels leave the exact playback
    // rectangles used by the house screens.
    block('television',548,164,44,14);
    frame(548,162,44,17,navy,dark);r(551,170,38,7,dark);
    for(let i=0;i<6;i++)r(552+i*2,171,1,5,i%2?putty:steel);
    r(576,172,11,2,cobalt);r(584,172,2,1,aqua);
    frame(547,138,45,28,navy,dark);r(548,139,43,1,steel);r(550,141,39,22,'#22213c');
    f([[550,141],[571,141],[554,163],[550,163]],'#313452');r(569,164,2,1,chrome);
    if(holiday)for(let i=0;i<19;i++){
      const x=550+i*2,y=167+Math.sin(i*.5);
      e(x,y,2,1,pine);r(x,y,1,1,i%4?leaf:gold);
    }
    look('wilm-tv',569,185,'Living room TV','In the dark glass, the fish tank makes a second little aquarium.',box(547,138,45,41));
    for(const x of [595,612])r(x,161,2,16,dark);
    frame(594,145,22,18,'#181b26',dark);r(596,147,18,13,'#25253a');r(596,147,8,1,cobalt);
    r(595,165,19,2,dark);r(595,171,19,1,dark);
    frame(598,170,13,7,navy,dark);r(601,167,7,5,steel);r(602,168,5,3,scarlet);r(603,169,3,1,gold);
    r(601,174,2,1,chrome);r(605,174,2,1,chrome);
    block('small TV',595,163,19,14);
    detail('small-tv','Small TV and console',587,188,594,144,22,35);
    // Octopus print above the phone.
    frame(618,116,26,23,chalk,putty);
    e(630,123,3,4,wood);r(628,121,2,3,cedar);r(631,125,1,1,linen);
    for(let i=0;i<8;i++){
      const x=621+i*3,d=i<4?-1:1,y=131+i%3*2;
      line(630,126,x,y,wood);line(x,y,x+d,y-2,wood);
    }
    phone(626,178);
    // Marbled beach ball on the floor.
    e(582,193,9,3,shade);e(582,187,8,8,blue);e(582,186,7,7,ice);
    for(let i=-5;i<=6;i++)r(580+Math.sin(i*.45)*3,186+i,4,1,i>0?'#998dc3':'#dab9dd');
    r(579,181,4,2,chalk);
  }
  function mantel(){
    block('fireplace',604,200,43,24);
    frame(604,193,43,31,ivory,putty);frame(609,199,33,24,wood,putty);
    frame(611,201,29,21,dark,ink);r(613,203,25,1,honey);
    for(const x of [604,641]){r(x,197,5,25,chalk);r(x+2,199,2,21,ivory);}
    for(let x=615;x<639;x+=5)r(x,204,1,16,'#44353a');
    frame(602,221,46,5,putty,wood);r(603,222,44,2,ivory);
    frame(601,191,47,7,ivory,wood);r(602,192,45,2,chalk);
    for(let i=0;i<8;i++){
      const x=604+i*6,y=188-(i%2)*2;
      star(x,y,5,gold);e(x,y,2,2,wood);r(x-1,y-1,2,3,i%2?ivory:'#db945c');
      r(x-2,y-2,4,1,i%3?ink:steel);
    }
    if(holiday){
      for(let i=0;i<11;i++){
        const x=605+i*4,y=195+Math.sin(i*.9)*2;
        e(x,y,1,1,pine);r(x,y+2,2,2,i%2?gold:scarlet);
      }
      for(const x of [609,615,635,643]){
        r(x,197,1,3,wood);e(x,201,2,2,honey);r(x,200,1,1,linen);
      }
      f([[622,198],[631,198],[628,213],[621,216],[618,213],[622,209]],red);
      r(621,197,11,4,chalk);r(622,201,8,1,putty);r(624,205,3,3,linen);r(618,212,4,3,scarlet);
    }
    detail('mantel','Family stars',596,210,601,182,46,43);
  }
  function chaise(){
    block('chaise',595,238,46,25);
    e(618,262,29,5,shade);frame(594,234,47,29,putty,wood);
    frame(595,231,39,26,ivory,putty);r(596,232,37,3,chalk);r(595,235,2,19,chalk);
    frame(628,225,15,37,ivory,wood);r(629,226,13,3,chalk);r(629,229,3,31,linen);
    frame(609,251,32,11,'#d6b49b',wood);r(610,252,30,3,chalk);
    f([[612,240],[621,232],[630,239],[620,248]],'#685754');line(614,240,621,234,putty,2);
    for(let j=0;j<4;j++)line(627,228+j*2,644,234+j*2,[teal[1],blue,ice,steel][j],2);
    detail('chaise','Cream chaise',586,250,592,226,53,38);
  }
  function aquarium(){
    fishTank(584,312);
    // Keep the feed action over the swimming fish. The stand and the
    // gravel are a separate place to look at the tank up close.
    targets.find(t=>t.id==='aquarium').hitbox=box(582,265,60,24);
    detail('aquarium','Aquarium',576,293,582,289,60,24);
    for(let i=0;i<52;i++)r(587+noise(i,99)%50,292+noise(i,43)%4,2,1,[ice,cobalt,chrome,'#6976c9'][i%4]);
    frame(583,297,58,15,ink,dark);
    for(const x of [585,612]){
      frame(x,298,27,13,'#432d36',dark);r(x+2,300,22,1,'#614347');r(x+12,303,2,3,gold);
    }
    // The tiny skull, the bubbler and the lava-colored volcano.
    e(611,291,5,4,ivory);r(608,292,7,3,chalk);
    for(const x of [608,612])r(x,290,2,2,navy);
    r(610,293,1,1,ink);frame(594,284,6,10,steel,blue);r(596,289,2,5,navy);
    f([[617,294],[622,284],[627,284],[633,294]],'#8a3950');
    for(const d of [-1,1])line(624+d,285,624+d*5,293,scarlet,2);
    r(621,284,7,2,rose[3]);r(623,284,3,1,ink);
    for(const x of [590,630,636])for(let i=0;i<4;i++){
      const y=278+i*4;
      line(x,292,x+i%2,y,pine);e(x+i%2*3-1,y,2,1,i%2?mint:leaf);
    }
    motion.push(({rect:r},clock)=>{
      for(let i=0;i<3;i++)r(624+Math.sin(clock*3+i)*2,282-(clock*5+i*4)%12,1,2,'#bef8ff');
    });
    // Carved face above a trailing plant beside the front door.
    frame(549,282,24,30,'#c48b5b',wood);
    for(let j=0;j<4;j++)r(551+j*6,283,1,28,'#dca36b');
    for(const d of [-1,1]){
      line(561,288,561+9*d,284,wood);line(561,288,561,300,wood);
      line(561+3*d,292,561+8*d,290,wood);line(561+3*d,292,561+7*d,293,wood);
      line(561+5*d,302,561,305,wood);
    }
    fern(575,316);block('carving',549,306,24,7);
    detail('carving','Carved face',540,300,546,281,30,33);
  }
  sunroom();floor();hallway();sofa();coffee();screens();mantel();chaise();aquarium();
};
