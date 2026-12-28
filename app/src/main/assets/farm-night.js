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
  function receiver({frame,block,look,box,r,e,motion}){
    // A cream receiver and antenna on the nightstand beside Mei.
    frame(221,51,15,12,'#a15c3d');block('monitor-stand',221,53,15,10);
    r(222,52,13,2,'#fbbd68');r(226,58,5,1,'#ffd171');
    r(222,37,2,9,'#383148');r(224,50,10,3,'#635871');
    frame(220,41,17,12,'#f4dcac');frame(222,43,11,8,'#235759','#45344b');
    r(223,49,9,1,'#78b997');r(225,46,4,3,'#a5e3b8');r(226,45,2,1,'#c7ffe5');
    motion.push(({rect,ellipse},clock)=>{
      ellipse(227,47,9,6,'#aaffdd19');
      rect(234,44,1,2,Math.floor(clock)%2?'#5df589':'#3cb370');
      rect(223,44+Math.floor(clock*3)%6,9,1,'#99ffc651');
    });
    look('baby-monitor',232,73,'Baby monitor','',box(218,36,20,28));
  }
  // Draw the actual upstairs floor at half resolution. Only the nursery crop
  // enters the display. Nothing is read from a real camera or a network.
  function monitor(luna,renderLuna,memory=false){
    showModal('Luna’s room','farm-monitor',
      '<div class="night-unit"><div class="night-top"><b>CAM 01</b><span>Night vision</span><i></i></div>'+
      '<canvas width="68" height="62" aria-label="Luna’s room in night vision"></canvas>'+
      '<div class="night-readout"><strong role="status"></strong><time></time></div></div>'+
      '<div class="actions">'+btn('Put down','close-modal','','green')+'</div>',closeModal);
    const view=modal.querySelector('canvas'),lcd=view.getContext('2d',{willReadFrequently:true});
    const source=document.createElement('canvas');source.width=144;source.height=134;
    const d=source.getContext('2d'),brush=FarmArt.brush(d);
    let upstairs,lastKey='',tick=0;
    function refresh(){
      if(!view.isConnected||!modal.open)return;
      const t=FarmDay.time();
      if(memory){
        Object.assign(t,{recording:true,ihopBreakfast:false,minutes:1367,bedtime:true,school:false,outing:false,morningLuna:false,nap:false,cartoons:false,countdown:0,night:true,label:'10:47 PM'});
        modal.querySelector('.night-top b').textContent='LUNA · 3';
      }
      if(lastKey!==t.key){upstairs=FarmHouses.make('upstairs',t);lastKey=t.key;}
      const location=luna?FarmDay.location('luna','rabbit',t):null;
      const here=location==='upstairs'&&!t.cartoons,asleep=here&&FarmDay.inBed('luna',location,t);
      const sprites=[];
      upstairs.paint(d,brush,tick/4,t,sprites);
      if(here){
        const spot=asleep?upstairs.spots.luna:upstairs.spots.morningLuna;
        sprites.push({y:spot.y,draw:()=>renderLuna(d,brush,luna,spot,asleep,tick)});
      }
      sprites.sort((a,b)=>a.y-b.y).forEach(s=>s.draw());
      lcd.drawImage(source,8,8,136,124,0,0,68,62);
      const img=lcd.getImageData(0,0,68,62),pixels=img.data;
      for(let i=0;i<pixels.length;i+=4){
        const luma=(pixels[i]*3+pixels[i+1]*6+pixels[i+2])/10;
        const noise=FarmArt.noise(i,tick)%13-6;
        const c=Math.min(245,Math.max(12,Math.round((luma*1.42-39+noise)/20)*20));
        pixels[i]=c*.63;pixels[i+1]=c;pixels[i+2]=c*.77;
      }
      lcd.putImageData(img,0,0);
      lcd.fillStyle='#b0ffcd29';lcd.fillRect(0,tick%62,68,1);
      modal.querySelector('.night-readout strong').textContent=!luna?'Room empty':asleep?'Asleep':here?'Awake':'Awake · out of room';
      modal.querySelector('.night-readout time').textContent=t.label;
      tick++;
      setTimeout(refresh,250);
    }
    refresh();
  }
  return {canSettle,timeFor,remember,read,resumeVisit,leaveVisit,talk,mask,receiver,monitor};
})();
