/* The same chunky toy blocks make the model shelf, picture card, tray and mat.
   Coordinates are on a 112 by 96 mat. Every block has its own touch target. */
'use strict';
window.ABCBuild=(()=>{
  const W=112,H=96,scale=4,ink='#49304c',cream='#fff9e6';
  const colors={
    red:['#ff6961','#e9433a','#9e313d'],blue:['#6dd7ff','#248ee0','#19549c'],
    gold:['#ffdf54','#ffb61d','#c46722'],green:['#91e99a','#37c077','#117b66'],
    amber:['#ffcf70','#efa347','#995328'],oak:['#f39953','#ba5c2c','#6d342c'],
    brick:['#f3885c','#c75632','#863736'],plum:['#caa4ff','#9264d7','#553a8f'],
    rose:['#ffc7d7','#ff91b8','#b3426a'],milk:['#fffdf6','#fff1de','#88665b'],
    sage:['#d7efe1','#a1c4b8','#517c80'],slate:['#b49989','#82625d','#493d54']
  };
  const block=(name,color,shape,x,y,w,h,detail)=>({name,color,shape,x,y,w,h,detail});
  const box=(name,color,x,y,w,h,detail)=>block(name,color,'box',x,y,w,h,detail);
  const wheel=x=>block('Purple wheel','plum','disc',x,62,32,32,'wheel');
  const pig=(x,y,w,h)=>block('Pink pig','rose','pig',x,y,w,h);
  const austin='Yay Yay Yay House',wilmington='Mark and Susie’s House';

  // Age 3 assembles whole sections. Age 4 builds the same things from
  // smaller parts, using the picture on the card as a color reference.
  function plans(older){
    const boat=[
      ...(older?[block('Blue bow','blue','bow',74,62,37,30,'hull')]:
        [block('Blue hull','blue','hull',1,62,110,30,'hull')]),
      block('Gold sail','gold','right',74,14,36,48),
      block('Red sail','red','left',36,2,38,60,'star'),
      pig(2,23,34,39),
      ...(older?[box('Blue middle','blue',36,62,38,30,'hull'),
        block('Blue stern','blue','stern',1,62,35,30,'hull')]:[])
    ];
    const castle=[
      block('Red roof','red','peak',37,1,38,31),
      ...(older?[block('Blue roof','blue','peak',1,16,36,32),
        box('Gold window','gold',75,48,36,45,'pane')]:
        [block('Blue tower','blue','tower',1,16,36,77)]),
      box('Brown door','oak',37,32,38,61,'door'),
      ...(older?[block('Blue roof','blue','peak',75,16,36,32),
        box('Gold window','gold',1,48,36,45,'pane')]:
        [block('Blue tower','blue','tower',75,16,36,77)])
    ];
    const car=[
      ...(older?[box('Red tail','red',1,33,55,29,'tail'),
        block('Windshield','blue','cab',56,3,37,30,'glass'),
        block('Hood','red','hood',56,33,55,29,'head'),
        block('Back window','blue','back',19,3,37,30,'glass')]:
        [block('Red car body','red','hood',1,33,110,29,'body'),
        block('Blue windows','blue','canopy',19,3,74,30,'glass')]),
      wheel(12),wheel(68)
    ];
    const barn=[
      block('Barn roof','red','barn',18,2,76,30,'hay'),
      pig(1,58,28,35),
      ...(older?[box('Barn door','red',29,58,27,35,'gate'),
        box('Hay loft','gold',42,32,28,26,'hay'),
        box('Barn door','red',56,58,27,35,'gate'),
        box('Window','red',15,32,27,26,'pane'),
        box('Window','red',70,32,27,26,'pane')]:
        [box('Barn windows','red',15,32,82,26,'loft'),
        box('White barn doors','red',29,58,54,35,'gate')]),
      block('Spotted cow','milk','cow',83,58,28,35)
    ];
    // art/abc-yard.webp, left to right: porch with three upstairs windows,
    // honey limestone arch, then a brick gable over the white garage.
    const yay=[
      ...(older?[box('Three windows','brick',1,24,47,25,'upstairs'),
        block('Shingled roof','slate','roof',1,0,47,24,'roof'),
        box('Front door','amber',27,49,27,44,'porchDoor'),
        box('Porch window','amber',0,49,27,44,'porchPane')]:
        [block('Three upstairs windows','brick','roof',1,10,47,39,'upstairs'),
        box('Front porch','amber',0,49,54,44,'porch')]),
      box('Red brick garage','brick',81,49,31,44,'garage'),
      block('Gold stone gable','amber','peak',48,11,33,38,'stone'),
      block('Red brick gable','brick','peak',81,20,31,29,'gable'),
      box('Arched window','amber',54,49,27,44,'arch')
    ];
    // The Family Street view in FarmNeighborsArt.parents and
    // FarmWilmingtonExterior.facade. The dormer and garage are on the left.
    const mark=[
      block('Roof and chimney','slate','chimney',30,4,75,30,'roof'),
      box('Garage','sage',1,60,29,33,'garage'),
      box('Palm tree and railing','sage',84,60,27,33,'palm'),
      block('Dormer window','slate','roof',1,29,29,31,'dormer'),
      ...(older?[box('Upstairs windows','sage',30,34,48,26,'upper'),
        box('White railing','sage',30,60,27,33,'rail'),
        box('Side window','sage',78,34,27,26,'pane'),
        box('Red front door','sage',57,60,27,33,'entry')]:
        [box('Upstairs windows','sage',30,34,75,26,'upper'),
        box('Front porch','sage',30,60,54,33,'entry')])
    ];
    const kits={
      Boat:boat,Castle:castle,Car:car,Barn:barn,[austin]:yay,[wilmington]:mark,
      House:[block('Red roof','red','peak',1,3,110,45,'round'),
        box('Gold window','gold',5,48,34,45,'pane'),box('Brown door','oak',39,48,34,45,'door'),
        box('Gold window','gold',73,48,34,45,'pane')],
      Truck:[box('Red bumper','red',2,34,108,28,'bumper'),wheel(68),
        block('Blue cab','blue','cab',63,2,41,32,'cab'),
        box('Green cargo','green',5,4,58,30,'cargo'),wheel(12)],
      Rocket:[block('Red nose','red','peak',32,1,48,30),block('Blue fin','blue','right',76,35,34,42),
        block('Gold flame','gold','flame',37,68,38,27,'fire'),
        box('Purple body','plum',36,31,40,37,'round'),block('Green fin','green','left',2,35,34,42)],
      Train:[block('Red roof','red','peak',1,1,44,24),box('Blue window','blue',4,25,38,38,'pane'),
        block('Gold wheel','gold','disc',68,63,31,31,'wheel'),box('Brown stack','oak',73,7,29,25),
        box('Green engine','green',42,32,67,31,'cargo'),block('Gold wheel','gold','disc',9,63,31,31,'wheel')]
    };
    const order=older?['Castle','Truck','Rocket','Train',austin,'Boat','House','Car','Barn',wilmington]:
      ['Boat','House','Truck','Rocket',austin,'Castle','Car','Barn',wilmington,'Train'];
    if(ABCHouse.bts()){
      // Give each set a photocard piece. Keep duplicate pieces interchangeable.
      const headliners={
        Boat:{'Pink pig':1},Castle:{'Brown door':5},Car:{'Purple wheel':6},
        Barn:{'Pink pig':4,'Spotted cow':5},House:{'Brown door':0},
        Truck:{'Green cargo':3},Rocket:{'Purple body':1},Train:{'Blue window':2},
        [austin]:{'Red brick garage':0},[wilmington]:{Garage:4}
      };
      for(const [title,pieces] of Object.entries(kits)){
        for(const piece of pieces){
          const member=headliners[title][piece.name];
          if(member==null)continue;
          if(piece.shape==='pig'||piece.shape==='cow'){
            piece.shape='box';piece.color=member===5?'plum':'rose';
          }
          piece.member=member;
          piece.name=BTSHouse.names[member]+' '+(piece.shape==='disc'?'wheel':'photocard');
        }
      }
    }
    return {kits,order};
  }
  function canvas(w,h){
    const c=document.createElement('canvas');
    c.width=w*scale;c.height=h*scale;c.setAttribute('aria-hidden','true');
    c.getContext('2d').scale(scale,scale);
    return c;
  }
  // A single inset print is used on the tray, the finished model and the shelf.
  function printPhoto(canvas,piece,x=0,y=0){
    const {member,w,h}=piece;
    if(member==null)return;
    canvas.dataset.head=BTSHouse.ids[member];
    BTSHouse.photos().then(faces=>{
      const ctx=canvas.getContext('2d'),side=Math.min(w,h)-6;
      const cx=x+w/2,cy=y+h/2;
      ctx.save();ctx.beginPath();ctx.arc(cx,cy,side/2,0,Math.PI*2);
      ctx.fillStyle=BTSHouse.colors[member];ctx.fill();
      ctx.strokeStyle=cream;ctx.lineWidth=1.7;ctx.stroke();ctx.clip();
      ctx.drawImage(faces[member],cx-side/2,cy-side/2,side,side);
      ctx.restore();
    });
  }
  function paint(piece,guide=false,plain=false,partOfPicture=false){
    const {shape,w,h,color,detail}=piece,c=canvas(w,h),d=c.getContext('2d');
    const [light,face,edge]=colors[color],cx=w/2,cy=h/2;
    function gradient(top,bottom,y=0,height=h){
      const g=d.createLinearGradient(0,y,0,y+height);
      g.addColorStop(0,top);g.addColorStop(1,bottom);return g;
    }
    function fill(path,tone,stroke,weight=1){
      d.fillStyle=tone;d.fill(path);
      if(stroke){d.lineWidth=weight;d.strokeStyle=stroke;d.stroke(path);}
    }
    function rect(x,y,a,b,tone,r=0,stroke,weight=1){
      const path=new Path2D();path.roundRect(x,y,a,b,r);fill(path,tone,stroke,weight);
    }
    function oval(x,y,a,b,tone,stroke,weight=1){
      const path=new Path2D();path.ellipse(x,y,a,b,0,0,2*Math.PI);fill(path,tone,stroke,weight);
    }
    function line(tone,width,...points){
      d.beginPath();d.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)d.lineTo(points[i],points[i+1]);
      d.lineWidth=width;d.strokeStyle=tone;d.stroke();
    }
    d.lineJoin='round';d.lineCap='round';
    const shapePath=new Path2D();
    const outlines={
      peak:[[1,h-1],[cx,1],[w-1,h-1]],tower:[[1,h-1],[1,31],[cx,1],[w-1,31],[w-1,h-1]],
      left:[[1,h-1],[w-1,1],[w-1,h-1]],right:[[1,1],[w-1,h-1],[1,h-1]],
      hull:[[1,1],[w-1,1],[w-17,h-1],[17,h-1]],stern:[[1,1],[w-1,1],[w-1,h-1],[17,h-1]],
      bow:[[1,1],[w-1,1],[w-17,h-1],[1,h-1]],flame:[[1,1],[w-1,1],[cx,h-1]],
      cab:[[1,1],[w-15,1],[w-1,h-1],[1,h-1]],back:[[1,h-1],[15,1],[w-1,1],[w-1,h-1]],
      canopy:[[1,h-1],[15,1],[w-15,1],[w-1,h-1]],hood:[[1,1],[w-13,1],[w-1,9],[w-1,h-1],[1,h-1]],
      barn:[[1,h-1],[9,10],[cx,1],[w-9,10],[w-1,h-1]],roof:[[1,h-1],[1,11],[10,1],[w-1,1],[w-1,h-1]],
      chimney:[[1,h-1],[11,9],[w-19,9],[w-19,1],[w-8,1],[w-8,9],[w-1,h-1]]
    };
    if(shape==='pig'||shape==='cow'){
      // A free-standing toy, with ears and feet forming part of its silhouette.
      d.scale(w/32,h/40);
      shapePath.addPath(new Path2D('M5 9 Q0 7 2 3 Q5 0 11 4 Q16 2 21 4 Q27 0 30 3 Q32 7 27 9 C34 16 30 22 26 24 Q32 31 27 33 L27 37 Q27 39 24 39 L8 39 Q5 39 5 37 L5 33 Q0 31 6 24 C2 22 -2 16 5 9Z'));
    }else if(shape==='disc')shapePath.arc(cx,cy,cx-1,0,Math.PI*2);
    else if(outlines[shape]){
      const pts=outlines[shape],last=pts.at(-1);
      shapePath.moveTo((last[0]+pts[0][0])/2,(last[1]+pts[0][1])/2);
      pts.forEach(([x,y],i)=>shapePath.arcTo(x,y,...pts[(i+1)%pts.length],shape==='peak'?1.8:1.45));
      shapePath.closePath();
    }else shapePath.roundRect(1,1,w-2,h-2,3);
    fill(shapePath,gradient(light,face));
    d.save();d.clip(shapePath);
    d.lineWidth=5;d.strokeStyle=gradient('#ffffffa8',edge);d.stroke(shapePath);

    const glass='#226883',wood='#874429',white='#fffef1';
    function pane(x,y,a,b,arch=false){
      const radius=arch?[a/2,a/2,1,1]:1;
      rect(x,y,a,b,glass,radius,cream,1.5);
      rect(x+1,y+(arch?a/2:1),a-2,3,'#67cce2');
      line(white,.95,x+a/2,y,x+a/2,y+b);
      line(white,.95,x,y+b*.53,x+a,y+b*.53);
      if(b>18)line(white,.95,x,y+b*.76,x+a,y+b*.76);
      line(cream,1.4,x-1,y+b,x+a+1,y+b);
    }
    function port(x,y,r){
      oval(x,y,r,r,glass,cream,1.8);oval(x,y-1,r*.76,r*.65,'#5ccde7');
      oval(x-r*.26,y-r*.34,r*.21,r*.2,'white');
    }
    function shingles(y,b){
      rect(0,y,w,b,gradient('#a6897b','#755553',y,b));
      for(let j=0;j<b;j+=4){
        rect(0,y+j,w,1,'#604554');
        for(let x=(j%8?0:5);x<w;x+=10)rect(x,y+j,1,4,'#62475c');
        rect(0,y+j+1,w,.8,'#e6ba8a');
      }
      rect(0,y+b-2,w,2,cream);
    }
    function greenery(x,y){
      for(let j=-1;j<=1;j++){
        const a=x+j*3,b=y+Math.abs(j);oval(a,b,3.4,3.2,'#287555');
        oval(a,b-1,3,2.5,'#69b53f');oval(a-1,b-2,1,1,j?cream:'#ffc546');
      }
    }
    function masonry(){
      const stone=color==='amber',step=stone?6:4;
      for(let y=0;y<h;y+=step){
        rect(0,y,w,.55,'#ffdd9d');
        for(let x=y%(step*2)?0:5;x<w;x+=10){
          rect(x,y,.55,step,'#ffdd9d');
          if((x+y)%3===1)rect(x+1,y+1,9,step-1,'#ffcb7e64');
        }
      }
    }
    if(color==='brick'||color==='amber')masonry();
    if(color==='sage')for(let y=4;y<h;y+=4)rect(1,y,w-2,.7,'#739795');
    if(shape==='pig'||shape==='cow'){
      const cow=shape==='cow',snout=cow?'#ffb6ae':'#fa739c';
      for(const x of [5,27])oval(x,5,2.7,2.3,snout);
      rect(6,23,20,13,cow?white:'#318cd6',4,edge);
      for(const x of [10,22]){
        rect(x-4,34,8,5,cow?ink:'#935867',2);
        oval(x,28,1.25,1.25,'#ffe27b');
      }
      if(cow){
        oval(23,30,4,4,ink);
        rect(10,24,12,3,'#fe5e32',1);rect(13,26,6,5,'#ffcd50',2);
      }
      oval(16,15,14,11.5,gradient(light,face),edge,1.1);
      if(cow)oval(22,12,5,6,'#594751');
      for(const x of [10,22]){
        if(cow)oval(x,6,1.4,3,'#ffd964',wood,.6);
        oval(x,13,2.4,2.9,'white');oval(x,13,1.8,2.3,ink);oval(x-.5,12,.68,.8,white);
        oval(x===10?6:26,17,2.4,1.7,'#ff7991');
      }
      oval(16,18,6.6,4,snout,'#c45176');
      for(const x of [13.6,18.4])oval(x,18,1,1.5,'#a53a5b');
      line('#903846',.9,14,23,16,24,18,23);
    }
    if(detail==='star'){
      const star=new Path2D(),x=w-13,y=h-18;
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5,r=i%2?4.6:9;
        star.lineTo(x+r*Math.sin(a),y-r*Math.cos(a));
      }
      fill(star,cream);
    }
    if(detail==='hull'){
      rect(1,5,w-2,3,cream);
      const xs=shape==='hull'?[cx-29,cx,cx+29]:[cx+(shape==='stern'?5:shape==='bow'?-5:0)];
      for(const x of xs)port(x,17,6);
    }
    if(detail==='round')port(cx,cy+(shape==='peak'?6:0),Math.min(w,h)*.26);
    if(detail==='pane')pane(w*.24,h*.2,w*.52,h*.62);
    if(shape==='tower'){
      rect(0,31,w,h-31,gradient('#ffe46b','#fbaa1b',31,h-31));
      rect(0,31,w,2,edge);pane(8,40,20,25);
    }
    if(detail==='door'){
      rect(cx-12,7,24,h-10,'#783632',[12,12,2,2],cream,1.5);
      pane(cx-6,12,12,12,true);oval(cx+6,h-12,2,2,'#ffd849');
    }
    if(['tail','head','body','bumper'].includes(detail)){
      rect(1,8,w-2,4,cream);
      if(detail!=='head')rect(4,16,11,7,'#ffb428',2,cream);
      if(detail!=='tail')rect(w-15,16,11,7,'#ffdb75',2,cream);
      if(detail==='bumper')for(let x=31;x<80;x+=10)rect(x,15,5,6,edge,1);
      else rect(detail==='head'?5:detail==='tail'?w-14:cx-5,15,9,3,edge,1);
    }
    if(detail==='cargo')for(let x=10;x<53;x+=10)rect(x,6,4,16,light,1,edge);
    if(detail==='cab'||detail==='glass'){
      line(white,2,cx-4,8,cx-9,18);line(white,1,cx,8,cx-5,18);
      if(shape==='canopy')rect(cx-2,0,4,h,'#ea433a');
      if(detail==='cab')rect(7,23,8,2,edge);
    }
    if(detail==='wheel'){
      oval(cx,cy,10,10,cream,ink,1.5);oval(cx,cy,6,6,'#ffb839',edge);
      oval(cx-2,cy-2,2,2,white);
    }
    if(detail==='fire')line('#f35b36',4,13,7,cx,16,25,7);
    if(shape==='barn'){
      line('#684e5e',6,1,h-4,10,11,cx,3,w-10,11,w-1,h-4);
      line(white,2,1,h-4,10,11,cx,3,w-10,11,w-1,h-4);port(cx,19,6);
    }
    if(detail==='loft'||(detail==='hay'&&shape!=='barn')){
      if(detail==='loft')for(const x of [6,w-20])pane(x,5,14,16);
      rect(cx-12,4,24,19,'#85482d',1,cream,1.6);
      for(const x of [cx-6,cx+6]){
        rect(x-5.5,13,11,9,'#ffca3c',1);rect(x,13,1.5,9,wood);
      }
      rect(cx-6,7,12,7,'#ffd454',1);rect(cx,7,1.5,7,wood);
    }
    if(detail==='gate'){
      for(let x=0;x<w;x+=27){
        rect(x+3,3,21,h-6,'#c83336',1,cream,2);
        line(cream,2,x+4,4,x+23,h-4);line(cream,2,x+23,4,x+4,h-4);
      }
    }
    if(detail==='upstairs'){
      const y=shape==='roof'?13:1;
      if(y>1)shingles(0,y);
      for(const x of [10,24,38])pane(x-4,y+4,8,16,true);
    }
    if(detail==='stone'||detail==='gable'){
      line(cream,2,2,h-3,cx,5,w-2,h-3);
      if(detail==='gable')pane(cx-3.5,h-15,7,11,true);
    }
    if(detail==='arch'){
      pane(cx-9,5,18,h-10,true);
      greenery(5,h-5);greenery(w-5,h-5);
    }
    if(['porch','porchPane','porchDoor'].includes(detail)){
      shingles(0,7);
      if(detail!=='porchDoor'){
        pane(6,13,13,24);
        // The little cat asleep on the porch.
        oval(15,39,6,3,'#ef8b25',wood,.6);oval(15,40,4,1.5,cream);
        oval(20,38,3,2.5,'#ef8b25',wood,.6);line(wood,.7,18,38,19,38);line(wood,.7,21,38,22,38);
      }
      if(detail!=='porchPane'){
        const x=w-13;
        rect(x-8,12,16,29,'#71352b',1.4,cream);
        oval(x,22,4,7,glass,'#edbe75',1.1);oval(x+4,32,1,1,'gold');
      }
      for(let x=1;x<w;x+=27){
        rect(x,7,3,35,wood);line(wood,1.5,x+2,16,x+10,8);
        greenery(x+3,h-4);
      }
    }
    if(detail==='garage'){
      rect(3,7,w-6,h-9,'#fff2d5',1,wood);
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        const a=(w-8)/4,b=(h-12)/4;
        rect(4+i*a,9+j*b,a-1,b-1,color==='brick'?'#ffe1b7':!j?glass:'#c7dad2',.4);
      }
    }
    if(detail==='roof'||detail==='dormer'){
      const top=shape==='chimney'?9:0;
      if(top)rect(w-20,1,14,3,ink);
      shingles(top,h-top);
      if(detail==='dormer'){
        rect(cx-8,11,16,h-14,'#b1d1bf');
        line(white,2,cx-10,13,cx,4,cx+10,13);
        pane(cx-4.5,12,9,13,true);
      }
    }
    if(detail==='upper'){
      const x=w>50?39:34;
      for(const u of [7,63])if(u+6<w)pane(u,5,8,17);
      line(white,2,x-11,10,x,2,x+11,10);
      pane(x-5,9,10,13,true);
      for(const dx of [-10,7])rect(x+dx,13,3,9,glass);
    }
    if(['entry','palm','rail'].includes(detail)){
      shingles(0,5);
      rect(1,h-5,w-2,4,'#a55844');
      function rail(start,end){
        rect(start,5,2,23,white);
        rect(end-2,5,2,23,white);
        for(let x=start;x<end;x+=3)rect(x,19,1,8,white);
        for(const y of [18,26])rect(start,y,end-start,1.6,white);
      }
      if(detail==='rail'||w>40){pane(8,8,10,15);rail(2,24);}
      if(detail==='entry'){
        const x=w-14;
        rect(x-6,7,12,21,'#8d283e',1,white,1.7);
        oval(x,13,3,3,glass,cream);oval(x+3,21,1,1,'#ffcf55');
        for(let i=0;i<3;i++)rect(x-8-i,26+i*2,16+2*i,1.5,'#ffbd8c');
      }else if(detail==='palm'){
        pane(4,8,8,14);rail(1,w-2);
        line(wood,2.5,18,30,18,10);
        for(const dir of [-1,1])for(const j of [-1,1]){
          line('#24724c',2,18,10,18+dir*5,10+j*3,18+dir*9,11+j*3);
          line('#439841',1.8,18,10,18+dir*3,9+j*5,18+dir*4,9+j*7);
        }
        greenery(18,29);
      }
    }
    d.restore();
    if(guide){
      // Printed details remain as faint registration marks. Otherwise similar
      // rectangular blocks would be a guessing game on the older mat.
      d.globalCompositeOperation='source-atop';
      fill(shapePath,plain?'#d8edf3eb':'#ffffff99');
      d.globalCompositeOperation='source-over';
      d.setLineDash([2.1,1.6]);
    }
    d.strokeStyle=guide?'#528398':edge;d.lineWidth=guide?1.1:1.35;d.stroke(shapePath);
    if(!guide&&!partOfPicture)printPhoto(c,piece);
    return c;
  }
  function picture(pieces){
    const c=canvas(W,H),d=c.getContext('2d');
    for(const p of pieces){
      d.drawImage(paint(p,false,false,true),p.x,p.y,p.w,p.h);
      printPhoto(c,p,p.x,p.y);
    }
    return c;
  }
  function icon(){
    return picture([block('','red','peak',6,3,100,42),
      box('','blue',9,45,47,47),box('','gold',56,45,47,47)]);
  }

  function play(board,n,win,hint,choose,fromShelf){
    const older=ABCHouse.age()===4,{kits,order}=plans(older);
    const name=order[n%order.length],pieces=kits[name];
    const sets=ABCHouse.bts()?{
      Boat:'Super Tuna',Castle:'Winter Bear',Car:'GOLDEN',Barn:'Friends',
      House:'Magic Shop',Truck:'Hope World',Rocket:'The Astronaut',Train:'Spring Day',
      [austin]:'Indigo',[wilmington]:'FACE'
    }:{};
    const titleFor=model=>sets[model]||model;
    const shapeOnly=older||n>=order.length;
    const panel=board.parentElement;
    board.innerHTML=`
      <div class="abc-build">
        <div class="abc-kit">
          <div class="abc-pattern">
            <button type="button" class="abc-postcard" aria-label="Choose a model" aria-expanded="false">
              <span></span><div class="abc-dots"></div><b><i></i>Models</b>
            </button>
          </div>
          <div class="abc-bin" role="group" aria-label="Blocks"></div>
          <div class="abc-blueprint"><div class="abc-mat" role="group"></div></div>
        </div>
        <div class="abc-shelf" hidden>
          <div class="abc-shelf-title">What shall we build?<button type="button" aria-label="Back to my model">×</button></div>
          <div class="abc-models" role="group" aria-label="Choose a model"></div>
        </div>
      </div>`;
    const [kit,shelf]=board.firstElementChild.children;
    const card=kit.querySelector('.abc-postcard'),dots=card.querySelector('.abc-dots');
    const mat=kit.querySelector('.abc-mat'),bin=kit.querySelector('.abc-bin');
    card.firstElementChild.textContent=titleFor(name);
    card.classList.toggle('abc-long',titleFor(name).length>8);
    dots.before(picture(pieces));
    mat.setAttribute('aria-label',titleFor(name)+' outlines');
    bin.dataset.pieces=String(pieces.length);

    // Keep the current mat intact when browsing or closing. Choosing a
    // different one goes through the normal Next / Undo and ticket handling.
    function browse(open){
      if(drag)return;
      if(open&&!shelf.lastElementChild.childElementCount){
        for(const [title,kitPieces] of Object.entries(kits)){
          const b=document.createElement('button');
          b.type='button';b.dataset.model=title;
          b.setAttribute('aria-label',titleFor(title));
          b.setAttribute('aria-current',String(title===name));
          const label=document.createElement('b'),size=document.createElement('small');
          size.textContent=kitPieces.length+' blocks';
          label.textContent=titleFor(title);label.append(size);
          b.append(picture(kitPieces),label);
          b.onclick=e=>{
            const keyboard=e.detail===0;
            browse(false);
            if(name===title&&count<pieces.length)return;
            const index=order.indexOf(title)+Math.floor(n/order.length)*order.length;
            choose(index,keyboard);
          };
          shelf.lastElementChild.append(b);
        }
      }
      kit.hidden=open;shelf.hidden=!open;
      panel.classList.toggle('abc-choosing',open);
      card.setAttribute('aria-expanded',String(open));
      const focus=open?shelf.querySelector('[aria-current=true]'):card;
      focus.focus({preventScroll:true});
    }
    card.onclick=()=>{fromShelf=false;browse(true);};
    shelf.querySelector('.abc-shelf-title button').onclick=()=>browse(false);
    shelf.onkeydown=e=>{
      if(e.key==='Escape'&&!ABCHouse.bts()){e.preventDefault();e.stopPropagation();browse(false);}
    };
    // Tabbing visits the blocks first. Keyboard selection moves to the matching outline.
    let selected=null,drag=null,count=0;
    const slots=[],buttons=[],startHint='Drag or tap a block';
    const motion=()=>!ABCHouse.bts()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    function button(parent,label,i){
      const el=document.createElement('button');
      el.type='button';el.setAttribute('aria-label',label);el.dataset.piece=String(i);
      parent.append(el);return el;
    }
    function select(i,guided=false){
      selected=i;
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      for(const slot of slots)slot.classList.toggle('abc-fit',!slot.disabled&&matches(slot)&&(!shapeOnly||guided));
    }
    function help(){
      if(drag||count===pieces.length)return;
      if(!shelf.hidden)browse(false);
      select(selected??buttons.findIndex(b=>!b.disabled),true);
      hint('Tap the bright shape!');
    }
    board.parentElement.hint=help;
    function matches(slot){
      return selected!==null&&pieces[selected].name===pieces[slot.dataset.piece].name;
    }
    function attempt(slot,keyboard=false){
      if(selected===null){hint('Pick a block first');return;}
      if(!slot||slot.disabled||!matches(slot)){
        if(slot&&motion())slot.animate([{translate:'-3px'},{translate:'3px'},{translate:'0px'}],{duration:150});
        select(selected,true);
        hint('Try the bright shape');
        return;
      }
      const b=buttons[selected],sprite=b.firstChild;
      slot.replaceChildren(sprite);
      slot.disabled=b.disabled=true;
      slot.setAttribute('aria-label',pieces[selected].name+' in place');
      select(null);
      dots.children[count++].classList.add('abc-filled');
      window.ABCFamily?.pass?.();
      if(motion())sprite.animate([{transform:'scale(1.10)'},{transform:'scale(.94)'},{transform:'scale(1)'}],{duration:210});
      if(count===pieces.length){
        win();
        if(keyboard)board.nextElementSibling?.querySelector('button')?.focus();
      }else{
        hint(count===pieces.length-1?'One more block!':startHint);
        if(keyboard)buttons.find(el=>!el.disabled).focus();
      }
    }
    function near(e,limit=24){
      return slots.find(slot=>{
        if(slot.disabled||!matches(slot))return false;
        const r=slot.getBoundingClientRect(),pad=Math.min(limit,Math.max(12,r.height*.18));
        return e.clientX>=r.left-pad&&e.clientX<=r.right+pad&&e.clientY>=r.top-pad&&e.clientY<=r.bottom+pad;
      });
    }
    // A tap just outside the right outline can snap like a drag. Where
    // two pieces touch, only allow a narrow margin across the seam.
    mat.onclick=e=>{
      if(!drag&&selected!==null&&e.target===mat)attempt(near(e));
    };
    function move(e){
      if(e.pointerId!==drag?.id)return;
      if(!drag.ghost){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
        select(drag.index);
        const b=buttons[selected],r=slots[selected].getBoundingClientRect();
        const ghost=drag.ghost=paint(pieces[selected]);
        ghost.className='abc-floating';
        ghost.style.width=r.width+'px';ghost.style.height=r.height+'px';
        kit.append(ghost);b.classList.add('abc-lift');
      }
      const r=near(e)?.getBoundingClientRect(),style=drag.ghost.style;
      style.left=(r?r.left+r.width/2:e.clientX)+'px';
      style.top=(r?r.top+r.height/2:e.clientY-12)+'px';
      drag.ghost.classList.toggle('abc-snap',!!r);
    }
    function end(e){
      if(e.pointerId!==drag?.id)return;
      const {index,ghost}=drag;
      drag=null;
      if(!ghost)return;
      ghost.remove();buttons[index].classList.remove('abc-lift');
      if(e.type==='pointerup'&&board.getClientRects().length)attempt(near(e));
      else{select(null);hint(startHint);}
    }
    pieces.forEach((piece,i)=>{
      const sprite=paint(piece);
      dots.append(document.createElement('i'));
      const slot=button(mat,'Place '+piece.name.toLowerCase(),i);
      slot.style.left=piece.x*100/W+'%';slot.style.top=piece.y*100/H+'%';
      slot.style.width=piece.w*100/W+'%';slot.style.height=piece.h*100/H+'%';
      slot.append(paint(piece,true,shapeOnly));slots.push(slot);
      slot.onclick=e=>{
        if(drag)return;
        const seam=e.detail&&!matches(slot)?near(e,9):null;
        attempt(seam||slot,e.detail===0);
      };
      const b=button(bin,piece.name,i);b.append(sprite);buttons.push(b);
      let moved=false;
      b.onpointerdown=e=>{
        if(drag||e.button!==0||!e.isPrimary)return;
        moved=false;b.setPointerCapture(e.pointerId);
        drag={id:e.pointerId,index:i,x:e.clientX,y:e.clientY};
      };
      b.onpointermove=e=>{move(e);if(drag?.ghost)moved=true;};
      b.onpointerup=b.onpointercancel=b.onlostpointercapture=end;
      b.onclick=e=>{
        if(drag||(e.detail&&moved))return;
        select(i);hint('Tap its shape!');
        if(e.detail===0)slots.find(s=>!s.disabled&&matches(s)).focus();
      };
    });
    select(null);
    function back(){
      if(!shelf.hidden){browse(false);return true;}
      if(!fromShelf)return false;
      fromShelf=false;browse(true);return true;
    }
    return {prompt:()=>{},back,help,started:()=>count>0||selected!==null,hint:shapeOnly?'Match the shapes!':startHint};
  }
  return {play,icon};
})();
