/* The Strand: choreography under a new score and a memory experiment
   that ends outside the booth. All portraits are game sprites. */
'use strict';
window.FarmFootlights=(()=>{
  const L=FarmLoop,A=FarmLoopArt;
  const {ink,pitch,slate,plum,berry,red,pink,rose,peach,gold,sun,cream,white,sage,green,pine,foam,sea,lake,dusk,purple,brown,wood,cedar,flax}=A.colors;
  const {book,mark,save,panel,story,go,back,bye,keys,name}=L;
  const cast={
    kara:[['I know the entire score. I have no idea what happens in the play.',
      'I left some more words by the piano. You can read them in a year. You can take longer.',
      'I’m supposed to be at dance class. I’m trying to finish a sentence about dancing.'],
      'Put some steps together',()=>write(),'Read the pages by the piano',papers,['One of the little kids did your dance without the record on. I could hear every note of it.']],
    rachel:[['I need to get this from nine faces down to eight. Sounds easy, eh?',
      'Which one of these people told you where to sit?','I can figure the sentences out later. I just need the button to do what it says on it.'],
      'Which picture should come out?',()=>contact(),'Sit for a picture',()=>pose(),['It happened again. Somebody remembered exactly who was in the picture and none of what they said.']]
  };
  const moves=['Reach','Fall','Turn','Run','Wait'];
  const records=[['Porch at noon','greenway'],['The last dance','afterhours'],['The fun of the chase','paperback']];
  function drawPerson(a,x,y,n,move){
    // Feet come to rest on the same floor. Arm angles and knee motion
    // follow the phase of the movement, including the still count.
    const {r,e,f,line}=a;
    const u=(n%12)/12,v=Math.sin(u*Math.PI),swing=Math.sin(u*Math.PI*2);
    const reach=move===0?v:0,fall=move===1?v:0,turn=move===2?Math.cos(u*2*Math.PI):1;
    const stride=move===3?swing:0,breathe=move===4?Math.sin(n*.19):0;
    const hip=y-23+9*fall-3*reach-3*Math.abs(stride),lean=4*reach+5*fall+(move===3?4:0);
    const body=hip-18+breathe,face=x+lean;
    e(x,y+1,19,3,'#3b213966');
    for(const q of [-1,1]){
      const foot=x+q*(4+11*stride+5*reach),lift=Math.max(0,6*q*stride);
      const knee=x+q*4+5*stride-7*fall;
      line(x+q*3-1,hip,knee-1,(y+hip)/2,ink,4);line(knee-1,(y+hip)/2,foot-2,y-5-lift,ink,4);
      line(x+q*3,hip,knee,(y+hip)/2,dusk,2);line(knee,(y+hip)/2,foot-1,y-5-lift,dusk,2);
      r(foot-2,y-3-lift,6,3,berry);
    }
    f([[face-5,body],[face+6,body],[x+5,hip-5],[x+9,hip+5],[x-9,hip+5],[x-5,hip-4]],berry);
    f([[face-3,body],[face+4,body],[x+3,hip-5],[x-3,hip-5]],purple);
    r(x-6,hip-5,13,2,sun);
    for(const q of [-1,1]){
      const elbow=face+q*(9+4*reach)*turn-4*stride*q,ey=body+9-14*reach-8*fall;
      const hx=elbow+q*(2-6*fall)*turn+5*reach+6*q*stride,hy=ey+9-20*reach+6*fall-8*Math.abs(stride);
      line(face+q*4*turn,body,elbow,ey,berry,3);line(elbow,ey,hx,hy,peach,2);e(hx,hy,2,2,cream);
    }
    const cx=face+2,cy=body-8;
    e(cx-5*turn,cy+5,5,8,brown);e(cx,cy,9,10,brown);
    if(turn>-.6){
      e(cx+turn*2,cy+2,6,7,peach);
      r(cx+turn*3+1,cy+1,2,3,ink);r(cx+turn*3-4,cy+1,1,3,ink);
      r(cx+turn*3-1,cy+5,3,1,berry);
    }
    e(cx-4*turn,cy-6,7,5,wood);e(cx-7*turn,cy-8,4,4,brown);r(cx-7*turn,cy-7,4,2,sun);
  }
  function stage(a,n,seq,r,held=-1){
    const {r:rect,box,e,f}=a;
    rect(0,0,192,100,[lake,pitch,plum][r]);
    const i=held>=0?held:Math.floor(n/12)%Math.max(1,seq.length);
    e(139,26,13,13,r===0?sun:cream);
    for(let j=0;j<8;j++)e(21+j*24,62,22,19,j%2?pine:green);
    if(r===1)for(let j=0;j<38;j++)rect(FarmArt.noise(2,j)%192,FarmArt.noise(7,j)%45,1,1,cream);
    rect(0,64,192,36,wood);for(let j=0;j<5;j++)rect(0,66+5*j,192,4,cedar);
    for(let j=0;j<5;j++){
      rect(j*5,0,5,80,j%2?berry:red);rect(187-j*5,0,5,80,j%2?berry:red);
      e(15+j*39,0,26,11,berry);
    }
    f([[83,0],[106,0],[156,83],[39,83]],'#ffe78752');
    const move=seq[i]??4;
    drawPerson(a,90+(move===3?Math.sin(n*.5)*9:0),81,n,move);
    rect(0,87,192,13,ink);
    for(let j=0;j<4;j++){
      const x=13+45*j;
      if(seq[j]!==undefined)a.text(x+15,91,moves[seq[j]].toUpperCase(),i===j?sun:cream);
      else rect(x,94,30,1,slate);
    }
  }
  function write(seq=[],r=0,held=-1){
    const full=seq.length===4;
    const title=full?records[r][0]:'A dance in four counts';
    const pair=seq.includes(4)&&seq.includes(3);
    const lines=full?[
      ['kara',r===0?'Look. Somebody’s coming.':r===1?'I think she’s just missed someone.':'She hasn’t got a good reason to be in this much of a hurry.'],
      pair?'She runs and she waits. The music goes on being music over the bit where she waits.':
        'Exactly the same four movements. Try a different record.'
    ]:[['kara','Give me four things to do. “Wait” counts. I’m very serious about that one.']];
    const play=!FarmScore.inspect().enabled&&['Listen · turn music on',()=>{FarmScore.listenHere();write(seq,r,held);},'play'];
    const edit=[seq.length&&['Change the last step',()=>write(seq.slice(0,-1),r),'undo'],
      seq.length&&['Start fresh',()=>write(),'redo']];
    const opts=full?[
      ['Put it in the play',()=>show(seq,r),'keep'],
      FarmPage.group('Change the music',[
        ...records.map(([song],j)=>j!==r&&[song,()=>write(seq,j),'record'+j]),play
      ]),
      FarmPage.group('Watch or change the steps',[
        ['Study a single count',()=>write(seq,r,(held+1)%4),'frame'],
        held>=0&&['Start the record again',()=>write(seq,r),'run'],...edit
      ]),back
    ]:[...moves.map((s,j)=>[s,()=>write([...seq,j],r),'step'+j,'','instrument']),play,...edit,back];
    panel(title,'Elsa performs the steps under a spotlight. '+seq.map(j=>moves[j]).join(', '),lines,opts,
      (a,n)=>stage(a,n,seq,r,held),100,records[r][1]);
  }
  function show(seq,r){
    const old=book('kara').dance||[];
    const entry={seq,r};
    const dance=[entry,...old.filter(s=>s.seq.join('')!==seq.join('')||s.r!==r)].slice(0,8);
    save('kara',{dance});mark('kara','We made a small dance. '+seq.map(i=>moves[i]).join(', ')+'.');
    story('The program',[
      ['kara','After the last performance we have to put the steps somewhere.'],
      'She tries writing them on a sheet of paper. They take up very little space.',
      ['kara','I think we should teach them to somebody.']
    ],[
      ['See it again',()=>write(seq,r),'again'],['Read the program',papers,'paper'],['Take a picture',()=>pose(),'photo'],bye]);
  }
  function papers(){
    const dance=book('kara').dance||[];
    story('Read whenever',[
      'A page of handwriting with all four corners covered in little footprints.',
      ['kara','I was trying to tell the computer what I did. I got as far as “Lift your left foot.”'],
      ['kara','Now it does it as well as I do. I’m trying to tell it why I went back to class the next day.']
    ],[
      ...dance.map(({seq,r},i)=>[seq.map(j=>moves[j]).join(' · '),()=>write(seq,r),'act'+i,records[r][0]]),
      ['Try a new one',()=>write(),'new'],['Visit the school computer','bits','bits'],bye]);
  }
  const faces=['marjorie','jocelyn','michael','kara','rachel','hayley','rae','madeleine','serina'];
  const said=[
    'I’ll take the seat with the bad view.','The trip takes exactly two songs.','That’s a word where I live.',
    'Wait here for four beats.','I’m keeping the one with the fingerprints.','What would you have?',
    'I’m sure he was wearing a shell.','I can hear the ferry from up here.','I think that was the mother.'
  ];
  const cache=new Map();
  function sprite(k,side){
    const p=L.actor(k),key=k+p.age;
    if(!cache.has(key))cache.set(key,FarmSprites.create(p.appearance,0,p.age));
    return cache.get(key).frame(side,0);
  }
  function sheet(a,d,rotation,blank=-1){
    a.r(0,0,192,100,pitch);
    for(let j=0;j<9;j++){
      const id=(j+rotation)%9,x=14+56*(j%3),y=3+32*Math.floor(j/3);
      a.box(x,y,52,30,cream,wood);
      a.r(x+2,y+2,48,26,blank===id?slate:A.paint[id]);
      if(blank!==id){
        d.drawImage(sprite(faces[id],'down'),2,2,20,17,x+11,y+2,30,26);
        a.text(x+7,y+21,String(j+1),cream);
      }else a.text(x+26,y+12,'?',cream,2);
    }
  }
  function contact(rotation=book('rachel').roll||0){
    const id=j=>(j+rotation)%9;
    panel('The contact sheet','Nine portraits in three rows.',[
      ['rachel','Everybody said one thing. Pick one of the faces to take out. You get to keep the sentence.']
    ],[
      ...['Top row','Middle row','Bottom row'].map((row,i)=>FarmPage.group(row,[0,1,2].map(col=>{
        const j=3*i+col;
        return [(j+1)+' · '+name(faces[id(j)]),()=>takeOut(rotation,id(j)),'take'+j,said[id(j)]];
      }),[0,1,2].map(col=>name(faces[id(3*i+col)])).join(' · '))),
      FarmPage.group('More options',[['Try a new arrangement',()=>contact((rotation+5)%9),'spin'],back])
    ],(a,n,d)=>sheet(a,d,rotation));
  }
  function takeOut(rotation,id){
    panel('One fewer','A rectangle of light where there was a face.',[
      'There’s a sentence in the tray under the camera. “'+said[id]+'”',
      ['rachel','Without looking. Who did that belong to?']
    ],[
      ...[2,5,7,0].map((x,j)=>{
        const k=(x+rotation)%4,q=(id+[0,2,4,7][k])%9;
        return [name(faces[q]),()=>answer(rotation,id,q),'face'+q];
      }),
      ['I’d rather look',()=>contact(rotation),'again'],back
    ],(a,n,d)=>sheet(a,d,rotation,id));
  }
  function answer(rotation,id,q){
    const success=id===q;
    const old=book('rachel');
    save('rachel',{roll:(rotation+2)%9,caption:id,guesses:[...(old.guesses||[]),[id,q]].slice(-9)});
    mark('rachel','We left a little square out of the photograph.');
    panel('One more voice','The missing picture is back in the sheet.',[
      success?'The square slips into place.':name(faces[id])+' fits the space. You’d given that sentence to '+name(faces[q])+'.',
      ['rachel','I wanted to give you nine people and see if you could keep track of eight.'],
      ['rachel','You spent the whole time thinking about the one I took out.']
    ],[
      ['One more try',()=>contact(),'again'],['Take one with Rachel',()=>pose(),'photo'],bye
    ],(a,n,d)=>sheet(a,d,rotation));
  }
  function print(a,d,which,n){
    const {r,box,e}=a;
    r(0,0,192,100,ink);box(35,1,122,98,cream,wood);
    r(41,5,110,80,slate);
    for(let i=0;i<8;i++)r(43+14*i,5,5,80,dusk);
    const pair=which===2?['marjorie','rachel']:['rachel','kara'];
    pair.forEach((k,j)=>{
      const side=which===0?'down':which===1?(j?'left':'right'):j?'down':'right';
      const offset=which===2&&!j?14:0,h=which===2&&j?6:0;
      d.drawImage(sprite(k,side),2,0,20,25,44+50*j+offset,13+h,52,65);
      if(which===2&&!j)e(83+offset,26,6,7,red);
    });
    r(41,76,110,9,plum);a.text(95,88,['READY','LOOK','TOO LATE'][which],ink);
    if(n===2&&!L.still())r(41,5,110,80,'#fff7bd35');
  }
  function pose(which=0){
    const previous=book('rachel').print;
    panel('The fifth picture','Two friends inside the booth.',[
      ['rachel',['Tell me when you’re ready.','Oh, you’re supposed to look at the camera.','Marjorie, the curtain was shut for a reason.'][which]],
      previous===which?'Rachel has a copy of this one in her pocket.':'It will print whatever’s in the frame when you push the button.'
    ],[
      ['Hang on',()=>pose((which+1)%3),'later'],
      ['Print this one',()=>{save('rachel',{print:which});kept(which);},'print'],
      ['Back to the contact sheet',()=>contact(),'faces'],back
    ],(a,n,d)=>print(a,d,which,n),137);
  }
  function kept(which){
    panel('Two copies','The same picture, printed twice.',[
      ['rachel','Now if I show it to somebody I can tell them what you were doing.'],
      which===2?'On the back of the second print, “This is the good one.”':'The second print is still a little warm.'
    ],[['Give the other one to Marjorie',()=>{save('marjorie',{picture:which});return FarmSignal.resume();},'give'],
      ['Sit again',()=>pose(),'again'],bye],(a,n,d)=>print(a,d,which,0));
  }
  function pair(k,id,who){
    if(k==='kara'&&who.includes('rachel')||k==='rachel'&&who.includes('kara')){
      return ['Try to catch a turn',()=>story('Halfway around',[
        ['rachel','Hold it. Right there.'],['kara','I can only get there if I keep going.'],
        'Rachel puts down the camera and gets up to try it.'
      ],[['Try it yourself',()=>write(),'dance'],bye])];
    }
    if(k==='rachel'&&who.includes('marjorie'))return ['Take her picture',()=>pose(2)];
    if(k==='kara'&&who.includes('serina'))return ['Do shadows dance?',()=>story('Half an hour till the show',[
      ['serina','Can you do it a little slower?'],['kara','I can. Up to a point.'],
      'Serina folds a piece of card along an old crease and stands it up on two tiny feet.'
    ],[['See the movie',()=>FarmCounter.movie(),'play'],bye])];
  }
  const echo=k=>k==='kara'?'Somebody is trying to dance without letting go of the strap. The tram does the hard part.':
    'A girl is showing a friend eight photographs. There’s a little square of nothing where the ninth should be.';
  function object(id,j){
    const photo=book('rachel').print;
    (id==='hall'?[()=>write([],1),()=>write(),()=>FarmCounter.movie(),papers,()=>pose(1)]:
      [()=>contact(),()=>contact(),()=>pose(2),()=>pose(),()=>photo===undefined?pose(1):kept(photo)])[j]();
  }
  return {cast,pair,echo,object,write,contact,pose};
})();
