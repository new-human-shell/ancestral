/* Civil time belongs to the save. The only departure desk is a root Terminal. */
'use strict';
window.FarmVoid=(()=>{
  const {show,canvas,animate,get,set,open,text,fine,group}=FarmPage;
  const names={3:'Present',5:'Two years on',8:'Five years on',15:'Twelve years on',28:'Twenty-five years on'};
  let departing=false,pending=null;
  const plugged=()=>FarmGame.isOpen()&&!FarmLife.visiting&&FarmGame.inspect().sitting==='work';
  function outlet(){
    if(plugged())return closeModal();
    FarmGame.visitPlace('panera');
    FarmGame.walkTo({id:'work',kind:'work'});
    FarmGame.note('Sit at the outlet. Press A to open the laptop.',5);
  }
  function civil(input){
    const m=/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?| ([a-z]{3,9})(?: (\d{1,2}))?)?(?:[ T](\d{1,2}):(\d{2}))?$/i.exec(input);
    if(!m)return;
    const months='january february march april may june july august september october november december'.split(' ');
    const y=+m[1],mo=m[4]?months.findIndex(v=>[v,v.slice(0,3)].includes(m[4].toLowerCase())):+(m[2]||9)-1;
    const d=+(m[3]||m[5]||(m[2]||m[4]?1:15)),h=+(m[6]??12),mi=+(m[7]??5);
    if(y<1900||y>2199||mo<0||mo>11||h>23||mi>59||d<1)return;
    const date=new Date(Date.UTC(y,mo,d,h,mi));
    if(date.getUTCMonth()!==mo)return;
    return date;
  }
  // A few dates from the albums open at the right door. An explicit city
  // overrides the day itinerary without touching anyone's schedule.
  const album={
    19950411:'beijing',20030411:'beijing',20010522:'newyork',20040522:'hyderabad',
    20120301:'hyderabad',20120522:'hyderabad',20130411:'losangeles',20140910:'losangeles',
    20150411:'santabarbara',20190522:'waterloo',20201104:'waterloo',20220522:'seattle',
    20230817:'seattle',20230921:'london',20231031:'london',20240225:'paris'
  };
  function landing(date,requested){
    const year=date.getUTCFullYear(),day=year*10000+100*(date.getUTCMonth()+1)+date.getUTCDate();
    const hour=date.getUTCHours(),dow=date.getUTCDay();
    const t={minutes:hour*60+date.getUTCMinutes(),weekday:dow>0&&dow<6};
    const city=requested||album[day];
    if((!city||city==='wilmington')&&year>=1990&&year<=1996)return 'neighbor-scott';
    if(city==='wilmington'&&year>=2001&&year<=2016)return 'neighbor-scott';
    if(city==='escondido'&&year>=2023&&year<=2025)return 'escondido-house';
    if(city==='elac')return 'losangeles-elac';
    if(city==='monterey'||city==='losangeles'){
      const stop=FarmFamilyHistory.residence('mei',t,day);
      if(FarmMonterey.has(stop))return stop;
      return city==='monterey'?'losangeles-monterey':'losangeles-home';
    }
    if(city){
      const ramya=FarmFamilyHistory.residence('ramya',t,day);
      if(ramya?.startsWith(city+'-'))return ramya;
      if(city==='santabarbara'&&day===20150411)return hour<11?'iv-plaza':hour<17?'iv-street':'iv-coast';
      const door={wilmington:'parents',austin:'rabbit',charlotte:'briar-pasture',
        fujian:'fujian-home',shanghai:'shanghai-bund',changchun:'changchun-city',yunnan:day>=20221101&&day<20221201?'yunnan-hills':'yunnan-city',
        beijing:'beijing-home',hyderabad:'hyderabad-home',newyork:'newyork-home'};
      return door[city]||FarmTowns.all.find(row=>row.id===city).left;
    }
    if(FarmLife.household&&FarmTowns.holiday(t,day))return 'parents';
    // On days with a dated notice, arrive within walking distance of it.
    if([20170424,20170505,20170615,20170719,20170829,20170830].includes(day))return 'cep-court';
    if([20160318,20161012,20170330].includes(day)&&hour>=11&&hour<17&&date.getUTCDay()!==3)return 'iv-houses';
    if([20151019,20151026,20171129].includes(day))return 'iv-beehive';
    if(year>=2005&&year<=2009)return 'boone';
    if(year===2010)return 'ualberta';
    if(year>=2011&&year<=2020){
      if(day<=20150420||year>=2018)return 'cep-court';
      if(day>=20150501&&day<=20150911)return 'iv-street';
      if(day>=20150912&&day<=20150919)return 'iv-abrego';
      if(day<=20150430||[20170818,20170820,20170821].includes(day))return 'iv-houses';
      if(day<20170821&&date.getUTCDay()===3&&hour>=12&&hour<15)return 'cep-court';
      if(year===2017)return 'iv-abrego';
      if(hour>=6&&hour<11)return 'iv-plaza';
      return 'iv-beehive';
    }
    if(year>=2021&&year<=2024)return 'cherokee-lane';
  }
  // Each stamp is a local civil day. A sent letter, missed call, circular or
  // note to self is never evidence of an answer. The text is a game scene.
  const stamps=[
    ['2011-10-25','Edmonton','Guest tickets','On a folded slip of paper, the date of convocation. November 17, ten in the morning.'],
    ['2011-11-21','Leda','The lecture','A lecture to put on the website. Compress a whole afternoon into a link the size of one word.'],
    ['2012-10-19','Rick','A letter from Boone','You turn back to page one of the book. Someone who taught you mathematics thinks people should see it.'],
    ['2012-12-04','Danielle','An invitation','There’s a lab get-together on Friday. You put a circle around the seventh.'],
    ['2013-12-26','Joel','Winter applications','Winter quarter is barely over the horizon. Joel already has the applications in a tidy stack.'],
    ['2013-12-29','Daniel','A letter about the old days','You read the subject line and smile. Already? You thought you were still in them.'],
    ['2014-08-15','Leda','Santiago','A note about teaching mathematics, with a name in Chile. On the map the coast keeps going and going.'],
    ['2015-04-17','UCSB','Thesis','One more look through the pages, and off it goes. The desk is exactly as messy as it was five minutes ago.'],
    ['2015-05-08','Erin','An ordinary Friday','The old key no longer fits. Your phone still knows her name.'],
    ['2015-06-17','UCSB','The letter arrives','Five days after the date on your degree, a little envelope to tell you it really happened.'],
    ['2015-09-14','Bagel','Two calls','One little mark for a call. A second, longer mark three minutes later. You can still hear rain in the spaces.'],
    ['2015-09-17','Abrego','An apartment viewing','On the back of a floor plan, somebody drew a bicycle route. The last turn is on Abrego.'],
    ['2015-09-27','Breezy','Where to meet','The map has a little dot in the middle of the street. The front door is still a secret.'],
    ['2015-10-02','Helen','A little message','📱  ➡️  🐢  ➡️  💬'],
    ['2015-10-19','Trigo','The lease','The name of the street at the top of a page. A long, empty line at the bottom.'],
    ['2015-10-26','Trigo','Another envelope','The lease papers have changed hands. You can almost see the folded corners.'],
    ['2015-12-08','Breezy','A waffle','A file about a waffle. You can tell who sent it without looking at the name.'],
    ['2015-12-15','John','A book jacket','There’s more here than will fit on the back of a book. You fold the extra page carefully and put it inside the cover.'],
    ['2016-02-20','Debbie','The first page','A page of little messages. A few words on each line, then whole rows of laughter.'],
    ['2016-03-18','Avery','The first page','The history on this phone begins here. The conversation sounds as though you’re already in the middle of it.'],
    ['2016-08-23','Avery','A text','A little bubble on a long, long thread. You put your thumb on the screen to keep your place.'],
    ['2016-10-12','Debbie + Avery','Two folded conversations','Two chat histories, saved five minutes apart. Both fit in one pocket.'],
    ['2016-11-26','Kara','The first letter','Someone has finished the book. She’s writing to the author.'],
    ['2016-12-10','Kara','On Time','Isla Vista, 11:33 at night. A letter leaves from a point in the friendship that hasn’t happened yet.'],
    ['2016-12-12','Kara','Two clocks','A letter arrives before midnight. There’s a reason the clocks on the two envelopes disagree.'],
    ['2016-12-13','Kara','One last thing','Two thirty-one in the morning. Another envelope.'],
    ['2017-03-30','Avery','A reply before dawn','Two in the morning, and a little envelope has made the whole room bright.'],
    ['2017-04-24','John','A visiting speaker','A note about a talk on campus. There’s a time in the subject line. You look at the clock.'],
    ['2017-05-05','Leda','New equations','Ricardo’s been working on the interface. The little buttons on the screen have a lot of mathematics behind them.'],
    ['2017-06-15','Leda','In the margin','Beside the list of courses on the CV, a pencilled reminder to put the names in.'],
    ['2017-07-19','Leda','A missed call','The time of the call is still here. The sound the telephone made is gone.'],
    ['2017-08-29','Leda','The interface','The door has been locked for eight days. There’s still a letter from Leda.'],
    ['2017-08-30','Leda + John','Sent mail','The last three envelopes all point the same way. Out.'],
    ['2017-09-11','Debbie','An email','The first thing you see when the screen lights up is her name.'],
    ['2017-10-03','Bagel','A string of messages','The last little cluster of messages comes in just after noon. The clock keeps going.'],
    ['2017-10-07','Debbie','A text','Two little speech bubbles in the middle of a very long day.'],
    ['2017-10-14','Avery','Sent mail','The envelope slides away. You leave the little window open for a while.'],
    ['2017-10-16','Debbie','A missed call','The telephone is quiet. There’s a tiny red mark beside her name.'],
    ['2017-11-29','Trigo','A renewal notice','The old key is missing from the ring. The office is still sending paperwork.'],
    ['2018-04-19','Leda','Lab circular','A job notice addressed to the whole lab. The list still knows your address.'],
    ['2018-06-04','John','Lab circular','The last seminar of the quarter. Five speakers on Wednesday, half past two. The notice is for everybody.'],
    ['2022-03-16','Kite','Kite and Tree','In the sent folder there’s a letter addressed to yourself. Two names on the flap.'],
    ['2024-09-15','Kite','A note to myself','A page about something Kite taught you. You remember writing it down so you could stop being afraid of forgetting.'],
    ['2026-09-08','Debbie','Sent mail','An envelope in the outbox. The whole year seems to fit inside it.']
  ].map(([date,names,title,detail])=>Object.freeze({date,names,title,detail}));
  const postmarks=filter=>FarmLife.role!=='jason'||FarmLife.visiting?[]:stamps.filter(s=>
    !filter||s.date.startsWith(filter)||s.names.toLowerCase().split(' + ').includes(filter.toLowerCase()));
  const towns={boone:'Boone',ualberta:'Edmonton','cep-court':'UCSB · Psychology',
    'losangeles-monterey':'Monterey Park · Garvey Avenue','losangeles-elac':'East Los Angeles College · ELAC',
    'iv-houses':'Isla Vista · rental office','iv-street':'Isla Vista · Pardall','iv-abrego':'Isla Vista · Abrego',
    'iv-plaza':'Isla Vista · Trigo','iv-beehive':'Isla Vista · Beehive','cherokee-lane':'Escondido · Cherokee Lane'};
  function plan(raw){
    const input=raw.trim().toLowerCase();
    let destination=input,city;
    for(const c of FarmTowns.all){
      const aliases=[c.id,c.name.toLowerCase()];
      // Shared airport codes go to their home cities, Charlotte and San Diego.
      if(!['boone','escondido','carlsbad','lajolla'].includes(c.id))aliases.push(c.code.toLowerCase());
      const match=aliases.find(k=>input.endsWith(' '+k));
      if(match){city=c.id;destination=input.slice(0,-match.length-1);break;}
    }
    const local=!city&&input.match(/ (monterey park|elac|east los angeles (?:community )?college)$/);
    if(local){
      city=local[1]==='monterey park'?'monterey':'elac';
      destination=input.slice(0,local.index);
    }
    const district=FarmLondon.nodes.find(s=>[s.id,s.name.toLowerCase()].some(k=>destination.endsWith(' '+k)));
    if(district){
      const alias=[district.id,district.name.toLowerCase()].find(k=>destination.endsWith(' '+k));
      destination=destination.slice(0,-alias.length-1);
    }
    const date=civil(destination);
    if(!date)return;
    const town=district?'london-city':landing(date,city),stamp=date.toISOString().slice(0,16).replace('T',' ');
    const day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][date.getUTCDay()];
    const post=postmarks(stamp.slice(0,10))[0];
    const travel=!city&&!district&&stamp.startsWith('2027-01-02 ')&&window.FarmReturnTrip?.eligible()?
      FarmReturnTrip.at(date.getTime()+5*3600000):null;
    const place=travel?.label||towns[town]||(town&&FarmTowns.all.find(c=>c.id===FarmTowns.cityFor(town))?.name)||'Home';
    return {date,town,travel,district:district?.id,summary:day+' '+stamp+'\n'+place+(post?'\nCalendar · '+post.names:'')};
  }
  function warp(raw){
    if(!window.FarmSpaceTime?.allowed()||FarmLife.visiting)return 'Space Time is unavailable.';
    return travel(raw,true);
  }
  function travel(raw,metric=false){
    if(FarmLife.visiting||(!metric&&!window.FarmTTY?.root()))return 'Run su first.';
    const input=raw.trim().toLowerCase(),family=/^luna (3|5|8|15|28)$/.exec(input);
    if(!metric&&!FarmTTY.mobile()&&!plugged())return 'No power. Sit at an outlet, then open the laptop. Try Panera or True Texas BBQ.';
    if(input==='void'){diner();return true;}
    const back=/^back(?: (5|8|15|28))?$/.exec(input);
    if(back){
      const n=back[1]?Number(back[1]):get('visitsByAge',{}).last;
      if(!n||!FarmDay.visitRow(n))return 'No saved visit there yet. Try time travel luna 8.';
      pending=null;departing=true;
      try{FarmDay.backTo(n);return true;}finally{departing=false;}
    }
    if(family&&!FarmLife.household)return 'Use a household profile to visit the family years.';
    const trip=plan(input),date=trip?.date;
    if(!date&&!family&&input!=='home')return 'Invalid destination. Try a real date in 1900–2199 or time travel --help.';
    departing=true;
    try{
      if(date){
        if(FarmYears.age()!==3){FarmDay.rememberVisit();FarmLife.set('age',3);FarmGame.recast();}
        FarmDay.previewMoment(date.getTime()/60000);
        const {town}=trip;pending=null;
        if(trip.travel&&FarmDay.time().returnTrip)return FarmGame.enterTravelStage(trip.travel);
        if(trip.district)FarmLondon.travel(trip.district);
        else if(town==='parents')FarmGame.visitParents();
        else if(!town||town==='rabbit')FarmGame.goHome();
        else FarmGame.visitPlace(town);
        FarmGame.note(date.toISOString().slice(0,10)+'  ·  '+FarmGame.inspect().place,4);
      }else{
        const n=family?+family[1]:3;
        const job=family&&pending?.n===n&&pending.owner===FarmLife.profile?.id?pending:null;
        pending=null;
        if(job?.restore)FarmDay.backTo(n);
        else if(n===3){FarmDay.present();job?.then?.();}
        else{
          FarmDay.rememberVisit();
          FarmDay.restoreClock({preview:null,previewDate:null});
          closeModal();open('era',n,job?.then||(()=>FarmGame.goHome()));
        }
      }
      return true;
    }finally{departing=false;}
  }
  function era(area,t,a=FarmYears.age()){
    const town=area?.startsWith('boone')?'Boone':area?.startsWith('ualberta')?'Edmonton':
      area?.startsWith('cherokee')?'Escondido':area?.startsWith('iv-')?'IV':
      area?.startsWith('cep-')?'UCSB · '+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][t.dayOfWeek]:null;
    if(t.preview||town){
      return (town?town+' · ':'')+(t.month+1)+'/'+t.day+'/'+(t.year+a-3)+(a===3?'':' · Luna '+a);
    }
    return (a===3?'Present':String(t.year+a-3))+(FarmLife.household?'  ·  Luna '+a:'');
  }
  const here=()=>era(FarmGame.inspect().area,FarmDay.time());
  const back=['Back to the counter',diner,'counter'],leave=['Step away',()=>closeModal(),'leave'];
  const marks=()=>FarmYears.years();
  const station=()=>open('elsewhen');
  function page(words,choices,hint=''){
    const root=show('The White Spot',canvas(180,90,'Three clocks above a white diner. A waitress, a cup of coffee and a man with a notebook.')+
      fine('THE VOID   /   You came from '+here())+text(words)+(hint?fine(hint):''),choices,'void');
    return animate(root,FarmVoidArt.draw,125);
  }
  function diner(){
    const image=page('“Breakfast all day,” says the waitress. “Which day?”',[
      ['The three clocks',clocks,'clocks','Dates pencilled on the wall'],
      ['Sit at the counter',coffee,'coffee','A man is drawing on a napkin.'],leave
    ]);
    image.onclick=e=>{
      const r=image.getBoundingClientRect(),x=(e.clientX-r.left)*180/r.width,y=(e.clientY-r.top)*90/r.height;
      if(y<32){if(x<66)station();else if(x<114)calendar();else marks();}
      else if(x<63)clocks();else if(x<115)coffee();else stephen();
    };
  }
  function clocks(){
    page('The first clock runs backwards. The second has stopped. The third keeps getting taller.',[
      ['Past · the departures board',past,'past','Elsewhen station and the Wednesday lab'],
      ['Today · the calendar',calendar,'today','A timetable in the waitress’s hand'],
      ['Family years · the marked door',marks,'marks','Marks on the wall at 3, 5, 8, 15 or 28']
    ]);
  }
  function past(){
    page('A stack of tickets, held down by a jar of pencils.',[
      ['Santa Barbara · the CEP',lab,'campus','Wednesday at noon, 2011–2020'],
      ['Isla Vista',iv,'iv','Late 2015 to the fall of 2017'],
      ['Elsewhen station',station,'station','Boone, Edmonton and the old photographs']
    ]);
  }
  function instructions(command='time travel --help'){
    FarmPage.scene('A note beside the outlet',(FarmLife.get('phoneRooted')?'In Terminal on your phone or a plugged-in laptop':'Plug in at a work table and open Terminal')+'\n\nsu\n'+command+'\n\nThe timetable is in man time-travel.',[
      FarmLife.get('phoneRooted')&&['Phone','phone','phone'],!plugged()&&['Find a table at Panera',outlet,'outlet','A to sit down, then A for the laptop.'],leave]);
  }
  function iv(){instructions('time travel 2015-09-12');}
  function lab(){instructions('time travel 2016-05-04 12:05');}
  function calendar(){instructions('time travel home');}
  function coffee(){
    page('“There’s no last table,” the waitress says. She leans across the counter. “There’s a first one, though. You’re at it.”',[
      ['Read the napkin',stephen,'napkin'],['Ask about the empty stool',stool,'stool'],back
    ]);
  }
  function stephen(){
    page('Stephen writes {ha}* on his napkin. “Order any number of these.”\n\n“Does zero count?” asks the waitress.',[
      ['Order zero',()=>napkin('She brings an empty cup. Stephen slides it over. “Can you hear the laugh? It’s exactly as long as we ordered.”'),'zero'],
      ['Order three',()=>napkin('The printer behind the counter coughs up a receipt. It says hahaha. The waitress starts laughing before she gets to the total.'),'three'],back
    ],'At the bottom, in tiny letters, S. Kleene.');
  }
  function napkin(line){
    page(line+'\n\nMathematics folds up the receipt and slips it under the short leg of the table.',[
      ['Ask for the book','math','math'],back]);
  }
  function stool(){
    page('“Somebody once left a message under a chair. We’ve had to keep all the chairs ever since.”\n\nAt the far end of the counter Daniel is trying to read the bottom of his stool.',[
      ['Look in the book','library','library'],['Read On Time','on-time','letters'],back]);
  }
  function ticket(n,then,restore=false){
    if(!Object.hasOwn(names,n))return;
    if(n===FarmYears.age()&&then&&!restore)return then();
    pending={owner:FarmLife.profile?.id,n,then,restore};
    instructions('time travel luna '+n);
  }
  function choose(label,ages,then){
    FarmPage.scene(label,'Which year should I write down?',[group('Early years',ages.filter(a=>a<=8).map(row)),group('Later years',ages.filter(a=>a>8).map(row)),leave]);
    function row(n){return ['Luna at '+n,()=>ticket(n,()=>then(n)),'age'+n,names[n]];}
  }
  const directions=()=>instructions('time travel void');
  FarmLife.register({years:directions,'void-diner':directions,'void-calendar':calendar});
  return {era,postmarks,plan,diner:directions,ticket,choose,lab,iv,plugged,warp,travel:raw=>travel(raw),instructions,outlet,get departing(){return departing;}};
})();
