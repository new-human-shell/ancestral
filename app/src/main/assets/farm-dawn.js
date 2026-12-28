/* Dawn Chorus. A long walk in a short interval before breakfast.
   The local dawn here leaves the family's clock, names and real years alone. */
'use strict';
window.FarmDawn=(()=>{
  const {get,open,event,show,text,fine,canvas,animate,actions,today}=FarmPage;
  const A=FarmDawnArt;
  const places={
    porch:['The kitchen steps','wood','orchard',['comma','wren'],'A feather in the milk jug'],
    wood:['The cedar shade','bridge','porch',['jay','tap'],'The hollow branch'],
    bridge:['The footbridge','reed','wood',['king','duck'],'A ruler and a rail'],
    reed:['Beyond the reeds','hide','bridge',['heron','frog'],'The prints in the mud'],
    hide:['The little shelter','hill','reed',['swallow','firefly'],'Where the day went'],
    hill:['First light hill','orchard','hide',['hawk','owl'],'A stick in the sun'],
    orchard:['The old pear trees','porch','hill',['finch','bee'],'A low yellow flower']
  };
  const hours=['5:53 AM','6:14 AM','6:30 AM','6:45 AM','8 AM','Dusk'];
  const years=['Spring','Summer','Autumn','Winter'];
  const skies={clear:'Sun',fog:'Fog',rain:'Rain'};
  const levels=['Close','Halfway','Far'];
  const field={
    comma:['Comma','A red bird with one little white notch at the end of the tail.',[7,11,null,7,11,9,7,2],2,2,0,
      'The tail dips at the end of the second whistle. Lulu draws a comma. The next day the name is on the shopping list.'],
    wren:['The tail in the basket','A tiny round back. The tail points almost straight up.',[4,4,9,4,9,4],5,3,1,
      'It has examined the handle, the corner of the basket and, with a great deal of attention, the handle again.'],
    jay:['The blue visitor','Look for bright blue and white beyond the first row of trees.',[3,9,3,null,3],1,1,2,
      'A blur of bright blue vanishes into the green. For a moment the whole tree looks a little bluer.'],
    tap:['The little carpenter','A black and white jacket and a bright red cap against the bark.',[0,0,0,null,0,0],6,2,1,
      'If I close one eye I can make him disappear behind the trunk. If I open it again he’s already on the other side.'],
    king:['A blue streak','Between the handrail and the water, a blue-green flash.',[9,7,4,2],5,1,0,
      'There was a bird on the stick and a bird on the water. There were two ripples a second later.'],
    duck:['A very small wake','A little yellow bill and a very long triangle of water.',[0,2,0,null,2,0],2,3,2,
      'Luna says there’s a second one in the bathroom, waiting for this one to come in.'],
    heron:['The tall white one','A slender white neck above the reeds. Very still.',[2,null,2,null,7],6,2,2,
      'I look down to make a note and when I look up again one enormous foot has come out of the water.'],
    frog:['The round green singer','Two eyes just above the water. Sometimes one more ring.',[0,0,null,5],1,3,0,
      'For half the morning the song came from the wrong end of the pond. Then the other frog started.'],
    swallow:['The forked tail','A dark line that comes apart at the end.',[2,7,11,9,7],4,1,1,
      'A wing nearly touches the water and then the other wing nearly touches the sky.'],
    firefly:['The moving star','A little green lamp in the grass.',[11,null,11,null,7],2,4,0,
      'One star came much closer than the others. It went out on the end of a leaf.'],
    hawk:['A slow circle','A rusty fan and two long, dark wings high over the ridge.',[11,9,7,null,4],5,1,2,
      'A slow turn. Down on the path a little shadow turns in exactly the same way.'],
    owl:['The last one awake','Two pale rings looking out of a hole in the tree.',[0,null,4,0,null,0],1,2,1,
      'I thought she had winked at me. There was a leaf between us. Both of us watched it fall.'],
    finch:['The pears are singing','A yellow belly and a dark little hat between two leaves.',[4,9,7,4,7],1,1,2,
      'For ten minutes I was looking straight at the singer. I kept writing down how many pears.'],
    bee:['The visitor in yellow','A gold and black body hanging above the low flowers.',[7,9,7,9,7],6,3,0,
      'The flower tipped a little as she got on. I hadn’t thought a bee would weigh anything to a flower.']
  };
  const birds=Object.fromEntries(Object.entries(field).map(([id,[name,clue,notes,col,row,depth,line]])=>[
    id,{id,name,clue,notes,col,row,depth,line,where:Object.keys(places).find(k=>places[k][3].includes(id))}
  ]));
  const own=()=>!!FarmLife.household;
  const q=()=>own()?get('dawnwatch',{}):{};
  const write=patch=>own()&&FarmLife.merge({dawnwatch:{...q(),...patch}});
  const clock=()=>FarmDay.time(),later=()=>FarmYears.future();
  const has=id=>typeof id==='string'&&id.startsWith('dawn-')&&Object.hasOwn(places,id.slice(5));
  const current=()=>FarmGame.inspect().area;
  const here=()=>has(current())?current().slice(5):'porch';
  function env(){
    const t=clock(),s=q();
    return {phase:s.phase??0,season:s.season??Math.floor((t.month+10)%12/3),sky:s.sky||'clear'};
  }
  const summary=v=>hours[v.phase]+' · '+years[v.season]+' · '+skies[v.sky];
  const calls=id=>FarmDevices.sound(birds[id].notes);
  const lit=id=>!!q().prints?.[id];
  const who=()=>later()?'luna':FarmLife.role;
  const together=()=>q().guest===who()?'alone':q().guest||'alone';
  const seen=()=>Object.keys(q().prints||{});
  const note=(id,line)=>event('dawnwatch-'+id,line);
  const still=A.still;
  const stay=['Keep walking',()=>closeModal(),'walk'];
  const out=['Return to the present',()=>FarmDay.present(),'present','Today · back in the kitchen'];
  const journal=['The field book',()=>phone(),'book'];
  function page(title,alt,body='',options=[],nav=true){
    return show(title,'<span data-score="dawnwatch"></span>'+canvas(A.w,A.h,alt)+body,
      [...options,nav&&journal,nav&&stay,out],'dawn');
  }
  function paint(root,f,rate=100){
    const reduced=still();let a;
    return animate(root,(p,n,d)=>{a??=FarmPlacesArt.kit(d.canvas);f(a,reduced?0:n,d);},rate);
  }
  function info(title,body,rows=[],render,nav=true){
    const root=page(title,title,(Array.isArray(body)?body:[body]).filter(Boolean).map(text).join(''),rows,nav);
    paint(root,render||((a,n)=>A.small(a,n,here(),env())));
    return root;
  }
  function travel(k){
    if(!own()||!places[k])return;
    if(!q().started){
      if(!write({started:true}))return;
      note('first','An hour of morning before anyone needed anything.');
    }
    FarmGame.visitPlace('dawn-'+k);
  }
  const route=(k,label=places[k][0],id='to-'+k,sub='')=>[label,()=>travel(k),id,sub];
  const H={A,places,age:()=>FarmYears.age(),q,write,own,clock,later,has,here,current,env,summary,hours,years,skies,levels,birds,
    together,who,seen,lit,calls,note,still,stay,out,journal,page,paint,info,travel,route,phone,guide,change,openGlass,guest,settings,sill:()=>F.sill(),album:()=>G.album()};
  const G=FarmDawnGlass(H),F=FarmDawnFamily(H);
  function openGlass(id){if(own())G.search(id);}
  function guest(){if(own())F.select();}

  function entry(){
    if(!own())return;
    return ['Dawn Chorus',start,'dawnwatch',later()?'A family field book and an old pair of field glasses.':
      lit('comma')?'The red visitor is back on the sill.':'Follow a red bird out of the kitchen window.'];
  }
  function start(){
    if(!own())return;
    const first=!q().started;
    info('Dawn Chorus',[
      later()?'I recognize the little red marks on the windowsill. I can still reach them with my eyes shut.':
        first?'Nobody has put the lights on yet. For a second there’s an orange line at the very bottom of the kitchen window. Then it gets up and moves.':
          'Two notes and a pause. They seem louder when you’re trying to keep quiet.',
      'A whole morning fits between two sips of coffee. Choose the light in your field book. The house keeps its own time.'
    ],[route('porch',first?'Step out onto the porch':'Back to the steps','start'),
      lit('comma')&&F.sillEntry(),['The field book',phone,'guide'],
      !later()&&['The first cup of coffee','first-light','coffee'],['Stay indoors',closeModal,'stay']
    ],(a,n)=>A.small(a,n,'porch',env()),false);
  }
  function guide(k=here()){
    if(!lit('comma'))return 'A whistle on the porch. Try the brass field glasses by the left rail.';
    if(!q().answered)return 'The red bird has a little song. Try the brass horn on the right.';
    if(!q().sun)return 'Lulu wants to keep the shadow of a stick. Look for the striped table on First light hill.';
    if(!q().track)return 'There are new tracks on the mud beside the reeds. Try the striped table.';
    if(!q().marked)return 'Look for Comma in three different seasons on the porch. Change seasons in the field book.';
    if(!q().reunion)return 'Back in the kitchen, look for a red visitor on the sill.';
    const remaining=places[k][3].find(id=>!lit(id));
    if(remaining)return birds[remaining].clue;
    const left=Object.values(birds).find(b=>!lit(b.id));
    return left?'One of the blank places in the book is at '+places[left.where][0]+'.':'Take the book to the striped table in the shelter. Look for an extra fold.';
  }
  function phone(){
    if(!own())return;
    const v=env(),k=here();
    const root=page('The field book','A hand-drawn map of the little morning walk',
      fine(summary(v)+' · '+seen().length+' of 14')+text(guide(k)),[
        ['Open the field glasses',()=>G.choose(k),'glass',places[k][0]],
        ['Change the light',settings,'light','Morning, weather and season'],
        ['Company for the walk',guest,'company',together()==='alone'?'Just me':FarmLife.names[together()]],
        ['Sketches and calls',()=>G.album(),'album',seen().length+' of 14'],
        ['Listen for a reply',()=>G.call(k),'call'],
        ...Object.keys(places).map(id=>route(id,places[id][0],'to-'+id,places[id][3].filter(lit).length+' of 2')),
        lit('comma')&&F.sillEntry(),stay
      ],false);
    const c=paint(root,(a,n)=>A.map(a,n,k,q(),v));
    c.classList.add('dawn-touch');
    c.onclick=e=>{
      const b=c.getBoundingClientRect(),x=(e.clientX-b.left)*A.w/b.width,y=(e.clientY-b.top)*A.h/b.height;
      const choice=Object.entries(A.points).find(([,p])=>Math.hypot(x-p[0],y-p[1])<17);
      if(choice)travel(choice[0]);
    };
  }
  function change(part){
    if(!write(part))return;
    if(has(current()))FarmGame.recast();
    return true;
  }
  function settings(){
    const root=page('Change the light','The same hillside, from the last stars to early breakfast.',
      '<div class="dawn-hours"></div><div class="dawn-set"></div><div class="dawn-season"></div><div class="dawn-sky"></div>');
    function update(){
      const v=env();
      root.querySelector('.dawn-hours').innerHTML=text(summary(v))+fine('Here on the walk only. No need to wait.');
      function row(css,values,current,select){
        const div=root.querySelector(css);
        div.replaceChildren();
        actions(values.map(([name,id,k])=>[name,()=>{if(change(select(k)))update();},id]),div);
        [...div.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(values[i][2]===current)));
      }
      row('.dawn-set',hours.map((s,i)=>[s,'phase'+i,i]),v.phase,phase=>({phase}));
      row('.dawn-season',years.map((s,i)=>[s,'season'+i,i]),v.season,season=>({season}));
      row('.dawn-sky',Object.entries(skies).map(([k,s])=>[s,k,k]),v.sky,sky=>({sky}));
    }
    update();paint(root,(a,n)=>A.small(a,n,here(),env()));
  }
  function hasVisit(){return own()&&together()!=='alone'&&together()!==who();}
  function locals(id,t,local){
    if(!hasVisit())return [];
    const k=together(),yrs=FarmYears.age(),delta=yrs-3;
    const guest=local('dawn-'+k,FarmLife.names[k],k==='luna'?yrs:k==='jason'?40+delta:32+delta,k==='jason'?'Male':'Female',k);
    return [{...guest,dawnPort:k}];
  }
  function meet(p){if(own())F.meet(p.dawnPort);}
  function use(t){
    if(!own()||here()!==t.dawnPort)return;
    if(t.id==='glass')return G.choose(t.dawnPort);
    if(t.id==='song')return G.call(t.dawnPort);
    if(t.id==='table')return F.table(t.dawnPort);
    if(t.id==='book')return phone();
    if(t.id==='sit')return F.pause(t.dawnPort);
  }
  function make(id){
    const k=id.slice(5),targets=[],blocks=[],seats=[],bounds={x:7,y:100,w:440,h:191};
    function gate(way,to,id=to){
      const vert=way==='down',x=vert?(k==='bridge'?151:227):way==='left'?17:437,y=vert?279:191;
      const arrival={x:vert?x:x+(way==='left'?26:-26),y:vert?y-24:y};
      const hitbox=vert?{x:x-33,y:y-9,w:66,h:23}:{x:way==='left'?0:x-31,y:y-30,w:49,h:51};
      targets.push({kind:'portal',id,x,y,dir:way,arrival,hitbox,to:to==='town'?to:'dawn-'+to,
        label:to==='town'?'Main Street':places[to][0],sign:to.toUpperCase()});
    }
    function fixture(id,pic,label,x,y,w,h,flag){
      targets.push({kind:'look',id,pic,label,x,y,flag,dawnPort:k,hitbox:{x:x-w/2,y:y-h,w,h:h+4}});
      blocks.push({x:x-w/2,y:y-24,w,h:17,key:id});
    }
    gate('down',k==='porch'?'town':'porch','exit');
    if(own()){
      gate('left',places[k][2]);gate('right',places[k][1]);
      fixture('glass','scope','The brass field glasses',103,137,52,55,'LOOK');
      fixture('song','horn','A sound in the trees',350,137,49,54,'CALL');
      fixture('table','desk',places[k][4],104,249,61,44,'TRY');
      fixture('book','paper','The field book',349,249,56,43,'BOOK');
      fixture('sit','bench','A place for two',k==='bridge'?148:227,188,52,36,'REST');
      if(k==='bridge'){
        blocks.push({key:'water',x:174,y:99,w:106,h:63},{key:'water',x:174,y:221,w:106,h:73});
      }
      if(hasVisit())seats.push({x:294,y:202,path:[{x:294,y:202},{x:320,y:179}]});
    }
    return {w:A.W,h:A.H,bounds,blocks,targets,seats,spots:{},name:places[k][0],spawn:targets[0].arrival,
      paint:A.scene(k,env(),targets,places[k][3],own())};
  }
  FarmLife.register({dawnwatch:start,'dawn-field':phone});
  return {has,locals,meet,use,make,entry,phone,travel,places,
    decorate:F.decorate,wake:F.wake,sillEntry:F.sillEntry,sill:F.sill,touch:F.touch,hello:F.hello,messages:F.messages};
})();
