/* Cardboard bridges, two brass wheels and a train drawn to the scale
   of a child's coat hook. The film and the table share a set of carriages. */
'use strict';
window.FarmPaperTrainArt=(()=>{
  const ink='#30203b',navy='#313351',sky='#93c4cd',blue='#4274a4',sea='#317882',
    deep='#215168',jade='#388074',mint='#7fbf8b',leaf='#a4c56b',pine='#27594f',
    red='#b93b4c',plum='#6a3659',pink='#f57869',violet='#845d96',lilac='#d69aaa',
    yellow='#ffcf62',gold='#eca940',oak='#7b3d39',wood='#ae5d40',honey='#d88953',
    cream='#fff0c7',paper='#f5dca9',white='#fffae4',tan='#e6c18e';
  const colors=[red,blue,jade,violet];
  const round=Math.round,wave=(t,d=1)=>round(Math.sin(t)*d),noise=(i,j)=>FarmArt.noise(i,j);
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const step=24,bx=19,by=19,W=218,H=170;
  const xy=n=>[bx+(n%8+.5)*step,by+(Math.floor(n/8)+.5)*step];
  function hit(x,y){
    const i=Math.floor((x-bx)/step),j=Math.floor((y-by)/step);
    return i>=0&&j>=0&&i<8&&j<6?i+j*8:-1;
  }
  function cloth(a,x,y,n,f){
    if(f&&typeof f.design==='string'&&f.design.length>=64&&Array.isArray(f.colors)){
      for(let j=0;j<8;j++)for(let i=0;i<8;i++){
        const c=f.colors[Number(f.design[8*j+i])];
        if(typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c))a.r(x+i+wave(n-j*.3),y+j,1,1,c);
      }
    }else{
      a.f([[x,y],[x+9+wave(n),y+2],[x,y+7]],yellow);a.r(x+2,y+2,3,2,red);
    }
  }
  function stop(a,x,y,c,pass=false){
    const {r,e,box,f}=a;
    e(x,y+6,10,4,'#5d31495e');
    box(x-8,y-6,17,14,c,ink,cream);
    f([[x-10,y-5],[x-4,y-11],[x+6,y-11],[x+11,y-5]],ink);
    f([[x-9,y-6],[x-4,y-10],[x+5,y-10],[x+10,y-6]],pass?gold:oak);
    for(const i of [-6,3])r(x+i,y-3,4,4,cream);
    r(x-2,y+1,5,6,ink);r(x-1,y+2,3,5,wood);
    r(x-9,y+7,19,2,ink);r(x-8,y+7,17,1,tan);
  }
  function passenger(a,x,y,scale=1){
    const {d,e,r,box}=a;
    d.save();d.translate(x,y);d.scale(scale,scale);
    r(-2,-12,5,12,oak);r(-1,-12,3,11,yellow);
    for(let i=-10;i<0;i+=4)r(-1,i,2,2,honey);
    for(const i of [-2,2]){r(i,-17,1,5,oak);e(i,-17,1,1,ink);}
    box(-4,-15,9,8,yellow,oak,cream);e(4,-10,4,3,honey);
    r(1,-13,2,2,ink);r(5,-11,1,1,ink);
    r(-5,-15,3,2,honey);d.restore();
  }
  function engine(a,x,y,angle,color,coach=false,animal=false){
    const {d,r,e,box}=a;
    d.save();d.translate(round(x),round(y));d.rotate(angle);
    for(const j of [-7,4])for(const k of [-6,3])r(j,k,4,4,ink);
    box(-10,-5,20,11,colors[color],ink,cream);
    if(coach){
      box(-7,-4,15,9,oak,ink,wood);r(-5,-2,11,5,tan);
      for(let i=-4;i<6;i+=4)r(i,-3,1,7,honey);
    }else{
      box(-10,-7,9,15,colors[color],ink,cream);
      r(-8,-4,3,8,yellow);r(-4,-4,2,8,oak);
      r(-2,-3,9,7,colors[color]);e(4,0,4,4,ink);e(4,0,3,3,navy);e(4,0,1,1,white);
      r(9,-2,2,5,gold);r(9,-1,2,2,white);
    }
    d.restore();
    if(animal)passenger(a,round(x),round(y+2));
  }
  function tree(a,x,y,i){
    const {e,r}=a;
    r(x-1,y-2,3,6,oak);e(x,y-4,6,5,pine);
    e(x-2,y-6,4,4,jade);e(x+1,y-7,4,3,i%2?mint:leaf);
    r(x-1,y-9,2,2,cream);
  }
  function drum(a,x,y,color){
    const {box,r,e,line}=a;
    box(x-7,y-6,15,13,color,ink,cream);e(x,y-6,7,4,ink);e(x,y-6,6,3,cream);
    for(let i=0;i<3;i++)line(x-6+i*4,y-4,x-2+i*4,y+5,yellow);
    r(x-7,y+5,15,1,ink);
  }
  function paperPage(a,theme){
    const {r,box,e,line}=a;
    const sheet=({hall:paper,sea:'#ffe7b2',rain:'#cae0d3',dusk:'#e7bec1',garden:'#dbe8b5'})[theme];
    r(0,0,W,H,oak);
    for(let i=0;i<17;i++)r(0,i*10,W,1,wood);
    box(2,2,W-5,H-5,sheet,ink,cream);
    for(let j=0;j<6;j++){
      r(bx,by+j*step,192,1,'#52304440');
      for(let i=0;i<8;i++){
        const x=bx+i*step,y=by+j*step,h=noise(i+97,j+21);
        r(x,y,1,24,'#52304440');
        if((i+j)%2)r(x+1,y+1,23,23,'#fffad422');
        for(let k=0;k<4;k++){
          const u=x+4+(h>>k)%17,v=y+4+(h>>(k+2))%16;
          r(u,v,k<2?2:1,1,'#80353624');
        }
        e(x,y,1,1,'#64304044');
      }
    }
    r(bx,by+144,193,1,oak);r(bx+192,by,1,145,oak);
    r(bx+96,3,2,H-7,'#4d1b3520');r(bx+98,3,2,H-7,'#fff7ce6d');
    for(let i=0;i<8;i++)a.text(bx+12+24*i,6,String.fromCharCode(65+i),ink,2);
    for(let j=0;j<6;j++)a.text(10,by+7+24*j,String(j+1),ink,2);
  }
  function ground(m){
    const base=Object.assign(document.createElement('canvas'),{width:W,height:H});
    const a=FarmPlacesArt.kit(base),{r,e,line,box}=a;
    paperPage(a,m.theme);
    for(const i of m.water){
      const [x,y]=xy(i);
      r(x-11,y-12,23,24,sea);r(x-9,y-12,18,24,blue);
      for(let j=0;j<4;j++)r(x-8+noise(i,j)%8,y-9+j*6,8,1,j%2?sky:cream);
    }
    for(const i of m.blocks){
      const [x,y]=xy(i);
      e(x,y+5,10,5,'#4a254657');
      box(x-7,y-9,14,16,wood,oak,honey);box(x-8,y-9,16,10,honey,oak,tan);
      r(x-2,y-7,5,6,wood);r(x-4,y-6,4,3,oak);
    }
    for(const n of m.stops){
      const [x,y]=xy(n);tree(a,x,y,0);tree(a,x-5,y+6,1);
    }
    if(m.tunnel!=null){
      const [x,y]=xy(m.tunnel);
      e(x,y,11,10,pine);e(x,y,8,8,jade);r(x-11,y-4,22,10,ink);r(x-11,y-1,22,3,honey);
      box(x-9,y-11,19,9,red,ink,pink);a.text(x,y-9,'LOW',cream);
    }
    if(m.bridge){
      const [x,y]=xy(FarmPaperTrack.square(m.bridge));
      box(x-12,y-9,24,18,wood,ink,tan);for(let i=-10;i<=10;i+=5)r(x+i,y-8,2,16,honey);
    }
    if(m.cross!=null){
      const [x,y]=xy(m.cross);
      r(x-10,y-10,20,20,honey);r(x-8,y-8,16,16,cream);
    }
    return base;
  }
  function sleepers(a,lines){
    const {r,line}=a,links=new Set();
    for(const path of lines)for(let i=1;i<path.length;i++){
      const pair=[path[i-1],path[i]].sort((a,b)=>a-b),id=pair.join(',');
      if(links.has(id))continue;
      links.add(id);
      const [x,y]=xy(pair[0]),[u,v]=xy(pair[1]),z=+(x===u);
      for(let j=0;j<4;j++){
        const a=x+(1-z)*(3+6*j)-z*5,b=y+z*(3+6*j)-(1-z)*5;
        r(a,b,z?11:3,z?3:11,oak);r(a,b,z?10:2,z?2:10,honey);
      }
    }
  }
  function piece(path,index){
    const pos=clamp(index,0,path.length-1),i=Math.round(pos),at=xy(path[i]);
    const b=i?xy(path[i-1]):null,c=i+1<path.length?xy(path[i+1]):null;
    const delta=pos-i;
    if(b&&c&&b[0]!==c[0]&&b[1]!==c[1]){
      const t=delta+.5;
      return at.map((v,k)=>v+.5*(1-t)*(1-t)*(b[k]-v)+.5*t*t*(c[k]-v));
    }
    const end=delta<0?b:c;
    return end?at.map((v,k)=>v+Math.abs(delta)*(end[k]-v)):at;
  }
  function look(path,z){
    const [x,y]=piece(path,z),p=piece(path,z-.035),q=piece(path,z+.035);
    return [x,y,Math.atan2(q[1]-p[1],q[0]-p[0])];
  }
  function rails(a,lines,lit){
    const {line}=a;
    for(const path of lines){
      let last=null;
      for(let j=0;j<=(path.length-1)*6;j++){
        const [x,y,angle]=look(path,j/6);
        const pair=[-1,1].map(i=>[round(x-Math.sin(angle)*3*i),round(y+Math.cos(angle)*3*i)]);
        if(last)for(let i=0;i<2;i++){
          line(...last[i],...pair[i],ink,2);
          line(...last[i],...pair[i],lit?white:'#ae8c74');
        }
        last=pair;
      }
    }
  }
  function switchAt(a,x,y,to,kind,angle=null){
    const [u,v]=xy(to),t=angle??Math.atan2(v-y,u-x);
    const {d,e,r,f}=a;
    e(x,y,11,11,ink);e(x,y,10,10,kind==='wheel'?red:jade);
    if(kind==='wheel')for(let j=0;j<8;j++)e(x+wave(j*Math.PI/4,8),y+wave(Math.PI/2+j*Math.PI/4,8),1,1,gold);
    d.save();d.translate(x,y);d.rotate(t);
    r(-6,-2,10,4,cream);f([[3,-5],[9,0],[3,5]],gold);d.restore();
  }
  function car(a,line,n,m,anim,cargo){
    const {path,delay,color}=line,pos=clamp(n-delay,0,path.length-1);
    if(pos>.2){
      const [x,y,t]=look(path,Math.max(0,pos-.84)),[u,v]=piece(path,pos);
      a.line(x,y,u,v,ink,2);
      const animal=m.animal&&color!==2&&(m.id!=='long'||pos>=path.indexOf(m.via[0])&&path.includes(m.via[0]));
      engine(a,x,y,t,color,true,animal);
      if(cargo&&!animal&&pos>1){
        const c=cargo.pick?red:jade;
        a.box(x-5,y-8,11,11,c,ink,cream);a.r(x-1,y-8,2,10,yellow);a.r(x-5,y-4,11,2,yellow);
      }
    }
    const [x,y,t]=look(path,pos);
    engine(a,x,y,t,color);
    if(anim&&pos>0&&pos<path.length-1)for(let j=0;j<3;j++){
      const lift=(pos*18+6*j)%18;
      a.e(x+wave(pos+j,3),y-6-lift,1+j*.66,1+j*.66,'#fff6d9ba');
    }
  }
  function board(a,m,q,state,n){
    const T=FarmPaperTrack,{d,r,e,box}=a;
    d.drawImage(state.base,0,0);
    const lines=m.mode?m.lines:[q.path],test=state.run,position=state.pos;
    sleepers(a,lines);rails(a,lines,!m.mode);
    if(m.mode)rails(a,test.tracks.map(v=>v.path),true);
    for(const [i,key] of m.switches.entries()){
      const [x,y]=xy(key.at),to=T.active(m,q,i);
      const moving=state.spin?.i===i&&state.spin.pct<1?state.spin:null;
      switchAt(a,x,y,to,key.type,moving?moving.from+(moving.to-moving.from)*moving.pct:null);
    }
    for(const train of m.trains){
      const [x,y]=xy(m.free?q.path.at(-1):train.to),[u,v]=xy(train.from);
      if(!m.free||q.path.length>1)stop(a,x,y,colors[m.free?q.color:train.color],true);
      if(position>1)stop(a,u,v,colors[m.free?q.color:train.color]);
    }
    for(let j=0;j<m.via.length;j++){
      const cell=m.via[j],[x,y]=xy(cell);
      if(q.path.includes(cell)){
        e(x-8,y-7,4,4,jade);r(x-9,y-7,3,1,cream);continue;
      }
      if(m.id==='long')passenger(a,x,y+6);
      else if(m.id==='drums')drum(a,x,y+1,colors[j]);
      else if(m.id==='bridge'&&j===2){
        r(x-4,y-7,2,14,oak);cloth(a,x-3,y-7,n,state.cloth);
      }else if(m.id==='yard'||m.id==='bridge'&&j===0)box(x-6,y-6,13,13,red,ink,pink);
      if(m.id!=='long'){
        e(x-7,y-7,5,5,ink);a.text(x-7,y-9,String(j+1),white);
      }
    }
    if(m.mode&&m.delay){
      const [x,y]=xy(m.trains[1].from);
      a.sign(x+19,y-5,String(q.wait),blue);
    }
    if(!m.mode&&!state.started&&!T.arrived(m,q.path)){
      const [x,y]=xy(q.path.at(-1)),pulse=wave(n*.34);
      for(const k of T.near(q.path.at(-1))){
        if(m.water.includes(k)||m.blocks.includes(k)||q.path.includes(k))continue;
        const [a,b]=xy(k);
        e(x+(a-x)*.48,y+(b-y)*.48,3+pulse,3+pulse,jade);
        e(x+(a-x)*.48,y+(b-y)*.48,1,1,cream);
      }
    }
    test.tracks.forEach((tr,i)=>car(a,tr,position,m,state.running,i?null:state.cargo));
    if(test.at!=null&&state.finished){
      const [x,y]=xy(test.at);box(x-5,y-12,11,12,red,ink,pink);r(x-1,y-10,3,4,white);r(x-1,y-5,3,2,white);
    }
    const cursor=state.hint??state.cursor;
    if(cursor!=null){
      const [x,y]=xy(cursor),c=state.hint!=null?red:pine;
      for(const i of [-1,1])for(const j of [-1,1]){
        const u=x+11*i,v=y+11*j;
        a.line(u,v,u-6*i,v,c,2);a.line(u,v,u,v-6*j,c,2);
      }
    }
  }

  const visitors={
    Pip:[7,'Male'],Daisy:[13,'Female'],Miko:[6,'Female'],Nell:[10,'Female'],Sal:[8,'Male'],Ivo:[4,'Male']
  };
  const cache=new Map();
  function friend(a,name,x,y,n,age,face='down',z=1){
    const adult=['Nell','Sal','Ivo'].includes(name);
    const yrs=adult?Math.min(70,30+age):age;
    const id=name+yrs;
    if(!cache.has(id)){
      const [number,sex]=visitors[name]||[0,'Female'];
      const look=name==='Luna'?AvatarMaker.namedPreset('luna','Female'):AvatarMaker.preset(number,sex,ageStage({age:yrs}));
      look.visualAge=yrs;
      cache.set(id,FarmSprites.create(look,number,yrs,false));
    }
    const frame=cache.get(id).frame(face,0);
    a.e(x,y,10*z,2,'#3c213852');
    a.d.drawImage(frame,round(x-z*12),round(y-z*31),24*z,32*z);
  }
  function stage(a,m,n,age,cast,fabric,bird=false){
    const {r,e,f,line,text,box,w,h}=a,skyLine=h-42,late=age>=15||m.theme==='dusk';
    const bands=late?[navy,plum,violet,pink,honey,yellow]:m.theme==='rain'?[deep,blue,sky,sky,mint,leaf]:[blue,sky,'#bce0d1',cream,yellow,honey];
    for(let i=0;i<6;i++)r(0,i*h/6,w,h/6+1,bands[i]);
    e(w-34,20,13,13,late?cream:yellow);
    if(late)for(let i=0;i<17;i++)r(noise(3,i)%w,noise(4,i)%36,1,1,white);
    else for(let i=0;i<6;i++){
      const x=noise(i,6)%w+wave(n*.05+i,3),y=17+i*4;
      e(x,y,19,4,'#fff3dcbc');e(x+5,y-5,9,5,'#fff3dcbc');
    }
    for(let i=0;i<7;i++)e(i*w/6,skyLine+5,30,11+noise(i,77)%15,late?deep:jade);
    r(0,skyLine,w,42,m.theme==='sea'?sea:late?pine:leaf);
    for(let i=0;i<33;i++)r(noise(8,i)%w,skyLine+noise(i,7)%22,4,1,late?jade:mint);
    if(m.theme==='rain')for(let i=0;i<22;i++){
      const y=(noise(i,7)+n*2)%skyLine;
      line(noise(i,9)%w,y,noise(i,9)%w-2,y+4,'#fff6cf9c');
    }
    if(m.theme==='hall'){
      box(6,skyLine-27,44,42,wood,ink,honey);
      for(let i=0;i<3;i++){box(8+14*i,skyLine-24,12,33,oak,ink);r(10+14*i,skyLine-12,8,17,colors[i]);}
      box(w-42,skyLine-26,32,34,honey,oak,yellow);box(w-39,skyLine-21,25,27,cream,ink);
      pawPrint(a,w-26,skyLine-9);
    }else{
      for(let i=0;i<3;i++)tree(a,14+i*16,skyLine+1,i);
      stop(a,w-24,skyLine+7,late?violet:blue,true);
      r(w-42,skyLine-28,2,33,ink);cloth(a,w-40,skyLine-28,n,fabric);
    }
    for(let x=0;x<w;x+=15){r(x,skyLine+21,14,10,wood);r(x,skyLine+22,14,1,tan);}
    if(bird||m.id==='long'){
      const x=59+wave(n*.11,13),y=19+wave(n*.16,3);
      line(78,skyLine+14,x,y,white);
      f([[x-8,y],[x,y-10],[x+10,y],[x,y+13]],blue);f([[x,y-10],[x+10,y],[x,y+13]],sky);
      line(x,y+13,x+5,y+23,red);
    }
    if(m.id==='drums'||m.id==='wheel')for(let j=0;j<3;j++)drum(a,49+j*20,skyLine+8,colors[j]);
    if(fabric){
      for(let i=0;i<12;i++){
        const x=4+round(i*(w-16)/11),y=5+wave(i*Math.PI/11,8);
        line(x-4,y,x+12,y,oak);cloth(a,x,y,((n-i)*.3),fabric);
      }
    }
    cast.forEach((who,i)=>{
      const x=round(w*.5+(i-(cast.length-1)*.5)*33);
      friend(a,who,x,skyLine+18+wave(n*.13+i,1),n,age,i%2?'left':'right',1.35);
    });
    r(0,h-13,w,13,oak);
    for(let i=0;i<w;i+=8)r(i,h-11,4,10,honey);
    for(const y of [h-10,h-4])r(0,y,w,2,cream);
    const x=Math.floor(n*1.8+82)%(w+85)-12;
    engine(a,x,h-7,0,m.color);engine(a,x-20,h-7,0,m.color,true,m.animal);
    engine(a,x-40,h-7,0,m.color,true);
  }
  function pawPrint(a,x,y){
    a.e(x,y,5,4,blue);for(const i of [-5,0,5])a.e(x+i,y-6,2,2,blue);
  }
  return {W,H,xy,hit,ground,board,engine,friend,passenger,stage,cloth,colors};
})();
