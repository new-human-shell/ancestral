/* Elsewhen postcards and the rooms behind them share a horizon. */
'use strict';
window.FarmAtlasArt=(()=>{
  const ink='#342436',night='#1d2941',teal='#265672',lagoon='#378b9a',sage='#75ba95',ice='#bce0ce',fire='#d55b3e',ochre='#ad5939',
    amber='#f19c40',gold='#f8c766',warm='#fff1bc',walnut='#753b34',wine='#712f48',blue='#536489',green='#33624b',lime='#99c957';
  const sky={
    day:['#73bada','#95d3e8','#bbe2e0','#f9e9a9','#ffefb2'],
    morning:['#686fa3','#b69bb6','#f7b994','#ffe397','#fff8c9'],
    evening:['#4f4984','#9a638d','#e67d6d','#ffb864','#fff0a7'],
    night:['#151e3c','#222e51','#343c65','#60547b','#9a7188']
  };
  const noise=(x,y,k=0)=>FarmArt.noise(x,y,k);
  function object(a,key,x,y){
    const {r,box,e,f,line}=a;
    e(x,y,13,2,'#37203155');
    switch(key){
      case 'lamp':
        e(x,y-18,12,12,'#ffd47e55');e(x,y,7,2,ink);r(x-2,y-18,5,17,walnut);r(x-1,y-18,2,15,gold);
        f([[x-7,y-26],[x+7,y-26],[x+12,y-12],[x-12,y-12]],ink);
        f([[x-6,y-25],[x+6,y-25],[x+10,y-13],[x-10,y-13]],amber);
        f([[x-4,y-25],[x+1,y-25],[x+3,y-13],[x-6,y-13]],warm);
        r(x+7,y-12,1,5,ink);r(x+6,y-8,3,3,gold);break;
      case 'mug':
        box(x+4,y-11,9,9,warm);r(x+6,y-9,5,4,walnut);
        box(x-9,y-12,16,13,ice);r(x-6,y-10,3,9,warm);r(x+3,y-10,3,9,sage);
        e(x-1,y-12,8,3,ink);e(x-1,y-12,7,2,warm);e(x-1,y-12,5,1,walnut);
        for(let j=0;j<6;j++)r(x-3+Math.sin(j)*2,y-16-j,2,1,'#fff3ceac');break;
      case 'letter':
        box(x-14,y-17,29,18,warm,walnut);line(x-13,y-16,x,y-6,ochre);line(x,y-6,x+13,y-16,ochre);
        line(x-13,y-1,x-6,y-9,ochre);line(x+13,y-1,x+6,y-9,ochre);e(x,y-7,3,3,wine);e(x-1,y-8,2,2,fire);break;
      case 'book':
        box(x-13,y-20,27,21,teal);box(x-12,y-7,25,6,warm,walnut);
        r(x-10,y-4,19,1,gold);r(x-10,y-19,2,13,lagoon);box(x-5,y-16,14,7,gold,blue);r(x-3,y-13,10,1,walnut);r(x+4,y-6,3,8,fire);break;
      case 'flower':
        for(let i=-2;i<=2;i++){
          const u=x+6*i,v=y-24+2*(i*i);
          line(x,y-7,u,v,green,2);e(u,v,4,4,i%2?fire:warm);e(u,v,2,2,gold);
          e(x+i*3,y-12+i,3,2,'#62a552');
        }
        e(x,y-5,7,6,ink);e(x,y-5,6,5,lagoon);box(x-5,y-13,11,5,sage);r(x-4,y-7,2,4,ice);break;
      case 'toy':
        for(const side of [-1,1]){e(x+side*7,y-21,4,4,ink);e(x+side*7,y-21,3,3,ochre);e(x+side*6,y-3,4,4,walnut);}
        e(x,y-7,7,7,ochre);e(x,y-16,10,9,ink);e(x,y-16,9,8,ochre);e(x,y-14,6,4,gold);
        r(x-5,y-19,2,2,ink);r(x+3,y-19,2,2,ink);r(x-2,y-15,4,2,ink);r(x-6,y-8,13,3,fire);r(x+2,y-7,4,6,fire);break;
      case 'music':
        box(x-16,y-24,33,15,walnut,ink,amber);box(x-13,y-21,27,10,ochre);box(x-17,y-12,35,13,ochre,ink,gold);
        e(x-3,y-9,11,4,ink);e(x-3,y-9,7,2,teal);e(x-3,y-9,3,1,fire);
        line(x+12,y-13,x+3,y-8,warm,2);r(x-14,y-3,16,1,ink);r(x+11,y-4,3,3,gold);break;
      case 'bag':
        box(x-7,y-22,14,9,ochre);box(x-15,y-18,31,19,walnut,ink,amber);
        for(const u of [-10,7]){r(x+u,y-17,3,17,amber);r(x+u-1,y-10,5,4,gold);}
        r(x-3,y-12,6,5,ice);r(x-2,y-11,4,1,teal);break;
      case 'clock':
        e(x,y-11,11,11,walnut);e(x,y-11,9,9,warm);
        for(let i=0;i<12;i++)r(x+7*Math.cos(i*Math.PI/6),y-11+7*Math.sin(i*Math.PI/6),1,1,ink);
        line(x,y-11,x-2,y-16,ink);line(x,y-11,x+5,y-9,fire);
        for(const i of [-1,1]){e(x+7*i,y-21,4,3,fire);r(x+6*i,y-2,3,3,ink);}break;
      default:
        box(x-13,y-22,27,23,ochre,ink,gold);box(x-10,y-19,21,17,ice,walnut);
        e(x+4,y-14,3,3,warm);f([[x-9,y-5],[x-1,y-15],[x+4,y-8],[x+8,y-11],[x+9,y-4]],teal);
        r(x-9,y-5,18,2,sage);
    }
  }
  function horizon(a,where,light,y,seed){
    const {w,r,e,f,line,box,fade}=a,col=sky[light],dark=light==='night';
    fade(0,y,col.slice(0,4));
    const sun=Math.floor(w*.73);
    if(dark)for(let j=0;j<w/3;j++)r(noise(j,seed)%w,noise(j,seed+7)%y,1,1,j%3?warm:'#c3cfea');
    const sy=light==='night'||light==='day'?14:y-19;
    for(let i=4;i>0;i--)e(sun,sy,10+i*4,10+i*2,'#fff1bb0d');
    e(sun,sy,10,10,col[4]);if(dark)e(sun-4,sy-3,8,8,col[1]);
    if(!dark)for(let x=0;x<w;x+=37){
      const v=6+noise(x,seed)%Math.max(8,y-13);
      e(x,v,16,1,'#fff5ce75');e(x+4,v-2,9,2,'#ffdcab60');
    }
    if(where==='city'){
      for(let j=0;j<2;j++)for(let x=-4;x<w;){
        const bw=12+noise(x,seed+j)%25,bh=10+noise(x,seed+j+55)%Math.max(12,y-10-j*9);
        const shade=j?dark?night:teal:dark?blue:'#8b7491';
        r(x,y-bh,bw,bh,shade);r(x+4,y-bh-4,5,6,shade);r(x+bw-4,y-bh,4,bh,dark?ink:blue);
        for(let v=y-bh+4;v<y-4;v+=6)for(let u=x+3;u<x+bw-5;u+=5)r(u,v,2,3,noise(u,v)%5<2?dark?gold:ice:dark?blue:lagoon);
        x+=bw+1;
      }
      for(let x=0;x<w;x+=92){
        r(x+12,y-32,2,36,ink);r(x+9,y-31,8,2,ink);
        for(let i=0;i<46;i++)r(x+12+i*2,y-30+Math.sin(i*Math.PI/46)*8,2,1,ink);
      }
    }else{
      for(let j=0;j<2;j++)for(let x=-9;x<w+8;x+=18){
        const v=y-5-noise(x,j+seed)%Math.max(4,Math.floor(y/(2+j)));
        f([[x-21,y],[x,v],[x+31,y]],j?dark?night:teal:dark?blue:'#967690');
        if(where==='winter')f([[x-6,v+(y-v)*.29],[x,v],[x+9,v+(y-v)*.29],[x+1,v+4]],ice);
      }
      if(where==='coast'){
        r(0,y-8,w,16,dark?night:lagoon);
        for(let i=0;i<90;i++)r(noise(i,seed)%w,y-8+i%15,3+i%6,1,i%2?ice:blue);
        for(let i=0;i<8;i++)r(sun-i*2+(i%2)*3,y-8+i*2,5+i*3,1,col[4]);
      }
    }
  }
  function postcard(c,q,light,include=true){
    const a=FarmPlacesArt.kit(c),{r,e,f,line,box,w,h}=a;
    const y=h-22;
    horizon(a,q.where,light,y,seedOf(q));
    r(0,y,w,22,q.where==='winter'?ice:q.where==='coast'?lagoon:green);
    if(q.where==='coast'){
      for(let i=0;i<28;i++)r(noise(i,32)%w,y+2+i%18,8,1,sage);
      r(43,y-23,1,24,ink);f([[41,y-22],[41,y-3],[24,y-3]],warm);f([[44,y-16],[44,y-3],[55,y-3]],fire);r(25,y-1,31,4,walnut);
    }else if(q.where!=='city'){
      box(24,y-17,43,28,ochre,walnut);f([[16,y-15],[44,y-35],[74,y-15]],ink);
      f([[21,y-17],[44,y-32],[70,y-17]],wine);
      box(41,y-6,9,17,teal);
      for(const x of [29,54]){r(x,y-10,8,10,gold);r(x+4,y-10,1,9,walnut);r(x,y-6,8,1,walnut);}
      if(q.where==='winter')line(18,y-16,44,y-35,warm,3);
    }
    if(include){
      r(0,h-10,w,10,ink);r(0,h-10,w,2,ochre);object(a,q.prop,w-28,h-11);
    }
  }
  const seedOf=q=>Array.from(q.title||'').reduce((n,c)=>(n*31+c.codePointAt(0))%11003,1);
  function paint(c,q,light){
    const a=FarmPlacesArt.kit(c),{r,e,f,line,box,table,books,sign,window:win,plank,stamp,flowers}=a;
    const where=q.where,seed=seedOf(q),dark=light==='night',snow=where==='winter',sea=where==='coast',city=where==='city';
    const indoor=['kitchen','cafe','study'].includes(where);
    if(indoor){
      const palettes={kitchen:['#b46943','#d28457'],cafe:['#3f665d','#508273'],study:['#644358','#82586a']};
      a.room(...palettes[where],0,83);
      a.rug(55,136,226,36,where==='study'?[teal,blue,sage]:[wine,fire,gold]);
      for(const x of [95,205])win(x,22,41,47,dark);
      for(let x=16;x<330;x+=15){r(x,10,10,5,walnut);r(x,10,10,1,gold);}
      if(where==='kitchen'){
        for(const x of [20,255]){box(x,18,59,34,ochre,walnut,gold);for(let j=0;j<2;j++){box(x+4+j*26,22,24,26,amber,walnut,gold);r(x+18+j*14,32,2,5,ink);}}
        for(const x of [157,175,189]){line(x,15,x,38,ink);e(x,43,7,7,ink);e(x-1,42,5,5,blue);}
      }else if(where==='study'){
        for(const x of [16,145,257])FarmAnnexArt.shelf(a,x+3,78,3);
      }else{
        box(18,21,63,43,green,ink,amber);a.text(49,29,'COFFEE');for(let j=0;j<4;j++){r(25,39+j*5,26+j*4,1,ice);r(69,39+j*5,5,1,gold);}
        for(const x of [150,172,194]){r(x,8,1,26,ink);e(x,40,4,5,gold);f([[x-9,38],[x,28],[x+9,38]],fire);}
      }
      for(const x of [95,205])f([[x,71],[x+40,71],[x+67,148],[x+19,148]],dark?'#8bbcff26':'#ffdb7e33');
    }else{
      horizon(a,where,light,80,seed);
      r(0,sea?86:80,338,151,snow?'#d8e8e5':sea?'#ebc17a':city?'#6b6071':'#82b851');
      if(city){
        for(let y=85;y<232;y+=14)for(let x=(y%2)*-15;x<338;x+=30)box(x,y,31,15,'#73697b','#564c63','#867986');
        r(0,126,338,34,'#505065');for(let x=0;x<338;x+=25)r(x,143,13,1,amber);
      }else{
        for(let i=0;i<280;i++)r(noise(seed,i)%338,88+noise(i,seed)%142,1+i%4,1,snow?'#99baca':sea?'#d8935d':lime);
        if(!sea){
          for(const x of [8,86,250,337]){
            stamp(snow?'pine':'tree',x,96,1);
            if(snow)for(let j=0;j<5;j++)e(x+j*4-10,68+noise(j,x)%16,5,2,warm);
          }
          if(!snow){flowers(119,110,6);flowers(207,103,5);flowers(98,189,6);}
        }
      }
      if(sea){
        for(const x of [5,52,104,198,244,290,334]){box(x-3,68,7,23,walnut);r(x-3,69,6,4,ice);}
        line(0,75,338,75,walnut,2);
      }
    }
    // Five objects match the walk targets. The middle one is the player's.
    box(32,77,39,35,walnut,ink,amber);box(29,74,45,7,fire,ink,amber);
    r(36,87,31,4,ink);r(42,95,20,10,warm);a.text(52,97,'POST',wine);
    table(167,108,68);object(a,q.prop,167,85);
    box(253,54,48,57,walnut,ink,gold);box(258,58,38,41,teal);
    for(const [x,y] of [[264,61],[279,67],[267,78]]){box(x,y,14,14,ice,ink);r(x+2,y+2,10,8,lagoon);r(x+4,y+4,4,3,gold);}
    a.text(277,102,'MORE',warm);
    for(let i=0;i<2;i++)box(35+i*45,177,6,22,walnut);
    for(let i=0;i<3;i++)box(29,166+i*6,61,6,where==='cafe'?fire:ochre,ink,amber);
    box(25,185,69,8,walnut,ink,amber);table(272,200,64);
    FarmAnnexArt.paper(a,266,171);books(247,179,4);line(282,180,291,162,teal,2);
    sign(166,212,'TRAIN',teal);
    if(dark)r(0,0,338,232,'#15173845');
    if(light==='evening')r(0,0,338,232,'#dc46331f');
    return (d,p,clock,now)=>{
      d.drawImage(c,0,0);
      if(snow)for(let i=0;i<75;i++){
        const x=(noise(i,125)%338+clock*9)%338,y=(noise(i,431)%232+clock*(13+i%7))%232;
        p.rect(x,y,i%4?1:2,i%4?1:2,warm);
      }
      if(sea)for(let i=0;i<20;i++)p.rect(noise(i,seed)%338+Math.sin(clock+i)*4,73+i%13,5,1,'#fff8ccac');
      if(q.prop==='lamp'||dark){
        for(let i=3;i>0;i--)p.ellipse(167,68,14*i,10*i,'#ffb94216');
      }
      if(q.prop==='mug')for(let i=0;i<8;i++)p.rect(166+Math.cos(clock*3+i*.7)*3,68-i,2,1,'#fff2d89e');
      if(FarmAtlas.due(q,now))p.ellipse(59,158+Math.sin(clock*2)*2,2,2,gold);
    };
  }
  return {object,postcard,paint};
})();
