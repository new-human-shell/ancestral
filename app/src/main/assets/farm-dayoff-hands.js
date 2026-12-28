/* A handful of clay, four branches, a chalk line, turned-over china
   and a trolley. The picture is the same board the buttons operate. */
'use strict';
window.FarmDayOffHands=H=>{
  const {D,A,table,notes,won,paint,press}=H;
  const {w,h,wave,pi,rnd,fit,mod}=A;
  const {ink,black,navy,denim,blue,lake,sea,cyan,sky,iris,mist,ice,cream,white,lemon,sun,honey,rust,orange,red,
    coral,rose,pink,shell,violet,blush,bark,wood,clay,sand,beige,pine,deep,teal,grass,green,bud,lime}=A.C;
  const colors=[coral,blue,sun,grass,violet,orange,teal];
  function pot(k){
    const [wanted,color,caption]={
      breezy:[[7,7,6,4,3],iris,'A big round bowl with room for a thumbprint.'],
      jami:[[6,5,4,3,3],coral,'The rim turns out just enough to catch a coin.'],
      chris:[[8,8,8,7,6],teal,'A very wide dish with a shallow lip.'],
      jenni:[[3,4,5,5,6],sky,'A bell-shaped roof for a little hotel.']
    }[k];
    const box=table(k,'A piece of wet clay spins on a wheel. Shape the five rings to the white outline.',
      'Drag the clay toward the little white marks. Or pick a ring and press it in or pull it out.');
    const radius=val=>12+6*val;
    let rings=[5,5,5,5,5],row=0,fired=false;
    const loose=()=>rings.findIndex((x,i)=>x!==wanted[i]);
    function shape(i,value){
      if(fired)return;
      row=fit(i,0,4);
      const next=fit(Math.round(value),2,8);
      if(rings[row]!==next){
        rings[row]=next;
        if(next===wanted[row])notes([7+row]);
      }
      update();
    }
    function update(){
      const i=loose(),v=rings[row],gap=wanted[row]-v;
      const status=fired?caption:i<0?'All five rings fit the drawing. Let it turn once more.':
        'Ring '+(row+1)+' · '+(gap===0?'Fits. Choose another ring.':Math.abs(gap)+(gap>0?' wider.':' narrower.'));
      box.update(status,fired?[]:[['Ring '+(row+1),()=>{row=(row+1)%5;update();},'ring'],['Press in',()=>shape(row,v-1),'in'],['Pull out',()=>shape(row,v+1),'out']],
        fired?[['Lift it off',()=>won(k,caption),'finish']]:
          i<0?[['Glaze it',()=>{fired=true;notes([4,9,12]);update();},'glaze']]:
          [['Help with one ring',()=>shape(i,wanted[i]),'assist']]);
    }
    update();
    const basin=paint(box.root,(a,raw)=>{
      const {r,e,line,f,box,text}=a,n=A.frame(raw);
      A.skybox(a,61,w,n*.15);r(0,61,w,85,bark);
      for(let i=0;i<9;i++){r(i*30-8,69,24,72,wood);r(i*30-8,71,24,1,sand);}
      A.pane(a,15,6,44,42,true);A.hedge(a,11,57,58);
      e(116,121,75,20,ink);e(116,117,73,17,blue);e(116,115,68,15,ice);
      for(let j=0;j<9;j++){
        const theta=n*.12+j*2*pi/9;
        e(116+63*Math.cos(theta),115+13*Math.sin(theta),3,1,teal);
      }
      const tint=fired?color:clay;
      for(let j=4;j>=0;j--){
        const y=31+j*17,R=radius(rings[j]),bottom=radius(rings[j+1]??rings[j]);
        e(116,y+16,bottom,7,ink);
        f([[116-R,y],[116+R,y],[116+bottom,y+17],[116-bottom,y+17]],tint);
        e(116,y+15,bottom-1,7,tint);
        line(117-R,y,117-bottom,y+17,cream,2);line(114+R,y,114+bottom,y+17,bark,3);
        for(let z=0;z<6;z++)r(116+Math.sin(n*.15+z)*R*.67,y+8,4,1,'#fff2bd86');
        if(!fired)for(const b of [-1,1]){
          const x=116+b*radius(wanted[j]);
          r(x-2,y,4,12,rings[j]===wanted[j]?lemon:white);
          if(j===row)A.sparkle(a,x,y+7,3,lemon);
        }
        box(10,y,16,15,j===row?sun:beige,bark,cream);text(18,y+5,String(j+1),ink);
        if(j===row&&!fired){
          const x=116+R+4;
          e(x+9,y+7,13,6,sand);r(x-1,y+5,11,4,shell);r(x+13,y,20,18,teal);
        }
      }
      const R=radius(rings[0]);
      e(116,31,R,10,bark);e(116,30,R-1,9,fired?cyan:sand);e(116,29,R-5,6,fired?navy:rust);
      if(fired)for(let j=0;j<8;j++){
        const x=116+wave(.12*n+j,Math.min(25,radius(rings[2])-3));A.sparkle(a,x,70+wave(j*3,8),2,lemon);
      }
    });
    press(basin,(x,y)=>{
      const i=fit(Math.floor((y-28)/17),0,4);
      if(x<31){row=i;update();return;}
      shape(i,(Math.abs(x-116)-12)/6);
    },true);
  }
  function grow(k){
    const [plant,target,caption]={
      avery:['Tomato',[2,0,1,0],'The vine stays up on its own. A little green bead appears.'],
      nazanin:['Lemon',[0,1,1,2],'A whole branch in the sunlight.'],
      joel:['Peas',[1,2,0,1],'The new shoot has reached the other balcony.'],
      tracy:['Cucumber',[1,1,2,2],'The clean washing comes off the line.']
    }[k];
    const box=table(k,'Four horizontal supports slide across the plant. Fit the loops beneath the green shoots.',
      'Move a bar to shift its two supports. Match the green tips on each level. The next bar moves with the one below it.');
    const rows=[[0,2],[1,3],[0,3],[2,3],[0,1],[1,2]];
    const needed=target.map((v,i)=>rows[(v+2*i)%6]);
    let phase=[1,3,0,2],watered=false;
    const first=()=>phase.findIndex(v=>v!==0);
    function slide(i,amount=1){
      if(watered)return;
      for(let j=i;j<4;j++)phase[j]=mod(phase[j]+amount,5);
      notes([2+2*i,phase[i]===0?9+i:4+i]);update();
    }
    function update(){
      const j=first();
      const message=j<0?'All the shoots have something to lean on.':
        'Slide bar '+(j+1)+' · '+(5-phase[j])+' to the right. Start at the bottom.';
      box.update(watered?caption:message,watered?[]:phase.map((v,i)=>['Bar '+(i+1),()=>slide(i),'bar'+i,v===0?'Fits':'Slide ›']),
        watered?[['Take a look',()=>won(k,caption),'finish']]:j<0?[['Give it a drink',()=>{watered=true;update();},'water']]:
        [['Set the next support',()=>slide(j,5-phase[j]),'assist']],4,phase.map((v,i)=>v?-1:i));
    }
    update();
    const c=paint(box.root,(a,raw)=>{
      const {e,r,line,box,text}=a,n=A.frame(raw),X=i=>54+i*32,Y=i=>109-i*27;
      A.skybox(a,120,w,n*.27);A.house(a,166,112,59,70,sand);A.tree(a,13,110,1.8);
      r(0,119,w,27,bark);r(0,120,w,6,clay);r(33,10,4,122,wood);r(200,10,4,122,wood);
      box(88,119,63,24,clay,bark,sand);r(89,121,60,4,ink);
      let x=118,y=124;
      for(let i=0;i<4;i++){
        const v=Y(i),u=X(needed[i][0]);
        line(x,y,u,v-4,pine,4);line(x,y,u,v-4,green,2);
        line(u,v-4,X(needed[i][1]),v-4,grass,2);
        box(25,v,188,6,wood,ink,sand);
        box(6,v-5,14,13,phase[i]?beige:lime,ink);text(13,v-1,String(i+1),ink);
        for(const col of needed[i]){
          const b=X(col),offset=phase[i],to=X((col+offset)%5);
          e(b-5,v-7,7,4,pine);e(b+6,v-9,7,5,grass);r(b-6,v-8,4,2,bud);r(b,v-5,2,8,green);
          box(to-4,v-2,11,11,offset?orange:lime,bark,cream);r(to-1,v,5,7,deep);
          if(watered){
            const color={Tomato:coral,Lemon:lemon,Peas:bud,Cucumber:teal}[plant];
            e(b+10,v-5+wave(n*.21+i),plant==='Cucumber'?4:6,plant==='Tomato'?6:8,color);
            e(b+9,v-8,1,2,white);
          }
        }
        x=X(needed[i][1]);y=v-5;
      }
      if(watered)for(let i=0;i<21;i++)r(rnd(i,4)%w,mod(i*23+3*n,h),1,3,ice);
    });
    press(c,(x,y)=>slide(fit(Math.round((109-y)/27),0,3),x<30?-1:1));
  }
  const pathSets={
    madeleine:[[1,1],[4,1],[4,3],[7,3],[7,5],[4,5],[1,5],[1,3]],
    kara:[[0,1],[2,2],[3,4],[4,3],[6,1],[8,3],[7,5],[5,6]],
    tamsin:[[0,3],[1,2],[3,2],[4,0],[6,1],[8,4],[7,5],[5,6],[3,5]]
  };
  function chalk(k){
    const path=pathSets[k],board=table(k,'Chalk on a wide pavement. Connect the little stars in any colors.',
      'Drag a finger to draw on the paving stones or take one step at a time. Try to pass through every star. It’s yours to keep.');
    let inkIndex=0,doodle=[];
    const contains=([x,y])=>doodle.some(t=>t[0]===x&&t[1]===y);
    const next=()=>path.findIndex(p=>!contains(p));
    const summary={madeleine:'A whole house on the pavement.',kara:'Two sets of soles in the square.',tamsin:'A country inside the blue line.'}[k];
    const shades=[cream,sun,cyan,pink];
    function dab(x,y){
      x=fit(Math.round(x),0,8);y=fit(Math.round(y),0,6);
      const before=doodle.at(-1);
      if(before&&before[0]===x&&before[1]===y&&before[2]===inkIndex)return;
      const spot=path.findIndex(p=>p[0]===x&&p[1]===y);
      if(spot>=0&&!contains([x,y]))notes([5+spot]);
      if(doodle.length>=90){
        const found=doodle.findIndex(p=>!path.some(q=>p[0]===q[0]&&p[1]===q[1]));
        if(found===-1)doodle=doodle.filter((p,i,d)=>!d.slice(i+1).some(row=>row[0]===p[0]&&row[1]===p[1]));
        else doodle.splice(found,1);
      }
      doodle.push([x,y,inkIndex]);update();
    }
    function update(){
      const j=next(),left=path.filter(q=>!contains(q)).length;
      board.update(left?left+' stars left · '+['White','Yellow','Blue','Pink'][inkIndex]+' chalk.':summary,
        [['Chalk',()=>{inkIndex=(inkIndex+1)%4;update();},'color'],
          ['Undo',()=>{doodle.pop();update();},'undo'],['Wipe clean',()=>{doodle=[];update();},'clear']],
        left?[['Draw to the next star',()=>dab(...path[j]),'assist']]:
          [['Leave the drawing',()=>won(k,summary,{doodle}),'finish']]);
    }
    update();
    const c=paint(board.root,(a,raw)=>{
      const {r,line,e,box}=a,n=A.frame(raw),X=i=>24+23*i,Y=j=>18+18*j;
      r(0,0,w,h,ink);
      for(let i=0;i<6;i++)for(let j=0;j<4;j++)box(i*42-5,j*37,43,38,(i+j)%2?denim:navy,ink,blue);
      for(let i=0;i<122;i++)r(rnd(i,7)%w,rnd(i,9)%h,2,1,'#ffffff22');
      if(k==='tamsin')for(let i=0;i<path.length;i++){
        const [x,y]=path[i],[u,v]=path[(i+1)%path.length];line(X(x),Y(y),X(u),Y(v),sky,2);
      }
      doodle.forEach(([x,y,i],j)=>{
        if(j){
          const [u,v]=doodle[j-1];
          line(X(u),Y(v),X(x),Y(y),shades[i],3);
        }
        e(X(x)+1,Y(y)+1,3,3,shades[i]);
      });
      for(const p of path)if(!contains(p))A.sparkle(a,X(p[0]),Y(p[1]),3+wave(n*.25+p[1]),lemon);
      box(3,133,23,8,shades[inkIndex],ink,white);
    });
    press(c,(x,y)=>dab((x-24)/23,(y-18)/18),true);
  }
  function find(k){
    const china=k==='marjorie',items=china?['Teapot','Teacup','Elephant','Saucer','Jug','Salt cellar']:['Mittens','Cuff','Puppet','Lace','Gauntlet','Striped'];
    const marks=china?['A boat','Blue stars','Two ears']:['A pair of eyes','White stripes','A heart'];
    const caption=china?'A trunk fits perfectly into the curve of the cup handle.':'A pair of gloves takes a deep breath and bows.';
    const board=table(k,'Six objects. Peek underneath to match their secret markings.',
      'Choose two in a row with the same mark. A pair stays turned over. You can look again as often as you like.');
    const order=china?[1,2,2,0,1,0]:[1,0,2,0,2,1];
    let first=-1,second=-1,pairs=[];
    const done=i=>pairs.includes(order[i]);
    const up=i=>i===first||i===second||done(i);
    function turn(i){
      if(done(i))return;
      if(first<0||second>=0){first=i;second=-1;}
      else if(first===i){first=-1;}
      else{
        second=i;
        if(order[i]===order[first]){
          pairs.push(order[i]);first=second=-1;
          notes([3,7,10+order[i]]);
        }
      }
      notes([5+order[i]]);update();
    }
    function update(){
      const next=order.findIndex((m,i)=>!done(i)&&(first<0||second>=0||i!==first&&m===order[first]));
      const status=next<0?caption:second>=0?marks[order[first]]+' and '+marks[order[second]].toLowerCase()+'. Keep looking.':
        first>=0?marks[order[first]]+'. Now try another.':'Find the matching pairs · '+pairs.length+' of three.';
      board.update(status,items.map((title,i)=>[title,()=>turn(i),'piece'+i,up(i)?marks[order[i]]:'Turn over']),
        next<0?[['Pack them in pairs',()=>won(k,caption),'finish']]:
          [[first>=0&&second<0?'Show its partner':'Help me look',()=>turn(next),'assist']],3,items.map((_,i)=>up(i)?i:-1));
    }
    update();
    const c=paint(board.root,(a,raw)=>{
      const {e,r,box,line,f,text}=a,n=A.frame(raw);
      r(0,0,w,h,bark);
      for(let i=0;i<14;i++)r(i*18,0,16,h,wood);
      for(let i=0;i<6;i++){
        const x=40+i%3*76,y=34+Math.floor(i/3)*73,z=colors[i];
        box(x-36,y-32,72,68,done(i)?grass:up(i)?sun:clay,bark,cream);
        box(x-32,y-28,64,60,china?beige:denim,bark);
        A.shadow(a,x,y+18,25,5);
        if(up(i)){
          e(x,y+4,25,21,ink);e(x,y+1,25,21,ice);e(x,y,22,17,white);
          const m=order[i];
          if(china&&m===0){
            f([[x-14,y+4],[x+14,y+4],[x+8,y+10],[x-8,y+10]],blue);
            f([[x-2,y+2],[x-2,y-11],[x+10,y+2]],navy);
          }else if(china&&m===1){A.sparkle(a,x-7,y+2,6,navy);A.sparkle(a,x+6,y-3,5,blue);}
          else if(china){
            for(const b of [-1,1]){e(x+b*8,y-4,6,9,blue);e(x+b*8,y-1,3,5,navy);}
            e(x,y+2,7,8,lake);
          }else if(m===0){
            for(const b of [-1,1]){e(x+b*8,y,5,7,navy);e(x+b*8-1,y-3,2,2,white);}
          }else if(m===1){
            e(x,y,14,12,red);
            for(let j=-1;j<2;j++)r(x-11,y-2+j*6,22,3,white);
          }else{
            e(x-6,y-3,7,6,coral);e(x+6,y-3,7,6,coral);
            f([[x-13,y-1],[x+13,y-1],[x,y+12]],coral);
          }
          if(done(i))A.sparkle(a,x+21,y-17,3+wave(n*.28+i),lemon);
        }else if(china){
          if(i===2){
            e(x-3,y,19,14,blue);e(x+10,y-4,12,13,lake);
            e(x+3,y-7,7,10,navy);r(x+13,y-7,3,3,black);
            r(x+16,y-4,6,21,blue);r(x+18,y+12,10,5,blue);
            r(x-18,y+6,8,13,blue);r(x+4,y+7,7,12,blue);
          }else{
            if(i!==3){e(x+14,y,14,10,blue);e(x+15,y,9,6,beige);}
            const Y=i===3?y+8:y-5+(i===4?-6:0);
            e(x,Y+9,17,11,blue);r(x-17,Y,34,10,ice);e(x,Y,18,6,navy);e(x,Y,15,4,sky);
            if(!i){e(x,Y,19,6,blue);r(x-3,Y-8,6,6,navy);f([[x-12,Y+3],[x-29,Y-5],[x-14,Y+13]],lake);}
            for(let j=0;j<4;j++)r(x-12+j*7,Y+7,3,3,blue);
          }
        }else{
          e(x,y,17,16,z);r(x-14,y+5,27,13,z);r(x-16,y+12,31,7,ice);
          for(let j=0;j<4;j++){const Y=y-20+Math.abs(j-2)*3;r(x-14+8*j,Y,6,22,z);}
          e(x-15,y+3,8,5,z);
          for(const b of [-1,1]){e(x+6*b,y-3,5,6,white);e(x+6*b+wave(n*.2+i),y-2,2,3,ink);}
          line(x-6,y+5,x+7,y+5,ink,2);
        }
        text(x,y+24,String(i+1),china?ink:white);
      }
    });
    press(c,(x,y)=>turn(fit(Math.floor(x*3/w),0,2)+3*(y>73?1:0)));
  }

  // Pack at the first gap. At every step the complete option searches
  // only reachable arrangements and can unpick an impossible last move.
  function stack(k){
    const [pieces,caption,noun]={
      michelle:[[[3,2],[1,2],[2,2],[3,1],[3,1],[3,2]],'Everything in one trip. The little wheels look relieved.','Box'],
      serina:[[[2,3],[2,1],[2,2],[2,2],[2,2],[2,2]],'The fort has a roof. The best seat is underneath it.','Pillow'],
      tadeg:[[[3,1],[3,1],[2,3],[2,3],[2,3]],'The aisle runs right up to the edge of the field.','Bundle']
    }[k];
    const board=table(k,'A six by four space with pieces to pack together. Start with the yellow corner.',
      'Each piece goes in the first empty square, reading across from the top left. Try it the other way round or take one back.');
    let chosen=0,turn=0,pile=[];
    const used=i=>pile.some(t=>t.i===i);
    const free=()=>pieces.map((_,i)=>i).filter(i=>!used(i));
    function grid(){
      const full=Array(24).fill(false);
      for(const {x,y,u,v} of pile)for(let j=y;j<y+v;j++)for(let i=x;i<x+u;i++)full[j*6+i]=true;
      return full;
    }
    function piece(i=chosen,t=turn){
      if(!pieces[i]||used(i))return;
      const full=grid(),pos=full.indexOf(false),x=pos%6,y=Math.floor(pos/6),u=pieces[i][t],v=pieces[i][1-t];
      if(x+u>6||y+v>4)return;
      for(let b=0;b<v;b++)for(let a=0;a<u;a++)if(full[pos+a+b*6])return;
      return {x,y,u,v,i};
    }
    function solve(){
      const remaining=free(),dims=[];
      if(!remaining.length)return true;
      for(const i of remaining){
        for(const t of [0,1]){
          const p=piece(i,t);
          if(!p||dims.includes(p.u*8+p.v))continue;
          dims.push(p.u*8+p.v);
          pile.push(p);
          const ok=solve();
          pile.pop();
          if(ok)return p;
        }
      }
      return false;
    }
    function drop(p){
      if(!p)return update('It won’t fit here. Try the short end or a different piece.');
      pile.push(p);chosen=free()[0]??-1;turn=0;notes([5+pile.length]);update();
    }
    function help(){
      let p=solve();
      while(!p&&pile.length){pile.pop();p=solve();}
      if(p&&p!==true)drop(p);
    }
    function undo(){
      const p=pile.pop();if(!p)return;
      chosen=p.i;turn=p.u===pieces[chosen][0]?0:1;update();
    }
    function update(line){
      const remaining=free(),p=piece();
      const msg=line||(!remaining.length?caption:noun+' '+(chosen+1)+(p?' · It fits.':' · Try turning it.'));
      board.update(msg,remaining.map(i=>[noun+' '+(i+1),()=>{chosen=i;turn=0;update();},'pick'+i,
        pieces[i][turn&&i===chosen?1:0]+' × '+pieces[i][turn&&i===chosen?0:1]]),
        !remaining.length?[['That’ll do it',()=>won(k,caption),'finish'],['Take one back',undo,'undo']]:
        [['Set it down',()=>drop(p),'drop'],['Turn a quarter',()=>{turn=1-turn;update();},'turn'],
         pile.length&&['Undo',undo,'undo'],['Find a way to fit one',help,'assist']],3,[remaining.indexOf(chosen)]);
    }
    update();
    const c=paint(board.root,(a,raw)=>{
      const {r,e,box,text,line}=a,n=A.frame(raw);
      A.skybox(a,85,w,n*.13);A.tree(a,30,107,1.7);A.tree(a,212,111,1.2);
      A.hedge(a,0,103,w);r(0,104,w,42,grass);
      A.shadow(a,116,137,93,5);
      if(k!=='serina'){
        for(const x of [60,172])A.wheel(a,x,128,10);
        box(24,114,184,11,sand,bark,cream);r(198,23,6,90,bark);r(196,19,28,6,coral);
      }
      box(30,8,160,108,bark,ink,wood);
      const X=x=>33+26*x,Y=y=>11+26*y;
      for(let i=0;i<24;i++)box(X(i%6),Y(Math.floor(i/6)),24,24,wood,bark,clay);
      function draw({i,x,y,u,v},outline=false){
        x=X(x);y=Y(y);u=u*26-2;v=v*26-2;
        if(outline){
          for(let j=0;j<2;j++){
            r(x,y+j*(v-2),u,2,lemon);r(x+j*(u-2),y,2,v,lemon);
          }
          return;
        }
        const z=colors[i];
        box(x,y,u,v,z,ink,cream);
        if(k==='michelle'){r(x+u/2-3,y+1,6,v-2,beige);r(x+1,y+v*.5,u-2,2,bark);}
        else if(k==='serina'){e(x+u/2,y+v/2,u/2-3,v/2-3,shell);r(x+3,y+4,u-8,2,cream);}
        else{line(x+3,y+5,x+u-4,y+v-5,ice,3);line(x+u-4,y+5,x+3,y+v-5,navy,3);}
        box(x+u/2-6,y+v/2-5,12,10,cream,ink);text(x+u/2,y+v/2-2,String(i+1),ink);
      }
      pile.forEach(p=>draw(p));
      const pos=grid().indexOf(false),p=piece();
      if(pos>=0){
        if(p)draw(p,true);
        A.sparkle(a,X(pos%6)+12,Y(Math.floor(pos/6))+12,5+wave(n*.3,2),p?lemon:coral);
      }
    });
    press(c,(x,y)=>x>192?undo():drop(piece()));
  }
  return {pot,grow,chalk,find,stack};
};
