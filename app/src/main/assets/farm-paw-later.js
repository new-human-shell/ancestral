/* The Orange Minute. After the first screening, return to the same
   room from twenty-five years away. Cut a new family picture out of
   the things the people in the old one asked to keep. */
'use strict';
window.FarmPawLater=(()=>{
  const S=FarmPawState,O=FarmPawFocus,E=FarmPawFrames,J=FarmPawSound;
  const A=FarmPawPaint,C=FarmPawCast,H=FarmPawHand;
  const {page,read,label,text,fine,slip,quote,open,canvasAt,buttons,grid,slot,status,chunk}=H;
  const {arcs}=O;
  const all=S.count(arcs.length);
  const desk=['The cutting table','paw-table','table'];
  const envelope=['The earlier prints','paw-prints','archive'];
  const loop=['Put the pictures in order',()=>cut(),'cut'];
  const letter=['An orange envelope',()=>invitation(),'invitation'];
  const titles=['The last bit of dark','An invitation for two','The Orange Minute','What the chair saw','From the other end'];
  const icons={u:'↑',l:'←',r:'→',d:'↓'};
  const keys={ArrowLeft:'l',ArrowRight:'r',ArrowDown:'d',ArrowUp:'u',',':'b','.':'n',t:'t',x:'x',h:'hint',v:'view',p:'take',z:'undo'};
  const mark=p=>String.fromCharCode(65+O.x(p))+(O.y(p)+1);
  const range=q=>mark(q.x+7*q.y)+'–'+mark(q.x+O.dims(q)[0]-1+7*(q.y+O.dims(q)[1]-1));
  const position=(q,x)=>q.x+x%O.dims(q)[0]+7*(q.y+Math.floor(x/O.dims(q)[0]));
  const possible=s=>S.endings(s).length>0;
  function state(s){
    const m=s.minute??={};
    m.draft??={};m.shots??={};m.order??=[];
    return m;
  }
  const valid=(i,q)=>!!q&&arcs[i]&&O.expose(arcs[i],O.clean(q)).done;
  const prints=m=>all.filter(i=>valid(i,m.shots[i]));
  const route=m=>m.order.filter((v,i,a)=>all.includes(v)&&valid(v,m.shots[v])&&a.indexOf(v)===i);
  function pick(i){
    const s=S.read(),m=state(s);
    if(!possible(s))return open('paw-desk');
    if(!arcs[i])return table();
    if(valid(i,m.shots[i]))return pair(i);
    request(i);
  }
  function arrive(){
    const s=S.read();
    if(!possible(s))return open('paw-desk');
    if(s.minute?.opened)return table();
    invitation();
  }
  function invitation(){
    const s=S.read();
    if(!possible(s))return open('paw-desk');
    page('The Orange Minute',label('Jing at 47','The reading room')+
      text('Luna has brought scissors, a pair of cotton gloves and half a packet of biscuits. She used to watch this film on the floor under two rows of knees.')+
      read('jing','We found a second roll in the lining of the case. I’d written “Ask everybody first” on it. I wonder what I’ve done.')+
      text('Each time the phone rings, Luna takes down a request in the margins of a newspaper.')+
      fine('A possible later screening. You can stay here as long as you like. The year at home stays where you left it.'),[
        ['Unwind the film',calls,'open'],s.minute?.opened&&desk,envelope,H.room
      ],{kind:'booth',people:['jing','luna']});
  }
  function calls(){
    const s=S.read(),m=state(s);
    m.opened=true;S.write(s);
    page('Seven telephone calls',
      read('ramya','Some of the people in this picture would like to be in it. Others would only like part of themselves to be in it. I’m one of those. I’ve put my thumb over the bit I mean.')+
      text('A paper window slides over the strip. Lining up the first picture is easy. When Luna turns the handle every single thing in the window moves.')+
      read('jing','Could we make a little film that fits what everybody asked? We’ll show it here with the door shut.')+
      fine('Choose any call. You can print one scene or all seven. The order of your film is up to you.'),[
        ['Take the first call',()=>pick(0),'first'],desk,letter
      ],{kind:'dawn',later:true});
  }
  function table(){
    const s=S.read(),m=state(s);
    if(!m.opened||!possible(s))return arrive();
    const keep=prints(m),q=m.active;
    const n=keep.length;
    page('The cutting table',label('The Orange Minute','Jing at 47')+
      text(n===arcs.length?'Seven tiny windows on a very full morning. There’s a strip of orange at the end with a different kind of numbering.':
        n?'Your little prints are drying on a string by the light. You can already make a film from them.':
          'The requests are here in Luna’s handwriting. Choose one to start. A little folder keeps your work for next time.')+
      fine('At the phone · '+(n||'No')+(n===1?' print':' prints')+' kept'),[
        all.includes(q)&&!keep.includes(q)&&['Resume · '+arcs[q].room,()=>camera(q),'resume'],
        n>0&&loop,m.end&&['Watch the last strip again',()=>tail(m.end),'last'],
        ...arcs.map((v,i)=>[C.name(v.voice)+' · '+v.room,()=>pick(i),'call-'+i,
          keep.includes(i)?'✓ '+v.title:m.draft[i]?'Continue framing':'A request']),
        letter,envelope,H.room,H.leave
      ],{kind:'booth',people:['jing','luna']});
  }
  function summary(i){
    const v=arcs[i];
    const group=keep=>v.pieces.filter(p=>p.keep===keep).map(p=>p.name).join(' · ');
    return slip('★ Keep both',group(true))+slip('× Keep out',group(false));
  }
  const advice=i=>text('Slide the window over the picture. The frame you pick and the very next one will go on the print together. All six moments run round in a loop.')+
    text('Bring both stars into the light and leave every × in the shade. Check the second picture before you print.')+
    (arcs[i].patch?text('For this call you also have a square of black paper. Touch a square inside the window to cover it in both pictures. Touch again to lift it. Turning the window lifts it too.'):'');
  function request(i){
    const v=arcs[i],m=state(S.read());
    if(!v||!m.opened)return arrive();
    page(v.title,label(v.room,'Phone call '+(i+1))+read(v.voice,v.request)+summary(i)+advice(i),[
      [m.draft[i]?'Resume framing':'Hold it to the light',()=>camera(i),'frame'],
      m.shots[i]&&['The print',()=>pair(i),'pair'],desk,H.room
    ],{kind:'booth',people:[v.voice,'jing'===v.voice?'ramya':'jing']});
  }
  function detail(take){
    return take.shots.map(({frame,pieces,ok},j)=>{
      return slip((j?'Second':'First')+' · '+(frame+1)+(ok?' ✓':''),
        pieces.map(v=>(v.keep?'Keep ':'Leave out ')+v.name+' '+mark(v.p)+(v.lit?' (in)':' (out)')).join('. '));
    }).join('');
  }
  function check(take,full=false){
    if(take.done)return 'Both pictures fit. Press Print to keep the pair.';
    const line=v=>(v.lit?'hide ':'find ')+v.name+' '+mark(v.p);
    return take.shots.map((t,j)=>{
      const miss=t.miss.map(line);
      return (j?'Second':'First')+(t.ok?' ✓':' · '+(full?miss.join(', '):miss[0]+(miss.length>1?' +'+(miss.length-1):'')));
    }).join('. ')+'.';
  }
  function camera(i){
    const s=S.read(),m=state(s),v=arcs[i];
    if(!v||!m.opened||!possible(s))return arrive();
    let q=m.draft[i]?O.clean(m.draft[i]):O.seed(),second=false,hint='',log=[],result='';
    function save(){
      m.draft[i]=q;m.active=i;S.write(s);
    }
    save();
    const root=page(v.room,
      slot('range')+canvasAt('window',224,128,'A moving window on '+v.room,true)+status('fit')+
      grid('move',4,'dp-pad')+grid('trim',3)+grid('release',3)+grid('help',2,'dp-tools')+
      chunk(C.name(v.voice)+'’s request',read(v.voice,v.request)+summary(i)+advice(i))+
      chunk('Positions in both pictures',slot('detail'))+
      fine('Tap outside to move.'+(v.patch?' Tap inside to cover a square.':'')+' A–G go across. 1–4 go down. Stars go in. Crosses stay out.')+
      chunk('Keyboard',text('Arrows move the window. T turns it. Comma and period wind the film. V shows the other picture. P prints. H gives a hint. Z goes back one move.'+(v.patch?' X moves the patch.':''))),[
        ['Read the request',()=>request(i),'call'],m.shots[i]&&['Earlier print',()=>pair(i),'pair'],desk,H.room
      ],'','focus');
    const canvas=H.get(root,'window'),a=A.kit(FarmPlacesArt.kit(canvas));
    const fire=k=>{
      if(k==='hint'){
        const path=O.plan(v,q);
        hint=path?.[0]||'';
        result=hint?'Try '+O.buttons[hint]+(path.length===1?' and the pair will fit.':' next. The paper window stays put for both pictures.'):check(O.expose(v,q));
        render();return;
      }
      if(k==='take'){
        const take=O.expose(v,q);
        if(!take.done){second=take.shots[0].ok;result=check(take,true);J.cue('undo');render();return;}
        J.cue('win');keep(i,q);return;
      }
      if(k==='view'){second=!second;result='';render();return;}
      if(k==='undo'&&log.length){
        q=log.pop();hint='';result='';save();J.cue('undo');render();return;
      }
      const next=k==='reset'?O.seed():O.move(v,q,k);
      if(next)change(next,k);
    };
    function change(next,k){
      if(O.key(next)===O.key(q))return;
      log.push(q);if(log.length>64)log.shift();
      q=next;hint='';result='';
      if(['b','n','reset'].includes(k))second=false;
      save();J.cue(k==='x'?'p':'r',i);render();
    }
    const btn=(k,name,caption,disabled=false,style='')=>[name,()=>fire(k),'trim-'+k,caption,null,disabled,
      hint===k?'guided':style,icons[k]?caption:caption?name+' · '+caption:name];
    function render(){
      const seen=O.expose(v,q),start=q.frame+1,end=O.next(q.frame)+1;
      E.camera(a,i,q,second);
      const info=(second?'Second · ':'First · ')+(second?end:start)+' of 6';
      const desc='Window '+range(q)+(q.patch>=0?' · Cover '+mark(position(q,q.patch)):'');
      H.put(root,'range',label(info,desc));
      const p=seen.shots[second?1:0].pieces;
      canvas.setAttribute('aria-label',info+'. '+desc+'. '+p.map(v=>v.name+' '+mark(v.p)).join(', '));
      H.put(root,'detail',detail(seen));
      H.tell(root,'fit',result||check(seen));
      buttons(root,'move',['l','u','d','r'].map(k=>btn(k,icons[k],O.buttons[k],!O.move(v,q,k))));
      buttons(root,'trim',[btn('b','Previous'),btn('t','Turn'),btn('n','Next')]);
      buttons(root,'release',[
        btn('view',second?'See first':'See next',second?'Moment '+start:'Moment '+end),
        v.patch?btn('x','Patch',q.patch<0?'Off':mark(position(q,q.patch))):btn('undo','Undo','',!log.length),
        btn('take',m.shots[i]?'Reprint':'Print',start+' + '+end,false,seen.done?'go':'')
      ]);
      buttons(root,'help',[
        btn('hint','Show a move'),btn('reset','Start over'),v.patch&&btn('undo','Undo','',!log.length)
      ]);
    }
    H.keys(root,key=>{if(!keys[key])return false;fire(keys[key]);return true;});
    H.touch(canvas,(x,y)=>change(O.tap(v,q,Math.floor(x/32)+7*Math.floor(y/32)),'tap'));
    render();
  }
  function keep(i,q){
    const s=S.read(),m=state(s);
    if(!valid(i,q))return camera(i);
    const isNew=!valid(i,m.shots[i]);
    m.shots[i]=O.clean(q);m.draft[i]=O.clean(q);
    if(isNew)m.order.push(i);
    delete m.active;
    S.write(s);
    if(prints(m).length===arcs.length)S.event('window','The people on Jing’s spare roll chose the parts of the picture they would like to be in.');
    pair(i,true);
  }
  function pair(i,fresh=false){
    const s=S.read(),m=state(s),q=m.shots[i];
    if(!valid(i,q))return table();
    const v=arcs[i],next=all.find(j=>!valid(j,m.shots[j]));
    const root=page(v.title,label(fresh?'Two pictures dry on the line':v.room,range(q))+
      canvasAt('print',224,128,'Side by side. '+v.pieces.filter(z=>z.keep).map(z=>z.name).join(' and ')+'.')+
      read(v.voice,v.echo)+
      (fresh?fine('Kept with the other prints. Reframing a picture leaves your old films intact.'):'')+
      chunk('Who asked for this picture?',read(v.voice,v.request)),[
        next!=null&&['Next · '+arcs[next].room,()=>request(next),'next'],loop,
        ['Frame it differently',()=>camera(i),'again'],desk
      ]);
    E.print(A.kit(FarmPlacesArt.kit(H.get(root,'print'))),i,q);
  }

  // A splice is an experiment of its own. Keep the same two photographs
  // and swap their order. The audience starts seeing causes and intentions.
  const names=['Cups','Books','Bells','Spools','Sock','Birds','Hand'];
  const lines=[
    [
      '',
      'She’s left in a hurry. There’s a whole cup of tea going cold where she’s been.',
      'You have no idea how much easier it is to ring a bell if you’re quite sure there’s a second cup.',
      'I thought they were packing up the cups and sending them through the machine. I was listening for a crash.',
      'That’s an awful lot of washing for one little spill.',
      'Who put cups out for the birds? It’s rained ever so much. I expect they’d rather have crumbs.',
      'I must have reached for the cup and found something else. I’ve got the most distinct memory of having burnt my fingers.'
    ],
    [
      'Oh, she’s brought him a book. What did he think of it?',
      '',
      'I’m on the landing looking for a parcel. How did I know to expect one?',
      'I’ve seen this one. I’ve read it, I mean. I know the ending. Don’t I?',
      'She used the sock for a bookmark again. See how it hangs open where you put the page in?',
      'I put paper birds in all the books I loan out. It looks as though they’ve got free at the stop before mine.',
      'Quick, hold the bus. I’ve got a passenger.'
    ],
    [
      'I could smell the tea before I came in the door. Mind you, we were sitting right under the kettle in here.',
      'That’s the sound of someone getting off at the wrong stop. I’ve made that sound a lot.',
      '',
      'I always thought it was me who started the film. Turns out I’ve been waiting for a signal from the landing.',
      'Company! Quick, put the washing away. Who started this very foolish custom?',
      'There, we’ve frightened them. If I find a nest in the pear tree I’ll take that bell down.',
      'That hand looks as though it wants to let somebody in.'
    ],
    [
      'I’m waiting for the cups to come out on a belt, one after the other. I thought you’d taken us into a factory.',
      'At last the book of the picture. I’ll have as much time as I want to be surprised.',
      'Somebody’s asking for their money back. Quite right. I’ve seen that bit with the spools before.',
      '',
      'You’ve got my sock stuck in the machine, haven’t you?',
      'The birds come out of the projector. They’ve been going round and round in there for ages.',
      'You can see me feeling around for the switch. Why on earth would I want to turn the projector off?'
    ],
    [
      'You made a very good case for taking a break. That was a lot of washing.',
      'Somebody’s left a sock on the bus. If you’re looking for the other one it’s on the top deck.',
      'I’ve been caught going out without my shoes. There’s the little bell that always gives me away.',
      'One of those spools has got to be turning the clothesline. Have you tried the handle on the side?',
      '',
      'Oh, one of them’s after the wool. There’ll be a very warm nest at the top of that tree.',
      'I appear to be halfway through mending the heel. When I get to the toe I’m going to need another colour.'
    ],
    [
      'I’ve always liked that story about two people turning into birds. I’ve never seen them turn back before.',
      'That’s very bad luck. The library’s just moved on to the branch on the other side of town.',
      'I took those for two very small visitors and went and opened the door.',
      'The birds had better be careful. They’re flying straight into the fan.',
      'You can put a sock over a pear and leave it on the tree all winter. At least I thought I could till I saw the size of those bills.',
      '',
      'I know the hand is mine, but I felt something in my palm. It was about the weight of a bird.'
    ],
    [
      'There’s a thread between the cups. I keep expecting somebody to hold one up to their ear.',
      'She’s sent somebody away. Nobody told me the hand was waving goodbye.',
      'I’m quite certain if I follow that thread I’ll find a bell attached to the other end.',
      'Why didn’t I think of that? You could thread the whole projector with wool and play us a scarf.',
      'A few more rows of that colour and you could have a very fetching stripe on the other one.',
      'Her hand’s just opening. Look at them go.',
      ''
    ]
  ];
  const title=m=>titles[m.title]||titles[2];
  const line=(i,j)=>lines[i][j];
  const joined=order=>order.map(i=>names[i]).join(' → ');
  const hasTake=m=>Array.isArray(m.library)&&m.library.length;
  const joins=(take,k)=>k>0&&k<take.order.length?line(take.order[k-1],take.order[k]):'';
  function cut(){
    const s=S.read(),m=state(s),done=prints(m);
    if(!done.length||!possible(s))return table();
    m.order=route(m);
    const root=page('A little paper knife',
      text('Choose a print to add it to the end. Touch it again to lift it out. Nobody loses a picture.')+
      status('strip')+grid('arrange')+grid('wind',3,'dp-tools')+grid('show',2)+
      chunk('What happens between two pictures?',
        read('jing','Luna says she can tell which one happened first. I’m sitting beside her with the scissors.')+
        text('Two prints in a row can give somebody an idea. Try showing the same pair in the other order.'))+
      fine('Your last four different films stay in the biscuit box. You can reprint any scene at the table.'),[
        hasTake(m)&&['The biscuit box',box,'library'],desk,H.room
      ]);
    function set(next,t){
      m.order=next;if(t!=null)m.title=t;
      S.write(s);J.cue('r',next.length);paint();
    }
    function change(i){
      set(m.order.includes(i)?m.order.filter(j=>j!==i):[...m.order,i]);
    }
    function paint(){
      const a=m.order.slice(),n=a.length;
      H.tell(root,'strip',n?joined(a):'An empty strip · choose one or more prints');
      buttons(root,'arrange',done.map(i=>{
        const j=a.indexOf(i);
        return [(j<0?'＋ ':j+1+' · ')+names[i],()=>change(i),'use-'+i,arcs[i].room,j>=0];
      }));
      buttons(root,'wind',[
        ['Use all',()=>set([...a,...done.filter(i=>!a.includes(i))]),'all','',null,n===done.length],
        ['Reverse',()=>set([...a].reverse()),'reverse','',null,n<2],
        ['Lift all',()=>set([]),'empty','',null,!n]
      ]);
      buttons(root,'show',[
        [title(m),()=>set(a,(titles.indexOf(title(m))+1)%titles.length),'title','Change title'],
        ['Screen it',()=>screen(a),'screen',n===1?'One print':n+' prints',null,!n,'go']
      ]);
    }
    H.keys(root,()=>false);
    paint();
  }
  function screen(order){
    const s=S.read(),m=state(s);
    if(!order.length||!order.every(i=>valid(i,m.shots[i])))return cut();
    const take={order,title:title(m),prints:order.map(i=>O.clean(m.shots[i]))};
    m.library=[take,...(m.library||[]).filter(v=>JSON.stringify(v)!==JSON.stringify(take))].slice(0,4);
    S.write(s);
    spool(take);
  }
  const possibleTake=v=>v?.order?.length>0&&v.order.every((i,j)=>valid(i,v.prints[j]));
  function box(){
    const s=S.read(),m=state(s);
    if(!hasTake(m))return table();
    page('The biscuit box',
      text('Ramya has put a paper label across each join so that if you want to go back and look you can find the exact spot where one thing happens after another.'),[
        ...m.library.map((v,i)=>possibleTake(v)&&[v.title,()=>spool(v),'film-'+i,joined(v.order)]),
        loop,desk,H.room
      ],{kind:'booth',people:['ramya','jing']});
  }
  function spool(take){
    if(!possibleTake(take))return table();
    const a=take.order,n=a.length;
    let j=0,playing=!H.quiet(),show=false,ticks=0;
    const root=page(take.title,label('Private screening','Jing, Luna & friends')+
      canvasAt('movie',224,128,'A hand-cut montage of '+joined(a),true)+
      slot('caption')+grid('projection',3)+grid('audience',2)+slot('reaction'),
      [
        ['The orange strip',()=>found(take),'orange'],loop,['The biscuit box',box,'library'],desk
      ]);
    const canvas=H.get(root,'movie'),base=FarmPlacesArt.kit(canvas);
    function move(q,play=false){
      playing=play;j=(q+2*n)%(2*n);show=false;ticks=0;
      draw();
    }
    function hear(){
      show=!show;playing=false;draw();
    }
    function draw(){
      const h=Math.floor(j/2),i=a[h];
      E.reel(A.kit(base,j),i,take.prints[h],j%2);
      const cap=arcs[i].room+' · '+(j%2?'Second':'First');
      canvas.setAttribute('aria-label',cap+'. '+arcs[i].pieces.filter(v=>v.keep).map(v=>v.name).join(' and '));
      H.put(root,'caption',label(cap,(h+1)+' of '+n));
      buttons(root,'projection',[
        ['Back',()=>move(j-1),'prev'],
        [playing?'Pause':'Play',()=>move(j,!playing),'play','',playing],
        ['Next',()=>move(j+1),'next']
      ]);
      const quote=joins(take,h);
      buttons(root,'audience',[
        quote&&[show?'Listen to the projector':'Ask '+C.name(arcs[i].voice),hear,'hear',names[a[h-1]]+' → '+names[i],show],
        n>1&&['All the joins',()=>audience(take),'joins',n===2?'Ask about the cut':'Sit in the audience']
      ]);
      H.put(root,'reaction',show&&quote?read(arcs[i].voice,quote):fine(n>1?'Tap the frame to stop there. Ask what people saw at the cut.':'Tap to stop the film or play it again.'));
    }
    H.touch(canvas,()=>move(j,!playing));
    H.keys(root,key=>{
      if(key==='ArrowLeft')move(j-1);
      else if(key==='ArrowRight')move(j+1);
      else if(key==='p')move(j,!playing);
      else return false;
      return true;
    });
    draw();
    FarmPage.animate(root,()=>{
      if(!playing||++ticks<10)return;
      move(j+1,true);
    },110);
  }
  function audience(take){
    if(!possibleTake(take))return box();
    const s=S.read(),m=state(s),a=take.order;
    const n=a.length;
    m.links??={};
    for(let i=1;i<n;i++)m.links[a[i-1]+'-'+a[i]]=true;
    const double=a.findIndex((v,i)=>i>0&&m.links[v+'-'+a[i-1]]);
    const pair=double<0?'':line(a[double],a[double-1]);
    if(pair){
      m.splice=true;
      S.event('splice','We showed two pictures in both orders. The audience saw two different stories.');
    }
    S.write(s);
    page('Pass the biscuits',
      label(take.title,'The audience')+
      (pair?slip('At another screening · '+names[a[double]]+' → '+names[a[double-1]],pair):'')+
      a.map((v,i)=>i?label(names[a[i-1]]+' → '+names[v],arcs[v].room)+read(arcs[v].voice,joins(take,i)):'').join('')+
      (pair?read('jing','Have we got either of those things on film? If we haven’t, it was clever of us to get them onto the screen.'):
        fine('Try running the prints in the other order and asking again.')),[
          ['The orange strip',()=>found(take),'orange'],
          ['Reverse the prints',()=>spool({order:[...a].reverse(),title:take.title,prints:[...take.prints].reverse()}),'reverse'],
          ['Back to the film',()=>spool(take),'film'],loop,desk
        ]);
  }
  const frames=23;
  const segment=j=>j<7?0:j<16?1:2;
  const orange=['A chair and a piece of thread','An orange cat on the floor','One of Doctor’s whiskers'];
  // Perspective of a cat walking along a floorboard towards a low lens.
  function closeup(a,j,pull=false){
    const {r,e,line,f,box,star,local,chair,air,city,pages,lamp,cup,kettle,plant}=a;
    const {night,black,wine,wood,cocoa,honey,clay,peach,amber,rust,gold,red,vermilion,
      lavender,slate,silk,mauve,rain,navy,sky,pale,milk,butter,glass,white,leaf}=A.p;
    air(2,80,[132,29,19]);
    city(69,mauve,26,19);
    city(69,slate,20,22,peach);
    for(const x of [10,48,97,160,194]){
      r(x,0,6,84,wine);r(x+1,0,1,84,honey);
    }
    r(0,39,224,4,wood);r(0,39,224,1,honey);
    box(0,66,224,29,cocoa,wine,peach);box(0,69,224,7,wood,night,honey);
    lamp(154,12,red);r(154,0,1,4,wine);plant(34,66);plant(177,66);
    for(const x of [1,34,118])f([[x,8],[x+22,8],[x+71,86],[x+16,86]],milk+'1e');
    e(161,44,1,1,peach);
    r(0,84,224,45,wood);
    for(let k=0;k<11;k++){
      const x=22*k;
      line(x,84,3*x-224,128,wine,1);
      line(x+1,84,3*x-222,128,honey+'70',1);
    }
    for(const y of [86,92,103,122]){
      r(0,y,224,2,wine);r(0,y,224,1,clay);
    }
    f([[61,86],[142,86],[224,124],[224,128],[1,128]],gold+'29');
    local(43,92,3,false,()=>chair(0,0,red));
    r(44,68,17,8,peach);
    for(let k=0;k<4;k++)r(44+k*4,69,2,6,rust);
    box(163,72,67,24,cocoa,wine,honey);box(164,76,60,19,wood,wine,clay);
    local(191,72,2.6,false,()=>kettle(0,0,glass,true));
    cup(174,72);cup(214,72,red,true);
    for(let k=0;k<3;k++)pages(189,112-4*k,32,k===1?leaf:rain);
    const z=j/frames;
    const scale=1.5+11*z*z;
    const x=55+58*Math.min(1,j/14)+Math.sin(j*.9)*1.5;
    const y=65+Math.min(4,Math.max(0,j-2))*7+Math.max(0,j-6)*1.4+Math.max(0,j-13)**2*.92;
    const lift=pull?-4:0;
    const path=[[41,70],[59,75],[63,92],[83,98],[113,118],[127,113+lift],[106,110+lift],[114,118],[170,123+lift],[197,119],[221,125]];
    for(let k=1;k<path.length;k++){
      line(...path[k-1],...path[k],rust,3);
      line(...path[k-1],...path[k],peach,1);
    }
    if(pull){
      e(204,117,13,10,wine);e(204,115,12,10,amber);
      for(let k=0;k<4;k++)line(195,112+2*k,210,109+3*k,rust);
      r(196,110,8,2,gold);star(216,107,butter,3);
    }
    e(x,y+1,Math.round(scale*7),Math.round(scale*1.6),night+'78');
    local(x,y,scale,false,()=>{
      const bob=j%4===2?-1:0;
      const eyes=j===5||j===14;
      const tail=j%5>2?1:0;
      line(-3,-4,-7,-9,night,3);line(-7,-9,-6+tail,-16,night,3);
      line(-6+tail,-16,-8+tail,-17,night,3);
      line(-3,-4,-7,-9,amber);line(-7,-9,-6+tail,-16,peach);line(-6+tail,-16,-8+tail,-17,amber);
      e(0,-6,5,5,night);e(0,-6,4,4,amber);
      e(0,-5,3,3,butter);
      for(const u of [-1,1]){
        const dx=u<0?-4:1,dy=((j+(u<0?2:0))%4)<2&&j>=2?-1:0;
        r(dx,-5,3,5+dy,night);r(dx+1,-5,1,4+dy,peach);
        r(dx-1,-2+dy,5,2,night);r(dx,-2+dy,3,1,milk);
      }
      r(-4,-9,9,3,night);r(-3,-8,7,1,red);
      r(0,-8,2,2,honey);r(0,-8,1,1,gold);
      local(0,-12+bob,1,false,()=>{
        for(const u of [-1,1]){
          const tip=u<0?-6:-7;
          f([[u*5,-1],[u*5,tip],[u,-3]],night);
          f([[u*4,-1],[u*4,tip+2],[u*2,-3]],peach);
          r(u<0?-4:3,-4,2,2,rust);
        }
        e(0,0,6,5,night);e(0,0,5,4,amber);
        r(-4,-3,9,3,peach);r(-4,0,9,3,amber);
        r(-1,-5,3,1,night);
        for(const u of [-1,1]){
          r(u*2,-4,1,2,rust);r(u*4,0,1,1,rust);r(u<0?-5:4,1,2,1,rust);
          r(u<0?-3:2,-1,2,2,milk);r(u*2,-1,1,2,night);
          if(eyes)r(u<0?-3:2,-1,2,2,peach);
          if(eyes)r(u<0?-3:2,0,2,1,night);
          r(u<0?-3:0,2,4,2,butter);
          r(u<0?-2:0,2,3,1,milk);
          if(scale<3){r(u<0?-7:4,2,4,1,milk);continue;}
          function thin(x1,y1,x2,y2,c,w){
            const {d}=a;
            d.save();d.beginPath();d.lineWidth=w;d.strokeStyle=c;d.moveTo(x1,y1);d.lineTo(x2,y2);d.stroke();d.restore();
          }
          thin(u*2.5,2.1,u*7.7,1.1,milk,.2);
          thin(u*2.8,2.5,u*7.4,2.8,butter,.21);
          thin(u*2.2,2.8,u*6.1,4.3,peach,.17);
          if(!eyes){
            thin(u*2+.23,-.85,u*2+.62,-.85,white,.45);
            thin(u*2+.1,.68,u*2+.92,.68,wine,.28);
          }
        }
        r(0,-5,1,3,rust);r(-1,1,3,1,wood);r(0,1,1,1,vermilion);r(0,2,1,1,cocoa);
      });
    });
    for(const x of [0,218]){
      r(x,0,6,128,black);
      for(let y=2;y<128;y+=10)r(x+1,y,4,5,lavender);
    }
    r(5,0,214,2,night);r(6,126,212,2,night);
  }
  function found(take){
    const s=S.read(),m=state(s);
    m.shown={title:take.title,order:take.order.slice()};S.write(s);
    const end=take.order.at(-1);
    const faint=[
      'Something moves between the cups. Luna’s hand goes out to catch one of them.',
      'Everybody hears a bus slowing down outside. It takes a moment to remember that the film is silent.',
      'A bell goes. The man on the end of the row takes his hand off his zipper.',
      'The projector on the screen comes to a stop. The one in the room keeps going.',
      'The sock lifts in a breeze. Someone calls out “Go on!”',
      'The birds disappear. A hand in the row ahead of you stays up in the air.',
      'An orange thread comes off the edge of the screen. Luna finds the end of it stuck to the film.'
    ];
    page('A minute nobody asked for',text(faint[end])+
      text('There’s one more piece. One end of it is a cat on a chair. The other end is orange. When she goes to put it in the machine, Jing stops.')+
      read('jing','It’s funny. I haven’t the slightest wish to see a film of him walking away from me. I’d quite like to see a second of him coming towards me.')+
      text('Both ends have been cut square. There are no numbers to tell you which is which.'),[
        ['Turn the handle',()=>crank(),'crank'],
        ['Let it stay in the tin',()=>choose('tin'),'tin'],loop,desk
      ],{kind:'dawn',later:true});
  }
  function crank(){
    const s=S.read(),m=state(s);
    if(!m.shown)return table();
    let j=m.head??0,dir=0,pull=false,ticks=0,msg='';
    const root=page('An orange minute',
      canvasAt('cat',224,128,'Doctor in a strip of loose film',true)+
      slot('place')+
      '<label class="dp-slider">Draw the film through by hand<input type="range" min="0" max="'+frames+'" data-doctor="crank" value="'+j+'"></label>'+
      grid('wind',3)+grid('project',2)+status('note')+grid('choose',2)+
      fine('No clock to beat. The only sound on this strip is the sound you add. Tap the cat to play with the loose thread.'),[
        H.sound(crank),loop,desk,H.room
      ]);
    const canvas=H.get(root,'cat'),base=FarmPlacesArt.kit(canvas);
    const slider=H.get(root,'crank');
    function save(){
      m.head=j;S.write(s);
    }
    function paint(){
      const index=segment(j),scene=orange[index];
      closeup(A.kit(base,j),j,pull);
      canvas.setAttribute('aria-label',scene);
      slider.value=String(j);
      H.put(root,'place',label(scene,'Frame '+(j+1)+' of '+(frames+1)));
      const ready=m.traces===7;
      H.tell(root,'note',msg||(ready?'Luna has found all three sounds for the silent film.':dir?'Tap to add a sound to the picture.':'There’s a loose thread. Play with it in three parts of the film.'));
      buttons(root,'wind',[
        ['Back',()=>go(j-1),'back','One frame',null,j===0],
        [dir?'Pause':'Tug',()=>dir?go(j):thread(),'stop',dir?'Stay here':'The thread'],
        ['Step',()=>go(j+1),'step','One frame',null,j===frames]
      ]);
      buttons(root,'project',[
        ['To the chair',()=>run(-1),'away','Run the strip',dir===-1],
        ['Towards me',()=>run(1),'here','Run the strip',dir===1]
      ]);
      buttons(root,'choose',[
        ['Keep this frame',()=>{save();choose('frame');},'still','Frame '+(j+1)],
        ['Keep his approach',()=>{save();choose('approach');},'toward'],
        ready&&['Sit with Luna',()=>{save();choose('luna');},'luna','A film with sound']
      ]);
    }
    function go(p){
      j=Math.min(frames,Math.max(0,p));dir=0;pull=false;ticks=0;msg='';
      save();paint();
    }
    function run(d){
      dir=d;ticks=0;if(d===-1&&j===0)j=frames;else if(d===1&&j===frames)j=0;
      pull=false;msg='';paint();
    }
    function thread(){
      const i=segment(j);
      m.traces=(m.traces||0)|(1<<i);
      pull=true;dir=0;ticks=0;save();
      J.cue(['p','w','m'][i],i-2);
      msg=[
        'Luna taps one of the cups with a spoon. In the picture an ear seems to move.',
        'Ramya drums two fingers on a book. A little patter of steps.',
        'Luna makes a very small noise. A little rusty at one end. Jing’s mouth falls open.'
      ][i];
      paint();
    }
    slider.oninput=()=>go(Number(slider.value));
    H.touch(canvas,thread);
    H.keys(root,key=>{
      if(key==='ArrowLeft')go(j-1);
      else if(key==='ArrowRight')go(j+1);
      else if(key==='t')thread();
      else return false;
      return true;
    });
    paint();
    FarmPage.animate(root,()=>{
      if(!dir||++ticks<3)return;
      ticks=0;
      j+=dir;
      if(j<=0||j>=frames){dir=0;save();}
      paint();
    },94);
  }
  function choose(k){
    const s=S.read(),m=state(s);
    m.end=k;m.stills={...m.stills,[k]:true};
    m.edition={...m.shown,head:m.head??0};S.write(s);
    S.event('minute','Jing and Luna found another minute in the lining of an old film case.');
    tail(k);
  }
  function tail(k){
    const s=S.read(),m=state(s);
    if(!m.shown)return table();
    const edition=m.edition||m.shown;
    const allSeven=edition.order.length===arcs.length;
    const frame=k==='frame'?edition.head??0:k==='tin'?0:k==='luna'?12:frames;
    const body={
      tin:[
        'The tin goes on the bottom shelf. Luna folds a square of paper twice and slips it down the side so the film won’t knock about on the way home.',
        'I’d like to take it on the bus with me. It was always quite an undertaking getting him onto a bus.',
        'On the way home they buy two tickets. The driver has charged them for the tin.'
      ],
      approach:[
        'The orange gets bigger and bigger until the window has all but disappeared.',
        'Yes. All right. That’s plenty.',
        'The spool goes round. She reaches out and catches it with two fingers. “Once more, I think.”'
      ],
      frame:[
        ['At the edge of the seat, the thread is just beginning to slip.','One paw hangs in the air between two boards.','At this distance the stripes have the texture of the paper on which they’re printed.'][segment(frame)],
        'I’d forgotten how much of the room went with him. The thread and the little chips on the floor. Half the light from the window.',
        'Luna puts a paper frame round the picture. For a long time they sit very still, as if it were the other way round and he were watching them.'
      ],
      luna:[
        'Luna closes her eyes and makes the noise again. There’s a little catch in her throat at exactly the right place.',
        'I don’t think he made that noise. I think I made it to him. Were you there?',
        '“I was under the table,” Luna says. Now it’s Jing’s turn to try. They get very close on the third go.'
      ]
    }[k];
    const root=page('The way round we kept',label(edition.title,'The reading room')+
      (k==='tin'?'':canvasAt('hold',224,128,orange[segment(frame)],true))+
      text(body[0])+read('jing',body[1])+text(body[2])+
      (allSeven?slip('All seven calls','Luna puts a copy of each answer on the back of its envelope. By the end of the week every person in the film has a little film of their own.'):'')+
      (m.splice?quote('On the programme, above the list of names, she’s written “You were right about what you saw. Come over on Thursday and we’ll look at the rest.”'):''),
      [
        ['Once more',()=>crank(),'again'],
        allSeven&&m.splice&&['Next Thursday',thursday,'thursday'],
        loop,['The biscuit box',box,'library'],desk,['The Blue Hour','blue-hour','blue'],envelope,H.room
      ],k==='tin'?{kind:'desk'}:'');
    if(k!=='tin')closeup(A.kit(FarmPlacesArt.kit(H.get(root,'hold')),frame),frame,k==='luna');
  }
  function thursday(){
    S.event('thursday','Luna and Jing put the audience on the other side of the screen.');
    page('On this side of the screen',label('Thursday','4:00 in the morning')+
      text('They have stretched a bedsheet across the room. There are chairs on both sides. Half the audience sees Doctor come from the left. The other half sees him come from the right.')+
      read('jing','Luna says the film’s in backwards. I can’t go and look. If I get up to go round there I’ll find she’s right.')+
      text('A pin comes loose. The sheet floats down, very slowly, into the laps of the two front rows.')+
      text('For the first time in the history of the reading room, the entire audience can see the entire audience.')+
      read('jing','Would somebody please get me the camera?'),[
        ['Bring her the first photograph',()=>FarmPawTea.credits(),'first'],
        ['A second cup','radical','radical'],desk,H.room
      ],{kind:'hall',end:1});
  }
  FarmLife.register({'paw-minute':arrive,'paw-table':table});
  return {arrive,table,camera,print:pair,cut,screen,spool,audience,lines,closeup,crank,tail};
})();
