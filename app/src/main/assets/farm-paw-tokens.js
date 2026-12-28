/* Moving cast, shadows and mechanisms. The static picture is sufficient
   to play. In motion, old and new positions are separated by a short arc. */
'use strict';
window.FarmPawTokens=(()=>{
  const A=FarmPawPaint,T=FarmPawStages,B=FarmPawBoards,M=FarmPawModel;
  const {X,Y}=B;
  const {night,black,wine,brick,red,vermilion,blush,ink,navy,slate,lavender,silk,mauve,plum,rain,sea,sky,pale,glass,
    teal,pool,fir,leaf,jade,mint,lime,aqua,wood,cocoa,oak,clay,honey,rust,amber,peach,gold,lemon,butter,milk,white}=A.p;
  const mix=(x,y,t)=>Math.round(x*(1-t)+y*t);
  function badge(a,x,y,c=gold){
    const {r,e,star,glow,n}=a;
    y-=n%16<8?0:1;
    glow(x,y,c);e(x,y,5,5,night);star(x,y,c,3);r(x,y,1,1,milk);
  }
  function arrow(a,x,y,d,c=gold){
    const {f,r}=a;
    f([[x+d*5,y],[x,y-4],[x,y+4]],c);r(x+(d<0?0:-4),y-1,5,2,c);
  }
  function gate(a,open){
    const {r,box}=a;
    for(const x of [95,125]){
      box(x,4,5,open?7:30,open?jade:brick,night,open?mint:blush);
      if(!open)for(let j=0;j<4;j++)r(x+1,6+7*j,3,3,honey);
    }
  }
  function cups(a,g,s){
    const {r,e,cup,plant,star}=a;
    for(const p of [1,5]){
      if(s.taken&&p===g.spare)continue;
      const x=X(p);
      r(x-9,99,19,3,clay);e(x,97,10,4,night+'64');
      cup(x,100,p===1?sky:red,p!==g.spare);
      if(p===g.spare){star(x-8,92,pale,1);star(x+7,87,milk,1);}
    }
    if(s.done)cup(121,62,g.b?red:sky,true);
  }
  function tubes(a,g,s,o,t){
    const {r,e,f,box,ring,human,line,n}=a;
    gate(a,s.latched);
    ring(112,20);
    r(111,18,2,14,gold);r(112,28,3,4,vermilion);
    box(36,97,25,5,s.latched?jade:amber,night,s.latched?mint:lemon);
    e(X(s.aim),77,3,1,s.latched?mint:gold);
    const walking=s.x!==o.x&&t<1;
    human('eli',mix(X(o.x),X(s.x),t),98,{face:s.x>s.aim?-1:1,walk:walking,wave:s.latched});
    const x=X(g.horn(s.c));
    line(X(s.c),63,x,76,pale+'c9');
    f([[x-3,78],[x+4,78],[x,81]],pale);
    if(s.done)for(const j of [-1,1])line(112+j*6,14,112+j*11,10,lemon);
  }
  function bus(a,g,s,o,t){
    const {r,e,f,box,pages,human,n}=a;
    for(const x of [48,176]){
      r(x-13,65,26,11,night);r(x-9,66,18,7,x===48?sea:red);
      f([[x-5,68],[x+5,68],[x,73]],milk);
      r(x-6,100,13,3,x===48?sky:blush);
      r(x-1,76,3,2,butter);
    }
    human('kira',34,67,{wave:!s.loaded});
    human('tracy',189,67,{face:-1,wave:!!s.loaded});
    const ride=x=>{
      box(x-14,79,29,19,leaf,night,mint);
      box(x-12,82,25,10,sea,night,pale);
      for(const i of [-5,3])r(x+i,83,2,8,night);
      r(x-13,93,27,2,gold);
      r(x+(g.b?-13:11),92,3,2,milk);
      r(x-9,79,18,2,clay);
      for(const i of [-9,8]){
        e(x+i,98,3,3,night);e(x+i,98,1,1,silk);
      }
      if(s.loaded&&!s.done){
        pages(x-7,81,14,red);r(x,77,2,5,gold);
      }
      arrow(a,x,86,g.pace);
    };
    let x=mix(X(o.x),X(s.x),t);
    if(Math.abs(s.x-o.x)>1){
      x=X(o.x)+t*32*g.pace;
      ride(x-g.pace*224);
    }
    ride(x);
    if(!s.loaded)pages(41,65,15,red);
    if(s.done)pages(177,54,15,red);
  }
  function pane(a,g,s){
    const {r,e,f,line,box,star,glow,n}=a;
    const path=g.beam(s),active=path.map(p=>p.pos);
    const y=p=>Y(p)-14;
    const source=path[0].pos;
    glow(X(source),y(source),gold,15);
    e(X(source),y(source),6,7,wine);e(X(source),y(source),4,5,amber);
    for(const {pos,dir} of path){
      if(pos===17)break;
      const x=X(pos),z=y(pos);
      const dx=[0,32,0,-32][dir],dy=[-34,0,34,0][dir];
      line(x-1,z-1,x+dx-1,z+dy-1,amber,3);
      line(x,z,x+dx,z+dy,lemon);
      r(x+dx*((n%12)/12),z+dy*((n%12)/12),2,2,white);
    }
    g.mirrors.forEach((p,i)=>{
      const x=X(p),z=y(p),d=g.up(s,i)?1:-1;
      line(x-8,z+6*d,x+5,z-7*d,night,4);
      line(x-7,z+6*d+1,x+6,z-7*d+1,sky,2);
      line(x-6,z+6*d,x+6,z-6*d,glass);
      r(x-3,z+9,8,2,cocoa);r(x,z+8,2,4,gold);
      if(active.includes(p))star(x,z,white,2);
    });
    if(s.done){
      r(102,8,21,15,sky);
      f([[103,22],[114,13],[122,23]],navy);star(109,13,lemon,2);
    }
  }
  function rail(a,g,s,o,t){
    const {r,e,f,line,box,lamp,glow}=a;
    const x=mix(X(g.platform(o)),X(g.platform(s)),t);
    box(x-15,62,31,8,red,night,butter);
    for(const q of [-10,10]){
      e(x+q,71,3,3,night);r(x+q-1,70,2,2,clay);
      r(x+q,47,2,17,night);r(x+q,48,1,16,honey);
    }
    r(x-13,46,28,3,brick);
    r(x-12,46,26,1,gold);
    r(x-7,65,15,2,lemon);
    const nextX=g.platform({x:(s.x+(g.b?7:1))%8});
    arrow(a,x,79,Math.sign(nextX-g.platform(s)));
    if(!s.lamp){
      r(112,34,1,10,night);
      lamp(112,47);
    }
    if(s.done){r(121,0,1,16,night);lamp(121,14);}
  }
  function shadow(a,g,s,o,t){
    const {r,e,f,line,box,chair,n}=a;
    const u=mix(X(g.spot(o)),X(g.spot(s)),t);
    for(const p of g.floor){
      if(!g.bright(p,g.spot(s)))continue;
      r(X(p)-14,Y(p)-26,29,24,gold+'41');
      r(X(p)-14,Y(p)-4,29,3,lemon+'7a');
    }
    // The cone moves by a bay. Copper dots above show the next three.
    f([[u-3,9],[u-44,98],[u+44,98],[u+3,9]],milk+'31');
    r(0,0,224,7,black);
    for(let i=0;i<7;i++){
      const x=X(i),now=Math.abs(i-g.spot(s))<2,next=Math.abs(i-g.future(s))<2;
      if(now)r(x-12,5,24,2,gold);
      e(x,2,2,2,next?lemon:slate);
    }
    e(u,9,5,3,night);r(u-4,9,9,3,lemon);
    box(198,78,21,22,red,night,butter);
    r(200,80,17,18,navy);
    if(!s.done){r(200,81,17,16,peach);e(209,89,5,5,lemon);}
    else for(let i=0;i<5;i++)r(200,81+3*i,17,2,rain);
    r(195,79,1,16,milk);r(194,93,3,4,red);
    e(16,100,11,3,red);e(16,99,9,2,blush);
  }
  function seat(a,g,s,o,t){
    const {r,e,box,chair,line}=a;
    gate(a,s.x===g.mark);
    r(112,7,1,22,lemon);r(111,26,3,5,vermilion);
    const mx=X(g.mark),x=mix(X(o.x),X(s.x),t);
    box(mx-14,95,29,7,s.x===g.mark?jade:honey,night,s.x===g.mark?mint:lemon);
    for(let j=-10;j<13;j+=5)r(mx+j,97,2,4,night+'63');
    chair(x,99,red);
    for(const d of [-6,6]){e(x+d,99,3,3,night);e(x+d,99,1,1,silk);}
    line(x+5,92,x+11,91,lemon);
    r(x+10,92,3,4,amber);
  }
  function camera(a,g,s,o,t){
    const {r,e,f,box,star,glow,film,cat}=a;
    for(const p of [8,12]){
      const x=X(p),on=s.lit||s.c===p||s.ghost===p;
      box(x-12,61,25,7,on?jade:red,night,on?lime:blush);
      r(x-4,64,9,2,butter);
      glow(x,62,on?aqua:red,7);
    }
    box(100,84,25,17,night,black,honey);
    film(106,81,6);film(119,81,6);
    e(112,92,7,7,slate);e(112,92,5,5,ink);e(112,92,3,3,sea);
    r(110,89,2,2,white);r(120,85,3,3,s.lit?red:slate);
    if(!s.lit)for(const x of [97,126])box(x,77,3,25,red);
    else glow(121,86,vermilion,9);
    if(s.ghost>=7){
      cat(X(s.ghost)+(s.c===s.ghost?7:0),67,{ghost:true,turn:true,face:g.b?-1:1});
    }
    if(!s.lit){
      for(let j=1;j<4;j++){
        const u=s.tape[j];if(u<0)continue;
        const x=X(u)-8+j*4;
        r(x-1,45,5,5,night);e(x+1,47,j===1?2:1,j===1?2:1,j===1?glass:aqua);
      }
    }
  }
  function small(a,g,s,o,t){
    const {r,e,box,cat}=a;
    for(const [j,p] of [g.studio.bed,g.studio.nest].entries()){
      const x=X(p),y=Y(p),lit=j?s.x===p:s.c===p;
      const c=j?sky:gold;
      e(x,y-2,14,4,night);e(x,y-3,13,3,c);
      for(let k=-9;k<=9;k+=3)r(x+k,y-(j?4:5),1,j?1:5,night+'9d');
      if(lit)r(x-4,y+2,9,1,milk);
    }
    const x=mix(X(o.x),X(s.x),t)+(s.x===s.c?7:0);
    const y=mix(Y(o.x),Y(s.x),t)-2;
    cat(x,y,{walk:o.x!==s.x&&t<1,face:T.xs(s.x)>T.xs(s.c)?-1:1,blue:true,nap:!!s.done});
    if(!s.done){r(x-4,y-21,9,3,night);r(x-3,y-20,7,1,pale);}
  }

  const layers=[cups,tubes,bus,pane,rail,shadow,seat,camera,small];
  function print(a,g,s,opts={}){
    const {r,e,f,line,cat,star,glow,cup,n}=a;
    B.paint(a,g);
    const old=opts.old||s,t=opts.part??1,move=old.c!==s.c&&t<1;
    layers[g.i](a,g,s,old,t);
    const x=mix(X(old.c),X(s.c),t)-(g.i===8&&s.c===s.x?6:0),
      y=mix(Y(old.c),Y(s.c),t)-(move?Math.round(3*Math.sin(Math.PI*t)):0)-(g.i===4&&g.aboard(s)?4:0);
    if(!s.done&&!opts.plain){
      for(const p of g.points(s))badge(a,X(p)+(s.c===p||g.i===1?9:0),Y(p)-24,g.i===8&&p===g.studio.nest?pale:gold);
      if(opts.scent&&g.secret&&!s.secret){
        const p=g.secret[0];
        badge(a,X(p)-7,Y(p)-13,silk);
      }
      if(opts.scent){
        for(const k of M.ways){
          const at=M.next(g,s,k);
          if(at!==-1&&at!==s.c){
            e(X(at),Y(at)+3,4,2,black);r(X(at)-2,Y(at)+2,5,2,aqua);
          }
        }
      }
    }
    const action=opts.action||'';
    cat(x,y-1,{face:s.face,walk:move,turn:!!s.done||!!opts.pose,nap:(g.i===8&&!!s.done)||!!opts.nap,action});
    if(s.taken&&!s.done)cup(x+12*s.face,y-2,g.b?red:sky);
    if(g.i===4&&s.lamp&&!s.done){r(x+5,y-9,6,7,red);r(x+6,y-8,3,4,gold);}
    if(action==='m'&&!s.done)for(let j=0;j<2;j++){
      const dx=x+(x<184?7:-7)+j*4,dy=y-23-(j+n)%3;
      e(dx,dy,1,1,milk);r(dx+1,dy-4,1,4,milk);r(dx+2,dy-4,2,1,milk);
    }
    if(!s.done&&!opts.plain){
      f([[x-5,y-27],[x+6,y-27],[x,y-20]],night);
      f([[x-3,y-26],[x+4,y-26],[x,y-22]],lemon);
      r(x-4,y-28,9,1,amber);
    }
    if(opts.cursor!=null){
      const xx=X(opts.cursor),yy=Y(opts.cursor)-14;
      for(const u of [-1,1])for(const v of [-1,1]){
        line(xx+14*u,yy+15*v,xx+8*u,yy+15*v,lemon,2);
        line(xx+14*u,yy+15*v,xx+14*u,yy+9*v,lemon,2);
      }
    }
    if(s.done&&!opts.plain){
      const c=opts.now?gold:glass;
      for(let j=0;j<6;j++){
        const u=15+(j*53+n%6)%202,v=14+(39*j+n%12)%80;
        star(u,v,j%2?lemon:pale,1+j%2);
      }
      r(0,0,224,2,c);r(0,110,224,2,c);
      for(const u of [0,222])r(u,2,2,108,c);
      r(192,3,29,12,night);
      a.text(206,6,'CUT',c);
    }
    if(opts.tag){
      const y=g.i===5?100:1;
      r(1,y,13,10,night);a.text(7,y+2,opts.tag,g.b?pale:gold);
    }
  }
  function draw(base,g,s,n=0,options){
    print(A.kit(base,n),g,s,options);
  }
  return {badge,arrow,layers,print,draw};
})();
