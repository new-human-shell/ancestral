/* A working sea chart, a school on a pier and thirteen bits of land.
   The steering view and the editor use the same 9 × 5 chart geometry. */
'use strict';
window.FarmBottleArt=(()=>{
  const ink='#201e35',deep='#171b39',plum='#453355',iris='#695083',violet='#945985',blue='#306282',jade='#248676',green='#4ba36f',foam='#a4f7d6',
    sand='#f6c37a',bark='#703946',wood='#96503d',oak='#d9804c',coral='#ff7b57',rose='#ce464f',gold='#ffd965',ivory='#fff1b8',milk='#fffbe0',
    metal='#777593',sky='#8dc8db',olive='#517650',leaf='#90b95b',wine='#943943',teal='#245466';
  const noise=(i,j)=>FarmArt.noise(i,j);
  const X=k=>16+(k%9)*18,Y=k=>21+Math.floor(k/9)*17;
  const colors=[coral,foam],hulls=[rose,jade];
  const fonts={G:'111100101101111',H:'101101111101101',I:'111010010010111',R:'110101110101101'};
  const faces=new Map();
  function draw(a,o,t){
    const {r,f,e,d,box,line,star,actor,cat,tea,smoke,gradient,print,lamp}=a;
    const sway=Math.round(2*Math.sin(t*.25)),bob=Math.floor(t/3)%2;
    function glyph(x,y,v,col=milk){
      const ch=fonts[v];
      if(!ch)return print(String(v),x,y,col);
      for(let k=0;k<15;k++)if(ch[k]==='1')r(x+k%3,y+Math.floor(k/3),1,1,col);
    }
    function person(id,x,y,dir='down',age=31,scale=1){
      const key=id+age;
      if(!faces.has(key)){
        const sex=id==='mark'||id==='jason'?'Male':'Female';
        faces.set(key,FarmSprites.create({...AvatarMaker.namedPreset(id,sex),visualAge:age}));
      }
      const src=faces.get(key).frame(dir,0);
      d.drawImage(src,x-12*scale,y-31*scale,24*scale,32*scale);
    }
    function halo(x,y,rad=8){
      for(let k=1;k<4;k++)e(x,y,rad+k*3,rad+k*3,'#ffdd6a16');
    }
    function moon(x,y,rad=8){
      halo(x,y,rad);e(x,y,rad,rad,gold);e(x-1,y-1,rad-1,rad-1,ivory);
      if(rad>10)for(const [u,v] of [[5,2],[-4,6],[-7,1]])e(x+u,y+v,2,1,'#f5bb7066');
    }
    function ripples(top,count,shade='#effdee33'){
      for(let k=0;k<count;k++){
        const u=((noise(31,k)+Math.floor(t/(k%5+2)))%190)-14,y=top+noise(k,531)%(104-top);
        r(u,y,1+k%9,1,k%4?shade:'#efe3bb4d');
      }
    }
    function water(top,shade=0){
      const palette=shade===2?[blue,teal,"#243958",deep]:shade===1?['#58acaf','#478694','#286483',teal]:['#367494','#3a6185','#35517a','#35345b'];
      gradient(palette,104-top,top);ripples(top,142);r(0,top,176,1,'#ffffdf9e');
    }
    function horizon(top=49,shade=0){
      const pal=shade===2?[deep,'#202448','#32315e',iris,'#b0698d']:shade===1?['#608eb5',sky,'#a1d9d8','#f3d8ad',ivory]:
        ['#443e77','#7f5488','#b46088','#f09072','#ffc268'];
      gradient(pal,top);moon(133,Math.floor(top*.45),Math.floor(top*.2));
      for(let i=0;i<36;i++){
        const x=noise(i,1)%176,y=noise(25,i)%(top-9);
        if(shade===2){if((t+i)%39===0)star(x,y);else r(x,y,1,1,i%3?'#b0d9eb77':milk);}
        else if(i%5===0){const u=(x+sway)%176;r(u,y,16,1,'#fff1c672');r(u+5,y-2,7,2,'#ffeabf44');}
      }
      for(let i=0;i<2;i++){
        const pts=[[0,top]];
        for(let x=0;x<188;x+=9)pts.push([x,top-4-noise(x,i)%(11-i*4)-5*(1-i)+3*Math.sin(x*.09)]);
        f([...pts,[176,top]],shade===1?(i?teal:'#56858c'):(i?'#333754':'#714f75'));
      }
      water(top,shade);
      for(let y=top+2;y<103;y+=3){
        const w=2+noise(t>>2,y)%9;
        r(132-w+sway,y,w*2,1,'#ffcd766f');
      }
    }
    function flag(x,y,b){
      r(x-3,y-10,2,16,ink);
      r(x-2,y-9,1,14,ivory);r(x-6,y+4,10,2,ink);
      box(x-2,y-10,10,9,hulls[b]);glyph(x+1,y-8,b?'G':'R');
    }
    function littleBoat(x,y,b,active=false){
      const h=active?milk:colors[b];
      e(x,y+2,8,2,'#16183977');
      f([[x-8,y-3],[x+8,y-3],[x+5,y+3],[x-5,y+3]],ink);
      r(x-6,y-2,13,2,hulls[b]);r(x-4,y+1,9,1,colors[b]);
      r(x-1,y-11,1,9,ink);f([[x,y-11],[x,y-3],[x+6,y-3]],h);
      f([[x-2,y-9],[x-2,y-4],[x-6,y-4]],colors[b]);
      if(active){r(x-8,y+4,17,1,gold);r(x-8,y+3,2,1,gold);r(x+7,y+3,2,1,gold);}
    }
    function shell(x,y,size=1){
      d.save();d.translate(x,y);d.scale(size,size);
      e(0,-1,6,5,wine);e(0,-2,5,4,gold);r(-2,2,5,2,ivory);
      for(const u of [-3,0,3])line(u,-5,0,1,u===0?ivory:oak);
      d.restore();
    }
    function beacon(x,y,on=true){
      if(on)halo(x,y,3);
      box(x-5,y+3,11,4,oak);box(x-4,y-6,9,10,ink);
      r(x-2,y-4,5,7,on?gold:metal);r(x,y-3+bob,1,4,on?milk:iris);
      f([[x-6,y-5],[x,y-10],[x+6,y-5]],ink);r(x-4,y-6,9,1,coral);
    }
    function chart(){
      const {q,state,active,history=[],moves=[],edit}=o;
      const post=state.exchanged;
      gradient(post?[deep,'#2a3055','#354371','#303854',deep]:
        ['#275d7a','#296e82','#287a8e','#2d6c84','#315472']);
      ripples(1,88,'#b6e6ff16');
      r(0,0,176,12,ink);r(0,12,7,92,ink);r(169,12,7,92,ink);
      for(let k=0;k<9;k++){
        const x=X(k);
        glyph(x-1,4,String.fromCharCode(65+k),sky);
        r(x-9,12,1,85,'#a0c6e339');
      }
      for(let k=0;k<5;k++){
        const y=Y(k*9);
        glyph(2,y-3,String(k+1),sky);glyph(171,y-3,String(k+1),sky);
        r(7,y-8,162,1,'#98c9eb35');
      }
      for(const k of q.foam){
        const x=X(k),y=Y(k),open=(state.t+1)%2===0;
        for(let i=-1;i<=1;i++){
          line(x-6+i*4,y+5,x-1+i*4,y-6,open?sky:ink,2);
          line(x-4+i*4,y+5,x+1+i*4,y-6,open?'#aedeeb77':metal);
        }
      }
      for(let b of [1,0])for(let k=1;k<history.length;k++){
        const p=history[k-1].at[b],v=history[k].at[b];
        line(X(p),Y(p)+b,X(v),Y(v)+b,k<history.length-2?colors[b]+'75':colors[b]);
        r(X(v),Y(v)+b,2,1,colors[b]);
      }
      for(let p of q.rocks){
        const x=X(p),y=Y(p);
        e(x,y+3,8,3,ink);f([[x-7,y+4],[x-3,y-7],[x+2,y-6],[x+7,y+4]],plum);
        f([[x-7,y+4],[x-3,y-7],[x+2,y-6],[x-1,y]],metal);
        r(x-3,y-6,5,1,'#d0ced4');r(x-7,y+5,11,1,sky);
      }
      for(let b of [0,1]){
        flag(X(q.flags[b]),Y(q.flags[b]),b);
        q.stops[b].forEach((k,i)=>{
          const x=X(k),y=Y(k),visited=state.k[b]>i;
          e(x,y,8,7,ink);e(x,y,7,6,visited?teal:hulls[b]);
          e(x,y,6,5,visited?teal:colors[b]);
          if(!visited)glyph(x-1,y-2,String(i+1),ink);
          else{line(x-4,y,x-1,y+3,foam);line(x-1,y+3,x+4,y-3,foam);}
        });
      }
      if(q.shell!=null&&!state.shell&&!post)shell(X(q.shell),Y(q.shell)+bob);
      beacon(X(q.lamp),Y(q.lamp),!post);
      for(let i of new Set(moves)){
        if(state.at.includes(i))continue;
        const x=X(i),y=Y(i);
        for(let k of [-1,1])for(let j of [-1,1]){
          line(x+k*7,y+j*7,x+k*7,y+j*5,ivory);line(x+k*7,y+j*7,x+k*5,y+j*7,ivory);
        }
        if(!q.stops.flat().includes(i)&&!q.flags.includes(i)&&i!==q.lamp&&q.shell!==i)e(x,y,1,1,ivory);
      }
      const portion=o.glide?Math.min(1,(performance.now()-o.glide.start)/410):1;
      const ratio=portion*portion*(3-2*portion);
      for(let b of [0,1]){
        const k=state.at[b],p=o.glide?.from[b]??k,together=state.at[0]===state.at[1];
        const dock=k===q.lamp||q.flags.includes(k),x=X(p)+(X(k)-X(p))*ratio,y=Y(p)+(Y(k)-Y(p))*ratio;
        if(portion<1&&p!==k){
          for(let j=1;j<5;j++)r(x+(X(p)-x)*j/6,y+(Y(p)-y)*j/6+2*(j%2),2,1,milk);
        }
        littleBoat(Math.round(x)+(together?(b?5:-5):0),Math.round(y)+(dock?5:2)+bob+b%2,b,!edit&&active===b);
      }
      if(state.won)for(let b of [0,1])star(X(state.at[b])+7,Y(state.at[b])-7,ivory);
    }

    function patch(x,y,w,h,color=leaf){
      e(x,y+2,w+2,h+2,'#162b4d99');e(x,y,w+1,h+1,ivory);
      e(x,y,w,h,sand);e(x,y-h/2,w-2,h-1,color);
    }
    function tower(x,y,k=1,on=true){
      d.save();d.translate(x,y);d.scale(k,k);
      e(0,0,16,4,teal);f([[-12,0],[-6,-43],[6,-43],[12,0]],ink);
      f([[-10,-1],[-5,-40],[5,-40],[10,-1]],ivory);
      for(let i=0;i<2;i++){const w=6+i*2,v=-34+i*17;r(-w,v,2*w+1,7,rose);r(w-2,v,3,7,wine);}
      box(-4,-11,8,11,wood);box(-9,-51,19,12,ink);
      if(on)halo(0,-45,8);
      box(-6,-49,13,9,on?gold:blue);r(-2,-48,4,8,on?milk:teal);
      f([[-11,-51],[0,-59],[11,-51]],wine);r(-6,-54,12,2,coral);
      r(-12,-40,25,2,ink);
      d.restore();
    }
    function islands(){
      gradient(["#243958",'#305579','#286681','#377d8b','#28687f',teal]);ripples(1,95);
      const {atolls,receipts,available}=o;
      for(let i=1;i<12;i++){
        const [x,y]=atolls[i],[u,v]=atolls[i-1];
        line(x,y,u,v,i<available?sand:'#b9e7ea4a');
      }
      for(let i=0;i<12;i++){
        const [x,y]=atolls[i],seen=!!receipts[i],open=i<available;
        if(!open){e(x,y,12,6,'#547498ab');glyph(x-1,y-3,'?',sky);continue;}
        patch(x,y+4,i%3===0?14:11,6,seen?olive:leaf);
        box(x-7,y-7,15,13,seen?teal:bark);print(String(i+1),x-(i>=9?3:1),y-3,ivory);
        if(receipts[i]?.shell)star(x+9,y-7,gold);
        else if(!seen)r(x-1,y-11+bob,2,3,gold);
      }
      patch(87,55,14,8,o.hidden?green:blue);tower(87,54,.47,true);
      if(o.hidden)shell(87,58);
      for(let k=0;k<2;k++)littleBoat(77+k*20,74+bob,k);
    }
    function stairs(x,y,w){
      for(let i=0;i<6;i++){box(x+i*5,y-6*i,w,6,wood);r(x+i*5+1,y-6*i,w-2,2,sand);}
    }
    function shack(x,y,w=34,h=29,lit=true){
      box(x-w/2,y-h,w,h,wood);
      for(let i=0;i<h-5;i+=5)r(x-w/2+1,y-h+i,w-2,2,oak);
      f([[x-w/2-4,y-h],[x,y-h-14],[x+w/2+4,y-h]],ink);
      f([[x-w/2,y-h-2],[x,y-h-12],[x+w/2,y-h-2]],rose);
      box(x-5,y-17,11,17,bark);
      for(let k of [-1,1]){box(x+k*12-4,y-21,8,10,lit?gold:teal);r(x+k*12-1,y-20,1,8,wood);}
    }
    function pier(x,y,w){
      for(let u=x+6;u<x+w-4;u+=19){
        box(u-2,y+2,6,102-y,wood);r(u-1,y+3,2,104-y,oak);
      }
      box(x,y,w,12,wood);r(x+1,y+1,w-2,6,oak);r(x+1,y+1,w-2,1,sand);
      for(let u=x+4;u<x+w-2;u+=8)r(u,y+1,1,6,bark);
    }
    function launch(x,y,b,k=1){
      d.save();d.translate(x,y);d.scale(k,k);
      e(0,-1,27,5,'#13234577');
      f([[-29,-11],[29,-11],[19,0],[-22,0]],ink);f([[-25,-10],[26,-10],[18,-2],[-20,-2]],hulls[b]);
      r(-21,-8,43,2,colors[b]);box(-15,-22,28,12,oak);
      for(let i=0;i<3;i++)box(-13+i*8,-20,7,7,ivory);
      box(-19,-26,36,5,hulls[b]);r(-15,-25,28,1,colors[b]);
      box(-8,-34,8,8,plum);r(-8,-33,8,2,milk);smoke(-4,-34);
      const tone=o.wheel==='blue'?blue:rose;
      if(b){
        e(14,-6,9,9,ink);e(14,-6,8,8,tone);e(14,-6,6,6,ink);
        for(let i=0;i<6;i++){const rad=i*Math.PI/3+t*.16;line(14,-6,14+7*Math.cos(rad),-6+7*Math.sin(rad),tone,2);}
      }
      d.restore();
    }
    function cork(x,y,k=1){
      d.save();d.translate(x,y);d.scale(k,k);
      box(-9,-24,19,24,blue);box(-5,-31,11,9,teal);r(-4,-30,9,5,sky);r(-6,-33,13,5,wood);r(-6,-33,12,1,oak);
      box(-7,-22,15,19,foam);box(-5,-19,10,13,ivory);r(-4,-16,8,2,rose);r(-7,-21,2,13,'#ffffff7c');
      d.restore();
    }
    function ruler(x,y,w){
      box(x,y,w,7,oak);r(x+1,y+1,w-2,1,sand);
      for(let j=4;j<w-1;j+=4)r(x+j,y,1,j%12===0?4:2,bark);
    }
    function book(x,y,w=48,h=25){
      box(x-w/2,y-h,w,h,rose);box(x-w/2+2,y-h-2,w-4,h+1,ivory,bark);r(x,y-h,1,h-1,oak);
      for(let v=0;v<h-7;v+=4){
        r(x-w/2+5,y-h+3+v,w/2-8-v%3,1,oak);r(x+4,y-h+3+v,w/2-8-v%5,1,wood);
      }
      box(x+3,y-12,w/2-8,7,jade);
    }

    function schoolroom(){
      horizon(59,1);
      for(let x of [5,66,108,166])box(x,0,7,67,wood);
      box(4,8,169,7,wood);box(0,48,176,8,wood);
      for(let x of [36,141]){r(x,3,1,19,bark);lamp(x,22);}
      r(0,68,176,38,bark);
      for(let i=0;i<6;i++)r(0,69+6*i,176,5,wood);
      if(o.view==='class'){
        actor(43,73,rose,bark,sand,2,true);actor(89,72,iris,ink,sand,o.older?2:1);
        if(o.older)actor(130,74,jade,bark,sand);
        else if(o.earned)littleBoat(131,66,1);
        else actor(130,75,jade,ink,sand,2);
      }else{
        for(let i=0;i<4;i++)cork(38+i*31,63,.9);
        r(0,65,176,6,bark);
      }
      box(11,69,154,34,oak);r(12,70,152,2,sand);
      book(88,97,52,25);ruler(21,82,36);tea(139,86);smoke(139,83);
      for(let i=0;i<Math.min(o.found,12);i++)shell(17+i*12,98,.5);
    }
    function dock(){
      horizon(53,o.lights?2:0);
      patch(38,61,45,13);shack(34,61,44,32);
      patch(131,55,28,9);tower(132,54,.68);
      pier(34,73,115);
      if(o.view==='crew'){
        for(let i=0;i<3;i++){
          const person=FarmBottleIslands.pilots[i];
          actor(62+i*31,73,person.coat,person.hair,i===1?oak:sand,2,i===0);
          if(i===o.partner)star(62+i*31,24+bob,gold);
        }
      }else{
        actor(79,74,rose,bark,sand,2,true);ruler(82,61,23);actor(106,74,iris,ink,sand);
        if(o.lights)for(let x=10;x<173;x+=10)r(x,12+Math.floor(4*Math.sin(x*.09)),2,3,x%3?gold:coral);
      }
      launch(34,100+bob,0,.95);launch(146,98-bob,1,.95);
    }
    function island(){
      const i=o.i,done=o.done;
      horizon(51,[3,5,8,11,12].includes(i)?2:i%2);
      patch(123,78,49,14);pier(1,82,147);
      if(i===0){
        for(let k=0;k<4;k++)cork(68+k*17,77-k%2*5,.73);
        cork(138,76,1.72);actor(43,80,rose,bark,sand,2);
      }else if(i===1){
        shack(119,74,48,33);
        e(119,33,23,23,ink);e(119,33,21,21,oak);e(119,33,18,18,ivory);
        for(let j=0;j<12;j++)r(118+16*Math.sin(j*Math.PI/6),32-16*Math.cos(j*Math.PI/6),2,2,bark);
        const rad=t*.04;
        line(119,33,119+14*Math.cos(rad),33+14*Math.sin(rad),rose,2);line(119,33,112,24,ink,2);
        actor(56,82,iris,metal,sand,2);ruler(39,61,25);
      }else if(i===2){
        for(let u of [101,140]){
          e(u,54,19,19,ink);e(u,52,18,19,ivory);box(u-19,57,39,10,milk);box(u-7,65,14,12,jade);
          e(u,78,16,3,ivory);box(u-5,49,10,15,blue);r(u-3,52,5,4,sand);
        }
        person('luna',51,86,'right',5,2);
      }else if(i===3){
        for(let k=0;k<6;k++)e(109+noise(k,31)%45,38+noise(k,44)%17,22,31,plum);
        box(105,26,35,52,oak);box(110,31,25,45,wood);box(114,42,18,6,ink);
        r(116,45,13,1,gold);e(128,58,4,4,gold);r(127,57,2,4,bark);
        if(done)halo(123,45,5);
        person('mei',55,86,'right',30,2);
      }else if(i===4){
        box(104,26,32,31,wood);box(107,29,26,26,oak);
        for(let x=110;x<133;x+=8)r(x,29,2,26,wood);
        box(98,54,40,9,wood);box(125,60,8,20,oak);
        if(done)book(105,80,26,15);
        r(151,52,3,25,bark);for(let x of [147,154,159])e(x,52+noise(x,11)%6,4,4,x===147?coral:green);
        actor(51,81,violet,ivory,sand,2);
      }else if(i===5){
        stairs(80,78,43);stairs(111,42,39);person('mark',48,85,'right',65,2);
        for(let k=0;k<4;k++)star(78+k*16,46-k*8+shift2(k),gold);
      }else if(i===6){
        shack(146,61,30,23);line(22,12,156,21,ink,2);
        for(let u=0;u<6;u++){
          const x=31+19*u,y=14+Math.floor(u*1.4);
          f([[x,y],[x+14,y+1],[x+12+sway,y+22],[x+sway,y+20]],u%3===0?rose:u%3===1?ivory:jade);
          r(x-1,y-2,3,5,wood);
        }
        actor(54,80,jade,bark,sand,2);
      }else if(i===7){
        r(122,65,5,16,bark);box(91,53,68,14,oak);box(94,49,38,12,ink);
        box(102,29,26,23,teal);r(105,33,19,15,sky);tea(145,57);smoke(145,55);
        person('ramya',57,85,'right',33,2);
      }else if(i===8){
        box(95,55,55,8,oak);for(const x of [98,143])box(x,63,5,16,bark);
        e(122,45,14,14,ink);e(122,45,12,12,oak);e(122,45,9,9,gold);r(106,52,32,3,bark);
        line(121,54,121,91,gold);box(37,40,28,36,teal);box(41,44,20,22,ink);print('1',49,48,foam,2);
        box(40,75,6,6,jade);box(56,75,6,6,jade);
      }else if(i===9){
        for(let k=0;k<2;k++){
          const x=90+34*k;
          box(x,23,32,44,ivory);r(x-2,21,36,5,oak);r(x-2,64,36,5,oak);
          for(let j=0;j<16;j++)e(x+16+5*Math.cos(j*.5),30+j*2,4,2,k?blue:green);
          e(x+11,41,2,2,bark);
        }
        actor(51,82,iris,bark,sand,2,true);
      }else if(i===10){
        box(78,36,83,33,rose);box(80,38,79,29,oak);
        for(let k=0;k<5;k++)box(83+15*k,41,13,14,k%2?ivory:gold);
        r(80,58,79,3,rose);
        for(let x of [95,144]){e(x,69,9,9,ink);e(x,69,5,5,metal);}
        actor(45,81,blue,ink,sand,2,true);
      }else if(i===11){
        tower(130,76,1.08,true);shack(91,77,30,21);actor(42,82,teal,bark,sand,2,true);lamp(59,66);
      }else{
        for(let k=0;k<12;k++){
          const x=87+60*Math.sin(k*Math.PI/6),y=45+33*Math.cos(k*Math.PI/6)+sway;
          shell(x,y,.85);
        }
        actor(81,70,jade,ink,sand,2);if(done)actor(100,72,rose,bark,sand);
      }
      littleBoat(25,101-bob,0);littleBoat(54,101+bob,1);
    }
    function shift2(i){return Math.round(3*Math.sin(t*.31+i));}
    switch(o.view){
      case 'chart':return chart();
      case 'wharf':case 'crew':return dock();
      case 'islands':return islands();
      case 'land':return island();
      case 'desk':case 'class':return schoolroom();
      case 'watch':{
        horizon(44,2);patch(88,81,21,9);tower(88,79,1.12,true);
        for(let k=0;k<12;k++){const [x,y]=o.atolls[k];star(x,y+shift2(k),gold);}
        launch(41,92+bob,0,.67);launch(137,94-bob,1,.67);
        if(o.hidden)shell(88,93,1.4);break;
      }
    }
  }
  return {draw};
})();
