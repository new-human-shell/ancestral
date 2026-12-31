/* Two ivory bookcases and the little cedar chest between them. Coordinates
   are shelf-local so the wide shot, the close-up and the touch targets agree. */
'use strict';
window.FarmLoftGames=(()=>{
  const ink='#2c2034',paper='#fff1cd',lemon='#ffdd68',sky='#9de3e6',navy='#25305a',
    red='#bb3341',green='#428760',sand='#dbac7a',sun='#f3a52f',blue='#3369a3',
    plum='#693560',rose='#e56870',brown='#854239',chalk='#fff9e5';
  // Position, lid colour, ink colour, spine lettering, motif and optional short lettering.
  const cases={
    'right-top':[
      [10,38,92,59,'#7ba53c',paper,'Last Word','word'],
      [12,97,93,43,'#8e2837',paper,'Million Dollar Password','$','Password'],
      [10,140,99,30,ink,paper,'Tri-Ominos','tri'],
      [12,170,101,55,paper,red,'Rules of the Game!','ball','Rules'],
      [112,149,16,66,red,paper,'Crabs','claw'],
      [98,12,129,48,navy,lemon,'Telestrations','pen'],
      [104,60,120,44,'#fce3ae',ink,'Throw Throw Burrito','wrap','Burrito'],
      [105,104,126,48,sun,plum,'Pictionary Man','pen'],
      [128,152,95,44,'#455653',lemon,'Bogus','?']
    ],
    'right-2':[
      [10,44,101,52,'#cc4466',ink,'Say Anything','talk'],
      [13,96,101,49,'#a7244c',lemon,'Buzzword','bolt'],
      [14,181,104,40,'#eb8132',paper,'Consensus','tile'],
      [25,221,98,17,'#982336',lemon,'Party Game','die'],
      [111,49,40,48,paper,navy,'What Do You Meme?','talk','Meme'],
      [114,97,39,50,red,paper,'Never Have I Ever','','Ever'],
      [119,190,37,29,'#693137',paper,'Exploding Kittens','','EK'],
      [151,40,76,40,'#644055',paper,'Splickety Lit','tile','Lit'],
      [153,80,77,36,red,lemon,'Hedbanz','?'],
      [153,116,74,43,'#a8be53',plum,'Unicorn','ring'],
      [156,159,73,46,'#ad392c',paper,'Guesstures','claw','Gues.']
    ],
    'right-3':[
      [8,87,224,49,navy,paper,'Who Wants to Be a Millionaire?','star','Millionaire?'],
      [21,146,197,80,lemon,red,'Lego','brick']
    ],
    'right-tins':[
      [11,19,154,130,'#d8ab6d',paper,'Monopoly','car'],
      [167,114,65,104,navy,sky,'Star Wars PEZ','star','Pez']
    ],
    'left-top':[
      [28,42,112,53,blue,paper,'Pictionary','pen'],
      [105,109,116,27,red,paper,'Yahtzee','die'],
      [106,136,114,22,'#d2562e',paper,'Speed','bolt'],
      [13,144,92,25,red,lemon,'Scrabble','tile'],
      [11,169,92,31,paper,red,'Twister','dots'],
      [105,158,122,21,blue,lemon,'Risk','star'],
      [103,179,123,26,'#3f7086',lemon,'Trivial Pursuit DVD','pie','Trivial']
    ],
    'left-2':[
      [14,21,67,149,'#564181',lemon,'Caged Bingo','cage','Bingo'],
      [12,170,73,41,ink,lemon,'Bigger is Better','bolt','Bigger'],
      [109,10,116,44,paper,ink,'Escape Room','key'],
      [87,54,132,47,'#866239',paper,'Trivial Pursuit','pie'],
      [90,101,139,30,paper,rose,'Candy Land','ring'],
      [89,131,138,26,sky,red,'Battle of the Sexes','dots','Battle'],
      [85,157,143,44,blue,paper,'Clue','key']
    ],
    'left-3':[
      [11,7,90,28,blue,lemon,'Mastermind','dots'],
      [10,35,100,34,paper,red,'Movies','star'],
      [12,69,85,25,paper,navy,'Sequence','tile'],
      [9,94,84,49,'#175368',lemon,'Trivial Pursuit','pie','Trivial'],
      [10,143,75,54,sun,red,'Trivial Pursuit','pie','Trivial'],
      [85,151,36,24,ink,paper,'Poker Chips','chip','Chips'],
      [85,175,36,24,brown,paper,'Poker Chips','chip','Chips'],
      [112,37,113,51,ink,lemon,'Imaginiff','?'],
      [122,88,107,47,'#528fbf',paper,'Dicecapades!','die'],
      [123,135,104,38,navy,paper,'MindTrap','key'],
      [122,173,108,51,red,paper,'Apples to Apples','apple','Apples']
    ],
    'left-4':[
      [12,26,110,42,'#b28a9e',paper,'Family Fun','die'],
      [11,68,111,36,navy,paper,'Millionaire?','star'],
      [13,104,111,28,'#94b79c',ink,'Worst-Case Scenario','!','Worst Case'],
      [8,132,117,33,red,lemon,'Stratego','star'],
      [143,43,83,55,'#ab693b',paper,'Cribbage','dots'],
      [130,115,96,51,paper,brown,'750 pc Jigsaw','tile','Jigsaw']
    ],
    'left-base':[
      [67,77,152,52,paper,red,'Ticket to Ride','train'],
      [65,155,158,33,green,lemon,'Tripoley','chip'],
      [59,188,169,43,red,paper,'Scrabble','tile']
    ],
    chest:[
      [19,42,53,68,lemon,green,'Crayola','pen'],
      [63,194,66,33,red,lemon,'Uno','ring'],
      [100,43,96,24,blue,paper,'Anomia','star'],
      [96,67,105,24,sun,ink,'Clue','key'],
      [92,91,111,32,plum,lemon,'Malarky','?']
    ]
  };
  const rows={
    'left-games':[['left-top',0,34],['left-2',34,60],['left-3',94,50],['left-4',144,46],['left-base',190,50]],
    'right-games':[['right-tins',0,26],['right-top',26,98],['right-2',124,94],['right-3',218,22]]
  };
  function draw(id,k){
    if(!rows[id]&&!cases[id])return false;
    const {r,oval,text,level:L}=k,whole=!!rows[id];
    const dark='#27172f50',shine='#fffad963';
    function row([key,top,h]){
      const s=h/240,items=FarmWilmingtonShelves[key];
      const Y=y=>top+y*s;
      function panel(x,y,w,b,c){r(x,Y(y),w,b*s,c);}
      function shineEdge(x,y,w,b){
        panel(x+1,y+1,w-2,2,shine);panel(x+1,y+3,2,b-5,shine);
        panel(x+w-5,y+2,4,b-2,dark);panel(x,y+b-5,w,4,dark);
      }
      // Icons are miniature pixel stamps, drawn in the box's local coordinates.
      function mark(m,x,y,w,b,fg,bg){
        const a=w/16,v=b/16;
        const p=(i,j,z,t,c)=>panel(x+a*i,y+v*j,a*z,v*t,c);
        const o=(i,j,z,t,c)=>oval(x+a*i,Y(y+v*j),a*z,v*t*s,c);
        const type=(str,c)=>text(str,x+a,Y(y+v),w-2*a,14*v*s,c);
        if(m==='tri'){
          for(let j=0;j<7;j++)p(7-j,2*j+1,2+2*j,2,'#746880');
          for(const [i,j] of [[7,5],[4,12],[10,12]])p(i,j,2,2,paper);
        }else if(m==='pen'){
          for(let j=0;j<10;j++){p(10-j,2+j,4,4,ink);p(10-j,2+j,3,3,lemon);}
          p(11,1,3,3,rose);p(1,13,2,2,paper);p(0,15,1,1,navy);
        }else if(m==='pie'||m==='star'||m==='chip'||m==='ring'||m==='ball'||m==='cage'){
          o(8,8,7.5,7.5,ink);o(8,8,6.5,6.5,m==='ball'?chalk:lemon);
          if(m==='cage'){
            o(8,8,5.5,5.5,plum);
            for(let i=4;i<=12;i+=2)p(i,4,1,9,rose);
            p(2,7,13,1,lemon);p(1,14,14,2,ink);
          }else if(m==='pie'){
            p(3,4,5,5,rose);p(8,8,5,5,blue);p(8,3,4,5,green);o(8,8,2,2,paper);
          }else if(m==='ball'){
            p(3,7,11,2,red);p(7,2,2,12,navy);o(8,8,2,2,navy);
          }else{
            o(8,8,4.9,4.9,bg);
            if(m==='star')for(let i=0;i<4;i++)p(7-i,4+i,2+2*i,8-i*2,fg);
            if(m==='chip')for(const i of [2,12])p(i,7,2,2,paper);
          }
        }else if(m==='train'||m==='car'){
          p(4,4,8,6,navy);p(2,8,13,4,red);p(5,5,3,3,sky);p(9,5,2,3,sky);
          if(m==='train'){p(2,2,2,6,ink);p(1,1,4,2,paper);p(9,2,6,7,navy);}
          for(const i of [4,12]){o(i,12,2,2,ink);p(i,12,1,1,paper);}
        }else if(m==='die'||m==='tile'||m==='word'){
          if(m==='word')o(8,8,7,7,paper);
          else{p(1,1,14,14,ink);p(2,2,12,12,paper);}
          if(m==='die')for(const i of [4,10])for(const j of [4,10])p(i,j,2,2,navy);
          else text(m==='word'?'W':'A',x+3*a,Y(y+3*v),10*a,10*v*s,m==='word'?red:ink);
        }else if(m==='talk'){
          p(1,3,14,9,paper);p(3,12,4,2,paper);p(3,14,2,1,paper);
          for(let i=4;i<13;i+=3)p(i,7,2,2,red);
        }else if(m==='brick'||m==='dots'){
          if(m==='brick')p(1,4,14,10,red);
          [red,blue,green,sun].forEach((col,i)=>o(5+i%2*6,5+(i>>1)*6,2.4,2.4,col));
        }else if(m==='apple'||m==='wrap'){
          if(m==='apple'){o(5,9,4,5,lemon);o(10,9,4,5,lemon);p(8,0,2,3,brown);p(10,1,5,3,green);}
          else{p(3,2,10,12,brown);p(4,3,8,10,lemon);p(4,9,8,5,paper);p(4,13,8,2,sky);}
          p(5,7,1,2,ink);p(10,7,1,2,ink);p(7,10,3,1,ink);
        }else if(m==='bolt'){
          for(let i=0;i<7;i++){p(8-i,i+1,5,2,lemon);p(8-i,i+8,4,1,lemon);}
        }else if(m==='key'){
          o(5,6,4,4,sun);o(5,6,2,2,ink);p(7,6,8,2,lemon);p(12,8,2,3,lemon);
        }else if(m==='claw'){
          p(2,4,3,4,fg);p(11,4,3,4,fg);p(4,8,8,4,fg);p(5,9,1,1,bg);p(10,9,1,1,bg);
          for(let i=1;i<5;i++){p(4-i,10+i,1,2,fg);p(11+i,10+i,1,2,fg);}
        }else type(m,fg);
      }
      function pack([x,y,w,b,bg,fg,title,m,short],i){
        panel(x+2,y+3,w,b,ink);panel(x,y,w,b,ink);panel(x+1,y+1,w-2,b-2,bg);
        // A printed band, folded lid and offset seam stay fixed as the type gains detail.
        panel(x+1,y+b*.69,w-2,b*.28,'#24193922');
        panel(x+2,y+3,w-5,1,shine);
        if(L>=2){
          panel(x+w-8,y+1,1,b-2,'#351b3229');
          for(let j=0;j<4;j++)panel(x+w-8+j,y+b-5-j,1,.75,shine);
        }
        if(L>=3&&m==='talk')for(let j=4;j<w-4;j+=3)panel(x+j,y+2,1,1,paper);
        shineEdge(x,y,w,b);
        if(w<20){
          if(!whole||L>=3)k.vtext(title,x+2,Y(y+3),w-5,(b-8)*s,fg);
          return;
        }
        let tx=x+4,tw=w-9,ty=y+3,th=b-8;
        const badge=Math.min(w*.21,b*s*.83,whole?19:31);
        if(m==='cage'||m==='car'||key==='right-tins'||m==='brick'){
          if(m==='car'){panel(x+5,y+7,w-10,b*.3,red);panel(x+9,y+9,w-18,2,shine);}
          if(!whole||h>23)mark(m,x+w*.23,y+b*.37,w*.54,b*.57,fg,bg);
          ty+=4;th=b*.29;
        }else if(m&&badge>5&&w>44){
          mark(m,x+4,y+b*.48-badge/(2*s),badge,badge/s,fg,bg);
          tx+=badge+1;tw-=badge+1;
        }
        if(m==='talk'&&w>80){panel(tx-1,ty+1,tw+1,th-2,paper);tx+=2;tw-=4;}
        const pixels=[0,264,432,720,1120][L]/240;
        const px=tw*pixels*(whole?(id==='left-games'?.72:.78):key==='right-3'?.72:1);
        const split=title.lastIndexOf(' '),lines=[title.slice(0,split),title.slice(split+1)];
        const two=split>0&&px<title.length*5.9&&px>Math.max(...lines.map(l=>l.length))*5.6&&th*s*pixels>=17;
        const label=short&&px<title.length*5.9?short:title;
        const extra=items[i].split(' · ').slice(1);
        const note=L>=2&&extra.length&&s*th*pixels>29&&extra[0].length*6<px;
        const labelHeight=note?th*.63:th;
        if(two){
          lines.forEach((str,j)=>text(str,tx,Y(ty+j*th*.52),tw,th*s*.46,fg));
        }else if(px<label.length*5.45||th*s*pixels<6){
          panel(tx,ty+th*.25,tw*.78,th*.23,fg);
          panel(tx,ty+th*.62,tw*.5,th*.12,shine);
        }else{
          if((fg===paper||fg===lemon)&&(!whole||L>1))text(label,tx+1,Y(ty+1),tw,labelHeight*s,ink);
          text(label,tx,Y(ty),tw,labelHeight*s,fg);
          if(note)text(extra[0],tx,Y(ty+th*.68),tw,th*.27*s,fg);
        }
        if(L>=2){
          panel(x+2,y+2,w*.3,.7,chalk);panel(x+w-4,y+3,.6,b*.62,dark);
          panel(x+2,y+b-3,w-6,.5,shine);
        }
        if(L>=3){
          for(let j=0;j<4;j++)panel(x+3+j*.9,y+b-3-j*.6,.75,.8,paper);
          if(w>50&&b>20)for(let j=0;j<7;j++)panel(x+w-4+j*.34,y+b-8,.24,4+j%2,j%2?ink:paper);
        }
        if(L>=4&&extra.length>1&&extra.at(-1).length*6<px)text(extra.at(-1),tx,Y(y+b-4),tw,3*s,paper,'right');
      }
      const wood=key==='chest';
      panel(0,0,240,240,ink);panel(6,0,228,228,wood?'#1f2440':'#4b3340');
      panel(10,18,218,210,wood?'#29284a':'#654348');
      for(let i=0;i<3;i++)panel(9,18+i*85,221,3,dark);
      if(wood){
        for(let j=0;j<13;j++)panel(10+j*17,0,6,122,navy);
        panel(0,119,240,121,brown);panel(0,121,240,6,sun);panel(7,132,226,61,ink);
        panel(10,134,220,56,'#a85131');panel(12,138,216,5,'#cd7641');
        for(let i=0;i<28;i++)panel(13+i*23%176,146+i*13%43,10+i%9,1,dark);
        panel(110,131,20,17,ink);panel(113,133,14,12,sun);panel(119,137,3,6,ink);
      }else if(key==='left-top'){
        panel(7,94,226,14,sand);panel(7,94,226,5,paper);
        for(let j=0;j<3;j++){panel(156+j*20,37-j*7,16,57+j*7,[green,sun,red][j]);panel(159+j*20,56,9,11,lemon);}
      }else if(key==='right-2'){
        panel(8,145,105,36,'#c27730');panel(9,146,103,4,sun);
        panel(151,20,66,20,plum);panel(161,9,35,23,red);panel(168,13,18,10,lemon);
      }else if(key==='left-base'){
        panel(63,129,152,26,navy);panel(67,135,147,6,rose);
        for(let j=0;j<3;j++){panel(13,63+j*50,44,47,sand);panel(10,61+j*50,48,8,paper);panel(25,72+j*50,24,7,brown);}
      }else if(key==='left-4'||key==='left-2'){
        panel(136,99,88,12,ink);panel(136,102,86,6,sun);
        panel(102,201,115,19,navy);panel(158,205,15,7,sand);
      }else if(key==='right-3'){
        panel(0,0,240,76,'#476294');panel(0,76,240,12,sand);
      }
      cases[key].forEach(pack);
      if(!wood){
        for(const x of [0,231]){panel(x,0,9,240,sand);panel(x+1,0,5,240,paper);panel(x,0,1,240,chalk);}
        panel(0,232,240,8,sand);panel(0,231,240,5,paper);panel(0,230,240,1,chalk);
        if(L>1)for(const x of [4,235])for(let j=0;j<4;j++)panel(x,20+j*55,1.4,2,brown);
      }
    }
    (rows[id]||[[id,0,240]]).forEach(row);
    return true;
  }
  draw.find=(id,x,y)=>{
    const boxes=cases[id];
    if(boxes)for(let i=boxes.length-1;i>=0;i--){
      const [u,v,w,h]=boxes[i];
      if(x*240>=u&&x*240<=u+w&&y*240>=v&&y*240<=v+h)return i;
    }
    return -1;
  };
  // Frame the painted lid, then let another tap or pinch take the player closer.
  draw.focus=(id,i)=>{
    const box=cases[id]?.[i];
    if(!box)return null;
    const [x,y,w,h]=box;
    return [(x+w/2)/240,(y+h/2)/240,Math.max(1.5,Math.min(4,215/Math.max(w,h)))];
  };
  draw.row=(id,y)=>rows[id]?.find(([,a,b])=>y*240>=a&&y*240<a+b)?.[0];
  return draw;
})();
