/* A few blocks between the terminal and the family. Bake the scenery
   once, leaving the tide, wheel, train and other small movements live. */
'use strict';
window.FarmWalksEast=(()=>{
  const ink='#37283b',wood='#763b30',oak='#bb6736',wheat='#eda956',light='#fff0b2',white='#fff8dc',
    pine='#1a5145',leaf='#498f46',lime='#afd54e',blue='#234963',glass='#62b1bd',red='#bd3a33',gold='#ffc451',
    shadow='#391f433d',air='#ffffff48';
  const n=(x,y)=>FarmArt.noise(x,y);
  function sky({r,e,w},t,colors){
    const ramp=t.night?['#171c42','#282b5a','#364070','#6c5884','#c07b84']:
      t.minutes<450||t.minutes>=1040?['#6066ac','#a57dc0','#e78a9b','#ffc087','#ffe599']:colors;
    for(let i=0;i<4;i++){
      r(0,i*18,w,19,ramp[i]);r(0,i*18+12,w,6,ramp[i+1]+'70');
      r(0,i*18+16,w,2,ramp[i+1]+'83');
    }
    if(t.night){
      for(let i=0;i<88;i++)r(n(i,25)%w,n(34,i)%63,1,1,i%5?'#e0e8ff90':white);
      e(94,22,13,13,'#f4d79b1c');e(94,22,9,9,light);e(97,19,8,8,ramp[1]);
    }else{
      e(94,22,18,18,'#ffefbc4d');e(94,22,12,12,'#fff3b5');e(94,22,10,10,white);
      for(let i=0;i<6;i++){
        const x=i*51+5,y=10+n(i,34)%33;
        r(x-24,y+2,48,2,'#ffe8ca');r(x-12,y+5,31,1,white);
        for(let j=-2;j<3;j++)e(x+j*6,y-Math.max(0,5-j*j),7+n(j,i)%5,7-j*j,'#fff7db');
        r(x-19,y+1,37,3,'#ffe8ca');
      }
    }
  }
  function lights({r,e,w,h},t,dots=[]){
    if(!t.night)return;
    r(0,0,w,h,'#18155270');
    for(const [x,y] of dots){
      e(x,y,19,18,'#ffb74520');e(x,y,11,11,'#ffb4404d');e(x,y,5,5,'#ffcf5788');
      r(x-1,y-2,3,5,white);
    }
  }
  function brushwood({e,r},x,y,radius,hues,seed){
    const [dark,low,high,bright]=hues;
    for(let i=0;i<radius*2;i++){
      const xx=x-radius+n(i,seed)%(radius*2),yy=y-n(seed,i)%8+Math.floor(Math.abs(xx-x)*.3);
      e(xx,yy,6,5,dark);e(xx-1,yy-2,5,4,low);
      e(xx-2,yy-4,4,2,high);r(xx-4,yy-6,3,1,bright);
    }
  }
  const greens=[pine,'#327443','#77ad39',lime];
  function blossoms(a,x,y,count,palette){
    const {r,e}=a;
    for(let i=0;i<count;i++){
      const u=x+n(i,x)%(count*3),v=y+n(y,i)%9;
      e(u,v+1,4,1,shadow);r(u-1,v-6,2,7,pine);r(u-3,v-3,2,1,lime);r(u,v-2,3,1,leaf);
      r(u-2,v-7,4,3,palette[i%palette.length]);r(u-1,v-8,2,2,white);r(u,v-6,1,1,gold);
    }
  }
  function ground(a,snow=false){
    const {w,h,r,e}=a;
    r(0,108,w,h-108,snow?'#dfedf1':'#91c555');
    for(let i=0;i<1400;i++){
      const x=n(i,21)%w,y=108+n(44,i)%(h-108);
      e(x,y,1+i%6,1+(i%2),snow?'#ffffff55':i%2?'#acd559':'#79b746');
      if(i%3)continue;
      r(x,y,1,2,snow?'#89a4bf':'#408044');r(x+1,y-1,2,2,snow?'#fbffff':'#c0df5c');
    }
    for(let x=0;x<w;x++){
      const y=Math.round(150+Math.sin(x/35)*4),k=n(x>>1,32);
      for(const [hue,h] of [[snow?'#abbad2':'#ac8f47',17+k%3],['#d99955',16],['#f1bf77',13]]){
        r(x,y-h,1,h*2+1,hue);
      }
      r(x,y-14,1,2,'#ffd78c');
      if(k%3)r(x,y-12+k%25,2,1,k%2?'#de9e60':'#ffe194');
      if(x%14===0)e(x,y+4-k%10,3,1,'#cb8c5359');
    }
  }
  function river({r,w},y,bottom,t){
    r(0,y,w,bottom-y,'#347d97');r(0,y+4,w,bottom-y-4,'#4aaabd');
    for(let i=0;i<(bottom-y)*6;i++){
      const x=n(i,y)%w,k=n(28,i),yy=y+k%(bottom-y);
      r(x,yy,3+k%14,1,x>78&&x<106?(t.night?gold:light):['#2b88a5','#76cbc5','#4596ae','#ace8d4'][i%4]);
    }
  }
  function tide(p,s,y,bottom,t,range=280,left=0){
    for(let i=0;i<20;i++){
      const v=n(i,4),q=Math.sin(s*2+v);
      if(q<0)continue;
      const x=left+(v+Math.floor(s*4))%range;
      p.rect(x,y+v%(bottom-y),1+Math.floor(q*8),1,t.night?'#ffda98a5':white);
    }
  }
  function skyline({r,w},t,y){
    for(let row=0;row<2;row++){
      for(let x=-5;x<w;x+=10+n(x,row)%11){
        const b=y-32+row*10+n(x,34)%16,width=n(x,54)%10+10,c=row?'#4e748a':'#809bb4';
        r(x,b,width,y-b,c);r(x+2,b-3,6,3,c);r(x+1,b+1,2,y-b-2,air);
        for(let u=x+3;u<x+width-2;u+=4)for(let v=b+3;v<y;v+=4)
          r(u,v,2,2,t.night&&n(u,v)%4===0?gold:air);
      }
    }
  }
  function lamp({r,e,box},x,y){
    e(x,y,9,2,shadow);box(x-2,y-37,5,37,blue);box(x-4,y-7,9,7,blue);r(x-2,y-6,1,4,glass);
    box(x-5,y-47,11,13,gold);r(x-3,y-46,7,9,light);r(x,y-46,1,10,wood);
    r(x-7,y-48,15,2,ink);r(x-4,y-50,9,2,ink);r(x-1,y-53,3,4,ink);
    return [x,y-41];
  }
  function railing({r,box},y,c=oak){
    for(const v of [y-7,y-15])box(-1,v,282,5,c,ink,wheat);
    for(let x=5;x<280;x+=24){
      box(x,y-18,7,20,c,ink,wheat);box(x-1,y-19,9,5,c,ink,light);r(x+1,y-13,1,12,wheat);
      r(x+3,y-10,2,2,ink);
    }
  }
  function deck({r,w,h},y,base,edge,lit){
    r(0,y,w,h-y,base);
    for(let v=y;v<h;v+=7){
      r(0,v,w,1,edge);r(0,v+1,w,1,lit);
      for(let u=n(v,54)%51-48;u<w;u+=51){
        r(u,v,1,7,edge);r(u+2,v+3,1,1,edge);r(u+48,v+3,1,1,edge);
        r(u+4,v+3,14,1,shadow);r(u+32,v+4,6,1,air);
      }
    }
  }

  function wilmington(a,t){
    const {r,e,f,line,box,stamp}=a;
    sky(a,t,['#479ad4','#73c7ec','#a6e6e7','#ffe399','#fff6b8']);
    river(a,64,111,t);
    for(let x=0;x<290;x+=10)e(x,65,12,4+n(x,2)%7,'#357573');
    // The two steel lift towers frame a long open span over the Cape Fear.
    for(let x=4;x<285;x+=17){
      line(x,51,x+8,42,blue);line(x+8,42,x+17,51,blue);
      if(x%34===4&&(x<81||x>160)){r(x,52,5,13,blue);r(x-1,61,7,5,'#516574');}
    }
    r(0,42,280,2,blue);r(0,51,280,4,blue);r(0,51,280,1,'#d6d2b9');
    for(const x of [72,156]){
      box(x-2,62,17,9,'#607486',blue,'#9aadb2');
      for(let k=0;k<5;k++){
        line(x,19+k*9,x+11,28+k*9,blue);line(x,28+k*9,x+11,19+k*9,blue);
      }
      for(const u of [x,x+11]){r(u,18,3,45,blue);r(u,17,1,45,'#8bacb6');r(u,16,2,2,'#ff6758');}
      box(x-1,18,16,6,'#7ca1ac',blue,white);
      r(x+4,25,6,10,'#51697b');r(x-3,72,18,1,'#23698d');
    }
    // A trawler with two outriggers, net lines and a lifebuoy.
    const x=210;
    e(x,94,40,3,shadow);
    f([[167,82],[248,78],[237,94],[174,94]],ink);
    f([[170,83],[245,80],[238,89],[174,89]],white);
    r(174,90,63,3,red);r(185,83,32,3,blue);
    box(187,67,36,15,'#e7dfbc',wood,white);box(190,58,27,11,white);
    for(let i=0;i<4;i++)box(192+i*6,60,6,7,blue,ink,glass);
    box(187,56,33,4,red,wood,wheat);r(200,30,2,27,wood);
    for(const u of [165,238]){
      line(201,31,u,49,wood);line(u,49,202,75,wood,2);line(u,49,u,72,blue);
      line(201,43,u,49,blue);
      for(let i=0;i<5;i++)line(u,67,u+2*i-4,76,'#52686b');
    }
    f([[201,31],[215,34],[201,37]],red);e(215,75,5,5,red);e(215,75,3,3,wood);
    r(214,71,3,2,white);r(214,78,3,2,white);
    for(const u of [181,225,235]){e(u,87,3,4,ink);e(u,87,1,2,oak);}
    deck(a,109,'#d59355','#9c5737','#f7c378');railing(a,115);
    const dots=[lamp(a,44,117),lamp(a,245,117),[203,65]];
    // One chair's worth of abandoned fishing tackle.
    stamp('basket',133,120);box(140,110,13,10,glass,blue,white);box(139,109,15,4,white,blue);
    line(151,115,119,87,wood,2);line(150,114,119,86,gold);line(119,86,107,99,blue);
    for(const u of [10,212,260]){stamp('bin',u,119,1);blossoms(a,u-9,112,6,['#fe487a',white]);}
    river(a,192,247,t);
    r(0,187,280,7,wood);r(0,187,280,2,wheat);
    for(let u=3;u<280;u+=34){
      box(u,179,9,25,oak,wood,light);e(u+4,179,4,2,wheat);
      r(u,182,9,3,light);r(u,183,9,1,oak);r(u,205,11,1,blue);
    }
    for(const u of [36,113,229]){
      const y=220+n(u,6)%16;
      e(u,y,33,6,shadow);e(u,y-3,32,6,wood);e(u,y-5,30,5,u===113?gold:'#ea6043');
      e(u,y-5,10,3,ink);r(u-3,y-7,5,5,'#cf8845');line(u-13,y+1,u+13,y-12,white);
      e(u+13,y-12,4,2,light);e(u-13,y+1,4,2,light);
    }
    lights(a,t,dots);
    return {name:'Cape Fear Riverwalk',look:{x:143,y:126,label:'Fishing line',
      line:'The float vanishes. Then it comes back with a piece of somebody’s sandwich.',
      night:'The boat knocks twice against the dock. The float knocks back.'},
      animate(p,s){
        tide(p,s,74,93,t,108,50);tide(p,s,208,244,t);
        const y=98+Math.round(Math.sin(s*3));p.rect(105,y,4,3,red);p.rect(104,y+2,6,1,white);
        for(let i=0;i<3;i++){
          const x=Math.floor((s*17+i*16)%365)-40,y=7+i%2*4+Math.round(Math.sin(s+i)*3);
          if(x<5||x>275)continue;
          const flap=Math.round(Math.sin(s*5+i)*2);
          for(const k of [-1,1]){p.rect(x+k*2-1,y+flap,3,1,blue);p.rect(x+k,y+Math.round(flap/2),1,1,blue);}
          p.rect(x,y,1,1,blue);
        }
      }};
  }
  function boone(a,t){
    const {r,e,f,line,box}=a;
    const snow=[11,0,1].includes(t.month),fall=t.month===8||t.month===9||t.month===10;
    sky(a,t,['#4f89c2','#7cbcd8','#aad3da','#ecdcac','#fbe6b2']);
    for(let i=0;i<4;i++){
      const points=[[-10,110]];
      for(let x=-10;x<300;x+=11){
        const y=35+i*12+Math.round(11*Math.sin(x/37+i))+n(x,i)%9;
        points.push([x,y]);
      }
      points.push([300,110]);f(points,['#8eb2c6','#748eaf','#4f7893','#325872'][i]);
      if(i===0&&snow)for(const [x,y] of points.slice(1,-1))
        if(y<34)f([[x-5,y+6],[x,y],[x+6,y+4],[x+1,y+3],[x-2,y+5]],white);
    }
    function fir(x,y,size){
      r(x-2,y-size+5,4,size-5,wood);
      for(let i=3;i>=0;i--){
        const u=y-size+i*(size>>3),w=4+(i+1)*(size>>4);
        f([[x,u],[x-w,u+(size>>2)+4],[x+1,u+(size>>2)+7],[x+w,u+(size>>2)+3]],pine);
        f([[x,u],[x-w+1,u+(size>>2)+3],[x,u+(size>>2)]],snow?'#8aafc1':leaf);
        if(snow)f([[x,u],[x-w+2,u+(size>>2)+1],[x,u+(size>>3)+2],[x+w-2,u+(size>>2)]],'#f9faff');
      }
    }
    for(let x=-4;x<297;x+=9)fir(x,111,30+n(3,x)%36);
    for(let x=0;x<300;x+=25)brushwood(a,x,99,15,fall?[wood,'#b34231','#f58334',gold]:greens,x);
    ground(a,snow);
    // Split shakes, courses of timber and the millrace.
    river(a,101,118,t);r(0,116,280,2,'#627977');
    for(const u of [7,37,66,210,236,275]){
      const h=57+n(u,13)%39;
      if(window.FarmMaterials?.prop('pine',u,116,{w:30,h})!==false)fir(u,116,h);
    }
    box(84,52,68,54,red,wood,wheat);
    for(let x=86;x<152;x+=5){r(x,54,1,51,'#893236');r(x+1,55,1,48,'#df6648');}
    box(129,27,11,31,oak,ink,wheat);
    box(127,25,15,5,wood,ink,snow?white:light);
    f([[73,58],[91,31],[140,31],[162,58]],ink);
    f([[76,56],[92,33],[139,33],[159,56]],snow?'#d5e0e7':'#4d6177');
    for(let i=0;i<4;i++)r(92-i*4,35+i*6,49+i*8,2,snow?'#f8ffff':'#7f8b96');
    for(const x of [92,113,134]){
      box(x,63,11,14,t.night?gold:glass,wood,white);r(x+5,63,1,13,light);r(x+1,69,9,1,light);
    }
    box(111,84,14,22,wood,ink,light);line(112,86,123,104,oak,2);line(123,86,112,104,oak,2);
    r(78,104,75,3,'#52444c');r(74,56,88,3,'#382937');
    r(145,72,55,5,wood);r(148,72,52,1,light);r(190,77,9,28,'#77bacc');r(195,77,3,29,white);
    for(const [w,color] of [[27,ink],[25,oak],[23,wheat],[21,wood],[19,'#473841']])e(166,86,w,w,color);
    for(const x of [2,34,75,218,261]){
      if(window.FarmMaterials?.prop('rock',x+7,122,{w:24,h:10,size:.3,label:'River stones'})===false)continue;
      for(let k=0;k<3;k++){
        const v=116+k%2*3,u=x+k*7;
        e(u,v,5,3,'#455764');e(u,v-2,4,2,snow?white:'#84927f');
      }
    }
    a.stamp('fence',78,126);a.stamp('fence',212,126);
    for(let x=10;x<300;x+=32){
      if(!snow)blossoms(a,x,172+n(x,5)%12,6,['#fa6690',white,gold]);
      fir(x,236+n(2,x)%12,48+n(3,x)%22);
    }
    for(let x=0;x<300;x+=19)fir(x,251,30+n(1,x)%20);
    for(let x=0;x<300;x+=29)brushwood(a,x,243,16,snow?[blue,'#428384','#9ecad4',white]:greens,x);
    lights(a,t,[[98,69],[139,69]]);
    return {name:'Blue Ridge Mill',look:{x:163,y:124,label:'Mill wheel',
      line:'One paddle is a little longer than the others. You can pick it out with your eyes closed.',
      night:'Somebody is still up in the mill. Every turn of the wheel makes the light flicker.'},
      animate(p,s){
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6+s*.56,dx=Math.cos(a),dy=Math.sin(a);
          for(let j=3;j<=23;j++)p.rect(165+dx*j,85+dy*j,3,3,t.night?'#9d593d':j>19?wheat:oak);
          p.rect(164+dx*24,84+dy*24,4,4,t.night?oak:wood);
          p.rect(164+dx*24,84+dy*24,4,1,wheat);
        }
        p.ellipse(166,86,6,6,wood);p.ellipse(166,86,4,4,wheat);p.ellipse(166,86,2,2,ink);
        for(let i=0;i<10;i++){
          p.rect(190+i,78+(Math.floor(s*36)+i*7)%27,1,3,white);
          p.rect(184+i*2,108+Math.round(3*Math.sin(s*4+i)),3,1,white);
        }
        if(snow)for(let i=0;i<54;i++)
          p.rect(n(6,i)%280+3*Math.sin(s+i),(n(i,6)%250+s*(8+i%10))%250,1+i%2,1,white);
      }};
  }

  // A shop turned to the tracks and its striped canvas awning.
  function shop(a,t,x,y,h,fabric,label){
    const {r,box,text}=a;
    box(x,y-h,70,h,'#b5553b',ink,wheat);
    for(let i=0;i<80;i++)r(x+1+n(i,y)%61,y-h+2+n(x,i)%(h-3),7,2,i%3?shadow:'#ffd28f73');
    box(x-2,y-h-5,74,7,'#964232',ink,light);
    for(let v=y-h+8;v<y-48;v+=24)for(const u of [x+7,x+29,x+51]){
      box(u,v,13,17,t.night&&u!==x+29?gold:blue,ink,glass);r(u+5,v,2,17,oak);r(u,v+7,13,2,wheat);r(u-1,v+16,15,2,light);
    }
    box(x+4,y-27,61,26,blue,ink,glass);
    for(let i=0;i<5;i++){
      const u=x+6+i*12;r(u,y-23,9,20,t.night?gold:'#5093ac');r(u+1,y-22,2,13,air);
      r(u,y-6,9,3,oak);
    }
    for(let i=0;i<12;i++){
      const u=x-1+i*6;r(u,y-35,6,9,i%2?white:fabric);r(u,y-26,6,3,i%2?wheat:wood);
    }
    box(x+10,y-46,51,13,fabric,ink,light);text(x+35,y-42,label);
  }
  // Keep the passing cars behind the shopfronts, clock and trees.
  function train({rect},s,y,subway,t){
    const gaps=subway?[[72,211]]:[[82,141],[168,184]];
    function r(x,y,w,h,color){
      for(const [min,max] of gaps){
        const start=Math.max(min,x),end=Math.min(max,x+w);
        if(start<end)rect(start,y,end-start,h,color);
      }
    }
    const x=Math.floor((s*(subway?32:19)+171)%535)-90;
    for(let i=0;i<(subway?4:2);i++){
      const u=x-i*57;
      if(u+56<0||u>280)continue;
      r(u,y,56,18,ink);r(u+2,y-2,51,3,blue);r(u+1,y+1,54,14,subway?'#b8c7c8':gold);
      r(u+1,y+11,54,3,subway?'#62819c':'#cb4032');
      for(let j=0;j<7;j++){
        r(u+3+j*7,y+3,6,7,blue);r(u+4+j*7,y+4,4,4,t.night?light:glass);
        if(j%3===1)r(u+4+j*7,y+8,4,7,blue);
      }
      r(u+53,y+9,3,3,light);r(u+2,y+1,52,1,white);
    }
  }
  function charlotte(a,t){
    const {r,e,box,line,stamp}=a;
    sky(a,t,['#579fcb','#8ccee8','#c6e7e8','#ffdf9e','#fff6bf']);skyline(a,t,76);
    // The Uptown crown with gently stepped shoulders.
    for(let i=0;i<4;i++){
      const x=131+i*3,y=47-i*8,w=33-i*6;
      box(x,y,w,76-y,'#517692',blue,t.night?gold:light);
      for(let j=x+2;j<x+w-2;j+=4)r(j,y+2,2,74-y,'#87abb6');
    }
    for(let j=0;j<=6;j++){
      const y=9+Math.abs(j-3)*3;r(141+j*2,y,2,24-y,j%2?blue:t.night?gold:white);
    }
    r(0,75,280,36,'#507276');
    for(let x=0;x<300;x+=19)brushwood(a,x,82,12,greens,x);
    r(0,100,280,10,ink);r(0,102,280,2,'#aec3bc');r(0,106,280,2,'#a89884');
    r(0,78,280,1,ink);for(const x of [6,116,256]){r(x,71,3,33,blue);r(x-4,73,11,2,ink);}
    shop(a,t,8,105,78,'#28695d','MILL');shop(a,t,210,105,65,red,'YARN');
    deck(a,110,'#d6b396','#98796c','#f7d5ab');railing(a,117,'#388374');
    for(const x of [12,49,208,246,275]){
      if(window.FarmMaterials?.prop('tree',x,118,{w:30,h:49})===false)continue;
      r(x-2,87,5,31,wood);line(x,103,x+11,86,wood,2);line(x,98,x-11,86,wood,2);
      brushwood(a,x,86,17,greens,x);
      brushwood(a,x,81,12,t.month<4?[wood,'#cc596b','#f99798',white]:[wood,'#af4c34','#f88b34',gold],x);
    }
    // A brass street clock and a ticket from the previous car.
    box(151,96,6,24,blue,ink,wheat);box(146,116,16,5,wood,ink,wheat);
    for(const [radius,c] of [[13,ink],[11,wheat],[10,wood],[9,light]])e(154,94,radius,radius,c);
    for(let i=0;i<12;i++)r(154+7*Math.sin(i*Math.PI/6),94+7*Math.cos(i*Math.PI/6),1,1,wood);
    for(const [step,len] of [[60,6],[720,4]]){
      const angle=t.minutes*2*Math.PI/step;line(154,94,154+len*Math.sin(angle),94-len*Math.cos(angle),ink);
    }
    const lamps=[lamp(a,74,123),lamp(a,192,123)];
    for(const x of [17,223]){
      if(window.FarmMaterials?.prop('planter',x+13,179,{block:x===17?'planter-l':'planter-r',w:30,h:25})===false)continue;
      stamp('planter',x+13,179);blossoms(a,x,161,9,['#e05067',white,gold]);
    }
    r(0,183,280,64,'#64a14a');r(0,182,280,4,'#966c53');r(0,181,280,2,light);
    for(let x=3;x<300;x+=30){
      blossoms(a,x,190,9,['#ff6781',gold,white]);stamp('fence',x,212);stamp('tree',x,243,x%7);
    }
    lights(a,t,lamps);
    return {name:'Gold Line',blocks:[{x:15,y:168,w:30,h:12,key:'planter-l'},{x:221,y:168,w:30,h:12,key:'planter-r'}],look:{x:154,y:126,label:'Street clock',
      line:'A ticket tucked behind the clock reads “Meet me under the crown.”',night:'Somebody drew a tiny gold crown on the back of a ticket.'},
      animate(p,s){train(p,s,83,false,t);}};
  }
  function newyork(a,t){
    const {r,e,f,box,line,stamp}=a;
    sky(a,t,['#568ec8','#8dc4e6','#f7c89e','#ffdd9a','#ffe6a2']);skyline(a,t,80);
    for(let j=0;j<5;j++){
      const y=44-j*7,w=15-j*3;box(131-w,y,w*2,78-y,'#c59673',blue,light);
      for(let x=133-w;x<131+w-1;x+=4)r(x,y+3,2,73-y,t.night?gold:'#866f68');
    }
    r(130,5,2,13,blue);r(130,4,2,2,red);
    r(0,75,280,43,'#486078');r(0,78,280,6,ink);r(0,75,280,2,'#6b828c');
    for(let x=2;x<280;x+=55){
      for(let i=0;i<2;i++)line(x+2,102,x+(i?24:-24),81,ink,4);
      box(x,81,8,38,blue,ink,glass);r(x,88,280-x,2,ink);
    }
    deck(a,118,'#aeacaf','#837988','#dcd8ca');
    shop(a,t,2,119,95,red,'GROCERY');shop(a,t,211,119,78,'#297269','DELI');
    for(const x of [12,226]){
      line(x,75,x+31,48,ink,2);line(x,48,x+31,75,ink,2);
      for(let u=x;u<x+42;u+=5)r(u,59,1,14,ink);
      r(x,60,42,2,ink);r(x,72,42,3,ink);
    }
    for(const x of [231,249])r(x,25,3,14,ink);
    box(228,14,26,17,oak,ink,wheat);r(228,20,26,2,wood);r(228,26,26,2,wood);
    f([[223,14],[241,5],[259,14]],blue);
    for(const x of [14,35,57])stamp('bin',x,122,x%2);
    // Steel hot dog cart with ketchup, mustard, a scalloped umbrella and steam.
    box(131,99,40,18,'#93aeb9',blue,white);r(135,103,31,3,air);r(151,75,2,23,ink);
    for(let j=0;j<6;j++){
      const x=121+j*10,c=j%2?red:gold;
      f([[152,76],[x,90],[x+10,90]],c);e(x+5,90,5,3,c);
    }
    for(const x of [136,165]){e(x,117,5,5,ink);e(x,117,3,3,glass);}
    for(const x of [155,161]){r(x,94,4,6,x===155?gold:red);r(x+1,93,2,2,white);}
    a.text(151,107,'HOT DOGS',ink);
    // Curb cuts, iron cellar doors and a red hydrant.
    for(const x of [15,223]){
      box(x,162,40,17,'#657185',ink,'#aeb0b3');
      for(let j=0;j<9;j++)r(x+3+j*4,165,2,11,blue);
      r(x+1,169,38,1,'#b2c0bf');
    }
    e(76,178,9,2,shadow);box(71,161,10,16,red,wood,gold);box(69,158,14,5,red,wood,light);
    box(67,165,18,6,red,wood,wheat);e(76,168,4,4,wood);e(76,168,3,3,red);r(74,166,2,2,gold);
    r(0,184,280,63,'#625d6e');r(0,182,280,2,white);r(0,184,280,3,'#39344a');
    for(let x=2;x<280;x+=42)r(x,239,25,2,gold);
    for(let x=97;x<189;x+=16)r(x,191,9,56,'#c2beb2');
    for(const x of [5,204]){
      box(x,213,68,21,gold,ink,light);box(x+9,200,45,18,gold,ink,white);
      for(let i=0;i<3;i++)box(x+12+i*13,203,12,11,blue,ink,glass);
      for(const dx of [12,53]){e(x+dx,234,7,7,ink);e(x+dx,234,4,4,'#c8c6b4');}
      box(x+18,194,21,7,white);a.text(x+28,195,'TAXI',ink);
      for(let j=0;j<7;j++)r(x+19+j*4,220+j%2*2,4,2,ink);
    }
    lights(a,t,[lamp(a,86,119),lamp(a,200,119)]);
    return {name:'Beneath the El',blocks:[{x:70,y:170,w:13,h:8,key:'hydrant'}],look:{x:151,y:128,label:'Hot dog cart',
      line:'“Two with everything?” He’s already got two buns open.',night:'The last train rattles the mustard bottle all the way to the edge.'},
      animate(p,s){
        train(p,s,58,true,t);
        for(let i=0;i<3;i++){const age=(s*5+i*3)%8;p.rect(142+2*Math.sin(age),98-age,2,2,'#fff9daaf');}
      }};
  }

  function austin(a,t){
    const {r,e,line,box,f}=a;
    sky(a,t,['#549dce','#7ad0df','#f7c288','#ffdaa1','#fff7bb']);skyline(a,t,72);
    // Faceted glass crown on the far bank.
    box(124,35,31,34,'#568ca9',blue,light);
    for(let i=0;i<3;i++){
      const x=125+i*10,y=[19,11,19][i];
      f([[x,43],[x+5,y],[x+10,43]],blue);
      f([[x+1,42],[x+5,y+4],[x+6,42]],t.night?gold:glass);
      r(x+1,41,2,25,'#aacacc');
    }
    for(let x=0;x<300;x+=14)brushwood(a,x,68,11,greens,x);
    river(a,68,115,t);
    r(0,52,280,5,wood);r(0,51,280,2,wheat);
    for(let x=0;x<280;x+=5)r(x,48,1,4,wood);
    r(0,48,280,1,wood);
    for(let i=0;i<7;i++){
      const x=i*48-5;box(x-5,56,11,21,'#b58468',wood,wheat);
      for(let u=0;u<48;u++){
        const h=14-Math.round(11*Math.sqrt(1-(u/24-1)**2));
        r(x+u,57,1,h+2,wood);r(x+u,56,1,h,'#dfab7f');r(x+u,55+h,1,1,light);
      }
      r(x-7,74,15,4,'#916056');
    }
    ground(a);railing(a,118);
    for(let x=0;x<300;x+=22){
      blossoms(a,x,115,7,['#5c63c2','#4045a3','#8881e2']);
      brushwood(a,x,214,14,greens,x);brushwood(a,x,239,14,greens,x+4);
      blossoms(a,x,180+n(x,3)%25,7,['#6569ce','#4045a3','#a288ee']);
      blossoms(a,x,224+n(x,6)%18,6,['#dd433d',gold]);
    }
    for(const x of [19,254]){
      if(window.FarmMaterials?.prop('tree',x,116,{w:48,h:89})===false)continue;
      r(x-6,68,12,48,wood);line(x,90,x-20,70,wood,5);line(x,92,x+22,71,wood,4);
      for(let i=-1;i<=1;i++)brushwood(a,x+i*22,69+Math.abs(i)*8,24,greens,x+i);
      brushwood(a,x,56,30,greens,x);
    }
    for(const [kind,x,y,size] of [['limestone',56,181,.5],['sandstone',172,184,.35],['granite',201,181,.6]]){
      if(window.FarmMaterials?.prop(kind,x,y,{w:18,h:14,size})!==false)FarmTown.creekStone({rect:r,ellipse:e},{kind,x,y});
    }
    // Guitar leaning against the rail.
    const x=118;
    e(x,119,12,3,shadow);line(x,108,x+10,84,ink,4);line(x+2,108,x+12,84,oak,2);
    box(x+9,79,6,10,wood,ink,gold);
    for(const dy of [81,84,87])for(const dx of [7,15])r(x+dx,dy,2,1,white);
    for(const [dx,y,w] of [[3,105,6],[0,113,8]]){
      e(x+dx,y,w,w,wood);e(x+dx,y-1,w-1,w-1,wheat);
    }
    e(x+2,107,3,3,ink);r(x-3,113,7,2,wood);line(x,113,x+12,85,light);
    lights(a,t,[lamp(a,68,121),lamp(a,213,121)]);
    return {name:'Congress Avenue Bridge',look:{x:119,y:126,label:'Six strings',
      line:'A blue pick is wedged between the strings. Down below, two paddles keep time.',
      night:'A bat flits just over your head. Beneath the bridge, a hundred more are tuning up.'},
      animate(p,s){
        tide(p,s,80,95,t,116,79);
        const x=140+Math.round(86*Math.sin((s-7)*.095)),y=78+Math.round(Math.sin(s*3));
        p.ellipse(x,y,14,2,wood);p.ellipse(x,y-1,14,1,gold);
        p.rect(x-2,y-7,5,6,red);p.rect(x-1,y-10,4,4,wheat);p.rect(x-1,y-11,6,2,ink);
        for(let i=-6;i<=6;i++)p.rect(x+i,y-4+Math.round(.8*i*Math.sin(s*3)),1,1,white);
        if(t.night||t.minutes>=1050)for(let i=0;i<23;i++){
          const q=(s*14+i*10)%94,u=173+i%2*8+q*.66*Math.sin(i),v=67-q*.87;
          p.rect(u,v,2,2,ink);p.rect(u-2,v+Math.sin(s*14+i)*2,6,1,ink);
        }
      }};
  }
  return {wilmington,boone,charlotte,newyork,austin};
})();
