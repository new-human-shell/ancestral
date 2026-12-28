/* For a closer look the paper-lift graph scales both axes about the
   instant of handoff. The changing height per beat stays legible even
   at the smallest interval. Gold lines on the flow graph mark capacity. */
'use strict';
window.FarmMeasureWater=(()=>{
  const H=FarmMeasureHand,M=FarmMeasureMachines,A=FarmMeasureArt,D=FarmMeasureSound;
  const {black,ink,dusk,delft,blue,sea,teal,wave,mint,foam,ice,shine,paper,cream,gold,lemon,peach,orange,red,brick,
    rust,berry,plum,brown,wood,clay,brass,pewter,steel,chalk,mist,violet,rose,grass,sage,leaf,fir,pool,water,slate,rain}=A.palette;
  const {grid,buttons,put,ribbon,fine}=H;
  const {clamp,show}=M,N=FarmArt.noise;
  const body=i=>i===4?grid('lens',3)+grid('belt',2)+grid('paper',2):
    grid('trays',3)+grid('pour',3)+grid('pick',2);
  function carriage(X){
    const {q,d,v,root,go,raw}=X;
    const slopes=show(v.left)+'   |   '+show(v.right);
    put(root,'line',raw?ribbon('Bring the slopes together',q.side<0?'Before':'After'):
      ribbon('Blue '+M.signed(q.v)+'   ·   Beat '+d.t,'Window '+show(M.small(q)))+
      fine('Red before and after   '+slopes+' floors per beat.'));
    buttons(root,'lens',[
      ['Closer',()=>go('zoom',1),'near',raw?'Half':show(M.small(q)/2),null,q.zoom===6],
      ['Wider',()=>go('zoom',-1),'far','',null,!q.zoom],
      [q.side<0?'Look after':'Look before',()=>go('side'),'side']
    ]);
    buttons(root,'belt',[
      ...[-1,1,-5,5].map((n,j)=>[raw?['Tilt down','Tilt up','Far down','Far up'][j]:M.signed(n)+' floors',
        ()=>go('v',n),'v-'+j,'',null,q.v===Math.sign(n)*24])
    ]);
    buttons(root,'paper',[
      ['Hand over',()=>go('launch'),'launch'],
      ['See this bit',()=>go('trace'),'trace',raw?'A short trip':show(M.chord(d,q,q.side))+' on this side']
    ]);
  }
  function cistern(X){
    const {q,d,v,root,go,raw}=X,sel=v.selected,bent=sel.bent,h=sel.h/2;
    put(root,'line',raw?ribbon('Water and the gold edge',sel.fit?'This tray fits':bent?'A bend':'Move the ledge'):
      ribbon('From '+show(sel.j/2)+' to '+show((sel.j+sel.step)/2)+' min','Height '+show(h))+
      fine('Flow from '+sel.left+' to '+sel.right+'   ·   '+v.trail+'.'));
    buttons(root,'trays',[
      ['← Tray',()=>go('next',-1),'prev'],
      [q.split[sel.j>>1]?'Join':'Half',()=>go('hinge',sel.j),'hinge',raw?'Hinge':q.split[sel.j>>1]?'One minute':'Split minute'],
      ['Tray →',()=>go('next',1),'next']
    ]);
    buttons(root,'pour',[
      [raw?'Lower':'− ½',()=>go('up',-1),'down','',null,!sel.h],
      [raw?'Lift':'＋ ½',()=>go('up',1),'up','',null,sel.h===12],
      ['Compare',()=>go('compare'),'compare',raw?'One tray':show(sel.capacity/4)+' cups']
    ]);
    buttons(root,'pick',[
      ['All at left',()=>go('left'),'left','Starting rates'],
      ['All at right',()=>go('right'),'right','Ending rates']
    ]);
  }
  function scale(X){
    const {d,q}=X,h=M.small(q),at=M.height(d,d.t);
    const range=Math.max(3,Math.abs(M.slope(d))+h*Math.abs(d.a),Math.abs(q.v))*1.15;
    const y=value=>56-(value-at)*45/(h*range);
    return {h,at,range,y};
  }
  function tapPoint(x,y){
    return {j:clamp(Math.round((x-14)/22),0,8),v:clamp(Math.round((94-y)/12),0,6)};
  }
  function tap(X,x,y){
    if(X.i===4){
      if(x>136)return X.go('launch');
      const dx=x-70;
      if(Math.abs(dx)<8)return X.go('zoom',1);
      X.go('set',Math.round((56-y)*scale(X).range*58/(45*dx)));
    }else{
      const j=clamp(Math.floor((x-14)/22),0,7),h=clamp(Math.round((94-y)/6),0,12);
      if(y>94)X.go('select',j);
      else X.go('draw',[j,h]);
    }
  }
  function effect(X,key,j){
    const {q,d,v,raw}=X;
    if(X.i===4){
      if(key==='launch'){
        D.play(4,v.done?[270,360,540]:[360,300,240]);return v.note;
      }
      if(key==='trace'||key==='zoom'||key==='side'){
        D.key(4,q.zoom);
        const side=q.side<0?'before':'after';
        if(raw)return 'Follow the yellow chord '+side+' the bell. Try a closer look.';
        return 'Average just '+side+' the bell   ·   '+show(M.chord(d,q,q.side))+' floors a beat.';
      }
      if(key==='set'||key==='v'){
        D.key(4,Math.abs(q.v));
        return raw?(q.v>0?'The blue shelf goes up.':q.v<0?'The blue shelf goes down.':'The blue shelf waits.'):'Blue   ·   '+M.signed(q.v)+' floors a beat.';
      }
    }
    if(X.i===5){
      D.key(5,v.selected.h);
      if(key==='compare')return v.selected.bent?v.note:
        raw?v.note:'Water here   '+show(v.selected.amount/4)+' cups. Room for '+show(v.selected.capacity/4)+'. '+v.note;
      if(key==='hinge')return 'A tray can run from one end of a straight slope to the other.';
      if(key==='left'||key==='right')return v.wrong?'Now compare a tray on a rising slope with one on a falling slope.':'Try the other end of the slopes too.';
      if(v.selected.fit)return 'This one balances. Move to the next tray.';
    }
    return '';
  }
  function lift(a,X,n){
    const {w,h,r,e,f,line,box,text,disk,arrow}=a,{d,q,v,raw,last}=X;
    const world=scale(X),windowSize=world.h;
    const start=12,mid=70,finish=128;
    const t=x=>d.t+(x-mid)/58*windowSize;
    const high=x=>world.y(M.height(d,t(x))),blueAt=x=>world.y(M.beltAt(d,q,t(x)));
    a.fade(0,h,[black,ink,dusk,slate]);
    box(3,4,134,108,pool,black,steel);
    for(let k=0;k<9;k++){
      const y=12+k*11;
      r(8,y,123,1,k===4?wave:water);
    }
    for(let k=0;k<=8;k++)r(12+k*14.5,9,1,95,k===4?mint:water);
    for(let x=start;x<finish;x++){
      const a=high(x),b=high(x+1);line(x,a+1,x+1,b+1,black,3);line(x,a,x+1,b,red,2);
    }
    const lo=q.side<0?start:mid,hi=q.side<0?mid:finish;
    const x1=high(lo),x2=high(hi);
    for(let i=0;i<58;i++){
      const y=x1+(x2-x1)*i/58;
      if(i%3)r(lo+i,y,1,1,lemon);
      if(i%4===0)r(lo+i,x1,1,1,brass);
    }
    for(let j=Math.min(x1,x2);j<Math.max(x1,x2);j+=3)r(hi,j,1,1,brass);
    line(start,blueAt(start),finish,blueAt(finish),blue,3);
    line(start,blueAt(start),finish,blueAt(finish),foam);
    for(const x of [start,mid,finish])disk(x,high(x),x===mid?3:2,x===(q.side<0?start:finish)?lemon:paper,ink);
    const now=last?.cmd==='launch',preview=last?.cmd==='trace';
    let phase=X.quiet ? .16 : (n%36)/35;
    if(now||preview)phase=X.quiet?1:clamp((n-last.frame)/13,0,1);
    if(preview)phase=q.side<0?phase*.5:.5+phase*.5;
    const x=12+116*phase,highA=high(x),highB=blueAt(x);
    line(x,9,x,103,'#fcffce43');disk(x,highA,2,peach,black);disk(x,highB,2,foam,black);
    if(!raw)text(70,102,'BELL '+d.t,cream);
    box(140,4,61,108,slate,black,steel);
    box(145,9,51,94,ink,black,brown);
    for(const px of [153,187]){
      r(px,9,2,93,pewter);r(px+3,9,1,93,steel);
      for(let j=12;j<=99;j+=10)r(px-7,j,13,1,pewter);
    }
    for(const [u,y,c] of [[155,highA,red],[186,highB,blue]]){
      r(u-1,9,1,y-10,brass);box(u-11,y,23,6,c,black,cream);
      line(u-8,y+5,u,y+11,black);line(u+8,y+5,u,y+11,black);
    }
    const transfer=now&&phase>.5;
    const loc=transfer?(v.done?186:171+Math.round(6*Math.sin(n*.33))):155;
    const y=transfer?(v.done?highB:Math.min(100,56+90*(phase-.5))):highA;
    box(loc-7,y-6,15,6,paper,brown,cream);r(loc-4,y-4,7,1,steel);
    if(transfer&&v.done)a.star(loc,y-11);
    for(const [u,c] of [[155,peach],[186,foam]])r(u-5,105,11,2,c);
  }
  function rainwork(a,X,n){
    const {w,h,r,e,line,text,box,disk}=a,{d,q,v,raw}=X;
    const at=x=>14+22*x,high=y=>94-y*12;
    a.fade(0,h,[black,dusk,pool,ink]);box(4,4,w-8,h-8,pool,black,mist);
    for(let i=0;i<7;i++){
      const y=high(i);r(14,y,177,1,sea);if(!raw)text(9,y-2,String(i),paper);
    }
    for(let i=0;i<=8;i++){
      r(at(i),17,1,77,i%2===0?teal:sea);
      if(!raw&&i%2===0)text(at(i),101,String(i/2),paper);
    }
    for(const u of v.rows){
      const x=at(u.j),end=at(u.j+u.step),top=high(u.h/2),active=u.j===q.at;
      if(active)r(x,17,end-x,81,'#ffdb8127');
      for(let px=x+1;px<end;px++){
        const t=(px-x)/22,i=u.j+Math.floor(t),j=t%1;
        const y=high(d.rates[i]*(1-j)+d.rates[i+1]*j);
        r(px,y,1,94-y,sea);r(px,y,1,3,wave);
        if(y<top)
          r(px,y,1,top-y,u.fit?teal:(px%4<2?blue:delft));
        else if(y>top)r(px,top,1,y-top,u.fit?brass:(px%3?clay:wood));
      }
      r(x,top,end-x,2,active?lemon:gold);
      r(x,top,2,95-top,active?lemon:brass);r(end-1,top,1,95-top,brass);
      const k=(x+end)>>1;
      if(u.fit)a.star(k,13,mint,2);
      else if(u.bent)a.arrow(k,13,Math.PI*.5,peach,3);
      else a.arrow(k,13,u.capacity<u.amount?-Math.PI/2:Math.PI/2,active?lemon:mist,2);
      r(k-4,96,9,3,active?lemon:u.fit?mint:pewter);
    }
    for(let i=0;i<8;i++)line(at(i),high(d.rates[i]),at(i+1),high(d.rates[i+1]),foam,2);
    for(let i=0;i<=8;i++){
      const x=at(i),y=high(d.rates[i]);
      disk(x,y,X.designAt===i?4:2,X.designAt===i?gold:ice,ink);
    }
    for(let j=0;j<16;j++){
      const x=17+N(j,19)%172,y=19+(n*3+N(j,35))%72;
      const k=Math.floor((x-14)/22);
      if(y<high(Math.max(d.rates[k],d.rates[k+1]))-5)r(x,y,1,3,'#bce7ee64');
    }
  }
  const controls=X=>X.i===4?carriage(X):cistern(X);
  const draw=(a,X,n)=>X.i===4?lift(a,X,n):rainwork(a,X,n);
  return {body,controls,effect,tapPoint,tap,draw};
})();
