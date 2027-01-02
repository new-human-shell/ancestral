/* The pocket map is rebuilt from this player's world each time it's unfolded.
   The search index lives only in memory. A ribbon stores the public ID of a
   destination, never a query, a person's name or a page from the private atlas. */
'use strict';
window.FarmOverworld=(()=>{
  const {open:go,show,get,set}=FarmPage;
  const sheets={town:'Streets',roads:'Trips',drawn:'Drawings',years:'Keepsakes'};
  const extra=new Map();
  const town=['town','school','ihop','heb','bbq','panera','cowboys'];
  const make=(id,label,icon,title=label,terms='',visit,note='')=>({id,label,icon,title,terms,visit,note});
  const call=id=>()=>go(id);
  const openFrom=(area,key,kind='look')=>()=>{go(area);FarmGame.walkTo({kind,id:key});};
  const wing=(upstairs,portal)=>()=>{
    if(upstairs){if(!FarmGame.visitParents())return go('neighbor-yard');}
    else FarmGame.goHome();
    if(portal)FarmGame.walkTo({kind:'portal',id:portal});
  };
  const ribbons=()=>get('mapRibbons',[]);
  const privateMap=()=>!FarmLife.visiting;
  const family=()=>!!FarmLife.household;
  const fold=s=>String(s).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f\u2018\u2019']/g,'').replace(/[^a-z0-9\u0c00-\u0c7f\u1100-\u11ff\u3400-\u9fff]+/g,' ').trim();
  const cut=s=>[...s].length>12?[...s].slice(0,10).join('')+'…':s;
  // More districts can register before the map is opened. The provider
  // receives {time,game,age}. Return {sheet,label,title,icon,style,places}
  // or null when unavailable. A place needs {id,label,icon}, optionally
  // {title,terms,visit,note}. By default the id is a walkable area.
  function register(id,provider,order=0){
    if(typeof id!=='string'||!id||typeof provider!=='function')return;
    extra.set(id,{provider,order});
    return ()=>extra.delete(id);
  }
  // The map outside the house is a travel guide. Include ordinary walkable
  // areas, and only those special callbacks that take us to a physical door.
  // Filter before building pins, search results and the illustrated sheets.
  const routes=new Set([...town,'outside','rabbit','upstairs','yard','parents','parents-up','parents-yard','parents-loft',
    'bus','laptop-outlet','jing-flat','lift-yard']);
  function destination(p){
    if(p.personal)return false;
    if(routes.has(p.id))return true;
    if(!FarmElsewhere.isArea(p.id))return false;
    if(!p.visit)return true;
    if(p.id.startsWith('dawn-'))return !!get('dawnwatch',{}).started;
    // Keep the existing travel checks of unlocked destinations, including
    // landings. The individual flats' invitation screens stay at home.
    return /^(flat-court[0-9]+|measure-[a-z]+|lot-(market|hall|pier)|sky-(dock|upper|deep)[0-9]+)$/.test(p.id);
  }
  const approaches={'neighbor-jarrod':'neighbor-jarrod-yard','neighbor-jarrod-up':'neighbor-jarrod-yard',
    'iv-lease':'iv-abrego','iv-room':'iv-abrego','iv-erin':'iv-houses','iv-bungalow':'iv-houses',
    'iv-hive':'iv-beehive','cep-room':'cep-court'};
  function world(){
    const game=FarmGame.inspect(),time=FarmDay.time(),age=FarmYears.age();
    const here=approaches[game.area]||game.area||'outside',districts=[];
    const atHome=privateMap()&&family()&&game.houseId==='home'&&FarmDevices.atHome();
    function area(sheet,id,label,icon,title,style,places,terms=''){
      places=places.filter(p=>p&&(atHome||destination(p)));
      if(!places.length)return;
      const sketch=window.FarmGeography?.page(id);
      if(sketch){sheet='drawn';terms+=' sketchbook '+sketch;}
      districts.push({sheet,id,label,icon,title,style,terms,places,sketch});
    }
    const dir=(id,label,icon,title,terms='',visit)=>make(id,label,icon,title,terms,visit||call(id));
    const home=family(),pine=FarmKin.pine(time),parentsName=pine?'Mark':'Mark and Susie';
    area('town','lane','Homestead','house','Homestead Lane · Pflugerville, Texas','field',[
      make('outside','The lane','path','Homestead Lane · Pflugerville','front gate homes',()=>{FarmGame.visitPlace('town');FarmGame.walkTo({kind:'portal',id:'lane'});}),
      make('rabbit','Home','house',home?'Yayayay House · Pflugerville':'The front door · Pflugerville','kitchen dinner downstairs home family yayayay house yay yay yay scarlett charlie solomon',wing(false)),
      home&&make('upstairs','Upstairs','attic','Home · upstairs','nursery bed bedroom laptop books',wing(false,'stairs')),
      home&&make('yard','Back yard','garden','Home · back yard','swing yard garden tree',wing(false,'yard')),
      home&&dir('home-song','Our song','music','After the Oh','household music kitchen song piano'),
      home&&[3,28].includes(age)&&window.FarmSupper&&dir('blue-plate','Blue Plate','diner','The Blue Plate','recipe cards dinner kitchen')
    ],'home rabbit house Pflugerville Texas north Austin TX');
    const street=(id,label,icon,title,terms)=>make(id,label,icon,title,terms,()=>FarmGame.visitPlace(id));
    const outlet=!FarmLife.visiting&&make('laptop-outlet','Laptop outlet','radio','Panera · Laptop outlet',
      'plug in laptop terminal tty clock day dates years time travel',()=>FarmVoid.outlet(),'Sit down at the work table');
    area('town','street','Pflugerville','shop','Pflugerville, Texas · North Austin','river',[
      street('panera','Panera','cafe','Panera Bread · Stone Hill','bakery cafe sandwich outlet limestone commercial drive'),
      street('school','Preschool','school','Preschool · Pflugerville','daycare play school'),
      street('heb','H-E-B','shop','H-E-B · Pflugerville Parkway','grocery groceries shopping store heb'),
      street('town','Town clock','tower','Main Street · Pflugerville','town clock high street'),
      street('bbq','BBQ','grill','True Texas BBQ · H-E-B','barbecue counter trivia barbecue night ribs'),
      street('cowboys','Cowboys Fit','shop','Cowboys Fit · Pflugerville','gym fitness workout weights walkies ramya'),
      street('ihop','IHOP','diner','IHOP · Stone Hill · 24 hours','pancakes diner breakfast work laptop limestone commercial drive'),
      outlet,make('bus','Bus stop','bus','The school bus','bus stop',()=>FarmGame.streetAt('bus')),
      make('call-street','Hospital','hospital','Community hospital','hospital visitors hall surgery'),
      make('jing-landing','Pear Tree','flat','Pear Tree Court','jing apartment')
    ],'town main street north austin texas tx');
    area('town','street-east','Wilmington','garden','Wilmington · North Carolina','field',[
      home&&make('parents','Parents','cottage',parentsName+'’s house','grandparents parents',wing(true)),
      home&&make('parents-up','Upstairs','attic',parentsName+' · upstairs','bedroom',wing(true,'stairs')),
      home&&make('parents-loft','Loft','attic',parentsName+' · loft','guest bedroom',wing(true,'loft')),
      home&&make('parents-yard','Patio','garden',parentsName+' · backyard','kayaks garage',wing(true,'patio')),
      make('neighborhood','East road','path','Briarwood Road','neighborhood neighbourhood dog gate'),
      make('nhrmc','Hospital','hospital','New Hanover Regional Medical Center','Wilmington Novant Health NHRMC New Hanover County hospital 2131 South 17th Street neurology'),
      {...make('nhrmc-head','Stroke','hospital','Stroke · Anita’s desk','Go Stroke Yourself Wilmington hospital NHRMC neurology Head Anita Handy',undefined,'Take the elevator to 2 · Head, then turn right'),target:'nhrmc-stroke'},
      make('wrightsville','Wrightsville','port','Wrightsville Beach','Wilmington ocean sea sand pier beach'),
      time.year+age-3>=2023&&make('food-gi','Dr. Judy','hospital','Judy · Gastroenterology','Wilmington downtown private practice doctor clinic GI MD'),
      make('food-downtown','Downtown','street','Downtown Wilmington · Market Street','North Carolina Cotton Exchange Thalian Hall theatre books'),
      make('cfcc','CFCC','school','Cape Fear Community College','Wilmington downtown riverfront Front Street campus café docks'),
      make('food-riverwalk','Riverwalk','port','Riverwalk · Battleship North Carolina','Wilmington Downtown Cape Fear river walk cruise BB-55 ship museum binoculars'),
      make('food-pine-valley','Pine Valley','library','Pine Valley Library','Wilmington New Hanover County public library South College Road books storytime the Nest'),
      make('teeter','Harris Teeter','market','Harris Teeter · Long Leaf Mall','Wilmington produce supermarket grocery store food bakery South College Road Starbucks groceries'),
      make('winter-park','Winter Park','school','Winter Park Elementary School','Wilmington MacMillan Avenue kindergarten K-5'),
      make('roland-grise','Roland-Grise','school','Roland-Grise Middle School','Wilmington Lake Avenue Roland Grice Knights'),
      make('hoggard','Hoggard','school','John T. Hoggard High School','Wilmington Shipyard Boulevard Vikings JTH'),
      make('food-row','Food','diner','Food · Three signs, one name','wilmington sweet tea burgers restaurants'),
      make('food-star','Food ★','diner','Food · Yellow star','sweet tea six dollar burger star restaurant wilmington'),
      make('food-fries','Food · Fries','diner','Food · Golden fries','sweet tea fries red yellow restaurant wilmington'),
      make('food-crown','Food · Crown','diner','Food · The crown','sweet tea burger onion rings crown restaurant wilmington'),
      make('neighbor-street','Side street','street','The side street','Dipper'),
      make('neighbor-jarrod-yard','Jarrod','house','Jarrod’s house','Wilmington Mrs. Drobot Danielle guitar drum and bass carport'),
      make('neighbor-gage','Gage','house','Gage and Campbell’s house'),
      make('neighbor-music','Mark','music','Mark’s music room','guitars piano records'),
      make('neighbor-campbell','Campbell','attic','Campbell’s studio'),
      make('neighbor-nash','Nash & Taylor','house','Nash and Taylor’s place','Baby Hayes mobile quilt'),
      make('neighbor-scott',pine?'Scott & Susie':'Scott & Sheila','house',pine?'5005 Pine Street':'Scott and Sheila’s house',pine?'Wilmington Scott Susie Jason 5005 Pine Street':'Wilmington Scott Sheila Roxy'),
      make('neighbor-yard',pine?'Garden':'Susie','garden',pine?'The garden':'Susie’s garden','plants projector movie'),
      get('sideStreet',{}).shows?.length&&make('neighbor-screening','Screening','cinema','An open-air cinema','movie pictures'),
      dir('loose-prints','Two prints','photo','Grandma’s garden prints','photos negatives'),
      dir('street-paper','The paper','press','The neighborhood paper','newspaper')
    ],'neighbors neighbourhood');
    area('town','mall','Independence Mall','citygate','Independence Mall · Wilmington','town',FarmMall.places(make),'shopping pants food court hats');
    if(window.FarmSideRide)area('town','spokes','The cutting','bike','The light in the spokes','dawn',[
      make('neighbor-cutting','Cutting','street','Through the cutting','evening ride bicycle'),
      make('neighbor-shed','Cycle shed','bike','The old cycle shed','Gage bicycle repair wheel'),
      make('neighbor-glass','Blue room','photo','The blue room','Campbell slide photo'),
      make('neighbor-oven','Night oven','cafe','Oona’s night oven','bread bakery'),
      make('neighbor-stairs','Last stop','flat','Beyond the last landing','Clem Ike steps'),
      dir('ride-people','Visitors','books','The names on the spokes','family visitors')
    ],'side street community');
    area('town','court','Pear Tree','flat','Pear Tree Court','dusk',[
      make('jing-landing','The court','garden','Pear Tree Court','garden bench'),
      make('jing-flat','Upstairs','flat','Jing’s door','林静 quiet forest jing lin flat upstairs apartment',openFrom('jing-landing','bell'),'Ring the bell'),
      make('jing-club','Reading','library','The reading room','book club study philosophy'),
      make('call-street','Hospital','hospital','Community hospital','parking lot'),
      make('call-hall','Lobby','hospital','Hospital lobby','surgery waiting room'),
      dir('on-call','On call','tower','The second cup','Mark pager schedule')
    ],'hospital quiet forest');
    area('town','station','Station Row','station','Station Row','rail',[
      make('row-wash','Wash house','shop','The wash house','painting art press'),
      make('row-signal','Radio','radio','Radio Room B','broadcast sound booth'),
      make('row-lockup','Unit 14','barn','Unit 14','storage'),
      make('row-cinema','Interval','cinema','The Interval','cinema film theater theatre'),
      make('row-square','Station','station','Station Row','train platform last bus'),
      make('row-river','Footbridge','bridge','Three Lines Footbridge','river'),
      make('row-table','Long table','school','The long table','seminar'),
      make('row-studio','Studio','photo','The other photograph','studio'),
      make('row-roof','Roof','kite','Over the station','roof stars night bus')
    ]);
    area('town','green','Green Line','tram','Green Line','rail',[
      ...['market','counter','garden','wye','tower','garage','strand','hall','booth','quay','book','steps'].map((key,i)=>
        make('loop-'+key,['Market','Lunch','Hothouse','Junction','Signal box','Garage','Strand','Dancing','Photo booth','Quay','Bookshop','Sea stairs'][i],
          ['shop','cafe','garden','tram','tower','barn','bridge','music','photo','port','books','boat'][i],FarmLoop.label(key),['glass market','counter','winter garden','wye','bell street','wheels','river','dance hall','photos','black kite','dictionary','sea steps'][i]))
    ],'tram train');
    area('town','schoolhouse','The school','school','New Human School','field',[
      make('annex','The hall','school','New Human School','nsh school hall cloakroom'),
      make('clocks','Maths','tower','Mathematics room','clock pendulums math'),
      make('bits','Computers','radio','Computer room','software games Spool Pip Soot'),
      make('bindery','Workshop','barn','The workshop','book binding loom'),
      make('optimal-studio','Optimal','loom','Mei’s workshop','weaving loom'),
      make('stacks','Library','library','The lending library','books'),
      make('reach-square','Reach','port','Reach','school town'),
      dir('bottle-post','Bottle post','boat','Bottle Post','wind ferry sea charts'),
      dir('wind-ferry','Wind Ferry','kite','Wind Ferry','sailing')
    ],'nsh');
    if(window.FarmNoon)area('town','arcade','West arcade','tower','The west arcade','town',[
      ...['arcade','tower','hall','office','press','club','roof','lunch'].map((key,i)=>make('noon-'+key,
        ['Arcade','Tower','Lecture','Office','Press','Review','Roof','Lunch'][i],['arcade','tower','school','flat','press','library','kite','cafe'][i],FarmNoon.label(key)))
    ],'five to twelve noon');
    if(window.FarmBindery)area('town','binding','Bookbindery','books','The Bookbindery','port',[
      ...['yard','edit','wire','press','loft','stacks','garden','letter','stage','dinner'].map((key,i)=>make('bindery-'+key,
        ['Yard','Cutting','Gallery','Press hall','Loft','Library','Garden','Letters','Hollow Days','Dinner'][i],
        ['books','press','radio','barn','loom','library','garden','path','cinema','cafe'][i],
        ['The Bookbindery','The cutting room','The listening gallery','The press hall','The sewing loft','The lending library','The paper garden','The letter walk','The Hollow Days theatre','A table for twelve'][i]))
    ],'binding');
    area('roads','pacific','California','palm','California','coast',[
      make('california','Eight hours','path','California · eight hours','road'),
      make('apartment','Apartment','flat','The early apartment','new house flat'),
      make('escondido','Escondido','house','Escondido · before Texas','california'),
      make('escondido-house','The house','attic','Escondido · inside','room'),
      make('escondido-low','Low down','garden','Escondido · small feet','Luna'),
      dir('coast-drive','The drive','car','Four Hours to Breakfast','Mei San Diego road trip')
    ]);
    area('roads','iv','Isla Vista','palm','Isla Vista · by bicycle','coast',[
      make('iv-street','Pardall','path','Isla Vista · Pardall Road','Freebirds Silvergreens IV Drip bicycles playground'),
      make('iv-houses','Rentals','house','Isla Vista · rental office','Erin keys eclipse old duplex'),
      // In the public story, doors to a past chapter have an inside even
      // outside the chapter dates. The occupants still follow the calendar.
      window.FarmNameless?.active&&make('iv-erin','The duplex','house','Erin’s duplex','Isla Vista'),
      window.FarmNameless?.active&&make('iv-lease','The rental','flat','Abrego Road · September rental','lease'),
      window.FarmNameless?.active&&make('iv-bungalow','Bungalow','house','The blue bungalow','Isla Vista'),
      window.FarmNameless?.active&&make('iv-hive','Inside','attic','The Beehive · Inside','apartment'),
      window.FarmNameless?.active&&make('iv-room','Mei’s room','flat','Mei’s room · Abrego','Solomon'),
      make('iv-plaza','Bagel Cafe','cup','Bagel Cafe and Owner Guy’s','ONAGIAI laundry burritos'),
      make('iv-beehive','The Beehive','house','The Beehive · upstairs balcony','Helen Debbie Breezy Lauren Avery'),
      make('iv-abrego','Abrego Road','house','Abrego Road','Mei Solomon'),
      make('iv-coast','Del Playa','boat','Del Playa · beach','cliffs ocean'),
      make('iv-labyrinth','Labyrinth','garden','The lagoon labyrinth','stones maze island')
    ],'Santa Barbara IV UCSB');
    area('roads','boone','Boone','peak','Boone · Appalachian State','field',[
      make('boone','App State','school','Appalachian State University','Boone North Carolina mountains'),
      make('boone-walker','Walker Hall','books','Math · Walker Hall','Jeff Hirst Rick Richard Vicky Klima Eric Marland'),
      ...['jeff','rick','vicky','eric'].map((key,i)=>make('boone-'+key,['Jeff','Rick','Vicky','Eric'][i],'books',['Jeff Hirst','Rick Klima','Vicky Klima','Eric Marland'][i]+' · office','Walker Hall')),
      make('boone-garwood','Garwood','tower','Physics · Garwood Hall','physics astronomy')
    ],'Boone mathematics');
    area('roads','saltlake','Salt Lake City','city','Salt Lake City · Utah','town',[
      make('saltlake-street','Wasatch Walk','city','Salt Lake City · Wasatch Walk'),
      make('saltlake-home','Judy’s','cottage','Salt Lake City · Judy’s')]);
    area('roads','pasadena','Pasadena','city','Pasadena · California','town',[
      make('pasadena-street','Arroyo','city','Pasadena · Arroyo'),
      make('pasadena-home','Piano room','cottage','Pasadena · Piano room')]);
    area('roads','woodstock','Woodstock','city','Woodstock · Virginia','town',[
      make('woodstock-street','Main Street','city','Woodstock · Main Street'),
      make('woodstock-home','Samia’s','cottage','Woodstock · Samia’s')]);
    area('roads','rockyriver','Rocky River','city','Rocky River · Ohio','town',[
      make('rockyriver-street','Riverside','city','Rocky River · Riverside'),
      make('rockyriver-home','Yoga studio','cottage','Rocky River · Yoga studio')]);
    area('roads','chapel','Chapel Hill','city','Chapel Hill · North Carolina','town',[
      make('chapel-street','Franklin Street','city','Chapel Hill · Franklin Street'),
      make('chapel-campus','UNC Chapel Hill','library','Chapel Hill · UNC Chapel Hill')]);
    area('roads','greenville','Greenville','city','Greenville · North Carolina','town',[
      make('greenville-street','Town Common','city','Greenville · Town Common'),
      make('greenville-campus','East Carolina University','library','Greenville · East Carolina University')]);
    area('roads','carlsbad','Carlsbad','palm','Carlsbad · California','coast',[
      make('carlsbad-street','Young house','house','Carlsbad · Outside the Young house','Robert Young neighborhood'),
      make('carlsbad-home','Living room','cottage','Carlsbad · Young family home','Robert Young'),
      make('carlsbad-patio','Backyard','cup','Carlsbad · Patio grill','barbecue chicken wings BBQ'),
      make('carlsbad-trails','Sage Loop','path','Carlsbad · Sage Loop','California hills hiking trails')
    ],'North County San Diego CA'),
    area('roads','lajolla','La Jolla','palm','La Jolla · San Diego','coast',[
      make('la-jolla-nobel','Nobel Drive','dome','La Jolla · Nobel Drive','San Diego California Temple Mormon LDS'),
      make('la-jolla-market','Whole Foods','cup','La Jolla · Whole Foods Market','groceries'),
      make('la-jolla-aventine','Aventine','tower','La Jolla · Aicadium at WeWork Aventine','Robert Young University Center Lane'),
      make('la-jolla-bluff','High Bluff','city','Carmel Valley · High Bluff Drive','Del Mar Heights California'),
      make('la-jolla-aicadium','Suite 140','tower','Aicadium · 12544 High Bluff Drive','Robert Young Carmel Valley San Diego Suite 140')
    ],'California San Diego CA'),
    area('roads','sandiego','San Diego','palm','San Diego · California','coast',[
      make('san-diego-city','Waterfront','boat','San Diego · Waterfront','bay harbor SAN California'),
      make('san-diego-zoo','Zoo','garden','San Diego Zoo','Luna Fluffbutts Xiangs 象 bunny bunnies puppy puppies kitty kitties elephants piglet red panda'),
      make('san-diego-friends','Zoo Friends','garden','Zoo · Friends Plaza','Zoo Friends Luna Peppa Pig George Pig Bluey Bingo Zootopia Judy Hopps Nick Wilde')
    ],'California');
    area('roads','cherokee','Escondido','house','Escondido · California','field',[
      make('cherokee-lane','Cherokee Ln','house','Cherokee Lane','Escondido California'),
      make('safari-park','Safari Park','palm','San Diego Zoo Safari Park','Escondido Luna animals giraffe rhino fox Fluffbutts Xiangs 象 elephants bunny red panda'),
      make('cherokee-house','Garage','car','The stairs to the house','Escondido'),
      make('cherokee-up','Kitchen','cup','Kitchen and front room','Escondido'),
      make('cherokee-top','Top floor','attic','Up under the roof','Escondido'),
      make('cherokee-plaza','The plaza','path','Escondido Hills Plaza','shops'),
      make('cherokee-lisa','Chicken Lisa','cup','Chicken Lisa’s','Alyssa burrito'),
      make('cherokee-bar','Frankie’s','radio','Frankie’s bar','beer wrestling')
    ],'California');
    area('roads','sea','Santa Barbara','school','Santa Barbara','coast',[
      window.FarmNameless?.active&&make('cep-room','Lab','books','Inside the CEP lab','UCSB meeting room'),
      make('cep-court','CEP','books','Center for Evolutionary Psychology','UCSB lab Daniel John Leda Wednesday meetings Debbie Mei Rachel Joel Danielle Sangin Max Bagel'),
      make('santabarbara','Campus','school','Santa Barbara · by the sea','university'),
      make('campus-courtyard','Courtyard','arcade','The courtyard','graduate school'),
      make('garden','Memorial','garden','Memorial garden · John’s grave','flowers'),
      make('campus-office','Office','flat','Office hours','professor'),
      make('campus-class','Classroom','library','Writing by the sea','syllabus'),
      make('campus-dig','The dig','dig','Under the classroom','excavation'),
      make('campus-meeting','Research','radio','A research meeting','physics blackboard'),
      make('campus-tide','Low tide','boat','The long walk at low tide','ocean beach'),
      make('isla-vista','Kara’s letter','palm','On Time · Isla Vista · 2016','letter Kara')
    ],'university campus');
    area('roads','north','Edmonton','peak','Edmonton · University of Alberta','snow',[
      make('ualberta','U of A','school','University of Alberta','math physics Tim Hortons LRT Edmonton Canada'),
      make('ualberta-cab','CAB','books','Central Academic Building','Cameron Library pedway'),
      make('ualberta-churchill','Churchill','tower','Churchill Square','Edmonton transit'),
      make('ualberta-legislature','Legislature','garden','Alberta Legislature','Edmonton transit'),
      make('edmonton','Fountain','tower','Edmonton · the fountain','campus Canada'),
      make('campus-snow','Across snow','peak','Across the snow','graduate school'),
      make('campus-rink','Air table','garden','After hours','air table rink'),
      make('campus-shelves','Library','library','The last lit window','thesis shelves'),
      make('campus-glass','Optics','dome','The dark room','glass optics'),
      make('campus-window','Panes','attic','Between the panes','ice window')
    ],'Canada campus snow');
    area('roads','waxhaw','Briarwood','barn','Charlotte · Waxhaw','field',[
      make('grandma','Grandma','cottage','Grandma’s house','album photographs kitchen'),
      make('briarwood','The farm','barn','Briarwood Farm · Waxhaw','Russell dynasty dogs'),
      make('briar-cabin','Cabin','cottage','Beth and Jerry’s cabin','Chris Abbey chickens'),
      make('bodega-bay','Bodega Bay','port','Bodega Bay · California','Jim Eileen memorial'),
      make('bodega-house','Eileen’s','cottage','Eileen’s house','Jim Oxford album'),
      make('briar-pasture','Pasture','barn','Grandma’s pasture','dogs afterlife forever Peter Simba'),
      make('briar-fields','Back fields','garden','The back fields'),
      make('briar-kitchen','Kitchen','house','The farm kitchen'),
      make('oakhurst','Oakhurst','cottage','Oakhurst · the backyard'),
      ...FarmBriar.rolls.map((r,i)=>make('briar-'+r.key,['Barn','Post','Signals','Camper','Old road','Swing'][i],
        ['barn','shop','radio','bus','path','garden'][i],r.place,r.date+' '+r.title))
    ],'dogs Russell dynasty');
    area('roads','city','New York','city','The exchange','town',[
      make('newyork-street','Manhattan','city','Manhattan · New York','deli JFK'),
      make('newyork-home','Upstairs','flat','New York · Upstairs','apartment'),
      make('exchange-office','Night shift','radio','San Diego · night shift','office courier'),
      make('exchange-street','Wall Street','city','Wall Street · Lower Manhattan','New York Charging Bull Fearless Girl GameStop before nine'),
      make('exchange-gamestop','GameStop','shop','GameStop · Wall Street','New York Game Stop On Time cartridge video games'),
      make('trading','Old photo','photo','New York · before the bell','trading floor'),
      make('exchange-floor','Exchange','school','The paper exchange','trading'),
      make('exchange-balcony','Balcony','flat','Above the floor'),
      make('exchange-darkroom','Photo lab','photo','One hour photo','darkroom'),
      make('exchange-ferry','Ferry','boat','Out on the water','ferry harbor')
    ],'New York City Wall Street');
    const drive='coast-drive',trips=get('coast',{}).trips||[];
    const stops=['turnout','grove','station','breakfast','flat','pools','library','laundry','sky','porch'];
    area('roads','drive','The drive','car','Four Hours to Breakfast','coast',[
      dir(drive,'The car','car','Four Hours to Breakfast','road'),
      ...stops.map((k,i)=>{
        const leg=[0,1,2,3,3,3,4,5,6,7][i],seen=trips.some(t=>t.mode==='home'||t.leg>leg||t.leg===leg&&t.mode==='parked');
        return make('coast-'+k,['Turnout','Grove','Station','Café','Upstairs','Low tide','Library','Last wash','Ridge','Porch'][i],
          ['port','palm','station','cafe','flat','boat','library','shop','dome','attic'][i],
          ['Pacific turnout','Orange grove','Coast line','The Sun-Up Café','Above the café','At low tide','Library steps','Last wash','High ridge','Second floor'][i],
          'hour '+(leg+1),seen?undefined:call(drive),seen?'':'Drive to hour '+(leg+1));
      })
    ],'coast highway road trip');
    area('roads','beijing','Beijing','citygate','Beijing · 北京','town',[
      make('beijing-square','Tiananmen','citygate','Tiananmen Square','北京 天安门 PEK'),
      make('beijing-palace','Palace','terrace','Forbidden City','故宫'),
      make('beijing-park','Temple','dome','Temple of Heaven','天坛 park'),
      make('beijing-lobby','Lift','flat','Beijing · Stairwell','lift elevator'),
      make('beijing-home','Apartment','house','Beijing · Fifth floor','Mei family 梅玫 Zhong Limen 钟立民 Mei Songlin 梅松林')
    ]);
    area('roads','fujian','Fujian','port','Fujian · 福建','town',[
      make('fujian-coast','Xiamen','port','Xiamen · Gulangyu','厦门 鼓浪屿 XMN ferry coast'),
      make('fujian-village','Village','terrace','Village · Fujian tulou','土楼 Wuyi mountains tea'),
      make('fujian-home','Home','house','Jing’s childhood home','Jing Lin 林静 farmhouse shack')
    ]);
    area('roads','shanghai','Shanghai','citygate','Shanghai · 上海','town',[
      make('shanghai-bund','The Bund','port','The Bund','外滩 Huangpu PVG Pudong Nanjing Road Jing Lin'),
      make('shanghai-garden','Yu Garden','terrace','Yu Garden · Market','豫园 Yuyuan')
    ]);
    area('roads','changchun','Changchun','citygate','Changchun · 长春','town',[
      make('changchun-city','Tram 54','flat','Film studio · Tram 54','长春 吉林 Jilin museum CGQ cinema'),
      make('changchun-park','Jingyue','terrace','Jingyuetan National Forest Park','净月潭 lake forest')
    ]);
    area('roads','yunnan','Yunnan','terrace','Yunnan · 云南','town',[
      make('yunnan-city','Kunming','citygate','Kunming · Green Lake','昆明 KMG railway'),
      make('yunnan-stone','Shilin','terrace','Shilin · Stone Forest','石林 rock'),
      make('yunnan-hills','Yuanyang','terrace','Yuanyang · Rice terraces','元阳 梯田 Jing Lin 林静 Hani village')
    ]);
    const koreaDay=FarmDogs.day(time);
    area('roads','pyongyang','평양','citygate','조선 · 평양','town',[
      make('pyongyang-square','김일성광장','citygate','김일성광장','Kim Il Sung Square Ryugyong Hotel pyramid 평양 류경호텔'),
      make('pyongyang-mansu','만수대','terrace','만수대대기념비','Mansudae Grand Monument bronze statues Kim Il Sung Kim Jong Il'),
      koreaDay>=19760101&&make('pyongyang-palace','금수산','citygate',FarmPyongyang.palaceName(koreaDay),'Kumsusan Palace of the Sun mausoleum tombs Kim Il Sung Kim Jong Il memorial halls train'),
      make('pyongyang-river','대동강','port','대동강 · 주체사상탑','Taedong River Tower of the Juche Idea'),
      make('pyongyang-hotel','양각도','flat','양각도국제호텔','Yanggakdo International Hotel'),
      make('pyongyang-yalu','압록강','boat','압록강 · 장춘 방면','Yalu Amnok River Changchun China'),
      make('pyongyang-dmz','판문점','citygate','판문점 · 비무장지대','DMZ Panmunjom demilitarized zone')
    ],'Pyongyang North Korea DPRK FNJ 북한');
    area('roads','seoul','Seoul','stadium','Seoul · 서울','town',[
      {...make('seoul-concert','BTS concert','stadium','BTS concert · Telepathy gift booth','Korea Seoul ICN music Hangul ARMY stadium BTS House Telepathy',undefined,'At the stadium, follow the arrow to the BTS gift booth'),target:'booth'},
      make('seoul-river','Han River','port','Han River · Seoul','Korea Hangang bridge')
    ]);
    area('roads','hyderabad','Hyderabad','dome','Hyderabad · హైదరాబాద్','town',[
      make('hyderabad-street','Charminar','dome','Charminar · Laad Bazaar','HYD chai Nimrah'),
      make('hyderabad-fish','Fish','port','The fish building','National Fisheries Development Board NFDB Rajendranagar'),
      make('hyderabad-home','Apartment','flat','Hyderabad · Family apartment','Rupa Roopa Satish రమ్య సింబా')
    ]);
    area('roads','schools','West Coast','palm','Los Angeles & Seattle','coast',[
      make('losangeles-street','Griffith','dome','Los Angeles · Griffith Observatory','LAX telescope'),
      make('losangeles-home','LA home','flat','Los Angeles · The apartment'),
      make('losangeles-monterey','Monterey Pk','market','Monterey Park · Garvey Avenue','Los Angeles San Gabriel Valley Garvey Ave Atlantic Blvd 蒙特利公园市 蒙市'),
      make('losangeles-elac','ELAC','school','East Los Angeles College · ELAC','East Los Angeles Community College Monterey Park campus Avenida Cesar Chavez'),
      make('seattle-street','Pike Place','market','Seattle · Pike Place','Space Needle SEA'),
      make('seattle-home','Seattle','flat','Seattle · The apartment','Aicadium')
    ]);
    area('roads','waterloo','Waterloo','school','Waterloo · Ontario','snow',[
      make('waterloo-campus','Campus','school','University of Waterloo','YKF computer science'),
      make('waterloo-home','Apartment','flat','Waterloo · Uncle’s apartment')
    ]);
    area('roads','europe','Europe','bridge','London & Paris','coast',[
      make('london-city','London map','city','London · On foot and by Tube',FarmLondon.nodes.map(s=>s.name).join(' ')),
      make('london-street','London','city','London · Westminster','Big Ben Buckingham Palace LHR'),
      make('london-river','Thames','bridge','London · Thames','London Eye Tower Bridge'),
      make('paris-street','Paris','city','Paris · Along the avenue','Eiffel Tower Arc de Triomphe CDG'),
      make('paris-river','Seine','bridge','Paris · Seine','Louvre Notre Dame')
    ]);
    area('years','photos','Elsewhen','station','Elsewhen','dusk',[
      make('elsewhen','Elsewhen','station','Elsewhen',age===28?'old station Clark':'old station'),
      make('carolina','Carolina','cottage','North Carolina · a possible Christmas','Luna'),
      make('garden','Garden','garden','John’s memorial garden','grave flowers tombstone'),
      make('neighbor-first','First print','photo','The garden · first print','Grandma younger Susie'),
      make('neighbor-second','Next print','photo','The garden · second print','Grandma old photograph'),
      dir('loose-prints','Envelope','books','The blue envelope','photographs tape'),
      get('oneRoom',{}).book&&dir('one-room','One Room','attic','One Room','2017 fold out')
    ],'photographs');
    const homes=get('reach',{}).homes||[];
    area('years','reach','Reach','port','Reach','port',[
      make('reach-square','Square','school','Reach · town square'),
      make('reach-hall','Long room','library','The long room','school'),
      make('reach-orchard','Orchard','garden','The enormous garden','art'),
      make('reach-tram','Railway','tram','Lantern Railway'),
      make('reach-song','Bandstand','music','The bandstand'),
      make('reach-loft','Sail loft','loom','The sail loft'),
      make('reach-dock','Ferry','boat','The ferry works','dock'),
      make('reach-press','Press','press','The little press'),
      homes.includes('dock')&&make('reach-isle','Far bank','bridge','The far bank','island'),
      homes.length===5&&make('reach-summit','Summit','dome','The observatory')
    ],'students teachers');
    // A reader has to find the river through We the Nameless first.
    // The first fold follows the lower bank, the second goes uphill.
    if(privateMap()&&window.FarmRiverCity?.summary?.()?.entered){
      const stops=[
        ['ford','Ford','boat'],['dock','Docks','port'],['reed','Reeds','palm'],
        ['sluice','Sluice','bridge'],['kiln','Kiln','kiln'],['clay','Clay','dig'],
        ['market','Market','awning'],['oven','Oven','kiln'],['grain','Grain','crop'],
        ['court','Court','terrace'],['vat','Vat','vat'],['flax','Flax','crop'],
        ['ridge','Ridge','terrace'],['press','Press','vat'],['fruit','Orchard','garden'],
        ['well','Well','well'],['pan','Pans','vat'],['salt','Salt','peak'],
        ['gate','Gate','citygate'],['archive','Archive','terrace'],['dig','Dig','dig'],
        ['road','Road','path']
      ];
      area('years','river','Lower River','citygate','The Lower River','silt',[
        ...stops.map(([k,short,icon])=>make('rivercity-'+k,short,icon,FarmRiverCity.label(k),k)),
        dir('river-people','People','awning','The names of the city','inhabitants residents'),
        dir('river-arrive','Return','boat','The Lower River','We the Nameless arrival')
      ],'we the nameless');
    }
    const view=get('duetHours',{}).focus;
    if(atHome&&age===3)area('years','hours','Mornings','cafe','Two Mornings','dawn',[
      dir('two-mornings','Begin','house','Two Mornings','Ramya Mei'),
      ...(view?['home','town','panera','heb','school','ihop','reading','sound','garden'].map((id,i)=>make('hours-'+id,
        ['Kitchen','Main St','Panera','H-E-B','School','IHOP','Reading','Studio','Garden'][i],
        ['attic','shop','cafe','grill','school','diner','library','radio','garden'][i],
        'Two Mornings · '+['Our kitchen','Main Street','Panera','H-E-B','Preschool','IHOP','The reading room','Sound studio','The pear garden'][i])):[])
    ]);
    area('years','door','Laptop outlet','radio','Panera · Laptop outlet','field',[outlet]);
    area('years','letters','Letters','books','Letters in the house','field',[
      home&&dir('capsule','Letters','books','Letters in the house','time capsule'),
      dir('seasons','Calendar','garden','A year in the house','holidays birthdays')
    ],'family');
    const under=here.startsWith('winter-');
    area('years','snow','Christmas','lantern','The December line','snow',[
      dir('winter-fair','December','tower','December on the Green Line','advent calendar'),
      dir('christmas-tree','The tree','lantern','The glass star','Susie christmas tree'),
      dir('last-tram','Last tram','tram','One last car','Christmas eve midnight'),
      ...(under?['yard','glass','bell','rink','tide'].map((k,i)=>make('winter-'+k,
        ['Stop 13','Glass','Belfry','Rink','Tide'][i],['station','car','tower','garden','boat'][i],
        ['The thirteenth stop','Under Glass Market','The silent belfry','A ballroom of ice','The tide overhead'][i])):[])
    ],'winter');
    if(atHome&&privateMap())area('years','atlas','My places','photo','Places I remember','dusk',[
      dir('atlas','My album','books','Places I remember','private atlas'),
      ...get('atlasPages',[]).filter(p=>!p.stored&&FarmAtlas.has('remember-'+p.id)).map(p=>({
        ...make('remember-'+p.id,cut(p.title),({garden:'garden',city:'city',coast:'palm',winter:'peak'})[p.where]||'house',p.title,p.who),
        personal:true
      }))
    ]);
    // Late additions can keep the first pocket sheet stable as the town grows.
    for(const [id,{provider}] of [...extra].sort((a,b)=>a[1].order-b[1].order)){
      const a=provider({time,game,age});
      if(a&&Object.hasOwn(sheets,a.sheet)&&a.places?.length)area(a.sheet,id,a.label,a.icon,a.title||a.label,a.style,a.places,a.terms);
    }
    // Two entrances can share a door. Keep its home district as the
    // search result while still letting the other entrance work.
    const byId=new Map();
    for(const district of districts)for(const p of district.places){
      if(!p.visit&&!town.includes(p.id)&&!FarmElsewhere.isArea(p.id))continue;
      const trip=window.FarmGeography?.discovered(p.id);
      const train=p.id==='yunnan-city'&&['Dali · 大理','Lijiang · 丽江'].filter(name=>get('yunnanCards',[])?.includes?.(name));
      if(trip||train?.length){
        p.discovery=trip?trip.title+' → '+trip.to:'Postcard train → '+train.join(' / ');
        p.terms=(p.terms||'')+' ticket postcard secret '+p.discovery;
      }
      if(!byId.has(p.id)||district.id==='court'||district.id==='reach')byId.set(p.id,{...p,district});
    }
    return {age,time,game,here,districts,byId,current:byId.get(here),atHome};
  }
  function people(w){
    const result=[];
    const add=(name,place,note,visit,terms='',priority=1,alias='')=>{
      if(!place||!name)return;
      result.push({title:name,place,note,visit,terms:terms+' '+place.title,priority,alias});
    };
    // Timetables are the same ones as the people themselves use. An empty
    // slot opens the character's own schedule, it never advances the clock.
    for(const [module,id,key] of [[window.FarmLoop,'green','tram'],[window.FarmRow,'station','row'],[window.FarmNoon,'arcade','noon']]){
      if(!module)continue;
      for(const k of module.keys){
        const local=(module.location||module.place)(k,w.time);
        const door=module.room(local||module.base(k)),place=w.byId.get(door);
        const home=!local&&w.byId.get('flat-'+k);
        const alias=key==='tram'&&k==='emily'?'ep':'';
        if(home){add(module.name(k),home,home.note,home.visit,id+' home',0,alias);continue;}
        add(module.name(k),place,local?place?.title:'Out · next visit',()=>{if(key==='noon')module.find(k);else module.route(k);},id,0,alias);
      }
    }
    const cast=window.FarmBindery&&window.FarmBinderyCast;
    if(cast)for(const k of cast.identifiers){
      const who=cast.people[k],at=cast.place(k,w.time),place=w.byId.get(FarmBindery.room(at||who.home));
      const home=!at&&w.byId.get('flat-'+k);
      if(home){add(who.name,home,home.note,home.visit,'bindery quay bookbindery home',0);continue;}
      add(who.name,place,at?place?.title:'Out · next visit',()=>cast.route(k),'bindery quay bookbindery',0);
    }
    // The list changes across generations. Index only those living now,
    // using a read-only snapshot, never by creating a new visitor or hour.
    if(w.byId.has('river-people')&&window.FarmRiverPeople){
      const s=window.FarmRiver?.ready?.();
      if(s)for(const k of FarmRiverPeople.live(s)){
        const at=FarmRiverPeople.place(s,k),p=w.byId.get('rivercity-'+at)||w.byId.get('river-people');
        add(FarmRiverPeople.name(k),p,p.title+' · The Lower River',()=>go('river-person',k),'river city',0);
      }
    }
    for(const p of w.byId.values()){
      if(p.district.id==='river')continue;
      if(p.note&&p.id!=='jing-flat')continue;
      const street=town.includes(p.id);
      if(!street&&!FarmElsewhere.isArea(p.id))continue;
      const locals=street?FarmDay.locals(p.id,w.time):FarmElsewhere.locals(p.id,w.time);
      if(p.id==='town'&&FarmJing.lunch(w.time))locals.push(FarmJing.person());
      for(const person of locals){
        // A character in a supper or a field sketch is already in the
        // live timetable. Keep the story searchable as a place.
        if(person.thursday||person.dawnPort||/^(row|tram|noon|quay):/.test(person.id))continue;
        const label=p.title+(p.district.sheet==='town'?'':' · '+p.district.title);
        const visit=()=>{
          enter(p);
          if(!modal.open&&FarmGame.inspect().area===p.id&&FarmGame.inspect().actors.some(a=>a.id===person.id)){
            FarmGame.walkTo({kind:'person',id:person.id});
          }
        };
        if(person.cardKey==='robert-young'){
          if(FarmSixChurch.form()!==person.cardKey)add(person.name,p,label,visit,'Aicadium',0,'robert');
          continue;
        }
        add(person.name,p,label,visit,person.id==='past:jing'?'quiet forest 林静 Jing Lin':person.counterName||'',person.historyId?0:p.district.sheet==='town'?1:2);
      }
    }
    const hints={Jarrod:'neighbor-jarrod-yard','Mrs. Drobot':'neighbor-jarrod-yard',Bea:'panera',Cal:'panera',Tess:'panera',Sid:'panera',Mara:'ihop',
      'Window seat':'panera',Headset:'panera','Tuesday regular':'panera','Ms. Rose':'school',Daisy:'school',
      Gage:'neighbor-gage',Campbell:'neighbor-gage',Susie:FarmKin.pine(w.time)?'neighbor-scott':'neighbor-yard',Mark:'neighbor-music',June:'town'};
    for(const [name,id] of Object.entries(hints)){
      const p=w.byId.get(id);
      const label=FarmCoffee.label(name);
      if(result.some(person=>person.title===label&&person.place.district.sheet==='town'))continue;
      add(label,p,'Often at '+p.title,()=>enter(p),name,2);
    }
    if(family()){
      for(const key of ['mei','ramya','luna','jason','susie','mark']){
        const name=FarmLife.names[key],parents=key==='mark'||key==='susie';
        if((key==='susie'||key==='jason')&&FarmKin.pine(w.time))continue;
        if(key===w.game.viewpoint||!name||FarmFamilyHistory.residence(key,w.time)!=='')continue;
        const where=FarmDay.location(key,parents?'parents':'rabbit',w.time),p=w.byId.get(where);
        if(!p||result.some(q=>q.title===name&&q.place.id===where))continue;
        add(name,p,p.title+' · '+w.time.label,()=>enter(p),'family',0);
      }
    }
    return result;
  }
  // Cars use the same physical doors, story locks and changing household
  // destinations as the pocket map. In a story district, stay on its sheet.
  function localRides(){
    const w=world(),town=FarmTowns.here(),stops=[];
    const district=w.current&&!FarmTowns.cityFor(w.here)&&!FarmTowns.has(w.here)
      ?w.current.district:null;
    for(const p of w.byId.values()){
      if(!destination(p)||p.id==='london-city'||p.id==='nhrmc-head')continue;
      const city=FarmTowns.cityFor(p.id);
      if(district?(city||p.district!==district):city!==town.id)continue;
      const title=p.title||p.label;
      const name=title.startsWith(town.name+' · ')?title.slice(town.name.length+3):title;
      stops.push({id:p.id,name,go:()=>visit(p)});
    }
    if(!district){
      stops.push({id:'crossroads',name:town.id==='pyongyang'?'평양 거리':'Crossroads',go:()=>FarmTowns.walk()},
        {id:'town-walk',name:town.id==='pyongyang'?'비행장 가는 길':town.id==='boone'?'Coach stop':'Airport footpath',go:()=>FarmGame.visitPlace('town-walk')});
      if(town.id==='london'){
        for(const n of FarmLondon.nodes)stops.push({id:'ldn-'+n.id,name:n.name,go:()=>FarmLondon.travel(n.id)});
      }
      const door=window.FarmWeDoors?.door(town.id);
      if(door)stops.push({id:'we-'+town.id,name:door.label,go:()=>FarmGame.standWhere({
        scene:'inside',map:door.area,x:door.x,y:door.y,face:'up'})});
    }
    stops.sort((a,b)=>a.name.localeCompare(b.name));
    if(!district||!stops.length)stops.unshift({id:'airport',name:town.id==='pyongyang'?'평양국제비행장':town.code+(town.id==='boone'?' · Charlotte airport':' · Airport'),go:FarmTowns.airport});
    return {name:district?.label||town.name,stops};
  }
  function enter(p){
    const city=FarmTowns.cityFor(p.id);
    if(!city||!FarmTowns.routable(p.id))return visit(p);
    if(city!==FarmTowns.key)return FarmGlobe.usa(city,p);
    if((FarmGame.inspect().area||'outside')===p.id){
      closeModal();
      if(p.target)FarmGame.walkTo({kind:'look',id:p.target});
      return;
    }
    FarmPage.show(p.title,p.target?FarmPage.fine(p.note):'',[
      ['Walk with directions',()=>FarmTowns.guide(city,p.id,p.title,p.target),'directions'],
      ['Visit nearby',()=>{
        if(FarmTowns.guiding)FarmTowns.guide('');
        if(p.target)FarmTowns.guide(city,p.id,p.title,p.target);
        visit(p.id==='nhrmc-head'?{id:'nhrmc'}:p);
      },'local-visit']
    ],'directions');
  }
  function visit(p){
    if(p.visit)return p.visit();
    if(FarmElsewhere.isArea(p.id))return go(p.id);
    open();
  }
  const node=(tag,cls,copy)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(copy)el.textContent=copy;
    return el;
  };
  function button(label,fn,cls=''){
    const b=node('button',cls,label);b.type='button';b.onclick=fn;return b;
  }
  function mark(p,btn){
    const on=ribbons().includes(p.id);
    btn.textContent=on?'★':'☆';btn.setAttribute('aria-pressed',String(on));
    btn.setAttribute('aria-label',(on?'Unpin ':'Pin ')+p.title);
  }
  function open(start){
    const w=world(),home=w.current?.district;
    let district=typeof start==='string'?w.districts.find(d=>d.id===start):null;
    let sheet=district?.sheet||home?.sheet||'town',offset=0,list=false,persons;
    const atlas=FarmCartography,origin=FarmTowns.here();
    let city=origin,level=district?'archive':'here';
    const root=show('Map','<nav class="ow-route" aria-label="Map scale"></nav>'+
      '<nav class="ow-tabs" aria-label="Archive collections"></nav>'+
      '<div class="ow-tools"><input type="search" autocomplete="off" spellcheck="false" aria-label="Find a place or person" placeholder="Place or person"><button type="button" data-map="pins" aria-label="Pinned places">★</button><button type="button" data-map="here">Here</button></div>'+
      '<div class="ow-caption" aria-live="polite"></div><div class="ow-locations"></div><div class="ow-tail"></div>',[],'overworld');
    const tabs=root.querySelector('.ow-tabs'),filter=root.querySelector('input'),head=root.querySelector('.ow-caption'),
      body=root.querySelector('.ow-locations'),tail=root.querySelector('.ow-tail'),pins=root.querySelector('[data-map=pins]');
    if(FarmReturnTrip.driveFor(FarmDay.time().returnTrip)){
      const drive=document.createElement('button');
      drive.type='button';drive.dataset.map='drives';drive.textContent='January 2 drives';
      drive.onclick=FarmReturnTrip.directions;
      root.querySelector('.ow-tools').after(drive);
    }
    if(!w.atHome){
      filter.placeholder='Find a place';
      filter.setAttribute('aria-label','Find a place');
    }
    const route=root.querySelector('.ow-route'),current=root.querySelector('[data-map=here]');
    current.setAttribute('aria-label','Show my location · '+w.game.place);
    function scroll(){
      modal.scrollTop=0;modalContent.scrollTop=0;body.scrollTop=0;
    }
    const steps=[];
    function saveView(){
      steps.push([level,district,sheet,offset,list,city,filter.value,body.scrollTop]);
      if(steps.length>64)steps.shift();
    }
    function previous(){
      if(filter.value){filter.value='';draw();return true;}
      if(!steps.length)return false;
      let top;
      [level,district,sheet,offset,list,city,filter.value,top]=steps.pop();
      draw();body.scrollTop=top;return true;
    }
    FarmNavigation.onBack(previous,root);
    function switchTo(area,key,page=0,mode=false){
      if(level!=='archive'||area!==district||key!==sheet||page!==offset||mode!==list||filter.value)saveView();
      level='archive';district=area;sheet=key;offset=page;list=mode;
      filter.value='';filter.blur();draw();scroll();
    }
    function browse(scale,id=city.id,mode=false){
      if(scale!==level||id!==city.id||mode!==list||filter.value)saveView();
      level=scale;list=mode;
      city=level==='here'?origin:FarmTowns.all.find(c=>c.id===id)||origin;
      filter.value='';filter.blur();draw();scroll();
    }
    function locate(p){
      const d=p.district,id=atlas.cityFor(p);
      if(id)browse('city',id,true);
      else switchTo(d,d.sheet,Math.floor(d.places.findIndex(v=>v.id===p.id)/12));
      body.querySelectorAll('[data-place]').forEach(el=>{
        if(el.dataset.place===p.id){
          el.classList.add('ow-found');el.focus({preventScroll:true});
          el.scrollIntoView({block:'nearest',behavior:'instant'});
        }
      });
    }
    function pickDistrict(d,point){
      if(d.places.length===1&&!d.places[0].personal)return enter(d.places[0]);
      switchTo(d,d.sheet);
      const map=body.querySelector('.ow-plate');
      if(map&&point&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        map.style.transformOrigin=point;
        map.animate?.([{transform:'scale(.76)',opacity:.4},{transform:'scale(1)',opacity:1}],{duration:140,easing:'ease-out'});
      }
    }
    function item(p,person){
      const row=node('div','ow-item');
      const label=person?person.title:p.title;
      const visit=button('',person?person.visit:()=>enter(p),'ow-destination');
      visit.dataset[person?'person':'place']=person?person.title:p.id;
      const sub=(p.district.sketch?'On paper · ':'')+(person?person.note:(p.discovery?'✓ '+p.discovery:p.note||p.district.title)+(w.here===p.id?' · Here':''));
      visit.append(node('b',null,label),node('small',null,sub));row.append(visit);
      const zoom=button('Map',()=>locate(p),'ow-point');zoom.setAttribute('aria-label','Show '+p.title+' on the map');
      row.append(zoom);
      if(!person&&!p.personal){
        const star=button('',()=>{
          const ids=ribbons(),on=ids.includes(p.id);
          if(!set('mapRibbons',on?ids.filter(id=>id!==p.id):[p.id,...ids]))return;
          if(list==='pins')draw();
          else mark(p,star);
        },'ow-pin');
        mark(p,star);row.append(star);
      }
      body.append(row);
    }
    const showTitle=label=>head.append(node('strong',null,label));
    function clearView(){
      for(const el of [body,tail,head,route])el.replaceChildren();
      body.scrollTop=0;
      tabs.hidden=level!=='archive'||!!filter.value||list==='pins';
      pins.setAttribute('aria-pressed',String(list==='pins'));
      [...tabs.children].forEach(btn=>btn.setAttribute('aria-pressed',String(sheet===btn.dataset.sheet&&list!=='pins'&&!filter.value)));
      const zone=atlas.country(city.id);
      const path=[['world','World'],['country',zone.label],['city',city.name]];
      if(level==='here')path.push(['local','Here']);
      for(const [key,title] of path){
        if(route.childElementCount)route.append(node('span',null,'›'));
        const b=button(title,()=>browse(key==='local'?'here':key));
        if((key==='local'?'here':key)===level&&list!=='pins'&&!filter.value)b.setAttribute('aria-current','page');
        b.dataset.map=key;route.append(b);
      }
    }
    function tool(parent,key,label,fn){
      const b=button(label,fn,'ow-prev');b.dataset.map=key;parent.append(b);return b;
    }
    function select(entry){
      if(entry.kind==='country'){
        const zone=atlas.countries.find(c=>c.id===entry.id);
        return browse('country',zone.ids.includes(city.id)?city.id:zone.ids[0]);
      }
      if(entry.kind==='city')return browse('city',entry.id);
      if(entry.kind==='walk'){
        closeModal();FarmGame.walkTo(entry.target);return;
      }
      const p=w.byId.get(entry.id);
      if(p)return enter(p);
      if(city===origin)return FarmTowns.guide(city.id,entry.id,entry.title);
      FarmGlobe.usa(city.id,entry);
    }
    function chart(){
      const zone=atlas.country(city.id);
      const names={here:w.game.place,world:'World',country:zone.name,city:city.place};
      if(level!=='world'){
        const up={here:'city',city:'country',country:'world'}[level];
        tool(head,'up','‹',()=>browse(up)).setAttribute('aria-label','Zoom out to '+names[up]);
      }
      showTitle(list&&level==='here'?city.name:names[level]);
      tool(head,'list',list?'Map':'Places',()=>{saveView();list=!list;draw();scroll();});
      if(list){
        const places=[...w.byId.values()].filter(p=>{
          const id=atlas.cityFor(p);
          if(level==='world')return true;
          if(level==='country')return zone.ids.includes(id);
          return id===city.id||level==='here'&&!id&&p.district===home;
        });
        for(const p of places)item(p);
      }else{
        atlas.draw(body,level,city,w,select);
        const hint={world:'Choose a country',country:'Choose a city',city:'Tap a gate for directions',here:'Tap a door to walk there'};
        body.append(node('div','ow-key',hint[level]));
      }
      if(city.id==='london'&&origin===city&&['city','here'].includes(level))
        tool(tail,'london','London streets',()=>FarmLondon.map());
      if(level==='city'&&city!==origin)
        tool(tail,'guide','Directions',()=>FarmGlobe.usa(city.id));
    }
    function back(){
      const b=button('‹ '+sheets[sheet],()=>switchTo(null,sheet),'ow-prev');
      b.dataset.map='up';head.append(b);
    }
    function directory(){
      const q=fold(filter.value);
      if(!q)return draw(false);
      clearView();persons??=w.atHome?people(w):[];
      const tokens=q.split(' ');
      const score=(name,extra)=>{
        const title=fold(name),all=title+' '+fold(extra);
        if(title===q)return 0;
        if(title.startsWith(q))return 1;
        if(title.includes(q))return 2;
        return tokens.every(t=>all.includes(t))?3:9;
      };
      const results=[],matches=[];
      for(const c of atlas.countries)if(score(c.name,c.label)<3||fold(c.label)===q)matches.push({kind:'country',...c});
      for(const c of FarmTowns.all)if(score(c.name,c.code)<3||fold(c.code)===q||c.id.startsWith(q))matches.push({kind:'city',...c});
      for(const p of w.byId.values()){
        const weight=score(p.title,p.label+' '+(p.terms||'')+' '+p.district.title+' '+p.district.terms);
        if(weight!==9)results.push({p,weight});
      }
      for(const person of persons){
        const weight=person.alias===q?0:score(person.title,person.terms);
        if(weight!==9)results.push({p:person.place,person,weight:weight+.1*(person.priority||0)});
      }
      results.sort((a,b)=>a.weight-b.weight);
      const count=matches.length+results.length;
      showTitle(count?count+' found':'No matches here');
      const clear=button('Clear',()=>{filter.value='';filter.focus();draw();},'ow-prev');head.append(clear);
      if(!count)body.append(node('p','ow-empty','Try a shorter name or the name of a nearby street.'));
      for(const c of matches){
        const row=button(c.name+' · '+(c.kind==='city'?'City map':'Country map')+' ›',()=>select(c),'ow-match');
        row.dataset[c.kind]=c.id;body.append(row);
      }
      for(const {p,person} of results)item(p,person);
    }
    function draw(search=true){
      if(search&&fold(filter.value))return directory();
      clearView();
      if(list==='pins'){
        showTitle('Pinned places');
        head.append(button('Show all',()=>browse('world',city.id,true),'ow-prev'));
        const save=ribbons().map(k=>w.byId.get(k)).filter(Boolean);
        if(!save.length)body.append(node('p','ow-empty','Open a district list or find a place by name. Tap its star to keep the way back.'));
        save.forEach(p=>item(p));return;
      }
      if(level!=='archive'){
        chart();
        tool(tail,'archive','Story maps',()=>switchTo(null,sheet));
        tool(tail,'usa','US map',()=>FarmGlobe.usa(origin.lon>-63?'austin':origin.id));
        tool(tail,'globe','Earth',()=>FarmGlobe.open(city.id)).dataset.geo='switch';
        return;
      }
      if(district)back();
      showTitle(district?.title||({town:'Around town',roads:'Farther out',drawn:'The sketchbook',years:'Books & keepsakes'})[sheet]);
      const toggle=button(list?'Map':'List',()=>{saveView();list=!list;draw();scroll();},'ow-prev');toggle.dataset.map='list';head.append(toggle);
      if(list){
        const places=[...w.byId.values()].filter(p=>!district||p.district===district||district.places.some(q=>q.id===p.id));
        for(const p of places)item(p);
        return;
      }
      const places=district?district.places:w.districts.filter(d=>d.sheet===sheet);
      const marks=places.slice(12*offset,12*(offset+1));
      const box=node('div','ow-plate'),canvas=node('canvas');canvas.setAttribute('aria-hidden','true');
      box.append(canvas);body.append(box);
      const here=district?w.here:home?.id;
      const config={id:district?.id||sheet,style:district?.style||({town:'town',roads:'coast',drawn:'field',years:'dusk'})[sheet],
        night:w.time.night,here,whole:!district};
      const {w:width,h:height,points}=FarmOverworldArt.paint(canvas,marks,config);
      marks.forEach((p,i)=>{
        const {x,y}=points[i],b=button('',()=>district?enter(p):pickDistrict(p,b.style.left+' '+b.style.top),'ow-door');
        b.style.left=(100*x/width)+'%';b.style.top=(100*y/height)+'%';
        b.dataset[district?'place':'district']=p.id;
        const label=node('span',null,(p.discovery?'✓ ':'')+p.label);
        b.append(label);
        if(p.note)b.classList.add('ow-approach');
        if(p.id===here)b.setAttribute('aria-current','location');
        b.setAttribute('aria-label',(p.title||p.label)+(p.id===here?' · Here':'')+(p.note?' · '+p.note:''));
        box.append(b);
      });
      if(places.length>12){
        const paging=node('div','ow-pages'),n=Math.ceil(places.length/12);
        for(let i=0;i<n;i++){
          const label=district?.id==='river'?['Lower bank','High terraces'][i]:'Sheet '+(i+1);
          const b=button(label,()=>switchTo(district,sheet,i));
          b.dataset.leaf=String(i);b.disabled=i===offset;paging.append(b);
        }
        body.append(paging);
      }
      const hint=sheet==='drawn'?(district?.sketch||'Open a drawing to step inside.') : district?(district.id==='drive'?'Follow the highway to open more stops.':'Tap a place for directions.'):'Tap a district for a closer look.';
      tail.append(node('small',null,hint));
      const usa=button('US map',()=>FarmGlobe.usa());usa.dataset.map='usa';tail.append(usa);
    }
    for(const [key,name] of Object.entries(sheets)){
      const b=button(name,()=>switchTo(null,key));b.dataset.sheet=key;tabs.append(b);
    }
    filter.oninput=()=>{if(list==='pins')list=false;directory();};
    filter.onkeydown=e=>{
      if(e.key==='Escape'&&filter.value){e.preventDefault();e.stopPropagation();filter.value='';draw();}
      if(e.key==='Enter'){e.preventDefault();body.querySelector('button')?.focus();}
    };
    current.onclick=()=>browse('here');
    pins.onclick=()=>{if(list==='pins')return previous();saveView();list='pins';filter.value='';draw();scroll();};
    draw();
  }
  FarmLife.register({overworld:open});
  return {open,register,world,localRides,people,visit};
})();
