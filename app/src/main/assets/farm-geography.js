/* The reverse of a keepsake joins an actual stop to a place drawn from it.
   Leave the original exits, timetables and story gates in place. */
'use strict';
window.FarmGeography=(()=>{
  // The sketchbook has its own map sheet. A place drawn on an old ticket
  // can still be pinned, resumed, searched and walked into by its original ID.
  const sketches={
    station:'Trigo Road · show flyer',green:'Edmonton · tram ticket',arcade:'UCSB · seminar handout',
    binding:'Del Playa · endpaper',spokes:'Briarwood · bicycle sketch',schoolhouse:'New Human School · plans',
    freight:'Station Row · piano score',stationlot:'Trigo Road · market plan',halfway:'Station Row · shift book',
    'number-zero':'Edmonton · day ticket',upstairs:'Escondido · moving box',stillup:'Station Row · photo strip',
    walking:'Station Row · walk notes'
  };
  function page(id){
    return /^upstairs-flat[0-9]+$/.test(id)?'Apartment sketches':sketches[id];
  }
  const ends=new Map();
  function pair(left,right,title,story,color,special){
    for(const [here,there,reverse] of [[left,right,false],[right,left,true]]){
      ends.set(here[0],{from:here[1],to:there[1],dest:there[0],title,story,color,
        action:!reverse&&special,reverse});
    }
  }
  pair(['iv-plaza','Trigo Road · Isla Vista'],['row-square','Station Row'],
    'The back of a show flyer',
    'Someone drew the walk home from Trigo on the back of a flyer. Beyond the last real storefront, the pen kept going. A movie house, a wash house, a radio tower. Station Row.',
    '#b44e59');
  pair(['ualberta-legislature','Legislature grounds · Edmonton'],['loop-market','Glass Market'],
    'A streetcar ticket',
    'An Edmonton streetcar crosses the High Level Bridge. On the back of the ticket a green pencil line runs on past the end of the tracks, all the way to Glass Market.',
    '#276649');
  pair(['iv-coast','Del Playa · Isla Vista'],['bindery-yard','The Bookbindery'],
    'A book with salt in the spine',
    'The endpaper is a rubbing of the grain in a weathered Del Playa railing. Turn it sideways. There’s a whole little harbor in the wood, with a bookbindery beside the water.',
    '#326d88');
  pair(['santabarbara','UC Santa Barbara'],['noon-arcade','The west arcade'],
    'Five minutes before lunch',
    'The back of a UCSB seminar handout is covered in lunch plans. A line joins all the offices, even the ones a whole campus apart. Fold the page on that line and everyone shares an arcade.',
    '#975383');
  pair(['jing-landing','Pear Tree Court · Pflugerville'],['row-river','Three Lines Footbridge'],
    'A leaf in a library book',
    'A pear leaf marks a drawing of Gilleland Creek in Pflugerville. Jing has added three little lines across the water. A bridge wide enough for two people to stop and talk.',
    '#507839');
  pair(['cherokee-top','Upstairs · Cherokee Lane'],['reach-square','Reach'],
    'A school made of boxes',
    'A whole town fits inside the lid of a moving box from Escondido. A folded school, a thread for a ferry cable, five little houses and a pencil dot where you can stand.',
    '#a43b37');
  pair(['edmonton','Edmonton in winter'],['winter-yard','The December line'],
    'An extra stop',
    'A little foil star is stuck to a paper Edmonton skyline. Behind it is a date instead of a station name. The last car of the year stops here.',
    '#315481',()=>FarmLife.open('winter-fair'));
  pair(['boone','Boone · Appalachian State'],['rivercity-ford','The Lower River'],
    'A dog-eared paperback',
    'A bookmark from Boone has slipped down into We the Nameless. The bottom edge of the paper has gone soft where the river crosses the page.',
    '#9e532f',()=>FarmLife.open(!FarmLife.visiting&&window.FarmRiverCity?.summary?.()?.entered?'river-arrive':'we'));

  // Keep the little card near the arrival point and out of doors and aisles.
  // Try both sides, in case a visiting character has taken one spot.
  function beside(map){
    const b=map.bounds,start=map.spawn;
    let point,best=Infinity;
    for(let y=b.y+23;y<b.y+b.h-7;y+=8)for(let x=b.x+16;x<b.x+b.w-16;x+=9){
      const cost=Math.abs(Math.abs(x-start.x)-58)+Math.abs(y-start.y+10);
      if(cost>=best)continue;
      const near=q=>q&&x+15>q.x&&x-15<q.x+q.w&&y+5>q.y&&y-24<q.y+q.h;
      const close=q=>Math.abs(q.x-x)<26&&Math.abs(q.y-y)<24;
      if(map.blocks.some(near)||map.targets.some(o=>near(o.hitbox)||close(o))||map.seats.some(close))continue;
      point={x,y};best=cost;
    }
    return point;
  }
  function card({rect:r},x,y,color,clock){
    r(x-10,y-3,22,4,'#31192d40');
    r(x-10,y-16,20,15,'#452739');r(x-9,y-15,18,13,'#fff0bc');
    r(x-8,y-14,7,8,color);r(x-7,y-12,2,2,'#ffcc4f');
    r(x-5,y-10,3,2,'#8ad6b4');r(x-8,y-8,7,1,'#acd69c');
    for(let j=0;j<3;j++)r(x+1,y-11+j*3,6-j,1,'#91573f');
    r(x+5,y-15,3,3,'#d45844');r(x-4,y-17,7,3,'#eab059');
    if(Math.sin(clock*3)>-.3){r(x+9,y-21,1,7,'#fff4ab');r(x+6,y-18,7,1,'#ffffda');}
  }
  function attach(id,map){
    const note=ends.get(id);
    if(!note||!map)return map;
    const at=beside(map);
    if(!at)return map;
    const {x,y}=at,paint=map.paint;
    map.targets.push({id:'keepsake',kind:'look',geography:id,label:note.title,x,y,
      hitbox:{x:x-14,y:y-23,w:28,h:26}});
    map.paint=function(d,p,clock,...rest){
      paint.call(this,d,p,clock,...rest);
      card(p,x,y,note.color,clock);
    };
    return map;
  }
  function discovered(id){
    const note=ends.get(id);
    const seen=FarmLife.get('keepsakeTrips',[]);
    return note&&Array.isArray(seen)&&seen.includes(note.reverse?note.dest:id)?note:null;
  }
  function use(target){
    const note=ends.get(target.geography);
    if(!note)return;
    if(!discovered(target.geography)){
      const seen=FarmLife.get('keepsakeTrips',[]);
      FarmLife.set('keepsakeTrips',[...Array.isArray(seen)?seen:[],note.reverse?note.dest:target.geography]);
    }
    const {show,text,fine}=FarmPage;
    const visit=note.action||(()=>FarmLife.open(note.dest));
    const label=note.dest==='rivercity-ford'?'Open We the Nameless':note.dest==='winter-yard'?'Open the December calendar':note.to;
    show(note.title,fine(note.from)+text(note.story),[
      [label,visit,'follow'],['Put it back',()=>closeModal(),'leave']
    ]);
  }
  return {has:()=>false,attach,use,page,discovered};
})();
