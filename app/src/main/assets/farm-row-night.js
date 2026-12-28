/* One trip through town with the lights on in seven windows. A night
   ride can always be taken. Someone new can get on next time. */
'use strict';
window.FarmRowNight=(()=>{
  const {get,open,event,show,scene,canvas,animate,text,fine,turn,group}=FarmPage;
  const R=FarmRow,{keys,entry,remember,name,back,done,go,patch}=R;
  const ink='#241f39',blue='#324466',tile='#527997',orange='#ed994d',gold='#ffda77',red='#be5948',cream='#fee7b9',mist='#91bac6',plum='#7b475f',teal='#306869';
  const files={
    debbie:['Hurry gets on','“Take your time. I’m being paid by the hour.”',
      'Debbie’s hand is cupped over something on the seat. A little green head looks out between her fingers.'],
    breezy:['The voice over the speaker','“Next stop, the moon. If you’re getting off at the moon, please make your way to the back.”',
      'Breezy lifts the microphone off its hook, puts it up to Debbie’s ear and whispers into the wrong end.'],
    erin:['A seat by the door','“I’m going to start now.”',
      'Erin clicks the watch. All the way down the block it counts the time she has been sitting with you.'],
    sakura:['An extra block','“You know what’s so good about living on a circle? We’re nearly there the entire time.”',
      'Bagel is writing something on the glass with the tip of her finger. Where the streetlights pass you can read it backwards.'],
    avery:['The last scene','“Okay. When we come around the corner everybody look out the left side.”',
      'Avery watches the right side. She’s looking at a reflection of seven faces waiting for something to happen.'],
    leda:['Who saw what','“Where would you have to sit to see the whole bus without anybody seeing you?”',
      'A small hand from the back points directly at the mirror above the windshield. Leda clicks her pen shut.'],
    isha:['In the picture','“All the way in. Everybody. The person taking the picture, too.”',
      'Isha props the camera up on the dashboard and pushes the button. Halfway back to her seat she stops and runs back to turn it on.']
  };
  const lit=()=>keys.filter(k=>entry(k).piece);
  const visited=()=>entry('night').guests||[];
  function landscape(a,frame,people,run=true,last=false){
    const {r,e,w,h,box}=a;
    const t=run?frame:0;
    a.horizon(58,true);
    e(148,19,11,11,cream);e(144,16,10,10,'#293762');
    for(let j=0;j<20;j++){
      const x=j*13-(t%52),y=33+FarmArt.noise(j%4,17)%18;
      r(x,y,14,29,blue);
      for(let k=0;k<2;k++)r(x+3+k*6,y+4,3,6,(j+k)%2?gold:tile);
    }
    r(0,55,w,h-55,ink);
    for(let j=0;j<9;j++){
      const x=j*27-(t*2%27);
      r(x,56,26,2,tile);r(x,80,14,2,cream);
    }
    for(let j=0;j<3;j++){
      const x=j*112+26-(t*3%112);
      r(x,23,2,40,ink);r(x-5,23,12,3,ink);r(x-4,26,10,3,gold);
      e(x,29,12,8,'#ffd8793d');
    }
    const x=last?92+Math.min(t*1.2,142):92,y=74+(t%11===0?1:0);
    FarmRowArt.bus(a,x,y);
    if(people.length===7){
      for(let j=0;j<7;j++){
        const u=x-33+j*9;
        e(u,y-26,2,3,ink);r(u-2,y-24,5,3,ink);
      }
    }
    r(x+41,y-14,19,2,'#ffee8c90');
    if(last){r(47,34,2,40,plum);box(37,26,22,14,red,ink,orange);a.text(48,31,'BUS',cream);}
  }
  function card(title,words,list,draw,score='platform',alt='A little bus passes the row of illuminated windows.'){
    const root=show(title,'<span data-score="'+score+'"></span>'+canvas(184,88,alt)+
      words.filter(Boolean).map(text).join(''),list,'bus');
    animate(root,(_,n,d)=>draw(FarmPlacesArt.kit(d.canvas),n,d),matchMedia('(prefers-reduced-motion: reduce)').matches?0:90);
  }
  function board(){
    const ready=lit(),seen=visited();
    const seats=(title,passengers)=>group(title,passengers.map(k=>[name(k),()=>R.route(k),k,entry(k).piece||files[k][0]]),
      passengers.map(name).join(' · '));
    card('The last bus',[
      'The destination blind says NO SERVICE. There’s a card in the window. “We’re going all the way around once, if that’s any good to you.”',
      ready.length?'Lights on · '+ready.map(name).join(', '):'Seven dark windows. The people on Station Row are still working on what goes in them.',
      seen.length&&seen.length<7?'You left a seat for '+keys.filter(k=>!seen.includes(k)).map(name).join(', ')+'.':''
    ],[
      ['Ride the loop',()=>ride(0,ready),'ride',ready.length===7?'All seven windows are lit.':'There’s always room.'],
      group('Look down the aisle',[
        seats('Front seats',keys.slice(0,2)),seats('By the door',keys.slice(2,4)),seats('Back row',keys.slice(4))
      ]),
      group('Across the platform',[
        window.FarmThursday?.button?.(),
        ['Walk through the station',go('square'),'station'],['Change for the Green Line','green-line','tram']
      ]),back
    ],(a,n)=>landscape(a,n,ready,false));
  }
  function inside(a,n,k,others,d){
    const {r,box,e}=a;
    r(0,0,184,88,ink);
    for(let j=0;j<4;j++){
      box(3+j*45,7,43,39,blue,ink,mist);
      const x=4+j*45;
      for(let i=0;i<7;i++){
        const u=x+i*6,y=26+FarmArt.noise(i+Math.floor(n/4),i)%13;
        r(u,y,5,45-y,tile);r(u+1,y+1,3,3,i%2?orange:gold);
      }
      r(x,13,41,2,ink);r(x,14,41,1,mist);
    }
    r(0,46,184,42,plum);r(0,46,184,4,orange);
    for(let j=0;j<3;j++){
      const x=34+j*57;
      box(x-20,38,41,35,teal,ink,mist);r(x-16,48,32,1,ink);
      r(x-18,72,3,11,ink);r(x+15,72,3,11,ink);
    }
    for(const [j,person] of [others[0],k,others[1]].entries()){
      if(!person)continue;
      const x=34+j*57;
      const pic=sprite(person);
      d.drawImage(pic.frame(j===0?'right':j===2?'left':'down',0),0,0,24,28,x-18,18+(n%13===0?1:0),36,42);
    }
    for(let j=0;j<3;j++)box(11+j*57,61,47,12,teal,ink,mist);
    r(2,9,180,1,gold);r(168,10,1,47,orange);e(168,58,3,3,red);
    r(0,84,184,4,ink);
    if(k==='isha')for(let i=0;i<8;i++)r(2+i*21,82,19,1,mist);
  }
  const cache=new Map();
  function sprite(k){
    const a=R.person(k),id=k+a.age;
    if(!cache.has(id))cache.set(id,FarmSprites.create(a.appearance,0,a.age,false));
    return cache.get(id);
  }
  function ride(i,all){
    if(i>=all.length)return last(all);
    const k=all[i],other=[all[i-1],all[i+1]];
    const old=entry(k),[title,said,caption]=files[k];
    const extra={
      erin:old.span?'It takes '+old.span+' seconds before either of you starts talking.':'',
      breezy:old.pronounced?'“Seer-up,” sings someone in the back row.':'“Sir-up,” sings someone in the back row.',
      sakura:old.place?'For once, you see her from inside the train.':'She’s carrying both paper bags in one hand.',
      avery:old.cut?'In her pocket, the four little scraps of film.':''
    };
    const guests=Array.from(new Set([...visited(),k]));remember('night',{guests});
    const line=k==='breezy'&&!all.includes('debbie')?
      'Breezy whispers into the wrong end of the microphone. A faint squeak reaches you from the other end.':caption;
    card(title,[name(k)+' · '+said,line,extra[k]],[
      ['Stay on',()=>ride(i+1,all),'next'],
      k==='breezy'&&old.sent&&['Play her recording',()=>{FarmScore.listenHere();FarmScore.phrase(old.sent,old.pronounced);},'record'],
      ['Pull the cord',()=>stop(k,i,all),'stop'],
      ['Look back down the aisle',board,'list']
    ],(a,n,d)=>inside(a,n,k,other,d),'platform',name(k)+' in the middle seat on a moving bus.');
  }
  function stop(k,i,all){
    const where=R.location(k),next=R.next(k,'');
    card('The cord',[turn('station-bell',[
      'The bell is so quiet you pull again. The driver reaches back and rings it a third time. “Sounds good, doesn’t it?”',
      'The door opens onto two boys sitting on a curb. They’ve been waiting for the bus to go by so they can play in its headlights.',
      'The bus stops. Nobody moves. A moth gets off.'
    ])],[
      [where?'Get off with '+name(k):'Meet '+name(k)+' in the morning',
        ()=>where?R.find(k,where):R.find(k,next.id,next.n+3),'off',
        where?R.nameOf(where):FarmCallClock.display(next.n)+' · Visit in time'],
      ['One more stop',()=>ride(i+1,all),'next']
    ],(a,n)=>landscape(a,n,all,false));
  }
  function last(all){
    const complete=all.length===7;
    if(complete){
      const s=entry('night');
      if(!s.ride)event('station-ride','Seven windows. We got all the way around to where we started.');
      remember('night',{ride:true});
    }
    card('End of the line',complete?[
      'The bus pulls up at the very same stop. Nobody gets off.',
      'Debbie is telling Breezy something. At first you think she’s crying. She’s trying to get to the end of a joke.',
      'The driver reaches up and changes the sign. He goes around again.'
    ]:all.length?['A hand wipes a little round window in the fog on the glass. Through it, you can see the street where you got on.']:
      ['The driver takes the long way round. Just the two of you.',
       '“It’s a nice drive,” he says. “I do it even on the days they give me off.”'],[
      complete&&['Listen for the punchline',laugh,'joke'],
      ['Sit at the stop',go('square'),'station'],['Who’s still up?',R.directory,'who'],
      ['Back to the house',()=>FarmGame.goHome(),'house']
    ],(a,n)=>landscape(a,n,all,true,true),complete?'afterhours':'platform');
  }
  function laugh(){
    const later=FarmYears.future();
    const s=entry('night');
    card(later?'A sound Luna remembers':'A very long minute',later?
      ['Luna can’t remember the joke. She knows where to take a breath in the middle of the laugh.',
       'The driver leans over the wheel and laughs before she gets there.']:
      ['Breezy starts laughing.','“You haven’t heard the end.”',
       '“I know. You called me on Thursday and told me you had a joke for me. I could hear you laughing then.”',
       '“It was a really good joke.”','“I know.”'],[
      ['Leave the tape running',()=>{remember('night',{tape:true});after();},'tape',s.tape?'Somebody turned the tape over.':''],
      ['Go back down to the platform',go('square'),'row']
    ],(a,n,d)=>inside(a,n,'debbie',['breezy','avery'],d),'afterhours','Debbie laughs so hard she cannot get to the end of the joke.');
  }
  function after(){
    scene('Side B',['A long stripe of leader tape goes past the head.',
      'In the next room somebody hears it end. They get up and turn it over for you.'],[
      ['Play it for Mark','second-cup','record'],['Find the booth',go('signal'),'room'],['Go home',()=>FarmGame.goHome(),'home']]);
  }
  function use(id){
    if(id==='bus')return board();
    if(id==='seats')return R.overhear('roof');
    const lines={
      bird:'There’s a nest made almost entirely of pink and yellow ticket stubs. The one on top is for a movie that hasn’t opened yet.',
      stars:'From here it’s easy to imagine you could reach down and move the little lit windows around like magnets on a fridge.',
      wind:'A windmill that used to be yesterday’s schedule. It picks up when the bus comes around the corner.'
    };
    scene('Over the station',lines[id],[entry('night').tape&&['Side B',laugh,'tape'],['The last bus',board,'bus'],['Where everybody is',R.directory,'people'],back]);
  }
  return {board,use,landscape};
})();
