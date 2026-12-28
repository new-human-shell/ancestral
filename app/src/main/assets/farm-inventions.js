/* A picture sentence at eight, a paper theater at fifteen. The built
   theater keeps its own copy of the original even if the album changes. */
'use strict';
(()=>{
  const {get,set,text,show,canvas,animate,fine,event}=FarmPage;
  const years=['Back to the diner','years','years'];
  function open(){
    const age=get('age',3);
    if(!FarmLife.household||![8,15,28].includes(age))return FarmLife.open('years');
    const old=get('theater'),word=get('words',[]).find(x=>typeof x==='string'&&x.trim()&&x.length<20)||'Biao';
    const book=get('picture-book',{order:[0,1,2],word,cells:get('kidPins',{}).page?.cells||get('drawings',[])[0]?.cells});
    if(age===8)write(book);
    else if(age===15)build(book);
    else play(old||{...book,sky:true},true);
  }
  const names=b=>['Cat','Ball',b.word];
  const moves=['tiptoes','bounces','flies'];
  function sentence(b){
    const [a,v,z]=b.order,n=names(b);
    return n[a]+' '+moves[v]+' over to '+n[z]+'.';
  }
  function write(b,tiles=[],free=false){
    const full=tiles.length===3,page={...b,order:tiles},won=full&&tiles.join('')==='012';
    const choices=names(b).map((name,i)=>!tiles.includes(i)&&[name+' · '+moves[i],()=>write(b,[...tiles,i],free),'tile'+i]);
    const root=show('The word in the air',canvas(150,66,'A picture above the line lends its movement to the first character.')+
      text('“First I draw who goes. Then I put somebody up in the air to show HOW they go. Last I draw who’s waiting.”')+
      fine(free?'Make up a sentence of your own.':'Make Cat bounce over to '+b.word+'. Use each picture once.')+
      (full?text(sentence(page)+(won&&!free?' “You read it!”':'')):''),[
        ...choices,(won||free&&full)&&['Keep this page',()=>{
          set('picture-book',page);event('picture-language','Luna wrote a sentence with a word floating above it.');
          FarmPage.scene('On the cover',[sentence(page),'“At the end of the book everybody gets their own way of moving back.”'],[
            ['Make a different sentence',()=>write(b,[],true),'new'],years]);
        },'keep'],won&&['Invent another sentence',()=>write(b,[],true),'new'],
        tiles.length&&['Rub out one',()=>write(b,tiles.slice(0,-1),free),'undo'],
        !tiles.length&&['Change the name to '+(b.word==='Wamya'?'Biao':'Wamya'),()=>write({...b,word:b.word==='Wamya'?'Biao':'Wamya'},[],free),'name'],years]);
    draw(root,page,'book');
  }
  function build(b,left=0,right=0,sky=false){
    const ready=left===2&&right===3;
    const root=show('Luna’s paper theater',canvas(150,66,'Two paper figures, two wheels and two pools of light.')+
      text('“I found my old language. If I turn the page sideways, the letters are puppets.”')+fine(sentence(b))+
      text(ready?'Both puppets stand in the light. “And now the word up in the air gets a part.”':
        'Turn the wheels until both feet are over their little gold marks. The red wheel pulls both strings. The blue one only pulls the right string.'),[
        ready&&['Raise the curtain',()=>{
          const made={...b,sky};set('theater',made);event('paper-stage','At fifteen, Luna made her language walk across a stage.');play(made);
        },'play'],
        !ready&&['Turn red',()=>build(b,(left+1)%4,(right+1)%4,sky),'red'],
        !ready&&['Turn blue',()=>build(b,left,(right+1)%4,sky),'blue'],
        [sky?'Set the stage at sunrise':'Set the stage under stars',()=>build(b,left,right,!sky),'sky'],years]);
    draw(root,{...b,sky},'build',left,right);
  }
  function play(b,older=false,over=false){
    const root=show(older?'The old theater':'Opening night',canvas(150,66,'Three paper puppets take a bow.')+
      fine(sentence(b))+text(!older?'“I couldn’t leave a whole person hanging up in the air just to tell the others how to move.”':
        over?'A note in my own handwriting. “For the little kids in the back. Please hold it up high.”':
        'I thought Dad was watching from the front. There are two little grooves where he held the box above his head.'),[
        older&&!over&&['Turn the box over',()=>play(b,true,true),'over'],
        ['Another performance',()=>play(b,older,over),'again'],
        get('kidSketches',[]).length&&['The original drawings','little-drawings','little-art'],
        get('firstWords',[]).length&&['Where that word came from','word-diary','diary'],
        get('littleClass')&&['See my classmates again','little-preschool','class'],
        get('waterTune')&&['Play the overture','yard-bells','bell'],
        older&&['Write a letter','capsule'],years]);
    draw(root,b,'show');
  }
  function draw(root,b,mode,left,right){
    const paper=mode==='book',playing=mode==='show';
    animate(root,({rect:r,ellipse:e,poly:f},t)=>{
      const ink='#322642',gold='#ffc35c',cream='#ffefbd';
      r(0,0,150,66,paper?cream:b.sky?'#292750':'#cd7462');
      if(paper){
        for(let i=6;i<66;i+=8)r(0,i,150,1,'#e7cda5');
        for(const [x,y] of [[30,51],[75,24],[120,51]])r(x-13,y,26,1,ink);
      }else{
        if(b.sky)for(let i=0;i<18;i++)r(16+i*7,i*i%29,1,1,cream);
        e(111,17,10,10,cream);
        for(let i=0;i<150;i++)r(i,34+Math.sin(i/8)*3,1,22,'#5e5168');
        r(0,51,150,15,ink);
        for(const x of [48,93]){
          f([[x-4,2],[x+4,2],[x+16,51],[x-16,51]],'#ffe46550');r(x-4,52,9,2,gold);
        }
        for(let i=0;i<4;i++)for(const x of [i*4,146-i*4])r(x,0,4,55-i*4,i%2?'#ae3754':'#812948');
        for(let i=0;i<10;i++)e(i*16,0,11,6,'#a92c47');
        if(!playing)for(const [x,n,color] of [[18,left,'#f16b46'],[131,right,'#58adc6']]){
          e(x,58,7,7,color);e(x+4*Math.cos(n*Math.PI/2),58+4*Math.sin(n*Math.PI/2),2,2,cream);
        }
      }
      const phase=t%82,step=Math.min(1,phase/38),bow=phase>55&&phase<71?3:0;
      const rise=[Math.sin(phase)*2,Math.abs(Math.sin(phase*.28))*14,15+4*Math.sin(phase*.2)][b.order[1]]||0;
      const pos=paper?[[30,40],[75,13],[120,40]]:playing?
        [[25+28*step,41-(phase<38?rise:0)+bow],[75,14+Math.min(27,Math.max(0,phase-32)*1.5)+bow],[119-22*step,41+bow]]:
        [[24+left*12,41],[75,15],[129-right*12,41]];
      b.order.forEach((id,i)=>{
        const [x,y]=pos[i].map(Math.round);
        if(!paper)r(x,6,1,y-6,'#e7d59e');
        if(id===0){
          f([[x-9,y],[x-8,y-11],[x,y-4],[x+8,y-11],[x+9,y]],'#eb884e');
          e(x,y+1,9,8,'#eb884e');for(const k of [-4,4])r(x+k,y-1,2,3,ink);r(x-1,y+3,3,2,ink);
        }else if(id===1){
          e(x,y,9,9,'#3b869a');r(x-8,y-2,17,4,cream);e(x-3,y-5,2,2,cream);
        }else if(b.cells){
          r(x-12,y-8,24,16,cream);
          const colors=['',ink,'#b14152','#eb8948','#53499c','#3d8999','#4b8858','#d8a535'];
          for(let j=0;j<1536;j++)if(+b.cells[j])r(x-12+(j%48>>1),y-8+(j/96|0),1,1,colors[b.cells[j]]);
        }else{
          e(x,y,8,8,cream);e(x,y-1,7,7,'#8b5895');r(x-4,y-2,2,2,cream);r(x+2,y-2,2,2,cream);
          r(x-2,y+2,5,1,cream);for(const k of [-10,10])e(x+k,y-3,4,2,cream);
        }
      });
    },playing?75:0);
  }
  FarmLife.register({'her-book':open});
})();
