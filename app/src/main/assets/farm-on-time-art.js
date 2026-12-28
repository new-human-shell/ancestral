/* Isla Vista, 11:33. Paint the window once. The snow belongs to an
   acrostic in the letter, not to the December weather in California. */
'use strict';
window.FarmOnTimeArt=(()=>{
  const ink='#1a192f',violet='#393057',blue='#454772',rum='#754153',cedar='#aa5c49',honey='#ef9c55',amber='#ffcc76',milk='#fff3ca',
    teal='#306878',mint='#72cdba',ray='#ffe49d',red='#bc4549',slate='#364763',peach='#ffbd90';
  const noise=(i,j)=>FarmArt.noise(i,j);
  function palm(a,x,y,dir,h){
    const {r,line}=a;
    for(let t=0;t<h;t++){
      const off=dir*Math.floor(5*Math.sin(t/h*1.6));
      r(x+off-2,y-t,4,1,ink);if(!(t%4))r(x+off,y-t,2,1,violet);
    }
    x+=dir*5;y-=h;
    for(const k of [-1,1]){
      for(let i=0;i<4;i++){
        const w=17+4*i;
        for(let j=0;j<w;j++){
          const yy=y+(i-1.7)*j*.42+Math.pow(j/w,3)*12-Math.sin(j/w*3)*6;
          r(x+k*j,yy,1,2,ink);if(j%3)line(x+k*j,yy,x+k*(j+3),yy+4-(i%2),ink);
        }
      }
    }
  }
  function vista(a,h,seed=1){
    const {r,e,f,fade,w}=a;
    fade(0,h,['#161932','#1d2446','#242b54','#303968','#484880','#696499','#976f9e','#dc908e']);
    const tide=h*.65,moon=Math.floor(w*.67);
    for(let i=0;i<w*.55;i++){
      const x=noise(i,seed)%w,y=noise(i,33)%Math.floor(tide);
      r(x,y,1,1,i%4?'#a89fcc':milk);
      if(i%33===0){r(x,y-1,1,3,'#ffedad88');r(x-1,y,3,1,'#ffedad88');}
    }
    for(const rad of [20,14,10])e(moon,Math.floor(tide*.55),rad,rad,'#ffde9a12');
    e(moon,tide*.55,7,7,milk);e(moon-3,tide*.55-2,6,6,'#393d6b');
    r(0,tide,w,h-tide,'#324673');
    for(let i=0;i<w*.5;i++)r(noise(i,17)%w,tide+noise(i,7)%Math.ceil(h-tide),1+i%7,1,i%4?'#516199':'#82719a');
    for(let i=0;i<(h-tide);i+=2)r(moon-6+noise(i,7)%9,tide+i,1+noise(i,8)%9,1,i%3?'#f1b288':'#d98e88');
    for(let i=0;i<17;i++){
      const x=w*.78+i*w*.016,y=h*.86-i*.74+noise(i,445)%3;
      f([[x,y],[w,h*.55],[w,h],[x-2,h]],i<3?'#303457':'#252746');
      if(i%3)r(x,y,2,1,amber);
    }
    for(let i=0;i<w;i+=13){
      const y=h-2-noise(i,33)%7;
      r(i,y,13,h-y,ink);r(i,y,12,1,violet);
      if(i%3)r(i+3,y+1,3,2,honey);
    }
    palm(a,Math.floor(w*.16),h,-1,Math.floor(h*.53));
    if(w>220)palm(a,w-37,h,1,Math.floor(h*.54));
  }
  function laptop(a,x,y,small=false){
    const {r,box,line}=a;
    if(small){box(x-13,y-23,26,19,slate,ink,blue);r(x-11,y-21,22,15,'#498ca3');r(x-9,y-19,18,10,milk);
      for(let i=0;i<4;i++)r(x-8,y-18+i*2,i===3?6:13,1,teal);
      box(x-15,y-5,30,6,'#86839a');r(x-10,y-4,20,2,slate);return;}
    box(x-23,y-35,46,32,slate,ink,blue);r(x-20,y-32,40,25,'#4b8499');r(x-17,y-30,34,21,milk);r(x-16,y-29,32,3,teal);
    for(let i=0;i<6;i++)r(x-14,y-24+2*i,8+noise(i,343)%20,1,i%4?'#795267':red);
    box(x-25,y-6,50,10,'#898196');for(let i=0;i<4;i++)r(x-21,y-5+2*i,42,1,'#333556');
    r(x-4,y+2,8,1,ink);line(x+23,y-2,x+28,y-5,slate);
  }
  function dinner(a,x,y){
    const {r,e,line,box}=a;
    e(x,y,14,4,rum);e(x,y-3,9,5,ink);e(x,y-6,12,6,ink);e(x,y-6,11,5,'#fff8db');
    e(x,y-7,10,4,'#da8647');e(x,y-7,8,3,milk);
    for(let i=0;i<12;i++)r(x-7+noise(i,32)%13,y-10+i%4,2,1,i%3?teal:cedar);
    line(x+3,y-8,x+13,y-19,amber);line(x+5,y-7,x+17,y-17,honey);
    box(x-21,y-16,9,14,red);r(x-22,y-15,11,2,milk);r(x-20,y-10,7,4,peach);
  }
  function postcard(c,n,flakes=false){
    const a=FarmPlacesArt.kit(c),{w,h,e,r,line,box}=a;
    vista(a,h-14);
    r(0,h-15,w,15,rum);r(0,h-14,w,2,honey);r(0,h-12,w,1,ink);
    for(const x of [4,50,119,169])r(x,0,4,h-15,ink);
    box(13,h-46,2,35,ink);
    line(14,h-44,38,h-52,ink,2);e(38,h-49,6,4,ink);r(31,h-48,16,2,honey);
    a.f([[33,h-46],[44,h-46],[68,h-9],[19,h-9]],'#ffd58938');
    for(let i=0;i<3;i++)box(17+i,h-13-4*i,29,5,[red,teal,honey][i]);
    laptop(a,87,h-8,true);dinner(a,138,h-6);
    r(84,h-20,1,2,n%8<5?teal:milk);
    for(let i=0;i<6;i++)r(117+Math.cos((i+n)*.35)*2,h-24-2*i,2,1,'#fff4caad');
    if(flakes)for(let i=0;i<45;i++)r(noise(i,11)%w,(noise(i,12)%h+n*.5)%h,1,1,milk);
  }
  function room(c){
    const a=FarmPlacesArt.kit(c),{r,w,h,e,line,box,sign,text}=a;
    vista(a,91);
    for(const x of [0,87,176,268,355,440]){
      r(x,0,8,95,ink);r(x+6,0,2,95,rum);r(x+2,0,2,95,blue);
      r(x-5,0,19,7,ink);r(x-3,7,14,4,violet);
    }
    r(0,90,w,15,ink);r(0,92,w,5,rum);r(0,93,w,1,honey);r(0,97,w,5,cedar);
    r(0,105,w,h-105,violet);
    for(let i=0;i<19;i++){
      const y=105+i*9;r(0,y,w,8,[rum,'#864553','#934d54','#854156'][i%4]);
      for(let x=-i*17%56;x<w;x+=56){
        r(x,y,1,8,violet);
        for(let j=0;j<4;j++)r(x+5+noise(x,j)%29,y+2+j,4+noise(j,x)%14,1,'#c777542d');
      }
    }
    box(97,141,251,70,teal,ink,mint);box(102,145,241,61,'#354563',mint);
    for(const x of [121,320])for(let i=0;i<4;i++){e(x,159+11*i,5,3,honey);e(x,159+11*i,3,2,rum);}
    for(let k=0;k<8;k++){
      line(145+k*19,176,154+k*19,166,teal,2);line(154+k*19,166,164+k*19,176,teal,2);
      line(145+k*19,176,154+k*19,186,teal,2);line(154+k*19,186,164+k*19,176,teal,2);
    }
    const desk=(x,y,size)=>{
      e(x,y+1,size*.61,7,'#301d37aa');
      for(const s of [-1,1])box(x+s*(size*.5-5)-2,y-14,6,16,cedar,ink,honey);
      box(x-size*.5,y-28,size,20,rum,ink,honey);box(x-size*.5,y-31,size,17,cedar,ink,honey);
      r(x-size*.5+2,y-16,size-4,2,amber);
    };
    desk(65,128,86);dinner(a,71,110);
    line(34,99,34,60,ink,3);line(34,61,53,58,ink,3);e(53,62,9,6,red);r(42,64,22,3,honey);r(46,66,14,2,milk);
    a.f([[46,68],[60,68],[82,100],[25,100]],'#ffed9a42');
    desk(224,128,106);laptop(a,222,105);
    for(let i=0;i<2;i++){box(180+6*i,94+i*3,13,9,milk);r(182+i*6,95+i*3,9,1,rum);}
    for(let i=0;i<3;i++)box(246-i,99-4*i,23,5,[teal,red,honey][i]);
    sign(224,115,'ON TIME',teal);
    desk(383,128,78);box(361,61,46,43,violet,ink,honey);e(384,81,17,17,ink);e(384,81,15,15,milk);
    for(let i=0;i<12;i++)e(384+12*Math.sin(i*Math.PI/6),81-12*Math.cos(i*Math.PI/6),1,1,rum);
    line(384,81,382,73,ink,2);line(384,81,381,92,teal);e(384,81,2,2,red);
    sign(382,113,'N DAYS',rum);
    desk(65,224,79);
    for(let i=0;i<4;i++)box(41+i*2,192-i*2,44,17,[mint,honey,peach,milk][i]);
    text(65,191,'SNOW',rum);sign(65,211,'MARGIN',teal);
    desk(381,224,83);
    for(let i=0;i<5;i++)box(355+i%2*4,201-i*5,49,6,[teal,red,blue,honey,teal][i],ink,honey);
    text(381,177,'3  4  3',milk);sign(381,211,'NOTES',rum);
    r(0,h-13,w,13,ink);r(0,h-13,w,2,honey);sign(224,h-21,'TRAIN',teal);
    return (d,p,clock)=>{
      d.drawImage(c,0,0);
      if(Math.floor(clock*2)%2)p.rect(225,88,1,3,teal);
      for(let i=0;i<12;i++)p.rect(51+Math.sin(clock*2+i*.8)*2,92-i*1.8,2,1,'#fff1c57f');
      for(let i=0;i<20;i++)p.rect(246+noise(i,1)%9+Math.sin(clock+i)*2,62+i%19,1+i%5,1,'#fff7c8a5');
      if(FarmLife.get('acrosticSnow'))for(let i=0;i<128;i++){
        const x=(noise(i,23)+clock*4)%w,y=(noise(i,24)+clock*(6+i%6))%90;
        if(x%89>9)p.rect(x,y,1+i%2,1,milk);
      }
    };
  }
  return {room,postcard};
})();
