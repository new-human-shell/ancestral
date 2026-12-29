/* Original miniatures after the manuscripts. Each game keeps wrong turns as
   useful evidence. The little terminal only performs the operations below. */
'use strict';
window.FarmBookWorlds=(()=>{
  function bits(c,n){
    c.s.bits??=0;
    const cells=Array.from({length:n},(_,i)=>{
      const mask=1<<(n-i-1),on=!!(c.s.bits&mask);
      return '<button '+c.bind('bit-'+mask,()=>{c.s.bits^=mask;})+' aria-label="Switch '+mask+'" aria-pressed="'+on+'">'+
        mask+'<br><small>'+(n===8?Number(on)+' · ':'')+(on?'On':'Off')+'</small></button>';
    });
    c.add('<div class="bk-grid '+(n===8?'bk-eight':'')+'">'+cells.join('')+'</div>');
    const terms=Array.from({length:n},(_,i)=>1<<(n-i-1)).filter(x=>c.s.bits&x);
    c.note((c.s.bits===(n===4?5:66)?'✓ Ready · ':n===4?'Power · ':'Total · ')+
      (terms.length>1?terms.join(' + ')+' = ':'')+c.s.bits);
  }
  function math(c){
    const {s,scene,action:a,next,say}=c;
    const rows=s.rows||0,word=s.word||'rows';
    switch(s.page){
      case 0:
        scene('1 of 6 · The bridge','Mathematics is stranded on the far bank. Fill all three gaps with pairs of planks.','bridge',{rows});
        const bridge=rows===3;
        c.note(bridge?'✓ 2 + 2 + 2 = 6. You invented a shortcut. Three pairs means 3 × 2.':
          rows>3?'Lift the extra pair to clear the gate.':rows+' of 3 gaps filled · '+(rows?Array(rows).fill('2').join(' + ')+' = '+2*rows:'0')+' planks');
        if(rows<3)a('row','Lay two planks',()=>s.rows=rows+1,true);
        if(bridge||s.word)c.input('word','Name your shortcut (optional)',24,'cross');
        a('cross','Cross the river',()=>{
          if(!bridge)return say(rows>3?'Lift the extra pair.':'There’s still a gap. Lay another pair.');
          s.word=(s.word||'').trim()||'multiplication';next();
        },bridge);
        if(rows)a('unrow','Lift a pair',()=>s.rows=rows-1);
        c.hint('The book starts by throwing out the rules. Build a bridge and a rule of your own at the same time.');
        break;
      case 1:{
        const h=[2,1,.5,.25,.125,.0625][s.zoom||0],speed=6+h;
        scene('2 of 6 · The speeding cart','The cart covered 9 yards in 3 seconds. How fast was it going at exactly 3 seconds? Bring the red dots closer.','motion',{h});
        c.note('Over the next '+h+' second'+(h===1?'':'s')+' · '+speed+' yards per second');
        if(s.zoom)c.note('As the dots get closer, which speed are we approaching?');
        if((s.zoom||0)<5)a('zoom','Zoom in by half',()=>s.zoom=(s.zoom||0)+1,!s.zoom);
        if(s.zoom){
          c.add('<div class="bk-slots">'+[3,6,8].map(n=>'<button '+c.bind('speed-'+n,()=>{s.speed=String(n);measure();})+'>'+n+' yd/s</button>').join('')+'</div>');
          c.input('speed','Or type the speed',10,'measure');
          a('measure','Check my speed',measure);
          a('zoomout','Zoom out',()=>s.zoom=0);
        }
        function measure(){
          if(Number(s.speed)!==6)return say(Number(s.speed)===3?'That’s the average over the whole trip. Watch the smaller stretch.':'The speed drops from 7 to 6.5 to 6.25. Which whole number is it approaching?');
          next();say('✓ 6 yards a second at that instant. A shorter stretch gave you a better answer.');
        }
        c.hint('The cart travels t × t yards in t seconds. Over a stretch of length h after 3, its average speed is 6 + h. Shrink h as far as you like.');
        break;
      }
      case 2:{
        const moves=s.moves||[],steps=[[0,0]];
        const sail={north:[1,1],east:[2,0],south:[1,-1],west:[0,0]};
        for(const key of moves){
          const [x,y]=steps.at(-1),[dx,dy]=sail[key];steps.push([x+dx,y+dy]);
        }
        const [x,y]=steps.at(-1);
        scene('3 of 6 · Catch the wind','Reach the flag in four strokes. Each stroke moves you one square. Wind adds one more to the east.','sail',{steps});
        c.note('Boat ('+x+', '+y+') · Flag (6, 2) · '+(4-moves.length)+' strokes left');
        if(moves.length===4&&(x!==6||y!==2))c.note('Out of strokes. Undo one or try a new route.');
        if(x===6&&y===2){
          a('moor','✓ Dock reached · Tie up',next,true);
        }else if(moves.length<4){
          for(const [dir,label] of Object.entries({north:'↑ North',east:'→ East',south:'↓ South',west:'← West'}))
            a(dir,label,()=>{s.moves=[...moves,dir];});
        }
        if(moves.length)a('undo','Undo a stroke',()=>s.moves=moves.slice(0,-1));
        if(moves.length>1)a('launch','Start over',()=>s.moves=[]);
        c.hint('The air gives you four east for free. The oars owe you two east and two north.');
        break;
      }
      case 3:{
        const swap=!!s.swap,sx=s.negX?-1:1,sy=s.negY?-1:1;
        const turn=([x,y])=>swap?[sx*y,sy*x]:[sx*x,sy*y];
        const path=[[2,1]];
        for(let i=0;i<4;i++)path.push(turn(path.at(-1)));
        scene('4 of 6 · Turn left','Turn the red pointer a quarter turn left so it lands on the gold star at (−1, 2). Find a rule that works every time.','turn',{path});
        c.terminal('(x, y) → ('+(sx<0?'−':'')+(swap?'y':'x')+', '+(sy<0?'−':'')+(swap?'x':'y')+')\n'+path.slice(0,3).map(v=>'('+v.join(', ')+')').join(' → '));
        a('swap','Swap the letters',()=>s.swap=!swap);
        a('neg-x','Flip first sign',()=>s.negX=!s.negX);
        a('neg-y','Flip second sign',()=>s.negY=!s.negY);
        a('turn',path[1][0]===-1&&path[1][1]===2?'✓ On target · Turn four times':'Test my rule',()=>{
          if(path[1][0]===-1&&path[1][1]===2)return next();
          say(path[1][0]===2&&path[1][1]===1?'We haven’t moved.':path[2][0]===2&&path[2][1]===1?'Back here in two turns. Is it a mirror?':'Clockwise. Try turning the other way.');
        },true);
        c.hint('The old upward part points left. The old rightward part points up. Send (2, 1) to (−1, 2).');
        break;
      }
      case 4:{
        const stair=s.stair||0;
        scene('5 of 6 · The missing stair',s.fire?'A strip of paper bridges the gap. The story can continue.':
          'The author cut a page from the book. Now a step is missing. Find the page and mend the stairs.','stairs',{stair,fire:s.fire,found:s.cut});
        c.note(['Feeling tired','Deleting fire','Tried feeling','The Book','Metacommentary'][stair]);
        if(!s.fire&&stair<2)a('up','Climb to the gap',()=>s.stair=2,true);
        if(!s.fire&&stair===2)a('up','Try jumping',()=>{s.fell=true;say('The gap is too wide. Find the page below the stairs.');});
        if(!s.cut&&!s.fire)a('margin','Read the missing page',()=>{s.cut=true;say('It’s about trying to finish this very story. The last sheet is warm.');},stair===2);
        else if(!s.fire)a('restore','Make a step from the page',()=>{s.fire=true;s.stair=3;},true);
        else{
          a('up','Climb to the ending',()=>{s.stair=4;next();},true);
          a('lift','Take the page out',()=>{s.fire=false;s.stair=2;});
        }
        c.hint('The first three titles use exactly the same letters. Rearranging old pieces makes something new.');
        break;
      }
      case 5:
        scene('6 of 6 · Your turn','The Book  “Hold on. '+c.name+' called multiplication ‘'+word+'’ and measured the cart’s speed. I didn’t write that.”\nAuthor  “Who did?”','letter',{fire:true});
        c.input('reply','Write the line Reader actually says',180);
        a('sign',s.reply?'Write back':'Finish the book',()=>{s.reply=(s.reply||'').trim()||'I’m here.';next();c.finish('Mathematics moved into the book. Reader wrote back.');},true);
        c.hint('The author used to write both sides of the conversation. This line is yours.');
        break;
      default:
        scene('✓ A home for Mathematics','Reader  “'+s.reply+'”\n\nAuthor sets down the pen. For once he got to read that part. Mathematics has already put a little rug down between the pages.','letter',{fire:true});
        c.path('school','Lend the book to school');c.path('capsule','Write to a later reader');c.replay();
    }
  }

  function sudo(c){
    const {s,scene,action:a,next,say}=c;
    const greeting=s.hello||'Hello World';
    switch(s.page){
      case 0:
        scene('1 of 7 · Wake up the world','Zero and One need power. Tap switches to make exactly 5. Each lit switch adds the number on it.','bits',{bits:s.bits||0,n:4});
        bits(c,4);
        a('power',s.bits===5?'✓ Power on':'Test power',()=>s.bits===5?next():say(s.bits>5?'Too much power. Tap a lit switch to turn it off.':'Add '+(5-s.bits)+' more to reach 5.'),s.bits===5);
        c.hint('The four powers go from left to right. Turn on 4 and 1.');
        break;
      case 1:{
        const boot=['Firmware','Loader','Kernel','Init'];
        const n=s.boot??=0;
        scene('2 of 7 · Start the machine','Follow the chain. '+['What wakes up on the circuit board?','What loads the kernel into memory?','What runs the computer and starts the first process?','What is the first ordinary process?'][n],'computer',{boot:n});
        c.terminal([...boot.slice(0,n),'?'].join(' → '));
        for(const i of [2,0,3,1])if(i>=n)a('boot-'+i,boot[i],()=>{
          if(i!==n)return say(['The board wakes first.','Nothing has put the kernel in memory.','Init needs a kernel to start it.'][n]);
          if(++s.boot===4)next();
        });
        c.hint('The firmware finds a loader. It starts the kernel. The kernel starts init.');
        break;
      }
      case 2:{
        scene('3 of 7 · Say hello',s.found?'✓ Found four folders. Write a greeting for the machine to repeat.':'Find the folders on the machine. Try a command. What if nobody’s written a listing program yet?','computer',{boot:4});
        c.terminal(s.log||'~ # _');
        a('ls','ls · List files',()=>{s.log='~ # ls\nsh: ls: command not found';say('The machine has no ls program yet. Try echo * instead.');});
        a('glob','echo * · Print names',()=>{s.log='~ # echo *\nbin  dev  etc  lib';s.found=true;});
        if(s.found||s.hello)c.input('hello','Hello World',80,'write');
        a('write','Save hello and run',()=>{
          if(!s.found)return say('Try echo * first to find a folder for your greeting.');
          s.hello=s.hello?.trim()||'Hello World';next();
        },!!s.found);
        c.hint('This is a toy shell. echo can print names even before a directory listing tool exists. Your line is only text.');
        break;
      }
      case 3:
        scene('4 of 7 · Did it work?',s.status?'139 means the program crashed. Find out why it printed your greeting anyway.':'One sees the greeting and declares victory. Check how the program ended. A clean run returns 0.','computer',{boot:4});
        c.terminal('~ # /bin/hello\n'+greeting+'\n~ # '+(s.status?'echo $?\n139':'_'));
        if(!s.status){
          a('again','Run it again',()=>say('Exactly the same beautiful output. The shell still has one more number.' ));
          a('status','Check exit status',()=>{s.status=true;say('The line made it to the screen. The shell crashed on its way out.');},true);
        }else a('bench','Find the bug',next,true);
        c.hint('A command can print its answer before it crashes. Check what came back to the caller.');
        break;
      case 4:{
        const tests=s.tests??={};
        scene('5 of 7 · Find the bug','Ramya suggests changing one thing at a time. Run the three tests. Which array gives two different starting addresses?','computer',{boot:4,broken:true});
        c.terminal(['TinyCC + Toybox sh    139',...Object.values(tests)].join('\n'));
        for(const [key,label,answer] of [
          ['gcc','Build with GCC','GCC + Toybox sh        0'],
          ['fixed','Fixed-size array','TinyCC  a[40]   a = &a'],
          ['vla','Runtime length','TinyCC  a[n]    a ≠ &a']
        ])if(!tests[key])a(key,label,()=>{tests[key]=answer;},true);
        a('bash',s.bash?'Close Bash notes':'Side trip · Bash',()=>s.bash=!s.bash);
        if(s.bash){
          c.note('A different shell. A quoted exclamation mark inside a case substitution can still wake the history reader in the recorded Bash bug. Run both branches.');
          a('matched','Matching case',()=>s.match=true);
          a('missed','Unmatched case',()=>s.miss=true);
          if(s.match||s.miss)c.terminal((s.match?'match    event not found\n':'')+(s.miss?'no match event not found':''));
          if(s.match&&s.miss)c.note('Even the branch that never ran! The trouble happened while reading the line. File that one separately.');
        }
        if(tests.vla&&tests.fixed&&tests.gcc){
          c.note('✓ Only a[n] disagrees with &a. Follow that address.');
          a('trace','Trace the array',next,true);
        }
        c.hint('Keep the shell, change the compiler. Then remove the shell. Compare the starting addresses of a fixed array and a variable-length array.');
        break;
      }
      case 5:
        scene('6 of 7 · Follow the address',s.repaired?'✓ All three tests passed. Try your greeting on the repaired machine.':'Box 12 holds a map to the array in box 56. Save your work in the array without writing over the map.','computer',{boot:4,broken:!s.repaired});
        c.terminal(s.repaired?'why.c         0\nvla-test.c    0\nToybox sh     0':'slot 12  →  array 56\na  = 56\n&a = 12   ?');
        if(!s.repaired){
          a('slot','Copy into slot 12',()=>say('That overwrote the address. The next trip home ends at 139.'));
          a('follow','Follow it to 56',()=>{s.repaired=true;say('The two expressions have different types. Here they should still point at the same start.');});
        }else a('install','Install and reuse hello',next,true);
        c.hint('In this model of the ix compiler bug, taking the address of a local variable-length array must load the pointer saved in its slot.');
        break;
      case 6:
        scene('7 of 7 · Lost and found','The greeting works from another folder. A tiny voice calls from a file with no name. Give it a home.','computer',{boot:4});
        c.terminal('/home/user $ hello\n'+greeting+'\nexit 0\n\nUnattached inode 12. Keep it?');
        a('keep','Give it a home',()=>{next();c.finish('Zero and One made room for Two. The shell came home with status zero.');},true);
        a('wait','Listen first',()=>say('A small blue voice is practicing the line you typed.'));
        break;
      default:
        scene('✓ 10 · Company','2   “'+greeting+'”\n1   “Do you want to stay?”\n2   “Already put my things in /home.”\n\nThe machine can run tomorrow’s program without making you write yesterday’s again.','computer',{boot:4,two:true});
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
      const locations=[i,j],missing=locations.filter(n=>!found.includes(n));
      scene(i?'3 of 5 · Two names':'1 of 5 · Two boats',missing.length?
        'Collect both scraps. One is in the '+records[i][0].toLowerCase()+', the other at the '+records[j][0].toLowerCase()+'.':
        '✓ Both scraps found. Read them side by side.','town',{found,sites:locations});
      for(const n of locations)if(found.includes(n))c.note(records[n][1]+' · '+records[n][2]);
      for(const n of missing)a('site-'+n,records[n][0],()=>found.push(n),missing.length===1);
      if(!missing.length)a('compare','Compare the scraps',next,true);
    };
    switch(s.page){
      case 0:discover(0,1);break;
      case 1:{
        s.pairs??=[0,0];
        const ready=s.pairs[0]===1&&s.pairs[1]===7;
        scene('2 of 5 · How many pairs?',ready?'✓ Both boats are ready. Let the rain fall.':
          'Load sheep onto the two boats. Follow the instructions on each scrap.','boats',{pairs:s.pairs});
        c.add('<div class="bk-columns">'+[0,1].map(i=>{
          const [label,line]=records[i].slice(1);
          const choices=[1,7].map(n=>{
            const key=(i===0?n===1:n===7)?'pair-'+i:'other-pair-'+i;
            return '<button '+c.bind(key,()=>s.pairs[i]=n)+' aria-label="'+label+' · '+n+(n===1?' pair':' pairs')+'" aria-pressed="'+(s.pairs[i]===n)+'">'+n+'</button>';
          });
          return '<div><b>'+label+'</b>'+line+'<div class="bk-slots">'+choices.join('')+'</div>'+s.pairs[i]+(s.pairs[i]===1?' pair':' pairs')+'</div>';
        }).join('')+'</div>');
        a('rain','Let it rain',()=>{
          if(ready)next();
          else say(s.pairs[0]!==1?'The left scrap asks for one pair of every kind.':'Sheep count as clean animals. Check the right scrap.');
        },ready);
        a('unload','Unload both',()=>s.pairs=[0,0]);
        c.hint('P and J are the two source labels in this edition. Each boat follows one account of the flood.');
        break;
      }
      case 2:discover(2,3);break;
      case 3:
        scene('4 of 5 · Whose stone?',s.who?'Keep the other name in the margin, where the next reader can find it.':'Both pages name Goliath. There’s room for one name on the line. Choose one, then save the other.','scroll',{ink:s.who});
        columns(c,records[2].slice(1),records[3].slice(1));
        if(!s.who){
          a('david','Write David',()=>s.who='David');
          a('elhanan','Write Elhanan',()=>s.who='Elhanan');
        }else{
          c.note('On the line   ·   '+s.who);
          a('erase','Scrape it clean',()=>{s.who='';s.erased=true;say('The papyrus is getting thin.');});
          a('gloss','Save '+(s.who==='David'?'Elhanan':'David')+' in the margin',next,true);
        }
        c.hint('Choose either name for the line. Then save the other reading outside it.');
        break;
      case 4:{
        scene('5 of 5 · Your own hand','You saved both names. Add a line if you like, then bind the pages.','scroll',{ink:true});
        const before=s.who==='David'?'Elhanan':'David';
        columns(c,['The first hand',c.name+' went first to the '+records[found[0]][0].toLowerCase()+'. '+s.who+' was written in the line.'],
          ['A second hand','The reader saved the name '+before+'. '+(s.erased?'There are traces of an erasure.':'The fibers are unbroken.')]);
        c.note(c.books.sudo?.hello?'Under the fold, in a third hand   “'+c.books.sudo.hello+'”':c.books.math?.word?'Between the lines, somebody has written “'+c.books.math.word+'”.':'At the very bottom, a thumbprint where yours is now.');
        c.input('gloss','Add a line of your own',150);
        a('bind','Bind the leaves',()=>{next();c.finish('Two boats, two names and a new hand in the margin.');},true);
        break;
      }
      default:
        scene('✓ The next copy','The next copyist comes to the extra line.\n\n“'+(s.gloss||'There was room for both.')+'”\n\nShe copies that too.','scroll',{ink:true});
        c.path('workshop','Find a weaver’s beam');c.path('writing','Go back before ink');c.replay('Copy it another way');
    }
  }
  // The two miniature leaves stay beside one another as the reader puts
  // their loose name slips back. The other book's margin is a separate save.
  function samuel(c){
    const {s,scene,action:a,next,say}=c;
    const finished=s.page>=3;
    const pages=[
      ['1 of 3 · Five stones','A gust blew two names out of Samuel. Who used a sling to bring down Goliath in the valley?'],
      ['2 of 3 · A second account','David’s name fits the first page. Who kills Goliath at Gob on the other page? Look for the spear as thick as a loom beam.'],
      ['3 of 3 · Bind the pages','Two pages give two names. How can the next reader see what each page says?'],
      ['✓ Both pages saved','The next reader stops at Goliath’s name. “Didn’t I just read this?” Now she can check both accounts herself.']
    ];
    scene(...pages[Math.min(3,s.page)],'');
    const cards=[['1 Samuel 17','Sling and stones','David'],['2 Samuel 21:19','Weaver’s beam','Elhanan']];
    c.add('<div class="bk-columns">'+cards.map(([source,clue,name],i)=>
      '<div><b>'+source+'</b><canvas data-samuel="'+i+'" width="80" height="54" role="img" aria-label="'+clue+'"></canvas>'+
      '<strong>'+(s.page>i?'✓ '+name:s.page===i?'Who?':'…')+'</strong></div>').join('')+'</div>');
    c.mount(root=>{
      for(const canvas of root.querySelectorAll('[data-samuel]')){
        Object.assign(canvas.style,{display:'block',width:'100%',height:'auto',imageRendering:'pixelated',marginBottom:'5px'});
        const loom=canvas.dataset.samuel==='1';
        const {rect:r,ellipse:e,poly:p}=FarmArt.brush(canvas.getContext('2d'));
        const ink='#342940',oak='#a05839',rust='#b54139',linen='#fff0b4',gold='#ffcc61',blue='#385879';
        r(0,0,80,54,ink);r(1,1,78,52,loom?'#55868a':'#82babc');
        if(loom){
          r(2,34,76,18,blue);
          for(let i=0;i<10;i++)r(i*8+2,44,5,1,'#739dad');
          for(const x of [13,60]){
            r(x,5,7,45,ink);r(x+1,6,4,42,oak);r(x+1,6,1,39,gold);
          }
          for(const y of [9,39]){
            r(7,y,66,7,ink);r(8,y+1,64,4,oak);r(8,y+1,64,1,gold);
          }
          for(let i=0;i<13;i++)r(21+3*i,15,1,25,linen);
          for(let j=0;j<12;j++)r(21,27+j,38,1,[rust,gold,linen,rust][j%4]);
          for(let i=0;i<9;i++)r(22+4*i,30+(i%2)*3,2,3,blue);
          p([[3,21],[9,17],[19,21],[9,25]],ink);r(12,20,63,3,ink);r(12,20,63,1,gold);
          p([[4,21],[9,18],[16,21]],linen);
        }else{
          e(63,12,7,7,linen);p([[1,27],[21,10],[47,28],[66,14],[79,26],[79,52],[1,52]],'#638252');
          r(1,34,78,18,blue);
          for(let i=0;i<14;i++)r(3+(i*9)%68,35+(i*7)%16,6,1,'#8ad2cc');
          for(let i=0;i<24;i++){
            for(const x of [11+i,66-i]){r(x,5+i,3,3,ink);r(x+1,5+i,1,2,gold);}
          }
          e(40,28,13,7,ink);e(40,27,12,5,oak);e(40,25,10,4,gold);
          for(let i=0;i<5;i++){
            const x=12+14*i,y=42+i%2*4;
            e(x,y,6,4,ink);e(x,y-1,5,3,'#b5af9e');r(x-3,y-3,4,1,linen);
          }
        }
      }
    });
    if(s.page<2){
      const sling=s.page===0;
      for(const [key,label] of [['david','David'],['elhanan','Elhanan']]){
        a(key,label,()=>{
          if(label!==cards[s.page][2])return say(sling?
            'Elhanan fought at Gob. Who was the young shepherd with the sling?':
            'David belongs with the sling. The second account names a different man from Bethlehem.');
          next();FarmScore.chime();
        });
      }
      c.hint(sling?'David chose five smooth stones from the stream.':'In the Hebrew text of 2 Samuel 21:19, the name is Elhanan.');
    }else if(!finished){
      a('erase','Erase one name',()=>say('Cover either name and you lose a clue. Can you leave both pages intact?'));
      a('keep','Keep both accounts',()=>{next();c.finish('Matched David and Elhanan to two accounts of Goliath.');FarmScore.chime();});
    }else{
      c.path('we','Compare more manuscripts');c.replay('Play again');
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
        c.note((s.tokens||0)+(s.tokens===1?' stone':' stones')+' · 3 sheep');
        a('stone','Add a stone',()=>s.tokens>=6?say('More stones than sheep! Pick some up.'):(s.tokens=(s.tokens||0)+1),!s.tokens);
        a('take','Pick one up',()=>s.tokens?s.tokens--:say('No stones yet. Leave one for each sheep.'));
        a('home','Go home',()=>s.tokens===3?next():say('A sheep and a stone should each have a partner.'),s.tokens===3);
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
        scene('VII · Across the wire','A capital B is 66 in ASCII. Turn on switches that add up to 66 to send the letter.','bits',{bits:s.bits||0});
        bits(c,8);
        a('send','Send the byte',()=>{
          if(s.bits!==66)return say('The receiver got '+(s.bits||0)+'. We want 66.');
          next();c.finish('From sheep to a byte. A mark reached someone who wasn’t there.');
        },s.bits===66);
        c.hint('Try 64 and 2. Each switch is worth twice the next one.');
        break;
      default:
        scene('VIII · After you leave','Mei comes back. Three sheep. Water. A house. On the little display, a B.\n\nShe writes something underneath for the next person.','letter',{fire:true});
        c.path('sudo','Find the other end of the wire');c.path('school','Bring the clay to school');c.replay();
    }
  }
  return {math,sudo,we,samuel,radical,writing};
})();
