/* One original can show a whole shelf or several decorations.
   Load the unmodified uploads only when the player switches to Photo. */
'use strict';
window.FarmHomePhotos=(()=>{
  const shots={
    runner:[563,564,630],step:[563],door:[564],hall:[565],table:[566],score:[566],sink:[569,568],
    island:[570,569,568],stools:[568,567],oven:[571,570],fridge:[571],paint:[571],hands:[571],pantry:[575],
    garage:[572,574],rack:[572,575],steps:[573],cabinet:[574],vac:[574],up:[576],down:['downstairs',581],
    landing:[577],books:[577],room:[583,578],sofa:[579],corner:[580,579],wave:[582],dormer:[607],
    tower:[584],tv:[584,595,596],classics:[585],series:[586],videos:[587],dvds:[588],early:[589],
    carts:[590,593,594,595],ps2:[591],snes:[592,593],left:[598,597,584],leftcap:[599,598],
    right:[603,602,601],lower:[601,605],tins:[604],chest:[600],lamp:[605],wall:[606],
    barn:[608],hay:[609],stable:[610],play:['carpet'],moon:['moon'],tent:['tent'],inside:['inside'],sheet:['sheet'],
    living:[630,635,631,636],chaise:[631],aquarium:[632,633],volcano:[633],carving:[634],
    'sofa-blue':[636,635],rug:[635,636],flower:[637],advent:[638],banner:[635,653,636],
    coffee:[640,'coffee',636],notes:[640],harry:[640],'fly-guy':[640],snacks:[640],
    screens:[641],retron:[642],stocking:[643],'portrait-8':[643],
    'portrait-0':[644],'portrait-1':[645],'portrait-2':[646],'portrait-3':[647],
    'portrait-4':[648],'portrait-5':[649],'portrait-6':[650],'portrait-7':[651],
    babe:[699],movie:[654,653],sunroom:[655,639],towers:[656],dollhouse:[657],one:[658],
    peppa:['tablet',658],pigs:['tablet'],doorway:['tv'],butler:['tv'],waltz:[659],
    whale:[660],mom:[661],'side-table':[662],fort:[662],imac:[663],tree:[669,675,677,678],
    brain:[665],globe:[666],heart:[667],upper:[670,671,672,673,674,675,676],
    ornaments:[668,671,672,673,674,676],branches:[664,678,679,680]
  };
  function list(spot){
    return shots[spot.art].map(n=>'art/scarborough/original-'+(typeof n==='number'?'304'+n:n)+'.webp');
  }
  return {list};
})();
