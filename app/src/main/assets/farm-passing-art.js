/* Bits small enough to fit between two hands. One pixel is the same
   unit as a button on a townsperson's shirt. No textures or downloads. */
'use strict';
window.FarmPassingArt=(()=>{
  const {mod,mix}=FarmPassingData;
  const C={
    ink:'#30233a',black:'#231f31',charcoal:'#42354d',navy:'#284261',gray:'#766782',metal:'#7999af',
    silver:'#bddadd',cloud:'#def5ed',sky:'#87c8ed',lapis:'#5186c1',blue:'#355696',cyan:'#78e2e4',
    linen:'#fff1ce',paper:'#fff7e9',butter:'#ffe694',oat:'#efcc89',gold:'#fdb93d',honey:'#d78930',
    fire:'#f28c34',orange:'#e4642e',blush:'#ffc9aa',peach:'#e99779',rose:'#d2586d',red:'#bb3748',
    wine:'#802d48',pink:'#ff9ab4',berry:'#b95589',lilac:'#c795d2',iris:'#765d9f',plum:'#573766',
    bark:'#563237',wood:'#955339',clay:'#bc7047',sand:'#daa162',copper:'#b4582d',pine:'#224745',
    teal:'#24705e',lake:'#2d8d88',mint:'#74c7a1',green:'#459657',sprout:'#8bc95c',pea:'#d0e35b',
    shade:'#361b3658',light:'#fff0b85e',mist:'#cbebfc7c'
  };
  const {ink,black,charcoal,navy,gray,metal,silver,cloud,sky,lapis,blue,cyan,linen,paper,butter,oat,gold,honey,
    fire,orange,blush,peach,rose,red,wine,pink,berry,lilac,iris,plum,bark,wood,clay,sand,copper,pine,teal,lake,
    mint,green,sprout,pea,shade,light,mist}=C;
  const wave=(n,amount=1)=>Math.round(Math.sin(n)*amount);
  const pi=Math.PI;
  const hash=(i,j,seed=0)=>FarmArt.noise(i|0,j|0,seed);
  const shadeAt=(p,x,y,u=5)=>p.ellipse(x,y,u,1,shade);
  function line(p,x,y,u,v,color,size=1){
    const r=p.rect;
    x=Math.round(x);y=Math.round(y);u=Math.round(u);v=Math.round(v);
    const dx=Math.abs(u-x),dy=-Math.abs(v-y),fx=x<u?1:-1,fy=y<v?1:-1;
    let err=dx+dy,limit=dx-dy+2;
    while(limit-->0){
      r(x,y,size,size,color);if(x===u&&y===v)break;
      const z=err*2;
      if(z>=dy){err+=dy;x+=fx;}
      if(z<=dx){err+=dx;y+=fy;}
    }
  }
  function curve(p,x,y,u,v,sag,color,size=1){
    let lastX=x,lastY=y;
    for(let i=1;i<=8;i++){
      const q=i/8,X=mix(x,u,q),Y=mix(y,v,q)+4*sag*q*(1-q);
      line(p,lastX,lastY,X,Y,color,size);lastX=X;lastY=Y;
    }
  }
  function frame(p,x,y,u,v,c,edge=ink,lit=null){
    p.rect(x,y,u,v,edge);p.rect(x+1,y+1,u-2,v-2,c);
    if(lit)p.rect(x+1,y+1,u-2,1,lit);
  }
  function star(p,x,y,c=paper,z=2){
    p.rect(x-z,y,2*z+1,1,c);p.rect(x,y-z,1,z*2+1,c);
    if(z>2)p.rect(x-1,y-1,3,3,butter);
  }
  function glint(p,x,y,n,offset=0,c=linen){
    const t=mod(Math.floor(n)+offset,47);
    if(t>13)return;
    star(p,x,y,c,t<4||t>9?1:2);
  }
  function heart(p,x,y,c=rose){
    const {rect:r}=p;
    r(x-3,y-3,2,1,c);r(x+1,y-3,2,1,c);
    r(x-4,y-2,8,2,c);r(x-3,y,6,1,c);r(x-2,y+1,4,1,c);r(x-1,y+2,2,1,c);
    r(x-3,y-2,2,1,blush);
  }
  function vapor(p,x,y,n,c='#fdeed6ba'){
    for(let i=0;i<3;i++){
      const t=mod(Math.floor(n*.85)+4*i,13),u=x+wave(n*.27+t*.6+i,1);
      if(t<11)p.rect(u,y-t,1+(t<5?1:0),3,c);
    }
  }
  function ring(p,x,y,z=3,c=cloud){
    p.rect(x-z+1,y-1,z*2-1,1,c);p.rect(x-z+1,y+1,z*2-1,1,c);
    p.rect(x-z,y,1,1,c);p.rect(x+z,y,1,1,c);
  }
  function butterfly(p,x,y,n,c=pink){
    const {rect:r}=p,b=wave(n,2);
    r(x-3+b,y-1,3-b,2,c);r(x+1,y-1,3-b,2,c);r(x,y-1,1,3,ink);
    r(x-2,y+1,1,1,butter);r(x+2,y+1,1,1,butter);
  }
  function sparrow(p,x,y,n,dir=1,redWing=false){
    const {rect:r,ellipse:e}=p;
    const t=mod(Math.floor(n),55),step=t===9||t===27?1:0,y0=y-step;
    const down=t>30&&t<36,eye=y0-(down?3:7),u=x+dir*(down?5:3);
    r(x-2,y-2,1,2,wood);r(x+1,y-2,1,2,wood);
    e(x,y0-4,4,2,ink);e(x,y0-4,3,2,redWing?red:wood);
    r(x-2,y0-3,5,1,linen);r(x-dir*5-1,y0-5,3,1,ink);
    e(u,eye,2,2,redWing?red:ink);r(u,eye,1,1,paper);
    r(u+dir*2+(dir<0?-1:0),eye+1,2,1,gold);
    r(x-2,y0-5,4,1,redWing?pink:sand);
    if(t<5&&n)r(x-2,y-7-t%3,5,2,redWing?red:clay);
  }
  function paperwing(p,x,y,b=1,c=linen){
    const f=p.poly;
    f([[x-b*6,y-6],[x+b*6,y-3],[x-b*5,y]],c);
    line(p,x-b*5,y-3,x+b*5,y-3,lapis);
    line(p,x-b*4,y-1,x+b*3,y-3,sky);
  }

  // All objects use a common baseline, so one can pass from hand to
  // hand, cross a sill, or sit by a chair without changing shape.
  const pictures=new Set(('cup mug glass kettle tea tin spoon thermos plate pancakes cake pastry bread bun toast sandwich egg soup grape strawberry cherry orange lemon pear apple peach plum cucumber tomato pickle jar coin bowl clay saucer china bag basket box parcel napkin tissue paper ticket receipt fold envelope card photo sign drawing book pages bookmark newspaper notebook pen pencil eraser chalk ruler key phone charger laptop mouse disk cord headsets camera bell clock watch pager button thread needle scissors pattern wool fabric sweater towel mitten glove sock blanket wrap scarf bow ribbon shoes shoe boot chair cushion case hat umbrella seed plant pea leaf fern flower rose twig tree acorn petal feather shell cloud sun star moon drop bubble sail plane kite fan ball pin bowlball hoop club wheel toy truck train boat duck flag drum note horn hornbell flute record tape triangle brush broom broomhead flashlight lamp pencilbox block doll bear rabbit pumpkin orangeCat cat paw fish tail sparrow bird butterfly beetle snail mouseToy cookie chip pie puzzle wood stick can lead ladder clip patch chalkboard brass platebell lace half chain marker').split(' '));
  function item(p,id,x,y,n=0,dir=1,tint){
    if(!id)return;
    x=Math.round(x);y=Math.round(y);
    const {rect:r,ellipse:e,poly:f}=p;
    const c=tint||teal;
    const t=wave(n*.19),b=dir<0?-1:1;
    switch(id){
    case 'cup':case 'mug':case 'tea':
      r(x+2*b-1,y-5,3,4,ink);r(x+2*b,y-4,1,2,cloud);
      frame(p,x-3,y-6,6,6,id==='tea'?sky:c);r(x-2,y-6,4,1,oat);r(x-2,y-5,4,1,wood);
      if(id==='tea')vapor(p,x,y-7,n);
      break;
    case 'glass':
      frame(p,x-2,y-8,5,8,sky,navy,cloud);r(x-1,y-4,3,3,gold);r(x-1,y-6,1,4,paper);break;
    case 'kettle':
      e(x+3,y-5,3,3,ink);e(x+3,y-5,2,2,sand);r(x-6,y-7,3,2,silver);
      e(x,y-4,5,4,navy);e(x,y-4,4,3,metal);r(x-2,y-5,1,3,cloud);
      r(x-3,y-9,7,2,ink);r(x,y-10,1,2,black);r(x-5,y-7,3,4,metal);vapor(p,x-5,y-9,n);break;
    case 'spoon':
      line(p,x-3,y,x+2,y-6,navy,2);line(p,x-3,y,x+2,y-6,cloud);e(x+2,y-6,2,2,metal);r(x+1,y-7,2,1,cloud);break;
    case 'thermos':case 'tin':
      frame(p,x-3,y-11,7,11,id==='tin'?red:c);r(x-2,y-10,5,2,silver);r(x-2,y-6,5,2,paper);r(x-2,y-8,1,7,light);break;
    case 'plate':case 'saucer':
      e(x,y-1,7,2,navy);e(x,y-2,6,2,paper);e(x,y-2,4,1,sky);break;
    case 'pancakes':case 'cake':case 'pie':
      e(x,y-2,6,2,ink);e(x,y-3,6,2,cloud);
      for(let i=0;i<(id==='pie'?1:3);i++){e(x,y-4-i*2,5,2,id==='cake'?rose:wood);e(x,y-5-i*2,4,1,id==='cake'?blush:oat);}
      if(id!=='pie')r(x-1,y-11,3,2,id==='cake'?red:butter);break;
    case 'bun':case 'pastry':case 'bread':case 'toast':case 'sandwich':
      e(x,y-2,6,2,bark);e(x,y-4,5,3,honey);r(x-3,y-6,6,2,oat);
      if(id==='sandwich'){r(x-6,y-4,12,2,green);r(x-5,y-3,4,1,red);}
      else if(id==='bread'){r(x-3,y-6,1,2,paper);r(x+1,y-6,1,2,paper);}
      else if(id==='pastry'){r(x-2,y-6,4,4,wood);r(x-1,y-5,2,2,linen);}
      else r(x-2,y-6,4,2,butter);
      break;
    case 'egg':
      e(x,y-2,4,2,paper);e(x,y-4,2,2,gold);break;
    case 'soup':case 'bowl':case 'clay':case 'china':
      e(x,y-3,5,3,ink);e(x,y-4,5,3,id==='clay'?clay:id==='china'?blue:c);
      r(x-5,y-6,11,2,id==='clay'?sand:linen);e(x,y-6,4,1,id==='soup'?orange:navy);
      if(id==='soup'){r(x-2,y-7,2,1,green);vapor(p,x,y-8,n);}
      if(id==='china')for(let i=-1;i<=1;i++)r(x-1+i*3,y-3,2,1,sky);
      break;
    case 'orange':case 'apple':case 'plum':case 'peach':case 'tomato':case 'lemon':case 'pear':case 'strawberry':case 'pumpkin':
      {
        const fill={orange:fire,apple:red,plum:iris,peach:peach,tomato:red,lemon:gold,pear:pea,strawberry:rose,pumpkin:orange}[id];
        const u=id==='pumpkin'?5:id==='strawberry'?2:3;
        r(x,y-9,1,3,bark);r(x+1,y-9,3,2,teal);
        e(x,y-4,u+1,4,ink);e(x,y-4,u,3,fill);
        r(x-1,y-6,2,1,id==='lemon'?linen:blush);
        if(id==='pear')e(x,y-6,2,3,fill);
        if(id==='pumpkin'){r(x-3,y-5,2,2,ink);r(x+2,y-5,2,2,ink);r(x-1,y-2,3,1,butter);}
      }break;
    case 'grape':case 'cherry':case 'pea':
      {
        const fill=id==='grape'?berry:id==='cherry'?red:sprout;
        for(let i=0;i<3;i++){const u=x+(i===0?0:i===1?-2:2),v=y-(i===0?2:5);e(u,v,2,2,plum);e(u,v,1,1,fill);}
        r(x,y-8,4,1,teal);
      }break;
    case 'pickle':case 'cucumber':
      line(p,x-4,y-3,x+2,y-8,pine,4);line(p,x-4,y-3,x+2,y-8,green,2);r(x,y-5,2,1,pea);break;
    case 'jar':case 'can':
      frame(p,x-4,y-9,8,9,mint,pine,cloud);r(x-4,y-10,8,2,gold);r(x-2,y-6,4,4,id==='jar'?sprout:clay);
      r(x-3,y-7,1,5,paper);break;
    case 'coin':case 'button':
      e(x,y-3,3,3,ink);e(x,y-3,2,2,id==='button'?tint||pink:gold);
      r(x-1,y-4,2,1,linen);if(id==='button')r(x-1,y-3,2,1,berry);break;
    case 'bag':case 'basket':
      e(x,y-6,5,5,ink);e(x,y-6,4,4,oat);
      frame(p,x-6,y-8,12,8,sand,bark,linen);
      for(let i=0;i<3;i++)r(x-4+3*i,y-5,1,4,wood);
      if(id==='basket'){e(x+2,y-9,3,2,rose);e(x-2,y-10,2,2,sprout);}
      break;
    case 'box':case 'parcel':case 'case':case 'pencilbox':
      frame(p,x-6,y-8,13,8,id==='case'?navy:c,ink,oat);
      if(id==='case'){r(x-2,y-10,5,3,bark);r(x-6,y-5,13,1,oat);}
      else if(id==='pencilbox'){r(x-5,y-6,11,5,wood);for(let i=0;i<3;i++)r(x-4,y-6+2*i,8,1,[rose,sky,pea][i]);}
      else{r(x-1,y-8,2,8,linen);r(x-5,y-5,11,1,linen);}
      break;
    case 'napkin':case 'tissue':case 'paper':case 'receipt':case 'ticket':case 'drawing':case 'envelope':case 'card':case 'sign':case 'photo':
      frame(p,x-5,y-8,11,8,id==='ticket'?oat:paper,ink,linen);
      if(id==='envelope'){line(p,x-4,y-7,x,y-3,clay);line(p,x+4,y-7,x,y-3,clay);r(x-1,y-4,2,2,red);}
      else if(id==='drawing'){r(x-1,y-6,2,4,wood);r(x-3,y-6,6,2,green);}
      else if(id==='photo'){r(x-4,y-7,9,5,sky);r(x-4,y-4,9,2,green);e(x+2,y-6,1,1,linen);}
      else if(id==='napkin'||id==='tissue'){r(x+1,y-8,4,2,sky);r(x+2,y-7,3,2,mint);}
      else{r(x-3,y-6,7,1,id==='receipt'?gray:c);r(x-3,y-4,4,1,id==='ticket'?red:metal);}
      break;
    case 'fold':case 'plane':paperwing(p,x,y,b,tint||linen);break;
    case 'book':case 'pages':case 'notebook':case 'newspaper':
      frame(p,x-6,y-9,13,9,id==='newspaper'?silver:c,ink);
      r(x-5,y-9,5,7,linen);r(x+1,y-9,5,7,paper);
      for(let i=0;i<2;i++){r(x-4,y-7+2*i,3,1,metal);r(x+2,y-7+2*i,3,1,gray);}
      if(id==='book')r(x+3,y-3,1,4,red);
      if(id==='pages'&&n&&n%38<9){r(x-1,y-11,3,6,paper);r(x,y-11,1,6,oat);}
      break;
    case 'bookmark':case 'ribbon':case 'lead':case 'lace':
      curve(p,x-5,y-8,x+5,y-2,3+t,tint||rose,2);r(x-6,y-9,3,3,gold);break;
    case 'pen':case 'pencil':case 'chalk':case 'needle':case 'stick':case 'brush':
      line(p,x-4,y-1,x+3,y-8,ink,2);line(p,x-4,y-1,x+3,y-8,id==='chalk'?paper:id==='needle'?silver:id==='pencil'?gold:c);
      if(id==='brush')e(x-4,y-1,2,2,clay);
      if(id==='pencil')r(x+2,y-9,2,2,pink);break;
    case 'ruler':frame(p,x-7,y-5,15,4,oat,bark,linen);for(let i=0;i<5;i++)r(x-6+3*i,y-3,1,1,bark);break;
    case 'eraser':frame(p,x-4,y-5,9,5,pink);r(x-3,y-4,4,3,sky);break;
    case 'chalkboard':frame(p,x-7,y-11,15,11,pine,wood,peach);r(x-5,y-7,8,1,linen);r(x-5,y-5,5,1,sky);break;
    case 'key':
      e(x-2,y-6,3,3,bark);e(x-2,y-6,2,2,gold);r(x-2,y-7,1,2,wood);
      line(p,x-1,y-5,x+3,y-1,gold,2);r(x+3,y-4,2,2,orange);break;
    case 'phone':case 'pager':case 'disk':
      frame(p,x-4,y-11,8,11,navy,black);r(x-3,y-10,6,6,id==='pager'?mint:sky);r(x-2,y-9,3,1,paper);r(x-1,y-3,2,1,gold);
      if(id==='disk'){r(x-3,y-9,6,7,iris);r(x-2,y-8,3,3,ink);}
      break;
    case 'charger':case 'cord':case 'headsets':
      curve(p,x-5,y-8,x+5,y-7,id==='headsets'?-4:6,navy,2);
      frame(p,x-7,y-9,5,6,silver);frame(p,x+3,y-8,5,6,sky);break;
    case 'laptop':
      frame(p,x-6,y-10,13,10,navy);r(x-4,y-7,4,1,pea);r(x-4,y-5,8,1,mint);r(x-7,y-2,15,2,metal);break;
    case 'camera':
      frame(p,x-6,y-9,13,9,navy,ink,metal);e(x+1,y-4,4,4,ink);e(x+1,y-4,2,2,lapis);r(x,y-5,2,1,cloud);r(x-5,y-7,2,2,gold);break;
    case 'bell':case 'platebell':
      e(x,y-5,4,4,bark);e(x,y-4,3,4,gold);r(x-5,y-3,10,2,honey);r(x-1,y-2,2,2,ink);r(x-2,y-7,2,3,butter);break;
    case 'clock':case 'watch':
      if(id==='watch')r(x-2,y-12,4,12,wood);
      e(x,y-5,5,5,ink);e(x,y-5,4,4,linen);r(x,y-8,1,4,ink);r(x,y-5,3,1,red);break;

    case 'thread':case 'wool':
      e(x,y-4,5,4,ink);e(x,y-4,4,3,tint||rose);
      line(p,x-3,y-5,x,y-2,blush);line(p,x-1,y-6,x+2,y-3,pink);
      curve(p,x+3,y-3,x+8,y-2,2,tint||red);
      if(id==='thread'){r(x-4,y-9,9,2,sand);r(x-4,y-2,9,2,wood);}
      break;
    case 'scissors':
      for(const i of [-1,1]){
        line(p,x-3*i,y-8,x+2*i,y-3,ink,2);line(p,x-3*i,y-8,x+2*i,y-3,silver);
        e(x+2*i,y-2,2,2,red);r(x+2*i,y-2,1,1,ink);
      }break;
    case 'pattern':case 'towel':case 'fabric':case 'blanket':case 'wrap':case 'patch':
      {
        const u=id==='patch'?4:7,fill=tint||(id==='wrap'?blue:teal);
        frame(p,x-u,y-8,2*u+1,8,fill,ink,mint);
        if(id==='pattern'||id==='patch'){
          for(let i=1;i<2*u;i+=3)for(let j=0;j<2;j++)r(x-u+i+j,y-6+3*j,1,2,linen);
        }else{
          r(x-u+1,y-3,2*u-1,1,linen);r(x-u+1,y-5,2*u-1,1,gold);
          if(id==='wrap')line(p,x-u+1,y-7,x+u-1,y-1,sky);
          if(id==='blanket')for(let i=1;i<2*u;i+=2)r(x-u+i,y-1,1,2,linen);
        }
      }break;
    case 'sweater':
      frame(p,x-4,y-9,9,9,c);r(x-6,y-8,13,5,c);
      r(x-2,y-9,5,2,ink);r(x-3,y-3,7,1,mint);r(x-6,y-4,2,2,linen);r(x+5,y-4,2,2,linen);
      break;
    case 'mitten':case 'glove':
      e(x,y-5,3,4,ink);e(x,y-5,2,3,tint||rose);r(x+2*b-1,y-6,3,3,red);
      if(id==='glove')for(let i=-1;i<2;i++)r(x+i*2,y-10+Math.abs(i),1,4,rose);
      r(x-3,y-3,7,2,linen);break;
    case 'sock':case 'shoe':case 'shoes':case 'boot':
      for(let i=0;i<(id==='shoes'?2:1);i++){
        const u=x+(id==='shoes'?(i?4:-4):0),h=id==='boot'?9:id==='sock'?8:6;
        frame(p,u-2,y-h,5,h,id==='sock'?pink:c);
        r(u-1,y-h+1,3,1,linen);r(u+(b===1?0:-5),y-4,6,4,ink);
        r(u+(b===1?0:-4),y-3,5,2,id==='sock'?rose:sand);
      }break;
    case 'scarf':
      curve(p,x-6,y-9,x+4,y-5,3,tint||red,3);r(x+2,y-7,2,6,rose);r(x+2,y-3,3,1,butter);break;
    case 'bow':
      e(x-3,y-4,3,3,red);e(x+3,y-4,3,3,red);r(x-1,y-6,3,4,pink);r(x-4,y-6,1,2,blush);break;
    case 'chair':
      r(x-5,y-13,2,13,wood);r(x-5,y-13,11,3,wood);r(x+4,y-13,2,13,wood);
      r(x-6,y-6,13,2,bark);r(x-6,y-7,13,2,sand);break;
    case 'cushion':
      e(x,y-4,7,4,ink);e(x,y-4,6,3,tint||blush);r(x-4,y-5,9,1,paper);r(x,y-5,1,2,rose);break;
    case 'hat':
      e(x,y-2,8,2,wood);e(x,y-5,5,4,bark);e(x,y-5,4,3,tint||oat);r(x-5,y-4,11,2,red);r(x-6,y-3,13,1,sand);break;
    case 'umbrella':
      line(p,x,y,x,y-12,ink,2);r(x-2,y-1,3,2,ink);
      e(x,y-10,8,5,ink);e(x,y-10,7,4,tint||berry);r(x-8,y-9,17,2,ink);
      for(let i=0;i<3;i++){e(x-5+i*5,y-9,3,2,i===1?pink:tint||berry);}
      r(x,y-16,1,3,ink);r(x-4,y-13,3,1,blush);break;
    case 'seed':case 'acorn':
      e(x,y-3,3,3,bark);e(x,y-3,2,2,oat);
      if(id==='acorn'){r(x-3,y-6,7,2,wood);r(x,y-7,1,2,bark);}
      break;
    case 'plant':case 'fern':case 'tree':case 'leaf':
      if(id==='leaf'){line(p,x-4,y-2,x+2,y-5,pine,2);e(x,y-4,3,2,tint||sprout);r(x-2,y-4,4,1,mint);break;}
      r(x-1,y-9,2,8,wood);
      for(let i=0;i<3;i++){
        const u=x+(i%2?3:-3),v=y-6-2*i;
        e(u,v,id==='tree'?4:3,id==='tree'?3:2,i%2?green:teal);r(u-1,v-1,3,1,sprout);
      }
      if(id==='plant'){frame(p,x-3,y-5,7,5,clay);r(x-4,y-6,9,2,copper);}
      else if(id==='fern')line(p,x,y-1,x+6,y-6,sprout);
      break;
    case 'flower':case 'rose':case 'petal':
      if(id==='petal'){e(x,y-2,2,1,tint||pink);r(x-1,y-3,1,2,blush);break;}
      line(p,x-2*b,y,x,y-8,pine);r(x-3,y-5,3,2,green);
      for(let i=0;i<4;i++)e(x+wave(i*pi/2,2),y-9+wave((i+1)*pi/2,2),2,2,tint||(id==='rose'?red:pink));
      e(x,y-9,1,1,gold);break;
    case 'twig':case 'wood':
      line(p,x-5,y-2,x+3,y-7,bark,3);line(p,x-5,y-2,x+3,y-7,sand);
      if(id==='twig'){line(p,x,y-5,x,y-9,wood);r(x-3,y-10,3,2,green);}break;
    case 'feather':
      line(p,x-3,y,x+3,y-9,navy);
      for(let i=0;i<4;i++)line(p,x+i-2,y-i*2-4,x+i+2,y-i*2-2,tint||paper);
      break;
    case 'shell':
      e(x,y-4,5,4,berry);e(x,y-4,4,3,blush);for(let i=-1;i<=1;i++)line(p,x+i*3,y-6,x,y-1,paper);
      break;
    case 'cloud':
      e(x,y-5,4,3,paper);e(x-4,y-3,3,2,cloud);e(x+4,y-3,4,2,silver);r(x-4,y-4,8,3,cloud);break;
    case 'sun':
      star(p,x,y-6,gold,6);e(x,y-6,4,4,orange);e(x,y-6,3,3,butter);break;
    case 'star':star(p,x,y-4,tint||gold,4);break;
    case 'moon':
      e(x,y-5,5,5,navy);e(x,y-5,4,4,butter);e(x+2,y-7,3,3,navy);r(x-3,y-5,2,1,linen);break;
    case 'drop':case 'bubble':
      if(id==='drop'){line(p,x,y-6,x-2,y-2,lapis);e(x,y-2,2,2,sky);r(x,y-3,1,1,paper);}
      else{e(x,y-5,5,5,'#aaf8ff74');r(x-2,y-9,4,1,linen);r(x-4,y-8,1,4,paper);r(x+3,y-4,1,3,pink);r(x-1,y-1,4,1,cyan);}
      break;
    case 'sail':case 'boat':
      f([[x-7,y-3],[x+7,y-3],[x+4,y],[x-4,y]],navy);
      r(x-6,y-3,12,1,copper);r(x,y-12,1,9,bark);
      f([[x-1,y-12],[x-6,y-4],[x-1,y-4]],paper);f([[x+1,y-10],[x+1,y-4],[x+6,y-4]],tint||rose);break;
    case 'kite':
      curve(p,x,y-8,x+5*b,y,1+t,gray);
      f([[x,y-16],[x+5,y-11],[x,y-5],[x-5,y-11]],ink);
      f([[x,y-15],[x+4,y-11],[x,y-6],[x-4,y-11]],tint||red);line(p,x-4,y-11,x+4,y-11,butter);r(x+3*b,y-4,3,2,pink);
      break;
    case 'fan':
      for(let i=-2;i<=2;i++)line(p,x,y-1,x+i*3,y-9+i*i,i%2?pink:rose,2);
      e(x,y-1,1,1,gold);break;
    case 'wheel':case 'hoop':case 'ball':case 'bowlball':case 'record':case 'brass':
      {
        const hoop=id==='hoop',disc=id==='record',metallic=id==='brass';
        if(hoop){
          for(let i=0;i<36;i++)r(x+wave(i*pi/18,5),y-6+wave((i+9)*pi/18,5),2,2,tint||gold);
        }else{
          e(x,y-5,5,5,black);e(x,y-5,4,4,disc?ink:metallic?gold:id==='bowlball'?iris:id==='wheel'?metal:tint||rose);
          if(disc||id==='wheel'||metallic)e(x,y-5,2,2,disc?gold:ink);
          if(id==='ball')line(p,x-3,y-6+t,x+3,y-4-t,linen);
          r(x-2,y-8,2,1,paper);
        }
      }break;
    case 'pin':case 'club':
      e(x,y-3,3,3,ink);r(x-1,y-9,3,6,linen);e(x,y-8,2,2,cloud);e(x,y-3,2,2,linen);r(x-1,y-6,3,1,red);break;
    case 'toy':case 'truck':case 'train':
      frame(p,x-6,y-7,13,5,id==='train'?red:c);frame(p,x-4*b-2,y-10,6,5,sky);r(x+3*b-1,y-8,3,3,gold);
      if(id==='train')r(x+2*b,y-11,2,5,bark);
      for(let i=-1;i<=1;i+=2){e(x+i*4,y-2,2,2,black);r(x+i*4,y-2,1,1,metal);}break;
    case 'duck':e(x,y-3,5,3,honey);e(x,y-4,4,2,gold);e(x+b*3,y-6,3,3,butter);r(x+b*3,y-7,1,1,ink);r(x+b*5-1,y-5,3,1,orange);break;
    case 'flag':
      r(x,y-12,1,12,wood);f([[x,y-12],[x+b*8,y-9+t],[x,y-6]],tint||red);break;
    case 'drum':
      frame(p,x-6,y-8,13,8,red);for(let i=-1;i<=1;i++)line(p,x+i*3-1,y-7,x+i*3+1,y-2,gold);
      e(x,y-8,6,2,bark);e(x,y-8,5,1,linen);break;
    case 'note':
      r(x-1,y-7,1,6,tint||ink);r(x-1,y-7,4,2,tint||ink);e(x-2,y-1,2,1,tint||ink);break;
    case 'horn':case 'hornbell':
      r(x-6,y-5,9,3,wood);r(x-5,y-5,8,1,gold);r(x-2,y-8,3,4,honey);
      f([[x,y-4],[x+6,y-8],[x+6,y]],gold);r(x+5,y-8,2,8,orange);r(x+5,y-7,1,5,butter);break;
    case 'flute':
      line(p,x-6,y-1,x+4,y-9,navy,3);line(p,x-6,y-1,x+4,y-9,silver,2);
      for(let i=0;i<3;i++)r(x-3+3*i,y-2-2*i,1,1,navy);break;
    case 'tape':frame(p,x-6,y-8,13,8,gray);r(x-5,y-7,11,3,linen);
      for(let i=-1;i<=1;i+=2)e(x+3*i,y-5,1,1,ink);break;
    case 'triangle':
      for(const i of [-1,1])line(p,x+5*i,y-1,x,y-10,silver,2);
      r(x-4,y-1,8,1,paper);break;
    case 'broom':case 'broomhead':
      if(id==='broom')line(p,x-2,y-5,x+4,y-14,bark,2);
      f([[x-3,y-8],[x+3,y-3],[x-6,y]],honey);r(x-4,y-4,5,2,oat);r(x-4,y-6,5,1,bark);break;
    case 'flashlight':
      r(x-6,y-5,11,4,ink);r(x-5,y-4,9,2,blue);r(x+2,y-7,4,8,navy);r(x+5,y-6,1,6,butter);r(x-2,y-5,3,1,gold);break;
    case 'lamp':
      e(x,y-8,8,6,light);r(x,y-8,1,8,bark);r(x-3,y-1,7,1,ink);
      f([[x-3,y-12],[x+3,y-12],[x+5,y-6],[x-5,y-6]],gold);r(x-4,y-8,9,2,butter);r(x-1,y-6,3,2,paper);break;
    case 'block':case 'puzzle':
      frame(p,x-4,y-8,9,8,tint||lapis,navy,sky);r(x-2,y-5,5,3,linen);
      if(id==='puzzle'){r(x+4,y-6,3,3,lapis);e(x,y-8,2,2,lapis);}
      break;
    case 'doll':case 'bear':case 'rabbit':
      e(x,y-3,4,3,wood);e(x,y-3,3,2,id==='doll'?c:linen);
      if(id==='rabbit'){r(x-3,y-14,2,6,paper);r(x+1,y-14,2,6,blush);}
      if(id==='bear'){e(x-3,y-9,2,2,bark);e(x+3,y-9,2,2,bark);}
      e(x,y-7,4,4,bark);e(x,y-7,3,3,id==='doll'?peach:id==='rabbit'?paper:sand);
      r(x-2,y-8,1,2,black);r(x+1,y-8,1,2,black);r(x-1,y-6,2,1,id==='rabbit'?pink:bark);break;
    case 'orangeCat':case 'cat':
      {
        const fill=id==='cat'?gray:fire;
        e(x,y-3,6,3,ink);e(x,y-3,5,2,fill);
        r(x-4,y-10,2,4,ink);r(x+2,y-10,2,4,ink);e(x,y-6,4,3,fill);
        r(x-3,y-7,2,1,ink);r(x+1,y-7,2,1,ink);r(x-1,y-5,2,1,blush);
      }break;
    case 'paw':
      e(x,y-2,3,2,tint||pink);for(let i=-1;i<=1;i++)e(x+3*i,y-6+Math.abs(i),1,1,tint||pink);break;
    case 'fish':e(x,y-4,5,3,blue);e(x,y-5,4,2,sky);r(x-3*b,y-5,1,1,paper);r(x+4*b-1,y-6,3,4,lapis);break;
    case 'tail':curve(p,x-3*b,y-1,x+4*b,y-7+t,4,ink,2);r(x+4*b,y-7+t,2,2,linen);break;
    case 'sparrow':case 'bird':sparrow(p,x,y,n,b,id==='bird');break;
    case 'butterfly':butterfly(p,x,y-2,n,tint||pink);break;
    case 'beetle':e(x,y-2,3,2,ink);e(x,y-3,2,2,red);r(x,y-4,1,3,ink);break;
    case 'snail':
      r(x-4,y-2,9,2,green);e(x-b,y-4,3,3,bark);e(x-b,y-4,2,2,oat);r(x-b,y-5,1,2,clay);
      r(x+4*b,y-5,1,4,teal);r(x+4*b,y-5,1,1,ink);break;
    case 'mouse':case 'mouseToy':
      curve(p,x,y-2,x+7*b,y-4,2,berry);e(x,y-3,4,3,id==='mouse'?gray:silver);
      e(x-b,y-6,2,2,blush);r(x-3*b,y-4,1,1,black);r(x-4*b,y-2,1,1,pink);break;
    case 'cookie':case 'chip':case 'half':
      if(id==='half'){
        f([[x-5,y-7],[x+5,y-7],[x-5,y]],wood);f([[x-5,y-8],[x+5,y-8],[x-5,y-2]],oat);r(x-5,y-6,5,1,green);
      }else{
        e(x,y-3,5,3,wood);e(x,y-4,4,2,oat);
        if(id==='cookie'){r(x-2,y-5,2,1,bark);r(x+2,y-4,1,1,bark);r(x,y-3,1,1,bark);}
      }break;
    case 'ladder':r(x-4,y-14,2,14,bark);r(x+3,y-14,2,14,bark);
      for(let i=0;i<3;i++)r(x-3,y-12+4*i,7,2,sand);break;
    case 'clip':case 'chain':
      for(let i=0;i<(id==='clip'?1:3);i++){
        const u=x+(id==='clip'?0:i*4-4);
        frame(p,u-2,y-6,5,6,silver,navy);r(u-1,y-4,3,2,metal);
      }break;
    case 'marker':
      line(p,x-4,y-2,x+2,y-8,navy,3);line(p,x-4,y-2,x+2,y-8,tint||lapis,2);r(x+2,y-8,2,2,gold);break;
    }
  }
  return {C,wave,pi,hash,shadeAt,line,curve,frame,star,glint,heart,vapor,ring,butterfly,sparrow,paperwing,pictures,item};
})();
