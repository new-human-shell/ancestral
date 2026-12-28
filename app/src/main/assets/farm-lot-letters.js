/* Wanted, offered, left at the office. Each tiny ad can still be
   answered when the Saturday on which it appeared is long past. */
'use strict';
window.FarmLotLetters=(()=>{
  const B=FarmLotBuild,G=FarmLotGoods,T=FarmLotTown,H=FarmLotFolk,A=FarmLotArt,U=FarmLotPlan;
  const {text,canvas,fine}=FarmPage;
  const projectRow=['Twelve things for the park',()=>projects(),'projects'];
  const wallRow=['On the office wall',()=>wall(),'wall'];
  function drawPerson(a,k,done,n=0){
    const {e,r,box}=a,job=H.job(k),q=B.state();
    const b=q.sites.find(b=>b?.type===job)||{type:job,color:G.idx(job)%6,level:1};
    const z=A.theme(q);A.grass(a,176,81,z);A.path(a,0,58,176,23,z);
    A.fence(a,0,48,176);A.tree(a,19,52,z,9,true);
    FarmLotShops.house(a,121,68,b,q,false);
    FarmWireFigures.actor(a,k,52,74,done?'down':'right',0,1.87,true,FarmYears.age());
    box(65,59,16,11,A.C.wood,A.C.edge,A.C.cream);
    FarmLotShops.token(a,G.rows(H.gift(k))[0],73,59);
    if(done)FarmSkyArt.sparkle(a,70,38,n,A.C.white);
  }
  function ads(scope=0){
    const q=B.state();
    if(!q.started)return U.start();
    const shift=H.shift(q.day);
    const options=scope===0?shift:scope===1?H.keys.filter(k=>!B.has(k,q)):H.keys;
    const priority=k=>B.has(k,q)?2:G.covers(q.stock,H.gift(k))?0:1;
    if(scope===1)options.sort((a,b)=>priority(a)-priority(b));
    const root=U.panel('The want ads',U.account(q)+
      '<div class="lot-tools">'+U.tool('shift','Here')+U.tool('open','Wanted')+U.tool('all','All 40')+'</div>'+
      fine(['At the market this month.','Things you can bring today come first.','Everyone who’s ever left a card here.'][scope]+' · '+B.amount()+' of 40 delivered.'),[
      ...options.map(k=>[H.name(k)+' · '+H.ticket(k),()=>ask(k),'ask-'+k,
        B.has(k,q)?'✓ '+H.people[k][5]:(G.covers(q.stock,H.gift(k))?'Ready · ':'')+G.words(H.gift(k))]),
      B.amount()>0&&wallRow,projectRow,U.shop,U.office,B.back
    ]);
    U.bind(root,{shift:()=>ads(0),open:()=>ads(1),all:()=>ads(2)});
  }
  function ask(k){
    if(!H.has(k))return ads();
    const q=B.state();if(!q.started)return U.start();
    const [stall,want,title,question,answer,token]=H.people[k];
    const name=H.name(k),kept=B.has(k,q),can=G.covers(q.stock,want),next=H.turn(q.day,k);
    const show=()=>ask(k);
    const root=U.panel(title,U.account(q)+canvas(176,81,name+' · '+G.name(stall))+
      '<b>'+esc(name)+'</b>'+text(question)+
      (kept?text(answer)+fine('Left at the office · '+token):
        text(G.words(want))+fine(can?'You have it all.':'Still need '+G.words(G.short(want,q.stock))))+
      fine(next===0?'At the market this Saturday.':'At the market again in '+G.label(q.day+next)+'.'),[
      !kept&&(can?['Bring it over',()=>{if(B.grant(k)){FarmScore.arrival(H.keys.indexOf(k));show();}},'bring','5 coins back · a regular helper at '+G.name(stall)]:
        ['Check the supply boat',()=>FarmLotTrade.stock(want,show),'order']),
      kept&&wallRow,kept&&['Call at home',()=>FarmFlatDoor.door(k),'house'],
      ['Show me '+G.name(stall),()=>{const i=B.first(stall);if(i>=0)U.manage(i);else{
        const free=q.sites.indexOf(null);if(free>=0)U.permit(free,stall);else U.plan();
      }},'site'],U.order,U.office,B.onLot()&&B.close,B.back
    ],kept?'turnstile':'yardbell');
    drawPerson(FarmPlacesArt.kit(root.querySelector('canvas')),k,kept,7);
  }
  function projects(){
    const q=B.state();
    U.panel('On the station fence',U.account(q)+fine(B.works(q)+' of 12 projects. Open proposals stay here until you get around to them.'),[
      ...T.plans.map(([title,cost],m)=>m<=q.day&&[(B.granted(m,q)?'✓ ':'')+title,()=>project(m),'plan'+m,
        T.issues[m][6]+' · '+(B.granted(m,q)?G.months[m]:G.words(cost))]),
      U.paper,U.order,U.office,B.back
    ]);
  }
  function project(m=B.state().day%12){
    const q=B.state();if(!q.started||!Number.isInteger(m)||m<0||m>Math.min(11,q.day))return U.start();
    const [title,cost,question,...options]=T.plans[m],host=T.issues[m][6],answer=q.projects[m];
    const done=B.granted(m,q),can=G.covers(q.stock,cost);
    function pick(i){
      if(B.project(m,i)){FarmScore.phrase([1,0,2,4],true);project(m);}
    }
    const root=U.panel(title,U.account(q)+canvas(166,64,title)+'<b>'+esc(host)+'</b>'+text(question)+
      (done?text(options[answer][1])+fine('On the station fence · '+G.months[m]):
        text(G.words(cost))+fine('Every finished project brings 8 coins today and one extra coin each Saturday.')),[
        !done&&can&&[options[0][0],()=>pick(0),'side0'],
        !done&&can&&[options[1][0],()=>pick(1),'side1'],
        !done&&!can&&['See what’s missing',()=>FarmLotTrade.stock(cost,()=>project(m)),'order',G.words(G.short(cost,q.stock))],
        projectRow,U.paper,U.bell,U.office,B.onLot()&&B.close,B.back
      ],done?'turnstile':'yardbell');
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    const z=A.season[G.season(m)];
    A.grass(a,166,64,z);A.path(a,0,45,166,19,z);A.fence(a,0,37,166);
    A.tree(a,20,43,z,7,true);A.tree(a,153,44,z,3,true);A.pennants(a,23,6,149,6);
    if(done)FarmLotGarden.monument(a,83,44,m,answer);
    else for(let j of [0,1])FarmLotGarden.monument(a,59+48*j,44,m,j);
    A.flowers(a,24,50,19,m);A.flowers(a,122,50,19,m+1);
  }
  function wall(){
    const q=B.state(),done=H.keys.filter(k=>B.has(k,q));
    const root=U.panel('Left at the station',canvas(198,126,'Forty small things on the office wall')+
      text(done.length===40?'You look for a place to put the key. Every hook on the wall has something on it.':'There’s a tag beneath each of the little hooks.'),[
      U.order,...done.map(k=>[H.people[k][5],()=>ask(k),'tag-'+k,H.name(k)+' · '+G.label(q.help[k].day)]),
      U.office,B.back
    ],'turnstile');
    display(FarmPlacesArt.kit(root.querySelector('canvas')),q);
  }
  function display(a,q){
    const {r,e,box}=a,z=A.C;
    box(0,0,198,126,z.paper,z.edge,z.white);
    for(let j=0;j<5;j++){
      box(1,1+j*25,196,24,z.sand,z.wood,z.cream);
      for(let i=0;i<8;i++){
        const k=H.keys[i+j*8],x=i*24+14,y=j*25+20;
        box(x-10,y-18,21,20,z.paper,z.wood,z.cream);e(x,y-14,1,1,z.black);
        if(B.has(k,q)){
          souvenir(a,x,y-3,k);r(x-6,y,12,2,z.white);r(x-4,y,8,1,z.wood);
        }
      }
    }
  }
  function souvenir(a,x,y,k){
    const {box,r,e,line}=a,c=A.C,n=H.keys.indexOf(k),z=A.roofs[n%6];
    if(k==='debbie'){for(let i=0;i<5;i++)e(x-5+i*3,y-2-i%2*4,2,2,c.rust);return;}
    if(k==='breezy'){box(x-4,y-9,9,9,c.blue,c.plum,c.mint);r(x-6,y-9,13,2,c.teal);r(x-6,y-2,13,2,c.teal);return;}
    if(k==='erin'){line(x-5,y,x+4,y-10,c.wood,3);line(x-5,y-1,x+4,y-11,c.gold,2);return;}
    if(k==='isha'||k==='sakura'){FarmLotShops.token(a,'fruit',x,y);return;}
    if(k==='leda'||k==='avery'){FarmLotShops.token(a,'paper',x,y);r(x-4,y-6,7,1,c.red);return;}
    if(n%4===0){box(x-5,y-10,11,11,z[2],z[0],c.white);r(x-4,y-5,9,1,z[3]);}
    else if(n%4===1){e(x,y-5,5,5,z[0]);e(x,y-5,4,4,z[2]);e(x,y-5,2,2,c.cream);}
    else if(n%4===2){line(x-5,y-10,x+3,y-1,c.plum,3);r(x-6,y-10,4,4,z[3]);r(x+1,y-3,6,3,z[1]);}
    else{box(x-6,y-8,13,8,c.cream,z[0],c.white);r(x-4,y-6,9,2,z[1]);r(x-3,y-3,6,1,z[2]);}
  }
  return {ads,ask,projects,project,wall,display,souvenir,drawPerson,projectRow,wallRow};
})();
