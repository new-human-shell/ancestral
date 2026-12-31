/* A landmark, a resident, and a playable object for each stop. Coordinates
   are for game streets, never somebody's actual home or place of work. */
'use strict';
window.FarmVisits=(()=>{
  const towns={
    saltlake:['Salt Lake City','Wasatch Walk','Judy’s','judy','#65567c','#bf6d54','A stack of flash cards','Mountain lookout','Cocoa stand','BOOKS'],
    pasadena:['Pasadena','Arroyo','Piano room','janelle-keller','#417375','#efaf61','The piano','Arroyo bridge','Citrus stall','MUSIC'],
    woodstock:['Woodstock','Main Street','Samia’s','samia','#395850','#b44844','Window seat','Valley overlook','The bell tower','PRINTS'],
    rockyriver:['Rocky River','Riverside','Yoga studio','abbey','#315372','#409478','A rolled mat','River steps','Boat shed','OARS']
  };
  const ink='#28223b',cream='#ffe9b3',gold='#edaf50',wood='#914e37',sea='#417e9c';
  const get=id=>towns[id.split('-')[0]],home=id=>id.endsWith('-home');
  const has=id=>!!get(id)&&/^[a-z]+-(street|home)$/.test(id);
  const scene=(name,lines,actions=[])=>FarmPage.scene(name,lines,[...actions,['Keep walking',()=>closeModal(),'leave']]);
  function outside(a,city,time){
    const {r,e,f,box,line,text,sign}=a,{sin,round}=Math;
    const [,title,door,,far,tile,,,,shop]=towns[city];
    const snow=city==='saltlake',sun=city==='pasadena',hill=city==='woodstock',river=city==='rockyriver';
    const lawn=hill?'#758946':snow?'#86a4a3':sun?'#b1ac60':'#78a479';
    r(0,0,524,288,sun?'#9fdbda':snow?'#bbdcea':'#e4d3ba');
    for(let y=0;y<5;y++)r(0,35+8*y,524,8,['#f6dec1','#f8d1a7','#e8ac8c','#cb9592','#b8888d'][y]);
    e(124,36,17,17,'#fff3ca');
    for(let i=0;i<5;i++){
      const x=35+i*115;
      if(snow||sun){
        const y=(i*23)%27+(snow?4:25);
        f([[x-104,94],[x-36,y+22],[x-20,y+18],[x,y],[x+80,94]],far);
        f([[x,y],[x+80,94],[x+20,70]],snow?'#987f96':'#85968a');
        if(snow)f([[x-36,y+22],[x-19,y+17],[x,y],[x+25,y+29],[x+4,y+17],[x-4,y+26],[x-10,y+18]],'#fffaec');
      }else e(x,98+round(12*sin(i*2)),100,58,far);
    }
    r(0,80,524,208,lawn);
    for(let x=0;x<524;x+=8){
      const y=85+round(sin(x*.1)*3);
      e(x,y,9,13+Math.abs(round(8*sin(x*.061))),hill?'#5d6539':'#32604f');
    }
    if(river||sun){
      r(0,95,524,42,sea);
      for(let i=0;i<66;i++)r((i*71+round(time*6))%520,98+i*11%35,5+i%11,1,'#baddc6');
      for(let i=0;i<6;i++){
        box(8+i*41,89,33,46,'#d9b493',wood);e(24+i*41,125,13,23,sea);
      }
      box(0,85,252,6,'#ebddbb',wood,cream);
    }
    for(let i=0;i<130;i++)r(i*113%524,136+i*17%145,2+i%4,2,i%2?'#d2c576':'#608562');
    r(0,153,524,42,'#ecbd88');r(0,154,524,2,cream);r(0,192,524,3,'#a56551');
    r(0,202,524,47,'#544c57');
    for(let x=4;x<524;x+=27)r(x,224,15,2,'#efc169');
    for(const [x,w,label] of [[302,122,door],[436,92,shop]]){
      const k=x-w/2;
      box(k+5,77,w,77,'#5f413a',ink);box(k,78,w,72,sun?'#ffeaba':'#c99169',ink,cream);
      if(sun){
        for(let j=0;j<4;j++)box(k-6,62+j*5,w+12,6,tile,wood,gold);
        e(x,69,17,19,cream);e(x,73,9,12,far);
      }else{
        f([[k-6,84],[x,40],[k+w+6,84]],ink);f([[k-1,81],[x,45],[k+w+1,81]],tile);
        if(snow)line(k-4,81,x,42,cream,5);
        box(x-6,61,12,14,sea,ink,cream);
      }
      for(const i of [-1,1]){
        box(x+i*31-9,113,18,22,far,wood,cream);r(x+i*31-1,114,2,19,cream);r(x+i*31-8,123,16,2,cream);
        r(x+i*31-9,137,19,5,'#438051');e(x+i*31,136,5,3,tile);
      }
      box(x-11,111,22,39,wood,ink,gold);box(x-8,115,16,15,sea,ink,cream);r(x+6,135,2,3,gold);
      sign(x,98,label.toUpperCase(),far);
    }
    if(hill){
      box(165,54,37,92,wood,ink,cream);f([[155,55],[183,12],[213,55]],ink);e(183,73,12,12,cream);
      line(183,74,183,64,ink,2);line(183,74,191,79,ink,2);
    }
    box(142,120,82,28,wood,ink);box(136,114,94,9,cream,ink);
    for(let i=0;i<9;i++){
      box(137+i*10,101,10,15,i%2?cream:tile,ink);
      if(sun)e(148+i*8,121-i%2*4,4,4,'#ff941c');else r(148+i*8,121,3,13,gold);
    }
    for(const x of [24,107,496]){
      const y=137;r(x-3,y-53,6,55,wood);
      if(sun)for(let j=0;j<7;j++){
        const v=(j-3)*10;f([[x,83],[x+v,59+Math.abs(v)],[x+v*.8,74+Math.abs(v)]],'#246449');
      }else for(let j=0;j<3;j++){
        const c=hill?['#9e442f','#dc682f','#eca641']:['#285e4b','#4d8050','#80ae5b'];
        e(x-j*2,99-j*12,22-j*3,22-j*2,c[j]);
      }
    }
    box(42,125,44,6,wood,ink);box(42,138,44,5,wood,ink);
    for(const x of [47,77])r(x,143,4,8,ink);
    sign(76,262,title.toUpperCase(),far);
    if(river){r(0,273,524,15,sea);for(let j=0;j<38;j++)r((j*73+round(time*4))%524,275+j%11,9,1,'#96d1c6');}
    sign(32,178,'< HUB',far);
  }
  function inside(a,city,time){
    const {r,e,f,box,line,sign}=a;
    const [,title,room,,far,tile]=towns[city];
    r(0,0,330,222,ink);box(7,7,316,208,'#edce9f',ink,cream);
    for(let j=0;j<18;j++)r(9,83+j*7,312,6,['#b87856','#af6948','#c18355'][j%3]);
    r(8,79,314,6,wood);
    for(const x of [31,218]){
      box(x,14,74,55,'#83b3c8',ink,cream);e(x+45,33,10,10,cream);
      f([[x+1,64],[x+26,29],[x+44,55],[x+59,39],[x+72,66]],far);
      r(x+36,15,3,53,cream);r(x+2,44,70,3,cream);
    }
    sign(164,40,room.toUpperCase(),far);
    box(83,120,164,60,far,ink,cream);box(89,125,152,50,tile,cream);
    for(let i=0;i<12;i++)r(94+13*i,146,8,4,far);
    for(const x of [16,298]){
      box(x,76,15,13,wood,ink);for(let i=0;i<3;i++)e(x+4+i*4,71-i*4,5,8,i%2?'#275d4e':'#467946');
    }
    box(211,70,73,26,wood,ink,cream);
    for(let j=0;j<10;j++)box(216+j*6,58-j%4*2,6,23+j%4*2,[far,tile,cream][j%3],ink);
    if(city==='pasadena'){
      box(41,49,87,54,'#4d3743',ink,wood);box(38,75,93,15,cream,ink);
      for(let j=0;j<18;j++){r(42+j*5,77,1,11,ink);if(j%7!==2&&j%7!==6)r(41+j*5,77,3,6,ink);}
      const y=Math.round(Math.sin(time*1.7));e(82,49+y,15,7,'#8c7669');e(98,44+y,8,7,'#574445');
      for(const i of [-1,1]){f([[98+8*i,42+y],[98+7*i,33+y],[98+2*i,40+y]],ink);r(98+i*3,44+y,2,2,gold);}
      line(72,47,61,39-y,ink,3);line(61,39-y,56,44,ink,3);
    }else if(city==='rockyriver'){
      for(let i=0;i<3;i++){box(39,65+i*11,82,11,i%2?tile:far,ink,cream);e(119,70+i*11,6,6,ink);e(119,70+i*11,4,4,cream);}
    }else if(city==='woodstock'){
      box(40,76,88,23,far,ink,cream);box(37,66,29,20,tile,ink);box(95,64,26,20,cream,ink);
    }else{
      box(41,80,80,19,wood,ink,gold);for(let i=0;i<4;i++)box(46+i*16,65+i%2*5,20,16,cream,ink);
      line(64,75,92,63,far,2);
    }
    sign(166,204,'STREET',far);
  }
  function make(id,t){
    const [name,title,room,who,,,object,view,store]=get(id),city=id.split('-')[0],insideNow=home(id);
    const door=(key,to,label,x,y,dir,arrival)=>({id:key,to,label,x,y,dir,kind:'portal',arrival,hitbox:{x:x-16,y:y-32,w:32,h:40}});
    const spot=(key,label,x,y,width)=>({id:key,label,x,y,kind:'look',visits:id,hitbox:{x:x-width/2,y:y-50,w:width,h:53}});
    const rect=(x,y,w,h)=>({x,y,w,h}),spawn=insideNow?{x:164,y:170}:{x:63,y:182};
    const card=home(id)?[
      door('exit',city+'-street',title,165,199,'down',spawn),spot('keepsake',object,81,106,88),spot('book','From the shelf',247,104,78)
    ]:[door('exit','crossroads','Town junction',21,178,'left',spawn),
      door(city+'-home',city+'-home',room,302,153,'up',{x:302,y:177}),spot('view',view,64,153,51),spot('shop',store,182,153,93)];
    const elders=id==='saltlake-street'&&!t.night;
    const seats=elders?[115,161].map(x=>({x,y:166,path:[{x,y:166},{x:x+25,y:177},{x:x+12,y:181}]})):[];
    return {w:insideNow?330:524,h:insideNow?222:288,name:name+' · '+(insideNow?room:title),spawn,targets:card,
      ...(elders?FarmMissionaries.street:{}),
      bounds:insideNow?rect(19,98,292,105):rect(9,150,506,117),blocks:[],seats,spots:{},
      paint(d,p,time){const a=FarmPlacesArt.kit(d.canvas);(insideNow?inside:outside)(a,city,time);
        if(t.night&&!insideNow)a.r(0,0,524,288,'#181b5261');}};
  }
  const chats={
    judy:['I know it looks like I’m studying. I’m actually trying to remember who drew the dog on this card.',
      'Is that Nero?','Of course it is. Look at all that black fur. I used to find it inside my textbooks.'],
    'janelle-keller':['You want to hear what the cat’s been working on?','Is it finished?','No. He’s only got as far as the left paw. Try the piano.'],
    samia:['I can tell who’s coming up Main Street from here.','You can see that far?','I can hear the loose board on the step. Sit by the window.'],
    abbey:['My first gymnastics coach used to say, “Find a spot that won’t move.”','What did you pick?','My mom. It worked until she stood up to cheer.']
  };
  function locals(id,t,local){
    if(id==='saltlake-street'&&!t.night)return FarmMissionaries.locals('saltlake').map(p=>({...p,visits:id}));
    if(!home(id)||FarmDogs.day(t)<20260101)return [];
    const key=get(id)[3],p=FarmPeople.profile(key);
    const profile=key==='judy'?{age:FarmPeople.age(key,t),appearance:{...FarmStudents.friends.judy,shirtColor:'#312b37',glasses:6}}:FarmSixGuests.look(key,true);
    const person=local(key,p.first,profile.age,'Female',5,profile.appearance);
    return [{...person,visits:id,cardKey:key,historyId:key,studentSeat:{x:178,y:134,face:'down',fixed:true}}];
  }
  function meet(p,t){
    if(p.mission)return FarmMissionaries.talk(p,t);
    const [line,question,answer]=chats[p.cardKey];
    const choices=[[question,()=>scene(p.name,['“'+answer+'”']),'reply']];
    if(!FarmLife.visiting)choices.push(['Exchange cards',()=>FarmCards.exchange(p,p.visits,t),'cards']);
    scene(p.name,['“'+line+'”'],choices);
  }
  const places={
    saltlake:['The last light moves up the snowy ridge. Down here, every porch has already turned its lights on.',
      'The cocoa comes with a flash card tucked under the saucer. Someone has drawn a dog on the back.',
      'A high school yearbook from Wilmington, a Tar Heel bookmark and a medical school program, six years apart.'],
    pasadena:['From the parapet you can hear a piano scale floating up the arroyo. It stops on the third note.',
      'Three oranges roll from one end of the scale to the other. Low, high, low.',
      'A photo of Wilmington sits inside a piano score. A paw print covers the clef.'],
    woodstock:['The hills grow paler as they recede. The last ridge is almost the color of the sky.',
      'The bell strikes twice. Then, a little late, a third time. There’s a scribble in the ledger. “July 8. Leave the window open.”',
      'There are two pictures of Main Street. A restaurant has changed hands. The step is still crooked.'],
    rockyriver:['The river is very still here. A little farther out, the surface crinkles like fabric.',
      'The paddles hang in pairs. Somebody has painted a tiny balance beam along the top of the rack.',
      'A faded meet program is tucked into a yoga book. Both pages have the same word underlined. “Balance.”']
  };
  function use(target,t){
    const city=target.visits.split('-')[0],row=places[city],i=['view','shop','book'].indexOf(target.id);
    if(i>=0)return scene(target.label,[row[i]]);
    const [intro,notes,pattern,end]={
      saltlake:['A dog is hiding on the back of one of three cards. The ink has bled through a little.',['Blank','Two ears','A star'],[1],'Nero, with one ear folded over. The next card says “Good boy.”'],
      pasadena:['Three penciled paw prints sit on the keyboard. Low, high, low.',['Low','High'],[0,1,0],'The cat adds a fourth note with his tail.'],
      woodstock:['Copy the bell. Two quick strikes, a pause, then one more strike.',['Bell','Wait'],[0,0,1,0],'Someone on the other side of the street taps back.'],
      rockyriver:['Can you remember the sequence? Find your spot, lift a foot, then bring it home.',['Look','Lift','Land'],[0,1,2],'The mat springs back under your heel. Abbey’s chalk prints are still there.']
    }[city];
    function play(step,wrong){
      if(step===pattern.length)return scene(target.label,[end],[['Play again',()=>play(0),'again']]);
      scene(target.label,[intro,wrong?'Try that once more.':pattern.slice(0,step).map(n=>notes[n]).join(' · ')].filter(Boolean),
        notes.map((note,n)=>[note,()=>play(pattern[step]===n?step+1:0,pattern[step]!==n),'tone'+n]));
    }
    play(0);
  }
  return {has,make,locals,meet,use};
})();
