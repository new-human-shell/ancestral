/* A shared purse for the existing shops and the roadside stand. The family
   owns the shopping bag. The active character owns the tools and harvest. */
'use strict';
Object.assign(FarmKeepsakes,(()=>{
  const {get,show,scene,fine,text,group}=FarmPage;
  const cash=()=>state.farm?.coins??1000;
  const pantry=()=>state.farm?.pantry||[];
  const names={wood:'Wood',stone:'Stone',grass:'Grass',fish:'Fish',turnip:'Turnip',sunflower:'Sunflower',
    bean:'Bean',carrot:'Carrot',wild:'Wildflowers',pumpkin:'Pumpkin',tomato:'Tomato',
    firewood:'Firewood',smoked:'Smoked fish',soup:'Garden soup',bunch:'Field bouquet'};
  const prices={wood:2,grass:1,fish:5,turnip:4,sunflower:5,bean:3,carrot:4,wild:2,pumpkin:8,tomato:4,
    firewood:7,smoked:15,soup:20,bunch:12};
  const back=['Back to the backpack',()=>FarmYard.pack(),'pack'];
  function buy(items,price){
    if(FarmLife.visiting||!Array.isArray(items)||!items.length||!Number.isSafeInteger(price)||price<1)return false;
    if(pantry().length+items.length>100){toast('The family bag holds 100 items. Put something back first.');return false;}
    if(cash()<price){toast('You need $'+(price-cash())+' more.');return false;}
    return FarmOutings.persist(f=>{f.coins=(f.coins??1000)-price;f.pantry=[...(f.pantry||[]),...items];});
  }
  // Use the same two-store rollback as eating an item out of the family bag.
  function change(q,patch={},family=null){
    const before=state.farm;
    if(FarmLife.visiting||family&&!FarmOutings.persist(family))return false;
    if(!FarmLife.merge({yard:q,...patch})){
      if(family){state.farm=before;save();}
      return false;
    }
    FarmYard.refresh();return true;
  }
  function count(q,k){
    return Object.hasOwn(names,k)?q.stuff[k]||0:pantry().filter(i=>i===k).length;
  }
  const label=id=>names[id]||id;
  const recipes={
    cabinet:['Build a cabinet',{wood:3,grass:1},'Twist the grass into cord. Lash three planks together for a shelf that holds five finds.'],
    firewood:['Bundle firewood',{wood:2,grass:1},'Tie the split logs together. Use a bundle to cook or sell it for $7.'],
    smoked:['Smoke a fish',{fish:1,firewood:1},'Wrap it for the trail. Eat it for 6 energy or sell it for $15.'],
    soup:['Make garden soup',{turnip:1,carrot:1,bean:1,firewood:1},'One pot of soup restores 9 energy or sells for $20.'],
    bunch:['Tie a field bouquet',{wild:1,sunflower:1,grass:1},'Put the flowers on the shelf or sell them for $12.'],
    rice:['Fry rice and eggs',{'Long grain rice':1,'Dozen eggs':1,'Frozen peas':1},'Pack three portions of egg fried rice for the family.'],
    steak:['Cook steak and eggs',{'Sirloin steaks':1,'Dozen eggs':1},'Make two plates of steak and eggs.'],
    pasta:['Make sausage spaghetti',{'Dry spaghetti':1,'Breakfast sausage':1},'Set aside two portions for later.']
  };
  const meals={rice:{item:'Egg fried rice',energy:6,count:3},steak:{item:'Steak and eggs',energy:9,count:2},
    pasta:{item:'Sausage spaghetti',energy:6,count:2}};
  const flowers=['Sunflower bouquet','Pink tulips','Potted orchid'];
  function plan(id){
    const [name,need,info]=recipes[id],q=FarmYard.read(),entries=Object.entries(need);
    const enough=entries.every(([k,n])=>count(q,k)>=n),made=id==='cabinet'&&get('display',null)!==null;
    const list=entries.map(([k,n])=>label(k)+' · '+count(q,k)+' / '+n).join('   ');
    function craft(){
      const yard=FarmYard.read(),bag=pantry().slice(),meal=meals[id];
      if(FarmLife.visiting||id==='cabinet'&&get('display',null)!==null)return;
      for(const [k,n] of entries){
        if(count(yard,k)<n)return plan(id);
        if(Object.hasOwn(names,k))yard.stuff[k]-=n;
        else for(let i=0;i<n;i++)bag.splice(bag.indexOf(k),1);
      }
      if(meal){
        bag.push(...Array(meal.count).fill(meal.item));
        if(bag.length>100)return toast('Make some room in the family bag first.');
      }else if(id!=='cabinet')yard.stuff[id]=(yard.stuff[id]||0)+1;
      if(!change(yard,id==='cabinet'?{display:[]}: {},meal?f=>{f.pantry=bag;}:null))return;
      if(id==='cabinet')return FarmKeepsakes.cabinet();
      workshop((meal?meal.count+' × '+meal.item:label(id))+' went into the bag.');
    }
    show(name,text(info)+fine(list)+(enough||made?'':fine(meals[id]?'Shop for the missing ingredients at Harris Teeter in Wilmington.':'Gather the missing supplies in the yard.')),[
      made?['Arrange the shelf',FarmKeepsakes.cabinet,'collection']:enough&&[name,craft,'make'],
      ['Back to the workbench',()=>workshop(),'bench']],'yard');
  }
  function sell(k){
    const n=count(FarmYard.read(),k),each=prices[k];
    const offer=amount=>['Sell '+amount+' · $'+amount*each,()=>{
      const q=FarmYard.read();
      if(!amount||amount>count(q,k)||cash()+amount*each>1000000)return toast('Check the bag and balance first.');
      q.stuff[k]-=amount;
      if(change(q,{},f=>{f.coins=(f.coins??1000)+each*amount;}))market('Sold '+amount+' × '+label(k)+' for $'+each*amount+'.');
    },'sell-'+amount];
    scene('Roadside stand',label(k)+' × '+n+' · $'+each+' each. You have $'+cash()+'.',[
      n>0&&offer(1),n>1&&offer(n),['Keep it',()=>market(),'back']],'yard');
  }
  function market(note){
    const q=FarmYard.read(),stock=Object.keys(prices).filter(k=>count(q,k)>0);
    show('Roadside stand',text(note||'Put a little of the harvest out by the road.')+fine('$'+cash()+' in game money')+
      (stock.length?'':fine('Bring wood, cut grass, a fish or a crop from the yard.')),[stock.length>0&&
        group('Offer something',stock.map(k=>[label(k)+' × '+count(q,k),()=>sell(k),'offer-'+k,'$'+prices[k]+' each'])),
      ['Back to the workbench',()=>workshop(),'bench'],back],'yard');
  }
  function setFlowers(k){
    const q=FarmYard.read();
    if(!count(q,k))return workshop();
    if(k==='bunch')q.stuff.bunch--;
    const bouquet=label(k);
    if(change(q,{bouquet},k==='bunch'?null:f=>f.pantry.splice(f.pantry.indexOf(k),1)))FarmKeepsakes.cabinet();
  }
  function workshop(note){
    if(FarmLife.visiting)return;
    const q=FarmYard.read(),row=k=>[recipes[k][0],()=>plan(k),'recipe-'+k,
      Object.entries(recipes[k][1]).map(([key,n])=>n+' '+label(key)).join(' · ')];
    const stems=['bunch',...flowers].filter(k=>count(q,k)>0&&label(k)!==get('bouquet',''));
    const qty=['firewood','smoked','soup','bunch'].filter(k=>count(q,k)).map(k=>label(k)+' × '+count(q,k));
    show('Work with the harvest',text(note||'The roadside stand pays in the same money you spend in town.')+
      fine('$'+cash()+'   ·   '+['wood','grass','fish'].map(k=>label(k)+' × '+count(q,k)).concat(qty).join('   ·   ')),[
      group('Make something',[!get('display',null)&&row('cabinet'),row('firewood'),row('bunch'),...stems.map(k=>['Display '+label(k),()=>setFlowers(k),'flowers-'+k,'Use one to refresh the vase.'])]),
      group('Cook a meal',['smoked','soup','rice','steak','pasta'].map(row)),
      ['Sell at the roadside stand',()=>market(),'stand'],back],'yard');
  }
  return {workshop,market,buy,plan,meals:Object.values(meals).map(({item,energy})=>({item,energy,art:'bowl'}))};
})());
