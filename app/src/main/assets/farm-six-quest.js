/* The cartridge never changes the host's clock or moves a real player.
   Progress files are independent from the disposable administrative scene tests. */
'use strict';
window.FarmSixProgress=(()=>{
  const KEY='sixFeetApartSavesV1',PREF='sixFeetApartAuto',TRACK='sixFeetApart',BOOKMARK='sixFeetApartManual';
  const copy=value=>JSON.parse(JSON.stringify(value));
  const stamp=()=>Date.now();
  const raw=()=>FarmLife.get(KEY,null);
  // The old save keys had no timestamp. Preserve them without inventing a date.
  function entries(){
    let list=raw();
    if(!Array.isArray(list)){
      list=[];
      for(const [key,kind] of [[TRACK,'checkpoint'],[BOOKMARK,'bookmark']]){
        const state=FarmLife.get(key,null);
        if(state)list.push({id:'legacy-'+kind,kind,at:null,state:copy(state),thumb:null});
      }
      if(list.length)FarmLife.merge({[KEY]:list});
    }
    return [...list].sort((a,b)=>(b.at??0)-(a.at??0));
  }
  // Walking is frequent, especially on campus. Autos mark changes to story
  // state, not every footstep; a manual save keeps the exact saved coordinates.
  function signature(state){
    const value=copy(state);delete value.xy;
    for(const book of Object.values(value.college?.books||{}))delete book.xy;
    return JSON.stringify(value);
  }
  const preference=()=>FarmLife.get(PREF,null);
  const setPreference=value=>FarmLife.merge({[PREF]:value});
  function capture(canvas){
    // Exporting a canvas painted with foreign-origin art can throw on file:
    // and native custom schemes. A uniform unpainted frame is not a preview.
    try{
      // A player can save between draws. Once a surface shows device-only
      // pixels, use the reconstructed map instead of exporting that canvas.
      if(!canvas.width||!canvas.height||canvas.sixLocalOnly)return null;
      const thumb=Object.assign(document.createElement('canvas'),{width:160,height:100}),d=thumb.getContext('2d');
      d.imageSmoothingEnabled=false;d.fillStyle='#14292b';d.fillRect(0,0,160,100);
      const scale=Math.min(160/canvas.width,100/canvas.height);
      const w=Math.max(1,Math.round(canvas.width*scale)),h=Math.max(1,Math.round(canvas.height*scale));
      const x=Math.floor((160-w)/2),y=Math.floor((100-h)/2);
      d.drawImage(canvas,x,y,w,h);
      const pixels=d.getImageData(x,y,w,h).data;
      let varied=false;
      for(let i=4;i<pixels.length;i+=4)if(pixels[i]!==pixels[0]||pixels[i+1]!==pixels[1]||pixels[i+2]!==pixels[2]){varied=true;break;}
      return varied?thumb.toDataURL('image/jpeg',.72):null;
    }catch{return null;}
  }
  function sceneInfo(state){
    const phase=({start:'Jarrod’s room',phone:'Phone calls',team:'Uncle Jarrod',mall:'Les Bien'})[state.phase];
    let name=phase||window.FarmSixStory?.places?.[state.map||0]?.[0]||'Story',sub=window.FarmSixStory?.places?.[state.map||0]?.[1]||'Dec 2026';
    let id,book,info,campus;
    if(state.atNameless){name='The Nameless';sub=['Line nine','Photo booth','Exchange','The last minute','The Nameless','After the last battle'][state.nameless?.step||0]||'After college';}
    else if(state.atCollege){
      const college=state.college||{};id=college.route||college.lead||'jason';book=college.books?.[id]||{};
      try{info=FarmSixCollege.recording(id);}catch{}
      campus=id==='mei'&&book.term>=2?'ucsb':info?.campus;
      name=college.board?'College board':info?.sceneSchool||info?.school||'College · '+id;
      sub=college.board?(college.tracks?.length||0)+' of 8 calls':college.year||info?.year||'Year '+((book.term||0)+1);
    }
    return {name,sub:String(sub),id,book,info,campus};
  }
  function schematic(state,map,position,info){
    // A clean, asset-free miniature of the actual saved map geometry. This
    // is deliberately a map diagram, not a claim to be an original screen.
    try{
      const c=Object.assign(document.createElement('canvas'),{width:160,height:100}),d=c.getContext('2d');
      const dark=state.atNameless||info.info?.void,water=info.campus==='waterloo';
      const colors=dark?['#191c32','#484569','#a5afd3']:water?['#314659','#a1c0cd','#edf8f5']:
        state.map===2?['#463b50','#a2878f','#f4d4bf']:['#294845','#77978a','#e2e9bd'];
      d.fillStyle=colors[0];d.fillRect(0,0,160,100);
      const w=map?.w||352,h=map?.h||216,zoom=Math.min(144/w,56/h);
      const left=80-w*zoom/2,top=41-h*zoom/2;
      const pt=(x,y)=>[Math.round(left+Math.max(0,Math.min(w,x))*zoom),Math.round(top+Math.max(0,Math.min(h,y))*zoom)];
      d.fillStyle=colors[1];d.fillRect(left,top,w*zoom,h*zoom);
      d.strokeStyle=colors[2];d.strokeRect(left,top,w*zoom,h*zoom);
      const points=(Array.isArray(map?.points)?map.points:[]).map(p=>Array.isArray(p)?p:[p?.x,p?.y]).filter(p=>p.length>=2&&p.every(Number.isFinite));
      // College art also exposes the real building footprints.
      for(const block of Array.isArray(map?.blocks)?map.blocks:[])if([block?.x,block?.y,block?.w,block?.h].every(Number.isFinite)){
        const [x,y]=pt(block.x,block.y);d.fillStyle=colors[0];d.fillRect(x,y,Math.max(1,block.w*zoom),Math.max(1,block.h*zoom));
      }
      d.strokeStyle=colors[2];d.beginPath();
      for(const [i,p] of points.entries()){const [x,y]=pt(...p);i?d.lineTo(x,y):d.moveTo(x,y);}
      d.stroke();
      for(const [i,p] of points.entries()){
        const [x,y]=pt(...p);d.fillStyle=state.done?.includes?.(10*(state.map||0)+i)?'#d9f7a4':colors[0];d.fillRect(x-2,y-2,4,4);
      }
      const xy=Array.isArray(position)&&position.length>=2&&position.every(Number.isFinite)?position:map?.spawn||[w/2,h/2], [x,y]=pt(...xy);
      d.fillStyle='#1b2831';d.fillRect(x-4,y-4,8,8);d.fillStyle='#ffd374';d.fillRect(x-2,y-2,4,4);
      if(state.atCollege&&state.college?.board){
        // The same nine board slots and actual recorded track flags, rather
        // than drawing an unrelated campus map underneath the board label.
        const slots=['ramya','jason','mei','yhwh',null,'luna','gpt',state.college.guest,'jarrod'];
        d.fillStyle=colors[0];d.fillRect(0,0,160,73);
        for(const [i,id] of slots.entries()){
          const x=44+25*(i%3),y=5+21*Math.floor(i/3);
          d.fillStyle=id&&state.college.tracks?.includes(id)?'#98d6ac':'#435b62';d.fillRect(x,y,21,18);
          d.fillStyle='#172b32';d.font='bold 9px monospace';d.textAlign='center';
          d.fillText(id?id.slice(0,2).toUpperCase():i===4?'?':'—',x+10,y+12);
        }
      }
      d.fillStyle='#14292b';d.fillRect(0,72,160,28);
      d.textAlign='center';d.fillStyle='#ffebbd';d.font='bold 10px monospace';d.fillText(info.name.slice(0,30),80,84,154);
      d.fillStyle='#c4dfcf';d.font='9px monospace';d.fillText(info.sub.slice(0,30),80,95,154);
      return {thumb:c.toDataURL('image/jpeg',.76),thumbKind:'diagram'};
    }catch{return {thumb:null,thumbKind:null};}
  }
  function preview(state){
    // Rebuild a preview of the saved map and position, without launching or
    // modifying the file. If image assets taint this map too, use its geometry.
    const info=sceneInfo(state);let map,position=state.xy;
    try{
      map=FarmSixPlaces.get(state.map||0);
      if(state.atNameless){
        // Coordinates correspond to the five stations in FarmSixNameless.
        // The ending's active sky requires a live story so diagram it instead.
        map={w:608,h:454,spawn:[301,404],points:[[303,373],[100,243],[507,246],[305,167],[305,65]].slice(0,(state.nameless?.step||0)+1)};
        position=state.nameless?.xy;
      }
      if(state.phase==='mall'){
        const c=Object.assign(document.createElement('canvas'),{width:352,height:216});
        FarmSixMall.shop(c.getContext('2d'));
        const thumb=capture(c);if(thumb)return {thumb,thumbKind:'scene'};
        map=null;position=null;
      }
      if(state.atCollege&&!state.college?.board&&info.info){
        if(info.info.void)map=FarmSixVoidArt.build(info.id,info.book);
        else map=FarmSixCollegeArt.build(info.campus,info.id,state.college.year||info.info.year);
        position=info.book.xy;
      }
      if(!state.atNameless&&!state.college?.board&&state.phase!=='mall'){
        const c=Object.assign(document.createElement('canvas'),{width:352,height:216}),d=c.getContext('2d');
        const xy=position||map.spawn,[x,y]=xy;
        d.translate(Math.min(0,Math.max(352-map.w,176-x)),Math.min(0,Math.max(216-map.h,108-y)));
        map.draw(d,0);
        // The saved position marker has no external image dependency.
        d.fillStyle='#18242e';d.fillRect(x-5,y-5,10,10);d.fillStyle='#ffdc7b';d.fillRect(x-3,y-3,6,6);
        const thumb=capture(c);
        if(thumb)return {thumb,thumbKind:'map'};
      }
    }catch{}
    return schematic(state,map,position,info);
  }
  function write(state,kind,thumb){
    if(kind==='auto'&&preference()!==true)return null;
    const list=entries();
    const last=list[0];
    if(kind==='auto'&&last&&signature(last.state)===signature(state))return last;
    const at=stamp(),id=at.toString(36)+'-'+Math.random().toString(36).slice(2,9);
    const picture=thumb?{thumb,thumbKind:'captured'}:preview(state);
    const item={id,kind,at,state:copy(state),...picture};
    // Keep all manual and migrated files. Only the oldest automatic files are
    // rotated, as disclosed in the opt-in and settings.
    const autos=list.filter(e=>e.kind==='auto').slice(0,kind==='auto'?29:30);
    const revised=[item,...list.filter(e=>e.kind!=='auto'),...autos];
    return FarmLife.merge({[KEY]:revised,[TRACK]:item.state})?item:null;
  }
  return {entries,write,signature,preference,setPreference,capture,preview};
})();
window.FarmSixQuest=(()=>{
  const saveKey='sixFeetApart',read=()=>FarmLife.get(saveKey,null);
  const reunited=()=>!!read()?.reunion||!!FarmLife.get('sixFeetApartManual',null)?.reunion||
    (FarmLife.get('sixFeetApartSavesV1',null)||[]).some(file=>file.state?.reunion);
  const season=t=>(window.FarmOnTimeTrip?.active()||FarmLife.role==='jason')&&FarmJarrod.christmas2026(t||FarmDay.time());
  const take='sixOpeningCalls';
  const canStart=t=>season(t)&&(!read()||!FarmLife.get(take,false));
  const cast=['jason','ramya','mei','luna','jarrod','gpt','cindy','yhwh','cloud','brian','molly','stokes','dante','mandi','judy','sarah','overton','deputy'];
  const names={...FarmSixGuests.names,susie:'Susie',mark:'Mark',kite:'Yuzheng',jing:'Jing',monitor:'Campus officer',brian:'Bryan',sarah:'Sarah',stokes:'Stokes',dante:'Dante',mandi:'Mandi',judy:'Judy',molly:'Molly',overton:'Officer Overton',deputy:'Officer What’s-Her-Face',
    caller:'Jason   ·   Incoming call',jason:'Jason',ramya:'Ramya',mei:'Mei',luna:'Luna',jarrod:'Jarrod',gpt:'GPT',
    yhwh:'YHWH',cloud:'The black cloud',cindy:'Mrs. Drobot',clock:'Wilmington',je:'J.E.',girlfriend:'Jarrod’s girlfriend',modernity:'Modernity',academia:'Academia',distance:'Modernity',youngjarrod:'Jarrod · then',youngjason:'Jason · then'};
  // Count only required stops, excluding keepsakes and chance encounters.
  const stops=[10,11,12,13,18,19,23,20,22,21,28,29,30,31,33,32,38,39,40,41,42,44,46,45,50,51,52];
  function progress(state){
    if(!state)return 0;
    if(state.ended)return 100;
    const intro=({start:0,phone:1,team:2,mall:2,adventure:3})[state.phase]||0;
    const cleared=stops.filter(id=>state.done?.includes(id)).length;
    const finished=state.college?.tracks||[],books=state.college?.books||{};
    const college=Object.entries(books).reduce((sum,[id,book])=>sum+
      (finished.includes(id)?0:Math.min(3,Math.floor((book.term||0)*(['jarrod','brian','sheila','mullis'].includes(id)?2:1)))),4*finished.length);
    return Math.min(99,Math.round((intro+cleared+college+(state.nameless?.step||0))*100/(3+stops.length+32+6)));
  }
  // Each preview runs on a disposable copy of the story.
  const deans=FarmSixCollege.deans||[],attacks=FarmSixFinal.previews||[];
  const chapters=[
    ['Opening',[['calls','Phone calls'],['visit','Uncle Jarrod'],['shop','Les Bien'],['portal','The window']]],
    ['Roland Grise',[['school','Roland Grise'],['yard','Two-hand touch'],['concert','Mock trial'],['backstage','Backstage']]],
    ['Hoggard & home',[['high','Hoggard High'],['garden','The back way'],['post','The mail room'],['street','The street'],['hall','The long hall'],['exchange','The exchange'],
      ['home','Christmas break'],['label','The paradox']]],
    ['College',[['college','The split'],['boone','Jason · Boone'],['cfcc','Jarrod · Cape Fear'],
      ['waterloo','Ramya · Waterloo'],['elac','Mei · East LA'],['void','Luna · The Beweis Bar'],['echo','GPT · The Void'],['rain','YHWH · The Void'],
      ['board','College board'],['guest','Choose the eighth'],['center','Full board'],['nameless','The Nameless'],['invitation','Find a day'],['encore','One more game']]],
    ['Bosses',[['netanyahu','Benjamin Netanyahu'],['wing','Play the intro'],['playback','Call waiting'],
      ['officer','Campus Officer'],['principal','Vice Principal'],['trainer','Miss Trainer'],
      ['registrar','Registrar'],['storm','The black cloud'],['lastcall','Last Call'],['final','Modernity']]],
    ...(deans.length?[['Campus bosses',deans.map(([id,label])=>['dean-'+id,label])]]:[]),
    ...(attacks.length?[['Attacks',[...attacks.map(([id,label])=>['attack-'+id,label]),['octet','All Eight']]]]:[]),
    ['Friends’ notes',FarmSixCollege.sleeves.map(([id,name])=>['listen-'+id,name])]
  ];
  // Search the same people the fight actually admits, including optional visits.
  const words=text=>text.toLowerCase().trim().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  function namesFor(id,label){
    const p=FarmPeople.profile(id);
    return [label,p?.native,...(p?.aliases||[]),p?.first,p?.family].filter(Boolean);
  }
  function findDuel(button,terms){
    const key=button.dataset.chapter.slice(5);
    const school=words(FarmSixCollege.deanTerms(key).join(' ')).join(' ');
    const remaining=terms.filter(t=>!school.includes(t));
    delete button.dataset.student;
    if(!remaining.length)return true;
    const matches=FarmSixCollege.deanStudents(key).filter(([id,label])=>{
      const names=words(namesFor(id,label).join(' ')).join(' ');
      return remaining.every(t=>names.includes(t));
    });
    if(matches.length===1)button.dataset.student=matches[0][0];
    return matches.length>0;
  }
  let active;
  function location(s){
    const id=s.college?.route||s.college?.lead;
    const f=s.nameless?.finale;
    const name=s.atNameless&&FarmSixFinal.valid(f)?(f.stage==='won'?'Pick up the phone':
      (f.phase===2?'Call waiting':'The other Friday')+' · Turn '+(f.turn+1)):
      s.atNameless?'The Nameless':s.atCollege?s.college?.board?'College board':'College · '+(names[id]||id):
      s.ended?'Christmas':s.trailer&&!s.trailer.completed&&s.map===2?'Miss Trainer':
      s.map?FarmSixStory.places[s.map]?.[0]||'Story':({mall:'Les Bien',phone:'Phone calls',team:'Uncle Jarrod'})[s.phase]||'Jarrod’s room';
    return name+' · '+progress(s)+'%';
  }
  // Only an intentional load starts a saved chapter. Test runs have no write path.
  function open(replay,returnToList,student){
    const origin=active?.origin||window.FarmNavigation?.suspend();
    active?.close();
    showModal('Six Feet Apart','six','<section class="six-game" data-screen data-score="mute">'+
      '<header class="six-head"><button type="button" data-story-back aria-label="Back">←</button><div><strong>Six Feet Apart</strong><small>Jarrod’s room  ·  Dec 2026</small></div>'+
      '<output class="six-pct" aria-label="Story progress"><b></b><progress max="100"></progress></output>'+
      '<button type="button" data-music aria-label="Music">♪</button><button type="button" data-exit aria-label="Close story">×</button></header>'+
      '<div class="six-display"><canvas width="352" height="216" aria-label="Six Feet Apart"></canvas></div>'+
      '<div class="six-controls"></div>'+FarmSixMusic.html+'</section>',()=>{});
    const root=modal.querySelector('.six-game'),canvas=root.querySelector('.six-display canvas'),d=canvas.getContext('2d'),
      controls=root.querySelector('.six-controls'),playlist=root.querySelector('.six-playlist'),
      score=FarmSixMusic.attach(root),fx=FarmSixMusic.effect,roomCast=FarmSixRoomCast.create(),story=FarmSixStory.scenes;
    // One lens from the first line to the last fight. The original 352 × 216
    // action frame sits inside the view. Expose more world on tall screens.
    let pad=0,side=0,admin=null,library=null,inspection=null,confirmation=null;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const portrait=document.createElement('button');
    portrait.className='eric-target';portrait.type='button';portrait.hidden=true;
    portrait.setAttribute('aria-label','Look closer at Flat Eric in Blue');
    canvas.after(portrait);
    portrait.onclick=()=>{
      if(inspection||admin||library||!playlist.hidden||portrait.hidden)return;
      inspection=FarmParisPortrait.inspect(root,dismissPortrait);
    };
    function dismissPortrait(){
      inspection();inspection=null;portrait.focus({preventScroll:true});
    }
    function showPortrait(){
      return window.FarmParisPortrait&&!field&&!call&&!lockScreen&&['room','costume','sandwich','nap'].includes(scene);
    }
    function positionPortrait(){
      const view=canvas.width+':'+canvas.height+':'+side+':'+scene+':'+family+':'+d.getTransform().e;
      if(!portrait.hidden&&portrait.dataset.view===view)return;
      portrait.dataset.view=view;portrait.hidden=false;
      const {x,y,size}=FarmSixPlaces.portrait;
      const {a,e,f}=d.getTransform();
      const left=(e+x*a)*100/canvas.width+'%',top=(f+y*a)*100/canvas.height+'%';
      Object.assign(portrait.style,{left,top,width:size*a*100/canvas.width+'%',height:size*a*100/canvas.height+'%'});
    }
    const controlsAPI={
      ready:()=>!!field&&(root.dataset.six==='field'||root.hasAttribute('data-deck'))&&playlist.hidden&&!admin&&!library&&!confirmation&&modal.open&&root.isConnected,
      press:id=>field.press(id),
      steer:(x,y)=>field.steer(x,y),
      step:(x,y,tapped)=>field.step(x,y,tapped),
      navigate:code=>root.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,key:code,code})),
      labels:()=>{
        const a=field.prompt();
        if(root.dataset.six==='garden')return {action:'A · Plant or interact',cancel:'B · Stop walking',homes:'X · Map',
          telephone:'Y · Beans',start:'Start · Options',select:'Select · Controls',zl:'L · Recover bean',zr:'R · Map'};
        if(root.dataset.six==='post')return {action:'A · Swap years',cancel:'B · Cancel',homes:'X · Map',
          telephone:'Y · Hint or next step',start:'Start · Options',select:'Select · Controls',zl:'L · Undo',zr:'R · Redo'};
        if(root.dataset.six==='nameless')return {action:'A · Interact',cancel:'B · Stop',homes:'X · Map',telephone:'Y · Party',start:'Start · Menu',select:'Select · Controls'};
        if(root.dataset.six==='college')return {action:'A · Interact',cancel:'B · Stop',homes:'X · Map',telephone:'Y · Switch',start:'Start · Menu',select:'Select · Controls'};
        if(root.hasAttribute('data-deck'))return {action:'A · '+a,cancel:'B · Undo or back',homes:'X · Options',
          telephone:'Y · Hint or next step',start:'Start · Options',select:'Select · Options'};
        return {action:a.startsWith('A  ')?a:'A · Interact',cancel:'B · Stop walking',homes:'X · Map',
          telephone:'Y · Party',start:'Start · Camp',select:'Select · How to play',zl:'L · Map',zr:'R · Party'};
      },
      prompt:()=>field.prompt()
    };
    const undock=FarmGame.dock(root,controlsAPI);
    // Session-only reading history. Looking back must never replay an
    // event, duplicate a reward or rewind a recording.
    const recent=[];
    function rememberLine(who,words){
      recent.push([who,words]);if(recent.length>60)recent.shift();
    }
    const stopSpeech=FarmSpeech.story(controls,rememberLine);
    function fit(){
      const rect=canvas.parentElement.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      // A short landscape screen places menus over the right edge, like
      // the farm's floating buttons. Keep the entire action frame visible.
      const fraction=matchMedia('(orientation:landscape) and (max-height:510px)').matches ? .62 : 1;
      const scale=Math.min(rect.height/216,rect.width*fraction/352);
      const w=Math.max(352,4*Math.round(rect.width/scale/4));
      const h=Math.max(216,4*Math.round(rect.height/scale/4));
      side=Math.max(0,2*Math.round((w*fraction-352)/4));
      pad=(h-216)/2;
      if(canvas.width===w&&canvas.height===h&&canvas.sixLeft===side)return;
      canvas.width=w;canvas.height=h;canvas.sixLeft=side;
      d.setTransform(1,0,0,1,side,pad);d.imageSmoothingEnabled=false;
    }
    const resize=new ResizeObserver(fit);
    fit();resize.observe(canvas.parentElement);
    FarmSixArt.useCast(roomCast);
    const rehearsal=typeof replay==='string'&&replay!=='bookmark';
    const target=replay?.intent==='load'?FarmSixProgress.entries().find(e=>e.id===replay.id):null;
    const picking=!rehearsal&&!target&&replay?.intent!=='new';
    const fresh=()=>({phase:'start',map:0,done:[],wins:[],items:[],wear:{},falls:0});
    const s=target?JSON.parse(JSON.stringify(target.state)):fresh();
    let pending=null,loadedSignature=target?FarmSixProgress.signature(s):null;
    const output=root.querySelector('.six-pct'),closeButton=root.querySelector('[data-exit]');
    if(rehearsal){
      output.dataset.test='';
      output.setAttribute('aria-label','Scene test. Progress won’t be saved.');
      output.querySelector('b').textContent='TEST';
      output.querySelector('progress').hidden=true;
      closeButton.setAttribute('aria-label','Leave test');
    }else if(picking)closeButton.setAttribute('aria-label','Close story');
    function meter(){
      if(rehearsal)return;
      const value=progress(s);
      output.querySelector('progress').value=value;
      output.querySelector('b').textContent=value+'%';
    }
    function save(){
      meter();
      if(rehearsal||picking||FarmSixProgress.preference()!==true)return;
      const signature=FarmSixProgress.signature(s);
      if(signature!==loadedSignature)pending=signature;
    }
    function record(kind){
      if(rehearsal||picking)return null;
      if(kind==='manual')field?.snapshot?.();
      const item=FarmSixProgress.write(s,kind,FarmSixProgress.capture(root.querySelector('.six-cinema')||canvas));
      if(item){loadedSignature=FarmSixProgress.signature(s);pending=null;}
      return item;
    }
    meter();
    if(!rehearsal&&!picking)FarmLife.set(take,true);
    let frame=0,closed=false,scene='room',clerkShot=0,speaker='',lineAt=0,stageAt=0,now=0,last=0,next=null,
      waiting=null,beat=null,call='',family=false,costume=false,field=null,caption='',lockScreen=false;
    const watcher=new MutationObserver(()=>{if(!modal.open||!root.isConnected)close();});
    watcher.observe(modal,{attributes:true,attributeFilter:['open'],childList:true,subtree:true});
    const connected=()=>!closed&&root.isConnected&&modal.open;
    function close(){
      if(closed)return;closed=true;active=null;watcher.disconnect();resize.disconnect();stopSpeech();undock();
      document.removeEventListener('keydown',key,true);
      document.removeEventListener('keyup',up,true);
      window.removeEventListener('blur',blur);
      window.removeEventListener('pagehide',close);
      cancelAnimationFrame(frame);field?.close();score.close();
    }
    function quit(){
      close();closeModal();
      if(!rehearsal&&!picking&&s.ended&&window.FarmOnTimeTrip?.finish())return;
      if(!origin?.())returnToList?.();
    }
    function leave(afterSave){
      if(picking)return quit();
      if(rehearsal)return confirmChange('Leave this scene?', 'This is a test. Your place here won’t be saved.',
        'Leave test',quit,'Keep playing',{focusAccept:true});
      return confirmChange('Save before leaving?', 'Your previous save files will stay available.',
        'Save and leave',()=>{
          if(record('manual')){
            quit();
            if(typeof afterSave==='function')afterSave();
          }else toast('Couldn’t save. Your game is still open.');
        },'Keep playing',{focusAccept:true,other:'Leave without saving',alternative:quit});
    }
    active={close,origin,back(){
      if(!connected())return false;
      if(confirmation)confirmation.cancel();
      else if(inspection)dismissPortrait();
      else if(library){if(picking)quit();else hideLibrary();}
      else if(admin)hideAdmin();
      else if(!playlist.hidden)music();
      else if(!field?.input('back'))leave();
      return true;
    }};
    function key(e){
      if(!confirmation&&!admin&&!library&&playlist.hidden&&root.querySelector('[data-outside]')){
        if(e.key==='Escape'){e.stopPropagation();e.preventDefault();field?.input('back');}
        return;
      }
      if(e.target.tagName==='SELECT'&&e.key==='Escape'&&!playlist.hidden){
        e.stopPropagation();e.preventDefault();music();return;
      }
      if(['INPUT','TEXTAREA'].includes(e.target.tagName))return;
      if(inspection){
        if(e.key==='Escape'){e.stopPropagation();e.preventDefault();dismissPortrait();}
        return;
      }
      if(e.target===portrait&&(e.key==='Enter'||e.key===' '))return;
      if(controlsAPI.ready()&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
        const action=({x:'homes',y:'telephone',b:'cancel'})[e.key.toLowerCase()];
        if(action){e.preventDefault();e.stopPropagation();if(!e.repeat)field.press(action);return;}
      }
      const cmd=({ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',
        w:'up',s:'down',a:'left',d:'right',Enter:'ok',' ':'ok',Escape:'back'})[e.key];
      if(!cmd||!connected()||e.target.tagName==='SELECT'||e.ctrlKey||e.metaKey||e.altKey)return;
      // A focused header button must never answer a line or spend a turn.
      // The controller sends Enter to the game root, even after a menu closes.
      if(cmd==='ok'&&root.contains(e.target)&&(e.target.matches?.('.six-head button')||
          controls.dataset.ending==='fight'&&e.target.matches?.('.sf-command button,[data-skip-invocation]'))){
        if(e.repeat)e.preventDefault();
        return;
      }
      e.stopPropagation();e.preventDefault();
      if(e.repeat)return;
      if(admin||library||confirmation){
        const panel=confirmation?.panel||library||admin;
        if(cmd==='back'){if(confirmation)confirmation.cancel();else if(library){if(picking)quit();else hideLibrary();}else hideAdmin();}
        else if(cmd==='ok'&&panel.contains(document.activeElement))document.activeElement.click();
        else if(cmd!=='ok')moveFocus(panel,cmd);
        return;
      }
      if(!playlist.hidden){
        if(cmd==='back')music();
        else if(cmd==='ok'&&playlist.contains(document.activeElement))document.activeElement.click();
        else if(cmd!=='ok')moveFocus(playlist,cmd);
        return;
      }
      score.unlock();
      if(controls.hasAttribute('data-story-dialogue')&&FarmSpeech.press(cmd==='ok'?'a':cmd))return;
      if(next&&cmd==='ok')return next();
      if(field?.input(cmd,e.code||e.key))return;
      if(cmd==='back')return leave();
      moveFocus(controls,cmd);
    }
    function moveFocus(panel,cmd){
      const buttons=[...panel.querySelectorAll('button:not(:disabled):not([hidden]),details > summary')].filter(b=>!b.closest('[hidden],[inert]'));
      if(!buttons.length)return;
      const i=buttons.indexOf(document.activeElement);
      if(cmd==='ok')buttons[Math.max(i,0)].click();
      else buttons[(Math.max(0,i)+(cmd==='up'||cmd==='left'?-1:1)+buttons.length)%buttons.length].focus();
    }
    function up(e){field?.up(e.code||e.key);}
    function blur(){field?.halt();FarmGame.releaseControls();}
    function music(){
      if(admin||library||confirmation||inspection)return;
      blur();score.toggle();
    }
    root.querySelector('[data-delete]').onclick=()=>{
      const song=playlist.querySelector('[data-song]').selectedOptions[0]?.textContent;
      confirmChange('Remove this recording?',song+' will use the original soundtrack again.',
        'Remove recording',score.removeFile,'Keep recording');
    };
    function exit(){if(confirmation)confirmation.cancel();else if(library){if(picking)quit();else hideLibrary();}else if(admin)hideAdmin();else if(!playlist.hidden)music();else leave();}
    {
      const again=button(root.querySelector('.six-head'),'☰',rehearsal?toggleAdmin:toggleLibrary);
      again.setAttribute('aria-label',rehearsal?'Replay a scene':'Story saves');
      again.title=rehearsal?'Chapters and testing':'Save or load progress';
      root.querySelector('.six-head').insertBefore(again,root.querySelector('[data-music]'));
    }
    root.querySelector('[data-story-back]').onclick=()=>active?.back();
    root.querySelector('[data-music]').onclick=music;
    root.querySelector('[data-return]').onclick=music;
    root.querySelector('[data-exit]').onclick=exit;
    document.addEventListener('keydown',key,true);document.addEventListener('keyup',up,true);
    window.addEventListener('blur',blur);window.addEventListener('pagehide',close);
    let lastTap;
    root.addEventListener('pointerdown',e=>{
      score.unlock();lastTap={x:e.clientX,y:e.clientY,time:e.timeStamp};
    },true);
    // Two taps on Next can straddle the appearance of a choice in the
    // same spot. Keep fast paging, but require a fresh tap for that choice.
    let pageTap;
    controls.addEventListener('click',e=>{
      const b=e.target.closest('button');
      if(!e.detail||!b)return;
      if(b.matches('.six-next')){
        pageTap={x:e.clientX,y:e.clientY,time:e.timeStamp};return;
      }
      if(pageTap&&e.timeStamp-pageTap.time<300&&
          Math.hypot(e.clientX-pageTap.x,e.clientY-pageTap.y)<24){
        e.preventDefault();e.stopPropagation();
      }
      pageTap=null;
    },true);
    canvas.onclick=e=>{if(!playlist.hidden||admin||library||confirmation||inspection)return;
      if(controls.hasAttribute('data-story-dialogue')&&FarmSpeech.finish())return;
      if(next)next();else field?.tap(e);
    };
    function recentLines(host){
      if(!recent.length)return;
      const details=document.createElement('details'),label=document.createElement('summary');
      details.className='six-recent';label.textContent='Recent dialogue';
      details.append(label);
      for(const [who,words] of recent.slice().reverse()){
        const line=document.createElement('p'),name=document.createElement('strong');
        const speech=document.createElement('span');
        speech.textContent=words;FarmSixAscension.speech(speech);
        name.textContent=who;line.append(name,'  ',speech);details.append(line);
      }
      host.append(details);
    }
    function hideAdmin(){
      admin?.remove();admin=null;controls.inert=false;
      root.querySelector('[aria-label="Replay a scene"]').focus({preventScroll:true});
      controlsAPI.update?.();
    }
    // Keep the previous page inert while the prompt owns input. Loading,
    // deleting and opting into checkpoints still start with safe focus.
    function confirmChange(question,detail,accept,run,keep='Cancel',{back,other,alternative,focusAccept=false}={}){
      if(confirmation)return;
      blur();
      const panel=document.createElement('section'),previous=document.activeElement;
      panel.className='six-confirm';panel.setAttribute('role','alertdialog');
      if(!other)panel.classList.add('six-confirm-pair');
      panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',question);
      const title=document.createElement('h3'),note=document.createElement('p');
      title.textContent=question;note.textContent=detail;panel.append(title,note);
      const behind=[...root.children].filter(el=>!el.inert);
      for(const el of behind)el.inert=true;
      root.append(panel);
      function finish(action){
        panel.remove();confirmation=null;
        for(const el of behind)el.inert=false;
        if(previous?.isConnected)previous.focus({preventScroll:true});
        action?.();
      }
      confirmation={panel,cancel:()=>finish(back)};
      const yes=button(panel,accept,()=>finish(run),'six-primary');yes.dataset.accept='';
      const cancel=button(panel,keep,confirmation.cancel);cancel.dataset.cancel='';
      if(other)button(panel,other,()=>finish(alternative));
      (focusAccept?yes:cancel).focus({preventScroll:true});
      // A second tap of the control underneath can land on its confirmation
      // on a short screen. Only suppress a second press in that very spot.
      const trigger=lastTap;
      panel.addEventListener('click',e=>{
        if(!e.detail||!trigger||e.timeStamp-trigger.time>=320)return;
        if(Math.hypot(e.clientX-trigger.x,e.clientY-trigger.y)<24){
          e.preventDefault();e.stopPropagation();
        }
      },true);
      return yes;
    }
    function begin(intent){
      const start=()=>open(intent);
      if(FarmSixProgress.preference()!==null)return start();
      // Neither consent nor the saved state is assumed. Both paths are
      // deliberate choices, and settings can be changed at any time.
      confirmChange('Enable automatic checkpoints?',
        'Keep the last 30 checkpoints and all your manual saves. You choose which one to load.',
        'Enable automatic checkpoints',()=>{if(FarmSixProgress.setPreference(true))start();},
        'Go back',{other:'Manual saves only',alternative:()=>{if(FarmSixProgress.setPreference(false))start();}});
    }
    function hideLibrary(){
      library?.remove();library=null;controls.inert=false;
      root.querySelector('[aria-label="Story saves"]')?.focus({preventScroll:true});
      controlsAPI.update?.();
    }
    function toggleLibrary(){
      if(library){if(picking)return quit();return hideLibrary();}
      renderLibrary();
    }
    function renderLibrary(message=''){
      blur();if(!playlist.hidden)score.toggle();
      library?.remove();
      library=document.createElement('section');library.className='six-admin six-progress';
      library.setAttribute('role','dialog');library.setAttribute('aria-label','Story save files');
      root.append(library);controls.inert=true;
      const title=document.createElement('h3');title.textContent='Six Feet Apart · Story saves';library.append(title);
      const status=document.createElement('p');status.className='six-save-status';
      const action=controls.querySelector('.sb-panel:is([data-final-stage=action],[data-final-stage=giftTalk],[data-final-stage=gift]):not([data-finished])');
      status.setAttribute('role','status');status.textContent=message||(picking?'Where would you like to start?':
        action?'Paused. Saving now returns you to the start of this turn.':'Your game is paused.');
      library.append(status);
      const actions=document.createElement('div');actions.className='six-save-actions';library.append(actions);
      const files=FarmSixProgress.entries();
      if(!picking)button(actions,'Save current progress',()=>{
        const saved=record('manual');renderLibrary(saved?'Saved · '+location(saved.state):'Could not save. Your existing files are unchanged.');
      },'six-primary').dataset.manualSave='';
      button(actions,'Start from the beginning',()=>{
        const start=()=>begin({intent:'new'});
        if(picking)return start();
        confirmChange('Start a new playthrough?','You’ll lose unsaved progress. Your other saves will stay here.',
          'Start new story',start);
      },picking&&!files.length?'six-primary':'').dataset.newRun='';
      button(actions,picking?'Close story':'Return to game',picking?quit:hideLibrary);
      const pref=FarmSixProgress.preference();
      button(actions,'Automatic checkpoints: '+(pref===null?'Not set':pref?'On':'Off'),()=>{
        const change=()=>{if(FarmSixProgress.setPreference(pref!==true))renderLibrary(pref!==true?'Automatic checkpoints enabled.':'Automatic checkpoints disabled.');};
        if(pref===true)return change();
        confirmChange('Enable automatic checkpoints?',
          'Keep the last 30 checkpoints and all your manual saves. You choose which one to load.',
          'Enable automatic checkpoints',change);
      }).dataset.autosave='';
      recentLines(library);
      const heading=document.createElement('h3');heading.textContent='Load a save · Newest first';library.append(heading);
      if(!files.length){
        const empty=document.createElement('p');empty.textContent='No save files yet.';library.append(empty);
      }
      const grid=document.createElement('div');grid.className='six-save-grid';library.append(grid);
      for(const item of files){
        const select=()=>confirmChange('Load this save?',location(item.state)+
          '.'+(!picking?' You’ll lose unsaved progress.':''),
          'Load selected save',()=>begin({intent:'load',id:item.id}));
        const card=button(grid,'',select);card.dataset.saveId=item.id;
        const picture=item.thumb?{thumb:item.thumb,thumbKind:item.thumbKind||'captured'}:FarmSixProgress.preview(item.state);
        if(picture.thumb){
          const img=document.createElement('img');img.src=picture.thumb;
          const description=({captured:'Captured story view',map:'Reconstructed map preview',scene:'Reconstructed scene preview',diagram:'Saved location diagram'})[picture.thumbKind]||'Saved location preview';
          img.alt=description;img.dataset.thumbKind=picture.thumbKind;card.append(img);
          if(picture.thumbKind!=='captured'){
            const label=document.createElement('small');label.textContent=description;card.append(label);
          }
        }else{
          const empty=document.createElement('span');empty.className='six-save-missing';
          empty.textContent='No saved image';card.append(empty);
        }
        const name=document.createElement('strong'),when=document.createElement('small');
        name.textContent=location(item.state);
        const type=({auto:'Automatic',manual:'Manual',checkpoint:'Earlier checkpoint',bookmark:'Earlier bookmark'})[item.kind]||'Save';
        when.textContent=type+' · '+(item.at?new Date(item.at).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}): 'Date unavailable');
        card.append(name,when);
      }
      actions.querySelector('button')?.focus({preventScroll:true});
      controlsAPI.update?.();
    }
    function toggleAdmin(){
      if(admin)return hideAdmin();
      blur();
      if(!playlist.hidden)score.toggle();
      admin=document.createElement('section');
      admin.className='six-admin six-replay';
      admin.setAttribute('role','dialog');admin.setAttribute('aria-label','Chapter select');
      root.append(admin);controls.inert=true;
      const top=document.createElement('div'),title=document.createElement('h3'),note=document.createElement('small');
      top.className='six-replay-top';title.textContent='Scene test';note.textContent='Saves unchanged';
      title.append(note);top.append(title);
      const resume=button(top,'Resume',hideAdmin,'six-primary');
      const sections=document.createElement('nav'),list=document.createElement('div');
      sections.className='six-sections';sections.setAttribute('aria-label','Scene categories');
      list.className='six-replay-list';admin.append(top,sections,list);
      resume.focus({preventScroll:true});
      const subtitles={
        calls:'December 2026',school:'Middle school',high:'High school',home:'Back home',
        college:'Routes',board:'The switchboard',nameless:'The other Friday',
        netanyahu:'Final battle',officer:'Earlier battles',
        'attack-proxy':'Netanyahu','attack-bailiff':'The Bailiff','attack-chains':'Netanyahu',
        'attack-typesetter':'The Typesetter','attack-necromancy':'Netanyahu','attack-samson':'Last resort','attack-gift':'YHWH',octet:'The party'
      };
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const panels=chapters.map(([section,entries],index)=>{
        const grid=document.createElement('div');grid.className='six-chapters';
        grid.setAttribute('role','group');grid.setAttribute('aria-label',section);list.append(grid);
        const tab=button(sections,section,()=>select(index));
        const campus=section==='Campus bosses';
        if(section==='Friends’ notes'||campus){
          const search=document.createElement('input'),empty=document.createElement('p');
          search.type='search';search.enterKeyHint='search';
          search.placeholder=campus?'School, student, boss or move':'Find a friend';
          search.setAttribute('aria-label',search.placeholder);
          empty.hidden=true;empty.textContent=campus?'No matching campus battles.':'No matching friends.';
          empty.setAttribute('role','status');
          search.oninput=()=>{
            const terms=words(search.value);
            grid.toggleAttribute('data-filtered',!!terms.length);
            for(const b of grid.querySelectorAll('button')){
              if(campus)b.hidden=!findDuel(b,terms);
              else{
                const names=words(namesFor(b.dataset.chapter.slice(7),b.textContent).join(' ')).join(' ');
                b.hidden=!terms.every(t=>names.includes(t));
              }
            }
            empty.hidden=!!grid.querySelector('button:not([hidden])');
            list.scrollTop=0;
          };
          search.onkeydown=e=>{
            if(!e.isComposing&&e.key==='Enter'){
              e.preventDefault();
              grid.querySelector('button:not([hidden])')?.focus();
            }
          };
          grid.append(search,empty);
        }
        for(const [id,label] of entries){
          const subtitle=subtitles[id];
          if(subtitle){
            const h=document.createElement('h4');h.textContent=subtitle;grid.append(h);
          }
          const b=button(grid,label,()=>{
            let picker;
            const jump=()=>open(id,returnToList,picker?.value);
            if(s.college?.listen&&id.startsWith('listen-'))return jump();
            const students=id.startsWith('dean-')?FarmSixCollege.deanStudents(id.slice(5)):[];
            const detail=students.length===1?'Play as '+students[0][1]+'. Your saves won’t change.':
              'You’ll lose your place in this test. Your saves won’t change.';
            const ok=confirmChange('Switch to '+label+'?',detail,'Switch scene',jump,'Keep playing',
              {focusAccept:true,back:hideAdmin});
            if(ok&&students.length>1){
              const field=document.createElement('label');
              field.textContent='Play as';field.className='six-student';
              picker=document.createElement('select');
              for(const [key,who] of students)picker.add(new Option(who,key));
              const preferred=b.dataset.student||s.college?.route;
              if(students.some(([key])=>key===preferred))picker.value=preferred;
              field.append(picker);ok.parentNode.querySelector('p').after(field);
            }
          });
          b.dataset.chapter=id;
          if(id==='playback'){
            const phase=document.createElement('small');
            phase.textContent='Phase II';b.append(phase);
            b.setAttribute('aria-label',label);b.setAttribute('aria-description','Start the second phase of the final battle.');
            if(attacks.length)button(grid,'Preview attacks',()=>{
              const n=chapters.findIndex(([name])=>name==='Attacks');
              select(n);panels[n].grid.querySelector('button').focus({preventScroll:true});
            },'six-attack-link');
          }
          if(id.startsWith('attack-')||id==='octet'){
            const seconds=id==='attack-gift'?FarmSixFinal.giftSeconds:reduced ? .5 : id==='octet'?4:FarmSixInvocations.duration(id.slice(7))/1000;
            const time=document.createElement('small');
            time.textContent=seconds.toFixed(1)+' s';b.append(time);
            b.setAttribute('aria-label',label);
            b.setAttribute('aria-description',seconds+' seconds'+(id==='attack-gift'?' plus dialogue and celebration':reduced?' with reduced motion':''));
          }
          if(id.startsWith('dean-')&&label.includes(' · ')){
            const office=FarmSixDeans.offices[id.slice(5)];
            const title=document.createElement('span'),job=document.createElement('small');
            job.textContent=office.title;title.append(office.short,job);
            b.replaceChildren(FarmSixDeans.portrait(office),title);
            b.setAttribute('aria-label',label);
            b.setAttribute('aria-description',office.move+' · '+office.retort);
          }
          if(id===replay)b.setAttribute('aria-current','true');
        }
        return {grid,tab};
      });
      function select(n){
        panels.forEach(({grid,tab},i)=>{
          grid.hidden=i!==n;tab.setAttribute('aria-pressed',String(i===n));
        });
        list.scrollTop=0;
        const current=panels[n].grid.querySelector('[aria-current=true]');
        if(current){
          const b=current.getBoundingClientRect(),box=list.getBoundingClientRect();
          list.scrollTop=Math.max(0,b.top-box.top-(box.height-b.height)/2);
        }
      }
      const opened=!s.atCollege&&chapters.find(([name,entries])=>name==='Bosses'&&entries.some(([id])=>id===replay));
      const section=opened?opened[0]:s.college?.listen?'Friends’ notes':s.college?.testBoss?'Campus bosses':
        s.nameless?.preview?'Attacks':s.atNameless&&s.nameless?.step===4?'Bosses':
        s.atCollege||s.atNameless?'College':!s.map?'Opening':s.map<=2?'Roland Grise':'Hoggard & home';
      select(chapters.findIndex(([name])=>name===section));
      recentLines(list);
      button(list,'Test the opening',()=>{
        confirmChange('Replay the opening at Jarrod’s house?',
          'You’ll leave this scene. The test won’t change your checkpoint or bookmark.',
          'Start test',()=>open('opening',returnToList),'Keep playing',{focusAccept:true,back:hideAdmin}).dataset.restart='';
      }).dataset.begin='';
    }
    function heading(a,b){
      root.querySelector('.six-head strong').textContent=a;
      root.querySelector('.six-head small').textContent=b;
    }
    function button(host,label,fn,cls=''){
      const el=document.createElement('button');el.type='button';el.className=cls;
      if(rehearsal&&(label==='Save & leave'||label==='Save and leave'))label='Leave test';
      el.textContent=label;el.onclick=()=>{if(el.isConnected&&connected()){score.unlock();fn();}};
      host.append(el);return el;
    }
    function blank(mode){
      root.querySelector('[data-resume]')?.remove();
      speaker='';lockScreen=false;beat=next=null;root.dataset.six=mode;
      controls.replaceChildren();controls.scrollTop=0;
    }
    function choose(title,text,choices){
      blank('choice');const h=document.createElement('h3'),p=document.createElement('p');
      h.textContent=title;p.textContent=text;controls.append(h,p);
      for(const [i,[v,f]] of choices.entries())button(controls,v,()=>{if(field)fx('click');f();},i===0?'six-primary':'');
    }
    function say(lines,end,onLine){
      let idx=0;
      function line(){
        blank('say');
        if(idx>=lines.length){end();return;}
        let entry=lines[idx++];
        // Start the music on the tap itself, even when the actor hesitates.
        if(entry.startsWith('@')){
          const space=entry.indexOf(' ');
          score.cue(entry.slice(1,space));entry=entry.slice(space+1);
        }
        const pause=entry.match(/^~(\d+) /);
        if(pause)entry=entry.slice(pause[0].length);
        const phonePhoto=entry.startsWith('#lock ');
        if(phonePhoto)entry=entry.slice(6);
        const cut=entry.indexOf(' '),actor=entry.slice(0,cut);
        const id=actor.replace('young',''),isActor=cast.includes(id);
        const pane=document.createElement('div');pane.className='six-speech';
        FarmSpeech.portraitSide(pane,id);
        if(isActor){
          const face=document.createElement('canvas');face.width=face.height=48;
          roomCast.portrait(face.getContext('2d'),id,0,0,now,{look:s.map===3&&['brian','mandi','judy','sarah','molly','stokes'].includes(id)?'high':id!==actor?'teen':!field&&costume?'frog':'plain',pose:'talk'});
          pane.append(face);
        }
        const copy=document.createElement('div'),name=document.createElement('h3'),words=document.createElement('p');
        name.textContent=actor==='clock'?(caption||'The clock'):names[actor];words.textContent=entry.slice(cut+1);
        copy.append(name,words);pane.append(copy);controls.append(pane);
        function speak(){
          if(!field&&actor==='je')clerkShot=scene==='badge'?Math.min(2,clerkShot+1):3;
          onLine?.(idx-1);
          beat=null;speaker=actor;lineAt=now;lockScreen=phonePhoto;pane.style.visibility='';
        }
        if(pause){
          pane.style.visibility='hidden';
          beat={remaining:Number(pause[1])/1000,speak};
        }else speak();
        // A tap during a pause reveals the line. It never skips the line.
        next=()=>{if(beat)return speak();line();};
        button(controls,'Next',next,'six-primary six-next');
      }
      line();
    }
    function pixel(x,y,w,h,c){d.fillStyle=c;d.fillRect(Math.round(x),Math.round(y),w,h);}
    function text(str,x,y,size,color='#fff3ce'){
      d.font=size+'px "Ancestral Pixel",monospace';d.textAlign='center';d.fillStyle='#11152c';d.fillText(str,x,y+1);
      d.fillStyle=color;d.fillText(str,x,y);
    }
    function campusView(d,t){
      const campus=FarmSixPlaces.get(1),[x,y]=campus.spawn;
      const {left,top,scale}=FarmSixWalk.view(campus,x,y,pad,side,canvas.width);
      d.save();d.scale(scale,scale);d.translate(-left,-top);campus.draw(d,t);
      for(const q of campus.classmates)roomCast.draw(d,q.id,q.x,q.y,t,{face:q.face});
      d.restore();
    }
    function easeInOut(f){
      const k=Math.max(0,Math.min(1,f));
      return k*k*(3-2*k);
    }
    function departure(t){
      const elapsed=waiting.elapsed;
      const progress=easeInOut(elapsed/3.2);
      d.save();d.scale(2,2);d.translate(-112,-Math.max(102,pad/2));FarmSixPlaces.get(0).draw(d,t);d.restore();
      pixel(-side,-pad,canvas.width,canvas.height,'#0c0d28a8');
      const width=28+Math.round(progress*(canvas.width-side-200)),height=42+Math.round(progress*(76+pad));
      for(let j=4;j>0;j--)pixel(176-width-2*j,108-height-2*j,width*2+j*4,height*2+j*4,j%2?'#f9eaaa':'#6b93ad');
      d.save();d.beginPath();d.rect(176-width,108-height,width*2,height*2);d.clip();
      campusView(d,t);d.restore();
      const campus=FarmSixPlaces.get(1),[x,y]=campus.spawn;
      const {left,top,scale}=FarmSixWalk.view(campus,x,y,pad,side,canvas.width);
      d.save();d.scale(scale,scale);
      const positions=Object.entries(FarmSixWalk.arrival).sort((a,b)=>a[1][1]-b[1][1]);
      for(const [i,[id,[dx,dy]]] of positions.entries()){
        const f=easeInOut((elapsed-.4-i*.28)/2.85);
        const dest=y+dy-top;
        roomCast.draw(d,id,x+dx-left,Math.round((147+pad/2)-f*(147+pad/2-dest)),t,
          {face:'up',pose:f>0&&f<1?'walk':'idle',look:'plain',sandwich:true});
      }
      d.restore();
    }
    function opening(t){
      pixel(-side,-pad,canvas.width,canvas.height,'#201b32');
      if(scene==='leaving')return departure(t);
      if(scene==='shop'||scene==='badge'){
        FarmSixPlaces.wings(d,t,1);
        return FarmSixMall.shop(d,scene==='badge',clerkShot,speaker==='je'&&!motion.matches?t-lineAt:Infinity);
      }
      const {ellipse}=FarmArt.brush(d);
      d.save();
      // Keep the actors at the field camera's two pixels per world pixel.
      const r=t-stageAt,pan=motion.matches?1:easeInOut(r/1.1);
      const cx=scene==='sandwich'?180+Math.round(10*pan):scene==='tear'?168+Math.round(12*pan):168;
      d.translate(176-cx*2,Math.min(108-(family?132:116)*2,48-pad));
      d.scale(2,2);
      d.save();d.translate(-32,-24);FarmSixPlaces.get(0).draw(d,t,0);
      if(showPortrait())positionPortrait();
      d.restore();
      function person(id,x,y,face,enter){
        const talk=speaker===id,age=t-lineAt;
        let pose='idle',step=t;
        if(!motion.matches){
          if(talk&&age<.48){pose='talk';step=age*.77;}
          else if(!talk&&id==='jarrod'&&t%6.4>5.97)pose='cough';
          // One doorway. Luna comes straight through, then the adults peel
          // away to either side of the rug, turning to face the conversation.
          if(enter!==undefined&&(scene==='room'||id==='cindy')){
            if(r<enter)return;
            const u=(r-enter)/(id==='luna'?1.29:id==='cindy'?1.87:1.62);
            if(u<1){
              const start=id==='mei'?174:id==='ramya'?156:166;
              const across=easeInOut((u-.17)/.83),up=easeInOut(u/.94);
              face=u>.45&&Math.abs(x-start)>20?(x<start?'left':'right'):'up';
              x=Math.round(start+(x-start)*across);y=Math.round(252+(y-252)*up);
              pose='walk';step=up*.9+across*.49;
            }
          }
          if(scene==='nap'){
            const sec=waiting.elapsed;
            // One checks the clock. The other notices a moment later.
            if(id==='jason'?sec<2.1||sec>6.6:sec>1.45&&sec<3.4||sec>8.3)face='up';
          }else if(family&&scene==='room'&&['jarrod','jason'].includes(id)&&
                   (speaker==='luna'||speaker==='mei'||speaker==='ramya'||r<1.65))face='down';
        }
        roomCast.draw(d,id,x,y,step,{face,pose,look:costume?'quest':'plain'});
        if(talk){const u=y-(id==='luna'?29:39)+(motion.matches?0:Math.round(1.4*Math.sin(age*3.1)));
          pixel(x-3,u,7,2,'#ffe9a1');pixel(x-2,u+2,5,2,'#ffe9a1');pixel(x-1,u+4,3,1,'#ffe9a1');}
      }
      if(!family&&!call&&scene==='room'){
        // The little green box sits between them until Jason opens it.
        pixel(154,149,24,3,'#38223488');
        pixel(155,140,22,10,'#142634');pixel(156,141,20,8,'#286758');
        pixel(154,139,24,4,'#142634');pixel(155,140,22,2,'#67b88a');
        pixel(164,140,3,9,'#f7c768');pixel(166,141,7,4,'#ffefbf');
      }
      person('jarrod',196,131,'left');
      person('jason',139,138,'right');
      if(family){person('ramya',114,161,'right',.38);person('mei',218,163,'left',.66);person('luna',167,174,'up',0);}
      if(scene==='sandwich')person('cindy',258,162,'left',.01);
      if(scene==='costume'&&r<1.2){
        for(let j=0;j<64;j++)pixel(90+j*37%148,180-((j*11+r*85)%96),2,3,j%2?'#ffca69':'#66dfda');
      }
      d.restore();
      if(lockScreen){
        const open=motion.matches?1:easeInOut((t-lineAt)/.38);
        d.save();d.globalAlpha=open;
        pixel(-side,-pad,canvas.width,canvas.height,'#090a22a0');
        d.translate(176,108+Math.round((1-open)*54));
        const scale=canvas.height>=424?4:canvas.height>=320?3:2;
        d.scale(scale,scale);roomCast.wallpaper(d);d.restore();
      }
      if(scene==='gift')roomCast.gift(d,r);
      if(scene==='tear'){
        // The window looks directly onto the same yard we walk into.
        const u=292,v=65;
        for(let j=6;j>0;j--)ellipse(u,v,46+j,51+j,j%2?'#72cbc3':'#191c45');
        d.save();d.beginPath();d.ellipse(u,v,46,51,0,0,Math.PI*2);d.clip();
        const campus=FarmSixPlaces.get(1);
        d.translate(u-335,v-62);campus.draw(d,t);
        d.restore();
        for(let i=0;i<22;i++){
          const a=t*.8+i*2.4;
          pixel(u+Math.sin(a)*50,v+Math.cos(a)*55,2,2,i%3?'#8beade':'#fff1ce');
        }
      }
      if(call){
        pixel(-side,-pad,canvas.width,canvas.height,'#0f102590');pixel(102,10,148,196,'#0c0f1e');pixel(105,13,142,190,'#43647b');
        pixel(107,15,138,186,'#162139');pixel(159,18,34,3,'#0b1425');
        text(names[call],176,46,23);
        const connected=root.dataset.six==='say';
        text(connected?'CONNECTED':'PHONE',176,64,12,'#82edcd');
        ellipse(176,107,34,34,'#42677b');ellipse(176,107,32,32,'#132032');
        roomCast.portrait(d,call,152,83,t,{look:'plain'});
        const color=connected?'#cf6256':'#4bcea9';
        ellipse(176,169,15,15,color);
        for(let i=-7;i<=7;i++)pixel(176+i,165+i*i/12,2,Math.abs(i)>4?5:3,'#fff9dd');
      }
      if(scene==='nap'){
        const mins=105+15*waiting.elapsed/10;
        const hand=(fraction,r,c)=>{
          for(let i=0;i<=r;i++)pixel(176+i*Math.sin(fraction*Math.PI*2),47-i*Math.cos(fraction*Math.PI*2),2,2,c);
        };
        ellipse(176,47,32,32,'#17152b');ellipse(176,47,30,30,'#bd8054');ellipse(176,47,28,28,'#fff2ce');
        for(let i=0;i<12;i++)pixel(175+24*Math.sin(i*Math.PI/6),46-24*Math.cos(i*Math.PI/6),2,2,'#453241');
        hand(mins/720,14,'#182a39');hand(mins/60,22,'#182a39');hand(mins,24,'#ca5538');
        waiting.time.textContent='1:'+Math.min(59,Math.floor(mins-60))+' PM';
      }
    }
    function tick(ms){
      if(!connected())return close();
      // The cinematic holds no walking inputs or collisions. A slow
      // display can safely show a later frame of the score or attack.
      const movie=controls.dataset.ending==='fight'||controls.dataset.ending==='mask';
      const dt=Math.max(0,Math.min(movie ? .25 : .05,(ms-last)/1000));last=ms;
      if(inspection){if(waiting)waiting.last=ms;frame=requestAnimationFrame(tick);return;}
      now+=dt;
      if(beat&&!admin&&!library&&!confirmation&&playlist.hidden&&(beat.remaining-=dt)<=0)beat.speak();
      if(waiting&&playlist.hidden&&!admin&&!library&&!confirmation){
        waiting.elapsed+=Math.max(0,(ms-waiting.last)/1000);
        if(waiting.elapsed>=waiting.duration)waiting.end();
      }
      if(waiting)waiting.last=ms;
      d.imageSmoothingEnabled=false;
      if(!portrait.hidden&&!showPortrait())portrait.hidden=true;
      if(field)field.draw(now,dt,playlist.hidden&&!admin&&!library&&!confirmation,speaker,now-lineAt);else opening(now);
      if(pending&&!library&&!confirmation&&playlist.hidden){pending=null;record('auto');}
      frame=requestAnimationFrame(tick);
    }
    function launch(){
      s.phase='adventure';if(!s.map)s.map=1;save();
      call=false;costume=false;caption='';
      field=FarmSixWorld.create({s,save,rehearsal,rememberLine,roomCast,root,controls,controlsAPI,canvas,d,button,blank,choose,say,score,fx,leave,heading,
        setCaption(title=''){caption=title;},opening:intro});
      field.enter();
    }
    function portal(){
      scene='tear';stageAt=now;costume=false;fx('warp');
      say(story.gate,sandwiches);
    }
    function sandwiches(){
      scene='sandwich';stageAt=now;score.cue('silence');
      say(story.sandwiches,()=>{
        choose('Roland Grise  ·  October 2000','The window’s open. Mrs. Drobot hands you the sandwiches.',[
          ['Step through together',()=>{score.cue('school');timed('leaving',4.8,'Wilmington, North Carolina','Skip',launch);}]]);
      });
    }
    function mall(){
      FarmSixMall.preload();
      s.phase='mall';save();family=true;costume=false;scene='shop';fx('warp');
      heading('Les Bien','Independence Mall  ·  Friday');
      caption='Les Bien';
      const clues=new Set();
      function inspect(){
        scene='shop';clerkShot=0;
        if(clues.size===2)return say(story.back,()=>{
          fx('warp');scene='room';stageAt=now-3;caption='';
          heading('Six Feet Apart','Jarrod’s room  ·  Dec 2026');
          score.cue('silence');
          choose('Friday   ·   5:59 PM','What will you ask him?',[
            ['Wanna play a game?',()=>{s.message='door';portal();}],
            ['Want me to bring a pizza?',()=>{s.message='pizza';portal();}]]);
        });
        const options=[['badge','Ask about the name tag'],['counter','Listen at the counter']];
        choose('Les Bien','Friday   ·   6:24 PM',options.filter(([key])=>!clues.has(key))
          .map(([key,label])=>[label,()=>{
            if(key==='badge')scene='badge';
            clues.add(key);say(story[key],inspect);
          }]));
      }
      say(story.mall,inspect);
    }
    function insert(){
      scene='costume';costume=false;stageAt=now;fx('find');
      say(story[1],()=>choose('Friday   ·   6:24 PM','The receipt from Les Bien.',[
        ['Go to Independence Mall',mall]]));
    }
    function arrive(){
      s.phase='team';save();family=costume=true;scene='room';call='';stageAt=now;
      score.cue('mei');
      say(story.visit,()=>choose('Super Nintendo','Chrono Trigger. The label’s coming off at the corner.',[
        ['Turn on the Nintendo',insert]]));
    }
    function dial(id,lines,after){
      call=id;say(lines,()=>{call='';after();});
    }
    function timed(kind,duration,label,skip,after){
      scene=kind;blank('wait');
      if(kind==='leaving')heading('Six Feet Apart','Wilmington  ·  Dec 2026');
      const time=document.createElement('h3');time.textContent=label;
      controls.append(time);
      const end=()=>{if(!waiting)return;waiting=null;scene='room';after();};
      waiting={time,elapsed:0,last:performance.now(),duration,end};
      button(controls,skip,end);
    }
    function nap(){
      score.cue('silence');
      scene='gift';stageAt=now;
      say(story.gift,()=>timed('nap',10,'1:45 PM','Skip to 2:00',()=>choose('2:00 PM','Mei   ·   Mobile',[
        ['Call Mei',()=>dial('mei',story.two,arrive)]])));
    }
    function callback(){
      choose('Call ended','Mei   ·   Mobile',[
        ['Call Mei back',()=>dial('mei',story.again,nap)],['Wait fifteen minutes',nap]]);
    }
    function phone(){
      s.phase='phone';save();call='ramya';score.cue('jason');
      choose('Phone','Ramya   ·   Mobile',[
        ['Call Ramya',()=>dial('ramya',story.ramya,()=>{
          call='mei';
          choose('Phone','Mei   ·   Mobile',[['Call Mei',()=>dial('mei',story.mei,callback)]]);
        })]]);
    }
    function intro(){
      if(field){field.close();field=null;}
      scene='room';family=costume=false;call=caption='';
      heading('Six Feet Apart','Jarrod’s room  ·  Dec 2026');
      say(story[0],phone);
    }
    score.unlock();frame=requestAnimationFrame(tick);
    if(picking){
      heading('Six Feet Apart','Choose a story save');
      renderLibrary();
      return;
    }
    if(rehearsal){
      if(replay==='opening')return intro();
      if(replay==='calls')return phone();
      if(replay==='visit')return arrive();
      if(replay==='shop')return mall();
      if(replay==='portal'){family=true;return portal();}
      const gate={officer:'school',principal:'concert',registrar:'high',lastcall:'hall'}[replay];
      const listen=FarmSixCollege.sleeves.find(([id])=>replay==='listen-'+id)?.[0];
      const eighth=FarmSixCollegeGrid.guests.find(id=>replay==='guest-'+id);
      const campus=deans.find(([id])=>replay==='dean-'+id)?.[0];
      const preview=replay==='octet'?'octet':attacks.find(([id])=>replay==='attack-'+id)?.[0];
      const route=(campus&&FarmSixCollege.deanRoute(campus,student))||eighth||listen||({college:FarmLife.role||'jason',void:'luna',echo:'gpt',rain:'yhwh',board:'jason',center:'jason',guest:'jason',boone:'jason',elac:'mei',cfcc:'jarrod',waterloo:'ramya'})[replay];
      const chapter=route?'storm':gate||replay;
      if(replay==='street'){
        Object.assign(s,{map:3,seen:3,street:true,done:[],wins:[]});
        launch();return;
      }
      if(replay==='yard'){
        Object.assign(s,{map:1,seen:1,done:[10,11],hoop:true,wins:[],tutorial:true});
      }else if(chapter==='concert'){
        Object.assign(s,{map:2,seen:0,done:[10,11,12,13,14,15,16,17,18,19],wins:[0,1,2],
          items:['bell','pin'],wear:{jarrod:'pin',mei:'bell'},tutorial:true});
      }else if(chapter!=='school'){
        Object.assign(s,{map:2,seen:2,done:[10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28],
          wins:[0,1,2,3,4,5],items:['bell','pin','pick','watch'],wear:{jason:'pick',jarrod:'pin',ramya:'watch',mei:'bell'},tutorial:true});
      }
      if(replay==='trainer')s.backstage={completed:true};
      if(['high','garden','post','storm','hall','exchange','final','home','label'].includes(chapter)){
        s.done.push(29);s.map=3;s.seen=0;s.trailer={completed:true};
      }
      if(chapter==='storm'){
        s.seen=3;s.done.push(30,31,32,33,34,35,36,37,38);s.wins.push(6,7,8);
        s.xy=[404,151];
      }
      if(route){
        s.map=5;s.seen=5;s.wins.push(11,9,10);s.done.push(46,39,40,41,42,44,45,50,51,52);s.split=false;
        const seven=['jason','mei','jarrod','ramya','luna','gpt','yhwh'];
        s.atCollege=true;s.college={direct:replay!=='college',lead:seven.includes(route)?route:'jason'};
        if(campus){
          Object.assign(s.college,{testBoss:campus,route});
          if(!seven.includes(route))Object.assign(s.college,{guest:route,tracks:[...seven]});
        }
        if(eighth)Object.assign(s.college,{route:eighth,guest:eighth,tracks:[...seven]});
        if(listen){
          const guest=!seven.includes(listen);
          Object.assign(s.college,{listen,route:listen,tracks:guest?[...seven,listen]:[listen]});
          if(guest)s.college.guest=listen;
        }
        if(['board','guest','center'].includes(replay)){
          s.college.board=true;s.college.tracks=replay==='board'?['jason']:seven;
          if(replay==='center'){s.college.tracks.push('judy');s.college.guest='judy';}
        }
      }
      if(preview||['netanyahu','playback','wing','nameless','invitation','encore'].includes(replay)){
        const chapterStep=preview?4:{netanyahu:4,playback:4,wing:4,invitation:2,encore:5,nameless:0}[replay];
        Object.assign(s,{map:5,seen:5,done:[...stops],atNameless:true,reunion:true,nameless:{step:chapterStep},college:{completed:true,guest:'judy',tracks:['jason','ramya','mei','luna','gpt','yhwh','jarrod','judy']}});
        if(preview||replay==='netanyahu'||replay==='playback')Object.assign(s.nameless,{direct:true,preview});
        if(replay==='playback')s.nameless.playback=true;
      }
      if(replay==='post')s.garden={completed:true};
      if(replay==='garden'||replay==='post'){
        s.seen=3;s.done.push(30,31,33);s.xy=[646,356];
      }
      if(['hall','exchange','final','home','label'].includes(chapter)){
        s.map=4;s.seen=0;s.done.push(46);s.wins.push(11);s.split=true;
        s.wins.push(6,7,8);
        s.done.push(30,31,32,33,34,35,36,37,38,39);
        s.items.push('ribbon','pick');
        Object.assign(s.wear,{yhwh:'ribbon',gpt:'pick'});
      }
      if(replay==='exchange'){
        s.seen=4;s.done.push(40,41);
      }
      if(['final','home','label'].includes(chapter)){
        s.split=false;s.seen=4;s.wins.push(9);s.done.push(40,41,42,43,44);
        s.items.push('ribbon');s.wear.luna='ribbon';
      }
      if(replay==='home'||replay==='label'){
        s.wins.push(10);s.done.push(45);s.reunion=true;s.map=5;s.seen=0;
      }
      if(replay==='label'){s.done.push(50,51);s.seen=5;}
      if(gate){
        if(!s.map)s.map=1;
        const point=s.map===4?4:8;
        s.seen=s.map;
        for(let i=0;i<point;i++)s.done.push(10*s.map+i);
        if(point===8)s.wins.push(3*(s.map-1),3*(s.map-1)+1);
        const [x,y]=FarmSixPlaces.get(s.map).points[point];
        s.xy=[x,y+18];
        launch();field.playScene(point);return;
      }
      launch();
      if(replay==='label')field.playScene(2);
      if(replay==='backstage'||replay==='trainer'||replay==='storm')field.playScene(9);
      if(replay==='garden'||replay==='post'||replay==='yard'||replay==='exchange')field.playScene(2);
      if(replay==='final')field.playScene(5);
    }else if(s.phase==='adventure')launch();
    else if(s.phase==='mall')mall();
    else if(s.phase==='team')arrive();
    else if(s.phase==='phone')phone();
    else {save();intro();}
  }
  return {open,chapters,canStart,reunited,season,progress,back:()=>!!active?.back()};
})();

