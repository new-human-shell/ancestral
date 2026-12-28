/* Blank experimental paper. A recipe with no construction is welcome
   here. A visitor can return a witness or the reason a request failed. */
'use strict';
window.FarmMeasureLab=(()=>{
  const S=FarmMeasureState,H=FarmMeasureHand,M=FarmMeasureMachines,A=FarmMeasureArt,C=FarmMeasureCast,D=FarmMeasureSound;
  const B=()=>FarmMeasureBench;
  const {page,ribbon,slip,grid,text,fine,status,buttons,put,field,get}=H;
  const title=i=>'My '+B().cells[i];
  const stop=['The notebook',shelf,'shelf'];
  const formats=['Make a meeting place','Lay out a post road','Draw a drying floor','Write a tune','Build a lift','Design a shower','Rig a belt line'];
  const blank=(i,seed=0)=>({d:seed?M.alternate(i,seed):M.layout(i,1),at:0,seed});
  function lab(){
    const s=S.read();
    page('The workroom',ribbon('Seven blank machines',s.papers.length+' / 28 filed')+
      text('Make your own experiment and see if it can be done. Give it to somebody on the night shift. After one bell they’ll have an answer or a good objection.')+
      fine('You can make a tune, draw a street, try an impossible order. Your working copy here is separate from the requests in town.'),[
        stop,...formats.map((label,i)=>[label,()=>design(i),'make-'+i,s.boards[i]?'Continue my design':'An empty page']),
        H.night,H.wall,H.tools,H.guide,H.back
      ],'note');
  }
  function design(i){
    const s=S.read(),holder=s.boards[i]??=blank(i),d=holder.d;
    const {clamp,show,wrap,list}=M;
    const work=B().bank(i);
    const X={i,j:3,s,raw:false,d,design:true,quiet:H.quiet(),n:0,q:M.start(i,d).q};
    X.v=M.inspect(i,d,X.q);
    const pic=X.pic={kind:'invent',h:116,i,alt:formats[i],rate:170,custom:(a,s,p,n)=>work.draw(a,X,n)};
    const root=X.root=page(formats[i],status('tag')+grid('tools',2)+grid('slots',4)+grid('parts',3)+status('idea'),[
      ['Try this request',open,'open'],
      ['File the design',()=>file({...M.start(i,d),j:3}),'file'],
      ['Could anyone do this?',()=>judge(),'judge'],
      ['Another starting point',()=>swap(true),'fresh'],
      ['Start with the original',()=>swap(false),'reset'],stop,H.lab,H.guide,H.back
    ],pic);
    function swap(fresh){
      const seed=fresh?(holder.seed||0)+1:0;
      s.boards[i]=blank(i,seed);S.write(s);design(i);
    }
    function open(){
      const old=s.sheets[i+'-3'];
      B().begin(i,3,!old||JSON.stringify(d)!==JSON.stringify(old.d));
    }
    function judge(){
      const sample=M.trial(i,d);
      put(root,'idea',sample.result.done?slip('A way through','There is a construction. Try it yourself or ask to see one move at a time.'):
        slip('Something in the request',M.why(i,d)));
    }
    const change=fn=>()=>{fn();refresh();};
    function selected(a){holder.at=clamp(a,0,31);refresh();}
    function refresh(msg=''){
      X.q=M.start(i,d).q;X.v=M.inspect(i,d,X.q);
      let at=holder.at,bits=[],adjust=[],keys=[],notice='',header='',side='';
      const pair=(list,label,id,v,min,max,set,delta=1)=>{
        for(const u of [-1,1])list.push([(u>0?'＋ ':'− ')+label,change(()=>set(clamp(v+u*delta,min,max))),
          id+(u<0?'-less':'-more'),show(v),null,u<0?v<=min:v>=max]);
      };
      const slots=(values,k)=>values.map((v,j)=>[String(v),()=>selected(j),'at-'+j,k+' '+(j+1),at===j]);
      const flip=(list,label,id,fn,state,caption='')=>list.push([label,change(fn),id,caption,state]);
      if(i===0){
        header='The lamp at '+d.g;side='Terrace of 24';
        pair(bits,'Red','red',d.a,2,6,v=>d.a=v);pair(bits,'Blue','blue',d.b,2,6,v=>d.b=v);
        pair(bits,'Line','line',d.g,3,22,v=>d.g=v);
        flip(bits,d.back?'From both ends':'Same end','back',()=>d.back=!d.back,d.back);
        flip(bits,d.trim?'Short heels':'Ordinary boots','heel',()=>d.trim=!d.trim,d.trim);
        notice='Tap the terrace to move the brass marker. The short heels may be used separately.';
      }else if(i===1){
        at=holder.at=Math.min(at,d.marks.length-1);
        header='Loaded road per turn';side=M.roll(d)+' slats';
        pair(bits,'Rim','rim',d.rim,6,14,v=>d.rim=v);pair(bits,'Load','load',d.load,0,3,v=>d.load=v);
        keys=slots(d.marks.map(show),'Stop');
        const mark=d.marks[at];
        pair(adjust,'Slats','stop',mark,.25,64,v=>d.marks[at]=v,.25);
        const add=()=>{d.marks[at]=clamp(mark+1,.25,64);};
        adjust.push(['＋ 1',change(add),'leap'],['Add stop',change(()=>{
          d.marks.push(Math.min(64,d.marks.at(-1)+M.roll(d)));holder.at=d.marks.length-1;
        }),'plus','',null,d.marks.length>=5],['Lift stop',change(()=>{
          d.marks.splice(at,1);holder.at=0;
        }),'minus','',null,d.marks.length===1]);
        notice='The load shortens the measured rollout. Choose a stop and move it by a quarter slat. Stops go in the order shown.';
      }else if(i===2){
        at=holder.at=Math.min(19,at);X.q.at=at;
        header='Floor '+(1+at%5)+' · '+(1+Math.floor(at/5));side=d.holes.length+' baskets';
        pair(bits,'Tables','tables',d.need,2,8,v=>d.need=v);
        pair(bits,'Free sides','sides',d.edge,4,20,v=>d.edge=v);
        keys=['↑','→','↓','←'].map((lab,j)=>[lab,()=>{
          M.move({i,d,q:X.q,steps:0},'move',j);selected(X.q.at);
        },'move-'+j]);
        adjust.push(['Fix here',change(()=>{d.peg=at;d.holes=d.holes.filter(k=>k!==at);}),
          'peg','Brass table',d.peg===at],
          [d.holes.includes(at)?'Open':'Block',change(()=>{
            d.holes=d.holes.includes(at)?d.holes.filter(k=>k!==at):d.holes.concat(at);
          }),'block','Basket',d.holes.includes(at),d.peg===at],
          ['Clear',change(()=>d.holes=[]),'clear','Baskets']);
        notice='Choose a space by tapping it or moving the frame. A basket marks a place no table can go.';
      }else if(i===3){
        at=holder.at=Math.min(at,d.line.length-1);
        header='Scale × '+d.open+' ÷ 24';side=d.line.length+' / 12';
        pair(bits,'New key','open',d.open,12,24,v=>d.open=v);
        X.q.l=d.line[at];X.v=M.inspect(i,d,X.q);
        keys=slots(d.line,'Note');
        pair(adjust,'Length','note',d.line[at],6,24,v=>d.line[at]=v);
        adjust.push(['Repeat',change(()=>{d.line.splice(at,0,d.line[at]);holder.at=at+1;}),'plus','',null,d.line.length>=12],
          ['Lift',change(()=>{d.line.splice(at,1);holder.at=0;}),'minus','',null,d.line.length<=1],
          ['Hear it',()=>D.harp(d.line,.275,true),'hear'],['New key',()=>D.harp(M.target(d),.275,true),'key']);
        notice='Choose a note, then tap the string or change its length. A new key multiplies every length by the scale shown above. A fraction may fall between the notches.';
      }else if(i===4){
        header='Height in floors';side=M.show(d.a)+' × t² '+M.signed(d.b)+' × t';
        pair(bits,'Curve','curve',d.a,-4,4,v=>d.a=v);
        pair(bits,'Start','slope',d.b,-6,8,v=>d.b=v);
        pair(bits,'Beat','time',d.t,1,5,v=>d.t=v);
        notice='Start changes the first velocity. Curve changes how it grows. Try dropping the page, or taking it exactly at the top of its trip.';
      }else if(i===5){
        at=holder.at=Math.min(8,at);X.q.at=Math.min(7,at);X.q.split=[1,1,1,1];X.v=M.inspect(i,d,X.q);
        header='Rate at '+show(at/2)+' min';side=d.rates[at]+' cups a minute';
        keys=slots(d.rates,'Mark');
        pair(adjust,'Flow','rate',d.rates[at],0,6,v=>d.rates[at]=v);
        adjust.push(['Reverse',change(()=>d.rates.reverse()),'reverse']);
        notice='Tap the graph at the height you want, or pick an instant and adjust its rate. All nine marks are half a minute apart.';
      }else{
        const n=d.want.length;at=holder.at=Math.min(n-1,at);
        header='From wheel '+(at+1);side='Belt '+String.fromCharCode(65+at);
        bits.push(['Add wheel',change(()=>{
          d.first.push(0);d.want.push(0);holder.at=n;
        }),'plus','',null,n>=7],['Take off last',change(()=>{
          d.first.pop();d.want.pop();d.locks=d.locks.filter(k=>k<n-1);holder.at=0;
        }),'minus','',null,n<=3]);
        keys=slots(d.want.map(v=>v?(v===1?'↻':'↺'):'Either'),'Axle');
        adjust.push(['Arrow',change(()=>d.want[at]=d.want[at]===1?-1:d.want[at]+1),
          'dir','Wanted',null,at===0],['Cross',change(()=>d.first[at]^=1),'swap','Belt',!!d.first[at]],
          ['Rivet',change(()=>{
            d.locks=d.locks.includes(at)?d.locks.filter(k=>k!==at):d.locks.concat(at);
          }),'lock','Fixed',d.locks.includes(at)]);
        notice='Choose an axle. Set the painted arrow or change its outgoing belt. The first axle always turns clockwise. Rivets pin belts, even when crossed.';
      }
      X.designAt=at;S.write(s);
      put(root,'tag',ribbon(header,side));
      buttons(root,'tools',bits);buttons(root,'slots',keys);buttons(root,'parts',adjust);
      put(root,'idea',fine(msg||notice));root.redraw();
    }
    H.touch(root,(x,y)=>{
      const at=holder.at;
      if(i===0)d.g=clamp(Math.round((x-18)/7),3,22);
      else if(i===2){
        const k=FarmMeasureLanes.floorAt(x,y);if(k<0)return;holder.at=k;
      }else if(i===3)d.line[at]=FarmMeasureStrings.lengthAt(x);
      else if(i===5){
        const p=FarmMeasureWater.tapPoint(x,y);holder.at=p.j;d.rates[p.j]=p.v;
      }else if(i===6){
        holder.at=FarmMeasureStrings.nearest(d,x,y);
      }else return;
      refresh();
    });refresh();
  }
  function file(card){
    const {i,d}=card,s=S.read();
    if(s.papers.length>=28)return page('The book is full',text('Your design is still on the desk. Take out a sheet from the notebook to make space.'),[stop,H.lab,H.back],'note');
    const sheet=s.boards[i]??=blank(i);
    const root=page('Sign the page',text(B().objective(card))+field('title','Title of this experiment',40,sheet.title||title(i))+
      field('note','A suggestion or a question',150,sheet.note||'',true)+
      fine('A copy stays in this book, even if you change the design. The notebook and its visitors live inside the game.'),[
        ['File a copy',()=>{
          const id=++s.serial,name=get(root,'title').value.trim()||title(i),note=get(root,'note').value.trim();
          s.papers.unshift({i,id,name,note,d:M.copy(d),at:s.clock});
          S.note(s,'A new page in the notebook. “'+name+'”.');
          delete sheet.title;delete sheet.note;
          S.write(s);paper(id);
        },'keep'],['Return to the workroom',()=>design(i),'edit'],H.lab,H.back
      ],{kind:'note',i});
    for(const k of ['title','note'])get(root,k).oninput=e=>{sheet[k]=e.target.value;S.write(s);};
  }
  function shelf(){
    const s=S.read();
    page('The notebook',ribbon('Copies',s.papers.length+' / 28')+
      text(s.papers.length?'Open a page to try the problem again. A margin in a different hand means someone else had a go.':
        'The first page is blank. Design something you’d like another person to try.'),[
        ...s.papers.map(v=>[v.name,()=>paper(v.id),'file-'+v.id,S.tools[v.i].title+(v.to?'   ·   '+C.name(v.to):'')]),
        H.lab,H.night,H.tools,H.guide,H.back
      ],'note');
  }
  const byId=(s,id)=>s.papers.find(v=>v.id===id);
  function paper(id){
    const s=S.read(),v=byId(s,id);
    if(!v)return shelf();
    const {i,d,note,name}=v;
    page(name,ribbon(S.tools[i].title,'Page '+v.id)+text(B().objective({i,d,j:5}))+
      (note?slip('At the foot of the page',note):'')+
      (v.solved?slip('Your solution',v.solved):'')+
      (v.to?fine(C.name(v.to)+(s.clock>v.left?' wrote on the back.':' will have a look by the next bell.')):''),
      [
        ['Try the experiment',()=>B().begin(i,5,false,id),'try'],
        v.to&&[s.clock<=v.left?'Wait for the next bell':'Read the reply',()=>{
          if(s.clock<=v.left)S.step(s);
          reply(id);
        },'reply',C.name(v.to)],
        !v.to&&['Lend this page',()=>lend(id),'lend','Ask a visitor to try it'],
        ['Return it to the bench',()=>fork(v),'copy'],
        ['Take this page out',()=>remove(id),'remove'],stop,H.lab,H.guide,H.back
      ],{kind:'note',i});
  }
  function fork(v){
    const {i,d}=v,s=S.read();
    page('A fresh working copy',text('Put “'+v.name+'” on the '+B().cells[i]+' bench? This replaces the working design there. The pages in the notebook stay where they are.'),[
      ['Set it out',()=>{s.boards[i]={d:M.copy(d),at:0,seed:0};S.write(s);design(i);},'copy'],
      ['Keep my current design',()=>paper(v.id),'back'],stop,H.back
    ],{kind:'note',i});
  }
  function remove(id){
    const s=S.read(),v=byId(s,id);
    page('Take out the page?',text('This takes “'+v.name+'” and the writing on the back out of your notebook. The workbench stays as it is.'),[
      ['Leave it in the notebook',()=>paper(id),'back'],
      ['Take out this page',()=>{
        s.papers=s.papers.filter(k=>k.id!==id);delete s.sheets[v.i+'-5-'+id];
        S.write(s);shelf();
      },'take'],H.back
    ],'note');
  }

  function lend(id){
    const s=S.read(),v=byId(s,id),{i}=v;
    page('A question on the back',text('Lend a copy to somebody in this room. They can try a construction or send back a useful objection.')+
      fine('There is no mail service out of the Book.'),[
        ...S.tools[i].pair.map(k=>[C.name(k),()=>{v.to=k;v.left=s.clock;S.write(s);paper(id);},'give-'+k]),
        ['Leave it with me',()=>paper(id),'back'],stop,H.back
      ],{kind:'pair',i});
  }
  const remarks=[
    ['I started with the landing and put in the footprints backward. We should do it that way with the stairs.',
      'I sent a letter to the middle first. Then I walked to the letter.'],
    ['I put a little paper flag on the spoke so I’d know when it came round. Beautiful little thing. Stayed on for almost the entire trip.',
      'You can tell which copy I used to measure the road. Look at the condition of the spine.'],
    ['I did the whole thing with shortbread on the kitchen table. I’m going to have to start again.',
      'One cloth underneath for each new seam. Good thing I read it the second time.'],
    ['I put the original in my left ear and yours in my right. It’s a good thing I had a pencil in one hand.',
      'I’ve put little lines on the wood where the new notes go. Don’t let anyone polish them out.'],
    ['I tried standing still and watching one shelf go by. That’s when I noticed what the other one was doing.',
      'There’s a crease at the exact place where the two paths meet. I didn’t make it.'],
    ['I got all these glasses out so we could keep a picture of what went past the window.',
      'I took it half a minute at a time. I’m a little behind with everything else now.'],
    ['I made the people in the last row pass a hat round to see which way it came back. Very popular.',
      'Everything was quiet after I’d got the arrows sorted out. I miss the noise a little.']
  ];
  function reply(id){
    const s=S.read(),v=byId(s,id);
    if(!v?.to||s.clock<=v.left)return paper(id);
    const {i,d,to}=v,res=M.trial(i,d),ok=res.result.done;
    if(!v.seen){
      v.seen=true;S.note(s,'The margin of “'+v.name+'” came back in '+C.name(to)+'’s hand.');
      S.award('loan','A neighbor tried one of our experiments and gave the paper back.');S.write(s);
    }
    page(v.name,H.speak(to,ok?remarks[i][S.tools[i].pair.indexOf(to)]:
      'I went back to the beginning and looked at what I was allowed to change. Have a look at the bit I circled.')+
      (ok?slip('A construction',res.result.answer):slip('An objection',M.why(i,d))),[
        ok&&['Play their construction',()=>playback(id,res.path),'watch',res.path.length+' moves'],
        ['Try it myself',()=>B().begin(i,5,true,id),'try'],
        ['Make a different version',()=>fork(v),'copy'],['The front',()=>paper(id),'front'],stop,H.back
      ],{kind:'pair',i,people:[to]});
  }
  function playback(id,path){
    const s=S.read(),v=byId(s,id),{i,d}=v;
    const ctx={i,j:5,s,d,n:0,v:null,q:null,raw:false,quiet:H.quiet()};
    const pic=ctx.pic={kind:'show',h:116,i,static:true,custom:(a,s,p,n)=>B().bank(i).draw(a,ctx,n)};
    let at=0,timer=0,playing=false;
    const state=to=>{
      const sheet=M.start(i,d);
      for(const [k,n] of path.slice(0,to))M.move(sheet,k,n);
      ctx.q=sheet.q;ctx.v=M.inspect(i,d,ctx.q);
    };
    state(0);
    const root=page(v.name,status('read')+grid('play',3)+fine('This is a separate sheet. Your own moves in the notebook stay put.'),[
      ['The reply',()=>reply(id),'reply'],stop,H.back
    ],pic);
    function pause(){if(timer)clearTimeout(timer);timer=0;playing=false;}
    function next(){
      if(root.isConnected===false)return pause();
      at=Math.min(at+1,path.length);state(at);
      if(i===3&&path[at-1]?.[0]==='pluck')D.harp([ctx.q.l]);
      if(at===path.length)pause();
      redraw();
      if(playing)timer=setTimeout(next,460);
    }
    function redraw(){
      put(root,'read',ribbon(C.name(v.to),at+' / '+path.length)+fine(ctx.v.trail));
      buttons(root,'play',[
        ['Previous',()=>{pause();at=Math.max(0,at-1);state(at);redraw();},'prev','',null,!at],
        [playing?'Pause':'Play',()=>{
          if(playing){pause();return redraw();}
          if(at===path.length)at=0;
          playing=true;next();
        },'run'],['Next',()=>{pause();next();},'step','',null,at===path.length],
        ['First',()=>{pause();at=0;state(0);redraw();},'start'],
        ['Last',()=>{pause();at=path.length;state(at);redraw();},'end'],
        ['Try',()=>{pause();B().begin(i,5,false,id);},'try']
      ]);
      root.redraw();
    }
    redraw();
  }
  function result(card,v){
    const {i,j,id}=card,s=S.read();
    if(j===4){
      const round=current(s),key=round.done[i];
      if(!key){
        round.done[i]={at:s.clock,answer:v.answer};
        S.note(s,'On the night sheet at '+S.tools[i].title+'. '+v.answer+'.');
        if(Object.keys(round.done).length===7){
          s.rounds++;S.award('round','On a new night seven different jobs went home with the regulars.');
        }
        S.step(s);
      }
      return page('A new entry',ribbon(S.tools[i].title,Object.keys(round.done).length+' / 7')+
        slip('The night sheet',v.answer)+text(daily[i][1]),[H.night,H.lab,H.guide,H.back],{kind:'note',i});
    }
    if(j===5){
      const row=byId(s,id);
      if(row){row.solved=v.answer;S.write(s);}
    }
    page('A working construction',slip(S.tool(s,i),v.answer)+text('If you make one small change, how much of the answer will stay put?'),[
      j===3?['Keep this version',()=>file(card),'file']:['Put it back',()=>paper(id),'paper'],
      j===3?['Change a detail',()=>design(i),'change']:['Try a variation',()=>fork(byId(s,id)),'copy'],
      H.lab,H.night,H.guide,H.back
    ],{kind:'note',i});
  }
  const daily=[
    ['The temporary stop','Somebody chalks an arrow on the first step and comes to stand beside you.'],
    ['The parcel train','There’s a very small tremor in each front door as the parcels go through.'],
    ['The evening line','A breeze comes up. All along the table the cloths stir at once.'],
    ['A call on the wire','The little tune gets into the wires over the junction.'],
    ['A window in motion','There’s a note in the other basket. It says do it again.'],
    ['The night gauge','A lamp lights in the water opposite the sluice.'],
    ['The clock at the back','The clockmaker sits still for the first time this evening.']
  ];
  function current(s){
    if(!s.nightly.seed)s.nightly={seed:S.night(s)+s.rounds*53,done:{},from:S.night(s)};
    return s.nightly;
  }
  function round(){
    const s=S.read(),r=current(s),number=Object.keys(r.done).length,full=number===7;S.write(s);
    page('The night orders',H.date(s)+ribbon('Sheet from night '+r.from,number+' / 7')+
      text(full?'A whole sheet of work from the baths. There’s another one in the rack when you feel like it.':
        'The night crew keep leaving little cases on the shelf. The sheet stays here until you’ve made what you want of it.')+
      fine('Fresh arrangements each round. A bell passes when you turn in an order. You can still visit your regular benches.'),[
        full&&['Take a fresh sheet',()=>{s.nightly={};S.write(s);round();},'fresh'],
        ...daily.map(([title],i)=>[(r.done[i]?'✓ ':'')+title,()=>B().begin(i,4),'order-'+i,
          r.done[i]?.answer||B().objective({i,j:4,d:M.layout(i,4,r.seed)})]),
        H.lab,H.rooms,H.guide,H.back
      ],'note');
  }
  FarmLife.register({'measure-lab':lab,'measure-notebook':shelf,'measure-round':round});
  return {lab,design,shelf,stop,file,fork,paper,reply,playback,result,round,current};
})();
