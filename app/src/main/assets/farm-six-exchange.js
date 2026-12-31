/* The cord on the stairs carries the boys' call through a succession of
   switchboards. Each route is one long patch cable. Nothing moves until
   the player plugs it in, including the wiretap. */
'use strict';
window.FarmSixExchange=(()=>{
  const {round,floor,min,max,abs,sin,cos,PI}=Math;
  const clamp=(n,a,b)=>max(a,min(n,b));
  const ink='#0c1427',dark='#141d32',navy='#243452',slate='#485f7b',metal='#93a8c5',
    brass='#b77943',gold='#ffd277',cream='#fff2c2',coral='#ff7e67',wine='#802d49',
    teal='#127672',mint='#7bf8bc',ice='#9ae8ff',blue='#3d9ad9',lilac='#f8a9ec';
  const letters='ABCDEFG',songs=['hall','archive','distance'];
  // Each bank reads from the bottom up on screen. A missing jack (#)
  // can never carry a call, even on a vine. A broken one (-) can.
  const banks=[
    ['2005','Pay phone',[
      '#x..s.#','.s.xx..','x..-x-.','.-.x--.','#x---x#','-+-.x.s','x.xx..-','#@#####'
    ]],
    ['2006','Home phone',[
      '.x.sx..','xx-..-x','x.-x--s','s-xx.+-','-x-..x-','--.x-s.','n-.xx..','##@####'
    ]],
    ['2008','Busy tone',[
      '--x.s-x','xxx.-.x','-.-x--s','s.x-x.+','-x--.xx','-..-x.-','x-sx-x.','#####@#'
    ]],
    ['2010','Call forwarding',[
      'ox--.so','-o-sx.o','..xx-.x','x.s-.--','ox--.o-','-.+x--x','xs-.-x.','###@###'
    ]],
    ['2013','Area code',[
      'x-x.s-x','ox.x-o-','x-.--x.','s--+xx.','x.oxx-o','-x--x.-','--.xs-n','#####@#'
    ]],
    ['2015','Lost hour',[
      'o-.xx.o','x--x.--','.sx-x--','xo-x-o.','--x-s.-','x+--.xx','x.-sx-x','#@#####'
    ]],
    ['2018','Party line',[
      'x.sx!.x','.-x--!s','o-x!x-o','s!-x.-+','x-.-!-s','-x!--.x','.!-n-.x','####@##'
    ]],
    ['2020','Wiretap',[
      'o-!s.ox','x--!-x.','s!x--.x','-ox!.o-','x-.-x-s','x--!-x.','.-sxx-.','##@####'
    ]],
    ['2026','5:59 PM',[
      '.x!.-sx','o--!o.x','s-!xx-.','x.x--!-','-.o!xo-','x-s-x-n','-!x.-x.','###@###'
    ]]
  ];
  const rows=banks.flatMap(b=>b[2]),span=24;
  const band=y=>min(2,floor(y/span));
  const endOf=y=>(band(y)+1)*span;
  const initial=()=>({x:3,y:0,line:4,seeds:2,notes:0});
  const cells=(y,x)=>rows[y]?.[x];
  const colOf=key=>key%7;
  function next(p,key){
    const x=colOf(key),plant=key>=7,k=cells(p.y,x);
    if(!k||k==='#'||abs(p.x-x)>(plant?2:1)||plant&&!p.seeds)return;
    if(k==='-'&&!plant)return;
    const loss=plant?0:k==='!'?2:k==='x'?1:0;
    if(p.line<=loss)return;
    const shift=k==='o'?(rows[p.y].indexOf('o')===x?rows[p.y].lastIndexOf('o'):rows[p.y].indexOf('o')):x;
    const y=p.y+1,refill=y%span===0;
    return {x:shift,y,line:refill?4:min(4,p.line-loss+(k==='+'?2:0)),
      seeds:refill?2:min(3,p.seeds-Number(plant)+Number(k==='s')),notes:p.notes+Number(k==='n')};
  }
  // Search only the current section. A battle at the far end restores all
  // resources, so a recommendation cannot strand the next section. Reward
  // the player's own notes first, then line quality and remaining seeds.
  function guide(){
    const cache=new Map();
    function plan(p){
      const id=((p.y*7+p.x)*5+p.line)*4+p.seeds;
      if(cache.has(id))return cache.get(id);
      let best=null;
      for(const key of [p.x,p.x-1,p.x+1,p.x+7,p.x+6,p.x+8,p.x+5,p.x+9]){
        if(key<0||key>=14)continue;
        const q=next(p,key);
        if(!q)continue;
        const after=q.y===endOf(p.y)?{score:0}:plan(q);
        if(!after)continue;
        const score=after.score+(q.notes>p.notes?1000:0)+q.line*2+q.seeds-Number(key>=7);
        if(!best||score>best.score)best={key,score};
      }
      cache.set(id,best);
      return best;
    }
    return plan;
  }
  const jackText={'.':'Line',x:'−1',s:'Seed','+':'+2',n:'Note',o:'Swap','!':'−2','-':'Dead','@':'Call','#':'—'};
  const guideText={
    '.':'Copper. A clear signal.',s:'A spare sunflower seed. Carry up to three.',
    '-':'Burnt out. Grow a vine over it.',x:'Static costs one bar. A vine blocks it.',
    '!':'Wiretap. Lose two bars, or plant a seed.','+':'Fresh battery. Gain two bars.',
    n:'Part of your song. Find all four notes.',o:'Blue jacks swap sides on the same row.',
    '@':'Connect here to reach the next year.','#':'No socket here.'
  };
  const instructions=[
    'Carry the call up the board. Pick a lit jack. A seed grows a vine across a dead line or blocks static.',
    'Blue jacks are wired in pairs. Plug into either one to come out the other side.',
    'Someone’s tapping the line. Red phones cost two bars. A vine keeps the line clear.'
  ];
  const noteNames={52:'E',55:'G',57:'A',59:'B',62:'D'};
  const pocket=[52,55,59,57];
  function start({d,controls,button,fx,score,state:s,save,fight,done,leave,riff}){
    const tune=pocket.map((n,i)=>noteNames[riff?.[i]]?riff[i]:n);
    const a=FarmPlacesArt.kit(d.canvas),{r,e,box,text,line,f}=a;
    const plan=guide(),history=[initial()];
    const reduce=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let mode,view,focus,stopped=false,help=false,plant=false,cursor=null,message,notice,card;
    let clock=0,previous=null,startTime=-1,offset=0,replay=null;
    const pos=()=>history[history.length-1];
    const bank=()=>min(8,floor(pos().y/8));
    const playable=()=>mode==='patch'&&!stopped;
    let rewound;
    const canUndo=()=>!!rewound||pos().y>s.cleared*span;
    const plugged=()=>min(3,floor(pos().y/span));
    const callYear=()=>banks[bank()][0];
    const clampX=x=>clamp(x,0,6);
    const nextPort=()=>rows[bank()*8+7].indexOf('@');
    const hear=i=>fx('jam-guitar',tune[i]);
    function reset(value){
      mode=value;focus=message=null;card=null;
      controls.replaceChildren();controls.scrollTop=0;
    }
    function add(tag,value,host=controls){
      const elem=document.createElement(tag);elem.textContent=value;
      host.append(elem);return elem;
    }
    function row(n){
      const v=add('div','');
      v.style.cssText='display:grid;grid-template-columns:repeat('+n+',minmax(0,1fr));gap:4px';
      return v;
    }
    function choose(host,key,label,action,lit=false){
      const b=button(host,label,()=>{if(!stopped&&b.isConnected)action();},lit?'six-primary':'');
      b.dataset.exchange=key;
      b.style.cssText='padding:3px 2px;font-size:18px;min-height:44px;line-height:1.05;white-space:pre-line';
      return b;
    }
    function primary(b){
      b.dataset.exchangeNext='';
      b.classList.add('six-primary');
      return focus=b;
    }
    function info(v){
      notice=add('p',v);
      notice.style.cssText='text-align:center;font-size:18px;line-height:1.03';
    }
    function exit(callback){
      if(stopped)return;
      stop();save();callback();
    }
    function stop(){
      stopped=true;replay=null;focus=null;
    }
    function intro(){
      reset('intro');
      add('h3',['The exchange','Call forwarding','Party line'][s.cleared]);
      info(instructions[s.cleared]);
      const buttons=row(2);
      primary(choose(buttons,'start',s.cleared?'Reconnect':'Pick up',()=>{
        s.active=true;save();patch();
      }));
      choose(buttons,'leave','Return to school',()=>exit(leave));
    }
    function finish(){
      reset('complete');
      s.bonus=pos().notes===4;save();
      add('h3','Jarrod   ·   5:59 PM');
      info(s.bonus?'All four notes came through. One extra snack in the last two battles.':'The line is clear. Jarrod’s phone is ringing.');
      const buttons=row(2);
      primary(choose(buttons,'connect','Put him through',()=>exit(done)));
      if(s.bonus){
        choose(buttons,'listen','Play it back',()=>playback());
        playback();
      }
    }
    function playback(){
      hear(0);replay={next:1,at:clock+.38};
    }
    function intercepted(){
      reset('fight');
      s.pending=35+s.cleared;save();
      fight(s.pending,()=>{
        if(stopped||mode!=='fight')return;
        s.cleared++;s.pending=null;s.active=false;
        offset=0;save();setup();
      });
    }
    function setup(){
      if(plugged()>s.cleared)return intercepted();
      if(s.cleared===3){score.cue('hall');return finish();}
      score.cue(songs[s.cleared]);
      if(!s.active)return intro();
      patch();
    }
    function restore(){
      s.route??=[];s.cleared??=0;
      for(const k of s.route){
        const p=next(pos(),k);
        if(!p)break;
        history.push(p);
      }
      s.route.length=pos().y;
      s.cleared=clamp(s.cleared,0,plugged());
      setup();
    }
    function menu(){
      if(!playable()&&mode!=='legend')return;
      reset('menu');
      info('Tap any jack to inspect it. Vines reach two columns. Keep one bar. Collect your four notes for a snack.');
      const actions=row(2);
      primary(choose(actions,'back','Return',patch));
      choose(actions,'retry','Retry this bank',()=>{
        const n=floor(pos().y/8)*8;
        rewound={keys:s.route.splice(n),positions:history.splice(n+1)};
        offset=0;plant=false;cursor=null;save();patch();
      }).disabled=pos().y%8===0;
      const more=row(2);
      choose(more,'guide','Symbols',legend);
      choose(more,'leave','Return to school',()=>exit(leave));
    }
    function legend(){
      reset('legend');
      info('Gold seed adds a vine. Green battery restores two bars. Gray cracks need a vine. Red sparks cost one bar. Red phones cost two. Blue wires swap jacks. Pink notes are pieces of your song.');
      primary(choose(controls,'back','Back',menu));
    }
    function describe(x,y){
      const k=cells(y,x);
      if(!k||!notice)return;
      if(k==='o'){
        const pair=rows[y].indexOf(k)===x?rows[y].lastIndexOf(k):rows[y].indexOf(k);
        notice.textContent='Blue wire   ·   '+letters[x]+' connects to '+letters[pair]+'.';
      }else notice.textContent=guideText[k];
    }
    function step(key){
      if(!playable())return;
      const p=pos(),q=next(p,key);
      if(!q)return;
      rewound=null;s.route.push(key);history.push(q);
      plant=false;cursor=null;startTime=clock;offset=reduce?0:1;
      if(q.notes!==p.notes)hear(p.notes);
      else if(q.line<p.line)fx('hurt');
      else if(q.seeds>p.seeds||q.line>p.line)fx('heal');
      else if(key>=7)fx('guard');
      else if(q.x!==colOf(key))fx('warp');
      else fx('step');
      if(plugged()>s.cleared)return intercepted();
      save();patch();
    }
    function undo(){
      if(!playable()||!canUndo())return;
      if(rewound){
        s.route.push(...rewound.keys);history.push(...rewound.positions);rewound=null;
      }else{history.pop();s.route.pop();}
      offset=0;
      plant=false;cursor=null;fx('click');save();patch();
    }
    function seed(){
      if(!playable()||!pos().seeds)return;
      plant=!plant;cursor=null;fx('click');patch();
    }
    function advise(){
      if(!playable())return;
      help=!help;fx('click');patch();
    }
    function patch(){
      reset('patch');
      const p=pos(),path=help&&plan(p);
      const open=plant?2:1,adjacent=rowOptions(p,open),mark=letters[nextPort()];
      const left=8-p.y%8;
      const phrase=plant?'Vine ready. Reach two jacks or block static.':
        !adjacent.length?(p.seeds?'Out of reach. Try a seed or undo.':'No clear line. Undo a plug.'):
        p.y===0?'Tap a lit jack to carry the call up.':
        left===1?'Patch the call to '+mark+'.':
        'Phone on '+mark+'   ·   '+left+' rows   ·   '+(p.y+1)+' / '+rows.length;
      info(phrase);
      if(cursor==null||!adjacent.includes(cursor)){
        cursor=adjacent.slice().sort((u,v)=>abs(u-p.x)-abs(v-p.x))[0]??null;
      }
      const pick=row(1+open*2),options={};
      for(let x=p.x-open;x<=p.x+open;x++){
        const k=cells(p.y,x),key=x+(plant?7:0),active=adjacent.includes(x);
        const title=!k?'—':letters[x]+'\n'+(plant&&['-','x','!'].includes(k)?'Vine':jackText[k]);
        const el=choose(pick,'jack-'+letters[x],title,()=>step(key));
        el.disabled=!active;
        if(k)el.setAttribute('aria-label',letters[x]+' · '+jackText[k]);
        if(active){
          options[x]=el;
          if(x===cursor)focus=el;
          el.style.color=plant?mint:color(k);
        }
      }
      const tools=row(4);
      const prepare=choose(tools,'seed',plant?'Cancel':'Seed ×'+p.seeds,seed,plant);
      prepare.disabled=!p.seeds;
      const back=choose(tools,'undo','Undo',undo);
      back.disabled=!canUndo();
      choose(tools,'hint',help?'Hide':'Hint',advise);
      choose(tools,'menu','Menu',menu);
      if(!adjacent.length)focus=p.seeds&&!plant?prepare:back;
      card={x:null};
      if(help){
        const key=path?.key;
        if(key==null){
          primary(back);notice.textContent='Dead end. Undo a plug and try another jack.';
        }else if(plant!==(key>=7)){
          primary(prepare);
          notice.textContent=plant?'Save this seed. Use the cord.':'Use a seed to reach '+letters[colOf(key)]+'.';
        }else{
          const x=colOf(key),b=primary(options[x]);
          b.style.color='';card.x=cursor=x;
          if(cells(p.y,x)==='o')describe(x,p.y);
          else notice.textContent='Patch '+letters[p.x]+' to '+letters[x]+(plant?' with a vine.':'.');
        }
      }
    }
    function rowOptions(p,open){
      const out=[];
      for(let x=max(0,p.x-open);x<=min(6,p.x+open);x++)
        if(next(p,x+(open===2?7:0)))out.push(x);
      return out;
    }
    function input(key){
      if(stopped||mode==='fight')return false;
      if(key==='back'){
        if(playable()){if(plant)seed();else menu();}
        else if(mode==='legend')menu();
        else if(mode==='intro')exit(leave);
        else if(mode!=='complete')patch();
        return true;
      }
      if(key==='ok'){focus?.click();return true;}
      if(!playable())return true;
      if(key==='up'){seed();return true;}
      if(key==='down'){undo();return true;}
      if(key==='left'||key==='right'){
        const choices=rowOptions(pos(),plant?2:1),n=choices.length;
        if(n){
          help=false;
          cursor=choices[(choices.indexOf(cursor)+(key==='left'?-1:1)+n)%n];
          patch();describe(cursor,pos().y);fx('click');
        }
      }
      return true;
    }
    function tap(x,y){
      if(stopped||!view||!playable())return;
      const col=round((x-44)/44),j=pos().y+round((view.jackY-y)/view.pitch);
      if(col<0||col>=7||j<0||j>=rows.length)return;
      if(j===pos().y){
        const key=col+(plant?7:0);
        if(next(pos(),key))return step(key);
        if(!plant&&pos().seeds&&next(pos(),col+7)){
          notice.textContent='Use a seed first to patch '+letters[col]+'.';return;
        }
      }
      describe(col,j);
    }
    function tick(t,playing){
      if(previous==null)previous=t;
      if(playing)clock+=clamp(t-previous,0,1);
      previous=t;
      offset=offset?1-clamp((clock-startTime)/.21,0,1):0;
      if(replay&&clock>=replay.at&&playing){
        hear(replay.next++);
        replay.at=clock+.38;
        if(replay.next===4)replay=null;
      }
    }
    const xAt=n=>44+n*44;
    function color(k){
      return ({x:coral,'!':coral,'-':metal,s:gold,'+':mint,o:ice,n:lilac,'@':gold})[k]||cream;
    }
    function label(x,y,line,size,c,align='center',limit=348){
      d.save();d.textAlign=align;d.textBaseline='middle';
      d.font=size+'px "Ancestral Pixel",monospace';
      d.fillStyle=c;d.fillText(line,round(x),round(y),limit);d.restore();
    }
    function dot(x,y,c){
      r(x-2,y,5,1,c);r(x,y-2,1,5,c);r(x,y,1,1,cream);
    }
    function cord(x0,y0,x1,y1,c,width=4,slack=0){
      let px=x0,py=y0;
      for(let j=1;j<=12;j++){
        const p=j/12,x=round(x0+(x1-x0)*p*p*(3-2*p)),y=round(y0+(y1-y0)*p+slack*sin(p*PI));
        line(px,py,x,y,c,width);
        px=x;py=y;
      }
    }
    function stalk(x,y){
      e(x,y,5,6,ink);e(x,y,3,5,gold);
      line(x-1,y+2,x+1,y-2,cream);
      line(x,y-4,x+3,y-7,mint,2);r(x+2,y-7,4,2,mint);r(x-3,y-6,3,2,teal);
    }
    function ring(x,y,c){
      box(x-7,y-4,15,4,c,ink);r(x-4,y-4,9,2,c);
      for(const k of [-1,1]){
        e(x+k*6,y,3,3,ink);e(x+k*6,y,2,2,c);
      }
      r(x-3,y,7,4,c);r(x-4,y+4,9,1,c);e(x,y+2,1,1,ink);
    }
    function jack(x,y,k,lit){
      const c=color(k);
      if(k==='#'){
        for(let j=-5;j<7;j+=4)r(x+j,y-5,2,11,ink);
        return;
      }
      const edge=lit?plant?mint:gold:brass;
      e(x,y+1,13,13,ink);e(x,y,12,12,edge);
      e(x,y+1,11,11,lit?teal:navy);e(x,y,10,10,ink);
      r(x-4,y-11,9,1,lit?cream:metal);
      if(k==='s')stalk(x,y+1);
      else if(k==='+'){
        box(x-5,y-6,11,14,teal,mint);r(x-2,y-8,5,2,mint);
        r(x-3,y,7,1,cream);r(x,y-3,1,7,cream);
      }else if(k==='x'){
        f([[x,y-8],[x+5,y-8],[x+1,y-2],[x+6,y-2],[x-4,y+9],[x-1,y+1],[x-6,y+1]],coral);
        r(x,y-1,2,3,gold);
      }else if(k==='-'){
        e(x,y,10,10,dark);
        for(const k of [-1,1])line(x-5,y+k*5,x+5,y-k*5,metal,2);
        line(x+4,y-11,x+8,y-7,ink,2);
      }else if(k==='o'){
        for(const k of [-1,1]){
          line(x-6,y+3*k,x+5,y+3*k,ice,2);line(x+5*k,y+3*k,x+2*k,y,ice,2);
        }
      }else if(k==='n'){
        e(x-3,y+4,4,3,lilac);r(x,y-6,2,10,lilac);r(x,y-6,5,2,lilac);r(x+4,y-5,2,3,lilac);
      }else if(k==='@'||k==='!'){
        ring(x,y,c);
        for(const sign of [-1,1]){
          line(x+sign*7,y-10,x+sign*12,y-13,c);
          line(x+sign*10,y-7,x+sign*14,y-8,c);
        }
      }else{
        e(x,y,7,7,brass);e(x,y-1,6,6,cream);e(x,y,5,5,ink);r(x-3,y-3,5,1,slate);
      }
      if(lit){
        for(const k of [-1,1]){
          const v=x+k*15;r(v,y-5,2,11,edge);r(v-k*2,y-7,2,2,edge);r(v-k*2,y+6,2,2,edge);
        }
      }
    }
    function socketRow(j,y,p,pitch,t){
      if(j<0||j>=rows.length)return;
      const rail=band(j),row=rows[j],y0=y-floor(pitch/2);
      const base=['#6a3740','#29465c','#503453'][rail],shine=['#b4654d','#437588','#83527d'][rail];
      box(11,y0,330,pitch,base,ink,shine);
      r(17,y0+4,318,1,shine);r(17,y0+pitch-4,318,2,'#130f2e66');
      for(const side of [17,335]){
        e(side,y,3,3,ink);e(side,y-1,2,2,brass);r(side-1,y-2,3,1,gold);
      }
      if(row.includes('o')){
        const l=xAt(row.indexOf('o')),h=xAt(row.lastIndexOf('o'));
        r(l,y-12,h-l,3,blue);r(l,y-12,h-l,1,ice);
        r(l+round((h-l)*(t*.8%1)),y-13,3,4,cream);
      }
      if(j===p.y){
        for(let c=0;c<7;c++){
          if(!next(p,c+(plant?7:0)))continue;
          const x=xAt(c),origin=xAt(p.x);
          line(origin,y+pitch,x,y,ink,3);line(origin,y+pitch,x,y,plant?mint:gold);
        }
      }
      for(let col=0;col<7;col++){
        const x=xAt(col),active=j===p.y&&!!next(p,col+(plant?7:0));
        jack(x,y,row[col],active);
        if(j===p.y){
          const picked=active&&col===cursor;
          const c=active?(plant?mint:gold):metal;
          const yLabel=y+min(17,round(pitch*.4));
          box(x-6,yLabel-5,13,11,picked?c:ink,c);
          text(x,yLabel-2,letters[col],picked?ink:c);
          if(picked){
            const v=y-16-round(1.5*sin(t*6));
            f([[x-4,v-4],[x+5,v-4],[x,v+1]],c);
          }
        }
      }
    }
    // The two halves of the call live on opposite sides of a rotary
    // telephone. Its last four lamps sound the notes saved at the concert.
    function skyline(top,bottom,t,b){
      const h=bottom-top;
      if(h<34)return;
      const c=['#924352','#566191','#652e55'][b],lit=['#f9af68','#9acaed','#e77987'][b];
      for(let j=0;j<6;j++){
        const y=top+round(h*j/12);
        r(0,y,352,h,navy);d.save();d.globalAlpha=.16*j;
        r(0,y,352,h,c);d.restore();
      }
      e(230,top+round(h*.36),12,12,lit);e(235,top+round(h*.36)-3,11,11,c);
      for(let i=0;i<44;i++){
        const x=(i*17+29)%352,y=top+5+i*13%max(10,round(h*.61));
        r(x,y,1,1,i%7?metal:cream);
      }
      for(let j=0;j<2;j++)for(let i=0;i<19;i++){
        const x=i*21-7*j,y=bottom-14-round(h*.08)-((i*13+j*23)%max(12,round(h*.56)));
        r(x,y,21,bottom-y,j?dark:navy);
        for(let k=0;k<3;k++)for(let n=0;n<3;n++){
          if((i*7+k+n)%3&&y+7*n+8<bottom)r(x+3+k*5,y+4+n*7,3,4,i%4?brass:lit);
        }
      }
      for(const x of [12,340]){
        r(x-2,top+13,5,h-13,ink);r(x-11,top+21,23,3,ink);
      }
      for(let j=0;j<3;j++)cord(12,top+17+j*5,340,top+17+j*5,ink,1,15+j*3);
      r(0,bottom-9,352,9,ink);r(0,bottom-9,352,2,slate);
      if(h>=65){
        for(const [name,x] of [['jason',59],['jarrod',294]]){
          d.save();
          if(name==='jarrod'&&mode!=='complete')d.globalAlpha=.42+pos().line*.08;
          FarmSixArt.draw(d,name,x,bottom-8,t,{face:name==='jason'?'right':'left',scale:2,look:'plain',pose:'phone'});
          d.restore();
        }
        const x=176,y=bottom-12;
        box(x-33,y-26,67,27,wine,ink,coral);
        box(x-30,y-30,61,12,wine,ink,coral);
        box(x-37,y-37,75,8,teal,ink,mint);
        for(const k of [-1,1]){
          box(x+30*k-9,y-38,19,14,teal,ink,mint);
          box(x+30*k-10,y-29,21,7,navy,ink,blue);
        }
        e(x,y-14,14,14,ink);e(x,y-14,12,12,brass);e(x,y-14,6,6,ink);
        for(let i=0;i<10;i++){
          const a=i*.56+.3;
          e(x+round(9*cos(a)),y-14+round(9*sin(a)),2,2,i<pos().notes?lilac:cream);
        }
        for(let i=0;i<36;i++)r(x-67+i,y-8+round(3*sin(i)),3,3,ink);
        if(mode==='complete'){
          for(const k of [-1,1])for(let j=0;j<3;j++)
            line(x+33*k,y-44,x+(33+5*j)*k,y-48-j*2,cream);
        }
      }
    }
    function draw(_d,time,playing=true){
      if(stopped||mode==='fight')return;
      tick(time,playing);
      const t=reduce?0:clock,p=pos(),height=d.canvas.height,pad=(height-216)/2;
      const extent=clamp((height-216)/312,0,1),pitch=31+round(14*extent);
      const base=216+pad-48-round(113*extent),jackY=base-pitch;
      const stepOffset=round(offset*offset*pitch);
      const roll=jackY+stepOffset,top=30-pad,bottom=216+pad-27;
      view={pitch,jackY:roll};
      d.save();d.imageSmoothingEnabled=false;
      r(0,-pad,352,height,dark);
      for(let x=0;x<352;x+=12)r(x,top,1,height,navy);
      for(const side of [0,342]){
        box(side,top,10,height,slate,ink,metal);
        for(let j=top;j<bottom;j+=13)r(side+3,j,4,6,ink);
      }
      const b=band(p.y);
      skyline(base+16,bottom,t,b);
      d.save();d.beginPath();d.rect(0,top,352,base+17-top);d.clip();
      if((rows.length-p.y)*pitch<=base-top){
        const center=roll-(rows.length-p.y-1)*pitch;
        const y=round((top+center-16)/2);
        box(36,y-38,280,62,ink,brass,gold);
        label(176,y-17,'JARROD',22,gold);
        label(176,y+6,'FRIDAY    ·    5:59 PM',19,cream);
        for(const x of [64,288])ring(x,y-6,mode==='complete'?mint:gold);
        if(center>y+25)line(175,y+23,175,center,mint,3);
      }
      for(let j=0;roll-j*pitch>=top-pitch;j++)socketRow(p.y+j,roll-j*pitch,p,pitch,t);
      d.restore();
      // A chosen vine is physically rooted in the last plug. The green
      // section of the cable stays visible even after the seed is spent.
      const recent=s.route.at(-1),grown=recent>=7,stem=plant||grown;
      const x=xAt(p.x),y=base;
      const prior=history.at(-2);
      const anchor=clamp(x+(xAt(prior?.x??3)-x)*offset,36,316);
      box(20,y-14,312,30,navy,ink,metal);
      for(let j=0;j<7;j++){
        const u=xAt(j);
        e(u,y,9,9,ink);e(u,y,7,7,j===p.x?gold:slate);e(u,y,5,5,dark);
      }
      const end=bottom-base>=80?176:clampX(p.x)*44+44;
      const tail=bottom-base>=80?bottom-46:bottom;
      cord(anchor-3,y,end-3,tail,ink,7);
      cord(anchor-1,y,end-1,tail,stem?teal:brass,4);
      cord(anchor,y,end,tail,stem?mint:gold,1);
      if(stem){
        for(const k of [-1,1]){
          const h=y+10;
          f([[x,h],[x+9*k,h-6],[x+15*k,h-6],[x+12*k,h-1],[x,h+2]],mint);
          line(x,h,x+11*k,h-4,teal,1);
        }
      }
      e(anchor,y,10,10,ink);e(anchor,y,8,8,stem?mint:gold);e(anchor,y,6,6,teal);e(anchor,y,3,3,cream);
      const cloudY=bottom-base>=83?bottom-17:base+13;
      const cloudX=bottom-base>=83?114:x<=176?290:62;
      FarmSixArt.draw(d,'yhwh',cloudX,cloudY,t,{look:'cloud',pose:plant?'cast':'idle',scale:bottom-base>=83?2:1});
      if(plant)for(let j=0;j<3;j++){
        const u=(.3*j+.98*t)%1;
        const sx=cloudX+(x-cloudX)*u,sy=cloudY-14+(y-cloudY+14)*u-22*sin(u*PI);
        dot(sx,sy,mint);
      }
      if(card?.x!=null){
        const u=xAt(card.x);
        dot(u+12,roll-10,gold);
      }
      r(0,-pad,352,30,ink);r(0,top-2,352,2,brass);
      const year=callYear(),where=banks[bank()][1];
      label(13,top-16,year,19,gold,'left');
      label(175,top-16,where,19,cream,'center',176);
      label(340,top-16,mode==='complete'?'LIVE':(bank()+1)+' / 9',18,mint,'right');
      r(0,bottom,352,28,ink);r(0,bottom,352,1,brass);
      label(8,bottom+14,'LINE',16,cream,'left');
      for(let i=0;i<4;i++)box(45+12*i,bottom+17-3*i,10,5+3*i,i<p.line?p.line===1?coral:mint:navy,dark);
      label(118,bottom+14,'SEEDS',16,cream,'left');
      for(let j=0;j<3;j++){
        if(j<p.seeds)stalk(168+j*14,bottom+15);
        else e(168+j*14,bottom+15,4,5,slate);
      }
      label(232,bottom+14,'RIFF',16,lilac,'left');
      for(let j=0;j<4;j++)label(274+19*j,bottom+14,j<p.notes?noteNames[tune[j]]:'·',19,j<p.notes?lilac:metal);
      d.restore();
    }
    restore();
    return {draw,input,tap,stop};
  }
  return {start};
})();
