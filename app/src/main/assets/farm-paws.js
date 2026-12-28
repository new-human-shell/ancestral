/* The Long Way Round. Solomon's side of the same house. No timer,
   inventory of lives, real camera access, or changes to the player's age. */
'use strict';
window.FarmPaws=(()=>{
  const {get,show,event,text,fine,today,actions}=FarmPage;
  const A=FarmPawsArt,W=FarmPawsWorld,M=FarmPawsMotion;
  const key=older=>older?'paws-film':'paws';
  const read=older=>FarmLife.household?get(key(older),{}):{};
  const effect=notes=>FarmDevices.sound(notes);
  const mine=()=>!!FarmLife.household;
  const clamp=(a,lo,hi)=>Math.max(lo,Math.min(hi,a));
  const when=()=>FarmDay.time();
  const count=q=>W.people.filter(k=>q.marks?.[k]!=null).length;
  const preferStill=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function messages(date){
    if(!mine()||FarmYears.future())return [];
    return (read(false).lines||[]).filter(m=>m.date===date);
  }
  function entry(hint){
    if(!mine())return;
    const older=FarmYears.future(),started=read(older).spot;
    return [hint==='remote'?'Send in Solomon':older?'The part Mei left in':started?'The long way round':'Walk as Solomon',
      ()=>start(hint),'paws',older?'A little film at floor level.':started?'Back to '+W.rooms[started.room].title.toLowerCase()+'.':
        'Climb the house from the floor up.'];
  }
  const buttons=[['left','◀','Left'],['right','▶','Right'],['down','▼','Drop to a lower shelf'],
    ['jump','Jump','Jump'],['paw','Paw','Play with what’s nearby']];
  function start(first){
    if(!mine())return;
    const older=FarmYears.future(),still=preferStill(),fromSave=read(older).spot;
    const top='<div data-score="paws" class="paw-stage" tabindex="-1">'+
      '<div class="paw-top"><button type="button" data-act-paw="guide">Trail</button><b class="paw-name"></b>'+
      '<button type="button" data-act-paw="present">Present</button></div>'+
      '<div class="paw-screen"><canvas aria-label="Solomon’s house. Tap a shelf to jump there, or choose a stop in Trail." tabindex="0"></canvas>'+
      '<div class="paw-notice" role="status"></div><div class="paw-sheet" hidden></div></div>'+
      '<div class="paw-foot"><div class="paw-hint"></div><div class="paw-deck">'+
      buttons.map(([id,label,title])=>'<button type="button" data-paw="'+id+'" aria-label="'+title+'">'+label+'</button>').join('')+
      '</div></div></div>';
    const root=show(older?'Solomon · A little film':'Solomon',top,[],'paws');
    const el=x=>root.querySelector(x),surface=el('.paw-screen'),sheet=el('.paw-sheet'),canvas=el('canvas'),banner=el('.paw-notice');
    const title=el('.paw-name'),hint=el('.paw-hint'),guide=el('[data-act-paw="guide"]');
    const pad=el('.paw-deck'),pawn=el('[data-paw="paw"]');
    const camera={x:0,y:0},held=new Map(),stop=new AbortController();
    let room,s,base,a,last=0,dead=false,frame,marker=null,routeTo=null,freeze=false,flash=0,sceneTime=0;
    let oldSpot=null,oldCue='',focus=0,walkTime=0;
    const q=()=>read(older);
    function save(patch){
      if(!mine()||dead||older!==FarmYears.future())return false;
      return FarmLife.merge({[key(older)]:{...q(),...patch}});
    }
    function line(id,who,body){
      if(older||q().lines?.some(m=>m.id===id))return;
      const t=when(),m={id,date:today(t),at:t.minutes<389?t.minutes+1440:t.minutes,who,body};
      save({lines:[...(q().lines||[]),m].slice(-30)});
    }
    function checkpoint(){
      if(!s||s.feet==null)return;
      const spot={x:Math.round(s.x),dir:s.dir,ledge:s.feet,room:room.key};
      const id=JSON.stringify(spot);
      if(id!==oldSpot&&save({spot}))oldSpot=id;
    }
    function listen(el,event,handle,opt={}){
      el.addEventListener(event,handle,{...opt,signal:stop.signal});
    }
    function clear(){
      held.clear();root.querySelectorAll('.paw-deck .pressed').forEach(b=>b.classList.remove('pressed'));
    }
    function quit(){
      if(dead)return;
      checkpoint();dead=true;stop.abort();observer.disconnect();cancelAnimationFrame(frame);
    }
    function done(){quit();closeModal();}
    function present(){quit();FarmDay.present();}
    function say(value,duration=2.8){
      banner.textContent=value;banner.hidden=false;flash=duration;
    }
    function setRoom(id,spawn,entered=false){
      const prev=room?.key;
      room=W.build(id,older);base=A.backdrop(room,when());
      const exit=room.things.find(t=>t.id==='to-'+prev);
      const pos=spawn||(exit?{x:exit.x,ledge:exit.ledge,dir:exit.x<room.w/2?1:-1}:{x:88,ledge:0});
      s=M.make(room,pos);marker=null;oldCue='';focus=0;walkTime=0;
      checkpoint();resize();
      const seen=q().seen||[];
      if(!seen.includes(id)){
        save({seen:[...seen,id]});
        if(entered)say(room.title,1.8);
      }
    }
    function redraw(){
      const ledge=s.feet||0,x=s.x,dir=s.dir;
      room=W.build(room.key,older);s=M.make(room,{x,dir,ledge});
      base=A.backdrop(room,when());oldCue='';
    }
    function resize(){
      if(dead||!surface.clientWidth)return;
      const w=surface.clientWidth,h=surface.clientHeight;
      const zoom=Math.max(1,Math.min(4,Math.round(Math.min(h/214,w/170))));
      canvas.width=Math.round(w/zoom);canvas.height=Math.round(h/zoom);a=FarmPlacesArt.kit(canvas);
      cameraAt(0,true);render();
    }
    function cameraAt(dt,forced=false){
      if(!a||!s)return;
      const fit=(v,span,size)=>span>=size?(size-span)/2:clamp(v,0,size-span);
      const targetX=fit(s.x-a.w*.5+clamp(a.w*.12,12,29)*s.sway,a.w,room.w);
      // Do not send the entire room up after a routine hop.
      const level=s.leg?Math.min(room.platforms[s.leg.b].y,s.y):s.y;
      const centre=s.feet==null?clamp(camera.y,level-a.h*.72,level-a.h*.27):s.y-a.h*.68;
      const targetY=fit(centre,a.h,room.h);
      const speed=forced||still?1:1-Math.exp(-10*dt);
      camera.x+=(targetX-camera.x)*speed;
      camera.y+=(targetY-camera.y)*speed;
    }
    function render(){
      if(!a||!room||!s)return;
      const near=M.close(s,room),snapshot=q();
      A.draw(a,base,room,snapshot,s,camera,{still,older,guide:marker,near});
      const line=freeze?'':s.aim?(marker?'Going to '+marker.label.toLowerCase():'A little jump')+' · steer to stop':
        near?'Paw · '+near.label:s.feet==null?'Steer while you fly':s.idle>6?'Trail can take you to any ledge.':'Touch a shelf or run and jump.';
      if(line!==oldCue){
        oldCue=line;hint.textContent=line;
        pawn.textContent=near?.id.startsWith('to-')?'Enter':near?'Paw':'Mew';
        title.textContent=room.title+' · '+count(snapshot)+'/4';
      }
    }
    function advance(now){
      if(!root.isConnected||!modal.open||!mine()){quit();return;}
      const dt=last?Math.max(0,Math.min(.06,(now-last)*.001)):0;last=now;
      if(!document.hidden&&s){
        if(!freeze){
          const values=[...held.values()],axis=values.filter(a=>a==='left'||a==='right').at(-1);
          const input={dir:axis==='left'?-1:axis==='right'?1:0,high:values.includes('jump'),duck:values.includes('down')};
          if(flash>0){flash-=dt;if(flash<=0)banner.hidden=true;}
          const item=M.advance(s,room,input,dt);
          if(item){
            marker=null;checkpoint();
            if(item.id)reach(item);
          }
          if(s.feet!=null&&!s.aim&&Math.abs(s.vx)<1&&s.idle>.18&&s.idle<.29)checkpoint();
          if(walkTime>0&&s.aim){walkTime-=dt;if(walkTime<=0){M.cancel(s);routeTo=marker=null;say('Try a nearer shelf first.');}}
          cameraAt(dt);
        }else if(!still){
          // Keep the face and tail alive behind a conversation.
          s.t+=dt;s.age+=dt;
          if(s.action&&s.age>.57&&s.action!=='sleep')s.action='';
          for(const part of s.effects){part.t+=dt;part.y+=part.vy*dt;part.x+=part.vx*dt;}
        }
        sceneTime+=dt;
        if(!freeze||sceneTime>.055){render();sceneTime=0;}
      }
      frame=requestAnimationFrame(advance);
    }
    function resume(){
      if(dead)return;
      freeze=false;sheet.hidden=true;sheet.replaceChildren();clear();
      pad.inert=false;guide.disabled=false;hint.textContent='';oldCue='';last=0;
      canvas.focus({preventScroll:true});render();
    }
    const back=['Keep walking',resume,'walk'];
    function showSheet(name,body,rows=[]){
      freeze=true;guide.disabled=true;pad.inert=true;clear();banner.hidden=true;flash=0;
      checkpoint();sheet.hidden=false;sheet.scrollTop=0;
      sheet.className='paw-sheet'+(a&&s.y-camera.y>a.h*.57?' paw-above':'');
      sheet.innerHTML='<h3></h3><div class="paw-blurb">'+(Array.isArray(body)?body:[body]).filter(Boolean).map(text).join('')+
        '</div><div class="paw-rows"></div>';
      sheet.querySelector('h3').textContent=name;
      actions(rows,sheet.querySelector('.paw-rows'));
      const first=sheet.querySelector('button');
      if(first)first.focus({preventScroll:true});
    }
    function boot(){
      showSheet(older?'A film at floor level':'A warm place to sit',older?[
        'Mom left the camera running beside the cat bed. Every so often a whole person walks past, from the ankles down.',
        'Follow his four gold paw prints or take the passage underneath. The film remembers where you stopped.'
      ]:[
        'Four people are very busy. Find a gold paw print and offer to help.',
        'Tap a shelf to land on it, or steer and hold Jump. Try Paw beside something interesting.'
      ],[['Start at the box',()=>{
        save({started:true});resume();say('Look for the gold paw above the open book.');
      },'play'],['How to move',help,'learn']]);
    }
    function help(){
      showSheet('Four feet',[
        'Hold ◀ or ▶ to run. Hold Jump for a high leap. A quick tap gives you a smaller jump. You can turn in the air.',
        '▼ drops through a shelf. On the floor hold it to creep. Paw plays with a nearby thing or goes through a door.',
        'Tap a shelf to climb there. Tap a toy to play. A turn, a jump, or a drop cancels the route.',
        'Trail offers a guided walk to every room and every stop. There is no rush. Your last perch is saved.',
        'Keyboard · arrows or WASD, Space to jump, E to use, T for Trail.'
      ],[q().started?back:['Back to the box',boot,'start']]);
    }
    function unlocked(){return older||count(q())===4;}
    function travel(thing){
      if(!thing)return;
      resume();
      marker=thing.id?thing:null;walkTime=14;
      if(!M.aim(s,room,thing)){marker=null;routeTo=null;M.cancel(s);say('Try a nearer shelf.');}
    }
    function destination(roomKey,stopId){
      if(roomKey==='eaves'&&!unlocked())return needHelp();
      routeTo={roomKey,stopId};next();
    }
    function next(){
      if(!routeTo)return;
      const {roomKey,stopId}=routeTo;
      const path=W.way(room.key,roomKey);
      const id=path.length>1?'to-'+path[1]:stopId;
      const target=id&&room.things.find(t=>t.id===id);
      if(path.length===1||!target)routeTo=null;
      if(target)travel(target);else resume();
    }
    function reach(t){
      if(t.id.startsWith('to-')){
        const k=t.id.slice(3);
        if(k==='eaves'&&!unlocked()){routeTo=null;needHelp();return;}
        setRoom(k,null,true);
        if(routeTo)next();
        return;
      }
      routeTo=null;M.gesture(s,'bat');story.visit(t);
    }
    function missing(){
      return W.people.filter(id=>q().marks?.[id]==null).map(id=>[
        FarmLife.names[id]+' · '+W.friends[id].what,()=>destination(W.find(id),id),'find-'+id,W.rooms[W.find(id)].title
      ]);
    }
    function needHelp(){
      showSheet('Just out of reach','Four ends of a long blanket. Once each person has let go of a corner I can climb up. Who still needs help?',[
        ...missing(),back
      ]);
    }
    function lost(remoteOnly=false){
      const rows=W.movable().filter(v=>!remoteOnly||v.kind==='remote');
      showSheet('Follow your nose',rows.length?'Someone thought they put these away.':'Nothing else is loose. Someone may have picked it up.',[
        ...rows.map(t=>[t.label,()=>destination(t.room,t.id),'find-'+t.kind,t.from]),back
      ]);
    }
    function nearby(){
      showSheet(room.title,'Tap a name and Solomon will find a way there.',[
        ...room.things.map(t=>[t.label,()=>{routeTo=null;travel(t);},'near-'+t.id]),back
      ]);
    }
    function rooms(){
      showSheet('The seven rooms','Take a short walk between the rooms. Turn to stop anywhere.',[
        ...Object.entries(W.rooms).filter(([k])=>k!==room.key).map(([k,v])=>[
          v.title,()=>destination(k),'room-'+k,k==='eaves'&&!unlocked()?'Four warm corners':q().seen?.includes(k)?'Been here':''
        ]),back
      ]);
    }
    function trail(){
      const left=missing();
      showSheet(older?'The spare footage':'The long way round',left.length?
        'There are '+left.length+' more hands to find. You can ask for a guided walk at any time.':
        'The four corners are loose. Look for a square of light on the highest shelf.',[
          ['On this side of the room',nearby,'nearby',room.title],
          ['Find another room',rooms,'rooms'],!older&&['Something missing?',()=>lost(),'lost'],
          ...left,!left.length&&['The very top',()=>destination('eaves','rest'),'roof'],
          story.nextMoth(),['See what happened',story.album,'album'],
          ['How to move',help,'learn'],back,['Leave the box',done,'quit']
        ]);
    }
    function act(){
      if(freeze||dead)return;
      const thing=M.close(s,room);
      routeTo=marker=null;M.cancel(s);
      if(thing){reach(thing);return;}
      if(s.feet==null){M.gesture(s,'bat');return;}
      M.gesture(s,'call');M.spit(s,'purr',2);effect([7,9,7]);
      say(['Mrrp?','Someone answers from another room.','A second, much louder question.','A drawer opens. No. A different drawer.'][focus++%4]);
    }
    function input(code,id){
      if(freeze||dead||held.has(code))return;
      held.set(code,id);el('[data-paw="'+id+'"]').classList.add('pressed');
      if(id==='paw')return act();
      M.cancel(s);routeTo=marker=null;
      if(id==='jump')M.jump(s);
      if(id==='down')M.drop(s);
    }
    function end(code){
      const id=held.get(code);if(!id)return;held.delete(code);
      if(![...held.values()].includes(id))el('[data-paw="'+id+'"]').classList.remove('pressed');
    }
    for(const b of pad.children){
      listen(b,'pointerdown',e=>{
        if(e.button||freeze)return;
        e.preventDefault();b.setPointerCapture(e.pointerId);input('p'+e.pointerId,b.dataset.paw);
      });
      listen(b,'pointermove',e=>{
        const code='p'+e.pointerId,id=held.get(code);
        if(id!=='left'&&id!=='right')return;
        const under=document.elementFromPoint(e.clientX,e.clientY)?.dataset.paw;
        if((under==='left'||under==='right')&&id!==under){end(code);input(code,under);}
      });
      for(const type of ['pointerup','lostpointercapture','pointercancel'])listen(b,type,e=>end('p'+e.pointerId));
      listen(b,'click',e=>{
        if(e.detail!==0||freeze)return;
        const code='key-'+b.dataset.paw;
        input(code,b.dataset.paw);setTimeout(()=>end(code),145);
      });
    }
    listen(canvas,'pointerdown',e=>{
      if(freeze||e.button!==0)return;
      e.preventDefault();canvas.focus({preventScroll:true});routeTo=null;
      const b=canvas.getBoundingClientRect();
      travel(M.pick(room,Math.round(camera.x)+(e.clientX-b.left)/b.width*a.w,
        Math.round(camera.y)+(e.clientY-b.top)/b.height*a.h));
    });
    const keys={arrowleft:'left',arrowright:'right',arrowup:'jump',arrowdown:'down',a:'left',d:'right',w:'jump',
      s:'down',' ':'jump',e:'paw',enter:'paw'};
    listen(document,'keydown',e=>{
      if(freeze||e.altKey||e.ctrlKey||e.metaKey||!root.isConnected)return;
      const k=e.key.toLowerCase();
      if(['enter',' '].includes(k)&&e.target.closest?.('button'))return;
      if(k==='t'&&!e.repeat){e.preventDefault();trail();return;}
      if(keys[k]){e.preventDefault();if(!e.repeat)input('k'+k,keys[k]);}
    });
    listen(document,'keyup',e=>end('k'+e.key.toLowerCase()));
    listen(guide,'click',trail);listen(el('[data-act-paw="present"]'),'click',present);
    listen(window,'blur',clear);
    listen(document,'visibilitychange',()=>{clear();last=0;checkpoint();});
    listen(modal,'close',()=>{if(!root.isConnected||!modal.open)quit();});
    const observer=new ResizeObserver(resize);observer.observe(surface);
    const story=tales({s:()=>s,q,older,save,line,say,showSheet,back,resume,travel,destination,redraw,room:()=>room,done,present});
    setRoom(fromSave?.room||'den',fromSave||{x:90,ledge:1});
    if(first==='remote'&&!older)lost(true);
    else if(!q().started)boot();
    else resume();
    render();frame=requestAnimationFrame(advance);
  }

  // A family of four, and the negotiation of one afternoon's patch of sun.
  function tales(H){
    const {s,q,older,save,line,say,showSheet,back,resume,travel,destination,redraw,room,done,present}=H;
    const act=(tag,note)=>{
      M.gesture(s(),tag);if(tag==='purr')M.spit(s(),'purr',4);
      if(note)effect(note);
    };
    const idOf=id=>key(older)+'-'+id;
    const mark=id=>(q().found||[]).includes(id);
    const seen=id=>{
      if(!mark(id))save({found:[...(q().found||[]),id]});
    };
    const row=(id,label)=>[label,()=>destination(W.find(id),id),'go-'+id];
    const names=FarmLife.names;
    const echoes={
      ramya:['The book opens by itself to the page on the right.','I pull the blue ribbon. There are two little holes where the end went through a set of very small teeth.'],
      mei:['On the back of a receipt, Mom has written the distance between two paws.','She has about three hundred pictures of him. I have always thought this empty sling was one of the best.'],
      jason:['A square of blank space in a printed proof. It is annotated “Solomon’s contribution.”','My first guess was that Dad had invented a new language with an exceptionally long name.'],
      luna:['That hand holding up the cat’s whole head. I thought I was so strong.','I pat the edge of the screen. He pats it back. For a moment I get the timing exactly right.']
    };
    function person(id){
      const friend=W.friends[id],pick=q().marks?.[id];
      function answered(n){
        const first=q().marks?.[id]==null;
        if(first){
          save({marks:{...q().marks,[id]:n}});
          event(idOf(id),older?'A few seconds of Solomon’s film with '+names[id]+'.':'Solomon visited '+names[id]+'. '+friend.choices[n][1]);
          line(id,id==='luna'?'mei':id,n===0?({
            ramya:'I have been allowed half a book.',mei:'Very good assistant. His hourly rate is a bite of my breakfast.',
            jason:'Solomon just made a substantial improvement to chapter three.',luna:'Her hand is busy. She says we can come see.'
          })[id]:friend.line);
          if(count(q())===4)line('cloth','ramya','Who has the fourth corner? I am slowly being dragged off the sofa.');
        }
        act('purr',[4,7,11]);
        const k=read(false).marks?.[id];
        showSheet(older?names[id]+' · on the film':friend.what,[
          older?k==null?friend.later:echoes[id][k]:friend.choices[n][1],
          first&&count(q())===4?'The last corner comes loose. A narrow strip of afternoon opens over the library.':''
        ],[count(q())===4&&row('rest','Climb up to the light'),n!=null&&['Stay a little longer',()=>{
          resume();s().action='';s().idle=8.2;say(older?'The film runs very slowly here.':'Nobody moves.',2);
        },'nap'],back]);
      }
      if(pick!=null)return answered(pick);
      if(older){
        const k=read(false).marks?.[id];
        return showSheet(names[id]+' · floor level',k==null?'The corner of the picture is dark. Someone lifts a foot and for a moment I can see again.':friend.later,[
          ['Go back three frames',()=>answered(k??0),'film'],back
        ]);
      }
      showSheet(friend.what,friend.intro,[...friend.choices.map(([label],i)=>[label,()=>answered(i),'choice'+i]),back]);
    }
    function busiest(){
      const busy=FarmGame.inspect().actors.filter(p=>['mei','ramya','jason'].includes(p.role)&&!p.asleep&&!!p.activity);
      const order=body=>/laptop|code|write|key|work/i.test(body)?3:/book|read|cloth|sew/i.test(body)?2:1;
      return busy.sort((a,b)=>order(b.activity)-order(a.activity))[0]?.role||
        ['mei','jason','ramya'][Math.floor(when().minutes/60)%3];
    }
    function lap(){
      const id=busiest(),who=names[id];
      if(older)return showSheet('One more minute',[
        'The trouble with watching these videos is that the person holding the camera disappears.',
        'Then there’s a sneeze, very close and very loud. “Sorry, kitty.” I turn it up and listen again.'
      ],[row('film','Find the screen'),back]);
      const address={
        jason:'Two fingers are sticking out under the cat. Somehow he is still typing.',
        mei:'She props her elbow on a cushion and keeps right on reading.',
        ramya:'She has to turn the page with her chin. She seems very pleased with the arrangement.'
      };
      showSheet('No vacancy',who+' looks busier than anybody else. There’s just room for a cat between two very much occupied hands.',[
        ['Settle in',()=>{
          seen('doze');save({lap:id});act('sleep',[4,2,0]);line('lap-'+id,id,'I cannot move. Please send water and a much longer cable.');
          showSheet('Most helpful',address[id],[['Dream a little',()=>{resume();s().action='';s().idle=8.2;},'sleep'],back]);
        },'sit'],back
      ]);
    }
    function toy(t){
      const k=t.kind,from=t.from;
      const end={remote:'the nightstand',charger:'the library chair',sock:'the basket',truck:'the pile by the steps'}[k];
      const second=from==='the sofa'?'the front mat':'the sofa';
      const title=t.label;
      function bat(to){
        if(!FarmHearth.catMove(k,from,to)){
          redraw();return showSheet('Something shifted','A hand got there first. Follow the scent again.',[back]);
        }
        redraw();act('bat',[0,7,4]);seen(t.id);
        save({moves:{...q().moves,[k]:{from,to}}});
        event(idOf(k),'Solomon nudged '+title.toLowerCase()+' out of '+from+'.');
        line(k+'-'+to,'mei','If you’re looking for '+({remote:'the remote',charger:'a charger',sock:'that sock',truck:'the truck'})[k]+', try '+to+'.');
        if(k==='remote'&&to==='the nightstand')line('television','ramya','Who turned the volume up one click?');
        showSheet('Two good paws',[
          'It was '+(/^the /.test(from)?'by ':'')+from+'. It is now by '+to+'.',
          k==='remote'?'A small red light goes on and off. There’s a surprised little sound from the next room.':'A head appears over the edge. Then a much smaller head.'
        ],[back,['Back to the house',done,'quit']]);
      }
      showSheet(title,'The end is hanging out just far enough to hook a claw around it.',[
        from!==end&&['Nudge it back',()=>bat(end),'put',end],['Take it over to '+second,()=>bat(second),'hide'],back
      ]);
    }

    const trail=['moth','print','mint','star','pin','smudge','train'];
    const clues=[
      'A bit of gold is trying to get out of a crease in the rug. As soon as I bat it, it flies up into the light.',
      'Gold dust on a sheet of very warm paper. A tiny shadow moves from one blank line to the next.',
      'It lands on the basil. The back of my nose suddenly feels enormous. After the sneeze, there are no passengers on the basil.',
      'For an instant the little star has six points. Two of them move.',
      'The point of light is coming from a coat button. The button casts a shadow with two wings.',
      'A white patch on the picture. A little white train with a golden passenger at every window.',
      'The lost ticket is a fleck of silver. The last passenger climbs onto it, turns around twice and folds its wings.'
    ];
    function nextMoth(){
      const i=q().flutter||0;
      return i>0&&i<trail.length&&row(trail[i],'The gold moth · '+W.rooms[W.find(trail[i])].title);
    }
    function flutter(i){
      if((q().flutter||0)===i){
        save({flutter:i+1});seen(trail[i]);act('bat',[11,14,16]);
      }
      const over=i===trail.length-1;
      if(over){
        event(idOf('train'),'A tiny passenger went round the house on a ticket the size of a fingernail.');
        line('moth','mei','I have been trying to photograph the same moth for forty minutes.');
      }
      showSheet(over?'A very small fare':'A speck of gold',[
        clues[i],over&&'I stand guard over the ticket until the train has pulled away.'
      ],[!over&&nextMoth(),over&&row('film','Go to the little screen'),back]);
    }
    function secret(id){
      seen(id);
      const cold=mark('cold'),both=cold&&mark('secret');
      if(both&&!q().click){
        save({click:true});event(idOf('click'),'The cat could hear a clock on both sides of the wall.');
        line('click','mei','He’s found that spot again.');line('click2','ramya','I’ll go get you.');
      }
      showSheet(id==='cold'?'A cold square':'The other side',[
        id==='cold'?'This metal box is always cold. I hear two pairs of feet coming down the hall. Both sets stop at once.':
          'A thread of cold air escapes from a hole in the boards. I press one ear to the floor and close the other one.',
        both?'Six little clicks. Then a seventh, from somewhere else. I wait. The box remains exactly as it was.':'A click behind the wall.'
      ],[!both&&(cold?row('secret','Find the back of the wall'):row('cold','Follow the cold air')),back]);
    }
    function ending(){
      function stay(reply){
        const earlier=read(false),n=q().ending??reply;
        if(q().ending==null){
          save({ending:n});
          event(idOf('ending'),older?'In a little film of the cat I saw the hands holding the corners.':'Solomon helped four people make a square of afternoon.');
          line('square','ramya',reply?'There’s a furry little tent in the light. Does anyone need their blanket back?':'We’re all on the floor now if anyone is looking for us.');
        }
        act('sleep',[0,4,7,null,9,7]);
        const early=[
          'The first hand turns palm up and the next one rests on it. The blanket sinks gently under my weight. All four people lie down round the edges.',
          'I poke my head under it. Four hands agree at once to leave it very still. The light comes through the little spaces in the weave.'
        ];
        showSheet(older?'In the reflection':'Exactly enough room',[
          older?earlier.ending===1?'There’s the bit where he goes under the blanket. I remember it being the size of a room.':
            'There, in the window behind him. Four people at the corners of a square. One pair of feet comes right up off the floor.':
            early[n],
          older?n===0?'I rewind to catch the sound of my own laugh. Somebody else laughed at exactly the same time.':
            'I stop at the very last frame. For years I thought the camera was on a table. In the reflection I can see two very small hands holding it.':
            'One of the people is asking the others, very quietly, if we can do this again tomorrow.'
        ],[['Leave it here a little longer',()=>{resume();s().action='';s().idle=8.2;},'nap'],['The way home',present,'present'],back]);
      }
      if(q().ending!=null)return stay(q().ending);
      showSheet('A square of afternoon',older?[
        'The last few seconds are all washed out. A cat steps in front of the lens. For an instant I can see the whole room.'
      ]:[
        'The four corners of the blanket lift. A square of sunlight slips free and settles in the middle.',
        'They wait to see what I will do.'
      ],[[older?'Listen':'Sit right in the middle',()=>stay(0),'middle'],[older?'Keep the last frame':'Go underneath',()=>stay(1),'below'],back]);
    }
    const moments={
      home:'Somebody bought me a very expensive bed. They also gave me this box, which is exactly the right size.',
      film:'The little black screen is still warm. I look into it. An orange cat looks back. I go round behind it and meet the end of a cable.',
      smudge:'An oval of dust where one edge of the picture used to be. It smells faintly of a different house.',
      mint:'I put my nose in the basil, then spend the next minute trying to take it back out.',
      frog:'A little frog folded from a page of music. I tap its back. It jumps over my head. My ears are a little slow to recover.',
      kettle:'The kettle is doing a very accurate impression of the sound just before the door opens.',
      spool:'One turn. Two turns. There is no apparent limit to the length of this small object.',
      proof:'A little rectangle of red ink around a single word. There is a space for a cat directly underneath.',
      mouse:'A mouse, apparently. One of the more disappointing things you can find on a desk.',
      plane:'The pointy end has been folded over twice. Someone has learned an important lesson about where to stand.',
      print:'This machine eats pieces of paper. It gives them back a little warmer, one at a time.',
      curtain:'Three threads out. Four. Five. The curtain is getting longer.',
      clock:'A thin black line tries to slip past the top. I catch it every sixty seconds.',
      sleep:'A head-shaped hollow in the pillow. It is possible to occupy almost all of this enormous bed by lying exactly in the wrong place.',
      pin:'An old coat button. Tilt it a little and make the whole wall light up.',
      car:'An officer has parked across two spaces. I sit down behind the wheels and wait for instructions.',
      hello:'The red string is just long enough to go under the wall. There’s a voice at the end of it asking if somebody can put the cat on.',
      star:'A star so sticky that, briefly, I have a gold paw.',
      shell:'The cup is empty. I put a paw inside. Now there is something in there.',
      bean:'A glass jar with a dried bean inside. The glass is too thick to hear its name.',
      cent:'A round copper coin. I push it along until it stands on edge. Nobody is here to see this.',
      train:'The last car of a paper train. One ticket has yet to be punched.',
      shadow:'Three large shadows and one very short shadow. The short one is trying to sit on the end of mine.',
      pinwheel:'I lift one paw. The wheel stops. I put it down. The wheel goes round again.',
      high:'From here the box looks even better.'
    };
    function visit(t){
      const id=t.id;
      if(W.people.includes(id))return person(id);
      if(t.kind&&!older)return toy(t);
      if(id==='cold'||id==='secret')return secret(id);
      if(id==='doze')return lap();
      if(id==='rest')return ending();
      if(trail.indexOf(id)>=0&&trail.indexOf(id)<=(q().flutter||0))return flutter(trail.indexOf(id));
      if(id==='film'&&q().flutter===trail.length)return showSheet('One good picture',[
        'Of all the places the moth could have landed, it picked the only one right behind my ear.',
        older?'I pause on the blurry bit. Somebody behind the camera says, “Finally.”':'The camera makes a tiny noise. Then about thirty more.'
      ],[back]);
      seen(id);
      const more={train:row('moth','Find the passenger'),home:row('ramya','Find a busy person'),
        hello:row('car','Call the police'),spool:row('mei','Find the loose end'),sleep:row('doze','Find a lap'),
        plane:row('frog','Chase the next fold'),high:row('home','Return to the box')};
      showSheet(t.label,[moments[id],older&&id==='home'&&'A box that small is still big enough for the whole film.'],[more[id],back]);
    }
    function album(){
      const touched=W.people.filter(k=>q().marks?.[k]!=null);
      const rows=touched.map(k=>[names[k],()=>person(k),'revisit-'+k,
        older?'A few seconds at floor level':W.friends[k].choices[q().marks[k]][0]]);
      showSheet(older?'The pieces of the film':'Tracks in the house',[
        count(q())+' / 4 corners. '+(q().seen?.length||1)+' / 7 rooms.',
        q().click&&'The wall is cold on both sides.',
        q().flutter===trail.length&&'The little passenger has a ticket.',
        ...Object.entries(q().moves||{}).map(([k,v])=>W.labels[k]+' went to '+v.to+'.')
      ],[...rows,q().ending!=null&&['The last square',ending,'repeat'],back]);
    }
    return {visit,nextMoth,album};
  }
  FarmLife.register({paws:start});
  return {entry,messages};
})();
