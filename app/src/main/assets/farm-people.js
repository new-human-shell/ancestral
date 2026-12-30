/* One entry per person, shared by the cartridge, world and in-game cards.
   Reuse a stable character key across eras. Never match on a first name.
   A school period is independent of residence. A profile is not contact
   consent and cannot change the household, relationships or player seats. */
'use strict';
window.FarmPeople=(()=>{
  const texas={city:'austin',place:'Pflugerville, TX'};
  const profiles={
    jason:{first:'Jason',family:'Wilkes',born:19870114,home:texas,from:'Wilmington, NC',interests:['Physics','Mathematics','Philosophy','Music'],work:['Tilt · school years','Author of Burn Math Class'],parents:['scott','susie'],partners:['mei','ramya'],
      education:[['Winter Park Elementary'],['Roland Grise Middle School'],['John T. Hoggard High School',2005],['Appalachian State University'],['University of Alberta · Winter term',2010],['UC Santa Barbara · Graduate school',2015]],
      study:{city:'boone',school:'Appalachian State University',major:'Physics, mathematics and philosophy',start:2005,end:2009}},
    luna:{first:'Luna',family:'Wilkes',born:20230623,home:texas,parents:['jason','mei','ramya'],education:[['Preschool · Pflugerville']],interests:['ABC House','Building with blocks'],school:'The End of Education · story'},
    gpt:{first:'GPT',school:'The End of Education · story'},
    yhwh:{first:'Yahweh',school:'The End of Education · story'},
    helen:{first:'Helen',family:'Mahan',born:19361008,home:{city:'charlotte',place:'Briarwood Farm, Waxhaw'},former:['jim']},
    scott:{first:'Scott',family:'Wilkes',born:19570315,home:{city:'wilmington',place:'Wilmington, NC'},from:'Alexandria, VA',spouse:'sheila',former:['susie']},
    sheila:{first:'Sheila',family:'Canady Wilkes',born:19620513,home:{city:'wilmington',place:'Wilmington, NC'},from:'Cary, NC',
      spouse:'scott',work:['New Hanover County Schools'],study:{city:'wilmington',school:'Cape Fear Community College',start:1980,end:1982,estimated:true}},
    'jeff-keller':{first:'Jeff',family:'Keller',born:19871226,home:{city:'wilmington',place:'Wilmington, NC'},from:'Wilmington, NC',
      work:['Digital creator'],study:{city:'greenville',school:'East Carolina University',start:2006,end:2010,estimated:true}},
    'janelle-keller':{first:'Janelle',family:'Keller',born:19850218,home:{city:'pasadena',place:'Pasadena, CA'},from:'Wilmington, NC',status:'Single',interests:['Piano']},
    samia:{first:'Samia',family:'Wilkes',spouse:'rob',birthday:[7,8],relatives:['Rick','Scott'],home:{city:'woodstock',place:'Woodstock, VA'},from:'Woodstock, VA'},
    eileen:{first:'Eileen',family:'Clegg',home:{city:'bodega',place:'Bodega Bay, CA'},from:'Monterey, CA',spouse:'jim',
      work:['Writer','Visual facilitator','Founder of Visual Insight','Institute for the Future'],site:'visualinsight.net',school:'Sonoma State University'},
    jim:{first:'James',called:'Jim',family:'Clegg',born:19330727,died:20240911,home:{city:'bodega',place:'Bodega Bay, CA'},
      from:'Rankin, PA',affiliation:['Johns Hopkins University'],work:['Cell biologist'],relatives:['Nathaniel Bug Wright','Debra Seeger'],marriages:[{order:1,id:'helen'},{order:3,id:'eileen',longest:true}]},
    'cynthia-clegg':{first:'Cynthia',called:'Cindy',family:'Clegg',parents:['jim','helen'],from:'Waxhaw, NC',home:{city:'newyork',place:'New York, NY'},
      work:['Freelance editor'],school:'University of Miami',relatives:['Susie Tillotson','Debra Seeger']},
    beth:{first:'Beth',family:'Myles',formerly:'Clegg',parents:['jim','helen'],spouse:'jerry',home:{city:'charlotte',place:'Briarwood Farm, Waxhaw'}},
    jerry:{first:'Jerry',family:'Myles',spouse:'beth',home:{city:'charlotte',place:'Briarwood Farm, Waxhaw'}},
    abbey:{first:'Abbey',family:'Spiro',formerly:'Myles',birthday:[10,21],possibleYears:[1985,1986],parents:['beth','jerry'],
      from:'Waxhaw, NC',home:{city:'rockyriver',place:'Rocky River, OH'},spouse:'stephen',married:20110806,
      school:'Temple University',education:[['George Washington University',2007],['Temple University']],
      jobs:[['Temple University',2007,2009],['Cleveland Clinic · Certified athletic trainer',201102,2014],['Inner Bliss Yoga Studio · Yoga teacher',20180206]],
      interests:['Gymnastics','Yoga'],relatives:['Susie Tillotson','Nathaniel Bug Wright']},
    stephen:{first:'Stephen',family:'Spiro',spouse:'abbey',married:20110806},
    chris:{first:'Christopher',called:'Chris',family:'Myles',born:19881001,parents:['beth','jerry'],relatives:['Susie Tillotson','Sandra Smith'],work:['United States Air Force'],
      home:{city:'charlotte',place:'Waxhaw, NC'},from:'Waxhaw, NC'},
    brian:{first:'Bryan',family:'Keller',full:'Bryan Wade Keller Jr.',born:19861114,home:{city:'newyork',place:'New York, NY'},from:'Wilmington, NC',
      work:['Digital creator','Il Buco'],site:'facebook.com/gigglyboys',study:{city:'wilmington',school:'Cape Fear Community College',major:'Music',start:2005,end:2007}},
    jarrod:{first:'Jarrod',family:'Drobot',born:19870328,home:{city:'wilmington',place:'Wilmington, NC'},
      study:{city:'wilmington',school:'Cape Fear Community College',major:'Music',start:2005,end:2007}},
    judy:{first:'Judy',family:'Staub',born:19880504,relatives:['David Staub'],home:{city:'saltlake',place:'Salt Lake City, UT'},from:'Wilmington, NC',
      work:['University of Utah Health · Resident physician','Heavenly Mountain Resort','UNC Department of Cell and Molecular Physiology'],
      education:[['John T. Hoggard High School',2006],['UNC Chapel Hill',2010],['Medical University of South Carolina',2016]],
      study:{city:'chapel',school:'UNC Chapel Hill',start:2006,end:2010,major:'Pre-med'}},
    susie:{first:'Susie',family:'Tillotson',home:{city:'wilmington',place:'Wilmington, NC'},parents:['jim','helen'],spouse:'mark',former:['scott'],interests:['Gardening','Outdoor movies'],relatives:['Christine Roberts'],
      education:[['Parkwood High',1980],['UNC Chapel Hill',1984],['Northwest School of Animal Massage',2014]],
      study:{city:'chapel',school:'UNC Chapel Hill',start:1980,end:1984,major:'Marine biology'}},
    mark:{first:'Mark',family:'Tillotson',home:{city:'wilmington',place:'Wilmington, NC'},interests:['Piano','Guitar'],spouse:'susie',school:'Unidentified college',major:'Psychology and medicine'},
    mullis:{first:'Jason',family:'Mullis',born:19801129,work:['Tilt · Manager'],pets:['Khan · Cat'],relatives:['Jeremy Mullis','Debbie Jackson Mullis'],from:'Wilmington, NC',home:{city:'wilmington',place:'Castle Hayne, NC'},
      study:{city:'wilmington',school:'Cape Fear Community College',start:1999,end:2001,estimated:true}},
    sarah:{first:'Sarah',family:'Kinlaw',from:'Wilmington, NC',relatives:['Hannah Kinlaw','Kathy Ann Kinlaw'],site:'kinlaw.co',instagram:'sarahkinlaw'},
    mandi:{first:'Mandi',family:'Gillespie',birthday:[6,15],estimatedYear:1988,home:{city:'wilmington',place:'Wilmington, NC'}},
    jing:{first:'Jing',family:'Lin',native:'林静',aliases:['Raven Lin'],study:{city:'shanghai',school:'Unidentified Shanghai college',start:2018,end:2022,major:'Philosophy',estimated:true}},
    mei:{first:'Mei Mei',family:'Wilkes',native:'梅玫',born:19950411,home:texas,from:'Beijing, China',parents:['mei-father','mei-mother'],interests:['Evolutionary psychology','How children learn whom to trust'],partners:['jason','ramya'],education:[['East Los Angeles College'],['UC Santa Barbara']],study:{city:'losangeles',school:'East Los Angeles College',major:'Psychology',start:2013,end:2015}},

    kite:{first:'Yuzheng',family:'Sun',native:'孙语筝',called:'Kite',personality:'INTP-T',born:20030917,
      home:{city:'christchurch',place:'Christchurch, New Zealand'},
      study:{city:'christchurch',school:'University of Canterbury',major:'Civil engineering',
        start:2023,end:2027,termMonth:2,interest:'Theoretical physics'}},
    ramya:{first:'Ramya',family:'Kottapalli',born:20010522,home:texas,from:'Hyderabad, India',lived:['New York, NY','Hyderabad, India','Waterloo, ON','Seattle, WA'],work:['Aicadium · Remote from Seattle'],parents:['satish','roopa'],partners:['jason','mei'],
      study:{city:'waterloo',school:'University of Waterloo',major:'Computer science',
        start:2019,end:2022,termMonth:5,termDay:22}},
    rob:{first:'Rob',family:'Wilkes',spouse:'samia'},
    pearson:{first:'Jason',family:'Pearson',spouse:'Cello Zhang',relatives:['Joseph Vaughn Pearson'],
      cohort:'Same school year as Jason Wilkes',education:[['Appalachian State University'],['UNC Chapel Hill']],
      study:{city:'boone',school:'Appalachian State University',major:'Mathematics and physics',start:2005,end:2009,estimated:true}},
    katharine:{first:'Katharine',family:'Cheshire',from:'Wilmington, NC',birthday:[1,10],possibleYears:[1989,1990],
      status:'Single',gender:'Neutrois',languages:['American English'],work:['Novant Health Coastal Region'],
      relatives:['Susan Poindexter McGee','Pat Skipper']}
  };
  // Album-only records are deliberately separate from the college roster and
  // access/identity tables. The Faces directory does not grant player seats.
  const album={
    gage:{first:'Gage',family:'Tillotson',born:19950901,school:'UNC Chapel Hill',portraitSex:'Male',status:'Single'},
    campbell:{first:'Campbell',family:'Tillotson',portraitSex:'Male'},
    nash:{first:'Nash',family:'Tillotson',partners:['taylor'],portraitSex:'Male'},
    taylor:{first:'Taylor',partners:['nash']},
    hayes:{first:'Hayes',parents:['nash','taylor'],portraitSex:'Male'},
    satish:{first:'Satish',portraitSex:'Male'},
    roopa:{first:'Roopa'},
    'mei-father':{first:'梅松林',portraitSex:'Male'},
    'mei-mother':{first:'钟立民'},
    'joel-thurston':{first:'Joel',family:'Thurston',birthday:[8,16],school:'UC Santa Barbara',work:['University of Placeholder'],portraitSex:'Male',portraitLook:{hair:2,hairColor:'#3b352e',facial:1,glasses:2,expression:1,skin:'#eac2a1'}},
    'yoni-nazarathy':{first:'Yoni',family:'Nazarathy',born:19740222,spouse:'Miriam Redding',highSchool:'Gunn High School',work:['One on Epsilon'],portraitSex:'Male',portraitLook:{hair:2,hairColor:'#594035',faceShape:5,expression:2}},
    'joseph-ledoux':{first:'Joseph',family:'LeDoux',birthday:[12,7],education:[['Eunice High School',1967]],work:['The Amygdaloids & So We Are'],site:'amygdaloids.com',portraitMissing:true},
    'leslie-zebrasky':{first:'Leslie',family:'Zebrasky',born:19860531,school:'Appalachian State University',work:['UnitedHealthOne / UnitedHealth Group'],portraitLook:{hair:8,hairColor:'#503b30',eyes:'#557774',faceShape:2,expression:0,skin:'#efc6ab'}},
    'mick-schubert':{first:'Mick',family:'Schubert',birthday:[1,30],work:['Science writing and editing'],portraitMissing:true},
    'amy-silvers':{first:'Amy',family:'Steinkraus Silvers',born:19861220,status:'Married',portraitMissing:true},
    'jenni-meyer':{first:'Jenni',family:'Meyer',birthday:[1,23],school:'Appalachian State University',languages:['Spanish','English'],portraitLook:{hair:20,hairColor:'#ac8250',faceShape:2,eyes:'#57748b',expression:2,shirtColor:'#3e5eae'}},
    'lauren-kinsley':{first:'Lauren N.',family:'Kinsley',birthday:[11,23],school:'UC Santa Barbara',work:['Digital creator','Columbia Business School'],portraitLook:{hair:8,hairColor:'#292330',faceShape:5,shirtColor:'#eee7de',expression:2}},
    'monique-sullivan':{first:'Monique',family:'Sullivan',site:'canadianpenpal.wordpress.com',portraitLook:{hair:8,hairColor:'#724b36',hat:3,hatColor:'#b94645',expression:0,shirtColor:'#45694b'}},
    'chris-topher':{first:'Chris',family:'Topher',birthday:[5,1],portraitSex:'Male',portraitLook:{hair:2,hairColor:'#634a38',faceShape:2,facial:1,expression:0}},
    'michael-snyder':{first:'Michael Richard',family:'Snyder',birthday:[6,14],spouse:'Naomi Littlewood',portraitSex:'Male',portraitLook:{hair:0,facial:13,hairColor:'#a2a09c',faceShape:3,expression:3,shirtColor:'#343846'}},
    'yury-kiselev':{first:'Yury',family:'Kiselev',birthday:[10,28],school:'UC San Diego',work:['Digital creator','UC San Diego'],portraitSex:'Male',portraitLook:{hair:3,hairColor:'#866a50',eyes:'#687a91',faceShape:2,expression:0,shirtColor:'#476785'}},
    'cleo-german':{first:'Cleo',family:'German',birthday:[12,7],spouse:'GoGo Divine',portraitLook:{hair:7,hairColor:'#2b2427',faceShape:5,eyeShape:2,expression:3,shirtColor:'#303033'}},
    'jeff-canady':{first:'Jeff',family:'Canady',spouse:'Mary Wideburg Canady',relatives:['Sheila Canady Wilkes'],portraitSex:'Male',portraitLook:{hair:1,hairColor:'#97866f',faceShape:3,expression:0,visualAge:60}},
    'breezy-meyer':{first:'Breezy',family:'Meyer',born:19951026,work:['Step By Step Montessori Schools'],languages:['English'],portraitLook:{hair:20,hairColor:'#cfbd87',faceShape:2,expression:0,skin:'#f5d3b6',eyes:'#83977d'}},
    'jeffery-camalick':{first:'Jeffery',family:'Camalick',birthday:[10,24],status:'Engaged to Meghan Behring',school:'Regis University',work:['Inner Exodus Meditation and Coaching'],portraitSex:'Male',portraitLook:{hair:2,hairColor:'#68574b',hat:2,hatColor:'#575b4d',facial:1,expression:0}}

  };
  const profile=id=>profiles[id]||album[id];
  const facesIds=Object.freeze([...Object.keys(profiles),...Object.keys(album)]);
  // These are story dates. Unknown schools, spouses, jobs and cities stay
  // empty. Changing an estimated school year never edits somebody's birthday.
  const day=t=>Number.isInteger(t)?t:FarmDogs.day(t);
  function age(id,t){
    const birth=profiles[id]?.born;
    if(birth){
      const n=day(t);
      return n<birth?null:Math.floor((n-birth)/10000);
    }
    return FarmAge[id];
  }
  function student(id,t){
    const study=profiles[id]?.study;
    if(!study)return;
    const n=day(t);
    const firstDay=(study.termMonth||8)*100+(study.termDay||1);
    if(n>=study.start*10000+firstDay&&n<study.end*10000+(study.termMonth?firstDay:701))return study;
  }
  function appearance(id,t){
    const years=age(id,t);
    if(years==null)return;
    const look=AvatarMaker.namedPreset(id,'Female');
    if(id==='kite'&&student(id,t)&&day(t)<20260101)
      return {...look,visualAge:years,shirt:11,shirtColor:'#36b4b0'};
    return {...look,visualAge:years};
  }
  function card(id,t){
    const person=profiles[id];
    if(!person)return '';
    const n=day(t),study=student(id,n);
    const home=n>=20260101&&person.home?.place;
    return [home,study?.school,study?.major].filter(Boolean).join(' · ');
  }
  return {ids:Object.freeze(Object.keys(profiles)),facesIds,profile,age,student,appearance,card};
})();
