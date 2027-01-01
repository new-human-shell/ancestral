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
      '.......................abb..',
      '......................bh..b.',
      '......................b...b.',
      '..........xxxx.........bbb..',
      '..........xrrrxx............',
      '...........xroorx....bb.....',
      '............xoyorx...bb.....',
      '.xx.......xxxxxxxxxxx.......',
      '.xox....xxryyyyyyooorxx.....',
      '.xyox..xroowwwwwyyyooorx....',
      '..xyoxxrooyyyyyoooooxxyrx...',
      '..xrooroororooooooyxhxwoxx..',
      '...xroooroooorooooyxxxyoox..',
      '....xrooooroooodooyyyyxoxx..',
      '...xroooroooxxxooordoooxx...',
      '..xroodooooxryyooyroowwxx...',
      '..xyoxxoooyxroyyyrwwwyyx....',
      '.xyox..xoyyxrrywwwwwwxx.....',
      '.xrx....xxyxxdwwwwwxx.......',
      '.xx.......xxxxxxxxx.........',
      '.............xyorx..........',
      '..............xrx...........',
      '...............x............',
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
      '...........xxxxxxxx.c.......',
      '.........xxwwwhhhhccwcc.....',
      '.......xxwwhhhhhhbbbcxx.....',
      '......xwwhhhhhhbbbbbcspx....',
      '.....xwhhhhcgbbbbbsbsspx....',
      '.....xhhhcgwbbbbbsbssppx....',
      '....xwhhcgbbbbbbsbssspppx...',
      '....xhbcgbbbbbbsspssspppx...',
      '...xbscgbbbbbbssppsspppppx..',
      '...xwhcchhhhhhspppsspppppx..',
      '...xhbbgcbbbbbppppsspppddx..',
      '...xhbbswcbbbbpppppspppddx..',
      '...xhbbcgssbbbppppppppdddx..',
      '...xbcggsssbbsppppppppdddx..',
      '...xgsssssssssppppppdddddx..',
      '...xspppppppppddddddxxxxxx..',
      '...xpppddddddddddddxwhhbssx.',
      '....xxxxxxxxxxxxxxxbhbspppx.',
      '..................xssppdddx.',
      '..xxxx.............xxxxxxx..',
      '.xwhbsx.......xxx...........',
      'xhbssppx.....xhbpx..........',
      '.xxxxxx.......xxx...........'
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
