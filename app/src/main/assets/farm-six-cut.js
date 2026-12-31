/* The back way from the fountain to the school offices. Each bean
   connects a bank to a matching stretch of flooded path. */
'use strict';
window.FarmSixCut=(()=>{
  const layouts=[
    [
      '#################################',
      '#.###########.~...~############.#',
      '#.###########.~.X.~############.#',
      '#.###########.~...~############.#',
      '#.###########.~...~############.#',
      '########......~...~.............#',
      '#.............~...bbB..########.#',
      '#*#.........#.~...~.............#',
      '#.#.........#.~...~.............#',
      '#.#.....1...#.~~~~~.#...........#',
      '#.#.........#.~~~~~.#......2..###',
      '#.#.........#.~~~~~.#.........###',
      '#.#.........#.~~~~~.#...........#',
      '#.#.........#.~~~~~.#...........#',
      '#.#.........#.~~~~~.#...........#',
      '#.#...........~~~~~.#...........#',
      '#.#...........~~~~~.#...........#',
      '#.#...........~~~~~.#...........#',
      '#..######....Aaaaaa...########..#',
      '#.............~~~~~.............#',
      '#...S.........~~~~~.......+.....#',
      '#.............~~~~~.............#',
      '#################################'
    ],
    [
      '#################################',
      '#.###########......############.#',
      '#.###########......############.#',
      '#.###########......############.#',
      '#.###########......############.#',
      '#........~~~..#......~~~...#....#',
      '#........~~~..#.S....~~~...#....#',
      '#........aaaA.#.....Bbbb...#.+..#',
      '#........~~~..#...#..~~~...#....#',
      '#........~~~......#..~~~...#....#',
      '#######..~~~......#..~~~...#....#',
      '#######..~~~....C.#..~~~........#',
      '#........~~~~~~~c~~~~~~~######..#',
      '#........~~~~~~~c~~~~~~~........#',
      '#...#####~~~~~~~c~~~~~~~........#',
      '#........~~~.........~~~..#######',
      '#........~~~..#......~~~..#######',
      '#..#..#..~~~..#......~~~....#...#',
      '#..#..#..~~~..#..####~~~....#...#',
      '#..#..#..~~~*.#......~~~....#.2.#',
      '#..#.1...~~~..#.X....~~~........#',
      '#........~~~.........~~~........#',
      '#################################'
    ],
    [
      '#################################',
      '#.###########.~~~~.############.#',
      '#.###########.~~~~.############.#',
      '#.###########.~~~~.############.#',
      '#.###########.~~~~.############.#',
      '#..X....#....*~~~~...#..........#',
      '#.......#.....ffffF..#...#####..#',
      '#.............~~~~............2.#',
      '#~~~~~~~~e~~~~~~~~~~~~~d~~~~~~~~#',
      '#~~~~~~~~e~~~~~~~~~~~~~d~~~~~~~~#',
      '#....1...E.#..~~~~.....D........#',
      '#..........#..bbbbB.#.######...+#',
      '#..#########..~~~~..#...........#',
      '#......#......~~~~..#....######.#',
      '#.............~~~~..#....######.#',
      '#~~~c~~~~~~~~~~~~~~~~~a~~~~~~~~~#',
      '#~~~c~~~~~~~~~~~~~~~~~a~~~~~~~~~#',
      '#...C.......##........A.....#...#',
      '#...........##..............#...#',
      '#..#######..##...##########.#...#',
      '#.............................S.#',
      '#...............................#',
      '#################################'
    ]
  ];
  const titles=['Tennis courts','Greenhouse','School offices'];
  const tracks=['oak','bridge','steps'];
  const tile=16,center=n=>n*tile+8,grid=n=>Math.floor(n/tile);
  const patch=tag=>/^[A-F]$/.test(tag);
  function start({controls,button,fx,score,state:s,save,fight,done,leave,deck,cast,heading}){
    let walk,area,all,active=null,grown,keys=new Map(),mode='pause',clock=0,toast='',until=0,last=0;
    let dx=0,dy=0,closed=false;
    s.level??=0;s.stars??=0;s.inside=true;
    const badges=()=>Number(s.picked.includes('1'))+Number(s.picked.includes('2'));
    const seeds=()=>1+badges()+Number(s.picked.includes('+'))-grown.size;
    const shown=p=>!s.picked.includes(p.tag)&&!grown.has(p.tag.toLowerCase());
    const points=()=>all.filter(shown);
    function remember(){
      s.xy=walk.position();s.vines=[...grown];save();last=clock;
    }
    function status(){
      const n=seeds();
      heading(titles[s.level],n+(n===1?' bean':' beans')+' · '+badges()+'/2 keys ★'+s.stars+'/3');
    }
    function flash(text){
      toast=text;until=clock+2.4;deck.update();
    }
    function idle(){
      keys.clear();dx=dy=0;walk?.stop();
    }
    function reset(next){
      mode=next;deck.hide();idle();controls.replaceChildren();controls.scrollTop=0;
    }
    function text(tag,copy){
      const node=document.createElement(tag);node.textContent=copy;controls.append(node);
    }
    function resume(){
      if(closed)return;
      s.started=true;
      reset('walk');status();score.cue(tracks[s.level]);deck.show({dir,press,prompt,step:walk.step});
    }
    function prompt(){
      const p=all[active];
      if(p&&shown(p)){
        if(p.tag==='X')return badges()===2?'A  Unlock':'Two keys needed';
        if(p.tag==='*')return 'A  Open chest';
        if(p.tag==='+')return 'A  Take bean';
        if(patch(p.tag))return seeds()?'A  Plant':'L  Recover bean';
        return 'A  '+FarmSixBattle.name(p.encounter);
      }
      return seeds()?'X  Map   Y  Beans':'X  Map   L  Recover bean';
    }
    function menu(chart=false){
      reset(chart?'map':'options');remember();
      text('p',chart?'Blue is you. Red is staff. Plant at a gold patch. Both staff keys open the gate.':
        'A plants a bean or picks one up. Collect both keys. L takes back the last bean. Find all three stars to start the final battles with extra Bond.');
      const row=document.createElement('div');row.className='six-row';controls.append(row);
      button(row,'Back',s.started?resume:intro,'six-primary');
      button(row,chart?'Controls':'Map',()=>menu(!chart));
      button(row,'Retrace',undo);
      button(row,'Return to school',returnToSchool);
    }
    function returnToSchool(){closed=true;s.inside=false;leave();}
    function undo(){
      const k=s.vines.at(-1);
      if(!k){resume();flash('No vines yet.');return;}
      // The last planting spot is always on the connected bank from which
      // it grew. Returning there keeps both friends off the vanishing span.
      const p=all.find(v=>v.tag===k.toUpperCase());
      const pos=area.points[p.i];
      grown.delete(k);area.revision++;walk.replant(...pos);active=null;
      resume();remember();fx('step');flash('Bean recovered.');
    }
    function press(id){
      if(closed||mode!=='walk')return;
      if(id==='action'){
        if(active!==null)trigger(active);
        else flash('X  Map     Y  Controls');
      }else if(id==='homes'||id==='zr')menu(true);
      else if(id==='zl')undo();
      else if(id==='cancel')idle();
      else menu();
    }
    function dir(x=dx,y=dy){
      if(mode!=='walk'||closed)return;
      dx=x;dy=y;
      for(const k of keys.values()){
        if(k==='up'||k==='down')y=k==='up'?-1:1;
        else x=k==='left'?-1:1;
      }
      walk.direction(x,y);
    }
    function input(key,source=key){
      if(mode!=='walk'){
        if(key==='back'){
          if(mode==='intro')returnToSchool();
          else if(!s.started)intro();
          else resume();
          return true;
        }
        return false;
      }
      if(key==='ok')press('action');
      else if(key==='back')menu();
      else{keys.set(source,key);dir();}
      return true;
    }
    function trigger(i){
      if(closed||mode!=='walk')return;
      const p=all[i];if(!p||!shown(p))return;
      const tag=p.tag;
      idle();
      if(patch(tag)){
        if(!seeds()){flash('No beans. L takes one back.');return;}
        grown.add(tag.toLowerCase());area.revision++;walk.refresh();
        fx('find');flash('A new crossing.');
      }else if(tag==='X'){
        if(badges()!==2){flash('Both staff keys open the gate.');return;}
        reset('gate');fx('warp');
        if(s.level===2){closed=true;s.inside=false;done();return;}
        s.level++;s.picked=[];s.xy=null;s.vines=[];
        load();remember();resume();return;
      }else if(p.type==='enemy'){
        reset('battle');remember();
        fight(p.encounter,()=>{
          s.picked.push(tag);active=null;remember();resume();
          flash('Staff key   +   one bean');
        });
        return;
      }else{
        s.picked.push(tag);fx('find');
        if(tag==='*'){s.stars++;flash('Star   '+s.stars+' of 3');}
        else flash('One more bean.');
      }
      active=null;status();deck.update();remember();
    }
    function load(){
      const n=s.level,rows=layouts[n],paint=FarmSixGardens.build(n,rows);
      s.picked??=[];s.vines??=[];
      grown=new Set(s.vines);all=[];active=null;until=0;
      area={w:rows[0].length*tile,h:rows.length*tile,points:[],classmates:[],revision:0,
        walk(x,y){
          const c=rows[grid(y)]?.[grid(x)];
          return !!c&&!('#~'.includes(c)||/[a-f]/.test(c)&&!grown.has(c));
        },
        draw(d,t){paint(d,t,grown,all[active]?.tag||null);}
      };
      rows.forEach((r,y)=>[...r].forEach((tag,x)=>{
        if(!'S12+*XABCDEF'.includes(tag))return;
        const pos=[center(x),center(y)];
        if(tag==='S'){area.spawn=pos;return;}
        const type=tag==='X'?'gate':tag==='*'?'chest':tag==='1'||tag==='2'?'enemy':patch(tag)?'patch':'memory';
        all.push({tag,i:all.length,type,encounter:type==='enemy'?38+2*n+Number(tag)-1:undefined});
        area.points.push(pos);
      }));
      const [x,y]=s.xy||area.spawn;
      walk=FarmSixWalk.create({index:n+6,area,x,y,points,trigger,cast,
        nearby(i){active=i;deck.update();}});
      status();
    }
    function draw(d,t,play){
      if(closed)return;
      const dt=Math.min(.1,Math.max(0,t-clock));clock=t;
      if(mode==='map'){
        const goal=points().find(p=>badges()===2?p.tag==='X':p.type==='enemy');
        walk.overview(d,t,goal?.i);return;
      }
      const live=play&&mode==='walk';
      walk.draw(d,t,dt,live);
      if(live&&t-last>1.5){
        const [x,y]=walk.position();
        if(x!==s.xy?.[0]||y!==s.xy?.[1])remember();else last=t;
      }
      if(until>t&&live){
        const y=8-(d.canvas.height-216)/2;
        d.save();d.fillStyle='#13273af2';d.fillRect(49,y,254,24);
        d.font='19px "Ancestral Pixel",monospace';d.textAlign='center';d.fillStyle='#fff2cb';
        d.fillText(toast,176,y+17,246);d.restore();
      }
    }
    function intro(){
      reset('intro');
      text('p','Cross the flooded courts. Plant beans in the gold rings. Each staff member carries a gate key and another bean.');
      button(controls,'Take the back way',resume,'six-primary');
      button(controls,'Map',()=>menu(true));
    }
    load();remember();
    if(!s.started)intro();else resume();
    return {draw,input,snapshot(){s.xy=walk.position();},up:key=>{if(keys.delete(key))dir();},idle,
      tap:(x,y)=>{if(mode==='walk')walk.tap(x,y);else if(mode==='map')input('back');},
      backdrop:(d,t)=>walk.backdrop(d,t),stop(){closed=true;idle();}};
  }
  return {layouts,start};
})();
