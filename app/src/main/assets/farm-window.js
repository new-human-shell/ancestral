/* The Window Between Pages. Each physical exercise has a tiny reversible
   model. A hint searches forward from the player's actual position.
   The only saved part of a model is the list of actions the player took. */
'use strict';
window.FarmWindow=(()=>{
  const {chapters,signs,words}=FarmWindowStory;
  const dirs=['North','East','South','West'],arrows=['↑','→','↓','←'],delta=[-6,1,6,-1];
  const same=(a,b)=>a.join()===b.join();
  const count=n=>Array.from({length:n},(_,i)=>i);
  const turn=(path,i,by=1,len=3)=>path.map((k,j)=>j!==i?k:(k+by+len)%len);
  const unique=items=>Array.from(new Set(items));
  const code=i=>String.fromCharCode(65+i%6)+(Math.floor(i/6)+1);
  function sky(j,star){
    const aim=j?[1,4]:[4,2],dials=j?[[1,-1],[2,1]]:[[1,1],[0,2]];
    return {
      initial:j?[4,3]:[0,1],actions:['Turn the day','Turn the night'],
      step:(s,i)=>s.map((v,k)=>(v+(star?7-dials[i][k]:dials[i][k]))%7),
      won:s=>same(s,aim),
      view(s){
        const dir=v=>v===0?'still':(star?-v:v)>0?'→ '+Math.abs(v):'← '+Math.abs(v);
        const objects=j?['Date','Feast']:['Dawn','Bird'];
        return {title:j?'The boy’s calendar':'The slit of light',lead:'Line up the two lights with their gold frames. They wrap around at the ends.',
          note:objects.map((name,i)=>name+'   '+(s[i]+1)+' / '+(aim[i]+1)).join('   ·   '),
          small:dials.map(pair=>pair.map(dir).join('  |  ')),cols:2,pic:{aim},
          hint:'The numbers give current place and target. Each button shows how far the upper and lower lights move. '+(star?'You fixed a star, so the marks on the house move left.':'The frame stays put while the sky goes past.')};
      }
    };
  }
  function cloth(j){
    return {
      initial:j?[1,1,1]:[2,0,1],actions:['Top edge','Middle','Bottom edge'],
      step:(s,i)=>s.map((v,k)=>(v+(k===i?1:k===(i+1)%3?(j?2:1):0))%3),
      won:s=>s.every(v=>v===0),
      view:s=>({
        title:j?'By the water':'In the dye house',
        lead:'Bring every little star into a pale diamond. Each shuttle moves a strip and the one below it. The last is tied to the first.',
        note:'Lined up   '+s.filter(k=>!k).length+' / 3',
        small:s.map(v=>v?'→ '+(3-v)+' to fit':'In place'),cols:3,
        hit:(x,y)=>y>=12&&y<99?Math.floor((y-12)/29):null,
        hint:j?'Each pull takes one strip right and the next left. The bottom pull also moves the top.':'Both strips move right. Every third pull brings that pair back.'
      })
    };
  }

  // The token at p faces an ordinary square, a wall, a threshold or a
  // bundle. An unpushable bundle blocks a move. On the threshold pages the
  // traveler can unfold the other bank without leaving their square.
  const freight=[
    ['.x...x','..x...','A.b.G.','....x.','..G.b.'],
    ['...G.x','..b...','x...b.','....G.','.A.x..']
  ];
  const gates=[
    [['A.x..G','..x.x.','.xx...','...xx.','x.x...'],['.x..x.','...x..','.....x','.x..x.','...xx.']],
    [['..xx.G','...xxx','xx..x.','.xx.x.','A...x.'],['..x...','.xx.x.','.....x','x.x...','...x..']]
  ];
  function route(j,flip){
    const pages=flip?gates[j].map(m=>m.join('')):[freight[j].join('')],base=pages[0],goals=count(30).filter(i=>base[i]==='G');
    const open=(p,b)=>p>=0&&p<30&&pages[b][p]!=='x';
    const onMap=(p,d)=>d%2===0||(d===1?p%6<5:p%6>0);
    return {
      initial:[base.indexOf('A'),0,...count(30).filter(i=>base[i]==='b')],
      actions:[...arrows,...(flip?['⇄']:[])],compass:true,
      step(s,i){
        const [p,b,...loads]=s;
        if(i===4)return open(p,1-b)?[p,1-b]:null;
        const v=p+delta[i];
        if(!open(v,b)||!onMap(p,i))return null;
        if(loads.includes(v)){
          const dest=v+delta[i];
          if(!open(dest,b)||!onMap(v,i)||loads.includes(dest))return null;
          loads[loads.indexOf(v)]=dest;
        }
        return [v,b,...loads.sort((a,b)=>a-b)];
      },
      won:s=>flip?s[0]===goals[0]:goals.every(k=>s.slice(2).includes(k)),
      view(s){
        const [p,b,...loads]=s;
        const names=['Near bank','Far bank'];
        return {title:flip?(j?'Dry ground':'The path out'):(j?'Gifts at the tent':'Before dusk'),
          lead:flip?'Reach the lamp. Unfold the other bank to pass through gaps. The bank changes under your feet.':
            'Push the two '+(j?'bales of wool':'piles of bricks')+' onto the gold mats. Step into a load to push it one square.',
          note:'You   '+code(p)+'   ·   '+(flip?names[b]+'   ·   Lamp '+code(goals[0]):
            'Loads '+loads.map(code).join(', ')+'   ·   Mats '+goals.map(code).join(', ')),
          small:flip?[...dirs,'Swap']:dirs,cols:flip?5:4,
          pic:{pages,goals},hit:(x,y)=>{
            const at=Math.floor((x-16)/24)+Math.floor((y-9)/18)*6;
            if(at===p&&flip)return 4;
            return delta.indexOf(at-p);
          },
          hint:flip?'Cross where there’s open ground on both pages. On this little map the corners are A1 and F5.':
            'You can push, never pull. If you put a load in a corner, take back the last few steps. Tap the square beside you or use the arrows.'};
      }
    };
  }
  function call(j){
    const label=j?['Footsteps','A flame','The voice','Silence']:['Wall','Hilltop','Grapes','Stream'];
    const order=j?[1,2,0,3]:[3,1,2,0];
    const report=j?['“The lamp was already lit when someone called.”','“I got out of bed when I heard the voice. The silence came after I crossed the floor.”']:
      ['“From the hill I could see the stream we’d just crossed.”','“We came down the slope, cut the grapes, then had to turn back at the wall.”'];
    return {
      initial:[],actions:label,
      step:(s,i)=>s.includes(i)||s.length===4?null:[...s,i],
      won:s=>same(s,order),
      help:s=>s.some((v,i)=>v!==order[i])?-1:order[s.length],
      view:s=>({
        title:j?'Two rooms':'Two reports',lead:report.join('\n'),
        note:s.length?s.map(i=>label[i]).join(' → '):'Put all four in order, earliest first.',
        small:label.map((v,i)=>s.includes(i)?'✓ '+(s.indexOf(i)+1):''),cols:2,
        hit:(x,y)=>y>=24&&y<=81?Math.floor((x-4)/42):null,
        hint:'The words are testimony from the people on our page. Try to make one strip of four pictures that both descriptions allow.'
      })
    };
  }
  // Pipe openings are N E S W. A turn closes the old junction, rotates
  // clockwise, and floods only the pipes actually connected to the jar.
  const bits=[1,2,4,8],opposite=[4,8,1,2];
  const wheel=n=>((n<<1)&15)|(n>>3);
  function waterway(s){
    const wet=s[0]&8?[0]:[];
    for(const p of wet)for(let d=0;d<4;d++)if(s[p]&bits[d]){
      const v=p+[-3,1,3,-1][d];
      if(d%2&&Math.floor(v/3)!==Math.floor(p/3))continue;
      if(s[v]&opposite[d]&&!wet.includes(v))wet.push(v);
    }
    return wet;
  }
  function water(j){
    const target=j?[10,10,12,6,10,9,3,10,10]:[12,6,12,3,9,5,0,0,3];
    const spins=j?[1,1,2,3,0,2,1,1,0]:[3,2,1,0,2,1,0,0,0];
    return {
      initial:target.map((v,i)=>count(spins[i]).reduce(wheel,v)),actions:count(9).map(i=>String(i+1)),
      step:(s,i)=>!s[i]?null:s.map((v,k)=>k===i?wheel(v):v),
      won:s=>waterway(s).includes(8)&&!!(s[8]&2)&&waterway(s).length===target.filter(Boolean).length,
      help:s=>s.findIndex((v,i)=>v!==target[i]),
      view:s=>{
        const wet=waterway(s);
        return {title:j?'Along the margin':'A jar in the shade',lead:'Turn each channel clockwise. Carry water from the upper left through every open square to the lower right.',
          note:'Water in '+wet.length+' / '+target.filter(Boolean).length+' channels',cols:3,
          small:s.map(v=>bits.map((k,d)=>k&v?arrows[d]:'').join('')||'Stone'),pic:{wet},
          hit:(x,y)=>x<43||x>=133||y<8||y>=98?null:Math.floor((x-43)/30)+3*Math.floor((y-8)/30),
          hint:'Each number turns its own stretch of the channel. The arrows show its openings. Blue squares have water in them.'};
      }
    };
  }
  function paper(j){
    const patterns=j?[
      '000010000','011111110','010000010',
      '001111100','000001000','000010000',
      '111111111','000010000','000110000'
    ]:[
      '000010000','000001000','111111111',
      '001000100','000101000','000010000',
      '000101000','001000100','110000011'
    ];
    return {
      initial:j?[3,3,3]:[1,3,1],actions:['Top','Middle','Bottom'],
      step:(s,i)=>s.map((v,k)=>(v+(i===k?1:j&&(k===(i+1)%3)?2:0))%4),
      won:s=>s.every(v=>v===0),
      view:s=>({
        title:j?'The torn leaf':'In the wind',lead:'The dark ink has slipped. Slide the three strips to cover the pale strokes of '+(j?'字':'文')+'. They wrap around the table.',
        note:'Aligned   '+s.filter(k=>!k).length+' / 3',pic:{patterns},cols:3,
        small:s.map(v=>['In place','One right','Two left','One left'][v]),
        hit:(x,y)=>y>=10&&y<=91?Math.floor((y-10)/27):null,
        hint:j?'A new thread joins each strip to the next. You can move one strip twice to return its neighbor to the starting position.':'A strip has four possible positions. Keep nudging it to the right to reach the other side.'
      })
    };
  }
  function circle(j){
    const label=j?['Bread','Guest','Water','Clerk','Cloak']:['Brother','River','Cloth','Child','Visitor'];
    const wanted=j?[1,2,0,4,3]:[4,0,1,3,2];
    return {
      initial:j?[2,4,3,0,1]:[1,3,0,2,4],actions:['1 ↔ 2','2 ↔ 3','3 ↔ 4','4 ↔ 5','5 ↔ 1'],
      step(s,i){const q=(i+1)%5;return s.map((v,k)=>i===k?s[q]:k===q?s[i]:v);},
      won:s=>same(s,wanted),
      view:s=>({
        title:j?'At a new table':'Two brothers',
        lead:j?'The guest sits at 1. Clockwise from there, water before bread. Put the cloak between the bread and the clerk. The clerk sits next to the guest.':
          'The visitor waits at 1. Clockwise, his brother is next. Then the river. The child stands between the river and the cloth.',
        note:s.map((v,i)=>(i+1)+' '+label[v]).join('   ·   '),cols:3,pic:{label},
        small:s.map((v,i)=>label[v]+' ↔ '+label[(i+1)%5]),
        hint:'Swap neighboring places until the scene on the glass fits the account. The numbers stay where they are.'
      })
    };
  }

  function instrument(n,j,anchor){
    const games=[sky,cloth,(k)=>route(k,false),(k)=>route(k,true),call,water,paper,circle];
    return games[n](j,anchor==='star');
  }
  function model(game,actions){
    return actions.reduce((s,i)=>game.step(s,i)||s,game.initial);
  }
  function clue(game,state){
    if(game.won(state))return null;
    if(game.help)return game.help(state);
    const seen=new Set([state.join()]),todo=[[state,-1]];
    for(const [s,first] of todo)for(let i=0;i<game.actions.length;i++){
      const next=game.step(s,i);
      if(!next||seen.has(next.join()))continue;
      const head=first===-1?i:first;
      if(game.won(next))return head;
      seen.add(next.join());todo.push([next,head]);
    }
    return -1;
  }
  const invitation=l=>l?.complete?'The window · Notes for later':l?.anchor?'The window · '+(l.done?.length||0)+' of 8 mornings':'The Window Between Pages';

  const start=0,directory=1,pair=2,plate=3,play=4,reading=5,family=6,decision=7,entry=8,
    lexicon=9,gloss=10,letters=11,practice=12,stamp=13,ending=14,future=15,firstNote=16;
  const more=[
    ['今天','Start with 今, for this or now. Add the sky character that also means day.','今天日'],
    ['門口','A door and an opening.','門口入回'],
    ['一起','There’s a little one at the beginning. Listen for the change in tone.','起一家人'],
    ['名字','The label on the family drawing.','名家字文'],
    ['我在家','One person is at home.','我在家人'],
    ['我在田裡','One person is among the crops.','我田裡在水'],
    ['我看見家人','The last two signs are the people at home.','見我聽看家人'],
    ['我看見水田','Start with I see, then name the flooded field.','水見我看聽田'],
    ['我們一起工作','Two people make a promise about work.','們我一起工作家'],
    ['門口有人','Begin with the place. Then there is. Then a single person.','門口有人回'],
    ['我們在家','More than one person this time.','人們我在家'],
    ['我們在門口','We are waiting in the doorway.','口我門家們在'],
    ['今天是我的生日','Today, then 是 for is, then my and birthday.','是今我生日天出的'],
    ['我聽見我的名字','Use 我 twice. First by itself, later with 的.','聽字見的名看我']
  ];
  const postcards=[
    ['我在家','“I was coming to call you in,” says Mei. “Apparently you’re a step ahead of me.”'],
    ['我們在門口','There’s a small commotion in the hall. Four pairs of shoes have arrived at the door at exactly the same time.'],
    ['我看見日出','Mei has put two pencil marks on the glass, one where the sun came up that morning, the other where it came up a year later. The marks nearly touch.'],
    ['我們一起回家','A little ink has bled through the folded note. You can read the word for home from either side.']
  ];
  const badge=(key,title)=>FarmLife.event('pane-'+key,title);
  const later=()=>FarmYears.future();
  const name=c=>later()?'Luna':c.name;
  const art=(c,heading,story,kind,alt,extra={},song='')=>{
    const {l}=c;
    c.scene(heading,story,'fold',{place:'pane',kind,alt,n:l.n||0,j:l.j||0,anchor:l.anchor,
      done:l.done,year:FarmYears.age(),...extra});
    c.add('<span data-score="'+(song||chapters[l.n||0].tune)+'" hidden></span>');
  };
  const show=(l,text)=>l.simple?Array.from(text,ch=>signs[ch]?.[2]||ch).join(''):text;
  function explain(l,plate){
    if(!l.simple)return plate[5];
    if(plate[2]==='看見')return '看 is to look. Add 见 for a result. In the older form 見 you can see a little 目, eye, standing on two legs.';
    if(plate[2]==='聽見')return 'Put 听, listen, in place of 看. 听见 means hear. The traditional form of 听 is 聽. See the ear 耳 on its left?';
    return show(l,plate[5]);
  }
  const chars=(l,text)=>'<span lang="'+(l.simple?'zh-Hans':'zh-Hant')+'" class="wp-ink">'+esc(show(l,text))+'</span>';
  function printing(c){
    c.action('script',c.l.simple?'Use traditional forms':'Use simplified forms',()=>{c.l.simple=!c.l.simple;});
  }
  function learn(l,w){
    if(!l.words.includes(w))l.words.push(w);
  }
  function banner(c,word){
    const [sound,en]=words[word];
    c.add('<div class="wp-print">'+chars(c.l,word)+'<b>'+esc(sound)+'</b><small>'+esc(en)+'</small></div>');
  }
  function primer(c,items){
    c.add('<div class="wp-card">'+unique(Array.from(items)).map(ch=>{
      const [pin,meaning]=signs[ch];
      return '<div>'+chars(c.l,ch)+'<b>'+esc(pin)+'</b><small>'+esc(meaning)+'</small></div>';
    }).join('')+'</div>');
  }
  const side=(l,n=l.n,j=l.j)=>l.pages[n].sides[j];
  const firstMissing=l=>l.pages[l.n].sides.findIndex(s=>!s.learned);
  const leave=c=>c.action('panes','Eight mornings',()=>c.turn(directory));
  function seeWord(c,w){
    c.l.pageBeforeGloss=c.l.stage;c.l.selected=w;c.turn(gloss);
  }
  function wordList(c,list){
    const {l}=c;
    c.add('<div class="wp-words">'+list.map(w=>'<button '+c.bind('find-'+w,()=>seeWord(c,w))+'>'+
      chars(l,w)+'<small>'+esc(words[w][0])+'</small></button>').join('')+'</div>');
  }
  function dictionary(c){
    c.l.pageBeforeLex=c.l.stage;c.turn(lexicon);
  }
  const lookup=c=>c.action('words','My words · '+c.l.words.length,()=>dictionary(c));
  function drawer(c){
    const {l,turn,action:a}=c;
    if(l.stage===gloss){
      const w=l.selected;
      art(c,'A word under glass','', 'cards','An open notebook, inkstone and several red paper squares.',{letters:w.length},'class');
      banner(c,w);primer(c,w);
      const source=chapters.flatMap(ch=>ch.plates).find(q=>q[2]===w);
      if(source)c.note(explain(l,source));
      a('back','Return',()=>turn(l.pageBeforeGloss),true);
      printing(c);return;
    }
    const learned=unique(l.words.flatMap(w=>[...w]));
    art(c,'The ink drawer','Each word remembers both sorts of print. You can switch between them whenever you like.',
      'cards','The notebook tucked under a cup, with a roll of stamps.',{letters:Math.min(6,l.words.length)},'class');
    c.note(l.words.length+' expressions   ·   '+learned.length+' different characters');
    c.grid(c,[['back','Back to the page',()=>turn(l.pageBeforeLex)],['script',l.simple?'Traditional forms':'Simplified forms',()=>{l.simple=!l.simple;}]]);
    if(!l.words.length)c.note('Learn your first word by entering the morning with no number.');
    else wordList(c,l.words);
    if(l.done.length===8)a('letters','Messages by the glass',()=>turn(letters),true);
    leave(c);
  }

  function map(c){
    const {l,s,turn,action:a}=c,n=l.done.length,next=chapters[n];
    const source=s.well?'The glass by the '+s.well+' well is full of writing.':'Mei touches a tiny door in the paper.';
    art(c,'The Window Between Pages',!n?source+' The marks belong to an editor’s copy of We. Look through a pane to find out why a mark turns up twice.':
      n===8?'All eight pieces are back in the window. The kettle has stopped whistling. There’s a place to leave a note just under the sill.':
      'Through the next pane, '+next.frame[0]+' and '+next.frame[1]+'. Your other self has left the kettle on.',
      'map','Eight panes labeled in reading order. The next one fills with morning light.',{next:n},'orange');
    const take=i=>{
      l.n=i;
      if(l.done.includes(i))return turn(entry);
      const p=l.pages[i]??={sides:[{path:[],draft:[]},{path:[],draft:[]}],draft:[]};
      if(p.returnTo!=null){l.j=p.returnSide||0;turn(p.returnTo);}
      else turn(pair);
    };
    if(next)a('next',(l.pages[n]?.returnTo!=null?'Resume · ':'Open · ')+next.title,()=>take(n),true);
    else a('letter',l.complete?'Read the note again':'A note under the sill',()=>turn(l.complete?ending:stamp),true);
    if(n){
      c.add('<details class="bk-help"><summary>Earlier mornings · '+n+' / 8</summary>');
      c.grid(c,chapters.slice(0,n).map((v,i)=>['pane-'+i,(i+1)+' · '+show(l,v.mark)+'   '+v.title,()=>take(i),true,'In the album']),2,'wp-index');
      c.add('</details>');
    }
    c.tapArt(c,(x,y)=>{
      if(x<12||x>164||y<10||y>=88)return;
      const i=Math.floor((x-12)/38)+4*Math.floor((y-10)/39);
      if(i===n)return 'next';
      if(i<n)return 'pane-'+i;
    });
    if(n===8)a('letters','Messages by the glass',()=>turn(letters));
    lookup(c);
    a('anchor',l.anchor==='star'?'Star fixed · change':'House fixed · change',()=>turn(start));
    if(later()&&l.note)a('later','Luna finds a note',()=>turn(future));
    c.hint('Play these mornings in order. Once a pane has a name, you can come back and try either half again. The marks are an editor’s way of finding the old passages. The miniature scenes are our inventions.');
  }
  function choose(c,ch,p){
    const {l,turn,action:a}=c;
    const first=p.first==null;
    art(c,ch.title,first?'On the corner of the window someone has written '+show(l,ch.mark)+'. Which side would you like to look through first?':
      'You have seen '+ch.frame[p.first]+'. The same window looks out on '+ch.frame[1-p.first]+'.',
      'pair','Two unrolled pages, each lit by its own lamp.',{first:p.first});
    primer(c,ch.mark);
    ch.plates.forEach(([date,where],j)=>{
      a('open-'+j,where+' · '+date,()=>{
        p.first??=j;l.j=j;
        turn(p.sides[j].learned?reading:plate);
      },!first&&!p.sides[j].learned);
    });
    leave(c);
  }
  function begin(c,ch,p,sc){
    const {l,turn,action:a}=c,j=l.j,[date,title,w,text]=sc;
    art(c,title,text,'journey',title+' · '+date,{finished:false});
    c.note(date+'   ·   A scene made for the window');
    const q=side(l);
    a('enter',q.path.length?'Resume the work':'Step through',()=>turn(play),true);
    a('flip','Other side of the window',()=>turn(pair));
    leave(c);
  }
  const keys={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3};
  function scene(c,ch,p,sc){
    const {l,turn,action:a,say}=c,q=side(l),game=instrument(l.n,l.j,l.anchor),s=model(game,q.path),
      v=game.view(s),won=game.won(s);
    art(c,v.title,won?'The two halves of the picture settle together. The copyist lifts a little square of paper off the glass.':v.lead,
      'instrument',v.title+'. '+v.note,{state:s,won,...v.pic});
    c.add('<div class="wp-state">'+esc(v.note)+'</div>');
    function activate(i){
      const candidate=game.step(s,i);
      if(!candidate)return say(l.n===4?'That one is already in the strip. Take back one picture or try the next.':
        l.n===5?'That square is solid rock.':'There’s no room that way. Try a different square.');
      q.path.push(i);
    }
    if(!won){
      c.grid(c,game.actions.map((title,i)=>['move-'+i,title,()=>activate(i),l.n===4?s.includes(i):null,v.small?.[i]]),
        v.cols,'wp-actions '+(game.compass?'wp-arrows':''));
      if(v.hit)c.mount((root,perform)=>{
        const canvas=root.querySelector('.bk-scene');canvas.classList.add('fold-touch');
        canvas.onclick=e=>{
          const b=canvas.getBoundingClientRect(),i=v.hit((e.clientX-b.left)*176/b.width,(e.clientY-b.top)*104/b.height);
          if(Number.isInteger(i)&&i>=0&&i<game.actions.length)perform('move-'+i);
        };
        if(game.compass)root.addEventListener('keydown',e=>{
          if(e.metaKey||e.ctrlKey||e.altKey||keys[e.key]==null)return;
          e.stopImmediatePropagation();e.preventDefault();perform('move-'+keys[e.key]);
        },true);
      });
      a('hint','A hand from Mei',()=>{
        const help=clue(game,s);
        if(help===-1){
          if(q.path.length)q.path.pop();
          return say('Mei takes the last move back. “We need a little more room.”');
        }
        activate(help);q.assists=(q.assists||0)+1;
        say('Mei tries '+game.actions[help]+(game.compass?' · '+v.small[help]:'')+'.');
      });
    }else a('read','Look at the mark',()=>turn(reading),true);
    if(q.path.length){
      a('undo','Undo',()=>q.path.pop());a('start','From the beginning',()=>{q.path=[];});
    }
    a('other','Read the scene again',()=>turn(plate));leave(c);
    c.hint(v.hint+' “A hand from Mei” makes one move. Ask her as often as you like.');
  }

  // Compose a message by placing characters. Any stamp can be reused.
  // An extra reading may look quite sensible in another context. The check
  // only compares it to the particular note this reader asked us to write.
  function compose(c,q,word,options,success,hard=false){
    const {l,action:a,say}=c,draft=q.draft??=[];
    const bag=unique([...word,...options].filter(g=>signs[g]));
    const ordered=bag.map((v,i)=>[v,FarmArt.noise(v.charCodeAt(0),word.length+i)]).sort((a,b)=>a[1]-b[1]).map(pair=>pair[0]);
    if(ordered.join('').startsWith(word))ordered.push(ordered.shift());
    const wrong=draft.findIndex((v,i)=>word[i]!==v);
    const submit=()=>{
      if(wrong!==-1){
        const g=draft[wrong];
        return say('Place '+(wrong+1)+' has '+show(l,g)+' ('+signs[g][1]+'). Try the stamp for “'+signs[word[wrong]][1]+'”.');
      }
      if(draft.length!==word.length)return say('The first '+draft.length+' fit. '+(word.length-draft.length)+' more to go.');
      learn(l,word);success();
    };
    c.add('<div class="wp-paper" lang="'+(l.simple?'zh-Hans':'zh-Hant')+'">'+count(word.length).map(i=>
      '<i'+(wrong===i?' class="wp-error"':'')+'>'+esc(show(l,draft[i]||'·'))+'</i>').join('')+'</div>');
    c.add('<div class="wp-stamps">'+ordered.map((g,i)=>{
      const [pin,en]=signs[g];
      return '<button '+c.bind('ink-'+i,()=>{
        if(draft.length>=word.length)return say('The strip is full. Lift the last stamp or press it onto the glass.');
        draft.push(g);
      })+' data-hanzi="'+esc(g)+'">'+chars(l,g)+'<b>'+esc(pin)+'</b>'+(!hard||q.guide?'<small>'+esc(en)+'</small>':'')+'</button>';
    }).join('')+'</div>');
    if(hard)a('guide',q.guide?'Hide meanings':'Show meanings',()=>{q.guide=!q.guide;});
    a('undo','Lift one',()=>draft.pop());
    a('help','The next mark',()=>{
      if(wrong!==-1)draft.length=wrong;
      if(draft.length===word.length)return submit();
      const g=word[draft.length];draft.push(g);q.help=(q.help||0)+1;
      say(show(l,g)+' · '+signs[g][0]+' · '+signs[g][1]);
    });
    a('stamp','Press the strip',submit,true);
  }
  function readingRoom(c,ch,p,sc){
    const {l,turn,action:a}=c,[date,title,w,,end]=sc,q=side(l),lesson=explain(l,sc);
    art(c,title,end,'journey',title+' · '+date,{finished:true});
    if(q.learned){
      banner(c,w);c.note(lesson);
      const other=firstMissing(l);
      if(p.answer!=null)a('return','Back to the album',()=>turn(entry),true);
      else a('next',other===-1?'At the family table':'Turn the glass over',()=>{
        if(other===-1)return turn(family);
        l.j=other;turn(plate);
      },true);
      a('replay','Try the scene again',()=>{q.path=[];turn(plate);});
      printing(c);leave(c);return;
    }
    c.note(lesson);
    c.note('Print “'+words[w][1]+'”   ·   '+words[w][0]);
    const spare=['人生','出人','田日','人口','耳目','口門','工人','日文'][l.n];
    compose(c,q,w,spare,()=>{q.learned=true;q.draft=[];});
    printing(c);leave(c);
  }

  function threads(c,n){
    const {l,s}=c,prior=l.pages[n-1],before=prior&&chapters[n-1].echo[prior.answer];
    const coast=FarmLife.get('coast',{}).trips?.find(q=>q.word),gift=s.paths.we?.recipe;
    const tie=[
      s.paths.radical?.missed?'There are still '+s.paths.radical.missed+' old circles of tea on the sill. One for every time you went back to sleep.':'',
      s.vessel?'Sewn in the collar, a little picture of '+s.vessel+'.':'',
      s.op?'“'+s.op+'” is written on a scrap by the stairs in the small office.':'',
      s.bell?'When you touch the doorbell it says “'+s.bell+'”.':'',
      s.frames?.length===2?'Someone has left both of the old glass plates on the sill. You can see the lantern on each.':'',
      s.well?'The water came from the well the copyist called '+s.well+'.':'',
      coast?'The oldest scrap came from a book in the red car. In one margin someone has written “'+coast.word+'” in pencil.':'',
      gift?'There is a bowl of lentils made from a recipe that survived two tellings of a well.':''
    ][n];
    const lighting=l.anchor==='star'?'The star keeps its place.':'The frame holds still.';
    return tie||(before?'On the table, '+before+'.':lighting);
  }
  function familyTable(c,ch,p){
    const {l,turn}=c;
    const story=ch.family[l.anchor==='house'?0:1];
    art(c,'At the east window',story,'family','The family at the window. A square of light falls on the table.',{time:l.n,decision:p.answer});
    if(l.stage===family){
      c.note(show(l,ch.request));
      const spare=['日出','生人','地門','出入','聽見','人地','服聽','有作'][l.n];
      compose(c,p,ch.task,spare,()=>{p.printed=true;turn(decision);},true);
      lookup(c);printing(c);leave(c);return;
    }
    banner(c,ch.task);
    c.note(ch.result);
    c.note(ch.both[p.first]);
    ch.answers.forEach(([line],i)=>c.action('answer-'+i,line,()=>{
      p.answer=i;p.reader=name(c);p.age=FarmYears.age();p.time=l.anchor;
      if(!l.done.includes(l.n)){
        l.done.push(l.n);
        badge('morning-'+l.n,'A morning in the glass. '+ch.task+'  ·  '+words[ch.task][1]);
      }
      turn(entry);
    }));
  }
  function album(c,ch,p){
    const {l,turn,action:a}=c;
    art(c,ch.title,ch.answers[p.answer][1],'family','A morning kept on the other side of the glass.',{decision:p.answer,anchor:p.time});
    c.note(threads(c,l.n));
    wordList(c,[...ch.plates.map(q=>q[2]),ch.task]);
    const first=p.first;
    c.note('The first thing you looked for was '+ch.frame[first]+'. The other side showed '+ch.frame[1-first]+'.');
    if(l.n+1===l.done.length){
      if(l.done.length===8)a('write',l.complete?'The note under the sill':'Leave a note',()=>turn(l.complete?ending:stamp),true);
      else a('continue','Next morning',()=>{
        const n=l.done.length;
        l.pages[n]??={sides:[{path:[],draft:[]},{path:[],draft:[]}],draft:[]};
        l.n=n;l.j=l.pages[n].returnSide||0;turn(l.pages[n].returnTo??pair);
      },true);
    }
    ch.plates.forEach((sc,j)=>a('seen-'+j,sc[1],()=>{l.j=j;turn(reading);}));
    leave(c);
  }
  function messages(c){
    const {l,turn,action:a}=c,q=l.challenges??={};
    const t=more.filter(([w])=>q[w]?.posted).length;
    if(l.stage===letters){
      art(c,'Messages by the glass',t===more.length?
        'Ramya has to move the toaster. A little more daylight comes through every time somebody takes down a note to read it.':
        'Somebody’s been making new sentences out of the old stamps. The only new ones you’ll need are 今, 天 and 是.',
        'cards','A long series of small squares folded in half on the table.',{letters:Math.min(t,6)},'class');
      c.note(t+' / '+more.length+' on the window. Reuse any stamp as many times as you need.');
      c.grid(c,more.map(([w],i)=>['message-'+i,words[w][1],()=>{
        l.challenge=i;q[w]??={draft:[]};turn(practice);
      },!!q[w]?.posted,q[w]?.posted?show(l,w):'Write']),2,'wp-index');
      lookup(c);leave(c);return;
    }
    const [w,advice,deck]=more[l.challenge],sheet=q[w];
    art(c,'At the kitchen press',sheet.posted?'The new sentence goes on the glass. From outside the kitchen it seems to be a notice written for birds.':
      'Print “'+words[w][1]+'”','cards','A few squares of paper and the little seals.',{letters:w.length},'class');
    if(sheet.posted&&!sheet.again){
      banner(c,w);primer(c,w);
      const next=more.findIndex(([v])=>!q[v]?.posted);
      if(next!==-1)a('next','Another message',()=>{l.challenge=next;q[more[next][0]]??={draft:[]};},true);
      a('again','From memory',()=>{sheet.again=true;sheet.draft=[];sheet.guide=false;});
    }else{
      c.note(show(l,advice));
      compose(c,sheet,w,deck,()=>{
        sheet.posted=true;sheet.again=false;
        if(more.every(([word])=>q[word]?.posted))badge('press','Fourteen messages from a little box of stamps.');
      },true);
    }
    a('back','All messages',()=>turn(letters));
    printing(c);leave(c);
  }

  // The note on the sill is separate from the message under Mathematics'
  // chair. Writing a reply never edits the first person's handwriting.
  function keep(c){
    const {l,s,action:a,turn}=c;
    if(l.stage===stamp){
      art(c,'Under the blue cup','Ramya uncovers a long thin gap between the boards.\n\n“No one is ever going to look there.”\n\n“That’s what I thought,” says Mei. She takes out an old spoon, two buttons, and her library card.',
        'family','The breakfast things have been cleared away to make room for paper.',{n:7},'letter');
      c.note('Leave a paper strip for whoever comes to this window years from now.');
      postcards.forEach(([w],i)=>a('card-'+i,show(l,w)+'   ·   '+words[w][1],()=>{l.post=i;turn(firstNote);}));
      leave(c);return;
    }
    if(l.stage===firstNote){
      const w=postcards[l.post][0];
      art(c,'Fold it in half','The writing will be quite small. The back of the paper is still blank.',
        'cards','A note tucked under the edge of a cup.',{letters:w.length},'letter');
      banner(c,w);
      c.input('paneLine','Add a line for later, if you like',160,'write');
      c.note('This stays in your local story save.');
      a('write','Tuck the paper under the sill',()=>{
        if(l.complete)return turn(ending);
        learn(l,w);l.note={w,by:name(c),age:FarmYears.age(),line:s.paneLine?.trim()||''};
        l.complete=true;
        badge('note','A folded note under the east window.');
        turn(ending);
      },true);
      a('back','Choose another strip',()=>turn(stamp));
      return;
    }
    const note=l.note,adult=later(),discovered=adult&&note.age<28;
    const found=discovered?'Luna knows exactly which board it is. What surprises her is the paper. As a child she thought somebody had hidden a little piece of the sky here.':
      'Once the paper has disappeared, the whole kitchen is again a perfectly ordinary kitchen. Mathematics would like a cup of tea. Reader puts the water on.';
    const a1=l.pages[1].answer,a6=l.pages[6].answer;
    const trace=chapters[1].echo[a1],memory=chapters[6].echo[a6];
    if(l.stage===future){
      art(c,'A chair pulled up','From far down inside the join between two boards Luna fishes out a child’s drawing. There is '+memory+'. She turns it over.',
        'future','The same window many years later. Luna sits with an old drawing and a note.',{n:7},'letter');
      banner(c,note.w);
      c.note(note.by+(note.line?'   “'+note.line+'”':'')+'   ·   '+(note.age<28?'When Luna was '+note.age:'Another visit'));
      if(!l.reply){
        c.input('paneReply','Leave a reply, if you like',160,'reply');
        a('reply','Slide it back',()=>{
          l.reply=s.paneReply?.trim()||'I still know how to read this.';
          badge('reply','There is a second hand on the back of the note at the window.');
        },true);
      }else c.note('Luna   “'+l.reply+'”\n\nThe two pieces of paper fit into the same narrow space.');
      a('again','Leave the window open',()=>turn(ending));leave(c);return;
    }
    art(c,discovered?'Luna at the window':'The person in the trees',found,
      discovered?'future':'family','A last look at a window full of words.',{n:7,decision:l.pages[7].answer,final:true},'letter');
    banner(c,note.w);
    if(note.line)c.note(note.by+'   “'+note.line+'”');
    c.note(discovered?'A sleeve is caught on a nail. There’s '+trace+'.':postcards[l.post][1]);
    if(l.reply)c.note('Luna   “'+l.reply+'”');
    if(adult)a('later','Look between the boards',()=>turn(future),true);
    else if(note.age<28)c.note('Try this window again when Luna is twenty-eight.');
    a('messages','Messages by the glass',()=>turn(letters),!adult);
    lookup(c);leave(c);
    a('home','Mathematics is waiting',()=>c.goLeaf('home'));
  }
  function read(c){
    const {s,l,action:a,turn}=c;
    l.pages??={};l.done??=[];l.words??=[];
    if(l.stage===start){
      art(c,'The Window Between Pages',s.frame?'The east window is right where you left it. Mei breathes on the glass and writes a single 日 in the mist. “Tell me when you see the sun.”':
        'The house has acquired a window. Mei brings tea. Ramya brings a screwdriver. Luna has brought the sun, on a piece of yellow paper.',
        'family','Family at the east window. The first light is coming in.',{anchor:s.frame||'house',n:0},'orange');
      c.note('Pick one thing to hold still as we read. The other will move past it on the glass.');
      const chooseFrame=anchor=>{l.anchor=anchor;turn(directory);};
      a('house','Hold the house still',()=>chooseFrame('house'),s.frame!=='star');
      a('star','Hold a star still',()=>chooseFrame('star'),s.frame==='star');
      printing(c);
      c.hint('The marks come from an editor’s index for We · The Nameless. The little pictures and the household stories in the window are imagined. You can get help at any step.');
      return;
    }
    if(l.stage===directory)return map(c);
    if(l.stage===lexicon||l.stage===gloss)return drawer(c);
    if(l.stage===letters||l.stage===practice)return messages(c);
    if([stamp,firstNote,ending,future].includes(l.stage))return keep(c);
    const p=l.pages[l.n],ch=chapters[l.n],sc=ch.plates[l.j||0];
    if(l.stage!==entry){p.returnTo=l.stage;p.returnSide=l.j;}
    switch(l.stage){
      case pair:return choose(c,ch,p);
      case plate:return begin(c,ch,p,sc);
      case play:return scene(c,ch,p,sc);
      case reading:return readingRoom(c,ch,p,sc);
      case family:case decision:return familyTable(c,ch,p);
      case entry:return album(c,ch,p);
    }
  }
  function open(){
    const books=FarmLife.get('books',{}),fold=books.fold??={};
    fold.leaf='pane';fold.page=fold.paths?.pane?.stage||0;
    FarmLife.set('books',books);FarmBooks.open('fold');
  }
  FarmLife.register({'window-pages':open});
  return {read,invitation,instrument,model,clue};
})();
