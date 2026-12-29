/* Every road has two ends. Arrivals start facing town, departures start
   at the town end. The landmark can be visited without leaving the trail. */
'use strict';
window.FarmWalks=(()=>{
  const artist=id=>FarmWalksEast[id]||FarmWalksWest[id]||FarmWalksFar[id];
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  function scene(c,t){
    const canvas=Object.assign(document.createElement('canvas'),{width:280,height:247});
    const a=FarmPlacesArt.kit(canvas);
    return {...artist(c.id)(a,t),canvas,a};
  }
  function pause(t){
    const c=FarmTowns.here(),view=scene(c,t),{look}=view;
    const row=(name,go,id)=>[name,()=>{closeModal();FarmGame.walkTo({kind:'portal',id:go});},id];
    const page=FarmPage.show(view.name,FarmPage.canvas(210,92,look.label)+
      FarmPage.text(t.night&&look.night||look.line),[
        window.FarmVideos?.offer(c),['Stay here',closeModal,'linger'],row('Walk into '+c.name,'town','walk-town'),
        row(c.id==='boone'?'Bus to Charlotte airport':'Walk to the airport','exit','walk-out')]);
    const d=page.querySelector('canvas').getContext('2d');
    d.imageSmoothingEnabled=false;
    view.animate?.(FarmArt.brush(view.a.d),1);
    d.drawImage(view.canvas,0,0,280,123,0,0,210,92);
  }
  function make(c,t){
    const {canvas,a,look,name,animate,blocks=[],bounds={x:8,y:122,w:264,h:63}}=scene(c,t);
    const {r,e,text,box}=a,ink='#3d2634',cream='#fff4c3',gold='#ffcb65';
    const spawn={x:57,y:151},targets=[];
    for(const [x,dx,id,to,title,label] of [
      [25,-1,'exit','airport',c.id==='boone'?'BUS':'AIRPORT',c.id==='boone'?'Bus to Charlotte airport':c.code+' airport'],
      [255,1,'town','crossroads','TOWN',c.name+' · walk into town']]){
      const col=dx<0?'#285472':'#275c52';
      e(x,151,9,2,'#3b273752');r(x-2,133,5,18,ink);r(x-1,136,2,14,'#ca874d');
      box(x-21,126,43,15,col,ink,gold);text(x-dx*4,131,title,cream);
      for(let j=0;j<5;j++)r(x+dx*(18-j),133-j,1,1+2*j,gold);
      targets.push({kind:'portal',townLink:true,id,to,label,x,y:151,dir:dx<0?'left':'right',
        verb:dx>0?'Walk into town':c.id==='boone'?'Take the bus':'Go to airport',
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
