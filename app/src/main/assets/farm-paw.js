/* Doctor's Other Morning. An excursion from Radicalize through Jing's
   reading room. All dialogue is original fiction. The projector has
   a clock of its own and never changes the farm day or household. */
'use strict';
window.FarmPaw=(()=>{
  const S=FarmPawState,R=FarmPawReels,T=FarmPawStages,M=FarmPawModel,C=FarmPawCast;
  const H=FarmPawHand,P=FarmPawProjection,L=FarmPawTea,F=FarmPawTrials,D=FarmPawDreams,W=FarmPawWorkroom,U=FarmPawStudio;
  const {open,page,label,read,text,fine,slip,para,quote,chunk}=H;
  const trial=['The Keyhole','paw-trials','trials'];
  const track=['Paired strips','paw-pairs','pairs'];
  const route=['How to play',guide,'guide'];
  const poster=['The opening scene',intro,'intro'];
  const readings=['Jing’s reading room','reading-room','reading'];
  const speaker=['mira','ruth','tracy','ramya','breezy','vanessa','mei','jing'];
  const reelKey=i=>['Back to the reel',()=>reel(i),'reel'];
  const heading=m=>['A','B','A + B'][m];
  const title='Doctor’s Other Morning';
  const caption=(i,m)=>m===2?'Two assumptions, one set of paws':R[i].cuts[m][0];
  function arrive(){
    if(S.read().opened)return desk();
    intro();
  }
  function intro(){
    const s=S.read(),q=S.echoes();
    const original=q.cups?'A second cup is drying on the sill, just as you left it. Its handle is pointing the other way.':
      q.seen?'You saw a streak of light this morning. The people in this room were going to meet to see it too.':
        'Before sunrise, in the hour when it’s possible to mistake a kettle for a small part of the sky, Jing invites you upstairs.';
    page(title,label('Radicalize','A film in eight reels')+
      text(original)+read('jing','I advertised a meeting at four in the morning. Would you like to see the entire proceedings?')+
      text('An orange cat sits down on the lens cap.'),[
        ['Switch on the projector',first,'light','Play as Doctor'],
        s.opened&&H.room,H.sound(intro),H.book,H.leave
      ],{kind:'title',two:q.cups});
  }
  function first(){
    page('5:17 in the morning',label('An instant print','Inside the book')+
      text('The entire meeting appears to have been a photograph of an empty room. On the back, in violet ink, “Nobody came.”')+
      read('jing','I’ve cancelled next Thursday. It’s just occurred to me I did that on the evidence of a single photograph. What can we say for certain?'),[
        ['There were six chairs',()=>start(0),'focus-0'],
        ['Somebody took the picture',()=>start(1),'focus-1'],
        ['Enough light got in',()=>start(2),'focus-2'],
        poster,H.book
      ],'empty');
  }
  function start(focus){
    const s=S.read();
    s.opened=true;s.focus=focus;S.write(s);
    const answers=[
      'I’m going to count them before I say yes. I think one’s a stool.',
      'I know a photographer who’d be delighted to be included. She says she gets left out of her own pictures.',
      'Yes. It was that last bit of dark I wanted to show people. By the time I took this, we’d lost it.'
    ];
    return page('The interested party',
      read('jing',answers[focus])+text('In the paper model of the reading room there’s a kitchen, a bus line and a cat the size of a boot.')+
      read('jing','Doctor, will you go back to four and see what we’ve left out?')+
      fine('You are Doctor. Every move is saved. Time waits for a paw, and you can turn the film back whenever you like.'),[
        ['The first reel',()=>reel(0),'first'],route,H.room
      ],{kind:'title',two:S.echoes().cups});
  }
  function resume(s){
    const q=s.active;
    if(!q||!S.open(s,q.i,q.m))return null;
    const record=S.clip(s,q.i,q.m),done=!!record.film&&M.all(M.run(M.group(q.i,q.m),record.film).boards);
    if(done&&s.notes[q.i])return null;
    return [(done?'After the shutter · ':'Resume · ')+T.titles[q.i],
      ()=>done?finish(q.i,q.m):P.play(q.i,q.m),'resume',heading(q.m)+' · Frame '+record.film.length];
  }
  function desk(){
    const s=S.read();
    if(!s.opened)return intro();
    const n=S.marked(s).length,index=S.next(s),focus=s.active;
    const act=resume(s),story=S.endings(s);
    const continueRow=s.notes[7]&&!story.length?H.nextDay:index>=0?
      ['Next · '+T.titles[index],()=>reel(index),'next',S.paired(s,index)?'Try the double exposure':T.stamps[index]]:null;
    const root=page('Jing’s projection desk',
      label(n+' invitations',S.both(s).length+' pairs · '+S.prints(s).length+' outtakes')+
      text(story.length?'A fresh roll of film. The windows are open a little wider each time you come in.':
        s.notes[7]?'The key is back in the door. A second cup turns up on the windowsill.':
          n>=6?'The last film is ready. The girl on the other side of the camera is looking straight at you.':
            n?'Each time an invitation goes out, something small changes in the street below the window.':
              'A film about an empty room. Begin with a cup that might belong to somebody.')+
      fine('Complete either version of a reel, then leave an invitation. The other strip keeps its place.'),[
        act,(!act||focus?.i!==index)&&continueRow,
        H.street,H.letters,s.notes[7]&&story.length>0&&H.nextDay,
        S.watched(s).length>0&&trial,H.tin,H.booth,
        W.ready(s)&&H.studio,track,story.length>0&&['Private screenings','paw-prints','prints'],
        story.length>0&&['The Orange Minute','paw-minute','minute','Work with Jing at 47'],
        route,H.sound(desk),readings,H.book,H.leave
      ],'desk');
    H.touch(root.querySelector('.life-pixel'),(x,y)=>{
      if(x<5||x>122||y<9||y>65)return;
      const i=Math.max(0,Math.min(3,Math.floor((x-8)/26)))+(y<36?0:4);
      reel(i);
    });
  }
  function tag(s,i){
    if(!S.open(s,i))return i<4?'Open after the first invitation':i<7?'Open after three invitations':'Open after six invitations';
    const cuts=S.count(3).filter(m=>S.finished(s,i,m)).map(heading);
    if(cuts.length&&!s.notes[i])return 'Leave an invitation';
    return [T.stamps[i],...cuts,s.notes[i]?'Invited':''].filter(Boolean).join(' · ');
  }
  function street(){
    const s=S.read();
    if(!s.opened)return intro();
    const root=page('Eight reels',
      label('Pear Tree Court',S.watched(s).length+' shown')+
      fine('Tap a house or open a tin. Every story has two versions. Your invitations open the next part.'),[
        ...S.count(8).map(i=>[(i+1)+' · '+T.titles[i],()=>reel(i),'reel-'+i,tag(s,i)]),
        s.notes[7]&&H.nextDay,H.room,H.tin,track
      ],'street');
    H.touch(root.querySelector('.life-pixel'),x=>reel(Math.max(0,Math.min(7,Math.floor((x-3)/27)))));
  }
  function reel(i){
    const s=S.read();
    if(!S.legal(i)||!s.opened)return arrive();
    if(!S.open(s,i))return page('A film tin with a catch',label(T.titles[i],T.stamps[i])+text(R[i].fact)+fine(tag(s,i)+'.'),[
      L.advance(s),H.street,H.room
    ],{kind:'still',i,start:true,alt:T.stops[i]});
    const card=R[i],seen=S.seen(s,i),which=S.finished(s,i,0)?0:1;
    const rows=S.count(2).map(m=>{
      const c=S.clip(s,i,m);
      const sub=c.best?'Printed · view or replay':c.film?'At frame '+c.film.length:'Play this premise';
      return [heading(m)+' · '+caption(i,m),()=>premise(i,m),'strip-'+m,sub];
    });
    const pair=S.paired(s,i);
    const active=s.active?.i===i&&resume(s);
    page(T.titles[i],
      label(T.stamps[i],(i+1)+' of 8 · '+T.stops[i])+slip('What’s in the picture',card.fact)+read(card.voice,card.line)+
      fine(!seen?'Choose either possibility. You only need one to leave an invitation.':pair?'Both versions are in the can. Try them together with one set of moves.':
        'One version of the morning is still unexposed.'),[
        active,seen&&!s.notes[i]&&['Leave an invitation',()=>L.note(i,which),'invite'],
        ...rows,pair&&['A + B · Project them together',()=>premise(i,2),'together',S.finished(s,i,2)?'Printed':'One set of paws'],
        seen&&['Look through the Keyhole',()=>F.board(i),'test','What can you tell from one detail?'],
        s.notes[i]&&['Your invitation',()=>L.letter(i),'letter'],
        s.outtakes[i]&&['The outtake',()=>D.start(i),'tail'],
        H.street,H.room
      ],{kind:'still',i,b:0,start:true,alt:card.shot,track:'pawprints'});
  }
  function premise(i,m){
    const s=S.read();
    if(!S.open(s,i,m))return reel(i);
    const line=R[i],c=S.clip(s,i,m),fresh=!c.film;
    const specs=M.group(i,m);
    const finished=!fresh&&M.all(M.run(specs,c.film).boards);
    const clues=specs.map(g=>g.help.map(text).join('')).join('');
    const pair=m===2;
    page(heading(m)+' · '+T.titles[i],
      slip('What Doctor can do',line.shot)+
      (pair?text('One action goes to both strips. A cat who can’t make the move waits that turn. When a camera clicks that strip stops. Finish the other one in your own time.'):'')+
      specs.map(g=>label(heading(g.b),line.cuts[g.b][0])+text(line.cuts[g.b][1])).join('')+
      fine(!i?'The arrow marks Doctor. The gold star marks the next prop. Use the arrow buttons to walk or climb. Find a cup, then press Paw.':
        'The arrow marks Doctor. Follow a star or take a hint. Every step is reversible.')+chunk('In the margin',clues),[
        [finished?'See what happened':fresh?'Take the first step':'Resume at frame '+c.film.length,
          ()=>finished?finish(i,m):P.play(i,m),'play'],
        !fresh&&['From the beginning',()=>P.play(i,m,null,{reset:true}),'restart','Undo a restart with Redo'],
        c.best&&!finished&&['The finished strip',()=>finish(i,m),'finished'],
        c.print&&['Watch your film',()=>P.watch(i,m,null,{strip:c.print}),'watch'],
        !pair&&c.film&&['Try the same moves in '+heading(1-m),()=>P.flip(i,m),'trial'],
        reelKey(i),H.room
      ],{kind:'still',i,b:m===1?1:0,start:true,alt:line.shot,track:'pawprints'});
  }

  const twin=[
    ['A cup for a stranger','One sleeve moves a little before the other. The two hands pause above the cloth for precisely the same length of time.'],
    ['Held for you','At the join in the film, Eli appears to be holding a door for himself. Both versions wait for the other one to go through.'],
    ['Two readers','On this side of the glass Tracy has only just sat down. On the other she’s turning the last page. Kira never asks her how it ends.'],
    ['One patch of light','Ramya’s left hand goes outside the picture and comes back on the opposite side carrying Eva’s coat.'],
    ['Room for the wind','The cars pass. A child with her hand up and a woman holding a basket are, for a second, travelling in the same direction.'],
    ['At the second show','In one room someone’s waking up. In the other she’s just closing her eyes to listen. The programme has the same crease in it.'],
    ['The middle of the aisle','Two chairs slide apart. Right down the long clear stretch between them a small person in a pair of very large boots goes marching.'],
    ['Neither reel is blank','Jing lays one strip over the other. The eye at the back of the camera is perfectly still, and the whole room is moving round it.']
  ];
  function finish(i,m){
    const s=S.read();
    if(!S.finished(s,i,m))return reel(i);
    const pair=m===2,k=i===7&&m===1?'ramya':speaker[i],other=pair?null:1-m;
    const card=R[i],end=pair?null:card.cuts[m],news=L.echoes(i);
    const all=S.doubles(s).length===8;
    page(pair?twin[i][0]:C.name(k),
      label(T.stamps[i],heading(m)+' · '+T.titles[i])+
      (pair?text(twin[i][1])+read('jing',i===7?'I’m particularly fond of the part where he waits for himself.':
        'That takes care of both explanations. It also takes care of somebody I was in danger of leaving out.'):
        text(end[2])+read(k,end[3]))+
      (news?fine(news):'')+
      (pair?fine('Each camera stopped when it was ready. Every move went to both.'):
        fine('One way the photograph could have happened. You can leave a place for the people in it now.')),[
        !s.notes[i]&&['Leave an invitation',()=>L.note(i,m),'invite'],
        all&&['A private question',last,'last'],
        s.notes[i]&&L.advance(s),
        !pair&&!S.finished(s,i,other)&&['Try '+heading(other)+' · '+caption(i,other),()=>premise(i,other),'other'],
        !pair&&S.paired(s,i)&&!S.finished(s,i,2)&&['Project both together',()=>premise(i,2),'together'],
        ['Through the Keyhole',()=>F.board(i,m),'test','Can the same evidence fit both?'],
        s.notes[i]&&['See the invitation',()=>L.letter(i),'letter'],
        ['Watch this cut',()=>P.watch(i,m,null,{strip:S.clip(s,i,m).print}),'watch'],
        !pair&&['Sit with '+C.name(k),()=>L.talk(k,['After the shutter',()=>finish(i,m),'return']),'sit'],
        s.outtakes[i]&&['The outtake',()=>D.start(i),'tail'],
        reelKey(i),H.room
      ],pair?{kind:'booth',people:card.people,item:true}:{kind:'still',i,b:m,alt:end[2]});
  }
  function pairs(){
    const s=S.read(),done=S.doubles(s).length,dual=S.both(s).length;
    page('Paired strips',label(dual+' pairs',done+' double exposures')+
      read('jing','The second time we tried it, I made a small mistake with the spools. It’s my favourite part now.')+
      text('Make both versions of a reel and thread them side by side. Give one command to both cats. A blocked cat waits. Each strip stops as soon as its shutter clicks.')+
      fine('Every pair and every extra screening is optional.'),[
        done===8&&['A private question',last,'last'],
        ...S.count(8).map(i=>[T.titles[i],()=>S.paired(s,i)?premise(i,2):reel(i),'pair-'+i,
          S.finished(s,i,2)?'Printed together':S.paired(s,i)?'Try a double exposure':tag(s,i)]),
        ['The rest of the programme',programme,'programme'],trial,H.room
      ],'desk');
  }
  function programme(){
    const s=S.read();
    const whole=S.both(s).length===8;
    const all=whole&&S.doubles(s).length===8&&C.complete(s)&&F.ready(s)&&D.finished(s,8)&&U.dual(s).length===12&&S.endings(s).length===3;
    const lines=[
      ['A second invitation',S.marked(s).length,8,L.notebook],['Mornings paired',S.both(s).length,8,street],
      ['Both at once',S.doubles(s).length,8,pairs],['The Keyhole',F.inked(s).length+F.inked(s,'same').length,16,F.table],
      ['The biscuit tin',S.count(9).filter(i=>D.finished(s,i)).length,9,D.box],['The projection booth',C.keys.filter(k=>s.visits[k]).length,C.keys.length,L.booth],
      ['Two orange cats',U.dual(s).length,12,W.table],['The private screenings',S.endings(s).length,3,L.archive]
    ];
    page('On the back of the programme',
      text('Mira puts her finger under each line as she reads it. “These are the extra shows. If you’ve seen enough, I can put the blanket over the projector.”'),[
        all&&['Turn the last light out',dark,'dark'],
        ...lines.map(([title,j,n,fn],k)=>[title,fn,'chapter-'+k,j===n?'Whole strip':j+' of '+n]),H.room
      ],'desk');
  }
  function last(){
    const s=S.read();
    if(S.doubles(s).length!==8)return pairs();
    page('A private question',text('Jing takes the two strips of film out of the projector together and winds one round each of your wrists.')+
      read('jing','It’s just as well you’re here. I promised to give a talk on the difference between helping somebody and proving something about them.')+
      text('She stops winding.')+
      read('jing','Which one were we doing?'),[
        ...['Trying to get a cup to somebody','Finding out what would happen','I thought I was a cat'].map((v,j)=>[v,()=>reply(j),'reply-'+j]),
        H.room
      ],{kind:'booth',people:['jing','reader']});
  }
  function reply(j){
    const s=S.read();
    const responses=[
      'In that case you can leave early. There’s a kitchen on the far side of the desk. I’ll be right behind you.',
      'I’m very glad. I was afraid nobody would mind about that part except me.',
      'You were. I’m sorry. It’s the first question I’ve asked all morning without considering the height of my audience.'
    ];
    s.thesis=j;S.write(s);
    page('Two wrists',read('jing',responses[j])+text('Doctor steps into one loop of film. The other he walks all the way round. You have to follow him until you can get your hands free.')+
      text('On the blackboard Jing draws a very large cat. Underneath she writes the title of her talk. It’s your answer.'),[
        ['Another answer',last,'again'],['The programme',programme,'programme'],H.nextDay,H.room
      ],'title');
  }
  function dark(){
    S.event('house','I stayed until they turned the lights out. We had one more thing to try.');
    page('The last light',text('At the back of the theatre the curtain comes down. You get your coat from under a heap of programmes. Behind you a chair creaks.')+
      read('jing','If I turned the light out, would you hold your hand up?')+
      text('You do. You can feel one small, surprisingly heavy paw testing the air for the ends of your fingers.'),[
        ['Let him find you',()=>page('Found',text('The two of you sit in the dark with a paw on a hand until somebody at the bottom of the stairs calls up to ask what it is you’re waiting for.')+
          read('jing','Nothing now. Come up.'),[H.room,H.book,H.leave],{kind:'dawn',two:true}),'stay'],H.room
      ],{kind:'hall',end:2});
  }
  function guide(){
    page('A projector for a cat',
      slip('1 · Take a part','Play Doctor, Jing’s orange tabby. Choose either explanation for a picture. The little arrow follows the cat. The star marks the next prop.')+
      slip('2 · A turn at a time','Use Left, Right, Up and Down. Tap a plank to walk there. Tap under Doctor to use a paw. Call makes a noise. Wait lets other things move.')+
      slip('3 · Look twice','Look for a description of what Doctor senses. Hint offers a single move. Undo lets you change your mind. Redo restores an interrupted strip.')+
      slip('4 · Leave an invitation','After the shutter clicks, choose one thing to change for somebody tomorrow. Leave six invitations and the final film opens. Leave one there to meet for breakfast.')+
      chunk('Other things to try',
        text('The Keyhole runs your film through both projectors and lets you look for one detail that changes. Complete A and B to try them both at once.')+
        text('Pink stars and special actions hide eight objects in the outtakes. Each opens a small rolling puzzle in the blue tin. Two invitations unlock a workshop where you can make your own rooms.'))+
      fine('Keyboard · arrows or WASD to move, P or E for Paw, M or C to Call, T or period to Wait. H for Hint. Z and X undo and redo. All games can be played without sound or a timer.'),
      [
        ['The whole programme',programme,'programme'],H.street,H.room,poster,H.sound(guide),H.book
      ]);
  }
  function placeInBowl(){
    window.FarmBowl?.register({id:'filmcat',key:'otherMorning',name:'An orange hair',icon:'cat',district:'court',
      place:'Pear Tree Court',title:'Doctor’s Other Morning',read:save=>{
        if(!save.opened)return;
        const q=S.summary({...S.read(),...save});
        return {what:q.seen+' of 8 reels · '+q.notes+' invitations',
          hint:q.finished?'Jing has a second projector.':'Play as Doctor and leave the next visitor an invitation.',
          action:'At the projection desk',route:'paw-arrive',finished:q.finished};
      }});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',placeInBowl,{once:true});else placeInBowl();
  FarmLife.register({'paw-arrive':arrive,'paw-desk':desk,'paw-street':street,'paw-pairs':pairs,
    'paw-guide':guide,'paw-programme':programme});
  return {arrive,intro,start,desk,street,reel,premise,finish,pairs,programme,guide,summary:S.summary};
})();
