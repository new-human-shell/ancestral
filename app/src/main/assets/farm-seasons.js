/* The live outdoor layer changes appearance only. Historic visits keep
   their own weather. Nothing here changes collision, routes or the clock. */
'use strict';
window.FarmSeasons=(()=>{
  const {get,set,event,open,show,scene,text,fine,canvas}=FarmPage;
  const cream='#fff0bf',ink='#482e3b',red='#cb404f',gold='#ffc747',green='#2e674d',blue='#386bb4';
  const colors=[gold,red,'#91deb4','#ff9654','#b09ff3'];
  // Town lamps have a tree across the pavement. These are their ground anchors.
  const trees={
    town:[[34,115],[471,115],...[68,223,285,448,674,846].map(x=>[x,213])],
    yard:[[36,104],[112,70],[268,152],[170,212]],
    neighborhood:[[303,205],[447,228]],
    oakhurst:[[232,191],[285,191],[35,82]],
    briarwood:[]
  };
  const paths={outside:146,town:153,yard:165,neighborhood:160,briarwood:158,oakhurst:145};
  const widths={town:860,yard:288,neighborhood:568,briarwood:492,oakhurst:336};
  const mod=(n,span)=>((n%span)+span)%span;
  function foliage(p,x,y,month,clock,night){
    const {rect:r,ellipse:e}=p;
    if(month>=8&&month<=10){
      const warm=night?'#a4543a4d':month===8?'#ff973336':'#f683286e';
      e(x,y-32,11,10,warm);e(x-10,y-25,8,9,warm);e(x+8,y-24,10,9,warm);
      for(let i=0;i<19;i++){
        const u=x+(i*17%26)-13,v=y-32+(i*9%14)+i%5;
        r(u,v,3,2,night?'#c377437a':i%3?'#cd7130a8':'#d44631b0');r(u+1,v-1,2,1,night?'#e8934250':'#ffd568b0');
      }
    }
    if(month===11||month===0){
      for(let j=0;j<10;j++){
        const u=x+(j%5-2)*6,v=y-30+((j/5)|0)*9+Math.round(3*Math.sin(j*Math.PI/4));
        if(night)e(u,v,3,3,'#ffcf794d');
        r(u-1,v-1,3,3,'#4d3649');r(u-1,v,2,2,colors[j%colors.length]);
        if(Math.sin(clock*1.8+j*2)>0)r(u-1,v,1,1,cream);
      }
    }else if(month>=2&&month<=4&&!night){
      for(let j=0;j<10;j++){
        const u=x+(j*17%25)-13,v=y-32+(j*7%15);
        r(u-1,v,3,1,'#ffa8ab');r(u,v-1,1,3,cream);
      }
    }
  }
  function decorate(p,area,t,clock,camera,width,height){
    if(!t||!Object.hasOwn(paths,area))return;
    const {rect:r,ellipse:e}=p,{month,night}=t,noise=FarmArt.noise;
    const lane=paths[area],left=camera.x-20,right=camera.x+width+20;
    function crown(x,y){
      if(x>=left&&x<=right&&y>=camera.y&&y<camera.y+height+50)foliage(p,x,y,month,clock,night);
    }
    if(area==='outside'){
      crown(166,106);crown(214,106);
      for(let x=Math.min(0,Math.ceil((right+104)/214)*214);x>left-68;x-=214){
        crown(x-84,81);crown(x-94,198);crown(x+68,237);crown(x+46,250);
      }
    }else for(const [x,y] of trees[area])crown(x,y);
    for(let i=Math.floor(left/19);i<=Math.ceil(right/19);i++){
      const x=19*i+noise(i,74)%15;
      if(area!=='outside'&&(x<10||x>widths[area]-12))continue;
      if(area==='outside'&&x>253)continue;
      if(month>=8&&month<=10){
        const s=mod(clock*(6+i%3)+noise(i,1),78);
        const u=x+6*Math.sin(s*.16+i),y=lane-55+s;
        const shade=night?'#f892597d':i%2?'#db7735':'#af4e31';
        r(u,y,2,1,shade);r(u+1,y+1,2,1,shade);r(u+1,y,1,1,night?'#c37a48':gold);
        if(i%3===0)r(x,lane+9+noise(i,8)%4,3,2,shade);
      }else if(month>=2&&month<=4&&!night){
        const edge=lane+(area==='town'?31:area==='outside'?17:23)+noise(i,36)%8;
        if(area==='outside'){
          const dx=mod(x+107,214)-107;
          if(x>74&&x<183||Math.abs(dx+40)<16||Math.abs(dx+72)<13)continue;
        }
        if(noise(i,53)%5===0)continue;
        for(let j=0;j<3;j++){
          const u=x+j*4,v=edge+noise(i,j)%6;
          r(u,v,1,5,green);r(u-2,v+2,2,1,green);r(u-1,v-2,3,4,j===1?cream:blue);r(u,v-3,1,2,'#d7d5fe');
        }
      }else if(night&&month>=4&&month<=8&&Math.sin(clock*1.6+i*7)>.09){
        const u=x+6*Math.sin(clock*.72+i),v=lane+15+12*Math.sin(clock*.6+3*i);
        e(u,v,3,3,'#ffc54742');r(u,v,2,1,'#f9ff94');
      }
    }
  }

  const months='January February March April May June July August September October November December'.split(' ');
  // These are little made-up family traditions, available in their month.
  const days=[
    [1,'First light','lights','We leave the lights up for one more breakfast. Mei says the new year should see them too.'],
    [14,'Valentine’s Day','flowers','There’s a folded paper heart at every place, including Teddy’s.'],
    [18,'Bluebonnet walk','flowers','We take a sketchbook out to the verge to bring the bluebonnets home on paper.'],
    [22,'Garden morning','flowers','Ramya labels every stem. Three of them are officially called “the pretty one.”'],
    [12,'The long evening','flowers','Mei holds a sprig up to the window. Our shadows go all the way across the kitchen.'],
    [21,'Lantern bugs','fireflies','We put the jar back in the cupboard. It’s easier to see them out here anyway.'],
    [4,'A little night parade','fireflies','We take the long way round the pond. Someone’s got a sparkler. The fireflies keep better time.'],
    [13,'Crickets on the step','fireflies','There’s a cricket under the porch. Each time I get close enough to see it, the singing stops.'],
    [23,'First red leaf','leaves','Ramya has saved the first red leaf for the thickest book in the house.'],
    [31,'Halloween','pumpkin','We’ve got a pumpkin, a pencil, and almost an hour before the doorbell starts.'],
    [16,'The leaf press','leaves','Mei opens a book looking for a receipt. Three perfect yellow leaves slide out.'],
    [25,'Christmas morning','lights','I’m on a chair. Mei holds one end of the wire. Ramya is looking for the single bulb that took out the whole string.']
  ];
  const iso=(y,m,d)=>[String(y).padStart(4,'0'),String(m+1).padStart(2,'0'),String(d).padStart(2,'0')].join('-');
  const dateLabel=s=>new Date(s+'T12:00:00').toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'});
  const back=['Back to the calendar',()=>seasons(),'calendar'];
  function pageArt(root,kind,picks=[]){
    const c=root.querySelector('canvas'),a=FarmPlacesArt.kit(c);
    const {r,e,f,line,box,flowers,horizon}=a;
    const dark=kind==='lights'||kind==='fireflies'||kind==='pumpkin';
    horizon(46,dark);r(0,43,154,34,dark?'#293e42':'#87ad55');
    for(let i=0;i<15;i++)r((i*73)%154,51+i%6*4,5,1,dark?'#40604d':'#b6c95a');
    if(kind==='fireflies'){
      e(75,60,52,11,'#315469');e(76,59,47,9,'#417284');
      for(let i=0;i<11;i++)r(30+i*9,55+i%5*2,6,1,'#70a3a8');
      for(let i=0;i<3;i++){
        const x=33+44*i,y=35+(i%2?9:0),on=picks.includes(i);
        e(x,y,9,9,on?'#ffd45360':'#e1f5b214');e(x,y,5,5,on?gold:'#799566');
        e(x-2,y-3,2,3,cream);e(x+2,y-3,2,3,cream);r(x-2,y-2,5,2,ink);
        if(on)e(x,y+2,3,3,'#ffffac');
      }
    }else if(kind==='lights'){
      for(const x of [15,138])a.stamp('pine',x,61);
      let y=0;
      for(let x=12;x<=141;x++){
        y=18+Math.sin((x-12)*Math.PI/129)*17;
        r(x,y,1,2,ink);
        if((x-23)%18===0){
          const index=(x-23)/18,choice=picks[index];
          r(x-2,y,5,5,ink);e(x,y+7,4,5,ink);
          if(choice!==undefined){e(x,y+7,8,8,'#ffbd4852');e(x,y+7,3,4,colors[choice]);r(x-2,y+5,1,3,cream);}
        }
      }
    }else if(kind==='pumpkin'){
      box(73,12,8,14,green);line(76,14,85,9,green,3);
      for(const i of [-2,2,-1,1,0]){
        e(77+14*i,43,17,23,ink);e(77+14*i,42,16,22,i%2?'#e06829':'#f18e31');
      }
      for(const x of [61,93]){
        if(picks[0]===1)f([[x,26],[x-7,38],[x+7,38]],gold);
        else if(picks[0]===2)line(x-6,32,x+6,37,gold,3);
        else e(x,33,5,5,picks.length?gold:ink);
      }
      if(picks[1]===2)r(58,51,38,4,gold);
      else for(let i=-17;i<18;i++)r(77+i,picks[1]===1?48+i*i/45:55-i*i/45,1,4,picks.length>1?gold:ink);
    }else if(kind==='cake'){
      e(77,67,46,6,ink);e(77,65,46,6,cream);box(44,35,67,30,'#bf6956');
      box(41,34,73,9,picks[0]===1?'#733a37':picks[0]===2?'#fb9fb4':cream);
      for(let i=0;i<7;i++){
        const x=48+i*9;
        if(picks.length>1)e(x,54,3,3,[red,cream,blue][picks[1]]);
        if(i%2){box(x,20,5,15,'#f66476');e(x+2,16,2,4,gold);r(x+2,15,1,3,cream);}
      }
    }else{
      if(kind==='flowers')flowers(5,55,36);
      box(35,8,84,59,'#a76448',ink,cream);r(38,11,78,53,'#fff0cf');
      for(let i=0;i<5;i++){
        const x=48+i*14,y=32-11*Math.sin(i*Math.PI/4);
        line(77,58,x,y,green,2);
        if(picks[i]===undefined)continue;
        if(kind==='leaves'){
          e(x,y,6,11,[red,gold,'#cb6528'][picks[i]]);line(x,y+11,x,y-8,ink);
          for(const d of [-1,1])for(let j=0;j<3;j++)line(x,y+5-j*5,x+d*4,y+2-j*5,ink);
        }else{
          for(let j=0;j<5;j++)e(x+Math.sin(j*1.26)*5,y+Math.cos(j*1.26)*5,3,4,[blue,red,'#f0a437'][picks[i]]);
          e(x,y,2,2,cream);
        }
      }
      r(69,52,16,3,red);
    }
    return a;
  }

  const menus={
    lights:[7,['Amber','Berry','Ice green'],'Choose a bulb for each socket.','We turn off the overhead light. For a moment everyone stops what they’re doing.'],
    flowers:[5,['Bluebonnet','Paintbrush','Coreopsis'],'Which flower goes on the next stem?','A paper bouquet. The real ones are still out by the road.'],
    leaves:[5,['Crimson','Yellow','Copper'],'Which leaf goes under the paper?','I can see every vein through the paper. We’ll let the dictionary do the rest.'],
    pumpkin:[2,['Round eyes','Triangle eyes','Sleepy eyes'],'Draw a face for the jack-o’-lantern.','From halfway down the street I can tell which house is ours.'],
    cake:[2,['Vanilla','Chocolate','Strawberry'],'What should go on the cake?','Everyone starts singing in a different key. The last three notes come out together.']
  };
  const picture=label=>canvas(154,76,label);
  function craft(day,picks=[]){
    if(day.kind==='fireflies')return signal(day);
    const [length,options,first]=menus[day.kind];
    if(picks.length===length)return finish(day,picks);
    let labels=options;
    if(picks.length&&day.kind==='pumpkin')labels=['A smile','A frown','A serious mouth'];
    if(picks.length&&day.kind==='cake')labels=['Cherries','Sugar stars','Blueberries'];
    const root=show(day.title,picture(day.title)+fine(dateLabel(day.date)+' · '+(picks.length+1)+' of '+length)+
      text(!picks.length?day.line:first),[
      ...labels.map((s,i)=>[s,()=>craft(day,[...picks,i]),'pick'+i]),
      picks.length&&['Undo one',()=>craft(day,picks.slice(0,-1)),'undo'],back]);
    pageArt(root,day.kind,picks);
  }
  let audio;
  function cricket(i){
    try{
      audio??=new AudioContext();audio.resume().catch(()=>{});window.FarmScore?.duck?.(500);
      for(let j=0;j<3;j++){
        const g=audio.createGain(),s=audio.createOscillator(),t=audio.currentTime+j*.067;
        s.frequency.setValueAtTime(2140+450*i,t);s.frequency.linearRampToValueAtTime(2550+450*i,t+.032);
        g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.023,t+.009);
        g.gain.exponentialRampToValueAtTime(.0001,t+.053);s.connect(g).connect(audio.destination);s.start(t);s.stop(t+.06);
      }
    }catch{}
  }
  function signal(day,notes=Array.from({length:4},()=>Math.floor(Math.random()*3))){
    const labels=['Left','Middle','Right'];
    const root=show(day.title,picture(day.title)+text(day.line)+
      '<p role="status" aria-live="polite">Watch the four flashes, then copy them.</p>',[
      ...labels.map((name,i)=>[name,()=>pick(i),'pick'+i]),
      ['Listen to the crickets',()=>play(true),'listen'],['Show it again',()=>play(false),'again'],back]);
    const status=root.querySelector('[role="status"]'),buttons=[...root.querySelectorAll('[data-choice^="pick"]')];
    let pass=0,chosen=0;
    function play(sound){
      const run=++pass;chosen=0;
      for(const b of buttons)b.disabled=true;
      function blink(i){
        if(!root.isConnected||run!==pass)return;
        if(i===notes.length){
          for(const b of buttons)b.disabled=false;
          status.textContent='Your turn. Match the four flashes.';return;
        }
        pageArt(root,'fireflies',[notes[i]]);status.textContent=(i+1)+' · '+labels[notes[i]];
        if(sound)cricket(notes[i]);
        setTimeout(()=>{
          if(!root.isConnected||run!==pass)return;
          pageArt(root,'fireflies');setTimeout(()=>blink(i+1),200);
        },640);
      }
      blink(0);
    }
    function pick(i){
      pageArt(root,'fireflies',[i]);
      if(i!==notes[chosen]){chosen=0;status.textContent='Start again on the left, middle or right. You can replay the flashes.';return;}
      if(++chosen===notes.length)return finish(day,notes);
      status.textContent='That’s it. '+chosen+' of 4.';
    }
    play(false);
  }
  // The clock stores a base year. Convert from the year shown on the clock
  // only when waiting locally. The laptop takes an absolute calendar date.
  const homeCalendar=()=>!FarmLife.visiting&&FarmDevices.atHome();
  function daysAhead(date,t=FarmDay.time()){
    const [year,month,day]=date.split('-').map(Number);
    return (Date.UTC(year-FarmYears.age()+3,month-1,day)-Date.UTC(t.year,t.month,t.day))/86400000;
  }
  function canWait(date){
    const delta=daysAhead(date);
    return delta>=0&&delta<=7;
  }
  function waitHere(date){
    if(!homeCalendar())return false;
    if(!canWait(date)){
      FarmVoid.instructions('time travel '+date);
      return false;
    }
    const t=FarmDay.time();
    return FarmDay.waitUntil(Date.UTC(t.year,t.month,t.day+daysAhead(date,t))/60000+t.minutes);
  }
  function finish(day,picks,saved=false){
    const {kind,title,date}=day;
    const copy=kind==='fireflies'?'They answer all at once. We sit in the dark until we’ve lost count.':menus[kind][3];
    const root=show(title,picture(title)+fine(dateLabel(date))+text(copy),[
      !saved&&['Keep a picture',()=>{
        const old=get('scraps',[]);
        set('scraps',[{...day,picks},...old].slice(0,36));
        event('season-'+kind,'I kept a picture from '+dateLabel(date)+'.');album();
      },'save'],
      canWait(date)&&['Do it again',()=>{if(waitHere(date))craft(day);},'retry'],
      kind==='fireflies'&&['Play the crickets',()=>picks.forEach((i,n)=>setTimeout(()=>{if(root.isConnected)cricket(i);},n*320)),'listen'],
      saved&&[canWait(date)?'Wait for this day':'Look up the laptop command',()=>waitHere(date),'walk'],back]);
    if(kind==='lights'&&window.FarmWinter&&daysAhead(date)===0){
      FarmPage.actions([['An ornament with a train inside','christmas-tree','star']],root.querySelector('.life-actions'));
    }
    pageArt(root,kind,picks);
  }
  function album(){
    const list=get('scraps',[]);
    show('Around the year',fine('The latest 36 pictures stay in this book.'),[back,
      ...list.map((s,i)=>[s.title,()=>finish(s,s.picks,true),'scrap'+i,dateLabel(s.date)])]);
  }
  function monthGrid(y,m,t){
    const first=new Date(y,m,1).getDay(),last=new Date(y,m+1,0).getDate();
    let grid='<table style="width:100%;text-align:center;line-height:1.8"><thead><tr>';
    for(const name of ['Su','Mo','Tu','We','Th','Fr','Sa'])grid+='<th scope="col">'+name+'</th>';
    grid+='</tr></thead><tbody>';
    for(let start=1-first;start<=last;start+=7){
      grid+='<tr>';
      for(let d=start;d<start+7;d++){
        const current=d===t.day&&m===t.month&&y===t.year+FarmYears.age()-3;
        grid+='<td>'+(d<1||d>last?'':current?'<mark aria-current="date">'+d+'</mark>':d)+'</td>';
      }
      grid+='</tr>';
    }
    return grid+'</tbody></table>';
  }
  function seasons(year,month){
    const t=FarmDay.time(),now=t.year+FarmYears.age()-3,y=year??now,m=month??t.month;
    const nav='<div class="life-strip"><button class="btn small" type="button" data-month="-1">‹ Previous</button>'+
      '<button class="btn small" type="button" data-month="1">Next ›</button></div>';
    function page(html,choices){
      const root=show(months[m]+' '+y,nav+html,choices,'seasons');
      for(const b of root.querySelectorAll('[data-month]')){
        const next=new Date(y,m+Number(b.dataset.month),1);
        b.disabled=next.getFullYear()<1900||next.getFullYear()>2199;
        b.onclick=()=>seasons(next.getFullYear(),next.getMonth());
      }
      return root;
    }
    // An ordinary paper calendar on the road. Don't even read the household
    // birthday list, saved pictures or winter parcels while away.
    if(!homeCalendar()){
      const place=FarmGame.inspect().place;
      page(fine([place,dateLabel(iso(now,t.month,t.day)),t.label].filter(Boolean).join(' · '))+
        monthGrid(y,m,t),[['Step away',closeModal,'leave']]);
      return;
    }
    const [day,title,kind,line]=days[m],high=new Date(y,m+1,0).getDate();
    const selected=iso(y,m,y===now&&m===t.month?t.day:day);
    const occasions=[{title,date:iso(y,m,day),kind,line}];
    for(const p of [state.profile,...state.members]){
      const b=validBirthday(p?.birthday);
      if(b&&Number(b.slice(5,7))===m+1&&Number(b.slice(0,4))<=y){
        const date=iso(y,m,Math.min(high,Number(b.slice(-2))));
        occasions.push({title:p.name+'’s birthday',date,kind:'cake',line:'I found the box of candles in the back of the drawer. Now for the icing.'});
      }
    }
    const root=page(picture(title)+fine('Wait here up to seven days. For any other date, look up the laptop command.')+
      '<label class="field"><span>Day on the farm</span><input type="date" min="1900-01-01" max="2199-12-31" required id="season-date" value="'+selected+'"></label>',[
      ['Check this day',()=>{
        const input=root.querySelector('#season-date');
        if(input.reportValidity())waitHere(input.value);
      },'preview'],
      ...occasions.map((entry,i)=>[entry.title,()=>{if(waitHere(entry.date))craft(entry);},'date'+i,
        dateLabel(entry.date)+' · '+(canWait(entry.date)?daysAhead(entry.date)?'Wait here':'Today':'Laptop command')]),
      window.FarmWinter&&(m===11||m===0)&&['The little doors',()=>FarmWinter.calendar((m===0?y-1:y)-FarmYears.age()+3),'advent','December on the Green Line'],
      get('scraps',[]).length&&['Pictures from the year',album,'album']
    ]);
    const input=root.querySelector('#season-date'),button=root.querySelector('[data-choice="preview"]');
    input.oninput=()=>{button.textContent=!input.validity.valid?'Check this day':canWait(input.value)?'Wait for this day':'Look up the laptop command';};
    input.oninput();
    pageArt(root,kind,kind==='fireflies'?[m%3]:kind==='lights'?[0,1,2,0,1,2,0]:[1,0,2,1,0]);
  }
  FarmLife.register({seasons});
  return {decorate};
})();
