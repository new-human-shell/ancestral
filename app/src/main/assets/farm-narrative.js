/* Read directly from the cartridge. Preview links never invoke the load,
   new-game, bookmark or save operations. */
'use strict';
window.FarmNarrative=(()=>{
  const ink='#161935',mid='#57759c',silver='#b7d8df',white='#fff6cb',gold='#edb754',rust='#b35632';
  function knight(c){
    const {r,e,f,line}=FarmPlacesArt.kit(c);
    // Horsehair plume, brow ridge, visor hinge, slats, gorget.
    f([[16,10],[13,6],[9,6],[8,11],[3,13],[1,10],[4,8],[4,4],[9,1],[16,2],[20,7]],ink);
    f([[15,8],[11,4],[8,5],[7,10],[3,11],[5,8],[6,4],[10,2],[16,3],[19,7]],'#e04e54');
    line(8,3,14,3,'#ff9d70');r(14,6,5,4,gold);
    e(16,16,10,9,ink);e(16,16,9,8,mid);e(18,14,7,6,silver);
    r(17,9,4,2,white);r(8,16,2,6,silver);
    f([[7,30],[10,20],[22,19],[26,30]],ink);
    f([[9,28],[12,20],[21,20],[23,28]],mid);r(11,26,11,1,silver);
    f([[13,13],[28,13],[25,17],[30,19],[24,26],[13,21]],ink);
    f([[15,17],[28,19],[23,24],[14,20]],silver);
    r(16,13,10,1,white);r(22,15,3,1,gold);
    for(let x=19;x<=25;x+=3)r(x,19,1,3,mid);
    e(13,17,3,3,ink);e(13,17,2,2,gold);r(13,16,1,1,white);
  }
  function viking(c){
    const {r,e,f}=FarmPlacesArt.kit(c);
    for(const k of [-1,1]){
      const horn=(pts,color)=>f(pts.map(([x,y])=>[16+x*k,y]),color);
      horn([[6,10],[12,7],[15,1],[15,10],[12,15],[7,16]],ink);
      horn([[7,11],[13,8],[14,5],[14,10],[11,14],[7,14]],white);
    }
    e(16,18,10,12,ink);e(16,19,9,10,rust);e(16,16,7,6,'#f7b16f');
    for(const i of [-1,1]){r(15+4*i,15,3,3,ink);r(15+6*i,21,3,4,gold);}
    e(16,11,9,7,ink);e(16,12,8,7,mid);r(7,12,19,3,ink);
    r(7,12,18,2,gold);r(15,5,3,15,gold);r(15,5,1,13,white);
    r(9,14,6,1,ink);r(18,14,6,1,ink);r(14,22,5,2,ink);r(15,26,2,3,gold);
  }
  const archive={
    opening:['Jarrod’s room','COVID, Christmas, Six Feet Apart','jarrod covid jarred jared lockdown','portrait:jarrod'],
    school:['Roland Grise Middle School','The Knights','rolling rice middle school joust','knight'],
    high:['John T. Hoggard High School','The Vikings','harvard hoggard high viking','viking'],
    storm:['Yahweh at the barrier','The black cloud','magus fight yahweh boss','cloud'],
    street:['A walk home','Wilmington','street after school','home'],
    trainer:['Miss Trainer','Algebra in the trailer','torch fire shh','knight'],
    final:['Modernity','The mall','epstein jeffrey mall ghislaine','clock'],
    label:['The paradox','The two Fridays','christmas split 5:59','clock'],
    guest:['Choose the eighth','Bottom center · seven recorded','guest mega man','star'],
    nameless:['The Nameless','The ninth track','hooded center centre','hood'],
    wing:['Ben Giver of Yahoo','The reveal','one wing angel final boss ben gvir ben gavir netanyahu','hood'],
    encore:['One more game','Reunion and credits','ending party christmas','heart']
  };
  const mains={boone:'jason',cfcc:'jarrod',waterloo:'ramya',elac:'mei',void:'luna',rain:'yhwh',echo:'gpt'};
  const icons={portal:'star',calls:'portrait:jarrod',home:'home',visit:'home',yard:'tree',garden:'tree',shop:'city:wilmington',
    concert:'note',backstage:'note',principal:'school',registrar:'school',invitation:'heart',post:'book',exchange:'gear',
    hall:'viking',officer:'knight',lastcall:'clock',center:'hood',board:'star',college:'clock'};
  function open(){
    if(!FarmSpaceTime.allowed())return false;
    const {guests,picture,hood}=FarmSixCollegeGrid;
    const cast=FarmSixRoomCast.create(),faces=new Map();
    const special={knight,viking,hood:c=>hood(c.getContext('2d'),16,16,31)};
    const face=id=>{
      if(!faces.has(id))faces.set(id,c=>{
        const d=c.getContext('2d');d.imageSmoothingEnabled=false;
        d.drawImage(picture(id,0,cast.portrait,cast.draw),0,0,32,32);
      });
      return faces.get(id);
    };
    function chapter(key,title,group,student){
      const meta=archive[key],kind=meta?.[3]||icons[key]||'book';
      const info=student&&FarmSixCollege.recording(student,true);
      const p=student&&FarmPeople.profile(student);
      const school=p?.study?.school||p?.school||info?.school||'Unidentified college';
      const hint=student?(key.startsWith('listen-')?'Play the tape · '+info.part:(guests.includes(student)?'8 · ':'')+school):meta?.[1]||group;
      const terms=[group,meta?.[2],title,student,p?.first,p?.family,p?.native,p?.aliases,p?.study?.major,
        info?.part,info?.city,info?.year,school&&student?school:''].filter(Boolean).join(' ');
      return {id:'story-'+key,name:meta?.[0]||title,hint,terms,icon:student?face(student):special[kind]||kind,
        visit:()=>{if(FarmSpaceTime.allowed()&&FarmGame.isOpen())FarmSixQuest.open(key);}};
    }
    const list=new Map();
    for(const [section,items] of FarmSixQuest.chapters)for(const [key,title] of items){
      const student=mains[key]||(key.startsWith('listen-')?key.slice(7):null);
      list.set(key,chapter(key,title,section,student));
    }
    for(const key of ['opening','street'])list.set(key,chapter(key,'','Opening'));
    for(const id of guests)list.set('guest-'+id,chapter('guest-'+id,FarmSixCollege.recording(id).name,'Eighth chapter · College',''+id));
    const rows=[],take=keys=>{for(const k of keys)if(list.has(k)){rows.push(list.get(k));list.delete(k);}};
    take(['opening','calls','visit','shop','portal','school','yard','officer','concert','principal','backstage','trainer',
      'high','registrar','garden','post','storm','street','hall','lastcall','exchange','final','home','label','college','board',
      ...Object.keys(mains),'guest',...guests.map(k=>'guest-'+k),'center','nameless','invitation','wing','encore']);
    rows.push(...list.values());
    return FarmSpaceTime.page({title:'Scene tests · Your save stays put',placeholder:'Find a chapter, person or school',rows});
  }
  return {open};
})();
