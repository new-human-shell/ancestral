/* 176 x 104 illustrated leaves. Keep the touch geometry in world pixels so
   the map can be unfolded on a phone, in a WebView or with a mouse. */
'use strict';
window.FarmChapterArt=(()=>{
  const dark='#17172c',ink='#262139',plum='#4f3456',violet='#725083',mauve='#ad6a8f',
    pine='#224656',teal='#317576',jade='#48a08b',mint='#8edbc3',sky='#8dd3e6',blue='#4f7eae',
    dirt='#79413f',wood='#aa5d40',oak='#d8864d',peach='#ffb75e',gold='#ffda75',cream='#fff0bb',white='#fffce1',
    red='#c14b4c',rose='#ff8165',leaf='#668844',grass='#acc65d',slate='#605e82',ice='#c2ebe8';
  const font={
    A:'010101111101101',B:'110101110101110',C:'111100100100111',D:'110101101101110',E:'111100110100111',F:'111100110100100',J:'011001001101010',
    0:'111101101101111',1:'010110010010111',2:'110001010100111',3:'110001110001110',4:'101101111001001',
    5:'111100110001110',6:'011100111101111',7:'111001010010010',8:'111101111101111',9:'111101111001110',
    '?':'110001010000010','!':'010010010000010','-':'000000111000000','+':'000010111010000'
  };
  function draw(canvas,o,t){
    const d=canvas.getContext('2d'),{rect:r,ellipse:e,poly:f}=FarmArt.brush(d),noise=FarmArt.noise;
    const bob=Math.floor(t/3)%2,sway=Math.round(Math.sin(t*.3)*2);
    d.imageSmoothingEnabled=false;
    function line(x,y,u,v,c,w=1){
      const len=Math.max(Math.abs(u-x),Math.abs(v-y),1);
      for(let i=0;i<=len;i++)r(x+(u-x)*i/len,y+(v-y)*i/len,w,w,c);
    }
    function print(str,x,y,c,size=1){
      for(const ch of String(str)){
        const glyph=font[ch];
        if(glyph)for(let i=0;i<15;i++)if(glyph[i]==='1')r(x+i%3*size,y+Math.floor(i/3)*size,size,size,c);
        x+=4*size;
      }
    }
    function box(x,y,w,h,c,b=ink){r(x,y,w,h,b);r(x+1,y+1,w-2,h-2,c);}
    function gradient(cols,height=104,start=0){
      for(let j=0;j<cols.length;j++){
        const y=Math.floor(height*j/cols.length),z=Math.floor(height*(j+1)/cols.length);
        r(0,start+y,176,z-y,cols[j]);
        if(j)for(let x=0;x<176;x+=2){
          const n=noise(x,j)%3;r(x,start+y-n,1,n,cols[j]);
        }
      }
    }
    function glint(x,y,col=cream){
      r(x-2,y,5,1,col);r(x,y-2,1,5,col);r(x,y,1,1,white);
    }
    function night(){
      gradient(['#17172b','#211e3b','#2e2850','#423566','#53406e','#764571','#985678']);
      for(let k=0;k<108;k++){
        const x=noise(k,1)%176,y=noise(k,5)%101;
        if((k+t)%52===0)glint(x,y,gold);
        else r(x,y,1,1,k%3?'#ba9dd3':cream);
      }
      for(let i=0;i<29;i++){
        const x=(noise(i,88)%210+Math.floor(t/3))%210-18,y=71+noise(i,19)%34;
        e(x,y,8+i%11,1+i%3,'#ffdc9930');
      }
    }
    function smoke(x,y){
      for(let i=0;i<5;i++){
        const n=(i*5+t)%25;
        e(x+Math.round(Math.sin(n*.33)*2+n*.18),y-n,1+Math.floor(n/6),1+Math.floor(n/9),'#ffefc72b');
      }
    }
    function lamp(x,y){
      e(x,y,9,10,'#ffae3035');e(x,y,5,7,'#ffb22c40');box(x-3,y-4,7,10,gold,dirt);
      r(x-1,y-3+bob,3,7,white);r(x-2,y-6,5,2,ink);r(x-2,y+6,5,1,ink);
    }
    function actor(x,y,coat=teal,hair=ink,face=peach,scale=1,hat=false){
      d.save();d.translate(Math.round(x),Math.round(y));d.scale(scale,scale);
      e(0,0,5,1,'#211d3866');
      for(const px of [-3,1]){r(px,-4,3,4,ink);r(px,-1,3,1,cream);}
      box(-4,-10,9,8,coat);r(-3,-9,2,6,'#ffffff4a');r(0,-7,1,2,gold);
      for(const px of [-5,4]){r(px,-9,2,4,coat);r(px,-6,2,2,face);}
      e(0,-13,5,5,hair);r(-4,-14,9,5,face);r(-3,-9,7,1,face);r(-4,-15,4,2,hair);
      r(-3,-17,5,1,'#fff7cf55');
      for(const px of [-2,2])r(px,-13,1,(t+Math.round(x))%29===0?1:2,ink);
      r(0,-10,2,1,dirt);
      if(hat){box(-4,-21,9,6,wood);r(-7,-17,15,2,dirt);r(-3,-19,7,2,peach);}
      d.restore();
    }
    function cat(x,y){
      e(x,y,7,2,'#211d3877');e(x,y-3,7,4,oak);e(x-1,y-4,5,3,peach);
      r(x-7,y-8,8,6,peach);r(x-7,y-10,2,3,oak);r(x-1,y-10,2,3,oak);
      r(x-6,y-6,2,1,dirt);r(x-3,y-6,2,1,dirt);r(x-4,y-4,2,2,cream);
      line(x+5,y-2,x+9,y-5-bob,oak,2);
      for(let i=0;i<3;i++)r(x+i*2,y-7,1,3,oak);
    }
    function island(x,y,w,h,c=grass){
      for(let i=0;i<12;i++){
        const u=x-w+Math.round(i*2*w/12),n=5+noise(i,w)%9;
        f([[u,y],[u+Math.max(2,Math.round(w/5)),y],[u+Math.floor(w/7),y+n]],i%3?plum:ink);
      }
      e(x,y+4,w,h+1,plum);e(x,y+2,w,h,dirt);e(x,y,w,h,leaf);e(x,y-1,w-2,h-1,c);
      for(let i=0;i<w;i++){
        const u=noise(i,w)%(2*w-5)-w+3;
        r(x+u,y+(i%3)-2,2,1,i%3?'#ffe78a66':'#182c4930');
      }
    }
    function pane(x,y,w,h){
      box(x,y,w,h,gold,dirt);r(x+2,y+2,w-4,h-4,cream);
      r(x+Math.floor(w/2),y,1,h,wood);r(x,y+Math.floor(h/2),w,1,wood);
      r(x-2,y+h,4+w,2,dirt);
    }
    function house(x,y,order){
      const has=k=>order.includes(k);
      if(!order.length){
        for(let i=0;i<=36;i+=4){
          r(x-18+i,y,2,1,cream);r(x-18+i,y-16-Math.round((18-Math.abs(i-18))*.65),2,1,cream);
        }
        for(const dx of [-16,16])for(let i=0;i<15;i+=4)r(x+dx,y-i,1,2,cream);
        print('?',x-3,y-17+bob,gold,2);return;
      }
      if(has('sudo')){r(x+7,y-30,5,11,dirt);r(x+8,y-30,3,10,oak);r(x+6,y-31,7,2,dirt);smoke(x+9,y-32);}
      box(x-16,y-17,33,18,peach,dirt);
      for(let i=0;i<4;i++)r(x-15,y-14+i*4,31,1,oak);
      f([[x-21,y-15],[x-12,y-27],[x+12,y-27],[x+21,y-15]],ink);
      f([[x-19,y-16],[x-11,y-26],[x+11,y-26],[x+19,y-16]],red);
      for(let i=0;i<3;i++)r(x-11-i*3,y-25+3*i,23+i*6,1,rose);
      r(x-19,y-16,39,1,peach);
      box(x-4,y-10,9,11,wood,dirt);r(x-2,y-9,2,8,oak);r(x+2,y-5,1,1,gold);
      if(has('radical'))for(const j of [-13,7])pane(x+j,y-12,7,7);
      if(has('writing')){box(x-5,y-15,11,5,cream);r(x-3,y-13,7,1,wood);}
      if(has('math'))for(let j=0;j<3;j++)r(x-5-j,y+1+j*2,11+2*j,2,j%2?dirt:oak);
      if(has('we')){box(x+14,y-3,8,6,slate);r(x+13,y-3,10,2,ice);r(x+15,y-7,1,4,dirt);r(x+20,y-7,1,4,dirt);r(x+13,y-8,10,2,red);}
    }
    function boat(x,y,passengers=[]){
      y+=bob;
      e(x,y+3,10,2,mint);
      f([[x-12,y-3],[x+12,y-3],[x+7,y+4],[x-7,y+4]],ink);
      r(x-8,y-1,17,3,dirt);r(x-9,y-2,19,2,peach);
      r(x-1,y-17,2,14,wood);f([[x-2,y-17],[x-10,y-5],[x-2,y-5]],cream);f([[x+1,y-15],[x+9,y-5],[x+1,y-5]],rose);
      for(let i=0;i<2;i++)if(passengers[i]){r(x-7+i*10,y-5,4,4,i?mint:gold);r(x-7+i*10,y-7,4,2,ink);}
    }
    function scope(x,y){
      line(x,y-10,x-7,y,ink,2);line(x,y-10,x+6,y,ink,2);
      for(let i=0;i<4;i++)line(x-8,y-8+i,x+10,y-19+i,i===0?cream:i===1?peach:dirt,2);
      line(x+8,y-20,x+11,y-15,sky,2);glint(x+14,y-22+bob);
    }
    function atlas(){
      night();
      const [mx,my]=o.spots.home;
      for(const [key,[x,y]] of Object.entries(o.spots)){
        if(key==='home')continue;
        const lit=o.order.includes(key);
        for(let i=1;i<=12;i++){
          const u=mx+(x-mx)*i/13,v=my+(y-my)*i/13+Math.round(Math.sin(i/13*Math.PI)*6);
          r(u,v,lit?2:1,1,lit?gold:'#d9bfe4');
          if(lit&&i===t%13)glint(u,v);
        }
      }
      for(const [key,[x,y]] of Object.entries(o.spots)){
        const lit=o.order.includes(key);
        if(lit||o.chosen===key)e(x,y,24,19,'#ffe06324');
        if(key==='home'){
          island(x,y+4,28,8);house(x,y,o.order);
          if(o.order.length===5){actor(x-16,y+6,teal);lamp(x+9,y+1);}
          continue;
        }
        island(x,y,21,5,{math:teal,we:peach,radical:violet,writing:oak}[key]||grass);
        if(key==='math')boat(x,y-2);
        if(key==='sudo'){
          box(x-11,y-21,23,17,slate);box(x-9,y-19,19,12,pine);print('01',x-6,y-18,mint,2);
          r(x-13,y-4,27,3,plum);r(x-12,y-4,25,1,ice);
        }
        if(key==='radical')scope(x,y);
        if(key==='writing'){
          box(x-10,y-14,20,15,wood);r(x-9,y-13,17,12,peach);
          for(const i of [0,1,2]){const u=x+(i?-1:-6),v=y+(i===2?-7:-11);r(u,v,4,2,dirt);r(u+2,v,1,i?4:9,dirt);}
          line(x+3,y+1,x+13,y-15,cream,2);
        }
        if(key==='we'){
          for(let i=0;i<3;i++){
            const u=x-14+10*i,v=y-(i===1?22:14);
            box(u,v,11,y-v,oak,dirt);r(u,v,11,2,cream);r(u+3,y-6,4,6,dirt);
            if(i===1)r(u+3,v+5,4,4,ink);
          }
        }
        if(lit)glint(x-16,y-8+bob,gold);
      }
    }
    function voyage(){
      gradient(['#274766','#2c5971','#2a6c7a','#247b84','#2f8786','#2a797c']);
      for(let i=0;i<155;i++){
        const x=(noise(i,1)%186+t%186)%186-5,y=noise(i,2)%104;
        r(x,y,2+i%6,1,i%5?'#aedce633':'#fff3c266');
      }
      const X=x=>14+18*x,Y=y=>23+16*y;
      for(let x=0;x<=8;x++)for(let y=0;y<=4;y++)r(X(x)-1,Y(y)-1,2,2,ice);
      for(const [x,y] of o.rocks){
        e(X(x),Y(y)+1,7,2,mint);f([[X(x)-7,Y(y)+1],[X(x)-2,Y(y)-7],[X(x)+3,Y(y)-5],[X(x)+7,Y(y)+1]],ink);
        f([[X(x)-5,Y(y)],[X(x)-2,Y(y)-6],[X(x)+3,Y(y)]],slate);r(X(x)-3,Y(y)-6,4,1,ice);
      }
      for(let i=0;i<2;i++){
        const [u,v]=o.piers[i],x=X(u),y=Y(v);
        box(x-7,y-2,15,6,oak,dirt);for(let k=0;k<3;k++)r(x-4+k*4,y-2,1,6,wood);
        if(!o.aboard[i])actor(x,y,i?jade:red,i?ink:dirt);
      }
      for(let j=0;j<3;j++)box(152+j*8,52,9,8,oak,dirt);
      r(165,33,2,22,ink);f([[165,33],[151+sway,37],[165,42]],gold);
      const path=o.path;
      for(let i=1;i<path.length;i++){
        const [a,b]=path[i-1],[u,v]=path[i];line(X(a),Y(b),X(u),Y(v),gold);
      }
      const [x,y]=path.at(-1);
      for(const [dx,dy] of [[1,-1],[1,1],[2,0]]){
        if(x+dx>8||y+dy<0||y+dy>4||o.rocks.some(([u,v])=>u===x+dx&&v===y+dy))continue;
        e(X(x+dx),Y(y+dy),4,4,'#fdffdc66');glint(X(x+dx),Y(y+dy));
      }
      boat(X(x),Y(y),o.aboard);
      for(let j=0;j<3;j++){
        const u=8+j*15+sway;r(u,7,11,1,cream);line(u+7,4,u+10,7,cream);line(u+7,10,u+10,7,cream);
      }
    }
    function stairs(){
      night();
      const X=i=>16+i*36,Y=h=>51-h*7;
      for(let i=0;i<=4;i++){
        const x=X(i),yy=Y(o.want[i]);
        box(x-5,yy,10,104-yy,slate,ink);r(x-3,yy+1,2,102-yy,violet);
        for(let j=yy+6;j<99;j+=8)r(x-4,j,8,1,plum);
        r(x-7,yy,14,2,peach);r(x-6,yy+2,12,1,wood);glint(x,yy-3+bob,gold);
        if(i<4){
          const h=o.heights[i],k=o.heights[i+1],n=Math.abs(h-k);
          for(let j=0;j<n*3;j++){
            const px=x+j*(12/n),py=Y(h+(k-h)*j/(3*n));
            box(px-1,py,12/n+3,7,k>h?red:teal);
            r(px,py+1,12/n+1,2,k>h?rose:mint);
          }
        }
      }
      for(let i=0;i<5;i++){
        const x=X(i),y=Y(o.heights[i]);
        box(x-5,y,11,5,o.heights[i]===o.want[i]?gold:cream);
        if(i===0)actor(x,y,jade);
        if(i===4){
          if(o.bad<0)actor(x,y,rose);
          else{line(x,y,x,51,rose);r(x-5,y-1,11,2,red);print('?',x+5,y-10,cream);}
        }
      }
      for(let j=0;j<4;j++){box(26+j*36,85,17,13,plum);print(j+1,32+j*36,89,gold);}
    }
    function workbench(){
      gradient([plum,'#683b55','#854b4c','#a0614b']);
      for(let x=2;x<176;x+=12){r(x,0,1,80,'#251d3933');r(x+1,0,1,80,'#ffcf7d22');}
      r(0,73,176,31,dirt);r(0,73,176,2,oak);
      for(let i=0;i<38;i++)r(noise(i,3)%176,76+noise(i,4)%28,3+i%9,1,wood);
    }
    function hardware(){
      workbench();
      if(o.place==='pipe'){
        for(let i=0;i<2;i++){
          const x=i?141:35,lit=i?o.child:true;
          box(x-21,20,43,57,slate);r(x-19,22,39,3,ice);box(x-17,26,35,34,lit?pine:ink);
          print(i,x-7,30,lit?mint:slate,5);
          box(x-16,64,32,8,plum);r(x-14,66,5,4,lit?grass:red);r(x+4,66,9,2,lit?cream:slate);
          r(x-18,77,36,3,ink);
          if(i&&o.heard){print('!',x+15,8,gold,2);glint(x-2,12);}
        }
        if(o.connected){
          box(53,41,70,14,slate);r(54,43,68,2,ice);
          for(const u of [54,77,95,117])box(u,39,6,18,blue);
          if(o.sent){
            const x=o.heard?104:64+t%5;box(x,42,12,12,pine);print('B',x+5,45,cream);
          }
        }
        if(o.waited)for(let x=65;x<120;x+=18)glint(x,23+sway,gold);
        return;
      }
      box(23,5,130,78,slate);r(25,7,126,3,ice);box(30,12,116,56,pine);
      for(let y=14;y<66;y+=3)r(31,y,114,1,'#0000001f');
      box(20,83,136,13,plum);for(let x=25;x<150;x+=8)for(const j of [85,89])r(x,j,6,3,slate);
      for(let i=0;i<3;i++)r(35+i*8,73,5,3,i===1?gold:mint);
      r(112,73,25,2,dark);
      if(o.place==='boot'){
        print(String.fromCharCode(o.letter),37,19,o.attr===7?ice:grass,6);
        if(!bob)r(58,46,15,3,mint);
        for(let j=0;j<2;j++){
          const byte=j?o.letter:o.attr;
          for(let i=0;i<8;i++)r(37+j*53+6*i,56,4,5,byte&(128>>i)?gold:teal);
        }
      }else if(o.place==='disk'){
        for(let j=0;j<4;j++){
          const u=37+26*j,part=o.slots[j];
          box(u,26,23,28,ink,teal);
          if(part==null)continue;
          box(u+1,27,21,26,[red,teal,violet,oak,blue,leaf][part]);
          box(u+5,28,13,9,slate);r(u+8,30,3,5,ink);r(u+4,39,15,11,cream);
          print(part+1,u+10,42,dirt);r(u+5,47,13,1,wood);
        }
      }else{
        const lit=o.fixed?mint:o.crash?rose:gold;
        box(38,30,24,19,slate);print('56',43,34,cream,2);print('12',45,52,lit);
        for(let k=0;k<4;k++)box(91+11*k,31,12,17,o.fixed?teal:ink);
        print('56',93,52,lit);
        line(50,29,50,19,lit);line(50,19,97,19,lit);line(97,19,97,29,lit);
        line(93,25,97,29,lit);line(101,25,97,29,lit);
        if(o.crash){line(37,28,63,50,rose,2);line(63,28,37,50,rose,2);}
        if(o.fixed)for(let j=0;j<4;j++)r(94+j*11,35,6,8,j%2?gold:ice);
      }
    }
    function palm(x,y){
      line(x-2,y,x+1,y-17,dirt,3);line(x-2,y,x+1,y-17,oak);
      for(const [dx,dy] of [[-11,4],[12,4],[-8,-2],[9,-3],[0,-7]]){
        f([[x,y-15],[x+Math.round(dx*.5),y-19+dy],[x+dx,y-15+dy],[x+Math.round(dx*.5),y-15+dy]],pine);
        line(x,y-16,x+Math.round(dx*.5),y-18+dy,leaf);
      }
      e(x+2,y-14,2,2,wood);
    }
    function sheep(x,y){
      for(const dx of [-3,2])r(x+dx,y-3,1,4,ink);
      e(x,y-5,6,4,cream);e(x-2,y-7,3,2,white);r(x+2,y-8,5,5,plum);r(x+5,y-7,1,1,white);
    }
    function wadi(){
      const day=o.hand==='E';
      gradient(day?['#7879a1','#e4937a','#ffbf69','#ffd080']:['#565580','#915c80','#c77373','#ffa86d'],24);
      e(day?145:36,10,7,7,cream);
      for(let k=0;k<16;k++){
        const x=k*12,y=8+noise(k,4)%10;
        f([[x-15,26],[x,y],[x+24,26]],day?'#c07752':'#915464');
      }
      for(let i=0;i<12;i++){
        const x=i*15-3,h=noise(i,3)%11+5;
        box(x,24-h,17,h+2,day?oak:wood,dirt);r(x-1,24-h,19,2,peach);
        r(x+4,28-h,3,4,plum);r(x+9,28-h,3,4,dirt);
        if(i%4===2)r(x+2,19-h,13,6,dirt);
      }
      r(0,23,176,81,day?'#eba25c':'#d88058');
      for(let j=0;j<160;j++)r(noise(j,1)%176,24+noise(j,2)%80,j%4+1,1,j%2?'#ffdd9366':'#98544445');
      for(let i=0;i<9;i++)for(let j=0;j<5;j++)r(11+19*i,34+14*j,3,1,'#fff1bc90');
      for(const x of [0,44,126,175])palm(x,24+noise(x,0)%10);
      const bridge=day?48:76;
      r(79,23,18,82,dirt);r(80,23,16,82,teal);r(80,23,2,82,mint);
      for(let k=0;k<19;k++)r(82+noise(k,3)%11,23+(noise(k,4)%86+t%86)%86,3,1,k%3?jade:mint);
      for(let i=0;i<6;i++)box(73+i*5,bridge-5,6,10,oak,dirt);
      for(const x of [73,100])r(x,bridge-9,3,15,dirt);
      r(74,bridge-8,27,1,wood);
      for(const [i,[u,v,type,quantity]] of o.sites.entries()){
        const x=12+u*19,y=34+v*14;
        e(x,y+1,9,2,'#61374b44');
        if(type==='flock'){
          sheep(x-3,y);box(x+2,y-12,8,9,o.group.includes(i)?teal:plum);
          print(quantity,x+4,y-10,white);if(o.group.includes(i))glint(x-7,y-11,gold);
        }else if(type==='spring'){
          const fresh=o.opened.includes(i);
          box(x-7,y-7,15,8,wood,dirt);e(x,y-7,8,4,cream);e(x,y-7,6,3,fresh?teal:dirt);
          if(fresh){r(x-3+bob,y-8,5,1,mint);glint(x+4,y-13);}
          else print(i+1,x-1,y-9,cream);
        }else if(type==='king')actor(x,y,red,dirt,peach,1,true);
        else if(type==='tree'){if(o.oath)palm(x,y);else{r(x-3,y-2,7,2,dirt);r(x,y-5,1,4,leaf);}}
        else if(type==='scribe'){actor(x,y,teal);r(x-5,y-8,9,5,cream);r(x-4,y-6,7,1,wood);}
        else if(type==='tent'){
          f([[x-13,y],[x,y-15],[x+12,y]],dirt);
          for(let j=-8;j<=8;j+=4)f([[x+j,y],[x,y-15],[x+j+2,y]],cream);
          f([[x-4,y],[x,y-9],[x+5,y]],plum);
        }else if(type==='kitchen'){
          e(x,y-1,8,2,dirt);e(x,y-6,7,5,plum);e(x,y-9,6,2,peach);smoke(x,y-11);
          r(x-4,y,8,1,gold);
        }
      }
      const trail=o.trail;
      let [u,v]=o.loc;
      if(trail?.length>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        o.from??=performance.now();
        const i=Math.min(trail.length-1,Math.floor((performance.now()-o.from)/85));
        [u,v]=trail[i];
      }
      const x=12+19*u,y=34+14*v;
      actor(x-6,y+6,blue,ink,cream);glint(x-6,y-16+bob,white);
      box(1,1,11,10,plum);print(o.hand,5,3,cream);
    }
    function scraps(){
      workbench();
      for(const [i,x] of [8,106].entries()){
        box(x,16,62,71,cream,wood);
        for(const y of [10,83]){box(x-4,y,70,10,peach,dirt);r(x-2,y+2,66,2,gold);}
        for(let y=25;y<80;y+=4)for(let u=5;u<55;u+=5)r(x+u,y,2+noise(u,y)%3,1,'#aa5d4066');
        print(i?'J':'E',x+27,23,i?teal:red,2);
      }
      for(let i=0;i<4;i++){
        const x=[74,23,122][o.slips[i]],y=(o.slips[i]?35:20)+i*11;
        box(x,y,29,10,i%2?peach:gold,dirt);print(i+1,x+3,y+2,plum);r(x+9,y+3,16,1,dirt);r(x+9,y+5,8,1,dirt);
      }
      if(o.third){box(46,69,85,22,ice,teal);for(let j=0;j<3;j++)r(51,74+j*4,67-j*5,1,pine);glint(121,80+bob,gold);}
    }
    function tea(x,y){
      e(x,y,8,2,plum);e(x+5,y-5,4,3,ice);e(x+5,y-5,2,2,dirt);
      r(x-5,y-8,10,7,cream);r(x-4,y-2,8,2,ice);r(x-3,y-7,6,1,dirt);
      for(let i=0;i<6;i++)r(x+Math.sin(i+t*.4)*2,y-10-i*2,2,2,'#ffffef60');
    }
    function east(){
      if(o.dawn)gradient([slate,mauve,rose,peach,gold]);
      else night();
      if(o.dawn)e(119,54,14,14,cream);
      for(let i=0;i<14;i++){
        const x=i*15,y=52+noise(i,0)%18;
        f([[x-22,89],[x,y],[x+20,89]],i%2?plum:ink);
      }
      if(o.place==='lens'){
        const x=18+o.roof*20;
        box(x-4,34,9,25,dirt,ink);r(x-5,33,11,3,ink);smoke(x,32);
        f([[x-44,75],[x+8,46],[x+59,75]],ink);
        f([[x-37,74],[x+8,49],[x+50,74]],red);
        for(let j=0;j<4;j++)r(x-6-j*7,56+j*5,26+j*14,2,dirt);
        if(o.reveal){line(x+1,37,x+20,33,cream);lamp(x+20,42);cat(x-13,63);}
        r(0,76,176,28,pine);
        for(let i=0;i<8;i++){
          const u=18+20*i;
          for(let j=9;j<76;j+=4)r(u,j,1,1,'#b7e1ff77');
          r(u,76,1,7,cream);print(i+1,u-3,86,ice,2);
        }
        const b=18+o.blue*20,v=18+o.red*20;
        e(b,19,7,7,'#6cf6ff55');e(b,19,3,3,sky);glint(b,19,ice);
        e(v,42,7,7,'#ff6a3d66');e(v,42,3,3,red);glint(v,42,rose);
        if(o.aim!=null){
          const u=18+o.aim*20;
          for(let j=0;j<72;j++)r(u+10*Math.cos(j*Math.PI/36),42+10*Math.sin(j*Math.PI/36),2,2,gold);
        }
        return;
      }
      for(let i=0;i<3;i++){
        const x=13+i*51;
        if(o.place==='train'){
          box(x,9,49,64,'#0f193522',dirt);r(x+1,10,47,2,peach);
          r(x+3,11,2,58,'#ffffff44');r(x+5,45,40,1,wood);
          r(x+16,55,6,14,dirt);glint(x+28,57,rose);
        }
      }
      if(o.place==='train'){
        const j=t%30,u=21+j*4;glint(u,27,sky);e(u,27,6,6,'#5cedff44');
        r(0,0,176,10,wood);r(0,70,176,34,dirt);r(0,70,176,4,oak);
        for(let i=0;i<2;i++){const x=i?138:2;box(x,60,37,40,plum);r(x+3,63,31,3,red);r(x+4,77,31,5,mauve);}
        actor(87,96,teal,ink,peach,2,true);r(94,73,10,6,cream);
        return;
      }
      for(const x of [0,43,128,166]){r(x,0,10,78,dirt);r(x+1,0,2,74,oak);}
      r(0,0,176,7,dirt);r(0,69,176,35,wood);r(0,69,176,4,oak);
      r(0,74,176,1,peach);
      if(!o.dawn){glint(95,22,sky);e(95,22,8,8,'#5cedff44');r(115,49,6,19,dirt);glint(126,53,rose);}
      actor(57,77,jade,ink,peach,2);
      box(16,83,144,21,dirt,ink);r(18,84,140,3,oak);
      for(let j=0;j<11;j++){r(61+j*5,87,1,j%5?3:5,peach);}
      tea(43,86);tea(131,86);
      if(o.dawn)cat(105,83);
      else if(o.frame==='star')glint(91,29,gold);
    }
    function writing(){
      workbench();
      if(o.place==='rebus'){
        for(let i=0;i<6;i++){
          const x=34+i%3*54,y=28+Math.floor(i/3)*48,set=o.tiles.indexOf(i);
          box(x-22,y-20,45,41,set>=0?gold:peach,set>=0?mint:dirt);
          r(x-20,y-18,40,2,cream);r(x-21,y+18,43,2,oak);
          if(i===0){
            for(let j of [-1,1])e(x+3*j,y-5-bob,5,7,ice);
            e(x,y+2,10,6,ink);for(const dx of [-5,0])r(x+dx,y-3,3,11,gold);r(x+5,y,2,2,cream);
          }else if(i===1){box(x-8,y-11,17,24,wood);r(x-5,y-9,2,18,oak);r(x+4,y,2,3,gold);}
          else if(i===2){for(const j of [-1,1])for(const k of [-1,1])e(x+j*6,y+k*6,4,4,dirt);}
          else if(i===3){for(const j of [-1,1])line(x-6,y+j*6,x+6,y-j*6,dirt,2);r(x-1,y-10,3,21,dirt);r(x-10,y-1,21,3,dirt);}
          else if(i===4){e(x,y,14,8,dirt);e(x,y,12,6,cream);e(x,y,6,6,jade);e(x,y,4,4,ink);r(x+1,y-3,2,2,white);}
          else for(let j=0;j<3;j++)for(let k=-14;k<14;k++)r(x+k,y-6+6*j+Math.sin(k*.5+t*.2)*2,1,3,teal);
          if(set>=0){box(x+10,y-17,10,10,pine);print(set+1,x+14,y-15,white);}
        }
      }else if(o.place==='seals'){
        box(7,6,162,92,cream,dirt);
        r(10,10,156,1,wood);r(10,92,156,1,wood);
        const glyphs=[
          ['0001000','0001010','1101101','0101100','1001010','0001001','0011000'],
          ['1111111','1000001','1011101','1010101','1011101','1000001','1111111'],
          ['0001000','1111111','1000001','0010110','0001100','0110110','1000001','0111110','0100010','0111110'],
          ['0010100','0100010','1000001','0111110','0010010','0100010','1000110']
        ];
        for(let i=0;i<4;i++){
          const x=16+i*37;
          box(x,29,33,44,cream,o.signs[i]==null?peach:red);
          if(o.signs[i]!=null){
            const shape=glyphs[o.signs[i]];
            shape.forEach((row,j)=>Array.from(row).forEach((p,k)=>{
              if(p==='1')r(x+6+k*3,50-1.5*shape.length+j*3,3,3,red);
            }));
          }
          print(i+1,x+14,79,wood);
        }
      }else{
        box(25,4,126,96,oak,dirt);r(28,6,120,91,peach);
        for(let i=0;i<50;i++)r(30+noise(i,8)%100,8+noise(i,11)%88,i%18+2,1,'#b56c3e44');
        const X=x=>28+x*24,Y=y=>2+y*20;
        for(const [i,[x,y]] of o.outline.entries()){
          if(i){const [u,v]=o.outline[i-1];line(X(x),Y(y),X(u),Y(v),cream,3);}
          e(X(x)+1,Y(y)+1,3,3,cream);
        }
        for(const [i,[x,y]] of o.points.entries())if(i){
          const [u,v]=o.points[i-1];line(X(x),Y(y),X(u),Y(v),dirt,3);
        }
        const [x,y]=o.points.at(-1);
        d.save();d.translate(X(x)+1,Y(y)+1);d.rotate(o.heading*Math.PI/2);
        f([[0,-10],[-7,7],[0,4],[8,7]],ink);f([[0,-7],[-5,5],[0,2],[5,5]],o.wrong?rose:mint);
        d.restore();
      }
    }
    function gathering(){
      night();
      if(o.place==='promise'){
        island(87,79,70,13);box(38,66,99,19,red,dirt);
        for(let x=39;x<137;x+=6){r(x,80,3,6,gold);r(x,69,3,2,cream);}
        actor(59,75,red,dirt,peach,2);actor(114,75,teal,ink,peach,2);
        e(86,72,9,2,'#211d3844');e(86,49,18,18,'#ffdc7933');e(86,49+bob,11,11,gold);
        for(const x of [81,89])r(x,46+bob,2,5,ink);
        r(84,54+bob,5,1,dirt);glint(88,32+sway,gold);glint(68,42-bob);glint(103,55+bob);
        if(o.company){actor(39,74,plum,ink,oak,1,true);tea(128,76);}
      }else if(o.place==='visit'){
        island(91,82,78,11);d.save();d.scale(2,2);house(44,38,o.order);d.restore();
        actor(49,82,teal,ink,oak,2,true);lamp(61,75);cat(109,86);
        for(const x of [65,71])r(x,82,5,3,plum);
      }else{
        const move=o.frame==='star'?sway:0;
        if(o.frame==='house')glint(91+sway,13,sky);else glint(91,13,sky);
        for(const x of [0,122]){r(x+move,0,55,75,dirt);for(let j=0;j<5;j++)r(x+move+5+j*11,0,2,72,wood);}
        for(const x of [49,83,119]){r(x+move,0,8,48,wood);r(x+1+move,0,2,48,oak);}
        r(49+move,25,77,3,oak);r(48+move,45,80,5,oak);
        r(0,68,176,36,wood);
        for(let j=0;j<5;j++)r(0,69+j*8,176,2,dirt);
        for(const x of [20,154])lamp(x,25);
        actor(43,75,red,dirt,peach,2);actor(132,74,teal,ink,peach,2);
        actor(75,66,violet,ink,oak,2,true);
        e(101,43+bob,10,10,gold);r(97,40+bob,2,4,dirt);r(104,40+bob,2,4,dirt);r(100,47+bob,4,1,dirt);
        for(const x of [37,127])box(x,70,8,20,dirt);
        box(26,64,124,13,dirt);r(27,65,122,5,oak);r(27,65,122,1,peach);
        tea(49,67);tea(126,67);
        if(o.recipe){e(91,64,12,6,wood);e(91,61,13,4,cream);e(91,61,10,3,oak);smoke(91,59);}
        else{box(72,61,32,8,cream,dirt);r(87,62,1,6,oak);}
        cat(113,94);
        if(o.photo){box(64,74,28,21,wood,dirt);box(67,76,22,10,dirt);r(71,79,14,2,cream);glint(84,79,ice);}
      }
    }
    switch(o.place){
      case 'bottle':return FarmBottleArt.draw({r,e,f,d,box,line,print,gradient,star:glint,actor,cat,tea,lamp,smoke},o,t);
      case 'pane':return FarmWindowArt.draw({r,e,f,d,box,line,print,gradient,star:glint,actor,cat,tea,lamp,smoke},o,t);
      case 'voyage':return FarmVoyageArt.draw({r,e,f,d,box,line,print,gradient,star:glint,actor,cat,tea,lamp,smoke},o,t);
      case 'atlas':return atlas();
      case 'ferry':return voyage();
      case 'stairs':return stairs();
      case 'boot':case 'disk':case 'fault':case 'pipe':return hardware();
      case 'wadi':return wadi();
      case 'scraps':return scraps();
      case 'kettle':case 'lens':case 'train':return east();
      case 'rebus':case 'seals':case 'turtle':return writing();
      case 'promise':case 'inside':case 'visit':return gathering();
    }
  }
  return {draw};
})();
