/* The two low cases on the loft landing. Coordinates in the close views
   match the physical slots that the labels in FarmShelfFocus point to. */
'use strict';
window.FarmLoftToys=(id,k)=>{
  if(!['books','books-top','books-base','toys','play','moon','barn','hay','stable'].includes(id))return false;
  const {r,line:l,oval:o,frame:f,poly:p,text:t,vtext,level:L,items}=k;
  const ink='#291e2a',black='#151426',umber='#523134',nut='#935035',toffee='#bb7344',honey='#e7a94c',
    y='#ffcc32',lemon='#ffed88',red='#b11832',scarlet='#ec3545',wine='#781a30',navy='#20346a',
    blue='#205caa',sky='#78b7ce',foam='#b6dade',pine='#174942',green='#26764d',leaf='#75a44e',
    violet='#654480',pink='#e09595',tan='#c7a079',sand='#e5c493',cream='#f6e3b6',white='#fff4d9',
    mist='#d9cec1',grey='#93868c',shade='#36193150',shine='#ffe9c84a';
  const colors=[scarlet,y,blue,green,red,sky,honey,navy];
  let seed=137;
  function rnd(n){seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647);}
  function ground(){
    r(0,0,240,240,'#cfb292');
    for(let i=0;i<3000*L;i++)r(rnd(240),rnd(240),1.6/L,.8/L,i%2?'#63344122':'#fff2ca48');
    for(let i=0;i<5;i++)r(0,i*9,240,9,'#452236'+[32,24,18,14,10][i]);
    seed=137; // Texture density changes with zoom, object positions stay fixed.
  }
  function wall(){
    r(0,0,240,240,'#dcc9a5');
    for(let i=0;i<30;i++)for(let j=0;j<22;j++){
      const x=11*j+i%2*5,v=i*9;
      r(x,v,1,2,'#b99d87');r(x-1,v+1,3,.6,'#ba9e82');
    }
    r(0,168,240,72,tan);
    for(let j=0;j<925*L;j++)r(rnd(240),168+rnd(72),2/L,1/L,j%2?shine:shade);
    seed=137;
  }
  function wood(x,z,w,h,c=cream){
    f(x,z,w,h,c,umber);r(x+1,z+1,w-2,Math.min(2,h/5),white);r(x+1,z+h-2,w-2,1,tan);
    for(let i=0;i<Math.floor(w*h/160);i++)r(x+rnd(w*.8)+1,z+1+rnd(h-2),rnd(w*.17),.7/L,'#95654c33');
  }
  function block(x,z,w,h,c,n=2){
    r(x+2,z+4,w,h,shade);f(x,z,w,h,c,ink);r(x+1,z+h-4,w-2,3,shade);
    r(x+1,z+1,w-2,2,shine);r(x+1,z+2,1,h-5,shine);
    for(let j=0;j<n;j++){
      const u=x+w*(j+.5)/n,v=z+h*.4,a=Math.min(w/n,h)*.26;
      o(u,v+1,a,a*.8,shade);o(u,v-1,a,a*.7,c);o(u-.5,v-2,a*.72,a*.36,shine);
      if(L>2)r(u-a*.45,v-2,a*.75,.45,white);
    }
  }
  function bear(x,z,a,c,b){
    o(x,z+a*1.9,a*1.45,a*.34,shade);
    for(const j of [-1,1]){
      o(x+j*a*.69,z-a*.55,a*.43,a*.44,c);o(x+j*a*.69,z-a*.55,a*.24,a*.25,b);
      o(x+j*a*.8,z+a*.83,a*.5,a*.71,c);o(x+j*a*.79,z+a*1.55,a*.59,a*.48,c);
      o(x+j*a*.84,z+a*1.6,a*.36,a*.29,b);
    }
    o(x,z+a,a*.88,a,c);o(x,z+a*1.19,a*.54,a*.63,b);
    o(x,z,a,a*.91,c);o(x,z+a*.29,a*.58,a*.43,b);
    for(const j of [-1,1]){o(x+j*a*.42,z-a*.12,a*.105,a*.14,black);r(x+j*a*.42,z-a*.18,.7,.7,white);}
    o(x,z+a*.14,a*.21,a*.16,ink);l(x,z+a*.26,x,z+a*.42,ink);
    l(x-a*.19,z+a*.36,x,z+a*.46,ink);l(x,z+a*.46,x+a*.19,z+a*.36,ink);
  }

  const labels=[
    [[22,cream],[42,ink],[54,cream],[67,grey],[85,ink],[102,black],[113,cream],[130,ink],[137,navy],[180,cream]],
    [[54,wine],[70,navy],[115,toffee],[133,cream],[148,red],[177,ink],[186,cream],[191,navy],[197,ink]]
  ];
  const filler=[
    [[27,cream],[33,white],[48,ink],[61,red],[73,tan],[78,'#685f68'],[91,red],[95,honey],[120,white],[125,sand],[144,black],[150,tan],[156,cream],[162,pink],[168,scarlet],[174,red],[186,sand],[190,ink],[195,white],[201,navy],[206,ink],[212,blue],[217,sky],[222,white],[227,red]],
    [[23,mist],[31,black],[39,ink],[46,honey],[62,red],[77,toffee],[84,wine],[91,ink],[98,blue],[106,sky],[123,red],[140,wine],[155,blue],[160,ink],[166,black],[172,ink],[203,tan],[209,blue],[216,navy],[224,black]]
  ];
  function row(base,x,z,w,h,close=false){
    seed=base?653:733;
    const entries=close?items:window.FarmWilmingtonShelves[base?'books-base':'books-top'];
    const slots=labels[base].map(([pos,c],i)=>[pos,c,entries[i]]).concat(filler[base]).sort((a,b)=>a[0]-b[0]);
    r(x,z,w,h,ink);
    for(let i=0;i<slots.length;i++){
      const [pos,c,label]=slots[i],a=x+w*pos/240;
      const width=Math.min(pos-(slots[i-1]?.[0]||7),(slots[i+1]?.[0]||236)-pos)*w/240;
      const b=z+h*(1-pos*.00065),top=z+h*(.13+rnd(16)/100-pos*.00032),v=b-top,u=a-width/2;
      const light=[cream,sand,mist,white,grey,pink,honey].includes(c),fg=light?ink:white;
      const tilt=close?0:((i%11<4?-1.4:i%11===4?1:0)*w/240);
      p([[u+tilt,top],[u+width+tilt,top],[u+width,b],[u,b]],c);
      l(u+tilt,top,u,b,shade,.8);l(u+tilt+.7,top,u+.7,b,shine,.6);
      l(u+tilt,top,u+width+tilt,top,shine,1);
      r(u+.3,b-v*.08,width-.6,v*.07,shade);
      if(label){
        const [title,author]=label.replaceAll('…','...').split(' · ');
        vtext(title.toUpperCase(),u+.4,top+v*.06,width-.8,v*(author?.length&&L>1?.63:.78),fg);
        if(L>1&&author)vtext(author,u+.8,top+v*.72,width-1.6,v*.2,light?red:sand);
        if(L>=3){l(u+.3,top+2,u+width-.3,top+2,fg,.4);o(a,b-v*.05,width*.19,width*.17,fg);}
      }else{
        for(let j=0;j<3;j++)r(u+width*.29,top+v*(.08+j*.17),width*.45,v*(.06+rnd(5)*.01),shine);
        r(u+width*.15,b-v*.13,width*.65,v*.025,fg);
      }
    }
    p([[x,z+h],[x+w,z+h*.844],[x+w,z+h],[x,z+h]],tan);
    l(x,z+h,x+w,z+h*.844,white,2);
  }
  function caseWithSign(x,z,w,h){
    const X=a=>x+a*w/240,Y=a=>z+a*h/240;
    r(x+4,z+5,w,h,shade);
    f(X(19),Y(4),w*.925,h*.269,ink,black);f(X(22),Y(8),w*.9,h*.232,'#dac8a1',tan);
    for(let i=0;i<120;i++)r(X(24+rnd(211)),Y(10+rnd(49)),w/140,h/300,shade);
    t('HIT THE DECK',X(29),Y(20),w*.85,h*.15,ink);
    t('HIT THE DECK',X(28),Y(18),w*.85,h*.15,umber);
    wood(x,Y(71),w,h*.71);
    row(0,X(5),Y(78),w*.95,h*.307);row(1,X(5),Y(155),w*.95,h*.318);
    wood(X(100),Y(57),w*.208,h*.06,umber);
    for(let j=0;j<2;j++)r(X(109+31*j),Y(57),w*.014,h*.055,ink);
    r(X(123),Y(62),w*.02,h*.02,honey);
    block(X(208),Y(64),w*.057,h*.034,red,1);
  }
  function books(){
    if(id==='books'){wall();caseWithSign(2,3,234,237);barn(147,191,68,57);return;}
    const base=id==='books-base'?1:0;
    r(0,0,240,240,tan);wood(0,1,240,238);row(base,4,8,232,222,true);
    if(base)barn(141,172,80,82);
  }

  function barn(x,z,w,h){
    const X=i=>x+w*i/100,Y=i=>z+h*i/100;
    const rect=(a,b,c,d,color)=>r(X(a),Y(b),w*c/100,h*d/100,color);
    const stroke=(a,b,c,d,col,n=1)=>l(X(a),Y(b),X(c),Y(d),col,n*w/100);
    o(X(50),Y(96),w*.55,h*.058,shade);
    rect(2,91,96,9,pine);rect(3,91,94,5,green);rect(5,27,90,68,cream);
    for(let j=0;j<2;j++){
      const a=8+j*42;
      rect(a,58,41,35,wine);rect(a+1,60,39,32,red);
      for(let i=1;i<8;i++)stroke(a+i*5,60,a+i*5,92,wine,.4);
      stroke(a+1,61,a+40,92,cream,1.7);stroke(a+1,92,a+40,61,cream,1.7);
      for(const v of [65,77,88])stroke(j?91:9,v,j?82:18,v,ink,1.3);
    }
    rect(41,73,18,5,white);rect(54,75,5,6,cream);
    o(X(43),Y(75),w*.01,h*.014,umber);o(X(56),Y(75),w*.012,h*.014,umber);
    rect(3,58,94,6,shade);rect(0,18,100,42,sand);rect(2,19,96,39,cream);
    p([[X(0),Y(19)],[X(5),Y(5)],[X(96),Y(5)],[X(100),Y(19)]],sand);
    for(let i=7;i<97;i+=8)stroke(i,20,i,56,tan,.55);
    rect(21,21,57,35,cream);
    for(let j=0;j<2;j++){
      rect(25+j*25,24,25,28,wine);rect(26+j*25,25,23,26,red);
      rect(47+j*3,25,2,28,scarlet);
    }
    rect(34,1,32,3,white);rect(34,3,3,6,cream);rect(63,3,3,6,cream);
    t('Fisher-Price',X(31),Y(8),w*.42,h*.065,navy);
    o(X(25),Y(14),w*.036,h*.024,red);o(X(27),Y(11),w*.017,h*.023,scarlet);
    for(let j=0;j<7;j++){o(X(33+j*6),Y(18),w*.014,h*.018,honey);if(L>1)o(X(34+j*6),Y(16.8),w*.009,h*.011,y);}
  }
  function toys(){
    ground();wall();
    // Sock monkey clock and Boston pennant above the two cases.
    o(78,44,23,16,shade);
    for(const j of [-1,1]){
      o(78+j*14,36,6,6,umber);o(78+j*14,36,3,3,ink);
      o(78+j*16,54,5,11,umber);o(78+j*16,61,5,5,tan);
      o(78+j*8,64,4,6,tan);
    }
    o(78,48,17,20,umber);o(78,36,16,11,umber);o(78,28,12,3,sand);o(78,24,2,2,red);
    for(const x of [73,83])o(x,34,1.4,1.7,black);
    o(78,40,11,4.5,sand);o(78,40,8,2.2,red);r(71,40,14,1,ink);
    o(78,55,5,5,cream);for(let j=0;j<12;j++)o(78+Math.sin(j*.524)*9,55+Math.cos(j*.524)*9,.8,.8,sand);
    l(78,55,85,60,ink,1.3);l(78,55,76,51,ink,1.6);
    p([[215,71],[239,71],[239,100],[227,111],[215,100]],navy);r(216,72,22,26,red);
    t('BOSTON',217,73,20,5,white);o(227,89,9,10,white);o(227,89,7,8,navy);t('B',223,84,8,10,white);
    for(let i=0;i<6;i++)r(221,100+i,12-i*2,.6,scarlet);
    p([[0,97],[23,88],[48,221],[25,226],[0,160]],ink);
    p([[0,99],[21,91],[43,218],[27,222],[0,159]],honey);
    for(let j=0;j<7;j++)l(1+j*3,129+j*9,22+j*3,110+j*9,j%2?cream:ink,5);
    caseWithSign(43,78,130,139);
    wood(172,124,67,69);r(175,128,61,26,umber);r(175,158,61,29,umber);
    bear(215,113,6,tan,cream);bear(226,109,6,toffee,honey);bear(195,111,10,ink,umber);
    r(181,131,10,19,red);o(186,131,5,2,scarlet);o(186,149,5,2,red);
    for(let i=0;i<10;i++)block(195+rnd(30),135+rnd(13),8,6,colors[i%8],1);
    drum(178,162,10,21);drum(195,163,11,13);wood(194,177,17,5,nut);
    for(let i=0;i<5;i++)l(211+i*4,184,220+i*3,161,[tan,honey,cream,navy,sky][i],3);
    bear(79,221,9,nut,toffee);
    barn(122,190,35,39);
    for(let j=0;j<7;j++)block(166+rnd(62),196+rnd(33),8+j%3*3,8,colors[j]);
    block(139,232,14,8,y);
  }
  function drum(x,z,w,h){
    r(x,z,w,h,navy);o(x+w/2,z+h,w/2,w*.18,navy);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)
      r(x+j*w/4,z+i*h/4,w*.23,h*.22,colors[(i+j*3)%8]);
    o(x+w/2,z,w/2,w*.18,cream);o(x+w/2,z,w*.44,w*.13,red);
    r(x+w*.2,z+1,w*.11,h-2,shine);r(x+w*.8,z+1,w*.2,h-2,shade);
  }
  function bookCover(x,z,a){
    const X=v=>x+a*v,Y=v=>z+a*v;
    const ell=(u,v,w,h,c)=>o(X(u),Y(v),a*w,a*h,c);
    const stroke=(u,v,b,d,c,n=1)=>l(X(u),Y(v),X(b),Y(d),c,n*a);
    const shape=(pts,c)=>p(pts.map(([u,v])=>[X(u),Y(v)]),c);
    const txt=(s,u,v,w,h,c)=>t(s,X(u),Y(v),a*w,a*h,c);
    r(x+3,z+5,170*a,201*a,shade);
    f(x,z,170*a,201*a,cream,umber);r(x+1,z+1,3*a,199*a,sand);
    f(X(9),Y(10),152*a,170*a,pink,wine);f(X(12),Y(13),146*a,163*a,sky,umber);
    const shades=['#6595bc','#759fc4','#86a8c9','#95b0cd','#a8bcd0','#bfc1cb','#d4c0be','#ebbdab','#f7bc96'];
    for(let i=0;i<9;i++)r(X(13),Y(14+i*14),144*a,14*a,shades[i]);
    r(X(13),Y(137),144*a,38*a,'#859350');
    for(let i=0;i<92*L;i++){
      const u=14+rnd(140),v=138+rnd(37);
      stroke(u,v,u+1,v-2,i%3?'#647f45':'#bbc05e',.8/L);
    }
    txt('THE',67,22,36,10,wine);txt('MOON',39,34,92,17,wine);
    txt('CAME',44,54,82,15,wine);txt('TOO',64,72,41,10,wine);
    // Pulling the animals and winged rider in a red wagon.
    stroke(20,70,37,118,umber,1.5);stroke(20,70,21,99,ink,.5);
    ell(21,99,2,2,red);ell(56,158,42,6,shade);
    for(const j of [-1,1]){
      ell(58+18*j,101,13,12,pink);ell(58+15*j,111,10,7,'#c36c77');
      ell(58+19*j,100,9,9,'#fcc494');ell(58+20*j,99,4,4,pink);
      ell(58+16*j,110,4,3,honey);
    }
    ell(58,109,6,11,toffee);ell(58,100,6,6,honey);stroke(58,94,54,89,nut);stroke(59,94,62,88,nut);
    for(const u of [31,68]){ell(u,152,9,10,ink);ell(u,152,7,8,grey);ell(u,152,4,5,honey);ell(u,152,2,2,nut);}
    shape([[19,128],[86,128],[82,148],[23,148]],wine);
    shape([[21,129],[84,129],[81,143],[24,143]],scarlet);
    bear(X(34),Y(115),a*10,nut,honey);
    stroke(27,121,40,123,sky,4);
    ell(67,124,15,8,grey);shape([[57,108],[64,114],[74,113],[81,106],[80,122],[58,122]],umber);
    ell(69,119,11,9,grey);ell(69,123,6,4,mist);
    for(const u of [64,74]){ell(u,117,1.2,1.8,black);ell(u,116,.45,.45,white);}
    ell(69,122,2,1,pink);if(L>1)for(let j=-2;j<=2;j++)stroke(71,123,81,123+j,ink,.35);
    ell(127,153,26,6,shade);
    shape([[116,97],[136,96],[153,134],[99,135]],violet);
    for(const j of [-1,1]){
      stroke(126+j*4,120,126+j*8,144,red,11);
      stroke(126+j*8,140,126+j*8,150,y,9);ell(123+j*9,151,7,4,honey);
      ell(121+j*9,150,5,3,y);
    }
    ell(125,112,13,15,red);ell(126,87,17,15,umber);
    ell(126,89,11,12,'#d67a46');ell(126,90,9,9,'#f3995a');
    ell(125,80,12,5,umber);ell(124,78,19,4,pink);ell(125,75,12,7,'#e6a59c');
    stroke(129,74,139,61,nut,2);ell(138,62,4,6,y);
    for(const u of [122,130])ell(u,89,1,1.5,ink);
    stroke(123,94,126,95,wine);stroke(126,95,129,93,wine);
    stroke(132,105,123,117,white,7);stroke(122,105,117,116,white,6);
    for(let i=0;i<17;i++)ell(120+i%2*9-i*.29,103+i*.8,.85,1,wine);
    stroke(79,139,120,115,nut,4);stroke(79,138,120,114,y,2);ell(120,115,5,3,honey);
    txt('BY NANCY WHITE CARLSTROM',9,184,68,6,umber);txt('ILLUSTRATED BY STELLA ORMAI',82,184,79,6,umber);
  }
  function play(){
    ground();
    if(id==='moon'){
      p([[0,82],[32,9],[221,53],[186,187],[0,140]],sky);
      vtext('The amusing',16,70,6,45,ink);
      for(let j=0;j<6;j++)l(212+j*6,0,236+j*6,109,j%2?navy:violet,8);
      bookCover(32,18,1);return;
    }
    row(1,-64,-28,162,82);wood(90,-12,144,87);r(97,3,133,63,umber);
    drum(103,15,21,42);drum(148,28,18,24);
    wood(141,50,32,7,nut);r(142,57,3,7,nut);r(169,57,3,7,nut);
    for(let i=0;i<6;i++)l(179+i*6,64,192+i*6,26,[nut,tan,cream,honey,ink,sky][i],5);
    wood(88,-8,145,27);
    for(let j=0;j<6;j++)block(182+rnd(33),rnd(9)-5,17,10,colors[j]);
    if(L>1){
      for(let j=0;j<7;j++)l(208+j*2,35,202+j*2,61,j%2?shade:shine,.85);
      o(152,7,5,7,navy);o(150,4,4,3,red);
      for(let j=0;j<9;j++)r(115+rnd(21),rnd(15),5+rnd(3),2,white);
    }
    bear(7,29,9,nut,tan);
    barn(29,16,44,56);
    for(const [x,z,c,n] of [[66,83,y,2],[74,91,red,1],[80,77,red,1],[94,113,red,1],[98,82,y,3],[102,91,blue,3],[113,99,red,1],[117,92,green,1],[140,112,y,1],[131,139,y,2],[145,137,red,3],[152,135,y,2],[165,137,green,2]])block(x,z,n*8,10,c,n);
    for(const x of [101,117]){o(x,88,4,4,ink);o(x+3,98,4,4,ink);o(x+3,98,2,2,y);}
    for(let i=0;i<12;i++)l(233+i*4,94,203+i*4,196,i%2?ink:grey,4);
    block(177,153,28,43,violet);
    o(195,183,5,7,mist);o(195,177,6,4,white);
    for(const u of [192,198]){o(u,174,1.7,4,mist);o(u,177,.9,1,ink);}
    for(let i=0;i<10;i++)wood(179,146+i*2,24,4,white);
    p([[125,182],[145,155],[177,179],[156,202]],sky);
    bookCover(137,164,.22);
  }
  function doorPanels(upper){
    for(const x of [0,215]){
      wood(x-4,0,32,206);
      f(x+1,1,22,198,red,wine,2);r(x+3,3,4,193,scarlet);
      for(let i=0;i<10*L;i++)r(x+7+rnd(14),rnd(170),1/L,4+rnd(24),shade);
      if(upper)r(x+9,190,11,34,wine);
      else{r(x+7,6,17,185,cream);o(x+12,154,2,3,umber);}
    }
  }
  function hay(){
    r(0,0,240,240,umber);
    for(let i=0;i<8;i++)r(22+12*i,0,196-24*i,138,shade);
    p([[30,92],[209,92],[218,199],[24,199]],toffee);
    for(let i=0;i<172*L;i++){
      const x=29+rnd(183),z=97+rnd(95);
      const u=x+(119-x)*rnd(20)*.015;
      l(x,z,u,Math.max(95,z-8-rnd(32)),[honey,sand,nut,umber,toffee,y][rnd(6)],1.5/L);
    }
    for(const [x,z,c] of [[52,95,ink],[105,58,red],[189,62,navy]])o(x,z,28,24,c);
    // Little wooden figures on their sides, pegs and square sockets exposed.
    for(let i=0;i<7;i++){
      o(88-i*4,55+i*8,22,32,tan);o(88-i*4,53+i*8,20,28,sand);
    }
    o(59,104,14,19,cream);r(26,98,37,8,ink);r(26,118,43,9,ink);
    o(114,69,16,24,nut);o(114,67,15,23,sand);o(114,72,13,14,cream);
    r(111,35,7,22,ink);
    o(173,75,22,36,tan);o(170,75,18,34,cream);
    p([[166,52],[178,62],[172,82],[159,72]],nut);
    l(186,88,202,109,sand,8);l(202,109,206,112,red,7);
    o(208,83,12,26,honey);o(208,60,7,13,y);o(205,60,1.4,2,ink);
    wood(-3,196,246,47);wood(107,180,25,28);r(108,194,23,15,cream);
    for(let j=0;j<4;j++)r(56+46*j,228,6,12,sand);
    doorPanels(true);
  }
  function stable(){
    ground();r(0,0,240,193,ink);
    p([[0,187],[43,96],[185,96],[240,187],[228,202],[14,202]],green);
    r(17,188,207,12,pine);
    for(let u=0;u<2;u++){
      const x=u?181:21;
      f(x,18,38,125,toffee,nut);r(x,119,38,24,nut);
      for(let i=0;i<4;i++){
        for(let j=0;j<5;j++)f(x+4+i*7,45+j*11,7,11,'#765a56',umber);
      }
      r(x+1,116,36,3,umber);
      if(L>1)for(let j=0;j<48;j++)r(x+1+rnd(34),100+rnd(30),1/L,6,shade);
    }
    o(132,124,42,10,shade);
    // A cart has tipped over, its bed resting on the white cow.
    for(const x of [120,145]){
      l(x,94,x+5,120,tan,6);r(x+4,119,9,5,black);
      l(x+8,96,x+14,126,cream,6);r(x+13,124,9,6,ink);
    }
    o(143,88,24,20,cream);o(142,84,7,7,ink);o(155,94,4,5,black);
    o(120,78,13,14,white);o(112,82,8,7,sand);o(117,73,2,2,black);o(125,66,7,3,umber);
    o(109,82,1.6,1.5,ink);
    if(L>1){
      l(116,69,113,64,sand,2);l(129,71,132,66,honey,2);
      l(131,99,154,107,'#f2d69f',1.7);
      r(117,72,1,1,white);
      for(let j=0;j<12;j++)r(130+j*3,46+j,1,1,honey);
    }
    p([[123,21],[175,39],[169,80],[113,59]],wine);
    p([[127,23],[170,40],[165,69],[116,54]],red);
    for(let j=0;j<6;j++)l(126+j*8,30+j*3,120+j*8,52+j*3,scarlet,.8);
    o(163,36,8,11,black);o(163,36,3,4,honey);
    o(70,145,30,7,shade);o(61,65,16,26,wine);
    p([[48,72],[67,49],[99,118],[80,127]],honey);
    p([[51,70],[65,51],[91,91],[75,110]],y);
    for(let i=0;i<8;i++)o(75+i*3,135-i*5,11,13,i===7?scarlet:red);
    o(89,115,5,7,wine);
    l(59,68,73,94,lemon,2);o(70,80,4,5,honey);o(70,79,2,3,toffee);
    l(75,132,95,102,'#ff8872',2);o(90,115,2,3,honey);
    if(L>1)for(let j=0;j<70;j++)r(44+rnd(139),152+rnd(34),1+rnd(6),.8,'#dbe69a22');
    r(0,0,240,28,cream);r(0,26,240,5,tan);r(0,31,240,7,shade);wood(74,24,65,12);
    doorPanels(false);
  }
  if(id.startsWith('books'))books();
  else if(id==='toys')toys();
  else if(id==='moon'||id==='play')play();
  else if(id==='barn'){
    ground();row(1,-5,-117,253,184);
    barn(39,17,151,164);
    f(105,184,21,13,ink,black);o(110,190,1.3,1.5,cream);
    for(let j=0;j<6;j++)o(117+j%3*3,187+Math.floor(j/3)*5,.9,1.4,white);
    block(84,220,30,21,y);block(113,223,16,21,blue,1);block(129,228,16,18,red,1);
  }else if(id==='hay')hay();
  else stable();
  return true;
};
