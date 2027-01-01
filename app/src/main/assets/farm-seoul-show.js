/* The ARIRANG-inspired fan show uses the house's original instrument friends.
   The concourse screen shares its renderer, but never starts audio. */
'use strict';
window.FarmSeoulShow=(()=>{
  // Reuse the distant tiers and their transparent light mask between frames.
  // Each new viewing angle gets a different horizon, stage and seating plan.
  const concertSeats=new WeakMap();
  function concertFrame(canvas,seconds,view,still){
    const t=still?0:seconds,close=view===1,upper=view===2;
    const {sin,cos,round,abs,PI}=Math,tau=PI*2;
    const mid=240,cy=close?192:upper?177:174,rx=close?188:upper?71:116,
      ry=close?34:upper?30:22,roof=close?93:upper?48:68;
    const night='#0c0824',white='#fffbed';
    // Violet ocean, scarlet, midnight blue, golden finale.
    const acts=[
      ['#af5eff','#ff72c8','#72dfff','#482371'],
      ['#ff425f','#ffb44d','#ffd7b0','#691d48'],
      ['#4e99ff','#43f3df','#ceb7ff','#113779'],
      ['#ff79b9','#ffce72','#fff1c8','#742254']
    ];
    const act=Math.floor(t/16)%acts.length;
    const [lamp,petal,ice,shadow]=acts[act];
    const layer=()=>Object.assign(document.createElement('canvas'),{width:480,height:300});
    let cache=concertSeats.get(canvas);
    if(!cache||cache.view!==view){
      cache={view,base:layer(),lights:layer(),wave:layer(),frame:layer()};
      concertSeats.set(canvas,cache);
    }
    const {base,lights,wave,frame}=cache;
    let c=frame.getContext('2d');
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(round(x),round(y),w,h);};
    function oval(x,y,w,h,col){
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill();
    }
    function line(x,y,u,v,col,w=1){
      c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
    }
    function shape(col,...a){
      c.fillStyle=col;c.beginPath();c.moveTo(a[0],a[1]);
      for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
      c.closePath();c.fill();
    }
    function fade(top,bottom,...cols){
      const g=c.createLinearGradient(0,top,0,bottom);
      cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));
      return g;
    }
    function glow(x,y,size,col){
      const g=c.createRadialGradient(x,y,0,x,y,size);
      g.addColorStop(0,col+'bf');g.addColorStop(.35,col+'48');g.addColorStop(1,col+'00');
      rect(x-size,y-size,size*2,size*2,g);
    }
    function star(x,y,size,col){
      glow(x,y,size*2,col);
      shape(white,x-size,y,x-1,y-1,x,y-size*1.5,x+1,y-1,x+size,y,x+1,y+1,x,y+size*1.5,x-1,y+1);
    }
    function type(word,x,y,s,col){
      // Five rows, three pixels wide apart from M and W.
      const letters={B:'e9f9e',T:'72222',S:'74717',A:'69f99',R:'e9ea9',I:'72227',
        N:'9db99',G:'78b97',Y:'55222',M:'9f999'};
      const width=word==='BTS'?12:word==='ARMY'?18:33;
      let pen=x-width*s/2;
      for(const ch of word){
        const n='TSIY'.includes(ch)?3:4;
        for(let j=0;j<5;j++)for(let k=0;k<n;k++)
          if(parseInt(letters[ch][j],16)&(1<<(n-1-k)))rect(pen+s*k,y+j*s,s,s,col);
        pen+=(n+1)*s;
      }
    }
    let seed=17;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const bow=x=>((x-mid)/240)**2;
    if(!cache.ready){
      c=base.getContext('2d');
      rect(0,0,480,300,fade(0,roof,night,'#301858','#c158a4'));
      for(let i=0;i<185;i++)rect(random()*480,random()*roof,1,1,i%7?'#9991dd':white);
      const mx=upper?406:408,my=roof*.31;
      glow(mx,my,26,'#ffbbdf');oval(mx,my,9,9,'#fff2d5');
      oval(mx-3,my-3,8,8,'#412369');
      for(let i=0;i<96;i++){
        const x=i*5,b=roof-6-16*bow(x)-random()*14;
        rect(x,b,6,32,'#2d194b');
        for(let j=2;j<16;j+=3)if(random()<.48)rect(x+2,b+j,2,1,'#ffac9c');
      }
      const top=roof-43;
      rect(76,top,1,39,white);rect(74,top+13,5,19,'#a769cf');
      rect(71,top+10,11,6,night);rect(70,top+11,13,2,'#ff80bc');
      rect(76,top,1,4,'#f86870');
      const mask=lights.getContext('2d');
      // Counter-raked upper and lower sections, separated by ribbon screens.
      const levels=upper?3:2,height=(cy-21-roof)/levels;
      for(let x=0;x<480;x++){
        const y=roof-20*bow(x);
        rect(x,y-4,1,310,night);
        rect(x,y-4,1,1,'#bf7cff');rect(x,y-2,1,1,'#552585');
        if(x%9<4)rect(x,y-3,1,1,'#e6dfff');
        for(let j=0;j<levels;j++){
          const z=y+height*(j+1)+j*6*bow(x);
          rect(x,z-6,1,4,'#291840');rect(x,z-6,1,1,'#7954b2');
          rect(x,z-4,1,1,x%27<22?'#f199e6':'#764485');
          if(x%45<8)rect(x,z-11,1,5,'#37255a');
          if(x%45<6)rect(x,z-10,1,4,night);
        }
      }
      function lightsAt(x,y,w){
        const strength=random();
        rect(x,y,w,1,strength<.42?'#7740b4':strength<.92?'#af77fa':'#eee2ff');
        mask.fillStyle=strength<.35?'#fff8':'#fff';
        mask.fillRect(round(x),round(y),w,1);
      }
      for(let j=0;j<levels;j++){
        for(let y=1;y<height-7;y+=2){
          for(let x=random();x<480;x+=1.6+random()*1.9){
            const z=roof+(j*6-20)*bow(x)+height*j+y;
            if((x+bow(x)*y)%45<3||x%45<8&&y>height-12)continue;
            lightsAt(x,z+random(),1);
          }
        }
      }
      for(let y=cy-19;y<300;y+=3+Math.max(0,(y-cy)/30)){
        const size=y<cy?1:y<cy+42?2:3;
        for(let x=random()*6;x<480;x+=size*2+random()*3){
          const z=y+random()*4;
          rect(x-size,z,size*2,4,'#211538');rect(x-size,z+2,size*2,4,night);
          lightsAt(x+size,z-random()*3,size);
        }
      }
      cache.ready=true;
      c=frame.getContext('2d');
    }
    c.drawImage(base,0,0);
    // One continuous moving gradient across the light mask, independent of crowd size.
    const w=wave.getContext('2d');
    w.globalCompositeOperation='copy';w.drawImage(lights,0,0);
    w.globalCompositeOperation='source-in';
    const g=w.createLinearGradient(-165,0,622,act%2?170:-90);
    for(let i=-8;i<=24;i++){
      const offset=(i+t*1.65%8)/24;
      if(offset>=0&&offset<=1)g.addColorStop(offset,[lamp,lamp,petal,white,ice,lamp,shadow,lamp][(i+8)%8]);
    }
    w.fillStyle=g;w.fillRect(0,0,480,300);c.drawImage(wave,0,0);
    for(let i=0;i<48;i++){
      const z=t*.57+i*3.143+i*i*.014,f=z%1;
      const x=24+((i*73+Math.floor(z)*93)%435);
      const y=roof-11+(i*31%Math.max(16,cy-roof+57));
      if(f<.32)star(x,y,sin(PI*f/.32)*3,ice);
    }
    function burst(x,y,time,col){
      const a=time%6;
      if(a>2)return;
      c.globalAlpha=Math.min(1,2-a);
      const r=(1-Math.exp(-2.2*a))*33;
      for(let i=0;i<26;i++){
        const u=cos(i*tau/26),v=sin(i*tau/26),d=r*(i%3?.86:1.1);
        line(x+u*d,y+v*d+7*a*a,x+u*d*.84,y+v*d*.84+6*a*a,i%2?col:white);
      }
      c.globalAlpha=1;
    }
    if(act===3||t%16>11){
      burst(82,34,t+.5,petal);burst(393,42,t-1,ice);
      burst(336,27,t+2.9,petal);
    }
    for(const side of [-1,1]){
      const x=mid+side*(rx*.73);
      for(let i=0;i<5;i++){
        const u=x+side*(45+i*29+sin(t*.83+i*.6)*45);
        shape(i%2?ice+'28':lamp+'44',x,cy,x+2,cy,u+13,-1,u-13,-1);
        line(x,cy,u,-1,i%2?ice+'99':petal+'8a');
      }
    }
    glow(mid,cy-5,144,lamp);
    // Four diagonal runways with luminous leading edges.
    function deck(points,depth){
      const lower=points.map((n,i)=>i%2?n+depth:n);
      shape(night,...lower);shape(lamp,...points.map((n,i)=>i%2?n+3:n));
      shape('#281b46',...points);c.strokeStyle=ice;c.lineWidth=1;c.stroke();
    }
    for(const side of [-1,1])for(const end of [-1,1]){
      const x=mid+side*rx*.48,y=cy+end*ry*.54;
      const u=mid+side*(upper?163:close?301:219),v=cy+end*(upper?82:close?74:60)*(end<0?.7:1);
      const d=upper?9:17;
      deck([x-d,y,u-d,v,u+d,v,x+d,y],5);
      line(x,y,u,v,petal+'88',2);
      for(let i=0;i<10;i++){
        const a=(i+t*1.4)%10/10;
        rect(x+(u-x)*a-d*.7,y+(v-y)*a,d*1.4,1,ice+'94');
      }
      deck([u-d*1.5,v,u-d,v-5,u+d,v-5,u+d*1.5,v,u+d,v+5,u-d,v+5],5);
      if(end===1)star(u,v,3,petal);
    }
    const boardY=close?7:upper?36:23,bw=close?272:upper?108:184,bh=close?76:upper?45:68;
    const lo=boardY+bh;
    for(const s of [-1,1]){
      for(const offset of [0,10]){
        const x=mid+s*(bw/2-4-offset);
        rect(x-3,lo-8,7,cy-lo+10,night);
        rect(x-2,lo-8,1,cy-lo+10,lamp);
        for(let y=lo;y<cy;y+=8)line(x-2,y,x+3,y+5,ice+'86');
      }
    }
    const pad=(ratio,y)=>[mid-rx*ratio,y,mid-.72*rx*ratio,y-ry*ratio,mid+.72*rx*ratio,y-ry*ratio,
      mid+rx*ratio,y,mid+.72*rx*ratio,y+ry*ratio,mid-.72*rx*ratio,y+ry*ratio];
    deck(pad(1,cy),upper?8:13);
    shape(fade(cy-ry,cy+ry,shadow,'#7a538f','#251d48'),...pad(.95,cy));
    for(let j=0;j<4;j++){
      const d=(j+t%1)/4;
      c.beginPath();c.ellipse(mid,cy,rx*d,ry*d,0,0,tau);c.strokeStyle=petal+'8a';c.stroke();
    }
    for(let i=-5;i<=5;i++)rect(mid+rx*i*.12-3,cy+ry+5,6,2,i%2?petal:ice);
    // Hanging displays evoke a mountain landscape in changing light.
    const left=mid-bw/2;
    rect(left-3,boardY-4,bw+6,bh+10,night);
    rect(left-1,boardY-2,bw+2,bh+3,lamp);
    rect(left,boardY,bw,bh,fade(boardY,lo,night,shadow,petal));
    glow(mid,boardY+bh*.46,bh*.81,lamp);
    oval(mid,boardY+bh*.55,bh*.48,bh*.48,petal);
    for(let j=0;j<3;j++)for(let x=0;x<bw;x+=2){
      const y=lo-bh*(.42-j*.115+.12*sin((x+t*2)*.08+j)+.04*sin(x*.23+j));
      rect(left+x,y,2,Math.ceil(lo-y),[shadow,lamp,night][j]);
    }
    for(let i=0;i<16;i++){
      const x=left+5+(i*37+t*2)%(bw-10);
      rect(x,boardY+3+(i*13)%(bh*.43),1,1,white);
    }
    const s=upper?4:close?8:7;
    type('BTS',mid+1,boardY+bh*.14+2,s,night);
    type('BTS',mid,boardY+bh*.14,s,white);
    const size=upper?1:2;
    rect(mid-size*18,lo-size*8,36*size,8*size,night);
    type('ARIRANG',mid,lo-size*7,size,white);
    for(let i=0;i<7;i++){
      const x=mid+(i-3)*bw*.14,u=x+sin(t*1.8+i)*rx*.35;
      shape(fade(lo,cy,ice+'66',lamp+'11'),x-2,lo+4,x+2,lo+4,u+rx*.12,cy,u-rx*.12,cy);
      rect(x-3,lo+2,6,2,white);glow(x,lo+3,8,ice);
    }
    // The seven instrument friends change formation together on the downbeat.
    const pigments=['#84ffe1','#ff80ba','#86ccff','#ffa255','#ffd274','#ad82ff','#ff8c7c'];
    function friend(i,x,y,size){
      const beat=sin(t*5+i*.65),b=abs(beat),col=pigments[i];
      oval(x,y,size*9,size*2,night+'ac');
      c.save();c.translate(x,y-size*(10+b*5));c.scale(size,size);
      c.rotate(beat*.15);
      for(const d of [-1,1]){
        rect(4*d-2,8+(d*beat>0?1:0),4,3,white);
        oval(9*d,-1-d*beat*6,2,2,white);
      }
      oval(0,0,10,10,night);oval(0,0,9,9,col);
      if(i===0){
        rect(-7,-10,14,2,white);
        for(const dx of [-10,7])rect(dx,-4,3,7,'#aa75ff');
      }else if(i===1){
        for(const dx of [-7,7])for(const dy of [-6,6])oval(dx,dy,2,2,'#ffda86');
      }else if(i===2){
        rect(-9,-7,18,13,col);rect(-8,4,16,4,white);
        for(let k=-6;k<7;k+=3)rect(k,4,1,2,night);
      }else if(i===3){
        rect(-9,-7,18,13,col);oval(0,-7,9,2,white);
        for(const dir of [-1,1]){
          rect(dir*6,-12,1,5,'#ffcb81');oval(dir*6,-12,2,2,white);
        }
      }else if(i===4){
        oval(0,-9,2,2,'#fff6cb');rect(-10,5,20,2,white);
      }else if(i===5){
        oval(0,0,10,10,night);oval(0,0,7,7,col);
        rect(-7,-6,3,1,white);rect(5,5,3,1,white);
      }else{
        for(let k=-4;k<=4;k+=4)rect(k,-7,1,4,shadow);
        rect(-7,-6,14,1,shadow);rect(-2,7,4,4,white);
      }
      rect(-4,-2,2,3,night);rect(2,-2,2,3,night);rect(-1,2,2,b>.55?2:1,night);
      c.restore();
    }
    const step=t%16,formation=(1-cos(Math.min(step,16-step,4)*PI/4))*.5;
    const spin=Math.min(1,Math.max(0,(step-4)/8));
    const cast=pigments.map((_,i)=>{
      const dx=(i-3)*.254,theta=(i-3)*tau/7+tau*spin*spin*(3-2*spin);
      const x=mid+rx*((1-formation)*dx+formation*sin(theta)*.72+.023*sin(t*3));
      const y=cy+ry*((1-formation)*(.57-abs(dx)*.8)+formation*cos(theta)*.78);
      return {i,x,y};
    });
    for(const {i,x,y} of cast.sort((a,b)=>a.y-b.y))
      friend(i,x,y,rx*.01*(1+(y-cy)/ry*.15-formation*.14));
    // Fan-level detail. The wrist, matte grip and globe swing as one.
    function stick(x,y,r,angle,col){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
      rect(-3,-3,6,20,night);rect(-2,-2,1,18,'#79539a');
      rect(-4,-5,8,2,night);rect(-1,0,2,2,'#d2aeff');
      if(r>1)glow(0,-12,18,col);
      oval(0,-12,7,7,white);oval(0,-12,6.3,6.3,col);
      oval(0,-12,5.5,5.5,'#ffffff57');
      shape(shadow,-2.8,-16,-.3,-14.6,-.3,-9.4,-2.8,-8);
      shape(shadow,2.8,-16,.3,-14.6,.3,-9.4,2.8,-8);
      rect(-5,-15,1,3,white);rect(2,-19,3,1,night);rect(3,-20,1,1,'#ff405a');
      rect(-3,5,7,5,'#a65c9e');rect(-3,5,7,1,petal);
      c.restore();
    }
    function fan(x,y,r,i){
      const bob=sin(t*3+i*.7),dir=i%2?1:-1;
      const h=y+bob*r;
      oval(x,h+14*r,11*r,10*r,night);oval(x,h,7*r,7*r,lamp);
      oval(x,h+1,7*r,7*r,night);
      rect(x-6*r,h+1,round(12*r),round(9*r),night);
      if(i%5===0)for(const d of [-1,1])oval(x+6*d*r,h-5*r,3*r,3*r,night);
      line(x+7*dir*r,h+11*r,x+11*dir*r,h-r*3,night,r*4);
      // Transparent crossbody bags catch the lights from the stage.
      if(r>1){
        line(x+dir*r*5,h+6*r,x-dir*r*5,h+13*r,'#d3c2ff9c',r*.7);
        const u=x-dir*r*5-4*r,v=h+12*r;
        rect(u,v,8*r,6*r,'#93d5ff49');rect(u+r,v+r,3*r,4*r,petal);
        c.strokeStyle='#ebe5ffba';c.lineWidth=1;c.strokeRect(u,v,8*r,6*r);
      }
      stick(x+11*dir*r,h-r*5,r*.53,dir*.28+bob*.5,i%3?lamp:ice);
    }
    for(let i=0;i<40;i++)fan(i*12,upper?269:244+7*sin(i*8),.86,i);
    for(let i=0;i<19;i++)fan(i*27,upper?289:264+7*cos(i*7),1.7,i);
    if(!upper){
      for(let i=0;i<8;i++)fan(i*67,291+sin(i*4)*8,3.4,i);
      const sway=sin(t*2)*.2;
      c.save();c.translate(152,258+5*sin(t*3));c.rotate(sway*.5);
      rect(-30,-11,60,22,night);rect(-29,-10,58,20,'#ffd6f5');
      type('ARMY',-6,-5,2,shadow);
      shape('#d72a85',13,-3,16,-6,19,-4,22,-6,25,-3,19,5);
      c.restore();
      for(const side of [-1,1]){
        const x=mid+side*192;
        line(x+side*20,301,x,271,night,18);
        stick(x,250,3,side*.23+sway*1.5,side===1?petal:lamp);
      }
    }
    if(act===3||t%16>12){
      for(let i=0;i<85;i++){
        const a=i*37+t*1.6;
        const x=mid+sin(i*21)*205+cos(a)*15,y=(t*(26+i%11)+i*61)%310;
        line(x,y,x+cos(a)*4,y+sin(a)*3,i%3?ice:petal,1.7);
      }
    }
    const output=canvas.getContext('2d');
    output.imageSmoothingEnabled=false;
    output.drawImage(frame,0,0,canvas.width,canvas.height);
  }
  // Use the same on-device recordings as Angry BTS. The stadium owns
  // only its own imports. Never write to the game's playlist or cloud save.
  function concertMusic(host,changed){
    const profile=()=>FarmLife.profile&&FarmLife.keyFor(FarmLife.profile,FarmLife.visiting);
    const owner=profile(),key='seoul:'+owner;
    host.innerHTML='<select aria-label="Concert song" hidden></select>'+
      '<button type="button" disabled>Add songs</button><input type="file" accept="audio/*" multiple hidden>'+
      '<audio hidden preload="none"></audio><small role="status"></small>';
    const [menu,add,input,player,status]=host.children;
    const tracks=[],failed=new Set();
    let saved=[],index=0,src='',revision=0,closed=false,wanted=false,live=false;
    const current=()=>!closed&&host.isConnected&&owner===profile();
    const notify=()=>queueMicrotask(()=>{if(current())changed();});
    const native=window.AncestralNative;
    function useTracks(folder){
      ['Butter','Dynamite','IDOL','Boy With Luv (feat. Halsey)','Blood Sweat & Tears','Permission to Dance']
        .forEach((title,i)=>tracks.push({title,path:folder+'/'+i+'.mp3'}));
    }
    try{
      if(native?.hasBtsSoundtrack?.()===true)useTracks('bts-score');
    }catch{/* A detached native bridge still allows local imports. */}

    function storage(files){
      return new Promise((resolve,reject)=>{
        const open=indexedDB.open('angry-bts.soundtrack',1);
        open.onupgradeneeded=()=>open.result.createObjectStore('songs');
        open.onerror=open.onblocked=reject;
        open.onsuccess=()=>{
          const db=open.result;
          try{
            const tx=db.transaction('songs',files?'readwrite':'readonly'),songs=tx.objectStore('songs');
            const requests=files?[files.length?songs.put(files,key):songs.delete(key)]:[songs.get(owner),songs.get(key)];
            tx.oncomplete=()=>resolve(requests.map(r=>r.result));
            tx.onabort=reject;
          }catch(error){reject(error);}
          finally{db.close();}
        };
      });
    }
    function render(){
      menu.replaceChildren(...tracks.map(({title},i)=>new Option(title,String(i))));
      if(saved.includes(tracks[index]))menu.add(new Option('Remove this song','remove'));
      menu.hidden=!tracks.length;
      menu.selectedIndex=index;
      notify();
    }
    function release(){
      ++revision;live=false;
      player.pause();
      if(!src)return;
      player.removeAttribute('src');player.load();
      if(src.startsWith('blob:'))URL.revokeObjectURL(src);
      src='';
    }
    function play(){
      if(!current()||document.hidden)return;
      wanted=true;
      const song=tracks[index];
      if(!song)return; // The first gesture may precede IndexedDB restoration.
      if(!src){
        src=song.path||URL.createObjectURL(song.blob);
        player.src=src;
      }
      const attempt=++revision;
      player.play().catch(()=>{
        if(!current()||attempt!==revision||player.error)return;
        wanted=false;live=false;
        status.textContent='Tap Play to start the music.';
        notify();
      });
    }
    function pause(){++revision;wanted=false;live=false;player.pause();notify();}
    function choose(i){
      release();index=i;
      render();
      if(wanted)play();
    }
    function next(){
      if(!current()||!src||!wanted)return;
      let i=index;
      do{
        i=(i+1)%tracks.length;
        if(!failed.has(tracks[i]))return choose(i);
      }while(i!==index);
      release();wanted=false;failed.clear();
      status.textContent='Couldn’t play these songs. Try adding an MP3.';
      notify();
    }
    player.onended=next;
    player.onerror=()=>{
      if(!src||!player.error||!current())return;
      // A numbered download may be absent even with a media grant.
      // Drop unavailable device routes without deleting any saved files.
      if(tracks[index]?.path){
        release();tracks.splice(index,1);
        if(index>=tracks.length)index=0;
        render();
        if(!tracks.length)status.textContent='No local tracks found. Add songs to play music.';
        else if(wanted)play();
        return;
      }
      failed.add(tracks[index]);
      if(wanted)next();else release();
    };
    player.onplaying=()=>{
      if(!current()||!wanted||document.hidden){pause();return;}
      if(status.textContent==='Tap Play to start the music.')status.textContent='';
      live=true;notify();
    };
    player.onpause=()=>{if(player.paused){live=false;notify();}};

    function update(files,start,startPlaying){
      const base=tracks.length-saved.length;
      tracks.splice(base,saved.length,...files);
      saved=files;failed.clear();
      wanted=startPlaying&&tracks.length>0;
      choose(files.length?base+start:0);
      add.disabled=true;
      status.textContent='Saving on this device…';
      storage(files).then(()=>{
        status.textContent=files.length?'Saved on this device.':'Removed from this device.';
      },()=>{
        status.textContent='Couldn’t save changes. They’ll last for this visit.';
      }).finally(()=>{add.disabled=false;});
    }
    menu.onchange=()=>{
      if(!current())return;
      if(menu.value==='remove'){
        if(add.disabled){menu.selectedIndex=index;return;}
        const at=saved.indexOf(tracks[index]);
        update(saved.filter((_,i)=>i!==at),Math.min(at,saved.length-2),wanted);
      }else{
        failed.clear();wanted=true;status.textContent='';
        choose(menu.selectedIndex);
      }
    };
    add.onclick=()=>input.click();
    input.onchange=()=>{
      if(!current())return;
      const files=Array.from(input.files).filter(f=>f.size&&(!f.type||f.type.startsWith('audio/')));
      input.value='';
      if(!files.length){status.textContent='Choose a playable audio file.';return;}
      const songs=new Map(saved.map(song=>[song.title,song]));
      const first=files[0].name.replace(/\.[^.]+$/,'');
      for(const file of files){
        const title=file.name.replace(/\.[^.]+$/,'');
        songs.set(title,{title,blob:file.slice(0,file.size,file.type)});
      }
      update([...songs.values()],[...songs.keys()].indexOf(first),true);
    };
    const valid=list=>Array.isArray(list)?list.filter(t=>typeof t?.title==='string'&&t.blob instanceof Blob&&t.blob.size):[];
    if(tracks.length)render();
    storage().catch(()=>[]).then(([angry,local])=>{
      if(!current())return;
      saved=valid(local);
      tracks.push(...valid(angry),...saved);
      // The Android bridge can open only Angry BTS's six named downloads.
      // Reuse an existing grant, never prompt or scan the user's library.
      if(!tracks.length&&native?.hasBtsSoundtrack&&native.appPermissions){
        try{
          const grants=JSON.parse(native.appPermissions());
          if((grants.music||grants.media)==='allowed')useTracks('angry-bts');
        }catch{/* No bridge access. Keep the file picker available. */}
      }
      add.disabled=false;
      if(!tracks.length)status.textContent='Add music from this device. Songs stay here.';
      render();
      if(wanted&&!src)play();
    });
    function hide(){if(document.hidden)pause();}
    document.addEventListener('visibilitychange',hide);
    window.addEventListener('pagehide',pause);
    return {play,pause,get time(){return player.currentTime||0;},get playing(){return live&&!player.paused;},
      get loaded(){return tracks.length>0;},
      destroy(){
        closed=true;wanted=false;
        document.removeEventListener('visibilitychange',hide);
        window.removeEventListener('pagehide',pause);
        player.onplaying=player.onpause=player.onended=player.onerror=null;
        release();host.replaceChildren();
      }};
  }

  function watch(angle=0){
    const views=['Stadium','Floor','Upper deck'];
    const root=FarmPage.show('BTS · Seoul',`
      <div class="seoul-screen" data-score="mute">
        <button type="button" data-concert="expand" aria-label="Expand show" aria-pressed="false">
          <canvas width="960" height="600" role="img" aria-label="Seven instrument friends dance on a four-way stage in an ocean of ARMY Bombs"></canvas>
          <span aria-hidden="true">⛶</span>
        </button>
        <div class="seoul-controls">
          <div class="seoul-angles" role="group" aria-label="Camera angle">
            ${views.map((label,i)=>'<button type="button" data-angle="'+i+'">'+label+'</button>').join('')}
          </div>
          <div class="seoul-music"></div>
          <div class="seoul-transport">
            <button type="button" data-concert="play">Pause</button>
            <button type="button" data-concert="leave">Back to stands</button>
          </div>
        </div>
      </div>`,[],'seoul-show');
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const button=key=>root.querySelector('[data-concert="'+key+'"]');
    const screen=root.querySelector('canvas'),expand=button('expand'),play=button('play');
    const cameras=root.querySelectorAll('[data-angle]');
    let elapsed=0,last=0,raf=0,running=true;
    const music=concertMusic(root.querySelector('.seoul-music'),sync);
    function paint(){
      concertFrame(screen,elapsed,angle,motion.matches);
    }
    function tick(now){
      if(!running||!root.isConnected||motion.matches)return;
      if(now-last>=1000/24){
        elapsed=music.playing?music.time:elapsed+Math.min((now-last)/1000,.1);
        last=now;paint();
      }
      raf=requestAnimationFrame(tick);
    }
    let hadTracks=false;
    function sync(){
      if(music.loaded)running=music.playing;
      else if(hadTracks)running=true;
      hadTracks=music.loaded;
      play.textContent=running?'Pause':'Play';
      cancelAnimationFrame(raf);
      last=performance.now();
      if(running&&!motion.matches)raf=requestAnimationFrame(tick);
    }
    function view(i){
      angle=i;
      cameras.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
      paint();
    }
    cameras.forEach((b,n)=>b.onclick=()=>view(n));
    function enlarge(on){
      expand.setAttribute('aria-pressed',String(on));
      expand.setAttribute('aria-label',on?'Show controls':'Expand show');
      modal.scrollTop=modalContent.scrollTop=0;
    }
    expand.onclick=()=>enlarge(expand.getAttribute('aria-pressed')!=='true');
    FarmNavigation.onBack(()=>{
      if(expand.getAttribute('aria-pressed')!=='true')return false;
      enlarge(false);return true;
    },root);
    play.onclick=()=>{
      running=!running;
      if(running)music.play();else music.pause();
      sync();
    };
    button('leave').onclick=handleBack;
    const changed=()=>{paint();sync();};
    motion.addEventListener('change',changed);
    const observer=new MutationObserver(()=>{
      if(root.isConnected&&modal.open)return;
      observer.disconnect();cancelAnimationFrame(raf);
      motion.removeEventListener('change',changed);
      music.destroy();
    });
    observer.observe(modal,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
    view(angle);music.play();sync();
  }
  return {watch,frame:concertFrame};
})();
