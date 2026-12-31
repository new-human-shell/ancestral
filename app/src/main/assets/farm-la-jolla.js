/* The coast road links the tower at the Aventine to High Bluff Drive. */
'use strict';
window.FarmLaJolla=(()=>{
  const nobel='la-jolla-nobel',bluff='la-jolla-bluff',market='la-jolla-market',
    aventine='la-jolla-aventine',suite='la-jolla-aicadium';
  const names={
    [nobel]:'La Jolla · Nobel Drive',[bluff]:'Carmel Valley · High Bluff Drive',
    [market]:'Whole Foods Market · La Jolla',[aventine]:'Aicadium · WeWork Aventine',
    [suite]:'Aicadium · One Del Mar'
  };
  const rect=(x,y,w,h)=>({x,y,w,h});
  function make(id,t){
    const street=id===nobel||id===bluff,up=id===bluff,food=id===market;
    const w=street?(up?336:416):288,h=street?244:230,m=w/2;
    const targets=[],seats=[],spots={},blocks=[];
    const block=(key,...coords)=>blocks.push({key,...rect(...coords)});
    const look=(key,label,x,y,...coords)=>targets.push({kind:'look',id:key,label,laJolla:id,x,y,hitbox:rect(...coords)});
    function portal(to,label,x,y,dir,...coords){
      const exit=to==='crossroads'||!street;
      targets.push({kind:'portal',id:exit?'exit':to,label,dir,to,x,y,arrival:{x:to==='crossroads'?m-5:x,y:y+(dir==='up'?24:-32)},
        hitbox:rect(...coords)});
    }
    if(street){
      portal('crossroads','La Jolla streets',m-56,228,'down',m-95,212,78,28);
      portal(up?nobel:bluff,names[up?nobel:bluff],m+56,228,'down',m+17,212,78,28);
      if(up)portal(suite,'Aicadium · Suite 140',168,153,'up',40,22,257,128);
      else{
        portal(market,names[market],62,153,'up',5,65,114,85);
        portal(aventine,'Aicadium · WeWork, 4th floor',324,153,'up',285,17,125,132);
        look('temple','San Diego California Temple',208,153,136,9,144,141);
        // Two companionships on either side of the steps. Leave the middle
        // clear for visitors taking the photograph.
        if(!t.night)for(const x of [145,180,231,266]){
          seats.push({x,y:157,path:[{x,y:157},{x:x+6,y:161},{x:x-3,y:160}]});
        }
        seats.push({x:320,y:174,path:[{x:320,y:174},{x:374,y:169}]});
      }
      if(up)seats.push({x:m+63,y:167,path:[{x:m+63,y:167},{x:m-34,y:167}]});
    }else{
      const back=id===suite?bluff:nobel;
      portal(back,names[back],144,211,'down',106,202,76,24);
      if(food){
        for(const [key,label,x,y] of [['citrus','California citrus',58,93],['avocados','Avocados',230,93],
          ['berries','Strawberries',58,173],['bread','The bakery',230,173]]){
          look(key,label,x,y+6,x-39,y-40,78,42);
          block(key,x-38,y-25,76,26);
        }
        seats.push({x:184,y:119,path:[{x:184,y:119},{x:98,y:119}]});
      }else{
        spots.robertYoung={x:144,y:120,face:'down',fixed:true};
        seats.push(spots.robertYoung);
        for(const x of [16,186])block('desks-'+x,x,158,86,31);
        block('lounge',15,68,80,31);block('demo',195,69,72,30);
        look('directory','Aicadium · Directory',150,72,104,13,106,42);
        look('demo','Visual inspection demo',231,106,193,48,78,56);
        look('break',id===suite?'The inspection camera':'WeWork lounge',56,106,13,35,82,65);
        for(const x of [59,229])look('desk-'+x,'The project notebook',x,150,x-45,150,90,40);
      }
    }
    return {w,h,name:names[id],targets,seats,spots,blocks,viewWidth:street?324:244,
      ...(id===nobel?FarmMissionaries.street:{}),
      bounds:street?rect(8,148,w-16,89):rect(12,66,264,151),
      spawn:{x:m,y:street?188:176},paint:FarmLaJollaArt.map(id,w,h,t.night)};
  }
  function locals(id,t,local){
    if(id===aventine||id===suite)return FarmRobert.locals(id,t).map(p=>({...p,laJolla:id}));
    if(t.night)return [];
    const [name,age,sex,n,color,line]=id===market?
      ['Jules',24,'Male',4,'#187059','The bread’s still hot. If I put it in a bag right now the crust will go soft.']:
      id===bluff?['Sam',36,'Female',5,'#39818a','Suite 140, through the glass doors. Try the inspection demo. I missed the first one.']:
      ['Tess',31,'Female',8,'#c85949','You should see those two spires from the freeway at night. They look like a hologram.'];
    const elders=id===nobel?FarmMissionaries.locals('lajolla').map(p=>({...p,laJolla:id})):[];
    return [...elders,{...local(id+'-neighbor',name,age,sex,n,{shirtColor:color,hat:0}),laJolla:id,line}];
  }
  const leave=['Step away',()=>closeModal(),'leave'];
  function meet(p,t){
    if(p.mission)return FarmMissionaries.talk(p,t);
    if(p.cardKey==='robert-young')return FarmRobert.talk(p.laJolla);
    FarmPage.scene(p.name,p.line,[leave]);
  }
  function photograph(t,night=t.night){
    const {show,canvas,text}=FarmPage;
    const root=show('San Diego California Temple',canvas(200,160,'Twin white spires above the palms')+
      text(night?'From the road, the whole building seems to hang in the air.':'On top of the eastern spire, a little gold trumpet catches the sun.'),[
        !t.night&&['“Hi! Do you have a minute for Joseph Smith?”',
          ()=>FarmMissionaries.invite('lajolla',t),'elders'],
        [night?'See it in daylight':'See it after dark',()=>photograph(t,!night),'light'],leave]);
    FarmLaJollaArt.photograph(FarmPlacesArt.kit(root.querySelector('canvas')),night);
  }
  // One quick quality-control challenge on the office monitor.
  function demo(missing=Math.floor(Math.random()*3),pick=-1){
    const {show,canvas,text}=FarmPage,correct=pick===missing;
    const line=correct?'You caught it! There’s an empty spot where the fourth screw should be.':
      pick<0?'One of these parts is missing a screw. Which one?':'That one has all four. Look at the right edge of each disk.';
    const root=show('Aicadium · Visual inspection',canvas(180,66,'Three metal disks, one missing a screw')+text(line),[
      ...correct?[['Try another',()=>demo(),'again']]:['A','B','C'].map((c,i)=>[c,()=>demo(missing,i),c]),leave]);
    FarmLaJollaArt.inspect(FarmPlacesArt.kit(root.querySelector('canvas')),missing,correct);
  }
  function use(o,t){
    if(o.id==='temple')return photograph(t);
    if(o.id==='demo')return demo();
    const office=o.laJolla!==market,old=o.laJolla===aventine;
    const line={
      directory:old?'WeWork Aventine · 8910 University Center Lane, Suite 400 · La Jolla':
        'One Del Mar · 12544 High Bluff Drive, Suite 140 · San Diego',
      break:old?'The curve of the sofa follows the curve of the building. Somebody has tucked a coffee spoon between two cushions.':
        'A row of cameras points straight down. On the monitor, a screw head fills the whole screen.',
      'desk-59':'“Photograph a perfect part first.” Below it there’s a drawing of a disk with four screws.',
      'desk-229':'“A perfectly good part failed inspection at 4 PM.” Someone has drawn a sun, a long shadow and a plan for a curtain.',
      citrus:'The last little wedge of blood orange stains your fingers pink.',
      avocados:'A card by the basket says “Ripe today.” Someone has added “At 3:15.”',
      berries:'A sample tray of Carlsbad strawberries. You can smell them from the next aisle.',
      bread:'A baker tears a warm loaf in half. The crust crackles all the way down the aisle.'
    };
    FarmPage.scene(o.label,line[o.id],[office&&['Try the inspection demo',()=>demo(),'try'],leave]);
  }
  return {has:id=>Object.hasOwn(names,id),make,locals,meet,use};
})();
