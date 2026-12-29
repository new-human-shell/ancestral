/* The bookshop overlooks a staircase going down to the tide.
   A translation can be covered and read back in reverse. */
'use strict';
window.FarmStairs=(()=>{
  const L=FarmLoop,A=FarmLoopArt;
  const {ink,pitch,slate,plum,berry,red,pink,rose,peach,gold,sun,cream,white,sage,green,pine,foam,sea,lake,dusk,purple,brown,wood,cedar,flax}=A.colors;
  const {book,mark,save,panel,story,go,back,bye,name}=L;
  const {open,fine,text,turn}=FarmPage;
  const cast={
    michael:[['I’m on the fourth word. Enjoying it immensely. It’s taken me an hour.',
      'You can always tell when two people have different editions. They start the argument at different page numbers.',
      'Let me try that with a picture. How do you draw a Tuesday?'],
      'Can you translate this?',()=>translate(),'What goes on this shelf?',()=>library(),['I asked somebody to read it back to me. Wait until you hear what I wrote.']],
    nazanin:[['I often do that sometimes. Wait. I need to take one of those words back.',
      'The music’s coming from upstairs. If you sit here you get the bass line too.',
      'I think I like math. I can’t quite believe I just said that.'],
      'Count the stairs with me',()=>stairs(),'Sit on the balcony',()=>balcony(),['I had to come back to make sure the numbers were still there when I wasn’t looking.']]
  };
  const signs=[
    ['A lamp','I left a light on.','There’s a room up here.','Somebody is awake.'],
    ['A kettle','There’s hot water.','Sit down for a while.','It’s cold out.'],
    ['A hand','I’m waving.','I’ll wait.','Goodbye.'],
    ['A boat','You can borrow this.','I’m coming over.','There’s still time.'],
    ['An apple','I saved you this.','I was at the market.','I remember.']
  ];
  function icon(a,x,y,j){
    const {r,box,e,f}=a;
    if(j===0){
      box(x-3,y-8,6,19,wood,ink);r(x-12,y+9,24,3,brown);
      f([[x-15,y-2],[x-8,y-17],[x+8,y-17],[x+15,y-2]],gold);e(x,y-2,10,4,sun);
    }else if(j===1){
      A.ring(a,x+11,y,8,8,cream);e(x,y+2,13,11,red);r(x-8,y-12,16,5,berry);r(x-2,y-15,4,4,pitch);
      f([[x-8,y+3],[x-21,y-9],[x-12,y-9],[x-6,y-5]],red);
    }else if(j===2){
      e(x,y+4,10,10,cedar);for(let i=0;i<4;i++)r(x-9+i*5,y-13+Math.abs(2-i)*2,4,17,cedar);
      a.line(x-5,y+6,x-15,y-1,cedar,4);
    }else if(j===3){
      f([[x-17,y+3],[x+17,y+3],[x+9,y+12],[x-11,y+12]],wood);
      r(x,y-18,2,21,brown);f([[x-2,y-14],[x-15,y+1],[x-2,y+1]],lake);
    }else A.apple(a,x,y+9,book('lunch').apple!=='green',1.4);
  }
  function strip(a,list){
    const {r,box}=a;r(0,0,192,100,wood);
    for(let i=0;i<8;i++)r(0,i*13,192,2,brown);
    for(let i=0;i<3;i++){
      const x=41+55*i;
      box(x-25,16,49,68,cream,ink,sun);r(x-21,21,41,1,gold);r(x-21,73,41,1,gold);
      if(list[i]!==undefined)icon(a,x,52,list[i]);else a.text(x,46,'?',brown,2);
    }
  }
  function translate(list=[]){
    if(list.length===3)return read(list);
    panel('A book with five words','Three spaces for pictures. A lamp, a kettle, a hand, a boat and an apple.',[
      ['michael','Tell somebody on the far bank they can stay here tonight. You have five pictures. You can use three.'],
      list.length?list.map(i=>signs[i][0]).join(' · '):'The reader can’t see your face.'
    ],[
      ...signs.map(([word],i)=>[word,()=>translate([...list,i]),'word'+i]),
      list.length&&['Take one back',()=>translate(list.slice(0,-1)),'undo'],
      book('michael').words&&['Look at the old edition',()=>read(book('michael').words),'old'],back
    ],a=>strip(a,list));
  }
  function read(list,edition=0){
    const readers=['Jocelyn','Michelle','Nazanin'];
    const q=list.map((j,i)=>signs[j][1+((edition+i)%3)]).join(' ');
    panel('Read back by '+readers[edition],'A translation made entirely of drawings.',[
      '“'+q+'”',['michael',edition===1?'She sees an invitation in nearly everything.':
        edition===2?'She wants to know if it’s going to rain.':'She thought you were going somewhere. Are you?']
    ],[
      ['Ask '+readers[(edition+1)%3]+' to read it',()=>read(list,(edition+1)%3),'next'],
      ['Leave it in the window',()=>saveWord(list,q),'keep'],
      ['Rewrite the last word',()=>translate(list.slice(0,2)),'rewrite'],
      ['Start over',()=>translate(),'again'],bye
    ],a=>strip(a,list));
  }
  function saveWord(list,reply){
    save('michael',{words:list,reply});
    mark('michael','An invitation in three pictures.');
    story('The other side',[
      'A lamp comes on in a window across the water.',
      ['michael','You see? Was that a yes or did we just get the first word back?']
    ],[
      ['Look across from the stairs',go('steps'),'steps'],['From the balcony',()=>balcony(),'balcony'],bye]);
  }
  function library(){
    const line=book('michael').reply;
    story('Filed under Tuesday',[
      ['michael','We had to give it its own shelf. Every copy ends differently.'],
      line?'Inside the nearest book, in pencil, “'+line+'”':'One thin book has the shape of a little hand pressed into the cloth.'
    ],[
      ['The five words',()=>translate(),'read'],['The long way from a drawing to a word','window-pages','ancient'],
      ['Another copy of the same book','we','book'],back]);
  }
  // Two players step onto the keyboard of a staircase at different rates.
  // All heights up to 24 are drawn. The first meeting is visible and audible.
  const offsets=[[2,3],[3,4],[4,6],[4,5],[3,7]];
  function rocks(a,up,down,n,angle=0){
    const {r,e,box}=a;
    a.horizon(47,true);r(0,47,192,53,lake);
    for(let i=0;i<14;i++)r((i*39+angle)%190,50+FarmArt.noise(3,i)%45,12,1,foam);
    for(let i=0;i<=24;i++){
      const x=8+7*i,y=92-i*3;
      r(x,y,7,100-y,slate);r(x,y,7,2,foam);
      if(i<=n){
        if(i%up===0)r(x,y-5,5,5,sun);
        if(i%down===0)r(x+1,y+3,5,4,pink);
        if(i&&i%up===0&&i%down===0){
          e(x+2,y,7,7,'#fff2ba66');
          a.text(x+2,y-16,String(i),cream);
        }
      }
      if(i===n){r(x+2,y-10,2,10,cream);r(x+3,y-10,6,3,red);}
      if(i%4===0&&i>0&&i<=20)a.text(x+2,93,String(i),gold);
    }
  }
  function stairs(v=0,n=0,guess=0){
    const [a,b]=offsets[v];
    let meet=a;while(meet%b)meet+=a;
    const stop=n===meet;
    if(stop){
      const done=Array.from(new Set([...(book('nazanin').tunes||[]),v]));
      if(done.length!==(book('nazanin').tunes||[]).length){
        save('nazanin',{tunes:done});
        mark('nazanin','We found a piano under the water.');
      }
    }
    function advance(limit){
      let q=n+1;
      if(!limit)while(q%a&&q%b)q++;
      q=Math.min(q,meet);
      if(q%a===0||q%b===0)FarmScore.phrase(q===meet?[0,2,3,4]:[q%a===0?0:2],true);
      stairs(v,q,guess);
    }
    const line=guess?guess===meet?'That’s where you put the flag.':'Your flag was at '+guess+'.':'';
    panel(stop?'Both feet on '+meet:'The stair piano','Gold and rose marks climb twenty-four steps. One sound for each set of steps.',[
      ['nazanin',stop?'Listen. For a second they’re playing the same step.':'The gold key plays every '+a+' stairs. The pink one plays every '+b+'. Where do they play together again?'],
      stop?line:'You’re on '+n+'. '+(guess?'You picked '+guess+'.':'You can try it one step at a time.'),
      stop&&a===4&&b===6?'“I thought it had to be twenty-four. Twelve works. I can do it again and then I get twenty-four.”':''
    ].filter(Boolean),[
      ...(!n&&!guess?[meet,Math.min(24,meet+a),Math.max(a,b)].sort((j,k)=>j-k).map(m=>['Step '+m,()=>stairs(v,n,m),'guess'+m,'','instrument']):[]),
      !stop&&['Walk one step',()=>advance(true),'one'],
      !stop&&['Next sound',()=>advance(false),'next'],
      stop&&['Change the spacing',()=>stairs((v+1)%offsets.length),'change'],
      stop&&['Stay on the step',()=>balcony(),'stay'],
      !FarmScore.inspect().enabled&&['Listen · turn music on',()=>{FarmScore.listenHere();stairs(v,n,guess);},'play'],
      n>0&&['Walk back down',()=>stairs(v),'again'],back
    ],(p,i)=>rocks(p,a,b,n,i),190,'tideline');
  }
  function balcony(){
    const q=book('michael'),food=book('lunch'),phrase=book('madeleine').ring;
    panel('The next balcony over','Two lights and the sound of music spilling out over the water.',[
      ['nazanin','You know the moment after you take off your headphones, when the room makes the rest of the music for you?'],
      q.words?'A light across the bay goes out, comes back, goes out again.':'A room across the water comes slowly into focus.',
      food.apple?'There’s a '+food.apple+' apple in your pocket.':''
    ].filter(Boolean),[
      food.apple&&['Share it',()=>{
        save('lunch',{apple:''});save('nazanin',{fruit:food.apple});
        story('The peel',[
          'You put one half on the balcony rail. Nazanin pushes the two pieces back together.',
          ['nazanin',food.apple==='two-color'?'One half of two totally different apples. This is perfect.':
            'Wait a second. I want to see how long it takes to see the line where you cut it.']
        ],[['Go down to the steps',()=>stairs(),'steps'],bye]);
      },'apple'],
      q.words&&['What does the lamp mean?',()=>read(q.words,2),'book'],
      phrase&&['Listen for the last bell',()=>{FarmScore.listenHere();FarmScore.phrase(phrase,true);},'bell'],
      ['Try the stair piano',()=>stairs(),'stairs'],['Go back downstairs',go('book'),'shop'],bye
    ],(a,n)=>{
      const {r,e,box}=a;
      a.horizon(49,true);r(0,49,192,51,lake);
      for(let i=0;i<14;i++)r((i*47+n*.8)%192,54+FarmArt.noise(i,12)%26,14,1,foam);
      box(35,28,30,28,brown,ink);a.f([[29,32],[47,18],[71,32]],berry);
      r(42,34,14,17,(n%11)<8||!q.words?sun:wood);r(48,34,2,17,wood);
      r(0,73,192,6,brown);r(0,73,192,1,peach);
      for(let j=0;j<12;j++)r(15*j,78,4,22,wood);
      if(food.apple)A.apple(a,96,74,food.apple!=='green');
      A.cup(a,125,73,cream);A.cup(a,149,73,pink);
    },208,'tideline');
  }
  function pair(k,id,who){
    if(k==='michael'&&who.includes('nazanin')||k==='nazanin'&&who.includes('michael')){
      return ['A second opinion',()=>story('One sentence',[
        ['nazanin','Can you say “often” and “sometimes” about the same thing?'],
        ['michael','Yes. Sometimes.'],
        ['nazanin','Thank you. I’m putting both of them back.']
      ],[['Read the book they’re looking at',library,'book'],bye])];
    }
  }
  function boat(){
    const s=book('michael');
    story('Paper boats',[
      s.reply?'A sentence on the inside, “'+s.reply+'”':'A few words in pencil across the folds.',
      'A tiny mast has been made out of a wooden match. A whole fleet rides out as far as the white line on the breakwater.'
    ],[['Follow them','bottle-post','sail'],['Leave a message',()=>translate(),'note'],back]);
  }
  function object(id,j){
    (id==='book'?[()=>stairs(),()=>translate(),balcony,library,()=>translate([0])]:
      [boat,()=>stairs(),()=>FarmCounter.menu(),balcony,()=>book('michael').words?read(book('michael').words):boat()])[j]();
  }
  const echo=k=>k==='michael'?'A sign has gone up halfway along the platform. It’s a picture of a lamp and a hand.':
    'Somebody is tapping out a rhythm on the back of the seat. The tram takes the other part.';
  return {cast,pair,echo,object,translate,stairs,balcony};
})();
