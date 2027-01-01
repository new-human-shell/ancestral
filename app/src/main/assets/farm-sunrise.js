/* Two pages, one character. Everything in this archive is part of the
   cartridge. It has no account, contact, message or invitation state. */
'use strict';
window.FarmSunrise=(()=>{
  const id='jason-2017',months=['January','February','March','April','May','June','July','August'];
  // January 4 is the initial print. After totality the date returns to
  // January 14. Each card carries its own position and translation.
  const dates=[[1,4],[1,14],[2,22],[3,15],[3,22],[4,11],[5,22],[6,23],[7,4],[8,21]];
  const label=k=>months[dates[k][0]-1]+' '+dates[k][1]+', 2017?';
  const old='Monday, August 21, 2017',sunrise='Sunrise, 0x00 P.A.';
  const articles={
    friday:['Good Friday','Christian calendar',
      'Good Friday is when Christians remember the crucifixion and death of Jesus. It falls on the Friday before Easter Sunday.',
      'In the Gospel accounts, his friends bury him before sunset. Then they wait.',['easter','resurrection','moon']],
    easter:['Easter Sunday','Christian calendar',
      'On Easter Sunday, Christians celebrate the resurrection of Jesus. In the Gospels, women go to the tomb early in the morning and find it empty.',
      'An egg looks a lot like a sealed tomb. In spring, sometimes the first clue to what’s inside is a little tap.',['friday','resurrection']],
    resurrection:['Resurrection of Jesus','Christian belief',
      'Christians believe that Jesus rose from the dead on the third day. Counting Friday as the first day gives you Sunday.',
      'A tomb can be empty for a lot of reasons. The story goes on to tell of friends who met him again. In one account they recognize him as he breaks bread.',['friday','easter']],
    // NASA GSFC, LE0033Apr03P. Astronomical dates do not date the
    // Crucifixion or explain the daytime darkness in the Gospel accounts.
    moon:['The eclipse of AD 33','Astronomy · April 3',
      'NASA’s calculations show a partial lunar eclipse on April 3, AD 33. Part of the Moon passed through Earth’s shadow.',
      'Some scholars propose that Friday as the date of the Crucifixion. The date is disputed. A lunar eclipse could darken the Moon, but it couldn’t darken the midday Sun.',
      ['friday','sun']],
    sun:['Solar eclipse of August 21, 2017','Astronomy · August 21, 2017',
      'For the first time since 1918, the Moon’s shadow crossed the United States from the Pacific coast to the Atlantic. The path of totality ran from Oregon to South Carolina.',
      'At least a partial eclipse was visible from every state. Inside that narrow path, the Moon covered the Sun’s bright disk and its faint outer atmosphere came into view.',
      ['moon']]
  };
  function node(root,tag,cls,words){
    const el=document.createElement(tag);el.className=cls;
    if(words!=null)el.textContent=words;
    root.append(el);return el;
  }
  function button(root,cls,words,action){
    const b=node(root,'button',cls,words);b.type='button';b.onclick=action;return b;
  }
  function art(root,key,w=32,h=w){
    const c=node(root,'canvas','folio-art');c.width=w;c.height=h;
    FarmOldPortraits.draw(c,key);return c;
  }
  let skull;
  function image(){
    if(!skull){
      const c=document.createElement('canvas');c.width=c.height=48;
      FarmOldPortraits.draw(c,'skeleton');skull=c.toDataURL();
    }
    return '<img alt="" src="'+skull+'">';
  }
  function banner(c){
    const {r,e,line}=FarmPlacesArt.kit(c);
    const bands=['#121225','#211f40','#31305b','#4c4676','#835782','#c47b83','#eba477','#ffda8f'];
    bands.forEach((color,i)=>r(0,i*6,174,10,color));
    for(let i=0;i<84;i++)r((i*29+i*i*17)%173,(i*43)%31,1,1,i%3?'#7c7197':'#fceac7');
    for(const [size,color] of [[23,'#ffdeb016'],[19,'#ffebb01e'],[15,'#ffd590'],[14,'#fff9d3'],[12,'#16172e']])e(123,23,size,size,color);
    for(const [x,y] of [[77,17],[159,13],[111,31],[40,10]]){
      r(x-2,y,5,1,'#fff2d6');r(x,y-2,1,5,'#fff2d6');
    }
    for(let x=0;x<174;x+=2){
      const y=44+Math.round(2*Math.sin(x*.11)+Math.sin(x*.04));r(x,y,2,54-y,'#14152c');
    }
    for(let x=7;x<=174;x+=18){
      const y=31+x%10;
      line(x,46,x,y,'#14152c',2);line(x,y+3,x+2,y-1,'#14152c');
      for(let k=0;k<6;k++)line(x,y,x+Math.round(Math.cos(k)*7),y+Math.round(Math.sin(k)*4),'#14152c',2);
    }
  }
  function calendar(root,caption=sunrise,real=old){
    const b=button(root,'folio-calendar',caption,()=>{
      const civil=b.getAttribute('aria-pressed')!=='true';
      b.setAttribute('aria-pressed',String(civil));
      b.textContent=civil?real+' (old calendar)':caption;
    });
    b.setAttribute('aria-pressed','false');b.dataset.calendar='';return b;
  }
  // This switch is local to the page. The story's clock never moves.
  function current(root){
    const s=node(root,'div','folio-current');
    const a=button(s,'folio-prev','',()=>{});a.dataset.person=id;
    a.innerHTML=image()+'<span>Previous profile · 2017</span><i aria-hidden="true">›</i>';
    const h=node(s,'div','folio-start','Joined at ');
    calendar(h);
    (root.querySelector('.faces-intro')||root.querySelector('.faces-banner')).after(s);
  }
  function encyclopedia(shell,article){
    let box,origin,from,trail=[];
    const nav=shell.querySelector('nav'),previous=nav.querySelector('[data-faces-back]');
    const done=()=>{
      if(!box)return;
      box.remove();box=null;article.hidden=false;
      previous.textContent='‹ Back';shell.scrollTop=from;
      origin.focus({preventScroll:true});
    };
    function draw(key){
      const [title,rubric,a,b,links]=articles[key];
      box.replaceChildren();
      const top=node(box,'div','folio-index');
      node(top,'span','', 'W   /   Pocket encyclopedia');
      button(top,'','Back to post',done);
      const header=node(box,'div','folio-heading');
      art(header,key);node(header,'h3','',title);
      node(box,'small','',rubric);
      node(box,'p','',a);node(box,'p','',b);
      if(key==='sun'){
        const full=node(box,'a','','Read on Wikipedia ↗');
        full.href='https://en.wikipedia.org/wiki/Solar_eclipse_of_August_21,_2017';
        full.target='_blank';full.rel='noopener noreferrer';
        if(window.AncestralGPT?.openEclipse)full.onclick=e=>{
          e.preventDefault();AncestralGPT.openEclipse();
        };
      }
      node(box,'h4','','See also');
      for(const k of links){
        const row=button(box,'folio-ref','',()=>{trail.push(k);draw(k);});
        art(row,k);node(row,'span','',articles[k][0]);row.dataset.entry=k;
      }
      box.dataset.entry=key;shell.scrollTop=0;box.focus({preventScroll:true});
    }
    // Keep the original card in place while a reference is open.
    previous.addEventListener('click',e=>{
      if(!box)return;
      e.stopImmediatePropagation();e.preventDefault();trail.pop();
      if(trail.length)draw(trail.at(-1));else done();
    },true);
    return (parent,text,key)=>{
      const b=button(parent,'folio-link',text,()=>{
        from=shell.scrollTop;origin=b;trail=[key];article.hidden=true;
        box=node(shell,'div','folio-wiki');box.tabIndex=-1;draw(key);
      });
      b.dataset.wiki=key;return b;
    };
  }
  function card(list){
    const item=node(list,'div','folio-post');
    const bar=node(item,'div','folio-bar');
    const pic=node(bar,'div','folio-avatar');pic.innerHTML=image();
    const by=node(bar,'div','folio-by');node(by,'strong','','Jason Wilkes');
    return {item,bar,by};
  }
  function post(list,pair,i,jump){
    const {item,bar,by}=card(list);
    let at=Math.floor(i*9/50),translated=false,stop;
    item.dataset.post=i;
    const stamp=button(by,'folio-date',label(at),()=>{
      stop?.();stop=null;at=at===dates.length-1?1:at+1;
      stamp.textContent=label(at);
      show();
    });
    stamp.dataset.cycle='';
    const ai=button(bar,'folio-translate','Translate with AI',()=>{
      translated=!translated;
      ai.textContent=translated?'Show original':'Translate with AI';
      ai.setAttribute('aria-pressed',String(translated));
      if(at===dates.length-1){stop?.();stop=null;at=1;stamp.textContent=label(at);}
      show();
    });
    ai.setAttribute('aria-pressed','false');
    const words=node(item,'div','faces-script',pair[0]);words.dir='ltr';
    function show(){
      words.textContent=pair[translated?1:0];words.classList.toggle('plain',translated);
      if(at===dates.length-1){
        stop=FarmTotality.start(words);
        jump(item);
      }
    }
  }
  // Both shares are readable offline. Only a deliberate tap loads a recording.
  function preview(control,file,alt,site,title,description){
    control.className='folio-preview';
    const image=node(control,'img','');
    image.alt=alt;image.src='art/'+file+'.webp';
    const copy=node(control,'span','folio-caption');
    node(copy,'small','',site);
    node(copy,'strong','',title);
    node(copy,'span','',description);
  }
  function song(shell,article,origin){
    const from=shell.scrollTop,previous=shell.querySelector('[data-faces-back]');
    article.hidden=true;
    const pane=node(shell,'section','mix-record folio-player');
    pane.innerHTML='<div class="mix-stage"></div><h3></h3><p></p>'+
      '<a target="_blank" rel="noopener">Open YouTube ↗</a>'+
      '<button type="button" class="mix-stop">Back to post</button>';
    shell.scrollTop=0;
    const close=FarmRecords.play(shell,{
      title:'I’m Alive',where:'Sia · This Is Acting',source:'-xJrcWtM6jQ',start:0
    },()=>{
      previous.removeEventListener('click',back,true);
      if(!pane.isConnected)return;
      pane.remove();article.hidden=false;shell.scrollTop=from;
      origin.focus({preventScroll:true});
    });
    function back(e){e.stopImmediatePropagation();e.preventDefault();close();}
    previous.addEventListener('click',back,true);
    previous.focus({preventScroll:true});
  }
  function lastWeek(list,link,shell,article){
    function entry(n,day){
      const {item,by}=card(list);
      item.dataset.august=n;
      if(day)node(by,'small','',day+', August '+n+', 2017');
      else calendar(by);
      return item;
    }
    const th=entry(17,'Thursday');
    node(th,'h4','folio-title','Taking over the cosmos');
    const lines=[
      ['Get in trouble on a Friday.','friday'],['Say it was a good one.','friday'],
      ['Go away until Sunday.','easter'],['Say something about eggs.','easter'],
      ['P.S. I’m alive.','resurrection'],
      ['Next day, generational eclipse.','moon'],['Got it.','sun']
    ];
    const ol=node(th,'ol','folio-plan'),notes=new Map();
    for(const [text,key] of lines){
      if(!notes.has(key))notes.set(key,notes.size+1);
      // Keep the footnote with the last word on narrow phones.
      const split=text.lastIndexOf(' ')+1;
      const li=node(ol,'li','',text.slice(0,split));
      const tail=node(li,'span','folio-tail',text.slice(split));
      const ref=link(node(tail,'sup',''),'['+notes.get(key)+']',key);
      ref.setAttribute('aria-label',ref.textContent+' '+articles[key][0]);
    }
    const fri=entry(18,'Friday');
    node(fri,'p','folio-text','As far as Fridays are concerned, today was a good one.');
    for(const [friend,text] of [['Jarrod','Dude, I heard you got fired today. Are you okay?'],
      ['Avery','I’m outside. You want to walk?'],['Debbie','I have your keys. And half your sandwich.']]){
      const reply=node(fri,'div','folio-reply');
      node(reply,'strong','',friend);node(reply,'span','',text);
    }
    const sun=entry(20,'Sunday');
    node(sun,'p','folio-text','Sia’s a good egg.');
    const clip=button(sun,'','',()=>song(shell,article,clip));
    preview(clip,'sunrise-alive','A black bob and rainbow tears.','YouTube','I’m Alive','Sia · This Is Acting');
    const mon=entry(21);
    preview(link(mon,'','sun'),'sunrise-eclipse','The solar corona above a darkened valley.',
      'en.wikipedia.org','Solar eclipse of August 21, 2017',
      'The Moon’s shadow crossed the United States from Oregon to South Carolina.');
    return th;
  }
  function mount(shell,article){
    const canvas=article.querySelector('canvas');banner(canvas);
    const head=article.querySelector('.faces-banner');
    node(head,'p','folio-status','I’m fucking dead.');
    const next=button(head,'folio-next','Continued on new profile ›',()=>{});next.dataset.person='jason';
    const index=node(article,'div','folio-contents');
    const heading=node(index,'div','folio-order');
    node(heading,'h4','','Posts · 2017');
    const sort=node(heading,'select','');
    sort.setAttribute('aria-label','Post order');
    sort.add(new Option('Newest first','newest'));
    sort.add(new Option('Oldest first','oldest'));
    const menu=node(index,'div','folio-shortcuts');
    const feed=node(article,'div','folio-feed');
    const link=encyclopedia(shell,article);
    const jump=el=>{
      const target=el.getBoundingClientRect(),box=shell.getBoundingClientRect();
      shell.scrollTop+=target.top-box.top-shell.querySelector('nav').offsetHeight-5;
    };
    // Dates belong to the post, not its position on screen. Move the same
    // cards so the calendar, translations and eclipse keep their state.
    [...FarmPalimpsest].reverse().forEach((pair,i)=>post(feed,pair,i,jump));
    const august=lastWeek(feed,link,shell,article);
    const chronological=[...feed.children],eclipse=chronological.at(-1);
    const order=()=>feed.replaceChildren(...(sort.value==='newest'?[...chronological].reverse():chronological));
    sort.onchange=order;
    order();
    button(menu,'','First post',()=>jump(chronological[0]));
    button(menu,'','August 17–21',()=>jump(sort.value==='newest'?eclipse:august));
    node(index,'small','','Tap a date with a question mark. Keep going.');
    const end=node(article,'div','folio-shortcuts');
    button(end,'','Back to top',()=>jump(index));
    button(end,'','New profile ›',()=>{}).dataset.person='jason';
  }
  return {id,image,current,mount};
})();

