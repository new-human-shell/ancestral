/* All the friends who came along, including the ones waiting offstage.
   The camera and applause use the cartridge clock, so a pause holds the pose. */
'use strict';
window.FarmSixCelebration=(()=>{
  const {abs,ceil,cos,floor,max,min,PI,round,sin}=Math,TAU=2*PI;
  const sat=v=>min(1,max(0,v)),ease=v=>(v=sat(v),v*v*(3-2*v));
  const groups=party=>ceil(party.length/max(1,ceil(party.length/16)));
  // Four beats per column at 120 BPM. Leave time to pull back to the whole cast.
  const duration=party=>max(20,6+2*groups(party));
  const cards=new WeakMap();
  function canvas(w,h){
    const el=document.createElement('canvas');el.width=w;el.height=h;
    const d=el.getContext('2d');d.imageSmoothingEnabled=false;return d;
  }
  function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function gleam(c,x,y,size,color){
    rect(c,x-size,y-.5,2*size,1,color);rect(c,x-.5,y-size,1,2*size,color);
    rect(c,x-.65,y-.65,1.3,1.3,'#fffee3');
  }
  // The sleeves follow the wrists. Index fingers meet first, heels of the
  // palms compress a beat later, then the two hands spring apart.
  function clap(skin,cloth,step,metal){
    const d=canvas(48,26),open=step/6,reach=round(10*open);
    const r=(x,y,w,h,c)=>rect(d,x,y,w,h,c);
    d.translate(24,0);
    for(const side of [-1,1]){
      d.save();d.scale(side,1);
      const wrist=6+reach,up=round(1.8*open)+(side===1?1:0);
      for(let i=0;i<=11;i++){
        const x=round(16+(wrist-16)*i/11),y=20-round(i*(8+up)/11);
        r(x-4,y-3,9,8,cloth.o);r(x-3,y-2,7,6,cloth.d);r(x-3,y-2,6,4,cloth.m);
        r(x-2,y-2,5,1,cloth.l);
      }
      d.translate(reach,-up);
      r(3,10,7,5,cloth.o);r(4,10,5,4,cloth.h);r(5,12,5,2,cloth.l);
      if(metal){
        r(1,4,8,8,skin.o);r(2,5,6,6,skin.d);r(3,5,4,5,skin.m);
        r(4,6,2,2,'#b3fff9');r(0,2,5,6,skin.o);r(1,3,3,4,skin.l);r(1,4,2,1,skin.h);
      }else{
        r(2,5,6,7,skin.o);r(1,4,5,6,skin.o);
        r(2,5,4,5,skin.m);r(3,7,4,4,skin.l);
        for(let i=2;i>=0;i--){
          const x=2*i,y=2+abs(1-i)+i;
          const tip=x-round((2-i)*open),h=i===1?6:5;
          r(x,y+1,3,h,skin.o);r(tip,y,3,3,skin.o);
          r(x+1,y+2,1,h-1,skin.l);r(tip+1,y,1,3,skin.l);r(tip+1,y,1,1,skin.h);
        }
        r(5,6,3,5,skin.d);r(5,6,2,4,skin.m);r(5,6,1,2,skin.h);
      }
      d.restore();
    }
    return d.canvas;
  }
  function actor(scene,id){
    const {getLook,portrait,drawHero}=scene,cacheKey=getLook||portrait||drawHero||scene;
    let cast=cards.get(cacheKey);
    if(!cast){cast=new Map();cards.set(cacheKey,cast);}
    if(cast.has(id))return cast.get(id);
    const metal=id==='gpt',cloud=id==='yhwh',special=metal||cloud;
    const style=(!special&&getLook)?AvatarMaker.normalize(getLook(id)):null;
    const palette=AvatarMaker.shades;
    const skin=palette(style?.skin||(metal?'#cc8d4b':cloud?'#9995c7':'#e6a983'));
    const cloth=palette(style?.shirtColor||(metal?'#8d613f':'#514671'));
    // These are separate head layers, so the laugh and the tears follow the
    // eyes without moving the shirt. Never edit the live appearance record.
    const faces=[];
    if(style){
      const age=AvatarMaker.visualAge(style);
      for(const laughing of [false,true]){
        const appearance=laughing?{...style,eyeShape:10,expression:0}:{...style,expression:1};
        const {head,back}=AvatarMaker.worldHead(appearance,age,false);
        const d=canvas(48,48);d.drawImage(back,0,0);d.drawImage(head,0,0);faces.push(d.canvas);
      }
    }else{
      const d=canvas(48,48);
      if(metal&&portrait){
        // Trace the brass helmet so the portrait's square paper backing
        // doesn't come along when the head bobs on its little neck.
        d.save();d.translate(6,2);d.scale(.79,.79);
        d.beginPath();d.moveTo(0,24);
        for(const [x,y] of [[4,18],[9,17],[14,11],[25,2],[30,1],[35,1],[44,6],[47,11],
          [47,28],[43,34],[39,37],[34,46],[13,46],[7,39],[1,31]])d.lineTo(x,y);
        d.closePath();d.clip();portrait(d,id,0,0,0,{look:'plain'});d.restore();
      }else if(portrait)portrait(d,id,0,0,0,{look:'plain'});
      else if(drawHero)drawHero(d,id,24,45,0,{face:'down',pose:'win'});
      faces.push(d.canvas,d.canvas);
    }
    const body=canvas(48,63),r=(x,y,w,h,c)=>rect(body,x,y,w,h,c);
    if(cloud){
      // A little funnel of violet cloud from the cloudbank to the cuffs.
      for(let i=0;i<14;i++){
        const x=round(16-i*.62+sin(i*1.38)*2),w=48-2*x;
        r(x,21+3*i,w,5,cloth.o);r(x+1,21+3*i,w-4,4,cloth.d);
        r(x+2,21+3*i,6,2,cloth.m);r(x+5,21+3*i,3,1,cloth.l);
      }
      for(let i=0;i<7;i++)r(26+round(2*cos(i*1.09)),26+i,2,1,'#f8e695');
    }else{
      r(9,39,30,24,cloth.o);r(12,36,24,27,cloth.o);r(15,34,18,7,cloth.o);
      r(10,40,28,23,cloth.d);r(13,37,21,26,cloth.m);r(15,35,17,7,cloth.m);
      r(12,38,4,11,cloth.l);r(16,36,4,4,cloth.h);r(20,30,8,10,skin.d);
      for(let j=0;j<5;j++){
        r(16+j,35+j,3,2,cloth.l);r(29-j,35+j,3,2,cloth.d);
      }
      if(!metal){
        r(24,40,1,19,cloth.d);r(23,40,1,19,cloth.l);
        for(const y of [41,47,53]){r(23,y,2,2,cloth.o);r(24,y,1,1,cloth.h);}
      }
      if(id==='deputy'||id==='overton'){r(30,40,4,3,'#f4bb45');r(31,41,2,3,'#ffeb97');}
      if(metal){r(16,34,16,10,cloth.o);r(17,35,14,8,skin.d);r(20,38,8,2,skin.h);}
    }
    const record={faces,shirt:body.canvas,metal,cloud,style,hands:[],skin,cloth};
    cast.set(id,record);return record;
  }
  function performer(c,id,index,x,y,scale,t,position,scene){
    const focus=sat(1.18-abs(position)*.82);
    const a=actor(scene,id),{faces,shirt,hands,style,metal,cloud}=a;
    const time=scene.still?0:t;
    const offset=sin(index*5.21),beat=time*2+.125*offset+.04*sin(time*.81+index);
    const phase=beat-floor(beat),open=ease((phase-.075)/.42)*(1-ease((phase-.56)/.44));
    const step=scene.still?0:round(6*open);
    if(!hands[step])hands[step]=clap(a.skin,a.cloth,step,metal);
    // The punchline lands just before the first bar. Let a ripple of
    // laughter pass through the group before settling into applause.
    const laughTime=time-.15*(1+offset);
    const chuckle=scene.still?0:ease(laughTime/.16)*(1-ease((laughTime-1.2)/.7));
    const bounce=chuckle*(1+sin(laughTime*TAU*3.2));
    const laughing=!scene.still&&(chuckle>.45||sin(time*2.7+index*2.9)>.77);
    const headY=scene.still?0:round(sin(time*TAU+offset)*.72-open*.68-(laughing?.8:0)-bounce*.71);
    c.save();c.translate(x,y);c.scale(scale,scale);c.translate(-24,-28);
    if(!scene.still)c.translate(0,-.77*open-.78*sin(beat*PI)-1.4*bounce);
    c.drawImage(shirt,0,0);
    const sway=scene.still?0:round(sin(time*2.6+index)*.74);
    c.save();c.translate(sway,headY);
    if(metal){
      c.drawImage(faces[0],0,0);
      gleam(c,11,22,1.25,'#b8fff1');gleam(c,26,24,1.25,'#b8fff1');
    }
    else if(cloud)c.drawImage(faces[0],-1,-5,50,48);
    else c.drawImage(faces[+laughing],0,0);
    // A tiny silver meniscus under each lower lid. One bead wells up as
    // the camera arrives, catches the light and rolls over the cheek.
    if(style){
      const glint=scene.still?.72:sat(focus+.39*sin(3.1*time+index));
      const lid=style.glasses?25:24;
      for(const side of [-1,1]){
        const xx=side<0?17:30;
        c.save();c.globalAlpha*=.46+.51*glint;
        rect(c,xx,lid,2,1,'#befaff');rect(c,xx+(side<0?0:1),lid,1,1,'#ffffff');
        if(side===(index%2?1:-1)){
          const drop=scene.still?1:round(4*ease(.32-position));
          rect(c,xx,lid+drop,2,1,'#9cdeec');rect(c,xx,lid+drop+1,1,1,'#65adc8');
          rect(c,xx+1,lid+drop,1,1,'#f7ffff');
        }
        c.restore();
      }
    }else if(cloud){
      for(const side of [-1,1])gleam(c,24+side*7,22,1.3,'#ffdc8c');
    }
    c.restore();
    c.drawImage(hands[step],0,32);
    if(!scene.still&&phase<.13&&focus>.45){
      const flash=1-phase/.13;
      gleam(c,24,33-2*(1-flash),flash*2.3,'#fffbbc');
    }
    c.restore();
  }
  function sky(c,w,h,t,travel,wide){
    const gradient=c.createLinearGradient(0,0,0,h);
    for(const [stop,color] of [[0,'#19143c'],[.3,'#543d7d'],[.63,'#dd757f'],[.86,'#ffcf82'],[1,'#fff7c9']])
      gradient.addColorStop(stop,color);
    rect(c,0,0,w,h,gradient);
    const unit=min(w,h),px=max(1,unit/248);
    const tx=w*(.64-.32*travel),ty=h*.5;
    const sun=c.createRadialGradient(tx,ty,0,tx,ty,unit*.7);
    sun.addColorStop(0,'#ffefad99');sun.addColorStop(.6,'#ffb17b33');sun.addColorStop(1,'#ffb17b00');
    rect(c,0,0,w,h,sun);
    for(let i=0;i<74;i++){
      const x=((i*.381966+1-travel*.18)%1)*w, y=((i*.9147)%1)*h*.63;
      const alpha=.49+.26*sin(t*1.7+i*41);
      c.save();c.globalAlpha*=alpha;
      if(i%8===0)gleam(c,x,y,px*2.2,'#ffdd96');
      else rect(c,x,y,px,px,'#fffde7');
      c.restore();
    }
    // Gold fan-shaped bursts hang behind the row of faces.
    for(let i=0;i<4;i++){
      const age=(t*.31+i*.63)%1,x=w*(.11+.25*i),y=h*(.115+(i%2)*.093);
      const r=unit*(.12+.06*wide)*(1-(1-age)**3);
      c.save();c.globalAlpha*=sin(age*PI)*(.5+.45*wide);
      for(let j=0;j<18;j++){
        const a=j*TAU/18+i,l=r*(j%2?1:.72);
        for(let k=0;k<3;k++){
          const len=l*(1-k*.11);
          rect(c,x+cos(a)*len,y+sin(a)*len+age*age*unit*.11,px,px*1.5,k?'#ffba64':'#ffface');
        }
      }
      c.restore();
    }
  }
  function draw(c,w,h,scene){
    const {party,still}=scene;
    if(!party?.length)return;
    const end=duration(party),t=still?end:max(0,scene.t??scene.age??0),n=party.length;
    // Match the widening tracking shot into a final group portrait on
    // the flash of the last volley. A square-ish formation fits the device.
    const tableau=t>=end-4,wide=tableau?1:ease((t-end+6)/2)*.46;
    const bloom=still?0:1-ease(abs(t-end+4)/.64);
    const pan=sat((t-.8)/(end-6));
    // A short ease only at the ends preserves the time in front of everyone.
    const travel=pan-sin(TAU*pan)*.065;
    const spacing=46,rowH=55;
    const rows=tableau?max(1,round(Math.sqrt(n*spacing*.76*h/(w*rowH)))):max(1,ceil(n/(w>h?21:16)));
    const columns=ceil(n/rows);
    const close=min(h*.8/(rows*rowH),w/69);
    const groupScale=min(h*.73/(rows*rowH),w*.96/(columns*spacing));
    const scale=tableau?groupScale*(still?1:1+.08*(1-ease((t-end+4)/3))):close+(groupScale-close)*wide;
    const limit=max(0,(columns-1)*.5-max(0,w/(2*scale*spacing)-1.14));
    const camera=(2*travel-1)*limit*(1-wide);
    const mid=h*(.53+.029*wide);
    c.save();c.imageSmoothingEnabled=false;
    sky(c,w,h,still?2:t,travel,wide);
    for(let row=0;row<rows;row++){
      const count=ceil((n-row)/rows),y=mid+(row-(rows-1)*.5)*rowH*scale;
      const rail=y+28*scale;
      const last=row===rows-1;
      const curtain=c.createLinearGradient(0,rail,0,rail+scale*(last?19:rowH));
      curtain.addColorStop(0,'#251832');curtain.addColorStop(.75,last?'#512849':'#684464');curtain.addColorStop(1,last?'#3e2241':'#a15d64');
      rect(c,0,rail-2*scale,w,h-rail+2*scale,curtain);
      rect(c,0,rail-2*scale,w,2*scale,'#a8524e');rect(c,0,rail-2*scale,w,scale,'#ffd484');
      c.save();c.beginPath();c.rect(0,0,w,rail-.6*scale);c.clip();
      for(let i=0;i<count;i++){
        const position=i-(count-1)*.5-camera;
        const x=w/2+position*spacing*scale;
        if(x<-26*scale||x>w+26*scale)continue;
        const id=party[i*rows+row];
        performer(c,id,i*rows+row,x,y,scale,still?0:t,position,scene);
      }
      c.restore();rect(c,0,rail-scale,w,scale,'#f9b562');
      if(last){
        const gap=w/max(3,round(w/(44*scale)));
        for(let j=0;j<w/gap;j++){
          for(let k=0;k<17;k++){
            const y=rail+scale*(3+round(6*sin(PI*k/16)));
            rect(c,gap*(j+k/16),y,gap/16,1.15*scale,'#aa5a4b');
            rect(c,gap*(j+k/16),y,gap/16,.48*scale,'#ffd477');
          }
          gleam(c,gap*(j+.5),rail+10*scale,2.3*scale,'#ffc271');
        }
      }
    }
    c.save();c.globalCompositeOperation='lighter';
    const px=max(1,min(w,h)/235);
    for(let i=0;i<48;i++){
      const age=still?i*.619%1:(t*.086+i*.619)%1;
      const x=w*(.5+.56*sin(i*223.9)+.044*sin(age*9+i)-.06*travel),y=h*age;
      const a=sin(i+age*17);
      c.globalAlpha=.27+.43*abs(a);
      rect(c,x,y,px*(1+abs(a)),px*(2.2-abs(a)),i%3?'#ffac50':'#ffe8a5');
    }
    c.restore();
    if(bloom>0){c.globalAlpha*=bloom;rect(c,0,0,w,h,'#ffedbf');}
    c.restore();
  }
  return {draw,duration};
})();
