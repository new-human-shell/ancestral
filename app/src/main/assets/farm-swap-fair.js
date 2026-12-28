/* In the garden: paths you can lay in either direction, and a tablecloth
   that goes back into use when the last guest has gone home. */
'use strict';
window.FarmSwapFair=H=>{
  const {A,B,Q,q,age,write,access,audio,handover,note,here,mail,page,panel,route,paint,pointer}=H;
  const {actions,text,fine,open}=FarmPage;
  const {deep,ink,blue,mint,aqua,pine,teal,leaf,light,yellow,cream,sand,gold,white,peach,rose,red,tomato,wine,
    bark,wood,green,lilac}=A.paint;
  const {w,h}=A;
  const table=B.spots.yard,keys=table.need;
  const waiting=()=>keys.filter(k=>!Q.seen(k));
  const count=()=>Object.keys(q().read||{}).length;
  const notes={
    arch:'“Isn’t it lovely?” Susie gives the arch a very little shake. A shower of petals comes down on her head.',
    seats:'One chair is shorter than the rest. Susie tries it first. Her knees stick up so far she has to ask you to help her out.',
    sign:'She puts the sign up at the gate. The first thing a visitor does is walk around to see what it says on the other side.'
  };
  const titles={arch:'Winter garden',seats:'Waiting room',sign:'Footbridge'};
  const starts={
    arch:'It all began with a light in a little paper sleeve. The flowers opened before the doors did.',
    seats:'It all began with a chair. Someone stopped and sat down. The next person stopped to talk to the first.',
    sign:'It all began with a space on a sign. A small hand slipped through the space from the other side.'
  };
  const positions={arch:[36,53],seats:[169,58],sign:[128,120],door:[28,125]};
  const face=key=>FarmSprites.create(FarmYears.visual({
    appearance:AvatarMaker.namedPreset(key,key==='jason'?'Male':'Female')},key).appearance,0,key==='luna'?age():null,false);
  const sounds={arch:[7,11,9,14],seats:[2,4,7,4],sign:[9,7,null,11]};
  function yard(){
    if(!access()||here()!=='yard')return;
    const missing=waiting(),full=missing.length===0;
    const root=page('Susie’s table','An arch, a row of chairs and a double-sided sign.',
      fine('The side street · '+(3-missing.length)+' of 3')+
      text(q().end?'The little signs are still up. Some people come here just to see who will take the chair next to them.':
        full?'“Well,” says Susie, folding her arms. “We’ve built three stations. We appear to have overlooked a town.”':
          'Three pencils on a checked cloth. At the bottom of the page, “Would somebody please arrange for the train to stop here?”'),[
        ...missing.filter(Q.carry).map(k=>['Set down '+B.links[k][2].toLowerCase(),()=>give(k),'give-'+k]),
        full&&[q().end?'A new trip':'Bring the town outside',()=>plan(true),'begin'],
        full&&q().parade?.length&&!q().end&&['Continue the trip',()=>plan(),'continue'],
        q().end&&['Read the sign',memory,'memory'],
        count()===9&&['Nine stamps',lightbox,'stamps'],
        ...missing.filter(k=>!Q.have(k)).map(k=>route(B.links[k][0],'Find '+B.names[B.links[k][0]],'seek-'+k,B.links[k][2])),
        ['Return letters',mail,'mail',count()+' of 9']
      ]);
    paint(root,(a,n)=>A.stand(a,n,table,keys.filter(Q.seen),null));
  }
  function give(key){
    if(!handover('yard',key))return yard();
    panel(B.links[key][2],[notes[key],waiting().length?'She moves the pencils around to make a little more room.':
      'A small red truck noses out from under the cloth. “Can this be the engine?”'],[
      ...waiting().filter(Q.carry).map(k=>['Give '+B.links[k][2].toLowerCase(),()=>give(k),'give-'+k]),
      !waiting().length&&['Put Lulu in charge',()=>plan(true),'begin'],['See the table',yard,'stall']
    ],(a,n)=>A.stand(a,n,table,[],key));
  }
  function tinyTrain(a,x,y,n,face=1){
    const {e,r,d,box}=a;
    d.save();d.translate(Math.round(x),Math.round(y));d.scale(face,1);
    for(let j=0;j<2;j++){
      const u=-20-j*16;
      r(u+6,-1,7,2,bark);box(u-6,-8,13,10,j?teal:gold,ink,cream);r(u-4,-6,3,4,white);r(u+1,-6,3,4,white);
      for(const dx of [-4,4])e(u+dx,3,2,2,ink);
    }
    A.icon(a,'truck',0,0,1.2);
    for(let j=0;j<4;j++){
      const t=(n*2+j*6)%24;e(-7-t,-10-t*.4,2+t*.09,2+t*.09,'#ffffd285');
    }
    d.restore();
  }
  function garden(a,n,x,y){
    const {r,e,line}=a;
    line(x-34,y+11,x+41,y+11,bark);line(x-34,y+15,x+41,y+15,'#a96642');
    for(let j=0;j<16;j++)r(x-32+5*j,y+10,1,7,wood);
    for(const dx of [-21,25])for(let j=0;j<5;j++){
      const u=x+dx+A.wave(n*.4+j,3),v=y-18+j*4;
      e(u,v,3,3,j%2?cream:yellow);e(u,v,1,1,tomato);
    }
  }
  function trainView(path,elapsed,people){
    return (a,n)=>{
      const {d,r,e,box,line,text}=a;
      const complete=path.length>=4;
      A.pattern(a,n,true);
      r(0,61,w,91,green);
      for(let j=0;j<65;j++){
        const x=A.rand(45,j)%w,y=66+A.rand(j,3)%86;
        e(x,y,2,1,j%2?leaf:mint);
      }
      for(let j=0;j<5;j++){
        const x=36+j*10;
        r(x,84,7,68,teal);
        line(x,97,x+4,93,aqua);
      }
      for(let j=0;j<6;j++)box(13+12*j,114,12,17,wood,bark,cream);
      for(let j=0;j<13;j++){
        const x=20+j*3,y=39+A.wave(.34*n+j,3);
        e(x,y,4,8,green);e(x,y-5,4,4,path.includes('arch')?yellow:rose);
      }
      for(const x of [154,185])A.chair(a,x,48,teal);
      for(const k of keys){
        const [x,y]=positions[k];
        A.icon(a,k,x,y-7,k==='arch'?2.1:1.5,n);
        box(x-28,y+4,56,13,path.includes(k)?teal:deep,ink,light);
        text(x,y+8,({arch:'GARDEN',seats:'SEATS',sign:'BRIDGE'})[k],white);
      }
      A.bunting(a,n);
      people.forEach((p,i)=>{
        const x=60+i*19;
        d.drawImage(p.frame('down',0),x,43+A.wave(n*.25+i));
      });
      const stops=['door',...path];
      for(let j=1;j<stops.length;j++){
        const [x,y]=positions[stops[j-1]],[u,v]=positions[stops[j]];
        line(x,y,u,v,bark,5);line(x,y+1,u,v+1,sand,2);
      }
      const dest=positions[stops.at(-1)],prev=positions[stops.at(-2)]||dest;
      const t=H.reduced()?1:Math.max(0,Math.min(1,(n-elapsed.value)/22)),smooth=t*t*(3-2*t);
      const x=prev[0]+(dest[0]-prev[0])*smooth,y=prev[1]+(dest[1]-prev[1])*smooth;
      tinyTrain(a,x,y,n,dest[0]<prev[0]?-1:1);
      if(complete)for(let j=0;j<53;j++){
        const x=A.rand(j,15)%w+A.wave(n*.23+j,3),y=(A.rand(44,j)+2*n)%h;
        r(x,y,2,3,[yellow,light,white,rose,aqua][j%5]);
      }
    };
  }
  const scenes={
    arch:[
      'Hayley is holding one end of the lantern and Ada the other. At Ada’s pace they arrive a little ahead of the light.',
      'The long note from Radio Room B comes out of the soil. Serina kneels down. “No eating the speaker.”'
    ],
    seats:[
      'The little ticket in the pocket has a sentence on the back, in Charles’s handwriting. He’s finished the chapter before his plane has left.',
      'Ada puts both hands in the sleeve to keep them warm. Through the gap at the other end someone puts a ticket in her hand.'
    ],
    sign:[
      'They read the sign in the direction of the train. Then someone turns it around. The little red truck rolls backward to see it.',
      'On the other side of the bridge Tamsin is playing the chime on the rail with the butt of her pencil. Sakura fits a word into the gap.'
    ]
  };
  function plan(reset=false){
    if(!access()||here()!=='yard'||waiting().length)return;
    if(reset&&!write({parade:[]}))return;
    const path=[...q().parade||[]];
    const root=page('Our own Saturday','Three little stations in a garden. Choose your own route and ride home.',
      '<div class="swap-reading" aria-live="polite"></div><div class="swap-lower"></div>'+fine('Tap a stop or choose one below. There’s no last train.'),[
      ['Blow the whistle',()=>audio([2,9,14,null,14]),'whistle'],['Back to the table',yard,'stall']
    ]);
    const status=root.querySelector('.swap-reading'),lower=root.querySelector('.swap-lower');
    const elapsed={value:-99},people=['mei','luna','jason','ramya'].map(face);
    let now=0;
    function retell(){
      const arrived=path.at(-1),home=arrived==='door';
      status.textContent=home?'The passenger in the small seat wants to know if we could please go again.':
        arrived?scenes[arrived][Number(q().first?.[B.links[arrived][0]]===B.spots[B.links[arrived][0]].need[1])]:
          starts[q().first.yard]+' “Where to first?”';
      lower.replaceChildren();
      actions([
        ...keys.filter(k=>!path.includes(k)).map(k=>[titles[k],()=>visit(k),'stop-'+k]),
        path.length===3&&['Take everybody home',()=>visit('door'),'door'],
        home&&['Fill in the sign',()=>sign(path),'sign']
      ],lower);
    }
    function visit(id){
      if(!id||path.includes(id)||path.length>=4||(id==='door')!==(path.length===3))return;
      if(!write({parade:[...path,id]}))return;
      path.push(id);audio(sounds[id]||[2,7,11,14,11,7]);elapsed.value=now;retell();
    }
    retell();
    const draw=trainView(path,elapsed,people);
    const c=paint(root,(a,n)=>{now=n;draw(a,n);},90);
    pointer(c,(x,y)=>visit(Object.keys(positions).find(k=>{
      const [u,v]=positions[k];return Math.abs(u-x)<28&&Math.abs(v-y)<23;
    })));
  }
  const messages={
    HOME:'Lulu writes the word on both sides of the sign. “Now we can keep going.”',
    HERE:'“You have to turn it around every time you get there.” She turns it around once for practice.',
    AGAIN:'“What if you use all the tickets?” Lulu takes the big stamp and makes one more.'
  };
  function sign(path){
    panel('Going to __',['Sakura left you room for one word. When you turn it around, it will say “Coming from __”.'],[
      ...Object.keys(messages).map(k=>[k,()=>{
        const patch={end:{sign:k,path:path.slice(),first:q().first.yard,at:age()},done:{...q().done,yard:true}};
        if(!q().original)patch.original=patch.end;
        if(!write(patch))return;
        note('end','A seat beside the window. A ticket to '+k+'.');
        if(here())FarmGame.recast();memory();
      },'word-'+k.toLowerCase()])
    ],(a,n)=>A.stand(a,n,table,[],'sign'));
  }
  const late={
    3:'Lulu holds the cloth up to the light. Every dot of sun on the floor is a place we didn’t visit.',
    5:'The old ticket has been punched three times. Luna adds a fourth hole. “For the rabbit I brought with me.”',
    8:'She’s taken the tracing of the wheel to school. At the end of the line of bumps is a tiny drawing of a bus.',
    15:'She says she can’t remember where the chime came from. Halfway down the hall she whistles it without thinking.',
    28:'I recognize my own little square letters. Underneath them are three different kinds of pencil mark. Somebody held the ruler still. Somebody made the space bigger. Somebody helped me get the E the right way round.'
  };
  function memory(){
    if(!access()||!q().end)return;
    const v=q().end,old=q().original||v;
    const root=page('Coming from '+v.sign,'The old route stamped across a long, narrow ticket.',
      fine('Luna at '+age()+' · '+old.path.slice(0,3).map(k=>titles[k]).join(' · '))+
      text(age()===28?'Somebody has kept my ticket in the drawer with the tea towels.':messages[v.sign])+text(late[age()])+
      (v.sign!==old.sign?fine('Under the new word is the first one · '+old.sign):''),[
        age()===28&&['Turn over the ticket',reverse,'reverse'],
        ...[3,5,8,15,28].filter(n=>n!==age()).map(n=>['Read it at '+n,()=>{
          open('era',n);if(age()===n)memory();
        },'age'+n]),
        count()===9&&['Nine return stamps',lightbox,'stamps'],
        ['Find the nine stamps',mail,'mail',count()+' of 9'],route('yard','Go to the garden')
      ]);
    paint(root,(a,n)=>{
      A.pattern(a,n,true);A.bunting(a,n);
      a.box(14,36,182,84,white,bark,cream);
      a.box(17,39,176,78,cream,wine);
      a.text(105,49,'A SATURDAY OF OUR OWN',wine);
      a.text(105,67,v.sign,deep,3);
      for(let i=0;i<3;i++){
        a.e(34+71*i,101,11,11,sand);
        A.icon(a,old.path[i],34+71*i,101,1,n);
      }
      if(q().stamp)A.icon(a,q().stamp,179,52,.8);
      for(let j=0;j<13;j++)a.r(58+j*7,101,3,1,bark);
    });
  }
  function reverse(){
    if(!access()||age()!==28||!q().end)return;
    const original=q().original||q().end,from=original.path[0];
    const line={
      arch:'There’s a dried flower pressed into the paper. There’s an address in the corner, in a hand I’ve never seen. I wonder if the winter garden is still there.',
      seats:'There’s a drawing of the seat, all by itself. On the seat is a small green apple. I suddenly remember how it felt to get down from a chair so tall.',
      sign:'There are two faint pencil marks at the edge. I can see the boards over the river again. We used to jump from one shadow to the next.'
    };
    panel('A space on the back',[line[from],
      'Someone left the back open for the next passenger. I sit on the floor beside the drawer and rub one of the old shapes onto a fresh ticket.',
      q().stamp&&'I put it back where the next person will have to find it, under the good tablecloth.'
    ],[
      ...B.origins.map(k=>[B.links[k][2],()=>{
        if(!write({stamp:k}))return;
        note('new','A ticket made in another year, back in the drawer.');memory();
      },'new-'+k]),
      route(B.links[from][0],'Take the old route')
    ],(a,n)=>A.stand(a,n,table,B.origins,q().stamp));
  }
  function lightbox(){
    if(!access()||count()!==9)return;
    let flipped=!!q().under;
    const root=page('Nine stamps','Nine objects on the fronts of the letters. Turn them over together.',
      '<div class="swap-reading" aria-live="polite"></div>',[
      ['Turn them over',()=>{
        if(!flipped&&!q().under){
          if(!write({under:true}))return;
          note('under','Solomon had a ticket too.');
        }
        flipped=!flipped;audio([7,2,7,2]);update();
      },'turn'],['Back to the letters',mail,'mail'],
      q().end&&['The other side of the sign',memory,'memory']
    ]);
    function update(){
      root.querySelector('.swap-reading').textContent=flipped?
        'Nine pieces of one drawing. “Who’s the tenth passenger?” Under the table, a tail curls around the last wheel.':
        'A little red thread across nine envelopes. The last one is still slightly warm.';
    }
    update();
    paint(root,(a,n)=>{
      const {r,box,e,line}=a;
      A.pattern(a,n);
      const stamps=['sock','cup','truck','ribbon','type','chime','arch','seats','sign'];
      stamps.forEach((k,j)=>{
        const x=37+46*(j%3),y=10+44*Math.floor(j/3);
        box(x,y,42,42,flipped?sand:white,bark,cream);
        if(!flipped)A.icon(a,k,x+21,y+21,1.65,n);
      });
      if(flipped){
        const x=103,y=68;
        e(x,y+20,47,23,deep);e(x-17,y,27,25,blue);
        for(const dx of [-1,1]){
          const u=x-17+dx*15;
          a.f([[u-11,y-13],[u+dx*9,y-38],[u+11,y-11]],blue);
          e(x-17+dx*10,y,6,3,light);r(x-18+dx*10,y-3,2,6,ink);
          for(let j=-1;j<=1;j++)line(x-17+dx*10,y+9+j*2,x-17+dx*36,y+9+j*7,white);
        }
        e(x-17,y+7,3,2,rose);
        for(let i=0;i<23;i++)e(x+43+A.wave(i*.24+n*.16,7),y+19-i*2,5,6,deep);
        A.icon(a,'truck',119,112,2);
        r(80,10,4,132,wood);r(126,10,4,132,wood);r(37,52,134,2,wood);r(37,96,134,2,wood);
      }
    });
  }
  return {yard,memory,garden};
};
