/* Optimal. A drawing is copied into the job on the beam, then into
   a finished piece. Changing the next drawing can't alter old cloth. */
'use strict';
window.FarmOptimal=(()=>{
  const {get,set,event,today,open,show,say,text,fine,canvas,animate,actions}=FarmPage;
  const art=FarmOptimalArt;
  const place='optimal-studio',has=id=>id===place;
  const state=()=>get('loomRoom',{});
  const save=patch=>set('loomRoom',{...state(),...patch});
  const job=()=>state().job;
  const update=patch=>save({job:{...job(),...patch}});
  const age=()=>FarmYears.age(),play=tune=>FarmDevices.sound(tune);
  const four=[0,1,2,3],eight=[...four,4,5,6,7];
  const home=['Mei’s workroom',()=>optimal(),'back'];
  const stay=['Put it down',()=>closeModal(),'stay'];
  const visit=['Walk into the workshop',place,'studio','Through the woven doorway at school.'];
  const resume=['Pick up where I left off',()=>advance(),'resume'];
  const controls='<div class="op-controls"></div>',letters='<div class="op-letters"></div>';
  const note='<div data-op-note></div>',tools='<div class="op-tools"></div>';
  function page(title,alt,html='',options=[],main=true){
    return show(title,'<span data-score="shuttle"></span>'+canvas(166,96,alt)+html,[...options,main&&home],'optimal');
  }
  function draw(root,fn,ms=100){
    let kit;
    return animate(root,(p,n,d)=>{kit??=FarmPlacesArt.kit(d.canvas);fn(kit,n,d);},ms);
  }
  function fill(root,selector,options,lit=[]){
    const el=root.querySelector(selector);
    el.replaceChildren();actions(options,el);
    if(lit.length)for(const [i,b] of [...el.children].entries())b.setAttribute('aria-pressed',String(lit.includes(i)));
  }
  function line(root,body){root.querySelector('[data-op-note]').innerHTML=body;}
  function touch(el,fn){
    el.onclick=ev=>{
      const b=el.getBoundingClientRect();
      fn(Math.floor((ev.clientX-b.left)*166/b.width),Math.floor((ev.clientY-b.top)*96/b.height));
    };
  }
  const palettes=[
    ['#542954','#8fd6bf','Plum and ice'],
    ['#663452','#ffad7c','Evening peach'],
    ['#235865','#ffe9ad','The sea at noon'],
    ['#36426d','#c99ad2','After the curtain'],
    ['#9e343f','#ffdb92','Solomon in the sun']
  ];
  const sketches=[
    ['Two long ears',['00100100','01100110','01100110','01111110','11111111','11011011','01100110','00111100']],
    ['The back of his head',['01000010','01100110','01111110','11111111','10111101','11111111','01111110','00111100']],
    ['Over and under',['10000011','11000110','01101100','00111000','10000011','11000110','01101100','00111000']],
    ['A little rest',['00011110','00011010','00010000','00010000','01110000','11110000','01100000','00000000']]
  ];
  function motif(i=0,color=0){
    return {title:sketches[i][0],design:sketches[i][1].join(''),colors:palettes[color].slice(0,2)};
  }
  const valid=q=>q&&typeof q.design==='string'&&/^[01]{64}$/.test(q.design)&&Array.isArray(q.colors)&&q.colors.length>=2;
  function sample(){
    const s=state(),book=get('wrapPattern');
    if(valid(s.worn))return s.worn;
    return valid(book)?{...book,title:'Eight rows from school'}:null;
  }
  const preview=()=>job()?.cloth||sample()||motif(1,0);
  function wear(p,a){
    if(!['mei','luna'].includes(a.role)||a.bed||!a.task||a.trip||a.asleep||a.lean||FarmYears.future())return false;
    const q=sample();if(!q)return false;
    const x=Math.round(a.x),y=Math.round(a.y);
    if(a.role==='mei'&&a.task.prop==='wrap'){
      art.cloth(p.rect,q,x-8,y-14,16,9,1,get('weft'));p.rect(x-8,y-5,16,1,'#ffdda4');
      for(let i=0;i<5;i++)p.rect(x-7+i*3,y-4,1,2,q.colors[i%2]);
      return true;
    }
    if(!state().worn)return false;
    if(a.role==='mei')art.sash(p.rect,q,x-6,y-14,1,get('weft'));
    if(a.role==='luna'&&age()<=5)art.cloth(p.rect,q,x-4,y-9,8,5,1,get('weft'));
    return false;
  }

  // School's runner leads to a second room. The actor here is part of
  // this workshop story, like the cast of other Elsewhere memories.
  function locals(id,t,local){
    const p=local('optimal-mei','Mei',FarmAge.mei,'Female','mei',{shirtColor:'#347671'});
    p.optimalPort=true;return [p];
  }
  function make(id,t){
    const targets=[{kind:'portal',id:'exit',label:'Back to the school workshop',to:'bindery',dir:'down',x:296,y:343,
      arrival:{x:296,y:307},hitbox:{x:265,y:328,w:62,h:32}}],blocks=[];
    const stops=[
      ['op-wood','The joiner’s bench',63,123,85,65,25],
      ['op-relay','Magnet and switch',162,124,85,59,26],
      ['op-loom','The sample loom',288,142,132,85,41],
      ['op-machine','Sewing machine',417,125,88,68,26],
      ['op-spools','Wall of thread',526,128,90,100,28],
      ['op-sketch','The drawing board',69,291,91,78,29],
      ['op-order','Optimal · order book',180,296,81,60,26],
      ['op-cut','Cutting table',311,276,128,71,55],
      ['op-end','Basket of offcuts',423,307,49,42,26],
      ['op-stage','The tiny stage',520,300,104,92,34]
    ];
    for(const [key,label,x,y,w,h,depth] of stops){
      blocks.push({key,x:x-(w>>1),y:y-depth,w,h:depth});
      targets.push({id:key,label,x,y:y+7,kind:'look',optimalPort:true,hitbox:{x:x-(w>>1),y:y-h,w,h}});
    }
    const seats=[{x:119,y:190,path:[{x:119,y:190},{x:244,y:180},{x:377,y:176},{x:398,y:188},{x:135,y:178}]}];
    return {name:'Optimal · Mei’s workshop',w:594,h:368,targets,blocks,seats,spots:{},spawn:targets[0].arrival,
      bounds:{x:9,y:93,w:576,h:263},paint:art.studio(t,state,preview)};
  }
  function use(t){
    const jobs={'op-wood':woodwork,'op-relay':relay,'op-loom':advance,'op-machine':sewing,
      'op-spools':samples,'op-sketch':()=>design(),'op-order':orders,'op-cut':cutting,'op-end':scraps,'op-stage':solo};
    jobs[t.id]?.();
  }
  function meet(){
    const s=state(),song=s.show;
    const root=page('A whole hour', 'Mei at a tiny stage',say('mei',song?
      'I heard the beginning of my own song on the way home. Somebody was walking a dog at exactly the right speed.':
      'Everyone is finally out of the house. I thought I’d take the afternoon off and make something outrageously impractical.')+
      text('There’s a piano stool in front of the curtain. Somebody has left a row of empty chairs for the audience.'),[
        ['Leave the room to Mei',solo,'solo'],['Look at her sketches',()=>design(),'draw'],stay]);
    draw(root,(a,n)=>art.portrait(a,n,preview()));
  }
  function progress(){
    const s=state(),j=job();
    if(!j)return 'Choose a sketch at the drawing board.';
    if(!s.frame)return 'Fit three joints for the frame.';
    if(!s.sensor)return 'Connect the magnets to the shuttle counter.';
    if(j.rows<8)return 'On the beam · '+j.rows+' / 8 rows';
    if(!j.cut)return 'A finished length of fabric is waiting on the cutting table.';
    if(j.sewn<9)return j.sewn+' / 9 stitches';
    return 'Ready to take off the machine.';
  }
  function optimal(){
    const s=state(),q=preview();
    const root=page('Optimal', 'A loom in the late afternoon, with a cat',say('mei',s.worn?
      'It looks so different from over here. Could you hold it up to the window for me?':
      'I can’t find the drawing of Solomon. Oh, there it is. He’s sitting on it.')+
      fine(progress()),[
      FarmGame.inspect().area!==place&&visit,
      job()&&resume,
      ['Mei’s sketchbook',()=>design(),'draw',job()?'See the design on the beam.':'Start a piece here.'],
      ['After everybody leaves',solo,'solo','Mei has the place to herself.'],
      ['The order book',orders,'orders'],['Cloth we’ve kept',samples,'cloth'],
      ['School loom','workshop','school'],['Basket of scraps',scraps,'scraps'],stay
    ],false);
    draw(root,(a,n)=>art.portrait(a,n,q));
  }
  function advance(){
    const s=state(),j=s.job;
    if(!j)return design();
    if(!s.frame)return woodwork();
    if(!s.sensor)return relay();
    if(j.rows<8)return weaving();
    if(!j.cut)return cutting();
    if(j.sewn<9)return sewing();
    finish();
  }
  function currentColor(q){return palettes.findIndex(v=>v[0]===q.colors[0]&&v[1]===q.colors[1]);}
  function design(pattern=null){
    const s=state(),ex=s.job,order=s.order,brief=clients[order];
    if(ex&&!pattern){
      const root=page('On the beam', 'Cloth in progress',text(ex.cloth.title)+fine(progress()),[resume,
        ['Keep the sketch and clear the beam',()=>{
          save({draft:ex.cloth,job:null});design(ex.cloth);
        },'clear','The work on this piece will come off the loom.'],stay]);
      return draw(root,(a,n)=>art.sample(a,n,ex.cloth));
    }
    const last=get('wrapPattern'),fromSchool=valid(last)?{...last,title:'Eight rows from school'}:null;
    let q=pattern||s.draft||fromSchool||motif(0);
    const root=page('Small squares', 'Graph paper on the right. The repeat appears on the left.' ,
      fine(brief?brief.request:'Tap squares on the paper at the right to change a thread. The left side repeats the drawing.')+
      letters+note+controls+'<input type="text" maxlength="36" placeholder="Name this pattern" aria-label="Name this pattern">'+tools,[
      brief&&['Set this order aside',()=>{save({order:null});design(q);},'decline'],
      ['Draw with a finger at school','workshop','school'],stay]);
    const name=root.querySelector('input');
    function useSketch(i){
      const palette=currentColor(q);
      q=motif(i,palette>=0?palette:i);name.value='';updatePage();
    }
    function begin(){
      if(!q.design.includes('0')||!q.design.includes('1'))return line(root,text('Leave a place for the other thread.'));
      const cloth={...q,title:name.value.trim()||q.title};
      if(brief&&!brief.accept(cloth))return line(root,text(brief.request));
      if(!save({job:{cloth,order:order??null,rows:0,sewn:0},order:null,draft:null}))return;
      event('op-design','A small sketch became the first card on Mei’s loom.');advance();
    }
    function updatePage(){
      const which=currentColor(q);
      line(root,fine(q.title+' · '+(which<0?'From school':palettes[which][2])));
      fill(root,'.op-letters',['Rabbit','Cat','Waves','Song'].map((v,i)=>[v,()=>useSketch(i),'sketch'+i]));
      fill(root,'.op-controls',[
        ['Next color',()=>{q={...q,colors:palettes[(which+1)%palettes.length].slice(0,2)};updatePage();},'color'],
        ['Reverse',()=>{q={...q,design:[...q.design].map(c=>c==='1'?'0':'1').join('')};updatePage();},'reverse'],
        ['Mirror',()=>{q={...q,design:q.design.match(/.{8}/g).map(s=>[...s].reverse().join('')).join('')};updatePage();},'mirror'],
        fromSchool&&['My school drawing',()=>{q=fromSchool;name.value='';updatePage();},'sample']
      ]);
      fill(root,'.op-tools',[
        ['Put it on the beam',begin,'begin'],
        ['Save my sketch',()=>{save({draft:{...q,title:name.value.trim()||q.title}});optimal();},'save']
      ]);
    }
    updatePage();
    const c=draw(root,(a,n)=>art.sample(a,n,q));
    touch(c,(x,y)=>{
      const i=Math.floor((x-105)/6),j=Math.floor((y-21)/6);
      if(i<0||j<0||i>7||j>7)return;
      const z=8*j+i;
      q={...q,design:q.design.slice(0,z)+(q.design[z]==='0'?'1':'0')+q.design.slice(z+1)};
      updatePage();
    });
  }
  // Each strip has three unequal fingers. Fit their depths, then tap
  // the joint home. A later visit can look inside or try another strip.
  const joints=[
    [[1,3,2],[0,0,1,3,2,0,0,0,0]],
    [[1,2,3],[0,0,0,0,0,3,2,1,0]],
    [[2,1,3],[0,3,1,2,0,0,0,0,0]]
  ];
  function woodwork(){
    if(state().frame)return pageFrame();
    let index=state().joint||0,slide=0,flip=false,locked=false;
    const root=page('The joiner’s bench','A notched rail and a matching piece above it',note+controls+tools);
    const teeth=()=>flip?[...joints[index][0]].reverse():joints[index][0];
    function move(n){if(locked)return;slide=Math.min(6,Math.max(0,slide+n));refresh();}
    function refresh(){
      const gaps=joints[index][1],peg=teeth(),ok=peg.every((n,i)=>gaps[slide+i]===n);
      line(root,fine('Joint '+(index+1)+' / 3 · '+peg.join('  ')+' over '+gaps.slice(slide,slide+3).join('  '))+
        text(locked?'It fits. The wood makes a sound like the last key on a piano.':
          ok?'All three sit right over their cuts.':'Slide the top piece. A long tooth needs a deep cut. Turn it end for end if the depths are backward.'));
      fill(root,'.op-controls',locked?[]:[
        ['‹ Slide',()=>move(-1),'left'],['Slide ›',()=>move(1),'right'],
        ['Turn it',()=>{flip=!flip;refresh();},'turn']
      ]);
      fill(root,'.op-tools',[
        ok&&!locked&&['Seat the joint',()=>{locked=true;play([0,-7]);refresh();},'lock'],
        locked&&[index<2?'Another rail':'Put up the frame',()=>{
          if(index===2){
            save({frame:true,joint:0});event('op-frame','Three little joints held the new loom square.');
            return pageFrame();
          }
          save({joint:++index});slide=0;flip=locked=false;refresh();
        },'next']
      ]);
    }
    refresh();
    const c=draw(root,(a,n)=>art.joinery(a,n,joints[index][1],teeth(),slide,locked));
    touch(c,(x,y)=>{
      if(locked)return;
      if(y<36)flip=!flip;else slide=Math.max(0,Math.min(6,Math.floor((x-7)/17)-1));
      refresh();
    });
  }
  function pageFrame(){
    const root=page('Two beams and a reed','The standing frame',say('mei','That is exactly how tall I wanted it. I’m taking the block of wood I sit on home.'),[
      ['A switch on a wheel',relay,'relay'],job()&&resume,stay]);
    draw(root,(a,n)=>art.portrait(a,n,preview()));
  }
  const beats=[0,3,5];
  function relay(){
    if(state().sensor)return diagram();
    const picked=new Set(state().magnets||[]);
    let head=-1,count=0,passed=false,help=false;
    const root=page('Three clicks','A magnetic switch. The first, fourth and sixth lines reach down farthest.',letters+note+tools);
    function toggle(i){
      if(head>=0)return;
      passed=false;
      if(picked.has(i))picked.delete(i);else picked.add(i);
      save({magnets:[...picked]});refresh();
    }
    function refresh(tested=false){
      fill(root,'.op-letters',eight.map(i=>[String(i+1),()=>toggle(i),'magnet'+i]),[...picked]);
      line(root,fine('Three clicks · sockets '+(Array.from(picked,i=>i+1).join(', ')||'empty'))+
        text(passed?'The lamp blinks three times. “It’s in my song now,” says Mei.':
          head>=0?'Watch the little gold lamp as each magnet passes.':
          help?'Put magnets in sockets 1, 4 and 6. Tap one twice to take it out.':
          tested?'It’s missing the beat. The three long lines are the moments when we want light.':
          'Read the eight lines on the right, left to right. Each long line needs a magnet. Tap the numbered sockets to put them in or take them out.'));
      fill(root,'.op-tools',[
        head<0&&['Turn the wheel',()=>{
          count=0;head=0;refresh();play(eight.map(i=>picked.has(i)?[0,7,5,4][i%4]:null));
        },'spin'],
        !passed&&head<0&&!help&&['Which numbers?',()=>{help=true;refresh();},'hint'],
        passed&&['Connect it to the loom',()=>{
          save({sensor:true});event('op-sensor','A magnet on a wheel kept time for Mei.');diagram();
        },'connect']
      ]);
    }
    refresh();
    const c=draw(root,(a,n)=>{
      art.disk(a,n,beats,[...picked],head);
      if(head>=0&&++count%2===0&&++head===8){
        head=-1;passed=picked.size===3&&beats.every(i=>picked.has(i));refresh(true);
      }
    },90);
    touch(c,(x,y)=>{
      if(x>91||Math.hypot(x-49,y-47)<15)return;
      toggle((8+Math.round(4*Math.atan2(x-49,47-y)/Math.PI))%8);
    });
  }
  function diagram(){
    let bypass=false;
    const root=page('Under the lid','The magnet passes the switch. A light on the right shows the pulse.',note+tools,
      [job()?resume:['Pick a design',()=>design(),'draw'],['Mei’s evening',solo,'solo'],stay]);
    function refresh(){
      line(root,text(bypass?'With the magnets off the wheel the switch stays open. The wheel can still turn. The loom has no idea when to start.':
        'A magnet goes by. The switch closes for an instant. The light you see is the signal the loom uses to count.'));
      fill(root,'.op-tools',[[bypass?'Put the magnets back':'What if the magnets come off?',()=>{bypass=!bypass;refresh();},'remove']]);
    }
    refresh();draw(root,(a,n)=>art.disk(a,n,beats,bypass?[]:beats,Math.floor(n/3)%8),85);
  }

  // The eight numbered shafts are also tap targets in the drawing.
  // Every cloth row comes from a complete card, including the eighth.
  function weaving(){
    const j=job(),q=j.cloth;
    const little=get('desk',{}).projects?.optimal;
    const wired=little?.stage>=3;
    const limit=wired&&!little.fixed?7:8;
    let lifted=Array(8).fill('1'),frame=-1,auto=false,hint='';
    const root=page('The eight shafts','Lift the shafts, then send the shuttle through the opening.',letters+note+tools);
    const required=()=>q.design.slice(j.rows*8,j.rows*8+8);
    function toggle(i){
      if(frame>=0||j.rows>=8)return;
      lifted[i]=lifted[i]==='1'?'0':'1';hint='';refresh();
    }
    function send(all=false){
      if(frame>=0||j.rows>=8)return;
      if(lifted.join('')!==required()&&!all){hint='The shuttle stops short. Compare the eight numbers with the row on the card.';refresh();return;}
      auto=all;lifted=Array.from(required());frame=0;hint='';
      if(all)play([0,null,4,null,5,null,7]);else play([2+j.rows]);
      refresh();
    }
    function refresh(){
      const done=j.rows===8,need=eight.filter(i=>required()[i]==='0');
      fill(root,'.op-letters',done?[]:eight.map(i=>[String(i+1),()=>toggle(i),'shaft'+i]),eight.filter(i=>lifted[i]==='0'));
      line(root,fine(done?'Eight complete rows.':'Row '+(j.rows+1)+' · Lift '+(need.map(i=>i+1).join(', ')||'none'))+
        text(done?'The last row has come out the other side. The pattern can go on as long as we like.':
          frame>=0?'Watch the cloth come down below the reed.':
          hint||(j.rows===limit?'Little loom left the last line blank. You can lift the final threads yourself or patch the preview at LD.':
          wired?'Tap a number to lift that thread. LD’s Little loom can also start the whole batch for you.':
          'Tap a number to lift that thread. Once you’ve done a row by hand, the cards can take over.')));
      fill(root,'.op-tools',frame>=0?[]:[
        !done&&['Throw the shuttle',()=>send(),'throw'],
        !done&&j.rows<limit&&(wired||j.rows>0)&&[wired?'Run Little loom':'Let the cards do the rest',()=>send(true),'auto'],
        !done&&j.rows===limit&&['Look at the patch in LD','forge','patch'],
        done&&['To the cutting table',cutting,'cut']
      ]);
    }
    refresh();
    const c=draw(root,(a,n)=>{
      const dy=frame<0?0:frame/7;
      art.loom(a,n,q,lifted,j.rows,j.rows%2?1-dy:dy);
      if(frame>=0&&++frame>=8){
        const next=j.rows+1;
        update({rows:next});j.rows=next;
        if(next===8)event('op-beam','Eight rows of “'+q.title+'” on the new loom.');
        if(auto&&next<limit){frame=0;lifted=Array.from(required());}
        else{frame=-1;lifted=Array(8).fill('1');}
        refresh();
      }
    },50);
    touch(c,(x,y)=>{
      const i=Math.floor((x-22)/9);
      if(i>=0&&i<8&&y<47)toggle(i);
    });
  }
  function cutting(){
    const j=job();
    if(!j||j.rows<8)return waiting('The cutting table','A long table with nothing on it. A pair of scissors is tied to the leg with a string.');
    if(j.cut)return sewing();
    const q=j.cloth;
    let offset=3;
    const root=page('Across the fold','Line up two repeats. Eight green lights say the pattern can continue.',controls+note+tools);
    function move(n){offset=(offset+n+8)%8;refresh();}
    function refresh(){
      const ok=eight.every(x=>eight.every(y=>art.tone(q,x,y)===art.tone(q,x+offset,y)));
      fill(root,'.op-controls',[['‹ Left',()=>move(-1),'left'],['Right ›',()=>move(1),'right']]);
      line(root,fine(q.title+' · '+offset+' columns from the edge')+
        text(ok?'The pattern goes straight across the fold. We can use the narrow end for something else.':
          'Move the lower strip until the drawing continues across the gap. Each green dot means a whole column matches.'));
      fill(root,'.op-tools',[ok&&['Cut along the dashed line',()=>{
        const s=state();
        if(!FarmLife.merge({loomRoom:{...s,job:{...j,cut:true}},optimalOffcut:{...q}}))return;
        event('op-cut','There was just enough left over for a very small lantern.');play([0,7,12]);sewing();
      },'cut']]);
    }
    refresh();const c=draw(root,(a,n)=>art.cut(a,n,q,offset,false));
    touch(c,(x,y)=>move(x<83?-1:1));
  }
  function waiting(title,copy){
    const root=page(title,'The empty bench',text(copy),[resume,stay]);
    draw(root,(a,n)=>art.portrait(a,n,preview()));
  }
  const paths=[
    [0,-1,0,1,1,0,-1,0,0],
    [0,1,0,0,-1,0,1,1,0],
    [0,-1,0,-1,0,1,0,1,0]
  ];
  function sewing(){
    const j=job();
    if(!j?.cut)return waiting('A bare needle','The spool is still spinning. The ruler is back on the other table.');
    const path=paths[j.order==null?0:(j.order+1)%3];
    let tip='',done=j.sewn,head=path[Math.max(0,done-1)]||0;
    const root=page('The little hem','Steer the needle along the dotted curve. Use the red mark for your next stitch.',controls+note+tools);
    function stitch(dy){
      if(done>=9)return;
      if(head+dy!==path[done]){
        tip='A stitch too far off the chalk. Mei catches the loose thread with one finger.';refresh();return;
      }
      head=path[done];play([4+head*3]);done++;tip='';update({sewn:done});refresh();
    }
    function refresh(){
      const finished=done===9,delta=finished?0:path[done]-head;
      fill(root,'.op-controls',finished?[]:['Up','Straight','Down'].map((name,i)=>[name,()=>stitch(i-1),'sew'+i]));
      line(root,fine(done+' / 9 stitches'+(finished?'':' · Next '+['up','straight','down'][delta+1]))+
        text(finished?'A little run of gold against the cloth. The needle comes to rest.':tip||'Follow the red dot. Take one stitch at a time along the edge of the cloth.'));
      fill(root,'.op-tools',[
        finished&&['Snip the thread',finish,'snip'],
        done>0&&['Unpick one',()=>{done--;tip='';head=path[Math.max(0,done-1)];update({sewn:done});refresh();},'undo']
      ]);
    }
    refresh();const c=draw(root,(a,n)=>art.hem(a,n,j.cloth,path,done,head));
    touch(c,(x,y)=>{if(y>=40&&done<9)stitch(Math.round((y-61)/12)-head);});
  }
  // A few local commissions. The order and the game receipt are written
  // in one save operation. Reopening a receipt never makes another sale.
  const clients=[
    {name:'Ada',item:'Pocket for a rock',gross:34,cost:9,sketch:0,
      request:'Two long ears, point up. The rabbit from the sketchbook, in any color. I want to be able to tell which way my pocket goes.',
      accept:q=>q.design===motif(0).design,
      answer:'Ada has put the rock in the pocket, and put that pocket inside another one. “So it’ll have a room to itself.”',next:['Visit Ada’s sewing table','scraps']},
    {name:'Ivo',item:'Twelve little flags',gross:54,cost:16,sketch:2,
      request:'Waves. I want exactly the same four rows twice. The flags will hang over the drums.',
      accept:q=>q.design.slice(0,32)===q.design.slice(32),
      answer:'Ivo puts the flags up where the air comes in. In the afternoon his class plays what they see. The last flag is always a beat late.',next:['The children’s railway','little-preschool']},
    {name:'The night shift',item:'A reversible curtain',gross:72,cost:21,sketch:1,
      request:'The cat from Mei’s drawing, reversed. The light side faces out when we’re open, the dark side faces out when we’re closed.',
      accept:q=>[...q.design].every((v,i)=>v!==motif(1).design[i]),
      answer:'A late customer points at the curtain. “Somebody must be in there. There’s a cat sitting in the window.”',next:['The night van','night-dispatch']},
    {name:'Nia',item:'The last matinee',gross:61,cost:18,sketch:3,
      request:'The musical note in After the curtain colors. The last row is for the names of everybody who helped.',
      accept:q=>q.design===motif(3).design&&currentColor(q)===3,
      answer:'Nia sends a photograph of an empty room. She’s left the little cloth program on the piano, open to the page with Mei’s name.',next:['Inside the theater','op-solo']}
  ];
  function summary(){
    const d={...get('desk',{})};
    const stats=FarmDeskWork.summary(d);
    return {d,stats,software:d.projects?.optimal};
  }
  function orders(){
    const s=state(),book=s.orders||{},list=Object.values(book),{stats,software}=summary();
    const total=list.reduce((a,v)=>a+v.net,0);
    const root=page('The order book','A folded sample under the window',fine('LD week '+stats.week+' · '+list.length+' / 4 orders · +'+total+' g')+
      text(list.length===4?'There’s a whole morning without anything promised on the calendar. Mei has carefully written “BUSY” across it.':
        s.job?'There’s a piece on the beam. It keeps its place until you finish it or clear the loom.':'Mei has taken a pencil to the page. A few small jobs, with a price for cloth and a price for the work.')+
      (stats.loomParcel?fine('The night van left Mei’s graph paper on the cutting table.'):'')+
      (software?.stage>=3?fine(software.fixed?'Little loom scales every row, including the eighth.':'Little loom is running. Check the eighth row by hand.'):''),
      [s.job&&resume,...clients.map((q,i)=>[(book[i]?'✓  ':'')+q.name,()=>commission(i),'order'+i,q.item]),
        list.length===4&&['Mei’s morning off',solo,'solo'],
        ['Open the company ledger','company','ld'],stay]);
    draw(root,(a,n)=>art.sample(a,n,preview()));
  }
  function commission(i){
    const s=state(),q=clients[i],done=s.orders?.[i];
    const root=page(q.item,'The proposed design',fine(q.name+' · Game commission')+
      text(done?q.answer:q.request)+fine('Materials '+q.cost+' g · Price '+q.gross+' g · LD earns '+(q.gross-q.cost)+' g')+
      (done?fine('Paid in week '+done.week+' · '+done.title):s.job?fine(progress()):''),[
        done&&[q.next[0],q.next[1],'visit'],
        !done&&!s.job&&['Take this order',()=>{
          save({order:i});design(motif(q.sketch,0));
        },'accept'],
        !done&&s.job&&resume,['All orders',orders,'orders']
      ]);
    draw(root,(a,n)=>art.sample(a,n,done?.cloth||motif(q.sketch,i===3?3:0),i!==2));
  }
  function sell(){
    const s=state(),j=s.job;
    if(!j||j.sewn<9||j.order==null)return orders();
    const i=j.order,q=clients[i];
    if(!q||!q.accept(j.cloth)||s.orders?.[i])return orders();
    const {d,stats}=summary(),net=q.gross-q.cost;
    const receipt={title:j.cloth.title,cloth:j.cloth,week:stats.week,net};
    if(i===3&&s.show)receipt.show=s.show;
    d.balance=stats.balance+net;d.optimalOrder={week:stats.week,pay:net,name:q.name};
    if(!FarmLife.merge({desk:d,loomRoom:{...s,job:null,order:null,orders:{...s.orders,[i]:receipt}}}))return;
    event('op-order-'+i,'Mei finished “'+q.item+'” for '+q.name+'.');
    if(Object.keys(state().orders).length===4)event('op-orders','Four receipts in the book. Mei kept the next morning to herself.');
    play([4,0,7,9]);commission(i);
  }
  function finish(){
    const j=job();
    if(!j||j.sewn<9)return advance();
    const client=clients[j.order];
    let reverse=false;
    const root=page(j.cloth.title,'The finished cloth and a matching sample',fine('Eight rows · Nine stitches')+
      (client?text('Wrapped up for '+client.name+'. The pencil marks have all been rubbed out.'):
        say('mei','I’m very pleased with the front. Unfortunately I’m beginning to like the back a little better.')),[
      ['Turn it over',()=>{reverse=!reverse;},'reverse'],
      client?['Deliver to '+client.name,sell,'deliver','One payment of '+(client.gross-client.cost)+' g in the game ledger.']:
        ['Take it home',()=>{
          const q={...j.cloth,made:today(),age:age()},list=[q,...(state().samples||[])].slice(0,16);
          if(!FarmLife.merge({wrap:true,weft:reverse,compareWraps:false,loomRoom:{...state(),samples:list,worn:q,job:null}}))return;
          event('op-made','The little drawing on graph paper came home on a length of cloth.');
          play([0,4,9,12]);wearIt(q);
        },'home'],
      ['Look at the offcut',scraps,'scraps']]);
    draw(root,(a,n)=>art.sample(a,n,j.cloth,!reverse));
  }
  function wearIt(q){
    const lines={
      3:'She finds a shape under her thumb and then finds it again a hand’s width away. Mei holds one still so Lulu can get a good look at the other.',
      5:'Luna borrows the cloth for the puppet theater. “It’s the sea if I turn it over, and it’s the curtain this way.”',
      8:'Luna has copied the first row onto squared paper. It takes her a while to realize she’s just undone the whole process in reverse.',
      15:'There’s a sound in the room that comes and goes like a shuttle. Lulu has taken the click of the wheel and made it the opening of a song.',
      28:'I thought I remembered the color. I had it exactly backward. Then I turned it over.'
    };
    const root=page(q.title,'Two sides of the same cloth',fine(q.made?'Woven '+q.made+' · Luna at '+q.age:'From the school loom')+
      text(lines[age()])+note,[
      age()===3&&['Walk with Mei and Lulu','wrap-walk','walk'],
      ['The pattern we wear at home',()=>{
        save({worn:q});set('compareWraps',false);
        if(FarmGame.inspect().area==='rabbit')FarmGame.recast();
        open('wraps');
      },'wear'],
      ['The folded edge',()=>remnant(q),'edge'],
      ['Take the cloth to the diner','years','years'],['Other cloth',samples,'samples']]);
    draw(root,(a,n)=>art.sample(a,n,q,!get('weft')));
  }
  function remnant(q){
    let fold=false;
    const root=page('The selvedge','The thread at the edge of the cloth',note+tools,[
      ['Back to the roll',()=>wearIt(q),'back-roll'],
      age()===28&&['Listen to Mei alone','four-lights','later']]);
    function showEdge(){
      line(root,text(fold?(age()===28?
        'Under the little line of gold there’s a thread a shade darker. I must have pulled that thread round and round between my fingers a thousand times.':
        'One thread is a shade darker. Mei says to leave it where it is. “I want us to be able to find this one again.”'):
        'You can open a little fold without disturbing any of the stitching.'));
      if(fold&&age()===28)event('op-edge','I found the darker thread by touch.');
      fill(root,'.op-tools',[[fold?'Close it up':'Lift the edge',()=>{fold=!fold;showEdge();},'lift']]);
    }
    showEdge();draw(root,(a,n)=>{
      art.cloth(a.r,q,0,0,166,96,7);
      if(fold){art.cloth(a.r,q,0,45,166,51,7,true);a.r(0,43,166,3,'#42203d');}
      for(let i=0;i<27;i++)a.r(i*6+1,40,4,1,'#f5b947');
    });
  }
  function samples(){
    const s=state(),list=s.samples||[],q=sample();
    const root=page('The sample cupboard','Two sides of a woven piece',text(list.length?
      'Mei has tucked a strip from every piece inside the cover of the sketchbook. The newest sixteen are here.':
      'A dozen tiny labels and a pencil. There’s a place for the first length that comes off the loom.'),[
        ...list.map((item,i)=>[item.title,()=>wearIt(item),'sample'+i,item.made+' · Luna at '+item.age]),
        !list.length&&q&&['From school',()=>wearIt(q),'school'],
        !job()&&['Start another sketch',()=>design(),'draw'],job()&&resume,stay
      ]);
    draw(root,(a,n)=>art.sample(a,n,q||preview()));
  }
  function scraps(){
    const q=get('optimalOffcut');
    const root=page('The end of the roll','A piece small enough to fit in a pocket',text(q?
      'At one end it has a little trail of needle holes. There’s a note in pencil. “For the paper lanterns.”':
      'There will be something here as soon as the first length comes off the cutting table.'),[
      q&&FarmElsewhere.isArea('reach-loft')&&['Take the scrap to the loft','reach-loft','loft'],
      ['Take a sample to school','bindery','school'],job()&&resume,stay]);
    draw(root,(a,n)=>art.sample(a,n,q||preview()));
  }
  // For the hour when the sign says closed. She can make a show, run a
  // small observation of her uncooperative audience or have tea in peace.
  function sprite(){return FarmSprites.create(AvatarMaker.namedPreset('mei','Female'),0,FarmAge.mei,false);}
  const evening=['After everybody leaves',()=>solo(),'evening'];
  function solo(){
    const s=state(),mei=sprite();
    const root=page('Closed for the afternoon','Mei alone on a tiny stage, a cat asleep in the front row',
      fine('An hour to play as Mei')+
      text(s.show?'I have revised the show. There is now an entire number about how short the previous version was.':
        'I’ve got an hour with absolutely no one here. I’ve locked the door. I’m going to sing every part, including the orchestra.')+
      (s.cat?fine('One cat, one audience survey.'):''),[
      ['Write a tiny musical',()=>writeShow(),'write'],
      s.show&&['Put it on once more',()=>perform(s.show),'again',s.show.title],
      ['A question about the audience',experiment,'cat'],
      ['Keep the whole hour for myself',tea,'tea'],
      ['Turn the sign around',()=>closeModal(),'done']
    ]);
    draw(root,(a,n,d)=>art.theater(a,n,d,mei,s.show?.cues||[],-1));
  }
  const cues=[
    ['Ticket',[0,2,4,7],['请出示车票。 Tickets, please.','I have a ticket for a seat that isn’t here.','So I sit on the ticket instead.']],
    ['Sea',[7,5,4,0],['上海的海。 The sea at Shanghai.','I folded up a wave to take on the train.','When I got home the suitcase was wet.']],
    ['Moon',[4,9,7,4],['月亮买了一张票。 The moon has bought a ticket.','The moon gets the window seat again.','We’ll go the rest of the way by moonlight.']],
    ['Cat',[9,9,5,2],['猫呢？ Where’s the cat?','The cat has entered on the wrong side of the stage.','谢幕！ Take a bow. He’s facing the other way.']]
  ];
  function writeShow(){
    let sheet=[];
    const mei=sprite(),root=page('A musical in three lines','Choose three paper scenery cards.',letters+note+
      '<input type="text" aria-label="Title of my musical" maxlength="48" placeholder="The conductor’s day off">'+tools,[evening],false);
    function press(i){
      if(sheet.length===3)return;
      sheet.push(i);play(cues[i][1]);refresh();
    }
    function refresh(){
      fill(root,'.op-letters',cues.map(([title],i)=>[title,()=>press(i),'cue'+i]));
      line(root,fine('Scene '+sheet.length+' / 3')+
        (sheet.length?sheet.map((i,j)=>text(cues[i][2][j])).join(''):text('The top card sets the scene. The second causes the trouble. The last one has to sing us out of it.')));
      fill(root,'.op-tools',[
        sheet.length===3&&['Open the curtain',()=>{
          const title=root.querySelector('input').value.trim()||'The conductor’s day off';
          const show={title,cues:sheet.slice(),date:today()};
          save({show});event('op-show','Mei performed a musical with one person in the cast and a cat in the audience.');perform(show);
        },'open'],sheet.length&&['Take one out',()=>{sheet.pop();refresh();},'undo']]);
    }
    refresh();
    const c=draw(root,(a,n,d)=>art.theater(a,n,d,mei,sheet,sheet.length-1));
    touch(c,x=>press(Math.min(3,Math.floor(x/42))));
  }
  function perform(show,returnTo){
    const mei=sprite(),root=page(show.title,'The show, in three parts',note+tools,returnTo?
      [['Back to Nia',returnTo,'nia'],['Return to the present',()=>FarmDay.present(),'present']]:[evening],false);
    let beat=0;
    function reprise(){
      beat=0;play(show.cues.flatMap(i=>[...cues[i][1],null,null,null]));refresh();
    }
    function refresh(){
      const part=Math.floor(beat/14);
      line(root,part<3?fine('Mei · Part '+(part+1))+text(cues[show.cues[part]][2][part]):text(show.cues[2]===3?
        'I bow. The audience gets up, stretches, yawns, and comes straight up on stage. He wants the bit about himself again.':
        'The audience hasn’t moved. An ear is twitching in time. I consider that a very favorable review.'));
      fill(root,'.op-tools',[part===3&&['Encore',reprise,'again'],part===3&&!returnTo&&['Come up with a different ending',writeShow,'new']]);
    }
    reprise();
    draw(root,(a,n,d)=>{
      art.theater(a,n,d,mei,show.cues,beat<42?Math.floor(beat/14):-1,beat===42?'bow':'');
      if(beat<42&&++beat%14===0)refresh();
    },90);
  }
  function tea(){
    const mei=sprite();
    const root=page('Still hot', 'An empty stage and a warm cup',text('Sometimes having time to myself means making tea and then drinking it at exactly the temperature I like it.')+
      text('I would be very annoyed if I told someone this and they said it was a good use of my time.'),[
        ['Look out the window',()=>{
          save({tea:today()});
          const r=page('In the window', 'A cat in the one square of sunlight',text('A bird on a wire is trying to decide which way to turn around. I watch until it does.'),[
            ['Take as long as I like',closeModal,'stay'],evening],false);
          draw(r,(a,n)=>art.portrait(a,n,preview()));
        },'window'],evening],false);
    draw(root,(a,n,d)=>art.theater(a,n,d,mei,[],-1,'tea'));
  }
  function experiment(){
    const mei=sprite();
    const root=page('When did he look up?', 'The cat, a stage lamp and a high note',
      text('He looked up on the high note. Or was it when I put the lights on? I can change just one thing and find out.')+controls+note+tools,[evening],false);
    let light=true,high=true,rows=[];
    function test(){
      const look=light;
      rows.push({light,high,look});rows=rows.slice(-6);play(high?[0,9]:[0,0]);refresh();
    }
    function refresh(){
      const useful=rows.some(a=>rows.some(b=>a.high===b.high&&a.light!==b.light));
      fill(root,'.op-controls',[[light?'Dim the lamp':'Light the lamp',()=>{light=!light;refresh();},'lamp'],
        [high?'Sing low':'Sing high',()=>{high=!high;refresh();},'pitch']]);
      line(root,fine((light?'Bright':'Dim')+' · '+(high?'High note':'Low note'))+
        (rows.length?'<div class="op-results">'+rows.map(r=>text((r.light?'Bright':'Dim')+' · '+(r.high?'High':'Low')+' · '+(r.look?'He looks up.':'He stays down.'))).join('')+'</div>':''));
      fill(root,'.op-tools',[
        ['Try it',test,'test'],
        useful&&['Compare the same note',()=>{
          save({cat:true,observations:rows});event('op-cat','Same note, different lamp. Solomon’s musical judgment remains in question.');
          const r=page('A sample of one','The audience takes the stage',text('The lamp. Well. That’s what he did today. I wonder what he’d do if I played it back to him.')+
            text('I show him the recording. He walks behind the screen to look for the other cat.'),[
            ['Write him a better part',writeShow,'write'],evening],false);
          draw(r,(a,n,d)=>art.theater(a,n,d,mei,[3,3,3],1));
        },'compare'],
        rows.length&&!useful&&['What should I change?',()=>{
          light=!rows.at(-1).light;high=rows.at(-1).high;refresh();
        },'change']]);
    }
    refresh();draw(root,(a,n,d)=>art.theater(a,n,d,mei,light?[0,2,1]:[],light?1:-1,rows.at(-1)?.look?'up':'down'));
  }
  FarmLife.register({optimal,'op-solo':solo});
  return {has,make,locals,use,meet,sample,wear,perform};
})();
