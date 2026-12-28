/* Small work for two hands. Discrete, reversible steps, with hints
   derived from the current state. None of the jobs has a timer. */
'use strict';
window.FarmMidnightTill=(()=>{
  const D=()=>FarmMidnightNights,G=()=>FarmMidnight,A=()=>FarmMidnightArt;
  const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const indices=n=>Array.from({length:n},(_,i)=>i);
  const list=(a,words)=>a.map(i=>words[i]).join(' · ');
  const swap=(a,i,j)=>a.map((v,k)=>k===i?a[j]:k===j?a[i]:v);
  const plus=(a,b)=>a+b;
  const dirs=['Left','Up','Right','Down'];
  const steps=[[-1,0],[0,-1],[1,0],[0,1]];
  function exchange(q){
    return q.slice(1).map((_,i)=>[(i+1)+' ↔ '+(i+2),'swap'+i,swap(q,i,i+1)]);
  }
  function machine(j){
    const {task,v}=D().guests[j];
    switch(task){
      case 'fold':{
        const target=[[0,2,1],[3,0,2],[1,2,0,3]][v],names=['Left','Right','Bottom','Top'];
        return {task,v,target,names,title:['An easy opening','A paper coat','A negative sleeve'][v],start:[],
          win:q=>same(target,q),
          rule:['Start at the left. The bottom tucks under the right. Leave the top open.',
            'Top first. Tuck the left under the bottom. The right stays open.',
            'Close all four sides. Do the right first, the bottom before the left, and the top last.'][v],
          read:q=>q.length?'Folded · '+list(q,names):'The paper is lying flat.',
          moves:q=>q.length>=target.length?[]:indices(4).filter(i=>!q.includes(i)).map(i=>[names[i],'fold'+i,[...q,i]])};
      }
      case 'tray':{
        const names=[['Coffee','Pear','Roll','Empty'],['Drink','Pear','Roll','Box'],['Tea','Coffee','Roll','Camera']][v];
        const weights=[[3,2,1,0],[4,3,1,2],[4,4,1,3]][v];
        const torque=q=>q.map((k,i)=>weights[k]*(2*i-3)).reduce(plus,0);
        const placement=q=>v===2?q[3]===3:q.slice(1,3).includes(0);
        return {task,v,weights,names,torque,title:'A cardboard carrier',start:v===2?[3,0,1,2]:[0,1,2,3],
          win:q=>torque(q)===0&&placement(q),
          rule:'Trade adjacent places to level the tray. The two outer places pull three times as hard. '+
            (v===2?'Hang the camera on the far right.':'Keep the '+names[0].toLowerCase()+' in a middle slot.'),
          read:q=>q.map(i=>names[i]+' '+weights[i]).join(' · ')+'. '+(torque(q)?
            'Pulls '+Math.abs(torque(q))+' to the '+(torque(q)>0?'right.':'left.'):'It’s level.'),
          moves:exchange};
      }
      case 'beat':{
        const target=[[1,4,7],[1,2,4,5,6,8],[1,3,5,6]][v];
        const start=[[0,0,0,0,0,0,0,0],[0,1,0,1,0,0,0,1],[1,1,1,1,1,1,1,1]][v];
        const notes=q=>indices(8).filter(i=>q[i]).map(i=>i+1);
        return {task,v,target,title:['The two pots','A place to come in','The pickup'][v],start,
          win:q=>same(notes(q),target),
          rule:'Mark beats '+target.join(', ')+'. Touch a beat a second time to lift the tape.',
          read:q=>notes(q).length?'On · '+notes(q).join(', '):'Eight quiet beats.',
          moves:q=>indices(8).map(i=>[(i+1)+(q[i]?' · on':' · off'),'beat'+i,q.map((v,k)=>k===i?1-v:v)])};
      }
      case 'dials':{
        const names=[['Door','Room','Rain'],['Bell','Wheel','Room'],['Stool','Pot','Milk']][v];
        const start=[[0,0,0],[2,1,0],[0,2,2]][v];
        const target=[[2,1,1],[3,4,3],[4,2,2]][v];
        return {task,v,names,target,title:'Three small knobs',start,
          win:q=>same(q,target),
          rule:'Set the knobs to '+target.join(', ')+'. Each click advances one step from 0 to 4, then back to 0. '+
            ['They turn separately.','A knob turns the one on its right too.','Each turns its neighbor on the right. The last turns the first.'][v],
          read:q=>names.map((key,i)=>key+' '+q[i]).join(' · '),
          moves:q=>names.map((name,i)=>['Turn '+name,'knob'+i,q.map((a,k)=>
            (a+Number(k===i||v>0&&k===i+1||v===2&&i===2&&k===0))%5)])};
      }
      case 'crop':{
        const target=[[1,2],[3,1],[0,0]][v],start=[[3,0],[0,2],[3,2]][v];
        const point=p=>'column '+(p[0]+1)+', row '+(p[1]+1);
        return {task,v,target,start,title:'Through the viewfinder',win:q=>same(q,target),
          rule:'Fit both white marks inside the frame. The first goes at top left, '+point(target)+'.',
          read:q=>'Top left · '+point(q)+'.',
          moves:q=>steps.map(([x,y],i)=>[dirs[i],'pan'+i,[q[0]+x,q[1]+y]])
            .filter(([,,[x,y]])=>x>=0&&x<=3&&y>=0&&y<=2)};
      }
      case 'hang':{
        const names=[['Roll','Sheet','Bag','Hands'],['Frame','Key','Lock','Door'],['Wisp','Paw','Stripe','Tail','Tip']][v];
        const start=[[1,3,0,2],[3,2,0,1],[3,4,0,2,1]][v];
        return {task,v,names,title:'On a line',start,
          win:q=>q.every((m,k)=>m===k),
          rule:'Trade neighbors to get this order · '+names.join(', ')+'.',
          read:q=>'Clipped up · '+list(q,names),moves:exchange};
      }
      case 'route':{
        const w=v===2?4:3,closed=[4,2,5][v],end=[8,8,10][v],start=[[0],[0],[8]][v];
        const stops=[[1,2,5],[1,3,6],[1,3,7]][v],todo=q=>stops.filter(i=>!q.includes(i));
        return {task,v,w,closed,end,start,stops,title:['A place for umbrellas','The last book run','The detour'][v],
          win:q=>!todo(q).length&&q.at(-1)===end,
          rule:'Visit the three stars and finish at '+(end+1)+'. Use each square only once. The cross at '+(closed+1)+' is closed.',
          read:q=>'Path · '+q.map(i=>i+1).join(' → ')+'. '+(todo(q).length?'Stars left · '+todo(q).map(i=>i+1).join(', ')+'.':'All three stops.'),
          moves:q=>{
            const a=q.at(-1);
            if(a===end)return [];
            const x=a%w,y=Math.floor(a/w);
            return steps.map(([u,v],i)=>[x+u,y+v,i]).filter(([u,v])=>u>=0&&v>=0&&u<w&&v<3)
              .map(([u,v,i])=>[u+v*w,i]).filter(([k])=>k!==closed&&!q.includes(k))
              .map(([k,i])=>[dirs[i]+' · '+(k+1),'stop'+k,[...q,k]]);
          }};
      }
      case 'tags':{
        const word=['FREE','WAIT','STOP'][v],other=['MILD','MICE','LAST'][v],start=[[0,0,0,0],[0,1,1,0],[0,0,0,0]][v];
        const value=q=>q.map((f,i)=>f?word[i]:other[i]).join('');
        const flip=(q,i)=>q.map((a,k)=>(v===2?k!==i:k===i||k===i+1)?1-a:a);
        return {task,v,title:'The sign writer',start,word,other,value,
          win:q=>value(q)===word,
          rule:'Spell '+word+'. '+(v===2?'Hold one letter still and turn the other three.':'The clips turn two letters at a time.'),
          read:q=>'Now · '+value(q),
          moves:q=>indices(v===2?4:3).map(i=>[v===2?'Hold '+(i+1):'Turn '+(i+1)+' and '+(i+2),'flip'+i,flip(q,i)])};
      }
    }
  }
  function solution(g,q){
    const visited=new Set(),queue=[[q,'']];
    for(let n=0;n<queue.length;n++){
      const [at,first]=queue[n],k=at.join();
      if(visited.has(k))continue;
      if(g.win(at))return first;
      visited.add(k);
      for(const [,key,next] of g.moves(at))queue.push([next,first||key]);
    }
    return null;
  }

  const speak=(key,v=0)=>FarmMidnightAlley.sound(key,v);
  const current=()=>G().job().n*2+G().job().turn;
  const guide=()=>G().counter();
  function work(j,practice=false,memory=null,help=false){
    const g=G(),q=D().guests[j],m=machine(j);
    if(!practice&&(!g.job()||j!==current()||!packed()))return guide();
    const steps=memory||(!practice&&g.job().steps)||[];
    const at=steps.at(-1)||m.start;
    const moves=m.moves(at),complete=m.win(at);
    const hint=help&&!complete?solution(m,at):'',clue=moves.find(row=>row[1]===hint);
    const stuck=!complete&&(!moves.length||help&&!hint);
    let prefix=steps.length;
    if(stuck)while(prefix&&solution(m,steps[prefix-1])===null)prefix--;
    const set=(next,sound='paper',tone=0)=>{
      speak(sound,tone);
      if(!practice)g.patch({steps:next,solved:m.win(next.at(-1)||m.start)});
      work(j,practice,next,help);
    };
    const move=key=>{
      const match=moves.find(r=>r[1]===key);
      if(!match||complete)return;
      const n=Number(key.at(-1))||0;
      set([...steps.slice(-24),match[2]],
        m.task==='beat'?'tap':m.task==='dials'?'dial':m.task==='crop'?'click':'paper',n);
    };
    const hintLine=clue?'Try · '+clue[0]:stuck?'Try lifting the last step.':'';
    const finish=practice?()=>g.paper(j):()=>g.handoff(j);
    const picture={height:112,label:m.title+'. '+m.read(at),
      paint:(a,n)=>A().machine(a,n,m,at,hint)};
    const root=g.panel(m.title,picture,[
      complete?['The tab comes up between two fingers.','The weight settles evenly on the counter.',
        'There it is. Mark taps it once on his knee.','The little signal light holds steady.',
        'The shutter goes once.','All the pictures come to rest at once.',
        'The last corner brings you right to the door.','The sign is the right way round.'][D().parts.indexOf(m.task)]:
        steps.length?m.rule:q.work+' '+m.rule,
      m.read(at),hintLine
    ],[
      complete&&[practice?'Put it back':'Hand it to '+D().title(q.k),finish,'finish'],
      ...(!complete?moves.map(([label,key])=>[label,()=>move(key),key,null,'instrument']):[]),
      m.task==='beat'&&['Play our rhythm',()=>FarmMidnightAlley.rhythm(at),'listen',FarmMidnightAlley.caption()],
      m.task==='dials'&&['Listen to the mix',()=>FarmMidnightAlley.mix(at),'listen',FarmMidnightAlley.caption()],
      !complete&&steps.length&&['Undo',()=>set(steps.slice(0,-1)),'undo'],
      !complete&&stuck&&prefix>0&&prefix<steps.length-1&&['Keep the part that works',()=>set(steps.slice(0,prefix)),'recover'],
      steps.length&&['Start over',()=>set([]),'again'],
      !complete&&[help?'Put the hint away':'Show the next move',()=>work(j,practice,steps,!help),'hint'],
      !complete&&!practice&&['Do it with Nita',()=>{
        const last=helping(m,steps);
        g.patch({steps:last,solved:true});work(j,false,last);
      },'together','She’ll show you the finished piece'],
      [practice?'Back to the slip':'Back to the counter',practice?()=>g.paper(j):()=>request(false,true),'counter'],
      !practice&&['The shift book',g.guide,'guide'],g.exit
    ],D().title(q.k)+' · '+(practice?'A second try':'Your place is kept'),m.task==='beat'?'till':'aisles',0);
    const buttons=root.querySelectorAll('.life-option');
    for(const button of buttons){
      const key=button.dataset.choice;
      if(key===hint){button.classList.add('md-clue');button.setAttribute('aria-description','Next suggested step');}
      if(moves.some(r=>r[1]===key))button.classList.add('md-move');
    }
    if(!complete)g.touch(root,(x,y)=>move(A().key(m,at,x,y)));
  }
  function helping(m,steps){
    const history=steps.slice();
    let q=history.at(-1)||m.start;
    while(!m.win(q)){
      const next=solution(m,q);
      if(next===null){history.pop();q=history.at(-1)||m.start;continue;}
      q=m.moves(q).find(r=>r[1]===next)[2];history.push(q);
    }
    return history.slice(-24);
  }

  // One box per line on the slip. Old stock stays in the shop between
  // nights. A mixed case guarantees enough of every item needed tonight.
  const goods=()=>D().goods;
  const name=i=>goods()[i][0];
  const money=c=>'$'+Math.floor(c/100)+'.'+String(c%100).padStart(2,'0');
  const total=items=>items.map(i=>goods()[i][1]).reduce(plus,0);
  const stock=()=>G().read().stock||Array(8).fill(1);
  const ordered=()=>D().guests[current()].want;
  const short=(all,items)=>{
    const rest=[...all];
    for(const i of items){
      const at=rest.indexOf(i);
      if(at<0)return null;
      rest.splice(at,1);
    }
    return rest;
  };
  const count=(row,i)=>row.filter(v=>v===i).length;
  const packed=()=>G().job()?.turn<2&&short(ordered(),G().job().bag)?.length===0;
  const order=items=>items.map(name).join(' · ');
  function cases(n){
    const q=D().guests,keys=[...new Set([...q[n*2].want,...q[n*2+1].want])];
    const contents=[[],[],[]];
    // Cases packed by aisle. The fourth aisle comes on a little dolly.
    const kinds=[...new Set(keys.map(i=>i>>1))];
    for(let i=0;kinds.length<3;i++)if(!kinds.includes((n+i)%4))kinds.push((n+i)%4);
    for(let i=0;i<3;i++){
      const v=kinds[i],j=(i+n)%3;
      contents[j]=[v*2,v*2+1];
    }
    return {contents,dolly:kinds.length>3?[kinds[3]*2,kinds[3]*2+1]:[]};
  }
  function delivery(note=''){
    const g=G(),j=g.job();if(!j||j.load>=3)return guide();
    const {contents,dolly}=cases(j.n),items=contents[j.load];
    const expected=items[0]>>1;
    const put=i=>{
      if(i!==expected)return delivery('The label says '+D().sections[expected].toLowerCase()+'. Rafi holds the other door open.');
      const extras=j.load===2?dolly:[];
      const bins=stock().map((v,k)=>Math.min(6,v+([...items,...extras].includes(k)?4:0)));
      g.write({stock:bins,job:{...j,load:j.load+1}});
      speak('crate',i);
      if(j.load<2)return delivery();
      g.recast();
      g.panel('The last case',g.picture('crate',{items,stack:3}),[
        j.n===0?'Rafi tears off the invoice and hands you the pink half. “Nita’s already got the white one. You can draw on yours.”':
          dolly.length?'Rafi wheels the little dolly straight to '+D().sections[dolly[0]>>1].toLowerCase()+'.':
          'Three little ticks on the invoice. Rafi shuts the van door with a hip.'
      ],[['Walk to the till',()=>g.go('midnight-market','counter'),'till'],['Read the first order',guide,'order'],g.exit],
      'Stock for the night','aisles',160);
    };
    const picture=g.picture('crate',{items,stack:j.load});
    g.panel('The delivery',picture,[
      j.load?'':j.n===0?'The driver hands you three little cases, one at a time. “Where do these two go?”':'Rafi has three cases on the loading bay.',
      order(items)+'.',note
    ],[...D().sections.map((title,i)=>[title,()=>put(i),'bin'+i,name(i*2)+' and '+name(i*2+1)]),
      ['Back to the shift',()=>g.guide(),'guide'],g.exit
    ],'Case '+(j.load+1)+' of 3','aisles',144);
  }
  function shelf(i){
    const g=G(),j=g.job(),items=[i*2,i*2+1];
    if(!j||j.load<3||j.turn>=2||packed()){
      const t=FarmDay.time(),line=[
        t.minutes<360?'The later it gets the smaller the pot. Nita writes the time on a piece of tape.':'The handles have little dents just where your thumb goes.',
        'One pear has a square of tissue paper under it. A lady is coming back for that particular pear.',
        'The motor cuts out and suddenly you can hear the radio at the other end of the shop.',
        'Three stubby pencils in the jar. Two of them have the same bite marks.'
      ][i];
      return g.panel(D().sections[i],g.picture('shelf',{items}),[line],[
        !j&&['The self-service window',()=>windowOrder(),'window'],['To the till',guide,'counter'],g.exit
      ],order(items),'aisles',160);
    }
    const left=short(ordered(),j.bag),bins=stock();
    g.panel(D().sections[i],g.picture('shelf',{items}),[
      'Still to get · '+order(left)
    ],[
      ...items.map(k=>left.includes(k)&&[name(k),()=>take(k,true),'item'+k,money(goods()[k][1])+' · '+bins[k]+' on the shelf']),
      !left.some(k=>items.includes(k))&&['Find '+name(left[0]),()=>walkToItem(left[0]),'find'],
      ['See all the shelves',()=>pick(),'list'],['Back to the counter',guide,'counter'],g.exit
    ],'In the bag · '+(order(j.bag)||'nothing yet'),'aisles',140);
  }
  function walkToItem(i){G().go('midnight-market','shelf'+(i>>1));}
  function take(i,walk=false){
    const g=G(),j=g.job(),left=short(ordered(),j.bag);
    if(!left.includes(i))return pick('The slip still says '+order(left)+'.');
    const bag=[...j.bag,i];
    g.patch({bag});speak('item',i);
    if(!short(ordered(),bag).length)return request(walk);
    if(walk&&left[1]!==undefined&&left.some(k=>k!==i)){
      const next=short(ordered(),bag)[0];
      return g.panel('Into the bag',g.picture('shelf',{items:bag.slice(-2)}),[
        'Next · '+name(next)+' at '+D().sections[next>>1].toLowerCase()+'.'
      ],[['Go and get it',()=>walkToItem(next),'walk'],['Use the shelf drawing',()=>pick(),'list'],g.exit],
        order(bag),'aisles',0);
    }
    pick();
  }
  function pick(note=''){
    const g=G(),j=g.job();if(!j||j.load<3||j.turn>=2)return guide();
    if(packed())return request();
    const left=short(ordered(),j.bag),bins=stock();
    const root=g.panel('The shelves',g.picture('all',{bag:j.bag,bins}),[
      'Still to get · '+order(left)+'.',note
    ],[
      ...goods().map(([label,price],i)=>[label,()=>take(i),'item'+i,money(price)+' · '+bins[i]+' here']),
      ['Walk to '+name(left[0]),()=>walkToItem(left[0]),'walk'],
      j.bag.length&&['Put the last one back',()=>{g.patch({bag:j.bag.slice(0,-1)});pick();},'undo'],
      ['The original order',guide,'counter'],g.exit
    ],'In the bag · '+(order(j.bag)||'nothing yet'),'aisles',0);
    g.touch(root,(x,y)=>{const i=A().shelfIndex(x,y);if(i!==null)take(i);});
  }
  function request(walk=false,review=false){
    const g=G(),j=g.job();if(!j||j.load<3||j.turn>=2)return guide();
    const n=current(),q=D().guests[n],left=short(q.want,j.bag),done=!left.length;
    const returnTo=()=>g.go('midnight-market','counter');
    if(!review&&j.solved)return g.handoff(n);
    if(!review&&j.steps?.length)return work(n);
    g.panel(D().title(q.k),g.picture('guest',{k:q.k,n,bag:j.bag}),[
      !done?q.in:'',!done?q.ask:q.work,!done?D().relay(g.read(),n):'',
      done?'In the bag · '+order(j.bag)+'.':'On the slip · '+order(q.want)+'.',
      !done&&j.bag.length?'Still to get · '+order(left)+'.':''
    ],[
      !done&&['Use the shelf drawing',()=>pick(),'pick','Tap an item or choose its name'],
      !done&&['Walk to '+name(left[0]),()=>walkToItem(left[0]),'walk',D().sections[left[0]>>1]],
      done&&walk&&['Walk back to the till',returnTo,'walk'],
      done&&[j.solved?'Ready to hand over':j.steps?.length?'Pick up the work':'Lend a hand',()=>j.solved?g.handoff(n):work(n),'work',machine(n).title],
      done&&!j.register&&['Make change',()=>coins(),'coins','Optional · '+money(total(j.bag))],
      done&&j.register&&['The paid slip',()=>coins(),'receipt'],
      ['The shift book',()=>g.guide(),'guide'],g.exit
    ],g.when()+' · '+(j.turn+1)+' of 2','aisles',165);
  }

  function due(){
    const j=G().job(),price=total(ordered());
    const given=100*(1+j.turn+Math.floor(price/100));
    const cash=j.cash||[],left=given-price-cash.reduce(plus,0);
    return {given,price,left,cash};
  }
  function coins(note=''){
    const g=G(),j=g.job();if(!j||!packed())return guide();
    const {given,price,left,cash}=due(),values=[100,25,10,5];
    const tip=values.find(v=>v<=left);
    const press=v=>{
      if(v>left)return coins('That would be too much. The '+money(v)+' goes back in the drawer.');
      speak('coin',values.indexOf(v));g.patch({cash:[...cash,v],register:left===v});coins();
    };
    g.panel(left?'Make change':'It comes out even',g.picture('coins',{cash,left,price,given}),[
      'Total · '+money(price)+'. Paid · '+money(given)+'.',
      left?'Still to give · '+money(left):'You count back '+money(given-price)+' on the little mat. The drawer slides shut.',
      note
    ],left?[
      ...values.map(v=>[money(v),()=>press(v),'coin'+v]),
      cash.length&&['Lift the last coin',()=>{g.patch({cash:cash.slice(0,-1)});coins();},'undo'],
      ['Ask Nita',()=>coins('“Try the '+money(tip)+' first.”'),'hint'],['Leave it with Nita',guide,'counter'],g.exit
    ]:[
      ['Back to '+D().title(D().guests[current()].k),guide,'counter'],g.exit
    ],order(ordered()),'aisles');
  }
  const hour=()=>Math.floor(FarmDay.time().minutes/180);
  function windowOrder(i,bag,note=''){
    const g=G(),s=g.read(),t=FarmDay.time();
    if(!Number.isInteger(i)){
      i=s.window?.i??hour();bag=s.window?.bag||[];
    }
    if(!bag)bag=[];
    const [k,want,words,after]=D().windowOrders[i],left=short(want,bag);
    if(!left.length){
      const bit=1<<i,visits=(s.visits||0)|bit;
      g.write({visits,window:null});
      speak('door',i);
      if(visits===255)FarmPage.event('halfway-window','We served somebody at the window in every part of the day.');
      return g.panel(D().title(k),g.picture('window',{i,k}),[
        after,visits===255?'Eight different pencils in the jar now. Nita likes to see who comes back for the right one.':''
      ],[['Another slip',()=>windowOrder((i+1)%8,[]),'another'],['The whole day',slots,'slots'],
        ['Step inside',()=>g.go('midnight-market','counter'),'enter'],g.exit
      ],money(total(bag))+' · Paid at the window','porchlight',145);
    }
    const add=n=>{
      if(!left.includes(n))return windowOrder(i,bag,'The other bin. '+D().title(k)+' is waiting for '+order(left)+'.');
      const next=[...bag,n];
      if(next.length<want.length)g.write({window:{i,bag:next}});
      speak('item',n);windowOrder(i,next);
    };
    const live=i===hour(),label=live?t.label+' · Right now':'From the hook · '+FarmCallClock.display(i*180);
    const root=g.panel('The side window',g.picture('all',{bag}),[
      D().title(k)+' · '+words,'Still to get · '+order(left)+'.',note
    ],[
      ...goods().map(([name],j)=>[name,()=>add(j),'item'+j]),
      ['Another time of day',slots,'slots'],['The shift book',()=>g.guide(),'guide'],g.exit
    ],label+' · One order, no shift needed','porchlight');
    g.touch(root,(x,y)=>{const n=A().shelfIndex(x,y);if(n!==null)add(n);});
  }
  function slots(){
    const g=G(),s=g.read();
    g.panel('The order hook',g.picture('window',{i:hour(),k:D().windowOrders[hour()][0]}),[
      'There’s always somebody on the other side of the window. You can also try a slip from another hour.'
    ],[
      ...D().windowOrders.map(([k],i)=>[D().title(k),()=>{g.write({window:null});windowOrder(i,[]);},'hour'+i,
        (hour()===i?'Now · ':'')+FarmCallClock.display(i*180)+(s.visits&(1<<i)?' · served':'')]),
      g.exit
    ],'A different slip leaves your town clock alone.','porchlight',150);
  }
  function ready(j){
    const g=G(),job=g.job();
    return !!job&&job.turn<2&&j===current()&&job.solved&&packed();
  }
  function charge(){
    const j=G().job(),s=G().read();
    return {stock:stock().map((n,i)=>Math.max(0,n-count(j.bag,i))),
      change:(s.change||0)+(j.register?1:0)};
  }
  function restock(){
    const g=G(),j=g.job();if(!j||j.load>=3)return guide();
    const {contents,dolly}=cases(j.n),keys=[...contents.slice(j.load).flat(),...dolly];
    const bins=stock().map((v,i)=>Math.min(6,v+(keys.includes(i)?4:0)));
    g.write({stock:bins,job:{...j,load:3}});speak('crate');g.recast();guide();
  }
  return {restock,delivery,request,work,pick,shelf,windowOrder,slots,ready,charge,hour,money,total,stock,order};
})();
