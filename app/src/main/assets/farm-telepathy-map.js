/* A pocket Seoul for Telepathy. Routes belong to this board, never to
   either player's world position. Coordinates are in 320 × 240 game pixels. */
'use strict';
window.FarmTelepathyMap=(()=>{
  const width=320,height=240,ink='#170f38',milk='#fff6db',gold='#ffcc65',
    pink='#ff86bd',mint='#71ffdd',lilac='#c8a6ff',blue='#72dcff';
  // These are also the centers of the HTML controls. Always keep the same
  // order as the seven places in the game protocol.
  const points=[[45,81],[152,81],[270,157],[43,146],[87,207],[204,207],[257,81]];
  const plaza=[152,152],routes=[
    [[152,94],[45,94]],[[152,94]],[[165,165],[262,165]],
    [[139,165],[54,165],[43,154]],[[139,165],[127,165],[127,208]],
    [[165,165],[166,165],[166,207]],[[152,94],[257,94]]
  ];
  const digits=['010110010010111','111001111100111','111001111001111',
                '101101111001001','111100111001111','111100111101111','111001010010010'];
  let background;

  function brush(canvas){
    const d=canvas.getContext('2d');
    function r(x,y,w,h,color){
      d.fillStyle=color;d.fillRect(Math.round(x),Math.round(y),w,h);
    }
    function line(x,y,u,v,color,size=1){
      const n=Math.max(1,Math.abs(u-x),Math.abs(v-y)),o=Math.floor(size/2);
      for(let i=0;i<=n;i++)r(x+(u-x)*i/n-o,y+(v-y)*i/n-o,size,size,color);
    }
    function oval(x,y,w,h,color){
      for(let j=-h;j<=h;j++){
        const a=Math.round(w*Math.sqrt(1-j*j/((h+.25)*(h+.25))));
        r(x-a,y+j,a*2+1,1,color);
      }
    }
    function box(x,y,w,h,fill,edge=ink){
      r(x,y,w,h,edge);r(x+1,y+1,w-2,h-2,fill);
    }
    function glow(x,y,c,size=8){
      oval(x,y,size,size,c+'17');oval(x,y,Math.ceil(size*.6),Math.ceil(size*.6),c+'34');
    }
    function star(x,y,c,s=2){
      r(x-s,y,s*2+1,1,c);r(x,y-s,1,s*2+1,c);r(x,y,1,1,milk);
    }
    return {d,r,line,oval,box,glow,star};
  }
  function paint(){
    const canvas=Object.assign(document.createElement('canvas'),{width,height});
    const {r,line,oval,box,glow,star}=brush(canvas);
    // Local, deterministic scenery. A redraw cannot change the board or
    // consume randomness from the rest of the game.
    let seed=613;
    function rand(n){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return Math.floor(seed*n/4294967296);
    }
    const light=[blue,lilac,gold,pink,'#ff9c78',milk];
    const sky=['#272058','#372a79','#503793','#71459e','#9250a4','#b15aa4','#da729e','#f58d91','#ffb98c'];
    sky.forEach((color,i)=>r(0,i*5,320,5,color));
    for(let i=0;i<65;i++)r(rand(320),rand(27),1,1,rand(2)?lilac:milk);
    for(const [x,y] of [[28,18],[74,9],[136,21],[218,8],[257,15],[298,8]])star(x,y,milk);
    glow(187,16,gold,15);oval(187,16,9,9,'#fff2b8');oval(191,13,8,8,sky[2]);
    for(const [x,y,w] of [[3,24,28],[43,17,17],[117,30,41],[222,24,24],[302,28,30]]){
      r(x,y,w,2,'#e883ad');r(x+6,y-2,w/2|0,2,'#ca71ab');r(x-5,y+3,w+5,1,'#ffaca6');
    }
    for(let x=0;x<width;x++){
      const h=Math.round(34+4*Math.sin(x/14)+4*Math.cos(x/29));
      r(x,h,1,50,'#824889');
      r(x,h+5,1,50,'#573477');
    }
    // Namsan hill and N Seoul Tower, with the narrow Lotte tower in the east.
    oval(103,46,32,13,'#402964');
    r(102,12,3,25,ink);r(103,12,1,24,lilac);r(103,4,1,13,ink);
    for(const y of [16,19]){r(99,y,9,3,ink);r(100,y,7,1,y===16?gold:pink);}
    r(101,11,5,2,milk);star(103,5,'#ff5996',1);glow(103,5,pink,4);
    for(let y=10;y<52;y++){
      const w=1+Math.floor((y-10)/7);
      r(286-w,y,w*2+1,1,ink);r(286-w,y,1,1,blue);
      if(y%3===0)r(287-w,y,w*2-1,1,'#9476da');
    }
    r(284,10,2,5,milk);r(287,9,1,5,pink);
    // Blocks of high-rises, lit apartment windows and rooftop antennas.
    function blocks(x,end,base,low,high,palette){
      while(x<end){
        const w=8+rand(10),h=low+rand(high-low),y=base-h;
        if(rand(3)===0){r(x+3,y-6,1,7,ink);r(x+3,y-6,1,1,pink);}
        r(x,y,w,h,ink);r(x+1,y+1,w-4,h-1,palette[rand(palette.length)]);
        r(x,y,w,1,'#8668af');r(x+2,y-2,w-5,2,ink);
        for(let xx=x+2;xx<x+w-3;xx+=4)
          for(let yy=y+3;yy<base-1;yy+=4)
            r(xx,yy,2,rand(2)+1,rand(4)?'#211b4d':light[rand(6)]);
        x+=w-1;
      }
    }
    blocks(-1,320,72,16,37,['#352a65','#56407f','#4e3377']);
    r(0,71,320,169,'#242352');
    for(let x=0;x<320;x+=3)r(x,72+rand(5),3,21,'#303365');
    function tree(x,y,s=4,blossom=false){
      const [dark,mid,bright]=blossom?['#63295d','#c75485','#ff92b1']:['#163050','#195369','#368786'];
      oval(x,y,s+2,2,'#131637');r(x-1,y-s,3,s,ink);
      oval(x,y-s-2,s+1,s+1,ink);oval(x,y-s-2,s,s,dark);
      oval(x-1,y-s-4,s-1,s-2,mid);r(x-s+2,y-2*s-1,s-1,2,bright);
    }
    function lamp(x,y){
      r(x-1,y-7,2,7,ink);r(x,y-5,1,4,'#99729a');
      glow(x,y-8,gold,6);box(x-2,y-10,5,5,gold);r(x-1,y-9,2,2,milk);
    }
    for(const [start,end] of [[-2,18],[72,121],[182,226],[287,323]])
      for(let x=start;x<end;x+=8)tree(x,78+rand(10),4+rand(5),rand(6)===1);
    function road(x,y,u,v){
      line(x,y,u,v,ink,11);line(x,y,u,v,'#756290',9);
      line(x,y,u,v,'#433a70',7);
      const n=Math.max(Math.abs(x-u),Math.abs(y-v));
      for(let k=1;k<n;k+=9)r(x+(u-x)*k/n,y+(v-y)*k/n,3,1,'#a992a5');
    }
    road(-5,94,325,94);road(-5,165,325,165);road(127,165,127,230);road(166,165,166,230);
    road(-5,226,325,226);
    for(let x=0;x<320;x+=11){
      tree(x,217+rand(3),5+rand(4),rand(5)===0);
      tree(x+rand(5),242+rand(3),6+rand(6),rand(7)===0);
    }
    // The Han River cuts across town. A long band of reflections follows
    // the north bank with smaller ripples near the moored excursion boat.
    const bank=x=>Math.round(121-.080*x+2*Math.sin(x/39));
    for(let x=0;x<320;x++){
      const y=bank(x);
      r(x,y-4,1,40,ink);r(x,y-3,1,1,'#9175a5');
      r(x,y,1,33,'#15559a');r(x,y,1,10,'#293881');
      r(x,y+10,1,9,'#18468d');r(x,y+27,1,5,'#146ba5');
      r(x,y+32,1,1,'#48b4c5');r(x,y+35,1,1,'#715785');
      if(x%6===0)r(x,y-2,2,1,gold);
    }
    for(let i=0;i<260;i++){
      const x=rand(width);
      r(x,bank(x)+rand(30)+1,rand(6)+1,1,rand(4)?'#4264b9':'#569dd0');
    }
    for(const x of [11,35,83,109,137,177,213,258,300]){
      const c=light[rand(6)];glow(x,bank(x),c,7);
      for(let j=0;j<13;j++)r(x+rand(6)-3,bank(x)+j*2,rand(6)+1,1,c+(j<5?'99':'66'));
    }
    for(let x=0;x<320;x+=10){
      if(x<133||x>172)tree(x,bank(x)-6,4+rand(3),rand(6)===0);
      if((x>57&&x<113)||(x>183&&x<239))tree(x,156+rand(4),5+rand(3),rand(4)===0);
    }
    // Two illuminated spans. Paths follow the central crossing.
    function bridge(x){
      const y=bank(x);
      r(x-11,y,23,33,'#0c2254');
      road(x,95,x,x===152?152:165);
      for(const s of [-1,1]){
        const u=x+s*7;
        r(u-1,y-2,3,37,ink);r(u,y-2,1,36,'#ff7d88');
        for(const yy of [y+1,y+29]){
          box(u-2,yy-6,5,13,'#824a9a');r(u-1,yy-6,2,11,'#ffa088');
          glow(u,yy-6,gold,6);r(u-1,yy-7,3,2,milk);
        }
        for(let i=0;i<28;i++){
          const v=Math.round(4*Math.sin(Math.PI*i/28));
          r(u+s*v,y-4+i,1,1,i%3?gold:milk);
          if(i%4===0)line(u,y-4+i,u+s*v,y-4+i,'#ffbe85');
        }
      }
    }
    bridge(152);bridge(306);
    for(const x of [14,75,127,181,223,289])lamp(x,90);
    for(const x of [19,68,122,184,230,302])lamp(x,222);
    // 1. Dance practice studio. A sprung wood floor, speakers and mirror.
    function studio(x,y){
      box(x,y,53,34,'#694588');box(x+2,y+4,49,25,'#251a49');
      r(x-2,y,57,3,ink);r(x,y,53,1,mint);r(x+5,y+2,43,1,'#358eaa');
      for(let j=0;j<4;j++){
        const a=x+9+j*9;
        r(a,y+7,8,12,'#757cbd');
        line(a,y+14,a+6,y+8,'#a9cef4',2);r(a,y+7,8,1,milk);
      }
      for(let j=0;j<4;j++)r(x+3,y+19+j*2,47,2,j%2?'#c27167':'#f39c6a');
      for(const a of [x+3,x+44]){
        box(a,y+12,6,12,'#4c3772');
        for(const b of [y+15,y+20]){oval(a+2,b,2,2,ink);r(a+2,b,1,1,mint);}
      }
      for(const a of [x+19,x+33]){
        const v=a<x+25?1:-1;
        oval(a,y+11,2,2,ink);r(a-2,y+13,5,5,ink);
        line(a,y+14,a+v*6,y+9,ink,2);line(a,y+14,a-v*4,y+15,ink,2);
        line(a,y+17,a-3,y+22,ink,2);line(a,y+17,a+3,y+22,ink,2);
        r(a-1,y+14,3,2,v>0?mint:pink);r(a-4,y+22,3,1,milk);r(a+2,y+22,3,1,milk);
      }
      r(x+2,y+29,49,1,mint);
    }
    studio(19,46);
    // 2. A steaming mandu sign above a little red-tiled kitchen.
    function shop(x,y){
      box(x+3,y+13,45,23,'#a14056');
      for(let i=0;i<4;i++){
        const a=x+7+i*10;
        box(a,y+21,9,10,'#ffab4e');r(a+1,y+22,7,3,'#ffe086');
        r(a+4,y+22,1,8,'#984053');
      }
      for(let j=0;j<9;j++){
        const q=j+1;r(x+10-q,y+11+j,31+q*2,1,j%3?'#983b5b':'#fa745f');
      }
      r(x-1,y+19,53,2,ink);r(x,y+19,51,1,gold);
      for(const a of [x+2,x+48]){
        glow(a,y+25,'#ff7618',9);oval(a,y+25,3,4,'#ff563c');
        r(a-1,y+23,2,5,gold);r(a-2,y+20,5,1,ink);r(a-2,y+29,5,1,ink);
      }
      for(const dx of [-6,0,6])for(let i=0;i<6;i++)r(x+25+dx+Math.round(Math.sin(i)),y-3+i,2,1,'#ffdfce');
      oval(x+25,y+11,12,7,ink);oval(x+25,y+11,11,6,'#ffaf6a');
      oval(x+25,y+10,10,5,'#fff1b8');
      for(let j=-2;j<=2;j++)line(x+25+j*4,y+10,x+25+j*3,y+5,'#d98052');
      r(x+14,y+16,23,1,milk);
    }
    shop(127,43);
    // 7. A roof terrace with a telescope and strings of lights.
    box(232,59,51,24,'#654281');r(233,60,49,7,'#c47a8a');
    for(let x=235;x<281;x+=8)box(x,70,7,9,x%3?gold:'#583573');
    for(const x of [234,280])r(x,42,2,22,ink);
    for(let i=0;i<=46;i++){
      const y=43+Math.round(6*Math.sin(i*Math.PI/46));
      r(234+i,y,1,1,ink);
      if(i%5===3){r(233+i,y+1,3,2,i%2?gold:milk);glow(234+i,y+2,gold,4);}
    }
    box(239,55,12,8,'#db538b');r(239,59,12,2,pink);
    line(264,55,260,63,ink,2);line(264,55,268,63,ink,2);
    line(258,57,272,50,ink,4);line(261,55,270,50,blue,2);
    r(271,48,3,4,milk);star(276,44,milk,1);r(233,66,49,1,pink);
    // 4. Ferry and pier.
    for(let y=0;y<3;y++)r(24+y*3,132+y*2,39-y*6,2,y===0?milk:'#ef5f7d');
    box(30,123,26,9,milk);r(27,122,32,2,ink);r(29,122,28,1,'#f66174');
    for(let x=32;x<55;x+=5)r(x,125,3,4,'#204882');
    r(44,116,1,10,ink);r(45,116,7,4,pink);r(48,117,5,2,gold);
    for(let y=145;y<161;y+=3)r(35,y,17,2,'#ac6a62');
    for(const x of [33,51]){r(x,144,2,18,ink);lamp(x,159);}
    // 3. A concert bowl full of light sticks and a tiny thrust stage.
    function stadium(x,y){
      for(const s of [-1,1]){
        const u=x+s*28;
        line(u,y+1,u,y-21,ink,2);box(u-5,y-24,11,6,'#a591e4');
        for(const dx of [-3,0,3])r(u+dx,y-23,2,3,milk);
        glow(u,y-22,milk,9);
      }
      oval(x,y+6,35,14,ink);oval(x,y+5,34,13,'#744291');
      for(let j=-30;j<=30;j+=6)r(x+j,y+6,3,11-Math.floor(Math.abs(j)/5),lilac);
      oval(x,y,36,13,ink);oval(x,y,34,12,lilac);oval(x,y,30,10,'#42256e');
      for(let i=0;i<140;i++){
        const a=rand(628)/100;
        r(x+Math.cos(a)*(23+rand(7)),y+Math.sin(a)*(7+rand(3)),2,1,light[rand(6)]);
      }
      oval(x,y+1,20,6,ink);r(x-11,y-3,23,5,'#9d66e5');
      r(x-2,y,5,6,pink);r(x-7,y+4,15,2,milk);
      for(let i=-1;i<2;i++)line(x+i*7,y-3,x+i*15,y-18,i?pink:mint,2);
      r(x-13,y-4,27,2,milk);glow(x,y-5,lilac,11);
    }
    stadium(270,135);
    // 5. Karaoke. Lit musical notes on a purple marquee.
    blocks(-4,53,210,16,33,['#412253','#562f7c','#574086']);
    blocks(254,320,214,24,41,['#2f245c','#523b7b','#59467b']);
    box(63,177,49,32,'#753682');box(66,180,43,23,'#38215e');
    box(59,171,57,26,'#b73b8d');box(61,173,53,22,'#472164',pink);
    for(const x of [67,96]){
      glow(x+6,184,pink,8);
      r(x+3,177,11,3,pink);r(x+3,177,2,11,milk);r(x+12,177,2,9,milk);
      oval(x+1,188,3,2,pink);oval(x+10,186,3,2,pink);
    }
    star(87,184,gold,3);r(65,198,45,2,pink);
    for(const x of [67,99])box(x,201,8,7,blue);
    // 6. Market carts with striped awnings and lanterns.
    for(let j=0;j<3;j++){
      const x=170+23*j,y=j===1?177:182;
      const color=['#e94860','#219d9d','#db4974'][j];
      box(x,y+7,22,20,'#6d3152');r(x+2,y+8,18,10,'#ffb256');
      for(let i=0;i<6;i++){
        r(x-1+4*i,y,4,8,i%2?color:milk);
        r(x+4*i,y+8,3,2,i%2?color:gold);
      }
      for(let i=0;i<4;i++)oval(x+4+4*i,y+16,2,2,i%2?'#d84e47':milk);
      r(x,y+18,22,2,ink);r(x+1,y+20,20,2,gold);
      for(const dx of [2,19]){r(x+dx,y-5,1,6,ink);oval(x+dx,y-3,2,2,'#ff704b');r(x+dx,y-4,1,3,milk);}
    }
    for(const x of [55,119,137,155,245,255])tree(x,210,5+rand(3),x%3===2);
    // Meeting plaza, lights and road junctions.
    for(const dx of [-13,13])road(152,152,152+dx,165);
    oval(152,152,14,10,ink);oval(152,152,12,9,'#7864a3');
    oval(152,152,9,7,'#342962');star(152,152,gold,4);glow(152,152,gold,7);
    for(const x of [12,97,191,292]){r(x,222,9,4,ink);r(x+1,222,6,2,x%2?gold:pink);r(x+7,223,2,1,milk);}
    return canvas;
  }

  const valid=i=>Number.isInteger(i)&&i>=0&&i<points.length;
  function draw(canvas,{pick=null,mine=null,theirs=null,progress=1}={}){
    if(canvas.width!==width)canvas.width=width;
    if(canvas.height!==height)canvas.height=height;
    const {d,r,oval,glow,star}=brush(canvas);
    d.drawImage(background??=paint(),0,0);
    const reveal=valid(mine)&&valid(theirs),meet=reveal&&mine===theirs;
    const t=Math.max(0,Math.min(1,progress));
    function route(id,side,color){
      // Separate lanes through the same streets. Distance interpolation
      // makes even the two most distant answers arrive at the same time.
      const path=[plaza,...routes[id],points[id]],trail=[];
      const lengths=path.slice(1).map(([x,y],i)=>Math.hypot(x-path[i][0],y-path[i][1]));
      let left=t*lengths.reduce((a,b)=>a+b,0),steps=0;
      let tx=plaza[0],ty=plaza[1];
      for(let i=0;i<lengths.length;i++){
        const [x,y]=path[i],[u,v]=path[i+1],dist=lengths[i];
        for(let j=0;j<=Math.min(dist,left);j++){
          tx=Math.round(x+(u-x)*j/dist)+side*2;
          ty=Math.round(y+(v-y)*j/dist)+side*2;
          if(steps++%7<5)trail.push([tx,ty]);
        }
        if(left<=dist)break;
        left-=dist;
      }
      for(const [x,y] of trail)r(x-2,y-2,4,4,ink);
      for(const [x,y] of trail)r(x-1,y-1,2,2,color);
      return [tx,ty,color];
    }
    const tokens=reveal?[route(mine,-1,mint),route(theirs,1,pink)]:[];
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i],a=reveal?mine===i&&t===1:pick===i,b=reveal&&theirs===i&&t===1;
      const c=a&&b?gold:a?mint:b?pink:milk;
      if(a||b){glow(x,y,c,20);oval(x,y,13,13,c);star(x+13,y-10,c);star(x-13,y+10,c);}
      oval(x,y+1,11,11,ink);oval(x,y,10,10,a||b?ink:'#3e285f');
      oval(x,y,9,9,c);r(x-5,y-7,11,1,'#ffffff');
      const bits=digits[i];
      for(let j=0;j<bits.length;j++)if(bits[j]==='1')r(x-4+(j%3)*3,y-5+Math.floor(j/3)*2,3,2,ink);
    }
    if(reveal){
      for(const [x,y,c] of tokens){
        const here=c===mint?mine:theirs;
        // Stop beside the badge so its number is still readable.
        const [a,b]=points[here],s=c===mint?-1:1;
        const u=t===1?a+s*15:x,v=t===1?b:y;
        glow(u,v,c);oval(u,v,5,5,ink);oval(u,v,4,4,c);
        r(u-2,v-1,1,2,ink);r(u+1,v-1,1,2,ink);r(u-1,v+2,2,1,ink);
      }
      if(meet&&t===1){
        const [x,y]=points[mine];
        const rows=['01100110','11111111','11111111','01111110','00111100','00011000'];
        glow(x,y-21,pink,15);
        for(const outer of [1,0])rows.forEach((row,j)=>{
          for(let i=0;i<row.length;i++)if(row[i]==='1')
            r(x+2*i-8-outer,y+2*j-26-outer,2+outer*2,2+outer*2,outer?ink:'#ff548f');
        });
        r(x-5,y-24,3,2,milk);star(x-13,y-21,gold);star(x+13,y-21,gold);
      }
    }
  }
  return {points,draw};
})();
