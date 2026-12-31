/* The public walk has its own traveler. Never use role or display name to
   identify the figure: Jason and the visitor can share a scene. */
'use strict';
window.FarmNameless=(()=>{
  const active=location.protocol==='https:'&&location.hostname==='ancestral.run',key='ancestral.nameless.sex.v1';
  const preview=active&&location.hash==='#history.dog'&&!location.search;
  // On the public origin the entire walk is disposable. The only preference
  // saved across visits is the traveler's choice of robe.
  if(active){
    const store=new Map();
    let prefs;
    try{prefs=window.localStorage;}catch{}
    Object.defineProperty(window,'localStorage',{value:{
      get length(){return store.size;},key:i=>[...store.keys()][i]??null,
      getItem(k){if(k===key)return prefs?.getItem(k)??null;return store.get(String(k))??null;},
      setItem(k,v){if(k===key)return prefs?.setItem(k,v);store.set(String(k),String(v));},
      removeItem:k=>store.delete(String(k)),clear:()=>store.clear()
    }});
    if(location.hash||location.search)history.replaceState(null,'',location.pathname);
  }
  const options=['Male','Female'];
  let selection,closeHint;
  if(active)try{
    const saved=localStorage.getItem(key);
    if(options.includes(saved))selection=saved;
  }catch{}
  const sex=()=>selection||'Male';
  const frames=new Map(),faces=new Map();
  const leather={K:'#191327',i:'#100e1d',d:'#271932',o:'#61303b',f:'#ad6040',y:'#ad652e',G:'#ffc466',I:'#fff5ae'};
  const colors={
    Male:{...leather,D:'#22223e',S:'#2d3559',M:'#405280',L:'#677cb0',H:'#9fbad5',
      t:'#19505f',T:'#25868b',P:'#76e4cb'},
    Female:{...leather,D:'#2c1e42',S:'#48305f',M:'#6a4982',L:'#956a9e',H:'#e3a3bd',
      t:'#682a48',T:'#b64958',P:'#ff9b66'}
  };
  // The little break in the brass piping is a star, sewn into the cowl.
  // Shadows stay inside the opening. Never borrow a player's face or hair.
  const front=[
    '.......KKKK.......',
    '.....KKHLLMKK.....',
    '....KHLMMMMMSK....',
    '...KHLMLLLMMMSK...',
    '..KLMMMLGLLMMSSK..',
    '..KLMLLyIyLLMSSK..',
    '.KLMMyGdddGyMSSDK.',
    '.KLMyGdiiidGyMSDK.',
    '.KMyGdiiiiidGySDK.',
    '.KMyiiiidiiiiySDK.',
    '.KSyiIGiiiGIiySDK.',
    '.KMyiiGiiiGiiySDK.',
    '.KMSyddiiiddySDDK.',
    '..KMTtyyyyyttDDK..',
    '...KSPTTTTTttDK...',
    '....KKDStttDKK....'
  ];
  const rear=[
    '.......KKKK.......',
    '.....KKHLLMKK.....',
    '....KHLLLMMMSK....',
    '...KHLLMMMMLMSK...',
    '..KHLMMSSSLMMSSK..',
    '..KLMMSSSMLMMSSK..',
    '.KLLMMSSMMLMSSSDK.',
    '.KLMMSSMMLLMSSSDK.',
    '.KLMSDSMLLMMSSDDK.',
    '.KMSSDSMMLMSSDDDK.',
    '.KMSDDSSMMSSDDSDK.',
    '.KDDMSSSSSSDDSSDK.',
    '..KDDLMSSSDSSDDK..',
    '...KDDLMSSSDDDK...',
    '....KKDMMSSDKK....',
    '......KKDSKK......',
    '........KK........'
  ];
  const profile=[
    '.......KKKK.......',
    '.....KKHLLMKK.....',
    '....KLLMMMMMSKK...',
    '...KLLMMMLLMMMSK..',
    '..KLLMMMLLMMMLMSK.',
    '..KLMMMLLMSSMLGGK.',
    '.KLMMMMLMSSMMGyydK',
    '.KLMMMLMMSSMGdiiK.',
    '.KLMSMMMMSSyGiiiK.',
    '.KMSSDMMSSMyiiiiK.',
    '.KSSSDSSSSMyiiIGK.',
    '.KDSMMMMSSMyiiGK..',
    '..KDSLLLMSSydddK..',
    '...KDDMMSSDyttK...',
    '....KKDDDSTTPK....',
    '......KKDDKKK.....'
  ];
  function paint(kind,face,pose){
    const c=document.createElement('canvas');c.width=24;c.height=32;
    const d=c.getContext('2d'),ink=colors[kind];
    const narrow=kind==='Female',side=face==='right'||face==='left',back=face==='up';
    if(face==='left'){d.translate(24,0);d.scale(-1,1);}
    function fill(x,y,w,h,k){d.fillStyle=ink[k];d.fillRect(x,y,w,h);}
    function stamp(x,y,rows){
      rows.forEach((s,j)=>{
        for(let i=0;i<s.length;i++)if(s[i]!=='.')fill(x+i,y+j,1,1,s[i]);
      });
    }
    const step=[0,1,0,-1,0][pose],bob=pose===2||pose===4?-1:0;
    const sway=[0,0,1,0,-1][pose];
    // Low leather boots move under the split hem. The front and back
    // silhouettes share their ground line with the other town sprites.
    function boot(x,lift){
      fill(x,26,4,6-lift,'K');fill(x+1,27,2,3-lift,'o');
      fill(x+(side?1:0),29-lift,5,3,'K');fill(x+1,29-lift,3,1,'f');
      fill(x+1,30-lift,4,1,'o');
    }
    if(side){
      boot(9-3*step,step>0||pose===2?1:0);boot(10+3*step,step<0||pose===4?1:0);
    }else{
      boot(7-sway,step===-1?2:0);boot(13+sway,step===1?2:0);
    }
    d.translate(0,bob);
    // The hem and hanging cords follow the leading foot a half step late.
    for(let y=15;y<=28;y++){
      const w=(side?5:narrow?5:6)+(y>=22?1:0)+(y>=25?1:0)+(y>=27&&narrow?1:0);
      const x=12-w+(y>=25?sway:0)-(side&&y>21?1:0);
      fill(x,y,w*2,1,'K');
      if(y===28)continue;
      fill(x+1,y,w*2-2,1,y===27?'t':'D');
      fill(x+2,y,w-2,1,y===27?'P':y===26?'T':'S');
      fill(x+3,y,1,1,y===27?'G':'M');
      fill(x+w+1,y,2,1,y===27?'T':'S');
      if(!side&&!back){
        fill(11+step,y,2,1,'K');fill(10+step,y,1,1,y>20?'y':'T');
      }
    }
    if(side){
      stamp(7,16,['KMLSMTMSSSK','KSLMSTTMMTK','KDMLMMTPTK']);
      stamp(6,21,['KooooofffffK','KfffGfoooooK','KoooyoK']);
      stamp(8-step*2,16,['.KKKK..','KLMMSK.','KLMMSK.','KMMSSK.','KMSDDK.',
        'KSTTTK.','KKPGPK.','.KofoK.','..KoK..']);
    }else{
      const inset=narrow?1:0;
      for(const right of [false,true]){
        const swing=(right?-step:step)*(back?-1:1);
        d.save();
        if(right){d.translate(24,0);d.scale(-1,1);}
        stamp(3+inset,16-swing,['..KKKK','.KHLMK','KLMMSK','KMMSSK','KMSDDK','KTTTTK',
          'KPGPTK','KKofKK','.KooK.','..KK..']);
        d.restore();
      }
      if(back){
        stamp(9,17,['.KoK.','.KyK.','.KGK.','KyIyK','.KGK.','.KoK.']);
        fill(11+sway,23,1,3,'T');fill(12+sway,23,1,2,'P');
      }else{
        stamp(6,16,['KLLMSSSMSMMK','KTTTtyyttTTK','.KTPGyIGPTK.','..KKoyGoKK..',
          '...ffo......','..ffo.......']);
        stamp(6,22,['KofffyGffooK','KooooyyoooKK']);
        stamp(6,22,['KfffK','KfofK','KoGoK','.KKK.']);
      }
    }
    if(narrow){
      const left=side?4:5;
      stamp(left,13,['KTK','KPK','KTK','KyK']);
      stamp(left+sway,17,['KTK','KPK','KyK','.G.']);
    }
    stamp(3,1,side?profile:back?rear:front);
    if(narrow&&!back)stamp(side?6:5,11,['.G.','GIG','.G.']);
    return c;
  }
  function frame(face='down',pose=0,kind=sex()){
    const id=kind+face+pose;
    if(!frames.has(id))frames.set(id,paint(kind,face,pose));
    return frames.get(id);
  }
  function portrait(cl='avatar',kind='portrait'){
    const full=kind==='full',id=sex()+kind;
    if(!faces.has(id)){
      let c=frame();
      if(!full){
        const hero=c;
        c=document.createElement('canvas');c.width=c.height=48;
        const d=c.getContext('2d');
        ['#2d3357','#48507b','#726a90','#b07b88','#ec9d78','#ffd790'].forEach((shade,i)=>{
          d.fillStyle=shade;d.fillRect(0,8*i,48,8);
        });
        d.fillStyle='#f8eba4';
        for(const [x,y] of [[4,9],[14,4],[33,6],[42,14],[6,27],[39,22]])d.fillRect(x,y,2,2);
        d.fillRect(40,8,1,7);d.fillRect(37,11,7,1);
        d.imageSmoothingEnabled=false;d.drawImage(hero,0,3,48,64);
      }
      faces.set(id,c.toDataURL());
    }
    return '<img class="'+escAttr(cl+(full?' full-avatar':''))+'" src="'+faces.get(id)+'" alt="">';
  }
  function choose(kind){
    if(!active)return false;
    if(kind===undefined){
      showModal('Nameless','system','<div class="sys"></div>',()=>{});
      modal.querySelector('.sys').append(chooser(true));
      return true;
    }
    if(!options.includes(kind))return false;
    selection=kind;
    try{localStorage.setItem(key,kind);}catch{}
    const player=window.FarmLife?.profile;
    if(player?.nameless&&player.sex!==kind)player.sex=kind;
    for(const b of document.querySelectorAll('[data-nameless]'))b.setAttribute('aria-pressed',String(b.dataset.nameless===kind));
    closeHint?.();
    return true;
  }
  function chooser(dismiss=false){
    const group=document.createElement('div');
    group.className='nameless-choice'+(dismiss?' nameless-card':'');
    group.setAttribute('role','group');group.setAttribute('aria-label','Nameless traveler');
    for(const kind of options){
      const b=document.createElement('button'),c=document.createElement('canvas');
      b.type='button';b.dataset.nameless=kind;b.setAttribute('aria-pressed',String(kind===sex()));
      c.width=24;c.height=32;c.setAttribute('aria-hidden','true');
      c.getContext('2d').drawImage(frame('down',0,kind),0,0);
      b.append(c,kind);b.onclick=()=>{choose(kind);if(dismiss)closeModal();};
      group.append(b);
    }
    return group;
  }
  function system(host){
    const row=chooser(),title=document.createElement('span');
    title.textContent='Nameless';row.prepend(title);host.after(row);
  }
  // This is a suggestion on the field, never a gate. Walking away with
  // the default is a valid choice. System keeps the switch available.
  function firstWalk(){
    const stage=document.querySelector('#farm-game .farm-stage');
    if(!active||!stage||selection||closeHint)return;
    const row=chooser(),skip=document.createElement('button');
    skip.type='button';skip.textContent='×';skip.setAttribute('aria-label','Keep male traveler');
    skip.onclick=()=>choose(sex());row.append(skip);stage.append(row);
    const leave=event=>{
      if(event.type==='keydown'?!/^(Arrow(Up|Down|Left|Right)|[wasd])$/i.test(event.key):
        event.target.closest('.nameless-choice'))return;
      choose(sex());
    };
    document.addEventListener('pointerdown',leave,true);
    document.addEventListener('keydown',leave,true);
    closeHint=()=>{
      document.removeEventListener('pointerdown',leave,true);
      document.removeEventListener('keydown',leave,true);
      row.remove();closeHint=null;
    };
  }
  function privateFeature(){
    return FarmPage.scene('Nameless','This is your own copy of the world. You can explore without changing anyone’s game.',[
      ['Explore',()=>FarmSpaceTime.open(),'explore'],['Keep walking',closeModal,'leave']
    ]);
  }
  function traveler(){
    return {id:'nameless',name:'Nameless',nameless:true,sex:sex(),story:true,
      appearance:{...AvatarMaker.preset(0,sex(),'adult'),nameless:true}};
  }
  function start(){
    if(!active)return;
    document.body.removeAttribute('data-invite-only');
    document.body.dataset.nameless='';
    Homestead.open();
    firstWalk();
    if(preview)FarmHistoryDog.shelf();
  }
  return {active,traveler,start,privateFeature,get sex(){return sex();},choose,firstWalk,system,frame,headOffset:1,portrait};
})();
