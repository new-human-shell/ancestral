/* A ticket folded into a boat. A child's ideal bath where a boat
   bounces perfectly. The straight and folded tracks use the same time. */
'use strict';
window.FarmMeasureBath=(()=>{
  const A=FarmMeasureArt,S=FarmMeasureState,H=FarmMeasureHand,D=FarmMeasureSound,M=FarmMeasureMachines,C=FarmMeasureCast;
  const {page,text,fine,ribbon,slip,speak,date,status,put,buttons,grid}=H;
  const {black,ink,dusk,delft,blue,sea,teal,wave,mint,foam,ice,shine,paper,cream,gold,lemon,peach,orange,red,brick,
    rust,berry,plum,brown,wood,clay,brass,pewter,steel,chalk,mist,violet,rose,grass,sage,leaf,fir,pool,water,slate}=A.palette;
  const bath=['Paper boats','measure-bath','bath'];
  const size=[12,6],low=[-5,-4],high=[5,4],start=[2,4];
  const fold=(x,m)=>m-Math.abs(((x%(2*m)+2*m)%(2*m))-m);
  const plain=(d,v,t)=>d.from.map((x,i)=>x+v[i]*t);
  const tile=(d,v,t)=>plain(d,v,t).map((x,i)=>fold(x,size[i]));
  const close=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<.000001);
  const toText=([x,y])=>'('+x+', '+y+')';
  const target=(d,v)=>!!(v[0]||v[1])&&close(tile(d,v,d.beats),d.to)&&(!d.buoy||close(tile(d,v,d.buoy[0]),d.buoy[1]));
  // Split the straight line where it would cross a pool edge. Then
  // reflect each endpoint. This also handles a simultaneous corner hit.
  function track(d,v,until=d.beats){
    const times=[0,until];
    for(const i of [0,1]){
      const speed=v[i];
      if(speed===0)continue;
      let edge=speed>0?size[i]:0;
      if(edge===d.from[i])edge+=Math.sign(speed)*size[i];
      for(let t=(edge-d.from[i])/speed;t<until;t+=size[i]/Math.abs(speed))if(t>0)times.push(t);
    }
    times.sort((a,b)=>a-b);
    return times.filter((t,i)=>!i||Math.abs(t-times[i-1])>1e-7).map(t=>({t,p:tile(d,v,t)}));
  }
  function solutions(d){
    const out=[];
    for(let u=low[0];u<=high[0];u++)for(let w=low[1];w<=high[1];w++){
      if(!(u||w))continue;
      if(target(d,[u,w]))out.push([u,w]);
    }
    return out.sort((a,b)=>Math.abs(a[0])+Math.abs(a[1])-Math.abs(b[0])-Math.abs(b[1])||b[0]-a[0]);
  }
  const stage=[
    ['The dry end of the pool',[2,4],3,[10,4],null,
      'The end wall is a long way past the lantern. Except that the boat likes to turn round. Can you get it back under the lantern on the third beat?',
      'A little light comes on below the surface. Under the lamplight there is a second boat, exactly the same shape as this one.'],
    ['A ring on the water',[4,1],3,[2,2],[1,[2,4]],
      'There’s a white ring floating on the surface. Get the boat through it on the first beat. On the third beat it ought to be at the lamp.',
      'The little ring turns over. It says ONE RIDE FOR THE PERSON WHO HELD THE DOOR. The doorkeeper has been holding it so long she’s forgotten which side she started on.'],
    ['Over the long glass',[3,4],5,[4,1],[3,[6,5]],
      'One of the lamps is much too far away. If you turn the water over in your mind you can get to it without turning the boat at all.',
      'You get down very close to the water. All the way along it, in the surface of pool after pool, somebody is getting down very close to the water.'],
    ['The other ticket',[6,2],5,[10,5],[2,[2,4]],
      'There is one more ticket on the other side, this time with the writing facing into the water. Come under the ring on the second beat and alongside the ticket on the fifth.',
      'A ticket rolls over in its sleep. In among the little loops and scratches you see the unmistakable shape of your own handwriting.']
  ];
  function course(i){
    if(i<stage.length){
      const [title,from,beats,to,buoy,voice,result]=stage[i];
      return {title,from,beats,to,buoy,voice,result};
    }
    // Invent a real journey first. Take away the rudder setting.
    const pick=(n,j)=>FarmArt.noise(i*79+j*13,101,j)%n;
    const from=[1+pick(11,1),1+pick(5,2)],beats=3+pick(4,3),v=[(1+pick(5,4))*(i%2?1:-1),(1+pick(4,5))*(i%3?1:-1)];
    const ch=1+pick(beats-1,6),d={title:'Moon crossing '+(i-stage.length+1),from,beats};
    d.to=tile(d,v,beats);d.buoy=[ch,tile(d,v,ch)];
    d.voice='A new little circle in the water. Send the boat through the white ring on beat '+ch+' and reach the lantern on beat '+beats+'.';
    d.result=['A paper gull trots along the edge of the bath in the boat’s wake.',
      'Somebody has folded a rail ticket into a shirt. It comes back to you with all the buttons done up.',
      'The caretaker fishes out a little hat with the number of a tram on it.',
      'A pencil drawing of a crocodile slips quietly back under the glass.'][pick(4,7)];
    return d;
  }
  function ready(s){
    const b=s.bath;
    if(!b.ships){
      Object.assign(b,{ships:{},crossed:{},swim:false,tides:0,colors:0});S.write(s);
    }
    return b;
  }
  function edge(){
    const s=S.read(),b=ready(s);
    if(!S.openBath(s)){
      const k=S.crew.find(k=>!s.jobs[k]);
      page('A sound under the floor',
        ribbon('The blue door',S.jobs(s)+' / 14 tickets')+
        text('The steps going down to the old bath have dried out. Across the door someone has pasted a large notice.')+
        slip('Caretaker','For your convenience we’ve used fourteen small locks. Each person upstairs has a ticket that will open just one of them.'),[
          ['Help '+C.name(k),()=>FarmMeasureCases.visit(S.index(k),S.crew.indexOf(k)%2+1),'job'],
          H.rooms,H.ride,H.map,H.guide,H.back
        ],'evening');
      return;
    }
    page('The old swimming bath',date(s)+
      (!b.swim?text('At the bottom of the steps a lady with a broom hands you a ticket. The pool stretches out in front of her. It is absolutely flat and as long as a whole story.')+
        slip('Caretaker','You’re welcome to have a go. Most of us fold them in half and put them in our pockets. I can show you a much better fold.'):
        text('The caretaker is shaking a handful of stamps out of a wet envelope. “You’d be amazed at the things you can send across here.”'))+
      (b.done?slip('The ticket that came back',b.done.line):'')+
      fine('The mirror boats belong to this particular book. A real boat will be much more reluctant to come back.'),[
        !b.swim&&['Fold one together',folding,'fold'],
        ...stage.map(([label],i)=>[(b.crossed[i]?'✓ ':'')+label,()=>run(i),'set-'+i,
          (i+1)+'   ·   '+stage[i][2]+' beats']),
        stage.every((_,i)=>b.crossed[i])&&[b.done?'Read it again':'Look on the other side',inside,'inside'],
        ['Float wherever I like',()=>run(-1),'free','Play a tune off the walls'],
        ['Another crossing',()=>run(stage.length+b.tides),'more','Moon crossing '+(b.tides+1)],
        ['The long mirror',lesson,'why'],['Walk by the pool',H.walk('below'),'below'],H.ride,H.guide,H.back
      ],{kind:'bath',h:114,custom:a=>calm(a,s,b),alt:'A folded paper boat on a midnight bath. The rails double themselves in the water.'});
  }
  function folding(){
    const s=S.read(),b=ready(s);
    b.swim=true;S.write(s);
    page('A ticket by water',
      text('The two ends go under, the corners come up, a thumb goes inside. A minute ago the ticket had two sides. Now you’ve got one inside and one outside.')+
      slip('Caretaker','Measure from the bottom left. Across is the first number. Up is the second. You can send your boat a few squares each way in every beat.')+
      text('Try walking it forward one beat at a time. At every wall it springs back, as if the water carried on behind the wall.'),[
        ['Set it on the water',()=>run(0),'start'],['How the mirrors work',lesson,'why'],bath,H.guide,H.back
      ],{kind:'bath',h:108,custom:a=>folds(a)});
  }
  function setting(i,b){
    const free=i<0;
    const key=free?'free':i<stage.length?'step-'+i:'moon';
    if(b.ships[key]?.i!==i)b.ships[key]={i,v:[1,0],at:0,show:false,ghost:null,last:null,beats:5,from:start.slice()};
    const q=b.ships[key],d=free?{title:'The sound of a corner',from:q.from,beats:q.beats}:course(i);
    return {key,q,d,free};
  }
  function goal(d){
    let line='Start '+toText(d.from)+'   ·   Lamp '+toText(d.to)+' on '+d.beats;
    if(d.buoy)line+='   ·   Ring '+toText(d.buoy[1])+' on '+d.buoy[0];
    return line;
  }
  function run(i){
    const s=S.read(),b=ready(s);
    if(!S.openBath(s))return edge();
    const {q,d,free}=setting(i,b);
    if(!b.swim)b.swim=true;
    S.write(s);
    let hint='',frame=0,time=-200,prev=0,span=0;
    const root=page(d.title,status('goal')+grid('move',4)+grid('travel')+status('here')+grid('more')+status('tries'),[
      !free&&['Read the ticket',()=>story(i),'story'],['How to steer',()=>lesson(i),'why'],H.sound(()=>run(i)),bath,H.guide,H.quit
    ],{kind:'bath',h:122,rate:75,custom:(a,s,p,n)=>{
      frame=n;
      const t=span>0?prev+(q.at-prev)*M.clamp((n-time)/span,0,1):q.at;
      waterline(a,d,q,t,free,b.colors);
    },alt:'A blue grid twelve squares across and six high. A brass arrow points from the boat in the chosen direction.'});
    function draw(){
      S.write(s);root.redraw();
      const t=tile(d,q.v,q.at),end=q.at===d.beats,ok=!free&&end&&target(d,q.v);
      const line=free?'Start '+toText(d.from)+'   ·   '+d.beats+' beats   ·   Tap to set the start':goal(d);
      put(root,'goal',ribbon(line,'Beat '+q.at));
      buttons(root,'move',[
        ...['Left','Right','Down','Up'].map((label,k)=>{
          const j=k>>1,sign=k%2?1:-1,edge=q.v[j]=== (sign===1?high[j]:low[j]);
          return [label,()=>{
            change();q.v[j]+=sign;D.key(5,j*3+Math.abs(q.v[j]));draw();
          },'turn-'+k,j?'Y '+M.signed(q.v[1]):'X '+M.signed(q.v[0]),null,edge];
        })
      ]);
      buttons(root,'travel',[
        ok?['Read the other bank',()=>land(i,q,d),'land','Arrived']:end?['Back to the start',()=>{change();draw();},'restart','Keep the wake']:
          ['One beat',()=>travel(q.at+1),'beat',toText(q.v)+' per beat',null,!(q.v[0]||q.v[1])],
        [end?'Play the trip':'Let it go',()=>travel(d.beats,true),'sail','All '+d.beats+' beats',null,!(q.v[0]||q.v[1])]
      ]);
      let tell=hint;
      if(!tell&&!q.v[0]&&!q.v[1])tell='The boat would stay in place. Give it a little motion.';
      if(!tell&&end){
        const mark=d.buoy&&tile(d,q.v,d.buoy[0]);
        if(free)tell='A tune of '+track(d,q.v).length+' notes. Try a different direction.';
        else if(ok)tell='Right under the lamp! The boat is waiting for you.';
        else if(mark&&!close(mark,d.buoy[1]))tell='On beat '+d.buoy[0]+' you were at '+toText(mark)+'. The ring is at '+toText(d.buoy[1])+'.';
        else tell='The boat came to '+toText(t)+'. The lamp is at '+toText(d.to)+'.';
      }
      put(root,'here',ribbon('Boat '+toText(t),'Across '+M.signed(q.v[0])+'   ·   Up '+M.signed(q.v[1]))+
        (tell?slip('At the edge',tell):fine('Set how far to go across and up each beat. The walls send you back. Changing direction starts over.')));
      buttons(root,'more',[
        [q.show?'Fold the mirrors':'Open the mirrors',()=>{q.show=!q.show;draw();},'mirror',q.show?'One pool':'See the unfolded route',q.show],
        !free&&['A good direction',suggest,'hint','Try one way through'],
        free&&['Shorter',()=>duration(-1),'short','One beat less',null,d.beats<=1],
        free&&['Longer',()=>duration(1),'long','One beat more',null,d.beats>=8],
        free&&['Move start across',()=>place((d.from[0]+1)%13,d.from[1]),'across'],
        free&&['Move start up',()=>place(d.from[0],(d.from[1]+1)%7),'above'],
        ['Fold another color',()=>{b.colors=(b.colors+1)%4;D.key(5,b.colors);draw();},'paper'],
        ['Play my trail',()=>listen(d,q.v,true),'play','Turn the sound on']
      ]);
      const p=plain(d,q.v,d.beats);
      put(root,'tries',(q.show?slip('A straight line','If the water went on forever, you’d finish at '+toText(p)+'. The copied pools share their edges. Fold them up to see which tile that really is.'):
        !free?fine(d.voice):fine('In this pool the boat can go anywhere. Each edge plays a different plink. You can listen with the sound off by following the trail.'))+
        (q.ghost?fine('Last trip   ·   '+toText(q.ghost)+' per beat, ending at '+toText(tile(d,q.ghost,d.beats))):''));
    }
    function change(){
      if(q.at===d.beats)q.ghost=q.v.slice();
      q.at=0;time=-100;span=0;hint='';
    }
    function duration(step){
      change();q.beats=d.beats=M.clamp(d.beats+step,1,8);draw();
    }
    function place(x,y){
      change();q.from=d.from=[x,y];q.ghost=null;D.key(5,y);draw();
    }
    function travel(to,all=false){
      if(to>d.beats)return;
      hint='';prev=all?0:q.at;time=frame;
      span=H.quiet()?0:Math.max(4,Math.round((to-prev)*4));
      q.at=to;
      if(all)listen(d,q.v);
      else D.key(5,tile(d,q.v,q.at)[1]);
      draw();
    }
    function suggest(){
      change();
      const v=solutions(d)[0];if(!v)return;
      q.v=v.slice();q.show=true;hint='Try '+toText(v)+' each beat. See where that straight line goes in the mirrors.';D.key(5,5);draw();
    }
    if(free)H.touch(root,(x,y)=>{
      if(q.show)return;
      place(M.clamp(Math.round((x-18)/14),0,12),M.clamp(Math.round((99-y)/14),0,6));
    });
    draw();
  }
  function notes(d,v){
    const pitch=[0,7,4,9];
    return track(d,v).map(({p:[x,y]},i)=>{
      if(!i)return D.freq(-5);
      const wall=Math.abs(x)<1e-4?0:Math.abs(y)<1e-4?1:Math.abs(x-12)<1e-4?2:Math.abs(y-6)<1e-4?3:-1;
      return D.freq(wall<0?12:pitch[wall]);
    });
  }
  function listen(d,v,force=false){D.play(5,notes(d,v),.191,force);}
  function story(i){
    const d=course(i);
    page(d.title,text(d.voice)+slip('On the ticket',goal(d))+fine('The boat starts in the bottom left part of the picture when both numbers are small. X counts across, Y counts up.'),[
      ['To the edge',()=>run(i),'back'],['Open the mirrors',()=>lesson(i),'why'],bath,H.guide
    ],'note');
  }
  function lesson(i=null){
    const d=course(0),q={show:true,v:[4,0]};
    page('Pool after pool',
      text('The bottom left corner is (0, 0). The other end of the pool is 12 squares to the right. The top is 6 up. Press Right to add one to your horizontal step. Left takes one away. Up and Down set the vertical step.')+
      slip('One trip','Start two across and four up. Go four squares right on each of three beats. On an endless sheet of water you’d finish fourteen across. Here the last two squares go backward. You end up at ten.')+
      text('Put a mirror at the far wall. In the mirror the boat goes straight the whole way. Each new mirror turns the pool over one more time. Open the mirrors when you’re steering to see your own route.'),[
        i!=null&&['Back to my boat',()=>run(i),'back'],['Try that trip',()=>run(0),'try'],bath,H.guide
      ],{kind:'bath',h:116,custom:a=>mirrors(a,d,q,(a.n%28)/9,false),alt:'A boat travels from tile two past the boundary at twelve into a reversed copy of the pool.'});
  }


  function land(i,q,d){
    const s=S.read(),b=ready(s);
    if(!target(d,q.v)||q.at!==d.beats)return run(i);
    const flat=plain(d,q.v,q.at),actual=tile(d,q.v,q.at);
    const line=toText(d.from)+' + '+d.beats+' × '+toText(q.v)+' = '+toText(flat)+'   →   '+toText(actual);
    const main=i<stage.length;
    if(main&&!b.crossed[i]){
      b.crossed[i]={v:q.v.slice(),line};S.note(s,'A paper ticket crossed the bath. '+d.title+'.');S.write(s);
    }
    if(!main&&i===stage.length+b.tides){b.tides++;S.write(s);}
    const j=stage.findIndex((_,i)=>!b.crossed[i]);
    const choices=solutions(d).map(toText);
    page(d.title,text(d.result)+slip('Straight, then folded',line)+
      fine('All the ways through with this rudder   ·   '+choices.join('   ')),[
        j<0&&main&&['Look on the other side',inside,'inside'],
        j>=0&&main&&['Next boat',()=>run(j),'next',stage[j][0]],
        !main&&['Next moon crossing',()=>run(stage.length+b.tides),'more'],
        ['Listen to the trip',()=>listen(d,q.v,true),'play'],
        ['Try it again',()=>{q.at=0;S.write(s);run(i);},'again'],bath,H.guide,H.back
      ],{kind:'bath',h:122,custom:a=>waterline(a,d,{...q,show:false},d.beats,false,b.colors)});
  }
  function inside(){
    const s=S.read(),b=ready(s);
    if(!stage.every((_,i)=>b.crossed[i]))return edge();
    const line=s.ride.home?.line||'One of us held the door. The rest of us kept coming through it.';
    const answer=b.done?.line||line;
    page('An inside and an outside',
      text('The writing under the water comes up easily when you know which way to turn it. The drip of water at the end of the sentence lengthens into a line.')+
      slip('On the inside',answer)+
      text('On the back, in the exact same hand, is a row of crooked little marks. Mathematics puts her finger on a spot near the end.')+
      slip('Mathematics','Listen to this one. I think we just invented a way to put a sound on the back of a piece of paper.')+
      (b.done?text(b.done.after):text('The caretaker offers you the boat. A curl of water runs down her wrist. “Well? What are we going to do with this?”')),[
        ['Hear the four trips',()=>song(b,true),'play','The folded song'],
        !b.done&&['Set it sailing',()=>keep(s,b,answer,0),'end-0'],
        !b.done&&['Make it a ticket again',()=>keep(s,b,answer,1),'end-1'],
        b.done&&['Try my own tune',()=>run(-1),'free'],
        b.done&&H.next(s),H.ride,bath,H.guide,H.back
      ],{kind:'bath',h:114,custom:a=>calm(a,s,b)});
  }
  function keep(s,b,line,choice){
    const after=[
      'Each time the boat arrives at the far end there’s somebody there to turn it round. Years later, people who learned to swim in this pool can still sing the song.',
      'The ticket goes up by the door. The next person through it is a child who knows exactly what to do with a rectangular piece of paper. The caretaker fills the bath right up to the edge.'
    ][choice];
    b.done={line,choice,after};S.note(s,'The ticket came back with a song on the other side.');
    S.award('boat','There is a little song written under the water in the Book.');S.step(s);song(b);inside();
  }
  function song(b,force=false){
    const part=stage.flatMap((_,i)=>notes(course(i),b.crossed[i].v).concat(null));
    D.play(5,part,.182,force);
  }
  function boat(a,x,y,k,n=1,big=1){
    const {r,e,f,line}=a,sg=n<0?-1:1;
    const point=(u,v)=>[x+sg*u*big,y+v*big];
    const c=[cream,peach,foam,rose][k%4];
    const low=[brass,orange,teal,brick][k%4];
    const p=(c,...q)=>f(q.map(([u,v])=>point(u,v)),c);
    e(x,y+big,8*big,2*big,'#09203c80');
    p(black,[-9,-5],[-3,-4],[1,-10],[5,-4],[10,-6],[6,1],[-5,1]);
    p(c,[-3,-3],[1,-9],[4,-3]);
    p(low,[1,-9],[4,-3],[1,-3]);
    p(c,[-8,-4],[7,-2],[5,0],[-5,0]);
    p(low,[-4,0],[8,-5],[5,0]);
    line(...point(-4,0),...point(8,-5),paper);
    r(x-6*big,y+2*big,10*big,1,foam);
  }
  function folds(a){
    const {r,w,h,box,line,f,board,arrow}=a;
    a.fade(0,h,[dusk,pool,water]);
    for(let j=0;j<3;j++){
      const x=w/2+(j-1)*62;
      if(j===0){
        board(x-21,36,42,35,paper);
        r(x-16,43,32,2,red);r(x-16,62,32,2,red);line(x,40,x,70,clay);
      }else if(j===1){
        box(x-23,52,46,13,paper,brown,cream);
        f([[x-19,53],[x,32],[x+19,53]],cream);
        f([[x,53],[x,32],[x+19,53]],brass);
        line(x-22,54,x+21,54,orange);
        line(x-21,65,x-6,54,clay);line(x+21,65,x+6,54,clay);
      }else boat(a,x,67,0,1,2.5);
      if(j<2)arrow(x+31,55,0,gold,4);
      a.disk(x,89,7,ink,brass);a.text(x,87,String(j+1),lemon);
    }
  }
  function calm(a,s,b){
    const {r,n,w,h,line,box,disk,lantern,halo}=a;
    a.fade(0,h,[black,ink,pool,water]);
    const y=h-55;
    for(let j=0;j<5;j++){
      const x=16+j*43;
      A.arch(a,x,y,16,44,j%2?rust:wood,brass,pool);
      r(x-9,y-22,2,2,gold);r(x+6,y-16,1,1,cream);r(x+4,y-28,1,1,cream);
      const k=b.crossed[j]||j===4&&b.done;
      r(x+18,0,2,y-19,black);lantern(x+18,y-14,1.32,!!k);
    }
    A.canal(a,s,y);
    for(let i=0;i<15;i++){
      const x=i*15+3;
      r(x,y+3,1,48,'#8beae658');r(x+4,y+1,5,32,'#58aeb91f');
    }
    for(let i=0;i<6;i++)r(0,y+8*i,w,1,'#9eccee6e');
    box(-2,y-2,w+4,5,teal,black,foam);
    const t=(n%120)/120,x=102-72*Math.cos(t*Math.PI*2);
    boat(a,x,y+27+2*Math.sin(n*.43),b.colors,t<.5?1:-1,1.62);
    if(b.done)boat(a,191-x,y+12+2*Math.sin(2+n*.43),b.colors+1,t<.5?-1:1,1);
    box(-2,h-9,w+4,12,brass,black,cream);
    for(let j=-2;j<w;j+=16)box(j,h-8,16,8,j%3?teal:cream,ink,mint);
  }
  function path(a,p,pts,c,weight=1){
    for(let i=1;i<pts.length;i++)a.line(...p(pts[i-1]),...p(pts[i]),c,weight);
  }
  function border(a,y){
    for(let j=0;j<15;j++){
      const x=5+j*13;
      a.box(x,y,13,6,j%2?teal:paper,ink,j%2?foam:cream);
      a.r(x+5,y+2,3,2,j%2?cream:teal);
    }
  }
  function waterline(a,d,q,t,free,color){
    if(q.show)return mirrors(a,d,q,t,free,color);
    const {r,w,h,n,box,disk,line,ring,star,arrow}=a;
    a.fade(0,h,[ink,pool,teal]);
    const p=([x,y])=>[18+14*x,99-14*y];
    box(11,9,182,98,pool,black,mint);
    for(let j=0;j<6;j++)for(let k=0;k<12;k++){
      const [x,y]=p([k,j+1]);
      r(x,y,14,14,(j+k)%2?water:sea);r(x,y,14,1,'#5babbbaa');r(x,y,1,14,'#5babbbaa');
      r(x,y,2,2,mint);r(x+4+3*Math.sin(n*.42+k+j),y+5,5,1,'#aae9ed38');
    }
    for(let j=0;j<=12;j++){
      const [x,y]=p([j,0]);a.text(x,y+9,String(j),paper);r(x,y,2,2,mint);
    }
    for(let j=0;j<=6;j++){
      const [,y]=p([0,j]);a.text(6,y-2,String(j),paper);r(186,y,2,2,mint);
    }
    border(a,1);border(a,h-7);
    if(q.ghost)path(a,p,track(d,q.ghost).map(v=>v.p),'#d7ebee9c');
    if(!free){
      const [x,y]=p(d.to);a.halo(x,y,13);disk(x,y,6,orange,ink);star(x,y,lemon,4);
      if(d.buoy){
        const [u,v]=p(d.buoy[1]);ring(u,v,6,black,3);ring(u,v,6,cream,2);
        a.text(u,v-2,String(d.buoy[0]),cream);
      }
    }
    const [x,y]=p(d.from),[vx,vy]=q.v;
    disk(x,y,3,red,ink);r(x,y,1,1,cream);
    path(a,p,track(d,q.v,t).map(v=>v.p),gold,2);
    for(let j=0;j<=t;j++){
      const [u,v]=p(tile(d,q.v,j));disk(u,v,2,lemon,black);
    }
    if(t===0&&(vx||vy)){
      const pts=track(d,q.v,1).map(v=>v.p);
      path(a,p,pts,peach,2);
      const [u,v]=p(pts.at(-1)),[s,b]=p(pts.at(-2));
      arrow(u,v,Math.atan2(v-b,u-s),paper,4);
    }
    const pt=tile(d,q.v,t),last=tile(d,q.v,t-.01);
    const [u,v]=p(pt);boat(a,u,v+2,color,(pt[0]-last[0])||1,.95);
  }
  function mirrors(a,d,q,t,free,color=0){
    const {w,h,n,r,box,line,ring,disk,star}=a;
    a.fade(0,h,[ink,dusk,pool]);
    const [x,y]=plain(d,q.v,d.beats);
    const minX=Math.min(0,Math.floor(x/12)),maxX=Math.max(1,Math.ceil(x/12));
    const minY=Math.min(0,Math.floor(y/6)),maxY=Math.max(1,Math.ceil(y/6));
    const span=[12*(maxX-minX),6*(maxY-minY)];
    const scl=Math.min(14,(w-15)/span[0],(h-18)/span[1]);
    const p=([u,v])=>[Math.round(w/2+(u-minX*12-span[0]/2)*scl),Math.round(h/2-(v-minY*6-span[1]/2)*scl)];
    for(let j=minX;j<maxX;j++)for(let k=minY;k<maxY;k++){
      const [u,v]=p([j*12,(k+1)*6]),[l,b]=p([(j+1)*12,k*6]);
      const original=!j&&!k;
      const mirror=([x,y])=>p([j*12+(j%2?12-x:x),k*6+(k%2?6-y:y)]);
      r(u,v,l-u,b-v,original?sea:(j+k)%2?water:pool);
      for(let i=0;i<=12;i++)for(let m=0;m<=6;m++){
        const [x,y]=mirror([i,m]);
        r(x,y,1,1,original?mint:'#8fcfd69e');
      }
      for(const side of [u,l])r(side,v,1,b-v,original?gold:teal);
      for(const side of [v,b])r(u,side,l-u,1,original?gold:teal);
      if(!free){
        const [x,y]=mirror(d.to);
        disk(x,y,Math.max(1,Math.min(4,scl*.43)),orange,black);r(x,y,1,1,cream);
        if(d.buoy)ring(...mirror(d.buoy[1]),Math.max(2,Math.min(5,scl*.5)),foam);
      }
    }
    const [left,bottom]=p(d.from),[u,v]=p([x,y]);
    line(left,bottom,u,v,lemon);
    disk(left,bottom,3,red,ink);
    for(let j=1;j<=d.beats;j++){
      const [x,y]=p(plain(d,q.v,j));
      disk(x,y,j<=t?2:1,j<=t?gold:cream,black);
    }
    star(u,v,gold,3);
    const [cx,cy]=p(plain(d,q.v,t));
    boat(a,cx,cy+1,color,q.v[0],.79);
  }
  FarmLife.register({'measure-bath':edge,'measure-reflect':lesson});
  return {pool:edge,run,inside,fold,plain,tile,target,track,solutions,stage,course,setting,notes,boat,calm,waterline,mirrors};
})();
