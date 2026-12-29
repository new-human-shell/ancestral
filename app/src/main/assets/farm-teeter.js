/* Long Leaf Mall, Wilmington. The shopping basket is local to the shopper.
   Only the register puts anything in the family bag or spends money. */
'use strict';
window.FarmTeeter=(()=>{
  const aisles={
    bakery:['Bakery','The loaves are still warm enough to fog the bags.',[
      ['Sourdough loaf',5,4,'bread'],['Blueberry muffin',2,2,'cookie'],['Glazed doughnut',1,2,'cookie']]],
    deli:['Deli','A sandwich cut down the middle or a whole chicken for the table?',[
      ['Turkey club sandwich',7,5,'sandwich'],['Rotisserie chicken',8,7],['Potato salad',4,3,'bowl']]],
    asian:['Asian hot bar','Lift the lid. Steam curls up from the pans.',[
      ['Sesame chicken bowl',8,5,'bowl'],['Vegetable lo mein',6,5,'bowl'],['Spring rolls',4,3]]],
    sushi:['Sushi','Fresh rolls with a little pile of ginger tucked in the corner.',[
      ['California roll',7,4],['Spicy tuna roll',9,5],['Cucumber roll',5,3]]],
    pizza:['Pizza','The next pie is coming out of the oven.',[
      ['Cheese pizza slice',3,3],['Pepperoni slice',4,4],['Whole vegetable pizza',12,8]]],
    seafood:['Seafood','The counter smells like salt and crushed ice.',[
      ['Steamed shrimp',9,5],['Smoked salmon',8,4],['Lump crab cakes',12,6]]],
    meat:['Meat','Cold cuts for the cooler. Jerky for the ride home.',[
      ['Beef jerky',5,3],['Sirloin steaks',14],['Breakfast sausage',5]]],
    produce:['Produce','Peaches in the front crates. Melons stacked two deep.',[
      ['Carolina peaches',3,3,'apple'],['Watermelon wedges',4,3,'basket'],['Red grapes',4,3,'basket']]],
    garden:['Salad & olive bar','Build a lunch or take a few olives for later.',[
      ['Garden salad',6,4,'bowl'],['Garlic olives',4,2,'jar'],['Greek salad',7,4,'bowl']]],
    cheese:['Cheese','There’s a little wheel of Brie in a wooden box.',[
      ['Brie wheel',7,4],['Extra sharp cheddar',5,3],['Pimento cheese',5,3,'jar']]],
    dairy:['Dairy','The cold air spills out as you open the glass door.',[
      ['Whole milk',4,3,'glass',true],['Peach yogurt',2,2,'bowl'],['Dozen eggs',4]]],
    frozen:['Frozen foods','A little frost clings to the handles.',[
      ['Vanilla ice cream',5,4,'bowl'],['Strawberry ice pop',2,2],['Frozen peas',3]]],
    flowers:['Flowers','Pick out a bunch for the kitchen table.',[
      ['Sunflower bouquet',9],['Pink tulips',8],['Potted orchid',15]]],
    staples:['Pantry staples','A few things for the cupboard.',[
      ['Long grain rice',4],['Dry spaghetti',2],['Peanut butter',4,3,'jar']]],
    snacks:['Snacks','Something for a day at the beach.',[
      ['Sea salt chips',3,2,'crisps'],['Roasted peanuts',4,3],['Chocolate chip cookies',4,3,'cookie']]],
    drinks:['Drinks','Sweet tea by the gallon, lemonade by the glass.',[
      ['Southern sweet tea',4,3,'glass',true],['Pink lemonade',3,2,'glass',true],['Sparkling water',2,1,'glass',true]]],
    coffee:['Starbucks','The grinder starts up behind the counter.',[
      ['Iced coffee',4,3,'mug',true],['Oat milk latte',5,4,'mug',true],['Butter croissant',3,3,'bread']]]
  };
  const snacks={};
  for(const [key,[,,goods]] of Object.entries(aisles)){
    goods.forEach(([item,price,energy,art,drink],i)=>{
      if(energy)snacks[key+i]={item,price,energy,art,drink};
    });
  }
  const baskets=new WeakMap(),cash=()=>state.farm?.coins??1000;
  const total=items=>items.reduce((sum,o)=>sum+o[1],0);
  const summary=items=>'Basket · '+items.length+' '+(items.length===1?'item':'items')+' · $'+total(items);
  const done=['Keep shopping',()=>closeModal(),'close'];
  function use(target){
    const owner=FarmLife.profile;
    if(!owner||FarmLife.visiting)return FarmPage.scene('Harris Teeter','You can browse during a visit. Come back on your own to shop.',[done]);
    if(!baskets.has(owner))baskets.set(owner,[]);
    const basket=baskets.get(owner),{show,text,fine,group}=FarmPage;
    const key=target.id,checkout=key.startsWith('register-');
    const current=()=>owner===FarmLife.profile&&!FarmLife.visiting;
    function browse(added){
      const [title,detail,goods]=aisles[key];
      const choices=goods.map((o,i)=>[o[0]+' · $'+o[1],()=>{
        if(!current())return;
        if(basket.length>=100)return toast('That basket is full.');
        basket.push(o);browse(o);
      },'add-'+key+i]);
      show(title,text(added?'Added '+added[0]+'.':detail)+fine(summary(basket)+' · $'+cash()+' available'),[
        group('Add to basket',choices,goods.map(o=>o[0]).join(' · ')),
        ['Review basket',review,'basket'],done
      ]);
    }
    function review(){
      const sum=total(basket),count=basket.length,stacks=[...new Set(basket)];
      const lines=stacks.map(o=>{
        const n=basket.filter(a=>a===o).length;
        return n+' × '+o[0]+' · $'+n*o[1];
      });
      const title=checkout?'Checkout':'Shopping basket';
      const receipt=lines.length?lines.map(fine).join('')+text('Total · $'+sum):text('Your basket is empty.');
      const remove=stacks.map((o,i)=>['Put back '+o[0],()=>{
        if(!current())return;
        const j=basket.indexOf(o);if(j>=0)basket.splice(j,1);review();
      },'remove-'+i]);
      const pay=()=>{
        if(!current()||!count||count!==basket.length||sum!==total(basket))return;
        if(!FarmKeepsakes.buy(basket.map(o=>o[0]),sum))return;
        basket.length=0;
        closeModal();FarmGame.note('Harris Teeter · $'+sum+' · '+count+(count===1?' item':' items')+' in the family bag',4);
      };
      const walk=()=>{
        closeModal();
        FarmGame.walkTo({kind:'look',id:'register-west'});
      };
      show(title,receipt+fine('$'+cash()+' available · '+(100-(state.farm?.pantry?.length||0))+' free slots in the family bag'),[
        count>0&&(checkout?['Pay $'+sum,pay,'pay']:['Walk to checkout',walk,'checkout']),
        count>0&&group('Put something back',remove),
        aisles[key]&&['Back to '+aisles[key][0],()=>browse(),'back'],done
      ]);
    }
    return aisles[key]?browse():review();
  }

  const ink='#392936',pine='#175448',leaf='#39825a',mint='#9fd787',ivory='#fff4d3',
    red='#ad2f3b',ruby='#ea4d43',brass='#db9344',gold='#ffcf59',wood='#955137',
    steel='#526477',glass='#8cc4ca',light='#eafff2',white='#ffffea',shade='#42223933';
  const food=['#f45b42','#ffd464','#91c64a','#d46d9b','#a7dedd','#b77240'];
  function market(a,targets,blocks){
    const {r,e,f,line,box,sign,text,w,h}=a;
    const target=(id,title,x,y,width,height,verb='Browse')=>{
      targets.push({kind:'look',id,label:title,teeter:true,verb,x,y:y+8,
        hitbox:{x:x-width/2,y:y-height,w:width,h:height+5}});
      blocks.push({key:id,x:x-width/2,y:y-19,w:width,h:20});
    };
    function tag(x,y,col=ivory){
      r(x,y,6,3,col);r(x+1,y+1,2,1,wood);r(x+4,y+1,1,1,wood);
    }
    function wall(){
      r(0,0,w,h,'#a47655');
      for(let j=0;j<17;j++)for(let i=0;i<23;i++){
        const x=i*20+1,y=j*16+70;
        r(x,y,20,16,'#c8aa81');
        r(x,y,19,15,(i+j)%2?'#ead4aa':'#f2debb');
        r(x,y,19,1,'#fff1ce');r(x,y,1,15,'#fff1ce');
        if((i*7+j*3)%11===0)r(x+3,y+3,5,1,'#fff4de');
      }
      for(const x of [0,w-6]){
        r(x,0,6,h,ink);r(x+1,0,4,h,wood);
        for(let y=12;y<h;y+=20)r(x+2,y,2,17,brass);
      }
      r(0,0,w,77,ink);r(2,2,w-4,70,'#dd9b5e');
      for(let i=1;i<w;i+=5)r(i,3,2,65,'#f1b771');
      r(0,2,w,19,pine);r(0,19,w,2,gold);r(0,21,w,1,wood);
      for(let i=7;i<w;i+=14)r(i,3,12,1,leaf);
      for(const x of [26,86,142,320,376,436]){
        r(x-1,0,2,9,ink);f([[x-8,14],[x-3,8],[x+3,8],[x+8,14]],red);
        r(x-7,14,15,2,gold);r(x-4,15,9,2,white);
      }
      box(167,1,128,20,red,ink,ruby);text(231,6,'HARRIS TEETER',white,2);
      for(const x of [173,287]){
        e(x,12,4,4,gold);e(x-1,11,2,2,ivory);r(x,6,1,3,ink);r(x+1,6,3,2,mint);
      }
      e(231,212,35,23,'#d5af81');e(231,211,34,22,ivory);e(231,211,32,20,pine);
      e(231,211,30,18,leaf);text(231,200,'HARRIS',ivory,2);text(231,213,'TEETER',white,2);
      r(218,211,26,1,gold);
      for(const y of [96,170,242])for(const x of [95,186,277,368]){
        r(x-9,y,17,1,'#fff9d858');r(x-5,y+1,11,2,'#fff9d850');
      }
      r(6,h-12,w-12,12,ink);r(7,h-11,w-14,9,'#557587');
      for(let x=8;x<w;x+=20){r(x,h-10,17,7,glass);r(x+2,h-8,10,1,light);}
      box(189,h-29,84,31,pine,ink,leaf);
      for(let i=193;i<271;i+=3)r(i,h-26,1,24,'#256a55');
      text(231,h-23,'WILMINGTON',ivory);
      f([[225,h-13],[237,h-13],[231,h-7]],gold);
    }
    function loaf(x,y){
      e(x,y,6,3,wood);e(x,y-1,5,2,brass);
      for(let i=-3;i<=3;i+=3)line(x+i,y-2,x+i-1,y,ivory);
    }
    function fish(x,y){
      f([[x-4,y],[x-8,y-3],[x-8,y+3]],steel);
      e(x,y,6,3,steel);e(x,y+1,5,1,light);r(x+3,y-1,1,1,ink);r(x-3,y-2,5,1,glass);
    }
    function pie(x,y,toppings){
      e(x,y,11,6,wood);e(x,y-1,10,5,brass);e(x,y-1,9,4,gold);
      for(let i=0;i<6;i++)e(x+Math.round(5*Math.cos(i)),y-1+Math.round(2.5*Math.sin(i)),1,1,toppings);
      line(x-7,y-3,x+6,y+1,'#db9048');line(x+6,y-4,x-5,y+2,'#db9048');
    }
    function bowl(x,y,col){
      e(x,y,6,4,steel);e(x,y-1,6,3,ivory);e(x,y-1,5,2,col);r(x-2,y-2,3,1,gold);
    }
    function counter(id,j){
      const x=33+j*66,l=x-31,c=j===5?'#296477':j===2||j===6?red:pine;
      target(id,aisles[id][0],x,76,64,53);
      box(l,26,62,40,wood,ink,brass);r(l+3,34,56,25,'#553c37');
      for(let i=0;i<6;i++){
        const u=l+5+i*9;
        if(id==='bakery')loaf(u+3,45+i%2*3);
        else if(id==='pizza'){
          box(u,39,8,12,'#b45227',ink);e(u+3,48,3,3,ruby);r(u+2,44+i%3,2,5-i%3,gold);
        }else{
          r(u,40,6,10,food[(j+i)%6]);r(u,41,6,2,ivory);r(u+1,45,3,3,white);
          r(u,49,6,1,shade);
        }
      }
      r(l+2,51,58,2,brass);r(l+3,51,55,1,gold);
      box(l+2,25,58,12,c,ink,'#ffffff52');text(x,29,id==='asian'?'ASIAN HOT BAR':id.toUpperCase(),white);
      const cold=['meat','seafood','sushi','deli'].includes(id);
      r(l+1,73,64,7,shade);box(l,54,63,23,steel,ink,light);
      r(l+2,56,59,13,cold?glass:'#dca45c');
      r(l+3,57,57,11,cold?light:'#ffe398');
      for(let i=0;i<3;i++){
        const u=x-19+i*19;
        if(id==='seafood')fish(u,62+i%2);
        if(id==='bakery'){loaf(u-2,60);loaf(u+3,65);}
        if(id==='pizza')pie(u,63,i===1?leaf:red);
        if(id==='asian')bowl(u,63,[leaf,ruby,brass][i]);
        if(id==='meat'||id==='deli'){
          e(u,62,8,5,ivory);e(u,62,7,4,id==='meat'?red:brass);e(u-1,61,6,3,id==='meat'?'#fa8175':'#ffbd87');
          r(u-4,60,5,1,ivory);r(u+1,61,3,1,ivory);
        }
        if(id==='sushi')for(let k=0;k<3;k++){
          e(u-6+k*6,62,3,4,ink);e(u-6+k*6,61,2,2,white);e(u-6+k*6,61,1,1,k===1?leaf:ruby);
        }
        tag(u-3,71,i===1?gold:ivory);
      }
      for(const u of [l+6,l+43])line(u,67,u+10,56,'#ffffff7a',2);
      r(l+1,69,61,1,light);r(l,75,63,2,ink);
    }
    function produce(x,y){
      for(let j=0;j<2;j++)for(let i=0;i<3;i++){
        const u=x-30+i*20,v=y-33+j*12,col=[ruby,gold,leaf,'#ff8e49','#a8c452','#9870b4'][j*3+i];
        box(u,v,20,13,wood,ink,brass);
        for(let k=0;k<6;k++){
          const xx=u+4+k%3*6,yy=v+3+Math.floor(k/3)*5;
          e(xx,yy,3,3,wood);e(xx,yy-1,3,3,col);
          r(xx-1,yy-2,1,1,white);r(xx+1,yy-4,2,1,pine);
        }
      }
    }
    function bouquet(x,y,col){
      for(let i=0;i<7;i++){
        const u=x+(i%3-1)*6+i%2*2,v=y-23+Math.floor(i/3)*5;
        line(x,y-4,u,v,pine,2);e(u+2,v+3,4,2,leaf);
        e(u,v,4,4,pine);e(u,v,3,3,col);e(u,v,1,1,i%2?ivory:wood);r(u-2,v-2,2,1,white);
      }
      f([[x-8,y-12],[x+8,y-12],[x+6,y],[x-6,y]],steel);
      r(x-8,y-12,16,2,glass);r(x-4,y-10,2,8,light);
    }
    function stock(id,x,y){
      const tea=id==='drinks',chips=id==='snacks',cold=id==='dairy'||id==='frozen';
      box(x-30,y-35,60,27,cold?steel:wood,ink,cold?light:brass);
      for(let j=0;j<2;j++){
        for(let i=0;i<9;i++){
          const u=x-27+i*6,v=y-24+j*12,c=food[(Math.floor(i/2)+j*2+(chips?3:0))%food.length];
          if(tea||id==='dairy'){
            r(u+1,v-8,3,3,c);r(u,v-6,5,6,id==='dairy'?light:'#a55a37');
            r(u,v-5,5,3,c);r(u+1,v-5,1,2,ivory);
          }else{
            r(u,v-8,5,8,c);r(u,v-8,5,1,ivory);r(u+1,v-6,3,3,chips?gold:light);
            r(u+1,v-2,3,1,'#58343778');
          }
        }
        r(x-28,y-24+j*12,56,2,cold?glass:brass);
        for(let k=0;k<3;k++)tag(x-22+k*18,y-24+j*12);
      }
      if(cold)for(let i=0;i<3;i++){
        const u=x-28+i*19;
        line(u+2,y-17,u+13,y-33,'#efffff80',2);
        r(u+16,y-34,2,25,steel);r(u+13,y-26,2,9,light);
      }
    }
    function island(id,x,y,label){
      const color=id==='dairy'||id==='frozen'?steel:id==='cheese'||id==='snacks'?red:pine;
      target(id,aisles[id][0],x,y,64,50);
      r(x-29,y-12,66,17,shade);box(x-32,y-12,64,13,wood,ink,brass);
      for(let i=-30;i<30;i+=5)r(x+i,y-10,2,9,'#ad6941');
      if(id==='produce')produce(x,y);
      else if(id==='flowers'){
        for(let i=0;i<3;i++)bouquet(x-19+i*19,y-8,[gold,'#fa90b4',ivory][i]);
      }else if(id==='garden'||id==='cheese'){
        box(x-31,y-32,62,23,id==='cheese'?brass:steel,ink,light);
        for(let i=0;i<6;i++){
          const u=x-19+i%3*19,v=y-26+Math.floor(i/3)*10;
          if(id==='garden'){
            bowl(u,v,[leaf,ruby,mint,ink,'#97ab52',wood][i]);r(u+4,v-2,5,1,light);
          }else{
            e(u,v,8,4,wood);e(u,v-2,8,4,i%2?ivory:gold);r(u-6,v-3,8,1,white);
            f([[u,v-2],[u+8,v-4],[u+8,v+1]],brass);r(u-4,v-2,1,1,brass);
          }
        }
      }else stock(id,x,y);
      // The lower trim is a price rail. Keep only one overhead sign per aisle.
      box(x-31,y-9,62,8,color,ink,'#ffffff55');
      for(const dx of [-24,-14,8,18])tag(x+dx,y-6);
      box(x-5,y-9,10,10,gold,wood,ivory);e(x,y-4,2,2,red);r(x,y-7,2,1,pine);
      for(const dx of [-25,23])r(x+dx,y-40,2,8,ink);
      box(x-31,y-45,62,10,color,ink,'#ffffff55');text(x,y-42,label,ivory);
    }
    function coffee(x,y){
      target('coffee','Starbucks',x,y,74,53,'Order');
      r(x-34,y-14,76,18,shade);box(x-36,y-50,72,51,wood,ink,brass);
      box(x-34,y-48,68,14,pine,ink,leaf);text(x,y-44,'STARBUCKS',white);
      for(let i=0;i<3;i++){box(x-33+22*i,y-34,21,11,ink);for(let j=0;j<3;j++)r(x-30+22*i,y-32+3*j,10+i+j,1,ivory);}
      box(x-33,y-22,66,9,'#63372b',ink,brass);
      box(x-6,y-25,21,13,steel,ink,light);r(x-4,y-20,17,6,ink);
      for(const u of [-29,-20,-2,6,19,27]){
        r(x+u,y-19,5,7,ivory);r(x+u-1,y-20,7,2,white);r(x+u+1,y-17,3,3,pine);
      }
      box(x-36,y-12,72,13,pine,ink,ivory);
      for(const u of [-22,-4,14])loaf(x+u,y-6);
    }
    function register(id,x,y,num){
      target(id,'Checkout '+num,x,y,68,48,'Pay');
      r(x-31,y-12,69,16,shade);
      if(num==='1'){
        blocks.push({key:'cashier',x:x-20,y:y-32,w:20,h:14});
        const u=x-10,v=y-35;
        e(u,v-4,8,8,ink);e(u+6,v-10,4,4,ink);
        box(u-9,v+3,19,15,ivory,ink);r(u-6,v+5,12,10,leaf);
        r(u-6,v+4,3,10,pine);r(u+3,v+4,3,10,pine);r(u+2,v+7,5,2,ivory);
        e(u,v-2,6,6,'#bf754b');e(u,v-3,6,5,'#e7a371');
        r(u-3,v-4,1,2,ink);r(u+3,v-4,1,2,ink);r(u-1,v,3,1,wood);
        r(u-8,v-8,16,2,red);r(u-5,v-6,14,1,ruby);r(u-1,v-8,3,1,white);
      }
      box(x-33,y-24,67,24,steel,ink,light);
      box(x-30,y-21,36,12,'#3b3c45',ink,glass);
      for(let i=0;i<6;i++)r(x-28+i*6,y-18,1,7,'#5f6470');
      r(x+25,y-41,3,20,ink);box(x+19,y-47,14,14,pine,ink,mint);text(x+26,y-44,num,white);
      box(x+7,y-29,15,11,ink,steel,glass);r(x+10,y-26,9,2,mint);
      r(x+11,y-18,6,3,ink);r(x+8,y-15,12,3,light);
      for(const u of [22,27]){r(x+u,y-15,6,6,'#d0a46e');r(x+u+1,y-19,1,6,brass);r(x+u+4,y-19,1,6,brass);r(x+u+1,y-19,4,1,brass);}
      box(x-31,y-10,63,10,red,ink,ruby);text(x,y-7,'CHECKOUT',white);
    }
    function carts(x,y){
      target('basket','Shopping baskets',x,y,72,42,'Review');
      r(x-31,y-11,69,14,shade);
      for(let j=0;j<4;j++){
        const u=x-29+j*12,v=y-6;
        e(u+6,v+3,3,3,ink);e(u+21,v+3,3,3,ink);
        r(u+5,v,17,2,steel);line(u+3,v-22,u+6,v,steel,2);
        f([[u+3,v-17],[u+26,v-17],[u+23,v-5],[u+6,v-5]],ink);
        r(u+6,v-15,18,8,glass);
        for(let i=0;i<4;i++)r(u+8+i*4,v-15,2,8,steel);
        r(u+6,v-12,18,1,ivory);r(u,v-23,7,3,red);
      }
      sign(x,y-43,'BASKETS',pine);
    }
    wall();
    ['bakery','deli','asian','sushi','pizza','seafood','meat'].forEach(counter);
    for(const [id,x,label] of [['produce',49,'PRODUCE'],['garden',140,'SALAD - OLIVE'],['cheese',231,'CHEESE'],['dairy',322,'DAIRY'],['frozen',413,'FROZEN']])island(id,x,148,label);
    for(const [id,x,label] of [['flowers',49,'FLOWERS'],['staples',140,'PANTRY'],['snacks',322,'SNACKS'],['drinks',413,'DRINKS']])island(id,x,220,label);
    coffee(49,289);register('register-west',150,289,'1');register('register-east',312,289,'2');carts(413,289);
  }
  function make(id,t){
    const w=462,h=350,floor=document.createElement('canvas'),targets=[],blocks=[];
    floor.width=w;floor.height=h;
    market(FarmPlacesArt.kit(floor),targets,blocks);
    const spawn={x:231,y:305};
    targets.push({kind:'portal',id:'exit',to:'crossroads',townLink:true,backToStreet:true,label:'Wilmington streets',
      x:231,y:338,dir:'down',arrival:spawn,hitbox:{x:188,y:321,w:86,h:29}});
    return {name:'Harris Teeter · Long Leaf Mall',w,h,bounds:{x:8,y:77,w:w-16,h:h-85},targets,blocks,
      seats:[],spots:{},spawn,paint(d,p,clock){
        d.drawImage(floor,0,0);
        if(!p||!Number.isFinite(clock))return;
        // Wisps from the hot bar and the espresso machine.
        for(const x of [146,165,184,48,56]){
          const u=x<100?270:60;
          for(let i=0;i<3;i++){
            const j=(Math.floor(clock*6)+i*3+x)%13;
            p.rect(x+Math.sin((j+x)*.7),u-j,2,2,j<8?'#fff8ecb5':'#fff8ec59');
          }
        }
      }};
  }
  return {has:id=>id==='teeter',make,locals:()=>[],use,snacks};
})();
