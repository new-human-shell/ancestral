/* The ink on a post becomes the light around the Moon. No remote images,
   WebGL or readback of the page. Only the post's own glyphs are sampled. */
'use strict';
window.FarmTotality=(()=>{
  const active=new WeakMap(),running=new Set(),tau=Math.PI*2;
  let previousSky;
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  function canvas(w,h){
    const c=document.createElement('canvas');
    c.width=Math.ceil(w);c.height=Math.ceil(h);
    return c;
  }
  function randomSource(){
    let seed=20170821;
    return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  }
  // Range supplies actual line breaks and visual positions, including RTL
  // islands, fallback font metrics and surrogate pairs. Never split a mark
  // from its base when the browser has a grapheme segmenter.
  function ink(el,box,rand){
    const scale=Math.min(1.6,Math.sqrt(240000/(box.width*box.height)));
    const mask=canvas(box.width*scale,box.height*scale);
    const g=mask.getContext('2d',{willReadFrequently:true});
    g.scale(scale,scale);g.textAlign='center';
    const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),r=document.createRange();
    const segmenter=Intl.Segmenter&&new Intl.Segmenter(undefined,{granularity:'grapheme'});
    for(let node=walk.nextNode();node;node=walk.nextNode()){
      const s=getComputedStyle(node.parentElement);
      if(s.visibility==='hidden'||s.display==='none')continue;
      g.font=s.fontStyle+' '+s.fontWeight+' '+s.fontSize+' '+s.fontFamily;
      const spans=segmenter?segmenter.segment(node.data):node.data;
      let index=0;
      for(const part of spans){
        const text=part.segment||part,start=index;
        index+=text.length;
        if(/^[\s\u200b-\u200f\u202a-\u202e\u2066-\u2069]+$/u.test(text))continue;
        r.setStart(node,start);r.setEnd(node,index);
        const rect=r.getBoundingClientRect();
        if(!rect.width)continue;
        const m=g.measureText(text),base=m.fontBoundingBoxAscent??rect.height*.78;
        g.fillText(text,rect.left-box.left+rect.width/2,rect.top-box.top+base);
      }
    }
    // A bounded reservoir lets very short posts keep individual strokes
    // while a whole paragraph costs at most 4,800 motes per frame.
    const pixels=g.getImageData(0,0,mask.width,mask.height).data,points=[];
    let count=0;
    for(let i=3;i<pixels.length;i+=4){
      if(pixels[i]<50)continue;
      count++;
      const n=count<=4800?count-1:Math.floor(rand()*count);
      if(n>=4800)continue;
      const k=i>>2;
      points[n]={x:(k%mask.width+.5)/scale,y:(Math.floor(k/mask.width)+.5)/scale};
    }
    return {points,mask,size:Math.min(1.9,Math.sqrt(Math.max(count/4800,1))/scale)};
  }

  // Synthesize a single exposure in polar coordinates. Fine strands curve
  // within broader coronal streamers, falling off into the dark sky.
  function exposure(c,cx,cy,R,rand){
    const g=c.getContext('2d'),w=c.width,h=c.height;
    const n=4096,wrap=n-1,noise=new Float32Array(n),tail=new Float32Array(n);
    const bend=new Float32Array(n),rim=new Float32Array(n);
    for(let step=1;step<=512;step*=2){
      const amp=step<4?.17:.27;
      let b=rand();
      const end=b;
      for(let i=0;i<n;i+=step){
        const a=b;b=i+step===n?end:rand();
        for(let j=0;j<step;j++)noise[i+j]+=amp*(a-.5+(b-a)*ease(j/step));
      }
    }
    for(let i=0;i<n;i++){
      const a=tau*i/n;
      tail[i]=.38+.21*Math.cos(2*a+.24)+.093*Math.sin(5*a)+.072*Math.sin(7*a+.3);
      bend[i]=45*Math.sin(2*a+.4)+23*Math.sin(5*a)+10*Math.cos(10*a);
      rim[i]=1+.16*Math.sin(3*a)+.08*Math.cos(11*a)+.45*noise[i];
    }
    const frame=g.createImageData(w,h),d=frame.data;
    for(let y=0,k=0;y<h;y++){
      const v=(y+.5-cy)/R,fade=1-ease((y/h-.78)/.23);
      for(let x=0;x<w;x++,k+=4){
        const u=(x+.5-cx)/R,dist=Math.sqrt(u*u+v*v)-1;
        d[k+3]=255;
        if(dist<0){
          const edge=ease(dist*R+1);
          // Earthshine barely reveals the darker lunar maria.
          const ix=x+y*3,iy=3*x-y;
          const a=u+.19*noise[ix&wrap],b=v+.19*noise[iy&wrap];
          const sea=Math.min(
            ((a+.34)**2+(b+.41)**2)*11,((a+.67)**2*.62+(b+.08)**2)*6,
            ((a-.25)**2+(b+.36)**2)*23,((a-.48)**2+(b+.10)**2)*15,
            ((a-.79)**2+(b+.31)**2)*54,((a+.18)**2+(b-.28)**2)*28
          );
          const albedo=2+ease((sea-.64)*1.32)*7+2*noise[(x*13+y*19)&wrap]+3*rand();
          d[k]=albedo+edge*217;d[k+1]=albedo+1+edge*232;d[k+2]=albedo+5+edge*244;
          continue;
        }
        const a=(n+Math.atan2(v,u)*n/tau)&wrap;
        const j=(a+bend[a]*dist/(.6+dist))&wrap;
        const rays=.93+noise[j]*.89+noise[(j*3)&wrap]*.24;
        const glow=1/(1+dist*6),halo=glow*glow;
        const outer=Math.exp(-dist/(tail[j]+.21))*rays;
        const B=fade*(.40*outer+rim[a]*(.8*halo+1.4*halo*halo))*(.974+rand()*.052);
        d[k]=4+224*B;d[k+1]=8+244*B;d[k+2]=20+264*B+23*fade*glow;
      }
    }
    g.putImageData(frame,0,0);
    for(let i=0;i<48;i++){
      const x=rand()*w,y=rand()*h*.87;
      if((x-cx)**2+(y-cy)**2<4*R*R)continue;
      g.globalAlpha=.16+rand()*.47;g.fillStyle='#ddeaff';
      g.fillRect(x,y,.6+rand(),.6+rand());
    }
    g.globalAlpha=1;
    // Small rose-coloured prominences on the chromosphere.
    for(const a of [1.77,1.81,2.08,3.17,4.22,5.48]){
      g.save();g.translate(cx,cy);g.rotate(a);
      const h=R*(.013+.032*rand());
      g.beginPath();g.moveTo(R,-.07*R);g.quadraticCurveTo(R+h*2,-h,R,.041*R);
      g.shadowColor='#ff3d74';g.shadowBlur=2*h;g.lineWidth=R*.011;
      g.strokeStyle='#ff7896';g.stroke();g.restore();
    }
    g.shadowBlur=0;
  }
  function diamond(g,x,y,r){
    g.save();g.translate(x,y);g.globalCompositeOperation='lighter';
    function glow(radius,stops){
      const grad=g.createRadialGradient(0,0,0,0,0,radius);
      for(const [t,color] of stops)grad.addColorStop(t,color);
      g.fillStyle=grad;g.fillRect(-radius,-radius,2*radius,2*radius);
    }
    glow(r,[[0,'#ffffff'],[.045,'#ffffff'],[.11,'#b9d9ff'],[.25,'#729dff64'],[.52,'#5f95ff24'],[1,'#5281e300']]);
    for(const angle of [-.10,Math.PI/2-.10,.68,-.89]){
      g.save();g.rotate(angle);
      const len=angle===-.10?1.14:.59;
      g.scale(len,.019);
      glow(r,[[0,'#ffffff'],[.24,'#c4e8ffb0'],[1,'#598aff00']]);
      g.restore();
    }
    g.restore();
  }
  function start(el,{onFinish}={}){
    active.get(el)?.();
    const box=el.getBoundingClientRect(),w=box.width,h=box.height;
    if(!el.isConnected||!w||!h)return ()=>{};
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const H=Math.round(Math.max(195,Math.min(360,w*.82+28)));
    const scale=Math.min(2,Math.sqrt(420000/(w*Math.max(h,H))));
    const cx=w/2,cy=(H-26)/2,R=Math.min(w,H-26)*.214;
    const original=Array.from(el.childNodes);
    const frame=document.createElement('span'),caption=document.createElement('span');
    const c=canvas(w*scale,Math.max(H,h)*scale),g=c.getContext('2d');
    const rand=randomSource();
    // Posts in a feed have the same width. Keep one shared exposure
    // instead of redoing the polar pass for every card or replay.
    const sw=Math.ceil(w*scale),sh=Math.ceil(H*scale);
    if(previousSky?.width!==sw||previousSky.height!==sh){
      previousSky=canvas(sw,sh);
      exposure(previousSky,cx*scale,cy*scale,R*scale,randomSource());
    }
    let sky=previousSky,dust=reduced?null:ink(el,box,rand);
    if(dust)for(const p of dust.points){
      // The original letters set the angles. A shared drift pulls their
      // pixels into an orbit before they settle on the solar limb.
      const u=p.x-cx,v=(p.y/h-.5)*(H-26);
      p.a=Math.atan2(v,u);p.d=Math.sqrt(u*u+v*v);
      p.delay=.10+.16*p.x/w+.06*p.y/h+.058*rand();
      p.turn=1.6+rand()*.81;
      p.rad=R*(1+Math.pow(rand(),5)*(.34+rand()));
      p.lift=R*(.04+.29*rand());p.bright=rand();
    }
    frame.style.cssText='display:block;position:relative;width:100%;overflow:hidden;line-height:0';
    c.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;image-rendering:auto;pointer-events:none';
    c.setAttribute('role','img');c.setAttribute('aria-label','A total solar eclipse');
    caption.style.cssText='position:absolute;bottom:10px;left:0;right:0;text-align:center;color:#f3f8ff;line-height:1.25;font-size:16px;letter-spacing:.025em;text-shadow:0 1px 4px #000';
    caption.textContent='self-explanatory.';
    frame.append(c,caption);el.replaceChildren(frame);
    let id=0,done=false,cancelled=false,last=0;
    function cancel(){
      if(cancelled)return;
      cancelled=true;cancelAnimationFrame(id);running.delete(finish);active.delete(el);
      if(frame.parentNode===el)el.replaceChildren(...original);
      dust=sky=null;c.width=0;
    }
    function paint(t){
      const opening=ease((t-.06)/.46),height=h+(H-h)*opening;
      frame.style.height=height+'px';caption.style.opacity=ease((t-.84)/.13);
      g.setTransform(c.width/w,0,0,c.height/height,0,0);
      g.clearRect(0,0,w,height);
      g.globalAlpha=ease(t/.12);g.fillStyle='#040814';g.fillRect(0,0,w,height);
      if(t>.41){
        g.globalAlpha=ease((t-.41)/.39);
        g.drawImage(sky,0,0,w,H);
      }
      if(dust&&t<.88){
        const tint=ease(t/.1),loosen=ease((t-.065)/.095),alpha=loosen*(1-ease((t-.69)/.19));
        const {points,size,mask}=dust;
        g.fillStyle='rgb('+(32+196*tint)+','+(52+189*tint)+','+(78+177*tint)+')';
        if(loosen<1){
          const m=mask.getContext('2d');
          m.globalCompositeOperation='source-in';m.fillStyle=g.fillStyle;m.fillRect(0,0,w,h);
          g.globalAlpha=1-loosen;
          g.drawImage(mask,0,0,w,height);
        }
        if(!alpha)return;
        for(const p of points){
          const f=ease((t-p.delay)/.48),arc=f*(1-f)*4;
          const a=p.a+p.turn*f,rad=p.d+(p.rad-p.d)*f*(2-f)+p.lift*arc;
          const x=cx+Math.cos(a)*rad;
          const y=(cy+Math.sin(a)*rad)*(height/(H-26))*(1-26*f/H);
          const s=size*(1+.5*arc+.34*f);
          g.globalAlpha=alpha*(1-arc*.52*(1-p.bright));
          g.fillRect(x-s/2,y-s/2,s,s);
        }
      }
      if(t>.65){
        const flash=ease((t-.65)/.16);
        g.globalAlpha=flash;
        diamond(g,cx+Math.cos(-.57)*R,cy+Math.sin(-.57)*R,R*(.82+.44*(1-ease((t-.81)/.16))));
      }
      g.globalAlpha=1;
    }
    function detached(){return !el.isConnected||frame.parentNode!==el;}
    function finish(){
      if(done||cancelled)return;
      if(detached())return cancel();
      done=true;running.delete(finish);cancelAnimationFrame(id);
      paint(1);dust=sky=null;
      // Keep the Moon round when the phone rotates after the animation.
      if(CSS.supports('aspect-ratio','1 / 1')){
        frame.style.aspectRatio=w+' / '+H;frame.style.height='auto';
      }
      if(typeof onFinish==='function')onFinish();
    }
    const t0=performance.now();
    function step(now){
      if(detached())return cancel();
      if(now-t0>=5000)return finish();
      if(now-last>=25){paint((now-t0)/5000);last=now;}
      id=requestAnimationFrame(step);
    }
    active.set(el,cancel);
    if(reduced)queueMicrotask(finish);
    else{
      if(running.size>=2)running.values().next().value();
      running.add(finish);
      paint(0);id=requestAnimationFrame(step);
    }
    return cancel;
  }
  return {start};
})();
