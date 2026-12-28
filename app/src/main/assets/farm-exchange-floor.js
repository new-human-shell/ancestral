/* A paper exchange. The toy prices, batches and clearing rule are local
   to this room. No access to real accounts or to the household wallet. */
'use strict';
window.FarmExchangeFloor=(()=>{
  const {show,canvas,fine,text,actions,event}=FarmPage;
  const kit=el=>FarmPlacesArt.kit(el),read=()=>FarmExchange.read(),write=patch=>FarmExchange.write(patch);
  const end=['Step away',()=>closeModal(),'end'];
  const ink='#16293f',white='#fff7df',mint='#85edbc',gold='#ffc85b',rose='#fa8d76';
  const trim=(n,low,high)=>Math.max(low,Math.min(n,high));
  const sign=n=>(n>0?'+':'')+n;
  function toggles(root,group,value){
    for(const b of root.querySelectorAll(group+' button')){
      b.setAttribute('aria-pressed',String(b.dataset.choice===value));
      b.classList.toggle('chosen',b.dataset.choice===value);
    }
  }
  const first=[[5,-4],[6,-8],[3,0],[3,-6],[2,2],[5,-8]];
  const more=[[6,-3],[2,0],[-5,5],[1,-6]];
  const windows=['Night','Day','Both'];
  function chart(a,days,slot,cost){
    const {r,e,box,line,w,h}=a;
    box(0,0,w,h,ink,'#703e32','#b57750');
    for(let j=0;j<5;j++)r(2,10+14*j,w-4,1,j===2?'#548491':'#28435b');
    for(const [j,[gap,day]] of days.entries()){
      const gapY=38-gap*4,endY=gapY-day*4,x=4+30*j;
      if(slot!==1){
        r(x,5,12,66,'#ffd9671b');line(x,38,x+11,gapY,gold,2);
      }else line(x,38,x+11,gapY,'#759096');
      if(slot!==0){
        r(x+12,5,12,66,'#65cbda1c');line(x+11,gapY,x+23,endY,mint,2);
      }else line(x+11,gapY,x+23,endY,'#759096');
      e(x,38,1,1,white);e(x+11,gapY,1,1,white);e(x+23,endY,1,1,white);
      const result=(slot===0?gap:slot===1?day:gap+day)-cost;
      a.text(x+12,76,String(result),result<0?rose:result>0?mint:white);
    }
    for(let j=0;j<days.length-1;j++)r(31+j*30,6,1,h-11,'#52647d');
  }
  function terminal(){
    const s=read();
    let slot=s.locked?0:s.period??2,hidden=!!s.locked,cost=hidden&&s.cost?2:0;
    const root=show('Night and day',canvas(184,86,'Each strip runs from the previous close to the next open, then to the close')+
      fine('Six paper trials. Gold runs overnight. Green runs from open to close. Each strip starts at zero.')+
      '<div class="ex-row" data-slot></div><output class="ex-lcd"></output><div class="ex-row" data-switch></div>'+
      '<div class="ex-readout" role="status"></div>'+
      '<details><summary>Read each strip</summary><div data-days></div></details>',[
      !s.locked&&['Seal this guess and open the other envelope',lock,'lock'],
      s.locked&&['Put the result on the whiteboard',verdict,'board'],
      ['The other screen',()=>FarmLessons.use('ticker',FarmDay.time()),'ticker'],end],'exchange');
    const note=root.querySelector('[role=status]'),out=root.querySelector('output'),el=root.querySelector('canvas');
    function paint(){
      const days=hidden?more:first;
      if(hidden&&cost&&slot===0&&!read().compared)write({compared:true});
      const gain=days.map(([g,d])=>slot===0?g:slot===1?d:g+d);
      const gross=gain.reduce((a,b)=>a+b);
      const net=gross-cost*days.length;
      chart(kit(el),days,slot,cost);
      root.querySelector('small').textContent=(hidden?'Four unseen strips.':'Six test strips.')+' Gold runs overnight. Green runs from open to close. Each strip starts at zero.';
      root.querySelector('[data-days]').innerHTML=days.map(([g,d],i)=>fine((i+1)+' · Night '+sign(g)+' · Day '+sign(d)+' · After fees '+sign(gain[i]-cost))).join('');
      el.setAttribute('aria-label',windows[slot]+' changes by strip, net of fees. '+gain.map(x=>sign(x-cost)).join(', '));
      out.textContent=windows[slot]+' · '+(hidden?'sealed strips':'first envelope')+'\n'+sign(gross)+' less '+cost*days.length+' in fees = '+sign(net);
      note.textContent=!s.locked?'“One single stretch made more than holding through both. Can you find it before I open the envelope?”':
        !hidden?'These are the six we used to decide. Check the others before we put anything on the board.':
        !cost?'“Anything missing?” Inez turns over a yellow slip. Two chips charged for every trip in and out.':
        '“That’s what it would have cost to do the experiment.”';
      toggles(root,'[data-slot]',String(slot));
      const head=root.querySelector('[data-choice=switch]');
      if(head){
        head.textContent=hidden?'First six':'Other four';
        const fee=root.querySelector('[data-choice=fee]');
        fee.textContent=cost?'Remove fees':'Apply fees';
        fee.setAttribute('aria-pressed',String(!!cost));
      }
    }
    function lock(){
      if(slot!==0){note.textContent='“I thought so too. Add up the gold pieces on their own.”';return;}
      write({locked:true,period:0});terminal();
    }
    actions(windows.map((name,i)=>[name,()=>{slot=i;write({period:i});paint();},String(i)]),root.querySelector('[data-slot]'));
    if(s.locked)actions([['',()=>{hidden=!hidden;paint();},'switch'],['',()=>{
      cost=2-cost;
      write({cost:!!cost});paint();
    },'fee']],root.querySelector('[data-switch]'));
    paint();
  }
  function verdict(){
    const s=read();
    if(!s.locked)return show('Across the glass',text('Just before the open, somebody wrote “Night?” in the corner and put a manila envelope over the rest of the board.'),[
      ['Look at the six strips',terminal,'try'],end],'exchange');
    if(!s.compared)return show('On the yellow slip',text('Two chips per round trip. “What would that have done to our night idea on the four we left out?”'),[
      ['Back to the second envelope',terminal,'try'],end],'exchange');
    const root=show('Across the glass',
      '<output class="ex-lcd">Night · after two per trip\nFirst six    +24 − 12 = +12\nLast four     +4 −  8 =  −4</output>'+
      text(s.note||'There’s room on the board for one sentence before we go.')+
      '<textarea aria-label="Research note" maxlength="280" placeholder="What would you tell the next shift?"></textarea>',[
      ['Leave the note',()=>{
        const line=field.value.trim();if(!line){field.focus();return;}
        write({note:line});event('exchange-board','We put our favorite pattern on four more days of paper. The fee slip went up next to the chart.');
        show('Before the first flight',text('Inez underlines the last number. “I’d rather find that out tonight.” Under the yellow slip is a train map of lower Manhattan.')+
          text(line),[['Into the morning','exchange-street','city'],['The terminal',terminal,'term'],end],'exchange');
      },'note'],
      ['Use Inez’s wording',()=>{field.value='It made twelve on the first six and lost four on the rest. Keep both envelopes.';field.focus();},'borrow'],
      ['The strips again',terminal,'term'],end],'exchange');
    const field=root.querySelector('textarea');field.value=s.note||'';
  }

  // One ticket is one paper share. A bid is a ceiling, an ask a floor.
  // With equal volume use the house reference, and lower price as last tie.
  const packets=[
    {name:'The teaching box',b:[11,9,12,10],a:[10,8,11,9],ref:9},
    {name:'A second stack',b:[8,12,10,11,12],a:[12,11,9,12,8],ref:10},
    {name:'Three good prices',b:[12,9,12,8,11],a:[9,12,8,8,12],ref:10}
  ];
  const levels=[8,9,10,11,12];
  function candidates(packet){
    const rows=levels.map(price=>{
      const buyers=packet.b.filter(k=>k>=price).length,sellers=packet.a.filter(k=>k<=price).length;
      return {price,buyers,sellers,pairs:Math.min(buyers,sellers),gap:Math.abs(price-packet.ref)};
    });
    const winner=[...rows].sort((l,r)=>r.pairs-l.pairs||l.gap-r.gap||l.price-r.price)[0];
    return {rows,winner};
  }
  function orderArt(a,rows,price,buyers,sellers,ref){
    const {box,r,text}=a;
    box(0,0,184,76,'#263b4b',ink,'#a5c1c9');
    for(const [j,t] of rows.entries()){
      const x=8+j*35;
      if(price===t.price)box(x-4,4,34,67,'#426678',gold);
      r(x,37,26,1,'#d6bbc0');
      for(let i=0;i<t.buyers;i++)box(x+1,31-i*5,11,5,'#83cee8',ink);
      for(let i=0;i<t.sellers;i++)box(x+14,31-i*5,11,5,'#fb9a6c',ink);
      for(let i=0;i<t.pairs;i++)r(x+6,41+i*3,16,2,t.price===price&&i<Math.min(buyers,sellers)?mint:'#f4f4f08a');
      text(x+13,59,String(t.price),white);if(t.price===ref)r(x+8,66,10,1,gold);
    }
  }
  function orders(which=0){
    const packet=packets[which],{rows,winner}=candidates(packet);
    let price=8,buyers=[],sellers=[];
    const root=show(packet.name,canvas(184,76,'Willing buyers in blue and sellers in orange, one column per price')+
      '<div class="ex-row" data-prices></div><output class="ex-lcd"></output>'+
      fine('Buyer · highest they’ll pay')+'<div class="ex-orders" data-buy></div>'+
      fine('Seller · lowest they’ll take')+'<div class="ex-orders" data-sell></div>'+
      '<p class="ex-readout" role="status"></p>'+
      '<details><summary>Rules of the practice box</summary>'+
      text('Each ticket is for one share. Choose one price for everyone. The white bars show how many pairs will trade at each price. Make as many pairs as possible.')+
      text('If two prices tie, take the one closer to '+packet.ref+', underlined in gold. If both are equally close, we use the lower one. These are our house rules.')+'</details>',[
      ['Stamp the paired tickets',press,'stamp'],
      read().stamped?.includes(which)&&[which<2?'The next stack':'The first stack',()=>orders((which+1)%3),'next'],end],'exchange');
    const out=root.querySelector('output'),el=root.querySelector('canvas'),note=root.querySelector('[role=status]');
    function paint(line=''){
      const row=rows.find(x=>x.price===price);
      orderArt(kit(el),rows,price,buyers.length,sellers.length,packet.ref);
      toggles(root,'[data-prices]','p'+price);
      for(const [key,selected] of [['buy',buyers],['sell',sellers]]){
        root.querySelectorAll('[data-'+key+'] button').forEach((b,j)=>b.setAttribute('aria-pressed',String(selected.includes(j))));
      }
      out.textContent='At '+price+' · '+row.buyers+' buy · '+row.sellers+' sell\n'+row.pairs+' possible · '+Math.min(buyers.length,sellers.length)+' paired';
      note.textContent=line||'Find the price with the most pairs. Select buyers and sellers who can agree to that price.';
    }
    function offer(buy,j){
      const list=buy?buyers:sellers,v=buy?packet.b[j]:packet.a[j];
      if(buy?v<price:v>price){
        paint(buy?'This buyer won’t go above '+v+'.':'This seller won’t go below '+v+'.');return;
      }
      if(list.includes(j))list.splice(list.indexOf(j),1);else list.push(j);
      paint(buyers.length===sellers.length?'The tickets balance. Can any other price fit more?':
        'Add '+Math.abs(buyers.length-sellers.length)+(buyers.length<sellers.length?' on the blue side.':' on the orange side.'));
    }
    function press(){
      const row=rows.find(t=>t.price===price);
      if(row.pairs<winner.pairs){paint('Another price fits more pairs. Follow the little white bars.');return;}
      if(price!==winner.price){paint('Good count. In a tie our desk goes as close to '+packet.ref+' as possible.');return;}
      if(buyers.length!==sellers.length||buyers.length!==winner.pairs){
        paint('Select '+winner.pairs+' willing buyers and '+winner.pairs+' willing sellers at '+price+'.');return;
      }
      const stamped=[...new Set([...(read().stamped||[]),which])];
      write({stamped});
      event('exchange-press','A clerk lent me a rubber stamp. The first price came from all the people in line together.');
      show('At the opening price',
        '<div class="ex-print">PAPER EXCHANGE\n'+winner.pairs+' pairs at '+price+'\nBuyers   '+buyers.map(i=>packet.b[i]).join(' ')+'\nSellers  '+sellers.map(i=>packet.a[i]).join(' ')+'\n\nSTAMPED  '+stamped.length+' / 3</div>'+
        text(['“The people on the two ends were never going to agree. We got three pairs anyway.”','“Five sellers. Two have to take their tickets home.”',
          '“Same number of pairs at three prices. All the certainty came from one little house rule.”'][which]),[
        which<2&&['Another stack',()=>orders(which+1),'next'],
        ['See the live floor','trading','live'],['Climb the balcony stairs','exchange-balcony','up'],end],'exchange');
    }
    for(const buy of [true,false]){
      const list=buy?packet.b:packet.a,target=root.querySelector(buy?'[data-buy]':'[data-sell]');
      list.forEach((amount,i)=>{
        const b=document.createElement('button');b.type='button';
        b.textContent=amount;b.dataset.ticket=(buy?'b':'s')+i;
        b.setAttribute('aria-label',(buy?'Buyer ':'Seller ')+(i+1)+(buy?' · up to ':' · at least ')+amount);
        b.onclick=()=>offer(buy,i);target.append(b);
      });
    }
    function move(i){price=levels[trim(i,0,4)];buyers=[];sellers=[];paint();}
    actions(levels.map((v,j)=>[String(v),()=>move(j),'p'+v]),root.querySelector('[data-prices]'));
    el.onclick=e=>{const r=el.getBoundingClientRect();move(Math.floor((e.clientX-r.left)*5/r.width));};
    paint();
  }
  return {terminal,verdict,orders};
})();
