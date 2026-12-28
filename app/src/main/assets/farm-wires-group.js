/* The back steps of the wash house after closing. There are forty
   actual people in the picture. You can point to any of them. */
'use strict';
window.FarmWireGroup=(()=>{
  const L=FarmWireLife,F=FarmWireFigures,A=FarmSkyArt;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const keys=L.nights.flatMap(n=>n.cast),near=[34,35,33,36];
  function seats(n){
    const front=L.nights[n].cast,back=keys.filter(k=>!front.includes(k));
    return Array.from({length:40},(_,i)=>{
      const close=near.indexOf(i),row=Math.floor(i/10),col=i%10;
      const x=10+20*col+(row%2?1:-1)+(row===3?(col<5?-1:1)*7:5);
      return {key:close===-1?back.shift():front[close],x:Math.min(198,Math.max(10,x)),
        y:[51,70,89,112][row],row,col};
    });
  }
  let wall,actor;
  function background(){
    if(!wall){
      wall=Object.assign(document.createElement('canvas'),{width:208,height:120});
      const a=FarmPlacesArt.kit(wall),{r,e,box,line}=a;
      a.fade(0,67,[ink,violet,sky,red]);
      for(let i=0;i<42;i++){
        let x=FarmArt.noise(i,0)%208,y=FarmArt.noise(i,1)%26;r(x,y,1,1,white);
      }
      for(let i=0;i<2;i++){
        let x=i?125:-6;
        box(x,12,90,61,teal,ink,silver);
        box(x-6,8,100,10,pine,black,silver);r(x-2,14,97,3,blue);
        for(let j=0;j<3;j++)FarmWirePan.pane(a,x+5+j*27,24,23,32,sky);
      }
      for(let j=0;j<4;j++)box(-3,42+j*19,214,29,[plum,wood,rust,wine][j],ink,sand);
      for(let u of [0,1]){
        line(u?208:0,1,104,18,black);
        for(let v=0;v<9;v++){
          const x=(u?208:0)+(u?-1:1)*(v*12+4),y=3+2*v;
          e(x,y,5,5,'#ffac614d');e(x,y,2,2,v%2?gold:pearl);
        }
      }
      box(74,4,60,12,red,ink,pink);a.text(104,8,'WASH AND FOLD',pearl);
    }
    return wall;
  }
  function player(a,x,y,dir,step,scale=1.4){
    actor??=FarmSprites.create(AvatarMaker.namedPreset('jason','Male'),0,40,false);
    a.e(x,y,10,3,shadow);
    a.d.drawImage(actor.frame(dir,step),x-Math.round(12*scale),y-Math.round(32*scale),Math.round(24*scale),Math.round(32*scale));
  }
  // Fifteen beats on the way in and twenty on the way back out again.
  // At the very end they all look at the photographer.
  function group(a,t,n=0,chosen=''){
    const {r,e,line}=a,p=seats(n);
    a.d.drawImage(background(),0,0);
    for(const {key,x,y,row,col} of p){
      const late=t>26&&(col*3+row)%7<Math.min(7,t-26);
      let dir=late?(x<106?'right':'left'):'down';
      if(t<12&&(col+2*row)%3===1)dir=x<104?'right':'left';
      const hop=(t+row*2+col)%11===7&&t<18||t>28&&t<33&&row===3;
      F.actor(a,key,x,y-(hop?2:0),dir,0,1.05,true);
      if(key===chosen){
        for(let h of [-1,1]){r(x+9*h,y-32,1,12,gold);r(x+9*h-(h>0?4:0),y-32,5,1,gold);}
        r(x-3,y-33,7,1,gold);e(x,y-34,2,2,pearl);
      }
    }
    const y=F.lerp(t,2,14,160,113),x=F.lerp(t,2,14,122,104),step=t<14?F.step(t):0;
    player(a,x,y,t<14?'up':t===14||t===15?'left':'down',step,1.14);
    if(t>24){
      F.hand(a,96,97,88,95,deep);F.hand(a,114,98,121,95,red);
      if(t>28)for(let x of [31,155,182]){r(x,79,2,5,pearl);r(x+4,83,2,3,cream);}
    }
    if(t<16){
      e(106,53,9,9,ink);a.text(106,49,String(Math.ceil((16-t)/2)),cream,2);
    }
    if([16,28].includes(t))r(0,0,208,120,'#fffdec88');
  }
  function doorstep(a,t,close=false){
    const {r,e,line,box}=a;
    a.d.drawImage(FarmWirePan.plate(0),-71,0);
    r(0,0,208,120,'#11123580');
    F.actor(a,'breezy',close?99:63,100,'right',0,1.8);
    player(a,close?129:147,105,'left',0,2);
    if(close){
      F.hand(a,107,73,112,81,wood);F.hand(a,124,73,114,81,blue);
    }
    e(38,107,28,3,shadow);box(14,81,50,23,teal,ink,mint);box(9,80,59,6,blue,ink,mist);
    for(let i=0;i<6;i++)e(18+i*8,77+i%2*2,9,6,i%2?pearl:cream);
    F.camera(a,38,69,plum);if(t%14<7)r(44,65,3,2,red);
    for(let i=0;i<11;i++){
      const x=(i*71+t*2)%218,y=86+(i*11)%23+A.pulse(i+t);
      r(x,y,1,1,mist);
    }
  }
  function pick(n,x,y){
    let best,dist=Infinity;
    for(let p of seats(n)){
      const d=Math.hypot(x-p.x,y-p.y+23);
      if(d<dist){dist=d;best=p;}
    }
    return dist<14?best:null;
  }
  return {group,doorstep,seats,pick};
})();
