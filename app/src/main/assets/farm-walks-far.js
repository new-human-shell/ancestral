/* Small walks on the way into town. Bake the view into the map and leave
   only wind, water and the things that move to the animation loop. */
'use strict';
window.FarmWalksFar=(()=>{
  const ink='#34263c',shadow='#36213d55',wine='#783446',gold='#ffbc45',lit='#fff0b2',
    paper='#fff4d8',pine='#175252',teal='#277679',brick='#b74d39',red='#df4631',
    oak='#804032',navy='#34385f',slate='#486184',rose='#ed6381';
  const seed=(x,y,n)=>FarmArt.noise(x,y,n);
  const dusk=t=>!t.night&&(t.minutes<450||t.minutes>=1020);
  function sky(a,t,sunX,colors){
    const {r,e,fade}=a;
    fade(0,89,t.night?['#191c47','#263261','#3c4b88','#625e98','#a37ca5']:
      dusk(t)?['#7374b4','#d18db2','#fb9f87','#ffca8c','#ffebac']:colors);
    if(t.night){
      for(let i=0;i<63;i++){
        const x=seed(i,8)%280,y=seed(i,98)%55;
        r(x,y,1,1,i%2?lit:'#aab6e1');
        if(i%12===0){r(x-1,y,3,1,'#ffaabb9c');r(x,y-1,1,3,'#ffddaa95');}
      }
      e(sunX,23,9,9,paper);e(sunX+4,20,8,8,'#263261');
    }else{
      e(sunX,24,15,15,'#fff5c533');e(sunX,24,12,12,'#fff5c54f');e(sunX,24,10,10,lit);
      for(let i=0;i<6;i++){
        const x=seed(i,sunX)%61+47*i,y=9+seed(i,1)%30;
        for(let j=0;j<4;j++)e(x+6*j,y-j%3,4+j*3,2+j%3,dusk(t)?'#ffe2acaf':'#fffce1ad');
        r(x-8,y+4,30,1,'#fff0ce9b');r(x+5,y+6,13,1,'#fff0ce9b');
      }
    }
  }
  function shade(a,t,from=0){
    if(!t.night&&!dusk(t))return;
    const base=t.night?'#1d1a52':'#ce5354',alpha=t.night?94:33;
    for(let i=0;i<from;i++)a.r(0,i,280,1,base+Math.round(i*alpha/from).toString(16).padStart(2,'0'));
    a.r(0,from,280,247-from,base+alpha.toString(16));
  }
  function glow(a,x,y,s){
    for(const n of [s,Math.ceil(s*.68),Math.ceil(s*.46)])a.e(x,y,n,n,'#ffb13d26');
    a.e(x,y,2,2,lit);
  }
  const green=['#194755','#237353','#53a752','#a4ce59'];
  const amber=['#74313b','#b44528','#ef802d','#ffca41'];
  const pink=['#772e56','#be4064','#fc8294','#ffcfb2'];
  const snow=['#304363','#39747f','#8ec7cf','#ecfaff'];
  function bush(a,x,y,s,colors=green){
    const {e,r}=a;
    e(x,y,s,Math.ceil(.65*s),colors[0]);
    e(x-1,y-3,s-1,Math.ceil(.56*s),colors[1]);
    for(let i=0;i<s;i++)r(x+seed(x,i)%(s+1)-Math.floor(s/2),y-seed(y,i)%Math.ceil(s/2),3,1,colors[2]);
    for(let j=0;j<7;j++){
      const u=x+(seed(j,x)%s*2)-s,b=y-Math.floor(s*.13)-seed(j,y)%Math.ceil(s*.46);
      const z=2+seed(j,3)%Math.ceil(s*.35);
      e(u,b,z,z,colors[1]);e(u-1,b-1,z-1,z-1,colors[2]);
      for(let i=0;i<z;i++){
        const l=u+seed(j,i)%(z+1)-Math.ceil(z*.6);
        r(l,b-seed(i,3)%z,2,1,colors[3]);r(l+1,b+seed(i,2)%z,2,1,colors[1]);
      }
    }
  }
  function tree(a,x,y,s,colors){
    if(y>=112&&y<=125&&window.FarmMaterials?.prop('tree',x,y,{w:s*2,h:s*3})===false)return;
    const {r,line,e}=a;
    e(x,y,s,3,shadow);
    r(x-3,y-2*s,7,2*s,ink);r(x-2,y-2*s,5,2*s,oak);r(x-2,y-s,1,s-2,'#cb8241');
    for(const d of [-1,1]){
      line(x,y-s*.5,x+d*s,y-s*1.7,ink,3);
      line(x,y-s*.5,x+d*s,y-s*1.7,oak,2);
      bush(a,x+d*s*.66,y-1.6*s,Math.ceil(s*.65),colors);
    }
    bush(a,x,y-2*s,s,colors);
  }
  function beds(a,x,y,count,cols){
    const {r,e}=a;
    for(let j=0;j<count;j++){
      const u=x+j*3,b=y-seed(u,x)%7;
      r(u,b,1,10,pine);r(u-2,b+3,2,2,'#438942');r(u+1,b+4,2,1,'#94bd4a');
      const c=cols[seed(x,j)%cols.length];
      e(u,b,2,2,c);r(u-2,b-2,2,1,paper);r(u,b,1,1,gold);
    }
  }
  function stones(a,y,b,palette,w=15,h=7){
    const {r}=a,[grout,mid,lo,hi]=palette;
    r(0,y,280,b-y,grout);
    for(let j=y;j<b;j+=h)for(let i=-(j%2)*Math.ceil(w*.5);i<280;i+=w){
      const k=seed(i,j);
      r(i+1,j+1,w-1,h-1,k%4?mid:lo);r(i+2,j+1,w-4,1,hi);
      if(k%3)r(i+2+k%(w-5),j+3,2,1,'#88543638');
    }
  }
  function lake(a,y,h,colors){
    const {r}=a;
    r(0,y,280,h,colors[0]);
    for(let i=0;i<h*6;i++)r(seed(i,y)%280,y+seed(i,23)%h,1+seed(i,55)%10,1,colors[1+i%2]);
  }
  function shimmer(p,t,c,x,y,w,h){
    for(let i=0;i<20;i++){
      const u=x+seed(i,y)%w,b=y+seed(i,69)%h,z=Math.sin(i*3.4+c*2.1);
      if(z>0)p.rect(u+z*2,b,Math.ceil(z*6),1,t.night?gold:paper);
    }
  }

  // The White Dagoba above the willows at Beihai. The roof of the boat
  // bobs in the same little patch of water as its inverted reflection.
  function beijing(a,t){
    const {r,f,e,line,box}=a;
    sky(a,t,181,['#66add7','#86cce1','#b2e2dc','#ffebbf']);
    for(let j=0;j<2;j++)for(let x=0;x<300;x+=10)
      e(x,65,25,12+seed(x,j)%18,t.night?['#414479','#41395a'][j]:['#77a7b3','#517f85'][j]);
    const x=111;
    // Carved tiered foot, bell and gilt spire.
    box(x-13,43,27,14,'#dec3a1',wine,paper);
    for(let i=0;i<3;i++)r(x-11-i*2,47+i*3,23+i*4,2,paper);
    e(x,36,12,11,slate);e(x,35,11,11,'#b9c2cc');e(x-2,34,9,10,paper);
    box(x-3,35,7,9,red,oak,gold);r(x-1,37,3,5,gold);
    f([[x-7,29],[x-3,13],[x+4,13],[x+7,29]],paper);
    for(let i=0;i<5;i++)r(x-i-3,14+i*3,7+2*i,1,'#b49282');
    r(x-6,12,13,2,oak);r(x-5,11,11,1,gold);r(x,4,1,7,wine);e(x,7,2,2,gold);
    for(let u=0;u<290;u+=9){
      const y=56+Math.min(15,Math.round(Math.abs(u-x)/3));
      e(u,y,11,7,pine);e(u,y-3,7,5,'#3e8a5f');
      for(let j=0;j<5;j++)r(u+j,y-seed(u,j)%7,2,1,'#8cc35a');
    }
    for(const u of [52,77,146,172,212]){
      box(u-10,63,20,9,red,oak);r(u-7,64,14,4,wine);
      for(let j=-7;j<8;j+=4)r(u+j,64,1,6,gold);
      f([[u-15,63],[u-12,61],[u-6,57],[u+6,57],[u+13,61],[u+15,63]],brick);
      r(u-12,61,24,1,gold);r(u-15,60,2,3,oak);r(u+13,60,2,3,oak);
    }
    lake(a,72,42,t.night?['#263d68','#535985','#36617e']:['#278e9d','#5ab2b6','#267b92']);
    for(let i=0;i<20;i++)r(x-12+seed(i,2)%14,73+i,3+seed(i,1)%10,1,'#f8edd253');
    for(let j=0;j<3;j++)for(let u=0;u<44;u++){
      const v=81-Math.round(Math.sin(u*Math.PI/43)*8);
      r(145+j*43+u,v-6,1,7,'#ad8877');r(145+j*43+u,v-6,1,4,paper);
      if(u%7===0)r(145+j*43+u,v-9,2,5,paper);
    }
    // Overhanging weeping willows frame the view.
    for(const u of [4,276]){
      tree(a,u,114,40,green);
      for(let i=-58;i<=58;i+=3){
        const y=30+seed(i,u)%16,b=30+seed(i,u)%38-Math.ceil(Math.abs(i)*.35);
        r(u+i,y,1,b,pine);
        for(let j=2;j<b;j+=4)r(u+i-1,y+j,2,3,j%3?'#89c955':'#489946');
      }
    }
    stones(a,115,204,['#b68a72','#deb58b','#edc696','#f6d6a1'],19);
    for(const u of [0,280]){
      for(let i=0;i<38;i++){
        const x=u+(u?-1:1)*(seed(i,u)%42),y=117+seed(u,i)%69;
        e(x,y,3+i%5,2,'#4b484516');r(x,y,3,1,i%4?'#acc158':'#cb6e36');
      }
    }
    // White balustrade, red posts and silk lamps.
    box(0,109,280,7,'#d39d79',oak,paper);
    for(let u=0;u<280;u+=11)box(u-2,96,5,14,'#d5ae8c',oak,paper);
    box(0,96,280,4,'#d8ad8a',oak,paper);
    for(const u of [43,137,237]){
      box(u-4,93,9,25,'#d9ad86',oak,paper);
      e(u,91,5,4,oak);e(u-1,90,4,4,paper);r(u-3,111,6,2,paper);
    }
    for(const u of [43,237]){
      box(u-3,45,7,60,red,wine,gold);box(u-13,45,27,5,teal,ink,gold);
      r(u-16,43,33,2,ink);r(u-16,42,33,1,gold);
      for(const v of [u-11,u+11]){
        r(v,48,1,36,wine);e(v,64,8,11,wine);e(v,64,7,10,red);
        e(v,64,5,10,'#ff6a30');r(v-2,55,2,18,'#ff9940');
        r(v-4,53,9,2,gold);r(v-4,73,9,2,gold);r(v-1,76,3,7,red);
      }
    }
    // Second pond right up against the footpath.
    box(-1,188,282,9,'#b68270',wine,paper);
    lake(a,197,50,t.night?['#223e57','#195262','#3e6077']:['#308a95','#50b9b9','#207083']);
    for(let i=0;i<33;i++){
      const u=seed(i,9)%280,v=204+seed(i,7)%49;
      e(u,v,10,4,pine);e(u-1,v-2,8,3,'#82b44e');r(u-6,v-3,7,1,'#cbdb67');
      if(i%4)continue;
      r(u,v-12,2,12,pine);
      for(const j of [-4,4,0]){
        e(u+j,v-11,3,4,rose);e(u+j,v-13,2,4,'#ffb9ac');r(u+j,v-16,1,3,paper);
      }
    }
    shade(a,t,23);
    if(t.night)for(const u of [32,54,226,248])glow(a,u,64,18);
    return {name:'Beihai · Lotus walk',look:{x:137,y:126,label:'Watch the little boat',
      line:'The boat climbs over its own wake. On the far bank, a man in a blue cap is taking a picture of you.',
      night:'The lights are on in the cabin. Someone is still out on the lake.'},
      animate(p,c){
        const u=Math.round(95+24*Math.sin(c*.19)),v=88+Math.round(Math.sin(c*2));
        shimmer(p,t,c,56,74,90,21);shimmer(p,t,c,6,200,268,42);
        const b=p.rect;
        b(u-13,v+2,25,1,gold);b(u-10,v+4,16,1,'#ffefd865');
        b(u-11,v-4,22,5,oak);b(u-14,v-4,27,2,red);b(u-8,v-10,16,6,t.night?gold:lit);
        for(let i=-8;i<=8;i+=4)b(u+i,v-10,1,6,wine);
        b(u-10,v-11,21,2,pine);b(u-7,v-13,15,2,teal);b(u-5,v-14,11,1,gold);
      }};
  }

  function hyderabad(a,t){
    const {r,e,line,f,box}=a;
    sky(a,t,119,['#ee937b','#ffbd75','#ffdf90','#fff0c1']);
    for(let i=0;i<20;i++){
      const x=15*i,y=46-seed(i,5)%19;
      r(x,y,16,25,'#b96b73');r(x+2,y-5,10,5,'#cd7863');
      for(let j=0;j<3;j++)r(x+1+j*5,y+3,2,6,'#eb9775');
    }
    // A scalloped skyline beyond the bazaar roofs.
    for(const [x,y,s] of [[193,37,25],[149,31,13],[239,30,13],[166,23,6],[221,23,6]]){
      const pale='#ffd094';
      box(x-s,y,2*s+1,45,'#da8c63',wine,pale);
      e(x,y,s,s,wine);e(x,y-1,s-1,s-1,pale);e(x+2,y-1,Math.ceil(s*.66),s-1,'#eca56c');
      r(x,y-s-9,1,10,wine);e(x,y-s-3,2,2,gold);
      r(x-s-2,y,2*s+5,4,wine);r(x-s-1,y+1,2*s+3,1,paper);
      for(let i=x-s+2;i<x+s-1;i+=6){
        r(i,y+8,3,8,wine);e(i+1,y+8,1,3,wine);r(i-1,y+4,1,10,paper);
      }
    }
    stones(a,110,198,['#bd7153','#e69d65','#f2b26b','#f6c785'],14,7);
    const colors=['#04a295','#d92954','#ffa520','#f3724c','#6553a3'];
    function lengths(x,y,w,c){
      box(x,y,w,27,c,ink,gold);
      r(x+2,y+4,1,21,'#fff4a272');r(x+w-4,y+1,3,25,'#55274977');
      for(let j=2;j<w-1;j+=4)for(let k=6;k<=16;k+=6){
        r(x+j,y+k,1,3,lit);r(x+j-1,y+k+1,3,1,gold);
      }
      r(x+1,y+21,w-2,1,gold);r(x+1,y+23,w-2,2,gold);
      for(let i=1;i<w;i+=3)r(x+i,y+26,1,3,gold);
    }
    function shop(x,y,w,c,cloth){
      box(x,y,w,112-y,wine,ink,paper);
      box(x+3,y+5,w-6,107-y,ink,oak,gold);
      for(const u of [x,x+w-5]){
        box(u,y,6,113-y,c,ink,gold);
        for(let j=y+5;j<111;j+=6)r(u+1,j,4,2,gold);
      }
      for(let i=0;i<3;i++){
        const v=y-22+i*8;
        box(x+i*3,v,w-i*5,9,c,wine,lit);
        for(let j=x+7;j<x+w-i*3-2;j+=7)r(j,v+3,3,3,i===0?lit:wine);
      }
      for(let i=x+6;i<x+w-13;i+=10){
        if(cloth)lengths(i,y+16,11,colors[Math.floor(i/10)%5]);
        else for(let j=y+14;j<100;j+=12){
          r(i,j,10,10,oak);r(i,j+9,10,1,gold);
          for(let k=0;k<4;k++){
            e(i+4,j+k*2,4,2,colors[seed(j+i,k)%5]);r(i+2,j+k*2-1,4,1,gold);
          }
        }
      }
      box(x+1,99,w-2,15,c,ink,gold);
      for(let i=x+5;i<x+w-8;i+=8){e(i,106,3,3,wine);e(i,106,2,2,gold);}
      for(let i=x;i<x+w;i+=8){
        const col=(i-x)%16?c:lit;
        r(i,y,8,10,col);r(i,y+3,8,2,'#fff0ce4f');e(i+4,y+10,4,4,col);
      }
      r(x-2,y-1,w+6,2,ink);
    }
    shop(67,61,70,'#a82e56',true);
    shop(194,60,90,'#e8532d',false);
    shop(-7,46,80,'#078778',true);
    r(5,32,53,14,wine);FarmAsiaArt.sign(a,31,39,'పట్టు',48,11,lit);

    // Flower strings hang in loops from the canopies.
    for(let i=0;i<4;i++)for(let j=0;j<70;j+=3){
      const u=i*70+j,v=22+(j*(70-j))*.012+i*5;
      e(u,v,2,2,brick);e(u,v-1,2,2,j%5?gold:paper);
      if(j%12===0){r(u,v+2,2,4,pine);e(u+1,v+7,2,2,red);}
    }
    box(208,41,60,16,pine,ink,gold);a.text(238,47,'BANGLES',paper);
    for(const u of [12,66,210,268]){
      box(u-9,106,19,10,oak,ink,gold);
      for(let i=0;i<22;i++)e(u-7+seed(u,i)%15,100+seed(i,5)%8,2,2,i%2?gold:'#fc8227');
    }
    for(let i=0;i<93;i++){
      const u=seed(i,32)%280,v=(i%2?116:181)+seed(i,12)%13;
      r(u,v,2,2,[gold,red,rose,lit][i%4]);r(u+1,v+2,2,1,shadow);
    }
    // Blue tea handcart. A striped jar and six tiny glasses on the tray.
    const x=159;
    e(x,118,27,4,shadow);
    for(const u of [x-14,x+14]){
      e(u,113,7,7,ink);e(u,113,5,5,lit);e(u,113,3,3,oak);
      r(u-1,70,2,34,oak);
    }
    box(x-21,94,43,17,'#3f8ead',ink,lit);
    box(x-25,94,50,4,'#cc6734',ink,gold);
    box(x-18,78,13,16,'#8c9498',ink,paper);r(x-16,80,2,12,paper);
    r(x-19,76,15,3,ink);r(x-14,74,5,2,ink);
    r(x-5,87,5,2,ink);r(x-1,87,2,4,ink);
    for(let i=0;i<4;i++){r(x+4+i*4,89,3,5,paper);r(x+4+i*4,90,2,3,oak);}
    a.text(x,101,'CHAI',lit);
    for(let i=-4;i<4;i++){
      const u=x+i*6;
      r(u,59,6,10,i%2?paper:red);e(u+3,69,3,3,i%2?paper:red);
    }
    box(x-25,56,51,4,teal,ink,gold);
    // Trays of spices, limes, petals and silk along the near edge.
    r(0,190,280,57,oak);a.plank(0,190,280,62,['#733344','#b45732','#ed9551']);
    for(let i=0;i<8;i++){
      const u=i*37+9,v=208+seed(i,44)%11;
      e(u,v+7,19,11,ink);e(u,v+5,18,11,'#cc7748');e(u,v,19,12,gold);e(u,v,17,10,oak);
      const col=['#6ab449','#cf2e4c','#e96927','#f5ac26'][i%4];
      e(u,v-3,16,11,col);
      for(let j=0;j<43;j++){
        const b=u+seed(i,j)%23-12,h=v-seed(j,8)%13;
        e(b,h,2,2,col);r(b-1,h-1,2,1,'#ffefa180');
      }
    }
    for(let u=0;u<280;u+=16)lengths(u,231,16,colors[u%5]);
    shade(a,t,28);
    if(t.night)for(let u=7;u<280;u+=24)glow(a,u,u<70?57:71,13);
    return {name:'Laad Bazaar',look:{x:159,y:128,label:'At the chai cart',
      line:'The man at the cart pours the tea from a foot above the glass. “ఇంకొంచెం? A little more?”',
      night:'“One more before we go?” He slides a saucer across the counter. Two Osmania biscuits, still warm.'},
      animate(p,c){
        for(let i=0;i<3;i++){
          const h=(Math.floor(c*7)+i*6)%18;
          p.ellipse(147+Math.sin(i+h*.4)*2,76-h,h<9?1:2,2,h<9?'#fff9dcb5':'#fff9dc6e');
          const u=[86,117,247][i],v=78+(i===2?2:9);
          if(Math.sin(c*3+i*2)>.84){p.rect(u-2,v,5,1,paper);p.rect(u,v-2,1,5,paper);}
        }
      }};
  }

  function paris(a,t){
    const {r,e,f,line,box}=a;
    sky(a,t,101,['#739fd1','#98b9de','#edcccb','#ffd99f']);
    // The hill opens up between two tall mansard roofs.
    for(let x=0;x<280;x+=8){
      const y=45+seed(x,1)%13;
      r(x,y,9,35,'#a37e90');r(x+1,y-3,5,4,'#8c7386');r(x+2,y+3,2,6,'#ffdda5');
    }
    for(const [x,y,w] of [[107,38,6],[170,38,6],[122,31,9],[158,31,9],[140,19,12]]){
      const warm='#e7c3a5',shadow='#ae8385';
      box(x-w,y+6,w*2+1,60-y,warm,shadow,paper);
      r(x-w+2,y+8,w,54-y,paper);
      e(x,y+6,w,w,shadow);e(x,y+5,w-1,w,paper);
      f([[x,y-w+2],[x+w,y+6],[x-1,y+6]],warm);
      r(x-w-1,y+6,2*w+3,3,shadow);r(x-w-1,y+6,w*2+2,1,paper);
      r(x,y-w-2,1,7,oak);r(x-2,y-w,5,1,oak);
      for(let j=x-w+3;j<x+w-1;j+=5){
        e(j,y+13,1,3,slate);r(j,y+12,2,7,slate);r(j+2,y+9,1,12,paper);
      }
    }
    for(let i=-1;i<2;i++){
      const x=140+i*13,y=50+Math.abs(i)*4;
      e(x,y,8,8,'#bf8d78');e(x,y,7,7,lit);r(x-7,y,15,14,lit);
      e(x,y+2,5,5,'#926d75');r(x-5,y+2,11,11,'#926d75');
      r(x-3,y+4,7,7,wine);r(x,y+4,1,7,gold);
    }
    // Steps, railings and masses of clipped trees.
    for(let i=0;i<21;i++){
      const w=13+i*2,y=61+i*3;
      r(140-w,y,w*2,3,'#9e7775');r(140-w,y,w*2,1,'#ffe3b7');
      for(let z of [140-w,140+w]){
        r(z-2,y-5,4,8,navy);r(z-2,y-6,5,2,teal);
      }
    }
    for(const i of [-1,1]){
      for(let j=0;j<4;j++)tree(a,140+i*(28+j*13),73+j*11,9+j*2,green);
      tree(a,140+i*62,118,18,pink);
    }
    stones(a,121,247,['#a67668','#dbab87','#c99477','#f6c794'],11,5);
    function house(x,c,s,awning){
      box(x,34,68,85,c,oak,paper);
      box(x+5,7,9,22,brick,wine,paper);r(x+3,6,13,3,oak);
      f([[x-3,34],[x+6,11],[x+60,11],[x+70,34]],navy);
      for(let j=0;j<6;j++){
        r(x+6-j,12+j*4,55+2*j,3,slate);
        for(let u=x+7;u<x+60;u+=6)r(u+j%2*3,12+j*4,1,3,'#30465a');
      }
      for(let i=0;i<3;i++){
        const u=x+8+i*20;
        e(u+5,21,7,6,ink);e(u+5,21,6,5,c);
        box(u,21,10,11,t.night?gold:navy,ink,lit);
        r(u+4,21,1,10,paper);
        for(let j=0;j<2;j++){
          const v=41+j*21;
          box(u,v,11,15,t.night&&(i+j)%3?gold:slate,ink,lit);
          for(const l of [u-4,u+11])box(l,v,4,15,s,navy,lit);
          r(u+5,v,1,15,paper);r(u,v+5,11,1,paper);
          r(u-4,v+8,19,1,ink);r(u-4,v+13,19,2,ink);
          for(let z=u-3;z<u+15;z+=3)r(z,v+9,1,4,ink);
          beds(a,u-2,v+13,5,[red,rose]);
        }
      }
      for(let y=34;y<=76;y+=21)box(x-2,y,72,4,c,oak,paper);
      box(x-2,81,72,40,s,ink,gold);
      for(let i=x+1;i<x+62;i+=13){
        box(i,89,12,24,t.night?gold:navy,ink,paper);
        r(i+2,91,3,18,'#fff3c748');r(i,99,12,1,gold);
      }
      for(let j=x-2;j<x+70;j+=6){
        const sh=(j-x+2)%12?paper:awning;
        r(j,78,6,12,sh);e(j+3,90,3,3,sh);
      }
      e(x+31,121,37,4,shadow);
    }
    house(-4,'#ffcb88','#236b75',red);house(214,'#fca481',wine,'#348c83');
    // Iron gas lamps and hanging flower baskets.
    for(const x of [79,201]){
      e(x,122,9,2,shadow);box(x-4,114,9,8,teal,ink);
      box(x-2,80,5,37,teal,ink);
      for(const i of [-1,0,1]){
        const u=x+7*i,v=72+Math.abs(i)*7;
        line(x,89,u,v,ink,2);box(u-3,v-9,7,11,lit,ink,gold);
        f([[u-5,v-9],[u,v-15],[u+5,v-9]],ink);r(u,v-9,1,10,oak);
      }
      e(x,98,9,5,oak);beds(a,x-8,94,6,[red,rose]);
    }
    // The artist paints the same steps, one brush-stroke at a time.
    e(106,122,20,3,shadow);
    for(const u of [92,118])line(u,120,104,83,oak,3);
    box(91,84,28,27,paper,ink,gold);r(89,109,32,3,oak);
    r(94,87,22,12,'#88cbe6');r(94,99,22,8,'#efb674');
    e(105,95,4,4,paper);r(100,96,10,3,paper);
    for(const x of [95,113])e(x,99,3,6,pine);
    r(100,101,11,1,oak);r(99,103,14,1,oak);
    box(119,113,9,9,teal,ink,paper);line(122,115,118,106,ink);line(124,115,127,105,oak);
    for(let i=0;i<75;i++)r(seed(i,66)%280,121+seed(i,41)%70,2,1,i%2?rose:paper);
    // Café tables, stone wall and a sea of geraniums below.
    for(const u of [51,207]){
      for(const x of [u-24,u+24]){
        box(x-7,186,15,15,brick,oak,gold);r(x-8,198,17,3,wine);
        r(x-6,201,2,9,oak);r(x+4,201,2,9,oak);
      }
      e(u,210,23,5,shadow);r(u-2,197,5,13,ink);e(u,208,9,2,ink);
      e(u,198,18,7,wine);e(u,194,18,7,paper);
      e(u+4,194,6,2,'#b68b85');box(u+1,188,7,6,paper,wine);r(u+2,189,5,1,oak);
      e(u-8,194,4,2,'#d87027');r(u-8,193,4,1,gold);
    }
    box(-1,220,282,28,'#bf795e',oak,lit);
    for(let x=0;x<285;x+=15)bush(a,x,235,12);
    beds(a,0,227,95,[red,red,rose,paper]);
    shade(a,t,14);
    if(t.night)for(const x of [79,201])for(const i of [-1,0,1])glow(a,x+7*i,68+Math.abs(i)*7,13);
    return {name:'Montmartre · The steps',look:{x:105,y:129,label:'The unfinished canvas',
      line:'The artist has painted out half the steps. “There. Much easier to climb now, non?”',
      night:'There’s a dab of yellow paint for each window with a light on. Even the tiny one in the attic.'},
      animate(p,c){
        for(let i=0;i<8;i++){
          const h=(i*29+Math.floor(c*12))%107;
          p.rect(74+(i%2)*119+Math.sin(h*.16+i)*13+h*.24,58+h,2,h%4?1:2,h%5?rose:lit);
        }
      }};
  }

  function london(a,t){
    const {r,e,line,box,f}=a;
    sky(a,t,194,['#6d97ba','#87bcc9','#a0ccda','#efe6c5']);
    // Through a bank of chimneys, one dome and a few spires.
    for(let i=0;i<17;i++){
      const x=i*17,y=31+seed(i,92)%13;
      r(x,y,18,52-y,slate);r(x+3,y-6,5,6,slate);
      if(i%4===0)f([[x,y],[x+5,y-17],[x+10,y]],slate);
      for(let u=x+2;u<x+17;u+=4)r(u,y+3,2,4,t.night?gold:'#a0bfba');
    }
    const x=101;
    e(x,30,16,15,navy);e(x,29,14,14,teal);
    for(const i of [5,10])e(x-2,30,i,14,i===5?teal:'#5fa09b');
    box(x-3,9,7,8,teal,navy,lit);r(x,4,1,7,oak);r(x-2,6,5,1,oak);
    box(x-17,30,35,16,'#e8b577',navy,paper);
    for(let i=x-14;i<x+16;i+=4)r(i,34,2,11,slate);
    box(x-21,43,43,3,'#d1a18d',navy,paper);
    for(const u of [8,35,212,248]){
      const y=19+seed(u,2)%18;
      box(u,y,39,45,brick,wine,lit);
      r(u+4,y-11,5,12,oak);r(u+3,y-11,7,2,ink);
      r(u+12,y-8,4,8,oak);
      for(let i=0;i<4;i++){
        const v=u+3+i*9;
        box(v,y+4,6,10,t.night&&i%2?gold:slate,ink,paper);r(v,y+8,6,1,lit);
      }
    }
    // Warm brick arches of the elevated railway. Three small businesses.
    stones(a,51,121,['#692f3e','#b5523f','#aa4138','#ce7051'],8,4);
    for(let u=0;u<=280;u+=7)r(u,44,2,8,navy);
    box(-1,50,282,7,navy,ink,'#fab454');r(0,44,280,1,ink);r(0,47,280,1,slate);
    a.d.save();a.d.beginPath();a.d.rect(0,0,280,121);a.d.clip();
    for(const [u,col,word] of [[42,'#296656','FLOWERS'],[140,'#a13d3c','BAKERY'],[238,'#254862','BOOKS']]){
      e(u,120,48,5,shadow);
      for(const [rad,hue] of [[43,ink],[42,'#cf8151'],[36,wine],[34,ink]]){
        e(u,101,rad,rad,hue);r(u-rad,100,2*rad+1,20,hue);
      }
      for(let j=0;j<20;j++){
        const s=Math.sin(j*Math.PI/19),k=Math.cos(j*Math.PI/19);
        line(u+36*k,101-s*36,u+42*k,101-s*42,wine);
      }
      box(u-3,57,8,11,lit,oak,paper);
      e(u,100,31,31,col);e(u,98,27,26,t.night?'#e5a245':'#73959c');
      for(let j=-3;j<=3;j++)line(u,97,u+Math.sin(j*.4)*27,98-Math.cos(j*.4)*26,ink,2);
      box(u-31,85,63,36,col,ink,gold);
      for(let j=-2;j<=2;j++){
        const v=u+j*12;
        box(v-5,96,11,j?19:25,t.night?'#f6b955':'#394a63',ink,lit);
        if(!j){r(v+2,109,2,1,gold);continue;}
        for(let z=0;z<2;z++){
          const b=103+z*8;
          r(v-4,b,9,2,oak);
          if(word==='BOOKS'){
            for(let i=0;i<4;i++)r(v-4+i*2,b-3-seed(z,i)%3,2,4+seed(z,i)%2,[red,teal,lit,'#92c964'][i]);
          }else if(word==='BAKERY'){
            e(v,b-2,4,2,brick);e(v-1,b-3,3,1,gold);
          }
        }
      }
      box(u-31,81,63,13,col,ink,gold);a.text(u,85,word);
      if(word==='FLOWERS'){
        for(const v of [u-24,u-13,u+20]){
          box(v-6,107,13,15,slate,ink,lit);r(v-6,108,13,2,'#8bc2b6');r(v-3,112,2,7,'#85b8bc');
          beds(a,v-6,103,5,[rose,'#ff653d','#fff89e']);
        }
      }else if(word==='BOOKS'){
        for(let j=0;j<5;j++)box(u-27+j%2*2,116-4*j,17,5,[red,teal][j%2],ink,lit);
      }
    }
    a.d.restore();
    stones(a,121,196,['#88707c','#be9b8a','#b69994','#dbc9b2'],19,7);
    for(const u of [42,140,238])e(u,122,46,3,shadow);
    for(const u of [7,76,264]){
      box(u-4,94,9,15,lit,ink,gold);r(u,94,1,14,wine);
      f([[u-6,94],[u,86],[u+6,94]],ink);
      for(let j=0;j<6;j++)bush(a,u+seed(j,u)%10-5,59+seed(j,u)%22,5);
    }
    // Kiosk, crown, dark panes, enamel fascia, coin return.
    const k=92;
    e(k+4,121,21,3,shadow);
    box(k-12,72,25,50,red,ink,'#ff9a46');r(k+10,74,4,46,'#a12330');
    e(k,72,12,5,wine);e(k,71,11,4,red);r(k-2,69,5,3,gold);
    box(k-10,73,21,9,paper,wine,gold);a.text(k,75,'TEL',wine);
    for(let j=0;j<6;j++)for(let i=-1;i<2;i++){
      const u=k+i*6,v=84+j*5;
      r(u-2,v,5,4,t.night?'#f7af55':'#354669');r(u-2,v,2,2,t.night?lit:'#89b5cf');
    }
    r(k+8,98,2,8,ink);r(k+8,99,1,6,lit);r(k-10,117,20,2,wine);r(k-13,120,27,3,ink);
    // A glossy pavement after rain, a bicycle on the canal rail.
    for(const [u,v,w] of [[84,138,20],[238,178,33],[128,167,15],[183,130,12],[31,181,25]]){
      e(u,v,w,4,'#59678591');e(u+5,v-2,w-7,3,'#7db0c37b');
      r(u-w+5,v+1,9,1,'#cde1df');r(u-3,v-2,14,1,'#e4eddd');
    }
    r(79,137,12,2,'#e54637b0');r(81,140,5,1,red);
    box(0,194,280,5,teal,ink,lit);
    lake(a,199,48,t.night?['#1f3559','#384266','#195061']:['#386c80','#528893','#23546a']);
    for(let u=2;u<280;u+=8)r(u,185,2,13,ink);
    box(-1,184,282,4,teal,ink,'#87a792');
    for(const u of [50,80]){
      for(const [s,col] of [[12,ink],[10,'#87a2a1'],[9,navy]])e(u,201,s,s,col);
      for(let i=0;i<8;i++)line(u,201,u+9*Math.cos(i*.785),201+9*Math.sin(i*.785),'#809297');
    }
    for(const [x,y,u,v] of [[50,201,58,184],[50,201,64,201],[64,201,57,181],[58,186,76,186],[64,201,76,186],[80,201,74,181]])line(x,y,u,v,'#ef8a43',2);
    r(73,180,8,2,ink);r(52,180,10,2,ink);box(77,184,12,8,oak,ink,gold);beds(a,78,182,4,[rose,lit]);
    shade(a,t,25);
    if(t.night){
      for(const u of [7,76,264])glow(a,u,101,17);
      glow(a,92,77,13);
    }
    return {name:'Under the arches',look:{x:92,y:128,label:'Red telephone box',
      line:'You lift the receiver. The dial tone disappears under the rumble of the train. When the last carriage passes, it’s still there.',
      night:'Someone has used the back of a train ticket as a bookmark. A whole little library is crammed into the box.'},
      animate(p,c){
        const b=p.rect,x=Math.floor(c*45)%930-216;
        if(x<280)for(let j=0;j<3;j++){
          const u=x+j*68;
          b(u,34,68,16,ink);b(u+1,32,65,16,red);b(u+3,31,61,2,paper);b(u+13,33,41,10,paper);
          b(u+1,44,65,4,navy);b(u+1,44,65,1,slate);
          for(let i=0;i<6;i++){
            b(u+3+i*10,35,8,6,t.night?gold:navy);b(u+4+i*10,35,4,2,t.night?lit:'#86bbc7');
          }
        }
        shimmer(p,t,c,100,209,160,32);
        for(let i=0;i<3;i++){
          const n=Math.floor((c*6+i*3)%10);
          if(n<6)p.rect([77,231,123][i]-n,[139,178,167][i],n*2+1,1,'#d6eeeeaa');
        }
      }};
  }

  function waterloo(a,t){
    const {r,e,line,box,f}=a;
    const winter=[11,0,1,2].includes(t.month),autumn=[8,9,10].includes(t.month);
    const leaf=winter?snow:autumn?amber:green;
    sky(a,t,178,winter?['#70a7c8','#97c7df','#cbe3e7','#fff0d9']:['#55abcf','#78cadf','#bbe3dd','#faeea7']);
    for(let i=0;i<19;i++){
      const x=i*17,y=32+seed(i,15)%18;
      r(x,y,16,44,t.night?navy:'#7198a9');r(x+3,y-4,9,5,t.night?navy:'#7198a9');
      for(let u=x+2;u<x+14;u+=4)for(let v=y+3;v<68;v+=6)
        r(u,v,2,3,t.night&&seed(v,u)%4===0?gold:'#bad2ca');
    }
    for(let i=0;i<22;i++)bush(a,i*14,65,11+i%6,leaf);
    // A small timber bandstand on the far bank of Silver Lake.
    const x=148;
    box(x-31,68,62,7,oak,ink,paper);
    for(const u of [x-27,x-13,x+13,x+27]){
      box(u-2,40,5,29,paper,oak,lit);
      line(u,52,u-8,43,paper,2);line(u,52,u+8,43,paper,2);
    }
    for(let u=x-27;u<x+29;u+=3)r(u,59,1,9,paper);
    r(x-29,58,59,2,paper);
    f([[x-36,44],[x-14,31],[x,17],[x+14,31],[x+36,44]],ink);
    f([[x-33,42],[x-13,31],[x,19],[x+13,31],[x+33,42]],red);
    f([[x-1,19],[x+14,31],[x+33,42],[x+11,42]],brick);
    for(const u of [x-26,x-12,x+12,x+26])line(x,20,u,42,wine);
    r(x-36,43,73,3,paper);r(x-33,46,67,2,oak);
    if(winter){line(x-34,42,x-11,28,paper,3);line(x+9,28,x+32,42,paper,3);}
    r(x,5,1,18,ink);r(x+1,6,14,7,red);r(x+4,6,8,7,paper);r(x+7,7,2,5,red);r(x+6,9,4,1,red);
    for(const u of [39,92,216,246])tree(a,u,79,17+u%7,leaf);
    r(0,73,280,12,winter?paper:leaf[2]);
    const pool=t.night?['#253457','#376080','#3e4170']:winter?['#71b4d1','#94cdd7','#669bb8']:['#357c9d','#4da3ad','#246583'];
    lake(a,80,40,pool);
    for(let i=0;i<17;i++){
      const u=x-32+seed(i,50)%43;
      r(u,80+i,seed(i,57)%23+2,1,i%2?'#f1684464':'#faeead46');
    }
    // Boardwalk spanning the creek. Warm cedar and little countersunk nails.
    r(0,113,280,89,oak);
    for(let i=0;i<29;i++){
      const x=i*10;
      r(x+1,113,9,87,['#c97548','#d28c50','#e29652'][seed(i,61)%3]);
      r(x+1,114,1,85,'#ffca77');
      for(let j=0;j<8;j++){
        const y=119+j*9;
        r(x+2+seed(i,j)%7,y,1,seed(j,i)%6+2,'#86453347');
      }
      for(const y of [120,184]){r(x+3,y,1,2,oak);r(x+7,y,1,2,oak);}
    }
    function rail(y){
      for(let i=4;i<280;i+=25){
        line(i,y-8,i+25,y+7,oak,2);line(i,y+7,i+25,y-8,oak,2);
        box(i-2,y-13,5,24,brick,oak,gold);
        box(i-3,y-14,7,4,winter?paper:gold,oak,paper);
      }
      box(-1,y-10,282,5,'#bd6b36',oak,winter?paper:gold);
      if(winter)r(0,y-11,280,2,paper);
    }
    rail(108);
    for(const u of [5,253])tree(a,u+10,117,28,leaf);
    for(let i=0;i<100;i++){
      const u=seed(i,15)%280,v=(i%2?116:181)+seed(i,1)%9;
      if(winter)e(u,v,3+seed(i,4)%8,2,'#d6e8ed');
      else if(autumn){r(u,v,3,2,i%3?gold:brick);r(u+1,v-1,1,4,i%3?gold:brick);}
    }
    for(const u of [52,222]){
      box(u-3,75,7,44,teal,ink,lit);
      box(u-6,67,13,15,lit,ink,paper);r(u,67,1,14,teal);
      f([[u-9,68],[u,59],[u+9,68]],navy);
      if(winter){line(u-7,65,u,60,paper,2);line(u,60,u+7,65,paper,2);}
    }
    lake(a,197,50,pool);rail(196);
    for(let u=0;u<302;u+=12)if(u<90||u>187)bush(a,u,239,16+u%11,leaf);
    for(let i=0;i<75;i++){
      const u=i*4,h=seed(i,19)%27+5;
      if(u>87&&u<188)continue;
      r(u,247-h,1,h,oak);r(u-1,241-h,3,9,wine);r(u,241-h,1,7,autumn?gold:winter?paper:'#d18039');
    }
    shade(a,t,25);
    if(t.night)for(const u of [52,222])glow(a,u,75,21);
    const goose=(p,x,y,folded)=>{
      const {rect:b,ellipse:o}=p;
      o(x,y+1,12,2,shadow);b(x-3,y-5,2,6,ink);b(x+3,y-5,2,6,ink);
      o(x,y-7,10,5,paper);o(x-1,y-8,9,4,'#725450');o(x-3,y-9,6,3,'#a17b53');
      b(x-11,y-10,4,3,ink);b(x-6,y-9,5,1,'#e1b975');
      const u=x+(folded?13:8),v=y-(folded?4:19);
      b(x+6,v,4,folded?1:14,ink);
      if(folded)b(x+7,y-7,6,4,ink);
      o(u,v,4,4,ink);b(u+2,v,5,2,ink);b(u-3,v,4,2,paper);b(u+1,v-2,1,1,lit);
    };
    return {name:'Park · Silver Lake',look:{x:124,y:133,label:'Give the goose a moment',
      line:'You step to the left. The goose steps to the left. You both apologize.',
      night:'Somewhere on the far bank, a goose answers a car horn.'},
      animate(p,c){
        const h=Math.floor(c*2);
        goose(p,123,122,h%9<2);goose(p,155,116,(h+3)%13<4);
        shimmer(p,t,c,59,85,150,10);shimmer(p,t,c,86,211,104,31);
        if(winter||autumn)for(let i=0;i<(winter?36:12);i++){
          const x=(seed(i,74)%280+Math.sin(c*.9+i)*14+c*4)%280,y=(seed(i,11)%231+c*(9+i%11))%247;
          p.rect(x,y,winter?1:3,winter?2:1,winter?paper:i%2?gold:red);
        }
      }};
  }
  // Four walks into China. Each footpath shares a camera and a clear strip
  // of paving, but the view from the bridge belongs to the province.
  function promenade(a,t,place){
    const {r,e,f,line,box}=a;
    const coast=place==='fujian',bund=place==='shanghai',tram=place==='changchun';
    const winter=tram&&(t.month<3||t.month>=10);
    const bloom=winter?snow:tram&&t.month>=8?amber:coast?pink:green;
    const water=t.night?['#293562','#384168','#504f73']:bund?['#347d9a','#519da9','#72b2b8']:['#368d9e','#5abebe','#76cbd1'];
    const info={
      fujian:['The ferry steps','A piano across the water','Somebody on Gulangyu is practicing the same four bars. The ferry whistle fills the gap.','One last crossing. The wake draws a line through every light on the island.'],
      shanghai:['Along the Huangpu','A window in the river','A red ferry squeezes between two towers in the reflection. From up here it looks as small as a stamp.','The tower lights come on in the river, one floor at a time.'],
      changchun:['The poplar line','A bell on the rails','The conductor rings twice. A boy next to you is collecting the paper tickets for a film he wants to make.','The carriage windows make a little moving cinema as the last tram goes past.'],
      yunnan:['The high road','A basket of flowers','The woman who left these here says I can have the ones the bees have finished with. I’ve been waiting quite a while.','The terraces have picked up a second sky. A moon hangs in each little pool.']
    }[place];
    sky(a,t,bund?57:193,winter?['#8eaed0','#a1cede','#f4e7cb']:['#549ed6','#7bcbda','#bee4de','#ffe9b3']);
    if(!bund){
      for(let j=0;j<3;j++)for(let i=-25;i<320;i+=18){
        const x=i+seed(i,j)%14,h=(tram?12:35)+seed(i,j)%(coast?20:30)-j*9,y=tram?68:88-j*3;
        const fill=(winter?['#a7bfdb','#839dbe','#506f94']:['#7797ae','#427f90','#356a74'])[j];
        f([[x-32,y],[x-6,y-h+6],[x,y-h],[x+7,y-h+5],[x+36,y]],fill);
        line(x,y-h,x+15,y-h+16,'#b2e1d22e',2);
      }
    }
    if(bund){
      for(let j=0;j<2;j++)for(let x=-2;x<280;x+=11){
        const y=53+seed(x,j)%21+j*9;
        r(x,y,14,90-y,j?slate:'#6c9bad');r(x,y,3,90-y,j?navy:'#8dc7cc');
        for(let v=y+3;v<85;v+=4)r(x+6,v,4,1,t.night?lit:'#b8e6dc');
      }
      for(const x of [52,156,222]){
        const height=seed(x,32)%14+25;
        box(x-9,84-height,19,height,'#577e99',navy,paper);
        for(let v=87-height;v<83;v+=3)r(x-6,v,13,1,t.night?gold:'#93c5c8');
      }
      // The two high observation globes and three legs of the Pearl Tower.
      for(const dx of [-1,0,1]){
        line(95+dx*4,38,95+dx*6,81,navy,3);
        line(96+dx*4,38,96+dx*6,81,paper);
        line(95,63,95+dx*15,81,'#abc4c8',2);
      }
      r(95,6,2,72,navy);r(95,9,1,31,lit);
      for(const [y,z] of [[17,3],[32,7],[59,11]]){
        e(96,y,z+1,z+1,navy);e(96,y,z,z,wine);e(95,y-1,z-1,z-1,rose);
        r(96-z,y,2*z,2,navy);r(96-z,y,2*z-2,1,paper);r(93,y-z+2,2,2,lit);
      }
      f([[166,84],[175,20],[188,17],[196,84]],navy);
      f([[169,84],[177,21],[187,19],[193,84]],'#51a5b7');
      for(let v=22;v<82;v+=3)line(176-(v-22)/9,v+4,188+(v-22)/11,v,t.night?lit:'#9bdce0');
      line(179,21,188,78,paper);
    }else if(coast){
      for(let i=0;i<14;i++){
        const x=i*22-4,y=54+seed(x,3)%20;
        e(x,y+4,14,11,pine);r(x-10,y,20,86-y,lit);r(x,y,10,86-y,'#d79d75');
        f([[x-13,y],[x-3,y-8],[x+10,y-4],[x+12,y+1],[x-13,y+1]],brick);
        for(let j=-6;j<10;j+=6)for(let k=y+3;k<82;k+=7)r(x+j,k,3,5,t.night?gold:teal);
      }
      for(const [x,y] of [[78,45],[220,33]]){
        box(x-6,y,13,32,paper,oak);
        f([[x-9,y+2],[x,y-14],[x+9,y+2]],pine);r(x-1,y-17,2,6,gold);e(x,y+8,4,4,oak);e(x,y+8,2,2,lit);
      }
      for(let x=0;x<280;x+=12)bush(a,x,84,8,green);
    }else if(tram){
      r(0,52,280,35,winter?'#e4f4ff':'#769353');
      for(let x=0;x<285;x+=14){
        const y=38+seed(x,51)%13;
        box(x,y,15,27,winter?'#c4a092':brick,navy,lit);r(x-1,y-2,18,4,winter?paper:slate);
        for(let v=y+5;v<66;v+=7)for(let u=x+3;u<x+14;u+=6)r(u,v,3,4,t.night?gold:navy);
      }
      for(let x=0;x<282;x+=27){
        r(x,33,2,47,oak);e(x,41,7,22,bloom[0]);e(x-2,38,5,20,bloom[1]);e(x-3,31,3,13,bloom[2]);
        if(winter)r(x-4,24,7,2,paper);
      }
      for(const x of [37,182,257]){r(x,29,3,69,navy);r(x,29,1,67,slate);r(x-4,33,12,2,ink);}
      for(const y of [36,41])r(0,y,280,1,navy);
      stones(a,85,114,[slate,'#b99587','#856b69','#dac5b0'],8,5);
      for(const y of [90,97]){r(0,y,280,3,ink);r(0,y,280,1,paper);}
    }else{
      r(0,70,280,46,pine);
      for(let j=0;j<5;j++)for(let x=0;x<280;x++){
        const y=Math.round(73+j*8+Math.sin(x/29+j/2)*3+Math.cos(x/11)*1.5);
        r(x,y,1,7,'#8caa59');r(x,y,1,5,j%2?'#81c7cf':'#e6cd92');r(x,y+5,1,1,lit);
      }
      for(let j=0;j<9;j++){
        const x=8+seed(j,1)%260,y=58+seed(j,2)%17;
        r(x-7,y,14,10,paper);r(x-2,y+2,4,8,oak);r(x+4,y+2,2,3,teal);
        f([[x-10,y],[x-4,y-6],[x+6,y-6],[x+11,y+1]],navy);r(x-8,y,19,1,slate);
      }
    }
    if(coast||bund){
      lake(a,87,28,water);
      for(let i=0;i<110;i++){
        const x=seed(i,1)%280,y=87+seed(i,18)%25;
        r(x,y,2+seed(i,23)%6,1,t.night?'#ffbf7161':bund?'#54477252':'#ffdf8b96');
      }
    }
    const grass=winter?'#d1e1eb':'#76aa4a';
    r(0,113,280,134,grass);
    for(let x=0;x<280;x+=13){
      r(x,105,3,14,ink);r(x,105,1,13,oak);
      r(x-1,103,5,3,gold);r(x,104,2,1,paper);
    }
    r(0,108,280,3,oak);r(0,108,280,1,lit);
    for(let j=0;j<2;j++)for(const x of [4,60,206,274]){
      const y=j?228:119;
      if(j||x<10||x>264)tree(a,x,y,16+seed(x,j)%5,bloom);
      if(!winter)beds(a,x-14,y-6,9,[rose,paper,red,gold]);
    }
    stones(a,127,177,tram?['#645469','#ada5a0','#9e8d89','#e0d4c5']:['#995f52','#d99972','#c68366','#ffd29b'],19,8);
    for(const y of [127,174]){r(0,y,280,3,oak);r(0,y,280,1,lit);}
    for(let x=-10;x<290;x+=21){
      bush(a,x,217+seed(x,1)%20,18,bloom);
      if(!winter)beds(a,x,209+seed(x,5)%14,5,[paper,rose,red]);
    }
    if(coast||bund){
      for(const x of [77,198]){
        r(x,80,3,45,ink);line(x,80,x+7,76,ink,2);box(x+4,77,8,11,red,oak,gold);r(x+7,88,2,4,red);
      }
    }
    // A stop sign, little brass telescope or a basket just off the paving.
    const x=140;
    if(tram){
      r(x-1,96,3,30,navy);box(x-10,99,21,14,brick,ink,lit);a.text(x,104,'54',lit);
    }else if(coast||bund){
      line(x-5,125,x,109,ink,2);line(x+6,125,x,109,ink,2);r(x-1,108,3,17,oak);
      line(x-7,110,x+6,104,ink,6);line(x-7,111,x+6,105,gold,3);r(x+7,103,3,7,navy);
    }else{
      box(x-10,114,21,11,oak,ink,gold);beds(a,x-9,108,7,[rose,paper,gold]);r(x-8,119,17,1,lit);
    }
    shade(a,t,64);
    if(t.night)for(const x of [77,198])glow(a,x,85,14);
    return {name:info[0],look:{x,y:131,label:info[1],line:info[2],night:info[3]},
      animate(p,c){
        const b=p.rect;
        if(tram){
          const u=330-Math.round((c*20+110)%410);
          b(u,59,72,30,ink);b(u+2,60,68,17,lit);b(u+1,77,70,10,'#276452');b(u-1,56,74,4,slate);
          for(let k=0;k<4;k++)b(u+9+k*16,88,6,4,ink);
          for(let k=0;k<8;k++)b(u+4+k*8,63,6,10,t.night?gold:navy);
          for(let k=0;k<9;k++){b(u+36-k,41+k,2,2,ink);b(u+28+k,49+k,2,2,ink);}
          b(u,80,3,3,paper);
          if(winter)for(let k=0;k<68;k++)b((seed(k,1)+c*6)%280,(seed(k,2)+c*15)%247,1,1,paper);
        }else if(coast||bund){
          shimmer(p,t,c,0,87,280,23);
          const u=Math.round((c*9+103)%340)-42,y=97+Math.round(Math.sin(c*2));
          b(u,y,37,5,ink);b(u+3,y+4,30,3,red);b(u+6,y-6,25,7,paper);
          for(let k=0;k<5;k++)b(u+8+k*4,y-4,3,3,t.night?gold:navy);
          b(u+4,y-8,29,2,brick);b(u+16,y-11,6,3,ink);b(u-8,y+6,11,1,paper);
        }else{
          for(let k=0;k<8;k++)b(140+Math.sin(c+k*3.3)*16,109+Math.cos(c*3+k)*8,2,1,gold);
        }
      }};
  }
  // The airport road runs past Moran Hill. The monument was unveiled
  // on 14 April 1982, with the two dates carved above its reliefs.
  function pyongyang(a,t){
    const {r,e,f,line,box,text}=a,winter=t.month<2||t.month===11;
    const arch=FarmDogs.day(t)>=19820414;
    const leaves=winter?snow:t.month>=9?amber:green;
    sky(a,t,51,['#608fc5','#8fc7d7','#bfe4de','#ffe7bd']);
    for(let x=0;x<=300;x+=17)e(x,72,28,21+seed(x,3)%17,'#538490');
    for(let x=0;x<280;x+=17){
      const y=60-seed(x,5)%21;
      r(x,y,16,88-y,'#e6c8ae');r(x+11,y,5,88-y,'#957f8b');r(x,y,16,2,paper);
      for(let k=0;k<3;k++)for(let j=y+4;j<82;j+=5)
        r(x+2+3*k,j,2,3,t.night&&seed(j,k)%3?lit:slate);
    }
    for(let x=0;x<296;x+=13)bush(a,x,84,12+seed(x,7)%7,leaves);
    r(0,83,280,42,slate);
    for(const x of [70,99,181,210])line(140+(x-140)/8,83,x,122,paper);
    r(0,95,280,1,ink);r(0,113,280,2,paper);
    for(let x=2;x<280;x+=23)r(x,104,13,1,lit);
    if(arch){
      const stone='#e8cbb5',rose='#bf9387',shade='#82606a';
      // Each row follows the curve of the open vault so the avenue
      // and its vanishing point remain visible through the arch.
      for(let j=0;j<54;j++){
        const y=42+j,gap=j<12?0:j<29?Math.round(Math.sqrt(289-(j-29)**2)):17;
        for(const s of [-1,1]){
          const x=s<0?99:140+gap,w=41-gap;
          r(x,y,w,1,ink);r(x+1,y,w-2,1,j%5?stone:rose);
          r(x+w-6,y,5,1,j%5?rose:shade);r(x+2,y,1,1,paper);
        }
      }
      for(const [i,y] of [13,22,32,42].entries()){
        const w=21+8*i;
        box(140-w,y,2*w+1,10,stone,ink,paper);
        for(let x=145-w;x<139+w;x+=4)r(x,y+3,2,4,shade);
        r(138+w,y+1,2,8,rose);
        f([[136-w,y-2],[140-w,y],[140+w,y],[144+w,y-2],[140+w,y+3],[140-w,y+3]],ink);
        r(140-w,y-1,2*w+1,2,paper);r(142-w,y+1,2*w-3,1,rose);
      }
      box(114,35,53,7,stone,rose,paper);
      for(let x=120;x<160;x+=4)r(x,37,2,3,brick);
      for(const x of [110,169]){
        text(x,55,x<140?'1925':'1945',wine);
        box(x-10,64,21,21,rose,shade,stone);
        for(let i=0;i<5;i++){
          const u=x-7+i*3,y=72+seed(i,x)%6;
          e(u,y-2,2,2,wine);r(u-1,y,3,83-y,oak);r(u-1,y,1,3,gold);
          line(u,y,u+3,y-5,wine);
        }
        box(x-13,87,27,6,stone,shade,paper);box(x-15,92,31,5,rose,ink,paper);
      }
    }
    for(const x of [3,30,58,78,202,222,250,277]){
      tree(a,x,102,13+Math.round(Math.abs(x-140)/12),leaves);
      r(x-1,105,3,10,ink);box(x-7,102,15,6,rose,ink,gold);
    }
    stones(a,116,203,['#bd9e90','#e6c7a7','#d9b894','#f4dbba'],18,8);
    for(const x of [61,219]){
      r(x-1,66,3,52,ink);box(x-3,112,7,8,navy,ink,lit);
      box(x-5,58,11,12,lit,ink,paper);r(x-7,57,15,3,navy);r(x,52,1,7,ink);
      box(x+3,70,12,29,red,wine,gold);e(x+9,79,3,3,lit);r(x+8,77,2,4,red);
    }
    r(0,185,280,62,winter?'#b4ccdb':pine);
    for(let x=0;x<300;x+=17)bush(a,x,201,12+seed(x,17)%6,leaves);
    if(!winter)beds(a,0,188,94,[paper,rose,gold]);
    shade(a,t,68);
    if(t.night)for(const x of [61,219])glow(a,x,64,14);
    return {name:'모란봉 거리',look:{x:140,y:128,label:arch?'개선문':'모란봉',
      line:arch?'개선문 두 기둥에 1925와 1945라는 수자가 새겨져 있습니다. 그 사이로 무궤도전차가 지나갑니다.':'모란봉 기슭에 가로수가 줄지어 서 있습니다.',
      night:arch?'개선문 아치 너머로 전차의 마지막 불빛이 사라집니다.':'모란봉 아래에 가로등이 하나둘 켜집니다.'},
      animate(p,c){
        if(t.year<1962)return;
        const x=285-Math.round((c*21+57)%358),b=p.rect;
        b(x,98,47,13,ink);b(x+1,99,45,11,paper);b(x+1,106,45,4,red);
        for(let j=0;j<7;j++)b(x+2+j*6,100,5,5,t.night?lit:slate);
        b(x+1,107,3,2,lit);b(x+41,108,5,1,lit);
        for(const j of [6,35])b(x+j,109,5,4,ink);
        for(let i=0;i<11;i++)b(x+25+i,98-i,2,1,ink);
      }};
  }
  const vistas=Object.fromEntries(['fujian','shanghai','changchun','yunnan'].map(id=>[id,(a,t)=>promenade(a,t,id)]));
  return {beijing,hyderabad,paris,london,waterloo,pyongyang,...vistas};
})();
