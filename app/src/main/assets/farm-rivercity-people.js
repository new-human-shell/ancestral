/* Five cohorts share six houses. For a given watch, the directory,
   walking sprites and witness pages all read the same household roll. */
'use strict';
window.FarmRiverPeople=(()=>{
  const S=FarmRiver,C=()=>FarmRiverCity,H=()=>FarmRiverHouse,B=()=>FarmRiverStory;
  const {homes,read,save}=S;
  const families=[
    [
      ['Daro',0,'The old ferryman','I’m beginning to think it’s the other bank that goes back and forth.'],
      ['Sena',1,'The long knot','Everybody asks me to teach them the knot I use to tie up the ferry. Nobody ever asks how to untie it.'],
      ['Lio',0,'A gull made out of river grass','I can hold my breath from here to the yellow post. Will you stand there and tell me if I did?'],
      ['Anu',1,'The first person awake','Sometimes I have to wake up both banks of the river before I can take anybody across.'],
      ['Suli',1,'A pocketful of oars','I make boats small enough to go down the gutter when it rains. There’s a whole fleet at the bottom.']
    ],[
      ['Umbi',1,'The corner of the oven','The reason I sit here is so I know who took the first loaf. It’s usually me.'],
      ['Ira',0,'A pocket of flour','When the whole room gets white you can tell by the smell which oven you’re standing in front of.'],
      ['Hami',0,'The black loaf','The underneath part has been closer to the fire. You can still hear it if you put it to your ear.'],
      ['Levi',1,'The slate on the wall','When I count loaves they keep turning into people I know. I’m up to the man with the duck.'],
      ['Tama',1,'A very little baker','I take my dough to bed so I’ll be there when it starts to grow.']
    ],[
      ['Rumi',1,'The potter at the blue doors','Put your hand inside a cup I made when I was young. That’s what I felt like.'],
      ['Avi',0,'A mouth for every jar','I make the first jar of the day too big. By the end of the day there’s always something I can put in it.'],
      ['Bir',1,'A bird in the clay','I think if I could make the right hole in a bird I could teach it to call my brother.'],
      ['Ori',0,'The ladder into the kiln','It’s like going up a mountain without going out of the house.'],
      ['Roi',0,'A little horse','I wanted a horse. She gave me a lump of earth and said I had plenty of time.']
    ],[
      ['Kes',0,'A knot in the sky','I tied one end to the top of the door and went walking. My sister stayed home and wound me back.'],
      ['Yam',1,'A thumb dark with indigo','If you need to mark a page just put my hand down on it.'],
      ['Yali',1,'Something under the pillow','There’s a piece of red string still attached to the moon. Could you move the bed a little closer to the window?'],
      ['Rin',0,'A blue square','I’d like a piece of cloth the size of the sky with one little patch of sunlight in it.'],
      ['Uma',1,'The lower reed','If I put this under the wall by the vats I hear somebody on the other side blowing back.']
    ],[
      ['Melo',0,'The man above the water','Every time a lamp goes on down there I can tell you who bought the oil.'],
      ['Ala',1,'The olive jar','I used to choose the best olives by looking at them. Now I eat my way through the basket.'],
      ['Seli',1,'The high branch','Every morning there’s a bird in the top of the tree. I think she’s asking how we’re getting along without wings.'],
      ['Tedi',0,'Two pockets of stones','One side’s for throwing. The other’s for planting. Could you help me remember which?'],
      ['Aro',0,'The smallest shadow','I go right up to the top of the path with my brothers so the sun can see all of us at once.']
    ],[
      ['Aya',1,'A mirror on a stick','Here. Stand in the sun and I’ll show you to the people up on the hill.'],
      ['Mez',0,'Twelve pieces of white','If I cut a cake of salt too small they tell me I’m trying to buy something with snow.'],
      ['Piri',0,'The slow patch of sunlight','Can you shine this in front of my dog? Don’t make it go too fast, he’s very old.'],
      ['Tev',1,'The first light','My job is to catch the sun in a pan. It’s going well.'],
      ['Ili',0,'Two tiny mirrors','I turn one toward the other and they talk all the way into the mountain.']
    ]
  ];
  const writers=[
    ['Tar',0,'The keeper of the steps','A line has to end somewhere. Mine ends at the edge of this stone. Whose name can I leave for tomorrow?'],
    ['Ena',1,'The listener by the cooking fire','I take the bowl back at the end. People will tell a bowl almost anything.'],
    ['Dinu',1,'A ruler made of tamarisk','The old clerk taught me to leave a thumb of empty space along the side. He never said whose thumb.'],
    ['Gal',0,'A piece of charcoal wrapped in linen','Tell me exactly where you were standing. I’ve got two accounts here and there were only two people in the room.'],
    ['Tem',0,'The last keeper of the steps','I know this man because he got three extra loaves. This woman I know because she complained about it.'],
    ['Ria',1,'The one who gathers the pieces','Most of these letters survived because an old man was cold. He put them in the cracks in his wall.']
  ];
  const list=[...families.flat(),...writers].map(([name,f,title,line],id)=>({
    id,name,sex:f?'Female':'Male',title,line,h:id<30?Math.floor(id/5):-1,born:id<30?id%5:Math.floor((id-30)/2)
  }));
  const name=id=>list[id]?.name||'A passerby';
  const who=(s,h,tier=1)=>h*5+S.gen(s)+tier;
  const writer=(s,n)=>30+2*S.gen(s)+n;
  const rank=(s,id)=>list[id].born-S.gen(s);
  const live=s=>homes.flatMap(h=>[0,1,2].map(n=>who(s,h.i,n))).concat(writer(s,0),writer(s,1));
  const years=(s,id)=>id>=30?47-(id%2)*11:54-22*rank(s,id)+(list[id].h%3);
  const traits=['Owns the old key','Runs the bench','Still learning'];
  const role=(s,id)=>id>=30?list[id].title:(traits[rank(s,id)]||'An earlier hand')+'   ·   '+homes[list[id].h].trade;
  const walks=['ford','court','gate','market','ridge','well'];
  const pairStreet=['sluice','market','court','gate','ridge','road'];
  function place(s,id){
    if(!live(s).includes(id))return '';
    const w=S.watch(s),d=S.day(s),n=rank(s,id),h=list[id].h;
    if(id>=30)return id%2?['well','market','archive','court','archive','dig'][w]:['gate','court','court','archive','gate','archive'][w];
    const q=homes[h],turn=(d+h)%6;
    if(w===0)return [q.home,q.shop,walks[h]][n];
    if(w===1)return [walks[turn],h%2?'market':q.shop,q.shop][n];
    if(w===2)return [q.shop,q.shop,pairStreet[(h+Math.floor(d/2))%6]][n];
    if(w===3)return [pairStreet[h],walks[(turn+1)%6],homes[(h+1+d%3)%6].home][n];
    if(w===4)return [q.home,q.home,S.roll(s)===1?homes[(h+1)%6].home:q.home][n];
    return n===1&&(h+d)%5===0?'road':q.home;
  }
  const here=(k,s)=>live(s).filter(id=>place(s,id)===k);
  function actor(id,s=read()){
    const p=list[id],age=years(s,id),seed=id%6,f=p.sex==='Female',h=p.h;
    const shade=h<0?(id%2?'#9b4743':'#33496a'):homes[h].shade;
    const skin=['#d78958','#b56742','#d8946b','#965a42','#edac73','#c17651'][(id+Math.floor(id/5))%6];
    const hair=(f?[11,7,8,9,10,12]:[2,1,5,3,4,8])[seed];
    const appearance={...AvatarMaker.preset(seed,p.sex,age<13?1:3),visualAge:age,skin,hair,
      hairColor:age>50?'#938077':['#362329','#532e23','#37202b','#241a25','#5b382b'][id%5],
      shirtColor:shade,shirt:f?1:0,pantsColor:age>48?'#dbb478':'#89603d',shoeColor:'#71402e',
      glasses:0,detail:0,facial:!f&&age>25?4:0,hat:!f&&h===4?1:0,hatColor:'#dfb872'};
    return {id:'river:'+id+':'+age,riverId:id,riverCity:true,age,sex:p.sex,appearance,name:p.name};
  }
  const notes=[
    ['Someone has mended the hole in the boat with a tiny door. I expect whoever put it there is planning to go somewhere.',
      'We crossed at first light. At the far end the rope came back warm from another hand.'],
    ['I put your loaf high up, where the children can’t get at it. They brought a stool. Could you come by before they learn about ladders?',
      'The grain chest was singing all evening. A cricket arrived with the new barley and I haven’t had the heart to tell it.'],
    ['Come by the kiln in the morning. There’s a jar in there with a mouth just the right size to catch an echo.',
      'We had to break the little cup to get a stone out. I kept the piece that remembers your hand.'],
    ['A boy came in to have a piece of the sky dyed blue. I charged him for thread and he paid in rain.',
      'We opened a bundle of clothes from the old house today. If you breathe into them they remember the shape of someone.'],
    ['All our little lamps came on together. Then we blew yours out so you could see which house to come to.',
      'Another branch has reached the window. Now the olives can drop right into the bowl on the table.'],
    ['The white road turned to water last night. I marked the edge in charcoal so we can put it back tomorrow.',
      'We sent the light of the mirrors all the way to the steps. The clerk stood in it a long time before he turned around.']
  ];
  function postcard(s,h){
    const last=s.records.at(-1);
    if(last&&last.note&&S.day(s)%3===1)return 'I heard someone say “'+last.note+'” at the gate today. Do you remember where we first heard that?';
    return notes[h][Math.floor(S.day(s)/6)%2];
  }
  const childhood=[
    ['I can hold my breath all the way across now. The funny thing is how close the two banks have got.',
      'Somebody has painted the yellow post white. Could you tell them we’re still using it?'],
    ['The black loaf is still up there. Every morning I knock and ask whether anybody wants it warmed.',
      'The young ones have begun burning a loaf on purpose. I suppose at my age I should pretend to be angry.'],
    ['You turn the little sparrow over and blow. There’s a crack along the wing where the bird learned a second note.',
      'I don’t hear the whistle anymore. I know it’s working because all the little heads come up at once.'],
    ['I’ve built the bed right into the roof now. There’s still a long piece of red string under the pillow.',
      'I ought to take down that cord. A child was here yesterday asking what used to be tied to the moon.'],
    ['A little yellow bird nested here for eleven years. I was busy grinding olives the day it left.',
      'I keep the branch empty on the off chance. There have been so many kinds of bird since then.'],
    ['Now my children are making the little patch of sunlight run. The old dog’s grandchild is chasing it.',
      'I’ve had to teach somebody else the angle. I go to the other side of the road and catch the light on my face.']
  ];
  const tradeTalk=[
    'The rope and I have come to an agreement. When the current changes, one of us lets go.',
    'I walk between the two ovens all morning. By noon you can see on my face which one has the better fire.',
    'The first time I had to break a jar I asked somebody else to do it. I’m still unhappy about the second time.',
    'I send a piece of plain thread home with every cloth. Every few years somebody comes back with the right color.',
    'A family from up the hill came to buy the shade. I sent them home with a little tree.',
    'The new mirror is so bright I have to turn it face down to admire it.'
  ];
  function words(s,id){
    const p=list[id],h=p.h,i=(s.talk[id]||0),g=S.gen(s);
    if(id>=30)return i%2?B().scribeLine(s,id%2):p.line;
    const memory=B().legacy(s,id),own=childhood[h];
    const lines=[
      p.born===2&&g?own[g-1]:p.line,
      memory||postcard(s,h),
      (s.friends[id]||0)>0?'I still owe you for the '+homes[s.gifts[id]].good.toLowerCase()+'. Next time bring only yourself.':
        rank(s,id)===2?notes[h][0]:tradeTalk[h],
      S.house(s)?.i===h?'Somebody has moved your mat closer to the door. I think they want to hear the moment you come in.':notes[h][1]
    ];
    return lines[i%lines.length];
  }
  function talkAt(id){
    const s=read(),k=place(s,id);
    if(!k)return old(id);
    C().walk(k,actor(id,s).id,'person');
  }
  const back=['People of the river',()=>directory(),'people'];
  function directory(){
    const s=read(),c=C();
    c.page('People of the river',c.entry(s)+c.text('Three generations at a time. You can find anyone by their household, even if they’re out.')+
      c.fine(S.roll(s)===1?'The roll names the children first.':'The elders stand at the head of the roll.'),[
      ...homes.map(h=>[h.name,()=>family(h.i),'family-'+h.i,[0,1,2].map(t=>name(who(s,h.i,t))).join(' · ')]),
      ...[0,1].map(q=>[name(writer(s,q)),()=>person(writer(s,q)),'scribe-'+q,list[writer(s,q)].title]),
      ['Who’s nearby?',nearby,'nearby'],c.objective,c.guide,c.close
    ],'people');
  }
  function nearby(){
    const s=read(),c=C(),k=c.where()||'ford',ids=here(k,s);
    c.page(c.label(k),c.entry(s)+(ids.length?c.text('You can call to them from here.'):c.text('The street is quiet. Try a different watch.')),[
      ...ids.map(id=>[name(id),()=>talkAt(id),'visit-'+id,role(s,id)]),
      ['Wait a watch',()=>{S.advance(s);nearby();},'wait'],back,c.guide,c.close
    ],{kind:'district',key:k});
  }
  function family(h){
    const c=C(),s=read(),q=homes[h],branch=[0,1,2].map(n=>who(s,h,n));
    if(S.roll(s)===1)branch.reverse();
    c.page(q.name,c.entry(s)+c.ribbon(q.trade,'Trust '+s.trust[h])+
      c.text(s.digest[h]?'The last thing brought in was '+homes[s.digest[h].need].good.toLowerCase()+'.':'A lamp burns in the wall beside the door.'),[
      ...branch.map(id=>[name(id)+' · '+years(s,id),()=>person(id),'person-'+id,c.label(place(s,id))]),
      ...Array.from({length:S.gen(s)},(_,i)=>q.i*5+i).map(id=>[name(id),()=>old(id),'old-'+id,'An earlier generation']),
      ['A household story',()=>H().kin(h),'kin'],['Visit the house',c.go(q.home),'home'],
      [q.place,c.go(q.shop),'shop'],back,c.guide,c.close
    ],{kind:'family',h});
  }
  function person(id){
    const s=read(),c=C(),p=list[id],k=place(s,id);
    if(!k)return old(id);
    const next={...s,step:s.step+1};
    c.page(name(id),c.entry(s)+c.ribbon(p.title,years(s,id)+' years')+
      c.slip(c.label(k),'Next watch   ·   '+c.label(place(next,id))),[
        ['Find '+p.name,()=>talkAt(id),'visit'],p.h>=0&&['Family',()=>family(p.h),'family'],
        ['Wait one watch',()=>{S.advance(s);person(id);},'wait'],back,c.guide,c.close
      ],{kind:'person',id});
  }
  function old(id){
    const s=read(),p=list[id],c=C();
    const marks=s.records.filter(r=>r.ids.includes(id));
    c.page('A piece of '+p.name,c.slip(p.title,p.line)+
      c.text(B().legacy(s,id)||'The impression has been worn smooth by people touching it.')+
      c.fine('Someone has drawn a cup beside this name on the family roll.'),[
        ...marks.map(r=>['Read '+r.title,()=>B().record(r.index),'case-'+r.index]),
        p.h>=0&&['Family',()=>family(p.h),'family'],back,c.guide,c.close
      ],{kind:'old',id});
  }
  function meet(id){
    const s=read(),c=C(),p=list[id],h=p.h,k=place(s,id);
    if(!k)return old(id);
    const line=words(s,id),roleHere=role(s,id),witness=B().witness(s,id);
    const company=here(k,s).find(x=>x!==id&&list[x].h!==h);
    s.talk[id]=(s.talk[id]||0)+1;s.trace.firstPerson??=id;save(s);
    c.page(p.name,c.entry(s)+c.ribbon(roleHere,years(s,id)+' years')+
      c.speak(id,line,s)+(witness>=0?c.slip('At the assembly',B().cases[s.records.length].title):c.fine(c.label(k))),[
      witness>=0&&[s.ruling.heard?.[witness]?'Hear it again':'What did you see?',()=>B().testimony(id),'witness'],
      id>=30&&['Read this copy',()=>B().roll(id%2),'roll'],
      h>=0&&['Something for the house',()=>H().kin(h),'kin'],
      h>=0&&['The errand',()=>H().request(h),'errand'],
      company!=null&&['Listen to '+name(company),()=>exchange(id,company),'pair'],
      ['What can I bring?',()=>gift(id),'gift'],
      ['Stay a little longer',()=>meet(id),'more'],['Where do you go?',()=>person(id),'schedule'],
      c.guide,c.close
    ]);
  }
  function exchange(id,other){
    const c=C(),s=read(),a=list[id],b=list[other],mount=place(s,id);
    const n=(id+other+S.day(s))%6;
    const lines=[
      ['I’m sure it was yesterday.','It was the day after yesterday.','Well of course it is now. I mean when it happened.'],
      ['Hold this.','Is it supposed to be moving?','That’s what I was hoping to find out.'],
      ['Who’s keeping the old key?','I made it into a hook for the lamp.','I’m going to need it in the shape of a key for a moment.'],
      ['They left your name out.','How much space is there?','We can give you the first half now.'],
      ['Look over there. On the other side of the water.','I know. I’m trying not to wave.','It’s all right. They waved first.'],
      ['Someone has already got to the last piece.','You have a crumb on your chin.','And on the other side?']
    ][n];
    const shared=homes[b.h]?.good.toLowerCase();
    const note=shared&&s.gifts[id]===b.h?'The '+shared+' you brought '+a.name+' lies between them.':c.label(mount);
    c.page(a.name+' and '+b.name,c.fine(note)+c.speak(id,lines[0],s)+c.speak(other,lines[1],s)+c.speak(id,lines[2],s),[
      ['Talk to '+b.name,()=>meet(other),'other'],['Talk to '+a.name,()=>meet(id),'back'],c.guide,c.close
    ]);
  }
  function gift(id){
    const s=read(),p=list[id],want=(id+2)%6,c=C(),h=homes[want],count=s.pack[want];
    c.page('For '+p.name,c.speak(id,'Some '+h.good.toLowerCase()+' would be lovely. Sit awhile if you have the time.',s)+
      c.ribbon(h.good,count+' in the basket'),[
      count&&['Offer one',()=>{
        S.add(s,want,-1);s.gifts[id]=want;s.friends[id]=(s.friends[id]||0)+1;
        if(p.h>=0)s.trust[p.h]++;
        S.log(s,'You left '+h.good.toLowerCase()+' with '+name(id)+'.');save(s);
        c.page(p.name,c.speak(id,'There. Just the place for it. Will you tell the people who made it I asked for it by name?'),
          [['Stay awhile',()=>meet(id),'more'],back,c.guide,c.close],{kind:'person',id});
      },'offer'],
      [h.place,()=>FarmRiverTrades.about(want),'trade'],['Buy one',()=>H().stall(want),'stall'],
      ['Sit awhile',()=>meet(id),'more'],c.guide,c.close
    ],{kind:'trade',i:want});
  }
  return {list,name,place,writer,who,rank,years,role,live,here,actor,postcard,talkAt,directory,person,family,old,meet};
})();
