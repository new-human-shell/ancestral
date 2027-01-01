/* A read-only album of game characters. Facts and family links use cast IDs.
   A name, a look-alike or a shared device never links a phone number. */
'use strict';
window.FarmFaces=(()=>{
  const {profile}=FarmPeople;
  // Hiding a page in this album must not remove a person from a saved game or an invitation.
  const ids=Object.freeze(FarmPeople.facesIds.filter(id=>!['joseph-ledoux','amy-silvers'].includes(id)));
  const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
  function date(n){
    if(!n)return '';
    if(n<10000)return String(n);
    if(n<1000000)return months[n%100-1]+' '+Math.floor(n/100);
    return months[Math.floor(n/100)%100-1]+' '+n%100+', '+Math.floor(n/10000);
  }
  const name=p=>[p.first,p.family].filter(Boolean).join(' ');
  const short=p=>[p.called||p.first,p.family].filter(Boolean).join(' ');
  const norm=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const archive=FarmSunrise.id;
  const valid=id=>id===archive||ids.includes(id);
  function entry(id){
    // A frozen old bio, never an additional person or a private card.
    const j=profile('jason');
    return id===archive?{first:j.first,family:j.family,born:j.born,from:j.from,
      home:{place:'Isla Vista, CA'},work:['Tilt · school years','Author of Burn Math Class'],
      education:j.education,study:j.study,interests:j.interests}:profile(id);
  }
  const label=id=>valid(id)?(id==='brian'?entry(id).full:id==='cynthia-clegg'?name(entry(id)):short(entry(id))):id;
  const featured=Object.freeze(['jason','mei','ramya','luna','susie','mark','scott','sheila','helen',
    'cynthia-clegg','beth','gage','campbell','nash','brian','janelle-keller','jeff-keller','jarrod',
    'hudson-cooper','dimitry-fisher','yury-kiselev','homa-karimabadi','robert-young',archive,'gpt','yhwh']);
  // Only confirmed family links. Never group people by a matching surname.
  function pages(){
    const first=featured.filter(valid);
    const parents=id=>profile(id)?.parents||[];
    const partners=id=>{
      const p=profile(id);
      return [p?.spouse,...p?.partners||[],...(p?.spouses||[]).map(s=>s.id)].filter(Boolean);
    };
    const direct=(a,b)=>partners(a).includes(b)||partners(b).includes(a)||
      parents(a).includes(b)||parents(b).includes(a)||
      parents(a).some(p=>parents(b).includes(p))||
      parents(a).some(p=>parents(p).includes(b))||parents(b).some(p=>parents(p).includes(a));
    const order=list=>list.sort((a,b)=>label(a).localeCompare(label(b)));
    // Recurring story figures take the second page alongside close family.
    // New album-only acquaintances stay tertiary unless an explicit relationship
    // or a central role establishes otherwise.
    const recurring=new Set(['judy','mandi','sarah','jing','kite',
      'mullis','pearson','katharine','rob','samia','eileen','stephen','jeff-canady']);
    const second=order(ids.filter(id=>!first.includes(id)&&(recurring.has(id)||first.some(a=>direct(a,id)))));
    const third=order(ids.filter(id=>!first.includes(id)&&!second.includes(id)));
    return [first,second,third];
  }
  function birthday(p){
    if(p.born)return date(p.born);
    const day=p.birthday?months[p.birthday[0]-1]+' '+p.birthday[1]:'';
    const year=(p.possibleYears?p.possibleYears.join(' or ')+'?':'')||(p.estimatedYear?'about '+p.estimatedYear:'');
    return [day,year].filter(Boolean).join(', ');
  }
  function privateView(){
    const me=FarmLife.profile;
    if(!me||FarmLife.visiting||me.story||FarmYears.future()||!FarmFamilyKeys.authorized()||
      !me.invited&&Homestead.owner()!==FarmLife.role)return false;
    return true;
  }
  function knownNumber(id){
    if(!privateView())return;
    return FarmCards.privateContacts().find(c=>c.character===id&&c.phone)?.phone;
  }
  function castForInvites(){
    const actors=new Map(),cast=FarmSixRoomCast.create();
    // Look up the same sprites that are on the maps. Jim's last portrait
    // comes from a visit before the garden becomes a memorial.
    const t={...FarmDay.time(),year:2026-FarmYears.age()+3,month:11,day:28,minutes:720};
    const rooms={
      'briar-cabin':{beth:'briar-beth',jerry:'briar-jerry',chris:'briar-chris'},
      'bodega-house':{eileen:'eileen',jim:'jim'},grandma:{helen:'grandma'},
      'neighbor-scott':{scott:'neighbor-scott',sheila:'neighbor-sheila'},
      'beijing-home':{'mei-mother':'history:mother','mei-father':'history:father'},
      'hyderabad-home':{satish:'history:satish',roopa:'history:roopa'}
    };
    for(const [place,keys] of Object.entries(rooms)){
      const when=place==='bodega-house'?{...t,year:t.year-3}:t;
      const locals=FarmElsewhere.locals(place,when);
      for(const [id,key] of Object.entries(keys)){
        const actor=locals.find(p=>p.id===key||p.id==='past:'+key);
        if(actor)actors.set(id,actor);
      }
    }
    return id=>{
      const info=profile(id);
      if(!info)return;
      if(info.portraitLook){
        const sex=info.portraitSex||'Female';
        return {sex,appearance:{...AvatarMaker.preset(5,sex),hat:0,glasses:0,background:'#b0c1c6',...info.portraitLook}};
      }
      let p=actors.get(id);
      if(!p&&Object.hasOwn(FarmLife.names,id)){
        p=FarmLife.role===id?FarmLife.profile:FarmLife.storyActor(id);
      }
      p??=FarmSixGuests.look(id,true);
      if(id==='jing')p=FarmJing.person(t);
      if(id==='kite')p={appearance:FarmPeople.appearance(id,t)};
      if(['jarrod','brian','judy'].includes(id))p={appearance:cast.look(id)};
      // His album photo is from December 2026, even when visiting a later year.
      if(id==='hayes')p={age:0,appearance:{...AvatarMaker.namedPreset('hayes','Male'),swaddled:true}};
      if(!p&&AvatarMaker.namedPresets.some(q=>q.id===id))
        p={appearance:AvatarMaker.namedPreset(id,profile(id).portraitSex||(['jason','mark','scott'].includes(id)?'Male':'Female'))};
      if(!p){
        const sex=profile(id).portraitSex||(['jeff-keller','stephen','mullis'].includes(id)?'Male':'Female');
        p={appearance:AvatarMaker.preset(FarmPeople.facesIds.indexOf(id)%8,sex)};
      }
      return p;
    };
  }
  function portraits(){
    const photos=new Map(),actor=castForInvites();
    function picture(id){
      if(id===archive)return null;
      const p0=profile(id);
      if(p0.portraitMissing){
        const c=document.createElement('canvas');c.width=c.height=48;
        const d=c.getContext('2d');d.fillStyle='#dbe5ed';d.fillRect(0,0,48,48);
        d.fillStyle='#91a4b2';d.beginPath();d.arc(24,16,8,0,Math.PI*2);d.fill();
        d.beginPath();d.ellipse(24,38,15,11,0,0,Math.PI*2);d.fill();return c.toDataURL();
      }
      const album=FarmAlbumPortraits.image(id);
      if(album)return album;
      if(id==='yhwh'){
        const c=document.createElement('canvas');c.width=c.height=48;
        // Build height into the same still smoke, leaving sky around the tips.
        const d=c.getContext('2d');
        d.translate(24,24);d.scale(1,1.5);
        FarmWeather.drawCloud(d,0,0,46,0,true);
        d.globalCompositeOperation='source-atop';
        d.fillStyle='rgba(0,0,0,.22)';d.fillRect(-24,-16,48,32);
        return c.toDataURL();
      }
      const p=actor(id);
      return AvatarMaker.image(p.appearance,'portrait',p.avatar,p.age);
    }
    return id=>{
      if(id===archive)return FarmSunrise.image();
      // GPT's phone profile uses the app logo. The RPG keeps its own sprite sheet.
      if(id==='gpt')return '<img class="faces-wobot" alt="" src="art/project-wobot.png">';
      if(!photos.has(id))photos.set(id,picture(id));
      return '<img alt="" src="'+photos.get(id)+'">';
    };
  }
  function cover(canvas,id){
    if(id==='ramya'||id==='jason'){
      // The LD cover is a miniature man page.
      canvas.width=522;canvas.height=162;
      const d=canvas.getContext('2d');
      d.fillStyle='#2c3235';d.fillRect(0,0,522,162);
      d.font='bold 12px monospace';
      const line=(x,y,s,color='#f3f2e9')=>{d.fillStyle=color;d.fillText(s,x,y);};
      line(9,17,'LD.SO(8)');line(170,17,"Linux Programmer’s Manual");line(455,17,'LD.SO(8)');
      line(9,41,'NAME','#8cbed8');
      line(35,57,'ld.so, ld-linux.so - dynamic linker/loader');
      line(9,81,'SYNOPSIS','#8cbed8');
      line(35,97,'/lib/ld-linux.so.* [OPTIONS] [PROGRAM [ARGUMENTS]]');
      line(9,121,'DESCRIPTION','#8cbed8');
      line(190,139,'Find and load shared objects, then');
      line(190,154,'prepare the program to run.');
      return;
    }
    const a=FarmPlacesArt.kit(canvas),{r,e,w,h}=a;
    if(profile(id).headline&&id!=='robert-young'){
      r(0,0,w,h,'#bed4d3');r(0,0,120,h,'#d9e6e6');e(34,27,75,76,'#9eb4b7');
      return;
    }
    if(id==='robert-young'){
      // A ripple of clouds like the cover above his profile photograph.
      a.fade(0,h,['#ded9cf','#b9c6d1','#849db4','#54718e','#395c79']);
      for(let j=0;j<10;j++)for(let x=-8;x<w+12;x+=3){
        const y=4*j+Math.round(3*Math.sin(x*.069-j*.43)+4*Math.cos(x*.047+j*.29)+x*.036);
        e(x,y,3+FarmArt.noise(x,j)%8,1+j%3,'#29466742');
        e(x,y-2,4+FarmArt.noise(j,x)%9,1+j%2,j%3?'#fffdf0be':'#e6eceeb0');
      }
      return;
    }
    const sky=['gpt','yhwh','luna'].includes(id);
    a.horizon(34,sky);
    const coast=['bodega','wilmington','christchurch','rockyriver','newyork'].includes(profile(id).home?.city);
    r(0,34,w,h-34,coast?'#4898b3':sky?'#4a5481':'#77a65a');
    if(coast){
      for(let i=0;i<65;i++)r(FarmArt.noise(i,3)%w,35+i%18,i%9+2,1,'#dceef1a6');
      a.f([[133,40],[153,40],[149,44],[138,44]],'#214862');
      a.f([[142,23],[142,39],[132,39]],'#fff7da');r(143,22,1,18,'#574535');
    }else{
      for(let x=-6;x<w;x+=34)a.stamp('tree',x,53+(x*13%7),1);
      a.lane(43,52,148,48,4);a.flowers(92,51,6);
    }
    if(sky)for(let i=0;i<13;i++)e(3+13*i,3+FarmArt.noise(9,i)%27,1,1,'#fffbc6');
  }
  // The two LD profile cards are drawn locally, just like the album covers.
  function cardArt(canvas,kind){
    canvas.width=144;canvas.height=80;
    const {r,e,f,line}=FarmPlacesArt.kit(canvas),{noise}=FarmArt;
    if(kind==='github'){
      const paper='#f7f5ef',ink='#030305',gold='#eea128';
      r(0,0,144,80,ink);
      for(const side of [-1,1]){
        const x=72+side*39;
        e(x,58,6,4,'#70ac31');e(x+side*4,56,3,3,'#a4cb43');e(x-side*2,55,3,3,'#93cc38');
        e(72+side*16,-3,8,18,paper);
        const a=pts=>pts.map(([u,v])=>[72+side*u,v]);
        f(a([[34,56],[24,56],[-18,73],[-12,81],[34,68],[36,63]]),ink);
        f(a([[31,58],[25,58],[-16,74],[-12,80],[32,68],[34,63]]),'#e8791c');
        line(x-side*8,59,x-side*14,60,'#ffbb46',2);
      }
      e(72,27,24,21,ink);e(72,27,23,20,gold);
      e(72,38,26,19,paper);r(50,19,44,6,gold);
      for(const x of [69,75])e(x,55,2,5,paper);
      e(59,39,7,9,ink);e(72,49,3,2,ink);
      line(66,25,96,46,ink,3);e(85,38,10,8,ink);r(77,31,17,5,ink);
      r(48,24,48,4,ink);r(51,25,44,2,gold);
      f([[46,26],[37,31],[33,37],[35,39],[40,38],[46,31],[44,41],[47,43],[50,41],[49,32]],gold);
      e(47,27,5,5,ink);e(47,27,4,4,gold);
    }else{
      // Copper traces below a clay tablet, with impressed wedge strokes.
      r(0,0,144,80,'#101d19');
      for(let i=0;i<14;i++){
        const y=6*i,x=8+noise(i,2)%120;
        line(0,y,x,y,'#55432a');line(x,y,x+12,y-12,'#55432a');
        line(x+12,y-12,144,y-12,'#55432a');e(x,y,2,2,'#956437');r(x,y,1,1,'#19211e');
      }
      for(let i=0;i<6;i++)r(4+i*4,22,2,32,'#bd8f58');
      r(1,26,26,24,'#090e0d');r(2,27,24,20,'#202829');e(6,31,1,1,'#c69b68');
      const clay=(dx,dy,color)=>f([[23,66],[57,12],[68,6],[113,0],[123,8],[119,21],[91,66],[81,72],[36,77],[26,74]].map(([x,y])=>[x+dx,y+dy]),color);
      clay(6,6,'#080c09');clay(2,4,'#66351f');clay(-2,-1,'#f4ba7d');clay(0,0,'#b87541');
      for(let j=0;j<6;j++){
        const left=62-j*5,top=15+j*9;
        line(left-3,top+6,left+49,top,'#94512c');
        for(let i=0;i<10;i++){
          const x=left+i*5+noise(i,j,4)%2,y=top-Math.floor(i/2);
          const wedge=[[[0,0],[4,0],[-1,5]],[[0,0],[0,4],[5,1]],[[0,1],[4,2],[0,4]],[[-1,0],[2,0],[1,5]]][noise(i,j)%4];
          for(const d of [1,0])f(wedge.map(([u,v])=>[x+u+d,y+v+d]),d?'#eca861':'#5d321e');
        }
      }
    }
    // Worn pigment and clay grain.
    for(let y=0;y<80;y++)for(let x=0;x<144;x++)if(noise(x,y)%7===0)r(x,y,1,1,'#00000055');
  }
  const cards={
    github:['https://github.com/notarealdeveloper','GitHub profile: notarealdeveloper',"See what I've been up to on GitHub."],
    root:['https://ld0.org/','The Root Enterprise.','Toward a pro-human AI apocalypse.']
  };
  function card(key){
    if(!Object.hasOwn(cards,key))return '';
    const [href,title,caption]=cards[key];
    return '<a data-face-link="'+key+'" href="'+href+'" target="_blank" rel="noopener noreferrer">'+
      '<canvas width="144" height="80" aria-hidden="true"></canvas><span><strong>'+esc(title)+
      ' ↗</strong>'+esc(caption)+'</span></a>';
  }
  function post(p){
    if(!p.post)return '';
    const {age,caption,notifications,time,stats}=p.post;
    const note='<div><span aria-hidden="true">in</span><div>LinkedIn · '+esc(time)+'<br>Sign-in request</div></div>';
    return '<div class="faces-post"><strong>'+esc(name(p))+'</strong><small>'+esc(p.headline)+' · '+esc(age)+
      '</small><p>'+esc(caption)+'</p><div class="faces-notes" role="img" aria-label="Four LinkedIn sign-in requests at '+
      escAttr(time)+'">'+note.repeat(notifications)+'</div><small>'+esc(stats)+'</small></div>';
  }
  function facts(id){
    const p=entry(id),groups=[];
    function group(title,lines,position=groups.length){
      const visible=lines.filter(Boolean);
      if(visible.length)groups.splice(position,0,'<section><h4>'+esc(title)+'</h4>'+visible.join('')+'</section>');
    }
    const line=(title,value)=>value?'<div class="faces-fact"><b>'+esc(title)+'</b><span>'+esc(String(value))+'</span></div>':'';
    if(p.headline){
      const paragraphs=lines=>(lines||[]).map(s=>'<div class="faces-copy">'+esc(s)+'</div>');
      // Only offer More when the rest of the passage is available.
      let index=0;
      const excerpt=(text,preview,label,key)=>{
        if(!preview||!text.startsWith(preview)||text.length===preview.length)return esc(text);
        const target='faces-'+(key||'text-'+index++);
        return esc(preview)+'<span class="faces-ellipsis">'+(/[.!?]$/.test(preview)?'':'…')+'</span>'+
          '<span id="'+target+'" hidden>'+esc(text.slice(preview.length))+'</span>'+
          '<button type="button" class="faces-more" aria-controls="'+target+'" aria-expanded="false" '+
          'data-subject="'+escAttr(label)+'" aria-label="More about '+escAttr(label)+'">More</button>';
      };
      const item=([role,org,when,description,skill,preview,link])=>'<div class="faces-position"><strong>'+esc(role)+
        '</strong>'+(org?'<div>'+esc(org)+'</div>':'')+(when?'<small>'+esc(when)+'</small>':'')+
        (description?'<p>'+excerpt(description,preview,role+' · '+org)+'</p>':'')+
        (link?card(link):'')+
        (skill?'<small>'+esc(skill)+'</small>':'')+'</div>';
      const selected=(title,rows=[],count,limit,noun)=>{
        const entries=rows.map(item);
        if(limit&&rows.length>limit){
          const extra=entries.splice(limit);
          entries.push('<details class="faces-extra"><summary><span>Show all '+rows.length+' '+noun+'</span>'+
            '<span>Show fewer '+noun+'</span></summary>'+extra.join('')+'</details>');
        }
        group(title,[count>rows.length&&'<small>'+rows.length+' of '+count+' shown</small>',...entries]);
      };
      groups.push('<div class="faces-intro">'+esc(p.headline)+'<small>'+esc(p.affiliation.join(' · '))+
        '</small><small>'+esc(p.region||p.home.place)+'</small>'+
        (p.connections?'<small>'+esc(String(p.connections))+' connections</small>':'')+
        (p.mutual?'<small>Mutual connections with Jason · '+esc(p.mutual)+'</small>':'')+'</div>');
      group('Highlights',paragraphs(p.highlights));
      group('About',[line('Pronouns',p.pronouns),line('Mobile',knownNumber(id)),
        line('Other work',!p.professionalEducation&&p.work?.filter(w=>w!==p.school).join(' · ')),
        p.about&&'<div class="faces-copy">'+excerpt(p.about,p.aboutPreview,name(p),'bio')+'</div>']);
      group('Featured',[card(p.featured)]);
      group('Activity',[p.followers&&'<small>'+p.followers+' followers</small>',...paragraphs(p.activity),post(p)]);
      if(p.services)group('Services',['<div class="faces-services">'+p.services.map(s=>'<span>'+esc(s)+'</span>').join('')+'</div>']);
      selected('Experience',p.jobs,p.jobCount,p.jobLimit,'positions');
      selected('Education',p.professionalEducation||p.education,null,p.educationLimit,'schools');
      selected('Skills',p.skills,p.skillCount,p.skillLimit,'skills');
      selected('Publications',p.publications,null,p.publicationLimit,'publications');
      selected('Courses',p.courses);
      selected('Honors & awards',p.honors,p.honorCount,p.honorLimit,'honors & awards');
      selected('Languages',p.languageProficiency);
      selected('Recommendations',p.recommendations);
      group('Volunteering',(p.volunteering||[]).map(item));
    }
    group(p.headline?'Personal':'About',[
      line('Full name',p.full||p.called&&name(p)),line('Also known as',p.aliases?.join(', ')),
      line('Former name',p.formerly&&p.first+' '+p.formerly),line('Birthday',birthday(p)),
      line('Died',date(p.died)),line(p.died?'Lived in':'Lives in',(!p.headline||p.region)&&p.home?.place),
      line('From',p.from),line('Lived in',p.lived?.join(' · ')),line('Status',p.status),line('Phone',id===archive||p.headline?'':id==='luna'?'Mommy’s number':knownNumber(id)),
      line('Interests',[...p.interests||[],p.study?.interest].filter(Boolean).join(', ')),
      line('Gender',p.gender),line('Speaks',p.languages?.join(', ')),
      line('Personality',p.personality),line('Website',p.site),line('Instagram',p.instagram&&'@'+p.instagram)
    ]);
    if(p.professionalEducation){
      const schools=p.education.filter(([school])=>!p.professionalEducation.some(([college])=>school.startsWith(college)));
      group('School years',[
        ...schools.map(([title,year])=>'<div>'+esc(title)+(year?' · '+date(year):'')+'</div>'),
        line(p.study.school,p.study.major),line('Work',p.work.join(' · '))
      ]);
    }
    if(!p.headline){
      const timeline=([title,from,to],estimated=false)=>{
        const dates=[date(from),date(to)].filter(Boolean).join(' – ');
        return '<div class="faces-entry">'+esc(title)+(dates?'<small>'+esc((estimated?'Approx. ':'')+dates)+'</small>':'')+'</div>';
      };
      const schools=new Map((p.education||[]).map(row=>[row[0],row]));
      for(const school of [p.highSchool,p.school])if(school&&!schools.has(school))schools.set(school,[school]);
      const s=p.study;
      if(s?.school)schools.set(s.school,[s.school,s.start,s.end]);
      const classes=[];
      for(const [school,row] of schools){
        classes.push(timeline(row,s?.school===school&&s.estimated));
        if(s?.school===school)classes.push(line('Major',s.major));
      }
      if(p.major&&p.major!==s?.major)classes.push(line('Major',p.major));
      group('Education',[...classes,line('Cohort',p.cohort)]);
      group('Profile affiliation',(p.affiliation||[]).map(a=>timeline([a])));
      group('Work',[...(p.work||[]).map(w=>timeline([w])),...(p.jobs||[]).map(job=>timeline(job))]);
    }
    const links=[];
    const link=(role,other,since)=>{
      if(!other)return;
      if(!valid(other)){links.push(line(role,other));return;}
      links.push('<button type="button" data-person="'+escAttr(other)+'"><b>'+esc(role)+'</b><span>'+
        esc(label(other))+(since?'<small>Since '+esc(date(since))+'</small>':'')+'</span><i aria-hidden="true">›</i></button>');
    };
    link('Spouse',p.spouse);
    for(const spouse of p.spouses||[])link('Married to',spouse.id,spouse.since);
    for(const k of p.partners||[])link('Partner',k);
    for(const k of p.livesWith||[])link('Lives with',k);
    for(const k of p.former||[])link('Former spouse',k);
    for(const m of p.marriages||[])link((m.order===1?'First':m.order===3?'Third':'')+' marriage'+(m.longest?' · longest':''),m.id);
    // A named relationship on this card takes precedence over an inferred child row.
    const children=ids.filter(k=>profile(k).parents?.includes(id)&&!p.livesWith?.includes(k));
    if(p.parentRole)for(const k of children)link(p.parentRole,k);
    for(const k of p.parents||[])link('Parent',k);
    if(!p.parentRole)for(const k of children)link('Child',k);
    // Keep both marriages in view ahead of long work histories.
    const position=p.spouses?0:groups.length;
    group('Family',[line('Married',date(p.married)),...links,line('Relatives',p.relatives?.join(', ')),line('Pets',p.pets?.join(', '))],position);
    return groups.join('');
  }
  function open(first,switching=false){
    if(switching&&!FarmSixChurch.admin())return;
    const image=portraits(),stack=[];
    const title=switching?'Switch':'Faces';
    const shell=FarmPage.show(title,'<div class="faces-app"></div>',[],'faces').querySelector('.faces-app');
    // The 2017 page is a second profile for the same person.
    const groups=pages().map(group=>switching?group.filter(id=>id!==archive):group),all=groups.flat();
    const current=FarmSixChurch.form()||FarmLife.role;
    function play(id){
      if(!shell.isConnected||!FarmSixChurch.admin()||!ids.includes(id))return;
      if(id===current)return closeModal();
      FarmSixChurch.selectForm(id);
    }
    const index=new Map(all.map(id=>{
      const p=entry(id);
      const keys=[id==='yhwh'?'Yahweh':null,id===archive?'2017 old dead skull doot trumpet Mr Skeleton Mr Skelton eclipse':null,name(p),short(p),p.full,p.native,p.formerly,p.aliases,p.from,p.home?.place,p.school,p.affiliation,
        id==='katharine'?'Catherine Katherine':null,p.lived,p.highSchool,p.education,p.study?.school,p.study?.major,p.major,p.interests,p.work,p.jobs,p.pets,p.headline,
        p.searchNames,p.region,p.services,p.volunteering,p.skills,p.honors,p.about,p.professionalEducation,
        p.publications,p.courses,p.languageProficiency,p.recommendations,p.post?.caption,cards[p.featured]];
      return [id,norm(keys.flat(2).filter(Boolean).join(' '))];
    }));
    let query='',selected='',page=0;
    // Restore expanded passages before the scroll position when returning from a family link.
    const remember=()=>stack.push({id:selected,top:shell.scrollTop,page,query,
      expanded:[...shell.querySelectorAll('.faces-more[aria-expanded=true]')].map(b=>b.getAttribute('aria-controls')),
      lists:[...shell.querySelectorAll('.faces-extra')].map(d=>d.open)});
    function previous(){
      const prior=stack.pop();
      if(!prior)return false;
      const from=selected;
      page=prior.page;query=prior.query;
      if(prior.id){
        detail(prior.id);
        for(const b of shell.querySelectorAll('.faces-more')){
          if(prior.expanded.includes(b.getAttribute('aria-controls')))b.click();
        }
        shell.querySelectorAll('.faces-extra').forEach((d,i)=>d.open=!!prior.lists[i]);
      }else grid();
      shell.scrollTop=prior.top;
      shell.querySelector(from?'[data-person="'+from+'"]':'[data-face-page="'+page+'"]')?.focus({preventScroll:true});
      return true;
    }
    // The 2017 profile intercepts its own arrow for articles and songs.
    // Route device Back there first, then retrace profiles and page tabs.
    FarmNavigation.onBack(()=>back()||previous(),shell);
    const grid=()=>{
      selected='';
      shell.innerHTML='<div class="faces-search"><input type="search" aria-label="Find a face" autocomplete="off" placeholder="Name, place or school"></div>'+
        '<div class="faces-pages" role="group" aria-label="'+title+' pages">'+['Primary','Secondary','Tertiary'].map((tier,i)=>
          '<button type="button" data-face-page="'+i+'" aria-pressed="'+String(page===i)+'">'+tier+'</button>').join('')+
        '</div>'+(switching?'<div class="faces-playing"><span>Playing as <strong>'+esc(label(current))+'</strong></span>'+
          (current!==FarmLife.role?'<button type="button" data-switch-self>Return to myself</button>':'')+'</div>':'')+
        '<div class="faces-list"></div>';
      const reset=shell.querySelector('[data-switch-self]');
      if(reset)reset.onclick=()=>play(FarmLife.role);
      const field=shell.querySelector('input'),list=shell.querySelector('.faces-list');
      field.value=query;
      const filter=()=>{
        query=field.value;
        const words=norm(query).split(/\s+/);
        const matched=(norm(query)?all:groups[page]).filter(id=>words.every(w=>index.get(id).includes(w)));
        shell.querySelectorAll('[data-face-page]').forEach((b,i)=>b.setAttribute('aria-pressed',String(!norm(query)&&page===i)));
        list.classList.toggle('faces-primary',page===0&&!norm(query));
        list.innerHTML=matched.map(id=>{
          const action=switching?' aria-label="'+escAttr((id===current?'Playing as ':'Switch to ')+label(id))+'"'+
            (id===current?' aria-current="true"':''):'';
          const era=switching?'':id===archive?'<small>2017</small>':id==='jason'?'<small>Now</small>':'';
          return '<button type="button" data-person="'+escAttr(id)+'"'+action+'>'+image(id)+
            '<span>'+esc(label(id))+'</span>'+era+'</button>';
        }).join('')||'<div role="status">No matches. Try a different name.</div>';
      };
      field.oninput=filter;
      shell.querySelectorAll('[data-face-page]').forEach((b,i)=>b.onclick=()=>{
        if(i===page&&!query)return;
        remember();
        page=i;query='';field.value='';filter();shell.scrollTop=0;
      });filter();
    };
    function detail(id){
      selected=id;
      const p=entry(id);
      const portrait=id==='jason'?'<img alt="Jason asleep beside a newborn" src="'+FarmAlbumPortraits.image('jason-now')+'">':image(id);
      shell.innerHTML='<nav><button type="button" data-faces-back>‹ Back</button>'+
        '<button type="button" data-faces-all>All faces</button></nav>'+
        '<article data-profile="'+escAttr(id)+'"><div class="faces-banner"><canvas width="174" height="54" aria-hidden="true"></canvas>'+
        portrait+'<h3>'+esc(label(id))+'</h3>'+(p.native?'<div lang="zh">'+esc(p.native)+'</div>':'')+
        '</div>'+facts(id)+'</article>';
      const profilePage=shell.querySelector('article');
      if(id===archive)FarmSunrise.mount(shell,profilePage);
      else{
        cover(shell.querySelector('canvas'),id);
        for(const a of profilePage.querySelectorAll('[data-face-link]')){
          const key=a.dataset.faceLink;
          cardArt(a.querySelector('canvas'),key);
          if(window.AncestralGPT?.openFaceLink)a.onclick=e=>{
            e.preventDefault();AncestralGPT.openFaceLink(key);
          };
        }
        if(id==='jason')FarmSunrise.current(profilePage);
        if(FarmSixChurch.admin()){
          const button=document.createElement('button');
          const target=id===current?FarmLife.role:id;
          button.type='button';button.dataset.switchTo=target;
          button.textContent=target===current?'Playing as '+label(id):
            target===FarmLife.role?'Return to myself':'Switch to '+label(id);
          button.disabled=target===current;
          button.onclick=()=>play(target);
          profilePage.querySelector(p.headline?'.faces-intro':'.faces-banner').append(button);
        }
      }
      if(id==='robert-young'){
        const intro=profilePage.querySelector('.faces-intro');
        FarmRobert.visit(intro);
        // Anyone can read the professional profile. A previous local card
        // can still provide the owner's personal copy of the portrait.
        const pages=privateView()?FarmCards.privatePages(id):[];
        if(pages.length){
          const source=document.createElement('span');
          source.className='faces-source-portrait';
          source.style.backgroundImage='url("'+pages[0]+'")';
          profilePage.querySelector('.faces-banner img').replaceWith(source);
        }
        FarmRobert.album(intro,pages);
        if(privateView()&&FarmSixChurch.admin()&&!knownNumber(id)){
          FarmInvites.localPhone(profilePage,label(id),number=>{
            if(!privateView()||!FarmSixChurch.admin()||knownNumber(id))return;
            const row=document.createElement('div');
            row.className='faces-fact';
            const caption=document.createElement('b'),value=document.createElement('span');
            caption.textContent='In your contacts';value.textContent=number;
            row.append(caption,value);
            profilePage.querySelector('.faces-fact').after(row);
          });
        }
      }
      const campus=window.FarmAlumni?.canVisit(id)?()=>FarmAlumni.visit(id):
        FarmSpaceTime.allowed()&&window.FarmSpaceTime?.school&&['jason','jarrod','mei','ramya','judy','susie','brian','mullis','sheila','jeff-keller','pearson'].includes(id)?
        ()=>FarmSpaceTime.school(id):null;
      if(campus){
        const go=document.createElement('button');
        go.textContent='Visit campus';go.type='button';go.onclick=campus;
        shell.querySelector('article').append(go);
      }
      shell.querySelector('[data-faces-back]').onclick=()=>{
        if(!previous()&&!FarmNavigation.pop())closeModal();
      };
      shell.querySelector('[data-faces-all]').onclick=()=>{remember();query='';page=0;grid();shell.scrollTop=0;};
    }
    shell.onclick=e=>{
      const more=e.target.closest('.faces-more');
      if(more){
        const rest=more.previousElementSibling,expand=rest.hidden;
        rest.hidden=!expand;
        rest.previousElementSibling.hidden=expand;
        more.setAttribute('aria-expanded',String(expand));
        more.setAttribute('aria-label',(expand?'Less':'More')+' about '+more.dataset.subject);
        more.textContent=expand?'Less':'More';
        if(!expand)more.scrollIntoView({block:'nearest'});
        return;
      }
      const id=e.target.closest('[data-person]')?.dataset.person;
      if(!valid(id)||id===selected)return;
      if(switching)return play(id);
      remember();
      detail(id);shell.scrollTop=0;
      shell.querySelector('[data-faces-back]').focus({preventScroll:true});
    };
    // Only record the grid if the player actually saw it. A profile linked
    // from Space Time or a conversation goes straight back to that source.
    if(valid(first))detail(first);else grid();
  }
  function back(){
    const b=modal.open&&modal.querySelector('[data-faces-back]');
    if(!b)return false;
    b.click();return true;
  }
  FarmLife.register({faces:open,switch:()=>open(null,true)});
  return {open,back,portraits,pages,castForInvites,ids};
})();
