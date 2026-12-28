/* The record cabinet next to Mark and Susie’s fish tank. Every instrument
   here is synthesized. A "recording" saves eight switches, never audio. */
'use strict';
(()=>{
  const {get,set,event,show,say,fine,text,canvas,animate,turn,group}=FarmPage;
  const {sound}=FarmDevices;
  const navy='#1e2135',plum='#432d3c',mahogany='#77443a',oak='#aa603b',amber='#eca65c',
    gold='#ffcf60',cream='#fff0bf',jade='#50c4a2',red='#cc5054',rose='#ff9d95',slate='#74798d';
  const back=['‹ Record cabinet',mark,'cabinet'];
  const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function line(r,x,y,a,b,w,c){
    const n=Math.max(1,Math.abs(a-x),Math.abs(b-y));
    for(let i=0;i<=n;i++)r(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c);
  }
  function cabinet(root,now=()=>null){
    return animate(root,({rect:r,ellipse:e},n)=>{
      const beat=now(),on=beat!==null;
      for(let x=0;x<160;x+=9){
        r(x,0,9,66,mahogany);r(x,0,1,66,oak);r(x+2,0,1,66,'#663740');
      }
      r(0,53,160,13,plum);r(0,54,160,4,amber);r(0,55,160,3,oak);
      for(const x of [3,125]){
        r(x,8,32,50,navy);r(x+1,9,30,47,amber);r(x+2,10,28,46,oak);r(x+3,11,26,44,plum);
        for(const [y,w] of [[21,7],[41,11]]){
          const a=x+16;
          e(a,y,w,w,'#181b2f');e(a,y,w-1,w-1,'#585064');e(a,y,w-2,w-2,navy);
          e(a,y,Math.ceil(w/3)+(on&&n%2),Math.ceil(w/3)+(on&&n%2),slate);
          r(a-1,y-2,2,1,cream);
        }
      }
      r(39,3,82,55,navy);r(40,4,80,52,amber);r(41,5,78,52,oak);
      r(43,6,74,43,plum);r(44,7,72,41,'#999994');
      e(71,29,27,19,navy);e(71,27,27,19,'#222339');
      for(let i=0;i<5;i++){
        const w=25-i*3,h=17-i*2;
        e(71,27,w,h,'#37354a');e(71,27,w-1,h-1,navy);
      }
      e(71,27,9,7,red);
      const angle=n*(on?.65:.11);
      for(let k=0;k<2;k++){
        const a=angle+Math.PI*k;
        line(r,71+12*Math.cos(a),27+9*Math.sin(a),71+25*Math.cos(a),27+17*Math.sin(a),2,'#fff3d54f');
      }
      r(70+5*Math.cos(angle),26+4*Math.sin(angle),3,2,gold);
      r(70,26,3,3,navy);r(70,26,2,2,cream);
      const x=on?85:93;
      e(107,14,6,6,plum);e(107,13,5,5,slate);
      line(r,106,13,103,31,3,navy);line(r,103,31,x,36,3,navy);
      line(r,106,13,103,31,1,cream);line(r,103,31,x,36,1,cream);
      r(x-2,34,6,6,plum);r(x-2,34,5,3,red);
      for(let i=0;i<8;i++)r(46+i*8,51,6,3,beat===i?jade:mahogany);
      r(112,51,3,3,on?gold:red);
    },quiet()?0:90);
  }
  function mark(){
    const disc=get('record');
    const away=window.FarmCall?.cabinet();
    const play=()=>tabulate(!!disc);
    const root=show('Mark’s record cabinet',canvas(160,66,'Walnut turntable between two speakers')+
      (away?text(away):say('mark',disc?'Hang on. I know that one. We cut it right here.':
        turn('cabinet',['If I put the needle down just here, you can hear the piano bench squeak.',
          'I was trying to count the rests. The refrigerator kicked on exactly on the four.'])))+
        fine(disc?'Tap the record to play our take.':'Tap the record to try a rhythm.'),[
        group('At the turntable',[
          [disc?'Put our record on':'Tabulate · tap a rhythm',play,'tabulate'],
          ['How did George Martin play that fast?',tape,'martin'],
          ['Step into the music room','neighbor-music','music-room']
        ]),
        group('On top of the cabinet',[
          ['The pager','on-call','call',away?'Check the call schedule.':'An old clip has worn a hole in the belt.'],
          ['Why the high jump clipping?',jump,'fosbury']
        ],'The pager and the clipping'),
        group('Over by the fish tank',[
          ['Watch the fish',fish,'fish'],['Susie’s trivia cards',trivia,'trivia'],['Susie’s picture show','susie','show']
        ],'Spend a little time with Susie')
      ],'mark');
    const turntable=cabinet(root);
    turntable.style.cursor='pointer';
    turntable.onclick=play;
  }

  const tunes=[
    ['Kitchen',[0,4,7,9,7,4,2,0]],
    ['Luna’s ending',[7,4,2,0,11,10,9,2]],
    ['Cupboard bass',[-12,-12,-5,-12,-8,-5,-3,-12]],
    ['Three fish',[0,7,12,14,16,9,7,4]]
  ];
  function tabulate(autoplay=false){
    const s=autoplay?{...get('record')}:get('take',{pattern:'10110101',tune:0});
    const lesson=get('books',{}).school;
    let mode='',start=0,duration=360,step=-1;
    const root=show('Tabulate',canvas(160,66,'The eight lights follow your taps')+
      text('Tap a new rhythm on the big pad, or change individual beats below. The first tap starts the bar.')+
      '<div class="life-line"><button type="button" class="life-option" data-pad>Tap a rhythm</button></div>'+
      '<div data-meter></div>'+
      '<p data-feedback role="status"></p><div class="life-line" data-controls></div>',[
        ['Cut this record',cut,'cut'],
        group('Other tunes',[
          ['After the Oh','home-song','home-song','Ramya’s unfinished tune. Your rhythm fits in the middle.'],
          lesson?.song?.includes('1')&&['Borrow the rhythm from school',()=>copy(lesson.song),'borrow'],
          get('record')&&['Put our old take back',()=>{const d=get('record');s.tune=d.tune;copy(d.pattern);},'restore']
        ]),
        back
      ],'mark');
    const status=root.querySelector('[data-feedback]'),pad=root.querySelector('[data-pad]');
    Object.assign(pad.style,{minHeight:'62px',textAlign:'center',background:'#244c4e',color:'#ffedbb',fontSize:'20px'});
    const meter=root.querySelector('[data-meter]');
    Object.assign(meter.style,{display:'grid',gridTemplateColumns:'repeat(8,1fr)',gap:'3px',marginTop:'9px'});
    const cells=Array.from({length:8},(_,i)=>{
      const b=document.createElement('button');
      b.className='life-option';b.type='button';b.dataset.beat=i;
      b.style.cssText='min-width:0;padding:1px;text-align:center;font-size:15px';
      b.setAttribute('aria-label','Beat '+(i+1));
      meter.append(b);
      b.onclick=()=>{
        stop();const on=s.pattern[i]==='0';
        edit(i,on);if(on)sound([pitch(i)]);feedback();
      };
      return b;
    });
    FarmPage.actions([['Play',()=>play(false),'play'],['2× tape',()=>play(true),'fast'],['',()=>{
      stop();s.tune=(s.tune+1)%tunes.length;set('take',s);paint();play(false);
    },'voice']],root.querySelector('[data-controls]'));
    const voice=root.querySelector('[data-choice="voice"]');
    const pitch=i=>tunes[s.tune][1][i];
    const count=()=>s.pattern.split('1').length-1;
    function paint(){
      voice.textContent=tunes[s.tune][0]+' ›';
      cells.forEach((b,i)=>{
        const on=s.pattern[i]==='1';
        b.classList.toggle('chosen',on);
        b.setAttribute('aria-pressed',String(on));
        b.textContent=on?'●':String(i+1);
        b.style.boxShadow=step===i?'inset 0 0 0 4px #ea8856':'';
      });
    }
    function feedback(){
      const n=count();
      status.textContent=n+' notes · '+(8-n)+' rests';
    }
    function edit(i,on){
      s.pattern=s.pattern.slice(0,i)+Number(on)+s.pattern.slice(i+1);
      set('take',s);paint();
    }
    function copy(pattern){s.pattern=pattern;set('take',s);play(false);}
    function cut(){
      if(!count()){status.textContent='“Eight rests. Save one note for the label?”';return;}
      stop();set('record',{...s});
      event('mark-record','Mark found a blank label for our first record.');
      status.textContent='Susie writes “'+tunes[s.tune][0]+'” on the label. “That goes in the good pile.”';
    }
    function stop(){
      clearTimeout(clock);step=-1;mode='';paint();pad.textContent='Tap a rhythm';
    }
    // Each pass owns one timer. Leaving the room ends the performance.
    let clock;
    function tick(){
      if(!root.isConnected||!modal.open)return;
      const t=performance.now()-start;
      step=Math.floor(t/duration);
      if(step>=8){stop();feedback();return;}
      if(mode==='play'&&s.pattern[step]==='1')sound([pitch(step)+(duration===180?12:0)]);
      if(mode==='tap')pad.textContent='Tap · '+(step+1)+' / 8';
      paint();clock=setTimeout(tick,Math.ceil((step+1)*duration-t));
    }
    function play(fast){
      stop();mode='play';start=performance.now();duration=fast?180:360;
      status.textContent=fast?'Double speed · one octave higher':'Playing · '+tunes[s.tune][0];tick();
    }
    pad.onclick=()=>{
      if(mode!=='tap'){
        stop();mode='tap';start=performance.now();duration=360;
        status.textContent='Keep tapping. Each space takes one hit.';s.pattern='00000000';tick();
      }
      if(step>=0&&step<8){edit(step,true);sound([pitch(step)]);}
    };
    cabinet(root,()=>step<0||s.pattern[step]==='0'?null:step);
    paint();feedback();if(autoplay)play(false);
  }
  function tape(){
    const root=show('The piano bench',say('mark','On “In My Life,” George Martin recorded his piano part at half speed, an octave down. Try it with our tune.')+
      fine('This is a tune from our kitchen. The two buttons play the same notes at different speeds.'),[
        ['Play the slow take',()=>{sound(tunes[0][1].flatMap(n=>[n-12,null]));note.textContent='Eight low notes. Plenty of room between them.';},'slow'],
        ['Double the tape speed',()=>{
          sound(tunes[0][1]);note.textContent='Twice as fast. Each note comes out an octave higher.';
          event('mark-tape','The piano had a little help from the tape machine.');
        },'speed'],
        group('Leave the piano bench',[
          ['Try it with my own taps',()=>tabulate(),'tabulate'],
          ['What does that have to do with sports?',jump,'fosbury'],back
        ])
      ],'mark');
    const note=root.querySelector('.life-note');
    note.setAttribute('role','status');
  }
  function jump(){
    show('A clipping from 1968',say('mark','Dick Fosbury won Olympic gold going over the high jump bar backwards. Here’s my question. What changed down on the ground?'),[
      ['The material under the bar',()=>{
        event('mark-jump','Mark saved a clipping about the Fosbury Flop.');
        show('The Fosbury Flop',say('mark','Foam landing mats. And Debbie Brill was working out a backwards jump, too. I like that part. Two kids trying things, in different places.')+
          say('susie','He cut the picture out of the paper and saved the article on the back by accident. Now he likes them both.'),[
            ['What was on the back?',tape,'martin'],['Try the trivia cards',trivia,'trivia'],back
          ],'mark');
      },'mat'],
      ['They lowered the track',()=>{
        show('An excellent suggestion',say('susie','I think that would make it a harder jump. Which part do you land on?'),[['Look at the clipping',jump,'retry'],back],'mark');
      },'track'],back
    ],'mark');
  }

  const fishBook=[
    ['Pip','Gold',gold,'#ed892e','He’ll chase the very first bubble all the way to the top. Watch him turn around and go back for it.'],
    ['Mango','Orange','#ff8344','#cb4844','The orange one thinks the tank has two ends. The middle is strictly for getting to the other end.'],
    ['June','Pink','#ffa6bc','#dd5180','Guess who turns up for dinner last every single time. When we moved the food to her end she switched ends.']
  ];
  function fish(){
    const names=get('fishNames',fishBook.map(f=>f[0])),seen=get('fishSeen',[]);
    let selected=-1,age=Infinity,positions=[];
    const root=show('Three little fish',canvas(160,92,'Three striped fish in a planted tank. Choose a fish below to follow it.')+
      '<div class="life-line" data-fish></div>'+
      '<p data-story aria-live="polite">Choose a fish to watch, or tap one in the water.</p>'+
      '<div data-tag hidden><label>New name<input type="text" maxlength="20" autocomplete="off"></label><button type="button" class="life-option">Write it on the tank</button></div>',[
        ['Drop three flakes',feed,'feed'],
        ['Give one a new name',rename,'name'],
        group('Step away from the tank',[['Susie’s trivia cards',trivia,'trivia'],back])
      ],'fish');
    FarmPage.actions(fishBook.map((f,i)=>[names[i],()=>look(i),'fish-'+i,f[1]]),root.querySelector('[data-fish]'));
    const story=root.querySelector('[data-story]'),tag=root.querySelector('[data-tag]'),input=tag.querySelector('input');
    const choices=Array.from(root.querySelectorAll('[data-fish] button'));
    function look(i){
      tag.hidden=true;selected=i;
      choices.forEach((b,j)=>{b.classList.toggle('chosen',i===j);b.setAttribute('aria-pressed',String(i===j));});
      story.textContent=names[i]+' · '+fishBook[i][4];
      if(!seen.includes(i)){seen.push(i);set('fishSeen',seen);}
      if(seen.length===3)event('mark-fish','Learned to tell each of the three little fish apart.');
    }
    function rename(){
      if(selected<0)look(0);
      tag.hidden=false;input.value=names[selected];input.focus();input.select();
    }
    tag.querySelector('button').onclick=()=>{
      if(!input.value.trim())return;
      names[selected]=input.value.trim();set('fishNames',names);
      choices[selected].firstChild.textContent=names[selected];look(selected);
    };
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();tag.querySelector('button').click();}};
    function feed(){
      if(age<47)return;
      age=0;
      story.textContent='Three flakes. Watch the pink one.';
    }
    const tank=animate(root,({rect:r,ellipse:e,poly:f},tick)=>{
      const n=quiet()?0:tick;
      age++;
      const color=['#56c5c5','#3eafb7','#3397a5','#288299','#216980','#20566f','#214460'];
      for(let i=0;i<7;i++)r(0,i*14,160,15,color[i]);
      for(let i=0;i<5;i++){
        const x=i*43+Math.round(5*Math.sin(n/22+i));
        f([[x,0],[x+11,0],[x-12,73],[x-29,73]],'#b4fff41f');
      }
      for(let i=0;i<140;i++){
        const x=FarmArt.noise(i,5)%160,y=78+FarmArt.noise(i,6)%14;
        e(x,y,3,2,[gold,mahogany,amber,cream,oak][i%5]);
      }
      for(const x of [6,13,21,42,112,134,142,151,157]){
        const h=16+FarmArt.noise(x,1)%44;
        for(let j=0;j<h;j+=3){
          const a=x+2*Math.sin(j/12+n/12);
          r(a,79-j,1,4,'#165350');
          e(a+(j%2?2:-2),79-j,3,2,j%2?'#74b54a':'#92d969');
          r(a+(j%2?3:-3),78-j,1,1,'#dbec8d');
        }
      }
      for(const [x,y,w,h] of [[58,78,12,7],[75,79,9,13],[95,79,13,9],[108,79,8,5]]){
        e(x,y,w,h,'#4c455a');e(x-2,y-2,w-2,h-2,slate);e(x-3,y-h+2,w-5,2,'#ad9991');
      }
      r(35,76,7,6,navy);
      for(let i=0;i<8;i++){
        const y=76-(n+9*i)%72,x=38+2*Math.sin(i+y/4);
        e(x,y,i%2+1,i%2+1,'#c7ffff88');r(x-1,y-1,1,1,cream);
      }
      positions=fishBook.map((fish,i)=>{
        let x=0,y=0,dir=1;
        if(i===0){x=42+14*Math.sin(n/22);y=38+24*Math.cos(n/15);dir=Math.sign(Math.cos(n/22));}
        if(i===1){x=80+59*Math.sin(n/20);y=25+4*Math.sin(n/5);dir=Math.sign(Math.cos(n/20));}
        if(i===2){x=112+20*Math.cos(n/34);y=55+6*Math.cos(n/9);dir=-Math.sign(Math.sin(n/34));}
        const bite=[14,21,32][i],u=34+i*47,v=6+Math.min(bite,age);
        const approach=Math.max(0,Math.min(1,age/bite,(bite+13-age)/13));
        if(age<bite){r(u,v,3,2,cream);r(u+1,v+1,2,1,red);}
        if(approach>.15)dir=i===2?-1:1;
        x=Math.round(x+(u-dir*9-x)*approach);y=Math.round(y+(v-y)*approach);
        if(age===bite)sound([[0,7,12][i]]);
        if(selected===i){
          e(x,y,17,12,'#fff8ac33');
          f([[x-3,y-12],[x+3,y-12],[x,y-8]],gold);
        }
        const q=x-dir*8,t=q-dir*(n%8<4?7:5),a=fish[2],b=fish[3];
        f([[q+2*dir,y],[t,y-7],[t+dir,y],[t,y+7]],a);
        f([[x+3*dir,y-4],[x-4*dir,y-9],[x-5*dir,y-4]],b);
        e(x,y,9,6,b);e(x,y-1,9,5,a);r(x-2,y-6,3,12,cream);
        e(x-3*dir,y+2,3,2,b);r(x+4*dir,y-3,2,3,navy);r(x+4*dir,y-3,1,1,cream);
        r(x+7*dir-(dir===1?0:1),y+1,2,1,b);
        return [x,y];
      });
      r(0,0,160,2,cream);
      for(let i=0;i<12;i++)r(i*14+Math.sin(n/4)*3,4+i%3,8,1,'#c2fffa93');
      r(2,3,1,69,'#bcffff66');r(157,3,1,77,'#bcffff66');
      if(age===34&&tag.hidden){
        story.textContent=names[2]+' got the last flake. Three tiny notes, in order. Mark is reaching for a pencil.';
        event('fish-tune','A three-note song appeared at the fish tank.');
      }
    },85);
    tank.style.cursor='pointer';
    tank.onclick=e=>{
      const box=tank.getBoundingClientRect(),x=(e.clientX-box.left)*160/box.width,y=(e.clientY-box.top)*92/box.height;
      const distances=positions.map(([a,b])=>Math.hypot(x-a,y-b)),d=Math.min(...distances);
      if(d<21)look(distances.indexOf(d));
    };
  }

  // A card stays in the box until someone turns it over. The fronts only
  // ask about things that can be tried or observed in this room.
  const cards=[
    ['If we run a tape twice as fast, where does each note go?', ['Down an octave','Up an octave','Same pitch'],1,'The little wiggles run past the head twice as often.',tape],
    ['Which event did Dick Fosbury win in 1968?', ['High jump','Pole vault','Long jump'],0,'Backwards over a bar. A good thing there was foam under him.',jump],
    ['What color is the last fish to get to dinner?', ['Gold','Orange','Pink'],2,'I time the others by her. She’s very reliable.',fish],
    ['How many spaces are on our little rhythm machine?', ['Six','Eight','Twelve'],1,'Eight. Mark and I have been arguing about the sixth one since Tuesday.',()=>tabulate()],
    ['Who was also experimenting with jumping backwards?', ['Debbie Brill','George Martin','The pink fish'],0,'Debbie Brill. Mark tried to give the pink fish half a point.',jump]
  ];
  function trivia(){
    const i=get('card',0);
    if(i>=cards.length){
      const score=get('cardScore',0);
      event('mark-trivia','Finished the stack of trivia cards at Mark and Susie’s.');
      show('The last card',say('susie','You got '+score+' of the five. There’s one more on the back. “Whose turn is it to make the tea?” The correct answer was Mark both times.')+
        fine('The prize is a song written for the fish.'),[
          ['Play “Three fish”',()=>sound(tunes[3][1]),'prize'],
          ['Put the cards back',()=>{set('card',0);set('cardScore',0);trivia();},'reset'],back
        ],'mark');
      return;
    }
    const [question,options,right,detail,clue]=cards[i];
    function choose(j){
      const hit=j===right;
      if(hit)set('cardScore',get('cardScore',0)+1);
      set('card',i+1);
      show(options[right],say('susie',(hit?'That’s it. ':'I had to look too. ')+detail),[
        [i===cards.length-1?'Turn over the last card':'Next card',trivia,'next'],back
      ],'mark');
    }
    show('Susie’s cards · '+(i+1)+' / '+cards.length,say('susie',question),
      [group('Take a guess',options.map((answer,j)=>[answer,()=>choose(j),'answer-'+j])),['Go find a clue',clue,'clue'],back],'mark');
  }
  FarmLife.register({mark,fish});
})();

