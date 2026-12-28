/* An invitation has no deadline. The people on the street still go to
   work. A friend whose shift is here rejoins us at the next corner. */
'use strict';
window.FarmAlong=(()=>{
  const L=FarmAlongLife,R=FarmAlongRoad,K=FarmAlongKeeps,T=FarmAlongTalk,P=L.T;
  const {fine,text}=FarmPage;
  const entry=(only=false)=>L.own()&&(!only||L.live())&&[L.live()?'Walking with '+L.title():'Walk with me',home,'along',
    L.live()?L.walk().stops.length+' places · '+L.total()+' of 16 things spotted':'Invite one or two neighbors anywhere in town'];
  const offer=k=>L.own()&&L.have(k)&&(L.folk().includes(k)?T.row(k):['Take a walk with '+L.name(k),()=>T.invite([k]),'invite']);
  const again=['Choose someone',()=>T.picker(),'friends','All forty neighbors'];
  function home(){
    if(!L.own())return;
    R.flush();
    const t=L.walk(),q=L.read();
    if(!t){
      const last=q.last||['debbie','breezy'];
      return T.picture('Walk with me',text('“You going somewhere?”\n“Just down the street.”\n“Which one?”')+
        fine('Take a friend or two outside. Tap a friend to talk. When something catches the light, walk over to it. Y opens the phone.'),[
          [q.last?'Call '+L.title(last)+' again':'Ask Debbie and Breezy',()=>T.invite(last),'both'],
          again,T.tray,q.past?.length&&['Our last few walks',T.history,'past'],
          ['Where can we go?',guide,'guide'],['Back to People','people','people'],T.present
        ],last);
    }
    const {area,scene}=FarmGame.inspect(),k=scene==='outside'?'outside':area,can=P.supports(k);
    const i=P.at(k),first=K.next(q.lastFind??-1);
    const keys=t.friends;
    const title=L.title();
    const last=t.log[t.log.length-1];
    const root=T.picture(title,(last?T.voice(last[0],L.line(...last)):'')+
      fine((can?'Tap a friend or the glint on the ground.':'Your friends will meet you on the pavement.')+' · '+t.yards+' steps · '+t.stops.length+' places'),[
        can&&T.close,
        !can&&K.go(first===undefined?0:first),
        can&&i>=0&&['What’s that?',()=>K.hint(i),'here',P.corners[i][4]],
        can&&first!==i&&K.go(first),
        keys.length===2&&['Overheard',()=>T.chat(),'pair','Listen to '+title],
        T.event(),...keys.map(T.row),keys.length===1&&['Invite another friend',()=>T.picker(keys[0]),'add'],
        ['A walk around town',tour,'tour','Sixteen places to look around'],T.tray,K.finishRow(),
        ['Things we said',()=>T.log(),'log'],['Where can we go?',guide,'guide'],again,
        ['Say goodnight',T.part,'goodnight','Finish here and remember the walk'],T.present
      ],keys);
    T.faces(root);
  }
  function tour(){
    T.panel('A walk around town',fine(L.total()+' of 16 things spotted. Visit in any order. You can come to each corner as often as you like.'),[
      ...P.corners.map((c,i)=>[(L.pick(i)?'✓ ':'')+c[1],()=>K.visit(i),'stop-'+i,c[4]]),
      T.back,T.tray,K.finishRow(),T.present
    ]);
  }
  function guide(){
    T.panel('In step',text('Start at Station Row or choose a corner. On a broad street you walk side by side. In the narrow places your friends follow the path you took.')+
      text('If you stop at somebody’s workplace, they might already be there. When you go indoors they’ll wait outside. Step out anywhere along the walk to pick up again.')+
      text('Tap a friend on the street or a little line of conversation to stop and talk. Tap a glint or walk right up to it. “Things we saw” holds a picture of every find.')+
      text('Each year has its own walk. Change years and your friends will be here when you get back.')+
      fine('You can also find them under People, at their front doors and on the map. Everyone here is a character in the game.'),[
        L.live()&&['Choose a corner',tour,'tour'],T.back,T.present
      ]);
  }
  function register(){
    window.FarmBowl?.register({id:'companions',key:L.key,name:'A second shoe',icon:'lamp',district:'walking',
      place:'Station Row',title:'Walk with me',read:q=>q.serial&&{
        what:L.live(q)?'Out with '+L.title(L.folk(q)):'The tray by the door',
        hint:L.total(q)+' of 16 finds · '+(q.yards||0)+' steps',
        action:'Pick up the walk',route:'walk-with-me',finished:!!q.lit
      }});
    window.FarmOverworld?.register('walking',()=>L.own()&&({sheet:'town',label:'On foot',title:'Walk with me',style:'dusk',icon:'lamp',
      terms:'two friends companion walks treasure hunt things we saw',
      places:[{id:'walk-with-me',label:'On foot',title:'Walk with me',icon:'lamp',visit:home},
        {id:'along-people',label:'Company',title:'Choose a walking companion',icon:'friends',visit:()=>T.picker(),terms:L.H.keys.map(L.name).join(' ')},
        {id:'along-tray',label:'The tray',title:'Things we saw',icon:'photo',visit:K.album}]}),17);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',register,{once:true});else register();
  FarmLife.register({'walk-with-me':home,'along-people':()=>T.picker(),'along-invite':k=>T.invite([k]),'along-tray':K.album});
  return {entry,offer,home,tour,guide};
})();
