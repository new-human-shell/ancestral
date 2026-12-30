/* The seventh figure in a picture of six. No entry in the cast, no map
   marker, and no way to summon the last form from an earlier chapter. */
'use strict';
window.FarmSixVisitor=(()=>{
  const {sin,cos,round,PI}=Math;
  const ink='#121027',suit='#1b2b4f',lapel='#395175',shade='#9c5647',skin='#df976c',lit='#ffcf97',
    gold='#ffc769',hot='#fffad9',steel='#6884a9',pearl='#e3edf8',ice='#a7c9ec',black='#17172d';
  const print=[];
  function negative(light){
    const c=Object.assign(document.createElement('canvas'),{width:26,height:41});
    const {r,e,f,line,box}=FarmPlacesArt.kit(c);
    const jacket=light?suit:'#18243d',face=light?skin:'#4f4861';
    // A tailored coat, rectangular spectacles and the one bit of blue
    // that survives even the faintest exposure.
    box(6,29,7,12,jacket,ink);box(14,29,7,12,jacket,ink);
    r(5,39,7,2,ink);r(14,39,8,2,ink);
    f([[1,22],[7,18],[18,18],[24,22],[26,32],[22,34],[21,38],[4,38],[4,33],[0,32]],ink);
    f([[2,22],[8,19],[18,19],[23,22],[24,31],[20,31],[20,36],[5,36],[5,31],[1,31]],jacket);
    for(const n of [2,21]){r(n,31,3,2,pearl);r(n,33,3,2,face);}
    f([[7,19],[13,34],[19,19]],light?pearl:steel);
    f([[10,21],[15,21],[14,24],[15,28],[13,33],[11,28],[12,24]],'#348ff4');
    r(12,24,1,6,'#92ebff');
    for(const k of [-1,1]){
      f([[13+5*k,19],[13+9*k,22],[13+6*k,23],[13+8*k,25],[13+k,33]],lapel);
      line(13+8*k,22,13+7*k,22,steel);r(13+7*k,26,1,9,ink);
    }
    r(12,33,1,1,gold);
    e(13,11,11,10,ink);e(13,10,10,10,light?steel:'#393751');
    e(13,2,6,2,light?pearl:'#6f778e');r(9,1,8,1,light?hot:steel);
    e(13,13,9,8,light?shade:face);e(13,12,9,7,face);
    for(const x of [3,22])r(x,11,2,4,face);
    if(light){
      r(6,8,13,4,lit);r(7,13,11,3,lit);
      r(12,13,2,2,skin);r(11,15,3,1,shade);
      r(9,17,7,1,shade);r(14,16,3,1,shade);
      r(7,5,3,1,ice);r(8,4,6,1,ice);
    }
    r(3,10,20,1,ink);
    for(const x of [5,14]){
      box(x,10,7,5,light?'#d9957b':'#262642',ink,light?ice:steel);
      r(x+2,12,2,2,ink);r(x+1,11,2,1,hot);
    }
    return c;
  }
  function early(d,x,y,scale=1,light=true,t=0){
    const i=Number(light);
    d.save();d.imageSmoothingEnabled=false;d.translate(round(x),round(y));d.scale(scale,scale);
    d.drawImage(print[i]??=negative(light),-13,-41);
    if(sin(3*t)>.90){
      d.fillStyle=hot;d.fillRect(-8,-30,6,1);d.fillRect(-6,-32,1,5);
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
    // The blue tie is held by the same brass pin as in the photograph.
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
  return {early,witness,friday,ascend};
})();
