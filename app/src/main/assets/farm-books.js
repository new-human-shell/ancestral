/* The reading room. All page turns, guesses and marks belong to the current player.
   A book has a page number and local puzzle pieces. Turning a page never changes
   the farm clock. A few finished objects can live outside the book. */
'use strict';
window.FarmBooks=(()=>{
  const titles={library:'The reading room',fold:'Axiom S',axiomT:'Axiom T',math:'Burn Math Class',sudo:'Sudocode',we:'We · Two accounts',samuel:'Samuel · Who killed Goliath?',
    radical:'Radicalize',writing:'A history of writing',school:'New Human School',workshop:'The weaving room',worth:'What a Day Is Worth'};
  const shelf=[
    ['math','Carry Mathematics across a gap.'],['sudo','Wake a world with two keys.'],
    ['abraham','Walk to Egypt with Sarah and a very loud cloud.'],['we','Compare two accounts of the flood.'],['radical','Make tea before the last star goes out.'],
    ['writing','Get a message past the end of a voice.'],
    ['school','Help the neighbors build a school.'],['workshop','Draw a pattern and work the loom.'],
    ['worth','The Evolutionary Psychology of Stardew Valley']
  ];
  // Group destinations, leaving the actual compass, keys and drawing tools
  // within reach on every turn. These are the book's own bound buttons.
  function browse(root,id){
    const {arrange,group}=FarmPage;
    const shelf=root.querySelector('.bk-shelf'),map=root.querySelector('.fold-leaves'),choices=root.querySelector('.bk-choices');
    const box=shelf||map||choices;
    if(!box||(!shelf&&!map&&(id==='fold'||box.childElementCount<=4)))return;
    const buttons=new Set(root.querySelectorAll('.bk-foldout,.bk-shelf>button,.fold-leaves>button,.bk-choices>button'));
    const take=pattern=>[...buttons].filter(b=>pattern.test(b.dataset.bk)&&buttons.delete(b));
    if(shelf){
      arrange(shelf,[
        ...take(/^to-axiomT$/),...take(/^to-fold$/),
        group('Numbers & machines',[...take(/^to-(math|sudo|terrible)$/),group('School & workshop',take(/^to-(school|workshop)$/))],'Burn Math Class · Sudocode · School & workshop'),
        group('Stories & signs',[...take(/^to-worth$/),...take(/^to-(abraham|we)$/),group('Writing & Radicalize',take(/^to-(radical|writing)$/))],'We · Radicalize · Writing · What a Day Is Worth'),
        ...buttons
      ]);
      return;
    }
    if(map){
      arrange(map,[
        group('West shore',take(/^(isle-math|isle-sudo|sea|post)$/),'Wind ferry · A bell for One'),
        group('East shore',take(/^(isle-we|isle-radical|isle-writing|pane)$/),'Seven Wells · The east window · Before there was a B'),
        ...buttons
      ]);
      choices?.remove();
      return;
    }
    const tools=take(/^(north|east|south|west|swap|neg-x|neg-y)$|^(pair|heb|han|wedge|place|example|boot)-/);
    if(tools.length){
      const pad=document.createElement('div');
      pad.className='bk-choices bk-tools';
      box.before(pad);pad.append(...tools);
    }
    const paths=take(/^to-|^(room|return)$/);
    const rows=[];
    if(id==='school')rows.push(group('Meet the teachers',take(/^(jason|mei|ramya|mark)$/),'Jason · Mei · Ramya · Mark'));
    if(id==='workshop')rows.push(group('Choose a pattern',take(/^(rabbit|plain|duet)$/)));
    if(id==='sudo')rows.push(group('Compiler tests',take(/^(gcc|fixed|vla)$/)),
      group('Bash notebook',take(/^(bash|matched|missed)$/)));
    if(id==='radical')rows.push(group('Let time pass',take(/^(wait|dawn)$/)));
    if(id==='we')rows.push(group('Write a name',take(/^(david|elhanan)$/)));
    arrange(box,[...rows,...buttons,group(id==='school'?'Around the school':'Other paths',paths)]);
  }
  function open(start='library'){
    if(start==='worth')return FarmDayWorth.open();
    if(start==='abraham')return FarmAbraham.open();
    let id=Object.hasOwn(titles,start)?start:'library',notice='',previous='',leaving=false;
    const books=FarmLife.get('books',{}),name=FarmLife.profile?.name||'Reader';
    function save(){FarmLife.set('books',books);}
    function go(to){
      notice='';save();
      if(to==='worth'){leaving=true;return FarmDayWorth.open();}
      if(to==='abraham'){leaving=true;return FarmAbraham.open(()=>open('library'));}
      if(Object.hasOwn(titles,to))id=to;
      else {leaving=true;FarmLife.open(to);}
    }
    function render(){
      const s=books[id]??={page:0};
      const view=id+'-'+s.page+'-'+(s.lesson||'')+'-'+(s.leaf||'');
      const actions=new Map(),buttons=[],body=[],top=modal.scrollTop;
      let scene='',picture=null,chapter='',text='',hint='',mount;
      function bind(key,fn){
        actions.set(key,fn);
        return 'type="button" data-bk="'+esc(key)+'"';
      }
      function action(key,label,fn,primary=false){
        buttons.push('<button '+bind(key,fn)+(primary?' class="bk-main"':'')+'>'+esc(label)+'</button>');
      }
      function sceneAt(label,story,kind,options={}){
        chapter=label;text=story;scene=kind;picture=options;
      }
      function say(line){notice=line;}
      function add(html){body.push(html);}
      function path(to,label=titles[to]){action('to-'+to,label,()=>go(to));}
      function next(){s.page++;}
      function finish(caption){
        s.done=true;
        FarmLife.event('book-'+id,caption);
      }
      function input(field,placeholder,max=80,submit=''){
        add('<input data-next="'+submit+'" data-bk-field="'+field+'" aria-label="'+esc(placeholder)+'" maxlength="'+max+'" placeholder="'+esc(placeholder)+'" value="'+esc(s[field]||'')+'">');
      }
      const c={s,books,name,go,scene:sceneAt,action,bind,say,add,input,path,next,finish,save,
        hint:line=>{hint=line;},mount:fn=>{mount=fn;},
        note:line=>add('<p class="bk-note">'+esc(line)+'</p>'),
        terminal:line=>add('<pre class="bk-term">'+esc(line)+'</pre>'),
        found:key=>FarmLife.get('discoveries',[]).includes(key),
        replay:label=>action('again',label||'Read again',()=>{books[id]={page:0,done:true};notice='';})};
      if(id==='library'){
        sceneAt('','',id,{done:shelf.map(([k])=>!!books[k]?.done)});
        const fold=books.fold;
        add('<button class="bk-foldout bt-invite" '+bind('to-axiomT',()=>go('axiomT'))+'>'+
          '<span aria-hidden="true">∞</span><span><b>Axiom T</b><small>'+
          (books.axiomT?.page?'Return to the Beweis Bar.':'The Two Clouds · A bow tie at the Beweis Bar.')+
          '</small></span><i>›</i></button>');
        add('<button class="bk-foldout" '+bind('to-fold',()=>go('fold'))+'>'+
            '<span aria-hidden="true">✧</span><span><b>Axiom S</b><small>'+
            (fold?.complete?'Visit the house you made in the Void.':fold?.accepted?'Unfold your map of the Void.':'Build a home for Mathematics from Burn Math Class.')+
            '</small></span><i>›</i></button>');
        add('<div class="bk-shelf">'+shelf.map(([k,caption],i)=>{
          const seen=books[k],flag=seen?.done?'Read':seen?'Resume':'';
          return '<button '+bind('to-'+k,()=>go(k))+'><i class="bk-spine spine-'+i+'"></i>'+
            '<span><b>'+esc(k==='abraham'?'We · The Nameless':titles[k])+'</b><small>'+esc(caption)+'</small></span>'+
            (flag?'<em>'+flag+'</em>':'')+'</button>';
        }).join('')+'<button '+bind('to-terrible',()=>go('terrible'))+'><i class="bk-spine spine-3"></i><span><b>Terrible Trivia</b><small>Try to stump the faceless host.</small></span></button></div>');
      }else if(id==='fold')FarmChapters.read(c);
      else if(id==='axiomT')FarmAxiomT.read(c);
      else if(id==='school'||id==='workshop')FarmBookSchool[id](c);
      else{
        FarmBookWorlds[id](c);
        if(id==='radical')path('paw-arrive','Doctor’s Other Morning');
        if(id==='math'){path('axiomT','Axiom T · The Beweis Bar');path('measure-arrive','The Night School of Measurement');}
        if(id==='writing')path('hill-arrive','The Hill That Calls Back');
        if(id==='we')path('river-arrive','Walk into the Lower River');
        if(s.done)path('fold',books.fold?.accepted?'Unfold the map':'A folded map in the spine');
      }
      const folded=scene==='fold';
      const mapButton=folded&&s.leaf?'<button '+bind('atlas',()=>{s.leaf='';s.page=0;})+'>↶ Map</button>':'';
      const html='<section class="bk bk-'+id+'" data-book="'+id+'" data-page="'+s.page+'">'+
        (id==='library'?'':'<div class="bk-strip"><button '+bind('shelf',()=>go('library'))+'>‹ Shelf</button>'+mapButton+'<b>'+esc(chapter)+'</b></div>')+
        (scene?'<canvas class="bk-scene" width="'+(folded?176:160)+'" height="'+(folded?104:70)+'" role="img" aria-label="'+esc(picture.alt||chapter||'An open book beside a window')+'"></canvas>':'')+
        (text?'<p class="bk-story">'+esc(text)+'</p>':'')+body.join('')+
        (notice?'<p role="status" class="bk-status">'+esc(notice)+'</p>':'')+
        (buttons.length?'<div class="bk-choices">'+buttons.join('')+'</div>':'')+
        (hint?'<details class="bk-help"><summary>Notes &amp; hints</summary><p>'+esc(hint)+'</p></details>':'')+'</section>';
      showModal(esc(titles[id]),'farm-books',html,()=>{});
      const root=modal.querySelector('.bk');
      const displayed=id;
      root.closest('form').addEventListener('farm-resume',()=>{
        id=displayed;previous=view;leaving=false;
      });
      browse(root,id);
      root.querySelector('.bk-help')?.addEventListener('toggle',e=>{
        if(e.target.open)e.target.scrollIntoView({block:'nearest'});
      });
      modal.scrollTop=previous===view?top:0;
      previous=view;
      function perform(key){
        const fn=actions.get(key);
        if(!fn||!root.isConnected)return;
        const keepFocus=root.contains(document.activeElement)&&document.activeElement.tagName==='BUTTON';
        notice='';fn();save();
        if(leaving)return;
        render();
        if(keepFocus&&modal.matches('[data-kind=farm-books]')){
          const dest=modal.querySelector('[data-bk="'+key+'"]:not([data-way-hidden])')||
            modal.querySelector(':is(.bk-choices,.fold-leaves,.bk-shelf)>button:not([data-way-hidden])');
          dest?.focus({preventScroll:true});
        }
      }
      root.onclick=e=>{const b=e.target.closest('button[data-bk]');if(b)perform(b.dataset.bk);};
      root.oninput=e=>{const k=e.target.dataset.bkField;if(k){s[k]=e.target.value;save();}};
      root.onkeydown=e=>{
        if(e.isComposing)return;
        if(e.target.matches('input,textarea')){
          if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();if(e.target.dataset.next)perform(e.target.dataset.next);else root.querySelector('.bk-main')?.click();}
          return;
        }
        const a=Array.from(root.querySelectorAll('button:not([disabled]),summary')).filter(el=>el.getClientRects().length);
        if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){
          e.preventDefault();const dir=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;
          a[(a.indexOf(document.activeElement)+dir+a.length)%a.length]?.focus();
        }
        if(e.key>='1'&&e.key<='9'&&!e.metaKey&&!e.ctrlKey&&!e.altKey)a.filter(el=>el.matches(':is(.bk-choices,.fold-leaves,.bk-shelf)>button'))[Number(e.key)-1]?.click();
      };
      const canvas=root.querySelector('.bk-scene');
      if(canvas){
        const draw=()=>{
          const frame=Math.floor(performance.now()/170);
          if(folded)FarmChapterArt.draw(canvas,picture,frame);
          else FarmBookArt.draw(canvas,scene,picture,frame);
        };
        draw();
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
          const tick=()=>{
            if(!canvas.isConnected||!modal.open)return;
            if(!document.hidden)draw();
            setTimeout(tick,170);
          };
          setTimeout(tick,170);
        }
      }
      if(mount)mount(root,perform);
    }
    render();
  }
  return {open};
})();
