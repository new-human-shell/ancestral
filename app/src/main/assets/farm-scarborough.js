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
  place('foyer','Front door','Foyer','door','stairs hall living');
  const den='Living room/',table=den+'Coffee table/',tvWall=den+'TV wall/';
  place('living','Right of the stairs','Living room','living','coffee broadcast mantel aquarium chaise flower advent sunroom foyer');
  place('coffee','Coffee table',den+'Coffee table','coffee','peppa snacks notes harry fly-guy sofa-blue rug living');
  place('notes','Writing Workshop',table+'Writing Workshop','notes','harry coffee',[
    'Life is like a 10 speed bicycle. Most of us have gears we never use.',
    'Be in the right place, at the right time, doing the right thing.'
  ]);
  place('harry','Harry the Dirty Dog',table+'Picture books','harry','fly-guy notes coffee',[
    'Harry the Dirty Dog · by Gene Zion · Pictures by Margaret Bloy Graham'
  ]);
  place('fly-guy','Hi! Fly Guy',table+'Picture books/Fly Guy','fly-guy','harry coffee',['Hi! Fly Guy · Tedd Arnold']);
  place('snacks','Snack time',table+'Chips','snacks','peppa coffee',['Kettle Brand · Air Fried']);
  place('peppa','Luna’s Pixel Tablet',table+'Pixel Tablet','peppa','peppa-show one coffee broadcast',['Peppa Pig']);
  place('peppa-show','Peppa Pig',table+'Pixel Tablet','pigs','peppa coffee');
  place('one','One',table+'Pixel Tablet/Earlier','one','peppa coffee',['Numberblocks · One']);
  place('sofa-blue','Blue sofa',den+'Sofa','sofa-blue','coffee flower rug');
  place('rug','Flowers underfoot',den+'Rug','rug','coffee chaise');
  place('chaise','Cream chaise',den+'Chaise','chaise','aquarium rug mantel living');
  place('aquarium','Aquarium',den+'Aquarium','aquarium','volcano carving living');
  place('volcano','Bubbler & skull',den+'Aquarium/Gravel','volcano','aquarium');
  place('carving','By the front door',den+'Entry','carving','foyer living');
  place('broadcast','Babe',tvWall+'Panasonic','babe','aristocats small-tv peppa living',['Babe']);
  place('aristocats','The Aristocats',tvWall+'Panasonic/Earlier','doorway','butler waltz movie broadcast',[
    'Disney · The Aristocats · 1970 · 1h 23m'
  ]);
  place('butler','At the door',tvWall+'Doorway','butler','waltz aristocats broadcast');
  place('waltz','The dance',tvWall+'Dance','waltz','butler aristocats broadcast whale');
  place('movie','Movie night',tvWall+'Film selection','movie','aristocats broadcast small-tv',[
    'A pedigreed cat and her kittens are catnapped by a greedy butler.'
  ]);
  place('small-tv','Two televisions',tvWall+'Small television','screens','broadcast retron whale mom');
  place('retron','Cartridge in the RetroN',tvWall+'RetroN','retron','small-tv',['Tetris 2 · RetroN · Power · Reset']);
  place('whale','Whale in a Santa hat',tvWall+'Whale','whale','mom small-tv');
  place('mom','Merry Christmas, Mom',tvWall+'Framed drawing','mom','whale',['Merry Christmas · MOM','Woodstock ’99']);
  const nook=den+'Sunroom/',tree=nook+'Christmas tree/',ledge=den+'Fireplace/Mantel/';
  place('mantel','Over the fireplace',den+'Fireplace/Mantel','portrait-8',
    'stocking '+Array.from({length:8},(_,i)=>'portrait-'+i).join(' ')+' whale chaise',
    ['How many days till Christmas']);
  ['Sunset on the boat','Under the trees','All dressed up','Pigtails','By the tree','Baby','Backwards cap','On the field'].forEach((name,i)=>{
    const id='portrait-'+i;
    place(id,name,ledge+(i+1)+' · '+(i%2?'Snowman':'Star'),id,'mantel portrait-'+((i+1)%8)+' portrait-'+((i+7)%8));
  });
  place('stocking','Luna’s stocking',ledge+'Stocking','stocking','mantel',['Luna']);
  place('flower','Striped flower',den+'Sofa wall','flower','advent sofa-blue',[
    'He Said, Write it on your heart that every day is the best day in the year.'
  ]);
  place('advent','Advent calendar',den+'By the reading chair','advent','banner flower side-table',[
    'JOY','1 2 3 4 5 6','7 8 9 10 11 12','13 14 15 16 17 18','19 20 21 22 23 24'
  ]);
  place('banner','Above the opening',den+'Banner','banner','sunroom advent',['Peace on Earth']);
  place('side-table','Cards by the window',den+'Side table','side-table','advent fort',['Merry Christmas · with Love']);
  place('sunroom','Through the opening',den+'Sunroom','sunroom','tree dollhouse towers fort imac banner living');
  place('fort','Cushion fort',nook+'Cushion fort','fort','side-table sunroom');
  place('towers','Counting towers',nook+'Threshold','towers','dollhouse sunroom');
  place('imac','Lights in the glass',nook+'Writing desk','imac','tree sunroom');
  place('dollhouse','Dollhouse',nook+'Dollhouse','dollhouse','doll-attic doll-bedroom doll-wash doll-kitchen doll-lounge tree towers');
  [
    ['attic','Twin beds',.01,.32],['bedroom','Bedroom & balcony',.31,.19],
    ['wash','Bath & laundry',.48,.19],['kitchen','Kitchen',.63,.18],['lounge','Downstairs',.77,.23]
  ].forEach(([key,name,y,h])=>place('doll-'+key,name,nook+'Dollhouse/'+name,'dollhouse','dollhouse',[],[.07,y,.89,h]));
  place('tree','Christmas tree',nook+'Christmas tree','tree','upper ornaments branches sunroom dollhouse');
  place('upper','Under the star',tree+'Upper branches','upper','ornaments tree',['SPAM']);
  place('ornaments','On the branches',tree+'Ornaments','ornaments','brain globe heart upper branches tree');
  place('branches','Lower branches',tree+'Lower branches','branches','globe heart ornaments tree');
  place('brain','Pink brain',tree+'Brain','brain','ornaments globe heart');
  place('globe','Globe',tree+'Globe','globe','ornaments brain heart');
  place('heart','Glitter heart',tree+'Heart','heart','ornaments brain globe');
  // One coordinate system for the three 3:4 tree views. Touch targets and
  // close-ups stay aligned when a branch texture is resampled or enlarged.
  function ornaments(view,objects){
    const parent=places.get(view);
    parent.spots=[];
    for(const [id,name,x,y,w] of objects){
      const bounds=[x/1152,y/1536];
      parent.spots.push({id,x:bounds[0],y:bounds[1],r:w*.45/1536});
      if(!parent.pages.includes(id))parent.pages.push(id);
      if(places.has(id))continue;
      const left=Math.max(0,Math.min(x-w/2,1152-w));
      const top=Math.max(0,Math.min(y-w/2,1536-w));
      place(id,name,tree+name,view,view+' tree',[],[left/1152,top/1536,w/1152,w/1536]);
    }
  }
  ornaments('upper',[
    ['spam','SPAM tin',681,708,206],['waffle','Waffle',897,831,210],
    ['elephant','Elephant',613,592,258],['flamingo','Flamingo',354,537,242],
    ['surf','Surfing Santa',200,592,205],['mushroom','Toadstool',94,644,137],
    ['windmill','Windmill',385,165,229],['pine','Glitter tree',639,151,193],
    ['ruby','Red glass ball',218,283,135],['flake','Cut paper snowflake',726,921,172],
    ['pineapple','Golden pineapple',553,1332,189],['crab','Crab',198,1019,176],
    ['sack','Santa’s sack',519,770,165],['white-heart','White heart',177,742,169],
    ['snow','Wooden snowflake',1037,732,135]
  ]);
  ornaments('ornaments',[
    ['brain',null,511,435,222],['globe',null,384,954,205],['heart',null,623,991,161],
    ['snowman','Snowman in sunglasses',687,485,226],['darts','Dartboard',761,605,206],
    ['ball','Baseball',900,559,138],['sail-ornament','Sailboat',892,781,226],
    ['turtle','Turtle',835,1093,201],['lace','Lace pinecone',486,287,179],
    ['santa','Santa Claus',179,660,186],['case','Suitcase',750,1313,158],
    ['bauble','Red bauble',519,625,142],['cup','Cup and saucer',709,768,202]
  ]);
  ornaments('branches',[
    ['brain',null,256,213,176],['globe',null,180,633,157],['heart',null,302,651,123],
    ['snowman',null,340,241,194],['darts',null,519,378,192],['ball',null,562,313,118],
    ['sail-ornament',null,611,548,165],['turtle',null,539,795,160],['cup',null,430,492,169],
    ['case',null,511,1000,148],['blue','Blue bauble',395,856,134],
    ['bell','Golden bell',904,1012,119],['dog','Yellow dog',225,1071,190],
    ['pink','Pink flamingo',831,1193,151],['snow',null,150,916,129]
  ]);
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
  return {open,spot:id=>places.get(id)};
})();
