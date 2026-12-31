/* The front of the house is south. Turn left for the piano, then go
   through to the island. The second set of stairs backs onto the garage. */
'use strict';
window.FarmWilmingtonGround=(a,{door,pager})=>{
  const {time,canvas,r,e,f,ink,wood,cedar,honey,gold,linen,shade,blue,aqua,mint,rose,teal,
    block,front,area,look,frame,beam,wall,threshold,tile,rug,planter,motion,
    box,noise,portal,mats,exit,counter,steam}=a;
  const {text,line}=FarmPlacesArt.kit(canvas);
  const chalk='#fff8dc',ivory='#eddab8',putty='#b7a395',dark='#272334',red='#af3641',
        chrome='#b6c3c5',steel='#607489',pine='#204e42',olive='#45644a',green='#749144';

  function detail(id,label,x,y,l,t,w,h){
    look('scar-'+id,x,y,label,'',box(l,t,w,h));
  }
  function panel(x,y,w,h){
    frame(x,y,w,h,ivory,'#776258');r(x+1,y+1,w-2,1,chalk);
    frame(x+2,y+2,w-4,h-4,'#f7e8c9',putty);
    r(x+3,y+3,w-6,1,'#e3cba7');r(x+w-2,y+1,1,h-2,chalk);
  }
  // Tiny pairs, trios and group pictures. The same prints recur on
  // the fridge, the wall in the dining room and the kitchen buffet.
  function photo(x,y,w,h,i){
    const trim=[dark,'#846453','#f4cc72',blue,'#654538'][i%5];
    frame(x,y,w,h,['#667487','#80ada8','#d18a65','#615274'][i%4],trim);
    r(x+1,y+1,w-2,1,'#fffcea68');
    for(let j=0;j<Math.floor((w-1)/3);j++){
      const u=x+2+j*3,v=y+h-4-(i+j)%Math.max(1,h-5);
      r(u-1,v-1,3,3,[dark,wood,'#ede2b6'][(j+i)%3]);
      r(u,v,1,2,i%3?'#ffcf9f':'#e79468');
      r(u-1,v+2,3,y+h-v-3,[red,blue,linen,aqua][(j+2*i)%4]);
    }
  }
  function fern(x,y){
    e(x,y,8,2,shade);
    frame(x-5,y-8,11,8,'#649b89',pine);r(x-6,y-8,13,2,'#b8ddad');
    for(let j=-3;j<=3;j++){
      const a=x+j*3,b=y-23+Math.abs(j)*3;
      line(x,y-7,a,b,pine);e(a,b,3,5,pine);
      e(a-1,b-1,2,4,j%2?green:'#56a35c');r(a-2,b-4,1,3,'#c5df76');
    }
    block('plant',x-5,y-6,11,6);
  }
  function entrance(){
    area('Front hall',344,208,98,115);
    tile(349,208,95,116,['#bc936f','#e5c391','#e9cca4']);
    r(349,208,95,40,'#bfc480');r(349,236,95,3,chalk);r(349,247,95,3,ivory);
    wall(348,206,6,47);wall(438,206,6,47);
    panel(355,211,18,40);
    for(const x of [358,364])for(const y of [216,230,240])frame(x,y,5,y===216?12:8,ivory,putty);
    e(370,233,2,2,wood);r(369,232,2,2,gold);
    block('closet',355,211,17,40);

    // Leave the middle of the flight for traversal. Tap the shoe pile
    // and coats on the rail to inspect the stairs without going up.
    block('stairs',374,218,44,37);front(372,257,53,49);
    r(373,209,49,49,shade);r(375,208,43,48,dark);
    for(let i=0;i<12;i++){
      const y=208+4*i;
      r(375,y,43,3,ivory);r(375,y,43,2,wood);r(375,y,43,1,cedar);
      r(384,y,24,4,'#b9967c');r(384,y,24,2,'#ead4b8');r(385,y,22,1,'#fff0d5');
      if(i<7)r(375,y,43,4,'rgba(31,26,50,'+((7-i)/10)+')');
    }
    for(let y=210;y<254;y+=6){
      r(418,y,6,5,wood);r(418,y,6,2,honey);r(421,y,2,5,chalk);
      if(time.christmas){
        line(417,y,424,y+4,pine,3);line(418,y,424,y+3,green);
        r(417,y+1,2,2,olive);r(422,y+3,2,2,gold);
      }
    }
    // 'Tis the Season tin, turquoise gift bag, boots and the red-edged throw.
    frame(409,234,8,6,blue);r(410,235,6,1,chalk);r(412,236,2,3,red);
    r(374,246,9,4,aqua);r(374,246,8,1,mint);r(374,245,2,4,red);
    for(const x of [375,380]){frame(x,250,4,6,putty);r(x+1,251,2,2,dark);}
    f([[422,240],[430,239],[437,247],[434,260],[419,258]],dark);
    f([[422,241],[426,239],[432,241],[435,253],[431,256],[426,254]],chalk);
    line(427,253,431,255,red);line(431,255,434,253,red);r(430,248,2,3,red);
    portal('stairs',396,260,'Upstairs','parents-up','up',396,271,box(384,208,29,49));
    detail('step','On the steps',372,263,373,231,11,26);
    detail('stairs','The banister',426,262,413,207,25,55);
    // Six different woven medallions on the charcoal mat.
    frame(369,273,54,35,'#34313a',dark);
    const rings=[[red,'#b65d3a',gold,red],[olive,ivory,steel,dark],['#9c674a',ivory,'#d6874e',red],
      [steel,putty,'#46434a',dark],[olive,'#b6ac65','#94845a',dark],[green,red,honey,blue]];
    rings.forEach((colors,i)=>{
      const x=379+17*(i%3),y=i<3?282:299;
      colors.forEach((c,j)=>e(x,y,7-j*2,7-j*2,c));
      if(i===3)for(let j=0;j<8;j++)line(x,y,x+7*Math.sin(j*.785),y+7*Math.cos(j*.785),dark,2);
    });
    // The open red door sits to the left of the front mat.
    frame(349,268,20,40,'#812e28');r(350,269,17,2,'#bd5e3f');
    for(const x of [352,360])frame(x,288,6,17,'#933d2f','#602332');
    e(359,277,7,6,dark);e(359,277,6,5,time.night?blue:aqua);
    for(let j=-1;j<=1;j++)line(359,281,359+j*5,272,ink);
    e(367,286,1,1,gold);
    if(time.christmas){
      for(let j=0;j<22;j++){
        const x=358+6*Math.sin(j*.286),y=281+7*Math.cos(j*.286);
        e(x,y,2,2,j%2?ivory:chalk);
      }
      r(354,273,8,3,red);r(357,274,2,4,'#cd473d');
    }
    detail('foyer','Front door and rug',364,292,349,265,74,43);
    exit(396,'Wilmington');
    mats(351,319);frame(334,324,35,10,teal[0]);text(351,326,'FAMILY',linen);
    f([[347,311],[355,311],[351,315]],linen);
    portal('side-street',351,320,'Gage, Campbell & Nash','neighbor-street','down',351,298,box(333,309,36,26));
  }
  function musicRoom(){
    area('Dining & music room',166,144,177,180);
    // Cherry boards visible around the plain woven carpet.
    for(let y=143;y<324;y+=7){
      r(165,y,183,Math.min(7,324-y),['#924b3b','#ae6046','#a35645'][y%3]);
      r(165,y,183,1,'#743533');
      for(let x=170+(y%4)*8;x<348;x+=35){
        r(x,y,1,Math.min(7,324-y),'#814031');
        if(y<319&&x<332)r(x+3,y+3,8,1,'#c27b56');
      }
    }
    frame(184,194,143,111,'#e8cfa9','#be9078');r(186,196,139,107,'#efdab8');
    for(let j=0;j<670;j++){
      const n=noise(j,8);
      r(186+n%137,196+(n>>8&65535)%106,2,1,j%2?'#d7ae8e50':'#ffffd558');
    }
    r(165,143,149,44,'#f0b76d');r(165,172,149,3,ivory);r(165,172,149,1,chalk);
    r(165,186,149,2,ivory);r(165,188,149,2,shade);
    // Thirteen small framed pictures, then four black collage frames
    // over the upright. The little photo on a string hangs a bit lower.
    line(179,152,183,148,wood);line(183,148,187,152,wood);
    [[168,147,10,7],[179,152,9,7],[191,146,9,7],[203,148,6,8],[213,147,8,8],
     [171,156,6,8],[180,161,9,6],[192,154,7,9],[203,159,8,7],[215,157,6,6],
     [169,166,10,6],[192,165,8,6],[213,165,9,6]].forEach(([x,y,w,h],i)=>photo(x,y,w,h,i));
    for(let j=0;j<4;j++){
      const x=226+16*j;
      frame(x,147,14,18,dark);r(x+2,149,10,14,'#edc577');
      for(const y of [150,154,158,160])for(const u of y===150||y===160?[x+3,x+6,x+9]:[x+3,x+9]){
        r(u,y,2,2,(u+j)%2?wood:blue);r(u,y,1,1,linen);
      }
    }
    // Upright, open sheet music, two dark bottles and a jade vase.
    block('piano',222,181,69,21);front(221,202,71,38);
    r(224,198,69,7,shade);frame(222,171,69,31,dark);
    r(224,173,65,8,'#493341');r(224,192,65,8,'#1e1b2c');
    frame(220,169,73,4,'#503337',dark);r(221,169,71,1,'#995e47');
    frame(221,181,71,11,'#412739',dark);
    for(let i=0;i<22;i++){
      const x=224+i*3;
      r(x,183,2,6,chalk);
      if(i%7!==2&&i%7!==6)r(x+1,183,2,3,dark);
    }
    for(const x of [243,256]){
      frame(x,167,14,14,chalk,wood);
      for(let j=0;j<3;j++){
        const y=170+3*j;
        r(x+2,y,10,1,putty);r(x+3+j,y-1,1,2,ink);r(x+9-j,y,2,1,dark);
      }
    }
    r(268,167,3,14,'#de7957');
    for(const x of [226,233]){e(x,167,3,4,dark);r(x-1,160,3,6,dark);r(x-1,165,1,3,steel);}
    e(283,166,6,5,pine);e(283,165,5,4,'#4b9180');r(280,160,7,3,olive);
    r(280,163,2,2,'#b1ddad');r(281,160,4,1,mint);
    for(const x of [223,286])r(x,191,4,11,dark);
    for(const x of [252,258])r(x,199,3,3,gold);
    // Keep the key interaction on the instrument even without its seat.
    const bench=window.FarmMaterials?.prop('bench',256,210,{block:'bench',w:31,h:10,label:'Piano bench'})!==false;
    if(bench){
      frame(241,200,31,7,dark);r(243,201,27,2,'#684146');
      for(const x of [242,268])r(x,206,3,4,dark);
      block('bench',241,200,31,10);
    }
    detail('piano','Piano and photographs',232,211,166,144,125,55);
    look('piano',255,215,'Upright piano','A page is folded at the corner. Just before the double bar, someone has penciled in a different ending.',bench?box(239,199,34,13):box(222,181,69,21));

    counter(171,199,40);
    for(let i=0;i<4;i++){
      const x=175+7*i,y=171+i%2*3,c=[teal[1],aqua,'#ad6234',red][i];
      frame(x,y+5,6,11,c);r(x+1,y,4,6,ink);r(x+2,y+1,2,5,c);
      r(x+1,y,4,2,gold);r(x+1,y+8,4,1,chrome);r(x+1,y+11,4,3,linen);
    }
    look('wilm-bottles',187,213,'Corner cabinet','Gin, a few other bottles and two heavy glasses turned upside down.',box(169,172,42,29));
    frame(293,167,37,17,wood);frame(294,166,35,15,honey);
    e(303,172,7,6,dark);e(303,172,2,2,gold);
    for(let i=0;i<6;i++)r(313+i*2,168+i%3,2,10,[rose[2],teal[1],gold][i%3]);
    block('hi-fi',293,176,37,8);
    look('mark',311,192,'Mark’s record player','',box(292,162,39,25));
    planter(179,308);
    // One long bench, a pair of cane-backed chairs and a seat at the end.
    const diningBench=window.FarmMaterials?.prop('bench',215,273,{block:'dining-bench',w:13,h:42,label:'Dining bench'})!==false;
    block('dining',221,232,74,42);front(221,274,77,50);
    e(251,269,48,9,shade);
    for(const [x,y] of [[239,224],[279,226],[279,248]]){
      frame(x,y,17,21,'#a46a49',dark);r(x+1,y+1,15,2,'#503337');
      for(let u=0;u<12;u+=2)r(x+2+u,y+4,1,10,'#dca06e');
      r(x+2,y+14,14,4,'#503337');
    }
    for(const x of [215,270]){
      line(x,255,x+13,270,dark,2);line(x+12,255,x,270,dark,2);
    }
    if(diningBench){
      block('dining-bench',210,232,11,42);front(208,274,13,50);
      r(210,236,12,37,dark);frame(208,231,13,39,'#c78158',wood);
      r(209,232,2,36,'#e8a976');
    }
    frame(221,231,60,34,'#814837');r(222,232,58,29,'#c77955');
    for(let j=0;j<6;j++)r(224,233+5*j,55,1,'#d98e67');
    for(const x of [224,261])for(const y of [234,249]){
      frame(x,y,16,10,'#be2353','#9e2141');r(x+1,y+1,14,1,'#ed6480');
    }
    if(time.breakfast){
      for(const x of [232,269])for(const y of [239,254]){
        e(x,y,6,3,chalk);e(x,y,4,2,honey);r(x-2,y-1,3,2,gold);
        r(x+6,y-4,3,5,'#f89f3a');r(x+6,y-4,3,1,chalk);
      }
      for(let i=0;i<4;i++){e(250,250-2*i,7,3,cedar);e(250,249-2*i,7,3,'#f7b749');}
      r(248,241,4,2,chalk);steam(250,240,12);
      look('breakfast',263,283,'Luna’s breakfast','The pancakes are still steaming. Mei saved Luna the little strawberry shaped like a heart.',box(242,235,16,22));
    }else{
      // A tray, blue bottle, writing pad, glasses and soft grey bag.
      e(245,240,9,4,putty);e(245,238,9,4,linen);
      r(241,234,4,6,aqua);r(245,233,6,5,red);r(245,233,6,2,chalk);
      e(247,245,3,3,blue);r(246,239,3,5,teal[1]);r(246,242,1,2,mint);
      frame(259,238,19,12,dark);r(260,237,17,6,chalk);r(262,239,12,1,putty);
      r(266,252,8,1,gold);
      for(const x of [263,267])frame(x,255,4,3,honey,dark);
      r(251,247,6,13,ivory);r(251,246,6,2,dark);
      for(let i=0;i<3;i++)r(252+i%2*2,250+3*i,2,2,wood);
      frame(227,249,14,15,'#685655',dark);r(228,250,12,3,dark);
      for(const x of [229,237])r(x,245,2,8,'#695859');
      r(229,245,10,2,'#695859');r(230,256,8,1,putty);
    }
    if(diningBench)look('wilm-table',201,262,'Dining bench','You can see the kitchen from here. You can hear the piano from every room in the house.',box(208,231,13,40));
    detail('dining','Dining table',247,282,221,222,76,50);
  }
  function refrigerator(x,y){
    block('fridge',x,y+27,35,17);
    frame(x,y,35,44,steel,dark);r(x+1,y+1,32,41,chrome);
    for(let u=0;u<2;u++){
      const dx=x+u*17;
      r(dx+2,y+2,3,29,'#e6e4da');r(dx+14,y+2,2,30,'#8c969d');
      r(dx+2,y+34,14,2,steel);
    }
    r(x+17,y+1,1,31,dark);r(x,y+32,35,2,dark);
    for(let j=0;j<4;j++){
      for(let i=0;i<4;i++){
        if((i===1&&j<=1)||(i===2&&j>=2))continue;
        photo(x+2+i*8,y+3+j*7,6,6,i+j);
      }
    }
    // Two pieces of finger painting, one rainbow, the other nearly all red.
    for(let i=0;i<2;i++){
      const l=x+9+i*9,t=y+5+i*15;
      r(l,t,8,11,chalk);
      for(let j=0;j<10;j++)r(l+(j*3)%7,t+noise(i,j)%10,2,2,i&&j<8?red:[red,honey,green,blue][j%4]);
    }
    detail('fridge','Fridge photographs',239,64,x,y,35,44);
  }
  function breakfastBar(){
    block('island',261,88,96,24);front(256,112,105,45);
    e(307,111,57,6,shade);
    frame(261,90,91,21,pine,dark);r(263,96,87,3,'#153e37');
    for(const x of [269,298,327]){
      f([[x,95],[x+6,95],[x+4,103],[x+2,105]],ivory);r(x+1,96,2,6,chalk);
    }
    frame(256,81,99,16,'#c39066',wood);r(257,82,97,12,ivory);r(257,94,97,2,chalk);
    // Fruit hammock, mug, bottle and three apples.
    for(const x of [259,274]){line(x,78,267,87,wood,2);r(x,78,2,7,cedar);}
    line(259,79,266,81,chalk);line(266,81,274,79,chalk);
    for(let i=0;i<4;i++)e(262+i*3,82+i%2,2,2,i%2?gold:green);
    r(262,87,6,5,putty);r(263,87,4,4,chalk);r(263,87,4,1,honey);
    r(282,74,3,10,olive);r(281,79,5,11,pine);r(281,83,5,4,'#883648');r(282,73,3,2,wood);
    for(const [x,y] of [[278,88],[283,90],[289,87]]){
      e(x,y,3,3,'#a52d45');r(x-2,y-2,3,3,'#dc414a');r(x-1,y-2,1,1,'#ffaba4');r(x,y-4,1,2,wood);
    }
    frame(295,77,9,11,chalk,putty);r(297,80,4,4,green);frame(298,85,9,8,'#d19255',wood);r(301,86,2,6,ivory);
    e(314,82,7,4,'#e6e7e3');e(314,82,6,3,cedar);r(311,80,4,1,honey);
    // Watermelon platter with a few squares of holiday candy.
    e(323,89,11,5,pine);e(323,88,10,5,green);e(323,88,9,4,'#e92858');
    for(let j=0;j<9;j++){
      const u=323+Math.sin(.7*j)*7,v=88+Math.cos(.7*j)*3;
      r(u-1,v-1,3,2,[ivory,honey,wood][j%3]);r(u,v,1,1,chalk);
    }
    r(337,78,6,12,chalk);r(341,78,2,12,putty);r(339,78,2,1,wood);
    frame(346,78,6,11,dark);r(347,79,4,1,steel);
    // Pendant cords hang in the open space above the counter.
    for(const x of [271,305,339]){
      r(x,58,1,11,dark);
      e(x,72,11,9,'#ffd47340');e(x,72,7,7,'#fff7ab63');
      frame(x-4,68,9,9,'#ffe38b','#9f6447');r(x-2,66,5,3,dark);
      r(x-3,69,1,6,chalk);r(x-1,70,3,6,'#fffef4');r(x-3,76,7,1,linen);
    }
    for(const [x,y] of [[266,104],[295,104],[323,104],[348,96]]){
      r(x,y,2,11,dark);r(x+11,y,2,11,dark);r(x,y+7,13,1,dark);
      frame(x-1,y-3,15,6,dark);r(x,y-2,13,1,'#53474c');
    }
    r(265,100,13,3,aqua);r(268,99,11,3,red);r(295,98,13,6,ivory);r(296,99,11,1,chalk);
    for(let x=297;x<306;x+=2)r(x,101,1,2,wood);
    detail('island','Kitchen island',308,121,256,59,106,56);
  }
  function kitchen(){
    area('Kitchen',165,5,320,133);
    tile(165,36,320,102,['#bf9c7d','#e6c39a','#edcda2']);
    r(165,8,320,28,olive);r(165,8,320,2,ivory);r(165,32,320,4,ivory);
    // Continuous cabinetry to the left of the fridge.
    for(const x of [168,192]){
      panel(x,10,24,23);panel(x,43,24,13);
      r(x+(x===168?19:3),27,2,2,steel);r(x+9,47,6,1,steel);
    }
    block('counter',168,40,48,16);
    frame(167,35,51,10,ivory,putty);r(168,42,49,2,chalk);
    for(let i=0;i<4;i++){
      const x=171+i*11;
      frame(x,34,9,7,[steel,cedar,pine,red][i],wood);
      r(x+1,32,7,2,chrome);r(x+3,36,3,3,linen);
    }
    door('patio',441,'Yard','parents-yard');
    for(let x of [427,442]){
      frame(x,15,13,20,time.night?'#283353':'#93cad3',chalk);r(x+6,16,1,18,chalk);
      for(const y of [15,22,29])r(x,y,13,1,chalk);
    }
    r(452,25,2,2,gold);
    refrigerator(219,12);
    // White inset cabinets over the narrow glass tile border.
    block('counter',254,40,155,16);r(254,18,155,20,'#e5d0b3');
    for(let x=254;x<409;x+=4)for(const y of [29,32])r(x,y,3,2,noise(x,y)%2?steel:wood);
    for(let i=0;i<10;i++){
      const x=256+i*15;
      if(i<3||i>=6){panel(x,9,15,16);r(x+(i%2?3:10),20,2,2,steel);}
      panel(x,42,15,14);r(x+5,45,6,1,steel);
    }
    frame(253,36,158,9,ivory,putty);r(254,42,156,2,chalk);
    for(const x of [301,324]){
      frame(x,9,22,23,time.night?'#2d3b55':'#8bd5e4',chalk);
      r(x+1,10,2,21,'#b6cfa8');r(x+1,20,20,2,chalk);r(x,31,22,2,ivory);
    }
    // Toaster oven, coffee, sink and herb pot.
    frame(255,29,20,12,steel);frame(256,31,14,9,dark);r(258,36,10,2,honey);
    for(let y=32;y<40;y+=3)r(272,y,2,2,chrome);
    frame(279,24,13,17,dark);r(280,28,11,6,chrome);r(284,30,4,2,'#007dfe');r(282,35,7,5,steel);
    frame(302,36,25,6,steel,putty);r(304,37,21,3,chrome);
    r(316,29,2,9,steel);r(311,28,6,2,steel);r(310,29,2,5,steel);r(311,29,5,1,chalk);
    r(332,34,7,6,cedar);e(333,31,3,3,green);e(338,32,3,3,pine);
    // A steel microwave, stand mixer, jars and the simmering kettle.
    frame(351,13,30,13,steel);frame(353,15,19,9,dark);r(355,16,12,1,'#635464');r(376,16,4,2,aqua);
    e(350,37,5,4,chrome);r(345,30,3,10,ivory);r(345,29,11,4,chalk);r(352,33,1,4,steel);
    for(let x=390;x<407;x+=5){frame(x,32,5,8,cedar);r(x+1,34,3,3,linen);r(x,31,5,2,red);}
    frame(361,36,25,7,steel,dark);e(375,36,6,4,'#af4736');r(371,33,8,2,honey);
    r(373,30,4,3,dark);r(367,32,5,3,wood);steam(368,31,13);
    if(time.breakfast){
      e(365,39,5,3,dark);e(365,38,4,2,chalk);r(364,37,3,2,gold);
    }
    look('kitchen',374,65,'Kettle','',box(360,26,27,19));
    detail('oven','Toaster oven',264,68,255,24,22,20);
    detail('kitchen','Kitchen windows',312,65,277,8,81,49);
    breakfastBar();
    // Plants at the French doors and the low, carved sideboard.
    fern(473,52);fern(468,72);
    counter(413,110,43);front(411,110,46,43);
    for(let i=0;i<3;i++){
      const x=414+14*i;
      frame(x,97,14,12,'#ba8155',wood);r(x+1,98,12,1,'#f4c58e');
      for(let j=0;j<3;j++)r(x+2+4*j,100,2,7,'#895338');
      r(x+5,100,4,2,ink);
      photo(x+1,85+i%2,9,10,i);
    }
    for(let i=0;i<5;i++){
      const a=i*1.257,b=a+.628;
      f([[435,77],[435+13*Math.sin(a),77-13*Math.cos(a)],[435+6*Math.sin(b),77-6*Math.cos(b)]],gold);
    }
    e(435,77,12,12,'#ffd25a50');e(435,77,4,4,chalk);
  }
  function shelving(x,y){
    // Chrome wire racks, one for bottles, the other for fabric bins.
    r(x+1,y+4,62,50,shade);
    for(let j=0;j<2;j++){
      const a=x+31*j;
      frame(a,y,31,52,'#584448',dark);
      for(const u of [a,a+29]){r(u,y-2,2,55,steel);r(u,y-1,1,52,chrome);}
      for(let i=0;i<4;i++){
        const t=y+i*12;
        r(a+1,t,29,2,steel);r(a+1,t,29,1,chrome);
        if(j&&i===1){
          for(let u=a+2;u<a+29;u+=9){
            frame(u,t+3,9,9,'#45505b',dark);r(u+2,t+5,5,1,ivory);
          }
        }else if(!j&&i===1){
          for(let u=a+3;u<a+28;u+=7){
            const c=u%2?ivory:chrome;
            r(u,t+4,6,8,c);r(u+2,t+2,3,3,c);r(u+1,t+6,4,4,u%2?aqua:teal[1]);
          }
        }else{
          for(let u=a+2;u<a+25;){
            const n=noise(u,t),h=4+n%6,w=4+n%4;
            r(u,t+12-h,w,h,[olive,ivory,blue,red,putty,cedar][n%6]);r(u+1,t+12-h,w-2,1,linen);
            if(h>6)r(u+1,t+14-h,2,2,steel);
            u+=w+1;
          }
        }
      }
      r(a+1,y+48,29,1,chrome);
    }
    for(const u of [x+3,x+11,x+46]){
      e(u,y-3,4,3,steel);r(u-4,y-6,9,2,chrome);r(u-1,y-8,3,2,dark);
    }
    for(let i=0;i<18;i++){
      const v=i*Math.PI/9;
      line(x+29,14,x+29+10*Math.cos(v),14+9*Math.sin(v),'#794627');
    }
    e(x+29,14,5,5,ink);e(x+29,14,3,3,wood);
    block('storage',x,y+32,62,20);
    detail('garage-shelves','The wire racks',x+39,y+61,x,y-19,62,71);
  }
  function loftDoor(){
    // Facing west toward the garage, the loft door is on the left,
    // just before the white steps. The flight is entirely behind it.
    block('loft door',180,126,36,11);
    frame(180,126,36,17,ivory,wood);
    r(181,127,34,14,chalk);r(183,128,30,13,putty);
    for(const x of [184,199]){
      frame(x,128,14,12,'#f5e6ca',putty);
      r(x+1,129,12,1,chalk);r(x+1,138,12,1,ivory);
    }
    frame(186,130,24,10,pine,wood);text(198,132,'LOFT',linen);
    e(212,135,2,2,wood);r(211,134,2,2,gold);
    f([[194,120],[202,120],[198,124]],wood);
    f([[195,120],[201,120],[198,123]],chalk);
    portal('loft',198,123,'Loft','parents-loft','down',198,107,box(180,118,36,25));
  }
  function garage(){
    area('Garage',8,8,154,316);
    r(8,8,151,31,'#e2a35b');r(8,36,151,288,'#a9a19a');
    for(let j=0;j<900;j++){
      const n=noise(j,43);
      r(8+n%148,36+((n>>>10)%288),1+n%3,1,n%2?'#726d742e':'#fff7d52c');
    }
    door('garage',94,'Pool','parents-yard');
    wall(159,6,6,69);wall(159,116,6,208);
    shelving(11,25);
    // The old white refrigerator has magnets and an ice dispenser.
    block('fridge',118,45,36,18);frame(118,16,36,47,ivory,steel);
    r(119,17,34,2,chalk);r(134,17,1,45,putty);r(131,24,2,26,putty);r(136,24,2,26,putty);
    r(130,24,1,26,chalk);r(135,24,1,26,chalk);frame(120,32,10,12,putty,steel);
    r(121,35,8,6,wood);r(123,35,4,3,ivory);
    for(let i=0;i<4;i++)photo(139+i%2*7,21+i*5,7,7,i);
    look('wilm-fridge',129,70,'Garage refrigerator','You can hear the motor shut off. For a few seconds the whole garage goes quiet.',box(118,14,36,50));
    // Two black anti-slip strips on each of four scuffed white steps.
    for(let j=0;j<4;j++){
      const x=143+j*9;
      r(x,75,9,41,putty);r(x+1,75,8,41,ivory);r(x+2,76,1,40,chalk);
      for(let k=0;k<2;k++)for(let y=79;y<112;y++)
        r(x+3+k*3+(y%8<3?1:0),y,1,1,dark);
    }
    for(const y of [74,115])beam(142,y,37,4);
    for(let i=0;i<5;i++)for(let j=0;j<2;j++){
      const x=113+8*i+3*j;
      e(x,122,2,5,dark);r(x-1,119,3,6,[wood,steel,teal[1],cedar,dark][i]);
      r(x,122,1,2,putty);
    }
    r(121,79,16,30,'#687d95');r(122,80,14,28,'#7e93a5');
    detail('garage-steps','Four steps',140,97,121,74,58,53);
    // A thin orange-striped runner with fringed ends.
    for(let y=96;y<118;y+=2)r(36,y,67,1,ivory);
    r(39,95,61,24,ivory);
    for(const y of [96,102,109,116]){
      r(39,y,61,2,'#e09966');r(39,y+2,61,1,'#faf1d0');
    }
    for(const x of [17,55]){
      frame(x,130,37,36,'#eee3cf',blue);r(x+1,132,35,5,'#a8bdc4');
      for(let i=0;i<3;i++)e(x+5+i*6,134,2,2,blue);
      e(x+18,151,12,12,blue);e(x+18,151,10,10,chrome);e(x+18,151,8,8,dark);
    }
    frame(21,119,8,11,'#da6847');r(23,116,4,4,teal[1]);r(23,122,4,5,linen);
    block('laundry',17,145,75,21);
    motion.push(({ellipse:e},n)=>{
      for(let i=0;i<3;i++)e(35+Math.cos(2*n+i)*5,151+Math.sin(n*2+i)*5,3,2,[chrome,teal[2],linen][i]);
    });
    look('wilm-wash',47,174,'Washer & dryer','Two socks keep catching on the other side of the glass.',box(17,119,76,47));
    // The glass-front cabinet and its little sock monkey.
    frame(125,134,30,49,ivory,wood);frame(124,165,32,6,honey,wood);
    for(const x of [127,140]){
      frame(x,137,13,24,steel,putty);
      for(const y of [140,148,155]){
        r(x+1,y+4,11,1,ivory);r(x+3,y,6,4,y%3?chrome:blue);
      }
      r(x+2,139,2,19,'#ffffff4d');
      panel(x,171,13,11);
    }
    frame(128,126,23,9,green,pine);r(129,127,21,2,gold);r(135,129,8,4,linen);
    e(125,154,4,4,wood);e(125,155,3,2,ivory);r(123,155,5,1,red);r(123,158,5,7,wood);
    for(const x of [121,128])r(x,160,2,7,putty);
    block('cabinet',125,163,30,20);front(124,183,32,58);
    detail('cabinet','Sock monkey',117,165,120,127,36,47);
    // Freestanding painted doors divide the workshop from storage.
    block('divider',64,213,88,19);front(61,232,94,63);
    frame(67,176,39,50,'#625855',wood);
    r(69,178,35,46,'#86937b');
    for(let i=0;i<33;i++){
      const x=71+noise(i,12)%30,y=181+noise(i,19)%35;
      e(x,y,3,5,i%3?olive:pine);r(x-1,y-3,2,5,i%2?green:'#8cb869');
    }
    for(const y of [176,195,216])r(67,y,39,3,wood);
    e(87,197,9,9,blue);e(87,197,7,7,teal[1]);e(89,196,4,5,aqua);
    frame(106,176,34,50,ivory,wood);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)r(109+9*i,179+9*j,8,8,'#607489');
    r(108,209,3,3,wood);r(109,209,1,1,gold);
    if(time.christmas)for(let j=0;j<8;j++){
      const x=68+j*10,y=176+Math.sin(j*.86)*4;
      r(x,y,10,1,ink);r(x+5,y+1,2,3,j%2?red:honey);r(x+5,y+2,1,1,gold);
    }
    // White work table, open carton, paper towels, wheeled cleaner.
    for(const x of [67,102])r(x,213,3,20,ivory);
    frame(65,208,42,14,ivory,wood);r(66,209,40,6,chalk);
    for(const x of [72,94])r(x,217,6,2,wood);
    frame(83,202,16,10,cedar,wood);r(81,200,8,4,honey);r(94,200,7,4,honey);
    r(78,202,5,11,ivory);r(78,202,4,1,chalk);r(69,207,7,5,blue);
    for(const x of [113,127])e(x,228,4,5,dark);
    e(120,221,11,8,steel);r(114,215,13,8,chrome);frame(114,202,13,12,ivory,dark);
    r(115,204,11,4,blue);r(118,200,5,3,dark);r(119,209,4,3,steel);
    detail('garage','Garage worktable',93,240,62,174,89,60);
    for(let j=0;j<4;j++){
      const x=12+j%2*16,y=207+Math.floor(j/2)*20;
      frame(x,y,15,19,cedar);r(x+1,y+1,13,7,honey);r(x+6,y,3,19,'#ffd686');r(x+2,y+12,5,3,linen);
    }
    block('storage',12,207,32,40);
    // Four panes across the closed overhead door. Light under the seal.
    frame(19,296,128,30,steel,dark);
    for(let y=297;y<321;y+=6)r(21,y,124,5,chrome);
    for(let x=26;x<130;x+=30){
      frame(x,298,22,9,time.night?dark:blue,chalk);r(x+2,300,9,1,aqua);r(x+13,303,5,1,linen);
    }
    r(21,322,124,2,gold);
    f([[20,321],[146,321],[130,277],[46,277]],'#fff3a932');
    look('wilm-drive',83,286,'Driveway','The bedroom over this garage was Jason’s in high school. The stairs up are just inside the kitchen.',box(18,294,130,29));
  }

  kitchen();garage();
  // Leave two broad openings, so the dining room and living room meet
  // behind the stairs without a loading screen or a detour through the hall.
  wall(165,137,150,6);loftDoor();threshold(333,137,36);wall(352,137,27,6);
  wall(413,137,32,6);threshold(462,137,34);
  tile(353,143,86,57,['#62939c','#cbe9da','#a4d0c0']);
  wall(348,142,6,64);wall(438,142,6,64);wall(350,202,91,6);threshold(396,137,34);
  area('Half bath',352,139,86,69);
  counter(359,167,20);e(369,152,7,4,blue);e(369,151,6,3,chrome);r(368,145,2,5,ink);
  frame(410,146,18,12,linen,blue);e(419,162,8,6,blue);e(419,161,7,6,linen);e(419,160,4,3,chrome);
  block('toilet',410,151,18,18);rug(373,176,38,18,teal);
  musicRoom();entrance();
  FarmWilmingtonLiving(a,{detail,pager,line,photo,fern});
  return [[500,216],[280,204],[478,90],[188,222],[561,257],[535,289],[371,93],[250,294]];
};
