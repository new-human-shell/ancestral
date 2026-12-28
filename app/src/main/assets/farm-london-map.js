/* A pocket street atlas and a little kiosk on the way out of the Tube.
   Coordinates are always in the London walking map's own north-up projection. */
'use strict';
window.FarmLondonMap=(()=>{
  const ink='#19284a',paper='#fff5d8',white='#fffef5',sky='#4ab4ce',red='#cf3545',gold='#ffa944';
  const clamp=(n,a,b)=>Math.min(b,Math.max(n,a));
  const money=()=>state.farm?.coins??1000;
  const shirts=[
    ['Night train','#354881','#212953'],['Poppy','#ec534e','#a12c48'],['Kingfisher','#288f97','#15546e']
  ];
  const item=i=>'Mind the Gap T-shirt · '+shirts[i][0];
  const owned=i=>state.farm?.pantry?.includes(item(i));
  function shirt(name){
    const i=shirts.findIndex((_,j)=>item(j)===name);
    if(i<0||!owned(i))return;
    const wearing=FarmLife.get('tubeTee',-1)===i;
    return {color:shirts[i][1],wearing,toggle(){
      if(!owned(i)||!FarmLife.merge({tubeTee:wearing?-1:i}))return;
      FarmGame.recast();
      return true;
    }};
  }
  function outfit(person){
    const i=FarmLife.get('tubeTee',-1);
    if(!person||!Number.isInteger(i)||!shirts[i]||!owned(i))return person;
    return {...person,id:person.id+':tube'+i,appearance:{...person.appearance,shirt:8,shirtColor:shirts[i][1]}};
  }
  const button=(key,label,style='',attr='')=>'<button type="button" data-ldn="'+key+'" class="'+style+'" '+attr+'>'+label+'</button>';
  const picker=label=>'<div class="ldn-pick">'+button('prev','‹','','aria-label="Previous"')+
    '<select aria-label="'+label+'"></select>'+button('next','›','','aria-label="Next"')+'</div>';
  function display(title,art,body){
    showModal(title,'london-map','<div id="ldn">'+art+'<div class="ldn-controls">'+body+'</div></div>',()=>{});
    const root=modal.querySelector('#ldn');
    return {root,get:k=>root.querySelector('[data-ldn="'+k+'"]'),canvas:root.querySelector('canvas'),select:root.querySelector('select'),status:root.querySelector('[role=status]')};
  }
  function controls(ui,options,select){
    const list=ui.select;
    for(const [key,label] of options)list.add(new Option(label,key));
    const step=n=>select(list.options[(list.selectedIndex+n+list.length)%list.length].value);
    ui.get('prev').onclick=()=>step(-1);
    ui.get('next').onclick=()=>step(1);
    list.onchange=()=>select(list.value);
    return step;
  }
  function kiosk(a,i,frame){
    const {r,e,f,box,line,text}=a;
    r(0,0,226,128,'#bbbdc3');
    for(let y=1;y<114;y+=7)for(let x=1-(y%2)*7;x<226;x+=14)r(x,y,13,6,(x+y)%4?paper:'#ffedc3');
    r(0,17,226,4,red);r(0,21,226,2,'#a63241');
    box(29,3,168,19,ink,ink,'#465d82');text(113,8,'MIND THE GAP',white,2);
    for(let j=0;j<3;j++){
      const x=j*74+2;
      box(x,33,73,70,ink);
      r(x+3,31,67,2,ink);r(x+8,29,57,3,ink);
      r(x+2,37,68,38,'#283555');
    }
    // A train rolls away through the windows behind the shirt counter.
    const shift=Math.min(295,Math.floor(frame*frame/14));
    for(let k=0;k<4;k++){
      const x=k*73-42+shift;
      box(x,44,72,51,'#fff8dc',ink,'#fff');
      r(x+1,75,70,19,'#315888');box(x+4,49,25,23,'#244365');
      r(x+5,50,23,16,'#8bd8de');r(x+7,51,18,2,white);
      e(x+18,61,4,4,'#9d634a');e(x+18,59,5,3,'#5e3c49');e(x+18,69,7,4,'#685585');
      box(x+32,48,36,46,red);r(x+49,49,1,44,ink);
      for(let n of [35,52]){box(x+n,52,13,19,'#5980a3');r(x+n+1,53,11,3,'#96dbe6');}
    }
    r(0,96,226,20,'#61627a');r(0,97,226,3,'#ffce50');
    r(0,103,226,1,'#eddda7');r(0,114,226,14,'#b66241');r(0,115,226,3,'#ffc676');r(0,119,226,2,'#904039');
    for(let x=3;x<225;x+=12)r(x,107,7,3,paper);
    for(let x of [38,184]){
      box(x,26,5,90,'#664e54');r(x+1,27,1,85,'#c4aa85');
    }
    box(31,26,165,5,'#704449',ink,gold);
    // Wooden hanger, ribbed neckline, cuff seams and a silk-screened motif.
    const [,cotton,shade]=shirts[i];
    line(108,29,110,26,gold,2);line(110,26,115,26,gold,2);line(115,26,118,32,gold,2);
    line(118,32,112,37,gold,2);line(112,37,112,41,gold,2);
    line(112,39,80,52,'#cc8350',5);line(112,39,145,52,'#cc8350',5);
    const tee=[[98,39],[84,42],[72,48],[58,66],[75,78],[81,73],[81,111],[145,111],[145,73],[151,78],[168,66],[154,48],[142,42],[128,39],[122,43],[104,43]];
    f(tee,ink);f(tee.map(([x,y])=>[x<113?x+2:x-2,y<65?y+2:y-2]),cotton);
    f([[84,53],[88,77],[86,106],[124,109],[83,109]],shade);
    f([[141,58],[136,79],[138,106],[120,108],[143,109]],shade);
    line(64,64,77,73,shade,2);line(161,64,148,73,shade,2);
    r(86,104,52,1,shade);e(113,42,14,6,shade);e(113,41,10,4,ink);
    e(113,76,22,22,paper);e(113,76,21,21,red);e(113,76,15,15,paper);
    box(84,69,58,14,ink,white);text(113,74,'MIND THE GAP',white);
    for(let k=0;k<3;k++){
      const x=8+k*3;box(x,108-k*6,27,7,shirts[k][1],ink,'#ffe6a7');
      box(188-k*2,108-k*6,29,7,shirts[2-k][1],ink,'#ffe6a7');
    }
  }
  function shop(stationId){
    const station=FarmLondon.nodes.find(n=>n.id===stationId&&n.station);
    if(!station)return;
    let i=0;
    const ui=display('Mind the gap!',FarmPage.canvas(226,128,'Mind the Gap T-shirt stall at '+station.station),
      '<div>'+esc(station.station)+' · Station exit</div>'+picker('T-shirt colour')+
      '<div role="status"></div><div class="ldn-buttons">'+button('buy','Buy','ldn-main')+button('exit','Way out ›')+'</div>');
    function update(note=''){
      const got=owned(i),wear=got&&FarmLife.get('tubeTee',-1)===i;
      ui.select.value=String(i);
      ui.canvas.setAttribute('aria-label',shirts[i][0]+' Mind the Gap T-shirt');
      const full=!got&&state.farm?.pantry?.length>=100;
      ui.get('buy').textContent=wear?'Take off':got?'Wear shirt':full?'Family bag full':'Buy & wear · £12';
      ui.get('buy').disabled=full||(!got&&money()<12);
      ui.status.textContent=(note|| (wear?'Wearing it':got?'In your bag':money()<12?'Short of coins':'Family purse'))+' · £'+money()+' in game';
    }
    controls(ui,shirts.map(([name],j)=>[j,name]),key=>{i=+key;update();kiosk(a,i,60);});
    ui.get('exit').onclick=()=>closeModal();
    ui.get('buy').onclick=()=>{
      const got=owned(i),off=got&&FarmLife.get('tubeTee',-1)===i;
      if(!got){
        if(money()<12||state.farm?.pantry?.length>=100)return update();
        if(!FarmOutings.persist(farm=>{
          farm.coins=money()-12;
          (farm.pantry??=[]).push(item(i));
        }))return;
      }
      if(!shirt(item(i)).toggle())return update();
      update(off?'Back in your bag':got?'Wearing it':'Shirt bought');
    };
    const a=FarmPlacesArt.kit(ui.canvas);
    update();
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame=0;
    function animate(){
      if(!ui.root.isConnected||!modal.open)return;
      kiosk(a,i,still?0:frame++);
      if(!still&&frame<=66)setTimeout(animate,65);
    }
    animate();
  }
  const W=246,H=176;
  const noise=(i,j)=>FarmArt.noise(i,j);
  const green='#257258',mint='#83bf75',stone='#d8ae77',slate='#48689a',brick='#ad513f',light='#ffe3a1';
  function roundel(a,x,y){
    a.e(x,y,7,7,ink);a.e(x,y,6,6,red);a.e(x,y,4,4,white);
    a.r(x-8,y-2,17,5,ink);a.r(x-5,y,11,1,white);
  }
  function landmark(a,id,x,y){
    const {r,e,f,line}=a;
    const b=(dx,dy,w,h,c,hi)=>a.box(x+dx,y+dy,w,h,c,ink,hi);
    e(x,y+6,10,2,'#725c543f');
    function tower(dx,dy){
      const u=x+dx,v=y+dy;
      b(dx-3,dy-6,7,13,stone,paper);
      for(let i of [-3,2])r(u+i,v-8,2,4,ink);
      r(u,v-4,1,3,ink);r(u-2,v,5,1,paper);r(u,v+3,1,2,ink);
    }
    function trees(u,v){
      r(u-1,v-4,3,5,'#754441');
      e(u,v-6,5,6,green);e(u,v-8,4,4,mint);r(u-3,v-10,3,2,'#c4db72');
    }
    switch(id){
      case 'hyde':
        e(x,y+2,11,5,green);e(x,y+1,10,5,'#b3cb66');e(x,y+2,6,2,sky);
        trees(x-6,y+2);trees(x+2,y-2);trees(x+7,y+3);break;
      case 'palace':case 'bank':case 'bloom':
        b(-9,-3,19,10,stone,paper);f([[x-11,y-3],[x,y-10],[x+11,y-3]],ink);
        f([[x-7,y-4],[x,y-8],[x+7,y-4]],id==='palace'?gold:slate);
        r(x-5,y-5,11,1,paper);
        for(let n=-7;n<=7;n+=3){r(x+n,y-1,2,6,paper);r(x+n+2,y-1,1,5,ink);}
        if(id==='palace'){r(x,y-14,1,6,ink);r(x+1,y-14,5,3,red);}
        break;
      case 'city':
        b(-7,-1,15,8,stone,paper);e(x,y-2,7,7,ink);e(x,y-2,6,6,slate);
        e(x-2,y-4,3,4,'#94c4c9');r(x-8,y,17,2,ink);
        r(x-1,y-11,3,3,gold);r(x,y-13,1,3,ink);
        for(let n=-5;n<=5;n+=3)r(x+n,y+2,2,4,paper);
        break;
      case 'westminster':
        b(-9,-2,19,10,stone,light);
        for(let n=-8;n<=8;n+=3){r(x+n,y+1,1,5,ink);r(x+n,y-4,1,3,ink);}
        b(-3,-8,9,16,gold,paper);f([[x-5,y-8],[x+1,y-16],[x+7,y-8]],ink);
        f([[x-3,y-9],[x+1,y-13],[x+5,y-9]],green);r(x,y-17,2,2,gold);
        e(x+1,y-3,4,4,ink);e(x+1,y-3,3,3,white);r(x+1,y-6,1,4,ink);r(x+1,y-3,3,1,ink);
        for(let i=-1;i<4;i+=2)r(x+i,y+2,1,4,brick);
        break;
      case 'eye':
        e(x,y-2,10,10,slate);e(x,y-2,9,9,white);e(x,y-2,8,8,'#9ad4dd');
        for(let n=0;n<10;n++){
          const u=x+Math.round(Math.cos(.628*n)*10),v=y-2+Math.round(Math.sin(.628*n)*10);
          line(x,y-2,u,v,white);r(u-1,v-1,3,3,ink);r(u,v,1,1,red);
        }
        line(x-5,y+8,x,y-2,ink,2);line(x+5,y+8,x,y-2,ink,2);e(x,y-2,2,2,red);break;
      case 'bridge':
        line(x-14,y+4,x-6,y-5,slate,2);line(x+14,y+4,x+6,y-5,slate,2);
        r(x-14,y+4,29,2,ink);r(x-10,y+3,21,1,sky);
        for(let n of [-6,6]){
          tower(n,0);f([[x+n-4,y-6],[x+n,y-11],[x+n+4,y-6]],ink);
          r(x+n-1,y-8,3,2,sky);
        }
        b(-4,-6,9,4,sky);break;
      case 'tower':case 'lane':
        b(-8,-5,17,12,stone,paper);tower(-7,0);tower(7,0);tower(0,-3);b(-2,1,5,6,brick);break;
      case 'chinatown':
        for(let n of [-7,5])b(n,-3,4,10,red);
        b(-10,-6,21,5,red,gold);b(-5,-4,11,4,ink,gold);
        f([[x-12,y-10],[x-7,y-8],[x,y-12],[x+7,y-8],[x+12,y-10],[x+10,y-6],[x-10,y-6]],ink);
        for(let n of [-3,3]){e(x+n,y+1,2,2,red);r(x+n,y+2,1,2,gold);}
        break;
      case 'trafalgar':case 'piccadilly':
        e(x,y+5,10,3,slate);e(x,y+4,9,3,sky);e(x,y+3,5,1,white);
        b(-2,-7,5,12,stone,paper);b(-4,3,9,4,stone,light);
        b(-3,-8,7,4,stone);e(x,y-11,2,2,ink);r(x-1,y-10,3,3,ink);
        if(id==='piccadilly'){line(x,y-9,x+5,y-12,green,2);line(x,y-9,x-4,y-12,green,2);}
        break;
      case 'eat':case 'covent':case 'pub':case 'arms':case 'ankles':
        b(-8,-5,17,12,stone,paper);b(-6,0,6,6,'#358294',sky);b(1,0,5,7,brick);
        b(-10,-8,21,7,paper);for(let n=-9;n<9;n+=5)r(x+n,y-7,3,6,id==='covent'?green:red);
        if(id!=='eat'&&id!=='covent'){b(-6,-12,13,6,green);r(x-3,y-10,7,2,gold);}
        break;
      case 'paddington':case 'victoria':
        e(x,y-2,10,8,ink);e(x,y-2,9,7,'#71abba');e(x,y-1,7,6,ink);
        b(-7,-5,15,12,red,white);b(-5,-3,11,6,sky);r(x,y-3,1,6,ink);
        for(let n of [-5,4])r(x+n,y+4,2,2,white);
        break;
      default:{
        const h=id==='moorgate'||id==='islington'?15:11;
        b(-7,7-h,15,h,brick,stone);b(-8,5-h,17,4,slate);
        r(x+2,y+2-h,3,4,ink);b(-2,1,5,6,green);
        for(let n=-5;n<=5;n+=4)r(x+n,y-2,2,3,light);
        if(h>12)for(let n=-5;n<=5;n+=4)r(x+n,y-6,2,3,white);
        if(id==='host'){b(-4,-10,9,10,ink);a.text(x,y-8,'H');}
      }
    }
  }
  function paint(canvas,view){
    const a=FarmPlacesArt.kit(canvas),{r,e,line,box,text,f}=a;
    const {w,h}=FarmLondon.bounds,{tube,zoom,ox,oy,dest,here}=view;
    const sx=(W-32)/w*zoom,sy=(H-34)/h*zoom;
    const X=u=>Math.round(16+u*sx-ox),Y=v=>Math.round(18+v*sy-oy);
    const river=x=>Y(FarmLondon.river(clamp((x-16+ox)/sx,0,w)));
    r(0,0,W,H,'#f7deab');
    // Residential blocks, cobbled lanes, squares and gardens.
    for(let i=-1;i<23*zoom;i++)for(let j=-1;j<17*zoom;j++){
      const c=noise(i,j),x=i*12-ox+(j%2)*4,y=j*11-oy;
      if(x>W||y>H||x<-12||y<-11)continue;
      const park=c%10===0;
      r(x,y,11,10,park?'#aecb78':'#e1ba94');
      for(let k=0;k<3;k++){
        const x1=x+1+k*3,n=noise(i+k*39,j+34);
        if(park){e(x1,y+2+n%6,2,2,'#8cb16c');continue;}
        const y1=y+1+n%3;
        r(x1,y1,3,4+n%4,['#f4cd9e','#f6d7a7','#eec698'][(c+k)%3]);
        r(x1,y1,2,1,n%3?'#ffe1ad':'#dcae90');
      }
    }
    // Ring roads and the broad green space north of Paddington.
    for(const [u,v,dx,dy] of [[0,355,1320,99],[1320,99,2540,390],[455,0,1260,675],[0,1312,1820,0],[1620,190,2325,0]]){
      line(X(u),Y(v),X(dx),Y(dy),'#d9a881',4);
      line(X(u)+1,Y(v)+1,X(dx)+1,Y(dy)+1,paper,2);
    }
    for(const id of ['hyde','palace','islington','regents']){
      const n=id==='regents'?{x:565,y:156}:FarmLondon.nodes.find(n=>n.id===id);if(!n)continue;
      const x=X(n.x),y=Y(n.y),rad=(id==='hyde'?21:id==='regents'?16:11)*zoom;
      e(x,y,rad,rad*.71,'#7ab874');e(x,y-1,rad-1,rad*.68,'#b3cf71');
      for(let k=0;k<36;k++){
        const t=k*.1745,u=x+rad*.9*Math.sin(t),v=y+rad*.57*Math.cos(t);
        e(u,v,1,2,green);r(u-1,v-2,2,2,'#78ae51');
      }
    }
    let pts=view.nodes.map(n=>({n,u:X(n.x),v:Y(n.y),x:X(n.x),y:Y(n.y)}));
    for(const p of pts){
      const near=pts.filter(q=>q!==p).sort((b,c)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(p.x-c.x,p.y-c.y));
      for(const q of near.slice(0,2)){
        line(p.x-1,p.y-1,q.x-1,q.y-1,'#cfa070',4);
        line(p.x,p.y,q.x,q.y,paper,2);
      }
    }
    const span=5*zoom;
    for(let x=0;x<W;x++){
      const y=river(x);
      r(x,y-span-2,1,span*2+5,'#8f8773');r(x,y-span-1,1,span*2+3,white);
      r(x,y-span,1,span*2+1,'#429dad');r(x,y-span+1,1,span*2-2,'#68c9d4');
      if(noise(x+ox,58)%12<2)r(x-4,y+noise(x,4)%(span*2-2)-span,4,1,'#b1efde');
    }
    for(const u of [963,1190,1510,1996,2392]){
      const x=X(u),y=river(x);
      if(y>=-span&&y<=H+span){
        box(x-2,y-span-3,5,span*2+7,light,'#ad886e');r(x,y-span-3,1,span*2+7,white);
      }
    }
    // Nudge the pictures in crowded parts of the City, keeping the dot at
    // the original coordinate and drawing a leader when the shift is large.
    const gap=tube?21:20;
    for(let n=0;n<25;n++)for(let i=0;i<pts.length;i++){
      const p=pts[i];
      for(const q of pts.slice(i+1)){
        const dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);
        if(d>=gap)continue;
        const nx=(gap-d)*.49*(d?dx/d:1),ny=(gap-d)*.49*(d?dy/d:0);
        p.x+=nx;p.y+=ny;q.x-=nx;q.y-=ny;
      }
      if(zoom===1){p.x=clamp(p.x,13,W-14);p.y=clamp(p.y,15,H-10);}
    }
    for(const p of pts){
      p.x=Math.round(p.x);p.y=Math.round(p.y);
      if(Math.hypot(p.u-p.x,p.v-p.y)>7){line(p.x,p.y,p.u,p.v,'#975841');e(p.u,p.v,2,2,ink);}
    }
    const source=pts.find(p=>p.n===here),target=pts.find(p=>p.n===dest);
    if(tube&&source&&target){
      const {x,y}=source,dx=target.x-x,dy=target.y-y;
      line(x-1,y-1,target.x-1,target.y-1,white,4);
      line(x,y,target.x,target.y,red,2);
      for(let i=0;i<Math.hypot(dx,dy);i+=8){
        const t=i/Math.hypot(dx,dy);
        r(x+t*dx,y+t*dy,2,2,ink);
      }
    }
    pts.sort((p,q)=>Number(p===source)+2*Number(p===target)-Number(q===source)-2*Number(q===target));
    for(const point of pts){
      const {x,y,n}=point;
      if(point===source||point===target){
        e(x,y,12,12,ink);e(x,y,11,11,point===target?gold:'#41ecbe');e(x,y,9,9,paper);
      }
      if(tube)roundel(a,x,y);else landmark(a,n.id,x,y);
    }
    // Tiny paper captions are also full tap targets. The chooser always
    // carries the unabbreviated name, including low-density devices.
    const boxes=[];
    function label(p,str,col){
      if(!p||p.x<0||p.y<0||p.x>W||p.y>H)return;
      str=str.toUpperCase().replace(/[’.']/g,'').replace(/[^A-Z 0-9-]/g,' ').trim().slice(0,20);
      const w=str.length*4+(str.match(/[MWN]/g)||[]).length*2+7;
      const x=clamp(p.x-Math.floor(w/2),1,W-w-1);
      for(const y of [p.y+10,p.y-24]){
        if(y<0||y>H-10||boxes.some(b=>x<b.x+b.w&&x+w>b.x&&Math.abs(y-b.y)<=10)||
          pts.some(q=>q!==p&&q.x>x-8&&q.x<x+w+8&&q.y>y-8&&q.y<y+18)||
          x+w>W-24&&y<25)continue;
        boxes.push({p,x,y,w});box(x,y,w,10,col,ink);text(x+w/2,y+2,str,white);break;
      }
    }
    label(source,'YOU','#146858');
    if(tube)for(const p of pts.slice().reverse())if(p!==source)label(p,p.n.station,p===target?'#aa3143':ink);
    if(!tube){
      if(target!==source)label(target,dest.name,'#a6363e');
      for(const p of pts)if(p!==source&&p!==target&&(['paddington','hyde','islington','eye','bridge','bloom','moorgate'].includes(p.n.id)||zoom>1))
        label(p,p.n.id==='moorgate'?'Moorgate':p.n.name,'#4f5059');
    }
    const x=W-13,y=14;
    e(x,y,11,11,ink);e(x,y,10,10,white);text(x,y-9,'N',ink);
    f([[x,y-3],[x-6,y+5],[x,y+3],[x+6,y+5]],red);r(x,y,1,7,ink);
    view.pts=pts;view.boxes=boxes;
  }
  function open(origin=null){
    const tube=!!origin,nodes=FarmLondon.nodes.filter(n=>!tube||n.station);
    const here=nodes.find(n=>n.id===(origin||FarmLondon.here()))||nodes[0];
    const choices=nodes.filter(n=>!tube||n!==here);
    if(!choices.length)return;
    const ui=display(tube?'London Underground':'London · Street map',
      '<canvas width="'+W+'" height="'+H+'" tabindex="0" aria-label="London map. North is up. Tap a landmark or use the arrow keys."></canvas>',
      '<div role="status"></div>'+picker(tube?'Destination station':'Destination')+
      '<div class="ldn-buttons">'+button('zoom','Zoom +')+button(tube?'ride':'guide',tube?'Ride free':'Walk here','ldn-main')+'</div>'+
      '<div class="ldn-tip">'+(tube?'Mind the gap!':'Tap a landmark · North is up')+'</div>');
    const view={zoom:1,tube,nodes,here,dest:choices[0],ox:0,oy:0};
    const redraw=()=>paint(ui.canvas,view);
    function pan(x,y){
      view.ox=Math.round(clamp(x,0,(W-32)*(view.zoom-1)));
      view.oy=Math.round(clamp(y,0,(H-34)*(view.zoom-1)));
      redraw();
    }
    const center=()=>pan((W-32)*(view.dest.x/FarmLondon.bounds.w*view.zoom-.5),(H-34)*(view.dest.y/FarmLondon.bounds.h*view.zoom-.5));
    function pick(id){
      const dest=choices.find(n=>n.id===id);
      if(!dest)return;
      view.dest=dest;ui.select.value=dest.id;
      ui.status.textContent=tube?'From '+here.station:'Near '+here.name;
      center();
    }
    const step=controls(ui,choices.map(n=>[n.id,tube?n.station:n.name]),pick);
    pick((tube?choices[0]:here).id);
    ui.get('zoom').onclick=()=>{
      view.zoom=view.zoom===1?2:1;
      ui.get('zoom').textContent=view.zoom===1?'Zoom +':'Fit map';
      ui.root.querySelector('.ldn-tip').textContent=view.zoom>1?'Drag to pan · Tap to select':tube?'Mind the gap!':'Tap a landmark · North is up';
      center();
    };
    if(!tube)ui.get('guide').onclick=()=>FarmLondon.guide(view.dest.id);
    else ui.get('ride').onclick=()=>{
      const id=view.dest.id;
      closeModal();
      if(FarmLondon.travel(id)!==false)shop(id);
    };
    const c=ui.canvas;
    c.onkeydown=ev=>{
      if(!ev.key.startsWith('Arrow'))return;
      ev.preventDefault();ev.stopPropagation();
      step(ev.key==='ArrowUp'||ev.key==='ArrowLeft'?-1:1);
    };
    const point=ev=>{
      const b=c.getBoundingClientRect();
      return {x:(ev.clientX-b.left)*W/b.width,y:(ev.clientY-b.top)*H/b.height};
    };
    let press;
    c.onpointerdown=ev=>{
      if(!ev.isPrimary)return;
      press={...point(ev),id:ev.pointerId,ox:view.ox,oy:view.oy};
      c.setPointerCapture(ev.pointerId);
    };
    c.onpointermove=ev=>{
      if(press?.id!==ev.pointerId||view.zoom===1)return;
      const {x,y}=point(ev),dx=x-press.x,dy=y-press.y;
      if(Math.hypot(dx,dy)>4)press.drag=true;
      if(press.drag)pan(press.ox-dx,press.oy-dy);
    };
    c.onpointercancel=()=>{press=null;};
    c.onpointerup=ev=>{
      if(press?.id!==ev.pointerId)return;
      const drag=press.drag;press=null;if(drag)return;
      const {x,y}=point(ev);
      const label=view.boxes.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+10);
      if(label)return pick(label.p.n.id);
      const dist=p=>Math.hypot(x-p.x,y-p.y);
      const nearest=view.pts.slice().sort((a,b)=>dist(a)-dist(b))[0];
      if(nearest&&dist(nearest)<16)pick(nearest.n.id);
    };
  }
  return {open,shop,outfit,shirt};
})();
