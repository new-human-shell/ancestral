/* The same school controller drives the halls, the lunch line and the
   walk between tables. Nothing in the lunch line accepts typed information. */
'use strict';
window.FarmSixLunch=(()=>{
  const {floor,round,sin}=Math;
  const ink='#19192e',navy='#21345a',ocean='#23587b',blue='#4c91b8',sky='#87cce1',ice='#d6efee',
    white='#fff6da',gold='#ffca60',brown='#693d39',oak='#aa6343',honey='#d69551',steel='#586683',
    silver='#9baec2',teal='#348784',red='#c94743',brick='#914b3f',shadow='#1f204a42';
  const cash=n=>'$'+(n/100).toFixed(2);
  function room(width,height,spawn){
    const canvas=Object.assign(document.createElement('canvas'),{width,height});
    const art=FarmPlacesArt.kit(canvas),mask=new Uint8Array(width*height);
    const points=[],stops=[];
    function block(x,y,w,h){
      for(let j=Math.max(0,y-1);j<Math.min(height,y+h+1);j++)
        mask.fill(1,j*width+Math.max(0,x-2),j*width+Math.min(width,x+w+2));
    }
    function point(x,y,tag,name){
      const i=points.length;
      points.push([x,y]);stops.push({i,tag,name,type:'talk'});return points[i];
    }
    const area={w:width,h:height,points,spawn,walk(x,y){return !mask[round(y)*width+round(x)];},
      draw(d){d.drawImage(canvas,0,0);}};
    block(0,0,width,80);block(0,0,10,height);block(width-10,0,10,height);
    block(0,height-11,width,11);
    return {area,art,stops,point,block};
  }
  function tiles(a,grise){
    const {w,h,box,r}=a;
    const colors=grise?['#cabb9f','#eadabb']:['#b0c4ce','#cddad2'];
    r(0,0,w,h,navy);
    for(let y=72;y<h-8;y+=14)for(let x=8;x<w-10;x+=14){
      const c=colors[(x+y)%28?0:1];
      r(x,y,14,14,'#92a3ac');r(x,y,13,13,c);r(x,y,12,1,'#ffffff40');
      if((x+2*y)%9===1)r(x+4,y+5,5,2,'#553a4522');
    }
    for(let y=0;y<76;y+=6){
      const band=y===48||y>65;
      for(let x=(y%12?0:-6);x<w;x+=13){
        r(x,y,13,6,band?ocean:'#afb6b3');
        r(x,y,12,5,band?navy:grise?'#e2d3aa':'#e7ebda');
      }
    }
    for(const x of [1,w-10])box(x,1,10,h-1,steel,ink,silver);
    for(const y of [75,h-11])box(0,y,w,11,navy,ink,ice);
    for(let i=0;i<6;i++)r(10,83+i,w-20,1,'#24244b21');
    if(!grise)for(const y of [116,h-69]){
      r(10,y,w-20,8,ocean);r(10,y+8,w-20,3,blue);r(10,y+11,w-20,1,ice);
      for(let x=9;x<w-18;x+=13)for(let i=0;i<13;i++)r(x+i,y+3+2*sin(i*6.28/13),1,2,sky);
    }
  }
  function glass(a,x,y,n){
    const {r,box,e}=a;
    box(x-2,y-2,18*n+6,46,navy,ink,white);
    for(let i=0;i<n;i++){
      const u=x+i*18;
      box(u,y,20,42,sky,navy,ice);r(u+2,y+17,16,18,'#99c5ac');
      for(let j=0;j<3;j++)e(u+3+5*j,y+22+3*sin(i+j),4,6,j===1?'#609d7c':'#468e74');
      r(u+2,y+27,16,13,blue);r(u+4,y+3,3,34,'#ffffff48');r(u+1,y+23,18,2,ice);
    }
    box(x-4,y+41,18*n+10,5,steel,navy,white);
  }
  function doors(a,x){
    const {r,box}=a;
    box(x-27,19,54,65,navy,ink,silver);
    for(const u of [x-24,x]){
      box(u,22,24,60,ocean,navy,ice);box(u+3,26,18,40,blue,navy,sky);
      r(u+5,28,14,21,sky);r(u+7,28,3,33,'#ffffff70');r(u+2,60,20,3,ice);
    }
    for(const u of [x-37,x+26]){
      box(u,8,11,76,brick,brown,honey);
      for(let y=11;y<81;y+=5){r(u,y,10,1,honey);r(u+3+y%2*3,y,1,5,brown);}
      box(u-1,77,13,8,steel,navy,silver);
    }
  }
  function table(a,x,y,n=52){
    const {r,e,box}=a;
    e(x+n/2,y+4,n/2+5,7,shadow);
    for(const u of [x+3,x+n-6])box(u,y-11,5,16,silver,navy,ice);
    for(const v of [y-19,y-1]){
      box(x-2,v,n+4,6,ocean,navy,sky);
      for(let i=1;i<n;i+=13)r(x+i,v+1,1,4,blue);
    }
    box(x,y-16,n,17,steel,navy,white);box(x,y-17,n,15,'#ce9967',brown,white);
    for(let u=x+3;u<x+n-7;u+=7)r(u,y-15,1,12,'#8b5c412f');
    box(x+n/2-4,y-18,9,8,silver,navy,white);r(x+n/2-2,y-17,5,3,ice);
  }
  function tray(a,x,y,pizza,milk,empty=false){
    const {r,box,e,f}=a;
    box(x,y,35,20,blue,navy,ice);box(x+2,y+2,20,16,sky,ocean,ice);
    for(const v of [y+2,y+10])box(x+23,v,10,8,sky,ocean,ice);
    if(pizza){
      box(x+3,y+4,18,12,honey,brown,white);
      r(x+5,y+5,14,9,red);r(x+6,y+5,13,8,gold);
      for(const [u,v] of [[8,7],[16,7],[12,11],[18,12]])e(x+u,y+v,1,1,red);
    }
    if(milk){
      box(x+23,y,10,14,brown,ink,white);
      f([[x+23,y],[x+25,y-4],[x+30,y-4],[x+33,y]],white);
      f([[x+29,y],[x+30,y-4],[x+33,y]],honey);
      r(x+25,y-5,6,1,brown);r(x+30,y+1,2,12,oak);
      r(x+24,y+2,6,7,white);r(x+24,y+11,6,1,gold);
      e(x+27,y+5,2,2,oak);r(x+27,y+3,1,1,white);
    }
    if(empty)for(let j=0;j<4;j++)r(x+5+4*j,y+7+j*5%8,2,1,oak);
  }
  function board(a,x,y,text,w=66){
    a.box(x-w/2,y,w,14,navy,ink,white);a.text(x,y+5,text,white);
  }
  function mat(a,x,y,name,accent=navy){
    a.box(x-24,y-8,49,16,accent,ink,sky);a.text(x,y-3,name,white);
  }
  function hall(){
    const place=room(460,336,[228,274]),{art:a,point,block}=place;
    const {box,r,line,text,e}=a;
    tiles(a,false);
    for(const x of [16,326])glass(a,x,16,6);
    doors(a,228);
    board(a,228,7,'JOHN T HOGGARD',84);
    for(const x of [139,274]){
      for(let i=0;i<3;i++)box(x+i*13,34,13,48,blue,navy,sky);
      for(const k of [2,15,28]){
        for(let j=0;j<3;j++)r(x+k,38+j*3,9,1,navy);
        r(x+k+7,59,2,5,ice);
      }
    }
    point(228,96,'office','Office');mat(a,228,96,'OFFICE');
    // Cutaway classrooms open onto a wide central hall. The gaps match
    // the mask so even the last person in line can turn into the room.
    for(const x of [11,293]){
      const right=x>100;
      const c=right?'#334869':'#255349';
      box(x,154,156,25,c,navy,white);r(x,178,156,4,brown);
      block(x,157,155,23);
      if(!right){
        text(x+62,160,'ROOM 112',white);text(x+65,169,'RETURN YOUR BOOKS',ice);
        r(x+21,175,11,2,white);r(x+95,174,15,3,honey);
      }else{
        for(let i=0;i<7;i++){
          const u=x+12+18*i;
          box(u,159,12,6,gold,brown,white);e(u+5,165,5,3,gold);
          r(u+4,165,3,8,gold);r(u+2,172,8,2,honey);
        }
        box(x+5,156,143,20,'#a1ffed30',ocean,silver);
      }
      for(let j=0;j<2;j++)for(let i=0;i<3;i++){
        const u=x+12+i*49,v=232+j*47;
        if(right&&i===0)continue;
        box(u+3,v-1,20,9,ocean,navy,sky);r(u+4,v-9,3,12,navy);r(u+18,v-9,3,12,navy);
        box(u,v-14,26,14,honey,brown,white);box(u+6,v-12,10,9,white,oak);
        r(u+8,v-9,6,1,silver);r(u+8,v-7,6,1,silver);
        block(u,v-11,26,17);
      }
    }
    point(82,196,'books','Blackboard');point(364,196,'trophy','Trophies');
    for(const [x,y,title] of [[46,96,'CAFE'],[228,303,'EXIT']])mat(a,x,y,title);
    point(46,96,'lunch','Cafeteria');point(228,303,'exit','Outside');
    board(a,46,63,'CAFETERIA');board(a,367,62,'2005');
    e(228,192,36,32,navy);e(228,192,33,29,ice);e(228,192,30,26,ocean);
    for(const k of [-1,1])line(229,210,229+k*16,174,white,5);
    line(185,142,185,289,blue,3);line(269,142,269,289,blue,3);
    board(a,227,148,'VIKINGS');
    for(const [x,name] of [[145,'ROOM 112'],[314,'AWARDS']])board(a,x,146,name,55);
    for(const [x,n] of [[154,1],[292,-1]]){
      box(x-3,206,7,11,brick,brown,honey);
      a.f([[x-5,211],[x-15,174],[x+13,186],[x+7,211]],'#276452');
      for(let i=0;i<6;i++)line(x,209,x+n*(7-i*3),179+i*4,'#67ab71',2);
      block(x-5,210,12,9);
    }
    board(a,226,259,'MAIN HALL');
    return place;
  }

  function cafeteria(grise){
    const place=room(392,304,[196,248]),{art:a,point,block,area}=place;
    const {r,box,text,f}=a;
    tiles(a,grise);
    const cook=FarmSprites.create({...AvatarMaker.preset(0,'Female'),hair:grise?8:3,hairColor:grise?'#5a3736':'#272536',
      glasses:1,shirtColor:grise?'#357c83':'#bb6e59',hat:0,pantsColor:'#355373',visualAge:45},0,45);
    for(const x of [17,291])glass(a,x,11,4);
    const c=grise?navy:brown;
    for(let i=0;i<9;i++){
      r(98,9+i*7,195,7,i%2?c:grise?ocean:oak);
      r(98,10+i*7,195,1,'#fff5da35');
    }
    board(a,196,9,grise?'KNIGHTS CAFE':'VIKING VOYAGE CAFE',110);
    // Register, heat lamps and the square-cut pizza behind the sneeze guard.
    for(const x of [124,145,238,260]){
      r(x,22,2,11,ink);f([[x-4,30],[x+6,30],[x+9,36],[x-7,36]],red);r(x-6,36,15,2,gold);
      f([[x-5,38],[x+6,38],[x+14,55],[x-12,55]],'#ffe08660');
    }
    a.d.drawImage(cook.frame('down',0),184,31);
    box(98,55,196,27,steel,navy,white);box(96,51,199,13,silver,navy,ice);
    for(const x of [107,145,234]){
      box(x,52,31,10,oak,brown,gold);r(x+2,53,27,7,gold);
      for(let i=0;i<5;i++)r(x+3+5*i,54+i%2*3,2,2,red);
      for(let i=1;i<3;i++)r(x+i*10,52,1,10,brown);
    }
    for(const x of [102,178,224,287])r(x,42,2,19,navy);
    for(const x of [102,224])box(x,42,x===102?78:65,9,'#c0fff74a',blue,white);
    box(183,48,23,15,'#f8deb0',navy,white);box(186,51,17,7,ink,navy);text(194,52,'1.75',gold);
    for(let j=0;j<3;j++)r(272,50+j*4,13,4,j%2?sky:blue);
    board(a,194,66,'LUNCH LINE');
    point(194,95,'register','Lunch line');
    for(const x of [45,132,260,347])for(const y of [159,228]){
      const u=x-26;
      table(a,u,y);block(u,y-14,52,19);
      if((y===159)===(x<196))tray(a,u+1,y-19,true,true);
    }
    point(161,178,'sit','Sit down');mat(a,196,274,'EXIT');point(196,274,'exit','Outside');
    board(a,134,166,'SIT',28);
    if(!grise){
      mat(a,65,274,'HALL');point(65,274,'hall','Main hall');
      mat(a,324,274,'THE PIT');point(324,274,'pit','Lunch outside');
    }else{
      const frances=FarmSprites.create({...AvatarMaker.preset(0,'Female'),hair:10,hairColor:'#695657',
        glasses:1,shirtColor:'#f7ecda',hat:0,pantsColor:'#355373',visualAge:50},0,50);
      const feet=point(119,193,'frances','Frances');
      const draw=area.draw;
      let x=feet[0],dir=1;
      place.step=dt=>{
        x+=dt*dir*9;
        if(x>338||x<55){x=Math.max(55,Math.min(338,x));dir=-dir;}
        feet[0]=round(x);
      };
      area.draw=(d,t)=>{
        draw(d);
        const u=feet[0],v=feet[1];
        const {box,r,e}=FarmPlacesArt.kit(d.canvas);
        e(u+dir*8,v,21,3,shadow);
        d.drawImage(frances.frame(dir>0?'right':'left',1+floor(t*5)%4),u-12,v-31);
        box(u-5,v-32,11,5,white,steel,ice);r(u-3,v-34,8,3,white);
        const z=u+dir*16;
        box(z-7,v-16,15,15,teal,navy,'#8af5cc');
        box(z-9,v-18,19,4,navy,ink,silver);
        for(const j of [-4,5]){r(z+j,v-13,1,9,ocean);e(z+j,v-1,2,2,ink);}
        r(z-4,v-14,2,11,'#87d8c8');
        r(u+(dir>0?3:-10),v-16,8,2,white);
        if(t%6<2.15)board(FarmPlacesArt.kit(d.canvas),u,v-51,'BEEP BEEP BEEP.',78);
      };
    }
    return place;
  }
  function start({controls,deck,save,leave,button,heading,score,fx,cast,state:s},entry){
    const grise=entry==='middle',rooms={};
    let walk,place,active=null,mode='',where='',clock=0,closed=false,padX=0,padY=0;
    const held=new Map();
    s.purse??=175;
    const food=()=>s.pizza||s.milk;
    const order=()=>[s.pizza?'Pizza':'',s.milk?'Chocolate milk':''].filter(Boolean).join(' + ');
    function stop(){
      held.clear();padX=padY=0;walk?.stop();
    }
    function reset(next){
      stop();deck.hide();mode=next;
      controls.replaceChildren();controls.scrollTop=0;
    }
    function exit(){
      if(closed)return;
      reset('exit');closed=true;save();leave();
    }
    function prompt(){
      const item=place.stops[active];
      return item?'A  '+item.name:'X  Map    Y  Tray';
    }
    function steer(x=padX,y=padY){
      if(mode!=='walk'||closed)return;
      padX=x;padY=y;
      for(const key of held.values()){
        if(key==='left'||key==='right')x=key==='left'?-1:1;
        else y=key==='up'?-1:1;
      }
      walk.direction(x,y);
    }
    function resume(){
      if(closed)return;
      if(where==='picnic')return exit();
      reset('walk');heading(where==='hall'?'Hoggard High':'Cafeteria',where==='hall'?'Main hall':grise?'Roland Grise':'Viking Voyage');
      deck.show({dir:steer,prompt,press,step:walk.step});
    }
    function choose(title,line,choices,frame='dialogue'){
      reset(frame);
      const h=document.createElement('h3'),p=document.createElement('p'),row=document.createElement('div');
      h.textContent=title;p.textContent=line;row.className='six-row';controls.append(h,p,row);
      for(const [i,[label,fn,key]] of choices.entries()){
        const b=button(row,label,()=>{if(!closed)fn();},i===0?'six-primary':'');
        b.dataset.lunch=key||'next';
      }
    }
    function tell(title,line,then=resume){
      choose(title,line,[[then===resume?'Back':'Next',then]]);
    }
    function load(id){
      where=id;active=null;
      if(id==='picnic'){
        // Seat guests around the actual benches. The ordinary walking
        // formation puts two friends on the tabletop of the adjacent bench.
        const grounds=FarmSixPlaces.get(3),group=cast();
        const seats=[['mandi',53,262],['jarrod',92,263],['ramya',121,265],
          ['mei',152,283],['judy',155,306],['gpt',93,313],['luna',70,304]];
        const area={...grounds,classmates:[],spawn:[90,286],draw(d,t){
          grounds.draw(d,t);
          for(const [who,x,y] of seats)if(group.includes(who)){
            const look=who==='mandi'||who==='judy'?'high':'plain';
            const face=x>105?'left':x<80?'right':y>286?'up':'down';
            FarmSixArt.draw(d,who,x,y,t,{look,face,pose:who==='gpt'?'sit':'idle'});
          }
          if(food())tray(FarmPlacesArt.kit(d.canvas),104,281,s.pizza,s.milk);
        }};
        place={area,stops:[]};
      }else place=rooms[id]??=id==='hall'?hall():cafeteria(grise);
      const {area,stops}=place;
      walk=FarmSixWalk.create({index:9,area,x:area.spawn[0],y:area.spawn[1],cast:id==='picnic'?()=>['jason']:cast,
        points:()=>stops,trigger,nearby(i){active=i;deck.update();}});
      if(id==='picnic'){heading('The pit','Hoggard High');sit();}
      else resume();
    }
    function sit(){
      const outdoors=where==='picnic';
      if(!food()){
        if(s.ate)return tell('Jarrod','You gonna sit here till the bell?');
        choose(outdoors?'The pit':'Lunch table',outdoors?'The lunch line’s up the stairs.':'The lunch line’s by the register.',
          outdoors?[['Go inside',()=>load('high'),'inside'],['Back',exit,'back']]:[['Back',resume,'back']]);
        return;
      }
      choose(outdoors?'The pit':'Lunch table',order(),[
        ['Eat lunch',()=>{
          const bonus=!s.ate;s.ate=true;s.milk=s.pizza=false;save();fx('find');
          choose('Lunch',bonus?'The party gets one extra snack in battle.':'Back to class.',[['Back',resume,'back']],'clear');
        },'eat'],['Keep it',resume,'back']
      ],'meal');
    }
    function buy(pizza,milk){
      const cost=(pizza?150:0)+(milk?25:0);
      if(cost>s.purse||pizza&&s.pizza||milk&&s.milk)return;
      s.purse-=cost;s.pizza||=pizza;s.milk||=milk;
      save();fx('find');
      choose(order(),grise?'There’s a seat by the center aisle.':'There’s a table downstairs in the pit.',[
        ['Take tray',resume,'back'],...(grise?[]:[['Eat outside',()=>load('picnic'),'picnic']])
      ],'meal');
    }
    function counter(){
      const choices=[];
      if(s.purse>=175)choices.push(['Both  $1.75',()=>buy(true,true),'both']);
      if(s.purse>=150&&!s.pizza)choices.push(['Pizza  $1.50',()=>buy(true,false),'pizza']);
      if(s.purse>=25&&!s.milk)choices.push(['Chocolate milk  25¢',()=>buy(false,true),'milk']);
      if(!choices.length)return tell('Cashier',food()?'You’ve got your tray, honey.':'See you tomorrow.');
      choices.push(['Back',resume,'back']);
      choose('Cash   '+cash(s.purse),'What can I get you?',choices);
    }
    function register(){
      if(grise||s.cash)return counter();
      tell('Cashier','Social Security number?',()=>{
        tell('Jason','For a slice of pizza?',()=>{
          tell('Cashier','I have to look up your account.',()=>{
            choose('Jarrod','Dude, just pay cash.',[
              ['Pay cash',()=>{s.cash=true;save();counter();},'cash'],['Forget it',resume,'back']
            ]);
          });
        });
      });
    }
    function trigger(i){
      if(mode!=='walk'||closed)return;
      switch(place.stops[i]?.tag){
        case 'exit':return exit();
        case 'register':return register();
        case 'frances':return tell('Frances','Beep beep beep.');
        case 'sit':return sit();
        case 'pit':return load('picnic');
        case 'lunch':return load('high');
        case 'hall':return load('hall');
        case 'office':return tell('Main office','Lunch is down the hall to your left.');
        case 'books':return tell('Room 112','All textbooks due Friday.');
        case 'trophy':return tell('Vikings','Hoggard 14. Visitors 7.');
      }
    }
    function details(map=false){
      if(where==='picnic')return exit();
      const hall=where==='hall';
      const tip=hall?'The cafeteria is on the left. The front doors are south.':
        'Go north to the register. Sit at the table on the left of the center aisle.';
      choose(map?'You’re blue':food()?order():'Lunch money   '+cash(s.purse),tip,[
        ['Back',resume,'back'],[map?'Tray':'Map',()=>details(!map),'toggle'],['Outside',exit,'exit']
      ],map?'map':food()?'meal':'dialogue');
    }
    function press(id){
      if(closed||mode!=='walk')return;
      if(id==='action'){
        if(active!==null)trigger(active);else details();
      }else if(id==='cancel')stop();
      else details(id==='homes'||id==='zr');
    }
    function input(key,source=key){
      if(mode!=='walk'){
        if(key==='back'){resume();return true;}
        return false;
      }
      if(key==='ok')press('action');
      else if(key==='back')details();
      else{held.set(source,key);steer();}
      return true;
    }
    function draw(d,t,play){
      if(closed)return;
      const dt=Math.min(.1,Math.max(0,t-clock));clock=t;
      if(mode==='map'){
        const target=place.stops.find(q=>q.tag===(where==='hall'?'lunch':food()?'sit':'register'));
        walk.overview(d,t,target?.i);return;
      }
      const live=play&&mode==='walk';
      if(live)place.step?.(dt);
      walk.draw(d,t,dt,live);
      if(mode==='meal'||mode==='clear'){
        const a=FarmPlacesArt.kit(d.canvas);
        d.save();d.translate(106,124+(d.canvas.height-216)/2);d.scale(4,4);
        tray(a,0,0,s.pizza,s.milk,mode==='clear');d.restore();
      }
    }
    score.cue('table');
    load(entry);
    return {draw,input,idle:stop,up:key=>{if(held.delete(key))steer();},
      tap(x,y){if(mode==='walk')walk.tap(x,y);else if(mode==='map')resume();},
      stop(){closed=true;stop();}};
  }
  const visit=entry=>({start:options=>start(options,entry)});
  return {middle:visit('middle'),high:visit('high'),hall:visit('hall'),picnic:visit('picnic')};
})();
