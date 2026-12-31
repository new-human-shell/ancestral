/* Scarborough sunroom. The same small castings hang on the tree, in the
   three branch views and in the palm of the player examining each one. */
'use strict';
window.FarmHomeTree=(()=>{
  const ratios={
    sunroom:820/513,fort:805/610,towers:1150/461,imac:840/687,dollhouse:1170/1096,
    tree:788/1050,upper:.75,ornaments:.75,branches:.75,brain:845/836,globe:782/875,heart:786/825
  };
  const floors=['attic','bedroom','wash','kitchen','lounge'];
  floors.forEach((name,i)=>{ratios['doll-'+name]=ratios.dollhouse*.89/[.32,.19,.19,.18,.23][i];});
  for(const name of ('spam waffle elephant flamingo surf mushroom windmill pine ruby flake pineapple crab sack white-heart snow '+
    'snowman darts ball sail-ornament turtle lace santa case bauble cup blue bell dog pink').split(' '))ratios[name]=1;
  const ink='#211b36',cream='#fff1c5',white='#fffce1',gold='#ffca53',amber='#d77c24',bronze='#90512f',
    brick='#963139',red='#e63542',rose='#ff856c',plum='#631f44',pink='#fe89a0',wine='#981b4e',
    navy='#191e40',blue='#314e85',azure='#388dcc',ice='#9ce4ec',teal='#12827e',fir='#104742',
    leaf='#399352',lime='#93ca62',silver='#a6b8c7',tan='#e7b27e',caramel='#bf7348',shadow='#100f3047';
  const lights=['#ff3849','#23f4c7','#46a2ff','#ffdc47','#ff86ba','#acfe66'];
  const {sin,cos,PI}=Math;
  function seed(n){
    return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
  }
  // Rectangular local work surfaces. Transfer vertices, never sample a
  // picture. Even a tiny ornament is inked at the destination resolution.
  function inset(k,x,y,w,h,units=100){
    const a=w/units,b=h/units;
    return {
      level:k.level,
      r:(u,v,s,t,c)=>k.r(x+u*a,y+v*b,s*a,t*b,c),
      frame:(u,v,s,t,c,d=ink,n=1)=>k.frame(x+u*a,y+v*b,s*a,t*b,c,d,n*Math.min(a,b)),
      oval:(u,v,s,t,c)=>k.oval(x+u*a,y+v*b,s*a,t*b,c),
      line:(u,v,s,t,c,n=1)=>k.line(x+u*a,y+v*b,x+s*a,y+t*b,c,n*Math.min(a,b)),
      poly:(pts,c)=>k.poly(pts.map(([u,v])=>[x+u*a,y+v*b]),c),
      text:(str,u,v,s,t,c)=>k.text(str,x+u*a,y+v*b,s*a,t*b,c)
    };
  }
  function path(k,p,c,n=1){
    for(let i=1;i<p.length;i++)k.line(...p[i-1],...p[i],c,n);
  }
  function sparkle(k,x,y,s,c=white){
    k.r(x-s,y-s*.1,2*s,s*.25,c);k.r(x-s*.1,y-s,s*.25,2*s,c);
    k.r(x-s*.24,y-s*.24,s*.5,s*.5,white);
  }
  function light(k,x,y,s,c,a){
    const {oval:o,r}=k;
    o(x,y,s*3.7,s*a*3.7,c+'16');o(x,y,s*2.3,s*a*2.3,c+'34');
    o(x,y,s*1.43,s*a*1.43,c+'5e');o(x,y,s,s*a,c);
    r(x-s*.65,y-s*a*.65,s*.92,s*a*.94,white);
  }
  function bauble(k,x,y,s,c,d,h){
    const {oval:o,frame,r}=k;
    frame(x-.22*s,y-1.23*s,.44*s,.33*s,gold,bronze,s*.04);
    for(const n of [-1,0,1])r(x+s*n*.1,y-s*1.18,.04*s,.18*s,cream);
    o(x,y,s,s,ink);o(x,y,s*.96,s*.96,d);o(x-.09*s,y-.14*s,s*.82,s*.8,c);
    o(x-.34*s,y-.43*s,s*.41,s*.33,h);
    o(x-.45*s,y-.5*s,s*.16,s*.14,white);
    path(k,[[x+.84*s,y],[x+.74*s,y+.38*s],[x+.5*s,y+.61*s]],h,s*.06);
  }
  function ornament(k,name,detail=0){
    const {r,oval:o,line,poly,frame,text}=k;
    const p=(pts,c,n=1)=>path(k,pts,c,n);
    const shape=(pts,c,d=ink,n=1)=>{poly(pts,c);p([...pts,pts[0]],d,n);};
    const dot=(x,y,s,c,d=ink)=>{o(x,y,s,s,d);o(x,y,s*.86,s*.86,c);};
    const rand=seed(31249);
    function glitter(x,y,w,h,count){
      if(!detail)return;
      for(let i=0;i<count*detail;i++)r(x+w*rand(),y+h*rand(),.64,.65,i%4?'#fff9cd6e':white);
    }
    if(name==='brain'){
      o(49,50,47,35,plum);o(50,48,46,34,'#ae3e59');
      // Draw each gyrus as a continuous ridge with a recessed furrow.
      const folds=[
        [[9,48],[13,36],[22,26],[27,29],[24,39],[19,44],[22,50]],
        [[29,26],[38,20],[45,23],[42,33],[45,38]],
        [[50,26],[55,19],[64,20],[68,28],[62,36],[63,43]],
        [[72,28],[82,34],[86,44],[79,48],[72,43],[73,38]],
        [[12,54],[17,63],[25,65],[31,61],[30,55]],
        [[29,44],[35,39],[40,45],[39,54],[44,59],[42,71],[34,74],[26,71]],
        [[52,32],[51,42],[56,49],[53,57],[50,65]],
        [[65,50],[73,56],[70,63],[60,65],[54,72],[45,78],[37,79]],
        [[88,48],[88,55],[82,62],[76,61]]
      ];
      for(const pts of folds){
        const curve=[];
        for(let i=0;i<pts.length-1;i++){
          const a=pts[Math.max(i-1,0)],b=pts[i],c=pts[i+1],d=pts[Math.min(i+2,pts.length-1)];
          const n=detail?8:2;
          for(let j=0;j<n;j++){
            const t=j/n;
            curve.push(b.map((u,m)=>u+(c[m]-u)*t*t*(3-2*t)+
              .5*t*(1-t)*((1-t)*(c[m]-a[m])-t*(d[m]-u))));
          }
        }
        curve.push(pts.at(-1));
        for(const [radius,offset,c] of [[6.6,0,'#8e3350'],[5.9,-.3,'#da6371'],[4.4,-1.5,'#f58e91'],[2,-3,'#ffae97']])
          for(const [x,y] of curve)o(x+offset*.48,y+offset,radius,radius,c);
        if(detail)for(const [x,y] of curve.slice(4,11))o(x-2,y-3,.72,.58,'#ffdfb3');
      }
    }else if(name==='globe'){
      dot(50,52,46,'#356a80');o(47,47,40,39,'#579a9c');
      o(40,39,31,29,'#86bec1');
      const land=(pts,c)=>shape(pts,c,'#59444a',.56);
      // Indian Ocean, with Africa west and the island arc to the east.
      land([[9,35],[14,27],[26,25],[36,34],[41,46],[28,58],[21,71],[17,68],[14,56],[7,45]],tan);
      land([[11,33],[15,24],[20,22],[22,16],[28,19],[34,13],[40,16],[45,11],[63,12],[77,19],[86,28],[83,37],[75,41],[71,53],[66,48],[62,42],[53,46],[40,38],[34,25],[27,27],[23,23],[20,29]],'#cf816f');
      land([[43,18],[60,15],[71,23],[63,31],[54,30],[49,35],[39,32]],'#b4bc83');
      land([[56,29],[64,26],[77,29],[79,37],[69,44],[63,39],[55,37]],'#f5c66c');
      land([[32,32],[43,34],[46,40],[38,46]],'#ce675a');
      land([[48,38],[56,36],[62,43],[57,45],[54,54],[51,49]],'#e48162');
      land([[74,65],[84,59],[88,66],[82,73],[73,70]],tan);
      land([[26,64],[29,61],[28,68],[25,70]],cream);
      p([[64,49],[70,55],[78,57],[82,55]],gold,1);
      for(let n=-2;n<=2;n++){
        const rad=Math.sqrt(46*46-15*15*n*n);
        p([[50-rad,52+15*n],[50,56+15*n],[50+rad,52+15*n]],'#29264a72',.55);
        p([[50+n*4,9],[50+n*15,42],[50+n*13,72],[50+n*4,94]],'#29264a76',.55);
      }
      if(detail){text('INDIAN',38,64,18,3,navy);text('OCEAN',39,69,16,3,navy);}
      o(26,24,8,4,'#fffad269');p([[9,45],[10,38],[14,29]],cream,1.3);
      r(47,4,6,5,bronze);r(49,4,2,4,gold);
    }else if(name==='heart'||name==='white-heart'){
      const contour=name==='heart'?[[12,88],[14,47],[20,26],[29,15],[39,10],[49,13],[57,24],[59,36],[72,31],[84,32],[91,40],[89,50],[78,62],[49,76],[12,88]]:
        [[80,90],[26,66],[10,50],[9,37],[16,28],[29,25],[44,32],[49,39],[53,19],[63,9],[75,9],[85,18],[86,42],[80,90]];
      for(const [shift,c,w] of [[1,'#bd8176',8],[-1,cream,7],[-1.5,white,2]])p(contour.map(([x,y])=>[x+shift,y+shift]),c,w);
      contour.forEach(([x,y],i)=>{glitter(x,y,5,5,5);if(i%3===0)sparkle(k,x+2,y+1,3);});
    }else if(['ruby','bauble','blue'].includes(name)){
      bauble(k,50,55,41,...(name==='blue'?[blue,navy,azure]:name==='ruby'?[wine,plum,red]:[red,wine,rose]));
      sparkle(k,29,34,7);
    }else if(name==='spam'){
      shape([[10,19],[65,24],[89,17],[89,80],[66,90],[10,83]],'#173677');
      poly([[66,24],[89,17],[89,80],[66,90]],navy);
      shape([[10,19],[27,10],[89,16],[65,25]],gold,bronze);
      o(47,17,10,3,bronze);o(45,16,6,2,cream);
      text('SPAM',14,30,47,16,gold);
      frame(14,49,48,29,'#f9b967',cream,1);
      o(39,69,19,5,cream);frame(21,57,34,10,rose,brick);
      o(38,56,17,6,pink);r(26,53,15,1,cream);r(14,83,51,1.6,amber);
      if(detail)for(let i=0;i<10;i++)line(71,35+i*3,84,31+i*3,blue,.6);
    }else if(name==='waffle'){
      o(55,53,35,42,bronze);o(49,51,35,42,cream);o(49,51,32,40,amber);
      for(let j=-4;j<=4;j++)for(let i=-3;i<=3;i++){
        if(i*i/14+j*j/24>.92)continue;
        const x=45+i*8,y=47+j*8+i;
        frame(x,y,8,8,bronze,gold);r(x+2,y+3,5,4,'#c97a2e');r(x+2,y+6,4,1,cream);
      }
      p([[24,27],[30,18],[43,12]],white,2);
    }else if(name==='elephant'){
      const grey='#9a8892',lit='#d4c2ae';
      for(const x of [49,75])shape([[x,53],[x+8,53],[x+12,76],[x+2,78]],'#736578');
      o(62,50,30,19,ink);o(62,49,29,18,grey);o(57,43,22,9,lit);
      p([[88,46],[95,55],[94,67]],bronze,1.5);
      for(const x of [40,68]){
        shape([[x,50],[x+13,51],[x+7,72],[x-7,76],[x-11,71],[x,63]],grey,'#635674');
        line(x-8,70,x-2,73,lit,2);
      }
      o(37,44,17,13,grey);o(34,40,13,10,lit);
      p([[28,42],[17,38],[12,24],[6,24]],grey,7);
      p([[27,40],[16,35],[12,24],[6,24]],lit,3);
      line(10,20,22,19,amber,3);dot(30,40,2,ink);dot(48,45,10,grey,'#655b70');o(47,44,6,7,'#c69792');
      shape([[58,31],[62,21],[68,16],[76,32]],gold,bronze);r(55,31,22,4,red);
    }else if(name==='flamingo'||name==='pink'){
      const flip=name==='pink'?1:-1,dx=flip>0?0:100;
      const bird=pts=>pts.map(([x,y])=>[dx+x*flip,y]);
      p(bird([[45,55],[43,71],[56,89],[50,91]]),rose,2.5);p(bird([[51,55],[58,70],[39,75]]),pink,2.4);
      const neck=bird([[62,50],[71,38],[65,24],[68,16],[77,17]]);
      p(neck,wine,8);p(neck,pink,5);p(neck,'#ffcbaf',1.3);
      shape(bird([[74,17],[88,20],[94,16],[90,25],[81,28]]),cream,plum);
      p(bird([[88,23],[91,19]]),ink,2);
      o(dx+75*flip,18,7,6,pink);dot(dx+76*flip,16,1.4,ink);
      shape(bird([[12,44],[31,37],[56,38],[67,47],[63,59],[47,64],[26,57]]),pink,wine);
      shape(bird([[14,39],[42,39],[53,49],[47,54],[35,54]]),rose,wine);
      for(let i=0;i<3;i++)p(bird([[23+4*i,42],[34+6*i,49]]),'#ffd2b2',1.2);
    }else if(name==='mushroom'){
      shape([[35,47],[62,47],[70,80],[60,89],[37,89],[31,83]],tan,bronze);
      o(46,68,10,19,cream);
      shape([[7,53],[18,32],[30,19],[48,12],[68,17],[82,34],[94,54],[74,59],[28,59]],red,plum,2);
      o(50,55,43,6,cream);line(14,52,87,52,gold,2);
      for(const [x,y,s] of [[29,30,6],[43,42,4],[56,21,5],[75,39,7],[20,44,3]])o(x,y,s,s*.8,white);
    }else if(name==='windmill'){
      shape([[39,57],[58,56],[68,92],[29,92]],'#b08a63');
      for(let x=37;x<=58;x+=6)line(x,60,x,89,cream,1);
      shape([[29,59],[50,34],[70,59]],blue);
      frame(45,78,9,13,navy,tan);
      for(let i=0;i<4;i++){
        const a=PI/2*i+.12,pt=(s,t)=>[49+s*cos(a)-t*sin(a),46+t*cos(a)+s*sin(a)];
        shape([pt(4,0),pt(43,0),pt(43,11),pt(16,11)],blue,ink);
        for(let j=18;j<=42;j+=4)line(...pt(j,0),...pt(j,11),silver,1);
        line(...pt(4,0),...pt(43,0),azure,2);
      }
      dot(50,46,5,gold);
    }else if(name==='pine'){
      frame(45,75,10,19,gold,bronze);
      for(let i=0;i<4;i++){
        const y=81-i*16,s=36-i*7;
        shape([[50-s,y],[50,y-27],[50+s,y]],cream,amber);
        glitter(50-s/2,y-12,s,10,15);line(50-s+5,y-1,50+s-3,y-1,gold,1.5);
      }
      sparkle(k,50,9,8,gold);sparkle(k,29,74,6);sparkle(k,63,48,4);
    }else if(name==='flake'||name==='snow'||name==='lace'){
      const c=name==='snow'?tan:white,d=name==='snow'?bronze:'#c19680';
      for(let i=0;i<6;i++){
        const a=i*PI/3;
        const tip=(s,t)=>[50+(s*sin(a)+t*cos(a))*(name==='lace'?.7:1),50-s*cos(a)+t*sin(a)];
        for(const [col,n] of [[d,5],[c,3]]){
          line(49,49,...tip(45,0),col,n);
          for(const side of [-1,1])for(const j of [15,28,35])line(...tip(j,0),...tip(j+6,side*8),col,n);
        }
      }
      if(name==='lace'){
        for(let i=0;i<5;i++){
          const w=[16,27,30,22,14][i],y=21+i*15;
          p([[50-w,y],[50,y+9],[50+w,y]],cream,4);
          p([[50-w,y],[50,y-8],[50+w,y]],white,3);
        }
      }
      dot(51,51,6,gold,c);sparkle(k,50,50,6);
    }else if(name==='pineapple'){
      for(const [x,y] of [[20,18],[39,7],[55,3],[78,12],[80,27]])shape([[48,43],[x,y],[54,21],[56,42]],gold,amber);
      o(50,60,32,35,bronze);o(46,58,27,31,amber);
      for(let j=-3;j<=3;j++)for(let i=-2;i<=2;i++){
        if(i*i+j*j>10)continue;
        const x=50+i*10+j%2*4,y=59+j*8;
        shape([[x,y-6],[x+5,y],[x,y+6],[x-5,y]],i+j>0?amber:gold,bronze);
        line(x-3,y,x,y-4,cream,1);
      }
    }else if(name==='crab'){
      for(const d of [-1,1]){
        for(let i=0;i<3;i++)p([[50+d*18,55+i*5],[50+d*(38-i*3),59+i*6],[50+d*(43-i*4),68+i*7]],red,4);
        p([[50+d*17,51],[50+d*33,46],[50+d*32,30]],rose,5);
        const x=50+d*32;shape([[x,39],[x-11,29],[x-6,14],[x,25],[x+9,14],[x+12,26]],red,plum);
      }
      o(50,55,25,16,brick);o(49,51,23,14,red);o(45,47,12,4,rose);
      for(const x of [40,60]){dot(x,36,6,white);dot(x,36,2.5,ink);}
      p([[41,56],[48,60],[57,56]],plum,1.6);
    }else if(['santa','sack','surf','snowman'].includes(name)){
      const snow=name==='snowman',surf=name==='surf',sack=name==='sack',coat=snow?cream:red;
      if(surf){o(50,83,47,7,amber);o(50,81,47,5,gold);line(11,80,87,80,cream,1.6);}
      if(sack){o(73,57,22,23,fir);o(70,54,20,21,leaf);o(68,46,13,9,lime);p([[57,40],[69,33],[76,39]],red,3);}
      for(const d of [-1,1]){
        const x=46+d*(surf?19:11);
        line(43+d*7,60,x-4,surf?72:80,red,9);o(x,surf?76:84,8,5,ink);
        p([[45+d*15,45],[46+d*(surf?39:22),surf?39:55]],coat,7);
        dot(50+d*(surf?39:22),surf?43:59,5,tan,bronze);
      }
      o(48,53,22,20,brick);o(46,51,21,19,coat);o(41,48,10,12,snow?white:rose);
      r(27,60,41,6,ink);frame(43,59,10,8,bronze,gold,2);
      o(47,31,17,16,snow?white:tan);
      if(snow){
        o(47,18,25,6,bronze);o(47,15,24,5,gold);frame(33,6,27,10,tan,bronze);r(33,12,27,4,red);
        r(32,24,30,2,ink);o(40,27,6,5,navy);o(54,27,6,5,navy);
        for(const x of [38,52])r(x,24,3,1,ice);
        shape([[44,30],[33,34],[48,34]],amber,bronze);
        for(let i=0;i<3;i++)dot(52,43+i*6,2,ink);
        p([[31,39],[54,40],[65,36]],red,4);r(35,40,5,16,red);
      }else{
        shape([[28,22],[39,9],[55,7],[69,20],[57,17],[63,23]],red,brick);
        o(46,22,18,4,white);o(69,20,5,5,white);
        for(const x of [40,51])dot(x,27,1.5,ink);
        for(const x of [34,42,49,56])o(x,39+(x>38&&x<53?4:0),7,9,cream);
        o(46,33,5,3,rose);o(45,39,3,1,brick);
      }
    }else if(name==='darts'){
      const pt=(a,s)=>[50+41*sin(a)*s,50-44*cos(a)*s];
      o(48,50,46,47,brick);o(51,50,45,47,ink);
      for(let i=0;i<20;i++){
        const a=(2*i-1)*PI/20,b=a+PI/10;
        const wedge=(s,t,c)=>poly([pt(a,s),pt(b,s),pt(b,t),pt(a,t)],c);
        wedge(.1,.88,i%2?tan:ink);
        for(const s of [.46,.82])wedge(s,s+.06,i%2?teal:red);
        line(...pt(a,0),...pt(a,.88),silver,.45);
        if(detail){
          const [x,y]=pt(a+PI/20,.965);
          text(String([20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5][i]),x-3,y-2,6,4,cream);
        }
      }
      dot(50,50,5,teal);dot(50,50,2.5,red);
    }else if(name==='ball'){
      bauble(k,50,54,41,cream,tan,white);
      for(const sign of [-1,1]){
        const seam=Array.from({length:13},(_,i)=>[15+i*5.8,54+sign*(13+(i-6)**2*.24)]);
        p(seam,red,1.4);
        for(const [x,y] of seam.slice(1,12))line(x-2,y-2,x+2,y+2,brick,1.5);
      }
    }else if(name==='sail-ornament'){
      shape([[9,65],[93,77],[80,89],[33,83]],amber,bronze);
      p([[14,68],[90,79]],blue,3);line(52,7,52,74,bronze,3);
      shape([[48,12],[13,57],[48,65]],cream,bronze);
      for(let i=0;i<4;i++)line(45-i*7,23+i*10,48,24+i*11,red,4);
      shape([[57,21],[84,68],[57,64]],white,bronze);
      line(68,47,68,59,navy,1.6);p([[63,54],[68,59],[73,55]],navy,1.7);dot(68,47,2,navy);
      shape([[51,7],[32,10],[51,15]],red,brick);
      for(let i=0;i<4;i++)dot(36+i*9,68+i*1.3,1.7,ink);
    }else if(name==='turtle'){
      for(const [x,y] of [[35,61],[68,62],[66,36]])o(x,y,11,9,lime);
      o(18,52,13,9,lime);dot(14,49,2.5,ink);line(6,55,14,55,bronze);
      o(56,51,37,17,tan);o(56,46,35,17,ink);
      for(let j=-1;j<2;j++)for(let i=-2;i<=2;i++){
        const x=54+i*12+(j?4:0),y=46+j*9;
        if(Math.abs(x-56)>29||(j&&Math.abs(x-56)>23))continue;
        shape([[x-6,y],[x-4,y-5],[x+4,y-5],[x+6,y],[x+3,y+5],[x-3,y+5]],[leaf,amber,teal,lime,red][(i+j+5)%5]);
        r(x-3,y-3,4,1,cream);
      }
    }else if(name==='case'){
      frame(35,19,31,21,ink,bronze,4);frame(42,23,18,15,cream,gold);
      frame(6,31,87,50,brick,ink,3);r(9,34,81,5,caramel);r(9,45,81,2,plum);
      for(const x of [19,72]){
        r(x,32,7,47,bronze);r(x+1,33,1,43,tan);frame(x-1,41,9,10,gold,ink);
      }
      frame(34,47,20,13,teal,cream,2);poly([[35,58],[41,51],[45,55],[49,53],[53,58]],lime);
      frame(51,55,16,12,gold,cream);line(54,63,63,58,red,2);
    }else if(name==='cup'){
      o(50,82,38,8,brick);o(49,79,37,8,cream);o(48,78,30,5,gold);
      o(77,57,14,12,amber);o(77,57,9,8,ink);
      shape([[17,47],[80,47],[74,68],[62,77],[34,77],[24,66]],cream,bronze);
      r(23,58,54,7,red);line(27,70,68,70,amber,3);
      o(48,49,32,8,gold);o(48,48,28,6,bronze);
      o(49,40,11,14,cream);o(48,25,9,10,white);
      shape([[44,24],[34,27],[46,29]],amber,bronze);dot(46,22,1.5,ink);
      dot(50,14,5,gold,amber);
    }else if(name==='bell'){
      dot(50,83,8,amber,bronze);
      shape([[12,79],[24,64],[31,25],[40,15],[61,15],[70,24],[77,63],[90,79]],amber,bronze,2);
      poly([[23,73],[33,56],[37,26],[49,19],[56,29],[55,73]],gold);
      p([[34,63],[39,30],[46,23]],cream,3);o(50,77,39,6,gold);o(50,80,37,4,bronze);
      dot(52,81,6,gold,amber);
    }else if(name==='dog'){
      o(48,58,19,29,amber);o(45,55,15,23,gold);
      for(const x of [34,53]){o(x,72,7,17,gold);o(x,86,9,6,tan);}
      p([[62,67],[73,57],[77,46]],gold,6);
      r(32,42,30,5,red);dot(49,47,4,gold,bronze);
      o(49,30,17,17,gold);o(36,30,9,16,amber);o(68,36,16,10,cream);
      dot(79,32,4,ink);dot(56,24,3,ink);r(55,22,1,1,white);
      line(59,39,70,41,brick,1.2);
    }
  }
  function windows(k,top,bottom){
    const {r,frame,poly}=k;
    r(0,0,240,240,'#c18c61');
    r(0,top-7,240,12,tan);r(0,top-6,240,2,cream);
    for(let x=-6;x<240;x+=62){
      frame(x,top,63,bottom-top,'#cb9970',bronze,2);
      frame(x+5,top+5,53,bottom-top-12,navy,cream,3);
      poly([[x+8,bottom-10],[x+8,top+10],[x+55,top+9]],'#252949');
      r(x+6,(top+bottom)*.5,51,3,tan);r(x+6,(top+bottom)*.5,51,1,cream);
      r(x+2,top+3,1.5,bottom-top-6,cream);
    }
    r(0,bottom-6,240,7,tan);r(0,bottom-6,240,2,cream);
  }
  function rug(k,y){
    const {r,poly,line}=k;
    r(0,y,240,240-y,'#ae806b');
    for(let u=-3;u<=3;u++)line(120+u*41,y,120+u*73,240,'#895e52');
    for(const yy of [y+12,y+33,y+67,y+120])r(0,yy,240,1,'#845651');
    poly([[24,y+4],[203,y+4],[244,230],[-15,230]],bronze);
    poly([[24,y+3],[203,y+3],[243,228],[-15,228]],'#d9ae93');
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      const h=(225-y)/3,x=18-j*8+i*(48+j*5),v=y+5+j*h,w=46+j*5;
      poly((i+j)%2?[[x,v],[x+w,v+h*.73],[x+w,v+h],[x+9,v+h*.4],[x,v+h]]:
        [[x,v+2],[x+w,v+1],[x+w*.2,v+h-4],[x,v+h*.7]],(i+j)%3?'#78869c':'#667696');
    }
    const rand=seed(89);
    for(let i=0;i<k.level*140;i++)r(12+rand()*200,y+8+rand()*(215-y),.75,.6,'#f3c6a643');
  }
  function cushion(k,x,y,w,h){
    const {r,poly,line}=k;
    poly([[x,y+4],[x+w*.8,y],[x+w,y+4],[x+w,y+h-7],[x+w-4,y+h],[x+4,y+h],[x,y+h-5]],ink);
    poly([[x+2,y+5],[x+w*.75,y+2],[x+w-6,y+4],[x+w-9,y+h-6],[x+3,y+h-5]],'#252945');
    r(x+4,y+6,w-15,1,'#465072');r(x+2,y+8,1,h-16,'#343c63');
    line(x+6,y+h-3,x+w-10,y+h-3,'#4a5477',.8);
    line(x+w-10,y+h-3,x+w-5,y+5,'#353957',.8);
  }
  function plant(k,x,y,s){
    const {oval:o,line,poly}=k;
    o(x,y,s*.51,s*.14,shadow);
    poly([[x-.47*s,y-.58*s],[x+.47*s,y-.58*s],[x+.31*s,y],[x-.31*s,y]],brick);
    o(x,y-.58*s,.49*s,.12*s,caramel);o(x,y-.58*s,.41*s,.09*s,ink);
    const rand=seed(61);
    for(let j=-4;j<=4;j++){
      const u=x+j*s*.17,v=y-(1.65+rand()*.6-Math.abs(j)*.22)*s;
      line(x,y-.58*s,u,v,fir,s*.03);
      for(let i=1;i<=4;i++){
        const a=x+(u-x)*i/4,b=y-.58*s+(v-y+.58*s)*i/4,d=(i+j)%2?1:-1;
        poly([[a,b],[a+s*.13*d,b-.23*s],[a+s*.31*d,b-.32*s],[a+s*.28*d,b-.1*s],[a+s*.16*d,b]],j%3?leaf:fir);
        line(a,b,a+.31*s*d,b-.32*s,j%3?lime:teal,.015*s);
      }
    }
  }
  // A bough is a dark bent spine edged with paired, angled rows of needles.
  function bough(k,x,y,u,v,s,rand){
    const {line,poly,level}=k,dx=u-x,dy=v-y;
    const len=Math.hypot(dx,dy)||1,a=dx/len,b=dy/len;
    const n=Math.ceil(len/(level>2?2.2:3.1));
    poly([[x-b*s*.58,y+a*s*.58],[x+b*s*.59,y-a*s*.59],[u+a*s,v+b*s]],'#0c302f');
    line(x,y,u,v,'#2c2c30',s*.24);
    for(let i=0;i<=n;i++){
      const q=i/n,t=s*(1.1-q*.6)*(rand()*.75+.58);
      const bend=sin(q*PI)*s*(b+.2);
      const cx=x+dx*q-b*bend,cy=y+dy*q+a*bend;
      for(const d of [-1,1]){
        const w=d*t*(.51+rand()*.8),endX=cx+t*a-b*w,endY=cy+t*b+a*w;
        const c=d===1?'#154842':'#22614c';
        line(cx,cy,endX,endY,c,level>1?1.2:2);
        if(i%3===1||level>=2)line(cx+t*a*.5-b*w*.54,cy+t*b*.5+a*w*.54,endX,endY,
          i%5===1?'#599556':d===1?'#286147':'#388262',level>2?.53:.88);
      }
    }
  }
  function foliage(k,whole,base){
    const {oval:o,level}=k,rand=seed(base);
    if(whole)for(let i=1;i<12;i++)o(119,45+i*17,15+i*5.9,25,'#0d302f');
    else k.r(0,0,240,240,'#0e2431');
    const rows=whole?13:12;
    for(let j=0;j<rows;j++){
      const v=whole?53+j*15:8+j*20;
      const reach=whole?15+j*6:146;
      for(const d of [-1,1]){
        const x=119+d*reach*(.94+rand()*.16),y=v+(rand()-.48)*(whole?23:74);
        const s=whole?5.2:9;
        bough(k,120,v,x,y,s,rand);
        for(let i=1;i<=3;i++){
          const t=.22*i;
          const u=120+(x-120)*t,h=v+(y-v)*t;
          bough(k,u,h,u+d*reach*(.23+rand()*.16),h+(i%2?1:-1)*(8+s*rand()*2),s,rand);
        }
      }
    }
    for(let j=0;j<11;j++){
      const y=whole?61+j*17:4+j*23;
      const span=whole?19+j*5.9:126;
      let last;
      for(let i=0;i<13;i++){
        const x=119+(i-6)*span/6,v=y+6*sin(i*.64+j*2.7)+rand()*3;
        if(last)k.line(...last,x,v,'#172830',.84);
        last=[x,v];
        if(rand()>.73)continue;
        const c=lights[Math.floor(rand()*lights.length)],s=(.7+rand()*.58)*(whole?1.55:2.16);
        light(k,x,v,s,c,.75);
        if(i%3===0&&j%2===1)sparkle(k,x,v,s*1.75);
      }
    }
    if(level>=2)for(let i=0;i<500;i++){
      const y=whole?55+rand()*190:rand()*240,x=120+(rand()-.5)*(whole?.78*y:240);
      k.r(x,y,.45,.57,i%2?'#ffec855c':'#adde8d62');
    }
  }
  // Cap and cord meet each distinct silhouette rather than the edge of
  // its square. A few animals are suspended well below their raised heads.
  const anchors={brain:14,globe:5,heart:13,'white-heart':37,elephant:33,
    flamingo:39,pink:39,surf:8,crab:39,lace:5,case:19,turtle:29,dog:14,cup:10};
  function hang(k,name,x,y,s,h,detail){
    const y0=y+h*((anchors[name]??9)/100-.5);
    k.line(x+.9,y-h*.84,x,y0,'#966036',Math.min(1.5,s*.03));
    k.line(x,y-h*.84,x-.6,y0,gold,Math.min(.75,s*.02));
    k.oval(x,y0,s*.023,h*.029,amber);
    ornament(inset(k,x-s/2,y-h/2,s,h),name,detail);
  }
  function branches(k,name){
    const whole=name==='tree';
    if(whole){
      windows(k,43,179);rug(k,178);
      cushion(k,-12,144,57,96);plant(k,222,238,38);
      for(let i=0;i<4;i++){
        const x=130+i*30,y=34-i%2*8-i*3;
        k.oval(x,y,9,4.8,bronze);k.oval(x,y-1,8,4,i%2?teal:lime);
        k.poly([[x-6,y],[x-13,y-4],[x-13,y+3]],leaf);k.r(x+3,y-2,1.7,1.7,ink);
      }
      k.line(118,16,119,115,bronze,4);
    }
    foliage(k,whole,whole?23:name.length);
    if(whole){
      const a=[119,16];
      for(const s of [38,30,22])k.oval(...a,s,s*.75,'#ffd7571e');
      const rays=Array.from({length:16},(_,i)=>{
        const s=i%2?7:i%4===0?21:15;
        return [119+sin(i*PI/8)*s,16-cos(i*PI/8)*s*.75];
      });
      k.poly(rays,gold);rays.forEach((p,i)=>{if(i%2===0)k.poly([p,[119,16],rays[(i+1)%16]],i%4?amber:cream);});
      sparkle(k,119,16,10);light(k,119,16,3.8,gold,.75);
    }
    // Use the registered radii, so even repeated objects on neighbouring
    // branches stay centred on their own tap targets at every zoom level.
    const items=[];
    for(const tier of whole?['upper','ornaments','branches']:[name]){
      for(const spot of FarmScarborough.spot(tier).spots){
        if(whole&&items.some(a=>a.name===spot.id))continue;
        const [x,y,w,h]=!whole?[0,0,240,240]:
          tier==='upper'?[52,48,128,118]:tier==='ornaments'?[38,121,166,105]:[26,150,191,95];
        const s=spot.r/.45;
        items.push({name:spot.id,x:x+spot.x*w,y:y+spot.y*h,w:whole?h*s/.75:w*s/.75,h:h*s});
      }
    }
    if(whole){
      // A few high ornaments hang well beyond the trunk. Grow their
      // supporting boughs all the way out to the hooks at either side.
      const rand=seed(705);
      for(const t of items){
        const y=t.y-t.h*.82,d=Math.sign(t.x-119);
        if(Math.abs(t.x-119)<.39*y)continue;
        bough(k,119+d*.28*y,y+3,t.x+d*1.5,y,4.3,rand);
        light(k,t.x-d*2,y,1.4,lights[Math.floor(rand()*6)],.75);
      }
    }
    const glass=whole?[[98,104],[83,171],[164,157],[149,234],[118,56],[144,84]]:
      name==='upper'?[[74,189],[213,47],[139,118],[189,77],[47,126],[158,180],[215,225]]:
      name==='ornaments'?[[28,51],[217,47],[95,127],[126,140],[176,186],[46,25],[218,84]]:
      [[42,82],[78,61],[132,16],[183,132],[136,96],[57,173],[161,42],[194,99]];
    glass.forEach(([x,y],i)=>{
      if(items.some(t=>Math.hypot(t.x-x,t.y-y)<t.w*.45))return;
      const size=whole?15:i%2?23:15;
      hang(k,['bauble','blue','ruby'][i%3],x,y,size,size*.75,0);
    });
    items.sort((a,b)=>a.y-b.y);
    for(const t of items)hang(k,t.name,t.x,t.y,t.w,t.h,whole?0:k.level-1);
  }
  function closeUp(k,name){
    const {r,level}=k,rand=seed(name.charCodeAt(0)*11+name.length);
    const a=ratios[name];
    r(0,0,240,240,'#101c2c');
    for(let i=0;i<8;i++){
      const x=i%2?235:5,y=i*34;
      bough(k,x,y,x+(i%2?-1:1)*(68+rand()*64),y+rand()*92-46,27,rand);
    }
    for(let i=0;i<12;i++)light(k,i%2?225+rand()*15:rand()*22,rand()*240,4+rand()*5,lights[(i*5)%6],a);
    if(name==='brain')hang(k,'lace',104,5,91,95,1);
    if(name==='globe')hang(k,'ruby',214,15,76,65,1);
    hang(k,name,120,121,226,226*a,level);
  }
  // Each storey uses a 240 × 60 floor plan both in the shell and at the
  // workbench. The upper storey has extra head room under the pitched roof.
  function floor(k,name){
    const {r,frame,line,poly,oval:o,level:L}=k;
    const wood='#9c5035',pine='#ecc378',clay='#be663b',rust='#823934';
    function trim(x,y,w,h,c=gold){
      frame(x,y,w,h,c,wood,.88);r(x+1,y+.76,w-2,1.3,cream);r(x+w-1.7,y+2,.8,h-3,amber);
    }
    function chest(x,y,w,h,n=2){
      trim(x,y,w,h,pine);
      for(let i=0;i<n;i++){
        const a=y+1+i*(h-2)/n,b=(h-2)/n;
        frame(x+1.3,a,w-2.6,b,'#cd7846',wood,.58);
        r(x+1.6,a+.5,w-3.2,.64,tan);
        for(const u of [.25,.75])o(x+u*w,a+b*.48,.8,.85,gold);
      }
      trim(x-1,y-1,w+2,3);
    }
    function bed(x,y,w,h,c,legs){
      r(x+2,y+6,w+3,h+2,shadow);
      for(const d of [0,w-3]){trim(x+d,y-2,3,h+9,pine);o(x+d+1.5,y-2,1.7,1.8,cream);}
      trim(x,y+2,w,8,caramel);r(x+3,y+4,w-6,h-5,cream);
      frame(x+w*.2,y+4,w*.6,6,c,ink,.7);r(x+w*.2+1,y+5,w*.6-2,1,white);
      frame(x+2,y+12,w-4,h-11,c,wood,.7);
      r(x+2.5,y+13,w-5,2,white);r(x+2.5,y+16,w-5,1,tan);
      if(L>1)for(let j=20;j<h-4;j+=5)for(let u=6;u<w-4;u+=6)r(x+u,y+j,1,2,'#fff4d659');
      trim(x,y+h-3,w,legs?7:4,pine);
    }
    function vase(x,y){
      for(let j=-2;j<=2;j++){
        line(x,y,x+j*2,y-9+j%2,leaf,.55);
        o(x+j*2,y-9+j%2,1.6,1.6,j%2?pink:red);
        r(x+j*2-.6,y-10+j%2,1,1,gold);
      }
      o(x,y,3,3.4,teal);r(x-2.2,y-3.5,4.5,1,ice);
    }
    function carpet(x,y,w,h,c){
      frame(x,y,w,h,c,rust,1);frame(x+3,y+2,w-6,h-4,c,pine,.55);
      for(let j=0;j<6;j++)for(const u of [x-2,x+w])r(u,y+2+j*(h-3)/6,2,.68,pine);
      for(let u=x+7;u<x+w-4;u+=7){
        const a=y+h/2;
        poly([[u-3,a],[u,a-3],[u+3,a],[u,a+3]],tan);o(u,a,.9,1,brick);
      }
    }
    r(0,0,240,60,'#edb581');
    for(let j=1;j<22;j+=4)for(let x=1+j%3;x<240;x+=6){
      r(x,j,.7,1.4,clay);if(L>=2)r(x-.7,j+.5,2.1,.5,white);
    }
    r(0,21,240,3,cream);r(0,24,240,36,rust);
    for(let j=0;j<6;j++){
      r(0,25+j*6,240,5.4,j%2?wood:'#a4553b');
      for(let i=0;i<4;i++)r(22+66*i+j*17%48,25+j*6,.6,6,rust);
    }
    if(name==='attic'){
      r(0,0,240,60,navy);
      poly([[3,58],[118,1],[237,58]],'#d97a4c');
      for(let j=9;j<48;j+=5)for(let i=0;i<j*3.5;i+=8)r(120-j*1.75+i,j,1.2,1.6,tan);
      poly([[70,27],[171,27],[237,58],[6,58]],'#a44234');
      for(let j=0;j<5;j++)r(68-j*12,29+j*6,105+j*24,.7,rust);
      o(120,12,10,7,wood);o(120,12,8,5.8,blue);o(118,11,5,4,ice);
      r(119,6,1.6,12,pine);r(111,11,17,1.3,pine);
      o(85,45,27,9,amber);o(85,45,25,8,'#861f41');
      chest(102,22,21,8);vase(106,21);bed(72,22,25,24,gold,true);bed(136,22,25,24,leaf,true);
      for(const x of [127,133])trim(x,16,1.8,19);
      for(let j=0;j<5;j++)r(128,18+j*3.5,5,1,cream);
      trim(166,25,2,31,pine);chest(171,35,18,16,3);
      for(const d of [-1,1]){
        line(119,1,119+d*117,56,rust,5);line(119,2,119+d*117,57,red,2);
      }
      return;
    }
    if(name==='bedroom'){
      r(0,0,80,24,'#c56a51');carpet(10,37,53,16,brick);
      for(const x of [34,63])trim(x,16,7,20,wood);
      trim(31,14,42,6,clay);frame(43,3,17,12,ink,bronze);
      r(45,5,13,5,blue);r(46,5,6,1,ice);
      o(15,29,10,7,fir);o(14,27,9,6,lime);o(14,26,6,3,leaf);
      trim(80,0,4,57,pine);
      r(84,24,99,36,'#443240');
      carpet(109,32,63,21,caramel);
      bed(116,5,32,36,'#c68432',true);chest(92,16,13,14);vase(99,15);
      frame(158,6,12,10,blue,bronze);o(161,9,1.6,1.6,gold);
      poly([[160,14],[164,10],[169,14]],lime);
      trim(183,0,3,59,pine);r(186,0,54,60,navy);
      for(let i=0;i<9;i++)trim(186+i*6.3,7,2,20,pine);
      trim(186,5,53,4,pine);trim(186,24,53,3,pine);
      for(let i=0;i<8;i++)r(187+i*6.4,28,.7,30,'#574454');
    }else if(name==='wash'){
      r(0,0,164,59,cream);
      for(let j=0;j<3;j++)for(let i=-1;i<=17;i++)frame(i*10+j%2*5,j*6,10,6,'#b4cdc1',cream,.55);
      for(let j=0;j<=9;j++)for(let i=0;i<27;i++){
        const x=i*6,y=19+j*4.2;
        r(x,y,6,.5,tan);r(x,y,.5,4.2,tan);
        poly([[x-1.5,y],[x,y-1.3],[x+1.5,y],[x,y+1.3]],ink);
      }
      frame(8,12,32,20,tan,wood);o(24,30,14,5,white);
      o(24,14,17,6,cream);o(24,14,14,4,silver);o(27,13,4,2.5,gold);o(29,11,2,2,gold);
      r(30,11,2,1,amber);r(13,6,2,7,blue);r(13,5,4,2,silver);
      frame(76,2,20,27,teal,bronze);r(79,6,13,3,ice);o(86,21,9,4,cream);r(81,24,11,5,white);
      trim(98,0,3,52);trim(151,0,3,56);
      frame(120,4,16,14,white,tan);o(128,25,8,9,cream);o(128,19,9,6,white);o(128,19,6,4,silver);o(128,19,4,2,ice);
      r(154,20,85,40,'#9d9163');
      for(let i=0;i<9;i++)r(155+i*10,20,.7,40,'#796443');
      frame(165,12,26,27,cream,bronze);r(166,17,24,1,silver);
      o(178,28,7,8,silver);o(178,28,5.5,6,blue);o(176,26,2,2,ice);
      for(let i=0;i<4;i++)r(168+i*4,14,2,2,i===1?teal:tan);
      frame(194,16,16,13,tan,bronze);o(201,17,8,4,white);o(205,13,6,4,cream);
    }else if(name==='kitchen'){
      carpet(13,26,82,25,brick);
      chest(15,10,49,18);vase(22,8);
      frame(92,1,28,35,cream,wood);r(93,12,26,1,bronze);
      r(95,15,1.5,9,silver);r(95,6,1.5,4,silver);
      for(let i=0;i<3;i++)r(102+i*5,5+i%2*3,3,3,[red,leaf,blue][i]);
      for(const x of [124,148,172,196])chest(x,6,23,21,3);
      trim(123,5,96,3,cream);
      frame(149,9,21,20,gold,bronze);frame(151,14,17,11,navy,cream);
      for(let j=0;j<4;j++)o(153+j*4,11,1.4,1.2,ink);
      o(188,7,10,2,silver);o(188,7,7,1.6,blue);r(192,0,2,7,silver);r(188,1,5,1,cream);
      for(let x=55;x<87;x+=19)for(const y of [31,47]){r(x,y,3,10,rust);r(x+10,y,3,10,rust);trim(x-1,y,16,6);}
      o(72,40,26,12,wood);o(72,37,26,12,pine);o(72,37,7,4,cream);
      for(let i=0;i<4;i++)o(67+i*3,36+i%2,2,2,i%2?red:leaf);
    }else{
      carpet(94,19,109,32,'#423653');
      for(let j=0;j<8;j++)trim(3,j*7,16,7,clay);
      frame(25,2,33,35,teal,bronze);frame(28,5,27,29,navy,pine);
      r(41,6,1.5,26,cream);r(29,20,24,1,cream);
      frame(151,2,51,22,blue,bronze,2);
      for(const x of [154,177])frame(x,5,21,16,'#667796',navy);
      frame(146,12,8,19,blue,ink);frame(199,12,8,19,blue,ink);
      trim(154,22,45,7,caramel);
      for(const x of [166,194])trim(x,40,3,11,wood);
      trim(161,34,40,9,caramel);vase(188,34);
      frame(67,7,27,18,navy,wood,2);r(70,10,20,12,blue);r(72,11,6,2,ice);chest(65,26,31,16);
    }
    trim(0,56,240,4,pine);
  }
  function house(k){
    const {r,frame,poly,line,oval:o,sprite}=k;
    foliage(k,false,846);
    o(118,227,114,11,'#131631bf');
    frame(10,56,220,175,'#7e392d',bronze,3);
    sprite('doll-attic',9,0,222,70);
    for(const d of [-1,1]){
      poly([[120+111*d,0],[120+111*d,65],[120+7*d,0]],'#122c35');
      line(118,0,118+111*d,63,brick,6);line(118,0,118+111*d,63,red,2);
      for(let i=1;i<=4;i++)light(k,120+d*(32+i*14),i*7,2,lights[(i+2+d)%6],1);
    }
    frame(187,18,17,22,gold,bronze);
    o(195,18,11,8,brick);o(194,16,9,8,red);r(190,9,8,3,rose);
    floors.slice(1).forEach((name,i)=>sprite('doll-'+name,14,68+40*i,212,40));
    for(const x of [9,225]){r(x,64,5,166,amber);r(x,64,2,166,cream);}
    for(let i=0;i<5;i++){r(9,65+40*i,221,4,amber);r(9,65+40*i,221,1,cream);}
  }
  function fort(k){
    const {r,poly,line,frame,oval:o}=k;
    windows(k,-23,90);rug(k,87);
    r(0,0,125,72,'#cb9779');line(0,78,124,29,cream,3);
    frame(62,-2,10,10,cream,bronze);r(66,1,1.5,3,bronze);
    cushion(k,105,28,61,79);
    // A red blanket falls in folds between two uprights, under the roof.
    poly([[90,127],[104,97],[125,91],[134,101],[151,104],[160,120],[139,145],[114,152]],wine);
    poly([[107,133],[120,104],[135,110],[150,108],[140,117],[125,118],[114,139]],red);
    line(115,140,131,124,red,4);line(126,140,136,135,rose,2);
    cushion(k,52,48,72,114);
    cushion(k,32,95,78,89);
    poly([[44,58],[103,23],[151,18],[157,38],[111,74],[43,79]],ink);
    poly([[48,57],[107,25],[148,21],[108,62],[48,72]],'#2c3553');
    line(49,58,110,26,'#526181',1);
    poly([[139,134],[177,99],[224,111],[230,136],[198,175],[141,158]],ink);
    poly([[140,134],[178,101],[222,112],[196,155]],'#2c375b');
    line(142,135,196,155,'#465178',2);
    line(196,156,222,114,blue);line(143,157,196,172,'#453b5f',1.3);
    const rand=seed(14);
    for(let j=0;j<=10;j++){
      bough(k,242,14*j-20,227+rand()*6,14*j-8,5,rand);
      light(k,233+rand()*6,j*14,1.9,lights[j%6],1.3);
    }
    plant(k,22,163,60);plant(k,29,265,58);
    frame(162,171,10,8,amber,bronze);r(163,172,8,3,cream);
    for(let i=0;i<4;i++){
      const x=140+i*7,y=213+i%2*6;
      o(x,y+6,4,3,shadow);frame(x-2,y-2,6,7,i%2?blue:white);r(x-1,y-2,2,2,gold);
    }
    frame(126,217,10,23,red,brick);r(127,219,8,6,rose);r(127,227,8,10,amber);
  }
  function towers(k){
    const {r,frame,line,oval:o,poly,text}=k,rand=seed(53);
    r(0,0,240,240,'#d1ac87');r(0,0,240,81,'#71849d');
    poly([[0,0],[93,0],[33,80],[0,81]],'#96a4ac');
    poly([[97,0],[175,0],[114,80],[36,81]],tan);
    for(let j=0;j<k.level*140;j++)r(rand()*240,rand()*76,.7,1.3,j%3?'#f5d2aa69':'#69435245');
    r(0,78,240,3,bronze);r(0,81,240,2,cream);
    for(let j=0;j<4;j++)line(18+j*58,80,17+j*64,240,'#ba8e6e',1.3);
    r(0,230,240,10,bronze);r(0,230,240,2,caramel);
    const blocks=[red,amber,gold,leaf,teal,navy,'#a54dba',wine,'#696373',white];
    for(const [n,x,cols] of [[10,13,2],[9,39,3],[8,74,2],[7,103,1],[6,122,2],[5,161,1],[4,176,2],[3,199,1],[1,224,1]]){
      const top=202-22*n/cols;
      o(x+cols*5,203,cols*5+4,5,shadow);
      for(let i=0;i<cols;i++)for(let j=0;j<n/cols;j++){
        const a=x+i*10,v=180-j*22,c=blocks[n===7?j:n-1];
        frame(a,v,10,22,c,n===10?red:ink,.6);
        r(a+1,v+2,8,2,'#ffebd849');r(a+8,v+2,1,18,shadow);r(a+1,v+18,8,3,shadow);
        o(a+5,v+11,2.1,4.5,'#2e244481');o(a+5,v+10,1.6,3.7,'#160f2d8b');
        r(a+4,v+14,2,1,'#ffe9b64d');
        if(j===n/cols-1){
          poly([[a,v],[a-1.6,v-7],[a+8,v-7],[a+10,v]],c);
          line(a,v,a+9,v,cream,.5);o(a+4,v-4,2,2,shadow);
        }
      }
      const u=x+5*cols;
      o(u,top-6,5.8,13,'#2b254959');o(u,top-7.5,5,12,'#f4dfc265');
      text(String(n),u-4,top-16,8,16,ink);
    }
  }
  function desk(k){
    const {r,poly,line,frame,oval:o}=k;
    // The switched-off glass reflects individual coloured bulbs from the tree.
    frame(63,20,65,119,blue,navy);
    for(let j=0;j<16;j++)for(let i=0;i<8;i++){
      const x=65+8*i,y=22+7*j;
      path(k,[[x,y],[x+4,y+3],[x+8,y],[x+8,y+5]],ink,.5);
    }
    r(48,105,105,27,shadow);
    poly([[36,110],[97,79],[164,93],[108,146]],ink);
    poly([[36,108],[91,80],[164,92],[108,142]],'#e6ccaa');
    poly([[36,108],[108,142],[164,92],[164,101],[108,150],[36,117]],tan);
    for(const [x,y,h] of [[104,143,87],[156,101,61],[44,119,54]]){
      frame(x,y,6,h,tan,bronze);r(x+1,y+2,1.7,h-4,cream);
      for(const n of [9,15,h-12]){o(x+3,y+n,3.8,2.6,caramel);o(x+3,y+n-1,3.6,1.9,cream);}
    }
    frame(87,76,14,28,silver,navy);frame(79,102,31,4,silver,navy);
    poly([[64,21],[126,17],[128,103],[68,90]],ink);
    poly([[66,23],[124,20],[126,92],[69,82]],'#0f1122');
    poly([[67,23],[98,21],[70,55]],'#1e2039');
    const rand=seed(791);
    for(let j=0;j<7;j++)for(let i=0;i<5;i++){
      const x=97+(i-2)*(5+j*1.25)+rand()*6;
      if(x>123||rand()<.29)continue;
      light(k,x,25+j*9+rand()*6,.78+rand()*.6,lights[(i*3+j*5)%6],1.14);
    }
    poly([[67,81],[127,92],[128,103],[68,90]],silver);
    line(68,81,126,92,white,.75);o(96,91,1.4,2.3,ink);r(97,88,.9,1,ink);
    for(let i=0;i<3;i++){
      const x=44+i*4,y=104-i*4;
      poly([[x,y],[x+11,y-4],[x+29,y+3],[x+17,y+8]],i%2?cream:white);
      line(x+5,y,x+16,y+4,silver,.66);
    }
    poly([[58,119],[70,108],[98,118],[86,130]],silver);
    for(let j=0;j<5;j++)for(let i=0;i<13;i++)r(69+i*2.1-j*2,110+j*2+i*.79,1.8,1.55,cream);
    o(109,118,14,7,blue);o(109,117,5,5,ink);r(109,113,1,3,silver);
    line(91,107,108,112,azure,1.4);line(86,108,103,113,gold,2);
    frame(144,52,16,30,pink,bronze);frame(147,59,9,17,teal,cream);r(150,62,3,11,silver);
    frame(141,86,6,14,cream,navy);r(142,89,4,5,silver);r(142,83,4,4,white);
    // Open slatted chair with old honey-coloured rails.
    for(const [x,y,h] of [[34,140,78],[90,168,68],[118,147,53]])line(x,y,x+4,y+h,bronze,4);
    poly([[36,154],[72,135],[117,148],[88,177],[46,172]],bronze);
    poly([[40,153],[71,136],[114,148],[86,173],[48,169]],cream);
    for(let x=25;x<75;x+=12)line(x,123+(x-25)*.25,x+14,159+(x-25)*.25,caramel,3);
    for(const [y,x] of [[114,20],[151,33]]){
      line(x,y,x+49,y+13,bronze,5);line(x,y,x+49,y+13,caramel,3);line(x+1,y,x+48,y+12,cream,.75);
    }
    for(const x of [20,69]){line(x,115+(x-20)*.25,x+16,165+(x-20)*.25,bronze,5);line(x+1,115+(x-20)*.25,x+17,165+(x-20)*.25,tan,2);}
  }
  function imac(k){
    const {r,frame,poly,oval:o}=k;
    windows(k,-31,152);rug(k,147);plant(k,14,159,40);
    r(181,0,59,161,'#ceae92');frame(184,4,38,46,cream,tan);
    path(k,[[187,23],[193,34],[208,26],[214,35],[208,16],[217,7]],blue,1.4);
    o(193,16,4,6,rose);path(k,[[189,40],[199,32],[217,39]],caramel,1.3);
    frame(190,42,22,44,ink,navy,2);r(197,46,8,1,azure);
    frame(179,85,61,139,'#5d5560',ink,2);
    for(let j=0;j<2;j++){
      frame(159,148+j*49,82,50,'#917e79','#40364a',2);
      r(165,151+j*49,73,1,tan);r(177,155+j*49,43,4,'#342b3e');
    }
    frame(156,119,88,35,'#dbd4c8',navy,2);
    poly([[157,120],[183,93],[240,93],[240,122]],silver);
    frame(172,105,68,16,fir,ink);r(164,140,13,3,ink);r(165,141,3,1,ice);
    poly([[170,110],[197,84],[240,93],[225,124]],cream);
    frame(188,95,36,16,white,tan);
    for(let i=0;i<3;i++)r(192,99+i*2,27-i*4,.7,silver);
    desk(k);
  }
  function sunroom(k){
    const {r,poly,line,frame,oval:o,sprite}=k;
    windows(k,-21,114);rug(k,111);
    frame(42,-4,33,121,tan,bronze,2);frame(46,-2,25,102,navy,cream,2);
    o(70,61,1.3,2,gold);r(43,1,1,106,cream);
    plant(k,141,117,19);
    cushion(k,8,62,49,72);cushion(k,52,108,49,26);
    poly([[20,127],[40,117],[56,136],[30,145]],wine);
    plant(k,4,142,32);
    sprite('tree',78,-23,69,155);
    desk(inset(k,140,-15,115,182,240));
    frame(210,60,31,119,'#6f6062',ink);
    for(let i=0;i<2;i++){frame(212,80+i*49,29,47,'#978476',ink);r(218,85+i*49,19,4,ink);}
    frame(206,50,35,31,silver,navy);
    o(122,146,44,9,shadow);sprite('dollhouse',101,67,48,74);
    poly([[112,122],[131,120],[136,146],[116,148]],bronze);
    poly([[113,122],[130,121],[134,143],[116,144]],caramel);
    r(119,137,7,1.6,cream);frame(115,145,24,7,silver,ink);
    frame(0,113,33,20,caramel,ink,2);r(0,116,30,3,tan);
    line(16,130,51,240,bronze,9);line(16,130,51,240,caramel,3);
    for(let j=0;j<3;j++)frame(-6,111-j*4,30,4,j===1?red:cream,bronze);
    for(const [x,y,n] of [[62,169,2],[92,180,1],[144,146,1],[66,161,3],[129,158,1],[96,199,3],[53,158,2]]){
      for(let i=0;i<n;i++)frame(x+i*3,y+i,3.5,4.8,lights[(x+i)%6],ink,.5);
    }
    r(0,220,240,20,'#cfa47f');r(0,228,240,12,bronze);r(0,229,240,2,tan);
    sprite('towers',107,193,51,33);
    poly([[80,208],[105,212],[99,226],[73,223]],azure);
    line(81,209,103,212,ice);
    poly([[0,160],[14,240],[0,240]],'#5f382e');
    poly([[240,61],[201,230],[202,240],[240,240]],tan);line(238,66,200,230,bronze,3);
    line(239,80,203,229,cream,1.7);
  }
  function draw(id,k){
    if(!Object.hasOwn(ratios,id))return false;
    if(id==='sunroom')sunroom(k);
    else if(id==='fort')fort(k);
    else if(id==='towers')towers(k);
    else if(id==='imac')imac(k);
    else if(id==='dollhouse')house(k);
    else if(id.startsWith('doll-'))floor(inset(k,0,0,240,960,240),id.slice(5));
    else if(['tree','upper','ornaments','branches'].includes(id))branches(k,id);
    else closeUp(k,id);
    return true;
  }
  draw.ratios=ratios;
  return draw;
})();
