/* Christmas in Wilmington, from the front door through to the garage.
   The little rooms inside doors and pictures on appliances are drawings too. */
'use strict';
window.FarmHomeKitchen=(id,k)=>{
  if(!Object.hasOwn(window.FarmHomeKitchen.ratios,id))return false;
  const {r,line,oval:o,poly:p,frame:f,text:t,sprite,level:L,ink,cream}=k;
  const shade='#301e3e55',dark='#493244',wood='#95543a',oak='#c07645',honey='#efa961',
    sun='#ffda80',red='#b02242',rose='#fa5b52',snow='#fff9e6',sand='#e8c498',putty='#b38b74',
    pine='#21544d',leaf='#639348',teal='#48b6ad',steel='#73809a',silver='#bfcad0',night='#21344c';
  const bg=color=>r(0,0,240,240,color);
  function flecks(x,y,w,h,n,c){
    if(L<2)return;
    for(let i=1;i<=n;i++){
      const u=x+(i*73%307)/307*w,v=y+(i*47%167)/167*h;
      r(u,v,i%4===0?1.2:.6,.54,c);
    }
  }
  function shine(x,y,c=snow,s=3){
    r(x-s,y,2*s+1,1,c);r(x,y-s,1,2*s+1,c);r(x-.6,y-.6,2,2,c);
  }
  function panel(x,y,w,h,c=cream){
    f(x,y,w,h,c,putty);r(x+1,y+1,1,h-2,snow);
    const b=Math.min(w,h)*.14;
    f(x+b,y+b,w-2*b,h-2*b,sand,snow);
    r(x+b,y+b,w-2*b,1,putty);r(x+b,y+b,1,h-2*b,putty);
    r(x+b+2,y+b+2,w-2*b-3,h-2*b-3,c);
  }
  function knob(x,y,s=2){
    o(x+.4,y+1,s,s,shade);o(x,y,s,s,dark);o(x,y-.4,s*.7,s*.7,honey);r(x-.7,y-1,1,1,snow);
  }
  function tiles(y,lines=4){
    r(0,y,240,240-y,'#d4a178');
    for(let i=0;i<=lines;i++){
      const v=y+(240-y)*i*(i+2)/(lines*(lines+2));
      r(0,v,240,1,putty);r(0,v+1,240,1,sand);
    }
    flecks(0,y,240,240-y,204,'#fffadc50');
    for(let x=-4;x<5;x++)line(120+29*x,y,120+54*x,240,putty);
  }
  function snap(x,y,w,h,i,count=2,mat=cream){
    const colors=[red,teal,night,honey,pine,snow],b=Math.min(w,h)*.08;
    r(x+1,y+1,w,h,shade);f(x,y,w,h,['#86adbc','#ebae68','#806486','#739e76'][i%4],mat,b);
    r(x+b,y+h*.56,w-b*2,h*.44-b,['#51735a','#b96851',steel,dark][i%4]);
    for(let j=0;j<count;j++){
      const u=x+w*(.5+(j-(count-1)/2)*.77/count),s=Math.min(w*.35/count,h*.17),
        v=y+h*(.47+((i+j)%3)*.075),skin=[sand,'#dd966a','#b96f53'][(i+j)%3];
      r(u-s*1.3,v+s,2.6*s,y+h-v-s-b,colors[(i+j)%6]);
      o(u,v,s,s*1.3,[wood,ink,dark,honey][(i+j)%4]);o(u,v+.26*s,.78*s,.86*s,skin);
      if(L>=2&&s>2){r(u-s*.47,v,.54,.6,ink);r(u+s*.31,v,.54,.6,ink);r(u-s*.25,v+s*.65,s*.5,.42,red);}
    }
  }
  function bottle(x,y,w,h,c,cap=ink,label=snow){
    const a=h*.22;
    o(x+w*.53,y+h,w*.6,h*.07,shade);
    f(x,y+a,w,h-a,c,dark,.8);r(x+w*.26,y,w*.48,a+1,c);
    r(x+w*.14,y,w*.72,a*.48,cap);r(x+w*.17,y+a+1,w*.12,h-a-3,'#ffffff85');
    if(label){r(x+1,y+h*.47,w-2,h*.28,label);r(x+w*.24,y+h*.53,w*.55,.8,c);}
  }
  function shoe(x,y,w,h,c=wood){
    o(x+w*.55,y+h,w*.65,h*.1,shade);f(x,y,w,h,c,dark,1.5);
    o(x+w/2,y,w*.48,h*.17,oak);o(x+w/2,y,w*.32,h*.12,ink);
    o(x+w/2,y+h*.81,w*.52,h*.25,dark);o(x+w/2,y+h*.75,w*.46,h*.19,c);
    for(let i=0;i<3;i++){
      const v=y+h*(.18+i*.14);
      line(x+w*.22,v,x+w*.73,v+.12*h,sand,.75);
      line(x+w*.22,v+.12*h,x+w*.73,v,honey,.75);
    }
    r(x+w*.12,y+h*.79,w*.28,.8,putty);
  }
  function mat(x,y,w,h){
    f(x,y,w,h,'#393443',dark,2);
    for(let i=0;i<6;i++){
      const u=x+w*(i%3+.5)/3,v=y+h*(i<3?.28:.73);
      for(let j=0;j<4;j++)o(u,v,w*(.145-.035*j),h*(.20-.05*j),
        [i%2?red:'#907c46',ink,i%3?honey:sand,i%2?oak:pine][j]);
      for(let a=0;a<16;a++){
        const s=Math.sin(a*.393),c=Math.cos(a*.393);
        line(u+w*s*.084,v+h*c*.12,u+w*s*.138,v+h*c*.18,i%2?rose:cream,1.4);
      }
    }
  }
  function garland(x,y,w,h,start=0,end=6.3){
    for(let i=0;i<52;i++){
      const a=start+(end-start)*i/51,u=x+w*Math.cos(a),v=y+h*Math.sin(a);
      o(u,v,6,5,pine);o(u+2*Math.sin(i*5),v-2,4,3,i%2?leaf:'#367558');
      line(u-3,v-1,u+2,v-5,'#a8c773');
      if(i%3===1){o(u,v,2,2,i%2?red:honey);r(u-1,v-1,1,1,snow);}
    }
  }
  // The same runner, boots, envelope and Christmas tin at two distances.
  function flight(close){
    bg('#b3a55b');
    r(0,0,240,54,'#826950');r(0,0,240,17,dark);
    r(0,0,close?20:36,240,cream);r(0,0,close?14:27,240,'#c3b96a');
    tiles(218,2);
    const n=close?5:13;
    for(let i=0;i<n;i++){
      const j=n-i-1,w=close?171+i*13:88+6*i,x=108-w/2,
        y=close?10+i*44:6+10*i+i*i*.56,h=close?44:10.56+i*1.12;
      r(x,y,w,h,cream);r(x,y,w,h*.56,putty);r(x,y,w,h*.43,wood);
      r(x,y,w,h*.31,oak);r(x,y+h*.28,w,h*.06,honey);
      const a=x+w*.225,b=w*.56;
      r(a,y,b,h,'#b68970');r(a-1,y,b+2,h*.44,'#dfb998');r(a,y,b,h*.27,'#f7dcaf');
      r(a,y+h*.46,b,h*.13,'#926858');r(a,y+h*.62,b,.9,'#c99a7d');
      for(const u of [a+1,a+b-3]){
        r(u,y,1.5,h,'#9b705f');r(u+1,y,.8,h,'#f5ca92');
      }
      if(L>=2)for(let z=0;z<b*.9;z++){
        const v=(z*31%89)/89;
        r(a+4+z,y+v*h,1.4,.7,z%3===0?'#51344c31':'#fff7bf47');
      }
      if(close){
        for(let m=0;m<4;m++)line(x+4,y+2+m*2,x+w*.2,y+3+m*2,m%2?honey:wood,.5);
        flecks(a+3,y,b-6,h*.4,114,'#fff6d867');flecks(a+3,y+h*.48,b-6,h*.3,46,'#6233373d');
      }
      if(j===0)for(let q=0;q<2;q++)shoe(x+w*(.015+q*.102),y-h*.25,w*.085,h*.62,dark);
      if(j===1){
        f(x+1,y-2,w*.195,h*.35,'#6dbbb0');r(x+5,y-2,3,h*.35,red);r(x+1,y,w*.195,1,red);
        line(x+2,y-7,x+8,y+1,rose,2);line(x+15,y-6,x+6,y,red,2);
        r(x+w*.12,y,w*.051,2,cream);
      }
      if(j===2){f(x+w*.83,y-3,w*.14,h*.24,night);r(x+w*.85,y-2,w*.075,h*.12,steel);}
      if(j===3){
        const u=close?182:x+w*.79,v=y-h*.35,d=close?48:w*.203;
        if(close){
          r(x+w,y+h*.18,240-x-w,h*.76,cream);r(x+w,y,240-x-w,h*.38,wood);
          r(x+w,y,240-x-w,h*.26,oak);r(x+w,y+h*.28,240-x-w,2,honey);
        }
        f(u,v,d,h*.69,night);r(u+1,v+2,d-2,h*.1,red);r(u,v-1,d,2,silver);
        o(u+d*.26,v+h*.47,d*.16,h*.15,snow);o(u+d*.26,v+h*.24,d*.11,h*.1,cream);
        r(u+d*.12,v+h*.33,d*.29,2,rose);r(u+d*.23,v+h*.2,1,1,ink);
        r(u+d*.3,v+h*.23,2,1,honey);
        if(close){
          for(let m=0;m<10;m++)r(u+2+m*4,v+2,1.2,2,honey);
          for(let m=0;m<7;m++)r(u+21+m*3.5,v+25,1.5,1.5,cream);
          r(u+5,v+6,13,2,ink);r(u+8,v+3,7,5,ink);r(u+18,v+15,3,7,red);
          for(let m=0;m<3;m++)r(u+12,v+17+3*m,1,1,ink);
        }
        t("'TIS THE",u+d*.46,v+h*.19,d*.51,h*.18,cream);t('SEASON',u+d*.46,v+h*.39,d*.51,h*.18,sun);
      }
      if(!close&&j>=6)r(x,y,w,h,'#2c1c43'+(j-5)+'c');
    }
    if(close){
      r(232,0,8,218,cream);r(235,0,5,220,putty);
      r(2,0,17,128,cream);r(3,0,4,128,sand);
      r(21,0,2,128,snow);r(226,7,4,26,cream);r(225,29,7,6,sand);
      return;
    }
    r(194,0,46,218,'#fff4cb');r(196,50,44,113,night);
    r(196,39,44,13,red);r(205,54,3,104,cream);r(226,54,3,104,cream);
    for(let i=0;i<8;i++){
      const x=150+6*i,y=22+i*16;
      r(x,y,6,67,putty);r(x+1,y,3,65,cream);r(x-1,y+30,7,5,sand);
    }
    line(145,9,197,144,wood,6);line(146,9,198,144,honey,2);
    for(let i=0;i<27;i++){
      const x=146+i*2,y=19+i*4.8;
      o(x,y,6,5,pine);o(x+2,y,4,3,leaf);if(i%4===1)shine(x,y,i%3?sun:rose,2);
    }
    f(188,124,14,102,wood);r(190,124,3,98,honey);o(195,123,10,7,oak);o(193,120,5,2,honey);
    p([[181,137],[194,123],[216,123],[228,148],[218,209],[180,207]],'#8b4347');
    for(let j=0;j<6;j++)line(184,148+j*10,220,158+j*9,j%2?sand:rose,2);
    p([[191,132],[200,124],[218,125],[236,161],[215,167],[210,178],[202,145],[199,186],[190,184]],sand);
    line(200,128,197,173,cream,3);
  }
  function foyer(){
    bg('#b6ae58');tiles(146);sprite('stairs',73,-2,120,165);
    mat(42,163,158,69);
    r(194,0,40,145,night);r(197,12,34,2,silver);r(215,0,2,146,sand);
    for(let i=0;i<10;i++)shine(196+(i*11)%32,26+i*11,i%2?sun:teal,2);
    r(226,0,14,240,dark);r(219,0,8,240,putty);r(217,0,3,240,cream);
    p([[0,0],[46,0],[73,29],[87,183],[12,240],[0,240]],'#651f32');
    p([[1,0],[42,0],[69,32],[82,180],[5,232]],'#a13537');
    p([[9,0],[40,0],[59,26],[64,63],[14,48]],night);
    p([[11,114],[64,111],[69,166],[15,205]],'#812435');
    line(12,116,66,111,rose,2);line(15,205,69,166,'#601e32',2);
    knob(71,117,5);knob(70,104,3);
    garland(33,72,29,28);
    for(let i=0;i<26;i++){
      const a=i*.241,x=32+30*Math.sin(a),y=72+29*Math.cos(a);
      o(x,y,6,4,cream);line(x-5,y-4,x+2,y+3,snow,2);
      if(i%3===1){o(x,y,2,2,red);r(x-1,y-1,1,1,snow);}
    }
    p([[15,35],[32,41],[47,33],[47,48],[32,45],[16,50]],red);
    line(32,43,28,58,rose,3);line(33,44,39,56,red,3);o(32,42,4,4,honey);
  }
  function piano(){
    bg('#e8a65a');r(0,0,240,9,'#d88d50');r(0,127,240,113,'#b7784a');
    r(0,122,240,8,sand);r(0,122,240,2,cream);r(0,225,240,15,wood);
    // Four black frames. The original display has a broad blank inside mat.
    for(let j=0;j<4;j++){
      const x=32+j*52,y=34-j*5;
      r(x+2,y+3,48,53,shade);f(x,y,48,53,sand,ink,3);r(x+6,y+6,36,41,cream);
      for(let a=0;a<4;a++)for(let b=0;b<4;b++){
        if(a*b&&a<3&&b<3)continue;
        snap(x+5+a*9.5,y+5+b*10.6,9,10,a+b+j,1+(a+j)%2);
      }
    }
    f(211,98,11,17,cream,putty);r(215,103,3,6,putty);
    f(14,127,169,90,ink);r(16,131,165,64,dark);r(23,133,152,57,'#32243b');
    f(10,123,178,8,wood,ink);r(11,124,176,2,honey);
    for(let j=0;j<3;j++)r(89+j*8,213,5,9,honey);
    for(const x of [17,170]){r(x,176,10,55,ink);r(x+2,177,2,49,wood);r(x-1,226,13,4,dark);}
    f(83,151,30,7,honey);t('PIANO',84,152,28,5,ink);
    f(11,161,176,19,wood,ink,2);
    for(let i=0;i<42;i++){
      const x=19+i*3.8;r(x,162,3.5,12,cream);r(x,173,3.5,2,putty);
    }
    for(let i=0;i<41;i++)if(i%7!==2&&i%7!==6)r(21.5+i*3.8,162,2.3,8,ink);
    f(48,103,85,46,red);r(114,106,13,37,cream);
    for(let j=0;j<2;j++){
      const x=48+35*j,y=100-j;
      f(x,y,36,45,snow,putty);
      for(let a=0;a<4;a++){
        for(let b=0;b<5;b++)r(x+3,y+6+a*10+b,29,.45,steel);
        for(let b=0;b<6;b++){
          const u=x+5+b*4.6,v=y+6+a*10+(b*3+j+a)%5;
          r(u,v,1.7,1.2,ink);r(u+1,v-3,.65,4,ink);
        }
      }
    }
    bottle(25,96,7,27,night,ink,null);bottle(35,103,7,20,dark,ink,null);
    o(156,113,15,13,pine);o(154,111,12,11,'#328b83');r(150,96,12,7,teal);
    o(156,96,7,2,pine);r(146,107,4,5,'#a0ebc2');shine(149,107,cream,2);
    for(const x of [55,137,190,226])r(x,205,6,35,ink);
    f(51,198,96,13,'#5d3940',ink,2);r(54,199,90,2,oak);
    f(187,149,49,59,wood,ink,3);r(190,188,43,18,honey);r(190,190,43,4,oak);
    line(187,149,196,204,ink,3);line(237,149,228,204,ink,3);
  }
  function dining(){
    bg('#eda959');r(0,102,240,68,'#b16b4b');r(0,95,240,8,sand);r(0,96,240,2,cream);
    r(0,0,240,9,oak);
    flecks(0,10,120,84,140,'#fff2ae52');
    const photos=[[4,31,20,15],[13,54,12,13],[12,75,20,13],[35,46,12,13],[44,66,15,18],
      [51,26,14,12],[61,44,14,12],[69,65,14,18],[71,24,13,15],[87,40,15,16],[89,64,13,12],[106,28,10,13],[107,69,11,15]];
    photos.forEach(([x,y,w,h],i)=>snap(x,y,w,h,i,1+i%3,i%3?cream:ink));
    for(let i=0;i<7;i++){
      r(0,157+i*12,240,12,i%2?oak:wood);r(0,157+i*12,240,1,honey);
      r(40*(i%4),157+i*12,1,12,dark);
    }
    p([[0,154],[175,151],[240,204],[198,240],[0,240]],'#d7ad86');
    sprite('piano',120,5,120,165);r(119,5,2,141,shade);
    line(0,4,120,9,putty,2);line(120,9,240,0,putty,2);
    for(const [x,y] of [[45,117],[96,105],[138,131],[164,159]]){
      f(x,y,29,38,oak,ink,3);r(x+5,y+3,1,32,honey);r(x,y+32,29,7,dark);
      for(const u of [x,x+24])r(u,y+38,4,27,ink);
    }
    for(const [x,y] of [[23,153],[86,186],[171,168]]){r(x,y,7,47,ink);r(x+1,y,2,41,wood);}
    const top=[[14,142],[116,116],[186,169],[77,205]];
    p(top.map(([x,y])=>[x,y+6]),dark);p(top,oak);
    for(let i=0;i<22;i++){
      const x=25+i*41%87,y=147+i*29%30-(x-25)*.21;
      line(x,y,x+24,y-6,'#663b3d73',.6);
    }
    for(let i=0;i<10;i++)line(15+i*6.3,142+i*6.2,116+i*7,116+i*5.25,i%2?honey:wood,.8);
    for(const [x,y] of [[33,142],[72,131],[115,146],[65,172]])
      p([[x,y],[x+34,y-8],[x+52,y+6],[x+17,y+15]],red);
    f(118,150,34,15,cream,ink);r(126,147,25,12,snow);
    for(let i=0;i<4;i++)r(128,150+2*i,20,1,silver);
    bottle(79,113,11,34,'#379ac3',cream);bottle(123,131,6,19,red);
    f(88,134,23,17,cream);r(86,132,27,4,snow);r(89,140,21,3,'#c67840');
    o(75,183,20,7,shade);f(58,154,33,27,dark,ink,2);
    line(59,154,72,146,ink,3);line(72,146,88,154,ink,3);
    r(62,159,25,3,putty);r(65,165,18,11,ink);r(83,166,2,3,honey);
    p([[0,159],[10,156],[68,217],[34,228],[0,192]],wood);line(10,157,68,217,honey,2);
    r(43,225,6,15,ink);r(58,219,6,19,dark);
  }
  function hall(){
    bg('#aa9f61');tiles(115);
    sprite('dining',0,0,128,130);r(0,130,129,12,wood);r(0,134,130,2,honey);
    line(64,0,64,13,dark,2);o(64,21,24,16,'#fff1b13d');f(49,10,30,13,sand);
    o(64,22,15,4,snow);r(49,11,30,2,cream);
    r(0,0,12,167,cream);r(0,0,7,164,putty);
    r(124,0,84,151,cream);r(121,0,4,146,putty);r(127,0,3,148,snow);
    for(let i=0;i<2;i++){
      panel(132+36*i,-4,35,40);panel(132+36*i,35,35,60);panel(132+36*i,94,35,51);
    }
    knob(195,82,4);r(204,0,11,154,putty);r(206,0,3,152,sand);
    mat(26,177,157,78);
    p([[206,104],[240,85],[240,209],[174,232],[161,197]],shade);
    sprite('step',174,109,132,125);
  }
  function cupboards(x,y,n,w,h,high=false){
    for(let i=0;i<n;i++){
      const u=x+i*w;
      if(!high){panel(u,y,w,h*.27);r(u+w*.3,y+h*.13,w*.4,2,dark);r(u+w*.32,y+h*.13,w*.36,.6,silver);}
      panel(u,high?y:y+h*.27,w,high?h:h*.73);knob(u+(i%2?.2:.8)*w,y+(high?.85:.4)*h,1.5);
    }
  }
  function kitchen(){
    bg('#839476');r(0,0,240,27,sand);r(0,24,240,4,cream);r(96,27,2,135,'#526d5f');
    for(let i=0;i<2;i++){
      const x=52+i*47,y=53+i*5;
      f(x,y,42,93,night,cream,4);r(x+5,y+4,32,8,steel);
      for(let j=0;j<11;j++)r(x+7+(j*13)%29,y+19+j*5,1,2,j%2?sun:teal);
      line(x+7,y+49,x+25,y+14,'#50667d',3);r(x+20,y+4,2,87,sand);
      r(x+2,y+48,38,5,cream);r(x-2,y+88,46,6,snow);r(x-1,y+3,44,2,snow);
    }
    for(let i=0;i<6;i++)for(let j=0;j<11;j++){
      const x=141+j*10-(i%2)*5;r(x,96+9*i,10,9,cream);r(x,96+9*i,9,8,[putty,sand,'#bad2bb'][j%3]);
    }
    cupboards(0,31,2,24,65,true);cupboards(145,31,4,24,65,true);
    f(146,80,48,43,silver,dark,2);f(150,85,34,30,night,steel,2);
    p([[152,87],[164,87],[155,110],[152,110]],'#485d72');r(182,84,2,32,snow);r(187,86,5,26,ink);
    for(let i=0;i<3;i++)r(188,91+5*i,3,2,teal);
    r(0,141,240,99,'#cd9d74');cupboards(0,176,8,30,64);
    p([[0,143],[86,138],[136,145],[240,142],[240,178],[0,178]],cream);r(0,174,240,5,putty);
    flecks(0,145,236,27,205,'#7b586248');
    for(let i=0;i<115;i++)r(i*37%240,147+i*13%26,2,1,i%3?sand:putty);
    o(87,158,26,10,steel);o(87,158,22,8,night);o(93,156,15,6,'#466880');
    for(const [c,s] of [[dark,5],[silver,3],[snow,1]]){
      line(98,149,98,125,c,s);line(98,125,94,119,c,s);line(94,119,87,119,c,s);line(87,119,83,128,c,s);
    }
    for(const x of [79,106]){r(x,142,4,8,steel);r(x-2,140,8,4,silver);}
    for(let i=0;i<7;i++)bottle(2+i*7,132-(i*7)%17,7,30+(i*7)%17,[red,honey,teal,pine][i%4]);
    bottle(69,127,7,20,teal);bottle(115,137,9,19,silver,red);
    f(15,110,20,39,night);r(16,112,18,4,steel);r(18,129,13,14,ink);r(21,131,8,9,cream);
    f(157,136,35,26,steel);o(166,142,6,5,night);o(182,154,7,5,night);
    f(130,132,17,25,silver);r(131,133,15,4,night);r(136,138,3,18,snow);
    f(204,120,9,38,red);r(202,155,24,5,dark);o(214,121,13,8,rose);
    o(218,146,10,10,silver);r(208,140,20,5,steel);r(212,143,3,8,cream);
    f(220,135,19,6,sand);o(230,154,6,6,honey);
    for(const x of [11,184]){
      line(x,0,x,15,wood,2);o(x,24,20,22,'#fff1b84d');o(x,25,12,16,'#ffed9d7b');
      o(x,24,6,11,snow);f(x-9,13,19,22,null,honey);r(x-8,13,1,21,snow);r(x-2,10,6,5,oak);
    }
    o(92,14,8,5,cream);o(92,13,5,3,snow);
  }
  function island(){
    bg(sand);cupboards(70,-8,6,24,80);r(0,0,240,5,putty);
    r(213,0,27,116,dark);r(215,0,16,91,oak);
    p([[0,10],[240,101],[240,240],[0,240]],'#edc38e');
    flecks(0,108,235,129,247,'#fffadc78');
    for(let i=0;i<215;i++){
      const x=i*97%240,y=i*43%240;
      if(y>10+x*.38)r(x,y,1+i%3,1+i%2,i%2?sand:putty);
    }
    p([[125,42],[186,58],[161,102],[107,86]],wood);p([[129,46],[181,61],[161,95],[112,84]],oak);
    o(131,92,19,11,steel);o(131,91,14,9,night);r(147,90,34,3,silver);
    o(205,135,24,13,shade);r(184,78,37,53,cream);o(202,131,18,7,cream);r(210,79,11,50,sand);
    o(202,78,18,9,snow);o(202,78,6,3,wood);r(199,69,5,11,oak);
    for(let i=0;i<5;i++)bottle(3+i*9,12+i*6,10,53-i*3,[red,night,pine,wood,honey][i]);
    o(91,67,18,14,shade);
    for(let i=0;i<5;i++)o(80+i*5,56+i*2,11,14,i%2?oak:honey);
    p([[66,57],[79,39],[107,52],[113,85],[82,95],[62,73]],'#ffffff6a');
    f(95,73,18,28,cream,putty);r(96,73,15,12,steel);r(100,69,8,5,'#4d87bb');
    r(94,83,18,8,'#3995be');t('MILK',96,84,14,6,cream);
    for(const [x,y] of [[27,89],[50,83],[38,109]]){
      o(x+3,y+6,14,14,shade);o(x,y,14,14,'#972351');o(x-3,y-3,10,10,red);
      o(x-5,y-6,4,3,rose);line(x-3,y-12,x+1,y-19,wood,2);r(x-5,y-12,9,2,pine);
    }
    p([[47,147],[66,109],[90,105],[95,142],[82,205],[48,205]],wood);
    p([[48,148],[67,110],[91,106],[83,145]],honey);
    for(let i=0;i<6;i++)line(52+i*3,141-i*5,82+i,140-i*5,oak);
    f(49,143,36,57,oak,wood);f(51,149,32,31,'#fcd485',wood);
    t('GIMME',52,151,30,12,pine);t('GRAB & GO',52,164,30,10,dark);
    r(53,185,28,4,honey);r(54,191,4,4,cream);
    // Divided red Christmas platter. Evergreen trim and scalloped cookies.
    for(const [w,h,c] of [[85,99,pine],[81,94,leaf],[75,89,honey],[72,84,red],[66,77,'#9b1a3f']])
      o(179,230,w,h,c);
    for(let a=0;a<32;a++){
      const x=179+78*Math.sin(a*.196),y=230-90*Math.cos(a*.196);
      o(x,y,1.5,2.2,a%2?rose:sun);
    }
    for(let i=-2;i<=2;i++){
      const a=i*.68;
      for(let j=0;j<7;j++){
        const x=179+Math.sin(a)*49+(j*7%19)-9,y=230-Math.cos(a)*55+(j*13%25)-12;
        o(x,y,8,10,wood);o(x,y-2,7,9,i%2?honey:sand);
        for(let b=0;b<5;b++)r(x-4+3*b%9,y-6+(b*7)%13,2,2,b%2?red:pine);
      }
      line(179,230,179+Math.sin(a+.34)*62,230-Math.cos(a+.34)*77,rose,4);
    }
    o(179,230,20,25,rose);o(179,230,15,19,red);
  }
  function stools(){
    bg('#805041');tiles(142);r(0,43,240,112,'#4d3039');
    for(let i=0;i<4;i++)panel(i*56,42,56,108,'#ad674d');
    r(0,43,240,112,shade);r(0,43,240,68,shade);
    for(const x of [30,138,214]){
      p([[x,28],[x+28,28],[x+6,86],[x,86]],sand);r(x,32,5,54,cream);
    }
    p([[0,0],[240,0],[240,43],[0,31]],sand);line(0,24,240,36,cream,5);line(0,31,240,43,wood,4);
    for(let j=0;j<3;j++){
      const x=5+j*78,y=64+j*11;
      o(x+34,y+136,42,12,shade);
      for(let i=0;i<4;i++){
        const u=x+(i%2)*51+(i<2?8:0),v=y+(i<2?113:144);
        line(u,y+19,u-4,v,ink,7);line(u+1,y+22,u-3,v-1,'#514052',1);
      }
      line(x+6,y+82,x+58,y+82,ink,6);line(x,y+106,x+49,y+106,ink,7);
      line(x+49,y+106,x+58,y+82,ink,5);
      p([[x,y+27],[x+9,y],[x+69,y],[x+59,y+27]],dark);r(x,y+26,60,14,ink);
      line(x,y+26,x+59,y+26,'#76525a',2);
    }
    p([[8,74],[22,57],[57,59],[61,79],[48,87],[37,78],[15,89]],red);
    line(11,75,45,72,rose,2);r(22,79,10,7,night);
    p([[72,76],[84,61],[128,66],[120,81]],snow);f(72,76,49,20,cream,wood);
    p([[121,76],[130,66],[130,85],[121,96]],putty);
    t('THE',73,77,46,5);t('BEATLES',74,83,45,10);
  }
  function oven(){
    bg('#b89877');cupboards(-15,-38,2,117,69,true);r(0,30,224,4,putty);
    r(0,34,221,95,'#e3bd93');
    for(const x of [78,124]){o(x,22,5,2,dark);o(x,21,3,1,honey);}
    for(let j=0;j<5;j++)r(0,39+j*18,221,1,sand);
    r(216,0,24,240,wood);r(220,0,7,240,'#5d6c46');
    f(0,103,223,16,sand,putty);cupboards(-12,117,2,115,136);
    f(4,55,58,50,night);r(9,39,48,17,dark);r(12,40,9,15,steel);r(6,57,54,4,silver);
    f(11,78,44,24,dark);r(14,80,35,8,wood);r(19,81,4,16,silver);
    f(65,59,143,48,silver,ink,2);f(69,65,105,38,night,dark,2);
    for(let i=0;i<7;i++)r(74+i*13,81,2,16,steel);
    r(73,90,95,4,oak);r(75,94,94,2,silver);r(82,84,80,6,honey);
    p([[72,66],[111,66],[84,101],[72,101]],'#fffdf825');
    r(65,61,111,5,dark);r(66,61,107,2,snow);
    for(let i=0;i<3;i++){
      const y=68+i*14;
      o(190,y,10,5,dark);o(189,y-1,8,4,steel);r(188,y-5,2,4,snow);
    }
    f(78,54,108,5,putty);r(85,52,90,2,silver);r(102,51,60,1,snow);
    for(const x of [78,124]){o(x,169,5,2,dark);o(x,168,3,1,honey);}
    o(126,109,41,4,wood);o(126,107,39,4,honey);o(126,106,26,3,oak);
    f(3,76,30,38,leaf);r(4,76,28,3,cream);r(4,110,28,2,cream);
    line(6,103,28,86,sun,3);r(9,81,3,21,'#a2dc85');
    o(50,111,17,6,sand);o(49,109,13,5,honey);
  }
  function fridge(){
    bg(dark);
    for(const x of [2,122]){
      let u=x;
      for(const [w,c] of [[5,putty],[3,cream],[7,sand],[13,silver],[50,'#9d9696'],[31,'#817783'],[7,'#564d5e']]){
        r(u,0,w,217,c);u+=w;
      }
      line(x+22,206,x+111,57,'#ffffff1c',4);line(x+35,201,x+111,72,'#ffffff20',1);
    }
    r(2,223,236,17,'#898697');r(8,225,223,3,silver);r(14,215,213,5,ink);
    [[16,14,48,31,6],[74,4,31,39,4],[18,56,44,31,4],[30,106,30,37,2],[72,115,41,25,4],
      [79,139,25,30,2],[44,159,28,28,1],[46,185,28,28,2],[132,17,33,28,5],[186,37,20,34,1],
      [133,56,33,23,4],[133,87,35,25,3],[141,122,23,31,2],[181,106,31,26,4],[189,131,30,28,2],
      [194,161,28,28,2]].forEach(([x,y,w,h,n],i)=>{snap(x,y,w,h,i,n);knob(x+5,y+3,2);});
    sprite('paint',66,42,51,68);sprite('hands',127,151,59,44);
    knob(88,46);knob(179,153);
  }
  function fingerPaint(hands){
    bg('#cd947c');p([[2,7],[227,-8],[248,230],[8,248]],cream);
    function dab(x,y,s,h,c,a=0){
      for(let i=0;i<h;i+=.85){
        const w=s*(.47+Math.sin(Math.PI*i/h)*.51+.09*Math.sin(i*.55));
        const u=x+i*a-w;
        r(u,y+i,w*2,1,c);if(i%4<1)r(u-2,y+i,1.6,1.6,c);
        if(L>=2)r(u+w*1.4,y+i,w*.2,.5,'#ffedc52a');
      }
    }
    if(hands){
      for(const [x,y,a,c] of [[53,218,-1,red],[147,3,1,rose],[206,205,-1,red]]){
        dab(x,y+a*23-34,32,68,c);
        for(let i=-2;i<3;i++){
          const h=59-i*i*7;
          dab(x+i*11,y+a*35-(a<0?h:0),8,h,i%2?red:rose,i*.08*a);
        }
      }
      dab(116,121,16,41,red,.06);dab(140,202,14,18,night,.47);
      for(let i=0;i<20;i++)dab(5+i*73%230,16+i*59%210,3,6,i%2?pine:wood);
    }else{
      const blue='#2976bc',purple='#723d88';
      for(const [x,y,s,h,c,a] of [[42,11,8,13,red],[95,1,4,19,red,.12],[128,34,7,50,honey,.22],
        [176,26,16,24,'#ffbc35'],[165,78,11,46,rose,.38],[187,86,7,26,rose,-.62],
        [62,85,3,15,leaf,.23],[54,110,10,18,pine,.54],[91,112,4,17,leaf,-.85],[63,159,15,10,honey,.55],
        [107,181,7,7,blue,.9],[173,185,10,8,purple],[49,202,7,29,purple,.7],[170,212,7,9,blue,6],[117,216,5,5,blue,7]])dab(x,y,s,h,c,a);
      for(let i=0;i<46;i++)dab(18+i*47%205,4+i*23%215,1+i%4,3+i%7,[rose,honey,pine,purple,blue][i%5],i%3-.8);
    }
  }
  function pantry(){
    bg('#cea574');tiles(143);r(0,0,68,119,sand);r(0,116,75,60,cream);
    sprite('oven',-51,1,113,218);r(59,0,12,213,wood);r(60,0,5,221,cream);
    r(72,0,68,150,dark);r(79,0,46,173,putty);
    r(144,0,87,147,'#edad54');sprite('garage-shelves',147,57,70,83);
    sprite('garage-steps',146,135,75,34);
    for(let i=0;i<16;i++){
      const a=i*.393;line(182,33,182+Math.sin(a)*14,33+Math.cos(a)*14,wood,2);
    }
    o(182,33,9,9,dark);
    r(130,0,14,169,cream);r(141,0,4,169,wood);
    for(let i=0;i<2;i++){
      panel(77+26*i,-7,26,43);panel(77+26*i,35,26,69);panel(77+26*i,104,26,70);
    }
    knob(88,92,4);
    p([[218,0],[240,0],[240,240],[202,208]],dark);line(218,0,202,207,cream,4);
    line(224,26,212,185,wood,5);line(232,19,220,198,putty,3);
  }
  function stripedRug(x,y,w,h){
    r(x,y,w,h,cream);
    for(let i=0;i<13;i++)r(x,y+h*i/13,w,h/19,[honey,sand,oak,silver][i%4]);
    for(let i=0;i<22;i++){
      r(x-3,y+i*h/22,4,1.2,sand);r(x+w-1,y+i*h/22,4,1.2,sand);
    }
  }
  function garageSteps(){
    bg('#968789');flecks(0,0,210,148,292,'#fffaf04d');stripedRug(-6,-17,65,71);f(155,0,56,61,steel,night,2);
    r(207,0,33,240,wood);r(209,0,9,240,oak);
    p([[0,96],[76,128],[81,240],[0,240]],putty);
    for(let i=0;i<7;i++)shoe(5+i*9,93+(i*17)%52,16,36+(i%3)*7,i===5?teal:i%2?ink:wood);
    for(let j=0;j<4;j++){
      const x=115-15*j,y=67+44*j;
      p([[x,y],[201,y+8],[207,y+56],[x-14,y+48]],cream);line(x,y,200,y+8,putty,4);
      for(let a=0;a<2;a++)for(let q=0;q<9;q++){
        const w=(171-x)/9,u=x+9+w*q,v=y+12+a*16+q*1.5;
        line(u,v,u+w*.45,v+2,ink,3);line(u+w*.45,v+2,u+w,v+1.5,ink,3);
      }
    }
    line(103,65,48,240,wood,4);
  }
  function crate(x,y,w,h,c,mark){
    f(x,y,w,h,c,dark,1.4);r(x,y,w,3,ink);r(x+2,y+3,w-4,1,putty);
    r(x+2,y+5,2,h-7,'#fffac132');r(x+w*.31,y+h*.26,w*.38,4,ink);
    r(x+w*.34,y+h*.28,w*.31,1.5,sand);
    if(mark)t(mark,x+2,y+h*.54,w-4,h*.4,cream);
  }
  function paintTin(x,y,w,h,c){
    f(x,y,w,h,c);r(x,y,w,3,silver);r(x+1,y+h-3,w-2,2,steel);
    line(x-1,y+6,x+w*.47,y+h*.53,putty);line(x+w*.47,y+h*.53,x+w,y+6,putty);
    r(x+3,y+3,2,h-8,'#fff9e654');
  }
  function rack(){
    bg('#a1693d');r(0,185,240,55,'#978884');r(0,25,236,165,shade);
    for(const x of [4,125]){
      r(x,7,110,180,ink);
      for(let i=0;i<4;i++){
        const y=i*45;
        r(x,y,111,6,dark);r(x,y,111,2,steel);r(x,y+5,111,1,silver);
        for(let q=0;q<23;q++)r(x+q*5,y+1,1,4,putty);
        if(x===4&&i===1){
          for(let j=0;j<5;j++)bottle(x+4+j*20,y+9+j%2*6,17,36-j%2*6,[teal,cream,steel,snow,putty][j],j%2?rose:pine,sand);
        }else if((x===125&&i===1)||i===3){
          for(let j=0;j<3;j++)crate(x+5+j*34,y+11,32,34,i===1?pine:j%2?oak:night);
        }else if((x===4&&i===0)||(x===125&&i===2)){
          f(x+5,y+19,27,26,oak);r(x+16,y+21,4,23,honey);
          crate(x+34,y+13,40,32,i===2?steel:putty);
          for(let j=0;j<4;j++)r(x+76,y+39-7*j,28,6,j%2?wood:cream);
        }else{
          for(let j=0;j<6;j++){
            const h=19+13*j%19;
            if(j%2)paintTin(x+5+17*j,y+45-h,15,h,[red,steel,wood,teal,cream,leaf][j]);
            else bottle(x+4+17*j,y+45-h,12,h,[leaf,putty,honey,cream,steel,pine][j]);
          }
        }
      }
      for(const u of [x,x+107]){r(u,0,5,203,dark);r(u+1,0,2,202,steel);r(u+1,0,1,202,silver);}
      r(x,180,110,6,steel);r(x,180,110,1,silver);r(x,183,110,2,dark);
    }
    o(62,220,58,12,shade);
    for(const [x,y,w,h,c] of [[15,172,31,41,red],[42,165,38,47,sand],[85,183,20,31,steel]]){
      paintTin(x,y,w,h,c);o(x+w*.5,y,w*.5,5,cream);o(x+w*.5,y,w*.45,3,night);
      line(x+4,y,x+8,y-10,oak,3);line(x+11,y,x+25,y-5,steel,3);
    }
    f(16,197,38,31,oak);r(18,201,31,17,sand);p([[17,197],[7,182],[42,183],[55,197]],honey);
    p([[129,206],[161,176],[190,185],[164,220]],night);line(131,205,162,175,steel,2);
  }
  function cabinet(){
    bg('#906148');r(176,0,64,240,dark);
    p([[3,46],[147,40],[224,62],[85,79]],cream);
    for(let i=0;i<3;i++){
      o(44+i*54,33,33,25,cream);o(44+i*54,10,30,7,snow);o(44+i*54,9,10,3,putty);
    }
    f(13,11,184,47,leaf,pine,2);r(16,12,178,17,honey);r(18,12,175,3,sun);r(16,53,176,4,cream);
    t('4 TRIPLE ROLLS',18,15,130,9);r(149,17,11,1,ink);r(149,20,11,1,ink);t('12',162,15,28,9,red);
    o(114,39,78,13,pine);o(114,39,72,12,'#91b436');t('BOUNTY',50,29,134,19,ink);t('BOUNTY',49,28,134,19,snow);
    for(let i=0;i<4;i++)line(185+i*4,4,204+i*4,48,'#fff9e67a',1);
    f(13,62,125,171,oak,wood,2);r(32,64,94,167,'#dba56a');r(120,64,13,167,honey);
    for(let i=0;i<6;i++)r(19+i*8,63,1,167,'#6c34361c');
    p([[132,64],[240,54],[240,230],[132,233]],cream);
    f(141,71,94,75,night,putty,2);
    for(let i=0;i<2;i++){
      for(let j=0;j<3;j++)paintTin(146+30*j,84+31*i,22,23,[silver,red,pine,teal][i+j]);
      r(140,106+32*i,97,3,sand);
    }
    r(185,66,7,80,cream);line(160,74,144,102,'#f9f2df72',3);line(231,101,202,136,'#f9f2df72',7);
    panel(138,147,96,81);knob(153,157,5);
    // Red pom, cream muzzle, long striped arms.
    const fur='#95715c';
    o(204,142,25,20,wood);o(202,140,19,20,fur);
    line(196,139,159,152,fur,8);line(210,143,226,163,fur,9);
    o(159,155,9,4,cream);o(231,166,9,4,cream);
    for(const u of [174,231]){o(u,123,10,5,wood);o(u,123,6,3,sand);}
    o(202,121,29,12,wood);o(202,121,26,11,fur);
    for(const u of [190,214]){o(u,120,4,1.5,ink);r(u-1,119,2,.6,snow);}
    o(202,126,22,4,cream);o(201,126,16,2,red);
    r(176,112,53,4,snow);o(202,111,22,4,cream);o(202,105,9,3,red);
    r(41,164,61,1,wood);r(41,174,49,.5,dark);
    for(let j=0;j<28;j++)r(42+j*2,162-j%4,1,1+j%4,dark);
    bottle(178,165,23,38,night,red);paintTin(201,181,36,29,red);
  }
  function vac(){
    bg('#b98552');r(0,180,240,60,'#938180');stripedRug(0,213,129,47);
    f(2,5,89,116,night,wood,5);
    for(let i=0;i<28;i++){
      const x=10+(i*17)%70,y=50+(i*19)%49;
      o(x,y,6,9,i%2?pine:leaf);line(x,y,x+4,y-6,'#a6bd59');
    }
    o(49,65,18,18,pine);o(49,65,15,15,teal);o(49,65,12,12,night);
    r(5,36,83,5,wood);r(5,77,84,6,wood);r(44,9,4,100,wood);r(8,12,75,2,silver);
    f(91,21,91,151,sand,putty,3);f(97,28,78,76,night,cream,3);
    for(let j=0;j<2;j++){
      for(let i=0;i<4;i++)paintTin(102+i*18,40+j*33,14,21,[steel,cream,pine,teal,red][i+j]);
      r(97,62+j*36,78,4,cream);
    }
    r(122,25,3,75,cream);r(148,25,3,75,cream);panel(96,104,78,61);knob(105,115);
    crate(105,1,32,21,steel);f(139,3,35,19,night);
    // Workbench and the folded steps leaning beside the vacuum.
    f(3,134,100,17,sand);r(0,132,106,5,cream);knob(31,143);knob(78,143);
    for(const x of [6,90])r(x,151,7,47,putty);
    crate(19,156,37,38,night);f(59,155,25,38,sand);f(46,91,44,40,oak);r(45,89,47,6,honey);
    bottle(7,97,13,34,steel,cream);paintTin(23,106,20,25,teal);bottle(57,103,10,29,cream);
    f(139,104,39,81,null,steel,3);
    for(let j=0;j<4;j++)f(138,120+j*16,42,15,silver,steel);
    f(182,34,72,173,snow,putty);r(209,36,2,170,putty);
    snap(218,47,18,14,7);snap(185,70,20,15,2,1);snap(218,112,19,17,0);
    f(186,93,20,37,putty);f(189,98,14,24,dark);r(189,118,14,4,sand);
    for(const x of [205,212]){r(x,81,4,63,sand);r(x,81,1,62,snow);}
    o(120,201,27,7,shade);f(101,146,37,48,night);r(105,151,8,40,steel);
    f(109,117,23,40,null,dark,5);r(112,120,18,2,silver);
    o(120,149,17,13,dark);o(122,148,15,11,silver);o(122,148,11,8,steel);o(121,147,7,4,night);
    line(106,144,92,167,steel,6);line(92,167,109,184,silver,5);
    line(133,145,145,170,ink,6);line(145,170,134,188,steel,6);
    f(98,186,44,16,ink);r(103,186,34,3,steel);r(116,190,9,4,teal);
  }
  function garage(){
    bg('#9d8c87');r(0,0,240,122,'#8e533e');
    line(52,120,103,240,'#8f7c7a',2);line(192,122,149,239,'#8f7c7a',2);
    r(0,190,240,1,'#8f7c7a');flecks(0,125,240,115,290,'#fff9d84a');
    sprite('vac',-4,0,111,146);sprite('garage-shelves',111,-2,111,132);
    sprite('cabinet',216,-2,25,150);
    r(108,0,6,120,wood);r(108,0,2,120,honey);
    for(let j=0;j<4;j++)r(107,8+j*23,8,2,oak);
    paintTin(110,110,15,24,cream);paintTin(135,121,11,18,steel);
    stripedRug(16,133,66,57);f(172,150,43,59,steel,night);
    p([[215,137],[240,134],[240,240],[171,240]],wood);
    for(let i=0;i<4;i++)shoe(1+i*10,194+i*7,15,28,i%2?ink:wood);
    for(let j=0;j<2;j++){
      const x=126-j*9,y=191+29*j;
      p([[x,y],[194,y+7],[190,y+38],[x-10,y+34]],cream);
      for(let a=0;a<2;a++)line(x+8,y+6+a*12,176,y+11+a*13,dark,2);
    }
    o(222,144,18,10,wood);o(222,142,16,8,honey);o(222,137,10,13,oak);
  }
  switch(id){
    case 'foyer':foyer();break;
    case 'stairs':flight(false);break;
    case 'step':flight(true);break;
    case 'hall':hall();break;
    case 'dining':dining();break;
    case 'piano':piano();break;
    case 'kitchen':kitchen();break;
    case 'island':island();break;
    case 'stools':stools();break;
    case 'oven':oven();break;
    case 'fridge':fridge();break;
    case 'paint':fingerPaint(false);break;
    case 'hands':fingerPaint(true);break;
    case 'pantry':pantry();break;
    case 'garage-steps':garageSteps();break;
    case 'garage':garage();break;
    case 'garage-shelves':rack();break;
    case 'cabinet':cabinet();break;
    case 'vac':vac();break;
  }
  return true;
};
window.FarmHomeKitchen.ratios={foyer:298/380,stairs:336/560,step:508/540,hall:301/370,dining:380/352,piano:368/400,
  kitchen:620/394,island:780/484,stools:480/321,oven:151/320,fridge:146/154,paint:114/174,hands:132/130,
  pantry:445/426,'garage-steps':600/332,garage:520/390,'garage-shelves':600/491,cabinet:147/430,vac:471/540};
