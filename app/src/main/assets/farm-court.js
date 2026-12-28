/* Independence Mall food court, Wilmington. A continuous arcade of counters
   around a blue skylight. The slots on each tray match the family bag. */
'use strict';
window.FarmCourt=(()=>{
  const W=896,H=294,ink='#352638',wood='#804337',cream='#fff1ca',steel='#4d576b',glass='#87d9ed',gold='#ffd159',red='#e13941',white='#fffcec';
  const {text,show,canvas,fine}=FarmPage;
  const stalls=[
    ['boba','Smoothie & Boba','BOBA',90,'#db9b28',[['Mango smoothie',4],['Pearl milk tea',4],['Sweet tea',1]]],
    ['grill','Teriyaki','TERIYAKI',264,'#da2352',[['Teriyaki bowl',6],['Vegetable noodles',5],['Peach tea',2]]],
    ['italian','Italian Eat','ITALIAN EAT',448,'#388067',[['Slice of pepperoni',3],['Penne with basil',5],['Garlic knot',1]]],
    ['cafe','Sundial Café','SUNDIAL',632,'#2688ca',[['Hot panini',4],['Soup in a bread bowl',5],['Sweet tea',1]]],
    ['wok','The Red Wok','RED WOK',806,'#c12d3b',[['Orange chicken',6],['Dumplings',4],['Fortune cookie',1]]]
  ];
  const tables=[107,266,424,601,777],salt=(x,y)=>FarmArt.noise(x,y);
  function make(t){
    const floor=Object.assign(document.createElement('canvas'),{width:W,height:H});
    const a=FarmPlacesArt.kit(floor);
    hall(a,t);
    const spots={},blocks=[],targets=[{kind:'portal',id:'exit',label:'Garden Plaza',to:'food-plaza',dir:'left',x:18,y:172,
      hitbox:{x:0,y:144,w:51,h:44},arrival:{x:59,y:172}}];
    for(const [id,name,sign,x] of stalls)targets.push({kind:'look',id,label:name,mall:true,court:true,x,y:141,hitbox:{x:x-78,y:37,w:156,h:103}});
    for(const x of [30,204,362,536,703,854])blocks.push({key:'divider',x:x-21,y:267,w:43,h:24});
    for(const [i,x] of tables.entries()){
      const id='table-'+i,y=234;
      blocks.push({key:id,x:x-35,y:y-15,w:70,h:32});
      spots[id]={x:x-27,y:y+1,face:'right'};
      targets.push({kind:'meal',id,label:'Sit at a table',spot:id,x:x-43,y:y+6,hitbox:{x:x-44,y:y-31,w:87,h:53}});
    }
    const seats=[{x:340,y:165,path:[{x:340,y:165},{x:174,y:181},{x:131,y:145}]},
      {x:516,y:149,face:'up',fixed:true},{x:716,y:191,path:[{x:716,y:191},{x:556,y:187},{x:722,y:147}]}];
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {name:'Independence Mall · Food court',w:W,h:H,blocks,targets,seats,spots,spawn:targets[0].arrival,bounds:{x:8,y:135,w:W-19,h:151},
      paint(d,p,n){
        d.drawImage(floor,0,0);
        if(still)return;
        for(const x of [234,259,600,780])for(let j=0;j<5;j++){
          const v=(n*7+j*2)%13;
          p.rect(x+Math.sin((v+n)*.7)*1.6,109-v,2,2,'#fffbd984');
        }
        for(let i=0;i<3;i++)p.rect(65+(i+Math.floor(n*2))%3*7,96,4,1,'#ffffd8');
      }};
  }
  function locals(t,local){
    return [
      ['rio','Rio',22,'Female',4,'#94ad82','“We always meet at the column next to the Italian place. There are two of them. We’ve never been on time.”'],
      ['anita','Anita',55,'Female',7,'#b24151','“The garlic knots come out at eleven. The people in line at ten fifty-nine? Those are my friends.”'],
      ['keith','Keith',38,'Male',9,'#39465a','“I used to spend my last quarter in the arcade. Now I spend it on the fountain. Much longer game.”']
    ].map(([id,name,age,sex,look,shirtColor,line])=>({...local('court-'+id,name,age,sex,look,{shirtColor}),mall:true,court:true,line}));
  }
  function hall(a,t){
    const {r,box,f,e,line,text:letter}=a;
    const sky=t.night?'#27375d':'#64bbf2',tile=['#dfbb96','#f0cfab','#dfb493','#f3d1a8','#bd9b83','#d2b194'];
    r(0,0,W,H,'#9d786b');
    for(let y=129;y<H;y+=11)for(let x=-(y%3)*8;x<W;x+=25){
      const i=salt(x,y);
      r(x,y,24,10,tile[i%6]);r(x,y,23,1,'#ffe6c39e');r(x+1,y+9,23,1,'#825b543c');
      if(i%3)r(x+5+i%11,y+4,i%6+2,1,'#95615325');
    }
    // Curved cream aisle and a strip of sun from the glass roof.
    for(let x=0;x<W;x++){
      const y=191+Math.round(15*Math.cos(x*.009));
      r(x,y,1,8,'#fff0cdbe');r(x,y+8,1,1,'#996b55');
      r(x,131,1,12+salt(x,1)%8,'#6b42494a');
    }
    if(!t.night)for(let j=0;j<4;j++){
      const x=236+j*67;
      f([[x,134],[x+59,134],[x+148,294],[x+89,294]],'#fff6c344');
    }
    for(const [i,row] of stalls.entries())counter(a,i,row);
    // Continuous clerestory over the counter fronts. Each point along
    // the curved soffit is a separate whole pixel step.
    r(0,0,W,40,'#837473');
    r(0,0,W,36,sky);
    for(let x=-32;x<W;x+=47){
      f([[x,0],[x+43,0],[x+22,30],[x-20,30]],t.night?'#384875':'#99e1ff');
      line(x,0,x-21,31,'#486985',3);line(x,0,x-21,31,cream);
      line(x+5,26,x+35,1,'#ffffff55',2);
    }
    r(0,14,W,3,'#4481a7');r(0,16,W,1,cream);
    for(let x=0;x<W;x++){
      const h=Math.round(19+10*Math.cos(x*.012+.35));
      r(x,35,1,8,'#71483b');r(x,h,1,44-h,'#c99872');r(x,h,1,7,'#88746f');
      r(x,h+2,1,5,'#dfcdb7');r(x,h+7,1,2,white);r(x,h+9,1,5,'#bda38c');
      r(x,h+14,1,1,'#816256');
    }
    for(let x=11;x<W;x+=27){
      const y=Math.round(31+10*Math.cos(x*.012+.35));
      e(x,y,9,4,'#ffeaad4f');e(x,y,4,2,'#ffd782');e(x,y-1,3,1,white);
    }
    for(const x of [6,177,356,540,721,891]){
      e(x,139,17,4,'#47334a57');
      box(x-9,18,19,118,'#bdacac','#644e55','#f5e7d4');
      r(x-7,21,11,105,'#f1ddc7');r(x-5,22,4,102,white);
      box(x-12,15,25,7,'#dac8bb',wood,cream);box(x-11,103,23,35,'#b76444',wood,'#efb776');
      for(let y=109;y<=133;y+=5){r(x-10,y,21,1,'#edb58d');r(x+(y%2?4:-4),y-4,1,4,'#edb58d');}
      box(x-13,101,27,5,steel,ink,'#9cafa9');r(x-12,135,25,4,steel);
      if(x===356||x===721)plant(a,x,101);
    }
    // The suspended light box over the grill.
    r(186,30,2,42,steel);r(212,33,2,42,steel);
    box(181,63,40,29,'#c2ebff',ink,white);r(207,65,12,25,'#8fc6e5');
    for(let y=70;y<91;y+=7)r(182,y,38,1,steel);r(206,63,2,28,steel);
    for(const x of tables){
      e(x,244,48,10,'#62393e55');
      for(const u of [-28,28])chair(a,x+u,238);
      box(x-20,231,4,15,steel,ink);box(x+16,231,4,15,steel,ink);
      box(x-25,215,51,20,'#786563',ink,'#fdedcd');r(x-24,216,49,15,'#ece1c8');
      box(x+5,214,10,7,steel,ink,white);r(x+7,211,6,5,white);
      if(x%2===0){box(x-18,218,18,10,'#d64537',wood);e(x-9,222,6,3,cream);r(x-12,221,7,2,'#d87b39');}
      else drink(a,x-8,225,red);
    }
    // Lattice dividers and the single long counter under the brick rail.
    for(const x of [30,204,362,536,703,854]){
      r(x-23,285,47,3,wood);
      box(x-21,265,43,24,'#8e5b48',ink,cream);
      box(x-23,259,47,9,'#302837',ink);
      for(let j=-20;j<18;j+=6)line(x+j,260,x+j+4,266,'#86757c');
      r(x-24,267,49,3,cream);
    }
    box(1,146,48,14,'#21576a',ink,cream);letter(28,151,'PLAZA',white);
    f([[4,153],[12,148],[12,158]],gold);r(10,151,5,4,gold);
    if(t.night)r(0,135,W,159,'#30224925');
  }
  function chair(a,x,y){
    a.box(x-6,y-20,13,21,'#5d5661',ink,'#a19a90');
    for(const u of [-6,4])a.r(x+u,y-1,3,7,ink);
    a.r(x-5,y-6,10,4,'#89695f');
  }
  function drink(a,x,y,c){
    a.box(x-4,y-9,8,10,c,ink,white);a.r(x-5,y-10,10,2,white);a.line(x,y-10,x+2,y-14,red);
  }
  function plant(a,x,y){
    a.box(x-6,y-8,13,8,red,wood,'#fa934b');
    for(let i=-2;i<=2;i++){a.line(x,y-8,x+4*i,y-26+Math.abs(i)*4,'#365b3c',2);a.e(x+i*4,y-24+Math.abs(i)*4,3,6,i%2?'#457741':'#899946');}
  }
  function counter(a,i,[id,name,sign,x,color]){
    const {r,e,box,text:letter,f,line}=a,L=x-91;
    r(L,39,184,99,['#b86e53','#ebc790','#e0a96d','#c9bbb2','#b92333'][i]);
    r(L,92,184,18,'#624749');
    for(const side of [-1,1]){
      const u=x+side*51;
      r(u,35,2,21,steel);e(u,49,4,3,ink);e(u,51,3,1,cream);
    }
    // Five different shop signs, including the lit slice and the café shield.
    if(i===1){
      for(const [d,col] of [[2,ink],[0,'#eb1049']])letter(x+4,52+d,sign,col,3);
    }else if(i===3){
      const crest=[[-49,55],[-26,44],[26,44],[49,55],[0,86]].map(([u,v])=>[x+u,v]);
      f(crest,ink);for(let j=1;j<crest.length;j++)line(...crest[j-1],...crest[j],'#42dafa',2);
      letter(x,51,sign,gold,2);letter(x,65,'CAFE','#ff7289');
    }else{
      box(x-59,45,119,25,cream,ink,white);
      letter(x,49,sign,i===4?red:color,2);
      letter(x,61,['SMOOTHIE','','PIZZA AND PASTA','','RICE AND NOODLES'][i],red);
    }
    for(let k=-1;k<=1;k++){
      const u=x+k*42;
      box(u-20,73,40,19,'#cce2e9',ink,white);
      r(u-18,75,36,2,k===0?color:steel);
      for(const side of [-1,1]){
        const c=[gold,'#cf7723','#dc5353','#68b052','#b85d3a','#d1987e'][(i+k+1+(side+1))%6];
        e(u+side*10,83,7,4,white);e(u+side*10,83,6,3,c);
        for(let j=-2;j<3;j++)r(u+side*10+j*2,81+salt(side*j,x)%4,2,2,j%2?red:'#579346');
        r(u+side*10-5,88,11,1,ink);
      }
    }
    box(L+3,112,179,25,[wood,'#d6d2cb','#9f6443','#faeee2','#a92e3d'][i],ink);
    for(let u=L+5;u<L+176;u+=11)for(let v=115;v<135;v+=4){
      r(u,v,i===2?1:9,i===2?4:2,i===1?(salt(u,v)%4?steel:ink):'#63323442');
    }
    box(L,108,182,7,steel,ink,'#a2afba');
    // A worker, glass sneeze guard, register and trays of tiny dishes.
    box(x+13,95,13,14,color,ink);e(x+19,96,6,6,ink);e(x+19,97,5,5,i%2?'#bb7654':'#f5bc83');
    r(x+13,91,13,4,color);r(x+10,94,14,1,ink);r(x+16,97,1,2,ink);r(x+20,97,1,2,ink);
    box(x+27,97,17,12,steel,ink,cream);r(x+29,100,13,6,'#74d6d5');drink(a,x+55,107,color);
    box(x-55,94,59,16,'#8acddd65',steel,white);
    for(let j=0;j<3;j++){
      const u=x-45+j*19;
      if(!i){drink(a,u,106,['#ca5b89',gold,'#89bc37'][j]);continue;}
      e(u,105,8,3,cream);e(u,104,7,2,j?gold:red);
      for(let k=-2;k<2;k++)r(u+k*3,102+salt(u,k)%3,2,2,k%2?red:'#448144');
      line(u-6,96,u-10,103,'#d7f6fa9a',2);
    }
    r(x-56,94,60,2,white);
  }
  const done=['Done',()=>closeModal(),'done'],bag=()=>state.farm?.pantry||[],cash=()=>state.farm?.coins??1000;
  function order(stall){
    const [id,name,,,color,items]=stall;
    function pay(item,cost){
      if(cash()<cost)return toast('Not enough game coins.');
      if(bag().length>=100)return toast('Your family bag is full.');
      if(!FarmOutings.persist(s=>{s.coins=(s.coins??1000)-cost;(s.pantry??=[]).push(item);} ))return;
      FarmPage.scene(name,'The tray slides across the counter. '+item+' is in your bag. Find a table under the skylight.',[
        ['Order something else',()=>order(stall),'again'],['Take the tray',closeModal,'done']]);
    }
    const root=show(name,canvas(160,38,name+' menu')+fine('Wilmington · $'+cash()+' in game money'),
      [...items.map(([item,cost],i)=>[item+' · $'+cost,()=>pay(item,cost),'dish-'+i]),done]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.box(0,0,160,38,color,ink,cream);a.text(80,5,stall[2],white);
    for(let j=0;j<3;j++){
      const x=35+j*45;
      a.e(x,26,16,6,ink);a.e(x,24,15,5,cream);
      if(id==='boba'||j===2&&id!=='italian'&&id!=='wok')drink(a,x,26,gold);
      else{a.e(x,22,11,5,'#dfa336');for(let k=-3;k<=3;k++)a.r(x+k*3,20+salt(x,k)%4,2,3,k%2?red:'#35834e');}
    }
  }
  const food=new Set([...stalls.flatMap(row=>row[5].map(r=>r[0])),'Cinnamon twist','Sea salt pretzel','Pretzel with cheese','Six Dollar Burger','Seasoned curls','Double pickle melt','Shoestring fries','Backyard flame burger','Onion rings']);
  function tray(){
    const items=[...new Set(bag().filter(x=>food.has(x)||x.startsWith('Giant cookie cake')))];
    const eat=x=>{
      if(!bag().includes(x))return tray();
      if(FarmOutings.persist(s=>s.pantry.splice(s.pantry.lastIndexOf(x),1))){
        FarmPage.scene('Under the skylight',x.startsWith('Giant cookie cake')?'You cut a wedge for everyone. The last piece is almost entirely frosting.':
          x==='Fortune cookie'?'The little slip reads, “You will soon be near a pair of pants.”':'You finish the '+x.toLowerCase()+'. Above you, a cloud slides across the blue glass.',[
            ['Look at the tray',tray,'again'],['Keep sitting',closeModal,'done']]);
      }
    };
    show('Under the skylight',text(items.length?'You set the tray down between the napkins.':'You found a seat. Someone has left a map with all four pants shops circled.'),
      [...items.map((x,i)=>[x,()=>eat(x),'eat-'+i]),['Keep sitting',closeModal,'done']]);
  }
  return {make,locals,tray,meet:p=>FarmPage.scene(p.name,p.line,[done]),use:o=>order(stalls.find(s=>s[0]===o.id))};
})();
