/* Jason's honey-pine TV cabinet. All coordinates refer to the open view,
   including the cropped rows. The markings live on the spines themselves. */
'use strict';
window.FarmLoftMedia=(id,k)=>{
  if(id!=='tv'&&!id.startsWith('tv-'))return false;
  const {r,line,oval,poly,frame,text,ink,cream,level,items}=k;
  const oak='#b86735',edge='#ec9951',sun='#ffd182',grain='#87422b',bay='#492633',
    ash='#312a37',black='#1b1c2a',white='#fff4d8',tan='#cc9b76',red='#c34139',
    rose='#e68b78',green='#2d7055',gold='#ffcc55',blue='#34558f',sky='#65b6ce',
    silver='#b7b6af',steel='#74737e',pale='#e6dfc9',deep='#101422';
  const fine=level>=2,tiny=level>=3,close=level>=4;
  const names=row=>FarmWilmingtonShelves[row];
  const faces=['#efe5c6',red,'#40476a','#367c80',black,tan,'#a2374f',blue];
  function plank(x,y,w,h,vertical=false){
    frame(x,y,w,h,oak,grain);
    r(x+1,y+1,w-2,2,edge);r(x+1,y+1,2,h-2,edge);
    r(x+2,y+1,w-4,1,sun);r(x+1,y+h-2,w-2,1,'#a65430');
    if(fine)for(let i=0;i<(vertical?h:w)-9;i+=9){
      const j=(i*13+7)%Math.max(1,(vertical?w:h)-5),c=i%2?'#974c2f':'#ce7940';
      if(vertical)r(x+3+j,y+i+2,1,7,c);else r(x+i+2,y+3+j,7,1,c);
    }
    if(tiny&&vertical)for(let j=y+16;j<y+h-6;j+=34){
      oval(x+w-4,j,1,2,sun);oval(x+w-4,j-1,1,2,bay);
    }
  }
  function recess(left,right,top,bottom){
    r(0,0,240,240,bay);r(0,top,240,bottom-top,'#57302e');
    r(0,top,240,13,'#392332');r(0,top,240,5,'#291929');
    poly([[0,top],[left+17,top],[left,bottom],[0,bottom]],'#6d3929');
    poly([[right-19,top],[240,top],[240,bottom],[right,bottom]],'#73372b');
    plank(0,0,left,240,true);plank(right,0,240-right,240,true);
    plank(left,0,right-left,top);plank(left,bottom,right-left,240-bottom);
  }
  function screen(x,y,w,h){
    const a=Math.round(w*.11),b=Math.round(w*.08);
    r(x+3,y+h,w-3,4,bay);frame(x+w*.31,y+h,w*.38,7,steel,ash);
    frame(x+w*.23,y+h+5,w*.54,4,silver,ash);
    frame(x,y,w,h,silver,ash,2);
    r(x+2,y+2,w-4,2,white);r(x+2,y+3,2,h-6,pale);
    r(x+w-4,y+4,2,h-6,'#939199');r(x+4,y+h-3,w-8,1,steel);
    frame(x+a-2,y+4,w-2*a+4,h-11,pale,steel);
    frame(x+a,y+6,w-2*a,h-16,black,ash);
    poly([[x+a+2,y+7],[x+w*.7,y+7],[x+w*.4,y+h*.48],[x+a+2,y+h*.58]],'#292c40');
    poly([[x+w*.69,y+h-11],[x+w-a-1,y+h*.46],[x+w-a-1,y+h-11]],'#242539');
    r(x+w*.46,y+h-7,w*.08,2,white);r(x+w-a-5,y+h-6,2,1,red);
    for(const u of [x+4,x+w-a+1])for(let j=0;j<h-12;j+=fine?2:4)r(u,y+6+j,a-6,1,'#8d8c91');
    if(fine){
      line(x+a+4,y+7,x+a+4,y+h*.44,'#44475b');
      line(x+a+4,y+8,x+w*.36,y+8,'#44475b');
      for(let i=0;i<4;i++)r(x+w*.61+3*i,y+h-6,2,1,steel);
      text('SHARP',x+w*.42,y+h-8,w*.16,5,ash);
    }
    if(tiny)text('VIZON',x+a,y+1,b*2,4,steel);
  }
  function console64(x,y,w,h){
    const u=w/80,v=h/32;
    const box=(a,b,c,d,col)=>r(x+a*u,y+b*v,c*u,d*v,col);
    const dot=(a,b,c,d,col)=>oval(x+a*u,y+b*v,c*u,d*v,col);
    box(2,5,76,25,deep);box(5,3,70,29,deep);
    box(3,5,74,20,ash);box(5,3,70,16,'#51454a');
    box(15,1,50,15,ash);box(18,0,44,2,'#625258');
    box(24,5,32,4,deep);box(25,9,30,1,steel);
    box(5,18,70,11,black);box(7,17,66,1,'#605562');
    for(const i of [12,26,54,68]){
      dot(i,24,5,5,deep);dot(i,24,4,4,steel);dot(i,24,3,2,black);
      if(fine){box(i-2,23,4,1,silver);box(i-1,25,2,1,white);}
    }
    box(6,13,11,3,steel);box(63,13,10,3,steel);
    box(36,20,8,8,deep);box(37,22,2,4,sky);box(41,22,2,4,green);
    box(39,23,2,2,red);box(34,27,2,1,red);
    if(fine)text('NINTENDO 64',x+w*.32,y+h*.35,w*.36,h*.14,cream);
    if(tiny){
      text('POWER',x+5*u,y+10*v,13*u,3*v,pale);
      text('RESET',x+62*u,y+10*v,13*u,3*v,pale);
      for(const i of [9,66])for(let j=0;j<3;j++)box(i,6+2*j,5,1,deep);
    }
  }
  function globe(x,y,s){
    oval(x,y+s*.85,s,s*.34,deep);oval(x,y+s*.7,s,s*.32,red);
    r(x-s*.9,y+s*.56,s*1.8,s*.2,green);
    oval(x,y,s,s,ash);oval(x,y,s-1,s-1,'#6c8590');oval(x,y,s-3,s-3,'#93bbbf');
    oval(x,y+s*.56,s*.73,s*.25,white);
    for(let j=0;j<3;j++){
      const w=s*(.27+.15*j),h=y+s*(j*.32-.24);
      poly([[x-w,h],[x,h-s*.52],[x+w,h]],j===1?'#477f63':green);
    }
    r(x-1,y-s*.76,3,3,gold);r(x-s*.66,y-s*.53,2,s*.46,white);
    if(fine)for(let i=0;i<8;i++)r(x+s*((i*3)%7-3)*.18,y+s*(i-3)*.16,1,1,i%2?white:rose);
  }
  function hats(x,y,w){
    for(let i=0;i<3;i++){
      const cx=x+i*2,cy=y-i*4;
      oval(cx,cy,w*.49,4,deep);oval(cx,cy-2,w*.47,3,i===2?tan:ash);
      oval(cx+2,cy-4,w*.32,6,i===2?pale:black);
      r(cx-w*.26,cy-3,w*.56,2,i===2?grain:deep);
      if(fine)r(cx-w*.16,cy-9,w*.23,1,i===2?white:steel);
    }
  }
  function row(x,y,w,h,count,palette=faces){
    r(x,y,w,h,deep);
    for(let i=0;i<count;i++){
      const left=x+Math.floor(w*i/count),a=Math.max(1,Math.floor(w*(i+1)/count)-(left-x)-1);
      const lift=(i*3+2)%4;
      r(left,y+lift,a,h-lift,palette[i%palette.length]);
      if(fine){r(left,y+lift+2,a,1,i%2?tan:white);r(left,y+h-3,a,1,steel);}
      if(tiny)r(left+1,y+lift+4,1,Math.max(1,h-lift-9),i%2?ash:pale);
    }
  }
  function tray(x,y,w,h){
    frame(x,y,w,h,black,deep,2);
    row(x+4,y+4,w-9,h-12,18,[silver,blue,sky,red,blue,red,sky,white,white,gold]);
    r(x+3,y+3,w-6,5,ash);r(x+1,y+h-10,w-2,9,'#352731');
    for(let j=x+4;j<x+w-3;j+=4){
      r(j,y+5,2,2,white);if(fine)r(j,y+h-8,2,1,tan);
    }
  }
  function cabinet(near){
    r(0,0,240,240,'#e1c3a2');
    for(let y=3;y<218;y+=9)for(let x=1+y%2*4;x<240;x+=9)r(x,y,2,1,'#b78868');
    r(0,207,240,33,'#c09a78');r(0,206,240,3,'#f1d5ac');
    if(near){
      r(0,0,240,240,'#875135');r(11,0,216,240,bay);
      plank(0,0,13,240,true);plank(227,0,13,240,true);
      plank(10,94,220,10);plank(10,170,220,10);
      screen(29,1,181,84);
      tray(37,182,162,55);
      hats(179,126,72);globe(41,143,21);console64(82,116,131,52);
      return;
    }
    oval(122,218,112,9,'#956c58');
    r(21,30,201,183,bay);
    for(const x of [18,60,181,219])plank(x,27,7,185,true);
    plank(15,208,214,10);plank(18,24,48,6);plank(181,24,45,6);
    for(let i=0;i<5;i++){
      const y=35+i*34;
      const cols=[[ash,pale,black,deep,blue],[pale,white,blue,sky,pale,ash,black,pale,red],
        [ash,red,silver,pale,black],[black,ash,black,black,blue,red,white],[black,blue,ash,'#486d99']][i];
      row(26,y,33,27,cols.length,cols);plank(23,y+27,40,6);
      if(i>1)row(188,y,30,27,7,[steel,silver,silver]);
      else {frame(191,y+12,23,12,i?black:blue,ink);r(194,y+15,13,2,gold);r(189,y+24,28,3,red);}
      plank(185,y+27,36,6);
    }
    oval(41,15,14,9,grain);oval(40,14,12,8,'#cf9670');r(32,5,14,4,oak);
    r(34,6,10,2,grain);r(31,12,3,4,sun);
    plank(65,80,118,7);screen(69,12,110,59);
    r(67,88,114,44,'#73402d');line(98,88,101,124,ash);
    hats(154,104,40);globe(83,116,12);console64(105,105,69,27);
    plank(64,133,120,7);tray(76,142,92,28);plank(64,171,120,7);
    frame(69,185,50,22,pale,ash);r(70,192,48,2,red);r(74,196,7,5,blue);
    frame(116,188,35,19,steel,ash);r(117,190,33,4,silver);r(113,183,40,5,red);
    row(153,182,28,25,5);if(tiny)text('POSTAL SERVICE',82,196,35,4,blue);
    oval(76,225,39,9,'#aa7e67');oval(68,223,26,10,pale);
    oval(51,219,16,6,'#dfc4ac');oval(93,225,14,6,'#936357');
    oval(115,232,26,6,'#644147');oval(113,230,24,6,'#963942');
  }
  const {vtext}=k;
  // Each joint is the actual division between cases, not an equal-width grid.
  const tapes={
    'tv-top':[[46,81,115,151,173,207],[black,pale,black,deep,'#234180'],[cream,ash,cream,ash,gold]],
    'tv-dvd':[[32,49,69,90,109,128,148,169,192,215],
      [white,pale,'#32528a','#22669b',white,black,ash,pale,red],[red,ash,white,white,red,sky,white,oak,white]],
    'tv-tapes':[[27,61,95,128,164,200],[black,'#902824',black,black,deep],[white,pale,ash,ash,ash]],
    'tv-discs':[[36,70,81,91,101,111,143,175,216],[black,black,black,black,black,'#27366d',red,pale],
      [ash,white,white,white,white,gold,gold,'#7e2531']],
    'tv-vhs':[[53,109,159,201,236],[ash,'#3e3062','#2c2848','#214c76'],[gold,gold,'#f7c86c',cream]]
  };
  function spines(){
    const [joints,colors,tones]=tapes[id],video=id==='tv-vhs',dvd=id==='tv-dvd';
    const base=video?224:213;
    recess(Math.max(8,joints[0]-10),Math.min(231,joints.at(-1)+8),14,base);
    if(video)poly([[46,71],[90,12],[240,12],[240,71]],grain);
    for(let i=0;i<colors.length;i++){
      const x=joints[i],w=joints[i+1]-x,y=video?48+i*5:dvd?30-i:26+(3*i%7),h=base-y;
      const slot=id==='tv-top'&&i>=3?(i===3?-1:3):i;
      const name=items[slot]?.split(' · ')[0],tone=tones[i],col=colors[i];
      if(video){
        poly([[x,y],[x+29,13],[x+w+27,13],[x+w,y]],tan);
        poly([[x+4,y],[x+32,15],[x+w+23,15],[x+w-4,y]],pale);
        if(fine)line(x+9,y-1,x+36,16,cream,2);
      }
      frame(x,y,w,h,col,deep);r(x+1,y+2,1,h-4,'#fff8de60');
      r(x+2,y+1,w-4,2,'#fff9d785');r(x+w-3,y+3,2,h-4,'#19142250');
      r(x+1,base-4,w-2,3,'#15132599');
      if(!name)continue;
      let label=name,start=y+27,end=base-22,mark='VHS',markTone=tone;
      if(id==='tv-top'){
        if(i===1){
          frame(x+1,95,w-2,40,black,ash);text('T-120',x+2,105,w-4,15,sky);
          if(fine)text('DIGITECH',x+3,82,w-6,8,ink);
          text('VIDEO',x+2,142,w-4,8,ash);text('CASSETTE',x+2,152,w-4,8,ash);
          label='';
        }else if(i===4){
          r(x+1,y+2,w-2,90,black);r(x+1,y+1,w-2,23,pale);
          oval(x+16,y+7,3,3,black);line(x+16,y+9,x+15,y+16,black,4);
          line(x+14,y+10,x+26,y+12,black,2);line(x+11,y+21,x+16,y+15,black,3);line(x+16,y+15,x+22,y+22,black,3);
          vtext('WORKOUT',x+3,y+28,w-12,59,white);start=y+98;end=207;mark='';
          if(tiny)vtext('BASIC',x+w-8,y+30,5,46,gold);
        }else{
          label='FUJI';start=y+12;end=90;
          for(let j=0;j<6;j++)r(x+5+(j*5)%15,95+j*7,11,15,[red,gold,sky,blue,green,sky][j]);
          text('HQ',x+4,150,w-8,15,cream);text('T-120',x+3,174,w-6,12,pale);
          if(tiny)text('HIGH QUALITY',x+2,166,w-4,5,pale);
        }
      }else if(dvd){
        mark='DVD';
        r(x+2,y+4,w-4,17,[red,tan,blue,sky,red,ash,black,sky,black][i]);
        if(fine)text(['DVD','FIT','BBC','DVD','SURF','LIVE','TV','DVD','PIXAR'][i],x+2,y+8,w-4,7,white);
        if(i===1)label=fine?'HATHA & FLOW YOGA FOR BEGINNERS':'YOGA';
        if(i===2)label='LAST OF THE SUMMER WINE';
        if(i===5)label=fine?'PEARL JAM  LIVE AT THE GARDEN':'PEARL JAM';
        if(i===6)label=tiny?'911 IN PLANE SITE  DIRECTORS CUT':name;
        if(i===7){oval(x+11,y+13,7,9,ash);oval(x+11,y+12,5,6,white);r(x+10,y+12,3,2,oak);}
      }else if(id==='tv-tapes'){
        if(!i){
          for(let j=0;j<12;j++)r(x+2,y+7+j*10,w-4,4,steel);
          r(x+9,y+10,w-18,112,steel);text('HS',x+5,164,w-10,13,gold);
          text('T-120',x+3,178,w-6,10,pale);start=y+14;end=y+116;
        }else if(i===1){
          label='TDK';start=y+9;end=88;
          vtext('VHS',x+10,96,w-14,38,tan);vtext('160 MIN',x+11,146,w-15,45,cream);
          if(tiny)vtext('SUPERIOR QUALITY',x+3,96,6,84,pale);
        }else{
          const b=i===2;
          for(let j=0;j<6;j++)r(x+3,(b?151:34)+j*8,w-6,3,steel);
          frame(x+3,b?29:85,w-6,b?115:124,pale,ash);
          oval(x+w/2,b?163:72,8,8,blue);oval(x+w/2,b?166:75,8,5,red);
          oval(x+w/2,b?168:77,6,3,gold);
          mark='';start=b?38:100;end=b?136:203;
          if(!b)text('SCOTCH',x+4,87,w-8,9,ink);
        }
      }else if(id==='tv-discs'){
        if(!i){r(x+7,68,w-14,135,pale);label='';text('TDK',x+9,190,w-18,6,ash);mark='';}
        if(i>0&&i<5){
          vtext('SURVIVOR',x+2,53,w-4,62,'#54a68c');
          label=fine?'SEASON 1  DISC '+i:'DISC '+i;start=121;end=190;mark='DVD';
          oval(x+w/2,41,3,3,white);oval(x+w/2,41,1,1,black);
        }
        if(i===5){mark='DVD';label='SURVIVOR';end=135;if(fine)vtext('SEASON ONE',x+8,139,w-16,49,pale);}
        if(i===6){r(x+1,y+3,w-2,88,black);vtext('WORKOUT',x+7,y+9,w-14,68,white);start=121;end=206;mark='';}
        if(i===7){
          r(x+4,62,w-8,42,'#ae766b');oval(x+19,80,13,16,ash);oval(x+18,84,10,14,'#da9274');
          r(x+12,81,3,2,ash);r(x+21,81,3,2,ash);r(x+15,91,6,1,red);
          text('LIVE',x+5,43,w-10,12,ink);start=108;
        }
      }else if(video){
        r(x+2,y+3,w-4,19,'#19173380');r(x+2,base-42,w-4,37,'#1f1729a0');
        text(i?'VIDEO':'FOX',x+5,y+6,w-10,11,white);end=base-45;
        for(let j=0;j<3;j++)oval(x+w/2+(j-1)*7,base-32+(j%2)*3,4,5,[tan,grain,oak][j]);
        if(tiny)text(i?'HOME VIDEO':'FAMILY FEATURE',x+2,y+18,w-4,6,pale);
      }
      if(label)vtext(label,x+4,start,w-8,end-start,tone);
      if(mark)text(mark,x+3,base-17,w-6,10,markTone);
      if(fine&&w>15)for(let j=0;j<4;j++)r(x+w-4,y+8+(i*21+j*33)%120,2,2,'#fff3cf77');
      if(close&&w>15)for(let j=0;j<7;j++)r(x+4+j*2,base-6,1,2+j%2,steel);
    }
  }
  function games(){
    r(0,0,240,240,grain);plank(0,188,240,52);
    frame(2,8,237,209,'#261e29',deep,4);
    poly([[0,34],[23,13],[222,17],[240,93],[230,189],[5,167]],black);
    const at=FarmShelfFocus[id].map(([x])=>Math.round(x*240));
    const colors=[pale,blue,sky,ash,'#265e96',black,blue,blue,white,pale,white,black,
      '#d3892b',ash,white,black,'#8f4682','#3c82ba'];
    const fronts=[green,rose,oak,white,edge,red,white,white,red,ash,red,gold,green,white,ash,white,gold,white];
    // The stand-alone VHS has a paper sleeve unlike the narrow black cases.
    frame(13,55,16,120,steel,black);r(15,56,11,115,silver);
    for(let i=0;i<at.length;i++){
      const x=i?Math.floor((at[i-1]+at[i])/2):29,w=(i===17?237:Math.floor((at[i]+at[i+1])/2))-x;
      const y=68+Math.floor(i*1.4),h=119;
      poly([[x,y],[x-16,22+i],[x+w-15,22+i],[x+w,y]],i?ash:silver);
      line(x-16,22+i,x,y,deep);if(fine)line(x-14,22+i,x+1,y-2,steel);
      frame(x,y,w,h,i===3?red:black,deep);
      r(x+1,y+37,w-2,h-38,colors[i]);
      if(i){
        r(x+1,y+3,w-2,10,white);r(x+w/2-1,y+4,2,6,red);r(x+w/2-2,y+10,4,1,blue);
        if(fine)vtext(tiny?'PLAYSTATION 2':'PS2',x+1,y+14,w-2,22,cream);
        else r(x+w/2,y+18,1,13,white);
      }else if(fine)text('BASF',x+1,y+25,w-2,11,cream);
      const title=i?items[i].split(' · ')[0].replace('…',''):'CLEGG REUNION  AUG 92';
      if(fine)vtext(title,x+1,y+40,w-2,65,fronts[i]);
      else for(let n=0;n<5;n++){
        r(x+2,y+43+n*10,w-4,5+n%2,fronts[i]);
        r(x+3,y+46+n*10,1,3,colors[i]);
      }
      if(close)r(x+1,y+108,w-2,1,steel);
    }
    poly([[2,179],[238,203],[236,230],[2,208]],'#3b2a2e');
    line(3,178,237,202,black,3);line(3,208,235,229,deep,2);
    for(let x=4;x<233;x+=4){
      r(x,181+x*.1,2,1,tan);if(fine)r(x,204+x*.09,2,1,tan);
    }
  }
  function snes(){
    r(0,0,240,240,bay);
    for(let i=0;i<7;i++){
      const x=[10,39,65,94,124,153,181][i],y=[39,25,17,8,3,0,-5][i],w=[29,26,29,30,29,28,35][i];
      const body=[silver,'#cdc5bb',pale,silver,'#a99d8e','#a69987','#928878'][i];
      poly([[x,y+146],[x+w,y+130],[x+w+20,222],[x+12,246]],steel);
      frame(x,y,w,165,body,ash);
      r(x+2,y+3,2,156,pale);r(x+w-3,y+3,2,157,steel);
      r(x+2,y+160,w-4,3,steel);
      frame(x+9,y+6,w-13,136,black,ash);
      r(x+10,y+9,w-15,2,i>=4?red:'#916986');
      vtext(items[i].split(' · ')[0],x+11,y+14,w-17,122,i>=4?sky:cream);
      if(fine)for(const py of [y+17,y+117]){
        frame(x+3,py,5,18,body,steel);r(x+4,py+2,1,15,pale);
      }
      if(tiny&&i===4)vtext('DIDDY’S KONG QUEST',x+4,y+39,5,76,ink);
      poly([[x,y+163],[x+w,y+163],[x+w+16,y+235],[x+16,y+235]],body);
      line(x,y+163,x+16,y+235,ash,2);line(x+w/2,y+164,x+w/2+16,y+235,steel);
      if(close)line(x+2,y+164,x+18,y+235,white);
    }
    poly([[0,0],[180,0],[0,36]],grain);poly([[0,0],[154,0],[0,30]],edge);
    poly([[216,0],[240,0],[240,131]],oak);
  }
  function stack(){
    // Pull the pair of horizontal SNES cartridges forward on the upper tap.
    const pair=id==='tv-stack';
    recess(20,220,9,228);
    for(let i=0;i<7;i++){
      const x=37+i*23,y=102-i;
      frame(x,y,23,224-y,silver,ash);r(x+1,y+3,3,217-y,pale);
      r(x+13,y+1,9,219-y,'#908e91');r(x+12,y+7,1,207-y,steel);
      r(x+2,y+2,18,3,pale);r(x+2,219,9,4,ash);
      if(i===5){
        r(x+2,125,15,19,'#967d67');r(x+4,128,14,12,'#baa58c');r(x+6,126,6,9,'#827566');
      }
      if(fine)for(let j=0;j<4;j++)r(x+1,y+13+j*3,19,1,steel);
      if(tiny)r(x+16,y+35,1,74,silver);
    }
    if(pair){
      r(0,0,240,240,'#1e152593');
      oval(120,177,112,14,deep);
      for(let i=1;i>=0;i--){
        const x=6+i*9,y=24+i*76;
        frame(x,y,220,76,steel,black,3);r(x+4,y+3,212,54,silver);
        r(x+5,y+5,209,3,pale);r(x+5,y+56,210,4,ash);
        frame(x+23,y+4,174,47,deep,ash,2);
        r(x+26,y+7,168,6,i?green:red);
        const [title,sub]=names(i?'tv-snes':'tv-stack')[i?4:0].split(' · ');
        text(title,x+27,y+15,166,15,sky);text(sub,x+27,y+33,166,11,cream);
        for(const u of [x+8,x+200]){
          frame(u,y+37,12,11,silver,steel);
          if(fine)for(let j=0;j<3;j++)r(u+2+j*3,y+39,1,6,pale);
        }
        if(tiny){r(x+3,y+64,213,1,pale);r(x+9,y+67,205,2,ash);}
        if(close)for(let j=0;j<11;j++)r(x+32+j*15,y+8,4,3,gold);
      }
      return;
    }
    for(let i=1;i>=0;i--){
      const x=31+i*5,y=24+i*38;
      frame(x,y,169,40,steel,ash,2);r(x+3,y+2,161,28,silver);r(x+3,y+2,161,3,pale);
      r(x+3,y+29,161,2,ash);
      frame(x+22,y+1,122,26,black,ink);r(x+24,y+3,118,3,i?green:red);
      const title=i?names('tv-snes')[4]:names('tv-stack')[0];
      text(title.split(' · ')[0],x+25,y+6,116,10,sky);
      if(fine)text(title.split(' · ')[1],x+25,y+18,116,7,cream);
      for(const u of [x+9,x+149]){
        frame(u,y+20,9,6,silver,steel);
        if(tiny)for(let j=0;j<3;j++)r(u+2+j*2,y+22,1,3,pale);
      }
      if(close)r(x+3,y+34,161,1,silver);
    }
  }
  // The edge of each cart is unlabelled. Slide it out to reveal a bespoke
  // landscape under its title, keeping the damaged sixth label recognisable.
  function cartridge(i){
    const bg=['#347db0','#702f85','#1d4b80','#582844','#164b54','#363172','#291d49'][i];
    const accent=[sky,rose,red,sun,'#91c656',gold,'#ca72bc'][i];
    stack();r(0,0,240,240,'#140e2194');
    oval(120,218,108,13,'#29192a99');
    // Moulded shoulders, guide slots and the recessed label.
    for(const [pad,c] of [[0,ink],[2,steel],[4,silver]]){
      r(14+pad,42+pad,212-2*pad,180-2*pad,c);
      for(let j=1;j<=9;j++)r(14+j*8+pad,42+pad-j*3,212-j*16-2*pad,4,c);
    }
    r(88,19,64,2,pale);r(18,46,3,169,pale);r(218,45,4,173,'#948f94');
    r(21,213,197,5,'#958e92');r(21,212,197,1,pale);
    for(const x of [38,196]){
      r(x,45,5,167,steel);r(x+5,46,2,166,pale);
      const a=x===38?18:201;
      r(a,73,21,8,steel);r(a,80,21,2,pale);
      if(fine){
        r(a,73,20,2,ash);r(x+2,46,2,165,'#8d8791');
        for(let n=0;n<6;n++)r(a+4,99+n*5,13,2,'#938f94');
      }
      if(tiny)for(let n=0;n<6;n++)r(a+4,101+n*5,13,1,pale);
    }
    frame(49,48,142,143,pale,steel,2);frame(51,51,138,137,bg,black,2);
    const burst=(x,y,c)=>{r(x-2,y,5,1,c);r(x,y-3,1,7,c);};
    if(i===0||i===3||i===4){
      // Daybreak over rolling hills, sunset over rooftops or forest canopy.
      oval(162,118,15,22,accent);
      for(let n=0;n<4;n++)r(53,129+n*8,134,8,[accent,green,bg,deep][n]);
      for(let n=0;n<11;n++){
        const x=53+n*12,y=114+(n*23)%31;
        if(i===3){
          r(x,y,13,163-y,deep);r(x+4,y-5,5,6,deep);
          if(fine)for(let v=y+6;v<156;v+=7)r(x+3,v,3,3,(v+n)%2?sun:rose);
        }else if(i===4){
          r(x+6,y,3,163-y,deep);
          for(let u=0;u<3;u++)oval(x+7,y+9*u,6,10,[accent,green,deep][u]);
        }else{
          r(x,y+10,13,154-y,green);oval(x+7,y+10,6,10,green);
          if(fine)r(x+6,y+4,2,8,accent);
        }
      }
    }else if(i===2){
      poly([[53,112],[187,112],[187,164],[53,164]],green);
      poly([[111,112],[129,112],[181,165],[59,165]],ash);
      for(let j=0;j<3;j++)r(119-j,114+j*16,2+j*2,6+3*j,white);
      for(let n=0;n<16;n++)for(let j=0;j<2;j++)r(56+n*8,55+j*10,8,10,(n+j)%2?ink:white);
    }else if(i===6){
      for(let n=0;n<7;n++)line(120,109,54+22*n,163,blue);
      for(const y of [119,125,134,147,163])r(53,y,134,2,accent);
      oval(120,119,16,22,sun);for(let y=118;y<145;y+=5)r(103,y,35,2,bg);
    }else{
      for(let n=0;n<14;n++){
        const x=60+n*19%120,y=119+n*13%39;
        if(i===1)r(x,y,5,7,[gold,sky,rose][n%3]);else burst(x,y,accent);
      }
      if(i===5)for(let n=0;n<4;n++)line(138+n*4,146,163+n*4,116,[red,rose,gold,white][n],2);
    }
    if(fine)for(let n=0;n<8;n++)burst(58+n*17,58+n*11%9,n%2?white:accent);
    if(tiny)for(let n=0;n<13;n++)r(54+n*10,108+n*7%8,1,1,cream);
    // Keep the title as the top layer, including when zoomed all the way in.
    const name=items[i];
    for(const [dx,dy,c] of [[2,3,deep],[0,0,cream]])text(name,56+dx,79+dy,128,26,c);
    r(53,164,134,22,deep);r(54,164,132,2,accent);
    text('NINTENDO 64',59,170,70,12,white,'left');
    if(fine){
      for(let n=0;n<4;n++)r(154+n*7,170,6,11,[blue,green,red,gold][n]);
      poly([[115,197],[126,197],[120,205]],steel);
    }
    if(tiny){
      for(let n=0;n<8;n++)r(49+n*18,44,.8,3,steel);
      for(let n=0;n<3;n++)r(53+n*36,53,25,.7,'#ffffff52');
    }
    if(i===5){
      r(19,54,12,16,'#6d5c54');r(205,179,12,19,'#78665e');
      poly([[82,125],[95,117],[124,118],[118,126],[129,131],[109,145],[100,140],[92,145]],'#b99b78');
      if(tiny)for(let n=0;n<12;n++)r(95+n*2,124+n*5%12,2,2,'#debf98');
    }
    if(close){
      for(let n=0;n<18;n++)r(58+n*7,210,.5,.8,steel);
      for(let n=0;n<10;n++)r(65+11*n,168,.6,1,accent);
      for(let n=0;n<8;n++)line(24+n*26,185+n%3,26+n*26,181+n%3,'#ffffff4a',.5);
    }
  }
  if(id==='tv-n64'&&k.cart>=0)cartridge(k.cart);
  else if(id==='tv'||id==='tv-centre')cabinet(id==='tv-centre');
  else if(tapes[id])spines();
  else if(id==='tv-ps2')games();
  else if(id==='tv-snes')snes();
  else if(id==='tv-stack'||id==='tv-n64')stack();
  else return false;
  return true;
};
