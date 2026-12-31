/* The seventh figure in a picture of six. No entry in the cast, no map
   marker, and no way to summon the last form from an earlier chapter. */
'use strict';
window.FarmSixVisitor=(()=>{
  const {sin,cos,round,PI}=Math;
  const ink='#121027',suit='#1b2b4f',lapel='#395175',shade='#9c5647',skin='#df976c',lit='#ffcf97',
    gold='#ffc769',hot='#fffad9',steel='#6884a9',pearl='#e3edf8',ice='#a7c9ec',black='#17172d';
  // Two pixel grids for the same silver cowl. The tiny exposure has to
  // survive a 26px window. The caller gets a full, dithered close-up.
  const silver='#b7b9c4',shadow='#585968',blue='#4be2ee',rim='#ecffff',hollow='#01010a';
  const print=[];
  function negative(light){
    const c=Object.assign(document.createElement('canvas'),{width:26,height:41});
    const {r,f,line}=FarmPlacesArt.kit(c);
    const cloth=light?silver:'#717696',fold=light?shadow:'#393b59',edge=light?blue:'#4196b9';
    f([[2,40],[5,27],[1,25],[1,18],[4,11],[0,9],[3,5],[13,0],[19,1],[24,6],[25,18],[23,24],[26,30],[26,41]],ink);
    f([[3,40],[6,25],[2,22],[2,17],[5,11],[1,9],[5,5],[14,1],[19,2],[23,6],[24,20],[21,23],[25,30],[25,40]],cloth);
    f([[4,10],[8,8],[12,10],[17,6],[21,9],[19,14],[21,21],[15,22],[10,27],[3,21],[6,13]],edge);
    f([[4,10],[8,9],[12,11],[17,7],[19,10],[18,15],[19,20],[14,21],[10,25],[5,20],[7,13]],hollow);
    f([[20,5],[23,8],[24,20],[17,24],[21,20],[20,12]],fold);
    f([[11,26],[20,23],[24,29],[17,26],[24,35],[14,28],[20,40],[13,40]],fold);
    f([[11,25],[4,40],[9,39]],fold);
    line(1,9,7,7,edge);line(7,8,12,10,rim);line(13,10,17,6,rim);line(18,7,17,3,edge);
    line(19,20,12,24,rim);line(11,26,13,39,edge);line(8,25,3,35,edge);
    for(const x of [8,14]){r(x,14,3,1,'#365de8');if(light)r(x,14,1,1,rim);}
    line(11,26,20,28,edge);r(21,28,2,1,rim);
    return c;
  }
  function early(d,x,y,scale=1,light=true,t=0){
    const i=Number(light);
    d.save();d.imageSmoothingEnabled=false;d.translate(round(x),round(y));d.scale(scale,scale);
    d.drawImage(print[i]??=negative(light),-13,-41);
    if(light&&sin(2.4*t)>.96){
      d.fillStyle=hollow;d.fillRect(-5,-27,10,1);
    }
    d.restore();
  }
  let bust;
  function mantle(){
    const canvas=Object.assign(document.createElement('canvas'),{width:112,height:112});
    const {r,f,line,d}=FarmPlacesArt.kit(canvas);
    function check(a,b){
      const tile=document.createElement('canvas');tile.width=tile.height=2;
      const p=tile.getContext('2d');
      p.fillStyle=a;p.fillRect(0,0,2,2);p.fillStyle=b;p.fillRect(0,0,1,1);p.fillRect(1,1,1,1);
      return d.createPattern(tile,'repeat');
    }
    const weave=check(shadow,silver),aqua=check(rim,blue),inner=check(shadow,hollow);
    function stroke(points,color,width=1){
      for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],color,width);
    }
    // Frayed folds below the clasp, with the line running out of the right sleeve.
    f([[2,112],[10,99],[19,92],[38,84],[88,80],[103,90],[112,112]],blue);
    f([[5,112],[12,99],[28,90],[72,82],[96,87],[112,112]],silver);
    f([[26,112],[41,92],[35,112],[48,99],[47,112]],weave);
    f([[42,90],[20,112],[25,112]],shadow);
    f([[49,91],[94,86],[111,112],[95,112],[71,98],[83,112],[67,112]],shadow);
    f([[60,93],[91,89],[106,107],[84,96],[92,104]],weave);
    f([[47,91],[52,92],[61,112],[53,112]],aqua);
    stroke([[14,111],[25,99],[40,90]],aqua,3);
    stroke([[63,92],[84,94],[102,106]],blue,2);
    // Sagging brow, high seam and the heavy hanging fold at camera right.
    const hem=[[47,95],[41,88],[27,82],[17,74],[14,64],[15,54],[22,40],[19,35],[9,31],[11,26],[24,17],[40,11],[60,4],[75,2],[87,6],[96,14],[99,23],[97,32],[92,39],[96,50],[103,61],[104,74],[97,83],[85,88],[64,89],[53,92]];
    f(hem,silver);stroke([...hem,hem[0]],blue);
    f([[74,4],[87,8],[96,17],[98,25],[91,39],[96,53],[103,65],[102,76],[93,84],[78,88],[58,88],[79,80],[84,72],[81,60],[71,50],[73,27]],weave);
    f([[84,11],[93,17],[96,24],[89,40],[93,53],[101,67],[98,76],[87,83],[72,86],[87,77],[90,67],[77,48],[77,30]],shadow);
    f([[22,27],[37,18],[53,12],[64,5],[68,9],[62,24],[52,33],[41,31],[33,26]],weave);
    f([[34,24],[54,20],[63,10],[60,23],[54,29],[46,31]],shadow);
    f([[11,31],[23,25],[32,25],[44,31],[53,31],[63,24],[69,6],[72,23],[78,28],[74,48],[81,60],[81,70],[75,80],[55,88],[47,95],[41,87],[25,79],[17,73],[16,61],[23,43],[21,36]],blue);
    f([[16,31],[28,26],[34,28],[44,33],[54,33],[68,23],[75,26],[71,47],[78,59],[79,70],[73,78],[54,86],[47,93],[40,85],[25,78],[18,69],[20,57],[25,45],[24,38]],shadow);
    f([[26,28],[36,30],[53,34],[68,24],[74,26],[71,47],[78,60],[78,70],[72,77],[54,86],[48,92],[44,84],[28,74],[22,65],[28,48],[30,40]],inner);
    f([[27,27],[36,30],[44,34],[53,34],[67,24],[73,26],[70,46],[76,58],[77,69],[72,76],[54,85],[48,91],[45,82],[32,75],[26,66],[30,52],[34,43]],hollow);
    stroke([[15,31],[27,26],[32,26],[44,33],[53,33],[67,23],[72,24],[74,27],[71,45],[78,62],[78,71],[73,77],[54,85],[48,92]],rim,2);
    stroke([[24,40],[17,57],[17,67],[22,75],[41,86],[46,92]],aqua,2);
    stroke([[67,22],[69,8],[71,22]],aqua,2);
    stroke([[54,89],[75,84],[83,78]],blue);
    return canvas;
  }
  function cowl(d,x,y,size,t,awake){
    const s=size/112;
    d.save();d.imageSmoothingEnabled=false;d.translate(round(x-size/2),round(y-size/2));d.scale(s,s);
    d.drawImage(bust??=mantle(),0,0);
    const r=(x,y,w,h,c)=>{d.fillStyle=c;d.fillRect(x,y,w,h);};
    const blink=(t+1.7)%5.7,look=round(sin(t*.77));
    for(const x of [36,57]){
      if(!awake||blink<.18){
        r(x,49,10,1,'#171f86');r(x+2,50,6,1,'#111762');continue;
      }
      r(x+1,46,8,1,'#3445ff');r(x,47,10,4,'#232dc0');r(x-1,49,12,2,'#3150ef');
      r(x+1,50,8,2,'#159acc');r(x+2+look,47,5,5,'#262589');r(x+3+look,47,3,4,hollow);
      r(x+1,48,1,2,blue);r(x+3+look,47,1,1,rim);r(x+7+look,50,1,1,blue);
    }
    d.restore();
  }
  function witness(d,t,base,n){
    const [x,y]=base.points[2];
    // A reflection starts as a glint. The figure stays for progressively
    // longer at each recovered recording. He never blocks a walking tile.
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const k=reduced?0:Math.max(0,Math.sin(t*.83+.45));
    d.save();d.globalAlpha*=(.28+Math.min(n,7)*.084)*(1-k*(.9-n*.085));
    early(d,x+(x+37<base.w?25:-25),y-6,.82,n>=3,t);
    d.restore();
  }
  // A braid of ten lights. The two intersecting halos run at different
  // speeds, so the clock from the first movement is still legible.
  const lamps=[[0,-74],[-42,-55],[42,-55],[-48,-19],[48,-19],[0,-2],[-44,21],[44,21],[0,40],[0,64]];
  const paths=[[0,1,2,0],[1,3,6,8,7,4,2],[3,4,5,3],[6,7,5,6],[1,5,2],[8,9],[5,8],[7,9,6]];
  const gems=['#fff9cc','#59ddc1','#58b9ff','#fb5883','#eeecff','#c485ff','#ffb14c','#ef588e','#ff815a','#59c9ff'];
  function ascend(a,t,impact,attack,fall){
    const {r,e,line,f,d}=a,flash=impact>.55?hot:pearl;
    const stretch=round(attack*11),wind=sin(t*2.7);
    // Long primaries and three ranks of overlapping dark feathers.
    for(let band=0;band<3;band++)for(let j=11;j>=0;j--){
      const k=j/11,x=-14-63*k,y=-10-37*k+band*4;
      const bend=round(sin(t*1.42-k*2.7)*(4+8*k));
      const u=x-(41+72*k)*(1-band*.274)-fall*75,
        v=y+(57-76*k)*(1-band*.3)+bend-stretch+(band===0?fall*(j%2?-84:90):0);
      const mid=(u+x)/2,b=(v+y)/2;
      f([[x+8,y-8],[mid,b-8],[u-3,v],[mid+5,b+9],[x+10,y+6]],ink);
      f([[x+7,y-6],[mid,b-6],[u,v],[mid+5,b+7],[x+8,y+3]],band===0?'#1b1c35':band===1?'#253453':'#282139');
      f([[x+5,y-6],[mid,b-5],[u,v],[mid+3,b-1]],j%3?'#365375':'#555487');
      line(mid,b-5,u,v,j%3?steel:ice);
    }
    for(let i=0;i<9;i++){
      const z=(i*.139+t*.097)%1,x=-60-i*11-36*z,y=-40+i*2+z*90;
      f([[x,y],[x-5,y+1],[x-10,y+6],[x-2,y+4]],ink);line(x-2,y+1,x-8,y+5,steel);
    }
    for(const [radius,offset] of [[39,-32],[34,-23]]){
      const rotate=(radius===39?t:-t)*.18;
      for(let j=0;j<16;j++){
        const k=rotate+PI*j/8,m=k+PI/8;
        line(radius*cos(k),offset+radius*sin(k),radius*cos(m),offset+radius*sin(m),gold,2);
      }
    }
    for(const path of paths)for(let j=1;j<path.length;j++)line(...lamps[path[j-1]],...lamps[path[j]],'#e9a756');
    for(let i=0;i<lamps.length;i++){
      const [x,y]=lamps[i],shine=sin(t*2-i*.76)>.68;
      e(x,y,shine?8:6,shine?8:6,'#ffe38e42');
      e(x,y,5,5,ink);e(x,y,4,4,gold);e(x,y,3,3,gems[i]);r(x-2,y-2,2,2,hot);
    }
    // The brass pin catches the light.
    for(let i=0;i<7;i++){
      const x=3*i-8,w=round(sin(t*2+.5*i)*7);
      f([[x,-35],[x+10,-25],[x+13+w,2],[x+23+w,26+i%3*6],[x+4,-3]],i%2?steel:ice);
    }
    for(const k of [-1,1]){
      const tail=round(6*wind*k);
      f([[k*9,3],[k*16,12],[k*24+tail,46],[k*34+tail,58],[k*11,50],[k*2,14]],ink);
      f([[k*11,12],[k*21+tail,45],[k*30+tail,56],[k*16,47]],'#45416c');
      f([[k,10],[k*12,11],[k*11,30],[k*17,48],[k*12,55],[k*5,33]],black);
      line(8*k,25,13*k,45,steel,2);
      line(k*15,49,k*11,55,pearl);
    }
    f([[-20,-22],[-10,-28],[10,-28],[18,-17],[10,-4],[14,21],[0,13],[-15,23],[-11,-5]],ink);
    f([[-14,-22],[-4,-24],[-1,1],[-11,17],[-8,-6]],lapel);
    f([[12,-22],[3,-24],[0,2],[11,16],[8,-6]],suit);
    f([[-7,-25],[6,-25],[0,-7]],flash);f([[-4,-22],[1,-22],[-1,-8]],'#329aef');
    line(-10,-2,9,-1,gold,2);e(0,-1,4,4,ink);e(0,-1,3,3,gems[5]);r(-1,-2,2,2,hot);
    // Sword hand rotates around the shoulder, then levels at the party.
    const wrist=-36-stretch,y=6-stretch,tip=-166-stretch,ty=y+15+attack*47;
    f([[wrist,y-2],[tip+9,ty-3],[tip,ty],[tip+11,ty+2],[wrist,y+3]],ink);
    line(wrist,y,tip+7,ty,ice,3);line(wrist,y-1,tip,ty,hot);
    line(wrist-4,y-8,wrist+1,y+7,gold,3);line(wrist,y,wrist+16,y-4,ink,4);
    for(const k of [-1,1]){
      const X=k===-1?wrist:34+stretch,Y=k===-1?y:-17-stretch+round(wind*2);
      line(13*k,-16,23*k,-4,ink,8);line(23*k,-4,X,Y,ink,7);
      line(24*k,-3,X,Y,steel,4);line(24*k,-4,X,Y,flash);
      e(X+2,Y+2,4,4,black);e(X+1,Y,3,2,lit);
      f([[k*5,-24],[k*12,-30],[k*22,-26],[k*27,-15],[k*12,-11]],ink);
      f([[k*7,-23],[k*13,-28],[k*21,-24],[k*24,-16],[k*13,-14]],steel);
      f([[k*8,-23],[k*13,-28],[k*21,-24],[k*22,-21],[k*13,-18]],flash);
      line(13*k,-15,23*k,-18,gold,2);
    }
    d.save();d.translate(-2-stretch*.45,-36+round(wind));
    // Silver hair swept back from a high brow, flared at the nape.
    e(0,0,12,13,ink);e(0,0,11,12,steel);e(-2,2,9,10,shade);e(-3,1,8,10,skin);
    r(-10,-5,14,6,lit);r(-8,-2,11,1,skin);
    f([[-12,-5],[-6,-13],[6,-13],[15,-6],[7,-6],[10,11],[5,5],[4,-5],[-3,-7]],flash);
    line(-4,-11,7,-9,ice);line(6,-7,9,0,steel);
    r(-10,0,5,2,ink);r(-3,0,6,2,ink);r(-8,1,2,1,hot);r(-2,1,2,1,hot);
    r(-6,2,1,3,shade);r(-7,5,3,1,shade);r(-7,7,7,1,ink);r(-6,8,5,1,lit);
    d.restore();
  }
  // Both photographs are stamped with the same minute. Only the hand
  // holding Luna's changes. Do not read a camera image or a saved print.
  function friday(d,t,both){
    const {r,box,e,line}=FarmPlacesArt.kit(d.canvas);
    const left=d.canvas.sixLeft||0,pad=(d.canvas.height-216)/2;
    d.save();d.imageSmoothingEnabled=false;
    r(-left,-pad,d.canvas.width,d.canvas.height,'#100c25cb');
    for(const i of both?[0,1]:[0]){
      d.save();d.translate(both?7+i*171:63,both?38:9);
      if(!both)d.scale(1.4,1.4);
      box(0,0,164,140,'#f9e9bf','#975443',hot);
      r(6,6,152,107,'#a4553d');r(6,68,152,45,'#5e3540');
      for(let x=10;x<156;x+=10)r(x,6,1,61,'#ba7047');
      box(95,10,54,55,'#294163',ink,pearl);e(107,21,6,6,pearl);
      for(let n=0;n<14;n++)r(98+n*3,13+n*13%35,1,1,ice);
      d.save();d.globalAlpha=both?.84:.63;
      early(d,132,62,1,both,t);d.restore();
      r(119,11,2,52,pearl);r(96,39,52,2,ice);
      for(let j=0;j<4;j++){
        const x=15+j*21;
        line(x,10,x+11,15,'#244838',3);line(x+10,15,x+21,10,'#244838',3);
        e(x+11,16,2,3,j%2?gold:'#ff8182');
      }
      box(13,64,134,39,'#ecd3a0','#713e34',hot);r(14,85,131,2,shade);
      for(const [id,x] of [['jarrod',29],[i?'jason':'mei',126],[i?'mei':'jason',65],['luna',89]]){
        d.save();d.translate(x,104);d.scale(1.5,1.5);
        FarmSixArt.draw(d,id,0,0,0,{face:'down',pose:'idle'});d.restore();
      }
      line(72,89,80,94,skin,3);line(80,94,85,90,lit,3);
      if(i===0){r(81,99,7,5,gold);r(92,99,7,5,gold);}
      d.fillStyle=ink;d.textAlign='center';d.font='16px "Ancestral Pixel",monospace';
      d.fillText('FRIDAY  ·  5:59 PM',82,132,150);d.restore();
    }
    d.restore();
  }
  return {early,witness,friday,ascend,cowl};
})();
