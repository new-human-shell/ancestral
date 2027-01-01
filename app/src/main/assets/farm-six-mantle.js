/* A close shot of the Sower. All parts share the depth buffer. The swept
   feathers, gold pin, slit pupils and steel glove follow the field sprites. */
'use strict';
window.FarmSixMantle=(()=>{
  const {min,max,sin,cos,PI,hypot,round}=Math;
  const ease=v=>(v=max(0,min(1,v)),v*v*(3-2*v));
  const vertex=`
    attribute vec3 p,n,color;
    attribute vec2 material;
    uniform vec4 camera,pose;
    uniform vec4 action;
    uniform float t;
    varying vec3 N,C;
    varying float shine;
    mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    void main(){
      vec3 v=p,m=n;
      float group=material.x;
      C=color;shine=material.y;
      if(group>0.5 && group<6.5){
        if(group==2.)v.y*=pose.y;
        if(group==3.)v.y-=pose.z*smoothstep(0.,5.,v.x);
        if(group==4.)v.y+=action.w;
        if(group==5.)v.y+=sin(t*2.8+v.x*.16)*max(0.,-v.x-15.)*.065;
        if(group==6.)v.x+=sin(t*3.3)*max(0.,v.y-3.)*.12;
        v.yz=spin(pose.w)*v.yz;m.yz=spin(pose.w)*m.yz;
        v.xz=spin(pose.x)*v.xz;m.xz=spin(pose.x)*m.xz;
        v.y+=.52*sin(t*1.85);
      }else if(group>6.5){
        float f=group>7.5?clamp(1.-(v.y-8.)/25.,0.,1.):1.;
        float a=action.z*f;
        v.xy=spin(a)*v.xy;m.xy=spin(a)*m.xy;
        v+=vec3(-27.+action.x*f,36.+action.y*f+max(0.,action.y-6.)*(1.-f),27.);
      }else{
        v.y+=.46*sin(t*1.85-.5)*clamp((82.-p.y)*.02,0.,1.);
      }
      N=m;
      gl_Position=vec4(camera.xy+vec2(1.,-1.)*camera.zw*v.xy*144./(144.-v.z),-v.z/95.,1.);
    }`;
  const fragment=`
    precision mediump float;
    varying vec3 N,C;
    varying float shine;
    void main(){
      vec3 a=normalize(N);
      float d=dot(a,normalize(vec3(-.66,-.65,.54)));
      vec3 l=vec3(.31,.32,.48)+max(d,0.)*vec3(.94,.81,.66);
      float edge=pow(1.-abs(a.z),2.);
      vec3 rim=edge*mix(vec3(.28,.34,.54),vec3(1.,.57,.26),smoothstep(-.8,.84,a.x-.55*a.y));
      float glint=pow(max(dot(a,normalize(vec3(-.38,-.38,.92))),0.),19.);
      vec3 lit=C*l+rim*.84+vec3(.97,.83,.72)*glint*shine;
      gl_FragColor=vec4(shine>1.?C:lit,1.);
    }`;
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const norm=a=>{const k=hypot(...a)||1;return a.map(v=>v/k);};
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  function model(){
    const data=[],idx=[];
    let part=0;
    const ink=0x100e21,raven=0x17172d,plume=0x312d55,fold=0x4d507a,steel=0x8c9bc8,
      gold=0xe39638,light=0xffdb7c,skin=0xaebae1,shade=0x7381aa;
    function mesh(rows,sides,col,shine,fn){
      const start=data.length/11;
      const r=(col>>16)/255,g=(col>>8&255)/255,b=(col&255)/255;
      for(let j=0;j<=rows;j++)for(let i=0;i<sides;i++){
        const u=i/sides*PI*2,v=j/rows;
        const pos=fn(u,v);
        const dx=sub(fn(u+.003,v),fn(u-.003,v));
        const dy=sub(fn(u,min(1,v+.002)),fn(u,max(0,v-.002)));
        let n=norm(cross(dx,dy));
        const radial=sub(pos,fn(u+PI,v));
        if(radial.reduce((s,x,k)=>s+x*n[k],0)<0)n=n.map(a=>-a);
        data.push(...pos,...n,r,g,b,part,shine);
        if(j===rows)continue;
        const a=start+j*sides+i,z=start+j*sides+(i+1)%sides;
        idx.push(a,z,a+sides,z,z+sides,a+sides);
      }
    }
    function ball(x,y,z,w,h,d,col,shine=.1,angle=0){
      mesh(10,16,col,shine,(a,v)=>{
        const f=sin(PI*v),X=w*cos(a)*f,Y=-h*cos(PI*v);
        return [x+X*cos(angle)-Y*sin(angle),y+X*sin(angle)+Y*cos(angle),z+d*sin(a)*f];
      });
    }
    // Sweep a tapered elliptical profile along the curve, keeping the
    // cross section normal to its tangent even at the curled tips.
    function ribbon(points,col,shine=.14,flatten=1,steps=12){
      const at=f=>{
        const g=1-f;
        return points[0].map((a,i)=>a*g*g*g+3*g*f*(g*points[1][i]+f*points[2][i])+f*f*f*points[3][i]);
      };
      const axis=Math.abs(points[3][2]-points[0][2])>12?[0,1,0]:[0,0,1];
      mesh(steps,9,col,shine,(a,f)=>{
        const p=at(f),t=norm(sub(at(f+.001),at(f-.001)));
        const u=norm(cross(t,axis)),v=cross(t,u);
        return [0,1,2].map(i=>p[i]+p[3]*(u[i]*cos(a)+v[i]*sin(a)*flatten));
      });
    }
    // Black silk, the near shoulder, and the crossed collar of the mantle.
    ball(8,64,-9,42,48,23,raven,.05,-.17);
    ball(0,23,-3,9,19,11,plume);
    ball(-10,46,-14,25,24,15,raven);
    ball(26,44,0,19,24,16,raven,.14,-.43);
    for(let i=0;i<13;i++){
      const x=-25+5*i,z=6+11*sin(PI*i/13);
      ribbon([[x,23,-1,6],[x-2,32,z,6],[x+9,53,z-3,9],[x*1.68+18,116,z-7,10]],i%3===1?plume:raven,.07,.52);
    }
    for(let i=0;i<4;i++){
      const y=20+i*4;
      ribbon([[-21,y,1,5],[-16,y+12,13,6],[2,y+14,20,4],[29,y,6,.1]],i%2?plume:ink,.09,.62);
      ribbon([[35,y+7,-2,2],[20,y-11,12,10],[5,y+18,23,6],[-18,y+11,18,.2]],i%2?ink:plume,.15,.48);
    }
    for(const [k,c] of [[0,gold],[1.4,light],[3.3,steel]]){
      ribbon([[35,29+k,4,.12],[26,23+k,15,.94],[4,44+k,27,.64],[-16,43+k,19,.15]],c,.62);
    }
    for(const side of [-1,1]){
      ribbon([[3,47,25,1],[7*side,44,25,3],[10*side,45,24,2.3],[14*side,38,23,0]],gold,.7,.4);
      ribbon([[4,47,25,1],[7*side,48,25,2],[11*side,48,24,1],[16*side,43,23,0]],light,.5,.6);
    }
    ball(2,48,25,3.7,4.8,1.8,gold,.65);
    ball(2,48,26.2,2.4,3.4,1.2,0x27788d,.93);
    // A narrow jaw, hollow temples, and a high bridge cut from the same
    // shell. Pulling the sockets in leaves room for the luminous eyes.
    part=1;
    ball(0,-3,-4,16,19,16,ink);
    mesh(36,52,skin,.14,(a,v)=>{
      const y=20.1-38.2*v,f=sin(PI*v)**.48;
      const x=15.2*f*cos(a)*(1-.22*ease((y-3)/13));
      let z=14*f*sin(a);
      if(z>0){
        const bump=(u,b,w,h)=>Math.exp(-(((Math.abs(x)-u)/w)**2+((y-b)/h)**2));
        z+=2.45*bump(0,5,2.33,3.3)+.9*bump(0,1,1.9,4)+.46*bump(8,5,4,3)
           -2.6*bump(6,0,5,3)+1.1*bump(4,10,6,3)+1.5*bump(0,16,6,3.6);
      }
      return [x,y,z];
    });
    for(const s of [-1,1]){
      ball(s*14,2,0,2.8,5.1,2,shade,.13,s*.3);
      ball(s*14.6,2,1.4,1.4,3,1,plume);
      part=3;
      ribbon([[1.5*s,-3,14,.14],[6*s,-5,15,1.9],[10*s,-7,11,1.36],[13*s,-4,7,.1]],ink);
      part=1;
      ball(6.3*s,0,11.5,5,4,2.2,ink,.08,-s*.16);
      part=2;
      ball(6.25*s,0,12.7,3.46,2.6,1.67,0xffbf32,2);
      ball(6.25*s,-.38,13.2,3,2.19,1.38,0xffea77,2);
      ball(6.25*s,0,14.41,.8,2.45,.52,ink);
      ball(6.25*s-.95,-1.22,14.54,.68,.66,.35,0xfffee5,2);
      part=1;
      ball(1.37*s,5.85,14.2,1.14,.71,1.04,steel);
      ball(1.36*s,6.23,15,.57,.22,.3,plume);
      ribbon([[3*s,3.4,13.8,.12],[5*s,5.1,13.3,.52],[9*s,4.3,12,.43],[12*s,2,9,.03]],fold);
    }
    // A restrained version of the Sower's dark, serrated smile.
    ball(0,10.68,12.18,5.33,.79,1.46,ink);
    for(let i=-4;i<=4;i++){
      const k=i*.88;
      ball(k,10.51-.006*k*k,13.49-k*k*.044,.56,i%2?.15:.23,.23,0xc6aa90,.02);
    }
    part=4;
    ball(0,11.09,12.4,4.64,.53,1.12,fold);
    ball(0,11.72,12,4.04,.77,1.2,steel);
    part=5;
    for(let i=0;i<22;i++){
      const f=i/21,back=i%2===0,x=15-f*31;
      const z=back?1:8+5*sin(PI*f),tip=-43-15*sin(f*3+1);
      const y=-24+f*47;
      const path=[[x,-9-f*2,z,2.4],[x+2,-24+f*7,z+4,8],[-23,y+15*sin(i*1.4),z,6],[tip,y+4*sin(i*2.7),-7,.02]];
      ribbon(path,[raven,ink,plume,ink][i%4],.2,.71,18);
      ribbon(path.map(([x,y,z],j)=>[x,y-1.8,z+[1.5,5,3.8,0][j],[.1,.79,.51,.01][j]]),i%3?fold:steel,.31,.6);
    }
    for(const s of [-1,1]){
      ribbon([[13*s,-14,4,2],[13*s,-6,8,5.3],[15*s,4,6,2],[10*s,12,6,.1]],ink,.16);
    }
    ribbon([[15,-12,5,2],[9,-22,15,8],[-4,-13,17,4],[-1,-5,15,.1]],raven,.21);
    part=6;
    ribbon([[15,4,3,.37],[15,8,3,.32],[15,12,3,.27],[15,14,3,.2]],gold,.8);
    ball(15,14,3,1.6,2.65,1.5,0x79efff,.98);
    // A blue-grey glove viewed from the thumb side. The four fingertips
    // turn back into the palm at slightly different heights.
    part=8;
    ribbon([[0,5,0,4.8],[-1,13,0,7],[2,28,-5,10],[10,45,-12,11]],raven,.15);
    part=7;
    for(const [y,r,c] of [[10,6.9,gold],[9,7.1,fold],[7.4,6.7,steel],[6.5,6.5,gold]]){
      ball(0,y,0,r,1.4,r,c,.59);
    }
    ball(0,0,0,6.1,8,4.9,shade);
    for(let i=0;i<4;i++){
      const y=-5.7+i*3,r=1.7-i*.09,x=-4.6+i*.39;
      ribbon([[x,y,-2,r],[x-4,y-.5,5,r*1.22],[x+1,y-1,8,r],[1+i*.34,y-.6,5,r*.76]],i%2?steel:skin,.23,1);
      ball(1+i*.34,y-.6,5,r*.76,r*.78,r*.84,steel);
    }
    ribbon([[4,4,0,2.9],[7,-2,4,3.5],[3,-8.8,8,2.2],[-.4,-5.5,8.6,1.74]],skin,.26);
    ball(-.4,-5.5,8.6,1.73,1.74,1.74,skin);
    return {data:new Float32Array(data),idx:new Uint16Array(idx)};
  }
  function build(){
    const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:true,antialias:true});
    if(!gl)return null;
    const program=gl.createProgram();
    for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))return null;
      gl.attachShader(program,s);gl.deleteShader(s);
    }
    gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
    gl.useProgram(program);
    const {data,idx}=model();
    for(const [type,array] of [[gl.ARRAY_BUFFER,data],[gl.ELEMENT_ARRAY_BUFFER,idx]]){
      gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,array,gl.STATIC_DRAW);
    }
    for(const [name,n,at] of [['p',3,0],['n',3,3],['color',3,6],['material',2,9]]){
      const i=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,4*at);
    }
    const loc=name=>gl.getUniformLocation(program,name);
    const camera=loc('camera'),pose=loc('pose'),action=loc('action'),time=loc('t');
    gl.enable(gl.DEPTH_TEST);
    canvas.addEventListener('webglcontextlost',()=>{paint=null;});
    return (c,w,h,t)=>{
      const q=min(2,Math.sqrt(890000/(w*h)));
      if(canvas.width!==round(w*q)||canvas.height!==round(h*q)){
        canvas.width=round(w*q);canvas.height=round(h*q);
      }
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const u=min(w/100,h/110)*(1+.043*ease(t/3.5));
      gl.uniform4f(camera,.18,.34,2*u/w,2*u/h);
      gl.uniform1f(time,t);
      const bump=(a,b,k)=>ease((t-a)/k)*(1-ease((t-b)/k));
      const blink=bump(1.82,1.91,.091)+bump(4.75,4.84,.1);
      const look=ease((t-1.42)/.86),shrug=bump(3.97,4.62,.39);
      gl.uniform4f(pose,.74-.42*look,.073+.927*(1-blink),1.13*look,.12+.17*bump(.39,1.31,.37)-.18*look);
      const lift=bump(.42,1.48,.4),flick=bump(.69,.85,.16)+.82*bump(1.09,1.23,.16);
      const speak=bump(.15,.34,.17)+bump(.53,.66,.15)+bump(.86,1,.16)+shrug;
      gl.uniform4f(action,.5+2*lift-1.85*flick,6-7*lift-4.3*flick+57*ease((t-2.53)/1.24),
        -.26-.15*flick+.18*lift+.12*shrug,.89*speak);
      gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
      c.drawImage(canvas,0,0,w,h);
    };
  }
  let paint;
  function draw(c,w,h,{t=0,still=false}={}){
    if(still)t=2.2;
    if(paint===undefined)paint=build();
    if(paint)paint(c,w,h,t);
    else FarmSixArt.draw(c,'cloud',w*.51,h*.83,t,{scale:min(w,h)/101,glance:1,face:'left',reveal:1});
  }
  return {draw};
})();
