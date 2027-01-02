/* Real device tools are confined to the player's own phone. Borrowed
   phones still show only the character's story and imaginary contacts. */
'use strict';
window.FarmDevices=(()=>{
  const {group,open,get,set,event,say,scene,show,turn,today,text,fine,canvas,animate,portrait}=FarmPage;
  const apps={
    admin:['Admin','#12645c'],lutube:['LuTube','#241c4e'],
    goStrokeYourself:['Stroke','#ffbf32','Go Stroke Yourself'],onTimeGame:['On Time','#178c99'],
    historyDog:['history.dog','#194d41'],abcHouse:['ABC House','#ffd054'],btsHouse:['BTS House','#8549be'],btsIdeas:['BTS Ideas','#462576'],telepathy:['Telepathy','#44217c'],
    along:['Together','#237a72'],'two-mornings':['Mornings','#ba6742'],dayoff:['Day Off','#4f628a'],
    spacetime:['Space Time','#423768'],yahweh:['YHWH','#343352'],system:['System','#40657c'],familyBook:['Family','#9d506a'],ideas:['Ideas','#98702f'],
    walkies:['Walkies','#a94373'],camera:['Camera','#335773'],gpt:['GPT','#ffffff'],wobot:['Wobot','#193137'],record:['Record','#a43f4b'],
    nature:['Nature','#78d9e1'],fish:['Fish','#177eac'],trees:['Trees','#a5dcf6'],rocks:['Rocks','#dc9d58'],
    cloudflare:['Cloudflare','#183957'],
    updates:['Update All','#357ac1'],videos:['Videos','#ca612d'],creator:['Creator','#edab79'],images:['Images','#537bc3'],invite:['Invite','#257763'],
    globe:['Earth','#296cb1'],flights:['Flights','#308792'],cars:['Cars','#af4738'],shell:['Terminal','#20323b'],grep:['grep','#12635f'],messages:['Messages','#257858'],calls:['Calls','#417c45'],dates:['Calendar','#a64442'],
    sms:['SMS','#1674e4'],what:['What?','#14b968'],email:['Email','#fffaf4'],
    contacts:['Contacts','#ed7625'],faces:['Faces','#67b8ef'],switch:['Switch','#6743a2'],visit:['Visit','#087c76'],voicemail:['Voicemail','#bc5635'],roads:['Map','#3075a9'],
    field:['Bag','#a66d38'],saves:['Saves','#58558c'],watch:['Clock','#834361'],
    family:['Howse','#2b8364'],journal:['Keepsakes','#ad593f'],map:['Walks','#219794'],photos:['Pictures','#ad5269'],
    memory:['Then','#595187'],notes:['Notes','#b27539'],desk:['LD','#3f5090'],pocket:['Ancestral','#41755a'],
    phone:['Landline','#447557'],album:['Solomon','#bb6555'],music:['Music','#973f66'],research:['Research','#715094'],
    loom:['Wraps','#307f77'],words:['Words','#8a546c'],kitchen:['Kitchen','#a94b49'],reading:['Reading','#754975'],news:['News','#ac313d'],
    proofs:['Margins','#336396'],work:['Workshop','#a76337'],thoughts:['Bunny','#805675'],art:['Gallery','#8e4857'],
    people:['People','#b06554'],score:['Tubes','#ffffff'],lab:['With Lulu','#2d7974'],time:['Years','#644260'],friends:['Company','#497a97'],calendar:['Today','#895837'],shelf:['Books','#576b50']
  };
  const screens={
    jason:['family','photos','calendar','map','notes','journal','memory','shelf','desk','pocket','phone','lab','people','score'],
    mei:['family','album','loom','music','research','words','kitchen','photos','notes'],
    ramya:['family','walkies','pocket','proofs','desk','thoughts','reading','work','photos','music','notes']
  };
  const icons={
    walkies:['..**....**..','..**....**..','..**....**..','..**....**..','..********..','.**********.','.**.****.**.','..***..***..','...******...'],
    updates:['.....**.....','.....**.....','..*..**..*..','..********..','...******...','....****....','*....**....*','*..........*','************'],
    invite:['************','**........**','*.*......*.*','*..*....*..*','*...****...*','*..*....*..*','*.*......*.*','************'],
    voicemail:['.***....***.','*...*..*...*','*...*..*...*','*...*..*...*','.**********.','............','............','..********..'],
    field:['....****....','...*....*...','.**********.','.**......**.','***.****.***','***......***','***.****.***','.**......**.','.**********.'],
    saves:['***********.','**.*****..**','**.*****..**','**........**','************','**........**','**..*****.**','**........**','************'],
    family:['..******....','.********...','.**.**.**...','.********...','..**...****.','..*..******.','.....******.','......*****.','.........**.'],
    map:['..*...**..*.','***.****.***','***.****.***','***.*..*.***','**..****..**','***.****.***','***.****.***','.*..****.*..'],
    photos:['....****....','..********..','.***....***.','.**..**..**.','.**.****.**.','.**..**..**.','.***....***.','..********..'],
    pocket:['.....**.....','....****....','...******...','..***..***..','.****..****.','..********..','..***..***..','..***..***..','..***..***..'],
    album:['.**......**.','.***....***.','.**********.','.**.****.**.','.**.****.**.','.****..****.','..***..***..','...******...'],
    phone:['.***........','.***........','.***........','..***.......','...***......','....***..**.','.....******.','.......****.'],
    music:['....*******.', '....**...**.', '....**...**.', '....**...**.', '....**...**.', '..****.****.', '.*****.****.', '..***...**..'],
    time:['..********..','...**..**...','....****....','.....**.....','....****....','...**..**...','..********..'],
    shelf:['.****..****.','.**********.','.****..****.','.****..****.','.****..****.','.****..****.','.****..****.','....****....'],
    thoughts:['..**...**...','..**...**...','..**...**...','..*******...','.*********..','.**.***.**..','.****.****..','..*******...'],
    loom:['.*.*.*.*.*..','***********.','.*.*.*.*.*..','.**********.','.*.*.*.*.*..','***********.','.*.*.*.*.*..','.**********.'],
    heart:['..***..***..','.**********.','.**********.','..********..','...******...','....****....','.....**.....']
  };
  // The two small, detailed symbols share the handset's stepped silhouette.
  // Draw at four samples to one original pixel, then use nearest-neighbour
  // scaling just like the rest of the app grid.
  function metric(d){
    d.save();d.resetTransform();
    const line=(color,width,draw)=>{
      d.beginPath();draw();d.lineWidth=width;d.strokeStyle=color;d.stroke();
    };
    // Meridians drape around a single well above the right subscript.
    d.beginPath();d.rect(8,8,56,56);d.rect(4,12,64,44);d.clip();
    const hue=d.createRadialGradient(51,24,1,51,24,50);
    hue.addColorStop(0,'#121636');hue.addColorStop(.52,'#252454');hue.addColorStop(1,'#423768');
    d.fillStyle=hue;d.fillRect(4,8,64,56);
    for(let i=-1;i<8;i++){
      const n=i*10+3;
      line('#8d8afa75',1.1,()=>{
        d.moveTo(n,6);d.bezierCurveTo(n,20,(n+51)/2,26,n,63);
        d.moveTo(4,n);d.bezierCurveTo(31,n,46,n+18*Math.exp(-((n-19)**2)/330),68,n-5);
      });
    }
    line('#af9afb',1.6,()=>d.ellipse(51,22,11,3.5,-.33,0,Math.PI*2));
    line('#96fff5',2,()=>d.ellipse(51,22,5,5,0,0,Math.PI*2));
    d.fillStyle='#ffefb3';d.fillRect(12,12,3,3);d.fillRect(39,10,2,2);
    d.lineCap='round';d.lineJoin='round';
    const g=()=>{
      d.moveTo(32,22);d.bezierCurveTo(29,13,15,19,14,32);
      d.bezierCurveTo(13,43,25,42,30,32);
      d.moveTo(33,18);d.lineTo(28,41);d.bezierCurveTo(26,53,16,56,12,50);
    };
    const subs=()=>{
      d.moveTo(37,37);d.lineTo(34,56);d.moveTo(36,44);
      d.bezierCurveTo(35,53,43,52,46,44);d.moveTo(47,37);d.lineTo(45,49);d.lineTo(47,50);
      d.moveTo(52,37);d.quadraticCurveTo(55,42,55,50);d.quadraticCurveTo(63,44,62,37);
    };
    line('#151536',9,g);line('#151536',7,subs);
    line('#fff5d4',5,g);line('#9afff0',3.7,subs);
    d.restore();
  }
  function gear(d){
    d.save();d.resetTransform();d.translate(36,34);
    // One-pixel steps on the fine grid. Repeat a quarter to keep all eight
    // teeth aligned and the bore round at both dock and drawer sizes.
    const quarter=new Path2D('M11 0V3H10V6H9V7H8V8H7V9H6V10H3V11H0'+
      'V23H3V18H4V17H7V16H9V15H11V16H12V17H13V18H15'+
      'V17H16V16H17V15H18V13H17V12H16V11H15V9H16V7H17V4H18V3H23V0Z');
    const cog=new Path2D();
    for(let i=0;i<4;i++)cog.addPath(quarter,new DOMMatrix().rotate(i*90));
    d.save();d.translate(0,2);d.fillStyle='#20364c';d.fill(cog);d.restore();
    const metal=d.createLinearGradient(0,-22,0,22);
    metal.addColorStop(0,'#fffceb');metal.addColorStop(.55,'#f4f7f3');metal.addColorStop(1,'#b4d9e0');
    d.fillStyle=metal;d.fill(cog);d.restore();
  }
  function iconCanvas(id,star=false){
    const icon=document.createElement('canvas');
    icon.width=icon.height=['gpt','what','score','creator','abcHouse','switch','visit','telepathy','goStrokeYourself','onTimeGame','nature'].includes(id)?36:18;
    icon.setAttribute('aria-hidden','true');
    appIcon(icon,id,star);
    return icon;
  }
  let rabbit,luMoon;
  function appIcon(el,id,star){
    const fine=id==='lutube'||id==='admin'||id==='system'||id==='spacetime'||id==='btsIdeas';
    if(fine&&el.width!==72)el.width=el.height=72;
    const d=el.getContext('2d'),{rect:r,ellipse:e}=FarmArt.brush(d);
    const scale=el.width/18;d.setTransform(scale,0,0,scale,0,0);
    d.clearRect(0,0,18,18);
    const color=apps[id][1];
    r(2,1,14,16,'#172336');r(1,3,16,12,'#172336');r(2,1,14,15,color);r(1,3,16,11,color);
    r(3,1,12,1,'#ffffff66');r(3,15,12,1,'#00000030');
    const pattern=icons[id]||icons[({along:'family','two-mornings':'time',dayoff:'map',familyBook:'heart',calls:'phone',contacts:'family',voicemail:'phone',roads:'map',field:'shelf',saves:'photos',watch:'time',people:'family',lab:'heart',journal:'heart',memory:'time',art:'photos',proofs:'shelf',work:'loom'})[id]];
    if(id==='admin'){
      if(!rabbit){rabbit=new Image();rabbit.src='art/admin-rabbit.png';}
      if(rabbit.naturalWidth)d.drawImage(rabbit,2,1.5,14,14);
      else if(!rabbit.complete)rabbit.addEventListener('load',()=>appIcon(el,id,star),{once:true});
    }else if(id==='lutube'){
      if(!luMoon){luMoon=new Image();luMoon.src='lutube/icon.png';}
      if(luMoon.naturalWidth)d.drawImage(luMoon,2,2,14,14);
      else if(!luMoon.complete)luMoon.addEventListener('load',()=>appIcon(el,id,star),{once:true});
    }else if(id==='score'){
      // Inset the play mark on the white tile, using the same grid as What? and GPT.
      d.save();d.scale(.5,.5);
      const red='#f51632';
      r(7,12,22,10,red);r(8,10,20,14,red);r(10,9,16,16,red);
      r(10,9,16,1,'#ff4550');r(10,24,16,1,'#dc0d28');
      [1,3,5,7,7,5,3,1].forEach((width,i)=>r(15,13+i,width,1,'#fff'));
      d.restore();
    }else if(id==='creator'){
      // YHWH's own black cloud against the last light of day.
      d.save();d.scale(.5,.5);
      r(4,4,28,8,'#ad7898');r(2,8,32,6,'#d48b85');
      r(5,23,24,2,'#ffce82');r(9,26,16,1,'#ffedb0');
      e(23,13,6,6,'#ffe0a1');e(23,13,5,5,'#fff5c6');
      r(7,8,1,3,'#fffbd5');r(6,9,3,1,'#fffbd5');
      d.translate(18,18);d.scale(1,1.53);FarmWeather.drawCloud(d,0,0,30,0,true);
      d.restore();
    }else if(id==='email'){
      r(3,5,3,8,'#4285f4');r(12,5,3,8,'#34a853');
      for(let x=0;x<6;x++){
        const y=4+Math.floor(x*.8);
        r(3+x,y,1,3,x<2?'#c5221f':'#ea4335');r(14-x,y,1,3,x<2?'#fbbc04':'#ea4335');
      }
    }else if(id==='sms'){
      r(5,6,10,7,'#90d4ff');r(12,12,2,2,'#90d4ff');
      r(3,4,10,6,'#fff');r(4,10,2,2,'#fff');r(6,10,1,1,'#fff');
      for(let x=5;x<=9;x+=2)r(x,7,1,1,'#1668cd');
    }else if(id==='what'||id==='gpt'){
      // Both marks use a 24-pixel stamp in the same 36-pixel tile.
      // Rotate the top half of the knot 180° to keep the six loops even.
      const chat=id==='what',ink=chat?'#fff':'#111116';
      const rows=chat?[
        '........########........',
        '......############......',
        '....####........####....',
        '...###............###...',
        '..###..............###..',
        '..##...###..........##..',
        '.###..####..........###.',
        '.##...#####..........##.',
        '.##...#####..........##.',
        '##....####............##',
        '##.....##.............##',
        '##.....###............##',
        '##......###...##......##',
        '##.......###.####.....##',
        '.##.......########...##.',
        '.##........#######...##.',
        '.###.........#####..###.',
        '..##...........##...##..',
        '..##...............##...',
        '.###...##........###....',
        '.##..######....####.....',
        '.#################......',
        '#####....#######........',
        '##......................'
      ]:[
        '.......#####............',
        '......############......',
        '.....##.....##...###....',
        '....##.......##....##...',
        '....##........##...##...',
        '...#######....##....##..',
        '..###...###...##....##..',
        '.##.......###.##....##..',
        '.##........#####....###.',
        '##.......###..##...####.',
        '##.....###....##...##.##',
        '##...#####....##.###..##'
      ];
      d.save();d.resetTransform();
      rows.forEach((row,y)=>[...row].forEach((v,x)=>{
        if(v!=='#')return;
        r(6+x,5+y,1,1,ink);
        if(!chat)r(29-x,28-y,1,1,ink);
      }));
      d.restore();
    }else if(id==='historyDog'){
      FarmHistoryArt.icon(d);
    }else if(id==='nature'||FarmFieldGuides.ids.includes(id)){
      FarmFieldIcons.draw(id,d,el.width);
    }else if(id==='cloudflare'){
      // Sun over a two-tone cloud and a short terminal prompt.
      r(9,3,4,7,'#ffc04f');r(8,4,6,5,'#ffc04f');r(7,5,8,3,'#ffe186');
      r(5,6,5,5,'#fff1ce');r(4,7,7,4,'#fff1ce');r(3,9,12,3,'#ef782d');
      r(4,8,9,3,'#ffab40');r(3,9,11,2,'#ffab40');r(12,8,2,1,'#ffe9af');
      r(4,12,1,1,'#fff5d9');r(5,13,1,1,'#fff5d9');r(4,14,1,1,'#fff5d9');r(7,14,4,1,'#8fdfd0');
    }else if(id==='wobot'){
      FarmWobot.paint(d);
    }else if(id==='telepathy'){
      // Two hearts, one shared glint. Double the pixel grid for the interlock.
      d.save();d.scale(.5,.5);
      const heart=(x,y,top,body,shade)=>{
        const palette={o:'#25154d',w:'#fff8e9',t:top,b:body,s:shade};
        ['..oooo...oooo..','.otttto.otttto.','otwwtttotttttto','otwbbbbbbbbbbto',
         'otbbbbbbbbbbbso','obbbbbbbbbbbbso','.obbbbbbbbbbso.','..obbbbbbbbso..',
         '...obbbbbbso...','....obbbbso....','.....obbso.....','......oso......',
         '.......o.......'].forEach((line,j)=>[...line].forEach((c,i)=>{
          if(c!=='.')r(x+i,y+j,1,1,palette[c]);
        }));
      };
      heart(5,7,'#dfeaff','#6af3e6','#18a2bf');
      heart(16,14,'#f8cdff','#e599ff','#ae58e7');
      r(24,6,2,6,'#fff5be');r(22,8,6,2,'#fff5be');
      r(10,22,1,5,'#cabcff');r(8,24,5,1,'#cabcff');
      d.restore();
    }else if(id==='onTimeGame'){
      // Notched gray cartridge, brass contacts and a clock on the label.
      d.save();d.scale(.5,.5);
      const ink='#102446',ice='#eefbfc',gold='#ffbe42',sun='#fff494';
      r(8,6,20,24,ink);r(6,8,24,22,ink);r(7,8,21,20,'#8792a9');
      r(8,7,19,20,'#c3ccd6');r(8,7,18,1,ice);r(7,9,1,17,ice);
      for(const x of [8,26])for(let y=10;y<15;y+=2)r(x,y,2,1,'#707f99');
      r(10,9,16,15,ink);r(11,10,14,13,'#225793');r(11,10,14,5,'#2dc3c4');
      r(11,19,14,4,'#1a3767');r(11,21,14,1,'#3167a5');
      e(18,16,6,6,ink);e(18,16,5,5,gold);e(18,15,4,4,sun);
      r(17,12,2,5,ink);r(19,16,2,1,ink);r(20,17,1,1,ink);r(17,15,2,2,'#aa571e');
      r(10,26,16,4,ink);for(let x=11;x<26;x+=2){r(x,27,1,2,gold);r(x,27,1,1,sun);}
      d.restore();
    }else if(id==='goStrokeYourself'){
      // The sweating cane from the standalone app, redrawn for the phone grid.
      d.save();d.scale(.5,.5);
      const colors={o:'#14221c',r:'#f75525',s:'#bb301c',w:'#fff5ce',b:'#30c4ff',a:'#188ace'};
      const cane=[
        '..................ooo......',
        '.................obbwo.....',
        '................obbwbo.....',
        '................obaao...oo.',
        '................ooo...oobbo',
        '..........ooooo......obbbwo',
        '........oorwwrroo...obbwbao',
        '.......orwwrrrrrso..ooaaao.',
        '......orwrrrooorrro...ooo..',
        '.....orwrrro..orrso........',
        '.....orrrro...orrso.oooo...',
        '....orrrso...orrrso..obboo.',
        '....orrrso...orrso....obwbo',
        '...orrrso....osso.....oabao',
        '...orrrso.....oo.......ooo.',
        '...orrrso..................',
        '..orrrso...................',
        '..orrrso...................',
        '..orrrso...................',
        '.orrrso....................',
        '.oooooo....................',
        '.owooowo...................',
        'owowowoo...................',
        'owowowoo...................',
        'oooooooo...................',
        '..ooooo....................'
      ];
      cane.forEach((row,y)=>[...row].forEach((c,x)=>{
        if(c!=='.')r(5+x,4+y,1,1,colors[c]);
      }));
      d.restore();
    }else if(id==='btsIdeas'){
      // The standalone icon's speech bubble and spark, at phone scale.
      d.save();d.scale(18/128,18/128);
      d.fillStyle='#a275f1';d.fill(new Path2D('M12 64a31 31 0 0 1 31-31h40a31 31 0 0 1 0 62H64l-18 13 1-13q-35-4-35-31'));
      d.fillStyle='#f0e2ff';d.fill(new Path2D('M12 58a31 31 0 0 1 31-31h40a31 31 0 0 1 0 62H64l-18 13 1-13q-35-4-35-31'));
      d.fillStyle='#2b1346';d.textAlign='center';d.textBaseline='middle';d.font='900 37px system-ui,sans-serif';d.fillText('BTS',62,60,78);
      const spark=new Path2D('M94 12Q96 29 111 31Q96 34 94 50Q91 34 77 31Q91 29 94 12Z');
      d.lineWidth=5;d.strokeStyle='#392058';d.stroke(spark);d.fillStyle='#ddff87';d.fill(spark);d.restore();
    }else if(id==='btsHouse'){
      for(let i=0;i<7;i++)r(2+i,8-i,14-2*i,2,'#ffe0ff');
      r(4,9,10,6,'#fffbdb');r(8,11,3,4,'#653883');
      r(6,6,2,2,'#ff84b0');r(9,6,2,2,'#ff84b0');r(7,7,3,2,'#ff84b0');r(8,9,1,1,'#ff84b0');
    }else if(id==='abcHouse'){
      // The same roof and block letters as the tablets in the playrooms.
      d.drawImage(FarmABCTablets.makeStamp(),6,3,28,22,2,3,14,11);
    }else if(id==='spacetime'){
      metric(d);
    }else if(id==='yahweh'){
      const glyph=(x,y,rows,c)=>rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')r(x+i,y+j,1,1,c);}));
      const h=['1001','1001','1111','1001','1001'];
      glyph(4,3,['10001','01010','00100','00100','00100'],'#fff3c6');
      glyph(10,3,h,'#fff3c6');
      glyph(4,9,['10001','10001','10101','10101','01010'],'#fdc466');
      glyph(10,9,h,'#fdc466');
    }else if(id==='system'){
      gear(d);
    }else if(id==='ideas'){
      // A lit bulb, distinct from the hourglass on the Years tile.
      r(6,4,6,5,'#ffefad');r(5,5,8,3,'#ffefad');r(7,9,4,2,'#ffcf5b');
      r(7,5,2,1,'#fff');r(6,6,1,2,'#fff');r(8,11,2,3,'#50302e');
      r(7,11,4,1,'#e7f4ea');r(7,13,4,1,'#b1cfbf');
      for(const x of [3,14]){r(x,4,1,1,'#ffd961');r(x,8,1,1,'#ffd961');}
    }else if(id==='messages'){
      // Two speech bubbles so the chat app stands apart from Invite's envelope.
      r(7,7,8,6,'#a6e596');r(13,12,2,2,'#a6e596');
      r(5,4,9,8,color);r(4,3,8,8,'#fff8de');r(3,4,10,6,'#fff8de');
      r(4,10,3,2,'#fff8de');r(4,12,1,1,'#fff8de');
      for(const x of [5,8,11])r(x,6,1,2,color);
    }else if(id==='news'){
      // Folded broadsheet, red masthead, two columns of type.
      r(3,5,11,10,'#182c3b');r(3,4,11,10,'#fee7bd');r(5,3,10,11,'#fff8de');
      r(4,5,1,8,'#a49583');r(6,4,8,2,'#ac313d');r(6,7,4,4,'#264456');
      for(const y of [7,9,11])r(11,y,3,1,'#264456');r(6,12,4,1,'#264456');
    }else if(id==='faces'){
      // A white portrait on sky blue, beside the orange Contacts icon.
      r(6,3,6,7,'#297abb');r(5,4,8,5,'#297abb');
      r(7,3,4,6,'#fff');r(6,4,6,4,'#fff');
      r(7,5,1,1,'#297abb');r(10,5,1,1,'#297abb');r(8,7,2,1,'#297abb');
      r(4,12,10,3,'#297abb');r(6,10,6,2,'#fff');r(4,11,10,3,'#fff');
    }else if(id==='switch'){
      // Two busts trading places. The arrows match the outgoing person.
      const left='#91ffee',right='#ffe096';
      d.save();d.scale(.5,.5);
      for(const [x,tint] of [[11,left],[25,right]]){
        r(x-3,11,6,8,tint);r(x-4,12,8,6,tint);
        r(x-4,20,8,1,tint);r(x-6,21,12,3,tint);
        r(x+(tint===left?1:-3),14,2,2,color);
      }
      r(9,7,15,2,left);r(12,26,15,2,right);
      for(let i=0;i<4;i++){
        r(21+i,5+i,2,7-i*2,left);
        r(13-i,23+i,2,7-i*2,right);
      }
      d.restore();
    }else if(id==='visit'){
      // A portrait in a golden map pin.
      const gold='#ffda75',ink='#064e57',cream='#fffbe5';
      d.save();d.scale(.5,.5);
      r(11,27,14,2,ink);r(13,26,10,4,ink);
      [4,6,8,9,9,10,10,10,10,10,10,10,10,9,9,8,7,6,5,4,3,2,1].forEach((half,i)=>
        r(18-half,5+i,half*2,1,i<2?'#fff3ae':gold));
      r(14,8,8,14,ink);r(12,9,12,12,ink);r(11,11,14,8,ink);
      r(16,10,4,6,cream);r(15,11,6,4,cream);
      r(15,17,6,1,cream);r(13,18,10,2,cream);r(14,20,8,1,cream);
      d.restore();
    }else if(id==='contacts'){
      r(7,3,4,6,'#fff8e8');r(6,4,6,4,'#fff8e8');
      r(6,10,6,1,'#fff8e8');r(4,11,10,1,'#fff8e8');r(3,12,12,2,'#fff8e8');
    }else if(id==='camera'){
      r(3,6,12,7,'#fff7d2');r(5,4,5,2,'#fff7d2');e(9,9,3,3,'#122438');e(9,9,2,2,'#6eabc4');r(8,8,2,1,'#fff');
      r(13,6,1,1,'#ee7d4a');
    }else if(id==='record'){e(9,8,5,5,'#ffefc2');e(9,8,4,4,color);e(9,8,2,2,'#fff6d7');}
    else if(id==='images'){
      r(3,4,12,10,'#24344b');r(3,3,12,10,'#fff6da');r(4,4,10,8,'#8dd6ed');
      e(11,6,1.6,1.6,'#ffdc60');
      for(let i=0;i<5;i++)r(7-i,7+i,1+2*i,1,i===0?'#fff6da':'#377175');
      for(let i=0;i<4;i++)r(11-i,8+i,1+i+Math.min(i,2),1,'#87b84c');
      r(3,7,1,5,'#fff6da');
    }
    else if(id==='videos'){for(let i=0;i<8;i++)r(8-i/2,4+i,2+i,1,i%4<2?'#fffad7':'#fead49');r(3,12,12,2,'#fff8da');}
    else if(id==='globe'){e(9,9,6,6,'#b5ece9');e(9,9,5,5,'#3285bc');r(5,6,5,3,'#b2db69');r(8,9,3,4,'#8dcd51');r(12,7,2,4,'#b2db69');}
    else if(id==='flights'){r(3,8,12,2,'#fff8cb');for(let i=0;i<5;i++)r(7+i,4+i,2,10-i*2,'#fff8cb');r(3,6,2,6,'#ffca5f');}
    else if(id==='cars'){r(3,8,12,4,'#ffda65');r(5,5,8,4,'#fff6ba');r(6,6,6,2,'#427a92');r(4,11,3,3,'#29263a');r(11,11,3,3,'#29263a');}
    else if(id==='grep'){
      e(8,7,5,5,'#113642');e(8,7,4,4,'#ffefc2');e(8,7,3,3,'#13434b');
      r(6,6,4,1,'#8ee8c8');r(6,8,3,1,'#ffca61');
      for(let i=0;i<4;i++)r(10+i,10+i,2,2,i?'#f7bc62':'#ffefc2');
    }
    else if(id==='shell'){for(let i=0;i<4;i++){r(4+i,5+i,2,1,'#97f6a9');r(4+i,11-i,2,1,'#97f6a9');}r(9,11,5,1,'#fff6bf');}
    else if(pattern)pattern.forEach((row,j)=>[...row].forEach((c,i)=>{if(c==='*')r(i+3,j+4,1,1,'#fff3c6');}));
    else if(id==='desk'){r(3,4,12,9,'#1b223e');for(let i=0;i<3;i++){r(5+i,6+i,1,1,'#6de3b0');r(5+i,10-i,1,1,'#6de3b0');}r(9,10,4,1,'#fff');}
    else if(id==='dates'){
      r(3,5,12,9,'#fff6d6');r(5,3,2,3,'#39263c');r(11,3,2,3,'#39263c');
      for(let i=0;i<6;i++)r(5+i%3*3,7+Math.floor(i/3)*3,2,2,i===4?'#bc4932':'#59434a');
    }
    else if(id==='calendar'){e(9,9,6,6,'#fff1b5');r(9,5,1,5,color);r(10,9,3,1,color);}
    else if(id==='kitchen'){r(3,7,10,6,'#fff1b5');r(12,8,3,4,'#fff1b5');r(12,9,2,2,color);r(6,4,1,2,'#fff1b5');r(9,3,1,3,'#fff1b5');}
    else{r(4,3,10,11,'#fff1cb');r(4,3,10,2,'#ffc040');for(let i=0;i<3;i++)r(6,6+i*2,6-i,1,'#9b6250');}
    if(star){
      const starRows=['...##...','..#**#..','###**###','#******#','.#****#.','.#****#.','.#*##*#.','.##..##.'];
      starRows.forEach((row,y)=>[...row].forEach((v,x)=>{
        if(v!=='.')r(x+10,y,1,1,v==='#'?'#4a2a2e':'#ffda44');
      }));
    }
  }
  const sortByColor=()=>get('phoneSortByColor',FarmLife.role==='mei')===true;
  function colorOrder(id){
    // Use the tile paint, so white symbols, alerts and gold stars never move an app.
    // Creator paints a purple sunset across the top of its orange base.
    const rgb=parseInt(id==='creator'?'ad7898':apps[id][1].slice(1),16),r=rgb>>16,g=(rgb>>8)&255,b=rgb&255;
    const high=Math.max(r,g,b),chroma=high-Math.min(r,g,b);
    if(chroma<16)return 360;
    // Begin the hue wheel just before red to keep rose and scarlet together.
    const hue=high===r?(g-b)/chroma:high===g?2+(b-r)/chroma:4+(r-g)/chroma;
    return (hue*60+390)%360;
  }
  function restorePhone({id,top,player}){
    if(!FarmGame.isOpen()||FarmLife.role!==player||!(window.FarmNameless?.active||FarmFamilyKeys.authorized()))return;
    home();
    if(id==='projects')id='ideas';
    const apps=modal.querySelector('.pocket-main');
    if(!apps)return;
    apps.querySelector('.pocket-dock').scrollTop=top;
    const icon=[...apps.querySelectorAll('[data-app]')].find(b=>b.dataset.app===id);
    if(!icon)return;
    icon.focus({preventScroll:true});
    // A nearest-edge scroll can snap right back to a half-visible row.
    const slot=icon.getBoundingClientRect(),dock=icon.parentElement.getBoundingClientRect();
    if(slot.top<dock.top||slot.bottom>dock.bottom)icon.scrollIntoView({block:'start'});
  }
  function launch(id,click,grid,icon){
    const top=grid.scrollTop,player=FarmLife.role;
    const route={id,top,player};
    FarmNavigation.launch(icon,route);
    click();
    if(!FarmGame.isOpen()&&['familyBook','ideas'].includes(id))FarmAdmin.fromPhone(route);
  }
  const inviteView=()=>modal.open&&modal.querySelector('#editor > [data-invite-view]');
  function inviteBack(){
    if(!inviteView())return false;
    return handleBack();
  }
  function invitePage(root,inner=false,returnTo=null){
    root.dataset.inviteView='';
    if(inner){
      const b=modal.querySelector('.game-return,.admin-back');
      if(b){b.dataset.choice='invite-back';b.title='Back';b.setAttribute('aria-label','Back');}
      if(!b?.classList.contains('game-return'))root.returnToInvite=returnTo;
    }
  }
  function phoneBack(){
    if(!modal.open)return false;
    const slot=modal.querySelector('.pin-empty[aria-pressed=true]');
    if(slot){slot.click();return true;}
    if(FarmNavigation.back())return true;
    const page=inviteView();
    if(page?.returnToInvite){page.returnToInvite();return true;}
    if(page)return FarmInvites.back();
    return false;
  }
  function launcher(root,entries,slot){
    const grid=document.createElement('div'),hint=document.createElement('div');
    grid.className='pocket-apps pocket-dock';
    hint.className='pocket-hint';hint.setAttribute('role','status');
    hint.textContent=slot==='phone'?(window.FarmDesktop?.enabled?
      'Arrows to choose · Enter to open · F to star · Alt + 1–5 to pin':'Hold to star · Drag onto an app to group it'):
      matchMedia('(pointer: fine)').matches?'Hold or press F to star an app':'Hold an app to star it';
    root.querySelector('.pocket-status').after(grid,hint);
    const key='appStars.'+slot,stored=get(key,[]),stars=new Set(Array.isArray(stored)?stored:[]);
    if(slot==='phone'){
      if(stars.delete('projects'))stars.add('ideas');
      for(const id of FarmFieldGuides.ids)if(stars.delete(id))stars.add('nature');
    }
    if(slot==='drawer.ramya'&&stars.delete('news'))stars.add('reading');
    let byColor=slot==='phone'&&sortByColor();
    const icons=entries.map(({id,click,choice,note,alert})=>{
      const b=document.createElement('button');
      b.type='button';b.dataset.instrument='true';b.dataset.app=id;
      if(slot==='phone')b.dataset.shortcut=id;
      if(choice)b.dataset.choice=choice;
      if(note)b.title=note;
      b.setAttribute('aria-keyshortcuts',slot==='phone'?'F Alt+1 Alt+2 Alt+3 Alt+4 Alt+5 Delete':'F');
      b.onclick=slot==='phone'?()=>launch(id,click,grid,b):click;
      const caption=document.createTextNode('');
      let icon;
      function draw(){
        const star=stars.has(id);
        if(icon)appIcon(icon,id,star);
        else{icon=iconCanvas(id,star);b.append(icon,caption);}
        if(id==='updates')alert=window.FarmUpdates?.ready();
        caption.data=apps[id][0]+(alert?' •':'');
        b.toggleAttribute('data-starred',star);
        const label=id==='spacetime'?'Space Time · g subscript μν':apps[id][2]||apps[id][0];
        if(apps[id][2])b.title=label;
        b.setAttribute('aria-label',label+(alert?', new activity':'')+(star?', starred':''));
        if(id==='messages')FarmMessages.badge(b);
        if(id==='what')FarmWhat.badge(b);
        b.setAttribute('aria-description',(note?note+'. ':'')+'Hold or press F to '+(star?'unstar':'star')+'.'+
          (slot==='phone'?' Hold and drag or press Alt and 1–5 to pin. Delete removes a pin.':''));
      }
      if(id==='updates')b.addEventListener('updatebadge',draw);
      draw();
      return {id,b,draw,order:byColor?colorOrder(id):0};
    });
    function arrange(){
      icons.sort((a,b)=>Number(stars.has(b.id))-Number(stars.has(a.id))||
        a.order-b.order||apps[a.id][0].localeCompare(apps[b.id][0],'en'));
      grid.replaceChildren(...icons.map(x=>x.b));
      grid.dispatchEvent(new Event('reorder'));
      grid.scrollTop=0;
    }
    function toggle(b){
      const {id,draw}=icons.find(icon=>icon.b===b);
      if(stars.has(id))stars.delete(id);else stars.add(id);
      set(key,[...stars]);draw();
      hint.textContent=apps[id][0]+(stars.has(id)?' starred':' unstarred');
    }
    root.closest('form').addEventListener('farm-resume',()=>{
      if(slot==='phone'&&byColor!==sortByColor()){
        byColor=sortByColor();
        for(const icon of icons)icon.order=byColor?colorOrder(icon.id):0;
        arrange();
      }
      for(const icon of icons)icon.draw();
    });
    arrange();
    if(slot==='phone')phonePins(grid,hint,arrange,toggle);
    else FarmDirectory.press(grid,toggle,arrange);
  }
  function phonePins(grid,hint,arrange,toggle){
    const phone=grid.parentElement,dock=document.createElement('div');
    dock.className='pocket-apps pocket-pins';
    dock.setAttribute('role','group');dock.setAttribute('aria-label','Pinned apps');
    hint.after(dock);
    const stored=get('phonePins');
    const tip=hint.textContent;
    // The available apps depend on this player and their current access. Never
    // create extra shortcuts from saved names or copy them to a borrowed phone.
    const buttons=new Map([...grid.children].map(b=>[b.dataset.app,b]));
    const space=buttons.has('spacetime');
    const slots=Array.isArray(stored)&&[4,5].includes(stored.length)?stored.slice():window.FarmNameless?.active?['roads','cars','spacetime','system','globe']:['calls','messages','invite','globe'];
    // Insert between old pairs once. Keep a hand-placed metric in its slot
    // and leave five-slot layouts alone, including intentional empty slots.
    if(slots.length===4){
      if(space&&!slots.includes('spacetime'))slots.splice(2,0,'spacetime');
      else slots.push(['contacts','camera','invite','globe','calls'].find(id=>buttons.has(id)&&!slots.includes(id))||null);
    }
    if(slots.includes('inbox'))slots[slots.indexOf('inbox')]=slots.includes('messages')?null:'messages';
    // Prefer a separately pinned Ideas tile when upgrading a phone with both.
    if(slots.includes('projects'))slots[slots.indexOf('projects')]=slots.includes('ideas')?null:'ideas';
    // Keep an existing Nature pin or reuse the first guide's slot. Other
    // guide slots become empty without moving the player's remaining pins.
    if(!slots.includes('nature')){
      const guide=slots.findIndex(id=>FarmFieldGuides.ids.includes(id));
      if(guide!==-1)slots[guide]='nature';
    }
    const pins=slots.map((id,i)=>buttons.has(id)&&slots.indexOf(id)===i?id:null);
    let filling=-1;
    function chooseSlot(index){
      filling=index;
      for(const b of dock.querySelectorAll('.pin-empty'))b.setAttribute('aria-pressed',String(dock.children[index]===b));
      phone.classList.toggle('choosing-pin',index!==-1);
      hint.textContent=index<0?tip:'Tap an app to pin it · Tap + again to cancel';
    }
    // Stored groups are only a layout. Reuse the live, permission-checked
    // buttons from this launcher so shortcuts and badges stay in sync.
    const groups=get('phoneFolders',[]),seen=new Set();
    let folders=[],opened=null;
    if(Array.isArray(groups))for(const group of groups){
      if(!Array.isArray(group?.ids))continue;
      const ids=group.ids.filter(id=>buttons.has(id)&&!pins.includes(id)&&!seen.has(id)&&seen.add(id));
      if(ids.length>=2)folders.push({ids,name:String(group.name||'Folder').slice(0,18)});
    }
    const groupOf=id=>folders.find(g=>g.ids.includes(id));
    function persist(){
      folders=folders.filter(group=>group.ids.length>=2);
      if(!folders.includes(opened))opened=null;
      set('phoneFolders',folders);
    }
    function folderTile(group){
      const tile=document.createElement('button'),canvas=document.createElement('canvas');
      tile.type='button';tile.dataset.folder=String(folders.indexOf(group));
      tile.setAttribute('aria-expanded',String(group===opened));
      tile.setAttribute('aria-label',group.name+' · '+group.ids.map(id=>apps[id][0]).join(', '));
      canvas.width=canvas.height=72;
      const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
      ctx.fillStyle='#f7cf7a';ctx.fillRect(4,4,30,14);ctx.fillRect(2,12,68,57);
      ctx.fillStyle='#745132';ctx.fillRect(5,15,62,50);
      group.ids.slice(0,4).forEach((id,i)=>ctx.drawImage(buttons.get(id).querySelector('canvas'),10+28*(i%2),16+24*Math.floor(i/2),23,23));
      tile.append(canvas,document.createTextNode(group.name));
      tile.onclick=()=>{
        if(filling>=0)chooseSlot(-1);
        opened=opened===group?null:group;
        redraw();
        grid.querySelector('[data-folder="'+folders.indexOf(group)+'"]')?.scrollIntoView({block:'nearest'});
      };
      return tile;
    }
    function layout(){
      for(const b of grid.querySelectorAll('[data-folder],.pocket-folder-edit'))b.remove();
      const tiles=folders.map(folderTile);
      grid.prepend(...tiles);
      for(const g of folders)for(const id of g.ids)buttons.get(id).remove();
      if(!opened)return;
      const row=document.createElement('div'),field=document.createElement('input'),split=document.createElement('button');
      row.className='pocket-folder-edit';
      field.maxLength=18;field.value=opened.name;field.setAttribute('aria-label','Folder name');
      const editing=opened;
      field.onchange=()=>{
        editing.name=field.value.trim()||'Folder';persist();
        const tile=tiles[folders.indexOf(editing)];
        if(tile)tile.replaceWith(folderTile(editing));
      };
      field.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();field.blur();}};
      split.type='button';split.textContent='Ungroup';
      split.onclick=()=>{folders=folders.filter(g=>g!==editing);persist();redraw();};
      row.append(field,split);
      tiles.at(-1).after(row,...opened.ids.map(id=>buttons.get(id)));
    }
    function redraw(){
      const top=grid.scrollTop;
      arrange();grid.scrollTop=top;
    }
    function groupDrop(b,target){
      const id=b.dataset.app,other=target.dataset.app;
      const prior=groupOf(id);
      let group=other?groupOf(other):folders[Number(target.dataset.folder)];
      if(prior&&prior===group)return;
      if(prior)prior.ids=prior.ids.filter(x=>x!==id);
      if(!group){
        group={name:'Folder '+(folders.length+1),ids:[other]};
        folders.push(group);
      }
      group.ids.push(id);opened=group;persist();redraw();grid.scrollTop=0;
      hint.textContent=apps[id][0]+' moved to '+group.name;
    }
    function render(){
      dock.replaceChildren(...pins.map((id,i)=>{
        if(id)return buttons.get(id);
        const vacancy=document.createElement('button');vacancy.type='button';
        vacancy.className='pin-empty';vacancy.textContent='+';
        vacancy.setAttribute('aria-label','Pin an app here · slot '+(i+1));
        vacancy.setAttribute('aria-pressed','false');
        vacancy.onclick=()=>chooseSlot(filling===i?-1:i);
        return vacancy;
      }));
      layout();
    }
    // Sorting calls arrange() directly on return from Settings.
    grid.addEventListener('reorder',render);
    render();
    function pin(b,index){
      if(filling>=0)chooseSlot(-1);
      const id=b.dataset.app,old=pins.indexOf(id);
      const group=groupOf(id);
      if(group){
        group.ids=group.ids.filter(x=>x!==id);persist();
        if(index<0){redraw();return;}
      }
      if(index===old)return;
      if(index<0)pins[old]=null;
      else if(old<0)pins[index]=id;
      else if(!pins[index]){pins[old]=null;pins[index]=id;}
      else pins.splice(index,0,pins.splice(old,1)[0]);
      set('phonePins',pins);
      hint.textContent=apps[id][0]+(index<0?' unpinned':' pinned to slot '+(index+1));
      const top=grid.scrollTop;
      arrange();grid.scrollTop=top;
    }
    function star(b){toggle(b);arrange();}
    phone.onkeydown=e=>{
      const b=e.target.closest('[data-app]');
      if(!b||drag||e.ctrlKey||e.metaKey||e.repeat)return;
      if(e.altKey&&/^[1-5]$/.test(e.key))pin(b,Number(e.key)-1);
      else if(!e.altKey&&e.key==='Delete')pin(b,-1);
      else if(!e.altKey&&e.key.toLowerCase()==='f')star(b);
      else return;
      e.preventDefault();b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'});
    };
    // Preserve native scrolling before the hold. Keep the source mounted until
    // release so Android and WebKit keep delivering events to the same target.
    let drag=null,block=false;
    function start(e,point){
      const b=e.target.closest('[data-app]');
      block=false;
      if(!b||drag||filling>=0)return;
      const d=drag={b,x:point.clientX,y:point.clientY,top:grid.scrollTop,pointer:point.pointerId};
      d.timer=setTimeout(()=>{
        if(!phone.isConnected||!modal.open||Math.abs(d.top-grid.scrollTop)>3)return cancel();
        block=true;
        const ghost=d.ghost=document.createElement('canvas'),icon=b.querySelector('canvas');
        ghost.width=icon.width;ghost.height=icon.height;
        ghost.getContext('2d').drawImage(icon,0,0);
        ghost.className='pin-ghost';ghost.setAttribute('aria-hidden','true');
        phone.append(ghost);b.classList.add('pin-lifted');dock.classList.add('pin-ready');
        hint.textContent='Drag to move · Release to star';
        position(d.x,d.y);
      },480);
      window.addEventListener('blur',cancel);
      modal.addEventListener('close',cancel);
    }
    function position(x,y){
      const d=drag;
      if(!d.moved&&Math.hypot(x-d.x,y-d.y)>10)d.moved=true;
      if(!d.ghost){if(d.moved)cancel();return;}
      d.ghost.style.transform='translate('+(x-25)+'px,'+(y-55)+'px)';
      if(!d.moved)return;
      const r=dock.getBoundingClientRect(),g=grid.getBoundingClientRect();
      phone.querySelector('.pin-target')?.classList.remove('pin-target');
      d.index=null;d.target=null;
      if(x>=r.left&&x<r.right&&y>=r.top&&y<=r.bottom){
        d.index=Math.floor(pins.length*(x-r.left)/r.width);
        dock.children[d.index].classList.add('pin-target');
        hint.textContent='Drop in slot '+(d.index+1);
      }else if(dock.contains(d.b)&&x>=g.left&&x<=g.right&&y>=g.top&&y<=g.bottom){
        d.index=-1;hint.textContent='Drop to unpin';
      }else{
        const hit=document.elementFromPoint(x,y)?.closest('[data-app],[data-folder]');
        if(hit&&grid.contains(hit)&&hit!==d.b){
          d.target=hit;hit.classList.add('pin-target');
          hint.textContent='Drop to group with '+hit.textContent;
        }else hint.textContent='Drop on an app, folder or pin';
      }
    }
    function finish(e){
      if(!drag)return;
      const d=drag;
      clearTimeout(d.timer);
      window.removeEventListener('blur',cancel);
      modal.removeEventListener('close',cancel);
      if(d.ghost){
        if(e?.cancelable)e.preventDefault();
        const end=e?.changedTouches?.[0]||e;
        if(end)position(end.clientX,end.clientY);
        d.ghost.remove();d.b.classList.remove('pin-lifted');dock.classList.remove('pin-ready');
        phone.querySelector('.pin-target')?.classList.remove('pin-target');
        hint.textContent=tip;
        if(e&&phone.isConnected&&modal.open){
          if(!d.moved)star(d.b);
          else if(d.target)groupDrop(d.b,d.target);
          else if(d.index!=null)pin(d.b,d.index);
        }
      }
      block=!!d.ghost||d.moved||!e;
      drag=null;
    }
    function cancel(){finish();}
    phone.addEventListener('touchstart',e=>{
      if(e.touches.length===1)start(e,e.touches[0]);else cancel();
    },{passive:true});
    phone.addEventListener('touchmove',e=>{
      if(!drag)return;
      if(drag.ghost&&e.cancelable)e.preventDefault();
      position(e.touches[0].clientX,e.touches[0].clientY);
    },{passive:false});
    phone.addEventListener('touchend',finish,{passive:false});
    phone.addEventListener('touchcancel',cancel);
    phone.onpointerdown=e=>{
      if(e.pointerType==='touch'||!e.isPrimary||e.button!==0)return;
      start(e,e);
      if(drag)drag.b.setPointerCapture(e.pointerId);
    };
    phone.onpointermove=e=>{if(drag?.pointer===e.pointerId)position(e.clientX,e.clientY);};
    phone.onpointerup=e=>{if(drag?.pointer===e.pointerId)finish(e);};
    phone.onlostpointercapture=phone.onpointercancel=e=>{if(drag?.pointer===e.pointerId)cancel();};
    phone.oncontextmenu=e=>e.preventDefault();
    phone.addEventListener('click',e=>{
      if(block&&e.detail){block=false;e.preventDefault();e.stopPropagation();return;}
      const b=e.target.closest('[data-app]');
      if(filling!==-1&&b){
        e.preventDefault();e.stopPropagation();
        pin(b,filling);b.focus({preventScroll:true});
      }
    },true);
  }
  // A live invitation may install the game while the phone is still visible.
  document.addEventListener('telepathy-installed',()=>{
    const phone=document.querySelector('#modal[open] .pocket-main');
    if(phone&&!phone.querySelector('[data-app=telepathy]')&&FarmTelepathy.installed()){
      FarmNavigation.replace();home();
    }
  });
  // Locations share the two destinations. A browser handoff must never
  // write to the current character's inventory or borrow another save.
  const downloads={btsHouse:'bts-house',btsIdeas:'bts-ideas',abcHouse:'abc-house',goStrokeYourself:'go-stroke-yourself'};
  function visitDownload(url){
    if(window.AncestralNative?.openBook)AncestralNative.openBook(url);
    else window.open(url,'_blank','noopener,noreferrer');
  }
  function realPhone(id){
    if(id==='telepathy')return visitDownload('https://ld0.org/yhwh/ios/ancestral/telepathy/');
    if(!Object.hasOwn(downloads,id)||id==='goStrokeYourself'&&!strokeApp.allowed())return;
    const slug=downloads[id],name=apps[id][2]||apps[id][0];
    const open=path=>()=>{
      if(id!=='goStrokeYourself'||strokeApp.allowed())visitDownload('https://ld0.org/'+path);
    };
    const android=['Download for Android',open('yhwh/android/'+slug+'.apk'),'gift-android','Open the APK to finish installing.'];
    const apple=['iPhone or iPad',open('yhwh/ios/#'+slug),'gift-apple','See install options for '+name+'.'];
    const ios=window.AncestralNative?.platform==='ios'||/iPhone|iPad|iPod/.test(navigator.userAgent);
    show(name,fine('Install on your real phone. The first download needs internet.'),[
      ...(ios?[apple,android]:[android,apple]),
      ['Open in browser',open(slug+'/'),'gift-browser','Choose Add to Home Screen from the browser menu or Share.'],
      ['Back',handleBack,'gift-back']
    ],'real-phone');
  }
  function gift(root,id,description,installed,activate,key,externalKey){
    const name=apps[id][2]||apps[id][0];
    const card=document.createElement('section');
    card.className='phone-gift';card.dataset.gift=id;card.setAttribute('aria-label',name);
    card.innerHTML='<div><strong>'+esc(name)+'</strong><span>'+esc(description)+'</span></div><div class="gift-actions"></div>';
    card.firstChild.prepend(iconCanvas(id));
    const buttons=card.lastChild;
    function refresh(){
      const verb=installed()?'Open':'Install';
      buttons.firstChild.textContent=verb+' on\nin-game phone';
      buttons.firstChild.setAttribute('aria-label',verb+' '+name+' on my in-game phone');
    }
    FarmPage.actions([
      ['',()=>{activate();refresh();},key],
      ['Install on\nreal phone',()=>realPhone(id),externalKey]
    ],buttons);
    refresh();
    buttons.lastChild.setAttribute('aria-label','Install '+name+' on my real phone');
    root.querySelector('.life-actions').before(card);
    root.closest('form').addEventListener('farm-resume',refresh);
  }
  // A personal in-game shortcut. Keep the standalone app's save in its own
  // origin and follow its current release instead of bundling a second copy.
  const strokeApp=(()=>{
    const url='https://ld0.org/go-stroke-yourself/';
    function allowed(){
      const {profile,role}=FarmLife;
      if(!profile||role==='luna'||FarmYears.future()||FarmTogether.tabletActive()||FarmFamilyKeys.seat()==='luna')return false;
      const age=currentAge(profile);
      return age===null||age>=18;
    }
    const installed=()=>FarmLife.get('goStrokeYourselfInstalled')===true&&allowed();
    function install(){
      return installed()||(allowed()&&FarmLife.merge({goStrokeYourselfInstalled:true}));
    }
    function open(){
      if(!installed())return false;
      visitDownload(url);
      return true;
    }
    return {allowed,installed,install,open};
  })();
  function quick(root,ids){
    if(window.FarmReview?.allowed())ids.splice(ids.indexOf('system')+1,0,'admin');
    ids.splice(ids.indexOf('score')+1,0,'lutube');
    if(FarmABCTablets.installed())ids.push('abcHouse');
    if(window.FarmCartridge?.owned())ids.push('onTimeGame');
    if(strokeApp.installed())ids.push('goStrokeYourself');
    if(FarmBtsIdeas.installed())ids.push('btsIdeas');
    if(FarmTelepathy.installed())ids.push('telepathy');
    root.closest('form').addEventListener('farm-resume',()=>{
      // A suspended launcher may have missed an invitation or a family install.
      if(!!window.FarmReview?.allowed()!==ids.includes('admin')||
        FarmABCTablets.installed()!==ids.includes('abcHouse')||
        !!window.FarmCartridge?.owned()!==ids.includes('onTimeGame')||
        strokeApp.installed()!==ids.includes('goStrokeYourself')||
        FarmBtsIdeas.installed()!==ids.includes('btsIdeas')||
        FarmTelepathy.installed()!==ids.includes('telepathy')){FarmNavigation.replace();home();}
    });
    const actions={admin:()=>FarmReview.open(),cloudflare:()=>FarmCloudflare.open(),historyDog:()=>FarmHistoryDog.open(),btsHouse:()=>FarmSeoul.play(),btsIdeas:()=>FarmBtsIdeas.open(),telepathy:()=>FarmTelepathy.open(),spacetime:()=>FarmSpaceTime.open(),system:()=>FarmKit.open(),familyBook:()=>FarmAdmin.open('family'),ideas:()=>FarmAdmin.open('ideas'),camera:()=>FarmCamera.open(),updates:()=>FarmUpdates.open(),gpt:()=>FarmGPT.open(),
      yahweh:()=>FarmYahweh.open(),invite:()=>FarmInvites.picker(),record:()=>FarmRecorder.open(),videos:()=>FarmVideos.open(),creator:()=>FarmCreator.open(),images:()=>FarmImages.open(),shell:()=>FarmTTY.open(()=>home(),true),grep:()=>FarmGrep.open(),calls:FarmPocket.calls,sms:()=>FarmSMS.open(),what:()=>FarmWhat.open(),email:()=>FarmEmail.open(),messages:FarmMessages.open,dates:FarmPocket.dates,contacts:FarmCards.book,faces:()=>open('faces'),news:()=>open('news'),voicemail:FarmCards.voicemail,roads:()=>FarmOverworld.open(),globe:()=>FarmGlobe.open(),flights:()=>FarmFlights.open(),cars:()=>FarmGlobe.cars(),
      switch:()=>open('switch'),visit:()=>open('visit'),abcHouse:()=>ABCHouse.open(),field:FarmYard.pack,saves:FarmSave.menu,watch:FarmDay.showClock,
      walkies:()=>FarmRamyaApp.open(()=>home()),pocket:()=>FarmDesk.open('little',()=>home()),score:()=>open('score','library'),calendar,notes:()=>notes(FarmLife.role),phone:Homestead.phone,
      photos,people:()=>open('people')};
    actions.lutube=()=>{
      if(window.AncestralNative?.openLuTube)AncestralNative.openLuTube();
      else say('LuTube','Open LuTube in the current version of Ancestral.');
    };
    actions.onTimeGame=()=>FarmCartridge.play();
    actions.goStrokeYourself=strokeApp.open;
    actions.nature=()=>FarmFieldGuides.open();
    // Only offer Wobot the apps present on this phone. Opening one still uses
    // its normal screen, permissions and Back stack. No borrowed phones.
    actions.wobot=()=>FarmWobot.open(ids.filter(id=>id!=='wobot').map(id=>({id,name:apps[id][2]||apps[id][0],open:actions[id]})));
    launcher(root,ids.map(id=>({id,click:actions[id],alert:
      (id==='calls'||id==='voicemail')&&FarmPocket.missed()||
      id==='messages'&&FarmIV.phone(FarmDay.time())})),'phone');
  }
  function atHome(area=FarmGame.inspect().area,t=FarmDay.time()){
    return ['rabbit','upstairs','yard'].includes(area)&&t.year>=2023;
  }
  function localGuide(){
    if(window.FarmLift?.has?.(FarmGame.inspect().area))return ()=>FarmLift.home();
    if(window.FarmLot?.has?.(FarmGame.inspect().area))return ()=>FarmLot.phone();
    if(window.FarmMeasure?.has?.(FarmGame.inspect().area))return ()=>FarmMeasure.guide();
    if(window.FarmFlats?.has?.(FarmGame.inspect().area||''))return ()=>FarmFlats.phone();
    if(window.FarmSky?.aboard?.())return ()=>FarmSky.phone();
    if(window.FarmThursdayRiver?.op?.())return ()=>FarmThursdayRiver.phone();
    if(window.FarmDawn?.has?.(FarmGame.inspect().area))return ()=>FarmDawn.phone();
    if(window.FarmNocturne?.has?.(FarmGame.inspect().area))return ()=>FarmNocturne.phone();
    if(window.FarmMidnight?.has?.(FarmGame.inspect().area))return ()=>FarmMidnight.guide();
    if(window.FarmDayOff?.has?.(FarmGame.inspect().area))return ()=>FarmDayOff.phone();
    if(window.FarmCord?.has?.(FarmGame.inspect().area))return ()=>FarmCord.phone();
    if(window.FarmHours?.view?.(FarmGame.inspect().area))return ()=>FarmHours.phone();
  }
  const hasDrawer=()=>FarmLife.household&&!FarmLife.visiting&&(atHome()||!!localGuide());
  function home(id=FarmLife.role){
    if(id!==FarmLife.role&&atHome()&&screens[id])return drawer(id);
    const t=FarmDay.time();
    const root=show(FarmYears.future()?'Luna’s phone':'My phone',
      '<div class="pocket-phone pocket-main '+(screens[id]?id:'')+'"><div class="pocket-status"><span>▂▄▆</span><span>'+t.label+'</span><span>▰▰▱</span></div>'+
      '<div class="pocket-bar"></div></div>'+fine(FarmPocket.date()),[],'phone');
    if(window.FarmNameless?.active)return quick(root,['btsHouse','historyDog','system','updates','wobot','cloudflare','nature','spacetime','news','roads','field','dates','score','creator','images','videos','globe','flights','cars','camera']);
    quick(root,['btsHouse','historyDog','invite','system','gpt','wobot','cloudflare','nature',...(window.FarmSpaceTime?.allowed()?['spacetime']:[]),...(window.FarmYahweh?.allowed()?['yahweh']:[]),'roads','calls','sms','what','email','contacts','messages','faces',...(window.FarmSixChurch?.admin()?['switch','visit']:[]),'news','familyBook','camera','record','images','videos','creator','score','updates','notes','ideas',
      'dates','field','grep',...(get('phoneRooted')===true?['shell']:[]),'saves','globe','flights','cars',...(id==='ramya'?['walkies','pocket']:id==='jason'?['pocket']:[])]);
  }
  function drawer(id=FarmLife.role){
    const guide=localGuide();if(guide)return guide();
    if(!atHome()||!FarmLife.household)return home();
    if(FarmYears.future())return show('Luna’s phone',fine('An imagined visit · 25 years later'),[
      ['Return to the present',FarmDay.present,'three','Home · Today · Local time · Luna at 3'],
      group('Out of the apartment',[
        group('Call someone',[['People','people','people'],window.FarmRollCall?.entry?.(),window.FarmWires?.entry?.()]),
        group('Take a walk',[['Walks',map,'walks'],window.FarmAlong?.entry?.(),window.FarmDayOff?.entry?.()]),
        group('Above the music room',[['On three','on-three','lift','My place above the music room'],['Tubes','score']])]),
      group('Back at the house',[
        group('Through the kitchen window',[
          ['The kitchen window','afternoon','afternoon'],['Things I recognize','growing']]),
        group('Pictures and sounds',[
          group('The album',[['The camera roll','photos','photos'],['The family album','gallery'],['The photograph','elsewhen']]),
          ['An old recording','recording'],get('pumpkin')&&['An old home movie','matinee','reel']]),
        group('At Dad’s desk',[
          ['The computer I grew up with','old-home','old-home'],
          group('Letters',[['On Time','on-time','on-time','A letter Dad wrote in 2016'],['Letters in the house','capsule']]),
          group('Folded away',[get('thirdWindow')&&['A folded sheet','third-window','window'],
            get('firstCopy')&&['The first copy','author-copy','copy'],
            window.FarmBooth?.tucked?.()&&['In the lining of a bag','booth-papers','booth-papers']])])])]);
    if(!screens[id])id='jason';
    const t=FarmDay.time(),title=id===FarmLife.role?'The desk drawer':FarmLife.names[id]+'’s phone',wall=id==='ramya'&&get('bunnyCount');
    const root=show(title,'<div class="pocket-phone pocket-main '+id+'"><div class="pocket-status"><span>▰ ▰ ▰</span><span>'+t.label+'</span><span>▰▰▱</span></div>'+
      (wall?canvas(126,62,wall+' bunnies on Ramya’s home screen'):'')+
      '<div class="pocket-bar"></div></div>',[],'phone');
    if(wall)bunnies(root,wall);
    const shortcuts={people:()=>open('people'),score:()=>open('score','library'),lab:()=>open('lab'),family:()=>family(id),notes:()=>notes(id),album:()=>cat(),music:()=>music(id),research:()=>research(),
      reading,proofs:margins,thoughts:wallpaper,calendar:calendar,photos:photos,walkies:()=>FarmRamyaApp.open(()=>drawer(id)),pocket:()=>FarmDesk.open('little',()=>drawer(id),null,id),
      desk:()=>open('company'),shelf:()=>open('library'),memory:()=>open('elsewhen'),work:()=>open('workshop'),
      kitchen:()=>open('fridge'),loom:()=>open('wraps'),map:map,phone:()=>FarmLife.visiting?FarmDay.showClock():Homestead.phone(),
      journal:journal,words:()=>open('words'),time:()=>open('years')};
    const entries=screens[id].map(k=>({id:k,click:shortcuts[k],alert:k==='people'&&window.FarmCircles?.unread?.()}));
    const extras=[window.FarmAlong?.entry?.(true),window.FarmHours?.entry?.(id),window.FarmDayOff?.entry?.(id),
      id!=='jason'&&['People','people','people'],id!=='jason'&&['Walks',map,'walks']];
    for(const [name,action,choice,detail] of extras.filter(Boolean)){
      entries.push({id:choice==='walks'?'map':choice,choice,note:[name,detail].filter(Boolean).join(' · '),
        click:typeof action==='function'?action:()=>open(action)});
    }
    launcher(root,entries,'drawer.'+id);
  }
  function borrow(id){
    if(!FarmLife.household)return FarmDay.showClock();
    if(id===FarmLife.role)return home(id);
    if(!atHome()||!FarmGame.inspect().actors.some(a=>a.role===id||a.id===id))return scene('Borrow a phone','Ask in person when you’re in the same room.',[['My phone',()=>home()]]);
    const ok=id==='mei'?'Here, Bunny. Look at the one where his ears go backwards.':'Here you go, Bun. Don’t close the tab with the two translations. I finally got them lined up.';
    show('Can I see your phone?',say(id,ok),[['Take a look',()=>home(id),'accept'],['Maybe later',closeModal]]);
  }
  function back(id){
    return FarmLife.household?['‹ Back',()=>FarmNavigation.back()||home(id),'back']:['‹ Farm clock','clock','back'];
  }
  // Saved at household time. A late arrival sees the tail of a conversation
  // that started without them. Watching or closing the thread never rerolls it.
  const regular=[
    [389,'jason','Quiet. Even the compressor in the fridge is asleep.'],
    [393,'mei','Why are you texting this'],
    [406,'mei','Who put one tiny sock in the egg carton?'],
    [480,'ramya','Good morning good morning ☀'],
    [497,'ramya','Did you see the drawing by the door? I thought I was a tree. Apparently I’m the entire park.'],
    [581,'mei','Kitty is sitting in the box for the cat bed.'],
    [595,'ramya','Where’s the bed?'],
    [601,'mei','In his way.'],
    [740,'mei','I am taking a nap.'],
    [744,'mei','Do either of you remember the name of that musical?'],
    [750,'ramya','Excellent nap so far.'],
    [900,'mei','Look under the magnets when you come in.'],
    [935,'ramya','Lulu met me at the door. “WAMYA!” and then a full running hug. 🥹'],
    [1043,'ramya','Can we all be in the same room for a while? I’ll bring my book.'],
    [1180,'mei','Two more. She is negotiating the definition of “episode”.'],
    [1230,'mei','Bunny, come to bed!'],[1240,'ramya','Bunny, come see your goyls!'],
    [1305,'mei','Can you bring water too?'],[1380,'ramya','Volume down two clicks. She’s asleep on my arm.']
  ];
  const threads=[
    [['mei','Where is Luna’s other shoe'],['ramya','Which shoe?'],['mei','The other one'],
      ['ramya','She says only the left shoe knows.'],['jason','How much of a brain do you need for consciousness?'],
      ['mei','You need to ask a rabbit.'],['ramya','Bun, I believe you’re being addressed.'],['mei','FOUND IT. She was wearing it.']],
    [['ramya','Do you think somebody had to teach the first person to read aloud, or the first person to read quietly?'],['mei','I am reading this out loud.'],['ramya','I know. I can hear you.']],
    [['mei','Can someone put the rice on?'],['ramya','On it.'],['mei','There are two pots of rice now.'],['ramya','Bun this is somehow a distributed systems problem.']],
    [['ramya','I got all three dancers in one picture.'],['mei','Solomon doesn’t count.'],['ramya','He put in the hours.']],
    [['mei','Going to the store.'],['ramya','I’m coming too.'],['mei','I know. You’re driving.']],
    [['ramya','Found our old list of ideas.'],['mei','How many did we finish?'],['ramya','I found three more lists.']],
    [['mei','Is a picture of a duck a duck?'],['ramya','What happened?'],['mei','Lulu says we have ducks in the bathroom and I cannot argue with her.']]
  ];
  function family(id=FarmLife.role){
    if(!FarmLife.household)return FarmDay.showClock();
    const room=FarmGame.inspect(),t=room.time||FarmDay.time(),key=today(t),minute=t.minutes<389?t.minutes+1440:t.minutes;
    const log=[...regular];
    threads[(t.day+t.month)%threads.length].forEach(([k,s],i)=>log.push([1060+i*2,k,s]));
    if(t.school||!t.weekday)log.splice(0,0,[580,'ramya',t.weekday?'Any word from school about the paint?':'Pancakes? I’m getting shoes.']);
    if(get('wrap'))log.push([579,'mei','Someone made me a wrap. And I know who.']);
    if(get('schoolOpen'))log.push([863,'ramya','Who has the key to the new school? The kids got here first.']);
    if(get('art'))log.push([914,'mei','Another masterpiece for the refrigerator. We need a bigger refrigerator.']);
    if(get('pumpkin'))log.push([980,'ramya','Our movie is up! She made me leave in the bit where my hand comes in.']);
    if(get('thirdWindow'))log.push([1023,'mei','We forgot to put a door in the box. Everybody hold still while I get in.']);
    else if(t.minutes>=540)log.push([540,'mei','Will you come look at the plans in the library? Bring a box.']);
    const r=room.actors.find(a=>a.role==='ramya');
    if(room.area==='rabbit'&&r&&!r.asleep&&room.player&&Math.hypot(r.x-room.player.x,r.y-room.player.y)<48){
      const visits=get('nearbyTexts',[]),at=minute;
      if(!visits.some(v=>v.date===key&&Math.abs(at-v.at)<90)){
        const body=turn('nearby',['Boop.','I like you. Look up.','Do you know how far I can stretch my foot without moving the book?','There’s a rabbit on my screen and another one right over there.']);
        set('nearbyTexts',[...visits,{date:key,at,body}].slice(-14));
      }
    }
    for(const m of get('nearbyTexts',[]))if(m.date===key)log.push([m.at,'ramya',m.body]);
    for(const m of window.FarmPaws?.messages?.(key)||[])log.push([m.at,m.who,m.body]);
    for(const m of window.FarmNocturne?.messages?.(key)||[])log.push([m.at,m.who,m.body]);
    for(const m of window.FarmDawn?.messages?.(key)||[])log.push([m.at,m.who,m.body]);
    for(const m of get('chat',[]))if(m.date===key)log.push([m.at,m.who,m.body]);
    const rows=log.filter(m=>m[0]<=minute).sort((a,b)=>a[0]-b[0]).slice(-28);
    const root=show('Howse',fine('Family group · '+key)+'<div class="life-chat">'+rows.map(([at,k,body])=>
      '<div class="'+(k===id?'out':'in')+'"><b>'+FarmLife.names[k]+' · '+(Math.floor(at/60)%12||12)+':'+String(at%60).padStart(2,'0')+'</b>'+esc(body)+'</div>').join('')+'</div>'+
      '<div class="life-line"><input type="text" aria-label="Family group message" maxlength="280" placeholder="Write to the Howse"><button type="button" class="life-option" data-send>Send</button></div>',
      [group('Ask the family',[['Where is the charger?',()=>send('Where is the charger?'),'location'],['Tea?',()=>send('Tea?')],
          ['About the shoe…',()=>send('Did you find her shoe?'),'shoe']]),
       atHome()&&group('Around the house',[['The shopping list','shopping-list','list'],['The box in the library','third-window','window'],
         group('Pictures from home',[id==='jason'&&window.FarmBooth?.option?.(),window.FarmPaws?.entry?.(),get('pumpkin')&&['Watch the home movie','matinee','reel']])]),
       back(id)],'family');
    const field=root.querySelector('input'),box=root.querySelector('.life-chat');box.scrollTop=box.scrollHeight;
    function send(body){
      body=body.trim();if(!body)return;
      const log=get('chat',[]),at=minute;
      const put=(who,value)=>log.push({date:key,at,who,body:value});
      const speaker=['mei','ramya','jason'].find(k=>k!==FarmLife.role&&(k==='mei'?!t.meiSleep:k==='ramya'?!t.ramyaSleep:!t.sleep));
      put(FarmLife.role||'jason',body);
      if(speaker){
        const item=FarmHearth.where(body);
        if(/shoe/i.test(body)){
          const thread=threads[0];
          for(const [k,line] of thread.slice(2))put(k,line);
        }else put(speaker,item?item:
          /tea|coffee/i.test(body)?'Yes please. I’ll find the cups.':/love|miss/i.test(body)?'Come here. I want to tell you in person.':
          /school|lulu|luna/i.test(body)?'She’s been explaining the rules of her game to the cat. He keeps leaving.':
          /book|words?|writing/i.test(body)?'Read me a bit tonight? I like hearing it before you’ve decided.':
          turn('group',['Wait. Let me get everybody.','Tell me the rest over dinner?','You’re in the next room, Bunny.']));
      }
      set('chat',log.slice(-100));event('chat','A message sent across the kitchen.');family(id);
    }
    root.querySelector('[data-send]').onclick=()=>send(field.value);
    field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();send(field.value);}};
  }
  function notes(id){
    const pages={
      jason:['Make one small thing work before explaining what a world of them might look like.','What if you could get to a person through something they made?','Ask Mark about the bit just before the change.'],
      mei:['Ask Lulu again tomorrow without showing her the answer.','Compare the weave AFTER the first wash.','Find the photo where the cat looks just like the other cat.'],
      ramya:['Why does the second account begin in the middle of the first one?','Try the empty file before breakfast.','Make the first page small enough that somebody actually runs it.']
    };
    const desk=atHome()&&id==='jason'&&group('At the desk',[['Late ideas','ideas'],get('firstCopy')&&['The first author copy','author-copy','copy']]);
    if(id===FarmLife.role)return FarmNotes.open(id,desk,back(id));
    show('Notes',(pages[id]||[]).map(s=>'<div class="life-paper">'+esc(s)+'</div>').join(''),[desk,back(id)]);
  }
  function calendar(){
    if(!atHome()||FarmLife.visiting)return open("seasons");
    const t=FarmDay.time(),jobs=window.FarmDesk?.summary?.();
    const events=['6:30 · Kitchen light','6:45 · Little feet',t.weekday?'8:00 · Preschool':'Morning · Pancakes','3:00 · Back together',t.dayOfWeek===4?'Today · Bins out':t.dayOfWeek===3?'6:00 · Trivia at the barbecue counter':'Thursday · Bins out','8:30 · Pinky promise'];
    if(FarmTowns.vacation(t))events.unshift('Jan 2 · Home via Charlotte · 4:11 PM EST from Wilmington');
    if(jobs?.freeMorning)events.splice(2,0,'9:00 · Nothing on the calendar. At last.');
    scene(today(),events,[['The hour before breakfast','first-light','dawn'],['Around the year','seasons'],['Try a different time','clock'],back('jason')]);
  }
  function map(){
    const {group}=FarmPage;
    show('A walk from here',text('East along Homestead Lane is Main Street. Keep walking past IHOP. Turn at the wooden sign for Briarwood.')+
      fine('Choose a walk to go straight there. The little town runs on your local clock.'),
      [['Open the map','overworld','overworld','Find a place or person.'],
       group('Stay close to home',[
         group('By the front door',[
           !FarmLife.visiting&&['What was I doing?','bowl','bowl','In the bowl by the door'],
           ['Find a nearby person or object','clock'],
           FarmLife.household&&['Back to the house',()=>FarmGame.goHome(),'home']]),
         group('Call a friend',[window.FarmAlong?.entry?.(),window.FarmWires?.entry?.(),window.FarmFlats?.entry?.()]),
         group('Along Briarwood Road',[
           ['Briarwood Road','neighborhood','neighborhood','Grandma, the school, a dog whose name you know.'],
           ['Grandma’s kitchen','grandma'],['The Russell Dynasty','briarwood']]),
         group('Out with Luna',[window.FarmDawn?.entry?.(),['On three','on-three','lift','Help Luna move a piano · One possible Saturday']])
       ],'The house and the neighborhood'),
       group('Beyond the neighborhood',[
         group('Walk into town',[
           group('At the station',[
             ['Station Row','row-square','row','The wash house, the cinema and the last bus.'],
             window.FarmLot?.entry?.(),window.FarmSky?.entry?.()]),
           group('Past the hospital',[
             ['Jing’s upstairs apartment','jing-landing','jing','An orange cat sits in the window.'],
             ['The hospital','call-street','hospital','The lamps on the path stay on all night.'],
             ['Halfway Grocery','midnight-crossing','halfway','The night counter between the hospital and Station Row.']]),
           group('Along the tracks',[
             ['The Green Line','green-line','green','Twelve neighbors, four tram stops.'],
             ['Five to twelve','noon-people','noon','Who’s going to lunch?'],window.FarmThursday?.button?.()])
         ],'Station Row, Pear Tree Court and the tram'),
         group('Out west',[
           ['Four Hours to Breakfast','coast-drive','coast','A road map in the garage, an early morning with Mei.'],
           ['Campus by the sea','campus-courtyard','campus'],['Edmonton in winter','campus-snow','snow']]),
         group('A different year',[
           ['An old photograph','elsewhen','elsewhen','Go back to a place, then take the same road home.'],
           !FarmLife.visiting&&['Places I remember','atlas','atlas'],['Christmas, one day','carolina']])
       ],'Town, long drives and other years'),back('jason')]);
  }
  function journal(){
    const pages=get('journal',[]);
    const notes=rows=>rows.map(({caption,day})=>'<div class="life-paper">'+fine(day)+text(caption)+'</div>').join('');
    show('Things worth keeping',pages.length?notes(pages.slice(0,2))+(pages.length>2?'<details><summary>Earlier pages · '+(pages.length-2)+'</summary>'+notes(pages.slice(2))+'</details>':''):
      text('The first page is still warm from the printer. There’s room here for what happens next.'),
      [group('By the front door',[!FarmLife.visiting&&['What was I doing?','bowl','bowl'],['While I was out','traces','traces'],!FarmLife.visiting&&['Keep a place','atlas','keep-place']]),
       group('The family drawer',[
         group('Words and drawings',[['In our own words','my-words','remember'],['Lulu’s first words','words'],['Family drawings','gallery']]),
         group('The envelopes',[['Letters for later','capsule','letters'],['On Time','on-time','on-time','A letter to Kara · 2016']]),
         ['Keep a copy of this world','save-world','shelf']]),back('jason')]);
  }
  function photos(){
    const items=[['A girl in a paper crown','gallery'],['Solomon’s box','solomon','solomon'],['The dog on the swing','oakhurst'],['A house in California','escondido'],
      ['Two breakfasts, eight hours apart','california'],['A little brass bell','trading'],['The picture with a name crossed out','grandma']];
    show('Camera roll',fine('A few photographs have a very long exposure.'),[['Take a picture','camera','take'],group('On this phone',[['My roll of twelve','roll','roll'],window.FarmWires?.album?.()]),
      group('Older pictures',[group('Children and animals',items.slice(0,3)),group('California',items.slice(3,5)),group('Two mysteries',items.slice(5))])]);
  }
  // These are the cat's hiding places, in the order visitors tried them.
  // The order survives in a folded box long after the cat stopped using it.
  function solomon(){
    const older=FarmYears.future(),tucked=get('boxToys',[]);
    const toys=[['The red yarn','a length of red yarn'],['A bit of crinkly paper','a scrap of paper'],['One of Lulu’s socks','a very small sock']];
    const root=show('Solomon’s box',canvas(144,66,older?'A box in the light from the window':'An orange cat waits behind a box')+
      text(older?(tucked.length?'Under the flap I find '+tucked.map(i=>toys[i][1]).join(', then ')+'.':'A little row of tooth marks along the edge. Nobody ever used the bed that came inside it.'):
        tucked.length===3?'The box contains three toys. Solomon gets out and sits on the floor next to it.':tucked.length?'The tail waves once. Something has gone missing under the flap.':'The new cat bed has been empty for a week.'),[
        !older&&group('Put something in the box',toys.map(([name],i)=>!tucked.includes(i)&&[name,()=>{
          set('boxToys',[...tucked,i]);event('solomon-toys','Somebody put '+toys[i][1]+' in Solomon’s box.');solomon();
        },'toy'+i])),
        [older?'Play one of Mei’s videos':'Wait for his ears',()=>cat(true),'ears'],window.FarmPaws?.entry?.(),
        older&&['Find the person who took the video',()=>scene('In the corner of the picture',
          ['Sometimes I watch these with the sound turned up.','In the kitchen somebody says my name. Mom goes “Shhh.”','She’s trying to get the cat to make a noise.'],[['Play it again',()=>cat(true)],['Close the box',closeModal]]),'behind'],
        ['Leave the box alone',closeModal]]);
    animate(root,({rect:r,ellipse:e},n)=>{
      r(0,0,144,66,'#674654');r(0,0,144,33,'#ad7d6a');
      for(let i=0;i<6;i++)r(0,33+i*6,144,1,'#513749');
      r(13,0,39,29,'#554052');r(16,0,33,26,'#f4c77d');r(31,0,3,26,'#a16f57');r(16,12,33,2,'#a16f57');
      e(78,56,51,5,'#4a3342');r(30,25,81,29,'#955342');r(33,27,75,18,'#513146');
      if(!older&&tucked.length<3){
        const y=27-Math.round(7*Math.max(0,Math.sin(n*.16)));
        for(const x of [51,77])for(let j=0;j<10;j++)r(x+(x===51?0:-j),y+j,1+j,1,'#ea8b48');
        e(64,y+14,19,11,'#e68944');r(55,y+11,3,3,'#392336');r(69,y+11,3,3,'#392336');
      }
      if(!older)for(let i=0;i<28;i++)r(110+i*.6+Math.sin(i*.21+n*.28)*i*.14,43-i,6,4,i>23?'#ffd096':i%8>5?'#af5232':'#de7937');
      tucked.forEach((i,j)=>{const x=40+j*25;
        if(i===0){e(x,41,6,5,'#dc5143');r(x-3,39,5,1,'#ff9872');}
        if(i===1){r(x,35,7,7,'#fff0b4');r(x-2,38,9,3,'#d4a570');}
        if(i===2){r(x,33,6,12,'#8bcdb6');r(x,33,6,2,'#fff1ad');r(x-5,40,8,4,'#8bcdb6');}
      });
      r(30,44,81,12,'#d48b54');r(31,44,79,1,'#f1b975');r(56,46,27,8,'#f9d38d');
      for(let i=0;i<5;i++)r(69+6*i,44,1,2,'#784246');
    },older?0:105);
  }
  function cat(fromBox=false){
    const count=get('cats',302);const root=show('Solomon · '+count,canvas(144,85,'An orange tabby curled up inside the box his bed came in.')+
      text(turn('cat',['Wait for the ears.','Look. He’s never done exactly THAT before.','Bunny, this one is completely different.'])),
      [!FarmYears.future()&&['Take another picture',()=>{set('cats',count+1);event('cat','Mei had 302 pictures of Solomon. Now she has one more.');cat(fromBox);}],
       window.FarmPaws?.entry?.(),fromBox?['Back to the box',solomon,'box']:back('mei')]);
    animate(root,({rect:r,ellipse:e},n)=>{
      r(0,0,144,85,'#cc9e6b');for(let i=0;i<7;i++)r(0,i*14,144,1,'#ae774e');
      e(70,69,56,9,'#995c50');r(23,19,94,49,'#824431');r(27,23,86,41,'#592f35');
      const o='#d97436',y=40+Math.round(Math.sin(n*.36)),x=55;
      e(82,y+5,28,19,o);for(let i=0;i<4;i++)r(74+8*i,y-12,4,11,'#a84a2b');
      for(const a of [37,63])for(let i=0;i<16;i++)r(a,y-24+i+(n%22<3?4:0),3+i,1,o);
      e(x,y,26,19,o);e(x,y+8,16,9,'#ffda94');r(x-3,y+4,6,3,'#753536');
      for(const a of [43,63]){r(a,y-2,6,n%21<3?1:5,'#322031');r(a+2,y-2,2,1,'#fff');}
      r(23,55,94,17,'#ba7946');r(24,54,92,3,'#ebae65');r(62,58,19,14,'#ffdf8a');
      e(110,50,5,12,o);e(108+Math.round(4*Math.sin(n/5)),41,6,6,'#fff1af');
    });
  }
  function music(id){
    const melody=id==='mei'?[0,4,7,9,7,4,2,0]:[7,5,2,0,2,4,7,9];
    scene('Headphones',id==='mei'?'“I was humming it and then Luna started singing the wrong ending. Now I can’t remember the right one.”':'“If we turn the commentary on, we can find out why they left that bit in.”',
      [['Play a little tune',()=>sound(melody)],['Luna’s ending',()=>sound([...melody.slice(0,5),11,10,9,2,7])],
       group('Watch or explore',[
         [id==='mei'?'Watch Mei’s little musical':'Watch with commentary',()=>open('matinee',id==='ramya'),'reel'],
         ['Make a lantern with Ramya','lantern','carve'],['Take a melody to Mark','mark'],['Visit the fish tank','fish']
       ],'Film · lantern · Mark · fish tank'),back(id)]);
  }
  let audio;
  function sound(notes){
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();
      const start=audio.currentTime+.02;
      notes.forEach((n,i)=>{if(n==null)return;const osc=audio.createOscillator(),gain=audio.createGain(),t=start+i*.18;
        osc.type='triangle';osc.frequency.value=293.66*2**(n/12);gain.gain.setValueAtTime(.06,t);gain.gain.exponentialRampToValueAtTime(.001,t+.34);
        osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.35);});
    }catch{toast('This phone is on silent.');}
  }
  // A deterministic participant in a kitchen-table experiment. The fitted
  // slope is the difference of the two actual proportions, equivalent to
  // OLS for a binary design. Keep rejected trials on the page.
  function research(redLeft=get('redLeft',true),result=null){
    const trials=get('bowlTrials',[]);
    const name=redLeft?'left':'right',pending=result===null;
    const root=show('A study of one',canvas(144,73,'Red and blue bowls. The red one is on the '+name+'.')+
      fine('Mei’s field notes · simulated trial '+(get('study',0)+Number(pending)))+
      (pending?say('mei',trials.length?'Try putting the red bowl on the '+(!redLeft?'left':'right')+' this time? I’ll keep my hands under the table.':
        'She keeps picking red. Is it the color, or is she just reaching with one hand?'):
        text(result===2?'Luna reaches past both bowls for the spoon. Mei writes that down too.':
          'She picks the '+(result===0?'left':'right')+' bowl. '+(result===Number(!redLeft)?'Red.':'Blue.'))),[
        pending&&['Switch the bowls',()=>{set('redLeft',!redLeft);research(!redLeft);},'switch','Red is on the '+name],
        pending&&['See what she does',()=>{
          const i=get('study',0),choice=[0,0,2,1,0,0,0,1,0,2,0,0,1][i%13];
          set('bowlTrials',[...trials,[Number(redLeft),choice]].slice(-40));set('study',i+1);
          if(choice===2)event('study','Mei recorded the trial where Luna took the spoon.');
          research(redLeft,choice);
        },'watch'],
        !pending&&['Run another trial',()=>research(redLeft),'again'],
        trials.length&&['Open Mei’s R notebook',fieldNotes,'fit'],back('mei')
      ]);
    const face=FarmSprites.create(AvatarMaker.namedPreset('luna','Female'),0,3,false);
    animate(root,({rect:r,ellipse:e},n,d)=>{
      r(0,0,144,73,'#66a398');r(0,0,144,23,'#508880');
      for(const x of [6,106]){r(x,2,32,28,'#384459');r(x+2,4,28,24,'#7ad3db');e(x+12,18,9,4,'#ffe4a2');r(x,15,32,2,'#8c604e');r(x+15,3,2,26,'#8c604e');}
      r(48,8,48,34,'#7d4e43');r(50,10,44,31,'#b77451');
      d.imageSmoothingEnabled=false;d.drawImage(face.frame('down',0),48,-11,48,64);
      r(0,39,144,34,'#cc8850');
      for(let i=0;i<6;i++)r(0,39+i*6,144,1,i?'#ac6649':'#f9ca7a');
      for(let i=0;i<2;i++){
        const x=31+i*82,c=i===Number(!redLeft)?'#d64044':'#4779af';
        e(x,59,17,5,'#a45f46');e(x,52,16,9,c);e(x,49,18,6,creamWhite);
        e(x,49,16,5,c);e(x,50,10,3,'#ffe3a2');r(x-11,55,4,2,'#ffe4c799');
      }
      r(71,47,3,16,'#38546f');r(72,47,1,16,'#dfe4dd');e(72,61,5,6,'#5b7584');e(71,60,3,5,'#e3f0d5');
      const h=pending?0:Math.min(1,n/10);
      for(const side of [-1,1]){
        const dx=side===1?20:-20,active=result===2?side===1:result===0?side===-1:result===1&&side===1;
        const length=active?h:0;
        for(let j=0;j<8;j++){
          const x=72+dx+Math.round((result===2?-dx:dx)*j*length/7),y=31+Math.round((14*length+5)*j/7);
          e(x,y,4,4,j<5?'#eea158':'#f5c499');
        }
      }
    },90);
  }
  const creamWhite='#fff9e2';
  function fieldNotes(){
    const all=get('bowlTrials',[]),valid=all.filter(a=>a[1]!==2);
    const cols=[0,1].map(i=>valid.filter(a=>a[0]===i));
    const n=cols.map(a=>a.length),red=cols.map((a,i)=>a.filter(b=>b[1]===1-i).length);
    const frac=n.map((v,i)=>red[i]/v),split=!!n[0]&&!!n[1],slope=frac[1]-frac[0];
    const note=!split?'We need to try red on both sides before we can separate side from color.':
      Math.min(...n)<2?'One result could change everything. Two choices on each side, then let’s look again.':
      Math.abs(slope)<.12?'She picked red about as often on either side. What happens if the spoon goes first?':
      'When red is on the '+(slope>0?'left':'right')+', she picks it '+Math.round(Math.abs(slope)*100)+' percentage points more often. How many more trials before you’d bet on it?';
    const root=show('Field notes',canvas(140,63,'Each pair of columns shows red and blue selections. Gold marks the spoon.')+
      fine('Red on the right · '+red[0]+'/'+n[0]+' red    /    Red on the left · '+red[1]+'/'+n[1]+' red')+
      '<pre class="howse-matrix">lm(red ~ red_left,\n   data = bowls)\n\n(Intercept)   red_left\n<b>'+
        (split?frac[0].toFixed(2).padStart(8)+'      '+slope.toFixed(2).padStart(6):'Need both positions')+'</b></pre>'+
      fine('Last '+all.length+' trials · '+(all.length-valid.length)+' spoon reaches set aside')+say('mei',note),[
        ['Try red on the '+(n[0]<n[1]?'right':'left'),()=>{set('redLeft',n[0]>=n[1]);research();},'more'],
        split&&['What does the number mean?',()=>scene('Change one thing at a time',[
          'First count how often she chose red on the right. Then do that with red on the left. Subtract the first share from the second.',
          frac[1].toFixed(2)+' − '+frac[0].toFixed(2)+' ≈ '+slope.toFixed(2)+'. The sign tells us which side won out in these observations.',
          '“An evolutionary story? I could invent one over breakfast. I’d like to watch her reach for the spoon again first.”'
        ],[['Return to the notebook',fieldNotes]])],back('mei')]);
    if(Math.min(...n)>=2)event('bowl-fit','Two colored bowls, a spoon and Mei’s model of a very small mind.');
    animate(root,({rect:r,ellipse:e})=>{
      r(0,0,140,63,'#222738');
      for(let i=0;i<=4;i++)r(7,7+9*i,126,1,'#43465a');
      for(let i=0;i<2;i++){
        const x=19+i*66;
        r(x-4,43,42,1,creamWhite);
        for(let j=0;j<2;j++){
          const percent=n[i]?(j?1-frac[i]:frac[i]):0;
          const h=Math.round(percent*36);
          r(x+j*16,43-h,13,h,j?'#68a7cb':'#dc5a54');
          e(x+5+j*16,47,4,2,i===j?'#68a7cb':'#dc5a54');
        }
      }
      all.forEach(([side,pick],i)=>r(9+i*3,54,2,4,pick===2?'#f9de85':pick===1-side?'#dc5a54':'#68a7cb'));
    },0);
  }
  function margins(){
    show('Two bookmarks',say('ramya','One copy says he took two. Now look over here where he takes seven pairs. Shall we try reading them apart?'),[['Open the two accounts','we'],['Her next question',reading],back('ramya')]);
  }
  function reading(){
    scene('Halfway down a page',turn('reading',['A reader has marked three places where the same person appears to be introduced for the first time.','A tiny note beside a compiler listing asks whether anybody ever tried giving it nothing.','Under a paragraph about group size she’s drawn five chairs and two speech bubbles.']),[['Try the compiler','sudo'],['See the dinner table','table'],back('ramya')]);
  }
  function wallpaper(){
    const n=get('bunnywall',0);
    const root=show('Wallpaper',canvas(126,62,'Bunnies in a meadow')+text('“I need an opinion on something extremely important.”'),
      [['More bunnies',()=>{set('bunnywall',(n+1)%7);wallpaper();},'more'],['Keep this one',()=>{set('bunnyCount',n+1);event('bunnies','A meeting of the partners. The wallpaper was approved.');home('ramya');},'keep']]);
    bunnies(root,n+1);
  }
  function bunnies(root,count){
    animate(root,({rect:r,ellipse:e},j)=>{
      r(0,0,126,62,'#8bdccc');r(0,32,126,30,'#629552');e(99,14,8,8,'#ffee8d');
      for(let i=0;i<count;i++){
        const x=10+17*i,y=44+i%3*4-Math.round(8*Math.max(0,Math.sin(j*.25+i)));
        for(const u of [-3,2]){r(x+u,y-12,3,9,'#ffeacc');r(x+u+1,y-12,1,6,'#f8ada9');}
        e(x,y,6,6,'#fff3d2');e(x,y+6,5,4,'#ffeacc');r(x-3,y-1,1,2,'#322238');r(x+3,y-1,1,2,'#322238');r(x,y+1,1,1,'#d36483');
      }
    });
  }
  // A Phone button inside an app returns to the existing launcher. Opening
  // another copy here would make Back reopen the app the player just left.
  function phone(id=FarmLife.role){
    if(id===FarmLife.role&&FarmNavigation.returnToPhone())return;
    return home(id);
  }
  FarmLife.register({phone,song:()=>music('mei'),borrow,family,journal,map,photos,cat,solomon,wallpaper,margins,research,calendar});
  return {home,gift,realPhone,strokeApp,restorePhone,phoneBack,invitePage,inviteBack,atHome,hasDrawer,drawer,borrow,family,back,sound,wallpaper,map,journal,appIcon,iconCanvas,
    get sortByColor(){return sortByColor();},
    set sortByColor(enabled){set('phoneSortByColor',enabled===true);}
  };
})();
