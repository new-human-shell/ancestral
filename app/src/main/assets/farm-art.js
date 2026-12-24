/* Original pixel artwork for the homestead. Each stamp is painted once on its own integer grid. */
'use strict';
window.FarmArt=(()=>{
  const cache=new Map();
  function brush(ctx){
    const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
    // Integer scan conversion keeps diagonal edges crisp on Android and in exported sprites.
    function poly(points,c){
      const ys=points.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys);
      for(let y=lo;y<hi;y++){
        const cross=[];
        for(let i=0,j=points.length-1;i<points.length;j=i++){
          const a=points[i],b=points[j],scan=y+.5;
          if((a[1]>scan)!==(b[1]>scan))cross.push(a[0]+(scan-a[1])*(b[0]-a[0])/(b[1]-a[1]));
        }
        cross.sort((a,b)=>a-b);
        for(let k=0;k+1<cross.length;k+=2)rect(Math.ceil(cross[k]-.5),y,Math.ceil(cross[k+1]-.5)-Math.ceil(cross[k]-.5),1,c);
      }
    }
    function ellipse(x,y,rx,ry,c){
      for(let j=-ry;j<=ry;j++){
        const half=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));
        rect(x-half,y+j,half*2+1,1,c);
      }
    }
    return {rect,poly,ellipse};
  }
  function noise(x,y,s=0){
    let a=Math.imul(x^s,374761393)+Math.imul(y,668265263)|0;
    a=Math.imul(a^(a>>>13),1274126177);return (a^(a>>>16))>>>0;
  }
  const pick=(arr,n)=>arr[n%arr.length];
  function windowBox(p,x,y,w=14,h=14){
    const {rect:r}=p;
    r(x-2,y-2,w+4,h+5,'#594334');r(x-1,y-1,w+2,h+2,'#e5b877');
    r(x,y,w,h,'#467379');r(x+1,y+1,w-2,3,'#6e9e9c');r(x+2,y+4,2,h-6,'#a7c7ab');
    r(x+(w>>1)-1,y,2,h,'#efcc95');r(x,y+7,w,2,'#e6ba7d');
    r(x-3,y+h,w+6,3,'#795638');r(x-2,y+h,w+3,1,'#f4cc87');
  }
  function cottage(p,v){
    const {rect:r,poly:f,ellipse:e}=p;
    const variants=[['#88483b','#a45140','#bc6244','#d87e51','#eda26b'],['#6a5355','#796067','#997170','#b78a7d','#d9ae92'],['#725037','#926344','#ac774c','#c88e56','#e8ad71']];
    const roof=variants[v%variants.length],frame='#4f503c';
    e(55,87,53,6,'#869658');e(58,87,44,4,'#798c51');
    r(12,48,84,36,'#66583f');r(14,49,80,32,'#edd098');r(14,80,81,4,'#8e8170');
    for(let y=52;y<79;y+=5){r(15,y,79,1,'#cfb37b');for(let x=18+(y%9);x<90;x+=19)r(x,y+1,5,1,'#e2bf87');}
    r(13,49,4,31,frame);r(92,49,3,31,frame);r(14,52,80,3,'#7c7452');
    r(12,78,84,3,'#54634b');r(11,83,86,5,'#7a7260');
    for(let i=0;i<12;i++){const x=12+i*7;r(x,84+(i%2),5,2,pick(['#a6997a','#938c76','#b0a181'],i));}
    // Tapered tiled roof, parapet and chimney.
    r(73,12,10,25,'#684d42');r(74,12,7,20,'#ac7c63');
    for(let y=13;y<29;y+=4){r(74,y,7,1,'#d09b73');r(77+(y%3),y+1,1,2,'#815d51');}
    r(71,8,14,5,'#6e544a');r(72,8,12,2,'#d2a385');r(74,7,8,1,'#8b6a58');
    f([[3,53],[20,17],[87,17],[107,50],[103,55],[4,55]],'#58463c');
    f([[7,50],[23,18],[85,18],[102,50]],roof[2]);
    for(let y=20,row=0;y<50;y+=5,row++){
      const inset=Math.floor((49-y)*.49);
      for(let x=8+inset;x<101-inset;x++){
        const seam=(x+3*(row%2))%9;
        r(x,y+3,1,1,roof[1]);if(seam===0)r(x,y,1,3,roof[1]);
        if(seam>1&&seam<7&&noise(x>>3,row,v)%5!==0)r(x,y,1,1,roof[3]);
      }
    }
    r(22,17,64,2,roof[4]);r(5,51,99,2,roof[0]);r(7,53,95,2,'#845d42');
    // A small greenhouse dormer sits off-centre above the entry porch.
    f([[35,46],[51,29],[66,44],[66,51],[35,51]],'#654b3e');
    f([[38,45],[51,32],[63,44],[63,51],[38,51]],'#e3be86');
    f([[32,45],[50,25],[53,25],[70,43],[68,47],[52,30],[36,48]],roof[0]);
    f([[33,43],[51,24],[53,24],[69,41],[68,43],[52,28],[35,45]],roof[3]);
    r(46,40,10,10,'#62755d');r(48,41,6,6,'#92acab');r(50,41,2,7,'#f4d99b');r(46,46,10,1,'#ccaa75');
    windowBox(p,20,60,14,12);windowBox(p,74,60,12,12);
    for(const x of [17,35,71,87]){r(x,58,3,16,'#54694f');r(x,60,3,1,'#849472');r(x,69,3,1,'#849472');}
    r(43,56,19,27,frame);r(45,58,15,24,'#c18c53');
    r(47,60,11,9,'#714f3f');r(48,61,9,7,'#719398');r(51,61,2,7,'#d8b978');
    for(let x=47;x<60;x+=4)r(x,71,1,10,'#ae7848');r(56,73,2,2,'#f7da8e');
    r(40,82,25,3,'#b5a488');r(38,85,29,3,'#8d8774');r(37,88,30,2,'#b4ad8c');
    r(38,61,2,7,'#4c5043');r(37,63,4,4,'#f1cc74');r(36,62,6,1,'#625338');
    // Sill flowers and climbing stems.
    for(let i=0;i<10;i++){let x=18+(i*7)%21,y=72+(i%2);r(x,y,2,4,'#66824c');r(x-1,y-1,3,2,pick(['#bf695a','#ead795','#cf795d'],i));}
    r(17,76,22,3,'#995e42');r(17,76,22,1,'#c38555');
  }
  function tree(p,v){
    const {rect:r,poly:f,ellipse:e}=p;
    e(21,41,18,4,'#899851');r(18,25,7,16,'#645b3b');r(20,31,2,10,'#aa8050');r(24,28,2,12,'#766743');
    f([[18,36],[12,29],[14,27],[21,32]],'#736646');
    const palette=v%2?['#405e44','#58794b','#72944f','#90a858','#b4be6a']:['#3e644d','#4a7654','#608952','#7f9d5e','#a6b575'];
    const leaves=[[20,10,10,9],[11,18,10,10],[30,18,10,11],[8,25,7,7],[20,22,15,13],[32,27,8,7]];
    for(const [x,y,rx,ry] of leaves)e(x,y+2,rx,ry,palette[0]);
    for(const [x,y,rx,ry] of leaves)e(x,y,rx,ry,palette[1]);
    for(const [x,y,rx,ry] of leaves)e(x-1,y-2,rx-2,ry-2,palette[2]);
    for(let i=0;i<66;i++){
      const x=noise(i,v)%35+3,y=noise(i,v+8)%27+3;
      if(leaves.some(q=>((x-q[0]+2)/(q[2]-2))**2+((y-q[1]+3)/(q[3]-2))**2<.91)){
        r(x,y,2+(i%4),2,palette[3]);if(i%3===0)r(x,y-1,2,1,palette[4]);
      }
    }
    if(v%3===2)for(const [x,y] of [[9,20],[25,12],[30,23],[19,28],[15,14]]){r(x,y,3,3,'#c87847');r(x,y,2,1,'#e7b26d');}
  }
  function pine(p){
    const {rect:r,poly:f,ellipse:e}=p;
    e(17,42,14,3,'#88965c');r(15,31,5,12,'#65593c');r(16,34,1,8,'#ac8550');
    for(const [top,half,base] of [[15,16,38],[10,13,30],[4,10,22],[1,6,14]]){
      f([[17,top],[17+half,base-3],[17+half-3,base],[20,base-1],[15,base+1],[17-half,base-2]],'#426550');
      f([[17,top],[17+(half>>1),base-3],[12,base-2],[18-half,base-3]],'#638768');
      f([[17,top],[16,base-7],[21-half,base-5]],'#879f72');
      r(17+half-6,base-4,3,1,'#517862');
    }
  }
  function rock(p,v){
    const {rect:r,poly:f,ellipse:e}=p;
    e(11,15,10,2,'#88995f');f([[1,12],[3,7],[9,3],[15,4],[20,9],[21,14],[17,16],[4,15]],'#6b7264');
    f([[3,11],[5,7],[10,4],[15,5],[18,9],[14,12],[7,13]],'#a8ab92');
    f([[4,9],[10,4],[15,5],[13,7],[8,8]],'#c4c3a2');
    r(15,12,4,1,'#868d7d');r(5,14,3,1,'#869453');if(v)r(11,5,2,1,'#cfd0ac');
  }
  function fence(p){
    const {rect:r}=p;
    r(2,13,45,3,'#836b44');r(3,8,42,3,'#987a49');r(3,8,42,1,'#c3a265');
    for(const x of [2,22,42]){r(x,5,4,14,'#785d3c');r(x,4,3,13,'#ab8b57');r(x,3,2,2,'#dfbb78');r(x,15,2,1,'#bc995e');}
  }
  function planter(p){
    const {rect:r,poly:f}=p;r(1,7,32,13,'#93704e');r(2,7,30,10,'#aa8052');
    for(let y=9;y<18;y+=3)r(4,y,26,1,'#785d45');
    for(let i=0;i<7;i++){const x=4+(i%4)*7,y=i<4?5:11;f([[x-2,y-3],[x+1,y-2],[x+3,y+1],[x+1,y+2]],'#497952');r(x+1,y-3,3,3,'#779850');r(x+4,y-4,2,3,'#a2ad5a');r(x+1,y+2,2,2,'#cb8a4b');}
  }
  function well(p){
    const {rect:r,poly:f,ellipse:e}=p;e(15,26,14,3,'#8a985c');r(4,15,22,10,'#7d8474');r(5,16,19,6,'#a8aa8c');
    for(let k=0;k<5;k++)r(6+k*4,18+(k%2)*3,3,2,'#c3ba96');
    e(15,15,11,3,'#c1b48c');e(15,15,8,2,'#526f67');
    r(5,8,2,10,'#796345');r(22,7,2,11,'#6b5942');r(6,9,17,2,'#bf995c');r(15,11,1,5,'#ba995d');
    f([[1,10],[7,2],[23,2],[29,10]],'#805f43');f([[4,8],[8,3],[22,3],[26,8]],'#c78252');r(1,9,28,2,'#926342');r(8,2,15,1,'#e2a86d');
  }
  function shelf(p){
    const {rect:r}=p;r(2,2,29,17,'#6a493d');r(5,4,23,11,'#513c37');
    const books=['#638178','#bd765e','#d4aa66','#70728a','#ab8161'];let x=6;
    for(let i=0;i<8;i++){const y=6+(i*7)%4;r(x,y,2,14-y,books[i%5]);r(x,y+2,2,1,'#dbb689');x+=3;}
    r(1,1,31,3,'#be8e59');r(1,14,31,3,'#bc8554');r(3,17,3,4,'#76523e');r(28,17,3,4,'#76523e');
  }
  function bed(p){
    const {rect:r}=p;r(0,3,23,27,'#754d3c');r(1,2,21,25,'#d7ad75');r(2,0,19,4,'#ae8056');
    r(3,5,17,5,'#ead4ab');r(4,5,14,2,'#fff0c7');r(2,11,19,14,'#638a83');
    for(let y=12;y<24;y+=4)for(let x=3;x<20;x+=4)r(x,y,3,3,(x+y)%8===3?'#8ca799':'#729387');
    r(2,11,19,2,'#d5bd88');r(1,24,21,3,'#99714b');r(1,28,3,3,'#75513e');r(19,28,3,3,'#75513e');
  }
  function table(p){
    const {rect:r,ellipse:e}=p;e(17,21,15,3,'#b08962');r(4,11,3,10,'#72523e');r(26,11,3,11,'#72523e');r(2,6,29,10,'#805940');r(1,4,31,9,'#bd905c');r(2,4,29,1,'#e5bd80');
    r(5,7,10,1,'#cfa16a');r(18,10,9,1,'#a77d50');r(11,5,6,4,'#efe1ac');r(14,3,4,3,'#687d62');r(23,4,4,3,'#bc6f52');r(24,3,2,1,'#d2a16b');
  }
  function stove(p){
    const {rect:r,poly:f}=p;r(12,0,5,12,'#655953');r(13,0,1,12,'#959088');
    r(3,9,24,20,'#796655');r(5,9,20,17,'#9d8a70');r(1,8,28,3,'#c1ae89');
    for(let j=0;j<4;j++)for(let k=0;k<3;k++)r(5+k*7+(j%2)*2,12+j*4,4,2,'#b4a087');
    r(9,16,12,12,'#52453d');f([[10,27],[11,21],[14,24],[16,17],[19,24],[20,27]],'#d1814d');r(14,23,3,4,'#f1bd63');r(2,28,26,3,'#a99374');
  }
  function phone(p){
    const {rect:r,poly:f}=p;r(1,18,17,2,'#997452');r(2,7,2,11,'#76543e');r(14,7,2,11,'#76543e');
    r(0,6,18,4,'#97704e');r(1,6,16,1,'#d3aa6e');r(4,3,10,3,'#45594f');
    f([[4,4],[5,1],[13,1],[15,4]],'#517368');r(3,0,12,2,'#46554e');r(2,1,3,2,'#45564d');r(13,1,3,2,'#45564d');r(5,0,8,1,'#81917b');r(8,3,3,2,'#e4c98b');r(9,3,1,1,'#67705e');
  }
  function pot(p){
    const {rect:r,poly:f}=p;r(6,11,9,3,'#be7d54');r(7,14,7,5,'#a26e4c');r(8,14,2,4,'#c78a61');r(10,4,1,8,'#577852');
    f([[10,11],[4,7],[3,4],[7,4],[11,8]],'#6c8b5a');f([[10,7],[13,1],[18,1],[16,5]],'#819c65');r(9,1,3,4,'#577d59');
  }
  const defs={cottage:[110,96,cottage],tree:[43,47,tree],pine:[35,46,pine],rock:[24,19,rock],fence:[48,21,fence],planter:[34,22,planter],well:[31,31,well],shelf:[33,22,shelf],bed:[24,32,bed],table:[35,25,table],stove:[30,32,stove],phone:[19,21,phone],pot:[21,21,pot]};
  function stamp(name,variant=0){
    const key=name+variant;if(cache.has(key))return cache.get(key);
    const [w,h,paint]=defs[name],c=document.createElement('canvas');c.width=w;c.height=h;
    paint(brush(c.getContext('2d')),variant);cache.set(key,c);return c;
  }
  return {stamp,brush,noise,windowBox};
})();
