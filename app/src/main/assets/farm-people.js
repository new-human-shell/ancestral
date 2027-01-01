/* One entry per person, shared by the cartridge, world and in-game cards.
   Reuse a stable character key across eras. Never match on a first name.
   A school period is independent of residence. A profile is not contact
   consent and cannot change the household, relationships or player seats. */
'use strict';
window.FarmPeople=(()=>{
  const texas={city:'austin',place:'Pflugerville, TX'};
  const profiles={
    jason:{first:'Jason',family:'Wilkes',born:19870114,home:texas,from:'Wilmington, NC',interests:['Physics','Mathematics','Philosophy'],work:['Tilt · school years','Author of Burn Math Class'],parents:['scott','susie'],parentRole:'Father of',
      headline:'CEO of LD',affiliation:['LD','University of California, Santa Barbara'],
      region:'Austin, Texas Metropolitan Area',connections:'500+',
      aboutPreview:'Tech generalist. Entrepreneur. Author of Burn Math Class.',
      about:'Tech generalist. Entrepreneur. Author of Burn Math Class.\n\n'+
        "Voted best person to verb around with after work when you want to talk about LLMs, Linux, Team building, Education, Financial markets, Quantum gravity, Python, the Federal Reserve, Corporate culture, Startup culture, Academia, AI before Transformers, AI since transformers, Calculated social risks as a filtering algorithm to find the people you'd work well with, Professionalism, Mathematics, the deeply lonely nature of modern life, or how you can not brush your teeth for ten years and still have teeth that look amazing provided you're willing to drink enough and keep up with no-dental grooming using either some other drug or sobriety, whatever works for you y'know, I don't judge. Voted worst LinkedIn profile.\n\n"+
        '49 66 20 79 6F 75 27 72 65 20 72 65 61 64 69 6E 67 20 74 68 69 73 2C 20 49 20 6C 69 6B 65 20 79 6F 75 2E',
      featured:'github',followers:732,
      post:{age:'3w',caption:"What's the problem baby",notifications:4,time:'6:25 PM',stats:'2 reactions · 80 impressions'},
      jobCount:9,jobs:[
        ['CEO','LD','Jul 2024 – Present · 2 yrs 6 mos · Austin, Texas Metropolitan Area · Hybrid',
          'Toward a pro human AI apocalypse.\n\nA subsidiary of The Root Enterprise.',
          'Linux, Research and Development (R&D) and +32 skills','Toward a pro human AI apocalypse.','root'],
        ['Associate Director of Generative A.I.','Aicadium · Full-time','Aug 2023 – Jul 2024 · 1 yr · San Diego, California, United States · Hybrid'],
        ['Director of Machine Learning','AlphaTrAI · Full-time','Jan 2020 – Jul 2023 · 3 yrs 7 mos · San Diego, California, United States',
          'AlphaTrAI is a San Diego-based portfolio company of the VC firm Analytics Ventures. The cutting-edge automated trading platform harnesses machine learning and artificial intelligence to make predictive investments with the potential to outperform benchmarks.',
          'PyTorch, Artificial Intelligence (AI) and +5 skills','AlphaTrAI is a San Diego-based portfolio company of the VC firm Analytics'],
        ['Senior A.I. Engineer','Analytics Ventures','Jul 2019 – Jan 2020 · 7 mos · San Diego County, California, United States',
          "AV Lab is the artificial intelligence R&D arm of Analytics Ventures. AV Lab brings together the brightest minds across neuroscience, physics, machine learning, dynamical systems theory and control theory to disrupt conventional approaches to time series data sets and artificial intelligence. As leaders in AI, we believe in taking a front seat to driving innovation and making new discoveries. We use our deep domain expertise, along with proprietary, cutting-edge techniques to help Analytics Ventures' start-ups deliver game-changing, AI driven innovation in their industries.",
          'PyTorch, Artificial Intelligence (AI) and +5 skills','AV Lab is the artificial intelligence R&D arm of Analytics Ventures. AV Lab brings'],
        ['Senior Software Developer','Analytics Ventures','Apr 2018 – Jul 2019 · 1 yr 4 mos · San Diego County, California, United States',
          '','Artificial Intelligence (AI), Data Science and +2 skills'],
        ['Data Science Consultant','GYANA','Feb 2018 – Apr 2018 · 3 mos · London Area, United Kingdom',
          "Recently named among the top 10 Artificial Intelligence start-ups by the Mayor of London's AI TechInvest, Gyana is a self service data science platform that provides insights about locations and people. Past work has primarily involved a combination of software development, cloud administration, automation, and machine learning, with a focus on the efficient prediction of human movement and behavior from large geospatial datasets.",
          '','Recently named among the top 10 Artificial Intelligence start-ups by the Mayor of']
      ],
      // Keep degrees separate from the dated school memories used by the game and the 2017 page.
      educationLimit:2,professionalEducation:[
        ['UC Santa Barbara','Master of Arts - MA, Experimental Psychology, Mathematical Psychology, Evolutionary Psychology','2011 – 2017',
          'Member of the Center for Evolutionary Psychology working with Leda…','Communication'],
        ['University of Alberta','Master of Science - MS, Mathematical Physics, String Theory, Quantum Gravity','2009 – 2011','','Communication'],
        ['Appalachian State University','Bachelor of Science - BS, Mathematics','2005 – 2009','GPA 3.98 · Math/Physics GPA 4.00']
      ],
      recommendations:[
        ['Vincent Grato','Senior Software Engineer','March 6, 2020 · Vincent worked with Jason on the same team',
          "Jason is a rare one. Prolific in curiosity, he's squirreled his way into some of the most absurdly arcane knowledge and somehow communicates it in a consistently absurd, powerful and direct (and delightfully indirect) way. His knowledge of Math, Physics, Psych, Languages, and really all things always leaves me floored. He -will- out maneuver your big data team with a bash script. He dives deep into obfuscated code to find the deepest memory bugs. The most god-awful things a programmer could be asked to do, he does with elegance and finesse in only a few hours. He has no fear of any problem, no matter how difficult. This lack of fear is well earned.\n"+
          "He has a deep understanding of the state of the art of Statistics, and any AI or ML topic I encountered, and not just the didactic components. He's an artisan, enmired in all tech. Jason experiments with everything at all times. He's also just a profoundly good person who brings out the best in folks. He's masterful at lifting people up and building community.",
          '',"Jason is a rare one. Prolific in curiosity, he's squirreled his way into some of the most absurdly arcane knowledge"]
      ],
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
    mei:{first:'Mei Mei',family:'Wilkes',native:'梅玫',born:19950411,gender:'Female',home:texas,from:'Beijing, China',
      lived:['Isla Vista, CA'],parents:['mei-father','mei-mother'],parentRole:'Mother of',livesWith:['ramya'],
      jobs:[['PhD student · UC Santa Barbara',20180924]],
      education:[['UC Santa Barbara',201509,201706],['East Los Angeles College'],['Beijing Chaoyang Foreign Language School']],
      study:{city:'losangeles',school:'East Los Angeles College',major:'Psychology',start:2013,end:2015}},

    kite:{first:'Yuzheng',family:'Sun',native:'孙语筝',aliases:['Kite'],personality:'INTP-T',born:20030917,
      home:{city:'changchun',place:'Changchun, Jilin'},
      study:{city:'christchurch',place:'Christchurch, New Zealand',school:'University of Canterbury',major:'Civil engineering',
        start:2023,end:2027,termMonth:2,interest:'Theoretical physics'}},
    ramya:{first:'Ramya',family:'Kottapalli',born:20010522,home:texas,from:'Hyderabad, India',lived:['New York, NY','Hyderabad, India','Waterloo, ON','Seattle, WA'],work:['Aicadium · Remote from Seattle'],parents:['satish','roopa'],livesWith:['mei','luna'],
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
    'yury-kiselev':{first:'Yury',family:'Kiselev',searchNames:['Yuri Kisilev','Yuri Kissel','Yuri Kiselev'],birthday:[10,28],school:'UC San Diego',
      work:['Digital creator','UC San Diego'],portraitSex:'Male',
      portraitLook:{hair:26,groomed:true,hairColor:'#c49a61',eyes:'#50738e',eyeShape:8,brows:6,faceShape:5,noseShape:2,
        expression:1,shirt:1,shirtColor:'#292937',background:'#99b8ad'},
      pronouns:'He/Him',headline:'Applied Scientist',affiliation:['UCSD'],region:'Vancouver, British Columbia, Canada',
      connections:485,mutual:'Yashar, David and 55 others',
      highlights:['Yury and Jason worked together at Praxis Solutions, Inc from February 2020 to July 2023.'],
      jobCount:8,jobs:[
        ['Senior Applied Scientist','Microsoft · Permanent Full-time','Jan 2026 – Present · 1 yr · Vancouver, British Columbia, Canada'],
        ['Data Scientist (AI/ML)','Praxis Solutions, Inc · Full-time','Feb 2020 – Jan 2026 · 6 yrs · Vancouver, British Columbia, Canada',
          '','Deep Learning, PyTorch and 3 more skills'],
        ['Algorithm Scientist','AV Lab','Mar 2018 – Feb 2020 · 2 yrs · San Diego County, California, United States',
          '','Deep Learning, Machine Learning and 1 more skill'],
        ['Graduate Student in Physics','UC San Diego','Sep 2011 – Dec 2017 · 6 yrs 4 mos','','Theoretical Physics'],
        ['Software Engineer Intern','Apple','Jun 2016 – Sep 2016 · 4 mos · Cupertino, CA','iCloud back-end development']
      ],
      educationLimit:2,education:[
        ['UC San Diego','Doctor of Philosophy (PhD), Theoretical Physics','2011 – 2017',
          'Research in theoretical condensed matter physics, Monte Carlo algorithms, and numerical modeling with Python, C++, MATLAB and Mathematica.',
          '','Research in theoretical condensed matter physics, Monte Carlo algorithms'],
        ['Academic University of Russian Academy of Sciences, St. Petersburg, Russia','Master of Science (M.S.), Theoretical and Mathematical Physics',
          '2009 – 2011','Theoretical condensed matter physics.'],
        ['Academy of modern software engineering','','2007 – 2009','Java, software engineering, software design patterns, object-oriented design and algorithms.'],
        ['State Polytechnic University, St. Petersburg, Russia','Bachelor of Science (B.S.), Applied Physics','2005 – 2009',
          'Condensed matter physics and simulations with MATLAB, Fortran, C and C++. Data processing with OriginC and LabVIEW.',
          '','Condensed matter physics and simulations with MATLAB, Fortran, C and C++.'],
        ['Physical-Technical High School of Russian Academy of Sciences','','2001 – 2005','Physics, math, Pascal programming and algorithms.']
      ],
      skillLimit:2,skills:[
        ['AI Agents','Data Scientist (AI/ML) at Praxis Solutions, Inc'],
        ['Python','2 experiences at Praxis Solutions, Inc and 1 other company','1 endorsement'],
        ['TensorFlow','1 endorsement'],['PyTorch','Data Scientist (AI/ML) at Praxis Solutions, Inc','1 endorsement'],
        ['Deep Learning','2 experiences at Praxis Solutions, Inc and 1 other company'],
        ['Machine Learning','2 experiences at Praxis Solutions, Inc and 1 other company'],
        ['Data Processing'],['R','1 endorsement'],['Java'],['LaTeX'],
        ['Theoretical Physics','Graduate Student in Physics at UC San Diego'],
        ['Mathematica'],['Condensed Matter Physics'],['Programming'],
        ['C++','1 endorsement'],['Simulations','1 endorsement'],['Mathematical Modeling','1 endorsement'],
        ['MATLAB'],['Convolutional Neural Networks'],['Recurrent Neural Networks'],['Deep Neural Networks']
      ],
      publicationLimit:2,publications:[
        ['Order and disorder in SU(N) simplex solid antiferromagnets','Journal of Statistical Mechanics: Theory and Experiment'],
        ['Quantum critical behavior of the superfluid-Mott glass transition','Physical Review B'],
        ['Optical and photogalvanic properties of graphene superlattices formed by periodic strain','Physical Review B'],
        ['High-power single mode (>1 W) continuous wave operation of longitudinal photonic band crystal lasers with a narrow vertical beam divergence','Applied Physics Letters']
      ],
      courses:[
        ['Deep Learning using TensorFlow (collaboration between Google and Udacity)','Udacity 730'],
        ['Neural Networks/Pattern Recognition at UCSD','CSE 253']
      ],
      honorLimit:2,honors:[
        ['M.Sc. with honors','Academic University of Russian Academy of Sciences, St. Petersburg, Russia','Jun 2011'],
        ['B.Sc. with honors','State Polytechnic University, St. Petersburg, Russia','Jun 2009'],
        ['Association for Computing Machinery (ACM) International Collegiate Programming Contest, North-Eastern European Regional Contest',
          'Issued by ACM','State Polytechnic University, St. Petersburg, Russia','Honorable mentions in 2006 and 2008. 3rd diploma in 2007.']
      ],
      languageProficiency:[['English','Full professional proficiency'],['Russian','Native or bilingual proficiency']]
    },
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
      portraitSex:'Male',portraitLook:{skin:'#edbfa7',hair:9,looseLocks:true,hairColor:'#986945',eyes:'#66707a',
        faceShape:2,eyeShape:7,brows:6,expression:3,shirt:5,shirtColor:'#292933',background:'#799568'},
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
    },
    'dimitry-fisher':{
      first:'Dimitry',family:'Fisher',searchNames:['Dimitri Fisher'],
      home:{place:'San Diego County, California, United States'},
      portraitSex:'Male',portraitLook:{skin:'#dfa88d',hair:25,highCrown:true,silverTemples:true,hairColor:'#41312d',eyes:'#514030',
        glasses:9,glassesColor:'#413838',eyeShape:7,faceShape:2,noseShape:3,brows:6,expression:3,
        visualAge:46,shirt:1,shirtColor:'#657fb9',background:'#d6b59a'},
      headline:'SVP of Data Science and AI at Aicadium',
      affiliation:['Aicadium','Weizmann Institute of Science'],connections:'500+',mutual:'Yashar, Ramya and 94 others',
      highlights:['Dimitry and Jason worked together at Analytics Ventures and Aicadium. Their time at Analytics Ventures overlapped from April 2018 to January 2020.'],
      aboutPreview:'AI/ML leader and expert with 25+ years driving innovation and building production systems at the intersection of AI, physics, and neuroscience.',
      about:'AI/ML leader and expert with 25+ years driving innovation and building production systems at the intersection of AI, physics, and neuroscience. Proven track record building and scaling high-performance data science teams, delivering production AI systems for enterprise clients, and creating novel ML…',
      followers:642,activity:[
        'Dimitry Fisher reposted this · Aicadium · 1 mo',
        'When a number in a board presentation or report turns out to be wrong, nobody asks which AI wrote it. They ask who put it in front of the board…',
        'Video · 01:19\nYou become accountable for a claim the moment you use it.\nAI made content easy to produce. Checking it did not speed up.',
        '10 reactions · 1 comment · 1 repost'
      ],
      jobLimit:7,jobs:[
        ['Senior Vice President of Data Science and AI','Aicadium · Full-time','Mar 2023 – Present · 3 yrs 10 mos · San Diego, California, United States · Hybrid',
          'Senior Leadership Team member driving company-wide AI/ML strategy, innovation, and execution. Lead all Data Science operations, new product development, and technical excellence initiatives.\n\nKey Achievements:\n'+
          '• Leads AI Transformation initiatives for enterprise clients, including technology evaluation and technical due diligence\n'+
          '• Architected production AI systems generating measurable ROI for B2B clients: zero-shot small object inspection (2D) and large object inspection (3D) solutions, multi-agent multi-camera productivity monitoring system (4D vision), novel synthetic data generation framework (human + AI) to address client data and rare event challenges, agentic AI solution for Medical Devices 510(k) PMN preparation and submission\n'+
          '• Co-created Aicadium Human Intelligence Platform (with VP Engineering) – automated human-in-the-loop system for rapid data collection, annotation, and model distillation\n'+
          '• Built, mentored, and scaled high-performing DS team, establishing culture of innovation, knowledge sharing, and continuous learning\n'+
          '• Defined success metrics and risk mitigation strategies ensuring 100% successful delivery and User Acceptance',
          '', 'Senior Leadership Team member driving company-wide AI/ML strategy,'],
        ['Chief AI Officer','Dynam.AI','Mar 2020 – Feb 2023 · 3 yrs · San Diego County, California, United States',
          'Analytics Ventures Dynam.AI provides leadership and tailored solutions in artificial intelligence to organizations worldwide. Executed by a team of highly experienced professionals, our clients benefit from best-in-class approaches and algorithms to solve their most difficult problems for Prediction, Forecasting, Detection, and Recommendations. Dynam.AI speeds time to delivery, saves upfront costs, reduces risk and delivers optimized results.',
          'Research, Life Sciences and +2 skills','Analytics Ventures Dynam.AI provides leadership and tailored solutions in'],
        ['Chief Scientific Officer','Dynam.AI · Full-time','Mar 2020 – Feb 2023 · 3 yrs · San Diego County, California, United States',
          'Leading, mentoring, directing and overseeing the Dynam.AI science team…',
          'Research and Development (R&D), Leadership and +10 skills'],
        ['Chief AI Officer','Analytics Ventures','Oct 2017 – Mar 2020 · 2 yrs 6 mos · San Diego County, California, United States',
          'Analytics Ventures AVLabs brings together the brightest minds to disrupt conventional approaches to time series data sets and artificial intelligence. We are an independent group of global experts in artificial intelligence that uses deep domain expertise, along with proprietary, cutting-edge techniques, to help companies of all stages deploy AI strategies and solutions.\n\n'+
          'As a Chief AI Officer I lead the team in developing the strategies, approaches and architectures for AI and ML solutions, research and identify new areas of development, lead skunkwork R&D projects, and provide guidance and expertise to team members, partners and clients. My key goal is for AV Lab to keep leading the way in researching, developing and deploying the Dynamic AI approaches through great teamwork and expertise.',
          'Research, Life Sciences and +2 skills','Analytics Ventures AVLabs brings together the brightest minds to disrupt conventional'],
        ['Senior Scientist Project Lead','Analytics Ventures','Jul 2017 – Oct 2017 · 4 mos · San Diego County, California, United States',
          'AVLabs brings together the brightest minds to disrupt conventional approaches to…','Research, Life Sciences and +2 skills'],
        ['Senior Scientist','Brain Corporation','Dec 2011 – Jul 2017 · 5 yrs 8 mos · 3611 Valley Centre Dr #400, San Diego, CA 92130',
          'Developed, implemented, and deployed novel computer-vision & sensory-motor ML solutions inspired by cortical computation principles for commercial autonomous systems deployed worldwide. Combined deep research with hands-on engineering to deliver production-grade autonomy solutions. Designed and prototyped multiple embodies-AI solutions & products that informed the company strategic direction.\n'+
          '• Developed hierarchical vision ML models with contextual feedback mechanisms — pioneering work in attention architectures and context integration that advanced the state-of-the-art in AI\n'+
          '• Designed and delivered production ML modules for autonomous navigation robots (BrainOS platform), including real-time perception, obstacle detection/avoidance, and path planning, now operating in airports, retail stores, and warehouses globally\n'+
          '• Led structured exploratory AI incubation efforts in small, high-velocity teams, advancing multiple robotics and computer vision concepts through rapid feasibility validation to inform executive prioritization and product strategy\n'+
          '• Authored multiple US patent filings in machine learning, computer vision, and robotic perception during tenure (part of total 18 granted patents portfolio)\n'+
          '• Successful end-to-end hardware + software integration projects spanning computer vision, autonomy pipelines, and robotic control systems from research prototype through production deployment on physical robots\n'+
          '• Successful DARPA-funded research (grant FA8750-15-C-0178, Cortical Processor program) developing cortical computation models for bio-inspired robotic perception',
          'Research, Life Sciences and +2 skills','Developed, implemented, and deployed novel computer-vision & sensory-motor ML'],
        ['Postdoctoral Research Scholar','UC Davis','Apr 2008 – Nov 2011 · 3 yrs 8 mos · Center for Neuroscience: Goldman Lab',
          '','Research, Life Sciences and +1 skill'],
        ['Postdoctoral Fellow','Weizmann Institute of Science','Feb 2007 – Apr 2008 · 1 yr 3 mos · Neurobiology Department: Tsodyks Lab',
          '','Research, Life Sciences and +1 skill'],
        ['Research Scientist','Soreq NRC','Sep 2000 – Jan 2007 · 6 yrs 5 mos',
          'Femtosecond Laser - Matter Interaction, Nonequilibrium Condensed Matter, Nanoparticle Physics','Research and Data Science'],
        ['Consultant','Weizmann Institute of Science','Dec 2004 – Nov 2005 · 1 yr · Faculty of Physics',
          '','Research and Data Science']
      ],
      education:[
        ['Weizmann Institute of Science','Doctor of Philosophy (Ph.D.), Plasma and High-Temperature Physics, Atomic Physics, Hot Dense Matter','1997 – 2002']
      ]
    }
  };
  // Record a marriage once for both profiles. Each date belongs to that pair.
  function married(a,b,since){
    (profiles[a].spouses??=[]).push({id:b,since});
    (profiles[b].spouses??=[]).push({id:a,since});
  }
  married('jason','mei',20210104);
  married('jason','ramya');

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
