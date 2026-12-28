/* The Carrot Quilt. One phone, one bunny, two baskets.
   A deal plus the path is the entire save. Scores, legal hops, whose turn
   it is and whether the game is over all follow from those two things. */
'use strict';
(()=>{
  const {get,set,event,show,text,fine,canvas,animate}=FarmPage;
  const title='The Carrot Quilt',colors=['#16635b','#973b61'],cream='#fff3d2',ink='#432938';
  const seats={
    pair:['Pass the phone','Two players. Pick a basket each.'],
    luna:['Luna','“I want the BIG bunch.”'],
    mei:['Mei','“Let’s see what that would leave you.”'],
    ramya:['Ramya','“We could be finished in six hops.”']
  };
  const lines={
    luna:['“That’s my one little carrot.”','“This one is for the bunny.”','“THREE!”','“He needs a nap. I’ll get his blankie.”'],
    mei:['“Guess why I only took one.”','“I’d keep an eye on the corner.”','“You left me all three?”','“All tucked in. We can count while he sleeps.”'],
    ramya:['“One is plenty if that closes the door.”','“I tried counting backwards from the end.”','“You have to admit that was tempting.”','“Now show me where I should have turned.”']
  };
  const rules='Hop one square onto a bright patch. Take its carrots. No going back over paw prints. When the bunny can’t hop, the fullest basket wins.';
  const beside=Array.from({length:25},(_,i)=>[i-5,i+1,i+5,i-1].filter(j=>j>=0&&j<25&&Math.abs(i%5-j%5)<2));
  function deal(){
    const tiles=Array.from({length:24},(_,i)=>i%3+1);
    for(let i=23;i>0;i--){
      const k=Math.floor(Math.random()*(i+1));
      [tiles[k],tiles[i]]=[tiles[i],tiles[k]];
    }
    tiles.splice(12,0,0);return tiles;
  }
  function position(s){
    const score=[0,0],at=s.path.at(-1),used=new Set(s.path);
    s.path.slice(1).forEach((v,i)=>score[(s.first+i)%2]+=s.tiles[v]);
    return {score,at,player:(s.first+s.path.length-1)%2,options:beside[at].filter(i=>!used.has(i))};
  }
  function choose(key,s,pos){
    const taken=new Set(s.path),value=i=>s.tiles[i],options=i=>beside[i].filter(j=>!taken.has(j));
    // Ramya searches several turns, then plays out the whole little endgame.
    // Score is relative to the side about to move. Don't close the path
    // while behind just because the last move has three carrots on it.
    function search(i,diff,depth){
      const choices=options(i);
      if(!choices.length)return diff+Math.sign(diff)*12;
      if(!depth)return diff+.44*Math.max(...choices.map(value));
      let best=-Infinity;
      for(const j of choices){
        taken.add(j);
        best=Math.max(best,-search(j,-diff-value(j),depth-1));
        taken.delete(j);
      }
      return best;
    }
    const assess=i=>{
      const n=value(i);
      if(key==='luna')return n;
      if(key==='mei')return n-.9*Math.max(0,...options(i).map(value));
      taken.add(i);
      const future=-search(i,pos.score[0]-pos.score[1]-n,taken.size>11?25:7);
      taken.delete(i);return future;
    };
    const choices=pos.options.map(i=>({i,rank:assess(i)+Math.random()*.01}));
    return choices.sort((a,b)=>b.rank-a.rank)[0].i;
  }

  function carrot({rect:r},x,y){
    r(x-1,y,3,5,'#286144');r(x-2,y+1,2,2,'#39844a');r(x+1,y-1,2,3,'#579e4b');
    r(x-3,y+3,7,4,ink);r(x-2,y+7,5,2,ink);r(x-1,y+9,3,2,ink);r(x,y+11,1,1,ink);
    r(x-2,y+4,5,3,'#f27a27');r(x-1,y+7,3,2,'#d75028');r(x,y+9,1,1,'#ff9a42');
    r(x-2,y+4,3,1,'#ffdf83');r(x-2,y+5,1,2,'#ffad33');r(x+1,y+6,2,1,'#b44926');
  }
  function bunny({rect:r,ellipse:e},x,y,col,sleep=false){
    e(x,y+9,10,2,'#68364677');
    for(const i of [-6,4]){
      r(x+i-1,y-11,5,10,ink);r(x+i,y-12,3,11,cream);r(x+i+1,y-10,1,6,'#ee9998');
      r(x+i-1,y+5,5,5,ink);r(x+i,y+6,3,3,cream);
    }
    e(x,y,9,7,ink);e(x,y,8,6,cream);r(x-5,y+5,11,3,col);
    for(const i of [-4,4]){
      r(x+i-1,y-1,sleep?3:2,sleep?1:3,ink);r(x+i-1,y+2,3,1,'#f09585');
    }
    r(x-1,y+1,3,1,'#be5958');r(x,y+2,1,1,ink);
  }
  function drawTile(canvas,s,p,i){
    const brush=FarmArt.brush(canvas.getContext('2d')),{rect:r,ellipse:e}=brush;
    const open=p.options.includes(i),visited=s.path.includes(i),at=p.at===i;
    const col=colors[p.player],thread=visited?'#eac195':open?cream:i%2?'#bdcf87':'#bac484';
    r(0,0,27,27,open?col:ink);r(1,1,25,25,thread);
    for(let a=3;a<24;a+=4)for(const b of [2,24]){
      r(a,b,2,1,'#74502e66');r(b,a,1,2,'#74502e66');
    }
    if(at)bunny(brush,13,14,col,!p.options.length);
    else if(visited){
      const c=colors[(s.first+s.path.indexOf(i))%2];
      e(13,16,5,4,c);for(const x of [8,13,18])e(x,x===13?7:9,1,2,c);
    }else{
      const n=s.tiles[i];
      if(open)for(const x of [1,22])for(const y of [1,22])r(x,y,4,4,col);
      for(let j=0;j<n;j++)carrot(brush,13+7*j-(n-1)*3.5,n>1?6+(j%2?3:0):7);
    }
  }
  function duet(){
    const saves=get('quilt',{}),root=show(title,
      canvas(144,54,'A toy rabbit in a patchwork of carrots')+text(rules)+fine('Play on the living room rug. Each game keeps its place.'),Object.entries(seats).map(([key,[name,line]])=>{
        const s=saves[key],active=s&&position(s).options.length;
        return [name,()=>play(key,s||{tiles:deal(),path:[12],first:0}),key,active?'Resume · '+(s.path.length-1)+' hops so far':line];
      }),'quilt');
    root.dataset.score='orchard';
    animate(root,(brush,n)=>{
      const {rect:r}=brush;
      for(let i=0;i<9;i++){r(0,i*6,144,6,'#af6540');r(0,i*6,144,1,'#834838');}
      r(8,4,128,46,ink);r(9,5,126,44,colors[1]);r(13,8,118,38,cream);
      for(let i=0;i<7;i++){
        const x=16+i*16;
        for(const y of [10,27])r(x,y,16,16,[colors[0],'#da9674','#ccae6b'][(i+y)%3]);
        if(i!==3)carrot(brush,x+7,i%2?29:12);
      }
      for(const x of [5,135])for(let y=6;y<50;y+=4)r(x,y,4,2,cream);
      bunny(brush,72,28,colors[1],n%23===9);
    },matchMedia('(prefers-reduced-motion: reduce)').matches?0:160);
  }
  function play(key,s){
    const pair=key==='pair',names=pair?['Teal','Plum']:['You',seats[key][0]];
    const root=show(title,'<div data-baskets></div><p data-turn role="status"></p>'+
      '<div data-board role="group" aria-label="Carrot patches"></div><p data-comment></p>'+
      '<details><summary>How to play</summary>'+text(rules)+'<small>Tap a bright patch or use the arrow keys.</small></details>',
      [['‹ Choose players',duet,'players']],'quilt');
    root.dataset.score='orchard';
    const board=root.querySelector('[data-board]'),header=root.querySelector('[data-baskets]');
    Object.assign(board.style,{display:'grid',gridTemplateColumns:'repeat(5,1fr)',background:ink,padding:'4px',gap:'1px',maxWidth:'370px',margin:'auto'});
    Object.assign(header.style,{display:'flex',gap:'5px'});
    const scores=names.map((name,i)=>{
      const el=document.createElement('b');
      Object.assign(el.style,{background:colors[i],color:cream,flex:'1',textAlign:'center',padding:'8px'});
      header.appendChild(el);return el;
    });
    const cells=Array.from({length:25},(_,i)=>{
      const b=document.createElement('button'),image=document.createElement('canvas');
      image.width=image.height=27;image.setAttribute('aria-hidden','true');
      Object.assign(image.style,{display:'block',width:'100%',height:'auto',imageRendering:'pixelated'});
      b.type='button';b.dataset.patch=i;
      Object.assign(b.style,{padding:'0',border:'0',minWidth:'0',background:ink,opacity:1});
      b.appendChild(image);board.appendChild(b);return b;
    });
    let p,thinking=false;
    function hop(i){
      if(!root.isConnected||!modal.open||!p.options.includes(i))return;
      s.path.push(i);paint();
    }
    for(const [i,b] of cells.entries())b.onclick=()=>{if(!thinking)hop(i);};
    root.tabIndex=-1;root.focus({preventScroll:true});
    root.onkeydown=e=>{
      if(e.repeat||thinking||!p.options.length)return;
      const step={ArrowRight:1,ArrowLeft:-1,ArrowUp:-5,ArrowDown:5}[e.key];
      if(step){e.preventDefault();root.focus({preventScroll:true});hop(p.at+step);}
    };
    function paint(){
      p=position(s);
      const over=!p.options.length,delta=p.score[0]-p.score[1],winner=delta>0?0:1;
      thinking=!pair&&!over&&p.player===1;
      set('quilt',{...get('quilt',{}),[key]:s});
      scores.forEach((el,i)=>{el.textContent=(i===p.player&&!over?'›  ':'')+names[i]+'  ·  '+p.score[i];});
      const turn=root.querySelector('[data-turn]'),comment=root.querySelector('[data-comment]');
      turn.textContent=over?(delta===0?'A tie!':names[winner]+(names[winner]==='You'?' win!':' wins!'))+' No more hops.':
        thinking?names[1]+' is choosing…':(pair?names[p.player]+'’s':'Your')+' turn · tap a bright patch.';
      comment.textContent=pair?(s.path.length===1?'Share the bunny. Take turns with the phone.':'Pass the phone to '+names[p.player]+'.'):
        !thinking&&s.path.length>1?names[1]+'  '+lines[key][s.tiles[p.at]-1]:seats[key][1];
      cells.forEach((b,i)=>{
        const legal=p.options.includes(i),image=b.firstChild;
        b.disabled=thinking||!legal;
        b.style.cursor=b.disabled?'default':'pointer';
        const count=s.tiles[i];
        b.setAttribute('aria-label','Row '+(1+Math.floor(i/5))+', column '+(1+i%5)+' · '+
          (i===p.at?'Bunny':s.path.includes(i)?'Paw print':count+(count===1?' carrot':' carrots')));
        drawTile(image,s,p,i);
      });
      if(over){
        comment.textContent=pair?'The bunny’s asleep. Try the same quilt with the other player going first.':names[1]+'  '+lines[key][3];
        event('quilt-'+key,pair?'Shared the phone on the rug. The rabbit fell asleep between two baskets.':'Finished a game on the rug with '+names[1]+'.');
        const actions=root.querySelector('.life-actions');
        const replay=tiles=>()=>play(key,{path:[12],tiles,first:1-s.first});
        actions.replaceChildren();
        FarmPage.actions([['Swap starts · same quilt',replay(s.tiles),'swap'],['Fresh quilt',replay(deal()),'new'],['Choose players',duet,'players']],actions);
      }else if(thinking){
        setTimeout(()=>{if(root.isConnected&&modal.open)hop(choose(key,s,p));},key==='luna'?520:810);
      }
    }
    paint();
  }
  FarmLife.register({duet});
})();
