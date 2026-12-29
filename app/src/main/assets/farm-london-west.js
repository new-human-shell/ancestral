/* A little London in stone, brick, glass and painted iron. Each scene is
   160 by 112, anchored on the middle of the pavement at its front door. */
'use strict';
window.FarmLondonWest=(()=>{
  const ink='#282438',night='#182343',iron='#324050',slate='#526378',glass='#87b7c8',
    stone='#dcb78c',chalk='#f8deb1',ivory='#fff2cf',sand='#b98762',umber='#885049',
    brick='#aa5347',red='#df393b',ruby='#8d2942',coral='#ff8163',gold='#ffc95e',
    pine='#1e504d',teal='#398782',mint='#76ccaf',blue='#3379a4',lake='#56acc3',
    green='#42885b',grass='#85b955',lime='#bfd85b',pink='#ec7399',violet='#81518c';
  function paint(a,id,x,y,t,n){
    const {r,e,f,line,box,text,d}=a,lit=t.night?gold:glass,light=t.night?ivory:'#c8ece6';
    d.save();d.translate(Math.round(x)-80,Math.round(y)-111);
    d.beginPath();d.rect(0,0,160,112);d.clip();
    function roof(x,y,w,h,c=slate){
      f([[x-3,y],[x+5,y-h],[x+w-5,y-h],[x+w+3,y]],ink);
      f([[x,y-1],[x+6,y-h+2],[x+w-6,y-h+2],[x+w,y-1]],c);
      for(let i=3;i<h-2;i+=4)r(x+3,y-i,w-6,1,'#ffffff28');
      r(x-2,y,w+4,2,ink);
    }
    function peak(x,y,w,h,c=stone){
      f([[x-w,y],[x,y-h],[x+w,y]],ink);
      f([[x-w+3,y-1],[x,y-h+2],[x+w-3,y-1]],chalk);
      f([[x-w+8,y-2],[x,y-h+5],[x+w-8,y-2]],c);
      box(x-w,y,w*2,4,chalk,umber,ivory);
    }
    function window(x,y,w=7,h=11,c=lit){
      box(x,y,w,h,c,iron,light);
      r(x+(w>>1),y+1,1,h-2,iron);r(x+1,y+(h>>1),w-2,1,iron);
      r(x-1,y+h,w+2,1,chalk);
    }
    function arch(x,y,w,h,c=iron,rim=chalk){
      const k=w>>1;
      e(x,y+k,k+1,k+1,rim);r(x-k-1,y+k,2*k+3,h-k,rim);
      e(x,y+k,k-1,k-1,c);r(x-k+1,y+k,2*k-1,h-k,c);
    }
    function column(x,y,h,w=6){
      box(x,y,w,h,stone,sand,chalk);r(x+1,y,2,h,ivory);
      box(x-2,y-3,w+4,5,chalk,sand,ivory);box(x-1,y+h-2,w+2,4,chalk,sand,ivory);
    }
    function steps(x,y,w,k){
      for(let j=0;j<k;j++)box(x-2*j,y+j*3,w+4*j,4,stone,sand,chalk);
    }
    function rail(x,y,w){
      for(let i=1;i<w;i+=4){r(x+i,y-10,1,11,iron);r(x+i,y-11,1,2,gold);}
      for(const v of [-8,-3])r(x,y+v,w,1,ink);
    }
    function clock(x,y,q){
      e(x,y,q+1,q+1,ink);e(x,y,q,q,gold);e(x,y,q-1,q-1,ivory);
      for(let j=0;j<12;j++)r(x+Math.cos(j*.524)*(q-2),y+Math.sin(j*.524)*(q-2),1,1,umber);
      for(const [angle,l] of [[t.minutes*Math.PI/360,q*.48],[t.minutes*Math.PI/30,q*.76]])
        line(x,y,x+Math.sin(angle)*l,y-Math.cos(angle)*l,ink);
    }
    function tree(x,y,q){
      e(x,y,q,3,'#27343a52');r(x-2,y-q,5,q,umber);r(x-1,y-q,1,q,sand);
      for(const [u,v] of [[0,0],[-.5,-.3],[.5,-.4],[0,-.8]]){
        const i=x+q*u,j=y-q*(1.1-v);
        e(i,j,q*.76,q*.8,pine);e(i,j-2,q*.64,q*.66,green);
        e(i-2,j-q*.4,q*.48,q*.38,grass);r(i-4,j-q*.6,5,2,lime);
      }
    }
    function lamp(x,y){
      box(x-1,y-19,3,19,iron);box(x-3,y-4,7,5,ink);
      box(x-3,y-24,7,9,lit,ink,ivory);r(x,y-26,1,10,iron);r(x-4,y-24,9,2,ink);
      if(t.night)e(x,y-20,9,9,'#ffca5733');
    }
    function stall(x,y,c,produce){
      box(x-13,y-21,27,20,umber,ink,sand);r(x-11,y-18,23,12,iron);
      for(let i=0;i<6;i++)box(x-15+i*5,y-24,6,8,i%2?c:ivory,ink);
      box(x-15,y-7,31,8,sand,umber,chalk);
      for(let i=-10;i<=10;i+=5){r(x+i,y-12,1,5,green);e(x+i,y-10+(i%3),2,2,i%2?produce:gold);}
    }
    function duck(x,y){
      r(x-7,y+2,15,1,'#ccffff99');e(x,y,5,2,ivory);
      r(x+3,y-5,2,6,ivory);r(x+3,y-6,4,3,ivory);r(x+5,y-5,1,1,iron);r(x+7,y-4,2,1,coral);
    }
    function fountain(x,y,q){
      e(x,y,q,6,umber);e(x,y-2,q,6,chalk);e(x,y-3,q-3,4,lake);
      r(x-2,y-18,5,16,sand);r(x-1,y-18,2,15,chalk);
      e(x,y-12,q*.55,4,teal);e(x,y-14,q*.55,3,mint);
      e(x,y-14,q*.43,2,blue);
      for(const i of [-1,1])line(x+i*q*.43,y-13,x+i*q*.55,y-4,light);
    }
    function station(isPad){
      const c=isPad?umber:brick;
      box(8,48,144,55,c,ink,chalk);
      for(const j of [54,73,96])r(9,j,142,2,stone);
      for(let i=12;i<147;i+=11)window(i,58,7,11);
      for(const i of [18,141]){
        box(i-10,37,21,64,c,ink,chalk);roof(i-10,37,21,12);
        for(let j=0;j<3;j++)window(i-5,42+j*20,10,13);
      }
      if(isPad){
        for(const u of [57,103]){
          arch(u,18,54,68,iron,steelColor());
          for(let j=-23;j<24;j+=6){
            const h=Math.floor(Math.sqrt(25*25-j*j));
            r(u+j,46-h,5,h+9,lit);r(u+j,48-h,1,h+5,light);
          }
          for(const v of [30,37,44,51])r(u-24,v,49,1,iron);
        }
        box(30,51,100,34,teal,ink,mint);
        for(const u of [36,59,82,105])window(u,54,19,16,lit);
        box(22,79,116,24,iron,ink,slate);
        for(let u=28;u<134;u+=13){window(u,84,10,10);r(u,96,10,4,red);}
        for(const u of [34,62,97,125])column(u,78,23,4);
      }else{
        box(33,32,94,40,brick,ink,chalk);
        roof(34,32,92,14);
        for(let u=37;u<119;u+=14)window(u,38,11,22);
        for(const u of [42,80,118]){
          peak(u,42,16,25,brick);
          arch(u,43,12,19,lit);r(u,44,1,17,iron);
          arch(u,79,24,24,iron,stone);
          window(u-7,86,15,16);
        }
        clock(80,33,8);
        for(const u of [29,59,98,130])column(u,76,27);
      }
      function steelColor(){return t.night?slate:silver;}
      box(17,70,126,11,navy,ink,glass);text(80,73,isPad?'PADDINGTON':'VICTORIA',ivory);
      if(isPad)clock(80,47,9);
      steps(18,102,124,2);lamp(7,106);lamp(153,106);
    }
    function highStreet(){
      for(let i=0;i<4;i++){
        const x=6+i*37,y=[39,23,31,42][i];
        box(x,y,37,66+(39-y),[brick,teal,umber,sand][i],ink,stone);
        box(x+6,y-15,6,16,umber,ink);roof(x,y,37,10);
        for(let j=0;j<(i===1?3:2);j++)for(const k of [4,15,26])window(x+k,y+5+j*15,7,11);
        box(x,78,37,27,i%2?pine:ruby,ink,chalk);
        for(const k of [3,23])window(x+k,85,11,13,gold);
        box(x+14,85,9,20,iron,ink,steel);r(x+16,87,5,10,lit);
        for(let j=0;j<7;j++)r(x+1+j*5,76,5,7,j%2?[red,teal,violet,orange][i]:ivory);
      }
    }
    function lantern(x,y){
      r(x,y,1,10,ink);e(x,y+6,4,5,ruby);e(x,y+5,3,4,red);
      r(x-1,y+3,2,5,coral);r(x-2,y+10,5,1,gold);r(x,y+11,1,3,red);
      if(t.night)e(x,y+6,8,8,'#fd644338');
    }
    const silver='#95aabb',navy='#203964',steel='#576a7d',orange='#ed854a';
    if(n!==null){
      // The masonry is cached for the whole day. Keep the three clocks
      // in step with the watch, including when the player changes the time.
      if(id==='westminster')clock(80,46,12);
      if(id==='victoria')clock(80,33,8);
      if(id==='paddington')clock(80,47,9);
      if(id==='hyde'){
        duck(78+25*Math.sin(n*.3),58+3*Math.cos(n*.4));duck(60+26*Math.sin(n*.3),65+2*Math.sin(n*.6));
      }
      if(id==='trafalgar'||id==='piccadilly'){
        for(const x of id==='piccadilly'?[80]:[36,124])for(let j=0;j<6;j++){
          const phase=(n*.9+j*.17)%1;
          r(x+(j%2?1:-1)*11*phase,80+phase*12-26*phase*(1-phase),1,3,ivory);
        }
      }
      if(id==='soho')for(let j=0;j<5;j++)e(57+j*11,69,1,1,(Math.floor(n*3)+j)%2?gold:pink);
      if(id==='piccadilly')for(let j=0;j<13;j++)r(21+9*j,57,4,2,(Math.floor(n*3)+j)%3?gold:ivory);
      if(id==='palace'){
        const v=Math.round(2*Math.sin(n*3));f([[81,5],[99,6+v],[99,14+v],[81,13]],ruby);
        for(let j=0;j<4;j++)r(82+4*j,7+j%2+v*j/4,3,3,j%2?gold:blue);
      }
      d.restore();return;
    }
    e(80,103,76,6,'#20193344');
    switch(id){
      case 'paddington':station(true);break;
      case 'victoria':station(false);break;
      case 'hyde':
        e(80,71,78,40,green);e(80,69,77,40,grass);
        for(let i=7;i<158;i++){
          const v=85+Math.sin(i/21)*7;
          r(i,v,1,8,sand);r(i,v,1,6,chalk);
        }
        for(let j=0;j<5;j++)tree(23+j*27,54+j%2*4,13+j%3);
        e(82,66,51,17,teal);e(81,64,50,16,lake);e(71,66,38,12,'#75c6cc');
        for(let i=0;i<23;i++)r(47+i*17%69,54+i*7%20,5,1,'#c2e5dc');
        for(const x of [16,141])tree(x,89,15);
        for(const x of [26,109]){
          for(const j of [0,5])box(x,87+j,25,5,umber,ink,sand);
          for(const j of [2,20])r(x+j,96,3,5,iron);
        }
        a.flowers(39,104,9);a.flowers(91,101,6);lamp(55,97);
        break;
      case 'palace':
        r(79,4,2,34,iron);e(80,4,2,2,gold);
        box(10,49,140,47,stone,ink,chalk);box(45,34,70,56,stone,umber,ivory);
        for(const v of [50,69,88])r(10,v,140,3,chalk);
        for(let i=16;i<143;i+=11)for(const v of [55,74])window(i,v,6,11);
        for(let i=52;i<108;i+=11)window(i,39,7,9);
        for(const i of [8,119]){
          box(i,42,33,54,stone,sand,ivory);box(i-2,41,37,5,chalk,umber,ivory);
          for(const j of [51,70])for(const k of [3,13,23])window(i+k,j,7,14);
        }
        peak(80,45,29,16,sand);e(80,39,4,4,chalk);
        arch(80,71,16,24,ink,ivory);
        for(const i of [51,62,92,103])column(i,51,40,5);
        box(50,65,60,5,chalk,umber,ivory);rail(64,65,31);
        steps(45,92,70,4);
        for(const x of [6,95])rail(x,107,59);
        for(const x of [12,58,99,145]){column(x,93,14,4);e(x+2,87,3,3,gold);}
        break;
      case 'soho':
        highStreet();
        for(const [x,name] of [[24,'PIZZA'],[61,'JAZZ'],[98,'VINYL'],[135,'CAFE']])a.sign(x,62,name,ink);
        box(76,18,17,42,ruby,ink,pink);for(let i=0;i<4;i++)text(84,22+i*9,'SOHO'[i],ivory);
        r(90,22,1,35,coral);
        for(let j=0;j<2;j++)for(let i=8;i<153;i++){
          const v=38+j*10+Math.round(10*Math.sin(i/48));
          r(i,v,1,1,iron);if(i%9===3)e(i,v+2,2,2,[gold,pink,mint][(i-3)/9%3]);
        }
        lamp(8,106);lamp(150,106);break;
      case 'piccadilly':
        for(let i=0;i<5;i++){
          const x=8+i*29,y=13+Math.abs(i-2)*7;
          box(x,y,30,92-y,slate,ink,glass);
          for(let j=0;j<3;j++){window(x+2+j*9,y+3,7,9);window(x+2+j*9,65,7,12);}
          box(x,79,30,15,ink,iron);r(x+2,81,26,3,lit);
        }
        box(14,35,132,27,ink,navy,light);
        box(17,37,43,19,red);text(38,44,'FIZZ',ivory,2);
        box(60,31,43,25,teal);duck(80,46);text(80,49,'QUACK',ivory);
        box(103,37,40,19,violet);text(123,44,'POP',gold,2);
        fountain(80,98,24);r(76,75,9,11,iron);
        e(81,65,3,3,iron);line(81,68,77,77,iron,3);line(80,72,71,69,iron,2);
        f([[80,72],[68,57],[71,69]],teal);line(81,69,93,72,teal,2);line(91,66,94,72,pine);line(94,72,91,78,pine);
        lamp(16,104);lamp(143,104);break;
      case 'chinatown':
        highStreet();
        for(let j=0;j<3;j++)for(let k=0;k<9;k++)lantern(13+17*k,32+j*14+Math.sin(k*.75)*5);
        for(const x of [19,52,102,135]){
          box(x,47,7,59,red,ruby,coral);box(x-2,96,11,10,stone,umber,chalk);
          for(const v of [65,90])r(x+1,v,5,3,gold);
        }
        for(const [x,y,q] of [[39,53,28],[121,53,28],[80,38,36]]){
          box(x-q+7,y,q*2-14,16,red,ink,gold);
          for(let i=-q+10;i<q-6;i+=6)box(x+i,y+4,5,8,blue,ink,mint);
          for(let i=-q;i<=q;i++){
            const v=y-4-Math.round(7*Math.pow(i/q,6));
            r(x+i,v,1,6,ink);r(x+i,v,1,3,i%3?teal:mint);r(x+i,v+4,1,1,gold);
          }
          for(const i of [-q,q])e(x+i,y-12,2,2,gold);
        }
        box(59,42,43,13,pine,ink,gold);text(80,46,'CHINATOWN',gold);
        lantern(64,55);lantern(96,55);break;
      case 'covent':
        box(9,44,142,56,stone,umber,ivory);roof(8,44,144,13,teal);
        arch(80,18,58,77,slate,stone);arch(80,21,52,75,lit,iron);
        for(let j=0;j<13;j++)line(80,48,80+Math.cos(j*Math.PI/12)*24,48-Math.sin(j*Math.PI/12)*24,iron);
        for(let i=15;i<146;i+=24)arch(i+6,57,21,39,pine,sand);
        for(let i=11;i<150;i+=23)column(i,55,41,5);
        box(8,45,144,12,pine,ink,mint);text(80,49,'COVENT GARDEN MARKET',gold);
        for(const x of [24,51,109,136]){e(x,63,7,5,green);e(x-3,62,2,2,gold);e(x+3,65,2,2,pink);}
        stall(25,104,red,pink);stall(58,101,teal,red);stall(125,104,orange,mint);
        break;
      case 'trafalgar':
        e(80,83,78,27,sand);e(80,81,76,26,stone);
        e(80,37,15,15,teal);roof(16,52,128,12);box(15,52,130,21,chalk,sand);
        for(let u=20;u<143;u+=9)window(u,56,6,11);
        peak(80,50,33,13,sand);
        for(let i=52;i<114;i+=10)column(i,54,19,4);
        fountain(36,98,20);fountain(124,98,20);
        steps(65,92,30,4);box(70,80,21,13,sand,iron,chalk);box(68,77,25,5,chalk,umber,ivory);
        column(76,23,54,8);box(73,17,14,4,teal,iron,mint);
        r(77,8,6,10,iron);e(80,6,3,3,ink);line(81,9,85,16,teal);
        for(const j of [-1,1]){
          e(80+22*j,97,9,4,iron);e(80+28*j,94,5,6,pine);r(80+29*j,94,2,1,gold);
          r(80+22*j,100,10,2,ink);
        }
        break;
      case 'bloom':
        box(5,48,150,48,stone,sand,chalk);roof(6,48,148,13);
        box(14,51,132,44,umber,ink,stone);
        for(let i=19;i<141;i+=12)arch(i,59,10,34,iron,sand);
        for(const i of [9,23,123,137]){
          box(i,49,14,46,stone,umber,ivory);
          window(i+3,58,8,22);
        }
        peak(80,42,59,26,sand);
        for(let i=-3;i<=3;i++){
          const v=31+Math.abs(i)*2,x=80+9*i;
          e(x,v,2,2,ivory);f([[x,v+1],[x-4,40],[x+4,40]],chalk);
        }
        box(23,45,114,11,stone,umber,ivory);text(80,48,'BRITISH MUSEUM',umber);
        for(let x=29;x<132;x+=14)column(x,59,36,6);
        steps(13,95,134,4);
        for(const x of [8,137]){
          r(x,53,2,42,iron);box(x+2,56,14,27,x===8?blue:red,ink,gold);
          e(x+9,67,4,4,chalk);r(x+5,76,8,1,ivory);
        }
        break;
      case 'westminster':
        box(11,62,139,41,sand,umber,chalk);
        for(let j=0;j<2;j++)for(let i=15;i<147;i+=8){
          arch(i,68+j*17,6,13,lit,stone);r(i,70+j*17,1,11,umber);
        }
        for(const v of [62,82,98])r(11,v,139,2,chalk);
        for(let i=14;i<149;i+=8)box(i,54+i%3,4,12,stone,umber,chalk);
        for(const i of [16,47,113,143]){
          const h=i===16?30:i===143?37:48;
          box(i-8,h,17,55,stone,umber,chalk);
          for(const j of [-7,5]){box(i+j,h-7,4,57,sand,umber,chalk);r(i+j+1,h-13,1,8,gold);}
          for(const v of [h+4,h+23])arch(i,v,7,15,lit,umber);
          r(i-8,h+20,17,2,chalk);
        }
        box(65,31,31,74,stone,umber,ivory);
        for(let j=0;j<5;j++)arch(70+j*5,67,4,35,umber,chalk);
        for(const v of [33,59,81,100])box(63,v,35,4,sand,umber,chalk);
        for(const i of [63,94]){
          box(i,28,4,78,chalk,umber,ivory);r(i+1,20,1,9,gold);
        }
        box(65,32,31,28,iron,umber,gold);clock(80,46,12);
        roof(66,31,28,11,teal);box(72,15,17,9,teal,ink,gold);
        for(let x=74;x<89;x+=4)r(x,17,1,5,gold);
        f([[71,15],[80,3],[90,15]],pine);line(80,3,87,14,mint);r(80,1,1,8,gold);
        steps(63,103,35,2);rail(6,106,52);rail(104,106,50);
        break;
    }
    d.restore();
  }
  return {draw:(a,id,x,y,t)=>paint(a,id,x,y,t,null),motion:(a,id,x,y,t,n)=>paint(a,id,x,y,t,n)};
})();
