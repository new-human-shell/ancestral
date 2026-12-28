/* Common water and the hill country. The caravan keeps its cargo and
   position when a traveler detours to any other part of the book. */
'use strict';
window.FarmRiverVoyage=(()=>{
  const S=FarmRiver,C=()=>FarmRiverCity,H=()=>FarmRiverHouse,B=()=>FarmRiverStory;
  const {homes,read,save}=S;
  const names=['Reeds','Bread','Clay','Cloth','Oil','Salt'];
  const board=['The sluices',()=>water(),'water'];
  const yard=['The long road',()=>caravan(),'road'];
  const lines=[
    [1,0,1,0,0,1],[0,1,0,1,0,0],[1,0,0,0,1,0],[0,0,1,1,0,1],
    [1,1,1,0,1,0],[0,0,0,1,0,1],[1,0,0,1,1,1],[0,1,1,0,0,1],
    [1,0,1,1,0,1],[0,1,1,1,1,0],[1,1,0,0,1,1],[0,0,1,0,0,0]
  ];
  function distribute(turns){
    const out=[0,0,0,0,0,0];
    turns.forEach((v,i)=>out[(i+v)%6]++);
    return out;
  }
  const demand=s=>lines[S.finished(s)?S.day(s)%12:s.records.length];
  const wetIndex=s=>S.finished(s)?12+S.day(s):s.records.length;
  function water(){
    const s=read(),c=C(),turns=s.sluice??=s.applied?.slice()||[0,0,0,0,0,0];
    const wanted=demand(s),aim=distribute(wanted);
    const pic={kind:'gates',w:192,h:92,turns,aim};
    const q=c.page('The six sluices',c.entry(s)+c.line('report')+c.grid('valves',3)+c.line('answer')+
      c.fine('A gate feeds the house below or the next house to its right. The last gate can send water to the first. The top numbers show what the assembly wants.'),[
        ['Let the water run',commit,'run'],
        ['Set one gate for me',()=>{
          const k=turns.findIndex((v,i)=>v!==wanted[i]);
          if(k>=0)turns[k]=wanted[k];
          update();
        },'hint'],
        ['Household supply',gauge,'gauge'],['Read the river',flood,'flood'],c.guide,c.close
      ],pic);
    function toggle(i){turns[i]=1-turns[i];update();}
    function update(){
      const out=distribute(turns);
      const count=out.filter((v,i)=>v===aim[i]).length;
      c.put(q,'report',c.ribbon(count+' / 6 shares',S.flood(s)?'High water':'River level'));
      c.buttons(q,'valves',names.map((k,i)=>[(i+1)+' → '+names[(i+turns[i])%6],()=>toggle(i),'gate-'+i,
        k+' · '+out[i]+' / '+aim[i],out[i]===aim[i]]));
      c.put(q,'answer',c.fine(count===6?'The marks agree. Open the gates.':'You can open the gates anyway. A dry workshop may stop producing until water returns.'));
      save(s);q.redraw();
    }
    function commit(){
      const out=distribute(turns),right=out.every((v,i)=>v===aim[i]);
      s.water=out;s.applied=turns.slice();
      const id=wetIndex(s),first=right&&!s.paid?.[id];
      if(first){
        (s.paid??={})[id]=true;s.coins+=6;
        S.event('sluice','We turned the water through six channels and back to the first.');
      }
      S.log(s,'New water   ·   '+s.water.join(' / ')+'.');S.advance(s);
      c.page('The first bucket',c.text(first?'The keeper pays you six silver pieces. At the last sluice somebody lifts a little square of moonlight out of the running water.':
        'The water has changed direction. Down the hill you can hear people moving jars.')+
        c.slip('From the river',names.map((name,i)=>name+' '+out[i]).join('   ·   ')),[
          ['How the workshops fared',gauge,'gauge'],board,c.objective,c.guide,c.close
        ],pic);
    }
    c.touch(q,(x,y)=>{if(y<67&&x>=6&&x<186)toggle(Math.floor((x-6)/30));});
    update();
  }
  function gauge(){
    const c=C(),s=read();
    c.page('Six watermarks',c.entry(s)+c.text('One measure keeps a workshop going. Two double the normal daily supply. A new law, a jar at home or a public work can save a workshop from going dry.')+
      homes.map((h,i)=>c.slip(h.place,'From the river '+s.water[i]+'   ·   With the house and the law '+S.waterFor(s,i)+
        (s.publicWorks[i]?'   ·   Protected by the assembly':'')+'   ·   '+s.stock[i]+' on the stall')).join(''),[
        board,['The market',H().market,'market'],['The copied laws',B().laws,'laws'],c.guide,c.close
      ],'water');
  }
  function flood(){
    const c=C(),s=read(),high=S.flood(s);
    c.page('A cut in the stone',c.entry(s)+c.ribbon(high?'High water':'Below the mark',S.era(s))+
      c.text(high?'Someone has tied a bundle of clothes to the top of the gauge. The hand on the wall is still a finger’s width above the river.':
        'Six people have put their hands against the wall to show where the water reached them. The lowest is an old woman’s. She was five then.')+
      c.fine('At high water the boatyard stays open and the assembly meets above the river.'),[
        c.objective,['Go to the ferry',boat,'boat'],board,c.guide,c.close
      ],high?'flood':'water');
  }
  function boat(){
    const s=read(),c=C(),key=S.gate(s)===0?'pan':'press';
    c.page('The ferry rope',c.text(B().road(s))+
      c.fine(S.gate(s)<0?'There are boats on the river even before the crossing has a name.':'A ferryman can put you down at the far end of the short road.'),[
        S.gate(s)>=0&&[c.label(key),c.go(key),'far'],
        ['Bring in the reeds',()=>FarmRiverTrades.start(0),'row'],
        ['The two accounts',B().lenses,'lens'],['The boatyard',c.go('dock'),'dock'],c.guide,c.close
      ],'boat');
  }
  const stops=[
    ['The goat gate',[10,62],[1,2,3],null,false,'Hara','A kid has fallen asleep across both halves of the gate. The only road out begins with somebody lifting a goat.'],
    ['Three springs',[45,18],[4,5],3,true,'Yura','There are two springs here. The woman who watches them says the other one is on the inside of the hill.'],
    ['The red stair',[43,49],[4,6],0,false,'Veli','The bells are so low you have to stoop. They ring for everything that can’t get underneath, including the wind.'],
    ['The old sea',[36,82],[5,6],4,false,'Sa','A boat is upside down in the dust. On the far side of it someone has painted a wave.'],
    ['The house of sleep',[89,12],[7],2,false,'Deb','A woman brings you a basket of dreams. She wants to know if you would rather have the one about the long road home, or any of the others.'],
    ['The wind gate',[90,48],[7,8],1,true,'Nuri','The keeper’s clothes blow out through the gate. His two boys are holding him by the heels.'],
    ['A forest of pillars',[84,82],[8],5,false,'Zei','No one will tell you what the pillars once held up. A flock of birds seems to think it was a tree.'],
    ['The night well',[132,25],[9],4,true,'Yura','One of the cups has a white thread around it. You recognize the knot. Someone back at the springs sends word that the other spring has opened.'],
    ['A pocket of shade',[131,72],[9],0,false,'Veli','In the shade of a rock you find three jars of water. Beside them someone has left a pile of clean cups.'],
    ['Above the clouds',[176,43],[],null,false,'Hara','A goat comes out of the mist wearing a small familiar bell. Someone has carried it all this way to tell you the road comes out in the same place.']
  ].map(([name,at,links,want,spring,host,line],i)=>({name,at,links,want,spring,host,line,i}));
  const tales=[
    ['Lift the goat','Wait for it to wake','Hara shows you the little brass bell under the goat’s chin.','The kid gets up slowly. It follows you all the way out of the gate.'],
    ['Ask for the blue water','Ask for the other one','The water is clear. All the blue is on the inside of the cup.','Yura gives you the key to a spring she’s still looking for.'],
    ['Ring one bell','Walk very low','The others answer from under the red stone.','Just for a moment the whole hillside holds its breath.'],
    ['Turn the boat over','Add a second wave','Under the boat are footprints facing the sea.','A child finishes painting the fish between your waves.'],
    ['Take the long road home','Choose a strange dream','Someone has written your name on a stone at every turning.','All the houses have been arranged around an enormous sleeping child.'],
    ['Help the boys','Go through backwards','You pull together. The wind goes through the empty coat.','For the first time Nuri can see how far the road goes on the other side.'],
    ['Call up to the birds','Listen to the ground','A single feather falls out of the dark.','Under your ear you hear water moving slowly among the roots.'],
    ['Keep the thread','Leave it in the cup','Yura takes one end of the thread and walks behind the well. You can still feel someone holding the other end.','In the dark the thread is a very thin line of moonlight.'],
    ['Leave a fourth jar','Write a line in the dust','You leave a half cup of water with a stone to keep the dust out.','By the time Veli comes down the hill the wind has gone on writing.'],
    ['Follow the sound','Lift the goat one last time','Far below, somebody opens the gate before you touch it.','Hara slips out from under the small warm weight of the road.']
  ];
  function load(){
    const s=read(),c=C();
    if(s.voyage.trip)return caravan();
    c.page('Under the saddle',c.ribbon(s.coins+' silver','Four watches on the road')+
      c.text('Take a single bundle. Exchange it on the road, bring it back or sell it at the far end. You can always go up with empty hands.')+
      c.fine('Your water bag holds four cups. Springs refill it. Spend one cup to take a step.'),[
        ...homes.filter(h=>s.pack[h.i]).map(h=>[h.good,()=>begin(h.i),'load-'+h.i]),
        ['Take an empty basket',()=>begin(null),'empty'],['The stalls',H().market,'market'],
        ['See the road',atlas,'atlas'],c.guide,c.close
      ],'pack');
    function begin(item){
      if(item!=null)S.add(s,item,-1);
      s.voyage.trip={path:[0],item,cups:4,earn:0,stories:{}};save(s);caravan();
    }
  }
  function caravan(){
    const s=read(),c=C(),v=s.voyage,q=v.trip;
    if(!q)return c.page('The long road',c.ribbon((v.total||0)+' crossings',Object.keys(v.marks||{}).length+' / 10 places')+
      c.text('The pack animals are waiting at the gate. Where the road forks, you have to decide what your basket will be worth on each side.')+
      (v.last?c.slip('Your last road',v.last):''),[
        ['Load the baskets',load,'load'],['The caravan book',atlas,'atlas'],['The road gate',c.go('road'),'gate'],c.guide,c.close
      ],'caravan');
    const n=q.path.at(-1),k=stops[n],t=tales[n],ready=q.stories[n]!=null;
    const canDeal=k.want!=null&&k.want===q.item&&!q.dealt;
    const rate=k.want==null?0:9+(k.i+S.gen(s))%3;
    const nextItem=(k.i+S.season(s))%6;
    const words=ready?t[2+q.stories[n]]:k.line;
    const cargo=q.item==null?'Empty':homes[q.item].good;
    const leave=n===9;
    c.page(k.name,c.ribbon(cargo,q.cups+' cups · '+q.earn+' silver')+
      c.slip(k.host,words)+(k.want!=null?c.fine('Wanted   ·   '+homes[k.want].good+' for '+rate+' silver'+(k.spring?'   ·   Spring':'')+'.'):'')+
      (ready&&!leave?c.fine('Beyond this stop   ·   '+k.links.map(j=>stops[j].name).join(' or ')):''),[
        ...(!ready?t.slice(0,2).map((title,i)=>[title,()=>{
          q.stories[n]=i;(v.marks??={})[n]=i;
          if(n===8)q.cups=4;
          if(n===6&&i===1)q.cups=Math.min(4,q.cups+1);
          if(n===3&&i===0&&q.item==null)q.item=0;
          if(n===7&&i===0&&q.item==null)q.item=3;
          save(s);caravan();
        },'tale-'+i]):[]),
        ready&&canDeal&&['Trade for '+rate+' silver',()=>{q.earn+=rate;q.item=null;q.dealt=true;save(s);caravan();},'deal'],
        ready&&q.item==null&&q.earn>=4&&!leave&&!q.bought&&['Pick up '+homes[nextItem].good.toLowerCase(),()=>{
          q.earn-=4;q.item=nextItem;q.bought=true;save(s);caravan();
        },'buy','4 silver'],
        ...(ready&&!leave?k.links.map(j=>[stops[j].name,()=>travel(j),'go-'+j,j===9?'The upper gate':
          (stops[j].spring?'Spring   ·   ':'')+'Needs '+homes[stops[j].want].good.toLowerCase()]):[]),
        ready&&leave&&q.item!=null&&['Sell the last bundle',()=>home(true),'sell','7 silver plus wages'],
        ready&&leave&&['Take the road home',()=>home(false),'home','Keep what’s in the basket.'],
        ['Caravan book',atlas,'atlas'],
        !leave&&['Return early',()=>home(false),'retreat','Keep your trade and the bundle.'],
        c.guide,c.close
      ],{kind:'road',q});
    function travel(j){
      if(!q.cups)return;
      q.path.push(j);q.cups=stops[j].spring?4:q.cups-1;
      delete q.dealt;delete q.bought;
      S.advance(s);caravan();
    }
    function home(sell){
      const extra=leave&&s.house!=null&&s.furnish[s.house]?.goods.includes(5);
      const wage=q.earn+(sell?7:0)+(leave?3:0)+(extra?2:0);
      s.coins+=wage;if(!sell&&q.item!=null)S.add(s,q.item);
      if(leave){v.total=(v.total||0)+1;S.event('road','The goat at the upper gate knew our names from the other side.');}
      const route=q.path.map(j=>stops[j].name).join('   ·   ');
      v.last=route;delete v.trip;
      S.log(s,'Caravan returned with '+wage+' silver.');save(s);
      c.page('The home gate',c.ribbon(wage+' silver',s.coins+' in all')+c.text(route)+
        (extra?c.fine('An extra two silver for the house with the open salt cellar.'):'')+
        (Object.keys(v.marks||{}).length===10?c.slip('A map in your hand','Put all ten marks together. The two gates lie on top of one another.'):''),
        [yard,['The caravan book',atlas,'atlas'],['Into the city',c.go('gate'),'gate'],c.guide,c.close],{kind:'road',q});
    }
  }
  function atlas(){
    const s=read(),c=C(),v=s.voyage,marks=v.marks||{},ids=Object.keys(marks);
    c.page('The caravan book',c.ribbon(ids.length+' places','Of 10')+
      (v.last?c.slip('Your last road',v.last):c.text('Put a hand on each stone beside the road. It will remember what you said.'))+
      ids.map(j=>c.slip(stops[j].name,tales[j][marks[j]+2])).join(''),[
        yard,['The six shadows',c.clock,'time'],c.guide,c.close
      ],{kind:'road',q:v.trip||{path:[]}});
  }
  return {water,gauge,flood,boat,load,caravan,atlas,distribute,demand,stops};
})();
