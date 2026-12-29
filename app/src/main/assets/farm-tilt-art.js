/* The view through the storefront and the room on the other side share the
   same cabinets, dance floor, desk and clock. Bake everything but the dancers,
   the indicators and the moving pinballs once, when the player arrives. */
'use strict';
window.FarmTiltArt=(()=>{
  const ink='#100f29',plum='#3e2551',grape='#604181',purple='#9f5ad3',
    blue='#3156b7',navy='#21316b',aqua='#43e5e0',ice='#a8fbec',white='#fff4d8',
    red='#de385d',pink='#ff72af',lemon='#ffd85b',orange='#f99442',chrome='#8293b3',glintColor='#cecfe4';
  const sheet=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const kit=(w,h)=>FarmPlacesArt.kit(sheet(w,h));
  const apron=s=>s.working&&!s.after;
  function teen(s,p){
    return p==='jason'?{...AvatarMaker.namedPreset('jason','Male'),facial:0,hair:3,visualAge:s.age||16}:
      AvatarMaker.normalize(p);
  }
  // Three-pixel embroidery and the coin pouch, also visible above the counter.
  function uniform({r,box},x,y,back=false){
    box(x-7,y,15,9,navy,ink,blue);
    if(!back){
      const rows=['1110101000111','0100101000010','0100101110010'];
      rows.forEach((row,j)=>[...row].forEach((k,i)=>{if(k==='1')r(x-6+i,y+2+j,1,1,white);}));
    }else r(x-6,y+4,13,1,blue);
    box(x-6,y+6,12,5,plum,ink,red);r(x-3,y+7,3,2,lemon);r(x+2,y+7,2,2,chrome);
  }
  function desk(a,s){
    const {r,box,e,line,text,d}=a;
    box(8,16,83,36,grape,ink,purple);text(49,21,'PRIZES',white);
    for(let i=0;i<6;i++){
      const x=17+13*i,c=[pink,lemon,aqua][i%3];
      e(x,41,5,7,c);e(x-4,33,2,2,c);e(x+4,33,2,2,c);e(x,36,5,5,c);
      r(x-2,34,1,2,ink);r(x+2,34,1,2,ink);r(x,37,2,1,white);
    }
    box(7,48,85,5,plum,ink,pink);
    if(s.studying){
      const worker=FarmSprites.create(teen(s,'jason')).frame();
      d.drawImage(worker,41,49);
      if(apron(s))uniform(a,53,64);
    }
    box(10,72,81,41,plum,ink,purple);box(8,74,85,15,'#a05453',ink,orange);
    r(12,89,77,2,lemon);text(51,98,'CHANGE',white,2);
    box(12,66,22,17,navy,ink,chrome);box(16,60,14,9,ink,chrome);text(23,62,'25',aqua);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)r(16+i*5,70+j*4,4,3,j?red:chrome);
    // A dog-eared calculus text, scratch paper, pencil and stacks of quarters.
    if(s.studying){
      box(36,72,38,15,navy,ink,ice);text(55,75,'CALCULUS',white);
      line(42,84,50,82,aqua);line(50,82,52,80,aqua);
      r(59,81,9,1,lemon);r(59,83,7,1,white);
    }
    for(const x of [78,85])for(let j=0;j<(x===78?4:2);j++){
      r(x-3,81-j*2,6,3,chrome);r(x-3,81-j*2,5,1,white);
    }
  }
  // Original abstract attract screens. The labels use the same lettering
  // as the signs in the mall, without cabinet decals or character art.
  function sitDown(a){
    const {box,f,r,e,line,text}=a,scarlet='#c92d42',edge='#fb674d';
    e(251,109,21,6,'#100f2980');
    box(233,27,36,66,scarlet,ink,edge);
    box(232,29,38,11,plum,ink,edge);text(251,32,'TEKKEN',white);
    box(235,40,32,25,navy,ink,chrome);box(237,42,28,21,ink,plum);
    for(const side of [-1,1]){
      const x=251+side*7,c=side===1?pink:aqua;
      r(x-5,44,11,2,c);
      for(let i=1;i<=3;i++)line(x+side*i*2,51-i,x+side*i*2-4*side,54+i,c,2);
      r(x-5,59,11,1,grape);
    }
    box(234,73,34,21,plum,ink,scarlet);
    for(const x of [237,260])box(x,82,4,27,chrome,ink,white);
    f([[235,65],[267,65],[271,78],[231,78]],ink);
    f([[236,66],[266,66],[269,75],[233,75]],scarlet);
    r(233,75,36,2,edge);r(250,66,1,9,plum);
    for(const x of [237,255]){
      r(x,67,2,6,ink);e(x,68,3,3,ink);e(x,67,2,2,x===237?aqua:lemon);
      for(let i=0;i<3;i++)for(let j=0;j<2;j++)r(x+4+i*3,69+3*j,2,2,j?orange:white);
      box(x+3,81,4,6,ink,chrome);r(x+4,82,1,3,red);
    }
    // The two seat pads share a single frame bolted to the cabinet.
    for(const x of [236,263])box(x,101,4,12,chrome,ink);
    box(232,98,38,10,plum,ink,scarlet);
    for(const x of [232,251]){
      box(x,94,19,11,scarlet,ink,edge);r(x+2,96,15,3,edge);r(x+2,96,12,1,'#ffb793');
    }
  }
  function basketball(a){
    const {box,f,r,e,line,text}=a;
    e(293,108,22,7,'#100f2980');
    box(274,12,38,66,navy,ink,aqua);
    box(275,14,36,18,ink,plum);text(293,17,'HOOP',lemon);text(293,24,'FEVER',white);
    box(282,33,22,10,ink,chrome);text(293,36,'30',orange);
    box(280,44,26,16,white,ink,chrome);box(287,49,12,9,white,red);
    f([[274,63],[311,63],[314,98],[272,98]],ink);
    f([[277,64],[309,64],[312,96],[274,96]],'#a35037');
    for(let i=0;i<5;i++)line(279+7*i,65,276+8*i,95,orange);
    for(const side of [-1,1]){
      const x=293+side*13;
      for(let i=0;i<7;i++)line(x,40+6*i,x+side*6,54+6*i,chrome);
      line(x,37,x,76,ice,2);line(x+side*6,49,x+side*6,95,aqua,2);
      line(x,37,x+side*6,49,aqua,2);
      line(293+side*7,59,293+side*4,70,white);
      line(293+side*4,60,293-side*3,69,white);
      line(293+side*6,64,293-side*6,64,white);
    }
    r(288,69,11,1,white);
    e(293,58,9,4,red);e(293,58,6,2,ink);r(288,60,11,1,orange);
    for(const [x,y] of [[291,81],[303,88],[284,89],[294,91]]){
      e(x,y,6,6,ink);e(x,y,5,5,orange);
      line(x-4,y-3,x+4,y+3,plum);line(x-2,y+4,x+2,y-4,plum);
      r(x-2,y-3,2,1,lemon);
    }
    box(272,94,42,20,blue,ink,aqua);
    for(const x of [274,308])r(x,97,4,14,navy);
    box(283,98,20,13,ink,chrome);
    e(288,104,3,3,lemon);r(294,101,3,7,red);
  }
  function upright(a){
    const {box,f,r,e,line,text}=a,fern='#36705b',spring='#8cde77';
    e(351,109,26,6,'#100f2980');box(329,19,45,94,fern,ink,spring);
    box(326,19,51,18,ink,grape,spring);text(351,22,'METAL',white);text(351,29,'SLUG 5',lemon);
    box(332,37,39,31,plum,ink);box(335,40,33,25,blue,ink);
    e(358,47,4,4,lemon);
    f([[336,55],[343,46],[353,57],[361,50],[367,56],[367,63],[336,63]],fern);
    line(338,58,365,58,spring,2);line(336,61,366,61,aqua,3);
    for(const x of [339,342,345])r(x,43,2,1,white);
    for(const x of [331,369])r(x,38,2,28,spring);
    box(331,79,41,33,plum,ink,spring);box(342,87,19,18,ink,chrome);
    for(const x of [346,354])box(x,91,4,9,ink,red);
    f([[330,67],[373,67],[377,81],[326,81]],ink);
    f([[331,68],[372,68],[375,79],[328,79]],fern);
    r(328,78,47,2,spring);
    for(const x of [334,356]){
      r(x,70,2,6,ink);e(x,70,3,3,ink);e(x,69,2,2,red);
      for(let j=0;j<4;j++)e(x+6+3*j,73-j%2,1,1,[lemon,red,blue,white][j]);
    }
  }
  function changer(a){
    const {r,box,text,e,line}=a;
    e(406,109,20,6,'#100f2980');
    box(387,23,38,90,orange,ink,lemon);box(389,26,34,83,lemon,ink,white);
    box(390,28,32,12,navy,ink);text(406,31,'CHANGE',white);
    e(406,52,11,11,orange);e(406,52,9,9,white);e(406,52,8,8,chrome);
    text(406,50,'25',ink);line(400,47,404,45,white);
    box(394,66,24,13,navy,ink,chrome);r(396,69,20,4,ink);r(396,73,20,1,aqua);
    r(397,76,15,1,white);box(393,86,26,17,chrome,ink,white);
    r(395,89,22,10,ink);r(394,98,24,3,glintColor);
    for(const x of [398,404,412])e(x,96,3,1,chrome);
    for(const x of [390,419])r(x,105,3,2,orange);
  }
  function pinball(a){
    const {box,f,r,e,line,text}=a;
    for(const x of [449,488]){
      const c=x===449?lemon:aqua;
      for(const dx of [-14,10])box(x+dx,77,5,36,chrome,ink,white);
      box(x-17,31,35,45,navy,ink,c);box(x-15,35,31,20,ink,grape);
      text(x,38,x===449?'ORBIT':'SURF',c);
      for(let j=0;j<9;j++)r(x-12+j*3,48+Math.sin(j)*3,2,2,j%2?c:pink);
      f([[x-15,56],[x+15,56],[x+19,91],[x-19,91]],ink);
      f([[x-14,57],[x+14,57],[x+17,89],[x-17,89]],grape);
      for(const j of [-1,1]){
        e(x+7*j,67,5,5,ink);e(x+7*j,67,4,4,c);e(x+7*j,66,2,2,red);
        line(x+12*j,80,x+3*j,85,white,2);
      }
      box(x-18,90,37,13,plum,ink,c);r(x-4,94,8,6,ink);r(x-2,95,2,2,red);
    }
  }
  function floor(a,s){
    const {r,e,box,line,f,w,h}=a;
    r(0,0,w,h,'#2d2050');
    for(let i=0;i<670;i++){
      const x=FarmArt.noise(i,92)%w,y=79+FarmArt.noise(12,i)%150;
      const c=[blue,purple,'#3379a8','#b94984'][i%4];
      if(i%5)r(x,y,2+i%3,1,c);
      else{line(x-4,y,x,y+3,c);line(x,y+3,x+5,y-1,c);}
    }
    box(0,0,w,77,plum,ink,grape);
    for(let x=0;x<w;x+=20)r(x,1,2,69,ink);
    for(const y of [6,69]){r(0,y,w,4,red);r(0,y,w,1,pink);}
    for(const x of [14,95,224,305,386,467]){
      box(x,1,23,5,white,lemon);
      f([[x,6],[x+23,6],[x+40,75],[x-18,75]],'#fffcef0d');
    }
    // Mirror panels reflect the purple carpet and the cabinet lights.
    for(const x of [9,w-31]){
      box(x,116,22,87,chrome,ink,white);
      for(const y of [119,160]){
        box(x+2,y,18,40,navy,ink);
        r(x+4,y+3,2,25,aqua);r(x+15,y+3,2,25,pink);
        r(x+3,y+28,15,10,grape);
        for(let j=0;j<2;j++)line(x+15,y+2+j*10,x+4,y+24+j*10,'#acebf2a6',2);
      }
    }
    desk(a,s);sitDown(a);basketball(a);upright(a);changer(a);pinball(a);
    box(0,218,w,18,ink,chrome);box(126,218,89,18,navy,ink,aqua);
    f([[165,211],[175,211],[170,216]],white);
    for(const x of [1,214,337,460]){
      box(x,203,125,30,'#2e5078',ink,glintColor);
      for(const j of [0,41,82]){
        r(x+j+2,205,38,26,'#497ba2');r(x+j+1,204,2,27,chrome);
        line(x+j+31,205,x+j+13,228,'#a1dfea80',4);
      }
    }
    for(const x of [126,171]){
      box(x,218,44,18,'#355870',chrome,white);
      r(x===126?163:174,220,4,3,white);
    }
    a.text(170,226,'GARDEN PLAZA',white);
    if(s.open||s.after){
      if(!s.open)r(0,0,w,h,'#08081ede');
      e(170,116,73,43,'#7627d044');e(170,99,64,45,'#465ce640');
      for(const x of [145,195]){
        f([[x-11,130],[x+11,130],[x+18,172],[x-18,172]],x===145?'#3fdbff25':'#ff4aa325');
      }
    }
  }
  // A pair of waveforms runs between the song title and the grade.
  function machine(a,s){
    const {box,r,e,f,line,text}=a;
    box(117,19,106,80,navy,ink,grape);
    const lit=s.open||s.after;
    for(const x of [128,212]){
      const edge=x===128?aqua:pink;
      box(x-12,30,24,67,grape,ink,edge);r(x-10,33,2,60,edge);
      for(const y of [48,76]){
        e(x,y,10,11,ink);e(x,y,8,9,edge);e(x,y,7,8,navy);e(x,y,4,5,ink);e(x-1,y-1,2,2,purple);
      }
      box(x-9,89,19,5,ink,plum);r(x-6,90,13,2,edge);
    }
    f([[109,30],[124,10],[215,10],[231,30],[221,35],[120,35]],ink);
    f([[113,28],[126,12],[213,12],[227,28],[219,31],[122,31]],blue);
    f([[118,29],[126,14],[214,14],[222,29]],plum);
    text(170,16,'DDR EXTREME',white);text(170,23,'8TH MIX',ice);
    for(const j of [-1,1])for(let k=0;k<3;k++)
      line(170+j*(25+k*5),25,170+j*(29+k*5),17,j<0?aqua:pink,2);
    box(139,32,62,48,chrome,ink,white);box(142,35,56,41,ink,navy);
    if(lit){
      // Leave space between the display and the dancer at the top of a jump.
      const title=(s.title||'DUAL STAGE').toUpperCase().replace(/[^A-Z0-9 -]/g,'')
        .replace(/ HEAVY$/,'').replace('THE LEGEND OF MAX','LEGEND MAX')
        .replace('PARANOIA SURVIVOR MAX ONI','SURVIVOR ONI').replace('PARANOIA SURVIVOR MAX','SURVIVOR MAX');
      text(170,39,s.failed?'TRY AGAIN':s.grade||'8TH MIX',s.failed?pink:lemon);
      text(170,63,title.slice(0,13),ice);
    }
    for(const x of [153,185]){
      box(x-11,80,23,11,ink,plum);r(x-8,83,5,4,pink);r(x-1,83,3,4,aqua);r(x+5,83,3,4,lemon);
    }
    box(114,94,112,46,chrome,ink,white);
    for(const x of [145,195]){
      box(x-24,99,49,35,navy,ink,white);
      for(const dx of [-15,0,15])for(const dy of [-10,0,10]){
        const u=x+dx,v=116+dy;
        box(u-7,v-5,15,11,dx&&dy?chrome:navy,ink);
        if((dx===0)!==(dy===0)){
          const color=x===145?aqua:pink;
          e(u,v,4,3,color);e(u,v,2,2,navy);
        }else r(u-5,v-3,4,1,glintColor);
      }
    }
    if(!lit)r(0,0,a.w,a.h,'#08081ede');
  }
  // Bend two equal-length bones towards the cabinet, turning each knee a
  // little outward. Solve in floor space before projecting back onto the
  // pad. Depth on a pad is 10 pixels per tile versus 15 across the stage.
  function knee(hip,foot,side,twist){
    const x=hip.x+side*3,y=hip.y-hip.z;
    const dx=foot.x-x,dy=(foot.y-hip.y)*1.5,dz=hip.z-foot.z-2;
    const span=dx*dx+dy*dy+dz*dz;
    const turn=side*.44+twist*.45,dot=(turn*dx-dy)/span;
    const u=turn-dx*dot,v=-1-dy*dot,w=-dz*dot;
    const bend=Math.sqrt(Math.max(0,11.5*11.5-span/4)/(u*u+v*v+w*w));
    return [x+dx/2+u*bend,y+(dy/1.5+dz)/2+(v/1.5+w)*bend];
  }
  function dancer(a,s,player,second){
    const {r,box,line,d,e,f}=a,look=teen(s,player),person=FarmSprites.create(look);
    const {mix}=AvatarMaker,skin=look.skin,shade=mix(skin,'#881939',.38);
    const shirt=mix(look.shirtColor,chrome,.15),fold=mix(shirt,ink,.52),light=mix(shirt,glintColor,.28);
    const glimmer=[mix(shirt,aqua,.55),mix(shirt,pink,.5)];
    const pants=mix(look.pantsColor,chrome,.3),seam=mix(pants,ink,.43),rim=mix(pants,ice,.4);
    const short=look.stature==='short',shorts=look.pants===2,apronOn=apron(s)&&player==='jason';
    const top=person.headOffset+2,long=look.hair===8||look.hair===9;
    const head=person.frame('up');
    // Center the same pixel brush on both ends of each bone, even when
    // a shoe crosses in front of the other leg.
    function stroke([x,y],[u,v],color,width,dx=0){
      const offset=Math.floor(width/2);
      line(x-offset+dx,y-offset,u-offset+dx,v-offset,color,width);
    }
    function contact(foot){
      const {tile,pulse}=foot;
      if(foot.contact&&!s.failed&&!s.passed){
        const color=tile.index<4?aqua:pink;
        box(tile.x-6,tile.y-4,13,9,color,pulse>.32?white:navy);
        if(pulse>0){
          const size=Math.round(2+pulse*3);
          r(tile.x-size,tile.y-2,size*2+1,5,white);
        }
      }
      e(foot.x,foot.y+1,foot.contact?5:4,2,foot.contact?'#0a112990':'#0a112949');
    }
    function leg({hip,twist},foot,side){
      const joint=[hip.x+3*side,hip.y-hip.z],bend=knee(hip,foot,side,twist);
      const x=Math.round(foot.x),y=Math.round(foot.y-foot.z),ankle=[x,y-2];
      stroke(joint,bend,ink,7);stroke(bend,ankle,ink,6);
      stroke(bend,ankle,shorts?shade:seam,4);
      stroke(bend,ankle,shorts?skin:pants,2,-1);
      if(!shorts)stroke(bend,ankle,rim,1,-2);
      stroke(joint,bend,seam,5);stroke(joint,bend,pants,3,-1);
      stroke(joint,bend,rim,1,-2);
      r(bend[0]-2,bend[1],4,1,seam);
      if(shorts)r(x-2,y-6,4,4,white);
      // The sole stays fixed over the pad. Roll onto the toe in flight.
      const turn=[-2,side,side,2][foot.tile.index%4];
      const toe=Math.round(turn/(1+foot.z)),lift=Math.round(foot.z*.3);
      box(x-2+toe,y-4+lift,5,5,look.shoeColor,ink,chrome);
      r(x-3,y-2,7,4,ink);r(x-2,y-2,5,2,look.shoeColor);
      r(x-2,y-2,2,1,foot.x<170?aqua:pink);r(x-2,y,5,1,white);
    }
    function body({hip,lean,twist,swing}){
      const x=Math.round(hip.x),y=Math.round(hip.y-hip.z);
      const cx=Math.round(hip.x+lean*3),cy=y-(short?11:13)+(s.failed?2:0);
      const roll=Math.round(twist*2),headX=cx+Math.round(lean+twist);
      // Swing the arms in opposition. One elbow travels back while the
      // other hand comes up in front, with wider reach on a lateral push.
      function arm(side){
        const back=swing*side,reach=Math.abs(lean),edge=glimmer[side===1?1:0];
        const shoulder=[cx+side*6,cy+2+side*roll];
        const elbow=[cx+side*(10+reach*2)-lean*2,cy+8+back*1.5+side*roll];
        const hand=[elbow[0]+side*(4-3*back),elbow[1]+2+5*back-reach*2];
        if(s.failed){elbow[0]=cx+side*8;hand[0]=elbow[0];hand[1]=elbow[1]+6;}
        if(s.passed){elbow[0]=cx+side*12;elbow[1]=cy-1;hand[0]=cx+side*14;hand[1]=cy-8;}
        const sleeve=[(shoulder[0]+elbow[0])/2,(shoulder[1]+elbow[1])/2];
        stroke(shoulder,elbow,ink,5);stroke(elbow,hand,ink,5);
        stroke(shoulder,elbow,shade,3);stroke(elbow,hand,shade,3);
        stroke(shoulder,elbow,skin,2);stroke(elbow,hand,skin,2);
        stroke(shoulder,sleeve,ink,7);stroke(shoulder,sleeve,shirt,5);
        stroke(shoulder,sleeve,edge,1,side*2);
        e(...hand,2,2,ink);r(hand[0]-1,hand[1]-1,3,3,skin);r(hand[0],hand[1]+1,2,1,shade);
      }
      const near=swing>0?1:-1;
      arm(-near);
      r(x-5,y,11,4,seam);r(x-4,y+1,8,2,pants);
      f([[cx-8,cy-1-roll],[cx+8,cy-1+roll],[x+6,y+2],[x-6,y+2]],ink);
      f([[cx-7,cy-roll],[cx+7,cy+roll],[x+5,y+1],[x-5,y+1]],fold);
      f([[cx-7,cy-roll],[cx+6,cy+roll],[x+3,y-3],[x-4,y]],shirt);
      line(cx-6,cy-roll,cx+5,cy+roll,light);
      line(cx-6,cy+2-roll,x-5,y-2,glimmer[0]);
      line(cx+6,cy+2+roll,x+4,y-5,glimmer[1]);
      line(x-3,y-2,x+1+roll,y-3,fold);
      if(apronOn)uniform(a,x,y-10,true);
      arm(near);
      // Keep the same hair and skin as the person who steps off the pad.
      r(headX-3,cy-2,6,3,shade);
      const headY=cy-12+(s.failed?2:0);
      d.drawImage(head,4,top-1,16,12,headX-8,headY,16,12);
      if(long)d.drawImage(head,6,top+11,12,6,headX-6,headY+12,12,6);
    }
    return (clock,departure)=>{
      if(departure){
        const n=clock-departure.start;
        if(n>=3.4)return;
        // Step off opposite edges of the stage and meet at the glass doors.
        const dx=25-Math.round(14*Math.min(1,Math.max(0,n-1)/1.8));
        const x=170+(second?dx:-dx),y=117+Math.round(43*n);
        e(x,y,7,2,'#0a112955');
        d.drawImage(person.frame('down',1+Math.floor(n*8)%4),x-12,y-31);
        if(second)FarmStudents.detail({rect:r,ellipse:e},{person:{student:s.friend},
          face:'down',walking:true,laughUntil:departure.laugh?1.5:0},x,y,n);
        return;
      }
      const pose=FarmTiltMotion.pose(s,clock,second?1:0);
      const {left,right,hip}=pose;
      e(hip.x,hip.y+2,11,3,'#0a112955');
      contact(left);contact(right);
      if(left.y>right.y){leg(pose,right,1);leg(pose,left,-1);}
      else{leg(pose,left,-1);leg(pose,right,1);}
      body(pose);
    };
  }
  function room(s){
    const w=520,h=236,bg=kit(w,h),a=kit(w,h);
    floor(bg,s);machine(bg,s);
    const {d,r,e,line}=a,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const player=s.player||(s.playing||s.after?'jason':null);
    const lead=player&&dancer(a,s,player,false);
    const friend=lead&&s.partner&&!s.doubles&&dancer(a,s,s.partner,true);
    const beatsPerSecond=lead?FarmTiltMotion.bpm(s)/60:2.5;
    let departure;
    const blocks=[
      {key:'stage',x:113,y:49,w:115,h:91},{key:'desk',x:12,y:72,w:78,h:40},
      {key:'tekken',x:232,y:64,w:38,h:50},{key:'hoops',x:272,y:64,w:42,h:50},
      {key:'metal-slug',x:328,y:64,w:47,h:50},{key:'change',x:387,y:64,w:38,h:50},
      {key:'pinball',x:431,y:64,w:77,h:50}
    ];
    return {name:'Tilt',w,h,bounds:{x:9,y:73,w:w-18,h:155},blocks,targets:[],spots:{},seats:[],spawn:{x:170,y:196},
      depart(reply){
        departure={laugh:reply==='laugh',start:reduced?-4:null};
        machine(bg,{...s,title:'NEXT UP'});
      },
      paint(ctx,p,n){
        if(reduced)n=0;
        d.drawImage(bg.d.canvas,0,0);
        if(s.open||s.after){
          const beat=s.failed||s.passed?0:n*beatsPerSecond;
          for(let i=0;i<24;i++){
            const wave=Math.round(4*Math.sin(beat*Math.PI/2+i*.56)*Math.cos(beat*.6-i*.21));
            r(146+2*i,50+wave,2,2,aqua);r(146+2*i,56-wave,2,2,pink);
          }
          for(let j=0;j<8;j++){
            r(118+j*13,135,10,2,(Math.floor(beat*2)+j)%4===0?white:j<4?aqua:pink);
          }
          if(departure)departure.start??=n;
          if(lead)lead(s.failed||s.passed?0:n,departure);
          if(friend)friend(n,departure);
        }
        if(s.studying){
          const u=59+Math.floor(n*8)%11;
          r(57,77,14,9,white);r(58,79,11,1,chrome);r(58,82,u-58,1,navy);
          line(u,82,u-4,74,lemon,2);e(u-3,76,3,2,'#edb67f');
        }
        if(s.open){
          for(const x of [449,488])e(x+10*Math.sin(n*4+x),71+10*Math.cos(n*5+x),2,2,white);
          r(238+Math.floor(n*9)%23,62,5,1,white);
          r(338+Math.floor(n*7)%23,60,4,2,white);
          if(Math.floor(n*2)%2){r(396,73,20,1,'#8cde77');e(288,104,2,2,white);}
        }
        ctx.drawImage(d.canvas,0,0);
      }};
  }
  function storefront(a,s){
    const {box,r,f,e,line,text}=a;
    const metal='#647694';
    // A broad uninterrupted center pane faces the two pads. The double
    // doors are to the right so their handles never cut through a dancer.
    for(const x of [0,96,239,286,333]){
      box(x,32,7,176,metal,ink,white);r(x+2,33,2,172,glintColor);
    }
    for(const x of [242,289]){
      box(x,39,44,10,chrome,metal,white);
      box(x,188,44,12,chrome,ink,white);
    }
    for(const x of [275,295])box(x,111,5,31,chrome,ink,white);
    if(!s.open){
      box(274,124,29,8,chrome,ink,white);box(282,126,12,13,lemon,ink,orange);
      r(286,130,3,5,ink);box(258,84,60,17,plum,chrome);text(288,88,'CLOSED',white,2);
    }
    for(const x of [15,52,113,228,251,312]){
      const y=x%2?48:99;
      f([[x,y],[x+10,y],[x-13,y+66],[x-20,y+66]],'#dafcff20');
      line(x+13,y,x-11,y+67,'#efffff36',2);
    }
    box(0,199,340,9,metal,ink,glintColor);
    box(0,0,340,37,s.open?navy:'#181a34',ink,s.open?aqua:chrome);
    for(let j=0;j<3;j++)for(const side of [-1,1]){
      const x=170+side*(56+j*31);
      line(x,9,x+13*side,19,s.open?[aqua,pink,lemon][j]:plum,4);
      line(x+13*side,19,x,28,s.open?[aqua,pink,lemon][j]:plum,4);
    }
    text(172,8,'TILT',s.open?red:ink,5);text(170,6,'TILT',s.open?white:chrome,5);
    if(s.open)for(let x=6;x<340;x+=12)e(x,34,1,1,lemon);
  }
  function front(s){
    const inside=room(s),view=kit(340,208),glass=kit(340,208);
    storefront(glass,s);
    return (ctx,n,x=0,y=0,w=340,h=208)=>{
      const {d}=view;
      d.save();d.translate(0,29);inside.paint(d,null,n);d.restore();
      d.drawImage(glass.d.canvas,0,0);
      ctx.save();ctx.imageSmoothingEnabled=false;
      ctx.drawImage(d.canvas,x,y,w,h);ctx.restore();
    };
  }
  return {room,front,uniform};
})();
