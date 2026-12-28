/* The notebook is the sole owner of player text. A lamp keeps a date
   and a page number. Tear out a page and its light goes out everywhere. */
'use strict';
window.FarmNocturneLight=H=>{
  const {A,S,q,write,access,area,here,home,awake,complete,found,other,audio,note,
    page,paint,pointer,bench,board,travel}=H;
  const {paths,rooms,roles,names,scenes}=S;
  const {display,toy,sequence}=home;
  const {get,today,say,text,fine}=FarmPage;
  const {w,h,wave,pi}=A;
  const {black,ink,dark,deep,blue,water,violet,lilac,pink,rose,wine,red,tomato,peach,amber,gold,
    light:lit,cream,snow,ice,sky,cloud,lily,foam,teal,pine,leaf,mint,wood,bark,oak,green,sand}=A.colors;
  const mod=(i,n)=>(i%n+n)%n;
  const bends=['top','right','bottom','left'];
  const tones=[gold,pink,foam,lilac,sky,lit];
  function pages(){
    if(!access())return [];
    const lost=get('forgotten',[]),saved=get('thoughts',[]);
    if(!Array.isArray(saved)||!Array.isArray(lost))return [];
    return saved.filter(row=>row&&typeof row.line==='string'&&typeof row.date==='string'&&
      Number.isInteger(row.n)&&row.n>=0&&row.n<12&&!lost.includes(row.n));
  }
  const pageFor=ref=>ref?pages().find(p=>p.n===ref.n&&p.date===ref.date):undefined;
  const reference=p=>({n:p.n,date:p.date});
  const light=()=>pageFor(q().held);
  const roof=()=>awake().length===6;
  function moth(a,row,x,y,n,z=1){
    const {e,r,line,f}=a,c=tones[row.n%6];
    const f0=Math.abs(wave(n*.28,5))+2;
    A.bloom(a,x,y,3*z,c);
    for(const j of [-1,1]){
      const X=x+j*f0*z;
      f([[x,y],[X,y-5*z],[X+j*z,y],[x+j*3*z,y+2*z]],c);
      line(X,y-4*z,x,y,cream);
      if(row.told)e(X,y-2*z,z,z,ice);
    }
    r(x,y-2*z,z,5*z,cream);
  }
  function walkArt(a,player,n){
    const row=light();if(!row)return;
    moth(a,row,player.x+13+wave(.18*n,2),player.y-23+wave(.31*n,3),n);
  }
  function paper(){
    if(!access())return;
    const rows=pages(),held=light();
    const body=text('Fold a little paper lamp from a line you kept. You can still read it in the notebook.')+
      (held?fine('In your hand · '+held.date)+text(held.line):
       !rows.length?fine('None on this page. A thought you let go of stays gone.'):'');
    const root=page('The notebook at 12:47','landing',body,[
      ['Open the notebook','ideas','ideas','Write it down. Tell Ramya. Let it go.'],
      held&&['Put the lamp down',()=>{if(write({held:null}))paper();},'down'],
      ...rows.map((row,i)=>['Fold paper · '+row.date,()=>fold(reference(row)),'fold'+i,
        (row.told?'Ramya heard it · ':'')+row.line.slice(0,68)+(row.line.length>68?'…':'')]),
      roof()&&['Take a light upstairs',eaves,'eaves']
    ],{custom:true,home:true,alt:'An open notebook. Little moths rise out of the page.'});
    paint(root,(a,n)=>{
      const {r,box,line,e}=a;
      A.skyway(a,w,82,'landing');r(0,79,w,55,wood);r(0,80,w,3,sand);
      for(let j=0;j<2;j++){
        const x=34+69*j;
        box(x,80,71,43,bark,ink,cream);box(x+2,77,67,41,sand,wood,cream);
        for(let i=0;i<5;i++)r(x+8,83+i*6,17+A.n(j,i)%34,1,wood);
      }
      line(103,77,103,122,bark,2);line(121,95,159,70,red,3);r(157,68,5,3,cream);
      if(!rows.length)e(75,108,2,2,ink);
      for(let i=0;i<rows.length;i++){
        const row=rows[i],x=25+((i*43)%160),y=14+(i*31)%51;
        if(row!==held)moth(a,row,x+wave(n*.06+i,8),y+wave(n*.13+i,9),n+i);
      }
      if(held)moth(a,held,75,87+wave(n*.2,3),n,2);
    });
  }
  function fold(ref){
    const row=pageFor(ref);if(!row)return paper();
    const answer=[row.n%4,(row.n+(row.told?1:3))%4,(Math.floor(row.n/4)+2)%4];
    let d=answer.map((x,i)=>(x+i+1)%4),hint=-1;
    const play=bench('The three folds','landing','Three paper windows with a pinhole at each edge. Align the lit holes with the three stars.',
      text(row.line)+
      (row.told?say('ramya','Here. Hold the corner while I do the fold.'):fine('You can still see the letters through the paper.'))+
      fine('Turn each luminous pinhole to the edge with a star. The words stay in the notebook.'),
      [['Choose a different page',paper,'paper']],true);
    const first=()=>d.findIndex((x,i)=>x!==answer[i]);
    function turn(i){
      d=d.map((x,j)=>i===j?(x+1)%4:x);hint=-1;
      audio([d[i]===answer[i]?9+i:2+i]);update();
    }
    function carry(){
      if(!pageFor(ref))return paper();
      if(!write({held:ref}))return;
      note('fold','A late idea lit the way along the street.');
      audio([2,4,7,14]);
      page('A moth in your hand','landing',text('One of the folds comes apart. The page tries out its new wings.'),[
        ['Step into the street',()=>travel('landing'),'walk'],
        roof()&&['Take it to the roof',eaves,'eaves'],
        ['Keep it near the notebook',paper,'paper']
      ]);
    }
    function update(){
      const solved=first()<0;
      play.show(solved?'Three bright edges. The folds are beginning to lift.':
        hint>=0?'Turn fold '+(hint+1)+' to the '+bends[answer[hint]]+'.':
        'Stars · '+answer.map((x,i)=>i+1+' '+bends[x]).join(' · '),
        d.map((x,i)=>['Fold '+(i+1),()=>turn(i),'turn'+i,bends[x]]),
        solved?[['Carry this light',carry,'carry']]:
          [['Show the next star',()=>{hint=first();update();},'hint'],
            hint>=0&&['Turn toward it',()=>turn(hint),'assist']],3,d.map((x,i)=>x===answer[i]?i:-1));
    }
    update();
    const c=paint(play.root,(a,n)=>{
      const {r,e,f,box,line}=a;
      A.skyway(a,w,114,'landing');r(0,112,w,24,bark);
      for(let i=0;i<3;i++){
        const x=39+i*65,y=72,t=answer[i]*pi/2,b=d[i]*pi/2,c=d[i]===answer[i]?lit:ice;
        const X=x+Math.round(27*Math.sin(t)),Y=y-Math.round(27*Math.cos(t));
        box(x-19,y-19,39,39,d[i]===answer[i]?sand:sky,ink,cream);
        f([[x-17,y-17],[x+17,y+17],[x-17,y+17]],d[i]===answer[i]?amber:cloud);
        line(x-17,y+17,x+17,y-17,cream);line(x-17,y-17,x+17,y+17,cream);
        const u=x+Math.round(15*Math.sin(b)),v=y-Math.round(15*Math.cos(b));
        A.spark(a,X,Y,3+(i===hint?wave(.2*n)+1:0),lit);e(u,v,4,4,ink);e(u,v,2,2,c);
        if(d[i]===answer[i])line(X,Y,u,v,lit,2);
        a.text(x,y-2,String(i+1),bark);
      }
      moth(a,row,104+wave(.05*n,34),22+wave(.12*n,6),n,first()<0?2:1);
    });
    pointer(c,(x,y)=>{const i=Math.round((x-39)/65);if(i>=0&&i<3&&y>36&&y<104)turn(i);});
  }
  const titles=['Film','Glass','Scale','Field','Road','Air'];
  const clips={
    frame:['There’s a laugh on the soundtrack. The wall jumps.','A woman gets off a bus. The ticket in her coat is still warm.'],
    glass:['A little gap opens in the sky. Someone fits a second language into it.','The sky has slipped all the way under the kitchen table.'],
    scale:['The whole room sits upside down in the bowl of a spoon.','A very small word gets put back exactly where it can do the most damage.'],
    patch:['Someone at the far end of the row says goodnight. Someone much closer sneezes.','A girl asks a question and watches two people turn toward each other.'],
    road:['The road turns. Two bright lines run all the way down to the sea.','A small bus pulls up at the foot of a chair. The driver is already fast asleep.'],
    breath:['Three little sails catch the sound of a house falling asleep.','Two chairs slide across the floor. The distance between them is the width of a book.']
  };
  const hitches={
    frame:'Somebody behind the camera has been here all along.',
    glass:'The light gets as far as the window. The window opens a little.',
    scale:'When the pans settle down there’s a small person’s hand underneath them.',
    patch:'A pumpkin calls the whole family home for dinner.',
    road:'At the last turn the dark comes up very gently to meet you.',
    breath:'If you stop talking for just a second you can hear the paper turning.'
  };
  const melody=k=>[0,4,7,5,2,9][paths.indexOf(k)];
  const notes=(k,role)=>sequence(k,role).slice(0,3).map(v=>melody(k)+[0,2,5][v]+(role==='mei'?0:3));
  const soundtrack=(strip,parts)=>strip.flatMap(k=>notes(k,parts[k]));
  function fan(a,n,strip,parts){
    const {r,e,f,line,box}=a;
    A.skyway(a,w,h,'eaves');
    f([[0,0],[73,0],[0,57]],black);f([[w,0],[w-73,0],[w,57]],black);
    line(0,54,73,0,bark,5);line(w-73,0,w,54,bark,5);
    r(0,103,w,31,wood);r(0,104,w,3,sand);
    for(let i=0;i<6;i++){
      const k=paths[i],role=parts[k],x=39+65*(i%3),y=33+45*Math.floor(i/3),j=strip.indexOf(k);
      const on=j>=0;
      box(x-23,y-18,47,39,on?water:deep,ink,on?lit:sky);
      if(on)A.bloom(a,x,y,8,A.tone(role));
      if(role)toy(a,k,role,x,y,on?n:0,1,sequence(k,role)[Math.floor(n/5)%3]??1);
      if(on){e(x+15,y-9,6,6,bark);a.text(x+15,y-11,String(j+1));}
      if(!role)a.text(x,y-2,'?',cream);
    }
    for(let i=0;i<6;i++){
      const k=strip[i],x=24+32*i;
      box(x-14,110,29,17,k?A.tone(parts[k]):deep,ink,cream);
      if(k)a.text(x,116,titles[paths.indexOf(k)].toUpperCase(),ink);
    }
    const paper=light();
    if(paper)moth(a,paper,104+wave(.11*n,27),9+wave(.23*n,4),n);
  }
  function eaves(){
    if(!access())return;
    const all=awake(),ready=all.length===6,film=q().film;
    const root=page('Between the eaves','eaves',text(!ready?
      'Six holes in a piece of cardboard. Every time you bring something home another one fills up with light.':
      !film?'“Look up.” Somebody has cut six windows into an old box and turned a lamp on inside. There’s a whole street on the ceiling.':
      'The lamp is still warm. When you turn the box a little to the left you can see the street on the other side of the door.')+
      fine(complete()?'All twelve answers. There’s one more patch of light, just over your shoulder.':
        all.length+' of six rooms · one window from each will do.'),[
      complete()&&film&&['The thirteenth window',extra,'extra'],
      ready&&[film?'Make a different picture':'Put the pictures in order',arrange,'arrange'],
      film&&['See the little film',()=>run(film),'watch'],
      film&&['Put the lamp somewhere else',()=>settle(film),'move'],
      H.nextWindow(),['The notebook at 12:47',paper,'paper'],
      here()!=='eaves'&&['Walk up to the roof',()=>travel('eaves'),'stairs'],
      all.length&&['What we brought home',home.shelf,'shelf']
    ],{custom:true,alt:'A bright window for each of the six rooms that came home.'});
    const parts=Object.fromEntries(paths.map(k=>[k,display(k)]));
    paint(root,(a,n)=>fan(a,n,all,parts));
  }
  function arrange(){
    if(!roof())return eaves();
    const parts=Object.fromEntries(paths.map(k=>[k,display(k)]));
    let strip=[];
    const play=bench('What comes first?','eaves','Six toys and a strip of film. Each one gets a spot on the reel.',
      text('Make a little movie. Put the six toys in any order. The sound comes from the steps you walked and the tunes you gave them at home.'),
      [['Back to the roof',eaves,'back']]);
    function select(k){
      if(strip.includes(k)){
        const second=other(parts[k]);
        if(found(k,second))parts[k]=second;else strip=strip.filter(j=>j!==k);
      }else strip.push(k);
      audio(notes(k,parts[k]));update();
    }
    function order(){
      strip=['breath','frame','glass','scale','road','patch'];
      update();
    }
    function update(){
      const done=strip.length===6;
      play.show(strip.length?strip.map(k=>titles[paths.indexOf(k)]).join(' · ')+(done?' · Ready to run.':''):
        'Choose the first picture. Tap a lit one again to turn it over if you have both sides, or take it off.',
        paths.map((k,i)=>[titles[i],()=>select(k),'scene'+i,names[parts[k]]]),[
          done&&['Run the film',()=>run({strip:[...strip],parts:{...parts}}),'run'],
          strip.length>0&&['Listen',()=>audio(soundtrack(strip,parts)),'hear'],
          strip.length>0&&['Undo',()=>{strip.pop();update();},'undo'],
          !done&&['From bed to playroom',order,'assist']
        ],3,strip.map(k=>paths.indexOf(k)));
    }
    update();
    const c=paint(play.root,(a,n)=>fan(a,n,strip,parts));
    pointer(c,(x,y)=>{
      const j=Math.round((x-39)/65),u=Math.round((y-33)/45);
      if(j>=0&&j<=2&&u>=0&&u<=1)select(paths[u*3+j]);
    });
  }
  function projector(a,n,k,role,index,prev){
    const {d,e,r,f,line,box}=a;
    A.fade(a,0,h,[ink,deep,blue,deep,ink]);
    f([[12,119],[28,9],[195,9],[195,91]],'#ffeab056');
    box(26,6,169,91,bark,black,sand);box(29,9,163,85,deep,ink,cream);
    d.save();d.beginPath();d.rect(31,11,159,81);d.clip();
    d.translate(31,11);A.skyway(a,159,81,k,FarmYears.age());
    for(let j=0;j<26;j++){
      const u=A.n(index,j)%158,v=(A.n(j,index)%79+n*.5)%79;
      r(u,v,1,1,'#fff3cd8a');
    }
    if(prev){
      const [p,ro]=prev,u=28+wave(n*.16,4);
      toy(a,p,ro,u,57,n,1.5,sequence(p,ro)[Math.floor(n/5)%3]??1);
    }
    const beat=sequence(k,role)[Math.floor(n/5)%3]??1;
    A.bloom(a,84,41,17,A.tone(role));
    toy(a,k,role,80+(beat-1)*7,42+wave(.2*n,3),n,3,beat);
    const paper=light();
    if(paper)moth(a,paper,125+wave(.11*n,10),18+wave(.28*n,6),n);
    d.restore();
    for(let j=0;j<2;j++)A.fan(a,13+j*20,108,7,n*.26,role);
    box(4,115,39,14,bark,ink,oak);
    for(let j=0;j<6;j++){
      const x=57+j*23;
      box(x,106,19,19,index===j?A.tone(role):blue,ink,cream);
      for(let i=0;i<3;i++)r(x+3+i*5,108,2,2,ink);
      a.text(x+9,114,String(j+1),index===j?ink:cream);
    }
  }
  function run(film,index=0){
    if(!roof())return eaves();
    const {strip,parts}=film,k=strip[index],role=parts[k],p=strip[index-1];
    const last=index===5,word=clips[k][roles.indexOf(role)];
    const root=page('The movie on the ceiling','eaves',fine('Frame '+(index+1)+' of 6 · '+names[role])+text(word)+
      (last?text(hitches[k]):''),[
      [last?'Let the last picture linger':'Turn the handle',()=>last?settle(film):run(film,index+1),'next'],
      index>0&&['Run it back',()=>run(film,index-1),'prev'],
      ['Listen to the whole thing',()=>audio(soundtrack(strip,parts)),'hear'],
      ['Try another order',arrange,'again']
    ],{custom:true,home:true,alt:word});
    audio(notes(k,role));
    const c=paint(root,(a,n)=>projector(a,n,k,role,index,p&&[p,parts[p]]));
    pointer(c,(x,y)=>{
      if(y>101&&x>=57&&x<195)return run(film,Math.floor((x-57)/23));
      if(last)settle(film);else run(film,index+1);
    });
  }
  const spots={
    hall:[181,109,183,129,'on the runner in the hall'],
    bedroom:[262,120,265,111,'on the bedroom rug']
  };
  function setFilm(film,where){
    if(!access()||!film)return;
    if(!write({film:{strip:film.strip,parts:film.parts,where}}))return;
    home.refresh();
    note('film','The first night the street came right through the bedroom wall.');
    const gift=light(),isHall=where==='hall';
    page('One more minute','landing',
      text(!where?'The box goes in the cupboard. The order of the pictures is written on the lid.':
        isHall?'From the playroom there’s a small voice. “Can you leave the door open exactly that much?”':
          'Mei reaches over to turn the lamp off. A second hand comes up from under the quilt and stops her.')+
      (where?fine('Look for the moving picture '+spots[where][4]+'.'):'')+
      (gift?text(gift.told?'“I remember that one.” Ramya catches a paper moth in both hands.':'Something with very thin wings settles on the wall above the bed.'):''),
      [
        where&&['Follow it home',H.returnHome,'return'],
        complete()&&['The thirteenth window',extra,'extra'],
        ['Run it again',()=>run(film),'watch'],
        ['Back to the eaves',eaves,'eaves']
      ],{home:true});
  }
  function settle(film){
    if(!roof()||!film)return eaves();
    const k=film.strip[5];
    page('Where do we leave the lamp?','breath',say('mei','I can see '+scenes[k][film.parts[k]].prop.toLowerCase()+' from the other end of the house.')+
      say('ramya','I want to wake up in the middle of the night and have to remember what’s happening for a second.'),[
      ['In the hall',()=>setFilm(film,'hall'),'hall'],
      ['On the bedroom rug',()=>setFilm(film,'bedroom'),'bedroom'],
      ['Put it away for now',()=>setFilm(film,''),'away'],
      ['Back to the little movie',()=>run(film),'watch']
    ],{home:true});
  }
  function target(){
    const slot=spots[q().film?.where];
    if(!slot)return;
    const [u,v,x,y]=slot;
    return {kind:'look',id:'nocturne-projector',nocturneHome:'film',label:'The movie on the ceiling',
      x,y,hitbox:{x:u-17,y:v-10,w:34,h:21}};
  }
  function homeArt(a,n,t,player){
    const film=q().film;
    const slot=spots[film?.where];
    if(!slot)return;
    const [x,y]=slot,idx=Math.floor(n/19)%6,k=film.strip[idx],role=film.parts[k];
    const near=player&&Math.hypot(player.x-x,player.y-y)<22;
    const {r,f,line}=a,c=A.tone(role),where=film.where;
    const u=where==='hall'?188:292,v=where==='hall'?74:109;
    f([[x-9,y+4],[u-16,v-8],[u+12,v-9],[x+8,y+5]],c+(t.late||t.bedtime?'56':'30'));
    A.bloom(a,u,v,6,c);
    toy(a,k,role,u,v,n,1,sequence(k,role)[Math.floor(n/5)%3]??1);
    a.box(x-11,y,23,9,bark,ink,oak);a.box(x-7,y-3,15,6,deep,ink,c);
    for(const j of [-1,1]){
      a.e(x+5*j,y-3,4,4,ink);a.e(x+5*j,y-3,3,3,c);
      r(x+5*j+wave(.5*n,2),y-3+wave(.5*n+pi/2,2),1,1,ink);
    }
    const row=light();
    if(row)moth(a,row,x+15,y-8+wave(n*.18,3),n);
    if(near)A.spark(a,x-10,y-9+wave(.34*n,1),2,lit);
    if(q().window){
      const warm=q().window==='open';
      for(let j=0;j<4;j++){
        const X=x-10+6*j;
        line(X,y+7,X,y+6-(j===3?1:3),warm?gold:foam);
        a.e(X,y+5-(j===3?1:3),1,1,warm?cream:ice);
      }
    }
  }
  function watch(){
    const film=q().film;if(!film||!access())return;
    const root=page('The movie on the ceiling','landing',
      text(q().window?'Every once in a while you catch sight of four people trying to hold very still.':
        'The handle goes around by itself. You can see a different little bit of the dream every time you go by.'),[
      ['Turn the handle',()=>run(film),'play'],
      ['Move the lamp',()=>settle(film),'move'],
      complete()&&['The thirteenth window',extra,'extra'],
      ['The things we brought home',home.shelf,'shelf']
    ],{custom:true,home:true,alt:'Toys moving in the light from a little projector.'});
    paint(root,(a,n)=>{
      const i=Math.floor(n/21)%6;
      const k=film.strip[i];
      projector(a,n,k,film.parts[k],i);
    });
  }
  function windowArt(a,n,offset,last=false){
    const {r,line,f,box,e,d}=a;
    A.skyway(a,w,h,'eaves');A.pool(a,0,82,w,h-82);
    const x=104;
    box(x-71,12,142,102,bark,black,wood);box(x-66,16,132,94,teal,ink,ice);
    box(x-57,24,114,77,blue,deep,gold);
    for(let i=0;i<4;i++)r(x-54,31+11*i,108,3,cloud);
    r(x-55,70,110,30,water);
    const faces=[[-36,56,0],[-11,54,1],[17,59,2],[35,74,3]];
    const bodies=(color,dx,dy)=>{
      for(const [u,v,i] of faces){
        const kid=i===3,lift=kid?Math.abs(wave(.24*n,2)):0;
        const X=x+u+dx,Y=v-lift+dy;
        const top=kid?8:10;
        e(X,Y,top,top+1,color);
        if(i===0){
          e(X-4,Y+3,9,13,color);r(X-14,Y,8,16,color);
        }else if(i===2)for(const dir of [-1,1]){
          for(let j=0;j<4;j++)e(X+dir*(6+Math.abs(wave(j,2))),Y+j*4-6,4,5,color);
        }else if(i===1){
          e(X-4,Y-8,6,4,color);
          for(let j=0;j<5;j++)r(X-9+j*3,Y-10-(j%3),2,5,color);
        }
        if(i===3)for(const dir of [-1,1])e(X+dir*8,Y-7,4,4,color);
        r(X-3,Y+top-1,7,7,color);
        f([[X-3,Y+top+2],[X-12,Y+top+7],[X-14,97],[X+14,97],[X+12,Y+top+7],[X+4,Y+top+2]],color);
        if(i===2){
          line(X,Y+18,X+18,Y+4,color,4);line(X+18,Y+4,X+21,Y+6,color,4);
        }
        if(color===ink&&i===1){
          r(X-9,Y+9,17,9,peach);box(X-6,Y+7,12,10,deep,black,sky);e(X,Y+12,3,3,ink);
          if(last)A.spark(a,X+5,Y+8,2,cream);
        }
      }
    };
    d.save();d.beginPath();d.rect(x-55,26,110,73);d.clip();
    bodies(pink,...offset[0]);bodies(foam,...offset[1]);bodies(ink,0,0);
    d.restore();
    for(const j of [-1,1]){
      const u=x+j*71;
      A.ivy(a,u,21,58,j>0,green);r(u-4,103,8,5,bark);
      A.globe(a,u,103,1,j<0?pink:foam);
    }
    if(last){
      A.wire(a,18,0,w-18,0,17,11,gold);
      A.cat(a,139,118,n);
    }
    const row=light();
    if(row)moth(a,row,171+wave(n*.15,7),21+wave(n*.17,5),n);
    a.text(last?82:x,119,last?'STAY STILL':'FOUR SHADOWS',cream);
  }
  function extra(){
    if(!complete()||!q().film)return eaves();
    const film=q().film,n1=paths.indexOf(film.strip[0]),n2=paths.indexOf(film.strip[1]);
    const cycles=[[[-9,-6],[-6,4],[0,0],[3,-7],[9,1]],[[8,-5],[3,5],[-7,4],[0,0],[-6,-4]]];
    let angle=[n1%2,n2%3];
    const play=bench('The thirteenth window','eaves',
      'Four figures. The pink and blue shadows are misaligned. Turn the two lamps to make one shadow.',
      text('“There’s light coming from behind us.” Mei turns one way. Ramya turns the other. The pink and blue edges come closer together.')+
      fine('Move each lamp until its shadow is exactly under the dark one.'),
      [['Step back to the roof',eaves,'eaves']],true);
    const offset=()=>angle.map((x,i)=>cycles[i][x]);
    const near=j=>!offset()[j].some(x=>x);
    const describe=j=>{
      const [x,y]=offset()[j];
      return near(j)?'Together':(x>0?'Right ':'Left ')+Math.abs(x)+' · '+(y>0?'down ':'up ')+Math.abs(y);
    };
    function turn(j,dir){
      angle[j]=mod(angle[j]+dir,5);audio(near(j)?[4,7,11]:[2+2*j]);update();
    }
    function update(){
      const ready=near(0)&&near(1);
      play.show(ready?'Four people. One picture.':'Pink · '+describe(0)+'   Blue · '+describe(1),[
        ['Pink ‹',()=>turn(0,-1),'pink-back'],['Pink ›',()=>turn(0,1),'pink'],
        ['Blue ‹',()=>turn(1,-1),'blue-back'],['Blue ›',()=>turn(1,1),'blue']
      ],ready?[['Look past the glass',reveal,'finish']]:
        [['Move the loose light',()=>turn(near(0)?1:0,1),'assist']],2);
    }
    update();
    const c=paint(play.root,(a,n)=>windowArt(a,n,offset(),near(0)&&near(1)));
    pointer(c,(x,y)=>turn(x<104?0:1,y<60?-1:1));
  }
  function reveal(){
    const grown=FarmYears.future();
    const root=page('Where the camera was','eaves',
      text('Three faces turned toward the camera. And just where you’d expect to see the photographer’s reflection, there’s a piece of cardboard with a hole in it.')+
      text('The camera has been propped up in the box. The fourth person has time to walk around it, fit himself in between two shoulders and make a terrible face.')+
      (grown?say('luna','This is the only time I ever saw all four of us notice the same thing at the same time.'):
        say('mei','Oh. There you are. Stay there.')),[
      ['Leave it running',()=>end('open'),'open'],
      ['Go sit with them',()=>end('still'),'still']
    ],{custom:true,home:true,alt:'All four people are in the picture for once.'});
    paint(root,(a,n)=>windowArt(a,n,[[0,0],[0,0]],true));
  }
  function end(choice){
    if(!write({window:choice}))return;
    note('window','Four people in the picture. Nobody had to stay behind the camera.');
    const keep=choice==='open',film=q().film;
    const root=page('Two seconds after the end','landing',
      text(keep?'The first person to move is Ramya. Her hand goes out in the general direction of the camera and then comes back to rest on Mei’s knee.':'It’s a long time before anybody remembers that the camera is on. When they do, nobody feels like getting up.')+
      say('luna','Have we got one where the cat’s in it too?')+
      text('A long orange tail passes very slowly in front of the lens.'),[
      film.where&&['Find the four little lights at home',H.returnHome,'return'],
      !film.where&&['Bring the lamp home',()=>settle(film),'move'],
      ['See the film',()=>run(film),'watch'],
      ['Back to the roof',eaves,'eaves']
    ],{custom:true,home:true,alt:'An orange cat joins the four people.'});
    paint(root,(a,n)=>{
      windowArt(a,n,[[0,0],[0,0]],true);
      const x=112+wave(.075*n,73);
      A.ribbon(a,x,136,x+22+wave(.12*n,10),78,11,amber);
      A.ribbon(a,x+12,105,x+22+wave(.12*n,10),78,10,peach);
    });
  }
  return {light,paper,eaves,walkArt,homeArt,target,watch};
};
