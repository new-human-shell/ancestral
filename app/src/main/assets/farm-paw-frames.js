/* Original 7 × 4 photographs for the second projector. Both pages
   of each contact print are cut from actual rendered exposures. */
'use strict';
window.FarmPawFrames=(()=>{
  const O=FarmPawFocus,A=FarmPawPaint,B=FarmPawBoards,N=FarmArt.noise;
  const {night,black,wine,brick,red,vermilion,blush,ink,navy,slate,lavender,silk,mauve,plum,rain,sea,sky,pale,glass,
    teal,pool,fir,leaf,jade,mint,lime,aqua,wood,cocoa,oak,clay,honey,rust,amber,peach,gold,lemon,butter,milk,white}=A.p;
  const X=p=>16+32*O.x(p),Y=p=>16+32*O.y(p);
  function counter(a,t){
    const {r,e,f,line,box,air,city,plant,kettle,cat,lamp}=a;
    air(4,67,[142,24,21]);city(65,slate,25,24);
    r(0,0,42,64,wood);r(181,0,44,70,wood);
    for(const x of [36,63,99,128,159,180]){r(x,0,6,70,wine);r(x+1,0,1,69,honey);}
    r(40,22,142,4,wood);
    box(0,56,224,12,cocoa,night,honey);
    plant(33,56,2);plant(162,56);cat(99+4*t,56,{walk:true});
    B.panels(a,0,66,224,62,cocoa);
    r(0,78,224,11,oak);r(0,87,224,4,honey);r(0,90,224,4,night);
    for(let j=0;j<2;j++){
      box(4+j*111,98,102,28,wood,night,clay);
      box(8+j*111,102,94,20,cocoa,wood,honey);
      r(45+j*111,107,16,4,night);r(45+j*111,107,16,2,honey);
    }
    a.local(198,88,2,false,()=>kettle(0,0,glass,true));
    r(12,1,1,34,night);lamp(12,25);
    for(const x of [55,87,133])f([[x,26],[x+11,26],[x+24,86],[x+5,86]],butter+'19');
  }
  function library(a,t){
    const {r,e,f,line,box,air,city,chair}=a;
    air(2,121,[62,26,17]);city(118,mauve,47,4);
    for(const y of [1,65]){
      box(0,y,224,44,red,night,blush);
      for(let j=0;j<7;j++){
        const x=3+j*32;
        box(x,y+3,27,29,navy,black,pale);
        r(x+1,y+6,25,22,teal);
        f([[x+5,y+6],[x+13,y+6],[x+4,y+27],[x+2,y+27]],pale+'3e');
        r(x+8,y+16,2,14,night);
        r(x+8,y+23,15,4,rain);
      }
      r(0,y+35,224,4,lemon);
    }
    box(0,40,224,23,wine,night,gold);
    for(const x of [14,178]){
      e(x,112,15,15,night);e(x,112,9,9,slate);e(x,112,5,5,ink);
      line(x-5+t,107,x+5-t,117,lavender);
    }
    a.text(111,48,'THE LITTLE LIBRARY',butter);
    r(0,125,224,3,night);r(8+t*11,120,38,2,sky);
  }
  function landing(a,t){
    const {r,e,line,box,plant,pages}=a;
    B.panels(a,0,0,224,128,'#4d4865');
    for(const x of [5,75,144]){
      box(x,8,61,89,wine,night,peach);
      box(x+4,13,51,81,x===144?teal:wood,black,honey);
      for(let h=0;h<2;h++)box(x+11,21+h*34,37,30,x===144?pool:cocoa,night,clay);
      r(x+19,10,22,2,night);
      r(x+19,97,23,4,brick);
    }
    B.pane(a,17,19,33,40,2);
    plant(52,97,2);
    r(0,98,224,30,wine);r(0,98,224,2,honey);
    for(let j=0;j<5;j++){
      r(5+j*20,103+j*5,91,4,oak);r(4+j*20,103+j*5,90,1,peach);
    }
    for(let j=0;j<4;j++)pages(184,123-j*5,30,red);
  }
  function projector(a,t){
    const {r,f,e,line,box,film,air,city,cat}=a;
    air(0,82,[186,27,19]);city(84,slate,48,8);
    for(const x of [0,46,157,211]){r(x,0,10,101,wine);r(x+1,0,1,101,clay);}
    r(0,16,224,6,wood);r(0,78,224,51,navy);
    box(63,37,98,71,slate,night,lavender);
    box(67,65,91,39,ink,night,slate);
    for(let j=0;j<4;j++)r(72,70+j*6,24,2,black);
    e(144,88,10,10,slate);e(144,88,7,7,plum);e(144,88,3,3,white);
    box(43,74,22,13,slate,black,silk);
    f([[44,76],[0,54],[0,101],[44,85]],lemon+'33');
    line(80,38,144,38,night,2);line(80,59,144,59,night,2);
    r(0,107,224,21,wood);r(0,107,224,2,clay);
    film(189,98,19,lavender,t*.35);
    cat(21,106,{turn:true});
  }
  function wash(a,t){
    const {r,e,f,line,box,air,city,plant,cat}=a;
    air(4,84,[32,23,19]);city(84,rain,34,51);city(88,slate,21,3);
    r(0,76,224,52,clay);
    for(let j=0;j<8;j++)r(0,77+j*7,224,2,oak);
    for(const x of [8,199]){
      box(x,15,7,100,wood,night,honey);
      e(x+3,17,5,5,brick);
    }
    for(const y of [32,37])line(10,y,201,y,night);
    for(let j=0;j<6;j++){r(25+24*j,34,4,7,wood);r(26+24*j,34,1,6,peach);}
    plant(176,120,2);
    cat(84-t*3,111,{walk:true,face:-1});plant(11,121);
  }
  function pear(a,t){
    const {r,e,f,box,line,air,city,star}=a;
    air(2,115,[49,36,25]);city(121,slate,66,99,glass);
    box(120,28,95,81,wine,night,blush);
    B.pane(a,133,37,22,24,3);B.pane(a,168,37,34,24,2);
    for(const [x,y] of [[17,87],[90,94],[181,99],[36,36],[80,23],[145,13],[206,4]]){
      e(x,y,36,17,fir);e(x-9,y-8,23,14,leaf);
      for(let k=0;k<21;k++){
        const u=x+N(k,x)%57-30,v=y+N(y,k)%27-18;
        e(u,v,3,2,k%4===0?jade:k%2?leaf:fir);
        if(k%7===5)r(u,v,2,3,lime);
      }
    }
    line(83,129,71,48,wine,9);line(72,66,35,15,wine,6);
    line(73,61,201,16,wood,6);line(75,60,201,16,oak,2);
    line(12,90,207,90,wine,4);line(67,25,206,25,wood,3);
    line(67,24,206,24,clay);
    for(const [u,v] of [[23,53],[71,32],[189,44],[169,100],[11,13]]){
      e(u,v,4,5,mint);e(u,v+3,6,5,lime);r(u+1,v-8,1,5,wood);
    }
  }
  function chair(a,t){
    const {r,e,f,box,line,air,city,plant,lamp,kettle}=a;
    air(0,91,[167,28,21]);city(89,slate,46,31);city(90,navy,31,11);
    for(const x of [11,67,122,190]){
      r(x,0,7,90,night);r(x,0,2,88,mauve);
    }
    r(0,37,224,5,night);r(0,75,224,21,wood);
    r(0,75,224,1,honey);r(0,85,224,3,night);
    B.panels(a,0,96,224,33,ink);plant(203,75,2);
    a.local(171,116,3,true,()=>a.chair(0,0,vermilion));
    r(159,91,22,8,peach);
    for(let j=0;j<6;j++)r(159+j*4,91,1,7,rust);
    r(86,0,1,8,cocoa);line(86,7,77,10,honey);
    for(let j=0;j<6;j++)r(20+j*38,119,19,1,slate);
    r(28,0,2,23,wine);lamp(28,24,red);
  }
  const art=[counter,library,landing,projector,wash,pear,chair];

  function piece(a,v,t){
    const {r,e,f,line,box,star,glow,film,ring,cup,cat,human}=a;
    const x=X(v.p),y=Y(v.p);
    const lower=v.kind==='hand'&&(t===3||t===0);
    a.local(x,y+(lower?2:0),1,false,()=>{
      switch(v.kind){
        case 'cup':case 'red':
          a.local(0,8,1.5,v.kind==='red',()=>cup(0,0,v.kind==='cup'?glass:red,true));break;
        case 'post':case 'note':case 'diary':
          box(-12,-7,24,16,butter,night,milk);
          f([[-10,-5],[10,-5],[0,2]],clay);
          f([[-10,-6],[10,-6],[0,0]],milk);e(0,1,2,2,red);break;
        case 'bluebook':case 'redbook':
          box(-9,-10,19,23,v.kind==='redbook'?red:rain,night,white);
          r(-7,-8,2,19,night+'98');r(-3,-6,11,4,milk);
          r(-3,9,11,1,milk);star(2,3,lemon,2);break;
        case 'ad':case 'card':
          box(-13,-8,27,17,teal,night,butter);
          a.text(0,-2,v.kind==='ad'?'BEST':'END',milk);break;
        case 'zip':
          r(-10,-13,20,27,navy);r(-5,-13,3,20,honey);
          a.local(1,6,1.5,false,()=>ring(0,0));break;
        case 'bell':
          e(0,0,12,12,wood);e(0,0,10,10,brick);a.local(0,7,1.6,false,()=>ring(0,0));break;
        case 'lock':
          box(-7,-11,15,23,night,clay,honey);e(0,-4,4,4,honey);r(0,2,2,6,gold);break;
        case 'eli':case 'jing':human(v.kind,0,12,{face:1,walk:true});break;
        case 'spool':film(0,0,13,x<100?peach:pale,.31*t);break;
        case 'finger':case 'hand':
          f([[-13,12],[-10,0],[-5,-5],[5,3],[1,13]],plum);
          e(-1,0,6,6,blush);if(lower){
            line(-3,-2,1,-6,blush,3);line(0,-3,6,-5,peach,3);
            line(3,-2,8,-3,blush,3);line(4,3,9,3,blush,3);
            line(7,-2,14,-1,amber);line(14,-1,15,9,peach);
          }else{
            line(-4,-2,-3,-10,blush,3);line(0,-3,1,-12,peach,3);line(3,-2,6,-10,blush,3);
            line(4,3,10,-1,blush,3);
          }
          r(-6,0,9,1,peach);
          break;
        case 'sock':case 'shade':{
          const c=v.kind==='sock'?red:navy;
          box(-5,-10,10,18,c,night,v.kind==='sock'?milk:ink);
          box(-10,2,15,8,c,night);r(-3,-3,6,9,c);
          if(v.kind==='sock'){r(-6,-9,12,4,milk);r(-2,-14,3,8,clay);r(-9,4,4,5,blush);}
          break;
        }
        case 'wash':
          f([[-11,-10],[10,-10],[12,10],[-7,12]],milk);
          r(-9,-9,18,3,sea);line(-6,10,10,8,sky);r(0,-13,3,7,oak);break;
        case 'hat':
          e(0,0,9,8,night);e(0,0,8,7,navy);e(0,5,13,3,ink);r(-8,1,17,2,blush);break;
        case 'bird':case 'bluebird':{
          const c=v.kind==='bird'?ink:rain;
          e(0,2,8,6,night);e(0,1,8,5,c);e(4,-4,5,5,c);
          r(5,-5,2,2,milk);f([[8,-6],[14,-4],[8,-2]],gold);
          f([[-2,-2],[-13,-7],[-9,4]],c);
          e(-2,2,5,2,v.kind==='bird'?slate:sky);
          r(1,6,1,4,wood);
          break;
        }
        case 'pie':
          e(0,4,12,5,night);e(0,3,11,4,honey);e(0,1,9,4,peach);
          for(let j=0;j<3;j++)line(-6+j*5,-2,-4+j*5,4,oak);break;
        case 'apple':
          r(-3,-7,7,14,butter);e(0,-6,7,3,red);e(0,7,6,2,red);r(1,-10,2,4,wood);break;
        case 'home':human('mira',0,10,{wave:true});break;
        case 'thread':
          e(0,0,8,8,night);e(0,0,7,7,amber);e(0,0,5,5,wine);e(0,0,3,3,peach);
          line(0,6,10,9,peach);line(10,9,11,13,amber);break;
      }
    });
  }
  function still(a,i,t){
    art[i](a,t);
    O.stage(O.arcs[i],t).forEach(v=>piece(a,v,t));
  }
  function stamp(a,p,visible,keep){
    const {r,e,f,line,star}=a;
    const x=X(p)+10,y=Y(p)-10;
    e(x,y,5,5,night);
    if(keep)star(x,y,lemon,3);
    else{line(x-2,y-2,x+2,y+2,blush,1);line(x+2,y-2,x-2,y+2,blush,1);}
    if(visible===keep)r(x-3,y+5,7,1,mint);
    else r(x-3,y+5,7,1,red);
  }
  function camera(a,i,q,second=false){
    const {r,line,n}=a;
    const t=second?O.next(q.frame):q.frame;
    still(a,i,t);
    for(let p=0;p<28;p++){
      if(!O.visible(q,p))r(X(p)-16,Y(p)-16,32,32,black+'a4');
      r(X(p)-16,Y(p)-16,1,32,white+'40');r(X(p)-16,Y(p)-16,32,1,white+'40');
      if(q.patch>=0&&O.inside(q,p)===q.patch){
        const x=X(p),y=Y(p);
        r(x-15,y-15,31,31,night+'c5');
        for(let j=-10;j<12;j+=5)line(x+j-3,y+10,x+j+3,y-10,slate);
      }
    }
    for(const v of O.stage(O.arcs[i],t))stamp(a,v.p,O.visible(q,v.p),v.keep);
    const [w,h]=O.dims(q),x=q.x*32,y=q.y*32,c=second?pale:gold;
    for(const off of [x,x+32*w-2])r(off,y,2,32*h,c);
    for(const off of [y,y+32*h-2])r(x,off,32*w,2,c);
    for(const u of [0,1])for(const v of [0,1]){
      const a=x+(u?32*w-3:2),b=y+(v?32*h-3:2);
      line(a,b,a+(u?-7:7),b,milk);
      line(a,b,a,b+(v?-7:7),milk);
    }
  }
  function crop(a,i,q,t,x,y,scale=1){
    const [w,h]=O.dims(q);
    const {d,r}=a;
    d.save();d.beginPath();d.rect(x,y,32*w*scale,32*h*scale);d.clip();
    a.local(x-32*q.x*scale,y-32*q.y*scale,scale,false,()=>{
      still(a,i,t);
      if(q.patch>=0)r(32*(q.x+q.patch%w),32*(q.y+Math.floor(q.patch/w)),32,32,night);
    });
    d.restore();
  }
  function print(a,i,q){
    const {box,r,e,text}=a,[w,h]=O.dims(q);
    r(0,0,224,128,night);
    for(let j=0;j<2;j++){
      const x=56+112*j-w*16,y=58-h*16;
      box(x-5,y-5,w*32+10,h*32+10,butter,black,milk);
      crop(a,i,q,j?O.next(q.frame):q.frame,x,y);
      text(x+w*16,115,j?'SECOND':'FIRST',j?pale:gold);
    }
    for(let j=0;j<20;j++)r(j*11+4,1,5,2,slate);
  }
  function reel(a,i,q,t){
    const [w,h]=O.dims(q),scale=q.turn?1.2:1.8;
    const x=Math.round(112-16*w*scale),y=Math.round(64-16*h*scale);
    a.r(0,0,224,128,night);
    a.box(x-4,y-4,w*32*scale+8,h*32*scale+8,butter,black,milk);
    crop(a,i,q,t?O.next(q.frame):q.frame,x,y,scale);
  }
  return {X,Y,art,piece,still,camera,crop,print,reel};
})();
