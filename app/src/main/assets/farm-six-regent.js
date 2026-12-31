/* The last office. The model uses the coordinates of the painted costume
   (x measured from the centre, y down from the crown, z towards the party).
   Each joint owns one static indexed mesh. The vertex shader transforms them
   from the common bind pose. No external engine, model loader or network. */
'use strict';
window.FarmSixRegent=(()=>{
  const {sin,cos,PI,max,min,hypot,abs,exp,pow}=Math,TAU=2*PI;
  const clamp=x=>min(1,max(0,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const mul=(v,k)=>v.map(x=>x*k),mix=(a,b,k)=>add(a,mul(sub(b,a),k));
  const unit=v=>mul(v,1/(hypot(...v)||1));
  const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i];
  const identity=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
  function transform(m,[x,y,z],w=1){
    return [0,1,2].map(i=>m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12]*w);
  }
  function rotate(m,o,x=0,y=0,z=0,offset=[0,0,0]){
    const a=cos(x),b=sin(x),c=cos(y),d=sin(y),e=cos(z),f=sin(z);
    const r=[...transform(m,[c*e,c*f,-d],0),0,
      ...transform(m,[b*d*e-a*f,b*d*f+a*e,b*c],0),0,
      ...transform(m,[a*d*e+b*f,a*d*f-b*e,a*c],0),0,0,0,0,1];
    r.splice(12,3,...sub(transform(m,add(o,offset)),transform(r,o,0)));
    return r;
  }

  // RGB, metallic highlight, strength of the painted albedo.
  const material=(n,m=0,u=0)=>[(n>>16)/255,((n>>8)&255)/255,(n&255)/255,m,u];
  const skin=material(0xc47660,.08),hair=material(0xc6bdcf,.23),
    brass=material(0xe8a148,.83),gold=material(0xffd681,.95),copper=material(0x9e522f,.58),
    ink=material(0x251c46,.18),suit=material(0x332649,.13),satin=material(0x4e3965,.22),
    azure=material(0x184cb9,.55),linen=material(0xf6e5ed,.16),
    jet=material(0x130d29,.14),opal=material(0xffefd8,.4),amethyst=material(0x9064b5,.35);
  const painted=(a,k=1)=>[...a.slice(0,4),k];
  function geometry(){
    const joints=[],vertices=[],indices=[];
    let bone;
    function part(id){
      bone={id,start:indices.length,count:0};joints.push(bone);
    }
    // Parametric patches share normals across the interior. Hard edges,
    // such as bevels and the quills on feathers, get separate patches.
    function patch(nx,ny,fn){
      const base=vertices.length/13,grid=[];
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)grid.push(fn(i/nx,j/ny,i,j));
      const stride=nx+1;
      for(let j=0,k=0;j<=ny;j++)for(let i=0;i<=nx;i++,k++){
        const [p,m,uv=p]=grid[k];
        const dx=sub(grid[k+(i<nx?1:0)][0],grid[k-(i?1:0)][0]);
        const dy=sub(grid[k+(j<ny?stride:0)][0],grid[k-(j?stride:0)][0]);
        const n=unit(cross(dx,dy));
        vertices.push(...p,...n,...m,(543+uv[0])/1086,uv[1]/1448);
        if(i<nx&&j<ny){
          const v=base+k;
          indices.push(v,v+1,v+stride,v+stride,v+1,v+stride+1);bone.count+=6;
        }
      }
    }
    function ball(o,r,m,nu=12,nv=7,tex){
      patch(nu,nv,(u,v)=>{
        const b=(v-.5)*(PI-.002),a=u*TAU;
        const p=add(o,[r[0]*cos(b)*sin(a),r[1]*sin(b),r[2]*cos(b)*cos(a)]);
        return tex?tex(p,a,b):[p,m];
      });
    }
    function pipe(a,b,r,s,m,n=10,tex){
      const d=unit(sub(b,a)),f=unit(cross(d,abs(d[2])<.9?[0,0,1]:[0,1,0])),g=cross(f,d);
      patch(n,1,(u,v)=>{
        const p=add(mix(a,b,v),mul(add(mul(f,sin(u*TAU)),mul(g,cos(u*TAU))),v?s:r));
        return tex?tex(p,u*TAU,v):[p,m];
      });
    }
    function cord(points,r,m,n=7){
      for(let i=1;i<points.length;i++)pipe(points[i-1],points[i],r,r,m,n);
    }
    function ring(o,r,t,m,n=56){
      patch(n,6,(u,v)=>{
        const a=u*TAU,b=v*TAU,l=r+t*cos(b);
        return [add(o,[l*sin(a),l*cos(a),t*sin(b)]),m];
      });
    }
    function lathe(rows,m,n=32,decorate){
      patch(n,rows.length-1,(u,v,i,j)=>{
        const [y,rx,rz,z=0]=rows[j],a=u*TAU;
        const p=[rx*sin(a),y,z+rz*cos(a)];
        return decorate?decorate(p,a,j):[p,m];
      });
    }
    function disk(o,r,m){
      pipe(add(o,[0,0,-5]),o,r,r,m,24);pipe(o,add(o,[0,0,2]),r,.1,m,24);
    }
    function seal(o,r){
      disk(o,r,copper);ring(o,r*.92,r*.11,gold,32);disk(add(o,[0,0,3]),r*.77,ink);
      for(let sign of [-1,1]){
        const pts=[];
        for(let i=0;i<=3;i++)pts.push(add(o,[sin(i*TAU/3)*r*.71,sign*cos(i*TAU/3)*r*.71,7]));
        cord(pts,r*.061,gold,5);
      }
    }
    // Vary the depth of successive horizontal sections through the jaw,
    // cheekbones, brow, forehead and skull. The texture fades at the temples.
    part('neck');
    lathe([[128,69,66,-6],[185,70,67,-4],[229,74,73,0],[256,81,71,-3]],skin,24,
      (p,a)=>[p,painted(skin,smooth(cos(a)*2)),[p[0]*.93,min(214,p[1])]]);
    part('head');
    const rows=[[2,5,9,-9],[7,24,38,-7],[14,46,61,-6],[20,59,70,-4],[28,68,77,-5],[38,77,82,-5],
      [50,83,85,-7],[61,84,89,-6],[67,84,90,-6],[74,83,87,-6],[81,82,85,-6],
      [88,81,86,-5],[94,80,86,-3],[101,79,87,-2],[108,78,88,-2],[114,77,87,-1],
      [122,78,88,0],[129,78,87,1],[136,77,87,1],[144,77,86,1],[151,76,84,4],
      [160,75,85,7],[170,71,82,10],[180,63,73,13],[190,48,56,17],[198,30,34,16],[203,6,9,13]];
    const gauss=(x,y,w,h)=>exp(-x*x/(w*w)-y*y/(h*h));
    lathe(rows,skin,74,([x,y,z],a)=>{
      const side=abs(x),front=smooth(cos(a)*3),k=smooth((cos(a)-.04)*2.6);
      z+=front*(gauss(x,y-99,13,14)*26+gauss(x,y-84,10,24)*15+
        gauss(side-13,y-104,7,6)*12-gauss(side-31,y-81,15,8)*9+
        gauss(side-34,y-66,27,7)*8+gauss(side-45,y-104,22,14)*8+
        gauss(x,y-132,31,9)*10+gauss(x,y-160,29,15)*9);
      const grey=y<32+smooth((.45-cos(a))*1.5)*96+smooth((side-60)/25)*54;
      return [[x,y,z],painted(grey?hair:skin,k),[x,min(y,184)]];
    });
    for(const s of [-1,1]){
      ball([s*89,143,-3],[19,35,13],skin,16,12,(p,a)=>[p,painted(skin,smooth(2*cos(a))),[p[0]*.97,p[1]]]);
      for(let i=0;i<14;i++){
        // Sweep the grey hair from the temples over the ears.
        patch(3,10,(u,v)=>{
          const a=.72+v*1.36+i*.025,b=.52+i*.063+u*.083+v*.33;
          const r=1.017+.018*sin(PI*u);
          return [[s*86*r*sin(a)*sin(b),100-96*cos(b),-6+89*r*cos(a)*sin(b)],
            material([0x938499,0xc2b5cf,0xafa2bc][i%3],.19)];
        });
      }
    }
    // Combed locks around the occiput and over the crown.
    for(let i=-13;i<=13;i++){
      const a=i*.112,tip=146-abs(i)*1.3;
      patch(3,9,(u,v)=>{
        const b=(a+(u-.5)*.124)+.21*(1-v),q=.11+v*(1.96-abs(i)*.022);
        const shell=1.023+sin(u*PI)*.016;
        return [[shell*85*sin(b)*sin(q),3+tip*(1-cos(q))*.67,-10-shell*86*cos(b)*sin(q)],
          i%3===0?material(0x8d829f,.25):hair];
      });
    }
    part('body');
    lathe([[206,64,54],[227,100,85],[259,163,109],[301,206,132],[349,216,144],[392,203,140],
      [431,188,132],[463,166,123],[505,150,118],[548,140,114],[600,132,108],[624,115,92]],suit,44,
      (p,a)=>[p,painted(suit,smooth((cos(a)-.1)*2.4)*(1-.96*smooth((abs(p[0])-91)/25)*smooth((326-p[1])/32))),[p[0]*.97,p[1]]]);
    // Raised shirt collar, silk cravat and lapels, with separately lit folds.
    lathe([[216,72,77,3],[223,76,82,3],[254,83,90,4]],linen);
    function fold(A,B,C,D,m){
      patch(6,6,(u,v)=>{
        const p=mix(mix(A,B,u),mix(C,D,u),v);
        p[2]+=sin(PI*u)*5+sin(PI*v)*7;return [p,m];
      });
    }
    for(const s of [-1,1]){
      fold([0,225,87],[s*68,215,43],[s*41,262,115],[s*81,235,77],linen);
      fold([s*79,233,78],[s*145,277,93],[39,464,127],[43,473,120],painted(satin,.68));
    }
    lathe([[227,15,5,109],[232,24,10,110],[244,21,13,112],[254,13,9,115],[259,9,7,117]],azure,14,
      ([x,y,z],a)=>[[x+8,y,z],painted(azure,.72),[x+9,y]]);
    fold([3,254,119],[19,254,119],[32,316,151],[68,316,141],painted(azure,.7));
    fold([32,316,151],[68,316,141],[39,429,141],[42,429,141],painted(azure,.8));
    for(const s of [-1,1]){
      const line=[];
      for(let k=0;k<=11;k++){
        const a=PI*(.31+.042*k);line.push([s*(207-k*4)*sin(a),284+k*19,126*cos(a)-10]);
      }
      cord(line,5,brass);
    }
    // Back seams and vent. The emblem is mounted on the spine between the wings.
    for(const s of [-1,1]){
      cord([[s*79,234,-64],[s*137,289,-99],[s*150,354,-110],[s*91,470,-108],[s*96,550,-94]],5,brass);
      cord([[s*60,252,-91],[s*91,316,-130],[s*70,404,-135],[s*40,488,-121]],3,satin);
    }
    ring([0,365,-150],52,6,brass);ring([0,365,-150],43,2,gold);
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      pipe([0,365,-150],[sin(a)*39,365+cos(a)*39,-150],6,1,gold,5);
    }
    // Sculpted upper arm, elbow, cuff, articulated wrist and individual digits.
    for(const s of [-1,1]){
      const side=([x,y,z])=>[s*x,y,z];
      const shoulder=side([206,311,4]),elbow=side([355,425,75]),wrist=side([461,285,241]);
      part('arm'+s);
      pipe(shoulder,elbow,91,69,suit,22);
      ball(elbow,[70,73,72],suit);
      for(let i=0;i<4;i++){
        const v=.35+.147*i;
        pipe(mix(shoulder,elbow,v),mix(shoulder,elbow,v+.087),86-16*v,77-15*v,i===1?ink:satin,18);
      }
      part('plate'+s);
      ball(side([214,299,-2]),[116,99,117],ink,20,12);
      // Three courses of scalloped, rolled pauldrons, visible on the reverse.
      for(let row=0;row<3;row++){
        const at=(u,v)=>{
          const a=u*TAU,b=.25+row*.395+v*.57;
          const r=113+9*row+4*sin(v*PI);
          return side([206+sin(b)*r*cos(a)+21*row,294-cos(b)*114+row*12+
            sin(a*5)*v*v*9,sin(b)*r*sin(a)]);
        };
        patch(36,5,(u,v)=>{
          const p=at(u,v);
          return [p,painted(ink,smooth(p[2]/80)*.37*smooth((p[1]-219)/35)*smooth((337-p[1])/34)),[p[0]*.91,max(231,min(331,p[1]))]];
        });
        patch(36,2,(u,v)=>[add(at(u,1),[(v===.5?6:0)*s*cos(u*TAU),v*14-10,(v===.5?6:0)*sin(u*TAU)]),
          v<.75?gold:copper]);
      }
      for(const d of [-1,1]){
        const a=side([179,272,123*d]),b=side([319,306,135*d]);
        pipe(a,b,4,2,brass,6);
        for(let j=1;j<6;j++)for(const dir of [-1,1]){
          const p=mix(a,b,j/6),q=add(p,[s*23,dir*20+6,d*6]);
          pipe(p,mix(p,q,.43),1,6,gold,5);pipe(mix(p,q,.43),q,6,.3,brass,5);
        }
      }
      seal(side([151,278,139]),35);
      for(const [x,y,z] of [[236,190,0],[307,230,15],[348,294,4]]){
        ball(side([x,y,z]),[12,12,12],brass,8,5);
        pipe(side([x,y,z]),side([x+18,y-28,z]),14,1,gold,6);
      }
      part('fore'+s);
      pipe(elbow,wrist,71,44,suit,24);
      const fore=(v)=>mix(elbow,wrist,v);
      for(let i=0;i<3;i++)pipe(fore(.08+i*.11),fore(.2+i*.11),66-i*3,74-i*3,i%2?ink:satin,14);
      pipe(fore(.36),fore(.86),76,58,ink,16);
      for(let i=0;i<4;i++){
        const v=[.35,.45,.766,.85][i],r=93-38*v;
        pipe(fore(v-.04),fore(v),r-6,r+3,brass,16);
        pipe(fore(v),fore(v+.028),r+3,r-2,gold,16);
      }
      for(let j=0;j<4;j++){
        const a=j*PI/2+.45;
        const offset=side([cos(a)*.8+sin(a)*.25,cos(a)*.6-sin(a)*.32,sin(a)*.93]);
        const u=add(fore(.47),mul(offset,79)),v=add(fore(.76),mul(offset,65));
        pipe(u,v,3,3,brass,6);ball(mix(u,v,.5),[8,11,9],gold,7,5);
      }
      pipe(fore(.865),fore(1.074),51,45,linen,20);
      pipe(fore(1.045),fore(1.068),47,47,brass,16);
      part('hand'+s);
      ball(wrist,[38,40,35],skin);
      ball(side([471,235,268]),[42,66,36],skin,16,12,(p,a)=>[p,painted(skin,.83*smooth(cos(a))),[p[0]*.993,p[1]]]);
      const fingers=[
        [[446,239,281],[418,232,306],[395,211,324],[384,197,327]],
        [[449,212,271],[434,181,284],[418,156,300],[402,144,310]],
        [[468,199,262],[467,155,270],[448,125,288],[430,107,309]],
        [[488,198,257],[496,151,263],[489,116,279],[481,97,295]],
        [[501,216,252],[520,186,258],[521,156,274],[513,136,289]]
      ];
      for(let f=0;f<fingers.length;f++){
        part('finger'+s+'.'+f);
        let radius=f===4?10:14;
        const line=fingers[f].map(side);
        for(let i=0;i<3;i++){
          const start=line[i],end=line[i+1];
          const next=radius*.87;
          ball(start,[radius,radius,radius],skin,7,4);
          pipe(start,end,radius,next,skin,8);radius=next;
        }
        ball(line[3],[radius,radius,radius],skin,7,4);
        ball(add(mix(line[2],line[3],.72),[s*1,0,radius*.77]),[radius*.65,radius*.83,2],material(0xf3b5a4,.2),6,4);
      }
    }

    part('waist');
    for(let j=0;j<3;j++){
      const rim=(u,v)=>{
        const a=u*TAU,r=161-j*10-17*v+5*sin(v*PI),k=pow(abs(cos(3*a)),4);
        return [sin(a)*r,480+63*j+v*101+v*v*(j===2?90:50)*k,cos(a)*r*.86];
      };
      patch(48,5,(u,v)=>{
        const p=rim(u,v);return [p,painted(j?opal:ink,smooth(p[2]/82)*.8),[p[0]*.9,p[1]]];
      });
      patch(48,2,(u,v)=>{
        const [x,y,z]=rim(u,1),r=1.03+.052*sin(PI*v);
        return [[x*r,y-16+21*v,z*r],v===1?copper:gold];
      });
    }
    // Primary and secondary feathers have curved centres, unequal vanes and
    // separate quills. Tips bend out of plane and trail the motion at the root.
    function feather(a,b,width,curve,front,back,vein){
      const d=unit(sub(b,a)),right=unit(cross(d,[0,0,1]));
      const mid=v=>add(mix(a,b,v),mul(curve,4*v*(1-v)));
      for(const s of [-1,1]){
        patch(2,7,(u,v)=>{
          const w=width*(.045+.955*pow(max(0,sin(PI*pow(v,.66))),.73));
          const p=add(mid(v),add(mul(right,s*u*w*(s===1?1:.79)),[0,0,w*(.19-.36*u*u)]));
          return [p,u===0?vein:s===1?front:back];
        });
      }
    }
    for(const s of [-1,1])for(let j=0;j<3;j++){
      part('fan'+s+'.'+j);
      const angle=[.03,.53,1.04][j],length=[460,532,882][j];
      const ax=s*(80-j*25),ay=578+j*38,z=-54+j*41;
      for(let row=0;row<3;row++){
        for(let i=0;i<10;i++){
          const v=i/9,k=angle+(v-.27)*(.63-j*.067),l=length*(1-.19*row-.22*v);
          const root=[ax+s*36,ay+32*v,z+row*37];
          const tip=[ax+s*l*cos(k),ay+l*sin(k),z+row*31+v*122-171*sin(v*PI)+s*33];
          const base=material([0x6c2fa5,0xa36fc9,0xf0cec2][row],.24);
          feather(root,tip,66-j*5-row*6,[-s*(j===2?74:21),30+row*5,43],base,row===0?amethyst:material(row===1?0x8e49b8:0xc788ae,.24),row===2?brass:opal);
        }
      }
      const ridge=[[ax,ay,z+88],[ax+s*length*.25,ay+length*.15*sin(angle)-11,z+145],
        [ax+s*length*.55*cos(angle-.08),ay+length*.54*sin(angle-.18),z+126],
        [ax+s*length*.89*cos(angle-.15),ay+length*.89*sin(angle-.15),z+59]];
      for(let i=0;i<3;i++){
        const r=19-i*4;
        pipe(ridge[i],ridge[i+1],r,i===2?.3:r-3,brass,7);
        ball(ridge[i],[r,r,r],brass,8,5);
        const b=add(ridge[i],[0,0,r*.91]);
        pipe(b,add(ridge[i+1],[0,0,i===2?0:r-4]),3,1,gold,5);
      }
    }
    part('pinion');
    const wing=[[ -125,319,-119],[-303,229,-156],[-441,60,-191],[-661,-21,-205]];
    for(let i=0;i<3;i++)pipe(wing[i],wing[i+1],66-i*15,55-i*15,jet,13);
    for(let row=0;row<3;row++){
      part('flight'+row);
      for(let i=0;i<19;i++){
        const v=i/18,root=mix(wing[0],wing[3],v**1.35);
        root[1]+=63*sin(PI*v);root[2]+=row*62;
        const len=(1-.265*row)*(490+216*v);
        const tip=add(root,[-len, (294-661*v)*(1-row*.25),-55+150*sin(v*PI)]);
        if(row===0)pipe(add(root,[0,-21,-34]),add(root,[-178,15,-11]),49,6,jet,8);
        feather(root,tip,104-16*row,[-20,76,23],material([0x171332,0x251646,0x341e4b][row],.24),
          jet,i>16?brass:material(0x543063,.33));
      }
    }
    part('spine');
    cord(wing.map(p=>add(p,[0,-39,41])),16,brass);
    for(let i=0;i<3;i++){
      ball(wing[i+1],[55-i*12,55-i*12,55-i*12],jet,12,7);
      ball(add(wing[i+1],[0,-39,41]),[19,19,19],gold,8,6);
    }
    cord(wing.map(p=>add(p,[0,-46,54])),5,gold);
    // Gilded mechanical clockwork and orbiting stellar diadem.
    for(let j=0;j<2;j++){
      part('orbit'+j);
      const o=[0,j?113:4,-284-j*22],r=j?325:247;
      ring(o,r,8,gold,84);ring(o,r-13,2.6,brass,72);
      for(let i=0;i<60;i++){
        const a=i*TAU/60,d=[sin(a),cos(a),0];
        pipe(add(o,mul(d,r-(i%5?9:21))),add(o,mul(d,r+11)),i%5?2:4,2,gold,4);
        if(i%10===0)ball(add(o,mul(d,r)),[10,10,10],opal,6,4);
      }
    }
    part('crown');
    for(let i=0;i<8;i++){
      const a=i*PI/4,l=i%2?29:i%4?72:60;
      pipe([0,-117,-206],[sin(a)*l,-117+cos(a)*l,-206],16,.1,gold,5);
    }
    // In the second round the clock sheds its twelve gilded hour marks.
    // They orbit at different depths before turning edge-on for the strike.
    for(let j=0;j<12;j++){
      part('hour'+j);
      const tip=[0,-98,-40],tail=[0,72,0];
      for(const s of [-1,1]){
        const left=[s*21,0,0],point=[0,-12,23],rear=[0,-9,-18];
        for(const v of [point,rear]){
          patch(1,2,(u,w,i,j)=>[mix([tip,v,tail][j],[tip,left,tail][j],u),u?brass:s===1?gold:copper]);
        }
        pipe(left,tip,5,.1,gold,5);pipe(left,tail,5,.1,gold,5);
      }
      ball([0,-10,23],[7,12,6],opal,6,5);
    }
    if(vertices.length/13>65535)throw Error('Regent index overflow');
    return {joints,vertices:new Float32Array(vertices),indices:new Uint16Array(indices)};
  }
  const vert=`
    attribute vec3 position,normal,albedo;
    attribute vec4 surface;
    uniform mat4 bone;
    uniform vec4 screen;
    uniform float distanceToEye;
    varying vec3 rgb, N, eye;
    varying vec4 uv;
    void main(){
      vec3 p=(bone*vec4(position,1.)).xyz;
      eye=vec3(0.,0.,distanceToEye)-p;
      float w=eye.z;
      gl_Position=vec4(p.xy*screen.xy*distanceToEye+screen.zw*w,1.16*w-1296.,w);
      rgb=albedo;
      uv=surface;
      N=mat3(bone)*normal;
    }`;
  const frag=`
    precision mediump float;
    uniform sampler2D costume;
    uniform vec3 light;
    uniform float heat, painted, pulse;
    varying vec3 rgb,N,eye;
    varying vec4 uv;
    void main(){
      vec3 v=normalize(eye*.001),n=normalize(N);
      if(dot(n,v)<0.)n=-n;
      vec4 tex=texture2D(costume,uv.zw);
      float ink=painted*uv.y*tex.a;
      vec3 col=mix(rgb,tex.rgb,ink);
      float lambert=max(dot(n,light),0.);
      float gleam=pow(max(dot(n,normalize(light+v)),0.),32.);
      float rim=pow(max(1.-dot(n,v),0.),3.);
      float dusk=max(dot(n,vec3(.77,.36,.52)),0.);
      vec3 sun=mix(vec3(1.,.94,.85),vec3(1.,.64,.4),heat);
      vec3 moon=mix(vec3(.33,.42,.86),vec3(.92,.26,.46),heat);
      vec3 fill=vec3(.44,.36,.5)+sun*lambert*.68+moon*dusk*.48;
      vec3 color=col*mix(fill,vec3(.97)+lambert*.13,ink*.85);
      vec3 ref=reflect(-v,n);
      float strip=pow(max(0.,1.-abs(ref.y+.24)*2.),9.);
      color+=sun*uv.x*(gleam*.83+strip*.39)+rim*(moon*.49+sun*.26);
      color+=sun*pulse*(.12+rim*.32+uv.x*.19);
      gl_FragColor=vec4(color,1.);
    }`;
  function create(canvas,gl){
    function shader(type,code){
      const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      return s;
    }
    const program=gl.createProgram();
    for(const s of [shader(gl.VERTEX_SHADER,vert),shader(gl.FRAGMENT_SHADER,frag)]){
      gl.attachShader(program,s);gl.deleteShader(s);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const loc=name=>gl.getUniformLocation(program,name);
    const u=Object.fromEntries(['bone','screen','distanceToEye','heat','painted','light','pulse'].map(k=>[k,loc(k)]));
    const {vertices,indices,joints}=geometry();
    function buffer(type,data){
      gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,data,gl.STATIC_DRAW);
    }
    buffer(gl.ARRAY_BUFFER,vertices);buffer(gl.ELEMENT_ARRAY_BUFFER,indices);
    for(const [key,n,offset] of [['position',3,0],['normal',3,3],['albedo',3,6],['surface',4,9]]){
      const a=gl.getAttribLocation(program,key);
      gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,52,offset*4);
    }
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
    let cloth=null,hasPaint=0;
    function render(c,w,h,state,texture){
      if(gl.isContextLost())return null;
      if(texture&&texture!==cloth&&texture.naturalWidth){
        cloth=texture;
        try{
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
          hasPaint=1;
        }catch(e){if(e.name!=='SecurityError')throw e;return null;}
      }
      if(!hasPaint)return null;
      const ratio=min(c.canvas.width/w,c.canvas.height/h,1120/max(w,h),Math.sqrt(850000/(w*h)));
      const W=Math.round(w*ratio),H=Math.round(h*ratio);
      if(canvas.width!==W||canvas.height!==H){
        canvas.width=W;canvas.height=H;gl.viewport(0,0,W,H);
      }
      const {pose,scale,x,y,eye,t,heat,pulse}=state;
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(u.screen,2*scale/w,-2*scale/h,2*x/w-1,1-2*y/h);
      gl.uniform1f(u.distanceToEye,eye);
      gl.uniform1f(u.heat,heat);gl.uniform1f(u.painted,hasPaint);gl.uniform1f(u.pulse,pulse);
      gl.uniform3fv(u.light,unit([-.48+.25*sin(t*1.1),-.77,.69]));
      for(const joint of joints){
        if(!pose[joint.id])continue;
        gl.uniformMatrix4fv(u.bone,false,pose[joint.id]);
        gl.drawElements(gl.TRIANGLES,joint.count,gl.UNSIGNED_SHORT,joint.start*2);
      }
      c.drawImage(canvas,0,0,w,h);
      return {triangles:indices.length/3,joints:joints.length};
    }
    // Drop the large color and depth attachments when the cartridge closes.
    return {render,park(){canvas.width=canvas.height=1;}};
  }
  // All motion is evaluated from the battle clock. A paused or replayed
  // attack always has the same camera, points of contact and lighting.
  function animate(w,h,{t=0,late=false,hp=1,total=1,shot,fall=0,orbit=0,tilt=0,
                         close=0,cast=0,still=false,entrance=false}){
    const q=shot?.p||0,foe=shot?.enemy,kind=foe?shot.threat?.kind:'';
    const cue=(a,b)=>smooth((q-a)/(b-a)),pulseAt=(a,b,d)=>cue(a,b)*(1-cue(b,d));
    const wind=still?0:pulseAt(0,.39,.64),strike=still?0:pulseAt(.38,.64,1);
    const blow=kind==='physical'?strike:0,draw=kind==='physical'?wind:0;
    const recoil=!still&&!foe&&shot?.hit&&(!shot.target||shot.target==='boss')?pulseAt(.5,.59,.97):0;
    const magic=kind==='magic'||kind==='status',spell=still?0:magic?wind+strike*.74:cast;
    const rage=late?smooth((.55-hp/max(1,total))/.42):0;
    const heat=(late?.52:0)+rage*.48;
    const phase=TAU*t/3.92,breath=sin(phase),lift=sin(phase*2);
    const zoom=1+close*2.21+blow*.21+spell*.04;
    const scale=min(w*.95,h*.678)/1448*zoom;
    const yaw=orbit+.16*sin(.71*t)+.075*sin(1.7*t)+draw*.46-blow*.16+
      (entrance?-3.14*pow(close,2.7):0)+(!entrance&&close?close*.7:0);
    const pitch=tilt-.077-.11*close+.05*sin(t*.6)-.084*blow;
    const focus=[0,527-361*close,0],base=identity();
    base[13]=-focus[1];
    const root=rotate(base,focus,pitch,yaw,.024*sin(t*.79)+.055*draw-.04*recoil,
      [blow*94,lift*16+blow*123-recoil*60+fall*220,blow*334-recoil*112]);
    const pose={};
    pose.waist=root;
    const torso=pose.body=rotate(root,[0,536,0],.035*breath+.207*blow-.08*draw-.18*recoil+.1*heat,
      -.109*sin(phase-.7)+.39*draw+.19*blow,.041*breath+.09*blow,[0,breath*9,10*sin(phase+.4)]);
    pose.neck=torso;
    pose.head=rotate(torso,[0,195,0],-.02-.071*sin(phase+.25)-.16*spell+.13*blow-.34*recoil,
      .21*sin(t*.91)-.18*draw+.28*blow,.04*cos(t*1.37)-.08*spell);
    for(const s of [-1,1]){
      const lead=s<0?1:0;
      const lag=phase-.7*s;
      const shoulder=[s*206,311,4],elbow=[s*355,425,75],wrist=[s*461,285,241];
      const sweep=lead*blow,ready=lead*draw;
      const arm=pose['arm'+s]=rotate(torso,shoulder,
        .13*cos(lag)-ready*.6+sweep*.46+spell*.35,
        -s*(.11*sin(lag)+sweep*.95-ready*.44+.16*spell+.09*heat),
        s*(.19*sin(lag-.62)+.09-spell*.57+ready*.54-sweep*.35-recoil*.22-heat*.2));
      pose['plate'+s]=rotate(torso,shoulder,.07*cos(lag),-s*.13*sweep,s*(.091*sin(lag)-spell*.29-.2*sweep));
      const fore=pose['fore'+s]=rotate(arm,elbow,
        .18*sin(lag+.6)-.24*spell+.51*ready-1.05*sweep,
        s*(.15*sin(t*1.63+s)+.23*spell+.24*sweep),
        s*(.17*cos(lag*1.17)+.11-.16*spell-.38*ready+.07*heat));
      const palm=pose['hand'+s]=rotate(fore,wrist,
        .14*sin(lag)-.26*spell+.36*sweep,
        s*(.18*sin(lag+.7)-.17*spell+.21*ready),s*(.18*cos(lag+.2)+.07*heat));
      const fingers=[[446,239,281],[449,212,271],[468,199,262],[488,198,257],[501,216,252]];
      fingers.forEach(([x,y,z],f)=>{
        const curl=.16+.17*sin(lag+f*.52)+.64*ready+1.23*sweep+.25*heat-.19*spell;
        pose['finger'+s+'.'+f]=rotate(palm,[s*x,y,z],-curl*(f?.91:.4),s*curl*(f?.12:.8),s*(f-2)*(.015+.063*spell));
      });
      for(let j=0;j<3;j++){
        const at=phase*1.35-j*.79+s*.32;
        pose['fan'+s+'.'+j]=rotate(root,[s*(80-j*25),578+j*38,-54+j*41],
          .16*sin(at)-.1*spell,-s*(.22*cos(at)+.05*j-.04+heat*.22),
          s*(.095*sin(at-.48)+.045-.16*spell-.105*heat+.17*blow));
      }
    }
    const stroke=phase*1.15;
    pose.spine=pose.pinion=rotate(torso,[-125,319,-119],.085*sin(stroke),-.15+.21*cos(stroke)-.24*spell,
      .137*sin(stroke)+.14*spell+.19*heat-.26*blow);
    for(let j=0;j<3;j++)pose['flight'+j]=rotate(pose.pinion,[-305,229,-156],.09*cos(stroke+j*.34),
      .22*sin(stroke-.7-j*.34),.074*sin(stroke-.9-j*.36)+.06*heat);
    for(let j=0;j<2;j++)pose['orbit'+j]=rotate(root,[0,j?113:4,-284-j*22],
      (j?1:-1)*(.08+heat*.74+spell*.52)*cos(t*.9),sin(t*.85+j)*(.18+heat*.7),t*(j?.15:-.25));
    pose.crown=rotate(root,[0,-117,-206],0,0,t*.14);
    if(late)for(let j=0;j<12;j++){
      const a=j*TAU/12+t*.29,fly=sin(j*1.6+phase)*46;
      const radius=500+fly+61*rage-96*spell;
      const offset=[sin(a)*radius,350-cos(a)*radius*.96,-271+sin(a*2+t*.8)*94+rage*119];
      pose['hour'+j]=rotate(root,[0,0,0],.15*cos(a)-blow,.7*sin(t*1.7+j),a+spell*.85+rage*.39,offset);
    }
    return {pose,t,scale,x:w*.5,y:h*(.405+.028*close),eye:3660-625*close,heat,pulse:spell*.8+recoil+.32*blow};
  }
  let engine,unavailable=false;
  function prepare(){
    if(engine||unavailable)return;
    const canvas=document.createElement('canvas');
    const gl=canvas.getContext('webgl',{alpha:true,depth:true,stencil:false,antialias:true,premultipliedAlpha:true});
    if(!gl){unavailable=true;return;}
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
    canvas.addEventListener('webglcontextrestored',()=>{engine=undefined;});
    try{engine=create(canvas,gl);}catch(e){unavailable=true;console.warn('Regent renderer',e);}
  }
  function draw(c,w,h,opts,texture){
    prepare();if(!engine)return null;
    const state=animate(w,h,opts);
    const mesh=engine.render(c,w,h,state,texture);
    if(!mesh)return null;
    const project=(key,p)=>{
      const [x,y,z]=transform(state.pose[key],p),k=state.scale*state.eye/(state.eye-z);
      return [state.x+x*k,state.y+y*k,k];
    };
    return {...mesh,project};
  }
  return {draw,prepare,park(){engine?.park();}};
})();
