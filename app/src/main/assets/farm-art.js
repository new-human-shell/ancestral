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
    // A cross-gabled orchard cottage with a recessed door, painted shutters and a low stone plinth.
    const roofs=[['#563b45','#8d4940','#bd6048','#dc8057','#f4b078'],
      ['#424351','#5b6570','#77898b','#99aaa0','#c5cbbb'],
      ['#5d4146','#906244','#b8844f','#d5a568','#efc68a']];
    const [ink,under,tile,glaze,rim]=roofs[v%3];
    const blue=['#446864','#56847b','#8db3a0'];
    e(56,88,51,5,'#84935c');e(58,87,42,3,'#737e58');
    // Warm clapboards and the shaded east return of the wall.
    r(12,47,84,38,'#65564c');r(15,48,77,34,'#f0cd93');
    for(let y=52;y<81;y+=5){
      r(15,y,78,1,'#c39c6c');r(16,y+1,74,1,'#f5d698');
      for(let x=18+(y%6);x<89;x+=22)r(x,y+3,4,1,'#dcaf78');
    }
    r(90,51,5,30,'#ae8864');r(13,50,3,31,'#927351');r(14,50,1,30,'#dfbb7f');
    r(12,81,84,7,'#72695d');r(13,81,79,1,'#b6a282');
    for(let i=0;i<12;i++){
      const x=13+i*7,y=83+i%2;r(x,y,5,2,i%2?'#9b917b':'#aca082');r(x+1,y,3,1,'#c3b495');
    }
    // Ridge, individual courses of clay tile and a chimney with a pale cut-stone cap.
    r(73,13,9,22,'#805950');r(74,13,6,21,'#b47a62');
    for(let y=15;y<31;y+=4){r(74,y,7,1,'#dfa786');r(75+(y%4),y+1,1,2,'#85564d');}
    r(70,9,14,5,'#725048');r(71,8,13,3,'#ddad87');r(73,8,9,1,'#f5cc9d');
    f([[3,53],[19,22],[87,18],[106,51],[104,55],[5,56]],ink);
    f([[7,51],[21,23],[86,20],[102,51]],tile);
    for(let y=23,row=0;y<52;y+=5,row++){
      const inset=Math.max(0,Math.floor((50-y)*.53));
      for(let x=9+inset;x<101-inset;x++){
        const col=(x+(row%2)*4)%9;
        r(x,y+3,1,1,under);
        if(col===0)r(x,y,1,4,under);
        if(col>1&&col<7&&noise(x>>3,row,v)%5)r(x,y+1,1,1,glaze);
      }
    }
    r(21,21,67,2,rim);r(4,52,100,3,ink);r(6,55,96,2,'#895d4f');
    // A timber end-gable breaks the roof silhouette. Its window reflects the meadow and sky.
    f([[19,48],[43,17],[46,17],[70,45],[69,54],[20,54]],'#81554b');
    f([[22,48],[44,21],[66,47],[66,52],[22,52]],'#e6b67f');
    for(let x=25;x<=62;x+=5){const top=23+Math.ceil(Math.abs(44-x)*1.14);r(x,top,1,52-top,'#ba8d62');}
    f([[15,49],[42,14],[46,14],[74,46],[72,50],[44,20],[20,53]],ink);
    f([[15,47],[42,13],[46,13],[74,45],[72,47],[44,17],[18,50]],glaze);
    f([[17,46],[43,13],[46,13],[49,17],[44,16],[20,46]],rim);
    r(35,38,17,14,'#775d50');r(37,38,13,12,blue[0]);r(38,39,5,4,'#a0c7b5');r(45,39,4,4,'#72a599');
    r(38,45,5,4,'#6b9c93');r(45,45,4,4,'#92ad8c');r(43,38,2,13,'#e1c78e');
    r(37,43,13,2,'#efd29c');r(34,50,20,2,'#f2d198');
    r(43,23,2,11,'#997452');r(44,24,1,9,'#cc9e69');
    for(const [x,w] of [[22,12],[73,12]]){
      windowBox(p,x,61,w,11);
      for(const u of [x-5,x+w+2]){
        r(u,59,4,14,blue[0]);r(u,59,3,1,blue[2]);
        for(let y=62;y<71;y+=3)r(u,y,3,1,blue[1]);
      }
      r(x-2,75,w+5,4,'#875b49');r(x-2,75,w+5,1,'#c88d64');
      for(let j=0;j<7;j++){const xx=x-1+j*2,yy=73+(j%2);r(xx,yy-1,2,3,'#617b55');r(xx,yy-2,2,2,pick(['#ecb76e','#c77873','#f0d5a1'],j));}
    }
    r(43,59,19,25,'#604e47');r(45,59,15,23,blue[0]);r(47,60,11,21,blue[1]);
    r(47,60,11,7,blue[0]);r(48,61,4,4,'#8eb7a6');r(53,61,4,4,'#acc1a8');r(52,60,1,7,'#e4bc83');
    r(48,70,8,1,blue[2]);r(48,71,1,8,blue[2]);r(55,74,2,2,'#edc36f');
    f([[39,58],[44,54],[62,54],[67,59],[65,60],[40,60]],under);r(41,59,24,2,ink);r(44,55,18,1,rim);
    r(37,63,4,6,'#655143');r(38,64,2,3,'#ffe19a');r(36,62,6,1,'#564d47');
    r(40,83,25,3,'#bda382');r(38,86,29,2,'#8d826e');r(37,88,31,2,'#c9b58e');
    // A climbing rose picks its way up the right post.
    for(let j=0;j<12;j++){
      const x=92+(j%4<2?0:-2),y=78-j*2;r(x,y,1,3,'#68794e');r(x-2,y+1,2,1,'#799050');
      if(j%3===0){r(x+1,y-1,3,2,'#c5766e');r(x+1,y-1,1,1,'#f0ad88');}
    }
  }
  function tree(p,v){
    const {rect:r,poly:f,ellipse:e}=p;
    const colors=v%3===1?['#455e53','#60805c','#89a561','#b1b66c','#d6c880']:
      ['#425e55','#5b805c','#7d9e62','#a6b969','#cbd280'];
    e(22,41,16,4,'#8b995e');r(18,24,7,17,'#665b45');r(19,31,2,10,'#b48858');r(21,35,2,6,'#9a784f');
    f([[17,35],[11,27],[14,27],[21,32]],'#785f49');f([[23,32],[30,25],[31,26],[24,35]],'#786049');
    const clusters=[[20,9,10,8],[12,14,10,9],[27,15,11,10],[8,22,8,8],[19,24,12,10],[31,24,9,9],[25,29,8,5]];
    for(const [x,y,rx,ry] of clusters)e(x,y+2,rx,ry,colors[0]);
    for(const [x,y,rx,ry] of clusters){e(x,y,rx-1,ry,colors[1]);e(x-2,y-2,rx-3,ry-3,colors[2]);}
    for(let i=0;i<48;i++){
      const x=noise(i,v)%34+3,y=noise(i,v+8)%27+3;
      if(clusters.some(q=>((x-q[0]+2)/(q[2]-2))**2+((y-q[1]+3)/(q[3]-2))**2<.85)){
        r(x,y,3+i%3,1,colors[3]);r(x-1,y+1,3,1,colors[3]);
        if(i%3===0)r(x,y,2,1,colors[4]);
      }
    }
    if(v%3!==1)for(const [x,y] of [[9,20],[24,13],[30,23],[18,28],[14,14],[7,25]]){
      r(x+1,y-1,1,2,'#675741');r(x,y,3,3,'#c77450');r(x+1,y+2,2,1,'#aa6050');r(x,y,1,1,'#efae70');
    }
  }
  function squash(p){
    const {rect:r,ellipse:e,poly:f}=p;
    f([[1,8],[25,8],[33,20],[4,21]],'#93865a');f([[2,7],[26,7],[32,18],[4,19]],'#9f7956');
    for(let y=10;y<19;y+=4){r(4,y,24,2,'#866b50');r(5,y+2,22,1,'#bd9564');}
    for(const [x,y,k] of [[7,10,0],[18,8,1],[23,14,0],[12,16,1]]){
      r(x-3,y,4,2,'#638155');r(x-4,y-1,3,1,'#99a85f');r(x+1,y-2,4,2,'#678852');
      e(x,y,3+k,3,'#ae6649');e(x,y-1,3+k,2,'#d8914e');r(x-1,y-2,1,2,'#f1bb69');r(x,y-4,2,2,'#64734e');
    }
  }
  function sunflowers(p){
    const {rect:r,ellipse:e}=p;r(2,21,26,4,'#947550');r(3,21,24,1,'#c39762');
    for(const [x,y] of [[6,11],[21,10],[14,6]]){
      r(x, y,2,23-y,'#617b51');r(x-3,y+6,4,2,'#719255');r(x-4,y+5,3,1,'#92ac60');r(x+1,y+4,4,2,'#648448');
      for(const [dx,dy] of [[0,-3],[3,-2],[4,1],[2,3],[-1,4],[-3,2],[-3,-1]]){
        r(x+dx-1,y+dy-1,3,3,'#d59d4c');r(x+dx-1,y+dy-1,2,1,'#f5cd70');
      }
      e(x,y,2,2,'#855c44');r(x,y-1,1,1,'#ad7d4b');
    }
  }
  function bin(p,v){
    const {rect:r,ellipse:e}=p;
    e(10,16,10,2,'#8a915f');r(2,7,16,9,'#785b4a');r(3,9,14,6,'#b18454');
    for(const [x,y] of [[5,7],[9,6],[13,7],[7,9],[12,9]]){
      e(x,y,2,2,v?'#dfa14e':'#be6b55');r(x-1,y-1,1,1,'#eed49b');
    }
    r(1,7,2,10,'#986f4b');r(17,7,2,10,'#986f4b');r(2,10,16,2,'#c19665');r(2,14,16,1,'#d6aa77');
  }
  function hay(p){
    const {rect:r,poly:f}=p;
    f([[1,7],[7,3],[28,3],[31,6],[31,19],[5,21],[2,18]],'#94794f');
    f([[2,7],[8,3],[28,3],[31,6],[25,10],[5,11]],'#e0bd72');r(4,10,22,9,'#cca45f');
    for(let i=0;i<24;i++){const x=5+noise(i,11)%20,y=10+noise(i,10)%8;r(x,y,2,1,i%2?'#e4c77e':'#af8c59');}
    for(const x of [9,21]){r(x,9,2,11,'#927653');f([[x,9],[x+5,4],[x+7,4],[x+2,9]],'#b59665');}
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
    r(3,5,17,5,'#ead4ab');r(4,5,14,2,'#fff0c7');r(2,11,19,14,'#5d7e77');
    for(let y=12;y<24;y+=4)for(let x=3;x<20;x+=4){
      r(x,y,3,3,(x+y)%8===3?'#ca9578':'#8fa395');r(x+1,y+1,1,1,(x+y)%8===3?'#ead29f':'#c1c39a');
    }
    r(2,11,19,2,'#d5bd88');r(1,24,21,3,'#99714b');r(1,28,3,3,'#75513e');r(19,28,3,3,'#75513e');
  }
  function table(p){
    const {rect:r,ellipse:e}=p;e(17,21,15,3,'#b08962');r(4,11,3,10,'#72523e');r(26,11,3,11,'#72523e');r(2,6,29,10,'#805940');r(1,4,31,9,'#bd905c');r(2,4,29,1,'#e5bd80');
    r(5,7,10,1,'#cfa16a');r(18,10,9,1,'#a77d50');r(10,6,8,4,'#e7d0a0');e(13,6,4,2,'#b7774d');r(11,5,4,1,'#edbb71');
    r(24,4,4,3,'#bf7c61');r(25,1,1,4,'#677b58');r(23,1,2,1,'#8e9a65');r(25,0,3,2,'#dcc079');
  }
  function stove(p){
    const {rect:r,poly:f}=p;r(12,0,5,12,'#655953');r(13,0,1,12,'#959088');
    r(3,9,24,20,'#796655');r(5,9,20,17,'#9d8a70');r(1,8,28,3,'#c1ae89');
    for(let j=0;j<4;j++)for(let k=0;k<3;k++){const x=5+k*7+(j%2)*2,y=12+j*4;r(x,y,5,2,'#b5a18c');r(x,y,4,1,'#c9b69a');}
    r(3,6,5,2,'#a77656');r(4,4,3,2,'#bd8c60');r(20,5,5,3,'#607b74');r(22,4,2,1,'#8eab91');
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
  function chair(p){
    const {rect:r,poly:f}=p;
    r(4,23,18,3,'#795e4c');r(5,20,3,7,'#956f50');r(18,20,3,7,'#785c49');
    r(4,4,18,15,'#7c5f4f');r(5,3,16,3,'#c39969');r(6,6,14,11,'#5b7770');
    r(7,6,12,2,'#91a68a');r(8,8,10,8,'#778f7c');r(8,9,2,5,'#a4aa88');
    f([[4,16],[19,16],[23,21],[22,24],[3,24],[2,21]],'#856852');
    f([[5,16],[18,16],[21,20],[4,20]],'#ae7869');r(5,20,15,2,'#c08f78');
    r(2,13,3,9,'#96704f');r(2,12,5,2,'#d1a574');r(19,13,3,9,'#88684e');r(18,12,5,2,'#c59869');
    r(9,5,8,4,'#dab687');r(11,7,4,2,'#b77e70');
  }
  function basket(p){
    const {rect:r,poly:f}=p;
    f([[0,7],[17,7],[15,15],[3,15]],'#986f4d');r(1,6,16,2,'#d9ac6e');
    for(let y=9;y<15;y+=3)for(let x=3;x<15;x+=4)r(x+(y%2),y,2,1,'#d0a368');
    r(3,4,2,3,'#8d7155');r(4,2,9,2,'#bc9766');r(13,4,2,3,'#8d7155');
    r(4,5,7,3,'#8e9990');r(4,5,6,1,'#c7bba1');r(10,5,4,2,'#b7806d');
  }
  const defs={chair:[25,29,chair],basket:[18,17,basket],squash:[35,23,squash],sunflowers:[30,27,sunflowers],bin:[21,20,bin],hay:[33,23,hay],cottage:[110,96,cottage],tree:[43,47,tree],pine:[35,46,pine],rock:[24,19,rock],fence:[48,21,fence],planter:[34,22,planter],well:[31,31,well],shelf:[33,22,shelf],bed:[24,32,bed],table:[35,25,table],stove:[30,32,stove],phone:[19,21,phone],pot:[21,21,pot]};
  function stamp(name,variant=0){
    const key=name+variant;if(cache.has(key))return cache.get(key);
    const [w,h,paint]=defs[name],c=document.createElement('canvas');c.width=w;c.height=h;
    paint(brush(c.getContext('2d')),variant);cache.set(key,c);return c;
  }
  return {stamp,brush,noise,windowBox};
})();
