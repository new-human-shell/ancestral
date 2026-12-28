/* A loudspeaker, a classroom with twenty-five seats, and the question
   as printed. None of the people in the last row can be traded away. */
'use strict';
window.FarmNoonClass=(()=>{
  const N=FarmNoon,A=FarmLoopArt,B=FarmNoonArt;
  const {read,book,keep,day,go,bye,back,panel,finish,keys}=N;
  const {ink,pitch,slate,plum,berry,red,pink,rose,peach,gold,sun,cream,white,sage,green,pine,foam,sea,lake,dusk,purple,brown,wood,cedar,flax}=A.colors;
  const people={
    danielle:[['I’ve got a movie. I’ve got a screen. Wait. Does the movie make any noise?',
      'I am trying to get one straight answer before this room fills up with people who know everything.',
      'Has anybody ever been asked to turn the volume down in here? I want to be the first.'],
      'Can you hear it from here?',()=>sound(),'What’s in the film?',film,'A man got up in the middle and went over to shut a window. That part was on the tape.'],
    vanessa:[['We have twenty-five desks. I’ve counted them a number of times now and they keep being twenty-five.',
      'You’re just in time. Take the end that sticks out.',
      'Nobody gets here last on purpose. They were all in another room five minutes ago.'],
      'How many do we need?',seats,'Can’t I just stand?',stand,'Somebody came in late and sat in the front row today. I didn’t have to tell anybody to move.'],
    tamsin:[['I keep reading a word on this page that I have apparently made up.',
      'Would you do me a favor? Read it exactly the way it’s printed.',
      'Can I see it? No, the one you took. My copy’s been corrected.'],
      'Read the question',()=>most(),'What did they actually answer?',papers,'It’s on the first line now. I still have to cover it up with my hand before I can see it.'],
    chris:[['What would have to be true for this answer to be right?',
      'Show me the worst one. I’m trying to find out if we taught anybody anything.',
      'You can be very consistent about doing something silly.'],
      'An answer on the back',()=>grade(),'How long should a pencil be?',pencil,'Someone used the space on the front to write “see other side.” I love that that’s an option now.']
  };
  const stores=[
    ['The orchestra pit',2,green,'Two folding chairs and a little dust where the conductor was.'],
    ['Joel’s office',0,red,'The wheels run all the way to the board by themselves. Joel rolls back up the aisle. “I’ll need this one.”'],
    ['The print room',1,lake,'A very low chair, with several inches of old exam papers under the cushion.'],
    ['The green room',1,berry,'One red chair. Someone has written “Reserved for the Ghost” on the back.'],
    ['The hall outside',0,plum,'Those two are bolted down. A woman sitting on one of them helps you check.'],
    ['The rooftop',1,gold,'The chair is attached to a very long kite string. Something in the sky lets you have it.']
  ];
  function draw(a,n,brought,inspect=false){
    const {box,r,e}=a;
    r(0,0,192,100,wood);
    for(let i=0;i<18;i++)r(0,i*6,192,1,cedar);
    box(45,3,93,10,pine,ink,gold);a.text(91,6,'BLACKBOARD');
    for(let j=0;j<6;j++)for(let k=0;k<5;k++){
      const x=33+k*28+10*(k>1),y=17+j*13;
      if(j===5&&k>=brought.length){
        r(x-1,y+8,22,1,flax);r(x+1,y+6,1,4,flax);r(x+19,y+6,1,4,flax);
        if((n%9<6||inspect)&&k===brought.length)a.text(x+9,y,'?',cream);
        continue;
      }
      const c=j===5?stores[brought[k]][2]:sage;
      box(x,y,19,11,c,ink,foam);r(x+1,y+7,17,1,ink);
      if(inspect){e(x+9,y+4,3,3,slate);r(x+5,y+6,9,3,pine);}
    }
    a.text(12,44,String(25+brought.length));
    a.text(12,56,'OF');a.text(12,68,'30');
  }
  function seats(message=''){
    const s=book('vanessa'),brought=s.brought||[],done=brought.length===5;
    const choices=stores.map(([title,count,color,response],i)=>!brought.includes(i)&&[
      title,()=>{
        if(!count)return seats(response);
        const list=[...brought,...Array(count).fill(i)];
        keep('vanessa',{brought:list});
        if(list.length===5)finish('vanessa','There was a seat for the thirtieth person through the door.');
        seats(response);
      },'seat'+i]);
    panel(done?'Thirty places':'The last row',[
      ['vanessa',done?'Thirty. Thank you. Can you sit down for a minute? I need to see if you can see past me.':
        'There are thirty people on my list. Where can we go for '+(5-brought.length===1?'one more chair':(5-brought.length)+' more chairs')+'?'],
      message||'A red handcart is waiting outside. The last row has been chalked out on the floor.',
      !done&&'Already in the room · '+(25+brought.length)
    ],[
      ...(done?[['Sit in the back',stand,'sit'],['Check the sound',()=>sound(),'sound'],
        ['Take the chairs to lunch',FarmNoonBell.start,'walk']]:choices),
      ['Come back later',()=>closeModal(),'leave']
    ],(a,n)=>draw(a,n,brought,done),'Five seats in each row with '+(5-brought.length)+' empty places at the back.',180);
  }
  function stand(){
    const full=!!book('vanessa').done;
    panel(full?'At the back':'I can stand',full?[
      'You sit in the last seat. A lot of heads are between you and the screen.',
      'Vanessa walks up to the board. In very small letters in the bottom corner she writes something and waits.',
      ['vanessa','What did I write?']
    ]:[
      ['vanessa','I know. I keep hearing that from the same five people.'],
      'She takes the end of the cart that sticks out.'
    ],full?[
      ['I can’t see it',board,'say'],['Pretend to read',()=>panel('She grins',[
        ['vanessa','I didn’t write anything. You’re going to have to tell me when you can’t see.']
      ],[['All right. I can’t see it.',board,'say'],bye]),'guess'],bye
    ]:[['Help her get the chairs',seats,'cart'],bye]);
  }
  function board(){
    keep('vanessa',{moved:true});
    panel('High enough',[
      'Vanessa wheels the board up until the bottom of it is over her head.',
      ['vanessa','Now?'],
      'You can see all the way to the tray for the chalk. She has drawn an arrow on a piece of tape so everybody else will raise it that high.'
    ],[['Can we hear the movie?',()=>sound(),'sound'],bye]);
  }
  // The diagram and the sound share exactly the same three switches.
  const plugs=[['Player','Picture','Audio'],['Amplifier','Off','On'],['Speakers','Little desk','Back row']];
  function wires(a,n,q){
    const {r,e,box,line}=a;
    r(0,0,192,100,slate);box(4,4,184,92,pitch,dusk);
    for(let i=0;i<3;i++){
      const x=34+i*60;
      box(x-25,9,50,62,wood,ink,flax);a.text(x,14,['FILM','AMP','ROW'][i],cream);
      for(const [j,y] of [32,53].entries()){
        A.ring(a,x+12,y,7,7,q[i]===j?sage:ink);
        a.text(x-11,y-2,[['VID','AUD'],['OFF','ON'],['1','6']][i][j],white);
      }
      const live=q.slice(0,i+1).every(Boolean);
      const y=32+q[i]*21;
      e(x+12,y,3,3,live?cream:pink);
      line(x+12,y,x+19,77,live?sun:red,2);
      r(x+19,77,13,2,live?sun:red);
      if(i<2)line(x+32,77,x+35,45,live?sun:red,2);
      else B.speaker(a,173,92,.48);
      if(live)r(x-18,83,31,1+Math.abs(Math.floor(Math.sin(n/3+i)*6)),sage);
    }
  }
  function sound(q=book('danielle').plugs||[0,0,0],result=''){
    function change(j){
      const v=q.map((p,i)=>i===j?1-p:p);
      keep('danielle',{plugs:v});sound(v);
    }
    function test(){
      if(q.every(Boolean)){
        finish('danielle','The far end of the lecture hall could hear a window close.');
        FarmScore.choir();
        return film();
      }
      const fault=!q[0]?'Picture’s lovely. There’s nothing coming out of that socket but light.':
        !q[1]?'The needle moves all the way up to the box with the big power switch.':
        'I’m down here at the front of the room. It’s deafening. What’s it like back there?';
      sound(q,fault);
    }
    panel('Can you hear it?',[
      ['danielle',result||'It has to go from the audio jack through the amplifier to the big speakers. The switch is a little stiff.'],
      'Three plugs on the wall behind the desk.'
    ],[
      ...plugs.map(([title,left,right],i)=>[title+' · '+(q[i]?right:left),()=>change(i),'plug'+i,'Switch to '+(q[i]?left:right)]),
      ['Run the film',test,'test'],
      !FarmScore.inspect().enabled&&['Listen with sound',()=>{FarmScore.listenHere();sound(q);},'audio'],
      ['I’ll check the seats',seats,'seats'],bye
    ],(a,n)=>wires(a,n,q),'Diagram of the audio from the film player through an amplifier and into the speaker.',92);
  }
  function film(){
    const live=book('danielle').done;
    const v=book('vanessa');
    panel('A very short film',[
      'An open window, a hand, a glass of water. For a second the water trembles. The window closes.',
      live?'You hear an enormous crowd of people singing outside. One voice holds the same note after the singing stops.':
        'You can see somebody’s mouth moving in the reflection. The glass settles.',
      ['danielle',live?'Somebody was right under the window singing the wrong note. We nearly missed the best part.':
        'It’s a film about a sound. I am going to get you that sound.'],
      live&&v.moved?'In the back row a hand goes up. “Could we see that again?”':''
    ],[
      live&&['Listen again',()=>{FarmScore.listenHere();FarmScore.choir();},'hear'],
      !live&&['Behind the desk',()=>sound(),'sound'],
      !v.moved&&['Check the back row',stand,'row'],
      ['Another screening','row-cinema','movies'],bye
    ],(a,n)=>{
      const {r,e,box}=a;
      r(0,0,192,100,slate);box(14,5,164,88,cream,brown,flax);
      r(23,10,146,67,lake);
      for(let i=0;i<13;i++){const x=23+11*i;e(x+6,64,6,7,green);r(x+2,69,8,8,pine);}
      const open=n%60<27;
      r(23,open?14:10,146,open?22:44,'#9edbdf74');
      r(23,open?36:54,146,5,wood);r(92,11,6,66,wood);
      r(1,79,192,21,cedar);
      box(79,56,34,37,'#aadddf99',white,foam);
      r(81,67,30,23,'#74acca');r(83,60,3,27,cream);
      e(96,67,15,open?1+Math.sin(n)*.8:1,foam);
    },'A glass trembles on an open windowsill.',113);
  }
  const replies=[
    ['I went out the blue one. There were people in front of me at the other two.','blue'],
    ['The green one. That’s the one by my bike.','green'],
    ['It depends on who you mean by “a student.” If you mean me, I’m still in the room.','room']
  ];
  function sheet(a,n,word='',fold=false){
    const {r,e,box}=a;
    r(0,0,192,100,wood);B.paper(a,96,7,147,85);
    r(29,11,134,67,cream);a.text(96,14,'WHICH DOOR',ink,2);
    a.text(96,31,'IS A STUDENT',wood);
    box(70,40,52,14,word?white:peach,berry);a.text(96,45,word||'?',red);
    a.text(96,59,'LIKELY TO USE?',wood);
    for(let j=0;j<3;j++){
      const x=53+j*43;
      box(x-7,70,14,16,[red,lake,green][j],ink,white);
      r(x+2,79,2,2,gold);
    }
    if(fold)a.f([[133,91],[169,58],[169,91]],flax);
  }
  function most(word=''){
    const exact=word==='MOST',less=word==='LEAST';
    const question=word?'Which door is a student '+word.toLowerCase()+' likely to use?':'Which door is a student likely to use?';
    panel('What did we ask?',[
      ['tamsin','Ten people leave after class. Six go out the red door, three the blue and one the green.'],
      question,
      exact?'Someone has drawn a little circle round the red door.':less?'A pencil line bends toward the green.':
        word?'“Always likely.” Tamsin tries it under her breath twice.':'A red pencil is tucked into the fold.',
      book('tamsin').done?'Under the carbon paper there are three questions, each one a word different.':''
    ],[
      ...['MOST','LEAST','ALWAYS',''].map((s,i)=>[s?'Insert “'+s.toLowerCase()+'”':'Read it as printed',()=>most(s),'word'+i]),
      word&&['What happens to the old papers?',()=>{
        if(exact||less){
          keep('tamsin',{word});
          finish('tamsin','One word changed the answer on thirty papers.');
        }
        panel('The original question',[
          ['tamsin',exact?'Most. Yes. I know that’s what I meant. I have no idea how many of them knew what I meant.':
            less?'That’s beautiful. I put in MOST, you put in LEAST, and we both made it a better question. Now we disagree about the answer.':
            'I think that makes the question even harder to understand.'],
          'On the back of one sheet, someone has gone on writing after the box ends.'
        ],[['Turn the page',papers,'backpage'],['Read it again',()=>most(),'again'],bye]);
      },'old'],
      ['See the answers',papers,'answers'],back
    ],(a,n)=>sheet(a,n,word),'A question with one blank and three doors.');
  }
  function papers(){
    panel('On the back',[
      'There’s a different handwriting on each sheet.',
      ...replies.map((r,i)=>(i+1)+' · “'+r[0]+'”'),
      ['tamsin','Which of these people can we say didn’t understand the lesson?']
    ],[
      ['Look through them with Chris',()=>grade(),'grade'],['Find the missing word',()=>most(),'question'],back
    ],(a,n)=>sheet(a,n,'',true),'Paper turned over at the corner.');
  }
  function grade(which=0,votes=[]){
    if(which>=replies.length){
      const marks=votes.filter(Boolean).length;
      keep('chris',{votes});finish('chris','We left a place on the paper for somebody to disagree.');
      return panel('A little more space',[
        'You would give credit to '+marks+' of the three.',
        ['chris',marks<3?'I’m going to set the whole question aside. I’d rather ask again tomorrow when there’s only one question on the page.':
          'That’s how I’d do it, too. Then I’d have to find out whether anybody learned anything.'],
        'Chris goes back to the press and shortens the list of questions by one. At the bottom of the page a large white rectangle appears.',
        ['chris','I want to see what they put here.']
      ],[['Put a question there',pencil,'ask'],['Try another reading',()=>grade(),'again'],bye]);
    }
    const [answer,label]=replies[which];
    function vote(value){
      panel('Paper '+(which+1),[
        ['chris',[value?'Absolutely. We didn’t say how big a chance had to be.':'Three out of ten isn’t ridiculous. Would you go out a door with three people if the other door had six?',
          'This is the only person who asked where she was going after class.',
          'This one turned the paper over halfway through the exam. I thought he was drawing a picture.'][which]],
        which===2?'He was. It’s a plan of the room with all ten little people in it. Eleven, counting him.':''
      ],[['Keep reading',()=>grade(which+1,[...votes,value]),'next'],['Change my mind',()=>grade(which,votes),'change'],bye]);
    }
    panel('Paper '+(which+1)+' of three',[
      'As printed · Which door is a student likely to use?',
      'Six red. Three blue. One green.','“'+answer+'”'
    ],[['Accept it',()=>vote(true),'yes'],['I’m not convinced',()=>vote(false),'no'],back],
    a=>{
      a.r(0,0,192,100,plum);a.box(17,6,156,89,cream,wood,white);
      for(let i=0;i<3;i++){
        const x=49+i*47;
        a.box(x-9,12,19,25,[red,lake,green][i],ink);
        a.r(x+4,25,2,2,cream);
        for(let j=0;j<[6,3,1][i];j++){
          const u=x-9+9*(j%3),v=49+13*Math.floor(j/3);
          a.e(u,v,3,3,wood);a.r(u-2,v+3,5,4,slate);
        }
      }
      if(label==='room')a.e(87,80,4,4,dusk);
      B.paper(a,138,67,45,21,label.toUpperCase());
    },'Ten dots and a floor plan in the margin of a test.');
  }
  function pencil(){
    panel('A piece of string',[
      'There is a pencil tied to the desk with a piece of string. The string stops half an inch short of the white rectangle.',
      ['chris','How long should this pencil be?']
    ],[
      ['Longer',()=>answer(0),'long'],['Untie it',()=>answer(1),'untie'],['Move the paper',()=>answer(2),'move'],bye
    ]);
    function answer(k){
      keep('chris',{pencil:k});
      panel('A useful answer',[
        ['chris',['I’ve been sharpening it for a year. It used to be exactly right.','Oh. I’m glad I asked you before I bought another one.','For the record, it took me half an hour to think of that.'][k]],
        'He leaves your answer in the box and passes the pencil to the next person.'
      ],[['Take it to the journal',go('club'),'club'],bye]);
    }
  }
  function pair(k,crew){
    if(crew.includes('danielle')&&crew.includes('vanessa'))return ['How many speakers?',()=>panel('Across the hall',[
      ['danielle','How many do you have? We only need two.'],
      ['vanessa','Twenty-five.'],
      'They look at each other for a second. At almost the same time they both go for the cart.'
    ],[['Find the loudspeakers',()=>sound(),'sound'],['Take the cart',seats,'cart'],bye])];
    if(crew.includes('chris')&&crew.includes('tamsin'))return ['Borrow the pencil',()=>panel('The question nobody got wrong',[
      ['tamsin','All thirty of them got this one right.'],
      ['chris','Turn it over.'],
      'On the back, in the same size type as the question, somebody has printed the answer.'
    ],[['Look at another one',()=>most(),'again'],bye])];
  }
  function object(id,j){
    const queue=id==='hall'?[seats,()=>sound(),()=>sound(),film,stand]:
      [papers,()=>most(),()=>grade(),pencil,papers];
    queue[j]();
  }
  return {object,people,pair,seats,sound,most,grade};
})();
