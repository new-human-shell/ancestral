/* Quiet backgrounds are cached with the room. A few moving ripples, jets
   and train windows keep the rivers distinct when seen at walking scale. */
'use strict';
window.FarmPyongyangArt=(()=>{
  const ink='#25233b',blue='#194b68',teal='#246972',red='#a92239',gold='#f2b751',
    milk='#fff4cd',stone='#cead8a',slate='#536075',pine='#16454a',noise=(x,y)=>FarmArt.noise(x,y);
  function letters({d},x,y,s,width,color=milk,size=11){
    d.save();d.fillStyle=color;d.font='bold '+size+'px "Ancestral Pyongyang","Noto Sans CJK KR",sans-serif';
    d.textAlign='center';d.textBaseline='middle';d.fillText(s,x,y,width);d.restore();
  }
  function sign(a,x,y,s,w,c=blue){
    const l=x-(w>>1);
    for(const i of [l+6,l+w-9]){a.r(i,y-3,3,12,ink);a.r(i,y-2,1,10,stone);}
    a.box(l,y-17,w,19,c,ink,gold);
    letters(a,x,y-7,s,w-6);
  }
  function skyline(a,t,floor=163,rural=false){
    const {r,w,f,e}=a,night=t.night,snow=t.month<2||t.month===11;
    a.fade(0,floor,night?['#122042','#293866','#485281','#856386','#b67786']:['#4482b9','#66b6d8','#8bcedf','#addfde','#ffe1a7']);
    e(w-44,30,13,13,night?milk:'#fff3bc');
    if(night)e(w-39,25,12,12,'#293866');
    for(let i=0;i<42;i++){
      const x=noise(i,9)%w,y=5+noise(i,1)%63;
      if(night)r(x,y,1,1,milk);
      else if(i%3===0){
        e(x,y,19,2,'#fff4ce88');e(x-3,y-2,12,3,'#fff4ce99');r(x-31,y+2,25,1,'#fff4ce');
      }
    }
    for(let k=0;k<3;k++){
      const pts=[[0,floor]];
      for(let x=0;x<=w+12;x+=12)pts.push([x,floor-48+14*k+Math.round(10*Math.sin(x*.043+k))-noise(x,k)%11]);
      pts.push([w,floor]);f(pts,(night?['#575779','#374768','#254556']:['#769eaf','#548998','#326975'])[k]);
    }
    if(!rural)for(let x=-3;x<w;){
      const h=22+noise(x,0)%43,v=13+noise(x,2)%18,y=floor-h;
      r(x,y,v,h,night?'#424765':['#e1b697','#a0b3af','#dfcdaf','#dfad93'][noise(x,6)%4]);
      r(x+v-6,y,6,h,night?'#323854':'#707e8a');r(x+1,y-3,v-6,3,slate);
      if(x%3)r(x+4,y-9,1,8,slate);
      for(let row=y+4;row<floor-4;row+=6){
        for(let i=x+2;i<=x+v-5;i+=5)r(i,row,3,3,night&&noise(i,row)%4===0?gold:'#335573');
        if(x%2)r(x,row+3,v-6,1,'#f9e8c965');
      }
      x+=v+2;
    }
    for(let x=-1;x<w+9;x+=8){
      const h=5+noise(x,5)%10;
      e(x,floor-5,10,h,pine);e(x-1,floor-9,8,h-4,night?teal:snow?'#c6dce1':'#72a575');
    }
    r(0,floor-3,w,4,pine);
  }
  function plaza(a,y){
    const {r,w,h}=a;
    r(0,y,w,h-y,'#967477');
    for(let j=y;j<h;j+=12)for(let i=j%24<12?-14:0;i<w;i+=29){
      const n=noise(i,j);
      r(i,j,28,11,['#d4b6a1','#d8b7a1','#d4b299','#cba997'][n%4]);
      r(i,j,28,1,'#ffe4be');r(i+1+n%17,j+5,5,1,'#c79e8880');
    }
    for(const v of [y,y+5,h-36,h-33])r(0,v,w,2,'#a26058');
    r(0,h-3,w,3,ink);
  }
  function beds(a,x,y,n){
    a.box(x,y,n,8,'#a85646',ink,stone);
    for(let i=0;i<n-3;i+=5){
      a.e(x+3+i,y-2,4,4,pine);a.e(x+3+i,y-4,3,2,'#659469');
    }
    for(let i=0;i<n-4;i+=4){
      const v=noise(x+i,3)%6;
      a.r(x+i+1,y-7+v,3,3,[milk,'#f64f5b',gold,'#ef7186'][v%4]);
      a.r(x+i+2,y-7+v,1,1,milk);
    }
  }
  function banner(a,x,y){
    const {r,box}=a;
    r(x-2,y-59,4,58,ink);r(x-1,y-59,1,58,stone);box(x-5,y-5,10,6,slate,ink,stone);
    box(x-7,y-58,14,41,red,ink,gold);r(x-5,y-21,10,1,gold);
    for(const [i,ch] of ['평','양'].entries())letters(a,x,y-47+i*14,ch,12,milk,11);
    a.e(x,y-60,2,2,gold);
  }
  function palace(a,x,y,day){
    const {r,box,f}=a;
    for(const dir of [-1,1]){
      const l=x+(dir===1?54:-146);
      box(l,y-51,92,50,'#d9baa3',slate,milk);
      for(let i=l+4;i<l+87;i+=10){
        r(i,y-44,6,35,'#6a5e68');r(i,y-42,5,33,'#476077');
        for(let j=0;j<4;j++)r(i,y-42+j*9,6,1,stone);
      }
      r(l-1,y-54,94,4,'#846565');r(l,y-54,92,2,milk);
    }
    box(x-59,y-75,118,74,'#d6b9a0',slate,milk);
    f([[x-64,y-73],[x-28,y-87],[x+28,y-87],[x+64,y-73]],'#835055');
    for(let i=-54;i<=47;i+=11){
      r(x+i,y-53,9,45,blue);r(x+i,y-52,4,43,slate);r(x+i-3,y-54,4,46,milk);
    }
    for(let i=0;i<4;i++){
      r(x-64-i*2,y-10+i*3,128+i*4,3,'#97726b');r(x-64-i*2,y-10+i*3,128+i*4,1,milk);
      r(x-9-i,y-10+i*3,18+i*2,3,red);
    }
    box(x-61,y-74,122,20,'#f2d3b4','#8b6357',milk);
    letters(a,x,y-64,FarmPyongyang.palaceName(day),106,red,13);
    r(x,y-109,2,24,slate);r(x+2,y-109,25,15,blue);r(x+2,y-106,25,9,milk);r(x+2,y-105,25,7,red);a.e(x+9,y-102,3,3,milk);a.e(x+9,y-102,1,1,red);
  }
  function water(a,y,end,t){
    a.fade(y,end,t.night?['#284365','#2e5173','#25486c','#183c5a']:['#449cae','#428eaa','#377f9c','#2c6b8a']);
    for(let i=0;i<a.w*2;i++){
      const k=noise(i,9);a.r(k%a.w,y+noise(i,3)%(end-y),k%14+2,1,i%3?'#d0f3f030':'#133c5d35');
    }
  }
  function ripples(p,c,w,y,h,gap=0){
    for(let i=0;i<46;i++){
      const x=Math.round((noise(i,31)%w+c*(3+i%5))%(w+12))-10;
      if(!gap||Math.abs(x-w/2)>gap)p.rect(x,y+noise(i,9)%h,5+i%6,1,i%5?'#bde8e6ad':'#fff4bd');
    }
  }
  function river(a,t,day){
    const {r,w,box}=a;
    skyline(a,t,108);
    water(a,108,181,t);plaza(a,181);
    for(let x=0;x<w;x+=37){r(x,165,4,15,slate);r(x,164,4,2,milk);}
    r(0,168,w,2,slate);r(0,169,w,1,stone);
    r(0,175,w,6,slate);r(0,175,w,2,milk);
    box(229,154,145,28,stone,slate,milk);
    if(day>=19820415)FarmPyongyangLandmarks.juche(a,300,164,day);
    sign(a,300,185,day>=19820415?'주체사상탑':'동평양',80);
    sign(a,106,185,'대동강',60);
    return (p,c)=>{
      ripples(p,c,200,110,51);
      for(const x of [56,154]){
        const h=Math.round(52+7*Math.sin(c*2+x));
        for(let j=0;j<h;j++){
          const b=1+Math.floor(2*Math.abs(j-h/2)/h);
          p.rect(x-b,136-j,b*2+1,1,j%3?milk:'#e2faff');
          if(j%4===0)for(const s of [-1,1])p.rect(x+s*(4+(j+Math.floor(17*c))%8),136-j,1,2,'#ddffffcb');
        }
        p.ellipse(x,137,19,2,'#e5faff');p.ellipse(x,139,14,1,'#78cde1');
      }
    };
  }
  function yalu(a,t){
    const {r,w,box,line}=a,m=w/2;
    skyline(a,t,74);water(a,74,200,t);
    plaza(a,200);r(0,57,w,14,'#d7b796');r(0,71,w,4,slate);r(0,74,w,1,ink);
    for(let x=0;x<w;x+=36){
      r(x,101,5,18,blue);line(x,101,x+18,87,blue,2);line(x+18,87,x+36,101,blue,2);
    }
    r(0,100,w,3,ink);r(0,99,w,1,milk);r(0,87,w,2,blue);
    box(m-29,62,58,143,'#ad7e60',ink,stone);
    for(let j=65;j<205;j+=5){
      r(m-24,j,48,1,'#6e4c4b');r(m-24,j-1,48,1,'#e4b284');
      r(m-24+noise(j,9)%43,j+1,3,1,'#774c47');
    }
    for(const x of [m-29,m+24]){
      for(let y=73;y<207;y+=16){
        box(x-1,y-16,7,17,blue,ink,milk);r(x,y-16,5,2,gold);
      }
    }
    sign(a,m,55,'중국 · 장춘',82);
    sign(a,m,245,'평양',58);
    sign(a,80,214,'압록강',62,teal);
    beds(a,4,253,131);beds(a,225,253,131);
    return (p,c)=>{
      ripples(p,c,w,107,90,42);
      const x=Math.round((c*22)%(w+210))-200;
      for(let j=0;j<4;j++){
        const u=x+j*45;
        for(const [lo,hi] of [[0,m-30],[m+30,w]]){
          const left=Math.max(lo,u),width=Math.min(hi,u+43)-left;
          if(width<=0)continue;
          p.rect(left,89,width,10,'#264860');p.rect(left,89,width,3,'#ffe3b4');p.rect(left,97,width,2,'#b74142');
          for(let i=u+2;i<u+42;i+=5)if(i>=lo&&i+3<=hi)p.rect(i,93,3,3,gold);
        }
      }
    };
  }
  function dmz(a,t){
    const {w,r,box,f,line}=a;
    skyline(a,t,115,true);plaza(a,138);
    box(90,51,w-180,54,'#c4b6a5',slate,milk);
    for(let x=98;x<w-97;x+=10){r(x,56,7,42,slate);r(x,76,7,2,stone);}
    box(85,46,w-170,7,slate,ink,milk);
    for(const x of [7,119,231]){
      box(x,98,98,42,'#548ac0',ink,'#90d9ea');
      for(let k=x+6;k<x+95;k+=4)r(k,99,1,40,'#3875aa');
      f([[x-5,99],[x+14,82],[x+84,82],[x+104,99]],'#265e93');
      r(x-4,97,108,3,ink);r(x-4,96,108,1,'#b5deec');
      for(const dx of [7,65]){
        box(x+dx,105,26,15,'#31526a',milk);r(x+dx+2,107,21,4,'#679ab9');r(x+dx+12,105,2,15,milk);
      }
      box(x+39,104,20,35,blue,slate,stone);r(x+52,121,3,2,gold);
    }
    for(let i=0;i<w;i+=18){
      line(i,147,i+18,158,ink);line(i,158,i+18,147,ink);
      if(i%36===0){r(i,141,4,23,ink);r(i+1,141,2,23,slate);}
    }
    for(let j=145;j<160;j+=7)r(0,j,w,1,ink);
    for(let x=-1;x<w;x+=14){r(x,161,14,4,ink);r(x,161,7,4,gold);}
    sign(a,w/2,164,'군사분계선 · 통행금지',138,red);
    beds(a,8,239,61);beds(a,w-68,239,61);
  }
  return {letters,sign,beds,skyline,plaza,banner,palace,river,yalu,dmz};
})();
