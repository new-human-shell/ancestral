/* Every stop is a landing on a real ledge. Low doors and the routes
   between rooms stay open regardless of the order of the four visits. */
'use strict';
window.FarmPawsWorld=(()=>{
  const rooms={
    den:{
      title:'The long sofa',width:502,wall:'teal',view:[299,33,108,92],
      platforms:[
        [58,218,58,'box'],[131,199,135,'seat'],[201,159,75,'cushion'],[298,126,111,'sill'],
        [406,82,65,'wood'],[296,214,55,'books'],[362,180,63,'table'],[99,109,70,'wood']
      ],
      stops:[
        ['to-bed',0,26,'The bedroom'],['home',1,87,'The empty box'],['ramya',2,164,'The corner of a page'],
        ['doze',3,248,'The busiest lap'],['to-study',4,371,'The library'],['film',5,445,'The little screen'],
        ['to-under',0,222,'Under the sofa'],['to-galley',0,472,'The kitchen'],['smudge',8,132,'A white smudge']
      ]
    },
    galley:{
      title:'The warm tiles',width:490,wall:'apricot',view:[125,42,115,92],
      platforms:[
        [53,212,58,'basket'],[123,174,127,'table'],[264,144,120,'counter'],[389,201,48,'box'],
        [375,96,76,'wood'],[279,56,61,'wood'],[150,96,82,'sill'],[54,92,65,'wood']
      ],
      stops:[
        ['to-den',0,26,'The sofa'],['to-small',0,465,'Up the stairs'],['mei',7,193,'The loose thread'],
        ['spool',5,407,'The bobbin'],['mint',6,308,'A basil leaf'],['kettle',3,359,'A little whistle'],
        ['frog',8,82,'A folded frog'],['to-under',0,190,'Below the planks']
      ]
    },
    study:{
      title:'The second keyboard',width:560,wall:'claret',view:[210,45,107,95],
      platforms:[
        [53,212,56,'books'],[119,169,84,'chair'],[216,135,142,'desk'],[368,180,72,'books'],
        [442,213,52,'box'],[419,132,104,'wood'],[321,83,76,'wood'],[204,72,90,'sill'],
        [110,72,66,'wood'],[32,120,59,'wood']
      ],
      stops:[
        ['to-den',0,27,'The sofa'],['to-small',0,529,'The little room'],['jason',3,292,'The loud keys'],
        ['mouse',7,353,'The mouse'],['proof',9,139,'The page in the book'],['print',6,474,'The warm paper'],
        ['plane',10,62,'Something folded'],['to-eaves',8,253,'Over the curtain rail']
      ]
    },
    bed:{
      title:'The other pillow',width:504,wall:'violet',view:[38,29,93,80],
      platforms:[
        [55,217,53,'basket'],[123,181,158,'quilt'],[270,145,62,'table'],[344,106,73,'wood'],
        [421,166,54,'steel'],[196,96,73,'wood'],[57,109,67,'sill'],[167,154,60,'pillow'],
        [288,59,55,'wood']
      ],
      stops:[
        ['to-small',0,25,'The little room'],['to-den',0,478,'The sofa'],['to-under',0,225,'Under the bed'],
        ['cold',5,447,'The cold spot'],['curtain',7,87,'A climbing lesson'],['clock',4,381,'The minute hand'],
        ['sleep',2,149,'The warm hollow'],['pin',9,312,'A pinprick of light']
      ]
    },
    small:{
      title:'The little room',width:518,wall:'blue',view:[320,31,113,86],
      platforms:[
        [47,204,90,'basket'],[160,179,84,'quilt'],[246,133,80,'cushion'],[329,117,83,'sill'],
        [382,196,66,'books'],[195,87,62,'wood'],[98,60,68,'wood'],[51,119,62,'wood'],
        [421,70,69,'wood'],[261,224,65,'box']
      ],
      stops:[
        ['to-galley',0,22,'The kitchen'],['to-bed',0,490,'The bedroom'],['to-study',4,372,'The library'],
        ['luna',2,197,'A little hand'],['car',6,226,'The blue light'],['hello',9,455,'A red receiver'],
        ['star',7,130,'A sticky star'],['shell',8,78,'An upside-down cup']
      ]
    },
    under:{
      title:'Underneath everything',width:563,wall:'shadow',view:[258,10,90,38],
      platforms:[
        [57,216,78,'books'],[138,179,53,'box'],[209,132,78,'wood'],[302,176,55,'books'],
        [365,213,67,'books'],[410,144,74,'table'],[308,98,61,'wood'],[398,58,71,'wood'],
        [110,94,70,'wood'],[45,139,51,'box']
      ],
      stops:[
        ['to-bed',0,25,'The bed'],['to-galley',0,535,'The kitchen'],['to-den',3,245,'The long sofa'],
        ['moth',1,98,'A speck of gilt'],['train',9,145,'The small passenger'],['secret',8,434,'The back of the wall'],
        ['bean',6,444,'An old bean'],['cent',4,329,'A copper disk'],['to-eaves',7,340,'The way up']
      ]
    },
    eaves:{
      title:'The strip of afternoon',width:626,wall:'sun',view:[112,9,401,170],
      platforms:[
        [58,210,69,'books'],[150,169,71,'wood'],[221,126,54,'wood'],[286,79,66,'sill'],
        [368,134,89,'wood'],[453,182,65,'wood'],[528,210,47,'box'],[501,95,73,'sill'],
        [70,100,67,'wood'],[168,62,72,'wood']
      ],
      stops:[
        ['to-study',0,27,'The library'],['to-under',0,598,'The passage'],['rest',4,318,'A square of light'],
        ['shadow',9,103,'The fourth shadow'],['pinwheel',8,534,'The green wheel'],['high',10,203,'A view of the box']
      ]
    }
  };
  const people=['ramya','mei','jason','luna'];
  const friends={
    ramya:{
      what:'The very long page',intro:'She has been looking at one page for twenty minutes. A length of blue ribbon is slowly escaping down the back of the book.',
      choices:[
        ['Sit on the left page','“Could you move one inch? One. One inch.” You give her half. She reads the right page to you.'],
        ['Catch the ribbon','She pulls. You pull. When she lets go the ribbon draws a very elegant line across your nose.']
      ],
      line:'My bookmark has a heartbeat.',
      later:'She’s read this one so many times the ribbon has worn a little groove in the cover. There is a single very short hair in the groove.'
    },
    mei:{
      what:'The straight edge',intro:'She pulls a length of blue cloth right across the kitchen. There are a hundred and twelve green threads in it and one loose one.',
      choices:[
        ['Put a paw on it','“Hold it right there.” For the next few minutes you have an actual job. At the end she measures the distance between your feet.'],
        ['Try it as a hammock','She takes one photo. Two. At the exact instant you fall out she puts the phone down, laughing too hard to hold it.']
      ],
      line:'Somebody please tell me I took this picture. I didn’t take this picture.',
      later:'A little crease across the cloth. Mom kept it because she needed to know exactly how much the edge would stretch under six kilos of cat.'
    },
    jason:{
      what:'The loud keys',intro:'This machine is warm in the middle. Every time he presses a key a little white mark appears on the dark glass. I can do that.',
      choices:[
        ['Try the space bar','A wall of nothing. He looks at the screen for a long time. “That is quite a bit better, actually.”'],
        ['Type with both feet','The cursor goes down three lines. A small drawer opens at the bottom of the screen and asks you what you want.']
      ],
      line:'One of us has just switched to an entirely different keyboard layout.',
      later:'There is a picture of the top row of keys. Dad took it so he’d remember which little plastic squares to put back where.'
    },
    luna:{
      what:'Under the small hand',intro:'Her palm is lying on the blanket face up. She is making an enormous effort to keep her fingers still.',
      choices:[
        ['Put your chin in it','She keeps very still. With her free hand she waves frantically for someone to come see what has happened.'],
        ['Pat her once','She pats back. You pat her back. This is already a more coherent conversation than the one about the cup.']
      ],
      line:'She says she can’t come downstairs until her hand is finished.',
      later:'That’s my hand, right at the edge of the frame. I had to hold it up to the screen to work out which one.'
    }
  };
  const labels={remote:'The remote',charger:'A black cable',sock:'A striped sock',truck:'The little truck'};
  const nests={
    'the library chair':['study',2,135,188],'the kitchen counter':['galley',3,275,327],
    'the front mat':['den',0,89,151],'the basket':['galley',1,59,103],'the sofa':['den',2,203,254],
    'the nightstand':['bed',3,280,324],'the dining table':['galley',2,140,227],
    'the pile by the steps':['small',5,390,443],
    'under the quilt':['bed',2,243,253],'behind Mei’s pillow':['bed',8,185,208],
    'in the toy basket':['small',1,65,116]
  };
  function movable(){
    const where=window.FarmHearth?.catThings?.()||{},rows=[];
    for(const id of Object.keys(labels)){
      const loc=where[id],n=nests[loc];
      if(n){
        const [room,ledge,x,end]=n;
        const off=rows.filter(r=>r.from===loc).length;
        rows.push({id:'toy-'+id,label:labels[id],kind:id,from:loc,room,ledge,x:Math.min(x+off*17,end)});
      }
    }
    return rows;
  }
  function build(key,older=false){
    const src=rooms[key],w=src.width;
    const platforms=[[0,246,w,'floor'],...src.platforms].map(([x,y,w,type],id)=>({x,y,w,id,type}));
    const things=src.stops.map(([id,ledge,x,label])=>({id,ledge,x,label}));
    if(!older)things.push(...movable().filter(t=>t.room===key));
    for(const p of things)p.y=platforms[p.ledge].y;
    return {key,title:src.title,wall:src.wall,view:src.view,w,h:276,platforms,things};
  }
  function way(from,to){
    const paths=[[from]],seen=new Set();
    for(const p of paths){
      const k=p.at(-1);if(k===to)return p;
      if(seen.has(k))continue;
      seen.add(k);
      for(const [id] of rooms[k].stops)if(id.startsWith('to-'))paths.push([...p,id.slice(3)]);
    }
    return [];
  }
  function find(id){
    for(const key in rooms)if(rooms[key].stops.some(v=>v[0]===id))return key;
  }
  return {rooms,people,friends,nests,labels,build,find,way,movable};
})();
