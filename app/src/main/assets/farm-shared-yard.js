/* A paired garden is a layer over the player's own beds. Only the fixed
   garden squares and actions cross the porch. The tool bag, energy and
   unpaired garden stay in the player's personal book. */
'use strict';
window.FarmSharedYard=(()=>{
  const slot=id=>'ancestral.porch.yard.v1.'+id;
  const world=()=>window.FarmTogether?.familyCacheId?.()||window.FarmTogether?.worldId?.()||'';
  const matches=session=>(session?.family?session.cacheId:session?.id)===world();
  const bench='bench:94:130';
  const crop=k=>Object.hasOwn(FarmYard.crops,k);
  const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('');
  const elapsed=at=>Math.max(0,Date.now()-at);
  let active='',cache=null,view=null;
  function initial(){
    const solo=FarmLife.get('yard',{}),board={};
    // Copy only game squares and their growth, never arbitrary save fields.
    for(const [id,p] of Object.entries(solo.plots||{})){
      if(!/^(soil|tree|grass|rock):-?\d{1,3}:\d{1,3}$/.test(id)||!p)continue;
      if(id.startsWith('soil:')&&crop(p.crop)){
        board[id]={tag:'seed:'+p.crop,crop:p.crop};
        if(Number.isSafeInteger(p.wet))board[id].wet=p.wet;
      }else if(!id.startsWith('soil:')&&Number.isSafeInteger(p.cut))board[id]={tag:'seed',cut:p.cut};
      if(Object.keys(board).length>=29)break;
    }
    if(solo.built)board[bench]={tag:'seed',built:true};
    return {rev:-1,board,pending:[],seed:true};
  }
  function current(){
    const id=world();
    if(!id)return null;
    if(active!==id||!cache){
      active=id;cache=null;view=null;
      try{
        const data=JSON.parse(localStorage.getItem(slot(id)));
        if(data?.board&&Array.isArray(data.pending)&&Number.isSafeInteger(data.rev))cache=data;
      }catch{}
      cache??=initial();
    }
    return cache;
  }
  function save(next){
    try{localStorage.setItem(slot(active),JSON.stringify(next));}
    catch{return false;}
    cache=next;view=null;return true;
  }
  function leave(id){
    if(active===id){cache=null;view=null;active='';}
    try{localStorage.removeItem(slot(id));}catch{}
  }
  function garden(){
    const state=current();
    if(!state)return null;
    if(view)return view;
    view={...state.board};
    // Show a tool stroke immediately. A later operation on the same bed
    // names that stroke as its predecessor, even while both are offline.
    for(const {key,tag,prior,action,at} of state.pending){
      const old=view[key];
      if((old?.tag||'')!==prior)continue;
      if(action==='water')view[key]={...old,tag,wet:at};
      else if(action==='cut')view[key]={tag,cut:at};
      else if(action==='build')view[key]={tag,built:true};
      else if(crop(action))view[key]={tag,crop:action};
      else view[key]={tag};
    }
    return view;
  }
  function begin(key){
    const board=garden();
    return board?{key,world:active,prior:board[key]?.tag||''}:null;
  }
  function commit(start,action,personal,energy){
    const state=current();
    if(!state||start.world!==active||start.prior!==(garden()[start.key]?.tag||'')){
      if(modal.open)closeModal();
      FarmGame.note('That spot has changed. Take another look.');
      return false;
    }
    const op={key:start.key,prior:start.prior,tag:token(),action,at:Date.now(),energy};
    // Earlier versions queued planting without reserving a seed.
    if(crop(action)){
      op.seedSpent=true;
      if(start.seedKind===action)op.seedKind=action;
    }
    if(!save({...state,pending:[...state.pending,op]})){
      FarmGame.note('No room to save that change.');return false;
    }
    // Reserve the materials now. Only an accepted cut pays out a harvest.
    if(!FarmLife.merge({yard:personal})){save(state);return false;}
    window.FarmTogether.flush();
    return true;
  }
  function request(session){
    if(!matches(session))return;
    const state=current();
    if(!state)return;
    const data={rev:state.rev};
    if(state.seed){
      data.seed={};
      for(const [key,p] of Object.entries(state.board)){
        data.seed[key]=p.built?['build']:p.cut?['cut',elapsed(p.cut)]:p.wet?[p.crop,elapsed(p.wet)]:[p.crop];
      }
    }
    if(state.pending.length)data.ops=state.pending.slice(0,16).map(op=>[op.tag,op.key,op.prior,op.action,elapsed(op.at)]);
    return data;
  }
  function settle(done){
    const personal=FarmLife.get('yard',{}),q={...personal,stuff:{...personal.stuff},seedKinds:{...personal.seedKinds}};
    const credited=new Set(personal.yardReceipts||[]);
    let changed=false,notice='';
    for(const [op,accepted] of done){
      if(credited.has(op.tag))continue;
      const add=(key,n)=>{q.stuff[key]=(q.stuff[key]||0)+n;};
      if(!accepted){
        // Rain queues a zero-cost water action. A duplicate shower cannot
        // refund water that was never taken out of the can.
        if(op.action==='water'&&op.energy===0)continue;
        q.energy=Math.min(12,q.energy+op.energy);
        if(op.action==='water'&&op.energy!==0)q.water=Math.min(5,q.water+1);
        if(op.seedSpent){
          add('seeds',1);
          if(crop(op.seedKind))q.seedKinds[op.seedKind]=(q.seedKinds[op.seedKind]||0)+1;
        }
        if(op.action==='build'){add('wood',4);add('stone',2);}
        notice='Someone got there first. Your supplies are back.';
      }else if(op.action==='salvage'){
        add('wood',3);notice='+3 wood · '+q.stuff.wood+' in the bag';
      }else if(op.action==='cut'||op.action.startsWith('harvest:')){
        const [item,count]=op.action==='cut'?
          ({tree:['wood',3],rock:['stone',2],grass:['grass',1]})[op.key.split(':')[0]]:
          [op.action.slice(8),1];
        if(item==='wood'||item==='stone'){
          const [,x,y]=op.key.split(':');
          const t={id:op.key,x:+x,y:+y};
          const profile=FarmMaterials.garden(t);
          FarmForage.scatter(q,t,profile);
          notice=profile.label+' · Walk near it to gather';
        }else{
          add(item,count);notice='+'+count+' '+item+'  ·  '+q.stuff[item]+' in the bag';
        }
      }else continue;
      credited.add(op.tag);changed=true;
    }
    if(!changed)return true;
    // Persist the receipt with the credit. If the app closes before the
    // queue is trimmed, replaying the acknowledged batch cannot pay twice.
    q.yardReceipts=Array.from(credited).slice(-32);
    if(!FarmLife.merge({yard:q}))return false;
    FarmGame.note(notice);return true;
  }
  function receive(session,reply){
    if(!reply||!matches(session)||!Number.isSafeInteger(reply.rev))return;
    const state=current();
    if(!state||reply.rev<state.rev)return;
    if(!reply.plots&&reply.rev===state.rev&&!reply.ack)return;
    const result=new Map(reply.ack||[]),pending=[],done=[];
    for(const op of state.pending){
      if(result.has(op.tag))done.push([op,result.get(op.tag)]);
      else pending.push(op);
    }
    if(!settle(done))return;
    const board=reply.plots||state.board;
    // Translate server ages once to this device's wall clock. Walking back
    // through a terminal into a different year cannot accelerate a shared crop.
    if(reply.plots)for(const p of Object.values(board)){
      for(const field of ['wet','cut'])if(p[field])p[field]=Date.now()-Math.max(0,reply.now-p[field]);
    }
    if(!save({rev:reply.rev,board,pending,seed:!reply.joined}))return;
    window.FarmYard?.refresh();
    if(pending.length)window.FarmTogether.flush();
  }
  return {garden,begin,commit,request,receive,leave};
})();
