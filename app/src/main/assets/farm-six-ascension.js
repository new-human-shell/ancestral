/* A separate high-resolution exposure for the last minute before six.
   The village keeps its usual backing store, coordinate system and controls. */
'use strict';
window.FarmSixAscension=(()=>{
  const {sin,cos,min,max,PI,hypot,round,abs}=Math,TAU=PI*2;
  const sat=n=>max(0,min(1,n)),ease=n=>{const v=sat(n);return v*v*(3-2*v);};
  const art={};
  function preload(){
    for(const id of ['heavens','regent','caller','gurion','regentFace']){
      if(art[id])continue;
      const image=art[id]=new Image();
      image.src=id==='regentFace'?'art/regent-face.webp':'art/side-b-'+id+'.webp';
      image.decode?.().catch(()=>{});
    }
  }
  const ready=id=>art[id]?.complete&&art[id].naturalWidth;
  const white='#fffadc',gold='#ffce70',night='#0b0a21',ice='#a7efff';
  function rect(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h);}
  function blend(g,...colors){colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;}
  function glow(c,x,y,r,color){
    rect(c,x-r,y-r,r*2,r*2,blend(c.createRadialGradient(x,y,0,x,y,r),color,color.slice(0,7)+'00'));
  }
  function line(c,x,y,u,v,f,w=1){
    c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function oval(c,x,y,w,h,f,b=0){
    c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);
    if(b){c.strokeStyle=f;c.lineWidth=b;c.stroke();}else{c.fillStyle=f;c.fill();}
  }
  function star(c,x,y,r,color=white){
    c.save();c.translate(x,y);c.fillStyle=color;c.beginPath();
    for(let i=0;i<8;i++){
      const a=PI*i/4,k=i%2?.16*r:r;
      c.lineTo(cos(a)*k,sin(a)*k*1.4);
    }
    c.closePath();c.fill();c.restore();
  }
  function label(c,words,x,y,size,color=white,width=330){
    c.textAlign='center';c.textBaseline='middle';c.font=size+'px "Ancestral Pixel",monospace';
    c.fillStyle=night;c.fillText(words,x,y+1,width);
    c.fillStyle=color;c.fillText(words,x,y,width);
  }
  // Tiny block glyphs for the three consonants, including final nun.
  const ntn=['0110','0010','0010','0010','0010','0010','0010','0010','0010'],
    tav=['111111','011001','011001','011001','011001','111001','111001'],
    nun=['0111','0011','0011','0011','0011','1111','1111'];
  function hebrew(c,x,y,size,color=white){
    for(const glyph of [ntn,tav,nun]){
      glyph.forEach((row,i)=>[...row].forEach((v,j)=>{if(v==='1')rect(c,x+size*j,y+i*size,size,size,color);}));
      x+=size*(glyph[0].length+1);
    }
  }
  function speech(p){
    const [start,end]=p.textContent.split('נתן');
    if(end===undefined)return;
    const elm=document.createElement('bdi');
    elm.className='six-ntn';elm.dir='rtl';elm.textContent='נתן';
    p.replaceChildren(start,elm,end);
  }
  // The original layout is wider than the safe area in short landscape.
  // Draw to the visible portion only. Never resize the cartridge's own canvas.
  // Reserve space for the outermost hero even in short landscape arenas.
  // Rendering, projectiles and touch selection share this same geometry.
  function reinforcement(w,h){
    const head=min(h*.929,h-24)-min(w,h)*.063-32*min(w/251,h/189);
    return {feet:min(h*.78,head),high:min(h*.41,w*.345),offset:min(w*.365,h*.67)};
  }
  function stage(base,hero,recordings=[]){
    // The faces turn up in the order the player found them.
    const takes=[...new Set([...recordings,'jarrod','ramya','mei','luna','gpt','yhwh','jason','judy'])].slice(0,8);
    preload();
    window.FarmSixRegent?.prepare();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const main=base.canvas,host=main.closest('.six-display'),layer=document.createElement('canvas');
    layer.className='six-cinema';layer.setAttribute('aria-hidden','true');
    const lens=layer.getContext('2d',{alpha:false});
    const cartridge=main.closest('.six-game[data-screen]');

    function frame(d,paint){
      const {width:W,height:h,sixLeft:left=0}=d.canvas;
      const w=min(W,352+left*2);
      let c=d;
      if(host&&main===d.canvas){
        if(layer.parentNode!==host)host.append(layer);
        const ratio=min(3,max(1,(devicePixelRatio||1)*host.clientWidth/W),Math.sqrt(1200000/(W*h)));
        const scale=reduced?min(1.5,ratio):ratio;
        const bw=round(W*scale),bh=round(h*scale);
        if(layer.width!==bw||layer.height!==bh){layer.width=bw;layer.height=bh;}
        c=lens;c.save();c.setTransform(bw/W,0,0,bh/h,0,0);
      }else{c.save();c.resetTransform();}
      rect(c,0,0,W,h,night);
      c.imageSmoothingEnabled=true;
      paint(c,w,h);
      c.restore();
      // The live cartridge snapshots this layer directly when saving.
      // A second full-size canvas copy per frame stalls some phones.
      if(c!==d&&!cartridge){
        d.save();d.resetTransform();d.drawImage(layer,0,0,W,h);d.restore();
      }
    }
    function sky(c,w,h,t,late){
      const cx=w*.5,cy=h*.43,r=hypot(w,h*1.15)*.513;
      if(ready('heavens')){
        c.save();c.translate(cx,cy);c.rotate(t*(late?-.071:.049));
        c.drawImage(art.heavens,-r,-r,r*2,r*2);c.restore();
      }else glow(c,cx,cy,r,'#78459b');
      rect(c,0,0,w,h,late?'#820a32a0':'#17145030');
      if(late){
        glow(c,cx,cy,h*.62,'#ed412c9a');
        for(let i=0;i<17;i++){
          const a=TAU*i/17-t*.07;
          const g=blend(c.createLinearGradient(cx,cy,cx+cos(a)*r,cy+sin(a)*r),'#fde2b766','#fba47a00');
          line(c,cx,cy,cx+cos(a)*r,cy+sin(a)*r,g,i%2?1:4);
        }
      }
      rect(c,0,0,w,h,blend(c.createLinearGradient(0,0,0,h),'#0a061fbc','#26236200','#390f4714','#100d28c9'));
      for(let i=0;i<68;i++){
        const v=(.038*t+((i*37)%79)/79)%1,a=2.4*i+t*.13;
        const x=cx+r*v*cos(a),y=cy+r*v*sin(a);
        if(i%8===0)star(c,x,y,1.8+1.2*sin(i+t*3));
        else rect(c,x,y,1.4*v,.8+v*1.7,i%2?white:ice);
      }
    }
    function arc(c,r,t,n,light){
      c.save();c.rotate(t);
      const brass=blend(c.createLinearGradient(-r,r,r,-r),'#823011','#ffcd60','#fffedc','#ffb245','#fff9b7');
      oval(c,0,0,r,r,'#ff8a3880',6);
      oval(c,0,0,r,r,brass,2.9);oval(c,0,0,r-2,r-2,'#fff7c3',.8);
      for(let i=0;i<n;i++){
        c.rotate(TAU/n);rect(c,-.6,r-5,1.2,5,brass);
        if(i%6===0){star(c,0,r,4,light);glow(c,0,r,10,'#ffdc73a0');}
      }
      c.restore();
    }
    // A single foreshortened black wing. Three overlapping ranks, each
    // feather modelled with a central rib and two differently lit vanes.
    function wing(c,x,y,s,t,power){
      c.save();c.translate(x,y);c.scale(s,s);c.rotate(.15+.08*sin(t*1.65)+power*.25);
      for(let row=0;row<3;row++){
        for(let i=0;i<16;i++){
          const k=i/15,u=-20-64*k,v=-12-42*k+row*4;
          const tx=u-(55+110*k)*(1-row*.24),ty=v+(72-153*k)*(1-row*.25)+sin(t*2-4*k)*(3+8*k);
          const mx=(u+tx)/2-7,my=(v+ty)/2+6;
          c.beginPath();c.moveTo(u+18,v-6);c.quadraticCurveTo(mx,my-22,tx,ty);
          c.quadraticCurveTo(mx,my+14,u+20,v+8);c.closePath();
          c.fillStyle=blend(c.createLinearGradient(mx,my-13,mx,my+10),'#9381bb','#3a204b','#100b25','#291238');
          c.fill();c.strokeStyle=k>.91?'#ffbd69':'#140b23';c.lineWidth=1;c.stroke();
          line(c,u,v,tx,ty,row===2?'#a6567377':'#69599d99',.7);
        }
      }
      line(c,0,0,-92,-59,'#623125',8);line(c,0,-3,-92,-62,gold,2);
      c.restore();
    }
    function platform(c,w,h,t,late){
      const y=h*.865,unit=min(w,h*.94);
      glow(c,w/2,y-8,unit*.42,late?'#ffd58888':'#e7ddff8c');
      const radius=unit*1.09;
      oval(c,w/2,y+unit*.25,radius,unit*.32,'#f7e6ff');
      oval(c,w/2,y+unit*.25,radius,unit*.315,blend(c.createLinearGradient(0,y-unit*.065,0,h),'#ba8fda','#534a94','#282050','#100e24'));
      for(let i=-11;i<=11;i++)line(c,w/2+i*unit*.047,y-unit*.064,w/2+i*unit*.178,h,'#eee0ff33',.8);
      for(let i=0;i<4;i++)oval(c,w/2,y+unit*.064,unit*(.28+.155*i),unit*(.041+.022*i),i%2?'#ffdeb588':'#d5c6ff68',1.1);
      for(let i=0;i<24;i++){
        const a=t*.17+i*TAU/24;
        star(c,w/2+cos(a)*unit*.59,y+unit*(.064+.085*sin(a)),1.5,white);
      }
    }
    function drawActor(c,id,x,y,t,scale,pose='idle',face='up',glimpse=false,progress){
      c.save();c.imageSmoothingEnabled=false;c.translate(round(x),round(y));c.scale(scale,scale);
      const cloud=id==='yhwh'&&pose!=='cast'&&pose!=='attack';
      hero(c,id,0,0,t,{face,pose,glimpse,progress,look:cloud?'cloud':id==='brian'?'high':'plain'});c.restore();
    }
    // Drag on the arena to inspect the same rig used for the entrance and
    // summons. Let taps pass through for normal targeting and dialogue.
    let drag,orbit=0,tilt=0,inspectable=false;
    function grab(e){
      swallow=false;
      if(!inspectable||!e.isPrimary||e.button!==0||e.target!==main)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,orbit,tilt};
      main.setPointerCapture?.(e.pointerId);
    }
    function spin(e){
      if(drag?.id!==e.pointerId)return;
      const box=main.getBoundingClientRect();
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.moved&&abs(dx)+abs(dy)<7)return;
      drag.moved=true;
      orbit=drag.orbit+dx*TAU/max(1,box.width);
      tilt=min(.52,max(-.52,drag.tilt-dy*2/max(1,box.height)));
    }
    let swallow=false;
    function release(e){
      if(drag?.id!==e.pointerId)return;
      swallow=!!drag.moved;drag=null;
    }
    function tap(e){
      if(!swallow)return;
      swallow=false;e.stopImmediatePropagation();
    }
    const events={pointerdown:grab,pointermove:spin,pointerup:release,pointercancel:release,click:tap};
    for(const [event,fn] of Object.entries(events))main.addEventListener(event,fn,true);
    // The light stays on the moving tip of the diadem. As the camera
    // retreats, the longest rays trace the twelve marks of the clock.
    function corona(c,x,y,k,late,flare=0){
      glow(c,x,y,128*k,late?'#ff8b33a0':'#ffc56890');star(c,x,y,24*k);
      if(!flare)return;
      c.save();c.translate(x,y);c.scale(k,k);c.globalAlpha*=flare;
      glow(c,0,0,270,late?'#ff9049b3':'#ffcb5899');
      for(let i=0;i<12;i++){
        const len=(i%3?130:280)*(.4+.6*flare);
        c.fillStyle=blend(c.createLinearGradient(0,0,0,-len),white,gold+'8a','#ffd98200');
        c.beginPath();c.moveTo(-10,0);c.lineTo(0,-len);c.lineTo(10,0);c.fill();
        c.rotate(PI/6);
      }
      star(c,0,0,62+34*flare);
      const strip=blend(c.createLinearGradient(-650,0,650,0),'#ff914700',gold,white,gold,'#ff914700');
      oval(c,0,0,650,4,strip);c.restore();
    }
    function body(c,w,h,options,fade=0){
      if(!ready('regent'))return;
      const {late,t}=options;
      c.save();c.globalAlpha*=1-fade;
      const model=window.FarmSixRegent?.draw(c,w,h,options,art.regent,art.regentFace);
      if(model){
        const {project}=model;
        c.save();c.globalCompositeOperation='lighter';
        corona(c,...project('crown',[0,-117,-206]),late,options.flare);
        const power=options.cast||0;
        const [ex,ey,ek]=project('head',[0,103,84]);
        // Keep the hand lights at the hand, even when the lens is close
        // enough that their outer sparks would otherwise cross his pupils.
        const clear=(x,y)=>ease((hypot(x-ex,(y-ey)*.88)/ek-61)/43);
        const key=options.shot?.enemy&&options.shot.threat.key;
        for(const s of [-1,1]){
          if(s===-1&&options.phone>0)continue;
          const [ax,ay,scale]=project('hand'+s,[s*441,167,312]);
          const lit=key==='fork'?s<0:key==='curfew'?s>0:true;
          const r=scale*(44+95*power*lit+11*cos(3*t+s));
          const light=late?'#ff552e':'#63c2ff';
          const size=min(r,max(1,hypot(ax-ex,ay-ey)-ek*42));
          glow(c,ax,ay,size,light+'9a');star(c,ax,ay,size*.23,white);
          if(lit&&power>.06)for(let i=0;i<9;i++){
            const a=i*2.4+t*3,b=r*(1.29-.075*i);
            const x=ax+cos(a)*b,y=ay+sin(a)*b*.72;
            star(c,x,y,r*.075*clear(x,y),i%2?gold:ice);
          }
        }
        c.restore();
      }
      c.restore();return model;
    }
    // Each projected object gets a matching reaction. The two shots of
    // Chain of Custody have different targets, the shipment and the caller.
    const looks={proxy:'appraise',idf:'command',mossad:'sideEye',theft:'sneer',
      goyslop:'disdain',chains:'appraise',bailiff:'disdain',typesetter:'appraise',
      necromancy:'smirk',samson:'glare',mowing:'bemused'};
    function drawCast(c,w,h,key,p,scene){
      const samson=key==='samson';
      const q=samson?sat((p-.68)/.07):sat(p/.23);
      const direction=['mossad','theft','academic','bailiff','chains'].includes(key)?1:-1;
      // On Samson, look through the rings from behind for one second.
      // Cut on the raised hand. Other spells push in on the same axis
      // as their token, leaving the opposite side clear for the face.
      const push=samson?ease((p-.71)/.04):ease(q);
      const opts={hp:scene.hp,total:scene.total,late:scene.late||samson,still:reduced,
        t:reduced?0:scene.time,close:.26,cast:0};
      if(!reduced){
        opts.cast=ease(q/.68)*(1-.4*ease((q-.77)/.23));
        opts.flare=ease((q-.33)/.4);
        if(samson&&p<.71){
          const reverse=ease((p-.68)/.03);
          opts.close=.23-.12*reverse;
          opts.orbit=PI+.36-.24*reverse;
          opts.tilt=.21;
        }else{
          opts.close=samson?.35+.26*push:.39*push;
          opts.orbit=samson?-.12*(1-push):direction*.49*push;
          opts.tilt=-.12*push;
        }
      }
      // Start on the exact idle framing, then keep the eyes below the
      // invocation banner even in short landscape.
      const headroom=sat((420-h)/200),frame=samson||reduced?1:ease(q/.38);
      opts.focusY=100+(427-(182+164*headroom)*frame)/(1+4*opts.close);
      const phone=key==='chains'&&p>=.55;
      // Keep the acting clock linear, separate from camera easing. Each
      // face has its own eye, head and lip tracks inside this interval.
      const progress=phone?sat((p-.55)/.124):samson?sat((p-.71)/.04):q;
      const beat=phone?ease((p-.55)/.106):push;
      const expression=phone?'sideEye':looks[key];
      if(expression&&!reduced&&(!samson||p>=.71)){
        const dramatic=samson||phone||key==='necromancy'||key==='mowing';
        opts.expression=expression;
        if(!dramatic){
          const portrait=key==='theft'||key==='idf'||key==='mossad';
          opts.close+=(portrait?.4:.225)*beat;
          opts.focusY+=((portrait?143:161)-opts.focusY)*beat;
          opts.orbit*=1-.54*beat;opts.flare*=1-.99*beat;
        }
        opts.expressionAmount=progress;
        if(dramatic){
          opts.close=phone?.74+.52*beat:samson?.69+.68*beat:opts.close+.73*beat;
          opts.focusY=phone||samson?103:opts.focusY+(101-opts.focusY)*beat;
          opts.orbit=phone?.23-.16*beat:samson?-.23+.29*beat:-.31*beat;
          opts.tilt=-.043*beat;opts.flare=0;opts.cast*=1-.92*beat;
          rect(c,0,0,w,h,'rgba(2,1,18,'+(.67*beat)+')');
        }
        if(phone){opts.phone=ease((p-.553)/.081);opts.cast=0;}
      }
      if(!body(c,w,h,opts))paintedBoss(c,w,h,opts,opts.cast);
    }
    function stageBoss(c,w,h,t,late,power,fade,scene){
      const unit=min(w*.92,h*.675),cx=w/2;
      const shot=scene.shot;
      inspectable=scene.stage==='choice'||scene.stage==='title';
      if(!inspectable){drag=null;if(reduced)orbit=tilt=0;}
      if(!drag&&t!==lastT){
        const decay=Math.exp(-max(0,t-lastT)*2.55);
        orbit=(orbit-TAU*round(orbit/TAU))*decay;tilt*=decay;
      }
      lastT=t;
      const cast=shot?.enemy&&!reduced?(shot.threat.kind==='physical'?0:shot.threat.kind?power:sin(PI*sat(shot.p/.16))):0;
      const opts={t,late,hp:scene.hp,total:scene.total,shot,fall:scene.fall,orbit,tilt,
        cast,still:reduced,...scene.camera};
      // Cut behind the opaque dial. Let him hold the room for a beat
      // before the twelve blades spring out. Picking up ends the shot.
      if(late&&!reduced&&scene.ascend<1){
        const q=opts.ascend=scene.ascend,pull=ease((q-.22)/.78);
        opts.close=(.89+.11*ease(q/.25))*(1-pull);
        opts.focusY=100+427*pull/(1+4*opts.close);
        opts.tilt=-.13*(1-pull);
        opts.orbit=.12*(1-pull);
        opts.cast=ease((q-.17)/.35)*(1-ease((q-.6)/.4));
        opts.flare=ease((q-.39)/.19)*(1-ease((q-.59)/.41));
      }
      glow(c,cx,h*.29,unit*.55,late?'#ff824499':'#c294ef7e');
      glow(c,cx,h*.185,unit*.265,'#ffe39674');
      const model=body(c,w,h,opts,fade);
      const renderer=model?'webgl':'paint';
      if(layer.dataset.renderer!==renderer)layer.dataset.renderer=renderer;
      if(model){
        if(inspectable&&main.style.touchAction!=='none')main.style.touchAction='none';
        if(shot?.enemy)switch(shot.threat.key){
          case 'claw':case 'fork':return model.project('hand-1',[-441,167,312]);
          case 'drain':return model.project('hand1',[441,167,312]);
          case 'sweep':return model.project('pinion',[-465,143,-154]);
          case 'flare':return model.project('crown',[0,-117,-206]);
        }
        return model.project('body',[0,330,135]);
      }
      return paintedBoss(c,w,h,opts,power,fade);
    }
    let lastT=0;
    function paintedBoss(c,w,h,{t,late,close=0,focusY=527-427*close,flare},power,fade=0){
      const unit=min(w*.92,h*.675),cx=w/2,cycle=TAU*t/4.96;
      // The whole focal plane rises against the near party. The two
      // celestial orbits lag by a quarter beat, like the hands of the clock.
      const s=unit/288*(1+4*close);
      const y=h*(.405+.028*close)-unit*.044*sin(cycle)*(1-close)-s*(focusY*288/1448-26);
      c.save();c.globalAlpha=1-fade;
      c.translate(cx,y);c.scale(s,s);
      glow(c,0,11,145,late?'#ff8447d9':'#cdadffef');
      wing(c,-43,34,1.16,t,power);
      c.save();c.translate(0,-18+sin(cycle-1.4)*2);
      glow(c,0,0,86,'#ffe69cbc');
      arc(c,49,t*.23,36,white);c.translate(0,27);arc(c,63,-t*.15,60,white);
      if(late){
        for(let j=0;j<3;j++){
          c.rotate(PI/3);
          oval(c,0,0,143,30+16*sin(t*.85+j),j===0?'#fff0c8':'#ffac72',1.6);
          const v=t*1.16+j*TAU/3;
          star(c,143*cos(v),(30+16*sin(t*.85+j))*sin(v),4,white);
        }
      }
      c.restore();
      star(c,0,-43,12+power*4);glow(c,0,-43,25,'#fff3accc');
      if(ready('regent'))c.drawImage(art.regent,-108,-26,216,288);
      else{
        c.save();c.translate(0,61);c.scale(2,2);FarmSixVisitor.early(c,0,0,1,true,0);c.restore();
      }
      for(const dir of [-1,1]){
        glow(c,dir*94,4,15+power*29,late?'#ff8147bb':'#87c3ffcc');
        star(c,dir*94,4,3+power*5);
      }
      c.restore();
      if(flare)corona(c,cx,y-43*s,s*288/1448,late,flare);
      return [cx,y+unit*.23];
    }
    function curtain(c,w,h,t,progress){
      const u=min(w,h),x=w/2,y=h*.44;
      if(progress<1){
        c.save();c.translate(x,y);c.rotate(t*.07);
        const n=28;
        for(let i=0;i<n;i++){
          c.rotate(TAU/n);const a=hypot(w,h),inner=ease(progress)*a*(.56+.17*sin(i*2));
          c.fillStyle=i%2?'#100c20':'#18142e';c.beginPath();c.moveTo(inner,0);c.lineTo(a,0);c.lineTo(a,a*.24);c.lineTo(inner,inner*.225);c.fill();
          line(c,inner,0,a,0,'#ffc26680',.8);star(c,inner,0,1.9);
        }
        c.restore();
      }
      if(!reduced)glow(c,x,y,u*(.12+progress*.48),'#fffbe7'+round(230*(1-ease(progress*1.6))).toString(16).padStart(2,'0'));
    }
    // The supplied recording is silent until 1.12. Eight half-second
    // orchestral accents lead into a quieter bar, then the return at 9.11.
    function entrance(c,w,h,t,age){
      const x=w/2,y=h*.416,u=min(w,h),r=u*.29,beat=(age-1.12)*2;
      const n=min(8,max(0,Math.floor(beat)+1)),strike=beat<0?0:(1-(beat%1))**3;
      if(age<5.12){
        rect(c,0,0,w,h,'#050515');
        glow(c,x,y,u*.73,n>5?'#93323677':'#364da263');
        const clock=r*(1+.055*n+.025*strike);
        c.save();c.translate(x,y);
        for(let i=0;i<8;i++){
          c.save();c.rotate(i*PI/4-PI/2);
          const lit=n>i;
          if(lit){
            const exposed=1-ease((beat-i)/.75);
            const a=clock*(1.04+exposed*.22);
            line(c,0,0,a,0,'#fef0b444',1.25);
            glow(c,a,0,u*.16,'#ff833394');
            star(c,a,0,6+10*exposed,white);
            for(let j=0;j<7;j++){
              const d=a+(j+1)*29*(1-exposed);
              line(c,d,sin(j*2)*d*.17,d+5,sin(j*2)*d*.17,gold,1);
            }
          }
          c.beginPath();c.arc(0,0,clock,-.37,.37);c.strokeStyle=lit?white:'#6e5376';c.lineWidth=lit?2.5:.7;c.stroke();c.restore();
        }
        for(let i=0;i<60;i++){
          c.rotate(TAU/60);rect(c,-.6,clock-10,1.2,i%5?4:9,i%5?'#bf8162':white);
        }
        const a=PI*(.5-.125*beat);
        line(c,0,0,cos(a)*clock*.94,sin(a)*clock*.94,gold,2.5);
        oval(c,0,0,clock*.56,clock*.56,'#0e0b22');
        if(n===0){
          // Keep the line open until the first recorded downbeat.
          c.save();c.beginPath();c.arc(0,0,clock*.88,0,TAU);c.clip();
          FarmSixVisitor.cowl(c,0,0,clock*(1.63+.62*sat(age/1.12)),t,true);
          c.restore();
        }
        else{
          for(let i=0;i<n;i++){
            c.rotate(PI/4);
            const a=clock*.46;
            star(c,a,0,3.4,ice);
          }
        }
        c.restore();
        if(n>0){
          const id=takes[n-1];
          c.save();c.globalAlpha=.64+strike*.36;
          drawActor(c,id,x,y+u*.10,t,u/126,'idle','down');c.restore();
          for(let j=0;j<6;j++)rect(c,x-u*.17,y+u*((j*.061+t*.1)%.29-.16),u*.34,.9,'#a3ecffa6');
        }
        return;
      }
      // Track up the spreading fans. Hold on the eyes, then bring the
      // party up into the frame on the return of the orchestra at 9.11.
      const open=sat((age-5.12)/.97),rise=ease((age-5.34)/1.47);
      const push=ease((age-6.46)/1.09),pull=ease((age-7.88)/1.23);
      const lift=ease((age-5.35)/1.35)*(1-ease((age-7.95)/1.16));
      const camera={
        entranceAge:age,cast:lift,
        tilt:-.23*(1-rise)-.04*lift,
        close:(.09+.91*push)*(1-pull),
        // Compensate for the changing magnification on the pullback.
        focusY:1260-1158*rise+425*pull/(5-4*pull),
        flare:ease((age-8.33)/.39)*(1-ease((age-8.72)/.39))
      };
      sky(c,w,h,t,false);
      stageBoss(c,w,h,t,false,lift,0,{stage:'mask',camera});
      if(pull>0){
        c.save();c.translate(0,(1-pull)*h*.36);
        platform(c,w,h,t,false);c.restore();
      }
      if(open<1)curtain(c,w,h,t,open);
      if(age<8.25){
        c.save();c.translate(x,y);
        for(let i=0;i<54;i++){
          const a=TAU*i/54+.1*t,v=(age-5.12)*(.24+.08*(i%4))*u;
          c.save();c.translate(v*cos(a),v*sin(a));c.rotate(a+t*(1+i%4));
          rect(c,-1,-5,2,10,i%3?white:gold);
          c.restore();
        }
        c.restore();
      }
    }
    function street(c,w,h,t,k){
      // The last train out of Wilmington runs backwards in the directory.
      const horizon=h*.79;
      const go=k>=5?0:t;
      for(let layer=0;layer<2;layer++){
        for(let i=0;i<25;i++){
          const x=i*w/24-layer*7,ht=min(w,h)*(.06+((i*13+layer*5)%17)*.009);
          const y=horizon-ht+layer*19;
          const ink=layer?'#101025':'#241d40';
          rect(c,x,y,w/24+1,ht+14,ink);
          if(i%4===0){rect(c,x+3,y-7,2,8,ink);rect(c,x+3,y-8,2,2,'#fc927b');}
          for(let j=1;j<ht/6;j++)if((i+j*7)%3===0){
            const color=k>=5?'#433044':layer?'#977c88':'#dd9079';
            rect(c,x+3,y+6*j,2,3,color);rect(c,x+8,y+6*j,2,3,color);
          }
        }
      }
      for(let i=0;i<14;i++){
        const x=(i*42+go*42)%588-48;
        rect(c,x,horizon-12,40,13,'#353257');rect(c,x,horizon-12,40,1,'#b78683');
        for(let j=0;j<5;j++)rect(c,x+3+j*7,horizon-8,4,4,k>=5?'#211b37':j===i%5?gold:'#79658a');
      }
      rect(c,0,horizon,w,h-horizon,'#0e0d23');
      line(c,0,horizon,w,horizon,'#635577',2);
      for(let i=-10;i<=10;i++)line(c,w/2+12*i,horizon,w/2+54*i,h,'#292448');
      for(let j=0;j<7;j++)rect(c,0,horizon+j*j*2,w,1,'#292448');
    }
    function overture(d,time,mode,age,clue,elapsed,chuckle=0){
      frame(d,(c,w,h)=>{
        const t=reduced?0:time,cx=w/2,cy=h*.416,u=min(w,h),r=u*.29;
        if(mode==='mask'&&!reduced){
          entrance(c,w,h,t,age);
        }else if(mode==='title'||mode==='mask'){
          sky(c,w,h,t,false);stageBoss(c,w,h,t,false,0,0,{stage:mode});
          platform(c,w,h,t,false);
        }else{
          const k=clue||0,red=k>=5,connected=k===-1||k===6;
          rect(c,0,0,w,h,blend(c.createLinearGradient(0,0,0,h),'#080818',red?'#482036':'#26224b','#09081b'));
          glow(c,cx,cy,r*1.85,red?'#b6414444':'#6957c844');
          for(let i=0;i<100;i++){
            const a=i*2.4+sin(t*.12)*.2,v=((i*.357+.02*t)%1)*hypot(h,w)*.63;
            rect(c,cx+v*cos(a),cy+v*sin(a),i%5?1:2,1.2,i%3?'#caa9db77':gold);
          }
          street(c,w,h,t,k);
          c.save();c.translate(cx,cy);arc(c,r,-PI/2,60,white);arc(c,r+.035*u,-t*.09,12,ice);c.restore();
          oval(c,cx,cy,r-5,r-5,'#0e0b21');
          if(connected){
            const opening=reduced?1:ease(elapsed/.95);
            // The star beside the hood is the moving end of the phone line.
            // The eyes only open when the party finally gets the name right.
            c.save();c.beginPath();c.arc(cx,cy,r-4,0,TAU);c.clip();
            rect(c,cx-r,cy-r,2*r,2*r,blend(c.createLinearGradient(0,cy-r,0,cy+r),'#09086b','#1313bd','#0d106b'));
            const size=r*(k===6?1.93+.32*opening:1.75);
            FarmSixVisitor.cowl(c,cx+r*(k===6?.1:.25),cy+r*(.1+.02*sin(t*1.7)-(reduced?0:.036*chuckle)),size,t,k===6&&opening>.36);
            c.restore();
            const spark=k===6?1-opening:1;
            const x=cx-r*(.38+.28*spark),y=cy+r*(.29+.04*sin(t*2.3))*spark,radius=r*(.15+.015*cos(t*4));
            c.save();c.globalAlpha=spark;
            glow(c,x,y,radius*2.3,'#00eaff80');
            oval(c,x,y,radius,radius,'#4deaff',1.8);star(c,x,y,radius*.84,'#4efaff');
            star(c,x,y,radius*.52,white);
            for(let j=0;j<11;j++){
              const a=t*.52+TAU*j/11,q=radius*(1.24+.23*sin(t*3+j));
              star(c,x+q*cos(a),y+q*sin(a),radius*(.12+.08*sin(t*5+j)),ice);
            }
            c.restore();
          }else if(!k){
            for(let i=0;i<11;i++){
              const a=PI*2*i/12-PI/2;
              line(c,cx+cos(a)*(r-7),cy+sin(a)*(r-7),cx+cos(a)*(r-16),cy+sin(a)*(r-16),gold,2);
            }
            const hand=-PI/2-.105*(1+Math.floor((t*1.3)%3));
            line(c,cx,cy,cx+cos(hand)*r*.82,cy+sin(hand)*r*.82,white,1.5);
            line(c,cx,cy,cx,cy+r*.62,gold,3);
            label(c,'CALLING',cx,cy+r*.59,u*.047,'#ff958c');
            label(c,'5 : 5 9',cx,cy-r*.38,u*.09,white);
            for(let i=0;i<24;i++){
              const ht=(.021+.057*abs(sin(i*4.3+t*5)))*u;
              rect(c,cx+(i-12)*u*.016,cy-ht*.5,u*.009,ht,i%3?ice:gold);
            }
          }else if(k===2&&ready('caller')){
            c.imageSmoothingEnabled=false;
            c.save();c.beginPath();c.arc(cx,cy,r-5,0,TAU);c.clip();
            c.drawImage(art.caller,cx-r*.81,cy-r*.89,r*1.62,r*1.62);
            rect(c,cx-r,cy+r*.48,r*2,r*.53,'#0e0b21ef');
            c.restore();
            label(c,'Itamar Ben-Gvir',cx,cy+r*.64,u*.069,white,r*1.37);
          }else{
            label(c,k===1?'RETURN ADDRESS':k===2?'ITAMAR BEN-GVIR':'DIRECTORY',cx,cy-r*.57,u*.047,ice);
            if(k===4)hebrew(c,cx-8*u*.014,cy-u*.093,.014*u,gold);
            else label(c,k===5?'NETAN · YAHU':k===3?'ben–GIVER':k===2?'ben–GVIR':'ben-giver@yahoo',cx,cy,u*.082,white,r*1.86);
            label(c,k===4?'N   T   N':k===3?'@yahoo':k===2?'MATCH  ?':'FRIDAY',cx,cy+r*.55,u*.058,gold);
          }
          for(let i=0;i<5;i++){
            const v=((t*.09+i/5)%1);
            line(c,cx+(i-2)*w*.2,h,cx+(i-2)*r*.41,cy+r,'#a06d9066',1);
            const X=cx+(i-2)*(r*.41*v+w*.2*(1-v));
            star(c,X,h-(h-cy-r)*v,1.6,ice);
          }
        }
        const ids=['yhwh','jarrod','mei','luna','jason','ramya','gpt'];
        const near=mode==='mask'&&!reduced?ease((age-8.25)/.86):1;
        if(near>0)ids.forEach((id,i)=>{
          const x=cx+(i-3)*u*.136,y=h*.934-abs(i-3)*u*.02;
          if(mode==='hood'&&clue===0&&id==='jason'){
            c.save();c.globalAlpha=.32;
            drawActor(c,id,x-u*.063,y-u*.11,t,u/277,'talk','down');c.restore();
          }
          drawActor(c,id,x,y+(1-near)*u*.27,t,u/277);
        });
        if(mode==='title')banner(c,w,h*.715,'BENJAMIN NETANYAHU',22);
      });
    }
    function banner(c,w,y,words,size=20){
      const bw=min(334,w-18);
      rect(c,(w-bw)/2,y-14,bw,28,blend(c.createLinearGradient(0,y-14,0,y+14),'#808fe8','#342b8c','#151751'));
      c.strokeStyle='#fff3cf';c.lineWidth=1.2;c.strokeRect((w-bw)/2,y-14,bw,28);
      label(c,words,w/2,y+1,size,white,bw-14);
    }
    // Two people answered at exactly the same time. The phone keeps
    // ringing. Who is still on the other end?
    function waiting(c,w,h,t,q){
      const u=min(w,h),cx=w/2,cy=h*.43,enter=ease(q/.14),out=ease((q-.72)/.28);
      c.save();c.globalAlpha=enter*(1-out);
      rect(c,0,0,w,h,'#08051bf5');glow(c,cx,cy,u*.73,'#631539b3');
      c.translate(cx,cy);
      for(let j=0;j<8;j++){
        const a=TAU*(j/8-.25)+.22*(1-enter),r=u*(.314+.19*(1-enter));
        const x=cos(a)*r,y=sin(a)*r,pulse=sat((q-.055*j)*6);
        c.save();c.globalAlpha*=pulse;
        line(c,x,y,0,0,ice+'7a',1.2);
        oval(c,x,y,u*.064,u*.064,night);oval(c,x,y,u*.064,u*.064,ice,1);
        drawActor(c,takes[j],x,y+u*.045,t,u/273,'idle','down');
        c.restore();
      }
      const buzz=sin(48*q)*max(0,sin(q*PI*6));
      c.save();c.rotate(buzz*.066);c.translate(buzz*2,0);
      const r=u*.176;
      for(let i=0;i<3;i++){
        const f=(i/3+q*1.9)%1;
        c.strokeStyle='rgba(255,194,110,'+(1-f)+')';
        c.beginPath();c.arc(0,0,r*(1.25+f*.34),-.45,.45);c.stroke();
        c.beginPath();c.arc(0,0,r*(1.25+f*.34),PI-.45,PI+.45);c.stroke();
      }
      rect(c,-r*.64,-r,1.28*r,r*2,gold);
      rect(c,-r*.64+2,-r+2,r*1.28-4,r*2-4,night);
      rect(c,-r*.55,-r*.82,r*1.1,r*1.56,blend(c.createLinearGradient(0,-r,0,r),'#27164c','#591f43'));
      rect(c,-r*.21,-r*.91,r*.42,1.5,white);
      oval(c,0,r*.866,2,2,gold);
      label(c,'5:59',0,-r*.59,r*.32,white,r);
      label(c,'UNKNOWN',0,-r*.08,r*.28,gold,r);
      for(const side of [-1,1]){
        const x=side*r*.27,y=r*.43;
        oval(c,x,y,r*.16,r*.16,side<0?'#be3b46':'#289265');
        c.save();c.translate(x,y);c.rotate(side<0?0:-.9);
        line(c,-r*.08,0,r*.08,0,white,2);
        for(const dir of [-1,1])line(c,dir*r*.08,0,dir*r*.08,r*.045,white,2);
        c.restore();
      }
      c.restore();c.restore();
      if(enter>.8&&out<.6)banner(c,w,min(h-18,cy+u*.45),'CALL WAITING');
    }
    // The two ends of a phone call. A live reply breaks the loop.
    function channel(c,w,h,t,scene){
      const {cast,stage,portrait}=scene;
      const live=stage==='reply',u=min(w,h),cx=w/2,y=h*.58,r=u*.127;
      const gap=u*.298,color=live?'#8bffcb':'#ffb281';
      rect(c,0,0,w,h,blend(c.createLinearGradient(0,0,0,h),'#100c2400','#0b071bbd','#0b071be9','#100c2411'));
      for(const side of [-1,1]){
        const x=cx+side*gap,actor=side<0?cast.friend:cast.id;
        c.save();c.translate(x,y);
        const rim=side<0?ice:color;
        glow(c,0,0,r*1.66,rim+'99');oval(c,0,0,r,r,night,rim,2);
        c.save();c.clip();c.imageSmoothingEnabled=false;
        c.scale(r/21,r/21);portrait(c,actor,-24,-23,t,{look:'plain'});
        if(side>0&&!live){
          for(let i=0;i<16;i++)rect(c,-24,i*3-24,48,1,'#2011346b');
          rect(c,-24,-24+(t*28)%48,48,2,'#ffd37b7a');
        }
        c.restore();
        oval(c,0,0,r*1.08,r*1.08,rim,1);c.restore();
      }
      const l=gap-1.15*r;
      if(live){
        const age=scene.replyAge??Infinity,arrive=ease(age/.48);
        label(c,'LIVE',cx,y-r*.85,u*.052,color,l*2);
        c.save();c.translate(cx-l*.6*(1-arrive),y+r*.12);
        c.globalAlpha*=arrive;c.scale(.66+.34*arrive,.66+.34*arrive);
        if(cast.id==='jarrod'){
          c.rotate(-.045);c.scale(l/61,l/61);
          FarmSixRoomCast.wallpaper(c,true);
        }else if(cast.id==='mei'){
          // Two squeezes out, one back. Leave them visible on a resumed call.
          for(let i=0;i<3;i++){
            const q=ease((age-.14-i*.48)/.46),dir=i===2?-1:1;
            const x=(i-1)*l*.6-dir*(1-q)*l;
            if(q>0)star(c,x,0,l*(.18+.18*sin(PI*q)),dir<0?color:ice);
          }
        }else{
          rect(c,-l*.88,-r*.35,l*1.76,r*.7,ice);
          rect(c,-l*.77,r*.31,l*.18,r*.18,ice);
          label(c,'Lunch?',0,0,u*.052,night,l*1.56);
        }
        c.restore();return;
      }
      for(let i=-21;i<=21;i++){
        const v=i/22,x=cx+l*v;
        const wave=cos(4*PI*v+t*3)*sin(24*PI*v+t*6);
        const dy=max(1,(1-v*v)*r*(.07+.53*abs(wave)));
        line(c,x,y-dy,x,y+dy,v<0?ice:color,max(1,l/42));
      }
      label(c,stage==='loop'?'REPEAT':'HOLD',cx,y-r*.69,u*.057,color,l*2);
    }
    function answerLight(c,w,h,shot,t){
      if(!shot.guard||!shot.threat.heavy)return;
      const u=min(w,h),cx=w/2,cy=h*.865,p=shot.p;
      const ready=p>=shot.open&&p<.78;
      if(shot.answered){
        const k=reduced?1:ease((p-shot.open)*5);
        for(let j=0;j<3;j++){
          const r=u*(.58*k+.035*j);
          oval(c,cx,cy,r,r*.67,'#88fff5bb',j?1.2:3);
        }
        glow(c,cx,cy,u*.46,'#75fff6b8');
        label(c,'+24',cx,cy,26,white);
      }else if(ready&&!reduced){
        const r=u*(.06+.105*(.78-p)/(.78-shot.open));
        oval(c,cx,cy,r,r,gold,2.5);star(c,cx,cy,7+sin(t*9)*2,white);
      }
    }
    // The missing minute goes by. There was a third chair all along.
    function sixOClock(c,w,h,t,fall){
      const u=min(w,h),cx=w/2,cy=h*.335,r=u*.215;
      const light=ease((fall-.38)/.42),tick=ease((fall-.6)/.09);
      rect(c,0,0,w,h,blend(c.createLinearGradient(0,0,0,h),'#100e30','#392952','#d47663','#ffc577'));
      glow(c,cx,h*.71,u*.69,'#ffc37e94');
      for(let i=0;i<68;i++){
        const x=i*123.3%w,y=i*41.7%(h*.58);
        if(i%12)rect(c,x,y,1,1,'#ffe9daab');
        else star(c,x,y,1.45+.25*sin(t*1.4+i),white);
      }
      street(c,w,h,t*light,0);
      // The station clock quotes the dial before the call, down to the
      // missing mark at eleven. Now the hour can complete its circle.
      glow(c,cx,cy,r*1.6,'#ffba6970');
      oval(c,cx,cy,r+6,r+6,'#190f2c');
      oval(c,cx,cy,r+4,r+4,'#f5ae64',2);
      oval(c,cx,cy,r,r,'#fcdea0');
      oval(c,cx,cy,r-3,r-3,'#a45d46',1);
      for(let i=0;i<60;i++){
        const a=TAU*i/60-PI*.5;
        const len=i%5?r*.825:r*.735;
        line(c,cx+cos(a)*len,cy+sin(a)*len,cx+cos(a)*r*.89,cy+sin(a)*r*.89,'#663440',i%5?1:2);
      }
      line(c,cx,cy,cx,cy+r*.54,night,4);
      const hand=-PI*.5-(1-tick)*TAU/60;
      line(c,cx,cy,cx+cos(hand)*r*.70,cy+sin(hand)*r*.70,night,2);
      oval(c,cx,cy,3,3,'#a73d34');
      const mark=cy+r+u*.069;
      rect(c,cx-u*.165,mark-u*.044,u*.33,u*.092,night);
      label(c,tick>.7?'6:00 PM':'5:59 PM',cx,mark,u*.066,gold,u*.29);
      // Two warm platform lamps and an old wooden chair between the friends.
      for(const s of [-1,1]){
        const x=cx+s*u*.416,y=h*.55;
        rect(c,x-2,y,4,h*.35,night);rect(c,x-6,h*.875,12,6,night);
        rect(c,x-6,y-13,12,16,night);rect(c,x-4,y-11,8,11,'#ffdd98');
        rect(c,x-8,y-15,16,3,night);
        glow(c,x,y-5,u*.18,'#ffc055be');oval(c,x,h*.896,u*.09,u*.014,'#ffbf6628');
      }
      const floor=h*.934,S=u/210;
      for(const side of [-1,1]){
        const x=cx+side*u*.201;
        oval(c,x,floor,14*S,3*S,'#070519b0');
        drawActor(c,side<0?'jason':'jarrod',x,floor,t,S,'idle',side<0?'right':'left');
      }
      c.save();c.translate(cx,floor);c.scale(S,S);
      oval(c,0,0,15,3,'#070519b0');
      for(const x of [-9,7]){
        rect(c,x,-23,3,24,'#8f4839');rect(c,x,-23,1,23,'#efaa65');
      }
      for(const y of [-23,-19,-10]){
        rect(c,-10,y,21,3,'#c67144');rect(c,-10,y,21,1,'#ffc376');
      }
      c.restore();
      if(fall>.45){
        // She climbs into the empty space in the picture.
        const up=ease((fall-.55)/.24);
        drawActor(c,'luna',cx-u*.097*(1-up),floor-S*(10*up+6*sin(up*PI)),t,S*.83,'idle','down');
      }
      if(light<1)rect(c,0,0,w,h,'rgba(7,5,23,'+(1-light)+')');
    }
    // The order belongs to the player. All eight lines are finally open.
    function octet(c,w,h,t,shot){
      const p=reduced ? .84 : shot.p||0,cx=w/2,cy=h*.48,u=min(w,h);
      const hit=ease((p-.68)/.09),out=ease((p-.78)/.22);
      const radius=u*(.345-hit*.045);
      rect(c,0,0,w,h,blend(c.createLinearGradient(0,0,0,h),'#140c2a','#134459','#0b132f'));
      glow(c,cx,cy,u*(.44+.55*hit),'#40c6b868');
      for(let j=0;j<54;j++){
        const a=j*2.4,r=((j*.693+t*.08)%1)*hypot(w,h)*.53;
        if(r>radius)star(c,cx+cos(a)*r,cy+sin(a)*r,j%6?.9:2,ice);
      }
      c.save();c.translate(cx,cy);
      for(let i=0;i<5;i++){
        const a=t*.17+i*.14;
        c.save();c.rotate(a);
        oval(c,0,0,radius*(.81+i*.082),radius*(1.15-i*.085),i%2?'#ffce7080':'#99ebe58c',1);
        c.restore();
      }
      const n=min(8,Math.floor(p*12)+1);
      const xys=shot.octet.map((id,i)=>{
        const a=TAU*(i/8-.25)+.046*sin(t*.82);
        const x=radius*cos(a),y=radius*sin(a);
        const lit=i<n,pulse=lit&&!reduced?1-sat(p*12-i):0;
        if(lit){
          line(c,x,y,0,0,i%2?gold:ice,1+2*pulse);
          const at=ease((p*12-i)/1.2);
          star(c,x*(1-at),y*(1-at),4,white);
        }
        return {id,i,x,y,lit,pulse};
      });
      const size=u*(.101+hit*.022);
      glow(c,0,0,size*2.1,'#fff2b581');
      oval(c,0,0,size,size,night);
      oval(c,0,0,size,size,gold,2);
      if(n===8)label(c,'LIVE',0,0,u*.064,white,size*1.64);
      else label(c,'0'+n,0,0,u*.094,white);
      for(const {id,i,x,y,lit,pulse} of xys){
        const r=u*(.077+pulse*.016);
        if(lit)glow(c,x,y,r*1.85,i%2?'#e8a245cb':'#75e5e3aa');
        oval(c,x,y,r,r,lit?(id==='yhwh'?'#7290b1':'#1b2443'):'#18182b');
        oval(c,x,y,r,r,lit?i%2?gold:ice:'#484265',lit?2:1);
        c.save();c.globalAlpha=lit?1:.26;
        drawActor(c,id,x,y+r*(id==='yhwh' ? 1 : .7)-pulse*4,t,r/18,lit?'cast':'idle','down');c.restore();
      }
      if(!reduced&&hit>0){
        for(let i=0;i<3;i++){
          const r=u*(.12+(p-.68)*2.35+i*.04);
          oval(c,0,0,r,r,white,2*(1-out)+.2);
        }
      }
      c.restore();
      const gap=h/2-u*.42;
      // On very short displays, put the text on the empty sides.
      if(gap>=27){
        banner(c,w,gap*.48,'ALL EIGHT',19);
        label(c,shot.resolved?'−'+shot.hit+' HP':shot.voices[n-1],cx,h-gap*.55,21,gold,w-18);
      }else{
        const width=max(44,(w-u*.84)*.5-8);
        label(c,'ALL EIGHT',width*.5+1,19,16,white,width);
        label(c,shot.resolved?'−'+shot.hit+' HP':shot.voices[n-1],w-width*.5-1,h-22,17,gold,width);
      }
    }
    // Short attacks stay in the same camera as the party. The arc hits
    // the exact party member named in the warning at 65% of the swing.
    function volley(c,shot,x,y,bx,by,unit,t){
      const p=shot.p,{kind,key}=shot.threat,q=ease((p-.20)/.45);
      const impact=sin(PI*sat((p-.62)/.37));
      if(p<.16||reduced)return;
      c.save();
      c.globalAlpha=sat((1-p)*4);
      const hue=shot.guard||shot.shield?ice:kind==='physical'||key==='flare'?gold:kind==='magic'?'#95c8ff':'#ff86c9';
      if(key==='objection'){
        // A parliamentary gavel interrupts from the new ally's spot.
        const u=bx+(x-bx)*q,v=by+(y-by)*q-unit*.23*sin(q*PI);
        c.translate(u,v);c.scale(unit/640,unit/640);c.rotate(-1.7+q*6.14);
        const cam=window.FarmSixTableaux.camera(c,160,160,[0,0,0],4,q*3,.38,330);
        cam.tube([0,-.84,0],[0,0,0],.069,.044,0x92512d);
        for(const s of [-1,1]){
          cam.tube([0,0,0],[s*.34,0,0],.14,.17,0x813527);
          cam.tube([s*.19,0,0],[s*.26,0,0],.186,.188,0xfbc649);
        }
        cam.flush();c.restore();return;
      }
      if(key==='claw'){
        // The rings on his knuckles leave three short, parallel scratches.
        c.save();c.translate(bx,by);c.rotate(Math.atan2(y-by,x-bx));
        const dist=hypot(x-bx,y-by);
        for(let j=-1;j<=1;j++){
          const f=max(0,q-.32),dy=j*unit*.026;
          c.beginPath();c.moveTo(dist*f,dy);
          c.quadraticCurveTo(dist*(q+f)/2,dy+unit*.062,dist*q,dy);
          c.quadraticCurveTo(dist*(q+f)/2,dy+unit*.032,dist*f,dy);
          c.fillStyle=j?gold:white;c.fill();
        }
        c.restore();
      }else if(kind==='physical'){
        const dir=x<bx?-1:1;
        // A feather scythes from the wing tip across the target.
        for(let i=0;i<9;i++){
          const f=max(0,q-i*.026),u=bx+(x-bx)*f-dir*sin(f*PI)*unit*.18;
          const v=by+(y-by)*f-unit*.15*sin(PI*f);
          c.save();c.translate(u,v);c.rotate(-dir*(f*PI*.96-1.5));
          c.beginPath();c.moveTo(0,-unit*.13);c.quadraticCurveTo(unit*.066,0,0,unit*.11);
          c.quadraticCurveTo(unit*.014,0,0,-unit*.13);c.fillStyle=i?'#34235074':'#1e1338';c.fill();
          if(!i){c.strokeStyle=gold;c.lineWidth=1.6;c.stroke();}c.restore();
        }
      }else if(key==='flare'){
        // Arc around the face. The leading spark lands on the indicated hero.
        const dir=x<bx?-1:1;
        for(let j=12;j>=0;j--){
          const f=max(0,q-j*.031),b=sin(f*PI);
          const u=bx+(x-bx)*f+dir*unit*.25*b,v=by+(y-by)*f-unit*.17*b;
          glow(c,u,v,unit*(j?.06:.18),j?'#ff7f3066':'#ffa739f2');
          star(c,u,v,unit*(j?.028-j*.002:.067),j?gold:white);
        }
      }else if(kind==='magic'){
        const v=by+(y-by)*q;
        let xx=bx,yy=by;
        for(let i=1;i<=12;i++){
          const f=i/12,nx=bx+(x-bx)*q*f+unit*.045*sin(t*47+i*53)*sin(f*PI),ny=by+(v-by)*f;
          line(c,xx,yy,nx,ny,'#5474ff88',6);line(c,xx,yy,nx,ny,white,1.6);
          xx=nx;yy=ny;
        }
        star(c,xx,yy,unit*.036);
      }else if(key==='drain'){
        // An eclipse closes over the target, pulling light back to the palm.
        const r=unit*(.069-.023*q);
        glow(c,x,y,2*r,'#d066ffdd');oval(c,x,y,r,r,night);oval(c,x,y,r,r,hue,1.6);
        for(let j=0;j<7;j++){
          const f=ease((p-.27-j*.04)/.43);
          star(c,x+(bx-x)*f+r*sin(f*TAU),y+(by-y)*f,unit*.019,ice);
        }
      }else{
        const r=unit*(.057+.06*(1-q));
        oval(c,x,y,r,r,'#391658cc');oval(c,x,y,r,r,hue,1.5);
        for(let i=0;i<12;i++){
          const a=t+i*TAU/12;
          line(c,x+r*cos(a),y+r*sin(a),x+r*.82*cos(a),y+r*.82*sin(a),hue,1.4);
        }
        line(c,x,y,x+r*.64*cos(-t*13),y+r*.64*sin(-t*13),white,2);
        line(c,x,y,x+r*.45*cos(-t*4),y+r*.45*sin(-t*4),hue,2);
      }
      if(impact>0){
        glow(c,x,y,unit*.12*impact,hue+'cf');
        for(let i=0;i<9;i++){
          const a=i*2.4,r=unit*.084*impact;
          star(c,x+cos(a)*r,y+sin(a)*r,3*impact,hue);
        }
      }
      c.restore();
    }
    function arena(d,scene){
      frame(d,(c,w,h)=>{
        const {late,power,fall,shot,actors,attacker,ally,cast,hp,total,title,stage,adds,coins}=scene;
        const t=reduced?0:scene.time,unit=min(w,h),cx=w/2;
        if(stage!=='choice'){inspectable=false;drag=null;}
        if(scene.celebration)return FarmSixCelebration.draw(c,w,h,scene.celebration);
        if(scene.gift||scene.memory||scene.giftTalk){
          const boss=(opts,fade)=>{
            if(!body(c,w,h,opts,fade))paintedBoss(c,w,h,opts,0,fade);
          };
          return FarmSixGift.draw(c,w,h,{scene,boss,drawActor,sky:art.heavens,still:reduced});
        }
        if(shot?.octet&&!shot.enemy)return octet(c,w,h,t,shot);
        if(fall>=.38)return sixOClock(c,w,h,t,reduced?1:fall);
        const p=shot?.p||0,spell=shot?.enemy,hit=shot?.hit&&shot.guard===spell;
        const quick=spell&&shot.threat.kind,at=quick ? .65 : spell ? .78 : .54;
        const impact=shot?.resolved&&!reduced?sin(PI*sat((p-at)/(1-at))):0;
        const dx=impact*(spell?3:1.5)*cos(t*51);
        const effect=window.FarmSixInvocations;
        const caster=spell&&shot.threat.caster,other=caster&&caster!=='boss';
        const {feet,high,offset}=reinforcement(w,h);
        const gx=cx,gy=h*.52;
        const subject=spell&&{
          id:shot.threat.victims?.[0],name:shot.threat.victimName,portrait:art.gurion,
          line:shot.threat.line,reply:shot.threat.answer,
          draw(ctx,x,y,k,pose='idle',face='down'){
            if(this.id)drawActor(ctx,this.id,x,y,t,k,pose,face);
          }
        };
        // Keep the same suit through the dissolve, then frame it opposite
        // its token. No second copy of either the boss or the caster.
        const castFrame=(ctx,width,height,key,progress)=>{
          if(!other)return drawCast(ctx,width,height,key,progress,scene);
          const dir=caster==='bailiff'?-1:1,q=ease(progress/.15),size=high+(unit*.88-high)*q;
          effect.giant(ctx,caster,cx+dir*(offset*(1-q)-unit*.11*q),
            feet+(h*.52+size*.5-feet)*q,size,t);
        };
        const samson=spell&&shot.threat.key==='samson';
        // Armour, shields and the one-HP floor all affect the final numbers.
        const losses=spell&&shot.hits?Object.values(shot.hits):[];
        const damageReadout=losses.length
          ? losses.every(v=>v===losses[0])?'−'+losses[0]:'−'+min(...losses)+' to −'+max(...losses)
          : '−'+(shot?.lost||0);
        // The middle of every spell is opaque. Do not composite a second
        // full-size sky or draw the rest of the party underneath the effect.
        if(spell&&!quick&&(reduced||p>=.08&&p<=.90)){
          effect.draw(c,w,h,shot.threat.key,reduced ? .62 : p,ready('heavens')?art.heavens:null,castFrame,subject);
          banner(c,w,24,shot.threat.name);
          answerLight(c,w,h,shot,t);
          if(shot.resolved&&shot.lost&&!shot.answered)
            label(c,(shot.guard?'BRACE   ':'')+damageReadout+' HP',cx,h*(shot.threat.key==='blew'?.925:.866),22,white);
          return;
        }
        c.save();c.translate(dx,0);
        sky(c,w,h,t,late);
        // While the sky dissolves the casting shot draws the only model.
        // Rendering both poses produces a second set of hands in the fade.
        const casting=spell&&!quick&&!samson&&p>0&&p<.08;
        const [bx,by]=casting&&!other?[cx,h*.32]:
          stageBoss(c,w,h,t,late,other?0:power,sat(fall*3),other?{...scene,shot:null}:scene);
        const aim=hit?shot.target:scene.target,dir=aim==='bailiff'?-1:aim==='typesetter'?1:0;
        const center=aim==='gurion',aimX=center?gx:dir?cx+dir*offset:bx,aimY=center?gy:dir?feet-high*.63:by;
        const hasAdds=adds.bailiff||adds.typesetter||adds.gurion;
        platform(c,w,h,t,late);
        for(const [key,dir] of [['bailiff',-1],['typesetter',1]]){
          // Let the final strike land before the armour leaves the field.
          const falling=!spell&&shot?.defeated?.includes(key);
          if((!adds[key]&&!falling)||(casting&&key===shot.threat.caster))continue;
          c.save();
          if(falling&&!reduced)c.globalAlpha*=1-ease((p-at)/(1-at));
          effect?.giant?.(c,key,cx+dir*offset,feet,high,t);
          c.restore();
        }
        if(adds.gurion){
          const tall=unit*.225;
          oval(c,gx,gy+tall*.48,tall*.4,tall*.082,'#100524cb');
          glow(c,gx,gy,tall*.78,'#70f9be7c');
          if(ready('gurion'))c.drawImage(art.gurion,gx-tall/3,gy-tall*.5,2*tall/3,tall);
          else label(c,'Ben-Gurion',gx,gy,16,ice,tall);
          if(scene.gurionLine){
            const bw=min(w*.78,scene.gurionLine.length*8+22),y=gy-tall*.5-33;
            c.save();c.fillStyle='#120c27';c.strokeStyle='#a2ffcf';c.lineWidth=1.5;
            c.beginPath();c.roundRect(gx-bw*.5,y-12,bw,24,5);c.fill();c.stroke();
            c.beginPath();c.moveTo(gx+6,y+12);c.lineTo(gx+14,y+12);c.lineTo(gx+5,y+19);c.fillStyle='#a2ffcf';c.fill();
            label(c,scene.gurionLine,gx,y+1,16,white,bw-10);c.restore();
          }
        }
        if(hasAdds&&!spell&&!fall){
          const y=center?gy-unit*.117:dir?aimY-high*.44:by-unit*.18;
          c.save();c.translate(aimX,y+(reduced?0:2*sin(t*5)));
          c.beginPath();c.moveTo(-9,-10);c.lineTo(9,-10);c.lineTo(0,0);c.closePath();
          c.fillStyle=gold;c.fill();c.strokeStyle=night;c.lineWidth=1.5;c.stroke();c.restore();
        }

        const ys=h*.929;
        const n=actors.length;
        for(let i=0;i<n;i++){
          const x=cx+(i-(n-1)/2)*min(w*.131,unit*.164),y=min(ys,h-24)-abs(i-(n-1)/2)*unit*.021;
          const id=actors[i],acting=shot&&!spell&&(id===attacker||shot.partner&&id===ally);
          const scale=min(w/251,h/189),jump=acting&&!reduced?sin(p*PI)*unit*.046:0;
          const victim=spell&&shot.threat.victims?.includes(id);
          const pose=stage==='lost'||shot?.hits?.[id]&&scene.down?.includes(id)?'down':fall?'win':
            shot?.guard||shot?.shield?'guard':spell&&(!shot.threat.victims||victim)&&p>at-.03&&p<.93?'hit':acting?shot.key==='strike'?'attack':'cast':'idle';

          oval(c,x,y,12*scale,3*scale,'#100921b3');
          if(id===attacker&&!fall){
            oval(c,x,y,14*scale,3.2*scale,gold,1);star(c,x,y-35*scale,3.6,white);
          }
          c.save();if(cast?.id===id&&stage!=='reply')c.globalAlpha=.37;
          drawActor(c,id,x,y-jump,t,scale,pose,'up',id==='yhwh'&&acting&&pose==='cast'&&p>.39&&p<.76,id==='gpt'?p:undefined);
          const ailment=scene.ailments?.[id];
          if(ailment==='blew')window.FarmSixRevenant?.dress(c,x,y-jump,scale,pose,'up');
          else if(ailment==='association'){
            line(c,x-9*scale,y-jump-4*scale,x+9*scale,y-jump-21*scale,'#ff526c',2);
          }else if(ailment==='dentistry'){
            for(let j=0;j<3;j++){
              const a=t*3+j*TAU/3;star(c,x+cos(a)*scale*10,y-jump-(31+sin(a)*3)*scale,2.4*scale,gold);
            }
          }
          c.restore();
          const recovery=!spell&&shot?.recovery?.[id];
          if(shot?.guard||shot?.shield||recovery){
            oval(c,x,y-15*scale,17*scale,20*scale,shot.guard?'#8deaff55':'#90ffbb55');
            oval(c,x,y-15*scale,17*scale,20*scale,shot.guard?ice:'#abffb9',1);
          }
          if(recovery&&shot.resolved)
            label(c,'+'+recovery,x,y-35*scale-impact*10,19,'#a8ffd0',unit*.124);
          if(quick&&victim){
            volley(c,shot,x,y-15*scale,caster==='gurion'?gx:bx,caster==='gurion'?gy:by,unit,t);
            if(shot.resolved)label(c,'−'+shot.hits[id],x,y-35*scale-impact*10,19,white);
          }
          if(acting&&hit){
            const q=ease(p/.55);
            const tx=x+(aimX-x)*q,ty=y-20+(aimY-y+20)*q-36*sin(PI*q);
            if(q<1){
              line(c,x,y-20,tx,ty,id===attacker?ice:gold,2);
              star(c,tx,ty,7,white);
            }
          }
        }
        if(hit&&impact>0){
          glow(c,aimX,aimY,unit*.41*impact,'#fff6bfdd');
          for(let j=0;j<12;j++){
            const a=j*PI/6+t;star(c,aimX+cos(a)*unit*.25*impact,aimY+sin(a)*unit*.25*impact,4,white);
          }
        }
        c.restore();
        if(spell&&!quick&&!reduced&&effect)effect.draw(c,w,h,shot.threat.key,p,ready('heavens')?art.heavens:null,casting?castFrame:undefined,subject);
        if(spell){
          // In a short arena the top of the idle stroke passes directly
          // under a centred title. Keep quick moves in the spare side lane.
          if(quick&&h<310&&w>=310)banner(c,min(w*.44,236),20,shot.threat.name,17);
          else banner(c,w,24,shot.threat.name);
        }else if(hp&&!scene.enemyBars){
          const len=min(w-18,365),left=cx-len/2;
          rect(c,left,6,len,23,'#0c0a25eb');label(c,scene.targetName||'Netanyahu',left+49,18,17,white,90);
          rect(c,left+98,14,len-164,7,'#38214d');
          rect(c,left+98,14,(len-164)*(scene.targetHP??hp)/(scene.targetMax||total),7,late?'#ff737e':gold);
          label(c,(scene.targetHP??hp)+' HP',left+len-32,18,16,white,60);
        }
        if(shot?.resolved&&!quick){
          const damage=hit?shot.hit:spell?shot.lost:0;
          if(spell&&!hit&&samson&&losses.length){
            actors.forEach((id,i)=>{
              const x=cx+(i-(actors.length-1)/2)*min(w*.131,unit*.164);
              if(shot.hits[id]!==undefined)label(c,'−'+shot.hits[id],x,h*.74-impact*12,19,ice,unit*.124);
            });
          }else if(damage)label(c,spell&&!hit?damageReadout:'−'+damage,hit?aimX:cx,(hit?aimY:h*.76)-impact*14,30,hit?gold:ice);
        }
        if(fall>0){
          for(let i=0;i<80;i++){
            const r=fall*(i*9),a=i*2.4+fall;
            star(c,bx+cos(a)*r,by+sin(a)*r,3*(1-fall),white);
          }
          rect(c,0,0,w,h,'rgba(7,5,23,'+ease((fall-.1)/.28)+')');
          return;
        }
        if(scene.flip<1)waiting(c,w,h,t,scene.flip);
        if(cast)channel(c,w,h,t,scene);
        const bar=min(w,450);
        rect(c,cx-bar/2,h-21,bar,21,'#0c0b24ed');
        label(c,title,cx-29,h-10,16,white,bar-70);
        label(c,coins+' G',cx+bar/2-32,h-10,16,gold,56);
      });
    }
    const previousTouch=main.style.touchAction;
    return {overture,arena,stop(){
      for(const [event,fn] of Object.entries(events))main.removeEventListener(event,fn,true);
      main.style.touchAction=previousTouch;
      window.FarmSixRegent?.park();
      layer.remove();
    }};
  }
  return {stage,speech,preload,reinforcement};
})();