// A shelf of short, original records. Isolate the two players by turning
// one speaker down, learn either part by ear or eye, then write the cadence.
(()=>{
  const {get,set,event,show,say,open,fine,canvas,text,scene,group}=FarmPage;
  const {sound}=FarmDevices;
  const records=[
    ['The borrowed sheet','We had to set that piano up outside. The player on the right only knew how to play the holes.',[0,4,7,9],1],
    ['Three weeks ago Tuesday','That’s a guitar. We kept moving the microphone around. At the end you can hear it through the wall.',[7,4,2,0],2],
    ['The bicycle upstairs','Skip straight to the last bar. You can hear how the pedal turned into the next record.',[2,7,4,0],3],
    ['Closing time','My favorite part is the bit where the chairs go up on the tables.',[9,7,0,4],0]
  ];
  const scale=[0,2,4,7,9],keys=['D','E','F♯','A','B'];
  const name=n=>keys[scale.indexOf(n)];
  const describe=notes=>notes.map(n=>n===null?'—':name(n)).join('   ');
  const back=['The other records',()=>shelf(),'records'];
  function shelf(i=0){
    const [title,line,notes,next]=records[i];
    const root=show(title,canvas(160,60,'A record with sleeve number '+(i+1))+
      fine('LP '+(i+1)+' / 4 · original takes from the house')+say('mark',line)+
      '<div class="nb-thirds" data-stereo></div><p role="status" data-staff></p>',[
      ['Play this one for Susie',()=>instrument('piano',i),'learn'],
      ['What did it lead to?',()=>shelf(next),'next',records[next][0]],
      group('Put the sleeve back',[['The Beatles scrapbook',scrapbook,'book'],['Mark’s music room','neighbor-music','room']])
    ],'neighbors');
    function listen(which){
      const phrase=notes.map((n,j)=>which===2||which===j%2?n:null);
      root.querySelector('[data-staff]').textContent=describe(phrase);
      // Both lines use the same four beats. No instrument or voice is sampled.
      sound(phrase);
    }
    FarmPage.actions(['Left','Right','Both'].map((n,k)=>[n,()=>listen(k),'part-'+k]),root.querySelector('[data-stereo]'));
    FarmNeighbors.drawing(root,a=>{
      a.plank(0,0,160,60);
      const colors=['#367572','#b43e47','#915988','#374663'];
      for(let j=0;j<4;j++){
        const x=8+j*12;
        a.box(x,5+j,45,47,colors[(j+i)%4]);a.r(x+2,7+j,2,40,'#ffd28799');
        a.e(x+24,26+j,14,14,'#242038');a.e(x+24,26+j,5,5,'#f8c856');
        a.text(x+23,43+j,'TAKE '+(i+1),'#ffebbf');
      }
      FarmNeighborsArt.record(a,124,54);
    });
  }
  function scrapbook(){
    show('A battered scrapbook',say('mark','That little envelope had a ticket in it. I kept the envelope. I’ve forgotten what I kept the ticket in.')+
      text('On the opposite page, a Beatles clipping and eight pencilled notes at half speed.'),[
      ['Put it on the turntable','mark','martin','Ask about George Martin'],
      ['The sports shelf',library,'sports'],back]);
  }
  function library(){
    const s=FarmNeighbors.read();
    show('Books on the armchair',say('mark',s.splint?'Now we can both read. Susie called it a one-page operation.':
      'My surgical atlas weighs nine pounds. Under it is a history of jumping. I need the page on the other side.')+
      (s.splint?text('A ribbon runs up the spine and over the arm of the chair. The heavy book stays open by itself.'):
        text('You have a short ribbon and three clothespins.')),[!s.splint&&['Make him a bookmark',()=>{
          FarmNeighbors.write({splint:true});library();
        },'ribbon'],
        ['What did the jumper invent?',()=>scene('The sports shelf',
          '“Let’s invent a new pole vault. If you could change one thing, would you change the run, the pole or the landing?”',
          [['Change the pole',()=>scene('A bent ruler','Mark bends a plastic ruler a little and lets go. It leaps off the table. “I have a whole book of things somebody did by accident once.”',[back]),'pole'],
           ['Change the landing','mark','landing','Ask about the high jump clipping']]),'sports'],back]);
  }
  function instrument(mode='piano',idx=get('sideStreet',{}).song||0){
    const [title,,phrase]=records[idx],s=FarmNeighbors.read();
    const played=s.song===idx?s.take||[]:[];
    const prefix=played.slice(0,4).every((v,i)=>v===phrase[i]),complete=prefix&&played.length===6;
    const status=!prefix?'That part belongs to another record. Lift a note or try the record again.':
      played.length<4?'Play the four notes on the record.':complete?'Two notes of your own. Let’s hear where you landed.':
      'Finish with two notes of your own.';
    const strings=mode==='strings';
    function change(next){FarmNeighbors.write({song:idx,take:next});instrument(mode,idx);}
    const root=show(strings?'Six strings':'On the piano',fine(title+' · '+describe(phrase))+
      canvas(160,52,'Four notes of printed music followed by two blank beats')+
      '<div class="nb-keys '+(strings?'nb-strings':'')+'" data-play></div>'+
      '<p role="status">'+esc((describe(played)||'—')+'\n'+status)+'</p>',[
      complete&&['Save the score',()=>{
        FarmNeighbors.write({tune:[...played],take:[],song:idx});
        event('mark-cinema','Mark wrote my two notes in the blank space on the last line.');
        show('On the back of the page',say('mark','What I like is I wouldn’t have ended it there. Now I can’t remember how I would have ended it.')+
          fine(describe(played)),[['Play with Mark',()=>sound(played.flatMap(n=>[n,n-12])),'play'],
          ['Take it to Susie','susie','susie'],back]);
      },'save'],
      ['Play the record',()=>sound(phrase),'hear'],
      played.length&&group('Change the ending',[
        ['Lift the last note',()=>change(played.slice(0,-1)),'undo'],['Start again',()=>change([]),'clear']
      ]),
      group('Try something else',[[strings?'Try the piano':'Try the guitar',()=>instrument(strings?'piano':'strings',idx),'swap'],back])
    ],'neighbors');
    FarmPage.actions(keys.map((key,i)=>[key,()=>{
      sound([scale[i]+(strings?-12:0)]);
      if(played.length<6)change([...played,scale[i]]);
    },'note-'+i]),root.querySelector('[data-play]'));
    FarmNeighbors.drawing(root,a=>{
      a.r(0,0,160,52,'#fff0c0');
      for(let j=0;j<5;j++)a.r(4,12+j*6,152,1,'#bd926e');
      a.r(100,12,1,24,'#896850');a.r(155,12,2,24,'#896850');
      for(let i=0;i<6;i++){
        const n=played[i]??phrase[i],x=17+i*24;
        if(n===undefined){a.text(x,25,'?','#bf6744');continue;}
        const y=36-5*scale.indexOf(n),col=i>=played.length?'#ad825c':phrase[i]!==undefined&&n!==phrase[i]?'#b84647':'#285e55';
        a.e(x,y,4,3,col);a.r(x+3,y-13,1,13,col);
        a.text(x,42,name(n).replace('♯',''),col);
        if(n===4)for(let j=0;j<2;j++){a.r(x+4+j*2,42,1,5,col);a.r(x+3,43+j*2,5,1,col);}
      }
    });
  }
  FarmLife.register({'record-shelf':shelf,'music-books':library,piano:()=>instrument(),strings:()=>instrument('strings')});
})();
