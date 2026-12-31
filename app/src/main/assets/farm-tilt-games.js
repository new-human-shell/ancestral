/* Quarters share a transaction with the household's in-game cash. Browsing
   never spends a credit. Each replay goes back through the cabinet. */
'use strict';
window.FarmTiltGames=(()=>{
  const {show,scene,canvas,text,fine}=FarmPage;
  const leave=['Step away',()=>closeModal(),'leave'];
  const quarters=()=>state.farm?.quarters??0;
  const cash=()=>state.farm?.coins??1000;
  const balance=()=>quarters()+' quarter'+(quarters()===1?'':'s')+' · $'+cash()+' in game money';
  function available(){
    const t=FarmDay.time();
    if(FarmTilt.era(t)&&FarmMall.open(t)&&FarmGame.inspect().area==='food-games')return true;
    closeModal();FarmGame.changeTime();return false;
  }
  function change(back,message=''){
    function trade(cost){
      if(!available())return;
      if(cash()<cost)return change(back,'Not enough game money.');
      if(FarmOutings.persist(farm=>{
        farm.coins=(farm.coins??1000)-cost;
        farm.quarters=(farm.quarters||0)+4*cost;
      }))change(back,4*cost+' quarters clatter into the tray.');
    }
    const root=show('Change machine',canvas(224,65,'Bills go in. Quarters come out.')+
      (message?text(message):'')+fine(balance()),[
        ['$1 → 4 quarters',()=>trade(1),'one'],['$5 → 20 quarters',()=>trade(5),'five'],
        back?['Back to the game',()=>FarmNavigation.pop()||back(),'return']:leave]);
    const {r,e,box,text:label}=FarmPlacesArt.kit(root.querySelector('canvas'));
    r(0,0,224,65,'#281f46');box(12,6,200,53,'#6b538f','#1b1736','#ecb3ff');
    box(22,16,74,33,'#42224e','#221c34','#dbbeef');label(59,21,'BILLS','#ffd365',2);
    box(27,36,64,7,'#111427','#9a93a7');box(35,38,48,13,'#548864','#334455','#a4e1a8');
    label(59,42,'ONE','#d8ffcd');box(110,13,91,40,'#221c35','#473055','#ffe686');
    for(let i=0;i<Math.min(20,quarters());i++){
      const x=121+17*(i%5),y=46-8*Math.floor(i/5);
      e(x,y,7,4,'#9999b2');e(x,y-2,7,4,'#e7f6ff');e(x,y-2,4,2,'#acb6d4');
    }
  }
  function occupied(id){
    return id==='hoops'&&FarmGame.inspect().actors.some(a=>a.id==='past:tilt-kid'&&Math.hypot(a.x-291,a.y-124)<10);
  }
  function credit(id,start,back){
    if(!available())return;
    if(id==='dance'&&FarmTilt.state().playing||occupied(id))return scene('In use','Somebody’s still playing. Your quarter stays in your pocket.',[leave]);
    if(!quarters())return change(back,'You need one quarter to play.');
    if(FarmOutings.persist(farm=>{farm.quarters--;}))start();
  }
  function cabinet(title,story,choices){
    const root=scene(title,[story,balance()],choices);
    const pocket=root.querySelector('p:last-of-type');
    root.closest('form').addEventListener('farm-resume',()=>{pocket.textContent=balance();});
    return root;
  }
  function dance(){
    const choose=()=>FarmTiltDance.choose(start=>credit('dance',start,choose));
    return cabinet('Dance Dance Revolution Extreme · 8th Mix',
      'Neon Tides · Three original tracks. Play with your fingers on one pad or both.',
      [['Choose a track',choose,'select'],['Challenge a friend',()=>FarmTiltFriends.invite(),'challenge'],
      ['Get quarters',()=>change(dance),'change'],leave]);
  }
  const titles={
    'metal-slug':['Metal Slug 5','Breakwater Run','A sunset, a long pier, and a swarm of drones.'],
    tekken:['Tekken','Rooftop Rivals','You slide onto the red bench and take the left stick.'],
    hoops:['Hoop Fever','Five shots','Stop the ball under the rim. Each basket moves the target.'],
    pinball:['Orbit & Surf','Lights','Watch the sequence and tap it back.']
  };
  function game(id){
    if(id==='change')return change();
    if(id==='dance')return dance();
    const [label,title,story]=titles[id],back=()=>game(id);
    if(occupied(id))return scene(label,'“My turn! Hoop F’eva!” A ball bounces off the rim.',[leave]);
    function start(){
      if(id==='hoops')return shoot(back);
      if(id==='pinball')return FarmMallShops.use({id:'counter',store:'games'},FarmDay.time());
      FarmTiltAction.play(id==='tekken'?'duel':'runner',()=>FarmNavigation.pop()||back());
    }
    return cabinet(label,story,[
      [title+' · 1 quarter',()=>credit(id,start,back),'play'],
      ['Get quarters',()=>change(back),'change'],leave]);
  }
  function shoot(back){
    const root=show('Hoop Fever','<div class="tilt-play">'+
      '<div class="tilt-ribbon"><b class="tilt-meter" role="status">0 baskets</b><span>5 shots</span></div>'+
      '<canvas width="236" height="167" aria-label="Tap Shoot when the moving ball lines up under the rim."></canvas>'+
      '<div class="tilt-ribbon"><button type="button" data-choice="shoot">Shoot!</button></div></div>',[],'tilt-play');
    const {r,e,f,box,text:label,line}=FarmPlacesArt.kit(root.querySelector('canvas'));
    const button=root.querySelector('button[data-choice=shoot]'),status=root.querySelector('b');
    const ink='#191534',white='#fff1cd',yellow='#ffd34d',red='#ff5547',blue='#2979c6';
    let n=0,score=0,x=44,rim=118,shot=null,clock=0,last=performance.now();
    function ball(u,v,size){
      e(u,v,size,size,ink);e(u,v,size-1,size-1,'#f78239');
      r(u-size+1,v,2*size-2,1,'#873628');r(u-1,v-size+1,1,2*size-2,'#873628');
      e(u-3,v-3,2,1,'#ffcb54');
    }
    function fire(){
      if(shot||n>=5)return;
      shot={x,hit:Math.abs(x-rim)<13,at:clock};button.disabled=true;
    }
    button.onclick=fire;
    root.querySelector('canvas').onpointerdown=ev=>{ev.preventDefault();fire();};
    button.focus({preventScroll:true});
    function draw(now){
      if(!modal.open||!root.isConnected)return;
      clock+=Math.min(.07,(now-last)/1000);last=now;
      r(0,0,236,167,ink);
      for(let i=-12;i<=12;i++){
        line(118+i*7,65,118+i*11,159,'#524572');
        line(118+i*8,0,118+i*8,64,'#40395a');
      }
      for(let i=0;i<8;i++)r(0,7+i*8,236,1,'#40395a');
      f([[35,73],[201,73],[234,156],[2,156]],'#80474e');
      for(let i=0;i<10;i++)r(3,75+i*9,230,1,'#ad6355');
      box(rim-34,11,69,43,white,blue);box(rim-16,22,33,25,white,red);
      for(let i=-2;i<=2;i++){
        line(rim+8*i,46,rim+5*i,65,white);line(rim+8*i,46,rim-5*i,65,white);
      }
      e(rim,45,18,5,red);e(rim,45,15,3,ink);
      r(rim-1,76,2,77,'#ffed9c88');r(rim-13,152,26,3,yellow);
      if(!shot){
        x=Math.round(118+85*Math.sin(clock*(1.95+n*.3)));
        ball(x,136,11);
      }else{
        const q=Math.min(1,(clock-shot.at)/.9);
        const u=shot.x+(q>.7&&!shot.hit?Math.sign(shot.x-rim)*(q-.7)*57:0);
        const v=136-65*q-328*q*(1-q)+Math.max(0,q-.7)*163;
        ball(u,v,Math.round(11-4*q));
        if(q>.72){
          if(shot.hit)r(rim-15,48,31,2,red);
          label(118,92,shot.hit?'SWISH':'MISS',yellow,2);
        }
        if(q>=1){
          n++;score+=Number(shot.hit);
          status.textContent=score+' / '+n+' made';root.querySelector('span').textContent=(5-n)+' left';
          if(n===5){
            const best=Math.max(score,FarmPage.get('tilt.hoops.best',0));
            FarmPage.set('tilt.hoops.best',best);
            // The fifth shot ends the animation. Back should reach the cabinet.
            FarmNavigation.replace();
            return scene('Hoop Fever',[score+' baskets out of five. Personal best · '+best,
              score===5?'Nothing but net.':'The last ball rolls back down the ramp.'],[['Play again',()=>FarmNavigation.pop()||back(),'again'],leave]);
          }
          if(shot.hit)rim=[118,69,152,92,172][n];
          button.disabled=false;button.focus({preventScroll:true});shot=null;
        }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);return root;
  }
  return {game,change};
})();
