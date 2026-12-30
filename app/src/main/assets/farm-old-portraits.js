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
    const {r,e,f,line}=a,black='#050505',deep='#28291f',dark='#535344',
      shadow='#777958',bone='#a8a67a',ivory='#d0c58d',lit='#e2d5a1',
      tarnish='#4e3a16',brass='#8f6b22',gold='#c4a247',shine='#e5cf79';
    // A little weather-beaten three-quarter skull. The empty eyes and
    // looming brass bell are the joke, not a cartoon face or a costume.
    r(0,0,48,48,black);
    f([[3,9],[7,4],[14,2],[21,3],[25,7],[28,13],[29,19],[25,24],
       [23,27],[23,30],[19,34],[13,32],[9,27],[5,23],[2,16]],deep);
    f([[4,9],[9,5],[15,3],[21,4],[25,8],[28,15],[26,21],[22,24],
       [9,25],[5,21],[3,15]],shadow);
    f([[5,10],[9,6],[15,4],[21,5],[24,9],[26,15],[24,19],[19,20],
       [16,25],[9,23],[5,18]],bone);
    f([[7,10],[11,6],[16,5],[20,7],[22,11],[23,15],[20,17],[16,16],
       [13,20],[8,18]],ivory);
    f([[9,9],[13,7],[16,7],[19,10],[18,14],[15,16],[11,14]],lit);
    // Dither only the bony planes. Deep black sockets remain empty.
    for(let j=0;j<70;j++){
      const x=6+FarmArt.noise(j,17)%19,y=5+FarmArt.noise(j,29)%15;
      if(((x-15)/10)**2+((y-12)/8)**2<1&&((x+y)%3===0))
        r(x,y,1,1,j%3===0?shadow:bone);
    }
    f([[5,21],[9,26],[12,27],[13,30],[19,32],[23,30],[25,27],[24,22]],dark);
    f([[9,28],[12,28],[14,31],[19,33],[22,31],[23,27],[19,28]],bone);
    f([[7,19],[11,16],[16,17],[19,21],[17,25],[12,27],[8,24]],dark);
    f([[8,20],[12,17],[15,18],[17,21],[16,24],[13,25],[10,24]],black);
    f([[21,15],[25,12],[29,15],[29,19],[26,22],[22,21]],dark);
    f([[22,16],[25,14],[27,16],[27,19],[25,21],[22,20]],black);
    line(8,24,12,27,ivory);line(23,22,27,20,bone);
    f([[19,22],[21,20],[23,24],[22,27],[20,25],[18,26]],black);
    f([[13,28],[17,27],[20,29],[23,27],[23,30],[20,32],[17,31]],deep);
    for(const [x,y] of [[14,28],[16,28],[18,29],[20,29],[22,28]])r(x,y,1,2,bone);
    line(14,31,20,33,shadow);
    // A mouthpiece and bent brass tube; the very broad bell is seen
    // front-on, like a dim gold disc with a dark concave mouth.
    line(22,30,28,34,tarnish,4);line(22,30,28,34,gold,2);
    f([[27,32],[34,34],[37,31],[43,32],[47,38],[46,44],[41,47],
       [35,47],[30,42]],tarnish);
    f([[27,33],[35,36],[38,33],[42,34],[45,39],[44,44],[41,46],
       [35,45],[31,41]],brass);
    line(26,32,35,39,shine,2);line(26,34,33,42,brass,2);
    e(39,39,9,8,tarnish);e(39,39,8,7,gold);e(39,38,7,6,brass);
    e(39,36,5,3,deep);
    f([[32,39],[36,38],[41,39],[45,37],[45,41],[42,45],[37,45],[34,43]],gold);
    e(40,43,3,2,shine);r(40,42,2,2,'#f3dda0');
    for(let i=0;i<35;i++){
      const x=32+FarmArt.noise(i,31)%15,y=34+FarmArt.noise(i,41)%12;
      if(((x-39)/7)**2+((y-39)/6)**2<1)r(x,y,1,1,i%3===0?tarnish:i%2?gold:brass);
    }
    // The skeletal hand braces the mouthpiece. Thin finger segments
    // have their own shadows rather than reading as a glove.
    f([[20,34],[22,32],[27,34],[29,39],[26,44],[23,45],[20,41]],deep);
    for(const [x,y,u,v,w,z] of [[21,34,20,29,21,26],[23,35,24,29,26,26],
      [25,36,28,32,30,29],[27,38,30,35,32,33]]){
      line(x,y,u,v,dark,3);line(u,v,w,z,shadow,2);
      line(x,y,u,v,bone);line(u,v,w,z,ivory);r(u,v,1,1,deep);
    }
    line(22,36,23,42,shadow,2);line(24,37,25,42,ivory);
    line(25,41,23,45,bone,2);r(22,43,2,2,ivory);
    // Pixel letters, two short calls, no decorative star field.
    const glyph={d:[1,1,7,5,7],o:[0,0,7,5,7],t:[2,7,2,2,3]};
    function doot(x,y){
      for(const ch of 'doot'){
        glyph[ch].forEach((row,j)=>{for(let k=0;k<3;k++)if(row&(1<<(2-k)))r(x+k,y+j,1,1,'#f4f3ec');});
        x+=4;
      }
    }
    doot(31,13);doot(33,20);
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

