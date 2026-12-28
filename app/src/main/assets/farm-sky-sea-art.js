/* Upstairs on the ocean. Scenery is a sliding, bounded field of
   stars, distant rooftops, currents, lights and the islands within
   sight of the umbrella. No canvas is ever as big as the sea. */
'use strict';
window.FarmSkySeaArt=(()=>{
  const ink='#211e43',dusk='#363263',blue='#394d8d',violet='#7460b0',
    lake='#2d84ac',teal='#19788e',sea='#3bb6bc',foam='#93ecd9',white='#fffce1',
    pearl='#c5f7eb',sun='#ffda67',milk='#ffefad',ochre='#db9955',peach='#ffa873',
    blush='#ffbeb1',salmon='#ef785e',red='#d83142',wine='#982956',pink='#f880ad',
    lilac='#e6afe2',plum='#894782',wood='#87464a',bark='#52344b',pine='#18525f',
    leaf='#3f9b73',lime='#aadc69',jade='#69ce94',snow='#e8faff';
  const noise=(...v)=>FarmArt.noise(...v),mod=(n,m)=>(n%m+m)%m;
  const swatches=[
    ['#226990','#3094aa','#3ea7ab','#65c8c1','#ffb183'],
    ['#294d8b','#266ca3','#358dbc','#6ed2df','#ffcf66'],
    ['#402e69','#474486','#705599','#a577b2','#ff8b87'],
    ['#1c576c','#168078','#3b9d80','#75d59b','#ffc685'],
    ['#445476','#4c7e85','#69a49a','#8bd4ae','#ffdb72'],
    ['#754368','#ae546d','#d7716e','#fba17b','#ffea84'],
    ['#282451','#37346c','#554784','#8977ab','#ffb493'],
    ['#15234d','#294077','#345d99','#6b9fc5','#ffe787']
  ];
  const depths=['#0d1535','#101d45','#193462','#245682','#72dee0'];
  const mix=(c,d,v)=>{
    const p=parseInt(c.slice(1),16),q=parseInt(d.slice(1),16);
    let z=0;
    for(const shift of [16,8,0])z+=Math.round(((p>>shift)&255)*(1-v)+((q>>shift)&255)*v)<<shift;
    return '#'+z.toString(16).padStart(6,'0');
  };
  function palette(v,down){
    if(down)return depths;
    v=Math.max(0,Math.min(7,v));
    const i=Math.floor(v),j=Math.min(7,i+1),w=Math.max(0,Math.min(1,(v-i-.28)/.44));
    return !w?swatches[i]:w===1?swatches[j]:swatches[i].map((c,n)=>mix(c,swatches[j][n],w));
  }
  function star(a,x,y,c,size=2){
    a.r(x-size,y,2*size+1,1,c);a.r(x,y-size,1,2*size+1,c);
    if(size>2){a.r(x-1,y-1,3,3,c);a.r(x,y,1,1,white);}
  }
  function moon(a,x,y,radius,color){
    a.e(x,y,radius+7,radius+7,color+'16');a.e(x,y,radius+3,radius+3,color+'26');
    a.e(x,y,radius,radius,color);a.e(x-radius*.22,y-radius*.44,Math.round(radius*.31),Math.round(radius*.28),white+'4d');
  }
  function bell(a,x,y,c=sun){
    a.r(x-1,y-8,3,5,ink);a.e(x,y,6,6,ink);a.e(x,y,5,5,c);
    a.r(x-7,y+2,15,4,ink);a.r(x-6,y+2,13,2,c);a.e(x,y+6,2,1,milk);a.r(x-3,y-2,2,4,white);
  }
  function pennant(a,x,y,t,c=red,n=1){
    a.r(x,y,2,t,ink);
    a.f([[x+2,y],[x+9,y+1],[x+14,y+n%3],[x+18,y+4],[x+12,y+6+n%3],[x+2,y+6]],wine);
    a.f([[x+2,y],[x+9,y+1],[x+14,y+n%3],[x+18,y+4],[x+7,y+4],[x+2,y+5]],c);
    a.r(x+4,y+1,2,3,white);a.r(x,y-1,2,2,sun);
  }
  function spire(a,x,y,h,w,c,d,k,windows=true){
    const {r,f}=a;
    r(x,y-h,w,h,c);r(x,y-h+2,2,h-2,d);
    if(k%3===0){r(x-1,y-h,w+2,2,d);r(x+w-3,y-h-4,2,5,c);}
    else f([[x-2,y-h+1],[x+w/2,y-h-7],[x+w+2,y-h+1]],c);
    if(windows)for(let j=3;j<h-3;j+=6)for(let i=3;i<w-1;i+=4){
      if(noise(i,j,k)%4===1)r(x+i,y-h+j,2,3,k%5===1?milk:d);
    }
  }
  function skyline(a,x,y,w,h,down,layer){
    const c=down?'#202d59':'#303269',d=down?'#37587b':'#6973a3';
    for(let j=0;j<3;j++){
      const width=layer?28:18,offset=layer?9:6;
      const start=Math.floor(x/width);
      for(let i=start;i*width<x+w+18;i++){
        const k=noise(i,j,layer),top=y+h-j*offset;
        spire(a,i*width,top,11+k%(j===1?39:26),width-1,c,d,k,!!layer);
      }
    }
  }
  // Repeat in world space. Only a few world rows can be on screen at
  // once, even when the player is many thousands of pixels from launch.
  function background(a,frame,n,v,down,limit,stars=0){
    const {x,y,w,h}=frame,{r,e,f,d}=a;
    const [dark,base,body,lit,accent]=palette(v,down);
    r(x,y,w,h,base);
    for(let row=Math.floor(y/82)-1;row*82<y+h+28;row++){
      const j=row*82,offset=Math.round(8*Math.sin(n/50+row));
      for(let col=Math.floor(x/110)-1;col*110<x+w+110;col++){
        const i=col*110,t=noise(row,col),u=i+t%24+offset,b=j+t%19;
        e(u,b,68,18,body+'53');e(u+36,b+39,68,10,dark+'61');
        e(u+29,b+12,47,4,lit+'3c');e(u-8,b+33,30,3,lit+'56');
        if(t%4===0)e(u-41,b+11,20,3,body+'78');
      }
    }
    // Shafts of sunlight under water, town lights visible through the surface.
    if(down){
      for(let j=Math.floor((x+y*.42)/96)-2;j*96<x+w+(y+h)*.42+30;j++){
        const u=j*96-y*.42+Math.round(7*Math.sin(n*.07+j));
        f([[u,y],[u+16,y],[u+37-h*.42,y+h],[u-h*.42,y+h]],'#47b7dc13');
        f([[u+19,y],[u+27,y],[u+37-h*.42,y+h],[u+26-h*.42,y+h]],'#95ecda0b');
      }
    }
    if(down||v<2.2||v>5.55){
      d.save();d.globalAlpha=down?.65:.46;
      const offsetX=Math.round(x*.4),offsetY=Math.round(y*.35);
      d.translate(offsetX,offsetY);
      for(let j=Math.floor((y-offsetY)/255)-1;j*255<y-offsetY+h+70;j++){
        const b=j*255+42;
        skyline(a,x-offsetX,b,w,53,down,j%2===0);r(x-offsetX,b+51,w,4,lit);
      }
      d.restore();
    }
    for(let j=Math.floor(y/14)-1;j*14<y+h+18;j++)for(let i=Math.floor(x/29)-1;i*29<x+w+20;i++){
      const k=noise(i,j,41),p=i*29+k%22,q=j*14+(k>>10&15);
      const u=p+Math.round(2*Math.cos((n+k%79)/8));
      if(k%3){
        r(u,q,3+k%11,1,k%4===1?lit:body);
        if(k%5===0){r(u+8,q-1,4,1,lit);r(u+16,q-1,2,1,lit);}
      }else if(k%6===0){
        const t=(n+k%80)%80;
        if(t<16)star(a,p,q,white,1+Math.floor(t/7));else r(p,q,2,1,k%2?accent:lit);
      }else r(u,q,6,1,dark);
      if(k%7===0){
        const t=(n+k%119)%119,b=q-Math.floor(t*.21);
        if(down){
          e(p,b,2,2,lit);e(p,b,1,1,base);r(p+1,b-1,1,1,foam);
        }else{
          r(p,b,1,t%7+2,pearl+'69');r(p,b,1,1,pearl);
          if(t<24)e(p,q,Math.floor(t/5)+1,1,lit);
        }
      }
    }
    if(stars)for(let i=0;i<stars;i++){
      const px=x+mod(i*68-x*.6+n*.25,w+20)-10,py=y+mod(i*113-y*.4,h+20)-10;
      star(a,px,py,i%2?sun:pearl,2+((n>>3)+i)%2);
    }
    if(limit>0&&y<limit+42){
      for(let i=Math.floor(x/30)-2;i*30<x+w+45;i++){
        const u=i*30,k=noise(i,12)%16;
        e(u,limit-13-k,35,20,dark);e(u,limit-16-k,35,19,lit);
        e(u,limit-19-k,34,18,pearl);e(u+6,limit-23-k,22,11,white);
      }
      r(x,y,w,Math.max(0,limit-y-35),white);
    }
  }
  function ripples(a,x,y,n,size=24){
    for(let j=0;j<3;j++){
      const f=(n+j*14)%42,radius=size+Math.floor(f/3),b=y+Math.floor(f/3);
      for(let i=-1;i<=1;i+=2){
        a.r(x+i*radius-5,b,12,1,f<20?white:foam+'8d');
        a.r(x+i*(radius-14)-3,b+1,8,1,foam+'ad');
      }
    }
  }

  // The city seen through the water moves more slowly than the tide.
  // On the way up each band of sky has a little of its own weather.
  function shadows(a,frame,n,below,zone,s){
    const {x,y,w,h}=frame,{r,e,f,line,d}=a;
    const [dark,base,body,lit,accent]=palette(zone,below);
    const id=Math.max(0,Math.min(7,Math.round(zone)));
    const scroll=n*.21;
    d.save();
    const u=Math.floor(.21*x),v=Math.floor(.28*y);
    d.translate(u,v);
    if(below||id===0||id===7){
      // A broad-backed whale passes under whole neighborhoods. Three
      // windows on the rim of the fin come on one at a time.
      const startX=Math.floor((x-u+scroll)/504),startY=Math.floor((y-v)/278);
      for(let jy=startY-1;jy*278<y-v+h+30;jy++)for(let jx=startX-1;jx*504<x-u+w+198;jx++){
        const px=jx*504+noise(jy,5)%289-Math.floor(scroll),py=jy*278+138+Math.floor(12*Math.cos(n*.031+jx));
        if(px<x-u-175||px>x-u+w+150||py<y-v-50||py>y-v+h+50)continue;
        d.globalAlpha=below?.52:.27;
        e(px,py,73,26,dark);e(px-36,py+3,55,29,dark);
        const q=py-24+Math.floor(9*Math.sin(n*.05+jx));
        f([[px,py-21],[px+57,py-18],[px+101,q],[px+96,q-13],[px+80,q-27],
          [px+98,q-24],[px+112,q-11],[px+129,q-24],[px+143,q-25],[px+135,q-12],
          [px+117,q+2],[px+54,py+17],[px+9,py+25]],dark);
        f([[px-5,py+9],[px+46,py+35],[px+21,py+38],[px-28,py+16]],dark);
        e(px-67,py+4,2,2,foam);
        for(let j=0;j<3;j++){
          r(px-26+j*8,py-8,5,8,(n>>4)%4>j?milk:lit);
          r(px-24+j*8,py-8,1,8,dark);
        }
      }
    }
    d.globalAlpha=below?.55:.77;
    // Small schools turn together in the current.
    for(let j=Math.floor((y-v)/99)-1;j*99<y-v+h;j++){
      const px=mod(j*179+n*.62,832)-22;
      if(px<x-u-56||px>x-u+w+20)continue;
      for(let i=0;i<6;i++){
        const py=99*j+Math.floor(12*Math.sin((n-i)*.079+j))+noise(i,j)%17;
        const z=px+noise(i,j+1)%44;
        r(z,py,4,2,i%3?lit:accent);r(z-2,py,1,1,ink);r(z+4,py,1,1,pearl);
      }
    }
    d.restore();
    if(below)return;
    for(let jy=Math.floor(y/134)-1;jy*134<y+h;jy++){
      const py=jy*134+noise(jy,3)%107+Math.round(2*Math.sin(n*.17+jy));
      if(py<y-20||py>y+h+25)continue;
      const offset=Math.floor(Math.sin(n*.023+jy)*8);
      for(let jx=Math.floor(x/175)-1;jx*175<x+w;jx++){
        const px=jx*175+noise(jy,jx)%155+offset;
        if(px<x-25||px>x+w+25)continue;
        // Avoid putting decorative flotsam right up against the moorings.
        if(id===0&&Math.abs(py-3305)<49&&Math.abs(px-233)<85)continue;
        const z=Math.floor(n*.25+jy);
        if(id===0){
          for(let j=0;j<4;j++){
            const t=mod(n+21*j,84),rj=1+j;
            const u=px+j*6,v=py-Math.floor(t*.45);
            e(u,v,rj,rj,lit);e(u,v,rj-1||1,rj-1||1,body);r(u-1,v-1,1,1,white);
          }
        }else if(id===1){
          r(px-10,py,15,1,foam);r(px-4,py+2,7,1,foam);
          e(px,py-2,5,3,peach);r(px-2,py-5,4,2,ink);r(px,py-14,1,10,sun);
          r(px-1,py-14,3,5,milk);
        }else if(id===2){
          for(let j=-2;j<=2;j++){
            const v=py+Math.floor(2*Math.sin(j*.5+n*.16)),u=px+j*6;
            r(u,v,6,6,dark);r(u+1,v+1,4,4,lit);r(u+1,v+1,2,1,white);
          }
        }else if(id===3||id===4){
          for(let j=0;j<4;j++){
            const u=px+noise(j,jy)%19,v=py+noise(j,jx)%11;
            e(u,v,7,3,pine);e(u,v-1,6,2,leaf);r(u-3,v-2,3,1,lime);r(u+3,v,4,1,body);
          }
          if(id===3)daisy(a,px+6,py);
          else{
            f([[px,py-2],[px-7,py-9],[px-2,py-7],[px+3,py-15],[px+4,py-9],[px+7,py-8]],sun);
            line(px,py-7,px+2,py,ochre);
          }
        }else if(id===5){
          line(px-6,py+6,px+4,py-5,milk);
          f([[px-8,py-4],[px,py-13],[px+7,py-6],[px,py+3]],pink);
          f([[px-8,py-4],[px,py-13],[px,py+3]],sun);
          r(px-7,py+5,2,2,white);r(px-10,py+9,2,2,white);
        }else if(id===6){
          const c=(jx+jy)%2?pearl:lilac;
          f([[px-9,py-2],[px-4,py-6],[px-2,py-13],[px+5,py-7],[px+12,py-9],[px+6,py],[px-2,py+1]],c);
          r(px-6,py-2,9,2,white);r(px-3,py+2,10,1,lit);
        }else{
          line(px-8,py,px,py-4,lit);line(px,py-4,px+8,py+4,lit);
          for(const [u,v] of [[-8,0],[0,-4],[8,4]])star(a,px+u,py+v,pearl,1+mod(z,2));
        }
      }
    }
  }

  function rock(a,x,y,w,green=true){
    const {r,e,f}=a;
    e(x,y+3,w+3,10,foam);e(x,y+3,w,8,teal);e(x,y-6,w,12,ink);
    for(let j=-w+3;j<w-2;j+=8){
      const k=noise(j,w),h=6+k%10;
      f([[x+j-3,y-10],[x+j+7,y-10],[x+j+4,y+h-8],[x+j,y+h-6]],k%2?dusk:blue);
      if(k%3===0){r(x+j,y-6,1,h,sea);r(x+j+1,y-6,1,h-2,pearl);}
    }
    e(x,y-10,w,9,green?pine:bark);e(x,y-12,w,9,green?leaf:wood);
    e(x,y-14,w-4,7,green?lime:ochre);
    for(let i=-w+4;i<w-4;i+=7){
      r(x+i,y-14+noise(i,y)%9,3,1,green?jade:peach);
      if(green&&i%3===0){r(x+i,y-17,1,4,pine);r(x+i-1,y-18,3,2,i%2?white:pink);}
    }
  }
  function building(a,x,y,w,h,c,roof){
    const {r,box,f}=a;
    box(x-w,y-h,2*w,h,c,ink,milk);r(x-w+1,y-h,3,h-1,ochre);
    f([[x-w-4,y-h+3],[x,y-h-w*.68-5],[x+w+4,y-h+3]],ink);
    f([[x-w-1,y-h+1],[x,y-h-w*.68-3],[x+w+2,y-h+1]],roof);
    f([[x-w,y-h+1],[x,y-h-w*.68-3],[x-6,y-h+1]],salmon);
    box(x-5,y-14,11,14,bark,ink,wood);r(x+2,y-7,2,2,sun);
    for(let i of [-1,1]){
      const u=x+i*(w-7);
      box(u-3,y-h+5,7,10,lake,ink,foam);r(u,y-h+6,1,7,milk);r(u-2,y-h+10,5,1,pearl);
    }
    r(x-w-2,y-1,w*2+4,3,bark);
  }
  function branches(a,x,y,w,h,c){
    const {r,e,line}=a;
    r(x-4,y-h,9,h,bark);r(x-3,y-h,2,h,ochre);
    for(let i=-1;i<=1;i++){
      const u=x+i*w,v=y-h+(i?8:-6);
      line(x,y-7,u-1,v,bark,3);
      e(u,v,14,11,pine);e(u,v-4,14,10,c);e(u-4,v-7,9,6,leaf);
      for(let j=0;j<12;j++)r(u-9+noise(i,j)%19,v-11+noise(j,i)%12,2,2,j%4?lime:sun);
    }
  }
  function cover(a,x,y,w,c){
    const {r,e,box}=a;
    e(x,y,w,Math.round(w*.8),ink);e(x,y,w-2,Math.round(w*.8)-2,c);
    r(x-w,y,2*w,6,ink);r(x-w+1,y+1,2*w-2,3,sea);
    for(let i=-2;i<=2;i++){
      const u=x+Math.round(i*w/3),v=y-Math.floor(w*(.76-.09*i*i));
      r(u,v,1,y-v,pearl);r(u+1,y-8,2,4,white);
    }
    r(x-w+4,y-9,w*2-7,1,pearl);
  }
  function mast(a,x,y,h,c){
    a.r(x-1,y-h,3,h,bark);a.r(x-4,y-h+10,9,2,ink);
    a.f([[x-3,y-h+5],[x-3,y-5],[x-17,y-5]],ink);
    a.f([[x-4,y-h+9],[x-4,y-7],[x-15,y-7]],c);
    a.f([[x+2,y-h+13],[x+18,y-4],[x+2,y-6]],milk);
    a.f([[x+2,y-h+13],[x+18,y-4],[x+3,y-12]],white);
  }
  function books(a,x,y,n){
    for(let j=0;j<n;j++){
      const tall=9+noise(j,n)%9;
      a.box(x+6*j,y-tall,7,tall,[wine,blue,red,teal,plum][j%5],ink,peach);
      a.r(x+1+6*j,y-5,5,1,milk);
    }
  }
  const portNames=['ROOFS','BELLS','CINEMA','GLASS','SCHOOL','KITES','BOOKS','HIGH'];
  function port(a,x,y,i,n){
    const {e,r,f,box,line}=a,b=y-20;
    rock(a,x,y,50,i!==1&&i!==2);
    if(i===0){
      building(a,x-28,b,14,19,peach,wine);building(a,x+25,b-3,15,28,white,red);
      building(a,x-2,b,19,34,milk,red);
      box(x-15,b-50,5,12,wood,ink,peach);
      line(x-42,b-42,x+40,b-37,ink);
      for(let j=0;j<5;j++)r(x-35+j*15,b-41+j,7,6+j%3,[foam,white,sun,lilac,white][j]);
    }else if(i===1){
      mast(a,x+23,b+3,38,foam);bell(a,x-32,b-9);
      box(x-13,b-48,26,50,milk,ink,white);
      for(let j=1;j<4;j+=2)r(x-12,b-j*12,24,9,red);
      box(x-18,b-54,36,7,wine,ink,pink);box(x-12,b-71,24,18,blue,ink,sea);bell(a,x,b-63);
      f([[x-17,b-71],[x,b-84],[x+17,b-71]],ink);f([[x-14,b-72],[x,b-82],[x+14,b-72]],red);
    }else if(i===2){
      box(x-33,b-40,66,40,wine,ink,red);
      for(let j=0;j<3;j++)box(x-26+18*j,b-22,14,22,blue,ink,pearl);
      box(x-39,b-46,78,19,ink,ink,white);box(x-35,b-43,70,13,red,ink,pink);
      for(let j=-36;j<39;j+=5){r(x+j,b-45,2,2,sun);r(x+j,b-30,2,2,milk);}
      a.text(x,b-39,'PICTURES',white);star(a,x,b-55,sun,7);
      e(x-19,b-53,6,6,ink);e(x+19,b-53,6,6,ink);
    }else if(i===3){
      branches(a,x+22,b-1,9,27,leaf);
      box(x-31,b-22,62,22,pine,ink,sea);cover(a,x-3,b-24,30,teal);
      for(let j=-2;j<=2;j++){r(x+j*11,b-20,1,16,pearl);r(x+j*11+2,b-17,7,12,leaf);}
      daisy(a,x-24,b-9);daisy(a,x+26,b-10);
    }else if(i===4){
      branches(a,x,b-1,24,41,leaf);
      box(x-34,b-22,68,5,wood,ink,peach);
      building(a,x,b-23,17,24,milk,leaf);bell(a,x,b-55);
      for(let j=0;j<5;j++)r(x+10,b-18+j*4,10,2,wood);
      for(const u of [10,18])r(x+u,b-18,2,18,bark);
    }else if(i===5){
      mast(a,x-22,b,49,salmon);mast(a,x+20,b,38,sun);
      line(x-12,b+1,x-2,b-72,white);line(x+18,b,x+31,b-58,white);
      for(let j=0;j<2;j++){
        const u=x-3+j*35,v=b-60+j*8;
        f([[u,v-14],[u+12,v],[u,v+17],[u-13,v]],ink);
        f([[u,v-12],[u+10,v],[u,v+15],[u-11,v]],j?peach:pink);
        f([[u,v-11],[u,v+14],[u-11,v]],red);line(u-10,v,u+9,v,white);
      }
      building(a,x,b,16,17,milk,wine);
    }else if(i===6){
      for(let j=0;j<3;j++){
        const u=x-28+j*7,v=b-14-j*16;
        box(u-4,v,65-j*13,17,[red,blue,pine][j],ink,milk);
        r(u+2,v+4,56-j*13,9,pearl);r(u+5,v+9,51-j*13,1,ochre);
      }
      books(a,x-12,b-46,4);bell(a,x+29,b-15);
    }else{
      moon(a,x-3,b-32,25,sun);
      box(x-31,b-34,60,35,blue,ink,pearl);
      cover(a,x-2,b-36,22,blue);
      for(let j=-1;j<=1;j++){
        const u=x+j*19;
        box(u-4,b-23,9,23,ink,ink,white);e(u,b-22,4,4,ink);
        star(a,u,b-17,sun);
      }
      star(a,x-2,b-68,white,5);
    }
    pennant(a,x-39,b-52,55,red,n);
    for(let j=0;j<4;j++)box(x-11,y-7+5*j,22,6,wood,ink,ochre);
    a.sign(x,y-18,portNames[i],wine);
    ripples(a,x,y+1,n,35);
  }
  function daisy(a,x,y){
    for(let j=0;j<5;j++)a.e(x+3*Math.sin(j*1.257),y+3*Math.cos(j*1.257),2,2,white);
    a.e(x,y,2,2,sun);
  }
  function resident(a,x,y,k,n){
    const {r,e,box}=a,c=[wine,blue,red,lime,pink,teal,plum,sun][k],hair=[ink,bark,snow,wine,ink,wood,snow,bark][k];
    const skin=[peach,ochre,blush][k%3];
    for(let j=0;j<2;j++)r(x-4+6*j,y-4,3,5,ink);
    box(x-6,y-13,13,10,c,ink,milk);r(x+5,y-11,4,3,skin);
    if(n%52<12)r(x+7,y-15,2,5,skin);
    e(x,y-17,6,6,hair);r(x-4,y-19,9,7,skin);r(x-5,y-20,5,2,hair);
    r(x-2,y-18,1,2,ink);r(x+3,y-18,1,2,ink);r(x,y-14,2,1,wine);
    if(k%2)e(x-5,y-21,3,3,hair);
  }
  function cabin(a,x,y,i,n,ready,away=false){
    const {r,e,f,box,line}=a;
    const b=y-10;
    e(x,y+2,36,6,foam);e(x,y,34,6,teal);
    box(x-32,b,64,10,bark,ink,ochre);
    for(let j=0;j<8;j++)r(x-31+j*8,b+2,5,5,j%2?wood:ochre);
    if(i===0){
      box(x-28,b-42,42,42,wood,ink,peach);
      box(x-25,b-39,18,36,bark,ink,ochre);
      box(x-6,b-39,17,36,ochre,ink,milk);
      r(x-13,b-21,3,3,sun);r(x-4,b-21,3,3,sun);r(x-31,b-44,49,5,bark);
      r(x-23,b-33,14,8,white);r(x-23,b-24,14,12,salmon);r(x-24,b-26,15,4,sun);
    }else if(i===1){
      e(x-23,b-17,10,10,milk);e(x-23,b-17,6,6,teal);
      f([[x+9,b-17],[x+24,b-29],[x+20,b-17],[x+7,b-7]],milk);
      e(x-6,b-15,21,17,ink);e(x-6,b-15,20,16,milk);
      box(x-20,b-33,27,5,red,ink,pink);e(x-6,b-35,4,3,red);
      box(x-11,b-18,10,19,wood,ink,ochre);e(x-5,b-18,5,4,bark);
      daisy(a,x-17,b-17);daisy(a,x+5,b-17);
    }else if(i===2){
      box(x-23,b-44,29,38,red,ink,pink);
      for(let j=0;j<4;j++)r(x-20+j*6,b-40,1,24,wine);
      box(x-28,b-16,42,13,wine,ink,pink);box(x-30,b-23,8,19,salmon,ink,milk);
      box(x+3,b-23,8,19,salmon,ink,milk);line(x-29,b-2,x+9,b-2,ink,2);
      bell(a,x-9,b-34);
    }else if(i===3){
      box(x-29,b-34,43,26,pine,ink,lime);
      box(x-30,b-12,45,7,milk,ink,white);
      for(let j=0;j<7;j++)r(x-26+j*6,b-11,2,4,ink);
      for(let j=0;j<5;j++)daisy(a,x-23+7*j,b-34+j%2*3);
      for(const u of [-26,9])r(x+u,b-7,3,7,bark);
    }else if(i===4){
      box(x-27,b-33,37,22,pine,bark,ochre);
      a.text(x-9,b-24,'ABC',white);box(x-30,b-17,43,6,ochre,ink,peach);
      for(const u of [-27,7])r(x+u,b-12,4,12,bark);
      e(x-24,b-22,4,4,red);r(x-24,b-28,1,4,pine);
    }else if(i===5){
      box(x-25,b-28,31,25,salmon,wine,pink);
      for(let j=0;j<5;j++)line(x-23,b-27+j*4,x+4,b-22+j*4,wine);
      for(const v of [-30,-5])box(x-30,b+v,41,5,ochre,ink,peach);
      mast(a,x+4,b-29,25,sun);
    }else if(i===6){
      box(x-29,b-44,43,44,bark,ink,peach);
      for(let i=0;i<2;i++){books(a,x-26,b-3-i*21,6);r(x-29,b-3-i*21,43,3,ochre);}
      box(x-13,b-15,11,15,wine,ink,pink);r(x-10,b-8,2,2,sun);
    }else{
      e(x-6,b-11,25,11,ink);e(x-6,b-12,24,10,lilac);
      box(x-32,b-20,53,6,white,ink,foam);box(x-17,b-26,20,6,sea,ink,foam);
      for(let j=0;j<7;j++)e(x-26+j*7,b-21-noise(i,j)%5,4,4,white);
      line(x-25,b-18,x-25,b-34,ochre,3);line(x-25,b-34,x-16,b-34,sun,3);
    }
    if(!away)resident(a,x+21,b,i,n);
    if(ready)pennant(a,x+11,b-36,35,jade,n);
    else star(a,x+18,b-30,milk,2+(n>>3)%2);
    ripples(a,x,y+2,n,22);
  }

  // On the far side of the surface these animals are constellations.
  // Keep the outline and the most characteristic motion of each.
  function beast(a,x,y,i,n,solved,ghost=false){
    const {e,r,line,f,box}=a,u=Math.round(Math.sin(n*.17)*4);
    const main=ghost?blue:[lake,pink,plum,pine,peach,red,violet,blue][i],
      light=ghost?foam:[foam,lilac,pink,lime,sun,salmon,pearl,white][i];
    if(i===0||i===7){
      // Tail beat travels down a narrowing series of articulated flukes.
      const tail=[];
      for(let j=0;j<=9;j++){
        const h=y+Math.round(Math.sin(n*.18-j*.5)*j*.67)-Math.round(j*j*.24);
        tail.push([x+2+j*7,h,21-j*2]);
      }
      const [tip,t]=tail.at(-1);
      f([[tip-5,t+5],[tip-17,t-5],[tip-23,t-19],[tip-7,t-15],[tip,t-6],[tip+12,t-12],[tip+24,t-12],[tip+14,t-1],[tip,t+6]],ink);
      f([[tip-5,t+3],[tip-17,t-8],[tip-20,t-16],[tip-10,t-13],[tip,t-4],[tip+22,t-11],[tip+10,t]],main);
      f([[tip,t+2],[tip+20,t-10],[tip+13,t-1]],light);
      const side=(grow,p,sign)=>tail.map(([u,v,w])=>[u,v+sign*(w+grow)+p]);
      f(side(2,0,-1).concat(side(2,0,1).reverse()),ink);
      f(side(0,0,-1).concat(side(0,0,1).reverse()),main);
      f(side(-1,0,-1).concat(side(-4,0,-1).reverse()),light);
      f(side(-1,0,1).concat(side(-6,0,1).reverse()),light);
      for(let j=3;j<8;j++){
        const [px,py]=tail[j];r(px,py,3,1,light);r(px+3,py-3,1,1,light);
      }
      e(x-22,y,50,26,ink);e(x-23,y-1,48,24,main);
      e(x-29,y+7,40,16,light);e(x-29,y-3,42,18,main);
      for(let j=0;j<5;j++)line(x-62+j*7,y+9+j%3,x-54+j*7,y+16+j,main);
      e(x-32,y-12,33,9,main);r(x-42,y-21,21,2,light);
      for(let j=0;j<18;j++)e(x-60+noise(j,5)%68,y-18+noise(j,6)%13,1+j%2,1,light);
      f([[x-8,y+3],[x+8,y+5],[x+29,y+21+u],[x+23,y+27+u],[x+8,y+23],[x-4,y+12]],ink);
      f([[x-9,y+2],[x+6,y+4],[x+27,y+22+u],[x+15,y+20],[x+3,y+16]],main);
      line(x-7,y+7,x+21,y+23+u,light);
      e(x-46,y+1,4,4,ink);r(x-47,y-1,2,2,white);r(x-51,y+6,7,2,pink);
      line(x-69,y+6,x-55,y+10,ink);line(x-55,y+10,x-44,y+10,ink);
      if(i===0){
        e(x-17,y-28,16,9,sun+'2a');
        box(x-27,y-34,21,13,ink,ink,peach);
        f([[x-29,y-34],[x-17,y-41],[x-3,y-34]],wine);r(x-28,y-35,24,2,salmon);
        for(let j=0;j<4;j++)r(x-25+j*5,y-32,3,8,j%2?milk:sun);
        for(let j=0;j<7;j++){
          const p=(n+j*4)%30;
          r(x-4+j*2+Math.round(Math.sin(j)*p*.65),y-24-p,2,p<15?4:2,pearl);
        }
      }else{
        moon(a,x-16,y-32,12,sun);
        e(x-11,y-36,11,11,main);
        for(let j=0;j<5;j++)star(a,x-10+j*11,y-10+Math.floor(3*Math.sin(j+n*.2)),milk,2);
      }
    }else if(i===1){
      for(let j=-4;j<=4;j++){
        const start=x+j*7;
        for(let k=0;k<12;k++){
          const p=start+Math.round(Math.sin(k*.54+n*.2+j)*k*.65);
          const v=y-3+k*3;
          r(p,v,2,4,j%2?light:pearl);
          if(k===11)star(a,p,v,j%2?white:sun,2);
        }
      }
      e(x,y-7,37,29+u,ink);e(x,y-8,35,28+u,main);
      for(let j=-2;j<=2;j++)e(x+j*13,y-1,10,12,main);
      for(let j=-3;j<=3;j++)e(x+j*10,y+2,5,6,light);
      e(x-13,y-22-u,12,4,light);bell(a,x,y+15);
      for(const q of [-11,11]){e(x+q,y-9,3,4,ink);r(x+q,y-11,1,2,white);}
    }else if(i===2){
      line(x,y+5,x+8,y+28,ink,3);line(x+8,y+28,x+34,y+33+u,ink);
      for(const s of [-1,1]){
        const points=[[x,y-17],[x+19*s,y-20],[x+68*s,y-27+u*3],[x+42*s,y+9],[x+6*s,y+22],[x,y+24]];
        f(points,ink);f(points.map(([px,py])=>[x+(px-x)*.96,y+(py-y)*.92]),main);
        for(let j=0;j<5;j++){
          r(x+(13+j*9)*s-2,y-6-Math.round(j*2-u*j*.3),5,4,light);
          r(x+(17+j*7)*s-2,y+8-j*3,4,2,milk);
        }
      }
      e(x,y-8,16,15,main);e(x,y-16,13,5,light);
      for(const j of [-1,1])e(x+11*j,y-8,3,3,ink);
    }else if(i===3){
      for(let j=-1;j<=1;j+=2)for(let k=-1;k<=1;k+=2){
        const p=x+j*19,h=y+k*9;
        e(p+6*j,h+8*k+u,11,12,ink);e(p+6*j,h+8*k+u,10,11,jade);
      }
      e(x-43,y,14,12,ink);e(x-43,y,13,11,jade);
      e(x-45,y-1,3,3,ink);r(x-45,y-2,2,1,white);
      e(x,y-1,36,24,ink);e(x,y-2,34,22,main);
      for(let j=0;j<7;j++){
        const px=x+Math.round(Math.sin(j)*22),py=y-3+Math.round(Math.cos(j)*12);
        e(px,py,8,6,light);e(px,py,6,5,leaf);
      }
      daisy(a,x,y-4);daisy(a,x+12,y-17);
      r(x+3,y-31,2,17,pine);daisy(a,x+4,y-32);
    }else if(i===4){
      f([[x+23,y],[x+62,y-28+u],[x+55,y+u],[x+62,y+27+u]],ink);
      f([[x+24,y],[x+59,y-25+u],[x+51,y+u],[x+60,y+23+u]],main);
      e(x-7,y,43,23,ink);e(x-8,y,41,21,white);
      e(x-22,y-6,22,15,main);e(x+11,y+5,19,13,main);
      for(let j=0;j<3;j++)for(let k=0;k<4;k++)e(x-11+k*8,y-13+j*9,4,3,(j+k)%2?red:light);
      f([[x-10,y+1],[x+6,y+18],[x-12,y+28+u]],red);
      e(x-32,y-3,4,4,ink);r(x-33,y-5,2,2,white);
      for(const m of [-1,1])line(x-48,y+2,x-61,y+m*9+u,light,2);
      bell(a,x-26,y+20);
    }else if(i===5){
      for(let j=23;j>=0;j--){
        const u=x+j*6-63,v=y+Math.round(Math.sin(n*.13-j*.49)*11),w=11-Math.floor(j*.39);
        e(u,v,w+1,w+1,ink);e(u,v,w,w,main);
        f([[u-3,v-w+1],[u+6,v-w-7],[u+5,v-w+4]],light);
        r(u-2,v+w-2,5,2,sun);
        if(j===0){
          box(u-13,v-8,20,17,main,ink,light);
          e(u-6,v-3,4,4,milk);e(u-7,v-3,2,2,ink);
          line(u-10,v+5,u-24,v-3,sun);line(u-10,v+5,u-20,v+13,sun);
          line(u+3,v-8,u+10,v-18,ochre,3);
        }
      }
    }else{
      for(const s of [-1,1]){
        for(let j=0;j<6;j++){
          const h=y-j*4+u*2;
          line(x+s*14,y+11,x+s*(34+j*5),h-j*2,ink,7);
          line(x+s*14,y+10,x+s*(34+j*5),h-j*2,j%2?main:light,5);
        }
      }
      e(x,y+4,20,22,ink);e(x,y+3,18,21,main);
      for(const j of [-1,1]){
        e(x+j*9,y-6,12,12,light);e(x+j*9,y-6,8,8,ink);star(a,x+j*9,y-6,milk,4);
        f([[x+9*j,y-16],[x+20*j,y-29],[x+19*j,y-12]],main);
      }
      f([[x-4,y],[x+4,y],[x,y+8]],sun);
      for(let j=0;j<4;j++)r(x-7+j*4,y+13+j%2*3,2,3,white);
    }
    if(!ghost){
      ripples(a,x,y+17,n,i===0||i===7?50:32);
      if(solved)star(a,x-15,y-44+u,sun,4);
    }
  }

  function young(a,x,y,i,n){
    const {e,f,r,line}=a,u=Math.round(2*Math.sin(n*.24));
    e(x,y+6,9,2,'#1526525f');
    if(i===0){
      e(x-2,y,8,5,ink);e(x-2,y,7,4,lake);
      f([[x+3,y-1],[x+10,y-5+u],[x+11,y-1+u],[x+5,y+3]],blue);
      r(x-9,y+1,11,2,foam);r(x-7,y-1,2,2,ink);
      r(x-4,y-7,5,3,sun);r(x-2,y-7,1,3,wood);r(x-5,y-8,7,1,red);
    }else if(i===1){
      for(let j=-1;j<=1;j++){
        line(x+j*4,y-1,x+j*4+u,y+6,pearl);
        r(x+j*4+u,y+6,2,2,sun);
      }
      e(x,y-2,7,6,ink);e(x,y-2,6,5,pink);r(x-6,y,13,2,lilac);
      for(let j of [-3,2])r(x+j,y-4,2,2,ink);
    }else if(i===2){
      line(x,y,x+3,y+5,ink);line(x+3,y+5,x+9,y+6+u,plum);
      f([[x-12,y-3+u],[x,y-4],[x+13,y-3+u],[x,y+6]],ink);
      f([[x-10,y-2+u],[x,y-3],[x+11,y-2+u],[x,y+4]],plum);
      for(let j of [-4,2])r(x+j,y-2,2,2,salmon);
    }else if(i===3){
      for(let j of [-4,4])e(x+j,y+3+u,2,3,leaf);
      e(x-7,y,4,3,ink);e(x-7,y,3,2,lime);r(x-9,y-1,1,1,ink);
      e(x+1,y,7,5,ink);e(x+1,y,6,4,leaf);r(x-2,y-2,6,3,jade);
      star(a,x+2,y-5,milk,3);r(x+2,y-5,1,1,peach);
    }else if(i===4){
      f([[x+3,y],[x+11,y-5+u],[x+10,y+5+u]],peach);
      e(x,y,8,5,ink);e(x,y-1,7,4,white);e(x-3,y-2,4,2,peach);
      r(x-6,y-2,2,2,ink);r(x+1,y,4,3,red);r(x-3,y+3,4,2,sun);
    }else if(i===5){
      for(let j=5;j>=0;j--){
        const u=x-7+j*3,v=y+Math.round(2*Math.sin(j+n*.3));
        e(u,v,5-j*.6,4-j*.44,ink);e(u,v,4-j*.6,3-j*.44,red);
        r(u,v-3,2,1,sun);
        if(!j){r(u-3,v-1,2,2,milk);line(u-1,v+1,u-6,v+4,ochre);}
      }
    }else if(i===6){
      for(let j of [-1,1])line(x,y,x+j*12,y-2+u*2,violet,4);
      e(x,y,6,6,ink);e(x,y,5,5,violet);
      for(let j of [-3,3]){e(x+j,y-1,3,3,ink);r(x+j-1,y-2,2,2,white);}
      r(x-1,y+2,3,2,sun);
    }else{
      e(x,y+u,7,7,ink);e(x,y+u,6,6,sun);e(x+3,y-2+u,5,5,blue);
      star(a,x+4,y-3+u,milk,2+n%2);
    }
  }

  function school(a,x,y,n,face){
    // Calves left over from the audience swim out behind the umbrella.
    const {r,e,f}=a;
    const direction=face==='right'?1:face==='left'?-1:Math.sin(n*.06)>0?1:-1;
    for(let j=0;j<3;j++){
      const step=n*.14-j*2;
      const px=Math.round(x+((j-1)*23+Math.sin(step)*4)-(face==='right'||face==='left'?direction*52:0));
      const py=Math.round(y+(face==='down'?-57:21)+Math.sin(step*.6)*7+4*(j%2));
      const t=Math.round(2*Math.sin(step)),p=(dx,dy)=>[px+dx*direction,py+dy];
      f([p(-3,-1),p(-8,-5+t),p(-8,-1+t),p(-4,2)],foam);
      e(px,py,6,4,ink);e(px,py,5,3,j===1?blue:lake);
      r(...p(3,0),2,1,white);r(px-2,py+2,6,1,pearl);r(...p(-2,-2),1,1,milk);
      star(a,px+direction*3,py-8,pearl,j===1?2:1);
    }
  }

  function craft(a,x,y,crew,n,moving,down,friend,facing='down',prize){
    const {r,e,line,f,box}=a;
    if(moving){
      const [dx,dy]=({left:[1,0],right:[-1,0],up:[0,1],down:[0,-1]})[facing]||[0,1];
      for(let j=0;j<11;j++){
        const m=(j*7+n*2)%60,s=noise(j,2)%2?1:-1;
        const u=x+dx*m+dy*(10+m*.33)*s,v=y+dy*m+dx*(8+m*.22)*s;
        r(u,v,3+m%5,1,m<40?white:foam);r(u+5,v+1,3,1,foam);
      }
    }
    e(x,y+4,27,5,'#11234362');
    const t=y+Math.round(Math.sin(n*.26)*1.5);
    ripples(a,x,t-1,n,18);
    if(Number.isInteger(friend)){
      const q=x+(facing==='right'?-38:38)+Math.round(Math.sin(n*.23)*2);
      young(a,q,t-9+Math.round(Math.cos(n*.31)),friend,n);
      star(a,q,t-20,milk,1+n%3);
    }
    // Back of the canopy and its curved walking-stick handle.
    e(x,t-14,28,9,ink);e(x,t-14,27,8,wine);
    r(x+8,t-48,3,34,ink);r(x+9,t-46,1,31,peach);
    e(x+13,t-47,5,5,ink);e(x+13,t-47,3,3,sun);r(x+11,t-46,5,6,ink);
    if(Number.isInteger(prize)){
      const c=palette(prize,false)[4];
      for(let j=0;j<16;j++){
        const u=x+12+j,v=t-50+Math.floor(Math.sin((j+n)*.33)*1.5);
        r(u,v,1,Math.max(2,8-j*.36),ink);
        r(u,v+1,1,Math.max(1,6-j*.36),c);
        if(j%5===2)r(u,v+1,1,3,white);
      }
    }
    for(const i of [1,2,0]){
      const key=crew[i];
      if(key!==undefined)FarmSky.person(a,key,x+[0,-13,13][i],t-(i?13:8),
        i===0?facing:i===1?'left':'right',0,.8);
    }
    f([[x-30,t-20],[x-24,t-17],[x-11,t-15],[x,t-17],[x+12,t-15],[x+30,t-20],[x+23,t-7],[x+12,t-1],[x,t+2],[x-14,t],[x-24,t-7]],ink);
    f([[x-28,t-18],[x-12,t-13],[x,t-15],[x+12,t-13],[x+28,t-18],[x+22,t-8],[x+10,t-2],[x,t],[x-13,t-2],[x-23,t-8]],red);
    f([[x-25,t-16],[x-11,t-12],[x-5,t-2],[x-19,t-7]],salmon);
    f([[x+10,t-12],[x+27,t-17],[x+18,t-7],[x+5,t-2]],wine);
    for(let i of [-1,1]){
      line(x,t-1,x+i*11,t-13,wine);r(x+i*11-1,t-15,3,2,milk);
      line(x+i*11,t-14,x+i*27,t-18,peach);
      r(x+i*28-1,t-20,3,3,sun);
    }
    r(x-1,t-15,3,13,salmon);box(x-3,t-3,7,5,sun,ink,milk);
    if(down){
      for(let j=0;j<30;j++){
        const theta=(j/29)*Math.PI;
        r(x+Math.round(32*Math.cos(theta)),t-18-Math.round(38*Math.sin(theta)),2,2,foam);
      }
      e(x-16,t-45,3,2,pearl);e(x+23,t-36,1,1,white);
    }
  }
  function shell(a,x,y,i,n,lit){
    const {e,r,f,line}=a;
    e(x,y,17,5,ink);e(x,y-1,15,4,sea);
    for(let j=-3;j<=3;j++){
      const v=6+j*j,u=x+j*4;
      line(x,y-5,u,y-24+v,ink,4);
      line(x,y-5,u,y-23+v,j%2?salmon:peach,3);
    }
    e(x,y-7,8,5,ink);e(x,y-8,7,4,wine);e(x,y-10,4,4,lit?white:sun);
    if(lit)star(a,x,y-16-Math.floor(Math.sin(n*.23)*3),milk,4);
    ripples(a,x,y-1,n,12);
  }
  function bottle(a,x,y,n,lit){
    const {r,e,box,line}=a;
    const h=y+Math.round(Math.cos(n*.16)*2);
    e(x,h,11,3,foam);e(x,h,8,2,teal);
    box(x-4,h-22,9,14,teal,ink,foam);
    box(x-7,h-16,15,15,lake,ink,pearl);
    r(x-4,h-7,5,3,foam);r(x-3,h-23,7,3,ochre);
    if(!lit){r(x-5,h-13,10,6,milk);line(x-4,h-12,x,h-9,ochre);line(x,h-9,x+4,h-12,ochre);star(a,x,h-29,white);}
    r(x+4,h-13,1,9,white);
  }
  function mirror(a,x,y,i,n,lit){
    for(let j=0;j<4;j++){
      const p=(n+j*16)%64;
      a.e(x,y-p,2+p%2,2,teal);a.e(x,y-p,1,1,foam);
    }
    for(let j=0;j<3;j++){
      const u=x-15+j*15,b=y-28+(j===1?-14:0);
      a.box(u-5,b,11,y-b,blue,ink,teal);a.r(u-1,b+3,1,y-b-6,sea);
      a.box(u-7,b-3,15,5,teal,ink,pearl);
    }
    moon(a,x,y-28,7,lit?milk:sea);
    star(a,x,y-28,white,5);ripples(a,x,y-3,n);
  }
  function ribbon(a,x,y,c,n,done){
    const {r,e,line,box}=a;
    r(x-1,y-29,3,28,ink);e(x,y,10,4,ink);e(x,y-1,9,3,done?jade:peach);
    for(let j=0;j<15;j++){
      const v=y-28+Math.round(2*Math.sin((j+n)*.26));
      r(x+j+1,v,1,9,ink);r(x+j+1,v+1,1,7,done?leaf:c);
      if(j===4||j===11)r(x+j+1,v+1,1,7,milk);
    }
  }
  function arrow(a,x,y,angle,c){
    const cos=Math.cos(angle),sin=Math.sin(angle);
    function dart(scale,color){
      const points=[[6,0],[-4,5],[-2,0],[-4,-5]].map(([u,v])=>[x+(u*cos-v*sin)*scale,y+(u*sin+v*cos)*scale]);
      a.f(points,color);
    }
    dart(1.4,ink);dart(1,c);
  }
  function compass(a,x,y,angle,n,down){
    const {e,r,line}=a;
    e(x,y,15,15,ink);e(x,y,14,14,sun);e(x,y,12,12,wood);e(x,y,11,11,down?blue:pine);
    for(let j=0;j<8;j++)r(x+9*Math.cos(j*.785),y+9*Math.sin(j*.785),1,1,pearl);
    arrow(a,x,y,angle,white);e(x,y,1,1,salmon);
    r(x-1,y-15,3,5,red);star(a,x+11,y-11,milk,1+(n>>4)%2);
  }

  const plot=(q,middle)=>[Math.round(17+q.x*.224),Math.round(60+(q.y-middle)*.268)];
  function chart(a,i,n,down,marks,goal,pos,here,last){
    const {r,e,f,line,box,text}=a,middle=marks[0].y;
    box(0,0,224,120,down?dusk:teal,ink,sun);
    for(let j=0;j<15;j++){
      r(8+j*15,3,1,j%3?3:5,milk);r(8+j*15,114,1,j%3?3:5,milk);
      r(6+j*15,8,1,104,pearl+'32');
    }
    for(let y=10;y<115;y+=15)r(3,y,218,1,pearl+'28');
    const [px,py]=plot(marks[0],middle);
    for(let j=0;j<19;j++)r(px+Math.floor(3*Math.sin(j)),5+j*6,1,3,sun);
    if(i===last&&last<7)for(let u=0;u<6;u++)r(16+u*34,7,30,1,white);
    for(const q of marks){
      const [x,y]=plot(q,middle);
      for(let t=0;t<10;t++)r(x+(px-x)*t*.1,y+(py-y)*t*.1,1,1,foam);
      const selected=q.id===goal.id;
      e(x,y,12,10,ink);e(x,y,11,9,selected?sun:down?violet:sea);
      e(x,y,10,7,down?dusk:pine);
      if(q.k==='port'){
        f([[x-8,y+3],[x+9,y+3],[x+4,y+6],[x-5,y+6]],peach);
        pennant(a,x-3,y-10,14,red,n);
      }else if(q.k==='bottle'){box(x-3,y-5,7,10,white,ink,milk);r(x-1,y-8,3,4,sun);}
      else if(q.k==='shell'){
        for(let j=-2;j<=2;j++)line(x,y+4,x+j*3,y-5+Math.abs(j),sun,2);
      }else if(q.k==='watch'){line(x-6,y+3,x+5,y-6,milk,3);e(x+5,y-5,3,3,foam);}
      else if(q.k==='animal'){
        e(x-2,y,6,4,foam);f([[x+2,y],[x+8,y-5],[x+8,y+4]],foam);r(x-5,y-1,2,2,ink);
      }else if(q.k==='stairs'){
        for(let j=-1;j<=1;j++)r(x+j*5,y-3-Math.abs(j)*3,2,10,pearl);
      }else if(q.k==='rail')arrow(a,x,y,-Math.PI/2,foam);
      else if(q.k==='star')star(a,x,y,white,5);
      else{
        box(x-5,y-2,11,8,milk,ink,peach);f([[x-8,y-2],[x,y-8],[x+8,y-2]],salmon);r(x-1,y,3,5,wood);
      }
      if(q.lit)star(a,x+10,y-9,sun,3);
    }
    if(here){
      const [x,u]=plot(pos,middle),y=Math.max(7,Math.min(112,u));
      e(x,y,5,5,white);e(x,y,4,4,red);r(x-6,y-1,13,2,white);
      star(a,x,y,white,2);
    }
    text(210,9,'N',milk);arrow(a,210,22,-Math.PI/2,milk);
    text(14,103,String(i+1),white,2);
  }
  function atlas(a,n,i,last,s){
    const {r,e,box,text,line}=a;
    box(0,0,224,108,pine,ink,foam);
    for(let j=0;j<8;j++){
      const x=21+26*j,y=86-9*j;
      const hue=j>last?violet:palette(j,false)[4];
      if(j)line(x-26,y+9,x,y,j>last?blue:milk,2);
      e(x,y,10,10,ink);e(x,y,9,9,hue);
      text(x,y-2,String(j+1),ink);
      if(j===i)pennant(a,x-3,y-24,19,red,n);
      if(bit(s.stars,j))star(a,x,y+13,white);
    }
    text(50,13,'UPSTAIRS',milk);text(50,22,'OCEAN',milk);
    for(let j=0;j<12;j++)r(153+noise(j,2)%61,61+noise(j,4)%33,3+j%7,1,lake);
  }
  function atlasSky(a,i,n,down){
    const {r,e,w,h}=a;
    const [dark,base,body,lit,c]=palette(i,down);
    a.fade(0,h,[dark,mix(dark,base,.6),base,body,lit]);
    moon(a,178,28,16,down?foam:c);
    for(let j=0;j<21;j++){
      const m=noise(j,i),x=6+m%210,y=3+noise(i,j)%43;
      if(m%4===2)star(a,x,y,milk,(n+j)%18>13?2:1);
      if(!down&&j%5===2)e(x,y,17,2,pearl+'6f');
    }
    for(let j=-2;j<17;j++){
      const x=16*j+mod(n,22);
      spire(a,x,64,8+noise(j,i)%22,16,dark,body,j,true);
    }
    r(0,64,w,h-64,down?dark:base);
    for(let j=0;j<55;j++){
      const x=mod(noise(j,i)+Math.floor(n*.6),228),y=65+noise(i,j)%41;
      r(x,y,3+(j%9),1,j%2?body:lit);
    }
  }
  function portrait(a,k,i,n,s){
    const deep=['stairs','star','memory','rail','street'].includes(k);
    if(k==='street')return street(a,n,s);
    atlasSky(a,i,n,deep);
    if(k==='port')port(a,111,101,i,n);
    if(k==='boat'||k==='memory')cabin(a,111,87,i,n,bit(s.houses,i));
    if(k==='animal'||k==='star'){
      beast(a,103,64+Math.floor(Math.sin(n*.19)*2),i,n,bit(s.animals,i),deep);
      if(deep)constellation(a,105,55,i,n,true);
    }
    if(k==='bottle')bottle(a,108,77,n,bit(s.letters,i));
    if(k==='watch')lookout(a,111,91,i,n,s);
    if(k==='shell')shell(a,112,84,i,n,true);
    if(k==='stairs')mirror(a,112,90,i,n,true);
    if(k==='rail')ribbon(a,112,83,foam,n,true);
    if(k==='memory'&&bit(s.windows,i))star(a,102,46,sun,4);
  }
  function bit(n,j){return !!(n&(1<<j));}
  function landing(a,x,y,n,s){
    const {r,e,line,box}=a;
    e(x,y,78,11,lake);box(x-70,y-7,140,10,bark,ink,ochre);
    for(let j=0;j<8;j++){
      const u=x+(j<4?-68+j*15:10+(j-4)*15),h=8+noise(j,5)%13;
      const c=[red,blue,teal,wine][j%4];
      if(bit(s.houses,j)){
        spire(a,u,y-7,h,14,c,bit(s.windows,j)?sun:salmon,j);
        r(u+4,y-16,6,8,bit(s.windows,j)?milk:ink);
      }
      if(bit(s.stars,j))star(a,u+7,y-34-(j%3)*6,white,2+Math.floor((n+j)%28/22));
    }
    if(s.ending===1){box(x-8,y-4,16,14,wood,ink,peach);bell(a,x,y-14);}
    if(s.ending===2){r(x-6,y-13,11,4,wood);r(x-5,y-9,2,3,ink);r(x+2,y-9,2,3,ink);}
    if(s.ending===3)line(x,y-7,x,y+12,foam,2);
    ripples(a,x,y,n,48);
  }
  function aurora(a,f,n){
    const {x,y,w,h}=f;
    for(let j=-3;j<w+4;j+=3){
      const k=Math.sin((x+j)*.021+n*.054);
      a.r(x+j,y,3,10+Math.round((k+1)*6),foam+'26');
      a.r(x+j,y+3,3,7+Math.round((Math.cos((x+j)*.04+n*.025)+1)*4),lilac+'39');
    }
  }
  function street(a,n,s){
    atlasSky(a,7,n,true);
    aurora(a,{x:0,y:0,w:224,h:108},n);
    landing(a,111,86,n,s);
    for(let j=0;j<8;j++)if(bit(s.letters,j))a.r(33+19*j,89,17,3,peach);
    if(s.ending===1){a.e(7,83,24,15,lake);a.e(18,80,4,4,ink);a.r(18,78,2,2,white);}
    if(s.ending===2)resident(a,109,80,0,n);
  }
  function album(a,n,s){
    const {r,e,box,text}=a;
    box(0,0,224,108,ink,dusk,peach);
    for(let j=0;j<8;j++){
      const x=32+53*(j%4),y=j<4?28:80,c=palette(j,false)[4];
      box(x-23,y-23,47,47,bit(s.stars,j)?blue:dusk,ink,c);
      if(bit(s.houses,j))spire(a,x-17,y+16,17,15,pine,sun,j);
      if(bit(s.animals,j)){e(x+9,y+10,8,5,c);r(x+12,y+9,2,2,ink);}
      if(bit(s.letters,j))box(x-17,y-18,9,10,milk,bark,white);
      if(bit(s.stars,j))star(a,x+10,y-10,sun,5);
      text(x,y-5,String(j+1),white);
    }
  }

  function echo(a,i,call,row,n){
    const {r,e,box,text}=a,c=palette(i,false);
    box(0,0,224,108,ink,ink,peach);
    for(let i=0;i<2;i++){
      const q=i?row:call,y=i?55:5;
      box(5,y,214,48,c[0],ink,c[1]);
      for(let j=0;j<5;j++)r(10,y+9+j*7,206,1,c[1]);
      for(let j=0;j<q.length;j++){
        const x=112+Math.round((j-(q.length-1)/2)*37),v=y+37-q[j]*7;
        e(x,v,8,8,ink);e(x,v,7,7,i?foam:sun);text(x,v-2,String(q[j]+1),ink);
        if((n>>2)%5===j)star(a,x+12,v,white);
      }
    }
  }
  const shapes=[
    [[34,82],[32,28],[101,14],[176,36],[177,84],[111,84]],
    [[32,61],[70,21],[145,16],[192,63],[135,91],[78,91]],
    [[27,24],[95,16],[172,26],[194,82],[117,88],[43,82]],
    [[27,40],[80,14],[159,22],[191,64],[138,91],[57,80]],
    [[47,85],[31,32],[93,14],[159,25],[187,75],[112,89]],
    [[49,31],[112,14],[172,27],[188,87],[89,82],[40,73]],
    [[29,55],[74,18],[149,17],[195,51],[151,88],[71,88]],
    [[30,33],[98,14],[167,29],[197,76],[122,88],[52,79]]
  ];
  const points=i=>shapes[i],route=i=>FarmSkySeaCabins.patterns[i];
  function link(a,pts,path,c,w=1){
    for(let j=1;j<path.length;j++)a.line(...pts[path[j-1]],...pts[path[j]],c,w);
  }
  function constellation(a,x,y,i,n,lit){
    const pts=points(i).map(([u,v])=>[x+(u-112)*.54,y+(v-52)*.68]);
    link(a,pts,route(i),lit?milk:sea);
    for(let j of new Set(route(i)))star(a,...pts[j],lit?white:foam,2+((n+j)>>3)%2);
  }
  function drawing(a,i,path,options){
    const pts=points(i),all=route(i);
    a.box(0,0,224,108,ink,dusk,sea);
    for(let j=0;j<105;j++)a.r(noise(i,j)%221,noise(j,i)%102,1,1,j%3?blue:violet);
    link(a,pts,all,pearl,1);link(a,pts,path,peach,3);
    for(let j of new Set(all)){
      const [x,y]=pts[j],now=j===path.at(-1);
      a.e(x,y,12,12,ink);a.e(x,y,11,11,now?sun:options.includes(j)?foam:violet);
      a.e(x,y,9,9,now?peach:dusk);a.text(x,y-5,''+(j+1),white,2);
    }
  }

  function repair(a,i,q){
    const {r,e,box,text,f,line}=a;
    box(0,0,224,108,bark,ink,peach);
    for(let j=0;j<6;j++){r(2,5+j*18,220,1,wood);r(2,6+j*18,220,2,ink);}
    box(6,7,212,95,i===3||i===4?pine:dusk,ink,ochre);
    if(i===0){
      r(16,29,194,2,peach);
      for(let j=0;j<6;j++){
        const x=32+j*32;
        r(x-1,27,3,15,ink);box(x-10,37,21,31,q[j]?sun:blue,ink,q[j]?milk:violet);
        r(x-9,48,19,2,ink);r(x,38,1,29,ink);
        if(q[j])star(a,x,24,milk,3);
        if(j<5){box(x+13,72,9,9,ochre,ink,peach);text(x+17,84,String(j+1),white);}
      }
    }else if(i===1){
      for(let j=0;j<2;j++){
        const x=63+j*92,h=j?65:39,b=88;
        e(x+23,b-h/2,14,14,ink);e(x+23,b-h/2,10,10,dusk);
        box(x-24,b-h,48,h,milk,ink,white);
        r(x-20,b-3-12*q[j],40,12*q[j],salmon);
        r(x-20,b-3-12*q[j],40,1,peach);
        for(let h=1;h<=3+j*2;h++)r(x-18,b-12*h,7,1,wood);
        text(x,b-h-10,String(q[j]),milk);
      }
    }else if(i===2){
      for(let j=0;j<4;j++){
        const x=40+48*j,p=q[j];
        box(x-22,16,44,75,ink,blue,pearl);
        box(x-20,26,40,53,lake,ink,foam);
        for(let k=0;k<4;k++)for(const v of [19,82])r(x-17+k*10,v,4,5,milk);
        if(!p){e(x+1,50,16,6,pearl);e(x-5,45,9,7,white);}
        if(p===1){line(x-11,62,x+9,35,milk,2);e(x,48,6,6,red);e(x,48,3,3,milk);}
        if(p===2){e(x,46,11,14,red);r(x-5,36,2,5,white);r(x,59,1,14,milk);}
        if(p===3){box(x-3,46,10,28,peach,wood,blush);for(let p=0;p<4;p++)r(x-9+p*4,37-p%2*5,3,21,peach);}
      }
    }else if(i===3){
      for(let j=0;j<3;j++){
        const x=54+58*j;
        e(x,52,24,24,ink);e(x,52,22,22,lake);e(x,52,18,18,teal);
        const b=(q[j]-1)*Math.PI/2;
        line(x,52,x+Math.cos(b)*17,52+Math.sin(b)*17,sun,2);
        arrow(a,x+Math.cos(b)*12,52+Math.sin(b)*12,b,milk);
        text(x,83,['E','S','W'][j],white);
      }
    }else if(i===4){
      box(20,17,184,72,pine,wood,peach);text(112,32,String(q[0]),white,6);
      for(let j=0;j<4;j++)e(84+j*18,75,4,4,j<q[1]?sun:ink);
      r(171,83,13,3,white);
    }else if(i===5){
      for(let j=0;j<7;j++){
        const x=36+j*25;
        box(x-5,32,11,52,peach,ink,milk);r(x-1,36,3,44,ochre);
        if([0,2,3,6].includes(j))star(a,x,22,sun,5);
        if(q.length>j){
          r(x-12,53,25,10,wine);
          r(x-12,54,25,6,red);
          if(!q[j])box(x-5,47,11,21,peach,ink,milk);
        }
        text(x,88,String(j+1),white);
      }
    }else if(i===6){
      for(let j=0;j<3;j++){
        const x=46+j*66;
        box(x-31,81,62,8,wood,ink,peach);
        let h=81;
        for(let k=2;k>=0;k--)if(q[k]===j){
          const w=12+k*8;
          h-=17;box(x-w,h,w*2,17,[red,teal,wine][k],ink,milk);
          r(x-w+6,h+4,w*2-8,9,pearl);r(x-w+7,h+8,w*2-10,1,ochre);
        }
      }
    }else{
      r(8,52,208,44,blue);
      for(let j=0;j<14;j++)r(11+j*15,53,9,1,foam);
      for(let j=0;j<2;j++){
        const x=62+j*100;
        box(x-16,17,32,74,teal,ink,foam);
        for(let k=0;k<7;k++)r(x-13,84-k*10,8,1,k===3?white:ink);
        e(x,84-10*q[j],9,6,sun);e(x,81-10*q[j],5,2,milk);
      }
      line(62,84-10*q[0],162,84-10*q[1],ochre,2);
      text(112,30,'THREE',milk);
    }
  }

  // Tiny negatives are shared by the lookout tower, the brass lens and
  // the two exposures on the plate. They contain no character data.
  const negatives=new Map();
  function symbol(a,x,y,k,size=1){
    if(size!==1){
      if(!negatives.has(k)){
        const c=Object.assign(document.createElement('canvas'),{width:36,height:30});
        symbol(FarmPlacesArt.kit(c),18,15,k);negatives.set(k,c);
      }
      a.d.drawImage(negatives.get(k),Math.round(x-18*size),Math.round(y-15*size),36*size,30*size);return;
    }
    const {r,f,e,line,box}=a;
    if(k===0){
      box(x-10,y-1,20,10,peach,ink,milk);r(x-9,y-10,5,10,bark);
      f([[x-15,y+1],[x,y-10],[x+15,y+1]],ink);f([[x-12,y],[x,y-8],[x+12,y]],red);
      r(x-3,y+3,6,5,white);r(x,y+3,1,5,wine);
    }else if(k===1){
      f([[x+5,y],[x+12,y-3],[x+9,y-9],[x+13,y-7],[x+16,y-10],[x+14,y-3],[x+7,y+5]],blue);
      e(x-3,y+1,12,8,ink);e(x-3,y+1,11,7,lake);
      e(x-4,y+4,8,3,foam);r(x-13,y+2,8,2,lake);r(x-10,y,2,2,ink);
      r(x-3,y-11,1,4,pearl);r(x-6,y-12,3,2,pearl);
    }else if(k===2){
      bell(a,x,y);r(x-3,y-9,7,3,red);r(x-6,y-11,3,5,salmon);
    }else if(k===3){
      e(x,y,12,12,ink);e(x,y,10,10,ochre);e(x,y,9,9,milk);
      line(x,y,x,y-7,wine);line(x,y,x+5,y+3,ink,2);
      for(const u of [-7,7])r(x+u,y,2,2,wood);
    }else if(k===4){
      r(x,y-1,2,13,leaf);
      f([[x,y+9],[x+6,y+2],[x+9,y+6],[x+3,y+9]],lime);
      for(let j=0;j<7;j++)e(x+Math.sin(j*.897)*7,y-3+Math.cos(j*.897)*7,3,3,white);
      e(x,y-3,4,4,peach);e(x,y-4,3,3,sun);
    }else if(k===5){
      box(x-9,y-11,18,23,red,ink,pink);r(x-7,y-10,2,19,wine);
      r(x-4,y-7,10,3,milk);r(x-2,y-2,6,1,sun);r(x-6,y+8,13,2,white);
    }else if(k===6){
      f([[x-11,y-3],[x,y-12],[x+10,y-3],[x,y+9]],ink);
      f([[x-9,y-3],[x,y-10],[x+8,y-3],[x,y+7]],salmon);
      f([[x,y-10],[x+8,y-3],[x,y+7]],sun);
      line(x,y+6,x+6,y+11,milk);r(x+4,y+8,4,3,red);
    }else if(k===7){
      box(x-8,y-10,15,14,bark,ink,peach);r(x-6,y-7,10,7,wood);
      box(x-10,y+1,19,5,peach,ink,milk);r(x-8,y+6,3,6,bark);r(x+4,y+6,3,6,bark);
    }else if(k===8){
      e(x,y,11,11,sun);e(x-1,y-2,10,9,milk);e(x+3,y+2,2,2,sun);
      r(x-7,y-4,3,3,white);star(a,x+11,y-8,white);
    }else if(k===9){
      e(x+8,y+1,6,6,milk);e(x+8,y+1,4,4,pine);
      box(x-10,y-5,19,14,white,ink,pearl);r(x-9,y-3,17,3,red);r(x-11,y+9,24,2,milk);
      for(let j=0;j<3;j++)r(x-6+j*5,y-11+j%2,2,4,pearl);
    }else if(k===10){
      for(let j=-1;j<=1;j++)e(x+j*8,y+(j?1:-3),7,6,pearl);
      e(x-4,y-3,8,4,white);e(x+7,y-1,5,4,white);r(x-11,y+5,22,2,foam);
    }else if(k===11){
      box(x-9,y-12,18,24,bark,ink,ochre);box(x-7,y-10,14,22,leaf,ink,jade);
      box(x-5,y-7,10,7,milk,pine,white);e(x+3,y+4,2,2,sun);r(x-11,y+10,23,2,wood);
    }
  }
  function lookout(a,x,y,i,n,s){
    const {r,e,line,box}=a;
    e(x,y,24,5,foam);box(x-24,y-8,48,9,bark,ink,peach);
    for(let j=0;j<4;j++)box(x-18+j*10,y-18,8,12,wood,ink,peach);
    for(const j of [-1,1])line(x,y-30,x+j*12,y-10,ink,3);
    e(x,y-29,4,4,sun);line(x-15,y-28,x+15,y-39,ink,8);
    line(x-14,y-27,x+15,y-38,ochre,5);line(x-14,y-27,x+15,y-38,milk);
    e(x+17,y-36,5,7,ink);e(x+18,y-36,3,5,sea);
    const k=s.mounted?.[i],v=s.views?.[k];
    if(v!==undefined&&window.FarmSkyGlass){
      const p=FarmSkyGlass.decode(v);
      symbol(a,x-12,y-58,p.a,.69);symbol(a,x-12,y-43,p.b,.69);
    }else star(a,x+21,y-43,white,2+(n>>3)%2);
    ripples(a,x,y,n,14);
  }
  function watch(a,i,k,n){
    atlasSky(a,i,n,false);
    lookout(a,140,90,i,n,FarmSkySea.state());
    a.box(48,84,80,9,bark,ink,peach);
    FarmSky.person(a,k,88,85,'right',0,1.5);
    star(a,163,47,sun,4);
  }
  function lens(a,n,items,hint){
    a.r(0,0,224,144,ink);
    items.forEach((k,j)=>{
      const x=28+56*(j%4),y=24+48*Math.floor(j/4),lit=hint===k;
      a.e(x,y,25,23,lit?peach:bark);a.e(x,y,23,21,lit?milk:ochre);
      a.e(x,y,21,19,lit?lake:j%2?blue:pine);
      symbol(a,x,y,k);
      if(lit)star(a,x+15,y-13,sun,4);
    });
  }
  function plate(a,n,i,top,low,tone){
    atlasSky(a,i,n,!!tone);
    a.box(60,3,104,101,ink,bark,ochre);
    a.box(64,7,96,93,tone?dusk:sea,peach,milk);
    for(let j=0;j<43;j++)a.r(69+noise(i,j)%86,12+noise(j,i)%85,1+j%4,1,tone?violet:foam);
    for(const u of [69,155])for(const v of [12,93])star(a,u,v,milk);
    for(let j=0;j<9;j++)a.r(55,12+j*10,3,5,pearl);
    for(let j=0;j<9;j++)a.r(165,12+j*10,3,5,pearl);
    symbol(a,112,31,top,1.75);symbol(a,112,75,low,1.75);
    star(a,144,44+Math.round(2*Math.sin(n*.23)),white,3);
  }

  // A contact print. Each solid tile still contains the pair of
  // exposures the player chose. This page works even with all forty.
  function contacts(a,n,rows,section){
    const {r,e,box,text}=a;
    r(0,0,224,144,ink);
    for(let j=0;j<8;j++){
      const x=17+27*j;
      box(x-13,0,26,144,j===section?wood:dusk,ink,j===section?milk:blue);
      for(let i=0;i<5;i++){
        const y=14+27*i,p=rows[j*5+i];
        box(x-10,y-12,21,25,p?(p.tone?blue:teal):ink,p?peach:dusk);
        if(p){
          symbol(a,x,y-5,p.a,.42);symbol(a,x,y+6,p.b,.42);
          if(p.correct)star(a,x+8,y-9,sun,2);
        }else{
          r(x-3,y,7,1,dusk);r(x,y-3,1,7,dusk);
        }
      }
      text(x,137,String(j+1),j===section?milk:lilac);
    }
  }
  function proof(a,n,amount){
    const {r,e,line,f,box,text,d}=a;
    const dark='#282453',bluegray='#51527c';
    a.fade(0,144,[ink,blue,dusk,plum,salmon,peach]);
    moon(a,163,36,19,milk);
    for(let j=0;j<36;j++)star(a,noise(j,4)%220,noise(j,5)%56,pearl,(j+n)%23===1?2:1);
    for(let j=0;j<16;j++)spire(a,15*j-3,101,8+noise(3,j)%26,16,dark,bluegray,j,false);
    // The whale with the little window now crosses the entire street.
    d.save();d.globalAlpha=.25;
    beast(a,81+Math.floor(9*Math.sin(n*.07)),56,0,n,false,true);
    d.restore();
    r(0,100,224,44,dusk);r(0,103,224,2,blue);
    for(let j=0;j<60;j++){
      const x=noise(j,18)%224,y=106+noise(5,j)%38;
      r(x,y,j%5+3,1,j%3?blue:bluegray);
    }
    for(let j=0;j<8;j++){
      const x=j<4?j*20-1:146+(j-4)*20;
      const base=65+noise(3,j)%19,shade=j%3?bark:blue;
      box(x,base,21,107-base,shade,ink,bluegray);
      f([[x-2,base+1],[x+10,base-9],[x+23,base+1]],ink);
      f([[x,base],[x+10,base-7],[x+20,base]],j%2?plum:wood);
      for(let k=0;k<5;k++){
        const i=j*5+k,u=x+3+5*(k%3),v=base+4+8*Math.floor(k/3);
        const p=Math.max(0,Math.min(1,(amount*1.6-i*.014)));
        const tx=17+j*27,ty=14+k*27;
        box(u,v,4,6,ink,ink);
        if(p>.9)e(u+1,v+2,5,4,sun+'39');
        r(tx+(u-tx)*p,ty+(v-ty)*p,3,5,j%2?milk:peach);
      }
    }
    box(79,76,67,33,peach,ink,milk);
    f([[73,77],[85,60],[140,60],[151,77]],ink);
    f([[76,75],[86,62],[138,62],[148,75]],red);
    box(88,68,48,11,ink,bark,sun);text(112,71,'WASH',milk);
    box(104,83,17,26,wood,ink,milk);box(107,86,11,13,teal,bark,foam);
    for(const x of [92,133]){
      e(x,94,9,9,ink);e(x,94,7,7,foam);e(x,94,5,5,teal);
      star(a,x+Math.round(3*Math.sin(n*.17)),94+Math.round(3*Math.cos(n*.17)),milk);
    }
    for(let j=0;j<35;j++){
      const x=noise(j,26)%224,y=143-mod(n+j*12,47);
      r(x,y,1,4,pearl+'7f');r(x,y,1,1,white);
    }
    if(amount>.68){
      const y=124+Math.round(2*Math.sin(n*.13));
      r(111,y-1,2,10,ink);r(109,y+8,4,2,milk);
      e(112,y+10,10,2,ink);
      f([[95,y],[102,y-8],[112,y-10],[122,y-8],[129,y]],ink);
      f([[97,y-1],[103,y-7],[112,y-9],[121,y-7],[127,y-1]],red);
      f([[102,y-1],[112,y-9],[110,y-1]],salmon);r(111,y-12,2,4,sun);
    }
    box(0,0,224,3,ink,ink);box(0,141,224,3,ink,ink);
    for(let j=0;j<19;j++)for(const y of [1,142])r(2+12*j,y,5,1,peach);
  }

  // Nine doorsteps in one continuous street. The people, pots, flags
  // and little plates correspond to what the crew brought home.
  function doorway(a,x,i,n,s,note,picked){
    const {r,e,line,box,text}=a;
    const c=palette(i,false)[4],lit=bit(s.windows,i);
    if(lit){
      e(x,60,39,27,sun+'25');e(x,60,28,24,sun+'24');
    }
    cabin(a,x-2,80,i,n,true,picked);
    const k=s.mounted?.[i],v=s.views?.[k];
    if(v!==undefined&&window.FarmSkyGlass){
      const p=FarmSkyGlass.decode(v);
      box(x+34,39,20,36,p.tone?dusk:teal,ink,peach);
      symbol(a,x+44,49,p.a,.54);symbol(a,x+44,64,p.b,.54);
    }
    if(lit){
      line(x-43,82,x-43,45,bark,3);r(x-42,46,8,2,bark);
      if(s.lamps?.[i]===2){r(x-37,47,2,7,leaf);daisy(a,x-36,55);}
      else{
        e(x-36,54,11,11,sun+'3b');box(x-40,49,9,12,sun,ink,white);
        r(x-37,51,3,6,white);
      }
    }
    if(bit(s.animals,i))young(a,x-20,88+Math.floor(2*Math.sin(n*.21+i)),i,n);
    if(bit(s.sent,(i+5)%8)){
      const x0=x+31;
      if(i===0){line(x0,78,x0+8,54,peach);r(x0+2,68,7,3,red);}
      else if(i===1||i===3||i===5){
        box(x0,72,14,9,i===1?red:i===3?milk:peach,ink,white);r(x0+5,73,2,7,wood);
      }else if(i===2)star(a,x0+4,75,sun,5);
      else if(i===4)bell(a,x0+6,73);
      else if(i===6)daisy(a,x0+5,74);
      else line(x0,81,x0+8,65,sun,4);
    }
    e(x+18,38,9,9,ink);e(x+18,38,8,8,picked?c:dusk);
    text(x+18,36,String(note+1),picked?ink:milk);
    if(bit(s.cups,i))pennant(a,x-45,22,19,c,n);
  }
  function balcony(a,x,n,s,playing){
    const {r,e,line,f,box}=a;
    for(const j of [-1,1]){
      box(x+j*43-3,64,7,23,wood,ink,peach);e(x+j*43,62,5,4,ink);
      e(x+j*43,61,3,3,sun);
    }
    if(playing)return;
    if(s.ending===1){
      box(x-25,65,50,16,bark,ink,peach);
      for(let j=-2;j<=2;j++)r(x+j*9,66,2,14,wood);
      r(x-5,49,2,18,ink);bell(a,x-5,46);
      young(a,x+20,56+Math.round(Math.sin(n*.18)),0,n);
    }else if(s.ending===2){
      box(x-27,56,54,14,wood,ink,peach);r(x-26,60,52,2,ink);r(x-26,64,52,2,ink);
      for(const j of [-1,1])box(x+j*22-2,66,5,17,bark,ink,peach);
      box(x-30,68,60,6,wood,ink,ochre);
      resident(a,x+18,75,1,n);
      box(x-17,62,7,7,white,ink,milk);r(x-15,57,2,4,pearl);
    }else{
      for(let j=-3;j<=3;j++){
        const h=mod(n+j*13,45);
        r(x+j*10,74-h,1,11,milk+'5a');star(a,x+j*10,74-h,pearl,1+mod(j,3));
      }
    }
    if(s.whales)for(let j=-2;j<=2;j++)star(a,x+j*12,25+j*j+Math.floor(2*Math.cos(j+n*.13)),sun,2);
  }
  function boardwalk(a,n,s,at,from,band,notes,playing=false,matched=false,strongMotion=true){
    const {r,e,f,line,text,box}=a;
    const t=strongMotion?Math.min(1,n/8):1,p=t*t*(3-2*t),travel=(at-from)*(1-p);
    const pos=at-travel,center=Math.round(pos*116),road=u=>u+112-center;
    const dir=Math.sign(at-from)||1;
    atlasSky(a,7,n,true);
    const shift=Math.floor(center*.27);
    for(let j=Math.floor(shift/23)-1;j*23<shift+245;j++){
      const u=j*23-shift;
      spire(a,u,77,9+noise(j,2)%19,23,dusk,j%2?blue:wood,j,true);
    }
    aurora(a,{x:0,y:0,w:224,h:144},n);
    if(playing&&matched)beast(a,112+Math.round(9*Math.cos(n*.08)),59+Math.round(3*Math.sin(n*.17)),7,n,true);
    if(playing){
      for(let j=0;j<7;j++){
        const y=mod(j*13+n,74);
        star(a,17+j*31+Math.floor(6*Math.sin(n*.15+j)),82-y,j%2?pearl:sun,2);
      }
    }
    for(let j=Math.floor((center-149)/14);j*14<center+142;j++){
      const x=road(14*j);
      r(x,82,14,51,ink);r(x+1,83,13,46,j%2?bark:'#693a53');
      r(x+2,86,5,1,wood);r(x+9,93,1,15,wood);r(x+4,114,7,1,wood);r(x+8,124,1,2,peach);
      r(x,85,14,1,wood);r(x,127,14,1,ochre);
      r(x,129,14,3,bark);r(x,133,14,11,j%2?blue:dusk);
      if(j%2===0){r(x,132,4,12,ink);r(x+2,132,1,12,wood);}
    }
    for(let j=0;j<9;j++){
      const x=road(j*116);
      if(x<-64||x>288)continue;
      line(x-58,80,x-58,25,ink,3);r(x-58,25,1,53,peach);
      for(let m=0;m<9;m++){
        const v=25+Math.round(3*Math.sin(m*Math.PI*.125)),u=x-58+m*14.5;
        line(u,v,u+14,v+(m<4?1:-1),ink);
        if(m<8){e(u,v+2,3,3,j%2?sun+'33':pearl+'33');r(u-1,v+1,3,3,m%2?sun:salmon);}
      }
      if(j===4){balcony(a,x,n,s,playing);continue;}
      const i=j<4?j:j-1;
      doorway(a,x,i,n,s,notes[i],playing||band.includes(i));
    }
    const crew=FarmSky.crew().slice(0,3),pace=t<1?Math.floor(n*.8)%4:0;
    if(playing){
      for(let j=0;j<8;j++){
        if(band.includes(j))continue;
        const x=j<4?16+j*18:155+(j-4)*18;
        resident(a,x,96+Math.round(3*Math.sin(j+n*.29)),j,n+4*j);
      }
    }
    for(const j of [1,2,0]){
      const k=crew[j];if(k===undefined)continue;
      const x=112+(playing?(j-1)*21:[0,-14,-28][j]*dir);
      const y=playing?124:108+4*j;
      e(x,y,8,2,ink+'a8');
      FarmSky.person(a,k,x,y,playing?'up':t<1?(dir===1?'right':'left'):'down',pace,.9);
    }
    for(let j=0;j<band.length;j++){
      const x=playing?81+20*j:112-dir*(49+j*16);
      const y=playing?98+Math.floor(Math.sin(j+n*.3)*2):117+j%2*3;
      e(x,y,7,2,ink+'a6');resident(a,x,y,band[j],n+j*7);
      if(playing){
        const k=notes[band[j]];
        const v=y-30-mod(n+j*6,23),u=x+Math.round(3*Math.sin(n*.32+j));
        e(u,v,2,1,sun);r(u+2,v-6,1,7,sun);r(u+3,v-6,3,2,sun);
        if(Math.floor(n/3)%4===j)star(a,x,y-33,pearl,3);
        text(x,y+5,String(k+1),white);
      }
    }
    if(s.friend!=null)young(a,playing?169:112+dir*30,playing?119:114,s.friend,n);
    if(!playing){
      box(4,3,216,16,ink,dusk,blue);
      for(let j=0;j<9;j++){
        const x=20+23*j,i=j<4?j:j-1,v=j===4?sun:band.includes(i)?jade:peach;
        if(j<8)r(x,11,23,1,blue);
        if(j===4)star(a,x,11,v,3);else text(x,9,''+(notes[i]+1),v);
        if(j===at){r(x-5,5,11,1,white);r(x-5,16,11,1,white);}
      }
      if(at>0)arrow(a,11,135,Math.PI,sun);
      if(at<8)arrow(a,213,135,0,sun);
    }
  }

  return {contacts,proof,school,boardwalk,background,shadows,lookout,watch,lens,plate,star,moon,bell,pennant,spire,skyline,ripples,rock,building,branches,cover,mast,books,daisy,port,cabin,resident,beast,young,craft,shell,bottle,mirror,ribbon,arrow,compass,palette,chart,plot,atlas,portrait,landing,aurora,street,album,echo,points,constellation,drawing,repair};
})();
