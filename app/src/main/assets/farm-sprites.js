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
    '....ooooo',      '...ollllmoo',    '..olllmmmmmo',
    '..olllmmmmmmo',  '.olllmmmmmmmo',  '.olmmmmmmmmmo',
    '.olmmmmmmmmmmo', '.ommmmmdmmmmo',  '..ommmmmmmmmmo',
    '..odmmmdmmmmlmo','...odmmmddmmmmo','....odmmmmmmmo',
    '.....odmmmmmo',   '......odmmmmo',   '.......odddo'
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
  const longSleeves = new Set([3,5,7,10,11]);

  function sideHairBack(brush,a,h) {
    const shape = {6:'bob',7:'bob',8:'long',9:'waves',10:'pony',11:'bun',12:'braid',13:'long',14:'pigtail',17:'long',18:'long',19:'long',20:'pony',22:'pony'}[a.hair];
    if (!shape) return;
    const x = [11,12].includes(a.hair)?4:[10,20,22].includes(a.hair)?1:3;
    const y = a.hair===11?1:a.hair===12?11:a.hair===14||a.hair===20?10:a.hair===22?6:8;
    stamp(brush,x,y,hairTails[shape],h);
    if ([10,12,14].includes(a.hair)) brush.rect(x+1,y+(a.hair===12?7:1),3,1,'#c68a63');
    if (a.hair===18) brush.rect(x+2,10,1,8,'#b29785');
    if (a.hair===20) brush.rect(x+1,y+1,4,1,'#963e3d');
    if (a.hair===22) {
      brush.rect(x+2,y,2,2,'#f1b74c');brush.rect(x+1,y+5,4,1,'#d95981');
    }
    if (a.hair===13) {
      brush.rect(x+2,13,1,6,h.d);brush.rect(x+4,15,1,5,h.l);
    }
  }
  function sideHat(brush,a,hat) {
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
        if (a.hat===16) {r(4,7,3,3,hat.d);r(6,9,2,2,hat.m);r(10,14,4,1,hat.l);}
        break;
      }
      case 2: case 12: case 13: { // directional visor
        if (a.hat!==12) dome();
        r(5,5,13,2,hat.d);r(14,6,8,1,hat.l);r(16,7,7,1,hat.o);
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
        dome();r(4,5,3,10,hat.d);r(5,6,2,8,hat.m);r(7,5,9,2,hat.l);r(15,6,4,2,hat.o);break;
      case 11:
        r(6,0,12,6,hat.o);r(7,0,10,5,hat.m);r(7,4,10,1,band);r(8,1,1,3,hat.l);
        r(2,6,19,2,hat.o);r(3,6,16,1,hat.l);break;
      case 14:
        stamp(brush,5,3,['o...oo','oloomo','omommmo','.odomo','..o..o'],hat);break;
    }
  }

  function profileLayers(a,colors,years) {
    const {skin:s,hairColor:h,glassesColor:g} = colors;
    const back = surface(), head = surface(), brush = FarmArt.brush(head.getContext('2d'));
    const {rect:r} = brush;
    sideHairBack(FarmArt.brush(back.getContext('2d')),a,h);
    stamp(brush,4,2,profile,s);
    // Forehead slopes into the nose. A single outer pixel sets its projection.
    const nose = a.noseShape===1?17:a.noseShape===3?19:18;
    r(16,10,nose-15,2,s.m);r(nose,11,1,1,s.l);r(nose-1,12,1,1,s.d);
    r(15,13,2,1,s.d);r(16,14,1,1,s.l);
    if (a.expression===1) {r(15,13,3,1,'#fff4da');r(14,12,1,1,'#984c49');}
    if (a.expression===2) r(15,13,3,1,'#cf6470');
    if (a.faceShape===3) r(12,15,4,2,s.d);
    if (a.faceShape===1) r(11,13,3,2,s.l);
    if (a.facial) {
      if (a.facial!==5 && a.facial!==10) r(16,12,2,1,h.d);
      if (a.facial===13) {
        r(10,12,2,2,h.l);r(11,14,3,2,h.m);r(13,15,4,2,h.d);
        r(12,14,1,1,'#b5a497');r(15,15,1,1,'#d3c5b6');
      } else if ([4,7,8,9,12].includes(a.facial)) {
        r(10,13,4,2,h.d);r(12,15,5,2,h.m);r(13,17,a.facial===4?4:3,a.facial===4?2:1,h.d);
      } else if ([3,10,11].includes(a.facial)) {r(14,15,3,2,h.d);r(15,17,2,1,h.m);}
      else if (a.facial===1 || a.facial===6){r(12,14,1,1,s.d);r(14,15,1,1,h.d);r(15,16,1,1,s.d);}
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
        case 20: r(5,9,3,3,h.d);r(6,10,2,1,h.l);r(12,7,3,1,s.m);break;
        case 21: r(14,5,3,2,h.m);r(11,4,4,1,h.l);break;
        case 22: r(13,5,5,3,h.m);r(13,7,5,1,h.d);r(14,6,1,1,h.l);break;
        case 12: r(9,10,2,6,h.m);r(9,14,2,1,h.l);r(9,16,2,1,'#c68a63');break;
      }
    }
    // Eye against a pale sclera and an ear under the edge of the hair.
    const eyeHeight = a.eyeShape===3 || a.eyeShape===2 ? 1 : 2;
    r(14,9,3,eyeHeight,'#f1d9bd');r(16,9,1,eyeHeight,a.eyes);
    r(14,8,3,a.brows===3?2:1,h.d);r(9,10,2,2,s.m);r(9,11,1,1,s.d);
    if (a.detail===2) r(9,12,1,2,'#ebc768');
    if (a.detail===3 || a.detail===1) r(14,12,a.detail===3?2:1,1,'#c48b74');
    if (a.detail===4 || years>=60) r(13,12,1,1,s.d);
    if (a.hair && a.hair!==2 && a.hair!==23) {
      r(7,4,2,1,h.l);r(9,3,4,1,h.l);
      if ([1,3,8,9,10,11,12,14].includes(a.hair)) r(9,4,3,1,h.h);
    }
    if (a.glasses) {
      r(10,9,4,1,g.d);r(14,8,4,1,g.o);r(17,9,1,2,g.o);
      if(a.glasses!==4){r(14,9,1,2,g.o);r(15,11,2,1,a.glasses===8?'#d7bda9':a.glasses===10?g.l:g.d);}
      if(a.glasses===6){r(15,9,2,2,g.o);r(15,9,1,1,g.l);}
      if(a.glasses===7)r(16,12,1,2,g.d);
    }
    sideHat(brush,a,colors.hatColor);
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
    if (a.shirt===8 || a.shirt===2) {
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

  function frontOrRearHead(a,years,rear,hat) {
    // A cap's bill projects away from the viewer in the rear view.
    const rearBill=rear && [2,12,13].includes(a.hat);
    const layers=AvatarMaker.worldHead(rearBill?{...a,hat:0}:a,years,rear);
    if (rearBill) {
      const p=FarmArt.brush(layers.head.getContext('2d'));
      if (a.hat!==12) {
        p.poly([[11,14],[13,7],[19,4],[29,4],[35,8],[37,14],[35,16],[13,16]],hat.o);
        p.poly([[13,13],[15,8],[20,5],[28,5],[34,9],[35,14]],hat.m);
        p.rect(16,8,5,1,hat.l);p.rect(23,6,1,5,hat.d);
      }
      p.rect(12,13,24,3,hat.d);p.rect(21,13,6,2,hat.l);p.rect(23,13,2,2,hat.o);
    }
    return layers;
  }

  // Each sheet belongs to one current appearance. Grow it on demand so opening
  // a large household never draws every relative's entire wardrobe up front.
  function create(raw,legacy=0,age=null) {
    const a=AvatarMaker.normalize(raw,legacy), years=AvatarMaker.visualAge(a,age);
    const colors={};
    for(const name of ['skin','hairColor','glassesColor','hatColor','shirtColor','pantsColor','shoeColor']) {
      colors[name]=AvatarMaker.shades(a[name]);
    }
    const [headScale,bodyScale]=years<3?[.76,.55]:years<13?[.88,.74]:years<18?[.96,.90]:years<60?[1,1]:[.97,.94];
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
        if (!heads.has(face)) heads.set(face,side?profileLayers(a,colors,years):frontOrRearHead(a,years,rear,colors.hatColor));
        const {head,back}=heads.get(face);
        const bodyWidth=Math.round(width*bodyScale),bodyHeight=Math.round(height*bodyScale);
        const headWidth=Math.round(width*headScale),headHeight=Math.round(height*headScale);
        const headX=Math.round((width-headWidth)/2),bob=pose===2||pose===4?-1:0;
        const headY=height-Math.round(16*bodyScale)-Math.round(16*headScale)+bob;
        if (!rear) d.drawImage(back,headX,headY,headWidth,headHeight);
        d.drawImage(body(a,colors,side,rear,pose),Math.round((width-bodyWidth)/2),height-bodyHeight,bodyWidth,bodyHeight);
        if (rear) d.drawImage(back,headX,headY,headWidth,headHeight);
        d.drawImage(head,headX,headY,headWidth,headHeight);
      }
      frames.set(key,output);
      return output;
    }
    return {frame};
  }
  return {create};
})();
