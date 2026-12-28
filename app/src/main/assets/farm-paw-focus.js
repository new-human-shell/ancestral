/* The Orange Minute · a later film made with the people in it.
   This is a little two-frame camera. We must keep the same framing
   through two consecutive moments, including a possible paper patch. */
'use strict';
window.FarmPawFocus=(()=>{
  const cols=7,rows=4,beats=6;
  const dims=q=>q.turn?[2,3]:[3,2];
  const x=p=>p%cols,y=p=>Math.floor(p/cols);
  const inside=(q,p)=>{
    const [w,h]=dims(q),dx=x(p)-q.x,dy=y(p)-q.y;
    return dx>=0&&dy>=0&&dx<w&&dy<h?dy*w+dx:-1;
  };
  const visible=(q,p)=>inside(q,p)>=0&&inside(q,p)!==q.patch;
  const past=n=>(n+beats-1)%beats;
  const next=n=>(n+1)%beats;
  const stage=(s,n)=>s.pieces.map(v=>({...v,p:v.path[n%v.path.length]}));
  const seed=()=>({x:0,y:1,turn:0,patch:-1,frame:0});
  const clamp=(x,n)=>Number.isInteger(x)?Math.max(0,Math.min(n,x)):0;
  const clean=q=>{
    const turn=q?.turn===1?1:0,[w,h]=dims({turn});
    return {turn,x:clamp(q?.x,cols-w),y:clamp(q?.y,rows-h),frame:clamp(q?.frame,beats-1),
      patch:Number.isInteger(q?.patch)&&q.patch>=0&&q.patch<6?q.patch:-1};
  };
  const key=q=>[q.x,q.y,q.turn,q.frame,q.patch].join('.');
  const buttons={l:'Left',r:'Right',u:'Up',d:'Down',t:'Turn',n:'Next',b:'Back',x:'Patch'};
  function move(s,q,k){
    const p={...q};
    switch(k){
      case 'l':p.x--;break;
      case 'r':p.x++;break;
      case 'u':p.y--;break;
      case 'd':p.y++;break;
      case 't':p.turn=1-p.turn;p.patch=-1;break;
      case 'n':p.frame=next(p.frame);break;
      case 'b':p.frame=past(p.frame);break;
      case 'x':
        if(!s.patch)return null;
        p.patch=(p.patch+2)%7-1;break;
      default:return null;
    }
    const n=clean(p);
    return key(n)===key(q)?null:n;
  }
  function tap(s,q,p){
    if(!Number.isInteger(p)||p<0||p>=28)return q;
    const insideIndex=inside(q,p);
    if(s.patch&&insideIndex>=0)return {...q,patch:q.patch===insideIndex?-1:insideIndex};
    const [w,h]=dims(q);
    return clean({...q,x:x(p)-Math.floor(w/2),y:y(p)-Math.floor(h/2)});
  }
  function expose(s,q){
    const shots=[q.frame,next(q.frame)].map(frame=>{
      const pieces=stage(s,frame).map(u=>({...u,lit:visible(q,u.p)}));
      const miss=pieces.filter(v=>v.lit!==v.keep);
      return {frame,pieces,miss,ok:!miss.length};
    });
    return {shots,done:shots.every(v=>v.ok)};
  }
  function plan(s,q){
    const checked=new Set([key(q)]),queue=[[q,'']];
    for(let j=0;j<queue.length;j++){
      const [p,path]=queue[j];
      if(expose(s,p).done)return path;
      for(const k of 'lrudtnbx'){
        const v=move(s,p,k);
        if(!v||checked.has(key(v)))continue;
        checked.add(key(v));queue.push([v,path+k]);
      }
    }
    return null;
  }
  function options(s){
    const out=[];
    for(let turn=0;turn<2;turn++){
      const [w,h]=dims({turn});
      for(let x=0;x<=cols-w;x++)for(let y=0;y<=rows-h;y++){
        for(let frame=0;frame<beats;frame++)for(let patch=-1;patch<(s.patch?6:0);patch++){
          const q={turn,x,y,frame,patch};
          if(expose(s,q).done)out.push(q);
        }
      }
    }
    return out;
  }
  // A path gives the bay on successive frames of a six-frame loop.
  const piece=(kind,name,keep,row,path)=>({kind,name,keep,path:path.map(x=>7*row+x)});
  const arcs=[
    {
      title:'The cup with a handle',voice:'mei',room:'Kitchen',patch:false,
      request:'May I have the bit where the two cups get mixed up? There’s an address on the envelope. Trim that off for me.',
      echo:'I used to worry about whose was whose. Then one morning I saw two different people reach for the same one and both apologise to the cup.',
      pieces:[
        piece('cup','white cup',true,2,[1,2,2,3,2,1]),
        piece('red','red cup',true,2,[3,4,3,4,5,4]),
        piece('post','envelope',false,2,[0])
      ]
    },
    {
      title:'The passenger upstairs',voice:'tracy',room:'The bus',patch:false,
      request:'Keep the two books on different decks of the bus. Leave the little advertisement for my book on the platform. It makes a claim I’ve never been able to back up.',
      echo:'I said it would keep you reading all night. It took one gentleman nearly seven months, but he was commuting.',
      pieces:[
        piece('bluebook','blue book',true,0,[2,3,4,5,5,4]),
        piece('redbook','red book',true,2,[4,5,5,4,3,3]),
        piece('ad','placard',false,1,[1,2,3,3,2,1])
      ]
    },
    {
      title:'A coat with a sound',voice:'eli',room:'The landing',patch:false,
      request:'One bell on my coat. Another on the wall. Can you trim off the knob and the chap with the key? I believe he’s still at the wrong door.',
      echo:'I had the right key. I was on the wrong floor. And yes, I did spend a perfectly good afternoon worrying about where you’d point that thing.',
      pieces:[
        piece('zip','zipper bell',true,2,[2,3,4,5,4,3]),
        piece('bell','wall bell',true,1,[5]),
        piece('eli','key search',false,2,[1,2,2,3,2,1]),
        piece('lock','doorknob',false,1,[3])
      ]
    },
    {
      title:'The other reel',voice:'ramya',room:'The booth',patch:true,
      request:'I’d like to see both spools turning. Can we cover the title card? They’ve written the ending on it.',
      echo:'When the spools are turning I can play any picture I like in my head. Which ending did you get?',
      pieces:[
        piece('spool','first spool',true,1,[2]),
        piece('spool','second spool',true,1,[4]),
        piece('card','title card',false,1,[3]),
        piece('finger','my hand',false,2,[1,2,3,4,3,2])
      ]
    },
    {
      title:'The good red sock',voice:'eva',room:'Wash day',patch:true,
      request:'There’s a sock and a shadow. I want to see who gets to the post first. Leave the rest of the wash on the line, will you?',
      echo:'I’ve always liked seeing a friend go past my window in a coat I gave them. It takes much longer to recognise a coat on a clothesline.',
      pieces:[
        piece('sock','red sock',true,1,[1,2,3,3,2,1]),
        piece('shade','sock shadow',true,2,[3,4,4,5,4,3]),
        piece('wash','washing',false,1,[4]),
        piece('hat','new hat',false,2,[1])
      ]
    },
    {
      title:'An appointment in a pear tree',voice:'mira',room:'Pear Tree Court',patch:true,
      request:'There was a lovely moment with two birds. The upper one thought it was meeting a pear. Please leave my lunch, the apple core and the neighbour upstairs to themselves.',
      echo:'The lower one thought so too. At the very end you can see them working out how to divide it.',
      pieces:[
        piece('bird','blackbird',true,0,[3,4,5,5,4,3]),
        piece('bluebird','bluebird',true,2,[2,3,4,5,5,4]),
        piece('home','neighbour',false,1,[4]),
        piece('pie','lunch',false,2,[1]),
        piece('apple','apple core',false,1,[2])
      ]
    },
    {
      title:'Something like a visit',voice:'jing',room:'Room 2',patch:true,
      request:'My hand and the end of the thread. Both pages of the letter were meant for one person and I’d rather not take my own picture.',
      echo:'See how in the first frame my hand is shaped like a question? The second time it’s the same hand, only heavier.',
      pieces:[
        piece('hand','my hand',true,2,[3,2,1,1,2,3]),
        piece('thread','orange thread',true,0,[4,3,2,2,3,4]),
        piece('diary','letter',false,1,[2]),
        piece('jing','my face',false,2,[2,1,0,0,1,2]),
        piece('note','first page',false,1,[4])
      ]
    }
  ];
  return {cols,rows,beats,dims,x,y,inside,visible,past,next,stage,seed,clean,key,buttons,move,tap,expose,plan,options,arcs};
})();
