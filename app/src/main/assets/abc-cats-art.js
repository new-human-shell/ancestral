/* Two sets of kitten sprites. The pixel cats are drawn on a fixed grid, the
   soft cats from curves. All artwork stays local, including the knitted wall. */
'use strict';
window.ABCCatArt=(()=>{
  // Shadow, coat, light, ear, outline. Distinct forehead markings double as a
  // second way of telling cats apart, even without the optional letter tags.
  const coats=[
    ['#c53649','#fa6069','#ff9a85','#9f354b','#83283b'],
    ['#e79b2b','#ffcf4c','#ffe991','#ff9771','#a95727'],
    ['#4f9d40','#8bcc50','#bbe877','#edaa64','#38623b'],
    ['#317cd7','#5bbafa','#b8ecff','#ed99ad','#294f96'],
    ['#8552c5','#b881f5','#e5bbff','#f78fba','#562e83'],
    ['#ed6828','#ff9139','#ffc972','#f85c3b','#9a431f'],
    ['#1a9d98','#47d7bb','#aaffdb','#ffac99','#206265'],
    ['#d34497','#ff8bc5','#ffd1ea','#ff638d','#992566'],
    ['#564959','#7b7188','#b4acbf','#ea8f9a','#382d4c'],
    ['#c09b8c','#fff3e2','#ffffff','#ffafbe','#805143'],
    ['#363050','#665e87','#a9a4ba','#9587a6','#3c3258']
  ];
  const names=['Red','Gold','Green','Blue','Violet','Orange','Mint','Pink','Slate','White','Mystery'];
  const labels='RYGBVOMPSW?';
  const ink='#302039',cream='#fff9dc';
  const bitmap=[
    '   ###            ###   ',
    '  #LLL#          #LLL#  ',
    '  #LeLL#  ####  #LLeL#  ',
    '  #LeeeL##LLLL##LeeeL#  ',
    '  #LeeeLLLccccLLLeeeL#  ',
    '  #LeLLccccccccccLLeL#  ',
    '  #LLccccccccccccccLL#  ',
    '  #Lccccccccccccccccc#  ',
    ' #Lccccccccccccccccccc# ',
    ' #cccccccccccccccccccc# ',
    ' #cccIIIccccccccIIIccc# ',
    '#scccWIILccccccLIIWcccs#',
    '#scccIIIccccccccIIIcccs#',
    '#sccccIccLLnnLLccIccccs#',
    '#sccppccLLLIILLLccppccs#',
    ' #scccccLLILLILLcccccs# ',
    '  #sscccccLLLLcccccss#  ',
    '  #csssccccccccccsssc#  ',
    '  #cccssssLLLLssssccc#  ',
    '  #cccccLLLLLLLLccccc#  ',
    '  #sccscLLLLLLLLcsccs#  ',
    '   #scsccLLLLLLccscs#   ',
    '   #ssLcccsLLscccLss#   ',
    '    #Lccccc##cccccL#    ',
    '    #sccscs##scsccs#    ',
    '     ######  ######     '
  ];
  const marks=[
    [' # # ','#####',' ### ','  #  '],['# # #','# # #','  #  '],['  #  ',' ### ','  #  '],
    ['  #  ','#####','  #  ','  #  '],['#   #',' # # ','  #  '],['# # #',' # # ','  #  '],
    [' ##  ','#  # ',' ##  '],['#   #','#####','#   #'],['#####','  #  ','  #  '],['#####','#   #','#   #']
  ];
  function dotCat(c,k,blink,headOnly=false,happy=false,palette=coats[k]){
    const [s,coat,L,e,edge]=palette;
    const colors={'#':ink,s,c:coat,L,e,p:'#f78385',I:ink,W:'#fff',n:'#803b4c'};
    for(let y=0;y<(headOnly?18:bitmap.length);y++){
      const line=bitmap[y];
      for(let x=0;x<line.length;x++){
        const ch=line[x];
        if(ch===' ')continue;
        const eye=blink&&y>=10&&y<=13&&((x>4&&x<9)||(x>14&&x<19));
        c.fillStyle=eye?(y===12&&x!==8&&x!==15?ink:coat):colors[ch];
        c.fillRect(x,y,1,1);
      }
    }
    if(happy){
      c.fillStyle=ink;c.fillRect(10,14,4,2);
      c.fillStyle='#f17579';c.fillRect(11,15,2,1);
    }
    if(k===10){
      c.fillStyle=s;c.fillRect(4,8,16,9);
      c.fillStyle=cream;
      [' #### ','##  ##','    ##','   ## ','  ##  ','  ##  ','      ','  ##  '].forEach((l,y)=>{
        for(let i=0;i<l.length;i++)if(l[i]==='#')c.fillRect(i+9,y+8,1,1);
      });
    }else {
      c.fillStyle=k===9?edge:s;
      marks[k].forEach((l,y)=>{for(let i=0;i<l.length;i++)if(l[i]==='#')c.fillRect(i+10,y+4,1,1);});
    }
  }
  function gradient(c,y,h,...stops){
    const g=c.createLinearGradient(0,y,0,y+h);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
  }
  function shape(c,path,fill,stroke,width=1){
    const p=new Path2D(path);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p);}
  }
  function oval(c,x,y,w,h,color,angle=0){
    c.beginPath();c.ellipse(x,y,w,h,angle,0,2*Math.PI);c.fillStyle=color;c.fill();
  }
  function softCat(c,k,blink,headOnly=false,happy=false,palette=coats[k]){
    const [s,coat,L,e,edge]=palette,eyes='#412333';
    c.lineCap=c.lineJoin='round';
    const fur=gradient(c,3,60,L,coat,coat,s);
    // Tufts, cheeks, socks, muzzle and a different glint in each eye.
    if(!headOnly){
      shape(c,'M10 50 Q1 73 17 84 Q29 93 47 87 Q64 91 70 70 L66 48 Z',gradient(c,45,44,s,coat,L),edge,2);
      oval(c,40,73,15,13,L);
      for(let i=0;i<2;i++){
        c.save();if(i){c.translate(80,0);c.scale(-1,1);}
        shape(c,'M13 60 Q15 86 30 88 Q44 88 37 73 L31 60',gradient(c,66,20,coat,L),edge,1.6);
        shape(c,'M23 82 L25 86 M29 83 L30 87',null,s,1.4);
        c.restore();
      }
    }
    shape(c,'M5 36 Q3 20 8 5 Q11 -2 27 13 Q41 9 53 13 Q69 -2 72 5 Q77 19 75 36 Q85 44 75 53 Q77 61 63 64 Q38 77 17 64 Q4 61 5 53 Q-5 44 5 36Z',fur,edge,2);
    for(let i=0;i<2;i++){
      c.save();if(i){c.translate(80,0);c.scale(-1,1);}
      shape(c,'M9 27 Q9 10 12 8 Q15 7 23 16 Q15 19 9 27',e);
      shape(c,'M4 42 Q23 47 5 48 M7 53 Q24 51 10 57',s);
      oval(c,17,49,6,3,'#fa7c724d');
      shape(c,'M15 30 Q19 25 25 27',null,s,2.6);
      c.restore();
    }
    if(k===10){
      oval(c,40,43,24,20,s);
      c.fillStyle=cream;c.textAlign='center';c.font='bold 42px sans-serif';c.fillText('?',40,58);
      return;
    }
    marks[k].forEach((line,y)=>{for(let x=0;x<5;x++)if(line[x]==='#')oval(c,34+3*x,14+3*y,1.9,2,s);});
    oval(c,40,52,13,8,L);
    for(let i=0;i<2;i++){
      c.save();if(i){c.translate(80,0);c.scale(-1,1);}
      if(blink)shape(c,'M14 41 Q21 48 29 41',null,eyes,3);
      else if(headOnly){
        oval(c,21,40,9.5,9,eyes);
        oval(c,21,40.5,8.3,8.4,gradient(c,32,16,eyes,eyes,'#b17845'));
        oval(c,20,39,6.4,6.4,ink);
        oval(c,18,36,3.1,3,'white');oval(c,24,44,1.7,1.7,cream);
        shape(c,'M9 35 Q13 36 16 33',null,eyes,2.5);
      }
      else{
        shape(c,'M12 38 Q24 29 31 42 Q24 51 15 44 Z','#fffceb');
        oval(c,22,40,6.9,7.2,gradient(c,33,14,eyes,eyes,'#986044'));
        oval(c,22,39,4.6,5.4,'#362332');
        oval(c,i?25:19,37,2.25,2.3,'#fff');oval(c,i?19:25,42,1.25,1.25,cream);
        shape(c,'M10 35 L14 36 Q25 29 31 41 Q25 33 14 40 Z',eyes,eyes,1);
      }
      c.restore();
    }
    shape(c,'M35 47 Q40 45 45 47 Q40 55 35 47',eyes);
    if(happy){
      shape(c,'M31 52 Q35 56 40 51 Q45 56 49 52 Q46 64 40 64 Q34 64 31 52',eyes,eyes,1.4);
      shape(c,'M35 60 Q40 56 45 60 Q40 67 35 60','#f37a7d');
    }else shape(c,'M31 53 Q36 59 40 51 Q44 59 49 53',null,eyes,1.8);
    shape(c,'M14 59 Q39 75 66 59',null,'#fff9d641',1.5);
  }
  // Each parlor coat has its own silhouette. The same piece travels with
  // the kitten in the jumping frames and stays visible with its eyes shut.
  const trimmings=[
    [8,3,[' ##  ## ','#WW##WW#','#WppppW#',' #WppW# ','  #WW#  ','   ##   ']],
    [6,0,['     ##     ','##  #YY#  ##','#Y##YWWY##Y#','#YYYYBBYYYY#',' #YYYBBYYY# ',' #WYYYYYYW# ','  ########  ']],
    [7,0,['     ######','### #LLLLL#','#LL#LLGGG# ',' #LLGG###  ','  ##G#     ','    #      ']],
    [2,1,['    ############    ','  ##WWWWWWWWWWWW##  ',' #WWWW#WWWWWW#WWWW# ','#WWWWWWWWOOOWWWWWWW#','#WWWWWWWWOOOOWWWWWW#','#WWWWWWWWWWWWWWWWWW#',' WWW############WWW ',' WW#            #WW ',' W#              #W ']],
    [11,2,[' ###    ### ','#WWp####pWW#','#pppPppPppp#','#pppPwwPppp#','#WWp####pWW#',' ###    ### ']],
    [4,0,['    ###  ###    ','   #ooo##ooo#   ','   #oooooooo#   ',' ##oOOOOOOOOo## ','#oooooooooooooo#',' ############## ']],
    [5,1,[' ####    #### ','#WWWW####WWWW#',' #WWWWWWWWWW# ',' #BBBBYYBBBB# ','  #WWWYYWWW#  ','   ########   ']],
    [2,1,['    #    ','   #W#   ','  #WYW#  ',' #WYYYW# ','#WYYYYYW#',' ##WYW## ','   #W#   ','    #    ']],
    [2,8,['  YYYYY  ',' Y     Y ','Y       Y','Y       Y','Y       Y',' Y     Y ','  YYYYY  ']],
    [1,0,[' ###              ### ','#ooo#            #ooo#','#oPo#  ########  #oPo#','#oooo##oooooooo##oooo#',' #oooooooW##Wooooooo# ','  #ooooooWWWWoooooo#  ','   #oo##########oo#   ']]
  ];
  function stitches(c,x,y,lines){
    const colors={'#':ink,W:'#fffaf0',w:'#ffebcf',Y:'#ffcb3b',O:'#ff8d1b',o:'#a76539',B:'#196bce',
      p:'#fa628f',P:'#ad274a',L:'#cbf252',G:'#4c952b'};
    lines.forEach((line,j)=>{
      for(let i=0;i<line.length;i++)if(line[i]!==' '){
        c.fillStyle=colors[line[i]];c.fillRect(x+i,y+j,1,1);
      }
    });
  }
  function dress(c,pixel,k){
    if(pixel){
      if(k===8){
        stitches(c,...trimmings[k]);stitches(c,13,8,trimmings[k][2]);
        c.fillStyle='#ffcb3b';c.fillRect(10,11,4,1);
      }else stitches(c,...trimmings[k]);
      if(k===3){
        c.fillStyle='#fffaf0';
        for(const x of [1,21])c.fillRect(x,9,2,6);
        c.fillStyle='#b8273d';c.fillRect(5,17,14,2);c.fillRect(15,19,2,4);
      }
      return;
    }
    const white='#fffaf0',gold='#ffc930',choc='#773927',toast='#b87040',petal='#ff618a';
    const fill=(d,col,edge=choc)=>shape(c,d,col,edge,2.4);
    switch(k){
      case 0:
        fill('M40 25Q18 12 32 8Q37 6 40 12Q48 2 53 12Q55 16 40 25',petal,'#a8234a');
        oval(c,34,12,3,2,white);break;
      case 1:
        fill('M25 23L20 6L32 13L40 2L48 13L60 6L55 23Q40 27 25 23Z',gradient(c,2,22,white,gold,'#ee8a18'));
        shape(c,'M27 20H53',null,white,2);
        fill('M40 10L45 16L40 22L35 16Z','#61beff','#385999');break;
      case 2:
        fill('M37 21Q19 23 18 5Q34 5 37 21M37 21Q38 1 61 2Q58 23 37 21',gradient(c,2,20,'#edf854','#60bf34'),'#367e2c');
        shape(c,'M27 13L38 22L51 10M38 22L40 26',null,'#39802c',2);break;
      case 3:
        fill('M4 48Q-2 7 40 6Q82 7 76 48Q72 65 40 70Q9 65 4 48Z M8 47Q12 63 40 65Q68 63 72 47Q69 26 40 26Q11 26 8 47Z',
          gradient(c,10,60,white,white,'#c1dbf8'),'#4562a1');
        for(const x of [27,53])oval(c,x,16,2.7,3,ink);
        fill('M36 17Q38 13 41 15L49 21L38 22Q35 22 36 17','#ff9229','#bc5828');
        fill('M57 68L65 80L55 82L50 70 M11 60Q40 73 69 60L67 69Q40 80 13 69Z','#e13852','#9e2c40');break;
      case 4:
        c.save();c.translate(56,18);c.rotate(.27);
        fill('M0 0Q-23-22-20 2Q-21 21 0 7Q21 21 20 2Q23-22 0 0Z',petal,'#9e2c59');
        shape(c,'M-13 1L0 3L13 1',null,'#be2a54',3);
        oval(c,0,3,6,6,'#a42b54');oval(c,0,3,4.5,4.5,'#ffb5c3');c.restore();break;
      case 5:
        fill('M23 20L26 5Q27 0 39 6Q53 0 54 5L57 20',toast);
        shape(c,'M25 15H55',null,gold,4);
        fill('M11 13Q40 23 69 13Q65 26 40 25Q15 26 11 13Z',toast);break;
      case 6:
        fill('M19 6Q40 11 61 6L56 24Q40 27 24 24Z',white,'#3c5088');
        shape(c,'M24 18Q40 21 56 18',null,'#3162a1',5);oval(c,40,19,4.6,4.6,gold);break;
      case 7:
        fill('M18 4L23 13L32 18L23 22L18 31L14 22L5 18L14 13Z',gold,'#ae3468');
        oval(c,18,18,4,4,white);break;
      case 8:
        shape(c,'M35 38Q40 34 45 38',null,gold,3);
        for(const x of [22,58]){
          c.beginPath();c.arc(x,40,13,0,Math.PI*2);c.strokeStyle=gold;c.lineWidth=3;c.stroke();
        }break;
      case 9:
        for(const x of [12,68]){
          oval(c,x,14,11,12,choc);oval(c,x,14,9,10,toast);oval(c,x,14,5,6,'#ffa394');
        }
        fill('M5 32Q5 6 40 6Q75 6 75 32Q40 13 5 32',toast);
        oval(c,40,18,9,5,'#ffd7a8');oval(c,40,16,3.5,2.2,ink);
    }
  }
  function gift(c,pixel){
    const edge='#486480',ribbon='#7b9fca',paper='#def1ff';
    if(pixel){
      const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
      for(let i=0;i<5;i++)for(const x of [3,14-i]){
        rect(x,2+i,7+i,1,edge);
        if(i)rect(x+1,2+i,5+i,1,i===1?paper:ribbon);
      }
      rect(2,8,20,18,edge);rect(3,10,18,14,paper);
      rect(1,7,22,6,edge);rect(2,8,20,4,ribbon);rect(2,8,20,1,paper);rect(10,5,4,8,edge);
      c.translate(9,15);c.fillStyle=edge;
      [' #### ','##  ##','    ##','  ### ','  ##  ','      ','  ##  ','  ##  '].forEach((l,y)=>{
        for(let x=0;x<l.length;x++)if(l[x]==='#')c.fillRect(x,y,1,1);
      });
    }else{
      c.lineCap=c.lineJoin='round';
      shape(c,'M8 34H72V81Q72 88 65 88H15Q8 88 8 81Z',gradient(c,42,45,ribbon,paper,'#abc5e6'),edge,3);
      shape(c,'M40 23Q7-12 9 22Q8 35 40 30Q72 35 71 22Q73-12 40 23Z M4 27H76V44H4Z',
        gradient(c,7,38,paper,ribbon,'#b4cff0'),edge,3);
      shape(c,'M33 19H47V44H33Z',ribbon,edge,3);
      shape(c,'M31 59C31 48 50 48 50 58Q50 63 44 65Q40 66 40 69',null,edge,6);
      oval(c,40,78,3.5,3.5,edge);
    }
  }
  const cache=new Map();
  function sprite(pixel,k,blink=false,advanced=false){
    const id=[pixel,k,blink,advanced].join('-');
    if(!cache.has(id)){
      const a=document.createElement('canvas');
      a.width=pixel?24:160;a.height=pixel?26:180;
      const c=a.getContext('2d');
      if(!pixel)c.scale(2,2);
      if(advanced&&k===10)gift(c,pixel);
      else{
        if(pixel)dotCat(c,k,blink);
        else softCat(c,k,blink);
        if(advanced)dress(c,pixel,k);
      }
      cache.set(id,a);
    }
    return cache.get(id);
  }
  // In the air the head stays the same size. The spine curves, the back
  // feet swing forward and the tail trails behind, then drops on approach.
  function longCat(c,k,pose){
    const [s,coat,L,,edge]=coats[k];
    const fur=gradient(c,53,78,s,coat,coat,L);
    c.lineCap=c.lineJoin='round';
    if(pose===2){
      shape(c,'M44 112 Q60 137 91 136',null,edge,18);
      shape(c,'M44 112 Q60 137 91 136',null,coat,13);
      shape(c,'M85 136 L91 136',null,L,12);
      shape(c,'M23 51 Q-3 91 19 123 Q32 146 52 138 Q60 134 58 126 Q71 129 75 121 Q82 108 64 104 Q65 86 57 55Z',fur,edge,2.4);
      oval(c,42,93,17,24,L,-.4);
      shape(c,'M25 109 Q36 113 41 119 Q64 121 55 134 Q45 143 30 130',gradient(c,109,24,coat,L),edge,2.2);
      for(const x of [44,15]){
        c.save();c.translate(x,61);
        shape(c,'M0 0 Q-2 21 27 29 C40 32 40 18 29 16 Q18 11 15 0',gradient(c,0,30,s,coat,L),edge,2.2);
        c.restore();
      }
      return;
    }
    const tail=pose?'M44 104 Q46 137 65 146':'M42 104 Q43 132 38 152';
    shape(c,tail,null,edge,15);shape(c,tail,null,coat,11);
    shape(c,pose?'M60 143 L65 146':'M39 145 L38 152',null,L,10);
    c.save();c.translate(40,58);c.rotate(pose?-.13:0);c.translate(-40,-58);
    shape(c,'M15 54 Q2 83 14 113 Q18 121 18 132 C18 143 32 143 33 131 L34 119 Q40 122 46 119 L47 131 C48 143 62 143 62 132 Q62 122 66 113 Q78 87 65 54Z',fur,edge,2.4);
    oval(c,40,89,15,24,L);
    for(let i=0;i<2;i++){
      c.save();if(i){c.translate(80,0);c.scale(-1,1);}
      c.translate(23,61);c.rotate(pose?-.23:0);
      shape(c,'M-9 0 Q-11 19 -7 32 C-6 42 8 42 8 31 L8 1',gradient(c,3,35,s,coat,L),edge,2);
      shape(c,'M-2 34 L-2 38 M3 34 L3 38',null,s,1.5);
      c.restore();
    }
    c.restore();
  }
  function longDotCat(c,k,pose){
    const [s,coat,L]=coats[k];
    // The pixel set uses whole rows and blocky paws, even when tucked.
    for(let y=30;y<47;y++){
      const x=11+Math.round((y-30)*[0,.33,.76][pose]);
      c.fillStyle=ink;c.fillRect(x-2,y-1,5,3);
    }
    for(let y=30;y<47;y++){
      c.fillStyle=y>43?L:coat;c.fillRect(10+Math.round((y-30)*[0,.33,.76][pose]),y,3,1);
    }
    const body=[
      '  ##############  ',' #ssssssssssssss# ','#ssssssLLLLssssss#',
      '#cc#cccLLLLccc#cc#','#cc#cccLLLLccc#cc#','#cc#cccLLLLccc#cc#',
      '#cc#cccLLLLccc#cc#','#cc#cccLLLLccc#cc#','#cL#ccLLLLLLcc#Lc#',
      '#LL#ccLLLLLLcc#LL#','#LL#ccLLLLLLcc#LL#','####ccLLLLLLcc####',
      ' #ccccLLLLLLcccc# ',' #ccccLLLLLLcccc# ',' #cccccLLLLccccc# ',
      ' #scccccLLcccccs# ',' #sccccssssccccs# ','  #sccs####sccs#  ',
      '  #scc#    #ccs#  ','  #cLL#    #LLc#  ','  #LLL#    #LLL#  ',
      '   ###      ###   '
    ];
    const colors={'#':ink,c:coat,s,L};
    body.forEach((line,y)=>{
      const shift=Math.round(y*[0,.11,.27][pose]);
      for(let x=0;x<line.length;x++)if(line[x]!==' '){
        c.fillStyle=colors[line[x]];c.fillRect(3+x+shift,16+y,1,1);
      }
    });
  }
  function airborne(pixel,k,blink,pose,outline,advanced=false,happy=outline){
    const id=['air',pixel,k,blink,pose,outline,advanced,happy].join('-');
    if(!cache.has(id)){
      const a=document.createElement('canvas');
      // Six pixels of margin on each side at 24 px per cat.
      a.width=pixel?36:240;a.height=pixel?52:Math.round(160*52/24);
      const c=a.getContext('2d');
      if(outline){
        const plain=airborne(pixel,k,blink,pose,false,advanced,true),d=pixel?1:7;
        for(const [x,y] of [[-d,0],[d,0],[0,-d],[0,d]])c.drawImage(plain,x,y);
        c.globalCompositeOperation='source-in';c.fillStyle='#fffbe3';c.fillRect(0,0,a.width,a.height);
        c.globalCompositeOperation='source-over';c.drawImage(plain,0,0);
      }else if(pixel){
        c.translate(6,2);longDotCat(c,k,pose);dotCat(c,k,blink,true,happy);
      }else{
        c.scale(2,2);c.translate(20,80/12);longCat(c,k,pose);softCat(c,k,blink,true,happy);
      }
      if(advanced&&!outline&&k!==10)dress(c,pixel,k);
      cache.set(id,a);
    }
    return cache.get(id);
  }
  function icon(){
    const a=document.createElement('canvas');a.width=44;a.height=30;
    const c=a.getContext('2d');c.imageSmoothingEnabled=false;
    c.drawImage(sprite(true,0),0,2);c.drawImage(sprite(true,1),20,2);
    a.setAttribute('aria-hidden','true');return a;
  }
  // Each season changes the view outside the loft, with a matching interior.
  const seasons=[
    ['#e89979','#ffe4ba','#fff2ce','#acd06a','#789d42','#44734b','#ff7360','#ffca4b'],
    ['#d492a0','#ffded5','#ffefdf','#a5cb87','#699969','#386657','#ffb4b1','#fff8e3'],
    ['#8cb0bb','#dbeaec','#fff9df','#92c5ab','#689b83','#346e71','#fabb55','#fc8c83'],
    ['#d9985c','#ffebae','#fff3c8','#e2b355','#be6e46','#935644','#f78542','#ffe2a6'],
    ['#8684ac','#e9e0f6','#fcf7ff','#eaf6ff','#b0cfdf','#526481','#fa9098','#fff8bc']
  ];
  // The parlor replaces the garden on advanced boards. Its quiet central
  // panel leaves the cats and their landing spaces easy to see.
  function parlor(c,w,h,u,rect){
    const top=h*.115,base=h*.86,pillar=Math.round(Math.min(w*.106,22*u));
    rect(0,0,w,h,gradient(c,0,base,'#bb9277','#ecc9ad','#ffe8c9','#f2d4b7'));
    const glow=c.createRadialGradient(w/2,base*.57,0,w/2,base*.57,Math.max(w,h)*.65);
    glow.addColorStop(0,'#ffffe940');glow.addColorStop(1,'#83513836');
    rect(0,0,w,h,glow);
    const bevel=(y,d)=>rect(0,y,w,d,gradient(c,y,d,'#a5775266','#fff4df93','#c3936a84','#8a604d77'));
    bevel(h*.022,6*u);bevel(top,5*u);
    const x=pillar+4*u,y=top+9*u,bottom=base-16*u;
    for(const [d,col] of [[2,'#fff4de80'],[0,'#89553836'],[-1,'#91563a1f']]){
      c.beginPath();
      if(c.roundRect)c.roundRect(x,y+d*u,w-2*x,bottom-y,8*u);
      else c.rect(x,y+d*u,w-2*x,bottom-y);
      c.strokeStyle=col;c.lineWidth=u*1.25;c.stroke();
    }
    for(let j=y+11*u;j<bottom-7*u;j+=19*u){
      for(let i=w/2;i<w-x-6*u;i+=24*u)for(const q of (i===w/2?[i]:[i,w-i])){
        c.fillStyle='#fffbe922';c.beginPath();
        c.moveTo(q,j-9*u);c.lineTo(q+6*u,j);c.lineTo(q,j+9*u);c.lineTo(q-6*u,j);c.fill();
      }
    }
    bevel(bottom+5*u,5*u);bevel(base-4*u,5*u);
    for(let i=0;i<2;i++){
      c.save();if(i){c.translate(w,0);c.scale(-1,1);}
      const shaft=c.createLinearGradient(0,0,pillar,0);
      ['#cba88f','#f6dabb','#ebc6a5','#ffe5c8','#b98f72'].forEach((col,i)=>shaft.addColorStop(i/4,col));
      rect(0,top,pillar,base-top,shaft);
      for(const r of [top-4*u,bottom,bottom+5*u,base-5*u]){
        rect(0,r,pillar+2*u,5*u,gradient(c,r,5*u,'#fce5cc','#ddb896','#b18a6a'));
      }
      c.restore();
    }
    rect(0,base,w,h-base,gradient(c,base,h-base,'#ba937a','#f5dcc4','#f9e8d4'));
    for(let j=1;j<=3;j++)rect(0,base+(h-base)*j*j/12,w,u,'#9360442f');
    for(let i=-4;i<=4;i++){
      c.beginPath();c.moveTo(w*(.5+i*.155),base);c.lineTo(w*(.5+i*.23),h);
      c.lineWidth=u;c.strokeStyle='#965e4626';c.stroke();
    }
  }
  function scene(canvas,pixel,season,advanced=false){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const scale=pixel?Math.min(1,215/Math.min(w,h)):Math.min(2,devicePixelRatio,2000/Math.max(w,h));
    const W=canvas.width=Math.round(w*scale),H=canvas.height=Math.round(h*scale),c=canvas.getContext('2d');
    const [top,wall,light,lawn,leaf,hedge,bloom,petal]=seasons[season];
    const y=Math.floor(H*.725),u=Math.min(W,H)/215;
    let seed=1248;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));};
    if(advanced&&season===0)return parlor(c,W,H,u,rect);
    const spot=(x,y,r,col)=>{
      if(!pixel)return oval(c,x,y,r,r,col);
      const d=Math.ceil(r);
      for(let i=-d;i<=d;i++){const a=Math.sqrt(Math.max(0,d*d-i*i));rect(x-a,y+i,a*2,1,col);}
    };
    rect(0,0,W,y,gradient(c,0,y,top,wall,light,wall));
    rect(0,y,W,H-y,gradient(c,y,H-y,hedge,lawn,lawn,leaf));
    if(pixel){
      for(let x=0;x<W;x+=27){
        rect(x,0,1,y,'#a94f3021');rect(x+1,0,1,y,'#fffcdb61');
        for(let t=0;t<y;t+=19){
          rect(x+4+rnd()*17,t,1,3+rnd()*14,'#ac553313');
          rect(x+3+rnd()*22,t+6,1,6,'#fff9dd47');
        }
      }
      for(let x=0;x<W+10;x+=10){
        for(let i=0;i<10;i++){
          const d=Math.min(i,9-i);
          rect(x+i,19+d,1,3,'#c664503d');rect(x+i,15+d,1,2,'#ffefbf60');
        }
        rect(x+3,8,3,3,'#fff3c660');
      }
      for(let t=0;t<Math.round(W*H/250);t++){
        const x=rnd()*W,b=y+rnd()*(H-y);
        rect(x,b,2,1,leaf+'88');rect(x+2,b-1,1,1,'#fff9ce7d');
      }
    }else{
      // A repeating knit tile with separate loop highlights and grooves.
      const tile=document.createElement('canvas');
      const a=tile.width=Math.max(6,Math.round(u*3)),b=tile.height=Math.ceil(a*1.56);
      const t=tile.getContext('2d');
      for(const dir of [-1,1]){
        oval(t,a/2+dir*a*.23,b*.5,a*.225,b*.57,'#7b472a11',dir*.28);
        oval(t,a/2+dir*a*.22,b*.43,a*.17,b*.54,'#fff2cc22',dir*.28);
      }
      c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,W,H);
      for(let x=0;x<W;x+=a){
        const d=(Math.floor(x/a)%10);
        const rise=Math.min(d,9-d)*b*.6;
        rect(x,H*.078+rise,a,b*2,'#b5645423');rect(x,H*.11+rise,a,b,'#fff5d743');
      }
      const glow=c.createRadialGradient(W/2,y*.62,0,W/2,y*.62,Math.max(W,y)*.74);
      glow.addColorStop(0,'#fff5db80');glow.addColorStop(.68,'#db9f7426');glow.addColorStop(1,'#732b2873');
      rect(0,0,W,H,glow);
      for(let i=0;i<W*H/35;i++)rect(rnd()*W,rnd()*H,1,1+rnd()*3,rnd()<.5?'#71321917':'#fff6c535');
    }
    // Skirting, a low picket fence with a gate, and garden flowers.
    rect(0,y-4*u,W,6*u,'#76412e4d');rect(0,y-5*u,W,5*u,gradient(c,y-5*u,5*u,light,'#c58a68'));
    const base=Math.min(H-5*u,Math.floor(H*.86)),height=Math.min(27*u,(base-y)*.7);
    for(let j=0;j<2;j++){
      c.save();if(j){c.translate(W,0);c.scale(-1,1);}
      for(let i=1;i<=2;i++)rect(0,base-height*i*.36,W*.41,4*u,gradient(c,base-height*i*.36,4*u,'#ffe6b7','#b27453'));
      for(let x=W*.41;x>0;x-=14*u){
        rect(x-4*u,base-height+3*u,8*u,height,gradient(c,base-height,height,'#ffebbf','#db9974'));
        for(let i=0;i<4;i++)rect(x-(i+1)*u,base-height+i*u,(i+1)*2*u,u,'#ffe4b7');
        rect(x+3*u,base-height+3*u,u,height,'#a35846');rect(x-2*u,base-height+3*u,u,height,'#fff4cf97');
        spot(x,base-height*.58,u,'#b9755a');
      }
      for(let n=0;n<26;n++){
        const x=rnd()*W*.16,b=base+(.3-rnd())*height;
        const r=(5+7*rnd())*u;
        spot(x,b+u,r,hedge);spot(x,b-2*u,r*.89,leaf);
        spot(x-u,b-5*u,r*.6,lawn);
      }
      for(let n=0;n<7;n++){
        const x=(.012+(n%3)*.05+rnd()*.025)*W,b=base+(Math.floor(n/3)*.35-.45+rnd()*.3)*height;
        for(let i=0;i<5;i++)spot(x+Math.cos(i*1.257)*3*u,b+Math.sin(i*1.257)*3*u,2.6*u,n%2?bloom:petal);
        spot(x,b,2*u,'#ffe581');
      }
      c.restore();
    }
  }
  // Painted album prints. Each coat pairs its base, sunlit fur, shadow and
  // outline. Keep these separate from the ten puzzle colors and their labels.
  const fur=[
    ['#ad6147','#e2976c','#834235','#663328'],['#ffcc36','#fff18f','#f99815','#b6611d'],
    ['#4c92ff','#8ecbff','#3661cf','#294999'],['#ee4eb5','#ff9dd0','#bc2998','#882268'],
    ['#8960b6','#bf92e6','#634192','#462d69'],['#92d83b','#ccef75','#52af2d','#367b30'],
    ['#f74958','#ff9b8b','#d22241','#a02836'],['#ffefe2','#fffdf2','#dab5ad','#955f60'],
    ['#585366','#908da0','#403449','#35293e'],['#ff8a2f','#ffcb63','#e35b13','#a04618'],
    ['#3cd1c2','#a2ffec','#11a5af','#167284'],['#ff89a3','#ffc2bd','#ec577f','#ab345e'],
    ['#61c8eb','#bef7f9','#29a0cf','#296898'],['#b088ef','#e9bcfa','#8f5cc6','#5a3889'],
    ['#b6ce61','#e8f486','#95a341','#66592f'],['#fc7085','#ffc0ac','#eb496e','#a53b55'],
    ['#b16655','#e69b85','#8a4641','#663435'],['#a041ab','#ed8bcb','#722186','#602565'],
    ['#bec9e0','#f1f6ff','#8e99b4','#4f5474'],['#f7cb8d','#fff0b0','#e78c49','#a05a32']
  ];
  // Coat, marking, headdress, clothing. The first album pages have individual
  // outfits. Later pages mix patterns and accessories by stable album number.
  const firstPrints=[
    [0],[1],[2],[3,'bib'],[4,'tuft'],[5,'tuft'],[6],[7,'tuft'],[8,'bib'],[9,'tabby'],[10],[11],
    [12,'tuft','duck','scarf'],[7,'','hood','coat'],[0,'tabby','shades','suit'],
    [3,'bib','crown','ruff'],[13,'tabby','bow','scarf'],[14,'','bag'],[15,'blaze'],
    [7,'','bear','tie'],[8,'','glasses','suit'],[9,'blaze'],[10,'spots','shell'],
    [7,'tuft','bow','coat'],[2,'blaze','','tie'],[16,'patch'],[17,'patch'],
    [19,'tuft','crown','ruff'],[13,'bib','bow'],[10,'tabby','shades','scarf']
  ];
  const seasonalPrints=[
    [12,'blaze','snow','scarf'],[11,'bib','heart','tie'],[5,'tuft','clover','suit'],
    [2,'bib','rain','coat'],[13,'blaze','daisy','ruff'],[15,'spots','berry','scarf'],
    [1,'tabby','shades','tie'],[9,'bib','sunflower','ruff'],[19,'patch','apple','tie'],
    [8,'tuft','witch','ruff'],[16,'blaze','maple','scarf'],[7,'tabby','santa','coat']
  ];
  function printStyle(n){
    if(n<=firstPrints.length)return firstPrints[n-1];
    const marks=['bib','patch','tuft','blaze','spots','tabby',''];
    // Thirteen hats and twenty coats give each later kitten a different pairing.
    const hats=['bow','glasses','bear','shades','duck','hood','crown','shell','bag','top','pirate','sailor','unicorn'];
    const clothes=['tie','coat','ruff','suit','scarf',''];
    return [(n*7)%fur.length,marks[n%marks.length],hats[n%hats.length],clothes[n%clothes.length]];
  }

  let printId=0;
  function portrait(number,limited=false){
    const [color,mark,hat,outfit]=limited?seasonalPrints[number-1]:printStyle(number);
    const [coat,light,shade,edge]=fur[color],id='cs-print-'+(++printId);
    const dark='#382030',snow='#fff7ee',gold='#ffcb3b',rose='#fb608b';
    const accent=limited?['#3285c2',rose,'#208066',gold,'#e37cb8','#f24756','#19a8b4',gold,'#63993d','#8a4ec4','#e6612a','#e53242'][number-1]:
      color===12||hat==='hood'?gold:color===7||color===13?rose:['#f85c68','#7390e9','#14a893',rose,gold][number%5];
    const eyes=['#97aaf3','#9a92ef','#c5ae82','#79d78c','#66d8c6','#6cdcfc','#6dd8c9','#65bff9','#f5c16d','#47dbca','#ebbf76','#f4c859'][color%12];
    const white=mark==='blaze'||mark==='spots',chest=white?snow:light;
    const dressed=outfit==='coat'||outfit==='suit';
    const p=(d,fill='none',s='none',w=1.6)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+w+'"/>';
    const e=(x,y,rx,ry,fill)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
    const both=art=>art+'<g transform="translate(120 0) scale(-1 1)">'+art+'</g>';
    const grad=(key,a,b,c)=>'<radialGradient id="'+id+key+'" cx=".44" cy=".4" r=".62"><stop stop-color="'+a+'"/><stop offset=".68" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>';
    const paint=key=>'url(#'+id+key+')',fluff=paint('fur');
    const bow=(x,y,scale)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+
      p('M0 0C-15-12-17-7-15 4Q-14 12 0 3Q14 12 15 4C17-7 15-12 0 0Z',accent,'#91394a')+
      e(0,1,4,4,'#ffb1c0')+'</g>';
    // Feet in front of the coat hem. The outline of a long curling tail
    // peeks out behind alternating portraits.
    let body=(number%2? p('M76 96 Q97 103 94 84','none',edge,10)+p('M76 96 Q97 103 94 84','none',coat,6.5)+e(94,84,3.2,3.2,chest):'')+
      p('M43 57C35 72 26 99 48 103H72C94 99 85 72 77 57Z',fluff,edge,2)+
      e(60,83,16,18,white?snow:'#ffffff28');
    if(mark==='tabby')body+=both(p('M38 73Q54 76 37 78 M36 83Q51 85 36 88',shade));
    if(mark==='spots')body+=e(41,80,5,8,rose)+e(78,85,5,7,gold);
    if(dressed){
      const suit=outfit==='suit',trim=suit?'#38303e':'#ac5434';
      body+=p('M42 59Q35 70 33 91Q60 98 87 91Q85 70 78 59Z',suit?'#47485b':accent,trim)+
        p('M60 70V93 M35 87Q60 93 85 87','none','#ffffff88',2)+
        (suit?p('M38 76Q60 80 82 76L83 81Q60 85 37 81Z','#342438')+
          p('M56 76H64V83H56Z','none',gold,2):p('M52 65V74M68 65V74','none',snow,2));
    }
    const paws=dressed?'M46 93Q46 97 47 100C49 108 60 108 60 100V94':
      'M45 82Q46 91 47 99C49 108 60 108 60 100V86';
    body+=both(p(paws,white?chest:dressed?fluff:'none',edge,1.55)+
      p('M48 97Q53 94 59 97V100Q58 105 53 104Q48 104 48 97',white?snow:'#ffffff4d')+
      p('M51 101V104 M55 101V104','none',edge+'88',1));
    if(outfit==='scarf')body+=p('M40 61Q61 67 80 61L80 68L60 76L40 68Z',accent,'#973e3e',1.25)+
      p('M43 66Q61 71 77 66','none','#ffffff70');
    if(outfit==='ruff')body+=p('M39 60Q35 71 45 70Q48 76 55 72Q60 79 65 72Q72 76 75 70Q85 71 81 60',snow,edge)+e(60,72,3,3,accent);
    if(outfit==='tie')body+=bow(60,70,.75);

    // Head, cheek tufts and masks. Ears and muzzle have a soft rim light.
    const tuft=mark==='tuft'||mark==='tabby'||mark==='blaze';
    const sides=tuft?'Q29 41 23 47L27 49L24 52C35 71 85 71 96 52L93 49L97 47Q91 41 90 35':
      'C12 55 39 66 60 66C81 66 108 55 90 35';
    let head=p('M30 35'+sides+'Q90 13 85 10Q82 7 71 19Q60 16 49 19Q38 7 35 10Q30 13 30 35Z',fluff,edge,2.1)+
      both(p('M34 29Q33 16 37 14Q42 16 45 21Q38 23 34 29','#ffaba6',edge,1));
    if(mark==='tabby')head+=p('M48 20Q56 17 54 27Q51 28 48 20 M56 19H64Q60 36 56 19 M72 20Q64 17 66 27Q69 28 72 20',shade)+
      both(p('M29 41Q39 45 26 46 M28 51Q38 50 30 55',shade));
    if(white||mark==='bib'||tuft)head+=p('M30 52Q51 53 60 '+(white?22:39)+'Q69 53 90 52C82 69 38 69 30 52',white?snow:'#fff8ec8a');
    if(mark==='patch')head+=p('M59 19Q38 18 31 36L26 45Q35 58 48 47Q57 43 59 19',color===16?'#fff1e0':rose);
    if(hat==='bag')head=p('M30 14L59 17L89 14L91 64L81 61L71 65L60 62L48 65L38 61L29 64Z','#ddad6d','#946139',2)+
      p('M33 17L44 18L34 23 M85 17L80 18L86 22','#f6cf96');
    if(hat==='hood'||hat==='bear'){
      const bear=hat==='bear',shell=bear?'#bc7553':gold;
      head=both(e(37,21,9.5,10,'#864431')+e(37,21,8,8,shell)+e(37,21,5,5,'#ffb39e'))+
        p('M27 42C27 3 93 3 93 42C93 75 27 75 27 42Z',shell,'#924329',2)+
        p('M32 44C32 14 88 14 88 44C88 68 32 68 32 44Z',snow,'#924329')+
        (bear?e(60,20,8,5,'#f3c392')+e(60,19,2,1.5,dark)+p('M60 20V22','none',dark):'');
    }
    head+=both(e(38,51,6,3,'#ff7d895a'))+e(60,54,12,7,'#fff8e734')+
      p('M56 48Q60 46 64 48Q60 55 56 48',dark,dark,1)+
      p('M60 51Q58 58 53 54M60 51Q62 58 67 54','none',dark,1.8);
    const eye=e(45.5,41.4,9.5,8.9,'#fff9f4')+e(46.4,41,7.6,8.2,dark)+e(46.5,42.3,7.1,6.5,eyes)+
      e(46.5,39.9,6.7,6.8,'#312033')+e(43.5,37.5,2.5,2.5,'#fff')+e(49,43.4,1.3,1.3,'#fff9df')+
      p('M35 37Q36 39 38 36Q46 27 54 38M40 30Q43 27 47 28','none',dark,1.8);
    if(hat==='shades')head+=p('M29 34L58 35H62L91 34L89 44Q84 55 70 50Q65 48 62 40H58Q55 48 50 50Q36 55 31 44Z','#353345','#2d1d2b',2)+
      p('M44 36L52 36L41 49L35 46Z M76 36L84 36L73 49L67 46Z','#ffffff57');
    else if(hat==='glasses')head+=p('M27 38H93M54 40H66','none',dark,3)+both(e(45,40,13,13,dark)+e(45,40,11.4,11.4,'#f0eceb')+
      p('M45 40c1-3 5 0 2 3c-4 4-10-2-6-7c7-7 15 3 10 9q-5 7-12 1','none','#897a80',2));
    else if(!limited&&number>30&&number%5===0)head+=eye+
      p('M67 42Q73 33 82 41L85 39 M73 29Q78 26 81 30','none',dark,2.6);
    else head+=both(eye);
    if(hat==='top')head+=p('M43 5H77L74 21H82V24H38V21H46Z','#413551','#2e1c30')+
      p('M46 17H74','none',accent,5);
    if(hat==='pirate')head+=p('M33 21L90 45M65 43L79 30','none','#37253a',3)+
      e(74,41,11.5,10.5,'#37253a')+p('M69 41L73 45L80 37','none',gold,2.5);
    if(hat==='sailor')head+=p('M39 10Q60 15 81 10L77 24Q60 27 43 24Z',snow,'#404780')+
      p('M43 19Q60 22 77 19','none','#4f7ad1',3)+e(60,19,3,3,gold);
    if(hat==='unicorn')head+=p('M52 23L60 3L68 23Z',gold,'#b6652f')+
      p('M58 12L62 10 M56 17L64 14 M55 22L66 18','none',snow,2)+
      e(53,22,5,5,rose)+e(66,22,5,5,'#7dceff')+e(60,23,4,4,'#c782fd');
    if(hat==='bow')head+=bow(75,21,.82);
    if(hat==='duck')head+=e(60,19,10,5,'#a96821')+e(60,18,9.8,5,gold)+e(60,12,7.5,7,'#b66d20')+
      e(60,12,6.5,6,gold)+both(e(57,11,1.2,1.2,dark))+e(60,14,3,1.6,'#ff8b2c');
    if(hat==='crown')head+=p('M48 10L55 15L60 6L65 15L72 10L69 23Q60 25 51 23Z',gold,'#b26828')+
      e(60,18,2.5,2.5,rose)+p('M53 21H67','none','#fff696');
    if(hat==='shell')head+=p('M39 25Q57 2 81 25L72 23L66 27L57 23L49 26Z',snow,edge)+e(58,18,6,3,'#ffcc59');
    if(limited)head+=seasonalTrim(hat,p,e);
    return '<svg class="cs-portrait" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 120 120">'+
      '<defs>'+grad('fur',light,coat,shade)+grad('floor','#674b2690','#78501e4d','#81551e00')+'</defs>'+
      '<g stroke="none" stroke-linejoin="round" stroke-linecap="round">'+e(61,105,37,8,paint('floor'))+
      body+'<g transform="rotate('+[0,-4,3,0,4,-3][number%6]+' 60 55)">'+head+'</g></g></svg>';
  }
  function seasonalTrim(hat,p,e){
    const red='#f44359',gold='#ffd145',leaf='#4fba5b',white='#fffdf5';
    switch(hat){
      case 'snow':return e(79,21,10,10,'#2e8ccc')+p('M79 13V29 M72 17L86 25 M72 25L86 17 M76 15L79 18L82 15 M76 27L79 24L82 27','none',white,1.9);
      case 'heart':return p('M76 30C49 14 72 5 76 16C81 5 102 14 76 30Z',red,'#a52251')+e(71,16,2.5,1.5,white);
      case 'clover':return p('M76 23V31','none','#147148',2)+e(76,13,6,6,'#7fda42')+e(70,21,6,6,leaf)+e(82,21,6,6,leaf)+e(76,19,2,2,'#fff378');
      case 'rain':return p('M36 20Q60-11 84 20L96 27Q60 33 24 27Z',gold,'#b57420')+p('M36 20Q60 25 84 20','none','#ff9833',4);
      case 'daisy':case 'sunflower':{
        const daisy=hat==='daisy';
        let petals='';
        for(let i=0;i<8;i++)petals+=e(77+8*Math.cos(i*Math.PI/4),20+8*Math.sin(i*Math.PI/4),4,4,daisy?white:gold);
        return petals+e(77,20,6,6,daisy?gold:'#884528');
      }
      case 'apple':case 'berry':return p(hat==='berry'?'M60 26Q42 11 60 10Q78 11 60 26':'M60 12C43 4 49 30 60 24C71 30 77 4 60 12',red,'#aa2943')+
        p('M60 11Q59 3 48 5Q50 11 60 11Q63 4 70 6Q70 12 60 11',leaf,'#407030')+e(56,15,1.5,2,white);
      case 'witch':return p('M28 25L43 19L52 3L73 8L63 11L77 20L92 25Q58 31 28 25Z','#392355','#241d36')+p('M44 18L75 20','none','#ee862b',4)+e(59,19,4,4,gold);
      case 'maple':return p('M74 29L76 24L64 22L67 19L63 12L72 16L75 5L79 14L88 10L86 17L90 20L79 24L78 30Z','#ff8134','#a33d28');
      case 'santa':return p('M35 24Q60-16 88 22Q73 12 79 23Z',red,'#b32931')+p('M33 23Q55 18 80 24','none',white,7)+e(89,23,6,6,white);
      default:return '';
    }
  }
  // A separate palette keeps Cutie Sort's album and saved coat IDs stable.
  function head(pixel,k,palette,blink=false){
    const a=document.createElement('canvas');
    a.width=pixel?24:160;a.height=pixel?19:144;
    const c=a.getContext('2d');
    if(pixel){
      dotCat(c,k,blink,true,false,palette);
      c.fillStyle=ink;c.fillRect(4,18,16,1);
    }else{
      c.scale(2,2);softCat(c,k,blink,true,false,palette);
    }
    return a.toDataURL();
  }
  // Both games keep their original coat IDs (and therefore old puzzles).
  // Match by color because Sudoku and Cutie Sort use different orders.
  function lineup(colors){
    const cast={
      Red:[1],Orange:[2],Gold:[6],Green:[0],Blue:[3],Violet:[5],Mint:[4],
      Pink:[0,1],Slate:[2,3],White:[4,5]
    };
    const tags={Orange:'Tangerine',Gold:'GOLDEN',Green:'Namjooning',Blue:'Blue Side',
      Violet:'보라해',Pink:'Namjin',Slate:'SOPE',White:'Friends'};
    const alias={Yellow:'Gold',Brown:'Mint',Black:'Slate'};
    return colors.map(name=>{
      const color=alias[name]||name,members=cast[color];
      if(!members)return null; // Mystery cats keep their identities hidden.
      return {members,label:members.map(i=>BTSHouse.names[i]).join(' + '),
        tag:tags[color]||BTSHouse.tag(members[0])};
    });
  }
  function badge(members,coat,size=96){
    const badge=document.createElement('span');badge.className='cat-band';
    badge.setAttribute('aria-hidden','true');
    badge.style.backgroundColor=coat;
    for(const i of members)badge.append(BTSHouse.face(i,size));
    return badge;
  }
  return {sprite,airborne,icon,scene,names,labels,coats,portrait,head,lineup,badge};
})();
