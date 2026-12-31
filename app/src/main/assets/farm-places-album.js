/* Prints stay in their original sleeves. Each witness adds a slip of paper.
   Dates are the local game date, so replies also work across app restarts. */
'use strict';
window.FarmAlbum=(()=>{
  const ui=()=>FarmElsewhere.ui,art=()=>FarmPlacesArt;
  const ink='#462f39',paper='#fff3d1',gold='#ffc85d',green='#699f54',red='#bf4643';
  const prints=[
    {title:'Jack in the woods',date:'Oct. 14 · ’9_  /  Old road',who:['Jack','Oscar','Roxy'],to:'oakhurst',scene:'woods',
     second:'Mark remembers calling for Jack for an hour after this walk.',
     fourth:'Susie found the next print. Oscar has the same patch over his ear in both. This one is Oscar.'},
    {title:'Somebody on the swing',date:'June 4 · Oakhurst',who:['Roxy','Jack','Petie'],to:'oakhurst',scene:'swing',
     second:'Grandma remembers Jack waiting to be pushed.',
     fourth:'Mark recognized Roxy’s red collar. The fence was still standing when they went in for lunch.'},
    {title:'The ambassador',date:'Briarwood, 190_  /  Copy',who:['Petie','Charles','Mickey'],to:'briarwood',scene:'stick',
     second:'Grandma says Charles wore glasses.',
     fourth:'Susie counted the lenses. Just one. The monocle belonged to Petie.'},
    {title:'Whiskers, then Yogi',date:'Garden · 1973',who:['Whiskers on the left','Yogi on the left'],to:'briarwood',scene:'garden',
     second:'Mark says Whiskers stood on the left in the wartime portrait.',
     fourth:'Grandma found that portrait. In the garden they have traded places. Yogi is on the left.'},
    {title:'Three on the coast',date:'Scotland · 1944  /  Reprinted 1973',who:['Sergeant Buddy','Captain Buddy'],to:'briarwood',scene:'signals',
     second:'The cuff in the little envelope is marked Sgt. Tillotson.',
     fourth:'His grandson insists Buddy was already a captain. Grandma has kept the cuff.'},
    {title:'First snow',date:'Jan. 8 · Winter term',who:['Jason','His lab partner'],to:'edmonton',scene:'snow',
     second:'Grandma swears she knitted that scarf for Jason.',
     fourth:'Mark remembers sending a second scarf. The prints are in the wrong envelopes.'},
    {title:'Someone forgot the lights',date:'May 18 · Santa Barbara',who:['Jason','The last student'],to:'santabarbara',scene:'sea',
     second:'Susie remembers Jason working late that night.',
     fourth:'Grandma says he was on the phone with her. She could hear the Pacific.'},
    {title:'An early breakfast',date:'Sun. 4:10 a.m. · California',who:['Mei took it','Jason took it'],to:'california',scene:'drive',
     second:'Mei remembers watching the car turn into the parking lot.',
     fourth:'There’s a red sleeve reflected in the window. Grandma says she made two sweaters.'},
    {title:'The whole house',date:'Escondido · Before the move',who:['Luna’s hand','Mei’s hand'],to:'escondido',scene:'orange',
     second:'Grandma says oranges look enormous to babies.',
     fourth:'Mei says she had to help hold it up. Two hands, if you look closely.'}
  ];
  function illustration(a,key){
    const {r,e,box,line,stamp,dog,flowers,horizon,meadow,f}=a;
    if(['snow','sea','drive','signals','orange'].includes(key))horizon(38,key==='drive');
    else meadow(14);
    switch(key){
      case 'woods':
        for(let x=0;x<132;x+=19){
          stamp('pine',x,47+x%8);r(x+2,21,3,26,'#5d4238');
        }
        a.lane(74,41,23,82,13);dog('oscar',63,62,'down',0,2);
        flowers(78,58,10);stamp('pine',119,75);stamp('tree',8,67);break;
      case 'swing':
        art().swing(a,64,64);flowers(3,60,6);flowers(98,57,8);
        dog('roxy',65,55,'down',0,2);break;
      case 'stick':
        stamp('fence',22,49);stamp('fence',103,46);dog('petie',64,64,'down',0,2);
        line(16,57,109,44,ink,4);line(100,45,115,37,ink,3);
        line(17,57,109,44,'#ca8742',2);line(100,45,114,37,'#e3a457');break;
      case 'garden':
        flowers(3,44,29);dog('yogi',44,63,'down',0,2);dog('whiskers',84,63,'down',0,2);flowers(3,67,31);break;
      case 'signals':
        r(0,33,128,40,'#407890');
        for(let i=0;i<44;i++)r(i*34%128,35+i*11%36,6,1,i%2?paper:'#95becc');
        f([[7,48],[121,48],[102,64],[22,64]],ink);
        f([[10,49],[117,49],[100,62],[23,62]],red);
        dog('whiskers',39,49);dog('buddy',64,49,'down',0,2);dog('yogi',90,49);
        a.text(64,53,'LAUNCH 3');break;
      case 'snow':
        r(0,30,128,40,'#e4ecfa');
        for(let i=0;i<5;i++)stamp('pine',i*29,42+i%2*9);
        e(65,58,11,11,'#c8d8e6');e(65,43,8,8,paper);r(58,48,15,4,red);r(57,48,5,13,red);
        r(61,41,2,2,ink);r(66,41,2,2,ink);r(62,45,4,2,gold);
        for(let i=0;i<87;i++)r(i*33%128,i*53%70,2,2,'#fff');break;
      case 'sea':
        r(0,30,128,40,'#358da3');
        for(let i=0;i<42;i++)r(i*17%128,31+i*5%39,5,1,'#7bddda');
        f([[22,41],[38,21],[38,41]],paper);r(21,43,28,3,ink);
        box(72,9,65,68,'#cf9265');a.window(78,15,44,35,true);
        r(81,18,17,11,gold);r(0,62,128,8,'#e4bc80');break;
      case 'drive':
        r(0,36,128,36,'#42384f');art().car(a,59,67);break;
      case 'orange':
        r(0,35,128,35,green);stamp('tree',100,59);stamp('tree',11,49);
        f([[10,70],[51,46],[66,56],[44,70]],'#d08a67');
        e(61,40,21,21,'#b05d2e');e(60,39,20,20,'#ef8d23');e(54,34,8,9,'#ffc045');
        e(68,18,9,4,'#2c6947');r(59,14,2,9,ink);
        for(let j=0;j<3;j++)line(70+j*5,50-j*3,89+j*5,70,'#ffba86',4);break;
    }
    r(0,0,128,70,'#f6bc6530');
    for(let i=0;i<42;i++)r(i*45%128,i*27%70,1,2,'#fcf1d35a');
  }
  function testimony(n,t){
    const {get,day}=ui(),entry=get('prints',{})[n];
    if(!entry)return [];
    const out=['I told Grandma “'+entry.guess+'.”'];
    if(day(t)>=entry.day+2)out.push(prints[n].second);
    if(day(t)>=entry.day+4)out.push(prints[n].fourth);
    return out;
  }
  function newMail(t){
    const {get,day}=ui(),today=day(t);
    return Object.values(get('prints',{})).some(entry=>today>=entry.day+2+(entry.read||0)*2&&(entry.read||0)<2);
  }
  function photo(n,t,back=false){
    const {action,panel,canvas,page,get,put,milestone,day}=ui(),p=prints[n],notes=testimony(n,t);
    const historical=window.FarmBriar?.printAt(n);
    const place={oakhurst:'Oakhurst',briarwood:'Briarwood Farm',edmonton:'Edmonton',santabarbara:'Santa Barbara',california:'California',escondido:'Escondido'}[p.to];
    const entry=get('prints',{})[n];
    if(entry&&notes.length-1>(entry.read||0)){
      put('prints',{...get('prints',{}),[n]:{...entry,read:notes.length-1}});
    }
    const corrected=n===0&&notes.length===3;
    const caption=corrected?'<s>Jack</s> Oscar in the woods':esc(p.title);
    const front=canvas(corrected?'Oscar in the woods':p.title,128,70)+'“'+caption+'”';
    const writing='<div class="away-back">'+esc(p.date)+'</div>';
    const body='<div class="away-line">'+action('prev','‹ Prev')+action('flip',back?'Picture':'Turn over')+action('next','Next ›')+'</div>'+
      '<div class="away-photo">'+(back?writing:front)+'</div>'+
      notes.map(note=>'<div class="away-pencil">'+esc(note)+'</div>').join('')+
      '<div class="away-actions">'+(!notes.length?action('guess','Tell Grandma who I think it is'):action('notes','Family notes'))+
      (historical?action('print','Walk into this print · '+historical,'green'):'')+
      action('there','Visit '+place,historical?'':'green')+'</div>';
    const root=panel('Grandma’s album · '+(n+1)+' / '+prints.length,body,{
      prev:()=>photo((n+prints.length-1)%prints.length,t),next:()=>photo((n+1)%prints.length,t),flip:()=>photo(n,t,!back),
      there:()=>FarmGame.visitPlace(p.to),print:()=>FarmBriar.enterPrint(n),notes:()=>mail(t),
      guess:()=>page('Grandma','“I can write it on a slip. We can tuck it in behind the print.”',
        p.who.map(guess=>[guess,()=>{
          put('prints',{...get('prints',{}),[n]:{day:day(t),guess}});
          milestone('print','Grandma tucked my guess behind a photograph.');
          page('Grandma','“Leave that one with me. I’ll ask the family. Come look at the notes in a couple of days.”',
            [['Back to the album',()=>photo(n,t)]]);
        }]).concat([['Look again',()=>photo(n,t)]]))
    },'album');
    if(!back)illustration(art().kit(root.querySelector('canvas')),p.scene);
    if(!n&&notes.length===3)milestone('oscar','The dog in the woods was Oscar. Grandma kept both names.');
  }
  function mail(t){
    const {page,get}=ui(),choices=Object.keys(get('prints',{})).map(Number).map(n=>{
      const count=testimony(n,t).length-1;
      return [prints[n].title+' · '+['Waiting for word','One reply','Two replies'][count],()=>photo(n,t)];
    });
    page('Family notes',choices.length?'The first slips come back two days later. More after four. Grandma never erases the old captions.':'The little envelopes are empty. Grandma hands me her pen.',
      [...choices,['Browse the album',()=>photo(0,t)]]);
  }
  function grandma(t){
    const {page}=ui(),waiting=newMail(t);
    page('Grandma',waiting?'“Somebody’s written back. See if you agree. I think they’ve got the year wrong.”':
      t.night?'“I was going to bed. Then I found one with your handwriting on it.”':'“Sit down. Take the whole stack. We can sort out who’s who while the kettle comes up.”',
      [['Open the album',()=>photo(0,t)],['Look at the envelopes',()=>mail(t)],['Ask Grandma',()=>FarmLife.open('ask-grandma')],
       ['The old envelope',()=>FarmLife.open('loose-prints')],['The Russell family sitting',()=>FarmLife.open('briar-map')]]);
  }

  const dossiers={
    petie:['Petie Mahan Clegg','Founder of the Russell Dynasty. Born in New York City. At Briarwood they still point out the barn where he was born.','He recovered six boots from three boat thieves. The thieves retained their feet. Presented with a bear already tied to a tree, he declined to participate.'],
    charles:['Charles Hancock Mahan','Western Front. No photograph survives. The family has reconstructed his portrait from the angle at which he balanced his spectacles.','His expression is described as grave. He was waiting for the photographer to finish eating a sandwich.'],
    mickey:['Michael “Micky” Clegg Wilkes','Eastern Front. A folded note from Piper in Wilmington rode out the war in his breast pocket. Our copy reads Mickey.','The portrait is dated 1923. A second hand dates it to the collapse of pets.com. No record places him in the same room as Charles.'],
    piper:['Piper','Piper lived near Mickey in Wilmington. She wrote him letters on green-bordered paper.','You can tell which letters Mickey kept close. Each has the same three creases from his pocket.'],
    yogi:['Yogi Clegg Wilkes','Cinnamon coat. Helmsman, Royal Navy. When asked who had brought the boat in through the rocks, he pointed out that the rocks had been there first.','In retirement he and his brother went for Sunday drives in a Volkswagen. Yogi sat on the left. The family declines to identify the driver.'],
    whiskers:['Whiskers Hancock Mahan','White wire coat. American pilot. Recovered off the Scottish coast in 1944 with a St. Christopher medal of doubtful provenance.','Two short barks and one long, indignant bark. He had used the same signal for years at the screen door.'],
    buddy:['Buddy Tillotson','Scottish signals sergeant. On the day the pilot went down he wrote the coordinates on his shirt cuff. There was no time to look for paper.','He led the rescue and kept drying the pilot long after he was dry. The designation “Golden Retriever” was made retroactive to birth.'],
    jack:['Jack','The family’s first creative type. Set out to see the world on foot. Recognized three trees out of the first four and lost his bearings at the fifth.','He appears in the upper window of Archie’s map because Archie was drawing from life.'],
    archie:['Archie','Cartoonist. Never served. His most reproduced drawing is a map intended to help Jack get home.','Jack took it across the street, folded it up carefully and began asking for directions.'],
    roxy:['Roxy Keller Wilkes','The fence worked perfectly. Roxy went over it, crossed the street and went over another one.','On laundry day she ate the knee-length tube socks that went with the red soccer uniforms. She lived. The socks did not.'],
    oscar:['Oscar','There’s a picture somewhere of a dog in the woods. People keep holding it up to my face.','In the original you can just see the hand of whoever was holding the lead.']
  };
  function fieldBook(t){
    ui().page('The Russell Dynasty','Briarwood Farm, near Waxhaw, North Carolina. Field copies in order of appearance, give or take a war.',
      [['Open the back fields map',()=>FarmLife.open('briar-map')],
       ['The printed book · history.dog',()=>FarmHistoryDog.shelf()],
       ...Object.entries(dossiers).map(([key,[name]])=>[name,()=>dog(key,t)])],'',rows=>[
        rows[0],rows[1],FarmPage.group('The early years',rows.slice(2,6),'Petie, Charles, Mickey and Piper'),
        FarmPage.group('The war years',rows.slice(6,9),'Yogi, Whiskers and Buddy'),
        FarmPage.group('Back home',rows.slice(9),'Jack, Archie, Roxy and Oscar')
      ]);
  }
  function dog(key,t,leaf=0){
    const {page,canvas,get}=ui(),[name,first,next]=dossiers[key];
    const work={
      petie:['Big Stick diplomacy',stick],charles:['Compare the files',papers],mickey:['Compare the files',papers],
      piper:['Sort the diary pages',()=>FarmBriarStories.use('letters','wire')],
      yogi:['Take the helm',helm],whiskers:['Send a signal',rescue],buddy:['Listen to the radio',rescue],
      archie:['Follow Archie’s map',directions],jack:['Get Jack home',directions],
      roxy:['Test the fence',escape],oscar:['The print in the woods',()=>photo(0,t)]
    };
    const root=page(name,(leaf?next:first)+(key==='buddy'&&get('rescued')?' He still carries the tin opener.':''),
      [[leaf?'Turn back':'Read the other side',()=>dog(key,t,1-leaf)],work[key],
       ['See the photograph',()=>FarmBriar.photograph(key,()=>dog(key,t,leaf))],['Browse the field book',()=>fieldBook(t)]],
      canvas(name,130,51));
    const a=art().kit(root.querySelector('canvas'));
    a.meadow(6);a.flowers(2,37,8);a.flowers(95,40,8);a.dog(key,65,50,'down',0,2);
    if(key==='petie')a.line(25,44,100,31,ink,3);
  }
  function papers(){
    ui().page('The Silent Generation','Charles served on the Western Front and Mickey on the Eastern. The family has a story about the two of them meeting.',
      [['Read both duty rosters',()=>{
        ui().milestone('rosters','I found that Charles and Mickey never met.');
        ui().page('Two different fronts','On every day listed, one of them is somewhere else. Someone has underlined “never met” and pinned the story back on top.');
      }],['Open the field book',()=>fieldBook(FarmDay.time())]]);
  }

  // The whole stick has to clear the gate. Test both translation and rotation
  // at subpixel intervals, including the arc swept by each end of the stick.
  function stick(){
    const {action,panel,milestone,canvas,page}=ui();
    let x=30,y=48,angle=Math.PI/2,steps=0;
    const walls=[[70,0,6,35],[70,61,6,35]];
    const hit=(x,y,s)=>x<s||x>144-s||y<s||y>96-s||
      walls.some(([u,v,w,h])=>x>=u-s&&x<=u+w+s&&y>=v-s&&y<=v+h+s);
    const pathClear=(u,v,dir)=>{
      if(hit(u,v,8))return false;
      const c=Math.cos(dir),s=Math.sin(dir);
      for(let n=-26;n<=26;n++)if(hit(u+c*n,v+s*n,2))return false;
      return true;
    };
    const commands={left:()=>move(-8,0),right:()=>move(8,0),up:()=>move(0,-8),down:()=>move(0,8),turn:()=>move(0,0,Math.PI/2),reset:stick};
    const root=panel('Big Stick diplomacy',canvas('Petie at the gate',144,96)+
      '<p aria-live="polite">Bring the whole stick through the gate to the right.</p>'+
      '<div class="away-controls">'+action('up','↑')+action('left','←')+action('turn','Turn','green')+
      action('right','→')+action('down','↓')+action('reset','Reset')+'</div>',commands,'stick');
    const a=art().kit(root.querySelector('canvas'));
    function paint(){
      a.r(0,0,144,96,'#a0c954');a.lane(2,48,142,48,12);
      a.flowers(4,19,10);a.flowers(102,78,9);
      for(const [u,v,w,h] of walls){
        a.box(u,v,w,h,'#b97348');
        for(let b=v;b<v+h-4;b+=10)a.box(u-1,b,8,6,'#ebb06e');
      }
      a.sign(111,7,'BRIARWOOD');a.dog('petie',x-4,y+8,'right',steps%4);
      const dx=26*Math.cos(angle),dy=26*Math.sin(angle);
      a.line(x-dx-1,y-dy-1,x+dx-1,y+dy-1,ink,4);a.line(x-dx,y-dy,x+dx,y+dy,'#bf723a',2);
    }
    function move(dx,dy,turn=0){
      const p=root.querySelector('p'),samples=Math.ceil(Math.abs(turn*26)+Math.abs(dx+dy));
      for(let i=1;i<=samples;i++){
        const t=i/samples;
        if(!pathClear(x+t*dx,y+t*dy,angle+t*turn)){
          p.textContent=turn?'Too close to turn. Back away from the post.':'The stick caught. Petie declines to leave it behind.';return;
        }
      }
      x+=dx;y+=dy;angle+=turn;steps++;paint();
      p.textContent='The ambassador retains his stick. '+steps+' moves.';
      if(x-Math.abs(Math.cos(angle)*26)>78&&x>84){
        milestone('treaty','Petie and his entire stick passed through the gate.');
        page('Terms accepted','Both parties have agreed to leave the gate exactly as wide as it was. Petie, on the far side, requests that we throw the stick back.',
          [['Play again',stick],['Deliver three larger sticks',()=>FarmLife.open('briar-court')]]);
      }
    }
    paint();
  }
  function rescue(code=''){
    const {page,canvas,milestone,put}=ui();
    if(code.length===3&&code!=='..–')return page('A faint reply','The launch heads for the wrong cove. Grandma remembers two short barks followed by one very long complaint.',
      [['Try again',()=>rescue()]]);
    if(code==='..–'){
      const save=()=>{
        put('rescued',true);milestone('launch','Buddy heard Whiskers. Yogi brought the launch in.');
        const root=page('Operation Retriever','Buddy puts down the two soup cans, copies the location onto his cuff and runs. Yogi swings the bow round. The pilot has been complaining for twenty minutes and is expected to make a full recovery.',
          [['Read the official record',()=>dog('buddy',FarmDay.time(),1)],['Take the helm as Yogi',helm]],canvas('The crew together again',128,70));
        illustration(art().kit(root.querySelector('canvas')),'signals');
      };
      return page('A shirt cuff','Buddy has the bearing. There’s a tin opener and two cans of Campbell’s soup at the signals desk. Yogi is waiting at the helm.',
        [['Go with Buddy to the launch',save],['Look for paper',()=>page('Signals','Buddy has already used the cuff. His sleeve is halfway out of the room.',[['Catch up',save]])]]);
    }
    const root=page('Off Scotland · 1944','Whiskers is in the water. Buddy listens for three barks. At home, two short and one long meant “Open the door.”',
      [['Short bark',()=>rescue(code+'.')],['Long bark',()=>rescue(code+'–')],['Clear',()=>rescue()]],
      canvas('Whiskers over the radio',144,52)+'<output>Signal    '+code.padEnd(3,'_').split('').join('  ')+'</output>');
    const a=art().kit(root.querySelector('canvas'));
    a.horizon(28,true);a.r(0,26,144,26,'#244869');a.dog('whiskers',71,45);
    for(let i=0;i<26;i++)a.r(i*19%144,37+i%12,9,2,i%3?'#4596ad':paper);
  }
  function helm(){
    const {page,panel,action,motion,canvas,get,put,milestone}=ui();
    // An old chart of two skerries. The tide turns when Whiskers comes aboard.
    const rocks=[[3,0],[3,1],[3,2],[3,3],[3,4],[5,2],[5,3],[7,3],[7,4],[7,5],[7,6],[9,5],[9,6]];
    const currents=[[4,5],[2,2],[8,4]];
    let x=1,y=4,rescued=false,moves=0;
    const root=panel('Take the helm',canvas('Yogi’s launch, the reefs and a pilot in the water',154,98)+
      '<p aria-live="polite">Get to Whiskers in the top right. Avoid the rocks. A current moves you one extra square.</p>'+
      '<div class="away-controls">'+action('up','↑')+action('left','←')+action('chart','Chart')+
      action('right','→')+action('down','↓')+action('reset','Reset')+'</div>',{
        up:()=>steer(0,-1),left:()=>steer(-1,0),down:()=>steer(0,1),right:()=>steer(1,0),reset:helm,
        chart:()=>tell(rescued?'Back to the striped lighthouse. The ebb now draws you south.':'Pass below the first reef and above the second. The flood tide draws you north.')
      },'helm');
    const a=art().kit(root.querySelector('canvas'));
    const tell=msg=>root.querySelector('p').textContent=msg;
    const on=(points,x,y)=>points.some(([u,v])=>u===x&&v===y);
    const clear=(x,y)=>x>0&&x<11&&y>=0&&y<7&&!on(rocks,x,y);
    function steer(dx,dy){
      if(!clear(x+dx,y+dy)){tell('Yogi refuses to put a perfectly good boat on the rocks.');return;}
      x+=dx;y+=dy;moves++;
      const tide=rescued?1:-1;
      if(on(currents,x,y)&&clear(x,y+tide)){
        y+=tide;tell('The tide has carried us one square '+(tide===1?'south.':'north.'));
      }else tell((rescued?'To the lighthouse':'To the pilot')+' · '+moves+' strokes');
      if(!rescued&&x===9&&y===1){
        rescued=true;tell('Whiskers is aboard. The tide has turned. Back to the dock by the lighthouse.');
      }else if(rescued&&x===1&&y===4){
        const best=Math.min(get('helmBest',Infinity),moves);put('helmBest',best);
        milestone('helm','I took Yogi’s launch through the reefs and brought both brothers home.');
        page('Safe in harbor','“Good. Now who’s got the towel?” The log records '+moves+' strokes for the round trip. Best passage, '+best+'.',
          [['Sail again',helm],['Read the pilot’s account',()=>dog('whiskers',FarmDay.time())]]);
      }
    }
    motion(root,t=>{
      a.r(0,0,154,98,'#294b6a');
      for(let j=0;j<7;j++)for(let i=0;i<11;i++){
        a.r(i*14,j*14,13,13,i?(i+j)%2?'#427c96':'#42758b':'#678455');
        if(i)a.r(14*i+4+3*Math.sin(t*2+i+j),j*14+8,4,1,'#82b2b7');
      }
      for(const [u,v] of rocks){
        const cx=14*u+6,cy=14*v+6;
        a.e(cx,cy+2,7,5,'#9bc2bf');a.e(cx,cy+1,6,5,ink);a.e(cx-1,cy-1,4,4,'#696575');a.r(cx-3,cy-4,4,2,'#958590');
      }
      for(const [u,v] of currents){
        const cx=14*u+6,cy=14*v+6,s=rescued?1:-1;
        a.line(cx,cy-4*s,cx,cy+4*s,gold,2);
        a.line(cx-4,cy,cx,cy+4*s,gold,2);a.line(cx+4,cy,cx,cy+4*s,gold,2);
      }
      for(let j=0;j<4;j++)a.r(4,45+j*5,7,5,j%2?paper:red);
      a.box(2,39,11,7,Math.sin(t*4)>0?gold:paper);a.r(11,64,16,4,'#ca894c');
      if(!rescued){a.dog('whiskers',133,30);a.r(124,26,18,4,'#42758b');a.r(125,24,16,2,paper);}
      const cx=14*x+7,cy=14*y+7+Math.round(Math.sin(t*4));
      a.box(cx-6,cy-4,12,8,red);a.r(cx-5,cy-3,10,3,paper);a.box(cx-3,cy-7,6,5,gold);
      if(rescued)a.r(cx+3,cy-6,3,3,paper);
    },10);
  }
  function directions(step=0,lost=false){
    const {page,canvas,milestone}=ui();
    const stages=[['Cross the street','Follow the fence'],['Walk toward the window','Cross back'],['Ring the bell','Go round the block']];
    const choices=step===3?[['Unfold the map again',()=>directions()]]:
      stages[step].map((title,i)=>[title,()=>directions(step+(i?0:1),!!i)]);
    if(step===1)choices.reverse();
    if(step===3)milestone('jack','I got Jack home with Archie’s drawing of Jack at home.');
    const root=page('Archie’s map',step===3?'Jack’s nose has taken its usual place in the window. Archie updates the map.':
      lost?'Jack has returned to the last familiar tree. Check the dotted line again.':'A drawing of Jack at the window. A dotted line across the street, up to the window and around to the doorbell.',
      choices,canvas('A dotted line to the window',144,69));
    const a=art().kit(root.querySelector('canvas'));
    a.r(0,0,144,69,'#fff1c1');a.r(52,0,26,69,'#dead69');a.r(64,0,2,69,paper);
    a.box(99,4,42,30,'#d38858');a.window(102,7,17,21);a.box(124,15,12,19,red);a.r(132,22,2,2,gold);
    for(let i=0;i<22;i++)a.r(23+i*4,52,2,2,ink);
    for(let i=0;i<6;i++){a.r(109,51-i*3,2,2,ink);a.r(109+i*4,35,2,2,ink);}
    a.dog('jack',[26,85,110,110][step],[54,54,43,28][step]);
  }
  function escape(height=0){
    const {page,canvas,motion,milestone,put}=ui();
    const root=page('Oakhurst · fence committee',height?'Roxy inspects the new fence.':'How high should this one be?',
      [['Waist high',()=>escape(19)],['Six feet',()=>escape(32)],['As high as the house',()=>escape(48)],
       ['Apply for a better fence',()=>FarmLife.open('briar-fence')]],
      canvas('Roxy goes over the fence',144,86));
    const a=art().kit(root.querySelector('canvas'));
    function draw(s){
      const t=Math.min(1,s/2),x=17+112*t,y=80-(height+14)*4*t*(1-t);
      a.horizon(42);a.r(0,39,144,47,green);
      a.flowers(7,82,6);a.flowers(109,83,9);
      a.box(61,78-height,23,height,'#b66741');a.box(59,76-height,27,5,'#e5ad79');
      a.e(x,81,10,2,'#36443177');a.dog('roxy',Math.round(x),Math.round(y),'right',Math.floor(8*t)%4);
      if(t===1){
        root.querySelector('p').textContent='The fence is intact. Roxy has already cleared the neighbor’s fence too.';
        put('escaped',true);milestone('roxy','Roxy cleared two perfectly serviceable fences.');return false;
      }
    }
    if(height)motion(root,draw,24);else draw(0);
  }
  function use(id,t){
    const {page,get,put}=ui();
    switch(id){
      case 'album':photo(0,t);break;
      case 'notes':mail(t);break;
      case 'kettle':page('Tea','She pours a little water into the pot, swirls it round, tips it into the sink. I find I’ve been doing that for years.',[['Sit with Grandma',()=>grandma(t)]]);break;
      case 'boxed':page('A carton marked 2017','Under the yellow tape you can still read the shipping label. Santa Barbara, California. A folded sheet of lined paper sticks out between the flaps.',[
        ['Visit Santa Barbara',()=>FarmGame.visitPlace('santabarbara')],['Smooth out the paper',()=>FarmFolds.sheet()]]);break;
      case 'big-stick':stick();break;
      case 'papers':papers();break;
      case 'retriever':rescue();break;
      case 'map-home':directions();break;
      case 'field-book':fieldBook(t);break;
      case 'swing-print':photo(1,t);break;
      case 'woods':photo(0,t);break;
      case 'fence':escape();break;
      case 'socks':page('Red soccer uniforms',get('sock')?'I count them again. One whole knee-length tube sock short. Roxy looks exceptionally pleased with herself.':
        'There were two tube socks here a minute ago. Roxy is at the far end of the yard, finishing the second stripe.',
        [['Count again',()=>{put('sock',true);use('socks',t);}],['Look at Roxy’s picture',()=>photo(1,t)]]);break;
      default:return false;
    }
    return true;
  }
  return {use,grandma,dog,photo,newMail};
})();
