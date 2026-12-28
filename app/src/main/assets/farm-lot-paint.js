/* The ticket office has one hook for each small thing left behind. */
'use strict';
window.FarmLotPaint=(()=>{
  const A=FarmLotArt,G=FarmLotGoods,S=FarmLotShops,F=FarmLotBank,B=FarmLotBuild;
  const {ink,black,blue,red,pink,sky,leaf,wood,cream,pearl,white,gold,teal,pine,sand,mint,grape,rust,plum,orange,shadow,edge,umber,
    bark,honey,paper,cocoa,sun,grass,moss,clay,mist,royal,deep,violet,sea,pool}=A.C;
  const c=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  function bell(a,x,y){
    const {r,e,box,line}=a;
    e(x,y,16,4,shadow);
    for(let u of [x-14,x+9])box(u,y-35,6,36,cocoa,edge,sand);
    box(x-17,y-38,35,7,wood,edge,sand);r(x-2,y-34,4,12,edge);
    e(x,y-20,9,10,rust);e(x-1,y-20,7,9,honey);r(x-5,y-24,3,6,cream);
    box(x-11,y-16,23,5,gold,edge,pearl);e(x,y-10,3,3,edge);
    r(x+6,y-29,2,22,cream);r(x+5,y-10,4,5,red);
  }
  function table(a,x,y,w){
    const {r,e,box}=a;
    e(x,y,w/2+2,5,shadow);
    for(let i of [-1,1])box(x+i*(w/2-4)-2,y-19,6,20,wood,edge,sand);
    box(x-w/2,y-26,w,22,wood,edge,sand);box(x-w/2-1,y-32,w+2,15,sand,edge,cream);
    for(let i=1;i<w/12;i++)r(x-w/2+12*i,y-15,1,9,cocoa);
  }
  function booth(a,x,y){
    table(a,x,y,47);
    S.awning(a,x-24,y-46,49,A.roofs[0]);
    for(let i of [-1,1])a.r(x+i*21,y-37,3,10,bark);
    A.board(a,x,y-19,'NEWS',teal);
    for(let i=0;i<3;i++)S.token(a,'paper',x-12+i*13,y-23);
  }
  function hall(a,q,dark){
    const {r,e,box,line}=a;const w=362;
    r(0,0,w,236,edge);
    for(let i=0;i<17;i++)box(i*22,2,23,112,cocoa,edge,sand);
    for(let j=0;j<11;j++){
      let v=103+j*13;
      for(let u=j%2?-35:0;u<w;u+=69)box(u,v,70,14,j%2?wood:clay,cocoa,sand);
    }
    box(0,100,w,9,bark,edge,sand);
    for(let j=0;j<4;j++){
      const x=[9,95,211,296][j];
      box(x,14,57,70,ink,edge,cream);
      for(let i=0;i<2;i++){
        box(x+5+i*24,20,22,50,dark?deep:mint,edge,dark?sky:white);
        r(x+8+i*24,24,4,41,dark?sea:mist);
        r(x+7+i*24,38,17,3,bark);
      }
      r(x-4,69,64,6,sand);r(x-3,74,63,3,edge);
    }
    box(100,6,162,107,rust,edge,cream);
    const hook=c(198,126);FarmLotLetters.display(FarmPlacesArt.kit(hook),q);
    a.d.drawImage(hook,105,11,152,95);
    A.board(a,181,1,'LOST AND KEPT',teal);
    table(a,52,124,84);
    for(let i=0;i<5;i++)S.token(a,'paper',26+i*12,95+i%2*6);
    A.board(a,53,106,'WANTED',teal);
    table(a,312,124,84);
    for(let i=0;i<3;i++)FarmLotGarden.monument(a,287+i*25,97+i%2*4,(q.day+12-i)%12,i%2);
    A.board(a,313,106,'PLANS',red);
    box(97,140,167,62,pine,ink,cream);box(101,144,159,54,teal,mint);
    for(let j=0;j<10;j++)e(111+j*15,170,3,3,j%2?cream:mint);
    bell(a,300,207);booth(a,55,209);
    A.board(a,181,220,'MARKET',red);A.flowers(a,90,219,40,3);A.flowers(a,231,219,40,5);
    A.pennants(a,0,7,86,15,dark);A.pennants(a,276,15,361,7,dark);
    if(dark)r(0,0,w,236,'#3c21502f');
  }
  function pier(a,q,dark){
    F.skyline(a,q,dark);
    const {r,e,box}=a;
    for(let j=0;j<9;j++){
      let v=157+j*12;
      for(let u=j%2?-41:0;u<F.W;u+=77)box(u,v,78,13,j%2?wood:clay,cocoa,sand);
    }
    A.fence(a,0,162,123);A.fence(a,188,162,243);
    for(let x of [23,404])A.lamp(a,x,176,dark);
    for(let x of [17,397])A.flowers(a,x-12,245,29,3);
    table(a,75,181,55);S.token(a,'wood',63,157);S.token(a,'fruit',80,154);S.token(a,'paper',92,155);
    A.board(a,74,164,'TRADE',teal);
    A.plaque(a,171,176,'PARK');A.plaque(a,265,177,'LIGHTS',true);
    table(a,352,179,48);S.token(a,'kite',344,154);S.token(a,'pie',361,154);A.board(a,353,163,'FAIR',red);
    A.board(a,216,238,'MARKET',teal);
    if(dark)r(0,157,F.W,100,'#1d154867');
  }
  function market(q,dark){
    const z=FarmLotGarden.build(q,dark);
    let a;
    return (d,p,clock,time,sprites)=>{
      a??=FarmPlacesArt.kit(d.canvas);
      const t=FarmSkyArt.motion()?Math.floor(clock*10):3;
      d.drawImage(z.c,0,0);
      for(let s of z.stamps)sprites.push({y:s.y,draw:()=>{
        d.drawImage(s.image,s.x-45,s.y-76);
        FarmLotGarden.pulse(a,s,t,dark);
      }});
      sprites.push({y:500,draw:()=>FarmLotGarden.animate(a,q,t,dark)});
      sprites.push({y:457,draw:()=>bell(a,396,457)});
      sprites.push({y:457,draw:()=>booth(a,174,457)});
    };
  }
  function paint(id,w,h,q,dark){
    if(id===0)return market(q,dark);
    const bg=c(w,h);(id===1?hall:pier)(FarmPlacesArt.kit(bg),q,dark);
    let a;
    return (d,p,clock)=>{
      d.drawImage(bg,0,0);
      if(id===1)return;
      a??=FarmPlacesArt.kit(d.canvas);
      F.current(a,q,FarmSkyArt.motion()?Math.floor(clock*12):30,dark);
    };
  }
  return {bell,table,booth,hall,pier,market,paint};
})();
