/* Briarwood Farm, Waxhaw. The same terrier watches the phone and the gate. */
'use strict';
window.FarmHistoryArt=(()=>{
  const ink='#382332',cream='#ffeaba',white='#fffbe0',bark='#77402f',rust='#bd5c2d';
  const coat={x:ink,b:bark,o:rust,y:'#f59941',c:cream,w:white,s:'#c39580',
    n:'#251f2d',g:'#66515b',p:'#ff9294',r:'#bd3441'};
  function sprite(r,x,y,rows){
    rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(coat[v])r(x+i,y+j,1,1,coat[v]);}));
  }
  function icon(d){
    sprite(FarmArt.brush(d).rect,2,2,[
      '....xxxxxx....',
      '..xxoywwoyxx..',
      '.xyyowwwoyyyx.',
      'xybowwwwoyboxx',
      'xobwwwwwooboxx',
      '.xbwnnwwnnobx.',
      '..xwnnwwnnocx.',
      '..xwwwnnwwwcx.',
      '...xcwnnwwcx..',
      '....xcxxccx...',
      '....xrppprx...',
      '.....xxxx.....'
    ]);
  }
  function terrier({rect:r,ellipse:e,poly:f}){
    // White-tipped tail, saddle, far legs and two paws in the sunlight.
    e(149,62,24,3,'#4b703b');e(149,62,20,2,'#354e37');
    f([[159,41],[167,37],[171,29],[174,28],[175,33],[172,40],[164,46]],ink);
    f([[160,42],[168,37],[172,30],[173,30],[173,35],[171,39],[164,45]],white);r(166,39,1,1,cream);
    f([[166,39],[171,35],[170,39],[164,44]],rust);
    f([[134,41],[160,38],[162,43],[159,61],[150,61],[150,56],[154,55],[153,51],[140,51],[139,61],[130,61]],ink);
    for(const x of [131,151]){
      r(x+3,50,4,10,'#c39580');r(x,58,7,2,cream);
    }
    f([[130,36],[147,34],[151,37],[162,37],[167,40],[169,46],[167,53],[168,63],[157,63],[157,59],[160,57],[157,53],[145,54],[144,63],[133,63],[133,59],[136,56],[135,53],[131,49]],ink);
    f([[131,37],[146,35],[151,38],[162,38],[166,41],[168,46],[166,53],[167,62],[158,62],[158,60],[161,57],[157,52],[144,53],[143,62],[134,62],[134,59],[137,57],[136,52],[132,49]],cream);
    f([[132,40],[144,39],[151,38],[161,38],[155,49],[144,50],[142,60],[138,60],[139,52],[134,47]],white);
    f([[155,38],[163,39],[166,41],[167,47],[163,51],[157,48],[154,45]],rust);
    f([[156,38],[162,38],[166,41],[166,44],[163,42],[158,41]],coat.y);
    for(const x of [134,158]){r(x+1,59,5,2,white);r(x+2,61,1,1,coat.s);r(x+5,61,1,1,coat.s);}
    f([[137,29],[146,29],[150,38],[138,41]],ink);
    f([[138,31],[146,31],[149,38],[138,41]],cream);
    f([[130,38],[149,35],[151,39],[141,44],[132,44]],ink);
    f([[131,39],[149,36],[150,38],[141,43],[133,43]],'#d52937');
    r(142,40,2,1,'#ff7a3a');r(146,38,2,1,'#ff7a3a');
    e(136,44,2,2,bark);r(135,43,3,3,'#ffba26');r(135,43,2,1,white);
    sprite(r,119,14,[
      '............xxxxxxxxx',
      '.........xxxwwwwwwyyyxxx',
      '......xxxoywwwwwcyyyyyoyxxx',
      '....xxyyyywwwwwwwoyyoooyyyyxx',
      '..xxyyoyywwwwwwwwoooobooyyyyyxx',
      '.xyyoobowwwwwwwwwwooooboooooyyyx',
      'xyooobocwwwwwwwwwwooooboobboooox',
      'xoooobcwwwwwwwwwwwoooooobxbboox',
      '.xboobcwwwwwwwwwwwoooyyoobbbbox',
      '.xbobxcwwcyycwwwwwooyyyyooxbbx',
      '..xbbxwwcssscwwwwwooobbbbooxx',
      '...xxcwwcnnncwwwwwoonnnnboobx',
      '....xcwwnwnnnwwwwwwnwnnnnoobx',
      '....xcwwnnnnnwwwwwwnnnnnnoobx',
      '....xcwwcnnncwwwwwwcnnnnooocx',
      '....xcwwwwwwwwwwwwwwwwwwwocx',
      '....xcwwwwwwnnnnnnwwwwwwwwcx',
      '.....xcwwwwngggnnnnwwwwwwcx',
      '......xcwwwwnnnnnnwwwwwwcx',
      '.......xcwcwwnnnnwwwcwwcx',
      '........xcwwwwnnwwwwwwcx',
      '.........xccnnnnnnnnccx',
      '..........xcnnrpppnncx',
      '...........xxnrpppnxx',
      '.............xrpprx',
      '..............xxxx'
    ]);
  }
  function draw(canvas){
    canvas.width=192;canvas.height=68;
    const brush=FarmArt.brush(canvas.getContext('2d')),{rect:r,ellipse:e,poly:f}=brush;
    const n=FarmArt.noise;
    // Thin clouds and a low, hazy sun beyond the far tree line.
    for(const [i,c] of ['#69afb9','#80c1c3','#a6d6c9','#c3dfc8','#ffe6b2','#ffcf89','#ffa675'].entries())r(0,i*5,192,6,c);
    e(86,22,12,12,'#ffedb2');e(86,22,9,9,'#ffffdb');
    for(const [x,y,w] of [[17,6,24],[60,11,10],[91,16,17],[104,6,24],[146,10,34],[61,22,18]]){
      r(x-5,y+1,w+7,1,cream);r(x,y,w,1,white);e(x+(w>>1),y-1,w>>2,2,white);e(x+4,y-1,4,1,white);
    }
    for(const [x,y] of [[74,5],[80,8],[68,7]]){
      r(x-2,y,2,1,'#605269');r(x+1,y,2,1,'#605269');r(x,y+1,1,1,'#605269');
    }
    f([[0,21],[53,18],[65,26],[79,24],[94,29],[124,16],[165,26],[192,20],[192,40],[0,40]],'#ad8980');
    for(let x=0;x<192;x+=3)e(x,34+Math.round(Math.sin(x/11)*2),4,3+n(x,1)%4,'#587e71');
    r(0,35,192,33,'#f6cf60');
    f([[0,36],[46,39],[119,35],[192,36],[192,68],[0,68]],'#b1bd48');
    f([[0,37],[34,44],[62,46],[126,39],[192,42],[192,68],[0,68]],'#8bae40');
    f([[0,50],[59,55],[134,48],[192,50],[192,68],[0,68]],'#73993b');
    f([[36,42],[50,42],[73,47],[73,51],[64,54],[64,56],[108,68],[45,68],[43,61],[47,55],[65,49]],'#d99550');
    f([[36,42],[50,42],[73,47],[73,49],[60,54],[60,56],[100,68],[57,68],[47,61],[49,55],[65,49]],'#ffd479');
    for(let i=0;i<270;i++){
      const x=n(i,1)%192,y=37+n(i,2)%31;
      r(x,y,1+n(i,3)%4,1,i%3?'#ffed8555':'#9c653a55');
    }
    function tree(x,y,w){
      const h=w*2;
      f([[x-5,y],[x-2,y-3],[x-3,y-h],[x+3,y-h],[x+2,y-3],[x+5,y]],'#573634');
      r(x-2,y-h,2,h-3,'#a95630');
      for(const dx of [-w,w])f([[x,y-w],[x+dx,y-h],[x,y-w-5]],bark);
      for(const [dx,dy] of [[-1,0],[1,0],[0,.2],[.4,-.7],[-.4,-.9]]){
        const a=Math.round(x+dx*w*.73),b=Math.round(y-h+dy*w*.8);
        e(a,b,w,Math.ceil(w*.8),'#234f43');
        for(let i=0;i<20;i++){
          const j=(n(a,i)%w)-w/2,k=n(i,b)%w-w/2;
          e(Math.round(a+j),Math.round(b+k-w*.2),Math.ceil(w*.4),Math.ceil(w*.3),
            k>w*.2?'#397246':k>0?'#579342':j>0?'#88ac36':'#baca42');
        }
      }
    }
    tree(107,39,9);tree(10,42,10);tree(189,44,17);
    // Scattered sunlit leaf tips at the two edges of the scene.
    for(let i=0;i<55;i++){
      const x=n(i,4)%21,y=n(i,5)%9;
      r(173+x,y+1,1+n(i,7)%3,1,i%2?'#94b638':'#afc740');
      r(1+x,y+9,1+n(i,8)%2,1,i%2?'#90af38':'#cdd449');
    }
    // Gambrel roof, hayloft and cross-braced doors.
    const red='#ba3631',tile='#e55533',slate='#443041';
    e(49,44,31,2,'#6c743d');
    r(26,29,45,15,'#842937');r(27,28,29,15,tile);
    for(let x=29;x<56;x+=3)r(x,29,1,14,red);
    for(let x=58;x<70;x+=3)r(x,31,1,12,red);
    for(const x of [27,54,69])r(x,29,2,14,cream);
    for(const x of [58,64]){r(x,33,5,6,cream);r(x+1,34,3,4,slate);}
    f([[22,31],[29,17],[41,11],[58,11],[67,18],[75,31]],slate);
    f([[42,12],[58,12],[66,18],[53,18]],'#816070');
    f([[54,19],[66,19],[72,29],[59,29]],'#614255');
    r(41,11,17,1,'#ffbe6b');r(53,18,14,1,'#d08362');
    f([[24,31],[31,18],[41,13],[52,18],[59,31]],cream);
    f([[26,31],[32,19],[41,15],[51,19],[57,31]],red);
    r(36,19,10,9,cream);r(37,20,8,7,slate);r(37,20,1,7,'#9a5340');r(40,20,1,7,cream);
    r(27,29,29,1,cream);r(33,31,16,13,cream);r(34,32,14,12,'#912334');r(40,32,2,12,slate);
    for(let i=0;i<12;i++){r(34+i,32+i,2,1,cream);r(34+i,43-i,2,1,cream);}
    // Two stretches of fence leave the winding drive clear.
    for(const [x,w] of [[-3,36],[82,116]]){
      for(const y of [44,49]){
        r(x,y,w,4,bark);r(x,y,w,2,'#e09149');r(x,y,w,1,cream);
      }
      for(let i=x;i<x+w;i+=16){
        r(i,41,5,14,bark);r(i,41,3,13,'#ce743a');r(i,40,4,2,'#ffcc7b');r(i,43,1,10,cream);
        r(i+2,45,1,1,ink);r(i+2,50,1,1,ink);
      }
    }
    terrier(brush);
    for(let i=0;i<150;i++){
      const x=n(i,19)%192,y=55+n(i,10)%16;
      if(x>38&&x<85||x>122&&x<170&&y<66)continue;
      const h=2+n(i,11)%5;
      r(x,y-h,1,h,'#255742');r(x-1,y-2,1,2,'#40833c');r(x+1,y-3,1,2,'#b8ca40');
      if(i%4===0){
        const c=[white,'#ffbd29','#ff6456'][n(i,9)%3];
        r(x-2,y-h,4,2,c);r(x-1,y-h-1,2,4,c);r(x-1,y-h,2,2,'#e97d26');
      }
    }
  }
  return {icon,draw};
})();
