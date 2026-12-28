/* The make-believe laptop. No mailbox, bookstore or browser is contacted.
 * Inbox entries are original fictional composites, not copies of correspondence. */
'use strict';
window.FarmLaptop=(()=>{
  const books=[
    {title:'We: The Nameless',subtitle:'Genesis',cover:'nameless',blurb:'An ancient book, a new translation, and an awful lot of margin notes.',detail:'The first volume of We: The Nameless. A fresh look at Genesis and the people who wrote it.'},
    {title:'Sudocode',subtitle:'From zero to one',cover:'sudocode',blurb:'What if we built the whole thing from nothing?',detail:'A book about computing, simplicity, and the rather peculiar relationship between Zero and One.'},
    {title:'Burn Math Class',subtitle:'Reinvent Mathematics for Yourself',cover:'math',blurb:'Mathematics without waiting for somebody to grant permission.',detail:'Invent the mathematics yourself, starting with problems that actually make sense.'}
  ];
  // Broad themes sampled across years of inbox traffic; every sender, subject,
  // and body below is invented. No real addresses, order IDs, codes or quotes.
  const mail=[
    ['Math reader','A very small calculus question','I tried to reinvent the derivative on Sunday. Six notebooks later I have reinvented the need for another notebook. Am I doing this correctly?'],
    ['Account Robot','Was this you? Again?','We detected a sign-in from a Linux computer, a suspiciously familiar Linux computer, and another Linux computer. Please confirm you are still the same person.'],
    ['Daniel-ish Academic','(no subject)','Imagine if the rate at which people invent absurd memes is itself governed by an evolutionary law. I refuse to do the regression.'],
    ['Book Rights Desk','One more signature (probably)','Good news! Your translation amendment is ready. We now need the signature confirming the signature on the confirmation of the amendment.'],
    ['Parcel Universe','Your book has arrived at a facility','Your package has reached the building where it was already located yesterday. We are pleased to announce this progress.'],
    ['Code Forge','[tiny-os] Re: print does not print','A reviewer has requested a test proving that the program does not deadlock when a test for deadlocks is also deadlocked.'],
    ['Subscription Goblin','Your subscription has renewed','Remember that free trial you started to do one very specific thing? Neither do we. See you next month.'],
    ['An old friend','You have to see this','No context. No explanation. A mysterious video of someone profoundly overthinking a lawn chair.'],
    ['Math reader','Can I invent sine without a circle?','I got halfway through your book, put it down, and started trying to invent trigonometry with a ruler. My roommate is concerned.'],
    ['Delivery Robot','Your order is almost almost there','We will notify you when it leaves the store, when it turns left, and when it approaches the concept of your front door.'],
    ['Code Forge','Repository transferred successfully','Your little project has moved to its fourth organization. The project itself is blissfully unaware.'],
    ['Coin Robot','Order status: status pending','One hypothetical coin has become a fraction of another hypothetical coin. A separate email will explain the first email.'],
    ['Account Robot','Your security review is nearly complete','To make your account easier to access, we have made it harder to access. This is a security feature.'],
    ['Publisher','A letter from a reader','Someone says they used to hate math and now they keep doing it for fun. Please exercise restraint in celebrating.'],
    ['Cloud Company','Scheduled maintenance notification','Our cloud will be briefly unavailable while we move a cloud to another cloud. Your cloud may experience cloudiness.'],
    ['Daniel-ish Academic','Re: (no subject)','Counterpoint: if the history of civilization is a sequence of increasingly elaborate ways to avoid doing dishes, we have reached its natural conclusion.'],
    ['Store Robot','We noticed you looked at a cable','People who looked at a cable also looked at forty-seven other cables. Here are all forty-seven.'],
    ['Game Store','Thank you for your digital purchase','Your imaginary farm has acquired another imaginary object. Please retain this imaginary receipt.'],
    ['Travel Bot','A getaway you cannot possibly fit in your calendar','We have selected a relaxing trip for the weekend you promised to finish three books, an operating system and twelve apps.'],
    ['Math reader','The chapter broke my brain (in a good way)','I tried to explain the difference between a definition and a discovery to my cat. The cat remains unconvinced.'],
    ['Code Forge','Build succeeded, then failed, then succeeded','All checks passed. One check has reported that all checks passed incorrectly.'],
    ['Marketing Robot','LAST CHANCE!','This is your final opportunity until the next email, which is scheduled to arrive in seven minutes.'],
    ['Account Robot','Another new login','Your account was accessed from a device called Laptop. Our investigation has narrowed the suspect down to someone with a laptop.'],
    ['Bookstore Bot','Someone followed your author page','Your fan club now contains at least one person who may or may not be you.']
  ];
  let read=new Set(),deleted=new Set(),mailboxKey='',session={tab:'site',book:0,message:null,query:''};
  const workRoles=new Set(['jason','ramya']);
  function loadMailbox(profile){
    mailboxKey='ancestral.pixel.mail.'+FarmDay.role(profile);
    try{const value=JSON.parse(localStorage.getItem(mailboxKey)||'{}');read=new Set(value.read||[]);deleted=new Set(value.deleted||[]);}catch{read=new Set();deleted=new Set();}
  }
  function storeMailbox(){try{localStorage.setItem(mailboxKey,JSON.stringify({read:[...read],deleted:[...deleted]}));}catch{}}
  function personal(profile){return workRoles.has(FarmDay.role(profile));}
  function site(){
    return '<div class="pixel-site"><div class="pixel-site-brand"><i></i> THE DYNAMIC LINKER</div><small>thedynamiclinker.com</small><h3>Build small. Think big.</h3><p>Books, software, and things made from scratch.</p><div class="pixel-books">'+books.map((b,i)=>'<button type="button" data-book="'+i+'"><span class="pixel-cover '+b.cover+'">'+esc(b.title)+'</span><strong>'+esc(b.title)+'</strong><small>Bookshop ›</small></button>').join('')+'</div></div>';
  }
  function shop(){
    const b=books[session.book];
    return '<div class="pixel-store"><div class="pixel-store-bar">amazon · little bookshop</div><button type="button" class="btn small" data-laptop-tab="site">‹ All books</button><div class="pixel-product"><div class="pixel-cover '+b.cover+'">'+esc(b.title)+'</div><div><h3>'+esc(b.title)+'</h3><p>'+esc(b.subtitle)+'</p><small>by Jason Wilkes</small><p>'+esc(b.blurb)+'</p></div></div><p>'+esc(b.detail)+'</p><button type="button" class="btn green" data-laptop-tab="site">Back to the library</button><small class="pixel-note">In-game book page · no purchases</small></div>';
  }
  function inbox(){
    if(session.message!==null){
      const i=session.message,m=mail[i];
      return '<div class="pixel-mail"><button type="button" class="btn small" data-mail-back>‹ Inbox</button><h3>'+esc(m[1])+'</h3><small>From: '+esc(m[0])+'</small><p class="pixel-letter">'+esc(m[2])+'</p><div class="actions"><button type="button" class="btn small" data-trash="'+i+'">Archive</button><button type="button" class="btn small" data-mail-back>Done</button></div></div>';
    }
    const query=session.query.toLowerCase().trim(),rows=mail.map((m,i)=>({m,i})).filter(({m,i})=>!deleted.has(i)&&(!query||m.join(' ').toLowerCase().includes(query)));
    return '<div class="pixel-mail"><div class="pixel-mail-head"><h3>Gmail</h3><button type="button" class="dx-home-link" data-laptop-desk="mail">All years</button><small>'+mail.filter((_,i)=>!read.has(i)&&!deleted.has(i)).length+' unread</small></div><label class="field"><span>Search mail</span><input id="pixel-mail-search" value="'+escAttr(session.query)+'" placeholder="Search fictional inbox"></label><div class="pixel-mail-rows">'+(rows.length?rows.map(({m,i})=>'<button type="button" data-mail="'+i+'" class="'+(read.has(i)?'read':'unread')+'"><span>'+esc(m[0])+'</span><strong>'+esc(m[1])+'</strong><small>'+esc(m[2])+'</small></button>').join(''):'<p>No messages.</p>')+'</div></div>';
  }
  function open(place,profile){
    const hasMail=personal(profile);
    if(hasMail)loadMailbox(profile);
    session={tab:hasMail?'site':'notes',book:0,message:null,query:''};
    const apps={career:FarmCareer.open(profile,render),friends:FarmFriends.open(profile)};
    const tabs=[...(hasMail?[['site','Web'],['mail','Gmail']]:[]),['notes','Notes'],['career','Career'],['friends','Friends']];
    function render(){
      const active=session.tab==='shop'?'site':session.tab;
      const buttons=tabs.map(([key,label])=>'<button type="button" class="'+(active===key?'active':'')+
        '" data-laptop-tab="'+key+'">'+label+'</button>').join('');
      const content=apps[active]?'<div class="laptop-app"></div>':session.tab==='site'?site():session.tab==='shop'?shop():session.tab==='mail'?inbox():
        '<div class="pixel-notes">'+area('notebook','Work notes',state.farm?.notebook||'','What are you working on?')+foot('Save notes')+'</div>';
      const home=FarmLife.get('age',3)===28?'<button type="button" class="dx-home-link" data-laptop-desk="old-home">Old home</button>':'';
      const html='<div class="pixel-laptop"><div class="pixel-laptop-top"><span class="pixel-led"></span>'+esc(place)+
        (home?'':' · plugged in')+'<button type="button" class="dx-home-link" data-laptop-desk="desktop">Desktop</button>'+home+'</div><div class="pixel-tabs">'+buttons+'</div>'+content+'</div>';
      showModal('Laptop','farm-laptop',html,values=>{
        if(session.tab!=='notes')return;
        FarmDay.saveNotebook(values.get('notebook'));
      });
      if(apps[active])apps[active](modal.querySelector('.laptop-app'));
      for(const b of modal.querySelectorAll('[data-laptop-desk]'))b.onclick=()=>FarmDesk.open(b.dataset.laptopDesk,render);
      for(const b of modal.querySelectorAll('[data-laptop-tab]'))b.onclick=()=>{session.tab=b.dataset.laptopTab;session.message=null;render();};
      for(const b of modal.querySelectorAll('[data-book]'))b.onclick=()=>{session.book=Number(b.dataset.book);session.tab='shop';render();};
      for(const b of modal.querySelectorAll('[data-mail]'))b.onclick=()=>{session.message=Number(b.dataset.mail);read.add(session.message);storeMailbox();render();};
      for(const b of modal.querySelectorAll('[data-mail-back]'))b.onclick=()=>{session.message=null;render();};
      for(const b of modal.querySelectorAll('[data-trash]'))b.onclick=()=>{deleted.add(Number(b.dataset.trash));storeMailbox();session.message=null;render();};
      const search=modal.querySelector('#pixel-mail-search');
      if(search)search.oninput=()=>{session.query=search.value;const pos=search.selectionStart;render();const next=modal.querySelector('#pixel-mail-search');next.focus();next.setSelectionRange(pos,pos);};
    }
    render();
  }
  return {open};
})();
