/* The marks on the jamb change the family year. They do not touch the local
   clock, a contact's age, the date preview, school calendar or reminders. */
'use strict';
window.FarmYears=(()=>{
  const {get,set,event,today,open,show,scene,say,text,fine,canvas,animate,turn}=FarmPage;
  const ages=[3,5,8,15,28],titles=['The way it is now','I can reach','My own school','The first locked drawer','Back at the house'];
  const age=()=>get('age',3),future=()=>age()===28;
  const places={shelf:'In her picture book upstairs',book:'Between two pages downstairs',fridge:'Behind the red magnet',car:'Under the seat of the police car'};
  const close=['Stay a little longer',()=>closeModal(),'stay'];
  function visual(p,key,a=age()){
    if(a===3)return p;
    const luna=key==='luna',i=ages.indexOf(a);
    if(!luna&&!['jason','mei','ramya'].includes(key))return p;
    const years=luna?a:(key==='jason'?40:key==='mei'?FarmAge.mei:FarmAge.ramya)+a-3;
    const appearance={...p.appearance,visualAge:years};
    if(luna)Object.assign(appearance,{hair:[22,22,10,20,9][i],shirt:[13,5,2,1,3][i],shirtColor:['','#eda05c','#bd5869','#605d94','#306b69'][i],detail:i<3?3:2});
    else if(a===28)Object.assign(appearance,{hairColor:key==='jason'?'#ac9b91':'#655a60'});
    return {...p,age:years,birthday:null,appearance};
  }
  function player(p,area){
    const morning=window.FarmHours?.player?.(area);
    if(morning)return morning;
    if(area==='escondido-low')return window.FarmEscondido?.small?.()||p;
    if(!future()){
      const role=FarmDay.role(p),actor=visual(p,role);
      if(role!=='jason')return actor;
      const t=FarmDay.time();
      if(!t.preview)return actor; // Leave hand-edited present-day avatars alone.
      const year=t.year+age()-3;
      const stage=year>=2020?4:year>=2018?3:year>=2016?2:year>=2014?1:0;
      return {...actor,id:actor.id+'-cut'+stage,whorl:stage,
        appearance:{...actor.appearance,hair:stage===4?23:3,visualAge:Math.min(95,Math.max(18,year-1986))}};
    }
    return visual({name:'Luna',id:'older:luna',sex:'Female',appearance:AvatarMaker.namedPreset('luna','Female')},'luna');
  }
  function years(){
    const a=age();
    const girl=visual({appearance:AvatarMaker.namedPreset('luna','Female')},'luna');
    const sheet=FarmSprites.create(girl.appearance,0,a,false);
    const root=show('Marks on the door',canvas(154,76,'Five pencil marks on the same worn door frame')+
      text(a===3?'Three. The lowest mark has a little dip in it where she stood on her toes and Mei caught her.':'A possible visit · Luna at '+a+'\n'+FarmLulu.grownLine())+
      fine('Visit a year and walk around. The hour stays the same. Come back to any mark whenever you like. The future is imagined.'),[
      FarmDay.away(FarmGame.inspect().area,FarmDay.time())&&['Return to the present',FarmDay.present,'present','Home · Today · Local time · Luna at 3'],
      FarmPage.group('Pick up a visit',FarmDay.visitRows()),
      FarmPage.group('Visit a year',[FarmPage.group('Little years',ages.slice(0,3).map(choice)),FarmPage.group('Later years',ages.slice(3).map(choice))],'Luna at 3, 5, 8, 15 or 28'),
      FarmPage.group('Through the door',[
      window.FarmLater?.entry?.(),
      ['When Mei and Jason first knew one another','apartment','apartment','A reconstruction, before Ramya and Luna.'],
      ['The station in an old photo','elsewhen','elsewhen','Edmonton, Santa Barbara, California, the trading floor and Escondido.'],
      ['Letters in the house','capsule','capsule'],['Back to the diner','years','clock']])]);
    function choice(n){return [n+'   ·   '+titles[ages.indexOf(n)]+(a===n?'   ✓':''),()=>era(n),'age'+n,n===28?'Walk as Luna, twenty-five years later.':n===3?'Go home to today.':null];}
    const frame=animate(root,({rect:r,ellipse:e,poly:f},n,d)=>{
      r(0,0,154,76,'#c6845c');r(0,0,154,60,'#e9b979');r(0,57,154,4,'#7d4641');
      for(let j=0;j<4;j++)r(0,62+4*j,154,1,'#a25d47');
      r(86,0,68,62,'#513443');r(88,0,10,62,'#976048');r(91,0,4,62,'#c58756');r(100,0,54,60,'#34344d');
      r(109,4,38,32,'#664854');r(111,6,34,28,'#776299');e(135,14,5,5,'#ffda92');
      for(let j=0;j<9;j++)r(112+j*4,25+Math.sin(j)*2,4,7,'#434163');
      r(127,5,2,29,'#543c51');r(111,20,34,2,'#543c51');r(101,46,53,14,'#664852');
      f([[100,60],[151,60],[118,75],[53,75]],'#e6a76a');
      for(let j=0;j<ages.length;j++){
        const top=[40,34,27,17,12][j],on=a===ages[j];
        r(87,top,on?10:6,1,on?'#fff1a6':'#523842');
        d.font='6px monospace';d.fillStyle=on?'#8c383a':'#835539';d.fillText(ages[j],75,top+2);
      }
      e(52,64,16,3,'#9f5f49');
      const src=sheet.frame(n%46>35?'down':'right',0);
      d.imageSmoothingEnabled=false;d.drawImage(src,29,4,46,61);
      r(15,50,19,7,'#252c41');r(18,45,11,5,'#f1d7a1');r(21,44,5,2,'#be4243');
      for(const x of [18,30])e(x,57,3,3,'#342d40');
    },450);
    frame.onclick=e=>{
      const r=frame.getBoundingClientRect(),x=(e.clientX-r.left)*154/r.width,y=(e.clientY-r.top)*76/r.height;
      if(x<68||x>103||y<7||y>47)return;
      const heights=[40,34,27,17,12];
      const nearest=heights.reduce((a,v,j)=>Math.abs(v-y)<Math.abs(heights[a]-y)?j:a,0);
      FarmVoid.ticket(ages[nearest]);
    };
  }
  function era(n,after){
    if(!ages.includes(n))return;
    if(!FarmVoid.departing)return FarmVoid.ticket(n,after);
    if(!FarmLife.household&&n!==3)return scene('An album for visitors','The family keep their own letters. You can visit a memory through the photograph.',[['Step into the photograph','elsewhen'],['Meet a younger Jason','santabarbara']]);
    if(n===3)FarmDay.present();
    else{set('age',n);FarmGame.recast();}
    if(after){if(n!==3)event('year'+n,'One possible visit · Luna at '+n+'.');return after();}
    if(n===3)return scene('Three again',get('rangLater')?'The toy phone upstairs is ringing.':'A small hand at the back of your knee. The house goes on about its day.',[get('rangLater')&&['Pick up','toy'],close,['Look at the marks',years]]);
    event('year'+n,'One possible visit · Luna at '+n+'.');
    growing();
  }
  function schedule(t=FarmDay.time()){
    const place=FarmDay.location('luna','rabbit',t),older=age()===15;
    if(place==='panera')return 'At Panera until five. She’s working on the paper theater by the window.';
    if(place==='upstairs')return FarmDay.inBed('luna',place,t)?'She’s asleep upstairs.':older?'She’s upstairs working out the ending of her song.':'Upstairs, wide awake with a book.';
    if(place==='school')return older?'She’s back at her old school helping Ms. Rose.':'At school until three, with the picture book under her arm.';
    if(place==='town')return 'Out in town with Mei.';
    return older?'She’s home. She’s been borrowing old books from the shelves.':'She’s home. Try the living room.';
  }
  function growing(){
    const a=age();
    if(a===3)return open('lab');
    const paths={
      5:[['Stand at the light switch',()=>switches(),'switch'],['Put on a puppet show',()=>play(),'show'],['Teach me your word','words']],
      8:[['Invent a picture language','her-book','invent'],['Let Luna teach','school','teacher'],['Invent an alphabet','writing'],['Build a better bridge','bridge'],['Make the classroom sign','draw']],
      15:[['Build a tiny theater','her-book','theater'],['Wait outside the door',()=>knock(),'knock'],['Try her computer','gates'],['Listen to the unfinished song',window.FarmHomeSong?'home-song-teen':'mark'],['Start a book','editor']],
      28:[['Walk through the front door',()=>FarmGame.goHome(),'home'],['A secondhand upright','on-three','lift','A Saturday over the old music room'],['The old computer','old-home','computer','There are still two accounts on it.'],['Find the old theater','her-book','theater'],['My little police car',()=>relic('car'),'car'],['How I used to say it','recording','tape'],['See him before he was my father','santabarbara','before'],['Christmas, sometime later','carolina']]
    };
    show(future()?'Twenty-five years later':'Luna at '+a,fine('An imagined visit · '+(future()?'You’re walking as Luna.':'You can always go back.'))+
      text(FarmLulu.grownLine())+([8,15].includes(a)?fine(schedule()):''),[['Return to the present',FarmDay.present,'present','Home · Today · Local time · Luna at 3'],window.FarmLater?.entry?.(),...paths[a],['Letters in the house','capsule','letters'],close]);
  }
  function switches(n=0){
    const root=show('Up on tiptoe',canvas(112,53,'A wall switch and a small hand')+
      say('luna',['I don’t need the chair.','You don’t have to come up here anymore.','Will you stay till I fall asleep?'][Math.min(n,2)]),[
        n<2&&[n?'Turn it back on':'Let her switch it off',()=>switches(n+1),'switch'],
        n>0&&['Sit on the floor',()=>{event('floor','You stayed long after she could reach the switch.');scene('Five','When you get up your leg has gone to sleep too.',[['One more story','library'],close]);},'stay']]);
    animate(root,({rect:r,ellipse:e},t)=>{
      r(0,0,112,53,n===1?'#303250':'#e9b675');r(45,6,23,32,'#fff2c4');r(51,14,11,16,'#946342');r(52,n===1?22:15,9,7,'#fff6df');
      const dy=Math.round(Math.cos(t*.3)*1.5);e(56,47+dy,10,10,'#efa16d');r(53,26+dy,5,18,'#f8b584');r(45,48+dy,20,6,'#a84961');
    });
  }
  function play(){
    const cast=['Lulu','Teddy','Solomon'],n=turn('puppet',[0,1,2]);
    const w=get('words',[]).at(-1)||'Biao!';
    scene('A show behind the couch',cast[n]+' has the only speaking part. The line is “'+w+'”.',[
      ['Clap',()=>{event('show','The curtain fell. It was the good blanket.');scene('The second act','A hand comes out from under the blanket and takes your hand. You have been cast in the second act.',[['Take a bow',closeModal],['Do it again',play]]);}],
      ['Trade parts',play]]);
  }
  function knock(){
    const left=get('doorNote','');
    if(left)return scene('A scrap of paper', ['The other side of your note is covered in little boxes. It takes a minute to recognize the opening bars of the song you used to hum.','“'+left+'”','There’s room for another part.'],[['Add one','mark'],['Leave the song alone',closeModal]]);
    const root=show('A closed door',say('luna','I wanted you to hear it when it was finished. I still don’t know if I want it to have an ending.')+
      '<textarea maxlength="180" aria-label="Slip a note under the door" placeholder="Something to say, or leave it blank"></textarea>',[
       ['Slip it under the door',()=>{const s=root.querySelector('textarea').value.trim();if(!s)return toast('There’s nothing on the paper yet.');set('doorNote',s);event('note15','A note under a closed door.');closeModal();},'leave'],
       ['Give her time',()=>{event('wait15','The music started again when you got to the stairs.');FarmDevices.sound([0,2,7,null,5,4]);closeModal();}]]);
  }
  // Envelopes live in this save only. No mail, drafts or contact notes are
  // imported. A mark in the past is still there after a trip to the future.
  function letters(){
    return [{location:'shelf',to:28,from:3,author:'Daddy',date:'After bedtime',body:
      'Lulu,\n\nI just came upstairs to check on you. You’d gotten one foot out of the blanket. I put it back. Before I got to the door you’d gotten it out again.\n\nI came down here to write you something about what it was like when you were little, and now I keep looking at that foot on the monitor.\n\nMei says leave it out.\n\nI think I will.\n\nDaddy'},...get('letters',[])];
  }
  function canRead(l){return age()>=l.to&&age()>=l.from;}
  function capsule(location){
    if(!FarmLife.household)return scene('A book on a high shelf','A folded letter. Someone else’s name is on it.',[['Put it back',closeModal]]);
    if(!Object.hasOwn(places,location))location=null;
    const found=letters().map((l,i)=>[l,i]).filter(([l])=>!location||l.location===location);
    const rows=found.map(([l,i])=>[canRead(l)?'Open · '+l.author:'For Luna at '+l.to,()=>canRead(l)?read(i):scene('Still sealed',places[l.location]+'. The envelope is in '+l.author+'’s handwriting.',[['How to visit that year',()=>FarmVoid.ticket(l.to),'visit'],['Leave it here',closeModal]]),'letter'+i,places[l.location]+' · '+l.date]);
    const root=show(location?places[location]:'Letters in the house',canvas(146,45,'A hand-addressed envelope between the pages')+
      text(found.length?future()?'I almost put it back. I thought it was somebody else’s bookmark.':'The fold in the paper tells you how long it’s been here.':'A good place to hide something.')+
      fine('Each envelope has an age on the front.'),[
      ...rows,...(future()?[window.FarmLater?.entry?.()]:[['Write a letter for later',()=>write(location),'write']]),
      location&&['Elsewhere in the house',()=>capsule(),'all']]);
    animate(root,({rect:r,poly:f},n)=>{
      r(0,0,146,45,'#65424a');
      for(let j=1;j<=3;j++){r(20+j,4,102,37-j,['','#7b5d5e','#b59170','#edc58c'][j]);}
      for(let j=0;j<6;j++)r(28,9+j*4,34-j%2*10,1,'#b88f64');r(70,5,2,35,'#996643');
      r(55,11,50,26,'#92654e');r(54,10,50,25,'#ffe8ac');
      f([[54,11],[104,11],[79,28]],'#cb9568');f([[54,10],[104,10],[79,26]],'#fff0cd');
      r(77,23,5,4,'#b34347');
      for(let i=0;i<4;i++)r(15+32*i+Math.cos(n*.1+i)*5,(n+i*7)%45,1,1,'#ffe6a0');
    },180);
  }
  // Only the two formats we create here can be played from an imported letter.
  function attachments(value){
    const result={};
    if(typeof value?.picture==='string'&&value.picture.length<=200000&&/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+={0,2}$/.test(value.picture))result.picture=value.picture;
    if(typeof value?.voice==='string'&&value.voice.length<=160000&&/^data:audio\/(?:mp4|webm);base64,[a-zA-Z0-9+/]+={0,2}$/.test(value.voice))result.voice=value.voice;
    return result;
  }
  function showMedia(root,letter){
    const box=root.querySelector('.letter-media');
    if(!box)return;
    const {picture,voice}=attachments(letter);
    box.replaceChildren();
    if(picture){
      const img=new Image();img.alt='Photo tucked in the letter';img.src=picture;box.append(img);
    }
    if(voice){
      const clip=document.createElement('audio');
      clip.controls=true;clip.preload='metadata';
      clip.setAttribute('aria-label','Voice note for Luna');
      const [mime,data]=voice.slice(5).split(';base64,');
      const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
      const url=URL.createObjectURL(new Blob([bytes],{type:mime}));
      clip.src=url;box.append(clip);
      const watch=new MutationObserver(()=>{
        if(clip.isConnected&&modal.open)return;
        clip.pause();URL.revokeObjectURL(url);watch.disconnect();
      });
      watch.observe(modal,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
    }
  }
  function write(location='shelf',draft='',to=28,items={}){
    if(!FarmLife.household||future())return capsule();
    if(!Object.hasOwn(places,location))location='shelf';
    const media=attachments(items);
    let loading=false;
    const root=show('While you were asleep',fine('Pick a hiding place and the age when Luna can open your letter.')+
      '<textarea maxlength="6000" rows="7" placeholder="Dear Luna," aria-label="Letter to Luna">'+esc(draft)+'</textarea>'+
      '<div class="letter-media"></div><div class="letter-tools"><input type="file" accept="image/*" hidden>'+
      '<button type="button" data-letter="image">Add a photo</button><button type="button" data-letter="mic">Record a note</button>'+
      '<button type="button" data-letter="clear" hidden>Remove voice note</button></div>'+
      fine('You can add one picture and up to 25 seconds of your voice. Anyone with the save file can open them.')+
      '<label>Open at age <select aria-label="Open at age">'+ages.filter(n=>n>age()).map(n=>'<option '+(n===to?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
      '<label>Leave it <select aria-label="Hiding place">'+Object.entries(places).map(([k,v])=>'<option value="'+k+'" '+(k===location?'selected':'')+'>'+v+'</option>').join('')+'</select></label>',[
        ['Fold it once',()=>{
          if(loading||mic.dataset.recording||FarmWhatVoice.waiting())return toast('Finish the photo or recording first.');
          const body=root.querySelector('textarea').value.trim();if(!body)return toast('There’s still a blank page.');
          const [dest,loc]=root.querySelectorAll('select');
          const who={jason:'Daddy',mei:'Mei',ramya:'Ramya',luna:'Luna'}[FarmLife.role]||'Home';
          const l={...media,body,author:who,date:today(),from:age(),to:+dest.value,location:loc.value};
          const preview=show('For Luna at '+l.to,'<div class="life-paper">'+text(body)+'<div class="letter-media"></div></div>'+fine(places[l.location]),[
            ['Seal it and leave it here',()=>{if(!set('letters',[...get('letters',[]),l]))return;
              event('letter-written','While she slept, you left a letter in the house.');
              scene('For Luna at '+l.to,'You put everything back just as it was.',[close,['Take a ticket to the diner',()=>FarmVoid.ticket(l.to),'visit']]);},'seal'],
            window.FarmLater?.foldChoice?.(l,letters().length),
            ['Another draft',()=>write(l.location,l.body,l.to,l),'edit']]);
          showMedia(preview,l);
          preview.closest('form').addEventListener('farm-resume',()=>showMedia(preview,l));
        },'fold']]);
    const file=root.querySelector('input[type=file]'),photo=root.querySelector('[data-letter=image]');
    const mic=root.querySelector('[data-letter=mic]'),clear=root.querySelector('[data-letter=clear]');
    const live=()=>modal.open&&root.isConnected;
    function repaint(){
      showMedia(root,media);
      photo.textContent=media.picture?'Remove photo':'Add a photo';
      clear.hidden=!media.voice;
    }
    repaint();
    root.closest('form').addEventListener('farm-resume',repaint);
    clear.onclick=()=>{delete media.voice;repaint();};
    mic.onclick=()=>FarmWhatVoice.record({button:mic,valid:live,ready:voice=>{media.voice=voice;repaint();},warn:toast});
    photo.onclick=()=>{if(media.picture){delete media.picture;repaint();}else file.click();};
    file.onchange=async()=>{
      const item=file.files[0];file.value='';
      if(!item)return;
      if(item.size>24000000||!item.type.startsWith('image/'))return toast('Choose a picture under 24 MB.');
      loading=photo.disabled=true;
      const url=URL.createObjectURL(item);
      try{
        const image=new Image();image.src=url;await image.decode();
        if(!live())return;
        const c=document.createElement('canvas');
        for(const size of [920,680,480,320]){
          const scale=Math.min(1,size/Math.max(image.width,image.height));
          c.width=Math.max(1,Math.round(scale*image.width));c.height=Math.max(1,Math.round(scale*image.height));
          c.getContext('2d').drawImage(image,0,0,c.width,c.height);
          const picture=c.toDataURL('image/jpeg',.78);
          if(picture.length<=200000){media.picture=picture;repaint();return;}
        }
        throw Error();
      }catch{if(live())toast('Couldn’t add that photo. Try another.');}
      finally{loading=photo.disabled=false;URL.revokeObjectURL(url);}
    };
    root.querySelectorAll('label,select').forEach(el=>el.style.cssText='display:block;width:100%;font:inherit;color:inherit;padding:6px 0;');
  }
  function read(i){
    const letter=letters()[i];if(!letter||!canRead(letter))return capsule();
    if(window.FarmLater?.sealed?.(i,letter,()=>read(i)))return;
    event('read.'+i,'An envelope addressed to you, in '+letter.author+'’s handwriting.');
    const root=show('For Luna','<div data-score="letter" class="life-paper">'+fine(letter.date+' · Written when you were '+letter.from)+text(letter.body)+'<div class="letter-media"></div></div>'+
      (future()?text('A crease through the same word on both sides. You fold it the other way.'):''),[
       ['Put it back',closeModal,'back'],['Sit with it a little longer',()=>{root.querySelector('.life-actions').replaceChildren();},'sit'],
       window.FarmLater?.answerChoice?.(i,letter),
       future()&&['What else was on the computer?','old-home','computer']]);
    showMedia(root,letter);
    root.closest('form').addEventListener('farm-resume',()=>showMedia(root,letter));
  }
  function relic(id){
    const paths={
      ducks:['Are you pooping?','Three ducks, black background. I turn my back to them out of habit.','See the painting'],
      car:['Under the seat','One wheel still sticks. I’d forgotten the steering wheel was a little further to the left than the seat.','Turn the lights on'],
      library:['Four shelves deep','When I was little these books were part of the wall. All that time he was sitting on the other side of it, writing them.','Read one'],
      fridge:['The bottom half','I’m taller than the refrigerator. The magnet is still at my eye level at three.','Open the door'],
      'baby-monitor':['The receiver','The screen goes green. For the first time I see what she saw when she looked at me from here.','Look at the screen'],
      'master-tv':['A familiar rectangle','The sound comes on so low that you have to lean in. That was as loud as they could have it once I went to bed.','Sit at the foot of the bed'],
      ideas:['The drawer','Pages of things to try. A list of things never to build again. The same word is on both lists. A letter from Daniel folds out into a little paper chair.','Find the home directory'],
      toy:['At the bottom of the box','The numbers are mostly worn off. There’s a piece of red yarn where the cord used to be.','Dial my house'],
      wardrobe:['Three hooks','All those dresses, and Daddy’s two shirts. The hanger where the third one should be is still empty.','Look inside']
    };
    const spec=paths[id];if(!spec)return false;
    const loc=({car:'car',library:'book',fridge:'fridge'})[id];
    const go=()=>{switch(id){
      case 'ducks':return FarmSuite.look({id},FarmDay.time(),'luna');
      case 'wardrobe':return scene('The top shelf','The small wrap is folded under everything else. I know the pattern on the back better than the one on the front.',[['Unfold it','wraps'],close]);
      case 'fridge':return open('fridge');
      case 'car':return open('police',{id:'car'});
      case 'library':return open('library');
      case 'baby-monitor':return FarmGame.watchNursery(true);
      case 'toy':return open('toy');
      case 'master-tv':return FarmOutings.tv();
      default:return open('old-home');
    }};
    event('older.'+id,spec[1]);
    show(spec[0],text(spec[1]),[loc&&letters().some(l=>l.location===loc)&&['A corner of a folded page',()=>capsule(loc),'envelope'],
      [spec[2],go,'inspect'],window.FarmLater?.relic?.(id),['The diner in the Void','years'],close]);
    return true;
  }
  function look(t){
    if(window.FarmEscondido?.openTag?.(t))return true;
    if(!FarmLife.household)return false;
    if(window.FarmLater?.look?.(t))return true;
    if(t.id==='capsule'){capsule('shelf');return true;}
    if(future()&&t.id.startsWith('desk-')){open('old-home');return true;}
    if(future()&&relic(t.id))return true;
    const loc={car:'car',library:'book',fridge:'fridge'}[t.id];
    if(!loc||!letters().some(l=>l.location===loc))return false;
    show(t.label,text('Something is tucked away here.'),[['Look behind it',()=>capsule(loc),'envelope'],['Keep going',()=>FarmHearth.look(t,FarmGame.inspect().area,FarmDay.time()),'use']]);return true;
  }
  function talk(a){
    const k=a.role;
    if(!future()||!['jason','mei','ramya'].includes(k))return false;
    const chats={
      jason:[['You found the old laptop? I was trying to make it so you could look around in here. I thought you might want to know us before we knew you.','Santa Barbara','santabarbara'],['I had to look up how to spell the word you made up. I found it in a file I’d written myself.','The tape','recording'],['It was quiet in that room. I had no idea how much of the sound of a room was you.','The little phone','toy']],
      mei:[['Oh, I remember that drawing. You ran right off the edge of the paper. We still had the rest on the table when we moved.','The drawings','gallery'],['You’d ask for the old word even after you knew the right one. I think you knew we missed it.','Your dictionary','words'],['I was going to put the little wrap away. Then I thought you might want to feel the edge.','Sit down together','wraps']],
      ramya:[['Your dad had us save every draft. I still have one where the only thing that worked was the button for quitting.','The old files','old-home'],['You know he used to write a lot of books. I’ve read a few sentences in them more times than he has.','Read together','library'],['You used to hear the door before he did. I’d just be taking my shoes off, and there you’d be.','Find the old house','escondido']]
    };
    const [line,label,route]=turn('family28.'+k,chats[k]);
    show(FarmLife.names[k],fine('A possible evening · twenty-five years later')+say(k,FarmKeepsakes.learned(k,FarmDay.time())||line),[[label,route,'follow'],window.FarmLater?.ask?.(k),['One more minute',()=>talk(a),'again'],['Sit in the quiet',closeModal]]);
    return true;
  }
  function decorate({rect:r},zone){
    const a=age();if(a===3)return;
    if(zone==='rabbit'){
      for(let j=0;j<=ages.indexOf(a);j++)r(145,107-5*j,5,1,'#754545');
      if(a>=8){r(73,230,14,9,'#fbeace');r(76,234,7,1,'#416595');r(91,227,5,11,'#82564f');}
    }
    if(zone==='upstairs'){
      r(104,43,14,13,'#df996a');r(105,44,12,11,'#fff8d9');r(106,48,10,4,'#748f83');
      if(a>=8){r(125,52,6,12,'#8a4251');r(130,47,5,17,'#5a8887');}
      if(a>=15){r(87,94,23,13,'#ae7754');r(85,92,27,3,'#d59a5d');r(94,94,9,5,'#fff1c6');}
    }
  }
  FarmLife.register({era,growing,capsule,'write-letter':write});
  return {attachments,age,future,schedule,visual,player,talk,look,decorate,growing,years};
})();
