/* Original articulated map sprites. Each pose is drawn at the farm's integer
   pixel resolution, with the bottom center fixed at the character's feet. */
'use strict';
window.FarmSprites = (() => {
  const width = 24, height = 32;
  function surface() {
    const image = document.createElement('canvas');
    image.width = width;
    image.height = height;
    return image;
  }

  // Paint individual bands from left to right. No interpolated outlines.
  function stamp(brush, x, y, rows, colors) {
    rows.forEach((row, dy) => {
      for (let i = 0; i < row.length;) {
        const key = row[i], start = i++;
        while (row[i] === key) i++;
        if (colors[key]) brush.rect(x+start,y+dy,i-start,1,colors[key]);
      }
    });
  }

  // The nose, chin, ear and single visible eye all face right. Left uses the
  // reflected profile with the same contact/passing poses and foot anchor.
  const profile = [
    '.....oooooooo','...oollllllmmoo','..olllllmmmmmmo','.ollllmmmmmmmmo',
    '.olllmmmmmmmmmmo','olllmmmmmmmmmmmo','ollmmmmmmmmmmmmo','ommmmmmmmmmmmmmo',
    'ommmmmmmmmmmmmmo','ommmmmmmmmmmmmmo','.ommmmmmmmmmmmmmo','..odmmmmmmmmmmmo',
    '....odmmmmmmmmmo','.....odmmmmmmmmo','......oodmmmddo','........oooooo'
  ];
  const shortHair = [
    '....oooooo',   '..oollllmmoo', '.ollmmmmmmmmo',
    '.olmmmmmmmmmmo','olmmmmmmmmmmmmo','ommmmmmmddmmmo',
    'ommmmmdoddmmo','odmmmmmomoodo','odmmmmo..o',
    '.odmmmo',      '.odmmo',       '..oddo'
  ];
  const hairTails = {
    bob:    ['...oooo','..olmmmo','.olmmmmo','.olmmmmo','.ommmmmo','.ommmmmo','.omddmmo','..oddmo','...ooo'],
    long:   ['...oooo','..olmmmo','.olmmmmo','.olmmmmo','.olmmmmo','.olmmmmo','.olmmmmo','.ommmmmo','.ommmmmo','.ommdmmo','.odmdmmo','..odddo','...odo','....o'],
    waves:  ['...oooo','..olmmoo','.olmmmmo','.olmmmmo','..ommmmo','..olmmo','.olmmmmmo','olmmmmmmo','ommmmmmo','.ommmmmmo','..ommmmmo','.ommdmmmo','.odmddmo','..oddoo','...oo'],
    pony:   ['.oooo','olmmmo','olmmmmmo','.ommmmo','..ommmo','..ommo','.ommo','.odmo','.odo','..o'],
    braid:  ['.ooo','olmmmo','.odmo','olmmmo','.odmo','.olmo','.oddo','..oo','.odo','..o'],
    bun:    ['..ooo','.olmmmo','olmmmmo','ommmmmo','.odddo','..oo'],
    pigtail:['..ooo','.olmmmo','olmmmmo','ommmmmo','.ommmo','.ommo','..ooo']
  };
  const longSleeves = new Set([3,5,7,10,11,14]);

  function sideHairBack(brush,a,h) {
    const shape = {6:'bob',7:'bob',8:'long',9:'waves',10:'pony',11:'bun',12:'braid',13:'long',14:'pigtail',17:'long',18:'long',19:'long',20:'pony',22:'pony',24:'bun',25:'pony'}[a.hair];
    if (!shape) return;
    const x = [11,12].includes(a.hair)?4:[10,20,22,25].includes(a.hair)?1:3;
    const y = a.hair===11?1:a.hair===12?11:a.hair===14||a.hair===20?10:a.hair===22?6:a.hair===24||a.hair===25?11:8;
    stamp(brush,x,y,hairTails[shape],h);
    if ([10,12,14].includes(a.hair)) brush.rect(x+1,y+(a.hair===12?7:1),3,1,'#c68a63');
    if (a.hair===18) brush.rect(x+2,10,1,8,'#b29785');
    if (a.hair===20) brush.rect(x+1,y+1,4,1,'#963e3d');
    if (a.hair===25) {
      brush.rect(x+1,12,5,1,'#e1a29a');brush.rect(x+1,19,3,3,h.d);
    }
    if (a.hair===22) {
      brush.rect(x+2,y,2,2,'#f1b74c');brush.rect(x+1,y+5,4,1,'#d95981');
    }
    if (a.hair===13) {
      brush.rect(x+2,13,1,6,h.d);brush.rect(x+4,15,1,5,h.l);
    }
  }
  function headwear(brush,a,hat,view) {
    const {rect:r} = brush;
    const band = hat.d;
    const dome = () => stamp(brush,5,0,[
      '....ooooooo','..oollllmmmoo','.ollllmmmmmmmo','ollllmmmmmmmmmo','ommmmmmmmmmmmmo','odddddddddddddo'
    ],hat);
    switch(a.hat) {
      case 0: break;
      case 1: case 5: case 9: case 16: { // brimmed farm hats
        dome();
        const broad = a.hat===5 || a.hat===9;
        r(broad?0:2,6,broad?23:20,2,hat.o);r(2,6,19,1,hat.l);r(6,4,13,1,band);
        if (a.hat===9) {r(0,5,3,2,hat.d);r(21,4,3,3,hat.d);r(10,0,3,1,hat.d);}
        if (a.hat===16) {
          if(view==='right'){r(4,7,3,3,hat.d);r(6,9,2,2,hat.m);r(10,14,4,1,hat.l);}
          else for(const x of [3,20])r(x,7,1,9,hat.l);
        }
        break;
      }
      case 2: case 12: case 13: { // directional visor
        if (a.hat!==12) dome();
        r(5,5,13,2,hat.d);
        if(view==='right'){r(14,6,8,1,hat.l);r(16,7,7,1,hat.o);}
        else if(view==='down'){r(4,6,16,2,hat.o);r(5,6,14,1,hat.l);}
        else r(10,5,4,2,hat.l);
        if (a.hat===2) r(10,2,1,3,hat.d);
        if (a.hat===13) r(5,3,13,2,hat.m);
        break;
      }
      case 3: case 15:
        dome();r(5,5,14,3,hat.o);r(6,5,12,2,hat.d);
        for(let x=7;x<18;x+=3)r(x,6,1,1,hat.l);
        if(a.hat===15){r(10,0,4,2,hat.l);r(12,0,2,1,hat.h);}
        break;
      case 4:
        dome();r(3,3,4,3,hat.d);r(4,2,6,2,hat.l);r(6,6,12,1,hat.o);break;
      case 6:
        dome();r(4,5,16,2,hat.d);r(3,7,18,1,hat.o);r(5,6,14,1,hat.l);break;
      case 7:
        dome();r(3,6,4,2,hat.d);r(2,8,3,3,hat.o);r(6,5,13,2,hat.d);
        for(let x=7;x<18;x+=4)r(x,5,1,1,hat.h);
        break;
      case 8:
        for(const [x,y,col] of [[5,5,'#d8928c'],[9,4,'#e8c168'],[13,4,'#f1dfb4'],[17,5,'#cd8b8d']]){
          r(x,y+1,3,2,'#618752');r(x,y,2,2,col);r(x+1,y,1,1,'#f4da8b');
        }
        break;
      case 10:
        dome();r(3,5,2,10,hat.d);r(4,6,1,8,hat.m);r(5,5,13,2,hat.l);
        if(view==='right')r(15,6,4,2,hat.o);
        else{r(19,5,2,10,hat.d);if(view==='up')r(5,5,14,10,hat.m);}break;
      case 11:
        r(6,0,12,6,hat.o);r(7,0,10,5,hat.m);r(7,4,10,1,band);r(8,1,1,3,hat.l);
        r(2,6,19,2,hat.o);r(3,6,16,1,hat.l);break;
      case 14:
        stamp(brush,5,3,['o...oo','oloomo','omommmo','.odomo','..o..o'],hat);break;
    }
  }

  // A head gets its own grid. Keep the two eye sockets, nose and mouth on
  // separate rows at every age and translate them together during a stride.
  function complexion(a,colors) {
    const mix=AvatarMaker.mix, s=colors.skin, h=colors.hairColor;
    return {
      s:{...s,o:mix(s.m,'#381e2b',.68),d:mix(s.m,'#813d3a',.33),l:mix(s.m,'#ffe5bb',.17)},
      h:{...h,o:mix(h.m,'#211728',.65),l:mix(h.m,'#ccb1a1',.29)},
      cheek:mix(s.m,'#e66b68',a.detail===3?.72:.34),
      mouth:mix(s.m,'#681d30',.79),
      brow:mix(h.m,'#442633',.42),
      eye:mix(a.eyes,'#21172a',.68),iris:mix(a.eyes,'#785044',.26),
      rim:mix(a.glassesColor,'#281e2a',.43)
    };
  }

  // The front and profile share eye clusters. Blank pixels around each one
  // leave room for a rim, even on the smallest characters.
  function eye(p,a,c,x,dir) {
    const {rect:r}=p, outer=dir<0?x-1:x+2;
    const shape=a.eyeShape, narrow=shape===3||shape===10;
    const open=[1,8,9].includes(shape);
    const white='#fff2d7';
    if(narrow){
      r(x,10,2,1,c.eye);r(outer,10,1,1,c.eye);r(x,11,2,1,c.iris);
      if(shape===10)r(x,11,1,1,c.s.l);
    }else{
      r(x,9,2,3,c.eye);
      r(x,11,1,1,c.iris);r(x,10,1,1,white);
      if(open){r(outer,10,1,2,white);r(outer,9,1,1,c.eye);}
      if(shape===2||shape===5)r(outer,9,1,1,c.eye);
      if(shape===6)r(outer,11,1,1,c.eye);
      if(shape===4||shape===7)r(x,9,2,1,a.glasses?c.s.m:c.brow);
    }
  }

  function spectacles(p,a,c,x,side) {
    const k=a.glasses;
    if(!k||k===7&&x===5)return;
    const {rect:r}=p, mix=AvatarMaker.mix;
    const round=k===1||k===11||k===7, fine=k===11||k===10;
    const rim=mix(c.rim,a.skin,fine?.16:.07);
    const lower=mix(rim,a.skin,k===8?.75:fine?.34:.25);
    const y=(k===8||round)?7:8,w=6;
    r(x+1,y,w-2,1,rim);
    if(round){r(x+1,y,1,1,c.s.m);r(x+w-2,y,1,1,c.s.m);r(x+1,y+1,1,1,rim);r(x+w-2,y+1,1,1,rim);}
    r(x,y+1,1,11-y,rim);r(x+w-1,y+1,1,11-y,rim);
    if(k!==4){
      r(x,12,1,1,round?c.s.m:lower);r(x+w-1,12,1,1,round?c.s.m:lower);
    }
    if(!round&&k!==8){r(x,y,1,1,rim);r(x+w-1,y,1,1,rim);}
    if(k===8||k===11)r(x+1,y+1,1,1,'#fff1cf');
    if(k!==4){
      if(round){
        r(x+1,12,1,1,lower);r(x+w-2,12,1,1,lower);r(x+2,13,w-4,1,lower);
      }else r(x+1,13,w-2,1,lower);
    }
    if(k===5||k===8)r(x===5?x-1:x+w-1,y-1,1,2,rim);
    if(k===6){r(x+1,y+1,w-2,12-y,c.rim);r(x+1,y+1,2,1,'#a7adc3');}
    if(k===7)r(x+w-1,13,1,3,lower);
    else if(side)r(11,9,x-11,1,rim);
    else if(x===5)r(11,round?9:y+1,2,1,rim);
  }

  function face(p,a,c,years) {
    const {s,h,cheek,mouth}=c,{rect:r}=p;
    const round=years<13||a.faceShape===1,square=a.faceShape===3;
    const jaw=square?5:round?4:a.faceShape===4?3:4;
    // Half widths of the forehead, cheeks and chin. Both halves are
    // centered on the seam between columns 11 and 12.
    const widths=[3,5,6,7,7,8,8,8,8,8,8,8,round||square?8:7,round||square?7:6,jaw+1,jaw,jaw-1];
    for(let i=0;i<widths.length;i++){
      const w=widths[i],y=i+2;
      r(12-w,y,2*w,1,s.o);
      if(i===0||i===widths.length-1)continue;
      const fill=Math.min(w-1,widths[i+1]);
      r(12-fill,y,2*fill,1,s.d);
      if(y<17)r(12-fill,y,2*fill-1,1,s.m);
      if(y<=8)r(12-fill,y,2,1,s.l);
    }
    for(const x of [3,19]){
      r(x,10,2,4,s.o);r(x===3?4:19,11,1,2,s.d);
      if(a.detail===2||a.detail===5){
        r(x,13,1,2,a.detail===5?'#fff3d9':'#ffcd59');
        if(a.detail===5)r(x+1,14,1,1,'#bdb2b7');
      }
    }
    if(a.hair===23){r(9,3,5,1,s.l);r(8,4,3,1,s.h);r(7,5,2,1,s.h);}
    for(const dir of [-1,1]){
      const x=dir<0?7:15,edge=dir<0?6:16;
      r(edge,a.glasses?14:13,2,1,cheek);
      if(a.detail===1){r(edge,12,1,1,s.o);r(edge+1,13,1,1,s.o);}
      if(years>=58&&!a.glasses)r(x,12,2,1,s.d);
      const brow=dir<0?6:15, tint=a.brows===4?s.d:AvatarMaker.mix(c.brow,s.m,a.glasses?.32:.14);
      r(brow,a.glasses?6:7,3,1,tint);
      if([2,6,7].includes(a.brows))r(brow+(dir<0?-1:3),a.glasses?7:8,1,1,tint);
      if(a.brows===5)r(brow+(dir<0?2:0),a.glasses?7:8,1,1,tint);
      if(a.brows===3||a.brows===7)r(brow+1,6,2,1,tint);
      eye(p,a,c,x,dir);
      spectacles(p,a,c,dir<0?5:13,false);
    }
    if(a.detail===4)r(16,14,1,1,s.o);
    if(a.noseShape!==1)r(11,12,a.noseShape===3?3:2,1,s.d);
    if(a.noseShape===2||a.noseShape===4)r(11,11,1,1,s.l);
    if(a.expression===1){
      r(9,14,6,1,mouth);r(10,14,4,1,'#fff5df');r(10,15,4,1,mouth);r(11,16,2,1,cheek);
    }else{
      r(10,15,4,1,mouth);r(14,14,1,1,mouth);
      if(a.expression!==3)r(9,14,1,1,mouth);
      if(a.expression===2)r(10,16,4,1,'#d86275');
    }
    const beard=a.facial;
    if(!beard)return;
    const stubble=AvatarMaker.mix(h.m,s.m,.53);
    if([1,4,6,7,8,9,12,13].includes(beard)){
      const close=[1,6,13].includes(beard),ink=close?stubble:h.m;
      for(const dir of [-1,1]){
        const mirror=(x,y,w,b,col)=>r(dir<0?x:24-x-w,y,w,b,col);
        mirror(5,13,close?1:2,2,ink);mirror(6,15,2,1,ink);
        mirror(7,16,close?2:3,1,ink);
      }
      r(8,17,8,1,ink);
      if(beard!==1)r(9,18,6,1,h.d);
      if(!close){
        r(7,17,10,2,h.d);r(8,18,8,1,h.m);
        if([4,9,12].includes(beard))r(9,19,6,beard===4?2:1,h.d);
      }
      if(beard===13){r(7,16,3,1,h.m);r(15,15,2,1,h.m);r(9,17,6,1,h.m);r(14,17,1,1,'#cfbdb1');r(10,17,1,1,'#e2d0bd');}
    }
    if([3,10,11].includes(beard)){r(10,17,4,2,h.m);r(11,19,2,1,h.d);}
    if(beard===5){r(5,12,2,3,h.m);r(17,12,2,3,h.m);}
    if(![1,5,10].includes(beard)){
      r(9,13,6,1,beard===13?stubble:h.d);r(8,14,1,1,h.m);r(15,14,1,1,h.m);
    }
  }

  function locks(p,a,h,rear) {
    const {rect:r}=p,k=a.hair;
    const lock=(x,y,w,n)=>{
      r(x,y,w,n,h.o);r(x+1,y,w-2,n-1,h.d);r(x+1,y,1,n-3,h.l);
      r(x+1,y+n-1,w-2,2,h.o);
    };
    if([7,8,9,13,17,18,19].includes(k)){
      const end=k===7?17:[17,18].includes(k)?22:24;
      r(4,7,16,end-8,h.o);r(5,8,14,end-10,h.d);
      for(const x of [3,17]){
        lock(x,8,4,end-9);
        if(k===9){r(x-1,13,6,3,h.m);r(x-1,18,6,3,h.d);}
        if(k===18)r(x+2,9,1,9,'#bda999');
      }
      if(k===13)for(let x=3;x<20;x+=3)lock(x,9,3,12+(x%4));
    }
    if([10,11,20,24,25].includes(k)){
      const x=rear?9:k===24?4:2;
      if(k===11)stamp(p,8,0,hairTails.bun,h);
      else if(k===24)stamp(p,x,11,hairTails.bun,h);
      else {
        const y=k===10?5:k===25?10:12;
        stamp(p,x,y,hairTails.pony,h);
        r(x+1,y+1,5,1,k===20?'#ab4c4e':k===25?'#e1a29a':'#d49950');
        if(k===25){r(x+2,17,4,4,h.o);r(x+2,18,2,3,h.d);r(x+1,21,3,1,h.o);}
      }
    }
    if(k===14||k===22||k===12){
      for(const x of [0,18]){
        const y=k===22?6:k===14?8:11;
        const at=(u,v,w,n,col)=>r(x?24-u-w:u,v,w,n,col);
        if(k===12){
          stamp(p,x+1,y,hairTails.braid,h);r(x+1,y+7,4,1,'#f1a948');
        }else{
          at(2,y,4,3,h.o);at(1,y+2,3,5,h.o);at(2,y+2,1,4,h.l);
          at(0,y+6,4,6,h.o);at(1,y+6,2,5,h.m);at(1,y+11,2,2,h.d);
          at(3,y,2,3,'#ffc15c');at(1,y+5,3,1,'#ef5986');
        }
      }
    }
  }

  function hair(p,a,h,rear) {
    const k=a.hair,{rect:r}=p;
    if(!k||k===23)return;
    if(k===11)stamp(p,9,0,hairTails.bun,h);
    const cropped=k===2||k===15;
    const lower=rear?16:cropped?5:6;
    const crown=[3,5,7,8,8,8,9,9,9,9,9,9,8,8,7,5];
    for(let i=0;i<lower;i++){
      const w=crown[i]-(cropped?1:0),y=i+1+(cropped?1:0);
      r(12-w,y,w*2,1,h.o);
      if(!i||i===lower-1)continue;
      r(13-w,y,w*2-2,1,h.d);r(13-w,y,w*2-4,1,h.m);
    }
    if(k===4){
      r(6,1,2,2,h.o);r(10,0,2,3,h.m);r(14,0,2,2,h.o);r(16,2,3,2,h.m);
    }
    if(k===5||k===6){
      for(const [x,y] of [[3,4],[5,2],[8,1],[12,1],[16,2],[18,5]]){
        r(x,y,4,3,h.o);r(x,y+1,3,2,h.m);r(x+1,y,2,1,h.l);
      }
    }else if(cropped){r(8,3,5,1,h.l);r(6,4,2,1,h.l);}
    else {r(7,3,4,1,h.l);r(5,4,3,1,h.l);r(13,3,2,1,h.l);}
    if(rear){
      if(k===16||k===18)for(const x of [5,18])r(x,8,1,6,'#c7b9b2');
      if(!cropped){r(6,6,1,4,h.l);r(14,8,1,5,h.d);}
      return;
    }
    // Part the fringe above the brows. The temples stay outside both lenses.
    const parted=[8,9,10,11,12,13,17,18,19,20,24,25].includes(k);
    if(parted){
      const part=k===19?12:k===24?14:k===25?11:9;
      const span=k===25?3:1;
      for(let y=4;y<=6;y++){
        const x=Math.max(7,part-span-(y-4)*2),end=Math.min(17,part+span+(y-4)*2);
        r(x,y,end-x,1,y===4?AvatarMaker.mix(a.skin,h.m,.28):a.skin);
      }
      if(k===25){r(10,3,4,1,a.skin);r(8,4,8,1,a.skin);}
      if(k===17||k===18||k===20||k===24){
        const x=k===24||k===20?5:17;
        r(x,6,2,2,h.m);r(x===5?5:18,7,1,2,h.d);
        if(k===24){r(6,5,4,1,h.m);r(6,6,2,1,h.d);r(4,6,1,6,h.m);r(3,10,1,4,h.o);r(19,7,1,3,h.d);}
      }
      if(k===18){r(5,5,1,5,'#bba39b');r(16,4,2,1,'#baa69b');}
      if(k===19){r(11,2,1,3,h.d);r(14,3,3,1,h.l);}
      if(k===25){r(5,5,2,1,h.l);r(15,4,3,1,h.d);}
    }else if(k===22||k===14||k===7){
      r(6,6,12,2,h.m);r(5,8,3,1,h.d);r(11,8,3,1,h.d);
      r(7,5,1,2,h.l);r(12,6,1,2,h.d);r(17,6,1,3,h.d);
    }else if(!cropped){
      r(5,6,7,1,h.m);r(5,7,2,1,h.d);r(12,6,4,1,a.skin);r(15,5,2,1,h.d);
      if(k===16||k===3||k===21){
        r(11,5,5,1,h.d);r(8,6,5,1,h.m);r(6,7,2,1,h.m);
        r(9,4,5,1,h.l);
      }
    }
    if(!cropped){
      for(const x of [4,18]){
        r(x,5,2,2,h.d);
        r(x===4?3:20,7,1,3,h.o);
      }
      if(k===24||k===25){
        r(6,3,2,1,h.l);r(15,3,2,1,h.l);r(5,4,2,1,h.l);
        if(k===24){r(7,5,4,1,h.m);r(6,6,3,1,h.d);r(18,5,2,1,h.o);}
        else {r(3,10,1,2,h.o);r(7,5,3,1,h.d);r(14,5,3,1,h.d);}
      }
      if(k===16){r(7,4,4,1,'#b3a7ab');r(6,5,3,1,'#a79da0');r(10,3,4,1,h.l);}
    }
    for(const x of [4,19]){
      const long=[7,8,9,13,17,18,19].includes(k);
      r(x,6,1,long?10:cropped?2:4,h.d);
      if(long)r(x===4?3:20,7,1,8,h.m);
      if(k===16){r(x,6,1,4,'#aaa0a0');r(x===4?5:18,5,1,2,'#dfd0c7');}
    }
  }

  function frontLayers(a,colors,years,rear) {
    const head=surface(),back=surface(),p=FarmArt.brush(head.getContext('2d'));
    const c=complexion(a,colors);
    locks(FarmArt.brush(back.getContext('2d')),a,c.h,rear);
    if(!rear)face(p,a,c,years);
    else if(!a.hair||a.hair===23){
      stamp(p,4,2,['....oooooooo','..oollllllmmoo','.olllmmmmmmmmdo',
        '.olllmmmmmmmmdo','olllmmmmmmmmmddo','ollmmmmmmmmmmddo','ollmmmmmmmmmmddo',
        'ommmmmmmmmmmmddo','ommmmmmmmmmmmddo','ommmmmmmmmmmmddo','ommmmmmmmmmmdddo',
        '.ommmmmmmmmdddo','.odmmmmmmmddddo','..oddddddddddo','....oooooooo'],c.s);
    }
    hair(p,a,c.h,rear);
    if(rear&&[10,20,24,25].includes(a.hair))locks(p,a,c.h,true);
    headwear(p,a,colors.hatColor,rear?'up':'down');
    return {head,back};
  }

  function profileLayers(a,colors,years) {
    const c=complexion(a,colors),{s,h}=c;
    const back = surface(), head = surface(), brush = FarmArt.brush(head.getContext('2d'));
    const {rect:r} = brush;
    sideHairBack(FarmArt.brush(back.getContext('2d')),a,h);
    stamp(brush,4,2,profile,s);
    const nose=a.noseShape===1?19:a.noseShape===3?21:20;
    r(18,12,nose-17,2,s.o);r(18,12,nose-18,1,s.l);
    r(16,14,3,1,c.mouth);r(15,13,1,1,c.mouth);
    if(a.expression===1)r(16,14,2,1,'#fff4da');
    if(a.expression===2)r(16,15,2,1,'#d76777');
    if(a.facial){
      if(![1,5,10].includes(a.facial))r(16,13,3,1,h.d);
      if([1,6,13].includes(a.facial)){
        r(11,14,2,2,h.l);r(12,16,3,1,h.m);r(14,17,4,1,h.d);
        if(a.facial===13){r(13,16,1,1,'#b5a497');r(16,17,1,1,'#d3c5b6');}
      }else if([4,7,8,9,12].includes(a.facial)){
        r(10,13,3,3,h.d);r(12,15,4,2,h.m);r(13,16,6,2,h.d);r(15,18,3,a.facial===4?2:1,h.m);
      }else if([3,10,11].includes(a.facial)){r(15,16,4,2,h.d);r(16,18,2,1,h.m);}
      else if(a.facial===5)r(11,11,2,4,h.d);
    }
    if (a.hair===23) {
      r(8,2,6,1,s.o);r(9,3,4,1,s.l);r(10,3,2,1,s.h);r(9,4,1,1,s.h);
    } else if (a.hair) {
      stamp(brush,4,1,shortHair,h);
      switch (a.hair) {
        case 2: case 15: r(5,9,3,2,h.d);r(6,10,3,2,s.d);break;
        case 3: r(10,4,5,1,h.l);r(13,5,4,1,h.l);break;
        case 4: r(6,1,2,3,h.o);r(10,0,2,4,h.l);r(15,1,2,3,h.m);r(17,3,1,3,h.o);break;
        case 5: case 6:
          for(const [x,y] of [[4,5],[7,2],[10,1],[14,2],[16,4]]){r(x,y,3,3,h.m);r(x,y,2,1,h.l);}
          break;
        case 7: case 8: case 9: case 13: r(7,9,3,a.hair===7?5:8,h.d);r(8,10,1,4,h.m);break;
        case 16:
          r(6,6,3,4,'#a19a9b');r(7,6,1,4,'#d0c7bf');r(10,4,4,1,'#c8c0be');break;
        case 17: case 18: case 19:
          r(6,9,3,9,h.d);r(7,8,1,8,h.l);r(11,5,4,1,h.l);
          if(a.hair===18){r(9,6,1,4,'#b29785');r(10,5,3,1,'#c3a99a');}
          if(a.hair===19)r(8,12,2,8,h.m);
          break;
        case 24:case 25:
          r(4,6,5,6,h.d);r(6,10,3,4,h.o);r(14,6,4,2,s.m);
          r(7,6,3,1,h.l);r(10,5,3,1,h.l);
          if(a.hair===24){r(12,7,1,6,h.m);r(11,12,1,2,h.d);}
          break;
        case 20: r(5,9,3,3,h.d);r(6,10,2,1,h.l);r(12,7,3,1,s.m);break;
        case 21: r(14,5,3,2,h.m);r(11,4,4,1,h.l);break;
        case 22: r(13,5,5,3,h.m);r(13,7,5,1,h.d);r(14,6,1,1,h.l);break;
        case 12: r(9,10,2,6,h.m);r(9,14,2,1,h.l);r(9,16,2,1,'#c68a63');break;
      }
    }
    r(15,a.glasses?7:8,3,1,c.brow);
    r(10,10,2,3,s.m);r(10,11,1,1,s.d);
    if(a.detail===2||a.detail===5)r(10,13,1,2,a.detail===2?'#ebc768':'#fff4da');
    r(12,12,a.detail===3?3:2,1,c.cheek);
    if(a.detail===4||years>=60)r(13,13,1,1,s.d);
    eye(brush,a,c,16,1);
    spectacles(brush,a,c,14,true);
    headwear(brush,a,colors.hatColor,'right');
    return {head,back};
  }

  // The four moving poses alternate contact and passing. At contact the
  // planted heel is out in front and the opposite arm is forward.
  const sidePoses = [
    // [near knee x, heel x, heel lift; far knee x, heel x, heel lift; hand swing]
    [0,0,0, 0,-1,1, 0], [2,4,0, -1,-4,1, -3],
    [0,1,0, 1,-2,3, -1], [-1,-4,1, 2,4,0, 3],
    [1,-2,3, 0,1,0, 1]
  ];
  const verticalPoses = [
    // [near foot offset y, far foot offset y, hand swing, shoulder shift]
    [0,0,0,0], [0,-3,-2,-1], [0,-1,-1,0], [-3,0,2,1], [-1,0,1,0]
  ];
  function limb(p,x,y,kx,ky,ex,ey,w,c,far=false) {
    const points=[[x-w,y],[x+w,y],[kx+w,ky],[ex+w,ey],[ex-w,ey],[kx-w,ky]];
    p.poly(points,c.o);
    p.poly([[x-w+1,y],[x+w-1,y],[kx+w-1,ky],[ex+w-1,ey-1],[ex-w+1,ey-1],[kx-w+1,ky]],far?c.d:c.m);
  }
  function shoe(p,x,y,side,back,a,colors,far) {
    const c=a.shoes===5?colors.skin:colors.shoeColor;
    const toe=side?2:1;
    p.rect(x-2,y-2,4,2,far?c.o:c.d);
    p.rect(x-2,y-1,4+toe,2,c.o);p.rect(x-1,y-1,2+toe,1,far?c.d:c.m);
    if (a.shoes===1) p.rect(x-1,y,2+toe,1,'#d5c9a8');
    if (a.shoes===3) p.rect(x+toe-1,y-1,2,1,colors.skin.m);
    if (a.shoes===4 || a.shoes===0) p.rect(x-1,y-3,2,1,c.d);
    if (!back && !far) p.rect(x+toe-1,y-1,1,1,c.l);
  }
  function leg(p,hip,knee,heel,lift,side,back,a,colors,far=false) {
    const y=31-lift;
    const short=a.pants===2 || a.pants===3;
    const w=a.pants===5?3:2;
    limb(p,hip,22,knee,26-lift,heel,y,w,short?colors.skin:colors.pantsColor,far);
    if (short) limb(p,hip,22,hip,24,knee,26-lift,w,colors.pantsColor,far);
    shoe(p,heel,y,side,back,a,colors,far);
  }
  function arm(p,x,y,dx,dy,a,colors,far=false) {
    const {shirtColor:c,skin:s}=colors;
    const elbow=x+Math.round(dx*.40),hand=x+dx;
    limb(p,x,y,elbow,y+3,hand,y+7+dy,2,s,far);
    p.rect(hand-1,y+6+dy,2,2,far?s.d:s.m);
    if (a.shirt===12) return;
    const cuff = longSleeves.has(a.shirt)?6:3;
    const cuffX=x+Math.round(dx*cuff/7);
    limb(p,x,y,elbow,y+2,cuffX,y+cuff+Math.round(dy*cuff/7),2,c,far);
  }

  function torso(p,a,colors,side,back,bob) {
    const c=colors.shirtColor, denim=colors.pantsColor;
    const l=side?9:7, w=side?7:10;
    const top=16+bob,bottom=24+bob;
    p.poly([[l+2,top-1],[l+w-2,top-1],[l+w,top+1],[l+w-1,bottom],[l+1,bottom],[l,top+1]],c.o);
    p.rect(l+1,top+1,w-2,6,c.m);p.rect(l+2,top,w-4,1,c.l);p.rect(l+2,bottom-2,w-4,1,c.d);
    if (a.shirt===14) {
      if(!back&&!side){p.rect(10,top+1,4,2,'#fff2da');p.rect(11,top+3,2,1,'#dbd5d9');p.rect(12,top+4,1,3,c.d);}
      p.rect(l+1,top+1,1,2,c.l);p.rect(l+w-2,top+1,1,2,c.l);
    } else if (a.shirt===8 || a.shirt===2) {
      for(const row of [top+2,top+4]) p.rect(l+1,row,w-2,1,a.shirt===8?c.l:c.d);
      if(a.shirt===2)for(let x=l+2;x<l+w-1;x+=3)p.rect(x,top+1,1,6,c.l);
    } else if (a.shirt===12 || a.shirt===13) {
      const berry=a.shirt===13;
      for (const [x,y] of [[l+2,top+2],[l+w-3,top+3],[l+3,top+5]]) {
        p.rect(x,y,1,1,berry?'#58844b':'#839974');
        p.rect(x,y+1,2,1,berry?'#cc3e46':'#df9d88');
      }
    } else if (a.shirt===4) {
      const straps=side?[l+4]:[l+2,l+w-4];
      for (const x of straps) p.rect(x,top,2,6,denim.m);
      p.rect(l+1,bottom-4,w-2,4,denim.m);p.rect(l+2,bottom-4,w-4,1,denim.l);
      if (!back) p.rect(l+w-4,top+3,1,1,'#e9c57b');
    } else if (a.shirt===7 && back) {
      p.poly([[l+1,top],[l+w-1,top],[l+w-2,top+3],[l+4,top+5],[l+2,top+3]],c.d);
    } else if (!back && [1,5,6,9,11].includes(a.shirt)) {
      const seam=l+(side?w-2:4);
      p.rect(seam,top+2,1,5,c.d);p.rect(seam-1,top+1,2,1,c.h);
      if (a.shirt===5 || a.shirt===9) p.rect(seam,top+3,2,3,'#ded1ac');
    } else if(a.shirt===3 || a.shirt===10) p.rect(l+1,bottom-2,w-2,1,c.l);
    if (a.pants===3 || a.pants===7) {
      const hem=a.pants===7?29:26;
      p.poly([[l+1,bottom-1],[l+w-1,bottom-1],[l+w+1,hem],[l-1,hem]],denim.o);
      p.poly([[l+2,bottom],[l+w-2,bottom],[l+w,hem-1],[l,hem-1]],denim.m);
    }
  }

  function body(a,colors,side,back,pose) {
    const image=surface(),p=FarmArt.brush(image.getContext('2d'));
    const bob=pose===2||pose===4?-1:0;
    if (side) {
      const [knee,heel,lift,fKnee,fHeel,fLift,swing]=sidePoses[pose];
      leg(p,11,11+fKnee,11+fHeel,fLift,true,false,a,colors,true);
      arm(p,13,17+bob,-swing,0,a,colors,true);
      leg(p,12,12+knee,12+heel,lift,true,false,a,colors);
      torso(p,a,colors,true,false,bob);
      arm(p,11,17+bob,swing,0,a,colors);
    } else {
      const [left,right,swing,shift]=verticalPoses[pose];
      leg(p,10,10,9,left*-1,false,back,a,colors,back?left===0:left<0);
      leg(p,14,14,15,right*-1,false,back,a,colors,back?right===0:right<0);
      arm(p,7,17+bob,shift,swing,a,colors);
      arm(p,17,17+bob,shift,-swing,a,colors,true);
      torso(p,a,colors,false,back,bob);
    }
    return image;
  }

  // Each sheet belongs to one current appearance. Grow it on demand so opening
  // a large household never draws every relative's entire wardrobe up front.
  function create(raw,legacy=0,age=null) {
    const a=AvatarMaker.normalize(raw,legacy), years=AvatarMaker.visualAge(a,age);
    const colors={};
    for(const name of ['skin','hairColor','glassesColor','hatColor','shirtColor','pantsColor','shoeColor']) {
      colors[name]=AvatarMaker.shades(a[name]);
    }
    const bodyScale=years<3?.61:years<13?.75:years<18?.90:years<60?1:.94;
    const headOffset=16-Math.round(16*bodyScale);
    const heads=new Map(),frames=new Map();
    function frame(face='down',pose=0) {
      const key=face+pose;
      if (frames.has(key)) return frames.get(key);
      const output=surface(),d=output.getContext('2d');
      d.imageSmoothingEnabled=false;
      if (face==='left') {
        d.translate(width,0);d.scale(-1,1);d.drawImage(frame('right',pose),0,0);
      } else {
        const side=face==='right', rear=face==='up';
        if (!heads.has(face)) heads.set(face,side?profileLayers(a,colors,years):frontLayers(a,colors,years,rear));
        const {head,back}=heads.get(face);
        const bodyWidth=Math.round(width*bodyScale),bodyHeight=Math.round(height*bodyScale);
        const bob=pose===2||pose===4?-1:0;
        const headY=headOffset+bob;
        if (!rear) d.drawImage(back,0,headY);
        d.drawImage(body(a,colors,side,rear,pose),Math.round((width-bodyWidth)/2),height-bodyHeight,bodyWidth,bodyHeight);
        if (rear) d.drawImage(back,0,headY);
        d.drawImage(head,0,headY);
      }
      frames.set(key,output);
      return output;
    }
    return {frame,headOffset};
  }
  return {create};
})();
