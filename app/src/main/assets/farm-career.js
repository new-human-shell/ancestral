/* Thrilled is an offline game. Posts, applause and junk mail stay on this device. */
'use strict';
window.FarmCareer=(()=>{
  const professionals=[
    ['Chad Sutter','Founder · Self-made since 23',2,
      'At 22 I had $6 in the bank.\n\nAt 23 I owned a 14-unit apartment building.\n\nWhat changed?\n\nMy dad put it in my name for tax reasons.\n\nFollow me for more on grit.'],
    ['Dawn Pritchard','Chief People Person',5,
      'Yesterday I offered a candidate $42,000 more than she asked for. She cried.\n\nThen we shook hands and she went back out to the lobby so we could get it from another angle.'],
    ['Keith Post','I help leaders lead other leaders',8,
      'I gave my intern the chance to pitch our biggest client.\n\nHe won the account.\n\nI haven’t told him yet. I wanted him to find out here.\n\nCongrats, Ian!'],
    ['Ian Bell','Intern · Open to work',7,
      'Thrilled to announce that after a competitive selection process I’ve been chosen to continue doing exactly what I did last summer.\n\nHuge thanks to Keith for telling me. Eventually.'],
    ['Priya Lake','Keynote speaker · Ask me about boundaries',11,
      'My team knows I won’t answer an email after 5.\n\nLast night at 11:40 I called each of them personally to remind them why.'],
    ['Glen Derby','Dad | Operator | Dad',6,
      'My daughter took her first steps today.\n\nShe fell. She got back up. She fell. She got back up.\n\nBy the fifth time I’d registered a domain and booked us a TEDx talk.'],
    ['Barb Sills','Building in public',13,
      'I got rejected by 76 employers. On the 77th try I hired myself.\n\nToday I put myself on a performance improvement plan.\n\nThat’s how seriously I take accountability.'],
    ['Dirk Lamont','Chairman · Family business',10,
      'It hurts when people say I handed my son the job.\n\nHe went through three rounds of interviews, just like everybody else. Only two were on the boat.'],
    ['Fran Park','Helping you find your why',15,
      'The cashier said, “You’re all set.”\n\nShe had no idea I’d been on the fence about launching my coaching practice for 18 months.\n\nSometimes the universe speaks through a grocery store employee named Pam.'],
    ['Chet Gill','Fractional visionary',3,
      'A lot of you asked for my morning routine.\n\nHere is the exact prompt I use to get a lot of you to ask for my morning routine.']
  ];
  const applause=[
    'Just handed everyone in the office a printout of this.',
    'I’m on my third read. Goosebumps every time.',
    'This is why I still pay for Premium.',
    'I’ve sat through $8,000 seminars that didn’t get this far.',
    'I woke my husband up to read him this.',
    'I’d like your permission to put this above the elevators.',
    'Our board just voted to adopt this as our mission statement.',
    'Finally. Someone with the courage to say it.',
    'I got halfway through and called my dad.',
    'We have an empty chair on the board. How’s Tuesday?'
  ];
  const spam=[
    ['Honors Department','You made the 30 Under 30!',
      'All ages welcome. To keep your spot, purchase the commemorative walnut plaque for $895. The plaque is mandatory. The walnut is extra.'],
    ['Jill at WarmLead','Re: Re: Re: our conversation',
      'We haven’t spoken yet. I put the Re’s there to get us over that awkward first step. Can I have 15 minutes to automate your personal touch?'],
    ['Summit Bureau','An invitation to keynote',
      'Our program directors loved your work in {{industry}}. We have an opening at 6:10 a.m. in the airport shuttle. Speaker packages start at $4,999.'],
    ['Cal · Executive Search','Fully remote opportunity',
      'After reviewing your profile line by line I think you’d be a perfect fit for our overnight forklift position. Must live within walking distance of the forklift.'],
    ['The Visibility Institute','You’ve been viewed by a CEO',
      'It was me. I’m the CEO. Upgrade to Gold to see what I thought.'],
    ['Ron from Podcast Rocket','Loved episode 84',
      'If you don’t yet have a podcast, this is an example of a message you could be getting. Book a call to launch yours.'],
    ['Marv · Growth','One last follow-up',
      'I promised this would be my last message, and I stand by that. Tomorrow you’ll be hearing from my colleague Steve.'],
    ['Steve · Growth','Marv said to reach out',
      'He mentioned you’re big on keeping your inbox clear. We sell a three-day course on that. I’ll send the syllabus in eight separate messages.']
  ];
  function open(profile,resume){
    const name=profile.name||'You',key='ancestral.pixel.career.'+JSON.stringify([profile.id,name]);
    let posts=[],read=new Set(),draft='',tab='feed';
    try{
      const saved=JSON.parse(localStorage.getItem(key));
      if(Array.isArray(saved?.posts))posts=saved.posts.filter(s=>typeof s==='string');
      if(Array.isArray(saved?.read))read=new Set(saved.read.filter(i=>Number.isInteger(i)&&i>=0&&i<spam.length));
    }catch{}
    function saveHere(){
      try{localStorage.setItem(key,JSON.stringify({posts,read:[...read]}));}
      catch{toast('Thrilled couldn’t save on this device.');}
    }
    const portrait=avatar(profile,'career-face');
    function post(body,index){
      const seed=Array.from(body.slice(0,60)).reduce((n,c)=>n+c.codePointAt(0),0);
      const replies=[0,3,7].map((offset,i)=>{
        const who=professionals[(seed+offset)%professionals.length][0];
        let line=applause[(seed+offset+2)%applause.length];
        if(!i&&!body.trim())line='The restraint it took to leave this blank. Wow.';
        else if(!i&&body.length<=32)line='“'+body+'” is going on our wall.';
        return '<p><b>'+esc(who)+'</b> '+esc(line)+'</p>';
      }).join('');
      return '<article class="career-own"><div class="career-by">'+portrait+'<b>'+esc(name)+'</b><button type="button" data-career-remove="'+index+'">Remove</button></div>'+
        '<p class="career-copy">'+(body.trim()?esc(body):'<i>(Silence.)</i>')+'</p>'+
        '<div class="career-praise" role="status">Everyone is very impressed.</div><div class="career-comments">'+replies+'</div></article>';
    }
    function feed(){
      const people=professionals.map(([person,title,id,body])=>
        '<article><div class="career-by"><img class="career-face" src="art/avatar'+id+'.png" alt=""><div><b>'+esc(person)+'</b><small>'+esc(title)+'</small></div></div>'+
        '<p class="career-copy">'+esc(body)+'</p></article>').join('');
      return '<div class="career-compose">'+portrait+'<textarea id="career-text" aria-label="Career update" rows="2" placeholder="Share a career milestone…" maxlength="4000"></textarea>'+
        '<button type="button" id="career-post">Post</button></div>'+posts.map(post).join('')+people;
    }
    function messages(){
      return spam.map(([sender,subject,body],i)=>'<details data-career-spam="'+i+'" class="'+(read.has(i)?'read':'')+'">'+
        '<summary><small>'+esc(sender)+'</small><b>'+esc(subject)+'</b></summary><p>'+esc(body)+'</p></details>').join('');
    }
    function jobs(){
      const q=FarmDesk.summary();
      const current=q.contract?'You’re working with '+q.contract+'.':'You have '+q.available+' mornings left this week.';
      const rows=FarmDeskWork.offers.map(o=>{
        const [who,ask,reply]=FarmCompany.talent[o.id];
        return '<details><summary><small>'+who+' · '+o.name+' · '+o.pay+' g/week</small><b>'+o.job+'</b></summary>'+
          '<p>'+ask+'</p><p>'+reply+'</p></details>';
      }).join('');
      return '<div class="career-hiring"><article><small>Jason &amp; Ramya · LD</small><p>'+current+'</p>'+
        '<button type="button" data-hiring="contracts">'+(q.contract?'Visit client':'Compare offers')+'</button></article>'+
        '<article><small>Mira · Back by Morning</small><b>Two founding engineers</b>'+
        '<p>Six weeks. Two vans. The entire company. Can you both start this morning?</p>'+
        '<button type="button" data-hiring="night-dispatch">'+(FarmLife.get('desk',{}).night?'Open dispatch':'Talk to Mira')+'</button></article>'+rows+'</div>';
    }
    return function mount(root){
      function render(){
        root.innerHTML='<section class="career-app" aria-label="Thrilled career network"><div class="career-mast"><strong>Thrilled</strong><small>Career network</small></div>'+
          '<div class="career-nav"><button type="button" data-career-tab="feed" aria-pressed="'+(tab==='feed')+'">Feed</button>'+
          '<button type="button" data-career-tab="messages" aria-pressed="'+(tab==='messages')+'">Messages <span class="career-count"></span></button>'+
          (window.FarmCompany?'<button type="button" data-career-tab="jobs" aria-pressed="'+(tab==='jobs')+'">Jobs</button>':'')+'</div>'+
          '<div class="career-scroll">'+(tab==='messages'?messages():tab==='jobs'?jobs():feed())+'</div></section>';
        const updateCount=()=>{root.querySelector('.career-count').textContent=spam.length-read.size||'';};
        updateCount();
        const tabs=root.visitedTabs??=[];
        root.previousTab=()=>{if(!tabs.length)return false;tab=tabs.pop();render();return true;};
        for(const b of root.querySelectorAll('[data-career-tab]'))b.onclick=()=>{
          if(tab===b.dataset.careerTab)return;
          tabs.push(tab);if(tabs.length>48)tabs.shift();
          tab=b.dataset.careerTab;render();
        };
        if(tab==='jobs'){
          for(const b of root.querySelectorAll('[data-hiring]'))b.onclick=()=>FarmDesk.open(b.dataset.hiring,resume||(()=>FarmLife.open('laptop')));
          return;
        }
        if(tab==='messages'){
          for(const d of root.querySelectorAll('[data-career-spam]'))d.ontoggle=()=>{
            if(!d.open||d.classList.contains('read'))return;
            read.add(Number(d.dataset.careerSpam));d.classList.add('read');updateCount();saveHere();
          };
          return;
        }
        const input=root.querySelector('#career-text');
        input.value=draft;
        input.oninput=()=>{draft=input.value;};
        root.querySelector('#career-post').onclick=()=>{
          posts.unshift(input.value);draft='';saveHere();render();
        };
        for(const b of root.querySelectorAll('[data-career-remove]'))b.onclick=()=>{
          posts.splice(Number(b.dataset.careerRemove),1);saveHere();render();
        };
      }
      render();
    };
  }
  return {open};
})();
