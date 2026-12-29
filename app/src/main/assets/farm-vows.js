/* A pressed flower tucked behind a linked key. The relay owns the pair's
   state, including outstanding invitations. Never infer consent from a save,
   another pair, a story character or a previous evening. */
'use strict';
window.FarmVows=(()=>{
  const titles=['Partner','Girlfriend','Boyfriend'];
  const next={friends:'flowers',dating:'ring',engaged:'wedding'};
  const nouns={flowers:'a date',ring:'an engagement',wedding:'a wedding',night:'a private moment'};
  const labels={flowers:'Ask to date',ring:'Propose',wedding:'Plan our wedding',night:'A moment alone'};
  const accept={flowers:'Yes, let’s date',ring:'Yes, let’s get engaged',wedding:'I do',night:'I agree to this moment'};
  const monthDay=ms=>new Date(ms).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});

  // A quiet bend in the path, two empty swings, and the entire town's
  // supply of folding chairs conspicuously absent from the ceremony.
  function scene(root,kind){
    const c=document.createElement('canvas');c.width=144;c.height=47;
    c.setAttribute('aria-hidden','true');root.append(c);
    const {rect:r,ellipse:e,poly:p}=FarmArt.brush(c.getContext('2d'));
    const night=kind==='night',wedding=kind==='wedding';
    const sky=night?['#161f46','#2e3961','#425581','#707594']:['#668caa','#8db3bc','#fbb597','#ffe098'];
    const field=night?'#212f40':'#65835a',dark=night?'#131831':'#374d44',wood=night?'#342b44':'#80503c';
    const pink='#f4929d',gold='#ffc255',white='#fff1bc';
    sky.forEach((color,i)=>r(0,9*i,144,12,color));
    e(100,12,7,7,white);if(night)e(103,10,6,6,sky[0]);
    for(let i=0;i<16;i++){
      const x=(i*71)%139,y=(i*7)%19;
      if(night)r(x,y,1,1,i%3?white:'#b8bde4');
      else if(i%4===1){r(x,y+3,16,1,'#fee3bc');r(x+4,y+2,8,1,'#fee3bc');}
    }
    for(let i=0;i<15;i++){
      const x=12*i,y=(i*97)%12;
      e(x,36,18,6+y,night?'#313e55':'#80926b');
      e(x+4,39,12,4+y,field);
    }
    r(0,36,144,11,field);
    p([[68,35],[76,35],[93,47],[52,47]],night?'#475063':'#d59d68');
    for(const x of [5,20,119,137]){
      r(x,7,5,32,wood);r(x,7,2,32,dark);
      for(const [dx,dy,size] of [[0,7,13],[-11,9,9],[11,10,8],[3,1,14]]){
        e(x+dx,dy,size,size,dark);e(x+dx,dy-4,size,size,night?'#243450':'#597a4d');
      }
    }
    const flower=(x,y,color)=>{
      r(x-1,y,3,1,color);r(x,y-1,1,3,color);r(x,y,1,1,gold);
    };
    if(wedding){
      for(const x of [50,91]){r(x,13,3,26,wood);r(x,13,1,25,white);}
      p([[49,17],[49,12],[71,4],[94,12],[94,17],[72,9]],dark);
      for(let i=0;i<=16;i++)flower(48+i*3,6+Math.abs(i-8),i%2?pink:white);
      for(let i=0;i<6;i++)for(const x of [51,92])flower(x+i%2,16+i*4,i%2?white:pink);
      for(let i=0;i<27;i++)r((i*41)%143,(i*67)%41,1,2,[gold,pink,white][i%3]);
    }else{
      for(const x of [47,94])r(x,10,3,29,wood);
      r(44,9,56,3,wood);r(44,9,56,1,night?'#80516a':'#e29966');
      for(const x of [55,76]){
        for(const a of [x+1,x+10])r(a,12,1,18,night?'#8b819c':'#f4d390');
        r(x,29,13,3,dark);r(x,29,13,1,night?'#fbc091':'#c77951');
      }
    }
    for(let i=0;i<24;i++){
      const x=i*47%144,y=37+i*13%10;
      if(Math.abs(x-72)<21)continue;
      r(x,y,1,3,dark);flower(x,y-1,i%3?pink:white);
      if(night)r(x+2,y-11,1,1,gold);
    }
    if(kind==='ring'||wedding){
      for(const x of (wedding?[68,76]:[72])){
        e(x,21,7,7,'#895044');e(x,21,6,6,gold);e(x,21,4,4,'#ac674e');
        e(x,21,3,3,sky[2]);r(x-2,15,4,2,white);r(x-5,19,1,3,white);
      }
      if(!wedding)p([[68,13],[70,11],[74,11],[76,13],[72,17]],'#fcffff');
    }
  }

  function open(role){
    const key=localStorage.getItem('ancestral.family-device.v1');
    const matches=()=>!FarmLife.visiting&&!FarmTogether.tabletActive()&&
      (role?FarmTogether.playOnly()&&FarmLife.role===role:!FarmTogether.playOnly())&&
      key===localStorage.getItem('ancestral.family-device.v1');
    if(!key||!matches())return;
    showModal('Pressed flowers','farm-vows','<section class="vow-book"></section>',()=>{});
    const root=modal.querySelector('.vow-book');
    let me,peers=[],busy=false;
    const active=()=>modal.open&&root.isConnected&&matches();
    function add(tag,text,cls,parent=root){
      const el=document.createElement(tag);if(cls)el.className=cls;
      if(text!=null)el.textContent=text;parent.append(el);return el;
    }
    const note=s=>add('small',s),line=s=>add('div',s);
    function button(id,label,action,cls='',parent=root){
      const b=add('button',label,cls,parent);b.type='button';b.dataset.vow=id;
      b.onclick=()=>{if(!busy&&active())action();};return b;
    }
    function check(label){
      const row=add('label','','vow-check'),input=add('input','',null,row);
      input.type='checkbox';add('span',label,null,row);return input;
    }
    function page(title,art){
      root.replaceChildren();modal.scrollTop=0;
      if(art)scene(root,art);
      add('div',title,'vow-title');
    }
    const back=()=>button('back','‹ Manage players',()=>FarmFamilyKeys.open(),'vow-quiet');
    const refresh=peer=>button('refresh','Refresh',()=>request({},peer?.id));
    const people=()=>button('people','‹ Pressed flowers',list,'vow-quiet');
    function status(message){
      root.querySelector('[role=status]')?.remove();
      const msg=add('div',message,'vow-status');msg.setAttribute('role','status');
      msg.scrollIntoView({block:'nearest'});
    }
    async function request(fields={},id=''){
      if(!active()||busy)return;
      busy=true;root.setAttribute('aria-busy','true');
      status(fields.action?'Folding the paper…':'Checking the flower box…');
      try{
        const packet=await FarmTrust.api('trust-vows',fields);
        if(!active())return;
        if(!packet?.me?.id||role&&packet.me.as!==role)throw Error('Open your approved invitation in Invite first.');
        me=packet.me;peers=(packet.peers||[]).filter(p=>p.id&&p.id!==me.id);
        FarmStork.receive(packet);
        const peer=peers.find(p=>p.id===id);
        if(!me.enabled)setup();
        else if(!peer)list();
        else if(packet.event?.accepted&&fields.action==='accept')celebrate(peer,packet.event.kind);
        else pair(peer);
      }catch(err){
        if(!active())return;
        page('A loose page');
        line(err.message||'The line went quiet.');
        note('Check the latest reply before trying again.');
        button('refresh','Refresh',()=>request({},id));back();
      }finally{busy=false;root.removeAttribute('aria-busy');}
    }
    function setup(){
      page('For adult players','flowers');
      note('Turn it on to be visible here to linked adults who also opt in. Only the two of you see each relationship in the game.');
      line('What should a date call you?');
      const names=add('div','','vow-options');
      let title=titles.includes(me.title)?me.title:titles[0];
      const select=label=>{
        title=label;
        for(const b of names.children)b.setAttribute('aria-pressed',String(b.textContent===title));
      };
      for(const name of titles)button('title-'+name.toLowerCase(),name,()=>select(name),'',names);
      select(title);
      const adult=check('I’m 18 or older and want to take part.');
      const enable=button('enable','Turn on for '+me.name,()=>{if(adult.checked)request({action:'enable',adult:true,title});},'vow-yes');
      enable.disabled=true;adult.onchange=()=>{enable.disabled=!adult.checked;};
      back();
    }
    function list(){
      page(me.name+' · '+me.title,'flowers');
      if(!peers.length)note('No flowers yet. Only approved contacts who also turn this on appear here.');
      for(const peer of peers){
        const b=button('peer',peer.name,()=>pair(peer),'vow-peer');
        const mark=peer.pending?(peer.pending.from===me.id?' · Waiting for a reply':' · A sealed note'):'';
        add('small',stage(peer)+mark,'',b);
      }
      note('Each relationship has its own two seats. No seating chart required.');
      refresh();button('disable','Turn off pressed flowers',()=>{
        page('Close the flower box?');
        line('This ends all your in-game relationships and cancels your invitations here.');
        button('confirm-disable','Turn off and clear all',()=>request({action:'disable'}),'vow-caution');people();
      },'vow-quiet');
      back();
    }
    function stage(peer){
      if(peer.stage==='married')return 'Married'+(peer.marriedAt?' · '+monthDay(peer.marriedAt):'');
      if(peer.stage==='engaged')return 'Engaged';
      if(peer.stage==='dating')return 'Dating · '+peer.title;
      return 'Friends';
    }
    const send=(p,fields)=>request({peer:p.id,rev:p.rev,...fields},p.id);
    function pair(p){
      page(me.name+' & '+p.name,({dating:'flowers',engaged:'ring',married:'wedding'})[p.stage]||'flowers');
      line(stage(p));
      if(p.eveningAt&&p.stage!=='friends'){
        const time=new Date(p.eveningAt).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
        button('evening','Beyond the swings · '+time,()=>celebrate(p,'night'));
      }
      const pending=p.pending;
      if(pending){
        const mine=pending.from===me.id;
        line(mine?'You asked for '+nouns[pending.kind]+'.':p.name+' would like '+nouns[pending.kind]+'.');
        if(pending.kind==='night')terms(p,pending.carrier);
        note('Expires '+new Date(pending.until).toLocaleString());
        const answer=action=>send(p,{action,request:pending.id});
        if(mine)button('cancel','Withdraw invitation',()=>answer('cancel'));
        else{
          button('review','Read & decide',()=>review(p,pending.kind,pending.carrier,pending),'vow-yes');
          button('decline','No thanks',()=>answer('decline'));
        }
      }else{
        const kind=next[p.stage];
        if(kind)button(kind,labels[kind],()=>review(p,kind),'vow-yes');
        if(p.stage==='married')button('album','Our wedding day',()=>celebrate(p,'wedding'));
        if(['dating','engaged','married'].includes(p.stage))button('night',labels.night,()=>moment(p));
      }
      refresh(p);
      if(p.stage!=='friends')button('end','End this relationship',()=>{
        page('Go back to friends?');
        line('This ends your relationship with '+p.name+' and any invitation between you. Other relationships stay the same.');
        button('confirm-end','End relationship',()=>send(p,{action:'end'}),'vow-caution');
        button('return','Keep things as they are',()=>pair(p));
      },'vow-quiet');
      people();
    }
    function moment(p){
      page('A moment alone','night');
      line('With '+p.name+', beyond the swings. The camera stays behind.');
      note('Choose what to ask for this time. Both players decide separately.');
      button('none','A private moment only',()=>review(p,'night','none'),'vow-yes');
      note('Or allow a 1 in 4 chance of a game pregnancy. Choose who would carry.');
      button('me','I would carry',()=>review(p,'night',me.id));
      button('them',p.name+' would carry',()=>review(p,'night',p.id));
      button('return','Never mind',()=>pair(p),'vow-quiet');
    }
    function terms(p,carrier){
      if(carrier==='none')line('No chance of a game pregnancy.');
      else if(carrier===p.id||carrier===me.id){
        line('1 in 4 chance of a game pregnancy for '+(carrier===me.id?'you':p.name)+'.');
        note('The game keeps the result quiet until the next expected period.');
      }else throw Error('This request has changed. Refresh it.');
    }
    function review(p,kind,carrier,pending){
      page(me.name+' & '+p.name,kind);
      line(({flowers:'Start dating in Ancestral?',ring:'Get engaged in Ancestral?',wedding:'Take each other as spouses in Ancestral?',
        night:'Share a private moment beyond the swings? It happens off screen.'})[kind]);
      if(kind==='wedding')note('The owls will witness. The mice have already sampled the cake.');
      if(kind==='night')terms(p,carrier);
      const approval=kind==='night'?check('I agree to this choice for this time only.'):null;
      const act=button('confirm',pending?accept[kind]:kind==='wedding'?'I do · Ask '+p.name:'Ask '+p.name,()=>{
        if(approval&&!approval.checked)return;
        if(pending&&pending.until<=Date.now())return request({},p.id);
        const fields=pending?{action:'accept',request:pending.id}:{action:'offer',kind};
        if(kind==='night')fields.carrier=carrier;
        send(p,fields);
      },'vow-yes');
      if(approval){act.disabled=true;approval.onchange=()=>{act.disabled=!approval.checked;};}
      if(!pending&&kind==='night')button('change','Change my choice',()=>moment(p));
      if(pending)button('decline','No thanks',()=>send(p,{action:'decline',request:pending.id}));
      button('return','‹ Back',()=>pair(p),'vow-quiet');
    }
    function celebrate(p,kind){
      page(me.name+' & '+p.name,kind);
      if(kind==='wedding'){
        line('Married in Ancestral'+(p.marriedAt?' · '+monthDay(p.marriedAt):''));
        line('“Do you promise to save each other the last strawberry?”');
        line('“I do.”');line('“I do.”');
        note('By the authority vested in this apple tree, you may now argue over which side of the bed is yours.');
      }else if(kind==='night')line('The camera waits by the swings. Somewhere, a cricket finishes its solo.');
      else line(kind==='ring'?'Engaged. One ring, two very wide smiles.':'It’s a date. Someone remembered the picnic blanket.');
      button('return','Back to the garden',()=>pair(p),'vow-yes');
      people();
    }
    request();
  }
  return {open};
})();
