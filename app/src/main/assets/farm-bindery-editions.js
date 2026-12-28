/* The cuts in the manuscript are represented by short complete extracts.
   500 words on the scales = one block. Both faces of every pair total
   3,000 words. The complementary cuts always make a second viable volume. */
'use strict';
window.FarmBinderyEditions=(()=>{
  const {open,text,fine}=FarmPage;
  const B=()=>FarmBindery;
  const uses=['cuts','cabinet','scale','ink','machine','impose','sew','cover','gold','copy','shelf','loan','mail'];
  const manuscripts=[
    ['When the Pool Went Out','An argument over the whereabouts of the town swimming pool.',
      ['The first person to notice that the swimming pool had gone out with the tide was a man on the high board.',
       'At six in the morning the little girl on the shore saw eight perfectly straight lanes coming over the horizon.'],
      ['There was the diving board, the ladder and the man. He put a toe out in the general direction of the water.',
       'The girl picked up the end of a lane and ran along the beach, trailing blue and white beads behind her.'],
      ['The whole town came down in bathrobes. The woman who kept the keys put a hand to her mouth and whistled.',
       'The girl took the whistle out of her pocket. She had been saving it to call something of her own.'],
      ['No one who saw the pool come home ever doubted that it knew its name.',
       'The pool fetched up against the sea wall. The girl put a palm against its side and felt the whole thing breathing.'],
      ['In the end the man climbed down and walked in from the shallow end. He wanted to give it a chance to get used to him.',
       'They run the swimming classes on the beach now. Everybody has to learn to come back when they hear the whistle.']],
    ['A Map of the Table','Two cartographers disagree about the circumstances of an expedition.',
      ['The best chart we had of the table was drawn by somebody who could only see the underside.',
       'My brother and I set sail with a spoon each. At first the two of us went round and round in our own bowls.'],
      ['The chart showed the four corners of the world and the places where the screws came through.',
       'We struck out in the direction of the bread. The cloth rose toward it in long white swells.'],
      ['The first landfall was a country nobody remembered putting there. Someone had opened an extra leaf.',
       'We came to a seam in the world. On the far side of it, a girl with a butter knife was waiting to meet us.'],
      ['Here our accounts begin to differ. In one the sun goes down. In the other a hand reaches up and turns the light off.',
       'She made a little bridge of her knife. You could walk over in either direction if you went carefully and kept to the handle.'],
      ['In the morning we added a fifth corner in pencil. It’s the one I always sit at now when I go home.',
       'When the plates were cleared she took us under the table and showed us the drawing she had made of our voyage.']],
    ['Fruit at Gate Nine','A delayed flight and a pear tree growing up through a departure lounge.',
      ['A boy in the last row of seats pressed a pear seed into a crack in the floor. He had been told they might be here for some time.',
       'The first thing the gardener did every morning was look up at the destination board. When the right name came up he would go.'],
      ['By lunchtime a pale shoot was investigating the bottom of a suitcase. The owner lifted it onto her knee.',
       'He put the watering can down beside a pair of bright little shoes. Their owner wanted to know if he worked here.'],
      ['There were no birds in the building, so the people in the front row took turns singing to the tree.',
       'The staff practiced the names of the birds one might expect to find at the other end. A few were very difficult to say.'],
      ['At last a pear came down. The boy shared it with a man who had been sitting under the tree for as long as he could remember.',
       'When the name finally appeared the gardener had to get somebody to read it to him. By then the leaves were in the way.'],
      ['I have a little orchard on my windowsill. Each tree is named after a place I didn’t get to go.',
       'You can get to the end of the runway now without once having to come out of the shade.']],
    ['Please Return by Thursday','A railway underneath a library. The ticket inspector asks for a library card.',
      ['At a quarter past nine a shelf of books about trains moved six inches to the left. Nobody saw it except a woman who had missed one.',
       'The last local left from underneath a reading lamp. It was already moving when I got on.'],
      ['She held a book by the spine and felt the wheels going round inside it. The little ticket in the front was punched twice.',
       'The man opposite had a timetable spread out on his knees. He was looking for a station he had once been able to see from his bed.'],
      ['There was a long tunnel between the second and third chapters. You could read by the light in the compartment.',
       'The light in the compartment went out and we heard a woman turn a page. Then I could smell the kitchen of the house where I grew up.'],
      ['At the next stop the conductor came through and stamped the date on everybody’s book. They had all been given another week.',
       'At the next stop the man folded the timetable. “There,” he said. For a second I saw a child in the window looking straight back at us.'],
      ['She walked the last few yards to her front door. In the morning she found the whole line neatly folded into her pocket.',
       'There’s a book I keep renewing because I’ve never been able to decide at which of the stops I want to get off.']],
    ['An Hour Out on Loan','A picnic for two people whose days run at different speeds.',
      ['Somebody left a small blue hour on the counter at the clock shop. It was the hour just before supper, the nicest one.',
       'We used to get one afternoon a week together. Then she began working nights and I learned to make breakfast twice.'],
      ['The clockmaker put the hour in a basket with a loaf and a cloth and a little jar of salt for the tomatoes.',
       'I found her on the hill asleep on her coat. There was a note beside her head telling me where to find the tomatoes.'],
      ['When they sat down, a shadow lay just across the toes of their shoes. Each kept an eye on it without mentioning it to the other.',
       'We took turns eating. There was only one knife and neither of us wanted to put it down.'],
      ['A little after six they tipped the basket upside down. A few white crumbs and eleven seconds fell out.',
       'A cloud went over. When I could see the shadow of her head again it was resting on my shoulder.'],
      ['They put the eleven seconds away for winter. It was just enough time to get upstairs and say good morning.',
       'She walked me halfway home. I walked her halfway back. These days the path over that hill is quite deep.']],
    ['Call the House','A wrong number, a long pause and a family listening from both ends.',
      ['For a year after we moved, our old telephone number belonged to a bakery. It opened well before anyone in our house was awake.',
       'The first call came in while I was shaping the loaves. A child asked if she could talk to the stairs.'],
      ['The stairs in that house gave a little cry when you went up them. You could tell who was coming by the length of the pause in the middle.',
       'I held the receiver out above the mixing bowls and walked across the kitchen. “I’m sorry,” I said. “These are the only ones I have.”'],
      ['For a while we talked every morning. Some days there was nothing to say so we listened to people coming in to buy bread.',
       'A woman came on the line to apologize. She sounded exactly like the little girl, only twenty years farther away.'],
      ['Then one day we forgot. The next day we forgot again. Months went by, a year, and I stopped trying to remember the number.',
       'One morning I opened the shop and found the telephone lying on its side. All the bread had risen in the dark.'],
      ['In the new house the third stair has begun to creak. Last night I went down in my socks to listen to it.',
       'Sometimes I dial my own number and wait. You would be surprised how much you can hear in the space between the rings.']]
  ].map(([title,teaser,...pages],id)=>({id,title,teaser,pages}));
  const stock=[
    ['Night boat','#253f5e','#ffd578'],['Pepper','#923d40','#ffdd89'],['Fig leaf','#216055','#f9d884'],
    ['Aubergine','#543660','#ffd798'],['Turmeric','#d79046','#422136'],['Pale sea','#87c9bd','#28395a']
  ];
  const roles=['Opening','Departure','In the middle','A change of mind','Last page'];
  const blocks=[1,5,3,4,2];
  const size=(id,i,v)=>v==null?0:(v?6-blocks[(i+id)%5]:blocks[(i+id)%5]);
  const total=(id,choices)=>choices.reduce((n,v,i)=>n+size(id,i,v),0);
  const words=k=>(500*k).toLocaleString('en-US');
  const count=s=>(s.books||[]).length;
  const draft=()=>B().read().draft;
  const write=q=>B().write({draft:q});
  const all=()=>B().read().books||[];
  const volume=id=>all().find(v=>v.id===id);
  function update(id,patch){B().write({books:all().map(v=>v.id===id?{...v,...patch}:v)});}
  const valid=q=>q.cuts.every(v=>v!=null)&&total(q.ms,q.cuts)===15;
  const target=[8,1,2,7,6,3,4,5];
  const pages=q=>Array.from({length:8},(_,i)=>q.plates.flat()[target.indexOf(i+1)]);
  const ready=q=>pages(q).every((v,i)=>v===i+1);
  const thread=[3,2,1,2,4,5,4,3];
  const sewn=q=>q.path.length===thread.length;
  const nextStitch=q=>q.path.length===1?[2,4]:[q.path[1]===4?6-thread[q.path.length]:thread[q.path.length]];
  function closest(q){
    let best,n=-1;
    for(let j=0;j<32;j++){
      const row=roles.map((_,i)=>(j>>i)&1);
      if(total(q.ms,row)!==15)continue;
      const matches=row.reduce((x,v,i)=>x+Number(v===q.cuts[i]),0);
      if(matches>n){best=row;n=matches;}
    }
    return best;
  }
  function progress(s){
    const q=s.draft;
    if(!q)return {title:count(s)?'Another edition':'A message from the airport',
      tip:count(s)?'The cupboard has six manuscripts. Turn any finished book over to bind the pages you cut from it.':
        'Charles has sent fifteen thousand words. He wants seven thousand five hundred. There’s an extra pair of scissors in the cutting room.',
      action:'Manuscript cupboard',run:cabinet};
    const title=manuscripts[q.ms].title;
    const [tip,action]=({
      cuts:['At the cutting desk, keep one slip in each pair. Make exactly 7,500 words.','Back to the scissors'],
      press:['The four printed pairs have to read 1 to 8 after folding.','Lay out pages'],
      color:['Choose cloth and ink for this edition.','Choose a cover'],
      stitch:['Pass a thread through five holes in the folded sheets.','Sew the spine'],
      sign:['The cover is still blank. Give your book a name.','Title the book']
    })[q.phase];
    return {title,tip,action,run:work};
  }
  function unfinished(){
    const b=B(),p=progress(b.read());
    b.page(p.title,text(p.tip),[[p.action,p.run,'current'],['Choose a different book',cabinet,'choose'],b.back,b.close],{kind:'scissors'});
  }
  function cabinet(){
    const b=B(),q=draft(),s=b.read(),today=(b.day()%6+6)%6;
    const titles=manuscripts.slice(today).concat(manuscripts.slice(0,today));
    b.page('The manuscript cupboard',b.say('charles',q?'Have you still got the other one on the table? I can wait.':
      'Fifteen thousand words. Would you mind taking it down to seven thousand five hundred? They’ve just called my flight.')+
      fine('Six stories. The slips show short extracts from each section. Your edition keeps the five you choose.'),[
      q&&[progress(s).action,work,'current',manuscripts[q.ms].title],
      ...titles.map(m=>[m.title,()=>choose(m.id),'ms-'+m.id,
        (m.id===today?'On the counter today. ':'')+m.teaser]),
      ['The first editions',shelf,'shelf'],b.back,b.close
    ],{kind:'cabinet',count:count(s)});
  }
  function choose(ms,other=null){
    const b=B(),m=manuscripts[ms],q=draft();
    if(q&&q.ms===ms&&q.other===other)return work();
    function start(){
      const reverse=other!=null,book=reverse?volume(other):null;
      const plates=[[5,4],[1,8],[3,6],[2,7]];
      for(let j=0;j<ms%4;j++)plates.push(plates.shift());
      const cuts=book?book.cuts.map(v=>1-v):[null,null,null,null,null];
      write({ms,other,phase:'cuts',cuts,cursor:0,plates,selected:-1,path:[],ink:(ms+Number(reverse)+1)%6,
        title:'',signature:''});
      work();
    }
    if(!q)return start();
    b.page('Put this draft away?',text('The scissors are still in “'+manuscripts[q.ms].title+'”. Starting “'+m.title+'” replaces that unfinished draft. Finished copies stay on the shelf.'),[
      ['Start a fresh draft',start,'replace'],['Keep working on this one',work,'current'],['Back to the cupboard',cabinet,'cancel']
    ]);
  }
  function work(){
    const q=draft();
    if(!q)return cabinet();
    return ({cuts,press,color,stitch,sign})[q.phase]();
  }
  function to(phase){write({...draft(),phase});work();}
  function cuts(){
    const b=B(),q=draft(),m=manuscripts[q.ms],reverse=q.other!=null;
    const image={kind:'scissors',cuts:q.cuts,i:q.cursor};
    const root=b.page(m.title,b.group('which',5)+b.region('count')+b.region('source')+b.group('slips',1)+
      b.region('comment','bd-speech'),[
      ['Send to the press',submit,'send'],!reverse&&['Ask Tracy for a cut',assist,'hint'],
      ['Read what I’ve kept',()=>reading(q,work),'read'],['Other manuscripts',cabinet,'cabinet'],b.back,b.close
    ],image);
    function say(t){b.put(root,'comment',text(t));}
    function show(){
      const j=q.cursor;image.i=j;image.cuts=q.cuts;
      b.row(root,'which',roles.map((name,i)=>[(i+1)+(q.cuts[i]!=null?' ✓':''),()=>{q.cursor=i;show();},'part-'+i,'',i===j]));
      b.put(root,'count',b.little(words(total(q.ms,q.cuts))+' / 7,500 words',roles[j]));
      b.put(root,'source',fine(reverse?'The other face keeps the slips left on the table.':'Keep one of the two sections. Each button shows a short extract.'));
      b.row(root,'slips',m.pages[j].map((line,v)=>[line,()=>{
        if(reverse)return say('This is the other side. The first edition has the remaining section.');
        q.cuts[j]=v;
        for(let k=1;k<5;k++)if(q.cuts[(j+k)%5]==null){q.cursor=(j+k)%5;break;}
        show();
      },'cut-'+v,words(size(q.ms,j,v))+' words',q.cuts[j]===v]));
      const over=total(q.ms,q.cuts)-15,gaps=q.cuts.filter(v=>v==null).length;
      say(gaps?gaps+' more to choose. The complete manuscript is 15,000 words.':
        over?words(Math.abs(over))+' words '+(over>0?'too many.':'short.'):
        'Exactly half. Tracy holds the scissors up to the light.');
      write(q);
    }
    function assist(){
      const fit=closest(q),i=fit.findIndex((v,j)=>q.cuts[j]!==v);
      if(i<0)return say('“I wouldn’t cut another word.”');
      q.cuts[i]=fit[i];q.cursor=i;show();say('Tracy kept section '+(i+1)+', the '+words(size(q.ms,i,fit[i]))+' word version.');
    }
    function submit(){
      if(!valid(q))return say('Keep one section at every stop. The five together must weigh 7,500 words.');
      b.mark('half','A manuscript came down from 15,000 words to exactly half.');to('press');
    }
    show();
  }
  function reading(v,back){
    const b=B(),m=manuscripts[v.ms];
    const body=m.pages.map((pair,i)=>v.cuts[i]==null?fine('Space for '+roles[i].toLowerCase()):text(pair[v.cuts[i]])).join('');
    b.page(v.title||m.title,'<article class="bd-reading">'+body+'</article>'+fine(words(total(v.ms,v.cuts))+' words represented in these extracts.'),[
      ['Put it back',back,'back'],b.close]);
  }
  function press(){
    const b=B(),q=draft(),image={kind:'press',plates:q.plates,selected:q.selected};
    const root=b.page('The printer’s pairs',fine('Eight pages, on two sheets. Each pair is one face of a sheet. Pick a pair, then pick a second pair to swap them.')+
      b.group('plates',2)+b.region('proof')+b.group('buttons')+b.region('hint','bd-speech'),[
      ['Fold and check',check,'fold'],['Put one plate right',help,'hint'],['Back to the scissors',()=>to('cuts'),'back'],b.back],image);
    function refresh(){
      image.selected=q.selected;
      b.row(root,'plates',q.plates.map((pair,i)=>[pair.join('  │  '),()=>{
        if(q.selected<0)q.selected=i;
        else{
          if(q.selected!==i)[q.plates[q.selected],q.plates[i]]=[q.plates[i],q.plates[q.selected]];
          q.selected=-1;
        }
        refresh();
      },'plate-'+i,['Outer sheet · front','Outer sheet · back','Inner sheet · front','Inner sheet · back'][i],q.selected===i]));
      b.put(root,'proof',b.span('After folding',pages(q).join('  ·  ')));
      b.row(root,'buttons',[
        ['Turn a pair',()=>{
          if(q.selected<0)return b.put(root,'hint',text('Choose a pair first.'));
          q.plates[q.selected].reverse();refresh();
        },'turn'],['Clear selection',()=>{q.selected=-1;refresh();},'clear']
      ]);
      b.put(root,'hint',text(ready(q)?'Every page in order. The corners match.':'Printer’s guide   ·   8 and 1, 2 and 7, 6 and 3, 4 and 5.'));
      write(q);
    }
    function help(){
      const i=q.plates.findIndex((pair,k)=>pair[0]!==target[2*k]);
      if(i<0)return;
      const j=q.plates.findIndex(pair=>pair.includes(target[2*i]));
      [q.plates[i],q.plates[j]]=[q.plates[j],q.plates[i]];
      if(q.plates[i][0]!==target[i*2])q.plates[i].reverse();
      q.selected=i;refresh();
    }
    function check(){
      if(!ready(q))return b.put(root,'hint',text('Open your copy. After folding, the pages should read 1 to 8.'));
      b.mark('press','The press printed page eight beside page one. Both ended up exactly where they ought to be.');
      to('color');
    }
    refresh();
  }

  function color(){
    const b=B(),q=draft(),m=manuscripts[q.ms];
    b.page('The cloth drawer',text(q.other==null?'The color on the spine will be visible wherever this copy goes.':
      'Two covers. A person coming the other way will see this one first.')+b.little(stock[q.ink][0],m.title),[
      ...stock.map(([title],i)=>[title+(q.ink===i?' ✓':''),()=>{q.ink=i;write(q);color();},'color-'+i]),
      ['Take the cloth to the sewing frame',()=>to('stitch'),'frame'],['Try the press again',()=>to('press'),'back'],b.back
    ],{kind:'book',ink:q.ink,ms:q.ms});
  }
  function stitch(){
    const b=B(),q=draft();
    const p=b.page('The sewing frame',fine('Start in the middle. Go to either end one hole at a time. Double back one hole, leap over the middle and go to the far end. Now come back to the middle.')+
      b.region('trace')+b.group('holes',5)+b.region('hint','bd-speech'),[
      ['Tie the thread',tie,'tie'],['Lift one stitch',()=>{q.path.pop();refresh();},'undo'],
      ['Point to the next hole',()=>say(sewn(q)?'Tie the thread.':'Try '+nextStitch(q).join(' or ')+'.'),'hint'],
      ['Back to the drawer',()=>to('color'),'back'],b.back
    ],{kind:'sew',path:q.path,ink:q.ink});
    function say(t){b.put(p,'hint',text(t));}
    function refresh(){
      b.row(p,'holes',roles.map((_,i)=>[String(i+1),()=>sew(i+1),'hole-'+(i+1),'',q.path.at(-1)===i+1]));
      b.put(p,'trace',b.little(q.path.join(' · ')||'Five holes',sewn(q)?'Ready to tie':q.path.length%2?'Outside':'Inside'));
      say(sewn(q)?'Both ends of the thread are inside the book.':'Tap a hole or its number.');
      write(q);
    }
    function sew(i){
      if(sewn(q))return say('The needle is home. Pull the two ends tight.');
      if(!nextStitch(q).includes(i))return say('That leaves a loose loop. Try the next hole in the pattern.');
      q.path.push(i);refresh();
    }
    function tie(){
      if(!sewn(q))return say('Bring the two ends of the thread together in the middle first.');
      b.mark('sewn','A row of five holes held two sheets of folded paper together.');to('sign');
    }
    const c=p.querySelector('canvas');c.classList.add('bd-touch');c.onclick=e=>{
      const rect=c.getBoundingClientRect(),x=(e.clientX-rect.left)*184/rect.width;
      const k=Math.round((x-32)/30)+1;if(k>0&&k<=5)sew(k);
    };
    refresh();
  }
  function sign(){
    const b=B(),q=draft(),m=manuscripts[q.ms],subtitle=q.other==null?m.title:m.title+' · The other way';
    const root=b.page('On the front',text('What would you like the person coming in off the quay to see?')+
      b.field('title','Give it a title',54,q.title||subtitle)+b.field('sign','A name or a dedication',84,q.signature)+
      fine('This copy lives on the in-game shelf. A stamp can be added later.'),[
      ['Bind this edition',finish,'bind'],['Read it once more',()=>reading(q,work),'read'],
      ['Back to the sewing room',()=>to('stitch'),'back'],b.back
    ],{kind:'book',ink:q.ink,ms:q.ms});
    const field=id=>root.querySelector('[data-bd="'+id+'"]');
    function store(){
      q.title=field('title').value;q.signature=field('sign').value;write(q);
    }
    field('title').oninput=store;field('sign').oninput=store;
    function finish(){
      store();
      const title=q.title.trim()||subtitle;
      const book={title,signature:q.signature.trim(),ink:q.ink,ms:q.ms,cuts:q.cuts,bound:b.day()};
      const books=all(),other=q.other!=null,id=other?q.other:books.length;
      const next=other?books.map(v=>v.id===id?{...v,other:book}:v):[...books,{...book,id}];
      b.write({books:next,draft:null});
      b.mark(other?'double':'first',other?'A book with two front covers went onto Eva’s shelf.':'The first book we made together went onto the little barrow.');
      b.page(title,b.say('charles',other?'I have a copy on the seat beside me. A lady has been reading it from the other end for at least twenty minutes.':
        'There it is. Exactly half. Now would it be a terrible nuisance if we could expand it a little? I rather liked the other seven thousand five hundred words.')+
        b.say('max',other?'I saw a child turn that book over and decide to read it all the way through again.':'I don’t know how anybody could possibly publish the thing. Let me see it again.'),[
        ['Open my book',()=>bookPage(id,other),'read'],
        !other&&['Give it a second front cover',()=>choose(q.ms,id),'reverse'],
        ['Take a copy to Eva',()=>lend(id),'loan'],['Read the shelf',shelf,'shelf'],b.back,b.close
      ],{kind:'book',ink:q.ink,ms:q.ms,second:other?volume(id).ink:null});
    }
  }

  const replies={
    charles:['I read the opening over the telephone. Somebody on the other end wrote down the whole paragraph and sent it back to me.','I’ve underlined one word. I would like to send you two possible replacements.'],
    max:['We sold one. The person who bought it had come in for a map.','The figures work if we charge for the second cover and give the first one away.'],
    tracy:['I had to put my finger between those two pages when the bell went. I’m going to want another copy for the ride home.','It’s been a long time since I knew what a book was about before I knew what it weighed.'],
    eva:['A girl read it to the boy sitting next to her on the steps. He’s on the waiting list now.','I left the slip in the middle. You can tell which way I started.'],
    kira:['I copied the date out of a book on the next shelf. That whole street was underwater at the time. Much more interesting.','I was going to read as far as that paragraph. Then it was dark.'],
    linn:['If we put the light right behind this page you can see what’s coming next. I think I can use that.','A boy volunteered to read the part that isn’t there. He stood in the wings for the whole second act.'],
    kathy:['We passed it around until the plates came out. You might notice a little orange mark in the margin.','Read this at a table with someone opposite you and ask them to do the last line.'],
    diana:['Do you know the walk down to the garden? Your last sentence is the part between the bend and the bridge.','I have copied it on the back of an old envelope. It took the walk home to decide where to break the line.'],
    jenni:['The signature is very nice. You were eating something when you wrote it. I can tell.','Your book’s been sitting open on our kitchen table. Someone’s used the corner of a napkin to mark the place.']
  };
  const loans=()=>B().part('loans');
  const returns=()=>Object.values(loans()).filter(q=>q.due<=B().minute());
  const logKey=(id,k)=>id+'-'+k;
  function shelf(){
    const b=B(),books=all();
    b.page('The first editions',b.little(count(b.read())+' on the shelf',Object.keys(loans()).length+' on loan')+
      text(books.length?'A little card inside each cover records where it went and what came back.':
      'Tracy’s dusted the shelf. Eva has cut the first library card. They’re waiting for the first book.'),[
        ...[...books].reverse().map(v=>[v.title,()=>bookPage(v.id),'book-'+v.id,
          stock[v.ink][0]+(v.other?'   ·   Two covers':'')+'   ·   '+b.clock.date(v.bound*1440)]),
        [draft()?'Continue my edition':'Start a book',work,'current'],
        ['The manuscript cupboard',cabinet,'choose'],['Returned copies',inbox,'mail'],['The five books at home','library','home'],b.back,b.close
    ],{kind:'cabinet',count:books.length});
  }
  function bookPage(id,backward=false){
    const b=B(),record=volume(id),v=backward?record.other:record,notes=Object.values(b.part('letters')).filter(q=>q.id===id);
    b.page(v.title,b.little(stock[v.ink][0],backward?'Second cover':'First cover')+
      (v.signature?b.span('On the title page',v.signature):fine('A fresh copy, still stiff at the spine.'))+
      (record.stamp?b.span('Jenni’s copy',record.stamp):'')+
      (notes.length?fine(notes.map(q=>b.name(q.to)).join(', ')+' read this copy.'):''),
      [['Read the five leaves',()=>reading(v,()=>bookPage(id,backward)),'read'],
      record.other?['Turn it over',()=>bookPage(id,!backward),'flip',backward?record.title:record.other.title]:
        ['Bind the other seven thousand five hundred words',()=>choose(v.ms,id),'reverse'],
      ['Ask Eva to pass it on',()=>lend(id),'loan'],
      !record.stamp&&['A signed copy for Jenni',()=>FarmBinderyStories.autograph(id),'stamp'],
      ...notes.map(note=>[b.name(note.to)+'’s slip',()=>reply(note),'letter-'+note.to]),
      ['Back to the shelf',shelf,'shelf'],b.back,b.close],{kind:'book',ink:v.ink,ms:v.ms,
        second:backward?record.ink:record.other?.ink});
  }
  function lend(id){
    const b=B(),books=all(),letters=b.part('letters');
    if(!books.length)return b.page('Eva’s desk',b.say('eva','Bring the first copy back here and we can see where it wants to go.'),[
      [progress(b.read()).action,work,'current'],b.back,b.close],{kind:'book',ink:0,ms:0});
    if(id==null){
      return b.page('Choose a copy',b.say('eva','One to keep. One to lend. I can find someone who needs a book.'),[
        ...[...books].reverse().map(v=>[v.title,()=>lend(v.id),'book-'+v.id]),
        ['The ones that came home',inbox,'mail'],b.back,b.close],{kind:'cabinet',count:books.length});
    }
    if(loans()[id])return track(id);
    const v=volume(id),choices=FarmBinderyCast.identifiers.filter(k=>!letters[logKey(id,k)]);
    b.page(v.title,b.say('eva',choices.length?'I liked this one. Would it be all right if I gave it to somebody?':
      'It’s been under every lamp in the neighborhood. Could you make another one?')+
      fine('Choose a reader in the game. Eva keeps one traveling copy in the book bag at a time.'),[
      ...choices.map((k,i)=>[b.name(k),()=>{
        const due=b.minute()+60*(6+((id+i*5)%23));
        b.save('loans',{[id]:{id,to:k,due,other:!!v.other}});track(id);
      },'to-'+k,FarmBinderyCast.people[k].title]),
      ['Keep this copy here',()=>bookPage(id),'keep'],['Other books',shelf,'shelf'],b.back,b.close
    ],{kind:'person',person:'eva'});
  }
  function track(id){
    const b=B(),q=loans()[id],v=volume(id),waiting=q.due>b.minute();
    b.page(v.title,text(waiting?b.name(q.to)+' has Eva’s copy. There will be something in the return box after '+b.date(q.due)+'.':
      'The parcel is here. Somebody wrapped it up in a sheet of the local paper.')+
      b.span('The shipping label',b.name(q.to)+'   ·   '+b.date(q.due)),[
        waiting?['Visit the return time',()=>{FarmDay.previewMoment(q.due);track(id);},'later','Preview the quay at this time.']:
          ['Open the parcel',()=>{
            const allLoans={...loans()};delete allLoans[id];
            const key=logKey(id,q.to);
            b.write({loans:allLoans,letters:{...b.part('letters'),[key]:q}});
            b.mark('letter','A copy of our book came back heavier than when it went out.');reply(q);
          },'open'],
        ['The return box',inbox,'mail'],b.present(),b.back,b.close
    ],{kind:'mail',closed:waiting});
  }
  function reply(q){
    const b=B(),v=volume(q.id),pick=(v.ms+FarmBinderyCast.identifiers.indexOf(q.to))%5;
    const from=q.other?v.other:v,words=manuscripts[v.ms].pages[pick][from.cuts[pick]];
    b.page(b.name(q.to)+'’s slip',b.span('The place they marked',words)+
      b.say(q.to,replies[q.to][Number(q.other||v.cuts[pick]===1)])+
      fine(from.title+'   ·   '+b.date(q.due)),[
      ['Read the book',()=>bookPage(q.id,q.other),'read'],['Send it on',()=>lend(q.id),'next'],
      ['Return basket',inbox,'mail'],b.present(),b.back,b.close
    ],{kind:'mail',closed:false});
  }
  function inbox(){
    const b=B(),out=Object.values(loans()),letters=Object.values(b.part('letters'));
    b.page('The return box',b.little(out.length+' out',returns().length+' ready')+
      text(out.length||letters.length?'Every returned copy has a little more in it than the one that left the building.':'The bottom is lined with a folded map of the harbor.'),[
      ...out.map(q=>[volume(q.id).title,()=>track(q.id),'track-'+q.id,
        b.name(q.to)+(q.due>b.minute()?'   ·   '+b.date(q.due):'   ·   Returned')]),
      ...letters.reverse().map(q=>[b.name(q.to)+'’s slip',()=>reply(q),'note-'+logKey(q.id,q.to),volume(q.id).title]),
      ['A copy for Eva',()=>lend(),'loan'],['The book barrow',shelf,'shelf'],b.back,b.close
    ],{kind:'mail',closed:returns().length===0});
  }
  function use(key){
    if(key==='cabinet')return cabinet();
    if(key==='mail')return inbox();
    if(key==='loan'||key==='copy')return lend();
    if(key==='shelf')return shelf();
    if(key==='machine'&&draft()?.phase==='color')return color();
    const station=({cuts:'cuts',scale:'cuts',ink:'color',machine:'press',impose:'press',sew:'stitch',cover:'color',gold:'sign'})[key];
    if(draft()?.phase===station||!draft()&&key==='cuts')return work();
    unfinished();
  }
  return {uses,use,count,progress,work,cabinet,choose,shelf,bookPage,all,volume,update,lend,returns,inbox,stock,
    manuscripts,roles,blocks,size,total,valid,closest,target,pages,ready,thread,nextStitch};
})();
