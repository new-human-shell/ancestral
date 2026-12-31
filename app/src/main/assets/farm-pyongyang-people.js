/* The guide walks the same trail as the guest and never reserves a tile
   in the pathfinder. The two historical figures are still illustrations. */
'use strict';
window.FarmPyongyangPeople=(()=>{
  const ink='#211e31',shadow='#17203965',tan='#db9260',skin='#ffce92',
    red='#be243a',gold='#ffc654',green='#56563a',olive='#898752',dark='#393930';
  function uniform(p,x,y,face,step,baton=false){
    const {rect:r,ellipse:e}=p;
    const side=face==='left'?-1:face==='right'?1:0,back=face==='up';
    e(x,y,9,2,shadow);
    for(const i of [-1,1]){
      const u=x+i*3-2+step*i*Math.abs(side),v=y+(step===i?-1:0);
      r(u,v-9,5,9,ink);r(u+1,v-9,3,5,green);r(u+1,v-5,1,3,'#795442');
    }
    r(x-7,y-18,15,12,ink);r(x-8,y-16,17,8,ink);r(x-6,y-17,13,10,green);
    r(x-5,y-16,9,7,olive);r(x-6,y-10,13,2,'#492936');
    r(x-5,y-17,11,2,red);
    for(const i of [-1,1]){
      r(x+i*6-1,y-16,3,8,green);r(x+i*6-1,y-17,3,2,gold);
      r(x+i*6-1,y-9,3,2,tan);
    }
    if(!back){
      for(const j of [-13,-11,-9])r(x+side*4-1,y+j,2,1,gold);
      r(x+2,y-14,3,2,red);r(x+2,y-14,2,1,gold);
    }
    r(x-6,y-26,13,9,ink);r(x-5,y-21,11,5,ink);
    if(!back){
      r(x-4+side,y-24,9,7,tan);r(x-4+side,y-23,9,4,skin);
      for(const i of [-1,1])if(!side||i===side)r(x+3*i+side,y-22,1,2,ink);
      r(x-1+side*3,y-18,3,1,'#9c503b');
    }
    e(x,y-28,9,3,ink);e(x,y-28,8,2,olive);r(x-7,y-27,15,4,ink);
    r(x-6,y-27,13,2,red);r(x-5+side*3,y-24,11,1,ink);
    if(!back){e(x+side*4,y-27,2,2,gold);r(x+side*4,y-27,1,1,red);}
    if(baton){r(x+7,y-16,2,12,ink);r(x+7,y-10,2,3,tan);}
  }
  function chair({r,e}){
    e(150,84,11,6,ink);r(140,84,21,5,ink);r(142,83,16,5,'#373341');
    r(148,81,5,8,ink);r(150,82,1,1,'#928c89');r(150,86,1,1,'#928c89');
    r(154,83,3,2,red);r(155,83,1,1,gold);
    for(const x of [141,155])r(x,87,5,3,skin);
    e(150,73,8,9,ink);e(150,74,8,7,tan);e(150,73,7,7,skin);
    r(143,64,15,5,ink);r(145,62,12,4,ink);r(144,63,6,1,'#4c4449');
    r(142,67,3,6,ink);r(156,67,3,6,ink);r(147,68,7,2,skin);
    for(const x of [145,152]){
      r(x,71,4,1,ink);r(x+1,73,2,1,ink);r(x,75,4,1,'#e49961');
    }
    r(149,76,2,1,tan);r(148,78,5,1,'#8a453d');
  }
  function cell(a,present){
    const {r,e,box,line}=a;
    r(0,0,300,220,'#172435');
    for(let y=6;y<95;y+=11)for(let x=y%2?-4:12;x<295;x+=32)
      r(x,y,31,10,['#475861','#506168','#495762'][FarmArt.noise(x,y)%3]);
    for(let y=95;y<214;y+=15)for(let x=6;x<294;x+=24)r(x,y,23,14,'#47515a');
    for(const x of [0,290])r(x,0,10,220,'#15202c');
    box(122,14,56,37,'#9bbfc9',ink,'#d2e9d7');
    a.f([[123,49],[177,49],[250,185],[176,185]],'#ccdfdb2b');
    for(let x=127;x<178;x+=9){
      r(x,15,3,35,'#233342');line(x,51,x+59,184,'#23334259',2);
    }
    for(const x of [25,208]){
      box(x,79,67,28,'#795c4b',ink,'#997b5e');box(x-1,77,68,18,'#687d7c',ink,'#8ba098');
      r(x+6,79,19,9,'#b1bca9');r(x+42,79,22,14,'#455665');
    }
    for(let x=20;x<279;x+=15){r(x,194,3,17,ink);r(x,194,1,17,slate);}
    r(10,192,280,4,ink);r(10,193,280,1,slate);
    box(122,188,56,25,ink,slate);FarmPyongyangArt.letters(a,150,201,'석방',48);
    if(present){
      // A silent fellow detainee, with no invented testimony.
      e(64,99,11,3,shadow);r(58,81,13,15,ink);r(59,82,11,11,'#566c88');
      r(61,83,7,9,'#7189a2');r(56,89,4,5,tan);r(69,89,4,5,tan);
      for(const x of [59,66]){r(x,93,5,10,ink);r(x,93,4,7,'#454958');}
      e(64,75,7,8,ink);r(58,71,13,10,tan);r(59,72,11,7,skin);
      for(const x of [58,61,64,68])e(x,69+(x%3),3,3,'#744735');
      r(60,76,2,1,ink);r(66,76,2,1,ink);r(63,79,3,1,'#975546');
    }
  }
  const slate='#58646c';
  function attach(id,map){
    const original=map.paint,cell=id==='pyongyang-cell';
    const escort={id:'party-guide',kind:'look',pyongyang:true,label:'조선로동당 안내원',verb:'말걸기',...map.spawn};
    map.targets.push(escort);
    let last,elapsed=0,distance=0,step=0,face='down',phase=-1;
    function position(player,clear){
      const {x,y}=player;
      const gap=Math.hypot(escort.x-x,escort.y-y);
      if(!last||gap>35||gap<10){
        // Pick a clear side, even in a narrow doorway or right on the rail.
        for(const [u,v] of [[-16,2],[16,2],[0,-16],[0,16],[-11,11],[11,11]]){
          if(clear(x+u,y+v,4,2)){escort.x=x+u;escort.y=y+v;break;}
        }
      }else if(gap>16){
        // Project along the last short step, sliding around a corner.
        const dx=(x-escort.x)*(1-16/gap),dy=(y-escort.y)*(1-16/gap);
        if(clear(escort.x+dx,escort.y+dy,4,2)){escort.x+=dx;escort.y+=dy;}
        else if(clear(escort.x+dx,escort.y,4,2))escort.x+=dx;
        else if(clear(escort.x,escort.y+dy,4,2))escort.y+=dy;
        else if(gap>18){escort.x=last.x;escort.y=last.y;}
      }
      const delta=last?Math.hypot(last.x-x,last.y-y):0;
      if(delta>0){distance+=delta;face=player.face;}
      else face=Math.abs(x-escort.x)>8?x>escort.x?'right':'left':y>escort.y?'down':'up';
      step=delta>0?Math.round(Math.sin(distance*.32)):0;
      last={x,y};
      escort.hitbox={x:escort.x-8,y:escort.y-31,w:17,h:31};
    }
    map.pyongyangStep=(player,dt,clear)=>{
      position(player,clear);
      if(!cell)return;
      elapsed+=dt;
      // Only active play advances detention. No delayed callback can pull
      // a traveler back from another date, another profile, or another city.
      const stage=elapsed<2?0:elapsed<5?1:elapsed<10?2:3;
      if(phase===stage)return;
      phase=stage;
      if(stage===3){
        FarmGame.visitPlace('pyongyang-hotel');
        FarmGame.note('석방되였습니다. 선전물은 압수당했습니다.',4);
      }else FarmGame.note(['문이 잠겼습니다.','경비원이 당신을 때립니다.','문밖에서 열쇠 소리가 납니다.'][stage],2);
    };
    map.paint=function(d,p,c,t,sprites,player){
      original.call(this,d,p,c,t,sprites,player);
      if(!player||!sprites)return;
      const x=Math.round(escort.x),y=Math.round(escort.y);
      sprites.push({y,draw:()=>uniform(p,x,y,face,step,cell)});
      if(cell&&phase===1){
        const j=elapsed-2;
        if(j%1<.36&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
          sprites.push({y:map.h,draw:()=>{
            const u=Math.round(player.x),v=Math.round(player.y)-14;
            const side=x<u?-1:1,hit=u+side*7,reach=Math.round(13*(1-(j%1)/.36));
            const hand=x-side*6;
            p.poly([[hand,y-12],[hand+side*3,y-9],[hit+side*reach,v-2-reach],[hit+side*reach,v-6-reach]],ink);
            if(reach<8){
              const size=10-reach;
              for(let i=0;i<8;i++){
                const angle=i*Math.PI/4;
                p.rect(hit+Math.sin(angle)*size,v-4+Math.cos(angle)*size,2,2,i%2?gold:'#fff0cc');
              }
            }
          }});
      }
    };
  }
  return {attach,chair,cell,uniform};
})();
