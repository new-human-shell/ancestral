/* The side door from the library opens onto the half bath and the garage.
   The farm clock, including date preview, moves the same two bins each Thursday. */
'use strict';
window.FarmGarage=(()=>{
  const pickup=t=>t.dayOfWeek===4;
  const curb=[20,43];
  const colors=[['#183e36','#225e43','#318858','#73c876','#b9ed94'],
                ['#1d3759','#214d8d','#307ac3','#69b9ee','#b6edff']];
  // Lid and three chasing arrows, stenciled on the sides.
  const logos=[
    ['000110000','011111100','000000000','001111000','001011000','001011000','001011000','001111000'],
    ['00001100000','00011110010','00110011110','00100001110','00000011110',
     '00110000010','01111000011','11111100011','01100010110','00110111110','00010111100','00000010000']
  ];
  function wheelie({rect:r,ellipse:e,poly:f},x,y,i){
    const [edge,dark,body,light,rim]=colors[i];
    e(x,y,11,2,'#27203642');
    for(const a of [-7,7]){
      e(x+a,y-2,2,3,'#302c38');r(x+a-1,y-2,2,2,'#81818b');
    }
    f([[x-10,y-22],[x+11,y-22],[x+8,y-1],[x-7,y-1]],edge);
    f([[x-9,y-21],[x+10,y-21],[x+7,y-3],[x-6,y-3]],dark);
    f([[x-8,y-20],[x+6,y-20],[x+5,y-4],[x-6,y-4]],body);
    for(const a of [-6,5])r(x+a,y-18,1,12,light);
    r(x-8,y-27,17,4,edge);r(x-6,y-26,13,1,rim);
    r(x-11,y-24,23,5,edge);r(x-10,y-23,21,3,body);r(x-9,y-23,19,1,rim);
    r(x-5,y-21,11,1,dark);r(x-4,y-21,8,1,light);
    logos[i].forEach((row,j)=>{
      for(let n=0;n<row.length;n++)if(row[n]==='1')r(x-4-i+n,y-16-i+j,1,1,'#fff9d9');
    });
  }

  function powderRoom({area,tile,r,e,block,frame,wall,threshold,rug,look,box,planter,ink,blue,linen,rose,teal,wood,honey,shade}){
    area('Downstairs bathroom',382,204,88,75);
    area('Back hall',376,279,100,45);
    tile(382,222,88,54,['#8fb6b3','#dbe4c8','#f2e7cb']);
    r(382,204,88,18,'#528989');
    for(let x=384;x<469;x+=6)for(let y=206;y<222;y+=7){
      r(x,y,3,1,'#a5dbb4');r(x+1,y-1,1,3,'#a5dbb4');r(x+1,y,1,1,'#efba7d');
    }
    r(382,219,88,3,wood);r(382,219,88,1,honey);
    block('wall',382,204,88,18);
    // Beveled mirror, soap pump and a sink set in a two-door cabinet.
    const white='#fffef0',glaze='#bbd9e5';
    e(402,217,12,12,wood);e(402,217,11,11,honey);e(402,217,10,10,linen);e(402,217,9,9,'#80c3cd');
    for(let j=0;j<8;j++){r(395+j,218-j,3,1,'#b5eeec');r(398+j,221-j,1,1,white);}
    block('vanity',386,222,32,19);r(388,238,31,5,shade);
    frame(387,230,30,11,honey);
    for(const x of [389,402]){frame(x,231,13,9,teal[1],wood);r(x+2,232,9,1,teal[2]);r(x===389?398:404,234,2,2,linen);}
    frame(386,225,32,7,white,blue);e(402,228,9,3,blue);e(402,228,8,2,glaze);r(401,228,2,1,blue);
    r(401,221,2,6,blue);r(402,221,4,2,blue);r(401,221,4,1,white);
    r(388,222,4,6,rose[1]);r(388,223,3,4,rose[3]);r(390,220,3,2,ink);
    frame(419,214,12,3,honey);frame(421,215,8,12,rose[2],rose[0]);r(422,224,6,1,linen);
    // Open seat, water tank and a little paper roll.
    block('toilet',439,222,23,22);e(450,243,12,3,shade);
    frame(439,215,23,15,glaze,blue);r(440,216,21,10,white);r(442,218,5,2,blue);
    frame(438,213,25,4,white,blue);frame(443,231,15,14,glaze,blue);
    e(450,235,11,7,blue);e(450,234,10,7,white);e(450,233,7,5,glaze);e(450,234,6,3,'#6ab6cf');
    frame(457,205,10,7,white,blue);r(458,210,5,4,linen);r(464,207,2,3,blue);
    rug(404,252,47,16,rose);
    look('powder-sink',402,247,'Downstairs sink','You wash your hands. The tiny pink bottle smells like strawberries.',box(386,205,33,36));
    look('powder-toilet',450,250,'Downstairs toilet','A little half bath tucked behind the library. Even the hand towel is folded.',box(437,206,30,39));
    wall(376,204,6,71);wall(376,318,6,6);
    wall(382,275,27,6);wall(443,275,27,6);threshold(426,275,34);
    wall(470,204,6,77);wall(470,318,6,6);
    rug(388,291,61,21,teal);planter(460,300);
  }

  function garage({area,block,r,e,f,frame,beam,ink,blue,wood,honey,gold,linen,rose,shade,noise,box,look,time}){
    area('Garage',476,204,236,120);
    // Expansion seams and aggregate flecks in the concrete.
    r(476,225,236,99,'#bdb4a9');
    for(let x=495;x<712;x+=52){r(x,226,1,98,'#958c88');r(x+1,226,1,98,'#d4cbc0');}
    for(let y=255;y<324;y+=42){r(476,y,236,1,'#958c88');r(476,y+1,236,1,'#d4cbc0');}
    for(let i=0;i<280;i++)r(477+noise(i,8)%233,228+noise(i,9)%94,1+i%2,1,i%3?'#afa79e':'#d7ccc2');
    block('wall',476,204,236,22);
    r(476,204,236,22,'#8b8080');
    for(let j=0;j<3;j++)for(let x=476-j%2*8;x<712;x+=16){
      const a=Math.max(x,476),w=Math.min(x+15,712)-a;
      r(a,204+7*j,w,6,'#aea298');r(a+2,204+7*j,w-4,1,'#c8bfb2');
    }
    r(476,226,236,3,shade);
    // Steel rack with mismatched moving boxes, taped seams and paper labels.
    block('shelves',480,225,58,19);
    r(482,243,58,4,shade);frame(480,206,58,38,'#5e555c',blue);
    for(const y of [208,225]){
      let x=483;
      for(const w of y===208?[18,14,20]:[14,22,16]){
        const h=9+noise(x,y)%6;
        frame(x,y+14-h,w,h,honey,wood);r(x+1,y+15-h,w-2,2,gold);
        r(x+(w>>1),y+15-h,3,4,linen);r(x+2,y+10,6,3,linen);r(x+3,y+11,4,1,wood);
        x+=w;
      }
      frame(480,y+14,58,3,'#95b2ba',blue);
    }
    for(const x of [481,535])r(x,207,1,36,'#abbec0');
    look('garage-storage',509,249,'Moving boxes','A box labeled MISC. Inside it, a smaller box labeled MISC.',box(480,206,58,38));
    // Pegboard tools and a red drawer chest.
    block('workbench',546,225,61,17);frame(546,205,61,22,'#af7148',wood);
    for(let x=549;x<606;x+=4)for(let y=207;y<226;y+=4)r(x,y,1,1,wood);
    r(553,212,3,11,wood);r(554,213,1,9,gold);frame(549,209,11,5,'#acc4c8',ink);
    for(let x=564;x<574;x+=6){r(x,209,2,12,linen);frame(x-1,216,4,8,x===564?rose[2]:gold);}
    f([[578,209],[595,218],[595,223],[578,214]],blue);
    f([[578,210],[595,219],[595,222],[578,213]],'#d7e3da');frame(594,217,8,7,honey);
    r(549,241,59,4,shade);frame(548,226,30,16,rose[0]);frame(599,227,5,15,honey);
    for(let y=230;y<241;y+=4){r(550,y,26,3,rose[1]);r(558,y,10,1,linen);}
    frame(546,225,61,5,honey);r(547,226,59,1,gold);
    look('garage-tools',576,248,'Workbench','A hammer, a saw and two screwdrivers. The drawer is full of screws from things that seem to work fine without them.',box(546,205,61,37));
    // Roll-up door at the front. A striped safety line marks the track.
    r(536,319,105,5,blue);r(536,320,105,2,'#a1b4b1');
    for(let i=0;i<10;i++)f([[539+i*10,317],[544+i*10,317],[548+i*10,313],[543+i*10,313]],gold);
    for(const x of [530,640]){beam(x,311,6,13);block('track',x,311,6,13);}
    // A pair of loose tires and a basketball in the far corner.
    block('tires',666,306,39,14);e(688,319,20,3,shade);
    for(const y of [312,303]){
      e(692,y+3,13,4,ink);r(679,y-1,27,5,'#3e3b49');
      for(let x=681;x<705;x+=4)r(x,y,1,6,'#615968');
      e(692,y-1,13,5,'#262534');e(692,y-2,12,4,'#66616d');e(692,y-2,7,2,'#252636');
    }
    e(673,312,8,8,ink);e(673,312,7,7,'#ec7837');r(666,312,15,1,wood);r(673,305,1,15,wood);
    for(const side of [-1,1])for(let j=-5;j<=5;j++)r(673+side*(4+Math.floor(j*j/12)),312+j,1,1,wood);
    r(669,308,2,2,gold);
    // A paper calendar over the parking bays, with a ring around Thursday.
    frame(615,207,28,20,linen,ink);r(616,208,26,5,rose[1]);
    for(const x of [619,636])r(x,205,2,5,ink);
    for(let j=0;j<3;j++)for(let i=0;i<7;i++)r(618+3*i,215+3*j,2,2,i===4?rose[1]:blue);
    r(629,214,4,1,rose[2]);r(629,223,4,1,rose[2]);
    look('trash-day',629,234,'Trash day','Thursday is trash day.',box(614,205,30,23));
    for(let i=0;i<2;i++){
      const x=663+i*31,id=i?'recycle-bin':'trash-bin',name=i?'Blue recycling bin':'Green trash bin';
      frame(x-13,238,27,14,'#958c88',colors[i][1]);r(x-10,240,21,1,colors[i][3]);
      if(!pickup(time)){
        block(id,x-9,239,19,11);wheelie({rect:r,ellipse:e,poly:f},x,249,i);
      }
      look(id,x,256,name,pickup(time)?'Out at the curb for Thursday pickup.':'Pickup is Thursday.',box(x-13,222,27,30));
    }
  }

  function draw(api){powderRoom(api);garage(api);}
  function look(target,t){
    if(target.id==='garage-storage'){
      FarmPage.scene(target.label,['A box labeled MISC. Inside it, a smaller box labeled MISC.',
        'Four old road maps. On each one, the same place circled in blue. A parking receipt with a little drawing of a bowl.'],[
        ['Four Hours to Breakfast','coast-drive','coast','The long way to Mei’s table'],
        ['Close the box',closeModal,'back']
      ]);
      return true;
    }
    if(!['trash-day','trash-bin','recycle-bin'].includes(target.id))return false;
    const days=(4-t.dayOfWeek+7)%7;
    const date=new Date(t.year,t.month,t.day+days).toLocaleDateString(undefined,{month:'short',day:'numeric'});
    const note=pickup(t)?'It’s Thursday! Both bins are at the curb. They’ll be back in the garage tomorrow.':
      'Both bins go out on Thursday, '+date+(days===1?' (tomorrow).':'.');
    showModal(target.label,'farm-trash','<canvas width="216" height="76" aria-hidden="true"></canvas><p>'+esc(note)+'</p><p class="muted">Green for trash · Blue for recycling</p>'+btn('Done','close-modal','','green'),closeModal);
    const ctx=modal.querySelector('canvas').getContext('2d');ctx.scale(2,2);
    const p=FarmArt.brush(ctx);
    wheelie(p,14,32,0);wheelie(p,42,32,1);
    const letters={T:'72222',H:'55755',U:'55557'};
    p.rect(63,5,44,28,'#784539');p.rect(64,6,42,26,'#ffedbb');p.rect(64,6,42,7,'#b33e53');
    for(const x of [71,97])p.rect(x,3,2,7,'#593346');
    for(const [i,letter] of [...'THU'].entries())for(let j=0;j<5;j++)for(let k=0;k<3;k++)
      if(letters[letter][j]&(4>>k))p.rect(68+12*i+3*k,15+j*3,3,3,'#593346');
    return true;
  }

  // Move the well to the west side of the house to make room for the garage.
  function yard(items,house){
    return house.home==='rabbit'?items.map(item=>item[0]==='well'?['well',-89,108]:item):items;
  }
  function outsideBlocks(add,x,t){
    add('garage',x+44,74,46,30);
    if(pickup(t))for(const offset of curb)add('wheelie',x+offset-9,115,19,11);
  }
  let facade;
  function garageStamp(){
    if(facade)return facade;
    facade=document.createElement('canvas');facade.width=56;facade.height=52;
    const {rect:r,ellipse:e,poly:f}=FarmArt.brush(facade.getContext('2d'));
    const ink='#592739',shadow='#983a32',roof='#d85a32',glow='#f87e3f',gold='#ffc668';
    e(26,47,25,3,'#51873f');
    r(2,17,49,30,'#73392c');r(3,20,46,25,'#e7a451');
    for(let j=24;j<44;j+=4)r(3,j,45,1,gold);
    r(5,20,41,27,ink);r(7,23,37,23,'#265260');
    for(let j=24;j<44;j+=5){
      r(8,j,35,4,'#378480');r(8,j,35,1,'#74d3ae');
      for(let i=10;i<43;i+=8)r(i,j+1,6,2,j===24?'#bbede1':'#286967');
    }
    r(23,40,5,1,gold);
    f([[0,23],[1,5],[40,5],[55,20],[55,24]],ink);
    f([[1,20],[1,6],[39,6],[52,20]],roof);
    for(let j=7;j<=17;j+=5){
      for(let i=1;i<30+j;i+=8){r(i,j,7,1,glow);r(i,j+3,8,1,shadow);}
    }
    r(1,5,39,2,gold);r(0,21,54,1,gold);r(4,46,43,1,'#d8a365');
    return facade;
  }
  function exterior(d,p,drawables,x,player,t){
    drawables.push({y:104,draw:()=>{
      const obscured=player.x>x+37&&player.x<x+98&&player.y<104&&player.y>58;
      if(obscured)d.globalAlpha=.64;
      d.drawImage(garageStamp(),x+40,58);
      if(obscured)d.globalAlpha=1;
    }});
    if(pickup(t))curb.forEach((a,i)=>drawables.push({y:126,draw:()=>wheelie(p,x+a,126,i)}));
  }
  return {draw,look,yard,outsideBlocks,exterior};
})();
