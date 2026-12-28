/* Original miniatures after the manuscripts. Each game keeps wrong turns as
   useful evidence. The little terminal only performs the operations below. */
'use strict';
window.FarmBookWorlds=(()=>{
  function bits(c,n){
    c.s.bits??=0;
    const cells=Array.from({length:n},(_,i)=>{
      const mask=1<<(n-i-1),on=!!(c.s.bits&mask);
      return '<button '+c.bind('bit-'+mask,()=>{c.s.bits^=mask;})+' aria-label="Switch '+mask+'" aria-pressed="'+on+'">'+Number(on)+'</button>';
    });
    c.add('<div class="bk-grid '+(n===8?'bk-eight':'')+'">'+cells.join('')+'</div>');
    c.note(Array.from({length:n},(_,i)=>1<<(n-i-1)).filter(x=>c.s.bits&x).join(' + ')+(c.s.bits?' = ':'')+c.s.bits);
  }
  function math(c){
    const {s,scene,action:a,next,say}=c;
    const rows=s.rows||0,word=s.word||'rows';
    switch(s.page){
      case 0:
        scene('I · Ex nihilo','Author  “Three gaps, two planks each. Mathematics is on the far bank. We forgot how to multiply.”','bridge',{rows});
        c.note('Wood on the bridge   '+(rows?Array(rows).fill('2').join(' + ')+' = '+2*rows:'0'));
        a('row','Lay two planks',()=>rows<4?s.rows=rows+1:say('That last pair is sticking out over the road.'),true);
        a('unrow','Lift a pair',()=>s.rows=Math.max(0,rows-1));
        c.input('word','Name this shortcut',24,'cross');
        a('cross','Cross the river',()=>{
          if(rows!==3)return say(rows>3?'The far end is jammed against the gate. Take a pair back.':'A shoe comes back downstream. There’s still a gap.');
          s.word=(s.word||'').trim()||'rows';next();
        });
        c.hint('Make three equal stretches. Give the whole act of putting them together one short name.');
        break;
      case 1:{
        const h=[2,1,.5,.25,.125,.0625][s.zoom||0],speed=6+h;
        scene('II · The magnifying glass','Reader  “The cart was nine yards from home after three seconds. I called that three yards a second.”\nMathematics  “Then why am I running to keep up?”','motion',{h});
        c.note('At time t it’s gone t × t yards.\nFrom 3 to '+(3+h)+' seconds, it moves '+Number((h*speed).toFixed(8))+' yards. That’s '+speed+' yards a second.');
        a('zoom','Halve the interval',()=>{s.zoom=Math.min(5,(s.zoom||0)+1);if(s.zoom===5)say('Even closer and the cart looks still. Which whole number are we crowding?');},true);
        a('zoomout','Pull back',()=>s.zoom=0);
        c.input('speed','Speed right at 3 seconds?',10,'measure');
        a('measure','Tell Reader',()=>{
          if(!s.zoom)return say('First watch it over a shorter stretch.');
          if(Number(s.speed)!==6)return say('That first definition used the whole journey. Look at the little bit just after three.');
          next();
        });
        c.hint('The average starting at three is 6 plus the length of the interval. Keep shrinking it. At zero itself the fraction breaks.');
        break;
      }
      case 2:{
        const moves=s.moves||[],steps=[[0,0]];
        const sail={north:[1,1],east:[2,0],south:[1,-1],west:[0,0]};
        for(const key of moves){
          const [x,y]=steps.at(-1),[dx,dy]=sail[key];steps.push([x+dx,y+dy]);
        }
        const [x,y]=steps.at(-1);
        scene('III · A borrowed wind','Wind carries you one square east each beat. Row one square of your own at the same time. Reach the dock at (6, 2) in four beats.','sail',{steps});
        c.note('At ('+x+', '+y+')   ·   '+moves.length+' of 4 beats   ·   Wind →');
        if(x===6&&y===2){
          a('moor','Tie up at the dock',next,true);
        }else{
          for(const [dir,label] of Object.entries({north:'↑ North',east:'→ East',south:'↓ South',west:'← West'}))
            a(dir,label,()=>{if(moves.length>=4)return say('That was the last beat. Take one back.');s.moves=[...moves,dir];});
        }
        a('undo','Undo a stroke',()=>s.moves=moves.slice(0,-1));
        a('launch','Start over',()=>s.moves=[]);
        c.hint('The air gives you four east for free. The oars owe you two east and two north.');
        break;
      }
      case 3:{
        const swap=!!s.swap,sx=s.negX?-1:1,sy=s.negY?-1:1;
        const turn=([x,y])=>swap?[sx*y,sy*x]:[sx*x,sy*y];
        const path=[[2,1]];
        for(let i=0;i<4;i++)path.push(turn(path.at(-1)));
        scene('IV · On circles','Mathematics  “Four left turns bring the weather vane home. So does doing nothing. Your definition leaks.”\nMake a quarter turn to the left.','turn',{path});
        c.terminal('(x, y) → ('+(sx<0?'−':'')+(swap?'y':'x')+', '+(sy<0?'−':'')+(swap?'x':'y')+')\n'+path.slice(0,3).map(v=>'('+v.join(', ')+')').join(' → '));
        a('swap','Swap the letters',()=>s.swap=!swap);
        a('neg-x','Flip first sign',()=>s.negX=!s.negX);
        a('neg-y','Flip second sign',()=>s.negY=!s.negY);
        a('turn','Try four turns',()=>{
          if(path[1][0]===-1&&path[1][1]===2)return next();
          say(path[1][0]===2&&path[1][1]===1?'We haven’t moved.':path[2][0]===2&&path[2][1]===1?'Back here in two turns. Is it a mirror?':'Clockwise. Try turning the other way.');
        },true);
        c.hint('The old upward part points left. The old rightward part points up. Send (2, 1) to (−1, 2).');
        break;
      }
      case 4:{
        const stair=s.stair||0;
        scene('Ω · The missing stair','Reader  “I can see the next page from here.”\nAuthor  “I cut the bit that leads to it.”','stairs',{stair,fire:s.fire,found:s.cut});
        c.note(['Feeling tired','Deleting fire','Tried feeling','The Book','Metacommentary'][stair]);
        a('up','Up one',()=>{
          if(stair===2&&!s.fire){s.fell=true;return say('The stairs above you are still there. One cut was enough.');}
          if(stair===4)return next();
          s.stair=stair+1;
        },true);
        if(!s.cut)a('margin','Read the cut pages',()=>{s.cut=true;say('A story about trying to finish this story. The last sheet is warm.');});
        else if(!s.fire)a('restore','Put the page back',()=>{s.fire=true;say('A piece of the staircase grows out of the margin.');});
        else a('lift','Take it out again',()=>{s.fire=false;s.stair=Math.min(2,stair);});
        c.hint('Restore the missing page, then keep climbing. The first three titles are made of exactly the same letters.');
        break;
      }
      case 5:
        scene('Ω · The Book','The Book  “Hold on. '+c.name+' called multiplication ‘'+word+'’. And made '+s.zoom+' cuts in a stretch of time. I didn’t write that.”\nAuthor  “Who did?”','letter',{fire:true});
        c.input('reply','Write the line Reader actually says',180);
        a('sign','Write back',()=>{s.reply=(s.reply||'').trim()||'I’m here.';next();c.finish('Mathematics moved into the book. Reader wrote back.');},true);
        c.hint('The author used to have to write both sides of the conversation. Your line stays on this device.');
        break;
      default:
        scene('Ω · A home','Reader  “'+s.reply+'”\n\nAuthor sets down the pen. For once he got to read that part. Mathematics has already put a little rug down between the pages.','letter',{fire:true});
        c.path('school','Lend the book to school');c.path('capsule','Write to a later reader');c.replay();
    }
  }

  function sudo(c){
    const {s,scene,action:a,next,say}=c;
    const greeting=s.hello||'Hello World';
    switch(s.page){
      case 0:
        scene('0 · No such world','0   “Are you there?”\n1   “There isn’t a there yet.”\nFour switches, worth 8, 4, 2 and 1. Light five lamps.','bits',{bits:s.bits||0,n:4});
        bits(c,4);
        a('power','Connect power',()=>s.bits===5?next():say('The row is worth '+(s.bits||0)+'. We need five.'),true);
        c.hint('The four powers go from left to right. Turn on 4 and 1.');
        break;
      case 1:{
        const boot=['Firmware','Loader','Kernel','Init'];
        const n=s.boot??=0;
        scene('1 · Boot','One sits by the switch. Fit the pieces, from the first instruction on the board to the first ordinary process.','computer',{boot:n});
        c.terminal(boot.slice(0,n).map(x=>'✓ '+x).join('\n')||'Power present. No instructions.');
        for(const i of [2,0,3,1])if(i>=n)a('boot-'+i,boot[i],()=>{
          if(i!==n)return say(['The board wakes first.','Nothing has put the kernel in memory.','Init needs a kernel to start it.'][n]);
          if(++s.boot===4)next();
        });
        c.hint('The firmware finds a loader. It starts the kernel. The kernel starts init.');
        break;
      }
      case 2:{
        scene('/ · Bare shell','1   “Where did you put ls?”\n0   “We haven’t written it.”\nFind what’s here. Leave a greeting in the shell.','computer',{boot:4});
        c.terminal(s.log||'~ # _');
        a('ls','ls',()=>s.log='~ # ls\nsh: ls: command not found');
        a('glob','echo *',()=>{s.log='~ # echo *\nbin  dev  etc  lib';s.found=true;});
        c.input('hello','Hello World',80);
        a('write','Save hello and run',()=>{
          if(!s.found)return say('Where will it live? Ask the shell to expand a star.');
          s.hello=s.hello?.trim()||'Hello World';next();
        },true);
        c.hint('This is a toy shell. echo can print names even before a directory listing tool exists. Your line is only text.');
        break;
      }
      case 3:
        scene('2 · Finished?','1   “It printed! We’re done.”','computer',{boot:4});
        c.terminal('~ # /bin/hello\n'+greeting+'\n~ # '+(s.status?'echo $?\n139':'_'));
        if(!s.status){
          a('again','Run it again',()=>say('Exactly the same beautiful output. The shell still has one more number.' ));
          a('status','Check exit status',()=>{s.status=true;say('The line made it to the screen. The shell crashed on its way out.');},true);
        }else a('bench','Keep the broken build',next,true);
        c.hint('A command can print its answer before it crashes. Check what came back to the caller.');
        break;
      case 4:{
        const tests=s.tests??={};
        scene('3 · A smaller failure','Ramya  “Keep the greeting. Change one other thing at a time.”\nThe tiny shell is Toybox sh. Try two compilers and a smaller test.','computer',{boot:4,broken:true});
        c.terminal(Object.values(tests).join('\n')||'TinyCC + Toybox sh    139');
        for(const [key,label,answer] of [
          ['gcc','Build with GCC','GCC + Toybox sh        0'],
          ['fixed','Fixed-size array','TinyCC  a[40]   a = &a'],
          ['vla','Runtime length','TinyCC  a[n]    a ≠ &a']
        ])a(key,label,()=>{tests[key]=answer;});
        a('bash','Open the Bash notebook',()=>s.bash=!s.bash);
        if(s.bash){
          c.note('A different shell. A quoted exclamation mark inside a case substitution can still wake the history reader in the recorded Bash bug. Run both branches.');
          a('matched','Matching case',()=>s.match=true);
          a('missed','Unmatched case',()=>s.miss=true);
          if(s.match||s.miss)c.terminal((s.match?'match    event not found\n':'')+(s.miss?'no match event not found':''));
          if(s.match&&s.miss)c.note('Even the branch that never ran! The trouble happened while reading the line. File that one separately.');
        }
        if(tests.vla&&tests.fixed&&tests.gcc)a('trace','Trace the array',next,true);
        c.hint('Keep the shell, change the compiler. Then remove the shell. Compare the starting addresses of a fixed array and a variable-length array.');
        break;
      }
      case 5:
        scene('4 · A box with an address','The slot at 12 holds 56, where the array begins. To save the shell’s state, which box should the copy go to?','computer',{boot:4,broken:!s.repaired});
        c.terminal(s.repaired?'why.c         0\nvla-test.c    0\nToybox sh     0':'slot 12  →  array 56\na  = 56\n&a = 12   ?');
        if(!s.repaired){
          a('slot','Copy into slot 12',()=>say('That overwrote the address. The next trip home ends at 139.'));
          a('follow','Follow it to 56',()=>{s.repaired=true;say('The two expressions have different types. Here they should still point at the same start.');});
        }else a('install','Install and reuse hello',next,true);
        c.hint('In this model of the ix compiler bug, taking the address of a local variable-length array must load the pointer saved in its slot.');
        break;
      case 6:
        scene('5 · /lost+found','1   “Say it from somewhere else.”','computer',{boot:4});
        c.terminal('/home/user $ hello\n'+greeting+'\nexit 0\n\nUnattached inode 12. Keep it?');
        a('keep','Give it a home',()=>{next();c.finish('Zero and One made room for Two. The shell came home with status zero.');},true);
        a('wait','Listen first',()=>say('A small blue voice is practicing the line you typed.'));
        break;
      default:
        scene('10 · Company','2   “'+greeting+'”\n1   “Do you want to stay?”\n2   “Already put my things in /home.”\n\nThe machine can run tomorrow’s program without making you write yesterday’s again.','computer',{boot:4,two:true});
        c.path('school','Take the machine to Ramya');c.path('terminal','Visit the other terminal');c.replay('Reboot');
    }
  }
  const records=[
    ['Granary','Genesis 6 · P','One pair of every kind goes into the box.'],
    ['Olive grove','Genesis 7 · J','For a clean animal, bring seven pairs.'],
    ['Valley','1 Samuel 17','David’s stone strikes Goliath.'],
    ['Gate of Gob','2 Samuel 21','Elhanan kills Goliath of Gath. The spear is like a weaver’s beam.']
  ];
  function columns(c,left,right){
    c.add('<div class="bk-columns">'+[left,right].map(([label,text])=>'<div><b>'+esc(label)+'</b>'+esc(text)+'</div>').join('')+'</div>');
  }
  function we(c){
    const {s,scene,action:a,next,say}=c,found=s.found??=[];
    const discover=(i,j)=>{
      scene('The hill country','Two scraps have survived. Walk to each mark and bring what you find to the copyist.','town',{found,sites:[i,j]});
      for(const n of [i,j])a('site-'+n,(found.includes(n)?'✓ ':'')+records[n][0],()=>{
        if(!found.includes(n))found.push(n);
        say(records[n].slice(1).join('   ·   '));
      });
      if(found.includes(i)&&found.includes(j))a('compare','Lay them side by side',next,true);
    };
    switch(s.page){
      case 0:discover(0,1);break;
      case 1:{
        s.pairs??=[0,0];
        scene('I · How big a box?','A clean animal waits at each gangplank. Load the pairs each telling asks for. The letters are the source labels used in this edition.','boats',{pairs:s.pairs});
        columns(c,records[0].slice(1),records[1].slice(1));
        for(const [i,key] of ['P','J'].entries())a('pair-'+i,key+'  ·  '+s.pairs[i]+(s.pairs[i]===1?' pair  +':' pairs  +'),()=>s.pairs[i]=(s.pairs[i]+1)%9);
        a('unload','Unload both',()=>s.pairs=[0,0]);
        a('rain','Let it rain',()=>{
          if(s.pairs[0]===1&&s.pairs[1]===7)next();
          else say('Each boat has its own list. Try reading each column by itself.');
        },true);
        c.hint('One pair on the left. Seven pairs on the right. Keep both tellings.');
        break;
      }
      case 2:discover(2,3);break;
      case 3:
        scene('II · Whose stone?','The copyist has room for one name on the line. There’s a little space at the edge.','scroll',{ink:s.who});
        columns(c,records[2].slice(1),records[3].slice(1));
        a('david','Write David',()=>s.who='David');
        a('elhanan','Write Elhanan',()=>s.who='Elhanan');
        if(s.who){
          c.note('On the line   ·   '+s.who);
          a('erase','Scrape it clean',()=>{s.who='';s.erased=true;say('The papyrus is getting thin.');});
          a('gloss','Use the margin too',next,true);
        }
        c.hint('Choose either name for the line. Then save the other reading outside it.');
        break;
      case 4:{
        scene('III · A late hand','A folded leaf drops out of the spine. Somebody’s been keeping track of you.','scroll',{ink:true});
        const before=s.who==='David'?'Elhanan':'David';
        columns(c,['The first hand',c.name+' went first to the '+records[found[0]][0].toLowerCase()+'. '+s.who+' was written in the line.'],
          ['A second hand','The reader saved the name '+before+'. '+(s.erased?'There are traces of an erasure.':'The fibers are unbroken.')]);
        c.note(c.books.sudo?.hello?'Under the fold, in a third hand   “'+c.books.sudo.hello+'”':c.books.math?.word?'Between the lines, somebody has written “'+c.books.math.word+'”.':'At the very bottom, a thumbprint where yours is now.');
        c.input('gloss','Add a line of your own',150);
        a('bind','Bind the leaves',()=>{next();c.finish('Two boats, two names and a new hand in the margin.');},true);
        break;
      }
      default:
        scene('IV · The next copy','The next copyist comes to the extra line.\n\n“'+(s.gloss||'There was room for both.')+'”\n\nShe copies that too.','scroll',{ink:true});
        c.path('workshop','Find a weaver’s beam');c.path('writing','Go back before ink');c.replay('Copy it another way');
    }
  }
  function radical(c){
    const {s,scene,action:a,next,say}=c;
    s.dawn??=1;s.tick??=0;
    const time=()=>{const m=240+15*s.tick;return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' AM';};
    const sky=()=>({tick:s.tick,tea:s.cups,guest:s.guest,light:s.light,streak:s.seen,inside:s.page===0});
    const night=()=>{s.dawn++;s.page=0;s.tick=0;s.guest=s.cups===2;s.cups=0;s.seen=false;s.light=false;};
    switch(s.page){
      case 0:
        scene('Dawn '+s.dawn+' · '+time(),s.guest?'Two cups are waiting. Somebody else put them out this time.':'The kitchen light is on. A note under the kettle says “茶”. One corner has been folded down for years.','dawn',{...sky(),light:true});
        if(s.dawn===1)c.note(c.found('light')?'You remember how much one lamp can hide.':'The clock here advances only when you choose.');
        a('one','Make one cup',()=>{s.cups=1;s.tick=1;next();});
        a('two','Leave a second cup',()=>{s.cups=2;s.tick=2;next();},true);
        a('sleep','Sleep through it',()=>{s.cups=s.guest?2:0;s.tick=8;s.page=3;});
        break;
      case 1:
        scene('A minor error · '+time(),'Tea. The handwriting is terrible. It might have been in capitals. Outside, the east is beginning to turn gray.','dawn',{...sky(),light:true});
        c.terminal(['茶','tea','TEA','The Eta Aquariids'][s.code||0]);
        if((s.code||0)<3)a('read',['Translate','Try capitals','Read the initials'][s.code||0],()=>s.code=(s.code||0)+1,true);
        else c.note('The Eta Aquariids. Fragments shed by Halley’s Comet, long before the kettle boiled.');
        a('leave','Go out in the dark',()=>{s.light=false;next();});
        a('lamp','Bring the lamp',()=>{s.light=true;next();});
        c.hint('Tea and TEA occupy the same three keys. Reading costs no time here.');
        break;
      case 2:{
        const visible=!s.light&&s.tick>=3&&s.tick<7;
        scene('East · '+time(),s.light?'The lamp lights every blade of grass. The sky could be empty.':s.seen?'One line of light, then another. The tail of a comet came to visit without the comet.':visible?'A streak above the poplars. Another near the roof.':'A cricket winds down in the hedge. Wait until just before sunrise.','dawn',{...sky(),streak:visible});
        if(!s.seen)a('trace','Follow a streak',()=>{
          if(!visible)return say(s.light?'Your lamp is in the way.':'Nothing there yet. Try a quarter hour later.');
          s.seen=true;s.code=3;say('TEA   ·   The Eta Aquariids. A tiny visitor from Halley’s Comet.');
        },visible);
        a('wait','Wait 15 minutes',()=>{if(++s.tick===8)next();});
        a('lamp',s.light?'Put out the lamp':'Light the lamp',()=>s.light=!s.light);
        a('dawn','Stay until sunrise',()=>{s.tick=8;next();},s.seen);
        c.hint('This is a pocket sky. Put out your lamp and look around 5 AM. It waits for you to touch the page.');
        break;
      }
      case 3:
        scene('Morning '+s.dawn,s.seen?(s.guest?'“You saw it too?”\nThe other cup lifts. Neither of you has to describe a thing.':'By breakfast the sky looks exactly as it did on the mornings you missed it.'):'The sun came up without asking whether you were ready. There will be another morning.','dawn',sky());
        c.note(!s.cups?'The kettle is cold. The note is still there.':s.cups===2?'A little ring on the sill. Someone came for the other cup.':'One cup dries upside down on the rack.');
        if(s.seen&&!s.done)c.finish('The kettle, the minor error and a piece of Halley’s Comet.');
        if(s.seen&&s.guest)FarmLife.event('book-two-cups','Two people remember the same streak of light.');
        a('morning','Another dawn',night,true);
        if(s.done)c.path('capsule','Leave a note for someone');
        break;
    }
  }
  function writing(c){
    const {s,scene,action:a,next,say}=c;
    switch(s.page){
      case 0:
        scene('I · Count a flock','Mei  “Three sheep went up the hill. I won’t be here when they come back. Leave me one stone for each.”','flock',{n:s.tokens||0});
        a('stone','Put down a stone',()=>s.tokens=Math.min(6,(s.tokens||0)+1));
        a('take','Pick one up',()=>s.tokens=Math.max(0,(s.tokens||0)-1));
        a('home','Go home',()=>s.tokens===3?next():say('A sheep and a stone should each have a partner.'),true);
        break;
      case 1:
        scene('II · What did we count?','The stones stayed. Nobody remembers whether they meant sheep or jars. Leave a picture that will help.','flock',{n:3,mark:s.mark});
        a('sheep','Scratch a sheep',()=>s.mark='sheep');
        a('jug','Scratch a jar',()=>s.mark='jug');
        a('read','Let Mei read it',()=>s.mark==='sheep'?next():say(s.mark?'Mei brings back three jars. The sheep keep walking.':'There are three of something. What?'),true);
        break;
      case 2:
        scene('III · Wet clay','A reed leaves a wedge in wet clay. Make the Sumerian water sign A in this sketch. One long drop at left, two short ones at right.','clay',{wedges:s.wedges||[]});
        s.wedges??=[];
        for(const [i,key] of ['Long left','Upper right','Lower right','Across'].entries())a('wedge-'+i,(s.wedges.includes(i)?'✓ ':'')+key,()=>{
          s.wedges=s.wedges.includes(i)?s.wedges.filter(x=>x!==i):s.wedges.concat(i);
        });
        a('dry','Dry the tablet',()=>s.wedges.length===3&&!s.wedges.includes(3)?next():say('One tall mark. Two little ones. The clay is still soft.'),true);
        c.hint('A Taste of Cun, entry 5. A memory picture for one reading of a sign. You can press a wedge again to lift it.');
        break;
      case 3:
        scene('IV · Two jobs for a picture','At another desk in Egypt, a water ripple can write n. Identify the ripple. Then borrow the plan of a house and keep the first consonant of *bayt.','house',{ripple:s.ripple});
        if(!s.ripple){
          a('plan','The enclosure',()=>say('That’s the house. Save it for the second job.'));
          a('wave','The zigzag',()=>s.ripple=true);
        }else{
          c.note('An early alphabet experiment. Say bayt slowly. What sound starts it?');
          for(const key of ['t','b','y'])a('keep-'+key,key,()=>key==='b'?next():say('Start at the very opening of the word.'));
        }
        c.hint('These are different writing traditions. We’re comparing the jobs of signs, not drawing one family tree for every script.');
        break;
      case 4:
        s.hebrew??='';
        scene('V · A house again','Hebrew. Build בית from right to left. The old house sign’s descendant, bet, comes first. Then yod. Then tav.','hebrew',{letters:s.hebrew});
        for(const [key,label] of [['ת','ת · tav'],['ב','ב · bet'],['י','י · yod']])a('heb-'+key,label,()=>{if(s.hebrew.length<3)s.hebrew+=key;});
        a('revise','Erase one',()=>s.hebrew=s.hebrew.slice(0,-1));
        a('check','Read the word',()=>s.hebrew==='בית'?next():say('Try bet, yod, tav. Watch the signs appear from the right.'),true);
        break;
      case 5:
        s.signs??='';
        scene('VI · A different desk','In Chinese, place the shapes for sun and moon side by side to remember 明, bright. This is a memory trick.','han',{signs:s.signs});
        for(const [key,label] of [['月','月 · moon'],['木','木 · tree'],['日','日 · sun']])a('han-'+key,label,()=>{if(s.signs.length<2)s.signs+=key;});
        a('clear','Clear the desk',()=>s.signs='');
        a('shine','Hold it to the light',()=>s.signs==='日月'?next():say('Put the sun at left, the moon at right.'),true);
        break;
      case 6:
        scene('VII · Across the wire','Send a capital B, the house sound, through eight switches. In ASCII its number is 66.','bits',{bits:s.bits||0});
        bits(c,8);
        a('send','Send the byte',()=>{
          if(s.bits!==66)return say('The receiver got '+(s.bits||0)+'. We want 66.');
          next();c.finish('From sheep to a byte. A mark reached someone who wasn’t there.');
        },true);
        c.hint('64 and 2. Each position doubles the value of the switch to its right.');
        break;
      default:
        scene('VIII · After you leave','Mei comes back. Three sheep. Water. A house. On the little display, a B.\n\nShe writes something underneath for the next person.','letter',{fire:true});
        c.path('sudo','Find the other end of the wire');c.path('school','Bring the clay to school');c.replay();
    }
  }
  return {math,sudo,we,radical,writing};
})();
