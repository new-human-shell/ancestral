/* You can hear a friend without answering a question. The words stay
   in the pocket to read, even if you walked out of the street mid-line. */
'use strict';
window.FarmAlongTalk=(()=>{
  const L=FarmAlongLife,A=FarmAlongArt,R=FarmAlongRoad;
  const {show,text,fine,canvas,animate,arrange,group}=FarmPage;
  const back=['Our walk',()=>FarmAlong.home(),'along'];
  const close=['Keep walking',()=>closeModal(),'close'];
  const present=['Return to the present',FarmDay.present,'present'];
  const tray=['Things we saw',()=>FarmAlongKeeps.album(),'tray'];
  const returnTo=()=>L.live()?back:['Choose company',()=>picker(),'friends'];
  const row=k=>['Talk to '+L.name(k),()=>person(k),'talk-'+k];
  const event=()=>['The long way home',()=>FarmLongWay.start(L.folk().slice()),'puddles','Walk down the same street after dark'];
  function panel(title,body,options,score='handrail'){
    return show(title,'<div class="along-page" data-score="'+score+'">'+body+'</div>',options,'along');
  }
  function picture(title,body,options,keys=L.folk(),i=-1,age=L.age(),score){
    const root=panel(title,canvas(204,96,title)+body,options,score);
    animate(root,(_,n,d)=>A.scene(FarmPlacesArt.kit(d.canvas),keys,i,n,age),FarmSkyArt.motion()?145:0);
    return root;
  }
  function voice(k,line){
    return '<div class="along-says"><canvas data-companion="'+k+'" width="30" height="34" aria-hidden="true"></canvas>'+
      '<div><b>'+esc(L.name(k))+'</b>'+text(line)+'</div></div>';
  }
  function faces(root){
    for(const c of root.querySelectorAll('canvas[data-companion]'))A.portrait(c,c.dataset.companion);
  }
  function picker(second='',page=0){
    const districts=FarmRollTimes.groups,keys=page===districts.length?L.H.keys:FarmFlatLife.groups[page];
    const buttons=districts.concat('All 40').map((name,i)=>'<button data-district="'+i+'" type="button" aria-pressed="'+(i===page)+'">'+name+'</button>').join('');
    const root=panel(second?'One more person':'Walk with me',
      text(second?L.name(second)+' is coming. You can bring one other person.':'Invite one or two neighbors for a walk. You decide where to turn and when it’s time to say goodnight.')+
      '<div class="along-choices">'+buttons+'</div>'+
      '<div class="along-people">'+keys.filter(k=>k!==second).map(k=>{
        const q=L.memo(k);
        return '<button type="button" data-invite="'+k+'"><canvas data-companion="'+k+'" width="30" height="34" aria-hidden="true"></canvas>'+
          '<span>'+esc(L.name(k))+(second&&L.pair([second,k])?'<small>They know each other</small>':q.visits?'<small>'+q.visits+' walk'+(q.visits>1?'s':'')+'</small>':'')+'</span></button>';
      }).join('')+'</div>',[
        second&&['Just us',()=>invite([second]),'solo'],back,group('Go back',[['Back to the phone','people','people'],present])
      ]);
    faces(root);
    for(let b of root.querySelectorAll('[data-district]'))b.onclick=()=>picker(second,+b.dataset.district);
    for(let b of root.querySelectorAll('[data-invite]'))b.onclick=()=>invite(second?[second,b.dataset.invite]:[b.dataset.invite]);
    const area=root.querySelector('.along-choices'),cards=root.querySelector('.along-people');
    const filters=[...area.children],all=filters.pop(),friends=new Map([...cards.children].map(b=>[b.dataset.invite,b]));
    arrange(area,[group(districts[page]||'One neighborhood',filters),all]);
    arrange(cards,FarmRollCall.neighbors([...friends.keys()],k=>friends.get(k)));
  }
  function invite(keys){
    if(!L.own()||!keys.length||keys.length>2||!keys.every(L.have))return;
    const t=L.walk(),one=keys.length===1,k=keys[0],same=t&&keys.length===t.friends.length&&keys.every(k=>t.friends.includes(k));
    const friend=j=>[L.name(j),()=>invite([k,j]),'with-'+j];
    const extra=one&&t&&t.friends.length===1&&!t.friends.includes(k);
    const body=keys.map(k=>voice(k,L.line(k,L.memo(k).day!=null&&L.memo(k).day!==L.day()?'later':'invite'))).join('');
    const root=picture(L.title(keys),body,[
      [same?'Keep walking':one?'Just us':'All three of us',()=>begin(keys),'begin',t&&!same?'Say goodbye to the current group and start a new walk.':'Start by the station or carry on from here'],
      one?group('Bring another friend',[
        extra&&['Bring '+L.name(t.friends[0])+' too',()=>invite([t.friends[0],k]),'add'],
        group('Friends of '+L.name(k),L.known(k).slice(0,5).map(friend)),
        ['Invite someone else too',()=>picker(k),'second','Anyone in town']
      ]):['Change the second invitation',()=>picker(k),'second'],
      group('Other plans',[['Choose again',()=>picker(),'friends'],back,present])
    ],keys);
    faces(root);
  }
  function begin(keys){
    R.flush();
    const t=L.walk();
    if(t&&(t.friends.length!==keys.length||!keys.every(k=>t.friends.includes(k)))&&!L.stop())return;
    if(!L.start(keys))return;
    R.clear();FarmAlong.home();
  }
  function person(k,subject=''){
    const t=L.walk();
    if(!t?.friends.includes(k))return L.have(k)?invite([k]):FarmAlong.home();
    const loc=R.inspect();
    let topic=subject||[...t.log].reverse().find(v=>v[0]===k)?.[1]||'start';
    if(subject)L.speak(k,subject);
    const say=(key,title)=>key!==topic&&[(t.heard[k+key]?'·  ':'')+title,()=>person(k,key),key];
    const root=picture(L.name(k),voice(k,L.line(k,topic)),[
      close,
      group('Here on the street',[
        say('start','Which way?'),say('wait','Stop here'),
        loc?.index>=0&&!L.pick(loc.index)&&['What’s that over there?',()=>FarmAlongKeeps.hint(loc.index),'tip']
      ]),
      group('Keep talking',[
        say('laugh','Make them laugh'),
        group('By the water',[say('water','By the water'),say('rain','If it rains')]),
        group('The way home',[say('home','About going home'),say('night','After dark')]),
        L.other(k)&&['Listen to them talk',chat,'pair']
      ]),
      group('Change our route',[
        !L.other(k)&&['Bring a friend',()=>picker(k),'second'],['Walk over to their door',()=>FarmFlatDoor.door(k),'home'],back,present
      ])
    ],[k],topic==='night'?-2:-1);
    faces(root);
  }
  function exchange(keys){
    const p=L.pair(keys);
    if(p)return p.lines.map((line,i)=>[i%2?p.b:p.a,line]);
    const [a,b]=keys;
    return [[a,L.line(a,'wait')],[b,L.line(b,'wait')]];
  }
  function chat(keys=L.folk(),archived=false){
    if(keys.length!==2)return FarmAlong.home();
    if(!archived&&L.pair())L.recordPair();
    const root=picture(L.title(keys),exchange(keys).map(([k,s])=>voice(k,s)).join(''),[
      !archived&&close,!archived&&group('Talk to one of them',keys.map(row)),archived&&['Earlier walks',history,'past'],group('Go back',[back,present])
    ],keys,-2,L.age(),'sparrows');
    faces(root);
  }
  function log(t=L.walk(),past=false){
    if(!t)return FarmAlong.home();
    const rows=t.log.map(([k,topic])=>voice(k,L.line(k,topic))).join('');
    const root=panel(L.title(t.friends),fine('Luna at '+(t.age||L.age())+' · '+t.stops.length+' places · '+t.yards+' steps')+rows+
      (past?t.friends.map(k=>voice(k,L.line(k,'last'))).join(''):''),[
      t.friends.length===2&&['Overheard',()=>chat(t.friends,past),'pair'],past&&['Ask again',()=>invite(t.friends),'again'],
      ['Earlier walks',history,'past'],group('Go back',[back,present])
    ]);
    faces(root);
  }
  function history(){
    const q=L.read(),past=q.past||[];
    panel('Where we’ve been',text(L.who().length+' people · '+L.rooms().length+' places')+
      fine('Your last eight walks. You can always ask someone to come along again.'),[
        group('Read back',past.map((t,i)=>[L.title(t.friends),()=>log(t,true),'past-'+i,'Luna at '+t.age+' · '+t.yards+' steps'])),
        tray,group('Go back',[back,present])
      ]);
  }
  function part(){
    R.flush();
    const t=L.stop();if(!t)return;
    R.clear();
    const root=picture('See you tomorrow',t.friends.map(k=>voice(k,L.line(k,'last'))).join('')+
      fine(t.stops.length+' places · '+t.yards+' steps'),[
        ['Stay here',()=>closeModal(),'stay'],group('Look back',[['Read back',()=>log(t,true),'log'],tray]),
        group('Another walk',[['Choose someone else',()=>picker(),'friends'],back,present])
      ],t.friends,-2,L.age(),'sparrows');
    faces(root);
  }
  return {back,close,present,tray,row,event,panel,picture,voice,faces,picker,invite,begin,person,chat,history,log,part};
})();
