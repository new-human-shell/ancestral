/* The children let you try their first version. Twelve years on, each
   workbench is in a slightly different pair of hands. The mechanisms
   here are the models used in play, including all the inconclusive runs. */
'use strict';
window.FarmReachLabs=(()=>{
  const {get,canvas,text,fine,actions}=FarmPage;
  const R=()=>FarmReach,A=()=>FarmReachArt;
  const ink='#30243e',deep='#204059',blue='#4986aa',mint='#80e5bb',green='#2a786d',paper='#fff6de',
    cream='#ffebae',red='#c74051',copper='#c67848',gold='#ffc856',rose='#ff9885',wood='#834333';
  const row=(name,n=2)=>'<div data-'+name+' class="rc-row" style="--across:'+n+'"></div>';
  const status='<p class="rc-note" role="status"></p>';
  const detail=(label,line)=>'<details><summary>'+esc(label)+'</summary>'+text(line)+'</details>';
  const clamp=(n,l,h)=>Math.max(l,Math.min(n,h));
  const lab=(k,advanced)=>k+(advanced?'-next':'');
  const load=(k,advanced,initial)=>R().read().trials?.[lab(k,advanced)]??initial;
  const keep=(k,advanced,val)=>R().update('trials',lab(k,advanced),val);
  function start(k,next=R().later()&&R().hasHome(k)){
    const run={dock:balance,press:press,tram:rail,loft:stitch,song:strings}[k];
    run(!!next);
  }
  function teacher(k){return ['Ask the teacher',()=>FarmReachTown.teacher(k),'teacher'];}
  function end(k,advanced){
    return [R().hasHome(k)&&(R().later()||advanced)&&
      [advanced?'The first lesson':'Try their new version',()=>start(k,!advanced),'other'],teacher(k),R().back];
  }
  function balance(advanced){
    const original=load('dock',advanced,[1,1]),hook=original.slice();
    const lhs=advanced?[[2,3],[1,2.5]]:[[2,4]],masses=advanced?[3,2]:[1,2];
    const total=lhs.reduce((sum,[m,x])=>sum+m*x,0),inc=advanced ? .5 : 1;
    let chosen=0;
    const root=R().showPage(advanced?'Between the marks':'What balances a ferry?',
      canvas(184,96,'A plank pivots between crates. Each mark is one step from the pivot.')+
      fine(advanced?'Moss cut each interval in two. One of the left hooks is on a half mark.':'Nellie put two crates four steps to the left. The right side has three crates.')+
      row('weight')+row('slide')+status+
      detail('Nellie’s idea','“The people count the crates. The boat counts how far each one is from the middle. If I move one twice as far out, it pulls twice as hard.”'),[
      ['Let go of the beam',release,'test'],...end('dock',advanced)]);
    const el=root.querySelector('canvas'),a=R().kit(el),note=root.querySelector('[role=status]');
    const loadRight=()=>hook[0]*masses[0]+hook[1]*masses[1];
    let frame;
    function showBeam(angle){
      const {box,r,e,line,f}=a;
      a.fade(0,96,[blue,'#729fbb','#acced0','#ffd888']);
      r(0,76,184,22,'#267f92');
      for(let i=0;i<12;i++)r(i*17,79+i%4*4,10,1,cream);
      f([[67,81],[117,81],[110,90],[74,90]],wood);f([[78,81],[92,49],[106,81]],ink);
      f([[82,81],[92,56],[102,81]],copper);
      const y=x=>50+(x-92)*angle;
      line(16,y(16),168,y(168),ink,7);line(16,y(16),168,y(168),gold,4);
      for(let i=-4;i<=4;i+=inc){
        const x=92+18*i;
        r(x,y(x)-3,1,6,ink);
        if(Number.isInteger(i)&&i)a.text(x,y(x)+10,String(Math.abs(i)),ink);
      }
      e(92,53,5,5,ink);e(92,52,3,3,cream);
      function stack(x,n,c,sel,label){
        for(let j=0;j<n;j++)box(x-5,y(x)-11*(j+1),11,11,c,ink,paper);
        if(label)a.text(x,y(x)-8,label,ink);
        if(sel){const top=y(x)-11*n-6;f([[x-4,top-4],[x+4,top-4],[x,top+2]],ink);}
      }
      lhs.forEach(([n,x])=>stack(92-x*18,n,cream));
      masses.forEach((n,i)=>stack(92+hook[i]*18+(hook[0]===hook[1]?(i?6:-5):0),n,i?mint:rose,i===chosen,i?'B':'A'));
    }
    const buttons=root.querySelector('[data-weight]');
    function paint(){
      cancelAnimationFrame(frame);showBeam(0);keep('dock',advanced,hook.slice());
      [...buttons.children].forEach((b,i)=>{b.textContent=(i?'B':'A')+' · '+masses[i]+' × '+hook[i];});
      R().check(buttons.children,chosen);
      note.textContent='Left '+lhs.map(([n,x])=>n+' × '+x).join(' + ')+' = '+total+' · Right '+loadRight()+'. Move A or B along the right arm.';
    }
    function move(n){hook[chosen]=clamp(n,inc,4);paint();}
    function release(){
      cancelAnimationFrame(frame);
      const diff=loadRight()-total;
      if(diff===0)return R().finish('dock',{hooks:hook.slice(),total},advanced);
      const begin=performance.now();
      function tick(now){
        if(!root.isConnected||!modal.open)return;
        const d=R().moving()?clamp((now-begin)/700,0,1):1;
        showBeam(clamp(diff*.035,-.18,.18)*(1-Math.exp(-6*d)*Math.cos(9*d)));
        if(d<1)frame=requestAnimationFrame(tick);
      }
      tick(begin);
      note.textContent=diff>0?'The right end dips. Slide a load toward the middle.':'The left end dips. Give the right side a longer arm.';
    }
    el.onclick=e=>{
      const b=el.getBoundingClientRect(),x=184*(e.clientX-b.left)/b.width;
      if(x>92)move(Math.round((x-92)/18/inc)*inc);
    };
    actions(['A','B'].map((name,i)=>[name,()=>{chosen=i;paint();},'select-'+i]),buttons);
    R().row(root,'slide',[['‹ '+inc,()=>move(hook[chosen]-inc),'in'],[inc+' ›',()=>move(hook[chosen]+inc),'out']]);
    paint();
  }

  function press(advanced){
    const blocks=advanced?['NOW','HERE','IS','HOME']:['LET','THE','TIDE','IN'];
    const sense=advanced?'NOW HERE IS HOME':'LET THE TIDE IN';
    let order=load('press',advanced,[]).slice(),join=false,printed=false;
    const root=R().showPage(advanced?'The smallest piece of type':'A sign for the ferry',
      canvas(184,85,'The top line shows reversed type on a press, the bottom line its impression')+
      fine('The requested line · '+sense)+row('sorts')+row('reset')+status+
      detail('Behind the letters',advanced?'“My favorite piece of type is the one that prints nothing. What happens if it falls out between NOW and HERE?”':
        'Lin rubs ink on a fingertip. “The blocks face down. Put the last word in first.”'),[
      ['Pull an impression',pull,'pull'],...end('press',advanced)]);
    const a=R().kit(root.querySelector('canvas')),note=root.querySelector('[role=status]');
    const line=()=>order.slice().reverse().map(i=>blocks[i]).join(' ').replace('NOW HERE',join?'NOWHERE':'NOW HERE');
    function paint(){
      keep('press',advanced,order.slice());
      a.plank(0,0,184,85,[wood,copper,gold]);
      a.box(4,4,176,37,ink);a.box(9,46,166,33,cream,wood,paper);
      for(let j=0;j<4;j++){
        const x=8+j*42,k=order[j];
        a.box(x,8,41,28,k===undefined?deep:green,ink,mint);
        if(k===undefined)continue;
        a.d.save();a.d.translate(x+20,0);a.d.scale(-1,1);a.text(0,17,blocks[k],cream);a.d.restore();
      }
      if(printed)a.text(92,59,line(),ink);
      const gap=root.querySelector('[data-choice=gap]');
      if(gap){gap.textContent=join?'Put the space back':'Lose the space';gap.setAttribute('aria-pressed',String(join));}
      note.textContent=printed?'On paper · '+line():'In the press · '+(order.map(i=>blocks[i]).join('  /  ')||'No blocks yet.');
      for(const b of root.querySelectorAll('[data-sorts] button')){
        const j=Number(b.dataset.choice.slice(5));b.setAttribute('aria-pressed',String(order.includes(j)));
        b.classList.toggle('chosen',order.includes(j));
      }
    }
    function pull(){
      printed=true;paint();
      if(order.length!==4){note.textContent+=' The line needs all four blocks.';return;}
      if(order.some((x,i)=>x!==3-i)){note.textContent+=' “Try the blocks in the opposite order.”';return;}
      if(advanced&&!join){
        note.textContent='“NOW HERE IS HOME. Can I have the other reading with the same four blocks?”';return;
      }
      R().finish('press',{line:line()},advanced);
    }
    R().row(root,'sorts',[1,3,0,2].map(i=>[blocks[i],()=>{
      if(order.includes(i))order=order.filter(k=>k!==i);else order.push(i);
      printed=false;paint();
    },'type-'+i]));
    R().row(root,'reset',[
      ['Lift one',()=>{order.pop();printed=false;paint();},'undo'],
      advanced?['Lose the space',()=>{join=!join;printed=false;paint();},'gap']:['Reverse',()=>{order.reverse();printed=false;paint();},'reverse']]);
    paint();
  }

  // A four-address, one-bit ROM drives the signal. Each of the two input
  // lines selects a platform. In the extension the same switchboard is
  // duplicated in the second bank and drives the waiting-room lamp.
  function rail(advanced){
    const trial=load('tram',advanced,{program:[0,0],socket:true});
    const program=trial.program.slice();
    let socket=trial.socket,bank=0,address=0;
    const labels=['Empty','West','East','Both'];
    const root=R().showPage(advanced?'A second lamp':'One stretch of track',
      canvas(184,79,'Two station sidings, four memory contacts and a signal over one track')+
      fine(advanced?'Green when one train wants the track. Amber when both have to wait. Both dark when empty.':
        'Only one train at a time. Light the lamp if exactly one driver asks. Leave it off if both ask, or neither does.')+
      (advanced?row('banks'):'')+
      '<div class="rc-ledger" data-bits></div>'+row('machine')+
      '<output class="rc-teletype"></output>'+status+
      detail('Under the cover','One wire per platform. West adds 1 to the address, east adds 2. That address selects one of four switches. A closed switch sends power to the lamp. Tap any situation to change its switch.'),[
      ['Test all the arrivals',run,'test'],['Walk into Pip’s machine','tiny','tiny'],...end('tram',advanced)]);
    const a=R().kit(root.querySelector('canvas')),buttons=root.querySelector('[data-bits]');
    const note=root.querySelector('[role=status]'),out=root.querySelector('output');
    const lit=(bank,index)=>socket&&!!(program[bank]&(1<<index));
    let timer;
    function paint(){
      keep('tram',advanced,{program:program.slice(),socket});
      const {r,e,box,line}=a;
      r(0,0,184,79,deep);r(0,31,184,24,ink);
      for(let i=0;i<19;i++)r(i*11,33,4,20,wood);
      for(const y of [36,48])r(0,y,184,2,cream);
      for(const j of [0,1]){
        const x=j?155:29;
        box(x-18,9,36,23,copper,ink,gold);a.text(x,15,j?'EAST':'WEST',cream);
        if(address&(j+1)){
          const p=j?132:13;box(p,29,39,18,j?rose:mint,ink,paper);
          for(let i=0;i<3;i++)box(p+5+10*i,32,8,7,blue);
          e(p+8,48,3,3,ink);e(p+30,48,3,3,ink);
        }
      }
      for(let i=0;i<4;i++){
        const x=59+i*18;box(x,59,14,14,program[bank]&(1<<i)?gold:blue);
        if(i===address){r(x,74,14,2,paper);line(x+6,59,92,53,cream);}
      }
      box(81,4,22,31,ink);e(92,12,6,6,lit(0,address)?mint:green);e(92,26,6,6,lit(1,address)?gold:wood);
      line(92,34,92,53,socket?mint:wood,2);
      if(!socket)r(89,39,7,8,ink);
      [...buttons.children].forEach((b,j)=>{
        const on=!!(program[bank]&(1<<j));
        b.innerHTML=labels[j]+'<br>'+(on?'1':'0');b.setAttribute('aria-pressed',String(on));
        b.setAttribute('aria-current',String(j===address));
      });
      const raw=program[bank].toString(2).padStart(4,'0');
      out.textContent=labels[address]+' · address '+address+'\nROM '+raw+' · '+(socket?'green '+Number(lit(0,address))+(advanced?' amber '+Number(lit(1,address)):''):'power unplugged');
      root.querySelector('[data-choice=socket]').textContent=socket?'Pull the plug':'Plug it in';
      if(advanced)R().check(root.querySelector('[data-banks]').children,bank);
    }
    function stop(){clearTimeout(timer);note.textContent='';}
    function run(){
      stop();
      let i=0;
      function next(){
        if(!root.isConnected||!modal.open)return;
        if(i>=4){R().finish('tram',{program:program.slice()},advanced);return;}
        address=i;paint();
        if(!socket){note.textContent='Nothing lights up. Pip follows the red wire to a loose plug.';return;}
        if(lit(0,i)!==(i===1||i===2)){note.textContent=labels[i]+' · Green should be '+(i===1||i===2?'on.':'off.');return;}
        if(advanced&&lit(1,i)!==(i===3)){note.textContent=labels[i]+' · Amber should be '+(i===3?'on.':'off.');return;}
        note.textContent=labels[i]+' · right.';i++;
        timer=setTimeout(next,R().moving()?390:20);
      }
      next();
    }
    for(let j=0;j<4;j++){
      const b=document.createElement('button');b.type='button';b.dataset.contact=j;
      b.onclick=()=>{stop();address=j;program[bank]^=1<<j;paint();};buttons.append(b);
    }
    if(advanced)R().row(root,'banks',['Green','Amber'].map((name,j)=>[name,()=>{stop();bank=j;paint();},'bank-'+j]));
    R().row(root,'machine',[['Next arrival',()=>{stop();address=(address+1)%4;paint();},'step'],
      ['Pull the plug',()=>{stop();socket=!socket;paint();},'socket']]);
    paint();
  }
  // The frames are graphs. A stitch is an undirected edge, so sewing a
  // segment backwards still uses it. The hint finds a continuation of
  // the player's own path, or the shortest part they need to unpick.
  function stitch(advanced){
    const edges=advanced?[[0,1],[1,2],[2,5],[5,8],[8,4],[4,0],[4,2],[0,3],[3,6],[6,4]]:
      [[1,3],[3,7],[7,5],[5,1],[1,4],[4,7]];
    const vertices=[...new Set(edges.flat())].sort();
    const xy=v=>[23+(v%3)*47,18+Math.floor(v/3)*38];
    const material=FarmReachTown.swatch(),path=load('loft',advanced,[]).slice();
    const root=R().showPage(advanced?'The frame with two wings':'A lantern in one thread',
      '<div class="rc-cloth">'+canvas(140,112,'A frame with numbered holes. Stitch the dotted lines in a single trail.')+'</div>'+
      fine(material.title)+status+row('unpick')+
      detail('Ada’s sketch','Every hole in the middle needs a way in and a way out. Count the dotted lines at each one. Start at a hole with an odd count. A hole can be visited more than once.')+
      detail('The stitches',edges.map(([u,v])=>(u+1)+' to '+(v+1)).join(' · ')),[
        ['Tie off the thread',finish,'finish'],['A scrap from the weaving room','workshop','loom'],
        window.FarmOptimal&&['Into Mei’s workshop','optimal-studio','studio'],...end('loft',advanced)]);
    const el=root.querySelector('canvas'),a=R().kit(el),box=el.parentNode,note=root.querySelector('[role=status]');
    const index=(u,v)=>edges.findIndex(([x,y])=>u===x&&v===y||v===x&&u===y);
    const used=(route,i)=>route.some((v,j)=>j>0&&index(route[j-1],v)===i);
    const available=(route,v)=>!route.length||(index(route.at(-1),v)>=0&&!used(route,index(route.at(-1),v)));
    function solution(route){
      if(route.length===edges.length+1)return route;
      for(const v of vertices)if(available(route,v)){
        const answer=solution([...route,v]);if(answer)return answer;
      }
    }
    function paint(msg){
      keep('loft',advanced,path.slice());
      const {r,line,e}=a;
      a.plank(0,0,140,112,[wood,copper,gold]);
      for(let j=0;j<27;j++)for(let i=0;i<33;i++){
        const u=i*4-64,v=j*4-52;
        if(!advanced&&Math.abs(u)/53+Math.abs(v)/43>1)continue;
        if(advanced&&v>0&&Math.abs(u)<v)continue;
        const c=material.colors[Number(material.design[(j%8)*8+i%8])];
        r(u+69,v+55,4,4,c);r(u+69,v+55,4,1,'#ffffff27');
      }
      edges.forEach(([u,v],j)=>{
        const [x,y]=xy(u),[dx,dy]=xy(v);
        line(x,y,dx,dy,ink,3);
        if(used(path,j))line(x,y,dx,dy,gold,2);
        else for(let t=0;t<=1;t+=.12)r(x+(dx-x)*t,y+(dy-y)*t,2,2,cream);
      });
      for(const v of vertices){
        const [x,y]=xy(v),on=v===path.at(-1);
        e(x,y,10,10,ink);e(x,y,9,9,on?gold:path.includes(v)?mint:cream);
        const b=box.querySelector('[data-hole="'+v+'"]');
        b.setAttribute('aria-pressed',String(on));
        b.setAttribute('aria-label','Hole '+(v+1)+' · '+(on?'needle · ':'')+'open to '+vertices.filter(j=>available([v],j)&&!used(path,index(v,j))).map(k=>k+1).join(', '));
      }
      note.textContent=msg||(path.length?'Thread through '+path.map(v=>v+1).join(' → ')+'. '+(edges.length+1-path.length)+' seams left.':
        'Tap a hole to start. Follow every dotted seam once, without cutting the thread.');
    }
    function add(v){
      if(!available(path,v)){
        note.textContent=index(path.at(-1),v)<0?'There’s no seam there.':'That seam already has thread in it.';return;
      }
      path.push(v);paint();
    }
    function hint(){
      for(let j=path.length;j>=0;j--){
        const next=solution(path.slice(0,j));
        if(!next)continue;
        note.textContent=j<path.length?'Back up '+(path.length-j)+' holes. From there, try '+(next[j]+1)+'.':
          next[j]===undefined?'Tie it off. Every seam has a thread.':'Try hole '+(next[j]+1)+'.';return;
      }
    }
    function finish(){
      if(path.length!==edges.length+1){hint();return;}
      R().finish('loft',{path:path.slice(),cloth:material},advanced);
    }
    for(const v of vertices){
      const [x,y]=xy(v),b=document.createElement('button');b.type='button';b.dataset.hole=v;b.textContent=v+1;
      b.style.left=x/140*100+'%';b.style.top=y/112*100+'%';b.onclick=()=>add(v);box.append(b);
    }
    R().row(root,'unpick',[['Unpick one',()=>{path.pop();paint();},'undo'],['Ask Ada',hint,'hint']]);paint();
  }

  // In this string model tension and mass per unit length stay fixed.
  // All three strings can be heard separately before matching the cycle.
  let audio;
  function play(hz){
    try{
      const C=window.AudioContext||window.webkitAudioContext;
      if(!C)return;
      audio??=new C();if(audio.state==='suspended')audio.resume().catch(()=>{});
      const t=audio.currentTime;
      for(const [j,f] of hz.entries()){
        const start=t+j*.125,osc=audio.createOscillator(),gain=audio.createGain();
        osc.type='triangle';osc.frequency.value=f;
        gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.09,start+.012);
        gain.gain.exponentialRampToValueAtTime(.0001,start+.92);
        osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+.94);
      }
    }catch{}
  }
  function strings(advanced){
    const want=advanced?[4,5,6]:[2,3],n=want.length,L=advanced?15:12;
    const strings=load('song',advanced,Array(n).fill(L)).slice(),colors=[gold,mint,rose];
    let selected=1,motion;
    const root=R().showPage(advanced?'Three voices':'A note from a shorter string',
      canvas(184,92,'The strings are equally tight. Each wave shows how many vibrations fit in a single interval.')+
      fine('Keep A where it is. When A vibrates '+want[0]+' times, B should vibrate '+want[1]+(advanced?' times and C six':'')+' times.')+
      (advanced?row('pick'):'')+row('tune')+status+
      detail('Mark’s instrument','A shorter piece of the same string, pulled just as tight, vibrates faster. Try cutting its length in half. The slow-motion drawing counts vibrations. The sound plays the same ratios.'),[
      ['Pluck the strings',pluck,'pluck'],['Play it for the class',test,'test'],...end('song',advanced)]);
    const a=R().kit(root.querySelector('canvas')),note=root.querySelector('[role=status]');
    const cycles=i=>L*want[0]/strings[i];
    function render(t=0){
      const {r,line,e}=a;r(0,0,184,92,deep);
      strings.forEach((v,i)=>{
        const y=(i+.5)*92/n;
        a.text(9,y-3,'ABC'[i],colors[i]);r(20,y,128,1,'#7695a7');
        for(let j=0;j<=L;j++)r(20+j*128/L,y+9,1,3,sky);
        let py=y;
        for(let x=1;x<=128;x++){
          const yy=y+Math.sin(cycles(i)*Math.PI*2*(x/128-t))*7;
          line(19+x,py,20+x,yy,colors[i]);py=yy;
        }
        const stop=20+128*v/L;
        e(stop,y+9,i===selected?4:3,3,ink);e(stop,y+9,2,2,colors[i]);
        a.text(164,y-3,String(v),cream);
      });
    }
    function paint(msg){
      cancelAnimationFrame(motion);render();keep('song',advanced,strings.slice());
      if(advanced)R().check(root.querySelector('[data-pick]').children,selected-1);
      note.textContent=msg||'Vibrations · '+strings.map((_,i)=>'ABC'[i]+' '+Number(cycles(i).toFixed(2))).join(' · ');
    }
    function pluck(){
      cancelAnimationFrame(motion);play(strings.map(v=>220*L/v));
      const t=performance.now();
      function tick(now){
        if(!root.isConnected||!modal.open)return;
        const q=R().moving()?clamp((now-t)/1400,0,1):1;
        render(q===1?0:q);
        if(q<1)motion=requestAnimationFrame(tick);
      }
      tick(t);
    }
    function test(){
      const j=want.findIndex((target,i)=>cycles(i)!==target);
      if(j>=0){paint('“'+('ABC'[j])+' has '+(cycles(j)<want[j]?'too few waves. Try a shorter piece.”':'too many waves. Try a longer piece.”'));pluck();return;}
      play(strings.map(v=>220*L/v));R().finish('song',{lengths:strings.slice(),cycles:want},advanced);
    }
    function change(d){strings[selected]=clamp(strings[selected]+d,5,L);paint();}
    if(advanced)R().row(root,'pick',['B','C'].map((label,i)=>['String '+label,()=>{selected=i+1;paint();},'string-'+i]));
    R().row(root,'tune',[['Shorter',()=>change(-1),'short'],['Longer',()=>change(1),'long']]);
    paint();
  }
  const sky='#87c5d1';
  return {start,play};
})();
