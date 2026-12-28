/* The lantern room. Seven silent, reversible demonstrations. A child
   can work the brass handle before any of the letters mean anything.
   The explanatory slip only opens after they've made that instrument. */
'use strict';
window.FarmMeasureLantern=(()=>{
  const S=FarmMeasureState,H=FarmMeasureHand,A=FarmMeasureArt,M=FarmMeasureMachines,D=FarmMeasureSound;
  const {page,text,slip,date,fine,status,buttons,grid,ribbon,put}=H;
  const {black,ink,dusk,delft,blue,sea,teal,wave,mint,foam,ice,shine,paper,cream,gold,lemon,peach,orange,red,brick,
    rust,berry,plum,brown,wood,clay,brass,pewter,steel,chalk,mist,violet,rose,grass,sage,leaf,fir,pool,water,slate}=A.palette;
  const index=['The lantern room','measure-lantern','lantern'];
  const slot=i=>['Hold it up to the light',()=>glass(i),'glass',names[i]];
  const names=['When both soles land','A strip of the rim','Where the cloth goes','When both sounds come home',
    'A very small triangle','Fitting water into boxes','Half of a reversal'];
  const ask=[
    'Stop at the first place after the start where both colors make a whole step.',
    'Roll until the chalk dot touches down for the first time after you start.',
    'Slide the rows until the shortest possible line is hanging outside.',
    'Send the pulses out from the left. Stop the first time they come home together.',
    'Shorten the time until both little dials are inside the pale strip.',
    'Make enough little boxes for the orange gap to fit inside the brass cup.',
    'Start with an arrow pointing right. Find the first place where it points exactly the other way.'
  ];
  const captions=[
    ['The red boots are a little smaller than the blue ones. Sometimes one foot is partway to the next landing when the other foot comes down.',
      'If a distance is a whole number of both kinds of step, it’s a multiple of both. The first meeting is the least common multiple. You can keep walking from there and it will happen again.'],
    ['A very short ribbon on the wheel comes off onto the road. The little notches below it are each one whole diameter of the wheel apart.',
      'Make the wheel larger and the ribbon and the diameter grow by exactly the same factor. The number of diameters stays put. We call it π. A circle goes just a little farther than three of its own diameters.'],
    ['A pair of little flags disappears every time two sides meet. Watch what happens to the gold line when you slide the rows along one another.',
      'A shared side used to have a little gold line on each square. Bring another pair together and you can take off two more. Keeping the same amount of table can still make a longer dinner.'],
    ['These pulses travel the same distance at every beat. At the end of a string they turn right around. Only the length of the string is different.',
      'The short string fits more complete trips into the same time. Count both sets of returns up to the first time they get home together. You’ve just made a musical interval by measuring two walks.'],
    ['The red lift follows t². At beat three we look back a little, then forward just as far. The two slopes differ, but they’re pinching one particular speed between them.',
      'Pick any width for the strip. Move closer to the meeting. For a time window h on either side of three, the two slopes are 6 − h and 6 + h. You can fit them into any strip around six, however narrow. This is what it means here to find the speed at an instant.'],
    ['The tap gives t² cups per minute at minute t. Give each tray just the height it needs at the left end of its time. Then try again with the height at the right end. The true amount lies between those two totals.',
      'The orange tiles can be stacked into a strip one box wide and as tall as the very last rate. Take twice as many boxes and the strip is half as wide. Keep halving. Even if the rate is bending, the two totals are closing in on one amount.'],
    ['The axle turns the same small amount at every click. A half turn takes the little arrow from right to left. What sort of operation would give the same result if we did it twice?',
      'Let the arrow to the right be 1. A half turn makes it −1. Call a counterclockwise quarter turn i. Two such turns do what multiplication by −1 does. We now have a picture in which i × i = −1. A new kind of number has just got off the wheel.']
  ];
  const gears=[
    [[2,3],[3,4],[4,6]],[10,15,19],[3,4,5],[8,9,6],
    [1/2,1/8,1/32],[1.5,2,3],[2,3,4]
  ];
  const whole=(a,b)=>{
    let k=a;while(k%b)k+=a;return k;
  };
  const show=M.show;
  function setting(i,g,t){
    const z=gears[i][g];
    if(i===0){
      const [a,b]=z,m=whole(a,b);
      return {a,b,m,t,max:2*m,fit:t===m,recipe:show(t/a)+' red   ·   '+show(t/b)+' blue   ·   '+t+' stones',
        caption:'Steps of '+a+' and '+b};
    }
    if(i===1){
      const length=2*Math.PI*z*t/16;
      return {radius:z,t,max:24,fit:t===16,recipe:show(length)+' along the road   ÷   '+(2*z)+' across   ≈   '+show(length/(2*z)),
        caption:'Diameter '+(z*2)};
    }
    if(i===2){
      const overlap=z-Math.abs(z-t),edges=4*z+4-2*overlap;
      return {squares:z,overlap,edges,t,max:2*z,fit:t===z,recipe:'4 × '+(z*2)+' − 2 × '+(2*z-2+overlap)+' = '+edges+' free edges',
        caption:'Two rows of '+z};
    }
    if(i===3){
      const a=12,b=z,m=whole(a,b);
      return {a,b,t,m,max:m+4,fit:t===m,recipe:Math.floor(t/a)+' red returns   ·   '+Math.floor(t/b)+' blue returns',
        caption:'Lengths '+a+' and '+b};
    }
    if(i===4){
      const h=2*(.5**t),delta=z;
      return {h,delta,t,max:9,fit:h<delta,recipe:'Before '+show(6-h)+'     After '+show(6+h)+'     Window '+show(h),
        caption:'Less than '+show(delta)+' from six'};
    }
    if(i===5){
      const count=2**t,width=z/count;
      const left=M.sum(M.list(count).map(i=>width**3*i*i)),gap=width*z*z;
      return {count,width,left,right:left+gap,gap,z,t,max:6,fit:gap<1,
        recipe:count+' boxes   ·   '+show(left)+' to '+show(left+gap)+' cups   ·   Gap '+show(gap),
        caption:'From 0 to '+z+' minutes'};
    }
    const deg=t*180/z;
    return {click:z,deg,t,max:3*z,fit:t===z,recipe:t+' × '+show(180/z)+'° = '+show(deg)+'°',
      caption:z+' equal turns in a reversal'};
  }
  function answer(i,g){
    const n=setting(i,g,0).max;
    for(let t=0;t<=n;t++)if(setting(i,g,t).fit)return t;
    return -1;
  }
  function read(s){
    return s.lantern??={slides:{},kept:{}};
  }
  const complete=s=>Object.keys(s.lantern?.kept||{}).length;
  function hall(){
    const s=S.read(),b=read(s),n=complete(s);
    page('The lantern room',
      ribbon('Seven strips of moving glass',n+' / 7 pressed')+
      text('At the back of the baths is a little theater with a handle on the arm of every seat. A bright rectangle opens on the wall.')+
      slip('Reader','Try the handle. I think you can stop these and wind them back.')+
      fine('Press a tracing from each strip. The writing on the back will make sense when you’ve named the instrument.'),[
        n===7&&['Put two strips together',double,'double'],
        ...names.map((v,i)=>[(b.kept[i]?'✓ ':'')+v,()=>glass(i),'plate-'+i,S.tools[i].title]),
        H.rooms,H.tools,H.guide,H.back
      ],'tools');
  }
  function glass(i){
    const s=S.read(),b=read(s),q=b.slides[i]??={g:0,t:0},raw=!s.learn[i];
    S.write(s);
    let playing=false,timer=0,caption='';
    const current=()=>setting(i,q.g,q.t);
    const root=page(names[i],grid('handle',3)+status('counter')+grid('lantern')+status('say'),[
      ['How the glass works',()=>guide(i),'guide-glass'],
      [raw?'Try it at the bench':'Read the recipe',()=>raw?FarmMeasureBench.begin(i,0):FarmMeasurePaper.rule(i),'bench'],
      index,H.sound(()=>glass(i)),H.guide,H.back
    ],{kind:'plate',h:124,i,static:true,custom:a=>paint(a,i,current()),alt:ask[i]+' Use the handle or tap any part of the ruler.'});
    function pause(){
      playing=false;if(timer)clearTimeout(timer);timer=0;
    }
    function stop(t){
      pause();q.t=M.clamp(t,0,current().max);caption='';D.key(i,q.t);draw();
    }
    function advance(){
      if(root.isConnected===false||document.hidden){pause();return;}
      const cur=current();
      if(cur.t===cur.max){pause();return draw();}
      q.t++;const next=current();
      if(next.fit){pause();D.call(i);}else if(i===3&&(q.t%next.a===0||q.t%next.b===0))D.key(3,q.t%next.a?7:0);
      if(next.t===next.max)pause();
      draw();
      if(playing)timer=setTimeout(advance,258);
    }
    function play(){
      if(playing){pause();draw();return;}
      if(q.t===current().max)q.t=0;
      playing=true;caption='';advance();
    }
    function trace(){
      pause();
      const now=current();
      if(!now.fit){caption='Try another place on the strip. The little lamp in the corner lights when you’re there.';return draw();}
      b.kept[i]={g:q.g,t:q.t};
      if(complete(s)===7&&!s.stubs.double){
        s.stubs.double=true;S.award('glass','The Reader brought two strips of moving glass together in the Book.');
        S.note(s,'A light stayed on behind the last bench in the baths.');
      }
      S.write(s);D.call(i);S.refresh();tracing(i,q.g,q.t);
    }
    function draw(){
      const v=current();S.write(s);root.redraw();
      buttons(root,'handle',[
        ['← Back',()=>stop(q.t-1),'left','',null,!q.t],
        [playing?'Pause':'Play',play,'play','',playing],
        ['Next →',()=>stop(q.t+1),'right','',null,q.t===v.max]
      ]);
      put(root,'counter',raw?'':ribbon(v.caption,v.recipe));
      buttons(root,'lantern',[
        [v.fit?'Press the tracing':'Try this frame',trace,'press',v.fit?'The lamp is on':''],
        ['Another strip',()=>{pause();q.g=(q.g+1)%3;stop(0);},'change',raw?'':v.caption],
        ['Start again',()=>stop(0),'reset'],
        ['Find the light',()=>stop(answer(i,q.g)),'hint']
      ]);
      put(root,'say',text(ask[i])+(caption?slip('Porter',caption):''));
    }
    H.touch(root,(x,y)=>stop(Math.round(current().max*M.clamp((x-14)/176,0,1))));
    draw();
  }
  function guide(i){
    page(names[i],text(ask[i])+text('Tap across the glass to move the handle. Each click moves the picture a little. Play winds the strip to the light if it’s still ahead. Try the other two strips as well.')+
      slip('At the bench',captions[i][0]),[
        ['Back to the glass',()=>glass(i),'back'],H.desk(i),index,H.guide
      ],{kind:'bench',i});
  }
  function tracing(i,g,t){
    const s=S.read(),v=setting(i,g,t),raw=!s.learn[i];
    let answer=captions[i][1];
    if(i===3)answer+='   '+v.m/v.a+' long trips take the time of '+v.m/v.b+' short ones.';
    if(i===6&&v.click!==2)answer='The first strip turns twice for a reversal. This one divides it into '+v.click+' parts. '+answer;
    page(names[i],
      text('A little piece of warm glass comes out into the tray.')+
      (raw?slip('Reader','There’s some writing on the other side. I wonder if we’ll be able to read it when we’ve made this one.'):
        slip(v.caption,v.recipe)+slip('Mathematics',answer))+
      fine('The theater keeps all the strips. Wind this one back or try a new size.'),[
        complete(s)===7&&['Put two strips together',double,'double'],
        [raw?'Go to the bench':'Compare with my recipe',()=>raw?FarmMeasureBench.begin(i,0):FarmMeasurePaper.rule(i),'bench'],
        ['Turn it again',()=>glass(i),'again'],index,H.tools,H.guide,H.back
      ],{kind:'plate',i,h:124,static:true,custom:a=>paint(a,i,v)});
  }
  function double(){
    const s=S.read();
    if(complete(s)<7)return hall();
    let t=2;
    const data=()=>{const x=t/2;return {x,rate:x*x,water:x**3/3};};
    const known=!!s.learn[4]&&!!s.learn[5];
    const root=page('The lamp with two pictures',
      status('proof')+grid('bridge',3)+
      text('The picture from the lift has fallen on top of the picture from the rain house. Someone has left both lamps on. A red curve runs under a clear sheet of glass. The little blue hand is touching the curve.')+
      slip('Reader','Wait. Is the height of the blue line on the left the same as the tip of the red hand on the right?'),[
        ['Give them the same name',()=>together(data()),'answer'],
        H.desk(4),['The rain house',()=>FarmMeasureBench.desk(5),'rain'],index,H.guide,H.back
      ],{kind:'plate',i:5,h:124,static:true,custom:a=>twin(a,data()),alt:'Left shows total water under a rising rate. Right shows total water against time, and the slope of the total.'});
    function change(d){
      t=M.clamp(t+d,0,6);D.key(5,t);draw();
    }
    function draw(){
      root.redraw();
      const v=data();
      put(root,'proof',known?ribbon('Time '+show(v.x),'Rate '+show(v.rate)+'   ·   Total ≈ '+show(v.water)):fine('Try moving both markers at once.'));
      buttons(root,'bridge',[
        ['Earlier',()=>change(-1),'left','',null,!t],
        ['The middle',()=>{t=3;draw();},'middle'],['Later',()=>change(1),'right','',null,t===6]
      ]);
    }
    H.touch(root,(x,y)=>{t=M.clamp(Math.round((x%102-12)/13.3),0,6);draw();});
    draw();
  }
  function together(v){
    const s=S.read(),known=s.learn[4]&&s.learn[5];
    if(!s.stubs.same){s.stubs.same=true;S.note(s,'The lift and the rain house were measuring the same thing.');S.write(s);}
    page('That was my other experiment',
      text('There’s a little tap on the front of the projector. Below the tap is a strip marked off in measures of water. You wait.')+
      slip('Reader','If I collect everything that goes by the tap, then look at how fast the collection is growing, I get the thing that was coming out of the tap in the first place.')+
      (known?slip(s.learn[4].word+'   ·   '+s.learn[5].word,
        'Take any very short time. The extra water divided by that time is the average flow. As the time shrinks around a point where the flow is continuous, the average approaches the flow right there. The derivative of accumulated water is the original rate.')+
        fine('For this tap the rate is t², the total from 0 is t³ ÷ 3. Its slope at '+show(v.x)+' is '+show(v.rate)+'.'):
        fine('Make the instruments at the lift and the rain house. Their names will be waiting on the case.'))+
      text('The Author sits down and looks at the machinery. “Do you know, I had those two an entire year apart in school.”'),[
        ['Try a different moment',double,'again'],index,H.ride,H.rooms,H.guide,H.books
      ],{kind:'plate',h:124,i:5,static:true,custom:a=>twin(a,v)});
  }


  function negative(a){
    const {r,w,h,line,box}=a;
    a.fade(0,h,[ink,pool,water]);
    box(3,3,w-6,h-6,pool,black,brass);box(7,7,w-14,h-14,ink,brown,steel);
    for(let x=13;x<196;x+=7){
      for(let y=13;y<112;y+=7)r(x,y,1,1,'#7c9cbc35');
    }
  }
  function shoe(a,x,y,color,full){
    const {box,r}=a;
    box(x-3,y-7,7,13,color,black,full?paper:steel);r(x-2,y+1,5,1,black);r(x-2,y-4,4,2,full?cream:mist);
  }
  function footsteps(a,q){
    const {line,r,box,disk}=a;
    const length=167/q.max,px=t=>18+Math.round(length*t);
    for(let j=0;j<2;j++){
      const step=j?q.b:q.a,color=j?teal:brick,v=j?68:36;
      for(let i=0;i<q.max;i+=step){
        const u=px(i),l=px(i+step)-u;
        box(u,v-11,l+1,23,q.t>=i+step?color:slate,black,paper);
        for(let k=1;k<step;k++)r(px(i+k),v-9,1,19,'#fff3db5c');
        if(i<q.t&&i+step>q.t)r(u+1,v-9,px(q.t)-u,19,color);
      }
      for(let i=0;i<=q.max;i+=step)disk(px(i),v+11,1,i===q.t?lemon:mist,ink);
      shoe(a,px(q.t),v,j?mint:peach,q.t%step===0);
    }
    line(px(q.t),18,px(q.t),86,lemon);
    a.arrow(px(q.t),88,-Math.PI/2,gold,3);
    for(let k=0;k<=q.max;k++)r(px(k),83,1,2,cream);
  }
  function rim(a,q){
    const {r,w,h,line,box,ring,disk}=a;
    const R=q.radius;
    const factor=Math.min(1,160/(3*Math.PI*R)),rr=R*factor;
    const x0=16,x=x0+q.t/16*A.TAU*rr,y=67-rr;
    for(let j=0;j<4;j++){
      const u=x0+2*rr*j;
      box(u,74,2*rr,9,j%2?teal:sea,black,foam);
      for(let k=0;k<9;k++)r(u+2*k*rr/9,84,1,3,steel);
    }
    r(x0,67,x-x0+1,4,orange);r(x0,67,x-x0+1,1,lemon);
    for(let i=0;i<7;i++)line(x,y,...A.ray(x,y,rr,q.t*A.TAU/16+i*A.TAU/7),steel);
    ring(x,y,rr,black,3);ring(x,y,rr,brass,2);ring(x,y,rr-1,paper);
    const angle=Math.PI/2+q.t*A.TAU/16;
    line(x,y,...A.ray(x,y,rr,angle),red,2);disk(x,y,2,gold,black);
    disk(...A.ray(x,y,rr,angle),3,lemon,brick);
    const dx=38,dy=25;
    line(dx-rr,dy,dx+rr,dy,mint,2);
    for(const k of [-1,1])r(dx+k*rr,dy-2,2,7,mint);
    for(let i=0;i<3;i++)r(dx-rr+rr*.5*i,dy-2,1,4,foam);
  }
  function napkins(a,q){
    const {r,box,line}=a;
    const gap=q.squares,total=q.squares*3,size=Math.floor(167/total),base=102-(total*size>>1);
    const off=gap-q.t;
    for(let j=0;j<2;j++){
      for(let k=0;k<gap;k++){
        const col=k+gap+(j?off:0),x=base+col*size,y=50+(j-1)*size;
        box(x,y,size+1,size+1,j?teal:wood,black,j?foam:peach);
        r(x+2,y+3,size-3,size-5,j?sea:clay);
        const inner=j?col>=gap&&col<2*gap:col>=gap+off&&col<2*gap+off;
        r(x,y+(j?size:0),size,2,lemon);
        if(!inner)r(x,y+(j?0:size),size,2,lemon);
        else box(x+size*.5-2,47,5,7,brick,ink,peach);
        if(k===0)r(x,y,2,size+1,lemon);
        if(k===gap-1)r(x+size,y,2,size+1,lemon);
      }
    }
    for(let i=0;i<q.edges;i++){
      const u=102+(i-(q.edges-1)/2)*7;
      box(u-3,84,7,9,i%2?cream:gold,brown,paper);
    }
  }
  function pulses(a,q){
    const {r,box,line,disk,ring,star}=a;
    for(const j of [0,1]){
      const len=j?q.b:q.a,v=j?70:32,col=j?mint:peach,x=26+12*(len-Math.abs((q.t*2)%(2*len)-len));
      box(19,v-7,9,16,clay,black,brass);
      r(26,v,12*len+1,2,col);
      box(26+12*len,v-6,6,15,wood,ink,paper);
      for(let k=0;k<len;k++)r(26+12*k,v+6,1,3,col);
      disk(x,v,5,j?teal:red,black);disk(x-1,v-1,2,lemon);
      if(q.t>0&&q.t%len===0)star(x,v,lemon,7);
      for(let i=0;i<Math.floor(q.t/len);i++){
        box(26+i*12,v+11,10,7,j?teal:brick,black,col);
      }
      if(q.t%len)a.arrow(x,v-9,(q.t%len)*2<len?0:Math.PI,col,3);
    }
  }
  function chord(a,q){
    const {r,line,disk,box,e}=a;
    const point=(t,z=t*t)=>[Math.round(8+19*t),Math.round(92-3*z)];
    for(let x=0;x<5;x+=.04)line(...point(x),...point(x+.04),orange,2);
    const [u,v]=point(3);
    for(const sign of [-1,1]){
      const t=3+sign*q.h,z=t*t,col=sign===1?mint:rose;
      const x=point(t,z);
      line(u,v,x[0],v,steel);line(x[0],v,...x,steel);
      const m=6+sign*q.h;
      line(...point(1,9-m*2),...point(5,9+m*2),col);
      disk(...x,2,col,ink);
      const dx=sign<0?132:163,mid=53;
      box(dx-9,17,19,71,pool,black,brass);
      const height=Math.max(1,q.delta*16);
      r(dx-8,mid-height,17,2*height+1,'#7adfc29b');
      for(let i=-2;i<=2;i++)r(dx-8,mid+i*16,i===0?16:6,1,paper);
      const y=mid-sign*16*q.h;
      a.arrow(dx+11,y,Math.PI,col,4);
      r(dx-3,y,11,2,col);
    }
    disk(u,v,2,gold,ink);
  }
  function rain(a,q){
    const {r,line,box}=a,x0=15,y0=90;
    const norm=72/(q.z*q.z),dx=125/q.count;
    for(let i=0;i<q.count;i++){
      const x=x0+i*dx,y=y0-((i+1)*q.width)**2*norm,base=y0-(i*q.width)**2*norm;
      r(x,y,Math.max(1,dx),base-y,orange);
      r(x,base,Math.max(1,dx),y0-base,teal);
      r(x,y,1,y0-y,'#10214899');r(x,base,dx,1,mint);
    }
    for(let i=0;i<125;i++)r(x0+i,y0-72*(i/125)**2,2,2,cream);
    line(x0-1,y0+1,x0+126,y0+1,brass,2);line(x0-1,15,x0-1,y0,brass,2);
    // A fixed one-cup mark on a strip scaled to the current excess.
    const scale=Math.min(23,69/Math.max(1,q.gap));
    box(150,16,31,77,water,black,paper);
    r(153,90-q.gap*scale,25,q.gap*scale,orange);
    r(153,89-q.gap*scale,25,2,peach);
    line(148,90-scale,183,90-scale,lemon,2);
    a.arrow(186,90-scale,Math.PI,gold,3);
  }
  function compass(a,q){
    const {r,e,f,box,line,disk,ring}=a;
    const x=75,y=53,R=36;
    ring(x,y,R,water,2);ring(x,y,R-3,sea,1);
    line(28,y,122,y,steel);line(x,13,x,93,steel);
    for(let j=0;j<q.click*2;j++){
      const theta=-j*Math.PI/q.click;
      disk(...A.ray(x,y,R,theta),j===q.click?4:2,j===q.click?rose:brass,black);
    }
    const theta=-Math.PI*q.deg/180;
    if(q.t)ring(x,y,R-3,gold,2,theta,0);
    line(x,y,...A.ray(x,y,R-5,theta),orange,3);
    a.arrow(...A.ray(x,y,R-4,theta),theta,paper,5);disk(x,y,3,gold,ink);
    for(let j=0;j<q.click;j++){
      const y=41+(j-(q.click-1)/2)*13;
      box(145,y-5,27,11,q.t>=j+1?teal:pool,black,foam);
      const angle=-Math.PI*(j+1)/q.click;
      line(157,y,...A.ray(157,y,5,angle),lemon);
      a.arrow(...A.ray(157,y,6,angle),angle,cream,2);
    }
    a.arrow(159,79,Math.PI,rose,5);
  }
  const lenses=[footsteps,rim,napkins,pulses,chord,rain,compass];
  function paint(a,i,q){
    negative(a);lenses[i](a,q);
    a.lantern(186,22,1,q.fit);
    const x=14+176*q.t/q.max;
    a.box(12,102,180,9,brown,black,brass);
    for(let i=0;i<=q.max;i++)a.r(14+i*176/q.max,105,1,4,peach);
    a.disk(x,106,5,brass,ink);a.disk(x,105,3,q.fit?lemon:cream,brown);
  }
  function twin(a,Q){
    const {r,box,disk,line}=a;
    negative(a);
    const y=v=>Math.round(102-8.7*v),xs=(i,t)=>Math.round(14+i*102+24*t),t=Q.x;
    for(let j=0;j<2;j++){
      const F=x=>j?x**3/3:x*x;
      for(let m=0;m<=3;m++){
        r(xs(j,m),20,1,82,water);r(xs(j,0),y(m*3),76,1,water);
      }
      for(let step=0;step<72;step++){
        const l=step/24;
        if(!j&&l<t)r(xs(j,l),y(F(l)),1,102-y(F(l)),teal);
        line(xs(j,l),y(F(l)),xs(j,l+1/24),y(F(l+1/24)),j?orange:mint,2);
      }
      line(xs(j,t),y(F(t)),xs(j,t),102,j?peach:foam);
      disk(xs(j,t),y(F(t)),3,gold,ink);
      a.arrow(xs(j,t),109,-Math.PI/2,paper,3);
    }
    const x2=t>2? t-1:t+1,p=Q.water+(x2-t)*Q.rate;
    line(xs(1,t),y(Q.water),xs(1,x2),y(p),lemon,2);
    line(xs(1,t),y(Q.water),xs(1,x2),y(Q.water),steel);
    line(xs(1,x2),y(Q.water),xs(1,x2),y(p),mint,2);
    a.arrow(102,59,0,gold,3);
  }
  FarmLife.register({'measure-lantern':hall,'measure-plates':i=>glass(S.tools[+i]?+i:0)});
  return {hall,slot,index,names,gears,glass,answer,setting,paint,double,twin};
})();
