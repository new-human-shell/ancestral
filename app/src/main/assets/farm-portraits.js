/* Tiny contact pictures for the fictional laptop. Every shape is drawn at 24 px. */
'use strict';
window.FarmPortraits=(()=>{
  const ink='#322538',cream='#fff4cf';
  // Sky, horizon, complexion, hair shadow, hair, reflected light, shirt.
  const faces={
    debbie:['#86c5c9','#c6e5c8','#efbe91','#17162d','#29263a','#514863','#31628a'],
    helen:['#718fb4','#f3deba','#eeb48a','#241728','#39202d','#734044','#528479'],
    jing:['#ef9591','#ffdfa2','#f2b78e','#231e35','#393047','#665269','#24847d'],
    eran:['#e5b566','#ffe3a3','#e5a37e','#352233','#57303c','#985248','#38645a'],
    bagel:['#e6bc62','#fcdf98','#f6c29a','#171a32','#2a2741','#545176','#c44649'],
    avery:['#88bace','#d5ebd8','#ffd0b4','#402128','#744632','#ac7547','#355d6c'],
    breezy:['#92cb9c','#cde699','#b76a49','#a16536','#eabe62','#fff5ac','#c65556']
  };
  function portrait(id,{rect:r,ellipse:e,poly:f}){
    const [sky,haze,skin,deep,hair,light,shirt]=faces[id];
    const shadow=AvatarMaker.mix(skin,'#87363b',.42),glow=AvatarMaker.mix(skin,cream,.32);
    const waves=id==='eran'||id==='breezy',bob=id==='bagel';
    r(0,0,24,24,sky);r(0,10,24,14,haze);
    for(const [x,y] of [[1,6],[20,8],[3,12]]){r(x-2,y,7,1,cream);r(x,y-1,3,1,cream);}
    // Back layers. Keep the silhouettes clear at contact-list size.
    if(id==='helen'){
      e(17,7,5,6,deep);e(17,6,4,5,hair);r(17,2,2,1,light);
      r(19,7,2,10,deep);r(20,10,2,5,hair);r(20,8,2,1,'#eea84b');
    }
    if(id==='jing'){
      e(15,4,5,4,deep);e(14,3,4,3,hair);r(12,0,6,1,deep);r(15,4,5,1,'#e48a48');
      r(18,3,4,1,cream);r(20,2,2,1,cream);
    }
    if(waves){
      for(const [x,y] of [[6,8],[5,12],[4,17],[6,20],[17,7],[19,11],[19,16],[18,20]]){
        e(x,y,4,4,deep);e(x,y-1,3,3,hair);r(x-2,y-2,2,1,light);
      }
    }
    const bottom=bob?17:id==='jing'||id==='helen'?14:20;
    e(12,9,8,8,deep);r(9,1,7,1,deep);r(4,9,17,bottom-9,deep);r(5,bottom,15,1,deep);
    if(bob){r(3,9,2,7,hair);r(19,9,2,7,hair);}
    // Shoulders, collar and neck.
    f([[1,24],[4,20],[9,18],[15,18],[20,20],[23,24]],ink);
    f([[2,24],[5,20],[9,19],[15,19],[19,20],[22,24]],shirt);
    r(9,18,6,3,shadow);r(10,20,4,2,skin);
    for(const x of [6,16])r(x,21,2,3,AvatarMaker.mix(shirt,cream,.24));
    if(id==='debbie'||id==='jing'){
      f([[7,20],[9,19],[12,22],[15,19],[17,20],[15,23],[12,22],[9,23]],cream);
    }else if(bob)r(4,23,16,1,cream);
    else {r(10,22,4,1,'#efaf56');r(11,23,2,1,cream);}
    // Jawline, ears, blush, eyebrows and highlights.
    e(12,11,7,8,shadow);r(5,12,15,3,shadow);
    e(12,11,6,7,skin);r(7,9,10,4,skin);r(9,17,6,1,skin);r(11,18,3,1,skin);
    for(const x of [7,14]){
      r(x,12,3,2,cream);
      r(x+1,12,2,2,ink);r(x+1,12,1,1,'#fff9ef');
      r(x,14,3,1,AvatarMaker.mix(skin,'#ea6a69',.55));
    }
    r(12,14,1,1,shadow);r(11,14,1,1,glow);
    r(10,16,4,1,'#914048');r(14,15,1,1,'#914048');r(11,17,2,1,glow);
    if(id==='debbie'||id==='breezy'){r(10,16,4,1,cream);r(11,17,3,1,'#9c4350');}
    if(id==='debbie'){
      for(const x of [6,13]){
        r(x,11,6,1,'#703653');r(x+1,14,4,1,'#703653');
        r(x,12,1,2,'#703653');r(x+5,12,1,2,'#703653');
      }
      r(12,12,1,1,'#703653');
    }
    if(id==='avery')for(const x of [7,9,15,17])r(x,14,1,1,'#bd7658');
    for(const x of [5,18])if(!bob){r(x,15,2,2,'#efa956');r(x,15,1,1,cream);}
    // Fringe and individual locks, painted over the forehead.
    e(12,6,7,4,hair);r(8,2,8,1,hair);if(id==='jing')r(12,1,4,1,light);
    if(bob){
      r(5,7,14,3,hair);r(6,8,12,1,light);r(10,8,1,2,deep);r(15,8,1,2,deep);
      for(const x of [4,18]){r(x,7,2,10,hair);r(x,9,1,5,light);}
      r(6,5,1,2,'#f47367');r(7,6,2,1,'#f47367');r(6,6,1,1,cream);
    }else if(id==='breezy'){
      for(const x of [5,9,13,17]){
        e(x,6,4,4,deep);e(x,6,3,3,hair);r(x-2,4,3,1,light);
      }
      r(8,7,9,2,'#4ba79a');r(6,8,3,2,'#4ba79a');r(16,8,3,2,'#4ba79a');
      for(const x of [9,12,15])r(x,7,1,1,cream);
      r(18,6,3,3,'#4ba79a');r(19,7,1,1,cream);
    }else{
      const part=id==='jing'?10:14;
      f([[7,10],[part,6],[18,10],[17,10],[17,11],[7,11]],skin);
      for(const x of [6,14])r(x+1,5,3,1,light);
      r(part-4,4,3,1,light);r(5,8,1,5,hair);
      r(18,8,1,5,hair);
      if(id!=='debbie')for(const x of [7,14])r(x,10,3,1,hair);
      if(id==='helen'){
        f([[6,7],[15,6],[10,10],[6,11]],hair);r(7,7,4,1,light);
        r(16,7,3,2,'#ffc148');r(17,7,1,1,cream);
        r(10,22,4,1,'#f6b14f');r(11,22,2,2,'#7acdc7');
      }
      if(id==='avery'){
        for(const [x,y] of [[18,15],[17,18],[16,21]]){
          e(x,y,2,2,deep);e(x,y-1,2,2,hair);r(x-1,y-2,2,1,light);
        }
        r(14,22,4,1,'#8bbdaa');
      }
      if(id==='eran')for(const [x,y] of [[5,10],[4,14],[6,18],[18,9],[19,13],[18,18]]){
        e(x,y,2,3,hair);r(x-1,y-2,2,1,light);
      }
      if(id==='debbie'){r(5,7,1,6,light);r(18,7,1,5,light);r(6,6,3,1,light);}
    }
  }

  function kite({rect:r,poly:f}){
    r(0,0,24,24,'#54a7e1');r(0,5,24,7,'#83cbec');r(0,12,24,4,'#b8e5ef');
    for(const [x,y] of [[0,4],[14,6],[19,5],[12,2]]){
      r(x,y,Math.min(24-x,8),1,'#d6f3fa');r(x+1,y-1,Math.min(23-x,6),1,'#fffef5');r(x+2,y-2,3,1,'#fffef5');
    }
    f([[0,12],[7,15],[17,14],[24,12],[24,24],[0,24]],'#77af72');
    r(0,14,24,10,'#b7d864');r(0,18,24,6,'#89bd52');r(0,22,24,2,'#73ae4b');
    for(const [x,y] of [[1,16],[4,22],[9,21],[13,22],[15,17],[21,15],[22,20]]){
      r(x,y,1,2,'#498756');r(x+1,y,1,1,cream);
    }
    // Windblown hair, a teal sleeve and a hand outstretched to the dog's nose.
    const colors={
      h:'#30202c',b:'#533743',l:'#926058',p:'#ffcf9c',s:'#dc8f72',
      t:'#117782',a:'#36b4b0',g:'#87e0cf',d:'#19445b',
      k:'#1c2032',f:'#42435a',w:'#fff6de',c:'#b3cccd',r:'#da5d54'
    };
    const scene=[
      '.......hhhhh............',
      '.....hhbbllbh...........',
      '....hbbbhhbbhh..........',
      '..hhbhhhhhhhhh..........',
      'hhbhlbhhhhppph..........',
      '..bhbhhhhsppp...........',
      '.hbhhhhhsppkhp..........',
      'hhhhhbhhpspppp.....k....',
      '..hbhhhtsspsp....k.kfk..',
      '.hhhhtgastss....kfkffk..',
      'hhttaggat.......kkwwkfk.',
      '..tagaaagt.....kwwwkwfk.',
      '.taaaataat...kkwwwkkfkk.',
      'taaaattgpp....cwccwkkk..',
      'aaaatttppppppp.kwcrrk...',
      'aaatttpppppss..kwwkkk...',
      'tttddtt........kwckfkk..',
      'dddttdddd......kwckkfkk.',
      'ddddd........wccwkkkwwkk'
    ];
    scene.forEach((line,y)=>{
      for(let x=0;x<line.length;x++)if(colors[line[x]])r(x,y+3,1,1,colors[line[x]]);
    });
  }

  function landscape(id,{rect:r,poly:f,ellipse:e}){
    const sunset=id==='sunset',lake=id==='lake';
    r(0,0,24,24,sunset?'#815080':'#509fc1');
    r(0,6,24,18,sunset?'#df6e78':'#73c5d6');
    r(0,10,24,14,sunset?'#ffad68':'#b3e2d9');
    for(const [x,y] of [[1,5],[15,8],[-3,10]]){
      r(x,y,9,1,cream);r(x+3,y-1,4,1,cream);
    }
    if(id==='flower'){
      f([[0,14],[7,11],[13,15],[24,10],[24,24],[0,24]],'#64a665');
      r(11,13,2,11,'#286155');
      for(const [x,y] of [[5,17],[15,15]]){e(x+2,y+2,4,2,'#347454');r(x,y+1,4,1,'#87c653');}
      for(const [x,y] of [[7,10],[11,5],[16,8],[15,13],[9,14]]){
        e(x,y,4,4,'#b44558');e(x,y-1,3,3,'#f37272');r(x-2,y-2,3,1,'#ffd3a6');
      }
      e(11,10,3,3,'#ad493b');e(11,9,3,2,'#ffc343');r(10,8,2,1,cream);
    }else{
      if(sunset){e(13,13,5,5,'#ffec97');r(8,11,10,1,'#ffcb72');}
      else{
        e(19,4,3,3,'#ffca60');
        f([[-1,16],[5,7],[9,11],[14,3],[24,16]],'#46638b');
        f([[3,17],[14,3],[12,12],[16,17]],'#6d9eb1');
        f([[9,10],[14,3],[19,10],[15,8],[13,10],[13,7]],'#f2f7e2');
      }
      f([[0,10],[6,13],[14,16],[24,11],[24,24],[0,24]],sunset?'#68355f':'#297067');
      if(sunset||lake){
        r(0,15,24,9,sunset?'#7f4b7b':'#2b80a6');
        for(let j=0;j<9;j+=2){
          r(8+j%3,15+j,10-j,1,sunset?'#ffb365':'#9bdbdb');
          r(j-3,16+j,4,1,sunset?'#d97c86':'#5bbdca');
        }
        if(lake){
          f([[6,17],[17,17],[15,19],[8,19]],ink);
          f([[11,10],[11,16],[6,16]],cream);f([[12,12],[16,16],[12,16]],'#ff8567');
        }else for(const [x,y] of [[5,6],[10,4]]){r(x,y,2,1,ink);r(x+2,y+1,1,1,ink);r(x+3,y,2,1,ink);}
      }else for(const [x,y] of [[1,12],[6,16],[20,10],[23,15]]){
        for(let j=0;j<3;j++)f([[x,y+3*j],[x-4-j,y+7+3*j],[x+4+j,y+7+3*j]],'#1e4a4d');
      }
    }
  }
  function draw(canvas,id){
    canvas.width=canvas.height=24;
    const brush=FarmArt.brush(canvas.getContext('2d'));
    if(Object.prototype.hasOwnProperty.call(faces,id))portrait(id,brush);
    else if(id==='kite')kite(brush);
    else landscape(id,brush);
  }
  function image(id){
    const canvas=document.createElement('canvas');
    draw(canvas,id);
    return canvas.toDataURL();
  }
  return {draw,image};
})();
