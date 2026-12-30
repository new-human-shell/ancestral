/* Tiny pictures for the paper and the record sleeve. All of these use the
   same integer brush as the world. No system fonts, textures or downloads. */
'use strict';
window.FarmOldPortraits=(()=>{
  const navy='#12132d',ink='#090d20',paper='#fff5d9',white='#fffeef';
  const {round,hypot,cos,sin}=Math;
  function star({r},x,y,c=white,size=1){
    r(x-size,y,2*size+1,1,c);r(x,y-size,1,2*size+1,c);r(x,y,1,1,white);
  }
  function stars(a,n){
    for(let i=0;i<n;i++){
      const x=FarmArt.noise(i,5)%a.w,y=FarmArt.noise(9,i)%a.h;
      a.r(x,y,1,1,['#555690','#9d9bcf','#52618a',paper][i%4]);
    }
  }

  function skeleton(a){
    const {r,e,f,line,box}=a,blue='#687ba6',shade='#a3b9cc',bone='#f2efdd';
    const brass='#dc7829',amber='#faaf24',gold='#ffdd56',shine='#fff9ac',copper='#873724';
    a.fade(0,48,['#0f0c27','#130e30','#1c1740','#292050','#38295f']);
    stars(a,76);
    star(a,4,7,'#99e4ff');star(a,35,10,'#ffd891',2);star(a,43,41,'#cec2fe');
    // Three neck joints and a formal collar, even after all these years.
    f([[0,48],[0,44],[8,39],[21,36],[35,43],[38,48]],ink);
    f([[0,48],[5,43],[12,39],[23,39],[27,43],[19,48]],blue);
    for(let y=34;y<44;y+=4){
      box(10,y,11,5,shade,ink);r(13,y+2,6,2,bone);
    }
    f([[5,40],[11,39],[16,44],[22,39],[28,42],[24,48],[10,48]],bone);
    f([[10,42],[16,44],[22,42],[22,48],[16,46],[10,48]],'#bc3556');
    box(14,43,5,5,'#ed654b',ink,'#ffac73');
    // Squint, cheekbones, articulated jaw.
    e(15,19,15,15,ink);e(15,18,14,14,blue);e(16,17,13,12,shade);
    e(17,16,12,11,bone);e(14,11,7,4,white);
    f([[5,20],[8,16],[10,22],[9,27],[6,25]],'#d7d4cd');
    f([[9,26],[26,21],[30,25],[29,28],[27,29],[27,34],[24,38],[15,39],[10,35]],ink);
    f([[11,26],[24,25],[25,33],[24,36],[17,37],[13,33]],shade);
    f([[11,25],[17,29],[22,28],[22,35],[18,37],[16,35],[15,31]],bone);
    f([[8,19],[11,15],[16,16],[20,19],[17,25],[11,25],[8,23]],ink);
    f([[22,19],[27,14],[29,16],[29,21],[26,24],[23,23]],ink);
    f([[8,17],[12,14],[20,18],[19,20],[12,17]],shade);
    line(22,18,26,14,shade);
    r(14,19,3,4,white);r(15,20,2,2,navy);r(26,18,2,3,white);r(27,18,1,2,navy);
    line(18,19,18,23,bone);line(21,19,22,23,bone);
    f([[19,24],[21,21],[24,26],[22,27],[21,25],[18,27]],ink);
    f([[9,26],[15,24],[19,27],[25,26],[27,23],[29,26],[25,29],[16,29]],bone);
    line(12,25,15,26,white);
    f([[15,27],[19,29],[27,27],[26,34],[22,36],[17,34]],ink);
    for(const [x,y] of [[16,28],[19,29],[22,29],[25,28]]){
      r(x,y,2,3,white);r(x,y+4,2,2,bone);
    }
    line(11,32,15,36,blue);r(19,36,5,1,white);
    // The bell faces away from the mouthpiece. The three pistons sit
    // over a loop of brass, with little bony fingers on the buttons.
    for(const [c,size,k] of [[ink,5,-2],[brass,3,-1],[gold,1,0]]){
      line(30+k,30+k,32+k,35+k,c,size);
      line(32+k,35+k,39+k,33+k,c,size);
      line(39+k,33+k,38+k,28+k,c,size);
    }
    line(25,30,38,26,ink,5);line(26,31,39,27,amber,3);line(27,31,39,27,shine);
    box(24,29,4,6,gold,copper,shine);
    for(let i=0;i<3;i++){
      const x=29+i*3,y=25-i;
      r(x,y,2,8,copper);r(x,y,1,7,gold);r(x-1,y,3,1,shine);
      r(x-2,y-4,4,4,ink);r(x-1,y-3,2,3,white);r(x,y-3,1,1,shade);
    }
    f([[35,27],[38,24],[39,19],[41,17],[47,32],[42,31],[37,30]],ink);
    f([[36,27],[39,24],[40,20],[45,31],[42,30],[37,29]],brass);
    f([[36,27],[40,22],[43,28],[37,28]],gold);
    line(37,27,40,24,shine);
    line(39,18,45,31,ink,3);line(39,18,45,30,gold,2);line(39,18,44,28,shine);
    line(41,20,46,30,copper);r(42,20,1,3,amber);
    f([[39,19],[42,16],[47,25],[47,31],[43,29]],amber);
    f([[41,18],[43,19],[47,26],[46,29]],copper);
    line(40,18,46,31,shine);line(39,18,41,16,gold);r(45,28,1,2,white);
    star(a,39,18,white,2);star(a,36,34,shine);
    // A single eighth note.
    e(38,6,2,1,gold);r(39,2,1,5,gold);line(40,2,43,3,gold);
  }

  function acting(a){
    const {r,e,f,line}=a;
    const dark='#111228',iris='#222043',blue='#333360',aqua='#58bbc1',mist='#9de8dc',
      ruby='#883950',rose='#be5261',blush='#f48072',peach='#ffad82',sand='#ffce9a',lit='#ffe1ac';
    a.fade(0,120,['#17162e','#1e1a35','#2c2040','#3b2546','#4b294d','#5a2e50']);
    // A red theatrical spotlight seen through the deep blue hair.
    e(103,63,72,72,'#993f59');e(103,60,68,70,'#ea685e');e(104,53,63,62,'#ff9b65');
    for(let i=0;i<430;i++)r(FarmArt.noise(i,4)%160,FarmArt.noise(i,8)%120,1,1,i%3?'#ffddd519':'#25143920');
    f([[38,120],[45,98],[56,83],[52,55],[53,16],[71,0],[147,0],[160,14],[160,120]],dark);
    f([[31,120],[53,108],[76,101],[92,90],[123,90],[132,105],[159,113],[160,120]],iris);
    f([[49,119],[69,108],[78,104],[74,112],[59,120]],blue);
    f([[77,120],[88,97],[89,84],[126,82],[126,99],[137,110],[128,120]],ruby);
    f([[90,100],[101,108],[116,105],[132,116],[128,120],[88,120]],blush);
    f([[86,98],[103,111],[116,106],[119,109],[102,116]],rose);
    // Ear, face and planes of the cheek, lit from stage left.
    e(64,62,7,13,rose);e(65,61,6,10,peach);e(65,60,3,6,ruby);
    e(146,59,7,14,ruby);e(146,59,4,10,blush);
    f([[61,34],[68,13],[135,8],[148,36],[144,65],[136,86],[113,105],[100,106],[88,100],[73,85],[65,66]],ruby);
    f([[63,36],[72,14],[129,11],[144,39],[137,73],[131,86],[111,104],[100,103],[90,97],[73,82],[67,64]],blush);
    f([[63,39],[74,13],[120,12],[127,30],[122,38],[115,45],[115,56],[109,63],[115,78],[126,82],[113,96],[107,101],[99,101],[75,81],[68,65]],peach);
    f([[67,41],[74,22],[103,18],[113,33],[106,48],[101,63],[94,67],[96,76],[87,83],[77,77],[70,64]],sand);
    f([[70,38],[75,29],[91,22],[80,35],[73,54]],lit);
    f([[74,61],[88,60],[98,65],[94,69],[80,71]],blush);
    f([[112,54],[123,44],[135,42],[140,46],[124,55],[118,63]],rose);
    f([[102,51],[107,52],[111,65],[116,70],[112,74],[99,74],[96,70]],blush);
    f([[105,50],[107,54],[108,64],[113,68],[108,70],[100,68]],sand);
    f([[104,55],[105,66],[109,67],[104,69],[102,67]],lit);
    line(98,71,101,72,ruby);line(110,72,113,70,ruby);r(104,73,5,1,rose);
    // A parted, almost steady mouth.
    f([[91,84],[100,79],[104,80],[108,79],[119,84],[113,90],[106,92],[99,91]],rose);
    f([[91,84],[100,81],[104,82],[109,81],[119,84],[111,87],[100,87]],ruby);
    f([[92,84],[102,83],[108,83],[119,84],[109,87],[100,87]],dark);
    r(100,83,10,1,sand);r(98,84,14,1,peach);
    r(99,88,10,2,blush);r(100,88,7,1,lit);r(100,94,10,1,blush);
    line(92,83,90,86,ruby);line(117,83,120,85,ruby);
    // The lashes follow the angle of the brow. Mirrored paint runs in
    // different lengths down the two cheeks, like wet stage make-up.
    const colors=['#fa3c51','#ff9136','#fae05b','#68e7a4','#4ecbf0','#7a80ff','#b764da'];
    for(const s of [-1,1]){
      const shape=(points,c)=>f(points.map(([x,y])=>[104+s*x,y]),c);
      const x=104+s*21;
      shape([[5,36],[10,38],[19,34],[26,34],[34,39],[28,32],[21,30],[14,32],[8,32]],rose);
      shape([[5,33],[10,34],[17,31],[23,31],[33,36],[28,30],[19,28],[10,30],[7,28]],dark);
      shape([[7,47],[14,40],[25,40],[34,45],[27,55],[16,57],[8,54]],rose);
      shape([[8,52],[12,47],[20,43],[29,45],[33,44],[30,53],[22,58],[14,57]],iris);
      shape([[9,52],[13,47],[20,44],[27,46],[29,50],[26,54],[20,56],[13,55]],paper);
      e(x-1,50,6,7,dark);e(x-1,50,5,6,'#356379');e(x-1,49,4,5,dark);
      r(x-4,53,2,2,aqua);r(x,54,2,1,mist);r(x-3,46,3,3,white);r(x+1,50,1,1,white);
      shape([[9,51],[12,45],[19,41],[27,42],[36,47],[28,47],[25,45],[18,44],[13,47]],dark);
      shape([[24,44],[36,42],[31,47],[28,49]],dark);
      shape([[9,56],[18,57],[25,55],[32,52],[31,59],[25,64],[11,64]],iris);
      for(let j=0;j<colors.length;j++){
        const u=104+s*(12+3*j),y=59-Math.max(0,j-2),length=7+(s<0?[1,8,13,4,14,6,0]:[6,2,8,16,4,9,2])[j];
        const k=s<0?-3:0;
        r(u+k,y,3,length,colors[j]);
        if(length>10){
          r(u+k,y+8,1,length-6,colors[j]);
          e(u+k,y+length+1,1,2,colors[j]);r(u+k,y+length,1,1,white);
        }
        r(u+k,y,3,1,'#fff7e675');
      }
      line(104+s*12,55,104+s*16,56,white);
      r(104+s*29,53,1,2,white);
    }
    // Swept fringe, counterlight and a few deliberate flyaways.
    f([[50,58],[49,33],[59,13],[69,0],[145,0],[156,17],[158,68],[148,99],[145,60],[141,37],[130,27],[119,14],[99,13],[84,20],[68,34],[62,53],[65,97],[56,85]],dark);
    f([[102,0],[96,12],[90,16],[84,26],[77,28],[82,23],[68,30],[59,44],[62,31],[74,18],[58,31],[53,51],[47,61],[48,39],[55,18],[64,0]],iris);
    f([[103,0],[93,13],[85,21],[87,17],[74,25],[91,7]],blue);
    f([[72,0],[57,18],[54,26],[65,16],[53,35],[51,48],[44,64],[47,45],[47,32],[58,11],[59,0]],'#345c79');
    f([[64,0],[51,22],[47,39],[42,49],[46,29],[55,10]],aqua);
    f([[59,42],[59,69],[66,83],[67,102],[59,91],[54,74]],blue);
    f([[64,32],[65,51],[69,64],[66,60],[65,76],[61,57]],iris);
    f([[105,3],[119,17],[131,31],[130,24],[143,43],[148,71],[154,54],[151,25],[137,0]],iris);
    f([[119,6],[136,23],[128,11],[149,31],[143,17],[131,4]],blue);
    f([[143,0],[156,17],[160,28],[160,48],[154,29],[144,19],[150,20]],rose);
    f([[149,58],[151,80],[144,98],[141,102],[148,100],[156,72]],blue);
    line(53,49,46,74,aqua);line(46,74,49,92,aqua);line(138,24,149,40,ruby);
    line(52,77,63,101,blue,2);line(74,22,84,15,mist);
    line(78,28,75,42,dark);line(75,42,71,49,dark);
    // Hand-set titles using the same pixel alphabet as the street signs.
    for(const [x,y,title,size] of [[28,22,'THIS',3],[16,42,'IS',3],[30,63,'ACTING',2]]){
      for(let u=-1;u<=2;u++)for(let v=-1;v<=2;v++)a.text(x+u,y+v,title,dark,size);
      a.text(x,y,title,white,size);
    }
    for(let k=0;k<7;k++)r(5+7*k,80,7,2,colors[k]);
  }

  function friday(a){
    const {r,f,line,e}=a;
    a.fade(0,32,['#2c1b45','#532955','#803254','#bb4057','#f76851','#ffac63']);
    e(16,18,9,9,'#ffb05c');e(16,18,7,7,'#ffda88');
    for(const [x,y,w] of [[-1,8,9],[26,11,9],[0,17,9],[22,18,12],[5,13,6]])r(x,y,w,1,'#df5854');
    f([[0,26],[9,23],[16,19],[24,23],[32,25],[32,32],[0,32]],navy);
    f([[0,29],[9,26],[17,22],[32,30],[32,32],[0,32]],ink);
    for(const x of [4,27]){
      r(x,14,2,11,ink);r(x-2,17,6,2,ink);
    }
    r(14,3,4,21,ink);r(8,8,16,4,ink);r(15,4,1,16,'#873c45');r(9,9,14,1,'#873c45');
    line(17,12,17,18,'#52253e');
    star(a,25,4,paper);
  }
  function easter(a){
    const {r,e,line,f}=a;
    a.fade(0,32,['#237e92','#4fb7be','#8dd8bd','#d4eb96','#568953']);
    e(26,4,7,7,'#ffe8a1');
    for(let x=-2;x<36;x+=5)e(x,29,6,5,'#236255');
    for(const [x,y,c,b] of [[22,16,'#833478','#e76a9e'],[10,20,'#465aa0','#67c5e5']]){
      e(x,y,7,10,navy);e(x,y,6,9,c);e(x-1,y-1,5,8,b);
      for(let i=-5;i<=5;i++){
        r(x+i,y-2+Math.abs(i)%3,1,2,'#ffda66');
        r(x+i,y+3-(i%2===0?1:0),1,1,white);
      }
      line(x-3,y-6,x-1,y-7,white);r(x-4,y-4,1,1,white);
    }
    for(const x of [0,5,10,19,23,28,32])f([[x,32],[x-3,24+x%5],[x+4,30],[x+6,24],[x+7,32]],'#7bba5f');
    for(let k=0;k<5;k++){
      const t=k*2*Math.PI/5;
      e(8+round(4*cos(t)),7+round(4*sin(t)),2,2,paper);
    }
    e(8,7,2,2,'#ed942b');
    star(a,24,4);
  }
  function resurrection(a){
    const {r,e,line,f}=a;
    a.fade(0,32,['#4f4281','#997294','#ffb47e','#ffe89f','#80a557']);
    e(23,11,9,9,'#ffed9f');e(23,11,6,6,white);
    f([[0,10],[6,8],[15,11],[24,22],[32,23],[32,32],[0,32]],'#755071');
    f([[0,14],[7,10],[16,14],[23,22],[26,31],[0,32]],'#443658');
    e(13,21,9,11,'#a66b7b');e(13,21,8,10,navy);
    e(13,22,6,9,'#e59e65');e(14,23,6,9,'#ffde82');
    e(15,24,5,8,white);line(6,15,8,13,'#f4a482');line(11,11,14,11,'#f4a482');
    r(0,25,32,7,'#4c794c');
    f([[9,25],[20,25],[32,29],[32,32],[4,32]],'#f5bc6d');
    f([[12,25],[18,25],[27,30],[6,29]],'#fff3ae');
    e(5,23,6,6,navy);e(5,22,5,5,'#887091');e(4,21,4,4,'#b294a2');
    line(3,18,6,18,paper);r(8,20,1,4,'#e9b6a0');
    f([[21,26],[24,25],[28,26],[26,27],[30,29],[23,28]],white);
    r(23,27,3,1,'#a99d9c');
    star(a,20,10,white,3);star(a,13,4,paper);
  }
  function eclipse(a,lunar){
    const {r,e,line}=a;
    a.fade(0,32,lunar?['#110d27','#1c1940','#32204e']:['#081223','#0e1c35','#17294b']);
    stars(a,33);
    if(lunar){
      // The lunar disc is still visible through the copper umbra.
      const palette=['#863447','#d35945','#f69057','#ffcd80','#ffebbb','#fffcea'];
      for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){
        if(hypot(x,y)>12.25)continue;
        const d=hypot(x+8,y-7),light=d<7?0:d<11?1:d<12?2:d<13?3:d<15?4:5;
        const crater=[[-3,-6,3],[5,-5,2],[-4,4,3],[7,1,2],[3,7,1]]
          .some(([u,v,b])=>hypot(x-u,y-v)<b);
        r(16+x,16+y,1,1,palette[Math.max(0,light-Number(crater||FarmArt.noise(x,y)%6===0))]);
      }
      star(a,3,5,paper);star(a,27,27,'#acd7ff');
    }else{
      for(let i=0;i<60;i++){
        const t=i*Math.PI/30,l=10+FarmArt.noise(i,3)%7;
        line(16+round(8*cos(t)),16+round(8*sin(t)),16+round(l*cos(t)),16+round(l*sin(t)),
          ['#52608a','#334467','#97bace','#667aa3'][i%4]);
      }
      e(16,16,11,11,'#7b9fc3');e(16,16,10,10,'#d0ebee');e(16,16,9,9,white);
      e(16,16,8,8,'#07081a');r(18,25,2,1,'#f35464');r(7,17,1,2,'#f05d49');
      e(22,9,3,3,'#ffcb6b');e(22,9,2,2,white);star(a,22,9,white,5);
    }
  }
  const plates={skeleton,acting,friday,easter,resurrection,moon:a=>eclipse(a,true),sun:a=>eclipse(a,false)};
  function draw(canvas,id){
    if(!Object.hasOwn(plates,id))return false;
    const a=FarmPlacesArt.kit(canvas);
    a.d.save();a.d.resetTransform();
    plates[id](a);
    a.d.restore();
    return true;
  }
  return {draw};
})();
