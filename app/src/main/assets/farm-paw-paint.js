/* Ink, enamel, orange fur. Integer pixels on a 224-wide contact print. */
'use strict';
window.FarmPawPaint=(()=>{
  const N=FarmArt.noise;
  const p={
    night:'#171327',black:'#0e1022',wine:'#432035',brick:'#913943',red:'#d94449',vermilion:'#ee6451',blush:'#fc9b85',
    ink:'#22233f',navy:'#293558',slate:'#42496a',lavender:'#8d83ae',silk:'#d2aed0',mauve:'#a1618d',plum:'#633568',
    rain:'#456ba1',sea:'#257c94',sky:'#61afd1',pale:'#a4e7eb',glass:'#cdf9ed',teal:'#345565',pool:'#234052',
    fir:'#204245',leaf:'#397256',jade:'#5aab71',mint:'#99d899',lime:'#d7e99a',aqua:'#54cbbd',
    wood:'#61323a',cocoa:'#7e453d',oak:'#9e5b42',clay:'#be7850',honey:'#d89249',rust:'#b94c2a',
    amber:'#f48b39',peach:'#ffb960',gold:'#ffce56',lemon:'#ffef83',butter:'#ffe4a7',milk:'#fff5cd',white:'#fffcf4'
  };
  const {night,black,wine,brick,red,vermilion,blush,ink,navy,slate,lavender,silk,mauve,plum,rain,sea,sky,pale,glass,
    teal,pool,fir,leaf,jade,mint,lime,aqua,wood,cocoa,oak,clay,honey,rust,amber,peach,gold,lemon,butter,milk,white}=p;
  const skies=[
    [night,'#29234b','#40386a','#73507f','#b57493',blush],
    ['#1b2044','#223360','#384d79','#486b90','#638fac',pale],
    ['#27224e','#4b3875','#81528e','#be6b8c','#e99d86',butter],
    ['#342551','#70436e','#a45272','#df775e','#fda962',lemon],
    ['#294568','#4378a1','#87b2cd','#dec4cf','#ffb796',milk]
  ];
  const coat={
    jing:[night,'#875dac','#efac80'],mira:['#523245',sea,'#db996d'],eli:[wood,teal,'#cf8a6e'],
    ruth:[silk,'#a34869','#e6ab87'],tracy:[oak,brick,'#edb789'],kira:[black,leaf,'#b97556'],
    eva:[wine,vermilion,'#df9367'],ramya:[black,'#8c4c82','#b46d4c'],jocelyn:[night,brick,'#bc754c'],
    breezy:[gold,red,'#bc734f'],tadeg:[wine,oak,'#e6a77f'],vanessa:[black,rain,'#c47850'],
    kathy:[cocoa,red,'#eab188'],mei:[black,sea,'#eeae7e'],luna:[night,vermilion,'#efa675'],reader:[wine,teal,'#d79467']
  };
  function kit(base,n=0){
    const {d,w,h,text,fade}=base;
    const round=Math.round;
    const r=(x,y,u,v,c)=>{if(u>0&&v>0)base.r(round(x),round(y),round(u),round(v),c);};
    const e=(x,y,u,v,c)=>base.e(round(x),round(y),Math.max(1,round(u)),Math.max(1,round(v)),c);
    const line=(x,y,u,v,c,size=1)=>base.line(round(x),round(y),round(u),round(v),c,size);
    const f=(points,c)=>base.f(points.map(([x,y])=>[round(x),round(y)]),c);
    const box=(x,y,u,v,c,b=night,hi='')=>{
      r(x,y,u,v,b);r(x+1,y+1,u-2,v-2,c);if(hi)r(x+1,y+1,u-2,1,hi);
    };
    const local=(x,y,scale,mirror,draw)=>{
      d.save();d.translate(round(x),round(y));d.scale(mirror?-scale:scale,scale);
      draw();d.restore();
    };
    const star=(x,y,c=lemon,size=2)=>{
      r(x-size,y,2*size+1,1,c);r(x,y-size,1,2*size+1,c);
      if(size>2){r(x-1,y-1,3,3,c);r(x,y,1,1,white);}
    };
    const glow=(x,y,c=gold,size=9)=>{
      e(x,y,size,size,c+'16');e(x,y,size*.66,size*.66,c+'23');e(x,y,size*.38,size*.38,c+'39');
    };
    const moon=(x,y,u=11,day=false)=>{
      glow(x,y,day?peach:butter,u*1.8);e(x,y,u,u,day?lemon:milk);
      if(day)for(let i=0;i<3;i++)r(x-u-1,y+1+i*3,u*2+3,1,peach);
      else{
        e(x-u*.28,y-u*.23,u*.19,u*.22,butter);
        e(x+u*.33,y+u*.34,u*.14,u*.14,butter);e(x-u*.08,y+u*.52,1,1,butter);
      }
    };
    const air=(phase=0,y=h,sun=false)=>{
      fade(0,y,skies[phase%5]);
      for(let j=0;j<44;j++){
        const x=N(j,44)%w,z=N(22,j)%Math.max(2,Math.floor(y*.82));
        if(j%13===3&&(n+j)%25<6)star(x,z,milk,1);else r(x,z,1,1,j%3?milk+'85':milk);
      }
      if(sun)moon(sun[0],sun[1],sun[2]||10,phase>=3);
      for(let j=0;j<10;j++){
        const x=(N(j,8)%310+Math.floor(n/8))%310-45,a=4+N(5,j)%Math.max(5,y-9);
        r(x,a,17+N(j,14)%49,1,milk+'32');r(x+4,a-1,10+N(9,j)%13,1,milk+'1c');
      }
    };
    const city=(y=h,color=navy,high=29,seed=1,lamp=gold)=>{
      let x=-9;
      for(let j=0;x<w;j++){
        const a=9+N(j,77,seed)%16,b=4+N(7,j,seed)%high,z=y-b;
        r(x,z,a,b,color);
        if(j%3)r(x+2,z-4,5,5,color);
        else f([[x-1,z+1],[x+a/2,z-6],[x+a+1,z+1]],color);
        if(j%4===2){r(x+6,z-9,1,10,color);r(x+2,z-7,9,1,color);}
        for(let u=x+3;u<x+a-2;u+=5)for(let v=z+4;v<y-1;v+=6)
          if(N(u,v,seed)%5<2)r(u,v,2,3,N(v,u)%4?lamp+'84':lamp);
        x+=a-1;
      }
    };
    const kettle=(x,y,c=glass,hot=true)=>{
      if(hot)for(let j=0;j<3;j++){
        const off=(n+j*4)%13;
        r(x-7+Math.sin((off+n*.4)*.55),y-8-off,2,3,white+'75');
      }
      line(x-3,y-4,x-7,y-8,night,3);box(x+3,y-8,6,6,wine);
      e(x,y-5,6,5,night);e(x,y-5,5,4,c);r(x-3,y-7,2,4,white);r(x-3,y-10,7,2,night);
      r(x-1,y-12,3,2,gold);r(x-8,y-8,4,1,c);r(x-4,y-1,9,1,honey);
    };
    const cup=(x,y,c=milk,heat=false)=>{
      if(heat)for(let j=0;j<3;j++){
        const z=(n+4*j)%11;
        r(x+Math.sin(z*.5+n*.1)*2,y-8-z,1,3,milk+'9f');
      }
      e(x,y-1,7,1,night);r(x-5,y-2,11,1,milk);
      box(x+2,y-7,6,5,c);r(x+4,y-5,2,2,wood);
      box(x-5,y-8,10,7,c,night,milk);r(x-3,y-6,1,3,milk+'ab');r(x-3,y-7,6,1,heat?oak:butter);
    };
    const lamp=(x,y,c=red,lit=true)=>{
      if(lit)glow(x,y,c,16);
      r(x-3,y-8,7,17,night);e(x,y,6,7,night);e(x,y,5,6,c);
      r(x-2,y-5,1,11,milk+'b3');r(x+2,y-5,1,11,wine+'75');
      r(x-3,y-7,7,1,gold);r(x-2,y+6,5,1,gold);
      r(x,y+8,1,4,c);r(x-1,y+10,3,2,gold);
    };
    const plant=(x,y,big=1)=>{
      local(x,y,big,false,()=>{
        for(let i=0;i<5;i++){
          const z=-9-N(x+i,y)%11,a=(i-2)*4;
          line(0,-4,a,z,fir);e(a,z,3,2,i%2?leaf:jade);
          r(a-1,z-1,3,1,i%2?jade:mint);
          if(i===1)star(a,z-2,peach,1);
        }
        box(-5,-7,11,7,brick,night,clay);box(-6,-8,13,3,clay);r(-3,-5,2,4,vermilion);
      });
    };
    const pages=(x,y,w=13,c=red,lean=0)=>{
      r(x+lean,y-5,w,5,night);r(x+lean+1,y-4,w-2,3,butter);r(x+lean+1,y-5,w-2,1,c);
      r(x+lean+1,y-1,w-2,1,c);r(x+lean+1,y-4,2,4,c);
    };
    const chair=(x,y,c=leaf,back=true)=>{
      line(x-6,y-15,x-5,y-1,night,2);line(x+4,y-7,x+6,y-1,night,2);
      if(back)box(x-8,y-18,6,12,c,night,mint);
      box(x-7,y-9,15,5,c,night,mint);
    };
    const ring=(x,y,c=gold)=>{
      box(x-1,y-9,3,3,c);e(x,y-5,4,4,night);e(x,y-5,3,3,c);
      r(x-5,y-4,11,3,night);r(x-4,y-4,9,2,c);
      r(x-1,y-2,3,2,amber);r(x-1,y-7,1,4,milk);
    };
    const film=(x,y,u=9,c=lavender,turn=n*.11)=>{
      e(x,y,u+1,u+1,night);e(x,y,u,u,c);e(x,y,u-2,u-2,slate);
      for(let i=0;i<5;i++){
        const a=i*Math.PI*2/5+turn;
        e(x+.63*u*Math.cos(a),y+.63*u*Math.sin(a),u*.17,u*.17,night);
      }
      e(x,y,1,1,milk);
    };

    function cat(x,y,opts={}){
      const {face=1,scale=1,walk=false,action='',blue=false,turn=false,nap=false,ghost=false}=opts;
      const edge=ghost?pool:night,dark=ghost?teal:rust,fur=ghost?aqua:amber,top=ghost?pale:peach,
        light=ghost?glass:milk,collar=blue?sea:red,accent=blue?pale:gold;
      local(x,y,scale,face<0,()=>{
        const blink=(n+(blue?23:3))%44<3,step=walk&&(n%6<3);
        e(0,0,9,1,night+'8a');
        if(nap){
          e(0,-4,9,5,edge);e(0,-4,8,4,fur);
          for(let j=0;j<3;j++)r(-5+j*3,-8,1,3,dark);
          r(-7,-4,12,3,top);e(4,-5,5,4,edge);e(4,-5,4,3,top);
          f([[0,-6],[0,-11],[4,-7]],dark);f([[4,-7],[8,-11],[9,-6]],dark);
          r(3,-5,2,1,edge);r(7,-5,2,1,edge);
          e(5,-3,2,1,light);r(5,-4,1,1,brick);
          line(-8,-5,-6,-2,fur,2);r(-7,-2,8,2,dark);r(-5,-2,3,2,fur);
          return;
        }
        const sitting=!walk&&(turn||action==='w'||action==='m');
        const tail=(n%18<6?0:n%18<10?1:n%18<15?0:-1)+(action==='m'?-1:0);
        if(sitting){
          e(-2,-5,6,6,edge);e(-2,-5,5,5,fur);
          r(-6,-5,3,1,dark);r(-7,-3,3,1,dark);
          e(1,-5,2,4,light);r(-6,-1,11,1,edge);r(-4,-2,3,2,light);
          line(-6,-3,-11,-2,edge,3);line(-11,-2,-13,-5+tail,edge,3);
          line(-6,-2,-10,-1,fur,1);line(-10,-2,-12,-4+tail,top);r(-12,-5+tail,2,2,dark);
        }else{
          // Alternating pairs of feet extend on opposite beats.
          for(const i of [-5,3]){
            r(i+1+(step?1:-1),-5,3,5,edge);
            r(i+1+(step?1:-1),-5,2,4,dark);
          }
          e(-1,-6,7,4,edge);e(-1,-6,6,3,fur);r(-5,-9,9,2,top);
          r(-4,-5,9,2,light);
          for(let j=0;j<3;j++)r(-5+j*3,-9,1,3+(j&1),dark);
          for(const i of [-5,3]){
            const dx=i+(!walk?0:step?-2:2);
            if(i===3&&action==='p'){
              line(i,-5,8,-6,fur,2);e(9,-5,2,1,light);
              continue;
            }
            line(i,-5,dx,-1,edge,3);line(i,-5,dx,-2,fur,2);r(dx,-1,3,1,light);
          }
          line(-7,-6,-12,-9,edge,3);line(-12,-9,-11+tail,-14,edge,3);
          line(-11+tail,-14,-9+tail,-14,edge,3);
          line(-6,-6,-11,-8,fur);line(-11,-8,-10+tail,-13,fur);
          r(-11,-10,2,2,dark);r(-10+tail,-13,3,1,top);
        }
        // The white bib and left eye stay readable even at phone scale.
        const hx=sitting?1:5,hy=(sitting?-13:-10)-(action==='m'?1:0);
        box(hx-4,hy+2,8,3,collar,edge);
        r(hx-2,hy+3,4,1,collar);r(hx+1,hy+4,2,2,accent);
        local(hx,hy,1,false,()=>{
          const front=turn||sitting;
          const ear=(s,h)=>{
            f([[s*1,-3],[s*5,-h],[s*5,0]],edge);
            f([[s*2,-2],[s*4,-h+2],[s*4,0]],top);
            r(s<0?-4:3,-4,1,2,blush);
          };
          ear(-1,7+(n%29===6));ear(1,7);
          e(0,0,5,4,edge);r(-4,-4,8,5,edge);e(0,0,4,3,top);
          r(-4,-3,9,3,top);r(-4,0,9,2,fur);
          r(-2,-3,1,2,dark);r(0,-4,1,2,dark);r(2,-3,1,2,dark);
          r(-4,0,2,1,dark);if(front)r(3,0,2,1,dark);
          const a=front?-2:0,b=front?2:4,v=front?0:2;
          for(const u of [a,b]){
            if(blink)r(u-1,-1,2,1,edge);
            else{r(u-1,-1,2,2,light);r(u,-1,1,2,edge);}
          }
          e(v,2,3,1,light);
          r(v,1,1,1,wine);
          if(action==='m'){r(v-1,2,3,2,edge);r(v,3,1,1,blush);}
          else r(v,2,1,1,cocoa);
          r(v-6,1,3,1,light);r(v+4,1,3,1,light);
          r(v-6,3,2,1,light);r(v+5,3,2,1,light);
        });
      });
    }
    function human(k,x,y,opts={}){
      const {scale=1,face=1,walk=false,sit=false,wave=false}=opts;
      const [hair,shirt,skin]=coat[k]||coat.reader;
      local(x,y,scale,face<0,()=>{
        const step=walk?(n%6<3?2:-2):0;
        e(0,0,7,1,black+'80');
        for(let i=0;i<2;i++){
          const z=i?2:-2,a=z+(i?step:-step)+(sit?4:0);
          line(z,-8,a,-2,night,3);r(a,-2,4,2,night);r(a,-1,4,1,oak);
        }
        const dy=sit?3:walk&&n%6===0?1:0;
        local(0,dy,1,false,()=>{
          f([[-4,-15],[3,-15],[5,-6],[-5,-6]],night);
          r(-3,-14,7,7,shirt);r(-3,-14,4,1,milk+'75');r(-3,-8,5,1,wine+'67');
          line(-4,-13,-4-step,-8,shirt,2);e(-3-step,-7,1,1,skin);
          if(wave){
            line(2,-12,6,-14,shirt,3);line(6,-14,7,-18,shirt,2);e(8,-19,1,2,skin);
          }else{line(3,-12,5+step,-9,shirt,2);e(5+step,-8,1,1,skin);}
          e(0,-19,5,5,night);e(0,-19,4,5,hair);r(0,-22,5,7,skin);
          r(-2,-20,3,4,skin);r(4,-19,2,2,skin);r(2,-19,1,2,night);
          r(3,-16,2,1,cocoa);r(-2,-23,6,2,hair);
          if(['jing','eva','ramya','mei','breezy','vanessa','mira'].includes(k)){
            r(-5,-19,4,7,hair);r(-6,-17,2,7,hair);r(-4,-23,3,7,hair);
            r(-5,-19,1,4,slate);r(-1,-17,1,1,gold);
          }else if(k==='eli'){r(1,-20,4,1,night);r(4,-19,1,2,night);}
          if(k==='jing'){r(-5,-21,3,1,lavender);r(1,-13,1,5,silk);}
          if(k==='ruth'){e(-4,-21,3,3,hair);r(-2,-22,3,1,milk);}
        });
      });
    }
    return {...base,n,r,e,f,line,box,local,star,glow,air,moon,city,kettle,cup,lamp,plant,pages,chair,ring,film,cat,human};
  }
  return {p,skies,coat,kit};
})();
