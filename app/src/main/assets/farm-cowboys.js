/* Cowboys Fit, Pflugerville. The desk tablet and the little phone app use
   one workout log. Every press counts, timing earns a bonus on the screen. */
'use strict';
window.FarmCowboys=(()=>{
  const navy='#19263e',ink='#121928',steel='#536982',silver='#9fb7be',snow='#f4f8e4',
    aqua='#76ede2',blue='#336894',grass='#268575',dark='#1b625e',orange='#f28d50',
    red='#d24e48',gold='#ffdc73',wood='#b56943',sand='#f3b97d',violet='#8b79af';
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const modes={
    run:['Treadmill','Run a lap','laps',5,'The little road on the screen runs all the way to the lake.'],
    squats:['Squat rack','Squat','reps',8,'A rubber duck on top of the rack squeaks at the end of a set.'],
    row:['Rowing machine','Pull','strokes',10,'Someone set the rowing machine to a river full of ducks.']
  };
  const w=374,h=252;
  function make(){
    const targets=[{kind:'portal',id:'exit',to:'town',label:'Main Street',dir:'down',x:187,y:238,
      arrival:{x:187,y:224},hitbox:{x:161,y:225,w:52,h:27}}],blocks=[];
    function stop(id,label,x,y,width,height){
      targets.push({kind:'look',id,label,x,y:y+9,hitbox:{x:x-width/2,y:y-height,w:width,h:height}});
      blocks.push({key:id,x:x-width/2,y:y-19,w:width,h:19});
    }
    stop('run',modes.run[0],54,95,78,62);
    stop('squats',modes.squats[0],151,95,80,66);
    stop('row',modes.row[0],253,95,90,57);
    stop('water','Water cooler',339,93,34,55);
    stop('checkin','Check-in tablet',59,207,84,45);
    const bench=window.FarmMaterials?.prop('bench',311,207,{block:'bench',w:82,h:40,label:'Towel bench'})!==false;
    if(bench)stop('bench','Towel bench',311,207,82,43);
    const patrol=(x,y,face,...points)=>({x,y,face,path:[{x,y},...points.map(([x,y])=>({x,y}))]});
    return {name:'Cowboys Fit · Pflugerville',w,h,targets,blocks,bounds:{x:10,y:70,w:w-20,h:h-80},
      spawn:{x:187,y:224},seats:[{x:78,y:169,face:'down',fixed:true},
        patrol(294,140,'left',[256,140],[256,166],[294,166])],
      spots:{ramya:patrol(176,145,'right',[210,145],[210,181],[176,181])},
      base:(d,p,time)=>interior(FarmPlacesArt.kit(d.canvas),time,bench),
      animate:(d,p,t,time)=>lights(FarmPlacesArt.kit(d.canvas),reduced()?0:t)};
  }
  function glazing(a,x,y,width,night){
    const {box,e,r,line}=a;
    box(x,y,width,46,night?'#3f507a':'#86cfe4',ink,silver);
    if(x!==11)e(x+width-21,y+13,7,7,night?snow:gold);
    else if(!night){e(x+15,y+13,10,2,snow);e(x+17,y+11,5,3,snow);}
    for(let j=0;j<width-14;j+=10){
      const ht=(j*7+3)%13+8;
      r(x+j+2,y+44-ht,10,ht,night?navy:'#548a9a');
      for(let k=5;k<ht;k+=5)r(x+j+5,y+44-k,4,2,night?gold:silver);
    }
    for(let j=6;j<width-5;j+=9)e(x+j,y+41,5,4+j%5,night?navy:dark);
    for(let j=23;j<width-7;j+=27){
      line(x+j-20,y+30,x+j-4,y+5,'#fffce73c',3);
      r(x+j,y,3,46,navy);r(x+j,y,1,46,silver);
    }
    r(x+1,y+18,width-2,2,steel);
  }
  function treadmill(a,x,y){
    const {box,e,r,line}=a;
    e(x,y-1,18,3,navy);
    for(const i of [-16,13]){
      box(x+i,y-38,4,35,silver,ink,snow);r(x+i-1,y-22,6,9,navy);
    }
    box(x-16,y-22,32,22,steel,ink,silver);box(x-11,y-21,22,20,navy);
    for(let j=0;j<6;j++)r(x-9,y-19+j*3,18,1,steel);
    for(const i of [-14,12])r(x+i,y-5,3,3,orange);
    box(x-17,y-43,34,17,steel,ink,silver);box(x-14,y-40,28,9,navy);
    for(const i of [-5,0,5])e(x+i,y-29,1,1,i===0?red:snow);
    line(x-10,y-37,x-5,y-35,aqua);line(x-5,y-35,x-1,y-39,aqua);r(x+4,y-37,7,2,gold);
  }
  function plate(a,x,y,radius,c){
    a.e(x,y,radius,radius,ink);a.e(x,y,radius-1,radius-1,c);a.e(x,y,radius-3,radius-3,navy);
    a.e(x,y,2,2,silver);a.r(x-1,y-radius+1,3,1,snow);
  }
  function rack(a,x,y){
    const {box,r,line}=a;
    box(x-38,y-13,76,14,navy,ink,silver);r(x-20,y-11,40,11,wood);
    for(let u=-18;u<20;u+=5)r(x+u,y-10,4,10,sand);
    for(const u of [-24,20]){
      box(x+u,y-54,5,53,steel,ink,silver);
      for(let j=0;j<11;j++)r(x+u+2,y-46+4*j,2,2,ink);
    }
    box(x-26,y-55,53,6,blue,ink,silver);r(x-15,y-53,30,2,snow);
    box(x-37,y-33,74,5,silver,ink,snow);
    for(const i of [-1,1]){
      box(x+i*30-3,y-42,7,23,red,ink,orange);box(x+i*35-2,y-39,4,17,steel);
      plate(a,x+i*30,y-8,8,blue);plate(a,x+i*18,y-6,6,gold);
    }
    line(x-9,y-8,x+8,y-8,navy,2);r(x-8,y-5,17,1,wood);
  }
  function rower(a,x,y){
    const {box,line,r}=a;
    for(const i of [-34,26])box(x+i,y-11,6,11,silver);
    box(x-41,y-12,82,7,silver,navy,snow);
    box(x+6,y-17,23,7,navy,ink,steel);
    plate(a,x-24,y-21,16,steel);
    line(x-23,y-23,x-16,y-41,silver,3);
    box(x-20,y-45,15,10,steel,ink,silver);r(x-18,y-42,11,4,aqua);
    line(x-23,y-20,x+4,y-24,ink,2);line(x+2,y-30,x+5,y-17,orange,3);
    line(x-9,y-23,x-4,y-11,navy,4);
  }
  function interior(a,time,bench){
    const {r,box,e,line,text}=a;
    r(0,0,w,h,ink);r(6,4,w-12,h-10,navy);
    for(let j=65;j<237;j+=16)for(let i=8;i<362;i+=16){
      r(i,j,15,15,(i+j)%32===9?'#455574':'#485c79');
      r(i+2,j+2,2,1,'#75869655');r(i+9,j+10,1,1,'#19263e66');
    }
    glazing(a,11,20,90,time.night);glazing(a,201,20,103,time.night);
    for(let i=0;i<4;i++){
      const x=307+i*14;box(x,21,14,46,blue,navy,silver);
      for(let y=25;y<32;y+=3)r(x+3,y,8,1,navy);
      r(x+3,42,3,5,silver);
    }
    for(let j=27;j<62;j+=5)r(102,j,98,1,blue);
    r(7,64,360,5,ink);r(8,65,358,2,orange);
    for(let x=15;x<355;x+=32){line(x,6,x+13,17,steel,2);line(x+13,17,x+26,6,steel,2);}
    for(let x=18;x<330;x+=74){
      box(x,10,42,6,silver,ink);r(x+2,13,38,2,snow);a.f([[x,17],[x+42,17],[x+55,64],[x-8,64]],'#d4fcff10');
    }
    box(104,7,94,24,blue,ink,silver);text(151,13,'COWBOYS FIT',snow,2);
    for(const [x,label] of [[54,'RUN'],[253,'ROW'],[339,'WATER']])a.sign(x,18,label,navy);
    box(13,72,292,25,navy,ink,steel);
    for(const x of [54,151,253]){
      r(x-17,97,34,5,aqua);r(x-9,99,18,3,dark);
    }
    treadmill(a,34,95);treadmill(a,75,95);rack(a,151,95);duck(a,151,37);rower(a,253,94);
    box(326,62,25,31,silver,navy,snow);box(330,67,17,15,steel);
    box(331,46,15,18,'#67b8cf',blue,snow);r(333,49,2,12,aqua);r(330,55,17,2,blue);
    for(const x of [333,341]){r(x,70,4,4,x===333?blue:red);r(x+1,74,2,3,snow);}
    // Three marked lanes of indoor turf.
    box(113,116,148,91,dark,ink,snow);
    for(let j=0;j<5;j++)r(116,119+j*17,142,16,j%2?dark:grass);
    for(const x of [119,164,209,254]){
      r(x,119,2,84,snow);
      for(let j=0;j<8;j++)r(x-3,122+10*j,8,1,snow);
    }
    for(const [i,x] of [142,187,232].entries()){
      text(x,122,String(i+1),snow);
      for(const y of [139,153,167,181]){line(x-5,y,x,y-4,'#96e6bd99',2);line(x,y-4,x+5,y,'#96e6bd99',2);}
    }
    for(const x of [108,262])for(const y of [120,196]){
      a.f([[x,y-8],[x-4,y+3],[x+4,y+3]],orange);r(x-2,y-2,5,2,snow);r(x-5,y+3,11,2,ink);
    }
    box(16,179,86,29,wood,ink,sand);
    for(let i=19;i<99;i+=6)r(i,184,2,22,sand);
    box(15,176,88,10,steel,ink,snow);
    box(28,160,23,19,navy,ink,silver);r(31,163,17,13,aqua);
    for(let j=0;j<4;j++)r(33+j*4,173-j*2,2,2+j*2,blue);
    for(let j=0;j<3;j++)box(80,175-j*4,17,5,snow,steel);
    a.sign(59,189,'CHECK IN',navy);
    if(bench){
      for(const x of [278,340])box(x,189,6,19,silver);
      box(270,185,82,15,wood,navy,sand);r(272,192,78,2,sand);
      for(const [x,y] of [[287,185],[298,185],[292,176]]){
        box(x-4,y-7,20,11,snow,steel);e(x-4,y-2,6,6,navy);e(x-4,y-2,5,5,snow);e(x-4,y-2,2,2,silver);
      }
      box(320,171,23,18,violet,navy,snow);r(324,179,15,1,navy);r(327,167,10,5,navy);
    }
    r(121,218,132,1,silver);r(165,217,44,3,orange);
    box(163,225,48,18,blue,ink,silver);text(187,231,'EXIT',snow);
  }
  function lights(a,t){
    for(const x of [34,75]){
      const u=Math.floor((t+x)*7)%16;
      a.r(x-8,75+u,15,1,silver);
    }
    for(let i=0;i<6;i++){
      const angle=t*1.4+i*Math.PI/3;
      a.line(229,73,229+Math.cos(angle)*11,73+Math.sin(angle)*11,steel,2);
    }
    a.e(229,73,3,3,silver);
    for(let i=0;i<3;i++)a.e(334+i*4,60-((3*i+t*5)%9),1,1,snow);
    a.e(45,164,1,1,Math.floor(t*2)%2?snow:orange);
  }
  function duck(a,x,y,face=1){
    a.e(x,y,5,3,gold);a.e(x+face*4,y-4,3,3,gold);a.r(x+face*5-1,y-5,1,1,ink);
    a.r(x+face*7-1,y-3,3,1,orange);a.r(x-3,y-1,5,2,snow);
  }
  function screen(a,id,n,score,t,beat){
    const {e,r,line,box,text}=a;
    const person=FarmLife.profile?.appearance||{};
    const skin=person.skin||sand,hair=person.hairColor||ink,shirt=person.shirtColor||red;
    const head=(x,y)=>{
      e(x,y,7,7,ink);e(x,y,6,6,skin);e(x-1,y-4,6,3,hair);
      r(x-6,y-3,3,5,hair);r(x+3,y-1,2,2,ink);r(x+6,y+1,2,2,skin);
      r(x-7,y-6,14,2,orange);r(x+3,y-5,8,2,orange);
    };
    const limb=(x,y,u,v,c)=>{line(x-2,y-2,u-2,v-2,ink,5);line(x-1,y-1,u-1,v-1,c,3);};
    if(id!=='squats'){
      a.horizon(31);r(0,31,174,43,grass);
      for(let i=0;i<10;i++)e(18*i,32,12,6,i%2?dark:grass);
    }
    const m=Math.sin(beat*Math.PI);
    if(id==='run'){
      r(0,46,174,19,wood);r(0,48,174,15,sand);
      for(let i=0;i<6;i++)r((i*34+204-t*30%204)%204,59,15,2,snow);
      const x=35+n*15,y=38-2*Math.abs(Math.sin(t*7));
      for(const j of [-1,1]){
        const stride=Math.sin(t*7)*j;
        limb(x,y+6,x+7*stride,y+12,navy);limb(x+7*stride,y+12,x+11*stride-2,y+16,blue);
        r(x+11*stride-4,y+16,7,3,snow);
        limb(x,y-5,x-6*stride,y+1,skin);limb(x-6*stride,y+1,x-7*stride+3,y+1+3*stride,skin);
      }
      box(x-5,y-7,11,16,shirt,ink,snow);head(x+2,y-13);
      duck(a,x+21,54-2*Math.sin(t*9));
    }else if(id==='row'){
      r(0,36,174,32,blue);
      for(let i=0;i<22;i++)r((i*41+216-t*18%216)%216,39+i%9*3,7,1,i%2?silver:aqua);
      const x=46+7*n,y=49+Math.sin(t*4),lean=7-13*m;
      for(let j=0;j<3;j++)duck(a,(x+40+j*16)%174,44+j*6);
      limb(x,y,x+lean,y-15,shirt);
      line(x-2,y-1,x+lean-2,y-17,shirt,6);head(x+lean,y-21);
      limb(x,y-1,x+10,y-9,navy);limb(x+10,y-9,x+20,y,navy);
      limb(x+lean,y-13,x+17-15*m,y-10,skin);
      a.f([[x-25,y],[x+30,y],[x+22,y+8],[x-18,y+8]],orange);r(x-25,y,55,2,snow);
      line(x+17-15*m,y-10,x+27-40*m,y+10,ink,2);e(x+27-40*m,y+10,4,2,gold);
    }else{
      r(0,0,174,66,navy);glazing(a,5,5,164,false);r(0,48,174,18,steel);
      for(const x of [55,118])box(x,14,5,45,navy,ink,silver);
      box(53,10,72,6,blue);duck(a,86,9);
      const x=87-m*7,y=39+10*m;
      for(const j of [-1,1]){
        limb(x,y,87+7*j+3*m,48+3*m,navy);limb(87+7*j+3*m,48+3*m,87+10*j,58,navy);
        r(85+10*j,57,8,3,snow);limb(x,y-12,x+16*j,y-10,skin);
      }
      box(x-5,y-14,12,16,shirt,ink,snow);head(x+1,y-20);
      box(x-34,y-14,69,4,silver,ink,snow);
      for(const j of [-1,1])plate(a,x+29*j,y-12,9,red);
    }
    box(0,0,38,13,navy);text(19,4,n+' OF '+modes[id][3],snow);
    box(135,0,39,13,navy);text(154,4,'HITS '+score,gold);
    box(0,65,174,17,ink);r(10,72,154,3,steel);
    r(66,68,42,11,grass);r(68,72,38,2,aqua);
    const x=87+Math.round(Math.sin(t*3)*75);
    box(x-2,66,5,15,Math.abs(x-87)<=21?gold:snow,ink);
  }
  const done=()=>['Back to the gym',closeModal,'done'];
  const app=back=>['Open Walkies',()=>FarmRamyaApp.open(back),'walkies','Ramya’s fitness log'];
  function exercise(id){
    const [name,action,unit,goal,caption]=modes[id],still=reduced();
    let n=0,hits=0,beat=-1,time=0;
    const {show,text,fine,canvas,animate}=FarmPage;
    const root=show(name,canvas(174,82,'A workout game with a duck and a moving beat marker')+
      fine(still?'Tap at your own pace.':'Tap when the marker crosses the green zone. Every tap counts.')+
      '<div role="status">'+text(caption)+'</div>',[
        [action,move,'rep'],['Finish set',finish,'finish'],done()
      ],'cowboys');
    const save=root.querySelector('[data-choice=finish]'),button=root.querySelector('[data-choice=rep]');
    save.disabled=true;
    const art=FarmPlacesArt.kit(root.querySelector('canvas'));
    function paint(){screen(art,id,n,hits,time,Math.min(1,(time-beat)*2));}
    animate(root,(_,i)=>{time=i*.05;paint();},still?0:50);
    function move(){
      if(n>=goal)return;
      n++;beat=time;
      const hit=still||Math.abs(Math.round(Math.sin(time*3)*75))<=21;
      if(hit)hits++;
      FarmDevices.sound(hit?[4,7]:[0]);
      root.querySelector('[role=status]').textContent=(hit?'On the beat! ':'')+n+' of '+goal+' · '+unit;
      button.disabled=n===goal;save.disabled=false;
      save.textContent='Save '+n+' '+(n===1?unit.slice(0,-1):unit)+' in Walkies';
      paint();
      if(n===goal)save.focus({preventScroll:true});
    }
    function finish(){
      if(!n||save.disabled)return;
      if(!FarmRamyaApp.log(id,n))return;
      save.disabled=true;
      if(n===goal){
        FarmDevices.sound([4,7,11,16]);
        FarmLife.event('cowboys-'+id,'At Cowboys Fit I finished a set on the '+name.toLowerCase()+'.');
      }
      FarmPage.scene(name,[n+' '+(n===1?unit.slice(0,-1):unit)+' saved in Walkies. '+hits+' on the beat.',
        n<goal?'You leave the machine ready for the next person.':id==='run'?'The duck wins by a beak.':
          id==='row'?'Three yellow ducks paddle into your wake.':'The duck squeaks. Someone at the water cooler squeaks back.'],
        [app(desk),['Another set',()=>exercise(id),'again'],done()]);
    }
  }
  function desk(){
    FarmPage.scene('Cowboys Fit','Avery turns the tablet around. “Pick a station. Ramya hooked up the machines to Walkies.”',[
      ...Object.entries(modes).map(([id,[name]])=>[name,()=>{closeModal();FarmGame.walkTo({kind:'look',id});},id]),
      app(desk)]);
  }
  function look(target){
    const id=target.id;
    if(Object.hasOwn(modes,id))return exercise(id);
    if(id==='checkin')return desk();
    if(id==='water')return FarmPage.scene('Water cooler','One last bubble takes its time getting to the top.',[
      ['Drink a cup and log it',()=>{
        if(FarmRamyaApp.log('water',1))FarmPage.scene('Water cooler','One cup saved in Walkies.',[app(desk),done()]);
      },'drink'],done()]);
    return FarmPage.scene('Towel bench','Avery folds the top towel into a swan. You try it. Yours looks like a duck.',[
      ['Try another station',desk,'station'],app(desk),done()]);
  }
  return {make,look};
})();
