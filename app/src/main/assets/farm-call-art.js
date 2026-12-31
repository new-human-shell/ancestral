/* The things people see when someone else is working late. The public
   route ends at a pair of closed doors. */
'use strict';
window.FarmCallArt=(()=>{
  const ink='#1b2139',plum='#372d46',slate='#465573',tile='#658199',glass='#8db0b8',pale='#c7dcd0',
    paper='#fff2cb',orange='#e98d50',warm='#ffd88d',lime='#8cbd7a',pine='#32696b',aqua='#51a897',
    brick='#9c4e44',rust='#9a5740',wood='#603e44';
  function street(a,t){
    const {r,h,w,box,line,e,f,text,sign}=a;
    a.horizon(74,t.night);
    r(0,75,w,h-75,t.night?ink:slate);
    for(let i=0;i<17;i++){
      const x=i*24,y=45+FarmArt.noise(i,300)%18;
      r(x,y,24,38,slate);r(x,y,22,2,ink);
      for(let j=0;j<4;j++)r(x+j*5+2,y+5,3,5,j%2?warm:glass);
    }
    box(18,22,144,92,t.night?slate:tile);
    box(13,16,154,8,pale,ink,paper);
    for(let i=0;i<4;i++){
      for(let j=0;j<7;j++){
        const x=22+20*j,y=26+i*18;
        box(x,y,16,12,FarmArt.noise(i,j)%4?pine:warm,ink,glass);
        r(x+2,y+3,3,8,'#e9ffc345');r(x+8,y,1,12,slate);
      }
    }
    box(12,101,155,11,pine,ink,'#86baa5');
    box(159,63,91,56,glass,ink,paper);
    box(166,82,77,35,ink);box(169,84,70,31,pine,ink,pale);
    for(let i=0;i<2;i++){
      box(177+27*i,83,26,36,t.night?slate:aqua,ink,pale);
      r(180+27*i,86,20,18,t.night?warm:glass);r(182+27*i,86,3,18,'#ffffff52');
    }
    box(148,55,114,22,ink,ink,slate);text(205,61,'HOSPITAL',paper,2);
    for(let i=0;i<3;i++){r(153+i*48,77,10,2,warm);r(154+i*48,79,8,10,'#ffb05929');}
    for(let i=0;i<9;i++)r(164,120+i*3,79,2,i%2?tile:slate);
    for(let j=0;j<7;j++){
      const x=18+j*51;r(x,163,31,2,glass);
      line(x,215,x-5,249,slate,2);
    }
    for(const x of [24,w-28]){
      r(x-1,68,3,66,ink);r(x-9,65,19,5,slate);r(x-6,70,13,3,paper);
      f([[x-5,73],[x+6,73],[x+28,136],[x-27,136]],'#fce0951a');
    }
    for(let j=0;j<8;j++)r(177+j*8,209,5,36,t.night?'#58617a':'#98a5ac');
    // A well-used bench outside the doors.
    if(window.FarmMaterials?.prop('bench',71,219,{block:'sit',target:'sit',w:63,h:33,label:'Bench'})!==false){
      for(let j=0;j<3;j++)box(41,186+j*6,59,6,rust,ink,orange);
      box(39,202,63,9,rust,ink,orange);
      r(44,211,4,8,ink);r(94,211,4,8,ink);
    }
    const x=324,y=111;
    for(let i=0;i<4;i++){
      r(x-4+i,y-39-i,9,40,pine);e(x-7+i*4,y-35,19,19,i%2?pine:aqua);
    }
    r(x-4,y-29,8,29,wood);line(x+1,y-19,x+15,y-34,wood,3);line(x,y-17,x-11,y-29,wood,2);
    e(x,y+2,30,5,ink);box(x-24,y-7,48,9,brick,ink,orange);sign(x,y-16,'VISITORS',pine);
    // A car with a square of yellow light over the driver's side.
    const x0=291,y0=180;
    e(x0+36,y0+41,44,8,ink);
    box(x0+9,y0,55,35,slate,ink,glass);box(x0+2,y0+10,68,31,slate,ink,glass);
    box(x0+11,y0+4,51,15,ink);r(x0+13,y0+6,47,11,tile);r(x0+14,y0+6,19,10,glass);
    r(x0+16,y0+6,6,10,pale);r(x0+36,y0+5,2,13,ink);
    for(const off of [5,56]){box(x0+off,y0+26,12,6,brick);r(x0+off+1,y0+27,9,1,orange);r(x0+off+2,y0+39,8,4,ink);}
    box(x0+3,y0+33,66,6,tile);box(x0+29,y0+30,15,7,pale);

  }
  function hall(a,t){
    const {w,h,r,box,line,sign,e,text}=a;
    r(0,0,w,h,pale);r(0,0,w,15,slate);
    for(let i=0;i<8;i++)box(16+i*54,6,34,5,paper,ink,warm);
    r(0,66,w,42,glass);r(0,66,w,5,pine);r(0,103,w,6,slate);
    for(let j=0;j<10;j++)for(let i=0;i<21;i++)r(i*21,j*18+109,21,18,(j+i)%2?'#c4c4b9':'#d8d5bf');
    for(const x of [12,388])r(x,108,8,h-108,pine);
    for(let i=0;i<5;i++)r(24+i*84,133,4,68,'#fffdf533');
    box(145,33,113,83,pine,ink,aqua);
    for(const x of [150,199]){
      box(x,37,50,79,aqua,ink,pale);box(x+11,46,28,24,glass,slate,pale);
      r(x+14,48,3,18,pale);r(x+31,48,5,18,'#e4fff533');
      box(x+4,81,42,5,tile);r(x+2,102,45,9,glass);
    }
    sign(200,17,'SURGERY',slate);
    // Water fountain and a row of paper cups.
    box(23,40,73,69,tile,ink,pale);
    box(28,45,63,42,pine);box(32,51,39,31,slate);box(74,50,11,7,lime);
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      r(35+i*9,54+j*9,5,7,[paper,orange,aqua,brick][(i+j)%4]);r(35+i*9,55+j*9,4,2,warm);
    }
    box(34,91,48,11,ink);sign(60,25,'COFFEE',wood);
    // A little shop that closes before most people get there.
    box(282,33,111,78,wood,ink,orange);box(288,40,99,65,ink);
    for(let i=0;i<7;i++){
      const x=293+i*13;
      for(let j=0;j<3;j++){
        const y=54+j*15;r(x,y-6,10,10,[warm,brick,'#37877c',glass][(i*7+j)%4]);r(x,y+5,13,3,rust);
      }
    }
    for(let j=0;j<15;j++)r(288,41+j*4,99,2,'#8194a5cd');
    sign(337,77,'BACK AT 8',slate);
    for(let j=0;j<2;j++){
      const x=37+j*247;
      for(let i=0;i<3;i++){const u=x+i*28;box(u,186,27,25,i===1?pine:aqua);r(u+2,209,4,10,ink);r(u+21,209,4,10,ink);box(u-1,201,29,12,pine,ink,aqua);}
    }
    box(304,198,17,10,paper,wood);r(310,198,1,10,brick);
    if(t.night)r(0,0,w,h,'#26305a26');

  }
  function map(c,room,t){
    const a=FarmPlacesArt.kit(c),{h,w}=a;
    if(room==='call-hall')hall(a,t);else street(a,t);
    a.sign(202,h-21,room==='call-hall'?'OUT':'TOWN',pine);
    return (d,p,clock)=>{
      d.drawImage(c,0,0);
      if(room==='call-hall'){
        const shift=FarmCallClock.state(t);
        p.rect(195,11,11,3,shift.phase==='inside'?orange:slate);
        if(Math.floor(clock*3)%3)p.rect(78,52,4,1,mistColor);
        for(let i=0;i<6;i++)p.rect(201+i*3,118+Math.sin(clock)*2,1,8,'#ffffff24');
      }else{
        for(let i=0;i<8;i++)p.ellipse((i*59+clock*47)%(w+90)-38,163,18,1,'#fff1a523');
        if(t.night)for(let i=0;i<12;i++)p.rect(183+FarmArt.noise(i,10)%48,131+i*4,8,1,'#ffde953a');
      }
    };
  }
  const mistColor='#fff6bb';
  function still(c,scene,n,saved={}){
    const a=FarmPlacesArt.kit(c),{e,r,box,w,h,line,f}=a;
    r(0,0,w,h,ink);
    if(scene==='pager'){
      for(let i=0;i<h;i+=10)r(0,i,w,9,i%3?wood:rust);
      const x=49+(n%35===0?1:0);
      box(x,20,78,39,slate,ink,glass);box(x+7,26,64,18,n%12>7?pine:lime);
      a.text(x+39,33,'CALL BACK',ink);r(x+9,49,12,3,ink);r(x+27,49,12,3,ink);
      r(x+64,49,4,3,n%6<3?'#ff7d59':wood);
      for(let i=0;i<2;i++)if(n%9<4){
        line(x-6-i*6,28,x-9-i*6,32,warm,2);line(x-9-i*6,32,x-6-i*6,37,warm,2);
        line(x+83+i*6,28,x+86+i*6,32,warm,2);line(x+86+i*6,32,x+83+i*6,37,warm,2);
      }
      for(let i=0;i<3;i++){r(10+i*4,0,2,44,slate);e(10+i*4,42,1,3,glass);}
      return;
    }
    if(scene==='record'){
      r(0,0,w,h,wood);box(4,4,w-8,h-8,rust,ink,orange);e(62,39,48,31,ink);
      for(let i=0;i<5;i++){
        const q=n*.17+i*1.24;
        e(62+34*Math.cos(q),39+22*Math.sin(q),1,1,slate);
      }
      e(62,39,14,10,paper);e(62,39,2,2,ink);e(62+8*Math.sin(n*.17),39+5*Math.cos(n*.17),2,1,brick);
      box(120,16,35,38,wood,ink,orange);e(132,27,8,8,slate);line(132,27,104,51,glass,3);line(106,51,94,51,pale,3);box(91,48,9,6,slate);
      return;
    }
    if(scene==='road'){
      a.horizon(39,true);f([[76,35],[96,35],[166,h],[5,h]],slate);
      for(let j=0;j<7;j++){
        const q=((n*.035+j/7)%1)**2;
        for(const s of [-1,1]){r(87+s*(9+q*73),36+q*39,1+q*2,1+q*7,paper);r(87+s*(9+q*73),36+q*39,1+q*2,2,orange);}
        r(87,36+q*41,1+q,1+q*4,warm);
      }
      r(0,h-15,w,15,ink);e(56,h,19,13,ink);e(56,h,14,11,slate);
      return;
    }
    if(scene==='waiting'){
      r(0,0,w,50,'#67908f');r(0,50,w,30,glass);box(38,0,99,54,pale);
      r(44,3,87,51,pine);
      for(const x of [47,87]){
        box(x,5,40,49,aqua,ink,pale);box(x+10,11,20,15,glass);box(x+6,35,28,4,tile);
      }
      for(let i=0;i<3;i++)box(50+i*24,65,24,13,slate);
      e(18,20,12,12,pale);line(18,20,18+Math.sin(n*.16)*9,20-Math.cos(n*.16)*9,ink);line(18,20,13,15,ink);
      return;
    }
    // A kitchen at four in the morning. Two people looking in the same direction.
    const morning=scene==='morning';
    a.horizon(45,!morning);
    r(0,0,19,h,ink);r(w-19,0,19,h,ink);r(56,0,3,52,ink);r(110,0,3,52,ink);
    if(!morning)for(let j=0;j<14;j++)r(19+j*10,30+Math.sin(j*4)*3,4,21,plum);
    r(0,43,w,36,wood);r(0,44,w,3,rust);r(0,49,w,2,ink);
    r(0,59,w,20,slate);r(0,60,w,2,tile);
    if(saved.light||morning){f([[33,2],[54,2],[93,h],[4,h]],'#ffdd8e38');e(43,4,8,5,paper);}
    for(const x of [53,120]){
      if(x===120&&!saved.sat)continue;
      const y=x===120?34:29;
      e(x,y+29,23,15,ink);e(x,y+14,9,11,ink);e(x,y,13,15,ink);
      e(x+(x===120?-11:11),y+3,4,4,ink);
      if(x===53){
        e(x-1,y-7,12,9,slate);r(x+6,y-10,5,5,slate);r(x+10,y-3,6,2,glass);
        r(x+12,y-3,2,5,glass);r(x+14,y-3,2,3,slate);
      }
      box(x-25,58,50,18,wood,ink,rust);
    }
    r(62,53,47,6,rust);r(62,52,47,2,orange);
    for(const x of saved.sat?[74,96]:[74]){
      box(x,43,9,10,paper,ink);r(x+1,45,7,3,pine);
      if(saved.tea||morning)for(let i=0;i<5;i++)r(x+5+Math.sin(n*.28+i*.6),40-i*1.6,2,1,'#fff4d0a3');
    }

  }
  return {map,still};
})();
