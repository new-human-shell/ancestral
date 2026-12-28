/* A return ticket is valid even if you ride all the way around.
   Each line is a scene, not a second copy of the person at the stop. */
'use strict';
window.FarmTram=(()=>{
  const L=FarmLoop,A=FarmLoopArt;
  const {read,write,name,note,book,mark,save,panel,story,back,bye,keys,base,place,here,day,room,label,home,go,stops,ahead,route}=L;
  const {turn,scene,text,open,event,group:choose}=FarmPage;
  const {ink,pitch,slate,plum,berry,red,pink,rose,peach,gold,sun,cream,white,sage,green,pine,foam,sea,lake,dusk,purple,brown,wood,cedar,flax}=A.colors;
  const titles={
    market:'The glass roof has its own weather. A little cloud is forming over the soup.',
    wye:'The branches of the track part and come together, like somebody trying out a signature.',
    strand:'The floor of the dance hall is sprung. The river shivers when everybody turns.',
    quay:'At the bottom of the steps is another step under the water. The sign says it’s a bench at low tide.'
  };
  function map(a,k){
    const {r,box,e,text}=a;
    r(0,0,192,100,cream);
    for(let i=0;i<20;i++)r(0,5*i,192,1,'#97544e19');
    a.f([[0,60],[66,46],[144,54],[192,25],[192,40],[143,63],[72,57],[0,76]],foam);
    for(let j=0;j<32;j++)r(FarmArt.noise(j,1)%192,50+Math.sin(j)*5,7,1,cream);
    const xs=[41,148,148,41],ys=[26,26,73,73];
    for(let i=0;i<4;i++){
      const x=xs[i],y=ys[i],u=xs[(i+1)%4],v=ys[(i+1)%4];
      a.line(x,y,u,v,pine,4);a.line(x+1,y+1,u+1,v+1,sage,1);
    }
    for(let i=0;i<4;i++){
      const x=xs[i]+2,y=ys[i]+2,id=stops[i];
      const on=k===id;
      A.ring(a,x,y,on?8:5,on?8:5,on?red:gold,pine);
      if(on)e(x,y,3,3,cream);
      text(x,y+(i<2?-18:12),L.maps[id][1],ink);
    }
    A.sign(a,96,41,'GREEN LINE',pine);
  }
  function current(){
    const area=FarmGame.inspect().area;
    return L.has(area)?home(area.slice(5)):read().last||'market';
  }
  function guide(id=current()){
    const i=stops.indexOf(id),stop=j=>stops[(i+j)%4],t=FarmDay.time();
    const localNames=d=>keys.filter(k=>place(k,t)&&home(place(k,t))===d).map(name).join(', ');
    const text=localNames(id);
    panel('The Green Line','A loop with four stops. The station you are at is circled in red.',[
      label(id)+' · '+t.label,
      titles[id],text?'Nearby · '+text:'Some of the shops have left a lamp on.'
    ],[
      ['Step out at '+label(id),go(id),'walk',L.maps[id].slice(2).map(label).join(' · ')],
      choose('Board the tram',[
        ...[1,2,3].map(n=>['Ride to '+label(stop(n)),()=>ride(id,n===3?1:n,n===3?-1:1),'to-'+stop(n),localNames(stop(n))]),
        ['Once around the line',()=>ride(id,4,1),'loop','The same ticket gets you home.']
      ]),
      choose('Ask at the ticket window',[
        ['Find somebody',L.people,'people'],
        ['The Bookbindery','bindery-guide','bindery','Black Kite Quay · print a book and lend it out'],
        choose('Station Row and the bus',[['Go to Station Row','row-square','station'],['Meet the last bus','last-bus','bus']])
      ],'People and connections'),back
    ],a=>map(a,id));
  }
  const carLines={
    market:['An umbrella opens on the platform. A little rain falls out of it.',
      'There’s a whole bicycle made of bread in the bakery window. Every morning somebody takes a bite out of the front wheel.',
      'The tram slows down. A man and a small dog step on. Behind them, a much smaller dog.'],
    wye:['We pass the back of the signal box. On this side, the lights all look the same color.',
      'A woman waves at you from the yard. You wave back. She brings the train behind you to a stop.',
      'The people leaning at the window have gone quiet. The other track curves away to the left and runs down into the grass.'],
    strand:['A dancer holds the door for a woman with two bags of shoes. The woman puts both bags down and takes the door from him.',
      'As the sun goes behind the theater you can see an enormous pair of legs dancing on the water.',
      'For an instant the dark glass puts you right up on the stage.'],
    quay:['Out on a buoy a little light comes on. A much bigger one answers.',
      'There’s a man standing at the water’s edge washing an apple. He holds it well clear of the salt water. You wonder what he’s doing.',
      'A child on the steps is waving a handkerchief. Her parents each have a hand on the back of her coat.']
  };
  function run(a,n,k,dir){
    const {r,e}=a;
    const t=FarmDay.time();
    a.horizon(61,t.night);
    r(0,59,192,41,k==='strand'||k==='quay'?lake:green);
    const v=n*dir;
    for(let i=0;i<8;i++){
      const x=(i*38-v%38)-31;
      if(k==='market'||k==='wye'){
        r(x,44,29,23,k==='market'?wood:slate);
        a.f([[x-3,45],[x+11,29],[x+32,45]],berry);
        for(let j=0;j<3;j++)r(x+3+j*8,51,5,7,t.night?sun:foam);
      }else{
        r(x,59,34,1,cream);
        r(x+4,63,16,1,foam);r(x+19,70,11,1,foam);
        if(i%4===1)a.f([[x,59],[x+13,39],[x+14,59]],cream);
      }
    }
    for(const y of [14,17])r(0,y,192,1,ink);
    for(let i=0;i<12;i++)r(i*21-25-v*4%21,87,13,9,brown);
    r(0,86,192,3,slate);r(0,96,192,4,ink);
    A.tram(a,96,81+(n%7===3?1:0),t,pine,false,true);
    const x=240-(v*6%310+310)%310;
    r(x,3,4,95,ink);r(x-8,7,21,4,slate);
    if(n%3===0)e(95,12,2,1,sun);
  }
  function ride(k,count,dir){
    const dest=ahead(k,dir);
    const seen=read().rides||{};
    const i=seen[dest]||0;
    const line=carLines[dest][i%3];
    write({last:dest,rides:{...seen,[dest]:i+1}});
    const voices=keys.filter(k=>book(k).piece);
    const memory=voices.length&&i%2?FarmTram.echo(voices[(i+stops.indexOf(dest))%voices.length]):'';
    const ring=book('madeleine').ring;
    const bell=ring&&(dest==='wye'||k==='wye')?'From the tower, the four notes you picked out for Madeleine.':'';
    panel('Next · '+label(dest),'A cream and green tram crosses the town.',[line,memory,bell].filter(Boolean),[
      ['Get off here',go(dest),'off'],
      [count>1?'Stay on · '+(count-1)+' to go':'Keep riding',()=>ride(dest,Math.max(1,count-1),dir),'ride'],
      choose('Look out at the platform',[
        ['Cross to the other platform',()=>ride(dest,1,-dir),'reverse'],
        bell&&['Hear the signal again',()=>{FarmScore.listenHere();FarmScore.phrase(ring,false);},'bell'],
        ['Where are we?',()=>guide(dest),'map']
      ],'Check the map or turn back')
    ],(a,n)=>run(a,n,dest,dir),68,'greenway');
    if(bell)FarmScore.phrase(ring,false);
  }
  function group(k){
    if(['market','counter','garden'].includes(k))return FarmCounter;
    if(['wye','tower','garage'].includes(k))return FarmSignal;
    if(['strand','hall','booth'].includes(k))return FarmFootlights;
    return FarmStairs;
  }
  const main=k=>group(base(k));
  const specs=k=>main(k).cast[k];
  function hello(k){
    const [starts,request,work,extra,more,reply]=specs(k);
    const old=book(k),n=old.n||0;
    const there=place(k),others=here(there).filter(p=>p!==k);
    const duet=main(k).pair?.(k,there,others);
    const following=!!old.piece&&old.when!==day()&&old.seen!==day()&&day()>old.when;
    save(k,{n:n+1,seen:day()});
    const copy=following?reply:[starts[n%starts.length]];
    const q=[
      [request,work,'work'],
      choose('Stay and talk',[
        duet&&[duet[0],duet[1],'pair'],[extra,more,'more'],
        ['Where do you usually go?',()=>route(k),'where'],
        others.length&&['Who else is here?',()=>sit(there),'others',others.map(name).join(' · ')]
      ],others.map(name).join(' · ')),
      choose('Make plans',[
        choose('Away from work',[window.FarmFlats?.offer?.(k),window.FarmDayOff?.invite?.(k),window.FarmWinter?.invite?.(k)]),
        choose('Around town',[window.FarmSkyTown?.offer?.(k),window.FarmBackroad?.offer?.(k)]),
        ['Next tram',()=>guide(home(there)),'line']
      ]),bye];
    story(name(k),copy.map(line=>typeof line==='string'?[k,line]:line),q);
  }
  function sit(id){
    const local=here(id);
    if(!local.length){
      const nearby=keys.filter(k=>place(k)&&home(place(k))===home(id));
      scene(label(id),[titles[home(id)],nearby.length?'There are voices coming from '+label(place(nearby[0]))+'.':
        'There’s a little scratch in the seat. Somebody carved “Back in five minutes” here years ago.'],[
        choose('Find somebody nearby',nearby.map(k=>['Find '+name(k),()=>L.arrive(k),k,label(place(k))])),
        ['Who’s around?',L.people,'people'],['Ride the tram',()=>guide(home(id)),'line'],back]);
      return;
    }
    const pair=local.map(k=>main(k).pair?.(k,id,local.filter(j=>j!==k))).find(Boolean);
    story(label(id),local.map(k=>[k,specs(k)[0][book(k).n%3||0]]),[
      pair&&[pair[0],pair[1],'pair'],choose('Pull up a chair',local.map(k=>['Talk to '+name(k),()=>hello(k),k])),bye]);
  }
  const object=(id,j)=>group(id).object(id,j);
  const echo=k=>main(k).echo(k);
  FarmLife.register({'tram-ride':()=>ride(current(),4,1)});
  return {guide,ride,run,map,hello,object,sit,echo};
})();
