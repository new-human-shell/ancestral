/* Append new photographs in filing order. Each entry supplies both the
   reader and @world. Rotation is for display only, in clockwise degrees. */
'use strict';
(()=>{
  const pages=[
    {
      "file": "304554.webp",
      "title": "Writing Workshop",
      "alt": "A manila folder decorated with handwritten writing prompts, an orange bicycle quote, a little pencil and rows of colored waves.",
      "text": "Be in the right\nplace, at the right\ntime, doing the right\nthing\n\nsome punctuation marks are\n( ) · [ ] . , ! ? ’ ; : ”\n\nWriting Workshop\ninteresting sentences begin with\n…ly [?]     to…\n…ing     Prepositions\nin, on, over, at\nthrough, with\n\nLife is like\na 10 speed bicycle,\nmost of us have\ngears we never\nuse",
      "rotation": 0
    },
    {
      "file": "304556.webp",
      "title": "Microwaved Bunny",
      "alt": "The open folder holds a homemade Microwaved Bunny ad, a drawing of a soda can, cartoons and a stack of dog photographs.",
      "text": "AS SEEN ON TV\nMicrowaved Bunny®\n\nInsructions\n1. Take whole\nbunny out of box\n2. remove innards\n3. Put in microwave\non high for…\n\nFwpthmp. [?]\n…lways\n…oca…\nCLASS…\nEXTRA POSTAGE REQUIRED\nUMBRO SOCCER",
      "rotation": 0
    },
    {
      "file": "304557.webp",
      "title": "Tug-of-war",
      "alt": "Hands lift a print of a boy playing tug-of-war with a small brown-and-white dog. A picture of two people seated outdoors with dogs lies underneath.",
      "text": "UMBRO SOCCER\nAS SEEN ON TV\nInsructions\n1. Take whole\nbunny out of box\n2. remove innards\n3. Put in microwave\n…for…",
      "rotation": 90
    },
    {
      "file": "304558.webp",
      "title": "An armful of puppy",
      "alt": "The next print shows a boy holding a puppy against his cheek in a sunny yard. A cartoon rabbit peeks out beside the stack.",
      "text": "…SEEN ON TV\nMicrowave…\nFw…",
      "rotation": 0
    },
    {
      "file": "304559.webp",
      "title": "In the grass",
      "alt": "A photograph of a brown-and-white puppy with a dark collar lying in the grass beside a pine cone, held over the folder.",
      "text": "…ome punctuation…\n( ) · [ ]\n…ting W…\n…with\n…is…\na 10 speed…\nmost of us h…\ngears we nev…\nuse",
      "rotation": 0
    },
    {
      "file": "304560.webp",
      "title": "School portrait",
      "alt": "A smiling boy in a dark shirt with a red collar poses against a blue backdrop. A photograph of two dogs lies beneath the portrait.",
      "text": "TH\n[illegible]\nGEAR\n…ght\n…ght\n…begin with\n…is…\na 10 speed…\nmost of us…\ngears we n…\nuse",
      "rotation": 0
    },
    {
      "file": "304561.webp",
      "title": "Nose to nose",
      "alt": "Two dogs touch noses in the upper photograph. In the lower one a boy drinks from a red can.",
      "text": "…ight\n…right\n…he right\nLife is l…\na 10…\nmos…",
      "rotation": 0
    },
    {
      "file": "304562.webp",
      "title": "Wednesday, December 17",
      "alt": "A calendar leaf shows a girl kissing a boy on the cheek on a tree-lined path. He holds flowers behind his back.",
      "text": "Wednesday\nA real friend is one who helps us to think our best thoughts,\ndo our noblest deeds, and be our finest selves.\nDecember 17",
      "rotation": -90
    }
  ];

  function cover(canvas){
    const {rect:r}=FarmArt.brush(canvas.getContext('2d'));
    const {box,line,text}=FarmPlacesArt.kit(canvas);
    const ink='#58332d',gold='#d6944f',paper='#f5d292',cream='#fff0bc';
    // Worn tab, three loose sheets and the folded edge of the folder.
    box(2,2,40,16,'#cb8543',ink);
    box(2,10,123,80,'#cb8543',ink);
    r(3,3,38,6,'#e6aa60');
    text(22,4,'PAPERS',ink);
    for(let i=0;i<3;i++)box(7-i*2,8+i*3,120,79-i*2,cream,'#a1643f');
    box(0,15,127,79,paper,ink,cream);
    r(1,89,125,1,'#e2b472');r(1,90,125,1,cream);r(1,92,125,1,gold);
    for(let i=0;i<85;i++)r(2+FarmArt.noise(i,8)%122,18+FarmArt.noise(i,5)%69,1,1,i%2?'#ecc27c':'#ffe7ad');
    // The three hand-lettered panels, orange note and little pencil.
    text(65,21,'BE IN THE',ink);text(65,28,'RIGHT PLACE',ink);
    box(104,21,12,14,paper,'#c88d54');
    text(25,35,'?  -  .  ?',ink);
    box(5,44,44,21,'#ffe0a7','#96634c');
    text(27,48,'WRITING','#654362');text(27,56,'WORKSHOP','#654362');
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      const x=7+i*20,y=69+j*9;
      box(x,y,16,7,paper,'#849994');r(x+3,y+3,7+i*3,1,'#81958f');
    }
    box(55,39,67,29,'#c17643','#bd7845');
    r(57,40,63,25,cream);
    text(88,43,'LIFE IS LIKE','#bb5122');text(88,50,'A 10 SPEED','#cc6026');
    text(83,57,'BICYCLE','#b95024');
    line(103,62,114,56,ink,2);line(104,61,114,55,'#eab037',2);r(114,54,3,3,'#bf4132');
    for(let x=55;x<123;x++){
      const dy=Math.round(2*Math.sin((x-53)*.32));
      for(const y of [71,77,83])r(x,y+dy,1,2,'#497344');
    }
    for(let x=61;x<123;x+=12)for(let y=69;y<87;y++)r(x+Math.round(2*Math.cos(y*.42)),y,1,1,'#627d8d');
  }

  FarmUpstairsBookcase.add({
    title:'Manila Folder',slug:'manila-folder',folder:true,cover,pages,
    byline:pages.length+' photos · ~10% scanned'
  });
})();
