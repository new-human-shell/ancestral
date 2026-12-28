/* Under the lining of the bell, a page the first reader once sent.
   The marks can change an arbitrary number of times in between. */
'use strict';
window.FarmHillEnding=(()=>{
  const S=FarmHill,G=FarmHillSigns,C=S.city,Q=FarmHillCourse;
  const {read,write}=S;
  const greetings=[
    ['The light is on. Come in.',[2,6,25]],
    ['I’ll meet you at the river.',[27,4,2]],
    ['I kept a little paper for you.',[7,27,6]],
    ['It’s late. Take my bed.',[6,0,27]]
  ];
  const family=['mei','luna','ramya','jason'];
  const older=()=>FarmYears.age()>=15;
  const drawer=s=>s.final??={};
  function index(){
    const s=read(),c=C();
    if(!s.scroll[6])return Q.locked(6);
    if(s.final?.note)return shelf();
    if(s.final?.read)return respond();
    const back=S.law(s,6)===1,west=S.side(s,0),east=S.side(s,1);
    c.page('The page inside the bell',
      c.text(back?'The watch is over. Nobody has taken the last page off the press. In the dark the little bell is answering it, over and over.':
        'Someone has put a chair by the first stone of the bridge. On the seat, beneath a handful of pebbles, there’s a book left open at the beginning.')+
      c.text('Three little pieces of paper lift together. The first two names the child reads aloud are “'+west+'” and “'+east+'”. The third thing is a picture.')+
      c.slip('In the margin','A little hand has copied every curve, even the places where the knife slipped. At the bottom a seal has been pressed so hard the mark comes through on the next page.'),[
        ['Hold the page up to the light',rebuild,'read'],['The first impression',G.review,'letter'],c.menuLink,c.close
      ],{kind:'sheet',ids:s.letter.first,stamp:s.letter.seal});
  }
  function rebuild(){
    const c=C(),s=read(),p=drawer(s),q=p.line??=[];
    const goal=s.letter.ids;
    const changed=s.letter.first.filter((v,i)=>G.glyph(s,goal[i])!==v).length;
    const pic={kind:'restore',items:q,old:s.letter.first,goal,static:true};
    const root=c.page('Six surviving signs',c.ribbon('Year 1','Year 632')+
      c.text('Fit a current sign under each old one, going from the left as the children did on the first morning.')+
      c.fine('The western name. A lamp and a roof. The eastern name.'+(changed?' Some cuts have changed. Keep the meaning.':''))+
      c.status('clue')+c.grid('signs',4)+c.grid('tools',2),[
        ['Read the page',check,'check'],['A hand with the next sign',hint,'hint'],
        ['Open the eight pictures',G.dictionary,'words'],c.menuLink,c.close
      ],pic);
    const first=()=>goal.findIndex((v,i)=>q[i]!==v);
    function hint(){
      const i=first();
      if(i<0)return draw('The six marks are there. Read them together.');
      q.splice(i,q.length-i,goal[i]);
      draw('Place '+(i+1)+' carried the sign for '+G.title(goal[i]).toLowerCase()+'.');
    }
    function check(){
      const i=first();
      if(i>=0)return draw(i<2?'Two signs for '+S.side(s,0).toUpperCase()+'.':
        i<4?'Light under a roof. Read the pictures themselves.':'Two sounds for '+S.side(s,1).toUpperCase()+'.');
      p.read=true;p.print=G.pictures(s,q);write(s);
      const trace=s.trace.river;
      c.page('On the other side',c.text('From '+S.side(s,0)+' to '+S.side(s,1)+'. Leave a light for me.')+
        (s.letter.note?c.slip('The line on the back',s.letter.note):c.text('On the other side of the page the paper is warm.'))+
        c.text('Someone mended the road. Someone shouted a name off a roof. A girl divided a word into two and a boy kept a vowel in a box. Each of them kept this page long enough to give it to someone else.')+
        (trace?c.slip('The binding','A narrow strip cut from a copy of “'+trace+'”. The seam is still strong.'):'')+
        c.speak(2,'Is it really for us? I was afraid to open it in case they still wanted it.',s),[
          ['Give the keeper a reply',respond,'answer'],['Read the first letter',G.review,'letter'],c.menuLink,c.close
        ],{kind:'page',ids:q,old:s.letter.first,stamp:s.letter.seal});
    }
    function draw(msg=''){
      c.put(root,'clue',c.ribbon(q.map(G.short).join(' · ').toUpperCase()||'A blank line',q.length+' / 6')+c.fine(msg));
      write(s);root.redraw();
    }
    c.buttons(root,'signs',G.options(S.roots.map(r=>r.i),i=>{if(q.length<6)q.push(i);G.ring(i);draw();},'sign-',null,true));
    c.buttons(root,'tools',[
      ['Lift one',()=>{q.pop();draw();},'undo'],['Clear the line',()=>{q.length=0;draw();},'clear']
    ]);draw();
  }
  function respond(){
    const c=C(),s=read(),p=drawer(s);
    if(!p.read||p.note)return index();
    const pic={kind:'answer',ids:greetings[p.choice||0][1],stamp:G.glyph(s,27)};
    const root=c.page('The next line',c.text('Someone on the first bridge has been waiting six hundred and thirty-one years for this evening.')+
      c.grid('answers',2)+c.status('slip')+c.field('message','Add a line in your own words, if you like',124,p.draft||'')+
      c.fine('The pictures go back to the two children. The words stay on your page in this game.'),[
        ['Press the seal',seal,'seal'],['The first letter',G.review,'letter'],c.menuLink,c.close
      ],pic);
    function draw(){
      const key=p.choice||0;
      pic.ids=greetings[key][1];
      c.buttons(root,'answers',greetings.map(([note],i)=>[note,()=>{p.choice=i;write(s);draw();},'reply-'+i,'',i===key]));
      c.put(root,'slip',c.ribbon(S.side(s,1)+'   →   '+S.side(s,0),pic.ids.map(G.title).join(' · ')));
      root.redraw();
    }
    c.get(root,'message').oninput=e=>{p.draft=e.target.value;write(s);};
    function seal(){
      const j=p.choice||0;
      p.note=greetings[j][0];p.ids=greetings[j][1].slice();
      p.extra=c.get(root,'message').value.trim();delete p.draft;
      p.reply=G.pictures(s,p.ids);p.seal=G.glyph(s,27);p.age=FarmYears.age();p.day=S.day(s);
      S.award('answer','A light stayed on across six hundred years. The two children got an answer.');
      S.reward(s,'answer',7,1);S.remember(s,'You sent a line back under the hill. '+p.note);S.step(s);home();
    }
    draw();
  }
  function home(){
    const c=C(),s=read(),p=s.final;
    const last=[
      'A square of light appears in the western wall. A sheep puts its whole head through it.',
      'The children go down to the river and sit with their feet in the water. The boat comes to meet them of its own accord.',
      'A small voice asks how much paper. When you put the book down there are new marks all over both your hands.',
      'One child takes the bed. One takes the blanket. They remember just in time that the first one can’t sleep without the second.'
    ][p.choice||0];
    c.page('A sound from the first bridge',c.text(last)+
      c.text('You hold the bell to your ear. Something is moving. The sound gets nearer, louder. A spoon against a cup. A chair drawn up to a table.')+
      FarmPage.say('mei','It got here.'),[
        ['Look out through the glass',shelf,'shelf'],['Go back to year 1',()=>{
          S.visitYear(s,0);c.go('stone')();
        },'first'],c.menuLink,c.close
      ],{kind:'lantern',ids:p.reply,stamp:p.seal});
  }
  function shelf(){
    const s=read(),c=C(),p=s.final;
    const stage=FarmYears.age();
    c.page('The light we left on',c.ribbon('A letter back to year 1','Age '+stage)+
      c.slip(S.side(s,1)+' to '+S.side(s,0),p.note+(p.extra?' '+p.extra:''))+
      c.text(older()?'There’s a faint square around the old lamp where the wallpaper hasn’t changed color. The book is still open. Somebody thought you might be looking for it.':
        'One of the children on the bridge is using your seal to make a pattern in the frost. In the glass behind her you can see four people at a table.'),[
        ...family.map((key,i)=>[FarmLife.names[key],()=>reader(i),'reader-'+i,p.family?.[stage+'-'+i]?'Read again':'At the table']),
        ['The two children',home,'home'],['Both printings',()=>c.page('A pair of letters',
          c.slip('The first page',s.letter.note||'Leave a light for me.')+c.slip('The reply',p.note+(p.extra?' '+p.extra:'')),[
            ['At the table',shelf,'shelf'],['The first impression',G.review,'letter'],c.menuLink,c.close
          ],{kind:'proof',old:s.letter.first,ids:p.reply}),'pair'],
        ['The long road',c.years,'years'],['Visit the keepers',()=>FarmHillEngine.index(),'glass'],
        ['Back to Writing','writing','writing'],c.menuLink,c.close
      ],{kind:'last',ids:p.reply,stamp:p.seal});
  }
  function reader(i){
    const s=read(),c=C(),p=s.final,key=family[i];
    const young=[
      ['Mei has the pencil under the lamp. On a scrap of paper she makes a small picture of the room. The table gets its own sign. So does the space behind her chair.',
        'That’s the part of the house that moves when I think you’re coming in.'],
      ['Luna picks the little foot of a sheep out of the writing. She puts her hand under it, turns the page and feels for the foot on the other side.',
        'It walked all the way through. Do you think it’s tired?'],
      ['Ramya sits down between the two lamps. For a little while she turns one of them off and on. Through the screen the house across the road answers in white squares.',
        'When I was little I used to count the windows before I got home. I knew which one meant somebody was in the kitchen.'],
      ['Jason’s arms are full. He tries for the switch with his shoulder and gets the one for the porch by mistake.',
        'I’ve been leaving that light on for years. It just occurred to me I’ve been writing something.']
    ];
    const later=[
      ['Mei lays two sheets on the table. The one underneath has turned the color of a pear. There is a little square on each sheet, with a pencil mark where a chair used to be.',
        'I never learned the sign for the sound your key made. When you came in last night I knew it was you.'],
      ['Luna pulls an old card out of the lining of the book. There’s a sheep with far too many legs. She takes the pen you offer her and adds one more.',
        'She has a long way to go. You need a spare foot for a walk like that.'],
      ['Ramya counts the lit windows across the road. She stops at the kitchen and starts over from the other end.',
        'I was away so long I had to ask for the new address. The bit I recognized was how long it took somebody to come to the door.'],
      ['Jason has put a note over the porch switch. Nobody has bothered to take it down. A patch of adhesive is making a little gather in the corner of the paper.',
        'I used to turn it off when everybody got in. Now I find I like to see it from the end of the street.']
    ];
    const [line,note]=(older()?later:young)[i];
    p.family??={};p.family[FarmYears.age()+'-'+i]=1;write(s);
    c.page(FarmLife.names[key],c.text(line)+FarmPage.say(key,note),[
      ['At the table',shelf,'shelf'],['Pass the page',()=>reader((i+1)%4),'pass'],c.menuLink,c.close
    ],{kind:'last',ids:p.reply,stamp:p.seal,face:i});
  }
  return {index,rebuild,respond,home,shelf,reader};
})();
