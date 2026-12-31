/* Tiny pictures for the archive and the pocket encyclopedia. All of these use the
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
  const plates={skeleton,friday,easter,resurrection,moon:a=>eclipse(a,true),sun:a=>eclipse(a,false)};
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

