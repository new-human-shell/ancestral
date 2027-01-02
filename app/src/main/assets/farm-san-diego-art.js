/* Paint the scenery once. The gondolas, guests and games use the same
   pixel grid as the rest of the farm, even on a high-density screen. */
'use strict';
window.FarmSanDiegoArt=(()=>{
  const ink='#412c40',sea='#235471',jade='#246253',pine='#184746',lime='#add657',
    gold='#ffcd57',pink='#ed5975',red='#ce4146',white='#fff8d9',aqua='#75e6dd',rust='#ac5030';
  const palette=[pink,gold,aqua,'#bb80c9','#ff8846'];
  const kit=(w,h)=>FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width:w,height:h}));
  function palm({e,f,line,r},x,y,h){
    const v=y-h;
    e(x,y,10,3,'#4a372e52');
    line(x-2,y-2,x+4,v,ink,5);line(x-1,y-2,x+5,v,'#a45b37',3);
    for(let i=5;i<h;i+=5)r(x+i*6/h-1,y-i,3,2,'#ed9761');
    for(const s of [-1,1])for(const [dx,dy,b,c] of [[23,5,9,pine],[19,-9,5,jade],[12,13,8,'#388b4a'],[8,-15,3,'#62b546']]){
      const u=x+5;
      f([[u,v],[u+s*dx*.48,v+dy*.4-b],[u+s*dx*.87,v+dy*.7-b/2],[u+s*dx,v+dy],[u+s*dx*.7,v+dy*.6-1],
        [u+s*dx*.64,v+dy*.6+2],[u+s*dx*.48,v+dy*.4-2],[u+s*dx*.35,v+dy*.44],[u,v+3]],c);
      line(u,v-1,u+s*dx*.48,v+dy*.4-b+1,lime);
    }
    e(x+3,v+2,3,3,ink);e(x+8,v+3,3,3,rust);e(x+5,v,2,2,gold);
  }
  function flags({f,line},x,y,w){
    for(let i=0;i<w;i+=10){
      const t=k=>y+Math.round(Math.sin(k*Math.PI/w)*8),v=t(i);
      line(x+i,v,x+i+10,t(i+10),ink);
      f([[x+i+1,v+1],[x+i+9,t(i+9)+1],[x+i+5,t(i+5)+9]],palette[i/10%5]);
    }
  }
  function paw({e},x,y,c){
    e(x,y,4,3,c);for(const i of [-1,0,1])e(x+4*i,y-6+Math.abs(i)*2,1.5,2,c);
  }
  function star(r,x,y,c){
    r(x-1,y-4,3,9,c);r(x-4,y-1,9,3,c);r(x-2,y-2,5,5,c);r(x-1,y-1,2,2,white);
  }
  function tram({box,r,e,text},x,y,name,color){
    for(const s of [-23,23]){e(x+s,y-4,7,7,ink);e(x+s,y-4,3,3,'#b9af9a');}
    box(x-38,y-36,77,31,color,ink,white);
    box(x-35,y-39,71,5,white);r(x-37,y-14,75,3,gold);
    for(let i=-34;i<31;i+=14){
      box(x+i,y-32,12,15,sea,ink,aqua);r(x+i+2,y-29,3,10,'#77c5d6');
    }
    for(const s of [-1,1])r(x+s*35-1,y-11,3,4,white);
    box(x-32,y-52,65,14,ink,ink,gold);text(x,y-47,name);
    box(x-7,y-33,15,27,ink);r(x-5,y-31,10,22,sea);r(x-1,y-31,2,24,ink);
  }
  function pier(a,t){
    const {w,h,r,e,f,line,box,text,flowers}=a;
    a.horizon(72,t.night);
    // Towers on the bay and the climb of the Coronado bridge.
    for(let i=0;i<15;i++){
      const x=i*15,y=66-FarmArt.noise(i,55)%33;
      r(x,y,14,74-y,t.night?'#303959':'#638c9e');r(x,y,4,74-y,'#ffc891');
      r(x+2,y-2,11,3,sea);
      for(let j=y+4;j<69;j+=5)for(let v=x+6;v<x+13;v+=4)r(v,j,2,3,t.night?gold:'#b8e2d9');
    }
    for(let i=0;i<2;i++){
      const x=99+i*17;r(x,20+i*6,15,52,'#346488');r(x,20+i*6,3,52,white);
      for(let j=21+i*6;j<71;j+=4)r(x+3,j,10,1,aqua);
      f([[x,20+i*6],[x+15,11+i*6],[x+15,20+i*6]],sea);
    }
    r(0,72,w,60,t.night?'#295072':'#429fbb');
    for(let i=0;i<190;i++)r(FarmArt.noise(i,92)%w,73+FarmArt.noise(i,27)%52,i%8+2,1,[sea,aqua,white,'#6bd6ce'][i%4]+'85');
    for(let x=200;x<w;x++){
      const y=67-20*Math.sin((x-200)/64);
      if(x%23<4)r(x,y,1,77-y,sea);
      r(x,y,1,5,sea);r(x,y,1,1,white);
    }
    for(const [x,y] of [[11,96],[133,93],[254,83],[360,94]]){
      r(x,y-25,1,25,ink);f([[x-1,y-23],[x-1,y-4],[x-14,y-4]],white);
      f([[x+2,y-17],[x+2,y-4],[x+10,y-4]],pink);f([[x-14,y-2],[x+14,y-2],[x+8,y+3],[x-10,y+3]],ink);
      r(x-8,y+4,18,1,aqua);
    }
    a.plank(0,125,w,h-125,['#ad6748','#e5a666','#f4c37b']);
    box(0,117,w,6,rust,ink,gold);
    for(let x=3;x<w;x+=18)box(x,112,6,17,'#8f4b33',ink,white);
    for(const x of [18,132,256,376])palm(a,x,142,54+x%19);
    tram(a,72,142,'ESCONDIDO',red);tram(a,324,142,'SAFARI PARK','#d77725');
    for(const s of [-1,1]){
      const x=198+s*35;
      box(x-6,95,13,49,jade,ink,lime);box(x-9,135,19,10,pine,ink,gold);
      for(let i=0;i<6;i++)e(x-6+i*2,89+i%3*3,7,8,i%2?'#679b43':jade);
      flowers(x-9,135,6);
    }
    box(155,92,87,27,pine,ink,lime);box(170,81,57,15,jade,ink,gold);
    text(198,86,'SAN DIEGO');text(198,100,'ZOO',gold,2);
    paw(a,168,108,white);paw(a,228,108,white);
    flags(a,167,118,60);
    for(let i=0;i<4;i++)paw(a,198+(i%2?4:-4),156+i*13,i%2?'#a25a3c':'#95503a');
    // Little stamp exchange on the boardwalk.
    box(245,167,39,28,jade,ink,gold);box(247,169,35,13,sea);text(264,173,'STAMPS');
    for(let x=242;x<287;x+=5)r(x,159,5,10,x%2?white:pink);
    box(241,156,47,4,red);star(r,264,188,gold);
    for(const x of [14,115,305,369]){box(x-12,230,25,11,rust,ink,gold);flowers(x-12,226,7);}
  }
  function acacia({line,e},x,y){
    for(const s of [-1,1]){
      line(x-2,y-30,x-2,y,ink,4);line(x,y-14,x+17*s,y-30,ink,3);
      e(x+15*s,y-29,15,6,'#59612e');e(x+15*s,y-32,16,4,'#a5a936');
    }
    e(x,y-36,21,7,'#707936');e(x-4,y-39,17,5,'#b3bb42');
  }
  function garden(a,t,safari,party){
    const {w,h,r,e,f,box,line}=a;
    a.horizon(65,t.night);
    if(safari){
      f([[0,46],[48,33],[90,46],[156,24],[205,43],[252,35],[w,49],[w,70],[0,70]],'#bd744c');
      f([[0,49],[73,41],[166,55],[211,40],[w,53],[w,80],[0,80]],'#df9d56');
      r(0,61,w,21,'#e9c25a');e(146,66,93,6,'#59b6ba');e(146,64,70,2,aqua);
      for(const x of [14,94,197,280])acacia(a,x,75);
      e(146,21,16,15,pink);e(146,21,10,15,gold);e(146,21,4,15,red);
      for(const s of [-1,1])line(146+s*10,32,146+s*5,40,ink);
      box(140,39,13,8,rust,ink,gold);
    }else{
      if(!party){
        // California Tower behind the tree line in Balboa Park.
        box(91,23,16,47,'#ffcf91');box(89,20,20,5,rust,ink,gold);
        box(93,12,12,9,gold);f([[92,12],[99,3],[106,12]],jade);
        for(const i of [94,100])r(i,28,4,10,ink);
        line(0,12,w,35,ink);
      }
      for(let x=0;x<w+20;x+=13){
        e(x,63,15,16,jade);e(x-1,55+x%6,11,7,'#5fa446');e(x-5,52+x%6,6,3,lime);
      }
      if(party){
        flags(a,0,9,w);
        for(let i=0;i<3;i++){
          const x=54+92*i;
          for(let j=-4;j<=4;j++){
            const left=x+8*j-4,c=j%2?white:[pink,'#4897c7','#cb77b3'][i];
            f([[left,52],[x,25],[left+8,52]],c);e(left+4,52,4,4,c);
          }
          line(x,26,x,16,ink);f([[x,16],[x+12,19],[x,22]],gold);
        }
      }
      for(const x of [4,94,191,280])palm(a,x,77,party?33:39);
    }
    const path=party?'#f2ba98':safari?'#edc378':'#f5d38b';
    r(0,76,w,h-76,path);
    for(let i=0;i<520;i++)r(FarmArt.noise(i,3)%w,77+FarmArt.noise(7,i)%(h-77),i%3+1,1,i%2?'#ffffff55':'#ae514826');
    for(const s of [0,w-5]){
      r(s,70,5,h,pine);
      for(let y=70;y<h;y+=14){e(s+2,y,8,9,jade);e(s+2,y,6,6,'#75aa43');a.flowers(s-3,y,3);}
    }
    for(let x=0;x<=w;x+=12){e(x,272,9,8,jade);a.flowers(x,266,3);}
  }
  function island(a,o,safari,party){
    const {e,r,flowers,sign}=a,x=o.x,y=o.y-20;
    e(x,y+1,41,16,'#a9573947');
    e(x,y-2,41,16,party?'#a96069':safari?'#985531':'#4a743d');
    e(x,y-5,40,16,party?'#ffdda7':safari?'#f2ae47':'#a9d455');
    for(const side of [-1,1]){
      const u=x+side*30;
      if(!party){
        e(u,y-12,8,8,jade);e(u-1,y-16,7,5,safari?'#889240':'#599d42');
        flowers(u-4,y-9,3);
      }else for(let i=0;i<4;i++)r(u+i%2*5,y-11+i*3,3,2,palette[i]);
    }
    if(o.id==='elephant'||o.id==='rhino'||o.id==='piglet'){
      e(x,y-2,29,6,o.id==='elephant'?'#5ac5c2':'#ae623d');r(x-21,y-3,6,1,white);
    }
    if(safari){
      const [genus,species]=o.label.toUpperCase().split(' ');
      a.box(x-35,y+5,70,20,'#66392d',ink,gold);
      a.text(x,y+9,genus,white);
      a.text(x,y+16,species,'#ffda86');
      for(const dx of [-31,30])r(x+dx,y+14,2,2,gold);
    }else sign(x,y+5,o.label.split(' ·')[0].toUpperCase(),party?'#713657':pine);
  }
  function map(id,t,w,h,targets,stamps){
    const a=kit(w,h),city=id==='san-diego-city',safari=id==='safari-park',party=id==='san-diego-friends';
    if(city)pier(a,t);else garden(a,t,safari,party);
    const guests=[];
    for(const o of targets){
      if(o.kind==='look'&&o.id!=='book'){
        guests.push(o);island(a,o,safari,party);
      }else if(o.dir==='down'){
        a.sign(o.x,o.y-9,o.sign,o.sign==='FRIENDS'?'#9d3155':sea);
        a.f([[o.x-5,o.y+6],[o.x+5,o.y+6],[o.x,o.y+11]],ink);
      }
    }
    if(t.night)a.r(0,0,w,h,'#1f235545');
    return (d,p,clock,now,sprites)=>{
      d.drawImage(a.d.canvas,0,0);
      if(city){
        for(let i=0;i<16;i++)p.rect((i*59+Math.floor(clock*6))%w,76+i%4*3,3+i%6,1,'#fffddb96');
        return;
      }
      if(!party&&!safari){
        for(let i=0;i<3;i++){
          const x=Math.round((clock*9+104*i)%312)-10,y=11+Math.round(x*23/w);
          p.rect(x,y,1,5,ink);p.rect(x-7,y+4,15,11,ink);p.rect(x-6,y+5,13,9,palette[i]);
          p.rect(x-5,y+6,11,4,sea);p.rect(x,y+6,1,4,white);
        }
      }
      const seen=stamps();
      for(const o of guests)sprites.push({y:o.y-14,draw:()=>{
        const x=o.x,y=o.y-16,twins=['bunny','puppy','elephant','kitty'].includes(o.id);
        if(twins){
          d.save();d.translate(x+16,y);d.scale(.72,.72);
          FarmZooAnimals.draw(d,o.id,0,0,clock*1000,false,1);d.restore();
        }
        FarmZooAnimals.draw(d,o.id,x-(twins?10:0),y,clock*1000);
        if(seen.includes(o.id))star(p.rect,x+28,y-20+Math.round(Math.sin(clock*3)),gold);
      }});
    };
  }
  function portrait(key,place){
    const a=kit(158,79),safari=place==='safari-park',party=place==='san-diego-friends';
    const pair=['bunny','elephant','puppy','kitty'].includes(key),mud=['peppa','piglet','rhino'].includes(key);
    a.horizon(51);a.r(0,51,158,28,safari?'#dfb95e':'#a2ce61');
    if(party)flags(a,0,0,160);
    for(const x of [7,147]){
      if(safari)acacia(a,x,54);else palm(a,x,55,29);
      a.flowers(x-9,59,6);
    }
    a.e(79,64,66,12,safari?'#f8d683':'#e8da83');
    if(mud||key==='elephant'){
      a.e(79,65,51,8,mud?'#a46746':'#3897b9');a.e(79,64,48,6,mud?'#c78152':'#63d5dd');
    }
    return (d,p,n,beat,age)=>{
      const {ellipse:e,rect:r,poly:f}=p,go=age<14,k=Math.min(age/14,1),arc=Math.sin(k*Math.PI);
      const rise=go?Math.round(arc*(mud||key==='bunny'||key==='giraffe'?5:2)):0;
      d.drawImage(a.d.canvas,0,0);
      if(key==='nick'||key==='judy'){
        if(beat){
          const y=beat===1?89:beat===2?79:63;
          d.save();d.beginPath();d.rect(90,4,50,51);d.clip();
          FarmZooAnimals.draw(d,key==='nick'?'judy':'nick',118,y,n*75,beat===3&&go);d.restore();
        }
        for(let i=0;i<4;i++)e(99+i*12,60,9,9-(i%2)*3,i%2?jade:'#75a344');
      }
      const x=pair?56:['nick','judy'].includes(key)?55:79;
      FarmZooAnimals.draw(d,key,x,65-rise,n*75,go);
      if(pair)FarmZooAnimals.draw(d,key,104,66-Math.round(arc*3),n*75,go,1);
      if(key==='puppy'||key==='kitty'){
        const u=Math.round(beat?(beat%2?k:1-k)*110+24:24),v=key==='kitty'?68:65-Math.round(arc*46);
        e(u,v,7,7,ink);e(u,v,6,6,pink);r(u-3,v-4,4,2,white);
        if(key==='kitty')for(let i=0;i<3;i++)r(u+2*i-2,v-3+i,1,6,'#a6235f');
      }
      if(key==='bluey'){
        const u=110+Math.round(Math.cos(n*.16)*9),v=29-Math.round(arc*17)+Math.round(Math.sin(n*.24)*3);
        e(u,v,9,11,'#b22642');e(u,v-1,8,10,'#ff5358');r(u-4,v-7,3,3,white);r(u-1,v+10,3,2,pink);
      }
      if(key==='bingo'){
        const u=Math.round((beat===1?96:beat===2?82:115)+6*Math.sin(n*.23)),v=Math.round((beat===1?45:beat===2?36:23)+3*Math.cos(n*.4));
        for(const s of [-1,1])e(u+s*3,v,2+Math.round(Math.sin(n*.9)),4,s<0?pink:'#bf63dd');
        r(u,v-3,1,7,ink);
      }
      if(key==='fox'||key==='judy'||key==='piglet'){
        for(let i=0;i<beat;i++)paw({e},69+i*15,72-i%2*3,'#743d37');
      }
      if(key==='giraffe'){
        for(let i=0;i<3;i++){
          const u=99+10*i,v=14+i*4+(go&&i===beat-1?Math.round(arc*12):0);
          f([[u-5,v],[u+5,v-6],[u+3,v],[u-2,v+2]],jade);r(u-6,v,5,1,lime);
        }
      }
      if(key==='panda'){
        const side=beat===1?-1:1;
        for(let i=0;i<9;i++)e(x+side*(13+i*3),61-i*2+Math.round(Math.sin(n*.4+i/3)*3),5,6,i%2?'#a7402b':'#ff9b42');
      }
      if(go&&key==='george')for(const s of [-1,1])for(let i=-1;i<=1;i++){
        const u=x+s*(23+Math.round(k*12)),y=38+i*9;
        f([[u,y],[u+s*8,y+i*4-2],[u+s*8,y+i*4+2]],pink);
      }
      if(go&&(key==='elephant'||mud))for(const s of [-1,1])for(let i=0;i<9;i++){
        const u=x+s*((mud?16:5)+(13+i*2)*k)+(key==='elephant'&&s>0?48:0);
        const y=(mud?65:46+17*k)-arc*(13+beat*4+(i%4)*4);
        e(u,y,2,3,mud?'#a35938':'#289eda');r(u-1,y-1,2,2,mud?'#e69e62':white);
      }
      if(beat===3&&age<28)for(let i=0;i<30;i++)r((i*53+age)%158,(age*3+i*19)%79,2,3,palette[i%5]);
      for(let i=0;i<3;i++){
        const u=68+i*11;e(u,8,5,5,ink);
        if(i<beat)star(r,u,8,gold);else e(u,8,3,3,white);
      }
    };
  }
  return {map,portrait};
})();
