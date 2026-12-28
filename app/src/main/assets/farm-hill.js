/* The Hill That Calls Back. Every sign in an interactive option is
   rendered from the same matrix used by the press and the reader. */
'use strict';
window.FarmHillScript=(()=>{
  const S=FarmHill,G=FarmHillSigns,L=FarmHillLives,Q=FarmHillCourse,V=FarmHillWire,P=FarmHillEngine,E=FarmHillEnding;
  const {open,text,fine,canvas,animate,show,actions}=FarmPage;
  const {read,write,places,order,room,where}=S;
  const has=area=>typeof area==='string'&&area.startsWith('hill-')&&Object.hasOwn(places,area.slice(5));
  const present=()=>has(FarmGame.inspect().area)?FarmGame.inspect().area.slice(5):'';
  const go=k=>()=>open(room(k));
  const menuLink=['My bell',()=>menu(),'menu'];
  const taskLink=['The next errand',()=>Q.next(),'next'];
  const mapLink=['The six places',()=>atlas(),'map'];
  const spellLink=['My signs',()=>G.gallery(),'signs'];
  const close=['Back to the path',()=>closeModal(),'close'];
  const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ribbon=(left,right='')=>'<div class="hc-ribbon"><b>'+esc(String(left))+'</b><span>'+esc(String(right))+'</span></div>';
  const date=s=>'<div class="hc-date">'+esc(S.caption(s))+'</div>';
  const slip=(heading,line)=>'<div class="hc-leaf"><b>'+esc(heading)+'</b>'+text(line)+'</div>';
  function speak(id,line,s=read()){
    const p=L.actor(id,s);
    return '<div class="life-speaker hc-speaker">'+avatar(p,'life-portrait')+'<div><b>'+esc(p.name)+'</b>'+text('“'+line+'”')+'</div></div>';
  }
  function field(key,ask,max,value='',large=false){
    const attributes=' data-hc="'+key+'" maxlength="'+max+'" placeholder="'+escAttr(ask)+'" aria-label="'+escAttr(ask)+'" ';
    return large?'<textarea '+attributes+' spellcheck="false" rows="4" autocapitalize="off" autocorrect="off">'+esc(value)+'</textarea>':
      '<input type="text" '+attributes+' value="'+escAttr(value)+'">';
  }
  const get=(root,key)=>root.querySelector('[data-hc="'+key+'"]');
  const status=key=>'<div class="hc-status" role="status" data-hc="'+key+'"></div>';
  const grid=(key,n=2)=>'<div class="hc-grid hc-g'+n+'" data-hc="'+key+'"></div>';
  const put=(root,key,html)=>get(root,key).innerHTML=html;
  function buttons(root,key,items){
    const block=get(root,key);
    const focus=block.contains(document.activeElement)?document.activeElement.dataset.choice:null;
    items=items.filter(Boolean);block.replaceChildren();actions(items,block);
    items.forEach((row,i)=>{
      const b=block.children[i];
      if(row[4]!=null)b.setAttribute('aria-pressed',String(!!row[4]));
      if(row[5]!=null){
        const item=document.createElement('canvas');
        item.width=item.height=11;item.className='hc-icon';item.setAttribute('aria-hidden','true');
        G.ink(FarmPlacesArt.kit(item),row[5],2,2,1,read());
        b.prepend(item);
      }
      if(row[6])b.disabled=true;
      if(focus===row[2])b.focus({preventScroll:true});
    });
    return block;
  }
  function page(title,body,opts=[],pic=null){
    const s=read(),image=typeof pic==='string'?{kind:pic}:pic;
    const visual=image?canvas(image.w||192,image.h||96,image.alt||title):'';
    const root=show(title,'<div class="hc" data-score="'+S.cue(s,image?.kind)+'">'+visual+body+'</div>',opts,'hill');
    if(image){
      const base=FarmPlacesArt.kit(root.querySelector('.life-pixel'));
      let frame=0;
      root.redraw=()=>FarmHillArt.paint(base,s,image,frame);
      animate(root,(_,n)=>{frame=n;root.redraw();},quiet()||image.static?0:image.rate||175);
    }
    return root;
  }
  function touch(root,fn){
    const el=root.querySelector('.life-pixel');el.classList.add('hc-touch');
    el.onclick=e=>{
      const q=el.getBoundingClientRect();
      fn((e.clientX-q.left)*el.width/q.width,(e.clientY-q.top)*el.height/q.height);
    };
  }
  function walk(k,id,kind='look'){
    go(k)();FarmGame.walkTo({id,kind});
  }
  function arrive(){
    if(S.ready())return menu();
    const s=read(),t=s.trace;
    const stamp=t.byte?'There’s a B in the little opening over the road. On the other side of the opening there’s a sheep.':
      t.sheep?'The sheep turns to see who’s following. One little hoofprint has a stone sitting in the middle of it.':
      'Two children at opposite ends of a bridge are ringing bells at each other. In between there’s a hill, taller than the whole sky.';
    page(S.title,text(stamp)+slip('Mei','“What could I say to you now that somebody on the other side of six hundred years would know how to read?”')+
      fine('An imagined place in the book of Writing. You can visit earlier years again and try a puzzle as often as you like.'),[
        ['Go up to the bell',()=>{write(s);G.naming();},'enter'],
        ['Back to Writing','writing','writing'],close
      ],'arrival');
  }
  function menu(){
    const s=read(),k=S.now(s),future=S.past(s),start=Q.nextTask(s);
    page(S.title,date(s)+ribbon(S.names[k],(k+1)+' / 7')+
      (future?slip('An earlier impression','The work you left here survives both ways through time. Return to the latest year to continue the errand.'):
        slip(start.name,start.line))+
      (s.message?slip('Under the bell',s.message):''),[
        future?['The latest year',()=>{S.future(s);menu();},'latest']:[start.label,()=>Q.next(),'next'],
        mapLink,['The people here',L.directory,'people'],spellLink,
        ['Years and impressions',years,'years',s.scroll.length+' pages'],
        ['The market under the willow',L.market,'market',s.money+' copper'],
        ['A room for the night',L.lodge,'lodge'],['The errands board',L.post,'post'],
        ['The museum of little things',L.album,'album',Object.keys(s.notes).length+' of 42'],
        S.has(s,5)&&['The four lamps',V.index,'wire'],
        S.has(s,6)&&['The lamp keeper’s machine',P.index,'glass'],
        s.scroll[6]&&['The folded page',E.index,'page'],
        ['How to play',help,'help'],['Back to Writing','writing','writing'],
        ['Back to the family',FarmDay.present,'family'],close
      ],{kind:'hill',k:present()});
    if(s.message){delete s.message;write(s);}
  }
  function help(){
    const s=read();
    page('The hollow bell',slip('Travel','Tap someone to walk over. Ring the bell in any place to find an errand, get a map or look at your signs.')+
      slip('A century','Finish an errand and decide what the next century gets. You can always walk back into an earlier year. Copper and belongings come along.')+
      slip('A day','Four bells. Carrying packages, working and sleeping turn the light. The years wait for you.')+
      slip('A mark','Tap a picture to recut it. Old impressions keep their outlines. Even a mark you drew at the first bridge can still light a machine hundreds of years from now.')+
      slip('The two villages','This is an invented language. See the other pages of Writing for signs from several real traditions.'),[
        [s.sound?'Turn off the little chimes':'Try the little chimes',()=>{s.sound=!s.sound;write(s);G.ring(2);help();},'sound'],
        taskLink,mapLink,['Read Writing','writing','writing'],menuLink,close
      ],'bell');
  }
  function atlas(){
    const s=read(),k=present();
    page('The high pass',date(s)+ribbon(S.forecast(s),'Day '+S.day(s))+
      fine('The small brass bell marks your place. Copper and the words you’ve learned travel with you.'),[
        ...order.map(k=>[S.village(s,k),go(k),'go-'+k,L.here(s,k).map(id=>L.name(id,s)).join(' · ')||places[k][3]]),
        ['Find someone',L.directory,'people'],['Choose a year',years,'years'],taskLink,menuLink,close
      ],{kind:'atlas',k});
  }
  function years(){
    const s=read();
    page('Press a thumb into time',ribbon('Seven dates',S.era(s))+
      text('The bridge will still be there, even in the years when it was a pair of stones.')+
      fine('A raised bell marks the year you can return to. Your later pages will stay in the book.'),[
        ...S.years.slice(0,s.age+1).map((t,j)=>[(j===S.now(s)?'✓ ':'')+t+' · '+S.names[j],()=>visit(j),'year-'+j,
          s.scroll[j]?.title||'Your latest errand']),
        ['Everything the bell remembers',L.album,'album'],menuLink,close
      ],'years');
  }
  function visit(j){
    const s=read(),saved=s.scroll[j];
    if(j>s.age)return years();
    page('Year '+S.years[j],ribbon(S.names[j],S.materials[j])+
      (saved?slip(saved.title,saved.line)+text(saved.after):text(Q.nextTask({...s,view:s.age}).line))+
      fine(j===s.age?'Your latest year.':'You can walk into this impression and speak to the people here. What you decided remains on the old page.'),[
        ['Step into this year',()=>{S.visitYear(s,j);go('stone')();},'enter'],
        saved&&['Look at the old printing',()=>G.snapshot(j),'print'],
        saved&&j<6&&['Play this errand again',()=>Q.study(j),'study'],
        ['Other years',years,'years'],menuLink,close
      ],{kind:'year',age:j});
  }
  function make(id,t){return FarmHillMap.make(id,t);}
  function locals(id){const s=read();return L.here(s,id.slice(5)).map(x=>L.actor(x,s));}
  function meet(person){L.meet(person.hillId);}
  function use(target){
    const s=read(),k=target.hillScript;
    S.look(s,k);
    const f={
      bell:menu,case:Q.next,atlas,sign:G.gallery,goats:()=>Q.study(0),market:L.market,letters:L.post,goods:L.lodge,cloth:L.decorate,
      words:G.dictionary,lesson:Q.lessons,wire:V.index,glass:P.index,years,who:L.directory,
      paper:()=>L.fragment(k),back:()=>open('writing')
    }[target.id];
    if(f)f();
  }
  FarmLife.register({'hill-arrive':arrive,'hill-guide':menu,'hill-atlas':atlas,'hill-years':years,'hill-people':L.directory,
    'hill-person':L.visit,'hill-marks':G.gallery,'hill-course':Q.next,'hill-wire':V.index,'hill-glass':P.index,
    'hill-page':E.index,'hill-album':L.album,'hill-lodge':L.lodge,'hill-post':L.post});
  return {has,where,maps:places,make,locals,meet,use,summary:S.summary,walk,go,present,close,menuLink,taskLink,mapLink,
    spellLink,text,fine,date,ribbon,slip,speak,field,get,status,grid,put,buttons,page,touch,arrive,menu,help,atlas,years,visit};
})();
