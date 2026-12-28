/* Paint the square around the real compass bearings. The path back to
   arrivals is a covered arch, with the landscape visible through it. */
'use strict';
window.FarmJunction=(()=>{
  // left and right architecture, trim, garden, street surface
  const streets={
    austin:['porch','mercado','#287474','oak','dust'],
    boone:['college','lodge','#bf7132','fir','pool'],
    charlotte:['porch','lodge','#357c63','oak','field'],
    wilmington:['porch','porch','#3e86a0','oak','pool'],
    escondido:['mission','mercado','#bf502c','palm','dust'],
    santabarbara:['mercado','mission','#287d81','palm','pool'],
    losangeles:['dome','deco','#337778','palm','dust'],
    seattle:['market','loft','#b3453e','fir','pool'],
    edmonton:['college','deco','#396591','fir','field'],
    waterloo:['college','loft','#bf8c28','oak','field'],
    newyork:['deco','brownstone','#406573','oak','stone'],
    london:['clock','brownstone','#ad3640','oak','stone'],
    paris:['mansard','cafe','#346d75','oak','stone'],
    beijing:['gate','court','#b43129','willow','stone'],
    hyderabad:['minaret','market','#257770','palm','dust']
  };
  const ink='#402637',dark='#663440',oak='#9c5238',sun='#ffca6d',milk='#fff1ba',navy='#26495e';
  const noise=FarmArt.noise;
  function square(a,c,t,legs){
    const {d,r,e,f,box,line,text,flowers,stamp,w,h}=a;
    const [left,right,trim,garden,street]=streets[c.id],{night,month}=t;
    const ice=['waterloo','edmonton','boone'].includes(c.id)&&(month>=10||month<3);
    const stone=street==='stone',pool=street==='pool';
    const horizon=FarmWalks.scene(c,t).canvas;
    d.drawImage(horizon,-10,0,320,282);
    const grass=ice?'#daece9':stone?'#9cbb72':street==='dust'?'#b7c755':'#8bc653';
    r(0,73,w,174,grass);
    for(let i=0;i<980;i++){
      const x=noise(i,8)%w,y=74+noise(i,9)%173;
      e(x,y,2+i%5,1+i%2,i%2?'#394f5714':'#f8ffab26');
      if(i%4===0){r(x,y-1,1,3,'#38634861');r(x-2,y,2,1,'#38634861');r(x+1,y-1,1,2,milk);}
    }
    // Inset stone rim and two shades of crushed gravel unify the paths.
    const paths=[[52,124,248,124],[150,100,150,180],[53,98,53,124],[247,98,247,124],
      ...legs.map(l=>[150,179,150+l.dx*161,179+l.dy*135])];
    const gravel=ice?['#9eb6cc','#c5d4dd','#ecf5f2']:stone?['#987468','#cd9b7f','#ebc09a']:['#b0824b','#e5ad63','#ffd484'];
    for(let i=0;i<3;i++)for(const [x,y,u,v] of paths){
      const n=[13,12,10][i];
      line(x-n,y-n,u-n,v-n,gravel[i],n*2+1);
    }
    for(const [x,y,u,v] of paths)for(let i=0;i<Math.hypot(u-x,v-y)*.6;i++){
      const p=(noise(x+i,y)%100)/100;
      r(x+(u-x)*p+noise(i,3)%15-8,y+(v-y)*p+noise(i,2)%17-8,1+i%4,1,i%3===0?'#fff7d388':'#b567373e');
    }
    // Mosaic compass rose
    for(const [j,color] of [dark,sun,trim,milk,gravel[1]].entries())e(150,179,36-j*2,24-j*1.5,color);
    for(let i=0;i<8;i++){
      const pt=(s,b)=>[150+s*Math.sin(i*Math.PI/4)+b*Math.cos(i*Math.PI/4),179+(.69*(-s*Math.cos(i*Math.PI/4)+b*Math.sin(i*Math.PI/4)))];
      f([pt(i%2?15:23,0),pt(0,5),pt(0,0)],trim);
      f([pt(i%2?15:23,0),pt(0,-5),pt(0,0)],milk);
    }
    function tree(x,y){
      if(garden==='palm'){
        e(x,y,12,3,'#46623885');
        for(let j=0;j<30;j++){
          const u=x+Math.round(4*Math.sin(j/9));
          r(u-2,y-j,5,1,oak);r(u-2,y-j,j%4?1:4,1,'#db9452');
        }
        for(let i=-3;i<=3;i++)for(let j=0;j<14;j++){
          const u=x+i*j*.52,v=y-29-j*(2.3-Math.abs(i)*.43)+j*j*.10;
          r(u-2,v,4,5,'#1c6247');r(u-2,v,3,2,i%2?'#7fbb34':'#4c9d46');
          if(j%3)r(u-2,v,2,1,'#c2dc5e');
        }
        for(let i=-1;i<2;i++)e(x+i*3,y-27+i%2,2,2,oak);
      }else{
        stamp(garden==='fir'||ice?'pine':'tree',x,y,x%3);
        if(ice)for(let i=0;i<4;i++)e(x-1,y-39+i*8,3+2*i,2,'#ecfaff');
        if(garden==='willow')for(let j=-16;j<19;j+=3){
          const n=noise(j,x)%12;
          r(x+j,y-26,1,n+9,'#285c4b');r(x+j+1,y-28,1,n+9,'#9bc73f');
        }
      }
    }
    for(let x=-7;x<320;x+=24){
      if(Math.abs(x-150)<45)continue;
      tree(x,85+noise(x,2)%7);
    }
    // The archway frames a glimpse of the skyline, not a third shop.
    const arch=c.id==='beijing',pier=c.id==='hyderabad';
    e(150,102,32,5,'#3e324448');
    for(const x of [125,175]){
      box(x-5,56,11,47,arch?'#b7342c':trim,ink,sun);
      r(x-3,65,2,33,sun);
      for(const y of [64,91,98])box(x-7,y,15,6,oak,ink,sun);
      if(arch||pier){e(x,50,7,7,ink);e(x,50,6,6,sun);r(x,38,1,8,ink);}
    }
    f([[116,64],[116,56],[150,43],[184,56],[184,64],[166,64],[150,55],[134,64]],ink);
    for(let i=0;i<3;i++)for(const dx of [-1,1])line(149,46+i*3,149+dx*32,58+i*2,i===1?trim:sun,2);
    for(const x of [137,163])line(x,63,x+(x<150?-9:9),77,oak,3);
    for(let y=96;y<108;y+=4){r(131, y,38,4,oak);r(131,y,38,2,milk);}
    box(124,56,53,14,navy,ink,sun);text(150,61,c.id==='boone'?'CLT COACH':c.code+' PATH',milk);
    for(const x of [119,181]){r(x,65,1,9,ink);box(x-3,73,7,10,arch?'#e94e30':sun,ink,milk);r(x-1,75,2,6,milk);}
    const lamps=[];
    function building(x,kind,name,variant){
      const tiled=['mission','mercado','gate','court'].includes(kind);
      const city=['loft','deco','brownstone','mansard','cafe','clock','college'].includes(kind);
      const oriental=kind==='gate'||kind==='court';
      const awning=['market','mercado','cafe'].includes(kind);
      const roof=oriental?'#376875':tiled?'#c1502b':city?'#415777':variant?'#396779':'#c04934';
      const wall=oriental?'#b2392a':tiled||kind==='dome'||kind==='minaret'?'#ffe2a1':
        ['cafe','mansard'].includes(kind)?'#f2c996':city?'#bd6a4c':variant?'#f4b767':'#ffdb88';
      const base=city?43:58;
      e(x,101,42,6,'#4024374f');
      if(kind==='porch'||kind==='lodge'){
        const image=FarmArt.stamp('cottage',variant+(kind==='lodge'?1:0));
        d.drawImage(image,x-46,27,92,82);
      }else{
        box(x-33,base,67,102-base,wall,ink,milk);
        for(let y=base+4;y<98;y+=4){
          r(x-32,y,65,1,'#7e393635');
          for(let j=0;j<7;j++)r(x-31+j*9+y%8,y-3,1,3,'#88454235');
        }
        r(x+27,base,5,101-base,'#71383a63');
        for(const i of [-32,-28,26,30])r(x+i,base+1,2,100-base,milk);
        if(city){
          for(const dx of [-21,-7,7,21]){
            box(x+dx-5,43,11,13,navy,ink,milk);
            r(x+dx-3,45,7,9,night?sun:'#77bfc9');r(x+dx,44,1,11,milk);r(x+dx-4,48,9,1,navy);
          }
          if(kind==='mansard'||kind==='cafe'){
            f([[x-37,42],[x-26,22],[x+26,22],[x+37,42]],ink);
            f([[x-34,41],[x-25,24],[x+25,24],[x+34,41]],roof);
            for(const dx of [-20,0,20]){box(x+dx-6,29,13,12,navy,ink,milk);r(x+dx-3,31,7,8,night?sun:'#87c5d0');}
            box(x+16,18,8,11,oak,ink,milk);
          }else{
            for(let i=0;i<3;i++)box(x-34+i*8,36-i*5,69-16*i,7,kind==='deco'?trim:wall,ink,sun);
            if(kind==='clock'){
              box(x-10,15,21,23,oak,ink,sun);
              f([[x-12,16],[x,2],[x+12,16]],navy);
              e(x,27,8,8,ink);e(x,27,7,7,milk);r(x,21,1,7,ink);r(x,27,5,1,ink);
            }
          }
        }else if(['minaret','dome'].includes(kind)){
          e(x,54,26,24,ink);e(x,54,24,22,trim);
          e(x-7,47,12,13,'#ffffff29');r(x-1,24,3,8,ink);r(x,24,1,6,sun);
          for(const dx of [-27,27]){
            if(kind==='minaret'){box(x+dx-5,34,11,29,wall,ink,sun);e(x+dx,34,6,5,trim);r(x+dx,24,1,6,ink);}
            else box(x+dx-6,46,13,14,milk,ink,sun);
          }
        }else{
          for(const y of (kind==='gate'?[42,58]:[58])){
            const edge=oriental?5:0;
            f([[x-41,y-edge],[x-26,y-18],[x+26,y-18],[x+41,y-edge],[x+34,y+3],[x-34,y+3]],ink);
            for(let i=0;i<5;i++){
              const n=24+i*3;
              r(x-n,y-16+i*3,n*2,3,roof);
              for(let j=-n;j<n;j+=5)r(x+j,y-16+i*3,1,3,'#ffda8366');
              r(x-n,y-14+i*3,n*2,1,'#29244370');
            }
            if(oriental)for(const dx of [-1,1])line(x+31*dx,y-1,x+42*dx,y-9,sun,2);
          }
        }
        for(const dx of [-19,19]){
          box(x+dx-7,74,15,18,navy,ink,milk);
          r(x+dx-5,76,11,12,night?sun:'#77bdca');
          r(x+dx-4,76,2,11,milk);r(x+dx,76,1,13,navy);r(x+dx-5,81,11,1,navy);
          box(x+dx-8,90,17,5,oak,ink,sun);flowers(x+dx-6,89,4);
        }
        if(awning)for(let j=0;j<12;j++)box(x-36+j*6,67,7,9,j%2?milk:trim,ink,sun);
        box(x-8,74,17,28,oak,ink,milk);box(x-5,77,11,12,night?sun:navy,ink,sun);r(x+4,93,2,2,sun);
      }
      for(const dx of [-19,19])lamps.push([x+dx,83]);
      box(x-12,101,25,5,oak,ink,milk);
      const n=Math.max(22,3+Math.ceil(name.length*2+(name.match(/[MNW]/g)||[]).length));
      const post=x+(variant?-29:29);
      for(const dx of [-12,12]){r(post+dx-1,87,3,18,ink);r(post+dx,89,1,15,sun);}
      box(post-n,82,n*2+1,13,variant?trim:'#873930',ink,sun);text(post,86,name,milk);
      for(const dx of [-34,34])flowers(x+dx-6,101,4);
    }
    building(53,left,c.l,0);building(247,right,c.r,1);
    for(const x of [6,294])tree(x,107);
    for(const s of [-1,1]){
      const x=s<0?0:300,side=dx=>x-dx*s;
      if(pool){
        for(const [i,color] of ['#598344','#dfb261','#39607a','#4595ac','#66bbbe'].entries())
          e(x,184,65-i*3,42-i*3,color);
        for(let j=0;j<24;j++)r(side(noise(j,1)%40+6),166+noise(j,3)%35,5+j%7,1,'#fff1aa94');
        for(let j=0;j<6;j++){const u=side(12+j*5);e(u,198+j,5,2,'#2b8156');r(u,195+j,2,3,j%2?milk:'#ffb5a2');}
      }else{
        stamp(stone?'planter':'well',side(33),194);
        for(const x of [11,33,49])flowers(side(x)-7,204,4);
      }
      tree(side(14),161);tree(side(31),233);
      stamp('fence',side(22),242);flowers(side(37)-16,239,8);
      for(const n of [139,215])flowers(side(61)-10,n,5);
      const lamp=side(63);
      r(lamp-2,151,4,29,ink);r(lamp,151,1,26,sun);box(lamp-5,148,11,13,sun,ink,milk);
      r(lamp-2,151,4,8,milk);r(lamp-5,177,11,4,ink);r(lamp-1,145,3,4,ink);
      lamps.push([lamp,155]);
    }
    if(night){
      r(0,73,w,h-73,'#24234d72');r(0,27,w,46,'#23234030');
      for(const [x,y] of lamps){e(x,y,13,12,'#ffc45031');e(x,y,7,7,'#ffd77045');r(x-1,y-2,3,5,milk);}
    }
    const blocks=[];
    for(const x of [0,300]){
      for(const [y,width,height] of pool?[[155,45,56],[165,54,36],[176,60,15]]:[[180,45,15]])
        blocks.push({key:pool?'water':'garden',x:x?300-width:0,y,w:width,h:height});
    }
    function move(p,clock){
      if(pool)for(const x of [20,265])for(let i=0;i<5;i++)
        p.rect(x+Math.round(9*Math.sin(i+clock)),169+i*5,i+2,1,night?'#9dbded':'#fff1bb');
      for(let i=0;i<9;i++){
        const x=(i*37+Math.floor(Math.sin(clock+i)*6))%300,y=207+Math.round(10*Math.cos(clock+i*2));
        if(Math.sin(clock*2+i)>.27)p.rect(x,y,2,1,night?'#fff591':'#fffce4');
      }
    };
    return {blocks,move};
  }
  return {square};
})();
