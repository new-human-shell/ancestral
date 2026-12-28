/* Six front doors. Each house keeps its own shelves and memories. */
'use strict';
window.FarmRiverHouse=(()=>{
  const S=FarmRiver,C=()=>FarmRiverCity,P=()=>FarmRiverPeople,T=()=>FarmRiverTrades;
  const {read,save,homes}=S;
  const inventoryLink=['My basket',()=>inventory(),'basket'];
  const marketLink=['The stalls',()=>market(),'market'];
  const chooseLink=['The houses',()=>choose(),'houses'];
  const close=['Get up',()=>closeModal(),'close'];
  const furnishings=[
    ['A mat under the window','A visitor leaves you a silver piece after a night’s rest.'],
    ['A bread bowl','There will be enough to serve whoever drops by for supper.'],
    ['A painted jar','It catches water for the household’s workshop.'],
    ['A curtain of blue cloth','Turn it over to put a different pattern on the window.'],
    ['A small oil lamp','Look for the light in the deepest watch of the night.'],
    ['A salt cellar','The caravan always leaves a little something for a house with an open cellar.']
  ];
  const plans=[
    'Creaking rope, a bed rocking on the water, the sound of birds under the eaves.',
    'A round wall that’s still warm in the morning. An elbow in the ribs when the baker gets up.',
    'A family that can mend anything. When the wind changes it smells of woodsmoke.',
    'A blue courtyard and an immense length of thread that someone is always just about to roll up.',
    'The highest bed on the hill. The wind blows through the room before dawn.',
    'A little mirror by the door to catch the first sun off the pans.'
  ];
  function choose(){
    const c=C(),s=read();
    c.page('A place in the city',c.entry(s)+c.text('Six households have a place for a stranger. Move in for a day or a generation. Anything you leave on the wall will be here when you come back.'),[
      ...homes.map(h=>[(s.house===h.i?'✓ ':'')+h.name,()=>room(h.i),'house-'+h.i,plans[h.i]]),
      ['The six trades',T().index,'trades'],c.guide,c.close
    ],'homes');
  }
  function room(i){
    const c=C(),s=read(),q=homes[i],mine=s.house===i,deed=s.homeStories[i]?.[S.gen(s)];
    const nickname=s.furnish[i]?.name;
    c.page(nickname||q.name,c.entry(s)+c.ribbon(mine?'Your room':q.trade,'Trust '+s.trust[i])+
      c.text(plans[i])+(deed?c.slip('At this door',deed.memory):'')+
      c.fine(mine?'The key is beside the little window.':'You can visit your neighbors whether you live here or not.'),[
        !mine&&['Unroll my mat here',()=>settle(i),'move',s.house!=null?'Keep your belongings in both places.':'No payment needed.'],
        mine&&['Arrange the room',()=>decorate(i),'arrange'],
        ['Go in',c.go(q.home),'enter'],['Rest under the roof',()=>rest(i),'rest'],
        ['What the house kept',()=>kin(i),'kin',deed?'Read the family memory':'A story in this generation'],
        ['Meet the household',()=>P().family(i),'people'],['An errand',()=>request(i),'job'],
        ['At the bench',()=>T().about(i),'trade'],chooseLink,c.guide,c.close
      ],{kind:'home',h:i});
  }
  function settle(i){
    const c=C(),s=read(),h=homes[i],first=!s.furnish[i];
    s.house=i;s.trace.home??=i;
    s.furnish[i]??={goods:[],pattern:0};
    if(first){
      s.trust[i]++;S.add(s,i);
      S.log(s,'You unpacked a little basket at '+h.name+'.');
      S.event('mat','We made a home in the margin of a book.');
    }
    save(s);S.rebuild();
    const id=P().who(s,i,1);
    c.page('A key from '+P().name(id),c.speak(id,first?'You’ll find something in the basket. The small key is for the door. The big key belongs to the dog. He likes the noise it makes.':
      'We left everything just where you put it. Well, we washed a few things.',s)+
      (first?c.slip('A welcome gift',h.good):''),[
        ['See the house',c.go(h.home),'enter'],['Arrange the room',()=>decorate(i),'arrange'],
        ['The household',()=>room(i),'home'],c.guide,c.close
      ],{kind:'home',h:i});
  }
  function decorate(i,msg=''){
    const c=C(),s=read(),q=s.furnish[i];
    if(s.house!==i||!q)return room(i);
    const root=c.page('The small key',c.entry(s)+c.field('room','A name for this room',44,q.name||'')+
      (msg?c.slip('By the window',msg):c.fine('Choose a thing to leave here. Each one costs one of the goods in your basket. You can take it down again.')),[
      ['Name the room',()=>{q.name=root.querySelector('input').value.trim();save(s);decorate(i,'A little sign above the window reads “'+(q.name||homes[i].name)+'”.');},'name'],
      ['Look around',c.go(homes[i].home),'enter'],
      ...furnishings.map(([title,detail],k)=>{
        const ready=q.goods.includes(k);
        return [(ready?'Take down · ':'')+title,()=>{
          if(!ready&&!s.pack[k])return stall(k);
          if(ready){q.goods=q.goods.filter(v=>v!==k);S.add(s,k);}
          else{q.goods.push(k);S.add(s,k,-1);}
          save(s);S.rebuild();decorate(i,ready?'Back in the basket.':detail);
        },'item-'+k,ready?detail:homes[k].good+'   ·   '+s.pack[k]+' in basket'];
      }),
      q.goods.includes(3)&&['Turn the curtain',()=>{q.pattern=(q.pattern+1)%3;save(s);S.rebuild();decorate(i,'The design has changed.');},'pattern'],
      ['The household',()=>room(i),'home'],inventoryLink,c.guide,c.close
    ],{kind:'home',h:i});
  }
  function rest(i){
    const c=C(),s=read(),q=homes[i],home=s.house===i;
    c.page(q.name,c.entry(s)+c.text(home?'The shadow of your bed is longer than the bed itself.':'There’s an extra mat against the wall. A guest can stay until morning.')+
      c.fine('Night brings letters. At first light the caravan comes down the hill.'),[
        ['Sleep until the market stirs',()=>{
          const extra=home&&s.furnish[i]?.goods.includes(0);
          if(extra)s.coins++;
          S.advance(s,6-S.watch(s));
          const id=P().who(s,i,2);
          c.page('First light',c.entry(s)+c.speak(id,extra?'Someone came in the night. They left you this silver piece and asked where you keep your dreams.':
            'I thought if I sat here long enough you’d wake up. Can I borrow the blanket?',s)+
            (s.mail?.length?c.slip('A note from '+P().name(s.mail[0].from),s.mail[0].line):''),[
            ['Letters',post,'post'],['Go out',c.go(q.shop),'shop'],marketLink,c.guide,close
          ],{kind:'home',h:i});
        },'sleep'],
        ['Close my eyes for one watch',()=>{S.advance(s);rest(i);},'nap'],
        ['Listen to the household',()=>kin(i),'kin'],['At the door',()=>room(i),'home'],c.guide,close
      ],{kind:'home',h:i});
  }
  function inventory(){
    const c=C(),s=read();
    c.page('My basket',c.entry(s)+c.ribbon(s.coins+' silver pieces',s.pack.reduce((n,v)=>n+v,0)+' bundles')+
      c.text('Choose a bundle to open the stall. Pick up a little silver carrying things from one house to another.'),[
        ...homes.map((h,i)=>[s.pack[i]+' · '+h.good,()=>stall(i),'item-'+i,h.trade+' · '+S.levels[S.level(s,i)]]),
        ['Requests',requests,'requests'],['The six trades',T().index,'trades'],
        ['My room',s.house!=null?()=>room(s.house):choose,'home'],['The caravan',()=>FarmRiverVoyage.caravan(),'road'],
        c.objective,c.guide,c.close
      ],'basket');
  }
  function market(){
    const c=C(),s=read();
    c.page('The great market',c.entry(s)+c.ribbon(s.coins+' silver pieces','Buy / sell')+
      c.text('At first light the caravan brings two bundles and takes two. Prices rise when a stall runs low. You can give two of your own bundles for a different one.'),[
        ...homes.map((h,i)=>{
          const p=S.price(s,i);
          return [h.good,()=>stall(i),'stall-'+i,p.buy+' / '+p.sell+' silver   ·   '+s.stock[i]+' left'];
        }),
        ['Orders from the houses',requests,'requests'],inventoryLink,['The next watch',()=>{S.advance(s);market();},'wait'],c.guide,c.close
      ],'market');
  }
  function stall(i,msg=''){
    const c=C(),s=read(),h=homes[i],p=S.price(s,i);
    c.page(h.good,c.entry(s)+c.ribbon(s.coins+' silver',s.pack[i]+' in basket')+
      c.slip(h.place+'   ·   '+s.stock[i]+' bundles',msg||'The price is good until someone else makes a trade.')+
      (s.digest[i]?c.fine('Last night the household brought home '+homes[s.digest[i].need].good.toLowerCase()+'.'):''),
      [['Buy · '+p.buy,()=>stall(i,S.transfer(s,i,'buy')),'buy'],
        ['Sell · '+p.sell,()=>stall(i,S.transfer(s,i,'sell')),'sell'],
        ['Exchange two bundles',()=>barter(i),'barter'],[h.exercise,()=>T().start(i),'work'],
        ['Carry an order',()=>request(i),'order'],['Visit the bench',c.go(h.shop),'visit'],
        s.house!=null&&['Arrange my room',()=>decorate(s.house),'room'],marketLink,c.objective,c.guide,c.close
      ],{kind:'trade',i});
  }
  function barter(i){
    const c=C(),s=read(),h=homes[i],options=homes.filter(q=>q.i!==i&&s.pack[q.i]>=2);
    const ready=s.stock[i]>0&&options.length;
    c.page('Trade for '+h.good.toLowerCase(),c.text(!s.stock[i]?'The stall is empty.':ready?'Pick two bundles of the same kind.':'You need two bundles of something else.'),[
      ...(ready?options.map(q=>['Two · '+q.good,()=>{
        S.add(s,q.i,-2);S.add(s,i);s.stock[i]--;s.stock[q.i]=Math.min(12,s.stock[q.i]+2);save(s);
        stall(i,'Two for one. No silver changed hands.');
      },'swap-'+q.i]):[]),
      ['The six trades',T().index,'trades'],['Leave it',()=>stall(i),'back'],marketLink,c.guide,c.close
    ],'market');
  }
  const requestData=(s,i)=>s.deals?.[i]||S.wanted(s,i);
  function requests(){
    const c=C(),s=read();
    c.page('At the back doors',c.entry(s)+c.text('Each household needs something it can’t make. New requests come at first light. An order you take will wait for you.'),[
      ...homes.map((h,i)=>{
        const d=requestData(s,i),done=s.visits[i]===S.day(s);
        return [h.name,()=>request(i),'job-'+i,done?'Delivered today':(s.deals?.[i]?'Promised · ':'')+homes[d.item].good+' · '+d.reward+' silver'];
      }),marketLink,inventoryLink,c.guide,c.close
    ],'basket');
  }
  function request(i){
    const c=C(),s=read(),h=homes[i],done=s.visits[i]===S.day(s);
    const d=requestData(s,i),item=homes[d.item];
    const id=P().who(s,i),can=s.pack[d.item]>0;
    c.page(h.name,c.entry(s)+c.speak(id,done?'It’s right where you left it. Come back at first light. I’ll think of something else.':
      'Could you bring us a bundle from '+item.place.toLowerCase()+'? I’ve been promising to go myself since the last rain.',s)+
      (!done?c.ribbon(item.good+'   ·   '+s.pack[d.item]+' here',d.reward+' silver'):''),[
        !done&&can&&['Hand it over',()=>{
          S.add(s,d.item,-1);s.coins+=d.reward;s.trust[i]++;s.wealth[i]++;s.visits[i]=S.day(s);
          if(s.deals)delete s.deals[i];
          S.log(s,'You brought '+item.good.toLowerCase()+' to '+h.name.toLowerCase()+'.');
          S.event('trade','We took the long way through the market with a basket for a neighbor.');save(s);
          c.page('The sound of money',c.speak(id,'I counted it twice. I was enjoying the sound.',s)+
            c.ribbon('Received '+d.reward,s.coins+' silver now'),[
            ['Another order',requests,'jobs'],['At the door',()=>room(i),'home'],inventoryLink,c.guide,c.close
          ],'basket');
        },'deliver'],
        !done&&!s.deals?.[i]&&['I’ll bring it',()=>{(s.deals??={})[i]=d;save(s);request(i);},'hold'],
        !done&&['Make one',()=>T().start(d.item),'trade',item.exercise],
        !done&&['Visit the stall',()=>stall(d.item),'stall'],
        ['Other households',requests,'jobs'],['The household',()=>room(i),'home'],c.guide,c.close
      ]);
  }
  // The same child asks at ten, thirty-two and fifty-four. Each door
  // keeps earlier actions even after the household roll changes.
  const kept=[
    [
      ['A hole in the water',2,'If I put a jar under the water with the mouth down, a little room goes down with it. Would you help me put something in the room?',
        'Put in a feather','Underwater, in a room the size of a jar, a yellow feather is falling toward the sky.',
        'Leave it empty','We brought an entire jar of morning air down to the bottom of the river.'],
      ['An unexpected guest',3,'Someone has been coming into that room. I can see a little trail of bubbles all the way to the shore. Could we put in a curtain?',
        'Draw it closed','The blue curtain makes a dark place under the bow. A fish has gone to sleep in it.',
        'Leave it open','From the boat you can just see into the room. Someone has swept the floor.'],
      ['A key to the river',5,'The river is changing course. Tomorrow the room will be on dry land. How do you think we should mark the place?',
        'Write a word in salt','We wrote the word WATER around the room. The first hard rain let us in.',
        'Keep the white key','We buried the key where the bank used to be. When the water came back there was a way inside.']
    ],[
      ['The last black piece',4,'There’s a loaf so black you can’t see it in the dark. Could we hang it somewhere and wait for it to get light?',
        'Light a lamp','A dark little moon came out above the oven.',
        'Brush it with oil','The loaf was so shiny we could see our noses when we lifted it up.'],
      ['A very small baker',0,'They’ve asked me to show the children how to make the black loaf. I don’t know how to do it on purpose.',
        'Make a little paddle','Three short reeds carried a little cake into the fire. A girl brought it out in exactly the right shade.',
        'Put down a mat','A whole row of small people sat on the mat telling the color of the smoke.'],
      ['The morning door',2,'They come in the middle of the night now. Everyone wants to be awake for the first one. Can you think of a way to let them know?',
        'Knock on the jar','The black bread is ready. The children of the children come out to eat the hot end.',
        'Set a jar at the door','One small heel for every name in the street. The jar keeps them warm until morning.']
    ],[
      ['A bird without a mouth',0,'I can make a sparrow’s head, a sparrow’s feet, even a little piece of a sparrow’s eye. What do I make its song out of?',
        'Push a reed through it','The first note of the clay sparrow brings a real one in at the door.',
        'Give it a nest','A little boy put his mouth to the nest and the song came out from underneath the bird.'],
      ['The second note',5,'The little sparrow has two notes now. I know there’s a crack but I can’t find it. Would you help me look?',
        'Trace it with salt','White dust ran across the tip of one wing in a perfect line.',
        'Listen to the crystal','We shook the little bird. The salt sang in time to its second note.'],
      ['One very quiet room',1,'I can’t hear the birds very well now. Would you mind sitting in front of the kiln with me until the children come out?',
        'Set out crumbs','When the bird sang, all the little heads turned at once. I could hear it with my eyes.',
        'Bring out the loaf','Somebody put a warm loaf in my lap and two little feet on my knees. The whole room was singing.']
    ],[
      ['The other end',3,'I left a string under my pillow. It goes all the way to the moon. Could I borrow your cloth to tie on the other end?',
        'Make a blue flag','Every time the moon goes behind a cloud we know the flag has arrived.',
        'Make a second pillow','The moon looks so comfortable no one has the heart to wake it up.'],
      ['The roof bed',2,'I’ve put the bed on the roof. The wind keeps carrying my old string away. Could we use a weight?',
        'Wind it round a jar','A red line goes from the mouth of a jar straight to the moon.',
        'Catch the moon inside','We put a little water in the pot. It was enough to bring the whole moon to the bed.'],
      ['The first pull',4,'A child has found the string under my pillow. I’d like her to have something to look at if she pulls and the moon won’t come.',
        'Light the other end','Someone in the next house lit a lamp the moment she pulled.',
        'Float a light','The moon went all the way out to sea in a little circle of oil.']
    ],[
      ['A spare branch',1,'I should like to ask this yellow bird to stay. What does a bird have for supper?',
        'Leave a little bread','Every morning we found one crumb at the end of the branch. The bird was saving some for us.',
        'Share your crust','By the third evening we had taught one another to eat out of a hand.'],
      ['The day she went',3,'There was a bird here for eleven years. I was busy at the press the day she left. The light’s too bright where she used to sit.',
        'Shade the branch','At noon a little patch of blue came and sat on the branch.',
        'Tie a strip to the tree','Every now and then the strip beat against the trunk. It made a sound like small wings.'],
      ['A different bird',0,'Someone has come to look at the old branch. I think she’d like something she could build with.',
        'Leave six reeds','She carried a reed away every day. On the seventh day we discovered a nest on the roof of the press.',
        'Make a perch','The little bird sat at one end. A much smaller yellow one came and sat at the other.']
    ],[
      ['The moving sun',4,'The dog likes to chase the spot of light on the garden wall. He’s an old dog now. Could we make one that moves a little slower?',
        'Hold up the oil lamp','The light reached the other end of the garden just as the old dog did. He put a paw on it, very gently.',
        'Float a little wick','The wick moved across the bowl. The old dog stood in the water and watched it go.'],
      ['A white place',0,'There’s a dry patch in the middle of the salt pan. A little dog likes to sit there. I think that’s where the old one caught the sun.',
        'Build a shelter','The old dog’s grandchild lies on a little island of reeds, his nose always just outside the shade.',
        'Lay a path','Every evening an entire family of dogs walks in single file across the salt.'],
      ['The one who waits',3,'They’ve put a house where the dog used to turn around. Now when I send a little light along the wall, a child waves.',
        'Wave a blue scarf','For a long time nothing happened. Then all the windows in the new house opened and a length of blue cloth came out of each one.',
        'Make a shadow dog','Behind a piece of cloth the dog opened its mouth. A very small howl came back across the garden.']
    ]
  ];
  function kin(i){
    const c=C(),s=read(),h=homes[i],g=S.gen(s),id=5*i+2;
    const series=s.homeStories[i]||{},done=series[g],prior=series[g-1]||series[g-2];
    const [title,request,line,a,x,b,y]=kept[i][g],ask=homes[request];
    const imprint=prior?c.slip('Last time',prior.memory):'';
    if(done)return c.page(title,imprint+c.speak(id,line,s)+c.slip('What we kept',done.memory)+
      c.fine(g===2?'The third gathering. The whole household remembers.':'Try this door again when the child is older.'),[
        ['Visit the room',c.go(h.home),'visit'],['The family roll',()=>P().family(i),'people'],
        ['Another household',choose,'houses'],c.guide,c.close
      ],{kind:'person',id});
    const present=s.pack[request]>0;
    function offer(choice){
      if(!s.pack[request])return;
      const memory=choice?y:x;
      (s.homeStories[i]??={})[g]={choice,memory};
      S.add(s,request,-1);s.trust[i]+=2;s.coins+=3;
      S.log(s,P().name(id)+'   ·   '+title+'.');
      S.event('kin-'+i+'-'+g,title+'   ·   '+memory);save(s);S.rebuild();
      kin(i);
    }
    c.page(title,imprint+c.speak(id,line,s)+c.ribbon('Bring '+ask.good.toLowerCase(),s.pack[request]+' in basket')+
      c.fine('A story of '+h.name.toLowerCase()+'. Three silver pieces and a place in the family’s memory.'),[
        present&&[a,()=>offer(0),'keep-0'],present&&[b,()=>offer(1),'keep-1'],
        !present&&['Try the market',()=>stall(request),'stall'],
        !present&&['Make one',()=>T().start(request),'work',ask.exercise],
        ['Find '+P().name(id),()=>P().talkAt(id),'meet'],['At the door',()=>room(i),'home'],c.guide,c.close
      ],{kind:'person',id});
  }
  function post(){
    const s=read(),c=C(),mail=s.mail||[];
    c.page('Letters under a stone',c.entry(s)+c.text(mail.length?'An old lamp holds down the corners. A few have writing on both sides.':
      'The people along the river write at night. We keep the eighteen most recent notes here.'),[
      ...mail.map((v,i)=>[(v.answer?'✓ ':'')+P().name(v.from)+' · Day '+v.day,()=>letter(i),'post-'+i,v.line.slice(0,40)+'…']),
      ['The six shadows',c.clock,'clock'],c.guide,c.close
    ],'post');
  }
  function letter(i){
    const c=C(),s=read(),q=s.mail[i],name=P().name(q.from);
    const root=c.page('From '+name,c.slip('Day '+q.day,q.line)+(q.answer?c.slip('A line on the back',q.answer):
      c.field('reply','Write on the other side',110))+c.fine('Look for the reply on the back of the letter.'),[
        !q.answer&&['Keep my reply',()=>{
          q.answer=root.querySelector('input').value.trim()||'I’ve kept this.';
          save(s);letter(i);
        },'reply'],
        ['Find '+name,()=>P().person(q.from),'find'],['All the letters',post,'post'],c.guide,c.close
      ],'post');
  }
  const growth=['The stone','A little green tooth','Two leaves','The first branch','In fruit'];
  const growthStage=s=>s.grove?Math.min(4,Math.floor((s.step-s.grove.planted+s.grove.water)/3)):-1;
  function grove(){
    const s=read(),c=C(),q=s.grove,full=growthStage(s);
    const watered=q?.last===S.day(s),first='An olive above the river';
    const r=c.page(q?.title||first,c.entry(s)+c.text('The shade of a tamarisk reaches just far enough to keep the soil wet.')+
      (q?c.slip(growth[full],full===4?'Shake down two baskets of olives for the press.':
      'The tree puts on new growth every three watches. A cup of water helps once a day.'):c.field('tree','Call your tree something',36)),[
        !q&&['Plant the stone',()=>{
          s.grove={title:r.querySelector('input').value.trim()||first,planted:s.step,water:0};save(s);S.rebuild();grove();
        },'plant'],
        q&&full<4&&!watered&&['Bring it a drink',()=>{q.last=S.day(s);q.water+=2;save(s);S.rebuild();grove();},'water'],
        q&&full===4&&['Press two flasks',()=>{
          S.add(s,4,2);q.planted=s.step-6;q.water=0;
          S.log(s,'Two flasks of oil from '+q.title+'.');S.advance(s);grove();
        },'harvest'],
        ['The six shadows',c.clock,'clock'],['The well',()=>FarmRiverStory.well(),'well'],c.guide,c.close
      ],{kind:'tree',growth:full});
  }
  const seats=[
    ['An empty place','The boatmaker must sit opposite the potter. The baker will sit only next to the dyer. The salt worker wants to sit between the oil presser and the boatmaker.'],
    ['The long shadow','The baker must sit opposite the salt worker. The dyer needs to be next to the boatmaker. Put the potter between the oil presser and the baker.'],
    ['A meal with the neighbors','The dyer must face the potter. The boatmaker wants to be next to the salt worker. Seat the oil presser between the dyer and the baker.']
  ];
  function tableFits(i,v){
    const gap=(a,b)=>Math.min(Math.abs(v.indexOf(a)-v.indexOf(b)),6-Math.abs(v.indexOf(a)-v.indexOf(b)));
    const fits=(a,b,x,y,z,u,v)=>[gap(a,b)===3,gap(x,y)===1,gap(z,u)===1&&gap(z,v)===1];
    return [fits(0,2,1,3,5,4,0),fits(1,5,3,0,2,4,1),fits(3,2,0,5,4,3,1)][i];
  }
  const host=['Boatmaker','Baker','Potter','Dyer','Presser','Salt'];
  function feast(){
    const c=C(),s=read(),f=s.feast??={table:[],n:0};
    const i=f.n%3,place=f.table,done=place.length===6,fit=done&&tableFits(i,place);
    const bread=s.pack[1]>0||s.house!=null&&s.furnish[s.house]?.goods.includes(1)||s.trace.recipe;
    const status=done?fit.every(Boolean)?'Everyone is seated. '+(bread?'The lentils are ready.':'The table needs bread.'):
      'Check request '+(fit.indexOf(false)+1)+' again.':'Choose seats clockwise from the top.';
    const root=c.page(seats[i][0],c.entry(s)+
      (s.trace.recipe?c.fine('From the kitchen at Seven Wells, a recipe for lentils enough for every guest.'):'')+
      c.text(seats[i][1])+c.grid('seats',3)+c.slip('The lentil bowl',status),[
        done&&fit.every(Boolean)&&bread&&['Bring in the bowl',()=>serve(i),'serve'],
        done&&!bread&&['Buy a loaf',()=>stall(1),'loaf'],
        place.length&&['Unseat one',()=>{place.pop();save(s);feast();},'undo'],
        ['Clear the table',()=>{f.table=[];save(s);feast();},'reset'],
        ['The well',()=>FarmRiverStory.well(),'well'],c.guide,c.close
      ],{kind:'feast',places:place});
    c.buttons(root,'seats',host.map((title,k)=>[title,()=>{if(!place.includes(k)){place.push(k);save(s);feast();}},'seat-'+k,
      place.includes(k)?String(place.indexOf(k)+1):'',place.includes(k)]));
  }
  function serve(i){
    const c=C(),s=read(),v=s.feast;
    if(!s.trace.recipe&&!(s.house!=null&&s.furnish[s.house]?.goods.includes(1)))S.add(s,1,-1);
    const hosts=v.table.map(h=>P().who(s,h));
    v.n++;v.table=[];s.trust=s.trust.map(k=>k+1);s.coins+=4;
    S.event('feast','At the shared bowl of lentils six households sat down to supper.');
    S.advance(s);
    c.page('The seventh spoon',c.speak(hosts[0],'Who’s the extra spoon for?',s)+
      c.speak(hosts[3],['Whoever comes in the door next. Could you leave it open?','The person who found a place for everybody else.',
        'Pass it around. If everyone takes one extra spoonful we’ll be able to put the bowl away.'][i],s)+
      c.fine('Four silver pieces. Each household trusts you a little more.'),[
        ['Another seating',feast,'again'],['Take a walk',c.go('well'),'well'],inventoryLink,c.guide,c.close
      ],'feast');
  }
  return {choose,room,decorate,rest,inventory,market,stall,requests,request,kin,post,grove,growthStage,feast,tableFits,kept,furnishings};
})();
