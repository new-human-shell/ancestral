// A Wednesday in Santa Barbara. All lab dates use the same civil calendar
// as the farm. There's no second clock to reset on return or on another phone.
'use strict';
window.FarmCep=(()=>{
  const {get,open,scene,show,text,fine}=FarmPage;
  const has=id=>id==='cep-court'||id==='cep-room';
  const date=t=>t.year*10000+(t.month+1)*100+t.day;
  const year=()=>FarmDay.time().year;
  // Opening the room in the explorer does not restart the old lab.
  const closed=t=>t.year<2011||date(t)>=20170821;
  const locked=(t=FarmDay.time())=>closed(t)&&!window.FarmNameless?.active;
  const meeting=(t=FarmDay.time())=>!closed(t)&&t.dayOfWeek===3&&t.minutes>=720&&t.minutes<900;
  const memorial=(t=FarmDay.time())=>date(t)>=20231110;
  const flowers=()=>FarmElsewhere.ui.get('gardenVisits',[]).length;
  const make=id=>FarmCepMap.make(id);
  const leave=['Step away',()=>closeModal(),'leave'];
  // Mei attends the May 4 lab meeting before moving into Abrego in August.
  const firstDay={bagel:20150911,debbie:20160222,mei:20160504};
  function scheduled(id,t){
    const y=t.year,wed=t.dayOfWeek===3,inSession=meeting(t),early=y<=2012;
    const today=date(t),debbie=today>=firstDay.debbie;
    const manager=early?'danielle':'joel';
    if(y<2011||t.minutes<480||t.minutes>=1200)return [];
    const names=[];
    if(id==='cep-room'){
      if(closed(t))return [];
      if(wed&&t.minutes>=690&&t.minutes<930)names.push('john','leda');
      names.push(manager);
      if(names.length===1)names.push('sangin','daniel');
      if(today>=firstDay.bagel)names.push('bagel');
      if(inSession)names.push('daniel','sangin');
      if(y<=2015&&(early||wed))names.push('max');
      if(wed||t.dayOfWeek===2)names.push('rachel');
      if(today>=firstDay.mei&&(wed||t.dayOfWeek===1))names.push('mei');
      if(debbie&&y===2016&&wed&&t.minutes>=690&&t.minutes<930)names.push('debbie');
    }else if(!inSession){
      if(!closed(t)){
        if(!wed&&t.dayOfWeek!==2)names.push('rachel');
        if(!wed&&debbie)names.push('debbie');
        if(wed&&debbie&&t.minutes>=930)names.push('debbie');
      }else if(y<=2020){
        names.push('mei',manager);
        if(wed)names.push('daniel','sangin');
        if(t.dayOfWeek===2)names.push('rachel');
      }else if(wed&&t.minutes>=720&&t.minutes<900)names.push('daniel');
    }
    return [...new Set(names)];
  }
  // The meeting takes precedence for those on that year's guest list.
  // Outside it, honour an existing stop in IV before filling an open desk.
  function atMeeting(key,t){
    return Object.hasOwn(firstDay,key)&&meeting(t)&&scheduled('cep-room',t).includes(key);
  }
  function roster(id,t){
    const names=scheduled(id,t);
    return meeting(t)?names:names.filter(key=>!Object.hasOwn(firstDay,key)||!FarmIV.where(key,t));
  }
  function locals(id,t,local){
    return roster(id,t).map(key=>({...FarmCEPPeople.local(key,t.year,local),cep:true,cepKey:key}));
  }
  function meet(person,t){return FarmCepTalk.meet(person.cepKey,t.year,meeting(t));}

  const questions=[
    ['Two people have the same good idea. One saw the other’s notebook. How could you tell?','Take away the notebook','Swap their seats','What could the second one see from over there?'],
    ['Every time you walk into this room, somebody has already made coffee. How many people in the lab know how?','Come in early','Leave an empty pot','Try it on a day when the usual person is away.'],
    ['A little girl puts a cup on the table for a friend who moved away. What would you ask her?','Who’s coming?','Where does this one go?','If you had room, would you set it there again tomorrow?']
  ];
  function table(t){
    if(!meeting(t))return scene('Fifteen chairs','There’s a pencil on the floor. The paper taped to the table reads “Wednesdays, noon to three.”',[
      ['Look in the projector case','seminar','case'],leave]);
    const i=(t.year-2011+t.month+t.day)%questions.length,q=questions[i];
    const reply=n=>()=>{
      const note={year:t.year,answer:q[n]};
      if(!FarmLife.merge({cepNote:note}))return;
      scene('In the margin',['Somebody writes “'+q[n]+'” at the top of a clean sheet of paper.',q[3]],[
        ['Turn on the projector','seminar','case'],['Slide the page into the cabinet',files,'files'],leave]);
    };
    show('The Wednesday meeting',fine('12 PM – 3 PM  ·  '+t.year)+text(q[0]),[
      [q[1],reply(1),'first'],[q[2],reply(2),'second'],leave],'cep');
  }
  function files(){
    const v=get('cepNote',null);
    scene('The bottom drawer',v?'A page in your hand, dated '+v.year+'. “'+v.answer+'.”':'The labels all say MISC. Except one. It says MISC, TOO.',[
      ['The projector case','seminar','case'],['The 2017 archive',()=>FarmLessons.use('archive-2017',FarmDay.time()),'archive'],leave]);
  }
  function workstation(n){
    const lines=[
      'The monitor has a yellow square of paper over the power light. It was keeping someone awake.',
      'There’s a paper cup around the mouse. A note says the experiment is still running.',
      'The desk is spotless. All the little pictures on the screen are named New Folder.',
      'A page comes out of the printer on the far side of the room. Nobody goes to get it.',
      'Somebody has typed “How many?” at the top of an otherwise empty page.',
      'The space bar is shiny on the left. You try your thumb there.',
      'A tiny sailboat goes all the way across the screen and starts over.',
      'On a sticky note, “Does the participant know the experimenter is a participant?”',
      'A blank document called FINAL. In the recycling bin, FINAL REALLY.',
      'Two sets of headphones share the same little plastic plug.',
      'The screen has gone black. You can see who’s sitting behind you.',
      'There’s a hand-drawn map from the door to this chair. It takes the long way round.'
    ];
    scene('Dell '+String(n).padStart(2,'0'),lines[n-1],[
      n%2?['Read the lab notes',files,'files']:['Try a paper experiment','seminar','case'],leave]);
  }
  function use(target,t){
    const id=target.id;
    if(id==='door'){
      if(!locked(t))return open('cep-room');
      return scene('The door',t.year<2011?'The brass plate is missing.':'The handle goes down. The door doesn’t open.',[
        ['Visit a Wednesday lab meeting',()=>{
          if(!FarmSpaceTime.allowed())return FarmVoid.lab();
          const result=FarmVoid.warp('2016-05-04 12:05 santabarbara');
          if(result===true&&meeting())open('cep-room');
          else if(typeof result==='string')toast(result);
        },'lab-wednesday','May 4, 2016 · 12:05 PM'],
        ['Read the notice',()=>use({id:'notice'},t),'notice'],leave]);
    }
    if(id==='notice'){
      const stamp=FarmVoid.postmarks(FarmPocket.date())[0];
      if(stamp&&/John|Leda|Danielle|Joel|Daniel/.test(stamp.names)){
        return scene('Pinned by the door',[
          stamp.names+' · '+stamp.title+' · '+stamp.date,stamp.detail
        ],[leave]);
      }
    }
    if(id==='notice'&&locked(t)&&t.year>=2017){
      const post=FarmVoid.postmarks().filter(s=>s.title==='Lab circular'&&s.date<=FarmPocket.date()).at(-1);
      return scene('Center for Evolutionary Psychology',post?[
        'Under the old timetable, a newer sheet of paper. The door is still locked.',
        post.date+' · '+post.names+' · '+post.detail
      ]:['Wednesdays, noon to three.','There’s no change to the notice. The door is still locked.'],[leave]);
    }
    if(id==='notice')return scene('Center for Evolutionary Psychology',[
      'University of California, Santa Barbara',
      'Lab meeting · Wednesdays · noon to three',
      'A ticket from the White Spot is still pinned here. “Wednesday, May 4, 2016.”'
    ],[!FarmLife.visiting&&['Take the ticket to the diner',FarmVoid.lab,'ticket'],leave]);
    if(id==='table')return table(t);
    if(id==='desk')return scene('Bagel’s desk','Three books on a dictionary, so the monitor is exactly the right height. A small moon in the margin of a page.',[
      ['Turn the page',()=>scene('On the other side','A pencilled footbridge and three long lines of water. The moon is upside down.',[leave]),'moon'],leave]);
    if(id==='files')return files();
    if(id==='books')return scene('The bookcase','Most of the bookmarks are receipts. A few are plane tickets.',[
      ['Borrow a book','library','read'],['Try the projector','seminar','case'],leave]);
    if(id.startsWith('computer-'))return workstation(Number(id.slice(9)));
    if(id==='grave'||id==='flowers'){
      if(!memorial(t))return scene('By the path','A long strip of poppies and lupine. Someone has made a small path to the ocean.',[leave]);
      // Both approaches share one garden and one book, including old saves.
      open('garden');
      FarmGame.walkTo({kind:'look',id:id==='grave'?'john-grave':'cut-flowers'});
    }
  }
  return {has,year,make,locals,meet,use,roster,locked,meeting,atMeeting,memorial,flowers};
})();
