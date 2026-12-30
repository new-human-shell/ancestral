/* The physical places and the text that can be found there. Image coordinates
   are fractions of a texture, independent of screen size and map zoom. */
'use strict';
window.FarmScarborough=(()=>{
  const home='US/NC/Wilmington/Susie and Mark/';
  const places=new Map(),shelves=window.FarmWilmingtonShelves||{};
  function place(id,name,dir,art,links='',items=[],crop=null){
    const pages=links?links.split(' '):[];
    places.set(id,{id,name,dir,art,pages,items,crop});
    items.forEach((label,i)=>{
      if(!label)return; // A visible blank tape is not evidence of a recording.
      const file=String(i+1).padStart(2,'0')+' - '+label.split(' · ')[0].replaceAll('/','⁄').slice(0,82);
      FarmWorldText.register(home+dir+'/'+file+'.txt',label,{open:back=>open(id,back,i)});
    });
  }
  // The two stairs on either side of the dining room lead to different floors.
  place('foyer','Front door','Foyer','door','stairs hall');
  place('stairs','Main staircase','Foyer/Stairs','runner','step foyer');
  place('step','On the steps','Foyer/Stairs/Fourth tread','step','',['’Tis the Season']);
  place('hall','Dining room doorway','Foyer/Left doorway','hall','dining piano');
  place('dining','Dining table','Dining room','table','piano hall kitchen');
  place('piano','Piano & family wall','Dining room/Piano','score','dining');
  place('kitchen','Corner sink','Kitchen','sink','island fridge oven pantry');
  place('island','On the island','Kitchen/Island','island','stools kitchen',['gimme · Grab & Go']);
  place('stools','Under the counter','Kitchen/Island/Middle stool','stools','island',['The Beatles']);
  place('oven','Toaster oven','Kitchen/Counter','oven','fridge pantry');
  place('fridge','Fridge magnets','Kitchen/Fridge','fridge','paint hands oven');
  place('paint','Left door','Kitchen/Fridge/Left door','paint','hands');
  place('hands','Right door','Kitchen/Fridge/Right door','hands','paint');
  place('pantry','Garage doorway','Kitchen/Back hall','pantry','garage-steps up');
  place('garage-steps','Four steps down','Garage/Steps','steps','garage garage-shelves');
  place('garage','Garage','Garage','garage','garage-steps garage-shelves cabinet vac');
  place('garage-shelves','Wire shelving','Garage/Wire shelving','rack','cabinet vac');
  place('cabinet','Sock monkey','Garage/Glass cabinet','cabinet','vac',['Bounty · 4 Triple Rolls = 12']);
  place('vac','By the second fridge','Garage/Worktable','vac','garage-shelves');
  const loft='Loft/',low=loft+'Low bookcase/',tv=loft+'TV cabinet/';
  place('up','Kitchen stairs','Kitchen/Loft stairs','up','books down');
  place('down','Looking downstairs',loft+'Stairwell','down','wave up',['Santa Cruz']);
  place('wave','Above the stairs',loft+'Stairwell/Surf print','wave','down books',['Ghetto Child']);
  place('books','Hit the Deck',loft+'Low bookcase','books','books-top books-base toys barn',['Hit the Deck']);
  place('books-top','Top row',low+'Top row','books','books-base',shelves['books-top'],[0,.31,1,.40]);
  place('books-base','Bottom row',low+'Bottom row','books','books-top barn',shelves['books-base'],[0,.64,1,.36]);
  place('toys','Toy shelves',loft+'Toy shelves','landing','play barn books window',['Boston']);
  place('play','On the carpet',loft+'Carpet','play','moon barn');
  place('moon','The Moon Came Too',loft+'Carpet/By the blocks','moon','play',
    ['The Moon Came Too · by Nancy White Carlstrom · illustrated by Stella Ormai']);
  place('barn','Fisher-Price barn',loft+'Carpet/Barn','barn','hay stable play',['Fisher-Price']);
  place('hay','Open the hayloft',loft+'Carpet/Barn/Upper doors','hay','stable barn');
  place('stable','Unlatch the red doors',loft+'Carpet/Barn/Lower doors','stable','hay barn');
  place('bench','Folded clothes',loft+'Dormer/Bench','dormer','window toys',[],[0,.67,1,.33]);
  place('sofa-chaise','Chaise',loft+'Sectional/Chaise','sofa','corner lamp posters tent down',[],[.44,.34,.56,.66]);
  place('window','Dormer window',loft+'Dormer','dormer','room toys tv');
  place('room','Under the fan',loft+'Game wall','room','tv left-games chest right-games tent');
  place('sofa','Sectional',loft+'Sectional','sofa','corner lamp posters tent down');
  place('corner','Behind the couch',loft+'Sectional/Corner','corner','lamp posters');
  place('lamp','Five shades',loft+'By the lamp','lamp','sail right-games corner');
  place('sail','Blue sailboat',loft+'By the lamp/Sailboat','lamp','lamp',['211'],[0,.47,.43,.53]);
  place('posters','Under the eaves',loft+'Above the couch','wall','wave sofa',[
    'Boston Red Sox','Led Zeppelin · Stairway to Heaven',
    'North Carolina · 1993 · 1982 · 1957 · 1924 · NCAA Basketball National Champions'
  ]);
  place('tent','Luna’s tent',loft+'Tent','tent','inside sofa');
  place('inside','Look inside',loft+'Tent/Inside','inside','sheet tent');
  place('sheet','Pillow & sheet',loft+'Tent/Bed','sheet','inside',['Princess Sleeps Here','Bluey']);
  place('tv','TV cabinet',loft+'TV cabinet','tower','tv-centre tv-top tv-dvd tv-tapes tv-discs tv-vhs tv-ps2 tv-n64 tv-snes tv-stack');
  place('tv-centre','Under the TV',tv+'Middle','tv','tv-n64 tv-ps2 tv-snes',['Nintendo 64']);
  function row(id,name,dir,art,crop=null){
    place(id,name,tv+dir,art,'tv',shelves[id],crop);
  }
  row('tv-top','Top tapes','Left tower/1 - Top','early');
  row('tv-dvd','DVDs','Left tower/2 - DVDs','dvds');
  row('tv-tapes','Handwritten VHS','Left tower/3 - Tapes','videos');
  row('tv-discs','Survivor & VHS','Left tower/4 - Discs and tapes','series');
  row('tv-vhs','Family movies','Left tower/5 - VHS','classics');
  row('tv-ps2','PlayStation 2','Black tray/PlayStation 2','ps2');
  place('tv-snes','Super Nintendo',tv+'Right tower/SNES','snes','tv-stack tv-n64 tv',shelves['tv-snes']);
  place('tv-stack','Above the N64 games',tv+'Right tower/SNES','carts','tv-snes tv-n64 tv',shelves['tv-stack'],[0,.5,1,.5]);
  place('tv-n64','Nintendo 64',tv+'Right tower/Nintendo 64','carts','tv-stack tv-snes tv',[
    'Super Mario 64','Mario Party','Mario Kart 64','GoldenEye 007','Disney’s Tarzan','Bomberman 64','Namco Museum 64'
  ],[.09,.5,.78,.50]);
  for(const [id,side,art,links] of [['left-games','Left','left','left-top left-2 left-3 left-4 left-base'],
      ['right-games','Right','right','right-tins right-top right-2 right-3']]){
    const dir=loft+side+' game shelf';
    place(id,side+' game shelf',dir,art,links);
    for(const [key,name,pic,top,bottom] of side==='Left'?[
      ['left-top','Top stack','leftcap',0,1],['left-2','Second shelf','left',.13,.41],
      ['left-3','Third shelf','left',.37,.63],['left-4','Fourth shelf','left',.57,.84],
      ['left-base','Floor stack','left',.76,1]
    ]:[
      ['right-tins','On top','tins',0,1],['right-top','First shelf','right',0,.55],
      ['right-2','Second shelf','right',.48,1],['right-3','Beside the lamp','lower',0,1]
    ])place(key,name,dir+'/'+name,pic,id,shelves[key],[0,top,1,bottom-top]);
  }
  place('chest','Cedar chest',loft+'Cedar chest','chest','left-games right-games room',shelves.chest);
  function open(id,back,selected){
    const spot=places.get(id);
    if(!spot)return false;
    FarmCloseLook.show(spot,places,back,selected);
    return true;
  }
  return {open};
})();
