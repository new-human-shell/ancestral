/* Memory repairs, with no time limits. Every light board is scrambled by
   playing a solution backwards. Replaying a melody works without audio. */
'use strict';
window.FarmSixPuzzles=(()=>{
  const tasks={
    10:['lights','Bad sectors','Attendance file',3,[0,3,4,8]],
    11:['order','Lock combination','Sign-out sheet','The only odd number goes last. Double the first to get the second. The third is two less than the first.',['8','2','7','4'],[3,0,1,2]],
    12:['push','The long way round','Three sets of footprints',['#######','#    o#','#  #  #','#  $  #','# @   #','#######'],'Get below the ball. Push it up once, then around the right side of the block.'],
    13:['echo','Under the oak','Cartridge',[0,2,1,0,3]],
    20:['lights','Patch the mixer','Chair in C sharp',4,[0,1,5,7,9,10]],
    21:['push','Find the other boot','Red rain boot',['########','#  o  o#','#   #  #','# $  $ #','#  @   #','########'],'Move both cases one square right before pushing them up.'],
    22:['echo','G’Wednesday','Demo tape',[0,3,1,0,2,1,3]],
    23:['order','Last show of the tour','Ticket stub','First, the date in March. The band goes just before the encore. Doors open an hour before sound check.',['Encore','6 pm','The band','Mar 10','7 pm'],[3,1,4,2,0]],
    30:['push','Table for two','Hot soup',['#########','#o    #o#','#  $  $ #','# #  #  #','#    @  #','#########'],'Push the right bowl to the east wall, then go around to push it north. Do the west bowl the same way.'],
    31:['lights','Raise the bridge','Bridge key',4,[0,1,3,5,7,8,10,14]],
    32:['order','A letter takes the long way','Unsent invitation','Frog delivers last. Seal follows pen immediately. Stamp goes after fold. Paper comes before pen.',['Fold','Frog','Paper','Stamp','Seal','Pen'],[2,5,4,0,3,1]],
    33:['echo','The spoons of legend','Two silver spoons',[1,2,3,0,2,1,3,2]],
    40:['push','One square closer','Six feet',['########','# o  o #','#  ##  #','# $  $ #','#   @  #','########'],'Stand below each piece and push it twice.'],
    41:['echo','The missing verse','Six months',[3,1,0,3,2,0,1,2,3]],
    42:['lights','Reunite the years','Six years',4,[0,1,2,5,6,8,9,11,12,15]],
    43:['order','The last draft','Red ribbon','Read from left to right. Each word belongs in Jarrod’s message.',['boop.','Let’s','to','dude.','plan','ya','Miss'],[6,5,3,1,4,2,0]]
  };
  const pitches=[60,64,67,72],labels=['Do','Mi','Sol','Do+'];
  function start({id,root,done,leave}){
    const [kind,title,,a,b,c]=tasks[id],sfx=FarmSixMusic.effect;
    let moves=[],hint=false,note=-1,anim=false,held=[],error='',won=false;
    const box=document.createElement('div');box.className='six-task';root.replaceChildren(box);
    const active=()=>box.isConnected;
    function button(host,text,go,cl='',off=false){
      const el=document.createElement('button');
      el.className=cl;el.type='button';el.textContent=text;el.disabled=off;
      el.onclick=()=>{if(!off&&active()&&!won)go();};host.append(el);return el;
    }
    function el(name,cls,txt){
      const node=document.createElement(name);node.className=cls;node.textContent=txt||'';box.append(node);return node;
    }
    function check(ok){
      if(ok){won=true;done();}
    }
    function render(){
      if(!active()||won)return;
      box.replaceChildren();el('h3','',title);
      const info=el('p','six-prompt'),board=el('div','six-board '+kind);
      const row=el('div','six-row');
      const sync=v=>{moves=v;error='';render();};
      const hintLine=txt=>{info.textContent=txt;};
      if(kind==='lights'){
        const n=a,cells=Array(n*n).fill(1);
        for(const k of [...b,...moves])for(let i=0;i<cells.length;i++)
          if(Math.abs(k%n-i%n)+Math.abs(Math.floor(k/n)-Math.floor(i/n))<=1)cells[i]^=1;
        const next=[...b,...moves].find(k=>[...b,...moves].filter(v=>v===k).length%2);
        hintLine(hint?'Try switch '+(next+1)+'. Tap Hint again to hide this.':'Light every square. A switch flips itself and its four neighbors.');
        board.style.gridTemplateColumns='repeat('+n+',1fr)';
        cells.forEach((on,i)=>button(board,(i+1)+'',()=>{sfx('note',54+i);sync([...moves,i]);},
          (on?'is-lit ':'')+(hint&&next===i?'is-hint':'')).setAttribute('aria-label','Switch '+(i+1)+(on?' on':' off')));
        if(cells.every(Boolean))return check(true);
      }else if(kind==='order'){
        hintLine(hint?'Next in line — '+b[c[moves.length]]:error||a);
        board.style.gridTemplateColumns='repeat('+Math.min(4,Math.ceil(b.length/2))+',1fr)';
        b.forEach((v,i)=>button(board,moves.includes(i)?(moves.indexOf(i)+1)+' · '+v:v,()=>{
          sfx('note',60+moves.length*2);
          if(i===c[moves.length]){
            if(moves.length+1===c.length)return check(true);
            sync([...moves,i]);
          }else{error='That doesn’t fit here. Keep the right pieces and try another.';render();}
        },moves.includes(i)?'is-lit':'',moves.includes(i)));
      }else if(kind==='echo'){
        hintLine(hint?a.map(i=>labels[i]).join('  ·  '):anim?'Listen and watch the keys light up.':error||'Repeat the tune in order. Take your time.');
        el('div','six-echo',a.map((v,i)=>i<moves.length?'●':'○').join(' '));
        labels.forEach((v,i)=>button(board,v,()=>{
          sfx('note',pitches[i]);note=i;
          if(i===a[moves.length]){
            if(moves.length+1===a.length)return check(true);
            sync([...moves,i]);
          }else{error='Almost. Try the same note again.';render();}
          later(()=>{note=-1;render();},220);
        },note===i?'is-lit':'',anim));
        button(row,'Hear it',play,'',anim);
      }else{
        const w=a[0].length,tiles=a.join(''),targets=[...tiles].flatMap((v,i)=>v==='o'?[i]:[]);
        let who=tiles.indexOf('@'),crates=[...tiles].flatMap((v,i)=>v==='$'?[i]:[]);
        function advance(step){
          const to=who+step,idx=crates.indexOf(to);
          if(tiles[to]==='#')return false;
          if(idx>=0){
            if(tiles[to+step]==='#'||crates.includes(to+step))return false;
            crates[idx]=to+step;
          }
          who=to;return true;
        }
        moves.forEach(advance);
        if(crates.every(v=>targets.includes(v)))return check(true);
        hintLine(hint?b:'Push each gold box onto a ring. You can undo any move.');
        board.style.gridTemplateColumns='repeat('+w+',1fr)';
        for(let i=0;i<tiles.length;i++){
          const v=document.createElement('span'),crate=crates.includes(i);
          v.className=tiles[i]==='#'?'wall':crate?(targets.includes(i)?'placed':'box'):who===i?'hero':'';
          v.textContent=who===i?'▲':crate?'◆':targets.includes(i)?'○':'';
          board.append(v);
        }
        const pad=el('div','six-row');
        board.after(pad);
        [-1,-w,w,1].forEach((k,i)=>button(pad,['←','↑','↓','→'][i],()=>{
          if(advance(k)){sfx('step');sync([...moves,k]);}
        }).dataset.dir=['left','up','down','right'][i]);
      }
      button(row,'Undo',()=>sync(moves.slice(0,-1)),'',!moves.length||anim);
      button(row,'Reset',()=>sync([]),'',anim);
      button(row,hint?'Clue':'Hint',()=>{hint=!hint;error='';render();},'',anim);
      button(row,'Back',leave);
    }
    function later(fn,ms){held.push(setTimeout(()=>{if(active()&&!won)fn();},ms));}
    function play(){
      held.forEach(clearTimeout);held=[];anim=true;note=-1;error='';render();
      a.forEach((v,i)=>{
        later(()=>{note=v;sfx('note',pitches[v]);render();},240+i*530);
        later(()=>{note=-1;if(i===a.length-1)anim=false;render();},620+i*530);
      });
    }
    if(kind==='echo')play();else render();
  }
  return {tasks,start};
})();
