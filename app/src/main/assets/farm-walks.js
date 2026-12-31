/* Every road has two ends. Arrivals start facing town, departures start
   at the town end. The landmark can be visited without leaving the trail. */
'use strict';
window.FarmWalks=(()=>{
  const artist=id=>id==='seoul'?FarmSeoul.river:FarmWalksEast[id]||FarmWalksWest[id]||FarmWalksFar[id];
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  function scene(c,t){
    const canvas=Object.assign(document.createElement('canvas'),{width:280,height:247});
    const a=FarmPlacesArt.kit(canvas);
    return {...artist(c.id)(a,t),canvas,a};
  }
  // An optional stop along the walk. The player can leave or retry without
  // losing their route. Only the completed action writes a journal entry.
  function stop(c,t){
    const back=['Back to the view',()=>pause(t),'view'];
    const ask=(title,line,answers)=>FarmPage.scene(title,line,[...answers,back]);
    const finish=(id,title,line)=>{
      FarmLife.event(id,line);
      ask(title,line,[]);
    };
    if(c.id==='wilmington'){
      const line=loose=>ask('Cape Fear Riverwalk',loose?
        'The loop slips off the piling. The red float is still pinned under the plank. A little wave is coming.':
        'The fishing line has looped around a piling. Every time the boat rocks, the loop pulls tighter.',
        loose?[
          ['Lift as the water rises',()=>finish('riverwalk-float','Free of the dock',
            'I lifted the line with the tide. The little red float came bobbing out, its white stripe bright as a new tooth.'),'lift'],
          ['Pull from the bank',()=>line(false),'pull']
        ]:[
          ['Reel it in',()=>ask('A tight knot','The line sings like a plucked string. The float barely moves.',
            [['Let the line go slack',()=>line(true),'slack']]),'reel'],
          ['Let the line go slack',()=>line(true),'slack']
        ]);
      return ['Free the fishing line',()=>line(false),'float'];
    }
    if(c.id==='boone'){
      const listen=again=>ask('Blue Ridge Mill',[
        again?'The clicks come from the gears. Listen for the paddle that reaches the water first.':
          'One paddle is longer. You close your eyes. Which sound comes around just once every turn?',
        'Click, splash. Click, splash. Click, THUMP. Click, splash. Click, splash. Click, THUMP.'
      ],[
        ['The deep thump',()=>finish('mill-paddle','One long paddle',
          'I picked out the long paddle by its thump. A sliver of wood in the millrace had worn as smooth as a spoon.'),'thump'],
        ['The click',()=>listen(true),'click']
      ]);
      return ['Listen to the mill wheel',()=>listen(false),'paddle'];
    }
    if(c.id==='santabarbara'){
      const draw=steady=>ask('A pencil and a folded map',steady?
        'The pier holds still at last. On the back of the map, where will you put the first pencil mark?':
        'Through the brass telescope the whole wharf jumps every time you lean on the railing.',steady?[
          ['Start with the horizon',()=>finish('wharf-sketch','Cabrillo Boulevard',
            'I drew the horizon straight across the fold in my map. Now when I open it, the Pacific goes on for another page.'),'horizon'],
          [t.night?'Draw the lights first':'Start with the pelican',()=>finish('wharf-sketch','Cabrillo Boulevard',t.night?
            'I drew the lights of Stearns Wharf twice. The ones in the water took up most of the page.':
            'I sketched a pelican with its belly on the water. Its reflection did the rest of the work.'),'detail']
        ]:[
          ['Step back from the rail',()=>draw(true),'steady'],
          ['Try drawing it anyway',()=>ask('A crooked pier','The wharf on the paper has three very sharp corners.',
            [['Take your weight off the rail',()=>draw(true),'steady']]),'draw']
        ]);
      return ['Sketch the wharf',()=>draw(false),'sketch'];
    }
  }
  function pause(t){
    const c=FarmTowns.here(),view=scene(c,t),{look}=view;
    const row=(name,go,id)=>[name,()=>{closeModal();FarmGame.walkTo({kind:'portal',id:go});},id];
    const korea=c.id==='pyongyang';
    const activity=stop(c,t),video=window.FarmVideos?.offer(c),stay=[korea?'더 둘러보기':'Stay here',closeModal,'linger'];
    if(korea&&video){video[0]='동영상 보관하고 보기';video[3]='같은 자리에서 찍은 낮과 밤의 풍경입니다.';}
    const nearby=activity&&video?[FarmPage.group('Stay a while',[activity,stay],activity[0])]:[activity,stay];
    const arch=korea&&look.label==='개선문'&&!t.night;
    const page=FarmPage.show(view.name,(arch?FarmPage.canvas(218,164,look.label):FarmPage.canvas(210,92,look.label))+
      FarmPage.text(t.night&&look.night||look.line),[
        video,...nearby,row(korea?'평양 시내로':'Walk into '+c.name,'town','walk-town'),
        row(korea?'비행장으로':c.id==='boone'?'Bus to Charlotte airport':'Walk to the airport','exit','walk-out')],korea?'pyongyang':'page');
    if(korea)FarmPyongyangText.travel(page);
    if(arch){
      const a=FarmPlacesArt.kit(page.querySelector('canvas'));
      FarmPyongyangArt.skyline(a,t,120);FarmPyongyangArt.plaza(a,120);
      FarmPyongyangLandmarks.arch(a,109,147);
      return;
    }
    const d=page.querySelector('canvas').getContext('2d');
    d.imageSmoothingEnabled=false;
    view.animate?.(FarmArt.brush(view.a.d),1);
    d.drawImage(view.canvas,0,0,280,123,0,0,210,92);
  }
  function make(c,t){
    const {canvas,a,look,name,animate,blocks=[],bounds={x:8,y:122,w:264,h:63}}=scene(c,t);
    const {r,e,text,box}=a,ink='#3d2634',cream='#fff4c3',gold='#ffcb65';
    const spawn={x:57,y:151},targets=[],korea=c.id==='pyongyang';
    for(const [x,dx,id,to,title,label] of [
      [25,-1,'exit','airport',korea?'비행장':c.id==='boone'?'BUS':'AIRPORT',korea?'평양국제비행장':c.id==='boone'?'Bus to Charlotte airport':c.code+' airport'],
      [255,1,'town','crossroads',korea?'시내':'TOWN',korea?'평양 시내로':c.name+' · walk into town']]){
      const col=dx<0?'#285472':'#275c52';
      e(x,151,9,2,'#3b273752');r(x-2,133,5,18,ink);r(x-1,136,2,14,'#ca874d');
      box(x-21,126,43,15,col,ink,gold);text(x-dx*4,131,title,cream);
      for(let j=0;j<5;j++)r(x+dx*(18-j),133-j,1,1+2*j,gold);
      targets.push({kind:'portal',townLink:true,id,to,label,x,y:151,dir:dx<0?'left':'right',
        verb:korea?label:dx>0?'Walk into town':c.id==='boone'?'Take the bus':'Go to airport',
        arrival:dx<0?spawn:{x:223,y:151},hitbox:{x:x-23,y:119,w:46,h:46}});
    }
    targets.push({kind:'look',townRoads:true,id:'view',x:look.x,y:look.y,label:look.label,
      hitbox:{x:look.x-18,y:look.y-32,w:36,h:36}});
    // Directional inlays remain in sight on narrow screens when one end is off camera.
    for(const [x,dir] of [[88,-1],[192,1]])for(const i of [0,6]){
      for(const [dy,color] of [[1,'#7a493dc9'],[0,'#fff1be']])
        for(let j=0;j<4;j++)for(const s of [-1,1])r(x+i*dir-dir*j,151+s*j+dy,2,1,color);
    }
    return {name:c.name+' · '+name,w:280,h:247,targets,spawn,blocks,bounds,spots:{},seats:[],
      paint(d,p,clock){
        d.drawImage(canvas,0,0);
        const seconds=still.matches?1:clock;
        animate?.(p,seconds);
        const x=look.x,y=look.y-16+Math.round(2*Math.sin(seconds*2));
        for(let j=0;j<4;j++){
          p.rect(x-j,y-4+j,2*j+1,9-2*j,ink);
          p.rect(x-j+1,y-3+j,Math.max(0,j*2-1),7-2*j,gold);
        }
        p.rect(x,y-2,1,5,cream);p.rect(x-1,y,3,1,cream);
      }};
  }
  return {make,scene,pause};
})();
