/* The pocket map has one orientation at every scale. A label can slide
   clear of its neighbours, but its pin and the footpath underneath never do. */
'use strict';
window.FarmCartography=(()=>{
  const countries=[
    ['us','USA','United States',-129,51,-64,23,'seattle santabarbara losangeles escondido carlsbad lajolla sandiego pasadena saltlake austin boone charlotte wilmington chapel greenville woodstock rockyriver newyork'],
    ['ca','Canada','Canada',-142,74,-49,40,'edmonton waterloo'],
    ['gb','UK','United Kingdom',-12,60,5,48,'london'],
    ['fr','France','France',-7,52,11,40,'paris'],
    ['in','India','India',63,39,101,5,'hyderabad'],
    ['kp','조선','North Korea',122,44,133,36,'pyongyang'],
    ['kr','한국','South Korea',122,40,133,32,'seoul'],
    ['cn','China','China',70,55,139,16,'changchun beijing shanghai fujian yunnan']
  ].map(([id,label,name,...r])=>({id,label,name,ids:r.pop().split(' '),bounds:r}));
  const country=id=>countries.find(c=>c.ids.includes(id));
  const cityFor=p=>FarmTowns.cityFor(p.id)||(p.id.startsWith('exchange-')?'newyork':'');
  const paper='#fff4be',ink='#212741',ruby='#cb4240',sea='#21618a';
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  const neighbours=city=>FarmTowns.all.flatMap(c=>{
    const path=FarmTowns.route(city.id,c.id);
    return path.length===1?path:[];
  });
  function compass(a){
    const {w,e,r,text}=a,x=w-16,y=17;
    e(x,y,13,13,ink);e(x,y,12,12,'#e3be78');e(x,y,11,11,'#243b54');
    text(x,y-9,'N',paper);
    for(let i=0;i<7;i++){
      const tip=Math.floor((6-i)/3);
      r(x-i,y+2-tip,1,tip*2+1,'#dc9757');r(x+i,y+2-tip,1,tip*2+1,'#ffe5a7');
      r(x-tip,y+2+i,tip*2+1,1,paper);r(x-tip,y+2-i,tip*2+1,1,'#ff584b');
    }
    e(x,y+2,1,1,ink);
  }
  // FarmLand is a quarter-degree raster, including US state borders.
  // Deliberate north/south exaggeration lets small screens show more doors.
  function region(scope,here){
    const image=canvas(288,196),a=FarmPlacesArt.kit(image),{w,h,d,line,r,e}=a;
    const [west,north,east,south]=scope?.bounds||[-180,90,180,-70];
    const pin=c=>({x:(c.lon-west)*w/(east-west),y:(north-c.lat)*h/(north-south)});
    const land=FarmLand(),towns=FarmTowns.all;
    const cell=(lon,lat)=>clamp(Math.floor((90-lat)*4),0,719)*1440+clamp(Math.floor((lon+180)*4),0,1439);
    const city=scope&&towns.find(c=>scope.ids.includes(c.id));
    const focus=city&&land[cell(city.lon,city.lat)];
    const img=d.createImageData(w,h),grid=new Uint8Array(w*h),rgb=img.data;
    const greens=[0xa0c762,0xbad668,0xdbce73,0x8dc477,0x93bf66,0xb7d37a];
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
      const lon=west+(east-west)*(x+.5)/w,lat=north-(north-south)*(y+.5)/h;
      const pos=cell(lon,lat),k=land[pos],l=x?grid[i-1]:k,t=y?grid[i-w]:k;
      grid[i]=k;
      const seed=(pos*77+x*7+y*23)%113,ice=Math.abs(lat)>66;
      const faded=scope&&(scope.id==='us'?k<199:k!==focus);
      let c;
      if(k){
        c=faded?0x67ae90:ice?0xe4ebda:greens[k%greens.length];
        if(!l||!t)c=0x306454;
        else if(l!==k||t!==k)c=0x60925d;
        else if(seed<6)c=faded?0x77b69a:ice?0xffffff:0xc7dc8c;
      }else{
        const near=land[pos+1440]||land[pos-1440]||land[pos+1]||land[pos-1];
        c=l||t?0xbbf5de:near?0x60d2c4:y%24===0||x%24===0?0x428eb2:0x307da4;
        if(seed===1)c=0x5ba7c0;
      }
      rgb[4*i]=c>>16;rgb[4*i+1]=(c>>8)&255;rgb[4*i+2]=c&255;rgb[4*i+3]=255;
    }
    d.putImageData(img,0,0);
    for(let y=7;y<h-3;y+=9)for(let x=5+(y*7)%23;x<w-4;x+=29){
      if(!grid[y*w+x]&&!grid[y*w+x+4]){
        r(x,y,3,1,'#60b7cc');r(x+3,y-1,2,1,'#60b7cc');
      }
    }
    const dots=towns.filter(c=>!scope||scope.ids.includes(c.id));
    // Keep only actual one-leg roads; the routes run through the same
    // crossroads that the arrows on the ground use.
    for(const town of dots)for(const {to} of neighbours(town)){
      if(town.id>to.id||!dots.includes(to))continue;
      const p=pin(town),q=pin(to),n=Math.ceil(Math.hypot(q.x-p.x,q.y-p.y)/4);
      line(p.x,p.y,q.x,q.y,'#6a5346',2);
      for(let i=0;i<n;i++)r(p.x+(q.x-p.x)*i/n,p.y+(q.y-p.y)*i/n,2,1,paper);
    }
    for(const c of dots){
      const {x,y}=pin(c);
      e(x,y,2,2,ink);r(x-1,y-1,2,2,paper);
    }
    const entries=(scope?dots:countries).map(c=>{
      const current=scope?c.id===here.id:c.ids.includes(here.id);
      // On the world view anchor a country at a playable city. The active
      // country always points to the player's city, even with several ports.
      const target=scope?c:current?here:towns.find(t=>t.id===c.ids[0]);
      return {...pin(target),id:c.id,name:c.label||c.name,title:c.name,current,
        kind:scope?'city':'country'};
    });
    return {image,entries};
  }

  function square(city,w){
    // Derive both the picture and its pins from the same street plan as
    // the walking view. Half scale keeps the compass readable on phones.
    const map=FarmTownStreets.make(city,w.time,neighbours(city));
    const image=canvas(map.w/2,map.h/2),d=image.getContext('2d');
    d.scale(.5,.5);map.paint(d,FarmArt.brush(d),0,w.time);
    const pin=p=>({x:p.x/2,y:p.y/2});
    const entries=map.targets.map(t=>{
      if(t.next){
        const to=FarmTowns.all.find(c=>c.id===t.next);
        return {...pin(t),kind:'city',id:to.id,name:to.name,title:t.label,road:true};
      }
      const airport=t.id==='airport',id=airport?'airport':t.to,place=w.byId.get(id);
      const name=airport?(city.id==='pyongyang'?'평양국제비행장':city.id==='boone'?'Airport bus':city.code+' Airport'):
        t.id==='duck-pond'?'Duck Pond':t.id==='family-nc'?'Family St':place?.label||t.label;
      return {...pin(t),kind:'gate',id,name,title:place?.title||name};
    });
    const game=w.game;
    return {image,entries,you:city.id===FarmTowns.key&&game.area==='crossroads'?pin(game.player):null};
  }

  // A lightweight floor plan for the homestead and any scene too large
  // to unfold at full resolution. Obstacles and structures keep their bounds.
  function plan(game){
    const {x,y,w,h}=game.bounds,out=game.scene==='outside';
    const image=canvas(320,196),{r,line,box,e}=FarmPlacesArt.kit(image);
    const X=u=>Math.round(12+(u-x)*296/w),Y=v=>Math.round(25+(v-y)*157/h);
    r(0,0,320,196,out?'#80b957':'#50343a');
    if(out){
      for(let i=0;i<740;i++){
        const u=FarmArt.noise(5,i)%320,v=FarmArt.noise(i,23)%196;
        r(u,v,2,1,i%4?'#98c663':'#58955b');
        if(i%13===2)r(u,v-1,1,1,'#ffe592');
      }
      for(const t of game.targets)if(t.kind==='door'){
        line(X(t.x)-4,Y(t.y),X(t.x)-4,Y(148),'#eac975',9);
      }
      r(0,Y(148)-9,320,18,'#d69c54');r(0,Y(148)-7,320,14,'#f2cf85');
    }else{
      box(10,20,301,165,'#efc582',ink,'#ffda90');
      for(let v=23;v<184;v+=8)r(12,v,297,1,'#dda875');
    }
    for(const b of game.blocks){
      const u=X(b.x),v=Y(b.y),bw=Math.max(3,X(b.x+b.w)-u),bh=Math.max(3,Y(b.y+b.h)-v);
      if(b.key==='tree'||b.key==='pine'){
        r(u,v-5,2,6,'#633e34');e(u,v-6,5,6,'#276351');e(u-1,v-8,4,4,'#4b9552');r(u-2,v-11,2,2,'#9cd76d');
      }else if(b.key==='cottage'){
        box(u,v,bw,bh,'#eec16c',ink,'#fff2b2');
        for(let n=0;n<15;n++)r(u+n-3,v+3-n,bw+6-2*n,1,n%3?'#be5034':'#e47949');
        box(u+Math.floor(bw/2)-4,v+7,9,bh-6,'#814332',ink,'#f8ab50');
        for(const dx of [4,bw-11])box(u+dx,v+7,7,8,'#8bdaec',ink,paper);
      }else if(b.key==='water')r(u,v,bw,bh,'#52b9ce');
      else box(u,v,bw,bh,out?'#ad965e':'#a05f47','#704848','#edb466');
    }
    return {image,X,Y};
  }
  function local(w){
    const {game}=w,art=canvas(1,1);
    let image,X,Y;
    if(FarmGame.roomPlan?.(art)){
      image=canvas(320,210);
      const d=image.getContext('2d');
      // Preserve relative east/west and north/south positions even on
      // a very long shopfront or a narrow stairwell.
      d.fillStyle='#254052';d.fillRect(0,0,image.width,image.height);
      d.imageSmoothingEnabled=true;
      d.drawImage(art,0,0,image.width,image.height);
      X=x=>x*image.width/art.width;Y=y=>y*image.height/art.height;
    }else ({image,X,Y}=plan(game));
    const at=p=>({x:X(p.x),y:Y(p.y)});
    const discovery=w.byId.get(game.area)?.discovery;
    const entries=game.targets.filter(t=>(['portal','door','exit'].includes(t.kind)||
        discovery&&['keepsake','tickets'].includes(t.id))&&
        (t.id!=='we-entry'||t.to==='we-austin')&&Number.isFinite(t.x)&&Number.isFinite(t.y))
      .map(t=>{
        const p=w.byId.get(t.to);
        if(t.kind==='look')return {...at(t),kind:'walk',target:t,id:t.id,name:'✓ '+t.label,title:discovery};
        const name=t.id==='road-sign'?'Crossroads':t.id==='family-nc'?'Mark & Susie':
          t.kind==='door'&&t.id==='home'?'Home':t.to==='outside'&&game.area==='parents'?'Side street':
          t.to==='parents-yard'?t.label:p?.label||t.label?.split(' · ')[0]||'Exit';
        return {...at(t),kind:'walk',target:t,id:t.id,name,title:t.label||name};
      });
    return {image,entries,you:at(game.player)};
  }

  // The dot is a position. The adjoining name is an independent target.
  // Pack the names in CSS pixels, accounting for the actual font and viewport.
  function fit(rect,labels,points){
    const taken=[{x:rect.width-17,y:17,w:34,h:34}];
    const inside=(x,y,c,gap=0)=>Math.abs(x-c.x)<c.w/2+gap&&Math.abs(y-c.y)<c.h/2+gap;
    for(const el of labels){
      const {x,y}=el,choices=[el.w,Math.min(62,el.w),44];
      let best;
      for(const w of choices){
        const h=el.h;
        for(let cy=h/2+1;cy<=rect.height-h/2;cy+=3)for(let cx=w/2+1;cx<=rect.width-w/2;cx+=4){
          const cost=Math.abs(cy-y)+1.2*Math.abs(cx-x);
          if(best&&cost>=best.score)continue;
          if(taken.some(c=>Math.abs(c.x-cx)<(w+c.w)/2+1&&Math.abs(c.y-cy)<(h+c.h)/2+1))continue;
          const rect={x:cx,y:cy,w,h};
          const score=cost+points.reduce((n,p)=>n+(inside(p.x,p.y,rect,3)?160:0),0);
          if(!best||score<best.score)best={...rect,score};
        }
        if(best)break;
      }
      if(!best)continue;
      taken.push(best);el.box=best;
    }
  }
  function draw(parent,level,city,w,choose){
    const model=level==='here'?local(w):level==='city'?square(city,w):
      region(level==='country'?country(city.id):null,FarmTowns.here());
    const {image,entries,you}=model;
    const box=document.createElement('div'),layer=canvas(image.width,image.height);
    box.className='ow-plate ow-chart';box.dataset.level=level;
    layer.setAttribute('aria-hidden','true');
    box.append(layer);parent.append(box);
    const a=FarmPlacesArt.kit(layer);
    for(const p of entries){
      const b=p.el=document.createElement('button'),name=document.createElement('span');
      b.type='button';b.className='ow-label'+(p.road?' ow-road':'');
      b.dataset[p.kind]=p.id;b.title=p.title;b.setAttribute('aria-label',p.title);
      if(p.current)b.setAttribute('aria-current','location');
      name.textContent=p.name;b.append(name);b.onclick=()=>choose(p);box.append(b);
    }
    let previous=0;
    function paint(){
      const width=box.clientWidth,height=box.clientHeight;
      if(!width||width===previous)return;
      previous=width;
      const sx=width/image.width,sy=height/image.height;
      a.d.drawImage(image,0,0);compass(a);
      for(const p of entries){p.el.hidden=false;p.el.style.width='';}
      const labels=entries.map(p=>({p,x:p.x*sx,y:p.y*sy,w:p.el.offsetWidth,h:p.el.offsetHeight}));
      const points=you?[...labels,{x:you.x*sx,y:you.y*sy}]:labels;
      fit({width,height},labels,points);
      for(const {p,box:pos} of labels){
        if(!pos){p.el.hidden=true;continue;}
        const x=pos.x/sx,y=pos.y/sy;
        Object.assign(p.el.style,{width:pos.w+'px',left:pos.x+'px',top:pos.y+'px'});
        a.line(p.x,p.y,x,y,ink,2);a.line(p.x,p.y,x,y,paper);
      }
      for(const p of entries){
        a.e(p.x,p.y,4,4,ink);a.e(p.x,p.y,3,3,p.current?ruby:p.road?'#75ece5':paper);a.e(p.x,p.y,1,1,p.current?paper:ink);
      }
      if(you){
        const {x,y}=you;
        a.e(x,y,7,7,ink);a.e(x,y,6,6,paper);a.e(x,y,4,4,ruby);
        a.r(x-1,y-2,2,2,'#fff3d9');
      }
    }
    layer.onclick=e=>{
      const r=layer.getBoundingClientRect(),dx=r.width/image.width,dy=r.height/image.height;
      const distance=p=>Math.hypot(e.clientX-r.left-p.x*dx,e.clientY-r.top-p.y*dy);
      const target=entries.slice().sort((a,b)=>distance(a)-distance(b))[0];
      if(target&&distance(target)<17)choose(target);
    };
    paint();
    const observer=new ResizeObserver(()=>{if(!box.isConnected)observer.disconnect();else paint();});
    observer.observe(box);
    return entries;
  }
  return {countries,country,cityFor,draw};
})();
