/* The second cup. No objectives, medical decisions or grades. */
'use strict';
window.FarmCall=(()=>{
  const C=FarmCallClock;
  const {get,set,show,scene,canvas,animate,fine,text,open}=FarmPage;
  const putDown=['Leave it there',()=>closeModal(),'leave'];
  const go=where=>()=>FarmGame.visitPlace(where);
  const shifts=()=>get('markEvenings',{});
  const kept=a=>shifts()[a.n]||{};
  function keep(a,changes){
    const records=shifts();
    const next={...records,[a.n]:{...kept(a),...changes}};
    return FarmLife.merge({markEvenings:next});
  }
  function illustration(title,image,words,choices,details={},audio=null){
    const tag=audio||(image==='pager'||image==='waiting'?'mute':image==='morning'?'west':'secondCup');
    const root=show(title,'<span data-score="'+tag+'"></span>'+canvas(174,77,{
      pager:'A pager on top of the mail',road:'The lights along the road home',waiting:'Closed doors and a clock',
      record:'A record going round',morning:'A strip of sunlight on the kitchen table'
    }[image]||'Two chairs at the kitchen window')+(Array.isArray(words)?words:[words]).filter(Boolean).map(text).join(''),choices,'on-call');
    animate(root,(_,n,d)=>FarmCallArt.still(d.canvas,image,n,details),matchMedia('(prefers-reduced-motion: reduce)').matches?0:175);
    return root;
  }
  function at(n,then){
    {if(!FarmDay.waitUntil(n))return;}
    if(then)then();
  }
  function kitchen(a){
    at(a.home,()=>{
      if(FarmGame.visitParents()){
        FarmGame.note('A key turns in the front door.',5);
        return;
      }
      home(a);
    });
  }
  function nextCall(night){
    const t=FarmDay.time(),now=C.number(t);
    for(let j=0;j<20;j++){
      const s=C.on(C.day(t)+j);if(s&&s.start>now&&s.night===night)return s;
    }
  }
  function rota(){
    if(FarmYears.future())return remembered();
    const s=C.state(),a=s.a;
    const day=nextCall(false),night=nextCall(true);
    const tonight=s.phase==='off'?'The little clip has worn a hole in the belt. Susie has sewn around it twice.':
      s.phase==='ring'?'A little tinny rattle on the table.':s.phase==='kitchen'?'His shoes are in the hall.':s.phase==='back'?'He’s on his way.':'The hook where he keeps his keys is empty.';
    show('Mark’s pager',text(tonight)+fine('Community hospital · General surgery')+
      fine('The dates below are visits in the game. ↶ Present brings you back.'),[
        s.phase!=='off'&&['Where is he now?',()=>page(s),'now',cabinet()||'Listen'],
        s.phase==='off'&&s.echo&&['See how he’s doing',()=>morning(a),'morning'],
        ['Next daytime call',()=>at(day.start,()=>ring(day)),'day',C.date(day.start)+' · '+C.display(day.start)],
        ['The phone in the dark',()=>at(night.start,()=>ring(night)),'night',C.date(night.start)+' · '+C.display(night.start)],
        ['Visit the hospital',go('call-street'),'visit'],
        ['The other side of the record',record,'record'],
        ['The record cabinet','mark','mark'],putDown
      ]);
  }
  function cabinet(){
    if(FarmYears.future())return 'His reading glasses are still folded into the sleeve of a record.';
    const {a,phase,echo}=C.state();
    if(phase==='off')return echo?'Mark left the turntable open. The record is still in its sleeve.':'';
    return ({ring:'He’s just taken a call. The needle is still down.',road:'Mark’s on the way to the hospital.',
      inside:'Mark is operating. His coat is missing from the hook.',hall:'He’s still at the hospital.',back:'He’s driving home.',
      kitchen:a.kind==='quiet'?'I can hear the refrigerator door opening.':'There’s someone in the kitchen. The radio’s off.'})[phase];
  }
  function page(s=C.state()){
    const a=s.a;
    if(s.phase==='ring')return ring(a);
    if(s.phase==='off')return s.echo?morning(a):rota();
    if(s.phase==='kitchen')return home(a);
    if(s.phase==='road')return headingOut(a);
    if(s.phase==='hall')return hall(a);
    if(s.phase==='back')return driving(a);
    return wait(a);
  }
  function ring(a){
    const what=kept(a);
    const opening=a.night?['The first sound is the pager. The second is a wedding ring against the wood as he feels for it.',
      'Susie, with her eyes shut, lifts a corner of the pillow. There’s his watch.']:
      ['The phone rings in the middle of Mark explaining why a particular drum fill is so hard to play.',
        'He holds up one finger. You can hear him saying “Right. All right. I’m coming.”'];
    illustration(C.display(a.start), 'pager',[...opening,'The hospital needs him for '+a.operation+'.',
      what.light?'Susie leaves the little light on above the stove.':what.sandwich?'He tucks the folded bag under his arm.':''],[
      ['Walk him to the car',()=>at(a.leave,()=>headingOut(a)),'car'],
      !(what.light||what.sandwich)&&[a.night?'Leave the stove light on':'Fold a sandwich into a paper bag',()=>{
        keep(a,a.night?{light:true}:{sandwich:true});ring(a);
      },'pack'],
      ['Wait in the kitchen',()=>kitchen(a),'wait'],['Let him go',closeModal,'leave']
    ]);
  }
  function headingOut(a){
    illustration('At the car','road',[
      a.night?'He shuts the door as far as it will go. Then he leans against it until it clicks. He’s been doing that for years.':
        'He gets into the car. He gets back out, comes all the way up the walk and hands you his coffee cup.',
      '“See you in a bit.”'
    ],[['Meet him at the hospital',()=>at(a.inside,go('call-street')),'visit'],
      ['Let the clock run',()=>at(a.inside,()=>wait(a)),'clock'],['Stay up for him',()=>kitchen(a),'wait'],putDown]);
  }
  function wait(a){
    const detail=kept(a);
    illustration('Outside the doors','waiting',[
      'General surgery. A narrow window in each door, both covered on the inside.',
      detail.passed?'By now you know exactly where the loose wheel of the book cart will hit the seam in the floor.':
        'A woman is reading a paperback with a postcard at the end of every chapter. She takes one out and slips it into her bag.',
      detail.coffee?'Your second cup has the first cup’s lid.':''
    ],[
      !detail.coffee&&['Get a cup of coffee',()=>{keep(a,{coffee:true});wait(a);},'coffee'],
      !detail.passed&&['Wait a little',()=>{keep(a,{passed:true});at(Math.min(a.out-1,C.number(FarmDay.time())+32),()=>wait(a));},'sit'],
      ['Wait until the doors open',()=>at(a.out,go('call-hall')),'doors'],
      ['Wait for him at home',()=>kitchen(a),'home'],['Get some air',go('call-street'),'air'],putDown
    ]);
  }
  function hall(a){
    const detail=kept(a),quiet=a.kind==='quiet';
    const story=quiet?
      ['“Everything went fine.”','He pulls one finger through the loop of his keys. “You want anything? I’m going past the place with the little pies.”']:
      a.kind==='long'?['“It’s going to be a longer stay than we thought.”','He has a folded sheet in his hand. He turns toward the desk again. “I need to make another call.”']:
      ['He comes out in his street clothes. He walks past you and gets almost to the elevator before he turns around.',
        '“I saw you,” he says. “I’m sorry. I saw you.”'];
    illustration('In the hall','waiting',story,[
      !detail.waited&&[quiet?'One of the apple ones':'Wait for the elevator with him',()=>{
        keep(a,{waited:true,pie:quiet});
        at(a.car,()=>driving(a));
      },'wait'],
      ['Walk out to the car',()=>at(a.car,()=>driving(a)),'car'],
      ['I’ll see you at home',()=>kitchen(a),'home'],putDown
    ]);
  }
  function driving(a){
    const q=kept(a),quiet=a.kind==='quiet';
    illustration('On the way back','road',[
      quiet?(q.pie?'There are three pies on the dashboard. “They were two for one,” he says. It doesn’t account for the third pie.':
        'Mark has been keeping time on the wheel. The turn signal comes in on the offbeat and spoils everything.') :
        (q.waited?'He unlocks the passenger side first. You get in.':'He waits for the car to warm up. The windows were clear when he got in.'),
      !quiet&&'He stops for a yellow light he could easily have made.'
    ],[['Go back to Mark and Susie’s house',()=>kitchen(a),'home'],
       ['Stay with him all the way in',()=>at(a.home,()=>home(a)),'sit'],putDown],q,quiet?'west':'mute');
  }
  const ordinary=[
    '“It went fine. Do we have any mustard?” He looks at the shelf in the door, directly at the mustard.',
    '“All done.” He drops the keys into the little bowl, catches them on the bounce and drops them in again.',
    '“They’re doing well.” He’s trying to get the bottom of one sock off with the big toe of the other foot.',
    '“It was pretty straightforward.” He walks out of the room and calls back, “Was there an overtime?”',
    '“Everybody’s good.” He gives the fish a pinch of food. Susie calls from the other room, “That’s twice.”',
    '“Went just fine.” He remembers the exact part of the story he was telling when the phone rang.'
  ];
  function home(a){
    const q=kept(a),easy=a.kind==='quiet';
    const lines=easy?[ordinary[FarmArt.noise(a.n,29)%ordinary.length],
        q.light?'He can see the bowl for the keys by the stove light.':q.sandwich?'He puts the empty bag back in the drawer. Folded.':null,
        q.pie?'Two little pies are cooling on the stove. “The third one was for the drive.”':null]:
      a.kind==='long'?['He loosens his watch a notch and leaves it on.','“There were complications. They’re watching him overnight. They’ve got my number.”',
        'He sets the phone down, screen up, between his hands.']:
        ['He takes the key out of his pocket and puts it on the table. A moment later he checks the same pocket for his key.',
        q.light?'He leaves the stove light on. The rest of the kitchen stays dark.':'He sits in the dark. The light inside the fish tank goes out on its timer.',
        q.heard?'He slides your chair back out with his foot.':'“Could we just sit here a minute?”'];
    illustration(C.display(a.home)+' · Home',easy&&!a.night?'morning':'chairs',lines,[
      [easy?'Sit down with him':'Pull up the other chair',()=>{keep(a,{sat:true});chairs(a);},'sit'],
      easy&&['Pick up where you left off','mark','music'],
      !q.tea&&['Put the kettle on',()=>{keep(a,{tea:true,sat:true});chairs(a);},'tea'],
      ['Give him some room',()=>{keep(a,{space:true});closeModal();},'leave'],
      ['The next morning',()=>tomorrow(a),'morning']
    ],q,easy?'hook':'mute');
  }
  function chairs(a){
    const q=kept(a);
    const said=a.kind==='quiet'?
      ['He puts a hand over his cup to see if it’s still warm.','“You know what they play in the elevator? It took me three floors to figure it out.”']:
      a.kind==='long'?['His thumb is on the edge of the screen. The ice maker kicks in. He reaches for the phone.','“I know,” he says. “I know what an ice maker sounds like.”']:
      q.heard?['For a long time you can hear the motor in the fish tank.','He moves the sugar closer to you.']:
      ['You sit.','You can hear the little knocks the house makes after somebody has taken a hot shower.',
       '“He died,” Mark says.','A little later, “Everybody was there. We did everything we knew how to do.”'];
    if(a.kind==='lost')keep(a,{heard:true});
    illustration('The other chair','chairs',[q.tea?'The kettle clicks off.':null,...said],[
      a.kind==='lost'&&!q.story&&['Stay a little longer',()=>after(a),'stay'],
      a.kind==='long'&&['Stay until the phone rings',()=>after(a),'stay'],
      a.kind==='quiet'&&['Let him play you the tune','mark','play'],
      ['Sit without talking',()=>silence(a),'quiet'],
      ['I’ll leave the light on',()=>{keep(a,{light:true});closeModal();},'leave'],
      ['The next morning',()=>tomorrow(a),'morning']
    ],q,a.kind==='quiet'?'hook':'mute');
  }
  function after(a){
    const q=kept(a);keep(a,{story:true});
    const waiting=a.kind==='long';
    illustration('At the table','chairs',waiting?
      ['He takes the call in the next room.','On the way back he stops in the doorway. “Still about the same.”',
       'He sits down. This time he takes his watch off.']:
      ['“When I called his wife, she said, ‘Hang on. I’ve got to turn the vacuum off.’”',
       'He runs a finger around the rim of his cup.',
       '“I could hear her walking back across the room to get to it.”',
       'He gets up and rinses the two cups. You think he’s finished.',
       '“All the way across that room she still had him.”'],[
      ['Dry the cups',()=>silence(a,true),'dry'],['Stay where you are',()=>silence(a),'quiet'],
      ['The next morning',()=>tomorrow(a),'morning'],putDown
    ],q,'mute');
  }
  function silence(a,dry=false){
    const q=kept(a);keep(a,{sat:true,stayed:true});
    illustration('At the window','chairs',dry?'You take the towel off the handle of the oven.':'',[
      ['When the sun comes up',()=>tomorrow(a),'morning'],['Get up',closeModal,'leave']
    ],q,'mute');
  }
  function tomorrow(a){
    const sunrise=Math.floor(a.home/1440)*1440+436;
    const next=sunrise>a.home?sunrise:sunrise+1440;
    at(next,()=>morning(a));
  }
  function morning(a){
    const q=kept(a);
    if(!q.morning)keep(a,{morning:true});
    const lines=a.kind==='quiet'?
      [q.pie?'There’s half a little apple pie under a saucer.':'The bag of bread is open. The twist tie is still around Mark’s finger.',
        'He asks if you want the rest of the paper. There’s a square missing out of the sports page.']:
      a.kind==='long'?['“He made it through the night.”','Mark is stirring his coffee. The spoon goes around a few more times.',
        '“We’ll see how he does today.”']:
      [q.stayed?'Two cups upside down on the drainboard.':q.space?'Susie has a hand on the back of his chair.':'There’s a strip of sunlight across the table.',
       'He’s listening to a record. You can hear somebody in the room where they recorded it put a cup down on a piano.',
       '“There,” he says. He lifts the needle and backs it up half an inch.',
       '“That’s what I was trying to show you.”'];
    illustration('The next morning','morning',lines,[
      ['Listen with him',()=>record(a),'record'],['Walk to the kitchen',()=>{if(!FarmGame.visitParents())closeModal();},'kitchen'],
      ['Mark’s pager',rota,'pager'],['Return to the present',FarmDay.present,'present'],putDown
    ],{...q,sat:true});
  }
  function record(a){
    const history=Object.values(shifts()).some(q=>q.stayed);
    const near=history||a?.kind==='lost';
    const words=near?['A little porcelain sound just before the first note.',
      'Mark holds up a finger. You both listen for the cup.']:
      ['“There’s somebody else in the room. You can hear them set something down before the music starts.”',
      'He plays it for you again.'];
    illustration('Just before the first note','record',words,[
      !FarmScore.inspect().enabled&&['Turn music on',()=>{FarmScore.listenHere();record(a);},'sound'],
      ['Listen again',()=>{FarmScore.repeat('secondCup');record(a);},'repeat'],['Turn it over',()=>illustration('Side two','record',[
        '“You could take that out, I suppose,” he says.',
        '“But then you wouldn’t know there was anybody there.”'
      ],[['One more record','mark','music'],putDown],{},'secondCup'),'turn'],putDown
    ],{},'secondCup');
  }
  function remembered(){
    const keptNight=Object.values(shifts()).some(q=>q.sat);
    illustration('Under the turntable','record',[
      'Luna finds a little black pager in a drawer with a spare needle and four Canadian pennies.',
      keptNight?'On the back of the sleeve, a ring where somebody set a cup down. Beside it, a second ring.':'Somebody wrote “Leave the first second on” on the paper sleeve.'
    ],[['Put it on',record,'listen'],['Return to the present',FarmDay.present,'present'],putDown],{},'secondCup');
  }
  function intercept(key,t){
    if(FarmYears.future())return false;
    const s=C.state(t);
    if(key==='mark'){
      if(s.phase==='off'&&!s.echo)return false;
      if(s.echo)morning(s.a);else page(s);
    }else if(s.away||s.phase==='ring'){
      scene('Susie',s.phase==='ring'?'“It was under the pillow. He always puts it there so the ticking won’t keep me up.”':
        '“He’s at the hospital. If you’re making tea, leave the pot on the stove.”',[
        ['Wait up with Susie',()=>kitchen(s.a),'wait'],['His pager',rota,'call'],['The picture show','susie','show'],putDown]);
    }else return false;
    return true;
  }
  function homeSpot(t){
    if(FarmYears.future())return null;
    const s=C.state(t);
    if(s.phase==='ring')return {x:425,y:270,face:'down',fixed:true};
    if(s.phase==='kitchen'||s.echo)return {x:368,y:102,face:'left',fixed:true,returning:s.phase==='kitchen'&&s.now-s.a.home<3};
    return null;
  }
  function paintHome({rect:r,ellipse:e},id,clock,t){
    if(FarmYears.future())return;
    const s=C.state(t),k=s.a&&kept(s.a);
    const [x,y]=id==='parents'?[461,274]:[607,58];
    if(s.phase==='ring'){
      e(x+4,y,11,9,'#ffb93340');
      r(x,y,10,3,clock%1>.6?'#ffe36e':'#98cd84');
    }
    if(id==='parents'){
      if(s.away&&k.light)e(339,46,29,22,'#ffe99055');
      if(s.phase==='kitchen'||s.echo){
        for(const x of [309,316]){r(x,87,4,6,'#fff5b7');r(x,88,4,1,'#955d51');if(!k.sat)break;}
        for(const x of [390,397])r(x,312,5,3,'#623d3c');
      }
    }
  }
  const has=id=>id==='call-hall'||id==='call-street';
  function make(id,t){
    const inside=id==='call-hall',w=404,h=264,targets=[],blocks=[];
    function obj(key,label,x,y,width,height){
      targets.push({kind:'look',id:key,label,x,y:y+7,call:true,hitbox:{x:x-width/2,y:y-height,w:width,h:height}});
      blocks.push({key,x:x-width/2,y:y-17,w:width,h:17});
    }
    targets.push({kind:'portal',id:'exit',label:inside?'The parking lot':'Main Street',to:inside?'call-street':'town',
      x:202,y:247,dir:'down',arrival:{x:202,y:223},hitbox:{x:167,y:233,w:70,h:30}});
    if(inside){
      obj('coffee','Coffee machine',60,110,78,87);
      obj('doors','Surgery',201,116,112,106);
      obj('shop','Gift shop',337,108,112,76);
      obj('bench','The waiting room',78,219,84,36);
      obj('book','Paperbacks',325,219,84,36);
    }else{
      targets.push({kind:'portal',id:'lobby',label:'Hospital lobby',to:'call-hall',x:202,y:127,dir:'up',
        arrival:{x:202,y:147},hitbox:{x:155,y:53,w:100,h:68}});
      obj('lamp','The streetlight',47,109,77,63);
      obj('visitors','Visiting hours',322,113,67,45);
      obj('sit','The bench',72,218,71,40);
      obj('car','The parking lot',325,224,86,49);
    }
    const c=document.createElement('canvas');c.width=w;c.height=h;
    return {name:inside?'Community hospital · Main hall':'Community hospital',w,h,blocks,targets,
      seats:[{x:139,y:155,face:'down',fixed:true},{x:247,y:153,face:'left',fixed:true}],
      spots:{},bounds:{x:10,y:100,w:w-20,h:154},spawn:targets[0].arrival,paint:FarmCallArt.map(c,id,t)};
  }
  function locals(id,t,local){
    const inside=id==='call-hall',atDesk=!t.pineValley&&!FarmYears.future()&&inside&&C.state(t).phase==='hall';
    const who=inside?local('call-volunteer','Ruth',68,'Female',12):local('call-driver','Leon',37,'Male',7);
    const second=atDesk?local('call-mark','Mark',67,'Male','mark',{shirtColor:'#397979'}):
      inside?local('call-clerk','Pat',45,'Female',6):local('call-reader','Monique',53,'Female',11);
    who.call=true;second.call=true;return [who,second];
  }
  function meet(p){
    if(p.id==='past:call-mark')return page();
    const lines={Ruth:['“It’s a lending library. I only ever get half the books back. That’s a pretty good sign.”','She squeezes three more books into the cart.'],
      Leon:['“I can get you a ride. You can also just stand here for a while and I won’t ask you again.”'],
      Pat:['“The gift shop is shut, but I’ve got an envelope if you want one. I think the pen works.”'],
      'Monique':['Monique turns a postcard over to mark her place. The picture on it is of this hospital. “The library has two copies,” she says. “I keep meeting the other person on the stairs.”']};
    scene(p.name,lines[p.name],[['The call schedule',rota,'pager'],putDown]);
  }
  function use(target){
    const s=C.state();
    if(FarmYears.future())return remembered();
    if(target.id==='doors'||target.id==='car')return page(s);
    if(target.id==='bench'&&s.phase==='inside')return wait(s.a);
    if(target.id==='coffee'&&s.phase==='inside'){keep(s.a,{coffee:true});return wait(s.a);}
    const copy={
      coffee:'Somebody’s left a stack of change on top of the machine. It comes to exactly one cup.',
      shop:'The little card says “Back at eight”. Through the grille you can see the woman inside watering the plants.',
      book:'Two copies of the same mystery. Both bookmarks are in the same place.',
      bench:'A line of little wheels in the floor polish. The lady with the book cart comes through here twice a day.',
      lamp:'The lamp by the door has been on long enough for a whole small summer to collect inside the glass.',
      visitors:'The arrows point in two different directions. Somebody has drawn a third one in ballpoint.',
      sit:'In the narrow space between the boards there’s an earring, two small stones and a blue plastic bead.'
    };
    scene(target.label,copy[target.id],[s.phase!=='off'&&['Wait up for Mark',()=>kitchen(s.a),'wait'],['The pager',rota,'pager'],putDown]);
  }
  FarmLife.register({'on-call':rota,'second-cup':record});
  return {has,make,locals,use,meet,cabinet,intercept,homeSpot,paintHome};
})();
