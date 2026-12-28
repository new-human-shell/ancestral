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
    r(x-2,y-2,w+4,h+5,'#592e2d');r(x-1,y-1,w+2,h+2,'#ffc26f');
    r(x,y,w,h,'#285975');r(x+1,y+1,w-2,3,'#52afcd');r(x+2,y+4,2,h-6,'#b0eeef');
    r(x+(w>>1)-1,y,2,h,'#ffe394');r(x,y+7,w,2,'#ffca6a');
    r(x-3,y+h,w+6,3,'#743a2b');r(x-2,y+h,w+3,1,'#ffce77');
  }
  function cottage(p,v){
    const {rect:r,poly:f,ellipse:e}=p;
    // A cross-gabled orchard cottage with a recessed door, painted shutters and a low stone plinth.
    const roofs=[['#592739','#983a32','#d85a32','#f87e3f','#ffc668'],
      ['#313050','#44506e','#537d9e','#7cb1c1','#c2e7d6'],
      ['#642c2e','#a54d22','#cd7733','#efa241','#ffd876']];
    const [ink,under,tile,glaze,rim]=roofs[v%3];
    const blue=['#265260','#2e8784','#74d3ae'];
    e(56,88,51,5,'#659e42');e(58,87,42,3,'#51873f');
    // Warm clapboards and the shaded east return of the wall.
    r(12,47,84,38,'#723d2a');r(15,48,77,34,'#f6be67');
    for(let y=52;y<81;y+=5){
      r(15,y,78,1,'#c5853f');r(16,y+1,74,1,'#ffda81');
      for(let x=18+(y%6);x<89;x+=22)r(x,y+3,4,1,'#e4a14a');
    }
    r(90,51,5,30,'#ae6330');r(13,50,3,31,'#904826');r(14,50,1,30,'#f7b958');
    r(12,81,84,7,'#69514b');r(13,81,79,1,'#c59168');
    for(let i=0;i<12;i++){
      const x=13+i*7,y=83+i%2;r(x,y,5,2,i%2?'#997868':'#b59572');r(x+1,y,3,1,'#deae79');
    }
    // Ridge, individual courses of clay tile and a chimney with a pale cut-stone cap.
    r(73,13,9,22,'#71362a');r(74,13,6,21,'#b96541');
    for(let y=15;y<31;y+=4){r(74,y,7,1,'#ffad60');r(75+(y%4),y+1,1,2,'#9e4834');}
    r(70,9,14,5,'#69322d');r(71,8,13,3,'#eea061');r(73,8,9,1,'#ffda91');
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
    r(21,21,67,2,rim);r(4,52,100,3,ink);r(6,55,96,2,'#743628');
    // A timber end-gable breaks the roof silhouette. Its window reflects the meadow and sky.
    f([[19,48],[43,17],[46,17],[70,45],[69,54],[20,54]],'#783824');
    f([[22,48],[44,21],[66,47],[66,52],[22,52]],'#f6ae50');
    for(let x=25;x<=62;x+=5){const top=23+Math.ceil(Math.abs(44-x)*1.14);r(x,top,1,52-top,'#ce732d');}
    f([[15,49],[42,14],[46,14],[74,46],[72,50],[44,20],[20,53]],ink);
    f([[15,47],[42,13],[46,13],[74,45],[72,47],[44,17],[18,50]],glaze);
    f([[17,46],[43,13],[46,13],[49,17],[44,16],[20,46]],rim);
    r(35,38,17,14,'#723a2b');r(37,38,13,12,blue[0]);r(38,39,5,4,'#8ddce4');r(45,39,4,4,'#5fc2d9');
    r(38,45,5,4,'#4295b4');r(45,45,4,4,'#89dba8');r(43,38,2,13,'#ffd17d');
    r(37,43,13,2,'#ffdd90');r(34,50,20,2,'#ffd079');
    r(43,23,2,11,'#995023');r(44,24,1,9,'#eb923c');
    for(const [x,w] of [[22,12],[73,12]]){
      windowBox(p,x,61,w,11);
      for(const u of [x-5,x+w+2]){
        r(u,59,4,14,blue[0]);r(u,59,3,1,blue[2]);
        for(let y=62;y<71;y+=3)r(u,y,3,1,blue[1]);
      }
      r(x-2,75,w+5,4,'#7e402c');r(x-2,75,w+5,1,'#c96a32');
      for(let j=0;j<7;j++){const xx=x-1+j*2,yy=73+(j%2);r(xx,yy-1,2,3,'#3f8b3f');r(xx,yy-2,2,2,pick(['#ffcc40','#ff4c77','#fff4bb'],j));}
    }
    r(43,59,19,25,'#502c30');r(45,59,15,23,blue[0]);r(47,60,11,21,blue[1]);
    r(47,60,11,7,blue[0]);r(48,61,4,4,'#56bada');r(53,61,4,4,'#93e0df');r(52,60,1,7,'#ffbd60');
    r(48,70,8,1,blue[2]);r(48,71,1,8,blue[2]);r(55,74,2,2,'#ffdb43');
    f([[39,58],[44,54],[62,54],[67,59],[65,60],[40,60]],under);r(41,59,24,2,ink);r(44,55,18,1,rim);
    r(37,63,4,6,'#673021');r(38,64,2,3,'#fffabb');r(36,62,6,1,'#522c24');
    r(40,83,25,3,'#cea677');r(38,86,29,2,'#947158');r(37,88,31,2,'#ddb981');
    // A climbing rose picks its way up the right post.
    for(let j=0;j<12;j++){
      const x=92+(j%4<2?0:-2),y=78-j*2;r(x,y,1,3,'#35713b');r(x-2,y+1,2,1,'#57a334');
      if(j%3===0){r(x+1,y-1,3,2,'#eb3865');r(x+1,y-1,1,1,'#ff8e96');}
    }
  }
  function howseSign(p){
    const {rect:r,poly:f}=p;
    // Two split-oak boards with an uneven bark edge, brass nails, and lettering
    // at sprite resolution. The lower line has a slight tilt.
    f([[35,58],[48,59],[54,58],[70,58],[72,62],[71,67],[69,68],[72,70],
       [70,78],[63,78],[60,79],[45,79],[36,80],[35,76],[36,72],[34,69],[37,68],[34,63]],'#4c2328');
    r(36,59,34,9,'#bb652e');r(36,60,34,7,'#f6ba60');
    r(36,69,34,9,'#b9562a');r(37,70,32,7,'#f0ad55');
    for(const i of [0,10]){
      r(38,59+i,23,1,'#ffd67b');r(64,59+i,5,1,'#ffe2a1');
      for(let j=0;j<10;j++){
        const a=38+noise(i,j)%27;
        r(a,61+i+noise(j,i)%5,2+j%3,1,'#df8843');
      }
      for(const a of [36,69]){
        r(a,62+i,1,3,'#6e3529');r(a,62+i,1,1,'#fff0af');
      }
    }
    // A row is a bit mask. Ascenders on both b's and the drop in the
    // apostrophe stay clear of the wood grain even on the smallest phone.
    const letters={
      R:[4,14,9,14,10,9],a:[3,0,6,3,5,7],b:[3,4,4,6,5,6],
      i:[1,1,0,1,1,1],t:[3,2,7,2,2,3],"'":[1,1,1,0,0,0],
      s:[3,0,3,6,1,6],H:[4,9,9,15,9,9],o:[3,0,2,5,5,2],
      w:[5,0,17,21,21,10],e:[3,0,2,5,6,3]
    };
    function line(x,y,text){
      for(const ch of text){
        const [width,...rows]=letters[ch];
        for(const [j,bits] of rows.entries())for(let i=0;i<width;i++)
          if(bits&(1<<(width-1-i)))r(x+i,y+j,1,1,'#532224');
        x+=width+1;
      }
    }
    line(39,61,"Rabbit's");line(42,71,'Howse');
  }
  function twoStorey(p,v,ctx){
    const {rect:r}=p,howse=v==='howse',base=stamp('cottage',howse?0:v);
    ctx.drawImage(base,0,0,110,57,0,0,110,57);
    ctx.drawImage(base,0,57,110,39,0,81,110,39);
    r(12,57,84,24,'#723d2a');r(15,57,77,24,'#f6be67');
    r(90,57,5,24,'#ae6330');r(13,57,3,24,'#904826');r(14,57,1,24,'#f7b958');
    for(let y=57;y<=77;y+=5){
      r(16,y,74,1,'#c5853f');r(16,y+1,74,1,'#ffda81');
      for(let i=0;i<3;i++)r(19+i*23+y%7,y+3,5,1,'#db994c');
    }
    r(10,78,88,4,'#713629');r(11,78,85,1,'#ffcf65');r(11,79,85,1,'#c86c30');
    for(const x of howse?[22,73]:[22,47,73]){
      windowBox(p,x,60,12,11);
      for(const a of [x-5,x+14]){
        r(a,58,3,14,'#265260');r(a,58,2,1,'#74d3ae');
        for(let j=62;j<=70;j+=3)r(a,j,3,1,'#2e8784');
      }
      for(const a of [x-2,x+11]){r(a,74,3,3,'#914225');r(a,74,1,2,'#d8883e');}
    }
    if(howse)howseSign(p);
  }
  function tree(p,v){
    const {rect:r,poly:f,ellipse:e}=p;
    const colors=v%3===1?['#22604a','#3a8e44','#70b83c','#a7d944','#e6ed6a']:
      ['#185345','#2d803e','#52a93f','#8ccf45','#c5e95c'];
    e(22,41,16,4,'#5e9f41');r(18,24,7,17,'#70412a');r(19,31,2,10,'#d88a42');r(21,35,2,6,'#ab592f');
    f([[17,35],[11,27],[14,27],[21,32]],'#84432b');f([[23,32],[30,25],[31,26],[24,35]],'#824628');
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
      r(x+1,y-1,1,2,'#5b302a');r(x,y,3,3,'#f54a42');r(x+1,y+2,2,1,'#b4293c');r(x,y,1,1,'#ffc063');
    }
  }
  function squash(p){
    const {rect:r,ellipse:e,poly:f}=p;
    f([[1,8],[25,8],[33,20],[4,21]],'#8b7736');f([[2,7],[26,7],[32,18],[4,19]],'#b86c37');
    for(let y=10;y<19;y+=4){r(4,y,24,2,'#90492c');r(5,y+2,22,1,'#db8d48');}
    for(const [x,y,k] of [[7,10,0],[18,8,1],[23,14,0],[12,16,1]]){
      r(x-3,y,4,2,'#31774b');r(x-4,y-1,3,1,'#85c83f');r(x+1,y-2,4,2,'#47973f');
      e(x,y,3+k,3,'#ae4428');e(x,y-1,3+k,2,'#f88124');r(x-1,y-2,1,2,'#ffcd40');r(x,y-4,2,2,'#3b7038');
    }
  }
  function sunflowers(p){
    const {rect:r,ellipse:e}=p;r(2,21,26,4,'#924f29');r(3,21,24,1,'#e29341');
    for(const [x,y] of [[6,11],[21,10],[14,6]]){
      r(x, y,2,23-y,'#36743b');r(x-3,y+6,4,2,'#589c41');r(x-4,y+5,3,1,'#a7d536');r(x+1,y+4,4,2,'#4b8b34');
      for(const [dx,dy] of [[0,-3],[3,-2],[4,1],[2,3],[-1,4],[-3,2],[-3,-1]]){
        r(x+dx-1,y+dy-1,3,3,'#f9ab21');r(x+dx-1,y+dy-1,2,1,'#fff36a');
      }
      e(x,y,2,2,'#763729');r(x,y-1,1,1,'#b45930');
    }
  }
  function bin(p,v){
    const {rect:r,ellipse:e}=p;
    e(10,16,10,2,'#669e3a');r(2,7,16,9,'#6a3627');r(3,9,14,6,'#be7139');
    for(const [x,y] of [[5,7],[9,6],[13,7],[7,9],[12,9]]){
      e(x,y,2,2,v?'#ffaa24':'#e7403a');r(x-1,y-1,1,1,'#fff2af');
    }
    r(1,7,2,10,'#994d2b');r(17,7,2,10,'#994d2b');r(2,10,16,2,'#e79249');r(2,14,16,1,'#ffba66');
  }
  function hay(p){
    const {rect:r,poly:f}=p;
    f([[1,7],[7,3],[28,3],[31,6],[31,19],[5,21],[2,18]],'#a55d2f');
    f([[2,7],[8,3],[28,3],[31,6],[25,10],[5,11]],'#ffd154');r(4,10,22,9,'#eeaa32');
    for(let i=0;i<24;i++){const x=5+noise(i,11)%20,y=10+noise(i,10)%8;r(x,y,2,1,i%2?'#ffdf72':'#cb7426');}
    for(const x of [9,21]){r(x,9,2,11,'#95522d');f([[x,9],[x+5,4],[x+7,4],[x+2,9]],'#e79033');}
  }
  function pine(p){
    const {rect:r,poly:f,ellipse:e}=p;
    e(17,42,14,3,'#549b3e');r(15,31,5,12,'#643b25');r(16,34,1,8,'#c17a3c');
    for(const [top,half,base] of [[15,16,38],[10,13,30],[4,10,22],[1,6,14]]){
      f([[17,top],[17+half,base-3],[17+half-3,base],[20,base-1],[15,base+1],[17-half,base-2]],'#194d46');
      f([[17,top],[17+(half>>1),base-3],[12,base-2],[18-half,base-3]],'#297d55');
      f([[17,top],[16,base-7],[21-half,base-5]],'#58ad54');
      r(17+half-6,base-4,3,1,'#1c6752');
    }
  }
  function rock(p,v){
    const {rect:r,poly:f,ellipse:e}=p;
    e(11,15,10,2,'#62a540');f([[1,12],[3,7],[9,3],[15,4],[20,9],[21,14],[17,16],[4,15]],'#555665');
    f([[3,11],[5,7],[10,4],[15,5],[18,9],[14,12],[7,13]],'#97979a');
    f([[4,9],[10,4],[15,5],[13,7],[8,8]],'#c8c5ae');
    r(15,12,4,1,'#767782');r(5,14,3,1,'#749543');if(v)r(11,5,2,1,'#e5dfc2');
  }
  function fence(p){
    const {rect:r}=p;
    r(2,13,45,3,'#824022');r(3,8,42,3,'#a75b2a');r(3,8,42,1,'#e49846');
    for(const x of [2,22,42]){r(x,5,4,14,'#733b26');r(x,4,3,13,'#c47534');r(x,3,2,2,'#ffc55e');r(x,15,2,1,'#ef9b47');}
  }
  function planter(p){
    const {rect:r,poly:f}=p;r(1,7,32,13,'#9b512d');r(2,7,30,10,'#c06c37');
    for(let y=9;y<18;y+=3)r(4,y,26,1,'#854125');
    for(let i=0;i<7;i++){const x=4+(i%4)*7,y=i<4?5:11;f([[x-2,y-3],[x+1,y-2],[x+3,y+1],[x+1,y+2]],'#176a44');r(x+1,y-3,3,3,'#4a9e3e');r(x+4,y-4,2,3,'#a1d238');r(x+1,y+2,2,2,'#f48b24');}
  }
  function well(p){
    const {rect:r,poly:f,ellipse:e}=p;e(15,26,14,3,'#60a143');r(4,15,22,10,'#5a5a60');r(5,16,19,6,'#a39682');
    for(let k=0;k<5;k++)r(6+k*4,18+(k%2)*3,3,2,'#d1ba85');
    e(15,15,11,3,'#dcb47e');e(15,15,8,2,'#295267');
    r(5,8,2,10,'#78412a');r(22,7,2,11,'#653025');r(6,9,17,2,'#e68839');r(15,11,1,5,'#d58939');
    f([[1,10],[7,2],[23,2],[29,10]],'#7f3526');f([[4,8],[8,3],[22,3],[26,8]],'#e7672f');r(1,9,28,2,'#a44b2d');r(8,2,15,1,'#ffb34e');
  }
  function shelf(p){
    const {rect:r}=p;r(2,2,29,17,'#652f27');r(5,4,23,11,'#3c2426');
    const books=['#389c88','#d54c3d','#eaaa33','#5b63ae','#b9693c'];let x=6;
    for(let i=0;i<8;i++){const y=6+(i*7)%4;r(x,y,2,14-y,books[i%5]);r(x,y+2,2,1,'#ffc170');x+=3;}
    r(1,1,31,3,'#d68438');r(1,14,31,3,'#c26a36');r(3,17,3,4,'#6d3428');r(28,17,3,4,'#6d3428');
  }
  function bed(p){
    const {rect:r}=p;r(0,3,23,27,'#653129');r(1,2,21,25,'#ecad59');r(2,0,19,4,'#b45628');
    r(3,5,17,5,'#f9e5b1');r(4,5,14,2,'#fffbe1');r(2,11,19,14,'#236d78');
    for(let y=12;y<24;y+=4)for(let x=3;x<20;x+=4){
      r(x,y,3,3,(x+y)%8===3?'#e46955':'#5da99a');r(x+1,y+1,1,1,(x+y)%8===3?'#ffc484':'#b5dfb2');
    }
    r(2,11,19,2,'#ffd483');r(1,24,21,3,'#924624');r(1,28,3,3,'#703723');r(19,28,3,3,'#703723');
  }
  function table(p){
    const {rect:r,ellipse:e}=p;e(17,21,15,3,'#a85b34');r(4,11,3,10,'#693624');r(26,11,3,11,'#693624');r(2,6,29,10,'#894023');r(1,4,31,9,'#cb742f');r(2,4,29,1,'#fab354');
    r(5,7,10,1,'#e69c41');r(18,10,9,1,'#a85523');r(10,6,8,4,'#ffda91');e(13,6,4,2,'#b95121');r(11,5,4,1,'#ffba44');
    r(24,4,4,3,'#c95142');r(25,1,1,4,'#1b7048');r(23,1,2,1,'#6bad43');r(25,0,3,2,'#ff6091');
  }
  function stove(p){
    const {rect:r,poly:f}=p;r(12,0,5,12,'#3e333f');r(13,0,1,12,'#826b72');
    r(3,9,24,20,'#70504a');r(5,9,20,17,'#9f7261');r(1,8,28,3,'#f1c28c');
    for(let j=0;j<4;j++)for(let k=0;k<3;k++){const x=5+k*7+(j%2)*2,y=12+j*4;r(x,y,5,2,'#cd9677');r(x,y,4,1,'#f5cb93');}
    r(3,6,5,2,'#b05c2b');r(4,4,3,2,'#eb9248');r(20,5,5,3,'#237475');r(22,4,2,1,'#76c6a2');
    r(9,16,12,12,'#462732');f([[10,27],[11,21],[14,24],[16,17],[19,24],[20,27]],'#f97420');r(14,23,3,4,'#ffe346');r(2,28,26,3,'#c79469');
  }
  function phone(p){
    const {rect:r,poly:f}=p;r(1,18,17,2,'#a3552e');r(2,7,2,11,'#663024');r(14,7,2,11,'#663024');
    r(0,6,18,4,'#9d5325');r(1,6,16,1,'#f2a642');r(4,3,10,3,'#173b40');
    f([[4,4],[5,1],[13,1],[15,4]],'#266359');r(3,0,12,2,'#173a3c');r(2,1,3,2,'#1a3936');r(13,1,3,2,'#1a3936');r(5,0,8,1,'#62b398');r(8,3,3,2,'#ffd076');r(9,3,1,1,'#37694f');
  }
  function pot(p){
    const {rect:r,poly:f}=p;r(6,11,9,3,'#de6b34');r(7,14,7,5,'#a54829');r(8,14,2,4,'#f78947');r(10,4,1,8,'#266641');
    f([[10,11],[4,7],[3,4],[7,4],[11,8]],'#439544');f([[10,7],[13,1],[18,1],[16,5]],'#7dc044');r(9,1,3,4,'#4c9e3f');
  }
  function chair(p){
    const {rect:r,poly:f}=p;
    r(4,23,18,3,'#733725');r(5,20,3,7,'#994625');r(18,20,3,7,'#793425');
    r(4,4,18,15,'#813b24');r(5,3,16,3,'#d47632');r(6,6,14,11,'#285a62');
    r(7,6,12,2,'#7ec8a4');r(8,8,10,8,'#389687');r(8,9,2,5,'#91d4a1');
    f([[4,16],[19,16],[23,21],[22,24],[3,24],[2,21]],'#873a28');
    f([[5,16],[18,16],[21,20],[4,20]],'#c24a36');r(5,20,15,2,'#e77544');
    r(2,13,3,9,'#9e4b2b');r(2,12,5,2,'#f7a84d');r(19,13,3,9,'#863e26');r(18,12,5,2,'#db8036');
    r(9,5,8,4,'#fab75a');r(11,7,4,2,'#b94c43');
  }
  function basket(p){
    const {rect:r,poly:f}=p;
    f([[0,7],[17,7],[15,15],[3,15]],'#975028');r(1,6,16,2,'#f5b34e');
    for(let y=9;y<15;y+=3)for(let x=3;x<15;x+=4)r(x+(y%2),y,2,1,'#e68a39');
    r(3,4,2,3,'#893e28');r(4,2,9,2,'#c1712d');r(13,4,2,3,'#893e28');
    r(4,5,7,3,'#609da9');r(4,5,6,1,'#f4d7ab');r(10,5,4,2,'#dc664a');
  }
  const defs={chair:[25,29,chair],basket:[18,17,basket],squash:[35,23,squash],sunflowers:[30,27,sunflowers],bin:[21,20,bin],hay:[33,23,hay],cottage:[110,96,cottage],twoStorey:[110,120,twoStorey],tree:[43,47,tree],pine:[35,46,pine],rock:[24,19,rock],fence:[48,21,fence],planter:[34,22,planter],well:[31,31,well],shelf:[33,22,shelf],bed:[24,32,bed],table:[35,25,table],stove:[30,32,stove],phone:[19,21,phone],pot:[21,21,pot]};
  function stamp(name,variant=0){
    const key=name+variant;if(cache.has(key))return cache.get(key);
    const [w,h,paint]=defs[name],c=document.createElement('canvas');c.width=w;c.height=h;
    const ctx=c.getContext('2d');paint(brush(ctx),variant,ctx);cache.set(key,c);return c;
  }
  return {stamp,brush,noise,windowBox};
})();
