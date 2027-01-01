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
  // The knuckles arch across the palm. Digit 0 is the opposing thumb,
  // digit 1 the pointing finger. The little finger starts lower and curls first.
  const fingers=[
    [[449,258,269],[424,236,291],[407,215,308],[396,195,320]],
    [[442,202,272],[442,164,273],[442,141,274],[442,122,276]],
    [[463,197,268],[463,154,269],[463,128,270],[463,107,272]],
    [[484,200,263],[484,160,264],[484,136,265],[484,116,267]],
    [[503,210,258],[503,179,259],[503,161,260],[503,144,262]]
  ];
  const restBend=[.68,1,.48],fistBend=[1.4,1.54,.91];
  const oppose=[.49,.54,.24],thumbBend=[.07,.48,.34];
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
  const skin=material(0xc47660,.08),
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
        if(bone.id==='head')vertices.push(...p,...n,...m,uv[0],uv[1]);
        else vertices.push(...p,...n,...m,(543+uv[0])/1086,uv[1]/1448);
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
    // The portrait atlas is registered to the straight-on reference. One
    // head unit spans two texels. The other six views supply the folds,
    // parting, mouth and eye detail and the asymmetric expression targets.
    part('neck');
    lathe([[124,53,55,-8],[176,54,55,-8],[192,56,57,-7],[214,61,62,-4],[229,71,68,0],[256,81,71,-3]],skin,32,
      (p,a)=>{
        const shade=.67+.33*smooth((p[1]-174)/38);
        const flesh=material(0x894943,.025);
        return [p,painted(flesh,smooth(cos(a)*2)*shade),[p[0]*.93,min(214,188+max(0,p[1]-170)*.56)]];
      });
    part('head');
    // Crown to chin. The centre of each cross section moves forward as the
    // underside of the jaw narrows. Keep that slope when pitching down.
    const skull=[[0,1,1,-9],[2,15,22,-9],[6,30,42,-8],[12,43,58,-7],[21,56,71,-6],
      [30,64,78,-6],[43,69,85,-7],[58,71,88,-7],[72,71,89,-6],[85,70,89,-5],
      [93,68,88,-5],[103,66,86,-5],[112,65,87,-4],[125,63,87,-2],[140,62,86,-1],
      [153,61,84,0],[165,56,81,2],[176,50,75,7],[186,44,62,19],[195,36,48,32],
      [201,27,36,41],[206,15,20,49],[208,2,2,55]];
    const sections=[];
    for(let j=1;j<skull.length;j++){
      const from=skull[j-1],to=skull[j],y=to[0];
      const n=Math.ceil((y-from[0])/(y<=85?2.75:y<=186?1.2:2));
      // Hermite interpolation avoids horizontal bands in grazing light.
      const prev=skull[max(j-2,0)],next=skull[min(skull.length-1,j+1)];
      const dy=to[0]-from[0];
      for(let i=0;i<n;i++){
        const t=i/n;
        sections.push(from.map((a,k)=>a+(to[k]-a)*smooth(t)+dy*t*(1-t)*
          ((1-t)*(to[k]-prev[k])/(to[0]-prev[0])-t*(next[k]-a)/(next[0]-from[0]))));
      }
    }
    sections.push(skull[skull.length-1]);
    const gauss=(x,y,w,h)=>exp(-x*x/(w*w)-y*y/(h*h));
    const flesh=material(0xbb7963,.024),shadow=material(0x75677d,.035),silverTip=material(0xd9cfdd,.09);
    patch(196,sections.length-1,(u,v,i,j)=>{
      // Concentrate vertices around the eyes, lips and bridge. Keep one
      // continuous surface through the hairline and around the occiput.
      const t=2*u-1,a=PI*(.49*t+.51*t*t*t),ca=cos(a);
      const [y,rx,rz,center]=sections[j],x=rx*sin(a),side=abs(x),front=smooth(ca*2.6);
      const g=(px,py,w,h)=>gauss(side-px,y-py,w,h);
      const eyelid=103+.015*(side-26)**2;
      const lip=170.3-.025*side-.0028*side*side+.018*x;
      const depth=3.5*g(31,88,22,11)-4.9*g(26,103,17,11)+2.9*g(26,eyelid,10,5)+
        1.6*g(27,115,14,6)+6.8*g(42,125,22,18)-2*g(45,147,14,17)+
        9*g(0,111,11,26)+10*g(0,128,13,20)+11*g(0,139,11,10)+
        8*g(11,143,7,6)-.9*g(0,156,3,7)+7*g(0,162,24,16)-
        1.2*g(17+(y-145)*.39,157,4,15)+2.1*g(0,lip-2.4,18,2.6)-
        1.2*g(0,lip,22,1.5)+2.5*g(0,lip+3.6,19,3.2)-2*g(0,181,19,5)+4.5*g(0,194,21,11);
      const hairline=21-.068*x+smooth((.82-ca)*2.5)*15+smooth((.61-ca)*2.55)*63+
        35*smooth((.06-ca)*2.5);
      const ash=smooth((hairline-y+12)/20);
      const comb=x*.14+y*.89+ca*9+sin(y*.11+ca*1.2)*1.15;
      const thread=sin(comb)+.54*sin(comb*1.57)+.33*cos(comb*.64);
      const locks=mix(shadow,silverTip,.56+.089*thread);
      const k=smooth((ca-.06)*2.26)*smooth((y-1)/8)*smooth((207-y)/12);
      const root=ash*(1-k)*thread*.0016;
      const z=center+rz*ca+front*depth;
      const tx=x*(1-.10*ash*(1-k)-.055*smooth((side-49)/14));
      return [[x*(1+root),y,z*(1+root)],painted(mix(flesh,locks,ash),k),[tx,y]];
    });
    for(const s of [-1,1]){
      patch(30,14,(u,v)=>{
        const a=TAU*u,r=sin(PI*v),outer=r*cos(a),down=r*sin(a);
        const rim=3.1*exp(-((r-.81)**2)/.0256);
        const depth=(v<.5?7+rim-4*gauss(outer+.13,down,.44,.56):6)*cos(PI*v);
        const lateral=outer*(17-2.7*down)-down*4.4;
        return [[s*(65+lateral*.89+depth*.65),110+29*down,3-lateral*.65+depth*.76],
          painted(flesh,smooth((.61-v)/.22)),[s*(70+outer*8-down*3),109-s*3+down*23]];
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
    // Shape the pads and knuckles in the mesh. A single skin tone with
    // warm occlusion at the folds keeps the fingers lit like the palm.
    const palmSkin=material(0xe1a282,.034),foldSkin=material(0x934434,.025);
    const handTint=k=>mix(palmSkin,foldSkin,clamp(k));
    const roundBox=t=>Math.sign(t)*pow(abs(t),.68);
    function nail(p,along,out,r){
      const axis=unit(along),across=unit(cross(axis,out)),normal=cross(across,axis);
      patch(6,3,(u,v)=>{
        const x=u*2-1,y=v*2-1;
        const a=mul(across,r*.69*x*(1-.13*y*y));
        const b=mul(axis,r*(.87-.19*x*x)*y);
        const h=r*(1.064-.18*x*x-.094*y*y);
        return [add(add(p,b),add(a,mul(normal,h))),material(v===1?0xffd1b5:0xe9af9b,.09)];
      });
    }
    // Cross sections run from the wrist to the valleys between the fingers.
    // The flared thumb side is fuller and sits closer to the party.
    const palmRows=[
      [457,300,226,30,26],[465,285,244,33,26],[468,272,254,35,24],
      [468,260,260,38,22],[468,246,263,41,20],[470,238,264,41,18],
      [470,234,264,41,17],[471,230,265,41,18],
      [471,222,265,41,18],[472,217,265,41,17],[472,211,265,41,18],
      [472,200,265,40,14],[472,195,265,38,10],[472,193,265,33,.2]
    ];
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
      pipe(fore(.865),fore(1.074),51,41,linen,20);
      pipe(fore(1.045),fore(1.068),44,43,brass,16);
      pipe(fore(1.074),fore(1.045),41,24,ink,20);
      // The wrist emerging from the cuff belongs to the forearm so it
      // remains covered when the raised handset turns the palm sideways.
      const bridge=[[.98,24,.62],[1.04,24,.52],[1.066,20,.47],[1.082,11,.43],[1.09,.1,.42]];
      patch(12,bridge.length-1,(u,v,i,j)=>{
        const [t,r,tint]=bridge[j],x=r*sin(u*TAU),y=r*cos(u*TAU);
        const tangent=side([.8*x+.4*y,.6*x-.54*y,-.74*y]);
        return [add(fore(t),tangent),handTint(tint)];
      });
      part('hand'+s);
      patch(32,palmRows.length-1,(u,v,i,j)=>{
        const [cx,y,z,w,h]=palmRows[j],a=TAU*(u+.25),l=roundBox(sin(a)),d=roundBox(cos(a));
        const ridge=cos((cx+w*l-463)*TAU/20.5),knuckle=smooth((240-y)/44);
        const mound=gauss(l+.68,y-248,.46,25),heel=gauss(l-.68,y-246,.42,28);
        const roll=knuckle*(1.5*ridge-1.2)+smooth((273-y)/36)*l*8;
        const crease=gauss(l,y-234,.78,3)+gauss(l,y-217,.59,4);
        const pad=d>0?15*mound+5*heel-3*gauss(l,y-234,.45,16)-.9*crease:0;
        const height=y+knuckle*(13*l*l+4*l-1.7*ridge)+smooth(d)*7*l*gauss(l,y-234,1,18);
        const shade=.14+.105*knuckle*(1-ridge)+.08*gauss(l+.08,y-234,.35,19)+.19*max(d,0)*crease;
        return [side([cx+w*l,height,z+d*(h+pad)-roll]),handTint(shade)];
      });
      fingers.forEach((line,f)=>{
        const thumb=f===0,baseRadius=[12,10.2,10.6,9.9,8.6][f];
        for(let i=0;i<3;i++){
          part('finger'+s+'.'+f+(i?'.'+i:''));
          const a=line[i],b=line[i+1],axis=unit(sub(b,a));
          const across=unit(cross(axis,thumb?[.75,0,.66]:[.19,0,1])),inside=cross(across,axis);
          const r=baseRadius*(1-i*.091),tip=i===2,web=thumb&&!i;
          // Round the far end around the joint pivot. The following segment
          // tucks under this lip at every angle, including a closed fist.
          const cap=r/hypot(...sub(b,a));
          const rings=[[-.18,.68,.25],[0,.97,.18],[.21,1,.11],[.62,.89,.15],[.86,.92,.18],
            [1,.92,.19],[1+.54*cap,.71,.12],[1+.88*cap,0,.1]];
          patch(10,rings.length-1,(u,v,k,j)=>{
            const [t,width,shade]=rings[j],x=roundBox(sin(u*TAU)),z=roundBox(cos(u*TAU));
            const size=r*width*(web?1.44-.45*t:1);
            const p=add(mix(a,b,t),add(mul(across,x*size),mul(inside,z*size*(tip?1:1.09))));
            return [side(p),handTint(shade+(z>0&&j===1?.16:0))];
          });
          if(tip)nail(side(add(b,mul(axis,-r*.3))),side(axis),side(mul(inside,-1)),r*.96);
        }
      });
    }

    // This grip wraps around the handset, unlike the open casting hand.
    // Local origin is the speaker, +y follows the long edge toward the mic.
    part('receiver');
    const graphite=material(0x16152b,.32),steel=material(0x7283a3,.78);
    const bezel=[[-7,.92],[-6,.98],[-4,1],[4,1],[6,.98],[7,.92]];
    patch(48,bezel.length-1,(u,v,i,j)=>{
      const [x,r]=bezel[j],a=u*TAU;
      const round=t=>Math.sign(t)*pow(abs(t),.19);
      return [[x,41+71*r*round(cos(a)),34*r*round(sin(a))],j===2||j===3?steel:graphite];
    });
    for(const s of [-1,1]){
      patch(48,1,(u,v)=>{
        const a=u*TAU,r=v*.92,round=t=>Math.sign(t)*pow(abs(t),.19);
        return [[7*s,41+71*r*round(cos(a)),34*r*round(sin(a))],s===1?azure:graphite];
      });
    }
    for(const [y,z] of [[-16,16],[2,16],[-7,-1]]){
      ball([-7,y,z],[3,8,8],steel,10,6);
      ball([-9,y,z],[2,6,6],jet,10,6);
      ball([-10,y-1,z+1],[1.5,2.5,2.5],azure,6,4);
    }
    pipe([1,19,34],[1,37,34],2,2,gold);
    pipe([1,42,34],[1,52,34],2,2,gold);
    ball([-8,-19,-16],[2,3.5,3.5],opal,8,5);
    // The back of the telephone hand slopes from the cuff toward a row of
    // knuckles. The index rests above the others, clear of the camera lenses.
    const gripRows=[
      [-36,137,2,0,0],[-36,133,2,13,18],[-36,125,0,20,25],[-36,114,0,23,28],
      [-35,99,-3,22,31],
      [-31,84,-6,20,34],[-30,77,-6,18,33],[-29,69,-7,19,35],
      [-29,59,-7,18,32],[-29,53,-6,18,32],[-29,47,-4,17,29],
      [-30,43,-3,17,29],[-30,35,1,15,24],[-30,29,6,12,16],[-30,25,9,0,0]
    ];
    patch(22,gripRows.length-1,(u,v,i,j)=>{
      const [x,y,z,w,h]=gripRows[j],a=TAU*(u+.25),l=roundBox(sin(a)),d=roundBox(cos(a));
      const ridge=.5+.5*cos(TAU*(y+7*l-36)/18);
      const raised=4*ridge*smooth((l+.85)/1.4)*smooth((113-y)/40)*smooth((y-25)/10);
      return [[x+d*(d<0?w+raised:w),y-4*l*min(1,h/20),z+l*h],handTint(.1+.17*(1-ridge)+.19*(1-v))];
    });
    // Flatten the pads against the two edges. A single swept mesh per
    // finger keeps the knuckles and nail beds continuous in the close-up.
    for(let i=0;i<5;i++){
      const thumb=i===4,y=[29,49,67,83][i],r=[9.3,9.8,9.2,8.1,11][i];
      const lift=[-8,-2,-1,.5][i],tip=[6,11,8,3][i];
      const points=thumb?[[-28,96,-13],[-24,76,-36],[-10,60,-44],[8,49,-40]]:
        [[-35,y+8,7],[-32,y+lift*.4,30],[-12,y-3+lift,43],[tip,y+lift,41.4]];
      const curve=t=>{
        if(t>3)return mix(points[2],points[3],t-2);
        const j=min(2,Math.floor(t)),v=t-j;
        const a=points[max(0,j-1)],b=points[j],c=points[j+1],d=points[min(3,j+2)];
        return add(mix(b,c,smooth(v)),mul(sub(mul(sub(c,a),1-v),mul(sub(d,b),v)),v*(1-v)*.5));
      };
      const axis=unit(sub(points[3],points[2]));
      patch(12,21,(u,v,a,j)=>{
        const t=j/6,p=curve(min(t,3));
        const tangent=unit(sub(curve(t+.02),curve(max(0,t-.02))));
        const along=unit(cross(tangent,[0,1,0])),out=cross(along,tangent);
        const tube=add(mul(out,roundBox(cos(TAU*u))),mul(along,roundBox(sin(TAU*u))));
        const cap=max(0,t-3)*PI,crease=cos(TAU*t);
        const width=r*(1-.28*v+.076*crease)*cos(cap);
        const point=add(add(p,mul(tube,width)),mul(axis,.75*r*sin(cap)));
        return [point,handTint(.18-.085*crease+.25*max(0,1-t))];
      });
      nail(add(points[3],mul(axis,-.41*r)),axis,[0,0,thumb?-1:1],r*.845);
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
    uniform mediump vec4 expression,eyes,mouth,tissue;
    uniform mediump float portrait,alarm;
    varying vec3 rgb,N,eye;
    varying vec4 uv,inset;
    void main(){
      vec3 point=position,relief=vec3(0.);
      inset=vec4(0.);
      uv=surface;
      if(portrait!=0.){
        vec2 local=surface.zw;
        float x=abs(local.x), y=local.y, side=sign(local.x);
        uv.zw=(local*2.+vec2(200.5,16.5))/512.;
        if(portrait<0.){
          // Use the original painting while the separate atlas decodes.
          uv.zw=vec2((543.+local.x*1.17)/1086.,y*.765/1448.);
        }
        // Pressure spreads through the sides of the jaw, beyond the
        // portrait's frontal patch, before it reaches the lower eyelids.
        if(tissue.w>0.){
          float swell=tissue.w*smoothstep(-21.,48.,point.z)*(1.-smoothstep(8.,54.,abs(y-144.)));
          point.x+=side*7.2*swell*smoothstep(15.,57.,x);
          point.z+=5.3*swell*smoothstep(11.,34.,x);
          relief.x+=side*.15*swell*smoothstep(33.,59.,x);
        }
        if(point.z>27.&&x<57.){
          float blink=expression.x, scowl=expression.y, jaw=expression.z;
          // The two sides meet through the philtrum; do not pull a centre
          // vertex in the opposite direction on either side of the seam.
          float smile=mix(mouth.x,mouth.y,smoothstep(-12.,12.,local.x)),press=mouth.z,sneer=mouth.w;
          float sweep=smoothstep(-9.,9.,local.x)*2.-1.;
          float corner=x-26.4;
          float socket=1.-smoothstep(6.,15.,abs(corner));
          float top=99.7+.022*corner*corner+.069*corner;
          float bottom=106.4-.013*corner*corner;
          float opening=max(.5,bottom-top);
          float lid=clamp((bottom-y)/opening,0.,1.);
          // The inner brow gathers toward the nose. A separate outer arch
          // carries the raised eyebrow into the horizontal forehead folds.
          float brow=(1.-smoothstep(9.,24.,abs(corner)))*(1.-smoothstep(2.,13.,abs(y-88.+.17*corner)));
          float arch=smoothstep(-13.,7.,corner);
          float tension=brow*(scowl*(.63-corner*.048)-eyes.z*(.52+.54*arch)-sweep*expression.w*(.62+.41*arch));
          float forehead=(1.-smoothstep(24.,49.,x))*(1.-smoothstep(5.,19.,abs(y-70.)));
          // The upper lid follows the pupil on the way down. The lower
          // one bunches up on the smiling side. A blink closes what remains.
          float squeeze=clamp(eyes.w+.19*max(smile,0.)+.075*sneer+.07*sweep*tissue.y,0.,.69);
          float crease=socket*(1.-smoothstep(4.,12.,abs(y-103.)));
          float pinch=mix(squeeze,1.,blink);
          float follow=eyes.y*(1.-pinch)*(.12+.51*lid);
          float wide=alarm*(1.-pinch);
          float squint=crease*(opening*pinch*(lid-mix(.41,.17,blink))+follow-5.65*wide*(lid-.34));
          float cheek=(1.-smoothstep(2.,25.,abs(x-34.)))*(1.-smoothstep(1.,26.,abs(y-128.)));
          float pad=(1.-smoothstep(0.,19.,abs(x-25.)))*(1.-smoothstep(1.,11.,abs(y-114.)));
          float jowl=(1.-smoothstep(0.,22.,abs(x-39.)))*(1.-smoothstep(4.,31.,abs(y-157.)));
          float gather=(1.-smoothstep(1.,16.,abs(x-6.)))*(1.-smoothstep(2.,13.,abs(y-91.)));
          float bunch=max(0.,smile)*.73+.29*sneer+.16*squeeze+.27*tissue.z;
          float fold=(1.-smoothstep(1.,6.,abs(x-17.-(y-145.)*.44)))*(1.-smoothstep(6.,17.,abs(y-154.)));
          float nose=(1.-smoothstep(2.,10.,abs(x-11.)))*(1.-smoothstep(3.,13.,abs(y-144.)));
          float lipLine=170.3-.025*x-.0028*x*x+.018*local.x;
          // Re-space the mesh along the lip seam for the large open mouth.
          // The central ring sits exactly between upper and lower lips.
          if(alarm>0.&&x<38.&&abs(y-170.5)<15.){
            float shift=(lipLine-170.5)*(1.-smoothstep(22.,38.,x))*
              (1.-smoothstep(3.,15.,abs(y-170.5)))*smoothstep(.1,.6,alarm);
            point.y+=shift;
            y+=shift;
            if(portrait>0.)uv.w+=shift/256.;
          }
          float seam=y-lipLine;
          float lip=1.-smoothstep(9.,26.,x);
          float cornerPull=(1.-smoothstep(1.,24.,abs(x-22.)))*(1.-smoothstep(2.,23.,abs(seam)));
          float mandible=smoothstep(169.,182.,y)*(1.-smoothstep(27.,61.,x));
          float gape=jaw*smoothstep(-1.,1.,seam)*lip*(1.-smoothstep(3.,19.,seam));
          float pout=lip*(1.-smoothstep(3.,10.,abs(seam)));
          float curl=sneer*(1.-smoothstep(6.,20.,abs(x-10.)))*(1.-smoothstep(3.,13.,abs(seam+3.)));
          point.y+=squint+3.03*tension-forehead*(eyes.z+side*smoothstep(0.,18.,x)*expression.w)*1.46
                   -cheek*bunch*3.25-nose*(1.3*sneer+.65*bunch)-fold*bunch*2.
                   +gape*7.7+mandible*jaw*3.7-cornerPull*smile*5.25
                   -pout*press*clamp(seam*.35,-1.35,1.35)-curl*1.45;
          point.x+=side*(-tension*1.8+cornerPull*(smile*2.23-press*.8)+cheek*bunch*1.1
                   +fold*bunch*1.75+nose*(sneer+.4*bunch));
          point.z+=crease*pinch+tension*1.48+cheek*bunch*2.99-fold*bunch*1.25
                   -gape*2.-mandible*(jaw*2.3-press*1.45)+cornerPull*smile*1.4+pout*press;
          // The jaw settles under its own weight. A smile first fills
          // the cheek, then displaces the fold and the loose lower lid.
          float slack=tissue.x,chew=tissue.y;
          float cheekUp=bunch*.72+.24*squeeze;
          float lower=mandible+(.61*cornerPull+.58*pout)*(1.-mandible);
          float turnLip=lip*(1.-smoothstep(1.,8.,abs(seam-3.)));
          point.y+=slack*(1.27*jowl+cheek*.62+lower*1.25)-pad*(1.8*cheekUp+.56*blink)
                  -tissue.z*(.42*cheek+.92*cornerPull)+.52*chew*sweep*lower+turnLip*.63*(slack-press);
          point.x+=chew*(mandible*1.58+.88*pout+.72*cornerPull)+sweep*(1.25*jowl*slack
                  +pad*cheekUp*.51-.87*gather*scowl+.32*nose*tissue.z);
          point.z+=slack*(.81*jowl+.58*turnLip)+pad*(.39+.9*cheekUp)+cheek*slack*.66-.88*gather*scowl;
          // Bring the key light around the rising cheek and into the crease.
          relief+=vec3(side*(x-35.)*.014,y*.014-1.806,0.)*cheek*bunch;
          relief.y+=.12*tension-.13*crease*squeeze+.058*pad*cheekUp;
          relief.x+=sweep*(.085*fold*bunch-.064*jowl*slack-.073*gather*scowl);
          if(alarm>0.){
            // Brow, upper lid and lower lid travel separately. Keep the
            // iris seated in the socket while the lids uncover it.
            point.y-=alarm*(brow*(3.4-arch*1.8)+forehead*1.17);
            point.z+=crease*(2.7*wide+.94*tissue.w)+pad*1.4*tissue.w;
            relief.y+=.027*(y-103.)*crease*wide;
            // The jaw hinges down and back. The lip corners pull later
            // than the teeth, keeping the gasp round on the way out.
            point.y+=alarm*jaw*(6.1*mandible+9.1*lip*smoothstep(-1.1,1.1,seam)+1.3*cornerPull);
            point.x+=sweep*2.6*alarm*cornerPull;
            float pull=smoothstep(13.,23.,x)*(1.-smoothstep(23.,37.,x));
            point.y+=alarm*4.6*pull*(1.-smoothstep(2.,18.,abs(seam)));
            point.z-=alarm*jaw*(1.6*mandible+.82*pout);
          }
          if(portrait>0.&&abs(corner)<16.&&y>94.&&y<112.){
            // The iris stays the same size under the lids as they narrow.
            // Darken the upper edge under the eyelashes and the tear ducts.
            vec2 iris=vec2(side*corner-eyes.x,point.y-102.65-eyes.y);
            inset.xy=vec2(454.5,56.5)+4.*iris;
            inset.z=smoothstep(-.44,1.12,min(y-top,bottom-y))*(1.-smoothstep(8.5,12.9,abs(corner)));
            inset.z*=min(1.,.54+length(eyes.xy)*.62+blink+.25*squeeze);
            inset.w=(.76-.23*lid-.19*smoothstep(5.,12.,abs(corner)))*(1.-.83*blink);
            if(alarm>0.){
              inset.xy=clamp(inset.xy-iris*wide*.49,vec2(402.,6.),vec2(506.,106.));
              inset.z=mix(inset.z,smoothstep(-.59,.7,min(y-top,bottom-y))*
                (1.-smoothstep(8.5,12.9,abs(corner))),wide);
              inset.w+=.25*wide*(.91-.31*lid);
            }
          }
          if(portrait>0.&&abs(seam)<3.&&x<26.){
            inset.xy=vec2(454.5+local.x*2.1,182.5+32.*clamp(seam,-1.,1.));
            inset.z=(1.-smoothstep(.43,1.45,abs(seam)))*smoothstep(.02,.46,jaw)*smoothstep(0.,.45,lip);
            if(alarm>0.){
              float aperture=1.-smoothstep(1.,2.2,abs(seam));
              inset.z=mix(inset.z,aperture*smoothstep(0.,.5,lip),alarm*jaw);
            }
            inset.w=.66+.26*jaw;
          }
        }
      }
      vec3 p=(bone*vec4(point,1.)).xyz;
      eye=vec3(0.,0.,distanceToEye)-p;
      float w=eye.z;
      gl_Position=vec4(p.xy*screen.xy*distanceToEye+screen.zw*w,1.16*w-1296.,w);
      rgb=albedo;
      N=mat3(bone)*(normal+relief);
    }`;
  const frag=`
    precision mediump float;
    uniform sampler2D costume;
    uniform vec3 light;
    uniform float heat, painted, pulse, portrait, alarm;
    uniform vec2 affect;
    uniform mediump vec4 tissue;
    varying vec3 rgb,N,eye;
    varying vec4 uv,inset;
    void main(){
      vec3 v=normalize(eye*.001),n=normalize(N);
      if(dot(n,v)<0.)n=-n;
      vec4 tex=texture2D(costume,uv.zw);
      if(inset.z>0.){
        vec3 detail=texture2D(costume,inset.xy/512.).rgb*inset.w;
        if(alarm>0.&&inset.y>120.){
          // Keep the upper teeth attached to the upper lip as the
          // aperture opens. The dark cavity occupies the lower half.
          float inner=smoothstep(143.,197.,inset.y);
          vec3 cavity=texture2D(costume,vec2(inset.x,145.+85.*inner)/512.).rgb;
          detail=mix(detail,cavity*(.84-.37*inner),alarm);
        }
        tex.rgb=mix(tex.rgb,detail,inset.z);
      }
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
      if(portrait>0.){
        float shade=.72*affect.x+.78*affect.y;
        vec3 keyDir=normalize(mix(light,vec3(-.69,.54,.37),affect.y));
        vec3 key=mix(vec3(1.,.92,.87),vec3(1.,.65,.36),affect.y);
        vec3 soft=mix(vec3(.71,.68,.74),vec3(.29,.2,.27),shade);
        float wrap=clamp((dot(n,keyDir)+.19)/1.19,0.,1.);
        color=col*(soft+key*(.43+.39*shade)*wrap+moon*dusk*.16);
        // Keep pores, folds and painted skin detail visible on the lit side.
        vec2 head=(uv.zw*512.-vec2(200.5,16.5))*.5;
        float skin=smoothstep(35.,69.,head.y)*(1.-smoothstep(187.,220.,head.y));
        float cheeks=1.-smoothstep(7.,39.,length(vec2(abs(head.x)-34.,head.y-133.)));
        float flush=tissue.w*min(1.,.92*skin+.39*cheeks);
        // Preserve the cornea and enamel as the blood rises in his face.
        flush*=1.-.96*inset.z;
        if(alarm>0.&&head.y<114.){
          color+=vec3(.028,.044,.065)*alarm*inset.z*smoothstep(14.,21.,length(inset.xy-vec2(454.,56.)));
        }
        color*=mix(vec3(1.),vec3(1.025,.49,.51),flush);
        color+=vec3(.051,-.008,-.009)*cheeks*(.26+tissue.z+flush);
        color=mix(color,(color-.41)*1.08+.41,skin*.71);
        if(inset.z>.29&&head.y<114.){
          float glint=1.-smoothstep(.4,2.8,length(inset.xy-vec2(450.,52.)));
          color+=vec3(.55,.57,.51)*glint*inset.z;
        }
      }
      vec3 ref=reflect(-v,n);
      float strip=pow(max(0.,1.-abs(ref.y+.24)*2.),9.);
      color+=sun*uv.x*(gleam*.83+strip*.39)+rim*(moon*.49+sun*.26)*(1.-ink*.58);
      color+=sun*pulse*(.12+rim*.32+uv.x*.19)*(1.-ink*.63);
      // The skin already carries a painted key light. Let the second
      // light wrap gently instead of putting a metal glint on the lips.
      if(uv.x<.03){
        float bounce=max(0.,dot(n,vec3(.5,-.38,.73)));
        color+=ink*(vec3(.044,.036,.039)*bounce-vec3(.019,.013,.014));
        color*=.93+.07*smoothstep(.3,.73,uv.y);
      }
      // Preserve highlight detail on hair and linen under the crown flare.
      vec3 bright=max(color-.79,vec3(0.));
      color-=bright*bright/(bright+.21)*(1.-smoothstep(.18,.45,uv.x));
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
    const u=Object.fromEntries(['bone','screen','distanceToEye','heat','painted','light','pulse','expression','affect','eyes','mouth','tissue','portrait','alarm'].map(k=>[k,loc(k)]));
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
    function layer(){
      const texture=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,texture);
      for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      return texture;
    }
    const costume=layer(),atlas=layer();
    let cloth=null,face=null;
    function upload(target,source){
      if(!source?.naturalWidth)return null;
      gl.bindTexture(gl.TEXTURE_2D,target);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
      return source;
    }
    function render(c,w,h,state,texture,portrait){
      if(gl.isContextLost())return null;
      try{
        if(texture!==cloth)cloth=upload(costume,texture);
        if(portrait!==face)face=upload(atlas,portrait);
      }catch(e){if(e.name!=='SecurityError')throw e;return null;}
      gl.bindTexture(gl.TEXTURE_2D,costume);
      const hasPaint=cloth?1:0;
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
        if(pose.receiver&&(joint.id==='hand-1'||joint.id.startsWith('finger-1.')))continue;
        if(joint.id==='head'){
          if(face)gl.bindTexture(gl.TEXTURE_2D,atlas);
          gl.uniform1f(u.portrait,face?1:-1);
          gl.uniform1f(u.alarm,state.alarm);
          gl.uniform4fv(u.expression,state.expression);
          gl.uniform2fv(u.affect,state.affect);
          gl.uniform4fv(u.eyes,state.eyes);
          gl.uniform4fv(u.mouth,state.mouth);
          gl.uniform4fv(u.tissue,state.tissue);
        }
        gl.uniformMatrix4fv(u.bone,false,pose[joint.id]);
        gl.drawElements(gl.TRIANGLES,joint.count,gl.UNSIGNED_SHORT,joint.start*2);
        if(joint.id==='head'){
          gl.bindTexture(gl.TEXTURE_2D,costume);
          gl.uniform1f(u.portrait,0);
        }
      }
      c.drawImage(canvas,0,0,w,h);
      return {triangles:indices.length/3,joints:joints.length};
    }
    // Drop the large color and depth attachments when the cartridge closes.
    return {render,park(){canvas.width=canvas.height=1;}};
  }
  // Frame at a bone's pivot, aligned along its length. A second reference
  // vector fixes the roll of the cuff while the elbow swings forward.
  function aim(a,b,A,B){
    const basis=(a,b)=>{
      const u=unit(sub(b,a)),v=unit(cross(u,[0,0,1]));
      return [u,v,cross(u,v)];
    };
    const from=basis(a,b),to=basis(A,B),m=identity();
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      m[i+j*4]=to.reduce((sum,v,k)=>sum+v[i]*from[k][j],0);
    }
    m.splice(12,3,...sub(A,transform(m,a,0)));
    return m;
  }
  function liftPhone(pose,p,skull){
    // Drive the receiver from the ear so a nod cannot separate the two.
    // Solve the two arm segments in world space, bending toward the camera.
    const out=1-clamp(p);
    const earShift=mul(sub([-79,110,4],hinge),headSize-1);
    const phone=pose.receiver=rotate(skull,[0,0,0],.36-.64*out,.39+.74*out,-.035-.18*out,
      add(earShift,[-95-118*out-34*sin(PI*p),106+248*out,4+174*out+103*sin(PI*p)]));
    const a=[-206,311,4],b=[-355,425,75],c=[-461,285,241];
    const A=transform(pose.body,a),C=transform(phone,[-36,122,1]);
    const fore=hypot(...sub(c,b)),upper=hypot(...sub(a,b)),d=hypot(...sub(C,A));
    const axis=unit(sub(C,A)),hint=transform(pose.body,[-1.15,1.24,.85],0);
    const bend=unit(cross(axis,cross(hint,axis)));
    const reach=(upper*upper-fore*fore+d*d)/(2*d);
    const B=add(add(A,mul(axis,reach)),mul(bend,Math.sqrt(max(0,upper*upper-reach*reach))));
    pose['arm-1']=aim(a,b,A,B);
    pose['fore-1']=aim(b,c,B,C);
  }
  // All times below are positions in the shot, not a free-running animation.
  // Gaze leads the turn. The mouth arrives last and holds through the cut.
  const headSize=1.055,hinge=[0,168,0];
  function facePose({t,breath,phase,grip,heat,spell,blow,beat,draw,recoil,
                        look,progress,entranceAge,quick,wind,strike,watch,still,constrict,struggle}){
    const p=still?0:clamp(progress);
    const ramp=(a,b)=>smooth((p-a)/(b-a));
    const glance=ramp(.06,.34),turn=ramp(.16,.71),brow=ramp(.23,.63),finish=ramp(.4,.84);
    const blinkAt=dt=>smooth(dt/.073)*(1-smooth((dt-.089)/.133));
    const tick=t%11.7;
    const idle=max(blinkAt(tick-2.75),blinkAt(tick-7.95),blinkAt(tick-11.14));
    const attack=quick?max(wind,strike):0,force=blow+beat;
    const anger=grip*.76+attack*.48+force*.36;
    let blink=idle*(1-max(turn,grip,attack)),scowl=.046+.041*breath+.12*heat+.13*spell+anger;
    let jaw=.08*spell+.16*recoil,arch=0,asym=.045+.04*sin(t*1.29);
    let x=0,y=.3+.25*breath,wrinkle=.08*heat+.08*spell+.25*anger;
    let left=-.23*anger,right=left,press=.67*anger,sneer=.31*force;
    let pitch=-.028+.047*sin(phase+.41)+.078*spell-.09*grip-.14*blow-.12*beat+.19*recoil;
    let yaw=.046*sin(t*.91)-.18*draw+.28*blow,roll=.026*cos(t*1.37)-.046*spell-.085*grip;
    let dark=.28*anger,amber=0,alarm=0;
    // Resting softness varies with quiet exhalation, not with head sway.
    // The left lower lid and lip are slightly slower to settle after a look.
    const exhale=smooth((.94-sin(phase-.84))*.52);
    let slack=.65+.18*exhale-.21*anger,chew=.09*sin(phase-.94),cheek=.02;
    jaw+=.031+.074*exhale;
    const settle=1-smooth((p-.82)/.18)*.38;
    const pulse=(a,b,c)=>ramp(a,b)*(1-ramp(b,c));
    if(!still&&look){
      const inquiry=pulse(.12,.37,.79),thought=pulse(.27,.63,.95);
      arch+=.25*inquiry;chew+=.36*thought-.17*finish;
      x+=.89*(ramp(.42,.48)-ramp(.60,.69));y-=.46*thought;
      jaw+=.117*inquiry-.054*thought;
      slack+=.21*inquiry-.16*thought;
      scowl-=.079*inquiry;
    }else if(!still&&!grip&&!attack&&entranceAge==null){
      // During a turn, study the party and catch a private thought. Two
      // held shifts in an eleven-second rest; most of the time he watches.
      const sweep=(a,b,c,d)=>smooth((tick-a)/(b-a))*(1-smooth((tick-c)/(d-c)));
      const notice=sweep(1.42,1.61,2.96,3.24);
      const wry=sweep(2.53,3.43,4.02,5.21),measure=sweep(6.33,6.61,8.01,8.49);
      x+=1.9*notice-1.35*measure;y+=1.36*measure+.69*notice;
      asym+=.31*sweep(1.82,2.32,3.5,4.45)-.2*measure;arch+=.16*notice;
      left+=.47*wry;right+=.086*wry;cheek+=.42*wry;
      chew+=.31*wry-.24*measure;press+=.23*measure;jaw*=1-wry*.85;
    }
    if(!still&&entranceAge!=null){
      // Down over the party, chin back as the eyes meet the camera,
      // then one corner catches. Use the downbeat, even after a seek.
      const at=(a,b)=>smooth((entranceAge-a)/(b-a));
      const lower=at(5.9,6.6)*(1-at(7.02,7.77));
      const catchEye=at(6.86,7.18)*(1-at(7.86,8.56));
      const smile=at(7.22,7.76)*(1-at(8.16,8.95));
      blink=idle*(1-at(6.25,6.6)+at(8.41,8.85));
      y+=3.1*lower-1.38*catchEye;x-=1.87*lower;
      pitch+=-.235*lower+.059*catchEye;roll+=.102*lower-.049*smile;yaw-=.095*lower;
      jaw+=.23*lower;arch+=.48*catchEye;asym+=.68*smile;
      left+=.96*smile;right+=.28*smile;cheek+=.79*smile;chew+=.32*smile;wrinkle+=.21*smile;amber=.32*smile;
    }else if(look==='bemused'){
      // The eye roll is over before the lip catches up. Keep the skull quiet.
      x-=3.1*glance-3.6*ramp(.41,.6);y+=1.72*glance-2.76*ramp(.47,.81);
      roll+=.027*turn;arch+=.28*brow;asym+=.57*pulse(.14,.49,1)-.12*finish;
      cheek+=.85*pulse(.33,.74,1)+.17*finish;chew+=.45*turn;
      left+=.97*ramp(.24,.7)*settle;right+=.32*ramp(.51,.86);
      jaw+=.11*pulse(.22,.49,.73)-.053*finish;press+=.3*finish;
    }else if(look==='caught'){
      // The eyes lock onto each new coil before the skull swings after
      // them. Slow the second turn as he realizes there is no opening.
      const notice=ramp(.006,.086),fear=ramp(.15,.29),panic=ramp(.44,.68);
      const leftLook=pulse(.002,.016,.075),rightLook=pulse(.058,.092,.21);
      const followLeft=pulse(.01,.047,.108),followRight=pulse(.085,.144,.238);
      const search=pulse(.18,.24,.34)-pulse(.31,.39,.53)+.7*pulse(.59,.67,.74);
      const scan=pulse(.15,.17,.27)-pulse(.285,.303,.42)+pulse(.51,.53,.63);
      const gasp=pulse(.185,.245,.364)+pulse(.50,.60,.731)+pulse(.75,.804,.9);
      const strain=abs(struggle),brace=pulse(.68,.702,.723)+pulse(.826,.846,.863);
      const last=ramp(.88,.947);
      alarm=clamp(.42*notice+.28*fear+.26*panic+.18*gasp+.16*last-.52*brace);
      blink=max(blink*(1-notice),.99*brace);
      x+=-4.2*leftLook+4.6*rightLook-4.1*scan+3.1*pulse(.69,.708,.817)-3.7*pulse(.82,.84,.915);
      y+=1.2*notice-2.6*fear+2.3*pulse(.40,.45,.61)+1.8*pulse(.73,.79,.82)-.58*last;
      yaw+=-.53*followLeft+.58*followRight-.37*search-.20*struggle+
           .27*pulse(.68,.74,.837)-.24*pulse(.819,.87,.934);
      pitch+=-.116*notice+.226*fear+.064*panic+.11*strain-.16*brace-.089*last;
      roll+=.117*followLeft-.143*followRight-.17*struggle+.064*panic;
      arch+=.48*notice+.42*fear+.22*panic-.49*brace;
      scowl+=.19*fear+.28*panic+.49*brace;
      asym+=.32*(followLeft-followRight)-.23*struggle+.14*panic;
      jaw+=.17*notice+.23*fear+.38*gasp-.39*brace+.18*panic+.32*last;
      left-=.14*fear+.22*panic;right-=.13*fear+.24*panic;
      wrinkle+=.23*brace-.11*fear;chew-=.39*struggle;
      slack+=.19*fear;press+=.36*brace;sneer+=.17*fear+.17*panic;
      constrict=clamp(.15*panic+.85*constrict+.072*strain);
    }else if(look==='appraise'){
      // Watch the object form below the hands. Return the eyes before
      // the chin comes back up, as in the three-quarter reference.
      blink=max(blink,blinkAt((p-.48)*1.74));
      x-=2.3*glance-2.9*ramp(.57,.83);y+=3.2*glance-4.5*ramp(.58,.82);
      pitch-=.205*turn-.096*ramp(.72,1);roll+=.11*turn;yaw-=.093*turn;
      arch+=.41*brow;asym+=.56*brow;left+=.55*finish;press+=.32*finish;
    }else if(look==='smirk'||look==='sneer'){
      const curled=look==='sneer',s=curled?-1:1;
      x-=s*(3.65*glance-1.35*ramp(.6,.85));y+=1.28*glance-2.54*ramp(.35,.69);
      pitch-=.068*turn;yaw+=s*.109*turn;roll+=s*.038*turn;
      scowl+=.13*brow;asym+=.56*s*brow*settle;arch+=.21*brow;
      wrinkle+=.15*finish;amber=curled?.39*finish:.91*finish;
      const pull=ramp(.22,.68)*(1-.16*ramp(.83,1)),reply=ramp(.49,.83);
      left+=curled?.31*reply:1.11*pull;right+=curled?.96*pull:.4*reply;
      cheek+=.71*pulse(.17,.64,1)+.21*reply;chew+=s*.29*pull;
      sneer+=curled?.8*finish:.16*finish;
      jaw+=curled?.53*finish:.085*finish;
    }else if(look==='glare'||look==='command'){
      const order=look==='command';
      x+=(order?-1.7:1.6)*glance;y+=1.54*glance-3.1*ramp(.31,.62);
      pitch-=(order?.13:.203)*turn;yaw+=(order?.13:-.21)*turn;roll-=.075*turn;
      scowl+=(order?.68:1.07)*brow;wrinkle+=.29*brow;asym-=.18*brow;
      dark+=(order?.42:.96)*finish;
      if(order){
        jaw+=.94*ramp(.38,.67)-.66*ramp(.72,.94);sneer+=.71*finish;
        left+=.31*finish;right+=.19*finish;
      }else{
        press+=.92*finish;left-=.45*finish;right-=.39*finish;
      }
    }else if(look==='sideEye'||look==='disdain'){
      const aside=look==='sideEye';
      x+=(aside?-5.4:3.35)*glance;y+=aside?.45*glance:2.32*glance;
      pitch+=(aside?-.106:.068)*turn;yaw+=(aside?.165:-.13)*turn;roll-=.064*turn;
      arch+=(aside?.46:.16)*brow;asym+=(aside?.57:-.53)*brow;
      scowl+=.32*finish;wrinkle+=.13*finish;press+=.65*finish;
      left+=(aside?.23:-.27)*finish;right+=(aside?-.16:.49)*finish;
    }
    // As the party steps up, settle the eyes on the active fighter.
    // A connected hit interrupts the look, a feint just lets it decay.
    y+=2.45*watch;pitch-=.132*watch;roll+=.043*watch;
    asym+=.37*watch;press+=.29*watch;
    // Ordinary attacks and the phase break stay readable in the wide shot.
    // Hits briefly interrupt the expression. No reaction to hitting a summon.
    y+=1.73*wind*(quick?1:0)-1.3*grip-.93*force;
    x+=quick?(quick==='status'?2.6:-1.7)*wind:0;
    pitch-=.083*attack;
    scowl+=.52*recoil;wrinkle+=.41*recoil;sneer+=.53*recoil;
    return {
      alarm,tissue:[slack,chew,cheek,constrict||0],
      rotation:[pitch,yaw,roll],
      expression:[max(blink,recoil),min(1.45,scowl),clamp(jaw),asym],
      eyes:[x,y,arch,wrinkle],mouth:[left,right,clamp(press),sneer],
      affect:[clamp(dark),amber]
    };
  }
  // All motion is evaluated from the battle clock. A paused or replayed
  // attack always has the same camera, points of contact and lighting.
  function animate(w,h,{t=0,late=false,hp=1,total=1,shot,fall=0,orbit=0,tilt=0,
                         close=0,focusY=527-427*close,cast=0,still=false,entranceAge,ascend=1,
                         expression:look,expressionAmount=0,phone=0,constrict=0,struggle=0}){
    if(still)t=0;
    const q=shot?.p||0,foe=shot?.enemy,kind=foe?shot.threat?.kind:'';
    const cue=(a,b)=>smooth((q-a)/(b-a)),pulseAt=(a,b,d)=>cue(a,b)*(1-cue(b,d));
    const wind=still?0:pulseAt(0,.39,.64),strike=still?0:pulseAt(.38,.64,1);
    const key=foe?shot.threat?.key:'',wing=key==='sweep';
    const blow=kind==='physical'&&!wing?strike:0,draw=kind==='physical'&&!wing?wind:0;
    const beat=wing?strike:0,fold=wing?wind:0;
    // The new clock is wound tight at the reveal. Open the hand, then
    // throw the hours out in a ring, settling behind the white feathers.
    const rise=still?1:ascend,grip=1-smooth((rise-.17)/.23);
    const unfurl=smooth((rise-.21)/.38)*(1-smooth((rise-.63)/.37));
    const recoil=!still&&!foe&&shot?.hit&&(!shot.target||shot.target==='boss'||shot.splash)?pulseAt(.5,.59,.97):0;
    const watch=!still&&shot&&!foe?cue(.03,.33)*(1-cue(.45,.87))*(1-recoil):0;
    const magic=kind==='magic'||kind==='status',spell=still?0:magic?(wind+strike*.74)*(kind==='status'?.64:1):cast;
    const rage=late?smooth((.55-hp/max(1,total))/.42):0;
    const heat=(late?.52:0)+rage*.48;
    // A downstroke, a long suspended crest, then the weight comes back.
    // Track the face during a push-in. Only an attack or a deliberate camera
    // move takes him off axis.
    const phase=TAU*t/4.96,breath=sin(phase-.56);
    const lift=sin(phase)+.14*cos(2*phase);
    const zoom=1+close*4+blow*.21+spell*.04;
    const scale=min(w*.95,h*.678)/1448*zoom;
    const yaw=orbit+.019*sin(.61*t)+draw*.46-blow*.16;
    const pitch=tilt-.045+.013*sin(phase-.5)-.084*blow;
    const focus=[0,focusY,0],base=identity();
    base[13]=-focus[1];
    const heave=(13-lift*79)*(1-close)**2;
    const root=rotate(base,focus,pitch,yaw,.006*sin(phase)+.055*draw-.04*recoil+.09*fold-.12*beat,
      [blow*94,heave+blow*123-recoil*60+fall*220-68*fold+99*beat,blow*334-recoil*112+183*beat]);
    const caught=!still&&look==='caught'?clamp(expressionAmount):0;
    if(!caught)struggle=0;
    const brace=abs(struggle);
    const pose={};
    pose.waist=root;
    const torso=pose.body=rotate(root,[0,536,0],.036*breath+.207*blow-.08*draw-.11*fold+.2*beat-.18*recoil+.065*heat-.071*brace,
      -.024*sin(phase-.7)+.39*draw+.19*blow-.22*fold+.26*beat+.089*struggle,.012*breath+.09*blow-.064*struggle,[0,-breath*7-12*brace,11*sin(phase+.4)]);
    pose.neck=torso;
    const face=facePose({t,breath,phase,grip,heat,spell,blow,beat,draw,recoil,
      look,progress:expressionAmount,entranceAge,quick:kind,wind,strike,watch,still,constrict,struggle});
    const skull=rotate(torso,[0,195,0],...face.rotation);
    // Scale around the jaw hinge. Preserve the phone and hand size by
    // moving their attachment with the ear in the original rigid frame.
    const head=pose.head=skull.slice();
    for(let i=0;i<12;i++)head[i]*=headSize;
    head.splice(12,3,...sub(transform(skull,hinge),transform(head,hinge,0)));
    for(const s of [-1,1]){
      const lead=s<0?1:0;
      const lag=phase-.36*s;
      const shoulder=[s*206,311,4],elbow=[s*355,425,75],wrist=[s*461,285,241];
      const sweep=lead*blow,ready=lead*draw;
      const reach=key==='fork'?lead:key==='curfew'?1-lead:0;
      const raise=spell*(key==='fork'||key==='curfew'?reach-.16:lead?.49:1);
      const point=reach*strike;
      // Lead from the elbow. The wrists follow the lift and turn the palms
      // up toward one another, gathering the orchestra on the downbeat.
      const conduct=1-clamp(ready+sweep+point+.6*grip);
      const gather=conduct*(.5+.5*sin(lag-.38));
      // One arm throws out against the first pull, then the other.
      // Both tuck toward the collar as he tries to pry the coil away.
      const catchArm=smooth((caught-.175-.052*lead)/.085);
      const pullIn=smooth((caught-.47-.076*lead)/.203);
      const fight=s*struggle;
      const reachFor=(joint,pivot,x,y,z,out,inward)=>{
        if(catchArm===0)return rotate(joint,pivot,x,y,z);
        return rotate(joint,pivot,...mix([x,y,z],mix(out,inward,pullIn),catchArm));
      };
      const arm=pose['arm'+s]=reachFor(torso,shoulder,
        .13*cos(lag)-ready*.6+sweep*.46+raise*.21-.42*point+.49*lead*(fold-beat),
        -s*(.09*sin(lag)+sweep*.95-ready*.44+.13*spell+.09*heat),
        s*(-.16*sin(lag-.62)+.09+.085*lead-raise*.76+ready*.54-sweep*.35-recoil*.22-heat*.15-.42*conduct),
        [.28-.26*fight,-s*(.08+.14*brace),s*(-.82+.48*fight)],
        [-.35-.075*fight,-s*(.69-.16*fight),s*(-.05+.17*fight)]);
      pose['plate'+s]=rotate(torso,shoulder,.07*cos(lag),-s*.13*sweep,s*(.091*sin(lag)-spell*.29-.2*sweep+.17*catchArm*fight));
      const fore=pose['fore'+s]=reachFor(arm,elbow,
        .16*sin(lag+.6)-.24*spell+.51*ready-1.05*sweep-.14*conduct,
        s*(.11*sin(t*1.63+s)+.23*spell+.24*sweep+.19*conduct),
        s*(.13*cos(lag)+.04-.23*raise-.38*ready+.07*heat+.47*point+.25*(fold-beat)+.38*conduct-.12*gather),
        [-.11-.38*fight,s*(.28-.22*brace),s*(.33+.34*fight)],
        [.60+.18*fight,s*(-.62-.13*fight),s*(-.56+.16*fight)]);
      const palm=pose['hand'+s]=reachFor(fore,wrist,
        .14+.12*sin(lag)-.12*spell+.36*sweep-.46*conduct,
        s*(.08*sin(lag+.7)-.17*spell+.21*ready-1.87*conduct-.18*gather-.86*point-.28*spell),
        s*(.12*cos(lag+.2)+.07*heat+.44*raise+1.02*conduct-.22*gather+.44*point),
        [-.08-.23*fight,-s*2.05,s*(.65+.32*fight)],
        [-1.34+.26*fight,-s*1.1,s*1.19]);
      const fist=clamp(ready+.97*sweep+grip+.48*fold+pullIn*(.28+.28*brace));
      const aimFinger=clamp(reach*(wind+.98*strike));
      fingers.forEach((bones,f)=>{
        const id='finger'+s+'.'+f;
        const close=max(fist,f===1?0:aimFinger*.92);
        const open=clamp(.58*spell+(f===1?aimFinger:0)+catchArm*(1-pullIn)*(.56+.42*brace));
        const rest=(1-open)*(1-close),relax=(.18+.066*f+.04*sin(lag)+.09*heat)*rest;
        const spread=(.077*rest+.21*open)*(1-close);
        let parent=palm;
        for(let i=0;i<3;i++){
          const [x,y,z]=bones[i];
          const bend=relax*restBend[i]+close*fistBend[i];
          const spreadAngle=i===0?(f-2.32)*(spread-.035*close):0;
          const pivot=[s*x,y,z];
          parent=pose[id+(i?'.'+i:'')]=f?
            rotate(parent,pivot,-bend,-s*.02*bend,s*spreadAngle):
            rotate(parent,pivot,-.12*close,s*(oppose[i]*close+.08*rest),s*(thumbBend[i]*close-.095*open));
        }
      });
      for(let j=0;j<3;j++){
        const at=phase-j*.49+s*.13;
        pose['fan'+s+'.'+j]=rotate(root,[s*(80-j*25),578+j*38,-54+j*41],
          .18*sin(at)-.22*spell,-s*(.23*cos(at)+.05*j-.04+heat*.22),
          s*(.144*sin(at+.62)+.097-spell*(.29+.091*j)-.09*heat+.17*blow+.14*fold-.18*beat-.23*unfurl));
      }
    }
    if(phone>0)liftPhone(pose,phone,skull);
    const stroke=phase+1.32;
    pose.spine=pose.pinion=rotate(torso,[-125,319,-119],.11*sin(stroke),-.14+.26*cos(stroke)-.24*spell+.44*beat,
      .24*sin(stroke)+.21*spell+.15*heat-.26*blow+.56*fold-.71*beat+.25*unfurl);
    for(let j=0;j<3;j++)pose['flight'+j]=rotate(pose.pinion,[-305,229,-156],.09*cos(stroke+j*.34),
      .22*sin(stroke-.7-j*.34),.074*sin(stroke-.9-j*.36)+.06*heat+(.31-.07*j)*(fold-beat));
    for(let j=0;j<2;j++)pose['orbit'+j]=rotate(root,[0,j?113:4,-284-j*22],
      (j?1:-1)*(.08+heat*.74+spell*.52)*cos(t*.9),sin(t*.85+j)*(.18+heat*.7),t*(j?.15:-.25));
    pose.crown=rotate(root,[0,-117,-206],0,0,t*.14);
    if(late)for(let j=0;j<12;j++){
      const a=j*TAU/12+t*.29,fly=sin(j*1.6+phase)*46;
      const release=smooth((rise-.22-j*.009)/.4);
      const radius=192+(308+fly+61*rage-96*spell)*release+72*sin(PI*release);
      const offset=[sin(a)*radius,75+275*release-cos(a)*radius*.96,-271+sin(a*2+t*.8)*94+rage*119];
      pose['hour'+j]=rotate(root,[0,0,0],.15*cos(a)-blow,.7*sin(t*1.7+j),a+spell*.85+rage*.39+PI*(1-release),offset);
    }
    return {pose,...face,t,scale,x:w*.5,y:h*(.405+.028*close),eye:3660-625*close,heat,pulse:spell*.8+recoil+.32*blow};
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
  function draw(c,w,h,opts,texture,portrait){
    prepare();if(!engine)return null;
    const state=animate(w,h,opts);
    const mesh=engine.render(c,w,h,state,texture,portrait);
    if(!mesh)return null;
    const project=(key,p)=>{
      const [x,y,z]=transform(state.pose[key],p),k=state.scale*state.eye/(state.eye-z);
      return [state.x+x*k,state.y+y*k,k];
    };
    return {...mesh,project};
  }
  return {draw,prepare,park(){engine?.park();}};
})();
