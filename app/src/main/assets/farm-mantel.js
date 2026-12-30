/* The Christmas mantel. All portraits, bent wire and ornaments are drawn
   on one pixel grid, so the detail views line up with the whole shelf. */
'use strict';
window.FarmMantel=(()=>{
  const canvas=(w,h)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  };
  const pitch=160,cy=i=>i%2?256:231;
  const ink='#271c2a',hair='#392838',bark='#603632',ruby='#b42336',snow='#fff1d3';
  const fir='#19322b',leaf='#227554',wire='#633619',gold='#ca8f44',shine='#ffe59a';
  let whole;
  function draw(){
    const art=canvas(8*pitch,574),g=art.getContext('2d');
    let seed=3012;
    function roll(n){seed=(seed*1664525+1013904223)>>>0;return Math.floor(seed*n/4294967296);}
    function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}
    function e(x,y,a,b,c){
      for(let j=-b;j<=b;j++){
        const d=Math.floor(Math.sqrt(1-j*j/(b+.3)**2)*(a+.25));
        r(x-d,y+j,d*2+1,1,c);
      }
    }
    function line(x,y,u,v,c,w=1){
      const n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))||1;
      for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,w,w,c);
    }
    function path(points,c,w=1){
      for(let j=2;j<points.length;j+=2)line(...points.slice(j-2,j+2),c,w);
    }
    function local(x,y,fn){
      g.save();g.translate(x,y);fn();g.restore();
    }
    function speckle(x,y,w,h,n,colors){
      for(let i=0;i<n;i++)r(x+roll(w),y+roll(h),1+roll(2),1,colors[roll(colors.length)]);
    }

    // Small figures and portraits have different proportions. Coordinates
    // in a snapshot are relative to the top left corner of the 72px print.
    const skin='#e9a17f',cheek='#c96f60',shade='#994d48',light='#ffd1a3';
    function small(x,y,coat,skinTone,style='',height=26){
      local(x,y,()=>{
        e(0,19,12,height<20?7:12,coat);r(-9,16,19,height,coat);
        r(-3,6,7,5,skinTone);e(0,0,7,8,hair);e(0,1,6,7,skinTone);
        e(0,-5,6,3,hair);r(-6,-5,2,6,hair);
        if(style==='long'){r(-7,-3,3,13,hair);r(5,-4,3,14,hair);}
        if(style==='glasses'){
          r(-6,-1,13,1,ink);
          for(const x of [-5,1]){r(x,-1,5,4,ink);r(x+1,0,3,2,'#ad8c82');}
        }
        if(style==='beard'){e(0,5,5,4,hair);r(-3,4,7,2,shade);}
        for(const x of [-3,2])r(x,0,2,2,ink);
        r(-2,4,5,1,snow);r(-1,5,3,1,shade);
      });
    }
    function face(x,y,a,b,style){
      const baby=style==='baby',kid=style==='laughing',beard=style==='beard';
      local(x,y,()=>{
        for(const side of [-1,1]){
          e(side*a,0,2,4,cheek);r(side*a,-2,1,3,skin);
        }
        e(0,1,a,b,shade);e(0,0,a,b,cheek);e(-1,-1,a-1,b-1,skin);
        if(baby)e(-2,-3,a-3,b-4,'#f5b18b');
        e(-5,-8,4,1,light);
        for(const side of [-1,1]){
          const eye=side*Math.floor(a*.48);
          if(!baby)path([eye-4,-5,eye-2,-6,eye+2,-6,eye+4,-5],hair);
          e(eye,3,3,1,'#ed886c');
          if(kid){
            path([eye-4,0,eye-2,-2,eye+2,-2,eye+4,0],hair,2);
          }else{
            r(eye-2,-1,5,2,'#fff1d9');r(eye-2,-2,5,1,bark);
            e(eye,-1,baby?2:1,baby?2:1,ink);r(eye-1,-2,1,1,snow);
          }
        }
        r(-2,2,5,2,cheek);r(-1,1,2,2,light);r(-2,3,1,1,shade);r(2,3,1,1,shade);
        if(baby){
          path([-4,9,-2,7,2,7,4,9],bark);r(-2,8,5,1,shade);r(-2,10,5,1,light);return;
        }
        const mouth=Math.floor(a*.50);
        if(beard){
          e(0,10,a-2,b-10,hair);
          e(0,8,a-4,5,shade);
          path([-a+2,2,-a+3,9,-6,5,0,6,6,5,a-4,9,a-2,1],hair,2);
          r(-4,b-2,7,1,'#6d4445');
        }
        if(style==='shades'){
          for(const side of [-1,1]){
            const u=side*7;
            r(u-6,-4,13,6,ink);r(u-5,2,11,2,ink);
            line(u-4,1,u,-3,'#595068',2);line(u,1,u+3,-2,'#413349');
          }
          r(-3,-3,7,2,ink);r(-4,7,8,1,shade);r(4,6,2,1,bark);return;
        }
        e(0,8,mouth,kid?6:3,'#722f42');
        e(0,8,mouth-1,kid?5:2,'#482238');
        r(1-mouth,6,2*mouth-1,2,snow);r(3-mouth,8,2*mouth-5,1,'#ffe1c0');
        if(kid){e(1,11,5,2,'#ce6667');r(0,6,1,2,'#ba735d');}
        else if(!beard)r(-3,13,7,1,light);
      });
    }
    function portrait(i){
      switch(i){
      case 0: // Last light on the water, with a pulley and a slanting deck.
        ['#9f82a4','#d49797','#f3b482','#ffe0ab','#c99592','#727597','#8785aa','#6c7394']
          .forEach((c,k)=>r(0,k*5,72,5,c));
        e(14,17,5,4,'#fff2cc');r(0,24,72,1,'#434568');
        for(let j=0;j<40;j++)r(roll(72),25+roll(15),roll(7)+1,1,'#caa3af');
        r(0,40,72,32,'#525879');line(0,29,56,60,'#b2b1c4',5);
        path([2,36,15,18,17,30],ink);r(15,28,4,6,bark);
        e(45,69,26,18,'#353042');e(42,67,12,14,'#dfd4cf');
        path([28,53,34,58,35,70],ruby,5);line(55,53,58,68,ruby,5);
        e(45,29,17,18,'#554253');
        for(let j=0;j<14;j++)line(31+j*2,24,29+j*2,11+roll(8),'#725865',3);
        face(45,36,15,18,'shades');break;
      case 1: // Long silver streaks over a lace-up heather sweatshirt.
        r(0,0,72,72,'#574357');speckle(0,0,72,72,570,['#443544','#8d6c76','#726474']);
        e(37,34,23,34,hair);e(30,26,18,29,hair);e(50,37,15,24,hair);
        for(let j=0;j<6;j++)path([33+j,3,49+j,14,52+j,28,62+j,48],j%2?'#746275':'#514456');
        e(36,70,36,24,'#a399a7');e(35,48,11,7,cheek);
        r(27,36,15,14,skin);face(33,25,14,18,'smile');
        path([16,29,18,15,29,5,39,8,48,19,50,38],hair,3);
        path([27,55,44,59,27,63,44,67,27,70],'#efe1d5',2);
        for(const x of [25,44])r(x,54,2,18,'#584358');break;
      case 2: // Group at the stone fireplace.
        r(0,0,72,72,'#655460');
        for(let j=0;j<6;j++)for(let k=-1;k<5;k++)r(k*17+j%2*8,j*6,16,5,j%2?'#ab897e':'#c2a392');
        r(0,8,22,13,ink);r(0,37,72,35,'#5b4a4b');
        small(22,15,'#39363a','#be7855','long');r(15,29,13,13,'#c6bba9');e(21,35,4,5,hair);
        r(18,34,7,2,ink);r(19,37,4,1,snow);r(9,27,4,25,'#bc7352');
        e(46,9,10,12,'#8bc1dc');small(46,12,'#77b7d7',skin,'beard');
        r(38,11,16,1,ink);r(32,37,27,35,'#629cc3');
        for(let j=0;j<11;j++)e(35+roll(21),39+roll(33),2,2,'#9165a0');
        e(49,34,7,15,'#bad7df');small(56,15,'#ebc6bd',skin,'',5);
        for(let j=0;j<12;j++)r(47+roll(15),24+roll(8),2,2,'#ad5968');
        line(54,33,47,42,'#d1acd4',5);line(60,33,55,43,'#d1acd4',4);
        e(46,43,3,2,'#744957');e(54,44,3,2,'#744957');
        line(35,28,40,36,'#77b7d7',4);line(42,36,53,36,skin,3);
        small(31,52,'#251f2d','#ce8663','glasses');break;
      case 3: // Red hair ties, bangs and a gap-toothed laugh.
        r(0,0,72,72,'#50445a');r(5,8,23,15,ink);r(55,0,4,30,'#a98786');
        r(0,23,27,4,'#916d6c');r(46,7,6,9,'#dac6bc');
        e(36,74,34,22,'#d5bfae');speckle(5,51,62,21,160,['#bca6a1','#af8293']);
        for(const x of [10,60]){e(x,43,9,12,hair);e(x,32,4,3,'#ed4d39');}
        e(35,28,22,24,hair);face(35,36,19,21,'laughing');
        e(35,18,19,11,hair);
        for(let j=0;j<8;j++)line(19+4*j,16,18+4*j,25+roll(5),hair,3);
        path([15,28,17,18,23,11,30,8],'#795864',2);break;
      case 4: // Two people shoulder to shoulder, with a white handprint.
        r(0,0,72,72,'#c5acac');r(34,0,2,46,'#f7dfcc');r(38,0,1,46,'#8a7380');
        for(let j=0;j<24;j++)e(roll(17),roll(55),5,6,fir);
        for(let j=0;j<18;j++)r(roll(19),roll(47),2,2,j%2?'#efbb69':'#b43a4c');
        e(54,49,14,19,hair);e(54,69,18,13,'#6e5368');face(54,46,10,12,'smile');
        e(24,67,23,24,ink);r(17,39,14,12,cheek);e(23,22,15,14,hair);
        face(24,29,13,16,'beard');e(24,70,9,6,'#cac0cd');
        for(let j=0;j<4;j++)line(17+j*5,67,13+j*6,56+Math.abs(2-j)*2,'#cac0cd',3);
        break;
      case 5: // Baby on a lavender animal-print blanket.
        r(0,0,72,72,'#bbb0bf');
        for(const [x,y] of [[11,19],[19,4],[58,29],[9,45],[52,7]]){
          e(x,y,5,4,'#78637c');r(x-3,y,2,7,'#78637c');r(x+3,y,2,7,'#78637c');
          r(x-6,y-5,4,4,'#78637c');r(x-5,y-4,1,1,snow);
        }
        e(37,69,23,28,'#6e6576');line(4,58,25,47,'#88818a',11);line(43,51,68,40,'#817480',10);
        e(35,42,13,6,'#5a4959');e(36,24,17,23,'#734853');
        face(34,24,16,20,'baby');r(30,58,6,2,'#d28363');r(48,51,3,3,'#443445');break;
      case 6: // A backwards cap in a crowd.
        r(0,0,72,72,'#2c253e');
        speckle(0,5,72,40,100,['#46364c','#a27a84','#e0afb0']);
        small(11,31,'#dbc1b4',cheek);line(11,41,19,54,'#ae4138',2);
        small(61,34,'#558384',skin);small(70,40,'#455474',cheek);
        e(36,74,31,21,'#294251');r(27,47,19,25,cheek);
        e(36,28,19,19,hair);face(36,39,16,20,'grin');
        e(35,18,17,10,'#efd6b7');
        path([17,34,18,21,24,12,31,9,42,10,51,16],'#eac8aa',4);
        e(37,19,10,5,'#785153');line(27,24,47,22,'#efc9ad',3);r(42,23,2,1,wire);break;
      case 7: // Orange seats, field markings, striped scarf and pom-pom cap.
        r(0,0,72,72,'#ba6249');speckle(0,0,72,25,120,['#f0a359','#432536','#701e2b']);
        r(0,26,72,46,'#798666');
        for(let j=0;j<5;j++)r(0,28+j*8,72,1,'#d7cbb0');
        e(18,38,11,24,'#292433');e(19,15,8,9,ink);e(36,69,26,12,'#92644f');
        for(let j=0;j<4;j++)line(17+3*j,56,24+3*j,71,j%2?'#ceb294':'#513f42',2);
        r(30,53,13,14,cheek);face(36,41,14,17,'beard');
        e(36,23,17,10,'#29314e');e(36,10,7,7,'#f6e8cc');
        speckle(30,5,12,10,40,['#353459','#817780']);
        for(const [y,c] of [[13,'#fbebda'],[16,'#7888a0'],[19,'#181d38'],[23,'#181d38']])
          path([20,y+7,24,y+3,31,y,41,y,50,y+4,52,y+8],c,3);
        e(38,22,5,4,snow);path([35,23,36,20,39,24,40,20],'#52607a');break;
      }
    }

    // Weave the wire between opposite edges of each star point, or
    // across a chord of the snowman's body. Each strand catches light.
    function strand(x,y,u,v,k){
      const h=k%4===0?shine:k%3===0?'#eda94c':'#ae702f';
      line(x,y,u,v,wire,2);line(x,y,u,v,h);
    }
    function frame(i){
      function circle(a,b,n){
        e(2,b+3,a,a,'#4d2a2426');
        for(let j=0;j<n;j++){
          const t=j*2.40,f=t+1.35+roll(60)/100;
          const x=a*Math.cos(t),y=b+a*Math.sin(t);
          strand(x,y,a*Math.cos(f),b+a*Math.sin(f),j);
        }
      }
      if(i%2){
        for(const d of [-1,1]){
          for(const y of [-61,-46,-32])strand(72*d,-37,88*d,y,1);
          strand(43*d,-17,73*d,-37,4);
        }
        circle(60,0,54);circle(26,-84,21);
        path([-17,-105,-8,-116,8,-116,21,-107],gold,3);
        strand(-22,-102,24,-112,2);
      }else{
        for(let j=0;j<5;j++){
          const t=j*2*Math.PI/5-Math.PI/2,tip=j===0?101:84;
          function p(rad,w){return [Math.cos(t)*rad+Math.sin(t)*w,Math.sin(t)*rad-Math.cos(t)*w];}
          for(const d of [-1,1])strand(...p(35,27*d),...p(tip,0),2);
          for(let k=0;k<26;k++){
            const f=(k+1)/26,h=Math.min(1,Math.max(0,f+(roll(12)-6)/18));
            const a=p(35+f*(tip-35),-26*(1-f)),b=p(35+h*(tip-35),26*(1-h));
            strand(...a,...b,k);
          }
        }
      }
      // Rounded bronze moulding, with highlights along the upper lip.
      for(const [a,y,c] of [[46,2,wire],[46,0,'#9b5b2c'],[45,0,gold],[44,1,shine],
        [43,1,'#975228'],[42,0,'#613018'],[40,-1,'#bb7535'],[39,0,gold],[38,1,shine],[37,1,wire]]){
        e(0,y,a,a,c);
      }
      g.save();g.beginPath();g.arc(0,0,36,0,Math.PI*2);g.clip();
      local(-36,-36,()=>portrait(i));g.restore();
      for(const [x,y] of [[-29,-33],[30,29],[-43,-7]]){r(x-2,y,5,1,shine);r(x,y-2,1,5,snow);}
    }
    function santa(x,y){
      local(x,y,()=>{
        e(0,49,32,48,'#80172c');e(-5,44,25,36,ruby);
        for(const d of [-1,1]){
          e(d*25,38,10,26,ruby);e(d*27,59,7,7,snow);
          e(d*12,95,10,15,ruby);e(d*14,107,12,6,'#382638');
        }
        r(-23,66,47,6,ink);r(-6,65,12,8,gold);r(-4,67,8,4,bark);
        e(0,8,23,27,'#dfbd8f');e(-1,6,22,25,snow);e(1,-1,16,14,skin);
        e(0,-23,19,12,ruby);line(-12,-29,-26,-15,ruby,6);e(-26,-13,6,6,snow);
        r(-20,-12,41,7,snow);r(-16,-5,33,1,'#dfa578');e(-5,9,7,4,snow);e(7,9,7,4,snow);
        r(-7,-1,3,3,ink);r(6,-1,3,3,ink);e(1,5,4,3,cheek);
        for(const d of [-1,1]){
          path([d*2,0,d*4,5,d*10,5,d*13,0],'#a65c37');
          e(d*11,17,7,5,snow);e(d*6,24,8,6,snow);
        }
        for(const y of [36,47,58]){e(0,y,3,3,wire);e(-1,y-1,2,2,gold);r(-1,y-1,1,1,shine);}
      });
    }
    function monkey(x,y,hat){
      local(x,y,()=>{
        const coat=hat?'#786055':'#aa3640';
        e(0,66,39,61,coat);
        for(let j=0;j<150;j++)r(roll(56)-28,42+roll(59),1,2,'#f4d79538');
        path([-16,34,2,45,15,33],ruby,6);path([1,44,9,58,18,63],ruby,7);line(18,42,50,88,coat,13);e(57,96,9,10,snow);
        e(0,4,34,38,coat);e(-34,6,7,11,coat);e(34,6,7,11,coat);
        e(1,7,29,33,snow);e(1,18,28,15,ruby);r(-24,17,52,2,ink);r(-17,10,12,2,'#dc4850');
        for(const u of [-10,10])r(u,-6,4,5,ink);
        if(hat){
          e(0,-42,29,21,ruby);line(9,-63,42,-39,ruby,10);e(51,-31,8,8,snow);r(-32,-30,64,10,snow);
        }else for(let n=0;n<3;n++)r(-25,-30+8*n,50,5,ruby);
      });
    }
    function backdrop(){
      r(0,0,1280,318,'#c6ac7d');
      for(let k=0;k<10;k++)r(0,20*k,1280,300-20*k,'#52362405');
      for(let k=0;k<11;k++)r(1020+24*k,0,260-24*k,311,'#ffd8730a');
      for(const x of [106,602,1030,1230])for(const a of [126,109,90,75,54,39]){
        e(x,286,a,a,'#fff8b826');
      }
      r(306,0,575,128,'#826249');r(303,0,570,119,'#423333');r(309,0,558,114,'#635040');
      for(let n=0;n<165;n++)e(322+roll(526),roll(93),roll(16)+4,roll(12)+4,
        ['#554337','#69614e','#695349','#565548','#454835'][roll(5)]);
      for(let n=0;n<57;n++){
        const x=321+roll(228),y=roll(95);
        for(const d of [-1,1]){e(x+5*d,y,5,4,'#d3ad78');e(x,y+4*d,4,5,'#ddbf87');}
        e(x,y,3,3,'#644036');
      }
      for(const x of [580,715,810]){
        line(x,110,x+18,4,'#39362b',2);
        for(let j=0;j<6;j++)line(x+j*3,101-j*16,x+3*j+(j%2?-35:31),79-j*16,j%2?'#3c442c':'#77724a',6);
        e(x+22,58,7,5,'#912b28');e(x+20,56,3,2,gold);
      }
      speckle(309,0,557,112,2400,['#34212855','#ffe6ae44']);
      for(const y of [-49,39]){r(1121,y,80,77,ink);r(1129,y+8,64,60,'#efe0ba');
        for(let j=0;j<8;j++)r(1135,y+15+6*j,34+roll(20),1,'#b49a79');}
      monkey(155,173,true);santa(291,177);monkey(478,178,false);
      for(const x of [678,720])r(x,157,6,141,ruby);
      santa(699,122);r(651,151,96,63,ruby);r(655,154,88,56,'#292527');
      for(const x of [651,743])e(x,153,8,9,ink);
      g.fillStyle=snow;g.textAlign='center';g.font='italic 12px serif';
      g.fillText('how many days',699,166);g.fillText('till christmas',699,201);
      for(let j=0;j<28;j++)line(867,177,825+3*j,293,j%2?fir:'#1c6053',5);
      e(868,174,12,12,ruby);e(868,174,7,7,gold);
      for(let j=0;j<8;j++)e(851+roll(36),207+roll(70),5,5,j%2?ruby:gold);
      santa(959,222);e(1085,259,36,51,ink);e(1085,203,24,25,bark);e(1085,211,15,12,gold);
      r(1053,178,66,7,bark);r(1064,154,38,26,'#895238');
      santa(1231,104);r(1210,170,43,126,ruby);r(1210,279,43,13,snow);e(1230,300,30,9,ink);
    }
    function tinsel(){
      r(0,301,1280,10,fir);
      for(let n=0;n<1900;n++){
        const x=roll(1280),y=300+roll(10),d=roll(14)-7;
        line(x,y,x+d,y-roll(19),[wire,fir,'#244733',leaf,'#8f2727','#d2452b',gold][roll(7)],1+roll(2));
        if(n%4===0)r(x,y-roll(12),2,1,shine);
      }
      for(let j=0;j<30;j++){
        const x=13+41*j+roll(15),y=290+roll(13),c=j%3?'#419556':'#e56239';
        for(let k=0;k<5;k++)line(x,y,x+Math.sin(k*1.257)*7,y-Math.cos(k*1.257)*7,c,3);
      }
    }
    function stocking(){
      local(581,394,()=>{
        e(-48,121,71,38,'#761731');e(-48,117,69,37,'#aa1e38');
        line(-47,87,8,-5,'#991331',86);line(-34,91,19,2,ruby,62);
        e(-96,112,21,31,'#fff0cc');e(-12,140,55,18,snow);
        for(const x of [-45,-1,29])for(let j=0;j<5;j++){
          const w=5+j*4;r(x-w,91+8*j,w*2,11,fir);r(x,90+8*j,4,3,gold);
        }
        // Embroidered dancer, one leg trailing down the red velvet.
        e(32,38,11,12,hair);e(40,27,6,6,hair);e(29,41,8,8,skin);
        line(26,48,-14,74,skin,4);line(24,52,49,65,skin,3);line(24,49,-13,38,skin,3);
        line(-7,67,-27,96,skin,4);line(-5,66,-40,48,skin,4);
        line(8,57,22,47,snow,8);
        for(let j=-17;j<20;j++)line(8,55,-14+j*.55,59+j,snow,3);
        for(let j=-17;j<20;j+=8)line(8,55,-14+j*.55,59+j,'#d7bd94');
        for(let j=0;j<139;j++){
          const x=j-14,y=Math.floor(j*.33)-54;
          r(x,y,1,50,'#fbe6c1');r(x,y+(j%6<3?0:4),1,5,ruby);r(x,y+44,1,2,ruby);
        }
        g.save();g.translate(55,-6);g.rotate(.32);g.font='bold 25px serif';g.fillStyle=ink;g.fillText('Luna',0,0);g.restore();
      });
    }
    function shelf(){
      r(0,310,1280,264,'#d0aa83');
      for(const [y,h,c] of [[310,8,snow],[318,5,'#93664b'],[324,23,'#e4c7a7'],[349,6,'#a66f50'],
        [357,5,snow],[369,4,'#b28362'],[405,6,'#efcf9e'],[412,7,'#97684a']])r(0,y,1280,h,c);
      for(const x of [62,1158]){
        r(x,373,60,201,'#a97555');r(x+5,374,55,200,'#eacdab');r(x+16,384,26,190,'#cda183');
      }
      r(170,442,940,136,'#865a42');r(193,454,894,120,ink);
      for(let j=0;j<8;j++)r(203,462+j*8,874,4,'#403438');
      r(204,528,874,46,wire);r(208,531,866,43,gold);r(211,534,860,40,ink);
      for(let j=0;j<8;j++){
        const x=80+j*pitch,y=393+j%2*10;
        r(x-5,309,11,32,gold);r(x-5,309,4,30,shine);
        line(x,336,x-5,y-22,wire,2);line(x,336,x+4,y-22,wire);
        const c=['#d7c4a4','#da8c22','#92b72d','#795586','#d7c4a4','#a5a7a2','#be6021',gold][j];
        if(j===7){
          for(let k=0;k<8;k++){
            const u=Math.sin(k*.785),v=Math.cos(k*.785);
            for(let d=-5;d<=5;d++)line(x+v*d,y-u*d,x+u*34,y+v*34,d<0?gold:wire);
            line(x,y,x+u*31,y+v*31,shine);
          }
          e(x,y,6,6,gold);e(x-1,y-2,3,3,shine);
        }else{
          e(x+7,y+8,24,25,'#49232830');e(x,y,21,24,wire);e(x-1,y-1,19,22,c);
          e(x-2,y,16,20,'#6e292848');e(x-1,y-5,16,16,c);
          r(x-8,y-25,17,5,wire);r(x-7,y-24,14,2,gold);
          for(const d of [-1,1]){
            e(x+d*14,y+7,3,5,'#481e2655');e(x+d*11,y-4,2,5,'#ffffd275');
            r(x+d*13,y+4,2,1,shine);
          }
          e(x-8,y-9,5,8,'#fff7cc99');
          e(x-10,y-12,3,4,snow);e(x,y+22,11,9,wire);e(x,y+23,10,7,c);r(x-5,y+23,4,2,shine);r(x-3,y+30,6,6,gold);
          for(const d of [-1,1])path([x,y-22,x+d*10,y,x,y+21],'#684331');
          if(!j){for(const d of [-1,1])line(x+d*13,y+18,x+d*5,y+56,wire);r(x-7,y+56,15,11,gold);}
        }
      }
      stocking();
      for(let x=0;x<1280;x++){
        const y=319+Math.round(30*Math.abs(Math.sin(x*Math.PI/pitch)));
        r(x,y,2,3,fir);
        if(x%51===23){
          e(x,y+12,17,16,'#ffbb3955');e(x,y+13,10,11,'#ffe67b66');
          r(x-4,y,9,8,ruby);e(x,y+12,8,7,'#ffcc5c');e(x-1,y+11,6,5,'#fffaad');r(x-5,y+8,10,2,snow);
          r(x-3,y+11,1,2,bark);r(x+2,y+11,1,2,bark);r(x-1,y+13,2,2,'#f99a44');
          r(x-4,y+16,9,1,snow);r(x-5,y+3,2,3,'#ff6854');
        }
      }
    }
    backdrop();
    for(let i=0;i<8;i++)local(pitch*i+80,cy(i),()=>frame(i));
    tinsel();shelf();
    return art;
  }
  function picture(i){
    if(!whole)whole=draw();
    if(i===8)return whole;
    const c=canvas(160,200);
    c.getContext('2d').drawImage(whole,-i*pitch,(i%2?118:111)-cy(i));
    return c;
  }
  return {picture};
})();
