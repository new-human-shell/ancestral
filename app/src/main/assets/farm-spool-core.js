/* A disk is just text. Even the first screen and the games use these same
   instructions. Ports are toys local to this save. No machine code leaves
   the interpreter. The wire reel advances by teeth, never by teleport. */
'use strict';
window.FarmSpoolCore=(()=>{
  const people=['Pip','Ada','Ari','Lin','Nellie'];
  const verbs={
    set:['rv','Put a number in a letter.'],add:['rv','Add to it.'],sub:['rv','Take away.'],mul:['rv','Multiply.'],
    div:['rv','Divide, dropping the fraction.'],mod:['rv','Wrap around a positive number.'],
    dice:['rv','Pick a number from 0 up to the next number, excluding it.'],
    go:['l','Jump to a label. Write a label like :again on its own line.'],
    if:['vcvl','Jump if two numbers compare as shown.'],
    do:['l','Run a word of your own, starting at a label.'],back:['','Return from your word.'],
    key:['r','Wait for a button. Left 1, up 2, down 3, right 4, round 5.'],
    wipe:['','Clear the lamps.'],stamp:['vvv','Set lamp X Y to shade 0–3.'],
    flip:['vv','Turn a lamp on or off.'],peek:['rvv','Read the shade at X Y into a letter.'],
    point:['vv','Put the cursor at X Y. Use −1 −1 to hide it.'],tape:['','Copy the marks from this desk’s first tape.'],
    save:['v','Store the screen on page 0–3.'],load:['v','Draw one of your saved pages.'],
    say:['*','Write a short message under the screen.'],show:['v','Display one number.'],
    note:['v','Pluck a note from 0 to 15.'],wait:['v','Pause for 1 to 32 ticks.'],
    move:['v','Wind the motor. Positive goes right with red on top.'],grab:['','Turn on the magnet.'],drop:['','Turn it off.'],
    menu:['','Wait for a file number on the shelf.'],open:['','Start the file chosen on the shelf.'],end:['','Stop here.']
  };
  const codes=Object.keys(verbs),ports=['at','mail','goal','on','held','gear','hour','minute','page'];
  const names=['Start','Letter bird','Rain','Pond','Draw','Music','Tally','Little moon'];
  // These text files double as the examples in the editor. There are no
  // native game actions hidden behind the buttons.
  const disks={
    start:`say Spool
tape
menu
open`,
    bird:`grab
move -5
drop`,
    rain:`set x 3
set s 0
:again
dice a 8
set b 0
:fall
wipe
stamp a b 2
point x 7
show s
key k
if k = 1 left
if k = 4 right
go next
:left
sub x 1
go next
:right
add x 1
:next
mod x 8
add b 1
if b < 7 fall
wipe
point x 7
stamp a 7 2
if x != a miss
note s
add s 1
show s
if s >= 6 garden
go again
:miss
say One got away
end
:garden
say All six grew
set x 0
:grow
stamp x 6 1
stamp x 5 3
note x
wait 1
add x 1
if x < 8 grow
end`,
    pond:`set x 3
set y 3
do ripple
set x 5
set y 5
do ripple
set x 0
set y 0
:walk
point x y
key k
if k = 5 tap
do step
go walk
:tap
do ripple
add s 1
show s
set i 0
:check
set a i
mod a 8
set b i
div b 8
peek c a b
if c != 0 walk
add i 1
if i < 64 check
point -1 -1
note 12
say Still water
end
:ripple
flip x y
set a x
add a 1
flip a y
sub a 2
flip a y
set b y
add b 1
flip x b
sub b 2
flip x b
note 5
back`,
    draw:`load 0
:walk
point x y
key k
if k = 5 ink
do step
go walk
:ink
peek a x y
add a 1
mod a 4
stamp x y a
save 0
go walk`,
    music:`load 1
:walk
point x 3
key k
if k = 5 play
if k = 2 mark
if k = 3 mark
do step
go walk
:mark
flip x 3
save 1
go walk
:play
set a 0
:song
point a 3
peek b a 3
if b = 0 rest
note a
:rest
wait 2
add a 1
if a < 8 song
go walk`,
    tally:`:count
show a
key k
if k = 4 plus
if k = 3 less
if k = 2 more
if k = 5 zero
sub a 1
go count
:plus
add a 1
go count
:more
add a 10
go count
:less
sub a 10
go count
:zero
set a 0
go count`,
    new:`say One small moon
stamp 3 2 2
note 4
end`
  };
  const stepWord=`
:step
if k = 1 west
if k = 2 north
if k = 3 south
add x 1
back
:west
sub x 1
back
:north
sub y 1
back
:south
add y 1
back`;
  for(const k of ['pond','draw','music'])disks[k]+=stepWord;
  const tips={
    rain:'Catch six seeds. Each tap advances the rain. Left and right slide the pot one square. Round stays put. The edges join.',
    pond:'Quiet the pond. Move the ring, then press round to flip that lamp and the four next to it. The ripples can overlap.',
    draw:'Arrows move the ring. Round changes the ink. The desk keeps your picture on page 0.',
    music:'Left and right pick a beat. Up or down punches a hole. Round plays the eight beats on page 1.',
    tally:'Count anything. Left and right change by one, up and down by ten. Round starts again at zero.',
    new:'Try changing the two numbers after stamp. The top left corner is 0 0.'
  };
  const files=Object.keys(disks);
  // Day numbers are independent of daylight saving and clock previews.
  function day(t){return Math.floor(Date.UTC(t.year,t.month,t.day)/86400000);}
  const route=()=>({frame:0,shape:0,spool:1,polarity:1});
  const card=(kid,i)=>({name:names[i],src:i===0?disks.start.replace('Spool',kid+' · Spool'):disks[files[i]]});
  function board(kid){
    return {color:Math.max(0,people.indexOf(kid))%3,speed:1,rom:0,keys:[1,2,3,4,5],
      files:Object.fromEntries(files.map((f,i)=>[f,card(kid,i)])),pages:{},best:{}};
  }
  const mod=(n,d)=>((n%d)+d)%d;
  const num=v=>Math.max(-9999,Math.min(9999,Math.trunc(v)));
  const limit=140,maxChars=2400;
  function compile(src){
    const rom=[],labels=new Map(),lines=src.split(/\r?\n/),bad=(line,msg)=>({line,msg,rom});
    if(src.length>maxChars||lines.length>limit)return bad(1,'One card holds '+maxChars+' letters on '+limit+' lines. Split this one in two.');
    for(const [n,text] of lines.entries()){
      const line=n+1,raw=text.trim();
      if(!raw||raw.startsWith('#'))continue;
      if(raw[0]===':'){
        const name=raw.slice(1).toLowerCase();
        if(!/^[a-z][a-z0-9_]{0,15}$/.test(name))return bad(line,'Start a label with a letter. Keep it under 17 characters, without spaces.');
        if(labels.has(name))return bad(line,'There are two places called '+name+'. Give one a new name.');
        labels.set(name,rom.length);continue;
      }
      const [op,...args]=raw.toLowerCase().split(/\s+/);
      if(!Object.hasOwn(verbs,op))return bad(line,'I don’t know “'+op.slice(0,24)+'”. Try a word on the instruction card.');
      const shape=verbs[op][0];
      if(shape==='*'){args.length=0;args.push(raw.slice(3).trim().slice(0,80));}
      if(args.length!==shape.length)return bad(line,op+' takes '+shape.length+' more word'+(shape.length===1?'':'s')+'. '+verbs[op][1]);
      for(const [i,a] of args.entries()){
        if(shape[i]==='r'&&!/^[a-z]$/.test(a))return bad(line,'Use a letter a–z for a drawer. Try “'+op+' x”.');
        if(shape[i]==='v'&&!/^[a-z]$|^-?\d{1,4}$/.test(a)&&!ports.includes(a))
          return bad(line,'“'+a.slice(0,24)+'” must be a number, a letter a–z, or a port like goal.');
        if(shape[i]==='c'&&!['=','!=','>','<','>=','<='].includes(a))return bad(line,'Compare two numbers with =, !=, >, <, >= or <=.');
      }
      rom.push({code:codes.indexOf(op),args,line,raw});
    }
    if(!rom.length)return bad(1,'An empty card. Try “stamp 2 3 1”.');
    for(const row of rom){
      const n=verbs[codes[row.code]][0].indexOf('l');
      if(n===-1)continue;
      if(!labels.has(row.args[n]))return bad(row.line,'No :'+row.args[n].slice(0,24)+' label on this card.');
      row.args[n]=labels.get(row.args[n]);
    }
    return {rom};
  }
  function carriage(source=0,target=5,gear=1){
    return {at:0,mail:source,goal:target,gear,held:0,on:0,delivered:false,marks:[0]};
  }
  function act(w,op,dir=0){
    if(op==='move'){
      const n=w.at+dir*w.gear;
      if(n<0||n>6)return n<0?'Stopped at the left post.':'Stopped at the right post.';
      w.at=n;w.marks.push(n);
      if(w.marks.length>24)w.marks.shift();
      if(w.held)w.mail=n;
    }else if(op==='grab'){
      w.on=1;
      if(w.at===w.mail)w.held=1;
    }else if(op==='drop'){
      w.on=0;w.delivered=!!w.held&&w.at===w.goal;w.held=0;
    }
    return '';
  }
  function make(src,options={}){
    const p=compile(src),rom=p.rom,regs={},stack=[],bits=Array(64).fill(0),pages={...options.pages};
    const m={rom,regs,bits,pages,x:-1,y:-1,number:null,pc:0,stopped:false,line:1,error:'',phrase:'',waiting:'',launch:false,
      steps:0,car:options.car||null,motor:0,sound:null,page:0,pause:0};
    function fault(message,line=m.line){
      m.line=line;m.error=message;m.stopped=true;
    }
    if(p.msg)fault(p.msg,p.line);
    function value(t){
      if(typeof t==='number'||/^-?\d+$/.test(t))return +t;
      if(t==='hour')return Math.floor((options.time||0)/60);
      if(t==='minute')return (options.time||0)%60;
      if(t==='page')return m.page;
      return m.car?.[t]??regs[t]??0;
    }
    const pos=(x,y)=>mod(x,8)+mod(y,8)*8;
    function load(s){
      for(let i=0;i<64;i++)bits[i]=mod(Number(s?.[i])||0,4);
    }
    function tick(key=0){
      if(m.stopped||m.waiting)return;
      m.sound=null;m.pause=0;
      if(!m.motor&&m.pc>=rom.length){m.stopped=true;return;}
      if(++m.steps>100000)return fault('The motor is getting warm. Restart, or put a key inside your loop.');
      const row=rom[m.pc],op=codes[row.code],[a,b,c,d]=row.args;
      m.line=row.line;
      const x=op==='say'?0:value(a),y=value(b),z=value(c);
      m.pc++;
      switch(op){
        case 'set':regs[a]=y;break;
        case 'add':regs[a]=num(x+y);break;
        case 'sub':regs[a]=num(x-y);break;
        case 'mul':regs[a]=num(x*y);break;
        case 'div':if(!y)return fault('Can’t divide by zero.');regs[a]=num(x/y);break;
        case 'mod':if(y<1)return fault('Wrap around a positive number.');regs[a]=mod(x,y);break;
        case 'dice':if(y<1)return fault('How many sides? Try dice a 6.');regs[a]=Math.floor(Math.random()*y);break;
        case 'go':m.pc=a;break;
        case 'if':if(({'=':x===z,'!=':x!==z,'>':x>z,'<':x<z,'>=':x>=z,'<=':x<=z})[b])m.pc=d;break;
        case 'do':if(stack.length===16)return fault('Sixteen calls deep. Is a word calling itself?');stack.push(m.pc);m.pc=a;break;
        case 'back':if(!stack.length)return fault('No call to return to.');m.pc=stack.pop();break;
        case 'key':
          if(!key){m.waiting='key';m.pc--;return;}
          regs[a]=key;m.steps=0;break;
        case 'wipe':bits.fill(0);break;
        case 'stamp':bits[pos(x,y)]=mod(z,4);break;
        case 'flip':bits[pos(x,y)]=bits[pos(x,y)]?0:1;break;
        case 'peek':regs[a]=bits[pos(y,z)];break;
        case 'point':m.x=x===-1&&y===-1?-1:mod(x,8);m.y=mod(y,8);break;
        case 'tape':load(options.tape);break;
        case 'load':load(pages[mod(x,4)]);break;
        case 'save':pages[mod(x,4)]=bits.join('');m.dirty=true;break;
        case 'say':m.phrase=a;break;
        case 'show':m.number=x;break;
        case 'note':m.sound=mod(x,16);m.pause=1;break;
        case 'wait':m.pause=Math.min(32,Math.max(1,x));break;
        case 'move':
        case 'grab':
        case 'drop':{
          if(!m.car)return fault('The cable is unplugged. Fit this disk in the workshop.');
          if(op==='move'){
            if(!m.motor)m.motor=x;
            if(!m.motor)break;
            const dir=Math.sign(m.motor);
            m.motor-=dir;
            if(m.motor)m.pc--;
            const e=act(m.car,op,dir);
            if(e)return fault(e);
          }else act(m.car,op);
          if(m.car.delivered)m.stopped=true;
          m.pause=2;
          break;
        }
        case 'menu':m.waiting='menu';break;
        case 'open':
          if(!m.page)return fault('Which file? Put menu before open.');
          m.launch=true;m.stopped=true;break;
        case 'end':m.stopped=true;break;
      }
    }
    function next(button=0,single=false){
      if(m.stopped)return;
      if(m.waiting&&!button)return;
      if(m.waiting==='menu')m.page=button;
      m.waiting='';
      // Bound a burst even when student code jumps back to its own label.
      for(let i=0;i<1024;i++){
        tick(button);button=0;
        if(m.waiting||m.stopped||m.pause||single)return;
      }
      fault('A loop with no pause. Try a key, a wait or an end before the jump.');
    }
    m.next=next;
    return m;
  }
  return {verbs,codes,ports,people,names,disks,files,tips,limit,maxChars,board,route,day,card,compile,make,carriage,act};
})();
