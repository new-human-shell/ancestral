/* Game-space drawings for Mark and Susie’s house. All the strokes, including the letters,
   land on the pixel grid. No camera textures are used to draw these objects. */
'use strict';
window.FarmLoftArt=(()=>{
  const ink='#2c2034',cream='#fff1cd';
  // Each column is a seven-bit vertical strip with the top bit at the bottom.
  const letters={
    ' ':[0,0,0],A:[126,9,9,9,126],B:[127,73,73,73,54],C:[62,65,65,65,34],
    D:[127,65,65,34,28],E:[127,73,73,73,65],F:[127,9,9,9,1],G:[62,65,73,73,122],
    H:[127,8,8,8,127],I:[65,127,65],J:[32,64,65,63,1],K:[127,8,20,34,65],
    L:[127,64,64,64],M:[127,2,12,2,127],N:[127,4,8,16,127],O:[62,65,65,65,62],
    P:[127,9,9,9,6],Q:[62,65,81,33,94],R:[127,9,25,41,70],S:[38,73,73,73,50],
    T:[1,1,127,1,1],U:[63,64,64,64,63],V:[31,32,64,32,31],W:[63,64,56,64,63],
    X:[99,20,8,20,99],Y:[3,4,120,4,3],Z:[97,81,73,69,67],
    0:[62,81,73,69,62],1:[66,127,64],2:[98,81,73,73,70],3:[34,65,73,77,50],
    4:[24,20,18,127,16],5:[39,69,69,69,57],6:[62,73,73,73,48],7:[1,113,9,5,3],
    8:[54,73,73,73,54],9:[6,73,73,73,62],'-':[8,8,8],'.':[96,96],'/':[96,16,8,4,3],
    '+':[8,8,62,8,8],"'":[3],':':[54],',':[64,32],'!':[95],'?':[2,1,81,9,6],
    '&':[54,73,86,32,80],'#':[20,127,20,127,20],'(':[62,65],')':[65,62],
    '$':[36,42,127,42,18],'·':[8],'%':[99,19,8,100,99]
  };
  // Ratios describe the illustrated view, independent of its source size.
  const ratio={up:.75,down:.78,wave:1,books:1.02,'books-top':2.36,'books-base':2.5,toys:1.16,
    play:1.17,moon:.93,barn:1.44,hay:1.65,stable:1.36,bench:1.82,window:.75,room:1.36,
    sofa:1.16,'sofa-chaise':1,corner:1.18,lamp:.68,sail:.8,posters:1.7,tent:1.34,inside:1.34,
    sheet:1.34,tv:307/448,'tv-centre':.8,'tv-top':.8,'tv-dvd':.72,'tv-tapes':.8,
    'tv-discs':.72,'tv-vhs':.7,'tv-ps2':1.94,'tv-snes':1.4,'tv-stack':1.5,'tv-n64':599*.78/405,
    'left-games':.72,'right-games':.78,'left-top':1.34,'left-2':1.65,'left-3':1.62,
    'left-4':1.6,'left-base':1.68,'right-tins':1.74,'right-top':1.3,'right-2':1.28,'right-3':.72,chest:1.2};
  const rooms=[window.FarmHomeChristmas,window.FarmHomeKitchen,window.FarmHomeLiving,window.FarmHomeTree];
  for(const draw of rooms)if(draw)Object.assign(ratio,draw.ratios);
  const cache=new Map(),busy=new Set();
  let used=0;
  function get(id,level=1,cart=-1){
    if(!Object.hasOwn(ratio,id)){
      const art=FarmScarborough.spot(id)?.art;
      // These eight tiny wire ornaments share the hand-drawn panorama.
      return art?.startsWith('portrait-')?FarmMantel.picture(+art.slice(9)):null;
    }
    if(id!=='tv-n64'||!Number.isInteger(cart)||!FarmScarborough.spot(id).items[cart])cart=-1;
    const key=id+':'+level+':'+cart;
    if(cache.has(key)){
      const c=cache.get(key);cache.delete(key);cache.set(key,c);return c;
    }
    if(busy.has(id))throw new Error('Recursive loft sprite '+id);
    busy.add(id);
    const c=document.createElement('canvas'),a=cart>=0?132/87:ratio[id];
    const size=[0,264,432,720,1120][level];
    c.width=Math.round(size*Math.min(1,a));c.height=Math.round(size/Math.max(1,a));
    const d=c.getContext('2d',{alpha:false}),sx=c.width/240,sy=c.height/240;
    d.imageSmoothingEnabled=false;
    const X=x=>Math.round(sx*x),Y=y=>Math.round(sy*y);
    function r(x,y,w,h,color){
      if(!w||!h)return;
      const l=X(x),t=Y(y);d.fillStyle=color;
      d.fillRect(l,t,X(x+w)-l||Math.sign(w),Y(y+h)-t||Math.sign(h));
    }
    function frame(x,y,w,h,fill,border=ink,n=1){
      r(x,y,w,h,border);
      if(fill&&w>2*n&&h>2*n)r(x+n,y+n,w-2*n,h-2*n,fill);
    }
    function line(x,y,u,v,color,n=1){
      const steps=Math.max(1,Math.ceil(Math.max(Math.abs((u-x)*sx),Math.abs((v-y)*sy))));
      for(let i=0;i<=steps;i++)r(x+(u-x)*i/steps,y+(v-y)*i/steps,n,n,color);
    }
    function oval(x,y,rx,ry,color){
      const h=Math.max(1,Y(ry)),cx=X(x),cy=Y(y);d.fillStyle=color;
      for(let j=-h;j<=h;j++){
        const dx=Math.round(rx*sx*Math.sqrt(1-j*j/((h+.25)**2)));
        d.fillRect(cx-dx,cy+j,2*dx+1,1);
      }
    }
    function poly(coords,color){
      const pts=coords.map(([x,y])=>[X(x),Y(y)]);
      const ys=pts.map(p=>p[1]);d.fillStyle=color;
      for(let j=Math.min(...ys);j<Math.max(...ys);j++){
        const xs=[];
        for(let m=0;m<pts.length;m++){
          const [x,y]=pts[m],[u,v]=pts[(m+1)%pts.length];
          if((j>=y)!==(j>=v))xs.push(Math.round(x+(u-x)*(j+.5-y)/(v-y)));
        }
        xs.sort((a,b)=>a-b);
        for(let i=0;i+1<xs.length;i+=2)d.fillRect(xs[i],j,xs[i+1]-xs[i],1);
      }
    }
    function label(str,x,y,w,h,color=ink,align='center',vertical=false){
      if(!str||w<=0||h<=0)return;
      const chars=Array.from(String(str).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").replace(/[—–]/g,'-').toUpperCase(),s=>letters[s]||letters[' ']);
      const count=chars.reduce((sum,l)=>sum+l.length+1,-1);
      const width=vertical?Y(h):X(w),height=vertical?X(w):Y(h);
      if(width<2||height<2)return;
      const size=Math.min(height/7,width/count);
      const dy=Math.min(height/7,size*1.32),dx=Math.min(width/count,size*1.42);
      const top=Math.round((height-7*dy)/2);
      d.save();d.translate(X(x),Y(y));
      if(vertical){d.translate(X(w),0);d.rotate(Math.PI/2);}
      d.fillStyle=color;
      let at=align==='left'?0:(width-dx*count)*(align==='right'?1:.5);
      for(const ch of chars){
        for(const bits of ch){
          const start=Math.round(at),end=Math.round(at+dx);
          for(let i=0;i<7;i++)if(bits&(1<<i)){
            const t=Math.round(i*dy);d.fillRect(start,top+t,end-start,Math.round((i+1)*dy)-t);
          }
          at+=dx;
        }
        at+=dx;
      }
      d.restore();
    }
    function sprite(name,x,y,w,h){
      const child=get(name,Math.max(1,level-1));
      if(child)d.drawImage(child,X(x),Y(y),X(x+w)-X(x),Y(y+h)-Y(y));
    }
    const k={r,frame,oval,line,poly,sprite,level,cart,ink,cream,items:FarmScarborough.spot(id)?.items||[],
      text:label,vtext:(str,x,y,w,h,color)=>label(str,x,y,w,h,color,'center',true)};
    r(0,0,240,240,ink);
    try{
      if(![window.FarmLoftGames,window.FarmLoftToys,window.FarmLoftRoom,window.FarmLoftMedia,...rooms]
          .some(draw=>draw?.(id,k)))throw new Error('No drawing for '+id);
    }finally{busy.delete(id);}
    cache.set(key,c);used+=c.width*c.height;
    while(used>4200000){
      const first=cache.keys().next().value,old=cache.get(first);
      used-=old.width*old.height;cache.delete(first);
    }
    return c;
  }
  return {get,has:id=>Object.hasOwn(ratio,id)||!!FarmScarborough.spot(id)?.art.startsWith('portrait-'),ids:Object.keys(ratio)};
})();
