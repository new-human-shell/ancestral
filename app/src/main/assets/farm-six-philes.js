/* Modernity, first face. The battle owns the clock and resolves each hit.
   Everything on this layer is derived from that action's normalized time. */
'use strict';
window.FarmSixPhiles=(()=>{
  const {round,sin,cos,PI}=Math,ink='#120e27',plum='#392145',navy='#20315c',
    wine='#982941',red='#f44348',rose='#ff8d76',rust='#ae5331',gold='#ffc350',
    cream='#fff0b0',paper='#fffbed',ice='#b3faff',aqua='#42dfe0',sea='#167da3',
    jade='#147664',lime='#b3ec51',leaf='#5da83c';
  const clamp=n=>Math.max(0,Math.min(1,n));
  const step=(p,start,end)=>clamp((p-start)/(end-start));
  const ease=(...args)=>{const q=step(...args);return q*q*(3-2*q);};
  const mix=(x,y,q)=>x+(y-x)*q;
  const face=u=>u.y-(u.id==='luna'?22:u.id==='yhwh'?50:36);
  const adult=u=>['jason','jarrod','ramya','mei'].includes(u?.id);
  function spark({r},x,y,n,c){
    r(x-n,y,n*2+1,1,c);r(x,y-n,1,n*2+1,c);r(x-1,y-1,3,3,c);r(x,y,1,1,paper);
  }
  function impact(a,x,y,q,c){
    if(q<=0||q>=1)return;
    for(let i=0;i<12;i++){
      const k=i*PI/6+.18,s=4+(i%3+3)*6*q,b=s+12*(1-q);
      a.line(x+s*cos(k),y+s*sin(k),x+b*cos(k),y+b*sin(k),i%3?c:paper,q<.55?2:1);
    }
  }
  function dart(a,x,y,tx,ty,q,c){
    if(q<0||q>1)return;
    for(let i=10;i>=0;i--){
      const v=Math.max(0,q-.023*i),xx=mix(x,tx,v),yy=mix(y,ty,v),sz=5-(i>>1);
      if(i===0)spark(a,xx,yy,9,paper);
      else if(sz>0)a.e(xx,yy,sz,sz,c);
    }
  }
  function page(a,x,y,w,h,lines){
    const {r,box,f}=a;
    box(x,y,w,h,'#ead5a0',ink,paper);r(x+1,y+2,w-3,h-4,paper);
    f([[x+w-7,y+1],[x+w-1,y+1],[x+w-1,y+7]],'#ba967b');
    r(x+3,y+3,w-10,2,wine);
    for(let i=0;i<5;i++){
      const v=y+8+i*Math.floor((h-10)/5),len=w-6-(i*7%Math.max(1,w>>2));
      r(x+3,v,len,1,'#a88b79');
      if(i<lines)r(x+2,v-1,len+1,h>30?5:3,ink);
    }
  }
  function files(a,event,p){
    const {d,r,box,text,e}=a,x=event.a.x,y=event.a.y-73;
    // The folder snaps open. Ink runs down its contents before the copies fly.
    const lift=ease(p,0,.22);
    box(x-43,y-21,84,52,rust,ink,gold);box(x-41,y-28,31,10,gold,ink,cream);
    for(let j=0;j<3;j++){
      d.save();d.translate(x+(j-1)*15,y-round(lift*(18+j*2)));d.rotate((j-1)*.22*lift);
      page(a,-20,-26,40,54,Math.floor(step(p,.05,.32)*6));d.restore();
    }
    const flap=round(27*lift);
    box(x-45,y-18+flap,90,53-flap,gold,ink,cream);
    box(x-39,y-12+flap,78,15,wine,ink,red);text(x,y-7+flap,'SEALED',paper);
    for(let i=0;i<28;i++){
      const q=step(p,.14+i%8*.042,.6+i%8*.045);
      if(q<=0||q>=1)continue;
      const tx=12+i*51%163,ty=96+i*23%94;
      d.save();d.translate(round(mix(x,tx,q)),round(mix(y-20,ty,q)-(33+i%5*8)*sin(q*PI)));
      d.rotate((i%2?1:-1)*(q*PI*2+i));page(a,-9,-12,19,25,5);d.restore();
    }
    for(const {u} of event.effects){
      const count=round(10*ease(p,.4,.77));
      for(let i=0;i<count;i++){
        const dx=i*17%9-4,h=u.y+4-i*4;
        box(u.x-16+dx,h,33,6,i%2?paper:'#d4b796',ink,paper);
        r(u.x-12+dx,h+1,10+i%7,2,ink);r(u.x+8+dx,h+1,5,2,ink);
      }
      if(count>=9){
        d.save();d.translate(u.x,u.y-28);d.rotate(-.12);
        box(-17,-7,35,14,wine,ink,rose);text(0,-2,'REDACTED',paper);d.restore();
      }
    }
  }
  // A comic cutaway isolates the adult target from the rest of the formation.
  // The boot goes flying while a gust of green air blows a striped sock past.
  function stink(a,event,p){
    const {d,r,e,box,line,f,text}=a,u=event.effects[0]?.u;
    if(!adult(u))return;
    box(18,50,316,119,ink,gold,cream);
    d.save();d.beginPath();d.rect(21,53,310,113);d.clip();
    for(let i=0;i<40;i++){
      const x=345-(i*41+round(p*470))%430;
      r(x,54+i*51%110,30+i%7*9,1+i%2,i%3?plum:'#4a3768');
    }
    // Draw from the actual party sprite, independent of adjacent allies.
    d.save();d.translate(78-round(9*sin(PI*step(p,.51,.77))),181);d.scale(3,3);
    FarmSixArt.draw(d,u.id,0,0,0,{pose:p>.5?'hit':'idle',face:'right',look:'plain'});d.restore();
    const kick=ease(p,.22,.56)-ease(p,.69,.94),x=round(199-91*kick),y=round(105-13*kick);
    d.save();d.translate(x,y);d.rotate(.24-.48*kick);
    // Red trouser cuff, oversized mismatched sock and a loose thread.
    box(66,-48,46,61,wine,ink,red);r(70,-47,20,50,red);
    box(67,-17,43,38,'#8666ac',ink,'#c0a6df');
    e(78,20,30,18,ink);e(78,20,28,16,'#8666ac');
    f([[15,1],[70,-6],[86,35],[12,32]],ink);
    f([[15,3],[68,-4],[84,33],[12,30]],'#b79ddd');
    e(20,17,19,16,ink);e(20,17,17,14,gold);
    for(let i=0;i<3;i++)line(35+i*12,3-i,32+i*12,28,plum,5);
    r(68,-12,41,6,plum);r(68,-10,41,2,gold);r(69,0,38,4,plum);
    line(5,8,-2,2,cream);line(-2,2,1,-2,cream);
    // The boot spins up and away on its own arc.
    const pop=step(p,.19,.49);
    if(pop<1){
      d.translate(-round(pop*75),-round(pop*148));d.rotate(-pop*2.4);
      box(55,-22,61,58,'#4f3141',ink,rust);box(49,-23,72,10,rust,ink,gold);
      e(23,14,30,24,ink);e(23,14,28,22,'#804030');
      r(22,-7,90,44,'#804030');box(-9,29,126,14,'#402338',ink,rust);
      for(let i=0;i<7;i++)r(i*18-5,41,9,4,ink);
      for(let j=0;j<4;j++)line(33+j*7,-4,43+j*7,5,cream,3);
    }
    d.restore();
    if(p>.28)for(let i=0;i<9;i++){
      const q=(p*2.9+i/9)%1,z=x-3-q*35+8*sin(13*q+i),v=y+26-40*q-6*(i%3);
      e(z,v,4+i%7,3+i%7,'#7edd3b80');e(z,v,3,3,leaf);r(z-2,v-1,3,1,lime);
    }
    for(let i=0;i<3;i++){
      const b=x+15+round(30*sin(i*2+p*15)),h=y-15+round(9*cos(i*4+p*22));
      e(b-3,h-2,3,2,ice);e(b+3,h-2,3,2,ice);e(b,h,3,2,ink);r(b,h,1,1,paper);
    }
    if(p>.49){box(187,130,82,24,ink,lime,leaf);text(228,137,event.blocked?'BLOCKED':'TOXIC',lime,2);}
    d.restore();
  }
  function triangle(a,event,p){
    const {r,e,f,line}=a,u=event.effects[0]?.u;
    if(!u)return;
    const x=u.x,y=face(u),radius=9+56*ease(p,0,.24)-54*ease(p,.8,.99);
    const points=Array.from({length:3},(_,i)=>{
      const v=2*PI*i/3+(y<93?PI/2:-PI/2)+.24*sin(PI*p*2);
      return [round(Math.max(15,Math.min(325,x+radius*cos(v)))),round(Math.max(39,Math.min(174,y+radius*sin(v))))];
    });
    f(points,'#78254078');
    for(let i=0;i<3;i++){
      const [sx,sy]=points[i],[tx,ty]=points[(i+1)%3],q=step(p,.07+i*.04,.25+i*.04);
      const ex=mix(sx,tx,q),ey=mix(sy,ty,q);
      line(sx-2,sy-2,ex-2,ey-2,wine,5);line(sx-1,sy-1,ex-1,ey-1,gold,3);line(sx,sy,ex,ey,paper);
      spark(a,mix(sx,ex,(p*4)%1),mix(sy,ey,(p*4)%1),4,cream);
    }
    points.forEach(([sx,sy],i)=>{
      const hit=.35+i*.2,q=(p-hit)/.18,c=[rose,gold,aqua][i];
      e(sx,sy,14,14,ink);e(sx,sy,13,13,c);e(sx,sy,11,11,plum);e(sx,sy,9,9,q>0?ink:wine);
      for(let j=-i;j<=i;j+=2)r(sx+j*2-1,sy-4,3,9,c);
      r(sx-2-i*2,sy-5,5+i*4,1,cream);r(sx-2-i*2,sy+5,5+i*4,1,cream);
      dart(a,sx,sy,x,y,1+q,c);impact(a,x,y,q,c);
    });
  }
  function glass(a,event,p){
    const {d,e,r,line,f}=a,boss=event.mirrored||event.a,u=event.mirrored?event.a:null;
    const x=boss.x-39,y=boss.y-75,w=round(4+26*ease(p,0,.19)),h=51;
    for(const [j,c] of [[5,ink],[4,rust],[2,gold],[1,cream],[0,ink],[-2,aqua],[-4,navy]])
      e(x,y,Math.max(1,w+j),h+j,c);
    // Repaint the reflected subject in reverse. Sampling the battle canvas
    // would capture adjacent party members or the frame of the glass.
    if(w>12){
      d.save();d.translate(x,y);d.scale(-1,1);d.beginPath();d.ellipse(0,0,w-4,h-4,0,0,PI*2);d.clip();
      if(u){
        d.save();d.scale(3,3);
        FarmSixArt.draw(d,u.id,0,u.id==='luna'?10:14,0,{pose:'attack',face:'right',look:'plain'});d.restore();
      }else if(boss.phase){
        d.save();d.translate(0,126);d.scale(1.22,1.22);
        FarmSixReveal.form(d,boss.phase,0);d.restore();
      }else FarmSixReveal.sprite(d,false,0,64,114);
      r(-w,-h,w*2,h*2,'#44dce350');
      const b=round(-65+150*p);
      f([[b-10,-h],[b+4,-h],[b-57,h],[b-71,h]],'#e6ffff83');line(b+9,-h,b-52,h,ice,2);d.restore();
    }
    for(let i=0;i<12;i++){
      const v=i*PI/6,c=i%3?gold:aqua,sx=x+(w+4)*cos(v),sy=y+(h+4)*sin(v);
      e(sx,sy,i%3?2:5,i%3?2:5,ink);spark(a,sx,sy,i%3?2:4,c);
    }
    if(!u){
      for(let i=0;i<18;i++){
        const v=i*PI/9+p*2,q=(i*.32+p*2)%1;
        spark(a,x+(w+28*q)*cos(v),y+(h+24*q)*sin(v),2,ice);
      }
      return;
    }
    const hitX=x-w+2;
    dart(a,u.x,face(u),hitX,y,p/.31,gold);impact(a,hitX,y,(p-.29)/.25,ice);
    dart(a,hitX,y,u.x,face(u),(p-.31)/.24,aqua);impact(a,u.x,face(u),(p-.55)/.29,ice);
    if(p>.48)for(let j=0;j<7;j++){
      const v=j*PI*2/7;
      line(x,y,x+11*cos(v),y+17*sin(v),ice);
      line(x+11*cos(v),y+17*sin(v),x+23*cos(v+.24),y+42*sin(v+.24),ice);
    }
  }
  function clock(a,x,y,n,p){
    const {e,line,r}=a;
    e(x,y,n+2,n+2,ink);e(x,y,n+1,n+1,gold);e(x,y,n,n,navy);
    for(let i=0;i<12;i++){
      const v=i*PI/6;
      r(x+(n-2)*cos(v),y+(n-2)*sin(v),1,1,i%3?ice:gold);
    }
    for(const [length,v,c] of [[.52,-4*p,rose],[.81,-23*p,paper]])
      line(x,y,x+length*n*cos(v),y+length*n*sin(v),c,n>15?2:1);
    e(x,y,1,1,gold);
  }
  function island(a,event,p){
    const {d,e,r,f,line}=a,x=237,y=111+round(55*(1-ease(p,0,.32))+2*sin(p*10));
    // The clock sets like a sun. Its reflection breaks up in the wake.
    e(x,y-12,70,61,'#692451cb');e(x,y-13,65,56,'#d25858');e(x,y-6,60,49,'#fb9763');
    clock(a,x,y-32+round(p*30),33,p);
    e(x,y+29,91,30,sea);e(x,y+23,88,27,aqua);e(x,y+20,82,25,ice);
    e(x,y+17,76,21,rust);e(x,y+14,72,21,gold);e(x,y+12,66,16,cream);
    for(let i=0;i<35;i++){
      const v=i*.89,b=round(7*sin(i+19*p));
      r(x+86*cos(v)+b,y+25+29*sin(v),5+i%8,1,i%2?paper:aqua);
    }
    for(const s of [-1,1]){
      d.save();d.translate(x+s*45,y+9);d.scale(s,1);
      const wind=round(3*sin(9*p+s));
      f([[-5,1],[5,1],[12,-23],[9,-48],[5,-48],[6,-25]],ink);
      line(0,-2,7,-24,rust,5);line(8,-22,6,-47,rust,4);
      for(let i=0;i<6;i++)r(1+Math.min(i,3)*2,-6-i*6,4,2,gold);
      d.translate(8,-45);
      for(const k of [-1,1]){
        d.save();d.scale(k,1);
        for(let j=0;j<3;j++){
          const dy=wind+20*j-24,dx=23+(j===1?9:0);
          f([[0,0],[11,dy-8],[dx-5,dy-4],[dx,dy+10],[dx-8,dy+2],[dx-8,dy+7],[10,dy+3]],jade);
          line(0,-1,11,dy-6,leaf,3);line(12,dy-6,dx-3,dy,lime);
        }
        e(4,2,4,4,ink);e(4,1,3,3,rust);r(3,-1,2,1,gold);d.restore();
      }
      d.restore();
    }
    for(const {u} of event.effects){
      const q=step(p,.25,.55),tx=mix(x-53,u.x,q),ty=mix(y+10,u.y-16,q)-26*sin(q*PI);
      e(tx,ty+4,14,4,sea);e(tx,ty+3,13,3,ice);
      clock(a,tx,ty,9,p);
    }
  }
  function plane(a,event,p){
    const {d,e,r,f,line,box,text}=a,u=event.effects[0]?.u;
    const x=round(mix(376,-100,ease(p,0,1))),y=round(54+17*sin(PI*p));
    for(let i=0;i<19;i++){
      const dx=60+i*13,dy=y-i+4*sin(i+12*p);
      e(x+dx,dy,10+i,2+(i>>1),'#a9e9ff69');r(x+dx-8,dy-1,21,2,ice);
    }
    d.save();d.translate(x,y);
    f([[-23,-6],[12,-31],[28,-31],[13,-5]],ink);f([[-19,-6],[13,-29],[24,-29],[10,-5]],ice);
    f([[34,-6],[51,-35],[63,-35],[59,-2],[73,-1],[53,5],[26,9],[-55,10],[-71,4],[-68,-2],[-53,-11],[26,-11]],ink);
    f([[37,-6],[52,-33],[61,-33],[56,-4],[67,-1],[50,3],[23,7],[-54,8],[-68,3],[-65,-1],[-52,-9],[26,-9]],paper);
    f([[37,-6],[52,-33],[60,-33],[55,-8]],red);spark(a,53,-22,4,gold);
    f([[-62,-2],[-52,-8],[-42,-8],[-46,-3]],navy);
    r(-63,2,102,2,red);r(-53,5,78,2,sea);
    for(let i=0;i<12;i++)box(-41+i*6,-6,4,6,sea,navy,ice);
    f([[-22,1],[4,1],[35,29],[17,29]],ink);f([[-17,2],[2,2],[30,27],[18,27]],ice);
    line(1,3,28,26,sea,2);box(-6,11,21,9,navy,ink,ice);e(-6,15,3,4,ink);e(-6,15,2,3,sea);
    spark(a,32,28,3,rose);d.restore();
    if(!adult(u)||p<.16)return;
    const tx=u.x+12,ty=face(u)+8;
    for(let i=0;i<4;i++){
      const q=(step(p,.16,.89)*2+i/4)%1;
      spark(a,mix(x,tx,q),mix(y+12,ty,q)+28*sin(PI*q),3,ice);
    }
    box(tx-7,ty-11,15,23,navy,ink,gold);r(tx-5,ty-7,11,14,sea);r(tx-2,ty+8,4,1,ice);
    for(let i=0;i<4;i++)r(tx-4+i*2,ty-3,1,3+round(2*sin(i+49*p)),lime);
    const bx=222,by=127;
    f([[bx-53,by],[tx+9,ty],[bx-47,by+15]],ink);
    box(bx-59,by-19,118,39,ink,cream,gold);text(bx,by-11,'INCOMING CALL',rose);text(bx,by+1,'DADDY?',paper,2);
    if(p>.65){box(bx-36,by+13,72,14,wine,ink,red);text(bx,by+18,'FAKE SIGNAL',paper);}
  }
  const moves=new Map([
    ['Epstein-Philes',[2550,files]],['Pedo-Philes',[2200,stink]],
    ['Trilateral Commission',[2400,triangle]],['A Good Mirror',[1660,glass]],
    ['Island Time',[2150,island]],['Lolita Express',[2500,plane]]
  ]);
  const pick=event=>event?.mirrored?[1570,glass]:moves.get(event?.name);
  const duration=event=>pick(event)?.[0]||0;
  function draw(a,event,p,t,reduced){
    const move=pick(event);
    if(!move)return false;
    const {d,box,text,r}=a;
    p=reduced ? .64 : clamp(p);
    d.save();
    d.globalAlpha*=Math.min(step(p,0,.06),1-step(p,.88,1));
    const pad=(d.canvas.height-216)/2;
    r(-(d.canvas.sixLeft||0),-pad,d.canvas.width,d.canvas.height,'#10092758');
    if(event.missed){
      box(131,89,90,31,ink,gold,cream);text(176,100,'MISS',cream,2);
    }else move[1](a,event,p);
    d.restore();
    // Stack successive hits into one running total per hero.
    const totals=new Map();
    event.effects.forEach(({u,n},i)=>{
      const hit=move[1]===triangle ? .35+.2*i : .55;
      if(n<0&&(reduced||p>=hit))totals.set(u,(totals.get(u)||0)+n);
    });
    for(const [u,n] of totals){
      const y=Math.max(30,face(u)-22-round(9*step(p,.55,.91))),w=String(n).length*8+6;
      box(u.x-w/2,y-3,w,16,ink,rose);text(u.x,y,String(n),paper,2);
    }
    return true;
  }
  return {duration,draw};
})();
