/* The west wing. A cutaway of a school built inside a station. All the
   little things on a bench are painted by the same hands as its close-up. */
'use strict';
window.FarmAnnexArt=(()=>{
  const ink='#392638',deep='#243044',walnut='#7c3c31',copper='#c66939',honey='#eb9b48',
    gold='#ffcf68',cream='#fff2c8',blue='#47738b',aqua='#71d3c3',green='#275458',red='#b24447';
  const swatches=[[green,'#4ca493',aqua],['#65394d','#b7544c','#ef9752'],['#354162','#5c78a0','#95cdd8'],['#60406b','#93577a','#e69a86']];
  function pinion(a,x,y,r,phase,shade=gold){
    const {line,e}=a;
    e(x,y,r+1,r+1,ink);e(x,y,r,r,copper);e(x,y,r-2,r-2,deep);
    for(let i=0;i<8;i++){
      const q=phase+i*Math.PI/4,cs=Math.cos(q),sn=Math.sin(q);
      line(x+cs*(i%2?r-1:1),y+sn*(i%2?r-1:1),x+cs*(r+2),y+sn*(r+2),shade,2);
    }
    e(x,y,3,3,walnut);e(x,y,2,2,shade);e(x,y,1,1,ink);
  }
  function shelf(a,x,y,n){
    const {box,r,books}=a;
    box(x-3,y-18*n-4,63,18*n+5,walnut,ink,honey);
    for(let i=0;i<n;i++){
      const b=y-18*i;
      r(x,b-17,57,16,ink);books(x+2,b-3,13);
      r(x-2,b-3,61,3,copper);r(x-2,b-3,61,1,gold);
      if(i%2===1){r(x+9,b-15,6,12,blue);r(x+10,b-6,4,1,cream);r(x+45,b-10,9,3,aqua);r(x+45,b-6,9,3,honey);}
    }
    box(x-5,y-18*n-6,67,5,copper,ink,gold);
  }
  function paper(a,x,y,c=cream){
    const {r,box}=a;
    box(x,y,16,10,c,walnut);r(x+2,y+2,8,1,copper);r(x+2,y+4,11,1,blue);r(x+2,y+6,9,1,blue);
  }
  function pot(a,x,y){
    const {r,e,line,box}=a;
    for(let i=-2;i<=2;i++){
      const h=21-i*i*2;
      line(x,y-8,x+i*5,y-h,green,2);
      e(x+i*5,y-h,4,4,green);e(x+i*5+1,y-h-1,3,3,i%2?'#4e9960':'#729e46');
      r(x+i*5+1,y-h-3,2,2,'#c4d955');
    }
    box(x-6,y-10,13,11,copper,ink,honey);box(x-8,y-12,17,4,honey,walnut,gold);
    r(x-4,y-7,2,5,honey);
  }
  function facade(a,x,label,index){
    const {r,e,box,text,line}=a,[dark,mid,light]=swatches[index];
    e(x,106,42,5,'#3e203658');
    box(x-37,32,75,74,dark,ink,light);e(x,38,37,29,ink);e(x,38,34,26,mid);e(x,38,31,23,dark);
    for(let i=-5;i<=5;i++){
      const q=i*Math.PI/11;
      line(x+Math.sin(q)*25,39-Math.cos(q)*16,x+Math.sin(q)*32,39-Math.cos(q)*24,light,2);
    }
    box(x-31,34,63,70,mid,ink,light);
    box(x-23,46,47,55,ink,walnut,honey);
    r(x-20,49,41,51,deep);
    for(let i=0;i<4;i++){
      r(x-20,88+i*4,41,4,'#50394c');r(x-20,88+i*4,41,1,mid);
      r(x-15+i*9,53,6,26,mid);r(x-14+i*9,54,4,18,light);
    }
    for(const s of [-28,25]){
      r(x+s,44,4,57,dark);r(x+s,44,1,54,light);box(x+s-3,94,10,10,copper,ink,gold);
    }
    box(x-28,32,57,14,ink,dark,light);text(x,37,label,cream);
    box(x-21,101,43,6,copper,ink,gold);
    const [u,v]=[x,24];
    if(!index){line(u,v-6,u+5,v+3,gold);e(u+5,v+3,2,2,cream);}
    if(index===1)text(u,v-3,'101',gold);
    if(index===2){for(let j=0;j<4;j++)r(x-7+j*4,v-5,2,8,[gold,aqua,cream,honey][j]);}
    if(index===3){r(u-6,v-4,13,7,cream);r(u,v-4,1,8,honey);}
  }
  function lamp(a,x,y){
    const {line,f,r,e}=a;
    line(x,6,x,y-6,walnut,2);
    f([[x-3,y-8],[x+3,y-8],[x+9,y],[x-9,y]],ink);
    f([[x-2,y-7],[x+2,y-7],[x+7,y-1],[x-7,y-1]],copper);
    e(x,y+2,3,3,cream);r(x-8,y-1,17,2,gold);
    for(let i=1;i<=3;i++)e(x,y+3,5*i,4*i,'#ffdf7336');
  }
  function monitor(a,x,y,word){
    const {box,r,text}=a;
    box(x-18,y-28,36,25,'#cc9569',ink,cream);box(x-15,y-25,30,16,green,walnut);
    text(x,y-20,word,aqua);r(x+9,y-7,4,1,red);
    box(x-16,y-4,32,7,'#fcdf9d',walnut,cream);
    for(let i=0;i<9;i++)r(x-13+i*3,y-2,2,2,'#9d664b');
  }
  function work(a,key,x,y){
    const {r,e,f,box,line,table,text,books}=a;
    switch(key){
      case 'first-room':
        table(x,y,76);books(x-32,y-25,4);paper(a,x-9,y-26);
        box(x+15,y-39,12,15,copper,walnut,gold);e(x+21,y-34,3,3,gold);r(x+19,y-27,6,1,ink);break;
      case 'coat':
        box(x-34,y-55,68,53,walnut,ink,honey);
        for(let i=0;i<3;i++){
          const u=x-22+i*22;
          box(u-9,y-49,19,43,ink,copper,honey);
          r(u-1,y-46,2,5,gold);f([[u,y-43],[u+6,y-37],[u+8,y-19],[u-7,y-19],[u-6,y-37]],swatches[i][1]);
          r(u-2,y-40,3,18,swatches[i][2]);box(u-6,y-12,12,5,honey);
        }
        box(x-37,y-57,74,6,honey,walnut,gold);pot(a,x-16,y-57);break;
      case 'clockwork':
        box(x-36,y-72,72,73,walnut,ink,gold);
        box(x-31,y-67,62,60,deep,ink,honey);
        for(let i=0;i<6;i++){const u=x-22+i*9;r(u,y-64,1,24+3*i,cream);e(u,y-39+i*3,4,4,copper);e(u-1,y-40+i*3,3,3,i%2?gold:aqua);}
        box(x-39,y-6,78,6,copper,walnut,gold);break;
      case 'mark-tape':
        table(x,y,65);box(x-20,y-44,40,22,green,ink,aqua);
        for(const u of [-10,10]){e(x+u,y-34,7,7,gold);e(x+u,y-34,5,5,walnut);e(x+u,y-34,2,2,cream);}
        r(x-10,y-28,21,1,cream);break;
      case 'ramp':
        table(x,y,72);
        f([[x-29,y-49],[x+26,y-24],[x-29,y-24]],walnut);line(x-30,y-50,x+26,y-25,gold,2);
        e(x-20,y-52,5,5,red);e(x-22,y-54,2,2,cream);r(x+17,y-39,2,15,green);r(x+18,y-39,9,5,red);break;
      case 'computer':
        table(x,y,79);monitor(a,x-8,y-25,'1001');box(x+13,y-48,20,25,walnut,ink,honey);
        for(let i=0;i<4;i++)r(x+17,y-43+i*5,12,2,i%2?cream:aqua);break;
      case 'rack':
        box(x-26,y-70,53,69,walnut,ink,honey);
        for(let i=0;i<5;i++){
          const h=y-66+i*12;
          box(x-23,h,47,11,deep,ink,blue);
          for(let j=0;j<9;j++)r(x-18+j*4,h+5,2,2,(i+j)%3?green:i%2?gold:aqua);
        }break;
      case 'game-desk':
        table(x,y,76);monitor(a,x+10,y-23,'PLAY');r(x-24,y-36,3,10,walnut);e(x-23,y-36,4,4,red);e(x-14,y-24,3,2,honey);break;
      case 'shuttle':
        box(x-33,y-56,67,52,walnut,ink,gold);
        for(let i=0;i<21;i++){
          const u=x-29+i*3;
          r(u,y-50,2,45,i%2?gold:aqua);
          for(let j=0;j<7;j++)if((i+j)%5<3)r(u,y-25+j*3,3,2,red);
        }
        for(const h of [-51,-29,-7])box(x-37,y+h,75,6,copper,ink,honey);
        r(x-11,y-34,24,4,cream);r(x-4,y-34,12,3,blue);break;
      case 'engine':
        table(x,y,78);box(x-31,y-59,62,37,green,ink,aqua);
        pinion(a,x-14,y-40,11,0);pinion(a,x+8,y-43,8,.35,aqua);
        r(x+22,y-63,2,32,cream);e(x+23,y-62,4,4,red);break;
      case 'offcuts':
        table(x,y,66);for(let i=0;i<4;i++){
          box(x-20+i*2,y-28-i*6,40,7,swatches[i][1],ink,swatches[i][2]);
        }r(x-7,y-47,5,25,gold);break;
      case 'shelf':
        shelf(a,x-28,y,4);break;
      case 'borrow':
        table(x,y,68);books(x-29,y-22,5);paper(a,x-2,y-27);box(x+18,y-41,10,19,red,ink,cream);
        r(x+16,y-39,14,3,ink);break;
      case 'ledger':
        table(x,y,64);paper(a,x-20,y-26);paper(a,x+1,y-28);line(x+17,y-24,x+28,y-43,green,2);r(x+25,y-42,5,6,aqua);break;
      case 'chalk':
        box(x-32,y-56,65,49,walnut,ink,gold);box(x-29,y-53,59,43,green);
        for(let i=0;i<6;i++){
          const v=y-36+Math.round(7*Math.sin((i-1)*.9));
          e(x-19+i*8,v,2,2,i%2?cream:aqua);r(x-18+i*8,v-8,1,8,cream);
        }
        r(x-13,y-14,7,2,cream);r(x+6,y-15,11,3,honey);break;
      case 'parcel':
        a.crate(x-17,y-25,'LD');break;
    }
  }
  function make(id,t,w,h,points){
    const floor=document.createElement('canvas');floor.width=w;floor.height=h;
    const a=FarmPlacesArt.kit(floor),{r,e,box,f,line,room,rug,sign}=a;
    const hall=id==='annex',theme=swatches[Math.max(0,['clocks','bits','bindery','stacks'].indexOf(id))];
    room(hall?'#b96344':theme[0],hall?'#d6854c':theme[1],0,88);
    a.plank(8,88,w-16,h-96,['#9c5041','#c77c54','#df9460']);
    for(let x=12;x<w-12;x+=14){r(x,76,12,9,walnut);r(x+1,76,10,2,copper);}
    box(8,84,w-16,5,copper,ink,gold);
    rug(24,134,w-48,30,theme);rug(w/2-23,172,46,53,theme);
    box(w/2-24,h-18,49,15,walnut,ink,honey);a.text(w/2,h-13,'OUT',cream);
    for(const side of [16,w-17])pot(a,side,101);
    if(hall){
      ['TIME','BITS','LOOM','BOOKS'].forEach((label,i)=>facade(a,58+102*i,label,i));
      for(const x of [109,211,313])lamp(a,x,46);
      for(let j=0;j<10;j++){
        const x=107+23*j,y=122+Math.round(4*Math.sin(j*1.6));
        e(x,y,2,2,cream);r(x+1,y-8,1,8,cream);
      }
    }else{
      for(const x of [103,217]){
        a.window(x-16,23,33,49,t.night);
        f([[x-14,76],[x+14,76],[x+53,145],[x+15,145]],t.night?'#8ecaef27':'#ffeb8e35');
        pot(a,x-8,72);
      }
      for(const x of [34,160,286])lamp(a,x,27);
    }
    for(const {id:key,x,y} of points)work(a,key,x,y);
    if(id==='bindery')window.FarmOptimalArt?.door?.(a);
    const live=points.filter(s=>['clockwork','rack','engine','computer','ramp','mark-tape'].includes(s.id));
    return (d,p,clock,now)=>{
      d.drawImage(floor,0,0);
      const b=FarmPlacesArt.kit(d.canvas);
      if(id==='bits'||id==='bindery')window.FarmSpoolArt?.miniature(b,105,213,FarmLife.get('spool',{}),clock);
      if(hall)window.FarmReachArt?.model?.(b,155,204,FarmLife.get('reach',{}));
      for(const {id:key,x,y} of live){
        if(key==='engine'){
          pinion(b,x-14,y-40,11,clock*.47);pinion(b,x+8,y-43,8,.35-clock*.65,aqua);
        }else if(key==='rack'){
          for(let i=0;i<5;i++)p.rect(x-18+4*((Math.floor(clock*4)+3*i)%9),y-61+i*12,2,2,cream);
        }else if(key==='clockwork'){
          p.rect(x-29,y-65,58,53,deep);
          for(let i=0;i<6;i++){
            const u=x-22+i*9,ang=.31*Math.sin(clock*(2.4-.14*i)),len=24+i*3;
            const cx=Math.round(u+len*Math.sin(ang)),cy=Math.round(y-64+len*Math.cos(ang));
            b.line(u,y-64,cx,cy,cream);p.ellipse(cx,cy,4,4,copper);p.ellipse(cx-1,cy-1,3,3,i%2?gold:aqua);
          }
        }else if(key==='computer'&&Math.floor(clock*2)%2)p.rect(x-6,y-39,6,1,aqua);
        else if(key==='mark-tape')for(const u of [-10,10])p.rect(x+u+3*Math.cos(clock*4),y-34+3*Math.sin(clock*4),2,2,cream);
      }
      if(now.night)p.rect(0,0,w,h,'#14143833');
      for(let i=0;i<24;i++){
        const x=(FarmArt.noise(i,88)%w)+Math.sin(i+clock*.48)*9;
        const y=(FarmArt.noise(i,42)%h+clock*(2+i%3))%h;
        if(y>50)p.rect(x,y,1,1,i%4?'#ffe4a269':cream);
      }
      if(hall&&FarmLife.get('bellSong')){
        const q=FarmLife.get('bellSong'),x=107+23*(Math.floor(clock*3)%8);
        const k=(x-107)/23;
        p.ellipse(x,122+Math.round(4*Math.sin(k*1.6)),3,3,q[k]==='1'?gold:aqua);
      }
    };
  }
  return {make,pinion,paper,shelf,monitor};
})();
