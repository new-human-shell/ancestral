/* The ninth track. A turn advances on the cartridge clock. All funds,
   summons and rehearsals live only for the duration of this performance. */
'use strict';
window.FarmSixFinal=(()=>{
  const {sin,min,max,PI}=Math;
  const clamp=x=>max(0,min(1,x));
  const names={...FarmSixGuests.names,
    jason:'Jason',jarrod:'Jarrod',mei:'Mei',ramya:'Ramya',luna:'Luna',gpt:'GPT',yhwh:'YHWH',
    judy:'Judy',mandi:'Mandi',brian:'Bryan',susie:'Susie',mark:'Mark',jing:'Jing',kite:FarmPeople.profile('kite').first,
    stokes:'Stokes',molly:'Molly',sarah:'Sarah',dante:'Dante',cindy:'Cindy',overton:'Overton',deputy:'Deputy'
  };
  const healers=['mei','luna','mark','susie','judy','cindy'];
  const guards=['jason','brian','dante','stokes','overton','deputy','yhwh'];
  // Each question asks for something that couldn't have been recorded
  // yesterday. The player can try either answer without losing a friend.
  const copies=[
    {id:'jarrod',friend:'jason',loop:'It starts on E.',
      hint:'Watch. I can make him yell at me.',
      options:['Play the first E','Start on F instead'],answer:1,
      reply:'Dude. F? You’ve had twenty years to learn this.',after:'There you are.'},
    {id:'mei',friend:'luna',loop:'Bunny, her hand.',
      hint:'Mommy? I’m right here. Can you feel this?',
      options:['Squeeze her hand twice','Play her voice again'],answer:0,
      reply:'Two squeezes. Here’s one back.',after:'That’s her.'},
    {id:'jason',friend:'jarrod',loop:'I said I’d call.',
      hint:'His phone’s still ringing. I can hear it through the wall.',
      options:['Wait for his call','Knock on the wall'],answer:1,
      reply:'Dude, the door’s two feet to your left.',after:'Well, open it.'}
  ];

  // Two movements. The big tells occur even for a party dealing maximum damage.
  const acts=[
    [
      ['proxy','Proxy War',19,'Jarrod','Dude. Your shadow just hit me.','Jason','I’m holding the controller with both hands.'],
      ['mossad','Mossad',23,'Ramya','He’s got our set list.','Jarrod','I haven’t written it yet.'],
      ['idf','IDF',63,'Mei','Luna. Under my coat. Now.'],
      ['theft','Emergency Appropriation',16,'Jason','He put his hand in my pocket and asked me to sign for it.'],
      ['goyslop','Goyslop',20,'Jarrod','It’s my song. He put a guy cutting soap under it.'],
      ['bailiff','Jeffrey Epstein · Revenant',32,'Ramya','We killed him at the mall.','Jarrod','Somebody had the receipt.'],
      ['chains','Chain of Custody',64,'Jarrod','Oh, good. Now the corpse is in charge of security.'],
      ['typesetter','Robert Maxwell · Revenant',24,'Jason','That’s Robert Maxwell. Why’s he carrying my thesis?'],
      ['academic','Academic Publishing',28,'Maxwell','A pleasure to publish you. That’ll be three thousand dollars.'],
      ['elsevier','Elsevier',23,'Jason','You want me to review it? I wrote the fucking thing.'],
      ['paywall','PAYWALL',61,'Maxwell','Good news. The abstract is free.'],
      ['samson','The Samson Option',128,'YHWH','Get behind me. Both hands over her ears.']
    ],
    [
      ['typesetter','Robert Maxwell · Revenant',23,'Jarrod','How’s he still here?','Jason','Tenure.'],
      ['academic','Academic Publishing',29,'Maxwell','One last revision. Could you cite me in the dedication?'],
      ['paywall','PAYWALL',67,'Mei','Keep the paper. I’ve got the author right here.'],
      ['elsevier','Elsevier',24,'Ramya','The library canceled. Try the author’s website.'],
      ['bailiff','Jeffrey Epstein · Revenant',30,'Jason','Somebody tell the mall we found their mannequin.'],
      ['chains','Chain of Custody',68,'Ramya','Wait till the chain goes taut. Then pull.'],
      ['theft','Emergency Appropriation',18,'Netanyahu','You can keep the little bag.'],
      ['proxy','Proxy War',27,'Mei','If that’s my shadow, why’s it wearing your shoes?'],
      ['goyslop','Goyslop',21,'GPT','I have now seen the same sandwich being made 400 times.'],
      ['mossad','Mossad',25,'Jarrod','He knows the changes. Play it wrong.'],
      ['idf','IDF',78,'Ramya','Two passes. Stay down till you hear the second one.'],
      ['samson','The Samson Option',148,'Luna','Daddy? You can squeeze back now.']
    ]
  ];
  const previews=acts[0].map(([key,name])=>[key,name]);
  const hpFor=phase=>phase===1?855:1012;
  // Older saves predate the battle journal. Unknown or incomplete entries
  // can safely restart at the bridge without breaking the rest of the story.
  function valid(file){
    if(file?.v!==1||![1,2].includes(file.phase))return false;
    const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
    return (file.stage==='choice'||file.phase===2&&['offer','copy','loop','reply','won'].includes(file.stage))&&
      int(file.turn,0,1e7)&&int(file.rounds,0,file.turn)&&int(file.saved,0,file.phase===1?0:3)&&
      int(file.hp,1,342)&&int(file.enemy,file.stage==='won'?0:1,hpFor(file.phase))&&
      (file.stage==='won')===(file.enemy===0)&&int(file.coins,0,120)&&[0,20].includes(file.fee)&&
      [null,'strike','double','brace','mend'].includes(file.previous)&&typeof file.played==='boolean'&&
      int(file.bond,0,6)&&int(file.adds?.bailiff,0,1)&&int(file.adds?.typesetter,0,1)&&
      Array.isArray(file.seen)&&file.seen.every(key=>previews.some(([id])=>id===key))&&
      Array.isArray(file.served)&&file.served.every(id=>Object.hasOwn(names,id))&&
      (!['copy','loop','reply'].includes(file.stage)||file.saved<copies.length);
  }
  function start({d,controls,button,heading,fx,score,portrait,drawHero,party,tracks,recordingBooks,win,lose,preview,playback=false,resume,checkpoint,riff,rememberLine}){
    const team=[...new Set(party)].filter(id=>Object.hasOwn(names,id));
    // Play the actual first note from the school concert. F is the one
    // deliberately wrong note Jason cannot pick on the original fretboard.
    const pitches={52:'E',55:'G',57:'A',59:'B',62:'D'};
    const first=Object.hasOwn(pitches,riff?.[0])?Number(riff[0]):52;
    const calls=copies.filter(c=>team.includes(c.id)&&team.includes(c.friend)).map(c=>
      c.id==='jarrod'?{...c,loop:'It starts on '+pitches[first]+'.',
        options:['Play the first '+pitches[first],c.options[1]]}:c);
    const voices=[...new Set([...(tracks||[]),...team])].filter(id=>team.includes(id)).slice(0,8);
    const stageArt=FarmSixAscension.stage(d,drawHero,voices),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const outro=reduced ? .7 : 3.6;
    const panel=document.createElement('section'),full=342;
    panel.className='sb-panel';controls.replaceChildren(panel);
    const served=new Set();
    let phase=1,hp=full,bond=2,enemy=hpFor(phase),turn=0,rounds=0,saved=0,cursor=0;
    let time=0,last,previous=null,closed=false,stage='choice',cast,shot,buttons=[];
    const lead=n=>team[(turn+n)%team.length];

    let coins=120,fee=0,demo=false,timingButton,paused=false,breakAt=0;
    let played=false;
    const complete=()=>!played&&voices.length===8&&phase===2&&saved===3;
    const band=()=>({octet:voices,voices:voices.map(id=>names[id]),played:0});
    const adds={bailiff:0,typesetter:0},seen=new Set();
    const indexOf=key=>previews.findIndex(([id])=>id===key);
    function forecast(){
      const order=acts[phase-1],entry=order[rounds%order.length];
      const [key,name,base,who,line,reply,answer]=entry;
      const heavy=base>50,repeat=(key==='mossad'||phase===2)&&previous&&previous!=='brace'&&!(complete()&&previous==='double')&&!heavy;
      const damage=base+(adds.bailiff&&key!=='chains'?6:0);
      const tax=key==='academic'||key==='goyslop',steal=key==='theft'?min(40,coins):0;
      const warning=heavy?'Brace to counter':[
        repeat&&'Repeat '+previous+' +24',tax&&'Brace or lose 1 Bond',steal&&'Brace or lose '+steal+' G',
        key==='elsevier'&&!complete()&&'Double costs 1 more',key==='bailiff'&&'Adds 6 per hit',key==='typesetter'&&'Publication fees'
      ].filter(Boolean).join(' · ');
      return {key,name,damage,heavy,repeat,tax,steal,warning,who,line,reply,answer};
    }
    function moves(){
      const who=lead(0),guard=guards.includes(who),heal=healers.includes(who),threat=forecast();
      const gain=guard||heal?1:2,mend=heal?122:96,counter=guard?62:42;
      const cost=3+Number(threat.key==='elsevier'),bonus=fee&&coins>=fee?0:fee?32:0;
      return [
        ['strike','Strike','32 damage · +'+gain+' Bond',{damage:32,gain}],
        ['brace','Brace',threat.heavy?'Counter for '+(counter+(reduced?24:0))+' · +2':'Block · +2 Bond',{damage:threat.heavy?counter:0,gain:2}],
        complete()?['double','All Eight','180 damage · 3 Bond',{damage:180,gain:-3,octet:true}]:
        ['double','Double',(108-bonus)+' damage · '+cost+' Bond'+(fee&&coins>=fee?' · '+fee+' G':''),{damage:108-bonus,gain:-cost}],
        ['mend','Mend','+'+mend+' HP · 2 Bond',{heal:mend,gain:-2}]
      ];
    }
    function focus(){
      buttons.forEach((b,i)=>b.classList.toggle('sb-focus',i===cursor));
    }
    function add(host,key,label,tip,locked=false){
      const b=button(host,label,()=>execute(key));
      b.dataset.final=key;b.disabled=locked;
      if(key==='double'&&complete())b.dataset.octet='';
      if(tip){
        const detail=document.createElement('span');detail.className='sb-tip';detail.textContent=tip;b.append(detail);
      }
      b.addEventListener('focus',()=>{
        const i=buttons.indexOf(b);
        if(i!==-1){cursor=i;focus();}
      });
      buttons.push(b);
    }
    function hearAttack(q){
      rememberLine?.(q.who,q.line);
      if(q.answer)rememberLine?.(q.reply,q.answer);
    }
    const octetLines=[['Jarrod','Dude, what key?'],['Jason','Whichever one you’re in.']];
    const quote=q=>q.who+'  ·  '+q.line+(q.answer?'\n'+q.reply+'  ·  '+q.answer:'');
    function menu(){
      if(closed)return;
      buttons=[];cursor=0;timingButton=null;panel.replaceChildren();
      panel.dataset.finalStage=stage;panel.dataset.phase=phase;
      if(stage==='choice'||stage==='action'){
        const threat=forecast();
        const status=document.createElement('div');status.className='sb-team';
        for(const [label,n,total] of [['Party',hp,full],['Bond',bond,6],['Boss',enemy,hpFor(phase)]]){
          const cell=document.createElement('div');
          cell.className=label==='Party'&&hp<111?'sb-low':'';
          cell.innerHTML='<span>'+label+'</span><b>'+n+'</b><i><em></em></i>';
          cell.querySelector('em').style.width=100*n/total+'%';
          status.append(cell);
        }
        const info=document.createElement('div');info.className='sb-threat';info.setAttribute('role','status');

        const warning=threat.warning;
        info.textContent=stage==='action'?shot.note:threat.name+' · −'+threat.damage+' HP'+(warning?' · '+warning:'');
        if(stage==='action'&&shot.octet&&!shot.enemy){
          const line=document.createElement('div');line.className='sf-quote';
          line.textContent=octetLines.map(([who,words])=>who+'  ·  “'+words+'”').join('\n');
          const skip=button(panel,'Skip animation',skipShot);skip.dataset.skipInvocation='octet';
          panel.replaceChildren(status,info,line,skip);
          return;
        }
        if(stage==='action'&&shot.enemy){
          const box=document.createElement('div');box.className='sf-quote';
          const q=shot.threat;
          box.textContent=quote(q);
          const commands=document.createElement('div');commands.className='sf-command';
          if(shot.guard&&q.heavy&&!reduced){
            timingButton=button(commands,'Wait one beat',answerBeat);
            timingButton.dataset.beat='waiting';
            timingButton.disabled=true;
            timingButton.setAttribute('aria-live','polite');
            showBeat();
          }
          const skip=button(commands,timingButton?'Skip':'Skip animation',skipShot);
          skip.dataset.skipInvocation=q.key;
          panel.append(status,info,box,commands);
          return;
        }
        const row=document.createElement('div');row.className='sb-actions sb-arts';
        panel.append(status,info,row);
        for(const [key,label,tip,m] of moves())
          add(row,key,label,tip,stage!=='choice'||bond+m.gain<0||key==='mend'&&hp===full);
      }else{
        const box=document.createElement('div');box.className='sb-testimony';
        const passage=document.createElement('div');passage.className='sb-passage';passage.setAttribute('role','status');
        box.append(passage);panel.append(box);
        const single=(line,key,title)=>{
          passage.textContent=line;add(box,key,title);buttons[0].style.gridColumn='1 / -1';
        };
        if(stage==='preview'){
          passage.textContent=preview==='octet'?'Rescue all three friends in Playback. Spend 3 Bond to turn Double into All Eight once per fight.':quote(forecast());
          add(box,'again','Replay');add(box,'battle','Fight Netanyahu');
        }else if(stage==='offer')single('Netanyahu · “I have every note you two ever played. Go on. Ask him how the song starts.”','listen','Play it.');
        else if(stage==='copy'){
          passage.textContent=names[cast.id]+' · “'+cast.loop+'”';
          passage.append(document.createElement('br'),names[cast.friend]+' · “'+cast.hint+'”');
          cast.options.forEach((label,i)=>add(box,'answer-'+i,label));
        }else if(stage==='loop')single(names[cast.id]+' · “'+cast.loop+'”   The tape clicks. Same words. Same breath.','retry','Try something new');
        else if(stage==='reply'){
          single(names[cast.id]+' · “'+cast.reply+'”'+(saved===2?'   All Eight is ready.':''),'back',names[cast.friend]+' · “'+cast.after+'”');
        }else if(stage==='won')single('The tape stops. A chair squeaks on the other end of the line.','finish','Pick up');
        else if(stage==='lost')single('The only voices left are on the tape.','regroup','Regroup');
      }
      focus();
    }
    // Commit only at decisions. In the middle of an attack the latest
    // boundary precedes its costs, so a restored turn resolves exactly once.
    let boundary;
    function remember(){
      if(demo||stage==='action'||stage==='lost')return;
      const milestone=!boundary||boundary.phase!==phase||boundary.saved!==saved||stage==='won'&&boundary.stage!=='won';
      boundary={v:1,stage,phase,hp,enemy,bond,turn,rounds,coins,fee,previous:previous??null,
        saved,played,adds:{...adds},seen:[...seen],served:[...served],music:score?.elapsed?.('wing')??null};
      if(milestone)checkpoint?.(boundary);
    }
    function restore(file){
      ({stage,phase,hp,enemy,bond,turn,rounds,coins,fee,previous,saved,played}=file);
      adds.bailiff=file.adds.bailiff;adds.typesetter=file.adds.typesetter;
      for(const key of file.seen)seen.add(key);
      for(const key of file.served)served.add(key);
      if(['copy','loop','reply'].includes(stage))cast=calls[saved];
      if(stage==='won')heading('Wilmington','December 30, 2026');
      else if(phase===2)heading('Netanyahu','II  ·  Playback');
      breakAt=-3;boundary=file;menu();
    }
    function show(next){
      stage=next;menu();remember();
      // Record dialogue on logical transitions only. Impact and focus
      // changes can repaint the same caption several times per attack.
      if(stage==='action'){
        if(shot.enemy)hearAttack(shot.threat);
        else if(shot.octet)for(const [who,words] of octetLines)rememberLine?.(who,words);
      }else if(stage==='copy'){
        rememberLine?.(names[cast.id],cast.loop);
        rememberLine?.(names[cast.friend],cast.hint);
      }else if(stage==='reply')rememberLine?.(names[cast.id],cast.reply);
    }
    function interrupt(){
      cast=calls[saved];
      fx('rattle');show('copy');
    }
    function combat(){
      if(phase===2&&saved<calls.length&&enemy<=hpFor(phase)*(1-saved/calls.length)){
        interrupt();return;
      }
      show('choice');
    }
    function execute(key){
      if(closed||!buttons.some(b=>b.dataset.final===key&&!b.disabled))return;
      if(stage==='preview'){
        if(key==='again')return watch();
        demo=false;rounds=0;heading('Netanyahu','I  ·  The ninth track');show('choice');return;
      }
      if(stage==='won'||stage==='lost'){
        stop();if(stage==='won')win();else lose();return;
      }
      if(stage==='offer'||stage==='loop')return combat();
      if(stage==='copy'){
        const right=key==='answer-'+cast.answer;
        if(cast.id==='jarrod')fx('note',right?53:first);
        else fx(right?'heal':'click');
        show(right?'reply':'loop');return;
      }
      if(stage==='reply'){
        rememberLine?.(names[cast.friend],cast.after);
        saved++;bond=min(6,bond+1);cast=null;fx('heal');combat();return;
      }
      if(stage!=='choice')return;
      const [,label,,m]=moves().find(item=>item[0]===key);
      const threat=forecast(),mirror=!m.octet&&threat.repeat&&previous===key;
      const who=lead(0),guard=key==='brace',partner=key==='double';
      const lost=guard?5:threat.damage+(mirror?24:0);
      const heal=min(full-hp,m.heal||0);
      const note=names[who]+(partner?' + '+names[lead(1)]:'')+' · '+label+
        (heal?' · +'+heal+' HP':guard?'': ' · −'+m.damage+' HP');
      shot={key,hit:m.damage||0,heal,guard,partner,lost,threat,mirror,note,at:time,enemy:false};
      if(m.octet){
        Object.assign(shot,band());shot.note='All Eight  ·  −180 HP';played=true;
      }else if(partner&&coins>=fee)coins-=fee;
      fee=0;previous=m.octet?null:key;served.add(who);
      bond=min(6,bond+m.gain);
      fx(guard?'guard':heal?'heal':partner?'cast':'hit');show('action');
    }

    function watch(){
      const threat=forecast();
      if(preview==='octet'){
        shot={key:'octet',...band(),threat,p:0,at:time,note:'All Eight · TEST',hit:180};
        show('action');return;
      }
      shot={key:'preview',threat,enemy:true,p:0,at:time,note:threat.name+' · TEST',lost:0,hit:0};
      show('action');
    }
    // Bracing always works. The live answer earns a second, off-beat hit.
    // A tap outside the window has no cost and never advances the next turn.
    function showBeat(){
      if(!timingButton)return;
      const state=shot.answered?'answered':shot.resolved?'over':shot.p>=shot.open?'ready':'waiting';
      const b=timingButton;
      if(b.dataset.beat!==state){
        b.dataset.beat=state;
        b.disabled=state!=='ready';
        b.textContent={waiting:'Wait one beat',ready:'Play now  +24',answered:'A beat late  +24',over:'Braced'}[state];
      }
      const meter=state==='waiting'?shot.p/shot.open:state==='ready'?(.78-shot.p)/(.78-shot.open):1;
      b.style.setProperty('--sf-fill',Math.round(100*clamp(meter))+'%');
    }
    function answerBeat(){
      if(paused||closed||stage!=='action'||!shot?.enemy||!shot.guard||!shot.threat.heavy||
         shot.skip||shot.resolved||shot.answered||shot.p<shot.open||shot.p>=.78)return;
      shot.answered=true;shot.hit+=24;
      shot.note='One beat late  ·  Counter −'+shot.hit+' HP';
      panel.querySelector('.sb-threat').textContent=shot.note;
      fx('note',53);showBeat();
    }
    function skipShot(){
      if(stage!=='action'||!(shot?.enemy||shot?.octet)||paused||closed)return;
      fx('invocation',null);shot.skip=true;
    }
    function resolve(s){
      const q=s.threat;
      s.resolved=true;
      if(demo)return;
      if(!s.enemy){
        hp+=s.heal;
        if(!s.guard)enemy=max(0,enemy-s.hit);
      }else{
        hp=max(0,hp-s.lost);
        if(s.guard)enemy=max(0,enemy-s.hit);
        else{
          if(q.tax)bond=max(0,bond-1);
          if(q.steal)coins-=q.steal;
          if(q.key==='paywall'||q.key==='academic'&&adds.typesetter)fee=20;
        }
        if(q.key==='bailiff'||q.key==='typesetter')adds[q.key]=1;
        if(q.key==='chains'||q.key==='paywall'){
          // A counter breaks the binding on a summoned suit of armour.
          const id=q.key==='chains'?'bailiff':'typesetter';
          if(s.guard&&adds[id]){
            const gain=min(20,120-coins);
            adds[id]=0;coins+=gain;
            s.note='Binding broken'+(gain?' · Recovered '+gain+' G':'')+' · Counter −'+s.hit+' HP';
          }
        }
        if(q.key==='samson')adds.bailiff=adds.typesetter=0;
      }
      menu();
    }
    function step(){
      if(stage!=='action')return;
      const s=shot,q=s.threat;
      const ensemble=s.octet&&!s.enemy;
      const long=demo||!seen.has(q.key);
      const span=reduced ? .5 : s.enemy?(long?FarmSixInvocations.duration(q.key)/1000:1.78):ensemble?4:s.partner?1.19:.88;
      s.p=s.skip?1:clamp((time-s.at)/span);
      if(ensemble&&!s.skip&&!reduced){
        while(s.played<8&&s.p>=s.played/12){
          const id=s.octet[s.played++];
          fx(...FarmSixCollege.finalNote(id,recordingBooks?.[id]));
        }
      }
      if(s.enemy&&s.guard&&q.heavy){
        // The window is generous even on a repeat. Reduced motion uses
        // the same bonus without asking for a precisely timed second tap.
        s.open=.78-min(.44,1.35/span);
        if(reduced&&!s.answered){s.answered=true;s.hit+=24;s.note='Counter −'+s.hit+' HP · Party −'+s.lost+' HP';}
        showBeat();
      }
      if(s.enemy&&!s.skip&&!reduced){
        if(s.p>=.24&&!s.wind){s.wind=true;fx('invocation',q.key,0);}
        if(s.p>=.57&&!s.chord){s.chord=true;fx('invocation',q.key,1);}
      }
      if(s.p>=(s.enemy||ensemble ? .78 : .54)&&!s.resolved){
        if(ensemble&&!s.skip)fx('octet-hit');
        if(s.enemy&&!s.skip){
          fx('invocation',q.key,2);
          if(s.guard)fx('guard');
        }
        resolve(s);
      }
      if(s.p<1)return;
      if(demo){shot=null;show('preview');return;}
      if(!s.enemy&&enemy){
        hearAttack(q);delete s.octet;s.skip=false;
        s.p=0;s.open=1;s.at=time;s.resolved=false;s.enemy=true;
        s.note=(s.guard&&s.hit?'Counter · −'+s.hit+' HP':q.name)+(s.mirror&&!s.guard?' · Repeated':'')+
          ' · Party −'+s.lost+' HP'+(!s.guard&&q.steal?' · −'+q.steal+' G':'');
        menu();return;
      }
      if(s.enemy)seen.add(q.key);
      turn++;rounds++;shot=null;
      if(!hp){fx('lose');show('lost');return;}
      if(!enemy){
        if(phase===1){
          flipTape();
        }else{
          adds.bailiff=adds.typesetter=0;
          // Saving during the final cut goes directly to the answered call.
          stage='won';remember();
          shot={at:time};stage='fade';panel.replaceChildren();panel.dataset.finalStage=stage;buttons=[];
          score?.cue('silence');
          heading('Wilmington','December 30, 2026');
          fx('tape-stop');
        }
      }else combat();
    }
    function flipTape(){
      phase=2;rounds=0;previous=null;enemy=hpFor(phase);hp=min(full,hp+65);
      adds.bailiff=adds.typesetter=fee=0;
      breakAt=time;
      heading('Netanyahu','II  ·  Playback');fx('warp');show('offer');
    }
    function input(key){
      if(closed||key==='back')return false;
      if(stage==='action'&&key==='ok'&&(shot?.enemy||shot?.octet)&&shot.p>.08){
        if(timingButton&&!shot.resolved)answerBeat();else skipShot();
        return true;
      }
      if(!buttons.length||stage==='action')return true;
      if(key==='ok')buttons[cursor].click();
      else if(['left','right','up','down'].includes(key)){
        const columns=buttons.length===4?2:1;
        let delta=key==='left'?-1:key==='right'?1:key==='up'?-columns:columns;
        do{
          cursor=(cursor+delta+buttons.length)%buttons.length;
          delta=Math.sign(delta);
        }while(buttons[cursor].disabled);
        fx('click');buttons[cursor].focus();focus();
      }
      return true;
    }

    function render(){
      const s=stage==='action'?shot:
        stage==='preview'&&preview==='octet'?{...band(),p:.74}:
        stage==='preview'&&reduced?{enemy:true,threat:forecast(),p:.6}:null;
      const fall=stage==='fade'?clamp((time-shot.at)/outro):stage==='won'?1:0;
      const actors=cast?[cast.friend,cast.id,...team.filter(id=>id!==cast.friend&&id!==cast.id).slice(0,5)]:
        team.map((_,i)=>lead(i)).slice(0,7);
      // The active pair stands in the middle of the row. The next friends
      // step in from alternate sides, with no duplicate party members.
      const order=actors.length===7?[5,3,1,0,2,4,6]:actors.map((_,i)=>i);
      const title=cast?names[cast.id]+(stage==='reply'?'  ·  Live':'  ·  Recording'):
        stage==='offer'?'Side B   /   Track 09':stage==='lost'?'No answer':fall?'Still here':
        complete()?'All Eight  ·  '+(bond>=3?'Ready':'Build 3 Bond'):
        fee?'Double · '+(coins>=fee?'20 G fee':'−32 damage')+' this turn':
        names[lead(0)]+'   +   '+names[lead(1)]+'    ·    '+team.length+' together';
      stageArt.arena(d,{time,late:phase===2,power:!reduced&&s?.enemy?sin(PI*(s.p||0)):0,
        flip:stage==='offer'&&!reduced?clamp((time-breakAt)/2.2):1,fall,shot:s,actors:order.map(i=>actors[i]),attacker:actors[0],ally:actors[1],
        cast,hp:enemy,total:hpFor(phase),title,stage,adds,coins,portrait});
    }
    function draw(ctx,now,play=true){
      if(closed)return;
      const dt=last==null?0:min(.25,max(0,now-last));last=now;
      const halt=!play||document.hidden;
      if(halt&&!paused)fx('invocation',null);
      paused=halt;
      if(!halt){
        time+=dt;step();
        if(stage==='fade'){
          const q=(time-shot.at)/outro;
          if(q>=.44&&!shot.chair){shot.chair=true;fx('jam-chair');}
          if(q>=.69&&!shot.tick){shot.tick=true;fx('six-o-clock');}
          if(q>=1)show('won');
        }
      }
      render();
    }
    function stop(){closed=true;fx('invocation',null);stageArt.stop();panel.remove();}
    heading('Netanyahu','I  ·  The ninth track');
    if(preview==='octet'){
      demo=true;heading('The band','All Eight');watch();
    }else if(indexOf(preview)!==-1){
      demo=true;rounds=indexOf(preview);heading('Invocations',forecast().name);watch();
    }else if(playback)flipTape();
    else if(valid(resume))restore(resume);
    else show('choice');
    return {draw,input,stop,skipShot,snapshot:()=>boundary,inspect:()=>({phase,stage,hp,enemy,bond,turn,served:[...served],
      coins,fee,adds:{...adds},saved,played,missing:cast?.id,threat:forecast(),last:previous,lead:lead(0)})};
  }
  return {start,previews,valid};
})();
