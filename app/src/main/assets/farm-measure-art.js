/* Enamel and glass. All measures in this file are in the little canvas's
   own pixels. None of the transient chalk lines enter a saved experiment. */
'use strict';
window.FarmMeasureArt=(()=>{
  const S=FarmMeasureState,M=FarmMeasureMachines,N=FarmArt.noise;
  const palette={
    black:'#101935',ink:'#1b2546',dusk:'#32366a',delft:'#325493',blue:'#286caf',sea:'#197392',teal:'#289497',
    wave:'#4ab7b2',mint:'#84dbcb',foam:'#b5f3e2',ice:'#daffec',shine:'#fffdea',paper:'#ffe5ab',cream:'#fff3d2',
    gold:'#ffca55',lemon:'#fff177',peach:'#ffb27c',orange:'#ea8046',red:'#e04e42',brick:'#ac3e43',rust:'#853737',
    berry:'#972f58',plum:'#572d4b',brown:'#67373d',wood:'#96533a',clay:'#be764a',brass:'#d49550',pewter:'#515d7e',
    steel:'#7586a3',chalk:'#f2e9d7',mist:'#a4bdd2',violet:'#7861ae',rose:'#ed8c99',grass:'#7bb567',sage:'#458567',
    leaf:'#31634e',fir:'#1c4747',pool:'#163b61',water:'#15546e',slate:'#495180',rain:'#849fc0'
  };
  const {black,ink,dusk,delft,blue,sea,teal,wave,mint,foam,ice,shine,paper,cream,gold,lemon,peach,orange,red,brick,
    rust,berry,plum,brown,wood,clay,brass,pewter,steel,chalk,mist,violet,rose,grass,sage,leaf,fir,pool,water,slate,rain}=palette;
  const colors=[red,teal,brass,violet,blue,sage,berry];
  const bright=[peach,mint,gold,rose,mist,foam,orange];
  const TAU=2*Math.PI;
  const ray=(x,y,r,a)=>[Math.round(x+r*Math.cos(a)),Math.round(y+r*Math.sin(a))];
  const point=(x,y,a,b,theta)=>[Math.round(x+Math.cos(theta)*a-Math.sin(theta)*b),Math.round(y+Math.sin(theta)*a+Math.cos(theta)*b)];
  const seals=[
    [6,9,9,9,6,0,6],[28,34,73,93,73,34,28],[0,62,34,63,85,42,0],
    [3,5,9,17,33,65,127],[4,10,17,4,20,40,64],[8,8,20,20,34,34,28],[65,99,54,8,54,99,65]
  ];
  function kit(base,n=0){
    const {d,w,h,line,text,fade}=base;
    const r=(x,y,w,h,c)=>{if(w>0&&h>0)base.r(x,y,Math.round(w),Math.round(h),c);};
    const e=(x,y,a,b,c)=>base.e(Math.round(x),Math.round(y),Math.max(0,Math.round(a)),Math.max(1,Math.round(b)),c);
    const f=(p,c)=>base.f(p.map(([x,y])=>[Math.round(x),Math.round(y)]),c);
    const box=(x,y,w,h,c,edge=ink,glint=null)=>{
      r(x,y,w,h,edge);r(x+1,y+1,w-2,h-2,c);
      if(glint)r(x+1,y+1,w-2,1,glint);
    };
    function disk(x,y,a,c,edge){
      if(edge)e(x,y,a+1,a+1,edge);
      e(x,y,a,a,c);
    }
    function ring(x,y,R,c,t=1,start=0,end=TAU){
      const k=Math.max(2,Math.ceil(R*(end-start)*1.5));
      for(let i=0;i<=k;i++){
        const [u,v]=ray(x,y,R,start+(end-start)*i/k);
        r(u,v,t,t,c);
      }
    }
    function stripe(x,y,w,h,c1,c2,size=3){
      r(x,y,w,h,c2);
      for(let j=0;j<w;j+=size*2)r(x+j,y,Math.min(w-j,size),h,c1);
    }
    function star(x,y,col=lemon,R=2){
      r(x-R,y,2*R+1,1,col);r(x,y-R,1,2*R+1,col);r(x,y,1,1,shine);
    }
    function halo(x,y,R){
      disk(x,y,R,'#ffd47415');disk(x,y,R*.65,'#ffd47425');disk(x,y,R*.37,'#fff08938');
    }
    function board(x,y,w,h,color=paper){
      box(x+1,y+3,w,h,brown,black);box(x,y,w,h,color,ink,cream);
      for(const u of [x+3,x+w-5])for(const v of [y+3,y+h-5]){
        r(u,v,2,2,wood);r(u,v,1,1,brass);
      }
    }
    function tag(x,y,label,c=ink,edge=black){
      const width=label.length*4+10+2*(label.match(/[MWN]/g)||[]).length;
      box(x-(width>>1),y,width,12,c,edge,brass);text(x,y+4,label,cream);
    }
    function arrow(x,y,ang,c=paper,R=5){
      const a=(u,v)=>point(x,y,u,v,ang);
      f([a(-R,-R),a(R+1,0),a(-R,R)],c);
    }
    function seal(x,y,i,g=0,s=1,c=cream){
      const shape=seals[i]||seals[0];
      const ox=x-3*s-(s>>1),oy=y-3*s-(s>>1);
      for(let j=0;j<7;j++)for(let k=0;k<7;k++)if(shape[j]&(64>>k)){
        let u=k,v=j;
        if(g===1){u=6-j;v=k;}
        if(g===2){u=6-k;v=6-j;}
        r(ox+u*s,oy+v*s,s,s,c);
      }
      if(g===1){r(ox-s,oy+7*s,9*s,s,c);r(ox-s,oy+8*s,2*s,s,c);}
      if(g===2){r(ox+7*s,oy-s,s,9*s,c);r(ox+8*s,oy-s,s,2*s,c);}
    }
    function badge(x,y,i,g=0,size=1,on=true){
      const rr=7*size;
      disk(x,y,rr+1,on?brass:pewter,black);
      ring(x,y,rr,on?paper:mist,1,Math.PI,TAU);
      disk(x,y,rr-1,on?colors[i]:ink);
      seal(x,y,i,g,size,on?cream:steel);
    }
    function lantern(x,y,s=1,on=true){
      const top=y-12*s;
      if(on)halo(x,y-5*s,10*s);
      r(x-s,top,2*s,3*s,ink);
      box(x-3*s,y-9*s,7*s,9*s,on?gold:steel,black,on?lemon:mist);
      r(x-s,y-7*s,2*s,5*s,on?shine:slate);
      r(x-4*s,y-10*s,9*s,2*s,ink);r(x-3*s,y-10*s,5*s,1,brass);
      r(x-4*s,y-s,9*s,2*s,ink);r(x-2*s,y+1,5*s,1,brass);
    }
    function gear(x,y,R,angle=0,c=brass,teeth=10,spokes=5){
      const radius=R*.85;
      for(let j=0;j<teeth;j++){
        const a=angle+j*TAU/teeth,q=R*.10;
        const v=(u,p)=>point(x,y,u,p,a);
        f([v(radius-2,-q),v(R+1,-q),v(R+1,q),v(radius-2,q)],ink);
        f([v(radius-1,-q+1),v(R,-q+1),v(R,q-1),v(radius-1,q-1)],c);
      }
      for(let j=0;j<spokes;j++){
        const [a,b]=ray(x,y,radius-1,angle+j*TAU/spokes);
        line(x-1,y-1,a-1,b-1,ink,3);line(x,y,a,b,c);
      }
      ring(x,y,radius,ink,2);ring(x,y,radius-1,c,2);ring(x,y,radius-2,paper,1,Math.PI,TAU);
      disk(x,y,Math.max(2,R*.19),c,black);disk(x,y,1,paper);
    }
    function wheel(x,y,R,angle=0,on=false,glow=0){
      const rail=Math.max(2,Math.round(R*.065));
      const pt=(j,k=1)=>ray(x,y,R*k,angle+j*TAU/12);
      for(let j=0;j<12;j++){
        const [u,v]=pt(j,.98),[ax,ay]=pt(j,.45),[bx,by]=pt(j+1,.9);
        line(ax,ay,bx,by,brown,Math.max(1,rail-1));
        line(x-1,y,u-1,v,black,rail+2);line(x,y,u,v,clay,rail);
        line(x,y,u,v,brass);
      }
      for(const k of [.48,.91,.99]){
        const l=R*k;
        ring(x,y,l,black,rail+1);ring(x,y,l-.5,clay,rail);ring(x,y,l,peach);
      }
      for(let j=0;j<12;j++){
        const [u,v]=pt(j),a=angle+j*TAU/12;
        const blade=(b,t)=>point(u,v,R*b,R*t,a);
        f([blade(-.07,-.13),blade(.11,-.13),blade(.11,.13),blade(-.07,.13)],black);
        f([blade(-.04,-.11),blade(.08,-.11),blade(.08,.11),blade(-.04,.11)],j%3?wood:rust);
        line(...blade(.08,-.11),...blade(.08,.11),orange,1);
        if(on&&j<glow){
          halo(u,v,R*.17);disk(u,v,Math.max(1,R*.046),gold);r(u,v,1,1,shine);
        }else r(u,v,2,2,brass);
      }
      disk(x,y,R*.16,wood,black);disk(x,y,R*.115,brass,ink);
      disk(x,y,R*.055,ink);r(x-1,y-2,2,1,shine);
    }
    function bike(x,y,R=10,angle=0,col=red,load=false,ride=false){
      const L=x-R*1.65,F=x+R*1.65,U=x-.52*R,V=x+.96*R;
      for(const u of [L,F]){
        for(let i=0;i<8;i++)line(u,y,...ray(u,y,R-1,angle+i*TAU/8),steel);
        ring(u,y,R,black,2);ring(u,y,R-1,pewter);
        ring(u,y,R-2,mist,1,-Math.PI,0);disk(u,y,1,cream,ink);
      }
      for(const [u,v,a,b] of [[L,y,U,y-1.3*R],[L,y,x,y],[x,y,U,y-1.45*R],[x,y,V,y-R],[U,y-R,V,y-R],[F,y,V-.2*R,y-1.52*R]]){
        line(u-1,v-1,a-1,b-1,ink,3);line(u,v,a,b,col);
      }
      box(U-.46*R,y-1.64*R,R,3,brown,ink,peach);line(V-.23*R,y-1.54*R,V+.3*R,y-1.54*R,ink,2);
      line(x,y,...ray(x,y,R*.38,angle*2),cream,2);
      const [u,v]=ray(F,y,R,angle+Math.PI/2);disk(u,v,1,lemon);
      if(load){
        box(L-.72*R,y-2.04*R,R*1.3,R*.98,brass,brown,paper);r(L-1,y-1.96*R,2,R*.85,paper);
      }
      if(ride){
        line(U,y-1.5*R,V-.6*R,y-1.25*R,ink,3);
        line(U,y-1.4*R,...ray(x,y,R*.38,angle*2),ink,3);
        line(U-1,y-1.5*R,U+.1*R,y-2.47*R,brick,5);
        line(U,y-2.2*R,V-.23*R,y-1.5*R,orange,2);
        disk(U+.3*R,y-2.85*R,.39*R,peach,ink);
        r(U-.23*R,y-3.31*R,R,3,teal);r(U+.6*R,y-2.92*R,1,1,black);
      }
    }
    function walker(x,y,k,col,pose=0,dir=1,large=1){
      const actor=k?FarmMeasureCast.actor(k):null,a=actor?.appearance;
      const hair=a?.hairColor||brown,skin=a?.skin||peach,top=col||a?.shirtColor||red;
      const pants=a?.pantsColor||dusk,long=actor?.sex==='Female'&&a.hair%3!==1;
      const px=(u,v,cw,ch,c)=>r(x+(dir<0?-u-cw:u)*large,y+v*large,cw*large,ch*large,c);
      const phase=pose?Math.round(Math.sin(pose*Math.PI/2)*2):0,b=phase?1:0;
      px(-4,-7,8,4,ink);
      for(const j of [-1,1]){
        px((j<0?-3:0)+j*phase,-5,3,4,pants);
        px((j<0?-3:0)+j*phase,-2,4,2,black);
      }
      px(-4,-14-b,8,9,ink);px(-3,-13-b,6,7,top);px(0,-11-b,1,4,cream);
      px(-5-phase,-12-b,3,5,ink);px(-4-phase,-12-b,2,4,top);
      px(-4-phase,-8-b,2,2,skin);px(3+phase,-11-b,2,5,top);px(3+phase,-7-b,2,2,skin);
      px(-4,-20-b,9,7,ink);px(-3,-19-b,7,6,skin);px(-3,-21-b,6,3,hair);
      px(-5,-19-b,8,3,hair);px(-4,-16-b,2,long?6:2,hair);
      px(2,-16-b,1,2,black);px(4,-15-b,1,1,skin);px(1,-13-b,2,1,rust);
      if(a?.glasses)px(1,-17-b,4,1,ink);
      if(a?.hat){px(-4,-22-b,8,2,a.hatColor||teal);px(-5,-20-b,11,1,ink);}
    }
    return {d,w,h,n,r,e,f,line,text,fade,box,disk,ring,stripe,star,halo,board,tag,arrow,seal,badge,lantern,gear,wheel,bike,walker};
  }

  function sky(a,s,bottom=72,lights=21){
    const {r,e,w,n,fade,star,disk}=a,p=S.watch(s),cloud=S.weather(s)===2||S.weather(s)===5;
    const colors=p===0?[dusk,violet,'#bf7091',rose,peach,gold]:p===1?[ink,dusk,delft,violet,'#cd6e96']:
      [black,'#192245',ink,'#233162',dusk,slate];
    const m=clampPos(Math.floor(w*(.18+.067*p)),19,w-19);
    fade(0,bottom,colors);
    for(let i=0;i<lights;i++){
      const x=N(i,51)%w,y=3+N(i,71)%Math.max(1,bottom-12);
      if((i+n)%23===0)star(x,y);else r(x,y,1,1,i%3?mist:paper);
    }
    const R=w>250?14:8,y=Math.floor(bottom*(.4-.023*p))+3;
    disk(m,y,R+6,'#ffe7a816');disk(m,y,R+2,'#ffe7a835');disk(m,y,R,lemon);
    if(p>0)disk(m+R*.4,y-R*.22,R*.83,p===1?dusk:ink);
    if(cloud||p<3)for(let i=0;i<4;i++){
      const x=(N(i,82)%w+n+i*17)%(w+85)-35,v=bottom*.4+N(i,6)%(bottom/4|0);
      const c=cloud?'#aec0d730':'#ffdab647';
      e(x,v,29,3,c);e(x-12,v-3,12,3,c);r(x-26,v+2,63,1,c);
    }
  }
  const clampPos=M.clamp;
  function buildings(a,s,y,start=0,end=a.w,scale=1){
    const {r,box}=a;
    for(let x=start-2;x<end;){
      const height=(8+N(x,y)%21)*scale,bw=(11+N(x,y,2)%14)*scale;
      const top=y-height,bg=N(x,y)%2?dusk:pool;
      r(x,top,bw,height,bg);r(x-1,top-1,bw+2,2,ink);
      r(x+3,top-6,4,5,bg);
      if(N(x,y)%3===0){r(x+bw-5,top-9,1,9,ink);r(x+bw-5,top-9,1,1,orange);}
      for(let u=2;u<bw-3;u+=5)for(let v=4;v<height-2;v+=6){
        const color=N(x+u,v)%3===0?S.watch(s)>4?brass:gold:ink;
        r(x+u,top+v,2,3,color);
      }
      x+=Math.floor(bw+1);
    }
    box(start,y-3,end-start,4,pewter,black,steel);
  }
  function canal(a,s,y,h=a.h-y){
    const {r,w,n}=a;
    r(0,y,w,h,water);
    for(let i=1;i<h;i+=2){
      const c=i%4===1?sea:pool;
      r(0,y+i,w,1,c);
      for(let j=0;j<w+27;j+=33){
        const x=j-14+N(j,i)%17+Math.floor(6*Math.sin(.33*n+.2*i));
        r(x,y+i,4+N(i,j)%12,1,j%2?teal:wave);
      }
    }
    for(let i=0;i<7;i++){
      const x=(i+.5)*w/7,c=(i<S.lampsOn(s)?gold:i%2?orange:mint);
      for(let v=1;v<h;v+=3){
        const l=1+N(v,i)%10,u=x+4*Math.sin(n*.3+v*.67+i);
        if(N(i,v)%4)r(u-l/2,y+v,l,1,c);
      }
    }
    r(0,y,w,3,'#13183195');
  }
  function arch(a,x,y,R,height,masonry,trim,glass=water){
    // An arched opening with a brass rim and a flat sill.
    const {r,e,line}=a,top=y-height+R;
    for(const [k,c] of [[3,ink],[2,masonry],[1,trim],[0,glass]]){
      e(x,top,R+k,R+k,c);r(x-R-k,top,2*(R+k)+1,y-top,c);
    }
    r(x-R-4,y,2*R+9,2,ink);r(x-R-4,y-1,2*R+9,1,trim);
    line(x,top-R+1,x,y-1,ink);
    r(x-R,top,2*R+1,2,ink);
    for(const v of [-1,1])line(x,top,x+v*R*.72,top-R*.72,ink);
  }
  function dome(a,x,y,R,color=teal){
    const {r,e,box,ring,line,disk}=a;
    r(x-1,y-R-8,2,9,ink);disk(x,y-R-8,1,gold,brass);
    e(x,y,R+1,R,black);e(x,y,R,R-1,color);
    for(let k=-2;k<=2;k++){
      const top=y-R+2,u=x+k*R*.4;
      line(x,top,u,y-R*.57,mint);line(u,y-R*.57,u,y,ink);
    }
    ring(x,y,R,brass,1,Math.PI,TAU);
    r(x-R-1,y,2*R+3,R,ink);
    for(let i=0;i<5;i++){
      const u=x-R+2+i*(2*R-3)/5;
      box(u,y+3,Math.max(3,R*.29),R*.7,i%2?paper:brass,brown,gold);
    }
    box(x-R-3,y-1,2*R+7,4,brown,ink,brass);
    box(x-R-3,y+R,2*R+7,4,brown,ink,brass);
  }
  function tram(a,x,y,n=2){
    const {r,box,disk,line}=a;
    for(let i=0;i<n;i++){
      const u=x-i*31;
      line(u-21,y-13,u-16,y-17,ink);line(u-16,y-17,u-10,y-13,ink);
      r(u-19,y-18,8,1,ink);
      box(u-30,y-13,30,11,i%2?teal:red,black,paper);
      for(let j=0;j<5;j++)r(u-27+j*5,y-10,4,4,j===2?peach:lemon);
      r(u-30,y-5,30,1,brass);r(u-31,y-14,31,2,ink);
      for(const v of [-25,-7])disk(u+v,y-2,1,pewter,black);
    }
    r(x-1,y-6,2,2,shine);r(x-n*31+1,y-6,1,2,orange);
  }
  function skyline(a,s,k){
    const {d,w,h,n,r,e,f,box,disk,line,lantern,tag,wheel}=a;
    const y=h-27,rods=y-21;
    sky(a,s,y,39);buildings(a,s,rods+3,0,w);
    canal(a,s,y-1);
    for(let x=-2;x<w+41;x+=40){
      r(x-3,rods,8,27,black);r(x-2,rods,5,26,brown);r(x-2,rods,2,26,clay);
      r(x-6,y-1,14,3,ink);
      r(x-4,rods,10,6,ink);line(x,rods+14,x+14,rods,ink,3);line(x,rods+14,x-14,rods,ink,3);
    }
    box(-2,rods-3,w+4,5,brown,black,brass);
    r(0,rods-21,w,1,ink);
    tram(a,(n*2)%(w+104)-12,rods-3);
    for(let x=23;x<w;x+=63){r(x,rods-24,2,22,black);r(x-3,rods-23,8,1,black);}
    box(44,rods-4,87,38,rust,black,peach);
    dome(a,87,rods-23,20);
    for(const x of [49,118]){
      box(x,rods-12,12,38,clay,brown,brass);
      r(x+3,rods-41,6,29,rust);r(x+4,rods-41,2,29,clay);
      r(x+1,rods-43,10,3,ink);
      for(let i=0;i<4;i++){
        const v=(i*6+n)%22;
        e(x+6-v*.4,rods-42-v,4+i,3,'#ffecdf2b');
      }
    }
    for(let i=0;i<5;i++){
      const x=61+i*13;
      arch(a,x,y+1,4,21,clay,paper,i<Math.ceil(S.lampsOn(s)*5/7)?gold:sea);
    }
    box(37,y-1,101,5,wood,black,brass);
    for(let i=0;i<7;i++)lantern(51+i*12,rods-1,1,!!S.complete(s,i));
    const spinning=S.canRide(s)||k==='arrival';
    const R=27,cx=w-43,cy=y-9;
    line(cx-20,y+2,cx,cy,ink,4);line(cx+20,y+2,cx,cy,ink,4);
    wheel(cx,cy,R,n*(spinning ? .035 : .003),true,S.lampsOn(s));
    if(spinning)for(let i=0;i<14;i++){
      const px=(n+i*4)%16,py=(i*7+n*2)%16;
      r(cx+24+px/2,y-10+py,2,2,foam);
    }
    for(let x=-5;x<w;x+=34){
      box(x,h-13,8,18,brown,ink,clay);r(x+2,h-10,2,6,wood);r(x-2,h-13,11,3,ink);
    }
    r(0,h-8,w,4,ink);r(0,h-8,w,1,clay);
    if(k==='arrival')tag(88,y+7,'NIGHT SCHOOL',pool);
  }
  function bench(a,s,i){
    const {box,r,w,h,n,disk,line,e,gear,seal,badge,tag}=a;
    a.fade(0,h,[dusk,pool,water,sea]);
    for(let y=-12;y<h;y+=13)for(let x=-8;x<w;x+=13){
      r(x,y,13,1,'#bdd3eb2d');r(x,y,1,13,'#bdd3eb2d');
      if((x+y)%3===0)r(x+6,y+6,1,1,'#bdd3eb2d');
    }
    for(let j=0;j<3;j++){
      const u=21+j*79;
      a.line(u,-2,u,26,black,2);a.lantern(u,29,1.36,true);
    }
    box(6,h-24,w-12,19,wood,black,brass);
    r(9,h-17,w-18,2,brown);r(9,h-12,w-18,1,clay);
    for(const x of [8,w-20])box(x,h-8,12,12,brown,ink,clay);
    const x=Math.floor(w/2),y=h-24;
    device(a,i,x,y,1.4,true);
  }

  function device(a,i,x,y,s=1,on=false){
    const {d,r,e,f,line,ring,disk,box,bike,n,gear}=a;
    d.save();d.translate(Math.round(x),Math.round(y));d.scale(s,s);
    const t=on?n:0;
    if(i===0){
      for(let k=0;k<12;k++)for(const dy of [0,10]){
        const u=-31+k*5;
        box(u,dy-22,6,10,dy?sandstone:brass,brown,dy?cream:peach);
        if(k%3===0&&dy===0||k%2===0&&dy===10)r(u+2,dy-19,2,4,dy?sea:brick);
      }
      for(let i=0;i<2;i++){
        const px=i?27:-29;
        r(px,-34,2,30,ink);r(px-2,-34,6,2,gold);
        f([[px+1,-32],[px+9,-29],[px+1,-26]],i?teal:red);
      }
      const stride=(u,v,c)=>{
        box(u,v,7,10,c,ink,paper);box(u,v+6,12,5,c,ink);
        r(u-1,v+11,14,2,black);r(u+3,v+3,3,1,cream);
      };
      stride(-16,-34+Math.sin(t*.6)*2,red);stride(1,-33-Math.sin(t*.6)*2,teal);
    }else if(i===1){
      bike(0,-13,11,t*.32,red,true);
      box(-33,-2,66,3,clay,ink,peach);r(-3,-9,5,6,brass);
    }else if(i===2){
      const unit=(x,y)=>{
        box(x,y-14,19,14,clay,brown,brass);
        box(x-1,y-16,21,5,paper,ink,cream);e(x+8,y-14,6,2,mist);e(x+8,y-15,5,1,cream);
        for(let j=0;j<3;j++){
          box(x+2+j*5,y-11,5,8+Math.round(Math.sin(t*.3+j)),j===1?peach:foam,ink,cream);
        }
      };
      unit(-19,-13);unit(0,-13);unit(-9,0);unit(10,0);unit(-28,0);
    }else if(i===3){
      f([[-23,-2],[-16,-38],[24,-3]],ink);f([[-20,-4],[-16,-34],[19,-4]],rust);
      f([[-17,-6],[-14,-29],[13,-6]],pool);
      for(let u=-13;u<11;u+=4)line(u,-6,u+Math.sin(t*.4+u),-16+u*.8,cream);
      box(-24,-4,51,5,brass,ink,gold);disk(-16,-38,2,gold,brown);
      e(28,-19,3,2,lemon);r(30,-29,1,9,lemon);line(31,-29,35,-26,lemon);
    }else if(i===4){
      box(-19,-36,38,4,brass,ink,paper);
      r(-18,-32,2,32,ink);r(16,-32,2,32,ink);
      for(const p of [-1,1]){
        gear(p*11,-32,7,t*.15,brass,7,3);
        const dy=-12+p*7*Math.sin(t*.15);
        r(p*10,-28,1,dy+28,paper);box(p*10-7,dy-3,15,8,p<0?red:blue,black,peach);r(p*10-4,dy-1,8,2,cream);
      }
      box(-21,-3,42,4,brown,ink,brass);
    }else if(i===5){
      box(-24,-25,48,25,sea,ink,mint);r(-21,-21,42,16,pool);
      const wt=7+4*Math.sin(t*.15);r(-21,-4-wt,42,wt,wave);r(-21,-5-wt,42,2,foam);
      for(let v=-20;v<-2;v+=3)r(-22,v,v%2?6:3,1,paper);
      box(-10,-33,22,4,clay,ink,brass);
      for(let j=0;j<5;j++)r(-8+j*4,-28+(j*9+t)%13,1,5,mint);
    }else{
      const turns=t*.1;
      gear(-13,-12,12,turns,brass,10,5);gear(8,-18,12,-turns,brass,10,5);gear(-7,-30,8,-turns*1.5,teal,7,4);
      line(-14,-38,10,-30,brown,2);line(-15,-23,5,-7,brown,2);
    }
    d.restore();
  }
  const sandstone='#edbf8b';
  function pair(a,s,p){
    const {n,r,w,h,walker,lantern,e,box}=a,x=w/2|0,y=h-16;
    const i=p.i??0,pair=p.people||S.tools[i].pair;
    a.fade(0,h,[ink,dusk,delft,sea]);
    const dy=y-18;
    box(-2,dy,w+4,h-dy+2,wood,black,clay);
    for(let j=dy+4;j<h;j+=5)r(0,j,w,1,brown);
    for(let j=0;j<3;j++){
      const u=x+(j-1)*65;
      arch(a,u,dy-5,22,dy-15,clay,brass,pool);
      for(let k=0;k<11;k++)r(u-15+N(k,j)%29,26+N(k,8)%Math.max(4,dy-37),1,1,k%2?lemon:mist);
      if(j)lantern(u-32,dy-17,1.27);
    }
    if(p.table!==false){
      box(x-35,y-14,70,15,brown,ink,brass);box(x-38,y-17,76,6,clay,ink,peach);
      device(a,i,x,y-17,1.2,!!S.complete(s,i)||p.kind==='case');
    }
    pair.forEach((k,j)=>{
      const u=pair.length===1?x-57:x+(j?61:-61);
      e(u,y,13,3,ink);walker(u,y,k,null,0,j?-1:1,2);
    });
    const steam=Math.floor(n/4)%3;
    box(x+32,y-22,6,5,foam,ink,cream);a.r(x+37,y-20,3,2,foam);
    for(let k=0;k<3;k++)r(x+33+((k+steam)%3),y-25-k*3,1,2,'#fff3dbad');
  }
  function museum(a,s,p){
    const {r,w,h,n,box,disk,line,seal,badge}=a;
    a.fade(0,h,[pool,ink,dusk,pool]);
    for(let k=0;k<15;k++)r(0,k*8,w,1,'#07163466');
    const x=w/2|0;
    box(8,3,w-16,h-7,wood,black,brass);
    box(12,7,w-24,h-15,ink,brown,brass);
    if(p.kind==='name'){
      const i=p.i,g=p.g??s.learn[i]?.glyph??0;
      for(let j=0;j<3;j++){
        const u=x+(j-1)*53,v=h/2|0;
        if(g===j){a.halo(u,v,36);a.star(u+18,v-19);}
        badge(u,v,i,j,g===j?3:2);
      }
      return;
    }
    for(let i=0;i<7;i++){
      const u=i<4?x+(i-1.5)*44:x+(i-5)*44,v=i<4?29:h-29;
      const got=p.kind==='wall'?s.wrong[i]:s.learn[i];
      if(got){
        if(p.kind==='wall'){disk(u,v,15,colors[i],black);seal(u,v,i,0,2);line(u-11,v+11,u+11,v-11,red,2);}
        else badge(u,v,i,got.glyph,2);
      }else badge(u,v,i,0,2,false);
      if(S.complete(s,i)&&p.kind!=='wall')a.star(u+15,v+9,lemon,S.complete(s,i)+1);
    }
  }
  function atlas(a,s,here){
    const {r,h,w,box,board,line,disk,badge,star,tag}=a,x=w/2|0;
    a.fade(0,h,[dusk,pool,ink]);
    board(7,2,w-14,h-8,paper);
    for(let i=0;i<9;i++){
      const dx=(i%3-1)*59,dy=(Math.floor(i/3)-1)*37;
      const u=x+dx,v=(h>>1)+dy-4,k=S.floor[i],j=S.bench(k);
      if(i%3<2)line(u+4,v,u+51,v,brass,3);
      if(i<6)line(u,v+8,u,v+31,brass,3);
      if(j>=0)badge(u,v,j,s.learn[j]?.glyph??0,1,!!s.learn[j]);
      else if(i===4){disk(u,v,8,rust,ink);a.lantern(u,v+5);}
      else a.wheel(u,v,8,a.n*.05,true,S.lampsOn(s));
      a.text(u,v+11,S.houses[k][1],ink);
      if(here===k){
        a.arrow(u-14,v,0,ink,4);a.arrow(u-15,v,0,red,3);
      }
      if(j>=0&&S.complete(s,j))star(u+12,v-3,orange,3);
    }
    if(S.openBath(s))a.star(x+14,(h>>1)+29,red,3);
  }
  function desk(a,s,p){
    const {r,e,w,h,n,line,box,board,badge,seal,lantern}=a,x=w/2|0;
    r(0,0,w,h,brown);
    for(let y=2;y<h;y+=11){r(0,y,w,9,wood);r(0,y,w,1,clay);}
    lantern(19,54,2.7);
    board(39,12,w-71,h-24,cream);
    for(let i=0;i<6;i++){
      const y=23+i*10;
      r(50,y,w-93,1,mist);r(57,y-3,Math.max(6,N(i,54)%(w-109)),1,steel);
    }
    r(w-20,15,5,h-36,orange);r(w-18,15,2,h-36,gold);
    box(w-21,11,7,7,red,ink,brass);a.f([[w-20,h-21],[w-15,h-21],[w-18,h-15]],paper);
    r(w-18,h-17,1,2,ink);
    if(p.i!=null)badge(w-58,h-31,p.i,s.learn[p.i]?.glyph??0,2,true);
    else{
      e(x+26,h-34,19,9,clay);e(x+26,h-36,19,9,teal);
      box(x+13,h-48,25,14,paper,brown,cream);e(x+25,h-48,12,4,cream);e(x+25,h-48,10,3,wood);
      for(let j=0;j<8;j++)r(x+25+Math.round(Math.sin((j+n)*.56)*3),h-53-j*2,1,1,shine);
    }
  }
  function paint(base,s,p,n){
    const a=kit(base,n);
    if(p.custom)return p.custom(a,s,p,n);
    if(p.kind==='bench')return bench(a,s,p.i);
    if(p.kind==='map')return atlas(a,s,p.k);
    if(['case','pair','person'].includes(p.kind))return pair(a,s,p);
    if(['name','wall','tools'].includes(p.kind))return museum(a,s,p);
    if(p.kind==='note')return desk(a,s,p);
    return skyline(a,s,p.kind);
  }
  return {palette,colors,bright,TAU,ray,point,seals,kit,sky,buildings,canal,arch,dome,tram,skyline,bench,device,pair,
    museum,atlas,desk,paint};
})();
