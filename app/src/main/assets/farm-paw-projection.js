/* Reversible play and projection. Both windows use one controller.
   A failed move in one otherwise legal exposure spends a quiet beat.
   When a camera fires its strip stops and the second keeps running. */
'use strict';
window.FarmPawProjection=(()=>{
  const S=FarmPawState,M=FarmPawModel,T=FarmPawStages,U=FarmPawStudio,R=FarmPawReels;
  const H=FarmPawHand,A=FarmPawTokens,B=FarmPawBoards,J=FarmPawSound;
  const {open,text,fine,label,chunk,grid,slot,status,get,put,tell,buttons,page,canvasAt,escape}=H;
  const heading=m=>['A','B','A + B'][m];
  const leaves=()=>open('paw-desk');
  function ticket(i,m=0,n=null){
    const s=S.read(),studio=n!=null,set=studio?U.source(s,n):null;
    if(studio?(!set||![0,1,2].includes(m)):!S.open(s,i,m))return null;
    const specs=studio?U.group(set,m):M.group(i,m);
    const stored=()=>studio?U.film(S.read(),n,m):S.clip(S.read(),i,m);
    function mark(film,boards,what,future=''){
      const s=S.read();
      if(studio)U.save(s,n,m,film,boards,future);
      else S.save(s,i,m,film,boards,what,future);
    }
    const back=()=>studio?FarmPawWorkroom.room(n):FarmPaw.reel(i);
    const view=()=>studio?FarmPawWorkroom.cut(n,m):FarmPaw.finish(i,m);
    const title=specs[0].title;
    const shot=studio?'Gold collar to the striped rug. Blue to the dotted rug. Then Paw.':R[i].shot;
    const settings=specs.map(g=>studio?U.rules[g.law]:R[i].cuts[g.b][0]);
    return {i,m,n,specs,studio,set,stored,mark,back,view,title,shot,settings};
  }
  function screens(tape){
    const both=tape.m===2;
    return '<div class="dp-screen'+(both?' dp-split':'')+'">'+tape.specs.map((g,j)=>
      '<div class="dp-print">'+canvasAt('frame'+j,224,112,tape.settings[j],!j)+slot('sub'+j,'dp-sub')+'</div>').join('')+'</div>';
  }
  function makePainter(root,tape){
    const layers=tape.specs.map((g,j)=>FarmPlacesArt.kit(get(root,'frame'+j)));
    return function draw(boards,tick=0,old=null,part=1,key='',scent=false){
      tape.specs.forEach((g,j)=>{
        A.draw(layers[j],g,boards[j],tick,{old:old?.[j],part,action:key,scent,tag:g.b?'B':'A'});
      });
    };
  }
  function captions(root,tape,boards){
    tape.specs.forEach((g,j)=>{
      const word=g.b?'B':'A',s=boards[j],cap=g.caption(s);
      put(root,'sub'+j,H.cycle(cap,word));
      get(root,'frame'+j).setAttribute('aria-label',word+' · '+tape.settings[j]+'. '+cap+'. '+M.place(s.c)+'. '+g.feel(s));
    });
  }
  function play(i,m=0,n=null,setup={}){
    const t=ticket(i,m,n);
    if(!t)return leaves();
    const {specs,mark,stored}=t;
    const record=stored();
    const start=setup.reset?'':setup.film??record.film;
    let {boards,film}=M.run(specs,start);
    let future=setup.reset?M.clean(record.film):M.clean(setup.future??(setup.film!=null?'':record.future));
    let clue='',showHelp=false,scent=false,recommend='',findTail=false,tick=0;
    let active='',old=boards,changed=-1,seq='',pass=0;
    const still=H.quiet();
    mark(film,boards,setup.accept?'take':'open',future);
    const root=page(t.title,
      screens(t)+status('notice')+grid('move',4,'dp-pad')+grid('goal',2,'dp-finish')+
      grid('utility',4,'dp-tools')+slot('phrase','dp-hint')+grid('help',2)+slot('watch','dp-verbose')+
      chunk('How to play',text(t.shot)+specs.map((g,j)=>label((g.b?'B':'A')+' · '+t.settings[j])+g.help.map(text).join('')).join('')+
        (m===2?text('One set of paws moves both cats. A blocked cat waits. When one camera clicks, that half stays put. Finish the other half at your own pace.'):'')+
        text('Tap a place to approach it. Tap under Doctor to use a paw. Follow the star to the next prop. Undo works even after the camera clicks.')+
        fine('Keyboard · arrows or WASD, P / Paw, M / Call, T / Wait, Z / Undo, X / Redo, I / Look, H / Hint.'))+
      slot('tape','dp-timeline')+grid('extra'),[
        ['Back to the reel',t.back,'back'],H.room
      ],'','play');
    const draw=makePainter(root,t);
    const tint=()=>scent||showHelp;
    const done=()=>M.all(boards);
    const possible=k=>specs.some((g,j)=>M.can(g,boards[j],k));
    const eligible=()=>!t.studio&&!S.read().outtakes[i]&&!boards.some(q=>q.secret);
    const pressed=k=>recommend===k?'guided':'cmd';
    const pawLabel=()=>m===2?'Paw':specs[0].paw(boards[0])||'Paw';
    const name=k=>k==='p'?pawLabel():M.names[k];
    function paint(){
      const span=tick-changed;
      const part=still||changed<0?1:Math.min(1,(span+1)/3);
      draw(boards,tick,old,part,span<5&&changed>=0?active:'',tint());
    }
    function last(){
      if(done())return t.studio?'Two cats, two rugs. The film is in the box.':'The shutter clicks. Keep the film or turn it back.';
      if(film.length===S.limit)return 'The reel is full. Undo some turns, or start it again.';
      const changes=boards.map((b,j)=>b!==old[j]&&b.line&&(m===2?(specs[j].b?'B · ':'A · ')+b.line:b.line)).filter(Boolean);
      if(changes.length)return changes[changes.length-1];
      if(m===2)return 'Both strips hear you. A blocked cat waits.';
      if(film.length===0)return t.studio?t.shot:i===0?'Walk to the star. Use Paw for the spare cup.':t.settings[0];
      const s=boards[0],g=specs[0];
      if(!t.studio&&g.secret&&s.c===g.secret[0]&&eligible())return g.tooth;
      if(g.paw(s))return 'Try '+g.paw(s)+' here.';
      return g.feel(s);
    }
    function showPad(){
      const moves=['l','u','d','r','p','m','w','undo'];
      buttons(root,'move',done()?[]:moves.map(k=>{
        if(k==='undo')return ['Undo',undo,'undo','↶',null,!film.length,'rewind'];
        const tag=name(k);
        return [M.icons[k],()=>input(k),'go-'+k,tag,null,!possible(k)||film.length>=S.limit,pressed(k),H.clues[k]+' · '+tag];
      }));
      buttons(root,'goal',done()?[
        [t.studio?'Open the box':'See what happened',t.view,'finish',null,null,false,'go'],
        ['Watch it',()=>watch(i,m,n),'watch'],['One step back',undo,'uncut'],['Try again',reset,'retry']
      ]:[]);
      buttons(root,'utility',done()?[]:[
        ['Hint',()=>hint(false),'hint',null,showHelp],
        ['Look',eye,'look',null,scent],
        ['Redo',redo,'redo',null,null,!future],
        ['Reel',t.back,'reel']
      ]);
    }
    function eye(){
      stop();scent=!scent;
      if(!scent)clue='';
      render();
    }
    function hint(secret=false){
      if(done())return;
      stop();
      findTail=secret;showHelp=true;
      const result=M.steps(specs,boards,secret);
      recommend=result.path?.[0]||'';
      if(!recommend){
        clue=secret?'Try the outtake in a fresh single exposure.':'Try turning the film back. This arrangement has no short route from here.';
      }else{
        const k=recommend,g=specs.find((v,j)=>M.can(v,boards[j],k));
        const detail=k==='p'?(g?.paw(boards[specs.indexOf(g)])||'Paw'):M.names[k];
        clue=(secret?'Outtake · ':'')+'Try '+detail+' next.';
        if(film.length+result.path.length>S.limit)clue='Turn back a little to leave room for the rest of the film.';
      }
      render();
    }
    function conceal(){showHelp=false;findTail=false;clue='';recommend='';render();}
    function suggest(){
      if(!showHelp||!recommend||done())return;
      const k=recommend,secret=findTail;
      input(k);
      if(!done()&&film.length<S.limit&&(!secret||eligible()))hint(secret);
    }
    function notes(){
      const help=showHelp&&!done();
      const bonus=eligible();
      put(root,'phrase',help?cycleHint():'');
      buttons(root,'help',help?[
        recommend&&['Try '+M.names[recommend],suggest,'nudge','One suggested step',null,film.length>=S.limit,'go'],
        ['Fold up the hint',conceal,'hide'],
        bonus&&!findTail&&['Find the outtake',()=>hint(true),'secret']
      ]:[]);
      const body=specs.map((g,j)=>{
        const q=boards[j];
        return label((g.b?'B':'A')+' · '+t.settings[j])+text(M.place(q.c)+' · '+g.feel(q))+
          (q.line?fine(q.line):'')+(bonus&&g.tooth?fine('Outtake · '+g.tooth):'');
      }).join('');
      put(root,'watch',scent?body:'');
    }
    function cycleHint(){
      let line='';
      if(findTail)line=specs[0].tooth;
      else if(!t.studio&&i===0)line='The star marks the spare cup, then the table. Climb the ladders at the ends.';
      else if(!t.studio&&i===2)line='Wait until the roof of the bus is right under the hatch.';
      else if(!t.studio&&i===4)line='Wait in the little car until the lantern or ladder is directly above you.';
      else if(!t.studio&&i===5)line='Blue canopies hide Doctor completely.';
      else if(!t.studio&&i===7)line='A four-turn walk and a four-turn rest leave different echoes.';
      else if(t.studio)line='If one cat hits an edge the other can keep going.';
      return line?fine(line):'';
    }
    function render(){
      if(!root.isConnected)return;
      const keep=root.contains(document.activeElement);
      paint();
      captions(root,t,boards);
      tell(root,'notice',clue||last());
      showPad();notes();
      const glyphs=film.length?H.filmstrip(film.slice(-13)):'';
      put(root,'tape',label('Frame '+film.length,film.length?'Saved':'Ready')+glyphs);
      buttons(root,'extra',[
        !done()&&['Turn back to start',reset,'reset',null,null,!film],
        !done()&&film&&['Watch from the start',()=>watch(i,m,n),'review'],
        !done()&&stored().print&&['Last finished strip',()=>watch(i,m,n,{strip:stored().print}),'print'],
        !t.studio&&S.read().outtakes[i]&&['See the outtake',()=>FarmPawDreams.start(i),'tail'],
        [S.read().sound?'Quiet paws':'Hear Doctor',()=>{J.enable(!S.read().sound);render();},'sound'],
        (m!==2&&(t.studio||S.open(S.read(),i,1-m)))&&['Other exposure',()=>flip(i,m,n),'flip']
      ]);
      if(keep&&!root.contains(document.activeElement))root.focus({preventScroll:true});
    }
    function commit(next,what,k){
      old=boards;boards=next;changed=tick;active=k;
      clue='';recommend='';showHelp=false;findTail=false;
      mark(film,boards,what,future);
      const secret=boards.some((b,j)=>b.secret&&!old[j].secret);
      J.cue(done()?'win':secret?'secret':what==='take'?k:'undo',t.m===1?2:0);
      render();
    }
    function stop(){
      seq='';pass++;
    }
    function input(k,auto=false){
      if(!auto)stop();
      if(done()||film.length>=S.limit)return;
      const next=M.shoot(specs,boards,k);
      if(!next){tell(root,'notice','That way is blocked. Try another paw.');return;}
      film+=k;future='';
      commit(next,'take',k);
    }
    function jump(prefix,rest){
      stop();
      const next=M.run(specs,prefix);film=next.film;future=rest;
      commit(next.boards,'splice','');
    }
    function undo(){if(film)jump(film.slice(0,-1),film.slice(-1)+future);}
    function redo(){if(future)jump(film+future[0],future.slice(1));}
    function reset(){if(film)jump('',film+future);}
    function tap(j,x,y){
      if(done()||boards[j].done)return;
      const p=B.cell(x,y);
      if(p===boards[j].c&&!M.can(specs[j],boards[j],'p')){
        const g=specs[j];
        if(g.secret&&g.secret[0]===p)return input(g.secret[1]);
        tell(root,'notice',g.feel(boards[j]));return;
      }
      const path=M.seek(specs,boards,j,p);
      if(!path){tell(root,'notice','No clear path there yet. Try a ladder or use a paw.');return;}
      stop();seq=path;
      const tag=pass;
      const proceed=()=>{
        if(!seq||tag!==pass||!root.isConnected||done()||film.length>=S.limit)return;
        const k=seq[0];seq=seq.slice(1);
        input(k,true);
        if(seq)setTimeout(proceed,still?0:178);
      };
      proceed();
    }
    specs.forEach((g,j)=>H.touch(get(root,'frame'+j),(x,y)=>tap(j,x,y)));
    H.keys(root,(key,e)=>{
      const k=H.keymap[key]||H.keymap[key.toLowerCase()];
      if(!k)return false;
      if(e.repeat)return true;
      stop();
      if(k==='undo')undo();
      else if(k==='redo')redo();
      else if(k==='scent')eye();
      else if(k==='hint')hint(false);
      else input(k);
      return true;
    });
    render();
    FarmPage.animate(root,(_,frame)=>{tick=frame;paint();},still?0:76);
    return root;
  }

  // Watch strips without changing the position of either projector. The
  // Cut here button explicitly copies the prefix back to the game. The
  // remainder can be restored frame by frame with Redo.
  function watch(i,m=0,n=null,setup={}){
    const t=ticket(i,m,n);
    if(!t)return leaves();
    const record=t.stored(),source=setup.strip??(record.film||record.print||'');
    const film=M.run(t.specs,source).film;
    if(!film)return play(i,m,n);
    const isCopy=!!setup.copy;
    const frames=[t.specs.map(M.initial)];
    for(const k of film)frames.push(M.shoot(t.specs,frames[frames.length-1],k));
    const root=page((isCopy?'Trial · ':'Screening · ')+t.title,
      screens(t)+status('notice')+grid('transport',3,'dp-transport')+
      '<label class="dp-slider">'+slot('position')+
      '<input type="range" min="0" max="'+film.length+'" value="0" step="1" aria-label="Film frame" data-doctor="wheel"></label>'+
      grid('print')+slot('actions','dp-timeline')+(isCopy?text(setup.line):'')+
      fine('Nothing moves on the playing table until you take a cut.'),[
        ['Leave the film as it was',()=>play(i,m,n),'back'],
        ['Back to the reel',t.back,'reel']
      ],'','play');
    const draw=makePainter(root,t);
    const still=H.quiet(),wheel=get(root,'wheel');
    let position=0,live=false,stamp=0,speed=setup.speed===1?245:540;
    function stop(){live=false;stamp++;}
    function next(){
      if(!root.isConnected||!live)return;
      if(position>=film.length){stop();refresh();return;}
      position++;refresh();
      J.cue(position===film.length&&M.all(frames[position])?'win':film[position-1]);
      schedule();
    }
    function schedule(){
      const v=stamp;
      setTimeout(()=>{if(stamp===v)next();},speed);
    }
    function toggle(){
      if(live){stop();refresh();return;}
      if(position>=film.length)position=0;
      live=true;stamp++;
      refresh();schedule();
    }
    function move(v){
      stop();position=Math.max(0,Math.min(film.length,v));refresh();
    }
    function take(){
      stop();
      const slice=position;
      return play(i,m,n,{film:film.slice(0,slice),future:film.slice(slice),accept:true});
    }
    function refresh(){
      const scene=frames[position],k=film[position-1];
      draw(scene,still?0:position*2,null,1,k||'');
      captions(root,t,scene);
      const say=scene.find(q=>q.line)?.line;
      tell(root,'notice',say||(!k?t.settings[0]:M.names[k]+' · '+M.place(scene[0].c)));
      tell(root,'position','Frame '+position+' of '+film.length+(setup.first===position-1&&position>0?' · first changed step':''));
      wheel.value=String(position);
      buttons(root,'transport',[
        ['‹ Frame',()=>move(position-1),'prev',null,null,position===0],
        [live?'Pause':position===film.length?'Again':'Run',toggle,'play',null,null,false,'go'],
        ['Frame ›',()=>move(position+1),'next',null,null,position===film.length]
      ]);
      buttons(root,'print',[
        [isCopy?'Try this cut':'Cut here',take,'take','Keep this position',null,position===0],
        [position===film.length?'Beginning':'Last frame',()=>move(position===film.length?0:film.length),'jump'],
        [speed===245?'Slow down':'Run faster',()=>{speed=speed===245?540:245;refresh();},'speed'],
        setup.first>=0&&['First change',()=>move(setup.first+1),'change']
      ]);
      put(root,'actions',H.filmstrip(film.slice(Math.max(0,position-15),position)));
    }
    wheel.oninput=()=>move(Number(wheel.value));
    H.keys(root,(k,e)=>{
      if(k==='ArrowLeft')move(position-1);
      else if(k==='ArrowRight')move(position+1);
      else if(k===' '&&!e.target.closest('button'))toggle();
      else return false;
      return true;
    });
    refresh();
    return root;
  }

  function flip(i,m,n=null){
    const from=ticket(i,m,n),to=ticket(i,1-m,n);
    if(!from||!to)return leaves();
    const record=from.stored(),film=record.film||record.print||'';
    if(!film)return play(i,1-m,n);
    const trial=M.transfer(to.specs,film);
    const line='The cat repeats '+heading(m)+' in '+heading(1-m)+'. '+
      (trial.changes===1?'One move turned into a wait.':trial.changes?trial.changes+' moves turned into waits.':'Every move was possible.')+
      (M.all(trial.boards)?' The camera clicked.':' This time the camera stayed open.');
    return page('If we change one thing',label(heading(m),from.settings[0])+label(heading(1-m),to.settings[0])+text(line)+
      H.filmstrip(trial.film.slice(0,26))+fine('The trial won’t replace either strip unless you choose a cut in the viewer.'),[
      ['See the trial',()=>watch(i,1-m,n,{strip:trial.film,copy:true,line,first:trial.difference}),'trial'],
      ['Play '+heading(1-m),()=>play(i,1-m,n),'other'],
      ['Back to '+heading(m),()=>play(i,m,n),'back'],
      ['Back to the reel',from.back,'reel']
    ],'booth');
  }
  return {ticket,screens,makePainter,captions,play,watch,flip};
})();
