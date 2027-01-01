/* One entry per person, shared by the cartridge, world and in-game cards.
   Reuse a stable character key across eras. Never match on a first name.
   A school period is independent of residence. A profile is not contact
   consent and cannot change the household, relationships or player seats. */
'use strict';
window.FarmPeople=(()=>{
  const texas={city:'austin',place:'Pflugerville, TX'};
  const profiles={
    jason:{first:'Jason',family:'Wilkes',born:19870114,home:texas,from:'Wilmington, NC',interests:['Physics','Mathematics','Philosophy'],work:['Tilt · school years','Author of Burn Math Class'],parents:['scott','susie'],partners:['mei','ramya'],
      education:[['Winter Park Elementary'],['Roland Grise Middle School'],['John T. Hoggard High School',2005],['Appalachian State University'],['University of Alberta · Winter term',2010],['UC Santa Barbara · Graduate school',2015]],
      study:{city:'boone',school:'Appalachian State University',major:'Physics, mathematics and philosophy',start:2005,end:2009}},
    luna:{first:'Luna',family:'Wilkes',born:20230623,home:texas,parents:['jason','mei','ramya'],education:[['Preschool · Pflugerville']],interests:['ABC House','Building with blocks'],school:'The End of Education'},
    gpt:{first:'GPT',school:'Self-educated'},
    yhwh:{first:'YHWH',school:'What?'},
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

    kite:{first:'Yuzheng',family:'Sun',native:'孙语筝',aliases:['Kite'],personality:'INTP-T',born:20030917,
      home:{city:'changchun',place:'Changchun, Jilin'},
      study:{city:'christchurch',place:'Christchurch, New Zealand',school:'University of Canterbury',major:'Civil engineering',
        start:2023,end:2027,termMonth:2,interest:'Theoretical physics'}},
    ramya:{first:'Ramya',family:'Kottapalli',born:20010522,home:texas,from:'Hyderabad, India',lived:['New York, NY','Hyderabad, India','Waterloo, ON','Seattle, WA'],work:['Aicadium · Remote from Seattle'],parents:['satish','roopa'],partners:['jason','mei'],
      pronouns:'She/Her',headline:'COO of LD',affiliation:['LD','University of Waterloo'],
      region:'Austin, Texas Metropolitan Area',connections:161,mutual:'Makoto, Victor and 51 others',
      highlights:['Ramya and Jason both work at LD. They started in the same month.'],
      about:'The embedding of the empty string.',
      followers:168,activity:['Ramya has no recent posts.'],
      jobs:[
        ['COO','LD','Jul 2024 – Present · Austin, Texas · Hybrid','I like computer.'],
        ['Senior Generative AI Engineer','Aicadium · Full-time','Apr 2024 – Jul 2024 · Remote from Seattle'],
        ['Generative AI Engineer','Aicadium · Full-time','Sep 2023 – Apr 2024'],
        ['Data Scientist','Aicadium · Full-time','Nov 2022 – Aug 2023'],
        ['Deep Learning Developer Co-op','DarwinAI · Co-op','Sep 2021 – Dec 2021 · Waterloo, Ontario, Canada'],
        ['Deep Learning Developer','DarwinAI · Co-op','Jan 2021 – Apr 2021'],
        ['Data Analyst','Ideabytes Inc · Co-op','May 2019 – Aug 2019']
      ],
      education:[
        ['University of Waterloo','Bachelor of Computer Science, Honours','Sep 2018 – Oct 2022','Computer science · Bioinformatics Specialization'],
        ['VelocIITy Junior College','High School · Grades 10 to 12','2016 – 2018']
      ],
      skillCount:23,skills:[
        ['Machine Learning','Passed LinkedIn Skill Assessment','Endorsed by Michael I Chen and one other mutual connection · 2 endorsements from Aicadium colleagues'],
        ['Artificial Intelligence (AI)','2 endorsements','Endorsed by Michael I Chen and one other mutual connection · 2 endorsements from Aicadium colleagues']
      ],
      honorCount:5,honors:[
        ['Term Dean’s Honours List','University of Waterloo','Aug 2020'],
        ['Term Dean’s Honours List','University of Waterloo','Apr 2020']
      ],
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
    'robert-young':{
      first:'Robert',family:'Young',pronouns:'He/Him',
      home:{city:'carlsbad',place:'Carlsbad, California, United States'},
      portraitSex:'Male',portraitLook:{skin:'#8e5036',hair:0,hairColor:'#271c1c',facial:3,expression:2,
        faceShape:2,highCrown:true,brows:6,eyeShape:2,noseShape:3,eyes:'#38231d',hat:0,glasses:0,visualAge:45,
        shirt:5,shirtColor:'#253e61',pants:6,pantsColor:'#253e61',shoes:2,shoeColor:'#35252a',
        bandSuit:true,background:'#97b5cc'},
      headline:'Medical and Industrial AI Solutions Leader',
      affiliation:['Aicadium','Polytechnic University'],
      about:'I focus on making advanced technologies work on the real world. Whether it be molecular diagnostics, data management, or AI/ML/LLMs, I endeavor to lead organizations adopt new technologies, deliver technical implementations and build business value.',
      services:['Information Management','Custom Software Development','Business Analytics','Database Development','Strategic Planning'],
      jobs:[
        ['Vice President of Strategic Innovation','Aicadium · Full-time','Mar 2022 – Present · San Diego Metropolitan Area','Technological Innovation'],
        ['Owner Principal','Lab Insights, LLC','Nov 2013 – Present · Carlsbad, CA',
          'Consulting in clinical laboratory quality management systems, molecular diagnostics assay development, quality systems automation, laboratory informatics analysis, implementation and validation, CLIA technical and general consulting, strategic laboratory operations, data science, data engineering and machine learning for healthcare. Subcontracting services available.','Technological Innovation'],
        ['UI/UX and technical Expert','SimpleLims','Oct 2012 – Jul 2014 · 1 yr 10 mos',
          'User interface and user experience design. Laboratory technical expert and clinical laboratory liaison. On-site training and implementation.'],
        ['Informatics Consultant','LabAnswer','Mar 2013 – Nov 2013 · 9 mos',
          'Led business analysis, LIMS development and data flow architecture for clinical research and diagnostics projects. Identified gaps in proposed systems against HIPAA, CLIA, GxP and other requirements. Served as a molecular diagnostics LIMS subject matter expert in both the science and the software, with a focus on data flow, user experience and compliance.'],
        ['Director of Compliance and Quality Control','VantagePoint Laboratory Partners, Inc.','Sep 2011 – Oct 2012 · 1 yr 2 mos · San Diego County, California, United States',
          'Quality systems development and management. Regulatory compliance implementation.']
      ],
      education:[
        ['New York University – Polytechnic School of Engineering','M.S., Bioinformatics','2007 – 2009','Focus on microarray probe design.','Technological Innovation'],
        ['Bucknell University','B.S., Cell Biology / Biochemistry','1998 – 2002',
          'Minor in French. Bucknell en France, spring 2001. Four years of NCAA Division I-AA varsity football.']
      ],
      volunteering:[['Volunteer','Habitat for Humanity Greater San Francisco','Sep 2008 – Dec 2008 · 4 mos']]
    },
    gage:{first:'Gage',family:'Tillotson',born:19950901,school:'UNC Chapel Hill',portraitSex:'Male',status:'Single'},
    campbell:{first:'Campbell',family:'Tillotson',portraitSex:'Male'},
    nash:{first:'Nash',family:'Tillotson',partners:['taylor'],portraitSex:'Male'},
    taylor:{first:'Taylor',partners:['nash']},
    hayes:{first:'Baby Hayes',parents:['nash','taylor'],portraitSex:'Male'},
    satish:{first:'Satish',portraitSex:'Male'},
    roopa:{first:'Roopa'},
    'mei-father':{first:'梅松林',portraitSex:'Male'},
    'mei-mother':{first:'钟立民',home:{city:'beijing',place:'Beijing, China'}},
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
    'yury-kiselev':{first:'Yury',family:'Kiselev',searchNames:['Yuri Kisilev'],birthday:[10,28],school:'UC San Diego',
      work:['Digital creator','UC San Diego'],portraitSex:'Male',
      portraitLook:{hair:3,hairColor:'#e6c77e',eyes:'#687a91',eyeShape:8,brows:3,faceShape:3,noseShape:2,
        expression:1,broadShoulders:true,shirt:3,shirtColor:'#476785',background:'#93b8ad'}},
    'cleo-german':{first:'Cleo',family:'German',birthday:[12,7],spouse:'GoGo Divine',portraitLook:{hair:7,hairColor:'#2b2427',faceShape:5,eyeShape:2,expression:3,shirtColor:'#303033'}},
    'jeff-canady':{first:'Jeff',family:'Canady',spouse:'Mary Wideburg Canady',relatives:['Sheila Canady Wilkes'],portraitSex:'Male',portraitLook:{hair:1,hairColor:'#97866f',faceShape:3,expression:0,visualAge:60}},
    'breezy-meyer':{first:'Breezy',family:'Meyer',born:19951026,work:['Step By Step Montessori Schools'],languages:['English'],portraitLook:{hair:20,hairColor:'#cfbd87',faceShape:2,expression:0,skin:'#f5d3b6',eyes:'#83977d'}},
    'jeffery-camalick':{first:'Jeffery',family:'Camalick',birthday:[10,24],status:'Engaged to Meghan Behring',school:'Regis University',work:['Inner Exodus Meditation and Coaching'],portraitSex:'Male',portraitLook:{hair:2,hairColor:'#68574b',hat:2,hatColor:'#575b4d',facial:1,expression:0}},
    'homa-karimabadi':{
      first:'Homa',family:'Karimabadi',home:{place:'Del Mar, California, United States'},
      portraitSex:'Male',portraitLook:{skin:'#be805f',hair:0,hairColor:'#342528',eyes:'#482b22',
        faceShape:2,highCrown:true,brows:7,eyeShape:7,noseShape:5,expression:1,visualAge:52,
        shirt:1,shirtColor:'#aecdf1',background:'#26303b'},
      headline:'Founder and CEO at HybridMind, LLC',
      affiliation:['Analytics Ventures','University of California, Berkeley'],
      connections:'500+',mutual:'Yashar, David and 42 others',
      highlights:['Homa and Jason worked together at Analytics Ventures and Praxis Solutions, Inc. Their time at Analytics Ventures overlapped from April 2018 to January 2020.'],
      about:'Dr. Karimabadi has spent over 20 years developing algorithms for supercomputers, healthcare analytics, medical imaging and financial markets. He has published more than 100 scientific articles on topics including space plasmas, cosmology, numerical methods and machine learning. Intel used his code to benchmark a new chip, and he has helped government agencies design and deploy supercomputers.',
      followers:888,activity:[
        '“I already use AI agents to help manage my rapidly growing library of wildlife photographs.”',
        '“I hope one of your focus areas is solving pdes to address the challenges of extreme multiscale problems that require exascale and beyond.”',
        '“excellent. so proud of curemetrix team”'
      ],
      jobs:[
        ['Co-Founder & Chief Scientist','Analytics Ventures','Jan 2017 – Present · San Diego County, CA'],
        ['President','AI Lab for Analytics Ventures','May 2019 – Present · San Diego County, CA'],
        ['Co-Founder + Algorithm Scientist','CureMetrix','Mar 2014 – Present · San Diego County, CA'],
        ['Chief Science Officer','AlphaTrAI · Full-time','Jan 2020 – Jan 2021 · San Diego, CA'],
        ['Simulations Group Leader','UC San Diego · Department of Electrical and Computer Engineering','Jan 1990 – Apr 2014']
      ],
      education:[
        ['University of California, Berkeley','B.S., Theoretical and Mathematical Physics'],
        ['University of Maryland','Ph.D., Plasma Astrophysics']
      ],
      skillCount:39,skills:[['Simulation','1 endorsement'],['Public Speaking','6 endorsements']]
    },
    'hudson-cooper':{
      first:'Hudson',family:'Cooper',pronouns:'He/Him',home:{place:'Los Angeles, California, United States'},
      portraitSex:'Male',portraitLook:{skin:'#edbfa7',hair:9,hairColor:'#997152',eyes:'#66707a',
        facial:1,faceShape:2,eyeShape:10,expression:3,shirt:14,shirtColor:'#292933',background:'#688052'},
      headline:'Principal Applied Scientist at Microsoft Research',
      affiliation:['Microsoft',"King's College London"],connections:263,mutual:'Yashar, Ramya and 65 others',
      highlights:['Hudson and Jason worked together at Praxis Solutions, Inc and Aicadium. Their time at Praxis overlapped from March 2021 to July 2023.'],
      about:'My research interests in GenAI include parameter-efficient fine-tuning, interpretable and introspectable models, efficient augmentation of models with domain-specific knowledge, and safely interfacing software 1.0 and 2.0 for mission-critical applications.',
      followers:277,activity:['Hudson has no recent posts.'],
      jobs:[
        ['Principal Applied Scientist','Microsoft · Full-time','May 2024 – Present · Redmond, WA · Remote',
          'Currently working on Guidance, an open source library that enables efficiently controlling LLMs via constrained decoding.'],
        ['Principal Generative A.I. Engineer','Aicadium · Full-time','Oct 2023 – May 2024 · San Diego, CA · Remote'],
        ['Director of AI','AlphaTrAI · Full-time','Mar 2021 – Sep 2023 · San Diego, CA'],
        ['Algorithm Scientist','AV Lab, Inc. · Full-time','Feb 2019 – Feb 2021 · San Diego, CA'],
        ['AI Research Intern','AV Lab, Inc. · Full-time','Nov 2018 – Feb 2019 · San Diego, CA'],
        ['Volunteer Researcher','Chiba lab (Temporal Dynamics of Learning Center)','Jun 2018 – Feb 2019 · San Diego, CA'],
        ['Undergraduate Student Researcher','Machine Learning, Perception, and Cognition Lab','Jun 2017 – Jun 2018 · UCSD',
          "Student researcher in Zhuowen Tu's lab."],
        ['Undergraduate Student Researcher','Pediatric Diabetes Research Center','Jan 2016 – Mar 2017 · UCSD',
          'Data analyst examining genetic risk factors and causes of type 1 diabetes.'],
        ['Bus Driver','UCSD Transportation Services','Jul 2016 – Feb 2017 · UCSD']
      ],
      education:[
        ["King's College London",'M.Sc., Complex Systems Modelling','2019 – 2020','Graduated with distinction.'],
        ['UC San Diego','B.S., Statistics / Machine Learning','2014 – 2018','Probability and statistics with a specialization in machine learning.']
      ],
      skillCount:9,skills:[
        ['Machine Learning','Passed LinkedIn Skill Assessment','Endorsed by Michael I Chen and three colleagues at UC San Diego.'],
        ['Statistics','6 endorsements','Endorsed by Michael I Chen and three colleagues at UC San Diego.']
      ],
      honors:[
        ['M.Sc. Complex Systems Modelling Prize',"King's College London",'Oct 2020','Best overall performance in cohort'],
        ['Phi Beta Kappa Honors Society Member','Phi Beta Kappa Sigma Chapter','Jun 2018 · UC San Diego'],
        ['Cum Laude Honors','UC San Diego Revelle College Honors','Jun 2018']
      ]
    }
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
    return [home,study?.school,study?.place,study?.major].filter(Boolean).join(' · ');
  }
  return {ids:Object.freeze(Object.keys(profiles)),facesIds,profile,age,student,appearance,card};
})();
