/* Number Zero. The residents' public names and portraits come from the
   four streets. A call here is a local conversation in the little world. */
'use strict';
window.FarmDayOffData=(()=>{
  const groups={
    row:['Station Row','row-square','station-row'],
    line:['The Green Line','loop-market','green-people'],
    noon:['Five to twelve','noon-arcade','noon-people'],
    paper:['The Bindery','bindery-yard','bindery-people']
  };
  const stops={
    yard:['The end of the line','DEPOT','A bus with a garden on its roof is parked behind the ordinary ones.'],
    bus:['Number Zero','BUS','A brass cord all the way along the windows. Pull anywhere.'],
    garden:['The upper lawn','LAWN','A very small park going thirty miles an hour.'],
    court:['Geranium Court','COURT','A row of front steps. A very wide pavement. Almost everyone has brought a chair out.'],
    parade:['The little parade','SHOPS','Between the cabinet of used kettles and the ice cream place the paving stones are very warm.'],
    hall:['The hall by the shops','HALL','The floor has lines for six different games. All the chairs are in a heap beside the stage.'],
    fields:['The playing fields','FIELD','A strip of mown grass stretches almost all the way to the washing on the hill.'],
    cut:['Down by the cut','CANAL','There’s a bell for the ferry. They’ve been using a piece of bread to get the ducks out of the way.'],
    arches:['Under the arches','ARCHES','On Sundays the repair shops let people come in and use the tools.'],
    lido:['The neighborhood pool','POOL','A place to swim. A place to sit and think about going swimming. The second one is very popular.'],
    extra:['Just round the corner','SIDE','Seven small rooms a little way off the route. Somebody has to show you where the door is.']
  };
  const features={
    bicycle:'the yellow bicycle',phone:'a red telephone box',dog:'a dog at a window',piano:'a piano on wheels',
    ladder:'two ladders',rug:'a rug on a line',puddle:'a piece of sky in a puddle',van:'the blue van',
    chairs:'three chairs on a roof',clock:'the clock without hands',trees:'two very square trees',balloons:'a bunch of balloons'
  };
  const places=Object.keys(stops),road=places.slice(3,-1),friends={},circle={},keys=[],seven=[];
  const methods=['bowl','pot','tap','paddle','grow','swim','brass','pan','fly','chalk','find','stack'];
  function write(group,lines){
    for(const [k,row] of Object.entries(lines)){
      const [title,where,game,prop,feature,call,windowLine,arrive,play,trust,one,two,guest]=row;
      if(!road.includes(where)||!methods.includes(game)||!features[feature]||friends[k]||!groups[group])throw Error('No day ticket for '+k);
      friends[k]={k,title,where,game,prop,feature,call,windowLine,arrive,play,trust,answers:[one,two],guest,group};
      keys.push(k);if(group==='row')seven.push(k);
    }
  }
  function actor(k){
    const bucket=friends[k].group;
    const p=bucket==='row'?FarmRow.person(k):bucket==='line'?FarmLoop.actor(k):bucket==='noon'?FarmNoon.actor(k):FarmBinderyCast.actor(k);
    const {age,sex,name,appearance}=p;
    return {id:'dayoff:'+k,name,age,sex,appearance:{...appearance},dayoffPort:k};
  }
  const name=k=>k[0].toUpperCase()+k.slice(1);
  const mod=(i,n)=>(i%n+n)%n;
  const area=k=>'dayoff-'+k;
  const has=id=>typeof id==='string'&&id.startsWith('dayoff-')&&Object.hasOwn(stops,id.slice(7));
  const index=k=>keys.indexOf(k);
  return {groups,stops,places,road,features,methods,friends,circle,keys,seven,write,actor,name,mod,area,has,index};
})();
