/* The miniature paintings in the clay seal and the reusable pieces of
   the river city. Native pixel coordinates, no external images. */
'use strict';
window.FarmRiverArt=(()=>{
  const S=FarmRiver,noise=FarmArt.noise;
  const color={
    ink:'#201c36',coal:'#34253f',plum:'#53283d',wood:'#7d3f32',cedar:'#b15e36',clay:'#ca6c3f',copper:'#e38648',
    leaf:'#7a953c',fig:'#556c38',olive:'#b6bb58',frond:'#c6d458',light:'#fff7cf',bone:'#fbe2a5',sand:'#efb369',
    gold:'#ffcf58',cream:'#fff2b6',brick:'#9f3730',rust:'#d75231',rose:'#f6754f',wine:'#871e43',
    teal:'#134d51',jade:'#287261',lagoon:'#398e82',pool:'#39a79b',foam:'#87dcc0',sky:'#96c7c9',blue:'#287396',
    deep:'#1b426c',lapis:'#273666',navy:'#211f49',storm:'#414070',purple:'#735284',orchid:'#b15f81',
    stone:'#967373',ash:'#cfa285'
  };
  const {ink,coal,plum,wood,cedar,clay,copper,leaf,fig,olive,frond,light,bone,sand,gold,cream,brick,rust,rose,wine,
    teal,jade,lagoon,pool,foam,sky,blue,deep,lapis,navy,storm,purple,orchid,stone,ash}=color;
  const dyes=[teal,rust,brick,lapis,fig,wine],cache=new Map(),tau=Math.PI*2;
  function kit(base,n=0){
    const {d,w,h,e,line,text,fade}=base,offset=Math.sin(n*.18);
    const r=(x,y,w,h,c)=>base.r(x,y,Math.round(w),Math.round(h),c);
    const box=(x,y,w,h,c,edge=ink,bright)=>base.box(x,y,Math.round(w),Math.round(h),c,edge,bright);
    const panel=(x,y,w,h,c,bright=sand)=>box(x,y,w,h,c,ink,bright);
    const f=(pts,c)=>base.f(pts.map(([x,y])=>[Math.round(x),Math.round(y)]),c);
    const transform=(x,y,scale,fn)=>{
      d.save();d.translate(Math.round(x),Math.round(y));d.scale(scale,scale);fn();d.restore();
    };
    const star=(x,y,c=gold)=>{r(x-2,y,5,1,c);r(x,y-2,1,5,c);r(x,y,1,1,light);};
    const shade=(x,y,rx=20,ry=3)=>e(x,y,Math.round(rx),Math.round(ry),'#40183258');
    const glow=(x,y,k=9)=>{e(x,y,k+6,k+6,'#ffdf4c14');e(x,y,k,k,'#ffd43821');};
    const tag=(x,y,s,c=plum,k=1)=>{
      const width=k*(s.length*4+2*(s.match(/[MNW]/g)||[]).length-1)+10;
      panel(x-Math.floor(width/2),y,width,5*k+8,c,gold);
      text(x,y+4,s,cream,k);
    };
    function diamond(x,y,k,c,inside=ink){
      f([[x-k,y],[x,y-k],[x+k+1,y],[x,y+k+1]],c);
      if(k>2)f([[x-k+2,y],[x,y-k+2],[x+k-1,y],[x,y+k-1]],inside);
    }
    function frieze(x,y,width,c=lapis){
      r(x,y,width,8,c);r(x,y,width,1,sand);r(x,y+7,width,1,wood);
      for(let j=x+4;j<x+width-2;j+=9)diamond(j,y+3,3,gold,c);
    }
    function rug(x,y,width,height,c){
      panel(x,y,width,height,c,copper);
      for(let i=x+4;i<x+width-2;i+=6){r(i,y-2,3,3,c);r(i,y+height-1,3,3,c);}
      for(let j of [3,height-4])r(x+3,y+j,width-6,1,bone);
      for(let j of [3,width-4])r(x+j,y+3,1,height-6,bone);
      for(let v=x+12;v<x+width-7;v+=17)for(let j of [10,height-11])diamond(v,y+j,4,sand,c);
      for(let j=0;j<width*height/70;j++){
        const u=noise(j,7)%(width-6),k=noise(j,13)%(height-6);
        r(x+3+u,y+3+k,3,1,'#ffef9951');
      }
    }
    function desert(y,s,type=''){
      const dark=S.night(s),high=S.flood(s),red=S.watch(s)===0||S.watch(s)===3||type==='gate';
      const colors=dark?[navy,lapis,storm,purple,'#bc6181',rose]:
        high?['#353751','#454878','#595885','#8a7b97','#b7a196','#e8be8d']:
        red?['#756292','#a76b91','#dc7a70','#ff995f','#ffc16a','#ffdd8c']:
        ['#3f81a5','#65aec1','#9ed0c1','#d2d9ac','#f5dc99','#ffbe73'];
      fade(0,y,colors);
      const j=(.23+S.watch(s)*.129)%1,xx=Math.floor(w*j),yy=Math.floor(y*.33),sz=Math.max(8,Math.floor(y*.18));
      if(!high||dark){
        glow(xx,yy,sz+2);e(xx,yy,sz,sz,cream);
        if(dark)e(xx+3,yy-3,sz-1,sz-1,lapis);
      }
      for(let i=0;i<w*.23;i++){
        const x=noise(i,2)%w,top=noise(11,i)%(y-14);
        if(dark){if(i%8===0)star(x,top,bone);else r(x,top,1,1,light);}
        else if(i%2===0){
          const c=high?'#2d355c63':'#ffefb666';
          r(x+offset,top,24,1,c);r(x+offset+5,top-2,12,2,c);
        }
      }
      for(let i=0;i<3;i++){
        const pts=[[0,y]];
        for(let x=0;x<w+24;x+=16)pts.push([x,y-5-noise(i,x)%Math.round(y*(.33-i*.08))-Math.round(y*(.2-i*.1))]);
        f([...pts,[w,y]],dark?[storm,lapis,deep][i]:high?[stone,purple,lapis][i]:red?[orchid,brick,plum][i]:[ash,clay,wood][i]);
      }
      for(let i=0;i<w;i+=8){
        const top=y-4-noise(i,11)%12;
        r(i,top,9,y-top,dark?ink:plum);r(i-2,top,13,1,dark?deep:brick);
        if(i%5===1)r(i+4,top+3,2,3,gold);
      }
    }
    function river(y,end,dark=false){
      r(0,y,w,end-y,dark?deep:lagoon);
      const h=end-y;
      for(let i=0;i<h*w/30;i++){
        const x=noise(13,i)%w+offset*2,b=y+noise(i,71)%h;
        r(x,b,1+i%11,1,dark?(i%4===0?pool:blue):(i%2?pool:foam));
      }
      for(let j=0;j<Math.floor(h/2);j++){
        const k=3+noise(47,j)%11;
        r(w*.62-k+2*offset,y+2*j,k*2,1,'#ffeb976a');
      }
    }
    function earth(y,c=sand){
      r(0,y,w,h-y,c);
      for(let k=0;k<(h-y)*w/42;k++){
        const x=noise(54,k)%w,v=y+noise(k,24)%(h-y);
        r(x,v,1+k%5,1,k%3?'#6d383233':'#fffdca62');
      }
    }
    function paving(x,y,width,height,paint=copper){
      r(x,y,width,height,paint);
      for(let v=0;v<height;v+=9){
        r(x,y+v,width,1,'#4315354d');
        for(let u=v%2?11:0;u<width-4;u+=24){
          r(x+u,y+v,1,Math.min(height-v,9),'#4315354d');
          r(x+u+1,y+v+1,Math.min(width-u-1,19),1,'#ffee9966');
          r(x+u+4,y+v+4,2,1,'#712f2145');
        }
      }
    }
    function leafStem(x,y,k=6){
      for(let j=0;j<k;j++){
        const xx=x+Math.round(3*Math.cos(j*.94));
        r(xx,y+5*j,2,6,teal);e(xx+3,y+j*5,4,2,j%2?leaf:jade);
        e(xx-3,y+5*j+3,3,2,j%3?olive:fig);
      }
    }
    function palm(x,y,k=1){
      transform(x,y,k,()=>{
        for(let j=0;j<10;j++){
          const u=Math.round(6*Math.sin(j*.29));
          r(u-4,-7*(j+1),8,8,wood);r(u-2,-7*(j+1),3,7,copper);r(u-5,-7*(j+1),11,2,plum);
        }
        for(let j=0;j<10;j++){
          const sign=j%2?1:-1,a=(j>>1)*.42-.65;
          let old=[2,-67];
          for(let v=1;v<10;v++){
            const xx=2+sign*v*4*Math.cos(a),yy=-67+v*(v-8)*1.14+v*5*Math.sin(a);
            line(...old,xx,yy,j>5?jade:teal,3);
            line(xx,yy,xx+1.3*sign,yy+7-v*.42,j>6?olive:j%4?leaf:fig,3);
            if(v%2===0)r(xx,yy,2,2,frond);
            old=[xx,yy];
          }
        }
        for(let j=0;j<4;j++)e(1+(j%2?1:-1)*(7+j),-67+j*3,3,4,j%2?rust:gold);
      });
    }
    function grove(x,y,k=1){
      transform(x,y,k,()=>{
        line(-4,-1,2,-31,wood,7);line(-1,-1,4,-28,cedar,2);
        line(1,-12,-17,-33,wood,4);line(0,-17,22,-37,wood,4);
        for(let j=0;j<13;j++){
          const u=noise(6,j)%43-21,v=-49+noise(j,4)%19;
          e(u,v,11,9,teal);e(u-1,v-2,9,7,fig);e(u-1,v-5,8,4,leaf);
          r(u-5,v-7,4,2,olive);e(u+4,v,2,2,j%3?ink:frond);
        }
      });
    }
    function boat(x,y,k=1,cloth=bone){
      transform(x,y,k,()=>{
        e(0,0,26,2,teal);
        f([[-26,-11],[-14,-6],[15,-6],[26,-11],[19,0],[-18,0]],plum);
        line(-22,-7,16,-4,copper,2);r(-1,-38,2,32,wood);
        f([[-16,-32],[19,-38],[14,-14],[-12,-9]],cloth);
        for(let j=0;j<4;j++)line(-14+8*j,-31-j,-11+6*j,-11-j,j%2?copper:gold);
        line(-17,-33,19,-39,plum);r(-3,-42,11,4,brick);
      });
    }
    function table(x,y,width=80,tall=24){
      shade(x,y,width*.52);
      for(let sign of [-1,1])panel(x+sign*(width/2-8)-3,y-tall,7,tall,wood);
      panel(x-width/2,y-tall-2,width,14,cedar);
      r(x-width/2+1,y-tall+1,width-2,5,copper);r(x-width/2+1,y-tall+7,width-2,3,wood);
    }
    function jar(x,y,k=1,c=clay){
      transform(x,y,k,()=>{
        shade(0,0,9,2);
        e(0,-11,10,11,plum);e(-1,-12,8,10,c);
        r(-5,-24,11,9,c);box(-7,-25,15,5,sand);
        r(-7,-14,14,4,bone);r(-7,-12,14,1,brick);
        r(-6,-16,2,7,'#ffeb9f9e');e(-1,-3,6,2,wood);
      });
    }
    function basket(x,y,k=1,fruit=true){
      transform(x,y,k,()=>{
        e(0,-17,13,13,plum);e(0,-17,11,11,'#bc753d');
        panel(-17,-19,35,19,copper);
        for(let v=-14;v<14;v+=4)r(v,-17,2,15,wood);
        r(-17,-14,34,2,sand);r(-17,-7,34,2,sand);
        if(fruit)for(let v=0;v<8;v++)e(-12+v%4*8,-19-5*(v>>2),4,4,[olive,rose,gold,leaf][(v+Math.floor(v/3))%4]);
      });
    }
    function lantern(x,y,k=1){
      transform(x,y,k,()=>{
        const o=offset*1.4;
        glow(0,-14,13);e(0,-3,11,4,plum);e(0,-5,10,3,clay);r(-9,-8,19,3,gold);
        f([[-5,-11],[o+2,-25],[5,-10],[0,-7]],rose);
        e(0,-13,3,5,gold);r(0,-15,2,6,cream);
      });
    }
    function good(i,x,y,k=1){
      transform(x,y,k,()=>{
        if(i===0){
          for(let j=-3;j<4;j++){
            const v=j*4;
            line(v,-2,v-4,-22,wood,4);line(v,-2,v-4,-22,sand,2);
            line(v-4,-22,v-5,-26,leaf,2);
          }
          for(let m of [-17,-7])r(-15,m,29,2,brick);
        }else if(i===1){
          e(0,-5,16,6,wood);e(-1,-8,15,6,sand);
          for(let j=-1;j<2;j++)line(-2+j*6,-5,2+j*6,-10,cedar,2);
        }else if(i===2)jar(0,0,1.1,blue);
        else if(i===3){
          panel(-14,-25,28,25,lapis);frieze(-13,-17,26,blue);
          for(let j=-12;j<=12;j+=4)r(j,-2,2,4,foam);
        }else if(i===4){
          jar(0,0,1,fig);r(-3,-30,6,6,wood);r(-5,-31,10,3,sand);
        }else if(i===5){
          panel(-11,-14,22,14,ash,light);r(-7,-19,15,7,bone);r(-10,-14,15,6,cream);
          star(4,-18,light);
        }
      });
    }
    function scroll(x,y,k=1,c=bone){
      transform(x,y,k,()=>{
        panel(-19,-30,38,30,c,light);
        for(let j=0;j<5;j++){
          const v=-25+4*j;
          r(-13,v,23-j%3*3,1,wood);r(-9+j,v,2,2,c);
        }
        for(let j of [-1,1]){
          panel(j*18-2,-33,5,36,sand);r(j*18-3,-5,7,3,copper);r(j*18-3,-28,7,3,copper);
        }
      });
    }
    function seal(x,y,k=1,code=0){
      transform(x,y,k,()=>{
        e(0,0,15,14,ink);e(0,-2,14,13,wood);e(-1,-3,12,11,gold);e(-1,-3,10,9,copper);
        diamond(-1,-3,7,bone,plum);r(-1,-7,1,10,[gold,rose,foam][code%3]);
        if(code%2)r(-7,-3,13,1,gold);
      });
    }
    function person(id,s,x,y,scale=2,face='down'){
      const p=FarmRiverPeople.actor(id,s);
      if(!cache.has(p.id))cache.set(p.id,FarmSprites.create(p.appearance));
      d.drawImage(cache.get(p.id).frame(face,0),Math.round(x-12*scale),Math.round(y-31*scale),24*scale,32*scale);
    }
    function well(x,y,k=1){
      transform(x,y,k,()=>{
        shade(0,0,37);
        for(const j of [-1,1])panel(j*22-3,-57,7,45,wood);
        f([[-34,-49],[0,-68],[35,-49]],ink);f([[-28,-51],[0,-65],[29,-51]],brick);
        r(-30,-51,61,4,cedar);r(-22,-41,46,4,plum);
        r(1,-39,1,21,copper);panel(-5,-29,14,12,wood);
        panel(-29,-17,58,17,stone);e(0,-16,29,7,plum);e(0,-16,26,6,bone);e(0,-16,19,4,teal);
        r(-28,-7,56,2,ash);for(let j=-23;j<28;j+=12)r(j,-9,1,8,wood);
      });
    }
    function face(x,y,width,height,c,roof=wood){
      panel(x,y,width,height,c);
      for(let j=0;j<Math.floor(width*height/65);j++){
        const xx=x+1+noise(j,x)%(width-6),yy=y+2+noise(y,j)%(height-4);r(xx,yy,3+j%3,1,j%2?'#e9c77482':'#6727374a');
      }
      r(x+width-6,y,5,height,'#49253e55');
      panel(x-3,y-5,width+6,9,roof);
      for(let xx=x+5;xx<x+width-6;xx+=12)r(xx,y+2,5,4,plum);
    }
    function arch(x,y,width,height,col=brick,dark=ink){
      const half=Math.floor(width/2),rise=Math.min(half,Math.floor(height/2)),h=height-rise;
      e(x,y-h,half,rise,ink);panel(x-half,y-h,width+1,h,col);
      e(x,y-h,half-1,rise-1,col);e(x,y-h,half-6,rise-5,dark);
      r(x-half+6,y-h,width-11,h,dark);
      for(let j of [-1,1])panel(x+j*(half-3)-3,y-h,7,h,col);
    }
    return {...base,n,r,e,f,box,panel,transform,star,shade,glow,tag,diamond,frieze,rug,desert,river,
      earth,paving,leafStem,palm,grove,boat,table,jar,basket,lantern,good,scroll,seal,person,well,face,arch};
  }
  function gates(a,pic,n){
    const {turns,aim}=pic,got=FarmRiverVoyage.distribute(turns);
    const {r,line,panel,e,tag,text}=a;
    a.paving(0,0,192,92,clay);
    const channel=(x,y,u,v)=>{
      line(x-3,y-3,u-3,v-3,ink,7);
      line(x-2,y-2,u-2,v-2,teal,5);
      line(x-1,y-1,u-1,v-1,pool,3);
      const t=(n%12)/12;
      r(x*(1-t)+u*t-1,y*(1-t)+v*t-1,3,3,foam);
    };
    const cx=i=>21+i*30;
    channel(0,23,191,23);
    for(let i=0;i<6;i++){
      const x=cx(i);
      channel(x,23,x,32);channel(x,54,x,63);
      if(!turns[i])channel(x,32,x,54);
      else if(i<5)channel(x,32,x+30,54);
      else{channel(x,32,192,43);channel(0,43,21,54);}
    }
    for(let i=0;i<6;i++){
      const x=cx(i),match=got[i]===aim[i],c=match?teal:brick;
      tag(x,2,String(aim[i]),c,2);
      e(x,32,8,8,plum);e(x,31,7,7,gold);
      if(turns[i]){
        r(x-4,30,7,3,ink);
        for(let j=-3;j<=3;j++)r(x+4-Math.abs(j),31+j,1+Math.abs(j),1,ink);
      }else{
        r(x-1,27,3,7,ink);
        for(let j=-3;j<=3;j++)r(x+j,35-Math.abs(j),1,1+Math.abs(j),ink);
      }
      panel(x-14,63,28,28,c);
      text(x,66,String(got[i]),match?cream:gold,2);
      text(x,81,['REED','BREAD','CLAY','DYE','OIL','SALT'][i],light);
    }
  }
  function road(a,s,pic){
    const {line,e,r,f,star,glow,diamond}=a;
    a.earth(0,bone);a.frieze(0,0,176,teal);a.frieze(0,80,176,teal);
    const q=pic.q,places=FarmRiverVoyage.stops,here=q.path.at(-1),marks=s.voyage.marks||{};
    const spot=i=>[Math.round(2+places[i].at[0]*.92),Math.round(4+places[i].at[1]*.86)];
    for(let x=3;x<167;x+=12){
      const y=17+noise(4,x)%60;
      f([[x,y],[x+6,y-9],[x+12,y]],sand);f([[x+6,y-9],[x+12,y],[x+8,y]],copper);
    }
    for(const k of places){
      const [x,y]=spot(k.i);
      for(const to of k.links){
        const [u,v]=spot(to);
        const traveled=q.path[q.path.indexOf(k.i)+1]===to;
        line(x-2,y-2,u-2,v-2,wood,5);line(x-1,y-1,u-1,v-1,traveled?rust:k.i===here?gold:light,3);
        for(let i=1;i<6;i++)r(x+(u-x)*i/6,y+(v-y)*i/6,1,1,traveled?gold:wood);
      }
    }
    for(const k of places){
      const [x,y]=spot(k.i),selected=here===k.i;
      if(selected)glow(x,y,12);
      e(x,y,7,7,ink);e(x,y,6,6,k.spring?teal:wood);
      if(selected)star(x,y);else if(marks[k.i]!=null)diamond(x,y,4,gold,plum);
      else e(x,y,k.spring?3:2,k.spring?3:2,k.spring?foam:sand);
      if(selected)f([[x-4,y-14],[x+5,y-14],[x,y-7]],wine);
    }
  }
  function dinner(a,s,pic){
    const {r,e,good,panel}=a;
    a.earth(0,wood);a.rug(4,4,168,80,brick);
    e(88,46,54,29,plum);e(88,43,53,28,sand);e(88,43,47,25,copper);
    e(88,45,19,12,wood);e(88,43,18,11,cream);e(88,43,16,9,plum);e(88,44,13,6,rust);
    for(let j=0;j<23;j++)r(78+noise(8,j)%20,40+noise(3,j)%9,2,1,j%3?sand:leaf);
    const points=[[88,16],[144,27],[144,63],[88,73],[32,63],[32,27]];
    const p=pic.places||[0,1,2,3,4,5];
    points.forEach(([x,y],i)=>{
      if(p[i]!=null){
        const k=p[i];
        panel(x-15,y-12,30,25,dyes[k]);good(k,x,y+9,.64);
        a.text(x+11,y+4,String(i+1),cream);
      }else{
        e(x,y,12,10,wood);e(x,y,11,9,p.length===i?gold:bone);
        a.text(x,y-5,String(i+1),plum,2);
      }
    });
  }
  function four(a,s,pic){
    a.earth(0,bone);
    const {r,line,tag,e,f,star,glow}=a,city=FarmRiverCity;
    const parent=key=>city.maps[key]?.front?key:city.maps[key]?.back?parent(city.maps[key].back):'';
    const active=parent(pic.where),positions=[[51,69],[124,69],[124,25],[51,25]];
    a.river(75,88);
    const road=(x,y,u,v)=>{line(x-2,y-2,u-2,v-2,wood,5);line(x-1,y-1,u-1,v-1,sand,3);};
    for(let i=0;i<4;i++){
      const [x,y]=positions[i];
      road(x,y,...positions[(i+1)%4]);
      for(let j=-1;j<=1;j++)road(x,y,x+20*j,y-17);
    }
    for(let i=0;i<4;i++){
      const [x,y]=positions[i],id=city.mains[i],hot=id===active;
      if(hot)glow(x,y,15);
      for(let j=-1;j<=1;j++){
        const u=x+20*j,v=y-17;
        a.panel(u-6,v-4,12,10,copper);
        f([[u-8,v-4],[u,v-9],[u+8,v-4]],brick);r(u-2,v,4,5,hot?gold:ink);
      }
      tag(x,y-6,city.maps[id].sign,i===0?deep:hot?teal:plum);
      if(hot)a.diamond(x+(i===0||i===3?-29:29),y,7,brick,gold);
    }
  }
  function mark(a,i,x,y,k=1,c=plum){
    const {line,r}=a;
    a.transform(x,y,k,()=>{
      if(i===0){
        for(let j=-1;j<=1;j++)r(j*6-1,-5,2,11,c);
        line(-8,1,8,-2,c,2);
      }else if(i===1){
        line(-7,-5,-4,5,c,2);line(-4,5,5,5,c,2);line(5,5,7,-5,c,2);
        r(-1,-8,2,10,c);r(-4,-5,8,2,c);
      }else if(i===2){
        for(let j=-4;j<6;j+=4)for(let u=-7;u<6;u+=6){
          line(u,j,u+3,j-2,c,2);line(u+3,j-2,u+6,j,c,2);
        }
      }else{
        for(let j=-1;j<=1;j++)r(j*5-1,-7,2,5,c);
        line(-8,-1,8,-1,c,2);line(-8,3,1,7,c,2);line(7,3,1,7,c,2);
      }
    });
  }
  function chamber(a,s,pic,n){
    const {kind,index=0,i}=pic;
    const {panel,scroll,seal,lantern,shade,diamond,star,glow,person,e,r,f,line}=a;
    a.paving(0,0,176,88,storm);
    r(0,0,176,88,'#221a3694');a.frieze(0,1,176,deep);
    a.earth(70,stone);a.frieze(0,80,176,plum);
    if(kind==='dig'||kind==='secret'){
      const locked=kind==='secret';
      a.arch(88,72,69,65,stone,ink);
      a.lantern(18,74);a.lantern(158,74);
      for(let j=0;j<12;j++){
        const active=pic.index===j,which=j%4;
        const x=51+25*(j%4),y=19+20*Math.floor(j/4),open=s.pieces?.[j];
        if(active)glow(x,y,13);
        panel(x-11,y-9,23,20,active?gold:open?copper:plum,open?bone:ash);
        mark(a,which,x,y,.75,open?ink:active?brick:stone);
      }
      if(locked)seal(88,45,1.14);
    }else if(['word','shard','shards'].includes(kind)){
      const sign=pic.mark??index%4;
      shade(88,76,52,4);e(88,42,57,31,'#f8ad4d27');
      for(let j of [0,1]){
        const y=j===0?3:0;
        f([[49,20+y],[97,13+y],[127,25+y],[116,44+y],[121,51+y],[102,72+y],[61,65+y],[53,48+y],[56,39+y]],j?clay:ink);
      }
      line(49,20,97,13,gold,2);line(97,13,126,25,sand,2);
      if(kind==='shards')for(let j=0;j<4;j++)mark(a,j,75+24*(j%2),30+24*Math.floor(j/2),1);
      else{
        mark(a,sign,87,44,2.6,sand);mark(a,sign,87,42,2.6);
        if(kind==='shard')a.good(i,137,73,1.15);
      }
      lantern(28,73);if(kind!=='shard')lantern(148,73);
    }else if(kind==='last'){
      a.arch(88,80,130,79,copper,ink);
      const point=(x,y,scale)=>{
        a.transform(x,y,scale,()=>{
          for(let q of [0,1]){
            const c=q?bone:copper,j=q?-2:0;
            r(-67,-14+j,37,25,c);r(-36,-12+j,26,20,c);
            e(-12,4+j,8,6,c);r(-12,-3+j,11,5,c);e(-2,-1+j,3,3,c);e(-30,-12+j,8,6,c);
          }
          r(-17,-3,17,1,copper);r(-28,3,19,1,copper);r(-31,-8,19,1,sand);
        });
      };
      point(81,48,1);point(95,40,-1);glow(88,43,10);star(88,43,light);
      for(let i=0;i<8;i++){
        const t=tau*i/8,v=11+Math.sin(n*.2+i)*3;
        r(88+Math.cos(t)*v,43+Math.sin(t)*v,2,2,gold);
      }
      lantern(12,74);lantern(164,74);
    }else if(kind==='old'&&pic.id!=null){
      a.arch(88,75,70,71,copper,ink);glow(88,51,18);
      a.d.save();a.d.globalAlpha=.68;person(pic.id,s,88,74,2);a.d.restore();
      lantern(32,74);lantern(144,74);
    }else{
      a.arch(88,74,68,69,brick,ink);shade(88,72,64,4);
      scroll(58,65,1.38);scroll(118,65,1.38,sand);seal(88,56,1.25);
      lantern(16,73);lantern(160,73);
      a.tag(58,17,'STEPS',lapis);a.tag(118,17,'FIRE',brick);
    }
  }
  function home(a,s,h){
    const {panel,r,line,diamond,lantern,jar}=a;
    const q=s.furnish[h],has=i=>q?.goods.includes(i),dye=dyes[h];
    a.paving(0,0,176,88,S.night(s)?orchid:clay);
    a.arch(88,59,56,54,dye,S.night(s)?lapis:sky);
    a.earth(57,sand);a.frieze(0,1,176,dye);
    r(60,46,57,7,wood);r(85,15,6,31,wood);
    a.leafStem(16,9,7);a.leafStem(159,10,7);
    if(has(3)){
      for(let k=0;k<10;k++){
        const x=63+5*k,choices=[Math.sin(k*.7)*6,Math.abs(k-4.5)*4,k%2*8],y=30+choices[q.pattern];
        panel(x,16,6,y-15,k%2?lapis:deep);
        r(x,y-5,6,3,pool);r(x,y,4,3,gold);
      }
    }
    if(has(0))a.rug(21,55,61,28,dye);
    else{r(22,66,54,2,copper);r(22,70,54,2,copper);}
    a.table(128,82,71,24);
    if(has(1))a.good(1,113,56,.8);
    if(has(2))a.jar(40,59,1,blue);
    if(has(4))lantern(144,56,1.1);
    if(has(5))a.good(5,153,82,.75);
    if(!q||!q.goods.length)a.basket(118,56,.91);
    if(!has(2))jar(18,76,.83);
    a.person(FarmRiverPeople.who(s,h,2),s,85,81,1.43);
  }
  function square(a,s,k){
    const C=FarmRiverCity;
    const district=key=>C.maps[key]?.front?key:C.maps[key]?.back?district(C.maps[key].back):'ford';
    const street=district(k),doors=C.doors[street];
    a.desert(45,s,street);a.earth(45,street==='gate'?stone:sand);
    if(street==='ford')a.river(45,58,S.night(s));
    if(street==='ridge')for(let j=0;j<5;j++)a.grove(j*44,47,.6);
    doors.forEach((key,i)=>a.transform(32+56*i,67,.42,()=>FarmRiverWall.shop(a,s,{x:0,y:0,key})));
    a.frieze(0,75,176,street==='gate'?wine:teal);
    if(doors.includes(k))a.seal(32+56*doors.indexOf(k),76,.75);
    else a.tag(88,72,C.maps[street].sign);
  }
  function picture(base,s,pic,n){
    const a=kit(base,n),{r,e,line,shade,panel,lantern,good,scroll,tag,person,transform,boat}=a;
    const {kind,i}=pic,P=FarmRiverPeople,W=FarmRiverWall,dark=S.night(s);
    if(kind==='job')return FarmRiverTrades.draw(a,s,pic,n);
    if(kind==='gates')return gates(a,pic,n);
    if(kind==='road')return road(a,s,pic);
    if(kind==='plan')return four(a,s,pic);
    if(kind==='feast')return dinner(a,s,pic);
    if(kind==='home')return home(a,s,pic.h);
    if(kind==='street'||kind==='district')return square(a,s,pic.key);
    if(['word','archive','shards','old','dig','shard','last','secret'].includes(kind))return chamber(a,s,pic,n);
    const drift=Math.sin(n*.18);
    a.desert(48,s);a.river(48,76,dark);a.earth(68,dark?stone:sand);
    if(kind==='person'||kind==='family'||kind==='pair'||kind==='people'){
      a.earth(57,dark?stone:sand);
      const which=pic.h??P.list[pic.id]?.h??0;
      const dye=dyes[which]||wine;
      a.rug(10,59,156,26,dye);
      if(kind==='person'){
        a.arch(88,66,66,65,dye,dark?lapis:plum);
        a.grove(29,59,.84);a.palm(152,65,.6);
        person(pic.id,s,88,79,2.46);
        if(which>=0)good(which,37,76,1.1);else scroll(37,76,.84);
        lantern(141,73,1.2);
      }else{
        a.palm(6,62,.57);a.palm(170,62,.72);
        const ids=pic.ids||(kind==='people'?S.homes.map(h=>P.who(s,h.i)):Array.from({length:3},(_,t)=>P.who(s,which,t)));
        const step=ids.length===2?74:ids.length===3?46:26;
        ids.forEach((id,k)=>{
          const x=88+step*(k-(ids.length-1)/2),y=k%2?79:72;
          shade(x,y,14);person(id,s,x,y,ids.length>3?1.48:1.95);
        });
        if(ids.length===2)lantern(88,73);
      }
    }else if(kind==='case'||kind==='finding'||kind==='flood'){
      if(kind==='flood'){
        a.river(43,88,true);
        for(let x=0;x<176;x+=5){
          let y=noise(14,x)%75+n*7;
          line(x+3,y%79,x,y%79+6,'#f5ecc688');
        }
      }
      a.palm(7,71,.72);a.palm(167,73,.8);
      if(i!=null){
        a.table(88,86,114,24);
        scroll(66,60,1.36);mark(a,pic.index%4,67,39,1.2,wine);
        good(i,113,60,1.4);
        if(kind==='finding')a.seal(88,58,1.06);
      }else boat(100,71+drift,1.4);
    }else if(kind==='trade'){
      a.earth(52,dark?stone:sand);
      transform(51,75,.78,()=>W.bench(a,0,0,i));
      a.palm(164,63,.66);a.table(134,84,69,24);good(i,132,57,1.5);
      for(let j=0;j<s.mastery[i];j++)a.star(125+8*j,69);
    }else if(['trades','basket','market','pack'].includes(kind)){
      a.palm(15,71,.75);a.palm(161,70,.75);
      if(kind==='market'){
        for(let x of [9,164])panel(x-3,13,7,53,wood);
        W.canopy(a,6,7,162,brick);
      }
      if(kind==='pack')W.camel(a,37,77,1.26);
      a.table(kind==='pack'?124:88,83,kind==='pack'?80:160,25);
      if(kind==='pack')a.basket(124,55,.88);
      else for(let j=0;j<6;j++){
        const x=23+26*j;
        a.d.save();
        const display=kind==='market'?s.stock[j]:kind==='basket'?s.pack[j]:s.mastery[j];
        if(!display&&kind==='basket')a.d.globalAlpha=.5;
        good(j,x,54,.78);a.d.restore();
        tag(x,63,kind==='trades'?String(display)+'-3':String(display),dyes[j]);
      }
    }else if(kind==='clock'){
      a.earth(51,sand);
      a.palm(18,68,.7);a.palm(158,68,.7);a.paving(17,65,142,23,copper);
      e(88,54,60,27,plum);e(88,51,58,26,bone);
      const t=S.watch(s);
      for(let j=0;j<6;j++){
        const b=tau*j/6-Math.PI;
        const x=88+Math.cos(b)*45,y=51+Math.sin(b)*20;
        if(j===t)line(88,50,x,y,wood,3);
        e(x,y,6,5,j===t?brick:stone);
        a.text(x,y-2,String(j+1),light);
      }
      line(88,50,88,15,wood,3);a.star(89,15,cream);
    }else if(kind==='well'||kind==='tree'){
      a.earth(53,dark?stone:sand);
      a.well(kind==='tree'?40:87,74,kind==='tree'?.81:1.02);
      if(kind==='tree'){
        const j=pic.growth;
        shade(124,74,25);a.grove(122,72,[.2,.43,.67,.89,1.15][j]||.08);
        if(j===4){a.basket(146,80,.65);a.star(103,14);}
      }else{
        a.grove(23,70,.93);a.grove(153,70,.86);
        a.jar(53,81,1.1,blue);a.jar(121,80,.92,clay);
      }
    }else if(kind==='post'||kind==='seal'){
      a.palm(19,68,.66);W.wind(a,153,72,.86);
      a.table(88,87,108,25);scroll(82,59,1.63);a.seal(111,52,1.3);
      if(kind==='seal')a.seal(83,38,1.13);
      else lantern(47,60,1.03);
    }else if(kind==='caravan'){
      a.earth(45,sand);a.grove(11,51,.62);
      for(let j=0;j<3;j++){
        const x=33+j*51;
        shade(x,60+9*j,24);W.camel(a,x,61+9*j,.8+j*.09);
      }
    }else if(kind==='homes'){
      a.earth(57,sand);
      for(let j=0;j<6;j++){
        const x=16+29*j,y=61+j%2*11;
        a.face(x-14,y-30,28,31,j%2?clay:sand,dyes[j]);
        a.arch(x,y,19,25,dyes[j],s.house===j?gold:plum);
        if(j===s.house)a.seal(x,y+1,.55);
      }
    }else if(kind==='arrival'){
      a.earth(69,bone);a.frieze(0,80,176,brick);
      for(let j=0;j<5;j++)e(77+5*j+(j%2?8:-6),77-j*3,3,2,wood);
      a.palm(18,70,.67);a.palm(165,69,.7);
      boat(91,59+drift,1.09);
    }else{
      const close=kind==='boat';
      if(kind==='water')for(let j=0;j<6;j++)panel(16+27*j,38,9,41,wood);
      else if(kind==='town'){
        a.face(112,28,76,24,copper);a.arch(144,52,41,44,brick);
        W.wind(a,109,28,.47);a.palm(169,56,.53);
      }
      a.palm(12,72,.65);
      boat((close?89:62)+3*drift,65+drift,close?1.57:.98);
      if(!close)boat(134,57-drift,.53,sand);
      a.frieze(0,78,176,teal);
    }
  }
  return {kit,color,dyes,picture};
})();
