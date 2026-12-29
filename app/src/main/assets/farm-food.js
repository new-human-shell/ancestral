/* Three independent counters on the same Wilmington sidewalk. */
'use strict';
window.FarmFood=(()=>{
  const ink='#412532',cream='#fff2d1',gold='#ffca38',red='#d6323f',oak='#995037',blue='#256184';
  const shops={
    'food-star':{x:260,tint:'#c92638',edge:'#782330',trim:'#ffe4b0',tag:'Yellow star',clerk:'Dotty',main:'Six Dollar Burger',side:'Seasoned curls',slogan:'SIX DOLLAR BURGER',line:'It’s still four dollars. I’ve been guarding that decimal point for years.'},
    'food-fries':{x:94,tint:'#f04a33',edge:'#af292e',trim:'#ffce37',tag:'Golden fries',clerk:'Lou',main:'Double pickle melt',side:'Shoestring fries',slogan:'HOT FRIES',line:'The little fries in the bottom of the bag belong to whoever carried it.'},
    'food-crown':{x:426,tint:'#e9792f',edge:'#274877',trim:'#ffe58e',tag:'The crown',clerk:'Bev',main:'Backyard flame burger',side:'Onion rings',slogan:'OFF THE GRILL',line:'The rings are cut by hand. The crowns are cut by my nephew.'}
  };
  const has=id=>id==='food-row'||Object.hasOwn(shops,id);
  const logo=(a,id,x,y)=>{
    const {r,f,e,line}=a;
    if(id==='food-star'){
      const star=[[0,-10],[3,-3],[11,-3],[5,2],[7,10],[0,6],[-7,10],[-5,2],[-11,-3],[-3,-3]];
      for(const [off,c] of [[2,'#942734'],[0,gold]])f(star.map(([u,v])=>[x+u,y+v+off]),c);
      line(x-1,y-6,x-4,y,cream);r(x-6,y-2,4,1,cream);
    }else if(id==='food-fries'){
      for(let i=0;i<5;i++){
        const u=x-6+i*3,v=y-8-(i%3)*2;
        line(u,v,u+Math.sign(x-u)*2,y+4,gold,3);r(u,v,2,2,cream);
      }
      f([[x-9,y-1],[x,y+2],[x+10,y-1],[x+7,y+10],[x-6,y+10]],'#9c2333');
      line(x-6,y+3,x,y+5,cream);line(x,y+5,x+6,y+3,cream);
    }else{
      f([[x-11,y-6],[x-5,y],[x,y-8],[x+5,y],[x+11,y-6],[x+7,y+6],[x-7,y+6]],gold);
      for(const j of [-1,0,1])e(x+j*10,y+(j?-6:-8),2,2,cream);
      r(x-7,y+7,15,2,cream);e(x,y+2,2,2,red);
    }
  };
  function word(a,x,y){
    // Hand-lettered script with a connected pair of o's and a long underline.
    const strokes=[[[0,12],[3,12],[8,1],[16,0],[18,1]],[[3,6],[12,5]],[[1,3],[6,1]],
      [[10,10],[13,6],[17,6],[18,9],[15,12],[11,12],[10,10]],[[17,7],[22,7],[19,10],[20,12],[24,12],[27,9],[26,6],[22,6]],
      [[27,7],[32,7],[28,10],[29,12],[33,12],[41,0],[39,0],[34,11],[36,12],[42,9]],[[7,16],[29,14],[39,14]]];
    for(const [dy,c] of [[1,'#862638'],[0,'#fffef4']])for(const path of strokes)
      for(let i=1;i<path.length;i++){const [u,v]=path[i-1],[b,d]=path[i];a.line(x+u,y+v+dy,x+b,y+d+dy,c,2);}
  }
  function brand(a,id,x,y){
    const s=shops[id];
    a.box(x-42,y-14,85,29,id==='food-crown'?s.edge:s.tint,ink,s.trim);
    logo(a,id,x-26,y-1);
    if(id==='food-star')word(a,x-11,y-9);
    else a.text(x+11,y-6,'FOOD',id==='food-fries'?gold:cream,2);
  }
  function sign(a,n){
    a.box(14,128,5,27,oak);a.box(1,119,48,19,red,ink,cream);
    a.text(32,126,'FOOD');a.f([[4,128],[13,122],[13,134]],gold);a.r(11,126,7,4,gold);
    const x=14+Math.round(Math.sin(n*3)*2);a.f([[x-6,149],[x+1,144],[x+1,154]],cream);a.r(x,148,11,3,cream);
  }
  function cup(a,x,y){
    a.f([[x-6,y-13],[x+7,y-13],[x+5,y],[x-4,y]],ink);
    a.f([[x-5,y-12],[x+6,y-12],[x+4,y-1],[x-3,y-1]],'#ba531d');
    a.r(x-2,y-10,2,7,'#ed9832');a.r(x+1,y-10,3,2,'#ffe6a1');
    a.r(x-6,y-14,13,2,cream);a.line(x+1,y-14,x+3,y-20,red,2);a.e(x-4,y-13,3,3,gold);a.e(x-4,y-13,2,2,cream);
  }
  function burger(a,x,y){
    a.e(x,y-7,13,8,ink);a.e(x,y-8,12,7,'#e89a35');
    for(let i=0;i<6;i++)a.r(x-8+i*3,y-12+i%2,2,1,cream);
    a.r(x-12,y-8,25,3,'#6aaa38');a.r(x-11,y-6,24,2,'#c32c2d');a.r(x-12,y-4,25,4,ink);
    a.f([[x-9,y-5],[x+11,y-5],[x+5,y-1]],gold);a.r(x-10,y,21,3,'#f3b149');
  }
  function front(a,id,night){
    const {x,tint,edge,trim}=shops[id],{r,e,f,box}=a;
    e(x,121,75,9,'#332e3f55');
    box(x-64,51,128,67,trim,ink,cream);
    for(let i=0;i<12;i++)r(x-62,56+i*5,124,1,'#88422b45');
    if(id==='food-crown'){
      box(x-66,38,132,24,edge);for(let i=0;i<7;i++)box(x-65+20*i,31,11,12,edge,ink,trim);
    }else if(id==='food-fries'){
      box(x-69,43,138,17,tint);for(let j=-2;j<=2;j++)box(x+j*10-5,23+3*Math.abs(j),8,25,gold,oak,cream);
    }else{
      f([[x-73,57],[x-48,32],[x+48,32],[x+73,57]],ink);
      f([[x-70,55],[x-47,34],[x+47,34],[x+70,55]],tint);
      for(let i=-4;i<=4;i++)a.line(x+i*11,34,x+i*15,55,edge);
    }
    for(const j of [-1,1]){
      const u=x+j*40;
      box(u-19,66,39,35,edge,ink,trim);box(u-16,69,33,28,night?'#ffc56b':'#80cfd5');
      for(let i=0;i<3;i++)a.line(u-13+i,83,u-5+i,72,'#fff7d3aa');
      r(u-14,90,29,4,tint);r(u-2,70,3,26,edge);a.flowers(u-14,109,8);
    }
    box(x-13,70,27,49,edge,ink,cream);box(x-9,74,19,39,night?gold:'#539699');r(x+5,94,2,6,cream);
    for(let i=0;i<2;i++)box(x-15-i*3,116+i*4,31+i*6,5,'#d49769',ink,cream);
    for(let i=0;i<13;i++){
      const col=i%2?trim:tint;box(x-65+i*10,54,11,15,col,edge,cream);e(x-60+i*10,68,5,3,col);
    }
    brand(a,id,x,41);
    for(const j of [-1,1]){r(x+j*63-2,64,4,47,edge);box(x+j*63-4,69,9,10,gold,ink,cream);}
  }
  function row(a,t){
    const {r,e,box,stamp,flowers}=a;
    a.meadow(58,t.night);a.lane(260,147,260,270,16);a.lane(324,147,324,270,16);
    for(let x=0;x<540;x+=20)stamp('tree',x,62+x%17,1);
    for(const s of Object.values(shops))a.lane(s.x,113,s.x,154,13);
    a.lane(0,152,520,152,23);
    for(let x=10;x<514;x+=32)flowers(x,181,6);
    for(let x=12;x<=508;x+=29)if(Math.abs(x-260)>30&&Math.abs(x-324)>25)stamp('fence',x,236);
    for(const x of [13,176,342,507])stamp('tree',x,120);
    for(const id of Object.keys(shops))front(a,id,t.night);
    for(const x of [91,429]){
      a.table(x,222,57);cup(a,x-10,206);burger(a,x+7,202);
      box(x-2,182,4,22,oak);e(x,183,32,7,ink);e(x,181,32,7,'#dc5441');e(x,178,21,6,cream);e(x,174,8,4,red);
    }
    for(const x of [22,159,369,500])stamp('tree',x,247,1);
    a.sign(260,231,'SIDE STREET',blue);
    box(296,222,56,22,blue,ink,gold);
    a.text(324,226,'PINE VALLEY');a.text(324,235,'LIBRARY',cream);
    a.f([[320,246],[328,246],[324,250]],cream);
    a.sign(496,148,'MALL',blue);
    a.sign(26,148,'DOWNTOWN',blue);a.f([[16,152],[8,156],[16,160]],cream);r(16,155,12,3,cream);
    a.f([[504,152],[512,156],[504,160]],cream);r(492,155,13,3,cream);
    if(t.night)r(0,0,a.w,a.h,'#17204655');
  }
  function inside(a,id,t){
    const {tint,edge,trim,slogan}=shops[id],{r,e,box}=a;
    a.room(trim,'#fbaf70',0,78);
    for(let y=79;y<232;y+=10)for(let x=10;x<302;x+=10)r(x,y,10,10,(x+y)%20===9?'#fae1ad':'#dfb794');
    for(const x of [20,242])a.window(x,21,50,47,t.night);
    brand(a,id,156,28);box(91,46,130,19,edge,ink,cream);a.text(156,53,slogan);
    for(const x of [83,228]){r(x,7,1,24,ink);e(x,33,7,5,edge);e(x,36,6,2,gold);}
    for(const x of [39,272]){
      box(x-23,108,47,35,tint,ink,cream);for(let j=0;j<5;j++)r(x-20+9*j,111,2,23,edge);
      a.table(x,161,49);cup(a,x-9,142);burger(a,x+9,140);
      box(x-23,153,47,20,tint,ink,trim);r(x-20,168,41,2,edge);
    }
    box(85,78,142,33,tint,ink,trim);box(81,75,150,13,cream,ink,trim);r(90,104,132,3,edge);
    box(139,66,34,18,ink,oak);a.text(156,72,'ORDER',gold);burger(a,110,79);cup(a,200,82);
    a.rug(124,201,64,25,[edge,tint,trim]);box(143,207,27,13,edge,ink,trim);a.text(156,211,'OUT',cream);
    for(const x of [43,270])stampPot(a,x,218);
    function stampPot(a,x,y){a.box(x-10,y-10,21,11,oak);for(let j=-2;j<=2;j++)e(x+4*j,y-15+Math.abs(j*2),6,8,j%2?'#26714b':'#6aa53d');}
  }
  function make(id,t){
    const outdoor=id==='food-row',w=outdoor?520:312,h=outdoor?256:240;
    const blocks=[],targets=[],seats=[],floor=document.createElement('canvas');
    floor.width=w;floor.height=h;
    const a=FarmPlacesArt.kit(floor);
    const spawn={x:w/2,y:h-52};
    targets.push({kind:'portal',id:'exit',to:outdoor?'neighbor-street':'food-row',label:outdoor?'Side street':'Back outside',
      x:w/2,y:h-18,dir:'down',arrival:spawn,hitbox:{x:w/2-39,y:h-36,w:78,h:34}});
    if(outdoor){
      row(a,t);
      targets.push({kind:'portal',id:'food-pine-valley',to:'food-pine-valley',label:'Pine Valley Library',x:324,y:238,dir:'down',
        arrival:{x:324,y:203},hitbox:{x:299,y:217,w:55,h:38}});
      targets.push({kind:'portal',id:'food-downtown',to:'food-downtown',label:'Downtown · Riverwalk',x:19,y:155,dir:'left',
        arrival:{x:40,y:155},hitbox:{x:0,y:123,w:49,h:47}});
      targets.push({kind:'portal',id:'food-mall',to:'food-mall',label:'Independence Mall',x:501,y:155,dir:'right',
        arrival:{x:479,y:155},hitbox:{x:473,y:123,w:47,h:47}});
      for(const [key,s] of Object.entries(shops)){
        targets.push({kind:'portal',id:key,to:key,label:'Food · '+s.tag,x:s.x,y:132,dir:'up',arrival:{x:s.x,y:152},hitbox:{x:s.x-68,y:20,w:136,h:111}});
        blocks.push({key,x:s.x-66,y:88,w:132,h:33});
      }
      for(const x of [91,429]){
        blocks.push({key:'umbrella',x:x-31,y:194,w:62,h:29});
        targets.push({id:'patio-'+x,supperRow:true,kind:'look',label:'Sit outside',x,y:187,hitbox:{x:x-29,y:177,w:58,h:47}});
      }
      seats.push({x:168,y:169,path:[{x:168,y:169},{x:327,y:169},{x:347,y:142},{x:155,y:142}]});
    }else{
      inside(a,id,t);
      blocks.push({key:'counter',x:81,y:73,w:150,h:38});
      targets.push({kind:'look',id:'counter',label:'Order · Food',supperRow:true,shop:id,x:156,y:119,hitbox:{x:81,y:41,w:151,h:72}});
      for(const x of [39,272]){
        blocks.push({key:'booth',x:x-23,y:114,w:47,h:60},{key:'pot',x:x-10,y:203,w:20,h:16});
        targets.push({id:'booth-'+x,kind:'look',label:'Sit in a booth',supperRow:true,x:x<156?73:239,y:146,hitbox:{x:x-23,y:104,w:47,h:70}});
      }
      seats.push({x:104,y:119,face:'down',fixed:true});
    }
    const moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {name:outdoor?'Wilmington · Food':'Food · '+shops[id].tag,w,h,blocks,targets,seats,spawn,spots:{},
      bounds:{x:13,y:outdoor?122:83,w:w-26,h:h-(outdoor?132:93)},
      paint(d,p,n){
        d.drawImage(floor,0,0);
        const k=FarmPlacesArt.kit(d.canvas);n=moving?n:0;
        if(outdoor){
          for(const [key,s] of Object.entries(shops)){
            if(t.night){k.e(s.x,44,61,32,'#ffc06223');brand(k,key,s.x,41);}
            for(let j=-3;j<=3;j++)k.e(s.x+j*20,68,1,1,Math.floor(n*2+j)%3===0?'#fffced':gold);
          }
        }else{
          for(let i=0;i<3;i++)k.e(110+Math.sin(n*2+i)*4,70-(i*5+n*4)%15,1,2,'#fff9daab');
        }
      }};
  }
  function locals(id,t,local){
    const s=shops[id];
    return [s?{...local(id,s.clerk,34,'Female',id==='food-star'?10:id==='food-fries'?4:9,{hat:2,hatColor:s.tint,shirtColor:s.edge}),supperRow:id}:
      {...local('tea-carrier','Wes',29,'Male',6,{shirtColor:blue}),supperRow:id}];
  }
  const tea='Sweet tea',done=['Done',()=>closeModal(),'done'];
  const bag=()=>state.farm?.pantry||[],cash=()=>state.farm?.coins??1000;
  const dishes=new Set([tea,...Object.values(shops).flatMap(s=>[s.main,s.side])]);
  function card(id,html,options){
    const {show,canvas}=FarmPage,s=shops[id];
    const root=show('Food · '+s.tag,canvas(156,38,'Food, sweet tea and a burger')+html,options,'takeaway');
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.plank(0,0,156,38);brand(a,id,49,19);a.e(122,29,26,5,ink);a.e(122,27,26,5,cream);
    burger(a,113,23);cup(a,137,28);
  }
  function menu(id){
    const s=shops[id],{fine,text}=FarmPage,star=id==='food-star';
    const offer=(item,cost,key,caption)=>[item+' · $'+cost+(star&&key==='burger'?'*':''),()=>order(id,item,cost),key,caption];
    card(id,fine('Wilmington, NC · $'+cash()+' in game money')+
      (star?text('* We apologize. The Six Dollar Burger is actually worth six dollars now. We still only charge four.'):''),
      [offer(tea,1,'tea','House drink · lots of ice, lemon on the rim'),offer(s.main,4,'burger'),offer(s.side,2,'side'),done]);
  }
  function order(id,item,cost){
    if(cash()<cost)return toast('Not enough game coins.');
    if(bag().length>=100)return toast('The family bag is full. Try a booth first.');
    if(!FarmOutings.persist(farm=>{farm.coins=(farm.coins??1000)-cost;farm.pantry=[...(farm.pantry||[]),item];}))return;
    const copy=item===tea?'The ice cracks as the tea hits it. There’s a fresh lemon wheel on the rim.':item===shops[id].main?shops[id].line:'They slipped a handful of extra ones into the bag.';
    card(id,FarmPage.text(copy)+FarmPage.fine(item+' · $'+cost+' paid · In the family bag · $'+cash()+' left'),
      [['Order something else',()=>menu(id),'again'],['Take it to go',closeModal,'done']]);
  }
  function table(patio){
    const {scene}=FarmPage,items=[...new Set(bag().filter(x=>dishes.has(x)))].reverse();
    const bite=item=>{
      if(!bag().includes(item))return table(patio);
      if(!FarmOutings.persist(farm=>{farm.pantry.splice(farm.pantry.lastIndexOf(item),1);}))return;
      scene(item,item===tea?'A little too sweet at first. Then the ice melts just enough.':
        item==='Six Dollar Burger'?'You take a four-dollar bite. There’s still two dollars’ worth left.':
        item==='Onion rings'?'You found a ring big enough to wear as a bracelet. Almost.':'The red paper basket is down to its last few crumbs.',
        [['Stay a little longer',()=>table(patio),'stay'],done]);
    };
    scene(patio?'Under the umbrella':'The window booth',items.length?'You spread a napkin out on the table.':
      patio?'A breeze lifts a paper napkin and carries it from Food to Food.':'The salt shaker is holding down a note. “Meet me at Food.” They drew a tiny map underneath.',
      [...items.map((item,i)=>[(item===tea?'Drink ':'Eat ')+item,()=>bite(item),'taste-'+i]),done]);
  }
  function meet(p){
    if(p.supperRow==='food-row')return FarmPage.scene(p.name,'“We’re meeting at Food.” So I asked which one. “The one with the sweet tea.” I’ve been up and down this block three times.',[done]);
    menu(p.supperRow);
  }
  function use(t){return t.shop?menu(t.shop):table(t.id.startsWith('patio'));}
  return {has,make,locals,meet,use,sign};
})();
