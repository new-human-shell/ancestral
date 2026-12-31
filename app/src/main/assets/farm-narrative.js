/* Scene tests use the same dated maps as the cartridge. Their coordinates
   are references for navigation, never changes to a save or live clock. */
'use strict';
window.FarmNarrative=(()=>{
  const groups=['1 · Opening','2 · Roland Grise','3 · Hoggard','4 · Reunion','5 · College','6 · The Nameless'];
  // [chapter, year, place, subplace, task, map index, point index]
  const rowspec={
    opening:['1.1','Dec 2026','Wilmington','Jarrod’s house · bedroom','Talk',0,1],
    calls:['1.2','Dec 2026','Wilmington','Jarrod’s house · bedroom','Phone calls',0,1],
    visit:['1.3','Dec 2026','Wilmington','Jarrod’s house · bedroom','Uncle Jarrod',0,1],
    shop:['1.4','18 Dec 2026','Wilmington','Independence Mall · Les Bien','Shop',null,null],
    portal:['1.5','18 Dec 2026 → Oct 2000','Wilmington','Jarrod’s house · window','Portal',0,2],
    school:['2.1','Oct 2000','Wilmington','Roland Grise Middle School','Walk',1,9],
    yard:['2.2','Oct 2000','Wilmington','Roland Grise · courtyard','Football',1,2],
    officer:['2.3','Oct 2000','Wilmington','Roland Grise · campus gate','Campus Officer',1,8],
    concert:['2.4','Mar 2001','Wilmington','Roland Grise · auditorium','Mock trial',2,2],
    principal:['2.5','Mar 2001','Wilmington','Roland Grise · auditorium','Vice Principal',2,8],
    backstage:['2.6','Mar 2001','Wilmington','Roland Grise · backstage','Explore',2,9],
    trainer:['2.7','Mar 2001','Wilmington','Roland Grise · algebra trailer','Miss Trainer',2,9],
    high:['3.1','May 2005','Wilmington','John T. Hoggard High School','Walk',3,0],
    garden:['3.2','May 2005','Wilmington','Hoggard · horticulture','The back way',3,1],
    post:['3.3','May 2005','Wilmington','Hoggard · mail room','Letters',3,2],
    registrar:['3.4','May 2005','Wilmington','Hoggard · registrar','Registrar',3,8],
    storm:['3.5','May 2005','Wilmington','Hoggard · barrier','YHWH',3,9],
    street:['3.6','May 2005','Wilmington','Hoggard · street','Walk',3,4],
    hall:['3.7','May 2005','Wilmington','Hoggard · last bell','Long hall',4,0],
    exchange:['3.8','May 2005','Wilmington','Hoggard · exchange','Exchange',4,2],
    lastcall:['3.9','May 2005','Wilmington','Hoggard · exit','Last Call',4,4],
    final:['3.10','May 2005 → 18 Dec 2026','Wilmington','Hoggard · Last bell / mirror','The mirror · J.E.',4,5],
    home:['4.1','Dec 2026','Wilmington','Jarrod’s house · living room','Reunion',5,1],
    label:['4.2','18 / 25 Dec 2026','Wilmington','Jarrod’s house · family photo','Two Fridays',5,2],
    college:['5.1','Multiple years','Multiple college towns','The split','Choose a route'],
    board:['5.9','Multiple years','College board','Switchboard','Take a call'],
    guest:['5.10','Multiple years','College board','Eighth caller','Choose a guest'],
    center:['5.11','Multiple years','College board','Full switchboard','Answer line nine'],
    nameless:['6.1','30 Dec 2026','Wilmington · The Nameless','Line nine','Follow the caller'],
    invitation:['6.2','30 Dec 2026','Wilmington · The Nameless','Exchange','Find a day'],
    wing:['6.3','30 Dec 2026','Wilmington · The Nameless','Final arena · One-Winged Angel','Benjamin Netanyahu · Modernity']
  };
  const aliases={opening:'jarrod jared jarred covid christmas six feet apart',calls:'ramya mei phone call',
    school:'knights middle school roland grise',concert:'zero rings kitchen phone case files',trainer:'algebra torch',high:'vikings high school hoggard',
    storm:'black cloud magus yahweh',final:'modernity les bien mall december 18',label:'paradox two fridays 5:59',
    wing:'ben gvir netanyahu ben giver of yahoo one winged angel sephiroth final boss',guest:'eighth caller'};
  const mains={boone:'jason',cfcc:'jarrod',waterloo:'ramya',elac:'mei',void:'luna',echo:'gpt',rain:'yhwh'};
  // Actual map crops rather than character headshots. A date strip and
  // a tiny task mark occupy the same lower edge on every row.
  function thumbnail(meta,cache){
    return c=>{
      const {map,point,campus,student,year,task,subplace,voidScene,replay}=meta,ctx=c.getContext('2d');
      const {r,e,f,box,line,text}=FarmPlacesArt.kit(c);
      ctx.imageSmoothingEnabled=false;
      const key=voidScene?'void:'+student+':'+replay:campus?'campus:'+campus+':'+year:map!=null?'map:'+map:null;
      let area;
      if(key){
        try{
          if(!cache.has(key)){
            const world=voidScene?FarmSixVoidArt.build(student,{term:replay?3:0,at:0}):campus?FarmSixCollegeArt.build(campus,student,year):FarmSixPlaces.get(map);
            const src=document.createElement('canvas');src.width=world.w;src.height=world.h;
            world.draw(src.getContext('2d'),.3);
            cache.set(key,{world,src});
          }
          area=cache.get(key);
        }catch(e){console.warn('Narrative scene thumbnail',key,e.message);}
      }
      if(area){
        const {world,src}=area,[x,y]=world.points?.[point]||world.spawn;
        const span=campus?112:128;
        const sx=Math.max(0,Math.min(world.w-span,x-span/2)),sy=Math.max(0,Math.min(world.h-span,y-span*.72));
        ctx.drawImage(src,sx,sy,span,span,0,0,32,25);
      }else{
        r(0,0,32,25,'#213150');
        if(subplace.includes('Mall')){
          const src=document.createElement('canvas');src.width=352;src.height=216;
          FarmSixMall.shop(src.getContext('2d'));
          ctx.drawImage(src,5,22,123,108,0,0,32,25);
        }
        else if(subplace.includes('board')||subplace.includes('caller')||subplace.includes('split')){box(5,3,23,19,'#5a567c','#0d1729','#e4ca82');for(let i=0;i<6;i++)box(8+i%3*6,6+Math.floor(i/3)*7,5,5,'#b39765','#231e36');}
        else {
          // The Nameless: two rotary dials with the stone bridge between them.
          for(let i=0;i<7;i++)r((i*13+3)%32,(i*7+1)%22,1,1,'#eedda7');
          for(const x of [7,25]){e(x,14,7,7,'#302d51');e(x,14,5,5,'#17172c');e(x,14,2,2,'#514763');}
          box(13,4,6,19,'#5c3c4a','#261b34','#915948');r(7,13,18,3,'#915948');
          if(subplace==='Exchange'){box(13,10,6,9,'#872b40','#17172c','#d2bc98');r(14,11,4,3,'#b9cde0');}
          else if(subplace.startsWith('Final arena')){e(16,7,3,3,'#ffc86a');r(15,7,2,5,'#dbc6a5');}
          else if(subplace==='Reunion'){r(14,6,4,4,'#ffd59d');r(14,8,4,3,'#d08e67');}
          else {e(16,16,3,3,'#d7bd91');}
        }
      }
      // The task marker is purposely tiny, secondary to place and year.
      box(22,1,9,9,'#433956','#152033','#edd099');
      if(/phone|call(er|s?)\b|switchboard|line nine/i.test(task+' '+subplace)){r(24,3,2,4,'#ffeab3');r(25,6,4,2,'#ffeab3');}
      else if(/trial/i.test(task)){r(24,3,5,1,'#ffeab3');r(24,7,5,1,'#ffeab3');r(24,4,1,3,'#ffeab3');r(28,4,1,3,'#ffeab3');}
      else if(/officer|trainer|registrar|last call|yhwh|modernity|giver/i.test(task)){line(24,7,28,3,'#ffeab3');line(24,5,26,7,'#c98b58');}
      else if(/portal/i.test(task)){e(26,5,3,3,'#87dcc8');e(26,5,1,2,'#433956');}
      else {r(25,3,2,5,'#ffeab3');r(24,4,4,2,'#ffeab3');}
      r(0,25,32,7,'#121c30');text(16,26,year?String(year):voidScene?'VOID':'----','#ffe2a1');
    };
  }
  function open(){
    if(!FarmSpaceTime.allowed())return false;
    const cache=new Map(),list=new Map();
    function chapter(key,title,student,seq){
      let meta;
      if(student){
        const info=FarmSixCollege.recording(student,false),
          p=FarmPeople.profile(student),code='5.'+(seq+1);
        const year=info.sceneYear;
        const when=info.void?(year?year+'? · projected':'Outside calendar'):year?year+'–'+String(year+1).slice(-2)+(info.sceneEstimated?'?':''):'Year unspecified';
        meta={code,when,voidScene:info.void,replay:false,
          place:info.city||'The Void',subplace:(info.sceneSchool||info.school||'Unknown college')+
          ' · '+(info.scenePlace||'Phone booth'),task:info.name+' · '+info.part,
          campus:info.campus,student,year,point:info.scenePoint,terms:[p?.first,p?.family,p?.native,p?.aliases,p?.study?.major,info.part,title].filter(Boolean).join(' ')};
      }else{
        const [code,when,place,subplace,task,map,point]=rowspec[key]||['6.9','Undated','The Nameless',title,title];
        const year=Number(when.match(/\b(?:19|20)\d{2}\b/)?.[0])||null;
        meta={code,when,place,subplace,task,map,point,year,terms:[title,aliases[key]].filter(Boolean).join(' ')};
      }
      return {id:'story-'+key,name:meta.code+' · '+meta.task,
        hint:meta.when+' · '+meta.place+' / '+meta.subplace,
        terms:[meta.terms,meta.code,meta.when,meta.place,meta.subplace,meta.task,student].filter(Boolean).join(' '),
        section:groups[Number(meta.code.split('.')[0])-1],icon:thumbnail(meta,cache),
        visit:()=>{
          if(!FarmSpaceTime.allowed()||!FarmGame.isOpen())return;
          const search=document.querySelector('#st input[type=search]'),list=document.querySelector('#st .st-list');
          const query=search?.value||'',scroll=list?.scrollTop||0;
          FarmSixQuest.open(key,()=>{
            if(!FarmGame.isOpen()||!open())return;
            const root=modal.querySelector('#st'),field=root.querySelector('input[type=search]');
            field.value=query;field.dispatchEvent(new Event('input'));
            root.querySelector('.st-list').scrollTop=scroll;
            root.querySelector('[data-destination="story-'+key+'"]')?.focus({preventScroll:true});
          });
        }};
    }
    let sequence=0;
    // This menu is the canonical storyline, not the cartridge's extras
    // or the Faces directory. Keep the in-game guest and notes menus intact.
    for(const [,items] of FarmSixQuest.chapters)for(const [key,title] of items){
      const student=mains[key];
      if(!student&&!Object.hasOwn(rowspec,key))continue;
      list.set(key,chapter(key,title,student,student?++sequence:0));
    }
    for(const key of ['opening','street'])list.set(key,chapter(key,''));
    const rows=[...list.values()].sort((a,b)=>{
      const n=a.name.split(' · ')[0].split('.').map(Number),m=b.name.split(' · ')[0].split('.').map(Number);
      for(let i=0;i<Math.max(n.length,m.length);i++)if((n[i]||0)!==(m[i]||0))return (n[i]||0)-(m[i]||0);
      return 0;
    });
    return FarmSpaceTime.page({title:'Scene tests · saves unchanged',placeholder:'Year, place, person or chapter',rows});
  }
  return {open};
})();
