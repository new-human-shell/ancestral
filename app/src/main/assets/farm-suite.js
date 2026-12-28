/* The east wing of Rabbit’s Howse. The bedroom door faces east. */
'use strict';
window.FarmSuite=(()=>{
  const white='#fff9df',porcelain='#cfedee',slate='#34526a',glint='#edffff';
  const letters={A:'25755',R:'65765',E:'74647',Y:'55222',O:'25552',U:'55557',P:'65644',I:'72227',N:'57775',G:'34553','?':'61202',T:'72222',M:'57755',C:'34443',H:'55755'};
  function lettering(r,x,y,text,color){
    for(const c of text){
      if(letters[c])for(let j=0;j<5;j++)for(let i=0;i<3;i++)
        if(letters[c][j]&(4>>i))r(x+i,y+j,1,1,color);
      x+=c===' '?2:4;
    }
  }
  // The tiny framed print and the inspection view use the same pixels.
  function ducks({rect:r,ellipse:e},x,y){
    r(x,y,65,28,'#623333');r(x+1,y+1,63,26,'#f9bd55');r(x+2,y+2,61,24,'#100e19');
    for(const [dx,dy,feathers,light] of [[14,11,'#cdc3b2',white],[50,11,'#b26430','#efab5d'],[32,9,'#17645c','#43986f']]){
      const a=x+dx,b=y+dy;
      r(a-4,b+2,9,17-dy,feathers);r(a-4,b+2,5,17-dy,light);
      e(a,b,7,6,feathers);e(a-1,b-1,6,5,light);
      for(const side of [-1,1]){
        const eye=a+4*side;
        r(eye-2,b-2,5,3,glint);r(eye-(side>0?1:0),b-2,2,3,'#190e16');
        r(eye-2,b-3,5,1,'#211724');r(eye-side*2,b-2,1,1,'#211724');
      }
      e(a,b+3,5,2,'#c14b1f');e(a,b+2,5,1,'#ffb637');
      r(a-2,b+2,1,1,'#88371d');r(a+2,b+2,1,1,'#88371d');
    }
    lettering(r,x+3,y+20,'ARE YOU POOPING?',white);
  }

  function holders({rect:r,ellipse:e},x,y){
    const brown='#613547',cream='#ffd196';
    r(x,y,47,44,'#97524b');
    for(const dy of [17,40]){
      r(x,y+dy,47,4,brown);r(x+1,y+dy,45,2,'#d68249');r(x+1,y+dy,44,1,cream);
    }
    // A roll on its side, with two ears poking out of its cardboard core.
    r(x+17,y+5,16,12,porcelain);r(x+17,y+6,16,8,white);
    e(x+18,y+11,7,6,porcelain);e(x+18,y+10,7,6,white);
    e(x+18,y+11,6,5,'#905441');e(x+18,y+11,5,4,brown);
    e(x+33,y+11,2,4,porcelain);e(x+35,y+11,2,2,white);
    for(const dx of [14,18]){
      e(x+dx,y+5,2,5,brown);r(x+dx-1,y+1,3,8,cream);r(x+dx,y+2,1,5,'#df7881');
    }
    e(x+16,y+11,5,4,brown);e(x+16,y+11,4,3,cream);
    for(const dx of [14,18])r(x+dx,y+10,1,2,brown);
    r(x+15,y+12,2,1,'#cf5d67');
    // The cat and dog crouch in opposite directions. Their upright tails
    // pass through the rolls and peek out above the paper.
    for(const [dx,dir,coat,trim] of [[17,-1,'#434052','#272335'],[29,1,'#b77037',brown]]){
      const a=x+dx,b=y+34,h=a+10*dir;
      e(a,b,4,4,trim);e(a,b,3,3,coat);
      r(a-1,b-12,3,11,trim);r(a-1,b-12,1,11,coat);
      for(const j of [-2,2])r(a+j-1,b+2,2,4,trim);
      r(a-5,b-9,11,7,porcelain);r(a-5,b-9,11,5,white);
      e(a,b-9,5,1,glint);r(a-2,b-9,5,1,trim);r(a+4,b-7,1,6,'#93b9c8');
      for(let i=1;i<=8;i++)r(a+i*dir,b-2+(i>>1),1,5,coat);
      r(h-4,b+5,9,1,trim);e(h,b+1,4,4,trim);e(h,b+1,3,3,coat);
      for(const s of [-1,1]){
        if(dir<0){r(h+3*s-1,b-4,2,3,trim);r(h+3*s,b-3,1,2,'#ef9189');}
        else e(h+4*s,b,1,3,trim);
        r(h+2*s,b+1,1,1,white);
      }
      r(h-1,b+2,2,1,dir<0?'#ed9b97':trim);
    }
  }

  function scaleDisplay({rect:r,ellipse:e}){
    r(0,0,78,54,'#694538');r(1,1,76,52,'#c6d3d3');r(3,3,72,47,glint);
    r(11,6,56,20,'#182e42');r(13,8,52,16,'#99f6bf');
    lettering(r,25,13,'TOO MUCH','#143f47');
    for(const dir of [-1,1]){
      const x=39+dir*23;
      e(x,39,10,9,porcelain);e(x,39,7,8,'#f1af74');
      for(let i=0;i<5;i++){
        const a=x+(i*3-6)*dir,b=31+i;
        e(a,b,2,2,'#d28c5c');e(a,b-1,1,2,'#f1af74');
      }
      r(x-6,42,13,9,'#69558e');r(x-6,42,13,2,'#ba9bd5');
    }
  }

  function inspect(title,id,label,w,h,draw){
    showModal(title,'farm-'+id,'<canvas role="img" aria-label="'+label+'">'+label+'</canvas>'+
      '<div class="actions">'+btn('Done','close-modal','','green')+'</div>',closeModal);
    const canvas=modal.querySelector('canvas'),ctx=canvas.getContext('2d');
    const zoom=Math.max(1,Math.min(8,Math.floor(canvas.parentNode.clientWidth/w)));
    canvas.style.display='block';canvas.style.margin='0 auto';canvas.style.maxWidth='100%';
    canvas.width=w*zoom;canvas.height=h*zoom;ctx.scale(zoom,zoom);
    draw(FarmArt.brush(ctx),0,0);
  }
  function look(target,t,role){
    switch(target.id){
      case 'ducks':inspect('Are you pooping?','ducks','Three ducks stare directly at you.',65,28,ducks);break;
      case 'toilet-paper':inspect('Toilet paper holders','toilet-paper','A rabbit inside a roll above a cat and dog with rolls on their tails.',47,44,holders);break;
      case 'scale':inspect('How much do you weigh?','scale','Too much',78,54,scaleDisplay);break;
      case 'safe':FarmDay.showText('Safe',role==='mei'||role==='ramya'?'You have the key. The safe stays shut.':'Only the girls have the key to this.');break;
      case 'fan':case 'jacuzzi':case 'shower':target.toggle();break;
      default:return false;
    }
    return true;
  }

  function draw(api){
    const {ink,wood,cedar,honey,gold,shade,blue,aqua,mint,rose,teal,violet,r,e,f,block,area,look,frame,beam,wall,woodFloor,paper,tile,windowAt,rug,planter,motion,box,noise,targets}=api;
    const brush={rect:r,ellipse:e,poly:f};
    function sideDoor(x,y,h){
      r(x,y,6,h,wood);r(x+1,y,4,h,honey);r(x+2,y,1,h,gold);
      for(const j of [y,y+h]){beam(x-2,j-5,10,7);r(x,j-4,6,2,gold);}
    }
    // Each switch belongs to this floor, so a visit never changes the
    // player's own bathroom. Keep moving parts out of the static canvas.
    function appliance(id,x,y,label,hitbox,on,off){
      let running=false;
      targets.push({kind:'look',id,x,y,label,hitbox,toggle(){
        running=!running;toast(running?on:off);
      }});
      return ()=>running;
    }
    area('Toilet',382,119,106,79);area('Walk-in closet',597,8,115,190);
    area('Master bathroom',376,8,221,190);
    tile(382,36,209,162,['#8cb3b6','#c1e1db','#d9f1e4']);paper(382,209,'#6db7af','#53a297');
    woodFloor(597,36,115,162);paper(597,115,'#ba8095','#a36080');
    wall(376,8,6,66);wall(376,115,6,89);sideDoor(376,74,41);
    wall(591,8,6,112);wall(591,162,6,42);sideDoor(591,120,42);
    wall(376,198,336,6);
    rug(399,78,120,24,teal);
    // Three brushes on the left as you enter, by a wide mirrored vanity.
    frame(388,10,59,22,gold);frame(390,12,55,18,'#91cddb',slate);
    for(const i of [393,398,425,431]){
      for(let j=0;j<12;j++)r(i+j,26-j,2,1,'#ceffff');
    }
    block('vanity',386,36,65,20);r(388,52,65,6,shade);
    frame(386,36,65,20,wood);
    for(let x=388;x<449;x+=16){
      frame(x,44,14,10,cedar);r(x+1,45,12,1,honey);r(x+5,47,4,2,gold);
    }
    frame(385,32,67,13,white,slate);r(386,42,65,2,'#9ebacf');
    e(431,38,13,4,slate);e(431,38,12,3,porcelain);e(431,39,2,1,blue);
    r(429,29,3,7,slate);r(430,29,5,2,glint);
    for(const x of [422,439])r(x,32,3,2,slate);
    for(const [x,c] of [[392,'#d43c64'],[398,'#4475b9'],[404,'#2bab7e']]){
      r(x,25,2,13,slate);r(x,25,1,12,c);r(x+1,25,3,4,white);r(x+1,26,3,1,c);
    }
    frame(389,33,19,8,teal[1]);r(390,34,17,2,mint);r(392,34,2,6,aqua);
    look('toothbrushes',401,62,'Toothbrushes','Mei’s, Jason’s and Ramya’s. Three toothbrushes, one cup.',box(385,10,67,46));

    // Jet bath under the ducks.
    ducks(brush,462,8);
    look('ducks',480,73,'Duck painting','Are you pooping?',box(462,8,65,28));
    windowAt(559,violet);planter(571,55);
    block('jacuzzi',459,37,79,30);r(460,56,80,14,shade);
    frame(459,43,79,25,'#97b8ca',slate);r(461,51,75,13,porcelain);
    frame(457,36,83,22,white,slate);frame(461,39,75,16,'#417e9d',porcelain);
    r(463,42,71,11,'#56c6cc');r(464,45,69,7,'#7adecc');
    for(const x of [468,482,496,510,524]){
      e(x,42,2,2,slate);r(x-1,41,3,1,glint);
      r(x,50,7,1,porcelain);r(x+3,48,6,1,porcelain);
    }
    r(529,32,3,12,slate);r(525,32,6,3,blue);r(526,32,5,1,glint);
    for(const x of [452,457]){r(x,29,4,8,white);e(x+1,27,1,2,gold);}
    const jets=appliance('jacuzzi',520,73,'Jacuzzi jets',box(457,37,83,31),'The jets start bubbling.','The water goes still.');
    motion.push(({ellipse:e},clock)=>{
      if(!jets())return;
      for(let i=0;i<22;i++){
        const a=465+noise(i,32)%66,b=51-((clock*9+i*7)%9);
        e(a,b,1+i%2,1,glint);
      }
    });

    // WC on the right as you enter. The back wall carries both shelves.
    tile(382,120,106,78,['#967990','#f2c5bd','#ffdbbe']);
    wall(382,115,8,6);wall(424,115,70,6);wall(488,121,6,77);
    api.threshold(407,115,34);
    block('shelves',426,121,62,40);
    frame(426,121,62,41,'#97524b',wood);
    holders(brush,427,118);
    look('toilet-paper',447,168,'Toilet paper holders','Rabbit, cat and dog.',box(426,119,47,44));
    frame(474,127,13,14,porcelain,slate);e(480,134,5,5,slate);
    frame(477,148,7,9,white,slate);
    const fan=appliance('fan',477,168,'Bathroom fan',box(474,125,14,34),'The fan whirs on. Much better.','The fan winds down.');
    motion.push(({rect:r},clock)=>{
      const running=fan(),phase=running?Math.floor(clock*15)*Math.PI/8:0;
      for(let i=0;i<4;i++){
        const a=phase+i*Math.PI/2;
        r(479+Math.cos(a)*3,133+Math.sin(a)*3,3,2,porcelain);
      }
      r(480,133,1,2,gold);r(479,running?150:152,3,3,running?mint:blue);
    });
    block('toilet',388,156,24,26);e(400,181,14,4,shade);
    frame(388,147,24,18,porcelain,slate);r(389,148,22,3,glint);r(391,152,5,2,blue);
    frame(393,169,14,14,porcelain,slate);
    e(400,171,12,9,slate);e(400,170,11,8,white);e(400,170,8,5,slate);e(400,171,7,4,'#8ed3df');
    r(396,169,6,1,glint);r(402,172,3,1,glint);
    look('toilet',418,176,'Toilet','The ducks can see you from here.',box(387,146,26,38));

    // Frameless glass shower facing the scale at the closet threshold.
    block('shower',502,133,44,44);r(503,172,45,9,shade);
    frame(501,112,46,66,slate);tile(503,114,42,54,['#5291ae','#7fc1cb','#8ad4d6']);
    frame(502,154,44,22,white,slate);frame(504,156,40,17,porcelain,blue);
    e(524,165,4,2,slate);
    for(let i=0;i<3;i++)r(522+i*2,164,1,2,porcelain);
    r(509,120,3,22,slate);r(509,120,14,3,slate);r(521,121,3,6,slate);
    e(522,127,6,3,blue);r(515,128,15,2,glint);e(510,141,3,3,glint);e(510,141,2,2,slate);
    for(const i of [0,1]){
      r(534+i*5,144,4,9,i?rose[1]:violet[1]);r(535+i*5,142,2,2,white);
    }
    r(503,114,42,61,'#a6deef40');r(531,114,2,61,glint);r(535,137,2,11,slate);
    for(const j of [0,5,31]){
      for(let i=0;i<17;i++)r(505+i,133+j-i,2,1,'#fcffff9c');
    }
    rug(550,121,27,43,violet);
    const water=appliance('shower',552,142,'Glass shower',box(500,112,48,67),'Water patters against the glass.','The water stops.');
    motion.push(({rect:r},clock)=>{
      if(!water())return;
      for(let j=0;j<10;j++)r(516+j%5*3,132+(clock*48+j*7)%28,1,4,glint);
    });

    // A walkable scale. Traversing the threshold never opens a dialog.
    frame(583,133,22,16,white,slate);r(584,146,20,2,'#8f9dac');
    frame(589,135,10,5,mint,slate);r(591,137,6,1,teal[1]);
    for(const x of [588,600])e(x,143,2,3,porcelain);
    look('scale',594,141,'Scale','Too much',box(582,132,24,18));

    // The closet. Two full rails with folded clothes underneath, then
    // Jason's entire wardrobe on a single short rail around the corner.
    function armoire(x,y,w,h){
      block('wardrobe',x,y+9,w,h-9);r(x+1,y+h-2,w,5,shade);
      frame(x,y,w,h,wood);frame(x+2,y+2,w-4,h-5,'#4e2b38',honey);
      frame(x-1,y-2,w+2,5,cedar);r(x,y-1,w,1,gold);
      r(x+3,y+7,w-6,2,gold);r(x+3,y+8,w-6,1,wood);
    }
    function shirt(x,y,palette,len){
      const [edge,dark,body,light]=palette;
      r(x,y,1,4,gold);r(x,y,2,1,gold);r(x-3,y+4,7,1,gold);
      r(x-5,y+5,11,7,edge);r(x-4,y+6,9,5,body);
      r(x-3,y+7,7,len-7,edge);r(x-2,y+7,5,len-8,body);
      r(x-2,y+7,1,len-8,light);r(x+1,y+7,2,len-8,dark);r(x-1,y+5,3,2,dark);
      if(len>19){
        f([[x-2,y+13],[x+2,y+13],[x+6,y+len-1],[x-6,y+len-1]],body);
        r(x-4,y+len-3,9,1,light);r(x-3,y+13,7,1,gold);
      }
    }
    const colors=[teal,rose,violet,[wood,cedar,honey,gold],[slate,blue,'#6c94cd',porcelain]];
    for(const x of [601,655]){
      armoire(x,11,53,51);
      for(let i=0;i<6;i++)shirt(x+8+i*7,17,colors[(i*3+x)%5],19+noise(x,i)%10);
      r(x+2,46,49,3,cedar);r(x+2,46,49,1,honey);
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        const c=colors[(j+i+x)%5];
        r(x+5+15*j,56-3*i,13,3,c[1]);r(x+6+15*j,56-3*i,11,2,c[3]);
      }
    }
    look('wardrobe',650,69,'Mei and Ramya’s clothes','One rail for Mei, one for Ramya. Both full.',box(600,9,109,54));
    rug(615,85,40,94,rose);
    armoire(664,80,44,47);
    shirt(672,86,colors[4],17);shirt(683,86,teal,17);
    frame(692,90,11,24,blue,slate);r(693,91,9,2,'#87aecf');r(697,97,1,17,'#4e2b38');
    e(679,117,8,4,honey);r(671,117,17,2,wood);r(668,119,22,2,gold);
    look('jason-clothes',658,110,'Jason’s clothes','Two shirts. One hat. One pair of pants.',box(663,78,46,50));
    planter(609,187);
    block('safe',668,161,35,24);r(669,181,36,6,shade);
    frame(668,150,35,35,blue,ink);frame(670,152,31,30,'#7790a4',slate);
    frame(672,154,27,26,blue,ink);r(673,155,25,1,'#a0b3c5');
    for(const j of [156,173])frame(670,j,4,7,'#a0b3c5',ink);
    e(684,166,6,6,ink);e(684,166,5,5,porcelain);e(684,166,3,3,slate);
    r(684,161,1,3,white);frame(692,161,5,10,gold,ink);r(694,164,1,4,ink);
    look('safe',662,177,'Safe','Only the girls have the key to this.',box(667,149,37,37));
  }
  return {draw,look};
})();
