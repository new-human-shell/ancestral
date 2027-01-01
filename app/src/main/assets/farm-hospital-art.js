/* New Hanover. The atrium looks out over the Cape Fear. */
'use strict';
window.FarmHospitalArt=(()=>{
  const ink='#273046',navy='#214455',teal='#216463',jade='#379587',mint='#8dd6b6',sky='#83cfd3',
    white='#fff9d7',ivory='#fae8ba',gold='#ffcc62',amber='#d68646',plum='#59364a',wood='#915339',
    sea='#4ca9c1',rose='#e46159',shadow='#37425c42',wall='#f4d8ac';
  // Ward ID photos double as tiny figures at each station. Keep the eyes
  // on the same row and the silhouette inside the 31-pixel desk crop.
  function wardPhoto(canvas,i){
    const {r,e,line,box,f}=FarmPlacesArt.kit(canvas);
    const [back,skin,shade,hair,sheen,scrubs,trim]=[
      [gold,'#ffbd86','#d87c59','#66374a','#b0666a','#fcffff',navy], // Anita Handy
      [mint,'#ae6049','#763847','#412538','#784550','#4ba99a',teal], // Ophelia
      ['#a6d8e7','#ffce9c','#df835b','#985042','#e68a55','#6563b4','#413c7b'], // Mona
      ['#ffc880','#d4875b','#ac544b','#293041','#51587b','#3987bd','#244a79'], // Jackie
      ['#fac2a5','#935244','#5b3040','#adc2cf','#fbf5dc','#247786',navy], // Anita Johnson
      ['#abbce6','#f3bd84','#ba6d56','#b97b44','#ffe693','#ae4463','#753859'], // Rhoda
      ['#edbcdf','#d58558','#a3483f','#3e2a41','#80506a','#4774ab','#324070'] // Felicia
    ][i];
    r(0,0,40,44,navy);r(2,2,36,40,back);r(2,28,36,14,'#69364642');
    for(let x=2;x<38;x+=4)r(x,28,2,14,'#fff6bc42');
    function lock(x,y,w,h){
      e(x,y,w,h,ink);e(x,y,w-1,h-1,hair);
    }
    if(i===0){
      lock(26,8,8,7);line(23,4,28,4,sheen);r(28,5,2,1,sheen);
    }else if(i===1){
      lock(19,10,10,9);
      for(const [x,y] of [[12,8],[17,6],[21,6],[26,8],[9,12],[28,12]]){
        e(x,y,4,4,hair);r(x-2,y-2,3,2,sheen);
      }
    }else if(i===2){
      // Turned-out ends of an auburn bob.
      for(const x of [9,29])lock(x,24,5,10);
    }else if(i===4){
      lock(10,15,6,7);lock(27,10,6,6);
    }else if(i===5){
      lock(10,10,6,6);lock(28,11,5,6);
    }else if(i===6){
      lock(30,21,5,12);lock(29,11,5,6);
      r(31,7,3,3,rose);r(31,11,4,3,rose);
    }
    lock(19,17,i===3?13:14,13);
    e(19,43,17,11,ink);e(19,43,15,10,trim);e(19,44,14,10,scrubs);
    r(15,29,9,8,ink);r(16,30,7,6,shade);
    f([[13,34],[26,34],[19,41]],trim);f([[16,34],[23,34],[19,38]],skin);
    for(const x of [7,31]){
      e(x,22,3,4,ink);e(x,22,2,3,skin);r(x-1,25,2,i===1?4:2,i===4?white:gold);
    }
    const width=i===2||i===4?11:10,chin=i===3?10:11;
    e(19,22,width+1,chin+1,ink);e(19,22,width,chin,shade);
    e(19,21,width,chin,skin);e(17,21,width-2,chin-1,'#ffffff11');
    switch(i){
      case 0:
        e(13,12,7,4,hair);e(24,10,6,4,hair);r(8,11,3,6,hair);
        line(9,10,15,7,sheen,2);line(25,9,31,14,gold);r(30,13,2,1,white);
        break;
      case 1:
        e(19,11,11,4,hair);
        for(let j=0;j<5;j++)e(10+j*4,13-j%2,2,3,hair);
        line(10,10,16,8,gold);r(16,8,7,1,gold);line(23,8,28,10,gold);
        break;
      case 2:
        e(19,11,11,5,hair);r(8,13,3,9,hair);r(28,13,3,9,hair);
        r(11,12,15,4,hair);r(12,10,3,4,sheen);r(16,9,2,4,sheen);
        line(26,11,28,15,white);r(26,13,3,1,gold);
        break;
      case 3:
        e(14,10,8,5,hair);f([[8,11],[11,19],[26,8]],hair);
        line(9,12,14,9,sheen,2);line(15,11,19,8,sheen);
        line(26,10,29,17,sheen);r(29,16,2,3,sheen);
        break;
      case 4:
        e(23,10,9,5,hair);e(12,10,6,5,hair);
        e(10,14,4,4,hair);e(17,12,5,4,hair);
        line(8,11,12,8,sheen,2);line(14,11,20,7,sheen,2);r(22,6,4,2,sheen);
        break;
      case 5:
        e(24,11,8,5,hair);e(13,10,7,4,hair);line(12,9,8,17,hair,3);
        line(18,8,24,11,sheen,3);line(14,7,9,10,sheen,2);r(25,12,4,2,sheen);
        break;
      case 6:
        e(17,9,10,5,hair);e(11,13,5,4,hair);r(8,14,2,7,hair);
        f([[19,8],[25,12],[30,21],[30,10]],hair);
        line(10,12,16,7,sheen,2);line(11,14,16,10,sheen);
        break;
    }
    const frames=i===0||i===4||i===5;
    for(const x of [13,25]){
      const sign=x<19?-1:1,eye=x-sign;
      if(frames){
        box(x-4,18,9,7,'#fff6d7',i===5?'#882e50':ink);
        r(x-4,18,9,2,i===5?'#b73550':plum);
        if(i===5)r(x+sign*4-1,17,3,2,plum);
      }else{
        r(x-2,20,5,4,'#fff5d6');r(x-2,19,5,1,ink);r(x+sign*3,19,1,2,ink);
      }
      r(eye-1,20,3,4,ink);r(eye-1,20,1,2,white);
      line(x-2,16+(i===3&&x<19?-1:0),x+2,16,i===4?white:hair);
      if(i===4){r(x-2,26,4,1,shade);r(x+sign*4,24,1,1,shade);}
      else if(i===2){r(x-2,25,1,1,shade);r(x,26,1,1,shade);r(x+2,25,1,1,shade);}
      else r(x-2,25,4,1,'#e756605f');
    }
    if(frames)r(17,20,5,1,ink);
    r(19,24,1,2,shade);r(18,26,2,1,shade);
    r(16,28,7,1,i===0?plum:'#703044');
    if(i===1||i===5){r(16,29,7,1,white);r(17,30,5,1,'#842d4c');}
    else if(i>0){r(22,27,1,1,plum);r(16,27,1,1,plum);r(17,29,5,1,'#ec7963');}
    else r(17,29,5,1,'#dc7561');
    // White jacket and brass nameplate for the charge nurse.
    for(const sign of [-1,1]){
      line(19+sign*7,33,19,42,i===0?navy:white,2);
      line(19+sign*8,34,19,43,trim);
    }
    if(i===0){
      r(8,37,2,4,navy);r(8,37,2,1,gold);r(7,41,6,1,navy);
      box(24,37,9,5,gold,navy,white);r(26,39,5,1,wood);
    }else{
      box(25,37,7,6,white,navy,gold);r(27,40,3,1,teal);
      if(i===3||i===6){
        r(10,34,1,5,ink);line(10,39,14,41,ink);e(14,41,2,2,ink);e(14,41,1,1,white);
      }
    }
  }
  // Eyeglasses, a bun, a pen behind one ear and a hospital lanyard.
  function portrait(canvas,f,nurseIndex=0){
    if(f.id==='head')return wardPhoto(canvas,nurseIndex);
    const {r,e,line,box}=FarmPlacesArt.kit(canvas),hair=[plum,wood,'#66374a','#522739','#4c464a'][['lobby','heart','head','body','mind'].indexOf(f.id)];
    const skin=f.id==='body'||f.id==='heart'?'#d7875e':'#ffbd86';
    r(0,0,40,44,navy);r(2,2,36,40,f.color);r(2,28,36,14,amber);
    for(let x=2;x<38;x+=4)r(x,28,2,14,'#ffc67d');
    e(26,8,9,7,ink);e(26,7,7,5,hair);r(25,3,5,1,'#ffffff44');
    e(19,18,14,14,ink);e(19,17,13,12,hair);
    e(19,43,17,11,ink);e(19,43,15,10,teal);r(8,37,23,7,jade);
    r(15,29,9,8,ink);r(16,30,7,6,'#d87c59');
    for(const x of [7,31]){e(x,22,3,4,ink);e(x,22,2,3,skin);r(x-1,25,2,3,gold);}
    e(19,22,11,12,ink);e(19,22,10,11,skin);e(17,22,8,10,'#ffffff19');
    e(13,12,7,4,hair);e(24,10,6,4,hair);r(8,11,3,6,hair);
    line(9,10,15,7,'#ffffff42',2);line(25,9,31,14,gold);
    for(const x of [13,24]){
      box(x-4,18,9,7,'#fff6d7',ink);r(x-4,18,9,2,plum);
      r(x-1,20,3,4,ink);r(x-1,20,1,1,white);r(x-2,16,4,1,hair);
      r(x-2,26,4,1,'#e76661');
    }
    r(17,20,3,1,ink);r(19,24,1,2,wood);r(16,28,7,1,plum);r(17,29,5,1,plum);r(18,29,3,1,rose);
    for(const i of [-1,1]){line(19+i*7,33,19,42,white,2);line(19+i*8,34,19,43,navy);}
    box(25,37,7,6,white,navy,gold);r(27,40,3,1,teal);
  }
  function room(f,t){
    const w=300,h=214,targets=[],blocks=[],spawn={x:150,y:142,face:'up'};
    const layer=document.createElement('canvas');layer.width=w;layer.height=h;
    const a=FarmPlacesArt.kit(layer),{r,e,line,box,text}=a;
    const accent=f.color,lobby=f.id==='lobby',title=lobby?'NEW HANOVER':f.name.toUpperCase();
    const trimmed=(x,y,len)=>{r(x,y,len,7,wood);r(x,y,len,2,gold);r(x,y+2,len,2,amber);r(x,y+6,len,1,ink);};
    // Inlaid floor, wayfinding stripe, brass grilles at both ends.
    r(0,0,w,h,navy);
    for(let j=0;j<11;j++)for(let i=0;i<16;i++){
      const x=i*20,y=74+j*13;
      r(x,y,20,13,'#bba480');r(x,y,19,12,(i+j)%2?'#e5d6aa':'#efdeb6');
      r(x,y,19,1,'#fff2c8');r(x,y,1,11,'#fae6c2');
      if((i*5+j*7)%11===3)r(x+3,y+3,7,1,'#bca78052');
    }
    for(const x of [0,292]){r(x,74,8,140,ink);r(x+1,74,5,140,teal);}
    for(const x of [119,177]){r(x,73,4,138,teal);r(x+1,74,2,136,accent);}
    r(6,75,288,8,shadow);
    // Hardwood walls and high panes above reception.
    r(0,0,w,74,wall);
    for(let i=1;i<300;i+=8)r(i,3,1,68,'#e6bf8d');
    for(const x of [9,201]){
      box(x,7,90,47,ink,navy,gold);
      for(let i=0;i<34;i++)r(x+2,10+i,86,1,(t.night?['#293757','#484879','#775779','#bc7d78']:['#69bbd4','#8dd9e4','#bde3d7','#ffe0a3'])[Math.floor(i/9)]);
      e(x+65,20,6,6,white);if(t.night)e(x+62,18,5,5,'#484879');
      for(let i=0;i<16;i++){
        const u=x+2+i*5,y=31+FarmArt.noise(x,i)%9;
        r(u,y,6,44-y,navy);r(u+1,y,3,44-y,'#ffffff20');
        r(u+1,y+2,2,1,t.night?gold:sky);
      }
      r(x+2,43,86,9,t.night?navy:sea);
      for(let i=0;i<23;i++)r(x+4+FarmArt.noise(i,x)%77,44+i%8,3+(i%3),1,i%2?mint:'#ffffff62');
      for(let i=0;i<3;i++){const u=x+10+i*7,v=18+(i%2)*4;line(u,v,u+2,v+2,navy);line(u+2,v+2,u+4,v,navy);}
      for(const u of [x+28,x+58]){r(u,9,4,43,ink);r(u+2,9,1,43,'#57929b');}
      trimmed(x-2,53,94);
    }
    r(0,60,300,15,teal);
    for(let x=0;x<300;x+=8){r(x,61,1,12,navy);r(x+1,61,1,12,jade);}
    r(0,71,300,5,navy);trimmed(0,0,300);
    // Lift enclosure, brass cladding and floor annunciator.
    box(103,5,94,73,teal,ink,mint);
    for(const x of [104,185]){
      box(x,13,11,65,wood,ink,ivory);r(x+2,16,4,60,amber);r(x+2,18,1,54,gold);
      box(x,28,11,16,gold,plum,white);r(x+2,31,7,9,white);r(x+5,30,1,11,amber);
    }
    box(116,22,68,57,ink,plum,accent);
    for(const x of [120,151]){
      r(x,26,30,48,'#64748a');r(x+2,26,26,48,'#a1adba');
      r(x+3,27,2,46,'#d6d9ce');r(x+21,27,4,46,'#8496ab');
      for(let j=0;j<26;j++)r(x+2+j,48-j/2,1,6,'#ffffff38');
      r(x,72,29,2,navy);
    }
    box(134,33,32,12,ink,plum);text(150,36,'LIFT',gold);
    box(110,5,80,15,navy,ink,gold);text(150,10,title,accent);
    box(139,19,22,11,ink,wood);text(150,22,f.n,accent);
    box(184,50,9,15,ink,plum,gold);e(188,55,2,2,gold);e(188,61,2,2,white);
    r(118,76,64,4,ink);for(let x=119;x<181;x+=3)r(x,77,2,2,gold);
    box(120,80,60,11,teal,navy,mint);text(150,83,'ELEVATOR',white);
    function pot(x,y){
      e(x+2,y,10,3,shadow);box(x-6,y-10,13,11,wood,ink);r(x-4,y-9,6,8,amber);box(x-8,y-12,17,5,amber,plum,ivory);
      for(const i of [-1,1])for(let j=0;j<3;j++){
        line(x,y-13,x+i*(10-j*4),y-16-j*5,teal,2);
        e(x+i*(10-j*4),y-17-j*5,4,3,teal);r(x+i*(10-j*4)-2,y-19-j*5,5,2,j===1?mint:'#9ac972');
      }
    }
    for(const x of [105,195])pot(x,85);
    function plaque(x,y,str){
      const n=Math.max(52,str.length*4+15);
      box(x-n/2,y,n,14,navy,ink,accent);text(x,y+5,str.toUpperCase(),white);
      for(const d of [-1,1])r(x+d*(n/2-4),y+6,2,2,gold);
    }
    function chairs(x,y){
      r(x-3,y-5,61,10,shadow);
      for(let j=0;j<3;j++){
        const u=x+j*19;
        r(u+1,y-3,2,6,ink);r(u+15,y-3,2,6,ink);
        box(u,y-22,18,18,teal,navy,mint);
        box(u+1,y-20,16,11,jade,teal,mint);box(u,y-10,18,9,jade,ink,sky);
        r(u+2,y-8,14,4,mint);r(u-1,y-12,3,9,wood);r(u-1,y-12,3,2,gold);
      }
    }
    // Rotating departments share the same room plan, including access to every counter.
    plaque(52,38,f.left);
    box(20,57,66,34,wood,ink,gold);box(23,60,60,29,navy,plum);
    for(let j=0;j<2;j++){
      for(let i=0;i<11;i++){
        const x=26+i*5,y=73+13*j,h=5+FarmArt.noise(j+4,i)%6;
        r(x,y-h,4,h,[accent,rose,mint,white,amber,sky][(i+j*3)%6]);r(x,y-h+2,4,1,white);
      }
      trimmed(21,73+j*13,64);
    }
    if(lobby)for(const [x,c] of [[20,rose],[29,sky],[12,gold]]){
      line(x,42,23,66,plum);e(x,41,5,7,ink);e(x,41,4,6,c);r(x-2,37,2,3,white);
    }
    blocks.push({key:'shelf',x:17,y:78,w:71,h:14},{key:'reception',x:202,y:76,w:81,h:32});
    // Desk and clerk. A smaller matching sprite also appears behind the desk.
    const X=232;
    plaque(X,33,f.desk);
    const face=document.createElement('canvas');face.width=40;face.height=44;
    portrait(face,f);
    box(219,60,26,29,teal,ink,accent);
    a.d.drawImage(face,4,1,31,42,X-10,53,20,28);
    box(202,81,81,26,wood,plum,gold);box(206,85,73,19,teal,navy,accent);
    for(let j=210;j<277;j+=5)r(j,87,1,15,jade);
    trimmed(200,78,85);
    box(247,62,23,14,ink,navy,white);r(250,64,17,9,teal);r(253,67,10,1,sky);r(253,70,7,1,mint);r(256,76,5,4,navy);
    box(207,74,11,5,white,wood);r(209,76,6,1,rose);
    // Leave a blank cell at each end so the brass studs clear the wide N's.
    const deskName=f.id==='head'?(f.extra==='Word games'?'Anita':' Anita Handy '):f.desk;
    plaque(240,87,lobby?'Welcome':deskName);
    if(f.id==='head'){
      box(175,117,42,13,navy,ink,gold);text(192,121,'STROKE',white);
      for(let i=0;i<4;i++)r(208+i,120+i,2,7-2*i,gold);
    }
    const left=f.extra.toUpperCase();
    box(18,135,72,29,wood,plum,amber);box(21,137,66,25,ivory,navy,gold);
    for(let i=0;i<3;i++){const x=27+i*18;box(x,140,14,18,[white,accent,mint][i],wood);r(x+3,144,8,2,rose);r(x+2,148,9,1,wood);r(x+2,151,7,1,wood);}
    plaque(54,123,left);
    blocks.push({key:'noticeboard',x:15,y:143,w:77,h:21},{key:'seat',x:211,y:157,w:60,h:18});
    chairs(213,170);pot(285,171);pot(14,171);
    for(const x of [105,195])blocks.push({key:'fern'+x,x:x-7,y:77,w:14,h:9});
    if(!lobby){
      box(211,130,58,12,navy,ink,accent);text(240,134,f.id==='head'?'ON DUTY':'WAITING',white);
      if(f.id==='head')for(let i=0;i<4;i++)r(260+i,132+i,2,7-i*2,gold);
    }
    // NHRMC compass rose and exit mat.
    e(150,135,21,21,teal);e(150,135,20,20,accent);e(150,135,18,18,navy);
    for(let i=0;i<4;i++){
      const dx=[0,1,0,-1][i],dy=[-1,0,1,0][i];
      a.f([[150+17*dx,135+17*dy],[150+4*dy,135-4*dx],[150-4*dy,135+4*dx]],i%2?accent:white);
    }
    e(150,135,4,4,wood);e(150,135,3,3,gold);
    box(113,183,74,29,navy,ink,ivory);box(116,186,68,23,teal,accent);text(150,191,lobby?'EXIT':'LOBBY',white);
    for(let j=0;j<4;j++)r(146+j,199+j,8-2*j,1,accent);
    return {name:lobby?'New Hanover Regional Medical Center':'New Hanover · '+f.name,w,h,bounds:{x:8,y:79,w:284,h:130},
      spawn,blocks,targets,spots:{},seats:[],paint(d,p,clock){
        d.drawImage(layer,0,0);
        if(!p||!Number.isFinite(clock))return;
        const pulse=Math.floor(clock*1.6)%2;
        p.rect(187,54,3,3,pulse?white:gold);
        if(Math.floor(clock*4)%15===1)p.rect(X-7,65,13,2,'#ffbd86');
        for(const start of [10,202]){
          const x=start+Math.floor(clock*10)%74;
          p.rect(x,45,5,1,'#fff8bcab');p.rect(x+7,49,2,1,'#fff8bcab');
        }
      }};
  }
  return {room,portrait};
})();
