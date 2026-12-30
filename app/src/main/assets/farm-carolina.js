/* Two walkable college towns. The field and the quest use the same campus
   art, doorsteps and walls. The recorder only exists inside the cartridge.
   Relative positions, compressed to walking distances, from UNC's Polk Place
   map and ECU's Main Campus map. The dates in Wright Circle follow ECU's
   March 2009 account of the Trustees Fountain dedication. */
'use strict';
window.FarmCarolina=(()=>{
  const {round,floor,sin,cos}=Math,{noise}=FarmArt;
  const ink='#252039',navy='#284262',blue='#5283a9',sky='#88cce6',gold='#ffce63',
    plum='#613878',sea='#237378',foam='#b4ede2',cream='#fff2cc',stone='#d9bb91',
    clay='#ce7950',rust='#994942',brick='#ad5043',oak='#693f36',brown='#573338',
    pine='#235749',leaf='#498342',green='#9ac45b',shadow='#27384b4c';
  const names={'chapel-street':'Chapel Hill · Franklin Street','chapel-campus':'UNC Chapel Hill',
    'greenville-street':'Greenville · Town Common','greenville-campus':'East Carolina University'};
  const has=id=>Object.hasOwn(names,id);
  const schools={
    chapel:{points:[[250,367],[358,151],[135,337],[467,266],[141,214],[344,258]],
      stops:['Lenoir Dining Hall','Wilson Library','Carolina Union','Polk Place','The Pit']},
    ecu:{points:[[249,367],[445,332],[91,152],[447,152],[217,144],[339,215]],
      stops:['Todd Dining Hall','Joyner Library','Wright Auditorium','The Mall','Wright Circle']}
  };
  const yearOf=t=>floor(FarmDogs.day(t)/10000);
  function canvas(w,h){return Object.assign(document.createElement('canvas'),{width:w,height:h});}
  function ground(w,h,color,night,fall){
    const art=FarmPlacesArt.kit(canvas(w,h)),{r,box,e,line,f,sign,text}=art;
    const blocks=[],tree=(x,y)=>FarmCampusNorthArt.tree(art,x,y,{fall});
    const wall=(x,y,w,h)=>blocks.push({x,y,w,h});
    const walk=(x,y)=>!blocks.some(b=>x>=b.x&&y>=b.y&&x<b.x+b.w&&y<b.y+b.h);
    art.horizon(94,night);
    r(0,94,w,h-94,fall?'#bdba69':green);
    for(let i=0;i<2200;i++){
      const x=noise(i,89)%w,y=95+noise(i,201)%(h-95);
      r(x,y,i%6+1,1,i%2?'#77622827':'#ffffdc4c');if(i%13===2)r(x+2,y-2,1,3,leaf);
    }
    for(let x=8;x<w+12;x+=22)tree(x,99+noise(x,92)%14);
    function bricks(x,y,width,height){
      box(x,y,width,height,'#c7906c',oak,cream);
      for(let v=y+2;v<y+height-5;v+=6)for(let u=x+1+(v%4?0:5);u<x+width-9;u+=10)
        r(u,v,9,5,noise(u,v)%3?'#edd39861':'#7c3f3625');
    }
    function road(y,title){
      r(0,y-3,w,53,stone);r(0,y,w,47,navy);r(0,y+2,w,43,'#777386');
      for(let x=3;x<w;x+=29)r(x,y+22,16,2,cream);
      for(const x of [56,w-69])for(let k=0;k<7;k++)r(x,y+4+k*6,24,3,'#efe4cf');
      sign(w-112,y+23,title,color);
    }
    function building(x,y,width,title,style){
      const domed=style==='dome',colonnade=domed||style==='columns',glass=style==='glass';
      const base=domed?'#e0c49b':glass?'#68899b':brick,l=x-width/2;
      wall(l,y-62,width,52);
      e(x,y-8,width/2+10,8,shadow);
      box(l,y-70,width,61,base,brown,stone);
      for(let u=l+6;u<x+width/2-7;u+=12)for(let j=0;j<2;j++){
        const v=y-61+j*26;
        box(u,v,8,18,night?gold:sky,ink,cream);r(u+3,v,1,18,navy);r(u,v+8,8,1,navy);
        r(u-1,v+17,10,2,cream);
      }
      if(domed){
        e(x,y-80,24,22,navy);e(x,y-80,22,21,sea);e(x-4,y-80,15,21,'#70b6a3');
        box(x-21,y-86,42,13,cream,oak,stone);r(x-1,y-109,3,10,navy);
        for(let i=-2;i<=2;i++)box(x+8*i-2,y-83,5,8,blue,ink);
      }
      if(colonnade){
        f([[l-1,y-68],[x,y-88],[x+width/2+1,y-68]],brown);
        f([[l+2,y-68],[x,y-86],[x+width/2-2,y-68]],cream);
        f([[l+17,y-70],[x,y-83],[x+width/2-17,y-70]],stone);
        for(const k of [-46,-32,-18,18,32,46]){
          box(x+k-4,y-66,8,54,stone,oak,cream);r(x+k-2,y-64,2,50,cream);
          for(const v of [y-66,y-15])box(x+k-6,v,12,5,cream,oak,stone);
        }
      }
      box(l-2,y-72,width+4,6,stone,brown,cream);
      box(x-12,y-39,25,30,navy,ink,cream);
      for(const k of [-9,1])box(x+k,y-35,9,24,sea,ink,sky);
      for(const k of [-2,2])r(x+k,y-23,1,2,gold);
      for(let j=0;j<3;j++)box(x-22-j*3,y-12+3*j,45+j*6,4,stone,oak,cream);
      sign(x,y-55,title,color);
    }
    function rotunda(x,y,cupola){
      wall(x-15,y-17,31,10);e(x,y-8,27,7,shadow);
      for(let i=0;i<3;i++)box(x-23+i*2,y-10-3*i,46-i*4,4,stone,brown,cream);
      if(cupola){
        box(x-13,y-69,26,26,cream,oak,stone);
        for(const dx of [-8,0,8])box(x+dx-2,y-63,5,15,navy,oak,blue);
        f([[x-18,y-66],[x,y-84],[x+18,y-66]],sea);
        r(x-1,y-89,2,7,gold);
      }else{
        e(x,y-49,21,17,ink);e(x,y-50,19,15,sea);e(x-6,y-51,9,13,'#579991');
      }
      r(x-16,y-48,33,32,ink);
      for(const offset of [-15,-7,7,15])box(x+offset-2,y-44,5,30,cream,oak,stone);
      if(!cupola)box(x-4,y-27,9,11,blue,ink,sky);
      box(x-23,y-49,46,6,cream,brown,stone);
    }
    function lamp(x,y){
      r(x-1,y-31,3,31,ink);box(x-4,y-3,9,4,navy,ink);
      box(x-5,y-37,11,12,gold,ink,cream);r(x,y-37,1,11,navy);
      f([[x-7,y-37],[x,y-43],[x+7,y-37]],ink);
      if(night)e(x,y-31,14,14,'#ffcb6446');
    }
    return {...art,tree,blocks,wall,walk,bricks,road,building,rotunda,lamp};
  }
  function build(code,leader,year=2026,night=false,fall=true){
    const unc=code==='chapel',color=unc?navy:plum,w=540,h=422;
    const a=ground(w,h,color,night,fall),{r,f,e,box,sign,text,tree,wall,building,bricks,rotunda,lamp}=a;
    const points=schools[code].points,[px,py]=points[0];
    wall(0,0,w,112);
    bricks(0,139,w,40);bricks(234,136,32,225);
    if(unc){
      bricks(121,106,31,249);bricks(327,142,39,130);bricks(326,236,153,36);
      bricks(0,324,477,27);bricks(452,253,29,82);
      // The cross paths of Polk Place lead south to Wilson, east to the Pit.
      bricks(36,199,256,27);
      for(const side of [-1,1])for(let k=0;k<4;k++)tree(138+side*(62+k%2*15),180+43*k);
      rotunda(136,130,false);sign(188,117,'OLD WELL',navy);
      building(...points[1],105,'LENOIR','brick');
      building(...points[2],124,'WILSON','dome');
      building(...points[3],102,'UNION','glass');
      for(let k=0;k<5;k++)box(290+4*k,200+4*k,115-8*k,89-8*k,clay,oak,stone);
      for(let v=222;v<272;v+=6)for(let u=311;u<382;u+=10)r(u+v%4,v,9,5,'#f2aa7d');
      sign(347,195,'THE PIT',color);sign(49,202,'POLK PLACE',color);
      for(const x of [454,484,511])tree(x,126);
      a.flowers(278,312,9);a.flowers(371,315,8);
    }else{
      bricks(74,130,31,218);bricks(443,146,27,204);bricks(320,156,35,185);
      bricks(76,317,380,30);bricks(89,208,371,26);
      building(...points[2],115,'JOYNER','glass');
      building(...points[3],110,'WRIGHT','columns');
      if(year>=1996)rotunda(...points[4],true);
      sign(271,133,'THE MALL',color);
      sign(408,189,'WRIGHT CIR',color);
      if(year<2007||year>=2009){
        e(339,195,30,11,brown);e(339,193,30,10,cream);e(339,193,26,8,sea);
        box(334,175,11,21,stone,oak,cream);e(339,177,11,4,cream);e(339,176,9,2,sky);
        wall(310,183,58,18);
      }else{
        for(let k=0;k<3;k++)box(313+18*k,191,16,8,clay,brown,cream);
      }
      for(const y of [256,298])for(const x of [36,154,195,391,510])tree(x,y);
      building(...points[1],104,'TODD','brick');
      sign(420,341,'COLLEGE HILL',color);
      bricks(150,252,147,18);sign(188,258,'10TH ST',color);
    }
    a.road(357,unc?'SOUTH RD':'GREENVILLE');
    for(const side of [-1,1])lamp(px+45*side,py-6);
    // Keep the phone and the studio locks in the cartridge only.
    const blocks=a.blocks.slice();
    wall(px-15,py-37,31,29);
    const bounds={left:10,top:112,right:w-11,bottom:h-10};
    function draw(d,t,phone=false,walkers=[],locked=false){
      d.drawImage(a.d.canvas,0,0);
      const b=FarmPlacesArt.kit(d.canvas);
      if(!unc&&(year<2007||year>=2009))for(let i=0;i<16;i++){
        const q=(t*.86+i/16)%1,dx=round(19*q)*(i%2?1:-1);
        b.r(339+dx,175+round(q*18-sin(q*3.14)*16),2,2,foam);
      }
      if(night)b.r(0,97,w,h-97,'#13123847');
      if(phone!==null){
        b.box(px-13,py-54,27,47,navy,ink,sky);b.sign(px,py-65,'PHONE',color);
        b.box(px-9,py-48,19,31,blue,ink,sky);
        b.r(px-6,py-44,12,6,phone?gold:foam);
        for(let k=0;k<3;k++)for(let j=0;j<3;j++)b.r(px+k*3,py-33+j*4,2,2,cream);
        b.r(px-7,py-33,4,12,ink);
        if(locked){for(let k=-12;k<=12;k+=5)b.r(px+k,py-39,2,29,ink);b.box(px-5,py-26,10,8,gold,ink);}
        for(const index of [4,5]){
          const [x,y]=points[index];
          b.box(x-11,y-23,23,13,navy,ink,stone);b.box(x-8,y-21,10,7,sky,ink,cream);
          b.line(x+4,y-23,x+10,y-32,ink);b.r(x+9,y-33,3,3,gold);
        }
        for(const p of walkers)FarmSixChange.draw(d,p.x,p.y,t,p.cart,p.face);
        b.sign(64,h-18,'DOWNTOWN',pine);
      }
    }
    return {w,h,points,leader,bounds,blocks,spawn:[px+49,py+17],revision:0,draw,
      walk:(x,y)=>x>=10&&x<w-10&&y>=112&&y<h-9&&a.walk(x,y)};
  }
  function street(unc,night,fall){
    const w=540,h=342,color=unc?navy:plum;
    const a=ground(w,h,color,night,fall),{r,box,f,e,line,text,sign,bricks,building,wall,lamp,tree}=a;
    a.road(182,unc?'FRANKLIN ST':'FIFTH ST');
    bricks(0,132,w,48);bricks(0,235,w,25);
    for(const [x,title,paint] of [[89,'RECORDS',sea],[208,'LUNCH',rust],[325,unc?'PRINTS':'BOARD SHOP',color],[436,'BOOKS',oak]]){
      box(x-46,52,93,87,paint,brown,stone);
      for(let i=0;i<4;i++){
        const left=x-36+20*i;
        box(left,60,13,22,navy,ink,cream);box(left+1,61,11,15,night?gold:sky,navy,cream);
        r(left+5,62,1,13,navy);r(left,69,12,2,navy);
      }
      for(const k of [-1,1]){
        box(x+26*k-13,99,25,32,navy,brown,cream);
        r(x+26*k-11,102,21,25,night?gold:'#75abc5');
        for(let j=0;j<4;j++)if(x===89){
          e(x+26*k+(j%2?4:-4),109+11*floor(j/2),5,5,ink);
          e(x+26*k+(j%2?4:-4),109+11*floor(j/2),2,2,[gold,cream,rust,foam][j]);
        }else{
          r(x+26*k+4*j-8,114-j,3,11+j,[rust,navy,cream,sea][j]);
        }
      }
      box(x-10,101,20,38,navy,ink,stone);box(x-7,104,14,19,sky,ink,cream);r(x+5,125,2,2,gold);
      for(let i=0;i<10;i++)box(x-45+9*i,95,10,9,i%2?cream:paint,brown);
      box(x-49,46,98,8,stone,brown,cream);sign(x,84,title,paint);wall(x-46,68,93,71);
    }
    for(const x of [21,152,264,502])lamp(x,158);
    if(unc){
      for(const x of [26,68,115,189,430,501])tree(x,280+noise(x,1)%34);
      building(326,320,127,'MOREHEAD','dome');
      e(197,303,37,13,oak);e(197,301,36,12,stone);e(197,301,31,10,cream);
      for(let i=0;i<18;i++){
        const k=i*Math.PI/9;
        line(197+round(22*cos(k)),301+round(7*sin(k)),197+round(28*cos(k)),301+round(9*sin(k)),brown);
      }
      f([[181,302],[201,274],[205,302]],sea);line(181,302,201,274,ink,2);
      line(201,274,205,302,navy,2);wall(174,292,48,15);sign(140,307,'SUNDIAL',color);
    }else{
      r(0,276,w,70,sea);r(0,286,w,55,'#46839d');
      for(let i=0;i<410;i++)r(noise(i,11)%w,276+noise(i,29)%64,2+i%8,1,i%3?sea:'#85c7ca');
      box(212,225,114,42,oak,brown,cream);
      for(let i=0;i<3;i++)r(215,245+i*7,108,2,clay);
      for(let i=0;i<6;i++){
        const x=220+i*19;line(x,226,x,208+Math.abs(i-2)*4,navy,2);
      }
      f([[206,222],[264,194],[331,222]],ink);f([[208,220],[264,194],[329,220]],sea);
      sign(269,217,'TOWN COMMON',color);wall(211,231,116,14);
      for(let i=0;i<9;i++){
        box(i*65,265,5,12,clay,oak,cream);
        if(i<8)line(i*65,267,i*65+65,267,oak,2);
      }
      wall(0,275,w,67);
      sign(438,252,'TAR RIVER',color);
    }
    return {w,h,blocks:a.blocks,bounds:{left:9,top:130,right:w-10,bottom:unc?h-11:266},draw(d,t){
      d.drawImage(a.d.canvas,0,0);
      const q=FarmPlacesArt.kit(d.canvas);
      if(!unc)for(let j=0;j<35;j++)q.r((16*j+t*13)%w,283+round(29+22*sin(j+t*.4)),7,1,foam);
      if(night)q.r(0,92,w,h-92,'#18144346');
    }};
  }

  function make(id,t){
    const unc=id.startsWith('chapel-'),campus=id.endsWith('campus'),year=yearOf(t),code=unc?'chapel':'ecu';
    const paired=id.replace(campus?'-campus':'-street',campus?'-street':'-campus');
    const fall=t.month>=8&&t.month<=10;
    const field=campus?build(code,'jason',year,t.night,fall):street(unc,t.night,fall);
    const {w,h,blocks,bounds:{left,top,right,bottom}}=field;
    const y=campus?382:206;
    const targets=[];
    function door(key,label,to,x,dir){
      const arrival={x:x+(dir==='left'?25:-25),y};
      targets.push({id:key,label,to,x,y,dir,arrival,kind:'portal',hitbox:{x:x-19,y:y-28,w:38,h:48}});
    }
    door('exit','Town junction','crossroads',24,'left');
    door(paired,names[paired],paired,w-25,'right');
    function spot(key,title,x,y,width=66,height=53){
      targets.push({kind:'look',id:key,carolinaCampus:id,label:title,x,y,
        hitbox:{x:x-width/2,y:y-height,w:width,h:height+6}});
    }
    if(campus){
      const actions=unc?['dining','stacks','union','green','pit']:['dining','stacks','sound','green','circle'];
      schools[code].stops.forEach((title,j)=>spot(actions[j],title,...field.points[j+1],j<3?97:50));
      if(unc)spot('well','Old Well',136,131,48);
      spot('board','Notice board',250,365,40,44);
    }else{
      spot('records','Record shop',89,154);spot('lunch','Lunch counter',208,154);
      spot('shop',unc?'Print shop':'Board shop',325,154);
      if(unc){
        spot('stars','Morehead Planetarium',326,321,132,98);
        spot('sundial','Sundial',197,319);
      }else{
        spot('music','Town Common',268,261,111,48);
        spot('river','Tar River',437,259,71,31);
      }
    }
    return {w,h,name:names[id],targets,blocks,spots:{},seats:[],spawn:targets[0].arrival,
      bounds:{x:left,y:top,w:right-left+1,h:bottom-top+1},
      paint(d,p,tick){
        field.draw(d,tick,null);
        const {box,r,sign,f}=FarmPlacesArt.kit(d.canvas);
        for(const [x,k,label] of [[25,-1,'JCT'],[w-26,1,campus?'TOWN':unc?'UNC':'ECU']]){
          sign(x,y-29,label,unc?navy:plum);
          f([[x+k*9,y],[x-k*5,y-6],[x-k*5,y+6]],cream);
        }
        if(campus){
          box(228,321,44,29,oak,brown,cream);
          for(let i=0;i<3;i++){
            box(231+13*i,325+i%2*4,12,16,i===1?sky:cream,navy);
            r(235+13*i,327+i%2*4,3,2,rust);
            for(let j=0;j<3;j++)r(234+13*i,331+j*3+i%2*4,6,1,navy);
          }
          r(231,350,3,9,brown);r(267,350,3,9,brown);
        }
      }};
  }

  const stories={
    susie:[
      ['I put three seashells on my desk the day I moved in. This morning one of them was on the floor.','How’d it get there?','It was halfway to the door when I found it. I’ve got to get that little guy back to the beach.'],
      ['I made a recording for marine biology. It’s mostly wind, I’m afraid.','Can I hear it?','Here. Wait for the gull. That little peep after it is the chick.'],
      ['My field notes are full of descriptions of the water. I forgot to write down which beach.','Do you remember?','Oh, sure. I could take you there blindfolded.'],
      ['I’ve got a car full of books and one more trip up the stairs.','What’s left?','A whole box of sand. You would not believe how much of it you bring home in your shoes.']
    ],
    judy:[
      ['You know what I didn’t think about when I picked pre-med?','What?','Eight in the morning. Every day.'],
      ['Will you cover the names on the left with your hand?','Like this?','Perfect. I know them in order. I want to see if I know them out of order.'],
      ['I’ve had my nose in this book since lunch. Is it still nice out?','Come see.','Give me a second to put a pencil in the page.'],
      ['I’m keeping the first page of my freshman notebook.','Why that one?','I wrote down how to get to class. I think I could get there with my eyes shut now.']
    ],
    'jeff-keller':[
      ['There’s a crack in the pavement by Wright. I can hear it before I get there.','How?','Four wheels. Two little clicks. I could tell you who’s coming by how far apart they are.'],
      ['I filmed a whole run and left the lens cap on.','What’d you get?','Thirty seconds of really good sound.'],
      ['Did you see the fountain? I used to meet people there.','Where do you meet them now?','Same spot. We still say “by the fountain.”'],
      ['You want to see my favorite part of this video?','Sure.','Right there. My friend in the background, jumping up before I even land it.']
    ]
  };
  function locals(id,t,local){
    const unc=id.startsWith('chapel-'),campus=id.endsWith('campus'),n=FarmDogs.day(t),m=t.minutes??720;
    if(m<420||m>=1320)return [];
    const list=[];
    function add(key,name,age,sex,preset,look,x,y,end,line){
      const p=local(key,name,age,sex,preset,{hat:0,glasses:0,facial:0,...look});
      list.push({...p,carolinaCampus:id,line,studentSeat:{x,y,path:[{x,y},{x:end,y}]}});
    }
    if(campus){
      add(id+'-singer','Robin',20,'Female',2,{hair:9,shirtColor:'#85658a'},278,169,325,[
        unc?'We’re practicing in the Pit. The steps are our seats.':'Sound check at Wright is in ten minutes.',
        'What are you playing?','Something we found at the record shop. There’s a copy in the library.']);
      add(id+'-reader','Ellis',21,'Male',4,{hair:5,shirtColor:navy},309,317,365,[
        'Have you seen the notice board? A record’s gone missing.','Where’s the board?','By the two lamps at the south end.']);
    }else{
      add(id+'-clerk','Jo',28,'Female',5,{shirtColor:sea},62,170,126,[
        'I’ve got a whole shelf of records I can’t sell.','Scratched?','No, they belong to the college. I’m hoping somebody comes by to claim one.']);
      add(id+'-kid','Drew',19,'Male',3,{shirtColor:plum},353,228,413,unc?
        ['I can see our dorm from here.','Which one?','The one with all the lights on. Nobody’s finished the reading.']:
        ['Want a good seat for the show?','Where?','Right by the river. You can see the stage twice.']);
    }
    // The same student heads into town at five, never on both maps.
    if(campus!==(m<1020))return list;
    for(const key of unc?['susie','judy']:['jeff-keller']){
      const study=FarmPeople.student(key,n);
      if(!study)continue;
      const term=yearOf(t)-study.start-Number(t.month<7),age=FarmPeople.age(key,n)??18+term;
      const style=key==='judy'?FarmStudents.friends.judy:key==='susie'?
        {hair:9,hairColor:'#70432d',shirt:0,shirtColor:'#fff2d1',pants:0,pantsColor:'#42698c'}:
        {hair:1,hairColor:'#251f27',facial:1,skin:'#e0ad8d',shirt:2,shirtColor:'#ad4539',pantsColor:'#30354d'};
      const [x,y,end]=campus?(unc?[109,231,182]:[319,243,388]):[182,166,239];
      add(key,FarmPeople.profile(key).first,age,unc?'Female':'Male',key==='susie'?'susie-older':unc?0:3,
        style,x,y,end,stories[key][term]);
      Object.assign(list.at(-1),{historyId:key,cardKey:key});
    }
    return list;
  }
  const leave=['Keep walking',()=>closeModal(),'leave'];
  function meet(p,t){
    const [line,question,reply]=p.line;
    const show=(s,actions)=>FarmPage.show(p.name,'<div class="life-speaker">'+avatar(p,'life-portrait')+
      FarmPage.text('“'+s+'”')+'</div>',[...actions,leave],'talk');
    return show(line,[[question,()=>show(reply,[]),'answer'],
      p.cardKey&&!FarmLife.visiting&&['Exchange cards',()=>FarmCards.exchange(p,p.carolinaCampus,t),'cards']]);
  }
  // A few seconds of a missing recording can be heard in the street and
  // at the library. Take the sound across town in either order.
  function play(root,notes,voice='guitar'){
    const m=FarmHomeMusic,part=m.piece(notes.length+2,.27,'The other side');
    notes.forEach((pitch,i)=>m.put(part,i,pitch,voice,2,.46));
    m.play(root,part,{external:true});
  }
  function lunch(title,year){
    const serve=(soup,milk)=>{
      const root=FarmPage.show(title,FarmPage.canvas(180,72,'Your lunch tray')+
        FarmPage.text((soup?'Tomato soup with crackers':'Grilled cheese, cut on the diagonal')+
          (milk?' and a carton of chocolate milk.':' and a glass of iced tea.')),
        [['Swap drinks',()=>serve(soup,!milk),'swap'],['Take the window seat',()=>FarmPage.scene(title,
          'Someone pushes a stack of books aside so you can sit down.',[leave]),'seat'],leave]);
      const {box,r,f,e,line}=FarmPlacesArt.kit(root.querySelector('canvas'));
      for(let i=0;i<6;i++)box(0,12*i,180,12,oak,brown,clay);
      box(17,6,146,60,blue,ink,sky);box(22,10,136,52,navy,ink,sky);
      e(68,39,38,21,shadow);e(68,37,38,21,cream);e(68,37,35,18,stone);
      if(soup){
        e(68,37,29,15,brick);e(68,35,24,11,clay);e(65,31,11,4,gold);
        for(const x of [30,40])box(x,28,10,14,cream,oak,stone);
      }else{
        for(let i=0;i<2;i++){
          const x=40+i*22,y=23+i*11;
          for(let k=3;k>=0;k--)f([[x,y+k],[x+36,y+k],[x+8,y+21+k]],k?gold:cream);
          line(x,y,x+35,y,clay,2);line(x,y,x+8,y+20,clay,2);
        }
      }
      if(milk){
        box(119,21,24,31,brown,ink,cream);box(119,26,24,15,cream,ink,stone);
        f([[119,21],[129,12],[140,12],[143,21]],cream);r(134,9,2,14,rust);
      }else{
        box(121,17,22,36,sky,ink,cream);r(124,24,16,26,oak);
        for(let k=0;k<3;k++)box(125+5*k,24+3*k,6,7,foam,sky,cream);
        e(141,21,6,6,gold);
      }
    };
    return FarmPage.scene(title,year<1990?'“Set your tray up here, honey. What’ll you have?”':'“Would you like soup or a sandwich?”',[
      ['Grilled cheese',()=>serve(false,true),'sandwich'],['Tomato soup',()=>serve(true,false),'soup'],leave]);
  }
  function stars(turn=0){
    const match=turn===2;
    const root=FarmPage.show('Morehead Planetarium',FarmPage.canvas(212,102,'The projected sky and three brass sight rings')+
      FarmPage.text(match?'Three stars in a row. The projector stops turning. “That’s the belt.”':
        'The projector is a little off. Can you bring the three stars into the brass rings?'),
      match?[['Start over',()=>stars(),'again'],leave]:
        [['Turn left',()=>stars((turn+7)%8),'left'],['Turn right',()=>stars((turn+1)%8),'right'],leave]);
    const {box,r,e,line}=FarmPlacesArt.kit(root.querySelector('canvas'));
    box(0,0,212,102,'#0c1229',ink,navy);
    for(let k=0;k<89;k++)r(noise(k,9)%211,noise(3,k)%92,1,1,k%3?blue:cream);
    for(let k=0;k<51;k++)e(6+4*k,80-k+noise(k,27)%22,1,1,'#6f93cf');
    function point(x,y,n){
      const a=(n-2)*Math.PI/4;
      return [round(106+x*cos(a)-y*sin(a)),round(51+x*sin(a)+y*cos(a))];
    }
    const belt=[[-22,17],[-8,11],[7,6]],shape=[[-34,-23],[9,-39],[7,6],[21,28],[-19,42],[-22,17],[-34,-23]];
    if(match)for(let j=1;j<shape.length;j++)line(...point(...shape[j-1],2),...point(...shape[j],2),blue);
    for(const p of belt){const [x,y]=point(...p,2);e(x,y,6,6,gold);e(x,y,5,5,ink);}
    for(const p of [...shape,...belt]){
      const [x,y]=point(...p,turn);r(x-2,y,5,1,cream);r(x,y-2,1,5,cream);
    }
    if(match)play(root,[4,7,12],'bell');
  }
  function use(o,t){
    const unc=o.carolinaCampus.startsWith('chapel-'),year=yearOf(t);
    const record=unc?'Polk Place':'The Tar River',library=unc?'Wilson':'Joyner';
    const song=unc?[2,5,7,9,5,7,2,0]:[7,5,7,2,10,7,5,2];
    const key='campus-record.'+(unc?'chapel':'ecu');
    const stage=FarmPage.get(key,0);
    const scene=(line,choices=[])=>FarmPage.scene(o.label,line,[...choices,leave]);
    function listen(){
      const root=scene(unc?'First a few guitar notes. Then a chair scrapes. Someone whispers, “Are we on?”':
        'Somebody drops a skateboard. There are two quick clicks, and a guitar comes in right on the beat.',
        [['Play it again',listen,'play']]);
      play(root,song);
    }
    switch(o.id){
      case 'board':
        if(stage===2)return scene('In the space where the notice was, somebody wrote “Found it. Thank you.”');
        return scene(stage===1?'One record to return to '+library+' Library.':'Missing from '+library+' Library • “'+record+'”. Someone saw a copy in the record shop in town.');
      case 'records':
        if(stage===2)return scene('“The library made us a copy. Do you want to hear it?”',[['Listen',listen,'play']]);
        if(stage===1)return scene('“You’ve got it. It goes back to '+library+' Library.”',[['Play side B',listen,'play']]);
        return scene('“I’ve got a record here with a library number on it. Are you going back to campus?”',[
          ['Look at the sleeve',()=>scene('“'+record+'” • Property of '+library+' Library.',[
            ['Take it back for them',()=>{FarmPage.set(key,1);scene('The clerk slides it into a paper bag. “Thanks. Keep it out of the sun.”',[['Play side B',listen,'play']]);},'take']]),'sleeve']]);
      case 'stacks':
        if(stage===1)return scene('“You found it! Did you listen to the other side?”',[
          ['Return the record',()=>{FarmPage.set(key,2);FarmLife.event(key,'Returned “'+record+'” to '+library+' Library.');listen();},'return']]);
        if(stage===2)return scene('“We keep it behind the desk now.”',[['Listen',listen,'play']]);
        return scene('There’s a card in the catalog for “'+record+'”. In pencil, someone has added “Try the record shop in town.”');
      case 'lunch':case 'dining':return lunch(o.label,year);
      case 'stars':return stars();
      case 'sundial':return scene(t.night?'Moonlight catches the edge of the dial. No shadow to read.':
        t.minutes<720?'The shadow is still on the west side.':'The shadow has crossed to the east.');
      case 'shop':return unc?scene('The printer holds up a damp page. “Mind looking for a typo?”',[
        ['Read the proof',()=>scene('TONIGHT AT THE PLANETARUIM',[
          ['The I and the U',()=>scene('“Oh, good catch. I was about to run off two hundred.”'),'correct']]),'proof']]):
        scene('A board on the counter has one wheel that barely turns.',[
          ['Spin the wheel',()=>scene('“Hear that? It’s a grain of sand.” The clerk taps it out and spins the wheel again.'),'spin']]);
      case 'river':return scene('A leaf turns three times in an eddy and slips downstream.');
      case 'music':case 'sound':return scene('A guitar player looks up. “Can you tell me if the people in back will hear this?”',[
        ['Stand at the back',()=>{const root=scene('The last chord hangs there a moment. You give him a thumbs-up.');play(root,song);},'sound']]);
      case 'well':return scene('A student fills a paper cup and steps aside.',[
        ['Take a drink',()=>{const root=scene('It takes a second for the cold water to come through.');play(root,[12,9,7],'cup');},'drink']]);
      case 'pit':return scene('Two students on the steps are passing a guitar back and forth.',[
        ['Sit down with them',()=>{const root=scene('They leave the last line for you to sing.');play(root,song);},'join']]);
      case 'green':return scene(unc?'A path cuts across Polk Place. The grass has grown back along both sides.':
        year<1996?'The long lawn is almost empty.':'A few students have taken shelter under the cupola.');
      case 'union':return scene(year<1990?'A hand-lettered flyer asks for someone with a station wagon. The band has a gig and no way to get the drums there.':
        'There’s a flyer for a show tonight. Every little strip of paper with the phone number on it is gone.');
      case 'circle':return scene(year<2007?'You can hear Wright Fountain over the traffic on Fifth Street.':
        year<2009?'Someone’s left a note on the barrier. “Meet me where the fountain used to be.”':
        'The names around Trustees Fountain go all the way around the wall.');
    }
  }
  return {has,build,make,locals,meet,use};
})();
