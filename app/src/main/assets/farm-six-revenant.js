/* The Bailiff's three cutaways. One clock for scenery, lighting and poses.
   Each set can be entered at any frame, including the reduced-motion still. */
'use strict';
window.FarmSixRevenant=(()=>{
  const {sin,cos,min,max,abs,PI,floor}=Math,tau=2*PI;
  const mix=(a,b,t)=>a+(b-a)*t,frac=x=>x-floor(x);
  function ease(a,b,t){
    const n=min(1,max(0,(t-a)/(b-a)));
    return n*n*(3-2*n);
  }
  const ink='#08091c',cream='#fff5da',mint='#95fff3',gold='#ffce6f',
    red='#ff4568',blue=0x1855ea,brass=0xea9c39,slate=0x29385f,silver=0x9db7d2;
  function draw(c,X,Y,key,t,subject,token=false){
    const {camera,disk,path,glow,gradient,label}=window.FarmSixTableaux;
    const ramp=(a,b)=>ease(a,b,t);
    const title=(subject?.name||'Player').toUpperCase();
    function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h);}
    function fill(f){rect(-X,-Y,2*X,2*Y,f);}
    function backdrop(...colors){fill(gradient(c,-max(Y*.6,300),max(Y*.6,300),...colors));}
    function fade(alpha,render){
      if(alpha<=0)return;
      c.save();c.globalAlpha*=alpha;render();c.restore();
    }
    function flare(at,span,tint=cream,level=.96){
      fade(level*(1-ease(0,span,abs(t-at))),()=>fill(tint));
    }
    function actor(x,feet,k,pose='idle',face='down'){
      if(subject?.draw)subject.draw(c,x,feet,k,pose,face);
      else {
        c.save();c.translate(x,feet);c.scale(k,k);
        // Rehearsals can run with no save or party in memory.
        for(const s of [-1,1]){
          rect(s*3-2,-8,4,8,'#151733');rect(s*7-1,-14,3,6,'#dc8862');
        }
        rect(-6,-17,12,10,'#436f93');rect(-6,-28,12,12,'#ce894d');
        rect(-5,-29,10,3,cream);
        if(face==='up')rect(-6,-27,12,9,'#d8c8b1');
        else {
          rect(-5,-19,10,3,'#ead5b0');rect(-3,-18,6,1,ink);
          for(const s of [-1,1])rect(s*3-1,-24,2,3,ink);
        }
        c.restore();
      }
    }
    // The walk sprite faces the camera. Its heels and all shadows, mics,
    // furniture and props are fixed in the same world coordinates.
    function onStage(cam,point,height,pose,face){
      const [x,y,,s]=cam.proj(point);
      disk(c,x,y,s*height*.34,'#07051b86',s*height*.06);
      actor(x,y,s*height/30,pose,face);
    }
    // Tangent frame for print on a moving solid. Letterforms remain sharp
    // even when the camera travels right up to the glass.
    function print(cam,x,y,z,draw){
      const [u,v]=cam.proj([x,y,z]),a=cam.proj([x+1,y,z]),b=cam.proj([x,y-1,z]);
      c.save();c.transform(a[0]-u,a[1]-v,b[0]-u,b[1]-v,u,v);draw();c.restore();
    }
    function glint(x,y,r,col=cream){
      glow(c,x,y,2.7*r,col,.44);
      path(c,col,[[x-r,y],[x-r*.14,y-r*.14],[x,y-r*1.6],[x+r*.14,y-r*.14],
        [x+r,y],[x+r*.14,y+r*.14],[x,y+r*1.6],[x-r*.14,y+r*.14]]);
    }
    function floorGrid(cam,y,z,shade,trim){
      const end=480;
      for(let i=-16;i<16;i++){
        cam.face(shade,[[i*96,y,z],[i*96+96,y,z],[i*96+96,y,end],[i*96,y,end]]);
        cam.face(trim,[[i*96,y,z],[i*96+2,y,z],[i*96+2,y,end],[i*96,y,end]],1);
      }
      cam.flush();
      for(let i=z;i<end;i+=96)path(c,trim,[cam.proj([-2000,y,i]),cam.proj([2000,y,i])],1.5);
    }

    // Live scene and instant print use the very same frame at the shutter.
    function press(q){
      const cam=camera(c,X,Y,[0,141,0],680-112*q,.13*(1-q),.04,700,0,20);
      backdrop('#150931','#543aaa','#110c2b');
      floorGrid(cam,0,-310,'#291547','#5f438d');
      for(const side of [-1,1]){
        for(let i=0;i<8;i++){
          const x=side*(70+i*100);
          cam.block(x,197,-296,88,400,28,i%2?0x321862:0x1a234f);
          cam.block(x+side*42,197,-280,4,400,4,i%2?'#617dfc':'#cc65ff');
          cam.block(x,15,-240,70,30,58,slate);
        }
        cam.flush();
        const [x,y]=cam.proj([side*235,340,-260]);
        glow(c,x,y,300,side<0?'#51deff':'#ff659b',.85);
        path(c,'#c0cfff18',[[x-20,y],[x+20,y],[side*174,240],[-side*122,228]]);
      }
      const src=cam.proj([-99,0,0]),h=335*src[3];
      disk(c,src[0],src[1],h*.31,'#050214ac',h*.063);
      const slide=1-ease(.03,.58,q);
      window.FarmSixInvocations.giant(c,'bailiff',src[0]-393*slide,src[1]-7,h,q*1.6);
      onStage(cam,[103,0,3],264,'idle',q<.64?'down':'left');
      for(let j=-2;j<=2;j++){
        const x=j*98,y=32+19*cos(j*5),z=150-abs(j)*10;
        cam.tube([x*2.75,-450,z+96],[x,y,z],5,5,slate);
        cam.block(x,y,z,48,30,29,j%2?0xc82b4d:0x2c4495);
        cam.tube([x,y+13,z],[x*.95,y+35,z-10],13,13,0x0b1132,10);
        cam.tube([x*.95,y+35,z-10],[x*.95,y+41,z-11],13,8,0x2b3551,10);
        cam.flush();
        print(cam,x,y,z+15,()=>label(c,j%2?'6':'TV',0,1,21,34));
      }
      if(q<1){
        for(const i of [-1,1])for(const j of [-1,1]){
          const x=i*(268-31*q),y=20+j*(200-32*q);
          path(c,cream,[[x-i*50,y],[x,y],[x,y-j*50]],4);
        }
        disk(c,-203,-115,9,red);label(c,'REC',-157,-114,25,64);
      }
    }
    function polaroid(){
      rect(-130,-138,260,288,'#0e0e2377');rect(-135,-144,260,288,'#f2e9d5');
      rect(-135,-144,260,5,cream);
      c.save();c.beginPath();c.rect(-123,-131,236,224);c.clip();
      c.translate(-5,-28);c.scale(.43,.43);press(1);c.restore();
      c.fillStyle='#28193a';c.textAlign='center';c.textBaseline='middle';
      c.font='italic bold 25px serif';c.fillText(title+' + 1',-5,118,228);
    }
    function television(){
      const shrink=ramp(.47,.61),zoom=ramp(.19,.32),h=12-115*shrink;
      const cam=camera(c,X,Y,[0,0,0],mix(1130,740,zoom)+644*shrink,
        -.25+.32*zoom-.19*shrink,.12-.13*zoom-.02*shrink,690,0,h);
      const {block,tube,flush}=cam;
      block(0,0,-48,608,418,118,0x354272);
      block(0,0,12,596,402,20,0x10162e);
      block(0,0,23,568,378,10,0x385193);
      for(let i=0;i<11;i++)block(-254+51*i,-198,25,36,3,3,i===10?mint:'#7589b0');
      for(const s of [-1,1])tube([s*20,205,-50],[s*183,367,-56],4,2,silver);
      flush();
      print(cam,0,0,30,()=>{
        rect(-280,-186,560,372,gradient(c,-186,186,'#374ec4','#162056','#2e4bad'));
        for(let i=-2;i<9;i++){
          const x=i*84+84*frac(t*1.7)-345;
          path(c,'#8fafff1b',[[x,-186],[x+35,-186],[x+153,102],[x+118,102]]);
        }
        rect(-280,-186,560,10,red);
        rect(32,-130,199,49,'#d30642');
        disk(c,67,-106,10,sin(41*t)>0?cream:'#ff9a9a');
        label(c,'LIVE',146,-103,39,124);
        label(c,'SEEN',133,-34,62,229);label(c,'TOGETHER',132,34,48,246,gold);
        rect(-280,103,560,83,'#ca0735');rect(-280,103,560,4,cream);
        label(c,'1 PHOTO. 6 EXPERTS.',0,146,40,511);
        if(t>=.37){c.save();c.translate(-141,-38);c.rotate(-.085);c.scale(.865,.865);polaroid();c.restore();}
        for(let i=-186;i<186;i+=7)rect(-280,i,560,1,'#10082e3c');
      });
    }
    function losses(){
      const enter=ramp(.47,.59),shock=ramp(.687,.714)-ramp(.714,.764);
      const cam=camera(c,X,Y,[0,112,0],760-70*enter,.13-.2*enter,.1,695,0,490-468*enter);
      const {block,tube,ring,flush}=cam;
      const [x,y]=cam.proj([0,0,0]);
      disk(c,x,y,260,'#07122d',30);
      for(let i=0;i<6;i++){
        const s=i%2?1:-1,leave=ease(.54+i*.008,.67+i*.008,t),k=floor(i/2);
        if(leave>=1)continue;
        const u=s*(80+k*63+400*leave),z=k*17-38,height=123+13*k+6*sin(i+t*54);
        const tint=[0x65bffc,0x5796db,0x6580bf][k];
        for(const d of [-1,1]){
          const stride=leave?9*sin(18*leave):0;
          tube([u+d*(10+stride),1,z],[u+d*9,47,z],8,10,slate);
          tube([u+d*28,49,z],[u+d*17,height-51,z],6,9,tint);
        }
        tube([u,42,z],[u,height-50,z],19,23,tint,8);
        tube([u,height-50,z],[u,height-45,z],23,13,tint,8);
        tube([u,height-45,z],[u,height-37,z],6,18,0xadcbed,8);
        tube([u,height-37,z],[u,height-11,z],18,20,0xadcbed,8);
        tube([u,height-15,z],[u,height-6,z],21,19,slate,8);
        tube([u,height-6,z],[u,height,z],19,10,slate,8);
        for(const d of [-1,1])block(u+d*8,height-24,z+18,4,6,2,ink);
        fade(1-ease(.22,1,leave),flush);
      }
      onStage(cam,[0,-7,0],145-12*shock);
      // A dismissal in pink, an abandoned ring and the last train out.
      const fired=ramp(.60,.69),gone=ramp(.68,.80);
      const bx=-174,by=54+245*(fired-1)+22*sin(fired*PI);
      block(bx,by,8,135,86,32,0x692d3d);
      block(bx,by+19,26,135,40,6,0xa14749);
      for(const s of [-1,1]){
        block(bx+25*s,by+53,6,9,26,9,brass);
        block(bx+38*s,by+1,30,12,19,6,brass);
      }
      block(bx,by+67,6,59,8,9,brass);
      flush();
      print(cam,bx,by,36,()=>{
        c.rotate(-.16);rect(-79,-26,158,52,'#ffaccb');
        c.fillStyle='#a61638';c.textAlign='center';c.textBaseline='middle';
        c.font='900 42px sans-serif';c.fillText('FIRED',0,2,137);
      });
      const door=185,dy=285*(1-ramp(.62,.698));
      block(door,65-dy,-44,117,159,12,0x4e4567);
      block(door,61-dy,-33,102,149,6,'#ffd784');
      const a=(gone-ramp(.812,.875))*1.27;
      block(door-52+51*cos(a),61-dy,-27+51*sin(a),102,149,10,0x803250,-a);
      block(door-52+84*cos(a),66-dy,-16+84*sin(a),10,10,15,brass,-a);
      flush();
      if(gone>0){
        const p=cam.proj([door+6,66,-18]);
        glow(c,p[0],p[1],115,gold,a*.43);
        const u=door+4+163*ramp(.69,.86);
        tube([u,27,10],[u,103,10],30,15,0x381f41);
        tube([u,101,10],[u,134,10],19,17,0xffaa69);
        tube([u,126,10],[u,145,10],22,15,0x261635);
        tube([u-12,132,17],[u-17,99,17],10,12,0x261635);
        tube([u,93,22],[u-24,56,22],9,6,0x511f51);
        block(u-32,36,25,46,37,22,0xa04349);
        block(u-32,55,25,19,6,7,brass);
        for(const s of [-1,1])tube([u+7*s,32,10],[u+s*(9+9*sin(gone*18)),0,11],6,6,slate);
        c.save();c.globalAlpha*=ramp(.68,.704)*(1-ramp(.767,.84));flush();c.restore();
        const rx=door-10+62*(1-gone),ry=35+77*(1-gone)+36*abs(sin(gone*tau))*(1-gone);
        ring([rx,ry,29],31,5,brass,gone*3.4,.6);
        ring([rx,ry,31],29,2,gold,gone*3.4,.6);flush();
        const [u1,v1]=cam.proj([rx-15,ry+22,31]);glint(u1,v1,8+5*cos(69*t));
      }
      print(cam,0,0,56,()=>{
        const note=(p,x,word,tint)=>fade(p,()=>{
          const y=17+20*(1-p);
          rect(x-78,y-19,156,40,'#100a23');label(c,word,x,y+2,27,146,tint);
        });
        note(ramp(.58,.65),0,'0 FRIENDS',mint);
        note(ramp(.64,.71),-174,'NO JOB',red);
        note(ramp(.71,.78),174,'IT’S OVER',gold);
      });
    }
    function gallery(cam){
      const {block,tube,lathe,flush}=cam;
      backdrop('#160d25','#501934','#1c0d27');
      floorGrid(cam,-132,-360,'#1d0c26','#50203b');
      for(const s of [-1,1]){
        for(let i=0;i<11;i++){
          const u=s*(264+i*84);
          block(u,180,-288,80,820,27,i%2?0x45152e:0x521630);
          block(u,180,-272,4,820,4,0x732637);
          block(u,-22,-269,83,13,17,brass);
        }
        lathe(s*315,-132,-175,[[0,61],[24,61,brass],[50,42,0x983539],[62,42,brass],
          [510,36,0x761935],[521,40,brass],[555,57,0x983539],[580,57,brass]],12);
      }
      flush();
      for(const s of [-1,1]){
        const [x,y]=cam.proj([s*333,310,-145]);
        glow(c,x,y,263,'#ff9c51',.8);glow(c,x,y,80,'#ffbb6a',.7);
      }
      // Gilded moulding with stepped bevels and enamel corner bosses.
      block(0,145,-144,416,476,37,0x73232b);
      block(0,145,-118,370,420,10,0x111638);
      flush();
      const ctr=cam.proj([0,158,-96]);
      glow(c,ctr[0],ctr[1],235,'#a0395b',.72);
      for(const s of [-1,1]){
        for(const [offset,w,z,color] of [[0,46,0,0x883529],[15,14,13,brass],[-5,18,9,0xcb7622],
          [-17,7,10,0xffc35a],[4,5,16,0xffde83]]){
          block(s*(193+offset),145,z-70,w,474,26,color);
          block(0,145+s*(218+offset),z-70,424,w,26,color);
        }
        for(const j of [-1,1]){
          const pt=[193*s,145+218*j,-37];
          tube(pt,[pt[0],pt[1],-12],31,18,brass,8);
          tube([pt[0],pt[1],-12],[pt[0],pt[1],-3],15,8,0xbc123b,8);
        }
        for(let i=-5;i<=5;i++){
          tube([s*190,145+i*32,-48],[s*190,145+i*32,-38],6,3,brass,6);
          tube([i*28,145+s*218,-48],[i*28,145+s*218,-38],5,3,brass,6);
        }
      }
      flush();
      // Wine-coloured club chair in the painted interior.
      block(0,116,-64,209,200,38,0x631735);
      block(0,122,-40,186,169,19,0x921337);
      block(0,41,-15,195,64,62,0x6c0d35);
      for(let i=-2;i<=2;i++)for(let j=0;j<4;j++)
        tube([i*35,88+j*33,-31],[i*35,88+j*33,-24],4,3,0xe29240,6);
      for(const s of [-1,1]){
        block(s*112,65,-5,31,122,70,0x751637);
        tube([s*112,131,-35],[s*112,131,31],20,22,0xb52c42,12);
        tube([s*112,131,31],[s*112,131,36],18,11,brass,10);
        block(s*96,-1,4,12,39,14,brass);
      }
      flush();
    }

    // Open pleats travelling around the skirt, with little movement at the
    // waistband. The subtle fleck uses the same surface as the fabric.
    function gown(cam,q){
      const {face,tube,flush}=cam;
      const spin=(1-q)*5.6,y0=62*(1-q),z0=4+185*(1-q),speed=30*t,flare=1-q;
      const pos=(x,y,z)=>[x*cos(spin)+z*sin(spin),y+y0,-x*sin(spin)+z*cos(spin)+z0];
      const cloth=(a,y,r,depth,freedom)=>{
        const p=a+spin*.26*freedom+.032*sin(3*a-speed)*freedom;
        const f=(.11*sin(9*a+speed*.16)+.045*cos(5*a-speed))*freedom;
        return pos(sin(p)*r*(1+f),y+freedom*(3*sin(6*a)+6*flare*cos(2*a-speed)),cos(p)*depth*(1+f));
      };
      const rows=[[26,85+28*flare,56+25*flare,1],[31,84+28*flare,55+25*flare,.98],
        [59,73+15*flare,48+12*flare,.64],[98,57,34,.22],[105,57,34,.19],
        [134,66,37,.08],[155,57,26,.04]];
      const bands=rows.map(row=>Array.from({length:36},(_,i)=>cloth(i*tau/36,...row)));
      for(let i=0;i<36;i++){
        const j=(i+1)%36;
        for(let k=1;k<bands.length;k++){
          const a=bands[k-1],b=bands[k];
          const tint=k===1?0x62afff:k===4?0x072889:k===6?0x2969fb:i%4===0?0x103bcd:blue;
          face(tint,[a[i],a[j],b[j],b[i]]);
        }
      }
      for(const s of [-1,1]){
        tube(pos(s*45,139,0),pos(s*60,147,3),18,23,0x2568f6,10);
        tube(pos(s*60,147,3),pos(s*73,115,4),23,19,blue,10);
        tube(pos(s*73,115,4),pos(s*74,110,5),20,18,0x65aafc,10);
        face(0x70bfff,[pos(s*52,155,14),pos(0,133,42),pos(0,124,43),pos(s*49,146,25)],2);
      }
      tube(pos(0,102,35),pos(0,102,42),8,5,brass,8);
      flush();
      // Buttoned white evening gloves. Curl one hand up to the cheek
      // before the flash. Keep the bent elbow outside the bodice.
      const appear=token?0:ramp(.41,.48);
      if(appear>0){
        for(const s of [-1,1]){
          const bend=s<0?ramp(.55,.70):.05;
          const elbow=pos(s*(81+25*bend),100+26*bend,6+12*bend);
          const angle=.61+1.95*bend;
          const along=r=>pos(s*(81+25*bend+r*(.10-.54*bend)),
            100+26*bend-r*cos(angle),6+12*bend+r*sin(angle));
          const wrist=along(36),palm=along(52);
          const ivory=0xffead1;
          tube(pos(s*64,135,4),elbow,14,13,ivory,8);
          tube(elbow,wrist,14,10,0xf1dac5,8);
          tube(wrist,palm,10,13,ivory,8);
          tube(palm,[palm[0]-5*s,palm[1]+(2*bend-1)*12,palm[2]+5],13,7,ivory,8);
          tube(palm,[palm[0]-15*s,palm[1]+4,palm[2]+7],6,4,ivory,7);
        }
        fade(appear,flush);
      }
      if(q>.8){
        const [x,y,,k]=cam.proj(cloth(.44,69,67,44,.46));
        disk(c,x,y,2.7*k,'#ffffff49',3.6*k);disk(c,x+2*k,y+5*k,1.2*k,'#ffffff32');
        const p=cam.proj(pos(0,102,42));
        glint(p[0],p[1],3+6*(1+cos(31*t)),gold);
      }
    }
    function blew(){
      const q=ramp(.14,.51),inward=ramp(.0,.36),freeze=ramp(.64,.714),hit=freeze-ramp(.714,.80);
      const cam=camera(c,X,Y,[0,128,0],940-235*inward-41*hit,.39*(1-inward)-.062*sin(7*t),
        .075-.055*inward,720,0,22);
      gallery(cam);
      const [u,v,,k]=cam.proj([0,0,0]);
      // The actor steps into the portrait as the dress descends from its
      // hanger. The shoes remain visible once it settles.
      const enter=ramp(.26,.45);
      fade(enter,()=>{
        const shiver=freeze*2*cos(87*t);
        c.save();c.beginPath();c.rect(u-122*k,v-360*k,244*k,349*k);c.clip();
        actor(u+shiver,v,k*10);c.restore();
        for(const s of [-1,1]){
          const x=u+s*37*k;
          path(c,'#8b102f',[[x-26*k,v-17*k],[x+19*k,v-17*k],[x+23*k,v+5*k],[x-26*k,v+5*k]]);
          disk(c,x,v-4*k,23*k,'#df2046',9*k);
          disk(c,x-6*k,v-8*k,8*k,'#ff8268',2*k);
        }
      });
      for(let i=0;i<50;i++){
        const f=frac(i*.618+t*1.3),a=i*2.399+t*16,r=(108+55*(1-q))*(1+.14*cos(i));
        const [x,y]=cam.proj([r*cos(a),f*333-15,50+r*sin(a)]);
        fade(sin(f*PI)*(1-ramp(.42,.61)),()=>glint(x,y,2+abs(6*cos(i+t*18)),i%3?mint:gold));
      }
      gown(cam,q);
      const beam=gradient(c,-362,168,'#ffd79065','#ffe3ac09');
      for(const s of [-1,1])path(c,beam,[[s*246,-Y],[s*178,-Y],[-s*172,175],[s*117,175]]);
      // Polished museum label and a very poor attempt at a poker face.
      cam.block(0,-54,-20,252,43,15,brass);
      cam.block(0,-54,-9,241,33,8,0x37162e);cam.flush();
      print(cam,0,-54,-3,()=>label(c,freeze?'NO PHOTOS':'LOT  06',0,0,23,228,gold));
      fade(ramp(.49,.61),()=>{
        for(const i of [-1,1]){
          disk(c,u+44*i*k,v-191*k,17*k,'#ff466969',8*k);
          for(let j=-1;j<=1;j++)
            path(c,'#ff4a68',[[u+(44*i+9*j)*k,v-196*k],[u+(44*i+9*j-4)*k,v-187*k]],2);
        }
        const x=u+78*k,y=v+(-262+52*ramp(.5,.73))*k;
        path(c,mint,[[x,y-24],[x+10,y-2],[x-10,y-2]]);disk(c,x,y-2,10,mint);
        disk(c,x-3,y-6,3,cream,6);
      });
      fade(freeze,()=>{
        for(let i=0;i<12;i++){
          const a=i*tau/12;
          if(i!==3)glint(cos(a)*246,sin(a)*221,5+8*abs(sin(34*t+i)),gold);
        }
      });
      flare(.714,.045);
    }

    function palm(cam,x,z,h,lean){
      const {tube,face}=cam;
      const stem=q=>[x+lean*q*q,25+h*q,z+23*sin(2*q)];
      for(let j=0;j<8;j++)tube(stem(j/8),stem((j+1)/8),12-j*.65,10-j*.65,j%2?0x593353:0x6c4155);
      const [u,v,w]=stem(1);
      for(let i=0;i<9;i++){
        const a=i*tau/9,s=sin(a),k=cos(a),r=87+24*cos(11*i+t*13);
        const p=(q,d=0)=>[u+q*r*s+d*k,v+sin(q*4)*37+q*(17*cos(i)+8*sin(t*41+i)),w+q*r*k-d*s];
        for(let j=0;j<4;j++){
          const b=j/4,e=b+.25;
          for(const side of [-1,1])
            face(side>0?0x116878:0x1f9a87,[p(b),p(b,19*side*sin(PI*b)),p(e,13*side*sin(PI*e)),p(e)]);
        }
      }
    }
    function island(){
      const turn=ramp(0,.19),rush=ramp(.18,.29),open=ramp(.13,.22),pull=ramp(.055,.282);
      const cam=camera(c,X,Y,[0,135-37*rush,0],1280-428*turn-531*rush,
        .51*(1-turn),.194-.151*turn,710,0,20);
      const {block,lathe,tube,flush}=cam;
      backdrop('#0e0b35','#26338a','#e35681','#4f1462');
      const horizon=-78+76*turn;
      disk(c,-226-109*turn,horizon-96,59,'#ffdc92');
      glow(c,-226-109*turn,horizon-96,224,'#ff9b76',.65);
      for(let i=0;i<90;i++){
        const x=X*(frac(i*.618+turn*.08)*2-1),y=(horizon+Y)*frac(i*.419)-Y;
        if((x+226+109*turn)**2+(y-horizon+96)**2>3600)disk(c,x,y,.4+abs(cos(i+t*17)),cream);
      }
      rect(-X,horizon,2*X,Y-horizon,gradient(c,horizon,horizon+350,'#744789','#224188','#123273','#0e1839'));
      for(let i=1;i<=138;i++){
        const y=frac(i*.331+t*1.05),x=X*(frac(i*.618+.15*t)*2-1);
        disk(c,x,horizon+y*y*(Y-horizon),4+35*y,abs(x+244+turn*90)<79?'#ffbb7197':'#73a7e694',.3+y*2);
      }
      // Sandbank and landing steps, seen from the water.
      lathe(0,-43,0,[[0,542],[36,491,0x935557],[56,457,0xd98965],[75,396,0x308879]],22,.77);
      flush();
      palm(cam,-309,0,201,-43);palm(cam,291,34,179,36);palm(cam,360,-92,222,-17);
      block(0,44,0,461,27,309,0xc79167);
      for(let j=0;j<8;j++)block(0,57-j*7,167+j*16,222+j*3,10,20,0xf4cc96);
      for(let i=0;i<8;i++)block(0,66+i*21,0,423,21,264,i%2?0xf6e3c6:0x278be5);
      block(0,222,0,464,22,300,0x092c6e);
      block(0,238,0,473,10,312,brass);
      lathe(0,241,0,[[0,92],[10,95,brass],[34,91,0xffbf37],[57,82,0xf6a32c],
        [83,58,0xffc54b],[97,37,brass],[107,11,0xffcb4b],[143,3,brass]],20);
      for(const s of [-1,1]){
        for(const j of [-1,1]){
          lathe(s*208,49,j*124,[[0,21],[17,22,brass],[26,16,0x2867ae],[149,16,0xe9ddc0],[162,21,brass]]);
        }
      }
      flush();
      const [hx,hy]=cam.proj([-61,321,45]);glint(hx,hy,14+7*cos(t*46),gold);
      block(0,132,137,177,151,16,brass);
      block(0,131,147,163,148,6,0x180f40);flush();
      for(const s of [-1,1]){
        const a=s*open*1.37,u=s*81-40*s*cos(a),w=152+40*s*sin(a);
        block(u,131,w,81,147,7,0xaa5c29,a);
        for(const y of [91,163])block(u+5*sin(a),y,w+5*cos(a),66,50,6,brass,a);
        block(u+11*sin(a)-s*29*cos(a),128,w+11*cos(a)+s*29*sin(a),11,11,12,0xffc750,a);
      }
      flush();
      if(open>0){
        const [x,y,,k]=cam.proj([0,135,152]);glow(c,x,y,110*k,'#4afae3',open*.86);
      }
      // The portal carries the target through the doors.
      const px=-244*(1-pull),py=85+28*sin(PI*pull),pz=357-209*pull;
      const [x,y,,k]=cam.proj([px,py,pz]);
      glow(c,x,y-45*k,k*128,'#a4fffe',.59);
      actor(x,y,3.7*k,'idle','up');
      for(let i=0;i<28;i++){
        const a=t*43+i*1.39,r=47+19*cos(i+15*t);
        const p=cam.proj([px+r*cos(a),py+143*frac(i*.618+4*t),pz+r*sin(a)]);
        glint(p[0],p[1],max(2,4*p[3]),mint);
      }
    }

    // Faceted comedy and tragedy masks. Eye sockets, cheeks and the bridge
    // of the nose are separate planes so their shadows shift on the dolly.
    function mask(cam,x,y,z,style,turn){
      const p=(u,v,d)=>[x+u*cos(turn)+d*sin(turn),y+v,z+d*cos(turn)-u*sin(turn)];
      const pale=style%2?0xffdda5:0xb6d2fb,shadow=style%2?0xb77a69:0x7a88bd;
      const frown=style%2?1:-1;
      const {face,tube}=cam;
      for(const s of [-1,1]){
        const v=(u,h,d)=>p(u*s,h,d),crown=v(0,52,0),chin=v(0,-58,8),
          temple=v(42,33,4),side=v(36,-14,8),jaw=v(24,-40,10),nose=v(0,-11,40),
          brow=v(0,22,24),cheek=v(22,-10,24),mouth=v(0,-32,21);
        face(pale,[crown,v(31,47,0),temple,brow]);face(pale,[temple,side,cheek,brow]);
        face(shadow,[side,jaw,chin,mouth,cheek]);face(pale,[brow,cheek,mouth,v(0,-7,23)]);
        face(pale,[mouth,chin,jaw]);face(shadow,[brow,nose,v(9,-7,22)]);
        face(pale,[nose,v(9,-7,22),v(0,-15,22)]);
        face(ink,[v(6,11,28),v(16,18,28),v(33,15,19),v(20,4,28),v(11,4,28)],9);
        face(ink,[v(0,-25,24),v(12,-27+6*frown,22),v(23,-30+11*frown,20),
          v(11,-34+7*frown,23),v(0,-36,25)],9);
        tube(v(6,20+3*frown,26),v(31,25-4*frown,16),3,1,slate,5);
        if(style>1)face(brass,[v(11,44,2),v(39,64,5),v(33,34,10)]);
      }
    }
    function surgery(cam){
      backdrop('#0b102c','#352457','#0e1839');
      const {block,flush}=cam;
      for(let i=-7;i<=7;i++){
        block(i*158,192,-280,151,614,27,i%2?0x162046:0x1b2955);
        block(i*158+76,192,-260,3,614,6,'#397f96');
        block(i*158,104,-260,156,10,6,'#49aaba');
      }
      flush();floorGrid(cam,-3,-260,'#12152f','#23597a');
      for(const s of [-1,1])for(let i=0;i<3;i++){
        const x=s*(155+i*143),y=i%2?296:245,z=-210;
        const [u,v]=cam.proj([x,y,z]);
        glow(c,u,v,118,i%2?'#ef6da1':'#5accef',.68);
        block(x,y,-237,113,157,15,0x0d1437);
        block(x,y-74,-215,108,4,25,brass);flush();
        mask(cam,x,y,z,i+(s>0?1:0),-s*.33+.09*sin(19*t+i));flush();
        const [a,b]=cam.proj([x,y-73,z+17]);glow(c,a,b,57,i%2?'#fc488a':'#297dff',.63);
      }
    }
    function chair(cam,recline){
      const {lathe,block,tube,face,flush}=cam;
      const foot=cam.proj([0,0,11]);
      disk(c,foot[0],foot[1],141*foot[3],'#020916bc',31*foot[3]);
      lathe(0,0,0,[[0,114],[10,112,slate],[14,112,silver],[23,81,slate],
        [26,49,silver],[76,42,0x30395f],[101,37,silver],[111,71,slate]],16,.86);
      block(0,116,31,164,24,105,0x193a5a);block(0,133,25,165,19,109,0x239998);
      // Upholstered sections pivot about the seat. Each has a piped
      // edge, two side gussets and a steel plate behind the cushion.
      function pad(y,z,Y,Z,w,d,tint){
        const angle=Math.atan2(z-Z,Y-y),p=(x,a,r)=>[x,mix(y,Y,a)+r*sin(angle),mix(z,Z,a)+r*cos(angle)];
        face(tint,[p(-w,0,d),p(w,0,d),p(w,1,d),p(-w,1,d)]);
        for(const s of [-1,1]){
          face(0x176279,[p(w*s,0,d),p(w*s,0,-d),p(w*s,1,-d),p(w*s,1,d)]);
          tube(p(s*w,0,d),p(s*w,1,d),3,3,0x9ce9cf,6);
          tube(p(s*(w-5),0,-d),p(s*(w-5),1,-d),9,9,silver);
        }
        for(const i of [0,1])face(0x339895,[p(-w,i,d),p(w,i,d),p(w,i,-d),p(-w,i,-d)]);
      }
      const a=.26+.44*recline,back=r=>[132+r*cos(a),-12-r*sin(a)];
      pad(127,-14,...back(130),81,17,0x227e8c);
      pad(...back(132),...back(203),61,20,0x31989c);
      pad(54+19*recline,127+18*recline,119,81,68,15,0x127282);
      for(const s of [-1,1]){
        tube([s*97,87,35],[s*97,176,35],8,8,silver);
        tube([s*97,172,-10],[s*97,172,79],14,14,slate,10);
        tube([s*97,172,79],[s*97,172,83],12,9,silver,10);
      }
      flush();
      const heel=cam.proj([0,72+19*recline,144+18*recline]),head=cam.proj([0,...back(185)]);
      // Preserve the party member's costume. Pin the sprite's shoulders and
      // heels to the reclining cushions rather than the screen.
      const dx=head[0]-heel[0],dy=heel[1]-head[1],s=(.54*heel[3]+.46*head[3])*8;
      c.save();c.translate(heel[0],heel[1]);c.rotate(Math.atan2(dx,dy));
      c.scale(s,Math.hypot(dx,dy)/29);
      actor(0,0,1);c.restore();
      return [mix(heel[0],head[0],.65),mix(heel[1],head[1],.65)];
    }
    function lamp(cam){
      const on=ramp(.384,.459),swing=ramp(.29,.44);
      const {tube,block,flush}=cam;
      const upper=[-222,342,-37],knuckle=[-183+71*swing,444,28],l=[-170+181*swing,390,75];
      tube([-222,0,-37],upper,12,10,silver,9);
      for(const side of [-1,1]){
        const mid=[knuckle[0]+side*4,knuckle[1]+side*7,knuckle[2]];
        tube(upper,mid,5,5,silver);
        tube(mid,l,5,5,silver);
      }
      for(const joint of [upper,knuckle,l])tube(joint,[joint[0],joint[1],joint[2]+12],16,16,slate,10);
      for(const side of [-1,1])block(l[0]+side*74,l[1]-24,l[2]+27,9,42,9,silver);
      tube(l,[l[0],369,112],28,67,0x374f7a,14,0,.54);
      tube([l[0],369,112],[l[0],365,121],67,62,silver,14,0,.54);
      tube([l[0],365,121],[l[0],363,125],58,58,0x223356,14,0,.54);
      flush();
      const [x,y,,k]=cam.proj([l[0],363,126]);
      print(cam,l[0],363,126,()=>{
        for(let i=-2;i<=2;i++){
          const yy=abs(i)*2;
          disk(c,21*i,yy,9,slate,11);disk(c,21*i,yy,7,on>.35?cream:'#526a88',9);
        }
      });
      fade(on,()=>{
        glow(c,x,y,k*124,mint,.75);disk(c,x,y,k*177,'#e0ffff57',2);
        path(c,gradient(c,y,117,'#7bffeb35','#c3ffff00'),[[x-48*k,y],[x+48*k,y],[166,119],[-164,119]]);
      });
    }
    function vapor(cam,spot){
      const {lathe,tube,flush,block}=cam;
      const pour=ramp(.43,.56),mist=ramp(.522,.68),hit=ramp(.685,.714)-ramp(.714,.793);
      lathe(192,0,30,[[0,39],[17,42,slate],[26,34,silver],[182,34,0x27989e],
        [196,30,silver],[205,15,0xadeded],[223,14,slate]],12);
      tube([192,216,28],[192,216,61],25,25,slate,12);
      tube([192,216,62],[192,216,66],19,19,0xe5f3fb,12);
      block(192,158,63,61,31,9,0x122849);flush();
      print(cam,192,158,68,()=>label(c,'N₂O',0,0,22,57,mint));
      print(cam,192,216,68,()=>{
        const f=-2.58+2.07*mist+.12*sin(51*t);
        path(c,red,[[0,0],[15*cos(f),15*sin(f)]],4);disk(c,0,0,3,ink);
      });
      // Anchor the cup to the projected sprite. The hose curves through
      // depth between the cylinder and the moving seat.
      const q=cam.proj([0,211,10]),p=cam.unproject(spot[0],spot[1],q[2]);
      const cup=[mix(140,p[0],pour),mix(255,p[1],pour),mix(84,p[2],pour)];
      const anchor=[179,229,44];
      let a=anchor;
      for(let i=1;i<=19;i++){
        const r=i/19;
        const b=[mix(anchor[0],cup[0],r)-26*sin(r*PI),mix(anchor[1],cup[1],r)+41*sin(r*tau),
          mix(anchor[2],cup[2],r)+27*sin(r*PI)];
        tube(a,b,8,8,i%2?0x576a8c:0x2a4566,7);a=b;
      }
      flush();
      const [x,y,z]=cup;
      if(mist>0)for(let i=0;i<42;i++){
        const s=i%2?1:-1,u=frac(.618*i+3*t),f=sin(u*PI)*mist;
        const [u1,v1,,k]=cam.proj([x+s*(26+141*u+11*sin(i+t*32)),
          y+u*(108+63*cos(i))+8*sin(i+t*34),z+u*73]);
        glow(c,u1,v1,(8+68*u)*k,'#43ffbe',f*.51);
        fade(f,()=>disk(c,u1,v1,(5+18*u)*k,'#b3fff32a'));
      }
      tube([x,y,z],[x,y,z+11],35,34,silver,10,0,.65);
      tube([x,y,z+11],[x,y,z+24],31,21,0x1b9a9c,10,0,.64);
      tube([x,y,z+24],[x,y,z+32],13,11,slate,10);
      tube([x,y,z+32],[x,y,z+34],8,8,mint,10);flush();
      for(let i=0;i<6;i++){
        const u=frac(i*.167+2.2*t),s=i%2?1:-1,rate=sin(PI*u)*mist;
        fade(rate,()=>{
          const [a,b]=cam.proj([x+s*(94+90*u),y-23+109*u,z+28]);
          c.save();c.translate(a,b);c.rotate(s*(.22+.13*sin(48*t+i)));
          label(c,'HA',0,0,21+u*25,72,mint);c.restore();
        });
      }
      if(t>.69){
        const show=ramp(.69,.75),center=cam.proj(p);
        for(let i=0;i<3;i++){
          const a=i*tau/3+t*23,b=[p[0]+135*cos(a),p[1]+75+23*sin(a),p[2]+60*sin(a)];
          const pt=cam.proj(b);
          fade(show,()=>{
            const [u,v,w]=b;
            molar(cam,u,v,w,false);
            flush();glint(pt[0]-6,pt[1]-14,6+3*cos(i+31*t),gold);
          });
        }
        glow(c,center[0],center[1],358,'#68ffd6',hit*.43);
      }
    }
    function molar(cam,x,y,z,detail){
      const {tube,lathe}=cam,n=detail?10:6;
      lathe(x,y,z,[[-5,11],[-1,15,0xd5ddfe],[10,17,0xffedc9],[14,13,0xffefc7]],n,.86);
      for(const side of [-1,1]){
        for(const h of detail?[-1,1]:[1]){
          const point=(u,v,w)=>[x+side*u,y+v,z+h*w];
          tube(point(6,-1,4),point(8,-12,6),7,4,0xe7dcd1,n);
          tube(point(8,-12,6),point(10,-21,5),4,1,0xffe7c8,n);
          tube(point(7,10,5),point(7,17,5),9,6,0xfff1da,n);
        }
      }
    }
    function emblem(){
      if(key==='blew'){
        const cam=camera(c,X,Y,[0,153,189],421,2.36*(1-t)-.69,.1,690);
        gown(cam,0);
      }else{
        // The same little molar that orbits the chair after the impact.
        const cam=camera(c,X,Y,[0,0,0],154,3.8*t,.35+.15*sin(t*tau),752);
        molar(cam,0,0,0,true);cam.flush();
        const p=cam.proj([-10,12,10]);glint(p[0],p[1],8+10*abs(sin(t*tau)),mint);
      }
    }
    function dentistry(){
      if(t<.29)island();
      else {
        const enter=ramp(.29,.48),recline=ramp(.405,.58),swirl=ramp(.57,.87);
        const cam=camera(c,X,Y,[0,178,0],1012-243*enter-58*swirl,
          -.34*(1-enter)+.10*sin(t*13)*swirl,.17+.18*recline,719,0,32);
        surgery(cam);const patient=chair(cam,recline);lamp(cam);vapor(cam,patient);
      }
      flare(.29,.028,mint);flare(.714,.027,mint,.48);
    }

    function association(){
      if(t<.20)press(t/.20);
      else {
        backdrop('#0c0825','#392061','#0c0924');
        glow(c,0,-20,420,'#3671ff',.58);
        for(let i=-12;i<=12;i++){
          const x=122*i+122*frac(t*2);
          rect(x,-Y,95,2*Y,'#13112b7a');
          for(let j=0;j<10;j++)rect(x+6,j*72-353,83,55,'#2d4e9e42');
        }
        if(t>.294)fade(ramp(.294,.364),television);
        if(t<.37){
          const q=ramp(.20,.37);
          const cam=camera(c,X,Y,[0,0,0],mix(332,868,q),-.18*sin(q*PI),.18*sin(q*PI),
            700,-136*q,-34*q);
          print(cam,0,0,0,()=>{
            c.rotate(.25*sin(q*PI)-.085*q);
            polaroid();
          });
        }
        if(t>.47)losses();
      }
      flare(.20,.041);flare(.714,.032,'#ff7595',.45);
    }

    c.save();
    try{
      if(token)return emblem();
      switch(key){
        case 'association':association();break;
        case 'blew':blew();break;
        case 'dentistry':dentistry();break;
      }
    }finally{c.restore();}
  }
  function dress(c,x,feet,k,pose,face='down'){
    if(pose==='down'||k<=0)return;
    const {path}=window.FarmSixTableaux;
    c.save();c.translate(x+(pose==='hit'?-3:pose==='attack'?3:0)*k*(face==='left'?-1:1),
      feet+(pose==='guard'?2:0)*k);c.scale(k,k);
    const r=face==='left'||face==='right'?4:6.5;
    path(c,'#0e2259',[[-r,-16],[r,-16],[r+1,-11],[r-1,-10],[r+2,-3],[0,-2],
      [-r-2,-3],[-r+1,-10],[-r-1,-11]]);
    path(c,'#226aff',[[-r+.4,-16],[0,-14],[r-.4,-16],[r,-12],[r-2,-11],[r+.6,-4],
      [0,-3],[-r-.6,-4],[-r+2,-11],[-r,-12]]);
    path(c,'#92ceff',[[-r+1,-15],[0,-13],[r-1,-15],[0,-12]]);
    path(c,'#1640b4',[[-1,-10],[r-2,-10],[r+.6,-4],[2,-3.5],[1,-8],[0,-3.5]]);
    c.restore();
  }
  function token(c,X,Y,key,t){draw(c,X,Y,key,t,null,true);}
  return {draw,dress,token};
})();
