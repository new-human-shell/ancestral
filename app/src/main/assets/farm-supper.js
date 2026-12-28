/* The Blue Plate. Everything here, including the overnight restaurant,
   belongs to the local story. The family grocery bag and food in other
   places are sources of ideas. Only the strawberry bowl is used up here. */
'use strict';
window.FarmSupper=(()=>{
  const {get,open,event,today,show,text,fine,actions,canvas,animate}=FarmPage;
  const A=FarmSupperArt;
  const s=()=>get('familySupper',{});
  const age=()=>FarmYears.age(),allowed=()=>!!FarmLife.household;
  const sound=notes=>FarmDevices.sound(notes);
  const mode=()=>age()===3?'now':'older'+age();
  const draft=()=>s()[mode()]||{};
  const save=(part,also={})=>allowed()&&FarmLife.merge({familySupper:{...s(),...part},...also});
  const write=part=>save({[mode()]:{...draft(),...part}});
  const steps=['moon','pan','red','iron'];
  const menu={
    moon:{name:'Seven little folds',alias:'Pocket moons',alt:'Pinch the seven folds along a crescent dumpling.',
      hint:'Shape a little half moon with Mei.',ask:'“I fold from the middle,” Mei says. “Lulu likes to start at both ends. She’s watching the middle to see which side gets there first.”'},
    pan:{name:'A pancake in the air',alias:'The plate is the sky',alt:'A skillet, two heat gauges and a pancake to flip.',
      hint:'Catch the gold edge Ramya likes.',ask:'“I want both sides golden,” says Ramya. “A little darker on the bottom, please. I’m going to eat the other side first.”'},
    red:{name:'Three bowls, one spoon',alias:'Almost soup',alt:'Three bowls to empty into one pot. Count the stirs for each.',
      hint:'Let it simmer one stir at a time.',ask:'Jason is explaining why it’s possible for three different things to finish at once. “Could you do that with the carrots,” asks Mei, “before I have to reheat the rice?”'},
    iron:{name:'The square with holes',alias:'The butter hotel',alt:'The waffle iron has nine places to pour. Match the small picture on the right.',
      hint:'Make a waffle in a funny shape.',ask:'Luna holds the waffle iron open. “Can you make a house? With a lot of little rooms? The butter needs a place to stay.”'}
  };
  const extras={
    ginger:{name:'A thumb of ginger',short:'Ginger'},chive:{name:'Chives in a cup',short:'Chives'},
    apple:{name:'Half an apple',short:'Apple'},carrot:{name:'One crooked carrot',short:'Carrot'},
    berry:{name:'The last strawberries',short:'Berries'},greens:{name:'A handful of greens',short:'Greens'},
    toast:{name:'Golden crumbs',short:'Toast'},green:{name:'The green apple',short:'Apple'},
    red:{name:'The red apple',short:'Apple'},'two-color':{name:'Half of each apple',short:'Apple'},
    bean:{name:'Lentils from Seven Wells',short:'Lentils'},potato:{name:'A little potato',short:'Potato'},
    pear:{name:'A pear from the garden',short:'Pear'},rice:{name:'A spoonful of rice',short:'Rice'},
    cocoa:{name:'A spoonful of chocolate',short:'Cocoa'}
  };
  const back=['Back to the blue plate',()=>home(),'back'];
  const present=['Return to the present',()=>FarmDay.present(),'present'];
  const leave=['Leave the kitchen',()=>closeModal(),'leave-kitchen'];
  const newer=()=>age()!==3;
  function page(title,alt,html='',list=[],nav=true){
    const root=show(title,'<span data-score="ladle"></span>'+canvas(A.w,A.h,alt)+html+
      '<div class="sup-text" aria-live="polite"></div><div class="sup-grid"></div><div class="sup-tools"></div>',
      [...list,nav&&back,newer()&&present],'supper');
    return root;
  }
  function paint(root,render,rate=115){
    let a;
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    return animate(root,(p,n,d)=>{a??=FarmPlacesArt.kit(d.canvas);render(a,still?0:n,d);},rate);
  }
  function touch(c,action){
    c.classList.add('sup-touch');
    c.onclick=e=>{
      const box=c.getBoundingClientRect();
      action((e.clientX-box.left)*A.w/box.width,(e.clientY-box.top)*A.h/box.height);
    };
  }
  function update(root,body,keys=[],n=2,selected=[],tools=[]){
    root.querySelector('.sup-text').innerHTML=body;
    const slot=root.querySelector('.sup-grid'),bar=root.querySelector('.sup-tools');
    const focus=root.contains(document.activeElement)?document.activeElement.dataset.choice:null;
    slot.replaceChildren();bar.replaceChildren();slot.style.setProperty('--count',n);
    actions(keys,slot);actions(tools,bar);
    for(const b of [...slot.children,...bar.children]){
      if(selected.length)b.setAttribute('aria-pressed',String(selected.includes(b.dataset.choice)));
      if(focus&&b.dataset.choice===focus)b.focus({preventScroll:true});
    }
  }
  const H={A,s,age,save,write,draft,sound,page,paint,touch,update,menu,extras,home,text,fine,remember,serve,echo};
  const stove=FarmSupperStove(H),table=FarmSupperTable(H);
  const plates=()=>Object.values(s().cards||{});
  const record=k=>s().cards?.[k];
  const receipts=()=>Object.keys(s().delivered||{}).length;
  const setAside=()=>s().pack;
  const activity=()=>({stove:stove.challenge,chairs:table.company,pass:table.pass,talk:table.talk,clear:table.clear})[draft().stage];
  const waiting=()=>s().until&&s().until!==today();
  function entry(where='kitchen'){
    if(!allowed()||newer()&&!plates().length)return;
    const busy=activity(),p=setAside();
    const title=newer()?'The stained recipe book':
      where==='fridge'&&p?'The blue plate · '+p.title:
      where==='table'&&draft().plate?'Supper is ready':busy?'Back to the stove':'Cook together';
    return [title,home,'supper',newer()?'A meal from an earlier year.':busy?
      menu[draft().dish].name:p?'A little food saved for someone.':'The little restaurant under the counter.'];
  }
  function home(){
    if(!allowed())return;
    const q=draft(),busy=activity(),saved=plates(),p=setAside();
    if(newer())return notebook();
    const line=waiting()?'Somebody has put a folded napkin under the blue plate. It has yesterday’s date on it.':
      s().hatch?'Behind the kettle is a folded sign in three different hands. A thumbprint holds the corner down.':
      s().count?'One of the cabinet doors won’t close. Luna has propped it open with a spoon.':
      'On the lowest shelf there’s an enamel plate the color of the sky. “That one’s for the person who makes dinner,” says Luna. “Sometimes they forget.”';
    const root=page('The blue plate','A little tin between two cups in the lamplight',text(line),[
      busy&&['Pick up where we left off',busy,'resume',menu[q.dish].name],
      waiting()&&['Unfold the napkin',morning,'morning'],
      !busy&&['At the stove',choose,'cook','Dumplings · pancakes · soup · waffles'],
      p&&['Take somebody a plate',delivery,'deliver',p.title],
      s().count&&['Under the kitchen counter',hatch,'hatch',s().hatch?'A very small restaurant.':'The door is open just a crack.'],
      saved.length&&['The stained recipe book',notebook,'book'],
      busy&&['Make something else',clearStove,'change'],
      ['Look in the refrigerator','fridge','fridge'],leave
    ],false);
    paint(root,(a,n)=>A.start(a,n,s()));
  }
  function clearStove(){
    const q=draft();
    const root=page('A different supper','A page open beside the stove',
      text('The first recipe is still open. I can put the page away and start another. This attempt won’t go in the book.'),[
        ['Start a new plate',()=>{if(save({[mode()]:null}))return newer()?notebook():choose();},'clear'],
        ['Stay with this one',activity(),'resume']
      ]);
    paint(root,(a,n)=>A.card(a,n,{dish:q.dish,extra:q.extra,steps:q.steps}));
  }
  function choose(){
    if(newer()||!allowed())return;
    if(activity())return home();
    const picks=steps.map(k=>[menu[k].name,()=>flavors(k),k,menu[k].hint]);
    const root=page('At the stove','A tin, four cooking tools and somebody’s list',
      text('“I’m writing down the important part,” says Luna. She has drawn two hands.')+fine('Take your time. The pan waits for you.'),
      picks);
    paint(root,(a,n)=>{
      A.wood(a);
      steps.forEach((dish,i)=>{
        const x=i%2?133:49,y=i<2?26:81;
        a.e(x,y+3,37,23,'#48264677');a.e(x,y,36,22,'#aed5c1');a.e(x,y-1,32,20,'#fff6d7');
        A.mini(a,x,y+1,{dish,extra:['chive','apple','carrot','ginger'][i]});a.text(x,y+10,String(i+1),'#73382f');
      });
    });
  }
  function available(dish){
    const shelf=FarmLife.visiting?[]:state.farm?.pantry||[];
    const lunch=window.FarmLoop?.book?.('lunch')||{};
    const ideas={ginger:'From the basket',chive:'From the sill',apple:'The one Mei cut earlier'};
    if(!get('eaten',[]).includes('Strawberries'))ideas.berry='Use the bowl in the fridge';
    if(shelf.includes('Carrots'))ideas.carrot='An idea from our H-E-B bag';
    if(shelf.includes('Bread')||lunch.half)ideas.toast=lunch.half?'The other half of a shared lunch':'A heel from H-E-B';
    if(shelf.includes('Rabbit greens'))ideas.greens='We’ll ask the rabbits first';
    if(shelf.includes('Chocolate milk')&&dish==='pan')ideas.cocoa='A little of the flavor from Lulu’s milk';
    if(['red','green','two-color'].includes(lunch.apple))ideas[lunch.apple]='Like the one in my pocket at the market';
    if(get('duetHours',{}).mei?.goods?.includes(2))ideas.rice='From Mei’s trip on Thursday';
    if(get('duetHours',{}).ramya?.audience==='garden')ideas.pear='Under the trees after the film';
    if(dish==='red'&&get('books',{}).fold?.paths?.we?.recipe)ideas.bean='The cook wrote it down between two accounts of the same story';
    return ideas;
  }
  function flavors(dish){
    const q=available(dish);
    const root=page('A little extra','A wooden counter and a bowl of fruit',text(menu[dish].ask)+
      fine('Pick one. Each leaves a different mark. The strawberry bowl goes on the shopping list when you serve it.'),[
        ...Object.entries(q).map(([k,v])=>[extras[k].name,()=>begin(dish,k),'add-'+k,v]),
        ['Choose the dish again',choose,'dishes'],
        !FarmLife.visiting&&['The list for H-E-B','shopping-list','list'],
        window.FarmLoop&&['Find the lunch counter','loop-counter','counter','Ask for an apple or the chef’s favorite.']
      ]);
    const ids=Object.keys(q);
    paint(root,(a,n)=>{
      const i=Math.floor(n/15)%ids.length;
      A.ingredients(a,n,ids[i],[ids[(i+1)%ids.length],ids[(i+2)%ids.length]]);
    });
  }
  function begin(dish,extra,copy){
    if(!allowed()||activity()||newer()!==!!copy)return home();
    if(!copy&&!Object.hasOwn(available(dish),extra))return flavors(dish);
    if(save({[mode()]:{stage:'stove',dish,extra,steps:[],copy}}))stove.challenge();
  }
  function serve(plate){
    if(!allowed()||newer()||draft().stage!=='stove')return;
    if(write({plate,stage:'chairs'})){sound([0,4,7]);table.company();}
  }
  function remember(p,pack){
    if(!allowed()||newer()||draft().stage!=='clear')return;
    const day=today(),count=(s().count||0)+1,first=!record(p.dish);
    const serving={...p,date:day,n:count};
    // The first card for each recipe survives later experiments. The other
    // pages are the last few suppers, including the one from yesterday.
    const cards=first?{...s().cards,[p.dish]:serving}:s().cards;
    const recent=[serving,...(s().recent||[])].slice(0,8);
    const next={now:null,count,cards,recent,until:day,last:serving};
    if(pack)next.pack=serving;
    const more=p.extra==='berry'?{eaten:[...new Set([...get('eaten',[]),'Strawberries'])]}:{};
    if(!save(next,more))return;
    event('plate-'+p.dish,'Luna kept the first copy of a recipe. '+p.title+'.');
    if(p.read.length===2&&p.guest!=='alone')event('plate-across','The bowl went right across the middle of a conversation. Both ends heard the punchline.');
    if(p.guest!=='alone')event('plate-guest-'+p.guest,table.guests[p.guest].join(' and ')+' came round for supper.');
    const root=page('While we wash up','The night kitchen, with a serving put aside',
      text(pack?'The tin clicks shut. On one side Lulu has drawn two waiting hands.':
       'Ramya halves the last piece with the handle of a spoon. “Half for tomorrow morning,” she says, eating the other half.')+
      fine(first?'The first card goes in the front of the book.':'Lulu writes it on the back of a new page.'),[
        pack&&['Take it to somebody',delivery,'deliver'],
        ['Read the recipe',()=>card(serving),'card'],
        ['Peek under the counter',hatch,'hatch'],leave
      ]);
    paint(root,(a,n)=>A.served(a,n,serving,pack));
  }
  // The plate is carried across actual streets. There is no need to wait
  // for school to reopen to finish a meal or start another one.
  const counter={
    Chef:{actor:'Chef',place:'ihop',label:'IHOP',hour:'At night',
      line:'He holds the blue plate out over the low counter. “We used to serve our own dinner standing here, with one foot ready to go.”',
      ask:'“Could I have a seat where I can see the door?”',
      choices:[['Take his place for a minute','He sits down, then pops back up. “I got to the part where I was about to order and I realized I wanted to see the menu.”'],
        ['Draw a chair on the paper bag','He folds the bag flat and props it up. On his little chair he draws a man taking off his shoes.']],
      reply:'There’s a picture of a pair of shoes on the back of the check. The feet that ought to be in them are up on a chair.',
      slip:'A pair of shoes under a chair · NIGHT'},
    Jo:{actor:'Jo',place:'panera',label:'Panera',hour:'In the morning',
      line:'“I never bring myself anything on a plate.” Jo holds it up. “I think I’ve seen the back of this one. It was passing me in the other direction.”',
      ask:'“Would you like the crust?”',
      choices:[['Give her both ends','She brings over an empty bread bag, picks the crumbs out one at a time, and makes a little map of the walk to work.'],
        ['Share one end','Jo breaks it exactly down the middle. Right on the seam where the first bubble started. “Been practicing,” she says.']],
      reply:'A map of the route the bread takes to the counter. Each corner is marked by a crumb of toast.',
      slip:'A bag of toast ends · MORNING'},
    'Ms. Rose':{actor:'Rose',place:'school',label:'Preschool',hour:'At noon',
      line:'She gives the plate back to you twice because she’s used to handing them out. The third time Pip says, very distinctly, “This one’s YOURS.”',
      ask:'The children are taking turns deciding where their teacher ought to sit.',
      choices:[['Ask Daisy to pick the place','“Here where the wind will find you.” The chair sits exactly between the two doors.'],
        ['Try Pip’s solution','Pip drags her chair two inches sideways. Now everybody has a clear view of the little train on the windowsill.']],
      reply:'Under a sheet of blue paper there are six drawings of a teacher eating her own lunch. They each remembered a different chair.',
      slip:'Six drawings of lunch · NOON'}
  };
  const contacts=Object.keys(counter);
  function delivery(){
    if(!allowed()||newer()||!setAside())return home();
    const p=setAside();
    const root=page('A seat for the cook','A small tin with a rabbit on the latch',
      text('Take “'+p.title+'” to one of these people. Go in and hand them the plate. Luna wants to know where they sit when it’s their turn.')+
      fine('The plate keeps until you give it away. One serving per visit.'),[
        ...contacts.map(who=>{
          const z=counter[who],later=who==='Ms. Rose'&&!FarmDay.time().school;
          return [who+' · '+z.label,()=>{
            if(later)return school();
            FarmGame.streetAt(z.place);
          },'take-'+z.place,(s().delivered?.[who]?'✓  ':'')+(later?'Next school morning · Monday to Friday':z.hour+' on the napkin')];
        }),
        ['Put it back on the shelf',()=>open('fridge'),'fridge']
      ]);
    paint(root,(a,n)=>A.served(a,n,p,true));
  }
  function school(){
    const t=FarmDay.time(),date=Date.UTC(t.year,t.month,t.day);
    let i=t.minutes<480?0:1;
    while([0,6].includes((t.dayOfWeek+i)%7))i++;
    const n=(date/86400000+i)*1440+555;
    const root=page('A school morning','The blue plate waits in its little bag',
      text('Ms. Rose will be at school at a quarter past nine. Try that morning on the game clock, or leave the plate on the shelf.')+
      fine('Present always takes you back to the house and your own time.'),[
        ['Go to school · 9:15 AM',()=>{{if(!FarmDay.waitUntil(n))return;}FarmGame.streetAt('school');},'visit'],
        ['Another stop',delivery,'deliver']
      ]);
    paint(root,(a,n)=>A.served(a,n,setAside(),true));
  }
  function neighbor(who){
    if(!allowed()||newer()||!contacts.includes(who)||!setAside())return;
    return ['The blue plate',()=>visit(who),'blue-plate','For the person who made my lunch.'];
  }
  function visit(who){
    const p=setAside(),q=counter[who];
    if(!p||!allowed()||newer()||!q||FarmGame.inspect().area!==q.place)return;
    const root=page(who,'A blue plate and two hands on opposite sides of the counter',
      text(q.line)+text(q.ask),[
        ...q.choices.map(([label],i)=>[label,()=>handOver(i),'give'+i]),
        ['Keep the plate for now',closeModal,'later']
      ],false);
    paint(root,(a,n,d)=>A.boxVisit(a,n,d,q.actor,p));
    function handOver(i){
      if(setAside()!==p)return;
      const delivered={...s().delivered,[who]:{i,date:today(),meal:p.title}};
      if(!save({delivered,pack:null}))return;
      event('plate-for-'+q.place,'There was a place set at '+q.label+' for '+who+'.');
      const root=page('Their turn to eat','The empty plate with one folded napkin',
        text(q.choices[i][1])+text(q.reply)+fine(q.slip),[
          ['Bring the plate home',()=>{FarmGame.goHome();hatch();},'return'],
          ['Stay here',closeModal,'stay']
        ],false);
      paint(root,(a,n,d)=>A.boxVisit(a,n,d,q.actor,p,true));
    }
  }
  function morning(){
    const p=s().last;
    if(!p||!waiting())return home();
    const answer=table.offstage(p);
    const root=page('Under the plate','Yesterday’s card with a napkin in the fold',
      text(answer?'From the end of the table you couldn’t hear.':p.note)+
      (answer?answer.map(([name,line])=>text(name+' · “'+line+'”')).join(''):
      text('Somebody has added a little table to the drawing of the kitchen. On it, in exactly the right place, is a drawing of this napkin.')),[
        ['Tuck it into the book',()=>{if(save({until:null}))card(p);},'tuck']
      ]);
    paint(root,(a,n)=>A.card(a,n,p));
  }
  const order=['Jo','Ms. Rose','Chef'];
  function hatch(){
    if(!allowed()||!s().count)return home();
    if(s().hatch)return secret();
    const visits=s().delivered||{},cards=contacts.filter(k=>visits[k]);
    let chosen=[],mistake=false;
    const root=page('Under the counter','A tiny pair of cabinet doors with a little shelf',
      text(cards.length===3?'Mei finds all three napkins on the floor. Luna wants them in the order people get hungry. Start at breakfast.':
        'Luna has set up a restaurant in the cupboard under the counter. “I need to know when to be open.” There are three places for pictures on the door.'),[
        !newer()&&cards.length<3&&setAside()&&['Take somebody a plate',delivery,'deliver'],
        !newer()&&cards.length<3&&!setAside()&&[activity()?'Finish supper':'Make another serving',activity()||choose,'cook'],
        newer()&&['The stained recipe book',notebook,'book']
      ],!newer());
    function refresh(){
      update(root,fine('Pictures · '+cards.length+' / 3')+
        (cards.length<3?contacts.map(k=>fine((visits[k]?'✓  ':'□  ')+k+' · '+counter[k].label)).join(''):
          text(mistake?'“People don’t eat lunch in the middle of the night! … Oh. Daddy.” She lays them out again.':
            chosen.map(k=>counter[k].hour).join(' → ')||'Whose picture goes up first?')),[
          ...cards.map(k=>[counter[k].slip,()=>{
            if(cards.length!==3)return letter(k);
            if(chosen.includes(k))return;
            if(k!==order[chosen.length]){mistake=true;chosen=[];}
            else{mistake=false;chosen.push(k);sound([0,4,7].slice(chosen.length-1,chosen.length));}
            refresh();
          },'slip-'+counter[k].place,k]),
          chosen.length===3&&['Open for business',()=>{
            if(!save({hatch:true}))return;
            event('plate-open','The smallest restaurant in the house kept the longest hours.');secret();
          },'open']
        ],1,chosen.map(k=>'slip-'+counter[k].place));
    }
    refresh();paint(root,(a,n)=>A.hatch(a,n,chosen.length===3));
  }
  function letter(k){
    const kept=s().delivered?.[k],q=counter[k];if(!kept)return notebook();
    const root=page('A note from '+k,'An empty plate with a folded note',fine(kept.date+' · '+kept.meal)+
      text(q.choices[kept.i][1])+text(q.reply),[
        ['See the other napkins',notebook,'book'],
        ['The cupboard',hatch,'hatch']
      ],!newer());
    paint(root,(a,n,d)=>A.boxVisit(a,n,d,q.actor,null,true));
  }
  function secret(){
    const customers={
      mei:['A taste of every filling. Even if I tell you I’m not hungry.','“Is that what I always order?” Mei asks. “Oh, I see. It’s what you were saving for me.”'],
      ramya:['One end seat and a pencil on the left.','Ramya tries out the seat with two fingers. “This is the first time I’ve ever had someone ask which side to put my pencil on.”'],
      jason:['The piece that falls off during the explanation.','Jason comes back to the hatch for another explanation. Luna shuts the door and turns the sign round.'],
      luna:['One of everything, please.','The little girl who runs the restaurant has been standing the whole time. You put a cushion down beside the plate. She leans back and folds her hands. “Now ask me what I want.”']
    };
    const names=['Mei','Ramya','Jason','Lulu'],ids=Object.keys(customers);
    const visited=[...(s().seats||[])];
    let last='';
    const root=page('Open all night','The little cupboard is lit. Two tin doors stand open.',
      text(newer()?'The spoon still fits the crack in the door. I remember what it meant if the handle was turned toward the room.':
        '“Now I’m open,” she says. “Just knock.” She’d like you to come in one at a time, because the restaurant only has one seat.'),[
          ['Close for the night',closeModal,'leave']
        ],!newer());
    function draw(){
      const line=last?text('“'+customers[last][0]+'”')+text(customers[last][1]):
        text(visited.length>=3?'There’s still one person waiting.':'Who’s at the little window?');
      update(root,line,ids.map((id,i)=>(i!==3||visited.length>=3)&&[names[i],()=>{
        last=id;
        if(!visited.includes(id)){
          const next=[...visited,id];
          if(save({seats:next})){visited.push(id);if(id==='luna')event('plate-lulu','At last someone remembered to seat the cook.');}
        }
        sound(id==='luna'?[0,4,7,12]:[5,0]);draw();
      },'seat-'+id]),2,visited.map(k=>'seat-'+k),[
        last==='luna'&&['What would you like?',()=>{
          const root=page('One of everything','A warm light in the empty restaurant',
            text(age()===28?'I thought I’d find a menu here. It’s a list of who got to sit down to eat. At the very bottom is my name, squeezed between the last line and the edge of the paper.':
              '“I’d like everybody to come in at the same time.” It takes a little while to get all those knees under the counter.'),[
                ['One more recipe',notebook,'book']
              ],!newer());
          paint(root,(a,n)=>A.hatch(a,n,true,true));
        },'what']
      ]);
    }
    draw();paint(root,(a,n)=>A.hatch(a,n,true,true));
  }
  function notebook(){
    if(!allowed())return;
    const copies=plates(),extra=(s().recent||[]).filter(p=>record(p.dish)?.n!==p.n);
    const intro=({
      3:'The red string keeps the first copy of every recipe. The last few experiments are loose in the back.',
      5:'There’s a drawing beside each recipe. The two smallest hands have left the most fingerprints.',
      8:'One page of the school exercise book is missing. Luna has stapled it between the dumplings and the pancakes.',
      15:'There are little numbers in the margins. I used to think they were measurements. I think they might be instructions.',
      28:'The handle came off years ago. I still know exactly how far to pull the drawer. In back are the recipes we used to make together.'
    })[age()];
    const pages=p=>[p.title,()=>card(p),'dish-'+p.n,menu[p.dish].name+' · '+p.date];
    const root=page('The stained recipe book','A red string in the spine and steam marks across the pages',text(intro),[
      newer()&&activity()&&['Finish the recipe',activity(),'resume'],
      newer()&&activity()&&['Try a different page',clearStove,'change'],
      ...copies.map(pages),...extra.map(pages),...contacts.map(k=>s().delivered?.[k]&&['Napkin · '+k,()=>letter(k),'note-'+counter[k].place]),
      copies.length&&['Under the counter',hatch,'hatch'],['Close the drawer',closeModal,'leave']
    ],!newer());
    paint(root,(a,n)=>copies.length?A.card(a,n,s().last,newer()):A.start(a,n,s()));
  }
  function card(p){
    if(!p||!allowed())return notebook();
    const later=s().hands?.[p.n]||{};
    const missed=table.offstage(p);
    const root=page(p.title,'An old recipe, with its picture on the left',
      fine('Supper '+p.n+' · '+p.date)+text(menu[p.dish].name+' · '+extras[p.extra].name)+fine(stove.method(p))+
      text(p.note)+(missed&&p.date!==today()?text('On the back · '+missed.at(-1)[1]):'')+
      Object.keys(later).map(y=>fine('At '+y+' · '+later[y])).join(''),[
        newer()&&!activity()&&['Try it with my own hands',()=>begin(p.dish,p.extra,p),'try','The pattern on the card is the one you made.'],
        newer()&&activity()&&['Back to the open page',activity(),'resume'],
        !newer()&&!activity()&&['Cook this again',()=>flavors(p.dish),'again'],
        ['The other pages',notebook,'book']
      ],!newer());
    paint(root,(a,n)=>A.card(a,n,p,newer()));
  }
  function echo(p,original){
    if(!allowed()||!newer()||!original||original.n!==draft().copy?.n)return;
    const previous=s().hands?.[original.n]||{};
    const at28={
      moon:'I thought the ridges just happened. These were the movements of someone else’s hands. Somewhere along the way I got them too.',
      pan:'It comes over the edge of the pan and hangs there. I’ve been catching it in my sleep for twenty years.',
      red:'There’s that sound again. The spoon touches the side of the pot and I know exactly how long I have before somebody comes to take a taste.',
      iron:'If I close my eyes I can count the empty places with one finger. I choose the corner where we used to put the extra butter.'
    };
    const line=({
      5:'“I measured it,” says Luna. “One myself wide.”',
      8:'The measurements are in hands. Mine were smaller last year, so I added a thumb.',
      15:'I did this part without looking. Now I know why we left the card blank on this side.',
      28:at28[p.dish]
    })[age()];
    const hands={...s().hands,[original.n]:{...previous,[age()]:line}};
    if(!save({hands,[mode()]:null}))return;
    event('plate-years-'+age(),'A recipe came back to life at '+age()+'.');
    const root=page('The first bite','The dish as Luna remembered it',text(line)+
      (age()===28&&Object.keys(previous).some(k=>+k<28)?text('That shorter line in pencil was mine too. “'+previous[Object.keys(previous)[0]]+'”'):'')+
      fine('You can come back to this page at any age.'),[
        ['Leave it in the book',()=>card(original),'card'],
        s().hatch&&['Check the cupboard',hatch,'hatch']
      ],false);
    paint(root,(a,n)=>A.served(a,n,p));
  }
  function decorate(p,t,clock){
    if(!allowed())return;
    const data=s();
    if(data.hatch){
      p.rect(44,97,9,6,'#532338');p.rect(45,98,7,4,'#ffde84');
      p.rect(48,98,1,4,'#a2423e');
      if(Math.floor(clock)%4===0)p.rect(47,96,2,2,'#fffde3');
    }
    if(newer())return;
    if(data.pack){
      p.rect(15,29,13,7,'#2a5870');p.rect(16,29,11,5,'#ffeeac');
      p.rect(18,31,7,1,'#a2423e');p.rect(18,33,4,1,'#a2423e');
    }
    if(t.breakfast||!data.now?.plate)return;
    for(const x of [53,89])for(const y of [159,168]){
      p.ellipse(x,y-1,4,2,'#c7443b');p.rect(x-2,y-2,3,1,'#efb857');
      p.rect(x+1,y-3,2,1,'#99c86e');
      p.rect(x+Math.round(Math.sin(clock*2)),y-5-Math.floor((clock*4+x)%3),1,2,'#ffffdc98');
    }
  }
  FarmLife.register({'blue-plate':home});
  return {entry,neighbor,decorate};
})();
