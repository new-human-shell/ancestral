// Transparent 28 × 26 sprites inside the phone's stepped 36 × 36 tiles.
'use strict';
window.FarmFieldIcons=(()=>{
  const ink='#20223b',cream='#fff6ce';
  const fish={
    colors:{x:ink,d:'#9d3440',r:'#ee5031',o:'#ff8a2e',y:'#ffcc51',w:cream,
      b:'#8ae6fd',a:'#245a89',h:'#fff'},
    rows:[
      '............................',
      '............................',
      '......................abbb..',
      '.....................bhh..b.',
      '.....................bb...b.',
      '.........xxxxxx.......bbbb..',
      '.........xrrrrxx............',
      '...........xooorxx...bb.....',
      '...........xoyyorx...bb.....',
      '.xx.......xxxxxxxxxxxx......',
      '.xyxx...xxryyyyyyyoooxx.....',
      '.xyyx...xrowwwwwwyyoooxx....',
      '..xyyxxxrooyyyyyyyooxxoyxx..',
      '..xrooooroyyyyyoooyxxxxoyx..',
      '...xxooorrroorroooyxhxxooxx.',
      '...xxrooooooooooooyxxxxyoxx.',
      '..xxrooorrroxxxoooyyyyooxx..',
      '..xyooxooooxryyoorrooowwxx..',
      '.xyyxxxooooxryyoorwwwwyyx...',
      '.xyox..xxoyxrrywwwwwwwxx....',
      '.xyxx....xyxxdwwwwwwxxx.....',
      '.xx......xxxxxxxxxxx........',
      '.............xyyorx.........',
      '.............xxrrxx.........',
      '...............xx...........',
      '............................'
    ]
  };
  const trees={
    colors:{x:ink,d:'#1d543e',g:'#3c9345',l:'#83c740',y:'#d8ee65',
      p:'#18465a',f:'#217674',t:'#39a385',s:'#72d68a',
      w:'#864027',b:'#c77634',h:'#ffc361'},
    rows:[
      '...................xx.......',
      '..................xssx......',
      '.................xstftx.....',
      '.................xttffx.....',
      '.......xxxx.....xstffpfx....',
      '.....xxyyylxx..xsttffppfx...',
      '....xyyyllllgx.xxxtfpfxxx...',
      '...xyllyllgglgx.xttffpfx....',
      '..xyllgglllgggxxtstffpfpx...',
      '..xylyllllggdgxstttfffpppx..',
      '.xyylllggggggdgxxxffpfxxxx..',
      '.xllgggllgddgdgxsstffpftx...',
      '.xgllgllggdgdddxtttfffppfx..',
      '..xgggggddggddxsttfffppppfx.',
      '..xdddgdwddgddgxxffpfppxxxx.',
      '...xxddwwdxddxxxttfffppfx...',
      '.....xxxwbxxx.xtstfffpppfx..',
      '.......xwbx..xstttffffpppfx.',
      '.......xwbx.xsttftffppfppppx',
      '.......xwbx.xxxxxpppppfxxxxx',
      '....l..xwbx......xxwbxx.....',
      '..xyg.xwbwwx..ly..xwbx..lg..',
      '.xlyllghhlggxgylggxwblgglyx.',
      'xggggggggggglgggggggggggggdx',
      '.xxxdddddddddddddddddddxxxx.',
      '....xxxxxxxxxxxxxxxxxxx.....'
    ]
  };
  const rocks={
    colors:{x:ink,d:'#394055',p:'#515c72',s:'#72849b',b:'#95aabd',
      h:'#c5dae0',w:'#f3fff7',g:'#f9d367',c:cream},
    rows:[
      '............................',
      '............................',
      '....................c.......',
      '..........xxxxxxxxx.c.......',
      '..........xwwwhhhhccwcc.....',
      '.......xxxwwwwhhhhbbcxx.....',
      '.......xwwwhhhhhbbbbcsxx....',
      '.....xxwwhhhcgbbbbbssspx....',
      '.....xwhhhccggbbbbbssspx....',
      '.....xhhccggbbbbbssssppxx...',
      '...xxhhhcgbbbbbbbsspppppx...',
      '...xhbbcggbbbbbssppsspppx...',
      '...xwccchhhhhhhssppsspppxx..',
      '...xwhhcchhhhhsppppsspppdx..',
      '...xwbbbgcbbbbpppppppppddx..',
      '...xhbcggssbbbppppppppdddx..',
      '...xccggsssbbbppppppppdddx..',
      '...xgsssssssssppppdddddddx..',
      '...xppppppppppdddddxxxxxxx..',
      '...xpppddddddddddddxwwhbbxx.',
      '....xxxxxxxxxxxxxxxwhhbsspx.',
      '..................xsssppddx.',
      '..xxxx.............xxxxxxx..',
      '.xwwbbxx.....xxxx...........',
      '.xhbsspx.....xhbsx..........',
      '..xxxxx......xxxx...........'
    ]
  };
  const guides={fish,trees,rocks};
  function draw(id,d,size=d.canvas.width){
    const {rows,colors}=guides[id];
    d.save();
    d.setTransform(size/36,0,0,size/36,0,0);
    rows.forEach((row,y)=>{
      for(let x=0;x<row.length;x++){
        const color=colors[row[x]];
        if(!color)continue;
        d.fillStyle=color;
        d.fillRect(x+4,y+4,1,1);
      }
    });
    d.restore();
  }
  return {draw};
})();
