/* Zoo portraits and map sprites share the same little integer-grid drawings.
   The feet stay on the path through every pose, including the bunny's jump. */
'use strict';
window.FarmZooAnimals=(()=>{
  // Shadow, coat, sunlit fur. Siblings have slightly different coats.
  const coats={
    bunny:   [['#c79e93','#ffe7ce','#fffced'],['#aa807b','#e5b696','#ffe3be']],
    puppy:   [['#b34c27','#ec8b31','#ffc558'],['#b57846','#f4bf6a','#ffe4a0']],
    kitty:   [['#655279','#9994b2','#ccc2d1'],['#a6553a','#eb9752','#ffd693']],
    elephant:[['#565184','#8889c1','#b9b9ea'],['#46628c','#729bc2','#acd5e4']],
    piglet:  [['#c65c74','#ff96a0','#ffc7bc'],['#be685f','#f99a86','#ffd0a9']],
    fox:     [['#9e382c','#e95923','#ff9738'],['#923c31','#cf502b','#f98a49']],
    giraffe: [['#ab5530','#ef9b32','#ffce61'],['#83432c','#dc893d','#ffbe65']],
    panda:   [['#8f332f','#cb4c29','#fb853b'],['#76333a','#b24230','#e67442']],
    rhino:   [['#4f526e','#808da0','#b3c4c9'],['#435b70','#698999','#a5c8cc']]
  };
  const guests=new Set(['peppa','george','bluey','bingo','judy','nick']);
  const ink='#422833',dark='#271d32',cream='#fff6d9',white='#fffef1',rose='#f48485';
  const size=56,frames=new Map();
  function sprite(kind,alt,happy,phase){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    const d=canvas.getContext('2d'),{rect:r,poly:fill}=FarmArt.brush(d);
    const [shade,coat,light]=coats[kind]?.[alt]||[];
    const wave=Math.sin(phase*Math.PI/6),sway=Math.round(wave*2);
    const blink=phase===12,smile=happy&&phase<8;
    const bob=happy?Math.round(2*Math.abs(wave)):Number(wave>.4);
    const jump=happy&&kind==='bunny'?Math.round(Math.abs(wave)*6):0;
    d.translate(size/2,size-3);
    function oval(x,y,w,h,color){
      for(let j=-h;j<=h;j++){
        const dx=Math.floor((w+.45)*Math.sqrt(1-(j/(h+.4))**2));
        r(x-dx,y+j,dx*2+1,1,color);
      }
    }
    function puff(x,y,w,h,c=coat,l=light,s=shade){
      oval(x,y,w,h,ink);
      oval(x,y,w-1,h-1,s);
      oval(x,y-1,w-1,h-2,c);
      if(l&&h>=4)oval(x-1,y-h+2,Math.max(1,Math.min(w-4,Math.floor(w/2))),1,l);
    }
    // A rounded stroke for tails, the trunk and the hanging ears.
    function stroke(path,radius,c){
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1],[u,v]=path[i],n=Math.max(1,Math.abs(x-u),Math.abs(y-v));
        for(let j=0;j<=n;j++)oval(Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n),radius,radius,c);
      }
    }
    function mirror(paint){
      for(const side of [-1,1]){
        d.save();d.scale(side,1);if(side<0)d.translate(-1,0);paint(side);d.restore();
      }
    }
    function eyes(space,y=0){
      for(const x of [-space,space]){
        if(smile){
          r(x-2,y,1,2,dark);r(x-1,y-1,3,2,dark);r(x+2,y,1,2,dark);
        }else if(blink)r(x-1,y,3,1,dark);
        else{
          r(x-1,y-2,3,5,dark);r(x-2,y-1,5,3,dark);
          r(x-1,y-1,1,2,white);r(x,y-1,1,1,white);r(x+1,y+1,1,1,'#a46a58');
        }
      }
    }
    function muzzle(y,nose=dark,tongue=false){
      oval(-2,y+1,3,2,cream);oval(2,y+1,3,2,cream);
      r(-1,y-1,3,2,nose);r(0,y+1,1,1,ink);
      r(-2,y+2,2,1,ink);r(1,y+2,2,1,ink);
      if(tongue){
        r(-2,y+2,5,2,ink);r(-1,y+4,3,1,ink);
        r(-1,y+3,3,2,'#f76379');r(0,y+3,1,1,'#ffacaa');
      }
    }
    function cheeks(x,y){
      for(const side of [-1,1])oval(side*x,y,2,1,rose);
    }
    function paws(x,y,hoof=false){
      for(const side of [-1,1]){
        const lift=side<0&&happy?bob:0;
        puff(side*x,y-lift,4,3,hoof?shade:cream,null,hoof?ink:'#d4aa93');
        if(!hoof)r(side*x-1,y+1-lift,1,1,'#c58b77');
      }
    }
    function small(){
      const bunny=kind==='bunny',pup=kind==='puppy',cat=kind==='kitty',
        fox=kind==='fox',panda=kind==='panda',pig=kind==='piglet';
      if(cat||pig){
        const path=cat?[[6,-5],[13,-6],[16,-10],[16+sway,-16],[14+sway,-18]]:
          [[7,-7],[13,-8],[15,-12],[14,-14],[11,-14],[10,-12],[12,-11],[16,-12],[18,-14+sway]];
        stroke(path,cat?3:1,ink);stroke(path,cat?2:0,cat?shade:rose);
        if(cat)for(const [x,y] of [[13,-6],[16,-11],[15+sway,-17]])oval(x,y,2,1,light);
      }else if(pup||fox||panda){
        const y=-15-sway-(happy?bob:0),x=16+(happy?sway:0);
        const tail=[[5,-6],[12,-8],[x,-11],[x+1,y]];
        stroke(tail,5,ink);stroke(tail,4,panda?shade:coat);
        if(panda){
          stroke([[11,-8],[14,-9]],3,light);oval(x,-12,4,1,light);
          oval(x+1,y,3,2,light);
        }else{
          oval(x+1,y,4,4,cream);
          if(pup){
            puff(x-1,y-3,4,4,light,cream,coat);oval(x+1,y-1,3,2,light);
            oval(x+2,y+1,2,2,cream);oval(x,y+2,2,1,coat);
          }else{
            fill([[x-3,y],[x+2,y-8],[x+6,y-1]],ink);
            fill([[x-3,y],[x+2,y-6],[x+5,y]],cream);
          }
        }
      }else puff(10,-7,5,5,white,cream,'#e1b6ac');
      puff(0,-8,10,8,panda?'#653534':coat,null,panda?dark:shade);
      oval(0,-7,6,5,panda?'#a64a30':pig?light:cream);
      paws(5,-3,panda);
      d.save();d.translate(0,-19-bob);
      if(bunny){
        mirror(side=>{
          const tip=15+side*sway,ear=[[4,-7],[10,-9],[13,-6],[tip,0],[tip,4-bob]];
          stroke(ear,4,ink);stroke(ear,3,coat);stroke(ear.slice(2),2,'#ee908d');
          oval(10,-10,2,1,light);
        });
      }else mirror(side=>{
        const twitch=side>0&&wave>.6?2:0;
        if(pig){
          fill([[4,-7],[9,-13+twitch],[14,-11+twitch],[12,0],[5,-3]],ink);
          fill([[5,-7],[9,-12+twitch],[13,-10+twitch],[11,-2]],coat);
          fill([[7,-7],[12,-10+twitch],[10,-3]],shade);
        }else{
          const top=fox?-17:panda?-13:pup?-14:-15;
          fill([[2,-7],[11,top+twitch],[13,top+2+twitch],[12,0]],ink);
          fill([[4,-6],[11,top+2+twitch],[11,-2]],panda?cream:fox?shade:coat);
          fill([[6,-6],[10,top+5+twitch],[11,-2]],panda?ink:fox?dark:'#ed8480');
        }
      });
      if(pup||fox||panda){
        mirror(()=>{
          fill([[5,-6],[13,-3],[12,-1],[15,2],[12,4],[13,6],[7,8],[4,11],[0,10]],ink);
          fill([[6,-5],[12,-3],[11,0],[13,2],[10,4],[11,5],[6,8],[4,10],[0,9]],pup?light:cream);
          if(pup){
            fill([[6,-7],[14,-5],[13,0],[16,3],[12,4],[14,7],[8,7],[7,10],[0,9]],ink);
            fill([[6,-5],[13,-4],[12,0],[14,2],[10,3],[12,6],[7,6],[6,9],[0,8]],light);
          }
        });
      }
      puff(0,0,bunny||pig?11:12,10);
      if(pup||fox||panda){
        mirror(()=>{
          fill([[0,4],[5,4],[10,1],[12,1],[10,4],[12,4],[7,7],[3,8],[0,8]],cream);
          oval(5,-4,2,1,panda?white:light);
          if(panda){
            oval(6,0,4,3,'#89332b');
            fill([[7,1],[10,0],[7,6],[5,4]],'#9a3b2b');
          }
        });
        oval(0,6,4,2,cream);
        if(pup){
          fill([[-5,-7],[-4,-12],[0,-10],[3,-13],[4,-7]],ink);
          fill([[-5,-6],[-3,-10],[0,-9],[2,-11],[3,-6]],light);
          oval(0,-2,1,4,light);oval(0,5,6,3,cream);
        }
      }else if(cat){
        for(const x of [-4,0,4])r(x-1,-8,2,x?4:6,shade);
        mirror(()=>{r(8,-3,3,2,shade);r(9,1,2,1,shade);r(8,3,7,1,ink);r(10,5,4,1,ink);});
      }else if(bunny){
        oval(0,4,8,4,light);r(-3,-8,3,1,white);
      }
      eyes(pig?6:5);
      if(!panda&&!cat)cheeks(pig?8:7,3);
      if(pig){
        puff(0,4,5,4,'#fb7389','#ffaaa7',shade);
        for(const x of [-2,2])r(x-1,3,2,3,'#91324d');
      }else muzzle(3-(bunny&&wave>.7?1:0),bunny||cat?'#bf4b5c':dark,pup||happy&&phase>6);
      d.restore();
      if((panda||cat||pup)&&happy&&phase<9){
        puff(-10,-10-bob,4,4,panda?ink:cream,null,panda?dark:shade);
        oval(-10,-10-bob,2,1,rose);
        for(const x of [-12,-10,-8])r(x,-12-bob,1,1,rose);
      }
    }
    function elephant(){
      puff(0,-10,13,10);
      for(const side of [-1,1]){
        const x=side*8,y=-5+(side<0&&happy?-bob:0);
        puff(x,y,5,5);
        for(let j=-3;j<=3;j+=3)r(x+j-1,y+2,2,2,'#f4ced0');
      }
      d.translate(0,-22-bob);
      mirror(()=>{
        const x=14+Math.round(wave),y=1-sway;
        puff(x,y,8,12);oval(x,y,6,9,'#ab698c');oval(x,y+1,5,7,'#ed9fa7');
        oval(x+2,y-4,2,1,'#ffc4ba');
      });
      puff(0,0,13,12);
      fill([[-4,-10],[-4,-15],[0,-13],[4,-16],[3,-10]],ink);
      fill([[-3,-9],[-3,-13],[0,-12],[2,-14],[2,-9]],light);
      eyes(7,1);cheeks(9,4);
      mirror(()=>{fill([[3,7],[8,8],[7,15],[4,12]],ink);fill([[4,8],[7,8],[6,13]],cream);});
      const x=happy?10:6+sway,y=happy?3-sway:11-sway;
      const path=[[0,6],[0,11],[2,14],[6,14],[x,y]];
      stroke(path,3,ink);stroke(path,2,coat);r(-2,4,5,4,coat);
      r(-2,8,3,1,shade);r(-1,11,3,1,shade);r(1,13,3,1,light);
      oval(x,y,2,1,light);r(x,y,1,1,shade);
      if(happy)for(let j=0;j<3;j++){
        const a=(phase+j*4)%12,u=x+a,v=y-4-Math.round(13*Math.sin(a*Math.PI/14));
        oval(u,v,1,2,'#399ace');r(u,v-1,1,2,'#d4ffff');
      }
    }
    function giraffe(){
      stroke([[-4,-9],[-12,-8],[-14,-12+sway]],1,shade);oval(-14,-12+sway,2,2,ink);
      puff(0,-9,10,8);paws(5,-3,true);
      d.translate(0,-29-bob);
      for(let y=5;y<19;y+=3)oval(5,y,2,2,'#8a3930');
      r(-5,4,11,15,ink);r(-4,4,9,16,coat);r(-4,7,2,13,light);
      for(const [x,y] of [[-2,11],[3,14],[-3,17],[2,20],[-7,22],[7,19]])oval(x,y,2,2,shade);
      mirror(()=>{
        r(4,-14,3,10,ink);r(5,-14,1,10,coat);
        oval(5,-14,3,3,ink);oval(5,-14,2,2,shade);r(4,-15,2,1,light);
        fill([[6,-6],[16,-11+sway],[14,-3],[7,0]],ink);
        fill([[7,-5],[15,-9+sway],[13,-4],[7,-1]],light);
        fill([[8,-4],[14,-7+sway],[12,-4],[7,-2]],'#d96e50');
      });
      puff(0,-1,10,9);
      for(const [x,y] of [[-6,-5],[6,-6],[0,-4]])oval(x,y,2,2,shade);
      eyes(5,0);cheeks(7,3);
      puff(0,6,8,5,'#ffd491',cream,'#da8244');
      for(const x of [-4,4])r(x-1,4,2,2,shade);
      r(-3,7,1,1,ink);r(3,7,1,1,ink);r(-2,8,5,1,ink);
      if(happy){oval(1,9,2,2,'#9a4770');r(1,8,1,2,'#e797a4');}
    }
    function rhino(){
      puff(-3,-11,15,11);
      for(const side of [-1,1]){
        const x=side*10,y=-5-(happy&&side<0?bob:0);
        puff(x,y,6,5);
        for(let j=-3;j<=3;j+=3)r(x+j-1,y+2,2,2,'#c5d6d6');
      }
      d.translate(1,-21-bob);
      mirror(()=>{
        const y=-13+sway;
        fill([[4,-5],[10,y],[14,y+1],[13,-4],[8,0]],ink);
        fill([[5,-4],[10,y+1],[13,y+2],[12,-5],[9,-1]],coat);
        fill([[8,-4],[12,y+3],[11,-4]],'#b96c85');
      });
      puff(0,0,14,11);eyes(8,0);cheeks(10,3);
      puff(1,7,11,7,light,'#d8e1db',shade);
      for(const x of [-5,7])oval(x,7,1,2,shade);
      r(-2,11,6,1,ink);r(4,10,1,1,ink);
      fill([[-4,4],[-1,-1],[1,-11],[5,0],[6,4],[1,6]],ink);
      fill([[-3,4],[1,-7],[5,3],[1,5]],'#e8c18d');
      fill([[-3,4],[1,-7],[2,3]],cream);
      if(happy)for(const side of [-1,1]){
        const x=1+side*(9+phase),y=5-Math.floor(phase/2);
        oval(x,y,2,1,'#e6f7f7');r(x+side*2,y-2,1,1,white);
      }
    }
    // Pixel portraits from the family’s three zoo guest references.
    function pig(){
      const little=kind==='george',h=little?14:17,edge='#c64479',pink='#ffb6ce';
      if(!little){d.scale(-1,1);d.translate(-1,0);}
      const dress=little?'#357dce':'#f33432',hem=little?'#144880':'#b31832';
      for(const x of [-4,4]){
        const lift=happy&&x<0?bob:0;
        r(x-1,-9-lift,3,8,pink);r(x-2,-8-lift,1,7,edge);
        oval(x-1,-2-lift,4,1,dark);
      }
      d.translate(0,-h-bob);
      const curl=[[7,9],[11,7],[14,7],[14,10],[12,10],[12,8],[17,6+sway]];
      stroke(curl,1,edge);stroke(curl,0,pink);
      for(const side of [-1,1]){
        const x=side*(happy&&side>0?18:15),y=happy&&side>0?-5+sway:2;
        const arm=[[side*5,1],[side*12,2],[x,y]];
        stroke(arm,1,edge);stroke(arm,0,pink);
        r(x-1,y-2,2,5,pink);r(x-2,y,5,2,pink);
      }
      fill([[-5,-3],[5,-3],[10,h-6],[-10,h-6]],hem);
      fill([[-4,-2],[4,-2],[9,h-7],[-9,h-7]],dress);
      d.save();d.translate(little?1:0,-8);
      for(const x of [1,7]){
        oval(x,-10,3,5,edge);oval(x,-10,2,4,pink);
      }
      oval(1,0,11,10,edge);oval(1,0,10,9,pink);
      fill([[-17,-11],[-3,-10],[4,1],[-16,-1]],edge);
      fill([[-16,-10],[-5,-9],[2,-8],[5,2],[-12,-1],[-16,-2]],pink);
      oval(-15,-6,4,5,edge);oval(-15,-6,3,4,pink);
      r(-17,-7,1,2,edge);r(-14,-7,1,2,edge);
      oval(7,1,3,3,'#f36d9b');
      for(const x of [-7,0]){
        if(blink)r(x-2,-6,5,1,edge);
        else{
          oval(x,-6,3,3,'#e47098');oval(x,-6,2,2,white);r(x-1,-7,2,2,dark);
        }
      }
      stroke([[-6,1],[-4,4],[-2,5],[1,5],[4,2]],0,'#c32451');
      stroke([[-6,2],[-4,5],[-2,6],[1,6],[4,3]],0,'#c32451');
      if(happy){oval(-1,4,4,2,'#b62558');oval(0,5,2,1,rose);}
      d.restore();
      if(little){
        d.translate(-2,2);
        const green='#53b948',outline='#206d47';
        stroke([[0,5],[7,6],[10,2]],1,outline);
        oval(-2,4,5,3,outline);oval(-2,4,4,2,green);
        oval(-7,0,5,4,outline);oval(-7,0,4,3,green);
        r(-11,1,5,1,white);r(-8,-2,2,2,dark);r(-6,6,2,3,outline);r(0,6,2,3,outline);
        r(-4,-4,2,2,outline);r(-1,-2,2,2,outline);r(2,-1,2,2,outline);
        oval(4,3,2,2,pink);
      }
    }
    function heeler(){
      const little=kind==='bingo',h=little?23:27;
      d.scale(-1,1);d.translate(-1,0);
      const patch=little?'#bd512c':'#26385e',fur=little?'#ff9e4d':'#70bced';
      const paw=little?'#ffefd0':'#b7e5ff',snout=little?'#fff1bf':'#ffd380';
      const nose=little?'#642613':'#151d3c',inner=little?'#f7ae68':'#efad88';
      const tail=[[5,-9],[12,-8],[16,-11+sway]];
      stroke(tail,3,ink);stroke(tail,2,patch);oval(16,-11+sway,2,2,paw);
      for(const x of [-5,5]){
        const y=happy&&x===5?bob:0;
        r(x-2,-9-y,5,8,ink);r(x-1,-10-y,3,8,fur);
        oval(x-1,-2-y,4,2,ink);oval(x-1,-2-y,3,1,paw);
      }
      d.translate(0,-h-bob);
      for(const side of [-1,1]){
        const x=side*(side<0?18:14),y=side<0?(happy?-6+sway:-2):12;
        const arm=[[8*side,7],[14*side,8],[x,y]];
        stroke(arm,2,ink);stroke(arm,1,fur);oval(x,y,3,3,ink);oval(x,y,2,2,paw);
      }
      mirror(side=>{
        const u=side===1?Math.round(wave):0;
        fill([[0,-6],[10,-16+u],[12,-13+u],[10,1]],ink);
        fill([[1,-5],[10,-15+u],[11,-12+u],[9,0]],patch);
        fill([[4,-5],[9,-12+u],[9,-4]],inner);
      });
      const hip=h-6;
      fill([[-11,-5],[-8,-8],[8,-8],[11,-5],[11,hip-2],[8,hip],[-8,hip],[-11,hip-2]],ink);
      fill([[-10,-5],[-8,-7],[8,-7],[10,-5],[10,hip-2],[8,hip-1],[-8,hip-1],[-10,hip-2]],fur);
      oval(0,hip-7,6,5,little?paw:'#c0e4ff');
      oval(7,hip-7,2,2,patch);oval(8,hip-11,1,1,patch);
      for(const x of [-5,5]){
        oval(x,0,5,7,x===5?patch:fur);
        oval(x,-7,3,1,paw);
        if(blink)r(x-2,0,5,1,nose);
        else{oval(x,-1,4,5,white);oval(x-1,-1,2,3,nose);r(x-2,-3,1,1,white);}
      }
      oval(-4,5,9,4,nose);oval(-4,5,8,3,snout);
      oval(-11,3,3,3,nose);r(-12,1,3,1,'#ffffff8f');
      if(happy){oval(-2,7,4,3,nose);oval(-2,8,2,1,rose);}
      else stroke([[-5,6],[-2,7],[1,6],[3,4]],0,nose);
    }
    function detectives(){
      const rabbit=kind==='judy',fur=rabbit?'#a7a4ad':'#e56327',lit=rabbit?'#d3ced0':'#ffa345';
      const shirt=rabbit?'#5f96c6':'#c5da65',pants=rabbit?'#253358':'#685045',boots=rabbit?'#1c2037':'#4b2c25';
      const navy='#1e3058',cuff=rabbit?'#75aece':'#a8ba52';
      if(!rabbit){
        const tail=[[2,-6],[10,-7],[14,-11],[16,-16+sway]];
        stroke(tail,5,ink);stroke(tail,4,fur);
        oval(16,-16+sway,4,3,cream);fill([[13,-17+sway],[19,-22+sway],[20,-15+sway]],cream);
      }
      for(const side of [-1,1]){
        const leg=[[side*3,-13],[side*4,-3]];
        stroke(leg,3,boots);stroke(leg,2,pants);
        oval(side*5,-2,4,2,boots);r(side*5-2,-3,4,1,rabbit?'#516080':'#976047');
      }
      d.translate(0,-26-bob);
      fill([[-5,5],[6,5],[8,17],[-8,17]],ink);
      fill([[-4,6],[5,6],[7,16],[-7,16]],shirt);
      if(rabbit){
        r(-6,6,13,9,navy);r(-7,15,15,2,boots);r(-1,15,3,2,'#99adc7');
        stroke([[-6,9],[-8,12],[4,14]],2,cuff);
        stroke([[6,8],[8,11],[-4,13]],2,shirt);
        oval(-5,13,2,2,fur);oval(5,14,2,1,lit);
        r(2,9,4,3,'#ffd958');r(3,12,2,1,'#ec9b32');r(3,9,1,1,white);
      }else{
        r(-5,11,2,1,cuff);r(4,13,2,1,cuff);
        fill([[-2,6],[2,6],[1,10],[2,14],[0,16],[-2,14],[-1,10]],navy);
        r(-1,10,3,1,'#7d99cd');r(-1,13,3,1,'#7d99cd');
        stroke([[5,9],[9,13],[7,16]],2,fur);oval(7,16,2,2,boots);
        oval(8,10,2,2,cuff);
      }
      if(!rabbit||happy){
        const x=-16+(happy?sway:0),y=(happy?-7:-1)+sway;
        const arm=[[-5,8],[-12,11],[x,y]];
        stroke(arm,2,ink);stroke(arm,1,fur);oval(-8,9,3,2,cuff);
        oval(x,y,3,3,boots);oval(x,y,2,2,rabbit?lit:'#854833');
        for(const i of [-2,0,2])r(x+i,y-4,1,2,boots);
      }
      mirror(side=>{
        if(rabbit){
          const ear=[[4,-4],[5,-10],[6+Math.round(wave)*side,-19]];
          stroke(ear,4,boots);stroke(ear,3,fur);stroke(ear,2,'#c57890');
          oval(ear[2][0],-19,2,2,'#efacac');
        }else{
          fill([[2,-4],[10,-15],[13,-15],[11,0]],boots);
          fill([[3,-4],[10,-12],[11,-2]],fur);
          fill([[6,-5],[10,-10],[10,-3]],'#854437');
        }
      });
      oval(0,-1,10,8,ink);oval(0,-1,9,7,fur);
      if(rabbit){
        oval(0,-1,7,6,lit);oval(0,4,6,3,'#eee2d6');
      }else{
        mirror(()=>{
          fill([[0,4],[12,-1],[10,2],[13,3],[4,7],[0,8]],ink);
          fill([[0,4],[10,1],[8,3],[11,3],[3,6],[0,7]],cream);
        });
        fill([[-3,-7],[-4,-11],[0,-9],[2,-11],[5,-7]],fur);
      }
      for(const x of [-4,4]){
        if(blink||smile&&rabbit)stroke([[x-2,0],[x,-2],[x+2,0]],0,ink);
        else{
          oval(x,-1,3,3,ink);oval(x,0,3,2,white);
          oval(x,-1,2,2,rabbit?'#8b519f':'#7da44c');
          r(x-1,-2,2,3,dark);r(x-1,-2,1,1,white);
          if(!rabbit){r(x-3,-4,7,3,fur);r(x-3,-2,7,1,ink);}
          else r(x+(x<0?-4:3),-3,2,1,ink);
        }
        r(x-2,-5,4,1,rabbit?ink:boots);
      }
      muzzle(3,rabbit?'#be6677':dark);
      if(rabbit){r(-2,5,5,1,ink);r(-3,4,1,1,ink);r(3,4,1,1,ink);r(-1,6,2,1,white);}
      else{r(-2,2,5,2,boots);r(-1,2,2,1,'#9e6345');r(3,4,1,1,ink);}
    }
    oval(0,-2,12-Math.floor(jump/2),2,'#37263c52');
    d.save();d.translate(0,-jump);
    if(kind==='elephant')elephant();
    else if(kind==='giraffe')giraffe();
    else if(kind==='rhino')rhino();
    else if(kind==='peppa'||kind==='george')pig();
    else if(kind==='bluey'||kind==='bingo')heeler();
    else if(kind==='judy'||kind==='nick')detectives();
    else small();
    d.restore();
    if(happy){
      const x=kind==='elephant'?-20:18;
      const y=(kind==='giraffe'||guests.has(kind)?-45:kind==='bunny'||kind==='elephant'?-40:-36)-Math.floor(phase/2);
      for(const [i,row] of ['0110110','1111111','1111111','0111110','0011100','0001000'].entries()){
        for(let j=0;j<row.length;j++)if(row[j]==='1')r(x+j-3,y+i,1,1,i>3?'#c02452':'#ff4672');
      }
      r(x-2,y+1,1,1,white);
    }
    return canvas;
  }
  function draw(ctx,kind,x,y,t=0,happy=false,variant=0){
    if(!Object.hasOwn(coats,kind)&&!guests.has(kind))return;
    const alt=guests.has(kind)?0:variant&1,tick=Math.floor(t/(happy?75:115))+alt*5+kind.charCodeAt(1);
    const phase=!happy&&tick%36===0?12:tick%12;
    const key=kind+':'+alt+':'+(happy?1:0)+':'+phase;
    if(!frames.has(key))frames.set(key,sprite(kind,alt,happy,phase));
    ctx.drawImage(frames.get(key),Math.round(x)-size/2,Math.round(y)-size+3);
  }
  return {draw};
})();
