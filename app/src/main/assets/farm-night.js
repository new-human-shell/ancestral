/* A night belongs to the evening it started on, even after midnight.
   Preview nights never change the device's actual bedtime or notifications. */
'use strict';
window.FarmNight=(()=>{
  const storage='ancestral.lights-out.v1';
  let saved=null,preview=null;
  try{saved=JSON.parse(localStorage.getItem(storage));}catch{}
  function nightId(t,visiting){
    if(!t.bedtime)return null;
    const date=new Date(t.year,t.month,t.day-(t.minutes<405?1:0),12);
    return (visiting?'key':'home')+'-'+date.toDateString();
  }
  function key(t,model){
    if(FarmDay.role(model.profile)!=='jason'||(model.visiting&&!model.houseKey))return null;
    const night=nightId(t,model.visiting);
    return night&&model.profile.story?'story-'+night:night;
  }
  function resumeVisit(){
    return FarmKeys.held()?.role==='jason'&&saved?.inBed===true&&saved.night===nightId(FarmDay.time(),true);
  }
  function leaveVisit(){
    if(resumeVisit())saveRecord({...saved,inBed:false});
  }
  function read(t,model){
    const record=t.preview?preview:saved;
    return record?.night&&record.night===key(t,model)?record:null;
  }
  function remember(t,model,inBed){
    const night=key(t,model);
    if(!night)return;
    const record={night,inBed};
    if(t.preview){preview=record;return;}
    saveRecord(record);
  }
  function saveRecord(record){
    saved=record;
    try{localStorage.setItem(storage,JSON.stringify(record));}
    catch{toast('Could not save tonight’s lights on this device.');}
  }
  function timeFor(model){
    const t=FarmDay.time();
    if(window.FarmCallClock)t.key+='.'+FarmCallClock.key(t);
    if(read(t,model)){
      t.lightsOut=true;
      t.meiSleep=!t.breakfast;
      t.ramyaSleep=true;
      t.lateLaptop=false;
      t.key+='.dark';
    }
    return t;
  }
  function canSettle(t,model,house){
    if(house?.id!=='home'||!key(t,model)||t.breakfast)return false;
    const pair=FarmDay.cast(house.residents);
    return !!(pair.mei&&pair.ramya);
  }
  const lines={
    mei:['“Bunny, did you check the monitor? I think I heard a little foot.”',
      '“I’m listening. I can listen with my eyes closed.”',
      '“Scoot over a little. No, the other way. There.”',
      '“晚安，Bunny. Come get warm.”'],
    ramya:['“Bunny, come here. Your goyls are getting cold.”',
      '“You can have the remote if I can have your arm.”',
      '“One more episode. If I fall asleep, remember where we were.”',
      '“Shh. I think Mei’s asleep. Can you reach the volume?”']
  };
  const next={mei:0,ramya:0};
  function talk(a,other){
    const set=lines[a.role];
    let line=set[next[a.role]++%set.length];
    if(a.role==='ramya'&&line===set[3]&&!other?.asleep)line='“Are we all still watching, or is it just me?”';
    if(!window.FarmHearth?.talk(a,FarmDay.time(),'rabbit',null,line))FarmDay.showText(a.person.name,line);
  }
  // Satin piping, a scooped nose bridge, and two embroidered closed eyes.
  function mask(p,x,y){
    const pattern=[
      '...pppppppppp...',
      '..phhhhhhhhhhp..',
      '..pllllllllllp..',
      'ppplqllqqllqlppp',
      '..pllqqllqqllp..',
      '..pslllsslllsp..',
      '...pssp..pssp...'
    ];
    const colors={p:'#592e58',h:'#fff0e4',l:'#ef9fba',q:'#702f59',s:'#bf597e'};
    for(let j=0;j<pattern.length;j++)for(let i=0;i<pattern[j].length;i++){
      const c=colors[pattern[j][i]];
      if(c)p.rect(x-8+i,y-3+j,1,1,c);
    }
  }
  function receiver({frame,block,look,box,r,motion},x=228,y=63){
    // A cream receiver and antenna on the nightstand beside Mei.
    frame(x-7,y-12,15,12,'#a15c3d');block('monitor-stand',x-7,y-10,15,10);
    r(x-6,y-11,13,2,'#fbbd68');r(x-2,y-5,5,1,'#ffd171');
    r(x-6,y-26,2,9,'#383148');r(x-4,y-13,10,3,'#635871');
    frame(x-8,y-22,17,12,'#f4dcac');frame(x-6,y-20,11,8,'#235759','#45344b');
    r(x-5,y-14,9,1,'#78b997');r(x-3,y-17,4,3,'#a5e3b8');r(x-2,y-18,2,1,'#c7ffe5');
    motion.push(({rect,ellipse},clock)=>{
      ellipse(x-1,y-16,9,6,'#aaffdd19');
      rect(x+6,y-19,1,2,Math.floor(clock)%2?'#5df589':'#3cb370');
      rect(x-5,y-19+Math.floor(clock*3)%6,9,1,'#99ffc651');
    });
    look('baby-monitor',x+4,y+10,'Baby monitor','',box(x-10,y-27,20,28));
  }
  // In-bed positions are visual. The three wake-up spots and their paths
  // remain fixed, even if someone has stolen the whole blanket.
  const isTom=a=>a.species==='cat'&&a.person.name?.trim().toLowerCase()==='solomon';
  function load(t){
    const turn=Math.floor((t.minutes+210)%1440/54);
    const id=nightId(t,FarmLife.visiting)+'-'+turn;
    const v=FarmLife.get('quiltShift');
    return v?.id===id?v:{id,side:(t.day+turn)%2?1:-1,reach:3+turn%4,cat:(turn+t.day)%3,pillow:false,fold:false,paw:false,free:false};
  }
  function snuggle(a,self,t,clock){
    if(isTom(a))return {...a,x:-100,y:-100}; // The curled-up pose is painted over the quilt.
    if(!self&&(!a.bed||!a.asleep))return;
    const s=load(t);
    const x=self?-2:a.role==='mei'?1:s.pillow?-1:-s.reach;
    return {...a,x:a.x+x,y:a.y+Math.round(Math.sin(clock*1.63+(a.seat||0))*1.1)};
  }
  function blanket({rect:r,ellipse:e},u,v,s,n,tom){
    const x=u+(s.fold?0:5*s.side),y=v;
    r(x,y,70,22,'#685685');
    for(let i=0;i<10;i++){
      const rise=Math.round(Math.sin(i*.74+Math.cos(n*.14)*.6)),a=x+7*i;
      r(a,y+rise,7,21,i%3?'#8775af':'#937ab5');
      for(let j=0;j<2;j++){
        const b=y+6+7*j+rise;
        r(a,b,6,6,(i+j)%2?'#b69ad3':'#635088');r(a+2,b+1,2,4,'#9681bc');
        r(a+1,b+2,4,2,'#d9bce7');
      }
      r(a,y+rise,7,4,'#513e74');r(a,y+rise,7,2,'#f5dddf');
    }
    if(!tom)return;
    // The head stays still and the stripe across the flank rises and falls.
    const a=u+(s.paw?54:24+s.cat*9),b=v+(s.paw?13:6),z=Math.round(Math.sin(n*.44));
    e(a,b+4,17,4,'#502e5355');e(a,b+z,14,6,'#9e4f39');e(a,b+z-1,13,5,'#de7938');
    for(let i=0;i<4;i++)r(a+3*i-3,b+z-6,2,4,'#b85530');
    for(let i=0;i<11;i++)r(a+10+i,b-2+i%3+Math.sin(n*.19+i*.13)*i*.36,3,3,i>7?'#ffe4a1':'#d37738');
    for(const j of [-14,-6]){r(a+j,b-8,3,6,'#ad532f');r(a+j+1,b-7,2,5,'#f88c52');}
    e(a-9,b-2,6,5,'#ee9547');e(a-9,b+1,4,2,'#ffe6a8');
    for(const j of [-13,-8])r(a+j,b-2,3,1,'#613043');
    r(a-10,b,2,1,'#ae5842');e(a-1,b+3,4,2,'#ffe2a8');
  }
  function quilt(p,actors,player,sitting,t,clock){
    if(!sitting?.asleep)return;
    blanket(p,257,59,load(t),clock*8,actors.some(isTom));
  }
  function sleepIn(sitting,player,actors,t){
    if(!sitting.asleep||!t.lightsOut)return false;
    const {show,text,fine,canvas,animate,set,event,group}=FarmPage;
    const tom=actors.some(isTom),s=load(t);
    const night=['mei','jason','ramya'].map(k=>FarmSprites.create(AvatarMaker.namedPreset(k,k==='jason'?'Male':'Female'),0,null,true));
    const instructions=()=>s.free?'Your fingers have gone from missing to full of pins. Neither of them has stirred.':
      tom&&!s.paw&&s.cat===0?'Solomon is stretched across both your elbows. Your right arm is missing.':
      !s.fold?'The quilt’s gone over to '+(s.side>0?'Ramya’s':'Mei’s')+' side again. Somewhere under there is your arm.':
      !s.pillow?'Ramya has edged into the middle. Your arm is where her pillow should be.':
      tom&&!s.paw?'Solomon stretches. There are now twice as many cats in the bed.':'For one breath, there’s a little gap under your elbow.';
    const getUp=()=>{
      closeModal();
      if(FarmGame.inspect().asleep)FarmGame.back();
      if(s.free)FarmGame.note('The floor is cold. Nobody woke up.',4);
    };
    function move(action){
      let line='';
      if(action==='paw'){
        s.paw=true;line='You make a little cup at the end of the bed. He fills it.';
      }else if(action==='pillow'){
        if(tom&&!s.paw&&s.cat!==1)line='You reach for the pillow. You have the end of a tail.';
        else if(!s.fold&&s.side===1)line='The edge of the pillow is sewn into that fold of blanket, apparently.';
        else{s.pillow=true;line='One inch. Then another. You slide the pillow under her ear.';}
      }else if(action==='fold'){
        if(tom&&!s.paw&&s.cat!==2)line='Four little anchors with claws. They’ll move for a warmer spot.';
        else{s.fold=true;line='Mei takes half the quilt back without waking up.';}
      }else if(s.fold&&s.pillow&&(!tom||s.paw)){
        s.free=true;line='The hand comes out on the other side. You count five fingers by touch.';
        event('numb-arm','I managed to get up without waking anybody.');
      }else if(!s.pillow)line='She makes a small noise. You freeze. A spare pillow is just within reach.';
      else if(tom&&!s.paw)line='A paw lands on your wrist.';
      else line='Something tugs at your sleeve. It’s the hem of the quilt.';
      set('quiltShift',s);view(line);
    }
    function view(line=''){
      const root=show('The weight of everybody',canvas(134,69,'Three pillows in the moonlight'+(tom?' and a sleeping orange cat':''))+
        fine(t.label+' · '+(s.free?'Fingers tingling':'Right arm asleep'))+text(line||instructions())+
        (line?fine(instructions()):''),[
        !s.free&&['Slide your arm out',()=>move('arm'),'arm'],
        group('Make a little room',[
          !s.fold&&['Ease the quilt across',()=>move('fold'),'fold'],
          !s.pillow&&['Trade an arm for a pillow',()=>move('pillow'),'pillow'],
          tom&&!s.paw&&['Warm a spot with your feet',()=>move('paw'),'paw']
        ]),
        t.minutes===47&&['Wait, I have an idea','ideas','midnight'],
        ...(s.free?[['Go back to sleep',closeModal,'doze'],['Tiptoe out',getUp,'tiptoe']]:
          [group('Give up for now',[['Go back to sleep',closeModal,'doze'],['Get up anyway',getUp,'tiptoe']])])
      ]);
      animate(root,(p,n,d)=>{
        const {rect:r,ellipse:e}=p;
        r(0,0,134,69,'#272137');r(18,3,98,57,'#42304e');r(23,6,88,51,'#744757');
        for(let i=25;i<110;i+=5)r(i,7,2,35,'#965b5a');
        r(29,11,76,42,'#c3aec6');
        for(const x of [30,54,78]){r(x,13,24,15,'#877594');r(x+1,14,22,11,'#f5d5ca');}
        const loc=[45,65,89-(s.pillow?0:s.reach)];
        if(!s.free){r(64,25,26,6,'#784458');r(64,24,26,5,'#f6bb97');}
        if(s.pillow)e(86,23,12,7,'#fff3d4');
        night.forEach((f,i)=>d.drawImage(f.frame('down',0),loc[i]-12,10+Math.round(Math.sin(n*.18+i))));
        mask(p,loc[0],21);
        blanket(p,32,29,s,n,tom);
        r(22,50,90,7,'#673b51');r(22,50,90,2,'#b67766');
        for(const x of [17,107]){r(x,43,10,21,'#613a50');e(x+5,46,5,5,'#af715c');r(x+3,43,4,2,'#edac77');}
        if(s.free){r(61,26,6,6,'#ffd0a4');for(let i=0;i<3;i++)r(58+i*4,23-i%2*2,1,2,'#fff0a8');}
        r(0,0,134,69,'#24235247');p.poly([[0,0],[25,0],[102,69],[60,69]],'#c8ccff17');
      },130);
    }
    view();return true;
  }
  // A listening interval has a noise, then an action, then stillness. Looking
  // away early doesn't change the next interval. The player can stay and
  // watch, or advance the receiver. Neither option advances the game clock.
  const nursery=[
    ['A spring creaks.', 'Sitting up', '“Is it THIS morning?”'],
    ['A distant pspspsps.', 'Facing Teddy', '“You have to go to sleep so I can go to sleep.”'],
    ['A swish of fabric.', 'Making the bed', 'The blanket gets smoothed out six times. Then kicked off.'],
    ['Three small knocks.', 'Practicing', '“再……来……一次。Again.”'],
    ['A click and a breath.', 'Watching you', 'She looks straight at the camera. Very, very slowly, she blinks.'],
    ['A little scratch, then nothing.', 'Under the covers', 'One foot. Two feet. No feet.'],
    ['The room goes perfectly quiet.', 'Calling out', '“DADDYYYYYYYY!”'],
    ['Plastic bumps against wood.', 'A tune for Teddy', 'She hums four notes. The little phone flashes along.']
  ];
  function stir(p,index,phase,asleep){
    const {rect:r,ellipse:e}=p;
    const hide=asleep&&index===5;
    const y=asleep?62:105,x=61;
    if(asleep){
      const lift=hide?14:0,top=59-lift;
      for(let i=0;i<30;i++){
        const a=46+i,h=(index===2?Math.sin((i-phase*4)*.3)*3:hide?Math.abs(i-15)*.45:0);
        r(a,top+h,1,Math.ceil(18+lift-h),'#c77e95');r(a,top+h,1,3,'#ffedd4');
        if(i%5<3)r(a,top+6+h,1,2,'#f5beb9');
      }
      if(index===2||hide&&phase<9)r(60+(phase%4),73,5,5,'#f5dcaa');
      if(hide)return;
    }
    if(index===1){
      e(x-10,y-4,6,5,'#7e4d36');e(x-10,y-10,7,6,'#b27846');
      for(const sign of [-1,1]){e(x-10+sign*5,y-14,2,2,'#af7443');r(x-11+sign*2,y-11,2,2,'#3e2331');}
      e(x-10,y-8,3,2,'#f5cea4');
    }else if(index===3||index===6){
      for(let i=0;i<3;i++)r(72+i*5,42+y-62-(phase+i)%5,2,index===6?8:3,'#fff2d2');
    }else if(index===7){
      const i=Math.floor(phase/4)%4;
      e(98,95,13,12,'#ffffaa4d');r(91+i*5,85,3,5,'#fff9cf');
      for(let a=0;a<4;a++)r(73+a*4,39+y-62,3,a===i?8:3,'#fffada');
    }
  }
  // Draw only the nursery or tent crop. Keep the loft at native resolution
  // so Luna's face is readable against the dark fabric.
  function monitor(luna,renderLuna,memory=false,loft=false){
    const room=loft?'parents-loft':'upstairs',title=loft?'Luna’s sleeping tent':'Luna’s room';
    const w=loft?136:68,h=loft?124:62;
    showModal(title,'farm-monitor',
      '<div class="night-unit"><div class="night-top"><b>CAM 01</b><span>Night vision</span><i></i></div>'+
      '<canvas width="'+w+'" height="'+h+'" aria-label="'+title+' in night vision"></canvas>'+
      '<div class="night-readout"><strong role="status"></strong><time></time></div></div>'+
      '<div class="night-words" hidden><p role="status"></p><div class="actions"><button type="button" class="btn" data-listen>Listen longer</button><button type="button" class="btn" hidden data-tune>Hear the tune</button></div></div>'+
      '<div class="actions">'+btn('Put down','close-modal','','green')+'</div>',closeModal);
    const view=modal.querySelector('canvas'),lcd=view.getContext('2d',{willReadFrequently:true});
    const source=document.createElement('canvas');source.width=144;source.height=134;
    const d=source.getContext('2d'),brush=FarmArt.brush(d);
    let upstairs,lastKey='',tick=0;
    const lines=modal.querySelector('.night-words'),caption=lines.querySelector('p'),tune=lines.querySelector('[data-tune]');
    lines.querySelector('[data-listen]').onclick=()=>{tick=(Math.floor(tick/38)+1)*38+5;};
    tune.onclick=()=>FarmLife.open('nursery-song');
    function refresh(){
      if(!view.isConnected||!modal.open)return;
      const now=FarmDay.time(),t=loft?FarmWilmingtonVisit.local(now):now;
      if(memory){
        Object.assign(t,{recording:true,ihopBreakfast:false,minutes:1367,bedtime:true,school:false,outing:false,morningLuna:false,nap:false,cartoons:false,countdown:0,night:true,label:'10:47 PM'});
        modal.querySelector('.night-top b').textContent='LUNA · 3';
      }
      if(lastKey!==t.key){
        upstairs=FarmHouses.make(room,t);lastKey=t.key;
        // Frame the whole tent, including the lights above Luna's pillow.
        if(loft)d.setTransform(1,0,0,1,52-upstairs.spots.luna.x,84-upstairs.spots.luna.y);
      }
      const location=luna?FarmDay.location('luna',loft?'parents':'rabbit',t):null;
      const here=location===room&&(loft||!t.cartoons),asleep=here&&FarmDay.inBed('luna',location,t);
      const sprites=[];
      const live=here&&(memory||(loft||FarmLife.household)&&FarmYears.age()<=5),phase=tick%38;
      const index=(Math.floor(tick/38)+(memory?7:t.day+t.month+Math.floor(t.minutes/30)))%nursery.length;
      const alert=live&&phase>=9&&phase<28;
      lines.hidden=!live;
      if(live){
        const story=nursery[index],line=alert?story[2]:phase>=28?'The room settles.':phase>=5?story[0]:'The faint buzz of the receiver.';
        if(caption.textContent!==line)caption.textContent=line;
        if(alert&&index===7){
          tune.hidden=false;
          if(!FarmLife.get('nurseryTune'))FarmLife.set('nurseryTune',true);
          FarmLife.event('first-hum','Four notes in the dark. I thought I saw the phone light up.');
        }
      }
      upstairs.paint(d,brush,tick/4,t,sprites);
      if(here){
        const spot=asleep||loft?upstairs.spots.luna:upstairs.spots.morningLuna;
        const pose=alert?{...spot,face:index===1?'left':index===3?'right':'down',y:spot.y-(asleep?6:0)}:spot;
        sprites.push({y:spot.y,draw:()=>{
          if(!alert||!asleep||index!==5)renderLuna(d,brush,luna,pose,asleep&&!alert,tick);
          if(alert){
            d.save();
            if(loft)d.translate(spot.x-61,spot.y-66);
            stir(brush,index,phase-9,asleep);
            d.restore();
          }
        }});
      }
      sprites.sort((a,b)=>a.y-b.y).forEach(s=>s.draw());
      lcd.drawImage(source,8,8,136,124,0,0,w,h);
      const img=lcd.getImageData(0,0,w,h),pixels=img.data;
      for(let i=0;i<pixels.length;i+=4){
        const luma=(pixels[i]*3+pixels[i+1]*6+pixels[i+2])/10;
        const noise=FarmArt.noise(i,tick)%13-6;
        const c=Math.min(245,Math.max(12,Math.round((luma*1.42-39+noise)/20)*20));
        pixels[i]=c*.63;pixels[i+1]=c;pixels[i+2]=c*.77;
      }
      lcd.putImageData(img,0,0);
      lcd.fillStyle='#b0ffcd29';lcd.fillRect(0,tick%h,w,1);
      modal.querySelector('.night-readout strong').textContent=alert?nursery[index][1]:!luna?'Room empty':asleep?'Asleep':here?'Awake':'Awake · out of room';
      modal.querySelector('.night-readout time').textContent=t.label;
      tick++;
      setTimeout(refresh,250);
    }
    refresh();
  }
  function resumeBed(record){
    if(record.preview)preview=record.preview;
    else preview=null;
    if(record.saved||!saved?.night?.includes('key-')){
      const next=record.saved||null;
      localStorage.setItem(storage,JSON.stringify(next));
      saved=next;
    }
  }
  function bedState(){
    return {preview,saved:saved?.night?.includes('key-')?null:saved};
  }
  return {resumeBed,bedState,snuggle,quilt,sleepIn,canSettle,timeFor,remember,read,resumeVisit,leaveVisit,talk,mask,receiver,monitor};
})();
