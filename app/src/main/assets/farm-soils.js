// One growing season per region. These are broad game settings, not weather
// observations. The harvest depends on where the bed is, even while travelling.
'use strict';
window.FarmSoils=(()=>{
  const regions={};
  function zone(ids,soil,fertility,favorites,slow='',dry=false){
    for(const id of ids.split(' '))regions[id]={soil,fertility,favorites:favorites.split(' '),slow:slow.split(' '),dry};
  }
  zone('changchun','Black earth',2,'corn soybean rice wheat potato cabbage','pepper strawberry');
  zone('waterloo rockyriver','Glacial loam',1,'corn soybean wheat potato pea','rice millet');
  zone('edmonton','Prairie soil',1,'wheat pea potato cabbage turnip','rice pepper cucumber');
  zone('santabarbara carlsbad lajolla sandiego','Coastal loam',1,'strawberry tomato carrot wild pea cabbage','rice corn');
  zone('escondido pasadena losangeles','Dry valley soil',0,'pepper tomato sunflower millet','rice cabbage');
  zone('austin','Clay loam',0,'pepper pumpkin tomato millet sunflower','rice');
  zone('wilmington greenville','Sandy loam',0,'bean cucumber pepper strawberry','wheat');
  zone('woodstock charlotte chapel','Piedmont soil',0,'corn pumpkin bean soybean','rice');
  zone('boone','Mountain soil',0,'potato cabbage carrot turnip','rice pepper');
  zone('seattle london','Cool loam',0,'pea potato cabbage turnip strawberry','pepper millet');
  zone('newyork paris','Valley loam',1,'wheat carrot bean cabbage pea','rice');
  zone('beijing','Northern plain',0,'wheat corn millet cabbage','rice');
  zone('pyongyang','River plain',1,'rice corn soybean potato cabbage','pepper');
  zone('seoul','River loam',1,'rice pepper soybean cabbage','millet');
  zone('shanghai fujian','Humid lowlands',1,'rice cucumber bean soybean','millet');
  zone('yunnan','Terraced soil',0,'rice potato pepper cucumber','wheat');
  zone('hyderabad','Red plateau soil',0,'millet pepper rice','pea cabbage');
  zone('saltlake','Dry basin',-1,'millet sunflower wheat','rice cucumber',true);
  const indoor={soil:'Potting soil',fertility:0,favorites:[],slow:[],dry:true};
  const pots={rabbit:[[21,110],[21,187]],parents:[[231,106],[325,297]],
    'beijing-home':[[225,80]],'hyderabad-home':[[225,80]],'fujian-home':[[248,200]],'carlsbad-home':[[248,91]]};
  for(const id of ['newyork','losangeles','seattle','waterloo'])pots[id+'-home']=[[202,82]];
  for(const id of ['pasadena','rockyriver','saltlake','woodstock'])pots[id+'-home']=[[289,130]];
  const place=area=>['crossroads','airport','town-walk'].includes(area)?area+'@'+FarmTowns.key:area;
  function climate(id){
    const field=id.startsWith('plot:')?id.split(':')[1]:'outside';
    if(pots[field]||field.startsWith('room-'))return indoor;
    const city=field.split('@')[1]||FarmTowns.cityFor(field)||(field.startsWith('bodega-')?'santabarbara':'austin');
    if(regions[city])return regions[city];
    // New towns can use a latitude band until they get a local soil entry.
    const latitude=Math.abs(FarmTowns.all.find(c=>c.id===city)?.lat??40);
    return latitude>=50?regions.edmonton:latitude>=35?regions.paris:latitude>=25?regions.austin:regions.fujian;
  }
  function season(id,crop){
    const zone=climate(id);
    const fit=id.startsWith('soil:')?0:zone.favorites.includes(crop)?1:zone.slow.includes(crop)?-1:0;
    // Shared beds have the same one-minute clock on all versions of the server.
    const seconds=60-zone.fertility*6+(fit<0?36:-fit*18);
    return {soil:zone.soil,dry:zone.dry,seconds,fit,description:
      (fit>0?'Thrives':fit<0?'Slow':'Grows')+' · '+seconds+'s'};
  }
  // Only mapped lawns can be stripped. The old kitchen plots are already bare.
  // Each rectangle is [first x, first y, columns, rows] on the 19 x 18 foot grid.
  const turf={
    'alumni-gw':[[93,264,3,3],[276,286,3,2]],
    'alumni-hopkins':[[92,286,4,3],[274,302,6,2],[396,205,2,3]],
    'alumni-ilam':[[254,320,6,2],[403,252,3,3],[98,319,3,2]],
    'alumni-miami':[[93,264,3,3],[276,286,3,2]],
    'alumni-sonoma':[[93,264,3,3],[368,193,2,3]],
    'backroad-gate':[[75,133,3,2],[311,130,3,2]],
    'backroad-hill':[[75,133,3,2],[311,130,3,2]],
    'backroad-lights':[[75,133,3,2],[311,130,3,2]],
    'backroad-yard':[[75,133,3,2],[311,130,3,2]],
    'bindery-garden':[[46,261,4,2],[299,262,4,2]],
    'bodega-bay':[[29,173,3,1],[367,150,2,1]],
    'boone':[[111,204,2,3],[28,204,1,3]],
    'briar-barn':[[199,190,3,2],[21,135,6,1],[189,130,6,1]],
    'briar-fields':[[353,264,5,2],[498,271,5,2],[180,270,5,2]],
    'briar-garden':[[229,126,6,2],[215,196,2,3],[109,195,2,3]],
    'briar-pasture':[[92,184,3,2],[293,231,3,2],[294,142,3,2]],
    'briar-woods':[[205,192,3,2],[106,192,3,2],[73,133,6,1]],
    'briar-yard':[[106,124,3,2],[198,126,3,2],[249,230,5,1]],
    'briarwood':[[650,223,5,2],[832,249,5,2],[18,150,5,1]],
    'campus-courtyard':[[115,204,5,3],[270,204,5,3]],
    'carlsbad-street':[[20,190,3,1],[229,193,1,1]],
    'cep-court':[[323,246,4,3],[72,220,3,3],[203,249,3,3]],
    'chapel-campus':[[24,242,2,3],[495,290,2,3],[317,305,3,2]],
    'chapel-street':[[414,301,5,2],[37,311,3,2]],
    'cherokee-lane':[[18,240,2,1]],
    'dayoff-garden':[[125,119,3,3],[118,251,3,2],[338,140,2,2]],
    'escondido-house':[[589,342,1,2]],
    'food-row':[[184,203,3,1],[476,203,2,1]],
    'fujian-village':[[100,237,4,2],[376,172,2,3]],
    'garden':[[307,123,2,2],[27,148,1,3]],
    'greenville-campus':[[19,313,3,3],[20,205,3,2],[479,203,3,2]],
    'hoggard':[[156,204,6,3],[369,204,6,3]],
    'hours-garden':[[131,162,2,3],[221,163,2,3]],
    'hours-town':[[928,205,4,1],[598,205,3,1],[161,205,2,1]],
    'iv-beehive':[[119,263,3,1]],
    'iv-labyrinth':[[319,225,2,3],[21,174,3,3]],
    'london-city':[[313,1192,6,3],[1225,56,6,1],[230,55,6,1],[958,1204,6,3],[892,877,6,3],[661,252,6,3]],
    'neighbor-cutting':[[298,222,6,3],[142,235,5,3]],
    'neighbor-first':[[105,188,2,3],[195,188,2,3]],
    'neighbor-jarrod-yard':[[149,190,5,3],[32,204,2,2]],
    'neighbor-screening':[[101,204,2,3],[40,131,6,1]],
    'neighbor-second':[[105,188,2,3],[195,188,2,3]],
    'neighbor-street':[[180,197,6,3],[391,197,6,3]],
    'neighbor-yard':[[105,188,2,3],[195,188,2,3]],
    'neighborhood':[[215,199,4,1],[77,201,4,1]],
    'oakhurst':[[69,177,3,3],[172,182,3,2],[117,123,6,1]],
    'pasadena-street':[[135,266,6,1],[362,266,6,1]],
    'reach-orchard':[[142,203,4,3],[271,198,3,2]],
    'rockyriver-street':[[135,266,6,1],[362,266,6,1]],
    'roland-grise':[[156,204,6,3],[369,204,6,3],[491,291,5,2]],
    'saltlake-street':[[135,266,6,1],[362,266,6,1]],
    'ualberta':[[310,204,2,3],[111,204,2,3]],
    'ualberta-churchill':[[310,204,2,3],[111,204,2,3]],
    'ualberta-legislature':[[310,204,2,3],[21,238,6,1]],
    'winter-park':[[156,204,6,3],[369,204,6,3]],
    'woodstock-street':[[135,266,6,1],[362,266,6,1]],
    'yunnan-stone':[[232,213,3,2],[113,215,3,2]],
    outside:[[-37,99,3,1],[114,142,5,1],[185,206,2,1],[-79,181,1,1]],
    yard:[[179,154,3,1],[92,161,2,1],[33,69,3,1]],
    'parents-yard':[[405,170,5,2],[629,190,3,2]],
    town:[[46,203,1,1],[177,204,2,1],[612,207,3,1],[953,207,3,1]],
    'iv-street':[[82,236,4,1],[325,236,4,1]],
    'changchun-park':[[26,196,3,1],[341,196,2,1]],
    'changchun-city':[[75,225,3,1],[269,225,3,1]],
  };
  function beds(place,map){
    if(!place.startsWith('crossroads@'))return turf[place]||[];
    // Grass verges between the street grid and the building lots. No street,
    // path to a door, centre paving or water square belongs to a bed.
    const patches=[];
    for(const x of map.avenues.slice(0,-1))for(const y of map.streets.slice(1)){
      patches.push([x+25,y-14,2,1],[x+94,y-14,2,1]);
    }
    return patches;
  }
  return {place,climate,season,beds,pots,regions};
})();
