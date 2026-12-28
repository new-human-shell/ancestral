/* A traveling harp and a line of closed belts. Every pitch has a
   length, and every turning arrow has a stationary version. */
'use strict';
window.FarmMeasureStrings=(()=>{
  const S=FarmMeasureState,M=FarmMeasureMachines,H=FarmMeasureHand,A=FarmMeasureArt,D=FarmMeasureSound;
  const {black,ink,dusk,delft,blue,sea,teal,wave,mint,foam,ice,shine,paper,cream,gold,lemon,peach,orange,red,brick,
    rust,berry,plum,brown,wood,clay,brass,pewter,steel,chalk,mist,violet,rose,grass,sage,leaf,fir,pool,water,slate,rain}=A.palette;
  const {grid,status,buttons,put,ribbon,fine}=H;
  const body=i=>i===3?grid('pin',3)+grid('lengths',5)+grid('notes',3):grid('axles',3)+grid('turn',2);
  const letter=i=>String.fromCharCode(65+i);
  function listen(X,kind){
    const line=kind==='original'?X.d.line:kind==='target'?M.target(X.d):kind==='one'?[X.q.l]:X.q.p;
    D.harp(line,.33,true);
    X.sound={kind,frame:X.n||0,line:line.slice()};
    X.root.redraw();
    X.notice((kind==='original'?'The first tune':kind==='target'?'The new tune':kind==='one'?'The sliding bridge':'Your tune')+
      (X.raw?'.':'   ·   '+line.map(x=>Math.round(M.hz(x))).join(' · ')+' Hz'));
  }
  function strings(X){
    const {root,d,q,go,raw}=X,p=q.p,l=q.l;
    const tag=raw?ribbon('Make the two rows agree',p.length===d.line.length?'A full strip':'The pale row first'):
      ribbon('Length '+l+'   ·   '+Math.round(M.hz(l))+' Hz','Pitch ratio '+M.ratio(24,l))+
      fine('First   '+d.line.join(' · ')+'     Now   '+(p.join(' · ')||'—')+'     Scale × '+d.open+' ÷ 24.');
    put(root,'line',tag);
    buttons(root,'pin',[
      ['Shorter',()=>go('length',l-1),'short','',null,l===6],
      ['Pluck',()=>go('pluck'),'pin',raw?'Keep note':p.length+' / '+d.line.length,null,p.length===d.line.length],
      ['Longer',()=>go('length',l+1),'long','',null,l===24]
    ]);
    buttons(root,'lengths',[24,18,16,12,8].map((v,i)=>[
      raw?['Full','Long','Middle','Half','High'][i]:String(v),()=>go('length',v),'length-'+v,'',v===l
    ]));
    buttons(root,'notes',[
      ['Hear first',()=>listen(X,'original'),'hear'],['This note',()=>listen(X,'one'),'voice'],
      d.open!==24&&['Hear new key',()=>listen(X,'target'),'transpose'],
      ['My tune',()=>listen(X,'mine'),'listen','',null,!p.length],
      ['Lift last',()=>go('lift'),'lift','',null,!p.length],
      ['Clear',()=>go('clear'),'clear','',null,!p.length],
      [S.read().sound?'Mute':'Sound on',()=>{D.enable(!S.read().sound);strings(X);},'sound']
    ]);
  }
  function drives(X){
    const {q,d,root,raw,go,v}=X;
    const spin=k=>k===1?'↻':k===-1?'↺':'·';
    put(root,'line',ribbon('Want   '+d.want.map(spin).join(' '),'Now   '+v.turns.slice(0,-1).map(spin).join(' '))+
      fine(raw?'Choose a belt to cross it. Start at the top and go clockwise.':
        'Crossings   '+v.flips+'   ·   Return '+spin(v.turns.at(-1))+'   ·   A dot accepts either way.'));
    buttons(root,'axles',q.cross.map((on,k)=>[
      letter(k)+(on?'   ×':'   ='),()=>go('swap',k),'belt-'+k,d.locks.includes(k)?'Fixed':on?'Crossed':'Plain',!!on,d.locks.includes(k)
    ]));
    buttons(root,'turn',[
      ['Try the crank',()=>go('test'),'test'],
      ['Trace a belt',()=>{
        X.at=((X.at??-1)+1)%d.want.length;X.root.redraw();
        const j=X.at,before=v.turns[j],after=v.turns[j+1];
        X.notice('Belt '+letter(j)+' takes '+spin(before)+' and gives '+spin(after)+'.'+
          (j===d.want.length-1?' The first axle needs ↻.':''));
      },'trace']
    ]);
  }
  const lengthAt=x=>M.clamp(Math.round((x-12)/7.5),6,24);
  const nail=l=>Math.round(12+7.5*l);
  function centers(d){
    const n=d.want.length;
    return d.want.map((_,i)=>A.ray(64,58,40,-Math.PI/2+i*A.TAU/n));
  }
  function links(d){
    const loc=centers(d),n=loc.length;
    return loc.map(([x,y],i)=>{
      const [u,v]=loc[(i+1)%n],ang=Math.atan2(v-y,u-x),ox=6*Math.sin(ang),oy=-6*Math.cos(ang);
      return {x,y,u,v,ox,oy,mx:(x+u)*.5,my:(y+v)*.5};
    });
  }
  function nearest(d,x,y){
    let at=0,best=Infinity;
    links(d).forEach(({mx,my},j)=>{
      const dist=(mx-x)**2+(my-y)**2;
      if(dist<best){at=j;best=dist;}
    });
    return at;
  }
  function tap(X,x,y){
    if(X.i===3){
      if(y<76)X.go('length',lengthAt(x));
      else if(y<95)listen(X,'original');
      else if(X.q.p.length)listen(X,'mine');
    }else{
      const j=nearest(X.d,x,y);
      if(X.d.locks.includes(j))X.notice('Belt '+letter(j)+' is riveted to the frame.');else X.go('swap',j);
    }
  }
  function effect(X,key,j){
    if(X.i===3){
      X.sound=null;
      if(key==='length'||key==='pluck')D.harp([X.q.l]);
      if(key==='pluck')return X.raw&&X.q.p.some((l,i)=>l!==X.v.line[i])?'Try lifting the last note and changing the bridge.':X.v.note;
      if(key==='length')return X.raw?'Try plucking here.':X.v.trail;
    }else{
      if(key==='swap'){D.key(6,j);X.at=j;}
      if(key==='test'){
        D.play(6,X.v.wrong?[213,160]:X.v.turns.map(d=>d>0?360:270),.13);
        return X.v.note;
      }
    }
    return '';
  }
  function harp(a,X,n){
    const {box,r,line,e,disk,text,w,h}=a,{d,q,v,raw,last}=X;
    const l=q.l,u=nail(l),strike=last&&(last.cmd==='pluck'||last.cmd==='length');
    const echo=X.sound,playing=echo?Math.floor((n-echo.frame)/3):-1;
    const flash=echo&&playing<echo.line.length&&playing>=0;
    const wobble=X.quiet?0:flash?2:strike?3*Math.max(0,1-(n-last.frame)*.14):0;
    a.fade(0,h,[ink,dusk,plum,brown]);
    box(3,3,w-6,71,clay,black,brass);
    box(7,7,w-14,62,brown,ink,brass);
    for(let i=0;i<24;i++){
      const x=nail(i);
      r(x,9,nail(i+1)-x-1,57,i%2?wood:clay);
      r(x+3,10,1,54,brass);r(x,22,1,12,i%3===0?cream:paper);
      if(!raw&&i>=6&&i%3===0)text(x,13,String(i),ink);
    }
    if(!raw)text(192,13,'24',ink);
    box(10,38,184,24,ink,black,brass);
    for(let k=0;k<3;k++){
      const y=43+k*6;
      r(12,y,179,1,slate);
      let old=y;
      for(let x=13;x<u;x++){
        const t=(x-12)/(u-12);
        const v=y+wobble*Math.sin(t*Math.PI*(k+1))*Math.cos(n*(k+1)*1.41);
        line(x-1,old,x,v,k===1?lemon:cream);old=v;
      }
      disk(12,y,1,brass);
    }
    box(u-2,32,5,31,teal,black,foam);disk(u,31,3,lemon,ink);
    r(12,32,u-12,2,gold);r(12,29,1,7,lemon);a.arrow(u,24,Math.PI*.5,cream,3);
    const source=flash&&echo.kind==='target'?echo.line:d.line;
    const count=source.length,width=Math.floor(186/count),start=Math.floor((w-count*width)*.5);
    for(let i=0;i<count;i++)for(let j=0;j<2;j++){
      const y=77+j*18,x=start+i*width,len=j?q.p[i]:source[i],present=j===1&&i===q.p.length;
      const lit=flash&&(echo.kind==='mine'?j:(echo.kind==='original'||echo.kind==='target')?!j:false)&&playing===i;
      const col=lit?lemon:present?gold:j?mint:cream;
      box(x,y,width,17,lit?brick:pool,present?lemon:black,col);
      if(!len){
        if(present)a.arrow(x+width/2,y+9,Math.PI/2,lemon,3);
        continue;
      }
      const pitch=Math.max(2,Math.round(len*.36)),finish=x+width-3;
      for(let u=x+3;u<=finish;u+=pitch)r(u,y+4,1,8,col);
      const amount=Math.floor((width-4)*len/24);
      r(x+2,y+13,amount,2,col);
    }
  }
  function dial(a,X,n){
    const {box,r,w,h,line,disk,ring,text,gear,arrow}=a,{d,q,v}=X;
    const turns=v.turns,c=centers(d),m=c.length,bands=links(d),R=m>=6?10:12;
    a.fade(0,h,[ink,pool,water,sea]);
    for(const [x,y] of c)disk(x,y,R+4,pool,black);
    for(let i=0;i<m;i++){
      const {x,y,u,v:ay,ox,oy,mx,my}=bands[i],on=q.cross[i],k=on?-1:1;
      const color=X.at===i?lemon:d.locks.includes(i)?steel:on?peach:mint;
      for(const side of [-1,1]){
        const a=x+side*ox,b=y+side*oy,g=u+side*k*ox,h=ay+side*k*oy;
        line(a-1,b-1,g-1,h-1,black,3);line(a,b,g,h,color);
      }
      const lx=mx+ox*1.6,ly=my+oy*1.6;
      box(lx-4,ly-4,9,10,d.locks.includes(i)?pewter:ink,black,color);text(lx,ly-2,letter(i),cream);
      if(d.locks.includes(i))disk(mx,my,2,brass,black);
    }
    const rot=v.wrong?0:n*.113;
    function head(x,y,R,dir,color){
      if(!dir)return disk(x,y,1,color);
      const a=dir===1?1.2:1.95;
      ring(x,y,R,color,1,a+1.2,a+5.7);
      arrow(x+dir*R,y+1,Math.PI/2,color,2);
    }
    for(let i=0;i<m;i++){
      const [x,y]=c[i];
      gear(x,y,R,rot*turns[i],i?brass:mint,8,4);
      const match=!d.want[i]||d.want[i]===turns[i];
      disk(x,y,6,match?leaf:brick,black);head(x,y,4,turns[i],cream);
    }
    disk(64,58,10,v.wrong?brick:teal,black);r(61,57,7,2,paper);
    if(v.wrong)r(63,54,2,8,paper);else head(64,58,7,1,paper);
    box(127,4,w-131,h-8,ink,black,brass);
    text(164,10,'ARROWS',gold);
    for(let i=0;i<m;i++){
      const y=23+i*11;
      text(139,y-2,letter(i),cream);head(155,y,4,d.want[i],paper);
      head(175,y,4,turns[i],d.want[i]&&turns[i]!==d.want[i]?peach:mint);
      if(!d.want[i]||d.want[i]===turns[i])r(189,y-1,3,3,mint);
    }
    text(164,100,v.wrong?'JAM':v.done?'READY':'TEST',v.wrong?peach:mint);
  }
  const controls=X=>X.i===3?strings(X):drives(X);
  const draw=(a,X,n)=>X.i===3?harp(a,X,n):dial(a,X,n);
  return {body,controls,effect,tap,lengthAt,nearest,draw};
})();
