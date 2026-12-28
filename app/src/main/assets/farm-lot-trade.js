/* A player can wait for another season or import the missing supplies.
   The market ledger never touches another shop’s till. */
'use strict';
window.FarmLotTrade=(()=>{
  const G=FarmLotGoods,B=FarmLotBuild,H=FarmLotFolk,T=FarmLotTown,M=FarmLotMarket,U=FarmLotPlan;
  const {text,fine}=FarmPage;
  function stock(wanted={},done,notice=''){
    const q=B.state();
    if(!q.started)return U.start();
    const k=T.issue(q.day)[3],missing=G.short(wanted,q.stock);
    const names=[...G.rows(wanted),...G.goods.filter(v=>!wanted[v])];
    const html=names.map(key=>{
      const own=q.stock[key],cost=M.cost(key,q.day),sell=M.sell(key,q.day);
      return '<div class="lot-stack">'+U.mini(key,23,28)+
        '<span><b>'+esc(G.title(key))+' × '+own+'</b><small>'+
        (missing[key]?'Need '+missing[key]:key===k?'In demand':'')+'</small></span>'+
        '<button type="button" data-buy="'+key+'" '+(q.coins<cost?'disabled':'')+'>Buy '+cost+'</button>'+
        '<button type="button" data-sell="'+key+'" '+(!own?'disabled':'')+'>Sell '+sell+'</button></div>';
    }).join('');
    const cost=G.rows(missing).reduce((m,k)=>m+missing[k]*M.cost(k,q.day),0),can=cost>0&&q.coins>=cost;
    const buttons=done?(cost===0?U.tool('done','Back to the request'):can?U.tool('complete','Buy what’s missing · '+cost):
      fine('Short '+(cost-q.coins)+' coins. You can make goods or sell some supplies.')):'';
    const root=U.panel('The supply boat',U.account(q)+buttons+
      '<div class="lot-notice" role="status">'+esc(notice||G.title(k)+' cost extra this month.')+'</div>'+html+
      fine('The number on each button is the price per piece in coins. Prices change each month.'),[
      done&&['Back to the request',done,'request'],U.bell,U.board,U.order,U.office,B.onLot()&&B.close,B.back
    ]);
    U.samples(root,q);
    function trade(k,n){
      const top=modalContent.scrollTop,scroll=modal.scrollTop;
      if(!M.buy(k,n))return;
      stock(wanted,done,(n>0?'Bought ':'Sold ')+G.item(k)[3].toLowerCase()+' · '+G.title(k)+' × '+(q.stock[k]+n));
      modalContent.scrollTop=top;modal.scrollTop=scroll;
    }
    root.querySelectorAll('button[data-buy]').forEach(b=>b.onclick=()=>trade(b.dataset.buy,1));
    root.querySelectorAll('button[data-sell]').forEach(b=>b.onclick=()=>trade(b.dataset.sell,-1));
    U.bind(root,{complete:()=>{
      if(!done||!can||B.state()!==q)return;
      const goods={...q.stock};G.add(goods,missing);
      if(B.save(q,{stock:goods,coins:q.coins-cost}))done();
    },done});
  }
  function ledger(){
    const q=B.state(),r=M.run(q);
    const rows=r.rows.map((v,i)=>!v?'':'<button class="lot-ledger" type="button" data-detail="'+i+'">'+
      '<b>'+G.ground(i)+' · '+esc(G.name(v.type))+(v.near?' ★':'')+'</b><small>'+esc(M.sentence(v))+'</small></button>').join('');
    U.panel('Saturday’s work',U.account(q)+text('At the gate · '+r.rent+' coins\nFrom the collection tin · '+r.donations+' coins\nFrom the stalls · '+(r.income-r.rent-r.donations)+' coins')+
      fine('Morning, then noon, then evening. Even an empty lot gets a little change at the gate.')+rows+fine('Tap a stall to change the plan.'),[
        U.bell,U.board,U.shop,U.office,B.back
      ]).querySelectorAll('button[data-detail]').forEach(b=>b.onclick=()=>U.manage(+b.dataset.detail));
  }
  return {stock,ledger};
})();
