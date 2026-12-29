/* Long, continuous interior promenades. Doors are really at the ends of
   each wing, so switching rooms never skips the shop windows in between. */
'use strict';
window.FarmMallWings=(()=>{
  const {show,text,canvas,animate,get,set}=FarmPage;
  const {noise}=FarmArt;
  const ink='#31233b',wood='#8f4736',red='#cb3942',orange='#ef7946',gold='#ffbc51',
    cream='#fff1bd',white='#fff7dc',navy='#244662',lagoon='#248887',mint='#6cdbbe',
    green='#33724a',lime='#9dc451',violet='#694276',pink='#f66191',cherry='#9c3458';
  const wings={
    'food-arcade':{name:'Palm Arcade',stop:'Wishing fountain',keys:['pants','more-pants','denim','pretzel'],
      trim:lagoon,bands:mint,stone:'#e6ccac',light:'#ffebbb',tile:'#eda286',dark:'#a45748',host:'Cleo',line:'My brother aims for the big shell. I aim for the little one. You get two wishes that way.'},
    'food-atrium':{name:'Clock Atrium',stop:'The clockwork band',keys:['spencer','hats','noble'],
      trim:'#943946',bands:'#ffad65',stone:'#e9b183',light:'#ffe4a4',tile:'#bb6b57',dark:'#894039',host:'Hugh',line:'The little brass band is supposed to come out on the hour. There’s a button round the back for impatient people.'},
    'food-gallery':{name:'Neon Gallery',stop:'The photo booth',keys:['twist','pink','music'],
      trim:violet,bands:'#ef84b2',stone:'#b4b2d1',light:'#f1dddb',tile:'#9083b8',dark:'#53487b',host:'June',line:'Four pictures. In the first one I’m always blinking. In the last one I’m trying not to blink.'},
    'food-plaza':{name:'Garden Plaza',stop:'Indoor koi pond',keys:['cookie','games','books'],
      trim:'#296350',bands:'#acd55e',stone:'#d4cb90',light:'#fff0b3',tile:'#a7b66c',dark:'#556752',host:'Al',line:'The big orange one likes to hide under the lily pad. Watch what happens when you take out the food.'}
  };
  const route=['food-mall',...Object.keys(wings),'food-court'];
  const name=id=>wings[id]?.name||(id==='food-mall'?'Mall entrance':'Food court');
  const has=id=>Object.hasOwn(wings,id);
  const leave=['Walk on',()=>closeModal(),'leave'];
  const walk=(x,y,u,v)=>({x,y,path:[{x,y},{x:u,y:v}]});
  const H=262;
  function make(id,t){
    const i=route.indexOf(id),wing=wings[id],targets=[],blocks=[],seats=[],spots={};
    const shopsX=wing.keys.map((_,j)=>150+j*262),W=shopsX.at(-1)+150;
    const surface=Object.assign(document.createElement('canvas'),{width:W,height:H});
    const a=FarmPlacesArt.kit(surface);
    const back=route[i-1],next=route[i+1],main=i%2?280:544,side=W-main;
    const open=FarmMall.open(t),shops=FarmMall.directory(t);
    const paintTilt=id==='food-plaza'&&shops.games.tilt&&FarmTiltArt.front(FarmTilt.state(t));
    hall(a,wing,t,i);
    for(const [index,key] of wing.keys.entries()){
      const x=shopsX[index],item=shops[key],to='food-'+key;
      if(!item.tilt){
        shop(a,x,key,item.sign);
        if(!open)shutter(a,x);
      }
      // Keep the same return point and walking directions when the door
      // switches from an entrance to something you can only look through.
      targets.push({kind:open?'portal':'look',mall:true,wing:id,id:to,to,
        label:open?item.name:item.name+' · Closed',dir:'up',x,y:147,
        hitbox:{x:x-85,y:40,w:170,h:108},arrival:{x,y:170}});
      if(index<3)seats.push(walk(x-46,171,x+47,171));
      for(const dx of [-95,95])planter(a,x+dx,139,wing);
    }
    for(const left of [true,false]){
      const x=left?17:W-17,to=left?back:next;
      end(a,left,name(to),wing);
      targets.push({kind:'portal',mall:true,id:left?'exit':'next',to,label:name(to),dir:left?'left':'right',x,y:195,
        hitbox:{x:left?0:W-58,y:151,w:58,h:86},arrival:{x:left?48:W-48,y:195}});
    }
    centerpiece(a,main,i,t,wing);
    bank(a,side,wing,i);
    targets.push({kind:'look',id:'mall-stop',mall:true,wing:id,label:wing.stop,x:main,y:157,
      hitbox:{x:main-32,y:39,w:64,h:121}});
    targets.push({kind:'look',id:'mall-directory',mall:true,wing:id,label:'Mall directory',x:side,y:155,
      hitbox:{x:side-31,y:76,w:62,h:81}});
    seats.push({x:main+35,y:183,face:'left',fixed:true});
    seats.push(walk(104,215,351,215),walk(718,209,495,209));
    for(const x of shopsX){
      lounge(a,x,wing,i);
      blocks.push({key:'seat-'+x,x:x-56,y:237,w:112,h:20});
    }
    return {name:wing.name,w:W,h:H,targets,blocks,seats,spots,bounds:{x:8,y:144,w:W-16,h:106},
      spawn:targets.find(q=>q.id==='exit').arrival,
      paint(d,p,n){
        d.drawImage(surface,0,0);
        if(paintTilt)paintTilt(d,n,327,40,170,106);
        moving(p,main,i,n,false);
        if(open)for(const x of shopsX){
          if(paintTilt&&x===412)continue;
          for(let j=0;j<3;j++){
            const k=(n*19+j*51)%160;
            if(k<5)shine(p,x-72+j*66,76+((x+j*15)%29),k);
          }
        }
        for(const left of [true,false]){
          const x=left?21:W-21;
          arrows(p,x,196,left? -1:1,n,wing);
        }
      }};
  }
  const passers=[
    ['Ira','Male',26,'I came in for a pair of pants. Now I’ve seen so many I can’t remember what size I am.'],
    ['Robin','Female',54,'When I say meet by the pretzels, ask me which pretzels. I learned this the hard way.'],
    ['Evan','Male',15,'My sister’s in the record store. She can spend an hour on one letter.'],
    ['Val','Female',68,'We do two lengths of the mall before lunch. Plenty of shade and lots to look at.'],
    ['Ren','Female',31,'If you stand on the green diamonds you can see your shoes in the skylight.'],
    ['Ray','Male',42,'I told the kids they each get one cookie. I should’ve looked at the size of them first.'],
    ['Fran','Female',24,'There’s a receipt in my pocket for something I bought here in seventh grade.'],
    ['Otis','Male',37,'I’ve been carrying the same shopping bag all day. It’s just my lunch.']
  ];
  function locals(id,t,local){
    const wing=wings[id],index=route.indexOf(id)-1;
    return Array.from({length:6},(_,j)=>{
      const guide=j===3;
      const [name,sex,age,line]=guide?[wing.host,index%2?'Male':'Female',26+index*9,wing.line]:passers[(index*2+j)%passers.length];
      const look=index*6+j;
      return {...local('mall-'+index+'-'+j,name,age,sex,look%10,{
        shirtColor:guide?wing.trim:[cherry,navy,lagoon,orange,violet,green][j],hat:j===4?2:0,hatColor:red,
        glasses:j===5?1:0,hair:sex==='Female'?[9,20,8][look%3]:[3,2,7][look%3],facial:0,
        skin:['#bf7755','#f1b183','#955239','#f3b675','#ba714c'][look%5]}),
        mall:true,wing:id,guide,line};
    });
  }
  function meet(p,t){
    return show(p.name,'<div class="life-speaker">'+avatar(p,'life-portrait')+'<div><b>'+esc(p.name)+'</b>'+text(p.line)+'</div></div>',
      [p.guide&&[wings[p.wing].stop,()=>showStop(p.wing),'landmark'],['Where are the shops?',()=>directory(p.wing,t),'directory'],leave],'talk');
  }
  function hall(a,wing,t,i){
    const {r,e,f,box,line,w,h}=a;
    const {trim,bands,stone,light,tile,dark}=wing;
    // A continuous pitched skylight, with daylight high on the glass.
    a.fade(0,44,t.night?['#1d2c50','#2f4671','#60719a']:['#4aaed8','#83d8e1','#bcebdc']);
    for(let x=-18;x<w;x+=69){
      if(t.night){for(let j=0;j<11;j++)r(x+noise(x,j)%60,noise(x+1,j)%34,1,1,white);}
      else{e(x+23,15,20,2,cream);e(x+16,13,8,4,white);}
      const u=x+35;
      f([[x,0],[x+19,0],[u-1,35],[u-21,35]],'#ffffe142');
      line(x,0,u,35,navy,3);line(x+1,1,u+1,34,cream);
      line(x+69,0,u,35,navy,3);line(x+68,0,u-1,35,cream);
    }
    box(0,2,w,5,trim,ink,bands);r(0,26,w,115,stone);box(0,26,w,8,trim,ink,bands);
    for(let x=0;x<w;x+=13){r(x,33,2,103,dark);r(x+2,33,3,103,light);}
    box(0,129,w,12,dark,ink,bands);
    r(0,140,w,h-140,dark);
    for(let y=140;y<h;y+=12){
      for(let x=0;x<w;x+=26){
        const shine=((y-140)/12+x/26)%2;
        r(x,y,25,11,shine?stone:light);
        r(x,y,25,1,cream);
        if(y===176||y===212){
          r(x,y,25,11,tile);
          f([[x+6,y+5],[x+12,y+1],[x+18,y+5],[x+12,y+10]],trim);
          r(x+10,y+4,4,2,light);
        }
      }
    }
    for(let x=0;x<w;x+=97)f([[x,141],[x+27,141],[x-6,256],[x-33,256]],'#ffffdd2e');
    for(let x=18;x<w;x+=132){
      r(x-1,12,3,20,ink);box(x-15,31,31,8,trim,ink,gold);box(x-11,37,23,8,white,dark,gold);
      r(x-8,41,17,2,cream);
    }
    for(const x of [13,w-14]){
      box(x-11,32,23,108,trim,ink,bands);
      for(let j=0;j<4;j++)r(x-7+j*4,35,2,100,bands);
      box(x-13,37,27,10,dark,ink,light);box(x-13,123,27,15,dark,ink,light);
    }
  }
  function planter(a,x,y,wing,big=false){
    const {r,e,f,line}=a;
    const size=big?13:9;
    e(x,y,size+3,3,'#2a1c375c');
    f([[x-size,y-15],[x+size,y-15],[x+size-3,y],[x-size+3,y]],ink);
    f([[x-size+1,y-14],[x+size-1,y-14],[x+size-4,y-2],[x-size+4,y-2]],wing.trim);
    a.box(x-size-1,y-16,2*size+2,6,wing.bands,ink,cream);
    for(let j=-2;j<=2;j++){
      const v=y-15,k=big?15:9,u=x+j*(big?7:4);
      f([[x,v],[u-3,v-k],[u,v-k-7+2*Math.abs(j)],[u+5,v-k+1]],green);
      line(x,v,u,v-k-2,lime);
      r(u-1,v-k-3,3,2,j%2?gold:cream);
    }
  }
  function lounge(a,x,wing,i){
    const {box,r,e}=a;
    e(x,247,53,6,'#65284644');
    for(let dx of [-26,21])box(x+dx,231,6,17,wood);
    for(let j=0;j<3;j++)box(x-29,223+j*5,58,6,wing.dark,ink,wing.light);
    box(x-32,237,64,5,wing.trim,ink,wing.bands);
    for(const dx of [-44,44])planter(a,x+dx,248,wing,true);
    if(i===3){
      r(x-5,233,9,5,cream);r(x-1,233,1,5,wood);
    }
  }
  function end(a,left,title,wing){
    const {box,r,w:W}=a,x=left?36:W-36;
    const words=title.toUpperCase();
    box(x-34,151,69,18,wing.trim,ink,wing.bands);a.text(x,158,words);
    box(x-2,141,5,11,wing.dark,ink,wing.light);
    for(let i=0;i<5;i++)r(left?0:W-5,179+i*7,5,5,wing.trim);
  }
  function arrows(p,x,y,s,n,wing){
    for(let j=0;j<3;j++){
      const u=x+(j-1)*s*11,c=(Math.floor(n*3)%3===j)?gold:cream;
      const points=[[u-4*s,y-9],[u+5*s,y],[u-4*s,y+9],[u-9*s,y+9],[u,y],[u-9*s,y-9]];
      p.poly(points.map(([a,b])=>[a,b+2]),wing.dark);p.poly(points,c);
    }
  }
  function bank(a,x,wing,index){
    const {box,r,e}=a;
    // The directory shows the relative position of this wing, even at
    // phone scale. Touching it opens the full list of storefronts.
    e(x,143,27,5,'#3c294240');box(x-18,89,36,55,wing.dark,ink,cream);
    box(x-28,80,56,52,wing.trim,ink,wing.bands);a.text(x,86,'MALL MAP');
    box(x-24,95,48,32,cream);
    for(let j=0;j<4;j++){
      const u=x-19+j*10;
      r(u,100,8,8,wing.trim);r(u,113,8,8,wing.trim);
      if(index-1===j){r(u-1,99,10,10,red);r(u+2,102,4,4,gold);e(u+4,110,2,2,red);}
    }
    for(const j of [-1,1]){r(x+j*16,135,2,6,gold);}
  }
  const themes={
    'more-pants':['#3b5043','#ebefac','#c3956c'],pants:['#a83c34','#ffc967','#d8ae78'],denim:['#173860','#75bdb7','#8e6849'],
    pretzel:['#824125','#ffc74e','#d08d4b'],spencer:['#33233f','#ff8838','#764790'],
    hats:['#266668','#faae58','#aa7145'],noble:['#55334c','#fdc465','#cd854b'],
    twist:['#254975','#fff297','#79bac1'],pink:['#211822','#ffda9a','#f287a4'],
    music:['#4f2265','#81e0dc','#a95579'],cookie:['#9d3d38','#ffd78c','#d25951'],
    games:['#201f48','#6de9cb','#88459c'],books:['#31523d','#f8c170','#a66f45']
  };
  function trousers(a,x,y,col,trim){
    const {r,box,f}=a;
    f([[x-10,y-25],[x+9,y-25],[x+11,y],[x+2,y],[x,y-15],[x-2,y],[x-11,y]],ink);
    f([[x-9,y-23],[x+8,y-23],[x+10,y-1],[x+3,y-1],[x,y-17],[x-3,y-1],[x-10,y-1]],col);
    box(x-10,y-25,20,5,trim,ink);r(x-1,y-24,3,3,gold);
    for(const dx of [-8,3]){r(x+dx,y-19,5,4,trim);r(x+dx,y-19,5,1,cream);}
    r(x-9,y-4,6,1,cream);r(x+4,y-4,6,1,cream);
  }
  function pretzel(a,x,y,size=1){
    const {line,e}=a;
    for(const [radius,col] of [[6,ink],[5,'#b45526'],[3,gold]]){
      const shape=[[-10,7],[4,-8],[9,-9],[13,-5],[13,1],[9,7],[3,9],[-3,9],[-9,7],[-13,1],[-13,-5],[-9,-9],[-4,-8],[10,7]];
      for(let i=0;i<shape.length-1;i++){
        const [u,v]=shape[i],[s,t]=shape[i+1],d=Math.floor(radius/2);
        line(x+u*size-d,y+v*size-d,x+s*size-d,y+t*size-d,col,radius);
      }
    }
    for(let i=-2;i<3;i++)e(x+i*4,y+8-Math.abs(i),1,1,white);
  }
  function disc(a,x,y,col){
    a.e(x,y,12,12,ink);a.e(x,y,9,9,'#4d345d');a.e(x,y,8,8,ink);
    a.e(x,y,5,5,col);a.e(x,y,2,2,cream);a.r(x+5,y-7,3,1,mint);a.r(x-9,y+4,3,1,mint);
  }
  function cookie(a,x,y){
    a.e(x,y,13,13,ink);a.e(x,y,12,12,'#b9602e');a.e(x,y-1,11,10,gold);
    for(let j=0;j<14;j++)a.r(x+Math.cos(j*2.4)*(3+j*.5)-1,y+Math.sin(j*2.4)*(3+j*.5)-1,2,3,j%3?wood:ink);
    a.e(x,y,4,4,cream);a.e(x,y,2,2,red);
  }
  function hat(a,x,y,col,kind){
    if(kind===0){
      a.e(x,y-7,10,7,col);a.box(x-11,y-5,25,5,col,ink,white);a.r(x-2,y-12,5,5,gold);
    }else{
      a.box(x-9,y-(kind===1?19:12),18,kind===1?16:9,col,ink,gold);
      a.e(x,y-3,14,4,ink);a.e(x,y-4,13,2,col);a.r(x-8,y-9,16,3,gold);
    }
  }
  function windowArt(a,x,key,s,wall,light){
    const {box,e,r,f,line}=a;
    box(x-30,66,60,64,wall,ink,light);
    for(let j=0;j<11;j++)r(x-27+j*5,68,2,51,'#170e382c');
    if(key==='pink'){
      for(let j=0;j<7;j++)r(x-28+j*8,68,4,50,'#ffd6d9');
      for(let j=0;j<4;j++)r(x-27,69+j*2,54,1,'#271529');
    }
    box(x-28,116,56,10,'#78432e',ink,cream);
    for(const dx of [-13,13]){
      const u=x+dx;
      r(u-2,70,4,3,white);
      f([[u-2,73],[u+3,73],[u+11,112],[u-11,112]],'#fff5bf33');
    }
    switch(key){
      case 'pants':case 'more-pants':case 'denim':case 'noble':case 'twist':
        r(x-24,80,48,2,ink);
        for(let j=-1;j<=1;j+=2){
          const u=x+12*j,v=114+(j>0?1:-4);
          line(u,80,u-7,v-25,cream);line(u,80,u+7,v-25,cream);
          const color=key==='noble'?(s*j>0?violet:cherry):key==='denim'?(s*j>0?'#3a7396':navy):s*j>0?'#cf7943':lagoon;
          trousers(a,u,v,color,key==='denim'?'#6cb4d4':key==='noble'?gold:wood);
        }
        if(key==='noble')crown(a,x,87);
        break;
      case 'pretzel':
        if(s<0)pretzel(a,x,95);
        else{
          for(let j=0;j<3;j++){
            box(x-24,88+j*12,48,4,'#b15430',ink,gold);
            for(let k=-1;k<=1;k++){
              const u=x+k*15,v=84+j*12;
              e(u,v,6,4,wood);e(u,v-1,5,3,gold);
              r(u-3,v,2,2,wood);r(u+1,v,2,2,wood);
            }
          }
        }
        break;
      case 'music':
        if(s<0){a.box(x-21,77,42,36,violet,ink,pink);disc(a,x,94,mint);}
        else{
          for(let i=0;i<3;i++){
            box(x-25+15*i,85-i*2,21,25,[pink,red,navy][i]);disc(a,x-15+i*15,97-i*2,[gold,mint,red][i]);
          }
        }
        break;
      case 'cookie':
        cookie(a,x,94);
        r(x-12,108,24,2,cream);box(x-6,110,12,5,white);break;
      case 'hats':
        for(let dx of [-13,12]){
          const y=dx<0?111:102;
          box(x+dx-2,y-3,5,118-y,wood);
          hat(a,x+dx,y,dx*s>0?red:navy,s<0?(dx<0?0:1):2);
        }
        break;
      case 'books':
        for(let j=0;j<3;j++){
          const y=86+j*13;
          a.books(x-21,y,11);box(x-23,y,46,4,wood,ink,gold);
        }
        break;
      case 'games':
        for(let j of [-1,1]){
          const u=x+j*13,col=s*j>0?mint:pink;
          box(u-11,76,22,40,navy,ink,col);
          box(u-9,79,18,6,col);box(u-9,86,18,12,ink);
          e(u,91,3,3,col);r(u-5,95,11,1,gold);
          box(u-11,99,22,5,violet);r(u-6,96,2,5,ink);e(u-5,96,2,2,red);r(u+4,100,3,1,gold);
          r(u-4,107,8,4,ink);r(u-3,108,3,1,col);
        }
        break;
      case 'pink':
        for(let j=0;j<3;j++){
          const u=x-18+j*17,v=114-j%2*9;
          box(u-8,v-16,18,18,j%2?ink:'#fbb4ce');
          r(u-1,v-16,3,16,pink);r(u-8,v-11,18,2,pink);
          e(u-3,v-16,3,2,red);e(u+3,v-16,3,2,red);r(u,v-17,1,2,white);
        }
        heart(a,x,86,ink);break;
      case 'spencer':
        for(let j=-1;j<=1;j++){
          const u=x+j*15;
          box(u-4,109,9,6,ink);
          f([[u-5,109],[u-7,99],[u-3,81],[u+3,81],[u+7,99],[u+5,109]],ink);
          f([[u-4,108],[u-5,99],[u-2,83],[u+2,83],[u+5,99],[u+4,108]],s>0?violet:navy);
          e(u,97+j*5,3,5,j===0?mint:pink);e(u-1,89,1,2,gold);
        }
        break;
    }
    // Thin reflections connect the glass across both display windows.
    f([[x-29,67],[x-18,67],[x+9,126],[x-2,126]],'#fcf8d928');
    line(x+8,67,x+28,112,'#d5f8ef66',2);
    line(x-14,67,x+12,126,'#ffffff63');
    r(x-28,69,2,55,'#edfcea8c');
  }
  function heart(a,x,y,c){
    a.e(x-5,y-3,6,6,c);a.e(x+5,y-3,6,6,c);
    a.f([[x-11,y],[x+12,y],[x,y+11]],c);a.r(x-7,y-6,3,2,pink);
  }
  function crown(a,x,y){
    a.f([[x-13,y-9],[x-6,y-3],[x,y-12],[x+6,y-3],[x+13,y-9],[x+9,y+2],[x-9,y+2]],gold);
    a.r(x-9,y+3,18,2,cream);a.e(x,y-3,2,2,red);
  }
  function shop(a,x,key,title){
    const {r,box,e,line,f}=a;
    const [base,trim,wall]=themes[key];
    box(x-87,45,174,96,base,ink,trim);
    for(const s of [-1,1]){
      const u=x+s*51;
      windowArt(a,u,key,s,wall,trim);
      box(u-31,124,62,8,base,ink,trim);
      for(const j of [-30,29])box(u+j-2,62,5,70,base,ink,trim);
      for(let j=0;j<4;j++)r(u-25+j*14,135,8,2,trim);
    }
    box(x-21,63,42,79,trim,ink,cream);
    box(x-17,69,34,70,navy,ink,cream);
    // Reflected skylight in sliding glass doors.
    for(const s of [-1,1]){
      const u=x+8*s;
      box(u-8,74,17,62,'#447891',ink,'#85c3c2');
      r(u-6,79,12,43,'#6fa0aa');r(u-6,112,12,11,'#e59b74');
      f([[u-6,80],[u-1,80],[u+6,105],[u+1,105]],'#c1edf1');
      box(x+s*4-1,103,3,14,cream);
    }
    box(x-24,136,48,7,'#c99b70',ink,cream);box(x-19,144,38,6,base,wood,trim);
    if(['cookie','pretzel','twist','hats'].includes(key)){
      for(let i=0;i<16;i++){
        const u=x-88+i*11;
        r(u,58,11,12,i%2?base:cream);e(u+5,69,5,3,i%2?base:cream);
      }
    }
    box(x-89,40,178,26,base,ink,trim);
    box(x-83,43,166,20,base,trim,base);
    if(key==='twist'){
      a.text(x,45,'PANTS WITH',trim,2);a.text(x,56,'A TWIST',white);
    }else if(key==='pink'){
      a.text(x,45,'THAT LINGERIE SHOP',trim);
      a.text(x,51,"FOR TEENAGE GIRLS THAT'S",white);
      a.text(x,57,"OWNED BY EPSTEIN'S FRIEND.",trim);
    }else if(key==='denim'){
      a.text(x,45,'I CANT BELIEVE ITS',cream);a.text(x,52,'STILL PANTS',trim,2);
    }else{
      const word=title.toUpperCase();a.text(x,49,word,ink,2);a.text(x,48,word,trim,2);
    }
    for(const u of [x-68,x+68]){
      if(key==='noble')crown(a,u,55);
      else if(key==='music')disc(a,u,53,pink);
      else if(key==='pink')heart(a,u,53,pink);
      else{
        for(let j=0;j<3;j++)r(u-7,48+j*4,14,2,j===1?cream:trim);
      }
    }
    if(['spencer','games','music'].includes(key)){
      for(let i=0;i<22;i++){r(x-85+i*8,41,3,2,i%2?trim:pink);r(x-85+i*8,63,3,2,i%2?pink:trim);}
    }
  }
  function shutter(a,x){
    const {r,box}=a;
    r(x-89,40,178,26,'#13162c7d');
    r(x-87,66,174,75,'#14162fb0');
    for(let y=72;y<136;y+=8){
      r(x-83,y,166,2,'#1a233aae');r(x-83,y,166,1,'#9aabc279');
    }
    for(let u=x-80;u<=x+80;u+=10)r(u,67,1,69,'#b8c5d35e');
    box(x-83,135,166,4,'#516078',ink,'#9aa6b1');
    box(x-18,94,37,14,'#692f3d',ink,cream);a.text(x,99,'CLOSED',white);
  }
  function centerpiece(a,x,i,t,wing){
    const {box,e,r,line,f}=a;
    e(x,144,34,7,'#2b172d42');
    if(i===1){
      box(x-8,95,16,42,wood,ink,gold);
      for(let j=-3;j<=3;j++){
        e(x+j*5,69+Math.abs(j)*3,5,17,wood);
        e(x+j*5,68+Math.abs(j)*3,4,16,gold);
        line(x+j*5,59+Math.abs(j)*3,x+j*2,93,cream);
      }
      e(x,92,10,6,orange);e(x,90,6,5,cream);e(x,87,4,4,white);
      e(x,139,32,10,wood);e(x,135,31,10,gold);e(x,133,28,8,lagoon);
      e(x,112,20,5,wood);e(x,110,20,4,gold);e(x,108,16,3,mint);
      a.sign(x,35,'WISH',wing.trim);
    }else if(i===2){
      box(x-25,63,50,78,wood,ink,gold);box(x-28,135,56,10,'#a95434',ink,gold);
      box(x-21,93,42,41,ink,wood);box(x-17,96,34,35,'#642740',ink,gold);
      for(let j of [-1,1])box(x+j*21-2,72,5,60,wing.trim,ink,gold);
      e(x,67,26,26,ink);e(x,67,24,24,wood);e(x,67,22,22,gold);
      e(x,67,20,20,ink);e(x,67,18,18,cream);
      for(let j=0;j<12;j++)r(x+15*Math.cos(Math.PI*j/6)-1,66+15*Math.sin(Math.PI*j/6),2,2,wood);
      for(const [ang,l] of [[t.minutes*Math.PI/360,10],[t.minutes*Math.PI/30,14]])line(x,67,x+l*Math.sin(ang),67-l*Math.cos(ang),ink,2);
      e(x,67,2,2,red);
    }else if(i===3){
      box(x-28,63,56,81,'#413052',ink,pink);
      box(x-31,55,62,19,pink,ink,cream);a.text(x,62,'PHOTOS',ink);
      box(x-22,76,32,65,violet);box(x+10,78,14,53,'#ac70b7');
      for(let j=0;j<4;j++){box(x+12,80+j*12,10,13,cream);e(x+17,85+j*12,3,3,navy);}
      for(let j=0;j<5;j++){box(x-21+6*j,76,7,60,j%2?red:cherry,ink,pink);r(x-20+j*6,78,2,50,'#e35b7c');}
      box(x-15,45,30,13,navy,ink,mint);e(x,51,6,6,ink);e(x,51,4,4,mint);e(x,51,2,2,navy);
    }else{
      for(let s of [-1,1]){
        const u=x+s*19;
        line(u,54,u,127,green,4);
        for(let j=0;j<4;j++){
          const v=59+j*15;
          r(u-1,v,6,3,lime);
          f([[u,v],[u+16*s,v-7],[u+7*s,v-6]],green);
          f([[u,v+1],[u-12*s,v-13],[u-6*s,v-11]],lime);
        }
      }
      e(x,136,33,13,ink);e(x,135,32,11,green);e(x,129,32,12,gold);e(x,128,29,11,lagoon);
      for(const j of [-17,8,23]){
        const y=j===8?122:131;
        e(x+j,y,6,3,lime);e(x+j-2,y-2,3,2,pink);
      }
      a.sign(x,73,'KOI',green);
    }
  }
  function shine(p,x,y,k){
    const d=Math.round(3-Math.abs(2.5-k));
    p.rect(x-d,y,d*2+1,1,cream);p.rect(x,y-d,1,d*2+1,white);
  }
  function moving(p,x,i,n,active){
    const {rect:r,ellipse:e}=p;
    if(i===1){
      for(let k of [-1,1])for(let j=0;j<3;j++){
        const u=x+13*k+2*Math.sin(n*2+j);
        const y=113+(j*7+Math.floor(n*24))%22;
        r(u,y,2,4,j%2?mint:white);
        e(u,134,4,1,cream);
      }
      for(let j=0;j<3;j++)e(x+1+Math.sin(n*3+j)*3,97+(j*4+Math.floor(n*16))%10,2,2,j%2?white:mint);
      if(active){
        const v=(n*1.2)%1;
        e(x-29+v*33,121-38*Math.sin(v*Math.PI)+10*v,3,3,gold);
        if(v>.8)e(x,135,6,1,white);
      }
    }else if(i===2){
      for(let j=-1;j<=1;j++){
        const u=x+j*10,y=110+Math.sin(n*(active?8:4)+j*2)*(active?4:1);
        r(u-2,y+6,2,9,navy);r(u+1,y+6,2,9,ink);r(u-3,y,7,10,j===0?red:lagoon);
        r(u-3,y+1,7,2,gold);e(u,y-3,3,3,cream);r(u-3,y-10,7,6,j===0?navy:red);
        r(u-4,y-6,9,2,gold);r(u+1,y-3,1,1,ink);
        if(j!==0)r(u-2,y+5,6,4,gold);
        if(active&&Math.cos(n*8+j)>0)r(u+3,y-1,5,2,gold);
      }
    }else if(i===3){
      if(n%4<.16)r(x-4,48,8,6,white);
      if(n%4<.3)shine(p,x+1,50,n%4*12);
      r(x+15,136,4,3,n%2<1?mint:pink);
    }else{
      for(let j=0;j<3;j++){
        const angle=n*(active?1.8:.8)+j*Math.PI*.66,u=x+(active?11:22)*Math.sin(angle),y=127+Math.cos(angle)*5;
        e(u,y,4,2,j===1?cream:orange);e(u+Math.sign(Math.cos(angle))*2,y,2,1,red);
        r(u-5*Math.sign(Math.cos(angle)),y-2,2,4,gold);
        if(active)r(x+Math.cos(n+j)*8,127+Math.sin(j*n)*4,2,1,cream);
      }
    }
  }
  function directory(id,t){
    const current=route.indexOf(id),shops=FarmMall.directory(t);
    const sections=route.slice(1,-1).map((key,j)=>{
      const line=wings[key].keys.map(k=>shops[k].name).join(' · ');
      return '<p><b>'+esc((current===j+1?'You are here · ':'')+wings[key].name)+'</b><br>'+esc(line)+'</p>';
    });
    return show('Mall directory',text('Shops · 10 AM to 9 PM')+text('← Mall entrance')+sections.join('')+text('Food court →'),[leave]);
  }
  function pictures(a,n,poses,on){
    a.r(0,0,146,85,'#4a2c59');
    for(let j=0;j<4;j++){
      const u=4+j*35;
      a.box(u,15,34,51,white,ink);a.box(u+2,17,30,40,[lagoon,violet,red,navy][j],ink);
      if(poses[j]&&on&&n>j*5)a.d.drawImage(poses[j],u+5,22+Math.round(Math.sin(j)*3));
      if(on&&n===j*5)a.r(u+2,17,30,40,cream);
      a.text(u+17,59,String(j+1),ink);
    }
    a.text(73,73,'NEON GALLERY',cream);
  }
  function showStop(id,active=false){
    const wing=wings[id],i=route.indexOf(id);
    const [action,start,result]=[
      ['Toss the penny','Someone left a penny on the edge. It’s just the right size for the shell.','It bounces twice and lands on its edge. A little girl insists that counts as two wishes.'],
      ['Wind the key','The brass key looks just like a tiny pair of spectacles.','Three drummers march in place. The one in the middle keeps losing a beat.'],
      ['Take four pictures','Pull the curtain and line up your face with the little white dot.','Four pictures, all yours. The strip stays here for your next visit.'],
      ['Feed the koi','A paper cup holds exactly three flakes of food.','The orange one comes out from under the leaves. A little white one follows.']
    ][i-1];
    const p=FarmLife.profile;
    const take=()=>p.pet?{pet:p.pet}:{appearance:p.appearance,age:currentAge(p)??24};
    const strip=i===3&&get('mallStrip',null);
    const root=show(wing.stop,canvas(146,85,wing.stop)+text(active?result:start),
      [[active?'Again':action,()=>{if(i===3)set('mallStrip',take());showStop(id,true);},'play'],leave]);
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(i===3){
      const shot=strip?.appearance||strip?.pet?strip:take();
      const sprite=!shot.pet&&FarmSprites.create(shot.appearance,0,shot.age);
      const poses=['down','right','left','down'].map((dir,j)=>shot.pet?PetArt.frame(shot,dir,j):sprite.frame(dir,j));
      animate(root,(_,n,d)=>pictures(FarmPlacesArt.kit(d.canvas),still||!active?26:n,poses,active||strip),still||!active?0:100);
    }else{
      const time=FarmDay.time();
      animate(root,(p,n,d)=>{
        const a=FarmPlacesArt.kit(d.canvas);
        a.r(0,0,146,85,wing.stone);
        for(let j=0;j<146;j+=8)a.r(j,0,3,85,wing.light);
        a.r(0,69,146,16,wing.tile);
        d.save();d.translate(73,0);d.scale(.75,.75);d.translate(0,-38);
        centerpiece(a,0,i,time,wing);moving(p,0,i,n*.12,active);d.restore();
      },still?0:100);
    }
  }
  function use(o,t){
    if(o.id==='food-games'&&FarmTilt.era(t))return FarmTilt.windowView(t);
    if(o.to)return show(FarmMall.stores[o.id.slice(5)].name,text('Closed. The shops open at 10 AM.'),[leave]);
    if(o.id==='mall-directory')return directory(o.wing,t);
    return showStop(o.wing);
  }
  return {has,make,locals,meet,use};
})();
