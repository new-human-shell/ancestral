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
  function dotCat(c,k,blink,headOnly=false,happy=false){
    const [s,coat,L,e,edge]=coats[k];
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
  function softCat(c,k,blink,headOnly=false,happy=false){
    const [s,coat,L,e,edge]=coats[k],eyes='#412333';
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
  const cache=new Map();
  function sprite(pixel,k,blink=false){
    const id=[pixel,k,blink].join('-');
    if(!cache.has(id)){
      const a=document.createElement('canvas');
      a.width=pixel?24:160;a.height=pixel?26:180;
      const c=a.getContext('2d');
      if(pixel)dotCat(c,k,blink);
      else{c.scale(2,2);softCat(c,k,blink);}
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
  function airborne(pixel,k,blink,pose,outline,happy=outline){
    const id=['air',pixel,k,blink,pose,outline,happy].join('-');
    if(!cache.has(id)){
      const a=document.createElement('canvas');
      // Six pixels of margin on each side at 24 px per cat.
      a.width=pixel?36:240;a.height=pixel?52:Math.round(160*52/24);
      const c=a.getContext('2d');
      if(outline){
        const plain=airborne(pixel,k,blink,pose,false,true),d=pixel?1:7;
        for(const [x,y] of [[-d,0],[d,0],[0,-d],[0,d]])c.drawImage(plain,x,y);
        c.globalCompositeOperation='source-in';c.fillStyle='#fffbe3';c.fillRect(0,0,a.width,a.height);
        c.globalCompositeOperation='source-over';c.drawImage(plain,0,0);
      }else if(pixel){
        c.translate(6,2);longDotCat(c,k,pose);dotCat(c,k,blink,true,happy);
      }else{
        c.scale(2,2);c.translate(20,80/12);longCat(c,k,pose);softCat(c,k,blink,true,happy);
      }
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
  function scene(canvas,pixel,season){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const scale=pixel?Math.min(1,215/Math.min(w,h)):Math.min(2,devicePixelRatio,2000/Math.max(w,h));
    const W=canvas.width=Math.round(w*scale),H=canvas.height=Math.round(h*scale),c=canvas.getContext('2d');
    const [top,wall,light,lawn,leaf,hedge,bloom,petal]=seasons[season];
    const y=Math.floor(H*.725),u=Math.min(W,H)/215;
    let seed=1248;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));};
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
  return {sprite,airborne,icon,scene,names,labels,coats};
})();
