/* Black Kite Quay printworks. The room backgrounds are baked once at
   entry. Only the rope line, waves, rollers and stage lamps keep moving. */
'use strict';
window.FarmBinderyArt=(()=>{
  const ink='#211c32',deep='#222849',slate='#425272',lake='#226480',blue='#34859a',sky='#88cbd0',fog='#bce0cd',
    plum='#4a273c',wine='#812c49',red='#bd3e4a',rose='#ed6258',rust='#b85439',copper='#d77b44',wood='#914537',
    toast='#eb9e54',sun='#ffcf60',paper='#ffe5a7',cream='#fff4d0',glow='#fffce8',ochre='#c18a3d',olive='#667345',
    teal='#235453',fir='#28735b',leaf='#79a844',lime='#b8ce68',jade='#4ea480',mint='#85d6a4',iris='#564379',
    mauve='#9a5e86',pink='#e5918c',stone='#8a8294',steel='#5a5971';
  const noise=FarmArt.noise,colors=[red,teal,blue,wine,iris,ochre,fir,plum,slate];
  const tint={yard:fir,edit:teal,wire:lake,press:rust,loft:wine,stacks:wood,garden:fir,
    letter:blue,stage:iris,dinner:rust};
  const sheets=new Map();
  const circle=Math.PI*2;
  function kit(a,t=0){
    const {d,e,box,line,text,fade,w,h}=a;
    const r=(x,y,w,h,c)=>a.r(x,y,Math.round(w),Math.round(h),c);
    const f=(pts,c)=>a.f(pts.map(([x,y])=>[Math.round(x),Math.round(y)]),c);
    const panel=(x,y,w,h,c,lit=toast)=>box(x,y,w,h,c,ink,lit);
    const shade=(x,y,w=40)=>e(x,y,w,4,'#1a12345a');
    const sway=Math.round(Math.sin(t*.24)*1.4);
    const glint=(x,y,c=sun)=>{r(x-2,y,5,1,c);r(x,y-2,1,5,c);r(x,y,1,1,glow);};
    const tag=(x,y,s,c=teal,k=1)=>{
      const width=(s.length*4+2*(s.match(/[MNW]/g)||[]).length+7)*k;
      panel(x-Math.floor(width/2),y,width,5*k+7,c,sun);
      text(x,y+4,s,paper,k);
    };
    function near(x,y,scale,fn){
      d.save();d.translate(Math.round(x),Math.round(y));d.scale(scale,scale);fn();d.restore();
    }
    function halo(x,y,k=9){
      e(x,y,k+8,k+8,'#ffc04a15');e(x,y,k,k,'#ffd66221');
    }
    function lamp(x,y,on=true){
      if(on)halo(x,y);
      f([[x-9,y-2],[x,y-10],[x+10,y-2]],plum);r(x-6,y-6,13,2,red);
      panel(x-6,y-3,13,14,on?sun:sky);r(x-3,y,7,8,on?cream:blue);r(x,y-2,1,12,wood);r(x-8,y+9,17,3,ink);
    }
    function skyline(y,night=false){
      fade(0,y,night?[deep,'#30365a','#464674','#6c5580','#ac6481','#f18b68']:
        ['#5289a5','#6da7b7','#90ced2','#abd6cb','#ffdb96','#f1b474']);
      const moon=Math.round(w*.68),rise=Math.round(y*.32);
      halo(moon,rise,21);e(moon,rise,15,15,cream);if(night)e(moon-5,rise-2,12,12,slate);
      for(let i=0;i<Math.ceil(w*.24);i++){
        const x=noise(i,51)%w,b=noise(2,i)%(y-14);
        if(night){if(i%9===0)glint(x,b,paper);else r(x,b,1,1,'#fffdedb0');}
        else if(i%3===0){r(x+sway,b,26,1,'#ffffed97');r(x+5+sway,b-2,15,2,'#fff4c962');}
      }
      for(let k=0;k<2;k++){
        const pts=[[0,y]];
        for(let x=0;x<w+12;x+=11)pts.push([x,y-7-noise(k,x)%(16-5*k)-7*(1-k)-Math.cos(x*.055)*5]);
        f([...pts,[w,y]],night?(k?deep:iris):(k?lake:blue));
      }
      for(let i=0;i<w;i+=7){
        const a=y-noise(i,9)%14;
        r(i,a,8,y-a,night?ink:teal);
        if(i%4===1)r(i+2,a+2,2,2,paper);
      }
    }
    function harbor(y,night=false){
      skyline(y,night);
      r(0,y,w,46,lake);
      for(let k=0;k<w*.86;k++){
        const x=noise(5,k)%w,u=y+noise(k,46)%45;
        r(x,u,2+(k%9),1,k%3?blue:sky);
      }
      const sx=Math.round(w*.68);
      for(let j=0;j<42;j+=3){
        const span=2+noise(13,j)%10;
        r(sx-span+sway,y+j,span*2,2,'#ffdb777a');
      }
    }
    function boat(x,y,k=1){
      near(x,y,k,()=>{
        e(0,-1,27,2,blue);
        f([[-23,-7],[22,-7],[16,0],[-17,0]],ink);
        r(-19,-6,38,2,rose);r(-1,-38,2,32,plum);
        f([[-2,-35],[-2,-9],[-18,-9]],cream);f([[2,-30],[2,-9],[17,-9]],sun);
        f([[-1,-39],[-1,-33],[10,-36]],red);
      });
    }
    function quay(x,y,s=1){
      near(x,y,s,()=>{
        r(-3,-74,6,74,plum);r(-1,-71,2,70,red);
        line(-25,-51,25,-75,ink,4);line(-24,-50,26,-74,copper,2);
        line(-10,-56,0,-36,plum,2);line(10,-67,0,-38,plum,2);
        r(23,-71,1,37,ink);panel(15,-36,19,16,wood);line(17,-33,31,-23,toast);
      });
    }
    function deck(y,c=wood){
      r(0,y,w,h-y,c);
      for(let j=y;j<h;j+=10){
        r(0,j,w,1,'#30193478');r(0,j+2,w,1,'#ffdc895e');
        for(let x=noise(55,j)%45;x<w;x+=62){
          r(x,j,1,10,'#3217318a');r(x+2,j+4,1,1,paper);
          r(x+7,j+5,13,1,'#55224424');
        }
      }
    }
    function runner(x,y,width,height,c){
      panel(x,y,width,height,c);
      r(x+3,y+4,width-6,1,paper);r(x+3,y+height-5,width-6,1,paper);
      for(let i=x+8;i<x+width-5;i+=11){
        for(let yy of [y+8,y+height-9]){
          f([[i-3,yy],[i,yy-3],[i+3,yy],[i,yy+3]],sun);r(i,yy,1,1,c);
        }
        r(i,y-2,4,2,c);r(i,y+height,4,2,c);
      }
      for(let j=0;j<Math.floor(width*height/90);j++)r(x+noise(21,j)%(width-12)+6,y+noise(j,38)%(height-18)+9,2,1,'#fac97438');
    }
    function tree(x,y,k=1,white=false){
      near(x,y,k,()=>{
        r(-4,-49,8,49,plum);r(-2,-46,3,45,wood);
        for(let i of [-1,1])line(0,-19,18*i,-38,plum,4);
        for(let i=0;i<18;i++){
          const u=noise(i,2)%43-21,v=-43+noise(17,i)%25;
          e(u,v,11,11,white?teal:fir);e(u,v-4,10,10,white?sky:leaf);
          if(i%2)e(u-2,v-7,6,5,white?fog:lime);
        }
        for(let j=0;j<9;j++){
          const xx=noise(2,j)%45-22,yy=-43+noise(1,j)%17;
          if(white){r(xx,yy,1,7,plum);box(xx-3,yy+4,7,9,paper);r(xx-1,yy+7,4,1,wood);}
          else e(xx,yy,2,2,j%2?rose:sun);
        }
      });
    }
    function vine(x,y,n=5){
      for(let j=0;j<n;j++){
        const u=x+Math.cos(j*1.4)*3,v=y+j*5;
        r(u,v,2,6,teal);e(u-2,v+1,3,2,j%2?leaf:fir);e(u+3,v+3,3,2,j%2?fir:lime);
        if(j%3===1)e(u-3,v+2,1,1,pink);
      }
    }
    function largeBook(x,y,shade=teal,id=0,k=1){
      near(x,y,k,()=>{
        box(-22,-49,42,50,ink);r(-19,-46,39,44,paper);
        panel(-23,-52,41,48,shade);r(-19,-50,2,44,'#eeb5706c');
        r(-13,-46,26,1,sun);r(-13,-11,26,1,sun);
        for(let i=0;i<3;i++)r(-13,-41+i*3,26-i*6,1,paper);
        if(id%3===0){f([[-10,-17],[0,-26],[10,-17]],sun);r(-7,-17,14,4,sun);}
        if(id%3===1){e(0,-21,7,7,sun);e(-3,-23,6,6,shade);}
        if(id%3===2){r(-1,-26,2,12,sun);for(let j=0;j<3;j++)e(j*5-5,-24-j%2*3,4,4,sun);}
        r(11,-3,4,6,rose);
      });
    }
    function pile(x,y,k=4){
      for(let i=0;i<k;i++){
        const u=x+(i%3)*3-13,v=y-i*5;
        box(u,v-7,29,7,colors[(i+3)%9]);r(u+3,v-5,25,3,cream);r(u+6,v-4,22,1,paper);
      }
    }
    function shelf(x,y,width=75,rows=4){
      panel(x-width/2,y-rows*17-3,width,rows*17+4,wood);
      for(let j=0;j<rows;j++){
        const top=y-j*17;
        r(x-width/2+3,top-17,width-6,14,plum);
        for(let u=0;u<width-10;u+=5){
          const n=noise(u,j),height=8+n%6;
          const xx=x-width/2+4+u,yy=top-height-3;
          r(xx,yy,4,height,colors[n%9]);r(xx+1,yy+1,1,height-1,'#f4eaca4d');
          r(xx,yy+3,4,1,n%3?sun:cream);
        }
        r(x-width/2+1,top-3,width-2,1,toast);
      }
    }
    function table(x,y,width=77){
      shade(x,y,width*.51|0);
      for(const u of [x-width/2+5,x+width/2-11])panel(u,y-27,7,27,wood);
      panel(x-width/2,y-28,width,15,copper);r(x-width/2+2,y-26,width-4,5,toast);
      r(x-width/2+2,y-18,width-4,3,wood);
    }
    function letter(x,y,k=1,open=false){
      near(x,y,k,()=>{
        if(open){
          f([[-19,-22],[0,-40],[20,-22]],ink);f([[-16,-22],[0,-38],[17,-22]],toast);
          box(-15,-36,30,24,cream);
          for(let u=0;u<4;u++)r(-12,-32+u*4,20-u%2*4,1,wood);
        }
        panel(-19,-23,39,24,paper,cream);
        line(-18,-1,0,-14,wood);line(0,-14,18,-1,wood);
        if(!open){
          f([[-18,-21],[18,-21],[0,-8]],cream);
          line(-18,-21,0,-8,rust);line(0,-8,18,-21,rust);
        }
        e(0,-10,4,4,wine);e(0,-11,3,3,red);r(-1,-13,2,1,rose);
      });
    }
    function openBook(x,y,k=1){
      near(x,y,k,()=>{
        box(-31,-25,63,26,red);box(-29,-28,59,26,paper,wood,cream);r(0,-27,1,25,wood);
        for(let i=0;i<5;i++){
          r(-25,-24+i*4,19+i%2*4,1,wood);r(4,-24+i*4,21-i%3*3,1,rust);
        }
        r(8,-26,3,31,wine);
      });
    }
    function pencil(x,y){
      line(x,y,x+16,y-19,plum,4);line(x+1,y,x+17,y-19,sun,2);
      r(x+15,y-20,5,4,rose);r(x,y+1,2,2,ink);
    }
    function scissors(x,y,aperture=.3){
      for(let j of [-1,1]){
        const dx=Math.round(36*aperture);
        line(x,y,x+j*dx,y-27,ink,4);line(x+1,y,x+1+j*dx,y-27,sky,2);
        line(x,y,x-j*7,y+8,ink,3);
        e(x-j*8,y+12,7,7,ink);e(x-j*8,y+12,6,6,red);e(x-j*8,y+12,4,4,plum);
      }
      e(x+1,y,3,3,ink);e(x+1,y,2,2,sun);
    }
    function tea(x,y,col=teal){
      e(x,y,10,2,plum);e(x+6,y-5,4,4,col);e(x+6,y-5,2,2,ink);
      box(x-6,y-11,13,11,col,ink,paper);r(x-4,y-9,9,2,wood);r(x-4,y-6,2,5,'#ffffff6e');
    }
    function person(k,x,y,scale=2,face='down'){
      const p=k==='michael'?FarmLoop.actor(k):FarmBinderyCast.actor(k),id=p.id+p.age;
      if(!sheets.has(id))sheets.set(id,FarmSprites.create(p.appearance));
      const image=sheets.get(id).frame(face,0);
      d.drawImage(image,x-12*scale,y-31*scale,24*scale,32*scale);
    }
    function gear(x,y,s=13){
      for(let j=0;j<12;j++){
        const a=j*circle/12,u=x+(s+1)*Math.cos(a),v=y+(s+1)*Math.sin(a);
        r(u-2,v-2,5,5,ink);r(u-1,v-1,3,3,copper);
      }
      e(x,y,s,s,ink);e(x,y,s-1,s-1,toast);e(x,y,s-4,s-4,ink);
      for(let j=0;j<6;j++){const a=j*circle/6;line(x,y,x+(s-2)*Math.cos(a),y+(s-2)*Math.sin(a),wood,2);}
      e(x,y,4,4,plum);e(x,y,2,2,sun);
    }
    function press(x,y,k=1){
      near(x,y,k,()=>{
        panel(-34,-7,68,7,steel);
        for(let j of [-1,1]){
          panel(25*j-4,-69,9,64,teal);panel(25*j-6,-69,13,7,wood);
          box(25*j-5,-13,11,8,steel);
        }
        panel(-34,-60,68,9,wood);panel(-23,-35,46,8,teal);
        r(-6,-58,13,24,ink);
        for(let j=0;j<5;j++)r(-6,-52+j*4,12,2,stone);
        line(-27,-66,24,-71,ink,4);line(-26,-65,24,-70,steel,2);
        e(27,-69,5,5,wine);
        panel(-26,-24,52,8,wood);
        r(-15,-25,32,2,cream);r(-5,-23,20,12,paper);
        for(let i=0;i<3;i++)r(-3,-21+i*3,15-i*2,1,plum);
        gear(33,-28,13);gear(-30,-47,9);
      });
    }
    function reel(x,y){
      panel(x-41,y-41,82,42,teal);
      for(let j of [-1,1]){
        const a=x+j*21;
        e(a,y-22,16,16,ink);e(a,y-22,14,14,steel);e(a,y-22,12,12,stone);
        for(let k=0;k<3;k++){
          const angle=t*.12+k*circle/3;
          e(a+7*Math.sin(angle),y-22+7*Math.cos(angle),4,4,ink);
        }
        e(a,y-22,2,2,cream);
      }
      r(x-26,y-6,54,2,ink);r(x-4,y-8,9,5,sun);
    }
    function soup(x,y){
      e(x,y,23,5,plum);box(x-19,y-21,39,20,blue);
      e(x,y-21,21,7,ink);e(x,y-21,19,5,copper);
      for(let i=0;i<11;i++)r(x+noise(11,i)%30-15,y-24+noise(i,17)%6,3,2,i%3?lime:cream);
      line(x+4,y-21,x+19,y-46,plum,3);line(x+5,y-21,x+20,y-46,toast);
      for(let j of [-1,1])box(x+21*j-3,y-15,7,6,steel);
    }
    function seat(x,y,color=red){
      box(x-11,y-31,22,19,color,plum,paper);panel(x-12,y-12,24,8,wood);
      r(x-9,y-4,3,5,plum);r(x+6,y-4,3,5,plum);
    }
    function booth(x,y,k=1,lit=1){
      near(x,y,k,()=>{
        panel(-45,-61,90,61,wood);panel(-42,-57,84,51,plum);
        if(lit){e(0,-33,28,20,sun);e(0,-34,25,18,paper);}
        for(let i of [-1,1]){
          f([[41*i,-57],[16*i,-57],[31*i,-30],[22*i,-9],[41*i,-6]],wine);
          line(39*i,-56,24*i,-12,red,5);r(i*32-6,-31,13,3,toast);
        }
        r(-44,-8,88,5,copper);
        if(lit){
          f([[-11,-8],[-10,-29],[0,-38],[12,-29],[12,-8]],plum);r(-4,-20,8,12,wood);
          r(-6,-29,3,4,sun);r(4,-29,3,4,sun);
        }
        for(let j=-4;j<=4;j++)e(j*9,-59,1,1,j%2?paper:sun);
      });
    }
    return {r,e,f,d,w,h,box,panel,line,text,fade,shade,near,glint,halo,lamp,tag,skyline,harbor,boat,quay,deck,runner,
      tree,vine,largeBook,pile,shelf,table,letter,openBook,pencil,scissors,tea,person,gear,press,reel,soup,seat,booth};
  }

  function warehouse(a,key,x,y,t){
    const {r,e,f,box,line,tag,panel,shelf,gear,vine,lamp}=a;
    const paint=key==='press'?wood:key==='edit'?teal:iris;
    const face=key==='press'?rust:key==='edit'?jade:mauve;
    const lights=t.night?sun:sky;
    r(x-75,y-7,152,11,'#38213f66');
    if(key==='press'){
      for(let j of [-48,43]){
        panel(x+j-7,y-128,15,63,wood);
        for(let u=0;u<10;u++)r(x+j-6,y-125+u*6,13,1,copper);
        panel(x+j-9,y-130,19,6,teal);
      }
      for(let j=-1;j<=1;j++)f([[x-68+43*(j+1),y-75],[x-22+43*(j+1),y-112],[x-22+43*(j+1),y-75]],plum);
      panel(x-22,y-113,44,48,teal);gear(x,y-97,13);
    }else if(key==='edit'){
      f([[x-76,y-68],[x,y-119],[x+76,y-68]],ink);
      f([[x-69,y-69],[x,y-116],[x+69,y-69]],wine);
      for(let i=0;i<7;i++)r(x-5-9*i,y-111+6*i,11+i*18,2,red);
      panel(x-18,y-104,37,34,teal);a.near(x,y-86,.61,()=>a.scissors(0,0));
    }else{
      e(x,y-76,60,44,ink);e(x,y-76,58,42,teal);
      for(let h=0;h<3;h++){
        e(x,y-75,53-16*h,40,sky);e(x,y-75,48-16*h,37,teal);
      }
      r(x-57,y-92,114,4,teal);r(x-49,y-100,98,2,teal);panel(x-13,y-126,26,9,wood);
    }
    panel(x-68,y-76,136,74,face);
    for(let j=0;j<11;j++){
      const top=y-72+6*j;
      r(x-67,top,134,1,paint);
      for(let u=0;u<7;u++)r(x-66+u*18+(j%2)*9,top,1,6,paint);
    }
    panel(x-73,y-80,146,9,paint);r(x-71,y-75,143,2,toast);
    for(let j of [-1,1]){
      const u=x+j*42;
      panel(u-16,y-59,33,47,paint);box(u-13,y-54,27,39,lights);
      if(key==='stacks')shelf(u,y-16,26,2);
      else{
        r(u-12,y-31,24,14,t.night?toast:lake);
        for(let k=0;k<4;k++)r(u-10+k*6,y-51,2,31,'#ffffff2f');
        r(u-12,y-36,24,2,wood);r(u,y-54,2,38,wood);
      }
      panel(u-18,y-16,36,7,wood);
      if(key!=='press')vine(x+j*62,y-68,8);
    }
    panel(x-19,y-51,38,50,plum);box(x-15,y-47,30,44,wood);r(x,y-46,1,42,plum);
    for(let j of [-1,1]){
      box(x+j*7-5,y-44,11,20,lights);
      r(x+j*4-1,y-20,2,3,sun);r(x+j*8-5,y-15,10,9,rust);
    }
    for(let j=0;j<3;j++)r(x-22-j*3,y-3+j*3,45+j*6,3,[steel,stone,plum][j]);
    tag(x,y-72,FarmBindery.maps[key].sign,paint,2);
  }
  function outdoor(a,t,fixtures){
    const {w,r,e,f,box,line,harbor,deck,tree,quay,tag,boat,panel,lamp}=a;
    harbor(94,t.night);boat(180,110,.8);boat(356,114,1.1);quay(375,116,.88);
    deck(126,'#ac6446');a.runner(w/2-38,162,76,139,teal);
    for(let j=0;j<2;j++){
      const l=86+182*j;
      for(let k=0;k<11;k++){
        const x=l+k*17,y=22+17*Math.sin(k*.3);
        line(x,y,x+17,22+17*Math.sin((k+1)*.3),plum);
        f([[x,y+1],[x+13,y+2],[x+5,y+13]],k%3===0?paper:k%3===1?rose:mint);
      }
    }
    for(let v of fixtures.slice(0,3))warehouse(a,v.to,v.x,v.y,t);
    for(let x of [8,168,364,529]){
      r(x-1,91,3,67,ink);lamp(x,95,t.night);a.shade(x,157,10);
    }
    for(let x of [21,175,361,515]){
      tree(x,302,.81,x===175||x===361);
      panel(x-13,289,27,15,wood);r(x-12,294,25,2,plum);
    }
    // Woven into the carpet where the phone camera first lands.
    const ix=w/2;
    a.text(ix,244,'BINDERY',sun);
    f([[ix,228],[ix+5,234],[ix-5,234]],paper);r(ix-1,233,3,6,paper);
    a.openBook(ix,275,.58);
    for(let j of [-1,1]){
      const u=ix+j*63;
      panel(u-18,251,36,19,plum);
      a.text(u,258,j<0?'GUIDE':'BOOKS',cream);
      f([[u+j*24,260],[u+j*19,256],[u+j*19,265]],sun);
    }
    const y=fixtures[3].y,x=fixtures[3].x;
    a.shade(x,y,45);panel(x-36,y-57,72,48,teal);
    for(let j of [-1,1])panel(x+j*28-2,y-17,5,18,wood);
    for(let i=0;i<3;i++){
      const u=x-32+i*21;
      panel(u,y-44,18,28,i%2?toast:paper);r(u+3,y-38,12,4,i%2?red:teal);
      for(let j=0;j<3;j++)r(u+4,y-30+4*j,10,1,wood);
    }
    tag(x,y-60,'TODAY',teal);
    const bx=fixtures[4].x,by=fixtures[4].y;
    a.shade(bx,by,53);
    for(let j of [-1,1])a.gear(bx+j*28,by-10,9);
    panel(bx-46,by-32,92,20,teal);r(bx+43,by-30,13,5,wood);
    for(let u=-1;u<=1;u++)a.pile(bx+26*u,by-27,4-u);
    tag(bx,by-26,'BOOKS',wine);
    a.vine(bx-43,by-30,5);
  }
  function room(a,k,t){
    const {r,e,f,w,h,box,line,panel,tag,deck,harbor,tree,shelf,runner,vine,skyline}=a;
    const garden=k==='garden',walk=k==='letter',shade=tint[k];
    if(walk||garden){
      if(walk){
        harbor(83,t.night);a.boat(120,91,.83);a.boat(277,88,.75);a.quay(3,97,.64);
        deck(112,copper);
        for(let x=4;x<w;x+=22){
          panel(x,88,6,27,wood);r(x,99,22,3,plum);
        }
        runner(119,133,159,70,teal);
      }else{
        skyline(87,t.night);r(0,81,w,h-81,leaf);
        for(let j=0;j<1250;j++)r(noise(22,j)%w,86+noise(j,51)%202,1+j%4,1,j%2?olive:lime);
        for(let x=0;x<w+16;x+=30)tree(x,94,.9,x%60===0);
        a.r(0,146,w,56,toast);a.r(168,112,58,180,toast);
        for(let j=0;j<180;j++)r(noise(19,j)%w,146+noise(j,88)%54,2+j%4,1,j%3?copper:paper);
        for(let x of [14,136,268,381])tree(x,263,.8,true);
      }
    }else{
      r(0,0,w,h,shade);deck(97,k==='stage'?plum:k==='wire'?steel:wood);
      for(let u=0;u<w;u+=14){r(u,4,1,94,'#28183149');r(u+1,8,2,90,'#ffffff16');}
      const late=t.night||k==='stage';
      for(let x of [56,128,198,268,340]){
        panel(x-26,13,52,70,k==='stage'?iris:wood);box(x-22,18,44,59,late?deep:sky);
        if(late)e(x+8,32,8,8,cream);
        for(const j of [-1,1]){
          const hold=x+12*j;
          f([[hold-9,57],[hold,42],[hold+12,57]],late?iris:blue);
          r(hold-8,57,18,18,late?plum:teal);
          r(hold-3,61,4,6,sun);
        }
        r(x,18,3,57,wood);r(x-21,42,42,3,wood);
        panel(x-27,74,54,6,wood);
      }
      if(k==='stacks')for(let x=30;x<w;x+=57)shelf(x,97,56,5);
      if(k==='loft'||k==='stage')for(let j=0;j<w;j+=21){
        const y=22+Math.sin(j*.049)*7;
        f([[j,17],[j+20,17],[j+9,y+12]],colors[(j/21)%9]);
        r(j,17,21,2,sun);
      }
      if(k==='press')for(let i=0;i<4;i++)panel(0,10+i*13,w,5,steel);
      panel(-1,0,w+2,9,plum);panel(0,88,w,12,wood);
      for(let x of [7,129,268,385]){panel(x-3,5,7,101,wood);a.lamp(x,38,late);}
      runner(47,136,302,74,shade===rust?teal:shade);
      if(['edit','loft','stacks'].includes(k))for(let x of [3,130,269,390])vine(x,6,8);
      if(k==='dinner'||k==='stage')for(let x=0;x<w;x+=55){r(x+8,8,1,13,ink);a.lamp(x+8,18,true);}
    }
  }
  function fixture(a,z,k){
    const {x,y,key}=z;
    const {r,e,f,box,panel,line,shade,gear,tag,letter,scissors,lamp,table,openBook,pile,pencil,largeBook,tea,tree,vine,booth}=a;
    shade(x,y,Math.round(z.width*.45));
    if(key==='machine'){a.press(x,y,1.26);return;}
    if(key==='lift'||key==='mirror'){
      for(let i=0;i<7;i++){
        panel(x-35+i*5,y-i*12-12,46,12,wood);r(x-36+i*5,y-13-i*12,49,3,toast);
      }
      line(x-30,y-32,x+5,y-105,plum,3);
      for(let j=0;j<4;j++)r(x-28+10*j,y-31-22*j,3,19,plum);
      tag(x+15,y-90,key==='lift'?'SEW':'BOOKS');return;
    }
    if(key==='letter'){
      e(x,y-46,43,46,plum);panel(x-43,y-46,87,46,plum);
      e(x,y-46,34,35,blue);r(x-34,y-46,69,46,blue);
      f([[x-33,y-45],[x,y-60],[x+33,y-45],[x+33,y-17],[x-33,y-17]],lake);
      a.boat(x,y-23,.7);vine(x-36,y-65,8);vine(x+36,y-65,8);
      tag(x,y-85,'LETTERS',lake);return;
    }
    if(key==='bridge'){
      r(x-49,y-31,98,31,lake);
      for(let i=0;i<16;i++)r(x-47+noise(i,5)%85,y-2-noise(5,i)%27,2+i%6,1,sky);
      for(let i=0;i<9;i++){
        const u=x-40+i*10,v=y-55+Math.round((u-x)**2*.011);
        panel(u-4,v,10,14,copper);panel(u-2,v-16,4,17,wood);
      }
      line(x-41,y-54,x,y-71,ink,2);line(x,y-71,x+41,y-54,ink,2);a.boat(x,y-5,.61);return;
    }
    if(key==='post'){
      panel(x-20,y-65,40,65,wine);panel(x-24,y-71,48,7,red);e(x,y-70,19,9,red);
      box(x-15,y-57,30,7,ink);letter(x,y-18,.66);tag(x,y-19,'POST',red);return;
    }
    if(key==='seats'){
      for(let j=0;j<2;j++)for(let u=-1;u<=1;u++)a.seat(x+27*u+j*4,y-27+j*25,j?wine:iris);
      return;
    }
    if(key==='letters'||key==='shadows'){
      booth(x,y,key==='letters'?1.27:.93,key==='letters');
      tag(x,y-(key==='letters'?93:72),key==='letters'?'HOLLOW DAYS':'LIGHT',iris);return;
    }
    if(key==='sundial'){
      panel(x-10,y-50,21,50,stone);panel(x-25,y-10,51,10,steel);e(x,y-49,35,14,ink);e(x,y-50,32,12,paper);
      for(let i=0;i<12;i++)r(x+27*Math.cos(i*circle/12),y-51+9*Math.sin(i*circle/12),2,2,plum);
      f([[x-5,y-50],[x-5,y-78],[x+15,y-50]],rust);
      line(x-5,y-50,x+19,y-44,ink,2);return;
    }
    if(key==='graft'){tree(x,y,.95,true);return;}
    if(key==='shelf'){
      a.shelf(x,y,88,k==='stacks'?5:3);return;
    }
    if(key==='cabinet'||key==='cover'){
      panel(x-42,y-74,84,74,wood);
      for(let j=0;j<3;j++)for(let i=0;i<4;i++){
        const u=x-38+i*19,v=y-69+j*22;
        box(u,v,18,19,colors[(4*j+i)%9],ink,sun);
        r(u+4,v+6,10,6,paper);r(u+6,v+8,6,1,plum);
      }
      tag(x,y-88,key==='cover'?'CLOTH':'DRAFTS',teal);return;
    }
    if(key==='flights'){
      panel(x-53,y-78,106,71,steel);box(x-49,y-74,98,63,ink);
      for(let j=0;j<3;j++){
        for(let v=0;v<10;v++)r(x-44+v*9,y-67+j*18,8,13,slate);
        a.text(x,y-64+j*18,['MOTH 07','FINCH 12','WREN 31'][j],sun,2);
      }
      panel(x-44,y-10,7,10,wood);panel(x+37,y-10,7,10,wood);return;
    }
    if(key==='booth'){
      panel(x-29,y-87,58,88,red);panel(x-23,y-68,46,62,teal);
      panel(x-15,y-56,31,35,steel);r(x-18,y-56,36,7,ink);
      e(x,y-36,10,10,ink);e(x,y-36,7,7,paper);e(x,y-36,3,3,wine);
      tag(x,y-81,'PHONE',plum);return;
    }
    if(key==='memory'||key==='stamp'){
      for(let j=0;j<3;j++)panel(x-42+j*7,y-12-j*10,84-14*j,11,stone);
      if(key==='memory')openBook(x,y-32,.86);else{letter(x-10,y-32,.9);pencil(x+5,y-29);}
      return;
    }
    if(key==='lunch'){
      table(x,y,76);panel(x-26,y-46,53,25,copper);
      for(let i=-21;i<23;i+=7)r(x+i,y-44,2,21,wood);
      for(let j=-2;j<=2;j++)e(x+j*9,y-47-j%2*4,6,6,j%2?lime:rose);
      return;
    }
    if(key==='past'){
      panel(x-36,y-69,72,69,wood);panel(x-30,y-64,60,46,sky);
      f([[x-26,y-24],[x,y-53],[x+28,y-24]],teal);
      for(let j=0;j<3;j++)r(x-23+j*3,y-32+j*4,36,3,stone);
      tag(x,y-17,'BEFORE',fir);return;
    }
    table(x,y,z.width-8);
    if(key==='speaker')a.reel(x,y-25);
    else if(key==='scale'){
      panel(x-4,y-76,9,52,wood);line(x-37,y-66,x+35,y-77,ink,3);
      for(let j of [-1,1]){
        const yy=y-49-j*6;
        for(let sign of [-1,1])line(x+j*31,yy-21,x+j*31+sign*13,yy,plum);
        panel(x+j*31-15,yy,31,6,ochre);
      }
    }else if(key==='cuts')scissors(x,y-44,.59);
    else if(key==='ink')for(let j=0;j<5;j++){
      const xx=x+(j-2)*16;
      panel(xx-7,y-43,15,19,colors[j]);panel(xx-5,y-48,11,6,paper);
    }
    else if(key==='sew'){
      for(let j of [-1,1])panel(x+j*35-3,y-82,6,62,wood);
      panel(x-41,y-82,82,7,wood);
      for(let i=-2;i<=2;i++)r(x+13*i,y-74,1,49,sun);openBook(x,y-25);
    }else if(key==='soup')a.soup(x,y-23);
    else if(key==='bells'){
      for(let j=-1;j<=1;j++){
        const u=x+j*26,b=y-25-Math.abs(j)*3;
        e(u,b-18,4,4,plum);e(u,b-10,9,10,sun);
        panel(u-11,b-8,23,5,ochre);e(u,b-2,3,3,plum);
        r(u-4,b-17,2,6,paper);
      }
    }
    else if(key==='poem'){
      for(let i=0;i<6;i++){
        const xx=x-35+35*(i%3),yy=y-(i<3?39:24);
        e(xx,yy,15,7,plum);e(xx,yy-2,14,6,paper);e(xx,yy-2,10,4,colors[i]);
      }
    }else if(key==='light')lamp(x,y-39,true);
    else if(key==='case'){panel(x-25,y-47,51,26,wood);panel(x-8,y-54,16,8,plum);r(x-15,y-46,5,23,toast);r(x+10,y-46,5,23,toast);}
    else if(key==='carbon'||key==='paper'||key==='ticket'||key==='mail'){letter(x-6,y-24,.97);pencil(x+7,y-22);}
    else if(key==='loan'||key==='copy'){pile(x-17,y-24,5);largeBook(x+16,y-23,teal,2,.76);}
    else{openBook(x-9,y-23,key==='impose'?1:.9);if(key==='break')tea(x+23,y-24);else pencil(x+16,y-22);}
  }


  function floor(canvas,k,t,fixtures,info){
    const a=kit(FarmPlacesArt.kit(canvas)),{r,e,w,h,tag,panel,f}=a;
    if(k==='yard')outdoor(a,t,fixtures);
    else{room(a,k,t);for(const v of fixtures)fixture(a,v,k);}
    const y=k==='yard'?196:173;
    for(const side of [-1,1]){
      const key=side<0?info.west:info.east;
      if(!key)continue;
      const x=side<0?12:w-12;
      panel(x-18,y-19,37,38,wood);
      panel(x-15,y-16,31,32,k==='garden'||k==='letter'?fir:plum);
      f([[x+side*8,y],[x-side*4,y-7],[x-side*4,y+8]],sun);
      tag(x-side*9,y-31,FarmBindery.maps[key].sign);
    }
    panel(w/2-31,h-23,62,29,plum);
    tag(w/2,h-22,FarmBindery.maps[info.back]?.sign||'QUAY',teal);
    f([[w/2-8,h-8],[w/2+8,h-8],[w/2,h-1]],sun);
    if(t.night)r(0,0,w,h,k==='yard'||k==='letter'||k==='garden'?'#24165947':'#33184d1c');
    const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
    return (d,p,time)=>{
      d.drawImage(canvas,0,0);
      const n=quiet?0:Math.floor(time*9);
      if(k==='press'){
        p.ellipse(240+12*Math.cos(n*.24),87+12*Math.sin(n*.24),2,2,sun);
        p.rect(198,103+(n%11),11,1,plum);
      }
      if(k==='wire'){
        for(const x of [43,85]){
          const u=n*.19;
          p.ellipse(x+11*Math.cos(u),75+11*Math.sin(u),1,1,sun);
        }
        p.rect(196,57+(n%36<9?0:n%36<21?18:36),3,3,sun);
      }
      for(let j=0;j<15;j++){
        if(k==='yard'){
          const x=j%2?131+noise(15,j)%103:309+noise(j,15)%99;
          const v=4+((n+noise(51,j))%28);
          p.rect(x+4*Math.sin(v*.24),v,2+j%4,2,'#fff4ca8e');
        }
        if(k==='letter'){
          const x=85+(n+j*13)%66+(j%2)*160;
          p.rect(x,98+j%7*2,5,1,'#fffceaa2');
        }
        if(k==='garden'||k==='loft'){
          const v=58+(n*2+j*18)%217;
          p.rect((n+j*35)%w+7*Math.sin(v/13),v,3,2,j%3?paper:pink);
        }
        if(k==='dinner'||k==='edit'){
          const u=(j*12+n)%31;
          p.rect((k==='edit'?79:j%2?64:332)+4*Math.sin(u*.23+j),65-u,2,2,'#fffdec67');
        }
        if(k==='stage')p.ellipse(j*25+22,19,2,2,(n+j)%17<8?sun:rose);
      }
      fixtures.forEach((v,j)=>{
        const x=v.x,y=v.y+4+Math.round(Math.sin(n*.24+j));
        p.rect(x-3,y,7,1,ink);p.rect(x,y-3,1,7,ink);
        p.ellipse(x,y,2,2,v.to?mint:sun);p.rect(x,y,1,1,glow);
      });
    };
  }

  function gatePicture(a,s,n){
    const {w,h,r,f,e,box,harbor,boat,quay,person,panel,tag,largeBook,letter,reel,deck,tea,openBook}=a;
    const {kind,i}=s,night=kind==='house'||kind==='play'||kind==='phone'||FarmDay.time().night;
    harbor(55,night);
    if(kind==='flight'){
      for(let j=0;j<5;j++)r(j*48,0,3,64,ink);
      const x=(n*2+72)%238-37;
      f([[x-26,20],[x-15,25],[x+22,25],[x+29,28],[x+22,31],[x-21,31]],cream);
      f([[x-12,39],[x+4,27],[x+12,27],[x+2,39]],sky);r(x-11,26,25,1,wine);
      for(let j=0;j<21;j+=4)r(x-6+j,28,2,1,lake);
      deck(58);tag(131,42,['MOTH 07','FINCH 12','WREN 31'][i],slate);reel(51,87);letter(136,87);
      return;
    }
    boat(40+Math.round(Math.sin(n*.1)*5),70,.82);quay(166,67,.62);
    if(kind==='harbor'){
      deck(73);a.tree(3,84,.86,true);a.lamp(16,51,true);
      a.pile(28,81,3);a.pile(156,83,4);largeBook(129,85,red,0,.8);openBook(84,80);
      for(let i=0;i<2;i++)a.vine(i?180:5,-2,6);
      for(let i=0;i<8;i++){
        const x=16+i*21,y=2+10*Math.sin(i*.43);
        a.line(x,y,x+21,2+10*Math.sin((i+1)*.43),ink);
        f([[x,y+2],[x+13,y+2],[x+6,y+10]],i%2?red:paper);
      }
      return;
    }
    if(kind==='plan'){
      const blocks=[
        [21,70,'POST'],[58,70,'YARD'],[98,70,'FOOD'],[148,70,'PLAY'],
        [33,42,'EDIT'],[74,42,'PRESS'],[118,42,'LEND'],[159,42,'SEW'],
        [69,12,'WIRE'],[118,12,'TREE']
      ];
      for(const [i,j] of [[0,1],[1,2],[2,3],[3,7],[1,4],[1,5],[1,6],[5,7],[6,9],[4,8],[4,5],[5,6],[8,9],[8,0],[9,7],[9,0]]){
        const [x,y]=blocks[i],[u,v]=blocks[j];a.line(x,y,u,v,plum,3);a.line(x+1,y+1,u+1,v+1,paper);
      }
      blocks.forEach(([x,y,s],i)=>tag(x,y-5,s,i===1?red:i>7?iris:teal));
      return;
    }
    if(kind==='house'){
      const full=s.count===9;
      deck(76);a.tree(3,84,.75,true);a.tree(175,83,.7,true);
      panel(19,26,146,53,plum);
      f([[12,28],[92,5],[172,28]],wine);r(12,27,161,3,copper);
      for(let j=0;j<9;j++){
        const x=24+15*j,lit=j<s.count;
        a.panel(x,36,14,30,wood);box(x+2,38,10,26,lit?sun:deep);
        if(lit){
          a.halo(x+7,44,4);
          r(x+3,40,8,6,cream);
          e(x+7,53,3,3,plum);e(x+7,60,4,4,plum);
        }
      }
      tag(92,17,'HOLLOW DAYS',iris);
      for(let j=0;j<11;j++)e(18+15*j,74,2,2,j<s.count?sun:steel);
      if(full)for(let j=0;j<22;j++)a.glint(noise(1,j)%w,(n+j*11)%90,j%2?paper:sun);
      if(s.extra){a.line(130,17,156,5,stone,3);e(129,17,9,7,cream);e(129,18,7,5,sun);}
      return;
    }
    if(kind==='walk'){
      deck(73);
      if(i===0)a.shelf(24,76,48,4);
      if(i===1)a.tree(35,78,1.1,true);
      if(i===2)for(let j=0;j<3;j++)panel(4+j*7,75-j*11,61-14*j,11,stone);
      if(i===3){panel(10,34,32,42,red);panel(7,29,38,9,wine);box(14,43,24,7,ink);}
      person('diana',70,83,2,'right');letter(128,83,1.35,true);
      for(let j=0;j<4;j++)e(127+12*j,14,4,4,j<=i?wine:cream);
      return;
    }
    if(kind==='phone'||kind==='person'){
      const [l,r]=kind==='phone'?['max','michael']:[s.person,null];
      deck(63);a.shelf(18,69,37,4);a.vine(177,0,6);
      person(l,62,84,2,r?'right':'down');
      if(r){person(r,127,84,2,'left');a.table(93,90,44);tea(87,67);tea(100,67,wine);}
      else{
        a.table(130,90,86);
        if(['eva','kira','tracy'].includes(l))openBook(123,67,.88);
        else if(l==='jenni'||l==='kathy')a.soup(131,67);
        else if(l==='linn')a.booth(129,67,.75);
        else letter(125,68,1.1,true);
        tea(158,70);
      }
      return;
    }
    if(kind==='mail'){
      deck(72);a.pile(47,78,6);letter(95,79,1.62,!s.closed);a.pencil(134,78);tea(160,79);return;
    }
    if(kind==='basket'){
      deck(60);person('jenni',46,86,2);panel(78,61,90,24,copper);
      for(let j=0;j<9;j++)r(83+j*10,62,3,22,wood);
      panel(76,59,94,6,toast);
      if(s.food===2)a.soup(124,66);
      else if(s.food===1)for(const j of [0,1,2,3])panel(101,61-j*5,48,7,[toast,fir,red,paper][j]);
      else if(s.food===0){e(122,54,12,11,lime);e(122,46,8,9,lime);r(121,32,3,8,wood);e(129,36,5,2,fir);}
      else{letter(106,63,1.1);a.pile(145,62,6);}
      return;
    }
    if(kind==='play'){
      deck(70);a.booth(92,75,1.15,s.lit);a.lamp(23,56);a.lamp(160,56);
      const row=s.row||['LIGHT','SHEET','STAGE'][i];
      for(let j=0;j<5;j++){
        const x=35+j*24;
        panel(x,71,19,18,row[j]==='·'?slate:teal);
        a.text(x+9,75,row[j],paper,2);
      }
      return;
    }
  }


  function photograph(a,s){
    const {r,e,f,box,panel,line,tree,skyline,gear,boat,tag}=a;
    const after=!!s.photo;
    skyline(48);r(0,42,184,51,olive);
    if(s.i===0){
      panel(3,30,52,48,wood);f([[0,30],[27,13],[58,30]],plum);panel(26,36,20,24,teal);
      r(36,47,1,13,wood);
      for(let i=0;i<(after?4:3);i++)panel(22+i*5,54+i*6,44,7,stone);
      if(!after){
        for(let x of [92,119])gear(x,72,7);
        r(83,60,46,6,wood);panel(84,52,44,9,stone);
        r(78,63,5,11,slate);e(78,59,4,4,paper);r(74,69,3,9,plum);r(80,69,3,9,plum);
      }
      tree(150,79,after?1.1:.85);
      for(let j=0;j<6;j++)r(139+j*4,after?52:57,1,22,steel);
      for(let j=0;j<3;j++)r(139,(after?52:57)+j*10,21,1,steel);
    }
    if(s.i===1){
      f([[0,49],[142,42],[70,81],[0,81]],lake);
      for(let j=0;j<22;j++)r(7+noise(6,j)%60,52+noise(j,3)%24,7,1,sky);
      boat(36,66,.66);
      if(after){
        f([[78,88],[108,88],[171,40],[162,40]],toast);
        line(74,80,155,43,wood,2);
      }else{
        for(const x of [141,152]){
          r(x-2,57,5,18,x===141?wine:slate);e(x,53,4,4,paper);
          for(const j of [-1,1])r(x+2*j,73,1,6,ink);
        }
        r(105,57,21,11,plum);r(102,51,9,11,wood);r(99,56,8,5,wood);
        for(const j of [0,3,14,17])r(106+j,67,2,10,plum);
        for(const j of [0,5])r(102+j,45,2,8,ink);
        r(105,53,1,1,cream);
      }
      panel(88,57,5,17,wood);line(47,71,90,58,paper);
    }
    if(s.i===2){
      panel(75,30,63,40,wood);f([[67,34],[108,12],[145,34]],plum);
      for(let i=0;i<3;i++){
        panel(81+i*18,38,15,25,teal);r(84+i*18,40,8,13,sky);panel(76+i*4,66+i*4,59,4,stone);
      }
      tag(107,23,'LIBRARY',plum);
      const x=after?134:54;
      panel(x-10,44,20,29,stone);panel(x-22,69,44,8,steel);
      e(x,42,25,9,ink);e(x,40,24,8,paper);
      f([[x-8,40],[x-8,24],[x+14,40]],wood);line(x-8,39,x+24,29,ink,2);
    }
    r(0,0,184,92,'#b7864b3a');
    for(let i=0;i<70;i++)r(noise(3,i)%184,noise(i,7)%92,1,1,'#ffedbb99');
    for(let j=0;j<2;j++){
      r(0,89*j,184,3,paper);r(181*j,0,3,92,paper);
    }
    tag(19,8,after?'II':'I',plum);
  }
  function picture(base,s,n){
    const a=kit(base,n),{r,e,f,w,h,box,panel,line,deck,person,shelf,table,largeBook,shade,openBook,lamp,glint}=a;
    const shadeOf=id=>FarmBinderyEditions.stock[id]?.[1]||teal;
    const {kind}=s,wave=Math.sin(n*.22);
    if(kind==='past')return photograph(a,s);
    if(!['scissors','cabinet','press','book','sew','break','dinner','curtain'].includes(kind)){
      gatePicture(a,s,n);return;
    }
    deck(0,wood);
    if(kind==='cabinet'){
      for(let i=0;i<6;i++)shelf(i*33+9,91,33,5);
      panel(28,7,128,81,plum);
      for(let i=0;i<6;i++){
        const x=33+(i%3)*40,y=12+Math.floor(i/3)*37;
        panel(x,y,38,34,shadeOf(i));
        r(x+4,y+6,30,13,paper);a.text(x+19,y+10,'NO '+(i+1),plum);
        e(x+19,y+25,4,4,ink);e(x+19,y+24,3,3,sun);
      }
      if(s.count)a.pile(162,91,Math.min(8,s.count));
      return;
    }
    if(kind==='scissors'){
      const here=s.i||0;
      a.runner(3,6,178,81,teal);
      for(let i=0;i<5;i++){
        const x=15+i*32,choice=s.cuts?.[i];
        for(let j=0;j<2;j++){
          const keep=choice===j,y=16+32*j;
          panel(x,y,26,28,keep?sun:choice==null?cream:steel);
          for(let line=0;line<5;line++)r(x+4,y+4+4*line,16-line%2*3,1,keep?wood:plum);
          if(keep){r(x+19,y,4,11,wine);glint(x+20,y+9);}
        }
      }
      a.near(29+here*32,46+2*wave,.87,()=>a.scissors(0,0,.33+.19*wave));
      return;
    }
    if(kind==='press'){
      r(0,0,w,h,slate);a.press(91,83,.97);
      for(let i=0;i<4;i++){
        const x=6+i%2*118,y=6+Math.floor(i/2)*41,selected=i===s.selected;
        panel(x,y,54,38,selected?red:teal);
        for(let j=0;j<2;j++){
          const u=x+4+j*23;
          box(u,y+4,23,30,selected?sun:cream);
          a.text(u+12,y+11,String(s.plates[i][j]),ink,3);r(u+4,y+28,16,1,rust);
        }
        if(selected)glint(x+2,y+3);
      }
      return;
    }
    if(kind==='sew'){
      const color=shadeOf(s.ink),path=s.path;
      panel(8,5,168,83,color);
      for(let j=0;j<2;j++){
        panel(13,10+j*37,158,35,paper,cream);
        for(let k=0;k<4;k++)r(34,17+j*37+k*6,101-k%2*26,1,'#83493999');
      }
      for(let i=0;i<5;i++){
        const x=32+i*30;
        e(x,46,6,6,ink);e(x,46,5,5,cream);e(x,46,3,3,plum);
        a.text(x,66,String(i+1),plum,2);
      }
      if(path.length){
        line(92,46,88,62,wine,2);line(88,62,70,58,wine,2);
        if(path.length===8){
          line(92,46,98,59,wine,2);line(98,59,113,63,wine,2);
          line(86,55,98,55,red,2);
        }
      }
      for(let j=1;j<path.length;j++){
        const x=2+path[j-1]*30,u=2+path[j]*30,y=j%2?46:42;
        line(x,y,u,y,j%2?wine:teal,3);
      }
      const end=path.at(-1)||3,x=end*30+2;
      const v=20+Math.round(wave*2);
      line(x,46,x+11,v,steel,2);line(x+1,43,x+12,v,glow);
      line(x+12,v,x+16,v-8,red);line(x+16,v-8,x-8,6,red);
      glint(x,46);
      return;
    }
    if(kind==='book'){
      a.runner(8,4,168,84,plum);
      a.pile(26,78,6);a.tea(160,61,red);a.pencil(141,77);
      if(s.second!=null)largeBook(69,75,shadeOf(s.second),s.ms,1.22);
      largeBook(s.second!=null?105:90,83,shadeOf(s.ink),s.ms,1.44);
      glint(s.second!=null?123:108,29+wave);
      return;
    }
    if(kind==='break'){
      panel(0,0,w,37,teal);a.pile(21,42,5);a.pile(161,41,6);openBook(91,43,1.36);
      a.tea(143,45,red);
      const cols=[lake,wine,iris];
      for(let j=0;j<8;j++){
        const v=s.slots[j],x=5+j*22,lit=s.free>=0&&j>=s.free&&j<s.free+3;
        panel(x,53,19,31,!v.length?(lit?sun:paper):v.length>1?red:cols[v[0]]);
        if(v.length)v.forEach((k,index)=>{
          a.text(x+9,57+index*8,['P','I','B'][k],paper);
          if(k===s.sel)r(x+3,74,13,4,mint);
        });
        else e(x+9,68,3,3,lit?teal:toast);
      }
      return;
    }
    if(kind==='dinner'){
      a.runner(18,6,148,80,red);
      for(let j=0;j<6;j++){
        const x=47+45*(j<3?j:5-j),y=j<3?26:65,on=s.path.includes(j),lit=j===s.mark;
        e(x,y,22,16,lit?sun:plum);e(x,y,19,14,paper);e(x,y,17,12,on?cream:stone);
        if(on){
          if(j===0){e(x,y,12,7,copper);for(let i=-1;i<=1;i++)line(x+6*i-3,y+3,x+6*i+2,y-3,paper,2);}
          if(j===1)panel(x-9,y-4,18,10,sun);
          if(j===2)a.near(x,y+8,.5,()=>a.soup(0,0));
          if(j===3){e(x,y,10,7,sun);e(x,y,8,5,cream);e(x,y,7,4,sun);}
          if(j===4)a.tea(x,y+6,blue);
          if(j===5){panel(x-4,y-6,9,13,cream);r(x-4,y-6,9,4,steel);}
        }
        if(lit)glint(x+15,y-10);
      }
      for(let x of [8,175])lamp(x,45);
      return;
    }
    if(kind==='curtain'){
      a.skyline(61,true);deck(69);
      [50,134].forEach((x,j)=>{
        panel(x-38,4,76,72,shadeOf(j?s.other:s.ink));box(x-31,10,62,60,plum);
        e(x,41,26,26,sun);e(x,40,25,24,paper);
        person(s.actors[j],x,70,2,j?'left':'right');
        for(let q of [-1,1])f([[x+32*q,9],[x+17*q,9],[x+25*q,37],[x+15*q,69],[x+32*q,69]],wine);
        panel(x-35,68,70,6,wood);
      });
      for(let j=0;j<9;j++)e(12+j*20,84,3,3,j%3===0?cream:sun);
      a.tag(92,76,'ACT '+(s.i+1),iris);
    }
  }
  return {floor,picture};
})();
