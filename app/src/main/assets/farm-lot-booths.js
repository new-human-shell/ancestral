/* Six small games on the river landing. The buttons beside an
   attraction and the numbered parts of its picture are equivalent. */
'use strict';
window.FarmLotBooths=(()=>{
  const A=FarmLotArt,F=FarmLotBank,G=FarmLotGames,H=FarmLotFolk,W=FarmWireFigures;
  const {ink,black,blue,red,pink,sky,leaf,wood,cream,pearl,white,gold,teal,pine,sand,mint,grape,rust,plum,orange,shadow,edge,umber,
    bark,honey,paper,cocoa,sun,grass,moss,clay,mist,royal,deep,violet,sea,pool}=A.C;
  const points=(n,l)=>{
    const a=G.start(n,l),count=a.length;
    return a.map((v,i)=>{
      const t=i*Math.PI*2/count-Math.PI/2;
      switch(n){
        case 0:return [Math.round(18+i*172/(count-1)),54];
        case 2:return [Math.round(24+i*160/(count-1)),46];
        case 3:return [104+Math.round(70*Math.cos(t)),53+Math.round(38*Math.sin(t))];
        case 4:return [[21,71],[57,32],[100,58],[146,32],[185,71],[98,14],[98,91]][i];
        case 5:return [69+i%3*35,31+Math.floor(i/3)*38];
        default:return [0,0];
      }
    });
  };
  function paint(a,g){
    const {n,l,a:v,end}=g;
    const {r,e,box,line,text,f,fade}=a,p=points(n,l);
    fade(0,108,[ink,royal,n%2?pink:blue]);
    for(let i=0;i<90;i++)r(A.noise(i,1)%208,A.noise(i,2)%101,1,1,i%3?mist:sky);
    if(n===0){
      r(0,48,208,60,sea);
      for(let i=0;i<30;i++)r(A.noise(i,2)%208,50+A.noise(i,7)%56,11,1,pool);
      r(0,55,208,18,cocoa);r(0,71,208,4,ink);
      for(let i=0;i<28;i++)box(8*i,54,9,14,sand,edge,cream);
      p.forEach(([x,y],i)=>{
        if(v[i]){
          const left=v[i]===1;
          W.actor(a,H.keys[left?i:11+i],x,y+6,left?'right':'left',0,1,false);
          box(x-8,12,16,10,left?rust:teal,ink,white);
          const sign=left?1:-1;
          line(x-5,17,x+5,17,white);
          line(x+4*sign,17,x,14,white);
          line(x+4*sign,17,x,20,white);
        }
        box(x-7,76,15,16,v[i]?ink:teal,cream);text(x,80,String(i+1),pearl);
      });
    }else if(n===1){
      r(0,18,208,90,sea);
      for(let j=0;j<30;j++)r(49+A.noise(j,2)%90,22+A.noise(j,6)%84,11,1,pool);
      for(let x of [0,157]){box(x,13,51,95,wood,edge,sand);r(x+3,15,45,89,honey);}
      let count=[0,0];
      v.slice(1).forEach((side,i)=>{
        let x=side?182:25,y=21+count[side]++*16;
        box(x-20,y-3,41,14,i%2?deep:pine,ink,mint);
        text(x,y+2,G.animals[l][i].toUpperCase(),white);
      });
      F.boat(a,v[0]?129:77,83,true);
      A.board(a,104,9,v[0]?'BACK':'ACROSS',teal);
    }else if(n===2){
      for(let i=0;i<5;i++)r(0,24+i*10,208,4,plum);
      p.forEach(([x,y],i)=>{
        let u=v[i],theta=Math.PI*.5*u;
        e(x,y,18,18,ink);e(x,y,16,16,gold);e(x,y,14,14,u===0?mint:cream);
        for(let [s,t] of [[0,1],[1,0],[0,-1],[-1,0]])e(x+12*s,y+12*t,1,1,ink);
        line(x-1,y-1,x-1+9*Math.sin(theta),y-1-9*Math.cos(theta),u===0?teal:red,3);
        e(x,y,2,2,ink);A.board(a,x,72,String(i+1),teal);
      });
    }else if(n===3){
      for(let j of [-1,1])line(104,53,104+24*j,107,ink,4);
      for(let [x,y] of p)line(x,y,104,53,sand,2);
      p.forEach(([x,y],i)=>{
        let dest=(i+v.length/2)%v.length,correct=v[dest]===v[i];
        box(x-15,y-10,31,22,[ink,rust,blue,pine,violet][v[i]],correct?gold:ink,white);
        text(x-7,y-2,String(i+1),cream);
        text(x+5,y-5,'ABCD'[v[i]-1],white,2);
      });
      e(104,53,6,6,ink);e(104,53,4,4,sun);
    }else if(n===4){
      for(let [i,j] of G.wires(l)){line(...p[i],...p[j],ink,5);line(p[i][0]+2,p[i][1]+2,p[j][0]+2,p[j][1]+2,cream);}
      p.forEach(([x,y],i)=>{
        e(x,y,13,13,ink);e(x,y,10,10,v[i]?mint:red);
        text(x,y-5,String(i+1),v[i]?ink:white,2);
        if(v[i])r(x-5,y+6,11,1,leaf);
        else r(x-4,y+6,9,2,ink);
      });
    }else{
      e(22,20,11,11,gold);e(26,17,9,9,royal);
      box(47,8,114,90,edge,ink,sand);
      p.forEach(([x,y],i)=>{
        const u=v[i];if(!u){box(x-16,y-18,33,36,end?blue:ink,deep);return;}
        box(x-16,y-18,33,36,u===i+1?teal:royal,ink,mint);
        if(u!==1&&u!==4)line(x-15,y+4,x,y-7,gold);
        if(u!==3&&u!==5)line(x,y-7,x+15,y+4,gold);
        if(u===2||u===5)line(x,y-7,x,y+(u===2?17:-17),white);
        FarmSkyArt.sparkle(a,x,y-7,2,white);
        text(x,y+4,String(u),white,2);
      });
    }
  }
  function bind(c,g,move){
    const p=points(g.n,g.l);
    if(g.n===1||g.end)return;
    c.onclick=e=>{
      const b=c.getBoundingClientRect(),x=(e.clientX-b.x)*208/b.width,y=(e.clientY-b.y)*108/b.height;
      let near=Infinity,k;
      for(let [i,[u,v]] of p.entries()){
        const d=Math.hypot(u-x,v-y);if(d<near){near=d;k=i;}
      }
      // The arrows and number plates sit above and below the walkers.
      // A tap on either should select the same traveler as a tap on the coat.
      const hit=g.n===0?y>=12&&y<=92:near<32;
      if(hit&&g.moves.some(m=>m.u===k))move(k);
    };
  }
  return {paint,bind,points};
})();
