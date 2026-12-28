/* The two-person company runs on its own calendar. Weeks advance only when
   chosen. Every offer, customer, patch and coin is part of the game. */
'use strict';
window.FarmDeskWork=(()=>{
  const projects=[
    {id:'ix',name:'ix',client:'Computer club',price:19,
      need:'The school has one old box and no internet. Can it boot straight into something the kids can change?',
      test:'The box boots. There’s a text editor. Can the kids rebuild the box from the files on it?',
      fixes:['Leave the compiler and source on it','Delete the compiler for a smaller image'],
      miss:'Smallest so far, until somebody wants to change one line. Then it needs a second computer.',
      reply:'They made the prompt say HELLO. It’s still saying it every time we switch the thing on.',
      patch:'Fresh builds sometimes phone home',choices:['Fetch the archive twice','Check the local source cache first'],answer:1,
      comment:'I unplugged the network before the second build. It got all the way to HELLO.',route:'terminal'},
    {id:'think',name:'Think',client:'Field notebook',price:23,
      need:'We keep mixing up the bird and the tree it was sitting on. Can a note remember which was which?',
      test:'A wren is in an oak. An owl is in an elm. How would you keep the two pairings?',
      fixes:['Store two bags, birds and trees','Bind each bird to its own tree'],correct:1,
      miss:'We asked for the wren’s tree. The notebook came back with the whole forest.',
      reply:'We got the elm back. Now the hard question. Where did we put the notebook?',
      patch:'An empty field looks like a confident guess',choices:['Return “unknown” for an empty field','Pick the closest bird'],answer:0,
      comment:'Thank you. I was getting a surprising number of penguins in my oak tree.',route:'gates'},
    {id:'ancestral',name:'Ancestral',client:'Family table',price:14,
      need:'Grandma remembers a game everyone used to play. Could we walk up to her chair and ask her about it?',
      test:'We’ve saved a hundred stories. Grandpa says one of them is wrong.',
      fixes:['Keep the old account beside the new one','Replace it with the last version'],
      miss:'Grandma had the other end of the story. It was the only reason the ending made sense.',
      reply:'She had us move her chair a little to the left. Now it’s her house.',
      patch:'A toddler walks through the kitchen table',choices:['Make the table transparent','Check the feet against the legs'],answer:1,
      comment:'The toddler went around it. The cat went under. Keeping that.',route:'recursive'},
    {id:'yhwh',name:'YHWH',client:'Ferry commuters',price:16,
      need:'The boat loses signal halfway across. Can I still work on my notes on the water?',
      test:'I typed on both shores. Two versions of the same page made it home.',
      fixes:['Keep only the newer timestamp','Show both edits and keep a copy'],correct:1,
      miss:'The clock on the boat runs fast. Yesterday just erased today.',
      reply:'The ferry got in early. I stayed on for the return trip to finish a paragraph.',
      patch:'Swipe forward visits the wrong photo after rotation',choices:['Remember the file’s identity','Remember its position in the grid'],answer:0,
      comment:'Rotated three dogs and a sunset. Everyone stayed in order.',route:'files'},
    {id:'nostalgia',name:'Nostalgia',client:'Back porch',price:13,
      need:'There are thirty thousand pictures in there. Could one of them surprise us every once in a while?',
      test:'Eight photos in a row are almost the same picture of a knee.',
      fixes:['Group neighboring shots before drawing one','Roll the same die eight more times'],
      miss:'Another knee. This one’s slightly to the left.',
      reply:'A picture of our old kitchen came up. We had forgotten there was a window there.',
      patch:'A quiet video stops the music',choices:['Mute the song','Leave audio focus alone'],answer:1,
      comment:'Our song kept playing. It made the video ten times better.',route:'photo'},
    {id:'weboard',name:'We Board',client:'Bus stop',price:17,
      need:'I type on a bumpy road. Can my thumbs get a little help?',
      test:'A perfectly good surname keeps getting changed to “cabbage.”',
      fixes:['Freeze every word that looks unusual','Remember the word when I undo a correction'],correct:1,
      miss:'Now it politely accepts every spelling of cabbage, including all 14 of my typos.',
      reply:'Three stops, one thumb and the right name at the end of it.',
      patch:'A missing letter can’t be put back',choices:['Try one insertion as well as replacement','Raise the minimum word length'],answer:0,
      comment:'“Tomorow” is finally tomorrow. I’ll try “yesterday” in the morning.',route:'editor'},
    {id:'optimal',name:'Optimal',client:'Little loom',price:25,
      need:'A parent drew a rabbit on a napkin. How many threads do we need to make it a scarf?',
      test:'The loom changes width. Which part of the rabbit needs to stay the same?',
      fixes:['Keep the proportions as thread counts change','Keep exactly the same number of rows'],
      miss:'A very long rabbit is smiling at us. It’s probably a different species now.',
      reply:'The ears line up at the seam. Somebody has already asked for a second scarf.',
      patch:'The preview goes blank on the last row',choices:['Skip that row','Include the final row in the preview'],answer:1,
      comment:'Both ears made it through this time.',route:'workshop'},
    {id:'tabulate',name:'Tabulate',client:'Kitchen band',price:18,
      need:'The tune only exists when I tap it on my knee. Can I give it to the drummer?',
      test:'Three hits land at beats 0, 1 and 4. We’ve hidden the rests. How wide are the two gaps?',
      fixes:['Same width for both','The second gap is three times as wide'],correct:1,
      miss:'The drummer made it to the end of the bar two beats before the rest of us.',
      reply:'We made the kettle play the bass line. Please don’t fix this.',
      patch:'Replacing the sound also changes the rhythm',choices:['Keep onset times from the original','Space hits evenly'],answer:0,
      comment:'It’s my terrible timing again. Perfect.',route:'song'}
  ];
  const books=[
    ['Burn Math Class','One class invents a rule from the first four square numbers.',41,'math'],
    ['Sudocode','The computer club asks why a piece of paper can run a program.',30,'sudo'],
    ['We: The Nameless','A reader gets two copies so the margin notes can argue with each other.',35,'we']
  ];
  const offers=[
    {id:'ai',name:'All Hands AI',job:'Principal AI engineer',pay:910,days:3,length:3,
      pitch:'Our product is a meeting summarizer. We hold a 90-minute meeting each morning to compare its summary with our memories of yesterday’s meeting.',
      scope:'Tell us which meetings to remove.',note:'The bot canceled its own review. Good bot.'},
    {id:'fund',name:'Last Tick Capital',job:'Staff engineer · fintech',pay:740,days:2,length:4,
      pitch:'Overnight systems. All work is remote. The office clock is set to tomorrow so the numbers will be ready yesterday.',
      scope:'Deliver one reproducible end-of-day report.',note:'Two runs gave the same number. The desk went very quiet.'},
    {id:'director',name:'Direct Reports',job:'Director of one',pay:1120,days:4,length:2,
      pitch:'Lead a team of one. You will receive a second laptop on which to conduct your own performance reviews.',
      scope:'Build a working proof in two weeks.',note:'The prototype made the second laptop redundant.'},
    {id:'coop',name:'The Coop',job:'Part-time tools builder',pay:355,days:1,length:2,
      pitch:'We have five spreadsheets for four chickens. Someone tells us that could be as few as one.',
      scope:'One file. We’ll type in the eggs.',note:'We kept the file and all four chickens.'}
  ];
  const costs=570,bookBase=64,days=4;
  function employer(s){
    return window.FarmCompany?.active(s)?FarmCompany.offer:offers.find(o=>o.id===s.job?.id);
  }
  function init(s){
    s.week??=1;s.balance??=2050;s.used??=0;s.projects??={};s.books??=[];s.history??=[];
  }
  function summary(s){
    init(s);
    const job=employer(s);
    const pay=job?job.pay-(s.job.short?255:0):0;
    const busy=job?job.days-Number(s.job.short):0;
    const booksIn=bookBase+s.books.reduce((sum,i)=>sum+(books[i]?.[2]||0),0);
    const sales=projects.reduce((sum,p)=>sum+p.price*(s.projects[p.id]?.customers||0),0);
    const shift=window.FarmCompany?.summary(s)||{service:0,extraShift:0,equity:0};
    // The town license is recurring. A cover shift or a one-time sale
    // cannot by itself buy a lifetime of free Monday mornings.
    const products=booksIn+sales+shift.service;
    return {...shift,week:s.week,contract:job?.name||null,products,booksIn,sales,pay,busy,
      available:days-busy-s.used,net:products+pay+shift.extraShift+shift.equity-costs,costs,balance:s.balance,
      runway:products>=costs?null:Math.max(0,Math.floor(s.balance/(costs-products))),
      freeMorning:!!s.freeMorning};
  }
  function page(D,id,arg){
    const {s,btn,link,go,swap,back,render,save,event,travel}=D;
    const partner=FarmLife.role==='ramya'?'Jason':'Ramya';
    const q=summary(s),job=employer(s);
    const delivery=window.FarmCompany?.page(D,id,q,arg);
    if(delivery)return delivery;
    const status=()=>'<div class="dx-balance"><b>Week '+s.week+'</b><span>'+q.available+' of '+days+' mornings free</span></div>';
    const ledger=(k,n)=>'<div class="dx-line"><span>'+k+'</span><b>'+n+' g</b></div>';
    const courier=row=>(row.service?ledger('Town license',row.service):'')+
      (row.extraShift?ledger('Extra shift',row.extraShift):'')+(row.equity?ledger('Shares sold',row.equity):'');
    function spend(label,fn){
      if(q.available<1)return '<small>'+label+' takes a free morning.</small>'+btn('Calendar',()=>go('company'));
      return btn(label+' · 1 morning',()=>{s.used++;fn();save();render();},'action');
    }
    const links=()=>'<div class="dx-bar">'+btn('LD',()=>go('company'))+btn('Projects',()=>go('projects'))+btn('Forge',()=>go('forge'))+'</div>';
    const company=()=>{
      const body=status()+'<h3>LD · Jason &amp; Ramya</h3>'+
        '<div class="dx-slots">'+[0,1,2,3].map(i=>'<span class="'+(i<q.busy?'busy':i<q.busy+s.used?'solid':'')+'">'+(i<q.busy?'Client':i<q.busy+s.used?'Built':'Free')+'</span>').join('')+'</div>'+
        (job?'<p>'+job.name+' · '+s.job.left+' weeks left</p>':'')+
        (window.FarmCompany?.banner(D)||'')+
        ledger('Books',q.booksIn)+ledger('Products',q.sales)+ledger('Contract',q.pay)+courier(q)+
        ledger('Two salaries','−500')+ledger('Servers &amp; bills','−70')+
        '<div class="dx-total">'+ledger('Net this week',(q.net>0?'+':'')+q.net)+'</div>'+
        '<p>'+s.balance+' g saved. '+(q.runway===null?'Our work covers both of us.':q.runway+' full weeks without clients.')+'</p>'+
        (s.balance<0?'<p class="dx-warning">We owe '+(-s.balance)+' g. '+partner+' left a contract offer by the coffee.</p>':'')+
        '<div class="dx-bar">'+btn('Make things',()=>go('projects'),'action')+btn('Books',()=>go('royalties'))+
          btn(job?'Client':'Offers',()=>go('contracts'))+'</div>'+
        btn('Finish this week',()=>go('friday'),'wide')+
        (s.history.length?btn('Ledger',()=>go('ledger')):'')+(s.freeMorning?btn('That morning',()=>go('morning')):'');
      return {title:'Company',body};
    };
    function settle(){
      const left=s.job&&--s.job.left;
      const row={week:s.week,net:q.net,books:q.booksIn,sales:q.sales,job:job?.name,pay:q.pay};
      if(job&&!left)row.note=job.note;
      window.FarmCompany?.settle(s,row,event);
      if(job&&!left)delete s.job;
      s.balance+=q.net;s.history.unshift(row);s.history.length=Math.min(s.history.length,32);
      s.week++;s.used=0;
      if(!s.freeMorning&&!s.job&&q.products>=costs&&s.balance>=0){
        s.freeMorning=s.week;
        event('free-morning','The books and products paid both salaries. No meeting.');
        save();swap('morning');return;
      }
      save();swap('company');
    }
    if(id==='company')return company();
    if(id==='friday')return {title:'Friday',body:'<h3>Close week '+s.week+'?</h3>'+
      (window.FarmCompany?.friday(s)||'')+
      '<p>Next week starts with '+(s.balance+q.net)+' g. '+(q.available?'You’ll leave '+q.available+' unused mornings behind.':'The calendar is full.')+'</p>'+
      (s.job?.left===1?'<p>Last invoice for '+job.name+'.</p>':'')+
      '<small>Only the company calendar advances.</small><div class="dx-bar">'+btn('Keep working',back)+btn('Next week',settle,'action')+'</div>'};
    if(id==='ledger')return {title:'Ledger',body:s.history.map(row=>'<details><summary>Week '+row.week+' · '+row.net+' g</summary>'+
      ledger('Books',row.books)+ledger('Products',row.sales)+(row.job?ledger(row.job,row.pay):'')+courier(row)+ledger('Wages &amp; bills','−570')+
      (row.note?'<p>'+row.note+'</p>':'')+'</details>').join('')};
    if(id==='morning'&&s.freeMorning)return {title:'Monday',body:'<canvas id="dx-sun" width="146" height="78"></canvas>'+
      '<small>Week '+s.freeMorning+' · 8:59 AM</small><p>'+partner+' sets a cup down next to yours. Neither laptop is open.</p>'+
      '<p>9:00.</p><p>“Did we forget a meeting?”</p><p>There isn’t one.</p>'+
      (window.FarmCompany?btn('Wake up and walk downstairs',()=>go('stairs'),'wide'):'')+
      '<div class="dx-bar">'+btn('Sit a little longer',()=>{event('coffee-for-two','We stayed at the table until the coffee got cold.');swap('coffee');})+btn('Open the calendar',()=>swap('company'))+'</div>',
      ready:root=>D.scene(root.querySelector('canvas'),'sunrise')};
    if(id==='coffee')return {title:'9:17 AM',body:'<p>The kitchen is getting bright. You can hear somebody upstairs trying very hard to walk quietly.</p>'+
      '<p>“Do you want to work on the thing?”</p><p>“Which thing?”</p><p>“Exactly.”</p>'+travel('phone','Call home')+btn('Choose a project',()=>go('projects'))};
    if(id==='contracts'){
      const body=status()+(job?'<h3>'+job.name+'</h3><p>'+job.job+' · '+s.job.left+' weeks to go.</p><p>'+(s.job.short?job.scope:job.pitch)+'</p>'+
        ledger(q.busy+' client mornings a week',q.pay)+'<p>'+partner+' has circled the last day in blue pencil.</p>'+
        (window.FarmCompany?.referral(D,job)||'')+btn('Calendar',()=>go('company')):
        '<p>Both founders share four working mornings each week. Client work uses some of them until the last invoice.</p>'+
        offers.map(o=>link('<b>'+o.job+'</b><small>'+o.name+' · '+o.pay+' g/week</small>',()=>go('offer',o.id),'row')).join(''))+
        (window.FarmCompany?.banner(D)||'');
      return {title:'Contract offers',body};
    }
    if(id==='offer'){
      const o=offers.find(o=>o.id===arg);
      const contact=window.FarmCompany?.talent[o.id];
      const accept=short=>{
        const busy=o.days-Number(short);
        if(s.job||s.used+busy>days)return;
        s.job={id:o.id,short,left:o.length};
        save();event('desk-contract','We traded mornings for time to keep building.');swap('company');
      };
      const bid=short=>btn((short?'Offer a smaller job':'Accept')+' · '+(o.days-Number(short))+' mornings · '+(o.pay-(short?255:0))+' g/week',()=>accept(short),'wide');
      return {title:o.name,body:status()+'<h3>'+o.job+'</h3><p>'+o.pitch+'</p><p>Term · '+o.length+' weeks</p>'+
        (contact?'<details><summary>Ask '+contact[0]+' about a pair</summary><p>'+contact[2]+'</p><p>'+contact[1]+'</p></details>':'')+
        (s.job?'<p>Finish the current contract first.</p>':
          (o.days<=q.available?bid(false):'<p>The full job won’t fit this week.</p>')+
          (o.days>1&&o.days-1<=q.available?'<p>'+partner+'’s counteroffer</p><blockquote>'+o.scope+'</blockquote>'+bid(true):''))+
        btn('Pass for now',back)};
    }
    if(id==='royalties'){
      const shelf=books.map(([title,line,n,route],i)=>'<section><h3>'+title+'</h3><p>'+line+'</p>'+
        (s.books.includes(i)?'<small>Stocked · +'+n+' g/week</small>':spend('Stock · +'+n+' g/week',()=>{s.books.push(i);event('books-stocked','A store took a chance on our books.');}))+
        travel(route,'Read')+'</section>').join('');
      return {title:'Book orders',body:status()+ledger('Current royalties each week',q.booksIn)+shelf+links()};
    }
    if(id==='projects'){
      return {title:'Root Enterprise',body:status()+projects.map(p=>{
        const rec=s.projects[p.id],n=rec?.customers||0;
        return link('<b>'+p.name+'</b><small>'+(n?n+' customers · '+n*p.price+' g/week':rec?.stage?'Working copy':'First request from '+p.client)+'</small>',()=>go('project',p.id),'row');
      }).join('')+btn('LD calendar',()=>go('company'))+btn('Issues',()=>go('forge'))};
    }
    if(id==='project'||id==='patch'){
      const p=projects.find(p=>p.id===arg)||projects[0];
      const rec=s.projects[p.id]??={};
      if(id==='patch'){
        const task=rec.fixed?'<blockquote>'+p.comment+'</blockquote><small>Merged · one new customer</small>':
          !rec.fork?btn('Fork & inspect',()=>{rec.fork=true;save();render();},'action'):
          !rec.review?p.choices.map((choice,i)=>btn(choice,()=>{
            rec.attempt=i;rec.review=i===p.answer;if(!rec.review)rec.triedPatch=true;save();render();
          },'wide')).join('')+(rec.attempt!==undefined?'<p role="status">The reproducer still fails. Try the other change.</p>':''):
          '<pre>− '+p.choices[1-p.answer]+'\n+ '+p.choices[p.answer]+'</pre><p>Reproducer passed.</p>'+btn('Submit patch in game',()=>{
            rec.fixed=true;rec.customers=(rec.customers||0)+1;
            save();event('desk-merge','A maintainer tried my patch and wrote back.');render();
          },'action');
        return {title:p.name+' · #'+(projects.indexOf(p)+1),body:'<h3>'+p.patch+'</h3>'+task+
          '<div class="dx-bar">'+btn('Back to Forge',()=>swap('forge'))+btn('Project',()=>swap('project',p.id))+'</div>'};
      }
      const extras={optimal:FarmLife.get('wrap',false)?'The first bunny wrap is already at home.':'',ix:FarmLife.get('schoolOpen',false)?'The school has a desk ready for it.':''};
      const route=p.route==='workshop'?travel(p.route,'Visit workshop'):btn({recursive:'Run Ancestral',photo:'See the photo',song:'Hear the tune'}[p.route]||'Open '+p.route,()=>go(p.route));
      let body=status()+'<small>'+p.client+'</small><p>'+p.need+'</p>'+(extras[p.id]?'<p>'+extras[p.id]+'</p>':'');
      if(!rec.stage)body+=spend('Build a first copy',()=>rec.stage=1);
      else if(rec.stage===1)body+='<h3>Try it with a customer</h3><p>'+p.test+'</p>'+p.fixes.map((choice,i)=>
        btn(choice,()=>{if(i===(p.correct||0))rec.stage=2;else rec.tried=true;save();render();},'wide')).join('')+
        (rec.tried?'<p role="status">'+p.miss+'</p>':'');
      else if(rec.stage===2)body+='<p>The trial worked. Three customers want a copy.</p>'+spend('Ship it',()=>{
        rec.stage=3;rec.customers=(rec.customers||0)+3;
        event('shipped-'+p.id,'We shipped '+p.name+'. '+p.reply);
      });
      else{
        body+='<blockquote>'+p.reply+'</blockquote>'+ledger(rec.customers+' customers × '+p.price+' g',rec.customers*p.price);
        if(rec.stage<5)body+=spend(rec.stage===3?'Teach two customers':'Host three more',()=>{
          rec.customers+=rec.stage===3?2:3;rec.stage++;
        });else body+='<small>The group can teach newcomers now.</small>';
      }
      return {title:p.name,body:body+'<div class="dx-bar">'+route+btn(rec.fixed?'Merged patch':'Open issue',()=>go('patch',p.id))+'</div>'+links()};
    }
    if(id==='forge'){
      const old='<section><small>Last change · 2016</small><h3>one-afternoon / ruler</h3>'+
        '<p>Someone starred a program you thought only existed on your old laptop.</p>'+
        (s.starred?'<blockquote>I still use it to make the little marks on the edge of my music paper. It was exactly long enough.</blockquote>':
          btn('Ask what they use it for',()=>{s.starred=true;save();event('desk-star','Somebody still uses the little program from 2016.');render();}))+'</section>';
      return {title:'Forge',body:old+projects.map(p=>link('<b>'+p.name+'</b><small>'+(s.projects[p.id]?.fixed?'Merged · ':'Open · ')+p.patch+'</small>',()=>go('patch',p.id),'row')).join('')+links()};
    }
    return null;
  }
  return {projects,offers,summary,page};
})();
