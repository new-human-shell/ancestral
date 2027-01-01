/* A walk through a family album. The garden is a memorial in the game.
   It makes no claim about a burial site or the dates of a tenancy. */
'use strict';
window.FarmBodega=(()=>{
  const art=FarmBodegaArt, has=id=>id==='bodega-bay'||id==='bodega-house';
  const visit=()=>FarmGame.visitPlace('bodega-bay');
  const date=t=>Number.isInteger(t)?t:FarmDogs.day(t);
  const memorial=(t=FarmDay.time())=>date(t)>=FarmPeople.profile('jim').died;
  // Use the same reference-based looks in the album and walking sprites.
  // The 2014 photo is too small to establish finer details with certainty.
  const jim=age=>({...FarmAlbumPortraits.appearance('jim'),visualAge:age,
    hairColor:age<60?'#9b948a':'#e4e3de'});
  const eileen=()=>FarmAlbumPortraits.appearance('eileen');
  const oxfordDay=20140928;
  let frames;
  const gallery=()=>frames??=art.pictures(jim(FarmPeople.age('jim',oxfordDay)),eileen());
  function locals(id,t,local){
    if(id!=='bodega-house')return [];
    const age=FarmPeople.age('jim',t);
    if(age<45)return [];
    const people=[{...local('eileen','Eileen',65,'Female',5,eileen()),bodega:id}];
    if(!memorial(t))people.push({...local('jim','Jim',age,'Male',5,jim(age)),bodega:id});
    return people;
  }
  const rect=(x,y,w,h)=>({x,y,w,h});
  const block=(key,...r)=>({key,...rect(...r)});
  const look=(id,label,x,y,...r)=>({kind:'look',bodega:true,id,label,x,y,hitbox:rect(...r)});
  const door=(id,label,to,x,y,arrival,...r)=>({kind:'portal',id,label,to,x,y,dir:id==='exit'?'down':'up',arrival,hitbox:rect(...r)});
  const stored=(key,fallback)=>FarmElsewhere.ui.get(key,fallback);
  const allFlowers=()=>stored('jimFlowers',[]);
  const pressings=t=>allFlowers().filter(v=>v.day<=date(t)).sort((a,b)=>a.day-b.day);
  function make(id,t){
    if(id==='bodega-house'){
      const spawn={x:150,y:167};
      return {name:'Eileen’s house · Bodega Bay',w:300,h:216,bounds:rect(13,78,274,126),spawn,
        seats:[95,204].map(x=>({x,y:129,face:'down',fixed:true})),spots:{},
        blocks:[block('left',18,72,67,30),block('right',216,72,67,30),block('desk',15,145,68,30),block('table',217,143,68,32)],
        targets:[door('exit','Back to the bay','bodega-bay',150,197,spawn,115,186,70,20),
          look('oxford-photo','The photograph on the left',51,109,18,10,67,92),
          look('family-photo','Jim and Eileen',249,109,216,10,67,92),
          look('visual-insight','Eileen’s drawing board',49,182,14,105,70,71),
          look('bodega-window','Look out the window',150,84,99,9,102,66),
          look('bodega-album','The family album',250,181,217,132,68,44)],
        paint:art.interior(gallery(),t.night)};
    }
    const spawn={x:210,y:191},after=memorial(t);
    // The bench and the later headstone occupy the same spot in different years.
    const east=window.FarmMaterials?.prop(after?'marble':'bench',331,135,
      {block:'east',w:after?41:49,h:after?35:23,label:after?'Headstone':'Garden bench'})!==false;
    const west=window.FarmMaterials?.prop('bench',86,215,{block:'bench',w:49,h:23})!==false;
    const blocks=[block('house',23,83,122,41),block('cypress',365,94,15,15),
      block('cypress',380,94,21,22),block('bed',295,193,66,24)];
    if(east)blocks.push(block('east',309,121,44,14));
    if(west)blocks.push(block('bench',62,197,48,18));
    const targets=[door('exit','Family album · back to Briarwood','briarwood',210,242,spawn,180,235,60,23),
      door('bodega-house','Eileen’s house','bodega-house',84,130,{x:84,y:148},16,22,138,103),
      look('bodega-view','Look out over the bay',210,114,179,87,62,22),
      look('jim-flowers','The cutting bed',328,223,292,170,72,48)];
    if(east)targets.push(look(after?'jim-grave':'jim-bench',after?'Jim’s grave':'The garden bench',331,141,306,101,50,36));
    else if(after)targets.push(look('jim-grave','Flowers for Jim',331,141,306,116,50,20));
    if(west)targets.push(look('west-bench','Sit down for a while',86,221,62,192,48,23));
    const foliage=FarmFieldArt.trip('bodega',420,264,blocks);
    const exterior=art.exterior(t.night,after,()=>pressings(t).at(-1)?.kind,{east,west});
    return {name:'Bodega Bay · California',w:420,h:264,bounds:rect(9,108,403,146),spawn,seats:[],spots:{},
      blocks,targets,paint(d,p,tick){exterior(d,p,tick);foliage(d);}};
  }
  const leave=['Step away',()=>closeModal(),'leave'];
  function plate(title,height,description,copy,choices,paint,note=''){
    const {canvas,text,fine,show}=FarmPage;
    const root=show(title,canvas(168,height,description)+(note?fine(note):'')+text(copy),[...choices,leave],'bodega');
    paint(FarmPlacesArt.kit(root.querySelector('canvas')));
  }
  const oxfordCaption='For those interested, this is a wonderful old tavern in Oxford, UK (I was interested only in the historical aspects...of course...)';
  function portrait(key,t){
    const family=['Jim and Eileen',()=>portrait('family',t),'family'];
    const chart=['Look at the family tree',()=>portrait('chart',t),'tree'];
    const oxford=['See the Oxford photograph',()=>portrait('oxford',t),'oxford'];
    const pages={
      family:['By the water','Jim and Eileen at the coast','Jim was a cell biologist. He grew up in Rankin, Pennsylvania. Eileen grew up on the other side of the country, in Monterey.',[chart,oxford]],
      chart:['Eileen’s drawing board','A family tree drawn in ink','Helen was Jim’s first wife. Their daughter Susie is Jason’s mother. Eileen was Jim’s third wife, and the one he was married to the longest.',[family,oxford]],
      oxford:['Oxford, UK','Jim outside an old tavern in Oxford','“'+oxfordCaption+'”',[family,chart],'Jim · September 28, 2014']
    };
    const [title,alt,copy,choices,note]=pages[key];
    plate(title,104,alt,copy,choices,a=>a.d.drawImage(gallery()[key],0,0),note);
  }
  function meet(person,t){
    const talk=(line,...options)=>FarmPage.show(person.name,'<div class="life-speaker">'+avatar(person,'life-portrait')+'<div>'+FarmPage.text(line)+'</div></div>',[...options,leave],'talk');
    if(person.id==='past:jim'){
      talk('Jim grew up in Rankin, Pennsylvania. Here by the bay I get to sit with him and hear about his work in cell biology.',
        ['Look at the family album together',()=>portrait('family',t),'family'],
        date(t)>=oxfordDay&&['Ask about the tavern',()=>portrait('oxford',t),'oxford']);
      return;
    }
    const work=()=>talk('Eileen is a writer and visual facilitator. While people talk, she draws what they mean so everyone in the room can see how the pieces fit.',
      ['Where did you learn to do that?',()=>talk('Eileen studied at Sonoma State. She worked at the Institute for the Future and founded Visual Insight.',
        ['Can I see what you’re working on?',()=>portrait('chart',t),'tree']),'school']);
    talk('I ask Eileen if she grew up here. She points south along the coast. Monterey, a few hours down the road.',
      ['What are you drawing?',work,'work'],['Can you show me the photos of Jim?',()=>portrait('family',t),'family']);
  }
  const stems={poppy:'California poppy',daisy:'White daisy',lupine:'Lupine',rosemary:'Rosemary'};
  const names={...stems,sunflower:'Sunflower from home'};
  function book(t,i=pressings(t).length-1){
    const entries=pressings(t),v=entries[i];
    const choices=[['The photograph from Oxford',()=>portrait('oxford',t),'oxford']];
    if(i>0)choices.push(['Previous flower',()=>book(t,i-1),'previous']);
    if(i<entries.length-1)choices.push(['Next flower',()=>book(t,i+1),'next']);
    if(!v)return portrait('family',t);
    const d=String(v.day),stamp=d.slice(0,4)+' · '+d.slice(4,6)+' · '+d.slice(6);
    plate('For Jim',71,'A flower pressed into the family album',names[v.kind],choices,a=>art.garden(a,v.kind),stamp);
  }
  function pick(t,atStone){
    const choices=memorial(t)?Object.entries(stems).map(([kind,name])=>[name,()=>{
      if(atStone)return grave(t,kind);
      FarmElsewhere.ui.put('jimCut',{day:date(t),age:FarmYears.age(),kind});
      closeModal();FarmGame.walkTo({kind:'look',id:'jim-grave'});
    },kind]):[];
    plate('The cutting bed',54,'Poppy, daisy, lupine and rosemary',choices.length?'Choose a stem to leave for Jim.':'The rosemary smells strongest when I rub a sprig between my fingers.',choices,a=>art.garden(a));
  }
  function grave(t,kind){
    if(!memorial(t))return view(t);
    const day=date(t),age=FarmYears.age(),sameDay=v=>v?.day===day&&v.age===age;
    const entries=pressings(t),last=entries.at(-1),cut=stored('jimCut');
    if(!kind&&sameDay(cut))kind=cut.kind;
    const seen=k=>entries.some(v=>sameDay(v)&&v.kind===k);
    function place(){
      const changes={elsewhere:{...FarmLife.get('elsewhere',{}),jimCut:null}};
      if(!seen(kind)){
        if(kind==='sunflower'){
          const yard=FarmLife.get('yard',{});
          if(!(yard.stuff?.sunflower>0))return grave(t);
          changes.yard={...yard,stuff:{...yard.stuff,sunflower:yard.stuff.sunflower-1}};
        }
        changes.elsewhere.jimFlowers=[...allFlowers(),{day,age,kind}];
      }
      if(!FarmLife.merge(changes))return;
      const index=pressings(t).findIndex(v=>sameDay(v)&&v.kind===kind);
      plate('For Jim',104,'A flower at Jim’s stone','I lay the stem against the stone. I press another between the pages of the album.',
        [['Open the album here',()=>book(t,index),'book']],a=>art.dedication(a,kind,t.night));
    }
    const choices=[[kind?'Another flower':'Choose a flower',()=>pick(t,true),'pick']];
    if(kind)choices.unshift(['Leave it for Jim',place,'place']);
    if(!kind&&last)choices.push(['See the pressed flowers',()=>book(t),'book']);
    if(!kind&&!seen('sunflower')&&FarmLife.get('yard',{}).stuff?.sunflower>0)choices.push(['Bring a sunflower from home',()=>grave(t,'sunflower'),'sunflower']);
    const copy=kind?names[kind]+'. I turn it to face the water.':last?'The last stem I left is still here.':'In the family album I picture a garden for Jim, just up the path from the house. From here I can see all the way across the bay.';
    plate('Jim’s grave',104,'Jim’s memorial overlooking the bay',copy,choices,a=>art.dedication(a,kind||last?.kind,t.night),'July 27, 1933 – September 11, 2024');
  }
  function view(t){
    plate('Bodega Bay',90,'The bay from the garden','A walk through the family album. Eileen’s house is just to the left.',
      [['Look through the album',()=>book(t),'book']],a=>art.bay(a,t.night));
  }
  function use(target,t){
    switch(target.id){
      case 'oxford-photo':return portrait('oxford',t);
      case 'family-photo':return portrait('family',t);
      case 'visual-insight':return portrait('chart',t);
      case 'bodega-album':return book(t);
      case 'jim-grave':return grave(t);
      case 'jim-flowers':return pick(t,false);
      default:return view(t);
    }
  }
  return {has,visit,memorial,make,locals,meet,use};
})();
